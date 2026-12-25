// Dino Valley: The Desert King. Part 1, the Red Badlands.
// Title → the prologue at the smashed Trail Gate → the map → ride. Stops open one after another:
// Scar's Camp (a duel), Raptor Canyon (a pack). Each won stop: eat, grow, break a cage, send the babies home.
import * as THREE from 'three';
import { V, lerp, clamp, ease, eOut, eIn, wrapA, angLerp, h, flat, dirTo, rightOf, yawOf, facing, E, slowmo, tween, wait, stepTime, cam, CAM, setShot, freeShot, updCam, portraitK, ui, say, ban, flash, cinema, card } from './engine.js';
import { R, scene, groundY, setNight, GATE, OASIS, STOPS, WORLD, smokeAt, setTrack, updateWorld, REGION } from './world.js';
import { loadModels, makeDino, updateDino, tickWaits, play, setMood, addBandana, addArmour, addPaint, addScar, addCrown, addSail, addSaddle, healMarks, mouthAt, topAt } from './dino.js';
import { loadRider, makeRider, updateRider, setPose, remount } from './rider.js';
import { FX } from './fx.js';
import { sound } from './sound.js';
import { ask, mountQuestions, bindStats } from './questions.js';
import { S, save, sync, valleyName, startOver } from './save.js';
import { openMap } from './map.js';
import { byTp, bySubject } from './bank.js';
import { assignFamilies, makeFamilyDino, homeOfCage } from './families.js';
import { X, F, duel, pack, eat, growUp, applyStage, breakCage, updateFight, fightCam, glide, STAGES } from './fight.js';

const Q = new URLSearchParams(location.search), AUTO = Q.has('auto');
const ground = p => (p.y = groundY(p.x, p.z), p);
const face = (d, p) => { d.root.rotation.y = yawOf(flat(p.root ? p.root.position : p).sub(flat(d.root.position))); };
CAM.ground = groundY; bindStats(S);
const fx = new FX(scene, groundY);
const ORDER = REGION === 'palace' ? ['fort'] : ['scar', 'canyon', 'tower', 'fort'], OPEN = ORDER;
// each region keeps its own cleared stops (the Badlands use S.stops, as before)
const ST = () => REGION === 'badlands' ? S.stops : ((S.rstops = S.rstops || {})[REGION] = S.rstops[REGION] || {});
const REGION_NAME = { badlands: 'The Red Badlands', quarry: 'The Iron Quarry', dunes: 'The Dune Sea', forest: 'The Forest Kingdom', palace: 'The Palace' };
const NEXT_REGION = { badlands: 'quarry', quarry: 'dunes', dunes: 'forest', forest: 'palace' };

// ---------- ui
const meTag = h('div', { class: 'tag me hidden' }, h('small', {}, 'Your dino'), h('b', {}, 'Dash'), h('span', { class: 'st' }, ''), h('div', { class: 'pips' }, h('i'), h('i'), h('i')), h('small', {}, 'Growth'), h('div', { class: 'grow' }, h('i')));
const foeTag = h('div', { class: 'tag foe hidden' }, h('small', {}, ''), h('b', {}, ''), h('div', { class: 'pips' }));
const lagoonBtn = h('button', { onclick: () => toLagoon() }, 'Lesson Islands'), valleyBtn = h('button', { onclick: () => { if (busy || mode !== 'ride') return; save(); location.href = '../index.html'; } }, 'Valley');
const freedEl = h('span', { class: 'freed' }, ''), swapBtn = h('button', { class: 'hidden', onclick: () => swapRide() }, 'Ride Brick'), hud = h('div', { class: 'hud hidden' }, freedEl, swapBtn, valleyBtn, lagoonBtn, h('button', { onclick: () => showMap() }, 'Map'));
const knob = h('i'), stick = h('div', { class: 'stick hidden' }, knob), hint = h('div', { class: 'hint hidden' }, 'Drag here to ride');
ui.append(meTag, foeTag, hud, stick, hint); mountQuestions(ui, sound);
const setFreed = () => { freedEl.textContent = 'Freed ' + S.freed.filter(k => k !== 'brick').length + ' / 27'; };
function toLagoon() { if (busy || mode !== 'ride') return; save(); flash(1, '#000'); setTimeout(() => location.href = '../index.html?go=story', 250); }
// each stop asks one or two reading lessons; the fort asks all six
const POOLS = { badlands: { scar: ['L9', 'L10'], canyon: ['L11', 'L12'], tower: ['L13', 'L14'], all: ['Reading'] }, quarry: { scar: ['sci1', 'sci2'], canyon: ['sci3', 'sci4'], tower: ['sci5', 'sci6'], all: ['Science'] },
  dunes: { scar: ['W1', 'W2', 'G1'], canyon: ['W3', 'W4', 'G2'], tower: ['W5', 'W6', 'G3'], all: ['Words', 'Grammar'] }, forest: { scar: ['N1', 'N2'], canyon: ['N3', 'N4'], tower: ['N5', 'N6'], all: ['Maths'] }, palace: { all: ['Reading', 'Science', 'Words', 'Grammar', 'Maths'] } };
const poolFor = id => { const P = POOLS[REGION] || POOLS.badlands; return P[id] && id !== 'all' ? P[id].flatMap(byTp) : P.all.flatMap(bySubject); };
// spare leaves: one for every finished home on the lesson islands, up to 3 a stop
const lanternCount = () => Object.values((S.isles || {}).homes || {}).filter(r => r.st >= 3).length;
X.useSpare = async () => { if (!(X.spareLeft > 0)) return false; X.spareLeft--; sound('grow'); flash(.5, '#fff3c0'); say('Tops', 'A spare leaf from the lesson islands! ' + (X.spareLeft ? X.spareLeft + ' more left.' : 'That was the last one.'), 2600); return true; };
const dash = () => S.dinos.dash;
const setGrowBar = () => { meTag.querySelector('.grow i').style.width = Math.min(100, dash().g * 100) + '%'; meTag.querySelector('.grow').classList.toggle('full', dash().g >= 1); meTag.querySelector('.st').textContent = STAGES[dash().st]; };
X.tags = {
  show(on, kick, name, n) { meTag.classList.toggle('hidden', !on); foeTag.classList.toggle('hidden', !on); hud.classList.toggle('hidden', on || mode !== 'ride'); if (!on) return;
    foeTag.children[0].textContent = kick; foeTag.children[1].textContent = name; const p = foeTag.querySelector('.pips'); p.innerHTML = ''; for (let i = 0; i < n; i++) p.append(h('i')); setGrowBar(); },
  pips(me, foe) { meTag.querySelectorAll('.pips i').forEach((p, i) => p.classList.toggle('off', i >= me)); foeTag.querySelectorAll('.pips i').forEach((p, i) => p.classList.toggle('off', i >= foe)); },
};
X.ask = (o = {}) => ask({ hard: X.hardMode ? 1 : .25, pool: X.pool, ...o });
X.stage = () => me === X.dash ? dash().st : 0;
X.dmg = foe => (foe.type && me.beats === foe.type) ? 2 : 1;
X.grow = k => { dash().g = Math.min(1.2, dash().g + k); setGrowBar(); };

// ---------- input: a stick on the left, WASD / arrows, drag anywhere else to turn the camera
const inp = { x: 0, y: 0, keys: {}, stickId: null, dragId: null, dragX: 0, dragging: 0 }; let camYaw = 0, controls = false, mode = 'title';
addEventListener('keydown', e => inp.keys[e.key.toLowerCase()] = 1); addEventListener('keyup', e => inp.keys[e.key.toLowerCase()] = 0);
addEventListener('pointerdown', e => { if (!controls || e.target.closest('button, .qp, .hud, input')) return; const r = stick.getBoundingClientRect();
  if (e.clientX < innerWidth * .45 && e.clientY > innerHeight * .35) { inp.stickId = e.pointerId; stick.style.left = (e.clientX - r.width / 2) + 'px'; stick.style.top = (e.clientY - r.height / 2) + 'px'; stick.classList.add('on'); hint.classList.add('hidden'); moveStick(e); }
  else { inp.dragId = e.pointerId; inp.dragX = e.clientX; } });
function moveStick(e) { const r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R0 = r.width * .42; let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy); if (l > R0) { dx *= R0 / l; dy *= R0 / l; }
  knob.style.transform = `translate(${dx}px, ${dy}px)`; inp.x = dx / R0; inp.y = -dy / R0; }
addEventListener('pointermove', e => { if (e.pointerId === inp.stickId) moveStick(e); else if (e.pointerId === inp.dragId) { camYaw -= (e.clientX - inp.dragX) * .006; inp.dragX = e.clientX; inp.dragging = .8; } });
const up = e => { if (e.pointerId === inp.stickId) { inp.stickId = null; inp.x = inp.y = 0; knob.style.transform = ''; stick.classList.remove('on'); stick.style.left = stick.style.top = ''; } if (e.pointerId === inp.dragId) inp.dragId = null; };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
function setControls(on) { controls = on; stick.classList.toggle('hidden', !on); hud.classList.toggle('hidden', !on); if (!on) { inp.x = inp.y = 0; hint.classList.add('hidden'); } }

// ---------- the cast
let me, rider, tops, seat, king; const live = new Set(); // dinos that get animated this frame
const EYE = { raider: { f: .5, u: .78, r: .15, iris: 0xff3a1e, glow: true, slit: true, lid: 0x3a1c12, brow: 0x2a120a, fwd: .25, white: 0xf0d8a8, sink: .55, flat: .55 } };
function boneMask(d) { const hb = d.blob.Head; if (!hb) return; const m = new THREE.MeshStandardMaterial({ color: 0xf0e4c8, roughness: .7, flatShading: true }); const g = new THREE.Group();
  const sk = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), m); sk.scale.set(hb.s.x * .55, hb.s.y * .32, hb.s.z * .38); g.add(sk);
  [-1, 1].forEach(s => { const hn = new THREE.Mesh(new THREE.ConeGeometry(hb.s.x * .12, hb.s.y * .7, 5), m); hn.position.set(s * hb.s.x * .32, hb.s.y * .3, -hb.s.z * .1); hn.rotation.set(-.5, 0, -s * .5); g.add(hn);
    const hole = new THREE.Mesh(new THREE.SphereGeometry(hb.s.x * .11, 6, 5), new THREE.MeshStandardMaterial({ color: 0x1a0e08 })); hole.position.set(s * hb.s.x * .22, -hb.s.y * .02, hb.s.z * .28); g.add(hole); });
  g.position.set(0, hb.mx.y - hb.s.y * .1, hb.c.z + hb.s.z * .08); d.attach(g, 'head'); }
function makeScar() { const f = makeDino('trex', { len: 8.6, tint: 0xd27a52, eyes: EYE.raider }); f.slit = true; f.plates = addArmour(f, [.66, .55, .44]); addPaint(f, 0xe8dcc8); addScar(f, 1); setMood(f, 'calm');
  f.armScale = ['FrontUpLegL', 'FrontUpLegR'].map(n => f.root.getObjectByName(n)); f.armK = 1.5; f.name = 'Scar'; f.title = "The King's raider"; return f; }
function makeRaptor(i) { const r = makeDino('raptor', { len: 4.4, colors: { Brown: [0xc9a066, 0xb8874e, 0xd4b07a][i % 3], LightBrown: 0xf0dcb0, Black: 0x3a2412 }, eyes: { f: .42, u: .72, r: .2, iris: 0xffd21e, slit: true, lid: 0x8a6a3a, brow: 0x3a2412, fwd: .4, sink: .35 } });
  r.slit = true; boneMask(r); addPaint(r, 0x8e2418, [.4, .58]); setMood(r, 'fierce'); return r; }
let babyN = 0;
const TRIKE_EYES = { f: .8, u: .55, r: .2, iris: 0x4a2a12, lid: 0x9a7a4a, brow: 0x6a4a2a, fwd: .45, sink: .3 };
function helmet(d, color = 0x3d3a3a) { const hb = d.blob.Head; const m = new THREE.MeshStandardMaterial({ color, roughness: .5, metalness: .5, flatShading: true }), bm = new THREE.MeshStandardMaterial({ color: 0xf0e4c8, roughness: .7, flatShading: true }); const g = new THREE.Group();
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), m); cap.scale.set(hb.s.x * .52, hb.s.y * .28, hb.s.z * .3); g.add(cap);
  [-1, 1].forEach(s => { const hn = new THREE.Mesh(new THREE.ConeGeometry(hb.s.x * .1, hb.s.y * .9, 6), bm); hn.position.set(s * hb.s.x * .38, hb.s.y * .3, 0); hn.rotation.set(-.3, 0, -s * .7); g.add(hn); });
  g.position.set(0, hb.mx.y - hb.s.y * .14, hb.c.z - hb.s.z * .05); d.attach(g, 'head'); d.helmet = g; }
function makeGrit() { const f = makeDino('trex', { len: 8.2, tint: 0xd8e6f4, eyes: EYE.raider }); f.slit = true; f.plates = addArmour(f, [.62, .5]); helmet(f); addScar(f, -1); setMood(f, 'calm');
  f.armScale = ['FrontUpLegL', 'FrontUpLegR'].map(n => f.root.getObjectByName(n)); f.armK = 1.4; f.name = 'Grit'; f.title = 'Watchtower guard'; return f; }
function makeHorn() { const f = makeDino('para', { len: 5.4, colors: { Green: 0x6a4a3a, LightYellow: 0xc8a070, LightGreen: 0x8e2418, Red: 0x2a1a10 }, eyes: { ...EYE.raider, f: .55, u: .6, r: .17, glow: false, iris: 0xffc21e } });
  addPaint(f, 0xe8dcc8, [.42, .6]); const b = f.blob.Body || f.blob.Torso; if (b) { const g = new THREE.Group(); const dr = new THREE.Mesh(new THREE.CylinderGeometry(b.s.x * .32, b.s.x * .32, b.s.x * .38, 12), new THREE.MeshStandardMaterial({ color: 0x8a5a32, flatShading: true }));
    const top = new THREE.Mesh(new THREE.CircleGeometry(b.s.x * .32, 12), new THREE.MeshStandardMaterial({ color: 0xc0281e })); top.rotation.x = -Math.PI / 2; top.position.y = b.s.x * .2; dr.add(top); g.add(dr); g.position.set(0, b.mx.y + b.s.x * .12, b.c.z); f.attach(g, 'body'); }
  f.name = 'Horn-caller'; return f; }
