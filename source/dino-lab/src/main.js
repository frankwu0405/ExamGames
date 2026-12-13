// Dino Fight Lab: ride Dash through the desert, follow the tracks, run into one of the King's raiders.
// The raider spots you and roars, then the two circle each other. Each question is one exchange:
// right = Dash's combo lands, wrong = the raider's lands. Win, and Dash eats the raider and grows. Lose, and the raider drags Dash away.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { loadModels, makeDino, updateDino, tickWaits, play, setMood, addBandana, addSpikes, addArmour, addPaint, addScar, addCrown, addSail, wound, headPoint, addSaddle, severArm, mouthAt } from './dino.js';
import { loadRider, makeRider, updateRider, setPose, loseHat } from './rider.js';
import { FX } from './fx.js';
import { sound } from './sound.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a)), angLerp = (a, b, k) => a + wrapA(b - a) * k;
const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
const Q = new URLSearchParams(location.search), AUTO = Q.has('auto'), NEAR = Q.has('near');

// ---------------- renderer, scene
const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); R.setSize(innerWidth, innerHeight); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.localClippingEnabled = true;
document.body.append(R.domElement);
const scene = new THREE.Scene(); const SKY = new THREE.Color(0xf0c58e); scene.fog = new THREE.Fog(SKY, 80, 330);
const cam = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, .1, 1000);
addEventListener('resize', () => { R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
scene.add(new THREE.HemisphereLight(0xfff0d8, 0x9a6a3c, 1.35));
const SUNOFF = V(-30, 46, 24); const sun = new THREE.DirectionalLight(0xffe2b0, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 150 }); sun.shadow.bias = -.0006; scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight(0xffb0a0, .8); rim.position.set(20, 10, -30); scene.add(rim);
{ const g = new THREE.SphereGeometry(700, 24, 12), m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color(0x3f78c4) }, mid: { value: new THREE.Color(0xa9c6e0) }, hor: { value: SKY } },
  vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform vec3 top, mid, hor; varying vec3 p; void main(){ float y = max(p.y, 0.); vec3 c = mix(hor, mid, smoothstep(0., .18, y)); c = mix(c, top, smoothstep(.18, .75, y)); gl_FragColor = vec4(c, 1.); }' });
  const sky = new THREE.Mesh(g, m); scene.add(sky); scene.userData.sky = sky; }

// ---------------- the desert. You start in the south; the raider's camp is up north. Flat ground at the camp, so fights happen on level sand
const START = V(0, 0, 95), CAMP = V(10, 0, -60), WORLD = 260;
const noise = (x, z) => Math.sin(x * .045) * Math.cos(z * .05) * 3.2 + Math.sin(x * .11 + z * .07) * 1.3 + Math.sin(z * .19 - x * .03) * .5;
const groundY = (x, z) => { const dc = Math.hypot(x - CAMP.x, z - CAMP.z), r = Math.hypot(x, z); const amp = .5 + clamp((r - 150) / 100, 0, 1) * 1.4; return noise(x, z) * amp * clamp((dc - 30) / 35, 0, 1) - .02; };
{ const g = new THREE.PlaneGeometry(760, 760, 150, 150); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = []; const c1 = new THREE.Color(0xe8c189), c2 = new THREE.Color(0xd9a466), c3 = new THREE.Color(0xf1d3a1), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = groundY(x, z); p.setY(i, y); t.copy(c1).lerp(c2, clamp(.5 + noise(x * 1.7, z * 1.7) * .18, 0, 1)).lerp(c3, clamp(y / 6, 0, .6)); col.push(t.r, t.g, t.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const ground = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); ground.receiveShadow = true; scene.add(ground); }
const rockM = new THREE.MeshStandardMaterial({ color: 0xb86a3c, roughness: .95, flatShading: true }), rockM2 = new THREE.MeshStandardMaterial({ color: 0x8c4a2c, roughness: .95, flatShading: true });
const rand = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const nearPath = (x, z) => Math.abs(x - lerp(START.x, CAMP.x, clamp((START.z - z) / (START.z - CAMP.z), 0, 1))) < 9 && z < START.z + 10 && z > CAMP.z - 10;
for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + rand() * .3, r = 290 + rand() * 80, hgt = 30 + rand() * 50, w = 20 + rand() * 30;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(w * .82, w, hgt, 7, 3), i % 2 ? rockM : rockM2); m.position.set(Math.cos(a) * r, hgt / 2 - 2, Math.sin(a) * r); m.rotation.y = rand() * 6; scene.add(m);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(w * .86, w * .82, 2.4, 7), rockM2); cap.position.set(m.position.x, hgt - 1.6, m.position.z); cap.rotation.y = m.rotation.y; scene.add(cap); }
// a few big rock outcrops to ride around
[[-40, 40, 9], [45, 10, 7], [-30, -40, 8], [55, -75, 10], [-60, -90, 9], [30, 70, 6]].forEach(([x, z, s]) => { const g = new THREE.Group(); g.position.set(x, groundY(x, z), z);
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s * (.5 + rand() * .5), 0), rand() < .5 ? rockM : rockM2); m.position.set((rand() - .5) * s * 1.4, s * .25 * rand(), (rand() - .5) * s * 1.4); m.scale.y = .7 + rand() * .7; m.rotation.set(rand(), rand() * 6, rand()); m.castShadow = true; m.receiveShadow = true; g.add(m); } scene.add(g); });
for (let i = 0; i < 70; i++) { const x = (rand() - .5) * 2 * WORLD * .8, z = (rand() - .5) * 2 * WORLD * .8; if (nearPath(x, z) || Math.hypot(x - CAMP.x, z - CAMP.z) < 32) continue; const s = .6 + rand() * 2.2;
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rand() < .5 ? rockM : rockM2); m.position.set(x, groundY(x, z) + s * .3, z); m.rotation.set(rand(), rand() * 6, rand()); m.scale.y = .6 + rand() * .5; m.castShadow = true; scene.add(m); }
const cactM = new THREE.MeshStandardMaterial({ color: 0x5f8f3a, roughness: .8, flatShading: true });
for (let i = 0; i < 45; i++) { const x = (rand() - .5) * 2 * WORLD * .75, z = (rand() - .5) * 2 * WORLD * .75; if (nearPath(x, z) || Math.hypot(x - CAMP.x, z - CAMP.z) < 30) continue; const H = 3 + rand() * 4; const g = new THREE.Group(); g.position.set(x, groundY(x, z), z);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, H, 7), cactM); t.position.y = H / 2; g.add(t);
  [-1, 1].forEach(sd => { if (rand() < .3) return; const y = H * (.35 + rand() * .3); const arm = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, 1.2, 6), cactM); arm.rotation.z = Math.PI / 2; arm.position.set(sd * .8, y, 0); g.add(arm); const up = new THREE.Mesh(new THREE.CylinderGeometry(.3, .32, 1.6, 6), cactM); up.position.set(sd * 1.35, y + .7, 0); g.add(up); });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); }
const boneM = new THREE.MeshStandardMaterial({ color: 0xf2e6cc, roughness: .8, flatShading: true });
function ribs(x, z, r, s = 1) { const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); g.rotation.y = r; g.scale.setScalar(s);
  for (let i = 0; i < 6; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(1.3 - Math.abs(i - 2.5) * .15, .12, 5, 12, Math.PI), boneM); rib.position.set(i * .7 - 1.8, 0, 0); rib.rotation.y = Math.PI / 2; g.add(rib); }
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, 5, 6), boneM); sp.rotation.z = Math.PI / 2; sp.position.y = 1.15; g.add(sp); scene.add(g); }
[[-24, 60, .3, 1], [30, 30, 2.2, 1.4], [-14, -10, 4, 1], [CAMP.x + 20, CAMP.z - 8, 1, 1.2], [60, -20, .5, 2]].forEach(a => ribs(...a));

