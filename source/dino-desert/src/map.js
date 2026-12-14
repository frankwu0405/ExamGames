// The world map: one parchment page, south (Trail Gate) at the bottom, the King's palace at the top.
// Four regions, each with an oasis camp, 3 stops and a champion fort. Regions open one at a time; cleared stops stay open to replay.
// Stops can also open by date toward the finals (opens: 'YYYY-MM-DD'), and a grown-ups switch opens everything.
import { h } from './engine/core.js';
import { sound } from './engine/sound.js';

export const REGIONS = [
  { id: 'badlands', name: 'The Red Badlands', pass: null, color: '#c8643a', oasis: 'Bone Oasis', stops: [
    { id: 'b1', name: 'Scar’s camp', unit: 'sample1', ready: true }, { id: 'b2', name: 'Raptor Ridge', unit: 'sample2' }, { id: 'b3', name: 'The Watchtower', unit: 'sample3' },
    { id: 'bf', name: 'Rattlejaw’s fort', fort: true }] },
  { id: 'quarry', name: 'The Iron Quarry', pass: 'Iron Pass', color: '#7d7a78', oasis: 'Rust Spring', stops: [
    { id: 'q1', name: 'The chain gang' }, { id: 'q2', name: 'Crane yard' }, { id: 'q3', name: 'The deep mine' }, { id: 'qf', name: 'Ironhide’s fort', fort: true }] },
  { id: 'dunes', name: 'The Dune Sea & Sky Spires', pass: 'Salt Pass', color: '#e9d7a8', oasis: 'Mirage Pool', stops: [
    { id: 'd1', name: 'Sandstorm flats' }, { id: 'd2', name: 'Nest spires' }, { id: 'd3', name: 'The salt lake' }, { id: 'df', name: 'Queen Shriek’s spire', fort: true }] },
  { id: 'forest', name: 'The Forest Kingdom', pass: 'Root Gate', color: '#5f8f3a', oasis: 'Fern Hollow', stops: [
    { id: 'f1', name: 'Cage village' }, { id: 'f2', name: 'The work camp' }, { id: 'f3', name: 'Root bridge' }, { id: 'ff', name: 'Grumble’s hall', fort: true }] },
];
export const FREED_TOTAL = 20;

