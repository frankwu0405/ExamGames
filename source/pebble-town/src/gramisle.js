// GRAMMAR STREET — Grammar Isle's own little community: one family per grammar lesson (gramdata.js), round a square.
// Each home is built with that lesson's grammar: a good round (2★ or more) puts the walls up, a second good round
// finishes the roof and the family moves in (with a gift for her house). Every finished home also lays one stretch of
// the railway from Word Island (rail.js Line 2); when all 8 are home, the train runs to Grammar Isle.
// A new Grammar in Mind lesson = a new entry in GHOMES (and a free slot round the square).
import { S, save, h, sfx, say, pip, wait, giveCoins, confetti, setQ, REPLAY } from './core.js';
import { T, ISLES, isleFly, overview } from './town3d.js';
import { person } from './folk.js';
import { askChoice } from './widgets.js';
import { shuffle } from './mathgen.js';
import * as WBR from './wordbridge.js';
import * as RAIL from './rail.js';
import * as HOME from './home.js';
import { menu, playRound } from './shell.js';
import { GHOMES, WEAK } from './gramdata.js';

export const NEED = 2;
const GIFT = { 8: 'globe', 9: 'toybox', 10: 'dresser', 11: 'trophy', 12: 'bookshelf', 13: 'pouf', 14: 'armchair', 15: 'balloons' };
// round the square: angle of each home (0 = east, where the railway comes in; the bridge path comes in from the south-west)
const SLOTS = [144, 180, 216, 252, 288, 324, 36, 72], RING = 6.3;
const st = () => (S.gs = S.gs || { h: {}, pend: [] });
export const homeRounds = L => Math.min(NEED, st().h[L] || 0);
export const homesDone = () => GHOMES.filter(g => homeRounds(g.L) >= NEED).length;
export const streetOpen = () => WBR.bridgeDone('grammar');
const V = (x, y, z) => new T.THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the square and the homes
let built = false; const H = {};   // per lesson: { G, g, plot, walls, done, who, label, tapAt }
function buildStreet() {
  if (built) return; built = true; const I = ISLES.grammar, g = I.group, b = T.builder(g);
  // the square: paving, a path to the bridge gate and one to the platform, and a notice board in the middle
  b.cyl(4.3, 4.3, 0.08, 0xE8DCC4, 0, 0.04, 0, { seg: 24, line: 0.02 }); b.cyl(1.0, 1.0, 0.1, 0xD9CFBF, 0, 0.06, 0, { seg: 16, line: 0 });
  const path = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.9); for (let k = 0; k <= n; k++) { const u = k / n; b.cyl(0.55, 0.55, 0.06, 0xE8DCC4, x0 + (x1 - x0) * u, 0.035, z0 + (z1 - z0) * u, { seg: 8, line: 0 }); } };
  const gate = T.BR.grammar && T.BR.grammar.gate; let gx = -4.6, gz = 8.8;
  if (gate && gate.gate) { const w = gate.gate.getWorldPosition(V(0, 0, 0)); gx = w.x - I.pos.x; gz = w.z - I.pos.z; }
  path(gx * 0.92, gz * 0.92, gx * 0.45, gz * 0.45); path(4.2, 0.3, 8.6, 0.8);
  b.box(0.14, 2.2, 0.14, 0x8A5A3B, -0.75, 1.1, 0, { line: 0.02 }); b.box(0.14, 2.2, 0.14, 0x8A5A3B, 0.75, 1.1, 0, { line: 0.02 });
  const sg = T.isleSign('GRAMMAR STREET', 2.6, 0.55); sg.position.set(0, 1.95, 0.05); g.add(sg);
  const sg2 = T.isleSign('GRAMMAR STREET', 2.6, 0.55); sg2.position.set(0, 1.95, -0.05); sg2.rotation.y = Math.PI; g.add(sg2);
  T.walkObs.push({ key: 'grammar', x: 0, z: 0, r: 1.0 });
  GHOMES.forEach((G, i) => {
    const a = SLOTS[i % SLOTS.length] * Math.PI / 180, x = Math.cos(a) * RING, z = Math.sin(a) * RING;
    const hg = new T.THREE.Group(); hg.position.set(x, 0, z); hg.rotation.y = Math.atan2(-x, -z); g.add(hg);   // the door (+z) faces the square
    const o = H[G.L] = { G, g: hg, a, x, z };
    o.plot = new T.THREE.Group(); hg.add(o.plot); plot(T.builder(o.plot), G, o.plot);
    o.walls = new T.THREE.Group(); hg.add(o.walls); walls(T.builder(o.walls), G);
    o.done = new T.THREE.Group(); hg.add(o.done); finish(T.builder(o.done), G, o.done);
    T.isleTap(hg, [2.8, 3.2, 2.8], [0, 1.4, 0], () => tapHome(G.L));
    T.walkObs.push({ key: 'grammar', x, z, r: 1.45 });
    o.label = T.makeLabel('', 'gs-label', () => tapHome(G.L));
  });
  T.ticks.push(tick);
}
// stage 0: an empty plot with the lesson's sign
function plot(b, G, grp) {
  b.box(2.6, 0.06, 2.4, 0xB5916B, 0, 0.03, 0, { line: 0 });
  for (const [x, z] of [[-1.3, -1.2], [1.3, -1.2], [-1.3, 1.2], [1.3, 1.2]]) b.box(0.1, 0.5, 0.1, 0xFFFDF4, x, 0.25, z, { line: 0.02 });
  b.box(0.1, 1.1, 0.1, 0x8A5A3B, 0, 0.55, 1.3, { line: 0.02 });
  const s = T.isleSign(`Lesson ${G.L}`, 1.4, 0.38); s.position.set(0, 1.0, 1.36); grp.add(s);
}
// stage 1: walls going up, with scaffolding
function walls(b, G) {
  b.box(2.4, 1.2, 2.2, 0xFFF4D6, 0, 0.6, 0);
  for (const [x, z] of [[-1.35, -1.25], [1.35, -1.25], [-1.35, 1.25], [1.35, 1.25]]) b.box(0.08, 2.0, 0.08, 0xC98B4F, x, 1.0, z, { line: 0.02 });
  b.box(2.8, 0.08, 0.3, 0xC98B4F, 0, 1.4, 1.3, { line: 0.02 }); b.box(2.8, 0.08, 0.3, 0xC98B4F, 0, 1.4, -1.3, { line: 0.02 });
  b.box(0.5, 0.3, 0.4, G.color, 0.7, 0.15, 1.6); b.box(0.4, 0.25, 0.4, 0xB3AC9C, -0.9, 0.12, 1.5);   // bricks and paint waiting
}
// stage 2: the finished home — each family's house is different
function finish(b, G, grp) {
  const roof = (y, s = 1, c = G.color) => b.cone(1.95 * s, 1.0 * s, c, 0, y + 0.5 * s, 0, { seg: 4, ry: Math.PI / 4 });
  const door = (c = 0x8A5A3B) => { b.box(0.6, 0.95, 0.06, c, 0, 0.48, 1.12); b.ball(0.05, 0xFFC94A, 0.18, 0.5, 1.16, { line: 0 }); };
  const win = (x, y, z = 1.12) => { b.box(0.46, 0.42, 0.05, 0xBFE6F5, x, y, z, { line: 0.02 }); b.box(0.5, 0.06, 0.08, 0xFFFDF4, x, y - 0.24, z + 0.02, { line: 0 }); };
  const sign = (txt, y = 1.55) => { const s = T.isleSign(txt, 1.5, 0.36); s.position.set(0, y, 1.16); grp.add(s); };
  switch (G.L) {
    case 8:   // Theo's Map House: a map on the wall, a flag on the roof
      b.box(2.4, 1.9, 2.2, 0xFFF4D6, 0, 0.95, 0); roof(1.9); door(); win(-0.75, 1.0); sign(G.sign);
      b.box(1.0, 0.8, 0.05, 0xFFFDF4, 1.21, 1.0, 0, { ry: Math.PI / 2 }); b.box(0.5, 0.35, 0.06, 0x8CCB62, 1.23, 1.05, 0.15, { ry: Math.PI / 2, line: 0 }); b.box(0.3, 0.25, 0.06, 0x4FB3D9, 1.23, 0.85, -0.25, { ry: Math.PI / 2, line: 0 });
      b.box(0.05, 1.2, 0.05, 0x55595F, 0, 3.3, 0, { line: 0 }); b.box(0.5, 0.3, 0.03, 0xEF5B4C, 0.26, 3.7, 0, { line: 0.01 }); break;
    case 9:   // Mina's Lost and Found: boxes of found things by the door
      b.box(2.4, 1.8, 2.2, 0xFFF4D6, 0, 0.9, 0); roof(1.8); door(0xEF5B4C); win(0.75, 1.0); sign(G.sign);
      b.box(0.55, 0.45, 0.5, 0xC98B4F, -0.9, 0.23, 1.5); b.box(0.45, 0.4, 0.45, 0xD9A86C, -0.85, 0.65, 1.45, { ry: 0.3 }); b.cyl(0.18, 0.2, 0.1, 0x4FB3D9, -0.85, 0.9, 1.45, { line: 0.01 });
      b.ball(0.16, 0xFFC94A, 0.95, 0.16, 1.55, { line: 0.01 }); break;
    case 10:  // Wes's Washing Line: socks and shirts drying beside the house
      b.box(2.4, 1.8, 2.2, 0xFFF4D6, 0, 0.9, 0); roof(1.8); door(); win(-0.75, 1.0); sign(G.sign);
      b.box(0.06, 1.5, 0.06, 0x8A5A3B, 1.5, 0.75, 1.5, { line: 0.01 }); b.box(0.06, 1.5, 0.06, 0x8A5A3B, 1.5, 0.75, -0.7, { line: 0.01 }); b.box(0.02, 0.02, 2.2, 0x2E2A4F, 1.5, 1.45, 0.4, { line: 0 });
      [[0xEF5B4C, 1.2, 0.2], [0xFFC94A, 0.7, 0.32], [0x4FB3D9, 0.15, 0.2], [0xF6A6C1, -0.35, 0.3]].forEach(([c, z, w]) => b.box(0.04, 0.4, w, c, 1.5, 1.22, z, { line: 0.01 })); break;
    case 11:  // Tess's Tall Tower: the tallest home on the street
      b.box(2.0, 3.2, 2.0, 0xFFF4D6, 0, 1.6, 0); b.cone(1.6, 1.4, G.color, 0, 3.9, 0, { seg: 4, ry: Math.PI / 4 }); door(); win(0, 1.7, 1.02); win(0, 2.6, 1.02); sign(G.sign, 2.15);
      for (let k = 0; k < 6; k++) b.box(k % 2 ? 0.12 : 0.22, 0.04, 0.05, 0x2E2A4F, -0.85, 0.4 + k * 0.5, 1.03, { line: 0 }); break;
    case 12:  // Rita's Reading Room: a big open book on the roof
      b.box(2.4, 1.8, 2.2, 0xFFF4D6, 0, 0.9, 0); roof(1.8); door(); win(-0.75, 1.0); win(0.75, 1.0); sign(G.sign);
      b.box(0.7, 0.05, 0.9, 0xFFFDF4, -0.33, 3.0, 0, { rz: 0.35 }); b.box(0.7, 0.05, 0.9, 0xFFFDF4, 0.33, 3.0, 0, { rz: -0.35 }); b.box(0.06, 0.1, 0.92, 0xEF5B4C, 0, 2.9, 0, { line: 0 }); break;
    case 13:  // Max's Bakery: a striped awning and a croissant sign
      b.box(2.4, 1.8, 2.2, 0xFFF4D6, 0, 0.9, 0); roof(1.8); door(); win(-0.75, 0.95); sign(G.sign, 1.75);
      for (let k = 0; k < 5; k++) b.box(0.48, 0.05, 0.6, k % 2 ? 0xFFFDF4 : 0xEF5B4C, -0.96 + k * 0.48, 1.32, 1.35, { rx: 0.35, line: 0 });
      b.cyl(0.03, 0.03, 0.4, 0x55595F, 0, 2.95, 0, { line: 0 }); b.ball(0.28, 0xE8A64A, 0, 3.25, 0, { line: 0.02 }); break;
    case 14:  // Dot's Don't Café: a table and an umbrella outside
      b.box(2.4, 1.8, 2.2, 0xFFF4D6, 0, 0.9, 0); roof(1.8); door(); win(0.75, 1.0); sign(G.sign);
      b.cyl(0.32, 0.32, 0.05, 0xFFFDF4, -1.2, 0.62, 1.7, { seg: 12 }); b.cyl(0.04, 0.04, 0.6, 0x55595F, -1.2, 0.31, 1.7, { line: 0 });
      b.cyl(0.03, 0.03, 1.5, 0x55595F, -1.2, 1.1, 1.7, { line: 0 }); b.cone(0.75, 0.35, 0xEF5B4C, -1.2, 1.95, 1.7, { seg: 8 });
      b.cyl(0.08, 0.06, 0.12, 0xFFFDF4, -1.1, 0.7, 1.65, { line: 0 }); break;
    default:  // Dudley's Question Booth (and any new home): a big question mark on top
      b.box(2.2, 1.7, 2.0, 0xFFF4D6, 0, 0.85, 0); b.box(2.5, 0.2, 2.3, G.color, 0, 1.8, 0); door(); win(-0.7, 1.0, 1.02); sign(G.sign, 1.45);
      b.box(0.5, 0.14, 0.14, 0xFFC94A, 0, 2.75, 0, { line: 0.02 }); b.box(0.14, 0.4, 0.14, 0xFFC94A, 0.25, 2.55, 0, { line: 0.02 }); b.box(0.14, 0.25, 0.14, 0xFFC94A, 0, 2.3, 0, { line: 0.02 }); b.ball(0.1, 0xFFC94A, 0, 2.02, 0, { line: 0.02 });
  }
}
// a home still waiting for its build scene (she left before it played) shows the stage before
function stageOf(L) { return Math.max(0, homeRounds(L) - (st().pend.includes(L) ? 1 : 0)); }
function showStage(L) { const o = H[L], s = stageOf(L); o.plot.visible = s === 0; o.walls.visible = s === 1; o.done.visible = s >= 2; if (s >= NEED) moveIn(L); }

