// The open ride area of one layer of the King's half-circle. Layer 1, the Red Badlands, is built here:
// a curved band between two walls. Ride Dash anywhere in it. Stray guards wander, spot you and come to you;
// each one is a short fight (2 questions, 3 on hard). Beat 5 and Rattlejaw's drawbridge comes down.
// Cages hold valley dinos (one question breaks the lock). The oasis by the entrance is the rest spot and the way home.
// Riding lifts the map's fog where you go, and where you are is saved.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeDino, updateDino, tickWaits, play, setMood, addArmour, addPaint, addScar, addSpikes, wound } from './engine/dino.js';
import { updateRider } from './engine/rider.js';
import { FX } from './engine/fx.js';
import { sound } from './engine/sound.js';
import { V, lerp, clamp, ease, eOut, eIn, slowmo, wrapA, angLerp, h, Q, S, newWorld, tween, wait, setShot, camP, camL, portraitK, ui, say, ban, flash, setLook, card, fade } from './engine/core.js';
import { ask as askBox } from './qbox.js';
import { makeDash } from './fight.js';
import * as A from './army.js';
import { LAYERS, polar, angleOf, at, reveal, ensureLayer, layerState, FREED_TOTAL } from './world.js';

const AUTO = Q.has('auto');
const rand = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
const flat = v => V(v.x, 0, v.z);
const yawOf = v => Math.atan2(v.x, v.z);
const facing = d => V(Math.sin(d.root.rotation.y), 0, Math.cos(d.root.rotation.y));
const rightOf = d => V(-d.z, 0, d.x);
const P = (a, r) => { const p = polar(a, r); return V(p.x, 0, p.z); };

// ---------------- ground: gentle dunes
// the King's Palace is built off by itself (fog hides the rest of the land from there), on a flat stone floor with the throne steps
const PAL = new THREE.Vector3(0, 0, 1400), DAIS = 5.2;
function palaceY(x, z) { const lx = x - PAL.x, lz = z - PAL.z; if (Math.abs(lx) > 34 || lz > -46) return 0; return lz < -58 ? DAIS : DAIS * (-46 - lz) / 12; }
function groundY(x, z) { if (z > PAL.z - 260) return palaceY(x, z); return Math.sin(x * .045) * Math.cos(z * .05) * 1.1 + Math.sin((x + z) * .021) * .8 + Math.sin(x * .13 + z * .07) * .25; }
const ground = p => (p.y = groundY(p.x, p.z), p);

// ---------------- the layer's things
let L, sv, opts, world, fx, me, rider, tops, rj, guards = [], strays = [], cages = [], puffs = [], runners = [];
let innerDoor = null, innerP = null, outerP = null, outerOpen = false, ARRIVE = null, team = [], captive = null, minions = [];
let fortC, fortU, gateP, oasisP, bridge, arrow, alertTpl, mode = 'idle', controls = false, spd = 0, camYaw = 0, T0 = 0;
let patrolN = 0, saveT = 0, dirty = false, nagT = 0, spawnT = 0, calmT = 0, spawned = 0, busy = false, oasisOn = false, leaving = false, myHp = 3, foe = null;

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
const resetStick = () => { inp.stickId = inp.dragId = null; inp.x = inp.y = 0; knob.style.transform = ''; stick.classList.remove('on'); stick.style.left = stick.style.top = ''; };
// iPad (Frank, 1 Jan): a finger lifted over something that was just taken away (a card, a message) never tells us it lifted, so the stick stayed held.
// A first finger down means nothing else is touching: start clean. Leaving the page does the same.
addEventListener('pointerdown', e => { if (e.isPrimary) resetStick(); }, true); addEventListener('blur', resetStick); document.addEventListener('visibilitychange', resetStick);
addEventListener('pointerdown', e => { if (!controls || e.target.closest('button, .qp, input, .loasis')) return; const r = stick.getBoundingClientRect();
  if (e.clientX < innerWidth * .45 && e.clientY > innerHeight * .35) { inp.stickId = e.pointerId; stick.style.left = (e.clientX - r.width / 2) + 'px'; stick.style.top = (e.clientY - r.height / 2) + 'px'; stick.classList.add('on'); hint.classList.add('hidden'); moveStick(e); }
  else { inp.dragId = e.pointerId; inp.dragX = e.clientX; } });
function moveStick(e) { const r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R0 = r.width * .42; if (!R0) return; let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy); if (l > R0) { dx *= R0 / l; dy *= R0 / l; }
  knob.style.transform = `translate(${dx}px, ${dy}px)`; inp.x = dx / R0; inp.y = -dy / R0; }
addEventListener('pointermove', e => { if (e.pointerId === inp.stickId) moveStick(e); else if (e.pointerId === inp.dragId) { camYaw -= (e.clientX - inp.dragX) * .006; inp.dragX = e.clientX; inp.dragging = .8; } });
const up = e => { if (e.pointerId === inp.stickId) { inp.stickId = null; inp.x = inp.y = 0; knob.style.transform = ''; stick.classList.remove('on'); stick.style.left = stick.style.top = ''; } if (e.pointerId === inp.dragId) inp.dragId = null; };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
const setControls = on => { controls = on; stick.classList.toggle('hidden', !on); resetStick(); };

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
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; m.userData.noFade = true; world.add(m);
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
  const w = new THREE.Mesh(mergeGeometries(unindex(stone)), std(TH().wall)); w.castShadow = w.receiveShadow = true; world.add(w);
  if (roof.length) world.add(new THREE.Mesh(mergeGeometries(unindex(roof)), std(TH().roof)));
}
// a straight wall from p0 to p1 (the east end of the band)
function wallLine(p0, p1, hgt = 13) { const d = p1.clone().sub(p0), l = d.length(), m = p0.clone().add(p1).multiplyScalar(.5);
  const b = new THREE.Mesh(new THREE.BoxGeometry(4, hgt, l), std(TH().wall)); b.position.set(m.x, groundY(m.x, m.z) + hgt / 2 - 1, m.z); b.rotation.y = yawOf(d); b.castShadow = true; world.add(b); }

function buildWalls() {
  outerP = L.n > 1 ? ground(P(L.enter, L.r1)) : null; // the gate you rode in by from the land outside: the same gatehouse, seen from this side, open
  wallArc(L.r1, 0, 180, outerP ? [[L.enter, 15 / L.r1 * 180 / Math.PI]] : []);
  outerOpen = !!outerP && layerState(sv, LAYERS[L.n - 2]).boss; if (outerP) gatehouse(outerP, 11, 16, 19).setOpen(outerOpen ? 1 : 0); // open once the land outside has its boss beaten
  innerP = ground(P(L.fort, L.r0)); wallArc(L.r0, 0, 180, [[L.fort, 15 / L.r0 * 180 / Math.PI]], 15); // the gap fits the gatehouse on every ring
  wallLine(P(0, L.r0), P(0, L.r1));
  // the inner gate to the next layer (behind the fort), shut until the boss falls
  innerDoor = gatehouse(P(L.fort, L.r0), 11, 16, 19); if (layerState(sv, L).boss) innerDoor.setOpen(1);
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


// a gatehouse: two towers, an arch with the King's banner, and two studded doors on hinges that swing in toward the next layer.
// p = the middle of the doorway on the ground, half = half the doorway's width. Local z points out of the kingdom (toward you).
function gatehouse(p, half, hgt, towerH, parent = world) {
  const g = new THREE.Group(); g.position.set(p.x, parent === world ? groundY(p.x, p.z) : 0, p.z); if (parent === world) g.rotation.y = yawOf(V(p.x, 0, p.z)); parent.add(g);
  const wall = std(TH().wall), roof = std(TH().roof), wood = std(0x5a3418), iron = std(0x2f2f34, { metalness: .6, roughness: .45 }), gold = std(0xe2b23c, { metalness: .6, roughness: .35 });
  [-1, 1].forEach(sd => { const t = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.8, towerH, 8), wall); t.position.set(sd * (half + 3.6), towerH / 2 - 1, 0); t.castShadow = true; g.add(t);
    const c = new THREE.Mesh(new THREE.ConeGeometry(5.4, 6.5, 8), roof); c.position.set(sd * (half + 3.6), towerH + 2.2, 0); g.add(c); });
  const top = new THREE.Mesh(new THREE.BoxGeometry(half * 2 + 2, 4, 5.2), wall); top.position.set(0, hgt + 2, 0); top.castShadow = true; g.add(top);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(half * 2 + 2.4, .8, 5.6), gold); trim.position.set(0, hgt + .2, 0); g.add(trim);
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(4, 7), new THREE.MeshStandardMaterial({ map: bannerTex(), side: THREE.DoubleSide, roughness: .9 })); ban.position.set(0, hgt - 1.2, 2.75); g.add(ban);
  const leaves = [-1, 1].map(sd => { const piv = new THREE.Group(); piv.position.set(sd * half, 0, -.4); g.add(piv);
    const d = new THREE.Mesh(new THREE.BoxGeometry(half, hgt - .4, 1), wood); d.position.set(-sd * half / 2, (hgt - .4) / 2, 0); d.castShadow = true; piv.add(d);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(half, .5, 1.15), iron); b.position.set(-sd * half / 2, 2 + i * (hgt - 4) / 2, 0); piv.add(b); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.6, .14, 6, 12), gold); ring.position.set(-sd * (half - 1.3), hgt * .45, .7); piv.add(ring); return { piv, sd }; });
  g.setOpen = k => leaves.forEach(({ piv, sd }) => { piv.rotation.y = sd * -1.35 * k; }); // they swing inward, away from you
  return g; }
