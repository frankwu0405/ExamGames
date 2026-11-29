// Qin's home: the cottage by the Lighthouse. Rooms are a cutaway you look into. Furniture is placed freely: drag it, turn it, put it in the bag.
// Rooms are data (ROOMS): a new weekly bridge can open a new room by adding one entry.
import { T, labelsVisible } from './town3d.js';
import * as F from './folk.js';
import { S, save, h, sfx, pip } from './core.js';
import * as WBR from './wordbridge.js';
import * as WALK from './walk.js';

const { THREE } = T;
const O = new THREE.Vector3(0, 90, -150);           // the house floats in the sky, far from the town
const FX = 5.45, FZ = 3.95;                          // where she can stand
let hooks = { openOops() { }, openSeaChart() { }, busy: () => false };

// ---------------------------------------------------------------- the rooms
export const ROOMS = [
  { id: 'living', name: 'Living room', icon: '🛋', wall: [0xF7D9A8, 0xEFC98D], floor: [0xC99763, 0xBD8A57], unlock: () => true, hint: '',
    start: [['rugRound', 0, 1.3], ['sofa', 0.4, -2.6], ['plant', 4.7, -3.0]],
    fixed: (b, taps) => { window_(b, 0.2); mirror(b, taps, -3.9); seaChart(b, taps, 3.9); } },
  { id: 'study', name: 'Study', icon: '📚', wall: [0xCFE0F2, 0xBCD3EA], floor: [0xA9794B, 0x9B6C41], unlock: () => WBR.bridgeDone('word'), hint: 'Build the first bridge to open the study!',
    start: [['desk', 3.0, -2.9], ['chair', 3.0, -1.4], ['rugSquare', -0.5, 1.6]],
    fixed: (b, taps) => { window_(b, 1.2); oopsShelf(b, taps, -3.6); } },
  { id: 'bedroom', name: 'Bedroom', icon: '🛏', wall: [0xF6D3DD, 0xEFC2D0], floor: [0xC49A6C, 0xB78C5E], unlock: () => WBR.bridgeDone('grammar'), hint: 'Build the second bridge to open the bedroom!',
    start: [['bed', -3.4, -2.5], ['rugRound', 1.4, 1.5], ['plant', 4.7, -3.0]],
    fixed: (b, taps) => { window_(b, 2.2); } },
  { id: 'lamp', name: 'Lamp room', icon: '💡', wall: [0x3C4A7A, 0x34416D], floor: [0x6B5A48, 0x5F4F3E], unlock: () => false, hint: 'A new bridge will open this room!', start: [], fixed: () => { } },
];

function window_(b, x) {
  b.box(2.8, 2.3, 0.18, 0xFFFDF4, x, 3.0, -4.42); b.box(2.4, 1.9, 0.2, 0xBFE8FA, x, 3.0, -4.4, { line: 0.02 });
  b.box(0.08, 1.9, 0.24, 0xFFFDF4, x, 3.0, -4.38, { line: 0 }); b.box(2.4, 0.08, 0.24, 0xFFFDF4, x, 3.0, -4.38, { line: 0 });
  b.ball(0.32, 0xFFF3B0, x + 0.6, 3.55, -4.3, { line: 0 }); b.box(0.85, 0.12, 0.2, 0xFFFFFF, x - 0.5, 3.4, -4.3, { line: 0 });
  b.box(0.6, 2.4, 0.2, 0xEF7B6B, x - 1.6, 2.95, -4.3); b.box(0.6, 2.4, 0.2, 0xEF7B6B, x + 1.6, 2.95, -4.3);
  b.box(3.4, 0.14, 0.4, 0x8A5A3B, x, 1.75, -4.25);
}
function tapBox(taps, parent, w, hh, d, x, y, z, fn) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.userData.tap = fn; parent.add(m); taps.push(m); }
function mirror(b, taps, x) {
  b.box(1.5, 3.3, 0.18, 0xB9814B, x, 1.75, -4.3); b.box(1.2, 2.9, 0.2, 0xCFEFFF, x, 1.8, -4.2, { line: 0.02 });
  b.box(0.2, 1.6, 0.22, 0xFFFFFF, x - 0.25, 2.2, -4.18, { rz: 0.4, line: 0 }); b.box(0.5, 0.18, 0.7, 0xB9814B, x, 0.1, -3.95);
  tapBox(taps, b.group, 1.7, 3.5, 0.8, x, 1.75, -4.1, () => WALK.openMe({ room: true }));
}
function seaChart(b, taps, x) {
  b.box(2.6, 1.9, 0.14, 0x8A5A3B, x, 2.8, -4.38); b.box(2.3, 1.6, 0.16, 0x9ED8F0, x, 2.8, -4.3, { line: 0.02 });
  b.ball(0.38, 0x8CC95E, x - 0.55, 2.8, -4.2, { line: 0.02 }); b.ball(0.26, 0xE9C46A, x + 0.3, 3.1, -4.2, { line: 0.02 }); b.ball(0.2, 0xE9C46A, x + 0.7, 2.5, -4.2, { line: 0.02 });
  b.box(0.8, 0.05, 0.05, 0xEF5B4C, x - 0.1, 2.6, -4.19, { rz: 0.5, line: 0 });
  tapBox(taps, b.group, 2.7, 2.0, 0.6, x, 2.8, -4.2, () => hooks.openSeaChart());
}
function oopsShelf(b, taps, x) {
  b.box(3.3, 3.6, 0.9, 0x9B6240, x, 1.8, -4.0);
  const cols = [0xEF5B4C, 0xFFC94A, 0x4FB3D9, 0x3E9B5C, 0xF49AA4, 0x7A5BA6];
  for (let r = 0; r < 3; r++) { b.box(3.0, 0.1, 0.7, 0xC58A5B, x, 0.65 + r * 1.1, -3.7); for (let i = 0; i < 9; i++) b.box(0.22, 0.75, 0.55, i % 4 === 1 ? 0xEF5B4C : cols[(i + r * 2) % 6], x - 1.2 + i * 0.3, 1.1 + r * 1.1 - 0.35, -3.62, { rz: i === 6 && r === 1 ? 0.25 : 0, line: 0.02 }); }
  b.box(0.4, 0.5, 0.15, 0xFFF4D6, x + 1.2, 3.85, -3.5); b.box(0.12, 0.25, 0.17, 0xEF5B4C, x + 1.2, 3.85, -3.45, { line: 0 });
  tapBox(taps, b.group, 3.4, 3.8, 1.2, x, 1.9, -3.8, () => hooks.openOops());
}

