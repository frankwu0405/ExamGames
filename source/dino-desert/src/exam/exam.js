// OLD QUILL'S TENT: the mock exam (Frank, 25 Dec). Old Quill was the Desert King's royal scribe; she wrote the Royal Exam that
// every rider in the kingdom had to sit. The King says riders only need to fight, so he tore up her scrolls, and she ran off
// to a tent on the sand flats. She writes Lemon a fresh paper every time, laid out like his real exam, and marks it out of 100.
// English follows Lemon's own Grade 3 English paper (same sections and points). Maths and Science follow the style of the
// Grade 4 papers Frank sent, until Lemon's own maths and science pages come. Papers in progress are saved; the last 20 marked
// papers (score, sections, what was missed, the writing) are kept for the grown-ups' settings, where the computer's estimates
// for the writing and the own sentences can be changed.
import { h, card } from '../engine/core.js';
import { sound } from '../engine/sound.js';
import { englishPaper } from './en.js';
import { sciencePaper } from './sci.js';
import { mathsPaper } from './ma.js';
import { markSeg, markOwn, markEssay, sentenceForm } from './kit.js';
import { CSS } from './style.js';

export const PAPERS = [
  { id: 'en', name: 'English', icon: '📖', grade: 'GRADE 3 ENGLISH', make: englishPaper },
  { id: 'ma', name: 'Maths', icon: '🔢', grade: 'GRADE 3 MATHS', make: mathsPaper },
  { id: 'sci', name: 'Science', icon: '🔬', grade: 'GRADE 3 SCIENCE', make: sciencePaper },
];
const SEALS = [[90, 'gold', 'Gold seal'], [80, 'silver', 'Silver seal'], [70, 'bronze', 'Bronze seal']];
export const sealOf = n => SEALS.find(s => n >= s[0]) || null;
const st = sv => (sv.exam = sv.exam || { runs: [], best: {}, miss: {}, draft: {} });
const fmt1 = n => String(Math.round(n * 2) / 2);
const dayStr = () => new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
let styled = false;
const addStyle = () => { if (styled) return; styled = true; document.head.append(h('style', {}, CSS)); };
const speak = t => { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = .75; u.lang = 'en-US'; speechSynthesis.speak(u); } catch { } };

let root = null, ctx = null;
const close = () => { if (root) root.remove(); root = null; try { speechSynthesis.cancel(); } catch { } };

