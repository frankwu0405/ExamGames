// WORD ISLAND — life on the new island. In the Word Workshop she spells this week's words; every word builds a new home
// (its walls are made of the word's own letter blocks), and a new neighbour moves in and starts living there.
import { S, save, h, sfx, say, hush, pip, wait, giveCoins, confetti } from './core.js';
import { T, ISLES, isleFly, labelsVisible, overview } from './town3d.js';
import { person } from './folk.js';
import * as F from './folk.js';
import { TASK, SPELL, PLURAL } from './wordbridge.js';
import { talk, talkEnd } from './story.js';

// Lesson 11 Lane: one home per spelling word, each with the neighbour who moves in
export const LANE11 = [
  { w: 'bells', name: 'Bella', role: 'the bell ringer', shirt: 0xFFC94A, hat: 'bow', roof: 0xFFC94A, line: 'Ding dong! I ring my bells every morning.' },
  { w: 'ducks', name: 'Dan', role: 'the duck keeper', shirt: 0x4FB3D9, hat: 'cap', roof: 0x4FB3D9, line: 'My ducks swim in the pool. Quack!' },
  { w: 'bikes', name: 'Bix', role: 'the bike fixer', shirt: 0xEF5B4C, hat: 'helmet', roof: 0xEF5B4C, line: 'I fix bikes. A fixed bike is faster!' },
  { w: 'eggs', name: 'Mrs. Egg', role: 'the cook', shirt: 0xFFFDF4, hat: 'chef', roof: 0xF08A2E, line: 'Would you like another egg?' },
  { w: 'boxes', name: 'Max', role: 'the mail carrier', shirt: 0xC98B4F, hat: 'cap', roof: 0xC98B4F, line: 'So many boxes! Box, boxes!' },
  { w: 'grapes', name: 'Grace', role: 'the grape farmer', shirt: 0x7A5BA6, hat: 'straw', roof: 0x7A5BA6, line: 'My grapes are sweeter than candy!' },
  { w: 'dishes', name: 'Dee', role: 'the café owner', shirt: 0x4CA7A0, hat: 'bun', roof: 0x4CA7A0, line: 'Come to my café! I wash all the dishes.' },
  { w: 'names', name: 'Ned', role: 'the sign maker', shirt: 0x3B5EA8, hat: 'hat', roof: 0x3B5EA8, line: 'I write everyone’s names on their doors.' },
  { w: 'dresses', name: 'Daisy', role: 'the dress maker', shirt: 0xF49AA4, hat: 'bow', roof: 0xF49AA4, line: 'My dresses are prettier than ever!' },
  { w: 'wishes', name: 'Uncle Wim', role: 'the wish keeper', shirt: 0x9C8A7A, hat: 'top', roof: 0x5DBA6B, line: 'Make a wish! I keep everyone’s wishes safe.' },
];
const I = ISLES.word;
const homes = {}, people = [];
let wsLabel = null;
const st = () => (S.wi = S.wi || { built: [] });
const lotOf = i => I.lots[i];
const worldAt = (x, z, y = 0) => new T.THREE.Vector3(I.pos.x + x, I.pos.y + y, I.pos.z + z);

// ---- a home made of the word's own letter blocks (front row spells the word), a roof in the neighbour's colour, a door and a name sign
function buildHome(i, animate) {
  const H = LANE11[i], L = lotOf(i), { THREE, builder } = T; const g = new THREE.Group(); g.position.set(L.x, 0, L.z); g.rotation.y = Math.atan2(-L.x, -L.z); I.group.add(g); const b = builder(g);
  L.g.children.forEach((c, k) => { if (k > 0) c.visible = false; });   // (the lot's little stake sign goes)
  const letters = H.w.toUpperCase().split(''), n = letters.length, bw = Math.min(0.42, 2.0 / n), wallW = bw * n, blocks = [];
  const tex = {}; const mat = ch => tex[ch] || (tex[ch] = new THREE.MeshToonMaterial({ map: T.signTexture(ch, { w: 96, h: 96, bg: '#FFF4D6', font: 'bold 76px Chewy, "Comic Sans MS", sans-serif' }) }));
  // two layers of plain blocks behind, then the front row of letters on top of a base
  b.box(wallW + 0.1, 0.12, 1.7, 0xD9C49A, 0, 0.06, 0, { line: 0.01 });
  for (let row = 0; row < 3; row++) for (let k = 0; k < n; k++) {
    const front = row === 1, m = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.96, bw * 0.96 * 1.4, 1.5), front ? [smat(H.roof), smat(H.roof), smat(0xFFF4D6), smat(0xFFF4D6), mat(letters[k]), smat(0xFFF4D6)] : smat(row % 2 ? 0xFFF4D6 : 0xF7DDA8));
    m.position.set(-wallW / 2 + bw * (k + 0.5), 0.12 + bw * 1.4 * (row + 0.5), 0); T.outline(m, 0.015); g.add(m); blocks.push(m); }
  const top = 0.12 + bw * 1.4 * 3;
  const roof = b.cone(Math.max(wallW, 1.6) * 0.78, 1.0, H.roof, 0, top + 0.5, 0, { seg: 4, ry: Math.PI / 4 }); roof.scale.z = 0.75;
  b.box(0.36, 0.6, 0.06, 0x8A5A3B, wallW / 2 - 0.3, 0.42, 0.78, { line: 0.01 });
  const sign = T.isleSign(H.name, 1.4, 0.32); sign.position.set(0, top + 0.12, 0.79); g.add(sign);
  homes[H.w] = { g, blocks, roof, sign, at: worldAt(L.x, L.z) };
  if (!animate) return Promise.resolve();
  // animated: the letter blocks drop in one by one (the word is said as it forms), then the roof
  [...blocks, roof, sign].forEach(m => m.visible = false);
  return (async () => { for (let k = 0; k < blocks.length; k++) { const m = blocks[k], y0 = m.position.y; m.visible = true; m.position.y = y0 + 4; sfx('pop');
      const t0 = performance.now(); await new Promise(r => { const step = () => { const q = Math.min(1, (performance.now() - t0) / 220); m.position.y = y0 + 4 * (1 - q * q); if (q < 1) requestAnimationFrame(step); else r(); }; step(); }); }
    roof.visible = true; sign.visible = true; sfx('build'); const p = worldAt(L.x, L.z); T.dust(p.x, p.y + 0.2, p.z, 20); T.sparkles(p.x, p.y + 2, p.z, 26); })();
}

