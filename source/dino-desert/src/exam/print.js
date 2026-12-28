// PRINTING OLD QUILL'S PAPERS (Frank, 28 Dec): turns one of her papers (the same data the tent draws) into the shared print
// model (source/shared/exam-print.js): A3 sideways in two columns, black and white, write-on lines, circle-the-answer, the
// pictures, and an answer key on its own page. Printing makes a NEW paper and never touches Lemon's save, drafts or mockLog.
import { ExamPrint } from '../../../shared/exam-print.js';
import { picSrc } from './pics.js';
import { ESSAY_MAX } from './kit.js';

const esc = ExamPrint.esc;
const em = px => Math.round(((+px || 110) / 13) * 10) / 10;   // the screen width of a blank (px) as a written line (em)
const short = o => o.length <= 3 && o.every(x => String(x).split(' ').length <= 2);

function segOut(g) {
  if (g == null || g === '') return null;
  if (typeof g === 'string') return g;
  if (g.br) return { br: 1 };
  if (g.img) return { img: ExamPrint.abs(picSrc(g.img)), alt: g.img.replace(/-/g, ' '), pic: g.pic || '', small: g.small };
  if (g.pic) return { pic: g.pic };
  if (g.say) return { listen: g.say };
  if (g.words) return { words: g.words };
  if (g.col) return { col: g.col };
  if (g.story) return { html: `<span class="t"><b>Story:</b> ${esc(g.story)}</span><span class="br"></span>` };
  if (g.bar) { const n = Math.max(1, Math.min(10, +g.bar.parts || 1));
    return { html: `<span class="br"></span><table class="barm" style="margin:1mm 0 1mm 0;width:70%"><tr>${Array.from({ length: n }, () => `<td style="text-align:center">${esc(g.bar.each)}</td>`).join('')}</tr><tr><td colspan="${n}" style="text-align:center;border-top:0">${esc(g.bar.total)}</td></tr></table><span class="br"></span>` }; }
  if (g.b) return { line: em(g.w) };
  if (g.c) return { circle: g.c, style: g.abc ? 'abc' : g.tf ? 'tf' : short(g.c) ? 'paren' : 'list' };
  if (g.sel) return { line: 10 };   // the choices go in the section's word box (see printModel)
  if (g.exact) return { write: 1 };
  if (g.sent || g.own) return { write: g.pts >= 4 ? 3 : 2 };
  if (g.eq) return g.eq.steps ? { box: [['Equation', 1], ['Calculation', 3], ['Answer', 1]] } : { box: [['Equation', 1], ['Ans', 1]] };
  if (g.essay) return { html: '' };
  return null;
}
function essayHTML(s, g) {
  const three = g.three, max = three ? ESSAY_MAX : { format: 3, spelling: 2, grammar: 2, style: 3 }, tot = Object.values(max).reduce((a, b) => a + b, 0);
  const lines = n => `<div class="write">${'<div class="rl"></div>'.repeat(n)}</div>`;
  return `<div style="width:100%"><div><b>Topics (circle one):</b> ${(s.essay || []).map(t => `<span style="margin-right:6mm">○ ${esc(t)}</span>`).join('')}</div>` +
    (three ? '<div style="font-size:11pt"><b>A</b> Title · <b>B</b> Hook · <b>C</b> Topic sentence · <b>D</b> Detail 1 · <b>E</b> Detail 2 · <b>F</b> Concluding sentence · <b>G</b> Ending sentence. Capital letters, full stops, the date.</div>'
      : '<div style="font-size:11pt">A title and the date, capital letters, full stops; a hook, a topic sentence, 4 to 7 sentences with details, and an ending sentence.</div>') +
    `<table style="margin:1.5mm 0"><tr>${['FORMAT', 'SPELLING', 'GRAMMAR', 'STYLE'].map(t => `<th>${t}</th>`).join('')}<th>TOTAL</th></tr><tr>${Object.values(max).map(v => `<td>&nbsp;&nbsp;&nbsp;&nbsp; / ${v}</td>`).join('')}<td>&nbsp;&nbsp;&nbsp;&nbsp; / ${tot}</td></tr></table>` +
    `<div>Date: <span class="ln" style="width:16em"></span></div><div>${three ? '<b>A</b> ' : ''}Title: <span class="ln" style="width:20em"></span></div>` +
    (three ? ['Paragraph 1 (B, C)', 'Paragraph 2 (D, E)', 'Paragraph 3 (F, G)'].map(l => `<div style="margin-top:1mm"><b>${l}</b>${lines(5)}</div>`).join('') : lines(12)) + '</div>';
}
const segPts = g => (g && typeof g === 'object' && g.pts) || 0;
function ansOf(g) {
  if (g.b) return g.b[0];
  if (g.c || g.sel) return g.ans;
  if (g.exact) return g.exact[0];
  if (g.sent) return g.sent.open ? 'Own answer, e.g. ' + g.sent.model : g.sent.model;
  if (g.own) return 'Own sentence with a different word from the box (word 1, 5+ words ½, capital and full stop ½)';
  if (g.eq) return `${g.eq.show}. Answer: ${g.eq.ans} ${g.eq.units[0]}`;
  if (g.essay) return `Mark with the boxes: Format ${g.three ? 4 : 3}, Spelling ${g.three ? 3 : 2}, Grammar ${g.three ? 3 : 2}, Style ${g.three ? 5 : 3}.`;
  return null;
}
const hasOwnNumber = it => { const t = it.segs.find(g => typeof g === 'string'); return t != null && /^\s*\d+\.\s/.test(t); };