function makeRattlejaw() { const r = makeDino('raptor', { len: 13, colors: { Brown: 0x7a4a2e, LightBrown: 0xd8c090, Black: 0x1a0e08 }, eyes: { ...EYE.raider, f: .42, u: .72, r: .17 } }); r.slit = true; boneMask(r); r.mask = r.gear[r.gear.length - 1];
  addPaint(r, 0x8e2418, [.35, .62]); addScar(r, 1); r.plates = addArmour(r, [.55]);
  ['Tail4', 'Tail5'].forEach(n => { const bn = r.root.getObjectByName(n); if (!bn) return; const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.16, 6, 5), new THREE.MeshStandardMaterial({ color: 0xf0e4c8, flatShading: true })); b.position.set((i - 1) * .3, .2, 0); g.add(b); }
    g.position.copy(bn.getWorldPosition(V())); scene.add(g); g.updateMatrixWorld(true); bn.attach(g); });
  r.name = 'Rattlejaw'; r.title = 'Pack Lord of the Badlands'; setMood(r, 'proud'); return r; }
function makeBrick() { const b = makeDino('trike', { len: 6.4, colors: { Purple: 0xc0622e, Brown: 0xf3e6c8, LightBrown: 0x2a1a10 }, eyes: { ...TRIKE_EYES, r: .17, iris: 0x3a2a12, lid: 0x8a4a22, brow: 0x5a2a12 } });
  addPaint(b, 0xf0e4c8, [.45, .62]); addScar(b, 1); b.name = 'Brick'; return b; }
function makeBaby(kind) { const b = kind === 'para' ? makeDino('para', { len: 3.3, colors: { Green: 0x6aa84f, LightYellow: 0xf3e4a0, LightGreen: 0xe8843a, Red: 0x3a2a1a }, eyes: { f: .55, u: .6, r: .2, iris: 0x5a3a1e, lid: 0x4f8a3a, brow: 0x3f6a2a, fwd: .4, sink: .3 } })
    : makeDino('trike', { len: 2.7, colors: { Purple: [0xd08a4a, 0xb86b8a][babyN++ % 2], Brown: 0xf3e6c8, LightBrown: 0x3a2a1a }, eyes: { ...TRIKE_EYES, lid: 0x9a6a3a } });
  setMood(b, 'scared'); return b; }
function build() {
  me = makeDino('raptor', { len: 6.6, colors: { Brown: 0x3f8f4a, LightBrown: 0xe9d27a, Black: 0x24170f }, eyes: { f: .42, u: .7, r: .2, iris: 0xf2b632, slit: false, lid: 0x2f6b39, brow: 0x24502c, fwd: .4, sink: .3 } });
  addBandana(me, 0xd8443a); me.name = 'Dash'; me.team = true; me.beats = 'pack'; seat = addSaddle(me, .62); me.seat = seat; X.me = me; X.dash = me; scene.add(me.root); live.add(me);
  rider = makeRider(1.5); seat.add(rider.root); X.rider = rider;
  // Tops rides in a saddlebag on the left, head peeking out
  const bag = new THREE.Group(); const leather = new THREE.MeshStandardMaterial({ color: 0x7a4426, roughness: .8, flatShading: true });
  const box = new THREE.Mesh(new THREE.BoxGeometry(.6, .62, .8), leather); bag.add(box); const flap = new THREE.Mesh(new THREE.BoxGeometry(.74, .08, .5), new THREE.MeshStandardMaterial({ color: 0x5a3018, flatShading: true })); flap.position.set(0, .4, -.22); flap.rotation.x = .3; bag.add(flap);
  bag.position.set(-.92, -.6, -.3); seat.parent.add(bag); const strap = new THREE.Mesh(new THREE.BoxGeometry(.06, .7, .1), new THREE.MeshStandardMaterial({ color: 0x3e2414 })); strap.position.set(.25, .2, 0); strap.rotation.z = .5; bag.add(strap);
  tops = makeDino('trike', { len: 1.35, colors: { Purple: 0x4f9a6a, Brown: 0xf3e6c8, LightBrown: 0x2a1a10 }, eyes: { ...TRIKE_EYES, r: .24, iris: 0x2e6aa8, lid: 0x3f7a52, brow: 0x2f5a3a } }); tops.root.position.set(0, -.16, .1); tops.root.scale.setScalar(1); bag.add(tops.root); setMood(tops, 'calm'); live.add(tops); X.tops = tops; tops.bag = bag;
  king = makeDino('trex', { len: 30, tint: 0x6f5a52, eyes: { ...EYE.raider, r: .13, iris: 0xffb020, lid: 0x1d1410, brow: 0x120c08, white: 0xffe9b0 } });
  king.slit = true; addSail(king, 0x8e2418); addCrown(king); addArmour(king, [.66, .57], 0x2a2424, 0xe2b23c); addScar(king, -1); setMood(king, 'proud'); king.root.visible = false; scene.add(king.root);
  X.scene = scene; X.fx = fx; X.groundY = groundY; X.HOME = OASIS.clone().add(V(0, 0, 40)); X.FORT = STOPS.fort.c.clone();
}
function setupStops() {
  applyStage(me, dash().st);
  // babies waiting in the cages (until freed)
  // the cages hold Lemon's own dino families (the ones who will live on Story Island)
  assignFamilies(S); save(false); const CAGES = { badlands: { scar: ['scar0'], canyon: ['canyon0', 'canyon1'], tower: ['tower0', 'tower1'], fort: ['fort0'] }, quarry: { scar: ['quarry0', 'quarry1'], canyon: ['quarry2', 'quarry3'], tower: ['quarry4'], fort: ['quarry5'] },
    dunes: { scar: ['dune0', 'dune1'], canyon: ['dune2', 'dune3'], tower: ['dune4', 'dune5'], fort: ['dune6', 'dune7', 'dune8'] }, forest: { scar: ['forest0', 'forest1'], canyon: ['forest2', 'forest3'], tower: ['forest4'], fort: ['forest5'] }, palace: {} }[REGION] || {};
  ['scar', 'canyon', 'tower', 'fort'].forEach(id => { if (!CAGES[id]) CAGES[id] = []; });
  Object.entries(CAGES).forEach(([id, ks]) => { STOPS[id].babies = (ks.length && ks.every(k => S.freed.includes(k))) ? [] : ks.filter(k => !S.freed.includes(k)).map(k => { const b = makeFamilyDino(S.fam[homeOfCage(k)].sp, true, 3); setMood(b, 'scared'); b.cageKey = k; return b; }); });
  ['scar', 'canyon', 'tower', 'fort'].forEach(id => { const st = STOPS[id]; st.babies.forEach((b, i) => { const p = st.cage.inside(); b.root.position.copy(p).add(V((i - (st.babies.length - 1) / 2) * 2, 0, 0)); b.root.rotation.y = st.cage.g.rotation.y + Math.PI / 2; scene.add(b.root); live.add(b); }); if (ST()[id]) { st.cage.open(1); st.cage.locks.forEach(l => l.visible = false); } });
}
const alertS = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#ffd34a'; c.strokeStyle = '#2b1d12'; c.lineWidth = 10; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#c0281e'; c.font = 'bold 90px Arial Black, Arial'; c.textAlign = 'center'; c.fillText('!', 64, 96); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); s.scale.setScalar(2.4); s.visible = false; s.renderOrder = 9; scene.add(s); return s; })();

// ---------- cameras
function rideCam() { const m = me.root.position, f = facing(me); const back = V(Math.sin(camYaw), 0, Math.cos(camYaw)); const k = portraitK() * (1 + (me.root.scale.x - 1) * .6);
  return { p: m.clone().addScaledVector(back, 14 * k).add(V(0, 6.5 * k, 0)), l: m.clone().addScaledVector(f, 3).add(V(0, 3.2 * me.root.scale.x, 0)) }; }
CAM.follow = () => mode === 'fight' ? (fightCam() || rideCam()) : mode === 'ride' ? rideCam() : null;

// ---------- riding
let spd = 0, busy = false, nearWarned = {}, rested = false, trackPts = [];
const gateFront = () => STOPS.fort.gate.pos.clone().add(V(0, 0, 30));
function lead() { const n = nextStop(); const p = me.root.position.clone(); trackPts = !n ? [] : n === 'canyon' ? [p, STOPS.canyon.mouth, STOPS.canyon.c] : n === 'fort' ? [p, gateFront(), STOPS.fort.gate.pos] : [p, STOPS[n].c]; smokeAt(n ? STOPS[n].c : null); setTrack(trackPts); }
const TRIG = { scar: 40, canyon: 24, tower: 42, fort: 34 };
const trigPos = id => id === 'fort' ? STOPS.fort.gate.pos : STOPS[id].c;
const nextStop = () => ORDER.find(id => !ST()[id]);
function ride(dt) {
  let ix = inp.x, iy = inp.y; const K = inp.keys; if (K.w || K.arrowup) iy = 1; if (K.s || K.arrowdown) iy = -1; if (K.a || K.arrowleft) ix = -1; if (K.d || K.arrowright) ix = 1;
  let wd = null, mag = Math.min(1, Math.hypot(ix, iy));
  if (AUTO && trackPts.length) { if (trackPts.length > 2 && flat(me.root.position).distanceTo(flat(trackPts[1])) < 8) trackPts.splice(1, 1); wd = dirTo(me, trackPts[Math.min(1, trackPts.length - 1)]); mag = 1; }
  else if (mag > .08) { const fw = flat(CAM.l.clone().sub(CAM.p)).normalize(), rt = rightOf(fw); wd = fw.multiplyScalar(iy).addScaledVector(rt, ix).normalize(); }
  let turn = 0;
  if (wd) { const y0 = me.root.rotation.y; me.root.rotation.y = angLerp(y0, yawOf(wd), Math.min(1, dt * 3.2)); turn = wrapA(me.root.rotation.y - y0) / Math.max(dt, 1e-3); }
  spd += ((wd ? mag * 14 : 0) - spd) * Math.min(1, dt * 2.5);
  const p = me.root.position.addScaledVector(facing(me), spd * dt); const r = Math.hypot(p.x, p.z - 20); if (r > WORLD) { p.x *= WORLD / r; p.z = 20 + (p.z - 20) * WORLD / r; } ground(p);
  me.base = spd > 7.5 ? 'run' : spd > .6 ? 'walk' : 'idle'; me.speed = me.base === 'run' ? clamp(spd / 12, .7, 1.3) : me.base === 'walk' ? clamp(spd / 3.2, .5, 1.6) : 1;
  me.add.bodyRoll = lerp(me.add.bodyRoll || 0, clamp(-turn * .08, -.25, .25), Math.min(1, dt * 5)); me.stride = (me.stride || 0) + dt * spd * .55;
  if (inp.dragging > 0) inp.dragging -= dt; else if (spd > 1.5) camYaw = angLerp(camYaw, me.root.rotation.y + Math.PI, Math.min(1, dt * 1.4));
  if (busy) return;
  // the oasis heals scratches
  const dO = me.root.position.distanceTo(OASIS); if (dO < 16 && !rested && (me.marks || []).length) { rested = true; healMarks(me); say('Tops', 'A drink at the oasis! Dash\'s scratches are healing.', 2600); sound('grow'); } if (dO > 30) rested = false;
  // stops
  hintStop();
  for (const id of ORDER) { const d = flat(me.root.position).distanceTo(flat(trigPos(id)));
    if (id === nextStop() && d < TRIG[id]) { runStop(id); return; }
    if (d < 34 && id !== nextStop() && !ST()[id]) { if (!nearWarned[id]) { nearWarned[id] = true; say('Tops', id === 'fort' ? STOPS.fort.name + '! Too many guards for us… for now. Let\'s go to the smoke first.' : 'Not yet. Let\'s go to the smoke first.', 3000); } }
    else if (d > 50) nearWarned[id] = false; }
}

// ---------- Scar on patrol at his camp
let scar = null, pi = 0; const PATROL = [V(8, 0, 4), V(-10, 0, 10), V(-4, 0, -12), V(12, 0, -8)];
function spawnScar() { if (scar) { scene.remove(scar.root); live.delete(scar); } scar = makeScar(); scar.root.position.copy(STOPS.scar.c).add(PATROL[0]); ground(scar.root.position); scene.add(scar.root); live.add(scar); scar.patrol = true; }
function patrol(d, dt) { const tgt = ground(STOPS.scar.c.clone().add(PATROL[pi])); const v = flat(tgt).sub(flat(d.root.position)); if (v.length() < 1.5) { pi = (pi + 1) % PATROL.length; return; }
  d.root.rotation.y = angLerp(d.root.rotation.y, yawOf(v), Math.min(1, dt * 1.5)); d.root.position.addScaledVector(facing(d), 2.6 * dt); ground(d.root.position);
  d.base = 'walk'; d.speed = .8; d.add.neckPitch = .25 + Math.sin(E.T * 1.4) * .12; d.add.headYaw = Math.sin(E.T * .9) * .3; }
// ---------- the raptors hiding on the canyon ledges
let raptors = [];
function spawnRaptors() { raptors.forEach(r => { scene.remove(r.root); live.delete(r); }); const c = STOPS.canyon.c;
  const L = STOPS.canyon.ledges.slice().sort((a, b) => Math.abs(a.z - c.z - 4) - Math.abs(b.z - c.z - 4)); const pick = [L.find(l => l.x < c.x), L.find(l => l.x > c.x), L.filter(l => l.x < c.x)[1] || L[2]];
  raptors = pick.map((lp, i) => { const r = makeRaptor(i); r.root.position.copy(lp); r.root.rotation.y = lp.x < c.x ? Math.PI / 2 : -Math.PI / 2; r.add.bodyPitch = .25; r.add.neckPitch = .3; scene.add(r.root); live.add(r); return r; }); }

