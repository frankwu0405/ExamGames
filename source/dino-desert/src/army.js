// The King's army and the fighters, as dinos: one maker per kind (from the Dec 25 desert, kept for the layers).
// Every maker builds the dino and its gear; the caller adds it to the world. ARMY.scene must be set to the world first
// (a few makers stick extra parts to the bones through it).
import * as THREE from 'three';
import { makeDino, setMood, addArmour, addScar, addPaint, addSpikes, addCrown, addSail, addSaddle, addBandana } from './engine/dino.js';
export const ARMY = { scene: null };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const EYE = { raider: { f: .5, u: .78, r: .15, iris: 0xff3a1e, glow: true, slit: true, lid: 0x3a1c12, brow: 0x2a120a, fwd: .25, white: 0xf0d8a8, sink: .55, flat: .55 } };
export function boneMask(d) { const hb = d.blob.Head; if (!hb) return; const m = new THREE.MeshStandardMaterial({ color: 0xf0e4c8, roughness: .7, flatShading: true }); const g = new THREE.Group();
  const sk = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), m); sk.scale.set(hb.s.x * .55, hb.s.y * .32, hb.s.z * .38); g.add(sk);
  [-1, 1].forEach(s => { const hn = new THREE.Mesh(new THREE.ConeGeometry(hb.s.x * .12, hb.s.y * .7, 5), m); hn.position.set(s * hb.s.x * .32, hb.s.y * .3, -hb.s.z * .1); hn.rotation.set(-.5, 0, -s * .5); g.add(hn);
    const hole = new THREE.Mesh(new THREE.SphereGeometry(hb.s.x * .11, 6, 5), new THREE.MeshStandardMaterial({ color: 0x1a0e08 })); hole.position.set(s * hb.s.x * .22, -hb.s.y * .02, hb.s.z * .28); g.add(hole); });
  g.position.set(0, hb.mx.y - hb.s.y * .1, hb.c.z + hb.s.z * .08); d.attach(g, 'head'); }
export function makeScar() { const f = makeDino('trex', { len: 8.6, tint: 0xd27a52, eyes: EYE.raider }); f.slit = true; f.plates = addArmour(f, [.66, .55, .44]); addPaint(f, 0xe8dcc8); addScar(f, 1); setMood(f, 'calm');
  f.armScale = ['FrontUpLegL', 'FrontUpLegR'].map(n => f.root.getObjectByName(n)); f.armK = 1.5; f.name = 'Scar'; f.title = "The King's raider"; return f; }
export function makeRaptor(i) { const r = makeDino('raptor', { len: 4.4, colors: { Brown: [0xc9a066, 0xb8874e, 0xd4b07a][i % 3], LightBrown: 0xf0dcb0, Black: 0x3a2412 }, eyes: { f: .42, u: .72, r: .2, iris: 0xffd21e, slit: true, lid: 0x8a6a3a, brow: 0x3a2412, fwd: .4, sink: .35 } });
  r.slit = true; boneMask(r); addPaint(r, 0x8e2418, [.4, .58]); setMood(r, 'fierce'); return r; }
let babyN = 0;
// f/u on the Triceratops head: the back of the face, beside the horns. At f .8 the snout is too narrow and both eyes met in one ball (Frank, 26 Dec)
export const TRIKE_EYES = { f: .28, u: .6, r: .15, iris: 0x4a2a12, lid: 0x9a7a4a, brow: 0x6a4a2a, fwd: .45, sink: .3 };
export function helmet(d, color = 0x3d3a3a) { const hb = d.blob.Head; const m = new THREE.MeshStandardMaterial({ color, roughness: .5, metalness: .5, flatShading: true }), bm = new THREE.MeshStandardMaterial({ color: 0xf0e4c8, roughness: .7, flatShading: true }); const g = new THREE.Group();
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), m); cap.scale.set(hb.s.x * .52, hb.s.y * .28, hb.s.z * .3); g.add(cap);
  [-1, 1].forEach(s => { const hn = new THREE.Mesh(new THREE.ConeGeometry(hb.s.x * .1, hb.s.y * .9, 6), bm); hn.position.set(s * hb.s.x * .38, hb.s.y * .3, 0); hn.rotation.set(-.3, 0, -s * .7); g.add(hn); });
  g.position.set(0, hb.mx.y - hb.s.y * .14, hb.c.z - hb.s.z * .05); d.attach(g, 'head'); d.helmet = g; }
export function makeGrit() { const f = makeDino('trex', { len: 8.2, tint: 0xd8e6f4, eyes: EYE.raider }); f.slit = true; f.plates = addArmour(f, [.62, .5]); helmet(f); addScar(f, -1); setMood(f, 'calm');
  f.armScale = ['FrontUpLegL', 'FrontUpLegR'].map(n => f.root.getObjectByName(n)); f.armK = 1.4; f.name = 'Grit'; f.title = 'Watchtower guard'; return f; }
