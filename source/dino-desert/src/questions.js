// The question box: 7 kinds (choose, true/false, number, type, letter tiles, put in order, match), each item
// can have a harder version. Missed items come back a few questions later and more often on later days.
// The bank below is a SAMPLE of Grade 3 topics until Lemon's finals units arrive (swap BANK, keep the format).

const C = (s, tp, q, a, o, hard) => ({ s, tp, k: 'choice', q, a, o, hard });
export const BANK = [
  // ---- Math
  C('Math', 'round', 'Round 467 to the nearest ten.', '470', ['460', '470', '500'], { k: 'num', q: 'Round 467 to the nearest ten. Type it.', a: '470' }),
  C('Math', 'round', 'Round 382 to the nearest hundred.', '400', ['300', '380', '400'], { k: 'num', q: 'Round 382 to the nearest hundred.', a: '400' }),
  C('Math', 'round', 'Round 645 to the nearest ten.', '650', ['640', '650', '600'], { k: 'num', q: 'Round 645 to the nearest ten.', a: '650' }),
  { s: 'Math', tp: 'round', k: 'tf', q: '251 rounded to the nearest hundred is 300.', a: 'True', hard: { k: 'num', q: 'Round 251 to the nearest hundred.', a: '300' } },
  { s: 'Math', tp: 'add', k: 'num', q: '308 + 245 = ?', a: '553', hard: { k: 'num', q: '468 + 375 = ?', a: '843' } },
  { s: 'Math', tp: 'add', k: 'num', q: '600 − 248 = ?', a: '352', hard: { k: 'num', q: '703 − 456 = ?', a: '247' } },
  C('Math', 'add', '527 + 296 = ?', '823', ['813', '823', '723'], { k: 'num', q: '527 + 296 = ?', a: '823' }),
  C('Math', 'money', '$5.00 − $2.35 = ?', '$2.65', ['$2.65', '$3.35', '$2.75'], { k: 'num', q: '$5.00 − $2.35 = ? (Type the dollars and cents.)', a: '2.65', unit: '$' }),
  { s: 'Math', tp: 'money', k: 'num', unit: '$', q: 'A dino toy costs $3.40. A ball costs $1.25. How much for both?', a: '4.65', hard: { k: 'num', unit: '$', q: 'You have $10.00. You buy a kite for $6.75. How much is left?', a: '3.25' } },
  { s: 'Math', tp: 'place', k: 'choice', q: 'In 4,729, what is the value of the 7?', a: '700', o: ['7', '70', '700'], hard: { k: 'num', q: 'In 4,729, what is the value of the 7?', a: '700' } },
  { s: 'Math', tp: 'place', k: 'order', q: 'Put the numbers in order, smallest to biggest.', a: ['389', '398', '839', '893'], hard: { k: 'order', q: 'Smallest to biggest.', a: ['1,089', '1,098', '1,809', '1,890'] } },
  { s: 'Math', tp: 'times', k: 'num', q: '6 × 4 = ?', a: '24', hard: { k: 'num', q: '7 × 8 = ?', a: '56' } },
  { s: 'Math', tp: 'times', k: 'match', q: 'Match each one to its answer.', pairs: [['3 × 5', '15'], ['4 × 4', '16'], ['2 × 9', '18']], hard: { k: 'match', q: 'Match each one to its answer.', pairs: [['6 × 7', '42'], ['8 × 5', '40'], ['9 × 4', '36']] } },
  { s: 'Math', tp: 'odd', k: 'tf', q: '57 is an even number.', a: 'False', hard: { k: 'choice', q: 'Which number is even?', a: '86', o: ['75', '86', '93'] } },
  // ---- English
  C('English', 'spell', 'Which word is spelled right?', 'because', ['becuz', 'because', 'becase'], { k: 'tiles', q: 'Spell the word: be-cause.', a: 'because', x: 'sz' }),
  C('English', 'spell', 'Which word is spelled right?', 'friend', ['freind', 'friend', 'frend'], { k: 'tiles', q: 'Spell the word: friend.', a: 'friend', x: 'ae' }),
  C('English', 'spell', 'Which word is spelled right?', 'beautiful', ['beautiful', 'beutiful', 'beautyful'], { k: 'type', q: 'Type the word: beau-ti-ful.', a: 'beautiful' }),
  { s: 'English', tp: 'spell', k: 'tiles', q: 'Spell the word: night.', a: 'night', x: 'te', hard: { k: 'type', q: 'Type the word: night (it is dark at ___).', a: 'night' } },
  C('English', 'do', '___ she like pizza?', 'Does', ['Do', 'Does', 'Is'], { k: 'type', q: '___ she like pizza? Type the missing word.', a: 'Does' }),
  C('English', 'do', '___ they play football?', 'Do', ['Do', 'Does', 'Are'], { k: 'type', q: '___ they play football? Type the missing word.', a: 'Do' }),
  { s: 'English', tp: 'do', k: 'order', q: 'Put the words in order.', a: ['Does', 'he', 'like', 'dinos?'], hard: { k: 'order', q: 'Put the words in order.', a: ['Do', 'you', 'have', 'a', 'pet?'] } },
  C('English', 'isare', 'The dinos ___ hungry.', 'are', ['is', 'are', 'am'], { k: 'type', q: 'The dinos ___ hungry. Type the missing word.', a: 'are' }),
  { s: 'English', tp: 'plural', k: 'match', q: 'Match each word to its plural.', pairs: [['box', 'boxes'], ['baby', 'babies'], ['foot', 'feet']], hard: { k: 'match', q: 'Match each word to its plural.', pairs: [['mouse', 'mice'], ['leaf', 'leaves'], ['tooth', 'teeth']] } },
  C('English', 'vocab', 'Which word means "very big"?', 'huge', ['tiny', 'huge', 'quick'], { k: 'choice', q: 'Which word means the OPPOSITE of "huge"?', a: 'tiny', o: ['giant', 'tiny', 'tall'] }),
  { s: 'English', tp: 'vocab', k: 'match', q: 'Match the opposites.', pairs: [['hot', 'cold'], ['fast', 'slow'], ['brave', 'scared']], hard: { k: 'match', q: 'Match the opposites.', pairs: [['loud', 'quiet'], ['empty', 'full'], ['early', 'late']] } },
  { s: 'English', tp: 'sentence', k: 'order', q: 'Make the sentence.', a: ['The', 'raptor', 'runs', 'very', 'fast.'], hard: { k: 'order', q: 'Make the sentence.', a: ['My', 'dino', 'is', 'bigger', 'than', 'yours.'] } },
  // ---- Science
  C('Science', 'senses', 'Which sense organ helps you smell?', 'nose', ['ear', 'nose', 'skin'], { k: 'tiles', q: 'Spell the sense organ you smell with.', a: 'nose', x: 'ae' }),
  C('Science', 'senses', 'Which sense organ helps you hear?', 'ear', ['eye', 'ear', 'tongue'], { k: 'tiles', q: 'Spell the sense organ you hear with.', a: 'ear', x: 'yo' }),
  { s: 'Science', tp: 'senses', k: 'match', q: 'Match each sense organ to its sense.', pairs: [['eyes', 'sight'], ['tongue', 'taste'], ['skin', 'touch']], hard: { k: 'match', q: 'Match each sense organ to its sense.', pairs: [['ears', 'hearing'], ['nose', 'smell'], ['eyes', 'sight'], ['skin', 'touch']] } },
  { s: 'Science', tp: 'senses', k: 'tf', q: 'Your skin helps you feel hot and cold.', a: 'True', hard: { k: 'choice', q: 'Tops touches hot sand. Which sense organ tells him?', a: 'skin', o: ['nose', 'skin', 'ears'] } },
  C('Science', 'eye', 'Which part of the eye lets light in?', 'pupil', ['pupil', 'eyelash', 'eyebrow'], { k: 'tiles', q: 'Spell the part of the eye that lets light in.', a: 'pupil', x: 'ea' }),
  { s: 'Science', tp: 'habits', k: 'tf', q: 'Eating lots of sweets every day is a healthy habit.', a: 'False', hard: { k: 'choice', q: 'Which one is a healthy habit?', a: 'sleeping 10 hours', o: ['sleeping 10 hours', 'skipping breakfast', 'watching TV all day'] } },
  { s: 'Science', tp: 'habits', k: 'match', q: 'Healthy or unhealthy?', pairs: [['brushing teeth', 'healthy'], ['playing outside', 'healthy '], ['chips every meal', 'unhealthy']], hard: { k: 'match', q: 'Match each habit to why it helps.', pairs: [['washing hands', 'stops germs'], ['drinking water', 'keeps you cool'], ['sleep', 'helps you grow']] } },
  { s: 'Science', tp: 'senses', k: 'order', q: 'Put the steps in order: how you hear a roar.', a: ['A dino roars.', 'The sound travels.', 'It goes into your ear.', 'Your brain hears it.'], hard: { k: 'order', q: 'Put the steps in order: how you see a dino.', a: ['Light hits the dino.', 'Light goes into your eye.', 'The eye sends a message.', 'Your brain sees it.'] } },
];

