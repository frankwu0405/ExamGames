// WORD ISLAND — a town that grows one neighbourhood per lesson.
// Each lesson, Builder Bob builds a new piece of land out from the island (always away from Pebble Town), and that week's
// neighbourhood grows on it: 2–3 buildings whose parts are the spelling words, decorations unlocked by the vocab words, and
// the 2–3 neighbours who move in when their building is finished.
// The loop: PRACTISE (repeatable rounds, coins for every right answer, streak bonuses) → a word answered right twice unlocks
// its part or decoration → coins BUILD it → finished buildings bring their owner to live there.
import { S, save, h, sfx, say, hush, pip, wait, giveCoins, confetti, renderCoins } from './core.js';
import { T, ISLES, isleFly, isleGrow, labelsVisible, overview } from './town3d.js';
import { person } from './folk.js';
import * as F from './folk.js';
import { TASK, SPELL, PLURAL, FILL, VOCAB } from './wordbridge.js';
import { talk, talkEnd } from './story.js';
import { shuffle } from './mathgen.js';

const PART_COST = 30, DECOR_COST = 20, NEED = 2;   // coins per part / decoration; right answers needed to unlock a word
// ---------------------------------------------------------------- the neighbourhoods
export const HOODS = [
  { lesson: 11, name: 'Market Corner', at: [22, 1.5], R: 9.5, seed: 2.6,
    buildings: [
      { id: 'market', name: 'The Market', at: [-3.6, -3.2], parts: ['grapes', 'eggs', 'dishes', 'boxes'],
        keeper: { name: 'Mrs. Egg', role: 'the market cook', shirt: 0xFFFDF4, hat: 'chef', line: 'Fresh eggs and sweet grapes! Would you like another?' } },
      { id: 'park', name: 'Pond Park', at: [1.2, 4.6], parts: ['ducks', 'bikes', 'wishes'],
        keeper: { name: 'Dan', role: 'the park keeper', shirt: 0x4FB3D9, hat: 'cap', line: 'The ducks love the pond. Make a wish at the well!' } },
      { id: 'shop', name: 'Daisy’s Dress Shop', at: [4.6, -3.6], parts: ['dresses', 'names', 'bells'],
        keeper: { name: 'Daisy', role: 'the dress maker', shirt: 0xF49AA4, hat: 'bow', line: 'Ding! My door bell rings when friends come in.' } },
    ],
    decor: [
      { w: 'pool', name: 'a swimming pool', at: [-5.6, 3.2] }, { w: 'cool', name: 'a cool lemonade cart', at: [0.4, -0.2] },
      { w: 'invite', name: 'party flags and a WELCOME sign', at: [0.6, -4.6] }, { w: 'uncle', name: 'Uncle’s bench and tree', at: [6.4, 1.8] },
      { w: 'another', name: 'another flower garden', at: [-6.4, -0.6] },
    ] },
];
const PART_NAMES = { grapes: 'grape stall', eggs: 'egg stall', dishes: 'dish stall', boxes: 'box stall + roof', ducks: 'duck pond', bikes: 'bike path', wishes: 'wishing well', dresses: 'dress shop', names: 'name sign', bells: 'bell tower' };
const I = ISLES.word;
const st = () => { const s = (S.wi = S.wi || {}); s.ok = s.ok || {}; s.parts = s.parts || {}; s.decor = s.decor || {}; s.land = s.land || {}; return s; };
const unlocked = w => (st().ok[w] || 0) >= NEED;

