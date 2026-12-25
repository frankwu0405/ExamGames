// The open ride area of one layer of the King's half-circle. Layer 1, the Red Badlands, is built here:
// a curved band between two walls. Ride Dash anywhere in it. Stray guards wander, spot you and come to you;
// each one is a short fight (2 questions, 3 on hard). Beat 5 and Rattlejaw's drawbridge comes down.
// Cages hold valley dinos (one question breaks the lock). The oasis by the entrance is the rest spot and the way home.
// Riding lifts the map's fog where you go, and where you are is saved.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeDino, updateDino, tickWaits, play, setMood, addArmour, addPaint, addScar, addSpikes } from './engine/dino.js';
import { updateRider } from './engine/rider.js';
import { FX } from './engine/fx.js';
import { sound } from './engine/sound.js';
import { V, lerp, clamp, ease, eOut, wrapA, angLerp, h, Q, S, newWorld, tween, wait, setShot, camP, camL, portraitK, ui, say, ban, flash, setLook, card, fade } from './engine/core.js';
import { ask as askBox } from './qbox.js';
import { makeDash } from './fight.js';
import { LAYERS, polar, angleOf, at, reveal, ensureLayer, layerState, FREED_TOTAL } from './world.js';

const AUTO = Q.has('auto');
const rand = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
const flat = v => V(v.x, 0, v.z);
const yawOf = v => Math.atan2(v.x, v.z);
const facing = d => V(Math.sin(d.root.rotation.y), 0, Math.cos(d.root.rotation.y));
const rightOf = d => V(-d.z, 0, d.x);
const P = (a, r) => { const p = polar(a, r); return V(p.x, 0, p.z); };

// ---------------- ground: gentle dunes
function groundY(x, z) { return Math.sin(x * .045) * Math.cos(z * .05) * 1.1 + Math.sin((x + z) * .021) * .8 + Math.sin(x * .13 + z * .07) * .25; }
const ground = p => (p.y = groundY(p.x, p.z), p);

// ---------------- the layer's things
let L, sv, opts, world, fx, me, rider, tops, rj, guards = [], strays = [], cages = [], puffs = [], runners = [];
let fortC, fortU, gateP, oasisP, bridge, arrow, alertTpl, mode = 'idle', controls = false, spd = 0, camYaw = 0, T0 = 0;
let saveT = 0, dirty = false, nagT = 0, spawnT = 0, calmT = 0, spawned = 0, busy = false, oasisOn = false, leaving = false, myHp = 3, foe = null;

// ---------------- HUD: progress, a map button, the stick, the fight tags, the oasis panel
const knob = h('i'), stick = h('div', { class: 'stick hidden' }, knob), hint = h('div', { class: 'hint hidden' }, 'Drag here to ride');
const hudName = h('b'), hudFree = h('small');
const prog = h('div', { class: 'lprog' }, hudName, h('small', {}, 'Guards beaten'), h('div', { class: 'pips' }), hudFree);
const hud = h('div', { class: 'lhud hidden' }, prog, h('button', { class: 'lmap', onclick: () => leave() }, '🗺️ Map'));
const meTag = h('div', { class: 'tag me hidden' }, h('small', {}, 'Your dino'), h('b', {}, 'Dash'), h('div', { class: 'pips' }, h('i'), h('i'), h('i')));
const foeName = h('b'), foeTag = h('div', { class: 'tag foe hidden' }, h('small', {}, "The King's guard"), foeName, h('div', { class: 'pips' }));
const oasisBox = h('div', { class: 'loasis hidden' }, h('b', {}, 'The oasis'), h('p', {}, 'Dash drinks and rests. Your ride is saved here.'),
  h('div', {}, h('button', { class: 'go ghost', onclick: () => oasisBox.classList.add('hidden') }, 'Keep riding'), h('button', { class: 'go', onclick: () => rideHome() }, '🏝️ Ride home')));
ui.append(stick, hint, hud, meTag, foeTag, oasisBox);
const setPips = (tag, n, of) => { const p = tag.querySelector('.pips'); if (of != null && p.children.length !== of) { p.innerHTML = ''; for (let i = 0; i < of; i++) p.append(h('i')); } p.querySelectorAll('i').forEach((q, i) => q.classList.toggle('off', i >= n)); };

// ---------------- input: the same stick as the fight (touch or mouse), WASD / arrows, drag elsewhere to turn the camera
const inp = { x: 0, y: 0, keys: {}, stickId: null, dragId: null, dragX: 0, dragging: 0 };
addEventListener('keydown', e => inp.keys[e.key.toLowerCase()] = 1); addEventListener('keyup', e => inp.keys[e.key.toLowerCase()] = 0);
addEventListener('pointerdown', e => { if (!controls || e.target.closest('button, .qp, input, .loasis')) return; const r = stick.getBoundingClientRect();
  if (e.clientX < innerWidth * .45 && e.clientY > innerHeight * .35) { inp.stickId = e.pointerId; stick.style.left = (e.clientX - r.width / 2) + 'px'; stick.style.top = (e.clientY - r.height / 2) + 'px'; stick.classList.add('on'); hint.classList.add('hidden'); moveStick(e); }
  else { inp.dragId = e.pointerId; inp.dragX = e.clientX; } });
function moveStick(e) { const r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R0 = r.width * .42; let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy); if (l > R0) { dx *= R0 / l; dy *= R0 / l; }
  knob.style.transform = `translate(${dx}px, ${dy}px)`; inp.x = dx / R0; inp.y = -dy / R0; }
addEventListener('pointermove', e => { if (e.pointerId === inp.stickId) moveStick(e); else if (e.pointerId === inp.dragId) { camYaw -= (e.clientX - inp.dragX) * .006; inp.dragX = e.clientX; inp.dragging = .8; } });
const up = e => { if (e.pointerId === inp.stickId) { inp.stickId = null; inp.x = inp.y = 0; knob.style.transform = ''; stick.classList.remove('on'); stick.style.left = stick.style.top = ''; } if (e.pointerId === inp.dragId) inp.dragId = null; };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
const setControls = on => { controls = on; stick.classList.toggle('hidden', !on); if (!on) { inp.x = inp.y = 0; inp.stickId = null; knob.style.transform = ''; stick.classList.remove('on'); stick.style.left = stick.style.top = ''; } };

// ---------------- building the world
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .92, flatShading: true, ...o });
function bannerTex() { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#8e2418'; c.fillRect(0, 0, 128, 256); c.fillStyle = '#e2b23c';
  c.beginPath(); c.moveTo(24, 120); c.lineTo(24, 70); c.lineTo(44, 96); c.lineTo(64, 56); c.lineTo(84, 96); c.lineTo(104, 70); c.lineTo(104, 120); c.closePath(); c.fill(); c.fillRect(24, 126, 80, 12);
  c.fillStyle = '#2b1d12'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 22, 256); c.lineTo(i * 22 + 11, 226 - (i % 2) * 14); c.lineTo(i * 22 + 22, 256); c.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
