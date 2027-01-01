// NUMBER ISLE — the math island (finals plan, Dec 25): capacity, multiplication, division, the 2, 5 and 10 times tables,
// word problems and number words. Six places round a square, built exactly like Nature Isle (natureisle.js): a good round
// (2★ or more) puts the walls up, a second finishes it and its keeper moves in with a gift for her house. Each finished place
// lays one stretch of the Pebble Loop (railway.js), on from Nature Isle; the last one brings the Clock room key.
// The questions are made fresh every round by the generators below (the standard Grade 2 content for each topic in her
// finals scope). When the teacher's Coursebook pages arrive, adjust a generator to match their wording.
import { K_MATH } from './kahoot.js';
import { S, save, h, sfx, say, pip, wait, giveCoins, confetti, setQ, REPLAY } from './core.js';
import { T, ISLES, overview, isleGrow } from './town3d.js';
import { person } from './folk.js';
import { askChoice } from './widgets.js';
import { shuffle, numWord } from './mathgen.js';
import * as HOME from './home.js';
import * as RW from './railway.js';
import { menu, playRound } from './shell.js';
import { talk, talkEnd } from './story.js';

export const NEED = 2;
// ---------------------------------------------------------------- question makers: each returns [question, choices, answer]
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), P3 = arr => arr[Math.floor(Math.random() * arr.length)];
// three number choices: the answer and two near misses (never below 0)
const nums = (ans, near = [1, 2, 5, 10]) => { const o = new Set([ans]); for (const d of shuffle(near.flatMap(d => [d, -d]))) { if (o.size >= 3) break; if (ans + d >= 0) o.add(ans + d); } return [...o].map(String); };
const THINGS = [['🥚', 'eggs', 'nests'], ['🍎', 'apples', 'bags'], ['🐟', 'fish', 'tanks'], ['🌸', 'flowers', 'pots'], ['🍪', 'cookies', 'plates'], ['✏️', 'pencils', 'boxes']];
const KIDS = ['Mia', 'Tom', 'Ana', 'Leo', 'Kay', 'Sam'];
const tables = () => { const n = P3([2, 5, 10]), k = R(1, 10), p = n * k; switch (R(0, 3)) {
  case 0: return [`${n} × ${k} = ___`, nums(p, [n, 1, 10]), String(p), `t:${n}x${k}`];
  case 1: return [`${k} × ${n} = ___`, nums(p, [n, 2, 10]), String(p), `t:${n}x${k}`];
  case 2: return [`${p} ÷ ${n} = ___`, nums(k, [1, 2]), String(k), `t:${p}/${n}`];
  default: return [`${n} × ___ = ${p}`, nums(k, [1, 2]), String(k), `t:${p}/${n}`]; } };
const groups = () => { const [e, thing, box] = P3(THINGS), g = R(2, 6), each = P3([2, 5, 10]); if (g === 2 && each === 2) return groups();   // 2 + 2 = 2 × 2: two right answers
  switch (R(0, 2)) {
  case 0: return [`${e} There are ${g} ${box} with ${each} ${thing} in each. How many ${thing}?`, nums(g * each, [each, 1, 2]), String(g * each), `g0:${g}x${each}`];
  case 1: { const add = Array(g).fill(each).join(' + '); return [`${add} is the same as ___`, shuffle([`${g} × ${each}`, `${g} + ${each}`, g === each ? `${g} × ${each + 1}` : `${each} × ${each}`]), `${g} × ${each}`, `g1:${g}x${each}`]; }
  default: return [`${e} ${g} groups of ${each} ${thing}. Which number sentence matches?`, [`${g} × ${each} = ${g * each}`, `${g} + ${each} = ${g + each}`, `${g * each} ÷ ${g} = ${each + 1}`], `${g} × ${each} = ${g * each}`, `g2:${g}x${each}`]; } };