// ---------------------------------------------------------------- the families
function moveIn(L) {
  const o = H[L]; if (o.who) return; const G = o.G, P = person(G.shirt, G.hat, G.L * 13, 0.95), g = P.g;
  const I = ISLES.grammar, d = RING - 2.0; g.position.set(Math.cos(o.a) * d, 0, Math.sin(o.a) * d); g.rotation.y = Math.atan2(-g.position.x, -g.position.z) + Math.PI;
  I.group.add(g); o.who = Object.assign(P, { li: -1, bubble: null, bubbleT: 0, phase: Math.random() * 6 });
  o.who.name = T.makeLabel(G.who, 'speech-label', () => talkTo(L));
  T.isleTap(g, [1.4, 2.4, 1.4], [0, 1.1, 0], () => talkTo(L));
}
function talkTo(L) {
  const o = H[L], f = o.who; if (!f) return; f.li = (f.li + 1) % o.G.hello.length; const t = o.G.hello[f.li];
  if (f.bubble) f.bubble.remove(); f.bubble = T.makeLabel(t, 'speech-label', () => {}); f.bubbleT = 5; say(t); sfx('pop');
}
const labelText = o => { const n = homeRounds(o.G.L); return n >= NEED ? `${o.G.pic} ${o.G.who}` : `${o.G.pic} Lesson ${o.G.L} · ${n}/${NEED}`; };
let TMP = null;
function tick(t, dt) {
  TMP = TMP || V(0, 0, 0);
  const I = ISLES.grammar, cam = T.camera, near = I.group.visible && cam && cam.position.distanceTo(I.pos) < 48;
  for (const L in H) {
    const o = H[L];
    if (o.who && o.who.g.visible !== near) o.who.g.visible = near;   // residents far away are hidden (fewer draw calls)
    if (!near || (!o.who && !streetOpen())) { o.label.style.display = 'none'; if (o.who) { o.who.name.style.display = 'none'; if (o.who.bubble) { o.who.bubble.remove(); o.who.bubble = null; } } continue; }
    if (!o.who) { const tx = labelText(o); if (o.lt !== tx) { o.label.innerHTML = tx; o.lt = tx; o.label.classList.toggle('done', !tx.includes(' · ')); } T.placeLabel(o.label, I.group.localToWorld(TMP.set(o.x, (L == 11 ? 5.0 : 3.6), o.z))); }
    else {
      o.label.style.display = 'none'; const f = o.who, w = f.g.getWorldPosition(TMP); w.y += 2.1;
      f.g.position.y = Math.abs(Math.sin(t * 1.6 + f.phase)) * 0.03;
      if (f.bubble) { f.bubbleT -= dt; if (f.bubbleT <= 0) { f.bubble.remove(); f.bubble = null; } else { w.y += 0.3; T.placeLabel(f.bubble, w); w.y -= 0.3; } }
      f.name.style.display = f.bubble ? 'none' : ''; if (!f.bubble) T.placeLabel(f.name, w);
    }
  }
}
function tapHome(L) {
  sfx('pop');
  if (!streetOpen()) { pip('Grammar Street! Build the bridge 🌉 to Grammar Isle first.', { hold: 3200 }); return; }
  if (homeRounds(L) >= NEED) { talkTo(L); return; }
  window.dispatchEvent(new CustomEvent('gstreet', { detail: L }));
}

