// The baby dinos' questions on the valley's main island, from Lemon's finals bank (Frank, 30 Dec: "All the pop up questions from
// the dinosaurs on the main island needs to be switched to the new content"). The valley asks window.__dvFinalsQ() first (a one-line
// hook the build adds to its question picker), and draws what comes back in its own "Baby ... asks:" panel.
// A miss shows the answer and why, goes to the finals misses list (grown-ups settings in the desert), and never to the old Tar Pit.
import { FINALS, TOPIC } from '../finals.js';
import { variant, answerText, whyText, shuf, norm } from '../qcore.js';

const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (v == null) continue; if (k === 'class') e.className = v; else if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v); } e.append(...kids.filter(x => x != null && x !== '')); return e; };
const speak = t => { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = .75; u.lang = 'en-US'; speechSynthesis.speak(u); } catch { } };
const KINDS = ['choice', 'tf', 'type', 'num', 'tiles', 'order', 'build', 'match']; // column maths (steps) needs the desert's big box
const SUBJ = { Reading: 'Journeys', Words: 'Vocab', Spelling: 'Spelling', Grammar: 'Grammar', Maths: 'Maths', Science: 'Science' };

// one subject after another (a shuffled bag), and no item again until 24 others have been asked
let bag = [], recent = [];
function pickItem() {
  if (!bag.length) bag = shuf(Object.keys(SUBJ));
  const s = bag.pop(), pool = FINALS.filter(it => it.s === s && !recent.includes(it));
  const it = (pool.length ? pool : FINALS.filter(x => x.s === s))[(Math.random() * Math.max(1, pool.length)) | 0] || FINALS[0];
  recent.push(it); if (recent.length > 24) recent.shift(); return it;
}
function pickVersion(it) { for (let i = 0; i < 8; i++) { const v = variant(it, false); if (KINDS.includes(v.k)) return v; } return null; }

export const CSS = `.fq-q{font-size:25px}.fq-q em{display:block;font-style:normal;font-size:14px;color:#8a6a3a;font-weight:700;letter-spacing:.02em}
.fq-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:760px}.fq-row .choice{min-width:0;font-size:21px;padding:9px 16px 11px}
.fq-slots{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}.fq-slots span{width:40px;height:48px;border:3px solid #2d2416;border-radius:10px;background:#fff;font:700 26px/42px inherit;text-align:center}
.fq-list{display:flex;flex-direction:column;gap:6px;min-width:min(520px,88vw)}.fq-list div{min-height:40px;border:3px dashed #b8a07a;border-radius:12px;padding:6px 12px;font-size:20px;background:#fffaf0}.fq-list div.f{border-style:solid;border-color:#2d2416;background:#fff}
.fq-list.bl{flex-direction:row;flex-wrap:wrap;justify-content:center}.fq-list.bl div{min-width:70px;text-align:center}
.fq-match{display:flex;gap:18px;justify-content:center}.fq-match>div{display:flex;flex-direction:column;gap:8px}.fq-match .choice{font-size:19px}.fq-match .sel{--c:#ffe08a}
.fq-in{display:flex;gap:10px;align-items:center;width:min(560px,90vw)}.fq-in input{flex:1;width:auto;height:auto;font:inherit;font-size:26px;text-align:center;padding:10px 12px;border:3px solid #2d2416;border-radius:14px;background:#fff;color:#2d2416}.fq-num{font:700 34px/1 inherit;min-width:160px;min-height:54px;border:3px solid #2d2416;border-radius:14px;background:#fff;display:grid;place-items:center}
.fq-pad{display:grid;grid-template-columns:repeat(3,64px);gap:8px}.fq-pad .choice{min-width:0;padding:8px 0 10px}
.fq-teach{width:min(640px,92vw);border:3px solid #2d2416;border-radius:16px;background:#fff4d6;padding:12px 16px;text-align:left;font-size:19px;line-height:1.4}.fq-teach b{font-family:var(--display);font-weight:400}.fq-teach .why{margin-top:4px;color:#5a4a32}
.fq-teach .btn{margin-top:10px}.fq-help{font-size:15px;color:#8a6a3a}`;

// the question for the valley's panel. log(miss) keeps what was missed.
export function finalsQuestion(log) {
  let it = pickItem(), v = pickVersion(it);
  for (let i = 0; !v && i < 10; i++) { it = pickItem(); v = pickVersion(it); }
  if (!v) return null;
  const topic = TOPIC[it.tp] || '';
  return { finals: true, key: 'finals:' + it.s + ':' + (it.tp || ''), tag: 'Finals · ' + SUBJ[it.s] + (topic ? ' · ' + topic : ''),
    ask(a) { draw(a, it, v, log); } };
}