const share = () => { const d = P3([2, 5, 10]), each = R(1, 10), tot = d * each, [e, thing] = P3(THINGS); switch (R(0, 2)) {
  case 0: return [`${e} Share ${tot} ${thing} equally among ${d} friends. How many does each friend get?`, nums(each, [1, 2, 5]), String(each), `s:${tot}/${d}`];
  case 1: return [`${tot} ÷ ${d} = ___`, nums(each, [1, 2]), String(each), `s:${tot}/${d}`];
  default: return [`${e} Put ${tot} ${thing} into groups of ${d}. How many groups?`, nums(each, [1, 2, 3]), String(each), `s:${tot}/${d}`]; } };
const CONT = [['🥄', 'a spoon', 1, 'mL'], ['☕', 'a cup', 2, 'mL'], ['🧃', 'a juice box', 2, 'mL'], ['🍶', 'a jug', 4, ''], ['🪣', 'a bucket', 5, 'L'], ['🛁', 'a bathtub', 6, 'L'], ['🏊', 'a swimming pool', 7, 'L']];
const water = () => { if (R(0, 3) === 3) { const c = P3(CONT.filter(c => c[3])); return [`${c[0]} How much water does ${c[1]} hold? We measure it in ___.`, ['litres (L)', 'millilitres (mL)'], c[3] === 'L' ? 'litres (L)' : 'millilitres (mL)', `wu:${c[1]}`]; }
  const [a, b] = shuffle(CONT.slice()).slice(0, 2); if (a[2] === b[2]) return water(); const more = R(0, 1) === 0, ans = (more ? a[2] > b[2] : a[2] < b[2]) ? a : b;
  return [`Which holds ${more ? 'more' : 'less'} water: ${a[1]} or ${b[1]}?`, [`${a[0]} ${a[1]}`, `${b[0]} ${b[1]}`], `${ans[0]} ${ans[1]}`]; };
const story = () => { const [e, thing, box] = P3(THINGS), who = P3(KIDS), d = P3([2, 5, 10]), k = R(2, 9); switch (R(0, 2)) {
  case 0: return [`${e} ${who} has ${k} ${box}. Each has ${d} ${thing}. How many ${thing} in all?`, nums(k * d, [d, 1, 10]), String(k * d), `p0:${k}x${d}`];
  case 1: return [`${e} ${who} shares ${k * d} ${thing} equally into ${d} ${box}. How many in each?`, nums(k, [1, 2]), String(k), `p1:${k}x${d}`];
  default: return [`${e} ${who} has ${k * d} ${thing} and puts ${d} in each of the ${box}. Which number sentence finds how many ${box}?`, [`${k * d} ÷ ${d}`, `${k * d} × ${d}`, `${k * d} + ${d}`], `${k * d} ÷ ${d}`, `p2:${k}x${d}`]; } };
const words = () => { const n = R(11, 99); if (R(0, 1)) { const o = new Set([n]); for (const x of [(n % 10) * 10 + Math.floor(n / 10), n + 10 > 99 ? n - 10 : n + 10, n + 1 > 99 ? n - 1 : n + 1, n - 2]) if (o.size < 3 && x >= 11 && x <= 99) o.add(x);
  return [`Which number is “${numWord(n)}”?`, shuffle([...o]).map(String), String(n), `w0:${n}`]; }
  const t = Math.floor(n / 10), o = n % 10, alt = o && t !== o ? numWord(o * 10 + t) : numWord(n + 1); const ch = new Set([numWord(n), alt]); for (const x of [n === 99 ? 98 : n + 1, n + 10 > 99 ? n - 10 : n + 10]) if (ch.size < 3) ch.add(numWord(x)); return [`How do we write ${n} in words?`, shuffle([...ch]), numWord(n), `w1:${n}`]; };
