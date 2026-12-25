// The question box: the 7 kinds from the Underworld, each with a normal and a hard version.
//   choice  pick one of 3 (hard versions usually have 4 and closer wrong answers)
//   tf      true or false
//   num     type a number on the keypad
//   type    type the word
//   tiles   spell the word with letter tiles (x = extra letters that don't belong)
//   order   tap the steps in the right order
//   match   tap a left card, then its partner on the right
// A question is { s: subject, k: kind, q, a, o, pairs, x, hint, hard: { ...the harder version } } (the same shape as the Underworld bank).
// A wrong answer shows a clue, and that question comes back later in the same fight.
import { h, Q } from './engine/core.js';
import { sound } from './engine/sound.js';
import { FINALS } from './finals.js';
const BANK = FINALS;

const qp = h('div', { class: 'qp hide' }); document.querySelector('.ui').append(qp);
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = t => String(t).trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.!?]$/, '');
// Finals items come three ways: { vs: [versions] } (asked a different way each time), { gen } (maths, made fresh each time), or the old { ...normal, hard }.
const EASY = ['choice', 'tf', 'match'], any = a => a[(Math.random() * a.length) | 0];
export function variant(it, hard) {
  if (it.gen) return Object.assign({ s: it.s }, it.gen(hard ? 'hard' : 'easy'));
  if (it.vs) { let p = hard ? it.vs.filter(v => v.k !== 'tf' && v.k !== 'choice') : it.vs.filter(v => EASY.includes(v.k)); if (!p.length) p = it.vs; return Object.assign({ s: it.s }, any(p)); }
  return hard && it.hard ? Object.assign({ s: it.s }, it.hard) : it;
}
// which questions each part of the desert asks (Frank's finals units)
export const POOLS = {
  reading: FINALS.filter(it => it.s === 'Reading'), science: FINALS.filter(it => it.s === 'Science'),
  words: FINALS.filter(it => it.s === 'Words' || it.s === 'Grammar'), maths: FINALS.filter(it => it.s === 'Maths'), all: FINALS };

// picking: from one unit (or all), avoid the last few, wrong ones come back
let again = null; const recent = [];
export function pick(unit) {
  if (again) { const q = again; again = null; return q; }
  let pool = POOLS[unit] || BANK.filter(it => !unit || it.u === unit); if (!pool.length) pool = BANK;
  const fresh = pool.filter(it => !recent.includes(it)); const it = (fresh.length ? fresh : pool)[(Math.random() * (fresh.length || pool.length)) | 0];
  recent.push(it); if (recent.length > Math.min(10, pool.length - 1)) recent.shift(); return it;
}