export function makeHorn() { const f = makeDino('para', { len: 5.4, colors: { Green: 0x6a4a3a, LightYellow: 0xc8a070, LightGreen: 0x8e2418, Red: 0x2a1a10 }, eyes: { ...EYE.raider, f: .55, u: .6, r: .17, glow: false, iris: 0xffc21e } });
  addPaint(f, 0xe8dcc8, [.42, .6]); const b = f.blob.Body || f.blob.Torso; if (b) { const g = new THREE.Group(); const dr = new THREE.Mesh(new THREE.CylinderGeometry(b.s.x * .32, b.s.x * .32, b.s.x * .38, 12), new THREE.MeshStandardMaterial({ color: 0x8a5a32, flatShading: true }));
    const top = new THREE.Mesh(new THREE.CircleGeometry(b.s.x * .32, 12), new THREE.MeshStandardMaterial({ color: 0xc0281e })); top.rotation.x = -Math.PI / 2; top.position.y = b.s.x * .2; dr.add(top); g.add(dr); g.position.set(0, b.mx.y + b.s.x * .12, b.c.z); f.attach(g, 'body'); }
  f.name = 'Horn-caller'; return f; }
export function makeRattlejaw() { const r = makeDino('raptor', { len: 13, colors: { Brown: 0x7a4a2e, LightBrown: 0xd8c090, Black: 0x1a0e08 }, eyes: { ...EYE.raider, f: .42, u: .72, r: .17 } }); r.slit = true; boneMask(r); r.mask = r.gear[r.gear.length - 1];
  addPaint(r, 0x8e2418, [.35, .62]); addScar(r, 1); r.plates = addArmour(r, [.55]);
  ['Tail4', 'Tail5'].forEach(n => { const bn = r.root.getObjectByName(n); if (!bn) return; const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.16, 6, 5), new THREE.MeshStandardMaterial({ color: 0xf0e4c8, flatShading: true })); b.position.set((i - 1) * .3, .2, 0); g.add(b); }
    g.position.copy(bn.getWorldPosition(V())); ARMY.scene.add(g); g.updateMatrixWorld(true); bn.attach(g); });
  r.name = 'Rattlejaw'; r.title = 'Pack Lord of the Badlands'; setMood(r, 'proud'); return r; }
export function makeBrick() { const b = makeDino('trike', { len: 6.4, colors: { Purple: 0xc0622e, Brown: 0xf3e6c8, LightBrown: 0x2a1a10 }, eyes: { ...TRIKE_EYES, iris: 0x3a2a12, lid: 0x8a4a22, brow: 0x5a2a12 } });
  addPaint(b, 0xf0e4c8, [.45, .62]); addScar(b, 1); b.name = 'Brick'; return b; }
export function makeBaby(kind) { const b = kind === 'para' ? makeDino('para', { len: 3.3, colors: { Green: 0x6aa84f, LightYellow: 0xf3e4a0, LightGreen: 0xe8843a, Red: 0x3a2a1a }, eyes: { f: .55, u: .6, r: .2, iris: 0x5a3a1e, lid: 0x4f8a3a, brow: 0x3f6a2a, fwd: .4, sink: .3 } })
    : makeDino('trike', { len: 2.7, colors: { Purple: [0xd08a4a, 0xb86b8a][babyN++ % 2], Brown: 0xf3e6c8, LightBrown: 0x3a2a1a }, eyes: { ...TRIKE_EYES, lid: 0x9a6a3a } });
  setMood(b, 'scared'); return b; }
export function addWings(d, color = 0x5a6a8a, span = 1) { const b = d.blob.Shoulders || d.blob.Body; if (!b) return; const L = d.len * .55 * span, m = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: .8, flatShading: true });
  d.wings = [-1, 1].map(sd => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(L, L * .25); sh.lineTo(L * .82, -L * .1); sh.lineTo(L * .55, -L * .28); sh.lineTo(L * .25, -L * .3); sh.lineTo(0, -L * .35); sh.closePath();
    const w = new THREE.Mesh(new THREE.ShapeGeometry(sh), m); w.rotation.x = -Math.PI / 2; const piv = new THREE.Group(); piv.add(w); piv.scale.x = sd; piv.position.set(sd * b.s.x * .35, b.mx.y - b.s.y * .2, b.c.z); d.attach(piv, 'shoulders'); return piv; }); }