// ---------------------------------------------------------------- 3D: the neighbourhood's land, buildings, parts and decorations
const made = {}, people = [];
let wsLabel = null;
const hoodG = {};
const V = (x, y, z) => new T.THREE.Vector3(x, y, z);
function hoodGroup(H, animate) {
  if (hoodG[H.lesson]) return hoodG[H.lesson];
  isleGrow('word', H.at[0], H.at[1], H.R, H.seed, animate);
  const g = new T.THREE.Group(); g.position.set(H.at[0], 0, H.at[1]); I.group.add(g); hoodG[H.lesson] = g;
  // a little cobbled street through the middle
  const road = new T.THREE.Mesh(new T.THREE.CircleGeometry(2.4, 24), T.toon(0xE9DCC0)); road.rotation.x = -Math.PI / 2; road.position.y = 0.03; g.add(road);
  return g;
}
const facing = (x, z) => Math.atan2(-x, -z);   // things face the middle of their neighbourhood
function bGroup(H, B) { const key = 'b:' + B.id; if (made[key]) return made[key]; T.walkObs.push({ key: 'word', x: H.at[0] + B.at[0], z: H.at[1] + B.at[1], r: 3.0 }); const g = new T.THREE.Group(); g.position.set(B.at[0], 0, B.at[1]); g.rotation.y = facing(B.at[0], B.at[1]); hoodGroup(H).add(g); made[key] = g; return g; }
const awning = (b, x, w, col) => { for (let k = 0; k < 4; k++) b.box(w / 4, 0.08, 0.9, k % 2 ? 0xFFFDF4 : col, x - w / 2 + w / 8 + k * w / 4, 1.75, 0.55, { rx: 0.28, line: 0.01 }); };
// each part: draws itself into the building's group
const PARTS = {
  // The Market: a wooden platform with four stalls under striped awnings, and a big roof once the box stall is in
  grapes: b => { frame(b); stall(b, -1.9, 0x7A5BA6); for (let k = 0; k < 7; k++) b.ball(0.13, 0x7A5BA6, -2.2 + (k % 4) * 0.18, 1.0 + Math.floor(k / 4) * 0.16, 0.3, { line: 0.01 }); },
  eggs: b => { frame(b); stall(b, -0.65, 0xFFC94A); b.cyl(0.35, 0.28, 0.25, 0xC98B4F, -0.65, 0.98, 0.3, { seg: 10, line: 0.01 }); for (let k = 0; k < 5; k++) { const e = b.ball(0.1, 0xFFFDF4, -0.85 + k * 0.1, 1.15, 0.3, { line: 0.01 }); e.scale.y = 1.3; } },
  dishes: b => { frame(b); stall(b, 0.6, 0x4FB3D9); for (let k = 0; k < 4; k++) b.cyl(0.22, 0.22, 0.04, 0xFFFDF4, 0.45 + (k % 2) * 0.35, 0.92 + Math.floor(k / 2) * 0.06, 0.3, { seg: 12, line: 0.01 }); },
  boxes: b => { frame(b); stall(b, 1.85, 0xC98B4F); [[1.7, 0.95, 0.25], [2.0, 0.95, 0.3], [1.85, 1.2, 0.28]].forEach(([x, y, z]) => b.box(0.28, 0.24, 0.28, 0xC98B4F, x, y, z, { line: 0.01 }));
    b.box(5.2, 0.16, 2.4, 0xC2513F, 0, 2.45, -0.1, { line: 0.03 }); b.cone(2.9, 0.9, 0xC2513F, 0, 3.0, -0.1, { seg: 4, ry: Math.PI / 4 }).scale.z = 0.5; sign(b, 'MARKET', 0, 2.3, 1.12, 1.8); },
  // Pond Park: a pond with ducks and a duck house, a bike path with a rack, and a wishing well
  ducks: b => { const w = new T.THREE.Mesh(new T.THREE.CircleGeometry(1.6, 24), T.toon(0x4FB3D9)); w.rotation.x = -Math.PI / 2; w.position.set(-1.2, 0.05, 0); b.g.add(w);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; b.box(0.36, 0.2, 0.28, 0xB3AC9C, -1.2 + Math.cos(a) * 1.7, 0.1, Math.sin(a) * 1.7, { ry: -a, line: 0.01 }); }
    [[-1.5, 0.3], [-0.8, -0.4], [-1.0, 0.6]].forEach(([x, z]) => { b.ball(0.16, 0xFFFDF4, x, 0.18, z, { line: 0.01 }); b.ball(0.09, 0xFFFDF4, x, 0.34, z + 0.12, { line: 0.01 }); b.cone(0.05, 0.1, 0xF08A2E, x, 0.33, z + 0.24, { rx: Math.PI / 2, line: 0 }); });
    b.box(0.6, 0.4, 0.5, 0xF7DDA8, -2.8, 0.2, -1.1, { line: 0.02 }); b.cone(0.5, 0.35, 0x4FB3D9, -2.8, 0.58, -1.1, { seg: 4, ry: Math.PI / 4 }); },
  bikes: b => { const path = new T.THREE.Mesh(new T.THREE.PlaneGeometry(4.6, 0.9), T.toon(0xD9C49A)); path.rotation.x = -Math.PI / 2; path.position.set(0.4, 0.04, 1.7); b.g.add(path);
    b.box(1.4, 0.06, 0.06, 0x8D8D99, 1.4, 0.5, 0.9, { line: 0 }); [0.9, 1.9].forEach(x => { [-0.22, 0.22].forEach(dx => { const wh = new T.THREE.Mesh(new T.THREE.TorusGeometry(0.2, 0.035, 6, 14), T.toon(0x2E2A4F)); wh.position.set(x + dx, 0.22, 0.9); b.g.add(wh); });
      b.box(0.46, 0.05, 0.05, x === 0.9 ? 0xEF5B4C : 0x5DBA6B, x, 0.35, 0.9, { line: 0 }); b.box(0.05, 0.22, 0.05, 0x2E2A4F, x + 0.15, 0.45, 0.9, { line: 0 }); }); },
  wishes: b => { b.cyl(0.55, 0.6, 0.6, 0xB3AC9C, 2.2, 0.3, -0.6, { seg: 12 }); b.cyl(0.42, 0.42, 0.05, 0x2E4F8A, 2.2, 0.6, -0.6, { seg: 12, line: 0 });
    b.box(0.08, 1.1, 0.08, 0x8A5A3B, 1.75, 1.0, -0.6); b.box(0.08, 1.1, 0.08, 0x8A5A3B, 2.65, 1.0, -0.6); b.cone(0.8, 0.5, 0xC2513F, 2.2, 1.75, -0.6, { seg: 4, ry: Math.PI / 4 }); b.cyl(0.12, 0.1, 0.16, 0xC98B4F, 2.2, 1.05, -0.6, { seg: 8, line: 0.01 }); },
  // Daisy's Dress Shop: the shop with dresses in the window → its big name sign → a bell tower on top
  dresses: b => { b.box(3.0, 2.2, 2.2, 0xFBE3E6, 0, 1.1, -0.2); b.box(3.2, 0.18, 2.4, 0xF49AA4, 0, 2.28, -0.2, { line: 0.02 }); b.box(0.6, 1.1, 0.06, 0x8A5A3B, 0.9, 0.55, 0.92, { line: 0.01 });
    b.box(1.5, 1.0, 0.06, 0xBFE6F5, -0.55, 1.0, 0.92, { line: 0.02 }); [-0.95, -0.15].forEach((x, k) => { b.cone(0.22, 0.6, k ? 0xF49AA4 : 0x7A5BA6, x, 0.85, 0.98, { seg: 8, line: 0.01 }); b.ball(0.08, 0xF7DDA8, x, 1.2, 0.98, { line: 0.01 }); });
    awning(b, -0.55, 1.6, 0xF49AA4); },
  names: b => { b.cone(2.3, 1.1, 0xF49AA4, 0, 2.9, -0.2, { seg: 4, ry: Math.PI / 4 }).scale.z = 0.75; sign(b, 'DAISY’S DRESSES', 0, 1.95, 0.95, 2.6); },
  bells: b => { b.box(0.7, 0.7, 0.7, 0xFFF4D6, 0, 3.6, -0.2); b.cone(0.6, 0.6, 0xF49AA4, 0, 4.25, -0.2, { seg: 4, ry: Math.PI / 4 }); b.cone(0.22, 0.32, 0xFFC94A, 0, 3.55, 0.16, { seg: 10, line: 0.01 }); b.ball(0.06, 0xFFC94A, 0.9, 1.32, 1.0, { line: 0.01 }); },
};
// signs of what's coming: a building site (rope barrier, cones, lumber and bricks, a name board) until the building is finished,
// and a covered crate where a decoration will go
function site(H, B) { const key = 's:' + B.id; if (made[key] || bDone(B)) return; const g = new T.THREE.Group(); bGroup(H, B).add(g); made[key] = g; const b = T.builder(g);
  const W = B.id === 'park' ? 3.4 : 2.8, D2 = B.id === 'park' ? 2.6 : 1.6;
  T.isleTap(g, [W * 2 + 1, 2.4, D2 * 2 + 1], [0, 1.2, 0], () => window.dispatchEvent(new Event('workshop')));
  [[-W, -D2], [W, -D2], [W, D2], [-W, D2]].forEach(([x, z]) => b.box(0.1, 0.7, 0.1, 0x8A5A3B, x, 0.35, z, { line: 0.01 }));
  [[-W, -D2, W, -D2], [W, -D2, W, D2], [W, D2, -W, D2], [-W, D2, -W, -D2]].forEach(([x1, z1, x2, z2]) => { const len = Math.hypot(x2 - x1, z2 - z1); b.box(len, 0.04, 0.04, 0xF2C14E, (x1 + x2) / 2, 0.6, (z1 + z2) / 2, { ry: -Math.atan2(z2 - z1, x2 - x1), line: 0 }); });
  [[W + 0.5, D2 + 0.3], [-W - 0.4, D2 + 0.4]].forEach(([x, z]) => { b.cone(0.2, 0.55, 0xF08A2E, x, 0.28, z, { seg: 10, line: 0.01 }); b.cyl(0.14, 0.16, 0.08, 0xFFFDF4, x, 0.3, z, { seg: 10, line: 0 }); });
  for (let k = 0; k < 4; k++) b.box(1.6, 0.12, 0.26, k % 2 ? 0xC98B4F : 0xB8763F, -W + 1.2, 0.08 + k * 0.13, -D2 + 0.6 + (k % 2) * 0.05, { ry: (k % 2) * 0.12, line: 0.01 });
  for (let k = 0; k < 6; k++) b.box(0.3, 0.16, 0.16, 0xC2513F, W - 1.1 + (k % 3) * 0.32, 0.08 + Math.floor(k / 3) * 0.17, -D2 + 0.5, { line: 0.01 });
  b.box(0.08, 1.2, 0.08, 0x8A5A3B, 0, 0.6, D2 + 0.25, { line: 0.01 }); const sg = T.isleSign(B.name, 1.9, 0.5); sg.position.set(0, 1.3, D2 + 0.3); g.add(sg);
}
function clearSite(B) { const g = made['s:' + B.id]; if (g) { g.parent.remove(g); made['s:' + B.id] = null; } }
function crate(H, D) { const key = 'c:' + D.w; if (made[key] || st().decor[D.w]) return; const g = new T.THREE.Group(); g.position.set(D.at[0], 0, D.at[1]); hoodGroup(H).add(g); made[key] = g; const b = T.builder(g);
  b.box(0.6, 0.5, 0.6, 0xC98B4F, 0, 0.25, 0, { line: 0.02 }); b.box(0.66, 0.08, 0.66, 0x5DBA6B, 0, 0.52, 0, { line: 0.01 }); b.box(0.06, 0.52, 0.62, 0x8A5A3B, 0, 0.26, 0, { line: 0 }); }
