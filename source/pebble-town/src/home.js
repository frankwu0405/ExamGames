// Qin's home: the Lighthouse. A rectangular shed (living room) on the ground, round rooms stacked up the tower, a spiral stair, and a balcony
// where she can look out over the town. You can turn the whole house round like a dollhouse. Furniture is placed freely: drag, turn, put in the bag.
// Rooms are data (ROOMS): a key opens a room (awardKey('study')). Finals plan: one key per island train line (ISLE_KEYS),
// the tower has a floor for each (Study, Craft room, Greenhouse, Clock room), and the Lamp room on top needs all four.
import { T, labelsVisible, setTapBlock, camYaw } from './town3d.js';
import * as F from './folk.js';
import { S, save, h, sfx, pip } from './core.js';
import * as WALK from './walk.js';

const { THREE } = T;
const O = new THREE.Vector3(0, 90, -150);            // the house floats in the sky, far from the town
const RT = 6.2, FH = 5.4, WH = 4.7, NSEG = 20;       // tower radius, floor pitch, wall height, wall pieces per floor
const SHED = { c: [-10.9, 0], hw: 4.4, hd: 3.1, wh: 3.9 };
const DOOR = [-5.6, SHED.c[1]];                      // the arch between the shed and the tower
let hooks = { openOops() { }, openSeaChart() { }, openKeys() { }, openLamp() { }, openStudy() { }, busy: () => false };
const deg = d => d * Math.PI / 180;

