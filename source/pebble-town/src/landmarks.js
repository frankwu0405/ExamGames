// ISLAND LANDMARKS (Dec 26, Frank's sketch): one still monument in the middle of each island, with a little ambient movement.
//   Word Island: a tower of letter blocks A B C with a star on top (the star turns and twinkles)
//   Grammar Isle: a giant open book on a stone base (loose pages flutter, the ribbon sways)
//   Number Isle: a stepped pyramid of number blocks 1-6 with a gold top (the numbers light up 1 to 6 in turn)
//   Nature Isle: a big magnifying glass on a rock with a leaf in the lens (the leaf sways, two butterflies circle)
// Each one builds in 3 stages from that island's quick-fire drill stars (drills.js), and tapping it opens the island's town hall drills.
//   0 = a bare stone slab, 1 = the base, 2 = the main shape, 3 = the top and its movement.
// ?landmarks=0..3 in the address previews a stage on every island without touching the save.
import { S, pip, sfx } from './core.js';
import { T, ISLES } from './town3d.js';

export const PREVIEW = (() => { try { const v = new URLSearchParams(location.search).get('landmarks'); return v == null ? null : Math.max(0, Math.min(3, parseInt(v, 10) || 0)); } catch (e) { return null; } })();
export const AT = { word: [12, 4], grammar: [0, 0], nature: [-8, 1], number: [-6, -5] };   // island-local spots (Nature and Number: the pond in their square)
const NAMES = { word: 'Letter Tower', grammar: 'Great Book', nature: 'Big Magnifier', number: 'Number Pyramid' };
let statsOf = () => ({ got: 0, max: 0 }), openHall = null;
export const setStats = f => { statsOf = f; }, setOpen = f => { openHall = f; };
// steps: any star = 1, half the stars = 2, most of the stars (85%) = 3
export function stageOf(key) {
  if (PREVIEW != null) return PREVIEW;
  const D = statsOf(key); if (!D || !D.max) return 0; const f = D.got / D.max;
  return f >= 0.85 ? 3 : f >= 0.5 ? 2 : f > 0 ? 1 : 0;
}
const INK = 0x2E2A4F, STONE = 0xB9B2A4, GOLD = 0xFFD95A, V = (x, y, z) => new T.THREE.Vector3(x, y, z);
const L = {};   // per island: { g, parts: [g0, g1, g2, g3], shown, tick }
const tile = (ch, size, bg = '#FFF4D6', fg = '#2E2A4F') => new T.THREE.Mesh(new T.THREE.PlaneGeometry(size, size), new T.THREE.MeshBasicMaterial({ map: T.signTexture(ch, { w: 128, h: 128, bg, fg, font: 'bold 96px Chewy, "Comic Sans MS", sans-serif' }) }));
function faces(parent, ch, size, half, y, opts) { for (let k = 0; k < 4; k++) { const m = tile(ch, size, opts && opts.bg, opts && opts.fg), a = k * Math.PI / 2; m.position.set(Math.sin(a) * (half + 0.01), y, Math.cos(a) * (half + 0.01)); m.rotation.y = a; parent.add(m); if (opts && opts.list) opts.list.push(m); } }
function starGeo(r1, r2, depth) { const s = new T.THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath(); const g = new T.THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2); return g; }