// the raider's camp: an empty cage cart with its door hanging open, and the King's banner
{ const wood = new THREE.MeshStandardMaterial({ color: 0x6b4426, roughness: .9, flatShading: true }), iron = new THREE.MeshStandardMaterial({ color: 0x3a3a3e, roughness: .5, metalness: .6, flatShading: true });
  const cart = new THREE.Group(); const cx = CAMP.x - 12, cz = CAMP.z - 14; cart.position.set(cx, groundY(cx, cz), cz); cart.rotation.set(0, .5, .1);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(8, .5, 4.4), wood); bed.position.y = 1.5; cart.add(bed);
  [[-2.8, 2.4], [2.8, 2.4], [-2.8, -2.4], [2.8, -2.4]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .3, 10), wood); w.rotation.x = Math.PI / 2; w.position.set(x, 1.1, z); cart.add(w); });
  for (let i = 0; i < 9; i++) { const x = -3.8 + i * .95; [-2.1, 2.1].forEach(z => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 4, 5), iron); b.position.set(x, 3.7, z); cart.add(b); }); }
  for (let i = 0; i < 4; i++) { const z = -2.1 + i * 1.4; const b = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 4, 5), iron); b.position.set(-3.8, 3.7, z); cart.add(b); }
  const top = new THREE.Mesh(new THREE.BoxGeometry(8, .2, 4.4), iron); top.position.y = 5.7; cart.add(top);
  const door = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 4, 5), iron); b.position.set(0, 2, i * 1.1); door.add(b); } door.position.set(3.9, 1.7, -2.1); door.rotation.y = -1.9; door.rotation.z = .25; cart.add(door);
  cart.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(cart);
  // banner: a red flag with the King's crown
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#8e2418'; c.fillRect(0, 0, 128, 256); c.fillStyle = '#e2b23c';
  c.beginPath(); c.moveTo(24, 120); c.lineTo(24, 70); c.lineTo(44, 96); c.lineTo(64, 56); c.lineTo(84, 96); c.lineTo(104, 70); c.lineTo(104, 120); c.closePath(); c.fill(); c.fillRect(24, 126, 80, 12);
  c.fillStyle = '#2b1d12'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 22, 256); c.lineTo(i * 22 + 11, 226 - (i % 2) * 14); c.lineTo(i * 22 + 22, 256); c.fill(); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  [[CAMP.x + 14, CAMP.z - 18], [CAMP.x - 22, CAMP.z + 2]].forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, 11, 6), wood); pole.position.y = 5.5; g.add(pole);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(3, 6, 4, 4), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: .9, transparent: true, alphaTest: .5 })); fl.position.set(1.6, 7.6, 0); g.add(fl); scene.userData.flags = (scene.userData.flags || []).concat(fl);
    const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(.6, 0), boneM); skull.position.y = 11.3; skull.scale.set(1, .8, 1.4); g.add(skull); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); }); }

