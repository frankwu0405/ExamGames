// The question box: 7 kinds (choose, true/false, number, type, letter tiles, put in order, match), each item
// can have a harder version. Missed items come back a few questions later and more often on later days.
// The bank is Lemon's finals content (bank.js): every item is one fact asked several ways (vs), picked by level.

import { FINALS } from './bank.js';
export const BANK = FINALS;

// ---------- picking. Stats live in the save (S.q).
let S = null, since = 0; const soon = [], recent = [];
export function bindStats(save) { S = save; S.q = S.q || { it: {}, due: [] }; }
const idOf = it => it.id || (it.id = it.gen ? it.tp + ':' + it.name : it.vs ? it.tp + ':' + it.vs[0].q : it.s + ':' + it.q);
function weight(it) { const r = S.q.it[idOf(it)] || { r: 0, w: 0 }; let w = 1; w *= 1 + Math.min(4, r.w * 1.5) / (1 + r.r * .5); if (S.q.due.includes(idOf(it))) w *= 3; if (r.r >= 3 && !r.w) w *= .4; return w; }
function pick(pool) {
  since++; const back = soon.find(x => x.at <= since && pool.includes(x.it)); if (back) { soon.splice(soon.indexOf(back), 1); return back.it; }
  let cand = pool.filter(it => !recent.includes(it)); if (!cand.length) cand = pool;
  let tot = 0; const ws = cand.map(it => (tot += weight(it))); const r = Math.random() * tot; return cand[ws.findIndex(x => x >= r)] || cand[0];
}
function record(it, ok) { const id = idOf(it), r = S.q.it[id] || (S.q.it[id] = { r: 0, w: 0 }); if (ok) { r.r++; S.q.due = S.q.due.filter(x => x !== id); } else { r.w++; if (!S.q.due.includes(id)) S.q.due.push(id); soon.push({ it, at: since + 3 + ((Math.random() * 3) | 0) }); } S.q.due = S.q.due.slice(-80); }

