// The shared stage for every Desert King scene: one renderer, one camera, sky and sun, slow motion, tweens,
// scripted camera shots, and the speech line / banner / flash UI. A scene builds its things into a "world" group
// (newWorld) and hooks into the frame loop with S.update and S.camFn.
import * as THREE from 'three';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
export const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a)), angLerp = (a, b, k) => a + wrapA(b - a) * k;
export const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } kids.flat().forEach(c => c != null && c !== false && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
export const Q = new URLSearchParams(location.search);

// ---------------- renderer, camera, light
// If this device can't make a 3D canvas, a stand-in keeps the flat parts (map, questions, cards) working.
function makeR() {
  try { return new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('shot') }); }
  catch (e) { const n = () => {}; return { noGL: true, setPixelRatio: n, setSize: n, render: n, shadowMap: {}, domElement: document.createElement('div') }; }
}
export const R = makeR();
export const NOGL = !!R.noGL;
R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); R.setSize(innerWidth, innerHeight); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.localClippingEnabled = true;
R.domElement.className = 'gl'; document.body.append(R.domElement);
export const scene = new THREE.Scene();
export const cam = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, .1, 1000);
addEventListener('resize', () => { R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
export const hemi = new THREE.HemisphereLight(0xfff0d8, 0x9a6a3c, 1.35); scene.add(hemi);
export const SUNOFF = V(-30, 46, 24); export const sun = new THREE.DirectionalLight(0xffe2b0, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 150 }); sun.shadow.bias = -.0006; scene.add(sun, sun.target);
export const rim = new THREE.DirectionalLight(0xffb0a0, .8); rim.position.set(20, 10, -30); scene.add(rim);
const skyU = { top: { value: new THREE.Color(0x3f78c4) }, mid: { value: new THREE.Color(0xa9c6e0) }, hor: { value: new THREE.Color(0xf0c58e) } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform vec3 top, mid, hor; varying vec3 p; void main(){ float y = max(p.y, 0.); vec3 c = mix(hor, mid, smoothstep(0., .18, y)); c = mix(c, top, smoothstep(.18, .75, y)); gl_FragColor = vec4(c, 1.); }' }));
scene.add(sky);
// a look for each place: sky colours, fog, light colours
export function setLook({ top = 0x3f78c4, mid = 0xa9c6e0, hor = 0xf0c58e, fog = [80, 330], hemiC = [0xfff0d8, 0x9a6a3c, 1.35], sunC = [0xffe2b0, 2.6], rimC = [0xffb0a0, .8], exposure = 1.05 } = {}) {
  skyU.top.value.set(top); skyU.mid.value.set(mid); skyU.hor.value.set(hor); scene.fog = new THREE.Fog(hor, fog[0], fog[1]);
  hemi.color.set(hemiC[0]); hemi.groundColor.set(hemiC[1]); hemi.intensity = hemiC[2]; sun.color.set(sunC[0]); sun.intensity = sunC[1]; rim.color.set(rimC[0]); rim.intensity = rimC[1]; R.toneMappingExposure = exposure;
}
setLook();

// ---------------- the world of the current scene
export let world = null;
export function newWorld() { if (world) scene.remove(world); world = new THREE.Group(); scene.add(world); S.update = null; S.camFn = null; S.shot = null; S.groundY = () => 0; tweens.length = 0; S.slow = 1; S.slowT = 0; S.shake = 0; return world; }

// ---------------- shared state the scenes change
export const S = { slow: 1, slowT: 0, slowTo: 1, shake: 0, shot: null, camFn: null, update: null, groundY: () => 0, sunAt: V(), paused: false, T: 0 };

// ---------------- time: slow motion, tweens, waits
const tweens = [];
export function slowmo(k, dur, back = .25) { S.slow = k; S.slowT = dur; S.slowTo = back; }
export function tween(dur, fn, real) { return new Promise(res => tweens.push({ t: 0, dur, fn, res, real })); }
export const wait = (s, real) => tween(s, () => { }, real);

// ---------------- camera: a scripted shot that glides, or whatever the scene's camFn wants
export const camP = V(0, 10, 120), camL = V(0, 3, 90);
export function setShot(p, l, glide = 0) { if (cam.aspect < 1) p = l.clone().add(p.clone().sub(l).multiplyScalar(Math.min(2.1, .85 / cam.aspect))); p.y = Math.max(p.y, S.groundY(p.x, p.z) + .6); S.shot = { p, l, g: glide }; if (!glide) { camP.copy(p); camL.copy(l); } }
export const portraitK = () => cam.aspect < 1 ? Math.min(1.9, .9 / cam.aspect) : 1;
function updCam(dt) {
  let s = S.shot; if (!s) s = (S.camFn && S.camFn()) || { p: camP.clone(), l: camL.clone() };
  const k = S.shot ? (S.shot.g ? 1 - Math.exp(-dt * 2.2 / Math.max(.05, S.shot.g)) : 1) : 1 - Math.exp(-dt * 4);
  camP.lerp(s.p, k); camL.lerp(s.l, k); camP.y = Math.max(camP.y, S.groundY(camP.x, camP.z) + .6);
  cam.position.copy(camP); if (S.shake > 0) { cam.position.x += (Math.random() - .5) * S.shake; cam.position.y += (Math.random() - .5) * S.shake * .7; } cam.lookAt(camL);
}

// ---------------- UI: speech line, banner, red flash
export const ui = h('div', { class: 'ui' }); document.body.append(ui);
const flashEl = h('div', { class: 'flash' }); document.body.append(flashEl);
const banner = h('div', { class: 'banner' }), sayEl = h('div', { class: 'say' }); ui.append(banner, sayEl);
export const say = (who, text, ms = 3200, king) => { sayEl.innerHTML = ''; sayEl.append(h('b', {}, who), text); sayEl.className = 'say on' + (king ? ' king' : ''); clearTimeout(say.t); say.t = setTimeout(() => sayEl.className = 'say', ms); };
export const hush = () => { sayEl.className = 'say'; };
export const ban = (t, sub, ms = 1300) => { banner.innerHTML = ''; banner.append(t); if (sub) banner.append(h('small', {}, sub)); banner.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.5)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .15 }, { opacity: 1, offset: .75 }, { opacity: 0, transform: 'translate(-50%,-60%) scale(.96)' }], { duration: ms, easing: 'ease-out' }); };
export const flash = (s = 1) => flashEl.animate([{ opacity: .9 * s }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
// a story card over the scene; resolves when the button is pressed
export function card({ kick, title, text, go = 'Go!', extra } = {}) {
  return new Promise(res => { const c = h('div', { class: 'start' }, h('div', { class: 'card' }, kick && h('div', { class: 'kick' }, kick), h('h1', {}, title), text && h('p', {}, text), extra,
    h('button', { class: 'go', onclick: () => { c.remove(); res(); } }, go))); document.body.append(c); });
}
// fade the whole screen to dark and back, running fn while it is dark
const fadeEl = h('div', { class: 'fade' }); document.body.append(fadeEl);
export async function fade(fn, ms = 450) { fadeEl.classList.add('on'); await new Promise(r => setTimeout(r, ms)); await fn(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); fadeEl.classList.remove('on'); }

// ---------------- the frame loop
let last = performance.now();
function tick(now) {
  requestAnimationFrame(tick); const rdt = Math.min(.05, (now - last) / 1000); last = now; S.T += rdt;
  if (document.body.classList.contains('onmap')) return; // the map is a flat page: no 3D work while it shows
  if (S.slowT > 0) { S.slowT -= rdt; if (S.slowT <= 0) S.slow = S.slowTo; } else S.slow += (1 - S.slow) * Math.min(1, rdt * 4);
  const dt = rdt * S.slow;
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; if (!tw) continue; tw.t += tw.real ? rdt : dt; const k = Math.min(1, tw.t / tw.dur); tw.fn(k); if (k >= 1) { tweens.splice(i, 1); tw.res(); } }
  if (S.update) S.update(dt, rdt);
  sun.target.position.copy(S.sunAt); sun.position.copy(S.sunAt).add(SUNOFF); sky.position.copy(cam.position);
  S.shake = Math.max(0, S.shake - rdt * 2.2); updCam(rdt);
  R.render(scene, cam);
}
requestAnimationFrame(tick);