// P = { id, name, grade }, secs = P.make(miss) as the tent makes them; who = the rider's name
export function printModel(P, secs, who) {
  secs = secs.map(s => ({ ...s, pts: s.pts || s.items.reduce((n, it) => n + it.segs.reduce((m, g) => m + segPts(g), 0), 0) }));
  // a picture that only decorates a question is printed once per paper; the labelled teeth chart is too small to read in a box, so it is left off
  const seenPic = new Set();
  const sections = secs.map(s => {
    const title = [s.story, s.sub].filter(Boolean).join(' · ');
    const out = { part: s.part || '', title, ins: String(s.ins || '').replace(/\s*Tap 🔊[^.]*\./, ' Your grown-up reads each word.'), pts: s.pts, ex: s.ex, bank: s.bank, note: s.note && !/computer|grown-up/i.test(s.note) ? s.note : '', cols: s.cols };
    const sel = s.items.flatMap(it => it.segs.filter(g => g && g.sel));
    if (sel.length) { out.bank = [...new Set(sel.flatMap(g => g.sel))]; out.title = out.title.replace(/Pick the answer for each one\./, 'Write the answer from the box.'); }
    if (s.passage) out.passage = { title: s.passage.title, pic: s.passage.pic, paras: s.passage.text };
    if (s.head) {   // a two-column table (One / More than one): write in the empty cells
      out.html = `<table style="width:100%;margin:1mm 0"><tr>${s.head.map(t => `<th>${esc(t)}</th>`).join('')}</tr>${s.items.map(it => `<tr>${it.segs.map(g => `<td style="height:9mm">${typeof g === 'string' ? esc(g) : ''}</td>`).join('')}</tr>`).join('')}</table>`;
      out.items = []; return out;
    }
    out.items = s.items.map(it => {
      const e = it.segs.find(g => g && g.essay);
      if (e) return { num: false, wide: 1, split: 1, segs: [{ html: essayHTML(s, e) }] };
      let segs = it.segs.map(segOut).filter(x => x != null);
      if (segs[0] && segs[0].img && typeof segs[1] === 'string') { if (seenPic.has(segs[0].img) || /\/teeth\.[a-z]+$/.test(segs[0].img)) segs = segs.slice(1); else seenPic.add(segs[0].img); }
      // a one-line question with its choices underneath reads better with the choices on their own line
      return { num: !hasOwnNumber(it) && s.items.length > 1 ? undefined : false, segs };
    });
    return out;
  });
  const key = secs.filter(s => s.items.length).map(s => ({
    title: ([s.part, s.story, s.sub].filter(Boolean).join(' · ') || 'Section').replace(/Pick the answer for each one\./, s.items.some(it => it.segs.some(g => g && g.sel)) ? 'Write the answer from the box.' : 'Pick the answer for each one.'), pts: s.pts,
    items: s.items.map(it => { const say = it.segs.find(g => g && g.say), ans = it.segs.filter(g => g && typeof g === 'object' && g.pts).map(ansOf).filter(Boolean);
      return { read: say ? say.say : '', ans: ans.join('  ·  ') }; }) }));
  return {
    game: 'dino', crest: '🦕', school: 'OLD QUILL\u2019S SCROLL SCHOOL', title: `${P.grade} Final Exam (practice), Semester 1, 2026-2027`,
    tag: 'A copy of the Royal Exam that every rider had to sit, written fresh by Old Quill.',
    fields: [['Name', who || ''], ['Class', 'Dino Valley'], ['Date', '']], total: 100, sections, key,
    keyNote: 'For the grown-up. Read each spelling word and its sentence aloud (twice) for Part A. Writing and own sentences are marked by you.',
  };
}
export function printPaper(P, miss, who, opts) { return ExamPrint.open(printModel(P, P.make(miss || new Set()), who), opts); }