// ---------------------------------------------------------------- on load
export function sync() {
  buildStreet(); GHOMES.forEach(G => showStage(G.L));
  if (RAIL.isOpen()) RAIL.showL2(homesDone());   // the track only joins up once Line 1 runs
}
window.addEventListener('rail-open', () => { if (built) RAIL.showL2(homesDone()); });


// ---------------------------------------------------------------- practice (the 'gstreet' screen)
let cur = null;
const presentQ = (G, it) => (window.__TEST && (window.__ans = it[2]), { prompt: it[0].replace('___', '<span class="wb-gap">?</span>'), speech: it[0].replace('___', 'blank'), options: shuffle(it[1].slice()), answer: it[2], id: `gs${G.L}:${it[0]}`, coins: 2, hint: G.hint });
export const AREA = {
  id: 'gstreet', title: 'Grammar Street',
  bg: 'linear-gradient(#DDEFF7 0 58%, #CFE3B5 58% 60%, #E8DCC4 60%)',
  enter(ui) { if (cur) { const L = cur; cur = null; return round(ui, GHOMES.find(g => g.L === L)); } streetMenu(ui); },
};
export function openHome(L) { cur = L; }
function streetMenu(ui) {
  menu(ui, 'Who needs help on Grammar Street?', GHOMES.map(G => {
    const n = homeRounds(G.L);
    return { name: G.home, desc: `Lesson ${G.L}: ${G.blurb}`, pic: G.pic, count: [n, NEED, 'good rounds'], countText: n >= NEED ? 'Home ✓ · practise again' : `${n}/${NEED} good rounds`, go: () => round(ui, G) };
  }));
  pip('Pick a home to help build!');
}
let roundL = null;
function round(ui, G) {
  roundL = G.L;
  const mine = shuffle(G.items.slice()).slice(0, G.L === 9 ? 8 : 7), items = G.L === 9 ? mine : shuffle([...mine, WEAK[Math.floor(Math.random() * WEAK.length)]]);
  playRound(ui, { n: items.length, again: () => round(ui, G), ask: async (i, host) => {
    if (i === 0) await pip(`${G.who}: ${G.hint}`, { hold: 4200 });
    const it = items[i], who = G.L !== 9 && WEAK.includes(it) ? GHOMES.find(g => g.L === 9) : G;
    setQ('gst', { L: who.L, it }, `${who.home}: ${it[0].replace('___', '__')}`);
    return askChoice(host, presentQ(who, it));
  } });
}
REPLAY.gst = (host, d) => { const G = GHOMES.find(g => g.L === d.L); return askChoice(host, presentQ(G, d.it)); };
// a finished round (shell.js playRound): a good one counts for that home
export function roundDone(area, stars) {
  if (area !== 'gstreet' || roundL == null || stars < 2 || !streetOpen()) return; const s = st(), n = s.h[roundL] || 0; if (n >= NEED) return;
  s.h[roundL] = n + 1; if (!s.pend.includes(roundL)) s.pend.push(roundL);
  // the family's present and coins are given now (saved), so closing the app during the build scene loses nothing
  if (n + 1 >= NEED) { giveCoins(5); if (GIFT[roundL]) HOME.giveGift(GIFT[roundL]); }
  save();
}

