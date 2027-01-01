// DETECTIVE'S OFFICE — reading cases (title, author, character, setting, plot) plus science and maths cases.
import { S, setShelf, h, sfx, say, pip, mark, setQ, REPLAY, addBricks, giveCoins, burst, shake, cheer, wait, speakBtn } from '../core.js';
import { STORIES, TERMS, STORY_QS } from '../data.js';
import { menu, playRound } from '../shell.js';
import { askChoice } from '../widgets.js';
import { shuffle, pick } from '../mathgen.js';
import { natureQ, numberQ, askQ, storyQ } from '../finalmix.js';
import { K_STORY } from '../kahoot.js';
// Jan 1 2027: her five Cornerstone class stories, with the teachers' own Kahoot questions (34)
const CLASS = ['The Ugly Duckling', 'Fun on a Hot Day', 'A Special Time', 'Who Woke Up?', 'Playing Games'];
const CPIC = { 'The Ugly Duckling': '🦢', 'Fun on a Hot Day': '☀️', 'A Special Time': '👨‍👧', 'Who Woke Up?': '🐓', 'Playing Games': '⚽' };
const kqOf = s => K_STORY.filter(k => k.s === s), knownK = k => (S.items['kc:' + k.n] || { box: 0 }).box >= 1;

const ASK = {
  title: ['Find the TITLE.', 'The title is the name of the story.'],
  author: ['Find the AUTHOR.', 'The author is the person who wrote the story.'],
  character: ['Find a CHARACTER.', 'A character is a person or animal in the story.'],
  setting: ['Find the SETTING.', 'The setting is where the story happens.'],
  plot: ['What is the PLOT?', 'The plot is what happens in the story.'],
};