function frame(b) { if (b.g.userData.framed) return; b.g.userData.framed = true; b.box(5.0, 0.2, 2.2, 0xC98B4F, 0, 0.1, 0, { line: 0.02 }); [[-2.4, 0.95], [2.4, 0.95], [-2.4, -0.95], [2.4, -0.95]].forEach(([x, z]) => b.box(0.14, 2.2, 0.14, 0x8A5A3B, x, 1.2, z)); }
function stall(b, x, col) { b.box(1.1, 0.7, 0.8, 0xF7DDA8, x, 0.55, 0.2, { line: 0.02 }); awning(b, x, 1.2, col); }
function sign(b, txt, x, y, z, w) { const s = T.isleSign(txt, w, w * 0.22); s.position.set(x, y, z); b.g.add(s); return s; }
const DECOR = {
  pool: b => { b.box(2.6, 0.22, 1.7, 0xFFFDF4, 0, 0.11, 0, { line: 0.02 }); const w = new T.THREE.Mesh(new T.THREE.PlaneGeometry(2.2, 1.3), T.toon(0x56C2E2)); w.rotation.x = -Math.PI / 2; w.position.y = 0.23; b.g.add(w); b.box(0.06, 0.5, 0.06, 0x8D8D99, 1.15, 0.45, 0.6, { line: 0 }); b.box(0.6, 0.05, 0.5, 0xEF5B4C, -0.6, 0.27, 0.95, { line: 0.01 }); },
  cool: b => { b.box(1.0, 0.6, 0.6, 0xFFC94A, 0, 0.5, 0, { line: 0.02 }); [-0.35, 0.35].forEach(x => { const wh = new T.THREE.Mesh(new T.THREE.TorusGeometry(0.16, 0.04, 6, 12), T.toon(0x2E2A4F)); wh.position.set(x, 0.18, 0.32); b.g.add(wh); });
    b.box(0.05, 0.9, 0.05, 0x8A5A3B, 0, 1.2, 0, { line: 0 }); b.cone(0.7, 0.3, 0xEF5B4C, 0, 1.7, 0, { seg: 8 }); b.cyl(0.08, 0.07, 0.2, 0xFFF59A, -0.2, 0.9, 0.1, { seg: 8, line: 0.01 }); },
  invite: b => { b.box(0.1, 2.4, 0.1, 0x8A5A3B, -2.2, 1.2, 0); b.box(0.1, 2.4, 0.1, 0x8A5A3B, 2.2, 1.2, 0); sign(b, 'WELCOME!', 0, 1.6, 0.06, 2.4);
    for (let k = 0; k < 9; k++) b.cone(0.13, 0.26, [0xEF5B4C, 0xFFC94A, 0x4FB3D9][k % 3], -2 + k * 0.5, 2.2 - Math.sin(k / 8 * Math.PI) * 0.25, 0, { rx: Math.PI, seg: 3, line: 0.01 }); },
  uncle: b => { b.box(1.4, 0.08, 0.45, 0xC98B4F, 0, 0.45, 0, { line: 0.02 }); b.box(1.4, 0.4, 0.06, 0xC98B4F, 0, 0.7, -0.2, { line: 0.02 }); [-0.6, 0.6].forEach(x => b.box(0.08, 0.42, 0.4, 0x6B4A33, x, 0.21, 0)); T.tree(b, 1.4, -0.8, 0.2); },
  another: b => { for (let k = 0; k < 9; k++) { const x = (k % 3 - 1) * 0.55, z = (Math.floor(k / 3) - 1) * 0.55; b.cyl(0.03, 0.03, 0.35, 0x5DBA6B, x, 0.18, z, { seg: 5, line: 0 }); b.ball(0.13, [0xEF5B4C, 0xFFC94A, 0xF49AA4, 0x7A5BA6][k % 4], x, 0.4, z, { line: 0.01 }); } b.box(1.9, 0.12, 1.9, 0x8C6A48, 0, 0.06, 0, { line: 0.01 }); },
};
function addPart(H, B, w, animate) {
  const g = bGroup(H, B), sub = new T.THREE.Group(); g.add(sub); const b = T.builder(sub); b.g = sub; b.g.userData = g.userData; PARTS[w](Object.assign(b, { g: sub }));
  // frame() marks the building (not the part) as framed
  if (animate) pop(sub, g);
}
function addDecor(H, D, animate) {
  const g = new T.THREE.Group(); g.position.set(D.at[0], 0, D.at[1]); g.rotation.y = facing(D.at[0], D.at[1]); hoodGroup(H).add(g); const b = T.builder(g); b.g = g; DECOR[D.w](b); made['d:' + D.w] = g; if (animate) pop(g, g);
}
function pop(m, anchor) { m.scale.setScalar(0.01); sfx('build'); const t0 = performance.now(); const step = () => { const q = Math.min(1, (performance.now() - t0) / 700); m.scale.setScalar(Math.max(0.01, q + Math.sin(q * Math.PI) * 0.18)); if (q < 1) requestAnimationFrame(step); }; step();
  const w = anchor.getWorldPosition(V(0, 0, 0)); T.dust(w.x, w.y + 0.2, w.z, 18); T.sparkles(w.x, w.y + 1.5, w.z, 22); }