// ---------------------------------------------------------------- the rooms (data)
export const hasKey = id => !!(S.home && S.home.keys && S.home.keys.includes(id));
export function awardKey(id) { const hh = H(); hh.keys = hh.keys || []; if (!hh.keys.includes(id)) { hh.keys.push(id); touch(); if (inHome) { refreshLocks(); keyBoardKeys(); applyVis(); } } }
export const ROOMS = [
  { id: 'living', name: 'Living room', icon: '🛋', shape: 'rect', c: SHED.c, hw: 4.3, hd: 3.2, f: 0, wall: [0xF7D9A8, 0xEFC98D], floor: [0xC99763, 0xBD8A57], unlock: () => true,
    start: [['rugRound', 0, 0.6], ['sofa', 0.6, -1.7], ['plant', 3.3, -2.0]] },
  { id: 'bedroom', name: 'Bedroom', icon: '🛏', shape: 'disc', c: [0, 0], r: 4.0, f: 0, wall: [0xF6D3DD, 0xEFC2D0], floor: [0xC49A6C, 0xB78C5E], unlock: () => true,
    start: [['bed', -1.3, -1.3], ['rugRound', 1.3, 1.4], ['plant', 2.7, -2.4]] },
  { id: 'study', name: 'Study', icon: '📚', shape: 'disc', c: [0, 0], r: 4.0, f: 1, wall: [0xCFE0F2, 0xBCD3EA], floor: [0xA9794B, 0x9B6C41], unlock: () => hasKey('study'), hint: '🔒 🚂 to Word Island → 🔑',
    start: [['desk', 0, -2.6], ['chair', 0, -1.2], ['rugSquare', 0, 1.6]] },
  { id: 'craft', name: 'Craft room', icon: '🎨', shape: 'disc', c: [0, 0], r: 4.0, f: 2, wall: [0xF6E3B5, 0xEFD79C], floor: [0xB98A5A, 0xAD7E4F], unlock: () => hasKey('craft'), hint: '🔒 🚂 to Grammar Isle → 🔑',
    start: [['rugRound', 0, 1.4], ['desk', 0, -2.6], ['chair', 0, -1.2]] },
  { id: 'greenhouse', name: 'Greenhouse', icon: '🌱', shape: 'disc', c: [0, 0], r: 4.0, f: 3, wall: [0xCDEBCB, 0xBCE0B8], floor: [0x9B7B55, 0x8F6F4A], unlock: () => hasKey('greenhouse'), hint: '🔒 🚂 to Nature Isle → 🔑',
    start: [['plant', -2.2, -2.2], ['plant', 2.2, -2.2], ['plant', 0, 2.6], ['pouf', 0, 0]] },
  { id: 'clock', name: 'Clock room', icon: '🕰', shape: 'disc', c: [0, 0], r: 4.0, f: 4, wall: [0xE5DCF2, 0xD7CBEA], floor: [0x8A6A4A, 0x7E5E40], unlock: () => hasKey('clock'), hint: '🔒 🚂 to Number Isle → 🔑',
    start: [['globe', -2.0, -2.2], ['armchair', 1.6, -2.2], ['rugSquare', 0, 1.4]] },
  { id: 'lamp', name: 'Lamp room', icon: '💡', shape: 'disc', c: [0, 0], r: 4.0, f: 5, wall: [0x5B6AA0, 0x4F5E94], floor: [0x6B5A48, 0x5F4F3E], unlock: () => ISLE_KEYS.every(k => hasKey(k.id)), hint: '🔒 Needs 🔑🔑🔑🔑',
    start: [] },
];
const ROOM = Object.fromEntries(ROOMS.map(r => [r.id, r]));
const FLOOR_ROOM = ['bedroom', 'study', 'craft', 'greenhouse', 'clock', 'lamp'];
const NF = FLOOR_ROOM.length, TOP = NF - 1;   // floors in the tower; the Lamp room is always the top one
// the four island keys: one comes with each train line (finals plan). The Lamp room opens when all four hang on the board.
export const ISLE_KEYS = [
  { id: 'study', isle: 'Word Island', room: 'Study', how: '🚂 to Word Island', col: 0xEF5B4C },
  { id: 'craft', isle: 'Grammar Isle', room: 'Craft room', how: '🚂 to Grammar Isle', col: 0x4FB3D9 },
  { id: 'greenhouse', isle: 'Nature Isle', room: 'Greenhouse', how: '🚂 to Nature Isle', col: 0x5DBA6B },
  { id: 'clock', isle: 'Number Isle', room: 'Clock room', how: '🚂 to Number Isle', col: 0x7A5BA6 },
];
export const keysHeld = () => ISLE_KEYS.filter(k => hasKey(k.id)).length;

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
// gifts from neighbours (not sold in the shop)
ITEMS.push(
  { k: 'painting', gift: 1, name: 'Kay’s painting', price: 0, w: 0.5, d: 0.45, mk: b => { [-0.25, 0.25].forEach(x => b.box(0.07, 1.6, 0.07, 0x8A5A3B, x, 0.8, 0.1, { rz: -x * 0.4, line: 0.01 })); b.box(0.06, 1.3, 0.07, 0x8A5A3B, 0, 0.65, -0.3, { rx: -0.35, line: 0 });
    b.box(1.0, 0.8, 0.06, 0xFFFDF4, 0, 1.3, 0.16, { line: 0.02 }); b.box(0.9, 0.3, 0.07, 0x4FB3D9, 0, 1.08, 0.17, { line: 0 }); b.ball(0.13, 0xFFC94A, 0.25, 1.5, 0.19, { line: 0 }); b.box(0.5, 0.06, 0.08, 0x5DBA6B, -0.15, 1.26, 0.19, { line: 0 }); } },
  { k: 'toyTrain', gift: 1, name: 'Jay’s toy train', price: 0, w: 0.75, d: 0.3, mk: b => { b.box(0.7, 0.35, 0.4, 0xEF5B4C, -0.35, 0.3, 0, { line: 0.02 }); b.cyl(0.07, 0.09, 0.22, 0x2E2A4F, -0.15, 0.58, 0, { seg: 8 }); b.box(0.55, 0.3, 0.4, 0x4FB3D9, 0.35, 0.27, 0, { line: 0.02 });
    [-0.55, -0.15, 0.2, 0.5].forEach(x => [-0.22, 0.22].forEach(z => b.cyl(0.1, 0.1, 0.05, 0x2E2A4F, x, 0.1, z, { rx: Math.PI / 2, seg: 10, line: 0 }))); } },
  { k: 'beachChair', gift: 1, name: 'Gail’s beach chair', price: 0, w: 0.5, d: 0.6, mk: b => { b.box(0.9, 0.08, 0.9, 0xFFC94A, 0, 0.35, 0.1, { line: 0.02 }); b.box(0.9, 0.9, 0.08, 0xFFC94A, 0, 0.75, -0.4, { rx: -0.35, line: 0.02 });
    for (let k = 0; k < 3; k++) b.box(0.9, 0.06, 0.12, 0xEF5B4C, 0, 0.4 + k * 0.25, -0.33 - k * 0.09, { rx: -0.35, line: 0 }); [[-0.4, 0.45], [0.4, 0.45], [-0.4, -0.3], [0.4, -0.3]].forEach(([x, z]) => b.box(0.06, 0.35, 0.06, 0x8D8D99, x, 0.17, z, { line: 0 })); b.cyl(0.14, 0.1, 0.2, 0xEF5B4C, 0.65, 0.1, 0.45, { seg: 10, line: 0.01 }); } },
  { k: 'trophy', gift: 1, name: 'Coach Dee’s trophy', price: 0, w: 0.35, d: 0.35, mk: b => { b.box(0.6, 0.25, 0.6, 0x6B4A33, 0, 0.12, 0, { line: 0.02 }); b.cyl(0.08, 0.12, 0.4, 0xFFC94A, 0, 0.45, 0, { seg: 10 }); b.cyl(0.3, 0.12, 0.45, 0xFFC94A, 0, 0.88, 0, { seg: 12, line: 0.02 });
    b.ball(0.16, 0xFFFDF4, 0, 1.2, 0, { line: 0.01 }); } },
  { k: 'woolBasket', gift: 1, name: 'Jean’s wool basket', price: 0, w: 0.45, d: 0.45, mk: b => { b.cyl(0.42, 0.34, 0.4, 0xC98B4F, 0, 0.2, 0, { seg: 12 }); [[0xF49AA4, -0.12, 0.08], [0x4FB3D9, 0.15, -0.05], [0xFFC94A, 0, 0.14], [0x7A5BA6, -0.05, -0.15]].forEach(([c, x, z]) => b.ball(0.17, c, x, 0.46, z, { line: 0.01 })); } },
  { k: 'toothPlush', gift: 1, name: 'Dr. Lee’s tooth friend', price: 0, w: 0.35, d: 0.3, mk: b => { b.box(0.6, 0.55, 0.45, 0xFFFFFF, 0, 0.55, 0, { line: 0.02 }); [-0.16, 0.16].forEach(x => b.box(0.2, 0.32, 0.4, 0xFFFFFF, x, 0.16, 0, { line: 0.02 }));
    [-0.12, 0.12].forEach(x => b.ball(0.05, 0x2E2A4F, x, 0.62, 0.23, { line: 0 })); b.box(0.16, 0.04, 0.02, 0xEF5B4C, 0, 0.5, 0.235, { line: 0 }); } },
);
// themed sets for the tower rooms (pricier: coins come easily in the finals). Sold once that room is open.
ITEMS.push(
  { k: 'easel', room: 'craft', name: 'Painting easel', price: 30, w: 0.6, d: 0.5, mk: b => { [-0.35, 0.35].forEach(x => b.box(0.08, 2.2, 0.08, 0x9B6240, x, 1.1, 0.1, { rz: -x * 0.25, line: 0.02 })); b.box(0.08, 2.0, 0.08, 0x9B6240, 0, 1.0, -0.45, { rx: -0.3, line: 0.02 }); b.box(0.9, 0.06, 0.18, 0x9B6240, 0, 0.75, 0.2);
    b.box(1.1, 0.85, 0.06, 0xFFFDF4, 0, 1.35, 0.22, { line: 0.02 }); b.ball(0.18, 0xFFC94A, 0.25, 1.55, 0.27, { line: 0 }); b.box(0.7, 0.2, 0.07, 0x5DBA6B, -0.05, 1.08, 0.26, { line: 0 }); b.box(0.25, 0.3, 0.07, 0xEF5B4C, -0.25, 1.35, 0.26, { line: 0 }); } },
  { k: 'craftTable', room: 'craft', name: 'Craft table', price: 40, w: 1.1, d: 0.6, mk: b => { b.box(2.2, 0.14, 1.2, 0xC58A5B, 0, 0.95, 0); [[-0.95, -0.45], [0.95, -0.45], [-0.95, 0.45], [0.95, 0.45]].forEach(([x, z]) => leg(b, x, z, 0.9));
    b.cyl(0.2, 0.2, 0.25, 0x4FB3D9, -0.7, 1.15, -0.2, { seg: 10 }); [0xEF5B4C, 0xFFC94A, 0x5DBA6B].forEach((c, i) => b.box(0.04, 0.35, 0.04, c, -0.75 + i * 0.06, 1.4, -0.2, { line: 0 }));
    b.box(0.7, 0.03, 0.5, 0xF49AA4, 0.2, 1.04, 0.1, { line: 0.02 }); b.ball(0.15, 0xB58CE0, 0.75, 1.15, 0.2); b.box(0.3, 0.18, 0.3, 0xFFC94A, 0.6, 1.12, -0.25); } },
  { k: 'planter', room: 'greenhouse', name: 'Veggie planter', price: 30, w: 1.0, d: 0.45, mk: b => { b.box(2.0, 0.6, 0.9, 0x9B6240, 0, 0.3, 0); b.box(1.85, 0.08, 0.75, 0x6B4A33, 0, 0.62, 0, { line: 0 });
    for (let i = 0; i < 4; i++) { const x = -0.7 + i * 0.47; b.ball(0.2, 0x5DBA6B, x, 0.85, 0, { line: 0.02 }); if (i % 2) b.ball(0.1, 0xEF5B4C, x + 0.1, 0.95, 0.12, { line: 0 }); else b.cone(0.08, 0.3, 0xF0A04B, x, 0.6, 0.2, { rx: 2.4, line: 0 }); } } },
  { k: 'palm', room: 'greenhouse', name: 'Big palm', price: 40, w: 0.5, d: 0.5, mk: b => { b.cyl(0.42, 0.32, 0.6, 0xC2513F, 0, 0.3, 0); b.cyl(0.1, 0.13, 1.8, 0x9B6240, 0, 1.4, 0, { seg: 8 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.box(1.1, 0.06, 0.3, 0x3E9B5C, Math.cos(a) * 0.5, 2.25, Math.sin(a) * 0.5, { ry: -a, rz: -0.35, line: 0.02 }); } } },
  { k: 'flowerShelf', room: 'greenhouse', name: 'Flower shelf', price: 45, w: 1.0, d: 0.4, mk: b => { for (let r = 0; r < 3; r++) b.box(2.0, 0.1, 0.7, 0xFFFDF4, 0, 0.4 + r * 0.6, 0); [-0.95, 0.95].forEach(x => b.box(0.08, 1.7, 0.7, 0xFFFDF4, x, 0.85, 0, { line: 0.02 }));
    const cols = [0xEF5B4C, 0xFFC94A, 0xF49AA4, 0xB58CE0]; for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const x = -0.6 + i * 0.6, y = 0.45 + r * 0.6; b.cyl(0.13, 0.1, 0.2, 0xC2513F, x, y + 0.1, 0, { seg: 8, line: 0 }); b.ball(0.13, cols[(r + i) % 4], x, y + 0.32, 0, { line: 0.01 }); } } },
  { k: 'grandClock', room: 'clock', name: 'Grandfather clock', price: 50, w: 0.5, d: 0.4, mk: b => { b.box(0.9, 2.6, 0.6, 0x7A4A2B, 0, 1.3, 0); b.box(1.0, 0.25, 0.7, 0x5E3A22, 0, 2.7, 0);
    b.cyl(0.35, 0.35, 0.06, 0xFFFDF4, 0, 2.1, 0.31, { rx: Math.PI / 2, seg: 18, line: 0.02 }); b.box(0.04, 0.25, 0.03, 0x2E2A4F, 0, 2.17, 0.35, { line: 0 }); b.box(0.18, 0.04, 0.03, 0x2E2A4F, 0.07, 2.1, 0.35, { line: 0 });
    b.box(0.5, 1.0, 0.04, 0xBFE6F5, 0, 1.1, 0.31, { line: 0.02 }); b.cyl(0.13, 0.13, 0.04, 0xFFC94A, 0, 0.8, 0.33, { rx: Math.PI / 2, seg: 12, line: 0 }); b.box(0.03, 0.5, 0.03, 0xFFC94A, 0, 1.1, 0.33, { line: 0 }); } },
  { k: 'telescope', room: 'clock', name: 'Star telescope', price: 60, w: 0.6, d: 0.6, mk: b => { [0, 2.1, 4.2].forEach(a => b.box(0.07, 1.3, 0.07, 0x55595F, Math.cos(a) * 0.3, 0.6, Math.sin(a) * 0.3, { rx: Math.sin(a) * 0.35, rz: -Math.cos(a) * 0.35, line: 0.01 }));
    b.cyl(0.16, 0.22, 1.6, 0x4FB3D9, 0, 1.55, 0.1, { rx: -0.9, seg: 12 }); b.cyl(0.23, 0.23, 0.12, 0xFFC94A, 0, 1.98, -0.48, { rx: -0.9, seg: 12, line: 0.02 }); } },
  { k: 'rugStar', room: 'lamp', name: 'Star rug', price: 35, w: 1.6, d: 1.6, mk: b => { b.cyl(1.6, 1.6, 0.07, 0x3B3F78, 0, 0.035, 0, { seg: 28 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.3 + (i % 3) * 0.4; b.ball(0.1, 0xFFE07A, Math.cos(a) * r, 0.08, Math.sin(a) * r, { line: 0 }); } b.cyl(0.35, 0.35, 0.08, 0xFFC94A, 0, 0.04, 0, { seg: 5, line: 0.02 }); } },
  { k: 'beanbag', room: 'lamp', name: 'Comfy beanbag', price: 40, w: 0.7, d: 0.7, mk: b => { b.ball(0.75, 0xF49AA4, 0, 0.45, 0, { line: 0.03 }); b.ball(0.55, 0xF7B3BB, 0, 0.75, -0.25, { line: 0.02 }); } },
  { k: 'trophyCase', room: 'lamp', name: 'Trophy case', price: 80, w: 1.0, d: 0.4, mk: b => { b.box(2.0, 2.4, 0.8, 0x9B6240, 0, 1.2, 0); b.box(1.8, 2.1, 0.05, 0xBFE6F5, 0, 1.25, 0.41, { line: 0.02 });
    for (let r = 0; r < 2; r++) { b.box(1.8, 0.06, 0.6, 0xC58A5B, 0, 0.75 + r * 0.8, 0.05, { line: 0 }); [-0.55, 0, 0.55].forEach((x, i) => { b.cyl(0.1, 0.06, 0.25, 0xFFC94A, x, 0.92 + r * 0.8, 0.05, { seg: 8, line: 0 }); b.ball(0.13, i === 1 ? 0xFFC94A : 0xE0E0E8, x, 1.12 + r * 0.8, 0.05, { line: 0 }); }); } } },
);
export function giveGift(k) { if (!ITEMS.some(i => i.k === k)) return; H().bag.push(k); touch(); if (ui) ui.refresh(); }
const ITEM = Object.fromEntries(ITEMS.map(i => [i.k, i]));
const buildItem = k => { const g = new THREE.Group(); const b = T.builder(g); b.group = g; ITEM[k].mk(b); return g; };


// ---------------------------------------------------------------- what is saved
const H = () => { if (!S.home) S.home = { rooms: {}, bag: [], seq: 1, rev: 0, keys: [] }; return S.home; };
const touch = () => { H().rev = (H().rev || 0) + 1; save(); };
const itemsOf = id => { const hh = H(); if (!hh.rooms[id]) { const R = ROOM[id]; hh.rooms[id] = R.start.map(([k, x, z]) => ({ id: hh.seq++, k, x, z, r: 0 })); touch(); } return hh.rooms[id]; };

// ---------------------------------------------------------------- the house
let SH = null, inHome = false, avG = null, avP = null, avShadow = null, selected = null, ui = null, saved = null, fadeEl = null, lockChips = {}, lookoutOn = false, lk = null;
let focus = 0, overview = false, FOBJ = FLOOR_ROOM.map(() => []);
let placed = [], taps = [], cut = [], floorHits = [], steps = [], roofs = [], roomG = {}, veils = {}, built = {};
const av = { x: -9.2, z: 1.6, y: 0, yaw: 0.5, path: [], seg: null, ph: 0 };
const canvasEl = () => T.renderer.domElement;
const floorOf = y => Math.max(0, Math.min(TOP, Math.round(y / FH)));
const regionId = (x, f) => f === 0 && x < -6.0 ? 'living' : FLOOR_ROOM[f];
export const curRoom = () => ROOM[regionId(av.x, floorOf(av.y))];
const lockedFloor = f => !ROOM[FLOOR_ROOM[f]].unlock();
const roomY = R => R.f * FH;
const wpos = (it, R) => new THREE.Vector3(O.x + R.c[0] + it.x, O.y + roomY(R), O.z + R.c[1] + it.z);
// Furniture may go right up to the walls. In the round rooms it only has to keep off the stairs
// (the flight that starts on this floor) and the stair well from the floor below.
const WALL_R = RT - 0.28;
const KEEP_OUT = f => [f < TOP && [195, 345, 4.25], f > 0 && [192, 254, 4.35]].filter(Boolean);
function fits(R, x, z, sw, sd, flat) {
  const pts = [[x - sw, z - sd], [x + sw, z - sd], [x - sw, z + sd], [x + sw, z + sd], [x, z - sd], [x, z + sd], [x - sw, z], [x + sw, z], [x, z]];
  for (const [px, pz] of pts) {
    const r = Math.hypot(px, pz); if (r > WALL_R || (R.f === TOP && !flat && r < 1.7)) return false;   // the big lamp stands in the middle of the top room
    const a = ((Math.atan2(pz, px) * 180 / Math.PI) + 360) % 360;
    for (const [a0, a1, rr] of KEEP_OUT(R.f)) if (r > rr && a >= a0 && a <= a1) return false;
  }
  return true;
}
function clampFx(it, x, z, R = curRoom()) {
  const D = ITEM[it.k], sw0 = D.w + 0.05, sd0 = D.d + 0.05, sw = it.r % 2 ? sd0 : sw0, sd = it.r % 2 ? sw0 : sd0;
  if (R.shape === 'rect') return [Math.max(-R.hw + sw, Math.min(R.hw - sw, x)), Math.max(-R.hd + sd, Math.min(R.hd - sd, z))];
  const flat = /^rug/.test(it.k), ok = (X, Z) => fits(R, X, Z, sw, sd, flat);
  if (ok(x, z)) return [x, z];
  let px = it.x || 0, pz = it.z || 0; if (!ok(px, pz)) { px = 0; pz = R.f === TOP && !flat ? 3 : 0; }
  const seg = (ax, az, bx, bz) => { let lo = 0, hi = 1; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (ok(ax + (bx - ax) * m, az + (bz - az) * m)) lo = m; else hi = m; } return [ax + (bx - ax) * lo, az + (bz - az) * lo]; };
  // go as far as possible towards the finger, then slide along the wall either way; keep whichever ends closest
  const p1 = seg(px, pz, x, z), a1 = seg(...p1, x, p1[1]), a2 = seg(...a1, a1[0], z), b1 = seg(...p1, p1[0], z), b2 = seg(...b1, x, b1[1]);
  return [p1, a2, b2].sort((u, v) => Math.hypot(u[0] - x, u[1] - z) - Math.hypot(v[0] - x, v[1] - z))[0];
}
// a slab: a disc, optionally with a stair well (a gap between two angles near the wall)
function slabGeo(R, gap, depth) {
  const s = new THREE.Shape(), pts = [], N = 56, P = (a, r) => [Math.cos(a) * r, -Math.sin(a) * r];
  if (!gap) for (let i = 0; i < N; i++) pts.push(P(i / N * Math.PI * 2, R));
  else { const a1 = deg(gap[0]), a2 = deg(gap[1]); for (let a = a2; a < a1 + Math.PI * 2 - 1e-6; a += Math.PI * 2 / N) pts.push(P(a, R)); pts.push(P(a1 + Math.PI * 2, R), P(a1, 4.45)); for (let k = 1; k < 8; k++) pts.push(P(a1 + (a2 - a1) * k / 8, 4.45)); pts.push(P(a2, 4.45)); }
  pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, -depth, 0); return g;
}
const GAPS = FLOOR_ROOM.map((_, f) => f ? [198, 248] : null);   // both flights spiral the same way (340° → 200°), so the wells line up
const wallFix = (parent, psi, r, y = 0) => { const g = new THREE.Group(); g.position.set(Math.cos(psi) * r, y, Math.sin(psi) * r); g.rotation.y = Math.atan2(-Math.cos(psi), -Math.sin(psi)); parent.add(g); const b = T.builder(g); b.group = g; return [g, b]; };
const tapBox = (parent, w, hh, d, x, y, z, fn) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.userData.tap = fn; parent.add(m); taps.push(m); };
function windowFix(b, x = 0, y = 2.9) {
  b.box(2.6, 2.2, 0.2, 0xFFFDF4, x, y, 0.12); b.box(2.2, 1.8, 0.22, 0xBFE8FA, x, y, 0.13, { line: 0.02 });
  b.box(0.08, 1.8, 0.26, 0xFFFDF4, x, y, 0.14, { line: 0 }); b.box(2.2, 0.08, 0.26, 0xFFFDF4, x, y, 0.14, { line: 0 });
  b.ball(0.3, 0xFFF3B0, x + 0.55, y + 0.5, 0.2, { line: 0 }); b.box(0.6, 0.55, 0.2, 0xEF7B6B, x - 1.5, y, 0.28); b.box(0.6, 0.55, 0.2, 0xEF7B6B, x + 1.5, y, 0.28);
  b.box(0.6, 2.3, 0.2, 0xEF7B6B, x - 1.5, y, 0.26); b.box(0.6, 2.3, 0.2, 0xEF7B6B, x + 1.5, y, 0.26); b.box(3.0, 0.14, 0.4, 0x8A5A3B, x, y - 1.2, 0.3);
}
function mirrorFix(b, g, x) {
  b.box(1.5, 3.3, 0.18, 0xB9814B, x, 1.75, 0.1); b.box(1.2, 2.9, 0.2, 0xCFEFFF, x, 1.8, 0.2, { line: 0.02 }); b.box(0.2, 1.6, 0.22, 0xFFFFFF, x - 0.25, 2.2, 0.22, { rz: 0.4, line: 0 }); b.box(0.5, 0.18, 0.7, 0xB9814B, x, 0.1, 0.4);
  tapBox(g, 1.7, 3.5, 0.9, x, 1.75, 0.35, () => WALK.openMe({ room: true }));
}
function chartFix(b, g, x) {
  b.box(2.6, 1.9, 0.14, 0x8A5A3B, x, 2.8, 0.08); b.box(2.3, 1.6, 0.16, 0x9ED8F0, x, 2.8, 0.14, { line: 0.02 });
  b.ball(0.38, 0x8CC95E, x - 0.55, 2.8, 0.25, { line: 0.02 }); b.ball(0.26, 0xE9C46A, x + 0.3, 3.1, 0.25, { line: 0.02 }); b.ball(0.2, 0xE9C46A, x + 0.7, 2.5, 0.25, { line: 0.02 }); b.box(0.8, 0.05, 0.05, 0xEF5B4C, x - 0.1, 2.6, 0.28, { rz: 0.5, line: 0 });
  tapBox(g, 2.7, 2.0, 0.7, x, 2.8, 0.3, () => hooks.openSeaChart());
}
// the key board: four hooks, one per island, with that island's key hanging there once she has it
function keyBoard(b, g) {
  b.box(2.3, 1.7, 0.12, 0x8A5A3B, 0, 2.7, 0.06); b.box(2.0, 1.4, 0.14, 0xF7DDA8, 0, 2.7, 0.1, { line: 0.02 });
  const kg = new THREE.Group(); g.add(kg); built.keys = kg; keyBoardKeys = () => { while (kg.children.length) kg.remove(kg.children[0]); const kb = T.builder(kg);
    ISLE_KEYS.forEach((K, i) => { const x = -0.72 + i * 0.48; kb.cyl(0.04, 0.04, 0.16, 0x55595F, x, 3.15, 0.2, { rx: Math.PI / 2, line: 0 });
      if (hasKey(K.id)) { kb.torus(0.12, 0.04, K.col, x, 2.98, 0.22, { line: 0.01 }); kb.box(0.07, 0.42, 0.06, K.col, x, 2.67, 0.22, { line: 0.01 }); kb.box(0.15, 0.06, 0.06, K.col, x + 0.05, 2.52, 0.22, { line: 0 }); kb.box(0.12, 0.06, 0.06, K.col, x + 0.04, 2.62, 0.22, { line: 0 }); }
      else kb.box(0.22, 0.32, 0.03, 0xE3D3B0, x, 2.75, 0.18, { line: 0.01 }); }); };
  keyBoardKeys(); tapBox(g, 2.4, 1.8, 0.7, 0, 2.7, 0.3, () => hooks.openKeys());
}
let keyBoardKeys = () => {};
function oopsShelf(parent) {   // a fixed bookshelf: tap it to open the Oops book
  const g = new THREE.Group(); parent.add(g); const b = T.builder(g); b.group = g; b.box(3.1, 3.4, 0.9, 0x9B6240, 0, 1.7, 0);
  const cols = [0xEF5B4C, 0xFFC94A, 0x4FB3D9, 0x3E9B5C, 0xF49AA4, 0x7A5BA6];
  for (let r = 0; r < 3; r++) { b.box(2.8, 0.1, 0.6, 0xC58A5B, 0, 0.6 + r * 1.0, 0.32); for (let i = 0; i < 9; i++) b.box(0.22, 0.7, 0.5, i % 4 === 1 ? 0xEF5B4C : cols[(i + r * 2) % 6], -1.15 + i * 0.29, 1.0 + r * 1.0 - 0.3, 0.34, { rz: i === 6 && r === 1 ? 0.25 : 0, line: 0.02 }); }
  b.box(0.4, 0.5, 0.15, 0xFFF4D6, 1.0, 3.7, 0.2); b.box(0.12, 0.25, 0.17, 0xEF5B4C, 1.0, 3.7, 0.25, { line: 0 }); tapBox(g, 3.2, 3.6, 1.2, 0, 1.8, 0.3, () => hooks.openOops()); return g;
}
// the Study shelf in the living room (Dec 27): one big book per island, open without a key. Tap it to read and earn stickers.
function studyShelf(parent) {
  const g = new THREE.Group(); parent.add(g); const b = T.builder(g); b.group = g;
  b.box(2.6, 1.3, 0.8, 0x9B6240, 0, 0.65, 0); b.box(2.4, 0.08, 0.6, 0xC58A5B, 0, 1.34, 0.02);
  [0xEF5B4C, 0x4FB3D9, 0x7A5BA6, 0x5DBA6B].forEach((c, i) => { const x = -0.85 + i * 0.57; b.box(0.42, 1.0, 0.62, c, x, 1.88, 0, { rz: i === 3 ? -0.12 : 0, line: 0.03 }); b.box(0.3, 0.12, 0.64, 0xFFF4D6, x, 2.05, 0, { rz: i === 3 ? -0.12 : 0, line: 0 }); });
  const sign = T.isleSign ? T.isleSign('📚 STUDY', 1.5, 0.36) : null; if (sign) { sign.position.set(0, 2.75, 0.1); g.add(sign); }
  tapBox(g, 2.8, 3.0, 1.2, 0, 1.4, 0.2, () => hooks.openStudy()); return g;
}
// the big lamp in the top room: dark until she passes the practice test there (tap it to take the test)
let lampGlass = null, lampLight = null;
function lampFix(parent) {
  const g = new THREE.Group(); parent.add(g); const b = T.builder(g); b.group = g;
  b.cyl(0.9, 1.1, 0.5, 0x55595F, 0, 0.25, 0); b.cyl(0.35, 0.45, 1.8, 0x8D8D99, 0, 1.4, 0); lampGlass = b.cyl(0.9, 0.9, 1.5, 0xFFF3B0, 0, 3.0, 0, { seg: 12, line: 0.04 }); b.cone(1.1, 0.9, 0xEF5B4C, 0, 4.15, 0, { seg: 12 });
  lampLight = new THREE.PointLight(0xFFE9A8, 6, 9); lampLight.position.set(0, 3, 0); g.add(lampLight);
  tapBox(g, 2.4, 4.6, 2.4, 0, 2.3, 0, () => hooks.openLamp()); lampState(); return g;
}
export function lampState() {
  if (!lampGlass) return; const lit = !!(S.lamp && S.lamp.lit);
  lampGlass.material = lampGlass.material.clone(); lampGlass.material.color.setHex(lit ? 0xFFF3B0 : 0x8E8A9E);
  if (lit) { lampGlass.material.emissive = new THREE.Color(0xFFD86A); lampGlass.material.emissiveIntensity = 0.6; } else if (lampGlass.material.emissive) lampGlass.material.emissive.setHex(0);
  lampLight.intensity = lit ? 9 : 0;
}
function balconyDoor(parent, psi) {
  const [g, b] = wallFix(parent, psi, RT - 0.3); b.box(1.8, 3.3, 0.2, 0xFFFDF4, 0, 1.65, 0.1); b.box(1.4, 2.9, 0.22, 0x6FB8E8, 0, 1.5, 0.12, { line: 0.02 }); b.ball(0.1, 0xFFC94A, 0.5, 1.5, 0.3, { line: 0 });
  tapBox(g, 2.0, 3.4, 1.0, 0, 1.7, 0.4, () => { if (floorOf(av.y) === TOP && !av.path.length) lookout(); else if (goTo(0, -3.6, TOP)) av.after = lookout; }); return g;
}