// ---------------------------------------------------------------- furniture (all built from boxes and balls)
const leg = (b, x, z, hh, c = 0x8A5A3B) => b.box(0.12, hh, 0.12, c, x, hh / 2, z, { line: 0.02 });
export const ITEMS = [
  { k: 'rugRound', name: 'Round rug', price: 6, w: 1.9, d: 1.9, mk: b => { b.cyl(1.9, 1.9, 0.07, 0xEF7B6B, 0, 0.035, 0, { seg: 28 }); b.cyl(1.35, 1.35, 0.08, 0xFFF1D6, 0, 0.04, 0, { seg: 28, line: 0.02 }); b.cyl(0.8, 0.8, 0.09, 0xEF7B6B, 0, 0.045, 0, { seg: 28, line: 0.02 }); } },
  { k: 'rugSquare', name: 'Blue rug', price: 6, w: 2.3, d: 1.6, mk: b => { b.box(4.6, 0.07, 3.2, 0x5BA4C9, 0, 0.035, 0); b.box(4.0, 0.08, 2.6, 0xFFF1D6, 0, 0.04, 0, { line: 0.02 }); b.box(3.4, 0.09, 0.3, 0x5BA4C9, 0, 0.045, 0, { line: 0.02 }); } },
  { k: 'plant', name: 'Plant', price: 4, w: 0.45, d: 0.45, mk: b => { b.cyl(0.38, 0.28, 0.55, 0xC2513F, 0, 0.28, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; b.ball(0.32, i % 2 ? 0x3E9B5C : 0x56B36E, Math.cos(a) * 0.28, 0.95 + (i % 3) * 0.2, Math.sin(a) * 0.28); } b.ball(0.38, 0x56B36E, 0, 1.35, 0); } },
  { k: 'chair', name: 'Chair', price: 4, w: 0.45, d: 0.45, mk: b => { b.box(0.8, 0.12, 0.8, 0xE9B44C, 0, 0.7, 0); b.box(0.8, 0.9, 0.12, 0xE9B44C, 0, 1.2, -0.34); for (const [x, z] of [[-.32, -.32], [.32, -.32], [-.32, .32], [.32, .32]]) leg(b, x, z, 0.65); } },
  { k: 'teddy', name: 'Teddy bear', price: 3, w: 0.4, d: 0.4, mk: b => { b.ball(0.38, 0xB9814B, 0, 0.4, 0); b.ball(0.28, 0xB9814B, 0, 0.98, 0); b.ball(0.11, 0xB9814B, -0.2, 1.2, 0); b.ball(0.11, 0xB9814B, 0.2, 1.2, 0); b.ball(0.13, 0xF0D2A8, 0, 0.93, 0.24, { line: 0.02 }); b.ball(0.05, 0x2E2A4F, -0.1, 1.02, 0.25, { line: 0 }); b.ball(0.05, 0x2E2A4F, 0.1, 1.02, 0.25, { line: 0 }); b.ball(0.12, 0xB9814B, -0.38, 0.5, 0.1); b.ball(0.12, 0xB9814B, 0.38, 0.5, 0.1); } },
  { k: 'balloons', name: 'Balloons', price: 4, w: 0.4, d: 0.4, mk: b => { b.cyl(0.25, 0.3, 0.12, 0x8A5A3B, 0, 0.06, 0); for (const [x, y, c] of [[-0.3, 2.3, 0xEF5B4C], [0.25, 2.6, 0xFFC94A], [0, 2.0, 0x4FB3D9]]) { b.cyl(0.015, 0.015, y - 0.1, 0xFFFFFF, x * 0.5, y / 2, 0, { line: 0, seg: 4 }); b.ball(0.38, c, x, y + 0.3, 0, { line: 0.03 }); } } },
  { k: 'floorLamp', name: 'Floor lamp', price: 6, w: 0.4, d: 0.4, mk: b => { b.cyl(0.3, 0.34, 0.1, 0x55595F, 0, 0.05, 0); b.cyl(0.05, 0.05, 2.2, 0x55595F, 0, 1.15, 0, { line: 0 }); b.cyl(0.3, 0.48, 0.6, 0xFFE9A8, 0, 2.45, 0, { line: 0.04 }); b.ball(0.14, 0xFFF3B0, 0, 2.4, 0, { line: 0 }); } },
  { k: 'pouf', name: 'Cat cushion', price: 5, w: 0.65, d: 0.65, mk: b => { b.cyl(0.65, 0.7, 0.3, 0xF49AA4, 0, 0.15, 0); b.ball(0.32, 0xF0A04B, 0, 0.5, 0); b.ball(0.22, 0xF0A04B, 0, 0.9, 0.12); b.cone(0.08, 0.2, 0xF0A04B, -0.12, 1.12, 0.12, { line: 0.02 }); b.cone(0.08, 0.2, 0xF0A04B, 0.12, 1.12, 0.12, { line: 0.02 }); } },
  { k: 'coffeeTable', name: 'Little table', price: 7, w: 0.95, d: 0.65, mk: b => { b.box(1.8, 0.14, 1.2, 0xC58A5B, 0, 0.7, 0); for (const [x, z] of [[-.75, -.45], [.75, -.45], [-.75, .45], [.75, .45]]) leg(b, x, z, 0.65); b.cyl(0.18, 0.14, 0.2, 0xFFFDF4, -0.3, 0.87, 0.05, { line: 0.02 }); b.ball(0.12, 0xEF5B4C, 0.35, 0.86, -0.1, { line: 0.02 }); } },
  { k: 'globe', name: 'Globe', price: 8, w: 0.45, d: 0.45, mk: b => { b.cyl(0.3, 0.34, 0.12, 0x8A5A3B, 0, 0.06, 0); b.cyl(0.04, 0.04, 0.8, 0x8A5A3B, 0, 0.5, 0, { line: 0 }); b.ball(0.5, 0x4FB3D9, 0, 1.15, 0, { line: 0.04 }); b.ball(0.2, 0x3E9B5C, 0.2, 1.25, 0.38, { line: 0 }); b.ball(0.16, 0x3E9B5C, -0.3, 1.05, 0.3, { line: 0 }); } },
  { k: 'toybox', name: 'Toy box', price: 6, w: 0.7, d: 0.5, mk: b => { b.box(1.4, 0.8, 0.9, 0x4FB3D9, 0, 0.4, 0); b.box(1.5, 0.14, 1.0, 0xFFC94A, 0, 0.87, 0); b.ball(0.2, 0xEF5B4C, -0.3, 1.1, 0.05); b.box(0.3, 0.3, 0.3, 0x56B36E, 0.25, 1.1, 0, { ry: 0.5 }); } },
  { k: 'dresser', name: 'Drawers', price: 9, w: 1.1, d: 0.5, mk: b => { b.box(2.2, 1.5, 0.9, 0xC58A5B, 0, 0.75, 0); for (let r = 0; r < 3; r++) { b.box(2.0, 0.4, 0.06, 0xD9A06C, 0, 0.3 + r * 0.46, 0.46, { line: 0.02 }); b.ball(0.07, 0xFFC94A, 0, 0.3 + r * 0.46, 0.52, { line: 0 }); } b.box(0.5, 0.35, 0.3, 0xFFF4D6, -0.6, 1.68, 0); b.ball(0.18, 0xEF5B4C, 0.5, 1.7, 0); } },
  { k: 'desk', name: 'Desk', price: 10, w: 1.2, d: 0.6, mk: b => { b.box(2.4, 0.14, 1.2, 0xC58A5B, 0, 1.0, 0); for (const [x, z] of [[-1.05, -.45], [1.05, -.45], [-1.05, .45], [1.05, .45]]) leg(b, x, z, 0.95); b.box(0.7, 0.1, 0.5, 0xEF5B4C, -0.5, 1.12, 0.1, { ry: 0.2 }); b.box(0.7, 0.1, 0.5, 0x4FB3D9, -0.5, 1.22, 0.1, { ry: -0.1 }); b.cyl(0.04, 0.04, 0.6, 0x55595F, 0.7, 1.4, -0.3, { line: 0 }); b.cone(0.28, 0.3, 0xFFC94A, 0.7, 1.8, -0.2, { line: 0.03 }); } },
  { k: 'armchair', name: 'Armchair', price: 10, w: 0.95, d: 0.8, mk: b => { b.box(1.8, 0.55, 1.5, 0x5BA4C9, 0, 0.45, 0); b.box(1.8, 1.0, 0.35, 0x3E88B0, 0, 1.0, -0.55); for (const sx of [-1, 1]) b.box(0.3, 0.85, 1.5, 0x3E88B0, sx * 0.78, 0.8, 0); b.box(1.1, 0.25, 1.0, 0x7CBCDA, 0, 0.82, 0.15); } },
  { k: 'tv', name: 'TV', price: 12, w: 1.0, d: 0.4, mk: b => { b.box(2.0, 0.7, 0.8, 0xC58A5B, 0, 0.35, 0); b.box(1.7, 1.0, 0.12, 0x2E2A4F, 0, 1.25, 0); b.box(1.5, 0.8, 0.13, 0x6FD3E8, 0, 1.25, 0.02, { line: 0.01 }); b.box(0.4, 0.15, 0.3, 0x2E2A4F, 0, 0.78, 0); } },
  { k: 'bookshelf', name: 'Bookshelf', price: 12, w: 1.1, d: 0.4, mk: b => { b.box(2.2, 2.8, 0.8, 0x9B6240, 0, 1.4, 0); const cols = [0xEF5B4C, 0xFFC94A, 0x4FB3D9, 0x3E9B5C, 0xF49AA4, 0x7A5BA6]; for (let r = 0; r < 3; r++) { b.box(2.0, 0.08, 0.7, 0xC58A5B, 0, 0.45 + r * 0.9, 0.05); for (let i = 0; i < 6; i++) b.box(0.22, 0.6, 0.5, cols[(i + r) % 6], -0.8 + i * 0.32, 0.8 + r * 0.9 - 0.12, 0.08, { line: 0.02 }); } } },
  { k: 'sofa', name: 'Sofa', price: 14, w: 1.7, d: 0.8, mk: b => { b.box(3.2, 0.6, 1.4, 0xE06B5A, 0, 0.45, 0); b.box(3.2, 1.0, 0.4, 0xC9553F, 0, 1.0, -0.5); for (const sx of [-1, 1]) b.box(0.35, 0.9, 1.4, 0xC9553F, sx * 1.42, 0.75, 0); for (const sx of [-1, 1]) b.box(1.2, 0.25, 1.0, 0xF08B7A, sx * 0.65, 0.88, 0.12); b.box(0.5, 0.5, 0.2, 0xFFC94A, -1.0, 1.25, -0.1, { rz: 0.3 }); } },
  { k: 'bed', name: 'Bed', price: 16, w: 1.25, d: 1.95, mk: b => { b.box(2.4, 0.5, 3.8, 0x9B6240, 0, 0.45, 0); b.box(2.2, 0.35, 3.6, 0xFFFDF4, 0, 0.8, 0.05); b.box(2.3, 0.3, 2.2, 0x56B8D9, 0, 0.98, 0.7); b.box(2.4, 1.6, 0.2, 0x9B6240, 0, 1.2, -1.9); b.box(0.9, 0.2, 0.6, 0xFFF4D6, -0.5, 1.08, -1.2); b.box(0.9, 0.2, 0.6, 0xFFF4D6, 0.5, 1.08, -1.2); for (let i = 0; i < 4; i++) b.ball(0.12, 0xFFC94A, -0.7 + i * 0.47, 1.17, 0.5, { line: 0 }); } },
  { k: 'aquarium', name: 'Fish tank', price: 16, w: 0.95, d: 0.5, mk: b => { b.box(2.0, 0.9, 0.9, 0xC58A5B, 0, 0.45, 0); b.box(1.8, 1.0, 0.7, 0xBFE8FA, 0, 1.4, 0, { line: 0.03 }); b.box(1.7, 0.1, 0.6, 0xE9C46A, 0, 0.95, 0, { line: 0 }); for (const [x, y, c] of [[-0.4, 1.4, 0xF0A04B], [0.3, 1.6, 0xEF5B4C], [0.5, 1.25, 0xFFC94A]]) { b.ball(0.12, c, x, y, 0.05, { line: 0.02 }); b.cone(0.09, 0.14, c, x - 0.16, y, 0.05, { rz: Math.PI / 2, line: 0 }); } b.ball(0.2, 0x3E9B5C, -0.7, 1.1, -0.1, { line: 0 }); } },
  { k: 'piano', name: 'Piano', price: 22, w: 1.35, d: 0.65, mk: b => { b.box(2.7, 1.5, 1.2, 0x2E2A4F, 0, 0.95, -0.1); b.box(2.5, 0.12, 0.5, 0xFFFDF4, 0, 1.0, 0.65, { line: 0.02 }); for (let i = 0; i < 9; i++) b.box(0.08, 0.14, 0.3, 0x2E2A4F, -1.0 + i * 0.25 + (i % 7 === 2 ? 0.5 : 0), 1.08, 0.58, { line: 0 }); for (const x of [-1.2, 1.2]) leg(b, x, 0.3, 0.5, 0x2E2A4F); b.box(1.0, 0.1, 0.5, 0xC58A5B, 0, 0.6, 1.1); } },
].map(it => ({ ...it, d: it.d }));
const ITEM = Object.fromEntries(ITEMS.map(i => [i.k, i]));
const buildItem = k => { const g = new THREE.Group(); const b = T.builder(g); b.group = g; ITEM[k].mk(b); return g; };

