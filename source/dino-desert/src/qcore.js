// The question picker's pure parts (no page, no 3D): which version of an item to ask, its answer, and why.
// Shared by the desert's question box and the valley's dino questions on the main island (Frank, 30 Dec).
export const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const norm = t => String(t).trim().toLowerCase().replace(/[“”"]/g, '').replace(/[’]/g, "'").replace(/\s+/g, ' ').replace(/\s*([,.!?])\s*/g, '$1 ').replace(/[.!?]\s*$/, '').trim();
export const PROD = ['type', 'tiles', 'num', 'order', 'build', 'steps'];
export const any = a => a[(Math.random() * a.length) | 0];
// how often each tap kind is picked at the normal level: two-option picks least
const wRec = v => v.k === 'match' ? 3 : v.k === 'choice' ? (v.o.length >= 3 ? 3 : .4) : 1;
const wpick = (a, w) => { let s = 0; const ws = a.map(x => (s += w(x), s)); const r = Math.random() * s; return a[ws.findIndex(x => x >= r)] || a[0]; };
export const mode = { normalTyped: .55 }; // share of typed answers at the normal level

export function variant(it, hard, only) {
  if (it.gen) return Object.assign({ s: it.s }, it.gen(hard ? 'hard' : 'normal'));
  if (it.vs) {
    let vs = it.vs.map(v => typeof v === 'function' ? v() : v);
    // science words are never spelled: Lemon only has to know them, not write them (Frank, 31 Dec)
    if (it.s === 'Science') { const f = vs.filter(v => v.k !== 'type' && v.k !== 'tiles'); if (f.length) vs = f; }
    if (only) { const f = vs.filter(v => v.k === only || (only === 'passage' && v.passage)); if (f.length) vs = f; }
    const prod = vs.filter(v => PROD.includes(v.k)), rec = vs.filter(v => !PROD.includes(v.k));
    let v;
    // hard: a typed answer where there is one; otherwise never true/false or a two-way pick if anything harder is there (Frank, 31 Dec: the hard ones weren't hard)
    if (hard) { const tough = rec.filter(x => x.k !== 'tf' && !(x.k === 'choice' && x.o.length < 3)); v = prod.length ? any(prod) : wpick(tough.length ? tough : rec, x => x.k === 'match' ? 4 : x.k === 'order' ? 3 : wRec(x)); }
    else v = prod.length && (!rec.length || Math.random() < mode.normalTyped) ? any(prod) : wpick(rec, wRec);
    return Object.assign({ s: it.s }, v);
  }
  return hard && it.hard ? Object.assign({ s: it.s }, it.hard) : it;
}
// the answer, shown after a miss
export function answerText(v) {
  if (v.k === 'match') return v.pairs.map(([l, r]) => `${l} → ${String(r).trim()}`).join(' · ');
  if (v.k === 'order') return v.a.join(v.a.some(x => x.includes(' ')) ? ' → ' : ' ');
  if (v.k === 'build') return v.a.join(' ');
  if (v.k === 'steps') return v.answer;
  return String(v.a);
}
export function whyText(v, it) {
  if (v.why) return v.why; if (it.why) return it.why;
  if (it.vs) { const t = it.vs.find(x => typeof x !== 'function' && x.k === 'tf' && x.a === 'True'); if (t && t.q !== v.q) return t.q; }
  return v.hint || '';
}