export default {
  id: 'detective', dark: true, title: "Detective's Office — Cases",
  bg: 'linear-gradient(#3F3560 0 30%, #5B4C86 30% 62%, #7A5236 62% 64%, #9C6B45 64%)',
  enter(ui) { finalsMenu(ui); },
};
// ---------- this term (Dec 29, Frank): cases from every finals subject. Reading cases use new stories built from her
// Lesson 8–15 words (her five class stories can join once we have them); Science and Maths cases use the islands' questions.
const CASES = [
  { title: 'The Swan at the Pond', author: 'Mia Lee', color: '#3B8FC4', text: 'It is a cold day. [c:Ben] and his sister [c:Ivy] walk [s:to the pond]. Ben shivers in the wind. A white swan swims in the water. Ivy throws some bread, but it floats away. The swan chases the bread and eats it. Ben and Ivy laugh.',
    plot: ['Ben and Ivy feed a swan at the pond.', 'Ben and Ivy swim in the pond.', 'A swan chases Ben home.'],
    qs: [['What is the weather like?', 'cold', ['hot', 'rainy']], ['Who throws the bread?', 'Ivy', ['Ben', 'the swan']]] },
  { title: 'The Goat and the Soap', author: 'Tom Hill', color: '#5DBA6B', text: '[c:Grandpa] washes his truck [s:on the farm]. He uses a big bar of soap. His goat [c:Billy] grabs the soap and runs! Grandpa chases him. Billy gets stuck in the mud. Now both of them need a bath!',
    plot: ['A goat takes the soap and gets stuck in the mud.', 'Grandpa buys a new truck.', 'A goat helps Grandpa wash the truck.'],
    qs: [['What does Billy grab?', 'the soap', ['the truck', 'a ball']], ['Where does Billy get stuck?', 'in the mud', ['in a tree', 'in the truck']]] },
  { title: 'Soccer Day', author: 'Amy Chen', color: '#E8833A', text: '[c:Coach Kim] and her team play soccer [s:at the park]. [c:Leo] kicks the ball very hard. It flies over the net! The team looks for the ball. They find it in the middle of a bush. Then Leo kicks again, and he scores!',
    plot: ['Leo kicks the ball away, the team finds it, and then he scores.', 'The team plays soccer in the rain.', 'Coach Kim loses her hat.'],
    qs: [['What game does the team play?', 'soccer', ['baseball', 'tag']], ['Where do they find the ball?', 'in a bush', ['in the pond', 'on the net']]] },
  { title: 'The Busy Bees', author: 'Sam Park', color: '#FFC94A', text: '[c:Lily] visits [c:Aunt May] [s:at the farm]. There is a beehive by the barn. The bees buzz and fly to the flowers. Aunt May gives Lily warm bread with honey. "The bees made this honey!" she says.',
    plot: ['Lily visits the farm and eats bread with honey from the bees.', 'Lily runs away from the bees.', 'Aunt May bakes a cake for the bees.'],
    qs: [['Where do the bees live?', 'in a beehive', ['in the house', 'in a nest']], ['What does Lily eat?', 'bread with honey', ['a goat cheese', 'an apple']]] },
  { title: 'The Lost Hen', author: 'Nina Ho', color: '#7A5BA6', text: 'It is night [s:in the barn]. The chickens sleep on the roost. But [c:Hattie] the hen is not there! [c:Farmer Joe] looks for her with a flashlight. He finds Hattie in a box. She is sitting on five eggs!',
    plot: ['Farmer Joe looks for Hattie and finds her with her eggs.', 'Hattie flies to the moon.', 'Farmer Joe sells the eggs at a shop.'],
    qs: [['Where do the chickens sleep?', 'on the roost', ['in a box', 'in the house']], ['What is Hattie sitting on?', 'five eggs', ['a flashlight', 'the roost']]] },
];
const DEF = { title: 'the name of the story', author: 'the person who wrote the story', character: 'a person or animal in the story', setting: 'where and when the story happens', plot: 'what happens in the story' };
const DARK = t => h('span', { style: { color: '#fff', textShadow: '0 2px 0 #2E2A4F' } }, t);
const solved = C => { const r = S.items['dcase:' + C.title]; return r && r.box >= 1; };
function finalsMenu(ui) {
  setShelf(false);
  const n = CASES.filter(solved).length;
  menu(ui, DARK('Pick a case!'), [
    ...CLASS.map(s => { const qs = kqOf(s), k = qs.filter(knownK).length; return { name: s, desc: 'Class story', pic: CPIC[s], color: '#FFE7B8', count: [k, qs.length], countText: `${k}/${qs.length} questions`, go: () => classCase(ui, s) }; }),
    { name: 'Story detective', desc: 'Title, author, character, setting, plot', pic: '📖', count: [n, CASES.length], countText: `${n}/${CASES.length} stories solved`, go: () => readCase(ui) },
    { name: 'Science case', desc: 'Sound and things that are not alive', pic: '🔬', color: '#CFE8FF', go: () => isleCase(ui, 'sci') },
    { name: 'Maths case', desc: 'Capacity, × and ÷, word problems', pic: '🧮', color: '#FFE07A', go: () => isleCase(ui, 'ma') },
    { name: 'Story words', desc: 'What does each word mean?', pic: '🕵️', color: '#E2D7F5', go: () => storyWords(ui) },
    { name: 'Midterm shelf', desc: 'Old cases and detective words', pic: '📦', color: '#E9E4D6', noTrack: true, go: () => { setShelf(true); OLD.enter(ui); } },
  ]);
  pip('Read carefully. Find the clues!');
}
function classCase(ui, s) {
  const qs = kqOf(s), list = [...shuffle(qs.filter(k => !knownK(k))), ...shuffle(qs.filter(knownK))];
  playRound(ui, { n: list.length, again: () => classCase(ui, s), ask: (i, host) => askQ(host, storyQ(list[i])) });
}
// one story: find its title, author, a character and the setting in the book, then its plot and two questions
function readCase(ui) {
  const C = [...CASES.filter(c => !solved(c)), ...shuffle(CASES.filter(solved))][0], steps = [...['title', 'author', 'character', 'setting'].map(role => ({ role })), { plot: 1 }, ...C.qs.map(q => ({ q }))];
  let view = null, right = 0;   // a story counts as solved with at most one slip
  playRound(ui, { n: steps.length, again: () => readCase(ui), ask: async (i, host) => {
    if (!view) view = caseView(C); host.append(view.el);
    const st = steps[i]; let ok;
    if (st.role) { setQ('dfind', { title: C.title, role: st.role }, `${C.title}: find the ${st.role}`); ok = await findTask(host, view, C, st.role); }
    else ok = await caseAsk(host, C, st.plot ? null : st.q);
    if (ok) right++; if (i === steps.length - 1) mark('dcase:' + C.title, true, right >= steps.length - 1);
    return ok;
  } });
}
const caseQ_ = (C, q) => q ? { prompt: `🔎 ${q[0]}`, options: [q[1], ...q[2]], answer: q[1], id: `dq:${C.title}:${q[0]}` } : { prompt: '🔎 What is the PLOT? What happens in the story?', options: C.plot, answer: C.plot[0], id: `dq:${C.title}:plot` };
function caseAsk(host, C, q) {
  const o = caseQ_(C, q); setQ('dask', { title: C.title, q }, `${C.title}: ${o.prompt.slice(3)}`);
  return askChoice(host, { ...o, options: shuffle(o.options.slice()), long: true, hint: q ? 'Read the story again.' : 'The plot is ' + DEF.plot + '.' });
}
REPLAY.dask = (host, d) => { const C = CASES.find(c => c.title === d.title); host.append(caseView(C).el); return caseAsk(host, C, d.q); };
REPLAY.dfind = (host, d) => { const C = CASES.find(c => c.title === d.title); const v = caseView(C); host.append(v.el); return findTask(host, v, C, d.role); };
// science and maths cases: six questions from the Nature Isle and Number Isle places
function isleCase(ui, sub) {
  const qs = []; for (let k = 0; qs.length < 6 && k < 40; k++) { const q = sub === 'sci' ? natureQ() : numberQ(); if (!qs.some(x => x.label === q.label)) qs.push(q); }
  playRound(ui, { n: qs.length, again: () => isleCase(ui, sub), ask: (i, host) => { host.append(h('div', { class: 'wl-tag vo' }, sub === 'sci' ? '🔬 Science case' : '🧮 Maths case')); return askQ(host, qs[i]); } });
}
function storyWords(ui) {
  const ks = Object.keys(DEF), qs = shuffle([...ks, ...ks]).slice(0, 8);
  playRound(ui, { n: qs.length, again: () => storyWords(ui), ask: (i, host) => {
    const t = qs[i];
    return i % 2 ? askChoice(host, { prompt: `What is the <b>${t}</b>?`, speech: `What is the ${t}?`, options: shuffle(ks.map(k => DEF[k])).filter(d => d !== DEF[t]).slice(0, 2).concat(DEF[t]), answer: DEF[t], id: 'sw:' + t + ':def', long: true })
      : askChoice(host, { prompt: `${cap(DEF[t])} is the…`, speech: `${DEF[t]}. What is it called?`, options: shuffle(ks.filter(k => k !== t)).slice(0, 2).concat(t), answer: t, id: 'sw:' + t });
  } });
}
const OLD = {
  enter(ui) {
    menu(ui, h('span', { style: { color: '#fff', textShadow: '0 2px 0 #2E2A4F' } }, 'New cases!'), [
      { name: 'Solve a case', desc: 'Read a story. Find the clues.', pic: '🔎', go: () => round(ui) },
      { name: 'Detective words', desc: 'Title, author, character, setting', pic: '🕵️', go: () => terms(ui) },
      { name: '← This term', desc: 'Letter cases', pic: '✨', color: '#FFE07A', noTrack: true, go: () => finalsMenu(ui) },
    ]);
  },
};