export const PLACES = [
  { id: 'clock', name: 'Clock Tower', pic: '🕰', who: 'Mr. Tick', shirt: 0x7A5BA6, hat: 'cap', color: 0x7A5BA6, blurb: 'Times tables of 2, 5 and 10', gen: tables, gift: 'globe',
    hint: 'The 2s go up by 2. The 5s end in 5 or 0. The 10s end in 0!', hello: ['Tick tock! 5, 10, 15, 20…', 'Ten tens make one hundred!', '2, 4, 6, 8: who do we appreciate?'] },
  { id: 'eggs', name: 'Egg Farm', pic: '🥚', who: 'Hen Hattie', shirt: 0xFFC94A, hat: 'straw', color: 0xE9B44C, blurb: 'Multiplication: equal groups', gen: groups, gift: 'teddy',
    hint: 'Equal groups: 3 nests of 5 eggs is 5 + 5 + 5, or 3 × 5.', hello: ['3 nests, 5 eggs in each: 15 eggs!', 'Equal groups make multiplying easy.', 'Cluck! Count my eggs by fives.'] },
  { id: 'picnic', name: 'Picnic Park', pic: '🧺', who: 'Penny', shirt: 0xF49AA4, hat: 'bow', color: 0xEF5B4C, blurb: 'Division: sharing equally', gen: share, gift: 'pouf',
    hint: 'Sharing equally means everyone gets the same: 10 shared by 2 is 5 each.', hello: ['Everyone gets the same share!', '12 grapes for 2 friends: 6 each.', 'Division is fair sharing.'] },
  { id: 'well', name: 'Water Works', pic: '🪣', who: 'Wade', shirt: 0x4FB3D9, hat: 'cap', color: 0x2F6E8E, blurb: 'Capacity: which holds more?', gen: water, gift: 'aquarium',
    hint: 'A bucket holds more than a cup. Big things are measured in litres, small things in millilitres.', hello: ['A bathtub holds lots of litres!', 'A spoon holds just a few millilitres.', 'Which holds more: a jug or a cup?'] },
  { id: 'post', name: 'Number Post Office', pic: '📮', who: 'Postie Pat', shirt: 0xEF5B4C, hat: 'cap', color: 0xC2513F, blurb: 'Word problems: × or ÷?', gen: story, gift: 'desk',
    hint: 'Read it twice. Groups of the same size: multiply. Sharing equally: divide.', hello: ['Read the problem twice!', 'Groups? Multiply. Sharing? Divide.', 'Write the answer with its word: 20 pencils!'] },
  { id: 'signs', name: 'Sign Painter', pic: '🖌', who: 'Nora', shirt: 0x5DBA6B, hat: 'bun', color: 0x5DBA6B, blurb: 'Number words', gen: words, gift: 'bookshelf',
    hint: 'Forty-five is 45: forty is 4 tens, five is 5 ones. Mind the hyphen!', hello: ['Forty-five: 4 tens and 5 ones.', 'Seventy-two has a hyphen in the middle!', 'I paint numbers in words.'] },
];
// Jan 1 2027: the teachers' Kahoot maths questions (80 in scope; ÷4, ÷7 and remainders left out), about half of each round
const KTOPIC = { clock: 'tables', eggs: 'groups', picnic: 'share', well: 'cap', post: 'story' };
for (const P of PLACES) { const pool = K_MATH.filter(k => k.t === KTOPIC[P.id] && !k.out); if (!pool.length) continue; const own = P.gen;
  P.gen = () => Math.random() < 0.5 ? own() : (k => [k.q, k.o.slice(), k.a, 'k:' + k.n])(pool[Math.floor(Math.random() * pool.length)]); }
