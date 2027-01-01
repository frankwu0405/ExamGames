// THE LIGHTHOUSE STUDY (Dec 27, aligned exam plan): one book per island on a shelf in the Lighthouse living room, open
// without a key. Short picture pages per lesson or topic, using the same photos as the practice papers. Each page ends
// with a 3-question check; 3 right earns that page's sticker. One mechanic only: read, check, sticker.
// A marked Exam Hall paper links each section that lost points to its page here ("📚 Read this in the Study").
// Everything is built the first time the Study opens, so this file never reads another module while the game loads.
import { S, save, h, sfx, say, pip, confetti } from './core.js';
import { FINAL_SPELL, FINAL_SOUNDS, FINAL_VOCAB } from './finals.js';
import { GHOMES } from './gramdata.js';
import { PLACES as NPLACES, LOUDSOFT, FLOAT, LIVING } from './natureisle.js';
import { PLACES as UPLACES } from './numberisle.js';
import { shuffle } from './mathgen.js';
import { K_STORY, K_PHONICS } from './kahoot.js';
// Jan 1 2027: her five Cornerstone class stories. What each page says comes only from the teachers' Kahoot questions and answers.
const STORY_NOTES = {
  'The Ugly Duckling': ['🦢', ['Mama Duck sits on her nest to keep her eggs warm. The last egg is big. Mama Duck takes her ducklings to the farm.', 'The geese think the big duckling is ugly. The others are mean to him, so he runs away.', 'He is really a swan! The children throw bread to him.']],
  'Fun on a Hot Day': ['☀️', ['It is hot and sunny. Mom wants Rosa and Joe to stay indoors, because it is too hot outside.', 'Rosa does not want to stay home again. Rosa thinks of going to Uncle Jake’s house, and Joe calls him.', 'They swim in Uncle Jake’s pool to stay cool. Rosa hopes to swim there again tomorrow.']],
  'A Special Time': ['👨‍👧', ['Mr. Grimes’s family likes to eat and have fun. They are happy together.', 'Len and his dad hike. They rest by a big tree, and Dad tells a story to make Len smile.', 'Sam’s dad takes him to a baseball game. Tam and her mom play on the swings.']],
  'Who Woke Up?': ['🐓', ['Mike and Jim eat eggs and toast. The eggs come from Joe’s farm.', 'Jane gets milk from Bell. Bell eats hay. Jan rides Rose in the park.', 'Kate gets honey from the beehive. Joe collects eggs from the hens’ nests.']],
  'Playing Games': ['⚽', ['In soccer you kick a round ball and run fast. Dad holds the ball for his child to kick.', 'County fairs happen in June. People go on rides and eat treats.', 'Sue plays golf with a club.']],
};
const MORE_TIPS = { echo: ['Bats and dolphins use sound to find things. This is called echolocation.', 'Ultrasound is too high for our ears to hear.'],
  mill: ['Wood comes from trees. Wool comes from sheep. Leather comes from animal skin.', 'Erasers are made of rubber. Towels are made of cotton. A ping-pong ball is plastic.'],
  well: ['We measure lots of water in litres (L).', 'How much more? Take away. Altogether? Add. Pour from B into A: A gets more, B gets less.'] };
import { photoEl, hasPhoto, SCI_PHOTO } from './photos.js';

const st = () => (S.study = S.study || { st: {} });
export const hasSticker = id => !!(S.study && S.study.st && S.study.st[id]);
const plain = s => s.replace(/^[^A-Za-z0-9]+\s*/u, '');
const emo = s => (s.match(/^[^A-Za-z0-9]+/u) || [''])[0].trim();
const any = a => a[Math.floor(Math.random() * a.length)];