// ---------------------------------------------------------------- the tent
export async function openExam(sv, keep, { onClose, who = 'Lemon', direct } = {}) {
  addStyle(); const E = st(sv); ctx = { sv, keep, onClose, who };
  if (!E.met) { E.met = 1; keep();
    await card({ kick: 'The sand flats', title: 'Old Quill\u2019s tent',
      text: `An old Protoceratops peeks out of a tent, ink on her beak. \u201cI was the King\u2019s scribe. I wrote the Royal Exam for every rider in the kingdom. The King tore up my scrolls. He says riders only need to fight.\u201d She holds out a quill. \u201cEvery paper I write is new, just like your real exam at school, and I mark it out of 100. Show the King what a thinking rider can do, ${who}.\u201d`,
      go: 'Into the tent' }); }
  const P = direct && PAPERS.find(p => p.id === direct); if (P) return start(P);
  front();
}
function shell(...kids) { close(); root = h('div', { class: 'exam' }, ...kids); document.body.append(root); root.scrollTop = 0; return root; }
function front() {
  const E = st(ctx.sv);
  shell(h('div', { class: 'ex-tent' },
    h('div', { class: 'ex-tenthead' }, h('button', { class: 'mbtn', onclick: () => { close(); ctx.onClose && ctx.onClose(); } }, '← Back to the map'), h('b', {}, 'Old Quill\u2019s tent')),
    h('div', { class: 'ex-quill' }, h('div', { class: 'ex-quillpic' }, '🦕📜'), h('p', {}, E.runs.length ? pickLine(E) : '\u201cPick a paper. Read every question slowly, and check your answers before you hand it in.\u201d')),
    h('div', { class: 'ex-cards' }, ...PAPERS.map(P => { const best = E.best[P.id], d = E.draft[P.id], seal = best != null && sealOf(best), runs = E.runs.filter(r => r.id === P.id);
      return h('div', { class: 'ex-card' }, h('div', { class: 'ex-card-ic' }, P.icon), h('b', {}, P.name),
        h('small', {}, runs.length ? `Best ${fmt1(best)} · last ${fmt1(runs[0].score)} · ${runs.length} paper${runs.length > 1 ? 's' : ''}` : 'Not tried yet'),
        seal ? h('span', { class: 'ex-seal ' + seal[1] }, seal[2]) : h('span', { class: 'ex-seal none' }, '70 for a seal'),
        d ? [h('button', { class: 'go small', onclick: () => { sound('pop'); draw(d); } }, `Carry on (${answered(d)} done)`), h('button', { class: 'linkish', onclick: () => { if (confirm('Throw away this paper and start a new one?')) { delete E.draft[P.id]; ctx.keep(); start(P); } } }, 'Start a new paper')]
          : h('button', { class: 'go small', onclick: () => { sound('start'); start(P); } }, 'New paper')); })),
    h('p', { class: 'ex-small' }, 'Every paper is different. 70 earns a bronze seal, 80 silver, 90 gold.')));
}
function pickLine(E) { const b = Math.max(...Object.values(E.best)); return b >= 90 ? '\u201cThe King heard about your gold seal. He roared so loud the sand shook! Another paper?\u201d' : b >= 80 ? '\u201cSilver! The King\u2019s own guards never scored that. Can you reach 90?\u201d' : '\u201cEvery paper is new. Look at the red marks, then try again. You\u2019re getting closer.\u201d'; }

// ---------------------------------------------------------------- making a paper
function start(P) {
  const E = st(ctx.sv), miss = new Set(E.miss[P.id] || []);
  const secs = P.make(miss).map(s => ({ ...s, pts: s.items.reduce((n, it) => n + it.segs.reduce((m, g) => m + (g && typeof g === 'object' && g.pts || 0), 0), 0) }));
  const paper = { id: P.id, at: Date.now(), secs, ans: {} };
  E.draft[P.id] = paper; ctx.keep(); draw(paper);
}
const segsOf = paper => { const out = []; paper.secs.forEach((s, si) => s.items.forEach((it, ii) => it.segs.forEach((g, gi) => { if (g && typeof g === 'object' && g.pts) out.push({ id: `${si}.${ii}.${gi}`, g, s, it }); }))); return out; };
const answered = paper => segsOf(paper).filter(x => { const v = paper.ans[x.id]; return v && (typeof v === 'string' ? v.trim() : (v.text || v.eq || v.ans)); }).length + ' of ' + segsOf(paper).length;