// round the square (island-local, around SQ): 0° = east, where Line 3 comes in, is kept free for the path to the platform
const SQ = [-6, -5], SLOTS = [80, 135, 185, 235, 285, 335], RING = 7.2;
const LAND = { x: -7, z: -7, R: 17.5, seed: 5.9 };         // the island grows to the standard size, away from the main island
const st = () => (S.nu = S.nu || { h: {}, pend: [] });
export const placeRounds = id => Math.min(NEED, st().h[id] || 0);
export const placesDone = () => PLACES.filter(P => placeRounds(P.id) >= NEED).length;
export const lineOpen = () => !!st().open;
export const placesLine = () => `${placesDone()}/${PLACES.length}`;
const V = (x, y, z) => new T.THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the square and the places
let built = false; const O = {};   // per place: { P, g, plot, walls, done, who, label, x, z, a }
function buildIsle() {
  if (built) return; built = true; const I = ISLES.number; isleGrow('number', LAND.x, LAND.z, LAND.R, LAND.seed, false);
  const g = I.group, b = T.builder(g);
  b.cyl(4.4, 4.4, 0.08, 0xE8DCC4, SQ[0], 0.04, SQ[1], { seg: 24, line: 0.02 });
  // a path from the square east to the Line 3 platform, and a pond with lily pads in the middle
  // (the path to the railway station comes with the station: railway.js)
  b.cyl(1.4, 1.4, 0.1, 0x4FB3D9, SQ[0], 0.07, SQ[1], { seg: 20, line: 0.02 }); [[0.5, 0.3], [-0.6, -0.2], [0.1, -0.7]].forEach(([x, z]) => b.cyl(0.22, 0.22, 0.04, 0x5DBA6B, SQ[0] + x, 0.13, SQ[1] + z, { seg: 10, line: 0 }));
  const sg = T.isleSign('NUMBER ISLE', 2.6, 0.55); sg.position.set(SQ[0], 2.0, SQ[1] + 3.75); g.add(sg); b.box(0.14, 2.2, 0.14, 0x8A5A3B, SQ[0], 1.1, SQ[1] + 3.7, { line: 0.02 });   // the sign stands at the edge of the square: the island landmark (landmarks.js) fills the middle
  for (const [x, z, k] of [[-20, -10, 0.2], [-19, 2, 0.7], [-10, 8, 0.2], [-14, -18, 0.7], [-2, -19, 0.2], [3, 7, 0.7]]) { T.tree(b, x, z, k); T.walkObs.push({ key: 'number', x, z, r: 0.8 }); }   // Walk mode (riding the Pebble Loop) can't go through trees
  PLACES.forEach((P, i) => {
    const a = SLOTS[i % SLOTS.length] * Math.PI / 180, x = SQ[0] + Math.cos(a) * RING, z = SQ[1] + Math.sin(a) * RING;
    const hg = new T.THREE.Group(); hg.position.set(x, 0, z); hg.rotation.y = Math.atan2(-(x - SQ[0]), -(z - SQ[1])); g.add(hg);   // the door (+z) faces the square
    const o = O[P.id] = { P, g: hg, a, x, z };
    T.walkObs.push({ key: 'number', x, z, r: 2.2 });   // Walk mode walks round the places, not through them
    o.plot = new T.THREE.Group(); hg.add(o.plot); plot(T.builder(o.plot), P, o.plot);
    o.walls = new T.THREE.Group(); hg.add(o.walls); walls(T.builder(o.walls), P);
    o.done = new T.THREE.Group(); hg.add(o.done); finish(T.builder(o.done), P, o.done);
    T.isleTap(hg, [3.0, 3.4, 3.0], [0, 1.5, 0], () => tapPlace(P.id));
    o.label = T.makeLabel('', 'gs-label', () => tapPlace(P.id));
  });
  buildLine(); T.ticks.push(tick);
  if (I.label) I.label.innerHTML = I.name;   // open to build now: no padlock (its old bridge stays broken; Line 4 is the way in)
}
function plot(b, P, grp) {
  b.box(2.8, 0.06, 2.6, 0xB5916B, 0, 0.03, 0, { line: 0 });
  for (const [x, z] of [[-1.4, -1.3], [1.4, -1.3], [-1.4, 1.3], [1.4, 1.3]]) b.box(0.1, 0.5, 0.1, 0xFFFDF4, x, 0.25, z, { line: 0.02 });
  b.box(0.1, 1.1, 0.1, 0x8A5A3B, 0, 0.55, 1.4, { line: 0.02 }); const s = T.isleSign(P.name, 1.7, 0.38); s.position.set(0, 1.0, 1.46); grp.add(s);
}
function walls(b, P) {
  b.box(2.4, 1.2, 2.2, 0xFFF4D6, 0, 0.6, 0);
  for (const [x, z] of [[-1.35, -1.25], [1.35, -1.25], [-1.35, 1.25], [1.35, 1.25]]) b.box(0.08, 2.0, 0.08, 0xC98B4F, x, 1.0, z, { line: 0.02 });
  b.box(2.8, 0.08, 0.3, 0xC98B4F, 0, 1.4, 1.3, { line: 0.02 }); b.box(0.5, 0.3, 0.4, P.color, 0.7, 0.15, 1.6);
}
// a finished place: a little house in the place's colour, with its name sign
function finish(b, P, grp) {
  b.box(2.4, 1.8, 2.2, 0xFFF4D6, 0, 0.9, 0); b.cone(1.95, 1.0, P.color, 0, 2.3, 0, { seg: 4, ry: Math.PI / 4 });
  b.box(0.6, 0.95, 0.06, 0x8A5A3B, 0, 0.48, 1.12); b.ball(0.05, 0xFFC94A, 0.18, 0.5, 1.16, { line: 0 });
  const s = T.isleSign(P.name, 1.9, 0.38); s.position.set(0, 1.6, 1.18); grp.add(s);
  b.cyl(0.05, 0.05, 0.7, 0x55595F, 0, 3.1, 0, { line: 0 }); b.ball(0.28, P.color, 0, 3.55, 0, { line: 0.02 });   // a little ball on a pole: the place's colour
}
const stageOf = id => Math.max(0, placeRounds(id) - (st().pend.includes(id) ? 1 : 0));
function showStage(id) { const o = O[id], s = stageOf(id); o.plot.visible = s === 0; o.walls.visible = s === 1; o.done.visible = s >= 2; if (s >= NEED) moveIn(id); }
function moveIn(id) {
  const o = O[id]; if (o.who) return; const P = o.P, F = person(P.shirt, P.hat, PLACES.indexOf(P) * 17 + 3, 0.95), g = F.g;
  const d = RING - 2.1; g.position.set(SQ[0] + Math.cos(o.a) * d, 0, SQ[1] + Math.sin(o.a) * d); g.rotation.y = Math.atan2(-(g.position.x - SQ[0]), -(g.position.z - SQ[1])) + Math.PI;
  ISLES.number.group.add(g); o.who = Object.assign(F, { li: -1, bubble: null, bubbleT: 0, phase: Math.random() * 6 });
  o.who.name = T.makeLabel(P.who, 'speech-label', () => talkTo(id)); T.isleTap(g, [1.4, 2.4, 1.4], [0, 1.1, 0], () => talkTo(id));
}
function talkTo(id) {
  const o = O[id], f = o.who; if (!f) return; f.li = (f.li + 1) % o.P.hello.length; const t = o.P.hello[f.li];
  if (f.bubble) f.bubble.remove(); f.bubble = T.makeLabel(t, 'speech-label', () => {}); f.bubbleT = 5; say(t); sfx('pop');
}
const labelText = o => { const n = placeRounds(o.P.id); return n >= NEED ? `${o.P.pic} ${o.P.who}` : `${o.P.pic} ${o.P.name} · ${n}/${NEED}`; };

