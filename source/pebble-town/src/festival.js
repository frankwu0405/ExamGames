// THE EXAM DAY FESTIVAL — big things to save coins for. Each one stands on an island (or at Central Station) as soon
// as she buys it, and they all star in the festival show that plays when she lights the lamp in her Lighthouse.
// Prices are high on purpose: coins come easily now, and these give her a reason to keep practising to Jan 6.
// New items go at the END of FEST, so old saves keep what they bought (S.fest is a list of ids).
import { S, save, wait, sfx } from './core.js';
import { T, ISLES, setSky, labelsVisible, overview, lighthouseOn } from './town3d.js';
import * as F from './folk.js';
import { talk, talkEnd } from './story.js';

const SP = T.SP, Y0 = T.Y0;
// where: an island key (its group, island-local x/z) or 'town' (world x/z on the main island) or 'sky' (floating beside it)
export const FEST = [
  { id: 'lanterns', name: 'Festival lanterns', many: 1, price: 40, where: 'town', place: 'Central Station', at: [11.7, -10.3], ry: 0, mk: lanterns },
  { id: 'snack', name: 'Snack stall', price: 50, where: 'nature', place: 'Nature Isle', at: [3, 4.6], ry: -0.4, mk: snack },
  { id: 'arch', name: 'Balloon arch', price: 60, where: 'word', place: 'Word Island', at: [-6.5, -1.5], ry: 1.2, mk: arch },
  { id: 'stage', name: 'Music stage', price: 75, where: 'number', place: 'Number Isle', at: [2.5, 3.5], ry: -0.5, mk: stage },
  { id: 'float', name: 'Parade float', price: 90, where: 'grammar', place: 'Grammar Isle', at: [-1.2, 3.0], ry: 0.3, mk: float },
  { id: 'fireworks', name: 'Fireworks cloud', price: 120, where: 'sky', place: 'the sky by Pebble Town', at: [6, 30], ry: 0.2, mk: cloud },
];
export const owned = id => (S.fest || []).includes(id);
export const canPlace = f => f.where === 'town' || f.where === 'sky' || !!(ISLES[f.where] && ISLES[f.where].group && ISLES[f.where].group.visible);