// ---------------------------------------------------------------- the paper on screen (res: the marks, once handed in)
let saveT = 0;
function draw(paper, res) {
  const P = PAPERS.find(p => p.id === paper.id), E = st(ctx.sv), marked = !!res;
  const put = (id, v) => { paper.ans[id] = v; clearTimeout(saveT); saveT = setTimeout(ctx.keep, 700); };
  const sheet = h('div', { class: 'ex-paper' + (marked ? ' marked' : '') });
  sheet.append(h('div', { class: 'ex-head' }, h('div', { class: 'ex-crest' }, '🦕'), h('div', {}, h('div', { class: 'ex-school' }, 'OLD QUILL\u2019S SCROLL SCHOOL'), h('div', { class: 'ex-title' }, `${P.grade} Final Exam (practice), Semester 1, 2026-2027`))),
    h('div', { class: 'ex-meta' }, h('span', {}, 'Date: ', h('u', {}, new Date(paper.at).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }))), h('span', {}, 'Class: ', h('u', {}, 'Dino Valley')), h('span', {}, 'Name: ', h('u', {}, ctx.who))),
    scoreBox(E, P.id, res ? res.total : null));
  paper.secs.forEach((s, si) => {
    const sec = h('section', { class: 'ex-sec' });
    if (s.part) sec.append(h('h3', { class: 'ex-part' }, s.part));
    if (s.story) sec.append(h('h4', { class: 'ex-story' }, s.story));
    const got = res && res.secs[si], ptsTxt = s.pts ? h('span', { class: 'ex-pts' }, got ? h('b', { class: 'red' }, fmt1(got.got)) : h('span', { class: 'ex-gap' }), ` / ${s.pts}`) : null;
    if (s.sub || s.ins) sec.append(h('div', { class: 'ex-ins' }, h('span', {}, s.sub && h('b', {}, s.sub + ' '), s.ins || ''), ptsTxt)); else if (ptsTxt) sec.append(h('div', { class: 'ex-ins' }, h('span'), ptsTxt));
    if (s.ex) sec.append(h('div', { class: 'ex-example' }, 'Ex. ', s.ex));
    if (s.bank) sec.append(h('div', { class: 'ex-bank' }, ...s.bank.map(w => h('span', {}, w))));
    if (s.note && !marked) sec.append(h('div', { class: 'ex-note' }, s.note));
    if (s.passage) sec.append(h('div', { class: 'ex-passage' }, h('div', { class: 'ex-ptitle' }, s.passage.title + ' ', h('span', {}, s.passage.pic)), ...s.passage.text.map(t => h('p', {}, t))));
    if (s.head) sec.append(h('div', { class: 'ex-row head' }, ...s.head.map(t => h('div', {}, t))));
    const list = h('div', { class: 'ex-items' + (s.cols ? ' cols' + s.cols : '') + (s.table ? ' table' : '') + (s.head ? ' grid' : '') });
    s.items.forEach((it, ii) => list.append(itemEl(paper, s, it, si, ii, put, res)));
    sec.append(list); sheet.append(sec);
  });
  if (!marked) sheet.append(h('div', { class: 'ex-end' }, h('div', { class: 'ex-bubble' }, 'Now go back and check ', h('u', {}, 'all'), ' your answers!'), h('button', { class: 'go', onclick: () => handIn(paper) }, '✋ Hand in my paper')));
  const top = h('div', { class: 'ex-top' }, h('button', { class: 'mbtn', onclick: () => { ctx.keep(); front(); } }, marked ? '← Old Quill\u2019s tent' : '← Save and leave'),
    marked ? h('button', { class: 'mbtn', onclick: () => start(P) }, 'A new paper') : h('span', { class: 'ex-small' }, 'Your answers are saved as you go.'));
  shell(top, res ? resultCard(res, P) : null, sheet);
}
function scoreBox(E, id, total) {
  const runs = E.runs.filter(r => r.id === id), bands = [[100, 101], [90, 100], [80, 90], [70, 80], [60, 70], [0, 60]], cnt = b => runs.filter(r => r.score >= b[0] && r.score < b[1]).length;
  const avg = runs.length ? fmt1(runs.reduce((n, r) => n + r.score, 0) / runs.length) : '';
  const head = ['Score', 'Teacher', 'Parent\u2019s Sign', '100', '99-90', '89-80', '79-70', '69-60', 'Below 59', 'Average'];
  const row = [total == null ? '' : fmt1(total), 'Old Quill', '', ...bands.map(b => runs.length ? String(cnt(b)) : ''), avg];
  return h('div', { class: 'ex-scorebox' }, h('table', {}, h('tr', {}, ...head.map(t => h('th', {}, t))), h('tr', {}, ...row.map((t, i) => h('td', { class: i === 0 && total != null ? 'red big' : i === 1 ? 'teacher' : '' }, t)))),
    h('div', { class: 'ex-small' }, runs.length ? 'The boxes count your own papers so far.' : ''));
}