// Rattlejaw's fort: a walled yard in front of the inner gate, drawbridge facing out, banners, two guards at the door, the boss pacing inside
function buildFort() {
  fortC = ground(P(L.fort, L.r0 + 26)); fortU = P(L.fort, 1); const H = 16, S2 = 22, yaw = yawOf(fortU), wallM = std(new THREE.Color(TH().wall).multiplyScalar(.82).getHex()), tex = bannerTex();
  const g = new THREE.Group(); g.position.copy(fortC); g.rotation.y = yaw; world.add(g);
  const box = (w, hh, d, x, z, m = wallM) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); b.position.set(x, hh / 2 - 1, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  box(S2 - 13, H, 3, -(S2 + 13) / 2, -S2); box(S2 - 13, H, 3, (S2 + 13) / 2, -S2); box(3, H, S2 * 2, -S2, 0); // the back is open onto the kingdom's gate behind it box(3, H, S2 * 2, S2, 0); box(S2 - 6, H, 3, -(S2 + 6) / 2, S2); box(S2 - 6, H, 3, (S2 + 6) / 2, S2);
  box(16, 5, 3, 0, S2).position.y = H - 2.5; // over the door
  [[-S2, -S2], [S2, -S2], [-S2, S2], [S2, S2]].forEach(([x, z]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(5, 5.6, H + 9, 8), wallM); t.position.set(x, (H + 9) / 2 - 1, z); t.castShadow = true; g.add(t);
    const c = new THREE.Mesh(new THREE.ConeGeometry(6.2, 7, 8), std(TH().roof)); c.position.set(x, H + 11, z); g.add(c); });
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
  rj = TH().boss(); rj.slit = true; setMood(rj, 'fierce'); rj.name = L.boss; rj.type = rj.type || TH().bossType; rj.hpMax = 3;
  rj.yard = [V(-10, 0, -10), V(10, 0, -10), V(10, 0, 6), V(-10, 0, 6)].map(q => ground(g.localToWorld(q))); rj.wi = 0;
  rj.root.position.copy(rj.yard[0]); world.add(rj.root);
  // two guards by the door
  [-1, 1].forEach(sd => { const d = TH().guard(); d.slit = true; setMood(d, 'fierce'); d.root.position.copy(ground(g.localToWorld(V(sd * 9, 0, S2 + 7)))); d.root.rotation.y = yaw + sd * .35; world.add(d.root); guards.push(d); });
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
  const [ra, rb] = TH().rocks, rockA = std(ra), rockB = std(rb);
  const clear = (x, z) => Math.hypot(x - fortC.x, z - fortC.z) > 42 && Math.hypot(x - oasisP.x, z - oasisP.z) > 24 && cages.every(c => Math.hypot(x - c.p.x, z - c.p.z) > 14);
  const spot = (pad = 7) => { const a = 3 + rand() * 176, r = lerp(L.r0 + pad, L.r1 - pad, rand()); const p = P(a, r); return clear(p.x, p.z) ? p : null; };
  const rock = p => { const sz = .8 + rand() * 2.6, m = new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), rand() < .5 ? rockA : rockB); m.position.set(p.x, groundY(p.x, p.z) + sz * .25, p.z); m.rotation.set(rand(), rand() * 6, rand()); m.scale.y = .6 + rand() * .5; m.castShadow = true; world.add(m); };
  const spire = (p, hh, w, m, top) => { const s2 = new THREE.Mesh(new THREE.CylinderGeometry(w * .5, w, hh, 7), m); s2.position.set(p.x, groundY(p.x, p.z) + hh / 2 - 1, p.z); s2.castShadow = true; world.add(s2); world.userData.solid.push({ p: V(p.x, 0, p.z), r: w + 2 }); if (top) { top.position.set(p.x, groundY(p.x, p.z) + hh - 1, p.z); world.add(top); } };
  const D = TH().decor;
  if (D === 'badlands') { BADLANDS(rockA, rockB, cact => cact, clear); return; }
  if (D === 'quarry') {
    const ore = std(0xb8642a, { metalness: .3 }), iron = std(0x3a3a3e, { metalness: .6, roughness: .5 }), wood = std(0x6b4426);
    for (let i = 0; i < 90; i++) { const p = spot(); if (!p) continue; if (rand() < .7) rock(p); else { for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(.6 + rand() * .7, 0), ore); m.position.set(p.x + (rand() - .5) * 2.5, groundY(p.x, p.z) + .4, p.z + (rand() - .5) * 2.5); world.add(m); } } }
    // mine rails curving along the band, with carts
    const rr = lerp(L.r0, L.r1, .35); for (let a = 8; a < 172; a += 2.2) { const p = P(a, rr); if (!clear(p.x, p.z)) continue; const t = new THREE.Mesh(new THREE.BoxGeometry(4, .25, .7), wood); t.position.set(p.x, groundY(p.x, p.z) + .15, p.z); t.rotation.y = Math.atan2(p.x, p.z); world.add(t);
      if ((a | 0) % 26 === 0) { const c = new THREE.Mesh(new THREE.BoxGeometry(3, 2, 3.6), iron); c.position.set(p.x, groundY(p.x, p.z) + 1.4, p.z); c.rotation.y = Math.atan2(p.x, p.z) + Math.PI / 2; c.castShadow = true; world.add(c); } }
    // cranes
    for (let i = 0; i < 6; i++) { const p = spot(16); if (!p) continue; const g = new THREE.Group(); g.position.set(p.x, groundY(p.x, p.z), p.z); g.rotation.y = rand() * 6; const post = new THREE.Mesh(new THREE.BoxGeometry(1.2, 20, 1.2), wood); post.position.y = 10; g.add(post);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(14, 1, 1), wood); arm.position.set(5, 19.5, 0); g.add(arm); const rope = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 8, 4), std(0xd8c8a0)); rope.position.set(11, 15.5, 0); g.add(rope);
      const crate = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 2.4), wood); crate.position.set(11, 10.5, 0); g.add(crate); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); world.add(g); world.userData.solid.push({ p: V(p.x, 0, p.z), r: 3 }); }
    for (let i = 0; i < 8; i++) { const p = spot(18); if (p) spire(p, 18 + rand() * 16, 5 + rand() * 3, i % 2 ? rockA : rockB); }
    return; }
  if (D === 'dunes') {
    const sand = std(0xf2e0b4), bone = std(0xf2e6cc), nest = std(0x8a6a3a);
    for (let i = 0; i < 40; i++) { const p = spot(10); if (!p) continue; const m = new THREE.Mesh(new THREE.SphereGeometry(6 + rand() * 6, 10, 6), sand); m.scale.set(1.6, .32, 1); m.position.set(p.x, groundY(p.x, p.z) - .8, p.z); m.rotation.y = rand() * 6; m.receiveShadow = true; world.add(m); }
    for (let i = 0; i < 40; i++) { const p = spot(); if (p) rock(p); }
    for (let i = 0; i < 9; i++) { const p = spot(18); if (!p) continue; const top = new THREE.Mesh(new THREE.TorusGeometry(2.6, .8, 6, 12), nest); top.rotation.x = Math.PI / 2; spire(p, 26 + rand() * 18, 3.5 + rand() * 1.5, i % 2 ? rockA : rockB, top); }
    // a giant skeleton half in the sand
    const sk = spot(20); if (sk) { const g = new THREE.Group(); g.position.set(sk.x, groundY(sk.x, sk.z), sk.z); g.rotation.y = rand() * 6; for (let j = 0; j < 9; j++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(5 - Math.abs(j - 4) * .5, .45, 5, 14, Math.PI), bone); rib.position.set(j * 2.4 - 10, 0, 0); rib.rotation.y = Math.PI / 2; g.add(rib); }
      const skull = new THREE.Mesh(new THREE.BoxGeometry(5, 3, 3.4), bone); skull.position.set(13, 1.5, 0); g.add(skull); world.add(g); world.userData.solid.push({ p: V(sk.x, 0, sk.z), r: 9 }); }
    return; }
  if (D === 'forest') {
    const trunk = std(0x5a3a22), leaf = [std(0x3f7a2e), std(0x2f6a26), std(0x5a8a32)], fern = std(0x4f8f3a);
    for (let i = 0; i < 70; i++) { const p = spot(); if (!p) continue; const hh = 12 + rand() * 16, g = new THREE.Group(); g.position.set(p.x, groundY(p.x, p.z), p.z);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(.7, 1.3, hh, 7), trunk); t.position.y = hh / 2; g.add(t);
      for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(4 + rand() * 3, 0), leaf[k % 3]); c.position.set((rand() - .5) * 4, hh + k * 2.4 - 2, (rand() - .5) * 4); g.add(c); }
      g.traverse(o => { if (o.isMesh) o.castShadow = true; }); world.add(g); world.userData.solid.push({ p: V(p.x, 0, p.z), r: 2.4 }); }
    for (let i = 0; i < 110; i++) { const p = spot(4); if (!p) continue; const g = new THREE.Group(); g.position.set(p.x, groundY(p.x, p.z), p.z); for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.5, 2.6, 4), fern); c.position.y = 1; c.rotation.set(Math.cos(k * 1.3) * .8, 0, Math.sin(k * 1.3) * .8); g.add(c); } world.add(g); }
    for (let i = 0; i < 30; i++) { const p = spot(); if (p) rock(p); }
    return; }
}
function BADLANDS(rockA0, rockB0, _c, clear0) {
  const rockA = rockA0, rockB = rockB0, cact = std(0x5f8f3a), bone = std(0xf2e6cc), clear = clear0;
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
function makeArrow() { const sh = new THREE.Shape(); sh.moveTo(0, 1.9); sh.lineTo(1.6, 0); sh.lineTo(.6, 0); sh.lineTo(.6, -1.6); sh.lineTo(-.6, -1.6); sh.lineTo(-.6, 0); sh.lineTo(-1.6, 0); sh.closePath();
  const g = new THREE.Group(), lean = new THREE.Group(); lean.rotation.x = -.96; g.add(lean); // the tip leans forward, the face looks back up at the camera
  const front = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: true, bevelThickness: .12, bevelSize: .12, bevelSegments: 1 }), new THREE.MeshBasicMaterial({ color: 0xffd34a, depthTest: false, transparent: true }));
  const edge = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: 0x2b1d12, depthTest: false, transparent: true, opacity: .85, side: THREE.DoubleSide })); edge.scale.setScalar(1.22); edge.position.z = -.12;
  edge.renderOrder = 8; front.renderOrder = 9; lean.add(edge, front); world.add(g); return g; }
function makeAlertTex() { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#ffd34a'; c.strokeStyle = '#2b1d12'; c.lineWidth = 10; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#c0281e'; c.font = 'bold 90px Arial Black, Arial'; c.textAlign = 'center'; c.fillText('!', 64, 96); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
// dust puffs behind running dinos
let puffTex = null;
function puff(p, s = 2) {
  if (!puffTex) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); const gr = c.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(235,205,160,.9)'); gr.addColorStop(1, 'rgba(235,205,160,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); puffTex = new THREE.CanvasTexture(cv); }
  let q = puffs.find(x => x.life <= 0); if (!q) { if (puffs.length > 80) return; q = { s: new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false })), life: 0 }; puffs.push(q); world.add(q.s); }
  q.life = 1; q.size = s; q.s.visible = true; q.s.position.copy(p).add(V((Math.random() - .5) * 1.5, .8, (Math.random() - .5) * 1.5)); }

// ---------------- each layer's own look, guards, boss and the friend you free (Frank's plan: one champion per layer)
const raiderEyes = { f: .5, u: .78, r: .15, iris: 0xff3a1e, glow: true, slit: true, lid: 0x3a1c12, brow: 0x2a120a, fwd: .25, white: 0xf0d8a8, sink: .55, flat: .55 };
const THEMES = {
  1: { wall: 0xa86a48, roof: 0x8e2418, rocks: [0xb86a3c, 0x8c4a2c], decor: 'badlands', look: { top: 0x4f7fc2, mid: 0xd9b48e, hor: 0xf0b27a },
    boss: () => A.makeRattlejaw(), bossType: 'pack', guard: () => A.makeRaptor(0),
    phases: [{ k: 'duel', hp: 3, say: 'Rattlejaw! The pack leader. Answer right, and Dash bites!' }, { k: 'pack', n: 3, name: 'Pack raptor', make: i => A.makeRaptor(i), say: 'He whistled for his pack! One right answer for each raptor!' }, { k: 'duel', hp: 2, say: 'His mask cracked! He\'s really angry now. Finish him!' }],
    frees: { id: 'brick', name: 'Brick', make: () => A.makeBrick(), beats: 'armour', line: 'Brick is chained to the King\'s wagon! Two right answers break the chain.', join: 'Brick snapped the chain! "Hmph. Thanks, kid. I\'m coming with you."' } },
  2: { wall: 0x77706a, roof: 0x3a3a40, rocks: [0x8a7f78, 0x5f5852], decor: 'quarry', look: { top: 0x5a78a0, mid: 0xb8a898, hor: 0xd8b090 },
    boss: () => A.makeIronBoss(), bossType: 'armour', guard: () => A.makeIronhide(6.6),
    phases: [{ k: 'duel', hp: 3, say: 'Ironhide! His iron plate is too hard for little bites. Answer right!' }, { k: 'pack', n: 2, name: 'Helmet raptor', make: i => A.makeArmourRaptor(i), say: 'Helmet raptors! One right answer each!' }, { k: 'duel', hp: 2, say: 'His face plate fell off! He\'s scared. Now!' }],
    frees: { id: 'spike', name: 'Spike', make: () => A.makeSpike(), beats: 'sky', line: 'Spike is chained to an ore cart! Two right answers break the chain.', join: 'Spike is free! "I was so scared… but I\'ll fight for you."' } },
  3: { wall: 0xd8b880, roof: 0x7a4a8a, rocks: [0xe6d2a0, 0xc9b07a], decor: 'dunes', look: { top: 0x7aa0d0, mid: 0xf0dcb0, hor: 0xf6e2b8 },
    boss: () => A.makeShriek(), bossType: 'sky', guard: () => A.makeSkyclaw(0),
    phases: [{ k: 'duel', hp: 3, say: 'Queen Shriek dives from the sky! Answer right!' }, { k: 'pack', n: 3, name: 'Skyclaw', make: i => A.makeSkyclaw(i), say: 'Her Skyclaws! One right answer for each one!' }, { k: 'duel', hp: 2, say: 'Her wing is torn. She can\'t fly away now!' }],
    frees: { id: 'bo', name: 'Bo', make: () => A.makeBo(), beats: 'giant', line: 'Bo is chained under the spire! Two right answers break the chain.', join: 'Bo lifted the chain with his neck! "Friends first. Let\'s go."' } },
  4: { wall: 0x5a3e24, roof: 0x2f4a22, rocks: [0x6a6a5a, 0x4a4a3e], decor: 'forest', look: { top: 0x5a8ab0, mid: 0xb8d0a0, hor: 0xd8e0b0 },
    boss: () => A.makeGrumble(), bossType: 'giant', guard: () => A.makeGuardRaptor(0), twist: 'collar',
    phases: [{ k: 'pack', n: 3, name: 'Tower guard', make: i => A.makeGuardRaptor(i), say: 'Grumble the Tower! First knock the guards off his tower!' }, { k: 'duel', hp: 3, say: 'Now Grumble himself! He\'s HUGE. Answer right!' }, { k: 'duel', hp: 2, say: 'Look at that glowing collar on his neck… Break it!' }],
    frees: { id: 'grandpa', name: 'Grandpa Bronto', make: () => A.makeGrandpa(), beats: null, line: 'Grandpa Bronto! He\'s chained to the King\'s statue! Two right answers break the chain.', join: 'Grandpa Bronto is free! "Thank you, little ranger. Now, the King…"' } },
};
const TH = () => THEMES[L.n] || THEMES[1];
const KIND_SETS = {
  1: [{ name: 'Sand raptor', type: 'pack', make: () => { const d = makeDino('raptor', { len: 5.8, colors: { Brown: 0xc98a4a, LightBrown: 0xf0d8a0, Black: 0x3a2412 }, eyes: { f: .42, u: .7, r: .2, iris: 0xff3a1e, glow: true, slit: true, lid: 0x6a3a1a, brow: 0x4a2010, fwd: .4, sink: .4 } }); d.slit = true; return d; } },
    { name: 'Raider', type: null, make: () => { const d = makeDino('trex', { len: 7.6, tint: 0xd27a52, eyes: raiderEyes }); d.slit = true; addPaint(d, 0xe8dcc8); return d; } }],
  2: [{ name: 'Ironhide brute', type: 'armour', make: () => A.makeIronhide(6.6) }, { name: 'Helmet raptor', type: 'armour', make: () => A.makeArmourRaptor(1) }],
  3: [{ name: 'Skyclaw', type: 'sky', make: () => A.makeSkyclaw((Math.random() * 3) | 0) }, { name: 'Dune raider', type: null, make: () => A.makeDuneRaider() }],
  4: [{ name: "King's Guard", type: 'giant', make: () => A.makeGuard(8) }, { name: 'Guard raptor', type: 'pack', make: () => A.makeGuardRaptor((Math.random() * 3) | 0) }],
};
// ---------------- strays: the King's guards out on the sand
const KINDS0 = [
  { name: 'Sand raptor', make: () => { const d = makeDino('raptor', { len: 5.8, colors: { Brown: 0xc98a4a, LightBrown: 0xf0d8a0, Black: 0x3a2412 }, eyes: { f: .42, u: .7, r: .2, iris: 0xff3a1e, glow: true, slit: true, lid: 0x6a3a1a, brow: 0x4a2010, fwd: .4, sink: .4 } }); d.slit = true; return d; } },
  { name: 'Raider', make: () => { const d = makeDino('trex', { len: 7.6, tint: 0xd27a52, eyes: { f: .5, u: .78, r: .15, iris: 0xff3a1e, glow: true, slit: true, lid: 0x3a1c12, brow: 0x2a120a, fwd: .25, white: 0xf0d8a8, sink: .55, flat: .55 } }); d.slit = true; addPaint(d, 0xe8dcc8); return d; } },
];
function inBand(a, f) { return P(clamp(a, 4, 176), lerp(L.r0, L.r1, clamp(f, .12, .88))); }
const SEE = 30; // how close Dash can get before a guard spots him (was 60, and they came at once: Frank, 30 Dec)
function postGuards(n) { // n guards at posts across the band, at least 55 away from where you ride in
  const mp = me.root.position, ma = angleOf(mp.x, mp.z); const slots = []; for (let i = 0; i < n; i++) slots.push(8 + (i + .5) * 164 / n + (rand() - .5) * 10);
  slots.sort((a, b) => Math.abs(a - ma) - Math.abs(b - ma));
  slots.forEach(a => { let p = null; for (let t = 0; t < 12; t++) { const q = inBand(a + (rand() - .5) * 8, .2 + rand() * .6); if (q.distanceTo(flat(mp)) > 55 && q.distanceTo(flat(fortC)) > 42 && q.distanceTo(flat(oasisP)) > 30) { p = q; break; } } if (p) spawnStray(false, false, p); }); }