// ---- neighbours: they wander round the island and say hello when tapped
function moveIn(i, animate) {
  const H = LANE11[i], L = lotOf(i); const P = person(H.shirt, H.hat, H.name.length * 5 + i, 1.0); const g = P.g;
  g.position.copy(worldAt(L.x * 0.82, L.z * 0.82)); T.scene.add(g);
  const f = Object.assign(P, { H, to: null, wait: Math.random() * 2, phase: Math.random() * 6, speed: 0.7 + Math.random() * 0.4, bubble: null, bubbleT: 0 });
  const hit = new T.THREE.Mesh(new T.THREE.CylinderGeometry(0.6, 0.6, 2, 8), new T.THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1; g.add(hit);
  f.label = T.makeLabel(H.name, 'speech-label', () => hello(f)); f.label.style.display = 'none';
  people.push(f);
  if (animate) { g.scale.setScalar(0.01); const t0 = performance.now(); const step = () => { const q = Math.min(1, (performance.now() - t0) / 600); g.scale.setScalar(Math.max(0.01, q + Math.sin(q * Math.PI) * 0.3)); if (q < 1) requestAnimationFrame(step); }; step(); }
  return f;
}
function hello(f, text) { if (f.bubble) f.bubble.remove(); f.bubble = T.makeLabel(text || f.H.line, 'speech-label', () => {}); f.bubbleT = 4; f.wait = 4; f.to = null; say(text || f.H.line); }
function tick(t, dt) {
  const R = I.r * 0.82;
  for (const f of people) {
    const g = f.g;
    if (f.wait > 0) { f.wait -= dt; f.L.rotation.x *= 0.8; f.R.rotation.x *= 0.8; f.AL.rotation.x *= 0.8; f.AR.rotation.x *= 0.8; if (f.wait <= 0) { const a = Math.random() * Math.PI * 2, r = 3.6 + Math.random() * (R - 4); f.to = worldAt(Math.cos(a) * r, Math.sin(a) * r); } }
    else if (f.to) { const dx = f.to.x - g.position.x, dz = f.to.z - g.position.z, d = Math.hypot(dx, dz);
      if (d < 0.2) { f.to = null; f.wait = 1.5 + Math.random() * 4; }
      else { const sp = f.speed * dt; g.position.x += dx / d * sp; g.position.z += dz / d * sp; g.rotation.y = Math.atan2(dx, dz); f.phase += dt * f.speed * 9; const sw = Math.sin(f.phase) * 0.55; f.L.rotation.x = sw; f.R.rotation.x = -sw; f.AL.rotation.x = -sw * 0.8; f.AR.rotation.x = sw * 0.8; } }
    g.position.y = I.pos.y;
    const v = g.position.clone(); v.y += 2.1;
    if (f.bubble) { f.bubbleT -= dt; if (f.bubbleT <= 0) { f.bubble.remove(); f.bubble = null; } else T.placeLabel(f.bubble, v.clone().add(new T.THREE.Vector3(0, 0.3, 0))); }
    f.label.style.display = f.bubble ? 'none' : ''; if (!f.bubble) T.placeLabel(f.label, v);
  }
  if (wsLabel) T.placeLabel(wsLabel, worldAt(-6.4, -4.2, 4.6));
}

// ---- on load: the homes already built and their neighbours
export function syncWordIsle(open) {
  if (!open) return; const built = st().built;
  LANE11.forEach((H, i) => { if (built.includes(H.w) && !homes[H.w]) { buildHome(i, false); moveIn(i, false); } });
  if (!wsLabel) { wsLabel = T.makeLabel('🔨 Word Workshop', 'place-label', () => window.dispatchEvent(new Event('workshop'))); T.ticks.push(tick); }
}
export const homesBuilt = () => st().built.length;

// ---- the Word Workshop: spell the word from a pile of letters (some don't belong), then add its ending; then the home goes up
export async function openWorkshop(hooks) {
  const s = st(); hush(); hooks.hud(false); labelsVisible(false); F.folkLabels(false);
  await isleFly('word', 1600);
  if (!S.story) S.story = {};
  if (!S.story.wiIntro) { S.story.wiIntro = 1; save();
    await talk('mayor', 'Welcome to Word Island! Pebble Town is getting full.');
    await talk('mayor', 'Many friends want to live here. Every word you spell in the Word Workshop builds a new home.');
    await talk('pip', 'Let’s build homes and invite new neighbours!'); talkEnd(); }
  let stop = false;
  const title = h('span', { class: 'wb-title' }, 'Word Workshop · Lesson 11 Lane');
  const strip = h('div', { class: 'wb-strip' });
  const draw = () => { strip.innerHTML = ''; LANE11.forEach(H => strip.append(h('span', { class: 'wi-home' + (s.built.includes(H.w) ? ' on' : '') }, s.built.includes(H.w) ? '🏠' : '▫️'))); };
  const restBtn = h('button', { class: 'btn small paper', onclick: () => { stop = true; sfx('pop'); if (wake) wake(); } }, 'Done');
  const body = h('div', { class: 'wb-body' }); let wake = null;
  const sheet = h('div', { class: 'wb-sheet' }, h('div', { class: 'wb-head' }, title, strip, restBtn), body);
  document.body.append(sheet); document.body.classList.add('wb-open'); draw();
  while (!stop) {
    const i = LANE11.findIndex(H => !s.built.includes(H.w)); if (i < 0) break;
    const H = LANE11[i], L = lotOf(i), sp = SPELL.find(x => x.w === H.w), base = PLURAL.find(p => p.w + (p.es ? 'es' : 's') === H.w);
    // look at the empty lot
    const dl = Math.hypot(L.x, L.z) || 1, ux = L.x / dl, uz = L.z / dl; T.fly(worldAt(L.x - ux * 6.5 + uz * 1.5, L.z - uz * 6.5 - ux * 1.5, 4.2), worldAt(L.x, L.z, -0.6), 1200);   // (from the plaza side: the home's lettered front faces the plaza)
    pip(`${H.name} ${H.role} wants a home here! Spell the word to build it.`, { hold: 3000 });
    body.innerHTML = '';
    const ok1 = await Promise.race([TASK.spell(body, sp), new Promise(r => { wake = () => r(null); })]); if (ok1 === null) break;
    if (base) { body.innerHTML = ''; const ok2 = await Promise.race([TASK.plural(body, base), new Promise(r => { wake = () => r(null); })]); if (ok2 === null) break; }
    body.innerHTML = ''; wake = null;
    await buildHome(i, true); s.built.push(H.w); save(); draw(); giveCoins(5);
    const f = moveIn(i, true); await wait(700); sfx('great'); confetti(innerWidth / 2, innerHeight / 3, 40);
    hello(f, `Hi! I’m ${H.name}, ${H.role}. ${H.line}`); pip(`Welcome, ${H.name}! ${s.built.length} of ${LANE11.length} homes built.`, { mood: 'happy', hold: 3200 });
    await wait(3600);
  }
  sheet.remove(); document.body.classList.remove('wb-open');
  if (s.built.length >= LANE11.length && !s.laneDone) { s.laneDone = 1; save(); await isleFly('word', 1800); F.cheerAll(6);
    await talk('mayor', 'Lesson 11 Lane is full of new neighbours! Word Island is a real town now.'); talkEnd(); giveCoins(20); }
  await overview(1200); labelsVisible(true); F.folkLabels(true); hooks.hud(true);
}
// the smat helper (shared toon materials) lives in town3d; a small local copy keeps this file self-contained
const _m = {}; function smat(c) { return _m[c] || (_m[c] = T.toon(c)); }

// ---- the next island appears: Grammar Isle (once the Word Island bridge is done)
export async function grammarIntro(hooks) {
  S.story = S.story || {}; S.story.gramIntro = 1; save(); hooks.hud(false); labelsVisible(false); F.folkLabels(false);
  await isleFly('grammar', 2400); sfx('great');
  await talk('pip', 'Look! The fog moved again!');
  await talk('mayor', 'Another island! That is Grammar Isle. Friends want to live there too.');
  await talk('mayor', `${S.name}, build a bridge to it with this week’s grammar: adjectives, and bigger, smaller, taller!`);
  await talk('pip', 'Tap the Bridge button to start!');
  talkEnd(); await overview(1400); labelsVisible(true); F.folkLabels(true); hooks.hud(true);
}