// ---------------------------------------------------------------- back in town: the home goes up, the family moves in, the track grows
export async function showPending(hooks) {
  const s = st(); if (!s.pend.length && !RAIL.canOpenL2(homesDone())) return false; buildStreet(); hooks.hud(false);
  const I = ISLES.grammar;
  while (s.pend.length) {
    const L = s.pend.shift(); save(); const o = H[L]; if (!o) continue;
    const at = I.group.localToWorld(V(o.x, 1.2, o.z)), out = I.group.localToWorld(V(o.x * 2.4, 9, o.z * 2.4));
    await T.fly(out, at, 1500); sfx('hammer'); await wait(300); sfx('build');
    const was = { p: o.plot.visible, w: o.walls.visible }; showStage(L); save(); T.sparkles(at.x, at.y + 1, at.z, 26);
    if (homeRounds(L) >= NEED && (was.p || was.w)) {
      sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 70); await wait(500); talkTo(L);
      await pip(`${o.G.who} moved in! Thank you, ${S.name}! 🎁 A present for your house: look in your Furniture bag.`, { mood: 'happy', hold: 4200 });
      const done = homesDone(); if (RAIL.isOpen()) await RAIL.layL2(done - 1);
      if (RAIL.isOpen()) await pip(done < GHOMES.length ? `The railway to Grammar Isle grows! ${done}/${GHOMES.length} 🚂` : 'The railway to Grammar Isle is finished! 🚂', { mood: 'happy', hold: 3200 });
    } else await pip(`${o.G.home}: the walls are up! One more good round to finish it.`, { mood: 'happy', hold: 3400 });
    await wait(400);
  }
  if (RAIL.canOpenL2(homesDone())) await RAIL.openLine2(hooks);
  await overview(1200); hooks.hud(true);
  return true;
}
export const streetLine = () => `${homesDone()}/${GHOMES.length} homes`;
// test tools
export function devHome() { const s = st(); const G = GHOMES.find(g => (s.h[g.L] || 0) < NEED); if (!G) return; s.h[G.L] = (s.h[G.L] || 0) + 1; s.pend.push(G.L); save(); }
export function devAllHomes() { const s = st(); GHOMES.forEach(G => { if ((s.h[G.L] || 0) < NEED) { s.h[G.L] = NEED; } }); s.pend = []; save(); }