// ---------------------------------------------------------------- neighbours: they wander their neighbourhood and say hello when tapped
function moveIn(H, B, animate) {
  if (made['p:' + B.id]) return; const K = B.keeper, P = person(K.shirt, K.hat, K.name.length * 7, 0.95); const g = P.g; made['p:' + B.id] = P;
  const c = hoodGroup(H).localToWorld(V(B.at[0] * 0.5, 0, B.at[1] * 0.5)); g.position.copy(c); T.scene.add(g);
  const f = Object.assign(P, { K, H, to: null, wait: Math.random() * 2, phase: Math.random() * 6, speed: 0.6 + Math.random() * 0.3, bubble: null, bubbleT: 0 });
  f.label = T.makeLabel(K.name, 'speech-label', () => hello(f)); people.push(f);
  T.isleTap(g, [1.8, 2.8, 1.8], [0, 1.3, 0], () => hello(f));
  T.isleTap(bGroup(H, B), [6.5, 4, 5], [0, 2, 0], () => window.dispatchEvent(new Event('workshop')));
  if (animate) pop(g, g);
  return f;
}
function hello(f, text) { if (f.bubble) f.bubble.remove(); const t = text || f.K.line; f.bubble = T.makeLabel(t, 'speech-label', () => {}); f.bubbleT = 4.5; f.wait = 4.5; f.to = null; say(t); }
function tick(t, dt) {
  for (const f of people) {
    const g = f.g, home = hoodGroup(f.H);
    if (f.wait > 0) { f.wait -= dt; f.L.rotation.x *= 0.8; f.R.rotation.x *= 0.8; f.AL.rotation.x *= 0.8; f.AR.rotation.x *= 0.8; if (f.wait <= 0) { const a = Math.random() * Math.PI * 2, r = Math.random() * 2.2; f.to = home.localToWorld(V(Math.cos(a) * r, 0, Math.sin(a) * r)); } }
    else if (f.to) { const dx = f.to.x - g.position.x, dz = f.to.z - g.position.z, d = Math.hypot(dx, dz);
      if (d < 0.2) { f.to = null; f.wait = 2 + Math.random() * 5; }
      else { const sp = f.speed * dt; g.position.x += dx / d * sp; g.position.z += dz / d * sp; g.rotation.y = Math.atan2(dx, dz); f.phase += dt * f.speed * 9; const sw = Math.sin(f.phase) * 0.55; f.L.rotation.x = sw; f.R.rotation.x = -sw; f.AL.rotation.x = -sw * 0.8; f.AR.rotation.x = sw * 0.8; } }
    g.position.y = I.pos.y; const v = g.position.clone(); v.y += 2.1;
    if (f.bubble) { f.bubbleT -= dt; if (f.bubbleT <= 0) { f.bubble.remove(); f.bubble = null; } else T.placeLabel(f.bubble, v.clone().add(V(0, 0.3, 0))); }
    f.label.style.display = f.bubble ? 'none' : ''; if (!f.bubble) T.placeLabel(f.label, v);
  }
  if (wsLabel) { T.placeLabel(wsLabel, I.group.localToWorld(V(-6.4, 4.6, -4.2))); wsLabel.style.display = T.viewingNow() === 'word' ? '' : 'none'; }
}
const bDone = B => B.parts.every(w => st().parts[w]);