function spawnStray(near, charging, at0) {
  const ks = KIND_SETS[L.n] || KINDS0, k = ks[spawned++ % ks.length], d = k.make(); d.kindName = k.name; d.type = k.type || d.type || null; setMood(d, 'calm');
  const mp = me.root.position, ma = angleOf(mp.x, mp.z); let p = at0 ? at0.clone() : null;
  if (!p) for (let t = 0; t < 20; t++) { const da = (rand() < .5 ? -1 : 1) * lerp(near ? 7 : 12, near ? 12 : 26, rand()); p = inBand(ma + da, rand()); if (p.distanceTo(flat(mp)) > (near ? 45 : 70) && p.distanceTo(flat(fortC)) > 42) break; }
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
function fightCam() { const m = me.root.position, fp = foe.root.position, d = flat(fp).sub(flat(m)).normalize(), r = rightOf(d), k = portraitK(), ms = sz(me), fs = sz(foe), big = Math.max(0, fs - ms * 1.5) * .35;
  const l = m.clone().lerp(fp, .5).add(V(0, Math.min(fs, ms * 2.5) * .3, 0)); const p0 = m.clone().addScaledVector(d, -ms * 1.2 - big).addScaledVector(r, ms * 1.1 + big * .6).add(V(0, ms * .85 + big * .5, 0));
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
function inBackLane(p) { if (!outerOpen) return false; const u = flat(outerP).normalize(), r = Math.hypot(p.x, p.z); return Math.abs(p.x * u.z - p.z * u.x) < 6 && r > L.r1 - 30; }
function inLane(p, w = 6) { if (!layerState(sv, L).boss) return false; const lp = flat(p).sub(flat(fortC)), along = lp.dot(fortU); return Math.abs(lp.dot(rightOf(fortU))) < w && along > -34 && along < 40; }
function keepIn(p, pad) {
  const lane = inLane(p), r = Math.hypot(p.x, p.z), a = angleOf(p.x, p.z), r0 = lane ? L.r0 - 4 : L.r0 + pad + 2, r1 = inBackLane(p) ? L.r1 + 4 : L.r1 - pad - 2;
  if (p.z <= 0 && (r < r0 || r > r1)) { const k = clamp(r, r0, r1) / Math.max(r, 1e-3); p.x *= k; p.z *= k; }
  if (a < 3 || (p.z > 0 && p.x > 0)) { const q = P(3, clamp(r, r0, r1)); p.x = q.x; p.z = q.z; }
  const open = layerState(sv, L).fortOpen, fd = Math.hypot(p.x - fortC.x, p.z - fortC.z);
  if (fd < 32) { const lp = flat(p).sub(flat(fortC)), along = lp.dot(fortU), acr = Math.abs(lp.dot(rightOf(fortU)));
    if (!(open && along > 14 && acr < 5) && !lane) { lp.normalize().multiplyScalar(32); p.x = fortC.x + lp.x; p.z = fortC.z + lp.z; } }
  for (const s of world.userData.solid) { const d = Math.hypot(p.x - s.p.x, p.z - s.p.z); if (d < s.r) { p.x = s.p.x + (p.x - s.p.x) / d * s.r; p.z = s.p.z + (p.z - s.p.z) / d * s.r; } }
}
function target() {
  const st = layerState(sv, L), mp = me.root.position;
  if (!st.boss) return route(gateP); // the boss fort's door
  let best = null, bd = 1e9; for (const g of alive()) { const d = g.d.root.position.distanceTo(mp); if (d < bd) { bd = d; best = g; } }
  const gateOn = L.n < 4 || !sv.palace; // on through the open gate: the next layer, or the Palace
  if (best && (bd < 70 || !gateOn)) return route(best.d.root.position);
  if (!gateOn) return null;
  return inLane(mp, 6) ? innerP : route(gateP); // to the front of the fort, then straight through it
}
// the arrow follows the curve of the land instead of pointing across it into the inner wall (Frank, 30 Dec)
function route(t) {
  const mp = me.root.position, am = angleOf(mp.x, mp.z), at0 = angleOf(t.x, t.z), da = at0 - am, step = 45 / Math.max(40, Math.hypot(mp.x, mp.z)) * 180 / Math.PI;
  if (Math.abs(da) <= step || flat(t).distanceTo(flat(mp)) < 30) return t;
  const r = clamp(Math.hypot(t.x, t.z), L.r0 + 10, L.r1 - 10); return ground(P(am + Math.sign(da) * step, r)); }

// ---------------- the strays every frame: wander, spot you, come to you
function strayTick(s, dt) {
  const d = s.d, mp = me.root.position, dist = d.root.position.distanceTo(mp);
  if (s.st === 'wander') {
    if (!s.tgt || d.root.position.distanceTo(s.tgt) < 3) { const a = angleOf(s.home.x, s.home.z) + (rand() - .5) * 14; s.tgt = ground(inBand(a, rand())); }
    const dir = flat(s.tgt).sub(flat(d.root.position)).normalize(); d.root.rotation.y = angLerp(d.root.rotation.y, yawOf(dir), Math.min(1, dt * 1.5)); d.base = 'walk'; d.speed = 1;
    d.root.position.addScaledVector(facing(d), 3 * dt); keepIn(d.root.position, 6); ground(d.root.position);
    if (dist < SEE && calmT <= 0) { s.st = 'spot'; s.t = 0; d.base = 'idle'; setMood(d, 'fierce'); sound('spot'); s.alert.visible = true; }
  } else if (s.st === 'spot') {
    s.t += dt; d.root.rotation.y = angLerp(d.root.rotation.y, yawOf(flat(mp).sub(flat(d.root.position))), Math.min(1, dt * 5)); s.alert.position.copy(d.root.position).add(V(0, d.len * .75 + 2, 0)); s.alert.scale.setScalar(2.4 * (1 + Math.sin(s.t * 12) * .15));
    if (dist > SEE + 14) { s.alert.visible = false; s.st = 'wander'; s.tgt = null; setMood(d, 'calm'); } // you rode away before it moved
    else if (s.t > 1.6) { s.alert.visible = false; s.st = 'charge'; sound('growl', .9); }
  } else if (s.st === 'charge') {
    const dir = flat(mp).sub(flat(d.root.position)).normalize(); d.root.rotation.y = angLerp(d.root.rotation.y, yawOf(dir), Math.min(1, dt * 4)); d.base = 'run'; d.speed = 1.1;
    if (calmT > 0 && dist < 34) { d.base = 'idle'; } // a breather right after a fight: it waits, then comes
    else if (dist > SEE + 26) { s.st = 'back'; s.t = 2; setMood(d, 'calm'); } // Dash is faster: ride away and it gives up
    else { d.root.position.addScaledVector(facing(d), 12 * dt); keepIn(d.root.position, 6); ground(d.root.position); if (Math.random() < dt * 12) puff(d.root.position, 2.4);
      if (dist < 13 && !busy) strayFight(s); }
  } else if (s.st === 'back') { // it beat Dash: it trots off and wanders again
    s.t -= dt; const dir = flat(d.root.position).sub(flat(mp)).normalize(); d.root.rotation.y = angLerp(d.root.rotation.y, yawOf(dir), Math.min(1, dt * 3)); d.base = 'run'; d.root.position.addScaledVector(facing(d), 12 * dt); keepIn(d.root.position, 6); ground(d.root.position);
    if (s.t <= 0) { s.st = 'wander'; s.home = d.root.position.clone(); s.tgt = null; setMood(d, 'calm'); s.d.base = 'walk'; }
  }
}

// ---------------- the fight ring (Frank, 26 Dec): while a question is up, the two circle each other as in the fight lab,
// heads locked on, and the camera goes round with them. A stray fight is moved to the middle of the band, away from the walls,
// and anything that comes between the camera and the fighters fades out.
const FR = { on: false, a: null, b: null, c: V(), th: 0, r: 5, dir: 1, flip: 5, pause: 0, side: 1 };
const sz = d => d.len * (d.root.scale.x || 1);
function ringStart(a, b, centre) {
  FR.a = a; FR.b = b; FR.c.copy(a.root.position).add(b.root.position).multiplyScalar(.5); FR.r = (sz(a) * .5 + sz(b) * .5 + 3.2) / 2;
  if (centre) { const r = Math.hypot(FR.c.x, FR.c.z), mid = (L.r0 + L.r1) / 2, half = Math.max(0, (L.r1 - L.r0) / 2 - FR.r - 16), k = clamp(r, mid - half, mid + half) / Math.max(r, 1e-3); FR.c.x *= k; FR.c.z *= k; }
  const d = flat(a.root.position).sub(flat(FR.c)); FR.th = Math.atan2(d.z, d.x); FR.on = true; FR.flip = 4 + Math.random() * 3; FR.pause = 0; }
function ringStop() { FR.on = false; [FR.a, FR.b].forEach(d => { if (d) d.add.neckYaw = d.add.headYaw = 0; }); }
function ringTick(dt) {
  const { a, b } = FR; if (!a || !b || !a.root.parent || !b.root.parent) return;
  FR.flip -= dt; if (FR.flip < 0) { FR.flip = 5 + Math.random() * 4; FR.pause = .9; FR.dir *= -1; sound('growl', .8 + Math.random() * .3); }
  const moving = !(FR.pause > 0); if (FR.pause > 0) FR.pause -= dt; if (moving) FR.th += FR.dir * (1.5 / FR.r) * dt;
  const u = V(Math.cos(FR.th), 0, Math.sin(FR.th)), k = 1 - Math.exp(-dt * 4);
  [[a, FR.c.clone().addScaledVector(u, FR.r), u.clone().negate(), 1], [b, FR.c.clone().addScaledVector(u, -FR.r), u, -1]].forEach(([d, p, toOther, s]) => {
    const mv = V(-Math.sin(FR.th), 0, Math.cos(FR.th)).multiplyScalar(FR.dir * s);
    d.root.position.lerp(ground(p), k); ground(d.root.position);
    d.root.rotation.y = angLerp(d.root.rotation.y, yawOf(moving ? toOther.clone().multiplyScalar(.55).addScaledVector(mv, .5) : toOther), Math.min(1, dt * 4));
    const look = wrapA(yawOf(toOther) - d.root.rotation.y); d.add.neckYaw = lerp(d.add.neckYaw || 0, look * .55, Math.min(1, dt * 6)); d.add.headYaw = lerp(d.add.headYaw || 0, look * .35, Math.min(1, dt * 6));
    d.base = moving ? 'walk' : 'idle'; d.speed = moving ? .75 : 1; if (d.look) d.look = (d === a ? b : a).B.head.getWorldPosition(V()); });
}
// ask while circling; the bite itself happens from wherever the circle has got to
async function askRing(t, o, centre = false) { ringStart(me, t, centre); try { return await askBox(o); } finally { ringStop(); } }
// fade what blocks the view: walls, rocks, trees, the fort
const ray = new THREE.Raycaster(), faded = new Map(), fadeMats = new Map(); let occList = [], occT = 0;
function collectOcc() { occList = []; world.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.userData.noFade) return; for (let p = o.parent; p; p = p.parent) if (p.userData && p.userData.dino) return; const m = o.material; if (!m || Array.isArray(m) || m.transparent) return; occList.push(o); }); }
function fadeOf(m) { let f = fadeMats.get(m); if (!f) { f = m.clone(); f.transparent = true; f.opacity = .22; f.depthWrite = false; fadeMats.set(m, f); } return f; }
function occTick(dt) {
  occT -= dt; if (occT > 0) return; occT = .1; const now = performance.now();
  const pts = [me.B.head.getWorldPosition(V()), foe.B.head.getWorldPosition(V()), me.root.position.clone().lerp(foe.root.position, .5).add(V(0, 1.5, 0)), foe.root.position.clone().add(V(0, sz(foe) * .25, 0))];
  for (const p of pts) { const dir = p.clone().sub(camP), dist = dir.length(); if (dist < 1) continue; ray.set(camP, dir.normalize()); ray.far = dist - .5;
    for (const hit of ray.intersectObjects(occList, false)) { const o = hit.object; const f = faded.get(o); if (f) f.t = now; else { faded.set(o, { orig: o.material, t: now }); o.material = fadeOf(o.material); } } }
  for (const [o, f] of faded) if (now - f.t > 450) { o.material = f.orig; faded.delete(o); }
}
function clearFade() { for (const [o, f] of faded) o.material = f.orig; faded.clear(); }

