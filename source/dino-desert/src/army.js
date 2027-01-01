// The King's army and the fighters, as dinos: one maker per kind (from the Dec 25 desert, kept for the layers).
// Every maker builds the dino and its gear; the caller adds it to the world. ARMY.scene must be set to the world first
// (a few makers stick extra parts to the bones through it).
import * as THREE from 'three';
import { makeDino, setMood, addArmour, addScar, addPaint, addSpikes, addCrown, addSail, addSaddle, addBandana, inRest } from './engine/dino.js';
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
export function flap(T, live) { live.forEach(d => { if (!d.root.visible) return; if (!d.wings) return; const k = d.fly ? 1 : .35; d.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (.15 + Math.sin(T * (d.len > 8 ? 5 : 9) + (d.seed || 0)) * .55 * k); }); }); }
// the pterosaur's own moves: wing beat (outer wing lags the inner one), body bobs against the beat, lunges on an attack, drops when it faints
function flyPtero(d, T) { const p = d.ptero, k = p.k, run = n => d.acts[n] && d.acts[n].isRunning() && d.acts[n].getEffectiveWeight() > .3;
  const dead = run('death') || d.mood === 'dead' || d.frozen; p.fall += ((dead ? 1 : 0) - p.fall) * .06;
  const w = T * (d.len > 8 ? 3.6 : 5.5) + (d.seed || 0), s = Math.sin(w), f = p.fall, beat = 1 - f;
  p.wings.forEach(g => { g.inner.rotation.z = (.12 + .5 * s) * beat - .2 * f; g.outer.rotation.z = (.22 * Math.sin(w - .9) - .04) * beat; g.inner.rotation.y = .12 * Math.cos(w) * beat + 1.2 * f; g.outer.rotation.y = -2.5 * f; });
  let lunge = 0; const at = d.acts.attack; if (at && at.isRunning()) { const q = at.time / at.getClip().duration; lunge = Math.sin(Math.min(1, q * 1.4) * Math.PI); }
  p.H.position.y = -.1 * k * s * beat; p.H.position.z = lunge * .9 * k;
  p.head.rotation.x = .05 * Math.sin(w * .5) + lunge * .35; p.H.rotation.x = lunge * .18 - .04 * s * beat;
  p.G.position.y = p.y0 - (p.lift + .8 * k) * f; p.G.rotation.z = .55 * f; p.G.rotation.x = .25 * f; }
// ---------- the King's army
export function makeIronhide(len = 7) { const f = makeDino('trike', { len, colors: { Purple: 0x6a6a72, Brown: 0xd8d0c0, LightBrown: 0x1a1a1a }, eyes: { ...TRIKE_EYES, ...EYE.raider, f: .28, u: .6, r: .14 } }); f.slit = true; helmet(f, 0x3a3a40); f.plates = addArmour(f, [.62, .5, .38]);
  setMood(f, 'calm'); f.name = 'Ironhide brute'; f.title = 'Armoured guard'; f.type = 'armour'; return f; }
export function chainTail(f, color = 0x3a3a40) { ['Tail5', 'Tail4'].forEach((n, i) => { const bn = f.root.getObjectByName(n); if (!bn || i) return; const ball = new THREE.Mesh(new THREE.DodecahedronGeometry(f.len * .07, 0), new THREE.MeshStandardMaterial({ color, metalness: .7, roughness: .4, flatShading: true }));
  ball.position.copy(bn.getWorldPosition(V())); ARMY.scene.add(ball); ball.updateMatrixWorld(true); bn.attach(ball); }); }
export function makeChainTail() { const f = makeDino('stego', { len: 8, colors: { DarkBrown: 0x5a5048, LightBrown: 0xb8a890, Brown: 0x3a3a3e }, eyes: { ...EYE.raider, f: .7, u: .6, r: .18, glow: false, iris: 0xffc21e } }); f.slit = true; chainTail(f); f.plates = addArmour(f, [.6]);
  setMood(f, 'calm'); f.name = 'Chain-tail'; f.title = 'Swings an iron ball'; f.type = 'armour'; return f; }
