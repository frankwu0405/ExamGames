// The world map: the King's half-circle kingdom from above, on parchment.
// The islands sit off the flat edge in the sand; four walled layers curve around the Palace. Open layers show what
// you've ridden through, the rest is under fog. Forts always show (you can see their towers from far off).
import { h } from './engine/core.js';
import { sound } from './engine/sound.js';
import { R, LAYERS, FREED_TOTAL, FOG_STEP, LANDING, layerState, mid } from './world.js';
import { examGrownups, sealsText } from './exam/exam.js';
export { FREED_TOTAL };

const NS = 'http://www.w3.org/2000/svg';
const S_ = (tag, a = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
const W = 1000, H = 660, CX = 540, CY = 470, SC = 410 / R[5];
const P = (a, r) => [CX + Math.cos(a * Math.PI / 180) * r * SC, CY - Math.sin(a * Math.PI / 180) * r * SC];
const f1 = n => n.toFixed(1);
// a slice of a ring between angles a0..a1 (degrees) and radii r0..r1
function slice(a0, a1, r0, r1) {
  const [x0, y0] = P(a0, r1), [x1, y1] = P(a1, r1), [x2, y2] = P(a1, r0), [x3, y3] = P(a0, r0), big = a1 - a0 > 180 ? 1 : 0;
  return `M${f1(x0)},${f1(y0)} A${f1(r1 * SC)},${f1(r1 * SC)} 0 ${big} 0 ${f1(x1)},${f1(y1)} L${f1(x2)},${f1(y2)} ` + (r0 > 0 ? `A${f1(r0 * SC)},${f1(r0 * SC)} 0 ${big} 1 ${f1(x3)},${f1(y3)}` : '') + 'Z';
}
// an arc along radius r; sweep 0 runs counter-clockwise on screen (a0 < a1), sweep 1 the other way
const arc = (a0, a1, r) => { const [x0, y0] = P(a0, r), [x1, y1] = P(a1, r); return `M${f1(x0)},${f1(y0)} A${f1(r * SC)},${f1(r * SC)} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 0 : 1} ${f1(x1)},${f1(y1)}`; };
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const ink = '#5b3517';

let el = null;
export function hideMap() { if (el) el.remove(); el = null; document.body.classList.remove('onmap'); }

export function showMap(sv, { onRide, onLanding, onChange, onExam, onSave, onPalace }) {
  hideMap(); document.body.classList.add('onmap');
  const st = LAYERS.map(L => layerState(sv, L));
  const svg = S_('svg', { viewBox: `0 0 ${W} ${H}`, class: 'mapsvg', preserveAspectRatio: 'xMidYMid meet' });
  svg.append(S_('defs', {},
    S_('filter', { id: 'rough' }, S_('feTurbulence', { type: 'fractalNoise', baseFrequency: '.03', numOctaves: '3', seed: '4' }), S_('feDisplacementMap', { in: 'SourceGraphic', scale: '8' })),
    S_('filter', { id: 'cloud', x: '-10%', y: '-10%', width: '120%', height: '120%' }, S_('feTurbulence', { type: 'fractalNoise', baseFrequency: '.022', numOctaves: '4', seed: '9' }), S_('feDisplacementMap', { in: 'SourceGraphic', scale: '22' }), S_('feGaussianBlur', { stdDeviation: '2.5' })),
    S_('radialGradient', { id: 'paper', cx: '50%', cy: '55%', r: '75%' }, S_('stop', { offset: '0', 'stop-color': '#fbecc8' }), S_('stop', { offset: '.7', 'stop-color': '#efd5a2' }), S_('stop', { offset: '1', 'stop-color': '#c99b5f' })),
    S_('pattern', { id: 'fogp', width: 46, height: 46, patternUnits: 'userSpaceOnUse' }, S_('rect', { width: 46, height: 46, fill: '#f4e6c6' }), S_('path', { d: 'M4,30 q8,-10 16,0 q8,-12 18,0', fill: 'none', stroke: '#d8c193', 'stroke-width': 2.2, 'stroke-linecap': 'round' }))));
  svg.append(S_('rect', { x: 10, y: 8, width: W - 20, height: H - 16, rx: 18, fill: 'url(#paper)', stroke: '#6b4426', 'stroke-width': 5, filter: 'url(#rough)' }));
  const art = S_('g', {}); svg.append(art);

  // the sand flats below the kingdom, the old shoreline, the islands in the sand
  art.append(S_('path', { d: `M30,${CY} L${W - 30},${CY}`, stroke: '#a98252', 'stroke-width': 2.5, 'stroke-dasharray': '3 9', 'stroke-linecap': 'round', fill: 'none' }));
  art.append(S_('text', { x: 820, y: CY + 30, class: 'mpass', 'font-size': 14, 'text-anchor': 'middle' }, 'the sand flats (once the sea)'));
  for (let i = 0; i < 26; i++) { const x = 40 + rnd() * 920, y = CY + 40 + rnd() * 140; if (x < 330 && y > CY + 60) continue; art.append(S_('path', { d: `M${f1(x - 16)},${f1(y)} q16,-9 32,0`, stroke: '#c8a26c', 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' })); }
  const isle = (x, y, rx, ry) => art.append(S_('ellipse', { cx: x, cy: y + 4, rx: rx + 12, ry: ry + 8, fill: '#e4c48a', stroke: '#b98f55', 'stroke-width': 2 }), S_('ellipse', { cx: x, cy: y, rx, ry, fill: '#7fb55a', stroke: ink, 'stroke-width': 3 }));
  isle(150, 590, 58, 30); isle(62, 560, 22, 13); isle(250, 612, 26, 14); isle(118, 632, 20, 10);
  art.append(S_('path', { d: 'M150,568 l9,-18 l9,18 z', fill: '#8a6a52', stroke: ink, 'stroke-width': 2 }));
  art.append(S_('text', { x: 150, y: 604, class: 'mregion', 'font-size': 18, 'text-anchor': 'middle' }, 'Dino Valley'));
  // the way across: from the island's edge to the landing
  const ldx = P(180, R[5])[0] + 26, ldy = CY + LANDING.z * SC;
  art.append(S_('path', { d: `M176,562 Q168,${f1(ldy + 24)} ${f1(ldx)},${f1(ldy + 16)}`, fill: 'none', stroke: '#7a3b1c', 'stroke-width': 4, 'stroke-dasharray': '2 11', 'stroke-linecap': 'round' }));

  // the layers
  LAYERS.forEach((L, i) => {
    const s = st[i], g = S_('g', { class: 'mlayer' + (s.open ? ' open' : ' locked') });
    g.append(S_('path', { d: slice(0, 180, L.r0, L.r1), fill: L.color, opacity: s.open ? .5 : .28, filter: 'url(#rough)' }));
    doodles(g, L);
    art.append(g);
    if (!s.open) art.append(S_('path', { d: slice(0, 180, L.r0, L.r1), fill: '#3b2a1a', opacity: .42, 'pointer-events': 'none' }));
    else for (let k = 0; k < 180 / FOG_STEP; k++) if (!s.fog.includes(k)) art.append(S_('path', { d: slice(k * FOG_STEP - .6, (k + 1) * FOG_STEP + .6, L.r0 + 1, L.r1 - 1), fill: 'url(#fogp)', opacity: .93, filter: 'url(#cloud)', 'pointer-events': 'none' }));
    g.addEventListener('click', () => pick(i));
  });
  // the palace on its cliff
  art.append(S_('path', { d: slice(0, 180, 0, R[1]), fill: '#9a3b22', stroke: ink, 'stroke-width': 3, opacity: .85 }));
  // the Palace is a stop of its own: tap it to go straight in to the King (Frank, 31 Dec: "There's no way of reaching the palace on the map")
  const [px, py] = P(90, R[1] * .5), palNode = S_('g', { class: 'mnode palace' + (sv.palace ? ' done' : ' ready'), transform: `translate(${f1(px)},${f1(py)})` },
    S_('circle', { r: 22, class: 'tok' }), S_('text', { y: 10, 'font-size': 26, 'text-anchor': 'middle' }, sv.palace ? '🏳️' : '👑'));
  palNode.addEventListener('click', () => { cur = 4; sound('pop'); draw(); }); art.append(palNode);
  art.append(S_('text', { x: CX, y: CY - 6, class: 'mregion', 'font-size': 14, 'text-anchor': 'middle', 'pointer-events': 'none' }, 'The Palace'));

  // walls: the outer wall and the one between each pair of layers, each inner wall with one gate behind the fort
  LAYERS.forEach((L, i) => {
    const s = st[i], gate = L.fort, broken = s.boss, r = L.r0, gap = 7, w = S_('g', { class: 'mwall' });
    w.append(S_('path', { d: arc(0, gate - gap, r), class: 'wall' }), S_('path', { d: arc(gate + gap, 180, r), class: 'wall' }));
    for (let a = 12; a < 180; a += 24) if (Math.abs(a - gate) > 12) { const [x, y] = P(a, r); w.append(S_('rect', { x: f1(x - 5), y: f1(y - 5), width: 10, height: 10, class: 'tower' })); }
    const [gx, gy] = P(gate, r);
    w.append(S_('g', { transform: `translate(${f1(gx)},${f1(gy)}) rotate(${90 - gate}) scale(1.5)`, class: 'gate' + (broken ? ' broken' : '') },
      // two towers and two doors: shut across the gap, or swung open (Frank, 30 Dec: gates that open)
      [S_('circle', { cx: -15, cy: 0, r: 5, fill: '#a86a48', stroke: ink, 'stroke-width': 2 }), S_('circle', { cx: 15, cy: 0, r: 5, fill: '#a86a48', stroke: ink, 'stroke-width': 2 }),
        ...(broken ? [S_('path', { d: 'M-10,-2 l-3,-11 l4,-1 l3,11 z M10,-2 l3,-11 l-4,-1 l-3,11 z', fill: '#6b4426', stroke: ink, 'stroke-width': 2 })]
          : [S_('rect', { x: -10, y: -3, width: 20, height: 6, rx: 1, fill: '#6b4426', stroke: ink, 'stroke-width': 2 }), S_('path', { d: 'M0,-3 v6', stroke: '#2d1a0b', 'stroke-width': 2 })])]));
    art.append(w);
  });
  art.append(S_('path', { d: arc(0, 180, R[5]), class: 'wall outer' }));
  for (let a = 6; a < 175; a += 17) { const [x, y] = P(a, R[5]); art.append(S_('rect', { x: f1(x - 6), y: f1(y - 6), width: 12, height: 12, class: 'tower' })); }

  // things in each layer: the fort (always seen), the oasis and the cages (once ridden past), the layer's name
  const labels = S_('g', {}); svg.append(labels);
  LAYERS.forEach((L, i) => {
    const s = st[i], seen = a => s.open && s.fog.includes(Math.floor(Math.min(179.9, a) / FOG_STEP));
    const tp = 'lp' + L.n, ar = mid(L) - (L.r1 - L.r0) * .08; labels.append(S_('path', { id: tp, d: arc(179, 1, ar), fill: 'none' }));
    labels.append(S_('text', { class: 'mregion' + (s.open ? '' : ' dim'), 'font-size': i === 3 ? 13 : 16, 'pointer-events': 'none' }, S_('textPath', { href: '#' + tp, startOffset: L.fort > 90 ? '68%' : '32%', 'text-anchor': 'middle' }, (s.open ? '' : '🔒 ') + L.n + '. ' + L.short)));
    const [fx, fy] = P(L.fort, mid(L) + (L.r1 - L.r0) * .05);
    const fort = S_('g', { class: 'mnode fort' + (s.boss ? ' done' : s.fortOpen ? ' ready' : ''), transform: `translate(${f1(fx)},${f1(fy)})` },
      S_('circle', { r: 19, class: 'tok' }), S_('text', { y: 8, 'text-anchor': 'middle', 'font-size': 22 }, s.boss ? '🏳️' : '🏰'));
    if (s.open) fort.append(S_('text', { y: 34, class: 'mstop', 'font-size': 12.5, 'text-anchor': 'middle' }, L.boss));
    fort.addEventListener('click', () => pick(i)); labels.append(fort);
    if (seen(L.oasis)) { const [ox, oy] = P(L.oasis, mid(L)); labels.append(S_('g', { transform: `translate(${f1(ox)},${f1(oy)})` }, S_('ellipse', { rx: 15, ry: 7, fill: '#6fb7d6', stroke: ink, 'stroke-width': 2 }), S_('text', { y: -2, 'text-anchor': 'middle', 'font-size': 18 }, '🌴'))); }
    L.cages.forEach(c => { if (!seen(c.a)) return; const [cx, cy] = P(c.a, L.r0 + (L.r1 - L.r0) * c.r), done = s.cages.includes(c.id);
      labels.append(S_('g', { transform: `translate(${f1(cx)},${f1(cy)})`, class: 'mcage' + (done ? ' done' : '') }, S_('rect', { x: -10, y: -10, width: 20, height: 18, rx: 3, fill: done ? '#d9c9a5' : '#7a4a26', stroke: ink, 'stroke-width': 2 }),
        S_('path', { d: 'M-5,-10 v18 M0,-10 v18 M5,-10 v18', stroke: done ? '#b9a57f' : '#2d1a0b', 'stroke-width': 1.8 }), done ? S_('text', { y: 5, 'text-anchor': 'middle', 'font-size': 14 }, '✓') : null)); });
  });
  // the landing, and where you are
  const landing = S_('g', { class: 'mnode landing' + (sv.landing ? ' done' : ' ready'), transform: `translate(${f1(ldx)},${f1(ldy)})` }, S_('circle', { r: 17, class: 'tok' }), S_('text', { y: 7, 'text-anchor': 'middle', 'font-size': 18 }, sv.landing ? '✓' : '⚔️'),
    S_('text', { y: 33, class: 'mstop', 'font-size': 12.5, 'text-anchor': 'middle' }, 'The landing'));
  landing.addEventListener('click', () => { if (!sv.landing) { sound('start'); onLanding && onLanding(); } else pick(0); });
  labels.append(landing);
  // Old Quill's tent on the sand flats: the mock exam (Frank, 25 Dec)
  if (onExam) { const tent = S_('g', { class: 'mnode tent ready', transform: 'translate(705,585)' }, S_('circle', { r: 21, class: 'tok' }), S_('text', { y: 8, 'text-anchor': 'middle', 'font-size': 22 }, '⛺'),
    S_('text', { y: 38, class: 'mstop', 'font-size': 13, 'text-anchor': 'middle' }, 'Old Quill’s tent'), S_('text', { y: 53, class: 'mpass', 'font-size': 11.5, 'text-anchor': 'middle' }, 'practice exams'));
    tent.addEventListener('click', () => { sound('pop'); onExam(); }); labels.append(tent); }
  const pl = sv.pos && LAYERS[sv.pos.n - 1] && st[sv.pos.n - 1].open ? LAYERS[sv.pos.n - 1] : null;
  const pos = pl ? P(sv.pos.a, pl.r0 + (pl.r1 - pl.r0) * (sv.pos.f ?? .5)) : sv.landing ? P(LAYERS[0].enter - 3, mid(LAYERS[0])) : [ldx + 34, ldy + 6];
  labels.append(S_('g', { class: 'me', transform: `translate(${f1(pos[0])},${f1(pos[1])})` }, S_('circle', { r: 15, fill: '#fff8e7', stroke: '#2d6a2f', 'stroke-width': 3.5 }), S_('text', { y: 6, 'text-anchor': 'middle', 'font-size': 17 }, '🦖')));

  // the panel at the bottom: about the chosen layer, and the button to ride in
  const freed = (sv.freed || []).length, toastEl = h('div', { class: 'mtoast' }), panel = h('div', { class: 'mpanel' });
  function toast(t) { toastEl.textContent = t; toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on'); }
  let cur = Math.max(0, st.map(s => s.open && !s.boss).indexOf(true)); // the first layer not yet won
  function pick(i) {
    const s = st[i]; if (!s.open) return;
    cur = i; sound('pop'); draw();
  }
  function draw() {
    panel.innerHTML = '';
    if (cur === 4) { panel.append(h('div', { class: 'mp-txt' }, h('b', {}, 'The King\u2019s Palace'),
        h('span', {}, sv.palace ? 'The Desert King is beaten. Go in to fight him again for practice.' : 'The Desert King waits on his throne. Go in and fight him.')),
      h('button', { class: 'go', onclick: () => { sound('start'); onPalace && onPalace(); } }, sv.palace ? 'Fight again' : 'Enter the Palace')); return; }
    const L = LAYERS[cur], s = st[cur], pips = h('span', { class: 'pips big' }); for (let k = 0; k < L.strays.need; k++) pips.append(h('i', { class: k < s.beaten ? '' : 'off' }));
    panel.append(h('div', { class: 'mp-txt' }, h('b', {}, `${L.n}. ${L.name}`),
      s.boss ? h('span', {}, `${L.boss} is beaten. Ride in to patrol: more guards, more practice.`) : h('span', {}, `${L.boss}’s drawbridge is down. Ride to the fort, or fight guards on the way.`)),
    h('button', { class: 'go', onclick: () => { sound('start'); onRide && onRide(L); } }, s.boss && !(L.n === 4 && !sv.palace) ? 'Patrol!' : 'Ride in!'));
  }
  draw();

  const top = h('div', { class: 'mtop' }, h('a', { class: 'mbtn', href: '../' }, '← Ride home'),
    h('div', { class: 'mtitle' }, 'The Desert King', h('small', {}, `Dash: ${sv.dash.stage} · ${freed} / ${FREED_TOTAL} dinos freed`, sealsText(sv) ? ' · ' + sealsText(sv) : '')),
    grownups(sv, onChange, onSave));
  el = h('div', { class: 'map' }, top, h('div', { class: 'mwrap' }, svg), panel, toastEl); document.body.append(el);
  return el;
}

// a few little drawings per landscape, so each layer reads at a glance
function doodles(g, L) {
  const r = (a, f) => P(a, L.r0 + (L.r1 - L.r0) * f), d = x => g.append(x), o = { opacity: .7 };
  for (let a = 8; a < 176; a += L.n === 4 ? 9 : 13) {
    const f = .22 + ((a * 7) % 6) / 10, [x, y] = r(a + ((a * 3) % 5), f);
    if (L.id === 'badlands') d(S_('path', { d: `M${f1(x - 13)},${f1(y + 7)} l5,-15 h16 l5,15 z`, fill: '#a8462a', stroke: ink, 'stroke-width': 1.6, ...o }));
    else if (L.id === 'quarry') d(S_('path', { d: `M${f1(x - 12)},${f1(y + 6)} l12,-14 l12,14 z M${f1(x - 4)},${f1(y + 6)} l4,-5 l4,5`, fill: '#9b938c', stroke: ink, 'stroke-width': 1.6, ...o }));
    else if (L.id === 'dunes') { d(S_('path', { d: `M${f1(x - 14)},${f1(y + 4)} q14,-10 28,0`, fill: 'none', stroke: '#a88b52', 'stroke-width': 2, ...o })); if (a % 3 === 0) d(S_('path', { d: `M${f1(x + 8)},${f1(y + 2)} l3,-22 l4,0 l3,22 z`, fill: '#cdbb98', stroke: ink, 'stroke-width': 1.4, ...o })); }
    else d(S_('g', o, S_('rect', { x: f1(x - 1.5), y: f1(y - 2), width: 3, height: 7, fill: ink }), S_('circle', { cx: f1(x), cy: f1(y - 7), r: 7, fill: '#4e7d2e', stroke: ink, 'stroke-width': 1.4 })));
  }
}

// press and hold for grown-ups: open every layer, harder questions
function grownups(sv, onChange, onSave) {
  const b = h('button', { class: 'mbtn' }, '⚙︎'); b.onclick = () => {
    const fill = h('i'), hold = h('button', { class: 'go hold' }, fill, h('span', {}, 'Hold for grown-ups')); let t0 = 0, iv = 0;
    const panel = h('div', { class: 'card' }, h('div', { class: 'kick' }, 'Grown-ups only'), h('h1', {}, 'Settings'), h('p', {}, 'Press and hold the button.'), hold);
    const ov = h('div', { class: 'start', onclick: e => { if (e.target === ov) ov.remove(); } }, panel); document.body.append(ov);
    const stop = () => { clearInterval(iv); fill.style.width = '0'; };
    hold.onpointerdown = () => { t0 = performance.now(); iv = setInterval(() => { const k = (performance.now() - t0) / 1500; fill.style.width = Math.min(100, k * 100) + '%'; if (k >= 1) { stop(); show(); } }, 30); };
    hold.onpointerup = hold.onpointerleave = stop; hold.oncontextmenu = e => e.preventDefault();
    function show() { panel.innerHTML = ''; const row = (txt, key) => h('label', { class: 'gsw' }, h('input', { type: 'checkbox', ...(sv[key] ? { checked: '' } : {}), onchange: e => { sv[key] = e.target.checked; onChange && onChange(); } }), txt);
      panel.append(h('div', { class: 'kick' }, 'Grown-ups'), h('h1', {}, 'Settings'), row('Hard questions everywhere', 'hard'),
        h('p', { class: 'small' }, 'Layers open one after another. When the finals dates are set, they will also open by date.'), missed(sv), examGrownups(sv, onSave || (() => { })), h('button', { class: 'go', onclick: () => { ov.remove(); onChange && onChange(); } }, 'Done')); }
  }; return b;
}

// for grown-ups: what Lemon got wrong in the desert (newest first), saved with the desert's progress
function missed(sv) {
  const m = sv.misses || [], st = sv.qstats || { right: 0, wrong: 0 }, list = h('div', { class: 'missed' });
  list.append(h('b', {}, `Questions: ${st.right} right, ${st.wrong} wrong`));
  if (!m.length) list.append(h('p', { class: 'small' }, 'Nothing missed yet.'));
  m.slice(0, 15).forEach(x => list.append(h('div', { class: 'mrow' }, h('small', {}, `${x.s}${x.tp ? ' · ' + x.tp : ''} · ${new Date(x.t).toLocaleDateString()}`), h('span', {}, x.q),
    h('span', { class: 'small' }, `Answered: ${x.given || '(no answer)'} · Right: ${x.a}`))));
  return list;
}
