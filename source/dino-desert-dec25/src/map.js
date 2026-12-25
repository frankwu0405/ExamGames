// The parchment map of the whole desert, drawn by hand in a canvas: four regions from the Trail Gate to the palace,
// the Badlands stops as pins along an inked trail. Locked regions are fogged over.
const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
const W = 1600, H = 1000;
let rs = 11; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
const REGIONS = [
  { id: 'badlands', name: 'The Red Badlands', x0: 120, x1: 560, col: '#d9875a' },
  { id: 'quarry', name: 'The Iron Quarry', x0: 560, x1: 900, col: '#a08070' },
  { id: 'dunes', name: 'The Dune Sea', x0: 900, x1: 1210, col: '#ead9a8' },
  { id: 'forest', name: 'The Forest Kingdom', x0: 1210, x1: 1490, col: '#7f9b62' },
];
// pins for the Badlands: map positions (virtual 1600×1000)
export const PINS_R = { badlands: { oasis: [190, 560], scar: [300, 470], canyon: [360, 640], tower: [450, 380], fort: [520, 540] }, quarry: { oasis: [600, 560], scar: [660, 470], canyon: [700, 640], tower: [790, 380], fort: [860, 540] },
  dunes: { oasis: [930, 560], scar: [985, 470], canyon: [1020, 650], tower: [1100, 380], fort: [1170, 540] }, forest: { oasis: [1240, 560], scar: [1285, 470], canyon: [1320, 650], tower: [1390, 380], fort: [1450, 540] }, palace: { oasis: [1490, 600], fort: [1540, 500] } };
