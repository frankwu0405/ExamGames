// Dino Fight Lab: one fight in the desert, to judge the look and feel before building the adventure.
// Each question is one hit. Right: your dino attacks. Wrong: the raider attacks you. Three hits and the raider is torn in two, and your dino eats it and grows.
import * as THREE from 'three';
import { loadModels, makeDino, updateDino, tickWaits, play, setMood, addBandana, addSpikes, addArmour, addPaint, addScar, addCrown, addSail, wound, headPoint } from './dino.js';
import { FX } from './fx.js';
import { sound } from './sound.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };

// ---------------- renderer, scene
const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); R.setSize(innerWidth, innerHeight); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.localClippingEnabled = true;
document.body.append(R.domElement);
const scene = new THREE.Scene(); const SKY = new THREE.Color(0xf0c58e); scene.fog = new THREE.Fog(SKY, 70, 260);
const cam = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, .1, 900);
addEventListener('resize', () => { R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
scene.add(new THREE.HemisphereLight(0xfff0d8, 0x9a6a3c, 1.35));
const sun = new THREE.DirectionalLight(0xffe2b0, 2.6); sun.position.set(-30, 46, 24); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 140 }); sun.shadow.bias = -.0006; scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight(0xffb0a0, .8); rim.position.set(20, 10, -30); scene.add(rim);

// sky dome: warm haze at the horizon, deep blue above
{ const g = new THREE.SphereGeometry(600, 24, 12), m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color(0x3f78c4) }, mid: { value: new THREE.Color(0xa9c6e0) }, hor: { value: SKY } },
  vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform vec3 top, mid, hor; varying vec3 p; void main(){ float y = max(p.y, 0.); vec3 c = mix(hor, mid, smoothstep(0., .18, y)); c = mix(c, top, smoothstep(.18, .75, y)); gl_FragColor = vec4(c, 1.); }' });
  scene.add(new THREE.Mesh(g, m)); }
// desert: flat arena in the middle, dunes around, red mesas far out, rocks, bones, cacti
const noise = (x, z) => Math.sin(x * .045) * Math.cos(z * .05) * 3.2 + Math.sin(x * .11 + z * .07) * 1.3 + Math.sin(z * .19 - x * .03) * .5;
const groundY = (x, z) => { const r = Math.hypot(x, z); return noise(x, z) * clamp((r - 22) / 30, 0, 1) - .02; };
{ const g = new THREE.PlaneGeometry(520, 520, 110, 110); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = []; const c1 = new THREE.Color(0xe8c189), c2 = new THREE.Color(0xd9a466), c3 = new THREE.Color(0xf1d3a1), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = groundY(x, z); p.setY(i, y); t.copy(c1).lerp(c2, clamp(.5 + noise(x * 1.7, z * 1.7) * .18, 0, 1)).lerp(c3, clamp(y / 6, 0, .6)); col.push(t.r, t.g, t.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const ground = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); ground.receiveShadow = true; scene.add(ground); }
const rockM = new THREE.MeshStandardMaterial({ color: 0xb86a3c, roughness: .95, flatShading: true }), rockM2 = new THREE.MeshStandardMaterial({ color: 0x8c4a2c, roughness: .95, flatShading: true });
const rand = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + rand() * .4, r = 150 + rand() * 90, hgt = 25 + rand() * 40, w = 18 + rand() * 26;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(w * .82, w, hgt, 7, 3), i % 2 ? rockM : rockM2); m.position.set(Math.cos(a) * r, hgt / 2 - 2, Math.sin(a) * r); m.rotation.y = rand() * 6; scene.add(m);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(w * .86, w * .82, 2.4, 7), rockM2); cap.position.set(m.position.x, hgt - 1.6, m.position.z); cap.rotation.y = m.rotation.y; scene.add(cap); }
for (let i = 0; i < 26; i++) { const a = rand() * Math.PI * 2, r = 20 + rand() * 60, s = .8 + rand() * 2.6; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rand() < .5 ? rockM : rockM2); const x = Math.cos(a) * r, z = Math.sin(a) * r; m.position.set(x, groundY(x, z) + s * .35, z); m.rotation.set(rand(), rand() * 6, rand()); m.scale.y = .6 + rand() * .5; m.castShadow = true; m.receiveShadow = true; scene.add(m); }
const cactM = new THREE.MeshStandardMaterial({ color: 0x5f8f3a, roughness: .8, flatShading: true });
for (let i = 0; i < 12; i++) { const a = rand() * Math.PI * 2, r = 24 + rand() * 50, x = Math.cos(a) * r, z = Math.sin(a) * r, H = 3 + rand() * 4; const g = new THREE.Group(); g.position.set(x, groundY(x, z), z);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, H, 7), cactM); t.position.y = H / 2; g.add(t);
  [-1, 1].forEach(sd => { if (rand() < .3) return; const y = H * (.35 + rand() * .3); const arm = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, 1.2, 6), cactM); arm.rotation.z = Math.PI / 2; arm.position.set(sd * .8, y, 0); g.add(arm); const up = new THREE.Mesh(new THREE.CylinderGeometry(.3, .32, 1.6, 6), cactM); up.position.set(sd * 1.35, y + .7, 0); g.add(up); });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); }