// ---------------------------------------------------------------- the four books
const WORD_TIPS = {
  8: ['A short vowel then a k sound is often ck: kick, black, rock, trick, stuck.', 'Short words often end in a double letter: add, class, spell, dress, full.'],
  9: ['Two letters, one sound: ch in chase and chest, sh in flash and push, th in thin and these, wh in while and white.', 'A magic e at the end makes the vowel say its name: chase, these, shine, white.'],
  10: ['Two letters side by side, and you hear both: st in stuck, cl in class, gl in glide, pl in place.', 'A magic e at the end makes the vowel say its name: stage, glide, place, while.'],
  11: ['Most words just add s: bells, ducks, bikes, eggs.', 'Words that end in s, sh, ch or x add es: boxes, dishes, wishes, dresses.'],
  12: ['Long a in the middle of a word is often ai: paint, pail, train, wait.', 'Long a at the end of a word is often ay: tray, hay, gray, away.'],
  13: ['Long e can be ee: teeth, sheep, sneeze, wheel.', 'Long e can be ea: beach, team, teach, speak.'],
  14: ['Long o can be oa: coach, loaf, float, soap, goat.', 'Long o can be ow: know, flow, throw. Sometimes just o: both, most.'],
  15: ['Review: words from Lessons 11 to 14. Any of these may be on the test.'],
};
const GRAM = {
  8: ['There is / There are', '🏘', ['One thing: there is. Two or more: there are.', 'Asking: Is there a…? Are there any…?']],
  9: ['my or mine', '🎒', ['my, your, his, her, our, their come before a thing: my bike.', 'mine, yours, his, hers, ours, theirs stand alone: The bike is mine.']],
  10: ['Whose is it?', '🧦', ['Whose asks who owns it.', 'One thing: It’s Tom’s. Two or more: They’re Tom’s.']],
  11: ['Comparing', '📏', ['Short words add -er and than: taller than.', 'Long words use more and than: more beautiful than. Than, not then!']],
  12: ['He, she, it: add s', '🏃', ['He, she, it or one name: add s. She plays. Tom reads.', 'I, you, we, they: no s. I play.']],
  13: ['Spelling with s, es, ies', '✏️', ['Add es after s, sh, ch, x, o: watches, goes.', 'A y after a consonant turns into ies: study → studies. have → has, do → does.']],
  14: ['don’t or doesn’t', '🙅', ['I, you, we, they: don’t.', 'He, she, it: doesn’t, and the verb has no s: He doesn’t play.']],
  15: ['Do or Does?', '❓', ['Do I, you, we, they…?', 'Does he, she, it…? The verb has no s after Does: Does Tom get up early?']],
};
let BOOKS = null;
function books() {
  if (BOOKS) return BOOKS;
  const lessons = [...new Set(FINAL_SPELL.flatMap(s => s.Ls))].sort((a, b) => a - b);
  const wordPages = lessons.map(L => {
    const words = FINAL_SPELL.filter(s => s.Ls.includes(L)), vocab = FINAL_VOCAB.filter(v => v.L === L);
    return { id: 'w' + L, title: FINAL_SOUNDS[L] ? `Lesson ${L}: ${FINAL_SOUNDS[L]}` : `Lesson ${L}`, icon: '🔤', tips: WORD_TIPS[L] || [],
      cards: words.map(s => ({ k: hasPhoto(s.w) ? s.w : null, e: '', label: s.w, sayIt: `${s.w}. ${s.ctx.replace('___', s.w)}` })),
      cardsTitle: '🔤 Spelling words: hear it, then spell it', extra: vocab.length ? ['📘 Vocabulary words: know what it means and use it', vocab.map(v => v.t.replace('___', v.w.toUpperCase()))] : null,
      q: () => { const s = any(words); return [s.ctx, shuffle([s.w, ...shuffle(words.filter(x => x.w !== s.w)).slice(0, 2).map(x => x.w)]), s.w]; } };
  });
  const gramPages = Object.entries(GRAM).map(([L, [title, icon, tips]]) => {
    const G = GHOMES.find(g => g.L === +L); if (!G) return null;
    const ex = G.items.slice(0, 2).map(([t, , a]) => /___/.test(t) ? t.replace('___', a.toUpperCase()) : a);
    return { id: 'g' + L, title, icon, tips: tips.slice(), extra: ['For example', ex], q: () => { const [t, o, a] = any(G.items); return [t, shuffle(o.slice()), a]; } };
  }).filter(Boolean);
  const numPages = UPLACES.map(P => ({ id: 'n:' + P.id, title: P.blurb, icon: P.pic, tips: [P.hint, ...(MORE_TIPS[P.id] || [])], extra: ['Say it with ' + P.who, P.hello || []],
    q: () => { const it = P.gen(); return [it[0], it[1].slice(), it[2]]; } }));
  const sorter = (list, tag) => list.map(([t, v]) => ({ k: SCI_PHOTO[plain(t)], e: emo(t), label: plain(t), tag: tag(v) }));
  const natPages = NPLACES.map(P => ({ id: 's:' + P.id, title: P.blurb, icon: P.pic, tips: [P.hint, ...(MORE_TIPS[P.id] || [])], extra: ['Say it with ' + P.who, P.hello || []],
    cards: P.id === 'band' ? sorter(LOUDSOFT, v => v) : P.id === 'farm' ? sorter(LIVING, v => v ? 'living' : 'non-living') : null,
    q: () => { const [t, o, a] = any(P.items); return [t, shuffle(o.slice()), a]; } }));
  natPages.push({ id: 's:float', title: 'Float or sink?', icon: '🛁', tips: ['Light things like wood, leaves and plastic bottles float.', 'Metal, stone and glass sink.'],
    cards: sorter(FLOAT, v => v), q: () => { const [t, v] = any(FLOAT); return [`Will ${plain(t)} float or sink?`, ['float', 'sink'], v]; } });
  wordPages.push({ id: 'wm', title: 'What the words mean', icon: '💬', tips: ['The test asks what your words mean. Read each one and say it in a sentence.'],
    extra: ['Word meanings', K_PHONICS.map(k => `${k.a}: ${k.d.toLowerCase()}`)], q: () => { const k = any(K_PHONICS); return [`Which word means: ${k.d}?`, shuffle(k.o.slice()), k.a]; } });
  const storyPages = Object.entries(STORY_NOTES).map(([s, [icon, tips]], i) => ({ id: 'c' + (i + 1), title: s, icon, tips,
    q: () => { const k = any(K_STORY.filter(x => x.s === s)); return [k.q, shuffle(k.o.slice()), k.a]; } }));
  BOOKS = [
    { id: 'word', name: 'Word Island', icon: '🔤', color: '#EF5B4C', pages: wordPages },
    { id: 'gram', name: 'Grammar Isle', icon: '✏️', color: '#4FB3D9', pages: gramPages },
    { id: 'num', name: 'Number Isle', icon: '🔢', color: '#7A5BA6', pages: numPages },
    { id: 'nat', name: 'Nature Isle', icon: '🌱', color: '#5DBA6B', pages: natPages },
    { id: 'story', name: 'Class Stories', icon: '📖', color: '#E8833A', pages: storyPages },
  ];
  return BOOKS;
}
const pageById = id => { for (const B of books()) { const p = B.pages.find(x => x.id === id); if (p) return [B, p]; } return [null, null]; };
export const pageExists = id => !!pageById(id)[1];
export const stickerCount = () => Object.keys((S.study && S.study.st) || {}).length;
export const pageCount = () => books().reduce((n, B) => n + B.pages.length, 0);

