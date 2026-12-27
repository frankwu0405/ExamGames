// The paper kit: how a question line is described (plain data, so a paper in progress can be saved), and how each kind is marked.
// A line is a list of segments:
//   'text' · { br } new line · { pic } big picture · { say } listen button · { words } the scrambled words of a sentence pattern
//   { b: [answers], pts, w, num } a blank · { c: [options], ans, pts, abc, tf } circle one · { sel: [options], ans, pts } pick from a list
//   { sent: { keys, need, some, model, open }, pts } an answer in a sentence · { exact: [targets], pts } write the whole sentence
//   { own: [words], pts } your own sentence with one of the words · { essay } the writing paragraph · { eq: {...}, pts } a word problem
import { known } from './dict.js';

export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = a => a[(Math.random() * a.length) | 0];
export const ri = (a, b) => a + ((Math.random() * (b - a + 1)) | 0);
// missed last time first, then fresh ones
export function choose(pool, n, key, miss) { const a = shuffle(pool), m = miss || new Set(); return [...a.filter(x => m.has(key(x))), ...a.filter(x => !m.has(key(x)))].slice(0, n); }

export const B = (ans, pts = 1, w = 140, num = false) => ({ b: [].concat(ans).map(String), pts, w, num });
export const C = (c, ans, pts = 1, o = {}) => ({ c, ans, pts, ...o });
export const SEL = (sel, ans, pts = 1) => ({ sel, ans, pts });
export const SENT = ({ pts = 2, ...sent }) => ({ sent, pts });
export const EXACT = (targets, pts = 2) => ({ exact: [].concat(targets), pts });
export const OWN = (words, pts = 2) => ({ own: words, pts });