// ---------------------------------------------------------------- what is saved
const H = () => { if (!S.home) S.home = { rooms: {}, bag: [], seq: 1, rev: 0 }; return S.home; };
const touch = () => { H().rev = (H().rev || 0) + 1; save(); };
const itemsOf = id => { const hh = H(); if (!hh.rooms[id]) { const R = ROOMS.find(r => r.id === id); hh.rooms[id] = R.start.map(([k, x, z]) => ({ id: hh.seq++, k, x, z, r: 0 })); touch(); } return hh.rooms[id]; };

// ---------------------------------------------------------------- the 3D room
let RG = null, BASE = null, inHome = false, cur = 'living', placed = [], taps = [], avG = null, avP = null, avShadow = null, selected = null, ui = null;
const av = { x: 3.4, z: 3.3, yaw: 0, goal: null, ph: 0 };
const canvasEl = () => T.renderer.domElement;
const clampFx = (it, x, z) => { const w = ITEM[it.k].w + 0.05, d = ITEM[it.k].d + 0.05, q = it.r % 2 ? [d, w] : [w, d]; return [Math.max(-5.85 + q[0], Math.min(5.85 - q[0], x)), Math.max(-4.3 + q[1], Math.min(4.35 - q[1], z))]; };

function buildBase() {
  BASE = new THREE.Group(); BASE.position.copy(O); T.scene.add(BASE); const b = T.builder(BASE);
  for (const [w, d, y, c] of [[12.6, 9.6, -0.9, 0xEF5B4C], [11.6, 8.8, -1.7, 0xFFFDF4], [10.6, 8.0, -2.5, 0xEF5B4C], [9.6, 7.2, -3.3, 0xFFFDF4]]) b.box(w, 0.8, d, c, 0, y, 0);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.ball(1.3 + (i % 3) * 0.2, 0xFFFFFF, Math.cos(a) * 6.6, -3.6 + (i % 2) * 0.6, Math.sin(a) * 5.0, { line: 0.03 }); }
}
function clearRoom() { if (RG) { T.scene.remove(RG); RG = null; } placed = []; taps = []; selected = null; }
function buildRoom(id) {
  clearRoom(); cur = id; const R = ROOMS.find(r => r.id === id); RG = new THREE.Group(); RG.position.copy(O); T.scene.add(RG); const b = T.builder(RG); b.group = RG;
  b.box(12.8, 0.5, 9.8, 0x8C6239, 0, -0.25, 0);
  for (let i = 0; i < 10; i++) b.box(1.2, 0.06, 9.4, R.floor[i % 2], -5.4 + i * 1.2, 0.03, 0, { line: 0.02 });
  b.box(12.8, 5.4, 0.4, R.wall[0], 0, 2.7, -4.7); b.box(0.4, 5.4, 9.8, R.wall[0], -6.2, 2.7, 0);
  for (let i = 0; i < 14; i++) b.box(0.9, 5.2, 0.05, R.wall[i % 2], -5.9 + i * 0.9, 2.7, -4.48, { line: 0.01 });
  for (let i = 0; i < 11; i++) b.box(0.05, 5.2, 0.9, R.wall[i % 2], -5.98, 2.7, -4.3 + i * 0.9, { line: 0.01 });
  b.box(12.6, 0.38, 0.14, 0xFFFDF4, 0, 0.19, -4.4, { line: 0.02 }); b.box(0.14, 0.38, 9.4, 0xFFFDF4, -5.92, 0.19, 0, { line: 0.02 });
  b.box(12.8, 0.3, 0.3, 0xFFFDF4, 0, 5.3, -4.5, { line: 0.02 });
  R.fixed(b, taps);
  for (const it of itemsOf(id)) addItem(it, false);
  if (!avG) buildAvatar(); RG.add(avG, avShadow); avG.position.set(av.x, 0, av.z); avShadow.position.set(av.x, 0.05, av.z);
  ui && ui.refresh();
}
function addItem(it, drop) {
  const g = buildItem(it.k); g.position.set(it.x, 0, it.z); g.rotation.y = it.r * Math.PI / 2; RG.add(g);
  const def = ITEM[it.k], sh = new THREE.Mesh(new THREE.CircleGeometry(Math.max(def.w, def.d) * 0.95, 20), new THREE.MeshBasicMaterial({ color: 0x1E2148, transparent: true, opacity: 0.16, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.075; g.add(sh);
  const p = { it, g, sh, y: 0, drop: drop ? { t: 0 } : null }; g.userData.p = p; placed.push(p); if (drop) g.position.y = 6; return p;
}
function buildAvatar() {
  const m = WALK.me(); if (avG && RG) RG.remove(avG);
  const P = F.person(m.shirt, m.hat, 0, 1.5 * F.PS, { skin: m.skin, hair: m.hair, pants: m.pants }); avP = P; avG = P.g; avG.userData.me = true;
  if (!avShadow) { avShadow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: 0x1E2148, transparent: true, opacity: 0.2, depthWrite: false })); avShadow.rotation.x = -Math.PI / 2; }
  avG.position.set(av.x, 0.0, av.z); avG.rotation.y = av.yaw; if (RG) RG.add(avG);
}
function tick(t, dt) {
  if (!inHome || !RG) return;
  let moving = false;
  if (av.goal) { const dx = av.goal[0] - av.x, dz = av.goal[1] - av.z, d = Math.hypot(dx, dz); if (d < 0.1) av.goal = null; else { const s = Math.min(d, 4.6 * dt); av.x += dx / d * s; av.z += dz / d * s; moving = true; let da = Math.atan2(dx, dz) - av.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); av.yaw += da * Math.min(1, dt * 12); } }
  av.ph += moving ? dt * 10 : 0; const sw = moving ? Math.sin(av.ph) * 0.6 : 0, k = Math.min(1, dt * 12);
  avP.L.rotation.x += (sw - avP.L.rotation.x) * k; avP.R.rotation.x += (-sw - avP.R.rotation.x) * k; avP.AL.rotation.x += (-sw * 0.8 - avP.AL.rotation.x) * k; avP.AR.rotation.x += (sw * 0.8 - avP.AR.rotation.x) * k;
  avG.position.set(av.x, moving ? Math.abs(Math.sin(av.ph)) * 0.07 : 0, av.z); avG.rotation.y = av.yaw; avShadow.position.set(av.x, 0.05, av.z);
  for (const p of placed) { if (p.drop) { p.drop.t += dt * 1.6; const e = Math.min(1, p.drop.t), y = 6 * Math.pow(1 - e, 2) * (1 - e * 0.2); p.g.position.y = Math.max(0, y) + (e >= 1 ? 0 : 0); if (e >= 1) { p.g.position.y = 0; p.drop = null; T.dust(O.x + p.it.x, O.y + 0.2, O.z + p.it.z, 8); sfx('place'); } }
    else if (drag && drag.p === p && drag.on) p.g.position.y = 0.35 + Math.sin(t * 12) * 0.03; else p.g.position.y += (0 - p.g.position.y) * Math.min(1, dt * 18); }
  if (selected && selected.ring) { selected.ring.rotation.z = t * 1.2; selected.ring.material.opacity = 0.7 + Math.sin(t * 6) * 0.25; }
}
T.ticks.push(tick);

