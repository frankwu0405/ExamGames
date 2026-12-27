// PRINTABLE MOCK PAPERS (Dec 26, for Frank's lesson): the three Exam Hall papers in their real layout, an answer key for
// each, and a quick-tips sheet. A new set every time the page opens. Built as its own page: Qin/print-papers.html.
import { HALL } from './examhall.js'; import { S, h } from './core.js'; import { T } from './town3d.js';
const NAMES = { en: 'English', ma: 'Math', sci: 'Science' };
const TIPS = {
  en: [['There is / There are', 'One thing: there is. Two or more: there are. Asking: Is there a…? Are there any …s?'],
    ['my / mine', 'my, your, his, her, our, their + a thing (my bike). mine, yours, his, hers, ours, theirs stand alone at the end (The bike is mine).'],
    ['Whose…?', 'Whose asks who owns it. One thing: It’s Tom’s. Two or more: They’re Tom’s.'],
    ['Comparing', 'Short words add -er + than (taller than). Long words use more + than (more beautiful than). Than, not then.'],
    ['He, she, it, one name', 'Add s (plays). Add es after s, sh, ch, x, o (watches, goes). y turns into ies (flies). have → has, do → does.'],
    ['don’t / doesn’t', 'I, you, we, they: don’t. He, she, it: doesn’t, and the verb loses its s (He doesn’t play).'],
    ['Do / Does questions', 'Does he…? Does she…? The verb has no s after Does (Does Tom get up early?).'],
    ['Long vowel spelling', 'Long a: ai in the middle (rain, paint), ay at the end (play, tray). Long e: ee or ea (teeth, beach).']],
  ma: [['× means equal groups', '3 groups of 5 is 5 + 5 + 5, which is 3 × 5 = 15.'],
    ['÷ means sharing or grouping', 'Share 12 among 3 friends: 12 ÷ 3 = 4 each. Groups of 2 from 8: 8 ÷ 2 = 4 groups.'],
    ['Which sign?', '“In all”, “each has”, “groups of” → ×. “Shares equally”, “how many in each”, “how many groups” → ÷.'],
    ['Word problems', 'Understand, plan, answer, check. Write the number sentence first, then the answer with its word (15 eggs).'],
    ['Times tables 2, 5, 10', 'The 2s are even. The 5s end in 5 or 0. The 10s end in 0.'],
    ['Capacity', 'A bigger container holds more. Count the cups it fills to compare.']],
  sci: [['Sound', 'Sounds are made when things vibrate. We hear with our ears. Far away sounds are softer, close sounds are louder.'],
    ['Loud and soft', 'Loud: thunder, a siren, a drum. Soft: a whisper, leaves, a clock ticking. Noisy places have lots of sound, quiet places have little.'],
    ['Living or non-living', 'Living things grow, need food and water, breathe and have babies. A car, a rock, a cloud and a toy are non-living.'],
    ['Float or sink', 'Light things like wood, leaves and plastic bottles float. Metal, stone and glass sink.'],
    ['Materials', 'Cotton and wood come from plants. Wool and leather come from animals. Metal, glass and plastic do not come from living things.'],
    ['Describing things', 'We sort things by size, shape, colour and texture. Texture is how something feels: soft, rough, smooth.']],
};
function blankCopy(sheet) {
  const c = sheet.cloneNode(true);
  c.querySelectorAll('.ex-end, .ex-top, button.btn').forEach(e => e.remove());
  c.querySelectorAll('input.ex-blank').forEach(e => { const sp = document.createElement('span'); sp.className = 'pp-line'; sp.style.width = e.style.width || '64px'; e.replaceWith(sp); });
  c.querySelectorAll('.ex-say').forEach(e => { const sp = document.createElement('span'); sp.className = 'pp-say'; sp.textContent = '(listen)'; e.replaceWith(sp); });
  c.querySelectorAll('.ex-line').forEach(e => { e.innerHTML = ''; e.classList.add('pp-write'); });
  c.querySelectorAll('.ex-opt').forEach(e => e.classList.remove('on', 'want'));
  c.querySelectorAll('img').forEach(e => { e.loading = 'eager'; });   // photos must be loaded before printing
  c.querySelectorAll('.ex-ins span:first-child').forEach(e => { e.textContent = e.textContent.replace(' Tap the words.', ' Write the sentence on the line.'); });
  c.querySelectorAll('.ex-meta u').forEach((u, i) => { u.textContent = ''; u.classList.add('pp-fill'); });
  return c;
}
const ansOf = s => s.b ? s.b[0] : s.pair ? s.pair.join(' × ') : s.c ? [].concat(s.ans).join(', ') : s.o ? s.ans + (s.end || '') : null;
function keyFor(id, paper) {
  const k = h('div', { class: 'pp-key' }, h('h2', {}, `Answer key: ${NAMES[id]} practice paper`));
  for (const sec of paper.secs) {
    const ol = h('ol', {}); sec.items.forEach(it => { const say = it.segs.find(s => s && s.say), ans = it.segs.map(s => s && typeof s === 'object' ? ansOf(s) : null).filter(Boolean);
      ol.append(h('li', {}, say ? h('span', { class: 'pp-read' }, `Read: “${say.say}” `) : '', ans.join('  ·  '))); });
    k.append(h('div', { class: 'pp-ksec' }, h('b', {}, `${sec.name ? sec.name + ': ' : ''}${sec.ins}`, h('span', {}, ` (${sec.pts})`)), ol));
  }
  return k;
}
function tipsSheet() {
  return h('div', { class: 'pp-tips' }, h('h2', {}, 'Quick tips to go over after marking'),
    h('p', { class: 'pp-how' }, 'Mark each paper with its key, then look at the sections she lost points on and go over the tips for them. In the game, each island’s Town Hall has a 2-minute drill for the same lesson.'),
    ...Object.entries(TIPS).map(([id, list]) => h('div', { class: 'pp-tsec' }, h('h3', {}, NAMES[id]), ...list.map(([t, d]) => h('p', {}, h('b', {}, t + ': '), d)))));
}
window.addEventListener('DOMContentLoaded', () => { try { build(); } catch (e) { document.body.append(h('pre', { style: { background: '#fff', padding: '12px' } }, 'Could not build the papers: ' + (e && e.stack || e))); } });
function build() {
  S.name = '';
  const stage = h('div', { class: 'stage' }); document.body.append(stage); document.body.classList.add('pp-body'); document.documentElement.style.overflow = 'auto'; document.documentElement.style.height = 'auto';
  const ui = { stage, bg: null, setTitle() {}, clear: () => { stage.innerHTML = ''; }, home() {}, leave() {} };
  HALL.enter(ui);
  const papers = [], keys = [];
  for (const id of ['en', 'ma', 'sci']) { T.examStart(id); const P = T.examPaper(); papers.push(blankCopy(P.sheet)); keys.push(keyFor(id, P)); }
  stage.innerHTML = '';
  const bar = h('div', { class: 'pp-bar' }, h('b', {}, 'Pebble Town practice papers'), h('span', {}, 'A new set every time you open this page. Papers first, then the answer keys and the tips.'),
    h('button', { class: 'btn green', onclick: () => print() }, '🖨 Print'), h('button', { class: 'btn paper', onclick: () => location.reload() }, 'New set'));
  const out = h('div', { class: 'pp-out' });
  papers.forEach((p, i) => { if (i) out.append(h('div', { class: 'pp-break' })); out.append(p); });
  keys.forEach(k => { out.append(h('div', { class: 'pp-break' }), k); });
  out.append(h('div', { class: 'pp-break' }), tipsSheet());
  stage.append(bar, out);
}