// ---------- picking. Stats live in the save (S.q).
let S = null, since = 0; const soon = [], recent = [];
export function bindStats(save) { S = save; S.q = S.q || { it: {}, due: [] }; }
const idOf = it => it.id || (it.id = it.s + ':' + it.q);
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
export function ask({ hard = .3, title = '', pool = BANK } = {}) {
  const it = pick(pool); recent.push(it); if (recent.length > 6) recent.shift();
  const v = it.hard && Math.random() < hard ? { s: it.s, ...it.hard } : it;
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
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', v.unit ? '.' : '', '0', '⌫'];
      keys.forEach(k => pad.append(k ? B(k, 'key', () => { if (k === '⌫') val.textContent = val.textContent.slice(0, -1); else if (val.textContent.length < 7) val.textContent += k; }) : h('i')));
      pad.append(B('OK', 'key go', () => { if (!val.textContent) return; finish(norm(val.textContent) === norm(v.a), (v.unit || '') + v.a); }));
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
  const v = window.__q, P = document.querySelector('.qp:not(.hide)'); if (!v || !P) return false;
  const click = (sel, txt) => { const b = [...P.querySelectorAll(sel)].find(x => !x.disabled && (txt == null || x.textContent === txt)); b && b.click(); return !!b; };
  if (v.k === 'choice' || v.k === 'tf') { const opts = v.k === 'tf' ? ['True', 'False'] : v.o; return click('.opt', right ? v.a : opts.find(o => o !== v.a)); }
  if (v.k === 'num' || v.k === 'type') { window.__type(right ? v.a : '999'); return click(v.k === 'num' ? '.key.go' : '.go'); }
  if (v.k === 'tiles') { const word = right ? v.a : [...v.a].reverse().join(''); for (const ch of word) click('.tile', ch); return true; }
  if (v.k === 'order') { const seq = right ? v.a : v.a.slice().reverse(); for (const t of seq) click('.chip', t); return true; }
  if (v.k === 'match') { if (right) { for (const [l, r] of v.pairs) { click('.mcol:first-child .m', l); click('.mcol:last-child .m', r.trim()); } } else { const bad = v.pairs.find(p => p[1].trim() !== v.pairs[0][1].trim()); click('.mcol:first-child .m', v.pairs[0][0]); click('.mcol:last-child .m', bad[1].trim()); } return true; }
};
