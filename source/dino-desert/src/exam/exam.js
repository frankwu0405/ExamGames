// OLD QUILL'S TENT: the mock exam (Frank, 25 Dec). Old Quill was the Desert King's royal scribe; she wrote the Royal Exam that
// every rider in the kingdom had to sit. The King says riders only need to fight, so he tore up her scrolls, and she ran off
// to a tent on the sand flats. She writes Lemon a fresh paper every time, laid out like his real exam, and marks it out of 100.
// English follows Lemon's own Grade 3 English paper (same sections and points). Maths and Science follow the style of the
// Grade 4 papers Frank sent, until Lemon's own maths and science pages come. Papers in progress are saved; the last 20 marked
// papers (score, sections, what was missed, the writing) are kept for the grown-ups' settings, where the computer's estimates
// for the writing and the own sentences can be changed.
import { h, card } from '../engine/ui.js';
import { sound } from '../engine/sound.js';
import { englishPaper } from './en.js';
import { sciencePaper } from './sci.js';
import { mathsPaper } from './ma.js';
import { markSeg, markOwn, markEssay, markEssay3, ESSAY_MAX, sentenceForm } from './kit.js';
import { picSrc, CREDITS } from './pics.js';
import { TOPICS as SCROLLS, topicById as scrollById, openLibrary } from './library.js';
import { CSS } from './style.js';
import { printPaper, printModel } from './print.js';
import { ExamPrint } from '../../../shared/exam-print.js';

export const PAPERS = [
  { id: 'en', name: 'English', icon: '📖', grade: 'GRADE 3 ENGLISH', make: englishPaper },
  { id: 'ma', name: 'Maths', icon: '🔢', grade: 'GRADE 3 MATHS', make: mathsPaper },
  { id: 'sci', name: 'Science', icon: '🔬', grade: 'GRADE 3 SCIENCE', make: sciencePaper },
];
const SEALS = [[90, 'gold', 'Gold seal'], [80, 'silver', 'Silver seal'], [70, 'bronze', 'Bronze seal']];
export const sealOf = n => SEALS.find(s => n >= s[0]) || null;
const st = sv => { const E = (sv.exam = sv.exam || { runs: [], best: {}, miss: {}, draft: {} }); E.scrolls = E.scrolls || {}; return E; };
const OLD_MAX = { format: 3, spelling: 2, grammar: 2, style: 3 };
const has = v => v && (typeof v === 'string' ? v.trim() : (v.text || v.eq || v.ans || v.calc || (v.p && v.p.some(x => x && x.trim()))));
// the shared exam record (Frank's exam-alignment plan, 27 Dec): sv.mockLog is saved at the TOP level of the valley save, next to
// the desert section, so the Teacher dashboard reads Lemon's papers the same way as the other games. Newest first, at most 20.
const logOf = r => ({ sub: r.id, at: r.at, ms: r.ms || 0, score: r.score, secs: r.secs, miss: (r.miss || []).slice(0, 30).map(m => [String(m.q || '').slice(0, 120), String(m.given || '').slice(0, 80), String(m.a || '').slice(0, 90), m.sec || '']),
  est: r.est && (r.est.essay || (r.est.own && r.est.own.length)) ? 1 : 0, ...(r.teach != null ? { teach: r.teach } : {}) });
const putLog = (sv, r) => { sv.mockLog = [logOf(r), ...(Array.isArray(sv.mockLog) ? sv.mockLog : []).filter(x => !(x.at === r.at && x.sub === r.id))].sort((a, b) => b.at - a.at).slice(0, 20); };
function backfill(sv, keep) { const E = st(sv); if (E.logged) return; E.logged = 1; if (!(Array.isArray(sv.mockLog) && sv.mockLog.length)) sv.mockLog = E.runs.map(logOf).slice(0, 20); keep && keep(); }
const fmt1 = n => String(Math.round(n * 2) / 2);
const dayStr = () => new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
let styled = false;
const addStyle = () => { if (styled) return; styled = true; document.head.append(h('style', {}, CSS)); };
const speak = t => { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = .75; u.lang = 'en-US'; speechSynthesis.speak(u); } catch { } };