// ---------------- a stray fight: short and quick. Right = Dash bites, wrong = the guard bites.
const glide = (d, to, dur, base = 'run') => { const from = d.root.position.clone(); d.base = base; return tween(dur, k => { d.root.position.lerpVectors(from, to, ease(k)); ground(d.root.position); }).then(() => { d.base = 'idle'; }); };
function knock(d, dir, dist, dur = .35) { const from = d.root.position.clone(), to = ground(from.clone().addScaledVector(dir, dist)); return tween(dur, k => { d.root.position.lerpVectors(from, to, eOut(k)); ground(d.root.position); }); }
async function lunge(a, t, big) {
  const dir = flat(t.root.position).sub(flat(a.root.position)).normalize(), home = a.root.position.clone(), gap = (a.len + t.len) * .32;
  play(a, 'attack', { speed: 1.25 }); sound(a === me ? 'growl' : 'chomp', a === me ? 1.3 : .8);
  await glide(a, ground(t.root.position.clone().addScaledVector(dir, -gap)), .28);
  sound('bite'); S.shake = a === me ? .5 : .9; const hp = t.B.head.getWorldPosition(V()).lerp(t.root.position.clone().add(V(0, t.len * .3, 0)), .5);
  fx.blood(hp, dir.x > 0 ? 1 : -1, a === me ? 10 : 7, .8); fx.ring(ground(t.root.position.clone()).add(V(0, .15, 0)), 0xe8c189, 4); setMood(t, 'hurt', 1.2);
  if (t === me) { flash(.6); rider.jolt = .8; sound('yelp', 1.2); }
  t.add.bodyRoll = .3; tween(.4, k => { t.add.bodyRoll = .3 * (1 - k); });
  await knock(t, dir, big ? 2.5 : 1.5); await glide(a, ground(home.clone()), .35, 'walk');
}
async function strayFight(s) {
  busy = true; foe = s.d; mode = 'fight'; setControls(false); hint.classList.add('hidden'); hud.classList.add('hidden'); oasisBox.classList.add('hidden'); spd = 0; me.base = 'idle';
  const d = s.d, dir = flat(d.root.position).sub(flat(me.root.position)).normalize(); d.base = 'idle'; s.alert.visible = false;
  me.root.rotation.y = yawOf(dir); d.root.rotation.y = yawOf(dir.clone().negate()); d.root.position.copy(ground(me.root.position.clone().addScaledVector(dir, 11)));
  me.look = d.B.head.getWorldPosition(V()); d.look = me.B.head.getWorldPosition(V()); setMood(me, 'angry'); setMood(d, 'fierce');
  const pat = layerState(sv, L).boss, n = (sv.hard ? 3 : 2) + (pat ? 1 : 0); s.hp = n; d._helped = false; foeName.textContent = d.kindName; setPips(foeTag, n, n); setPips(meTag, myHp); meTag.classList.remove('hidden'); foeTag.classList.remove('hidden');
  play(d, 'attack', { speed: .6 }); sound('roar', 1.2); S.shake = .6; ban('FIGHT!', '', 900); await wait(1, true);
  while (s.hp > 0 && myHp > 0) {
    const ok = await askRing(d, { unit: pat && Math.random() < .5 ? 'all' : L.pool, hard: sv.hard }, true);
    if (ok) { s.hp--; setPips(foeTag, s.hp); await lunge(me, d, s.hp === 0); if (s.hp > 0) await teamHit(d); }
    else { myHp--; setPips(meTag, myHp); await lunge(d, me, myHp === 0); if (myHp === 1) say(tops ? 'Tops' : 'Dash', 'One leaf left! Read it slowly.', 2600); }
  }
  meTag.classList.add('hidden'); foeTag.classList.add('hidden'); me.look = d.look = null;
  if (myHp <= 0) return tired(s);
  // the guard falls
  s.st = 'dead'; d.alive = false; d._fainted = true; play(d, 'death', { speed: 1, hold: true }); sound('smash', .8); setMood(d, 'dead');
  const lst = ensureLayer(sv, L.n); lst.beaten = (lst.beaten || 0) + 1; if (pat) { patrolN++; lst.patrol = (lst.patrol || 0) + 1; } keepNow(); updHud();
  const need = L.strays.need, b = lst.beaten;
  ban(pat ? 'PATROL!' : b <= need ? 'GUARD BEATEN!' : 'WON!', pat ? `${patrolN} beaten today` : b <= need ? `${b} of ${need}` : '', 1500); sound('start'); setMood(me, 'happy', 3);
  await wait(1.4, true);
  await faintPoof(d, .06, true); world.remove(d.root); world.remove(s.alert); s.st = 'gone';
  if (false) await bridgeDown(); // the drawbridges are down from the start (Frank, 28 Dec)
  else if (pat) say(tops ? 'Tops' : 'Dash', ['Good patrol!', 'The valley is safer now.', 'Another one? Let\'s go!'][patrolN % 3], 2400);
  else if (b < need) say(tops ? 'Tops' : 'Dash', ['Good bite, Dash!', 'That\'s another one!', 'They\'re running scared!'][b % 3], 2600);
  if (!alive().length) say(tops ? 'Tops' : 'Dash', 'That was the last guard out here! More come back next time we ride in.', 3200);
  mode = 'ride'; foe = null; setControls(true); hud.classList.remove('hidden'); busy = false; spawnT = 3; calmT = 6;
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
  setControls(false); mode = 'scene'; say(tops ? 'Tops' : 'Dash', `That's five! Look, ${L.boss} has to open the gate!`, 3400);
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
  const ok = await askBox({ unit: L.pool, hard: sv.hard });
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
// ---------------- the boss: three phases in front of his fort (duel, his pack, duel), then you free a friend and the gate behind the fort breaks
const who = () => tops ? 'Tops' : 'Dash';
const STAGES = ['Hatchling', 'Young', 'Adult', 'Titan'], SCALES = [1, 1.28, 1.5, 1.75];
function growDash(k) { const d = sv.dash; d.growth = (d.growth || 0) + k; let up = false;
  while (d.growth >= 1 && STAGES.indexOf(d.stage) < 3) { d.growth -= 1; d.stage = STAGES[STAGES.indexOf(d.stage) + 1]; up = true; }
  if (STAGES.indexOf(d.stage) >= 3) d.growth = Math.min(d.growth, 1);
  if (up) { const s0 = me.root.scale.x, s1 = SCALES[STAGES.indexOf(d.stage)]; tween(.8, q => me.root.scale.setScalar(lerp(s0, s1, eOut(q))), true); sound('grow'); ban('DASH IS GROWING!', d.stage, 1800); fx.ring(ground(me.root.position.clone()).add(V(0, .2, 0)), 0xffd34a); }
  return up; }
// a friend who beats this kind of enemy jumps in too: that hit counts twice
function helper(t) { const ty = t && t.type; if (!ty) return null; if (ty === 'pack') return null; return team.find(f => f.beats === ty) || null; }
async function teamHit(t) { const f = helper(t); if (!f || t._helped) return false; t._helped = true; const from = f.root.position.clone(), heal = myHp < 3; if (heal) { myHp++; setPips(meTag, myHp); }
  ban('SUPER HIT!', heal ? `${f.name} jumps in. Dash gets a leaf back!` : `${f.name} jumps in to help!`, 1300); await lunge(f, t, false); await glide(f, ground(from), .4, 'walk'); return true; }
const ty2word = ty => ({ armour: 'armour', sky: 'flyers', giant: 'giants', pack: 'packs' })[ty] || 'them';
async function duel(t, hp, tag, unit) {
  foe = t; t._helped = false; foeName.textContent = tag || t.name; setPips(foeTag, hp, hp); foeTag.classList.remove('hidden'); meTag.classList.remove('hidden'); setPips(meTag, myHp);
  while (hp > 0 && myHp > 0) { const ok = await askRing(t, { unit: unit || (foe === king || minions.length && king && king.fighting ? 'all' : L.pool), hard: sv.hard || t === rj && TH().hardBoss });
    if (ok) { hp--; setPips(foeTag, Math.max(0, hp)); await lunge(me, t, hp === 0); if (hp > 0) await teamHit(t); }
    else { myHp--; setPips(meTag, myHp); await lunge(t, me, myHp === 0); if (myHp === 1) say(who(), 'One leaf left! Read it slowly.', 2600); } }
  return myHp > 0; }
async function packPhase(ph) {
  minions = []; const c = rj.root.position.clone();
  for (let i = 0; i < ph.n; i++) { const d = ph.make(i); d.type = d.type || 'pack'; d.name = ph.name || (d.name && d.name !== 'Dash' ? d.name : 'Pack raptor'); const T = rightOf(fortU), p = ground(c.clone().addScaledVector(T, -4 - (i % 2) * 3).addScaledVector(fortU, (i - (ph.n - 1) / 2) * 5));
    d.root.position.copy(p); d.root.rotation.y = yawOf(T); setMood(d, 'fierce'); world.add(d.root); minions.push(d); }
  sound('roar', 1.2); await wait(.8, true);
  for (const d of minions) { if (myHp <= 0) break; d.root.rotation.y = yawOf(flat(me.root.position).sub(flat(d.root.position))); await glide(d, ground(me.root.position.clone().addScaledVector(flat(d.root.position).sub(flat(me.root.position)).normalize(), 11)), .5);
    const ok = await duel(d, 1, d.name); if (!ok) break; await faintPoof(d); }
  foe = rj; return myHp > 0; }
async function bossLost() {
  meTag.classList.add('hidden'); foeTag.classList.add('hidden'); ban('DASH IS TIRED', 'Rest at the oasis, then try again.', 1800); setMood(me, 'hurt', 3); play(rj, 'attack', { speed: .5 }); sound('roar', .8); await wait(1.8, true);
  minions.forEach(d => { if (!d.gone) world.remove(d.root); }); minions = [];
  await fade(async () => { rj.root.position.copy(rj.yard[0]); rj.fighting = false; me.root.position.copy(ground(oasisP.clone().add(V(0, 0, 14)))); camYaw = me.root.rotation.y + Math.PI; spd = 0; myHp = 3; foe = null; mode = 'ride'; S.shot = null; });
  say(who(), `Dash rested and feels better. ${L.boss} is still waiting. We can do it!`, 3600); setControls(true); hud.classList.remove('hidden'); busy = false; }
// lost one part of a boss fight: Dash rests a moment and tries that part again, right where he is. Nothing won so far is lost,
// and nobody is sent back to the oasis or the map (Frank, 31 Dec)
async function tiredAgain(who0) {
  meTag.classList.add('hidden'); foeTag.classList.add('hidden'); ban('DASH IS TIRED', 'Take a breath', 1600); setMood(me, 'hurt', 2); sound('roar', .7); await wait(1.6, true);
  minions.forEach(d => { if (!d.gone) world.remove(d.root); }); minions = [];
  await card({ kick: 'Dash is tired', title: 'Try that part again', text: `Dash had a rest and feels better. ${who0} is still here, and everything you won so far stays won. Read each question slowly.`, go: 'Try again' });
  myHp = 3; setMood(me, 'angry'); }
async function bossFight() {
  busy = true; setControls(false); mode = 'scene'; spd = 0; me.base = 'idle'; hud.classList.add('hidden'); myHp = 3;
  const T = rightOf(fortU), arena = ground(gateP.clone().addScaledVector(fortU, 1).addScaledVector(T, -6)); rj.fighting = true; // the band is narrow: fight along it, not out toward the wall
  setShot(gateP.clone().addScaledVector(fortU, 5).addScaledVector(T, 30).add(V(0, 10, 0)), gateP.clone().add(V(0, 6, 0)), .5);
  play(rj, 'attack', { speed: .45 }); sound('roar', .5); S.shake = 1; await wait(1.2, true);
  rj.root.rotation.y = yawOf(fortU); await glide(rj, arena, 1.6, 'walk');
  me.root.position.copy(ground(arena.clone().addScaledVector(T, 13 + rj.len * .3))); me.root.rotation.y = yawOf(T.clone().negate()); rj.root.rotation.y = yawOf(T);
  team.forEach((f, i) => { f.root.position.copy(ground(me.root.position.clone().addScaledVector(T, 6 + i * 4).addScaledVector(fortU, i % 2 ? 4 : -4))); f.root.rotation.y = me.root.rotation.y; });
  me.look = rj.B.head.getWorldPosition(V()); rj.look = me.B.head.getWorldPosition(V()); setMood(me, 'angry'); mode = 'fight'; foe = rj;
  S.shot = null; ban(L.boss.toUpperCase(), rj.title || '', 1600); sound('roar', .6); await wait(1.4, true);
  const ph = TH().phases;
  for (let i = 0; i < ph.length; i++) { say(who(), ph[i].say, 3600); await wait(1.2, true);
    if (i === ph.length - 1 && rj.mask) { rj.mask.visible = false; fx.ring(rj.B.head.getWorldPosition(V()), 0xf0e4c8, 4); sound('smash'); }
    if (i === ph.length - 1 && rj.plates && rj.plates.length) { rj.plates.forEach(q => { if (q.parent && q.parent !== world) { world.attach(q); fx.flyPart(q, V(rand() * 6 - 3, 7, rand() * 6 - 3)); } }); sound('clang'); }
    while (!(ph[i].k === 'pack' ? await packPhase(ph[i]) : await duel(rj, (sv.hard ? 1 : 0) + ph[i].hp, L.boss))) await tiredAgain(L.boss);
    if (i < ph.length - 1) { setMood(rj, 'angry'); play(rj, 'attack', { speed: .6 }); sound('roar', .9); await wait(1, true); } }
  meTag.classList.add('hidden'); foeTag.classList.add('hidden'); me.look = rj.look = null;
  if (TH().twist === 'collar') { // Grumble was a prisoner too: break the collar and he goes home
    slowmo(.2, .8); flash(1); sound('smash'); S.shake = .8; if (rj.collar) { fx.ring(rj.collar.getWorldPosition(V()), 0x8affff, 8); rj.collar.visible = false; }
    setMood(rj, 'happy'); await wait(1.2, true); say(who(), 'The collar is broken! Grumble was the King\'s prisoner too. Look, he\'s himself again!', 4200); await wait(2.4, true);
    say('Grumble', 'Thank you, little ones. I\'m going home.', 3000); rj.root.rotation.y = yawOf(rightOf(fortU)); await glide(rj, ground(rj.root.position.clone().addScaledVector(rightOf(fortU), 70)), 4, 'walk'); world.remove(rj.root); rj.gone = true;
    if (fx.bits.some(b => b.meat)) await eatMeat(.5);
  } else {
    ban('FINISH HIM!', '', 1000); await lunge(me, rj, true); slowmo(.15, .7); flash(.9);
    await faintPoof(rj, .9); }
  ensureLayer(sv, L.n).bossBeaten = true; keepNow();
  await freeFriend(); await gateBreaks();
}
// every beaten enemy (strays, packs, bosses, the King): it faints, Dash scratches it, and it poofs into cartoon meat (Frank, 28 Dec)
async function faintPoof(t, eatK, quick) {
  if (!t._fainted) { t._fainted = true; play(t, 'death', { speed: 1, hold: true }); setMood(t, 'dead'); sound('smash', .8); await wait(1.1, true); }
  const tp = t.root.position.clone(), d = flat(tp).sub(flat(me.root.position)).normalize(), L0 = t.len * (t.root.scale.x || 1);
  setShot(tp.clone().addScaledVector(rightOf(d), L0 * 1.1 + 7).addScaledVector(d, -5).add(V(0, 4 + L0 * .25, 0)), tp.clone().add(V(0, L0 * .2, 0)), .3);
  face2(me, tp); await glide(me, ground(tp.clone().addScaledVector(d, -(L0 * .4 + me.len * .35))), .4, 'run');
  const atk = play(me, 'attack', { speed: 1.3, at: .45 }); await atk.hit;
  sound('rip'); S.shake = .5; flash(.4); const sp = tp.clone().add(V(0, L0 * .2, 0)); try { wound(t, sp, L0 * .06); } catch (e) {} fx.blood(sp, 0, 6, .6); await wait(.6, true);
  sound('pop'); sound('splat', 1.4); S.shake = .5; fx.pop(t, Math.max(4, Math.min(20, Math.round(L0 * .6))), Math.max(.6, L0 * .22)); t.gone = true; await wait(.9, true);
  if (eatK != null) await eatMeat(eatK, quick); else S.shot = null;
}
const face2 = (a, p) => { a.root.rotation.y = yawOf(flat(p).sub(flat(a.root.position))); };
async function eatMeat(k, quick) { const meat = fx.bits.filter(b => b.meat); if (!meat.length) return; const c = V(); meat.forEach(b => c.add(b.m.position)); c.multiplyScalar(1 / meat.length); ground(c);
  if (!quick) say(who(), 'Eat up, Dash! It makes you stronger!', 2600); me.root.rotation.y = yawOf(flat(c).sub(flat(me.root.position))); await glide(me, ground(c.clone().addScaledVector(flat(me.root.position).sub(flat(c)).normalize(), me.len * .6)), .6, 'walk');
  setShot(c.clone().addScaledVector(rightOf(fortU), 12).addScaledVector(fortU, -3).add(V(0, 6, 0)), c.clone().add(V(0, 1.5, 0)), .4);
  for (let i = 0; i < 2; i++) { const atk = play(me, 'attack', { speed: 1.5, at: .45 }); await atk.hit; sound('chomp'); S.shake = .25; await atk.end; }
  sound('slurp'); await fx.suck(() => me.B.head.getWorldPosition(V()), quick ? 1 : 1.4, () => sound('gulp')); await wait(.4, true); growDash(k); keepNow(); await wait(quick ? .5 : 1.6, true); S.shot = null; }
async function freeFriend() {
  const F = TH().frees; if (!F || (sv.freed || []).includes(F.id)) return;
  const d = F.make(); setMood(d, 'scared'); const at0 = ground(fortC.clone().addScaledVector(fortU, -14).addScaledVector(rightOf(fortU), 8)); d.root.position.copy(at0); d.root.rotation.y = yawOf(fortU); world.add(d.root); captive = d;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, 5, 6), std(0x5a3a20)); post.position.copy(at0).addScaledVector(rightOf(fortU), -d.len * .5 - 2).add(V(0, 2.5, 0)); world.add(post);
  const links = []; for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(.45, .12, 5, 10), std(0x3a3a3e, { metalness: .6 })); l.position.copy(post.position).lerp(d.B.neck.getWorldPosition(V()), (i + 1) / 5); l.rotation.y = i * 1.4; world.add(l); links.push(l); }
  me.root.position.copy(ground(at0.clone().addScaledVector(fortU, 12))); me.root.rotation.y = yawOf(fortU.clone().negate()); mode = 'scene';
  setShot(at0.clone().addScaledVector(fortU, 18).addScaledVector(rightOf(fortU), -10).add(V(0, 6, 0)), at0.clone().add(V(0, 2.5, 0)), .5); say(who(), F.line, 4200); await wait(2, true);
  let got = 0; while (got < 2) { const ok = await askBox({ unit: L.pool, hard: sv.hard });
    if (ok) { got++; play(me, 'attack', { speed: 1.2 }); sound('clang'); S.shake = .4; const l = links.pop(); if (l) { fx.ring(l.position, 0xffe08a, 3); world.remove(l); } if (got === 1) { const l2 = links.pop(); l2 && world.remove(l2); } }
    else say(who(), 'The chain held. Try again!', 2200); }
  links.forEach(l => world.remove(l)); setMood(d, 'happy'); play(d, 'jump'); sound('start'); ban('FREED!', F.name, 1800); await wait(1.2, true); say(F.name, F.join, 4200); await wait(2.6, true);
  sv.freed = sv.freed || []; sv.freed.push(F.id); keepNow();
  if (F.beats) { d.beats = F.beats; d.name = F.name; team.push(d); } else { d.root.rotation.y = yawOf(fortU); glide(d, ground(d.root.position.clone().addScaledVector(fortU, 80)), 6, 'walk').then(() => world.remove(d.root)); }
  captive = null; }