// ---------------------------------------------------------------- the screen
let ui = null, startAt = null;
export const STUDY = {
  id: 'study', title: '📚 Lighthouse Study', bg: 'linear-gradient(#F7E9CC, #EBD3A5)',
  enter(u) { ui = u; const p = startAt; startAt = null; if (p && pageExists(p)) showPage(p); else shelf(); },
};
export function openAt(pageId) { startAt = pageId || null; return STUDY; }

function shelf() {
  ui.clear();
  ui.stage.append(h('div', { class: 'st-shelf' },
    h('div', { class: 'prompt' }, '📚 Pick a book'),
    h('div', { class: 'st-books' }, ...books().map(B => { const got = B.pages.filter(p => hasSticker(p.id)).length;
      return h('button', { class: 'st-book', style: '--c:' + B.color, onclick: () => { sfx('pop'); book(B); } },
        h('span', { class: 'st-book-ic' }, B.icon), h('b', {}, B.name), h('small', {}, `⭐ ${got} / ${B.pages.length}`)); })),
    h('p', { class: 'st-note' }, '📖 Read a page → ✅ 3 questions → ⭐ sticker')));
}
function book(B) {
  ui.clear();
  ui.stage.append(h('div', { class: 'st-shelf' },
    h('div', { class: 'st-head', style: '--c:' + B.color }, h('button', { class: 'btn small paper', onclick: shelf }, '← Books'), h('b', {}, `${B.icon} ${B.name}`)),
    h('div', { class: 'st-pages' }, ...B.pages.map(p => h('button', { class: 'st-pg' + (hasSticker(p.id) ? ' done' : ''), onclick: () => { sfx('pop'); showPage(p.id); } },
      h('span', {}, p.icon), h('b', {}, p.title), h('i', {}, hasSticker(p.id) ? '⭐' : '☆'))))));
}
function cardEl(c) {
  const el = h('button', { class: 'st-card' + (c.k || c.e ? '' : ' nopic'), onclick: () => { sfx('tap'); if (c.sayIt || c.label) say(c.sayIt || c.label, { force: true, rate: 0.8 }); } },
    c.k ? photoEl(c.k, c.e) : c.e ? h('span', { class: 'ph-emo' }, c.e) : h('span', { class: 'st-hear' }, '🔊'), h('b', {}, c.label), c.tag ? h('small', { class: 'st-tag t-' + c.tag.replace(/\W/g, '') }, c.tag) : '');
  return el;
}
function showPage(id) {
  const [B, p] = pageById(id); if (!p) return shelf();
  ui.clear();
  const tips = p.tips.length ? h('div', { class: 'st-tips' }, ...p.tips.map(t => h('p', {}, '💡 ', t))) : '';
  ui.stage.append(h('div', { class: 'st-page', style: '--c:' + B.color },
    h('div', { class: 'st-head' }, h('button', { class: 'btn small paper', onclick: () => book(B) }, `← ${B.name}`), h('b', {}, `${p.icon} ${p.title}`), hasSticker(p.id) ? h('span', { class: 'st-star' }, '⭐') : ''),
    tips,
    p.cards && p.cardsTitle ? h('div', { class: 'wl-tag sp' }, p.cardsTitle) : '',
    p.cards ? h('div', { class: 'st-cards' }, ...p.cards.map(cardEl)) : '',
    p.extra && p.extra[1].length ? h('div', { class: 'st-extra' }, h('b', {}, p.extra[0]), ...p.extra[1].map(t => h('p', {}, t))) : '',
    h('button', { class: 'btn green big', onclick: () => check(B, p) }, hasSticker(p.id) ? '✅ Check again' : '✅ 3 questions → ⭐')));
}
// the check: 3 questions; all 3 right gives the sticker. A miss shows the right answer, then she can try a new set.
function check(B, p) {
  ui.clear(); sfx('pop');
  const qs = []; const seen = new Set(); for (let k = 0; k < 30 && qs.length < 3; k++) { const q = p.q(); if (!seen.has(q[0])) { seen.add(q[0]); qs.push(q); } }
  let i = 0, right = 0;
  const dots = h('div', { class: 'progress-dots' }, ...qs.map(() => h('i'))), host = h('div', { class: 'st-q' });
  ui.stage.append(h('div', { class: 'st-page', style: '--c:' + B.color }, h('div', { class: 'st-head' }, h('b', {}, `${p.icon} ${p.title}`)), dots, host));
  const next = () => {
    if (i >= qs.length) return done();
    const [q, opts, ans, sayIt] = qs[i]; host.innerHTML = '';
    const optEls = opts.map(o => h('button', { class: 'btn paper st-opt', onclick: () => pickIt(o) }, o));
    host.append(h('p', { class: 'st-qt' }, q.replace('___', '_____'), sayIt ? h('button', { class: 'ex-say', onclick: () => say(sayIt, { force: true, rate: 0.8 }) }, '🔊') : ''), h('div', { class: 'st-opts' }, ...optEls));
    let answered = false;
    function pickIt(o) {
      if (answered) return; answered = true; const ok = o === ans;
      // Jan 1 2027 (Frank): right and wrong must be easy to see: bold colours, a ✓ or ✗ on the buttons, and a line saying which
      optEls.forEach(e => { const t = e.textContent; e.classList.add('done'); if (t === ans) { e.classList.add('right'); e.prepend(h('span', { class: 'st-mark' }, '✓')); } else if (t === o) { e.classList.add('wrong'); e.prepend(h('span', { class: 'st-mark' }, '✗')); } });
      host.append(h('div', { class: 'st-verdict ' + (ok ? 'ok' : 'no') }, ok ? '✓ Right!' : `✗ Not quite. The answer is: ${ans}`));
      dots.children[i].classList.add(ok ? 'ok' : 'oops'); sfx(ok ? 'good' : 'bad'); if (ok) right++;
      i++; setTimeout(next, ok ? 1100 : 2600);
    }
  };
  const done = () => {
    host.innerHTML = ''; const pass = right === qs.length, first = pass && !hasSticker(p.id);
    if (pass) { st().st[p.id] = Date.now(); save(); sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 50); }
    host.append(h('div', { class: 'st-result' }, h('div', { class: 'big-emoji' }, pass ? '⭐' : '📖'),
      h('h2', {}, pass ? (first ? 'A new sticker!' : 'All right again!') : `${right} / ${qs.length}. Read the page, then try again!`),
      h('div', { style: { display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' } },
        h('button', { class: 'btn paper', onclick: () => showPage(p.id) }, '📖 The page'),
        pass ? h('button', { class: 'btn green', onclick: () => book(B) }, 'Next page') : h('button', { class: 'btn green', onclick: () => check(B, p) }, 'Try again'))));
    if (first) pip(`⭐ ${stickerCount()} stickers in your Study!`, { mood: 'happy' });
  };
  next();
}
