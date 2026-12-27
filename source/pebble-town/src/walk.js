// The walking avatar: Qin's own person in town. Tap the ground (or a place, building or person) and she walks there; or hold the joystick / arrow keys.
// Walking works across the main island, over the river bridge and the rope bridges, and on the islands.
import { T, ISLES, BR, blobR, setWalkHook, setFollow, groundHit, camYaw, isFlying, trainStop, trainBoard, trainAlight, callTrain } from './town3d.js';
import * as F from './folk.js';
import { S, save, h, sfx, pip, say } from './core.js';
import * as WBR from './wordbridge.js';

const { THREE } = T;
const SPEED = 5.4, CELL = 0.7, CLEAR = 0.5;
let hooks = { busy: () => false, onPick: () => { }, onPerson: () => { } };

// ---------------------------------------------------------------- what she looks like
export const SHIRTS = [0xFFC94A, 0xEF5B4C, 0xF49AA4, 0x4FB3D9, 0x3E9B5C, 0x7A5BA6, 0xF08A2E, 0xFFFDF4];
export const PANTS = [0x3B4A6B, 0x55595F, 0x6B4A33, 0x2E2A4F, 0x3E9B5C, 0xC2513F];
export const HAIRC = [0x2E2A4F, 0x6B4A33, 0xD9A441, 0x9C3B2E, 0x55595F, 0xF49AA4, 0x4FB3D9];
export const STYLES = [['none', 'Short hair', 0], ['bun', 'Bun', 0], ['bow', 'Bow', 0], ['cap', 'Cap', 0], ['hat', 'Brim hat', 15], ['straw', 'Straw hat', 15], ['beret', 'Beret', 15], ['goggles', 'Goggles', 15], ['chef', 'Chef hat', 20], ['sailor', 'Sailor hat', 20], ['helmet', 'Builder hat', 20], ['top', 'Top hat', 25]];
const FREE = STYLES.filter(s => !s[2]).map(s => s[0]);
export function me() {
  if (!S.me) S.me = { skin: F.SKINS[1], hair: HAIRC[0], pants: PANTS[0], shirt: SHIRTS[0], hat: 'bun', own: FREE.slice() };
  S.me.own = [...new Set([...(S.me.own || []), ...FREE])]; return S.me;
}

// ---------------------------------------------------------------- where she can stand
// river x by z, sampled once (riverXAt itself is slow)
let rivT = null;
const rivX = z => { if (!rivT) { rivT = []; for (let k = 0; k <= 120; k++) rivT.push(T.riverXAt(-T.RZ - 4 + k * (2 * T.RZ + 8) / 120)); }
  const f = (z + T.RZ + 4) / (2 * T.RZ + 8) * 120, i = Math.max(0, Math.min(119, Math.floor(f))); return rivT[i] + (rivT[i + 1] - rivT[i]) * Math.max(0, Math.min(1, f - i)); };
const arch = lx => { const a = Math.abs(lx); if (a > 4.45) return T.Y0; if (a > 3.25) return T.Y0 + 0.65 * (1 - (a - 3.25) / 1.2); return T.Y0 + 0.65 + Math.sin((lx + 3.25) / 6.5 * Math.PI) * 0.6; };
const bridgeBuilt = () => { const P = T.places.bridge; return P && P.disp >= 0.9; };
// Nature Isle and Number Isle are reached by the Pebble Loop (no walking bridge), so Walk mode opens on them with their railway line
const isleOpen = k => k === 'word' ? WBR.bridgeDone('word') : k === 'grammar' ? WBR.bridgeDone('grammar') : k === 'nature' ? !!(S.ni && S.ni.open) : k === 'number' ? !!(S.nu && S.nu.open) : false;