let root = null, ctx = null;
const tentBack = () => ctx && ctx.valley ? '← Old Quill\u2019s papers' : '← Old Quill\u2019s tent';
const close = () => { if (root) root.remove(); root = null; try { speechSynthesis.cancel(); } catch { } };

// ---------------------------------------------------------------- the tent
export async function openExam(sv, keep, { onClose, who = 'Lemon', direct, valley, reward, library } = {}) {
  addStyle(); const E = st(sv); ctx = { sv, keep, onClose, who, valley, reward };
  if (library) return openLibrary({ E, keep, reward, onDone: onClose }); backfill(sv, keep);
  if (!E.met) { E.met = 1; keep();
    if (valley) await card({ kick: 'A visitor on the island', title: 'Old Quill',
      text: '\u201cI was the Desert King\u2019s scribe. He tore up my scrolls, so I came here. Every paper I write is new, and I mark it out of 100.\u201d', go: 'Let\u2019s start' });
    else await card({ kick: 'The sand flats', title: 'Old Quill\u2019s tent',
      text: '\u201cI was the Desert King\u2019s scribe. He tore up my scrolls. Every paper I write is new, and I mark it out of 100.\u201d',
      go: 'Into the tent' }); }
  const P = direct && PAPERS.find(p => p.id === direct); if (P) return start(P);
  front();
}
function shell(...kids) { close(); root = h('div', { class: 'exam' }, ...kids); ['keydown', 'keyup', 'keypress'].forEach(t => root.addEventListener(t, e => e.stopPropagation())); document.body.append(root); root.scrollTop = 0; return root; }
function front() {
  const E = st(ctx.sv), nM = SCROLLS.filter(S => E.scrolls[S.id]).length, nT = SCROLLS.length;
  const row = P => { const best = E.best[P.id], d = E.draft[P.id], seal = best != null && sealOf(best), due = (E.miss[P.id] || []).length;
    return h('div', { class: 'ex-row2' }, h('div', { class: 'ex-row2-ic' }, P.icon),
      h('div', { class: 'ex-row2-txt' }, h('b', {}, P.name), h('small', {}, best != null ? `Best ${fmt1(best)}` : 'Not tried yet'), seal ? h('span', { class: 'ex-seal ' + seal[1] }, seal[2]) : null,
        due ? h('small', { class: 'ex-due' }, `↺ ${due} missed questions come back first`) : null),
      d ? h('button', { class: 'go small', onclick: () => { sound('pop'); draw(d); } }, '▶ Carry on') : h('button', { class: 'go small', onclick: () => { sound('start'); start(P); } }, 'Start ✏️'),
      d ? h('button', { class: 'linkish', onclick: () => { if (confirm('Throw away this paper and start a new one?')) { delete E.draft[P.id]; ctx.keep(); start(P); } } }, 'New paper') : null,
      h('button', { class: 'mbtn', title: 'A new paper to print, with its answer key', onclick: () => { sound('pop'); printPaper(P, new Set(E.miss[P.id] || []), ctx.who); } }, '🖨')); };
  const medal = s => s ? (s[1] === 'gold' ? ' 🥇' : s[1] === 'silver' ? ' 🥈' : ' 🥉') : '';
  const hist = E.runs.length ? h('div', { class: 'ex-hist2' }, h('b', {}, 'My papers'), h('table', {}, h('tr', {}, h('th', {}, 'Date'), h('th', {}, 'Paper'), h('th', {}, 'Score')),
    ...E.runs.slice(0, 8).map(r => { const P = PAPERS.find(p => p.id === r.id); return h('tr', {}, h('td', {}, new Date(r.at).toLocaleDateString()), h('td', {}, P ? P.icon + ' ' + P.name : r.id), h('td', {}, h('b', {}, fmt1(r.score)), medal(sealOf(r.score)))); }))) : null;
  shell(h('div', { class: 'ex-tent' },
    h('div', { class: 'ex-tenthead' }, h('button', { class: 'mbtn', onclick: () => { close(); ctx.onClose && ctx.onClose(); } }, ctx.valley ? '← Valley' : '← Map'), h('b', {}, '🦕 The Royal Exam')),
    h('div', { class: 'ex-quill' }, h('div', { class: 'ex-quillpic' }, '🦕📜'), h('p', {}, h('b', {}, 'Old Quill: '), E.runs.length ? pickLine(E) : '\u201cA new paper every time, marked out of 100, like the real one.\u201d', h('br'), h('small', {}, '🥉 70 · 🥈 80 · 🥇 90'))),
    h('button', { class: 'ex-study', onclick: () => { sound('pop'); openLibrary({ E, keep: ctx.keep, reward: ctx.reward, onDone: () => front() }); } }, h('span', { class: 'ic' }, '📜'), h('span', {}, h('b', {}, 'Study first: the Scroll Library'), h('small', {}, `${nM} of ${nT} scrolls mended`))),
    ...PAPERS.map(row), hist));
}
function pickLine(E) { const b = Math.max(...Object.values(E.best)); return b >= 90 ? '\u201cGold! The King roared so loud the sand shook.\u201d' : b >= 80 ? '\u201cSilver! Can you reach 90?\u201d' : '\u201cLook at the red marks, then try a new paper.\u201d'; }