function flag(x, z, y0, tex, hgt = 9) { const g = new THREE.Group(); g.position.set(x, y0, z); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, hgt, 6), std(0x5a3a20)); pole.position.y = hgt / 2; g.add(pole);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.2), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: .9 })); fl.position.set(1.4, hgt - 2.8, 0); g.add(fl); world.userData.flags.push(g); world.add(g); return g; }

function buildGround() {
  const g = new THREE.PlaneGeometry(820, 450, 205, 112); g.rotateX(-Math.PI / 2); g.translate(0, 0, -180);
  const p = g.attributes.position, col = [], c = new THREE.Color(), band = new THREE.Color(L.ground), band2 = new THREE.Color(L.ground).offsetHSL(.01, .05, .08), flats = new THREE.Color(0xe8c189);
  const inner = new THREE.Color((LAYERS[L.n] || L).ground).multiplyScalar(.85);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), y = groundY(x, z); p.setY(i, y);
    if (r > L.r1 + 2 || z > 0) c.copy(flats); else if (r < L.r0 - 2) c.copy(inner); else c.copy(band).lerp(band2, clamp(.5 + Math.sin(x * .09) * Math.cos(z * .07) * .5, 0, 1));
    c.offsetHSL(0, 0, (y + 2) * .012); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; world.add(m);
}
const unindex = gs => gs.map(q => q.index ? q.toNonIndexed() : q);
// a wall along an arc (from a0 to a1 degrees at radius r), with towers; gaps: [[a, halfWidthDeg]]
function wallArc(r, a0, a1, gaps = [], hgt = 13) {
  const stone = [], roof = [], seg = 7, n = Math.ceil(Math.abs(a1 - a0) * Math.PI / 180 * r / seg);
  for (let i = 0; i < n; i++) { const a = lerp(a0, a1, (i + .5) / n); if (gaps.some(([g, w]) => Math.abs(a - g) < w)) continue; const p = P(a, r), yaw = Math.atan2(p.x, p.z) + Math.PI / 2;
    const b = new THREE.BoxGeometry(seg + .4, hgt, 4); b.rotateY(yaw); b.translate(p.x, groundY(p.x, p.z) + hgt / 2 - 1, p.z); stone.push(b);
    if (i % 2) { const t = new THREE.BoxGeometry(2.2, 2, 4.4); t.rotateY(yaw); t.translate(p.x, groundY(p.x, p.z) + hgt, p.z); stone.push(t); } }
  const step = Math.max(6, Math.round(1100 / r)); for (let a = a0; a <= a1 + .01; a += step) { if (gaps.some(([g, w]) => Math.abs(a - g) < w + 1.5)) continue; const p = P(a, r), y = groundY(p.x, p.z);
    const t = new THREE.CylinderGeometry(4.2, 4.8, hgt + 7, 8); t.translate(p.x, y + (hgt + 7) / 2 - 1, p.z); stone.push(t);
    const c = new THREE.ConeGeometry(5.2, 6, 8); c.translate(p.x, y + hgt + 9, p.z); roof.push(c); }
  const w = new THREE.Mesh(mergeGeometries(unindex(stone)), std(0xa86a48)); w.castShadow = w.receiveShadow = true; world.add(w);
  if (roof.length) world.add(new THREE.Mesh(mergeGeometries(unindex(roof)), std(0x8e2418)));
}
// a straight wall from p0 to p1 (the east end of the band)
function wallLine(p0, p1, hgt = 13) { const d = p1.clone().sub(p0), l = d.length(), m = p0.clone().add(p1).multiplyScalar(.5);
  const b = new THREE.Mesh(new THREE.BoxGeometry(4, hgt, l), std(0xa86a48)); b.position.set(m.x, groundY(m.x, m.z) + hgt / 2 - 1, m.z); b.rotation.y = yawOf(d); b.castShadow = true; world.add(b); }

function buildWalls() {
  wallArc(L.r1, 0, 180);
  wallArc(L.r0, 0, 180, [[L.fort, 2.4]], 15);
  wallLine(P(0, L.r0), P(0, L.r1));
  // the inner gate to the next layer (behind the fort), shut until the boss falls
  const gp = P(L.fort, L.r0), door = new THREE.Mesh(new THREE.BoxGeometry(22, 14, 1.6), std(0x4a2c16)); door.position.set(gp.x, groundY(gp.x, gp.z) + 6, gp.z); door.rotation.y = Math.atan2(gp.x, gp.z) + Math.PI / 2; world.add(door);
  // far off, over the walls: the King's palace at the middle, and the next layers' cliffs
  const pal = new THREE.Group(), rock = std(0x7a4a32), gold = std(0xe2b23c, { metalness: .5, roughness: .4 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(34, 52, 70, 9), rock); base.position.y = 35; pal.add(base);
  [[0, 0, 26, 40], [-18, 10, 9, 30], [18, 10, 9, 30], [0, -18, 10, 34]].forEach(([x, z, r, hh]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(r * .8, r, hh, 8), std(0x9a6a48)); t.position.set(x, 70 + hh / 2, z); pal.add(t);
    const c = new THREE.Mesh(new THREE.ConeGeometry(r * 1.05, r * 1.4, 8), gold); c.position.set(x, 70 + hh + r * .7, z); pal.add(c); });
  pal.position.set(0, 0, -10); world.add(pal);
  for (let i = 0; i < 14; i++) { const a = 6 + i * 12.5, r = lerp(150, 235, rand()), hh = 20 + rand() * 30, w = 10 + rand() * 14; const p = P(a, r);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(w * .8, w, hh, 7), i % 2 ? std(0x8a7f78) : std(0x9c6a4a)); m.position.set(p.x, hh / 2 - 2, p.z); world.add(m); }
  // big mesas out past the outer wall, so the view over the wall isn't empty
  for (let i = 0; i < 12; i++) { const a = -8 + i * 17 + rand() * 6, r = 400 + rand() * 60, hh = 30 + rand() * 40, w = 18 + rand() * 22; const p = P(a, r);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(w * .82, w, hh, 7), i % 2 ? std(0xb86a3c) : std(0x8c4a2c)); m.position.set(p.x, hh / 2 - 2, p.z); world.add(m); }
}