// ---------- stops
function spawnFor(id) { if (REGION === 'palace') return; if (REGION !== 'badlands') return spawnRegion(id); ({ scar: spawnScar, canyon: spawnRaptors, tower: spawnTower, fort: spawnFort })[id](); }
async function runStop(id) {
  busy = true; setControls(false); mode = 'scene'; const st = STOPS[id]; X.pool = poolFor(id); X.spareLeft = Math.min(3, lanternCount());
  const stopT = tween(.8, () => { spd *= .85; me.root.position.addScaledVector(facing(me), spd * .016); ground(me.root.position); }); await stopT; spd = 0; me.base = 'idle';
  let won;
  if (REGION === 'palace') { won = await kingFight(); X.food = 1; if (won) { await ending(); busy = false; return; } }
  else if (REGION !== 'badlands') { won = await regionStop(id); X.food = id === 'fort' ? .9 : .55; }
  else if (id === 'scar') { won = await scarEncounter(); X.food = .55; }
  else if (id === 'canyon') { won = await canyonAmbush(); X.food = .5; }
  else if (id === 'tower') { won = await towerStop(); X.food = .55; }
  else { won = await fortStop(); X.food = .9; }
  if (!won) { await sneakIn(id); busy = false; return; }
  mode = 'scene'; await eat(me);
  while (me === X.dash && dash().g >= 1 && dash().st < 2) { dash().g -= 1; dash().st++; await growUp(me, dash().st); setGrowBar(); }
  if (REGION === 'badlands' && id === 'scar' && !S.seenKing) { await kingReveal(st.c); S.seenKing = true; }
  if (id === 'fort') { if (REGION === 'badlands') await freeBrick(); else if (REGION === 'quarry') await freeFighter('spike'); else if (REGION === 'dunes') await freeFighter('bo'); }
  if (st.babies.length) { await breakCage(st.cage, st.babies); S.freed.push(...st.babies.map(b => b.cageKey)); st.babies.forEach(b => live.delete(b)); setFreed(); }
  ST()[id] = { done: true, t: Date.now() }; save(); ban(st.name.toUpperCase(), 'Cleared!', 1800); await wait(1.2, true);
  const n = nextStop(); lead();
  if (id === 'fort') { const nx = NEXT_REGION[REGION]; S.regions = [...new Set([...(S.regions || []), nx])]; save();
    await say('Tops', { badlands: 'The whole Badlands are free! The Iron Quarry is next. Brick can break their armour!', quarry: 'The Quarry is free, and Spike is with us! Next: the Dune Sea, where the flyers live.', dunes: 'Bo is with us! Now the Forest Kingdom… the King is close.', forest: 'Grumble is free! Only the Palace is left. Let\'s go get the King!' }[REGION], 4400);
    await new Promise(res => { const c = h('div', { class: 'start' }, h('div', { class: 'card' }, h('div', { class: 'kick' }, REGION_NAME[REGION] + ' cleared!'), h('h1', {}, 'Next: ' + REGION_NAME[nx]), h('p', {}, 'Your freed dinos are going home to the lesson islands next to the valley. Fix their homes to light lanterns: each one is a spare leaf in fights!'),
      h('button', { class: 'go', onclick: () => { save(); location.href = '?r=' + nx; } }, 'Ride on!'), h('button', { class: 'go', style: 'margin-left:8px;background:#ffd34a', onclick: () => { save(); location.href = '../index.html?go=story'; } }, 'Lesson Islands'), h('button', { class: 'go', style: 'margin-left:8px;background:#fff6df', onclick: () => { c.remove(); res(); } }, 'Stay here'))); document.body.append(c); }); }
  else await say('Tops', n ? 'More smoke! ' + STOPS[n].name + ' is that way.' : 'Onward!', 3200);
  if (id !== 'fort') say('Tops', 'The babies are going home to the lesson islands. Tap "Lesson Islands" to visit them and fix their homes!', 4200);
  setTops('calm'); mode = 'ride'; freeShot(); setControls(true); busy = false;
}
const setTops = m => setMood(tops, m);
async function scarEncounter() {
  const foe = scar; foe.patrol = false; foe.base = 'idle'; foe.add.headYaw = 0; setTops('scared');
  const mp = me.root.position, d = dirTo(me, foe), r = rightOf(d);
  setShot(mp.clone().addScaledVector(d, -9).addScaledVector(r, 3.5).add(V(0, 4.2, 0)), foe.root.position.clone().add(V(0, 3, 0)), .6);
  await tween(.6, k => { foe.add.neckPitch = lerp(foe.add.neckPitch, -.25, k); }); sound('growl', .5);
  foe.look = me.B.head.getWorldPosition(V()); await tween(.5, k => { foe.root.rotation.y = angLerp(foe.root.rotation.y, yawOf(dirTo(foe, me)), k); });
  alertS.visible = true; alertS.position.copy(foe.B.head.getWorldPosition(V())).add(V(0, 3, 0)); sound('spot'); setMood(foe, 'fierce'); setMood(me, 'scared', 3); rider.jolt = .6;
  await tween(.5, k => alertS.scale.setScalar(2.4 * (1 + Math.sin(k * Math.PI) * .4)), true); await wait(.5, true); alertS.visible = false;
  const stopAt = ground(me.root.position.clone().addScaledVector(dirTo(me, foe), 15)); foe.speed = 1.1; const g = glide(foe, stopAt, 1.3, 'run', x => x);
  await wait(.6); setShot(mp.clone().addScaledVector(d, -7).addScaledVector(r, 5).add(V(0, 2.5, 0)), stopAt.clone().add(V(0, 3.5, 0)), .5); await g; foe.speed = 1;
  const hp = foe.B.head.getWorldPosition(V()), fd = facing(foe); setShot(hp.clone().addScaledVector(fd, 9).addScaledVector(rightOf(fd), 4.5).add(V(0, -1.4, 0)), hp.clone().add(V(0, -.8, 0)), .25);
  await tween(.4, k => { foe.add.neckPitch = -.75 * eOut(k); foe.add.headPitch = -.55 * eOut(k); });
  play(foe, 'attack', { speed: .45 }); sound('roar', .7); E.shake = 1.3; fx.dust(ground(foe.root.position.clone().addScaledVector(fd, 1.5)), 6, 1.4);
  setMood(me, 'scared', 2.5); tween(.6, k => { me.root.position.addScaledVector(facing(me), -.04); ground(me.root.position); rider.lean = .3 * Math.sin(k * Math.PI); });
  say('Tops', ST().scarTried ? 'Scar again! We can do it this time!' : 'One of the King\'s raiders! Answer right, and Dash attacks!', 4200); await wait(1.8, true);
  await tween(.4, k => { foe.add.neckPitch = -.75 * (1 - k); foe.add.headPitch = -.55 * (1 - k); });
  setShot(mp.clone().addScaledVector(d, 7).addScaledVector(r, 7).add(V(0, 2.6, 0)), mp.clone().add(V(0, 2.6, 0)), .35); setMood(me, 'angry'); setTops('angry');
  await tween(.35, k => { me.add.neckPitch = -.5 * Math.sin(k * Math.PI / 2); }); play(me, 'attack', { speed: .7 }); sound('roar', 1.35); rider.jolt = .8; await wait(1, true); me.add.neckPitch = 0;
  ban('FIGHT!', '', 1100); sound('start'); freeShot(); mode = 'fight'; await wait(1.2, true);
  const won = await duel(foe); if (!won) ST().scarTried = true; return won;
}
async function canyonAmbush() {
  const c = STOPS.canyon.c; setTops('scared'); const mp = me.root.position.clone(), d = dirTo(me, c);
  setShot(mp.clone().addScaledVector(d, -8).add(V(0, 2, 0)).addScaledVector(rightOf(d), 3), mp.clone().addScaledVector(d, 10).add(V(0, 7, 0)), .8);
  say('Tops', 'It\'s too quiet in here…', 2200); sound('growl', 1.7); await wait(1.6, true);
  // they screech and leap down from the ledges
  raptors.forEach(r => { setMood(r, 'fierce'); r.look = me.B.head.getWorldPosition(V()); face(r, me); }); sound('spot');
  setShot(me.root.position.clone().addScaledVector(d, -6).add(V(0, 1.2, 0)), me.root.position.clone().add(V(0, 6, 0)), .4);
  const R0 = me.len * me.root.scale.x * .5 + 5.5;
  await Promise.all(raptors.map(async (r, i) => { await wait(i * .25); sound('yelp', 1.7 + i * .1); play(r, 'jump', { speed: 1.1 }); r.add.bodyPitch = 0; r.add.neckPitch = 0;
    const a = i / raptors.length * Math.PI * 2 + 1; const to = ground(me.root.position.clone().add(V(Math.cos(a) * R0, 0, Math.sin(a) * R0))); const from = r.root.position.clone();
    await tween(.8, k => { r.root.position.lerpVectors(from, to, k); r.root.position.y = lerp(from.y, to.y, k) + Math.sin(k * Math.PI) * 4; }); fx.dust(to, 5, 1.6); sound('smash', 1.6); face(r, me); }));
  setMood(me, 'scared', 2); E.shake = .6;
  setShot(me.root.position.clone().add(V(0, 9, 0)).addScaledVector(d, -9), me.root.position.clone().add(V(0, 1.5, 0)), .6);
  raptors.forEach(r => play(r, 'attack', { speed: .8 })); sound('roar', 1.6); await say('Tops', 'A raptor pack! Every right answer takes one down!', 3400);
  setMood(me, 'angry'); setTops('angry'); ban('PACK!', 'Sand Raptors', 1200); sound('start'); freeShot(); mode = 'fight'; await wait(1, true);
  return pack(raptors);
}
// ---------- the Watchtower: a horn-caller on top calls more raptors unless you knock the tower down first
let grit = null, horn = null;
function spawnTower() { [grit, horn].forEach(d => { if (d) { scene.remove(d.root); live.delete(d); } }); const st = STOPS.tower; st.g.rotation.set(0, 0, 0);
  horn = makeHorn(); horn.root.position.copy(st.top); horn.root.rotation.y = Math.PI * .6; horn.onTower = true; scene.add(horn.root); live.add(horn);
  grit = makeGrit(); grit.root.position.copy(ground(st.c.clone().add(V(-9, 0, 6)))); grit.root.rotation.y = -Math.PI / 2; scene.add(grit.root); live.add(grit); }
async function blowHorn() { const hp = horn.B.head.getWorldPosition(V()), td = flat(me.root.position).sub(flat(STOPS.tower.c)).normalize(); setShot(hp.clone().addScaledVector(td, 11).addScaledVector(rightOf(td), 4).add(V(0, -5, 0)), hp.clone().add(V(0, -.5, 0)), .3); setMood(horn, 'fierce');
  await tween(.4, k => { horn.add.neckPitch = -.6 * k; horn.add.headPitch = -.7 * k; }); sound('horn'); await tween(1.6, k => { horn.add.headYaw = Math.sin(k * 12) * .08; }); await tween(.3, k => { horn.add.neckPitch = -.6 * (1 - k); horn.add.headPitch = -.7 * (1 - k); }); }
async function knockTower() { const st = STOPS.tower, base = st.c.clone(), d = dirTo(me, base); setMood(me, 'fierce', 3);
  const leg = ground(base.clone().addScaledVector(d, -4)); sideShot2(me.root.position, base, 22, 9); face(me, leg); await glide(me, leg.clone().addScaledVector(d, -me.len * me.root.scale.x * .4), .7, 'run');
  sound('whoosh'); const r0 = me.root.rotation.y; await tween(.42, k => { me.root.rotation.y = r0 + Math.sin(k * Math.PI) * 2.6; me.add.tailYaw = Math.sin(k * Math.PI) * .9; me.wave = k * 12; }); me.root.rotation.y = r0; me.add.tailYaw = 0;
  sound('smash'); sound('clang', .7); E.shake = 1; flash(.4); fx.dust(leg.clone().add(V(0, 1, 0)), 6, 2);
  const tilt = rightOf(d).clone(); await tween(1.1, k => { st.g.rotation.z = Math.sin(k * Math.PI * 3) * .09 * (1 - k * .5); st.g.rotation.x = Math.sin(k * Math.PI * 3 + 1) * .05; });
  setMood(horn, 'scared'); sound('yelp', 1.4); horn.onTower = false; const from = horn.root.position.clone(), to = ground(base.clone().addScaledVector(d, -9).addScaledVector(tilt, 5));
  setShot(to.clone().addScaledVector(d, 14).add(V(0, 6, 0)).addScaledVector(tilt, 6), to.clone().add(V(0, 5, 0)), .4);
  play(horn, 'jump', { speed: .8 }); await tween(1, k => { horn.root.position.lerpVectors(from, to, k); horn.root.position.y = lerp(from.y, to.y, eIn(k)) + Math.sin(k * Math.PI) * 2; horn.root.rotation.z = k * 2.4; });
  sound('smash'); sound('pop'); E.shake = .7; horn.alive = false; fx.pop(horn, 5, 1.6); st.g.rotation.set(0, 0, 0); ban('HORN-CALLER DOWN!', '', 1400); await wait(1.2, true); freeShot(); }
const sideShot2 = (a, b, dist, hgt) => { const d = flat(b).sub(flat(a)).normalize(), m = a.clone().lerp(b, .5); setShot(m.clone().addScaledVector(rightOf(d), dist).add(V(0, hgt, 0)), m.clone().add(V(0, 4, 0)), .4); };
async function hornWave() { await blowHorn(); const raps = [0, 1].map(i => { const r = makeRaptor(i + 3); const a = Math.random() * 6; r.root.position.copy(ground(me.root.position.clone().add(V(Math.cos(a) * 45, 0, Math.sin(a) * 45)))); scene.add(r.root); live.add(r); setMood(r, 'fierce'); return r; });
  say('Tops', 'The horn called more raptors!', 2400); const R0 = me.len * me.root.scale.x * .5 + 5.5;
  await Promise.all(raps.map((r, i) => { const a = i * Math.PI + .5; const to = ground(me.root.position.clone().add(V(Math.cos(a) * R0, 0, Math.sin(a) * R0))); face(r, to); r.speed = 1.3; return glide(r, to, 2.2, 'run', x => x); }));
  setShot(me.root.position.clone().add(V(0, 9, 0)).addScaledVector(dirTo(me, grit), -10), me.root.position.clone().add(V(0, 1.5, 0)), .5); raps.forEach(r => { face(r, me); play(r, 'attack', { speed: .9 }); }); sound('roar', 1.6); await wait(1, true); freeShot(); mode = 'fight';
  const ok = await pack(raps, { keep: true, title: 'Called by the horn', banner: 'RAPTORS BEATEN!' }); return ok; }