function buildHouse() {
  SH = new THREE.Group(); SH.userData.noBatch = true; SH.position.copy(O); T.scene.add(SH); const b = T.builder(SH);
  // under the tower: stripes down into the clouds
  for (const [rt, rb, y, c] of [[5.9, 5.5, -1.1, 0xEF5B4C], [5.5, 5.0, -2.3, 0xFFFDF4], [5.0, 4.4, -3.5, 0xEF5B4C], [4.4, 3.7, -4.7, 0xFFFDF4]]) b.cyl(rt, rb, 1.2, c, 0, y, 0, { seg: 24 });
  b.box(9.6, 1.0, 7.4, 0xB7B1A6, SHED.c[0], -0.9, SHED.c[1]);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; b.ball(1.5 + (i % 3) * 0.3, 0xFFFFFF, Math.cos(a) * 7.4, -4.3 + (i % 2) * 0.8, Math.sin(a) * 6.4, { line: 0.03 }); }
  for (const [x, z] of [[-17, 1], [-14, 5.5], [-9, 5.5], [-12, -4.5]]) b.ball(1.5, 0xFFFFFF, x, -2.9, z, { line: 0.03 });
  // the floors, walls and stairs of the tower
  for (let f = 0; f < NF; f++) {
    const R = ROOM[FLOOR_ROOM[f]], fy = f * FH, gap = GAPS[f];
    FOBJ[f].push(b.add(slabGeo(RT, gap, 0.5), f % 2 ? 0xFFFDF4 : 0xEF5B4C, 0, fy, 0, { line: 0.03 }));
    const top = b.add(slabGeo(RT - 0.35, gap, 0.06), R.floor[0], 0, fy + 0.03, 0, { line: 0.02 }); top.userData.floor = f; floorHits.push(top); FOBJ[f].push(top);
    for (let i = 0; i < NSEG; i++) {
      const psi = deg(i * 360 / NSEG), rot = -psi - Math.PI / 2, w = 2 * RT * Math.sin(Math.PI / NSEG) * 1.02;
      if (f === 0 && i === NSEG / 2) continue;       // the arch to the shed
      const wg = new THREE.Group(); wg.position.y = fy; SH.add(wg); const wb = T.builder(wg);
      wb.box(w, WH, 0.2, f % 2 ? 0xFFFDF4 : 0xEF5B4C, Math.cos(psi) * (RT + 0.05), WH / 2, Math.sin(psi) * (RT + 0.05), { ry: rot, line: 0 });
      wb.box(w, WH, 0.3, R.wall[i % 2], Math.cos(psi) * (RT - 0.2), WH / 2, Math.sin(psi) * (RT - 0.2), { ry: rot, line: 0.02 });
      cut.push({ g: wg, n: [Math.cos(psi), Math.sin(psi)], p: new THREE.Vector3(O.x + Math.cos(psi) * RT, O.y + fy + 2, O.z + Math.sin(psi) * RT) }); wg.userData.psi = i;
      wg.userData.fl = f;
    }
    FOBJ[f].push(b.torus(RT + 0.1, 0.13, 0xFFFDF4, 0, fy + WH + 0.05, 0, { rx: Math.PI / 2, line: 0.02 }));     // trim on top of the wall ring
  }
  const wallOf = (f, psiDeg) => cut.find(c => c.g.userData.fl === f && c.g.userData.psi === Math.round(((psiDeg % 360) + 360) % 360 / 18) % NSEG);
  const fixAt = (f, psiDeg, fn) => { const w = wallOf(f, psiDeg); if (!w) return; const [g, fb] = wallFix(w.g, deg(Math.round(psiDeg / 18) * 18), RT - 0.34); fn(fb, g); };
  // windows (inside and out) so it reads as a tower
  const WIN = [[0, 270], [0, 306]]; for (let f = 1; f < NF; f++) (f === TOP ? [252, 288, 324] : [252, 306]).forEach(ps => WIN.push([f, ps]));
  for (const [f, ps] of WIN) { fixAt(f, ps, (fb) => windowFix(fb)); const w = wallOf(f, ps); const [g2, ob] = wallFix(w.g, deg(Math.round(ps / 18) * 18), RT + 0.16); ob.box(1.6, 2.0, 0.12, 0xBFE8FA, 0, 2.9, -0.06, { line: 0.02 }); ob.box(1.8, 0.14, 0.16, 0xFFFDF4, 0, 1.85, -0.08, { line: 0 }); }
  for (const s of [-1, 1]) b.box(0.5, 3.3, 0.5, 0xFFFDF4, -RT - 0.05, 1.65, s * 1.25); b.box(0.6, 1.5, 3.0, 0xF6D3DD, -RT - 0.05, 3.9, 0); b.box(0.6, 0.3, 3.0, 0xFFFDF4, -RT - 0.05, 3.2, 0);
  // the stairs
  const FL = Array.from({ length: TOP }, (_, k) => ({ k }));
  for (const F_ of FL) for (let i = 0; i < NST; i++) { const sp = stepPos(F_.k, i), m = b.box(1.05, 0.3, 1.35, i % 2 ? 0xD9A06C : 0xC58A5B, sp.x, sp.y - 0.15, sp.z, { ry: -sp.a - Math.PI / 2, line: 0.02 }); m.userData.stair = F_.k; steps.push(m); FOBJ[F_.k].push(m); }
  // the shed: the living room
  const [cx, cz] = SHED.c, IW = 4.5, ID = 3.4;
  b.box(2 * IW + 1.0, 0.5, 2 * ID + 0.4, 0xB9814B, cx + 0.3, -0.25, cz, { line: 0.03 });
  for (let i = 0; i < 9; i++) b.box(1.0, 0.06, 2 * ID, ROOM.living.floor[i % 2], cx - IW + 0.5 + i, 0.03, cz, { line: 0.02 });
  const shedTop = b.box(2 * IW, 0.07, 2 * ID, 0xC99763, cx, 0.02, cz, { line: 0 }); shedTop.userData.floor = 0; shedTop.visible = false; floorHits.push(shedTop);
  const wallsDef = [{ n: [0, -1], pos: [cx, cz - ID], sz: [2 * IW + 0.4, SHED.wh, 0.3], rot: 0 }, { n: [-1, 0], pos: [cx - IW, cz], sz: [0.3, SHED.wh, 2 * ID + 0.4], rot: Math.PI / 2 }, { n: [0, 1], pos: [cx, cz + ID], sz: [2 * IW + 0.4, SHED.wh, 0.3], rot: Math.PI }];
  const swG = {};
  for (const [wi, wd] of wallsDef.entries()) {
    const wg = new THREE.Group(); SH.add(wg); const wb = T.builder(wg);
    wb.box(...wd.sz, 0xFFE3B3, wd.pos[0], SHED.wh / 2, wd.pos[1], { line: 0.03 });
    for (let i = 0; i < 9; i++) { const along = (i - 4) * 1.0; const q = wd.n[0] === 0 ? [wd.pos[0] + along, wd.pos[1] - wd.n[1] * 0.17] : [wd.pos[0] - wd.n[0] * 0.17, wd.pos[1] + along]; wb.box(wd.n[0] === 0 ? 1.0 : 0.05, SHED.wh - 0.4, wd.n[0] === 0 ? 0.05 : 1.0, [0xF7D9A8, 0xEFC98D][i % 2], q[0], SHED.wh / 2, q[1], { line: 0.01 }); }
    wb.box(wd.n[0] === 0 ? 2 * IW + 0.5 : 0.5, 0.2, wd.n[0] === 0 ? 0.5 : 2 * ID + 0.5, 0xFFFDF4, wd.pos[0], SHED.wh + 0.1, wd.pos[1], { line: 0.02 });
    cut.push({ g: wg, n: wd.n, p: new THREE.Vector3(O.x + wd.pos[0], O.y + 2, O.z + wd.pos[1]) }); swG[wi] = { g: wg, wd };
  }
  for (const s of [-1, 1]) { const wg = new THREE.Group(); SH.add(wg); const wb = T.builder(wg); wb.box(0.3, SHED.wh, 2.3, 0xFFE3B3, cx + IW, SHED.wh / 2, cz + s * 2.25, { line: 0.03 }); cut.push({ g: wg, n: [1, 0], p: new THREE.Vector3(O.x + cx + IW, O.y + 2, O.z + cz) }); }
  const mk = (wi, off, y, fn) => { const { g, wd } = swG[wi]; const fg = new THREE.Group(); fg.position.set(wd.pos[0] + (wd.n[0] === 0 ? off : -wd.n[0] * 0.17), y, wd.pos[1] + (wd.n[0] === 0 ? -wd.n[1] * 0.17 : off)); fg.rotation.y = wd.n[0] === 0 ? (wd.n[1] < 0 ? 0 : Math.PI) : Math.PI / 2; g.add(fg); const fb = T.builder(fg); fb.group = fg; fn(fb, fg); };
  mk(0, 0.4, 0, (fb) => windowFix(fb)); mk(0, 3.1, 0, (fb, fg) => chartFix(fb, fg, 0)); mk(0, -2.7, 0, (fb, fg) => keyBoard(fb, fg)); mk(1, -0.6, 0, (fb, fg) => mirrorFix(fb, fg, 0)); mk(1, 2.4, 0, (fb) => windowFix(fb));
  // roofs, drawn only when you look from low down (they would hide the rooms from above)
  const roofT = new THREE.Group(); const rb = T.builder(roofT); const RY = TOP * FH + WH; rb.cone(RT + 1.0, 3.6, 0xC2513F, 0, RY + 1.8, 0, { seg: 24, line: 0.04 }); rb.cyl(0.3, 0.3, 1.2, 0x55595F, 0, RY + 5.0, 0, { line: 0 }); SH.add(roofT); roofs.push(roofT);
  const roofS = new THREE.Group(); const sb2 = T.builder(roofS); for (const s of [-1, 1]) sb2.box(2 * IW + 1, 0.3, ID * 1.25, 0xC2513F, cx, SHED.wh + 1.0, cz + s * ID * 0.55, { rx: s * 0.5 }); SH.add(roofS); roofs.push(roofS);
  // the balcony ring that runs round the top
  // the locked rooms are covered with a grey veil
  for (let f = 1; f < NF; f++) { const v = new THREE.Mesh(new THREE.CylinderGeometry(RT - 0.5, RT - 0.5, WH - 0.2, 28), new THREE.MeshBasicMaterial({ color: 0x4A4F7A, transparent: true, opacity: 0.78, depthWrite: false })); v.position.y = f * FH + WH / 2 + 0.1; SH.add(v); veils[f] = v; }
  // fixed things: the Oops shelf and the lamp
  const sg = new THREE.Group(); sg.position.set(-2.6, FH, -1.2); sg.rotation.y = 1.2; SH.add(sg); const shelf = oopsShelf(sg); built.shelf = sg;
  const stg = new THREE.Group(); stg.position.set(SHED.c[0] - 2.7, 0, SHED.c[1] + 2.2); stg.rotation.y = 0.5; SH.add(stg); studyShelf(stg); built.study = stg;
  const lg = new THREE.Group(); lg.position.set(0, TOP * FH, 0); SH.add(lg); lampFix(lg); built.lamp = lg; balconyDoor(wallOf(TOP, 270) ? wallOf(TOP, 270).g : SH, deg(270)).position.y += 0;
  avShadow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: 0x1E2148, transparent: true, opacity: 0.2, depthWrite: false })); avShadow.rotation.x = -Math.PI / 2; SH.add(avShadow);
  buildAvatar();
}
const NST = 14;
function stepPos(k, i) { const a0 = 340, a1 = 200, a = deg(a0 + (a1 - a0) * i / (NST - 1)); return { x: Math.cos(a) * 5.2, z: Math.sin(a) * 5.2, y: k * FH + (i + 1) * FH / NST, a }; }
const footOf = k => { const a = deg(346); return { x: Math.cos(a) * 4.3, z: Math.sin(a) * 4.3, y: k * FH }; };
const landOf = k => { const a = deg(194); return { x: Math.cos(a) * 4.3, z: Math.sin(a) * 4.3, y: (k + 1) * FH }; };
const floorOn = f => overview || f <= focus;
function applyVis() {
  for (let f = 0; f < NF; f++) for (const o of FOBJ[f]) o.visible = floorOn(f);
  for (const R of ROOMS) { const open = R.unlock(), on = floorOn(R.f); if (roomG[R.id]) roomG[R.id].visible = on && open; if (R.f >= 1 && veils[R.f]) veils[R.f].visible = on && !open; }
  built.shelf && (built.shelf.visible = floorOn(1) && ROOM.study.unlock()); built.lamp && (built.lamp.visible = floorOn(TOP) && ROOM.lamp.unlock()); built.keys && (built.keys.visible = true);
  for (const r of roofs) r.userData.ok = overview;
}
function focusCam(instant) {
  const c = T.controls, V = THREE.Vector3, f = Math.min(focus, TOP);
  const tgt = overview ? new V(O.x - 3.2, O.y + TOP * FH / 2 + 2.2, O.z + 0.2) : f === 0 ? new V(O.x - 4.8, O.y + 2.0, O.z + 0.3) : new V(O.x, O.y + f * FH + 2.0, O.z);
  const d = overview ? 48 + (TOP - 2) * 10 : f === 0 ? 31 : 25, ps = overview ? 1.3 : 1.0, az = instant ? deg(58) : Math.atan2(T.camera.position.z - c.target.z, T.camera.position.x - c.target.x);
  const pos = new V(tgt.x + d * Math.sin(ps) * Math.cos(az), tgt.y + d * Math.cos(ps), tgt.z + d * Math.sin(ps) * Math.sin(az));
  if (instant) { c.target.copy(tgt); T.camera.position.copy(pos); c.update(); } else T.fly(pos, tgt, 800);
}
function setFocus(f, instant) { focus = f; applyVis(); focusCam(instant); }
function toggleOverview() { overview = !overview; applyVis(); focusCam(false); sfx('pop'); }
function refreshLocks() {
  for (const R of ROOMS) { const open = R.unlock();
    if (open && !roomG[R.id]) { const g = new THREE.Group(); g.position.set(R.c[0], roomY(R), R.c[1]); SH.add(g); roomG[R.id] = g; for (const it of itemsOf(R.id)) { if (!ITEM[it.k]) continue; const [x, z] = clampFx(it, it.x, it.z, R); it.x = x; it.z = z; addItem(it, false, R); } }
    if (R.f >= 1 && !open) { let el = lockChips[R.id]; if (!el) { el = lockChips[R.id] = h('div', { class: 'home-lock', onclick: () => { sfx('bad'); pip(R.hint, { hold: 3000 }); } }, h('span', {}, '🔒'), h('b', {}, R.name)); document.body.append(el); } }
    else if (lockChips[R.id]) { lockChips[R.id].remove(); delete lockChips[R.id]; } }
  applyVis();
}
function addItem(it, drop, R = curRoom()) {
  const g = buildItem(it.k); g.position.set(it.x, 0, it.z); g.rotation.y = it.r * Math.PI / 2; roomG[R.id].add(g);
  const def = ITEM[it.k], sh = new THREE.Mesh(new THREE.CircleGeometry(Math.max(def.w, def.d) * 0.95, 20), new THREE.MeshBasicMaterial({ color: 0x1E2148, transparent: true, opacity: 0.16, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.075; g.add(sh);
  const p = { it, g, sh, R, drop: drop ? { t: 0 } : null, ring: null }; g.userData.p = p; placed.push(p); if (drop) g.position.y = 6; return p;
}
function buildAvatar() {
  const m = WALK.me(); const old = avG; const P = F.person(m.shirt, m.hat, 0, 1.5 * F.PS, { skin: m.skin, hair: m.hair, pants: m.pants }); avP = P; avG = P.g; 
  avG.position.set(av.x, av.y, av.z); avG.rotation.y = av.yaw; if (old && old.parent) old.parent.remove(old); SH.add(avG);
  if (lk && lk.g) { const o = lk; T.scene.remove(o.g); lk = makeLk(); lk.px = o.px; lk.pz = o.pz; lk.g.position.copy(o.g.position); lk.g.rotation.y = o.g.rotation.y; T.scene.add(lk.g); }
}
// ---------------------------------------------------------------- walking about (tap the floor, or tap the stairs)
const inTower = (x, z) => Math.hypot(x, z) < 4.35;
const nearestIn = (x, z, f) => { if (f === 0 && x < -5.0) return [Math.max(SHED.c[0] - 4.1, Math.min(-6.1, x)), Math.max(SHED.c[1] - 2.95, Math.min(SHED.c[1] + 2.95, z))]; const l = Math.hypot(x, z); return l > 4.3 ? [x / l * 4.3, z / l * 4.3] : [x, z]; };
function walkPts(x0, z0, x1, z1, f) {
  const y = f * FH, s0 = f === 0 && x0 < -5.0, s1 = f === 0 && x1 < -5.0, pts = [];
  if (s0 !== s1) { const e = s0 ? [[-6.7, DOOR[1]], [-4.9, DOOR[1]]] : [[-4.9, DOOR[1]], [-6.7, DOOR[1]]]; e.forEach(q => pts.push({ x: q[0], z: q[1], y })); }
  pts.push({ x: x1, z: z1, y }); return pts;
}
function pathTo(gx, gz, gf) {
  let cx = av.x, cz = av.z, cf = floorOf(av.y), pts = [];
  while (cf !== gf) { const up = gf > cf, k = up ? cf : cf - 1, nf = up ? cf + 1 : cf - 1; if (lockedFloor(nf)) return { locked: nf };
    const foot = up ? footOf(k) : landOf(k); pts.push(...walkPts(cx, cz, foot.x, foot.z, cf));
    const sp = [...Array(NST).keys()].map(i => stepPos(k, i)); if (!up) sp.reverse(); pts.push(...sp.map(s => ({ x: s.x, z: s.z, y: s.y, stair: 1 })));
    const end = up ? landOf(k) : footOf(k); pts.push({ x: end.x, z: end.z, y: end.y, stair: 1 }); cx = end.x; cz = end.z; cf = nf; }
  const [nx, nz] = nearestIn(gx, gz, gf); pts.push(...walkPts(cx, cz, nx, nz, gf)); return { pts };
}
function goTo(gx, gz, gf) { const r = pathTo(gx, gz, gf); if (r.locked != null) { sfx('bad'); pip(ROOM[FLOOR_ROOM[r.locked]].hint, { hold: 3000 }); return false; } av.path = r.pts; av.seg = null; av.after = null; return true; }
let roomTag = null, roomShown = '';
function tick(t, dt) {
  if (!inHome || !SH) return;
  if (roomTag) { const R = curRoom(), txt = lookoutOn ? '🔭 The lookout' : `${R.icon} ${R.name}`; if (txt !== roomShown) { roomShown = txt; roomTag.textContent = txt; } }
  const cam = T.camera.position; let moving = false;
  if (av.path.length) { const q = av.path[0]; if (!av.seg) av.seg = { x: av.x, z: av.z, y: av.y, d: Math.max(0.01, Math.hypot(q.x - av.x, q.z - av.z)) };
    const dx = q.x - av.x, dz = q.z - av.z, d = Math.hypot(dx, dz), sp = (q.stair ? 3.4 : 4.6) * dt;
    if (d <= sp) { av.x = q.x; av.z = q.z; av.y = q.y; av.path.shift(); av.seg = null; if (!av.path.length && av.after) { const fn = av.after; av.after = null; setTimeout(fn, 250); } } else { av.x += dx / d * sp; av.z += dz / d * sp; av.y = av.seg.y + (q.y - av.seg.y) * (1 - d / av.seg.d); let da = Math.atan2(dx, dz) - av.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); av.yaw += da * Math.min(1, dt * 12); }
    moving = true; }
  av.ph += moving ? dt * 10 : 0; const sw = moving ? Math.sin(av.ph) * 0.6 : 0, k = Math.min(1, dt * 12);
  if (avP) { avP.L.rotation.x += (sw - avP.L.rotation.x) * k; avP.R.rotation.x += (-sw - avP.R.rotation.x) * k; avP.AL.rotation.x += (-sw * 0.8 - avP.AL.rotation.x) * k; avP.AR.rotation.x += (sw * 0.8 - avP.AR.rotation.x) * k; }
  if (!lookoutOn) { avG.visible = true; avG.position.set(av.x, av.y + (moving ? Math.abs(Math.sin(av.ph)) * 0.07 : 0), av.z); avG.rotation.y = av.yaw; avShadow.position.set(av.x, av.y + 0.08, av.z); }
  // dollhouse: walls that face the camera are hidden so you can look in
  for (const c of cut) { const fl = c.g.userData.fl; if (fl != null && !floorOn(fl)) { c.g.visible = false; continue; } const vx = cam.x - c.p.x, vz = cam.z - c.p.z, l = Math.hypot(vx, vz) || 1; c.g.visible = (vx * c.n[0] + vz * c.n[1]) / l < 0.12; }
  const pol = Math.acos(Math.max(-1, Math.min(1, (cam.y - T.controls.target.y) / cam.distanceTo(T.controls.target)))); for (const r of roofs) r.visible = !!r.userData.ok && pol > 1.2;
  { const af = floorOf(av.y); if (!overview && !drag) { if (af > focus || (af < focus && !av.path.length)) setFocus(af); } }
  for (const p of placed) { if (p.drop) { p.drop.t += dt * 1.6; const e = Math.min(1, p.drop.t); p.g.position.y = Math.max(0, 6 * Math.pow(1 - e, 2)); if (e >= 1) { p.g.position.y = 0; p.drop = null; T.dust(...wpos(p.it, p.R).toArray(), 8); sfx('place'); } }
    else if (drag && drag.p === p && drag.on) p.g.position.y = 0.35 + Math.sin(t * 12) * 0.03; else p.g.position.y += (0 - p.g.position.y) * Math.min(1, dt * 18); }
  if (selected && selected.ring) { selected.ring.rotation.z = t * 1.2; selected.ring.material.opacity = 0.7 + Math.sin(t * 6) * 0.25; }
  const sz = canvasEl().getBoundingClientRect(); for (const id in lockChips) { const R = ROOM[id], v = new THREE.Vector3(O.x, O.y + (overview ? roomY(R) + 2.2 : R.f * FH + 0.6), O.z).project(T.camera); const el = lockChips[id]; el.style.display = v.z < 1 && !hooks.busy() && (overview || R.f === focus + 1) ? '' : 'none'; el.style.left = ((v.x + 1) / 2 * sz.width + sz.left) + 'px'; el.style.top = ((1 - v.y) / 2 * sz.height + sz.top) + 'px'; }
  if (lookoutOn && lk) lookoutTick(dt);
}
T.ticks.push(tick);

// ---------------------------------------------------------------- selecting and dragging
const rc = new THREE.Raycaster(), mv = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let drag = null, tapDown = null;
const aim = e => { const r = canvasEl().getBoundingClientRect(); mv.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); rc.setFromCamera(mv, T.camera); };
const shown = o => { while (o) { if (o.visible === false) return false; o = o.parent; } return true; };
function pick(e) {
  aim(e); const hits = rc.intersectObjects([...placed.map(p => p.g), ...taps, avG, ...steps, ...floorHits], true);
  for (const x of hits) { let o = x.object; if (o.userData.floor != null && o.userData.floor > focus && !overview) continue; if (!shown(o) && o.userData.floor == null) continue; while (o) { if (o.userData.p) return { item: o.userData.p }; if (o.userData.tap) return { tap: o.userData.tap }; if (o.userData.stair != null) return { stair: o.userData.stair }; if (o.userData.floor != null) return { floor: o.userData.floor, pt: x.point.clone().sub(O) }; o = o.parent; } }
  return null;
}
function planePt(e, R, p) { aim(e); plane.constant = -(O.y + roomY(R) + 0.05); const q = new THREE.Vector3(); return rc.ray.intersectPlane(plane, q) ? q.sub(O).sub(new THREE.Vector3(R.c[0], 0, R.c[1])) : null; }
function select(p) {
  if (selected && selected.ring) { selected.g.remove(selected.ring); selected.ring = null; }
  selected = p; if (p) { const def = ITEM[p.it.k]; p.ring = new THREE.Mesh(new THREE.RingGeometry(Math.max(def.w, def.d) + 0.15, Math.max(def.w, def.d) + 0.35, 28), new THREE.MeshBasicMaterial({ color: 0xFFD95A, transparent: true, opacity: 0.9, depthWrite: false })); p.ring.rotation.x = -Math.PI / 2; p.ring.position.y = 0.1; p.g.add(p.ring); }
  ui && ui.refresh();
}
function onDown(e) {
  if (!inHome) return; tapDown = { x: e.clientX, y: e.clientY, id: e.pointerId }; if (lookoutOn) return; const hit = pick(e);
  if (hit && hit.item) { e.stopImmediatePropagation(); e.preventDefault(); const fp = planePt(e, hit.item.R); drag = { x: e.clientX, y: e.clientY, on: false, id: e.pointerId, p: hit.item, off: fp ? [fp.x - hit.item.it.x, fp.z - hit.item.it.z] : [0, 0] }; tapDown = null; try { canvasEl().setPointerCapture(e.pointerId); } catch (x) { } }
}
function onMove(e) {
  if (!inHome || !drag || drag.id !== e.pointerId) return; e.stopImmediatePropagation();
  if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) { drag.on = true; select(drag.p); sfx('pop'); }
  if (!drag.on) return; const fp = planePt(e, drag.p.R); if (!fp) return; const it = drag.p.it, [x, z] = clampFx(it, fp.x - drag.off[0], fp.z - drag.off[1], drag.p.R); it.x = x; it.z = z; drag.p.g.position.x = x; drag.p.g.position.z = z;
}
function onUp(e) {
  if (!inHome) return;
  if (drag && drag.id === e.pointerId) { e.stopImmediatePropagation(); const d = drag; drag = null;
    if (d.on) { T.dust(...wpos(d.p.it, d.p.R).toArray(), 6); sfx('place'); touch(); return; } sfx('tap'); select(d.p === selected ? null : d.p); return; }
  if (!tapDown || tapDown.id !== e.pointerId) { tapDown = null; return; } const dn = tapDown; tapDown = null; if (Math.hypot(e.clientX - dn.x, e.clientY - dn.y) > 8) return;
  if (lookoutOn) { if (!lk) return; aim(e); plane.constant = -(T.Y0 + T.LH.gy + 0.05); const q = new THREE.Vector3(); if (rc.ray.intersectPlane(plane, q)) lk.goal = [q.x - T.LH.x, q.z - T.LH.z]; return; }
  const hit = pick(e); select(null);
  if (hit && hit.tap) { sfx('pop'); hit.tap(); return; }
  if (hit && hit.stair != null) { const k = hit.stair, f = floorOf(av.y); goTo(av.x, av.z, f <= k ? k + 1 : k); return; }
  if (hit && hit.floor != null) goTo(hit.pt.x, hit.pt.z, hit.floor);
}
let wired = false; const wire = () => { if (wired) return; wired = true; const c = canvasEl(); c.addEventListener('pointerdown', onDown, true); c.addEventListener('pointermove', onMove, true); c.addEventListener('pointerup', onUp, true); c.addEventListener('pointercancel', onUp, true); };