// ---------------------------------------------------------------- the railway: this island's leg of the Pebble Loop
const L4_N = PLACES.length, PLAT = [9.4, 2.6];   // the Number Isle platform (island-local, the side facing the main island)
let LN = null;
// the track: this island's leg of the Pebble Loop (railway.js), one stretch per finished place; the loop's one train runs on it
function buildLine() { LN = RW.leg('DE', L4_N); }
export function showLine(k) { if (!LN) return; RW.show('DE', L4_N, k); }
async function layStretch(i) {
  if (!LN || !LN.parts[i] || LN.parts[i].visible) return; const mid = RW.midOf('DE', L4_N, i);
  await T.fly(mid.clone().add(V(-6, 13, 18)), mid.clone(), 1400); await RW.lay('DE', L4_N, i, wait, sfx);
}

let TMP = null;
function tick(t, dt) {
  TMP = TMP || V(0, 0, 0);
  const I = ISLES.number, cam = T.camera, near = I.group.visible && cam && cam.position.distanceTo(I.group.localToWorld(V(SQ[0], 0, SQ[1]))) < 52;
  for (const id in O) {
    const o = O[id];
    if (o.who && o.who.g.visible !== near) o.who.g.visible = near;
    if (!near) { o.label.style.display = 'none'; if (o.who) { o.who.name.style.display = 'none'; if (o.who.bubble) { o.who.bubble.remove(); o.who.bubble = null; } } continue; }
    if (!o.who) { const tx = labelText(o); if (o.lt !== tx) { o.label.innerHTML = tx; o.lt = tx; o.label.classList.toggle('done', !tx.includes(' · ')); } T.placeLabel(o.label, I.group.localToWorld(TMP.set(o.x, id === 'clock' ? 5.4 : 3.6, o.z))); }
    else {
      o.label.style.display = 'none'; const f = o.who, w = f.g.getWorldPosition(TMP); w.y += 2.1; f.g.position.y = Math.abs(Math.sin(t * 1.6 + f.phase)) * 0.03;
      if (f.bubble) { f.bubbleT -= dt; if (f.bubbleT <= 0) { f.bubble.remove(); f.bubble = null; } else { w.y += 0.3; T.placeLabel(f.bubble, w); w.y -= 0.3; } }
      f.name.style.display = f.bubble ? 'none' : ''; if (!f.bubble) T.placeLabel(f.name, w);
    }
  }
}
function tapPlace(id) { sfx('pop'); if (placeRounds(id) >= NEED) { talkTo(id); return; } window.dispatchEvent(new CustomEvent('ustreet', { detail: id })); }