async function towerStop() {
  const st = STOPS.tower; setTops('scared'); const mp = me.root.position;
  // the horn-caller spots you from the top
  setShot(mp.clone().addScaledVector(dirTo(me, st.c), -8).add(V(0, 3, 0)), st.top.clone(), .6); await wait(.8, true); face(horn, me); horn.look = me.B.head.getWorldPosition(V());
  alertS.visible = true; alertS.position.copy(horn.B.head.getWorldPosition(V())).add(V(0, 2.5, 0)); sound('spot'); await wait(.8, true); alertS.visible = false;
  await blowHorn();
  // Grit charges in
  const d = dirTo(me, grit), stopAt = ground(me.root.position.clone().addScaledVector(dirTo(me, grit), 15)); setMood(grit, 'fierce'); grit.look = me.B.head.getWorldPosition(V()); face(grit, me);
  setShot(mp.clone().addScaledVector(d, -7).addScaledVector(rightOf(d), 5).add(V(0, 2.5, 0)), stopAt.clone().add(V(0, 3.5, 0)), .5); grit.speed = 1.1; await glide(grit, stopAt, 1.3, 'run', x => x); grit.speed = 1;
  play(grit, 'attack', { speed: .5 }); sound('roar', .75); E.shake = 1;
  await say('Tops', 'A horn-caller! Every time it blows that horn, more raptors come. Knock the tower down first!', 4400); setTops('angry'); setMood(me, 'angry');
  F.hp = 3; F.guard = X.stage() >= 2; F.fi = 0; mode = 'fight'; X.tags.show(true, 'Up the tower', 'Horn-caller', 1); X.tags.pips(3, 1); let waves = 0;
  while (horn.alive) { mode = 'scene'; { const tp = STOPS.tower.c, dd = dirTo(me, tp); setShot(me.root.position.clone().addScaledVector(dd, -11).addScaledVector(rightOf(dd), 6).add(V(0, 6, 0)), tp.clone().add(V(0, 8, 0)), .5); } const ok = await X.ask({ title: 'Knock the tower down' });
    if (ok) { X.tags.show(false); mode = 'scene'; await knockTower(); mode = 'fight'; }
    else { X.tags.show(false); mode = 'scene'; if (waves++ >= 2) { await blowHorn(); F.hp--; if (F.hp <= 0) { await duel(grit, { hp: 1, keep: true }); return false; } } else if (!(await hornWave())) return false; mode = 'fight'; X.tags.show(true, 'Up the tower', 'Horn-caller', 1); X.tags.pips(F.hp, 1); } }
  ban('FIGHT!', 'Grit, the Watchtower guard', 1300); sound('start'); await wait(1.2, true); mode = 'fight';
  return duel(grit, { keep: true });
}
// ---------- Fort Rattlejaw: three phases, then Brick
let rj = null, rjPack = [];
function spawnFort() { [rj, ...rjPack].forEach(d => { if (d) { scene.remove(d.root); live.delete(d); } }); const g = STOPS.fort.gate; g.open(0);
  rj = makeRattlejaw(); rj.root.position.copy(ground(STOPS.fort.c.clone().add(V(0, 0, 14)))); rj.root.rotation.y = 0; scene.add(rj.root); live.add(rj);
  rjPack = [0, 1].map(i => { const r = makeRaptor(i); r.root.position.copy(ground(STOPS.fort.c.clone().add(V(i ? 5 : -5, 0, 10)))); scene.add(r.root); live.add(r); return r; }); }
async function fortStop() {
  const g = STOPS.fort.gate, gp = g.pos; setTops('scared'); const d = dirTo(me, gp);
  setShot(me.root.position.clone().addScaledVector(d, -8).addScaledVector(rightOf(d), 4).add(V(0, 3, 0)), gp.clone().add(V(0, 6, 0)), .6);
  await wait(.6, true); sound('whistle'); await wait(.4, true); sound('chain'); sound('quake'); E.shake = .5; await tween(1.4, k => g.open(eOut(k)));
  // he walks out, the two raptors at his sides
  const out = ground(gp.clone().addScaledVector(d, -10)); [rj, ...rjPack].forEach(x => { face(x, out); x.look = me.B.head.getWorldPosition(V()); setMood(x, 'fierce'); });
  await Promise.all([glide(rj, out.clone(), 2.2, 'walk', x => x), glide(rjPack[0], out.clone().addScaledVector(rightOf(d), 7).addScaledVector(d, -4), 2.2, 'walk', x => x), glide(rjPack[1], out.clone().addScaledVector(rightOf(d), -7).addScaledVector(d, -4), 2.2, 'walk', x => x)]);
  [rj, ...rjPack].forEach(x => face(x, me)); const hp = rj.B.head.getWorldPosition(V()), fd = facing(rj);
  setShot(hp.clone().addScaledVector(fd, 9).addScaledVector(rightOf(fd), 4).add(V(0, -2, 0)), hp.clone().add(V(0, -.8, 0)), .3); ban('RATTLEJAW', 'Pack Lord of the Badlands', 2200);
  await tween(.4, k => { rj.add.neckPitch = -.7 * eOut(k); rj.add.headPitch = -.5 * eOut(k); }); play(rj, 'attack', { speed: .45 }); sound('roar', .9); E.shake = 1.1; await wait(1.4, true);
  await tween(.4, k => { rj.add.neckPitch = -.7 * (1 - k); rj.add.headPitch = -.5 * (1 - k); });
  await say('Rattlejaw', 'So YOU are the little ranger who beat my raiders. My pack will eat you up!', 4200, 'king');
  // phase 1: the duel
  const stopAt = ground(me.root.position.clone().addScaledVector(dirTo(me, rj), 15)); face(rj, me); await glide(rj, stopAt, 1, 'run', x => x);
  setTops('angry'); setMood(me, 'angry'); ban('FIGHT!', 'Phase 1', 1100); sound('start'); freeShot(); mode = 'fight'; await wait(1, true);
  F.hp = 3; F.guard = X.stage() >= 2; F.fi = 0; if (!(await duel(rj, { hp: 2, keep: true, finish: false, title: 'Pack Lord' }))) return false;
  // phase 2: he whistles for his pack
  mode = 'scene'; setShot(me.root.position.clone().addScaledVector(dirTo(me, rj), -9).add(V(0, 4, 0)), rj.root.position.clone().add(V(0, 4, 0)), .5); await glide(rj, ground(rj.root.position.clone().addScaledVector(dirTo(me, rj), 8)), .8, 'run');
  face(rj, me); sound('whistle'); await tween(.4, k => { rj.add.neckPitch = -.5 * Math.sin(k * Math.PI); }); await say('Rattlejaw', 'PACK! GET THEM!', 2000, 'king');
  const extra = makeRaptor(2); extra.root.position.copy(ground(gp.clone().add(V(-12, 0, -2)))); extra.root.position.y += 8; scene.add(extra.root); live.add(extra); rjPack.push(extra);
  const R0 = me.len * me.root.scale.x * .5 + 5.5;
  await Promise.all(rjPack.map(async (r, i) => { await wait(i * .2); const a = i / rjPack.length * Math.PI * 2 + 1; const to = ground(me.root.position.clone().add(V(Math.cos(a) * R0, 0, Math.sin(a) * R0))); const from = r.root.position.clone(); face(r, to); play(r, 'jump', { speed: 1 }); sound('yelp', 1.7);
    await tween(.8, k => { r.root.position.lerpVectors(from, to, k); r.root.position.y = lerp(from.y, to.y, k) + Math.sin(k * Math.PI) * 3; }); fx.dust(to, 4, 1.4); face(r, me); }));
  freeShot(); mode = 'fight'; if (!(await pack(rjPack, { keep: true, title: "Rattlejaw's pack", banner: '' }))) return false;
  // phase 3: his mask cracks; he is angry and fast
  mode = 'scene'; const rp = rj.root.position.clone(); setShot(rp.clone().addScaledVector(dirTo(rj, me), 10).addScaledVector(rightOf(dirTo(rj, me)), 4).add(V(0, 3, 0)), rj.B.head.getWorldPosition(V()), .4);
  await wait(.4, true); sound('clang'); sound('smash'); E.shake = .8; flash(.6); if (rj.mask && rj.mask.parent) { scene.attach(rj.mask); fx.flyPart(rj.mask, V(0, 6, 0).addScaledVector(dirTo(me, rj), 3)); }
  setMood(rj, 'fierce', 30); play(rj, 'attack', { speed: .5 }); sound('roar', .8); E.shake = 1.2; await say('Tops', 'His mask broke! Now he\'s really angry. Two more hits!', 3000);
  await glide(rj, ground(me.root.position.clone().addScaledVector(dirTo(me, rj), 15)), .6, 'run'); ban('FINAL PHASE', '', 1100); sound('start'); freeShot(); mode = 'fight'; await wait(.8, true);
  return duel(rj, { hp: 2, keep: true, finish: true, title: 'Pack Lord (angry!)' });
}
// ---------- Brick: chained inside the fort. Break the chain, he fights the last guard and joins you
let brick = null;
function brickJoins(withSaddle = true) { if (!brick) { brick = makeBrick(); scene.add(brick.root); live.add(brick); } brick.seat = brick.seat || addSaddle(brick, .5); brick.following = true; S.dinos.brick = S.dinos.brick || { g: 0, st: 0, joined: true };
  if (!withSaddle) brick.root.position.copy(ground(me.root.position.clone().add(V(6, 0, 6)))); swapBtn.classList.remove('hidden'); X.brick = brick; brick.beats = 'armour'; brick.team = true; setSwapLabel(); }
async function freeBrick() {
  const f = STOPS.fort, post = f.post; brick = makeBrick(); const bp = ground(post.clone().add(V(3.5, 0, 1.5))); brick.root.position.copy(bp); face(brick, me); scene.add(brick.root); live.add(brick); setMood(brick, 'hurt', 30); brick.add.neckPitch = .45;
  const links = []; const linkM = new THREE.MeshStandardMaterial({ color: 0x3a3a3e, metalness: .6, roughness: .5 }); const neck = () => brick.B.neck.getWorldPosition(V());
  for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(.18, .05, 5, 10), linkM); scene.add(l); links.push(l); }
  const placeChain = () => { const a = post.clone().add(V(0, .6, 0)), b = neck(); links.forEach((l, i) => { if (!l.parent) return; l.position.lerpVectors(a, b, (i + .5) / links.length); l.position.y -= Math.sin((i + .5) / links.length * Math.PI) * .5; l.rotation.set(0, i % 2 ? Math.PI / 2 : 0, 0); l.lookAt(b); if (i % 2) l.rotateZ(Math.PI / 2); }); };
  placeChain(); const chainT = setInterval(placeChain, 50);
  // ride in through the gate
  mode = 'scene'; const inside = ground(f.inside.clone()); setShot(f.gate.pos.clone().add(V(10, 5, 10)), f.gate.pos.clone().add(V(0, 2, -8)), .8); face(me, inside); await glide(me, inside, 2.4, 'walk', x => x);
  face(me, brick); const m = me.root.position.clone().lerp(brick.root.position, .5), wagon = f.c.clone().add(V(8, 0, -6)); const cands = [1, -1].map(sd => m.clone().addScaledVector(rightOf(dirTo(me, brick)), sd * 16).add(V(0, 6, 0))); const cpos = cands.sort((a, b) => flat(b).distanceTo(flat(wagon)) - flat(a).distanceTo(flat(wagon)))[0]; setShot(cpos, m.clone().add(V(0, 2, 0)), .6);
  setMood(tops, 'happy'); await say('Tops', 'It\'s BRICK! They chained him up. Break the chain!', 3000);
  for (let i = 0; i < 2; i++) { let ok = false; while (!ok) { ok = await X.ask({ title: 'Break the chain (' + (i + 1) + ' of 2)' }); if (!ok) { sound('chain'); say('Tops', 'Still holding! Try again.', 1700); } }
    const atk = play(me, 'attack', { speed: 1.4, at: .42 }); await atk.hit; sound('chain'); sound('clang'); E.shake = .4; const l = links[2 + i * 3]; scene.remove(l); fx.dust(l.position.clone(), 2, .6, 0xcccccc); }
  // Brick snaps the rest himself
  setMood(brick, 'angry'); brick.add.neckPitch = 0; await tween(.4, k => { brick.add.neckPitch = -.5 * Math.sin(k * Math.PI); }); sound('chain'); sound('smash'); E.shake = .6; clearInterval(chainT); links.forEach(l => scene.remove(l));
  play(brick, 'attack', { speed: .6 }); sound('roar', .65); E.shake = .8; await wait(1, true);
  // the last guard jumps out from behind the wagon; Brick tosses it
  const guard = makeRaptor(1); guard.root.position.copy(ground(f.c.clone().add(V(12, 0, -10)))); scene.add(guard.root); live.add(guard); face(guard, brick); setMood(guard, 'fierce'); sound('yelp', 1.7);
  setShot(brick.root.position.clone().addScaledVector(rightOf(dirTo(brick, guard)), 12).add(V(0, 4, 0)), brick.root.position.clone().lerp(guard.root.position, .5).add(V(0, 2, 0)), .4);
  await glide(guard, ground(brick.root.position.clone().addScaledVector(dirTo(brick, guard), 7)), .6, 'run'); face(brick, guard); setMood(brick, 'fierce'); setMood(tops, 'scared');
  await glide(brick, ground(guard.root.position.clone().addScaledVector(dirTo(guard, brick), 2.5)), .35, 'run', eIn); sound('smash'); E.shake = 1; flash(.5); sound('yelp', 1.8);
  await tween(.3, k => { brick.add.neckPitch = .3 - .9 * k; brick.add.headPitch = -.5 * k; });
  const gf = guard.root.position.clone(), gt = ground(gf.clone().addScaledVector(dirTo(brick, guard), 10)); slowmo(.3, .6);
  await tween(.8, k => { guard.root.position.lerpVectors(gf, gt, k); guard.root.position.y = lerp(gf.y, gt.y, k) + Math.sin(k * Math.PI) * 6; guard.root.rotation.x = k * 6; });
  guard.alive = false; sound('pop'); sound('splat', 1.5); fx.pop(guard, 4, 1.3); brick.add.neckPitch = brick.add.headPitch = 0; await wait(.8, true);
  // Brick says hello
  face(brick, me); setMood(brick, 'happy', 6); setMood(me, 'happy', 6); await glide(brick, ground(me.root.position.clone().addScaledVector(dirTo(me, brick), me.len * me.root.scale.x * .6 + 3)), 1, 'walk');
  await tween(.8, k => { brick.add.headPitch = Math.sin(k * Math.PI * 3) * .25; me.add.headPitch = -Math.sin(k * Math.PI * 3) * .2; }); sound('pop', 1);
  ban('BRICK JOINED!', 'Triceratops · smashes armour', 2200); sound('grow'); await say('Tops', 'Brick is free! Brick can smash through armour. We\'ll need him in the Iron Quarry!', 4200);
  S.freed.push('brick'); setFreed(); brickJoins(true); brick.team = true; fx.bits.filter(b => b.meat).forEach(b => { scene.remove(b.m); }); fx.bits = fx.bits.filter(b => !b.meat);
}
function team() { return [X.dash, brick, spike, bo].filter(d => d && d.team); }
function setSwapLabel() { const t = team(); if (t.length < 2) return; const nx = t[(t.indexOf(me) + 1) % t.length]; swapBtn.textContent = 'Ride ' + nx.name; swapBtn.classList.remove('hidden'); }
function follow(dt) { // the dinos you are not riding walk behind you in a line
  const others = team().filter(d => d !== me && d.following); let lead0 = me;
  others.forEach((other, i) => { const behind = ground(lead0.root.position.clone().addScaledVector(facing(lead0), -(lead0.len * lead0.root.scale.x * .5 + other.len * other.root.scale.x * .5 + 3)).addScaledVector(rightOf(facing(lead0)), i % 2 ? -3 : 3));
    const v = flat(behind).sub(flat(other.root.position)); const dist = v.length(); const sp = dist > 2 ? Math.min(16, dist * 1.4) : 0;
    if (sp > 0) { other.root.rotation.y = angLerp(other.root.rotation.y, yawOf(v), Math.min(1, dt * 4)); other.root.position.addScaledVector(facing(other), sp * dt); ground(other.root.position); }
    other.base = sp > 7 ? 'run' : sp > .5 ? 'walk' : 'idle'; other.speed = other.base === 'run' ? clamp(sp / 12, .7, 1.3) : 1; if (dist > 60) other.root.position.copy(behind); lead0 = other; }); }