// ---------------------------------------------------------------- the balcony: look out over the town
const LKR = [1.3, 2.15];
function makeLk() { const m = WALK.me(), P = F.person(m.shirt, m.hat, 0, 1.5 * F.PS, { skin: m.skin, hair: m.hair, pants: m.pants }); const sh = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: 0x1E2148, transparent: true, opacity: 0.25, depthWrite: false })); sh.rotation.x = -Math.PI / 2; T.scene.add(sh); return { g: P.g, P, sh, x: 1.8, a: 1.2, goal: null, ph: 0 }; }
function lookoutTick(dt) {
  const L = T.LH, s = WALK.stickVec(), cy = camYaw(); let mx = 0, mz = 0; const fx = Math.sin(cy), fz = Math.cos(cy);
  if (Math.hypot(s.x, s.y) > 0.14) { mx = fx * s.y - fz * s.x; mz = fz * s.y + fx * s.x; lk.goal = null; } else if (lk.goal) { const dx = lk.goal[0] - lk.px, dz = lk.goal[1] - lk.pz, d = Math.hypot(dx, dz); if (d < 0.1) lk.goal = null; else { mx = dx / d; mz = dz / d; } }
  const sp = 2.6 * dt; lk.px += mx * sp; lk.pz += mz * sp; const l = Math.hypot(lk.px, lk.pz) || 1, cl = Math.max(LKR[0], Math.min(LKR[1], l)); lk.px *= cl / l; lk.pz *= cl / l;
  const mvg = Math.hypot(mx, mz) > 0.05; if (mvg) { let da = Math.atan2(mx, mz) - lk.g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); lk.g.rotation.y += da * Math.min(1, dt * 12); lk.ph += dt * 10; }
  const sw = mvg ? Math.sin(lk.ph) * 0.6 : 0, k = Math.min(1, dt * 12), P = lk.P; P.L.rotation.x += (sw - P.L.rotation.x) * k; P.R.rotation.x += (-sw - P.R.rotation.x) * k; P.AL.rotation.x += (-sw * 0.8 - P.AL.rotation.x) * k; P.AR.rotation.x += (sw * 0.8 - P.AR.rotation.x) * k;
  lk.g.position.set(L.x + lk.px, T.Y0 + L.gy + (mvg ? Math.abs(Math.sin(lk.ph)) * 0.05 : 0), L.z + lk.pz); lk.sh.position.set(L.x + lk.px, T.Y0 + L.gy + 0.14, L.z + lk.pz);
}
async function lookout() {
  if (lookoutOn || hooks.busy()) return; const L = T.LH, c = T.controls; sfx('whoosh'); labelsVisible(true);
  await fade(() => { lookoutOn = true; select(null); avG.visible = false; avShadow.visible = false; lk = makeLk(); lk.px = 1.8; lk.pz = 0.6; lk.g.position.set(L.x + lk.px, T.Y0 + L.gy, L.z + lk.pz); T.scene.add(lk.g);
    saved.house = { pos: T.camera.position.clone(), tgt: c.target.clone(), min: c.minDistance, max: c.maxDistance, pmin: c.minPolarAngle, pmax: c.maxPolarAngle };
    c.minDistance = 5; c.maxDistance = 70; c.minPolarAngle = 0.2; c.maxPolarAngle = 1.5; c.target.set(L.x, T.Y0 + L.gy + 1.2, L.z); T.camera.position.set(L.x + 7, T.Y0 + L.gy + 4, L.z + 11); c.update();
    document.body.classList.add('lookout'); WALK.setInput(true); ui.refresh(); });
  if (!S.story.lookIntro) { S.story.lookIntro = 1; save(); pip('Wow, the whole town from the top! Drag to look around. Tap the balcony to walk round it.', { hold: 5000 }); }
}
async function downFromLookout() {
  if (!lookoutOn) return; const c = T.controls, s = saved.house;
  await fade(() => { lookoutOn = false; T.scene.remove(lk.g); T.scene.remove(lk.sh); lk = null; avG.visible = true; avShadow.visible = true; labelsVisible(false); document.body.classList.remove('lookout'); WALK.setInput(false);
    c.minDistance = s.min; c.maxDistance = s.max; c.minPolarAngle = s.pmin; c.maxPolarAngle = s.pmax; c.target.copy(s.tgt); T.camera.position.copy(s.pos); c.update(); ui.refresh(); });
}