// ---------------------------------------------------------------- on load: rebuild what she has built
export function syncWordIsle(open) {
  if (!open) return; const s = st();
  HOODS.forEach(H => { if (!s.land[H.lesson]) return; hoodGroup(H, false);
    H.buildings.forEach(B => { B.parts.forEach(w => { if (s.parts[w] && !made['x:' + w]) { made['x:' + w] = 1; addPart(H, B, w, false); } }); if (bDone(B)) { clearSite(B); moveIn(H, B, false); } else site(H, B); });
    H.decor.forEach(D => { if (s.decor[D.w] && !made['d:' + D.w]) addDecor(H, D, false); else crate(H, D); }); });
  if (!wsLabel) { wsLabel = T.makeLabel('🔨 Builder Bob', 'place-label', () => window.dispatchEvent(new Event('workshop'))); T.ticks.push(tick); }
}
export const homesBuilt = () => Object.keys(st().parts).length;
export const buildStats = () => ({ built: Object.keys(st().parts).length + Object.keys(st().decor).length, total: HOODS.reduce((n, H) => n + H.buildings.reduce((m, B) => m + B.parts.length, 0) + H.decor.length, 0) });

// ---------------------------------------------------------------- the practice round: quick repeated questions on this lesson's words
const SP11 = SPELL.slice(10), FILL11 = FILL.slice(5), VOC11 = VOCAB.slice(5);
function roundItems(H) {
  const s = st(), weight = w => 1 / (1 + (s.ok[w] || 0)) + (s.miss && s.miss[w] ? 0.6 : 0);   // words she knows less come up more
  const pickW = (list, key) => { const ws = list.map(x => [x, weight(key(x))]); let tot = ws.reduce((a, b) => a + b[1], 0), r = Math.random() * tot; for (const [x, wt] of ws) { r -= wt; if (r <= 0) return x; } return ws[0][0]; };
  const out = [];
  for (let k = 0; k < 6; k++) {
    const kind = ['spell', 'plural', 'vocab', 'spell', 'vocab', 'plural'][k];
    if (kind === 'spell') { const it = pickW(SP11, x => x.w); out.push({ kind, w: it.w, it }); }
    else if (kind === 'plural') { const sp = pickW(SP11, x => x.w), p = PLURAL.find(q => q.w + (q.es ? 'es' : 's') === sp.w); out.push(p ? { kind, w: sp.w, it: p } : { kind: 'spell', w: sp.w, it: sp }); }
    else { const f = pickW(FILL11, x => x[1]); out.push({ kind, w: f[1], it: { type: 'fill', t: f[0], ans: f[1], pool: VOC11 } }); }
  }
  return out;
}
async function practiceRound(H, body, coinsEl, cancel) {
  const s = st(); let streak = 0, earned = 0; const items = roundItems(H);
  for (let k = 0; k < items.length; k++) {
    const q = items[k]; body.innerHTML = '';
    body.append(h('div', { class: 'wi-round' }, `Question ${k + 1} of ${items.length}`, h('span', { class: 'wi-streak' }, streak >= 2 ? `🔥 ${streak} in a row!` : '')));
    const host = h('div', { class: 'wb-body' }); body.append(host);
    const run = q.kind === 'spell' ? TASK.spell(host, q.it) : q.kind === 'plural' ? TASK.plural(host, q.it) : TASK.sent(host, q.it);
    const first = await Promise.race([run, cancel]); if (first === null) return earned;
    const was = unlocked(q.w);
    if (first) { s.ok[q.w] = (s.ok[q.w] || 0) + 1; streak++; if (s.miss) delete s.miss[q.w]; } else { streak = 0; s.miss = s.miss || {}; s.miss[q.w] = 1; }
    const c = (first ? 3 : 1) + (streak && streak % 3 === 0 ? 3 : 0); earned += c; giveCoins(c, coinsEl); save();
    if (!was && unlocked(q.w)) { sfx('great'); pip(`New! “${q.w}” unlocked ${PART_NAMES[q.w] ? 'the ' + PART_NAMES[q.w] : 'a decoration'}!`, { mood: 'happy', hold: 2600 }); await wait(900); }
  }
  return earned;
}

