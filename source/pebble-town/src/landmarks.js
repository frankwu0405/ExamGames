// ISLAND LANDMARKS (Dec 26, Frank's sketch): one still monument in the middle of each island, with a little ambient movement.
//   Word Island: a tower of letter blocks A B C with a star on top (the star turns and twinkles)
//   Grammar Isle: a giant open book on a stone base (loose pages flutter, the ribbon sways)
//   Number Isle: a stepped pyramid of number blocks 1-6 with a gold top (the numbers light up 1 to 6 in turn)
//   Nature Isle: a big magnifying glass on a rock with a leaf in the lens (the leaf sways, two butterflies circle)
// Each one builds in 3 stages from that island's drill stars: S.drills[island] = { got, max } (filled in by the quick-fire drills).
//   0 = a bare stone slab, 1 = the base, 2 = the main shape, 3 = the top and its movement.
// ?landmarks=0..3 in the address previews a stage on every island without touching the save.
import { S, pip, sfx } from './core.js';
import { T, ISLES } from './town3d.js';

export const PREVIEW = (() => { try { const v = new URLSearchParams(location.search).get('landmarks'); return v == null ? null : Math.max(0, Math.min(3, parseInt(v, 10) || 0)); } catch (e) { return null; } })();
export const AT = { word: [11.5, 3.5], grammar: [0, 0], nature: [-8, 1], number: [-6, -5] };   // island-local spots (Nature and Number: the pond in their square)
const NAMES = { word: 'Letter Tower', grammar: 'Great Book', nature: 'Big Magnifier', number: 'Number Pyramid' };
export function stageOf(key) {
  if (PREVIEW != null) return PREVIEW;
  const D = (S.drills || {})[key]; if (!D || !D.max) return 0; const f = D.got / D.max;
  return f >= 1 ? 3 : f >= 0.5 ? 2 : f > 0 ? 1 : 0;
}
const INK = 0x2E2A4F, STONE = 0xB9B2A4, GOLD = 0xFFD95A, V = (x, y, z) => new T.THREE.Vector3(x, y, z);
const L = {};   // per island: { g, parts: [g0, g1, g2, g3], shown, tick }
const tile = (ch, size, bg = '#FFF4D6', fg = '#2E2A4F') => new T.THREE.Mesh(new T.THREE.PlaneGeometry(size, size), new T.THREE.MeshBasicMaterial({ map: T.signTexture(ch, { w: 128, h: 128, bg, fg, font: 'bold 96px Chewy, "Comic Sans MS", sans-serif' }) }));
function faces(parent, ch, size, half, y, opts) { for (let k = 0; k < 4; k++) { const m = tile(ch, size, opts && opts.bg, opts && opts.fg), a = k * Math.PI / 2; m.position.set(Math.sin(a) * (half + 0.01), y, Math.cos(a) * (half + 0.01)); m.rotation.y = a; parent.add(m); if (opts && opts.list) opts.list.push(m); } }
function starGeo(r1, r2, depth) { const s = new T.THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath(); const g = new T.THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2); return g; }
function slab(b) { b.cyl(1.7, 1.8, 0.16, 0xD9CFBF, 0, 0.08, 0, { seg: 10, line: 0.02 }); }   // stage 0: a bare round stone slab

