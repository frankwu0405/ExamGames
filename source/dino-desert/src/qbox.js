// The question box. Kinds:
//   choice  pick one (3 or 4 options, reshuffled every time)      tf     true or false
//   num     type a number on the keypad                            type   type the word (or finish the sentence)
//   tiles   spell the word with letter tiles                       order  tap the steps / words in the right order
//   build   build the sentence from word cards (some cards don't belong)
//   match   tap a left card, then its partner on the right
//   steps   maths in columns: fill in each step on the keypad
// A type question can carry a passage card (Reading): read the card, then type the answer.
// Levels (Dec 25 playtest): normal = about half typed / spelled / keypad, half tap; hard (grown-ups switch) = mostly typed.
// A wrong answer shows the right answer and one line on why, then the question comes back 3-5 questions later.
import { h, Q } from './engine/core.js';
import { sound } from './engine/sound.js';
import { FINALS, TOPIC } from './finals.js';
const BANK = FINALS;

// spelling words are read out loud with the browser's own voice (no audio files)
const speak = t => { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = .75; u.lang = 'en-US'; speechSynthesis.speak(u); } catch { } };
const qp = h('div', { class: 'qp hide' }); document.querySelector('.ui').append(qp);
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = t => String(t).trim().toLowerCase().replace(/[“”"]/g, '').replace(/[’]/g, "'").replace(/\s+/g, ' ').replace(/\s*([,.!?])\s*/g, '$1 ').replace(/[.!?]\s*$/, '').trim();
const PROD = ['type', 'tiles', 'num', 'order', 'build', 'steps'];
const any = a => a[(Math.random() * a.length) | 0];
// how often each tap kind is picked at the normal level: two-option picks least
const wRec = v => v.k === 'match' ? 3 : v.k === 'choice' ? (v.o.length >= 3 ? 3 : .4) : 1;
const wpick = (a, w) => { let s = 0; const ws = a.map(x => (s += w(x), s)); const r = Math.random() * s; return a[ws.findIndex(x => x >= r)] || a[0]; };
export const mode = { normalTyped: .55 }; // share of typed answers at the normal level

export function variant(it, hard, only) {
  if (it.gen) return Object.assign({ s: it.s }, it.gen(hard ? 'hard' : 'normal'));
  if (it.vs) {
    let vs = it.vs.map(v => typeof v === 'function' ? v() : v); if (only) { const f = vs.filter(v => v.k === only || (only === 'passage' && v.passage)); if (f.length) vs = f; }
    const prod = vs.filter(v => PROD.includes(v.k)), rec = vs.filter(v => !PROD.includes(v.k));
    let v;
    if (hard) v = prod.length ? any(prod) : wpick(rec, x => x.k === 'tf' ? .3 : wRec(x));
    else v = prod.length && (!rec.length || Math.random() < mode.normalTyped) ? any(prod) : wpick(rec, wRec);
    return Object.assign({ s: it.s }, v);
  }
  return hard && it.hard ? Object.assign({ s: it.s }, it.hard) : it;
}
// which questions each part of the desert asks (Frank's finals units)
export const POOLS = {
  reading: FINALS.filter(it => it.s === 'Reading'), science: FINALS.filter(it => it.s === 'Science'),
  words: FINALS.filter(it => it.s === 'Words' || it.s === 'Spelling' || it.s === 'Grammar'), maths: FINALS.filter(it => it.s === 'Maths'), all: FINALS,
  spelling: FINALS.filter(it => it.s === 'Spelling'), vocab: FINALS.filter(it => it.s === 'Words') }; // the last two only for ?qtest
// Each layer leads with its own subject; about 30% of its questions come from the other subjects (the layers before it, and maths,
// so Lemon never goes a whole layer without maths). Dec 25 playtest.
export const MIX = { reading: ['maths'], science: ['reading', 'maths'], words: ['reading', 'science', 'maths'], maths: ['reading', 'science', 'words'] };
const REVIEW = .3;

// picking: avoid the last few; a missed question comes back 3-5 questions later
const recent = [], later = [];
let asked = 0;
function fromPool(pool) { const fresh = pool.filter(it => !recent.includes(it)); const it = any(fresh.length ? fresh : pool); recent.push(it); if (recent.length > 14) recent.shift(); return it; }
export function pick(unit) {
  asked++; const due = later.findIndex(q => q.at <= asked); if (due >= 0) return later.splice(due, 1)[0].it;
  let key = unit; if (MIX[unit] && Math.random() < REVIEW) key = any(MIX[unit]);
  let pool = POOLS[key] || BANK.filter(it => !key || it.u === key); if (!pool.length) pool = BANK;
  return fromPool(pool);
}
function comeBack(it) { const i = later.findIndex(q => q.it === it); if (i >= 0) later.splice(i, 1); later.push({ it, at: asked + 3 + ((Math.random() * 3) | 0) }); }

// what Lemon gets wrong is kept (main.js hands this to the desert save)
let logFn = null; export const onAnswer = fn => { logFn = fn; };

// the answer, shown after a miss
export function answerText(v) {
  if (v.k === 'match') return v.pairs.map(([l, r]) => `${l} → ${String(r).trim()}`).join(' · ');
  if (v.k === 'order') return v.a.join(v.a.some(x => x.includes(' ')) ? ' → ' : ' ');
  if (v.k === 'build') return v.a.join(' ');
  if (v.k === 'steps') return v.answer;
  return String(v.a);
}
function whyText(v, it) {
  if (v.why) return v.why; if (it.why) return it.why;
  if (it.vs) { const t = it.vs.find(x => typeof x !== 'function' && x.k === 'tf' && x.a === 'True'); if (t && t.q !== v.q) return t.q; }
  return v.hint || '';
}

let keyFn = null; addEventListener('keydown', e => { if (keyFn && !e.target.closest('input')) keyFn(e); });
// ask one question. o: { unit, hard, item } → resolves true (right) or false (wrong)
export function ask(o = {}) {
  const it = o.item || pick(o.unit), v = variant(it, o.hard, o.only), box = h('div', { class: 'qo k-' + v.k }), msg = h('div', { class: 'qm' });
  qp.innerHTML = ''; const isHard = !!(o.hard && (it.hard || it.vs || it.gen)); qp.classList.toggle('hard', isHard);
  if (v.passage) qp.append(h('div', { class: 'qcard' }, h('small', {}, 'Read the card'), v.passage));
  qp.append(h('p', { class: 'q' }, h('em', {}, v.s + (TOPIC[it.tp] ? ' · ' + TOPIC[it.tp] : '') + (isHard ? ' · Hard' : '')), v.q), box, msg); window.__qv = v;
  const B = (t, cls) => h('button', { type: 'button', class: cls }, t);
  return new Promise(res => { let done = false;
    const end = (ok, el, given) => { if (done) return; done = true; keyFn = null; box.querySelectorAll('button,input').forEach(x => x.disabled = true); sound(ok ? 'right' : 'wrong');
      try { logFn && logFn({ ok, it, v, given: given == null ? '' : String(given) }); } catch { }
      if (ok) { el && el.classList.add('right'); setTimeout(() => { qp.classList.add('hide'); res(true); }, 420); return; }
      el && el.classList.add('wrong'); comeBack(it);
      const ans = answerText(v); let why = whyText(v, it); if (why.startsWith(ans)) why = why.slice(ans.length).replace(/^[.\s]+/, ''); const go = B('Got it', 'go gotit');
      msg.innerHTML = ''; msg.classList.add('teach');
      msg.append(h('div', {}, h('b', {}, 'The answer: '), h('span', { class: 'ans' }, ans)), why ? h('div', { class: 'why' }, why) : '', go);
      const fin = () => { if (fin.d) return; fin.d = true; keyFn = null; qp.classList.add('hide'); msg.classList.remove('teach'); res(false); };
      setTimeout(() => { go.onclick = fin; keyFn = e => { if (e.key === 'Enter' || e.key === ' ') fin(); }; }, 400); // a beat, so a double tap can't skip the answer
      if (Q.has('auto')) setTimeout(fin, 1600); };
    const pad = (onKey, rem) => { const p = h('div', { class: 'pad' }); [...'123456789', ...(rem ? ['R'] : []), '0', '⌫', '✓'].forEach(k => { const b = B(k, k === '✓' ? 'go' : ''); b.onclick = () => onKey(k); p.append(b); });
      keyFn = e => { if (/^[0-9]$/.test(e.key)) onKey(e.key); else if (rem && /^r$/i.test(e.key)) onKey('R'); else if (e.key === 'Backspace') onKey('⌫'); else if (e.key === 'Enter') onKey('✓'); }; return p; };
    const same = (a, b) => String(a).replace(/\s/g, '').toUpperCase() === String(b).replace(/\s/g, '').toUpperCase();
    if (v.k === 'choice' || v.k === 'tf') { const opts = v.k === 'tf' ? ['True', 'False'] : shuf(v.o); box.classList.toggle('four', opts.length > 3); box.classList.toggle('two', opts.length === 2);
      opts.forEach((t, i) => { const b = B(t); b.dataset.n = i + 1; b.onclick = () => end(t === v.a, b, t); box.append(b); });
      keyFn = e => { const b = box.querySelector(`[data-n="${e.key}"]`); if (b && !b.disabled) b.click(); }; }
    else if (v.k === 'num') { const d = h('div', { class: 'numv' }, ' '); let val = '';
      const put = k => { if (done) return; if (k === '⌫') val = val.slice(0, -1); else if (k === '✓') { if (val) end(same(val, v.a), d, val); return; } else if (val.length < 7) val += k; d.textContent = val || ' '; };
      box.append(d, pad(put, v.rem)); }
    else if (v.k === 'steps') { // the sum in columns, then one small step at a time
      const board = h('pre', { class: 'col' }, v.board), lines = h('div', { class: 'stepl' }), prompt = h('div', { class: 'stepq' }), d = h('div', { class: 'numv' }, ' '); let i = 0, val = '';
      const show = () => { prompt.textContent = `Step ${i + 1} of ${v.steps.length}: ${v.steps[i].q}`; d.textContent = ' '; val = ''; };
      const put = k => { if (done) return; if (k === '⌫') val = val.slice(0, -1); else if (k === '✓') { if (!val) return; const st = v.steps[i];
          if (!same(val, st.a)) return end(false, d, `step ${i + 1}: ${val}`);
          lines.append(h('div', {}, '✓ ' + (st.done || `${st.q} ${st.a}`))); sound('pop'); i++; if (i >= v.steps.length) return end(true, d, ''); show(); return; }
        else if (val.length < 6) val += k; d.textContent = val || ' '; };
      box.append(h('div', { class: 'steprow' }, board, h('div', { class: 'stepr' }, lines, prompt, d)), pad(put, v.steps.some(s => /R/.test(s.a)))); show(); }
    else if (v.k === 'type') { const inp = h('input', { class: 'typein', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Type your answer' });
      const okT = t => [v.a, ...(v.alt || [])].some(a => norm(t) === norm(a)) || (v.key && (' ' + norm(t).replace(/[,.!?]/g, '') + ' ').includes(' ' + norm(v.key) + ' '));
      const go = () => { const t = inp.value; if (!t.trim()) return; end(okT(t), inp, t); }; const g = B('Attack!', 'go'); g.onclick = go;
      inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go(); };
      if (v.say) { const hearB = B('🔊 Hear it again', 'hear'); hearB.onclick = () => { speak(v.say); inp.focus(); }; box.append(hearB); setTimeout(() => speak(v.say), 250); } // spelling: the word is read out loud
      box.append(inp, g); if (!v.say && !v.long && !v.key) msg.textContent = v.a.length === 1 ? '1 letter.' : `${v.a.length} letters.`; setTimeout(() => inp.focus(), 60); }
    else if (v.k === 'tiles') { const w = v.a, sl = h('div', { class: 'slots' }), row = h('div', { class: 'tiles' }); [...w].forEach(() => sl.append(h('span'))); box.append(sl, row); const got = [];
      const draw = () => [...sl.children].forEach((s, i) => { s.textContent = got[i] ? got[i].textContent : ''; s.classList.toggle('f', !!got[i]); });
      shuf([...w, ...(v.x || '').split('')]).forEach(ch => { const b = B(ch); b.onclick = () => { got.push(b); b.disabled = true; draw(); if (got.length === w.length) { const s = got.map(x => x.textContent).join(''); end(s === w, sl, s); } }; row.append(b); });
      const u = B('Undo', 'undo'); u.onclick = () => { const l = got.pop(); if (l) l.disabled = false; draw(); }; row.append(u); }
    else if (v.k === 'order' || v.k === 'build') { const list = h('div', { class: 'olist' + (v.k === 'build' ? ' bl' : '') }), row = h('div', { class: 'orow' }); v.a.forEach(() => list.append(h('div'))); box.append(list, row); const got = [];
      const draw = () => [...list.children].forEach((c, i) => { c.textContent = got[i] ? (v.k === 'build' ? got[i].t : (i + 1) + '. ' + got[i].t) : (v.k === 'build' ? '' : (i + 1) + '.'); c.classList.toggle('f', !!got[i]); }); draw();
      shuf([...v.a, ...(v.x || [])]).forEach(t => { const b = B(t); b.onclick = () => { got.push({ t, b }); b.disabled = true; draw(); if (got.length === v.a.length) { const s = got.map(x => x.t); end(s.join('|') === v.a.join('|'), list, s.join(' ')); } }; row.append(b); });
      const u = B('Undo', 'undo'); u.onclick = () => { const l = got.pop(); if (l) l.b.disabled = false; draw(); }; row.append(u); }
    else if (v.k === 'match') { const Lc = h('div', { class: 'mcol' }), Rc = h('div', { class: 'mcol' }); box.append(Lc, Rc); let sel = null, n = 0;
      const want = new Map(); // a right card is right for a left card when its text is that card's partner (two "count" cards are the same answer)
      shuf(v.pairs).forEach(([l, r]) => { const b = B(l); b.dataset.l = l; want.set(b, String(r).trim()); b.onclick = () => { Lc.querySelectorAll('button').forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); }; Lc.append(b); });
      shuf(v.pairs).forEach(([, r]) => { const t = String(r).trim(), b = B(t); b.onclick = () => { if (!sel) return; if (want.get(sel) === t) { sel.classList.remove('sel'); sel.classList.add('right'); b.classList.add('right'); sel.disabled = b.disabled = true; sel = null; sound('pop'); if (++n === v.pairs.length) end(true, null, ''); } else end(false, b, `${sel.dataset.l} → ${t}`); }; Rc.append(b); }); }
    qp.classList.remove('hide');
    // test mode: ?auto answers by itself (right), ?auto=wrong gets them wrong, ?auto=mix alternates
    if (Q.has('auto')) { const m = Q.get('auto'); ask.n = (ask.n || 0) + 1; const right = m === 'wrong' ? false : m === 'mix' ? ask.n % 2 === 1 : true; setTimeout(() => end(right, null, '(auto)'), 900); }
  });
}