// old bones half in the sand
const boneM = new THREE.MeshStandardMaterial({ color: 0xf2e6cc, roughness: .8, flatShading: true });
[[-14, 12, .3], [17, -11, 2.2], [-20, -15, 4]].forEach(([x, z, r]) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r;
  for (let i = 0; i < 6; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(1.3 - Math.abs(i - 2.5) * .15, .12, 5, 12, Math.PI), boneM); rib.position.set(i * .7 - 1.8, 0, 0); rib.rotation.y = Math.PI / 2; g.add(rib); }
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, 5, 6), boneM); sp.rotation.z = Math.PI / 2; sp.position.y = 1.15; g.add(sp); scene.add(g); });

// ---------------- fx, sound, ui
const fx = new FX(scene, groundY); fx.skin = 0x4a2418;
const ui = h('div', { class: 'ui' }); document.body.append(ui);
const flashEl = h('div', { class: 'flash' }); document.body.append(flashEl);
const meTag = h('div', { class: 'tag me' }, h('small', {}, 'Your dino'), h('b', {}, 'Dash'), h('div', { class: 'pips' }, h('i'), h('i'), h('i')), h('small', {}, 'Growth'), h('div', { class: 'grow' }, h('i')));
const foeTag = h('div', { class: 'tag foe' }, h('small', {}, "The King's raider"), h('b', {}, 'Scar'), h('div', { class: 'pips' }, h('i'), h('i'), h('i')));
const qp = h('div', { class: 'qp hide' }); const banner = h('div', { class: 'banner' }); const sayEl = h('div', { class: 'say' });
ui.append(meTag, foeTag, qp, banner, sayEl);
const say = (who, text, ms = 3200, king) => { sayEl.innerHTML = ''; sayEl.append(h('b', {}, who), text); sayEl.className = 'say on' + (king ? ' king' : ''); clearTimeout(say.t); say.t = setTimeout(() => sayEl.className = 'say', ms); };
const ban = (t, sub, ms = 1300) => { banner.innerHTML = ''; banner.append(t); if (sub) banner.append(h('small', {}, sub)); banner.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.5)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .15 }, { opacity: 1, offset: .75 }, { opacity: 0, transform: 'translate(-50%,-60%) scale(.96)' }], { duration: ms, easing: 'ease-out' }); };
const flash = (s = 1) => flashEl.animate([{ opacity: .9 * s }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });

// ---------------- time: slow motion, tweens, waits
let slow = 1, slowT = 0, slowTo = 1, shake = 0; const tweens = [];
function slowmo(k, dur, back = .25) { slow = k; slowT = dur; slowTo = back; }
function tween(dur, fn, real) { return new Promise(res => tweens.push({ t: 0, dur, fn, res, real })); }
const wait = (s, real) => tween(s, () => { }, real);