// Rattlejaw's fort: a walled yard in front of the inner gate, drawbridge facing out, banners, two guards at the door, the boss pacing inside
function buildFort() {
  fortC = ground(P(L.fort, L.r0 + 26)); fortU = P(L.fort, 1); const H = 16, S2 = 22, yaw = yawOf(fortU), wallM = std(0x8a5236), tex = bannerTex();
  const g = new THREE.Group(); g.position.copy(fortC); g.rotation.y = yaw; world.add(g);
  const box = (w, hh, d, x, z, m = wallM) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); b.position.set(x, hh / 2 - 1, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  box(S2 * 2, H, 3, 0, -S2); box(3, H, S2 * 2, -S2, 0); box(3, H, S2 * 2, S2, 0); box(S2 - 6, H, 3, -(S2 + 6) / 2, S2); box(S2 - 6, H, 3, (S2 + 6) / 2, S2);
  box(16, 5, 3, 0, S2).position.y = H - 2.5; // over the door
  [[-S2, -S2], [S2, -S2], [-S2, S2], [S2, S2]].forEach(([x, z]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(5, 5.6, H + 9, 8), wallM); t.position.set(x, (H + 9) / 2 - 1, z); t.castShadow = true; g.add(t);
    const c = new THREE.Mesh(new THREE.ConeGeometry(6.2, 7, 8), std(0x8e2418)); c.position.set(x, H + 11, z); g.add(c); });
  // spikes along the front, skulls over the door
  const spikeM = std(0x5a3a20); for (let i = -6; i <= 6; i++) { if (Math.abs(i) < 2) continue; const s = new THREE.Mesh(new THREE.ConeGeometry(.5, 4, 5), spikeM); s.position.set(i * 3, 1, S2 + 5); s.rotation.x = .6; g.add(s); }
  [-4, 4].forEach(x => { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 0), std(0xf2e6cc)); s.position.set(x, H + 1.4, S2 + 1.2); s.scale.set(1, .8, 1.3); g.add(s); });
  // the drawbridge: hinged at the bottom of the door, up = shut
  bridge = new THREE.Group(); bridge.position.set(0, -.6, S2 + 1.8); g.add(bridge);
  const plank = new THREE.Mesh(new THREE.BoxGeometry(10, 12, 1.2), std(0x6b4426)); plank.position.y = 6; plank.castShadow = true; bridge.add(plank);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(10.2, .5, 1.4), std(0x3a3a3e, { metalness: .6, roughness: .5 })); b.position.y = 1.5 + i * 3; bridge.add(b); }
  bridge.rotation.x = layerState(sv, L).fortOpen ? Math.PI / 2 : 0;
  g.updateMatrixWorld(true); gateP = ground(g.localToWorld(V(0, 0, S2 + 10)));
  [[-S2, S2], [S2, S2]].forEach(([x, z]) => { const p = g.localToWorld(V(x, 0, z)); flag(p.x, p.z, H + 4, tex, 10); });
  // Rattlejaw: big, armoured, scarred, pacing in his yard
  rj = makeDino('trex', { len: 14, tint: 0x9a3a22, eyes: { f: .5, u: .78, r: .15, iris: 0xffb020, glow: true, slit: true, lid: 0x3a1c12, brow: 0x2a120a, fwd: .25, white: 0xf0d8a8, sink: .55, flat: .55 } });
  rj.slit = true; addArmour(rj, [.66, .55, .44]); addSpikes(rj, 0xf2e6cc, 9, 1.4); addScar(rj, -1); setMood(rj, 'fierce'); rj.name = L.boss;
  rj.yard = [V(-10, 0, -10), V(10, 0, -10), V(10, 0, 6), V(-10, 0, 6)].map(q => ground(g.localToWorld(q))); rj.wi = 0;
  rj.root.position.copy(rj.yard[0]); world.add(rj.root);
  // two guards by the door
  [-1, 1].forEach(sd => { const d = makeDino('raptor', { len: 6.4, colors: { Brown: 0x9a4a2a, LightBrown: 0xe0b070, Black: 0x2a1a10 }, eyes: { f: .42, u: .7, r: .2, iris: 0xff3a1e, glow: true, slit: true, lid: 0x5a2010, brow: 0x3a120a, fwd: .4, sink: .4 } });
    d.slit = true; addArmour(d, [.6]); setMood(d, 'fierce'); d.root.position.copy(ground(g.localToWorld(V(sd * 9, 0, S2 + 7)))); d.root.rotation.y = yaw + sd * .35; world.add(d.root); guards.push(d); });
}

// the oasis by the entrance: a pool, palms, a tent
function buildOasis() {
  oasisP = ground(P(L.oasis, lerp(L.r0, L.r1, .55)));
  const pool = new THREE.Mesh(new THREE.CircleGeometry(9, 28), new THREE.MeshStandardMaterial({ color: 0x3fa7c8, roughness: .15, metalness: .1 })); pool.rotation.x = -Math.PI / 2; pool.position.copy(oasisP).add(V(0, .45, 0)); world.add(pool);
  const rimM = new THREE.Mesh(new THREE.RingGeometry(9, 11.5, 28), std(0x6aa84a)); rimM.rotation.x = -Math.PI / 2; rimM.position.copy(oasisP).add(V(0, .4, 0)); world.add(rimM);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3, x = oasisP.x + Math.cos(a) * 13, z = oasisP.z + Math.sin(a) * 13, hh = 8 + rand() * 4, palm = new THREE.Group(); palm.position.set(x, groundY(x, z), z);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.35, .55, hh, 6), std(0x8a6a3a)); t.position.y = hh / 2; t.rotation.z = (rand() - .5) * .25; palm.add(t);
    for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.ConeGeometry(.9, 6, 4), std(0x4f8f36)); l.position.set(Math.cos(k) * 2.4, hh, Math.sin(k) * 2.4); l.rotation.set(Math.sin(k) * 1.6, 0, -Math.cos(k) * 1.6); palm.add(l); }
    palm.traverse(o => { if (o.isMesh) o.castShadow = true; }); world.add(palm); }
  const tent = new THREE.Mesh(new THREE.ConeGeometry(5, 6, 4), std(0xe9d9b0)); tent.position.copy(oasisP).add(V(16, 3, 8)); tent.rotation.y = .6; world.add(tent);
}

// cages: valley dinos the King's guards caught, two to a cage. One right answer breaks the lock.
const CAGED = { c1a: [['stego', 'Stego'], ['anky', 'Anky']], c1b: [['pachy', 'Pachy'], ['para', 'Para']],
  c2a: [['diplo', 'Diplo'], ['iguano', 'Iguano']], c2b: [['dilo', 'Dilo'], ['maia', 'Maia']], c3a: [['galli', 'Galli'], ['ptera', 'Ptera']], c3b: [['mosa', 'Mosa'], ['raptor', 'Raptor']],
  c4a: [['rex', 'Rex'], ['tri2', 'Trike']], c4b: [['bronto2', 'Little Bronto'], ['stego2', 'Stego Jr']] };
