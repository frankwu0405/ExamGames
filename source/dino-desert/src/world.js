// The King's kingdom, in one place for the map and the ride areas.
// A half-circle: the Palace at the middle of the flat edge, four walled layers around it, the islands off the flat edge.
// World units: x to the east, z toward the islands (the flat edge is z = 0, the kingdom is at z < 0).
// Angles are in degrees, 0 = east, 90 = straight in from the coast, 180 = west.
export const R = [0, 60, 130, 200, 270, 345]; // ring radii: palace cliff, then the walls between layers, then the outer wall
export const LAYERS = [
  { n: 1, id: 'badlands', pool: 'reading', name: 'The Red Badlands', short: 'Red Badlands', r0: R[4], r1: R[5], color: '#c8643a', ground: 0xc8754a, enter: 178, fort: 35, oasis: 168, boss: 'Rattlejaw', frees: 'Brick',
    cages: [{ id: 'c1a', a: 120, r: .8, label: 'Raider camp' }, { id: 'c1b', a: 70, r: .25, label: 'Bone pit' }], strays: { need: 5, kind: 'Raiders and Sand Raptors' } },
  { n: 2, id: 'quarry', pool: 'science', name: 'The Iron Quarry', short: 'Iron Quarry', r0: R[3], r1: R[4], color: '#8a7f78', ground: 0x8a7f78, enter: 35, fort: 145, oasis: 46, boss: 'Ironhide', frees: 'Spike',
    cages: [{ id: 'c2a', a: 80, r: .7 }, { id: 'c2b', a: 120, r: .3 }], strays: { need: 5, kind: 'Armour brutes' } },
  { n: 3, id: 'dunes', pool: 'words', name: 'The Dune Sea & Sky Spires', short: 'Dune Sea', r0: R[2], r1: R[3], color: '#e6d2a0', ground: 0xe6d2a0, enter: 145, fort: 38, oasis: 134, boss: 'Queen Shriek', frees: 'Bo',
    cages: [{ id: 'c3a', a: 95, r: .6 }, { id: 'c3b', a: 60, r: .3 }], strays: { need: 5, kind: 'Skyclaws' } },
  { n: 4, id: 'forest', pool: 'maths', name: 'The Forest Kingdom', short: 'Forest Kingdom', r0: R[1], r1: R[2], color: '#5f8f3a', ground: 0x5f8f3a, enter: 38, fort: 140, oasis: 50, boss: 'Grumble the Tower', frees: 'Grandpa Bronto',
    cages: [{ id: 'c4a', a: 80, r: .5 }, { id: 'c4b', a: 110, r: .5 }], strays: { need: 5, kind: 'War long-necks and the Guard' } },
];
export const FREED_TOTAL = 20;
export const FOG_STEP = 10; // the map's fog is lifted in 10° slices of each layer

export const rad = d => d * Math.PI / 180;
export const polar = (a, r) => ({ x: r * Math.cos(rad(a)), z: -r * Math.sin(rad(a)) });
export const angleOf = (x, z) => { let a = Math.atan2(-z, x) * 180 / Math.PI; if (a < -90) a += 360; return a; };
export const mid = L => (L.r0 + L.r1) / 2;
export const at = (L, a, f = .5) => polar(a, L.r0 + (L.r1 - L.r0) * f); // f: 0 = inner wall, 1 = outer wall

// the landing on the sand flats, just off the outer wall's western tip
export const LANDING = { x: -R[5] + 22, z: 34 };

// progress in a layer, from the desert save
export function layerState(sv, L) {
  const s = (sv.layers && sv.layers[L.n]) || {};
  // Frank, 28 Dec: no unlock steps. Every layer is open from the start and every fort's drawbridge is down; the guards are still
  // there to fight for practice, and each boss still has to be beaten to free his friend (the King's Palace follows Grumble).
  return { open: true, beaten: s.beaten || 0, boss: !!s.boss, fortOpen: true, fog: s.fog || [], cages: s.cages || [] };
}
export function ensureLayer(sv, n) { sv.layers = sv.layers || {}; return sv.layers[n] || (sv.layers[n] = { beaten: 0, boss: false, fog: [], cages: [] }); }
// lift the fog around a spot (the slice you're in and the ones beside it)
export function reveal(sv, n, a) { const s = ensureLayer(sv, n), k = Math.floor(clampA(a) / FOG_STEP); let ch = false;
  for (const i of [k - 1, k, k + 1]) if (i >= 0 && i < 180 / FOG_STEP && !s.fog.includes(i)) { s.fog.push(i); ch = true; } return ch; }
const clampA = a => Math.max(0, Math.min(179.9, a));