async function swapRide(target) {
  const t = team(); if (t.length < 2 || busy || mode !== 'ride') return; busy = true; setControls(false); const from = me, to = target || t[(t.indexOf(me) + 1) % t.length]; spd = 0; from.base = 'idle';
  face(to, from); to.root.position.copy(ground(from.root.position.clone().addScaledVector(rightOf(facing(from)), from.len * from.root.scale.x * .5 + to.len * .5 + 1.5))); to.root.rotation.y = from.root.rotation.y;
  const a = rider.root.getWorldPosition(V()); scene.attach(rider.root); rider.mode = 'thrown'; setPose(rider, 'jump', .1); const b = to.seat.getWorldPosition(V());
  setShot(a.clone().lerp(b, .5).addScaledVector(facing(from), 12).add(V(0, 3, 0)), a.clone().lerp(b, .5), .4); sound('whoosh');
  await tween(.7, k => { rider.root.position.lerpVectors(a, b, k); rider.root.position.y += Math.sin(k * Math.PI) * 2.5; }); remount(rider, to.seat, fx); sound('pop');
  me = to; X.me = to; from.following = true; to.following = false; camYaw = me.root.rotation.y + Math.PI; setSwapLabel(); setMood(to, 'happy', 2);
  freeShot(); busy = false; setControls(true); }
// switch saddles at once (between boss phases)
function mountNow(to) { if (!to || to === me) return; const from = me; to.root.position.copy(ground(from.root.position.clone())); to.root.rotation.y = from.root.rotation.y; from.root.position.copy(ground(from.root.position.clone().addScaledVector(rightOf(facing(from)), -(from.len * .6 + 4))));
  remount(rider, to.seat, fx); me = to; X.me = to; from.following = true; to.following = false; setSwapLabel(); }
function chooseFighter(kick, title, tip) { const t = team(); if (t.length < 2) return Promise.resolve(me);
  return new Promise(res => { const c = h('div', { class: 'start' }, h('div', { class: 'card' }, h('div', { class: 'kick' }, kick), h('h1', {}, title), tip ? h('p', {}, tip) : null,
    h('div', {}, ...t.map(d => h('button', { class: 'go', style: 'margin:5px', onclick: () => { c.remove(); res(d); } }, d.name + (d.beats ? ' · ' + { pack: 'packs', armour: 'armour', sky: 'flyers', giant: 'giants' }[d.beats] : ''))))));
    document.body.append(c); if (AUTO) setTimeout(() => c.querySelector('button').click(), 400); }); }

// ---------- after losing: night, the camp asleep, the ranger sneaks in and unties Dash
async function sneakIn(id) {
  const st = STOPS[id]; mode = 'scene'; cinema(true); await wait(1.2, true); setNight(true);
  const at = ground(st.c.clone().add(V(-6, 0, 8))); me.root.position.copy(at); face(me, st.c); me.add = {}; play(me, 'death', { speed: 3, hold: true }); setMood(me, 'hurt', 40); live.forEach(d => { if (d !== me && d !== tops && !(st.babies || []).includes(d)) d.root.visible = false; });
  const stake = new THREE.Mesh(new THREE.CylinderGeometry(.15, .18, 2, 6), new THREE.MeshStandardMaterial({ color: 0x6b4426, flatShading: true })); const sp = ground(at.clone().add(V(3, 0, 2))); stake.position.copy(sp).add(V(0, 1, 0)); scene.add(stake);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1, 5), new THREE.MeshStandardMaterial({ color: 0xc8a46a })); scene.add(rope);
  const neck = me.B.neck.getWorldPosition(V()); const mid = neck.clone().lerp(stake.position, .5); rope.position.copy(mid); rope.scale.y = neck.distanceTo(stake.position); rope.lookAt(stake.position); rope.rotateX(Math.PI / 2);
  rider.root.position.copy(ground(at.clone().add(V(-5, 0, 5)))); rider.root.rotation.set(0, yawOf(flat(at).sub(flat(rider.root.position))), 0); setPose(rider, 'walk', .2);
  setShot(at.clone().add(V(-8, 3.2, 7)), at.clone().add(V(-1, 1.2, 1)), 0); cinema(false);
  await say('', 'That night…', 2200, 'narr');
  const rp0 = rider.root.position.clone(), rp1 = ground(at.clone().add(V(-1.5, 0, 2.2))); await tween(2, k => { rider.root.position.lerpVectors(rp0, rp1, k); ground(rider.root.position); }, true); setPose(rider, 'idle', .2);
  setMood(tops, 'scared'); await say('Tops', 'Shh… they\'re asleep. Untie Dash, quick!', 2600);
  let ok = false; while (!ok) { ok = await X.ask({ title: 'Untie the rope' }); if (!ok) { await say('Tops', 'Still tied! Try again, quietly…', 1800); } }
  scene.remove(rope); sound('rip', 1.6); me.acts.death.stop(); me.one = null; setMood(me, 'happy', 3); play(me, 'jump', { speed: 1 }); await wait(.8, true);
  say('Tops', 'Dash! You\'re okay! Let\'s get out of here!', 2400); await wait(1.4, true); cinema(true); await wait(1, true);
  // morning, at the edge of the camp, back in the saddle
  setNight(false); scene.remove(stake); live.forEach(d => d.root.visible = true); remount(rider, seat, fx); healMarks(me);
  const back = ground(st.c.clone().addScaledVector(dirTo(st.c, OASIS), 62)); me.root.position.copy(back); face(me, st.c); me.add = {}; setMood(me, 'angry'); camYaw = me.root.rotation.y + Math.PI;
  spawnFor(id); lead(); freeShot(); mode = 'ride'; cinema(false);
  say('Tops', { scar: 'Scar is still at his camp. Let\'s try again!', canyon: 'The raptors are back on their ledges. Ready?', tower: 'The horn-caller is back up the tower. Knock it down first!', fort: 'Rattlejaw is back behind his gate. We can do this!' }[id] || 'They are back. Let us try again!', 3400); setControls(true);
}
async function kingReveal(c) {
  const kp = ground(c.clone().add(V(18, 0, -62))); kp.y -= .6; king.root.position.copy(kp); face(king, me); king.root.visible = true; live.add(king);
  sound('quake'); E.shake = .9; const d = dirTo(me, king), sd = rightOf(d); setTops('scared');
  setShot(me.root.position.clone().addScaledVector(d, -9).addScaledVector(sd, 5).add(V(0, 1.5, 0)), kp.clone().add(V(0, 12, 0)).addScaledVector(sd, 4), 1.4);
  me.look = kp.clone().add(V(0, 14, 0)); me.lookFixed = true; setMood(me, 'scared', 6); face(me, kp);
  await wait(1.2, true); await tween(.6, k => { king.add.neckPitch = -.7 * Math.sin(k * Math.PI); king.add.headPitch = -.5 * Math.sin(k * Math.PI); }); play(king, 'attack', { speed: .55 }); sound('roar', .55); E.shake = 1.2;
  say('The Desert King', 'That was only a scout, little ranger. Your dinos work for ME now. Come and take them back… if you can.', 6000, 'king');
  setTimeout(() => setShot(kp.clone().addScaledVector(d, -24).addScaledVector(sd, -14).add(V(0, 14, 0)), king.B.head.getWorldPosition(V()), 1.2), 2600);
  await wait(5.5, true); king.root.visible = false; live.delete(king); me.lookFixed = false;
  const f = facing(me); setShot(me.root.position.clone().addScaledVector(f, -me.len * 1.2 * me.root.scale.x).addScaledVector(rightOf(f), me.len * .8 * me.root.scale.x).add(V(0, me.len * .6 * me.root.scale.x, 0)), me.B.head.getWorldPosition(V()).addScaledVector(f, 4), .8);
  setMood(me, 'angry'); setTops('angry'); await say('Tops', 'We will, Dash. We\'ll free every one of them.', 3500);
}


// =====================================================================================
// Parts 2–4 and the Palace: the Iron Quarry, the Dune Sea, the Forest Kingdom, the King
// =====================================================================================
let spike = null, bo = null;
// ---------- wings for the flyers (raptor-shaped Skyclaws and Queen Shriek): two membranes that flap
function addWings(d, color = 0x5a6a8a, span = 1) { const b = d.blob.Shoulders || d.blob.Body; if (!b) return; const L = d.len * .55 * span, m = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: .8, flatShading: true });
  d.wings = [-1, 1].map(sd => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(L, L * .25); sh.lineTo(L * .82, -L * .1); sh.lineTo(L * .55, -L * .28); sh.lineTo(L * .25, -L * .3); sh.lineTo(0, -L * .35); sh.closePath();
    const w = new THREE.Mesh(new THREE.ShapeGeometry(sh), m); w.rotation.x = -Math.PI / 2; const piv = new THREE.Group(); piv.add(w); piv.scale.x = sd; piv.position.set(sd * b.s.x * .35, b.mx.y - b.s.y * .2, b.c.z); d.attach(piv, 'shoulders'); return piv; }); }
function flap(T) { live.forEach(d => { if (!d.wings || !d.root.visible) return; const k = d.fly ? 1 : .35; d.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (.15 + Math.sin(T * (d.len > 8 ? 5 : 9) + (d.seed || 0)) * .55 * k); }); }); }
// ---------- the King's army
function makeIronhide(len = 7) { const f = makeDino('trike', { len, colors: { Purple: 0x6a6a72, Brown: 0xd8d0c0, LightBrown: 0x1a1a1a }, eyes: { ...TRIKE_EYES, ...EYE.raider, f: .8, u: .55, r: .16 } }); f.slit = true; helmet(f, 0x3a3a40); f.plates = addArmour(f, [.62, .5, .38]);
  setMood(f, 'calm'); f.name = 'Ironhide brute'; f.title = 'Armoured guard'; f.type = 'armour'; return f; }
function chainTail(f, color = 0x3a3a40) { ['Tail5', 'Tail4'].forEach((n, i) => { const bn = f.root.getObjectByName(n); if (!bn || i) return; const ball = new THREE.Mesh(new THREE.DodecahedronGeometry(f.len * .07, 0), new THREE.MeshStandardMaterial({ color, metalness: .7, roughness: .4, flatShading: true }));
  ball.position.copy(bn.getWorldPosition(V())); scene.add(ball); ball.updateMatrixWorld(true); bn.attach(ball); }); }
function makeChainTail() { const f = makeDino('stego', { len: 8, colors: { DarkBrown: 0x5a5048, LightBrown: 0xb8a890, Brown: 0x3a3a3e }, eyes: { ...EYE.raider, f: .7, u: .6, r: .18, glow: false, iris: 0xffc21e } }); f.slit = true; chainTail(f); f.plates = addArmour(f, [.6]);
  setMood(f, 'calm'); f.name = 'Chain-tail'; f.title = 'Swings an iron ball'; f.type = 'armour'; return f; }