function buildCages() {
  const iron = std(0x3a3a3e, { metalness: .6, roughness: .5 }), wood = std(0x6b4426), st = layerState(sv, L);
  L.cages.forEach(cg => { const q = at(L, cg.a, cg.r), p = ground(V(q.x, 0, q.z)), g = new THREE.Group(); g.position.copy(p); g.rotation.y = rand() * 6; world.add(g);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(9, .5, 6), wood); bed.position.y = .3; g.add(bed); const top = new THREE.Mesh(new THREE.BoxGeometry(9, .3, 6), iron); top.position.y = 5; g.add(top);
    for (let i = 0; i < 10; i++) [-2.9, 2.9].forEach(z => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 4.6, 5), iron); b.position.set(-4.4 + i * .98, 2.6, z); g.add(b); });
    const bars = x => { const grp = new THREE.Group(); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 4.6, 5), iron); b.position.set(0, 2.6, -2.9 + i * 1.16); grp.add(b); } grp.position.x = x; g.add(grp); return grp; };
    const door = bars(4.4); bars(-4.4);
    const lock = new THREE.Mesh(new THREE.BoxGeometry(.6, .8, .4), std(0xe2b23c, { metalness: .6 })); lock.position.set(4.6, 2.4, 0); g.add(lock);
    const open = st.cages.includes(cg.id), who = CAGED[cg.id] || [['dino', 'a dino']];
    const kids = open ? [] : who.map(([, nm], i) => { const d = makeDino(i ? 'raptor' : 'tri', i ? { len: 3, colors: { Brown: 0x5a8fd0, LightBrown: 0xe9e2b0, Black: 0x24170f } } : { len: 3.4, colors: { Brown: 0xd08a3a, LightBrown: 0xf3e2a0, Purple: 0x9a5aa0 } });
      d.name = nm; setMood(d, 'scared'); d.root.position.set(i ? 1.8 : -1.6, .55, i ? -.8 : .9); d.root.rotation.y = i ? -1.2 : 2; g.add(d.root); return d; });
    if (open) { door.rotation.y = -1.9; lock.visible = false; }
    cages.push({ ...cg, p, g, door, lock, kids, open, who, cool: 0 }); });
}

// stones, cacti, bones, rock spires, a raider camp: things to ride past and steer by
function buildDecor() {
  const rockA = std(0xb86a3c), rockB = std(0x8c4a2c), cact = std(0x5f8f3a), bone = std(0xf2e6cc);
  const clear = (x, z) => Math.hypot(x - fortC.x, z - fortC.z) > 42 && Math.hypot(x - oasisP.x, z - oasisP.z) > 24 && cages.every(c => Math.hypot(x - c.p.x, z - c.p.z) > 14);
  for (let i = 0; i < 110; i++) { const a = 3 + rand() * 176, r = lerp(L.r0 + 7, L.r1 - 7, rand()); const p = P(a, r); if (!clear(p.x, p.z)) continue; const k = rand();
    if (k < .45) { const s = .8 + rand() * 2.6, m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rand() < .5 ? rockA : rockB); m.position.set(p.x, groundY(p.x, p.z) + s * .25, p.z); m.rotation.set(rand(), rand() * 6, rand()); m.scale.y = .6 + rand() * .5; m.castShadow = true; world.add(m); }
    else if (k < .75) { const H = 3 + rand() * 4, g = new THREE.Group(); g.position.set(p.x, groundY(p.x, p.z), p.z); const t = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, H, 7), cact); t.position.y = H / 2; g.add(t);
      if (rand() < .7) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, 2.2, 6), cact); arm.position.set(.8, H * .6, 0); g.add(arm); }
      g.traverse(o => { if (o.isMesh) o.castShadow = true; }); world.add(g); }
    else { const g = new THREE.Group(); g.position.set(p.x, groundY(p.x, p.z), p.z); g.rotation.y = rand() * 6; const sc = 1 + rand();
      for (let j = 0; j < 6; j++) { const rib = new THREE.Mesh(new THREE.TorusGeometry((1.3 - Math.abs(j - 2.5) * .15) * sc, .12 * sc, 5, 12, Math.PI), bone); rib.position.set((j * .7 - 1.8) * sc, 0, 0); rib.rotation.y = Math.PI / 2; g.add(rib); }
      world.add(g); } }
  for (let i = 0; i < 9; i++) { const a = 12 + i * 19 + rand() * 6, r = lerp(L.r0 + 18, L.r1 - 18, rand()); const p = P(a, r); if (!clear(p.x, p.z)) continue; const hh = 16 + rand() * 18;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(3 + rand() * 2, 6 + rand() * 3, hh, 7), i % 2 ? rockA : rockB); m.position.set(p.x, groundY(p.x, p.z) + hh / 2 - 1, p.z); m.castShadow = true; world.add(m); world.userData.solid.push({ p: V(p.x, 0, p.z), r: 8 }); }
  const camp = cages[0]; if (camp) for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(4, 5, 5), std(i % 2 ? 0x8e2418 : 0xc9a46a)); t.position.copy(camp.p).add(V(Math.cos(i * 2.1) * 13, 2.5, Math.sin(i * 2.1) * 13)); world.add(t); }
}

// the guide arrow: floats ahead of Dash and points at the nearest guard (or at the fort once the 5 are beaten)
function makeArrow() { const sh = new THREE.Shape(); sh.moveTo(0, 1.6); sh.lineTo(1.2, 0); sh.lineTo(.45, 0); sh.lineTo(.45, -1.4); sh.lineTo(-.45, -1.4); sh.lineTo(-.45, 0); sh.lineTo(-1.2, 0); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: .35, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffd34a, depthTest: false, transparent: true, opacity: .92 })); m.renderOrder = 8; world.add(m); return m; }
function makeAlertTex() { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#ffd34a'; c.strokeStyle = '#2b1d12'; c.lineWidth = 10; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#c0281e'; c.font = 'bold 90px Arial Black, Arial'; c.textAlign = 'center'; c.fillText('!', 64, 96); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
// dust puffs behind running dinos
let puffTex = null;
function puff(p, s = 2) {
  if (!puffTex) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); const gr = c.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(235,205,160,.9)'); gr.addColorStop(1, 'rgba(235,205,160,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); puffTex = new THREE.CanvasTexture(cv); }
  let q = puffs.find(x => x.life <= 0); if (!q) { if (puffs.length > 80) return; q = { s: new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false })), life: 0 }; puffs.push(q); world.add(q.s); }
  q.life = 1; q.size = s; q.s.visible = true; q.s.position.copy(p).add(V((Math.random() - .5) * 1.5, .8, (Math.random() - .5) * 1.5)); }