// ---------------- the dinos
let me, foe, king;
const ME = V(-6.5, 0, 0), FOE = V(6.5, 0, 0);
function build() {
  me = makeDino('raptor', { len: 6.2, colors: { Brown: 0x3f8f4a, LightBrown: 0xe9d27a, Black: 0x24170f }, eyes: { f: .42, u: .7, r: .2, iris: 0xf2b632, slit: false, lid: 0x2f6b39, brow: 0x24502c, fwd: .4, sink: .3 } });
  addBandana(me, 0xd8443a); me.name = 'Dash';
  me.root.position.copy(ME); me.root.rotation.y = Math.PI / 2; scene.add(me.root);
  foe = makeDino('trex', { len: 8.6, tint: 0xd27a52, eyes: { f: .5, u: .78, r: .15, iris: 0xff3a1e, glow: true, slit: true, lid: 0x3a1c12, brow: 0x2a120a, fwd: .25, white: 0xf0d8a8, sink: .55, flat: .55 } });
  foe.slit = true; foe.plates = addArmour(foe, [.66, .55, .44]); addPaint(foe, 0xe8dcc8); addScar(foe, 1); foe.eyes[1].lock = .2; setMood(foe, 'fierce');
  foe.root.position.copy(FOE); foe.root.rotation.y = -Math.PI / 2; scene.add(foe.root);
  // the King, watching from the ridge: a giant sail-backed rex with a crown
  king = makeDino('trex', { len: 30, tint: 0x6f5a52, eyes: { f: .5, u: .78, r: .13, iris: 0xffb020, glow: true, slit: true, lid: 0x1d1410, brow: 0x120c08, fwd: .25, white: 0xffe9b0, sink: .55, flat: .55 } });
  king.slit = true; addSail(king, 0x8e2418); addCrown(king); addArmour(king, [.66, .57], 0x2a2424, 0xe2b23c); addScar(king, -1); setMood(king, 'proud');
  king.root.position.set(34, groundY(34, -38) - .6, -38); king.root.rotation.y = -2.25; king.root.visible = false; scene.add(king.root);
  me.look = foe.root.position.clone().setY(4); foe.look = me.root.position.clone().setY(3);
}

// ---------------- camera director: either a fixed shot or the default battle framing
let shot = null; const camP = V(), camL = V();
const battleShot = () => { const P = [me.root.position, foe.root.position, foe.B.head.getWorldPosition(V()), me.B.head.getWorldPosition(V())]; const c = V(); P.forEach(p => c.add(p)); c.multiplyScalar(.25); let r = 0; P.forEach(p => r = Math.max(r, p.distanceTo(c)));
  const asp = Math.min(1, cam.aspect * .75), dist = (r + 1) / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) / asp * .78 + 2; return { p: c.clone().add(V(-.12, .3, 1).normalize().multiplyScalar(dist)), l: c.clone().add(V(0, -.6, 0)) }; };
// frame a set of points from the camera's side, tilted by yaw (radians from straight-on) and seen from height h (0..1)
function frame(pts, { yaw = 0, h = .28, k = 1.05, glide = .3, up = 0 } = {}) { const c = V(); pts.forEach(p => c.add(p)); c.multiplyScalar(1 / pts.length); let r = 0; pts.forEach(p => r = Math.max(r, p.distanceTo(c))); r = Math.max(r, 3);
  const asp = Math.min(1, cam.aspect * .75); const dist = r / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) / asp * k * .8 + 1.5; const dir = V(Math.sin(yaw), h, Math.cos(yaw)).normalize();
  setShotRaw(c.clone().addScaledVector(dir, dist), c.clone().add(V(0, up, 0)), glide); }
const pts = (...ds) => ds.flatMap(d => [d.root.position.clone(), d.B.head.getWorldPosition(V()), d.root.position.clone().add(V(0, d.len * .35, 0))]);
function setShotRaw(p, l, glide) { shot = { p, l, g: glide }; if (!glide) { camP.copy(p); camL.copy(l); } }
function setShot(p, l, glide = 0) { if (cam.aspect < 1) p = l.clone().add(p.clone().sub(l).multiplyScalar(Math.min(2.2, .8 / cam.aspect))); shot = { p, l, g: glide }; if (!glide) { camP.copy(p); camL.copy(l); } }
function updCam(dt) { const s = shot || battleShot(); const k = shot && !shot.g ? 1 : 1 - Math.exp(-dt * (shot ? 1 / Math.max(.05, shot.g) * 2.2 : 3)); camP.lerp(s.p, k); camL.lerp(s.l, k);
  cam.position.copy(camP); if (shake > 0) { cam.position.x += (Math.random() - .5) * shake; cam.position.y += (Math.random() - .5) * shake * .7; } cam.lookAt(camL); }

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
    const shuffled = it.o.slice().sort(() => Math.random() - .5);
    shuffled.forEach(o => opts.append(h('button', { onclick: (e) => { if (qp.dataset.lock) return; qp.dataset.lock = 1; const ok = o === it.a; e.target.classList.add(ok ? 'right' : 'wrong'); sound(ok ? 'right' : 'wrong');
      if (!ok) [...opts.children].find(b => b.textContent === it.a).classList.add('right'); setTimeout(() => { qp.classList.add('hide'); delete qp.dataset.lock; res(ok); }, ok ? 380 : 1100); } }, o)));
    qp.append(h('p', { class: 'q' }, h('em', {}, it.s), it.q), opts); qp.classList.remove('hide'); window.__ans = it.a;
  });
}
const setPips = (tag, n) => tag.querySelectorAll('.pips i').forEach((p, i) => p.classList.toggle('off', i >= n));
let growth = .55; const setGrow = (v) => { growth = v; meTag.querySelector('.grow i').style.width = Math.min(100, v * 100) + '%'; meTag.querySelector('.grow').classList.toggle('full', v >= 1); };

