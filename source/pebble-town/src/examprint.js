// PRINTING THE EXAM HALL PAPERS (Frank, 28 Dec): turns one of the Exam Hall papers (the same data the hall draws) into the
// shared print model (source/shared/exam-print.js): A3 sideways in two columns, black and white, write-on lines,
// circle-the-answer, her photos, and an answer key on its own page. Printing never changes her save or mockLog.
import { ExamPrint } from '../../shared/exam-print.js';

const esc = ExamPrint.esc;
const em = px => Math.round(((+px || 110) / 13) * 10) / 10;   // a blank's screen width (px) as a written line (em)
// a picture or a little row of emoji drawn on screen as a DOM node
function nodeOut(n) {
  if (!n || !n.nodeType) return null;
  const img = n.tagName === 'IMG' ? n : n.querySelector && n.querySelector('img');
  if (img && img.getAttribute('src')) return { img: ExamPrint.abs(img.getAttribute('src')), alt: img.alt || '', pic: n.dataset && n.dataset.emoji || '' };
  if (n.classList && n.classList.contains('ex-groups')) return { html: `<span class="grp">${[...n.children].map(g => `<span>${esc(g.textContent)}</span>`).join('')}</span>` };
  const t = (n.textContent || '').trim(); if (!t) return null;
  if (n.tagName === 'SMALL') return { html: `<b class="cap">${esc(t)}</b>` };
  return /[A-Za-z0-9]/.test(t) ? t : { html: `<span class="erow">${esc(t)}</span>` };
}
function segOut(s) {
  if (s == null || s === '') return null;
  if (typeof s === 'string' || typeof s === 'number') return String(s);
  if (s.nodeType) return nodeOut(s);
  if (s.br) return { br: 1 };
  if (s.pic) return typeof s.pic === 'string' ? { pic: s.pic } : nodeOut(s.pic);
  if (s.node) return nodeOut(s.node);
  if (s.say) return { listen: s.say };
  if (s.pair || s.pairEnd) return { line: 3.8 };   // blank ( × / ÷ ) blank = blank (Dec 29: no × printed before the choice)
  if (s.b) return { line: em(s.w) };
  if (s.c) return { circle: s.c, style: s.abc ? 'abc' : s.multi || s.wide ? 'list' : 'paren' };
  if (s.o) return [{ words: s.o.join(' / ') }, { write: 1 }];
  return null;
}
const ansOf = s => s.b ? s.b[0] : s.pair ? s.pair.join(' and ') + ' (either order)' : s.c ? [].concat(s.ans).join(', ') : s.o ? s.ans.replace(/^./, c => c.toUpperCase()) + (s.end || '') : null;
const items = sec => sec.items.map(it => ({ segs: it.segs.flatMap(s => { const o = segOut(s); return o == null ? [] : [].concat(o); }) }));

// P = one of PAPERS ({ id, name }), secs = the sections the hall made for it, name = her name
export function printModel(P, secs, name) {
  const sections = secs.map(sec => {
    const out = { part: sec.name || '', ins: String(sec.ins || '').replace(/\s*Tap the words\./, ' Write the sentence on the line.'), pts: sec.pts, ex: sec.ex, bank: sec.bank, cols: sec.cols, items: items(sec) };
    if (sec.story) out.passage = { title: sec.story.title, paras: [sec.story.text] };
    if (sec.letter) out.passage = { title: '', paras: [...sec.letter.letter.map(t => t.replace('{name}', name || 'friend').replace(/\*\*/g, '')), sec.letter.sign] };
    return out;
  });
  const key = secs.map(sec => ({ title: [sec.name, sec.log && !sec.name ? sec.log : '', sec.ins].filter(Boolean).join(' · '), pts: sec.pts,
    items: sec.items.map(it => { const say = it.segs.find(s => s && s.say), ans = it.segs.filter(s => s && typeof s === 'object' && !s.nodeType).map(ansOf).filter(Boolean);
      return { read: say ? say.say : '', ans: ans.join('  ·  ') }; }) }));
  return {
    game: 'pebble', crest: '🏝️', school: 'PEBBLE TOWN SCHOOL', title: `GRADE 2 ${P.name} Practice Exam`,
    tag: P.day ? `Like the real ${P.name} test on ${P.day}. Mayor Pebble wrote a new one just for you.` : 'Mayor Pebble wrote a new one just for you.',
    fields: [['Name', name || ''], ['Class', ''], ['Date', '']], total: 100, sections, key,
    keyNote: P.id === 'en' ? 'For the grown-up. Read each spelling word and its sentence aloud for the Spelling Words part, then mark the paper with this key.' : 'For the grown-up. Mark the paper with this key.',
  };
}
export const CSS_EXTRA = '';
