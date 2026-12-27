// THE PEBBLE LOOP at run time: the track, the five stations and the one train's service (geometry in railgeo.js).
// Each leg is built once, cut into stretches (Groups) that stay hidden until the practice that lays them is done:
//   AB Central → Word: the three shop jobs (rail.js) · BC Word → Grammar: Grammar Street homes (rail.js, 8 stretches)
//   EA Central → Nature: Nature Isle places (natureisle.js) · DE Nature → Number: Number Isle places (numberisle.js)
//   CD Grammar → Number: laid by itself once both arms reach it, and then the train runs round the whole loop.
// Her saved progress is the same as before (S.rail, S.gs, S.ni, S.nu): only what it draws has changed.
import { S } from './core.js';
import { T, isleGrow, setTrainRoute, trainRunning, mendBridge } from './town3d.js';
import { STATIONS, legCurve, LEG_ORDER } from './railgeo.js';

const V = (x, y, z) => new T.THREE.Vector3(x, y, z);
const RAILS_Z = -17.16, RAILS_X0 = -0.65, RAILS_X1 = 22.75;   // the town station's own rails (town3d.js) are already there
const onStationRails = p => Math.abs(p.z - RAILS_Z) < 0.4 && p.x > RAILS_X0 - 0.05 && p.x < RAILS_X1 + 0.05;
// which end each leg is built from (its stretch 0), and which station's platform comes with its last stretch
const FROM_END = { AB: false, BC: false, CD: false, DE: true, EA: true };
const PLATFORM_OF = { AB: 'B', BC: 'C', CD: null, DE: 'D', EA: 'E' };
const legs = {};
// stretches per leg (Nature Isle has 7 places, Number Isle 6, Grammar Street 8 homes)
export const COUNTS = { AB: 1, BC: 8, CD: 4, DE: 6, EA: 7 };
const landDone = {}, landFns = {};

// ---------------------------------------------------------------- a station frame: along = metres along the track from the stop (minus = behind, where the wagons are), out = metres toward the island
export function frame(id) {
  const S = STATIONS[id], [x, z] = S.at, [dx, dz] = S.dir; let nx = -dz, nz = dx;   // the right-hand side
  if (S.isle) { const I = T.ISLES[S.isle]; if ((I.pos.x - x) * nx + (I.pos.z - z) * nz < 0) { nx = -nx; nz = -nz; } } else { nx = 0; nz = 1; }   // Pebble Town: the platform is south of the rails
  const y = S.isle ? { word: 0.16, grammar: -0.04, nature: 0.06, number: -0.14 }[S.isle] : 0.66;
  return { x, z, dx, dz, nx, nz, y, at: (along, out, h = 0) => V(x + dx * along + nx * out, y + h, z + dz * along + nz * out) };
}
// where people wait for the train at each stop, and stand when they get off
export function waitSpot(id, i = 0) {
  if (id === 'A') return [3.2 + (i % 3) * 1.6, RAILS_Z + 1.4];
  const F = frame(id), p = F.at(-1.6 - (i % 3) * 1.4, 1.45); return [p.x, p.z];
}