export function walkAt(x, z, c = CLEAR) {
  // walkable platforms (the railway's stations): { x, z, yaw, hw, hd, y }
  for (const q of T.walkPads || []) { const dx = x - q.x, dz = z - q.z, cs = Math.cos(q.yaw), sn = Math.sin(q.yaw), lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
    if (Math.abs(lx) < q.hw - Math.min(c, 0.3) && Math.abs(lz) < q.hd - Math.min(c, 0.3)) return q.y; }
  // rope bridges (walkable once built), with a little run-up onto each shore; paths keep to the middle of the planks, not along the posts
  for (const k of ['word', 'grammar', 'nature', 'number']) { const W = BR[k]; if (!W || !isleOpen(k) || ((k === 'nature' || k === 'number') && !W.mended)) continue;
    const dx = x - W.a.x, dz = z - W.a.z, t = dx * W.dir.x + dz * W.dir.z, ac = dx * W.n.x + dz * W.n.z;
    if (t >= -3.2 && t <= W.len + 3.2 && Math.abs(ac) < 0.95 - Math.min(c, 0.45)) return (t <= 0 ? W.a.y : t >= W.len ? W.b.y : W.point(t / W.len).y) + 0.12; }
  // the river bridge
  if (bridgeBuilt()) { const g = T.places.bridge.group, ry = g.rotation.y, cs = Math.cos(ry), sn = Math.sin(ry), dx = x - g.position.x, dz = z - g.position.z;
    const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs; if (Math.abs(lx) <= 4.7 && Math.abs(lz) < 0.85) return arch(lx) + 0.12; }
  // the main island
  if (T.insideIsland(x, z, 1.0)) {
    if (Math.abs(x - rivX(z)) < 3.4 + c * 0.5) return null;
    for (const p of T.PLOTS) if (p.area !== 'bridge' && Math.hypot(p.x - x, p.z - z) < p.r + c) return null;
    for (const p of T.decorObs) if (Math.hypot(p.x - x, p.z - z) < p.r + c) return null;
    for (const f of T.FILLERS) if (f.g.visible && Math.hypot(f.x - x, f.z - z) < f.r * 0.8 + c * 0.6) return null;
    if (z < -12.4 * T.SP && x > 1.5) return null;   // behind the Train Station (its rails)
    return T.Y0 + 0.12;
  }
  // the islands
  for (const k of ['word', 'grammar', 'nature', 'number']) { if (!isleOpen(k)) continue; const I = ISLES[k], lx = x - I.pos.x, lz = z - I.pos.z; let ok = false;
    if (I.seed != null) ok = T.landField(I, lx, lz) < -0.9; else if (Math.hypot(lx, lz) < I.r - 0.9) ok = true;
    if (!ok) continue;
    for (const o of T.walkObs) if (o.key === k && Math.hypot(o.x - lx, o.z - lz) < o.r + c) return null;
    return I.pos.y + 0.12; }
  return null;
}

// ---------------------------------------------------------------- finding a way (A* on a coarse grid)
const GX0 = ISLES.nature.pos.x - 24, GZ0 = -74,   // the whole Pebble Loop: Nature Isle in the west to Word Island in the east, up to Number Isle's north coast
  GW = Math.ceil((ISLES.word.pos.x + 36 - GX0) / CELL), GH = Math.ceil((T.RZ + 4 - GZ0) / CELL);