// ---------------------------------------------------------------- the models
function lanterns(b) {
  const cols = [0xEF5B4C, 0xFFC94A, 0x4FB3D9, 0xF49AA4, 0x5DBA6B];
  for (const x of [-2.6, 2.6]) { b.cyl(0.09, 0.11, 3.0, 0x8A5A3B, x, 1.5, 0, { line: 0.02 }); b.ball(0.16, 0xFFC94A, x, 3.05, 0, { line: 0.02 }); }
  for (let i = 0; i < 9; i++) { const x = -2.2 + i * 0.55, sag = 2.75 - Math.sin((i + 0.5) / 9 * Math.PI) * 0.55;
    b.box(0.5, 0.03, 0.03, 0x2E2A4F, x, sag + 0.25, 0, { line: 0 }); b.cyl(0.17, 0.17, 0.34, cols[i % 5], x, sag, 0, { seg: 10, line: 0.02 }); b.box(0.12, 0.06, 0.12, 0x2E2A4F, x, sag + 0.2, 0, { line: 0 }); }
}
function snack(b) {
  b.box(2.2, 1.0, 1.0, 0xFFFDF4, 0, 0.5, 0); b.box(2.25, 0.12, 1.1, 0xC58A5B, 0, 1.05, 0.05);
  for (const x of [-1.0, 1.0]) b.box(0.1, 1.5, 0.1, 0x8A5A3B, x, 1.8, -0.4, { line: 0.02 });
  for (let i = 0; i < 6; i++) b.box(0.38, 0.12, 1.3, i % 2 ? 0xFFFDF4 : 0x5DBA6B, -0.95 + i * 0.38, 2.6, 0.05, { rx: 0.25, line: 0.02 });
  b.ball(0.16, 0xF49AA4, -0.6, 1.25, 0.2); b.ball(0.16, 0xFFC94A, -0.25, 1.25, 0.25); b.cyl(0.12, 0.1, 0.3, 0xEF5B4C, 0.35, 1.26, 0.2, { seg: 8 }); b.cyl(0.12, 0.1, 0.3, 0x4FB3D9, 0.7, 1.26, 0.15, { seg: 8 });
  const s = T.isleSign('SNACKS', 1.6, 0.4); s.position.set(0, 3.05, 0.4); b.group.add(s);
}
function arch(b) {
  const cols = [0xEF5B4C, 0xFFC94A, 0x4FB3D9, 0xF49AA4, 0x5DBA6B, 0xB58CE0];
  for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16, x = Math.cos(a) * 2.0, y = 0.35 + Math.sin(a) * 2.6; b.ball(0.34, cols[i % 6], x, y, 0, { line: 0.02 }); b.ball(0.3, cols[(i + 3) % 6], x, y, 0.35, { line: 0.02 }); }
  const s = T.isleSign('EXAM DAY!', 1.8, 0.45); s.position.set(0, 2.2, 0.2); b.group.add(s);
}
function stage(b) {
  b.box(3.4, 0.5, 2.2, 0x7A5BA6, 0, 0.25, 0); b.box(3.5, 0.1, 2.3, 0xFFC94A, 0, 0.52, 0, { line: 0.02 });
  for (const x of [-1.6, 1.6]) b.box(0.15, 2.4, 0.15, 0x2E2A4F, x, 1.7, -1.0, { line: 0.02 });
  b.box(3.5, 0.5, 0.2, 0xEF5B4C, 0, 2.9, -1.0); for (let i = 0; i < 5; i++) b.ball(0.12, 0xFFF3B0, -1.4 + i * 0.7, 2.6, -0.88, { line: 0 });
  b.cyl(0.35, 0.35, 0.45, 0xEF5B4C, -0.9, 0.8, -0.3, { seg: 12 }); b.cyl(0.36, 0.36, 0.05, 0xFFFDF4, -0.9, 1.04, -0.3, { seg: 12, line: 0 });
  b.cyl(0.03, 0.03, 1.3, 0x2E2A4F, 0.6, 1.2, 0.2, { line: 0 }); b.ball(0.1, 0x55595F, 0.6, 1.9, 0.2, { line: 0 });
  b.box(0.5, 0.7, 0.5, 0x2E2A4F, 1.25, 0.9, -0.5); b.cyl(0.16, 0.16, 0.05, 0x55595F, 1.25, 1.05, -0.24, { rx: Math.PI / 2, line: 0 });
}
function float(b) {
  b.box(3.2, 0.6, 1.8, 0x4FB3D9, 0, 0.6, 0); for (const [x, z] of [[-1.1, -0.95], [1.1, -0.95], [-1.1, 0.95], [1.1, 0.95]]) b.cyl(0.35, 0.35, 0.18, 0x2E2A4F, x, 0.35, z, { rx: Math.PI / 2, seg: 12, line: 0.02 });
  const cols = [0xEF5B4C, 0xFFC94A, 0x5DBA6B, 0xF49AA4];
  'ABC'.split('').forEach((ch, i) => { b.box(0.8, 0.8, 0.8, cols[i], -0.95 + i * 0.95, 1.3, 0); const t = T.isleSign(ch, 0.6, 0.6); t.position.set(-0.95 + i * 0.95, 1.3, 0.41); b.group.add(t); });
  b.cyl(0.05, 0.05, 1.4, 0x8A5A3B, 1.4, 1.6, -0.6, { line: 0 }); b.box(0.7, 0.45, 0.04, cols[3], 1.75, 2.1, -0.6, { line: 0.02 });
}
// a fluffy cloud raft loaded with rockets, floating beside the main island (the islands float in the sky)
function cloud(b) {
  for (const [x, z, r] of [[0, 0, 1.3], [-1.3, 0.2, 1.0], [1.3, -0.1, 1.05], [-0.4, 0.9, 0.9], [0.6, -0.9, 0.9], [-0.6, -0.8, 0.8], [0.9, 0.8, 0.85]]) b.ball(r, 0xFFFFFF, x, 0, z, { line: 0.03 });
  for (let i = 0; i < 5; i++) { const x = -1.0 + i * 0.5, z = (i % 2 ? 0.35 : -0.35), c = [0xEF5B4C, 0xFFC94A, 0x4FB3D9, 0x5DBA6B, 0xB58CE0][i];
    b.cyl(0.14, 0.14, 1.0, c, x, 1.3, z, { seg: 8, rz: (i - 2) * 0.1, line: 0.02 }); b.cone(0.18, 0.35, c, x - (i - 2) * 0.05, 1.98, z, { seg: 8, line: 0.02 }); }
}