// ---------------------------------------------------------------- building a leg
function postsHere(p) {   // posts under the track wherever there is no ground right under it
  if (T.insideIsland(p.x, p.z, 0.6)) return T.riverXAt ? Math.abs(p.x - T.riverXAt(p.z)) < 3.4 : false;
  return true;
}
export function leg(key, nParts) {
  if (legs[key]) return legs[key];
  const { THREE } = T, curve = legCurve(key), parts = Array.from({ length: nParts }, () => { const g = new THREE.Group(); g.visible = false; T.scene.add(g); return g; });
  const L = curve.getLength(), n = Math.ceil(L / 0.7); let prev = null;
  const partAt = u => parts[Math.min(nParts - 1, Math.floor((FROM_END[key] ? 1 - u : u) * nParts))];
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = curve.getPointAt(u), tg = curve.getTangentAt(u), yaw = Math.atan2(-tg.z, tg.x), pitch = Math.atan2(tg.y, Math.hypot(tg.x, tg.z)), h = Math.hypot(tg.x, tg.z) || 1, nx = -tg.z / h, nz = tg.x / h;
    if (onStationRails(p)) { prev = null; continue; }
    const tb = T.builder(partAt(u));
    const sl = tb.box(0.18, 0.08, 1.4, 0x8A5A3B, p.x, p.y, p.z, { ry: yaw, line: 0 }); sl.rotation.order = 'YZX'; sl.rotation.z = pitch;
    if (prev) for (const s of [-0.5, 0.5]) { const a = prev.clone().add(V(nx * s, 0.08, nz * s)), b = p.clone().add(V(nx * s, 0.08, nz * s)), m = a.clone().add(b).multiplyScalar(0.5);
      const r = tb.box(a.distanceTo(b) + 0.02, 0.1, 0.1, 0x8D8D99, m.x, m.y, m.z, { ry: yaw, line: 0 }); r.rotation.order = 'YZX'; r.rotation.z = Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)); }
    if (i % 6 === 3 && postsHere(p)) { const hh = p.y + 1.9; for (const s of [-0.62, 0.62]) tb.box(0.2, hh, 0.2, 0x6B4A33, p.x + nx * s, p.y - hh / 2 - 0.04, p.z + nz * s, { line: 0.02 }); }
    prev = p;
  }
  const id = PLATFORM_OF[key]; let plat = null;
  if (id) plat = platform(id, parts[nParts - 1]);
  legs[key] = { key, curve, parts, plat, L };
  return legs[key];
}
// a station platform beside the wagons, with a canopy, a bench and the station's name board
const COL = { B: 0xEF5B4C, C: 0x4FB3D9, D: 0xFFC94A, E: 0x5DBA6B };
function platform(id, parent) {
  const F = frame(id), { THREE } = T, g = new THREE.Group(), c = F.at(-2.7, 1.45);
  g.position.copy(c); g.rotation.y = Math.atan2(F.nx, F.nz); parent.add(g); const b = T.builder(g);   // local +z points to the island, local x runs along the track
  b.box(7.0, 0.3, 1.5, 0xD9CFBF, 0, -0.04, 0); b.box(7.0, 0.06, 0.18, 0xFFC94A, 0, 0.13, -0.62, { line: 0 });   // the deck, its yellow edge on the track side
  for (const px of [-2.9, 2.9]) for (const pz of [-0.45, 0.6]) b.cyl(0.07, 0.07, 2.2, COL[id] || 0xEF5B4C, px, 1.2, pz, { line: 0.02 });
  b.box(6.4, 0.14, 1.9, 0xF6F1E4, 0, 2.38, 0.1); b.box(6.5, 0.1, 0.16, COL[id] || 0xEF5B4C, 0, 2.3, -0.88, { line: 0 });
  b.box(1.2, 0.12, 0.42, 0x8A5A3B, 1.6, 0.55, 0.45); for (const x of [1.1, 2.1]) b.box(0.1, 0.4, 0.38, 0x8A5A3B, x, 0.33, 0.45);   // bench
  const nm = T.isleSign(STATIONS[id].name, 2.8, 0.55); nm.position.set(0, 2.85, 0.75); nm.rotation.y = Math.PI; g.add(nm);   // on the canopy, facing the track
  const nm2 = T.isleSign(STATIONS[id].name, 2.8, 0.55); nm2.position.set(0, 2.85, 0.77); g.add(nm2);                            // and the island side
  // a footpath of stepping stones from the back of the platform toward the island's square
  const pth = STATIONS[id].path; if (pth) { const pb = T.builder(parent), a = F.at(-2.7, 2.4); const dx = pth[0] - a.x, dz = pth[1] - a.z, len = Math.hypot(dx, dz) - pth[2];
    for (let s = 0; s < len; s += 1.0) pb.cyl(0.55, 0.55, 0.06, 0xE8DCC4, a.x + dx / (len + pth[2]) * s, F.y - 0.025, a.z + dz / (len + pth[2]) * s, { seg: 8, line: 0 }); }
  // land under the platform, so it meets the island's shore, and Walk mode on it (added once the platform is built)
  const I = T.ISLES[STATIONS[id].isle], lc = F.at(-2.7, 4.6);
  landFns[id] = animate => { isleGrow(STATIONS[id].isle, lc.x - I.pos.x, lc.z - I.pos.z, 3.8, 2.3 + id.charCodeAt(0) * 0.1, animate);
    (T.walkPads = T.walkPads || []).push({ x: c.x, z: c.z, yaw: g.rotation.y, hw: 3.4, hd: 0.72, y: F.y + 0.12 });
    g.updateMatrixWorld(true); const w = g.localToWorld(V(1.6, 0, 0.45)); T.walkObs.push({ key: STATIONS[id].isle, x: w.x - I.pos.x, z: w.z - I.pos.z, r: 0.6 }); };
  return g;
}
// clear trees and rocks off the track where it runs over Pebble Town's north shore
let cleared = false;
export function clearShore() {
  if (cleared) return; cleared = true; const pts = [];
  for (const k of ['EA']) { const c = legs[k] && legs[k].curve; if (!c) continue; for (let i = 0; i <= 160; i++) { const p = c.getPointAt(i / 160); if (T.insideIsland(p.x, p.z, -1)) pts.push(p); } }
  for (const f of T.FILLERS || []) if (pts.some(p => Math.hypot(p.x - f.x, p.z - f.z) < 2.2)) { f.g.visible = false; f.r = 0; }
}

