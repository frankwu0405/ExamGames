// LIBRARY — VOCAB words (Lessons 8–15; midterm 4–7 on its shelf), tested for MEANING only: pictures and sentences, never spelling.
import { setShelf, S, h, sfx, pip, mark, setQ, REPLAY, giveCoins, burst, shake, cheer, wait, choose, pic } from '../core.js';
import { VOCAB, SENTENCES } from '../data.js';
import { menu, playRound } from '../shell.js';
import { shuffle, pick } from '../mathgen.js';
import { askChoice } from '../widgets.js';
import { quick, vkey } from '../questions.js';
import { FINAL_VOCAB, PICTURE_VOCAB, FINAL_LESSONS } from '../finals.js';
const cap1 = t => t.charAt(0).toUpperCase() + t.slice(1);
import { TASK } from '../wordbridge.js';
import { setQ as setQ2 } from '../core.js';

const id = v => 'lib:' + v.w;
const known = list => list.filter(v => (S.items[id(v)] || { box: 0 }).box >= 1).length / list.length;

export default {
  id: 'library', title: 'Library — Vocab Words',
  bg: 'linear-gradient(#E8E0F5 0 60%, #B98A5E 60% 62%, #D7AE7F 62%)',
  enter(ui) { finalsMenu(ui); },
};
// ---------- this term (Lessons 10–13): meanings, the weekly sentences, and putting sentences in order
const fid = v => 'flib:' + v.w;
// Dec 29 (Frank): one card per lesson, its own progress. A word is learned when she picked it in its weekly sentence
// and built that sentence, both right first time. (New card names, so no midterm stars show on them.)
const vbox = k => (S.items[k] || { box: 0 }).box;
const sentOf = v => cap1(v.t.replace('___', v.w));
const picked = v => vbox('ffill:' + v.w) >= 1, built = v => vbox('wb:build:' + sentOf(v)) >= 1;
const vocabOf = L => FINAL_VOCAB.filter(v => v.L === L);
function lessonCard(ui, L) {
  const ws = vocabOf(L), p = ws.filter(picked).length, b = ws.filter(v => picked(v) && built(v)).length, all = b === ws.length;
  return { name: 'Lesson ' + L, desc: ws.map(v => v.w).join(', '), count: [all ? ws.length : p < ws.length ? p : b, ws.length],
    countText: all ? `All ${ws.length} words ✓` : p < ws.length ? `Step 1 Pick: ${p}/${ws.length}` : `Step 2 Build: ${b}/${ws.length}`, level: all ? 'Master' : '', go: () => lessonRound(ui, L) };
}
function finalsMenu(ui) {
  setShelf(false);
  menu(ui, 'Vocabulary words and weekly sentences', [
    ...FINAL_LESSONS.filter(L => vocabOf(L).length).map(L => lessonCard(ui, L)),
    { name: 'Midterm shelf', desc: 'Lessons 4–7', pic: '📦', color: '#E9E4D6', noTrack: true, go: () => { setShelf(true); OLD.enter(ui); } },
  ]);
  pip('One lesson at a time!');
}
// a lesson round: a picture (where the word has one), every word in its sentence, then three sentences to build
function lessonRound(ui, L) {
  const ws = shuffle(vocabOf(L)), steps = [];
  ws.filter(v => v.e).slice(0, 2).forEach(it => steps.push({ kind: 'pic', it }));
  ws.forEach(it => steps.push({ kind: 'fill', it }));
  const toBuild = [...ws.filter(v => !built(v)), ...ws.filter(built)].slice(0, 3);
  toBuild.forEach(it => steps.push({ kind: 'build', it: { t: sentOf(it), L } }));
  playRound(ui, { n: steps.length, again: () => lessonRound(ui, L), ask: (i, host) => fAsk(host, steps[i].kind, steps[i].it) });
}
REPLAY.flib = (host, d) => fAsk(host, d.kind, d.it);
function fAsk(host, kind, it) {
  if (kind === 'build') { setQ2('flib', { kind, it }, `Put the words in order: ${it.t}`); return TASK.sent(host, { t: it.t }); }
  const pool = kind === 'pic' ? PICTURE_VOCAB : FINAL_VOCAB, same = pool.filter(x => x.w !== it.w && x.L === it.L && (kind !== 'pic' || x.e)), others = shuffle(same.length >= 2 ? same : pool.filter(x => x.w !== it.w)).slice(0, 2);
  setQ2('flib', { kind, it }, kind === 'pic' ? `Which picture shows "${it.w}"?` : it.t);
  if (kind === 'pic') { const pr = askChoice(host, { prompt: `Which picture shows <b style="font-size:40px;color:#57407D">${it.w}</b>?`, speech: `Which picture shows ${it.w}?`, options: shuffle([it.e, ...others.map(o => o.e)]), answer: it.e, id: fid(it), big: true, hint: it.t.replace('___', it.w) }); host.querySelectorAll('.choice').forEach(c => c.classList.add('emoji-choice')); return pr; }
  return askChoice(host, { prompt: it.t.replace('___', '<span class="wb-gap">?</span>'), speech: it.t.replace('___', 'blank'), options: shuffle([it.w, ...others.map(o => o.w)]), answer: it.w, id: 'ffill:' + it.w, hint: 'Read the sentence again.' });
}
const OLD = {
  enter(ui) {
    menu(ui, 'Word meanings', [
      { name: 'Which picture?', desc: 'Tap the right picture.', pic: '🖼️', go: () => picPick(ui) },
      { name: 'Use it right', desc: 'Find the good sentence.', pic: '✅', color: '#FFE07A', go: () => quiz(ui, 'useit') },
      { name: 'Fill the sentence', desc: 'Pick the word that fits.', pic: '🧩', color: '#FFE07A', go: () => quiz(ui, 'cloze') },
      { name: '← This term', desc: 'Back to the new words', pic: '✨', color: '#FFE07A', noTrack: true, go: () => finalsMenu(ui) },
    ]);
  },
};