export function flap(T, live) { live.forEach(d => { if (!d.wings || !d.root.visible) return; const k = d.fly ? 1 : .35; d.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (.15 + Math.sin(T * (d.len > 8 ? 5 : 9) + (d.seed || 0)) * .55 * k); }); }); }
// ---------- the King's army
export function makeIronhide(len = 7) { const f = makeDino('trike', { len, colors: { Purple: 0x6a6a72, Brown: 0xd8d0c0, LightBrown: 0x1a1a1a }, eyes: { ...TRIKE_EYES, ...EYE.raider, f: .28, u: .6, r: .14 } }); f.slit = true; helmet(f, 0x3a3a40); f.plates = addArmour(f, [.62, .5, .38]);
  setMood(f, 'calm'); f.name = 'Ironhide brute'; f.title = 'Armoured guard'; f.type = 'armour'; return f; }
export function chainTail(f, color = 0x3a3a40) { ['Tail5', 'Tail4'].forEach((n, i) => { const bn = f.root.getObjectByName(n); if (!bn || i) return; const ball = new THREE.Mesh(new THREE.DodecahedronGeometry(f.len * .07, 0), new THREE.MeshStandardMaterial({ color, metalness: .7, roughness: .4, flatShading: true }));
  ball.position.copy(bn.getWorldPosition(V())); ARMY.scene.add(ball); ball.updateMatrixWorld(true); bn.attach(ball); }); }
export function makeChainTail() { const f = makeDino('stego', { len: 8, colors: { DarkBrown: 0x5a5048, LightBrown: 0xb8a890, Brown: 0x3a3a3e }, eyes: { ...EYE.raider, f: .7, u: .6, r: .18, glow: false, iris: 0xffc21e } }); f.slit = true; chainTail(f); f.plates = addArmour(f, [.6]);
  setMood(f, 'calm'); f.name = 'Chain-tail'; f.title = 'Swings an iron ball'; f.type = 'armour'; return f; }
export function makeIronBoss() { const f = makeIronhide(12.5); f.name = 'Ironhide'; f.title = 'Boss of the Iron Quarry'; chainTail(f); addScar(f, 1); setMood(f, 'proud'); return f; }
export function makeArmourRaptor(i) { const r = makeRaptor(i); helmet(r, 0x3a3a40); r.type = 'armour'; return r; }
export function makeSkyclaw(i) { const r = makeDino('raptor', { len: 4.4, colors: { Brown: [0x4a6a8a, 0x5a5a7a, 0x3a5a6a][i % 3], LightBrown: 0xd8e0e8, Black: 0x1a1a2a }, eyes: { f: .42, u: .72, r: .2, iris: 0xffd21e, slit: true, lid: 0x3a4a5a, brow: 0x1a2a3a, fwd: .4, sink: .35 } });
  r.slit = true; addWings(r, 0x6a5a8a, 1.2); r.fly = true; r.seed = i * 1.7; setMood(r, 'fierce'); r.type = 'sky'; return r; }
export function makeShriek() { const r = makeDino('raptor', { len: 11.5, colors: { Brown: 0x5a3a6a, LightBrown: 0xe0c8e8, Black: 0x1a0e1a }, eyes: { ...EYE.raider, f: .42, u: .72, r: .17, iris: 0xff5ac8 } }); r.slit = true; addWings(r, 0x7a4a8a, 1.4);
  const hb = r.blob.Head; if (hb) { const c = new THREE.Mesh(new THREE.ConeGeometry(hb.s.x * .25, hb.s.y * 1.6, 5), new THREE.MeshStandardMaterial({ color: 0xe2b23c, metalness: .5, flatShading: true })); c.position.set(0, hb.mx.y + hb.s.y * .5, hb.c.z - hb.s.z * .2); c.rotation.x = -.6; r.attach(c, 'head'); }
  r.name = 'Queen Shriek'; r.title = 'Queen of the Sky Spires'; r.type = 'sky'; setMood(r, 'proud'); return r; }
export function makeDuneRaider() { const f = makeDino('trex', { len: 8.4, tint: 0xe8c890, eyes: EYE.raider }); f.slit = true; f.plates = addArmour(f, [.6]); addPaint(f, 0x8e2418); setMood(f, 'calm'); f.armScale = ['FrontUpLegL', 'FrontUpLegR'].map(n => f.root.getObjectByName(n)); f.armK = 1.5;
  f.name = 'Dune raider'; f.title = 'Rides the sandstorm'; return f; }
export function towerOn(f, s = 1) { const b = f.blob.Body || f.blob.Torso; if (!b) return; const g = new THREE.Group(); const w = new THREE.MeshStandardMaterial({ color: 0x6b4426, flatShading: true });
  const box = new THREE.Mesh(new THREE.BoxGeometry(b.s.x * .9 * s, b.s.x * .8 * s, b.s.z * .35 * s), w); g.add(box); const roof = new THREE.Mesh(new THREE.ConeGeometry(b.s.x * .7 * s, b.s.x * .5 * s, 4), new THREE.MeshStandardMaterial({ color: 0x8e2418, flatShading: true })); roof.position.y = b.s.x * .65 * s; roof.rotation.y = Math.PI / 4; g.add(roof);
  g.position.set(0, b.mx.y + b.s.x * .35 * s, b.c.z); f.attach(g, 'body'); }