const cellOf = (x, z) => [Math.round((x - GX0) / CELL), Math.round((z - GZ0) / CELL)];
const centre = (i, j) => [GX0 + i * CELL, GZ0 + j * CELL];
function findPath(sx, sz, tx, tz) {
  const N = GW * GH, ok = new Int8Array(N), G = new Float32Array(N).fill(1e9), P = new Int32Array(N).fill(-1), done = new Uint8Array(N);
  const free = (i, j) => { if (i < 0 || j < 0 || i >= GW || j >= GH) return false; const k = j * GW + i; if (!ok[k]) { const [x, z] = centre(i, j); ok[k] = walkAt(x, z) != null ? 1 : 2; } return ok[k] === 1; };
  let [si, sj] = cellOf(sx, sz), [ti, tj] = cellOf(tx, tz);
  if (!free(si, sj)) { const f = nearestFree(si, sj, free, 3); if (!f) return null; [si, sj] = f; }
  if (!free(ti, tj)) { const f = nearestFree(ti, tj, free, 4); if (!f) return null; [ti, tj] = f; }
  const heap = []; const push = (k, f) => { heap.push([f, k]); let c = heap.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { let l = c * 2 + 1, r = l + 1, m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top; };
  const s0 = sj * GW + si, t0 = tj * GW + ti; G[s0] = 0; push(s0, 0);
  const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]]; let guard = 0;
  while (heap.length && guard++ < 40000) { const [, k] = pop(); if (done[k]) continue; done[k] = 1; if (k === t0) break; const i = k % GW, j = (k / GW) | 0;
    for (const [di, dj, w] of D) { const ni = i + di, nj = j + dj; if (!free(ni, nj)) continue; if (di && dj && (!free(i + di, j) || !free(i, j + dj))) continue;
      const nk = nj * GW + ni, g = G[k] + w; if (g < G[nk]) { G[nk] = g; P[nk] = k; push(nk, g + Math.hypot(ni - ti, nj - tj)); } } }
  if (!done[t0]) return null;
  const pts = []; for (let k = t0; k !== -1; k = P[k]) pts.push(centre(k % GW, (k / GW) | 0)); pts.reverse();
  // string-pull: skip points when the straight line is clear
  const clear = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.3); for (let q = 1; q < n; q++) { const t = q / n; if (walkAt(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.4) == null) return false; } return true; };
  const out = []; let a = [sx, sz], i = 0; while (i < pts.length) { let j = pts.length - 1; while (j > i && !clear(a, pts[j])) j--; out.push(pts[j]); a = pts[j]; i = j + 1; }
  return out;
}
function nearestFree(i, j, free, R) { for (let r = 1; r <= R; r++) for (let di = -r; di <= r; di++) for (let dj = -r; dj <= r; dj++) if (Math.max(Math.abs(di), Math.abs(dj)) === r && free(i + di, j + dj)) return [i + di, j + dj]; return null; }

// ---------------------------------------------------------------- the avatar
let av = null, label = null, ring = null, shadow = null, on = false, path = [], goalCb = null, phase = 0, mark = null, markT = 0, wasMoving = false;
const pos = { x: 0, z: 0, y: 0, yaw: 0 };
function build() {
  const m = me(); if (av) { T.scene.remove(av.g); }
  const P = F.person(m.shirt, m.hat, 0, 1.5 * F.PS, { skin: m.skin, hair: m.hair, pants: m.pants }); av = P;
  P.g.position.set(pos.x, pos.y, pos.z); P.g.rotation.y = pos.yaw; T.scene.add(P.g);
  if (!shadow) { shadow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: 0x1E2148, transparent: true, opacity: 0.22, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; T.scene.add(shadow); }
  if (!ring) { ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.78, 28), new THREE.MeshBasicMaterial({ color: 0xFFD95A, transparent: true, opacity: 0.95, depthWrite: false })); ring.rotation.x = -Math.PI / 2; T.scene.add(ring); }
  if (!label) { label = T.makeLabel(S.name || 'Me', 'speech-label me-label', () => {}); }
}
export function spawn() {
  if (av) return; const m = me();
  let x = m.x, z = m.z; if (x == null || walkAt(x, z, 0.3) == null) { const pl = T.PLOTS.find(p => p.area === 'storm'); x = pl.x - 3.4; z = pl.z + 2.6; }
  const [i, j] = cellOf(x, z); const found = walkAt(x, z, 0.3) != null ? [x, z] : (() => { for (let r = 1; r < 8; r++) for (let a = 0; a < 16; a++) { const px = x + Math.cos(a / 16 * 6.283) * r * 0.7, pz = z + Math.sin(a / 16 * 6.283) * r * 0.7; if (walkAt(px, pz, 0.3) != null) return [px, pz]; } return [x, z]; })();
  pos.x = found[0]; pos.z = found[1]; pos.y = walkAt(pos.x, pos.z, 0) ?? T.Y0; pos.yaw = 0.6; build();
}
export function placeAt(x, z) { spawn(); const f = walkAt(x, z, 0.2) != null ? [x, z] : (ringPoints(x, z, 0.4)[0] || [x, z]); pos.x = f[0]; pos.z = f[1]; pos.y = walkAt(pos.x, pos.z, 0) ?? T.Y0; pos.yaw = 0; path = []; goalCb = null; const m = me(); m.x = pos.x; m.z = pos.z; save(); }
export const avatarPos = () => ({ x: pos.x, y: pos.y, z: pos.z });
export const isOn = () => on;