// ---------------- moves
const mouthW = (d) => d.B.head.localToWorld(d.B.head.worldToLocal(d.root.localToWorld(headPoint(d, 0, .3, 1.02)))).clone();
const facing = (d) => V(Math.sin(d.root.rotation.y), 0, Math.cos(d.root.rotation.y));
async function stepTo(d, x, dur, base = 'run') { const from = d.root.position.clone(), to = V(x, 0, d.root.position.z); d.base = base; await tween(dur, k => d.root.position.lerpVectors(from, to, ease(k))); d.base = 'idle'; }
function hitReact(d, side = 1, big = 1) { // snap the head and body back, then settle
  return tween(.7, k => { const e = k < .15 ? k / .15 : Math.pow(1 - (k - .15) / .85, 2); d.add.headPitch = -.5 * e * big; d.add.headYaw = .45 * side * e * big; d.add.neckPitch = -.35 * e * big; d.add.bodyRoll = .18 * side * e * big; d.root.position.x += facing(d).x * -.04 * e * big; }).then(() => { d.add.headPitch = d.add.headYaw = d.add.neckPitch = d.add.bodyRoll = 0; });
}
function knockPlate(d, dir) { const p = d.plates && d.plates.find(q => q.parent); if (!p) return; const w = p.getWorldPosition(V()); scene.attach(p); fx.flyPart(p, dir.clone().multiplyScalar(6).add(V(0, 7, (Math.random() - .5) * 4))); sound('clang'); return w; }