// ---------------------------------------------------------------- the four monuments (Dec 26 v2: three to four times the height of a house, on a plaza)
// P[0] shows only before stage 1; P.plaza always shows; P[1..3] are the stages.
const FLOAT = (m, op) => { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = op; m.material.depthWrite = false; return m; };
const MAKE = {
  word(P) {
    { const b = T.builder(P.plaza); b.cyl(3.1, 3.2, 0.12, 0xE8DCC4, 0, 0.06, 0, { seg: 20, line: 0.02 }); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.39; b.cyl(0.16, 0.2, 0.5, STONE, Math.cos(a) * 2.95, 0.25, Math.sin(a) * 2.95, { seg: 6, line: 0.02 }); } }
    { const b = T.builder(P[1]); b.box(3.4, 0.5, 3.4, STONE, 0, 0.25, 0); b.box(2.9, 0.5, 2.9, 0xCFC7B8, 0, 0.75, 0); const s = T.isleSign('WORD ISLAND', 2.6, 0.45); s.position.set(0, 0.26, 1.71); P[1].add(s); }
    { const b = T.builder(P[2]); let y = 1.0; [['A', 2.4, 0xEF5B4C, 0], ['B', 2.0, 0x4FB3D9, 0.3], ['C', 1.7, 0xFFC94A, -0.2]].forEach(([ch, sz, c, ry]) => {
        b.box(sz, sz, sz, c, 0, y + sz / 2, 0, { ry }); const fg = new T.THREE.Group(); fg.position.y = y + sz / 2; fg.rotation.y = ry; P[2].add(fg); faces(fg, ch, sz * 0.7, sz / 2, 0); y += sz; }); }
    const orbit = new T.THREE.Group(), star = new T.THREE.Mesh(starGeo(1.05, 0.45, 0.3), new T.THREE.MeshToonMaterial({ color: GOLD, emissive: 0x5a4100 }));
    { const b = T.builder(P[3]); b.cyl(0.13, 0.2, 2.2, 0xE0B530, 0, 8.2, 0, { seg: 8 }); star.position.y = 10.3; T.outline(star, 0.04); P[3].add(star);
      P[3].add(orbit); ['a', 'b', 'c'].forEach((ch, i) => { const cube = new T.THREE.Group(), a = i * Math.PI * 2 / 3; cube.position.set(Math.cos(a) * 2.6, 4.2 + i * 1.1, Math.sin(a) * 2.6); orbit.add(cube); T.builder(cube).box(0.7, 0.7, 0.7, [0xF49AA4, 0x7FD08F, 0xB79CEB][i], 0, 0, 0, { line: 0.02 }); faces(cube, ch, 0.5, 0.35, 0); }); }
    return t => { star.rotation.y = t * 0.9; star.scale.setScalar(1 + Math.max(0, Math.sin(t * 2.3)) * 0.12); star.material.emissive.setHex(Math.sin(t * 2.3) > 0.85 ? 0xA07a10 : 0x5a4100);
      orbit.rotation.y = t * 0.25; orbit.children.forEach((c, i) => { c.position.y = 4.2 + i * 1.1 + Math.sin(t * 1.2 + i * 2) * 0.25; c.rotation.y = t * 0.8; });
      if (Math.random() < 0.006) { const w = star.getWorldPosition(V(0, 0, 0)); T.sparkles(w.x, w.y, w.z, 6); } };
  },
  grammar(P) {
    { const b = T.builder(P[0]); b.box(0.14, 2.2, 0.14, 0x8A5A3B, -0.75, 1.1, 0, { line: 0.02 }); b.box(0.14, 2.2, 0.14, 0x8A5A3B, 0.75, 1.1, 0, { line: 0.02 });   // the old street sign, until the book starts
      const sg = T.isleSign('GRAMMAR STREET', 2.6, 0.55); sg.position.set(0, 1.95, 0.05); P[0].add(sg); const sg2 = T.isleSign('GRAMMAR STREET', 2.6, 0.55); sg2.position.set(0, 1.95, -0.05); sg2.rotation.y = Math.PI; P[0].add(sg2); }
    T.builder(P.plaza).cyl(3.3, 3.4, 0.1, 0xD9CFBF, 0, 0.07, 0, { seg: 24, line: 0.02 });
    { const b = T.builder(P[1]); b.box(4.6, 0.6, 2.5, STONE, 0, 0.3, 0); b.box(4.0, 0.6, 2.1, 0xCFC7B8, 0, 0.9, 0); b.box(2.6, 2.2, 1.4, STONE, 0, 2.3, 0); b.box(2.9, 0.25, 1.6, 0xCFC7B8, 0, 3.5, 0);
      const s = T.isleSign('GRAMMAR STREET', 3.2, 0.5); s.position.set(0, 0.32, 1.26); P[1].add(s); const s2 = T.isleSign('GRAMMAR STREET', 3.2, 0.5); s2.position.set(0, 0.32, -1.26); s2.rotation.y = Math.PI; P[1].add(s2); }
    const BY = 3.62, BH = 5.6, BW = 2.5, OPEN = 0.38;
    { const b = T.builder(P[2]);
      [-1, 1].forEach(sd => { const half = new T.THREE.Group(); half.position.set(0, BY, 0); half.rotation.y = -sd * OPEN; P[2].add(half); const hb = T.builder(half);
        hb.box(BW + 0.14, BH + 0.16, 0.16, 0xB8392E, sd * (BW / 2 + 0.03), BH / 2, -0.12);
        hb.box(BW - 0.1, BH - 0.1, 0.3, 0xFFF8E7, sd * BW / 2, BH / 2, 0.08, { line: 0.02 });
        for (let r = 0; r < 7; r++) hb.box(BW * 0.66, 0.07, 0.02, 0x9A9488, sd * BW / 2, BH * 0.62 - r * 0.5, 0.24, { line: 0, shadow: false });
        hb.box(0.18, BH + 0.2, 0.2, 0xE0B530, sd * (BW + 0.08), BH / 2, -0.12, { line: 0.02 }); });   // gold edge
      b.box(0.3, BH + 0.2, 0.3, 0x8E2A22, 0, BY + BH / 2, -0.22); }
    const pages = [], ribbon = new T.THREE.Group(), fly = [];
    { [-1, 1].forEach(sd => { const half = new T.THREE.Group(); half.position.set(0, BY, 0); half.rotation.y = -sd * OPEN; P[3].add(half); const hb = T.builder(half);
        for (let r = 0; r < 3; r++) hb.box(BW * 0.66, 0.13, 0.03, 0xE0B530, sd * BW / 2, BH * 0.88 - r * 0.5, 0.25, { line: 0, shadow: false }); });
      for (let k = 0; k < 2; k++) { const pv = new T.THREE.Group(); pv.position.set(0, BY + 0.25, 0.05); P[3].add(pv); T.builder(pv).box(BW - 0.35, BH - 0.5, 0.03, 0xFFFDF4, (BW - 0.35) / 2, (BH - 0.5) / 2, 0, { line: 0.015 }); pages.push(pv); }
      ribbon.position.set(0, BY + 0.4, 0.22); P[3].add(ribbon); T.builder(ribbon).box(0.22, 2.0, 0.03, 0x4C8BEF, 0, -0.9, 0, { line: 0.01 });
      for (let k = 0; k < 3; k++) { const m = FLOAT(new T.THREE.Mesh(new T.THREE.PlaneGeometry(0.7, 0.9), new T.THREE.MeshBasicMaterial({ color: 0xFFFDF4, side: T.THREE.DoubleSide })), 0.9); P[3].add(m); fly.push(m); } }
    return t => { pages.forEach((pv, k) => { pv.rotation.y = (k ? Math.PI - 0.5 : 0.5) + Math.sin(t * 1.3 + k * 1.7) * 0.2; }); ribbon.rotation.z = Math.sin(t * 1.6) * 0.12;
      fly.forEach((m, k) => { const u = (t * 0.12 + k / 3) % 1, a = u * Math.PI * 2 + k; m.position.set(Math.cos(a) * (0.6 + u * 1.6), BY + BH - 0.3 + u * 3.2, Math.sin(a) * (0.6 + u * 1.6)); m.rotation.set(Math.sin(t + k) * 0.6, a, Math.cos(t * 1.3 + k) * 0.5); m.material.opacity = 0.9 * Math.sin(u * Math.PI); }); };
  },
  number(P) {
    { const b = T.builder(P[1]); b.box(4.4, 0.5, 4.4, STONE, 0, 0.25, 0); }
    const lit = [[], [], [], [], [], []], syms = new T.THREE.Group();
    { const b = T.builder(P[2]); const tiers = [[3.8, 0.5, [1, 2, 3]], [2.7, 2.1, [4, 5]], [1.6, 3.7, [6]]];
      tiers.forEach(([w, y, nums]) => { b.box(w, 1.6, w, 0xD8CFC0, 0, y + 0.8, 0); b.box(w + 0.12, 0.12, w + 0.12, 0xB9AE98, 0, y + 1.6, 0, { line: 0.01 });
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; nums.forEach((n, j) => { const off = (j - (nums.length - 1) / 2) * 1.2; const m = tile(String(n), 0.95); m.material = m.material.clone();
          m.position.set(Math.sin(a) * (w / 2 + 0.01) + Math.cos(a) * off, y + 0.8, Math.cos(a) * (w / 2 + 0.01) - Math.sin(a) * off); m.rotation.y = a; P[2].add(m); lit[n - 1].push(m); }); } }); }
    { const b = T.builder(P[3]); b.cone(0.8, 3.2, GOLD, 0, 5.3 + 1.6, 0, { seg: 4, ry: Math.PI / 4 }); b.ball(0.28, 0xFFF4D6, 0, 8.7, 0, { line: 0.01 });
      P[3].add(syms); ['+', '−', '×', '÷'].forEach((ch, i) => { const m = tile(ch, 0.8, '#FFD95A'); m.material.side = T.THREE.DoubleSide; const a = i * Math.PI / 2; m.position.set(Math.cos(a) * 2.7, 6.2, Math.sin(a) * 2.7); m.rotation.y = Math.PI / 2 - a; syms.add(m); }); }
    return t => { const on = Math.floor(t * 1.6) % 8; lit.forEach((ms, i) => ms.forEach(m => m.material.color.setHex(i === on ? 0xFFD24A : 0xFFFFFF)));
      syms.rotation.y = t * 0.3; syms.children.forEach((m, i) => { m.position.y = 6.2 + Math.sin(t * 1.4 + i * 1.6) * 0.3; }); };
  },
  nature(P) {
    { const b = T.builder(P[1]); b.cyl(1.9, 2.3, 1.2, 0x8C8577, 0, 0.6, 0, { seg: 7 }); b.cyl(1.1, 1.5, 0.75, 0x9A9384, 0.2, 1.55, 0.1, { seg: 6, line: 0.02 });
      [[1.4, 0.6], [-1.2, 1.1], [0.3, -1.6], [-1.5, -0.8]].forEach(([x, z]) => b.cyl(0.45, 0.55, 0.12, 0x5DBA6B, x, 1.22, z, { seg: 7, line: 0.01 })); }
    const LY = 7.2;
    { const b = T.builder(P[2]); b.cyl(0.3, 0.36, 3.4, 0x8C6A48, 0, 1.9 + 1.7, 0, { seg: 8 }); b.box(0.8, 0.35, 0.8, 0x6B4F36, 0, 5.15, 0); b.torus(2.1, 0.3, INK, 0, LY, 0);
      b.torus(1.85, 0.1, 0xC9A227, 0, LY, 0.12, { line: 0 }); b.torus(1.85, 0.1, 0xC9A227, 0, LY, -0.12, { line: 0 });
      const lens = new T.THREE.Mesh(new T.THREE.CircleGeometry(1.85, 28), new T.THREE.MeshBasicMaterial({ color: 0xCFEAF2, transparent: true, opacity: 0.5, side: T.THREE.DoubleSide, depthWrite: false })); lens.position.set(0, LY, 0); P[2].add(lens); }
    const leaf = new T.THREE.Group(), flies = [];
    { leaf.position.set(0, LY, 0.05); P[3].add(leaf); const lb = T.builder(leaf); const m = lb.ball(1.0, 0x3FA34D, 0, 0, 0, { seg: 9, line: 0.03 }); m.scale.set(1, 0.48, 0.12); m.rotation.z = 0.7;
      lb.box(1.7, 0.07, 0.08, 0x2E7D32, 0, 0, 0.07, { rz: 0.7, line: 0 }); lb.box(0.08, 0.7, 0.08, 0x2E7D32, -0.85, -0.85, 0, { rz: 0.7, line: 0 });
      const fb = T.builder(P[3]); [[1.3, 0.9, 0xFF9AD5], [-1.0, -1.3, 0xFFC94A], [-1.6, 0.4, 0xFFFFFF]].forEach(([x, z, c]) => { fb.cyl(0.04, 0.04, 0.5, 0x2E7D32, x, 1.5, z, { seg: 5, line: 0 }); fb.ball(0.18, c, x, 1.8, z, { seg: 7, line: 0.01 }); });
      [0xFF9AD5, 0xFFC94A].forEach(c => { const f = new T.THREE.Group(); P[3].add(f); const wings = [-1, 1].map(sd => { const w = new T.THREE.Mesh(new T.THREE.CircleGeometry(0.28, 8), new T.THREE.MeshBasicMaterial({ color: c, side: T.THREE.DoubleSide })); const pv = new T.THREE.Group(); pv.add(w); w.position.x = sd * 0.26; f.add(pv); return [pv, sd]; }); flies.push({ f, wings }); }); }
    return t => { leaf.rotation.z = Math.sin(t * 1.4) * 0.15;
      flies.forEach((o, i) => { const a = t * 0.7 + i * Math.PI; o.f.position.set(Math.cos(a) * 3.0, LY - 0.5 + Math.sin(t * 2 + i) * 0.6, Math.sin(a) * 3.0); o.f.rotation.y = -a; o.wings.forEach(([pv, sd]) => { pv.rotation.y = sd * (0.3 + Math.abs(Math.sin(t * 14 + i)) * 1.0); }); }); };
  },
};
const SIZE = { word: [6.4, 11.4, 2.9], grammar: [5.2, 12.5, 2.7], number: [4.4, 9, 3.1], nature: [4.6, 9.6, 2.6] };   // tap box width, height; walk-round radius