function makeIronBoss() { const f = makeIronhide(12.5); f.name = 'Ironhide'; f.title = 'Boss of the Iron Quarry'; chainTail(f); addScar(f, 1); setMood(f, 'proud'); return f; }
function makeArmourRaptor(i) { const r = makeRaptor(i); helmet(r, 0x3a3a40); r.type = 'armour'; return r; }
function makeSkyclaw(i) { const r = makeDino('raptor', { len: 4.4, colors: { Brown: [0x4a6a8a, 0x5a5a7a, 0x3a5a6a][i % 3], LightBrown: 0xd8e0e8, Black: 0x1a1a2a }, eyes: { f: .42, u: .72, r: .2, iris: 0xffd21e, slit: true, lid: 0x3a4a5a, brow: 0x1a2a3a, fwd: .4, sink: .35 } });
  r.slit = true; addWings(r, 0x6a5a8a, 1.2); r.fly = true; r.seed = i * 1.7; setMood(r, 'fierce'); r.type = 'sky'; return r; }
function makeShriek() { const r = makeDino('raptor', { len: 11.5, colors: { Brown: 0x5a3a6a, LightBrown: 0xe0c8e8, Black: 0x1a0e1a }, eyes: { ...EYE.raider, f: .42, u: .72, r: .17, iris: 0xff5ac8 } }); r.slit = true; addWings(r, 0x7a4a8a, 1.4);
  const hb = r.blob.Head; if (hb) { const c = new THREE.Mesh(new THREE.ConeGeometry(hb.s.x * .25, hb.s.y * 1.6, 5), new THREE.MeshStandardMaterial({ color: 0xe2b23c, metalness: .5, flatShading: true })); c.position.set(0, hb.mx.y + hb.s.y * .5, hb.c.z - hb.s.z * .2); c.rotation.x = -.6; r.attach(c, 'head'); }
  r.name = 'Queen Shriek'; r.title = 'Queen of the Sky Spires'; r.type = 'sky'; setMood(r, 'proud'); return r; }
function makeDuneRaider() { const f = makeDino('trex', { len: 8.4, tint: 0xe8c890, eyes: EYE.raider }); f.slit = true; f.plates = addArmour(f, [.6]); addPaint(f, 0x8e2418); setMood(f, 'calm'); f.armScale = ['FrontUpLegL', 'FrontUpLegR'].map(n => f.root.getObjectByName(n)); f.armK = 1.5;
  f.name = 'Dune raider'; f.title = 'Rides the sandstorm'; return f; }
function towerOn(f, s = 1) { const b = f.blob.Body || f.blob.Torso; if (!b) return; const g = new THREE.Group(); const w = new THREE.MeshStandardMaterial({ color: 0x6b4426, flatShading: true });
  const box = new THREE.Mesh(new THREE.BoxGeometry(b.s.x * .9 * s, b.s.x * .8 * s, b.s.z * .35 * s), w); g.add(box); const roof = new THREE.Mesh(new THREE.ConeGeometry(b.s.x * .7 * s, b.s.x * .5 * s, 4), new THREE.MeshStandardMaterial({ color: 0x8e2418, flatShading: true })); roof.position.y = b.s.x * .65 * s; roof.rotation.y = Math.PI / 4; g.add(roof);
  g.position.set(0, b.mx.y + b.s.x * .35 * s, b.c.z); f.attach(g, 'body'); }
function makeLongneck() { const f = makeDino('apato', { len: 13, colors: { Brown: 0x7a6a5a, Material: 0xc8b8a0 }, eyes: { ...EYE.raider, f: .62, u: .62, r: .2, glow: false, iris: 0xffc21e } }); towerOn(f); setMood(f, 'calm'); f.name = 'War Long-neck'; f.title = 'Carries a war tower'; f.type = 'giant'; return f; }
function makeGuard(len = 9) { const f = makeDino('trex', { len, tint: 0x45454e, eyes: { ...EYE.raider, iris: 0xffb020 } }); f.slit = true; f.plates = addArmour(f, [.66, .55, .44], 0x1a1a1e, 0xe2b23c); setMood(f, 'calm'); f.armScale = ['FrontUpLegL', 'FrontUpLegR'].map(n => f.root.getObjectByName(n)); f.armK = 1.5;
  f.name = "King's Guard"; f.title = 'Black armour, gold trim'; f.type = 'armour'; return f; }
function makeGuardRaptor(i) { const r = makeDino('raptor', { len: 4.6, colors: { Brown: 0x2a2a30, LightBrown: 0x8a8a90, Black: 0xe2b23c }, eyes: { f: .42, u: .72, r: .2, iris: 0xffb020, slit: true, glow: true, lid: 0x1a1a1e, brow: 0x0a0a0a, fwd: .4, sink: .35 } }); r.slit = true; helmet(r, 0x1a1a1e); setMood(r, 'fierce'); r.type = 'pack'; return r; }
function makeGrumble() { const f = makeDino('apato', { len: 20, colors: { Brown: 0x6a6a7a, Material: 0xb8b8c8 }, eyes: { ...EYE.raider, f: .62, u: .62, r: .2, iris: 0x8affff, glow: true } }); towerOn(f, 1.2);
  const nb = f.blob.Neck; if (nb) { const col = new THREE.Mesh(new THREE.TorusGeometry(nb.s.x * .62, nb.s.x * .14, 6, 16), new THREE.MeshStandardMaterial({ color: 0x8affff, emissive: 0x2affff, emissiveIntensity: 1.4 })); col.position.copy(nb.c); col.rotation.x = Math.PI / 2 - .6; f.attach(col, 'neck'); f.collar = col; }
  f.name = 'Grumble the Tower'; f.title = 'The King\'s giant'; f.type = 'giant'; setMood(f, 'angry'); return f; }
function makeKingFighter() { const k = makeDino('trex', { len: 15, tint: 0x6f5a52, eyes: { ...EYE.raider, r: .13, iris: 0xffb020, lid: 0x1d1410, brow: 0x120c08, white: 0xffe9b0 } });
  k.slit = true; addSail(k, 0x8e2418); addCrown(k); k.plates = addArmour(k, [.66, .57], 0x2a2424, 0xe2b23c); addScar(k, -1); setMood(k, 'proud'); k.armScale = ['FrontUpLegL', 'FrontUpLegR'].map(n => k.root.getObjectByName(n)); k.armK = 1.6; k.name = 'The Desert King'; k.title = 'King of the desert'; return k; }
function makeGrandpa() { const g = makeDino('apato', { len: 16, colors: { Brown: 0x8a8ab8, Material: 0xd8d8f0 }, eyes: { f: .62, u: .62, r: .2, iris: 0x4a3a2a, lid: 0x6a6a90, brow: 0x5a5a80, fwd: .4, sink: .3 } }); g.name = 'Grandpa Bronto'; return g; }
// ---------- the new fighters
function makeSpike() { const d = makeDino('stego', { len: 7, colors: { DarkBrown: 0x2f8f8a, LightBrown: 0xd8efe0, Brown: 0xe2b23c }, eyes: { f: .7, u: .6, r: .22, iris: 0x3a2a12, lid: 0x2a6a66, brow: 0x1f4f4c, fwd: .4, sink: .3 } }); addPaint(d, 0xf0e4c8, [.5, .6]); d.name = 'Spike'; d.beats = 'sky'; return d; }
function makeBo() { const d = makeDino('apato', { len: 12, colors: { Brown: 0x6f8fb8, Material: 0xd8e4f0 }, eyes: { f: .62, u: .62, r: .22, iris: 0x3a2a12, lid: 0x4f6f90, brow: 0x3f5f80, fwd: .4, sink: .3 } }); addScar(d, 1, .2, .5); d.name = 'Bo'; d.beats = 'giant'; return d; }
function joinFighter(kind, withSaddle = true) { let d = kind === 'spike' ? spike : bo; if (!d) { d = kind === 'spike' ? makeSpike() : makeBo(); scene.add(d.root); live.add(d); if (kind === 'spike') spike = d; else bo = d; }
  d.seat = d.seat || addSaddle(d, .5); d.following = true; d.team = true; S.dinos[kind] = S.dinos[kind] || { g: 0, st: 0, joined: true };
  if (!withSaddle) d.root.position.copy(ground(me.root.position.clone().add(V(-8, 0, 8)))); setSwapLabel(); }
// a fighter chained at the fort post: two questions break the chain, it roars and joins
async function freeFighter(kind) {
  const f = STOPS.fort, post = f.post, d = kind === 'spike' ? makeSpike() : makeBo(); if (kind === 'spike') spike = d; else bo = d; const bp = ground(post.clone().add(V(4, 0, 2))); d.root.position.copy(bp); scene.add(d.root); live.add(d); setMood(d, kind === 'spike' ? 'scared' : 'hurt', 30); face(d, me);
  const links = []; const linkM = new THREE.MeshStandardMaterial({ color: 0x3a3a3e, metalness: .6, roughness: .5 }); for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(.2, .05, 5, 10), linkM); scene.add(l); links.push(l); }
  const place = () => { const a = post.clone().add(V(0, .6, 0)), b = d.B.neck.getWorldPosition(V()); links.forEach((l, i) => { if (!l.parent) return; l.position.lerpVectors(a, b, (i + .5) / links.length); l.position.y -= Math.sin((i + .5) / links.length * Math.PI) * .5; l.lookAt(b); if (i % 2) l.rotateZ(Math.PI / 2); }); };
  place(); const ct = setInterval(place, 50); mode = 'scene';
  const inside = ground(f.inside.clone()); setShot(f.gate.pos.clone().add(V(10, 6, 10)), f.gate.pos.clone().add(V(0, 2, -8)), .8); face(me, inside); await glide(me, inside, 2.2, 'walk', x => x);
  face(me, d); const m = me.root.position.clone().lerp(d.root.position, .5); setShot(m.clone().addScaledVector(rightOf(dirTo(me, d)), 18 + d.len * .5).add(V(0, 6 + d.len * .2, 0)), m.clone().add(V(0, 2, 0)), .6);
  setMood(tops, 'happy'); await say('Tops', kind === 'spike' ? 'It\'s SPIKE! He\'s so scared… Break the chain, gently!' : 'It\'s BO! Look at the size of him! Break his chain!', 3200);
  for (let i = 0; i < 2; i++) { let ok = false; while (!ok) { ok = await X.ask({ title: 'Break the chain (' + (i + 1) + ' of 2)' }); if (!ok) { sound('chain'); say('Tops', 'Still holding! Try again.', 1700); } }
    const atk = play(me, 'attack', { speed: 1.4, at: .42 }); await atk.hit; sound('chain'); sound('clang'); E.shake = .4; const l = links[2 + i * 3]; scene.remove(l); fx.dust(l.position.clone(), 2, .6, 0xcccccc); }
  clearInterval(ct); links.forEach(l => scene.remove(l)); sound('chain'); sound('smash'); E.shake = .6;
  if (kind === 'spike') { await say('Tops', 'It\'s okay, Spike. You\'re free now. Come with us!', 3000); setMood(d, 'happy', 4); await tween(.6, k => { d.add.headPitch = Math.sin(k * Math.PI * 3) * .25; }); }
  else { await tween(.5, k => { d.add.neckPitch = -.6 * Math.sin(k * Math.PI); }); play(d, 'attack', { speed: .6 }); sound('roar', .5); E.shake = 1.2; }
  setMood(d, 'happy', 6); ban(d.name.toUpperCase() + ' JOINED!', kind === 'spike' ? 'Stegosaurus · swats flyers out of the sky' : 'Brontosaurus · pushes over giants', 2400); sound('grow');
  await say('Tops', kind === 'spike' ? 'Spike swats flyers out of the sky! Bring him when they dive at us.' : 'Bo can push over giants! Bring Bo for the big ones.', 4000);
  S.freed.push(kind); setFreed(); joinFighter(kind, true); fx.bits.filter(b => b.meat).forEach(b => scene.remove(b.m)); fx.bits = fx.bits.filter(b => !b.meat); }
// ---------- what stands at each stop in the new regions
const RCONF = {
  quarry: { scar: { kind: 'duel', make: () => [makeIronhide()], line: 'An Ironhide brute! Its armour is thick. Brick cracks armour best!' },
    canyon: { kind: 'duel', make: () => [makeChainTail()], line: 'A Chain-tail! Watch out for that iron ball!' },
    tower: { kind: 'pack', make: () => [0, 1, 2].map(makeArmourRaptor), line: 'Helmet raptors under the crane! Every right answer takes one down!', title: 'Helmet raptors' },
    fort: { kind: 'boss', make: () => [makeIronBoss(), makeArmourRaptor(0), makeArmourRaptor(1)], line: 'IRONHIDE! The boss of the whole quarry!', say: 'Dinos are for DIGGING, little ranger. Get to work… or get crushed!' } },
  dunes: { scar: { kind: 'pack', make: () => [0, 1, 2].map(makeSkyclaw), line: 'Skyclaws! They dive from the sky. Spike can swat them down!', title: 'Skyclaws' },
    canyon: { kind: 'storm', make: () => [makeDuneRaider()], line: 'A sandstorm! I can hardly see… a raider is coming!' },
    tower: { kind: 'pack', make: () => [0, 1, 2, 3].map(makeSkyclaw), line: 'More Skyclaws around the giant skeleton!', title: 'Skyclaw flock' },
    fort: { kind: 'boss', make: () => [makeShriek(), makeSkyclaw(0), makeSkyclaw(1), makeSkyclaw(2)], line: 'QUEEN SHRIEK! She stole the eggs from Word Island!', say: 'SKREEEE! These eggs are MINE now! Fly away, little ranger, or I will carry you off!' } },
  forest: { scar: { kind: 'pack', make: () => [0, 1, 2].map(makeGuardRaptor), line: 'The King\'s raptor guards! Dash is great against packs!', title: 'Raptor guards' },
    canyon: { kind: 'duel', make: () => [makeLongneck()], line: 'A War Long-neck! It\'s a giant. Bo can push it over!' },
    tower: { kind: 'grandpa', make: () => [makeGuard()], line: 'A King\'s Guard! Black armour, gold trim. Brick, smash it!' },
    fort: { kind: 'grumble', make: () => [makeGrumble(), makeGuardRaptor(0), makeGuardRaptor(1)], line: 'GRUMBLE THE TOWER! The biggest dino I have ever seen!', say: 'GRRRUMBLE… must… obey… the King…' } },
};
const regionFoes = {};
function spawnRegion(id) { (regionFoes[id] || []).forEach(d => { scene.remove(d.root); live.delete(d); }); const C = (RCONF[REGION] || {})[id]; if (!C) return; const c = STOPS[id].c; const foes = C.make();
  foes.forEach((d, i) => { const a = i / Math.max(1, foes.length) * Math.PI * 2; const p = i === 0 ? c.clone().add(V(0, 0, -6)) : c.clone().add(V(Math.cos(a) * 9, 0, -6 + Math.sin(a) * 6)); d.root.position.copy(ground(p)); if (d.fly) d.root.position.y += 4; d.root.rotation.y = Math.random() * 6; scene.add(d.root); live.add(d); });
  regionFoes[id] = foes; }