// ---------------------------------------------------------------- going in and out
const wait = ms => new Promise(r => setTimeout(r, ms));
async function fade(fn) { fadeEl.classList.add('on'); await wait(280); await fn(); await wait(60); fadeEl.classList.remove('on'); }
export const isIn = () => inHome; export const isLookout = () => lookoutOn;
export async function enter() {
  if (inHome || hooks.busy()) return; const P = T.places.storm; if (!P || P.disp < 0.9) { pip('Fix the Lighthouse first, then it can be your home!', { hold: 3000 }); return; }
  await WALK.setOn(false); sfx('whoosh'); wire(); const c = T.controls;
  saved = { pos: T.camera.position.clone(), tgt: c.target.clone(), min: c.minDistance, max: c.maxDistance, pmin: c.minPolarAngle, pmax: c.maxPolarAngle };
  await fade(() => { inHome = true; T.camFree = true; if (!SH) buildHouse(); refreshLocks(); keyBoardKeys(); lampState(); labelsVisible(false); setTapBlock(true); document.body.classList.add('home-in'); c.enabled = true; c.enablePan = false; c.zoomToCursor = false; c.minDistance = 10; c.maxDistance = 96; c.minPolarAngle = 0.55; c.maxPolarAngle = 1.45; overview = false; focus = floorOf(av.y); applyVis(); focusCam(true); ui.refresh(); });
  if (!S.story.homeIntro2) { S.story.homeIntro2 = 1; save(); pip('Welcome home! Drag the empty space to turn the house. Tap the floor to walk, and tap the stairs to climb!', { hold: 6500 }); }
}
export async function leave() {
  if (!inHome) return; if (lookoutOn) await downFromLookout(); select(null); sfx('whoosh'); const c = T.controls;
  await fade(() => { inHome = false; T.camFree = false; labelsVisible(true); setTapBlock(false); document.body.classList.remove('home-in'); c.minDistance = saved.min; c.maxDistance = saved.max; c.minPolarAngle = saved.pmin; c.maxPolarAngle = saved.pmax; c.enablePan = true; c.zoomToCursor = true;
    WALK.placeAt(T.HOME.x, T.HOME.z); const d = new THREE.Vector3(T.HOME.x, T.Y0 + 1.5, T.HOME.z - 2); c.target.copy(d); T.camera.position.copy(d).add(new THREE.Vector3(0, 8, 14)); c.update(); });
}
export function rebuildAvatar() { if (SH) buildAvatar(); }
export function roomLook(on) {   // for the mirror: close up on her
  const c = T.controls; if (on) { saved.look = { pos: T.camera.position.clone(), tgt: c.target.clone(), min: c.minDistance, pmin: c.minPolarAngle }; c.minDistance = 3; c.minPolarAngle = 0.3; const t = new THREE.Vector3(O.x + av.x, O.y + av.y + 1.0, O.z + av.z); const dir = T.camera.position.clone().sub(c.target).setY(0).normalize(); av.yaw = Math.atan2(dir.x, dir.z); return T.fly(t.clone().add(dir.multiplyScalar(7)).add(new THREE.Vector3(0, 1.2, 0)), t, 800); }
  const s = saved.look; if (!s) return; c.minDistance = s.min; c.minPolarAngle = s.pmin; return T.fly(s.pos, s.tgt, 800);
}

