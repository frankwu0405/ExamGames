// THE PEBBLE LOOP (Frank, Dec 26): one railway, one train, five stations, instead of a separate track for each island.
// Pure geometry (world x, z), so it can be checked away from the game. Loop order (anticlockwise seen from above):
//   A Central Station (Pebble Town) → B Word Island → C Grammar Isle → D Number Isle → E Nature Isle → back to A.
// Each leg is a chain of smooth curves through hand-placed points that keep to open sea and clear of every building.
import * as THREE from 'three';

const V = (x, z, y = 0.66) => new THREE.Vector3(x, y, z);
// a station: where the engine stops (path: a footpath from the platform toward the island's square [x, z, stop this far from it])
//, and which way the train is going there. The wagons sit behind, 6 long.
export const STATIONS = {
  A: { name: 'PEBBLE TOWN', isle: null, at: [7.8, -17.16], dir: [1, 0] },
  B: { name: 'WORD ISLAND', isle: 'word', at: [65.8, -10.0], dir: [0.68, -0.73] },
  C: { name: 'GRAMMAR ISLE', isle: 'grammar', path: [10, -46, 9.2], at: [4.0, -58.6], dir: [-1, 0] },
  D: { name: 'NUMBER ISLE', isle: 'number', path: [-42, -43, 10.4], at: [-45.0, -66.8], dir: [-1, 0] },
  E: { name: 'NATURE ISLE', isle: 'nature', path: [-83.3, 4, 10.6], at: [-64.2, -8.2], dir: [0.71, 0.70] },
};
// the legs: [x, z, dirX, dirZ, handle in, handle out]; the first and last points are stations (or the end of the station rails)
const n2 = (x, z) => { const l = Math.hypot(x, z); return [x / l, z / l]; };
export const LEGS = {
  // Central → Word: out along the station rails, then across the sea, arriving along Word Island's west coast going north-east
  AB: [[7.8, -17.16, 1, 0, 0, 0], [22.75, -17.16, 1, 0, 0, 14], [54.5, -2.4, ...n2(1, -0.42), 7, 5], [61.7, -5.6, 0.68, -0.73, 3, 0], [65.8, -10.0, 0.68, -0.73, 0, 0]],
  // Word → Grammar: a wide sweep north and west, to Grammar Isle's north coast
  BC: [[65.8, -10.0, 0.68, -0.73, 0, 10], [62, -42, ...n2(-0.25, -1), 12, 10], [36, -60.8, ...n2(-1, 0.06), 12, 10], [10.0, -58.6, -1, 0, 6, 0], [4.0, -58.6, -1, 0, 0, 0]],
  // Grammar → Number (the stretch that closes the loop): west along the north coasts
  CD: [[4.0, -58.6, -1, 0, 0, 8], [-16, -67.5, ...n2(-1, -0.1), 9, 8], [-39.0, -66.8, -1, 0, 6, 0], [-45.0, -66.8, -1, 0, 0, 0]],
  // Number → Nature: round Number Isle's north-west coast, then south over the sea to Nature Isle's north-east coast
  DE: [[-45.0, -66.8, -1, 0, 0, 8], [-64, -55, ...n2(-0.42, 1), 10, 12], [-71, -26, ...n2(0.12, 1), 9, 5], [-68.4, -12.4, 0.71, 0.70, 3, 0], [-64.2, -8.2, 0.71, 0.70, 0, 0]],
  // Nature → Central: east over the sea (a little rail bridge over Number Isle's walking bridge), then along the north shore
  EA: [[-64.2, -8.2, 0.71, 0.70, 0, 7], [-46, -12.6, ...n2(1, -0.4), 10, 10], [-23.5, -21.2, ...n2(1, 0.22), 8, 8], [-10, -17.9, ...n2(1, 0.1), 5, 4], [-3.4, -16.75, 1, 0, 3, 3], [-0.65, -17.16, 1, 0, 2, 0], [7.8, -17.16, 1, 0, 0, 0]],
};
// where the track rises over a walking bridge: [x, z, peak height, half-length]
export const HUMPS = [[-22.33, -20.94, 2.4, 9]];   // over Number Isle's walking bridge (repaired once its line opens)
export const BASE_Y = 0.66;
// at an island station the track comes down to the island's grass (the islands sit lower than Pebble Town)
export const ISLE_Y = { word: 0.16, grammar: -0.04, nature: 0.06, number: -0.14 };
const segDist = (x, z, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz))); return Math.hypot(x - ax - vx * t, z - az - vz * t); };
function lift(x, z) { let y = BASE_Y;
  for (const S of Object.values(STATIONS)) { if (!S.isle) continue; const [sx, sz] = S.at, [dx, dz] = S.dir, d = segDist(x, z, sx - dx * 6.5, sz - dz * 6.5, sx + dx * 1.2, sz + dz * 1.2);
    if (d < 9) { const k = d <= 1 ? 1 : (1 + Math.cos(Math.PI * (d - 1) / 8)) / 2; y = BASE_Y + (ISLE_Y[S.isle] - BASE_Y) * k; } } for (const [hx, hz, top, half] of HUMPS) { const d = Math.hypot(x - hx, z - hz); if (d < half) { const k = (1 + Math.cos(Math.PI * d / half)) / 2; y = Math.max(y, BASE_Y + (top - BASE_Y) * k); } } return y; }
// one leg as a smooth path (cubic pieces), sampled densely so heights can follow the humps
export function legCurve(key) {
  const W = LEGS[key], pts = [];
  for (let i = 0; i < W.length - 1; i++) {
    const [x0, z0, dx0, dz0, , h0] = W[i], [x1, z1, dx1, dz1, h1] = W[i + 1];
    const straight = !h0 && !h1;
    const c = straight ? new THREE.LineCurve3(V(x0, z0), V(x1, z1)) : new THREE.CubicBezierCurve3(V(x0, z0), V(x0 + dx0 * h0, z0 + dz0 * h0), V(x1 - dx1 * h1, z1 - dz1 * h1), V(x1, z1));
    const n = Math.max(2, Math.ceil(c.getLength() / 1.5));
    for (let k = i ? 1 : 0; k <= n; k++) { const p = c.getPointAt(k / n); p.y = lift(p.x, p.z); pts.push(p); }
  }
  return new THREE.CatmullRomCurve3(pts, false, 'centripetal');
}
export const LEG_ORDER = ['AB', 'BC', 'CD', 'DE', 'EA'];