// ---------------------------------------------------------------- on load
export function sync() {
  buildIsle(); PLACES.forEach(P => showStage(P.id));
  showLine(placesDone() - st().pend.filter(id => placeRounds(id) >= NEED).length);   // a stretch still waiting for its scene is laid then
  if (lineOpen() && !HOME.hasKey('clock')) HOME.awardKey('clock');
}

// ---------------------------------------------------------------- practice (the 'ustreet' screen)
let cur = null, roundId = null;
const presentQ = (P, it) => (window.__TEST && (window.__ans = it[2]), { prompt: it[0].replace('___', '<span class="wb-gap">?</span>'), speech: it[0].replace('___', 'blank'), options: shuffle(it[1].slice()), answer: it[2], id: `nu:${P.id}:${it[3] || it[0]}`, coins: 2, hint: P.hint });
export const AREA = {
  id: 'ustreet', title: 'Number Isle',
  bg: 'linear-gradient(#EEE6FA 0 58%, #CFE3B5 58% 60%, #E8DCC4 60%)',
  enter(ui) { if (cur) { const id = cur; cur = null; return round(ui, PLACES.find(P => P.id === id)); } isleMenu(ui); },
};
export function openPlace(id) { cur = id; }
function isleMenu(ui) {
  menu(ui, '➗ Pick a place to build', PLACES.map(P => {
    const n = placeRounds(P.id);
    return { name: P.name, desc: P.blurb, pic: P.pic, count: [n, NEED, 'good rounds'], countText: n >= NEED ? '✓ Built' : '🔨 ' + '●'.repeat(n) + '○'.repeat(NEED - n), go: () => round(ui, P) };
  }));
  pip('Pick a place to build with math!');
}
function round(ui, P) {
  // eight fresh questions, no two the same
  roundId = P.id; const seen = new Set(), items = []; for (let k = 0; k < 60 && items.length < 8; k++) { const it = P.gen(); if (!seen.has(it[0] + it[2])) { seen.add(it[0] + it[2]); items.push(it); } }
  playRound(ui, { n: items.length, again: () => round(ui, P), ask: async (i, host) => {
    if (i === 0) await pip(`${P.who}: ${P.hint}`, { hold: 4600 });
    const it = items[i]; setQ('nus', { id: P.id, it }, `${P.name}: ${it[0].replace('___', '__')}`); return askChoice(host, presentQ(P, it));
  } });
}
REPLAY.nus = (host, d) => askChoice(host, presentQ(PLACES.find(P => P.id === d.id), d.it));
// a finished round (shell.js playRound): a good one counts for that place
export function roundDone(area, stars) {
  if (area !== 'ustreet' || roundId == null || stars < 2) return; const s = st(), n = s.h[roundId] || 0; if (n >= NEED) return;
  s.h[roundId] = n + 1; if (!s.pend.includes(roundId)) s.pend.push(roundId);
  if (n + 1 >= NEED) { giveCoins(5); const P = PLACES.find(x => x.id === roundId); if (P && P.gift) HOME.giveGift(P.gift); }   // given now, so closing during the scene loses nothing
  save();
}

