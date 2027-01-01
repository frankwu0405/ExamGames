// THE EXAM HALL (Frank, Dec 25): full practice papers laid out like Qin's real school papers, next to Central Station.
// Three papers, each out of 100, in the same order, sections, kinds of question and points as her Grade 2 papers:
//   English (the Wednesday test) · Math and Science (the Thursday test).
// Only this term's content (Lessons 8–15): spelling and vocab from the weekly kit, grammar from Grammar Street,
// science from Nature Isle (Units 11–12), math from the Number Isle topics. The real papers set the FORMAT only:
// every question here is our own and is made fresh each visit, so no two papers are the same.
// She fills the paper in any order, is asked to go back and check, hands it in, and gets it back marked in red.
// Questions she got wrong come back first on her next paper. 80+ on all three papers lights the Lighthouse lamp.
import { S, save, h, sfx, say, hush, pip, giveCoins, confetti, wait } from './core.js';
import { T } from './town3d.js';
import { FINAL_SPELL, FINAL_VOCAB, FINAL_SENTENCES } from './finals.js';
import { LESSONS } from './lessons.js';
import { GHOMES } from './gramdata.js';
import { K_STORY, K_PHONICS, K_MATH } from './kahoot.js';
import { PLACES as NPLACES, LOUDSOFT, FLOAT, LIVING } from './natureisle.js';
import { shuffle, rnd, pick, numWord3 } from './mathgen.js';
import { photoEl, SCI_PHOTO } from './photos.js';
import { printModel } from './examprint.js';
import { ExamPrint } from '../../shared/exam-print.js';

export const PASS = 80;
export const PAPERS = [
  { id: 'en', name: 'English', day: 'Wednesday, January 6', icon: '📖', color: '#EF5B4C' },
  { id: 'ma', name: 'Math', day: 'Thursday, January 7', icon: '🔢', color: '#4FB3D9' },
  { id: 'sci', name: 'Science', day: 'Thursday, January 7', icon: '🔬', color: '#5DBA6B' },
];
const st = () => (S.exam = S.exam || {});
const rec = id => (st()[id] = st()[id] || { runs: 0, best: 0, last: 0, miss: [] });
export const best = id => (S.exam && S.exam[id] && S.exam[id].best) || 0;
export const allPassed = () => PAPERS.every(p => best(p.id) >= PASS);
export const passedCount = () => PAPERS.filter(p => best(p.id) >= PASS).length;
export const summary = () => PAPERS.map(p => `${p.name} ${S.exam && S.exam[p.id] && S.exam[p.id].runs ? best(p.id) : '–'}`).join(' · ');

// ---------------------------------------------------------------- picking: missed questions first, then fresh ones
let MISS = new Set();
function choose(pool, n, key) {
  const a = shuffle(pool), first = a.filter(x => MISS.has(key(x))), rest = a.filter(x => !MISS.has(key(x)));
  return [...first, ...rest].slice(0, n);
}
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[.?!,]+\s*$/, '').replace(/\s+/g, ' ').trim();
const plain = s => s.replace(/^[^A-Za-z0-9]+\s*/u, '');
// no two questions on one paper about the same thing (Dec 29): pick in order, skipping an item that shares a key word with one already on the paper
const SKIPW = new Set('the and are has have can you your that this with from when what which there they their them made make comes come thing things living non sound sounds feel feels something than very will does into water loud soft louder softer float floats sink sinks true false big small best answer circle'.split(' '));
const stems = t => (String(t).toLowerCase().match(/[a-z]+/g) || []).filter(w => w.length >= 3 && !SKIPW.has(w)).map(w => w.slice(0, 5));
// ans(x), when given, keeps two-answer parts mixed (never 6 × "soft")
function fresh(pool, n, key, text, used, ans) {
  const all = choose(pool, pool.length, key), out = [], max = n - Math.max(2, Math.floor(n / 3)), cnt = {};
  const room = x => !ans || (cnt[ans(x)] || 0) < max, put = x => { out.push(x); stems(text(x)).forEach(w => used.add(w)); if (ans) cnt[ans(x)] = (cnt[ans(x)] || 0) + 1; };
  for (const x of all) { if (out.length >= n) break; if (stems(text(x)).some(w => used.has(w)) || !room(x)) continue; put(x); }
  for (const x of all) { if (out.length >= n) break; if (!out.includes(x) && room(x)) put(x); }
  for (const x of all) { if (out.length >= n) break; if (!out.includes(x)) put(x); }
  return out;
}   // "🔔 a bell" → "a bell"
const emo = s => (s.match(/^[^A-Za-z0-9]+/u) || [''])[0].trim();

// a line is a list of segments:
//   string = text · { b: [answers], w, pts, num } = blank · { c: [options], ans, pts, abc, multi } = circle
//   { say } = listen button · { o: words, ans, pts } = put in order · { pic } = big picture · { br: 1 } = new line
//   { pair: [a, b], pts } = two blanks that may come in either order (× facts)
const B = (ans, pts = 1, w = 150, num = false) => ({ b: [].concat(ans).map(String), pts, w, num });
const C = (c, ans, pts = 1, o = {}) => ({ c, ans, pts, ...o });