// ---------- read the word, tap the matching picture
function picPick(ui) {
  const list = choose(VOCAB, 8, id);
  playRound(ui, { n: list.length, again: () => picPick(ui), ask: (i, host) => pickOne(host, list[i]) });
}
REPLAY.vpic = (host, d) => pickOne(host, VOCAB.find(v => v.w === d.w));
function pickOne(host, v) {
  setQ('vpic', { w: v.w }, `Which picture shows "${v.w}"?`);
  return new Promise(res => {
     const opts = shuffle([v, ...shuffle(VOCAB.filter(x => x.w !== v.w)).slice(0, 2)]); let first = true;
    const row = h('div', { class: 'pic-choices' });
    for (const o of opts) { const b = h('button', { class: 'pic-choice' }, pic(vkey(o.w), 170)); b.onclick = async () => {
      if (row.dataset.done || b.classList.contains('wrong')) return;
      if (o === v) { row.dataset.done = 1; b.classList.add('right'); sfx('good'); burst(b, cheer()); mark(id(v), true, first); if (first) giveCoins(1, b); await wait(900); res(first); }
      else { b.classList.add('wrong'); sfx('bad'); shake(b); if (first) mark(id(v), false, true, o.w); first = false; const sn = SENTENCES.find(x => x.id === v.s); pip(`${sn.t}`); }
    }; if (window.__TEST && o === v) window.__solve = () => { b.click(); window.__solve = null; }; row.append(b); }
    host.append(h('div', { class: 'prompt' }, h('span', {}, 'Which picture shows '), h('b', { style: { fontSize: '40px', color: '#57407D' } }, v.w), h('span', {}, '?')), row);
  });
}

function quiz(ui, kind) {
  playRound(ui, { n: 8, again: () => quiz(ui, kind), ask: (i, host) => {
    const q = quick(kind);
    return askChoice(host, { prompt: q.prompt, options: q.options, answer: q.answer, id: q.id, long: q.long, hint: 'Read it again.' });
  } });
}