// ---------------------------------------------------------------- selecting, dragging, walking
const rc = new THREE.Raycaster(), mv = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -O.y);
let drag = null;
const aim = e => { const r = canvasEl().getBoundingClientRect(); mv.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); rc.setFromCamera(mv, T.camera); };
const floorPt = e => { aim(e); const p = new THREE.Vector3(); return rc.ray.intersectPlane(plane, p) ? p.sub(O) : null; };
function pick(e) {
  aim(e); const hits = rc.intersectObjects([...placed.map(p => p.g), ...taps, avG], true);
  for (const x of hits) { let o = x.object; while (o) { if (o.userData.p) return { item: o.userData.p }; if (o.userData.tap) return { tap: o.userData.tap }; if (o.userData.me) return { me: true }; o = o.parent; } }
  return null;
}
function select(p) {
  if (selected && selected.ring) { selected.g.remove(selected.ring); selected.ring = null; }
  selected = p; if (p) { const def = ITEM[p.it.k]; p.ring = new THREE.Mesh(new THREE.RingGeometry(Math.max(def.w, def.d) + 0.15, Math.max(def.w, def.d) + 0.35, 28), new THREE.MeshBasicMaterial({ color: 0xFFD95A, transparent: true, opacity: 0.9, depthWrite: false })); p.ring.rotation.x = -Math.PI / 2; p.ring.position.y = 0.1; p.g.add(p.ring); }
  ui && ui.refresh();
}
function onDown(e) {
  if (!inHome) return; e.stopImmediatePropagation(); e.preventDefault(); const hit = pick(e), fp = floorPt(e);
  drag = { x: e.clientX, y: e.clientY, hit, on: false, id: e.pointerId, off: hit && hit.item && fp ? [fp.x - hit.item.it.x, fp.z - hit.item.it.z] : [0, 0], p: hit && hit.item };
  try { canvasEl().setPointerCapture(e.pointerId); } catch (x) { }
}
function onMove(e) {
  if (!inHome || !drag || drag.id !== e.pointerId) return; e.stopImmediatePropagation();
  if (!drag.p) return; if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) { drag.on = true; select(drag.p); sfx('pop'); }
  if (!drag.on) return; const fp = floorPt(e); if (!fp) return; const it = drag.p.it, [x, z] = clampFx(it, fp.x - drag.off[0], fp.z - drag.off[1]); it.x = x; it.z = z; drag.p.g.position.x = x; drag.p.g.position.z = z;
}
function onUp(e) {
  if (!inHome || !drag || drag.id !== e.pointerId) return; e.stopImmediatePropagation(); const d = drag; drag = null;
  if (d.on) { T.dust(O.x + d.p.it.x, O.y + 0.2, O.z + d.p.it.z, 6); sfx('place'); touch(); return; }
  const hit = d.hit;
  if (hit && hit.item) { sfx('tap'); select(hit.item === selected ? null : hit.item); return; }
  select(null);
  if (hit && hit.me) { WALK.openMe({ room: true }); return; }
  if (hit && hit.tap) { sfx('pop'); hit.tap(); return; }
  const fp = floorPt(e); if (fp) av.goal = [Math.max(-FX, Math.min(FX, fp.x)), Math.max(-FZ + 0.5, Math.min(FZ, fp.z))];
}
let wired = false; const wire = () => { if (wired) return; wired = true; const c = canvasEl(); c.addEventListener('pointerdown', onDown, true); c.addEventListener('pointermove', onMove, true); c.addEventListener('pointerup', onUp, true); c.addEventListener('pointercancel', onUp, true); };

