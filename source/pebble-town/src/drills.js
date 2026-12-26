// QUICK-FIRE DRILLS (Dec 26, Frank): one 2-minute drill per lesson, against the clock, in each island's town hall.
// The town hall is the island's landmark (landmarks.js): tap it to open that island's drills.
//   Word Island: Lessons 10-13 spelling (pick the right spelling) and key words (fill the gap)
//   Grammar Isle: Lessons 8-15, one drill per Grammar Street lesson
//   Number Isle / Nature Isle: one drill per place (topic)
// Stars from right answers in 2 minutes: 6 = ★, 10 = ★★, 14 = ★★★ (and no more than 3 wrong for ★★★).
// Saved in S.drills[island] = { best: { drillId: stars }, runs }. Best stars feed the landmark's 3 stages.
import { S, save, h, sfx, say, hush, pip, giveCoins, confetti } from './core.js';
import { shuffle } from './mathgen.js';
import { FINAL_SPELL, FINAL_VOCAB } from './finals.js';
import { GHOMES } from './gramdata.js';
import { PLACES as NATURE } from './natureisle.js';
import { PLACES as NUMBER } from './numberisle.js';
import * as LM from './landmarks.js';

export const SECS = 120, STAR_AT = [6, 10, 14];
const ISLE = { word: { name: 'Word Island', icon: '📖', color: '#EF5B4C' }, grammar: { name: 'Grammar Isle', icon: '✏️', color: '#4C8BEF' },
  number: { name: 'Number Isle', icon: '🔢', color: '#E9A21B' }, nature: { name: 'Nature Isle', icon: '🌱', color: '#3FA34D' } };