// ---------------------------------------------------------------- riding the train (railway open): walk to the nearest stop, wait, ride, get off
let ride = null;
// the stops of the Pebble Loop: A = Pebble Town, B = Word Island, C = Grammar Isle, D = Number Isle, E = Nature Isle (the ones open now)
const stopsNow = R => R.list || [['A', R.station], ['B', R.platform], ...(R.grammar ? [['C', R.grammar]] : [])];
const STOP_NAME = { A: 'Pebble Town', B: 'Word Island', C: 'Grammar Isle', D: 'Number Isle', E: 'Nature Isle' };
const STOP_ICON = { A: '🏘️', B: '🔤', C: '✏️', D: '🔢', E: '🌱' };
export function rideTrain() {
  const R = T.railStops && T.railStops(); if (!R || ride || !av) return;
  const all = stopsNow(R).filter(q => q[1] && walkAt(q[1][0], q[1][1], 0) != null),   // every open station she can stand at
    near = all.reduce((m, q) => Math.hypot(pos.x - q[1][0], pos.z - q[1][1]) < Math.hypot(pos.x - m[1][0], pos.z - m[1][1]) ? q : m);
  const from = near[0], others = all.map(q => q[0]).filter(id => id !== from); if (!others.length) return;
  const go = to => { const dest = all.find(q => q[0] === to)[1];
    pip(`To the train! Next stop for you: ${STOP_NAME[to]}!`, { hold: 3000 });
    goTo(near[1][0], near[1][1], () => { ride = { on: false, from, to, dest }; pip('Wait here for the train… 🚂', { hold: 2600 }); }); };
  // more than one place to go: she picks
  if (others.length > 1) { pickStop(others, go); return; }
  go(others[0]);
}
function pickStop(ids, cb) {
  const ov = h('div', { class: 'overlay' }, h('div', { class: 'panel', style: { textAlign: 'center' } }, h('h2', {}, 'Where to? 🚂'),
    h('div', { style: { display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '10px' } },
      ...ids.map(id => h('button', { class: 'btn ' + (id === 'A' ? 'green' : 'blue'), onclick: () => { ov.remove(); cb(id); } }, STOP_ICON[id] + ' ' + STOP_NAME[id])),
      h('button', { class: 'btn paper', onclick: () => ov.remove() }, 'Not now'))));
  document.body.append(ov);
}
function getOff() { const r = ride; ride = null; trainAlight(av.g); av.g.rotation.set(0, pos.yaw, 0); pos.x = r.dest[0]; pos.z = r.dest[1]; pos.y = walkAt(pos.x, pos.z, 0) ?? T.Y0; shadow.visible = true; save(); }
function rideStep() {   // true while she is sitting on the train
  if (!ride) return false;
  if (!ride.on) { const R = T.railStops(), q = R && stopsNow(R).find(s => s[0] === ride.from), at = q && q[1];
    if (!at || Math.hypot(pos.x - at[0], pos.z - at[1]) > 1.6) { ride = null; return false; }   // only from the stop
    callTrain(ride.from); if (trainStop() === ride.from && trainBoard(av.g)) { ride.on = true; sfx('pop'); shadow.visible = false; ring.visible = false; } else return false; }
  callTrain(ride.to);   // on board: the train heads for her stop (turns round if it was going the other way)
  const w = av.g.getWorldPosition(new THREE.Vector3()); pos.x = w.x; pos.z = w.z; pos.y = w.y - 0.95;
  av.L.rotation.x *= 0.8; av.R.rotation.x *= 0.8; av.AL.rotation.x *= 0.8; av.AR.rotation.x *= 0.8;
  if (label) T.placeLabel(label, new THREE.Vector3(pos.x, w.y + 1.9, pos.z));
  if (trainStop() === ride.to) { const to = ride.to; getOff(); sfx('great'); pip(to === 'A' ? 'Pebble Town! All change! 🚂' : `${STOP_NAME[to]}! Thank you, Jay! 🚂`, { hold: 2600 }); return false; }
  return true;
}
function update(dt) {
  if (!av) return; if (rideStep()) return; const busy = hooks.busy(); let dx = 0, dz = 0, spd = 0;
  const sv = stick(); const mv = Math.hypot(sv.x, sv.y);
  if (on && !busy) {
    if (mv > 0.14) { path = []; goalCb = null; if (ride && !ride.on) ride = null; const yw = camYaw(), fx = Math.sin(yw), fz = Math.cos(yw), rx = -fz, rz = fx; dx = fx * sv.y + rx * sv.x; dz = fz * sv.y + rz * sv.x; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; spd = SPEED * Math.min(1, mv); }
    else if (path.length) { const [px, pz] = path[0], d = Math.hypot(px - pos.x, pz - pos.z); if (d < 0.22) { path.shift(); if (!path.length) arrived(); } else { dx = (px - pos.x) / d; dz = (pz - pos.z) / d; spd = SPEED; } }
  }
  if (spd > 0) { const nx = pos.x + dx * spd * dt, nz = pos.z + dz * spd * dt; let y = walkAt(nx, nz, 0.35);
    if (y != null) { pos.x = nx; pos.z = nz; } else if ((y = walkAt(nx, pos.z, 0.35)) != null) pos.x = nx; else if ((y = walkAt(pos.x, nz, 0.35)) != null) pos.z = nz; else { path = []; goalCb = null; spd = 0; }
    const ty = walkAt(pos.x, pos.z, 0); if (ty != null) pos.y += (ty - pos.y) * Math.min(1, dt * 14);
    if (spd > 0) { let da = Math.atan2(dx, dz) - pos.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); pos.yaw += da * Math.min(1, dt * 12); } }
  const moving = spd > 0; phase += moving ? dt * 10 * Math.min(1.2, spd / SPEED + 0.2) : 0;
  const sw = moving ? Math.sin(phase) * 0.6 : 0, k = Math.min(1, dt * 12);
  av.L.rotation.x += (sw - av.L.rotation.x) * k; av.R.rotation.x += (-sw - av.R.rotation.x) * k; av.AL.rotation.x += (-sw * 0.8 - av.AL.rotation.x) * k; av.AR.rotation.x += (sw * 0.8 - av.AR.rotation.x) * k;
  av.g.position.set(pos.x, pos.y + (moving ? Math.abs(Math.sin(phase)) * 0.07 : 0), pos.z); av.g.rotation.y = pos.yaw;
  shadow.position.set(pos.x, pos.y + 0.03, pos.z); ring.position.set(pos.x, pos.y + 0.05, pos.z); ring.visible = true; ring.scale.setScalar(1 + Math.sin(performance.now() / 260) * 0.05);
  if (label) T.placeLabel(label, new THREE.Vector3(pos.x, pos.y + 2.75, pos.z));
  if (mark) { markT -= dt; mark.material.opacity = Math.max(0, markT / 0.9); mark.scale.setScalar(1 + (1 - markT / 0.9) * 0.6); if (markT <= 0) mark.visible = false; }
  if (moving !== wasMoving) { wasMoving = moving; if (!moving && on) { const m = me(); m.x = pos.x; m.z = pos.z; save(); } }
}
function arrived() { const cb = goalCb; goalCb = null; if (cb && !hooks.busy()) cb(); }