// ---------------------------------------------------------------- going in and out
let saved = null, fadeEl = null;
const wait = ms => new Promise(r => setTimeout(r, ms));
async function fade(fn) { fadeEl.classList.add('on'); await wait(280); await fn(); await wait(60); fadeEl.classList.remove('on'); }
const roomCam = () => { T.camera.position.copy(O).add(new THREE.Vector3(2.2, 11.2, 14.6)); T.controls.target.copy(O).add(new THREE.Vector3(0, 1.1, 0.4)); T.controls.update(); };
export const isIn = () => inHome;
export async function enter() {
  if (inHome || hooks.busy()) return; const P = T.places.storm; if (!P || P.disp < 0.9) { pip('Fix the Lighthouse first, then it can be your home!', { hold: 3000 }); return; }
  await WALK.setOn(false); sfx('whoosh'); wire(); const c = T.controls;
  saved = { pos: T.camera.position.clone(), tgt: c.target.clone(), min: c.minDistance, max: c.maxDistance };
  await fade(() => { inHome = true; if (!BASE) buildBase(); buildRoom(cur); labelsVisible(false); document.body.classList.add('home-in'); c.enabled = false; c.minDistance = 6; c.maxDistance = 60; roomCam(); });
  if (!S.story.homeIntro) { S.story.homeIntro = 1; save(); pip('Welcome home! Drag the furniture around. Tap one to turn it. Tap the mirror, the map, the shelf!', { hold: 6000 }); }
}
export async function leave() {
  if (!inHome) return; select(null); sfx('whoosh'); const c = T.controls;
  await fade(() => { inHome = false; clearRoom(); labelsVisible(true); document.body.classList.remove('home-in'); c.enabled = true; c.minDistance = saved.min; c.maxDistance = saved.max;
    WALK.placeAt(T.HOME.x, T.HOME.z); const d = new THREE.Vector3(T.HOME.x, T.Y0 + 1.5, T.HOME.z - 2); c.target.copy(d); T.camera.position.copy(d).add(new THREE.Vector3(0, 8, 14)); c.update(); });
}
export function rebuildAvatar() { if (!avG) return; buildAvatar(); }
export function roomLook(on) { // for the mirror: close up on her
  const c = T.controls; if (on) { const t = new THREE.Vector3(O.x + av.x, O.y + 1.0, O.z + av.z); av.yaw = 0; return T.fly(t.clone().add(new THREE.Vector3(0.4, 1.2, 7.0)), t, 800); }
  return T.fly(O.clone().add(new THREE.Vector3(2.2, 11.2, 14.6)), O.clone().add(new THREE.Vector3(0, 1.1, 0.4)), 800);
}