let keyFn = null; addEventListener('keydown', e => { if (keyFn && !e.target.closest('input')) keyFn(e); });
// ask one question. o: { unit, hard, item } → resolves true (right) or false (wrong)
export function ask(o = {}) {
  const it = o.item || pick(o.unit), v = variant(it, o.hard), box = h('div', { class: 'qo k-' + v.k }), msg = h('div', { class: 'qm' });
  qp.innerHTML = ''; const isHard = !!(o.hard && (it.hard || it.vs || it.gen)); qp.classList.toggle('hard', isHard);
  qp.append(h('p', { class: 'q' }, h('em', {}, v.s + (isHard ? ' · Hard' : '')), v.q), box, msg); window.__qv = v;
  const clue = () => v.hint || ((v.k === 'type' || v.k === 'tiles') ? `It starts with “${v.a[0]}”.` : 'Read it again, slowly.');
  const B = (t, cls) => h('button', { type: 'button', class: cls }, t);
  return new Promise(res => { let done = false;
    const end = (ok, el) => { if (done) return; done = true; keyFn = null; box.querySelectorAll('button,input').forEach(x => x.disabled = true); sound(ok ? 'right' : 'wrong');
      if (ok) { el && el.classList.add('right'); setTimeout(() => { qp.classList.add('hide'); res(true); }, 420); }
      else { el && el.classList.add('wrong'); msg.innerHTML = ''; msg.append(h('b', {}, 'Not that one. '), 'Clue: ' + clue()); again = it; setTimeout(() => { qp.classList.add('hide'); res(false); }, 1500); } };
    if (v.k === 'choice' || v.k === 'tf') { const opts = v.k === 'tf' ? ['True', 'False'] : shuf(v.o); box.classList.toggle('four', opts.length > 3);
      opts.forEach((t, i) => { const b = B(t); b.dataset.n = i + 1; b.onclick = () => end(t === v.a, b); box.append(b); });
      keyFn = e => { const b = box.querySelector(`[data-n="${e.key}"]`); if (b && !b.disabled) b.click(); }; }
    else if (v.k === 'num') { const d = h('div', { class: 'numv' }, ' '), pad = h('div', { class: 'pad' }); box.append(d, pad); let val = '';
      const put = k => { if (done) return; if (k === '⌫') val = val.slice(0, -1); else if (k === '✓') { if (val) end(val.replace(/\s/g, '').toUpperCase() === String(v.a).replace(/\s/g, '').toUpperCase(), d); return; } else if (val.length < 7) val += k; d.textContent = val || ' '; };
      [...'123456789', ...(v.rem ? ['R'] : []), '0', '⌫', '✓'].forEach(k => { const b = B(k, k === '✓' ? 'go' : ''); b.onclick = () => put(k); pad.append(b); });
      keyFn = e => { if (/^[0-9]$/.test(e.key)) put(e.key); else if (v.rem && /^r$/i.test(e.key)) put('R'); else if (e.key === 'Backspace') put('⌫'); else if (e.key === 'Enter') put('✓'); }; }
    else if (v.k === 'type') { const inp = h('input', { class: 'typein', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Type your answer' });
      const go = () => { const t = inp.value; if (!t.trim()) return; end([v.a, ...(v.alt || [])].some(a => norm(t) === norm(a)), inp); }; const g = B('Attack!', 'go'); g.onclick = go;
      inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go(); }; box.append(inp, g); msg.textContent = `${v.a.length} letters.`; setTimeout(() => inp.focus(), 60); }
    else if (v.k === 'tiles') { const w = v.a, sl = h('div', { class: 'slots' }), row = h('div', { class: 'tiles' }); [...w].forEach(() => sl.append(h('span'))); box.append(sl, row); const got = [];
      const draw = () => [...sl.children].forEach((s, i) => { s.textContent = got[i] ? got[i].textContent : ''; s.classList.toggle('f', !!got[i]); });
      shuf([...w, ...(v.x || '').split('')]).forEach(ch => { const b = B(ch); b.onclick = () => { got.push(b); b.disabled = true; draw(); if (got.length === w.length) end(got.map(x => x.textContent).join('') === w, sl); }; row.append(b); });
      const u = B('Undo', 'undo'); u.onclick = () => { const l = got.pop(); if (l) l.disabled = false; draw(); }; row.append(u); }
    else if (v.k === 'order') { const list = h('div', { class: 'olist' }), row = h('div', { class: 'orow' }); v.a.forEach((_, i) => list.append(h('div', {}, (i + 1) + '.'))); box.append(list, row); const got = [];
      shuf(v.a).forEach(t => { const b = B(t); b.onclick = () => { got.push(t); b.disabled = true; const c = list.children[got.length - 1]; c.textContent = got.length + '. ' + t; c.classList.add('f'); if (got.length === v.a.length) end(got.join('|') === v.a.join('|'), list); }; row.append(b); }); }
    else if (v.k === 'match') { const Lc = h('div', { class: 'mcol' }), Rc = h('div', { class: 'mcol' }); box.append(Lc, Rc); let sel = null, n = 0;
      shuf(v.pairs).forEach(([l]) => { const b = B(l); b.dataset.l = l; b.onclick = () => { Lc.querySelectorAll('button').forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); }; Lc.append(b); });
      shuf(v.pairs).forEach(([l, r]) => { const b = B(r); b.onclick = () => { if (!sel) return; if (sel.dataset.l === l) { sel.classList.remove('sel'); sel.classList.add('right'); b.classList.add('right'); sel.disabled = b.disabled = true; sel = null; sound('pop'); if (++n === v.pairs.length) end(true, null); } else end(false, b); }; Rc.append(b); }); }
    qp.classList.remove('hide');
    // test mode: ?auto answers by itself (right), ?auto=wrong gets them wrong, ?auto=mix alternates
    if (Q.has('auto')) { const m = Q.get('auto'); ask.n = (ask.n || 0) + 1; const right = m === 'wrong' ? false : m === 'mix' ? ask.n % 2 === 1 : true; setTimeout(() => end(right, null), 900); }
  });
}