function itemEl(paper, s, it, si, ii, put, res) {
  const row = h('div', { class: 'ex-item' + (it.prose ? ' prose' : '') + (s.head ? ' ex-row' : '') });
  it.segs.forEach((g, gi) => {
    const id = `${si}.${ii}.${gi}`, r = res && res.marks[id], v = paper.ans[id], dis = res ? { disabled: '' } : {};
    if (g == null || g === '') return;
    if (typeof g === 'string') return row.append(s.head ? h('div', { class: 'cell' }, g) : h('span', { class: 'ex-t' }, g));
    if (g.br) return row.append(h('div', { class: 'ex-br' }));
    if (g.pic) return row.append(h('div', { class: 'ex-pic' }, g.pic));
    if (g.say) return row.append(h('button', { class: 'ex-say', 'aria-label': 'Hear it', onclick: () => speak(g.say) }, '🔊'));
    if (g.words) return row.append(h('div', { class: 'ex-words' }, g.words));
    if (g.col) return row.append(h('div', { class: 'ex-col' }, h('div', {}, g.col[0]), h('div', { class: 'u' }, g.col[1])));
    const wrap = h('span', { class: 'ex-in' });
    if (g.b) { const inp = h('input', { class: 'ex-blank', value: v || '', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', style: `width:${g.w || 100}px`, inputmode: g.num && !g.b.some(a => / R /.test(a)) ? 'numeric' : 'text', ...dis, oninput: e => put(id, e.target.value) });
      wrap.append(inp); }
    else if (g.c) { const opts = g.c.map((o, k) => h('span', { class: 'ex-opt' + (v === o ? ' on' : '') + (r && r.fix === o ? ' want' : ''), onclick: e => { if (res) return; sound('pop'); put(id, o); [...e.target.parentNode.children].forEach(x => x.classList.toggle('on', x === e.target)); } }, g.abc ? `${'abc'[k]}. ${o}` : o));
      wrap.append(h('span', { class: 'ex-circ' + (g.abc ? ' abc' : '') + (g.tf ? ' tf' : '') }, ...opts)); }
    else if (g.sel) { const sel = h('select', { class: 'ex-sel', ...dis, onchange: e => put(id, e.target.value) }, h('option', { value: '' }, '—'), ...g.sel.map(o => h('option', { value: o, ...(v === o ? { selected: '' } : {}) }, o))); wrap.append(sel); }
    else if (g.sent || g.exact || g.own) { const inp = h('input', { class: 'ex-line', value: v || '', autocomplete: 'off', autocapitalize: 'sentences', spellcheck: 'false', placeholder: g.exact ? 'Write the sentence.' : g.own ? 'Write your own sentence.' : 'Answer in a sentence.', ...dis, oninput: e => put(id, e.target.value) }); wrap.append(inp); wrap.classList.add('wide'); }
    else if (g.eq) { const o = v || {}; const upd = (k, val) => put(id, { ...(paper.ans[id] || {}), [k]: val });
      wrap.classList.add('wide'); wrap.append(h('div', { class: 'ex-eq' }, h('label', {}, 'Equation: ', h('input', { class: 'ex-blank', value: o.eq || '', placeholder: 'like 12 x 3 = 36', style: 'width:220px', autocomplete: 'off', ...dis, oninput: e => upd('eq', e.target.value) })),
        h('label', {}, 'Ans: ', h('input', { class: 'ex-blank', value: o.ans || '', placeholder: 'number and unit', style: 'width:180px', autocomplete: 'off', ...dis, oninput: e => upd('ans', e.target.value) })))); }
    else if (g.essay) { row.append(essayEl(s, v || {}, val => put(id, val), res, r)); return; }
    if (r) { wrap.append(h('span', { class: 'ex-mark ' + (r.got >= r.max ? 'ok' : r.got > 0 ? 'half' : 'x') }, r.got >= r.max ? '✓' : r.got > 0 ? `${fmt1(r.got)}/${r.max}` : '✗'));
      if (r.fix && !g.c) wrap.append(h('span', { class: 'ex-fix' }, r.fix)); if (r.note) wrap.append(h('span', { class: 'ex-fixnote' }, r.note)); if (r.est) wrap.append(h('span', { class: 'ex-est' }, 'computer\u2019s guess')); }
    row.append(s.head ? h('div', { class: 'cell' }, wrap) : wrap);
  });
  return row;
}
function essayEl(s, v, put, res, r) {
  const box = h('div', { class: 'ex-essay' });
  const topics = s.essay, cur = v.topic || '';
  box.append(h('div', { class: 'ex-topics' }, h('b', {}, 'Topic: '), ...topics.map(t => h('span', { class: 'ex-opt' + (cur === t ? ' on' : ''), onclick: e => { if (res) return; v.topic = t; if (!v.title) { v.title = t; ti.value = t; } put({ ...v }); [...e.target.parentNode.querySelectorAll('.ex-opt')].forEach(x => x.classList.toggle('on', x === e.target)); } }, t))));
  box.append(h('div', { class: 'ex-rules' }, h('p', {}, 'Your paragraph needs:'), h('p', {}, h('b', {}, 'Format: '), 'a title and the date, capital letters, full stops.'),
    h('p', {}, h('b', {}, 'Style: '), 'a hook, a topic sentence, 4 to 7 sentences with details (an example or a little story), and an ending sentence.'), h('p', {}, h('b', {}, 'Grammar & Spelling: '), 'check for MISTAKES! 💡')));
  const m = r && r.essay; const cell = (k, max) => h('td', {}, m ? h('b', { class: 'red' }, fmt1(m[k])) : '', ` / ${max}`);
  box.append(h('table', { class: 'ex-rubric' }, h('tr', {}, ...['FORMAT', 'SPELLING', 'GRAMMAR', 'STYLE'].map(t => h('th', {}, t))), h('tr', {}, cell('format', 3), cell('spelling', 2), cell('grammar', 2), cell('style', 3))));
  const dis = res ? { disabled: '' } : {};
  const da = h('input', { class: 'ex-blank', value: v.date || '', placeholder: 'Write today\u2019s date', style: 'width:260px', ...dis, oninput: e => put({ ...v, date: (v.date = e.target.value) }) });
  const ti = h('input', { class: 'ex-blank', value: v.title || '', placeholder: 'Title', style: 'width:300px', ...dis, oninput: e => put({ ...v, title: (v.title = e.target.value) }) });
  const ta = h('textarea', { class: 'ex-text', rows: 10, placeholder: 'Write your paragraph here.', ...dis, oninput: e => { v.text = e.target.value; put({ ...v }); wc.textContent = count(v.text); } }); ta.value = v.text || '';
  const count = t => { const n = (String(t || '').match(/[.?!](\s|$)/g) || []).length, w = (String(t || '').match(/[A-Za-z']+/g) || []).length; return `${w} words · ${n} sentences`; };
  const wc = h('div', { class: 'ex-small' }, count(v.text));
  box.append(h('label', { class: 'ex-lab' }, 'Date: ', da), h('label', { class: 'ex-lab' }, '(Title) ', ti), ta, wc);
  if (m) { box.append(h('div', { class: 'ex-fixnote' }, `The computer\u2019s guess: ${fmt1(m.total)} / 10. ${m.wrong.length ? 'Check the spelling of: ' + m.wrong.slice(0, 8).join(', ') + '. ' : ''}${m.note || ''} A grown-up can change this mark in the settings.`)); }
  return box;
}

// ---------------------------------------------------------------- handing in and marking
function handIn(paper) {
  const all = segsOf(paper), empty = all.filter(x => { const v = paper.ans[x.id]; return !v || (typeof v === 'string' ? !v.trim() : !(v.text || v.eq || v.ans)); }).length;
  sound('pop');
  const ov = h('div', { class: 'start', style: 'z-index:30' }, h('div', { class: 'card' }, h('div', { class: 'kick' }, 'Old Quill'), h('h1', {}, 'Did you check?'),
    h('p', {}, empty ? `${empty} question${empty > 1 ? 's are' : ' is'} still empty. Look again, or hand it in.` : 'Every question has an answer. Well done!'),
    h('button', { class: 'go ghost', onclick: () => ov.remove() }, 'Check again'), h('button', { class: 'go', onclick: () => { ov.remove(); mark(paper); } }, 'Hand it in')));
  document.body.append(ov);
}
function mark(paper) {
  const E = st(ctx.sv), marks = {}, secs = [], miss = [], missKeys = [];
  let own = [], ownVals = [], essay = null;
  paper.secs.forEach((s, si) => {
    let got = 0;
    s.items.forEach((it, ii) => { let ig = 0, im = 0;
      it.segs.forEach((g, gi) => { if (!g || typeof g !== 'object' || !g.pts) return; const id = `${si}.${ii}.${gi}`, v = paper.ans[id];
        if (g.own) { own.push({ id, g, si }); ownVals.push(v); return; }
        if (g.essay) { const m = markEssay(v); essay = { id, m, si, v }; marks[id] = { got: m.total, max: 10, essay: m, est: 1 }; got += m.total; return; }
        const r = markSeg(g, v); marks[id] = r; ig += r.got; im += r.max;
        if (r.got < r.max) miss.push({ q: qText(it), given: typeof v === 'object' && v ? [v.eq, v.ans].filter(Boolean).join(' · ') : String(v || '').slice(0, 80), a: String(r.fix || '').slice(0, 90) }); });
      got += ig; if (ig < im) missKeys.push(it.key); });
    secs.push({ got, pts: s.pts });
  });
  // own sentences are marked together (each word once)
  if (own.length) { markOwn(own.map(o => o.g), ownVals).forEach((r, k) => { marks[own[k].id] = r; secs[own[k].si].got += r.got; }); }
  const total = Math.round(secs.reduce((n, x) => n + x.got, 0) * 2) / 2;
  const est = { own: own.map((o, k) => ({ t: String(ownVals[k] || ''), got: marks[o.id].got })), essay: essay ? { ...essay.m, v: essay.v || {} } : null };
  const estGot = est.own.reduce((n, x) => n + x.got, 0) + (est.essay ? est.essay.total : 0);
  const run = { id: paper.id, at: Date.now(), score: total, auto: total - estGot, secs: paper.secs.map((s, i) => [s.part || s.story || s.sub || '', secs[i].got, s.pts]).filter(x => x[2]), miss: miss.slice(0, 30), est };
  E.runs.unshift(run); E.runs.length = Math.min(E.runs.length, 20);
  E.best[paper.id] = Math.max(E.best[paper.id] || 0, total); E.miss[paper.id] = missKeys.slice(0, 60); delete E.draft[paper.id]; ctx.keep();
  sound(total >= 80 ? 'grow' : 'right');
  draw(paper, { total, secs, marks });
}
const qText = it => it.segs.filter(g => typeof g === 'string').join(' ').replace(/\s+/g, ' ').trim().slice(0, 120) || (it.segs.find(g => g && g.say) ? 'Spelling (listen)' : it.segs.find(g => g && g.words) ? 'Sentence pattern: ' + it.segs.find(g => g.words).words : it.segs.find(g => g && g.pic) ? 'Picture ' + it.segs.find(g => g.pic).pic : '');
function resultCard(res, P) {
  const s = sealOf(res.total), line = res.total >= 90 ? ['The Desert King, from far away', '\u201cWHAT?! A rider who can READ? \u2026This changes nothing!\u201d'] : res.total >= 80 ? ['Old Quill', '\u201cThe King\u2019s own guards never scored that! Look at the red marks, and you can reach 90.\u201d']
    : res.total >= 70 ? ['Old Quill', '\u201cA seal! Now look at each red mark with me. Every paper is new, so try again.\u201d'] : ['Old Quill', '\u201cThe King would laugh, but I won\u2019t. The red marks show what to practise. Then try a new paper.\u201d'];
  return h('div', { class: 'ex-result' }, h('div', { class: 'ex-big' }, `${fmt1(res.total)} / 100`), s ? h('span', { class: 'ex-seal ' + s[1] }, s[2]) : null,
    h('p', {}, h('b', {}, line[0] + ': '), line[1]), h('p', { class: 'ex-small' }, 'The writing and your own sentences are the computer\u2019s guess. A grown-up can change them in the settings.'));
}

// ---------------------------------------------------------------- for the grown-ups' settings: the papers, and changing the computer's guesses
export function examGrownups(sv, keep) {
  const E = st(sv), box = h('div', { class: 'missed ex-hist' });
  box.append(h('b', {}, `Old Quill\u2019s papers: ${E.runs.length}`));
  if (!E.runs.length) { box.append(h('p', { class: 'small' }, 'No papers yet.')); return box; }
  E.runs.forEach(r => {
    const P = PAPERS.find(p => p.id === r.id), d = new Date(r.at), row = h('div', { class: 'mrow' });
    const scoreEl = h('b', {}, `${P ? P.name : r.id}: ${fmt1(r.score)} / 100`);
    row.append(h('small', {}, d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })), scoreEl,
      h('span', { class: 'small' }, r.secs.map(([n, g, p]) => `${n} ${fmt1(g)}/${p}`).join(' · ')));
    const det = h('details', {}, h('summary', {}, 'What was missed' + (r.est && (r.est.essay || r.est.own.length) ? ', the writing' : '')));
    r.miss.forEach(m => det.append(h('div', { class: 'small' }, `• ${m.q} — answered: ${m.given || '(nothing)'} · right: ${m.a}`)));
    const redo = () => { const e = r.est; r.score = Math.round((r.auto + e.own.reduce((n, x) => n + x.got, 0) + (e.essay ? e.essay.total : 0)) * 2) / 2; scoreEl.textContent = `${P ? P.name : r.id}: ${fmt1(r.score)} / 100`; E.best[r.id] = Math.max(...E.runs.filter(x => x.id === r.id).map(x => x.score)); keep(); };
    const step = (get, set, max) => { const val = h('b', {}, fmt1(get())); const b = d => h('button', { class: 'mbtn tiny', onclick: () => { set(Math.max(0, Math.min(max, get() + d))); val.textContent = fmt1(get()); redo(); } }, d > 0 ? '+' : '−'); return h('span', { class: 'ex-step' }, b(-.5), val, b(.5), ` / ${max}`); };
    if (r.est) {
      r.est.own.forEach((o, k) => det.append(h('div', { class: 'small ex-adj' }, `Own sentence ${k + 1}: \u201c${o.t || '(empty)'}\u201d `, step(() => o.got, x => { o.got = x; }, 2))));
      const e = r.est.essay; if (e) { const v = e.v || {}; det.append(h('div', { class: 'ex-adjw' }, h('div', { class: 'small' }, `Writing: ${v.topic || ''} · title \u201c${v.title || ''}\u201d · date \u201c${v.date || ''}\u201d`), h('div', { class: 'ex-wtext' }, v.text || '(nothing written)'),
        ...[['format', 3], ['spelling', 2], ['grammar', 2], ['style', 3]].map(([k, mx]) => h('div', { class: 'small ex-adj' }, k[0].toUpperCase() + k.slice(1) + ' ', step(() => e[k], x => { e[k] = x; e.total = e.format + e.spelling + e.grammar + e.style; }, mx))),
        e.wrong && e.wrong.length ? h('div', { class: 'small' }, 'Words the computer did not know: ' + e.wrong.join(', ')) : null)); }
    }
    row.append(det); box.append(row);
  });
  return box;
}
export const sealsText = sv => { const E = sv.exam; if (!E) return ''; return PAPERS.map(P => { const s = E.best[P.id] != null && sealOf(E.best[P.id]); return s ? `${P.icon}${s[1] === 'gold' ? '🥇' : s[1] === 'silver' ? '🥈' : '🥉'}` : ''; }).join(''); };
// test hook: fill the paper on screen with the right answers (for checking the marking)
export const _test = { start: id => start(PAPERS.find(p => p.id === id)), sentenceForm };