// your dino lunges and bites the neck
async function mvBite(a, t, last) {
  const gap = a.len * .42 + t.len * .18; const from = a.root.position.x, dir = Math.sign(t.root.position.x - from);
  frame([...pts(a), ...pts(t)], { yaw: -.35 * dir, h: .22, k: .8, glide: .35 });
  setMood(a, 'fierce', 2.2); sound('growl', .7);
  await tween(.22, k => { a.add.neckPitch = -.35 * k; a.add.bodyPitch = .12 * k; });
  const atk = play(a, 'attack', { speed: 1.25, at: .42 });
  await tween(.28, k => { a.root.position.x = lerp(from, t.root.position.x - dir * gap, eIn(k)); a.add.neckPitch = -.35 + .7 * k; });
  await atk.hit; slowmo(.12, .5); sound('bite'); shake = .55; flash(.6);
  const m = mouthW(a); fx.blood(m, dir, 70, 1.1); fx.chunks(m, 5, V(dir, 1, 0), 0x8e1a1f); wound(t, m, t.len * .045); knockPlate(t, V(dir, 0, 0));
  setMood(t, 'hurt', 1.2); hitReact(t, dir, 1.2); sound('yelp', .9);
  await wait(.35, true); a.add.neckPitch = 0; a.add.bodyPitch = 0;
  await atk.end; await stepTo(a, from, .45, 'walk'); a.root.position.x = from; shot = null;
}
// spin and smash the head with the tail
async function mvTail(a, t) {
  const from = a.root.position.x, dir = Math.sign(t.root.position.x - from), r0 = a.root.rotation.y;
  frame([...pts(a), ...pts(t)], { yaw: .3 * dir, h: .18, k: .85, glide: .3 });
  setMood(a, 'fierce', 2.4); await stepTo(a, t.root.position.x - dir * (t.len * .3 + a.len * .2), .32);
  sound('whoosh'); a.wave = 0;
  await tween(.42, k => { a.root.rotation.y = r0 + ease(k) * Math.PI * 2 * -dir; a.add.tailYaw = Math.sin(k * Math.PI) * .9; a.wave = k * 12; a.root.position.y = Math.sin(k * Math.PI) * .9; });
  a.root.rotation.y = r0; a.add.tailYaw = 0; a.root.position.y = 0;
  slowmo(.15, .45); sound('smash'); shake = .7; flash(.5);
  const hp = t.B.head.getWorldPosition(V()); fx.blood(hp, dir, 50, .9); fx.teeth(hp, dir, 6); wound(t, hp, t.len * .04); knockPlate(t, V(dir, 0, 0)); t.eyes[1].lock = .95; // the hit eye swells shut
  setMood(t, 'hurt', 1.4); hitReact(t, dir, 1.6); sound('yelp', .8);
  await wait(.55, true); await stepTo(a, from, .5, 'walk'); shot = null;
}
// leap on its back, bite down, and tear it in two
async function mvFinish(a, t) {
  const from = a.root.position.clone(), dir = Math.sign(t.root.position.x - from.x);
  frame([...pts(a), ...pts(t)], { yaw: -.15 * dir, h: .12, k: .95, glide: .4, up: 1 }); setMood(a, 'fierce', 4); setMood(t, 'scared', 3);
  ban('FINISH HIM!', '', 1000); sound('roar', 1.1); await tween(.5, k => { a.add.neckPitch = -.6 * Math.sin(k * Math.PI); a.add.headPitch = -.4 * Math.sin(k * Math.PI); });
  play(a, 'jump', { speed: 1.3 }); sound('whoosh');
  const top = t.root.position.clone().add(V(-dir * t.len * .12, t.len * .36, 0));
  await tween(.5, k => { a.root.position.lerpVectors(from, top, eOut(k)); a.root.position.y = lerp(from.y, top.y, k) + Math.sin(k * Math.PI) * 1.6; a.root.rotation.z = -dir * .3 * Math.sin(k * Math.PI); });
  a.root.rotation.z = 0; const atk = play(a, 'attack', { speed: .9, at: .45 }); await atk.hit;
  slowmo(.06, 1.1, .3); sound('bite'); sound('rip'); shake = 1.1; flash(1);
  { const c = t.root.position.clone().add(V(0, t.len * .3, 0)); setShot(c.clone().add(V(-dir * 3.5, -.8, 7.5)), c.clone().add(V(0, .4, 0)), 0); setTimeout(() => setShot(c.clone().add(V(-dir * 6, 1.5, 12)), c.clone().add(V(0, -.5, 0)), .9), 900); }
  // the cut: through the body, tilted
  const cutP = t.root.position.clone().add(V(0, t.len * .3, 0)), n = V(.95 * dir, .35, .1).normalize();
  const halves = fx.slice(t, cutP, n); t.alive = false;
  fx.blood(cutP, dir, 160, 1.8); fx.chunks(cutP, 16, V(0, 1, 0), 0x8e1a1f); fx.chunks(cutP, 6, V(0, 1, 0), 0xf0e4c8); fx.pool(cutP.clone().setY(0), t.len * .35);
  sound('splat'); a.root.position.y = 0;
  await tween(.6, k => { a.root.position.y = Math.max(0, top.y * (1 - eIn(k))); a.root.position.x = lerp(top.x, cutP.x - dir * a.len * .55, k); });
  a.root.position.y = 0; await wait(.6, true);
  return halves;
}
// the raider bites you
async function foeBite(t, a) {
  const from = t.root.position.x, dir = Math.sign(a.root.position.x - from), gap = t.len * .4 + a.len * .2;
  frame([...pts(a), ...pts(t)], { yaw: .4 * dir, h: .2, k: .8, glide: .35 }); setMood(t, 'fierce', 2); setMood(a, 'scared', 2);
  sound('roar', .8); const atk = play(t, 'attack', { speed: 1.15, at: .45 });
  await tween(.3, k => { t.root.position.x = lerp(from, a.root.position.x - dir * gap, eIn(k)); });
  await atk.hit; slowmo(.2, .3); sound('bite'); shake = .6; flash(.8);
  const m = mouthW(t); fx.blood(m, dir, 40, .8); setMood(a, 'hurt', 1.3); hitReact(a, dir, 1.4); sound('yelp', 1.25);
  await atk.end; await stepTo(t, from, .5, 'walk'); shot = null;
}
// eat: chomp each half, slurp up every chunk, grow
async function eat(a, halves) {
  setMood(a, 'happy', 6); say('Tops', 'Eat up, Dash! It makes you stronger!', 2600);
  for (const hv of halves) {
    const p = hv.getWorldPosition(V()); const dir = Math.sign(p.x - a.root.position.x) || 1;
    a.root.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; await stepTo(a, p.x - dir * a.len * .45, .35, 'walk');
    setShot(V(p.x - dir * 2, 2.4, 8), V(p.x, 1.5, 0), .3);
    for (let i = 0; i < 2; i++) { const atk = play(a, 'attack', { speed: 1.5, at: .45 }); await atk.hit; sound('chomp'); shake = .3; const m = mouthW(a);
      fx.blood(m, dir, 25, .6); fx.chunks(m, 3, V(0, 1, 0), 0x8e1a1f); const s0 = hv.scale.x; await tween(.12, k => hv.scale.setScalar(lerp(s0, s0 * .55, k))); await atk.end; }
    sound('gulp'); fx.toMouth(hv, () => mouthW(a)); setGrow(growth + .17);
  }
  // every loose chunk flies into its mouth
  setShot(V(a.root.position.x + 3, 3, 10), V(a.root.position.x, 2.5, 0), .5); a.add.neckPitch = .25;
  sound('slurp'); await fx.suck(() => mouthW(a), 1.3, () => { setGrow(growth + .015); }); a.add.neckPitch = 0; sound('gulp');
  await wait(.4, true);
  if (growth >= 1) await growUp(a);
}
async function growUp(a) {
  setShot(V(a.root.position.x + 2, 3, 13), V(a.root.position.x, 3, 0), .6); ban('DASH IS GROWING!', 'Hatchling → Young', 1800); sound('grow');
  const s0 = a.root.scale.x; for (let i = 0; i < 3; i++) { await tween(.18, k => a.root.scale.setScalar(s0 * (1 + .12 * i / 3) * (1 + Math.sin(k * Math.PI) * .06))); sound('pop'); }
  await tween(.6, k => a.root.scale.setScalar(lerp(s0 * 1.04, s0 * 1.28, eOut(k))), true); fx.ring(a.root.position.clone().setY(.1), 0xffd34a);
  await wait(.7, true); ban('NEW!', 'Bone spikes', 1500); sound('spike');
  const sp = addSpikes(a, 0xf1e6cc, 7, 1.1); sp.forEach(s => { s.userData.s0 = s.scale.clone(); s.scale.multiplyScalar(.01); });
  setShot(a.root.position.clone().add(V(-1, a.len * .55, a.len * 1.05)), a.root.position.clone().add(V(0, a.len * .22, 0)), .4);
  for (const s of sp) { await tween(.09, k => s.scale.copy(s.userData.s0).multiplyScalar(Math.max(.01, k * 1.2))); s.scale.copy(s.userData.s0); sound('pop'); }
  setGrow(.08); await tween(.5, k => { a.add.neckPitch = -.6 * Math.sin(k * Math.PI); }); play(a, 'attack', { speed: .7 }); sound('roar', 1.3); setMood(a, 'proud', 3);
  await wait(1.4, true);
}
// the King shows himself
async function kingReveal() {
  king.root.visible = true; sound('quake'); shake = .9; const kp = king.root.position;
  { const d = V(kp.x - me.root.position.x, 0, kp.z - me.root.position.z).normalize(), sd = V(-d.z, 0, d.x); setShot(me.root.position.clone().addScaledVector(d, -8).addScaledVector(sd, 6).add(V(0, 1.3, 0)), V(kp.x, kp.y + 12, kp.z).addScaledVector(sd, 6), 1.4); } me.look = V(kp.x, kp.y + 14, kp.z); setMood(me, 'scared', 6); me.lookFixed = true;
  me.root.rotation.y = Math.atan2(kp.x - me.root.position.x, kp.z - me.root.position.z);
  await wait(1.2, true); await tween(.6, k => { king.add.neckPitch = -.7 * Math.sin(k * Math.PI); king.add.headPitch = -.5 * Math.sin(k * Math.PI); }); play(king, 'attack', { speed: .55 }); sound('roar', .55); shake = 1.2;
  say('The Desert King', 'That was only a scout, little ranger. Your dinos belong to ME now. Come and take them back… if you can.', 6000, true);
  setTimeout(() => setShot(V(kp.x - 16, kp.y + 14, kp.z + 22), king.B.head.getWorldPosition(V()), 1.2), 2600);
  await wait(5.5, true); setShot(me.root.position.clone().add(V(4, 2.5, 8)), me.B.head.getWorldPosition(V()), .8); setMood(me, 'angry'); say('Tops', 'We will, Dash. We\'ll free every one of them.', 3500); await wait(3, true);
}