// ---------------------------------------------------------------- showing stretches
function grow(key, animate) { const id = PLATFORM_OF[key], L = legs[key]; if (!id || landDone[id] || !L || !L.parts[L.parts.length - 1].visible || !landFns[id]) return; landDone[id] = 1; landFns[id](animate); }
export function show(key, nParts, k) { const L = leg(key, nParts); L.parts.forEach((g, i) => { g.visible = i < k; }); if (key === 'EA' && k > 0) clearShore(); grow(key, false); }
// lay stretch i with a little animation; resolves when done
export async function lay(key, nParts, i, wait, sfx, fly) {
  const L = leg(key, nParts), g = L.parts[i]; if (!g || g.visible) return; const u = FROM_END[key] ? 1 - (i + 0.5) / nParts : (i + 0.5) / nParts, mid = L.curve.getPointAt(u);
  if (fly) await fly(mid.clone().add(V(-8, 13, 18)), mid.clone(), 1500);
  const kids = g.children.slice(); kids.forEach(m => m.visible = false); g.visible = true; if (key === 'EA') clearShore(); sfx('hammer');
  // in order from the end it grows from
  const at = m => { const p = m.getWorldPosition ? m.position : m; return FROM_END[key] ? -L.curve.getPointAt(1).distanceTo(p) : -L.curve.getPointAt(0).distanceTo(p); };
  kids.sort((a, b) => at(b) - at(a));
  const per = Math.max(1, Math.ceil(kids.length / 26));
  for (let k = 0; k < kids.length; k += per) { for (let j = k; j < k + per && j < kids.length; j++) kids[j].visible = true; if (k % (per * 6) === 0) sfx('build'); await wait(50); }
  grow(key, true); await wait(400);
}
export const midOf = (key, nParts, i) => { const L = leg(key, nParts); return L.curve.getPointAt(FROM_END[key] ? 1 - (i + 0.5) / nParts : (i + 0.5) / nParts); };
export const stationPoint = id => { const F = frame(id); return F.at(-2.7, 0, 0.3); };

// ---------------------------------------------------------------- the service: which stops the one train runs between
// state: { ab, bc, ea, de, cd } = which legs are open; counts = stretches per leg (for building legs on demand)
let state = null;
export const loopClosed = () => !!(state && state.ab && state.bc && state.ea && state.de && state.loop);
// what is open, straight from her save: Line 1 (shop jobs), the Grammar line (homes), Nature Isle's and Number Isle's lines (places)
export const openState = () => ({ ab: !!(S.rail && S.rail.open), bc: !!(S.rail && S.rail.l2), ea: !!(S.ni && S.ni.open), de: !!(S.nu && S.nu.open), loop: !!(S.rail && S.rail.loop) });   // loop: the joining-up scene has played
export function refresh() { const o = openState(); if (o.ea) mendBridge('nature'); if (o.de) mendBridge('number'); return setService(o, COUNTS); }   // an island's old bridge is mended with its line
export function setService(s, counts) {
  state = s;
  const open = { AB: s.ab, BC: s.ab && s.bc, EA: s.ea, DE: s.ea && s.de, CD: s.ab && s.bc && s.ea && s.de && s.loop };
  if (open.CD) show('CD', counts.CD, counts.CD); else if (legs.CD) show('CD', counts.CD, 0);
  const { THREE } = T, path = new THREE.CurvePath(), stops = []; let d = 0;
  const add = k => { const L = leg(k, (legs[k] && legs[k].parts.length) || counts[k]); path.add(L.curve); d += L.L; return d; };
  if (open.CD) {   // the whole loop, round and round, starting at Pebble Town
    stops.push({ id: 'A', d: 0 }); stops.push({ id: 'B', d: add('AB') }); stops.push({ id: 'C', d: add('BC') }); stops.push({ id: 'D', d: add('CD') }); stops.push({ id: 'E', d: add('DE') }); add('EA');
    setTrainRoute(path, { stops, loop: true }); trainRunning(true); return stopsList();
  }
  // otherwise: out and back along the joined-up part, from its west end to its east end, through Pebble Town
  if (open.DE) stops.push({ id: 'D', d: 0 }), add('DE');
  if (open.EA) { if (!stops.length) stops.push({ id: 'E', d: 0 }); else stops.push({ id: 'E', d }); add('EA'); }
  if (!open.AB && !open.EA) { trainRunning(false); return []; }
  stops.push({ id: 'A', d });
  if (open.AB) { stops.push({ id: 'B', d: add('AB') }); if (open.BC) stops.push({ id: 'C', d: add('BC') }); }
  if (stops.length < 2) { trainRunning(false); return []; }
  setTrainRoute(path, { stops }); trainRunning(true); return stopsList();
}
let current = [];
function stopsList() { current = []; const s = state; if (!s) return current;
  const has = { A: s.ab || s.ea, B: s.ab, C: s.ab && s.bc, E: s.ea, D: s.ea && s.de || loopClosed() };
  for (const id of ['A', 'B', 'C', 'D', 'E']) if (has[id]) current.push(id); return current; }
export const openStops = () => current.slice();
export const STOP_NAMES = { A: 'Pebble Town', B: 'Word Island', C: 'Grammar Isle', D: 'Number Isle', E: 'Nature Isle' };
T.railwayDbg = () => ({ legs: Object.fromEntries(Object.entries(legs).map(([k, L]) => [k, L.parts.map(g => g.visible ? 1 : 0).join('')])), stops: current, loop: loopClosed() });
export { LEG_ORDER };