let hinted = {};
function hintStop() { const n = nextStop(); if (!n || hinted[n] || REGION === 'badlands' || REGION === 'palace') return; const d = flat(me.root.position).distanceTo(flat(trigPos(n))); if (d > 90) return; hinted[n] = true;
  const foe = (regionFoes[n] || [])[0]; if (!foe || !foe.type) return; const best = team().find(f => f.beats === foe.type);
  if (best && best !== me) say('Tops', { armour: 'Armour ahead! Swap to ' + best.name + '. Tap "Ride ' + best.name + '" at the top!', sky: 'Flyers ahead! ' + best.name + ' swats them down. Swap to ' + best.name + '!', giant: 'A giant ahead! Swap to ' + best.name + '!', pack: 'A pack ahead! Dash is fastest against packs!' }[foe.type], 4600); }
async function encounter(foes, line) { const foe = foes[0]; setTops('scared'); const mp = me.root.position, d = dirTo(me, foe), r = rightOf(d);
  setShot(mp.clone().addScaledVector(d, -9).addScaledVector(r, 4).add(V(0, 4 + foe.len * .2, 0)), foe.root.position.clone().add(V(0, foe.len * .35, 0)), .6); await wait(.6, true);
  foes.forEach(f => { setMood(f, 'fierce'); f.look = me.B.head.getWorldPosition(V()); face(f, me); });
  alertS.visible = true; alertS.position.copy(foe.B.head.getWorldPosition(V())).add(V(0, 3, 0)); sound('spot'); setMood(me, 'scared', 3); rider.jolt = .6; await tween(.5, k => alertS.scale.setScalar(2.4 * (1 + Math.sin(k * Math.PI) * .4)), true); alertS.visible = false;
  const hp = foe.B.head.getWorldPosition(V()), fd = facing(foe); setShot(hp.clone().addScaledVector(fd, 8 + foe.len * .4).addScaledVector(rightOf(fd), 4).add(V(0, -1, 0)), hp.clone(), .3);
  await tween(.4, k => { foe.add.neckPitch = -.7 * eOut(k); foe.add.headPitch = -.5 * eOut(k); }); play(foe, 'attack', { speed: .5 }); sound('roar', foe.len > 9 ? .55 : foe.len < 5 ? 1.5 : .8); E.shake = 1; await wait(1, true);
  await tween(.3, k => { foe.add.neckPitch = -.7 * (1 - k); foe.add.headPitch = -.5 * (1 - k); }); await say('Tops', line, 3600); setTops('angry'); setMood(me, 'angry'); }
async function packIn(foes) { const R0 = me.len * me.root.scale.x * .5 + 5.5; await Promise.all(foes.map(async (r, i) => { await wait(i * .2); const a = i / foes.length * Math.PI * 2 + 1; const to = ground(me.root.position.clone().add(V(Math.cos(a) * R0, 0, Math.sin(a) * R0))); if (r.fly) to.y += 3; const from = r.root.position.clone(); face(r, to); play(r, 'jump', { speed: 1 }); sound('yelp', r.fly ? 1.9 : 1.6);
  await tween(.9, k => { r.root.position.lerpVectors(from, to, k); r.root.position.y = lerp(from.y, to.y, k) + Math.sin(k * Math.PI) * 4; }); face(r, me); })); }
async function charge(foe) { const stopAt = ground(me.root.position.clone().addScaledVector(dirTo(me, foe), 15 + foe.len * .3)); face(foe, me); foe.speed = 1.1; await glide(foe, stopAt, 1.2, 'run', x => x); foe.speed = 1; }
async function regionStop(id) {
  const C = RCONF[REGION][id], foes = regionFoes[id]; const foe = foes[0];
  if (C.kind === 'grandpa') await grandpaScene();
  await encounter(C.kind === 'pack' ? foes : [foe], C.line);
  if (C.kind === 'pack') { await packIn(foes); ban('PACK!', C.title, 1100); sound('start'); freeShot(); mode = 'fight'; await wait(.8, true); return pack(foes, { title: C.title }); }
  if (C.kind === 'boss' || C.kind === 'grumble') return bossFight(C, foes);
  await charge(foe); ban('FIGHT!', foe.name, 1100); sound('start'); freeShot(); mode = 'fight'; await wait(1, true);
  if (C.kind === 'storm') { const f0 = scene.fog.near, f1 = scene.fog.far; scene.fog.near = 5; scene.fog.far = 55; const ok = await duel(foe, { hp: 3 }); scene.fog.near = f0; scene.fog.far = f1; return ok; }
  return duel(foe, { hp: 3 });
}
async function bossFight(C, foes) { const boss = foes[0], minions = foes.slice(1); minions.forEach(m => m.root.visible = false);
  await say(boss.name, C.say, 4000, 'king'); await charge(boss); ban(boss.name.toUpperCase(), boss.title, 1800); sound('start'); freeShot(); mode = 'fight'; await wait(1.2, true);
  F.hp = 3; F.guard = X.stage() >= 2; F.fi = 0; if (!(await duel(boss, { hp: 2, keep: true, finish: false, title: boss.title }))) return false;
  mode = 'scene'; await say(boss.name, C.kind === 'grumble' ? 'Riders… attack!' : 'Get them!', 2000, 'king'); minions.forEach(m => { m.root.visible = true; m.root.position.copy(ground(boss.root.position.clone().add(V((Math.random() - .5) * 10, 0, (Math.random() - .5) * 10)))); });
  await packIn(minions); freeShot(); mode = 'fight'; if (!(await pack(minions, { keep: true, title: C.kind === 'grumble' ? 'Tower riders' : boss.name + '\'s guards', banner: '' }))) return false;
  mode = 'scene'; setMood(boss, 'fierce', 30); play(boss, 'attack', { speed: .5 }); sound('roar', boss.len > 12 ? .5 : .8); E.shake = 1.2; await say('Tops', C.kind === 'grumble' ? 'He\'s still standing! Two more hits!' : 'Now it\'s really angry! Two more hits!', 2800);
  await charge(boss); ban('FINAL PHASE', '', 1100); sound('start'); freeShot(); mode = 'fight'; await wait(.8, true);
  if (C.kind !== 'grumble') return duel(boss, { hp: 2, keep: true, finish: true, title: boss.title + ' (angry!)' });
  if (!(await duel(boss, { hp: 2, keep: true, finish: false, title: 'Grumble (wobbling!)' }))) return false;
  // the collar twist: Grumble was a prisoner too
  mode = 'scene'; const cp = boss.collar ? boss.collar.getWorldPosition(V()) : boss.B.neck.getWorldPosition(V()); setShot(cp.clone().addScaledVector(dirTo(boss, me), 14).add(V(0, 2, 0)), cp, .5);
  await say('Tops', 'Look at his collar… it\'s glowing! The King is controlling him! Break the collar!', 3800);
  let ok = false; while (!ok) { ok = await X.ask({ title: 'Break the glowing collar' }); if (!ok) say('Tops', 'It\'s still glowing! Try again!', 1800); }
  sound('clang'); sound('smash'); flash(1, '#bfffff'); E.shake = 1; if (boss.collar) { scene.attach(boss.collar); fx.flyPart(boss.collar, V(0, 8, 0).addScaledVector(dirTo(boss, me), 4)); }
  boss.eyes.forEach(e => e.look.children.forEach(c => c.material && c.material.emissive && c.material.emissive.setHex(0x000000))); setMood(boss, 'happy', 30); await wait(1, true);
  await say('Grumble the Tower', 'Huh? Where… am I? Thank you, little ranger. I want to go home too.', 4200); ban('GRUMBLE IS FREE!', 'He was a prisoner too', 2200);
  face(boss, OASIS); boss.base = 'walk'; const from = boss.root.position.clone(); tween(8, k => { boss.root.position.copy(from).addScaledVector(dirTo(from, OASIS), k * 60); ground(boss.root.position); }).then(() => { boss.root.visible = false; }); boss.alive = false; await wait(2, true); return true; }
async function grandpaScene() { const st = STOPS.tower; const g = makeGrandpa(); const sp = st.c.clone().add(V(-14, 0, -2)); g.root.position.copy(ground(sp)); g.root.rotation.y = Math.PI / 2; scene.add(g.root); live.add(g); setMood(g, 'hurt', 30); g.base = 'walk'; g.speed = .4;
  const vd = dirTo(me, sp); setShot(me.root.position.clone().addScaledVector(vd, -6).addScaledVector(rightOf(vd), 8).add(V(0, 7, 0)), sp.clone().add(V(0, 6, 0)), .8); setTops('scared'); await say('Tops', 'GRANDPA BRONTO! They make him pull the King\'s statue!', 3600);
  face(g, me); g.base = 'idle'; await say('Grandpa Bronto', 'Little ones… you came so far. Free the others first. I will wait for you at the Palace.', 4800);
  await say('Tops', 'We\'ll come back for you, Grandpa. I promise!', 3000); face(g, st.statue ? st.statue.position : st.c); g.base = 'walk'; tween(6, k => { g.root.position.x -= .05; ground(g.root.position); }).then(() => { g.root.visible = false; live.delete(g); }); }
async function regionIntro() { mode = 'scene'; cinema(true); const p = me.root.position; setShot(p.clone().add(V(-30, 30, 40)), STOPS.scar.c.clone().add(V(0, 5, 0)), 0); setShot(p.clone().add(V(-12, 10, 16)), STOPS.scar.c.clone().add(V(0, 5, 0)), 4);
  await say('', { quarry: 'Beyond the Iron Pass, the King\'s dinos dig all day in chains…', dunes: 'Past the Salt Pass, the sand turns white and the sky is full of wings…', forest: 'Through the Root Gate, giant trees hide the King\'s cage villages…', palace: 'At the end of the forest stands the King\'s Palace.' }[REGION], 4200, 'narr');
  ban(REGION_NAME[REGION].toUpperCase(), { quarry: 'Part 2', dunes: 'Part 3', forest: 'Part 4', palace: 'The final battle' }[REGION], 2600); sound('start'); await wait(2.4, true); cinema(false); S.seen = S.seen || {}; S.seen[REGION] = true; save(); freeShot(); mode = 'ride'; }