// ---------------------------------------------------------------- the Word Workshop panel: Practise · Build
export async function openWorkshop(hooks) {
  const s = st(), H = HOODS[0]; hush(); hooks.hud(false); labelsVisible(false); F.folkLabels(false);
  await isleFly('word', 1600);
  S.story = S.story || {};
  // today's ten little houses become the start of Market Corner (nothing she did is lost)
  if (s.built && s.built.length && !s.v2) {
    const M = H.buildings[0]; s.built.forEach(w => { s.ok[w] = Math.max(s.ok[w] || 0, M.parts.includes(w) ? NEED : 1); }); M.parts.forEach(w => { s.parts[w] = 1; });
    s.v2 = 1; s.migrated = 1; delete s.built; save();
    await talk('mayor', `${S.name}, your words brought ten friends to Word Island. Thank you!`);
    await talk('mayor', 'Ten tiny houses are too crowded, so let’s build a real neighbourhood: Market Corner.');
    await talk('pip', 'All your work today built its first building: The Market! Mrs. Egg is moving in.'); talkEnd();
  } else if (!S.story.wiIntro) {
    S.story.wiIntro = 1; s.v2 = 1; save();
    await talk('mayor', 'Welcome to Word Island! Every lesson, a new neighbourhood grows here.');
    await talk('pip', 'Practise the words to earn coins. Then build!'); talkEnd();
  }
  // the land for this lesson's neighbourhood: Builder Bob builds it out from the shore, away from Pebble Town
  if (!s.land[H.lesson]) {
    await talk('mayor', `This week’s neighbourhood is ${H.name}. But there is no room for it yet.`);
    await talk('pip', 'Builder Bob can help! He builds new land with sand and stones.');
    const c = I.group.localToWorld(V(H.at[0], 0, H.at[1])); T.fly(c.clone().add(V(-14, 12, 14)), c.clone(), 1400);
    await talk('mayor', 'Builder Bob and his crew are building it by the shore. Look!'); talkEnd();
    hoodGroup(H, true); s.land[H.lesson] = 1; save(); await wait(1700); sfx('great');
    await talk('pip', `New land! This is where ${H.name} will grow.`); talkEnd();
  }
  syncWordIsle(true);
  if (s.migrated === 1) { s.migrated = 2; save(); const M = H.buildings[0], g = bGroup(H, M), wp = g.getWorldPosition(V(0, 0, 0));
    await T.fly(wp.clone().add(V(-5, 6, 8)), wp.clone().add(V(0, -0.8, 0)), 1200); sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 60);
    const f = made['p:' + M.id]; if (f) hello(f, `Hi, ${S.name}! I’m ${M.keeper.name}. ${M.keeper.line}`);
    await talk('pip', 'The other friends are waiting in Pebble Town. Practise the words to build their homes!'); talkEnd(); }
  const c0 = I.group.localToWorld(V(H.at[0], 0, H.at[1])); T.fly(c0.clone().add(V(-6, 13, 15)), c0.clone().add(V(0, -2.5, 0)), 1200);

  let wake = null, tab = 'build';
  const coinsEl = h('span', { class: 'wi-coins' }, `🪙 ${S.coins || 0}`);
  const tabsEl = h('div', { class: 'wi-tabs' });
  const body = h('div', { class: 'wb-body' });
  const rmBar = hooks.bar('Builder Bob', () => { if (wake) wake(); close(); });
  const sheet = h('div', { class: 'wb-sheet' }, h('div', { class: 'wb-head' }, h('span', { class: 'wb-title' }, `Builder Bob · ${H.name}`), tabsEl, coinsEl), body);
  document.body.append(sheet); document.body.classList.add('wb-open');
  let closed; const closedP = new Promise(r => { closed = r; });
  const close = () => closed();
  const refreshCoins = () => { coinsEl.textContent = `🪙 ${S.coins || 0}`; };
  const drawTabs = () => { tabsEl.innerHTML = ''; [['practice', '✏️ Practise'], ['build', '🔨 Build']].forEach(([k, t]) => tabsEl.append(h('button', { class: 'wi-tab' + (tab === k ? ' on' : ''), onclick: () => { if (wake) return; tab = k; show(); } }, t))); };
  const show = () => { drawTabs(); refreshCoins(); body.innerHTML = ''; tab === 'build' ? drawBuild() : drawPractice(); };
  function drawPractice() {
    body.append(h('p', { class: 'wi-note' }, 'A quick round of 6 questions on this week’s words. Every right answer earns coins — right the first time earns more, and 3 in a row is a bonus! Get a word right twice to unlock what it builds.'),
      h('button', { class: 'btn green', onclick: async () => {
        sheet.classList.add('busy'); const cancel = new Promise(r => { wake = () => r(null); });
        const got = await practiceRound(H, body, coinsEl, cancel); wake = null; sheet.classList.remove('busy'); refreshCoins();
        body.innerHTML = ''; body.append(h('p', { class: 'wi-note big' }, `Round done! +${got} coins.`), h('div', { class: 'wi-row' }, h('button', { class: 'btn green', onclick: () => { show(); body.querySelector('.btn.green') && body.querySelector('.btn.green').click(); } }, 'Another round'), h('button', { class: 'btn paper', onclick: () => { tab = 'build'; show(); } }, 'Go build')));
      } }, 'Start a round'));
  }
  function drawBuild() {
    const list = h('div', { class: 'wi-build' });
    H.buildings.forEach(B => {
      const row = h('div', { class: 'wi-b' }, h('div', { class: 'wi-bname' }, B.name + (bDone(B) ? ` ✓ · ${B.keeper.name} lives here` : '')));
      const nextIdx = B.parts.findIndex(w => !s.parts[w]);
      B.parts.forEach((w, k) => {
        const built = s.parts[w], open = unlocked(w), isNext = k === nextIdx, canPay = (S.coins || 0) >= PART_COST;
        row.append(h('button', { class: 'wi-part' + (built ? ' built' : open ? '' : ' locked'), disabled: built || !open || !isNext || !canPay,
          title: built ? 'Built' : !open ? `Practise “${w}” to unlock` : !isNext ? 'Build the parts in order' : '',
          onclick: () => buyPart(B, w) }, h('b', {}, w), h('small', {}, built ? '✓ built' : !open ? `🔒 practise (${s.ok[w] || 0}/${NEED})` : !isNext ? 'next…' : `🪙 ${PART_COST}`)));
      });
      list.append(row);
    });
    const drow = h('div', { class: 'wi-b' }, h('div', { class: 'wi-bname' }, 'Decorations'));
    H.decor.forEach(D => { const built = s.decor[D.w], open = unlocked(D.w), canPay = (S.coins || 0) >= DECOR_COST;
      drow.append(h('button', { class: 'wi-part' + (built ? ' built' : open ? '' : ' locked'), disabled: built || !open || !canPay, onclick: () => buyDecor(D) }, h('b', {}, D.w), h('small', {}, built ? '✓ ' + D.name : !open ? `🔒 practise (${s.ok[D.w] || 0}/${NEED})` : `🪙 ${DECOR_COST} · ${D.name}`))); });
    list.append(drow); body.append(list);
    if ((S.coins || 0) < PART_COST) body.append(h('p', { class: 'wi-note' }, 'Need more coins? Practise a round!'));
  }
  async function buyPart(B, w) {
    if ((S.coins || 0) < PART_COST) return; S.coins -= PART_COST; renderCoins(); s.parts[w] = 1; made['x:' + w] = 1; save(); refreshCoins(); sheet.classList.add('busy');
    const g = bGroup(H, B), wp = g.getWorldPosition(V(0, 0, 0)), dir = wp.clone().sub(I.group.localToWorld(V(H.at[0], 0, H.at[1]))).setY(0).normalize();
    await T.fly(wp.clone().addScaledVector(dir, 8).add(V(0, 5.5, 0)), wp.clone().add(V(0, -1.2, 0)), 900);
    addPart(H, B, w, true); say(w); await wait(1300);
    if (bDone(B)) { clearSite(B); const f = moveIn(H, B, true); await wait(600); sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 60); F.cheerAll(4);
      await talk('mayor', `${B.name} is finished! ${B.keeper.name}, ${B.keeper.role}, moves in.`); talkEnd(); hello(f, `Hi, ${S.name}! I’m ${B.keeper.name}. ${B.keeper.line}`); giveCoins(10); await wait(1500); }
    if (H.buildings.every(bDone) && !s.hoodDone) { s.hoodDone = 1; save(); await talk('mayor', `${H.name} is a real neighbourhood now. Look at all your neighbours!`); talkEnd(); }
    sheet.classList.remove('busy'); T.fly(c0.clone().add(V(-6, 13, 15)), c0.clone().add(V(0, -2.5, 0)), 1000); show();
  }
  async function buyDecor(D) {
    if ((S.coins || 0) < DECOR_COST) return; S.coins -= DECOR_COST; renderCoins(); s.decor[D.w] = 1; save(); refreshCoins(); sheet.classList.add('busy');
    const wp = hoodGroup(H).localToWorld(V(D.at[0], 0, D.at[1])); await T.fly(wp.clone().add(V(-4, 5, 6)), wp.clone().add(V(0, -1, 0)), 900);
    { const c = made['c:' + D.w]; if (c) { c.parent.remove(c); made['c:' + D.w] = null; } } addDecor(H, D, true); say(D.w); await wait(1300); sheet.classList.remove('busy'); T.fly(c0.clone().add(V(-6, 13, 15)), c0.clone().add(V(0, -2.5, 0)), 1000); show();
  }
  show();
  await closedP;
  sheet.remove(); rmBar(); document.body.classList.remove('wb-open');
  await overview(1200); labelsVisible(true); F.folkLabels(true); hooks.hud(true);
}

// ---- the next island appears: Grammar Isle (once the Word Island bridge is done)
export async function grammarIntro(hooks) {
  S.story = S.story || {}; S.story.gramIntro = 1; save(); hooks.hud(false); labelsVisible(false); F.folkLabels(false);
  await isleFly('grammar', 2400); sfx('great');
  await talk('pip', 'Look! The light reaches further!');
  await talk('mayor', 'Another island! That is Grammar Isle. Friends want to live there too.');
  await talk('mayor', `${S.name}, build a bridge to it with this week’s grammar: adjectives, and bigger, smaller, taller!`);
  await talk('pip', 'Tap the 🗺 Islands button to start!');
  talkEnd(); await overview(1400); labelsVisible(true); F.folkLabels(true); hooks.hud(true);
}

// test tools: every Word Island word unlocked (enough right answers to buy its part)
export function devUnlockWords() { const s = st(); Object.keys(PARTS).forEach(w => { s.ok[w] = Math.max(s.ok[w] || 0, NEED); }); save(); }