// ---------------- strays: the King's guards out on the sand
const KINDS = [
  { name: 'Sand raptor', make: () => { const d = makeDino('raptor', { len: 5.8, colors: { Brown: 0xc98a4a, LightBrown: 0xf0d8a0, Black: 0x3a2412 }, eyes: { f: .42, u: .7, r: .2, iris: 0xff3a1e, glow: true, slit: true, lid: 0x6a3a1a, brow: 0x4a2010, fwd: .4, sink: .4 } }); d.slit = true; return d; } },
  { name: 'Raider', make: () => { const d = makeDino('trex', { len: 7.6, tint: 0xd27a52, eyes: { f: .5, u: .78, r: .15, iris: 0xff3a1e, glow: true, slit: true, lid: 0x3a1c12, brow: 0x2a120a, fwd: .25, white: 0xf0d8a8, sink: .55, flat: .55 } }); d.slit = true; addPaint(d, 0xe8dcc8); return d; } },
];
function inBand(a, f) { return P(clamp(a, 4, 176), lerp(L.r0, L.r1, clamp(f, .12, .88))); }
function spawnStray(near, charging) {
  const k = KINDS[spawned++ % KINDS.length], d = k.make(); d.kindName = k.name; setMood(d, 'calm');
  const mp = me.root.position, ma = angleOf(mp.x, mp.z); let p;
  for (let t = 0; t < 20; t++) { const da = (rand() < .5 ? -1 : 1) * lerp(near ? 7 : 12, near ? 12 : 26, rand()); p = inBand(ma + da, rand()); if (p.distanceTo(flat(mp)) > (near ? 45 : 70) && p.distanceTo(flat(fortC)) > 42) break; }
  ground(p); d.root.position.copy(p); d.root.rotation.y = rand() * 6; world.add(d.root);
  const s = { d, st: charging ? 'charge' : 'wander', tgt: null, t: 0, hp: 2, alert: null, home: p.clone() };
  const al = new THREE.Sprite(new THREE.SpriteMaterial({ map: alertTpl, depthTest: false })); al.scale.setScalar(2.4); al.visible = false; al.renderOrder = 9; world.add(al); s.alert = al;
  if (charging) { setMood(d, 'fierce'); sound('growl', .8); }
  strays.push(s); return s;
}
const alive = () => strays.filter(s => s.st !== 'dead' && s.st !== 'gone');

// ---------------- the camera
function rideCam() { const m = me.root.position, f = facing(me), back = V(Math.sin(camYaw), 0, Math.cos(camYaw)), k = portraitK();
  return { p: m.clone().addScaledVector(back, 15 * k).add(V(0, 7 * k, 0)), l: m.clone().addScaledVector(f, 3).add(V(0, 3.2, 0)) }; }
function fightCam() { const m = me.root.position, fp = foe.root.position, d = flat(fp).sub(flat(m)).normalize(), r = rightOf(d), k = portraitK();
  const l = m.clone().lerp(fp, .5).add(V(0, foe.len * .3, 0)); const p0 = m.clone().addScaledVector(d, -me.len * 1.2).addScaledVector(r, me.len * 1.1).add(V(0, me.len * .85, 0));
  return { p: l.clone().add(p0.sub(l).multiplyScalar(k)), l }; }

// ---------------- riding
function ride(dt) {
  let ix = inp.x, iy = inp.y; const K = inp.keys; if (K.w || K.arrowup) iy = 1; if (K.s || K.arrowdown) iy = -1; if (K.a || K.arrowleft) ix = -1; if (K.d || K.arrowright) ix = 1;
  let wd = null, mag = Math.min(1, Math.hypot(ix, iy));
  if (AUTO) { const t = target(); if (t) { wd = flat(t).sub(flat(me.root.position)).normalize(); mag = 1; } }
  else if (mag > .08) { const fw = flat(camL.clone().sub(camP)).normalize(), rt = rightOf(fw); wd = fw.multiplyScalar(iy).addScaledVector(rt, ix).normalize(); }
  let turn = 0;
  if (wd) { const ty = yawOf(wd), y0 = me.root.rotation.y; me.root.rotation.y = angLerp(y0, ty, Math.min(1, dt * 3.2)); turn = wrapA(me.root.rotation.y - y0) / Math.max(dt, 1e-3); }
  spd += ((wd ? mag * 17 : 0) - spd) * Math.min(1, dt * 2.5);
  const p = me.root.position.addScaledVector(facing(me), spd * dt); keepIn(p, 3); ground(p);
  me.base = spd > 7.5 ? 'run' : spd > .6 ? 'walk' : 'idle'; me.speed = me.base === 'run' ? clamp(spd / 12, .7, 1.4) : me.base === 'walk' ? clamp(spd / 3.2, .5, 1.6) : 1;
  me.add.bodyRoll = lerp(me.add.bodyRoll || 0, clamp(-turn * .08, -.25, .25), Math.min(1, dt * 5)); me.stride = (me.stride || 0) + dt * spd * .55;
  if (spd > 9 && Math.random() < dt * 10) puff(me.root.position, 2);
  if (inp.dragging > 0) inp.dragging -= dt; else if (spd > 1.5) camYaw = angLerp(camYaw, me.root.rotation.y + Math.PI, Math.min(1, dt * 1.4));
}
// stay between the walls, out of the fort (unless its bridge is down) and off the rock spires; past the open west end you leave
function keepIn(p, pad) {
  const r = Math.hypot(p.x, p.z), a = angleOf(p.x, p.z), r0 = L.r0 + pad + 2, r1 = L.r1 - pad - 2;
  if (p.z <= 0 && (r < r0 || r > r1)) { const k = clamp(r, r0, r1) / Math.max(r, 1e-3); p.x *= k; p.z *= k; }
  if (a < 3 || (p.z > 0 && p.x > 0)) { const q = P(3, clamp(r, r0, r1)); p.x = q.x; p.z = q.z; }
  const open = layerState(sv, L).fortOpen, fd = Math.hypot(p.x - fortC.x, p.z - fortC.z);
  if (fd < 32) { const lp = flat(p).sub(flat(fortC)), along = lp.dot(fortU), acr = Math.abs(lp.dot(rightOf(fortU)));
    if (!(open && along > 14 && acr < 5)) { lp.normalize().multiplyScalar(32); p.x = fortC.x + lp.x; p.z = fortC.z + lp.z; } }
  for (const s of world.userData.solid) { const d = Math.hypot(p.x - s.p.x, p.z - s.p.z); if (d < s.r) { p.x = s.p.x + (p.x - s.p.x) / d * s.r; p.z = s.p.z + (p.z - s.p.z) / d * s.r; } }
}
function target() {
  const st = layerState(sv, L);
  if (st.beaten < L.strays.need) { let best = null, bd = 1e9; for (const s of alive()) { const d = s.d.root.position.distanceTo(me.root.position); if (d < bd) { bd = d; best = s; } } return best ? best.d.root.position : null; }
  return st.boss ? null : gateP;
}