const STOP = new Set('the a an and or but to of in on at for with from by is are was were be been it its he she they we you i his her their our my your him them me us this that these those there here what why how who where when which do does did has have had can could will would not no yes so very just like up down out about into over after before then than because also all some any much many more most one two three only'.split(' '));
export const contentWords = s => [...new Set(String(s).toLowerCase().replace(/[’']/g, '').match(/[a-z]{3,}/g) || [])].filter(w => !STOP.has(w));

export const norm = s => String(s == null ? '' : s).toLowerCase().replace(/[’‘`]/g, '\'').replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
const bare = s => norm(s).replace(/[.?!,;:"]/g, '').replace(/\s+/g, ' ').trim();
const tokens = s => norm(s).replace(/[’']/g, '').match(/[a-z0-9]+/g) || [];
const hasWord = (text, alt) => { const t = tokens(text), a = tokens(alt); if (!a.length) return false;
  if (a.length > 1) return bare(text).replace(/'/g, '').includes(a.join(' '));
  const w = a[0], stem = w.length > 5 ? w.slice(0, w.length - 2) : w.length > 3 ? w.slice(0, 4) : w;
  return t.some(x => x === w || (stem.length >= 4 && x.startsWith(stem)) || x === w + 's' || x + 's' === w); };
// a sentence: starts with a capital, ends with . ? or !, has at least 4 words
export const sentenceForm = s => { s = String(s || '').trim(); return { cap: /^[A-Z]/.test(s), end: /[.?!]["”]?$/.test(s), long: tokens(s).length >= 4 }; };

// ---------------------------------------------------------------- marking: each returns { got, max, fix?, note?, est? }
export function markSeg(s, v) {
  const val = v == null ? '' : v;
  if (s.b) { const ok = s.b.some(a => s.num ? numEq(a, val) : bare(a) === bare(val)); return { got: ok ? s.pts : 0, max: s.pts, fix: ok ? '' : s.b[0] }; }
  if (s.c || s.sel) { const ok = val === s.ans; return { got: ok ? s.pts : 0, max: s.pts, fix: ok ? '' : s.ans }; }
  if (s.exact) return markExact(s, val);
  if (s.sent) return markSent(s, val);
  if (s.own) return { max: s.pts, got: 0 }; // marked together, see markOwn
  if (s.eq) return markEq(s, val || {});
  return { got: 0, max: 0 };
}
const numEq = (a, v) => { const f = x => String(x).toLowerCase().replace(/remainder|rem\.?/g, 'r').replace(/[\s,]/g, ''); return f(a) === f(v) && f(v) !== ''; };

// a whole sentence: the right words in the right order 1.5, the capital and the end mark 0.5 (Lemon's paper takes off 0.5 for these)
function markExact(s, val) {
  const want = s.exact, ok = want.some(t => bare(t).replace(/'/g, '') === bare(val).replace(/'/g, ''));
  if (!ok) return { got: 0, max: s.pts, fix: want[0] };
  const f = sentenceForm(val), want0 = want.find(t => bare(t).replace(/'/g, '') === bare(val).replace(/'/g, '')) || want[0], endOk = f.end && String(val).trim().slice(-1) === want0.trim().slice(-1);
  const off = (f.cap ? 0 : .25) + (endOk ? 0 : .25);
  return { got: s.pts - off, max: s.pts, fix: off ? want0 : '', note: off ? (f.cap ? '' : 'Capital letter! ') + (endOk ? '' : `End with "${want0.trim().slice(-1)}".`) : '' };
}

// an answer in a sentence: the key ideas (most of the points), then a whole sentence (0.5)
function markSent(s, val) {
  const S = s.sent, max = s.pts, t = String(val || '').trim(); if (!t) return { got: 0, max, fix: S.model };
  const f = sentenceForm(t), formOk = f.cap && f.end && f.long, idea = max - .5;
  if (S.open) { const n = tokens(t).length, why = /\bbecause\b|\bso\b|\bit is\b|\bthey are\b|\bi like\b|\bi love\b/i.test(t);
    const got = Math.min(max, (n >= 5 ? idea * (why ? 1 : .6) : n >= 2 ? idea * .4 : 0) + (formOk ? .5 : 0));
    return { got: Math.round(got * 2) / 2, max, fix: got < max ? S.model : '', note: !why && n >= 5 ? 'Say why: use "because".' : '', est: 1 }; }
  let hit = 0, any = 0;
  if (S.some) { const all = [...new Set(S.keys.flat())]; any = all.filter(a => hasWord(t, a)).length; hit = any >= S.some ? 1 : any ? .5 : 0; }
  else { const need = S.need || S.keys.length; any = S.keys.filter(g => g.some(a => hasWord(t, a))).length; hit = any >= need ? 1 : any ? .5 : 0; }
  const got = hit ? idea * hit + (formOk ? .5 : 0) : 0;
  return { got: Math.round(got * 4) / 4, max, fix: hit < 1 || !formOk ? S.model : '', note: hit && !formOk ? 'Write a whole sentence: capital letter, full stop.' : '' };
}

// three of your own sentences, each with a different word from the box: the word 1, at least 5 words 0.5, capital and full stop 0.5
export function markOwn(segs, vals) {
  const usedW = new Set();
  return segs.map((s, i) => { const t = String(vals[i] || '').trim(); if (!t) return { got: 0, max: s.pts, est: 1 };
    const w = s.own.find(x => !usedW.has(x) && hasWord(t, x)); if (w) usedW.add(w);
    const f = sentenceForm(t), n = tokens(t).length, got = (w ? 1 : 0) + (w && n >= 5 ? .5 : 0) + (w && f.cap && f.end ? .5 : 0);
    return { got, max: s.pts, est: 1, note: !w ? 'Use one of the words from the box (each word once).' : n < 5 ? 'Make the sentence longer.' : !(f.cap && f.end) ? 'Capital letter and full stop!' : '' }; });
}

// the writing paragraph: Format 3, Spelling 2, Grammar 2, Style 3, the same boxes as Lemon's paper. The computer can only estimate,
// so every part is marked "estimate" and a grown-up can change it in the settings.
export function markEssay(v) {
  v = v || {}; const text = String(v.text || '').trim(), title = String(v.title || '').trim(), date = String(v.date || '').trim();
  const sents = text.split(/(?<=[.?!])\s+/).map(x => x.trim()).filter(Boolean), words = tokens(text);
  const r = { format: 0, spelling: 0, grammar: 0, style: 0, wrong: [], n: sents.length, words: words.length };
  if (title) r.format += 1; if (/\d|january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday/i.test(date)) r.format += 1;
  if (sents.length) r.format += sents.every(x => /^["“]?[A-Z0-9]/.test(x)) ? 1 : sents.filter(x => /^["“]?[A-Z0-9]/.test(x)).length >= sents.length / 2 ? .5 : 0;
  if (words.length < 15) return { ...r, total: r.format, note: 'The paragraph is very short.' };
  const raw = text.match(/[A-Za-z’']+/g) || [];
  // words with a capital are skipped (names, the start of a sentence), so this can miss a few: it is only an estimate
  r.wrong = [...new Set(raw.filter(w => /^[a-z]/.test(w)).map(w => w.replace(/[’']s$/, '')).filter(w => !known(w)))];
  r.spelling = r.wrong.length === 0 ? 2 : r.wrong.length <= 2 ? 1.5 : r.wrong.length <= 4 ? 1 : .5;
  let g = 2; if (/(^|[\s.,!?])i([\s'’]|$)/.test(text)) g -= .5; if (!/[.?!]["”]?$/.test(text)) g -= .5; if (sents.some(x => tokens(x).length > 26)) g -= .5; if (/\b(\w+) \1\b/i.test(text)) g -= .5;
  if (/\b(he|she|it|my \w+) (go|have|like|want|eat|play|do)\b/i.test(text)) g -= .5;
  r.grammar = Math.max(0, g);
  const first = sents[0] || '', last = sents[sents.length - 1] || '';
  if (/[?!]["”]?$/.test(first) || /^(do you|have you|did you|guess|can you|what|who|imagine|wow)/i.test(first)) r.style += 1;
  r.style += sents.length >= 7 ? 1 : sents.length >= 5 ? .5 : 0;
  if (sents.length >= 4 && /that'?s why|that is why|\bso\b|i love|i like|best|forever|always|in the end|really|never forget/i.test(last)) r.style += 1; else if (sents.length >= 6) r.style += .5;
  r.total = r.format + r.spelling + r.grammar + r.style; return r;
}

// a word problem: each equation step 2 (the right numbers and sign 1, the right result 1), the answer 1, the unit 1.
// One-step problems have one step (4 points), two-step problems two (6 points).
const OPS = { '×': /[×x*]/, '÷': /[÷/]/, '+': /\+/, '−': /[-−–]/ };
function markEq(s, v) {
  const E = s.eq, eq = String(v.eq || '').toLowerCase().replace(/remainder/g, 'r'), ans = String(v.ans || '').toLowerCase();
  const nums = (eq.match(/\d+/g) || []).map(Number), steps = E.steps || [{ a: E.a, op: E.op, b: E.b, res: E.res }];
  let got = 0;
  for (const st of steps) { const ok = OPS[st.op].test(eq) && nums.includes(st.a) && nums.includes(st.b); if (ok) got += 1 + (nums.includes(st.res) ? 1 : 0); }
  const ansN = (ans.match(/\d+/g) || []).map(Number), ansOk = ansN[0] === E.ans, unitOk = E.units.some(u => new RegExp('\\b' + u + '\\b').test(ans));
  got += (ansOk ? 1 : 0) + (ansOk && unitOk ? 1 : 0);
  return { got, max: s.pts, fix: got < s.pts ? `${E.show}. Ans: ${E.ans} ${E.units[0]}` : '', note: ansOk && !unitOk ? 'Remember the unit!' : '' };
}

// the finals essay: three paragraphs in the A–G order (A Title; B Hook; C Topic sentence; D, E Supporting details;
// F Concluding sentence; G Ending sentence), 15 points: Format 4, Spelling 3, Grammar 3, Style 5. Only an estimate.
export const ESSAY_MAX = { format: 4, spelling: 3, grammar: 3, style: 5 };
export function markEssay3(v) {
  v = v || {}; const P = [0, 1, 2].map(i => String((v.p || [])[i] || '').trim()), text = P.join(' ').trim(), title = String(v.title || '').trim(), date = String(v.date || '').trim();
  const split = t => t.split(/(?<=[.?!]["”]?)\s+/).map(x => x.trim()).filter(Boolean), S = P.map(split), sents = S.flat(), words = tokens(text);
  const r = { format: 0, spelling: 0, grammar: 0, style: 0, wrong: [], n: sents.length, words: words.length, max: ESSAY_MAX, three: 1 };
  if (title) r.format += 1; if (/\d|january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday/i.test(date)) r.format += 1;
  if (P.every(Boolean)) r.format += 1;
  if (sents.length) r.format += sents.every(x => /^["“]?[A-Z0-9]/.test(x)) ? 1 : sents.filter(x => /^["“]?[A-Z0-9]/.test(x)).length >= sents.length / 2 ? .5 : 0;
  if (words.length < 20) { r.total = r.format; r.note = 'The essay is very short.'; return r; }
  const raw = text.match(/[A-Za-z’']+/g) || [];
  r.wrong = [...new Set(raw.filter(w => /^[a-z]/.test(w)).map(w => w.replace(/[’']s$/, '')).filter(w => !known(w)))];
  r.spelling = r.wrong.length === 0 ? 3 : r.wrong.length <= 2 ? 2.5 : r.wrong.length <= 4 ? 2 : r.wrong.length <= 7 ? 1.5 : 1;
  let g = 3; if (/(^|[\s.,!?])i([\s'’]|$)/.test(text)) g -= .5; if (P.some(p => p && !/[.?!]["”]?$/.test(p))) g -= .5; if (sents.some(x => tokens(x).length > 26)) g -= .5; if (/\b(\w+) \1\b/i.test(text)) g -= .5;
  if (/\b(he|she|it|my \w+) (go|have|like|want|eat|play|do)\b/i.test(text)) g -= .5;
  r.grammar = Math.max(0, g);
  const first = S[0][0] || '', last = S[2][S[2].length - 1] || '';
  if (/[?!]["”]?$/.test(first) || /^(do you|have you|did you|guess|can you|what|who|imagine|wow|one day|once)/i.test(first)) r.style += 1;   // B hook
  if (S[0].length >= 2) r.style += 1;                                                                                                       // C topic sentence after the hook
  r.style += S[1].length >= 4 ? 1.5 : S[1].length >= 2 ? 1 : S[1].length ? .5 : 0;                                                        // D, E details
  if (S[2].length >= 2) r.style += 1; else if (S[2].length) r.style += .5;                                                                    // F, G
  if (/that'?s why|that is why|\bso\b|i love|i like|best|forever|always|in the end|really|never forget|the end/i.test(last)) r.style += .5;
  r.style = Math.min(5, r.style);
  r.total = r.format + r.spelling + r.grammar + r.style; return r;
}