// ---------------- the fight
async function fight() {
  setPips(meTag, 3); setPips(foeTag, 3); setGrow(.55);
  setShot(V(-14, 3, 9), V(4, 4.5, 0), 0); say('Tops', 'A raider! He works for the Desert King. Answer right, and Dash attacks!', 4200);
  sound('roar', .8); play(foe, 'attack', { speed: .7 }); setMood(foe, 'fierce'); await wait(1.6, true); shot = null; await wait(1.4, true);
  let foeHp = 3, myHp = 3, halves = null;
  while (foeHp > 0 && myHp > 0) {
    setMood(me, 'angry');
    const ok = await ask();
    if (ok) { foeHp--; setPips(foeTag, foeHp); if (foeHp === 2) await mvBite(me, foe); else if (foeHp === 1) { await mvTail(me, foe); setMood(foe, 'angry'); foe.speed = .8; } else halves = await mvFinish(me, foe); }
    else { myHp--; setPips(meTag, myHp); await foeBite(foe, me); if (myHp === 1) say('Tops', 'One leaf left! Read it slowly.', 2600); }
  }
  if (myHp <= 0) { ban('OUCH!', 'Tops pulls you back. Try again!', 2200); await wait(2.4, true); location.reload(); return; }
  ban('YOU WIN!', '', 1400); await wait(1, true);
  await eat(me, halves);
  await kingReveal();
  end();
}
function end() { const card = h('div', { class: 'start' }, h('div', { class: 'card' }, h('div', { class: 'kick' }, 'Fight lab'), h('h1', {}, 'Again?'), h('p', {}, 'This is a test of one fight. The real adventure has many more dinos to fight and free.'), h('button', { class: 'go', onclick: () => location.reload() }, 'Fight again'))); document.body.append(card); }