function draw(a, it, v, log) {
  const box = a.box; box.innerHTML = ''; let done = false;
  const B = (t, cls = 'choice') => el('button', { type: 'button', class: cls }, t);
  const area = el('div', { class: 'fq-area' }), msg = el('div', { class: 'fq-help' });
  box.append(el('div', { class: 'prompt fq-q' }, v.q), area, msg);
  const end = (ok, given, mark) => { if (done) return; done = true; area.querySelectorAll('button,input').forEach(x => x.disabled = true);
    if (mark) mark.classList.add(ok ? 'right' : 'wrong');
    if (ok) { setTimeout(() => a.done(true), 450); return; }
    const ans = answerText(v); let why = whyText(v, it); if (why.startsWith(ans)) why = why.slice(ans.length).replace(/^[.\s]+/, '');
    try { log && log({ s: it.s, tp: it.tp || '', q: String(v.q || '').slice(0, 140), a: ans.slice(0, 80), given: String(given == null ? '' : given).slice(0, 60) }); } catch { }
    const go = B('Got it', 'btn green'); msg.replaceWith(el('div', { class: 'fq-teach' }, el('div', {}, el('b', {}, 'The answer: '), ans), why ? el('div', { class: 'why' }, why) : null, go));
    setTimeout(() => { go.onclick = () => a.done(false); }, 400); };
  if (v.k === 'choice' || v.k === 'tf') { const row = el('div', { class: 'fq-row' }); (v.k === 'tf' ? ['True', 'False'] : shuf(v.o)).forEach(t => { const b = B(t); b.onclick = () => end(t === v.a, t, b); row.append(b); }); area.append(row); }
  else if (v.k === 'type') { const inp = el('input', { autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Type your answer' }), g = B('Go', 'btn green');
    const ok = t => [v.a, ...(v.alt || [])].some(x => norm(t) === norm(x)) || (v.key && (' ' + norm(t).replace(/[,.!?]/g, '') + ' ').includes(' ' + norm(v.key) + ' '));
    const go = () => { if (!inp.value.trim()) return; end(ok(inp.value), inp.value, inp); }; g.onclick = go; inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go(); };
    if (v.say) { const hb = B('🔊 Hear it', 'btn paper'); hb.onclick = () => { speak(v.say); inp.focus(); }; area.append(el('div', { class: 'fq-row' }, hb)); setTimeout(() => speak(v.say), 300); }
    area.append(el('div', { class: 'fq-in' }, inp, g)); if (!v.say && !v.long && !v.key) msg.textContent = v.a.length === 1 ? '1 letter.' : `${v.a.length} letters.`; setTimeout(() => inp.focus(), 80); }
  else if (v.k === 'num') { const d = el('div', { class: 'fq-num' }, ' '), pad = el('div', { class: 'fq-pad' }); let val = '';
    const put = k => { if (done) return; if (k === '⌫') val = val.slice(0, -1); else if (k === '✓') { if (val) end(String(val).replace(/\s/g, '').toUpperCase() === String(v.a).replace(/\s/g, '').toUpperCase(), val, d); return; } else if (val.length < 7) val += k; d.textContent = val || ' '; };
    [...'123456789', ...(v.rem ? ['R'] : []), '0', '⌫', '✓'].forEach(k => { const b = B(k); b.onclick = () => put(k); pad.append(b); });
    area.append(el('div', { class: 'fq-row' }, d), el('div', { class: 'fq-row' }, pad), v.unit ? el('div', { class: 'fq-help' }, 'Answer in ' + v.unit) : null); }
  else if (v.k === 'tiles') { const w = v.a, sl = el('div', { class: 'fq-slots' }), row = el('div', { class: 'fq-row' }), got = []; [...w].forEach(() => sl.append(el('span')));
    const drawS = () => [...sl.children].forEach((s, i) => { s.textContent = got[i] ? got[i].textContent : ''; });
    shuf([...w, ...(v.x || '').split('')]).forEach(ch => { const b = B(ch); b.onclick = () => { got.push(b); b.disabled = true; drawS(); if (got.length === w.length) { const s = got.map(x => x.textContent).join(''); end(s === w, s, sl); } }; row.append(b); });
    const u = B('Undo', 'btn paper'); u.onclick = () => { const l = got.pop(); if (l) l.disabled = false; drawS(); }; area.append(sl, row, el('div', { class: 'fq-row' }, u)); }
  else if (v.k === 'order' || v.k === 'build') { const list = el('div', { class: 'fq-list' + (v.k === 'build' ? ' bl' : '') }), row = el('div', { class: 'fq-row' }), got = []; v.a.forEach(() => list.append(el('div')));
    const drawL = () => [...list.children].forEach((c, i) => { c.textContent = got[i] ? (v.k === 'build' ? got[i].t : (i + 1) + '. ' + got[i].t) : (v.k === 'build' ? '' : (i + 1) + '.'); c.classList.toggle('f', !!got[i]); }); drawL();
    shuf([...v.a, ...(v.x || [])]).forEach(t => { const b = B(t); b.onclick = () => { got.push({ t, b }); b.disabled = true; drawL(); if (got.length === v.a.length) { const s = got.map(x => x.t); end(s.join('|') === v.a.join('|'), s.join(' '), list); } }; row.append(b); });
    const u = B('Undo', 'btn paper'); u.onclick = () => { const l = got.pop(); if (l) l.b.disabled = false; drawL(); }; area.append(list, row, el('div', { class: 'fq-row' }, u)); }
  else if (v.k === 'match') { const Lc = el('div'), Rc = el('div'), want = new Map(); let sel = null, n = 0; area.append(el('div', { class: 'fq-match' }, Lc, Rc));
    shuf(v.pairs).forEach(([l, r]) => { const b = B(l); b.dataset.l = l; want.set(b, String(r).trim()); b.onclick = () => { Lc.querySelectorAll('button').forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); }; Lc.append(b); });
    shuf(v.pairs).forEach(([, r]) => { const t = String(r).trim(), b = B(t); b.onclick = () => { if (!sel) return; if (want.get(sel) === t) { sel.classList.remove('sel'); sel.classList.add('right'); b.classList.add('right'); sel.disabled = b.disabled = true; sel = null; if (++n === v.pairs.length) end(true, ''); } else end(false, `${sel.dataset.l} → ${t}`, b); }; Rc.append(b); }); }
}
