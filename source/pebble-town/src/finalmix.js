// FINALS MIX — one pool of questions from the whole finals scope, used by the Lamp room practice test and the
// daily ticket booth. Every question is { kind, data, label, sub } and is played through the same REPLAY player
// the islands use, so a wrong answer lands in the Oops Book and every answer moves its review card.
//   sub: 'en' (English: Word Island + Grammar Isle), 'sci' (Nature Isle), 'ma' (Number Isle)
import { S, REPLAY, setQ } from './core.js';
import { FINAL_SPELL, FINAL_VOCAB } from './finals.js';
import { LESSONS, soundItem } from './lessons.js';
import { PLURAL } from './wordbridge.js';
import { GHOMES, WEAK } from './gramdata.js';
import { PLACES as NPLACES } from './natureisle.js';
import { PLACES as UPLACES } from './numberisle.js';
import { shuffle } from './mathgen.js';
import { askChoice } from './widgets.js';
import { K_STORY, K_PHONICS } from './kahoot.js';

const any = a => a[Math.floor(Math.random() * a.length)];
const lab = t => t.replace('___', '__');

// ---------------------------------------------------------------- one question of each kind
export function spellQ() { const s = any(FINAL_SPELL); return { kind: 'wb', data: { task: 'spell', item: { w: s.w, pic: s.pic, ctx: s.ctx } }, label: `Spell: ${s.w}`, sub: 'en', ans: s.w, spell: true }; }
// wrong options that would also make a good sentence ("Do you have a good place?") are left out
const ALSO_FITS = { idea: ['place'] };
export function vocabQ() {
  const v = any(FINAL_VOCAB), pool = FINAL_VOCAB.filter(x => x.L === v.L && !(ALSO_FITS[v.w] || []).includes(x.w)).map(x => x.w);
  return { kind: 'wb', data: { task: 'sent', item: { type: 'fill', t: v.t, ans: v.w, pool } }, label: lab(v.t), sub: 'en', ans: v.w };
}
// the weekly sound (ai/ay, ee/ea…) from a kit lesson, or s / es from Lesson 11
export function soundQ() {
  const kit = Object.keys(LESSONS).map(Number), L = any(kit), sp = any(LESSONS[L].spell), it = soundItem(LESSONS[L], sp);
  if (it && Math.random() < 0.6) return { kind: 'wb', data: { task: 'sound', item: it }, label: `Which sound? ${it.word}`, sub: 'en', ans: it.ans };
  const p = any(PLURAL); return { kind: 'wb', data: { task: 'plural', item: p }, label: `One ${p.w}, two…`, sub: 'en', ans: p.es ? 'es' : 's' };
}
export function grammarQ(L) {
  const G = L ? GHOMES.find(g => g.L === L) : any(GHOMES), it = any(G.items);
  return { kind: 'gst', data: { L: G.L, it }, label: `${G.home}: ${lab(it[0])}`, sub: 'en', ans: it[2], src: 'g' + G.L };
}
export function natureQ(id) {
  const P = id ? NPLACES.find(p => p.id === id) : any(NPLACES), it = any(P.items);
  return { kind: 'nis', data: { id: P.id, it }, label: `${P.name}: ${lab(it[0])}`, sub: 'sci', ans: it[2], src: 'n' + P.id };
}
export function numberQ(id) {
  const P = id ? UPLACES.find(p => p.id === id) : any(UPLACES), it = P.gen();
  return { kind: 'nus', data: { id: P.id, it }, label: `${P.name}: ${lab(it[0])}`, sub: 'ma', ans: it[2], src: 'u' + P.id };
}
// her weak spots from the marked sheets: possessives (yours / mine / his), plurals after "there are", "than"
const THERE_ARE = GHOMES.find(g => g.L === 8).items.filter(it => ['There are', 'are', 'shops', 'hospitals', 'There are two cats.'].includes(it[2]));
const THAN = GHOMES.find(g => g.L === 11).items;
export function weakQs() {
  const g = (L, it) => ({ kind: 'gst', data: { L, it }, label: `Weak spot: ${lab(it[0])}`, sub: 'en', ans: it[2] });
  return [g(9, any(WEAK)), g(8, any(THERE_ARE)), g(11, any(THAN))];
}