// ================================================================= ENGLISH
const NAMES = new Set(['I', 'Kay', 'Jay', 'Dee', 'Coach', 'Dr.', 'Lee', 'Jean', 'Ray', 'Theo', 'Mina', 'Wes', 'Tess', 'Rita', 'Max', 'Dot', 'Dudley', 'Sundays', 'Sunny', 'Shore', 'Mom', 'Dad', 'Ms.', 'Mr.']);
const LONG = [12, 13].flatMap(L => LESSONS[L].spell.map(s => s.w));
// finals words only: hunt, stamp and pond were taken out (Dec 27) because they are on the midterm list too
const SHORT = ['class', 'stuck', 'such', 'bells', 'ducks', 'eggs', 'dishes', 'boxes', 'wishes', 'dresses', 'clock', 'fish', 'jump', 'milk', 'nest', 'sock', 'drum'];
const PIC_WORDS = { paint: '🎨', clay: '🏺', train: '🚂', pail: '🪣', beach: '🏖️', teeth: '🦷', sheep: '🐑', sneeze: '🤧', wheel: '🛞', bells: '🔔', ducks: '🦆🦆', bikes: '🚲🚲', eggs: '🥚🥚', boxes: '📦📦', grapes: '🍇', dresses: '👗👗', class: '🏫', tray: '🍽️', team: '⚽', hay: '🌾', teach: '👩‍🏫', stage: '🎭', dishes: '🍽️' };
const READ = [
  { title: 'The Gray Train', text: 'Jay drives the gray train. Every morning it leaves Central Station at eight. It goes over the long bridge to Word Island. Kids ride it to school, and Kay rides it to paint by the sea. When the train comes, the bell rings two times. Jay waves to everyone on the way!',
    q: [['Who drives the train?', 'Jay', ['Kay', 'Coach Dee']], ['What color is the train?', 'gray', ['red', 'blue']], ['Where does the train go?', 'to Word Island', ['to the mountains', 'to the zoo']],
      ['Why does Kay ride the train?', 'to paint by the sea', ['to go to school', 'to buy bread']], ['What happens when the train comes?', 'The bell rings two times.', ['Jay goes to sleep.', 'It starts to rain.']]] },
  { title: 'A Day at the Beach', text: 'On Sunday, Mina and her family go to the beach. Her dad brings a pail and a big tray of sandwiches. Mina builds a sand castle with her little brother. A wave comes and washes it away! They laugh and build a new one. Before they go home, they eat ice cream under a tree.',
    q: [['When do they go to the beach?', 'on Sunday', ['on Monday', 'after school']], ['What does Dad bring?', 'a pail and sandwiches', ['a ball and a kite', 'a bike']], ['What does Mina build?', 'a sand castle', ['a boat', 'a house of clay']],
      ['What washes the castle away?', 'a wave', ['the rain', 'a dog']], ['Where do they eat ice cream?', 'under a tree', ['on the train', 'in the car']]] },
  { title: 'Coach Dee’s Team', text: 'Coach Dee has a baseball team. The team plays after school on the new field. Max is quick, so he runs very fast. Tess is tall, and she catches the ball high in the air. Today the team wins the game! Coach Dee says, “Great job, team! Please drink some water and rest.”',
    q: [['What game does the team play?', 'baseball', ['soccer', 'tennis']], ['When does the team play?', 'after school', ['at night', 'on the train']], ['Why does Max run fast?', 'He is quick.', ['He is tired.', 'He is late.']],
      ['What does Tess do?', 'She catches the ball high.', ['She paints the field.', 'She drives a bus.']], ['What does Coach Dee ask the team to do?', 'drink water and rest', ['go home now', 'run again']]] },
  { title: 'Rita’s Reading Room', text: 'Rita has a small reading room on Grammar Isle. There are many books on the shelves. Children come every afternoon. Rita reads a story to them, and then they read by themselves. Theo likes books about maps. Dot likes funny stories. Nobody talks loudly, because the reading room is a quiet place.',
    q: [['Where is Rita’s reading room?', 'on Grammar Isle', ['on Word Island', 'at the beach']], ['What is on the shelves?', 'many books', ['many toys', 'many cakes']], ['When do children come?', 'every afternoon', ['every night', 'on Sundays only']],
      ['What books does Theo like?', 'books about maps', ['funny stories', 'books about trains']], ['Why does nobody talk loudly?', 'It is a quiet place.', ['They are asleep.', 'Rita is sick.']]] },
];
const enSections = () => {
  // Dec 29: the spelling words she will hear are never printed anywhere else on the paper, a vocabulary sentence never gives away
  // a reading answer, and the sentence-order part never uses a vocabulary sentence from the same paper
  const R = choose(READ, 1, r => 'rd:' + r.title)[0];
  const letterL = pick([12, 13]), LT = LESSONS[letterL];
  const onPaper = norm([R.text, ...R.q.flat(2), ...LT.letter, ...LT.quiz.flat(2)].join(' ')).replace(/[^a-z' ]+/g, ' ');
  const inText = w => (' ' + onPaper + ' ').includes(' ' + w + ' ');
  const spell = [...choose(FINAL_SPELL.filter(s => !inText(s.w)), 10, s => 'sp:' + s.w), ...choose(FINAL_SPELL.filter(s => inText(s.w)), 10, s => 'sp:' + s.w)].slice(0, 10), heard = new Set(spell.map(s => s.w));
  const picks = [...choose(Object.keys(PIC_WORDS).filter(w => !heard.has(w) && !inText(w)), 6, w => 'pw:' + w), ...choose(Object.keys(PIC_WORDS).filter(w => !heard.has(w) && inText(w)), 6, w => 'pw:' + w)].slice(0, 6), picUse = picks.slice(0, 5), shown = new Set([...heard, ...picks]);
  const answers = [...R.q.map(q => q[1]), ...LT.quiz.map(q => q[1])].map(norm).filter(a => a.split(' ').length >= 2);
  const flat = t => norm(t).replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const okV = v => !shown.has(v.w) && !answers.some(a => norm(v.t.replace('___', v.w)).includes(a)) && !onPaper.replace(/\s+/g, ' ').includes(flat(v.t.replace('___', v.w)));
  const vocab = []; for (const v of choose(FINAL_VOCAB.filter(okV), 30, v => 'vb:' + v.w)) if (!vocab.some(x => x.w === v.w) && vocab.length < 5) vocab.push(v);
  for (const v of choose(FINAL_VOCAB.filter(v => !shown.has(v.w)), 30, v => 'vb:' + v.w)) if (!vocab.some(x => x.w === v.w) && vocab.length < 5) vocab.push(v);
  const decoyV = pick(FINAL_VOCAB.filter(v => !vocab.some(x => x.w === v.w) && !shown.has(v.w))).w;
  const vocabT = new Set(vocab.map(v => norm(v.t.replace('___', v.w))));
  const sents = choose(FINAL_SENTENCES.filter(s => { const n = s.t.split(' ').length; return n >= 4 && n <= 8 && !/[,"“]/.test(s.t) && !vocabT.has(norm(s.t)); }), 3, s => 'so:' + s.t);
  const vWords = new Set([...vocab.map(v => v.w), decoyV]), longOK = shuffle(LONG.filter(w => !shown.has(w) && !vWords.has(w))), LONGP = longOK.length >= 10 ? longOK : [...longOK, ...shuffle(LONG.filter(w => !longOK.includes(w)))];
  const G = L => GHOMES.find(g => g.L === L);
  const GLOG = { 9: 'my / mine', 10: 'Whose', 11: 'Comparing', 12: 'Add s', 13: 'Spelling s, es, ies', 14: 'don’t / doesn’t', 15: 'Do / Does' };
  const gram = (L, n, ins) => ({ name: '', log: 'Grammar: ' + (GLOG[L] || 'Lesson ' + L), ins, pts: n, items: choose(G(L).items.map((it, i) => ({ it, i })), n, x => `g${L}:${x.i}`).map(({ it, i }) => gramItem(it, `g${L}:${i}`)) });
  return [
    { name: 'Spelling Words', log: 'Spelling', ins: 'Listen and write the spelling word.', pts: 10, cols: 2,
      items: spell.map(s => ({ key: 'sp:' + s.w, segs: [{ say: `${s.w}. ${s.ctx.replace('___', s.w)} ${s.w}.` }, B(s.w, 1, 170)] })) },
    { name: 'Sentence Pattern', ins: 'Put the words in order to make a sentence. Tap the words.', pts: 6,
      items: sents.map(s => orderItem(s.t, 'so:' + s.t)) },
    { name: 'Phonics', ins: 'Circle the long a or long e word in each row. There are 2 in each row.', pts: 10,
      items: (() => { const L = LONGP, Sh = shuffle(SHORT.filter(w => !heard.has(w))); return Array.from({ length: 5 }, (_, i) => { const two = L.slice(i * 2, i * 2 + 2), one = Sh[i]; return { key: 'ph:' + two.join(','), segs: [C(shuffle([...two, one]), two, 2, { multi: 1, wide: 1 })] }; }); })() },
    { name: 'Spelling Words: Pictures', log: 'Picture words', ins: 'Write the spelling word for each picture.', pts: 5, bank: shuffle(picks), cols: 3,
      items: picUse.map(w => ({ key: 'pw:' + w, segs: [{ pic: photoEl(w, PIC_WORDS[w]) }, { br: 1 }, B(w, 1, 150)] })) },
    { name: 'Vocabulary Words', log: 'Vocabulary', ins: 'Complete the sentences with the vocabulary words. Each word is used ONCE.', pts: 5, bank: shuffle([...vocab.map(v => v.w), decoyV]),
      items: vocab.map(v => { const [a, b] = v.t.split('___'); return { key: 'vb:' + v.w, segs: [a, B(v.w, 1, 140), b] }; }) },
    { name: 'Word Meanings', ins: 'What does it mean? Circle the word.', pts: 4,
      items: choose(K_PHONICS.filter(k => !shown.has(k.a) && !vWords.has(k.a)), 4, k => 'km:' + k.n).map(k => ({ key: 'km:' + k.n, segs: [k.d, { br: 1 }, C(shuffle(k.o.slice()), k.a, 1, { abc: 1 })] })) },
    { name: 'Grammar', log: 'Grammar: there is / there are', ins: 'There is or there are? Circle the correct answer.', pts: 6, ...pickG(8, 6) },
    gram(9, 6, 'Circle the correct word: my or mine, your or yours, his, her or hers.'),
    gram(10, 6, 'Whose is it? Circle the correct answer.'),
    gram(11, 6, 'Circle the correct word to compare.'),
    gram(12, 6, 'Circle the correct verb. He, she, it or one name? Add s!'),
    gram(13, 7, 'Circle the correct spelling.'),
    gram(14, 7, 'Don’t or doesn’t? Circle the correct answer.'),
    gram(15, 7, 'Do or does? Circle the correct answer.'),
    { name: 'Reading Comprehension', ins: 'Read the story carefully. Circle the answer for each question.', pts: 5, story: R,
      items: R.q.map(([q, a, d], i) => ({ key: `rd:${R.title}:${i}`, segs: [q, { br: 1 }, C(shuffle([a, ...d]), a, 1, { abc: 1 })] })) },
    // Jan 1 2027: her five class stories, from the teachers' Kahoot: one question on each
    { name: 'Cornerstone Stories', ins: 'Think about the stories from class. Circle the best answer.', pts: 10,
      items: ['The Ugly Duckling', 'Fun on a Hot Day', 'A Special Time', 'Who Woke Up?', 'Playing Games'].map(s => choose(K_STORY.filter(k => k.s === s), 1, k => 'kc:' + k.n)[0])
        .map(k => ({ key: 'kc:' + k.n, segs: [`“${k.s}” ${k.q}`, { br: 1 }, C(shuffle(k.o.slice()), k.a, 2, { abc: 1 })] })) },
    { name: 'Pebble Town Letters', ins: `Read ${LT.from}’s letter. Circle the best answer for the questions below.`, pts: 8, letter: LT,
      items: choose(LT.quiz.map((x, i) => ({ x, i })), 4, o => `lt${letterL}:${o.i}`).map(({ x: [q, a, d], i }) => ({ key: `lt${letterL}:${i}`, segs: [q, { br: 1 }, C(shuffle([a, ...d]), a, 2, { abc: 1 })] })) },
  ];
  function pickG(L, n) { const s = gram(L, n, ''); return { items: s.items }; }
};
function gramItem([t, opts, ans], key) {
  if (/^Which is right\?/.test(t) || !t.includes('___')) return { key, segs: ['Which is right?', { br: 1 }, C(opts.slice(), ans, 1, { abc: 1 })] };
  const [a, b] = t.split('___'); return { key, segs: [a || '', C(opts.slice(), ans, 1), b || ''] };
}
function orderItem(t, key) {
  const m = t.match(/^(.*?)([.?!])$/), body = m ? m[1] : t, end = m ? m[2] : '.';
  const words = body.split(' '), shown = words.map((w, i) => i === 0 && !NAMES.has(w) ? w.toLowerCase() : w);
  return { key, segs: [{ o: shuffle(shown), ans: shown.join(' '), end, pts: 2 }] };
}

// ================================================================= MATH (Number Isle topics: × ÷ tables 2, 5, 10, capacity, words)
const THINGS = [['🍎', 'apples'], ['🍪', 'cookies'], ['⭐', 'stars'], ['🥚', 'eggs'], ['🌸', 'flowers'], ['🐟', 'fish'], ['🧁', 'cupcakes'], ['🍓', 'strawberries']];
const CAP = [['🥄', 'a spoon'], ['☕', 'a cup'], ['🍼', 'a bottle'], ['🫖', 'a teapot'], ['🪣', 'a bucket'], ['🛁', 'a bathtub'], ['🏊', 'a swimming pool']];
const groupsPic = (g, n, e) => h('span', { class: 'ex-groups' }, ...Array.from({ length: g }, () => h('span', { class: 'ex-group' }, e.repeat(n))));
// a list of n made items with no two alike (Dec 28: a paper could give the same sum twice); same(it) says when two are alike
const distinct = (n, make, same = it => it.key) => { const out = [], seen = new Set(); for (let t = 0; out.length < n && t < 200; t++) { const it = make(); const k = same(it); if (seen.has(k)) continue; seen.add(k); out.push(it); } return out; };
const pairKey = it => it.key.replace(/(\d)(\d)$/, (m, x, y) => x < y ? x + y : y + x);   // a and b in either order count as the same pair
const maSections = () => {
  const capUsed = new Set();   // the same two things are never compared twice on one paper (Dec 29)
  const nums = []; while (nums.length < 5) { const n = nums.length < 2 ? rnd(21, 99) : rnd(101, 999); if (!nums.includes(n)) nums.push(n); }
  const facts = choose(Array.from({ length: 30 }, (_, i) => [[2, 5, 10][i % 3], (i % 10) + 1]), 10, ([a, b]) => `tt:${a}x${b}`);
  const divs = choose(Array.from({ length: 30 }, (_, i) => [[2, 5, 10][i % 3], (i % 10) + 1]), 8, ([a, b]) => `dv:${a * b}/${a}`);
  return [
    { name: 'Part A - Number Words', ins: 'Write the numbers.', pts: 5, ex: 'six hundred and seventy-four → 674',
      items: nums.map(n => ({ key: 'nw:' + n, segs: [numWord3(n), '  →  ', B(n, 1, 110, true)] })) },
    { name: 'Part B - Count by 2s, 5s and 10s', ins: 'Count on and fill in the blanks.', pts: 10,
      items: distinct(5, () => { const s = pick([2, 5, 10]), a = s * rnd(1, 6), seq = Array.from({ length: 5 }, (_, i) => a + i * s), gap = shuffle([1, 2, 3, 4]).slice(0, 2);
        return { key: `cb:${s}:${a}`, segs: seq.flatMap((v, i) => [i ? ', ' : '', gap.includes(i) ? B(v, 1, 70, true) : String(v)]) }; }) },
    { name: 'Part C - Times Tables', ins: 'Fill in the blanks.', pts: 10, cols: 2,
      items: facts.map(([a, b]) => ({ key: `tt:${a}x${b}`, segs: Math.random() < 0.7 ? [`${a} × ${b} = `, B(a * b, 1, 70, true)] : [`${a} × `, B(b, 1, 60, true), ` = ${a * b}`] })) },
    { name: 'Part D - Equal Groups', ins: 'Look at the picture. Fill in the blanks.', pts: 9,
      items: distinct(3, () => { const g = rnd(2, 5), n = rnd(2, 5), [e] = pick(THINGS);
        return { key: `eg:${g}x${n}`, segs: [{ node: groupsPic(g, n, e) }, { br: 1 }, B(g, 1, 56, true), ' groups of ', B(n, 1, 56, true), ' = ', B(g * n, 1, 64, true)] }; }) },
    { name: 'Part E - Adding the Same Number', ins: 'Write the multiplication. Then find the answer.', pts: 6,
      items: distinct(3, () => { const g = rnd(2, 5), n = pick([2, 5, 10, 3, 4]);
        return { key: `ra:${g}x${n}`, segs: [Array(g).fill(n).join(' + ') + ' = ', B(g, 1, 56, true), ` × ${n} = `, B(g * n, 1, 64, true)] }; }) },
    { name: 'Part F - Sharing Equally', ins: 'Share them equally. How many does each one get?', pts: 8,
      items: distinct(4, () => { const k = rnd(2, 5), each = rnd(2, 5), [e, nm] = pick(THINGS), who = pick([['plates', '🍽️'], ['friends', '🧒'], ['baskets', '🧺'], ['boxes', '📦']]);
        return { key: `sh:${k * each}/${k}`, segs: [{ node: h('span', { class: 'ex-row' }, e.repeat(k * each)) }, { br: 1 }, `${k * each} ${nm} shared equally by ${k} ${who[0]} ${who[1]}. Each gets `, B(each, 2, 64, true), '.'] }; }) },
    { name: 'Part G - Division', ins: 'Fill in the blanks.', pts: 8, cols: 2,
      items: divs.map(([a, b]) => ({ key: `dv:${a * b}/${a}`, segs: [`${a * b} ÷ ${a} = `, B(b, 1, 64, true)] })) },
    { name: 'Part H - Capacity', ins: 'Circle the one that holds MORE.', pts: 4,
      items: distinct(4, () => { const [i, j] = shuffle([...CAP.keys()]).slice(0, 2); capUsed.add(i < j ? `${i}${j}` : `${j}${i}`); return { key: `cp:${i}${j}`, segs: [C([CAP[i].join(' '), CAP[j].join(' ')], CAP[Math.max(i, j)].join(' '), 1, { wide: 1 })] }; }, pairKey) },
    { name: '', log: 'Capacity: count the cups', ins: 'How many cups of water fill it? Count the cups.', pts: 6,
      items: shuffle(CAP.slice(2, 5)).map(([e, nm]) => { const n = nm === 'a bucket' ? rnd(7, 12) : nm === 'a teapot' ? rnd(4, 6) : rnd(2, 4); return { key: `cc:${n}`, segs: [`${e} ${nm.replace(/^a /, 'The ')} holds `, { node: h('span', { class: 'ex-row' }, '☕'.repeat(n)) }, '. That is ', B(n, 2, 56, true), ' cups.'] }; }) },
    { name: '', log: 'Capacity: more or less than', ins: 'Write more than or less than.', pts: 4,
      items: distinct(4, () => { let i, j; for (let t = 0; t < 40; t++) { [i, j] = shuffle([...CAP.keys()]).slice(0, 2); if (!capUsed.has(i < j ? `${i}${j}` : `${j}${i}`)) break; } return { key: `ml:${i}${j}`, segs: [`${plain(CAP[i][1]).replace(/^a /, 'A ')} holds `, B(i > j ? 'more than' : 'less than', 1, 130), ` ${CAP[j][1]}.`] }; }, pairKey) },
    // Jan 1 2027: litres, as the teachers' Kahoot asks it (more than, altogether, pour, how much is left)
    { name: 'Part I - Capacity in Litres', ins: 'Read each problem. Circle the answer.', pts: 6,
      items: choose(K_MATH.filter(k => k.t === 'cap'), 3, k => 'kl:' + k.n).map(k => ({ key: 'kl:' + k.n, segs: [k.q, { br: 1 }, C(shuffle(k.o.slice()), k.a, 2, { abc: 1 })] })) },
    { name: 'Part J - Word Problems', ins: 'Read these problems carefully. Should you multiply (×) or divide (÷)? Remember to understand, plan, answer and check your answer.', pts: 30,
      items: (() => { const o = { t1: shuffle([0, 1, 2, 3, 4]), t2: shuffle([0, 1, 2, 3]), m: 0, d: 0 }; return Array.from({ length: 5 }, (_, i) => wordProblem(i, o)); })() },
  ];
};
function wordProblem(i, o) {
  const mul = i % 2 === 0 ? Math.random() < 0.7 : Math.random() < 0.3;
  const T1 = [
    [(a, b) => `There are ${a} boxes. Each box has ${b} eggs. How many eggs are there in all?`, 'eggs', 'There are', 'eggs in all.'],
    [(a, b) => `Kay has ${a} bags. She puts ${b} apples in each bag. How many apples does she have?`, 'apples', 'Kay has', 'apples.'],
    [(a, b) => `There are ${a} bikes. Each bike has 2 wheels. How many wheels are there?`, 'wheels', 'There are', 'wheels.', 2],
    [(a, b) => `Max counts ${a} hands. Each hand has 5 fingers. How many fingers are there?`, 'fingers', 'There are', 'fingers.', 5],
    [(a, b) => `Coach Dee buys ${a} packs of balls. Each pack has ${b} balls. How many balls does she buy?`, 'balls', 'She buys', 'balls.'],
  ];
  const T2 = [
    [(t, k) => `Mina has ${t} stickers. She shares them equally with ${k} friends. How many stickers does each friend get?`, 'stickers', 'Each friend gets', 'stickers.'],
    [(t, k) => `Jay has ${t} train seats. He puts them in ${k} equal rows. How many seats are in each row?`, 'seats', 'There are', 'seats in each row.'],
    [(t, k) => `There are ${t} children. They make teams of ${k}. How many teams are there?`, 'teams', 'There are', 'teams.'],
    [(t, k) => `Rita has ${t} books. She puts ${k} books on each shelf. How many shelves does she need?`, 'shelves', 'She needs', 'shelves.'],
  ];
  if (mul) {
    const [f, , pre, post, fixed] = T1[o.t1[o.m++ % T1.length]], a = rnd(2, 6), b = fixed || pick([2, 5, 10, 3, 4]);
    return { key: 'wp:x' + i, segs: [f(a, b), { br: 1 }, { pair: [a, b], pts: 2 }, ' ', C(['×', '÷'], '×', 2), ' ', { pairEnd: 1 }, ' = ', B(a * b, 1, 64, true), { br: 1 }, `${pre} `, B(a * b, 1, 64, true), ` ${post}`], pairAt: true };
  }
  const [f, , pre, post] = T2[o.t2[o.d++ % T2.length]], k = pick([2, 5, 10, 3, 4]), each = rnd(2, 6), t = k * each;
  return { key: 'wp:d' + i, segs: [f(t, k), { br: 1 }, B(t, 1, 64, true), ' ', C(['×', '÷'], '÷', 2), ' ', B(k, 1, 64, true), ' = ', B(each, 1, 64, true), { br: 1 }, `${pre} `, B(each, 1, 64, true), ` ${post}`] };
}

// ================================================================= SCIENCE (Unit 11 Sounds · Unit 12 Non-living things)
const TF = [
  ['Sounds are made when things vibrate.', 1], ['We hear sounds with our eyes.', 0], ['A drum makes a sound when you hit it.', 1], ['A whisper is a loud sound.', 0],
  ['A sound is louder when you are near it.', 1], ['A sound gets louder when you walk away from it.', 0], ['A library is a quiet place.', 1], ['Thunder is a soft sound.', 0],
  ['A rock is a living thing.', 0], ['Living things need food and water.', 1], ['A teddy bear can grow.', 0], ['A tree is a living thing.', 1],
  ['A car is a non-living thing.', 1], ['A metal spoon floats in water.', 0], ['A dry leaf floats in water.', 1], ['A coin sinks in water.', 1],
  ['Sandpaper feels smooth.', 0], ['A ball is round.', 1], ['A window is made of glass.', 1], ['Wood comes from trees.', 1],
  ['When a bell stops moving, the sound stops.', 1], ['A cloud is a living thing.', 0], ['Animals have babies.', 1], ['A pencil needs water to grow.', 0],
];
const WORD = [
  ['A spoon is made of ___.', ['metal', 'paper'], 'metal'], ['A book is made of ___.', ['paper', 'glass'], 'paper'], ['A window is made of ___.', ['glass', 'wool'], 'glass'],
  ['A chair can be made of ___.', ['wood', 'water'], 'wood'], ['A sweater is made of ___.', ['wool', 'stone'], 'wool'], ['A balloon is made of ___.', ['rubber', 'wood'], 'rubber'],
  ['Sandpaper feels ___.', ['rough', 'smooth'], 'rough'], ['Glass feels ___.', ['smooth', 'rough'], 'smooth'], ['A pillow feels ___.', ['soft', 'hard'], 'soft'],
  ['A rock feels ___.', ['hard', 'soft'], 'hard'], ['A coin is ___ and flat.', ['round', 'square'], 'round'], ['An elephant is ___ than a mouse.', ['bigger', 'smaller'], 'bigger'],
  ['We hear sounds with our ___.', ['ears', 'eyes'], 'ears'], ['A sound is made when something ___.', ['vibrates', 'melts'], 'vibrates'],
  ['A sound far away is ___.', ['softer', 'louder'], 'softer'], ['A playground at break time is ___.', ['noisy', 'quiet'], 'noisy'],
  ['A dog is a ___ thing.', ['living', 'non-living'], 'living'], ['A bike is a ___ thing.', ['non-living', 'living'], 'non-living'],
];
const sciSections = () => {
  const mc = NPLACES.flatMap(P => P.items.map((it, i) => ({ it, k: `${P.id}:${i}` }))).filter(({ it }) => it[1].length >= 3 && !/True or false/i.test(it[0]));
  const tfPlace = NPLACES.flatMap(P => P.items.map((it, i) => ({ it, k: `${P.id}:${i}` }))).filter(({ it }) => /True or false\?/.test(it[0])).map(({ it, k }) => [it[0].replace(/\s*True or false\?/, ''), it[2] === 'True' ? 1 : 0, k]);
  // the same sentence can be in TF and on a Nature Isle place: keep it once, so a paper never asks it twice (Dec 28)
  const used = new Set();   // key words already on this paper (Dec 29: no two questions about the same thing)
  const seenT = new Set(), tf = [...TF.map(([t, v], i) => [t, v, 'tf' + i]), ...tfPlace].filter(([t]) => { const k = norm(t); if (seenT.has(k)) return false; seenT.add(k); return true; });
  return [
    { name: 'Part A', ins: 'Neatly CIRCLE the best answer.', pts: 14,
      items: fresh(mc, 7, x => 'mc:' + x.k, x => x.it[0] + ' ' + x.it[2], used).map(({ it: [q, o, a], k }) => ({ key: 'mc:' + k, segs: [q, { br: 1 }, C(shuffle(o.slice()), a, 2, { abc: 1 })] })) },
    { name: 'Part B', ins: 'Do they sound loud or soft? Circle “loud” or “soft”.', pts: 12, cols: 3,
      items: fresh(LOUDSOFT, 6, x => 'ls:' + x[0], x => plain(x[0]), used, x => x[1]).map(([t, a]) => ({ key: 'ls:' + t, segs: [{ pic: photoEl(SCI_PHOTO[plain(t)], emo(t)) }, { br: 1 }, h('small', {}, plain(t)), { br: 1 }, C(['loud', 'soft'], a, 2)] })) },
    { name: 'Part C', ins: 'Read and answer each question by circling True or False.', pts: 20,
      items: fresh(tf, 10, x => 'tf:' + x[2], x => x[0], used, x => x[1]).map(([t, v, k]) => ({ key: 'tf:' + k, segs: [C(['True', 'False'], v ? 'True' : 'False', 2), '  ', t] })) },
    { name: 'Part D', ins: 'Write “Yes” if it is a living thing or “No” if it is not.', pts: 21, cols: 4,
      items: fresh(LIVING, 7, x => 'lv:' + x[0], x => plain(x[0]), used, x => x[1]).map(([t, l]) => ({ key: 'lv:' + t, segs: [{ pic: photoEl(SCI_PHOTO[plain(t)], emo(t)) }, { br: 1 }, h('small', {}, plain(t)), { br: 1 }, B(l ? 'yes' : 'no', 3, 90)] })) },
    { name: 'Part E', ins: 'Will it float or sink? Circle the answer.', pts: 12, cols: 3,
      items: fresh(FLOAT, 6, x => 'fl:' + x[0], x => plain(x[0]), used, x => x[1]).map(([t, a]) => ({ key: 'fl:' + t, segs: [{ pic: photoEl(SCI_PHOTO[plain(t)], emo(t)) }, { br: 1 }, h('small', {}, plain(t)), { br: 1 }, C(['float', 'sink'], a, 2)] })) },
    { name: 'Part F', ins: 'Write the correct word on the line.', pts: 21,
      items: fresh(WORD, 7, x => 'wd:' + x[0], x => x[0] + ' ' + x[2], used).map(([t, o, a]) => { const [x, y] = t.split('___'); return { key: 'wd:' + t, segs: [x, B(a, 3, 140), y, { br: 1 }, h('span', { class: 'ex-opts' }, `(${o.join(' / ')})`)] }; }) },
  ];
};

// ================================================================= the paper on screen
let ui = null, paper = null, marked = false;
export const HALL = {
  id: 'exam', title: '🏫 The Exam Hall',
  bg: 'linear-gradient(#E9E2D0, #D8CDB4)',
  enter(u) { ui = u; front(); },
};
function front() {
  ui.clear(); marked = false; hush();
  const lit = passedCount();
  ui.stage.append(h('div', { class: 'ex-front' },
    h('div', { class: 'prompt' }, '📝 Pick a paper'),
    h('div', { class: 'ex-cards' }, ...PAPERS.map(P => { const r = S.exam && S.exam[P.id];
      return h('button', { class: 'ex-card', style: '--c:' + P.color, onclick: () => { sfx('pop'); start(P); } },
        h('div', { class: 'ex-card-ic' }, P.icon), h('b', {}, P.name), h('small', {}, P.day),
        h('span', { class: 'ex-card-score' + (r && r.best >= PASS ? ' ok' : '') }, r && r.runs ? `Best ${r.best} · last ${r.last}` : 'Not tried yet')); })),
    h('p', { class: 'ex-note' }, `🎯 ${PASS}+ on all 3 papers → 💡 (${lit}/3)`),
    h('div', { class: 'ex-printrow' }, h('span', {}, '🖨 Print a new paper:'), ...PAPERS.map(P => h('button', { class: 'btn small paper', onclick: () => printNew(P) }, P.name)))));
  pip(lit >= 3 ? 'The lamp is lit! Practise again any time.' : 'Pick a paper. Take your time, and check your answers!');
}
// printing (Frank, 28 Dec): a new paper on paper, in the shared A3 layout with its answer key. It reads her missed questions
// (so they come first, like on screen) but never changes her save, the paper record or the paper she is doing.
export function makeSecs(id) { const keep = MISS; MISS = new Set((S.exam && S.exam[id] && S.exam[id].miss) || []); try { return ({ en: enSections, ma: maSections, sci: sciSections })[id](); } finally { MISS = keep; } }
export const modelFor = (P, secs) => printModel(P, secs, S.name || '');
function printNew(P) { sfx('pop'); ExamPrint.open(modelFor(P, makeSecs(P.id))); }
function start(P) {
  MISS = new Set(rec(P.id).miss || []);
  const secs = ({ en: enSections, ma: maSections, sci: sciSections })[P.id]();
  paper = { P, secs, t0: Date.now() }; draw(); seedLog();
  ui.stage.scrollTop = 0;
}
const dayStr = () => new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
function draw() {
  ui.clear(); const { P, secs } = paper; let qn = 0;
  const scoreBox = h('div', { class: 'ex-score' }, h('small', {}, 'Score'), h('b', { class: 'ex-total' }, ''));
  const sheet = h('div', { class: 'ex-paper' },
    h('div', { class: 'ex-head' }, h('div', { class: 'ex-crest' }, '🏝️'),
      h('div', {}, h('div', { class: 'ex-school' }, 'PEBBLE TOWN SCHOOL'), h('div', { class: 'ex-title' }, `GRADE 2 ${P.name} Practice Exam`))),
    h('div', { class: 'ex-meta' }, h('span', {}, 'Date: ', h('u', {}, dayStr())), h('span', {}, 'Name: ', h('u', {}, S.name || '')), scoreBox,
      h('div', { class: 'ex-teacher' }, h('small', {}, 'Teacher'), h('b', {}, 'Mayor Pebble'))));
  for (const sec of secs) {
    const ptsEl = h('span', { class: 'ex-got' }, ''); sec.ptsEl = ptsEl;
    const el = h('section', { class: 'ex-sec' },
      sec.name ? h('h3', { class: 'ex-part' }, sec.name) : '',
      h('div', { class: 'ex-ins' }, h('span', {}, sec.ins), h('span', { class: 'ex-pts' }, ptsEl, ` / ${sec.pts}`)));
    sec.el = el;
    if (sec.ex) el.append(h('div', { class: 'ex-example' }, 'Ex: ', sec.ex));
    if (sec.bank) { sec.bankEls = sec.bank.map(w => h('span', {}, w)); el.append(h('div', { class: 'ex-bank' }, h('b', {}, 'Word Bank'), h('div', {}, ...sec.bankEls))); }
    if (sec.story) el.append(h('div', { class: 'ex-story' }, h('b', {}, sec.story.title), h('p', {}, sec.story.text)));
    if (sec.letter) el.append(h('div', { class: 'ex-story letter' }, ...sec.letter.letter.map(t => h('p', {}, t.replace('{name}', S.name || 'friend').replace(/\*\*/g, ''))), h('p', { class: 'sig' }, sec.letter.sign)));
    const list = h('div', { class: 'ex-items' + (sec.cols ? ' cols' + sec.cols : '') });
    sec.items.forEach(it => { qn++; list.append(itemEl(it, sec)); });
    el.append(list); sheet.append(el);
  }
  sheet.append(h('div', { class: 'ex-end' }, h('div', { class: 'ex-bubble' }, 'Now, go back and check ', h('u', {}, 'all'), ' your answers!'),
    h('button', { class: 'btn green big', onclick: handIn }, '✋ Hand in my paper')));
  ui.stage.append(h('div', { class: 'ex-top' }, h('button', { class: 'btn small paper', onclick: () => { if (confirm('Leave this paper? Your answers will not be kept.')) front(); } }, '← Papers'),
    h('button', { class: 'btn small paper', onclick: () => { sfx('pop'); ExamPrint.open(modelFor(P, secs)); } }, '🖨 Print this paper')), sheet);
  paper.sheet = sheet; paper.scoreBox = scoreBox;
}
function itemEl(it, sec) {
  const row = h('div', { class: 'ex-item' + (it.segs.some(s => s && (s.pic || s.node)) ? ' pic' : '') });
  it.inputs = []; let pendB = null;   // a pair's second blank waits for its { pairEnd } (after the × / ÷ choice)
  for (const s of it.segs) {
    if (s == null || s === '') continue;
    if (s.pairEnd) { if (pendB) row.append(pendB); pendB = null; continue; }
    if (typeof s === 'string') row.append(h('span', { class: 'ex-t' }, s));
    else if (s.nodeType) row.append(s);
    else if (s.br) row.append(h('div', { class: 'ex-br' }));
    else if (s.pic) row.append(h('div', { class: 'ex-pic' }, s.pic));
    else if (s.node) row.append(s.node);
    else if (s.say) row.append(h('button', { class: 'ex-say', 'aria-label': 'Hear it', onclick: () => { sfx('tap'); say(s.say, { force: true, rate: 0.75 }); } }, '🔊'));
    else if (s.b || s.pair) {
      const mk = () => { const inp = h('input', { class: 'ex-blank', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', style: { width: (s.w || 64) + 'px' } });
        if (s.num || s.pair) { inp.inputMode = 'numeric'; inp.pattern = '[0-9]*'; }
        if (sec.bankEls) inp.addEventListener('input', () => strike(sec)); return inp; };
      if (s.pair) { const a = mk(), b = mk(); row.append(a); s.el = [a, b]; pendB = b; }
      else { s.el = mk(); row.append(s.el); }
      it.inputs.push(s);
    } else if (s.c) {
      const g = h('span', { class: 'ex-circ' + (s.abc ? ' abc' : '') + (s.wide ? ' wide' : '') }); s.sel = new Set();
      s.opts = s.c.map((o, i) => { const e = h('span', { class: 'ex-opt', onclick: () => { if (marked) return; sfx('tap');
          if (s.multi) { s.sel.has(o) ? s.sel.delete(o) : s.sel.add(o); } else { s.sel.clear(); s.sel.add(o); }
          s.opts.forEach((x, j) => x.classList.toggle('on', s.sel.has(s.c[j]))); } }, s.abc ? `${'abcd'[i]}) ${o}` : o);
        return e; });
      if (!s.abc && !s.multi && !s.wide) { g.append('( '); s.opts.forEach((e, i) => { if (i) g.append(' / '); g.append(e); }); g.append(' )'); } else g.append(...s.opts);
      row.append(g); it.inputs.push(s);
    } else if (s.o) row.append(orderEl(s));
  }
  if (pendB) row.append(pendB);
  return row;
}
function orderEl(s) {
  s.built = [];
  const line = h('div', { class: 'ex-line' }), pile = h('div', { class: 'ex-pile' });
  const chips = s.o.map(w => { const c = h('button', { class: 'ex-chip', onclick: () => { if (marked) return; sfx('tap');
    if (s.built.includes(c)) s.built.splice(s.built.indexOf(c), 1); else s.built.push(c); render(); } }, w); return c; });
  const render = () => { line.innerHTML = ''; pile.innerHTML = '';
    s.built.forEach((c, i) => { c.textContent = i === 0 ? cap(c.dataset.w) : c.dataset.w; line.append(c); }); if (s.built.length === chips.length) line.append(h('span', { class: 'ex-t' }, s.end));
    chips.filter(c => !s.built.includes(c)).forEach(c => { c.textContent = c.dataset.w; pile.append(c); }); };
  chips.forEach((c, i) => c.dataset.w = s.o[i]); render(); s.lineEl = line;
  return h('div', { class: 'ex-order' }, h('div', { class: 'ex-words' }, s.o.join(' / ')), pile, line);
}
const cap = w => w ? w[0].toUpperCase() + w.slice(1) : w;
function strike(sec) { const used = new Set(); for (const it of sec.items) for (const s of it.inputs) if (s.el && !Array.isArray(s.el)) used.add(norm(s.el.value)); sec.bankEls.forEach(e => e.classList.toggle('used', used.has(norm(e.textContent)))); }

// ---------------------------------------------------------------- handing in and marking
function handIn() {
  const empty = paper.secs.reduce((n, sec) => n + sec.items.filter(it => it.inputs.some(s => (s.el && [].concat(s.el).some(e => !e.value.trim())) || (s.sel && !s.sel.size)) || it.segs.some(s => s && s.o && s.built.length < s.o.length)).length, 0);
  sfx('pop');
  const ov = h('div', { class: 'overlay' }, h('div', { class: 'panel', style: { textAlign: 'center', maxWidth: '520px' } },
    h('div', { class: 'big-emoji' }, '🦉'), h('h2', {}, 'Did you check all your answers?'),
    empty ? h('p', {}, `${empty} question${empty > 1 ? 's are' : ' is'} still empty.`) : h('p', {}, 'Every question has an answer. Great!'),
    h('div', { style: { display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' } },
      h('button', { class: 'btn paper', onclick: () => ov.remove() }, 'Check again'),
      h('button', { class: 'btn green', onclick: () => { ov.remove(); mark(); } }, 'Hand it in'))));
  document.body.append(ov);
}
const tick = ok => h('span', { class: 'ex-mark ' + (ok ? 'ok' : 'x') }, ok ? '✓' : '✗');
const fix = t => h('span', { class: 'ex-fix' }, t);
function mark() {
  marked = true; let total = 0; const miss = [];
  for (const sec of paper.secs) {
    let got = 0;
    for (const it of sec.items) {
      let itemGot = 0, itemMax = 0;
      for (const s of it.segs) {
        if (!s || typeof s !== 'object' || s.nodeType) continue;
        if (s.b) { itemMax += s.pts; const ok = s.b.some(a => norm(a) === norm(s.el.value)); s.el.disabled = true; s.el.after(tick(ok)); if (ok) itemGot += s.pts; else s.el.after(fix(s.b[0])); }
        else if (s.pair) { itemMax += s.pts; const v = s.el.map(e => norm(e.value)).sort().join(','), want = s.pair.map(String).sort().join(','); const ok = v === want; s.el.forEach(e => e.disabled = true); s.el[1].after(tick(ok)); if (ok) itemGot += s.pts; else s.el[1].after(fix(`${s.pair[0]} and ${s.pair[1]}`)); }
        else if (s.c) {
          itemMax += s.pts; const want = new Set([].concat(s.ans));
          if (s.multi) { let n = 0; s.sel.forEach(o => n += want.has(o) ? 1 : -1); const p = Math.max(0, Math.min(s.pts, n)); itemGot += p; s.opts.forEach((e, j) => { if (want.has(s.c[j])) e.classList.add('want'); }); s.opts[s.opts.length - 1].after(tick(p === s.pts)); }
          else { const ok = s.sel.size === 1 && want.has([...s.sel][0]); if (ok) itemGot += s.pts; s.opts.forEach((e, j) => { if (want.has(s.c[j]) && !ok) e.classList.add('want'); }); s.opts[s.opts.length - 1].parentNode.after(tick(ok)); }
        } else if (s.o) { itemMax += s.pts; const ok = s.built.map(c => c.dataset.w).join(' ') === s.ans; if (ok) itemGot += s.pts; s.lineEl.append(tick(ok)); if (!ok) s.lineEl.after(fix(cap(s.ans) + s.end)); }
      }
      got += itemGot; if (itemGot < itemMax) { miss.push(it.key); sec.missed = sec.missed || []; sec.missed.push(it); }
    }
    got = Math.min(got, sec.pts); sec.got = got; sec.ptsEl.textContent = String(got); sec.ptsEl.classList.add('red'); total += got;
  }
  total = Math.round(total);
  paper.scoreBox.querySelector('.ex-total').textContent = String(total); paper.scoreBox.classList.add('red');
  const r = rec(paper.P.id), wasBest = r.best, wasAll = allPassed();
  r.runs++; r.last = total; r.best = Math.max(r.best, total); r.at = Date.now(); r.miss = miss.slice(0, 40); logPaper(total, r.at); save();
  studyLinks();
  const coins = Math.round(total / 10) + (total >= 90 && wasBest < 90 ? 10 : 0); if (coins) giveCoins(coins);
  // all three papers at PASS or more: the Lighthouse lamp is lit (the same lamp the Lamp room lights)
  let lit = false; if (!wasAll && allPassed()) { const L = S.lamp = S.lamp || { runs: 0, best: 0, lit: 0 }; if (!L.lit) { L.lit = 1; L.fest = 1; lit = true; } save(); }
  const end = paper.sheet.querySelector('.ex-end'); end.innerHTML = '';
  end.append(h('div', { class: 'ex-result' }, h('div', { class: 'ex-big' }, `${total} / 100`),
    h('p', {}, total >= 90 ? 'Wonderful! You are ready!' : total >= PASS ? 'Great work! Look at the red marks and try again.' : 'Good try! The red marks show what to practise.'),
    lit ? h('p', {}, h('b', {}, '💡 All three papers passed! The Lighthouse lamp is lit. Leave the hall to see the festival!')) : '',
    h('div', { style: { display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' } },
      h('button', { class: 'btn paper', onclick: () => { ui.stage.scrollTop = 0; } }, '⬆ See my paper'),
      h('button', { class: 'btn green', onclick: () => start(paper.P) }, 'A new paper'),
      h('button', { class: 'btn small paper', onclick: front }, 'All papers'))));
  sfx(total >= PASS ? 'fanfare' : 'great'); if (total >= PASS) confetti(innerWidth / 2, innerHeight / 3, 60);
  ui.stage.scrollTop = 0;
  pip(total >= PASS ? `${total}! Look at your paper: the red marks show the fixes.` : `${total}. Look at the red marks, then try a new paper!`, { mood: total >= PASS ? 'happy' : '' });
}

// ---------------------------------------------------------------- the shared paper record (aligned with Dino Valley and Rocket Base)
// S.mockLog: newest first, at most 20. { sub, at, ms, score, secs: [[name, got, possible]], miss: [[question, her answer, right answer, section]], est }
// est is 0: every part of a Pebble Town paper is marked exactly. teach (a grown-up's changed score) is left out: there is no re-marking here yet.
const cut = (t, n) => { t = String(t == null ? '' : t).replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
const secName = sec => cut(sec.log || sec.name || sec.ins, 40);
const ansOfSeg = s => s.b ? s.b[0] : s.pair ? s.pair.join(' × ') : s.c ? [].concat(s.ans).join(', ') : s.o ? cap(s.ans) + (s.end || '') : '';
const herSeg = s => s.b ? s.el.value.trim() : s.pair ? s.el.map(e => e.value.trim()).join(' × ') : s.c ? [...(s.sel || [])].join(', ') : s.o ? s.built.map(c => c.dataset.w).join(' ') : '';
function itemText(it) {
  const k = it.key || '';
  if (k.startsWith('sp:')) return 'Spelling (listen and write): ' + k.slice(3);
  if (k.startsWith('pw:')) return 'Write the word for the picture: ' + k.slice(3);
  return it.segs.map(s => typeof s === 'string' ? s : !s ? '' : s.nodeType ? s.textContent : s.node ? '' : s.o ? 'Put in order: ' + s.o.join(' / ') : (s.b || s.c || s.pair || s.pairEnd) ? ' ___ ' : '').join('') || k;
}
function logPaper(total, at) {
  const answerSegs = it => it.segs.filter(s => s && typeof s === 'object' && !s.nodeType && (s.b || s.c || s.o || s.pair));
  const miss = [];
  for (const sec of paper.secs) for (const it of (sec.missed || [])) { if (miss.length >= 30) break; const segs = answerSegs(it);
    miss.push([cut(itemText(it), 120), cut(segs.map(herSeg).filter(Boolean).join(' | ') || '(blank)', 80), cut(segs.map(ansOfSeg).join(' | '), 90), secName(sec)]); }
  const e = { sub: paper.P.id, at, ms: paper.t0 ? Math.max(0, at - paper.t0) : 0, score: total, secs: paper.secs.map(sec => [secName(sec), Math.round((sec.got || 0) * 2) / 2, sec.pts]), miss, est: 0 };
  S.mockLog = [e, ...(S.mockLog || []).filter(x => x.at !== at)].sort((a, b) => b.at - a.at).slice(0, 20);
}
// once: earlier papers (before Dec 27 only their score and date were kept) go into the record too
function seedLog() {
  if (S.mockLogSeeded) return; S.mockLogSeeded = 1; const log = S.mockLog = S.mockLog || [];
  for (const P of PAPERS) { const r = S.exam && S.exam[P.id]; if (r && r.at && r.runs && !log.some(x => x.at === r.at)) log.push({ sub: P.id, at: r.at, ms: 0, score: r.last || 0, secs: [], miss: [], est: 0 }); }
  log.sort((a, b) => b.at - a.at); S.mockLog = log.slice(0, 20); save();
}
// each section that lost points gets a button to its page in the Lighthouse Study
const PAGE_OF = { nw: 'n:signs', cb: 'n:clock', tt: 'n:clock', eg: 'n:eggs', ra: 'n:eggs', sh: 'n:picnic', dv: 'n:picnic', cp: 'n:well', cc: 'n:well', ml: 'n:well', wp: 'n:post',
  ls: 's:band', lv: 's:farm', fl: 's:float', wd: 's:mill' };
function studyPage(key) {
  const [pre, rest = ''] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)];
  const lessonOf = w => { const x = FINAL_SPELL.find(s => s.w === w) || FINAL_VOCAB.find(v => v.w === w); return x ? 'w' + x.L : null; };
  if (pre === 'sp' || pre === 'pw' || pre === 'vb') return lessonOf(rest);
  if (pre === 'ph') return lessonOf(rest.split(',')[0]);
  const g = pre.match(/^g(\d+)$/); if (g) return 'g' + g[1];
  if (pre === 'mc') return 's:' + rest.split(':')[0];
  if (pre === 'tf') { const id = rest.split(':')[0]; return NPLACES.some(P => P.id === id) ? 's:' + id : 's:bell'; }
  return PAGE_OF[pre] || null;
}
function studyLinks() {
  if (!T.openStudy) return;
  for (const sec of paper.secs) { if (!sec.el || !(sec.got < sec.pts) || !sec.missed) continue;
    const count = {}; for (const it of sec.missed) { const p = studyPage(it.key); if (p) count[p] = (count[p] || 0) + 1; }
    const page = Object.keys(count).sort((a, b) => count[b] - count[a])[0]; if (!page) continue;
    const ins = sec.el.querySelector('.ex-ins'); if (ins) ins.after(h('button', { class: 'btn small paper ex-study', onclick: () => { sfx('pop'); T.openStudy(page); } }, '📚 Read this in the Study')); }
}

// ---------------------------------------------------------------- the hall in town (3D), next to Central Station
let hall = null;
export function buildHall(onTap) {
  if (hall) return hall; const P = T.PLOTS.find(p => p.area === 'train'); if (!P) return null;
  const g = new T.THREE.Group(); g.position.set(T.HALL_AT.x, T.Y0, T.HALL_AT.z); g.rotation.y = P.rot - 0.6; T.scene.add(g); const b = T.builder(g, true);
  b.box(3.4, 0.18, 2.6, 0xB7B1A6, 0, 0.09, 0);                                    // step
  b.box(3.0, 1.9, 2.2, 0xFFF4D6, 0, 1.1, 0);                                       // walls
  for (const x of [-1.1, -0.35, 0.35, 1.1]) b.box(0.22, 1.9, 0.22, 0xFFFDF4, x, 1.1, 1.14, { line: 0.02 });   // columns
  b.box(3.3, 0.22, 2.5, 0xC9A06B, 0, 2.15, 0);                                    // cornice
  b.roof(3.4, 2.6, 1.0, 0xEF5B4C, 0, 2.26, 0);                                   // roof
  b.box(0.7, 1.1, 0.08, 0x8A5A3B, 0, 0.7, 1.12, { line: 0.02 });                 // door
  for (const x of [-0.95, 0.95]) b.box(0.5, 0.5, 0.06, 0x6FB8E8, x, 1.35, 1.12, { line: 0.02 });
  b.cyl(0.04, 0.04, 1.4, 0x8A8A8A, 1.2, 3.1, 0); b.box(0.5, 0.32, 0.03, 0x4FB3D9, 1.46, 3.6, 0, { line: 0.01 });   // flag
  b.cyl(0.24, 0.24, 0.06, 0xFFFDF4, 0, 2.62, 1.32, { rx: Math.PI / 2, seg: 18 }); b.box(0.04, 0.16, 0.02, 0x2E2A4F, 0, 2.67, 1.36, { line: 0 }); b.box(0.12, 0.04, 0.02, 0x2E2A4F, 0.05, 2.62, 1.36, { line: 0 });   // clock
  const sign = T.isleSign('📝 EXAM HALL', 2.4, 0.5); sign.position.set(0, 2.05, 1.27); g.add(sign);
  T.isleTap(g, [3.6, 3.4, 3.0], [0, 1.6, 0], onTap);
  // trees and walkers keep clear of it
  (T.FILLERS || []).forEach(f => { if (Math.hypot(f.x - g.position.x, f.z - g.position.z) < 3.2 && f.g) f.g.visible = false; });
  if (T.walkObs) T.walkObs.push({ key: 'exam', x: g.position.x, z: g.position.z, r: 2.0 });
  hall = g; return g;
}
export const hallPos = () => hall ? hall.position.clone() : null;
export const introDue = () => !!(S.story && S.story.finale && !S.story.examIntro);
export async function intro(talk, talkEnd, fly) {
  S.story.examIntro = 1; save(); if (!hall) return;
  const p = hall.position; await fly(new T.THREE.Vector3(p.x + 7, p.y + 6, p.z + 9), p.clone().add(new T.THREE.Vector3(0, 1.5, 0)), 1400);
  sfx('fanfare');
  await talk('mayor', 'Look! The Exam Hall is open, right next to Central Station.');
  await talk('mayor', 'Inside are practice papers, just like your real tests: English, Math and Science.');
  await talk('mayor', `Every paper is new each time. Score ${PASS} or more on all three, and your Lighthouse lamp will shine!`);
  talkEnd();
}
// test tools
T.examStart = id => { const P = PAPERS.find(p => p.id === id); if (ui && P) start(P); };
T.examFill = () => { if (!paper) return; for (const sec of paper.secs) for (const it of sec.items) for (const s of it.segs) { if (!s || typeof s !== 'object') continue;
  if (s.b) s.el.value = s.b[0]; if (s.pair) s.el.forEach((e, i) => e.value = s.pair[i]); if (s.c) { s.sel = new Set([].concat(s.ans)); }
  if (s.o) { s.built = []; } } };
T.examMark = () => mark();
T.examPaper = () => paper;   // the print page reads the paper and its answers