// ---------------------------------------------------------------- putting them in the world
const G = {};
function worldOf(f) {
  if (f.where === 'town') return new T.THREE.Vector3(f.at[0], Y0, f.at[1]);
  if (f.where === 'sky') return new T.THREE.Vector3(f.at[0], Y0 + 1.2, f.at[1]);
  const I = ISLES[f.where]; I.group.updateMatrixWorld(true); return I.group.localToWorld(new T.THREE.Vector3(f.at[0], 0, f.at[1]));
}
function build(f) {
  const g = new T.THREE.Group(); const b = T.builder(g, true); b.group = g; f.mk(b);
  if (f.where === 'town' || f.where === 'sky') { g.position.copy(worldOf(f)); T.scene.add(g); }
  else { g.position.set(f.at[0], 0, f.at[1]); ISLES[f.where].group.add(g); T.walkObs.push({ key: f.where, x: f.at[0], z: f.at[1], r: 1.3 }); }
  g.rotation.y = f.ry; return g;
}
export function sync() { for (const f of FEST) if (owned(f.id) && !G[f.id]) G[f.id] = build(f); }
export const thumb = f => T.groupThumb('fest:' + f.id, () => { const g = new T.THREE.Group(); const b = T.builder(g); b.group = g; f.mk(b); return g; });
// after buying: put it up and fly over to look at it
export async function buy(f) {
  S.fest = S.fest || []; if (owned(f.id) || S.coins < f.price) return false;
  S.coins -= f.price; S.fest.push(f.id); save(); sfx('coin'); sync();
  const p = worldOf(f); await T.fly(new T.THREE.Vector3(p.x + 6, p.y + 6, p.z + 9), new T.THREE.Vector3(p.x, p.y + 1, p.z), 1400); sfx('place');
  return true;
}

// ---------------------------------------------------------------- the festival show (plays when the lamp is first lit, and on request)
let SPARK = null;
function burstAt(x, y, z) {
  const { THREE } = T; if (!SPARK) SPARK = new THREE.SphereGeometry(0.2, 6, 4); const cols = [0xFFC94A, 0xEF5B4C, 0x4FB3D9, 0x7CC24A, 0xF49AA4, 0xFFFFFF]; const col = cols[Math.floor(Math.random() * cols.length)];
  const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true }), parts = []; for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(SPARK, mat); m.position.set(x, y, z); T.scene.add(m);
    const a = Math.random() * Math.PI * 2, c = Math.acos(2 * Math.random() - 1), v = 6 + Math.random() * 2; parts.push({ m, v: new THREE.Vector3(Math.sin(c) * Math.cos(a) * v, Math.cos(c) * v, Math.sin(c) * Math.sin(a) * v) }); }
  const t0 = performance.now(); let last = t0; const step = () => { const now = performance.now(), dt = (now - last) / 1000; last = now; const k = (now - t0) / 1700;
    mat.opacity = 1 - k; parts.forEach(p => { p.m.position.addScaledVector(p.v, dt); p.v.y -= 4 * dt; p.v.multiplyScalar(0.98); }); if (k < 1) requestAnimationFrame(step); else { parts.forEach(p => T.scene.remove(p.m)); mat.dispose(); } }; step();
}
let hooks = { hud() { }, sync() { } };
export const setHooks = h => { hooks = Object.assign(hooks, h); };
export async function show() {
  hooks.hud(false); labelsVisible(false); F.folkLabels(false); setSky('dusk'); lighthouseOn(true); F.cheerAll(20); sfx('fanfare');
  const boatOn = owned('fireworks'), boatAt = boatOn ? worldOf(FEST.find(f => f.id === 'fireworks')) : null;
  const pop = () => { if (boatOn) { burstAt(boatAt.x + (Math.random() - 0.5) * 14, 12 + Math.random() * 8, boatAt.z - 4 - Math.random() * 10); sfx('pop'); } else if (Math.random() < 0.5) { F.firework(); sfx('pop'); } };
  const fw = setInterval(pop, boatOn ? 380 : 900);
  try {
    overview(2600); await talk('mayor', `Welcome to the Exam Day festival! The lamp is lit, and you are ready, ${S.name}!`, { auto: 5200 });
    const mine = FEST.filter(f => owned(f.id));
    for (const f of mine) {
      const p = worldOf(f); T.fly(new T.THREE.Vector3(p.x + 7, p.y + 7, p.z + 10), new T.THREE.Vector3(p.x, p.y + 1.2, p.z), 2200);
      await talk('mayor', f.id === 'fireworks' ? 'And now… the fireworks cloud! Look up!' : `Look! Your ${f.name} ${f.many ? 'are' : 'is'} on ${f.place}!`, { auto: 3600 });
    }
    overview(2400);
    await talk('pip', mine.length ? 'What a party! Good luck on Exam Day!' : 'Buy festival things in the 🛍 Shop and they will all be here at the party!', { auto: 4200 });
    await wait(600);
  } finally { clearInterval(fw); talkEnd(); setSky('day'); labelsVisible(true); F.folkLabels(true); hooks.hud(true); hooks.sync(); }
}