const NS = 'http://www.w3.org/2000/svg';
const S_ = (tag, a = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
const wob = (pts, j = 2.2) => 'M' + pts.map(([x, y]) => `${(x + (rnd() - .5) * j).toFixed(1)},${(y + (rnd() - .5) * j).toFixed(1)}`).join(' L') ;

// where is each thing on the 1000 × 760 page
const BAND = [610, 460, 310, 160]; // the middle line of each region, bottom to top
function layout() {
  const P = { gate: [500, 728], palace: [500, 50], regions: [] };
  REGIONS.forEach((r, i) => { const y = BAND[i], ltr = i % 2 === 0; const xs = ltr ? [150, 330, 500, 670, 850] : [850, 670, 500, 330, 150];
    P.regions.push({ oasis: [xs[0], y + 18], stops: r.stops.map((s, k) => [xs[k + 1], y + (k % 2 ? -26 : 22)]) }); });
  return P;
}

// state of a stop: done, open, soon (open but not built yet), locked
export function stopState(sv, ri, si) {
  const r = REGIONS[ri], s = r.stops[si], won = !!(sv.stops[s.id] && sv.stops[s.id].won);
  if (won) return 'done';
  const prevRegionDone = ri === 0 || !!(sv.stops[REGIONS[ri - 1].stops[3].id] || {}).won;
  const prevStopDone = si === 0 ? prevRegionDone : !!(sv.stops[r.stops[si - 1].id] || {}).won;
  const dateOk = !s.opens || new Date(s.opens) <= new Date();
  const open = sv.openAll || (prevStopDone && dateOk);
  if (!open) return 'locked';
  return s.ready ? 'open' : 'soon';
}

let el = null;
export function hideMap() { if (el) el.remove(); el = null; document.body.classList.remove('onmap'); }
export function showMap(sv, { onPlay, onRaid, onChange }) {
  hideMap(); document.body.classList.add('onmap'); const P = layout();
  const svg = S_('svg', { viewBox: '0 0 1000 760', class: 'mapsvg', preserveAspectRatio: 'xMidYMid meet' });
  // paper, a rough border, and the region washes
  svg.append(S_('defs', {}, S_('filter', { id: 'rough' }, S_('feTurbulence', { type: 'fractalNoise', baseFrequency: '.035', numOctaves: '3', seed: '4' }), S_('feDisplacementMap', { in: 'SourceGraphic', scale: '9' })),
    S_('radialGradient', { id: 'paper', cx: '50%', cy: '45%', r: '75%' }, S_('stop', { offset: '0', 'stop-color': '#fbecc8' }), S_('stop', { offset: '.75', 'stop-color': '#eed3a0' }), S_('stop', { offset: '1', 'stop-color': '#c99b5f' }))));
  svg.append(S_('rect', { x: 14, y: 10, width: 972, height: 740, rx: 18, fill: 'url(#paper)', stroke: '#6b4426', 'stroke-width': 5, filter: 'url(#rough)' }));
  const art = S_('g', { class: 'art' }); svg.append(art);
  REGIONS.forEach((r, i) => { const y = BAND[i]; art.append(S_('path', { d: wob([[40, y - 62], [960, y - 66], [962, y + 62], [38, y + 66]], 14) + 'Z', fill: r.color, opacity: .2, filter: 'url(#rough)' })); });
  // scenery doodles, one style per region
  const ink = '#6b4426';
  [[232, 718], [590, 694], [770, 566], [950, 640]].forEach(([x, y]) => art.append(S_('path', { d: `M${x - 26},${y} L${x - 18},${y - 34} L${x + 16},${y - 36} L${x + 26},${y} Z`, fill: '#c8643a', stroke: ink, 'stroke-width': 2.5, opacity: .75 })));
  [[240, 505], [415, 420], [585, 505], [700, 410], [950, 500]].forEach(([x, y]) => art.append(S_('path', { d: `M${x - 30},${y} Q${x - 10},${y - 40} ${x},${y - 10} Q${x + 12},${y - 44} ${x + 30},${y}`, fill: 'none', stroke: ink, 'stroke-width': 3, opacity: .55 })));
  [[232, 372], [412, 300], [588, 372], [768, 300]].forEach(([x, y]) => art.append(S_('path', { d: `M${x - 40},${y} q20,-12 40,0 t40,0`, fill: 'none', stroke: ink, 'stroke-width': 2.5, opacity: .5 })));
  [[232, 330], [412, 352], [588, 300], [768, 352], [950, 360]].forEach(([x, y]) => art.append(S_('path', { d: `M${x - 8},${y} l4,-46 l8,0 l4,46 z`, fill: '#bfa98a', stroke: ink, 'stroke-width': 2, opacity: .7 })));
  [[90, 130], [250, 200], [590, 120], [930, 190], [420, 205], [760, 200], [700, 120]].forEach(([x, y]) => art.append(S_('g', { opacity: .8 }, S_('rect', { x: x - 3, y: y - 6, width: 6, height: 12, fill: ink }), S_('circle', { cx: x, cy: y - 18, r: 15, fill: '#5f8f3a', stroke: ink, 'stroke-width': 2.5 }))));
  // the trail: gate → every stop → palace, dashed
  const pts = [P.gate]; P.regions.forEach(r => { pts.push(r.oasis, ...r.stops); }); pts.push(P.palace);
  art.append(S_('path', { d: 'M' + pts.map(p => p.join(',')).join(' L'), fill: 'none', stroke: '#7a3b1c', 'stroke-width': 5, 'stroke-dasharray': '2 13', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  // labels
  const label = (x, y, t, size = 22, cls = 'mlabel') => S_('text', { x, y, class: cls, 'font-size': size, 'text-anchor': 'middle' }, t);
  REGIONS.forEach((r, i) => { const y = BAND[i], locked = stopState(sv, i, 0) === 'locked';
    const L = label(i % 2 ? 950 : 50, y - 44, (i + 1) + '. ' + r.name, 21, 'mregion' + (locked ? ' dim' : '')); L.setAttribute('text-anchor', i % 2 ? 'end' : 'start'); svg.append(L);
    if (r.pass) svg.append(label(i % 2 ? 900 : 100, y + 82, r.pass, 15, 'mpass')); });
  // the Trail Gate (broken), the oases, the stops, the palace
  const gate = S_('g', { class: 'mnode gate', transform: `translate(${P.gate})` }, S_('rect', { x: -40, y: -30, width: 12, height: 34, fill: '#7a4a26', stroke: ink, 'stroke-width': 2 }), S_('rect', { x: 28, y: -30, width: 12, height: 34, fill: '#7a4a26', stroke: ink, 'stroke-width': 2 }),
    S_('path', { d: 'M-28,-24 L-4,-30 L-8,-18 Z M28,-24 L8,-12 L14,-26 Z', fill: '#9b6a3a', stroke: ink, 'stroke-width': 2 }), label(0, 22, 'Trail Gate', 15, 'mpass'));
  gate.addEventListener('click', () => { sound('pop'); onRaid && onRaid(); }); svg.append(gate);
  P.regions.forEach((rp, i) => { const r = REGIONS[i], open = stopState(sv, i, 0) !== 'locked';
    svg.append(S_('g', { class: 'mnode oasis' + (open ? '' : ' dim'), transform: `translate(${rp.oasis})` }, S_('ellipse', { rx: 26, ry: 12, fill: '#6fb7d6', stroke: ink, 'stroke-width': 2.5 }), S_('text', { y: -6, 'text-anchor': 'middle', 'font-size': 26 }, '🌴'), label(0, 30, r.oasis, 13, 'mpass')));
    r.stops.forEach((s, k) => { const st = stopState(sv, i, k), [x, y] = rp.stops[k];
      const g = S_('g', { class: `mnode stop ${st}${s.fort ? ' fort' : ''}`, transform: `translate(${x},${y})`, tabindex: 0 });
      g.append(S_('circle', { r: s.fort ? 30 : 24, class: 'tok' }), S_('text', { y: s.fort ? 10 : 9, 'text-anchor': 'middle', 'font-size': s.fort ? 28 : 24 }, st === 'locked' ? '🔒' : s.fort ? '🏰' : '⛺'));
      if (st === 'done') g.append(S_('circle', { cx: 18, cy: -18, r: 11, fill: '#7cc35b', stroke: ink, 'stroke-width': 2.5 }), S_('path', { d: 'M12,-18 l4,5 l8,-10', fill: 'none', stroke: '#fff', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
      if (st === 'open') g.append(S_('circle', { r: s.fort ? 38 : 32, class: 'pulse' }));
      g.append(label(0, (s.fort ? 30 : 24) + 20, s.name, 15, 'mstop'));
      g.addEventListener('click', () => { if (st === 'locked') { sound('wrong'); toast(s.fort ? 'Win every stop in this region first.' : 'Win the stop before this one first.'); return; }
        if (st === 'soon') { sound('pop'); toast(`${s.name} opens in the next update.`); return; } sound('start'); onPlay({ region: r, stop: s }); });
      svg.append(g); }); });
  const pal = S_('g', { class: 'mnode palace dim', transform: `translate(${P.palace})` }, S_('text', { y: 12, 'text-anchor': 'middle', 'font-size': 40 }, '👑'), label(0, 40, 'The Palace', 17, 'mregion dim'));
  pal.addEventListener('click', () => { sound('wrong'); toast('The Desert King waits at the end of the trail.'); }); svg.append(pal);

  const freed = (sv.freed || []).length, toastEl = h('div', { class: 'mtoast' });
  function toast(t) { toastEl.textContent = t; toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on'); }
  const top = h('div', { class: 'mtop' }, h('a', { class: 'mbtn', href: '../' }, '← Dino Valley'),
    h('div', { class: 'mtitle' }, 'The Desert King', h('small', {}, `Dash: ${sv.dash.stage} · ${freed} / ${FREED_TOTAL} dinos freed`)),
    grownups(sv, onChange));
  el = h('div', { class: 'map' }, top, h('div', { class: 'mwrap' }, svg), toastEl); document.body.append(el);
  return el;
}

// press and hold for grown-ups: open every stop, harder questions
function grownups(sv, onChange) {
  const b = h('button', { class: 'mbtn' }, '⚙︎'); b.onclick = () => {
    const fill = h('i'), hold = h('button', { class: 'go hold' }, fill, h('span', {}, 'Hold for grown-ups')); let t0 = 0, iv = 0;
    const panel = h('div', { class: 'card' }, h('div', { class: 'kick' }, 'Grown-ups only'), h('h1', {}, 'Settings'), h('p', {}, 'Press and hold the button.'), hold);
    const ov = h('div', { class: 'start', onclick: e => { if (e.target === ov) ov.remove(); } }, panel); document.body.append(ov);
    const stop = () => { clearInterval(iv); fill.style.width = '0'; };
    hold.onpointerdown = () => { t0 = performance.now(); iv = setInterval(() => { const k = (performance.now() - t0) / 1500; fill.style.width = Math.min(100, k * 100) + '%'; if (k >= 1) { stop(); show(); } }, 30); };
    hold.onpointerup = hold.onpointerleave = stop; hold.oncontextmenu = e => e.preventDefault();
    function show() { panel.innerHTML = ''; const row = (txt, key) => h('label', { class: 'gsw' }, h('input', { type: 'checkbox', ...(sv[key] ? { checked: '' } : {}), onchange: e => { sv[key] = e.target.checked; onChange && onChange(); } }), txt);
      panel.append(h('div', { class: 'kick' }, 'Grown-ups'), h('h1', {}, 'Settings'), row('Open every stop (skip the dates)', 'openAll'), row('Hard questions everywhere', 'hard'),
        h('p', { class: 'small' }, 'Stops open one after another. When the finals dates are set, they will also open by date.'), h('button', { class: 'go', onclick: () => ov.remove() }, 'Done')); }
  }; return b;
}