export const PINS = PINS_R.badlands;
const RNAMES = { badlands: 'Red Badlands', quarry: 'Iron Quarry', dunes: 'Dune Sea', forest: 'Forest Kingdom', palace: 'The Palace' };
function wob(c, pts, close = true, amp = 3) { c.beginPath(); pts.forEach(([x, y], i) => { const jx = x + (rnd() - .5) * amp, jy = y + (rnd() - .5) * amp; i ? c.lineTo(jx, jy) : c.moveTo(jx, jy); }); if (close) c.closePath(); }
function blob(cx, cy, rx, ry, n = 22, j = .16) { const p = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = 1 + (rnd() - .5) * j * 2; p.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); } return p; }
function draw(cv, S) {
  rs = 11; const c = cv.getContext('2d'); c.clearRect(0, 0, W, H);
  // paper with torn edges
  const edge = []; for (let i = 0; i <= 60; i++) edge.push([40 + i / 60 * (W - 80), 34 + rnd() * 14]); for (let i = 0; i <= 36; i++) edge.push([W - 34 - rnd() * 14, 40 + i / 36 * (H - 80)]);
  for (let i = 60; i >= 0; i--) edge.push([40 + i / 60 * (W - 80), H - 34 - rnd() * 14]); for (let i = 36; i >= 0; i--) edge.push([34 + rnd() * 14, 40 + i / 36 * (H - 80)]);
  c.save(); c.shadowColor = 'rgba(40,20,5,.45)'; c.shadowBlur = 30; c.shadowOffsetY = 10; wob(c, edge, true, 2); c.fillStyle = '#ecd8ac'; c.fill(); c.restore();
  c.save(); wob(c, edge, true, 0); c.clip();
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${120 + rnd() * 60},${80 + rnd() * 40},${30},${rnd() * .05})`; c.beginPath(); c.arc(rnd() * W, rnd() * H, 10 + rnd() * 90, 0, 7); c.fill(); }
  const vg = c.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 900); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(90,50,15,.35)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  // regions: washes of colour with an inked edge
  REGIONS.forEach((r, i) => { const cx = (r.x0 + r.x1) / 2, rx = (r.x1 - r.x0) / 2 + 30; const pts = blob(cx, 520, rx, 330, 26, .1);
    c.globalAlpha = .55; c.fillStyle = r.col; wob(c, pts, true, 0); c.fill(); c.globalAlpha = 1; c.strokeStyle = 'rgba(60,35,15,.55)'; c.lineWidth = 2.5; c.setLineDash([]); wob(c, pts, true, 3); c.stroke(); });
  c.strokeStyle = '#3b2412'; c.fillStyle = '#3b2412'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
  // doodles: mesas and cacti in the Badlands
  const mesa = (x, y, w, hh) => { wob(c, [[x - w / 2, y], [x - w * .35, y - hh], [x + w * .35, y - hh], [x + w / 2, y]], false, 2); c.stroke(); for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x - w * .3 + k * w * .15, y - hh + 4); c.lineTo(x - w * .38 + k * w * .15, y - 4); c.stroke(); } };
  const cactus = (x, y) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 30); c.moveTo(x, y - 14); c.lineTo(x - 9, y - 14); c.lineTo(x - 9, y - 22); c.moveTo(x, y - 18); c.lineTo(x + 8, y - 18); c.lineTo(x + 8, y - 27); c.stroke(); };
  [[230, 320, 90, 50], [420, 250, 110, 60], [160, 760, 80, 40], [470, 760, 90, 45], [300, 830, 70, 35]].forEach(a => mesa(...a));
  [[250, 600], [420, 520], [210, 430], [480, 640]].forEach(a => cactus(...a));
  // quarry: crane and picks
  const crane = (x, y) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 80); c.lineTo(x + 60, y - 80); c.moveTo(x + 50, y - 80); c.lineTo(x + 50, y - 50); c.moveTo(x - 10, y); c.lineTo(x + 10, y); c.stroke(); c.strokeRect(x + 42, y - 50, 16, 12); };
  crane(650, 420); crane(800, 650); mesa(720, 300, 120, 50); mesa(760, 820, 100, 40);
  // dunes: curves and spires
  for (let k = 0; k < 7; k++) { const x = 930 + rnd() * 240, y = 300 + rnd() * 480; c.beginPath(); c.moveTo(x - 40, y); c.quadraticCurveTo(x, y - 26, x + 40, y); c.stroke(); }
  [[1000, 420], [1120, 600], [1060, 300]].forEach(([x, y]) => { wob(c, [[x - 12, y], [x - 6, y - 90], [x + 6, y - 95], [x + 12, y]], false, 2); c.stroke(); });
  // forest: tree clumps
  for (let k = 0; k < 18; k++) { const x = 1230 + rnd() * 240, y = 260 + rnd() * 520; c.beginPath(); c.arc(x, y, 12 + rnd() * 10, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x, y + 12); c.lineTo(x, y + 24); c.stroke(); }
  // the palace
  const px = 1540, py = 500; wob(c, [[px - 40, py + 40], [px - 40, py - 20], [px - 20, py - 40], [px, py - 60], [px + 20, py - 40], [px + 40, py - 20], [px + 40, py + 40]], true, 2); c.stroke();
  c.beginPath(); c.moveTo(px - 16, py - 70); c.lineTo(px - 16, py - 84); c.lineTo(px - 6, py - 76); c.lineTo(px, py - 90); c.lineTo(px + 6, py - 76); c.lineTo(px + 16, py - 84); c.lineTo(px + 16, py - 70); c.closePath(); c.fillStyle = '#c8962a'; c.fill(); c.stroke();
  // the trail: dashed ink from the gate through the stops and on north
  c.setLineDash([10, 12]); c.lineWidth = 4; c.strokeStyle = '#7a2a1a'; const route = [[70, 590], PINS.oasis, PINS.scar, PINS.canyon, PINS.tower, PINS.fort, [700, 520], [1050, 500], [1350, 520], [1500, 510]];
  c.beginPath(); route.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]);
  // the Trail Gate
  c.lineWidth = 3; c.strokeStyle = '#3b2412'; c.beginPath(); c.moveTo(60, 620); c.lineTo(60, 560); c.moveTo(90, 620); c.lineTo(90, 560); c.moveTo(55, 566); c.lineTo(80, 556); c.stroke();
  // names
  c.fillStyle = '#3b2412'; c.textAlign = 'center'; c.font = '34px "Lilita One", Arial'; REGIONS.forEach(r => c.fillText(r.name, (r.x0 + r.x1) / 2, 165));
  c.font = '22px Andika, Arial'; c.fillText('Trail Gate', 105, 660); c.fillText('The Palace', 1520, 590); c.fillText('to Dino Valley', 105, 686);
  // fog over regions not yet open
  REGIONS.forEach((r, i) => { if (i === 0 || (S.regions || []).includes(r.id)) return; const cx = (r.x0 + r.x1) / 2; c.save(); for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(236,216,172,${.18 + rnd() * .2})`; c.beginPath(); c.arc(r.x0 + rnd() * (r.x1 - r.x0), 230 + rnd() * 600, 40 + rnd() * 70, 0, 7); c.fill(); } c.restore();
    c.font = '90px "Lilita One", Arial'; c.fillStyle = 'rgba(59,36,18,.5)'; c.fillText('?', cx, 560); });
  // compass rose
  c.save(); c.translate(1470, 860); c.strokeStyle = '#3b2412'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 44, 0, 7); c.stroke(); c.fillStyle = '#7a2a1a'; c.beginPath(); c.moveTo(50, 0); c.lineTo(-8, 8); c.lineTo(-8, -8); c.closePath(); c.fill(); c.fillStyle = '#3b2412'; c.font = '22px "Lilita One"'; c.fillText('N', 74, 8); c.restore();
  c.restore();
}
// open the map; stops: [{ id, name, state: 'done'|'next'|'locked' }]. Returns the overlay element
export function openMap(S, stops, { onRide, onClose, title, region = 'badlands' }) {
  const cv = h('canvas', { width: W, height: H, class: 'mapcv' }); draw(cv, S);
  const pins = h('div', { class: 'pins' });
  stops.forEach(s => { const [x, y] = (PINS_R[region] || PINS)[s.id]; const p = h('div', { class: 'pin ' + s.state, style: `left:${x / W * 100}%;top:${y / H * 100}%` }, h('i', {}, h('b', {}, s.state === 'done' ? '✓' : s.state === 'next' ? '!' : s.state === 'home' ? '⌂' : '?')), h('span', {}, s.name)); pins.append(p); });
  const stage = h('div', { class: 'mapstage' }, cv, pins);
  const freed = (S.freed || []).filter(k => !['brick', 'spike', 'bo', 'grandpa'].includes(k)).length;
  const open = ['badlands', ...(S.regions || [])]; const travel = h('div', { class: 'travel' }, ...['badlands', 'quarry', 'dunes', 'forest', 'palace'].filter(r => open.includes(r) && r !== region).map(r => h('button', { class: 'go', onclick: () => { location.href = '?r=' + r; } }, 'Go to ' + RNAMES[r])));
  const ov = h('div', { class: 'map' }, stage,
    h('div', { class: 'mapbar' }, h('div', { class: 'mapinfo' }, h('b', {}, title || 'The Desert'), h('span', {}, `Freed: ${freed} / 27`), travel),
      h('button', { class: 'go', onclick: () => { ov.remove(); onRide && onRide(); } }, 'Ride!'), onClose ? h('button', { class: 'x', onclick: () => { ov.remove(); onClose(); } }, '✕') : null));
  const fit = () => { const s = Math.min(innerWidth / W, (innerHeight - 70) / H); stage.style.width = W * s + 'px'; stage.style.height = H * s + 'px'; };
  fit(); addEventListener('resize', fit); document.body.append(ov); return ov;
}