async function gateBreaks() {
  const gp = innerDoor.position.clone(); setShot(gp.clone().addScaledVector(fortU, 62).addScaledVector(rightOf(fortU), 26).add(V(0, 48, 0)), gp.clone().add(V(0, 4, 0)), .6); // high up, over the fort, so the gate behind it shows await wait(1, true);
  sound('quake'); S.shake = .6; await tween(.6, k => { innerDoor.setOpen(Math.sin(k * Math.PI * 6) * .03); });
  sound('clang'); await tween(1.4, k => { innerDoor.setOpen(eOut(k)); }); sound('smash'); S.shake = .8; for (let i = 0; i < 8; i++) puff(gp.clone().addScaledVector(fortU, -4).add(V((rand() - .5) * 14, 0, (rand() - .5) * 6)), 4);
  const st = ensureLayer(sv, L.n); st.boss = true; keepNow(); const nx = LAYERS[L.n];
  if (!nx) { ban('THE GATE IS OPEN!', 'The Palace is behind it', 2000); await wait(2, true); S.shot = null; return kingFight(); } ban('THE GATE IS OPEN!', nx ? 'Next: ' + nx.name : 'Next: the Palace', 2200); await wait(2.2, true);
  S.shot = null; mode = 'ride'; busy = false;
  await card({ kick: `${L.boss} is beaten!`, title: nx ? `On to ${nx.name}` : 'On to the Palace', text: nx ? `The gate behind the fort is open. ${nx.name} is next, where ${nx.boss} rules.` : 'The last gate is open. The Desert King is waiting in his Palace.', go: nx ? 'Ride on!' : 'To the map',
    extra: h('button', { class: 'go ghost', onclick: () => { document.querySelector('.start') && document.querySelector('.start').remove(); leave(); } }, 'Map') });
  if (nx && opts.onNext) { keepNow(); stop(); ARRIVE = 'outer'; opts.onNext(nx); } else leave(); }