// the teachers' Kahoot questions that have no island home: the class stories and the word meanings (Jan 1 2027)
REPLAY.kq = (host, d) => askChoice(host, { prompt: d.q, options: shuffle(d.o.slice()), answer: d.a, id: d.id, long: d.o.some(o => o.length > 14), hint: d.hint });
export const storyQ = k => ({ kind: 'kq', data: { q: `📖 “${k.s}” ${k.q}`, o: k.o, a: k.a, id: 'kc:' + k.n, hint: 'Think about the story.' }, label: `${k.s}: ${k.q}`, sub: 'en', ans: k.a });
export const meaningQ = k => ({ kind: 'kq', data: { q: `Which word means: <b>${k.d}</b>?`, o: k.o, a: k.a, id: 'km:' + k.n, hint: 'Say each word. Which one fits?' }, label: `Meaning: ${k.a}`, sub: 'en', ans: k.a });
// a villager's pop-up question (story.js): one question from the finals scope, about two English to one Math to one Science
let lastV = '';
export function villagerQ() {
  for (let k = 0; k < 8; k++) { const r = Math.random(), q = r < 0.12 ? spellQ() : r < 0.22 ? vocabQ() : r < 0.28 ? meaningQ(any(K_PHONICS)) : r < 0.36 ? storyQ(any(K_STORY)) : r < 0.58 ? grammarQ() : r < 0.8 ? numberQ() : natureQ();
    if (sameKey(q) !== lastV) { lastV = sameKey(q); return q; } }
  return grammarQ();
}

// ---------------------------------------------------------------- playing one question
// Sets what the question is (so a wrong answer is saved), then plays it with the island's own player.
export function askQ(host, q) {
  setQ(q.kind, q.data, q.label);
  if (window.__TEST) { window.__ans = q.spell ? null : String(q.ans); if (q.spell) window.__solve = () => solveSpell(q.ans); }
  return REPLAY[q.kind](host, q.data);
}
// test only: tap the letter tiles in order
function solveSpell(w) {
  for (const c of w) { const t = [...document.querySelectorAll('.wb-tiles .tile')].find(x => x.textContent === c && !x.classList.contains('used')); if (t) t.click(); }
  window.__solve = null;
}
// a review card made by any activity can join a ticket, as long as it can still be played
export const cardQ = c => REPLAY[c.kind] ? { kind: c.kind, data: c.data, label: c.label, sub: 'en', card: c.id } : null;

// ---------------------------------------------------------------- the Lamp room practice test
// Like the real test: English first (the Wednesday paper), then Math and Science (Thursday).
export const TEST_PARTS = [['en', 'English', 12], ['ma', 'Math', 4], ['sci', 'Science', 4]];
export function practiceTest() {
  const en = shuffle([spellQ(), spellQ(), spellQ(), spellQ(), vocabQ(), vocabQ(), soundQ(), ...weakQs(), grammarQ(), grammarQ()]);
  const ma = UPLACES.slice().sort(() => Math.random() - 0.5).slice(0, 4).map(P => numberQ(P.id));
  const sci = NPLACES.slice().sort(() => Math.random() - 0.5).slice(0, 4).map(P => natureQ(P.id));
  return dedupe([...en, ...ma, ...sci]);
}
// no two identical questions in one set (a repeat is swapped for a fresh one of the same subject)
// two questions are the same when they ask the same item, whatever place they are labelled with
export const sameKey = q => q.card ? 'card:' + q.card : q.kind + JSON.stringify(q.data.it || q.data.item || q.data);
function dedupe(list) {
  const seen = new Set(), maker = { en: () => grammarQ(), ma: () => numberQ(), sci: () => natureQ() };
  return list.map(q => { let k = 0; while (seen.has(sameKey(q)) && k++ < 30) q = q.spell ? spellQ() : maker[q.sub](); seen.add(sameKey(q)); return q; });
}

// ---------------------------------------------------------------- the daily ticket
// Ten quick questions: review cards that are due, then her weak spots, then the places she has practised least.
const tries = pre => Object.entries(S.items || {}).reduce((n, [id, r]) => id.startsWith(pre) ? n + r.c + r.w : n, 0);
export function ticketSet(due = []) {
  const out = []; const add = q => { if (q && out.length < 10 && !out.some(x => sameKey(x) === sameKey(q) || (q.card == null && x.card == null && x.label === q.label))) out.push(q); };
  due.slice(0, 4).map(cardQ).forEach(add);
  weakQs().forEach(add);
  const least = shuffle([
    ...GHOMES.map(G => ({ n: tries(`gs${G.L}:`), q: () => grammarQ(G.L) })),
    ...NPLACES.map(P => ({ n: tries(`ni:${P.id}:`), q: () => natureQ(P.id) })),
    ...UPLACES.map(P => ({ n: tries(`nu:${P.id}:`), q: () => numberQ(P.id) })),
    { n: tries('wb:spell:'), q: spellQ }, { n: tries('wb:fill:'), q: vocabQ },
  ]).sort((a, b) => a.n - b.n);
  for (let i = 0; out.length < 10 && i < 40; i++) add(least[i % least.length].q());
  return shuffle(out);
}
// a calendar day in her time, so the ticket renews each morning
export const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