// ---------------------------------------------------------------- spelling look-alikes: the kinds of slips she makes
const SWAPS = [['ai', 'ay'], ['ay', 'ai'], ['ee', 'ea'], ['ea', 'ee'], ['oa', 'ow'], ['ow', 'oa'], ['ck', 'k'], ['ch', 'sh'], ['ie', 'ei'], ['ou', 'ow'], ['oo', 'u'], ['er', 'ur'], ['ir', 'er'], ['igh', 'i'], ['wh', 'w'], ['ph', 'f'], ['ss', 's'], ['ll', 'l'], ['es', 's']];
export function lookAlikes(w) {
  const out = new Set(), add = x => { if (x && x !== w && /^[a-z' -]+$/.test(x)) out.add(x); };
  SWAPS.forEach(([a, b]) => { const i = w.indexOf(a); if (i >= 0) add(w.slice(0, i) + b + w.slice(i + a.length)); });
  if (/e$/.test(w) && w.length > 3) add(w.slice(0, -1));
  if (!/e$/.test(w) && /[^aeiou][aeiou][^aeiouwy]$/.test(w)) add(w + 'e');
  for (let i = 1; i < w.length; i++) if (w[i] === w[i - 1]) add(w.slice(0, i) + w.slice(i + 1));
  const m = w.match(/[^aeiouwxy]$/); if (m && w.length > 3) add(w + m[0]);
  for (let i = 1; i < w.length - 1; i++) if (/[aeiou]/.test(w[i]) !== /[aeiou]/.test(w[i + 1])) { add(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)); break; }
  return [...out];
}

// ---------------------------------------------------------------- the drills on each island: { id, name, sub, make() -> [prompt, options, answer, sayIt?] }
function spellQ(s) { const wrong = shuffle(lookAlikes(s.w)).slice(0, 2); if (wrong.length < 2) return null;
  return [`${s.pic ? s.pic + ' ' : ''}Which spelling is right?${s.ctx ? '\n' + s.ctx.replace('___', '_____') : ''}`, shuffle([s.w, ...wrong]), s.w, s.w]; }
function vocabQ(v, pool) { const others = shuffle(pool.filter(x => x.w !== v.w).map(x => x.w)).filter((w, i, a) => a.indexOf(w) === i).slice(0, 2); if (others.length < 2) return null;
  return [v.t.replace('___', '_____'), shuffle([v.w, ...others]), v.w]; }
// built on first use: these modules import each other, so the island data may not be ready when this file first runs
let _drills = null;
const makeDrills = () => ({
  word: [...new Set(FINAL_SPELL.map(s => s.L))].sort((a, b) => a - b).map(L => ({ id: 'w' + L, name: `Lesson ${L}`, sub: 'Spelling and key words', make: () => {
    const sp = FINAL_SPELL.filter(s => s.L === L), vo = FINAL_VOCAB.filter(v => v.L === L), pool = vo.length >= 3 ? vo : FINAL_VOCAB;
    const qs = [...sp.map(spellQ), ...sp.map(spellQ), ...vo.map(v => vocabQ(v, pool))].filter(Boolean); return spread(qs); } })),
  grammar: GHOMES.map(G => ({ id: 'g' + G.L, name: `Lesson ${G.L}`, sub: G.blurb || G.sign, make: () => spread([...G.items, ...G.items].map(it => [it[0], shuffle(it[1].slice()), it[2]])) })),
  number: NUMBER.map(P => ({ id: 'n' + P.id, name: P.name, sub: P.blurb, make: () => { const seen = new Set(), out = []; for (let k = 0; k < 200 && out.length < 40; k++) { const it = P.gen(); const key = it[0] + it[2]; if (!seen.has(key)) { seen.add(key); out.push([it[0], shuffle(it[1].slice()), it[2]]); } } return out; } })),
  nature: NATURE.map(P => ({ id: 's' + P.id, name: P.name, sub: P.blurb, make: () => spread([...P.items, ...P.items].map(it => [it[0], shuffle(it[1].slice()), it[2]])) })),
});
const DRILLS = new Proxy({}, { get: (t, k) => (_drills || (_drills = makeDrills()))[k], has: (t, k) => k in (_drills || (_drills = makeDrills())), ownKeys: () => Reflect.ownKeys(_drills || (_drills = makeDrills())), getOwnPropertyDescriptor: (t, k) => ({ enumerable: true, configurable: true, value: (_drills || (_drills = makeDrills()))[k] }) });
// the same question never comes twice in a row
const spread = list => { const a = shuffle(list); for (let i = 1; i < a.length; i++) if (a[i][0] === a[i - 1][0]) { const j = a.findIndex((x, k) => k > i && x[0] !== a[i - 1][0]); if (j > 0) [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rec = key => { const D = S.drills = S.drills || {}; const r = D[key] = D[key] || { best: {} }; r.best = r.best || {}; return r; };
export const starsFor = (right, wrong) => right >= STAR_AT[2] && wrong <= 3 ? 3 : right >= STAR_AT[1] ? 2 : right >= STAR_AT[0] ? 1 : 0;
export function stats(key) { const list = DRILLS[key] || [], b = rec(key).best; return { got: list.reduce((a, d) => a + Math.min(3, b[d.id] || 0), 0), max: list.length * 3 }; }
LM.setStats(stats);

// ---------------------------------------------------------------- the town hall screen
let ui = null, isle = 'word', timer = null;
export const screenFor = key => { isle = DRILLS[key] ? key : 'word'; const I = ISLE[isle]; return { id: 'drills', title: `🏛 ${I.name} Town Hall`, bg: `linear-gradient(#FFF7E3 0 70%, #F3E6C8 70%)`, enter(u) { ui = u; front(); } }; };
function stars(n) { return '★'.repeat(n) + '☆'.repeat(3 - n); }
function front() {
  stop(); ui.clear(); hush(); const I = ISLE[isle], list = DRILLS[isle], best = rec(isle).best, st = LM.stageOf(isle), sx = stats(isle);
  ui.stage.append(h('div', { class: 'dr-front' },
    h('div', { class: 'dr-head', style: '--c:' + I.color }, h('div', { class: 'dr-head-ic' }, I.icon),
      h('div', {}, h('b', {}, 'Quick-fire drills'), h('small', {}, `2 minutes each. Answer as many as you can! Your stars build the ${LM.NAME_OF[isle]}: step ${st} of 3 (${sx.got}/${sx.max} ★).`))),
    h('div', { class: 'dr-list' }, ...list.map(d => { const b = best[d.id] || 0;
      return h('button', { class: 'dr-card' + (b >= 3 ? ' full' : ''), style: '--c:' + I.color, onclick: () => { sfx('pop'); run(d); } },
        h('b', {}, d.name), h('small', {}, d.sub || ''), h('span', { class: 'dr-stars' }, stars(b))); }))));
  pip(sx.got ? 'Pick a drill. Can you beat your stars?' : 'Pick a drill and answer fast. 2 minutes on the clock!', { speak: false });
}
function stop() { if (timer) { clearInterval(timer); timer = null; } }
function run(d) {
  stop(); ui.clear(); hush();
  let qs = d.make(), qi = 0, right = 0, wrong = 0, left = SECS, lock = false; const missed = [];
  const clock = h('div', { class: 'dr-clock' }, h('i', {})), count = h('div', { class: 'dr-count' }, '0 right'), box = h('div', { class: 'dr-q' });
  ui.stage.append(h('div', { class: 'dr-run' }, h('div', { class: 'dr-top' }, h('b', {}, d.name), count), clock, box));
  const endAt = performance.now() + SECS * 1000;
  const tick = () => { if (!box.isConnected) { stop(); return; } left = Math.max(0, (endAt - performance.now()) / 1000); clock.firstChild.style.width = Math.max(0, left / SECS * 100) + '%'; clock.classList.toggle('low', left <= 20); if (left <= 0) end(); };
  const show = () => {
    if (qi >= qs.length) { const more = d.make(); if (more.length > 1 && more[0][0] === qs[qs.length - 1][0]) more.push(more.shift()); qs = qs.concat(more); }
    const [prompt, opts, ans, spoken] = qs[qi++]; lock = false; box.innerHTML = '';
    const p = h('div', { class: 'dr-prompt' }); String(prompt).split('\n').forEach((line, i) => p.append(i ? h('small', {}, line) : h('span', {}, line)));
    if (spoken) p.append(h('button', { class: 'btn small paper dr-hear', onclick: e => { e.stopPropagation(); say(spoken, { force: true }); } }, '🔊 Hear it'));
    const row = h('div', { class: 'dr-opts' + (opts.length > 3 ? ' four' : '') });
    opts.forEach(o => { const b = h('button', { class: 'dr-opt', onclick: () => pickIt(o, b) }, o); row.append(b); });
    box.append(p, row); if (spoken) say(spoken, { force: true });
    function pickIt(o, b) { if (lock || left <= 0) return; lock = true;
      if (o === ans) { right++; sfx('good'); b.classList.add('ok'); count.textContent = `${right} right`; setTimeout(() => { if (left > 0) show(); }, 260); }
      else { wrong++; sfx('bad'); b.classList.add('no'); missed.push([prompt, ans]); [...row.children].forEach(x => { if (x.textContent === ans) x.classList.add('ok'); }); setTimeout(() => { if (left > 0) show(); }, 1100); } }
  };
  timer = setInterval(tick, 250); show();
  function end() {
    stop(); hush(); const r = rec(isle), before = r.best[d.id] || 0, got = starsFor(right, wrong), stageBefore = LM.stageOf(isle);
    r.runs = (r.runs || 0) + 1; if (got > before) { r.best[d.id] = got; giveCoins((got - before) * 3); } save();
    const stageNow = LM.stageOf(isle); LM.sync(true);
    if (got) { sfx('fanfare'); confetti(); }
    const need = got >= 3 ? '' : got >= 2 ? `${STAR_AT[2]} right with 3 or fewer mistakes gets ★★★.` : got >= 1 ? `${STAR_AT[1]} right gets ★★.` : `${STAR_AT[0]} right gets your first ★.`;
    box.innerHTML = ''; clock.classList.add('done');
    box.append(h('div', { class: 'dr-end' }, h('b', {}, `Time's up! ${right} right`), h('div', { class: 'dr-stars big' }, stars(got)),
      got > before ? h('p', {}, before ? `New best! You had ${stars(before)}.` : 'Your first stars on this drill!') : before ? h('p', {}, `Your best is ${stars(before)}.`) : null,
      need ? h('p', { class: 'dr-need' }, need) : null,
      stageNow > stageBefore ? h('p', { class: 'dr-grow' }, `Your ${LM.NAME_OF[isle]} grew to step ${stageNow} of 3!`) : null,
      missed.length ? h('div', { class: 'dr-missed' }, h('small', {}, 'Look again:'), ...missed.slice(0, 4).map(([q, a]) => h('div', {}, String(q).split('\n').pop().replace('_____', '___'), ' → ', h('b', {}, a)))) : null,
      h('div', { class: 'dr-btns' }, h('button', { class: 'btn green', onclick: () => run(d) }, 'Try again'), h('button', { class: 'btn paper', onclick: () => front() }, 'All drills'))));
    pip(got >= 3 ? 'Three stars! Amazing!' : got ? 'Well done! Try again to beat it.' : 'Good try! Have another go.', { speak: false });
  }
}
export { DRILLS };