// ---------------- the strays every frame: wander, spot you, come to you
function strayTick(s, dt) {
  const d = s.d, mp = me.root.position, dist = d.root.position.distanceTo(mp);
  if (s.st === 'wander') {
    if (!s.tgt || d.root.position.distanceTo(s.tgt) < 3) { const a = angleOf(s.home.x, s.home.z) + (rand() - .5) * 14; s.tgt = ground(inBand(a, rand())); }
    const dir = flat(s.tgt).sub(flat(d.root.position)).normalize(); d.root.rotation.y = angLerp(d.root.rotation.y, yawOf(dir), Math.min(1, dt * 1.5)); d.base = 'walk'; d.speed = 1;
    d.root.position.addScaledVector(facing(d), 3 * dt); keepIn(d.root.position, 6); ground(d.root.position);
    if (dist < 60) { s.st = 'spot'; s.t = 0; d.base = 'idle'; setMood(d, 'fierce'); sound('spot'); s.alert.visible = true; }
  } else if (s.st === 'spot') {
    s.t += dt; d.root.rotation.y = angLerp(d.root.rotation.y, yawOf(flat(mp).sub(flat(d.root.position))), Math.min(1, dt * 5)); s.alert.position.copy(d.root.position).add(V(0, d.len * .75 + 2, 0)); s.alert.scale.setScalar(2.4 * (1 + Math.sin(s.t * 12) * .15));
    if (s.t > .9) { s.alert.visible = false; s.st = 'charge'; sound('growl', .9); }
  } else if (s.st === 'charge') {
    const dir = flat(mp).sub(flat(d.root.position)).normalize(); d.root.rotation.y = angLerp(d.root.rotation.y, yawOf(dir), Math.min(1, dt * 4)); d.base = 'run'; d.speed = 1.1;
    if (calmT > 0 && dist < 34) { d.base = 'idle'; } // a breather right after a fight: it waits, then comes
    else { d.root.position.addScaledVector(facing(d), (dist > 60 ? 22 : 15) * dt); keepIn(d.root.position, 6); ground(d.root.position); if (Math.random() < dt * 12) puff(d.root.position, 2.4);
      if (dist < 13 && !busy) strayFight(s); }
  } else if (s.st === 'back') { // it beat Dash: it trots off and wanders again
    s.t -= dt; const dir = flat(d.root.position).sub(flat(mp)).normalize(); d.root.rotation.y = angLerp(d.root.rotation.y, yawOf(dir), Math.min(1, dt * 3)); d.base = 'run'; d.root.position.addScaledVector(facing(d), 12 * dt); keepIn(d.root.position, 6); ground(d.root.position);
    if (s.t <= 0) { s.st = 'wander'; s.home = d.root.position.clone(); s.tgt = null; setMood(d, 'calm'); }
  }
}

// ---------------- a stray fight: short and quick. Right = Dash bites, wrong = the guard bites.
const glide = (d, to, dur, base = 'run') => { const from = d.root.position.clone(); d.base = base; return tween(dur, k => { d.root.position.lerpVectors(from, to, ease(k)); ground(d.root.position); }).then(() => { d.base = 'idle'; }); };
function knock(d, dir, dist, dur = .35) { const from = d.root.position.clone(), to = ground(from.clone().addScaledVector(dir, dist)); return tween(dur, k => { d.root.position.lerpVectors(from, to, eOut(k)); ground(d.root.position); }); }
async function lunge(a, t, big) {
  const dir = flat(t.root.position).sub(flat(a.root.position)).normalize(), home = a.root.position.clone(), gap = (a.len + t.len) * .32;
  play(a, 'attack', { speed: 1.25 }); sound(a === me ? 'growl' : 'chomp', a === me ? 1.3 : .8);
  await glide(a, ground(t.root.position.clone().addScaledVector(dir, -gap)), .28);
  sound('bite'); S.shake = a === me ? .5 : .9; const hp = t.B.head.getWorldPosition(V()).lerp(t.root.position.clone().add(V(0, t.len * .3, 0)), .5);
  fx.blood(hp, dir.x > 0 ? 1 : -1, a === me ? 28 : 16, .8); fx.ring(ground(t.root.position.clone()).add(V(0, .15, 0)), 0xe8c189, 4); setMood(t, 'hurt', 1.2);
  if (t === me) { flash(.6); rider.jolt = .8; sound('yelp', 1.2); }
  t.add.bodyRoll = .3; tween(.4, k => { t.add.bodyRoll = .3 * (1 - k); });
  await knock(t, dir, big ? 2.5 : 1.5); await glide(a, ground(home.clone()), .35, 'walk');
}
async function strayFight(s) {
  busy = true; foe = s.d; mode = 'fight'; setControls(false); hint.classList.add('hidden'); hud.classList.add('hidden'); oasisBox.classList.add('hidden'); spd = 0; me.base = 'idle';
  const d = s.d, dir = flat(d.root.position).sub(flat(me.root.position)).normalize(); d.base = 'idle'; s.alert.visible = false;
  me.root.rotation.y = yawOf(dir); d.root.rotation.y = yawOf(dir.clone().negate()); d.root.position.copy(ground(me.root.position.clone().addScaledVector(dir, 11)));
  me.look = d.B.head.getWorldPosition(V()); d.look = me.B.head.getWorldPosition(V()); setMood(me, 'angry'); setMood(d, 'fierce');
  const n = sv.hard ? 3 : 2; s.hp = n; foeName.textContent = d.kindName; setPips(foeTag, n, n); setPips(meTag, myHp); meTag.classList.remove('hidden'); foeTag.classList.remove('hidden');
  play(d, 'attack', { speed: .6 }); sound('roar', 1.2); S.shake = .6; ban('FIGHT!', '', 900); await wait(1, true);
  while (s.hp > 0 && myHp > 0) {
    const ok = await askBox({ unit: 'sample1', hard: sv.hard });
    if (ok) { s.hp--; setPips(foeTag, s.hp); await lunge(me, d, s.hp === 0); }
    else { myHp--; setPips(meTag, myHp); await lunge(d, me, myHp === 0); if (myHp === 1) say(tops ? 'Tops' : 'Dash', 'One leaf left! Read it slowly.', 2600); }
  }
  meTag.classList.add('hidden'); foeTag.classList.add('hidden'); me.look = d.look = null;
  if (myHp <= 0) return tired(s);
  // the guard falls
  s.st = 'dead'; d.alive = false; play(d, 'death', { speed: 1, hold: true }); sound('smash', .8); setMood(d, 'dead'); fx.pool(d.root.position, 2.4);
  const lst = ensureLayer(sv, L.n); lst.beaten = (lst.beaten || 0) + 1; keepNow(); updHud();
  const need = L.strays.need, b = lst.beaten;
  ban(b <= need ? 'GUARD BEATEN!' : 'WON!', b <= need ? `${b} of ${need}` : '', 1500); sound('start'); setMood(me, 'happy', 3);
  setTimeout(() => { const y0 = d.root.position.y; tween(2, k => { d.root.position.y = y0 - k * 4; }).then(() => { world.remove(d.root); world.remove(s.alert); s.st = 'gone'; }); }, 2500);
  await wait(1.4, true);
  if (b === need) await bridgeDown();
  else if (b < need) say(tops ? 'Tops' : 'Dash', b === need - 1 ? 'One more guard, and Rattlejaw has to open up!' : ['Good bite, Dash!', 'That\'s another one!', 'They\'re running scared!'][b % 3], 2600);
  mode = 'ride'; foe = null; setControls(true); hud.classList.remove('hidden'); busy = false; spawnT = 3; calmT = 5;
}
async function tired(s) {
  ban('DASH IS TIRED', 'Back to the oasis to rest.', 1800); setMood(me, 'hurt', 3); s.st = 'back'; s.t = 3; setMood(s.d, 'proud'); play(s.d, 'attack', { speed: .5 }); sound('roar', .9);
  await wait(1.8, true);
  await fade(async () => { me.root.position.copy(ground(oasisP.clone().add(V(0, 0, 14)))); me.root.rotation.y = yawOf(flat(P(L.oasis - 10, (L.r0 + L.r1) / 2)).sub(flat(me.root.position))); camYaw = me.root.rotation.y + Math.PI; spd = 0; myHp = 3; foe = null; mode = 'ride'; });
  say(tops ? 'Tops' : 'Dash', 'Dash drank and feels better. That guard is still out there. Let\'s try again!', 3600);
  setControls(true); hud.classList.remove('hidden'); busy = false; calmT = 5;
}