export function makeLongneck() { const f = makeDino('apato', { len: 13, colors: { Brown: 0x7a6a5a, Material: 0xc8b8a0 }, eyes: { ...EYE.raider, f: .62, u: .62, r: .2, glow: false, iris: 0xffc21e } }); towerOn(f); setMood(f, 'calm'); f.name = 'War Long-neck'; f.title = 'Carries a war tower'; f.type = 'giant'; return f; }
export function makeGuard(len = 9) { const f = makeDino('trex', { len, tint: 0x45454e, eyes: { ...EYE.raider, iris: 0xffb020 } }); f.slit = true; f.plates = addArmour(f, [.66, .55, .44], 0x1a1a1e, 0xe2b23c); setMood(f, 'calm'); f.armScale = ['FrontUpLegL', 'FrontUpLegR'].map(n => f.root.getObjectByName(n)); f.armK = 1.5;
  f.name = "King's Guard"; f.title = 'Black armour, gold trim'; f.type = 'armour'; return f; }
export function makeGuardRaptor(i) { const r = makeDino('raptor', { len: 4.6, colors: { Brown: 0x2a2a30, LightBrown: 0x8a8a90, Black: 0xe2b23c }, eyes: { f: .42, u: .72, r: .2, iris: 0xffb020, slit: true, glow: true, lid: 0x1a1a1e, brow: 0x0a0a0a, fwd: .4, sink: .35 } }); r.slit = true; helmet(r, 0x1a1a1e); setMood(r, 'fierce'); r.type = 'pack'; return r; }
export function makeGrumble() { const f = makeDino('apato', { len: 20, colors: { Brown: 0x6a6a7a, Material: 0xb8b8c8 }, eyes: { ...EYE.raider, f: .62, u: .62, r: .2, iris: 0x8affff, glow: true } }); towerOn(f, 1.2);
  const nb = f.blob.Neck; if (nb) { const col = new THREE.Mesh(new THREE.TorusGeometry(nb.s.x * .62, nb.s.x * .14, 6, 16), new THREE.MeshStandardMaterial({ color: 0x8affff, emissive: 0x2affff, emissiveIntensity: 1.4 })); col.position.copy(nb.c); col.rotation.x = Math.PI / 2 - .6; f.attach(col, 'neck'); f.collar = col; }
  f.name = 'Grumble the Tower'; f.title = 'The King\'s giant'; f.type = 'giant'; setMood(f, 'angry'); return f; }
export function makeKingFighter() { const k = makeDino('trex', { len: 15, tint: 0x6f5a52, eyes: { ...EYE.raider, r: .13, iris: 0xffb020, lid: 0x1d1410, brow: 0x120c08, white: 0xffe9b0 } });
  k.slit = true; addSail(k, 0x8e2418); addCrown(k); k.plates = addArmour(k, [.66, .57], 0x2a2424, 0xe2b23c); addScar(k, -1); setMood(k, 'proud'); k.armScale = ['FrontUpLegL', 'FrontUpLegR'].map(n => k.root.getObjectByName(n)); k.armK = 1.6; k.name = 'The Desert King'; k.title = 'King of the desert'; return k; }
export function makeGrandpa() { const g = makeDino('apato', { len: 16, colors: { Brown: 0x8a8ab8, Material: 0xd8d8f0 }, eyes: { f: .62, u: .62, r: .2, iris: 0x4a3a2a, lid: 0x6a6a90, brow: 0x5a5a80, fwd: .4, sink: .3 } }); g.name = 'Grandpa Bronto'; return g; }
// ---------- the new fighters
export function makeSpike() { const d = makeDino('stego', { len: 7, colors: { DarkBrown: 0x2f8f8a, LightBrown: 0xd8efe0, Brown: 0xe2b23c }, eyes: { f: .7, u: .6, r: .22, iris: 0x3a2a12, lid: 0x2a6a66, brow: 0x1f4f4c, fwd: .4, sink: .3 } }); addPaint(d, 0xf0e4c8, [.5, .6]); d.name = 'Spike'; d.beats = 'sky'; return d; }
export function makeBo() { const d = makeDino('apato', { len: 12, colors: { Brown: 0x6f8fb8, Material: 0xd8e4f0 }, eyes: { f: .62, u: .62, r: .22, iris: 0x3a2a12, lid: 0x4f6f90, brow: 0x3f5f80, fwd: .4, sink: .3 } }); addScar(d, 1, .2, .5); d.name = 'Bo'; d.beats = 'giant'; return d; }