// ---------- the Palace: the Desert King
async function kingFight() {
  const c = STOPS.fort.c, th = STOPS.fort.throne; mode = 'scene'; cinema(true); await wait(.8, true);
  const king2 = makeKingFighter(); const kp = ground(c.clone().add(V(0, 0, -14))); king2.root.position.copy(kp); king2.root.rotation.y = 0; scene.add(king2.root); live.add(king2); king2.team = false;
  const gp = makeGrandpa(); gp.root.position.copy(ground(c.clone().add(V(16, 0, -16)))); gp.root.rotation.y = -1; scene.add(gp.root); live.add(gp); setMood(gp, 'hurt', 99);
  me.root.position.copy(ground(c.clone().add(V(0, 0, 14)))); face(me, kp); team().forEach((d, i) => { if (d !== me) { d.root.position.copy(ground(c.clone().add(V((i % 2 ? -1 : 1) * (8 + i * 3), 0, 20)))); face(d, kp); } });
  setShot(kp.clone().add(V(12, 9, 26)), kp.clone().add(V(0, 8, 0)), 0); cinema(false); setTops('scared');
  await tween(.6, k => { king2.add.neckPitch = -.7 * Math.sin(k * Math.PI); king2.add.headPitch = -.5 * Math.sin(k * Math.PI); }); play(king2, 'attack', { speed: .5 }); sound('roar', .5); E.shake = 1.4;
  await say('The Desert King', 'So, the little ranger came all the way to my Palace. Dinos should WORK for a king, not PLAY!', 5200, 'king');
  await say('Tops', 'He has four tricks. Pick the right dino for each one!', 3400); X.pool = poolFor('all');
  const phases = [{ type: 'armour', title: 'Armour phase', tip: 'He put on his gold war-plates! Brick cracks armour best.' }, { type: 'sky', title: 'Sky phase', tip: 'He called his Skyclaws! Spike swats flyers.' },
    { type: 'pack', title: 'Pack phase', tip: 'His Guard raptors pour in! Dash is fastest against packs.' }, { type: 'giant', title: 'Giant phase', tip: 'He stands up to full height! Bo pushes over giants.' }];
  F.hp = 3; F.fi = 0;
  for (let i = 0; i < phases.length; i++) { const ph = phases[i]; mode = 'scene'; const pick = await chooseFighter('The Desert King · ' + (i + 1) + ' of 4', ph.title, ph.tip); mountNow(pick); F.guard = X.stage() >= 2;
    face(me, king2); setShot(me.root.position.clone().add(V(8, 6, 14)), king2.root.position.clone().add(V(0, 6, 0)), .4); await wait(.6, true);
    if (ph.type === 'sky' || ph.type === 'pack') { const mins = [0, 1, 2].map(k => ph.type === 'sky' ? makeSkyclaw(k) : makeGuardRaptor(k)); mins.forEach(m => { m.root.position.copy(ground(king2.root.position.clone().add(V((Math.random() - .5) * 12, 0, 6)))); scene.add(m.root); live.add(m); });
      play(king2, 'attack', { speed: .6 }); sound('roar', .5); await packIn(mins); freeShot(); mode = 'fight'; if (!(await pack(mins, { keep: true, title: ph.title, banner: '' }))) { king2.root.visible = false; gp.root.visible = false; return false; } }
    else { king2.type = ph.type; if (ph.type === 'giant') await tween(1, k => king2.root.scale.setScalar(1 + .25 * k)); await charge(king2); freeShot(); mode = 'fight'; if (!(await duel(king2, { hp: 2, keep: true, finish: false, title: ph.title }))) { king2.root.visible = false; gp.root.visible = false; return false; } } }
  // the twist: he eats the meat of his beaten Guards and becomes the Titan King
  mode = 'scene'; king2.type = null; setShot(king2.root.position.clone().add(V(16, 8, 20)), king2.root.position.clone().add(V(0, 6, 0)), .5);
  await say('The Desert King', 'You think you have won? My Guards are beaten… but their meat makes ME stronger!', 4400, 'king');
  king2.add.neckPitch = .4; sound('slurp'); if (fx.bits.some(b => b.meat)) await fx.suck(() => mouthAt(king2), 2, () => sound('gulp')); king2.add.neckPitch = 0;
  sound('grow'); await tween(1.4, k => king2.root.scale.setScalar(lerp(king2.root.scale.x, 1.7, k * .2)), true); flash(1, '#ffb040'); E.shake = 1.6; play(king2, 'attack', { speed: .45 }); sound('roar', .4);
  ban('TITAN KING!', 'Round 2 · Hard questions', 2600); await wait(1.4, true); await say('Tops', 'He\'s HUGE! This is it! Every question is a hard one now. Read carefully!', 4200);
  const pick = await chooseFighter('Round 2', 'Who leads the final charge?', 'Pick anyone. Every right answer counts!'); mountNow(pick);
  X.hardMode = true; F.hp = 3; F.guard = X.stage() >= 2; await charge(king2); freeShot(); mode = 'fight'; const won = await duel(king2, { hp: 4, keep: true, finish: false, title: 'TITAN KING (Hard Mode)' }); X.hardMode = false;
  if (!won) { king2.root.visible = false; gp.root.visible = false; return false; }
  // the team-up finisher: everyone charges together
  mode = 'scene'; ban('ALL TOGETHER!', 'Team charge', 1600); sound('roar', 1.2); const kpos = king2.root.position.clone(); setShot(kpos.clone().add(V(28, 14, 30)), kpos.clone().add(V(0, 6, 0)), .5);
  await Promise.all(team().map((d, i) => { face(d, kpos); return glide(d, ground(kpos.clone().addScaledVector(dirTo(kpos, d.root.position), king2.len * .4)), .7 + i * .1, 'run', eIn); }));
  sound('smash'); sound('smash', .7); E.shake = 2; flash(1); slowmo(.15, 1); king2.alive = false; fx.pop(king2, 14, 4); fx.meat(kpos.clone().add(V(0, 6, 0)), 22, 1.8, 2.4); sound('pop'); sound('splat', .8); await wait(1.6, true);
  // Grandpa Bronto is free
  face(gp, me); setMood(gp, 'happy', 30); setShot(gp.root.position.clone().add(V(14, 9, 18)), gp.root.position.clone().add(V(0, 6, 0)), .6); await say('Grandpa Bronto', 'You did it, little ranger. You brought everyone home.', 4200);
  S.freed.push('grandpa'); setFreed(); return true; }
async function ending() { mode = 'scene'; setTops('happy'); await eat(me); cinema(true); await say('', 'And so the long walk home began: every dino, every family, all the way back to Dino Valley…', 5200, 'narr');
  S.palace = { done: true, t: Date.now() }; ST().fort = { done: true, t: Date.now() }; save(); cinema(false); smokeAt(null); setTrack([]);
  await new Promise(res => { const c = h('div', { class: 'start' }, h('div', { class: 'card' }, h('div', { class: 'kick' }, 'The Desert King is beaten!'), h('h1', {}, 'Everyone is home!'), h('p', {}, 'The King\'s crown is yours, Ranger ' + (S.name || '') + '. The desert stays open for rides, and the lesson islands are waiting: fix every home and light all the lanterns!'),
    h('button', { class: 'go', onclick: () => { location.href = '../index.html?go=story'; } }, 'Lesson Islands'), h('button', { class: 'go', style: 'margin-left:8px;background:#cfe8b0', onclick: () => { location.href = '../index.html'; } }, 'Dino Valley'), h('button', { class: 'go', style: 'margin-left:8px;background:#fff6df', onclick: () => { c.remove(); res(); } }, 'Keep riding'))); document.body.append(c); });
  freeShot(); mode = 'ride'; setControls(true); }

// ---------- the prologue at the smashed Trail Gate
async function prologue() {
  mode = 'scene'; cinema(true); me.root.position.copy(ground(GATE.clone().add(V(0, 0, 14)))); me.root.rotation.y = Math.PI; tops.bag.visible = true; tops.root.scale.setScalar(.01);
  const signP = GATE.clone().add(V(-3, .4, -5)); setShot(signP.clone().add(V(-7, 2.4, 6)), signP.clone(), 0); setShot(signP.clone().add(V(-4, 1.6, 3)), signP.clone(), 3);
  await say('', 'Early one morning, Dash and his ranger came home from a ride…', 3800, 'narr');
  await say('', '…and Dino Valley was empty.', 3000, 'narr');
  const walkTo = ground(GATE.clone().add(V(1, 0, -6))); setShot(GATE.clone().add(V(9, 3, -12)), GATE.clone().add(V(0, 2.5, 4)), .5); me.base = 'walk'; me.speed = .9; await glide(me, walkTo, 3.4, 'walk', x => x);
  setMood(me, 'scared', 4); sound('growl', 1.2);
  const f = facing(me); setShot(me.root.position.clone().addScaledVector(f, 4.5).addScaledVector(rightOf(f), -5).add(V(0, 2.6, 0)), tops.bag.getWorldPosition(V()).add(V(0, .6, 0)), .5); await wait(.8, true);
  sound('pop', 1.4); await tween(.4, k => tops.root.scale.setScalar(Math.max(.01, eOut(k))), true); setMood(tops, 'scared');
  await say('Tops', 'Dash! You\'re back! Big dinos came in the night. They had flags with crowns!', 4200);
  await say('Tops', 'They took EVERYONE. Even Grandpa Bronto. I hid in the barn…', 4000); setMood(tops, 'hurt', 2);
  setShot(walkTo.clone().add(V(5, 5, -7)), walkTo.clone().add(V(-6, 0, -60)), 1); await say('Tops', 'Look! Their tracks go into the desert.', 3000);
  setShot(me.root.position.clone().addScaledVector(f, 7).addScaledVector(rightOf(f), 4).add(V(0, 2.6, 0)), me.root.position.clone().add(V(0, 2.8, 0)), .5); setMood(me, 'angry'); setMood(tops, 'angry');
  await tween(.35, k => { me.add.neckPitch = -.5 * Math.sin(k * Math.PI / 2); }); play(me, 'attack', { speed: .7 }); sound('roar', 1.35); rider.jolt = .8; E.shake = .4; await wait(1, true); me.add.neckPitch = 0;
  await say('Tops', 'Let\'s go get them back!', 2200); cinema(false);
  ban('THE DESERT KING', 'Part 1 · The Red Badlands', 2600); sound('start'); await wait(2.6, true);
  S.prologue = true; save();
}

// ---------- the map
function mapStops() { const out = [{ id: 'oasis', name: 'Oasis', state: 'home' }]; ORDER.forEach(id => out.push({ id: id === 'scar' ? 'scar' : id, name: STOPS[id].name, state: ST()[id] ? 'done' : (id === nextStop() && OPEN.includes(id)) ? 'next' : 'locked' })); return out; }
function showMap(first) { const was = controls; setControls(false); return new Promise(res => openMap(S, mapStops(), { region: REGION, title: first ? 'Ride to the smoke!' : REGION_NAME[REGION], onRide: () => { setControls(true); res(); }, onClose: first ? null : () => { setControls(was); res(); } })); }

// ---------- grown-ups: hold the button
function grownUps() { const p = h('div', { class: 'panel' }, h('div', { class: 'card' }, h('div', { class: 'kick' }, 'Grown-ups'), h('h1', {}, 'The Desert King'),
  h('p', {}, `Saved as ${S.name || '—'} · region: ${REGION_NAME[REGION]} · regions open: ${['badlands', ...(S.regions || [])].length} of 5 · freed: ${S.freed.length}. Each region asks its own subject: Badlands reading, Quarry science, Dune Sea words and grammar, Forest maths, Palace everything (hard). Spare leaves from Glow Lagoon: ${Math.min(3, lanternCount())} a stop.`),
  h('button', { class: 'go', onclick: () => { S.regions = ['quarry', 'dunes', 'forest', 'palace']; save(); alert('Every region is open now. Use the Map to travel.'); } }, 'Open every region'),
  h('button', { class: 'go', onclick: () => { if (confirm('Start the desert over for ' + (S.name || 'this player') + '?')) { startOver(); location.reload(); } } }, 'Start over'),
  h('button', { class: 'go', onclick: () => p.remove() }, 'Close'))); document.body.append(p); }

// ---------- title
async function title() {
  const m = OASIS.clone().add(V(0, 0, -4)); me.root.position.copy(ground(m)); me.root.rotation.y = Math.PI * .8; mode = 'title';
  const inpEl = h('input', { value: S.name || valleyName() || '', placeholder: 'Your name', maxlength: '20' });
  let holdT = 0; const gu = h('button', { class: 'grown', onpointerdown: () => { holdT = setTimeout(grownUps, 1200); }, onpointerup: () => clearTimeout(holdT), onpointerleave: () => clearTimeout(holdT) }, 'Grown-ups (hold)');
  const el = h('div', { class: 'title' }, h('h1', {}, h('small', {}, 'Dino Valley'), 'The Desert King'), h('div', { class: 'row' }, inpEl, h('button', { class: 'go', onclick: () => go() }, S.prologue ? 'Continue' : 'Start')), gu);
  document.body.append(el); inpEl.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go(); });
  let done; const p = new Promise(r => done = r);
  async function go() { const n = inpEl.value.trim(); if (!n) { inpEl.focus(); return; } sound('start'); el.remove(); await sync(n); S.name = n; save(); done(); }
  if (AUTO) setTimeout(() => { if (!inpEl.value) inpEl.value = 'Test'; go(); }, 300);
  else if (Q.has('r') && S.name) setTimeout(() => go(), 50); // travelling between regions: no title screen
  return p;
}

// ---------- loop
let last = performance.now();
function tick(now) {
  requestAnimationFrame(tick); const rdt = Math.min(.05, (now - last) / 1000); last = now; const dt = stepTime(rdt);
  if (me) {
    if (mode === 'title') { const a = E.T * .12, m = me.root.position; CAM.shot = { p: m.clone().add(V(Math.sin(a) * 13, 4.5, Math.cos(a) * 13)), l: m.clone().add(V(0, 2.8, 0)), g: .01 }; }
    if (mode === 'ride' && controls) ride(dt);
    if (mode === 'ride') follow(dt);
    if (horn && horn.onTower) { horn.root.position.copy(STOPS.tower.top); }
    if (scar && scar.patrol) patrol(scar, dt);
    updateFight(dt); flap(E.T);
    const cp = cam.position;
    live.forEach(d => { if (!d.root.visible || d.alive === false) return; if (d !== me && d !== tops && d !== king && !d.team && d.root.position.distanceTo(cp) > 140) return; updateDino(d, dt); tickWaits(d); });
    if (!me.lookFixed && !F.on) me.look = null;
    tops.look = mode === 'fight' ? (F.foe && F.foe.alive !== false ? F.foe.B.head.getWorldPosition(V()) : null) : null;
    if (rider.mode === 'ride') rider.root.scale.setScalar(1 / me.root.scale.x);
    updateRider(rider, dt, { stride: me.stride || 0, speed: mode === 'ride' ? spd / 10 : 0 });
    updateWorld(dt, E.T, F.on ? (F.pack ? me.root.position : F.c) : me.root.position);
  }
  fx.update(dt); updCam(rdt); R.render(scene, cam);
}

(async () => {
  await loadModels(); await loadRider(); build(); requestAnimationFrame(tick); setFreed();
  if (Q.has('pose')) { window.__lab = { me, tops, rider, king, scene, V, R, cam, setShot, setMood, fx, makeRaptor, makeScar, makeBaby, STOPS, play }; mode = 'scene'; return; }
  await title(); setupStops(); setGrowBar(); setFreed();
  if (!S.prologue) await prologue(); else { me.root.position.copy(ground(OASIS.clone().add(V(-4, 0, -6)))); me.root.rotation.y = Math.PI; }
  S.region = REGION; save(false); ORDER.forEach(id => { if (!ST()[id]) spawnFor(id); }); if (S.dinos.brick) brickJoins(false); if (S.dinos.spike) joinFighter('spike', false); if (S.dinos.bo) joinFighter('bo', false);
  const n = nextStop(); lead();
  camYaw = me.root.rotation.y + Math.PI; freeShot(); mode = 'ride';
  if (REGION !== 'badlands' && !(S.seen || {})[REGION]) await regionIntro(); if (!AUTO) await showMap(!ST().scar && REGION === 'badlands'); setControls(true); if (!AUTO) hint.classList.remove('hidden');
  say('Tops', n === 'scar' ? 'See the smoke? Something is out there. Follow the tracks!' : n === 'canyon' ? 'More smoke, that way. Raptor Canyon!' : 'Where to next, Dash?', 4200);
  window.__state = () => ({ slow: E.slow, nt: E.nt, pos: me.root.position.toArray().map(v => +v.toFixed(1)), hornAlive: horn && horn.alive, mode, region: REGION, stops: ST(), regions: S.regions, team: team().map(d => d.name), st: dash().st, g: dash().g, freed: S.freed.length, q: !document.querySelector('.qp.hide') });
})();
addEventListener('unhandledrejection', e => console.error('REJ', e.reason && e.reason.stack));