// ---------------- 5 beaten: Rattlejaw's drawbridge comes down (seen from near the fort)
async function bridgeDown() {
  setControls(false); mode = 'scene'; say(tops ? 'Tops' : 'Dash', 'That\'s five! Look, Rattlejaw has to open his gate!', 3400);
  const side = rightOf(fortU), cp = fortC.clone().addScaledVector(fortU, 62).addScaledVector(side, 26).add(V(0, 16, 0));
  setShot(cp, fortC.clone().addScaledVector(fortU, 18).add(V(0, 6, 0)), .6); await wait(1.2, true);
  sound('quake'); S.shake = .5; await tween(1.6, k => { bridge.rotation.x = Math.PI / 2 * eOut(k); }); sound('smash', .6); S.shake = .8;
  play(rj, 'attack', { speed: .5 }); sound('roar', .55); rj.look = cp; await wait(1.6, true); rj.look = null;
  ban('THE DRAWBRIDGE IS DOWN', `${L.boss} is waiting`, 2000); await wait(1.6, true);
  S.shot = null; say(tops ? 'Tops' : 'Dash', 'Follow my arrow to the fort. Careful, he\'s big!', 3200);
}

// ---------------- places you ride up to: cages, the oasis, the fort's door
async function openCage(c) {
  busy = true; setControls(false); mode = 'scene'; spd = 0; me.base = 'idle';
  const fwd = flat(c.p).sub(flat(me.root.position)).normalize(); setShot(me.root.position.clone().addScaledVector(fwd, -8).addScaledVector(rightOf(fwd), 7).add(V(0, 5, 0)), c.p.clone().add(V(0, 2.5, 0)), .5);
  say(tops ? 'Tops' : 'Dash', `It's ${c.who.map(w => w[1]).join(' and ')}! Answer right, and Dash breaks the lock.`, 3600); await wait(1.2, true);
  const ok = await askBox({ unit: 'sample1', hard: sv.hard });
  if (ok) { play(me, 'attack', { speed: 1.2 }); sound('clang'); S.shake = .4; c.lock.visible = false; fx.ring(c.lock.getWorldPosition(V()), 0xffe08a, 3);
    await tween(.6, k => { c.door.rotation.y = -1.9 * eOut(k); }); c.open = true;
    const st = ensureLayer(sv, L.n); st.cages.push(c.id); sv.freed = sv.freed || []; c.who.forEach(([id]) => { if (!sv.freed.includes(id)) sv.freed.push(id); }); keepNow(); updHud();
    c.kids.forEach((d, i) => { setMood(d, 'happy'); d.base = 'run'; world.attach(d.root); const from = d.root.position.clone(), to = ground(P(L.enter + 4, lerp(L.r0, L.r1, .3 + i * .3)));
      d.root.rotation.y = yawOf(flat(to).sub(flat(from))); runners.push(d); tween(6, k => { d.root.position.lerpVectors(from, to, k * .25); ground(d.root.position); }).then(() => { world.remove(d.root); runners = runners.filter(x => x !== d); }); });
    c.kids = []; ban('FREED!', `${sv.freed.length} of ${FREED_TOTAL} dinos are going home`, 2200); sound('start'); await wait(2, true);
    say(tops ? 'Tops' : 'Dash', 'They\'re running home to the valley!', 2600); }
  else { say(tops ? 'Tops' : 'Dash', 'The lock held. Ride away and come back to try again.', 3000); c.cool = 6; await wait(1, true); }
  S.shot = null; mode = 'ride'; setControls(true); busy = false;
}
async function atGate() {
  busy = true; setControls(false); mode = 'scene'; spd = 0; me.base = 'idle'; hud.classList.add('hidden');
  setShot(gateP.clone().addScaledVector(fortU, 16).addScaledVector(rightOf(fortU), 10).add(V(0, 7, 0)), rj.root.position.clone().add(V(0, 7, 0)), .5);
  rj.look = me.B.head.getWorldPosition(V()); play(rj, 'attack', { speed: .45 }); sound('roar', .5); S.shake = 1; await wait(1.6, true); rj.look = null;
  await card({ kick: `${L.boss}'s fort`, title: 'The boss fight is next', text: `This is where the fight with ${L.boss} will go. It's the next part to be built. Until then, keep riding the Badlands.`, go: 'Keep riding' });
  me.root.position.copy(ground(gateP.clone().addScaledVector(fortU, 14))); me.root.rotation.y = yawOf(fortU); camYaw = me.root.rotation.y + Math.PI;
  S.shot = null; mode = 'ride'; setControls(true); hud.classList.remove('hidden'); busy = false;
}
function places(dt) {
  const mp = me.root.position, st = layerState(sv, L);
  const nearO = mp.distanceTo(oasisP) < 15; if (nearO && !oasisOn) { oasisBox.classList.remove('hidden'); keepNow(); } if (!nearO && oasisOn) oasisBox.classList.add('hidden'); oasisOn = nearO;
  for (const c of cages) { c.cool = Math.max(0, c.cool - dt); if (!c.open && !c.cool && mp.distanceTo(c.p) < 10) { openCage(c); return; } }
  nagT = Math.max(0, nagT - dt);
  if (st.fortOpen && !st.boss && mp.distanceTo(gateP) < 9) { atGate(); return; }
  if (!st.fortOpen && mp.distanceTo(fortC) < 44 && !nagT) { nagT = 12; const left = L.strays.need - st.beaten; say(tops ? 'Tops' : 'Dash', `The drawbridge is up. Beat ${left} more guard${left === 1 ? '' : 's'} first!`, 3200); }
  if (mp.z > 6 && angleOf(mp.x, mp.z) > 150) leave(); // rode out of the open west end, back to the sand flats
}

// ---------------- progress: fog, position, saving
function where() { const p = me.root.position, r = Math.hypot(p.x, p.z); return { n: L.n, a: +clamp(angleOf(p.x, p.z), 4, 176).toFixed(1), f: +clamp((r - L.r0) / (L.r1 - L.r0), .12, .88).toFixed(2) }; }
function keepNow() { sv.pos = where(); opts.save && opts.save(); dirty = false; saveT = 0; }
function updHud() { const st = layerState(sv, L); hudName.textContent = L.name; setPips(prog, Math.min(st.beaten, L.strays.need), L.strays.need); hudFree.textContent = `${(sv.freed || []).length} / ${FREED_TOTAL} dinos freed`; }
function leave() { if (leaving || busy) return; leaving = true; keepNow(); stop(); opts.onLeave && opts.onLeave(); }
function rideHome() { if (busy) return; keepNow(); stop(); location.href = '../'; }
function stop() { setControls(false); hint.classList.add('hidden'); hud.classList.add('hidden'); oasisBox.classList.add('hidden'); meTag.classList.add('hidden'); foeTag.classList.add('hidden'); mode = 'idle'; S.update = null; S.camFn = null; me = null; }