// ---------------------------------------------------------------- the buttons and the furniture shop
const coinsRefresh = () => document.querySelectorAll('.coin-count').forEach(e => e.textContent = String(S.coins));
function openShop() {
  sfx('pop'); const hh = H(), list = h('div', { class: 'shop-list' }), imgs = [], here = itemsOf(cur);
  const place = (k, fromBag) => {
    if (here.length >= 26) { sfx('bad'); pip('This room is full! Put something in the bag first.', { hold: 2600 }); return; }
    const it = { id: hh.seq++, k, x: 0, z: 1.8 + (here.length % 3) * 0.2, r: 0 }; [it.x, it.z] = clampFx(it, (Math.random() - 0.5) * 3, 1.6 + Math.random()); here.push(it); touch(); const p = addItem(it, true); select(p); ov.remove(); };
  if (hh.bag.length) { const bag = h('div', { class: 'shop-list' }); hh.bag.forEach((k, i) => { const img = h('img', { class: 'shop-pic', alt: ITEM[k].name }); imgs.push([img, k]);
    bag.append(h('div', { class: 'shop-item' }, img, h('b', {}, ITEM[k].name), h('button', { class: 'btn small green', onclick: () => { hh.bag.splice(i, 1); place(k, true); } }, 'Put in room'))); });
    var bagBlock = [h('h3', { style: { margin: '4px 0 8px' } }, '🎒 In your bag'), bag, h('h3', { style: { margin: '16px 0 8px' } }, '🛍 Shop')]; }
  for (const d of [...ITEMS].sort((x, y) => x.price - y.price)) {
    const can = S.coins >= d.price, img = h('img', { class: 'shop-pic', alt: d.name }); imgs.push([img, d.k]);
    list.append(h('div', { class: 'shop-item' }, img, h('b', {}, d.name),
      h('button', { class: 'btn small ' + (can ? 'green' : 'paper'), disabled: can ? null : '', onclick: () => { S.coins -= d.price; coinsRefresh(); sfx('coin'); place(d.k); } }, h('i', { class: 'coin' }), String(d.price))));
  }
  const ov = h('div', { class: 'overlay', onclick: e => { if (e.target === ov) ov.remove(); } }, h('div', { class: 'panel shop-panel' },
    h('button', { class: 'btn small paper close', onclick: () => ov.remove() }, 'Close'), h('h2', {}, 'Furniture'),
    h('p', { style: { margin: '0 0 14px', fontWeight: 700 } }, h('span', {}, 'You have '), h('i', { class: 'coin' }), h('b', {}, ' ' + S.coins)), ...(bagBlock || []), list));
  document.body.append(ov);
  let k = 0; const next = () => { if (!ov.isConnected || k >= imgs.length) return; const [img, kind] = imgs[k++]; img.src = T.groupThumb('h:' + kind, () => buildItem(kind)); setTimeout(next, 0); }; next();
}
function putAway() { if (!selected) return; const p = selected, i = itemsOf(cur).indexOf(p.it); if (i >= 0) itemsOf(cur).splice(i, 1); H().bag.push(p.it.k); RG.remove(p.g); placed.splice(placed.indexOf(p), 1); T.sparkles(O.x + p.it.x, O.y + 1, O.z + p.it.z, 10); selected = null; sfx('pop'); touch(); ui.refresh(); pip('Safe in your bag! Open 🛍 to put it back.', { speak: false, hold: 2200 }); }
function turn() { if (!selected) return; selected.it.r = (selected.it.r + 1) % 4; selected.g.rotation.y = selected.it.r * Math.PI / 2; const [x, z] = clampFx(selected.it, selected.it.x, selected.it.z); selected.it.x = x; selected.it.z = z; selected.g.position.x = x; selected.g.position.z = z; sfx('tap'); touch(); }