// ---------- drawing a question. ask({ hard: 0..1, title }) → Promise<boolean>
const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = t => String(t).trim().toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.!?,]+$/, '').replace(/\s+/g, ' ').replace(/^\$/, '');
let panel = null, sound = () => { };
export function mountQuestions(root, snd) { panel = h('div', { class: 'qp hide' }); root.append(panel); sound = snd; }
export function hideQuestion() { panel.classList.add('hide'); }
// level: 'easy' (choose, true/false, match), 'hard' (mostly typing and spelling), 'nochoice' (type, spell, number, order)
const EASY = ['choice', 'tf', 'match'], NOCH = ['type', 'tiles', 'num', 'order'];
const any = a => a[(Math.random() * a.length) | 0];
function version(it, level) {
  if (it.gen) return { s: it.s, ...it.gen(level === 'easy' ? 'easy' : 'hard') };
  if (!it.vs) return level !== 'easy' && it.hard ? { s: it.s, ...it.hard } : it;
  let p = level === 'easy' ? it.vs.filter(v => EASY.includes(v.k)) : level === 'nochoice' ? it.vs.filter(v => NOCH.includes(v.k)) : it.vs.filter(v => v.k !== 'tf' && v.k !== 'choice');
  if (!p.length) p = level === 'easy' ? it.vs : it.vs.filter(v => v.k !== 'tf'); if (!p.length) p = it.vs;
  return { s: it.s, ...any(p) };
}
export function ask({ hard = .3, level = null, title = '', pool = BANK } = {}) {
  const lv = level || (Math.random() < hard ? 'hard' : 'easy');
  if (lv === 'nochoice') { const p2 = pool.filter(it => !it.vs || it.vs.some(v => NOCH.includes(v.k))); if (p2.length >= 4) pool = p2; }
  const it = pick(pool); recent.push(it); if (recent.length > 6) recent.shift();
  const v = version(it, lv);
  window.__q = v; window.__qn = (window.__qn || 0) + 1; // for the test harness
  return new Promise(res => {
    panel.innerHTML = ''; panel.className = 'qp k-' + v.k; let done = false;
    const head = h('p', { class: 'q' }, h('em', {}, title || it.s), v.q); const body = h('div', { class: 'qb' }); panel.append(head, body);
    const finish = (ok, shown) => { if (done) return; done = true; record(it, ok); sound(ok ? 'right' : 'wrong'); panel.querySelectorAll('button,input').forEach(b => b.disabled = true);
      if (!ok && shown) body.append(h('div', { class: 'ans' }, 'Answer: ', h('b', {}, shown)));
      panel.classList.add(ok ? 'ok' : 'no'); setTimeout(() => { panel.classList.add('hide'); res(ok); }, ok ? 450 : 1500); };
    const B = (t, cls, fn) => h('button', { class: cls || '', type: 'button', onclick: fn }, t);
    if (v.k === 'choice' || v.k === 'tf') {
      const opts = v.k === 'tf' ? ['True', 'False'] : shuf(v.o); opts.forEach(o => body.append(B(o, 'opt', e => { const ok = o === v.a; e.currentTarget.classList.add(ok ? 'right' : 'wrong'); if (!ok) [...body.children].find(b => b.textContent === v.a)?.classList.add('right'); finish(ok); })));
    } else if (v.k === 'num') {
      const out = h('div', { class: 'num' }, v.unit ? h('span', { class: 'unit' }, v.unit) : null, h('span', { class: 'val' }, ''));
      const val = out.querySelector('.val'); const pad = h('div', { class: 'pad' }); body.append(out, pad);
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', v.unit ? '.' : v.rem ? 'R' : '', '0', '⌫'];
      keys.forEach(k => pad.append(k ? B(k, 'key', () => { if (k === '⌫') val.textContent = val.textContent.slice(0, -1); else if (val.textContent.length < 7) val.textContent += k; }) : h('i')));
      pad.append(B('OK', 'key go', () => { if (!val.textContent) return; finish(norm(val.textContent).replace(/\s/g, '') === norm(v.a).replace(/\s/g, ''), (v.unit || '') + v.a); }));
      window.__type = t => { val.textContent = t; };
    } else if (v.k === 'type') {
      const inp = h('input', { class: 'typein', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Type the answer' });
      const go = B('OK', 'go', () => { if (!inp.value.trim()) return; finish([v.a, ...(v.alt || [])].some(a => norm(a) === norm(inp.value)), v.a); });
      inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go.click(); }); body.append(inp, go); setTimeout(() => inp.focus(), 60);
      window.__type = t => { inp.value = t; };
    } else if (v.k === 'tiles') {
      const word = v.a; const slots = h('div', { class: 'slots' }); const tiles = h('div', { class: 'tiles' }); body.append(slots, tiles); const got = [];
      const draw = () => { slots.innerHTML = ''; for (let i = 0; i < word.length; i++) slots.append(h('span', { class: 'slot' + (got[i] ? ' on' : '') }, got[i] ? got[i].textContent : '')); };
      shuf([...word, ...(v.x || '')]).forEach(ch => { const b = B(ch, 'tile', () => { got.push(b); b.disabled = true; draw(); if (got.length === word.length) finish(got.map(x => x.textContent).join('') === word, word); }); tiles.append(b); });
      tiles.append(B('↩', 'tile undo', () => { const l = got.pop(); if (l) l.disabled = false; draw(); })); draw();
    } else if (v.k === 'order') {
      const line = h('div', { class: 'line' }); const chips = h('div', { class: 'chips' }); body.append(line, chips); const got = [];
      const draw = () => { line.innerHTML = ''; if (!got.length) line.append(h('span', { class: 'ph' }, 'Tap them in order…')); got.forEach((b, i) => line.append(h('span', { class: 'chip on' }, (v.a.length > 4 || v.a[0].length > 12 ? (i + 1) + '. ' : '') + b.textContent))); };
      shuf(v.a).forEach(t => { const b = B(t, 'chip', () => { got.push(b); b.disabled = true; draw(); if (got.length === v.a.length) finish(got.every((x, i) => x.textContent === v.a[i]), v.a.join(' → ')); }); chips.append(b); });
      chips.append(B('↩', 'chip undo', () => { const l = got.pop(); if (l) l.disabled = false; draw(); })); draw();
    } else if (v.k === 'match') {
      const L = h('div', { class: 'mcol' }), R = h('div', { class: 'mcol' }); body.append(L, R); let sel = null, n = 0;
      v.pairs.forEach(([l]) => { const b = B(l, 'm', () => { L.querySelectorAll('button').forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); }); b.dataset.l = l; L.append(b); });
      shuf(v.pairs).forEach(([l, r]) => { const b = B(r.trim(), 'm', () => { if (!sel) return; const ok = v.pairs.find(([a]) => a === sel.dataset.l)[1].trim() === r.trim();
        if (ok) { sel.classList.remove('sel'); sel.classList.add('good'); b.classList.add('good'); sel.disabled = b.disabled = true; sel = null; sound('pop'); if (++n === v.pairs.length) finish(true); }
        else { b.classList.add('wrong'); finish(false, v.pairs.map(p => p[0] + ' – ' + p[1].trim()).join(', ')); } }); R.append(b); });
    }
  });
}
// the test harness answers through this: returns a function that answers right (or wrong) whatever the kind
window.__answer = (right = true) => {
  const v = window.__q, P = (window.__dvxRoot || document).querySelector('.qp:not(.hide)'); if (!v || !P) return false;
  const click = (sel, txt) => { const b = [...P.querySelectorAll(sel)].find(x => !x.disabled && (txt == null || x.textContent === txt)); b && b.click(); return !!b; };
  if (v.k === 'choice' || v.k === 'tf') { const opts = v.k === 'tf' ? ['True', 'False'] : v.o; return click('.opt', right ? v.a : opts.find(o => o !== v.a)); }
  if (v.k === 'num' || v.k === 'type') { window.__type(right ? v.a : '999'); return click(v.k === 'num' ? '.key.go' : '.go'); }
  if (v.k === 'tiles') { const word = right ? v.a : [...v.a].reverse().join(''); for (const ch of word) click('.tile', ch); return true; }
  if (v.k === 'order') { const seq = right ? v.a : v.a.slice().reverse(); for (const t of seq) click('.chip', t); return true; }
  if (v.k === 'match') { if (right) { for (const [l, r] of v.pairs) { click('.mcol:first-child .m', l); click('.mcol:last-child .m', r.trim()); } } else { const bad = v.pairs.find(p => p[1].trim() !== v.pairs[0][1].trim()); click('.mcol:first-child .m', v.pairs[0][0]); click('.mcol:last-child .m', bad[1].trim()); } return true; }
};