function round(ui) {
  const two = shuffle(STORIES).slice(0, 2);
  const steps = two.flatMap(st => [...shuffle(['title', 'author', 'character', 'setting']).slice(0, 3).map(role => ({ st, role })), ...shuffle(STORY_QS[st.title]).slice(0, 2).map(q => ({ st, q }))]);
  let shown = null, view = null;
  playRound(ui, { n: steps.length, again: () => round(ui), ask: (i, host) => {
    const { st, role, q } = steps[i];
    if (shown !== st) { shown = st; view = caseView(st); }
    host.append(view.el);
    if (q) { setQ('detq', { title: st.title, q }, `${st.title}: ${q[0]}`); view.finds.forEach(f => f.classList.remove('nope')); return askChoice(host, { prompt: `🔎 ${q[0]}`, options: q.slice(1), answer: q[1], id: 'det:q:' + q[0], hint: 'Read the story again.', onRight: async () => { addBricks('detective'); await wait(500); } }); }
    setQ('detfind', { title: st.title, role }, `${st.title}: find the ${role}`); return findTask(host, view, st, role);
  } });
}
REPLAY.detq = (host, d) => { const st = STORIES.find(s => s.title === d.title); const view = caseView(st); host.append(view.el); const q = d.q;
  return askChoice(host, { prompt: `🔎 ${q[0]}`, options: q.slice(1), answer: q[1], id: 'det:q:' + q[0], hint: 'Read the story again.' }); };