// ---------------------------------------------------------------- controls: tap, joystick, keys
const keys = {}; let joy = { x: 0, y: 0 }, joyEl = null;
const stick = () => ({ x: Math.max(-1, Math.min(1, joy.x + (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0))), y: Math.max(-1, Math.min(1, joy.y + (keys.w || keys.ArrowUp ? 1 : 0) - (keys.s || keys.ArrowDown ? 1 : 0))) });
let inputOn = false; export const setInput = v => { inputOn = !!v; }; export const stickVec = () => stick();
addEventListener('keydown', e => { if ((!on && !inputOn) || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) { keys[k] = true; e.preventDefault(); } });
addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; delete keys[k]; });
addEventListener('blur', () => { for (const k in keys) delete keys[k]; joy = { x: 0, y: 0 }; });
export function joystickEl() {
  if (joyEl) return joyEl; const knob = h('div', { class: 'joy-knob' }); joyEl = h('div', { class: 'joy', 'aria-label': 'Walk' }, knob); let id = null;
  const set = e => { const r = joyEl.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy = { x, y: -y }; knob.style.transform = `translate(${x * R * 0.55}px,${y * R * 0.55}px)`; };
  joyEl.addEventListener('pointerdown', e => { id = e.pointerId; joyEl.setPointerCapture(id); set(e); e.preventDefault(); e.stopPropagation(); });
  joyEl.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); });
  const end = e => { if (e.pointerId !== id) return; id = null; joy = { x: 0, y: 0 }; knob.style.transform = ''; };
  joyEl.addEventListener('pointerup', end); joyEl.addEventListener('pointercancel', end); return joyEl;
}
function showMark(x, y, z) {
  if (!mark) { mark = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.5, 24), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 1, depthWrite: false })); mark.rotation.x = -Math.PI / 2; T.scene.add(mark); }
  mark.position.set(x, y + 0.08, z); mark.visible = true; markT = 0.9;
}
function ringPoints(x, z, r) { const out = []; for (let rr = r; rr <= r + 3; rr += 0.9) for (let a = 0; a < 20; a++) { const px = x + Math.cos(a / 20 * 6.283) * rr, pz = z + Math.sin(a / 20 * 6.283) * rr; if (walkAt(px, pz, 0.3) != null) out.push([px, pz, Math.hypot(px - pos.x, pz - pos.z)]); } return out.sort((p, q) => p[2] - q[2]); }
function goTo(x, z, cb) {
  if (!(ride && ride.on)) ride = null;   // going somewhere else: stop waiting for the train
  const p = findPath(pos.x, pos.z, x, z); if (!p) { if (cb) return lift(x, z, cb); pip('I can’t get there yet!', { hold: 2200 }); return false; }
  path = p; goalCb = cb || null; if (!p.length) arrived(); return true;
}
function goNear(x, z, r, cb) {
  if (!(ride && ride.on)) ride = null;
  if (Math.hypot(pos.x - x, pos.z - z) < r + 1.4 && walkAt(pos.x, pos.z, 0) != null) { cb && cb(); return true; }
  for (const [px, pz] of ringPoints(x, z, r).slice(0, 6)) { const p = findPath(pos.x, pos.z, px, pz); if (p) { path = p; goalCb = cb || null; if (!p.length) arrived(); return true; } }
  if (cb) { const [px, pz] = ringPoints(x, z, r)[0] || [x, z]; return lift(px, pz, cb); }
  pip('I can’t get there yet!', { hold: 2200 }); return false;
}
// no way to walk there yet (e.g. the river bridge isn't built): Pip gives her a lift to a place or a train stop
function lift(x, z, cb) { T.dust(pos.x, pos.y + 0.3, pos.z, 12); placeAt(x, z); T.dust(pos.x, pos.y + 0.3, pos.z, 12); sfx('pop');
  pip('No path yet, so I gave you a lift! 🐦', { hold: 2200 }); setTimeout(() => cb && cb(), 300); return true; }