// ---------------- every frame
function update(dt, rdt) {
  T0 += rdt; if (!me) return;
  if (mode === 'ride' && controls && !busy) { ride(dt); places(dt); } if (!me) return;
  // keep a few guards out on the sand; when few are left, more ride out toward you
  const st = layerState(sv, L), want = st.beaten < L.strays.need ? 3 : 1, riding = mode === 'ride' && !busy;
  if (riding) { spawnT -= dt; calmT = Math.max(0, calmT - dt); const n = alive().length; if (n < want && spawnT <= 0) { const charge = n === 0 || st.beaten >= 2; spawnStray(true, charge); spawnT = 6; if (charge && n <= 1) say(tops ? 'Tops' : 'Dash', 'Here comes another guard!', 2200); } }
  for (const s of strays) { if (s.st === 'gone') continue; if (riding && s.st !== 'dead') strayTick(s, dt); if (busy && !riding) { /* frozen while a fight or a scene plays */ }
    if (s.d.root.position.distanceTo(me.root.position) < 160) { updateDino(s.d, dt); tickWaits(s.d); } }
  // Rattlejaw paces his yard; the door guards watch you
  if (rj.root.position.distanceTo(me.root.position) < 220) { const t = rj.yard[rj.wi], d = flat(t).sub(flat(rj.root.position));
    if (d.length() < 1.5) rj.wi = (rj.wi + 1) % rj.yard.length; else if (mode !== 'scene') { rj.root.rotation.y = angLerp(rj.root.rotation.y, yawOf(d), Math.min(1, dt * 1.2)); rj.root.position.addScaledVector(facing(rj), 2.2 * dt); ground(rj.root.position); rj.base = 'walk'; }
    updateDino(rj, dt); tickWaits(rj); guards.forEach(g => { g.look = me.root.position.distanceTo(g.root.position) < 70 ? me.B.head.getWorldPosition(V()) : null; updateDino(g, dt); tickWaits(g); }); }
  cages.forEach(c => { if (c.kids.length && c.p.distanceTo(me.root.position) < 120) c.kids.forEach(d => updateDino(d, dt)); }); runners.forEach(d => updateDino(d, dt));
  updateDino(me, dt); tickWaits(me); if (tops && tops.root.parent) { tops.look = foe ? foe.B.head.getWorldPosition(V()) : null; updateDino(tops, dt); }
  if (rider.mode === 'ride') rider.root.scale.setScalar(1 / me.root.scale.x);
  updateRider(rider, dt, { stride: me.stride || 0, speed: mode === 'ride' ? spd / 10 : 0 });
  // the guide arrow
  const tg = mode === 'ride' && !busy ? target() : null; arrow.visible = !!tg;
  if (tg) { const mp = me.root.position, dir = flat(tg).sub(flat(mp)), dd = dir.length(); dir.normalize(); arrow.position.copy(mp).addScaledVector(dir, 4.5).add(V(0, me.len * me.root.scale.x * .9 + 1.2 + Math.sin(T0 * 4) * .25, 0)); arrow.rotation.y = yawOf(dir) + Math.PI; arrow.scale.setScalar(dd < 25 ? .7 : 1); }
  (world.userData.flags || []).forEach((f, i) => { f.rotation.y = Math.sin(T0 * 2 + i) * .25; });
  puffs.forEach(q => { if (q.life <= 0) return; q.life -= dt * 1.4; q.s.material.opacity = Math.max(0, q.life) * .7; q.s.scale.setScalar(q.size * (1.8 - q.life)); q.s.position.y += dt * .8; if (q.life <= 0) q.s.visible = false; });
  // the map's fog lifts where you ride; where you are is saved every few seconds
  if (mode === 'ride') { saveT += dt; if (saveT > .5 && reveal(sv, L.n, angleOf(me.root.position.x, me.root.position.z))) dirty = true; if (dirty && saveT > 4) keepNow(); }
  S.sunAt.copy(me.root.position); fx.update(dt);
}

// ---------------- start a layer
export async function runLayer(layer, save, o = {}) {
  L = layer; sv = save; opts = o; leaving = false; busy = false; myHp = 3; spawned = 0; spawnT = 8; calmT = 0; strays = []; cages = []; guards = []; puffs = []; runners = []; foe = null; mode = 'idle'; T0 = 0; oasisOn = false;
  world = newWorld(); world.userData.flags = []; world.userData.solid = []; S.groundY = groundY;
  setLook({ top: 0x4f7fc2, mid: 0xd9b48e, hor: 0xf0b27a, fog: [140, 620], hemiC: [0xfff0d8, 0x9a5a3c, 1.3], sunC: [0xffd8a0, 2.7] });
  fx = new FX(world, groundY); fx.skin = 0x4a2418; alertTpl = makeAlertTex();
  buildGround(); buildWalls(); buildFort(); buildOasis(); buildCages(); buildDecor(); arrow = makeArrow();
  ({ me, rider, tops } = makeDash(sv.dash.stage, (sv.freed || []).includes('tops'))); world.add(me.root);
  const pos = sv.pos && sv.pos.n === L.n ? sv.pos : { a: L.enter - 3, f: .5 }; me.root.position.copy(ground(inBand(pos.a, pos.f)));
  me.root.rotation.y = yawOf(flat(inBand(pos.a - 8, .5)).sub(flat(me.root.position))); camYaw = me.root.rotation.y + Math.PI; reveal(sv, L.n, pos.a);
  S.update = update; S.camFn = () => mode === 'ride' ? rideCam() : mode === 'fight' && foe ? fightCam() : null;
  { const m = me.root.position, f = facing(me); setShot(m.clone().addScaledVector(f, 9).addScaledVector(rightOf(f), 5).add(V(0, 3.5, 0)), m.clone().add(V(0, 2.8, 0)), 0); }
  // the first guards: one of them close by, so there's no hunting around
  spawnStray(true, false); spawnStray(false, false);
  updHud(); const st = ensureLayer(sv, L.n), first = !st.seen; st.seen = true; keepNow();
  if (first) await card({ kick: 'Layer ' + L.n, title: L.name, text: `The King's guards roam the ${L.short}. Beat ${L.strays.need} of them and ${L.boss} has to lower his drawbridge. Tops' arrow shows the way. The oasis is your rest stop and the way home.`, go: 'Ride!' });
  sound('start'); S.shot = null; mode = 'ride'; setControls(true); hud.classList.remove('hidden'); if (!AUTO) hint.classList.remove('hidden');
  say(tops ? 'Tops' : 'Dash', first ? 'Guards ahead! They\'ll come to us. Follow my arrow!' : `Back in the ${L.short}. Follow my arrow!`, 3400);
}