// ---------------------------------------------------------------- the buttons and the furniture shop
const coinsRefresh = () => document.querySelectorAll('.coin-count').forEach(e => e.textContent = String(S.coins));
export const openFurniture = () => openShop();
function openShop() {
  sfx('pop'); const hh = H(), list = h('div', { class: 'shop-list' }), imgs = [], here = itemsOf(curRoom().id);
  const place = (k, fromBag) => {
    if (here.length >= 26) { sfx('bad'); pip('This room is full! Put something in the bag first.', { hold: 2600 }); return; }
    const it = { id: hh.seq++, k, x: 0, z: 1.8 + (here.length % 3) * 0.2, r: 0 }; [it.x, it.z] = clampFx(it, (Math.random() - 0.5) * 3, 1.6 + Math.random()); here.push(it); touch(); const p = addItem(it, true); select(p); ov.remove(); };
  if (hh.bag.some(k => ITEM[k])) { const bag = h('div', { class: 'shop-list' }); hh.bag.forEach((k, i) => { if (!ITEM[k]) return; const img = h('img', { class: 'shop-pic', alt: ITEM[k].name }); imgs.push([img, k]);
    bag.append(h('div', { class: 'shop-item' }, img, h('b', {}, ITEM[k].name), h('button', { class: 'btn small green', onclick: () => { hh.bag.splice(i, 1); place(k, true); } }, 'Put in room'))); });
    var bagBlock = [h('h3', { style: { margin: '4px 0 8px' } }, '🎒 In your bag'), bag, h('h3', { style: { margin: '16px 0 8px' } }, '🛍 Shop')]; }
  const sets = [[null, '🛋 For every room'], ['lamp', '💡 Lamp room set'], ['clock', '🕰 Clock room set'], ['greenhouse', '🌿 Greenhouse set'], ['craft', '🎨 Craft room set']];
  for (const [rid, title] of sets) {
    const open = !rid || ROOM[rid].unlock(), sec = h('div', { class: 'shop-list' });
    for (const d of ITEMS.filter(x => !x.gift && (x.room || null) === rid).sort((x, y) => x.price - y.price)) {
      const can = open && S.coins >= d.price, img = h('img', { class: 'shop-pic', alt: d.name }); imgs.push([img, d.k]);
      sec.append(h('div', { class: 'shop-item' + (open ? '' : ' full') }, img, h('b', {}, d.name), open ? '' : h('small', {}, `🔒 ${ROOM[rid].name} key`),
        h('button', { class: 'btn small ' + (can ? 'green' : 'paper'), disabled: can ? null : '', onclick: () => { S.coins -= d.price; coinsRefresh(); sfx('coin'); place(d.k); } }, h('i', { class: 'coin' }), String(d.price))));
    }
    list.append(h('h3', { class: 'shop-set' }, title), sec);
  }
  const ov = h('div', { class: 'overlay', onclick: e => { if (e.target === ov) ov.remove(); } }, h('div', { class: 'panel shop-panel' },
    h('button', { class: 'btn small paper close', onclick: () => ov.remove() }, 'Close'), h('h2', {}, 'Furniture'),
    h('p', { style: { margin: '0 0 14px', fontWeight: 700 } }, h('span', {}, 'You have '), h('i', { class: 'coin' }), h('b', {}, ' ' + S.coins)), ...(bagBlock || []), list));
  document.body.append(ov);
  let k = 0; const next = () => { if (!ov.isConnected || k >= imgs.length) return; const [img, kind] = imgs[k++]; img.src = T.groupThumb('h:' + kind, () => buildItem(kind)); setTimeout(next, 0); }; next();
}