function onTap(e, u) {
  if (!on || hooks.busy()) return false;
  if (ride && ride.on) return true;   // sitting on the train: enjoy the ride
  if (u && u.train && T.railStops && T.railStops()) { rideTrain(); return true; }
  ride = null;
  if (u && u.cave) return false;
  if (u && u.person != null) { const pp = F.personPos(u.person); if (pp) { goNear(pp.x, pp.z, 1.4, () => hooks.onPerson(u.person)); return true; } }
  if (u && u.area === 'home') { goTo(T.HOME.x, T.HOME.z, () => hooks.onPick('home')); return true; }
  if (u && u.area) { const pl = T.PLOTS.find(p => p.area === u.area); if (pl) { goNear(pl.x, pl.z, pl.r + 0.7, () => hooks.onPick(u.area)); return true; } }
  if (u && u.tap && u.obj) { const w = u.obj.getWorldPosition(new THREE.Vector3()); goNear(w.x, w.z, 2.4, u.tap); return true; }
  // the ground
  const ys = [T.Y0, ISLES.word.pos.y, ISLES.grammar.pos.y]; let hit = null;
  for (const y of ys) { const g = groundHit(e, y + 0.12); if (!g) continue; const wy = walkAt(g.x, g.z, 0.2); if (wy != null && Math.abs(wy - y - 0.12) < 0.6) { hit = g; hit.y = y; break; } }
  if (!hit) { const g = groundHit(e, T.Y0 + 0.12); if (g) { const c = ringPoints(g.x, g.z, 0.4)[0]; if (c) { hit = new THREE.Vector3(c[0], T.Y0, c[1]); } } }
  if (!hit) return true;
  if (goTo(hit.x, hit.z)) showMark(hit.x, hit.y ?? T.Y0, hit.z); return true;
}