// ---------------------------------------------------------------- making a paper
function start(P) {
  const E = st(ctx.sv), miss = new Set(E.miss[P.id] || []);
  const secs = P.make(miss).map(s => ({ ...s, pts: s.items.reduce((n, it) => n + it.segs.reduce((m, g) => m + (g && typeof g === 'object' && g.pts || 0), 0), 0) }));
  const paper = { id: P.id, at: Date.now(), secs, ans: {} };
  E.draft[P.id] = paper; ctx.keep(); draw(paper);
}
const segsOf = paper => { const out = []; paper.secs.forEach((s, si) => s.items.forEach((it, ii) => it.segs.forEach((g, gi) => { if (g && typeof g === 'object' && g.pts) out.push({ id: `${si}.${ii}.${gi}`, g, s, it }); }))); return out; };
const answered = paper => segsOf(paper).filter(x => has(paper.ans[x.id])).length + ' of ' + segsOf(paper).length;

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
    sec.append(list);
    if (res) { const lost = lostScrolls(s, si, res); if (lost.length) sec.append(h('div', { class: 'ex-scrollbtns' }, ...lost.map(S => h('button', { class: 'ex-scrollbtn', onclick: () => { sound('pop'); openLibrary({ E: st(ctx.sv), keep: ctx.keep, reward: ctx.reward, id: S.id, onDone: () => draw(paper, res) }); } }, `📜 ${S.ic} ${S.t}`)))); }
    sheet.append(sec);
  });
  if (!marked) sheet.append(h('div', { class: 'ex-end' }, h('div', { class: 'ex-bubble' }, 'Now go back and check ', h('u', {}, 'all'), ' your answers!'), h('button', { class: 'go', onclick: () => handIn(paper) }, '✋ Hand in my paper')));
  const top = h('div', { class: 'ex-top' }, h('button', { class: 'mbtn', onclick: () => { ctx.keep(); front(); } }, marked ? tentBack() : '← Save and leave'),
    marked ? h('button', { class: 'mbtn', onclick: () => start(P) }, 'A new paper') : h('span', { class: 'ex-small' }, 'Your answers are saved as you go.'),
    marked ? null : h('button', { class: 'mbtn', onclick: () => { sound('pop'); ExamPrint.open(printModel(P, paper.secs, ctx.who)); } }, '🖨 Print this paper'));
  shell(top, res ? resultCard(res, P) : null, sheet);
}
// the scrolls of the items that lost points in a section (an item's own scroll first, else the section's)
function lostScrolls(s, si, res) {
  const ids = []; s.items.forEach((it, ii) => it.segs.forEach((g, gi) => { const r = res.marks[`${si}.${ii}.${gi}`], id = it.scroll || s.scroll; if (r && r.got < r.max && id && !ids.includes(id)) ids.push(id); }));
  return ids.map(scrollById).filter(Boolean);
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
    if (g.img) return row.append(imgEl(g.img, g.pic, g.small));
    if (g.pic) return row.append(h('div', { class: 'ex-pic' }, g.pic));
    if (g.story) return row.append(h('div', { class: 'ex-wp' }, h('span', { class: 'ex-wplab' }, 'Story'), h('p', {}, g.story)));
    if (g.bar) return row.append(barEl(g.bar));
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
    else if (g.eq && g.eq.steps) { const o = v || {}, upd = (k, val) => put(id, { ...(paper.ans[id] || {}), [k]: val }), two = g.eq.steps.length > 1;
      wrap.classList.add('wide'); wrap.append(h('div', { class: 'ex-wpbox' },
        h('label', {}, h('span', { class: 'ex-wplab' }, 'Equation'), h('input', { class: 'ex-blank', value: o.eq || '', placeholder: two ? 'like 4 × 12 = 48, 48 + 5 = 53' : 'like 12 × 3 = 36', style: 'width:100%', autocomplete: 'off', ...dis, oninput: e => upd('eq', e.target.value) })),
        h('label', {}, h('span', { class: 'ex-wplab' }, 'Calculation'), (() => { const t = h('textarea', { class: 'ex-calc', rows: 3, placeholder: 'Show your working here.', spellcheck: 'false', ...dis, oninput: e => upd('calc', e.target.value) }); t.value = o.calc || ''; return t; })()),
        h('label', { class: 'ex-ansrow' }, h('span', { class: 'ex-wplab' }, 'Answer'), h('input', { class: 'ex-blank', value: o.ans || '', placeholder: 'number and unit', style: 'width:200px', autocomplete: 'off', ...dis, oninput: e => upd('ans', e.target.value) })))); }
    else if (g.eq) { const o = v || {}; const upd = (k, val) => put(id, { ...(paper.ans[id] || {}), [k]: val });
      wrap.classList.add('wide'); wrap.append(h('div', { class: 'ex-eq' }, h('label', {}, 'Equation: ', h('input', { class: 'ex-blank', value: o.eq || '', placeholder: 'like 12 x 3 = 36', style: 'width:220px', autocomplete: 'off', ...dis, oninput: e => upd('eq', e.target.value) })),
        h('label', {}, 'Ans: ', h('input', { class: 'ex-blank', value: o.ans || '', placeholder: 'number and unit', style: 'width:180px', autocomplete: 'off', ...dis, oninput: e => upd('ans', e.target.value) })))); }
    else if (g.essay) { row.append(g.three ? essay3El(s, v || {}, val => put(id, val), res, r) : essayEl(s, v || {}, val => put(id, val), res, r)); return; }
    if (r) { wrap.append(h('span', { class: 'ex-mark ' + (r.got >= r.max ? 'ok' : r.got > 0 ? 'half' : 'x') }, r.got >= r.max ? '✓' : r.got > 0 ? `${fmt1(r.got)}/${r.max}` : '✗'));
      if (r.fix && !g.c) wrap.append(h('span', { class: 'ex-fix' }, r.fix)); if (r.note) wrap.append(h('span', { class: 'ex-fixnote' }, r.note)); if (r.est) wrap.append(h('span', { class: 'ex-est' }, 'computer\u2019s guess')); }
    row.append(s.head ? h('div', { class: 'cell' }, wrap) : wrap);
  });
  return row;
}
function imgEl(k, fallback, small) {
  return h('img', { class: 'ex-img' + (small ? ' small' : ''), src: picSrc(k), alt: k.replace(/-/g, ' '), loading: 'lazy', draggable: 'false',
    onerror: e => { const f = fallback ? h('div', { class: 'ex-pic' }, fallback) : null; if (f) e.target.replaceWith(f); else e.target.remove(); } });
}
// the bar model of the school's word-problem box: equal parts, each part's size on top, the whole underneath
function barEl({ parts, each, total }) {
  const n = Math.max(1, Math.min(10, +parts || 1));
  return h('div', { class: 'ex-bar' }, h('div', { class: 'ex-barrow' }, ...Array.from({ length: n }, () => h('div', { class: 'ex-barpart' }, each))), h('div', { class: 'ex-bartot' }, h('span', {}, total)));
}
// the finals essay: three paragraphs, A–G, marked out of 15 (Format 4, Spelling 3, Grammar 3, Style 5)
function essay3El(s, v, put, res, r) {
  const box = h('div', { class: 'ex-essay' }), cur = v.topic || '', dis = res ? { disabled: '' } : {}; v.p = v.p || ['', '', ''];
  box.append(h('div', { class: 'ex-topics' }, h('b', {}, 'Topic: '), ...s.essay.map(t => h('span', { class: 'ex-opt' + (cur === t ? ' on' : ''), onclick: e => { if (res) return; v.topic = t; if (!v.title) { v.title = t; ti.value = t; } put({ ...v }); [...e.target.parentNode.querySelectorAll('.ex-opt')].forEach(x => x.classList.toggle('on', x === e.target)); } }, t))));
  box.append(h('div', { class: 'ex-rules' }, h('p', {}, h('b', {}, 'A '), 'Title  ·  ', h('b', {}, 'B '), 'Hook  ·  ', h('b', {}, 'C '), 'Topic sentence  ·  ', h('b', {}, 'D '), 'Detail 1  ·  ', h('b', {}, 'E '), 'Detail 2  ·  ', h('b', {}, 'F '), 'Concluding sentence  ·  ', h('b', {}, 'G '), 'Ending sentence'),
    h('p', {}, 'Capital letters, full stops, the date. Check for MISTAKES! 💡')));
  const m = r && r.essay, cell = k => h('td', {}, m ? h('b', { class: 'red' }, fmt1(m[k])) : '', ` / ${ESSAY_MAX[k]}`);
  box.append(h('table', { class: 'ex-rubric' }, h('tr', {}, ...['FORMAT', 'SPELLING', 'GRAMMAR', 'STYLE'].map(t => h('th', {}, t))), h('tr', {}, ...['format', 'spelling', 'grammar', 'style'].map(cell))));
  const da = h('input', { class: 'ex-blank', value: v.date || '', placeholder: 'Write today\u2019s date', style: 'width:260px', ...dis, oninput: e => put({ ...v, date: (v.date = e.target.value) }) });
  const ti = h('input', { class: 'ex-blank', value: v.title || '', placeholder: 'Title', style: 'width:300px', ...dis, oninput: e => put({ ...v, title: (v.title = e.target.value) }) });
  const wc = h('div', { class: 'ex-small' }), count = () => { const t = v.p.join(' '), w = (t.match(/[A-Za-z']+/g) || []).length, n = (t.match(/[.?!](\s|$)/g) || []).length; wc.textContent = `${w} words · ${n} sentences`; };
  box.append(h('label', { class: 'ex-lab' }, 'Date: ', da), h('label', { class: 'ex-lab' }, h('b', {}, 'A '), '(Title) ', ti));
  [['Paragraph 1', 'B a hook, then C your topic sentence.'], ['Paragraph 2', 'D detail 1 and E detail 2, with examples.'], ['Paragraph 3', 'F your concluding sentence, then G an ending sentence.']].forEach(([lab, hint], i) => {
    const ta = h('textarea', { class: 'ex-text p3', rows: 4, placeholder: hint, ...dis, oninput: e => { v.p[i] = e.target.value; put({ ...v, p: v.p.slice() }); count(); } }); ta.value = v.p[i] || '';
    box.append(h('div', { class: 'ex-plab' }, h('b', {}, lab), h('span', { class: 'ex-small' }, ' ' + hint)), ta); });
  count(); box.append(wc);
  if (m) box.append(h('div', { class: 'ex-fixnote' }, `The computer\u2019s guess: ${fmt1(m.total)} / 15. ${m.wrong.length ? 'Check the spelling of: ' + m.wrong.slice(0, 8).join(', ') + '. ' : ''}${m.note || ''} A grown-up can change this mark in the settings.`));
  return box;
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
  const all = segsOf(paper), empty = all.filter(x => !has(paper.ans[x.id])).length;
  sound('pop');
  const ov = h('div', { class: 'start dkx', style: 'z-index:30' }, h('div', { class: 'card' }, h('div', { class: 'kick' }, 'Old Quill'), h('h1', {}, 'Did you check?'),
    h('p', {}, empty ? `${empty} question${empty > 1 ? 's are' : ' is'} still empty. Look again, or hand it in.` : 'Every question has an answer. Well done!'),
    h('button', { class: 'go ghost', onclick: () => ov.remove() }, 'Check again'), h('button', { class: 'go', onclick: () => { ov.remove(); mark(paper); } }, 'Hand it in')));
  document.body.append(ov);
}
function mark(paper) {
  const E = st(ctx.sv), marks = {}, secs = [], miss = [], missKeys = [];
  let own = [], ownVals = [], essay = null, lastPart = '';
  const names = paper.secs.map(s => { if (s.part) lastPart = s.part; const L = String(s.sub || '').match(/^([A-H])\./); return s.story || (L ? `${lastPart} ${L[1]}`.trim() : s.part || lastPart); });
  paper.secs.forEach((s, si) => {
    let got = 0;
    s.items.forEach((it, ii) => { let ig = 0, im = 0;
      it.segs.forEach((g, gi) => { if (!g || typeof g !== 'object' || !g.pts) return; const id = `${si}.${ii}.${gi}`, v = paper.ans[id];
        if (g.own) { own.push({ id, g, si }); ownVals.push(v); return; }
        if (g.essay) { const m = g.three ? markEssay3(v) : markEssay(v); essay = { id, m, si, v }; marks[id] = { got: m.total, max: g.three ? 15 : 10, essay: m, est: 1 }; got += m.total; return; }
        const r = markSeg(g, v); marks[id] = r; ig += r.got; im += r.max;
        if (r.got < r.max) miss.push({ q: qText(it), given: typeof v === 'object' && v ? [v.eq, v.ans].filter(Boolean).join(' · ') : String(v || '').slice(0, 80), a: String(r.fix || '').slice(0, 90), sec: names[si] }); });
      got += ig; if (ig < im) missKeys.push(it.key); });
    secs.push({ got, pts: s.pts });
  });
  // own sentences are marked together (each word once)
  if (own.length) { markOwn(own.map(o => o.g), ownVals).forEach((r, k) => { marks[own[k].id] = r; secs[own[k].si].got += r.got; }); }
  const total = Math.round(secs.reduce((n, x) => n + x.got, 0) * 2) / 2;
  const est = { own: own.map((o, k) => ({ t: String(ownVals[k] || ''), got: marks[o.id].got })), essay: essay ? { ...essay.m, v: essay.v || {} } : null };
  const estGot = est.own.reduce((n, x) => n + x.got, 0) + (est.essay ? est.essay.total : 0);
  const at = Date.now(), run = { id: paper.id, at, ms: Math.max(0, at - (paper.at || at)), score: total, auto: total - estGot, secs: paper.secs.map((s, i) => [names[i], secs[i].got, s.pts]).filter(x => x[2]), miss: miss.slice(0, 30), est };
  E.runs.unshift(run); putLog(ctx.sv, run); E.runs.length = Math.min(E.runs.length, 20);
  E.best[paper.id] = Math.max(E.best[paper.id] || 0, total); E.miss[paper.id] = missKeys.slice(0, 60); delete E.draft[paper.id]; ctx.keep();
  sound(total >= 80 ? 'grow' : 'right');
  draw(paper, { total, secs, marks });
}
const qText = it => it.segs.map(g => typeof g === 'string' ? g : g && g.story || '').filter(Boolean).join(' ').replace(/\s+/g, ' ').trim().slice(0, 120) || (it.segs.find(g => g && g.say) ? 'Spelling (listen)' : it.segs.find(g => g && g.words) ? 'Sentence pattern: ' + it.segs.find(g => g.words).words : it.segs.find(g => g && g.pic) ? 'Picture ' + it.segs.find(g => g.pic).pic : '');
function resultCard(res, P) {
  const s = sealOf(res.total), line = res.total >= 90 ? ['The Desert King, from far away', '\u201cWHAT?! A rider who can READ? \u2026This changes nothing!\u201d'] : res.total >= 80 ? ['Old Quill', '\u201cThe King\u2019s own guards never scored that! Look at the red marks, and you can reach 90.\u201d']
    : res.total >= 70 ? ['Old Quill', '\u201cA seal! Now look at each red mark with me. Every paper is new, so try again.\u201d'] : ['Old Quill', '\u201cThe King would laugh, but I won\u2019t. The red marks show what to practise. Then try a new paper.\u201d'];
  return h('div', { class: 'ex-result' }, h('div', { class: 'ex-big' }, `${fmt1(res.total)} / 100`), s ? h('span', { class: 'ex-seal ' + s[1] }, s[2]) : null,
    h('p', {}, h('b', {}, line[0] + ': '), line[1]), h('p', { class: 'ex-small' }, 'The writing and your own sentences are the computer\u2019s guess. A grown-up can change them in the settings.'));
}

// ---------------------------------------------------------------- for the grown-ups' settings: the papers, and changing the computer's guesses
export function examGrownups(sv, keep) {
  const E = st(sv), box = h('div', { class: 'missed ex-hist' }); backfill(sv, keep);
  box.append(h('b', {}, `Old Quill\u2019s papers: ${E.runs.length}`));
  if (!E.runs.length) { box.append(h('p', { class: 'small' }, 'No papers yet.')); return box; }
  E.runs.forEach(r => {
    const P = PAPERS.find(p => p.id === r.id), d = new Date(r.at), row = h('div', { class: 'mrow' });
    const scoreEl = h('b', {}, `${P ? P.name : r.id}: ${fmt1(r.score)} / 100`);
    row.append(h('small', {}, d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })), scoreEl,
      h('span', { class: 'small' }, r.secs.map(([n, g, p]) => `${n} ${fmt1(g)}/${p}`).join(' · ')));
    const det = h('details', {}, h('summary', {}, 'What was missed' + (r.est && (r.est.essay || r.est.own.length) ? ', the writing' : '')));
    r.miss.forEach(m => det.append(h('div', { class: 'small' }, `• ${m.q} — answered: ${m.given || '(nothing)'} · right: ${m.a}`)));
    const redo = () => { const e = r.est; r.score = Math.round((r.auto + e.own.reduce((n, x) => n + x.got, 0) + (e.essay ? e.essay.total : 0)) * 2) / 2; r.teach = r.score; scoreEl.textContent = `${P ? P.name : r.id}: ${fmt1(r.score)} / 100`; E.best[r.id] = Math.max(...E.runs.filter(x => x.id === r.id).map(x => x.score)); putLog(sv, r); keep(); };
    const step = (get, set, max) => { const val = h('b', {}, fmt1(get())); const b = d => h('button', { class: 'mbtn tiny', onclick: () => { set(Math.max(0, Math.min(max, get() + d))); val.textContent = fmt1(get()); redo(); } }, d > 0 ? '+' : '−'); return h('span', { class: 'ex-step' }, b(-.5), val, b(.5), ` / ${max}`); };
    if (r.est) {
      r.est.own.forEach((o, k) => det.append(h('div', { class: 'small ex-adj' }, `Own sentence ${k + 1}: \u201c${o.t || '(empty)'}\u201d `, step(() => o.got, x => { o.got = x; }, 2))));
      const e = r.est.essay; if (e) { const v = e.v || {}, MX = e.max || OLD_MAX, txt = v.p ? v.p.filter(Boolean).join('\n\n') : v.text; det.append(h('div', { class: 'ex-adjw' }, h('div', { class: 'small' }, `Writing: ${v.topic || ''} · title \u201c${v.title || ''}\u201d · date \u201c${v.date || ''}\u201d`), h('div', { class: 'ex-wtext' }, txt || '(nothing written)'),
        ...['format', 'spelling', 'grammar', 'style'].map(k => h('div', { class: 'small ex-adj' }, k[0].toUpperCase() + k.slice(1) + ' ', step(() => e[k], x => { e[k] = x; e.total = e.format + e.spelling + e.grammar + e.style; }, MX[k]))),
        e.wrong && e.wrong.length ? h('div', { class: 'small' }, 'Words the computer did not know: ' + e.wrong.join(', ')) : null)); }
    }
    row.append(det); box.append(row);
  });
  const nm = SCROLLS.filter(S => E.scrolls[S.id]);
  box.append(h('p', { class: 'small' }, `Scrolls mended: ${nm.length} of ${SCROLLS.length}${nm.length ? ' (' + nm.map(S => S.t).join(', ') + ')' : ''}.`), h('p', { class: 'small' }, CREDITS));
  return box;
}
export const sealsText = sv => { const E = sv.exam; if (!E) return ''; return PAPERS.map(P => { const s = E.best[P.id] != null && sealOf(E.best[P.id]); return s ? `${P.icon}${s[1] === 'gold' ? '🥇' : s[1] === 'silver' ? '🥈' : '🥉'}` : ''; }).join(''); };
// test hook: fill the paper on screen with the right answers (for checking the marking)
export const _test = { start: id => start(PAPERS.find(p => p.id === id)), sentenceForm, scroll: id => openLibrary({ E: st(ctx.sv), keep: ctx.keep, id }) };