export function initHome(hud, o) {
  hooks = Object.assign(hooks, o); fadeEl = h('div', { class: 'home-fade' }); document.body.append(fadeEl);
  const tabs = h('div', { class: 'home-tabs' });
  const btn = (icon, label, fn, cls = '') => h('button', { class: 'dock-btn ' + cls, onclick: () => { if (hooks.busy()) return; fn(); } }, h('span', { class: 'dock-ic' }, icon), h('small', {}, label));
  const bagN = h('b', { class: 'oops-count', style: { display: 'none' } }, '0');
  const shopBtn = btn('🛍', 'Furniture', openShop, 'shop-btn'); shopBtn.append(bagN);
  const selBar = h('div', { class: 'home-sel hidden' }, h('button', { class: 'btn small paper', onclick: turn }, '↻ Turn'), h('button', { class: 'btn small paper', onclick: putAway }, '🎒 Put away'), h('button', { class: 'btn small green', onclick: () => { select(null); } }, '✓ OK'));
  const dock = h('div', { class: 'home-dock' }, btn('🚪', 'Leave', leave), shopBtn);
  hud.append(tabs, selBar, dock);
  ui = { refresh() {
    tabs.innerHTML = ''; for (const R of ROOMS) { const ok = R.unlock(); tabs.append(h('button', { class: 'home-tab' + (R.id === cur ? ' on' : '') + (ok ? '' : ' locked'), onclick: () => { if (hooks.busy()) return; if (!ok) { sfx('bad'); pip(R.hint, { hold: 3000 }); return; } if (R.id !== cur) { select(null); sfx('tap'); buildRoom(R.id); } } }, h('span', {}, ok ? R.icon : '🔒'), h('small', {}, R.name))); }
    selBar.classList.toggle('hidden', !selected); const n = H().bag.length; bagN.textContent = String(n); bagN.style.display = n ? 'block' : 'none'; } };
  T.homeEnter = enter; T.homeIn = () => ({ inHome, cur, n: placed.length, sel: !!selected });
}