// ---------------------------------------------------------------- build once, then show the stage she has reached
export function build() {
  for (const key of Object.keys(MAKE)) {
    if (L[key]) continue; const I = ISLES[key]; if (!I || !I.group) continue;
    const g = new T.THREE.Group(); g.position.set(AT[key][0], 0, AT[key][1]); I.group.add(g);
    const P = [0, 1, 2, 3].map(() => { const p = new T.THREE.Group(); g.add(p); return p; }); P.plaza = new T.THREE.Group(); g.add(P.plaza);
    let tick = null; try { tick = MAKE[key](P); } catch (e) { console.warn('landmark', key, e); }
    L[key] = { g, P, shown: -1, tick };
    const [w, hh, r] = SIZE[key]; T.walkObs.push({ key, x: AT[key][0], z: AT[key][1], r });
    T.isleTap(g, [w, hh, w], [0, hh / 2, 0], () => tapLandmark(key));
  }
  T.ticks.push(t => { for (const key in L) { const o = L[key]; if (o.tick && o.shown >= 3 && o.g.visible) { try { o.tick(t); } catch (e) { } } } });
  sync(false);
}
export function sync(animate = true) {
  for (const key in L) {
    const o = L[key], st = stageOf(key); if (st === o.shown) continue;
    o.P.forEach((p, i) => { const on = i === 0 ? st === 0 : i <= st; const grow = animate && on && !p.visible && i > 0; p.visible = on;
      if (grow) { p.scale.setScalar(0.01); const t0 = performance.now(); const step = () => { const k = Math.min(1, (performance.now() - t0) / 800); const e = k < 1 ? 1 + Math.sin(k * Math.PI) * 0.25 * (1 - k) : 1; p.scale.setScalar(Math.max(0.01, k * e)); if (k < 1) requestAnimationFrame(step); }; step();
        const w = o.g.getWorldPosition(V(0, 0, 0)); T.sparkles(w.x, w.y + 2, w.z, 24); } });
    o.shown = st;
  }
}
function tapLandmark(key) {
  if (openHall) { openHall(key); return; }
  const st = stageOf(key); sfx('tap');
  pip(st >= 3 ? `The ${NAMES[key]} is finished! Well done!` : `This is the ${NAMES[key]}. Do the quick drills on this island to build it: ${st} of 3 steps done.`, { hold: 3600 });
}
export const NAME_OF = NAMES;