async function atGate() { if (layerState(sv, L).boss) { if (L.n === 4 && !sv.palace) return kingFight(); return; } if (rj.gone) return; return bossFight(); }

// ---------------- the King's Palace (Frank, 30 Dec: "The palace doesn't feel like a palace"): a walled throne court in sandstone,
// red and gold, with a long carpet between two rows of columns, fire bowls, the King's banners, two gold statues of himself,
// a giant throne on a stepped dais and gold domes over the back wall. The last fight happens on its floor.
let palace = null;
function tileTex() { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#e6c898' : '#d9b27c'; c.fillRect(i * 64, j * 64, 64, 64); }
  c.strokeStyle = '#a07a4a'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 256); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(256, i * 64); c.stroke(); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) { const x = i * 64 + 32, y = j * 64 + 32; c.fillStyle = '#2f8f9a'; c.beginPath(); c.moveTo(x, y - 16); c.lineTo(x + 16, y); c.lineTo(x, y + 16); c.lineTo(x - 16, y); c.closePath(); c.fill(); c.fillStyle = '#e2b23c'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 24); t.anisotropy = 4; return t; }
function crestTex() { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 320; const c = cv.getContext('2d'); c.fillStyle = '#9a1f1a'; c.fillRect(0, 0, 128, 320);
  c.fillStyle = '#e2b23c'; c.fillRect(0, 0, 128, 14); c.fillRect(10, 0, 8, 300); c.fillRect(110, 0, 8, 300);
  c.beginPath(); c.moveTo(30, 150); c.lineTo(30, 100); c.lineTo(46, 124); c.lineTo(64, 84); c.lineTo(82, 124); c.lineTo(98, 100); c.lineTo(98, 150); c.closePath(); c.fill(); c.fillRect(30, 156, 68, 12);
  c.beginPath(); c.arc(64, 210, 22, 0, 7); c.fill(); c.fillStyle = '#9a1f1a'; c.beginPath(); c.arc(64, 210, 13, 0, 7); c.fill(); // a claw ring
  c.fillStyle = '#e2b23c'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(i * 32, 300); c.lineTo(i * 32 + 16, 320); c.lineTo(i * 32 + 32, 300); c.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
function buildPalace() {
  const g = new THREE.Group(); g.position.copy(PAL); world.add(g); palace = { g, fires: [], lights: [] };
  const stone = std(0xe8cfa0), trim = std(0xb98a5a), dark = std(0x5a3a28), red = std(0x9a1f1a), gold = std(0xe2b23c, { metalness: .65, roughness: .35 }), teal = std(0x2f8f9a);
  const add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const box = (w, hh, d, m, x, y, z, ry) => add(new THREE.BoxGeometry(w, hh, d), m, x, y, z, ry);
  // floor and carpet
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(140, 210), new THREE.MeshStandardMaterial({ map: tileTex(), roughness: .75 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .02, 5); fl.receiveShadow = true; fl.userData.noFade = true; g.add(fl);
  box(11, .12, 140, red, 0, .07, 30).userData.noFade = true; [-1, 1].forEach(sd => box(.7, .14, 140, gold, sd * 5.8, .08, 30).userData.noFade = true);
  // the dais: steps up to the throne platform
  for (let i = 0; i < 6; i++) { const z0 = -46 - i * 2, hh = DAIS * (i + 1) / 6; box(68, hh, 2.05, i % 2 ? trim : stone, 0, hh / 2, z0 - 1).userData.noFade = true; }
  box(68, DAIS, 40, stone, 0, DAIS / 2, -78).userData.noFade = true; box(13, .12, 40, red, 0, DAIS + .07, -78).userData.noFade = true;
  for (let i = 0; i < 6; i++) box(11, .1, 2.05, red, 0, DAIS * (i + 1) / 6 + .06, -47 - i * 2).userData.noFade = true;
  [-1, 1].forEach(sd => { box(2.4, DAIS + 2.4, 14, trim, sd * 35, (DAIS + 2.4) / 2, -52); add(new THREE.SphereGeometry(1.6, 10, 8), gold, sd * 35, DAIS + 3.6, -46); });
  // the throne: a big seat with a tall back, a gold crown on top and a red cushion
  const th = new THREE.Group(); th.position.set(0, DAIS, -88); g.add(th); const tb = (w, hh, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); o.position.set(x, y, z); o.castShadow = true; th.add(o); return o; };
  tb(20, 7, 12, gold, 0, 3.5, 0); tb(17, 1.6, 10, red, 0, 7.6, .6); tb(20, 26, 3, gold, 0, 13, -5.5); tb(15, 20, .6, red, 0, 14, -3.9);
  [-1, 1].forEach(sd => { tb(2.6, 5, 12, gold, sd * 10.6, 9.5, 0); const k = new THREE.Mesh(new THREE.SphereGeometry(1.8, 10, 8), gold); k.position.set(sd * 10.6, 12.6, 5.4); th.add(k); });
  for (let i = -2; i <= 2; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(1.6, 7 - Math.abs(i) * 1.4, 6), gold); sp.position.set(i * 4, 28.5 - Math.abs(i) * .7, -5.5); th.add(sp); const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.9, 0), std(i ? 0x2f8f9a : 0xc0281e, { metalness: .3, roughness: .2 })); gem.position.set(i * 4, 25.6, -3.8); th.add(gem); }
  palace.throne = th;
  // gold heaps beside the throne
  for (let i = 0; i < 14; i++) { const sd = i % 2 ? 1 : -1, r = 1 + Math.random() * 1.6; add(new THREE.DodecahedronGeometry(r, 0), gold, sd * (15 + Math.random() * 8), DAIS + r * .4, -86 + Math.random() * 10).scale.y = .55; }
  // two gold statues of the King himself, roaring, on plinths
  [-1, 1].forEach(sd => { box(10, 4, 10, trim, sd * 26, DAIS + 2, -72); const st = makeDino('trex', { len: 12 }); st.meshes.forEach(m => { m.material = gold; });
    if (st.acts.attack) { st.acts.attack.reset(); st.acts.attack.setLoop(THREE.LoopOnce, 1); st.acts.attack.clampWhenFinished = true; st.acts.attack.setEffectiveWeight(1); st.acts.attack.play(); st.mixer.update(.55); }
    st.root.position.set(sd * 26, DAIS + 4, -72); st.root.rotation.y = sd * -.35; st.frozen = true; g.add(st.root); });
  // the back wall, a gold sun disc over the throne, and gold domes over the wall
  box(140, 48, 6, stone, 0, 24, -101); box(140, 3, 7, trim, 0, 46, -101); for (let i = -6; i <= 6; i++) box(4, 4, 6.5, stone, i * 10.6, 50, -101);
  const disc = add(new THREE.TorusGeometry(15, 1.6, 8, 40), gold, 0, 38, -97.5); disc.castShadow = false; add(new THREE.CircleGeometry(13.5, 32), red, 0, 38, -97.8);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, ray = add(new THREE.ConeGeometry(1.2, 6, 4), gold, Math.cos(a) * 19, 38 + Math.sin(a) * 19, -97.6); ray.rotation.z = a - Math.PI / 2; }
  [[-42, 74, 13], [0, 90, 18], [42, 74, 13]].forEach(([x, hh, r]) => { add(new THREE.CylinderGeometry(r, r * 1.08, hh, 12), stone, x, hh / 2, -118); add(new THREE.CylinderGeometry(r * 1.08, r * 1.08, 2.4, 12), trim, x, hh, -118);
    const dm = add(new THREE.SphereGeometry(r * 1.05, 16, 10), gold, x, hh + r * .55, -118); dm.scale.y = 1.25; add(new THREE.ConeGeometry(r * .22, r * 1.3, 8), gold, x, hh + r * 2.1, -118);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; add(new THREE.BoxGeometry(2.4, 6, 1), dark, x + Math.cos(a) * r * 1.01, hh * .72, -118 + Math.sin(a) * r * 1.01, -a + Math.PI / 2); } });
  // side walls with dark windows and the King's banners, and two rows of columns in front of them under a roofed walk
  const tex = crestTex(), cloth = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: .9 });
  [-1, 1].forEach(sd => { box(6, 36, 200, stone, sd * 68, 18, 0); box(7, 2.4, 200, trim, sd * 68, 35, 0);
    for (let z = -80; z <= 90; z += 17) { box(.6, 9, 5, dark, sd * 64.8, 22, z); const b = new THREE.Mesh(new THREE.PlaneGeometry(6, 15), cloth); b.position.set(sd * 64.6, 12, z + 8.5); b.rotation.y = -sd * Math.PI / 2; g.add(b); }
    box(22, 1.6, 196, std(0xd9b886), sd * 56, 27.4, 2); box(1.2, 3, 196, gold, sd * 45.4, 26.4, 2);
    for (let z = -40; z <= 96; z += 14) { box(5.6, 1.6, 5.6, trim, sd * 46, .8, z); add(new THREE.CylinderGeometry(1.9, 2.2, 23, 12), stone, sd * 46, 13, z); add(new THREE.CylinderGeometry(3.2, 1.9, 2.2, 12), gold, sd * 46, 25.4, z);
      for (let k = 0; k < 4; k++) add(new THREE.BoxGeometry(.5, 21, .5), trim, sd * 46 + Math.cos(k * Math.PI / 2) * 1.95, 12.5, z + Math.sin(k * Math.PI / 2) * 1.95); } });
  // the gate you come in by, behind you: two towers, an arch, open doors
  [-1, 1].forEach(sd => { box(46, 30, 7, stone, sd * 42, 15, 104); add(new THREE.CylinderGeometry(7, 7.6, 40, 10), stone, sd * 21, 20, 104); add(new THREE.ConeGeometry(8.4, 11, 10), gold, sd * 21, 45.5, 104);
    const dr = box(8, 20, 1, std(0x6b4426), sd * 13, 10, 99); dr.rotation.y = sd * 1.2; });
  box(28, 8, 8, stone, 0, 26, 104); box(28, 1.6, 8.4, gold, 0, 22, 104);
  // fire bowls along the carpet, and warm lights by the throne
  const fireM = new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: .9 }), fireM2 = new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: .95 });
  [[-15, -30], [15, -30], [-15, 8], [15, 8], [-15, 46], [15, 46], [-15, 84], [15, 84], [-30, -64], [30, -64]].forEach(([x, z]) => { const y0 = palaceY(PAL.x + x, PAL.z + z);
    add(new THREE.CylinderGeometry(.8, 1.4, 5, 8), dark, x, y0 + 2.5, z); add(new THREE.CylinderGeometry(2.4, 1.2, 1.6, 12), gold, x, y0 + 5.6, z);
    const f = new THREE.Group(); f.position.set(x, y0 + 6.2, z); const a = new THREE.Mesh(new THREE.ConeGeometry(1.8, 4, 7), fireM), b = new THREE.Mesh(new THREE.ConeGeometry(1, 2.6, 6), fireM2); a.position.y = 2; b.position.y = 1.4; f.add(a, b); g.add(f); palace.fires.push(f); });
  [-1, 1].forEach(sd => { const l = new THREE.PointLight(0xffa860, 60, 70, 1.6); l.position.set(sd * 20, DAIS + 14, -60); g.add(l); palace.lights.push(l); });
  g.traverse(o => { if (o.isMesh && o.material === fireM) o.userData.noFade = true; }); palace.fires.forEach(f => f.traverse(o => { o.userData.noFade = true; }));
  g.updateMatrixWorld(true); collectOcc();
}
function palaceTick(dt) { if (!palace) return; palace.fires.forEach((f, i) => { const k = 1 + Math.sin(T0 * 13 + i * 1.7) * .12 + Math.sin(T0 * 7.3 + i) * .08; f.scale.set(1 / k, k, 1 / k); f.rotation.y += dt * 2; });
  palace.lights.forEach((l, i) => { l.intensity = 60 + Math.sin(T0 * 9 + i * 2) * 8; }); }