// ---------------------------------------------------------------- the four monuments
const MAKE = {
  word(P) {
    slab(T.builder(P[0]));
    { const b = T.builder(P[1]); b.box(2.5, 0.6, 2.5, STONE, 0, 0.3, 0); const s = T.isleSign('WORD ISLAND', 2.1, 0.4); s.position.set(0, 0.3, 1.26); P[1].add(s); }
    { const b = T.builder(P[2]); let y = 0.6; [['A', 1.6, 0xEF5B4C], ['B', 1.34, 0x4FB3D9], ['C', 1.1, 0xFFC94A]].forEach(([ch, s, c], i) => {
        b.box(s, s, s, c, 0, y + s / 2, 0, { ry: i === 1 ? 0.3 : i === 2 ? -0.2 : 0 }); const fg = new T.THREE.Group(); fg.position.y = y + s / 2; fg.rotation.y = i === 1 ? 0.3 : i === 2 ? -0.2 : 0; P[2].add(fg); faces(fg, ch, s * 0.72, s / 2, 0); y += s; }); }
    { const star = new T.THREE.Mesh(starGeo(0.62, 0.27, 0.22), new T.THREE.MeshToonMaterial({ color: GOLD, emissive: 0x5a4100 })); star.position.y = 5.55; T.outline(star, 0.03); P[3].add(star);
      return t => { star.rotation.y = t * 0.9; const k = 1 + Math.max(0, Math.sin(t * 2.3)) * 0.12; star.scale.setScalar(k); star.material.emissive.setHex(Math.sin(t * 2.3) > 0.85 ? 0xA07a10 : 0x5a4100);
        if (P[3].visible && Math.random() < 0.006) { const w = star.getWorldPosition(V(0, 0, 0)); T.sparkles(w.x, w.y, w.z, 6); } }; }
  },
  grammar(P) {
    { const b = T.builder(P[0]); slab(b); b.box(0.14, 2.2, 0.14, 0x8A5A3B, -0.75, 1.1, 0, { line: 0.02 }); b.box(0.14, 2.2, 0.14, 0x8A5A3B, 0.75, 1.1, 0, { line: 0.02 });   // the old street sign
      const sg = T.isleSign('GRAMMAR STREET', 2.6, 0.55); sg.position.set(0, 1.95, 0.05); P[0].add(sg); const sg2 = T.isleSign('GRAMMAR STREET', 2.6, 0.55); sg2.position.set(0, 1.95, -0.05); sg2.rotation.y = Math.PI; P[0].add(sg2); }
    { const b = T.builder(P[1]); b.box(3.4, 0.9, 1.7, STONE, 0, 0.45, 0); b.box(3.0, 0.2, 1.4, 0xCFC7B8, 0, 1.0, 0, { line: 0.02 });
      const s = T.isleSign('GRAMMAR STREET', 2.6, 0.5); s.position.set(0, 0.48, 0.86); P[1].add(s); const s2 = T.isleSign('GRAMMAR STREET', 2.6, 0.5); s2.position.set(0, 0.48, -0.86); s2.rotation.y = Math.PI; P[1].add(s2); }
    const BY = 1.1, BH = 3.8, BW = 2.0;
    { const b = T.builder(P[2]);
      [-1, 1].forEach(sd => { const half = new T.THREE.Group(); half.position.set(0, BY, 0); half.rotation.y = -sd * 0.42; P[2].add(half); const hb = T.builder(half);
        hb.box(BW + 0.12, BH + 0.12, 0.12, 0xB8392E, sd * (BW / 2 + 0.02), BH / 2, -0.1);   // cover
        hb.box(BW - 0.08, BH - 0.08, 0.22, 0xFFF8E7, sd * BW / 2, BH / 2, 0.06, { line: 0.02 });   // pages
        for (let r = 0; r < 5; r++) hb.box(BW * 0.66, 0.05, 0.02, 0x9A9488, sd * BW / 2, BH * 0.62 - r * 0.42, 0.18, { line: 0, shadow: false }); });
      b.box(0.22, BH + 0.1, 0.24, 0x8E2A22, 0, BY + BH / 2, -0.18); }
    const pages = [], ribbon = new T.THREE.Group();
    { [-1, 1].forEach(sd => { const half = new T.THREE.Group(); half.position.set(0, BY, 0); half.rotation.y = -sd * 0.42; P[3].add(half); const hb = T.builder(half);
        for (let r = 0; r < 2; r++) hb.box(BW * 0.66, 0.09, 0.03, 0xE0B530, sd * BW / 2, BH * 0.86 - r * 0.42, 0.19, { line: 0, shadow: false }); });   // gold words
      for (let k = 0; k < 2; k++) { const pv = new T.THREE.Group(); pv.position.set(0, BY + 0.2, 0.02); P[3].add(pv); const pb = T.builder(pv); pb.box(BW - 0.3, BH - 0.4, 0.03, 0xFFFDF4, (BW - 0.3) / 2, (BH - 0.4) / 2, 0, { line: 0.015 }); pages.push(pv); }
      ribbon.position.set(0, BY + 0.3, 0.15); P[3].add(ribbon); T.builder(ribbon).box(0.16, 1.3, 0.03, 0x4C8BEF, 0, -0.55, 0, { line: 0.01 }); }
    return t => { pages.forEach((pv, k) => { pv.rotation.y = (k ? Math.PI - 0.55 : 0.55) + Math.sin(t * 1.3 + k * 1.7) * 0.18; }); ribbon.rotation.z = Math.sin(t * 1.6) * 0.12; };
  },
  number(P) {
    slab(T.builder(P[0]));
    { const b = T.builder(P[1]); b.box(3.3, 0.4, 3.3, STONE, 0, 0.2, 0); }
    const lit = [[], [], [], [], [], []];
    { const b = T.builder(P[2]); const tiers = [[3.0, 0.4, [1, 2, 3]], [2.0, 1.35, [4, 5]], [1.0, 2.3, [6]]];
      tiers.forEach(([w, y, nums]) => { b.box(w, 0.95, w, 0xD8CFC0, 0, y + 0.475, 0);
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; nums.forEach((n, j) => { const off = (j - (nums.length - 1) / 2) * 0.98; const m = tile(String(n), 0.72); m.material = m.material.clone();
          m.position.set(Math.sin(a) * (w / 2 + 0.01) + Math.cos(a) * off, y + 0.475, Math.cos(a) * (w / 2 + 0.01) - Math.sin(a) * off); m.rotation.y = a; P[2].add(m); lit[n - 1].push(m); }); } }); }
    { const b = T.builder(P[3]); b.cone(0.72, 1.0, GOLD, 0, 3.75, 0, { seg: 4, ry: Math.PI / 4 }); b.ball(0.12, 0xFFF4D6, 0, 4.3, 0, { line: 0.01 }); }
    return t => { if (!P[3].visible) { lit.forEach(ms => ms.forEach(m => m.material.color.setHex(0xFFFFFF))); return; } const on = Math.floor(t * 1.6) % 8;
      lit.forEach((ms, i) => ms.forEach(m => m.material.color.setHex(i === on ? 0xFFD24A : 0xFFFFFF))); };
  },
  nature(P) {
    slab(T.builder(P[0]));
    { const b = T.builder(P[1]); b.cyl(1.05, 1.3, 0.75, 0x8C8577, 0, 0.37, 0, { seg: 7 }); b.cyl(0.55, 0.75, 0.35, 0x9A9384, 0.15, 0.9, 0.05, { seg: 6, line: 0.02 }); }
    const LY = 3.55;
    { const b = T.builder(P[2]); b.cyl(0.17, 0.2, 1.75, 0x8C6A48, 0, 1.0 + 0.85, 0); b.torus(1.15, 0.17, INK, 0, LY, 0);
      b.torus(1.0, 0.06, 0xC9A227, 0, LY, 0.06, { line: 0 });
      const lens = new T.THREE.Mesh(new T.THREE.CircleGeometry(1.0, 24), new T.THREE.MeshBasicMaterial({ color: 0xCFEAF2, transparent: true, opacity: 0.55, side: T.THREE.DoubleSide, depthWrite: false })); lens.position.set(0, LY, 0); P[2].add(lens); }
    const leaf = new T.THREE.Group(), flies = [];
    { leaf.position.set(0, LY, 0.04); P[3].add(leaf); const lb = T.builder(leaf); const m = lb.ball(0.55, 0x3FA34D, 0, 0, 0, { seg: 8, line: 0.02 }); m.scale.set(1, 0.48, 0.12); m.rotation.z = 0.7;
      lb.box(0.9, 0.04, 0.05, 0x2E7D32, 0, 0, 0.05, { rz: 0.7, line: 0 }); lb.box(0.05, 0.4, 0.05, 0x2E7D32, -0.45, -0.45, 0, { rz: 0.7, line: 0 });
      [0xFF9AD5, 0xFFC94A].forEach(c => { const f = new T.THREE.Group(); P[3].add(f); const wings = [-1, 1].map(sd => { const w = new T.THREE.Mesh(new T.THREE.CircleGeometry(0.16, 8), new T.THREE.MeshBasicMaterial({ color: c, side: T.THREE.DoubleSide })); const pv = new T.THREE.Group(); pv.add(w); w.position.x = sd * 0.15; f.add(pv); return [pv, sd]; }); flies.push({ f, wings }); }); }
    return t => { leaf.rotation.z = Math.sin(t * 1.4) * 0.15;
      flies.forEach((o, i) => { const a = t * 0.8 + i * Math.PI; o.f.position.set(Math.cos(a) * 1.9, LY + 0.3 + Math.sin(t * 2 + i) * 0.35, Math.sin(a) * 1.9); o.f.rotation.y = -a; o.wings.forEach(([pv, sd]) => { pv.rotation.y = sd * (0.3 + Math.abs(Math.sin(t * 14 + i)) * 1.0); }); }); };
  },
};