function putAway() { if (!selected) return; const p = selected, arr = itemsOf(p.R.id), i = arr.indexOf(p.it); if (i >= 0) arr.splice(i, 1); H().bag.push(p.it.k); p.g.parent.remove(p.g); placed.splice(placed.indexOf(p), 1); const w = wpos(p.it, p.R); T.sparkles(w.x, w.y + 1, w.z, 10); selected = null; sfx('pop'); touch(); ui.refresh(); pip('Safe in your bag! Open 🛍 to put it back.', { speak: false, hold: 2200 }); }
function turn() { if (!selected) return; const p = selected; p.it.r = (p.it.r + 1) % 4; p.g.rotation.y = p.it.r * Math.PI / 2; const [x, z] = clampFx(p.it, p.it.x, p.it.z, p.R); p.it.x = x; p.it.z = z; p.g.position.x = x; p.g.position.z = z; sfx('tap'); touch(); }

export function initHome(hud, o) {
  hooks = Object.assign(hooks, o); fadeEl = h('div', { class: 'home-fade' }); document.body.append(fadeEl);
  const btn = (icon, label, fn, cls = '') => h('button', { class: 'dock-btn ' + cls, onclick: () => { if (hooks.busy()) return; fn(); } }, h('span', { class: 'dock-ic' }, icon), h('small', {}, label));
  const bagN = h('b', { class: 'oops-count', style: { display: 'none' } }, '0');
  const shopBtn = btn('🛍', 'Furniture', openShop, 'shop-btn'); shopBtn.append(bagN);
  const selBar = h('div', { class: 'home-sel hidden' }, h('button', { class: 'btn small paper', onclick: turn }, '↻ Turn'), h('button', { class: 'btn small paper', onclick: putAway }, '🎒 Put away'), h('button', { class: 'btn small green', onclick: () => { select(null); } }, '✓ OK'));
  const dock = h('div', { class: 'home-dock' }, btn('🚪', 'Leave', leave), btn('🗼', 'Tower', toggleOverview), shopBtn, btn('⬇', 'Inside', downFromLookout, 'lk-only'));
  roomTag = h('div', { class: 'home-room' }); hud.append(selBar, dock, roomTag);
  ui = { refresh() { selBar.classList.toggle('hidden', !selected); const n = H().bag.length; bagN.textContent = String(n); bagN.style.display = n ? 'block' : 'none'; } };
  T.homeEnter = enter; T.homeIn = () => ({ inHome, f: floorOf(av.y), room: curRoom().id, n: placed.length, sel: !!selected, lookout: lookoutOn }); T.homeKey = awardKey; T.homeGo = (x, z, f) => goTo(x, z, f); T.homeLookout = lookout; T.homeOops = () => hooks.openOops(); T.homeClamp = (k, r, x, z, id) => clampFx({ k, r, x: 0, z: 0 }, x, z, ROOM[id]);
}