const PP = (x, z) => ground(PAL.clone().add(V(x, 0, z)));
// a beaten dino that should stand again: take the held faint pose off, slowly, and go back to idle
async function standUp(d, dur = .6) { const held = Object.entries(d.acts).filter(([n, a]) => !['idle', 'walk', 'run'].includes(n) && (a.isRunning() || a.getEffectiveWeight() > 0));
  held.forEach(([, a]) => { a._tok = (a._tok || 0) + 1; }); d.waits = []; d.one = null; d.base = 'idle';
  ['idle', 'walk', 'run'].forEach(n => { const a = d.acts[n]; if (a) { a.setLoop(THREE.LoopRepeat, Infinity); a.clampWhenFinished = false; if (!a.isRunning()) a.play(); } });
  await tween(dur, k => held.forEach(([, a]) => a.setEffectiveWeight(1 - k)), true); held.forEach(([, a]) => { a.stop(); a.setEffectiveWeight(1); }); }
// ---------------- the Desert King: out of the broken last gate. Four phases (one for each friend), then the Titan twist, a hard round 2 and the team charge
let king = null;
async function kingFight(o = {}) {
  busy = true; setControls(false); mode = 'scene'; spd = 0; me.base = 'idle'; hud.classList.add('hidden'); myHp = 3; arrow.visible = false;
  if (!palace) buildPalace();
  const U = V(0, 0, 1), T = V(1, 0, 0), arena = PP(0, -16);
  if (!king) { king = A.makeKingFighter(); world.add(king.root); }
  await standUp(king, .01); king._fainted = false; king.root.visible = true; king.gone = false; king.root.scale.setScalar(1); king.type = null;
  king.root.position.copy(PP(0, -72)); king.root.rotation.y = yawOf(U); setMood(king, 'proud'); rj = king; rj.fighting = true; rj.yard = [arena]; rj.wi = 0;
  // through the broken gate and into the Palace: Dash and the team walk in up the long carpet
  await fade(async () => { me.root.position.copy(PP(0, 92)); me.root.rotation.y = yawOf(U.clone().negate()); camYaw = me.root.rotation.y + Math.PI;
    team.forEach((f, i) => { f.root.position.copy(PP((i % 2 ? 1 : -1) * (5 + i * 2), 100 + i * 3)); f.root.rotation.y = me.root.rotation.y; });
    setShot(PP(0, 112).add(V(0, 7, 0)), PP(0, -60).add(V(0, 16, 0)), 0); });
  ban("THE KING'S PALACE", 'The throne room of the desert', 2400); sound('quake'); glide(me, PP(0, 60), 4.2, 'walk'); team.forEach((f, i) => glide(f, PP((i % 2 ? 1 : -1) * (5 + i * 2), 68 + i * 3), 4.2, 'walk'));
  setShot(PP(-30, 40).add(V(0, 30, 0)), PP(0, -60).add(V(0, 12, 0)), 2.2); await wait(2.4, true);
  say(who(), 'Wow… gold everywhere. Look at the size of that throne!', 2800); await wait(1.8, true);
  // the King, by his throne
  setShot(PP(16, -30).add(V(0, 14, 0)), king.root.position.clone().add(V(0, 9, 0)), .8); await wait(1, true);
  play(king, 'attack', { speed: .4 }); sound('roar', .45); S.shake = 1.2; await wait(1.4, true);
  say('The Desert King', 'So, little ranger. You came all the way into my Palace.', 3600); await wait(3.4, true);
  say('The Desert King', 'Dinos should WORK for a king, not play! Now I will show you a REAL king!', 3800);
  setShot(PP(-26, -6).add(V(0, 10, 0)), PP(0, -40).add(V(0, 8, 0)), 1.2); const myP = PP(0, -16 + 14 + king.len * .3);
  // he comes down the steps while Dash runs up the carpet to meet him
  await Promise.all([glide(king, arena, 3.2, 'walk'), glide(me, myP, 3.2, 'run'), ...team.map((f, i) => glide(f, ground(myP.clone().addScaledVector(U, 6 + i * 4).addScaledVector(T, i % 2 ? 5 : -5)), 3.2, 'run'))]);
  me.root.rotation.y = yawOf(U.clone().negate()); king.root.rotation.y = yawOf(U); team.forEach(f => { f.root.rotation.y = me.root.rotation.y; });
  S.shot = null; mode = 'fight'; foe = king; ban('THE DESERT KING', 'The last fight', 1800); await wait(1.6, true);
  const PH = [
    { k: 'duel', hp: 3, type: 'armour', say: 'He put on his gold war plates! Brick, help us!' },
    { k: 'pack', n: 3, name: 'Skyclaw', make: i => A.makeSkyclaw(i), say: 'He called his Skyclaws! Spike, swat them down!' },
    { k: 'pack', n: 3, name: 'Guard raptor', make: i => A.makeGuardRaptor(i), say: 'His Guard is coming! Dash, you beat packs!' },
    { k: 'duel', hp: 3, type: 'giant', say: 'He stood up to his full height! Bo, you beat giants!' }];
  for (const ph of (o.titan ? [] : PH)) { say(who(), ph.say, 3600); await wait(1.2, true); king.type = ph.type || null;
    if (ph.type === 'giant') await tween(.8, q => king.root.scale.setScalar(lerp(1, 1.2, eOut(q))), true);
    while (!(ph.k === 'pack' ? await packPhase(ph) : await duel(king, (sv.hard ? 1 : 0) + ph.hp, 'The Desert King', 'all'))) await tiredAgain('The King');
    setMood(king, 'angry'); play(king, 'attack', { speed: .6 }); sound('roar', .8); await wait(.8, true); }
  // the twist: he falls… then sucks up the meat of his beaten guards and grows into the Titan King (he only eats beaten ones)
  meTag.classList.add('hidden'); foeTag.classList.add('hidden'); setMood(king, 'hurt', 2); play(king, 'death', { speed: .8, hold: true }); sound('smash'); S.shake = .7; await wait(1.6, true);
  say(who(), 'We did it! He\'s down!', 2400); await wait(2, true);
  await standUp(king, .8); setMood(king, 'fierce'); say('The Desert King', 'Not yet! My beaten guards will make me STRONGER!', 3600); await wait(1.2, true);
  setShot(king.root.position.clone().addScaledVector(T, 24).addScaledVector(U, 8).add(V(0, 9, 0)), king.root.position.clone().add(V(0, 8, 0)), .5);
  sound('slurp'); await fx.suck(() => king.B.head.getWorldPosition(V()), 2, () => sound('gulp'));
  sound('grow'); flash(.8); await tween(1.4, q => king.root.scale.setScalar(lerp(1.2, 1.7, eOut(q))), true); play(king, 'attack', { speed: .4 }); sound('roar', .4); S.shake = 1.4;
  ban('THE TITAN KING!', 'Round 2: hard questions', 2400); await wait(2.4, true); S.shot = null; king.type = null;
  myHp = 3; say(who(), 'He\'s so big! Every question is harder now. Read slowly. We can do it together!', 4200); await wait(2, true);
  foe = king; foeName.textContent = 'The Titan King'; let hp = 4; setPips(foeTag, hp, hp); foeTag.classList.remove('hidden'); meTag.classList.remove('hidden'); setPips(meTag, myHp);
  for (;;) { while (hp > 0 && myHp > 0) { const ok = await askRing(king, { unit: 'all', hard: true });
      if (ok) { hp--; setPips(foeTag, hp); await lunge(me, king, false); } else { myHp--; setPips(meTag, myHp); await lunge(king, me, myHp === 0); } }
    if (myHp > 0) break; await tiredAgain('The Titan King'); foe = king; setPips(foeTag, hp, 4); setPips(meTag, myHp); foeTag.classList.remove('hidden'); meTag.classList.remove('hidden'); } // his hits so far stay
  meTag.classList.add('hidden'); foeTag.classList.add('hidden');
  // the team charge: everyone at once
  ban('TEAM CHARGE!', team.map(f => f.name).concat('Dash').join(' + '), 1800); sound('roar', 1.2);
  await Promise.all([lunge(me, king, true), ...team.map((f, i) => wait(.15 * (i + 1), true).then(() => lunge(f, king, true)))]);
  slowmo(.15, 1); flash(1); king._fainted = false;
  await faintPoof(king, 1); sv.palace = true; keepNow(); ban('THE DESERT KING IS BEATEN!', 'Everyone can go home', 2600); sound('start'); await wait(2.6, true);
  busy = false; mode = 'ride';
  await card({ kick: 'You did it!', title: 'Everyone is home!', text: `The Desert King is beaten, Ranger ${ranger0()}. All the dinos are free and on their way home to the valley. The desert stays open for rides.`, go: 'Back to the valley',
    extra: h('button', { class: 'go ghost', onclick: () => { document.querySelector('.start') && document.querySelector('.start').remove(); outOfPalace().then(() => { setControls(true); hud.classList.remove('hidden'); }); } }, 'Keep riding') });
  rideHome(); }
// back out of the Palace, onto the forest floor in front of the broken last gate
function outOfPalace() { return fade(async () => { me.root.position.copy(ground(gateP.clone().addScaledVector(fortU, 14))); me.root.rotation.y = yawOf(fortU.clone().negate()); camYaw = me.root.rotation.y + Math.PI; spd = 0;
  team.forEach((f, i) => { f.root.position.copy(ground(me.root.position.clone().addScaledVector(fortU, 8 + i * 5).addScaledVector(rightOf(fortU), (i % 2 ? 5 : -5)))); f.root.rotation.y = me.root.rotation.y; }); mode = 'ride'; S.shot = null; keepNow(); }); }
const ranger0 = () => { try { return (JSON.parse(localStorage.getItem('dinoValley.v1')) || {}).name || ''; } catch { return ''; } };
async function kingLost() {
  meTag.classList.add('hidden'); foeTag.classList.add('hidden'); ban('DASH IS TIRED', 'Rest at the oasis, then try again.', 1800); play(king, 'attack', { speed: .5 }); sound('roar', .6); await wait(1.8, true);
  minions.forEach(d => { if (!d.gone) world.remove(d.root); }); minions = [];
  await fade(async () => { king.root.visible = false; king.root.scale.setScalar(1); rj.fighting = false; standUp(king, .01); me.root.position.copy(ground(oasisP.clone().add(V(0, 0, 14)))); spd = 0; myHp = 3; foe = null; mode = 'ride'; S.shot = null; });
  say(who(), 'Dash rested. The King is waiting at the gate. Let\'s try again!', 3600); setControls(true); hud.classList.remove('hidden'); busy = false; }
function places(dt) {
  const mp = me.root.position, st = layerState(sv, L);
  const nearO = mp.distanceTo(oasisP) < 15; if (nearO && !oasisOn) { oasisBox.classList.remove('hidden'); keepNow(); } if (!nearO && oasisOn) oasisBox.classList.add('hidden'); oasisOn = nearO;
  for (const c of cages) { c.cool = Math.max(0, c.cool - dt); if (!c.open && !c.cool && mp.distanceTo(c.p) < 10) { openCage(c); return; } }
  nagT = Math.max(0, nagT - dt);
  if (st.fortOpen && !st.boss && !rj.gone && mp.distanceTo(gateP) < 9) { atGate(); return; }
  if (st.boss && flat(mp).distanceTo(flat(innerP)) < 8) { // through the open gate
    if (L.n < 4 && opts.onNext) { keepNow(); stop(); ARRIVE = 'outer'; opts.onNext(LAYERS[L.n]); return; }
    if (L.n === 4 && !sv.palace) { kingFight(); return; }
    if (!nagT) { nagT = 10; say(who(), 'The Palace is quiet now. The King is gone!', 2600); } }
  if (!st.fortOpen && mp.distanceTo(fortC) < 44 && !nagT) { nagT = 12; const left = L.strays.need - st.beaten; say(tops ? 'Tops' : 'Dash', `The drawbridge is up. Beat ${left} more guard${left === 1 ? '' : 's'} first!`, 3200); }
  if (outerOpen && flat(mp).distanceTo(flat(outerP)) < 8 && opts.onNext) { keepNow(); stop(); ARRIVE = 'inner'; opts.onNext(LAYERS[L.n - 2]); return; } // back out the way you came
  if (mp.z > 6 && angleOf(mp.x, mp.z) > 150) leave(); // rode out of the open west end, back to the sand flats
}