REPLAY.detfind = (host, d) => { const st = STORIES.find(s => s.title === d.title); const view = caseView(st); host.append(view.el); return findTask(host, view, st, d.role); };
function terms(ui) {
  const qs = shuffle([...TERMS, ...TERMS]).slice(0, 6);
  playRound(ui, { n: qs.length, again: () => terms(ui), ask: (i, host) => {
    const t = qs[i], flip = i % 2;
    return flip ? askChoice(host, { prompt: `What is the <b>${t.term}</b>?`, speech: `What is the ${t.term}?`, options: TERMS.map(x => x.def), answer: t.def, id: 'term:' + t.term + ':def', onRight: async () => { addBricks('detective'); await wait(300); } })
      : askChoice(host, { prompt: `${cap(t.def)} is the…`, speech: `${t.def}. What is it called?`, options: TERMS.map(x => x.term), answer: t.term, id: 'term:' + t.term, onRight: async () => { addBricks('detective'); await wait(300); } });
  } });
}
const cap = s => s[0].toUpperCase() + s.slice(1);

function caseView(st) {
  const finds = [];
  const f = (txt, role) => { const s = h('span', { class: 'findable', 'data-role': role }, txt); finds.push(s); return s; };
  const book = h('div', { class: 'book', style: { background: st.color } }, h('div', { class: 't' }, f(st.title, 'title')), h('div', { style: { fontSize: '64px' } }, '📖'), h('div', { class: 'a' }, 'by ', f(st.author, 'author')));
  const page = h('div', { class: 'page magnifier-cursor' });
  st.text.split(/(\[[cs]:[^\]]+\])/).forEach(part => {
    const m = part.match(/^\[([cs]):([^\]]+)\]$/);
    if (m) page.append(f(m[2], m[1] === 'c' ? 'character' : 'setting'));
    else part.split(/(\s+)/).forEach(w => { if (!w.trim()) page.append(w); else page.append(f(w, 'none')); });
  });
  book.classList.add('magnifier-cursor');
  const el = h('div', { class: 'case' }, book, page);
  return { el, finds };
}

function findTask(host, view, st, role) {
  return new Promise(res => {
    const [q, def] = ASK[role]; let first = true, done = false;
    const prompt = h('div', { class: 'prompt', style: { color: '#fff', textShadow: '0 2px 0 #2E2A4F' } }, speakBtn(q), q);
    host.prepend(prompt); say(q);
    view.finds.forEach(s => s.classList.remove('nope'));
    const handler = async e => {
      const s = e.currentTarget; if (done || s.classList.contains('found')) return;
      if (s.dataset.role === role) {
        done = true; s.classList.add('found'); sfx('good'); burst(s, cheer()); mark(`det:${role}`, true, first); if (first) { giveCoins(1, s); addBricks('detective'); }
        await say(`${s.textContent} is the ${role}. ${def}`); cleanup(); res(first);
      } else {
        sfx('bad'); s.classList.add('nope'); shake(s); setTimeout(() => s.classList.remove('nope'), 700);
        if (first) mark(`det:${role}`, false, true, s.textContent); first = false; pip(def);
      }
    };
    view.finds.forEach(s => s.addEventListener('click', handler));
    const cleanup = () => view.finds.forEach(s => s.removeEventListener('click', handler));
  });
}