// ---------------------------------------------------------------- camera follow
function follow(dt) {
  update(dt); if (!on || isFlying() || hooks.busy()) return false;
  const c = T.controls, cam = T.camera, want = new THREE.Vector3(pos.x, pos.y + 1.3, pos.z), k = 1 - Math.pow(0.0008, dt), d = want.clone().sub(c.target).multiplyScalar(k);
  c.target.add(d); cam.position.add(d);
  const off = cam.position.clone().sub(c.target), len = off.length(), maxD = 36;
  if (len > maxD) { off.multiplyScalar(1 - (1 - maxD / len) * Math.min(1, dt * 3)); cam.position.copy(c.target).add(off); }
  return true;
}
export async function setOn(v) {
  if (v === on) return; if (!v && ride) { if (ride.on) getOff(); ride = null; } on = v; document.body.classList.toggle('walking', on); path = []; goalCb = null;
  const c = T.controls; c.minDistance = on ? 8 : 16;
  if (on) { spawn(); const yw = camYaw(), t = new THREE.Vector3(pos.x, pos.y + 1.3, pos.z); await T.fly(t.clone().add(new THREE.Vector3(-Math.sin(yw) * 17, 14, -Math.cos(yw) * 17)), t, 900);
    if (!S.story.walkIntro) { S.story.walkIntro = 1; save(); pip('Tap the ground to walk! Tap a building to go there.', { hold: 5000 }); } }
}
export function toPlace(area) { if (!on) { hooks.onPick(area); return; } if (area === 'home') { goTo(T.HOME.x, T.HOME.z, () => hooks.onPick('home')); return; } const pl = T.PLOTS.find(p => p.area === area); if (pl) goNear(pl.x, pl.z, pl.r + 0.7, () => hooks.onPick(area)); }