// ---------------------------------------------------------------- build once, then show the stage she has reached
export function build() {
  for (const key of Object.keys(MAKE)) {
    if (L[key]) continue; const I = ISLES[key]; if (!I || !I.group) continue;
    const g = new T.THREE.Group(); g.position.set(AT[key][0], 0, AT[key][1]); I.group.add(g);
    const P = [0, 1, 2, 3].map(() => { const p = new T.THREE.Group(); g.add(p); return p; });
    let tick = null; try { tick = MAKE[key](P); } catch (e) { console.warn('landmark', key, e); }
    L[key] = { g, P, shown: -1, tick };
    if (key === 'word') T.walkObs.push({ key: 'word', x: AT.word[0], z: AT.word[1], r: 1.9 });
    if (key === 'grammar') T.walkObs.push({ key: 'grammar', x: 0, z: 0, r: 1.9 });
    T.isleTap(g, [3.4, 5.6, 3.4], [0, 2.8, 0], () => tapLandmark(key));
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
  const st = stageOf(key); sfx('tap');
  pip(st >= 3 ? `The ${NAMES[key]} is finished! Well done!` : `This is the ${NAMES[key]}. Do the quick drills on this island to build it: ${st} of 3 steps done.`, { hold: 3600 });
}
export const NAME_OF = NAMES;