// ---------------- progress: fog, position, saving
function where() { const p = me.root.position.z > PAL.z - 260 ? ground(gateP.clone().addScaledVector(fortU, 14)) : me.root.position, r = Math.hypot(p.x, p.z); return { n: L.n, a: +clamp(angleOf(p.x, p.z), 4, 176).toFixed(1), f: +clamp((r - L.r0) / (L.r1 - L.r0), .12, .88).toFixed(2) }; }
function keepNow() { sv.pos = where(); opts.save && opts.save(); dirty = false; saveT = 0; }
function updHud() { const st = layerState(sv, L); hudName.textContent = L.name; prog.querySelector('small').textContent = st.boss ? 'Patrol' : 'Guards beaten';
  if (st.boss) setPips(prog, patrolN % 5 || (patrolN ? 5 : 0), 5); else setPips(prog, Math.min(st.beaten, L.strays.need), L.strays.need); hudFree.textContent = `${(sv.freed || []).length} / ${FREED_TOTAL} dinos freed`; }
function leave() { if (leaving || busy) return; leaving = true; keepNow(); stop(); opts.onLeave && opts.onLeave(); }
function rideHome() { if (busy) return; keepNow(); stop(); location.href = '../'; }
function stop() { clearFade(); FR.on = false; setControls(false); hint.classList.add('hidden'); hud.classList.add('hidden'); oasisBox.classList.add('hidden'); meTag.classList.add('hidden'); foeTag.classList.add('hidden'); mode = 'idle'; S.update = null; S.camFn = null; me = null; }

// ---------------- every frame
function update(dt, rdt) {
  T0 += rdt; if (!me) return;
  if (mode === 'ride' && controls && !busy) { ride(dt); places(dt); } if (!me) return;
  if (FR.on) ringTick(dt); if (mode === 'fight' && foe) occTick(dt); else if (faded.size) clearFade();
  // the guards were all put out when you rode in (a fixed number for this visit): none come back until you ride in again (Frank, 30 Dec)
  const riding = mode === 'ride' && !busy;
  if (riding) calmT = Math.max(0, calmT - dt);
  for (const s of strays) { if (s.st === 'gone') continue; if (riding && s.st !== 'dead') strayTick(s, dt); if (busy && !riding) { /* frozen while a fight or a scene plays */ }
    if (s.d.root.position.distanceTo(me.root.position) < 160) { updateDino(s.d, dt); tickWaits(s.d); } }
  // friends you freed ride along behind Dash
  team.forEach((f, i) => { if (f.busyHit) return; const back = facing(me).multiplyScalar(-(8 + i * 5)).addScaledVector(rightOf(facing(me)), (i % 2 ? 1 : -1) * 5), want = ground(me.root.position.clone().add(back)), d = flat(want).sub(flat(f.root.position)), l = d.length();
    if (mode === 'ride' && l > 2) { f.root.rotation.y = angLerp(f.root.rotation.y, yawOf(d), Math.min(1, dt * 4)); f.root.position.addScaledVector(facing(f), Math.min(l * 2, 20) * dt); keepIn(f.root.position, 4); ground(f.root.position); f.base = l > 8 ? 'run' : 'walk'; } else if (mode === 'ride') f.base = 'idle';
    if (l > 60) f.root.position.copy(want); updateDino(f, dt); tickWaits(f); });
  A.flap(T0, [rj, ...strays.map(q => q.d), ...minions]);
  // the boss paces his yard; the door guards watch you
  if (!rj.gone && !rj.fighting && rj.root.position.distanceTo(me.root.position) < 220) { const t = rj.yard[rj.wi], d = flat(t).sub(flat(rj.root.position));
    if (d.length() < 1.5) rj.wi = (rj.wi + 1) % rj.yard.length; else if (mode !== 'scene') { rj.root.rotation.y = angLerp(rj.root.rotation.y, yawOf(d), Math.min(1, dt * 1.2)); rj.root.position.addScaledVector(facing(rj), 2.2 * dt); ground(rj.root.position); rj.base = 'walk'; }
    updateDino(rj, dt); tickWaits(rj); guards.forEach(g => { g.look = me.root.position.distanceTo(g.root.position) < 70 ? me.B.head.getWorldPosition(V()) : null; updateDino(g, dt); tickWaits(g); }); }
  if (rj.fighting && !rj.gone) { updateDino(rj, dt); tickWaits(rj); } minions.forEach(d => { if (!d.gone) { updateDino(d, dt); tickWaits(d); } }); if (captive) updateDino(captive, dt);
  cages.forEach(c => { if (c.kids.length && c.p.distanceTo(me.root.position) < 120) c.kids.forEach(d => updateDino(d, dt)); }); runners.forEach(d => updateDino(d, dt));
  updateDino(me, dt); tickWaits(me); if (tops && tops.root.parent) { tops.look = foe ? foe.B.head.getWorldPosition(V()) : null; updateDino(tops, dt); }
  if (rider.mode === 'ride') rider.root.scale.setScalar(1 / me.root.scale.x);
  updateRider(rider, dt, { stride: me.stride || 0, speed: mode === 'ride' ? spd / 10 : 0 });
  // the guide arrow
  const tg = mode === 'ride' && !busy ? target() : null; arrow.visible = !!tg;
  if (tg) { const mp = me.root.position, dir = flat(tg).sub(flat(mp)), dd = dir.length(); dir.normalize(); arrow.position.copy(mp).addScaledVector(dir, 5 + Math.sin(T0 * 5) * .5).add(V(0, me.len * me.root.scale.x * .9 + 1.6, 0)); arrow.rotation.y = yawOf(dir) + Math.PI; arrow.scale.setScalar(dd < 25 ? 1 : 1.35); }
  (world.userData.flags || []).forEach((f, i) => { f.rotation.y = Math.sin(T0 * 2 + i) * .25; });
  puffs.forEach(q => { if (q.life <= 0) return; q.life -= dt * 1.4; q.s.material.opacity = Math.max(0, q.life) * .7; q.s.scale.setScalar(q.size * (1.8 - q.life)); q.s.position.y += dt * .8; if (q.life <= 0) q.s.visible = false; });
  // the map's fog lifts where you ride; where you are is saved every few seconds
  if (mode === 'ride') { saveT += dt; if (saveT > .5 && reveal(sv, L.n, angleOf(me.root.position.x, me.root.position.z))) dirty = true; if (dirty && saveT > 4) keepNow(); }
  palaceTick(dt); S.sunAt.copy(me.root.position); fx.update(dt);
}

// ---------------- start a layer
export async function runLayer(layer, save, o = {}) {
  L = layer; sv = save; opts = o; king = null; palace = null; patrolN = 0; leaving = false; busy = false; myHp = 3; team = []; minions = []; captive = null; spawned = 0; spawnT = 8; calmT = 0; strays = []; cages = []; guards = []; puffs = []; runners = []; foe = null; mode = 'idle'; T0 = 0; oasisOn = false;
  world = newWorld(); world.userData.flags = []; world.userData.solid = []; S.groundY = groundY;
  setLook({ top: 0x4f7fc2, mid: 0xd9b48e, hor: 0xf0b27a, fog: [140, 620], hemiC: [0xfff0d8, 0x9a5a3c, 1.3], sunC: [0xffd8a0, 2.7], ...(THEMES[L.n] || THEMES[1]).look });
  A.ARMY.scene = world;
  fx = new FX(world, groundY); fx.skin = 0x4a2418; alertTpl = makeAlertTex();
  buildGround(); buildWalls(); buildFort(); buildOasis(); buildCages(); buildDecor(); arrow = makeArrow(); collectOcc(); faded.clear(); FR.on = false;
  if (layerState(sv, L).boss) { rj.gone = true; rj.root.visible = false; guards.forEach(g => g.root.visible = false); }
  ({ me, rider, tops } = makeDash(sv.dash.stage, (sv.freed || []).includes('tops'))); world.add(me.root); me.root.scale.setScalar(SCALES[Math.max(0, STAGES.indexOf(sv.dash.stage))] || 1);
  [['brick', A.makeBrick, 'armour', 'Brick'], ['spike', A.makeSpike, 'sky', 'Spike'], ['bo', A.makeBo, 'giant', 'Bo']].forEach(([id, mk, beats, nm]) => { if (!(sv.freed || []).includes(id)) return; const f = mk(); f.beats = beats; f.name = nm; setMood(f, 'happy'); world.add(f.root); team.push(f); });
  const pos = sv.pos && sv.pos.n === L.n ? sv.pos : { a: L.enter - 3, f: .5 }; me.root.position.copy(ground(inBand(pos.a, pos.f)));
  me.root.rotation.y = yawOf(flat(inBand(pos.a - 8, .5)).sub(flat(me.root.position)));
  // came through a gate: start just past it, facing on
  if (ARRIVE === 'outer' && outerP) { const u = flat(outerP).normalize(); me.root.position.copy(ground(outerP.clone().addScaledVector(u, -16))); me.root.rotation.y = yawOf(u.clone().negate()); }
  if (ARRIVE === 'inner' && layerState(sv, L).boss) { me.root.position.copy(ground(innerP.clone().addScaledVector(fortU, 16))); me.root.rotation.y = yawOf(fortU); }
  ARRIVE = null; camYaw = me.root.rotation.y + Math.PI; reveal(sv, L.n, pos.a);
  team.forEach((f, i) => { f.root.position.copy(ground(me.root.position.clone().addScaledVector(facing(me), -8 - i * 5).addScaledVector(rightOf(facing(me)), (i % 2 ? 5 : -5)))); f.root.rotation.y = me.root.rotation.y; });
  window.__layer = { king: o => kingFight(o), toGate: () => { me.root.position.copy(ground(gateP.clone().addScaledVector(fortU, 14))); me.root.rotation.y = yawOf(fortU.clone().negate()); }, state: () => ({ mode, busy, myHp, foe: foe && foe.name, team: team.map(f => f.name) }), geo: () => { const r = v => v && [Math.round(v.x), Math.round(v.z), Math.round(Math.hypot(v.x, v.z)), Math.round(angleOf(v.x, v.z))]; return { r0: L.r0, r1: L.r1, fort: L.fort, fortC: r(fortC), gateP: r(gateP), me: r(me.root.position), rj: r(rj.root.position), cam: r(camP), fortU: [fortU.x.toFixed(2), fortU.z.toFixed(2)] }; } }; // for tests
  S.update = update; S.camFn = () => mode === 'ride' ? rideCam() : mode === 'fight' && foe ? fightCam() : null;
  { const m = me.root.position, f = facing(me); setShot(m.clone().addScaledVector(f, 9).addScaledVector(rightOf(f), 5).add(V(0, 3.5, 0)), m.clone().add(V(0, 2.8, 0)), 0); }
  // this visit's guards, spread out over the land and wandering at their posts; one of them not too far off, so there's no hunting around
  postGuards(layerState(sv, L).boss ? 4 : 6);
  updHud(); const st = ensureLayer(sv, L.n), first = !st.seen; st.seen = true; keepNow();
  if (o.palace) { S.shot = null; return kingFight(typeof o.palace === 'object' ? o.palace : {}); } // straight in from the Palace on the map
  if (layerState(sv, L).boss && !(L.n === 4 && !sv.palace)) await card({ kick: 'Patrol', title: L.name, text: `${L.boss} is beaten, but the King sent more guards. Beat as many as you like. Each one asks 3 questions, from everything you have learned.`, go: 'Patrol!' });
  else if (first) await card({ kick: 'Layer ' + L.n, title: L.name, text: `The King's guards roam the ${L.short}, and ${L.boss}'s drawbridge is down. Ride to the fort whenever you like, and fight guards on the way for practice. Tops' arrow shows the way. The oasis is your rest stop and the way home.`, go: 'Ride!' });
  sound('start'); S.shot = null; mode = 'ride'; setControls(true); hud.classList.remove('hidden'); if (!AUTO) hint.classList.remove('hidden');
  say(tops ? 'Tops' : 'Dash', first ? `The fort is open! Follow my arrow to ${L.boss}.` : `Back in the ${L.short}. Follow my arrow!`, 3400);
}