// ---------------------------------------------------------------- back in town: the place goes up, its keeper moves in, Line 3 grows
export async function showPending(hooks) {
  if (ISLES.number.hidden) return false;   // the outer islands appear once Word Island is reached
  const s = st(), canOpen = !s.open && placesDone() >= L4_N; if (!s.pend.length && !canOpen) return false; buildIsle(); hooks.hud(false);
  const I = ISLES.number;
  while (s.pend.length) {
    const id = s.pend.shift(); save(); const o = O[id]; if (!o) continue;
    const at = I.group.localToWorld(V(o.x, 1.2, o.z)), out = I.group.localToWorld(V(SQ[0] + (o.x - SQ[0]) * 2.4, 9, SQ[1] + (o.z - SQ[1]) * 2.4));
    await T.fly(out, at, 1500); sfx('hammer'); await wait(300); sfx('build');
    const was = { p: o.plot.visible, w: o.walls.visible }; showStage(id); T.sparkles(at.x, at.y + 1, at.z, 26);
    if (placeRounds(id) >= NEED && (was.p || was.w)) {
      sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 70); await wait(500); talkTo(id);
      await pip(`${o.P.who} moved in! Thank you, ${S.name}! 🎁 A present for your house: look in your Furniture bag.`, { mood: 'happy', hold: 4200 });
      const done = placesDone(); await layStretch(done - 1);
      await pip(done < L4_N ? `The railway to Number Isle grows! ${done}/${L4_N} 🚂` : 'The railway to Number Isle is finished! 🚂', { mood: 'happy', hold: 3200 });
    } else await pip(`${o.P.name}: 🧱 walls up! One more ★★ round to finish.`, { mood: 'happy', hold: 3400 });
    await wait(400);
  }
  if (!s.open && placesDone() >= L4_N) {
    s.open = 1; HOME.awardKey('clock'); save(); showLine(L4_N); giveCoins(20);
    RW.refresh(); const e = RW.stationPoint('D'); await T.fly(e.clone().add(V(10, 10, 16)), e.clone(), 1600); sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 90);
    await talk('mayor', S.ni && S.ni.open ? 'The train runs on to Number Isle! Now every island in Pebble Town has a railway station.' : 'The track to Number Isle is ready! The train can come once the Nature Isle line is finished too.');
    await talk('mayor', 'Here is the Number Isle key! It opens the Clock room in your Lighthouse. And 20 coins!');
    await talk('pip', 'That makes four keys! The Lamp room at the top of your Lighthouse is open now.'); talkEnd();
  }
  await overview(1200); hooks.hud(true);
  return true;
}
// test tools
export function devPlace() { const s = st(); const P = PLACES.find(p => (s.h[p.id] || 0) < NEED); if (!P) return; s.h[P.id] = (s.h[P.id] || 0) + 1; if (!s.pend.includes(P.id)) s.pend.push(P.id); save(); }
export function devAllPlaces() { const s = st(); PLACES.forEach(P => { s.h[P.id] = NEED; }); s.pend = []; save(); }