export function makeIronBoss() { const f = makeIronhide(12.5); f.name = 'Ironhide'; f.title = 'Boss of the Iron Quarry'; chainTail(f); addScar(f, 1); setMood(f, 'proud'); return f; }
export function makeArmourRaptor(i) { const r = makeRaptor(i); helmet(r, 0x3a3a40); r.type = 'armour'; return r; }
// a real pterosaur (Frank, 31 Dec: the flyers looked like raptors with wings flapping in their mouths): the raptor's skeleton still walks
// and bites underneath, but its skin is hidden and it wears a pterosaur body: a small furry body, a long thin neck, a long beak with a
// crest swept back, big skin wings from the arms (they flap), thin legs and a stub of a tail.
// A pterosaur (Frank, 31 Dec and 1 Jan: the winged ones looked like raptors with wings in their mouths, then still looked broken).
// It rides on a hidden raptor so fights, fainting and the poof all still work, but none of its parts hang on the raptor's bones:
// it is its own little rig on the dino's root, flying a body-length off the ground, and army.flap moves it (wing beat, bob, lunge, fall).
export function makePtero({ len = 4.4, body = 0x4a6a8a, wing = 0x6a5a8a, crest = 0xd8542a, belly = 0xd8e0e8, span = 1.35, crown = false } = {}) {
  const d = makeDino('raptor', { len, colors: { Brown: body, LightBrown: belly, Black: 0x1a1a2a } }); d.meshes.forEach(m => { m.visible = false; m.castShadow = false; });
  (d.eyes || []).forEach(e => { if (e.g) e.g.visible = false; });
  const k = len / 4.4, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .8, flatShading: true }), bm = M(body), dk = M(0x1a1a22), bone = M(new THREE.Color(wing).multiplyScalar(.6).getHex());
  const skin = new THREE.MeshStandardMaterial({ color: wing, roughness: .85, flatShading: true, side: THREE.DoubleSide });
  const P = (x, y, z) => V(x * k, y * k, z * k);
  const mesh = (geo, m, at, par, rot) => { const o = new THREE.Mesh(geo, m); o.position.copy(at); if (rot) o.rotation.set(...rot); o.castShadow = true; par.add(o); return o; };
  const rod = (a, b, r, m, par) => { const dir = b.clone().sub(a), o = new THREE.Mesh(new THREE.CylinderGeometry(r * .7, r, dir.length(), 6), m); o.position.copy(a).add(b).multiplyScalar(.5);
    o.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize()); o.castShadow = true; par.add(o); return o; };
  const sheet = (pts, par) => { const g = new THREE.BufferGeometry(), a = []; for (let i = 1; i < pts.length - 1; i++) a.push(...pts[0].toArray(), ...pts[i].toArray(), ...pts[i + 1].toArray());
    g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); const o = new THREE.Mesh(g, skin); o.castShadow = true; par.add(o); return o; };
  const lift = 1.15 * k; // how high it flies above where the raptor would stand
  const G = new THREE.Group(); G.position.set(0, 1.05 * k + lift, .2 * k); d.root.add(G);
  const H = new THREE.Group(); G.add(H);
  // body: a short deep chest, pale belly, a stub tail
  const tor = mesh(new THREE.SphereGeometry(1, 12, 9), bm, P(0, 0, 0), H); tor.scale.set(.29 * k, .27 * k, .72 * k);
  const bel = mesh(new THREE.SphereGeometry(1, 10, 8), M(belly), P(0, -.09, .06), H); bel.scale.set(.22 * k, .19 * k, .56 * k);
  mesh(new THREE.ConeGeometry(.08 * k, .4 * k, 5), bm, P(0, .02, -.75), H, [-Math.PI / 2, 0, 0]);
  // neck and head: long pointed beak, lower jaw, a crest swept far back, eyes
  const head = new THREE.Group(); head.position.copy(P(0, .4, .78)); H.add(head);
  rod(P(0, .08, .45), P(0, .4, .78), .12 * k, bm, H);
  mesh(new THREE.SphereGeometry(.2 * k, 10, 8), bm, P(0, 0, 0), head).scale.set(1, .95, 1.25);
  mesh(new THREE.ConeGeometry(.13 * k, 1.0 * k, 6), M(0xe8d8a8), P(0, -.02, .66), head, [Math.PI / 2 + .06, 0, 0]);
  mesh(new THREE.ConeGeometry(.08 * k, .8 * k, 5), M(0xd4c490), P(0, -.12, .55), head, [Math.PI / 2 + .16, 0, 0]);
  const cs = new THREE.Shape(); cs.moveTo(.05, .12); cs.lineTo(-.95, .42); cs.lineTo(-.62, .16); cs.lineTo(-.1, -.02); cs.closePath();
  const cr = new THREE.Mesh(new THREE.ShapeGeometry(cs), new THREE.MeshStandardMaterial({ color: crest, roughness: .7, side: THREE.DoubleSide, flatShading: true }));
  cr.scale.setScalar(k * (crown ? 1.4 : 1.15)); cr.rotation.y = -Math.PI / 2; cr.castShadow = true; head.add(cr);
  if (crown) for (let j = -1; j <= 1; j++) mesh(new THREE.ConeGeometry(.045 * k, .26 * k, 5), new THREE.MeshStandardMaterial({ color: 0xe2b23c, metalness: .6, roughness: .35 }), P(j * .1, .21, .02), head);
  [-1, 1].forEach(sd => { mesh(new THREE.SphereGeometry(.065 * k, 8, 6), M(0xffd21e), P(sd * .16, .06, .12), head); mesh(new THREE.SphereGeometry(.035 * k, 6, 5), dk, P(sd * .21, .06, .15), head); });
  // legs tucked back under the tail, the way they fly
  [-1, 1].forEach(sd => { rod(P(sd * .13, -.15, -.35), P(sd * .17, -.28, -.75), .055 * k, bm, H); mesh(new THREE.BoxGeometry(.12 * k, .05 * k, .2 * k), dk, P(sd * .17, -.29, -.84), H); });
  // wings: arm to wrist, then the long fourth finger; skin from the finger back to the hip. Two joints, so the beat bends like a real wing
  const L = len * .36 * span, a = .42 * L, b = .58 * L, wings = [-1, 1].map(sd => {
    const root = new THREE.Group(); root.position.copy(P(sd * .27, .1, .25)); root.scale.x = sd; H.add(root);
    const inner = new THREE.Group(); root.add(inner); const wr = V(a, 0, .06 * a);
    rod(V(0, 0, .02 * k), wr, .04 * k, bone, inner);
    sheet([V(0, 0, .02 * k), wr, V(a * .92, 0, -.5 * a), V(0, 0, -.7 * k)], inner);
    const outer = new THREE.Group(); outer.position.copy(wr); inner.add(outer);
    rod(V(0, 0, 0), V(b, 0, -.12 * b), .03 * k, bone, outer);
    sheet([V(0, 0, 0), V(b, 0, -.12 * b), V(b * .55, 0, -.42 * b), V(-.08 * a, 0, -.56 * a)], outer);
    [0, 1, 2].forEach(c => mesh(new THREE.ConeGeometry(.025 * k, .12 * k, 4), dk, V(0, 0, .03 * k + c * .04 * k), outer, [Math.PI / 2, 0, 0]));
    return { root, inner, outer }; });
  d.ptero = { G, H, head, wings, lift, y0: G.position.y, k, fall: 0, t: Math.random() * 9 }; d.wings = null;
  d.onUpdate = dt => { d.ptero.t += dt; flyPtero(d, d.ptero.t); }; // runs every frame the game updates it, fights and fainting included
  d.slit = true; d.fly = true; return d; }
export function makeSkyclaw(i) { const r = makePtero({ len: 5.8, body: [0x4a6a8a, 0x5a5a7a, 0x3a5a6a][i % 3], wing: [0x6a5a8a, 0x7a5a6a, 0x5a6a8a][i % 3], crest: [0xd8542a, 0xe2a23c, 0xc03a4a][i % 3] });
  r.seed = i * 1.7; setMood(r, 'fierce'); r.type = 'sky'; return r; }
export function makeShriek() { const r = makePtero({ len: 11.5, body: 0x5a3a6a, wing: 0x7a4a8a, crest: 0xc03a8a, belly: 0xe0c8e8, span: 1.5, crown: true });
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