// ---------------- loop
let last = performance.now();
function tick(now) {
  requestAnimationFrame(tick); const rdt = Math.min(.05, (now - last) / 1000); last = now;
  if (slowT > 0) { slowT -= rdt; if (slowT <= 0) slow = slowTo; } else slow += (1 - slow) * Math.min(1, rdt * 4);
  const dt = rdt * slow;
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; tw.t += tw.real ? rdt : dt; const k = Math.min(1, tw.t / tw.dur); tw.fn(k); if (k >= 1) { tweens.splice(i, 1); tw.res(); } }
  [me, foe, king].forEach(d => { if (!d || !d.root.visible || d.alive === false && d !== me) return; updateDino(d, dt); tickWaits(d); });
  if (foe && foe.alive) foe.look = me.B.head.getWorldPosition(V()); if (me && !me.lookFixed && foe && foe.alive) me.look = foe.B.head.getWorldPosition(V());
  fx.update(dt); shake = Math.max(0, shake - rdt * 2.2); updCam(rdt);
  sun.target.position.set(0, 0, 0); R.render(scene, cam);
}

(async () => {
  await loadModels(); build(); requestAnimationFrame(tick);
  const q = new URLSearchParams(location.search);
  if (q.has('pose')) { window.__lab = { me, foe, king, setShot, setMood, scene, V, R, cam }; shot = { p: V(0, 4, 16), l: V(0, 3, 0), g: 0 }; return; }
  const card = h('div', { class: 'start' }, h('div', { class: 'card' }, h('div', { class: 'kick' }, 'The Desert King · Fight lab'), h('h1', {}, 'A raider blocks the way!'), h('p', {}, 'Every right answer is one attack. Beat him, and Dash eats him and grows.'),
    h('button', { class: 'go', onclick: () => { card.remove(); sound('start'); fight(); } }, 'Fight!')));
  document.body.append(card);
})();