// ---------------------------------------------------------------- the mirror: change how she looks
let sheet = null;
export async function openMe(opts = {}) {
  const room = !!opts.room; if (sheet || hooks.busy()) return; if (!room) spawn(); sfx('pop'); const m = me(); path = []; goalCb = null;
  const yawToCam = () => Math.atan2(T.camera.position.x - pos.x, T.camera.position.z - pos.z);
  const wasOn = on, c = T.controls; const t = new THREE.Vector3(pos.x, pos.y + 1.0, pos.z);
  document.body.classList.add('me-open'); const prevMin = c.minDistance; c.minDistance = 4;
  const sw = (cur, col, fn) => h('button', { class: 'me-sw' + (cur === col ? ' on' : ''), style: { background: '#' + col.toString(16).padStart(6, '0') }, 'aria-label': 'colour', onclick: () => { sfx('tap'); fn(col); render(); } });
  const row = (title, ...els) => h('div', { class: 'me-row' }, h('b', {}, title), h('div', { class: 'me-opts' }, ...els));
  const body = h('div', { class: 'me-body' });
  const apply = () => { if (room) { hooks.roomRebuild(); save(); return; } build(); pos.yaw = yawToCam(); av.g.rotation.y = pos.yaw; save(); };
  const render = () => { body.innerHTML = ''; body.append(
    row('Skin', ...F.SKINS.map(c => sw(m.skin, c, v => { m.skin = v; apply(); }))),
    row('Hair', ...HAIRC.map(c => sw(m.hair, c, v => { m.hair = v; apply(); }))),
    row('Hair & hats', ...STYLES.map(([k, name, cost]) => { const own = m.own.includes(k);
      return h('button', { class: 'me-st' + (m.hat === k ? ' on' : '') + (own ? '' : ' locked'), onclick: () => { if (!own) { if ((S.coins || 0) < cost) { sfx('bad'); pip(`${name} costs ${cost} coins. Practise to earn more!`, { hold: 2600 }); return; } S.coins -= cost; m.own.push(k); document.querySelectorAll('.coin-count').forEach(e => e.textContent = S.coins); sfx('coin'); } m.hat = k; sfx('tap'); apply(); render(); } }, name, own ? '' : h('small', {}, `🪙 ${cost}`)); })),
    row('Shirt', ...SHIRTS.map(c => sw(m.shirt, c, v => { m.shirt = v; apply(); }))),
    row('Trousers', ...PANTS.map(c => sw(m.pants, c, v => { m.pants = v; apply(); })))); };
  sheet = h('div', { class: 'me-sheet' }, h('div', { class: 'me-head' }, h('span', { class: 'me-title' }, `${S.name || 'Me'}’s look`), h('button', { class: 'btn small green', onclick: () => close() }, 'Done')), body);
  document.body.append(sheet); render();
  if (room) await hooks.roomLook(true); else { await T.fly(t.clone().add(new THREE.Vector3(Math.sin(pos.yaw) * 0, 0.6, 0)).add(new THREE.Vector3(Math.sin(yawToCam()) * 5.2, 0.8, Math.cos(yawToCam()) * 5.2)), t, 900); pos.yaw = yawToCam(); }
  let closed; const done = new Promise(r => { closed = r; }); const close = () => { sfx('pop'); closed(); }; await done;
  sheet.remove(); sheet = null; document.body.classList.remove('me-open'); c.minDistance = prevMin; save();
  if (room) { await hooks.roomLook(false); return; }
  if (wasOn) { const t2 = new THREE.Vector3(pos.x, pos.y + 1.3, pos.z); await T.fly(t2.clone().add(new THREE.Vector3(-Math.sin(camYaw()) * 17, 14, -Math.cos(camYaw()) * 17)), t2, 800); }
}

T.avatar = () => ({ x: pos.x, y: pos.y, z: pos.z, on, path: path.length }); T.walkGo = (x, z) => goTo(x, z); window.__T = T;
export function initWalk(o) { hooks = Object.assign(hooks, o); setWalkHook(onTap); setFollow(follow); }

// camera back to her (after an activity or Builder Bob, or the Town button while walking)
export async function recenter(ms = 800) { if (!on) return; const t = new THREE.Vector3(pos.x, pos.y + 1.3, pos.z); T.controls.minDistance = 8; await T.fly(t.clone().add(new THREE.Vector3(-Math.sin(camYaw()) * 17, 14, -Math.cos(camYaw()) * 17)), t, ms); }
T.walkPlace = (x, z) => placeAt(x, z); T.route = (sx, sz, tx, tz) => findPath(sx, sz, tx, tz); T.walkY = (x, z) => walkAt(x, z, 0); T.walkPos = () => ({ x: pos.x, z: pos.z });