// big three-toed tracks from where you start to the camp: something huge walked this way
{ const toe = (a) => { const g = new THREE.CylinderGeometry(.18, .26, .04, 6); g.scale(1, 1, 3.2); g.translate(0, 0, .55); g.rotateY(a); return g; };
  const print = mergeGeometries([toe(-.45), toe(0), toe(.45), new THREE.CylinderGeometry(.45, .5, .04, 7)]); const N = 90;
  const im = new THREE.InstancedMesh(print, new THREE.MeshLambertMaterial({ color: 0xb98652 }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V(1, 1, 1); let k = 0;
  for (let i = 0; i < N; i++) { const t = i / N, z = lerp(START.z - 12, CAMP.z + 16, t), x = lerp(START.x, CAMP.x, t) + Math.sin(t * 9) * 6; const dx = Math.cos(t * 9) * 6 * 9 / (START.z - CAMP.z); const yaw = Math.atan2(CAMP.x - START.x + dx, -(START.z - CAMP.z)) + Math.PI;
    const sd = i % 2 ? 1 : -1; const px = x + Math.cos(yaw) * sd * .9, pz = z - Math.sin(yaw) * sd * .9; q.setFromAxisAngle(V(0, 1, 0), yaw + Math.PI); m4.compose(V(px, groundY(px, pz) + .02, pz), q, s.set(1.1, 1, 1.1)); im.setMatrixAt(k++, m4); }
  im.count = k; scene.add(im); }

// ---------------- fx, sound, ui
const fx = new FX(scene, groundY); fx.skin = 0x4a2418;
const ui = h('div', { class: 'ui' }); document.body.append(ui);
const flashEl = h('div', { class: 'flash' }); document.body.append(flashEl);
const meTag = h('div', { class: 'tag me hidden' }, h('small', {}, 'Your dino'), h('b', {}, 'Dash'), h('div', { class: 'pips' }, h('i'), h('i'), h('i')), h('small', {}, 'Growth'), h('div', { class: 'grow' }, h('i')));
const foeTag = h('div', { class: 'tag foe hidden' }, h('small', {}, "The King's raider"), h('b', {}, 'Scar'), h('div', { class: 'pips' }, h('i'), h('i'), h('i')));
const qp = h('div', { class: 'qp hide' }); const banner = h('div', { class: 'banner' }); const sayEl = h('div', { class: 'say' });
const knob = h('i'), stick = h('div', { class: 'stick hidden' }, knob), hint = h('div', { class: 'hint hidden' }, 'Drag here to ride');
ui.append(meTag, foeTag, qp, banner, sayEl, stick, hint);
const say = (who, text, ms = 3200, king) => { sayEl.innerHTML = ''; sayEl.append(h('b', {}, who), text); sayEl.className = 'say on' + (king ? ' king' : ''); clearTimeout(say.t); say.t = setTimeout(() => sayEl.className = 'say', ms); };
const ban = (t, sub, ms = 1300) => { banner.innerHTML = ''; banner.append(t); if (sub) banner.append(h('small', {}, sub)); banner.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.5)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .15 }, { opacity: 1, offset: .75 }, { opacity: 0, transform: 'translate(-50%,-60%) scale(.96)' }], { duration: ms, easing: 'ease-out' }); };
const flash = (s = 1) => flashEl.animate([{ opacity: .9 * s }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
const showFightUI = on => { meTag.classList.toggle('hidden', !on); foeTag.classList.toggle('hidden', !on); };

// ---------------- time: slow motion, tweens, waits
let slow = 1, slowT = 0, slowTo = 1, shake = 0; const tweens = [];
function slowmo(k, dur, back = .25) { slow = k; slowT = dur; slowTo = back; }
function tween(dur, fn, real) { return new Promise(res => tweens.push({ t: 0, dur, fn, res, real })); }
const wait = (s, real) => tween(s, () => { }, real);

// ---------------- input: a stick on the left (touch or mouse), WASD / arrows, drag anywhere else to turn the camera
const inp = { x: 0, y: 0, keys: {}, stickId: null, dragId: null, dragX: 0, dragging: 0 }; let camYaw = 0, controls = false;
addEventListener('keydown', e => inp.keys[e.key.toLowerCase()] = 1); addEventListener('keyup', e => inp.keys[e.key.toLowerCase()] = 0);
const stickR = () => stick.getBoundingClientRect();
addEventListener('pointerdown', e => { if (!controls || e.target.closest('button, .qp')) return; const r = stickR();
  if (e.clientX < innerWidth * .45 && e.clientY > innerHeight * .35) { inp.stickId = e.pointerId; stick.style.left = (e.clientX - r.width / 2) + 'px'; stick.style.top = (e.clientY - r.height / 2) + 'px'; stick.classList.add('on'); hint.classList.add('hidden'); moveStick(e); }
  else { inp.dragId = e.pointerId; inp.dragX = e.clientX; } });
function moveStick(e) { const r = stickR(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R0 = r.width * .42; let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy); if (l > R0) { dx *= R0 / l; dy *= R0 / l; }
  knob.style.transform = `translate(${dx}px, ${dy}px)`; inp.x = dx / R0; inp.y = -dy / R0; }
addEventListener('pointermove', e => { if (e.pointerId === inp.stickId) moveStick(e); else if (e.pointerId === inp.dragId) { camYaw -= (e.clientX - inp.dragX) * .006; inp.dragX = e.clientX; inp.dragging = .8; } });
const up = e => { if (e.pointerId === inp.stickId) { inp.stickId = null; inp.x = inp.y = 0; knob.style.transform = ''; stick.classList.remove('on'); stick.style.left = stick.style.top = ''; } if (e.pointerId === inp.dragId) inp.dragId = null; };
addEventListener('pointerup', up); addEventListener('pointercancel', up);

// ---------------- the dinos and the rider
let me, foe, king, rider;
const facing = d => V(Math.sin(d.root.rotation.y), 0, Math.cos(d.root.rotation.y));
const flat = v => V(v.x, 0, v.z);
const dirTo = (a, b) => flat(b.root ? b.root.position : b).sub(flat(a.root ? a.root.position : a)).normalize();
const rightOf = d => V(-d.z, 0, d.x); // the right-hand side when facing direction d
const yawOf = v => Math.atan2(v.x, v.z);
const face = (d, p) => { d.root.rotation.y = yawOf(flat(p).sub(flat(d.root.position))); };
const ground = (p) => (p.y = groundY(p.x, p.z), p);
function build() {
  me = makeDino('raptor', { len: 6.6, colors: { Brown: 0x3f8f4a, LightBrown: 0xe9d27a, Black: 0x24170f }, eyes: { f: .42, u: .7, r: .2, iris: 0xf2b632, slit: false, lid: 0x2f6b39, brow: 0x24502c, fwd: .4, sink: .3 } });
  addBandana(me, 0xd8443a); me.name = 'Dash'; const seat = addSaddle(me, .62);
  rider = makeRider(1.5); seat.add(rider.root); rider.root.updateMatrixWorld(true);
  me.root.position.copy(NEAR ? V(CAMP.x - 4, 0, CAMP.z + 62) : START); ground(me.root.position); me.root.rotation.y = Math.PI; camYaw = 0; scene.add(me.root);
  foe = makeDino('trex', { len: 8.6, tint: 0xd27a52, eyes: { f: .5, u: .78, r: .15, iris: 0xff3a1e, glow: true, slit: true, lid: 0x3a1c12, brow: 0x2a120a, fwd: .25, white: 0xf0d8a8, sink: .55, flat: .55 } });
  foe.slit = true; foe.plates = addArmour(foe, [.66, .55, .44]); addPaint(foe, 0xe8dcc8); addScar(foe, 1); setMood(foe, 'calm');
  foe.armScale = ['FrontUpLegL', 'FrontUpLegR'].map(n => foe.root.getObjectByName(n)); foe.armK = 1.5; // brutish arms
  foe.root.position.copy(CAMP).add(V(8, 0, 4)); ground(foe.root.position); scene.add(foe.root);
  king = makeDino('trex', { len: 30, tint: 0x6f5a52, eyes: { f: .5, u: .78, r: .13, iris: 0xffb020, glow: true, slit: true, lid: 0x1d1410, brow: 0x120c08, fwd: .25, white: 0xffe9b0, sink: .55, flat: .55 } });
  king.slit = true; addSail(king, 0x8e2418); addCrown(king); addArmour(king, [.66, .57], 0x2a2424, 0xe2b23c); addScar(king, -1); setMood(king, 'proud'); king.root.visible = false; scene.add(king.root);
}
// "!" over the raider's head when he spots you
const alertS = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#ffd34a'; c.strokeStyle = '#2b1d12'; c.lineWidth = 10; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#c0281e'; c.font = 'bold 90px Arial Black, Arial'; c.textAlign = 'center'; c.fillText('!', 64, 96); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); s.scale.setScalar(2.4); s.visible = false; s.renderOrder = 9; scene.add(s); return s; })();

// ---------------- camera: scripted shot (glides), or the riding / fighting camera
let shot = null, mode = 'idle'; const camP = V(0, 10, 120), camL = V(0, 3, 90);
function setShot(p, l, glide = 0) { if (cam.aspect < 1) p = l.clone().add(p.clone().sub(l).multiplyScalar(Math.min(2.1, .85 / cam.aspect))); p.y = Math.max(p.y, groundY(p.x, p.z) + .6); shot = { p, l, g: glide }; if (!glide) { camP.copy(p); camL.copy(l); } }
const portraitK = () => cam.aspect < 1 ? Math.min(1.9, .9 / cam.aspect) : 1;
function rideCam() { const m = me.root.position, f = facing(me); const back = V(Math.sin(camYaw), 0, Math.cos(camYaw)); const k = portraitK();
  const p = m.clone().addScaledVector(back, 14 * k).add(V(0, 6.5 * k, 0)); const l = m.clone().addScaledVector(f, 3).add(V(0, 3.2, 0)); return { p, l }; }
function fightCam() { const m = me.root.position, fp = foe.root.position, d = dirTo(me, foe), r = rightOf(d), k = portraitK();
  const l = m.clone().lerp(fp, .55).add(V(0, foe.len * .26, 0)); const p0 = m.clone().addScaledVector(d, -me.len * 1.15).addScaledVector(r, me.len * .95).add(V(0, me.len * .8, 0));
  return { p: l.clone().add(p0.sub(l).multiplyScalar(k)), l }; }
function updCam(dt) {
  let s = shot; if (!s) s = mode === 'ride' ? rideCam() : mode === 'fight' ? fightCam() : { p: camP.clone(), l: camL.clone() };
  const k = shot ? (shot.g ? 1 - Math.exp(-dt * 2.2 / Math.max(.05, shot.g)) : 1) : 1 - Math.exp(-dt * 4);
  camP.lerp(s.p, k); camL.lerp(s.l, k); camP.y = Math.max(camP.y, groundY(camP.x, camP.z) + .6);
  cam.position.copy(camP); if (shake > 0) { cam.position.x += (Math.random() - .5) * shake; cam.position.y += (Math.random() - .5) * shake * .7; } cam.lookAt(camL);
}

// ---------------- riding
let spd = 0;
function ride(dt) {
  let ix = inp.x, iy = inp.y; const K = inp.keys; if (K.w || K.arrowup) iy = 1; if (K.s || K.arrowdown) iy = -1; if (K.a || K.arrowleft) ix = -1; if (K.d || K.arrowright) ix = 1;
  let wd = null, mag = Math.min(1, Math.hypot(ix, iy));
  if (AUTO) { wd = dirTo(me, foe); mag = 1; }
  else if (mag > .08) { const fw = flat(camL.clone().sub(camP)).normalize(), rt = rightOf(fw); wd = fw.multiplyScalar(iy).addScaledVector(rt, ix).normalize(); }
  let turn = 0;
  if (wd) { const ty = yawOf(wd), y0 = me.root.rotation.y; me.root.rotation.y = angLerp(y0, ty, Math.min(1, dt * 3.2)); turn = wrapA(me.root.rotation.y - y0) / Math.max(dt, 1e-3); }
  spd += ((wd ? mag * 14 : 0) - spd) * Math.min(1, dt * 2.5);
  const p = me.root.position.addScaledVector(facing(me), spd * dt); const r = Math.hypot(p.x, p.z); if (r > WORLD) p.multiplyScalar(WORLD / r); ground(p);
  me.base = spd > 7.5 ? 'run' : spd > .6 ? 'walk' : 'idle'; me.speed = me.base === 'run' ? clamp(spd / 12, .7, 1.3) : me.base === 'walk' ? clamp(spd / 3.2, .5, 1.6) : 1;
  me.add.bodyRoll = lerp(me.add.bodyRoll || 0, clamp(-turn * .08, -.25, .25), Math.min(1, dt * 5));   me.stride = (me.stride || 0) + dt * spd * .55;
  // the camera swings back behind you while you ride (unless you are turning it yourself)
  if (inp.dragging > 0) inp.dragging -= dt; else if (spd > 1.5) camYaw = angLerp(camYaw, me.root.rotation.y + Math.PI, Math.min(1, dt * 1.4));
  if (!encountered && me.root.position.distanceTo(foe.root.position) < 40) encounter();
}

// ---------------- the raider on patrol, sniffing around the empty cage
const PATROL = [V(8, 0, 4), V(-10, 0, 10), V(-4, 0, -12), V(12, 0, -8)].map(p => ground(p.add(CAMP))); let pi = 0, encountered = false;
function patrol(dt) {
  const tgt = PATROL[pi]; const d = flat(tgt).sub(flat(foe.root.position)); if (d.length() < 1.5) { pi = (pi + 1) % PATROL.length; return; }
  foe.root.rotation.y = angLerp(foe.root.rotation.y, yawOf(d), Math.min(1, dt * 1.5)); foe.root.position.addScaledVector(facing(foe), 2.6 * dt); ground(foe.root.position);
  foe.base = 'walk'; foe.speed = .8; foe.add.neckPitch = .25 + Math.sin(performance.now() / 700) * .12; foe.add.headYaw = Math.sin(performance.now() / 1100) * .3; // nose to the ground
}

// ---------------- fight state: the two circle each other around a centre point, heads locked on
const F = { on: false, circling: false, c: V(), th: 0, dir: 1, r: 5, t: 0, flip: 6, feint: 3 };
function circleFrom() { F.c.copy(me.root.position).add(foe.root.position).multiplyScalar(.5); const d = flat(me.root.position).sub(flat(F.c)); F.th = Math.atan2(d.z, d.x); F.r = (me.len * .5 + foe.len * .5 + 3.2) / 2; F.circling = true; }
function circleTargets() { const u = V(Math.cos(F.th), 0, Math.sin(F.th)); return { m: ground(F.c.clone().addScaledVector(u, F.r)), f: ground(F.c.clone().addScaledVector(u, -F.r)), u }; }
const hurt = () => 3 - myHp;
function circling(dt) {
  F.t += dt; F.flip -= dt; F.feint -= dt;
  if (F.flip < 0) { F.flip = 5 + Math.random() * 4; F.pause = .9; F.dir *= -1; sound('growl', .8 + Math.random() * .3); }
  const moving = !(F.pause > 0); if (F.pause > 0) F.pause -= dt;
  const w = (1.7 - hurt() * .25) / F.r; if (moving) F.th += F.dir * w * dt;
  const T = circleTargets(); const k = 1 - Math.exp(-dt * 4);
  [[me, T.m, T.u.clone().negate()], [foe, T.f, T.u]].forEach(([d, p, toOther], i) => {
    const mv = V(-Math.sin(F.th), 0, Math.cos(F.th)).multiplyScalar(F.dir * (i ? -1 : 1));
    d.root.position.lerp(p, k); if (d.off) d.root.position.add(d.off);
    const bodyDir = moving ? toOther.clone().multiplyScalar(.55).addScaledVector(mv, .5) : toOther; const by = yawOf(bodyDir); d.root.rotation.y = angLerp(d.root.rotation.y, by, Math.min(1, dt * 4));
    const look = wrapA(yawOf(toOther) - d.root.rotation.y); d.add.neckYaw = lerp(d.add.neckYaw || 0, look * .55, Math.min(1, dt * 6)); d.add.headYaw = lerp(d.add.headYaw || 0, look * .35, Math.min(1, dt * 6));
    d.base = moving ? 'walk' : 'idle'; d.speed = moving ? .75 - (d === me ? hurt() * .1 : 0) : 1;
    d.add.neckPitch = lerp(d.add.neckPitch || 0, d === me ? .12 + hurt() * .06 : .18, Math.min(1, dt * 3)); // heads low, ready
  });
  // a hurt Dash limps and breathes hard
  if (hurt()) { me.add.bodyRoll = Math.sin(F.t * 5.2) * .05 * hurt(); me.add.bodyPitch = Math.sin(F.t * 3.1) * .025 * hurt(); }
  // now and then one of them fakes a lunge
  if (F.feint < 0) { F.feint = 2.8 + Math.random() * 3; feint(Math.random() < .6 ? foe : me); }
}
function feint(d) { const o = d === me ? foe : me; const dir = dirTo(d, o); sound(d === me ? 'growl' : 'chomp', d === me ? 1.3 : .8); d.off = V();
  tween(.55, k => { const e = Math.sin(k * Math.PI); d.off.copy(dir).multiplyScalar(e * .09); d.add.bodyPitch = e * .14; d.add.headPitch = -e * .3; }).then(() => { d.off = null; d.add.bodyPitch = 0; d.add.headPitch = 0; });
  if (o === me) { setMood(me, 'scared', .8); rider.jolt = .5; } }

// ---------------- helpers for moves
const mouth = d => mouthAt(d);
function glide(d, to, dur, base = 'run', ez = ease) { const from = d.root.position.clone(); ground(to); d.base = base; return tween(dur, k => { d.root.position.lerpVectors(from, to, ez(k)); ground(d.root.position); }).then(() => { d.base = 'idle'; }); }
function hitReact(d, side = 1, big = 1) {
  if (d === me) rider.jolt = 1.2 * big;
  return tween(.7, k => { const e = k < .15 ? k / .15 : Math.pow(1 - (k - .15) / .85, 2); d.add.headPitch = -.5 * e * big; d.add.headYaw = .45 * side * e * big; d.add.neckPitch = -.35 * e * big; d.add.bodyRoll = .18 * side * e * big; })
    .then(() => { d.add.headPitch = d.add.headYaw = d.add.neckPitch = d.add.bodyRoll = 0; });
}
function knockPlate(d, dir) { const p = d.plates && d.plates.find(q => q.parent && q.parent !== scene); if (!p) return; scene.attach(p); fx.flyPart(p, dir.clone().multiplyScalar(6).add(V(0, 7, 0))); sound('clang'); }
function sparks(p) { fx.ring(p.clone(), 0xffe08a); sound('clang'); }
const bleeders = []; // wounds that keep dripping
function addWound(d, p, size, drip = true) { const w = wound(d, p, size); if (w && drip) bleeders.push({ w, t: 0, life: d === me ? 999 : 6 }); return w; }
function camSide(a, t, side = 1, dist = 1, h = .35) { // a shot from the side of the two, a little toward a
  const c = a.root.position.clone().lerp(t.root.position, .5), d = dirTo(a, t), r = rightOf(d).multiplyScalar(side); const span = a.root.position.distanceTo(t.root.position) + t.len * .6;
  return { p: c.clone().addScaledVector(r, span * .95 * dist).addScaledVector(d, -span * .15).add(V(0, t.len * h, 0)), l: c.clone().add(V(0, t.len * .3, 0)) };
}
const sideShot = (a, t, side, dist, hgt, g = .35) => { const s = camSide(a, t, side, dist, hgt); setShot(s.p, s.l, g); };
// look at point l from the side of the a-t line, on whichever side keeps the camera clear of both bodies
function clearShot(a, t, l, dist, hgt, g) { const d = dirTo(a, t), r = rightOf(d); let best = null, bs = -1;
  [1, -1].forEach(sd => { const p = l.clone().addScaledVector(r, sd * dist).addScaledVector(d, -dist * .2); p.y = l.y + hgt; const sc = Math.min(flat(p).distanceTo(flat(a.root.position)) / a.len, flat(p).distanceTo(flat(t.root.position)) / t.len); if (sc > bs) { bs = sc; best = p; } });
  setShot(best, l.clone(), g); }
const ringPos = (d) => { const T = circleTargets(); return d === me ? T.m : T.f; };

// ---------------- Dash's combos (right answers)
// 1. lunge, the raider blocks with his armoured head, Dash ducks under, comes in from the side and tears into the neck
async function comboBite(a, t) {
  const d0 = dirTo(a, t); setMood(a, 'fierce', 3); sound('growl', .7); rider.lean = .25;
  await tween(.22, k => { a.add.neckPitch = .3 * k; a.add.bodyPitch = .15 * k; });
  play(a, 'attack', { speed: 1.4 }); const gap = a.len * .45 + t.len * .25;
  const g1 = glide(a, t.root.position.clone().addScaledVector(d0, -gap), .3, 'run', eIn);
  tween(.3, k => { t.add.neckYaw = -.6 * Math.sin(k * Math.PI); t.add.headPitch = .3 * Math.sin(k * Math.PI); }); // block: swing the head into it
  await g1; slowmo(.3, .25); sparks(mouth(t)); shake = .5; hitReact(a, -1, .8); setMood(t, 'angry');
  await glide(a, a.root.position.clone().addScaledVector(d0, -2.2), .25, 'walk', eOut);
  // duck low and dart around to the flank
  sideShot(a, t, 1, .8, .15, .3); a.add.neckPitch = .35; a.add.bodyPitch = .22;
  const flank = t.root.position.clone().addScaledVector(rightOf(dirTo(t, a)), -(t.len * .28 + a.len * .25)).addScaledVector(facing(t), t.len * .12);
  face(a, flank); await glide(a, flank, .35, 'run'); face(a, t.B.neck.getWorldPosition(V()));
  a.add.neckPitch = 0; a.add.bodyPitch = 0;
  const atk = play(a, 'attack', { speed: 1.3, at: .42 }); await atk.hit;
  slowmo(.12, .45); sound('bite'); shake = .7; flash(.6); const m = mouth(a);
  fx.blood(m, 0, 80, 1.1); addWound(t, m, t.len * .05); knockPlate(t, rightOf(facing(t))); setMood(t, 'hurt', 1.4); hitReact(t, 1, 1.2); sound('yelp', .8);
  // rip: shake the head side to side and tear a lump of flesh out
  sound('rip'); await tween(.55, k => { a.add.headYaw = Math.sin(k * Math.PI * 6) * .45; a.add.neckYaw = Math.sin(k * Math.PI * 6 + .6) * .25; a.root.position.addScaledVector(dirTo(t, a), .02); });
  a.add.headYaw = a.add.neckYaw = 0; fx.chunks(mouth(a), 4, V(0, 1, 0), 0x8e1a1f); fx.blood(mouth(a), 0, 40, .8); addWound(t, mouth(a), t.len * .06);
  await wait(.3, true); await glide(a, ringPos(a), .5, 'walk'); shot = null; rider.lean = 0;
}
// 2. the raider charges, Dash dodges, then grabs his arm and rips it off
async function dodgeArm(a, t) {
  const d0 = dirTo(t, a); setMood(t, 'fierce', 3); sound('roar', .85); sideShot(a, t, -1, .9, .3, .3);
  await tween(.4, k => { t.add.neckPitch = -.5 * Math.sin(k * Math.PI / 2); t.add.headPitch = -.4 * Math.sin(k * Math.PI / 2); });
  t.add.neckPitch = t.add.headPitch = 0; play(t, 'attack', { speed: 1.1 });
  const past = a.root.position.clone().addScaledVector(d0, -1); const g = glide(t, past.clone().addScaledVector(d0, -(t.len * .35)), .45, 'run', eIn);
  await wait(.2); // dodge!
  slowmo(.22, .7, .5); sound('whoosh'); play(a, 'jump', { speed: 1.4 }); const side = rightOf(d0).multiplyScalar(Math.random() < .5 ? 1 : -1);
  const from = a.root.position.clone(); await tween(.4, k => { a.root.position.copy(from).addScaledVector(side, 4.5 * eOut(k)); ground(a.root.position); a.root.position.y += Math.sin(k * Math.PI) * 1.4; rider.jolt = .6; });
  sound('chomp', .7); await g; setMood(t, 'angry');
  // counter: go for the arm on the near side
  const nearSide = ['L', 'R'].sort((x, y) => t.root.getObjectByName('FrontLowLeg' + x).getWorldPosition(V()).distanceTo(a.root.position) - t.root.getObjectByName('FrontLowLeg' + y).getWorldPosition(V()).distanceTo(a.root.position))[0];
  const arm = t.root.getObjectByName('FrontLowLeg' + nearSide), ap = () => arm.getWorldPosition(V());
  face(a, ap()); setMood(a, 'fierce', 3); await glide(a, ap().clone().addScaledVector(dirTo(t, a), a.len * .42).setY(0), .3, 'run');
  const atk = play(a, 'attack', { speed: 1.3, at: .42 }); await atk.hit;
  sound('bite'); slowmo(.15, .4); shake = .6; fx.blood(ap(), 0, 50, .8); setMood(t, 'hurt', 2.5); hitReact(t, 1, 1);
  clearShot(a, t, ap(), a.len * 1.5, a.len * .3, .25);
  // pull back, shaking
  sound('rip'); const back = dirTo(t, a); await tween(.7, k => { a.root.position.addScaledVector(back, .035); ground(a.root.position); a.add.headYaw = Math.sin(k * Math.PI * 7) * .35; t.add.bodyRoll = Math.sin(k * Math.PI) * .2; });
  a.add.headYaw = 0; t.add.bodyRoll = 0;
  const piece = severArm(t, nearSide); slowmo(.1, .6, .4); flash(.8); shake = 1; sound('splat'); sound('roar', 1.35);
  if (piece) { scene.add(piece); fx.bits.push({ m: piece, v: back.clone().multiplyScalar(5).add(V(0, 7, 0)), w: V(6, 3, 5), rest: false }); }
  t.bleedStump = 3; fx.chunks(ap(), 3, back, 0x8e1a1f);
  await wait(1, true); await glide(a, ringPos(a), .5, 'walk'); shot = null;
}
// 3. tail sweep to his legs, he stumbles; leap on his back and tear him in two
async function finisher(a, t) {
  const d0 = dirTo(a, t); setMood(a, 'fierce', 5); setMood(t, 'scared', 4); ban('FINISH HIM!', '', 1000); sound('roar', 1.1);
  sideShot(a, t, 1, 1, .2, .35);
  await glide(a, t.root.position.clone().addScaledVector(d0, -(t.len * .3 + a.len * .3)), .32, 'run');
  sound('whoosh'); const r0 = a.root.rotation.y; a.wave = 0;
  await tween(.42, k => { a.root.rotation.y = r0 + ease(k) * Math.PI * 2; a.add.tailYaw = Math.sin(k * Math.PI) * .9; a.wave = k * 12; });
  a.root.rotation.y = r0; a.add.tailYaw = 0; sound('smash'); shake = .7; flash(.4);
  // he stumbles to one knee
  tween(.4, k => { t.add.bodyRoll = .35 * eOut(k); t.add.bodyPitch = .25 * eOut(k); t.root.position.y = groundY(t.root.position.x, t.root.position.z) - .7 * eOut(k); }); hitReact(t, -1, 1);
  await wait(.4);
  const tp = t.root.position.clone(); const c0 = tp.clone().add(V(0, t.len * .3, 0));
  clearShot(a, t, c0, t.len * 1.1, t.len * .15, .45);
  await tween(.4, k => { a.add.neckPitch = -.5 * Math.sin(k * Math.PI); }); play(a, 'jump', { speed: 1.3 }); sound('whoosh');
  const from = a.root.position.clone(), top = tp.clone().addScaledVector(facing(t), -t.len * .08).add(V(0, t.len * .34, 0));
  await tween(.5, k => { a.root.position.lerpVectors(from, top, eOut(k)); a.root.position.y = lerp(from.y, top.y, k) + Math.sin(k * Math.PI) * 1.6; });
  face(a, tp.clone().addScaledVector(facing(t), t.len)); const atk = play(a, 'attack', { speed: .9, at: .45 }); await atk.hit;
  slowmo(.06, 1.1, .3); sound('bite'); sound('rip'); shake = 1.1; flash(1);
  const cutP = tp.clone().add(V(0, t.len * .3, 0)), n = facing(t).multiplyScalar(.95).add(V(0, .35, 0)).normalize();
  setShot(cutP.clone().addScaledVector(rightOf(facing(t)), t.len * .7).add(V(0, -.4, 0)), cutP.clone().add(V(0, .3, 0)), 0);
  setTimeout(() => setShot(cutP.clone().addScaledVector(rightOf(facing(t)), t.len * 1.25).addScaledVector(facing(t), -t.len * .3).add(V(0, 1.8, 0)), cutP.clone().add(V(0, -.5, 0)), .9), 900);
  const halves = fx.slice(t, cutP, n); t.alive = false;
  fx.blood(cutP, 0, 160, 1.8); fx.chunks(cutP, 14, V(0, 1, 0), 0x8e1a1f); fx.pool(cutP.clone(), t.len * .35); sound('splat');
  const land = ground(cutP.clone().addScaledVector(facing(t), -a.len * .7).addScaledVector(rightOf(facing(t)), a.len * .5));
  await tween(.6, k => { a.root.position.lerpVectors(top, land, k); a.root.position.y = lerp(top.y, land.y, eIn(k)); });
  await wait(.6, true);
  return halves;
}

// ---------------- the raider's attacks (wrong answers). Each one leaves a mark on Dash
async function bitShake(t, a) { // he lunges; Dash is too slow; jaws on the shoulder, shaken and thrown
  const d0 = dirTo(t, a); setMood(t, 'fierce', 3); setMood(a, 'scared', 3); sound('roar', .8); sideShot(a, t, 1, .9, .25, .3);
  play(t, 'attack', { speed: 1.1 }); await glide(t, a.root.position.clone().addScaledVector(d0, -(t.len * .42 + a.len * .12)), .32, 'run', eIn);
  sound('bite'); slowmo(.2, .35); shake = .8; flash(.9); const m = mouth(t); fx.blood(m, 0, 60, 1);
  addWound(a, a.B.neck.getWorldPosition(V()).addScaledVector(d0, -a.len * .2), a.len * .05); setMood(a, 'hurt', 2.5); sound('yelp', 1.25);
  const base = a.root.position.clone(), r = rightOf(d0);
  await tween(.8, k => { const s = Math.sin(k * Math.PI * 5) * (1 - k); a.root.position.copy(base).addScaledVector(r, s * 1.2); a.add.bodyRoll = s * .5; t.add.neckYaw = s * .5; rider.jolt = 1; }); // shaken
  t.add.neckYaw = 0; sound('whoosh'); const to = ground(base.clone().addScaledVector(r, 4).addScaledVector(d0, 2));
  await tween(.45, k => { a.root.position.lerpVectors(base, to, eOut(k)); ground(a.root.position); a.add.bodyRoll = .9 * Math.sin(k * Math.PI); });
  a.add.bodyRoll = 0; fx.blood(a.B.neck.getWorldPosition(V()), 0, 20, .5);
  await Promise.all([glide(t, ringPos(t), .6, 'walk'), glide(a, ringPos(a), .7, 'walk')]); shot = null;
}
async function tailSmash(t, a) { // he spins and his tail slams Dash's side; Dash is knocked down, the ranger nearly falls off
  const d0 = dirTo(t, a); setMood(t, 'fierce', 3); sound('growl', .6); sideShot(a, t, -1, 1, .25, .3);
  await glide(t, a.root.position.clone().addScaledVector(d0, -(t.len * .5)), .3, 'run');
  const r0 = t.root.rotation.y; sound('whoosh'); t.wave = 0;
  await tween(.5, k => { t.root.rotation.y = r0 + ease(k) * Math.PI * 2; t.add.tailYaw = Math.sin(k * Math.PI) * .8; t.wave = k * 12; });
  t.root.rotation.y = r0; t.add.tailYaw = 0; sound('smash'); slowmo(.25, .4); shake = 1; flash(.8);
  const hp = a.B.body.getWorldPosition(V()).addScaledVector(d0, -a.len * .3); fx.blood(hp, 0, 50, .9); addWound(a, hp, a.len * .06); setMood(a, 'hurt', 3); sound('yelp', 1.1);
  const hat = loseHat(rider, scene); if (hat) fx.flyPart(hat, d0.clone().multiplyScalar(4).add(V(0, 6, 0)));
  const base = a.root.position.clone(), to = ground(base.clone().addScaledVector(rightOf(d0), -1).addScaledVector(d0, 4.5));
  await tween(.5, k => { a.root.position.lerpVectors(base, to, eOut(k)); ground(a.root.position); a.add.bodyRoll = -1.1 * Math.sin(Math.min(1, k * 1.4) * Math.PI / 2); rider.jolt = 1.6; rider.lean = -.6 * k; });
  await wait(.5); fx.ring(ground(a.root.position.clone()).add(V(0, .1, 0)), 0xe8c189, 6);
  await tween(.5, k => { a.add.bodyRoll = -1.1 * (1 - eOut(k)); rider.lean = -.6 * (1 - k); }); a.add.bodyRoll = 0; rider.lean = 0; // scramble up
  await Promise.all([glide(t, ringPos(t), .6, 'walk'), glide(a, ringPos(a), .6, 'walk')]); shot = null;
}
async function blockHeadbutt(t, a) { // Dash attacks but bites armour; the raider smashes his head into Dash
  const d0 = dirTo(a, t); setMood(a, 'fierce', 2); sideShot(a, t, 1, .9, .25, .3);
  play(a, 'attack', { speed: 1.3, at: .42 }); await glide(a, t.root.position.clone().addScaledVector(d0, -(a.len * .5 + t.len * .2)), .3, 'run', eIn);
  sparks(t.plates[0] && t.plates[0].parent !== scene ? t.plates[0].getWorldPosition(V()) : mouth(a)); slowmo(.25, .3); setMood(a, 'scared', 1.5); setMood(t, 'fierce', 2);
  await tween(.25, k => { t.add.neckPitch = -.4 * k; t.add.headPitch = -.4 * k; });
  sound('smash'); shake = .9; flash(.8); await tween(.12, k => { t.add.neckPitch = -.4 + .9 * k; t.add.headPitch = -.4 + .8 * k; });
  const hp = a.B.head.getWorldPosition(V()).addScaledVector(d0, a.len * .2).add(V(0, .3, 0)); fx.blood(hp, 0, 40, .8); addWound(a, hp, a.len * .045); setMood(a, 'hurt', 2.5); sound('yelp', 1.3);
  const base = a.root.position.clone(), to = ground(base.clone().addScaledVector(d0, -5)); hitReact(a, 1, 1.3);
  await tween(.5, k => { a.root.position.lerpVectors(base, to, eOut(k)); ground(a.root.position); a.add.bodyPitch = -.3 * Math.sin(k * Math.PI); rider.jolt = 1.2; });
  t.add.neckPitch = t.add.headPitch = 0; a.add.bodyPitch = 0; fx.ring(ground(a.root.position.clone()).add(V(0, .1, 0)), 0xe8c189, 6);
  await Promise.all([glide(t, ringPos(t), .5, 'walk'), glide(a, ringPos(a), .5, 'walk')]); shot = null;
}

// ---------------- losing: Dash goes down, the ranger is thrown into the sand, and the raider drags Dash away
async function defeat() {
  const t = foe, a = me, d0 = dirTo(t, a); F.on = false; showFightUI(false); setMood(t, 'fierce', 20); setMood(a, 'scared', 3);
  sideShot(a, t, 1, 1.1, .25, .3); sound('roar', .75); play(t, 'attack', { speed: 1 });
  await glide(t, a.root.position.clone().addScaledVector(d0, -(t.len * .45)), .4, 'run', eIn);
  sound('smash'); sound('yelp', 1.2); slowmo(.15, .8, .4); shake = 1.2; flash(1);
  // the ranger flies off
  const rp = rider.root.getWorldPosition(V()); scene.attach(rider.root); rider.mode = 'thrown'; setPose(rider, 'jump', .1);
  const land = ground(rp.clone().addScaledVector(d0, 6).addScaledVector(rightOf(d0), 3)); const rq = rider.root.rotation.clone();
  tween(.9, k => { rider.root.position.lerpVectors(rp, land, k); rider.root.position.y = lerp(rp.y, land.y, k) + Math.sin(k * Math.PI) * 2.2; rider.root.rotation.set(rq.x - k * Math.PI * 1.5, rq.y, rq.z + k * .8); })
    .then(() => { rider.root.rotation.set(-Math.PI / 2, yawOf(d0.clone().negate()), 0); rider.root.position.y = land.y + .25; sound('splat', 1.5); fx.ring(land.clone().add(V(0, .1, 0)), 0xe8c189, 6); setPose(rider, 'idle', .1); });
  const hat = loseHat(rider, scene); if (hat) fx.flyPart(hat, d0.clone().multiplyScalar(3).add(V(0, 5, 0)));
  // Dash crashes down
  const base = a.root.position.clone(), to = ground(base.clone().addScaledVector(d0, 3.5)); play(a, 'death', { speed: 1.1, hold: true }); setMood(a, 'hurt', 30);
  await tween(.6, k => { a.root.position.lerpVectors(base, to, eOut(k)); ground(a.root.position); }); fx.ring(to.clone().add(V(0, .1, 0)), 0xe8c189, 6); sound('smash', .7);
  await wait(.8, true);
  // seen from the sand, next to the ranger: the raider stands over Dash and roars
  const rpos = rider.root.position.clone(), fromD = flat(rpos).sub(flat(a.root.position)).normalize(); setShot(rpos.clone().addScaledVector(fromD, 3).add(V(0, 1.3, 0)), a.root.position.clone().lerp(t.root.position, .5).add(V(0, t.len * .25, 0)), .8);
  await glide(t, a.root.position.clone().addScaledVector(dirTo(a, t), t.len * .35), .8, 'walk'); face(t, a.root.position);
  await tween(.6, k => { t.add.neckPitch = -.8 * Math.sin(k * Math.PI / 2); t.add.headPitch = -.6 * Math.sin(k * Math.PI / 2); }); play(t, 'attack', { speed: .5 }); sound('roar', .6); shake = 1;
  say('Tops', 'NO! Get off him!', 2400); await wait(1.6, true); t.add.neckPitch = t.add.headPitch = 0;
  // he takes Dash's tail in his jaws and drags him off toward the King's land
  const away = V(0, 0, -1); face(t, t.root.position.clone().add(away)); t.add.neckPitch = .55; a.root.rotation.y = yawOf(away.clone().negate()) + .3;
  rider.root.rotation.set(0, yawOf(flat(t.root.position).sub(flat(rpos))), 0); rider.root.position.y = groundY(rpos.x, rpos.z); setPose(rider, 'sit', .3); // the ranger sits up in the sand
  const tp0 = t.root.position.clone(), far = tp0.clone().addScaledVector(away, 10).add(V(0, 1.5, 0)), back = flat(rpos).sub(flat(far)).normalize(); setShot(rpos.clone().addScaledVector(back, 5).add(V(0, 2.6, 0)), far, 1.2);
  say('Tops', 'He\'s taking Dash to the King\'s cages!', 3800); sound('growl', .6); t.base = 'walk'; t.speed = .6;
  await tween(4.5, k => { t.root.position.copy(tp0).addScaledVector(away, k * 14); ground(t.root.position); const m = mouth(t); a.root.position.copy(m).addScaledVector(away, -a.len * .55); ground(a.root.position); if (Math.random() < .08) fx.blood(a.root.position.clone().add(V(0, .3, 0)), 0, 2, .3); });
  ban('DASH WAS TAKEN!', 'Scar dragged him to the King\'s cages.', 2600); await wait(2.4, true);
  const card = h('div', { class: 'start' }, h('div', { class: 'card' }, h('div', { class: 'kick' }, 'Scar won this time'), h('h1', {}, 'Dash was taken!'), h('p', {}, 'Scar dragged Dash off to the King\'s cages. Read each question slowly, and try again.'),
    h('button', { class: 'go', onclick: () => { location.search = '?near=1'; } }, 'Try again')));
  document.body.append(card);
}

// ---------------- eating and growing
async function eat(a, halves) {
  setMood(a, 'happy', 8); say('Tops', 'Eat up, Dash! It makes you stronger!', 2600);
  for (const hv of halves) {
    const p = hv.getWorldPosition(V()); face(a, p); await glide(a, p.clone().addScaledVector(dirTo(p, a), a.len * .5), .4, 'walk');
    const sr = rightOf(dirTo(a, p)); setShot(p.clone().addScaledVector(sr, a.len * 1.3).addScaledVector(dirTo(p, a), a.len * .6).add(V(0, 2.4, 0)), p.clone().add(V(0, 1.2, 0)), .3);
    for (let i = 0; i < 2; i++) { const atk = play(a, 'attack', { speed: 1.5, at: .45 }); await atk.hit; sound('chomp'); shake = .3; const m = mouth(a);
      fx.blood(m, 0, 25, .6); fx.chunks(m, 2, V(0, 1, 0), 0x8e1a1f); const s0 = hv.scale.x; await tween(.12, k => hv.scale.setScalar(lerp(s0, s0 * .55, k))); await atk.end; }
    sound('gulp'); fx.toMouth(hv, () => mouth(a)); setGrow(growth + .17);
  }
  // every loose chunk (and the torn-off arm) flies into its mouth
  const ap = a.root.position, f = facing(a); setShot(ap.clone().addScaledVector(f, a.len * 1.4).addScaledVector(rightOf(f), a.len * .9).add(V(0, 3, 0)), ap.clone().add(V(0, 2.5, 0)), .5); a.add.neckPitch = .25;
  sound('slurp'); await fx.suck(() => mouth(a), 1.3, () => { setGrow(growth + .015); }); a.add.neckPitch = 0; sound('gulp');
  await wait(.4, true);
  if (growth >= 1) await growUp(a);
}
async function growUp(a) {
  const f = facing(a), ap = a.root.position.clone(); setShot(ap.clone().addScaledVector(f, a.len * 1.6).addScaledVector(rightOf(f), a.len * 1.2).add(V(0, 3, 0)), ap.clone().add(V(0, 3, 0)), .6);
  ban('DASH IS GROWING!', 'Hatchling → Young', 1800); sound('grow');
  const s0 = a.root.scale.x; for (let i = 0; i < 3; i++) { await tween(.18, k => a.root.scale.setScalar(s0 * (1 + .12 * i / 3) * (1 + Math.sin(k * Math.PI) * .06))); sound('pop'); }
  await tween(.6, k => a.root.scale.setScalar(lerp(s0 * 1.04, s0 * 1.28, eOut(k))), true); fx.ring(ground(a.root.position.clone()).add(V(0, .1, 0)), 0xffd34a);
  await wait(.7, true); ban('NEW!', 'Bone spikes', 1500); sound('spike');
  const sp = addSpikes(a, 0xf1e6cc, 9, 1.1, [a.saddleZ, a.len * .13]); sp.forEach(s => { s.userData.s0 = s.scale.clone(); s.scale.multiplyScalar(.01); });
  const L = a.len * a.root.scale.x; setShot(a.root.position.clone().addScaledVector(rightOf(f), L * 1.05).addScaledVector(f, -L * .15).add(V(0, L * .5, 0)), a.root.position.clone().add(V(0, L * .2, 0)), .4);
  for (const s of sp) { await tween(.09, k => s.scale.copy(s.userData.s0).multiplyScalar(Math.max(.01, k * 1.2))); s.scale.copy(s.userData.s0); sound('pop'); }
  setGrow(.08); await tween(.5, k => { a.add.neckPitch = -.6 * Math.sin(k * Math.PI); }); play(a, 'attack', { speed: .7 }); sound('roar', 1.3); setMood(a, 'proud', 3); rider.jolt = .6;
  await wait(1.4, true);
}
async function kingReveal() {
  const away = V(0, 0, -1), kp = ground(F.c.clone().addScaledVector(away, 62).add(V(18, 0, 0))); kp.y -= .6; king.root.position.copy(kp); face(king, me.root.position); king.root.visible = true;
  sound('quake'); shake = .9; const d = dirTo(me, king), sd = rightOf(d);
  setShot(me.root.position.clone().addScaledVector(d, -9).addScaledVector(sd, 5).add(V(0, 1.5, 0)), kp.clone().add(V(0, 12, 0)).addScaledVector(sd, 4), 1.4);
  me.look = kp.clone().add(V(0, 14, 0)); me.lookFixed = true; setMood(me, 'scared', 6); face(me, kp);
  await wait(1.2, true); await tween(.6, k => { king.add.neckPitch = -.7 * Math.sin(k * Math.PI); king.add.headPitch = -.5 * Math.sin(k * Math.PI); }); play(king, 'attack', { speed: .55 }); sound('roar', .55); shake = 1.2;
  say('The Desert King', 'That was only a scout, little ranger. Your dinos belong to ME now. Come and take them back… if you can.', 6000, true);
  setTimeout(() => setShot(kp.clone().addScaledVector(d, -24).addScaledVector(sd, -14).add(V(0, 14, 0)), king.B.head.getWorldPosition(V()), 1.2), 2600);
  await wait(5.5, true); const f = facing(me); setShot(me.root.position.clone().addScaledVector(f, -me.len * 1.2).addScaledVector(rightOf(f), me.len * .8).add(V(0, me.len * .6, 0)), me.B.head.getWorldPosition(V()).addScaledVector(f, 4), .8);
  setMood(me, 'angry'); say('Tops', 'We will, Dash. We\'ll free every one of them.', 3500); await wait(3, true);
}

// ---------------- questions (sample set until the finals content arrives)
const QS = [
  { s: 'Math', q: 'Round 467 to the nearest ten.', a: '470', o: ['460', '470', '500'] },
  { s: 'Spelling', q: 'Which word is spelled right?', a: 'because', o: ['becuz', 'because', 'becase'] },
  { s: 'Science', q: 'Which sense organ helps you smell?', a: 'nose', o: ['ear', 'nose', 'skin'] },
  { s: 'Math', q: '$5.00 − $2.35 = ?', a: '$2.65', o: ['$2.65', '$3.35', '$2.75'] },
  { s: 'Grammar', q: '___ she like pizza?', a: 'Does', o: ['Do', 'Does', 'Is'] },
  { s: 'Math', q: '308 + 245 = ?', a: '553', o: ['543', '553', '563'] },
  { s: 'Vocab', q: 'Which word means "very big"?', a: 'huge', o: ['tiny', 'huge', 'quick'] },
];
let qi = 0;
function ask() {
  const it = QS[qi++ % QS.length]; qp.innerHTML = ''; const opts = h('div', { class: 'opts' });
  return new Promise(res => {
    it.o.slice().sort(() => Math.random() - .5).forEach(o => opts.append(h('button', { onclick: (e) => { if (qp.dataset.lock) return; qp.dataset.lock = 1; const ok = o === it.a; e.target.classList.add(ok ? 'right' : 'wrong'); sound(ok ? 'right' : 'wrong');
      if (!ok) [...opts.children].find(b => b.textContent === it.a).classList.add('right'); setTimeout(() => { qp.classList.add('hide'); delete qp.dataset.lock; res(ok); }, ok ? 380 : 1100); } }, o)));
    qp.append(h('p', { class: 'q' }, h('em', {}, it.s), it.q), opts); qp.classList.remove('hide'); window.__ans = it.a;
  });
}
const setPips = (tag, n) => tag.querySelectorAll('.pips i').forEach((p, i) => p.classList.toggle('off', i >= n));
let growth = .55; const setGrow = (v) => { growth = v; meTag.querySelector('.grow i').style.width = Math.min(100, v * 100) + '%'; meTag.querySelector('.grow').classList.toggle('full', v >= 1); };

// ---------------- the encounter: he smells you, turns, sees you, roars
async function encounter() {
  encountered = true; controls = false; stick.classList.add('hidden'); hint.classList.add('hidden'); mode = 'scene';
  const stop = tween(.8, k => { spd *= .85; me.root.position.addScaledVector(facing(me), spd * .016); ground(me.root.position); });
  foe.base = 'idle'; foe.add.headYaw = 0;
  // from behind Dash: far off, the raider lifts his head
  const mp = me.root.position, d = dirTo(me, foe), r = rightOf(d);
  setShot(mp.clone().addScaledVector(d, -9).addScaledVector(r, 3.5).add(V(0, 4.2, 0)), foe.root.position.clone().add(V(0, 3, 0)), .6);
  await stop; me.base = 'idle'; spd = 0; await tween(.6, k => { foe.add.neckPitch = lerp(foe.add.neckPitch, -.25, k); }); sound('growl', .5);
  foe.look = me.B.head.getWorldPosition(V()); await tween(.5, k => { foe.root.rotation.y = angLerp(foe.root.rotation.y, yawOf(dirTo(foe, me)), k); });
  alertS.visible = true; alertS.position.copy(foe.B.head.getWorldPosition(V())).add(V(0, 3, 0)); sound('spot'); setMood(foe, 'fierce'); setMood(me, 'scared', 3); rider.jolt = .6;
  await tween(.5, k => alertS.scale.setScalar(2.4 * (1 + Math.sin(k * Math.PI) * .4)), true); await wait(.5, true); alertS.visible = false;
  // he charges in close
  const stopAt = ground(me.root.position.clone().addScaledVector(dirTo(me, foe), 15)); foe.speed = 1.1; const g = glide(foe, stopAt, 1.3, 'run', x => x);
  await wait(.6); setShot(mp.clone().addScaledVector(d, -7).addScaledVector(r, 5).add(V(0, 2.5, 0)), stopAt.clone().add(V(0, 3.5, 0)), .5); await g; foe.speed = 1;
  // the roar: low and close, in his face
  const hp = foe.B.head.getWorldPosition(V()), fd = facing(foe); setShot(hp.clone().addScaledVector(fd, 9).addScaledVector(rightOf(fd), 4.5).add(V(0, -1.4, 0)), hp.clone().add(V(0, -.8, 0)), .25);
  await tween(.4, k => { foe.add.neckPitch = -.75 * eOut(k); foe.add.headPitch = -.55 * eOut(k); });
  play(foe, 'attack', { speed: .45 }); sound('roar', .7); shake = 1.3; fx.ring(ground(foe.root.position.clone().addScaledVector(fd, 3)).add(V(0, .15, 0)), 0xe8c189, 6);
  setMood(me, 'scared', 2.5); tween(.6, k => { me.root.position.addScaledVector(facing(me), -.04); ground(me.root.position); rider.lean = .3 * Math.sin(k * Math.PI); });
  say('Tops', 'One of the King\'s raiders! Answer right, and Dash attacks!', 4200); await wait(1.8, true);
  await tween(.4, k => { foe.add.neckPitch = -.75 * (1 - k); foe.add.headPitch = -.55 * (1 - k); });
  // Dash roars back
  setShot(mp.clone().addScaledVector(d, 7).addScaledVector(r, 7).add(V(0, 2.6, 0)), mp.clone().add(V(0, 2.6, 0)), .35); setMood(me, 'angry');
  await tween(.35, k => { me.add.neckPitch = -.5 * Math.sin(k * Math.PI / 2); }); play(me, 'attack', { speed: .7 }); sound('roar', 1.35); rider.jolt = .8; await wait(1, true); me.add.neckPitch = 0;
  ban('FIGHT!', '', 1100); sound('start'); shot = null; mode = 'fight'; F.on = true; circleFrom(); showFightUI(true);
  await wait(1.3, true); fightLoop();
}
let myHp = 3, foeHp = 3;
async function fightLoop() {
  setPips(meTag, 3); setPips(foeTag, 3); setGrow(.55); let halves = null, fi = 0;
  const foeMoves = [bitShake, tailSmash, blockHeadbutt];
  while (foeHp > 0 && myHp > 0) {
    setMood(me, myHp < 3 ? 'angry' : 'angry'); F.circling = true;
    const ok = await ask(); F.circling = false; me.add.neckYaw = me.add.headYaw = foe.add.neckYaw = foe.add.headYaw = 0;
    if (ok) { foeHp--; setPips(foeTag, foeHp); if (foeHp === 2) await comboBite(me, foe); else if (foeHp === 1) await dodgeArm(me, foe); else halves = await finisher(me, foe); }
    else { myHp--; setPips(meTag, myHp); if (myHp <= 0) break; await foeMoves[fi++ % 3](foe, me); if (myHp === 1) say('Tops', 'Dash is badly hurt! One leaf left. Read it slowly.', 3000); }
    if (foeHp > 0) circleFrom();
  }
  if (myHp <= 0) return defeat();
  F.on = false; ban('YOU WIN!', '', 1400); await wait(1, true); mode = 'scene';
  await eat(me, halves); await kingReveal(); end();
}
function end() { const card = h('div', { class: 'start' }, h('div', { class: 'card' }, h('div', { class: 'kick' }, 'Fight lab'), h('h1', {}, 'Again?'), h('p', {}, 'This is a test of one fight. The real adventure has many more dinos to fight and free.'), h('button', { class: 'go', onclick: () => { location.search = ''; } }, 'Ride again'))); document.body.append(card); }

// ---------------- loop
let last = performance.now(), T0 = 0;
function tick(now) {
  requestAnimationFrame(tick); const rdt = Math.min(.05, (now - last) / 1000); last = now; T0 += rdt;
  if (slowT > 0) { slowT -= rdt; if (slowT <= 0) slow = slowTo; } else slow += (1 - slow) * Math.min(1, rdt * 4);
  const dt = rdt * slow;
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; tw.t += tw.real ? rdt : dt; const k = Math.min(1, tw.t / tw.dur); tw.fn(k); if (k >= 1) { tweens.splice(i, 1); tw.res(); } }
  if (me) {
    if (mode === 'ride' && controls) ride(dt);
    if (!encountered && foe.alive && !Q.has('pose')) patrol(dt);
    if (F.on && F.circling) circling(dt);
    [me, foe, king].forEach(d => { if (!d.root.visible || (d.alive === false && d !== me)) return; updateDino(d, dt); tickWaits(d); });
    if (foe.alive) { if (encountered) foe.look = me.B.head.getWorldPosition(V()); else foe.look = null; }
    if (!me.lookFixed) me.look = encountered && foe.alive ? foe.B.head.getWorldPosition(V()) : null;
    if (rider.mode === 'ride') rider.root.scale.setScalar(1 / me.root.scale.x);
    updateRider(rider, dt, { stride: me.stride || 0, speed: mode === 'ride' ? spd / 10 : 0 });
    // the stump and Dash's wounds keep bleeding a little
    if (foe.bleedStump > 0 && foe.stump) { foe.bleedStump -= dt; if (Math.random() < .6) fx.blood(foe.stump.getWorldPosition(V()), 0, 3, .45); }
    bleeders.forEach(b => { b.t += dt; if (b.t > .5 && b.life > 0) { b.t = 0; b.life -= .5; if (b.w.parent && Math.random() < .5) fx.blood(b.w.getWorldPosition(V()), 0, 1, .15); } });
    (scene.userData.flags || []).forEach((f, i) => { f.rotation.y = Math.sin(T0 * 2 + i) * .25; });
    const tgt = mode === 'fight' ? F.c : me.root.position; sun.target.position.copy(tgt); sun.position.copy(tgt).add(SUNOFF); scene.userData.sky.position.copy(cam.position);
  }
  fx.update(dt); shake = Math.max(0, shake - rdt * 2.2); updCam(rdt);
  R.render(scene, cam);
}

(async () => {
  await loadModels(); await loadRider(); build(); requestAnimationFrame(tick);
  if (Q.has('pose')) { window.__lab = { me, foe, king, rider, setShot, setMood, scene, V, R, cam, severArm, play, fx }; shot = { p: V(0, 4, 16), l: V(0, 3, 0), g: 0 }; return; }
  { const m = me.root.position, f = facing(me); camYaw = me.root.rotation.y + Math.PI; setShot(m.clone().addScaledVector(f, 7).addScaledVector(rightOf(f), 4).add(V(0, 3, 0)), m.clone().add(V(0, 2.6, 0)), 0); }
  const card = h('div', { class: 'start' }, h('div', { class: 'card' }, h('div', { class: 'kick' }, 'The Desert King · Fight lab'),
    h('h1', {}, NEAR ? 'Round two' : 'Into the desert'), h('p', {}, NEAR ? 'Scar\'s camp is just ahead. This time, win!' : 'Something huge left tracks in the sand. Ride Dash and follow them.'),
    h('button', { class: 'go', onclick: () => { card.remove(); sound('start'); start(); } }, 'Ride!')));
  document.body.append(card);
})();
function start() {
  mode = 'ride'; controls = true; shot = null; stick.classList.remove('hidden'); if (!AUTO) hint.classList.remove('hidden');
  say('Tops', NEAR ? 'Scar\'s camp is just ahead. We can beat him this time!' : 'Look, Dash! Giant tracks. Follow them, but be careful…', 4200);
}
