// Dinos with character: the Quaternius models plus eyes that blink and look around, brows and lids that show a mood,
// gear (bandana, armour, war paint, crowns, sails, spikes) stuck to the bones, and an extra pose layer for fight moves.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import GLB from './glbs.js';

const T = {};
export async function loadModels() {
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
  for (const k of ['raptor', 'trex', 'trike', 'para', 'stego', 'apato']) {
    const bin = Uint8Array.from(atob(GLB[k]), c => c.charCodeAt(0));
    const gl = await L.parseAsync(bin.buffer, '');
    const clips = {}; gl.animations.forEach(a => { const n = a.name.split('_').pop().toLowerCase(); clips[n] = a; });
    T[k] = { scene: gl.scene, clips };
  }
  T.tri = T.trike; // the valley's Triceratops: the same model under its old name
}

// ---- a cut shows the skin colour, just darker (no red insides)
export const GORE = { meat: new THREE.Color(0x8e1a1f), dark: new THREE.Color(0x4a070c) };
export function goreMat(m) {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      if (!gl_FrontFacing) gl_FragColor.rgb *= .42;`);
  };
  m.customProgramCacheKey = () => 'cut';
  return m;
}

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, metalness: 0, flatShading: true, ...o });

// look of each dino. len = body length in world units. Colours by material role for the colour-coded models; tint for the palette ones.
export function makeDino(kind, opt = {}) {
  const tpl = T[kind]; const inner = SkeletonUtils.clone(tpl.scene); const root = new THREE.Group(); root.userData.dino = true; root.add(inner);
  const meshes = []; inner.traverse(o => { if (o.isMesh) meshes.push(o); });
  // colours
  meshes.forEach(m => { const mats = (Array.isArray(m.material) ? m.material : [m.material]).map(mt => { const c = mt.clone(); const role = (opt.colors || {})[mt.name]; if (role) c.color.set(role); if (opt.tint && c.map) c.color.set(opt.tint); c.roughness = .7; c.metalness = 0; c.flatShading = true; goreMat(c); return c; });
    m.material = Array.isArray(m.material) ? mats : mats[0]; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; });
  // size: body length along z = opt.len, feet on the ground
  inner.updateMatrixWorld(true); const b0 = new THREE.Box3().setFromObject(inner); const k = (opt.len || 5) / (b0.max.z - b0.min.z);
  inner.scale.multiplyScalar(k); inner.position.set(-(b0.min.x + b0.max.x) / 2 * k, -b0.min.y * k, -(b0.min.z + b0.max.z) / 2 * k);
  root.updateMatrixWorld(true);
  const bone = (n) => root.getObjectByName(n);
  const B = { head: bone('Head'), neck: bone('Neck'), body: bone('Body'), torso: bone('Torso'), back: bone('Back'), hips: bone('Hips'), shoulders: bone('Shoulders'), tail: [1, 2, 3, 4, 5].map(i => bone('Tail' + i)).filter(Boolean) };
  // where each bone's flesh sits (bind pose, root space): centre and size, from the vertices it moves most
  const blob = {}; const VX = []; { const acc = {}; const v = V();
    meshes.forEach(m => { if (!m.isSkinnedMesh) return; const pa = m.geometry.attributes.position, si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, bones = m.skeleton.bones;
      for (let i = 0; i < pa.count; i++) { let bi = -1, bw = 0; for (let q = 0; q < 4; q++) { const w = sw.getComponent(i, q); if (w > bw) { bw = w; bi = si.getComponent(i, q); } } if (bw < .5) continue;
        const nm = bones[bi].name; v.fromBufferAttribute(pa, i); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); VX.push(v.x, v.y, v.z);
        const a = acc[nm] || (acc[nm] = { mn: V(1e9, 1e9, 1e9), mx: V(-1e9, -1e9, -1e9) }); a.mn.min(v); a.mx.max(v); } });
    for (const n in acc) { const a = acc[n]; blob[n] = { c: a.mn.clone().add(a.mx).multiplyScalar(.5), s: a.mx.clone().sub(a.mn), mn: a.mn, mx: a.mx }; } }
  // feet on the ground in the posed skeleton too: the Triceratops' skin box sits lower than its posed feet, so it floated 1/4 of its length up (Frank, 26 Dec)
  { let low = 1e9; for (let i = 1; i < VX.length; i += 3) low = Math.min(low, VX[i]);
    if (low < 1e8 && Math.abs(low) > .02) { root.userData.sunk = low; inner.position.y -= low; for (let i = 1; i < VX.length; i += 3) VX[i] -= low; for (const n in blob) { blob[n].c.y -= low; blob[n].mn.y -= low; blob[n].mx.y -= low; } root.updateMatrixWorld(true); } }
  const mixer = new THREE.AnimationMixer(inner); const acts = {};
  for (const n in tpl.clips) acts[n] = mixer.clipAction(tpl.clips[n]);
  ['idle', 'walk', 'run'].forEach(n => { if (acts[n]) { acts[n].play(); acts[n].setEffectiveWeight(n === 'idle' ? 1 : 0); } });
  const rest = []; inner.traverse(o => { if (o.isBone) rest.push([o, o.quaternion.clone()]); });
  const d = { kind, root, inner, mixer, acts, B, blob, VX, rest, len: opt.len || 5, meshes, gear: [], eyes: [], mood: 'calm', moodT: 0, look: null, base: 'idle', baseW: { idle: 1, walk: 0, run: 0 }, add: {}, one: null, speed: 1, hp: 3, alive: true, blinkT: 1 + Math.random() * 3, blink: 0 };
  if (B.head && blob.Head) d.mouthLocal = B.head.worldToLocal(root.localToWorld(headPoint(d, 0, .3, 1.02)));
  mixer.update(Math.random() * 2);
  d.attach = (obj, boneName, worldPos) => { if (worldPos) obj.position.copy(worldPos); root.add(obj); root.updateMatrixWorld(true); obj.updateMatrixWorld(true); (B[boneName] || bone(boneName) || root).attach(obj); d.gear.push(obj); return obj; };
  if (opt.eyes) addEyes(d, opt.eyes);
  return d;
}

// ---- reading the skin: the top of the body at z, and the outside of the body at (y, z) on one side (bind pose, dino space)
export function topAt(d, z, halfW = .35, dz = .25) { const v = d.VX; let y = -1e9; for (let i = 0; i < v.length; i += 3) if (Math.abs(v[i + 2] - z) < dz && Math.abs(v[i]) < halfW) y = Math.max(y, v[i + 1]); return y > -1e8 ? y : null; }
export function sideAt(d, y, z, side, dy = .18, dz = .18) { const v = d.VX; let x = -1e9; for (let i = 0; i < v.length; i += 3) if (Math.abs(v[i + 2] - z) < dz && Math.abs(v[i + 1] - y) < dy) x = Math.max(x, side * v[i]); return x > -1e8 ? side * x : null; }
function ring(d, z0, dz) { const v = d.VX; let mn = V(1e9, 1e9, 1e9), mx = V(-1e9, -1e9, -1e9); for (let i = 0; i < v.length; i += 3) if (Math.abs(v[i + 2] - z0) < dz) { mn.min(V(v[i], v[i + 1], v[i + 2])); mx.max(V(v[i], v[i + 1], v[i + 2])); } return { c: mn.clone().add(mx).multiplyScalar(.5), s: mx.clone().sub(mn) }; }
const hs = (d) => d.blob.Head.s.y; // head height: the unit for sizes on the head

// ---- eyes: ball, iris, pupil, shine, upper and lower lid, brow, sunk into the side of the head.
// f/u place them on the head (0..1 back→snout, bottom→top); the side comes from the skin itself
function addEyes(d, e) {
  const hb = d.blob.Head; if (!hb) return;
  const r = hs(d) * (e.r || .13);
  [-1, 1].forEach(side => {
    const y = hb.mn.y + hb.s.y * (e.u ?? .7), z = hb.mn.z + hb.s.z * (e.f ?? .4); let sx = sideAt(d, y, z, side, hb.s.y * .12, hb.s.z * .08) ?? side * hb.s.x * .4;
    { const o = sideAt(d, y, z, -side, hb.s.y * .12, hb.s.z * .08), cx = o != null ? (sx + o) / 2 : hb.c.x; if ((sx - cx) * side < hb.s.x * .2) sx = cx + side * hb.s.x * .32; } // never let the two eyes meet in the middle
    const out = V(side, e.up ?? .15, e.fwd ?? .3).normalize(); const p = V(sx, y, z).addScaledVector(out, -r * (e.sink ?? .35));
    const g = new THREE.Group(); g.position.copy(p); d.root.add(g); g.lookAt(p.clone().add(out)); g.scale.z = e.flat ?? 1;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), std(e.white || 0xf3ead2, { roughness: .35, flatShading: false })); ball.scale.z = .8; g.add(ball);
    const look = new THREE.Group(); g.add(look);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(r * .7, 18, 10), std(e.iris || 0xe0a21e, { roughness: .3, flatShading: false, emissive: e.glow ? e.iris : 0x000000, emissiveIntensity: e.glow ? 1.2 : 0 })); iris.position.z = r * .48; iris.scale.z = .45; look.add(iris);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(r * .36, 14, 8), std(0x0d0806, { roughness: .2, flatShading: false })); pupil.position.z = r * .7; pupil.scale.set(e.slit ? .38 : 1, 1, .4); look.add(pupil);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(r * .14, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); shine.position.set(r * .25, r * .3, r * .8); look.add(shine);
    const skin = e.lid || 0x5a4a3a;
    const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), std(skin, { side: THREE.DoubleSide })); g.add(lid);
    const low = new THREE.Mesh(new THREE.SphereGeometry(r * 1.04, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std(skin, { side: THREE.DoubleSide })); g.add(low);
    d.root.updateMatrixWorld(true); const lx = V(1, 0, 0).applyQuaternion(g.quaternion); const fs = Math.sign(lx.z) || 1;
    const brow = new THREE.Mesh(new THREE.BoxGeometry(r * 2.3, r * .34, r * .7), std(e.brow || skin)); brow.position.set(0, r * .82, r * .05); g.add(brow);
    const eye = { g, look, pupil, lid, low, brow, fs, r, side, lock: 0, open: 1 };
    d.eyes.push(eye); d.attach(g, 'head');
  });
}
// moods: [upper lid open 0..1, lower lid 0..1, brow tilt (+ = angry, - = worried), brow lift, pupil size]
const MOODS = { calm: [.85, .05, 0, 0, 1], happy: [.8, .4, -.15, .15, 1.1], angry: [.5, .1, .55, -.25, .75], fierce: [.62, .12, .7, -.3, .6], scared: [1, 0, -.55, .35, .55], hurt: [.05, .6, -.3, 0, 1], dead: [0, .9, 0, 0, 1], proud: [.55, .25, .2, 0, .9] };
export function setMood(d, m, secs = 0) { if (secs) { d.moodBack = d.moodBack || d.mood; d.moodT = secs; } d.mood = m; }

// ---- per frame: animation, extra pose layer, eyes
const Q = new THREE.Quaternion(), Qp = new THREE.Quaternion(), AX = V();
function rotW(b, axisDino, ang, rootQ) { if (!b || !ang) return; AX.copy(axisDino).applyQuaternion(rootQ).normalize(); b.parent.getWorldQuaternion(Qp); Q.setFromAxisAngle(AX, ang); const inv = Qp.clone().invert(); b.quaternion.premultiply(inv.multiply(Q).multiply(Qp)); b.updateMatrixWorld(true); }
const UPx = V(0, 1, 0), SIDE = V(1, 0, 0), FWD = V(0, 0, 1);
export function updateDino(d, dt) {
  if (d.frozen) return;
  // base loop by speed
  for (const n in d.baseW) { const w = d.baseW[n] + ((n === d.base ? 1 : 0) - d.baseW[n]) * Math.min(1, dt * 7); d.baseW[n] = w; if (d.acts[n]) d.acts[n].setEffectiveWeight(d.one ? w * .15 : w); }
  d.rest.forEach(([b, q]) => b.quaternion.copy(q)); // start every frame from the rest pose, so extra poses never pile up
  d.mixer.update(dt * d.speed);
  if (d.armScale) d.armScale.forEach(b => b.scale.setScalar(d.armK));
  if (d.cut) d.cut.forEach(b => b.scale.setScalar(.001));
  // extra pose: a = { neckYaw, neckPitch, headPitch, headYaw, headRoll, bodyRoll, bodyPitch, tailYaw, tailPitch, jaw }
  const a = d.add; d.root.updateMatrixWorld(true); const rq = d.root.getWorldQuaternion(new THREE.Quaternion());
  rotW(d.B.body, SIDE, a.bodyPitch || 0, rq); rotW(d.B.body, FWD, a.bodyRoll || 0, rq);
  rotW(d.B.neck, UPx, a.neckYaw || 0, rq); rotW(d.B.neck, SIDE, a.neckPitch || 0, rq);
  rotW(d.B.head, UPx, a.headYaw || 0, rq); rotW(d.B.head, SIDE, a.headPitch || 0, rq); rotW(d.B.head, FWD, a.headRoll || 0, rq);
  if (a.tailYaw || a.tailPitch) d.B.tail.forEach((t, i) => { rotW(t, UPx, (a.tailYaw || 0) * (.6 + i * .25) * Math.sin((d.wave || 0) - i * .55 + 1.57), rq); rotW(t, SIDE, (a.tailPitch || 0) * (.5 + i * .2), rq); });
  if (d.onUpdate) d.onUpdate(dt);
  // eyes
  if (d.moodT > 0) { d.moodT -= dt; if (d.moodT <= 0 && d.moodBack) { d.mood = d.moodBack; d.moodBack = null; } }
  const M = MOODS[d.mood] || MOODS.calm; d.blinkT -= dt; if (d.blinkT < 0) { d.blink = .14; d.blinkT = 1.8 + Math.random() * 3.5; } if (d.blink > 0) d.blink -= dt;
  const bl = d.blink > 0 && d.mood !== 'dead' ? Math.sin((1 - d.blink / .14) * Math.PI) : 0;
  d.eyes.forEach(e => {
    const open = Math.max(0, Math.min(1, M[0] * (1 - bl) * (1 - e.lock)));
    e.open += (open - e.open) * Math.min(1, dt * 18);
    e.lid.rotation.x = -1.15 + (1 - e.open) * 2.55; e.low.rotation.x = 1.15 - M[1] * .9 - (e.lock ? 0 : 0);
    e.brow.rotation.z += (M[2] * e.fs * -e.side * e.side - e.brow.rotation.z) * Math.min(1, dt * 10); e.brow.position.y = e.r * (.82 + M[3]);
    const ps = M[4] * (e.lock ? .6 : 1); e.pupil.scale.x += ((d.slit ? .38 : 1) * ps - e.pupil.scale.x) * .3; e.pupil.scale.y += (ps - e.pupil.scale.y) * .3;
    if (d.look) { e.g.updateMatrixWorld(true); const p = e.g.worldToLocal(d.look.clone()); const yaw = Math.max(-.45, Math.min(.45, Math.atan2(p.x, p.z))), pit = Math.max(-.35, Math.min(.35, Math.atan2(-p.y, Math.hypot(p.x, p.z)))); e.look.rotation.y += (yaw - e.look.rotation.y) * .2; e.look.rotation.x += (pit - e.look.rotation.x) * .2; }
    if (d.mood === 'scared') e.look.rotation.y += (Math.random() - .5) * .08;
  });
}
// play a one-shot clip (attack, jump, death). Resolves at `at` (0..1 of the clip) and again at the end
export function play(d, name, { speed = 1, at = 1, hold = false } = {}) {
  const a = d.acts[name]; if (!a) return { hit: Promise.resolve(), end: Promise.resolve() };
  d.waits = (d.waits || []).filter(w => { if (w.a === a) { w.f(); return false; } return true; }); const tok = a._tok = (a._tok || 0) + 1;
  a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.timeScale = speed; a.setEffectiveWeight(1); a.play(); d.one = a;
  const dur = a.getClip().duration / speed; let doneHit, doneEnd; const hit = new Promise(r => doneHit = r), end = new Promise(r => doneEnd = r);
  d.waits = d.waits || []; d.waits.push({ a, t: dur * at, f: doneHit }, { a, t: dur, f: () => { if (!hold && a._tok === tok) { a.fadeOut(.2); setTimeout(() => { if (a._tok !== tok) return; if (d.one === a) d.one = null; a.stop(); }, 200); } doneEnd(); } });
  return { hit, end };
}
export function tickWaits(d) { if (!d.waits) return; d.waits = d.waits.filter(w => { if (w.a.time / w.a.getClip().duration * (w.a.getClip().duration / w.a.timeScale) >= w.t - 1e-3 || !w.a.isRunning() && w.a.time >= w.a.getClip().duration - 1e-3) { w.f(); return false; } return true; }); }

// ---- gear: everything is placed in the bind pose, in the dino's own space, then stuck to a bone
export function headPoint(d, fu, fv, fw, side = 0) { const h = d.blob.Head; return V(side * h.s.x * .5, h.mn.y + h.s.y * fv, h.mn.z + h.s.z * fw); }
export function mouthPoint(d) { return d.B.head.localToWorld(d.B.head.worldToLocal(d.root.localToWorld(headPoint(d, 0, .25, .95)))); }
export function addBandana(d, color = 0xd8443a) {
  const h0 = d.B.head.getWorldPosition(V()), n0 = (d.B.neck || d.B.shoulders).getWorldPosition(V()); d.root.worldToLocal(h0); d.root.worldToLocal(n0);
  const nb = d.blob.Neck || d.blob.Shoulders; const rg = { c: nb.c.clone().lerp(V(0, h0.y, h0.z), -.1), s: nb.s }; const axis = V(0, (h0.y - n0.y), (h0.z - n0.z)).normalize();
  const g = new THREE.Group(); const m = std(color, { side: THREE.DoubleSide }); const ry = Math.min(rg.s.y, rg.s.x * 1.6) * .5, rx = rg.s.x * .6;
  const band = new THREE.Mesh(new THREE.TorusGeometry(1, .22, 6, 20), m); band.scale.set(rx, ry, rx); g.add(band);
  const flap = new THREE.Mesh(new THREE.ConeGeometry(ry * .75, ry * 1.3, 3), m); flap.rotation.z = Math.PI; flap.position.set(0, -ry * 1.45, ry * .15); flap.scale.z = .3; g.add(flap);
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(ry * .25, ry * .25, ry * .1, 12), std(0xf6c445, { metalness: .5, roughness: .3 })); badge.rotation.x = Math.PI / 2; badge.position.set(0, -ry * 1.05, ry * .12); g.add(badge);
  g.position.copy(rg.c); d.root.add(g); g.lookAt(g.position.clone().add(axis)); d.attach(g, 'neck');
}
// spikes (or plates) along the spine, from shoulders to tail
export function addSpikes(d, color = 0xe8dcc0, n = 7, scale = 1, avoid = null) {
  const z0 = d.blob.Shoulders ? d.blob.Shoulders.c.z : 0, z1 = d.blob.Tail2 ? d.blob.Tail2.c.z : -d.len * .3; const m = std(color); const list = [];
  for (let i = 0; i < n; i++) { const k = i / (n - 1), z = lerp(z0, z1, k), y = topAt(d, z, .3 * d.len / 6, .12 * d.len / 6); if (y == null || (avoid && Math.abs(z - avoid[0]) < avoid[1])) continue; const hgt = d.len * .07 * scale * (1 - Math.abs(k - .35) * .9);
    const c = new THREE.Mesh(new THREE.ConeGeometry(hgt * .32, hgt, 5), m); c.position.set(0, y + hgt * .38, z); c.rotation.x = -.35; c.castShadow = true; d.attach(c, nearBone(d, z)); list.push(c); }
  return list;
}
const lerp = (a, b, k) => a + (b - a) * k;
function nearBone(d, z) { let best = 'body', bd = 1e9; for (const n of ['shoulders', 'torso', 'body', 'back', 'hips', 'neck', 'head']) { const b = d.B[n]; if (!b) continue; const p = d.root.worldToLocal(b.getWorldPosition(V())); const dd = Math.abs(p.z - z); if (dd < bd) { bd = dd; best = n; } } if (z < (d.blob.Tail1 ? d.blob.Tail1.c.z + d.len * .05 : -1e9)) return 'Tail1'; return best; }
// armour: curved plates that sit on the back at the given points along the body (0 = tail end, 1 = snout)
// gear placed from the bind-pose skin has to be stuck on while the bones are in the bind pose too, or it lands where the bind pose
// had the body, not where the animation has it (the Desert King's plates sat inside his body: Frank, 31 Dec)
export function inRest(d, fn) { const now = d.rest.map(([b]) => [b, b.quaternion.clone()]); d.rest.forEach(([b, q]) => b.quaternion.copy(q)); d.root.updateMatrixWorld(true);
  try { return fn(); } finally { now.forEach(([b, q]) => b.quaternion.copy(q)); d.root.updateMatrixWorld(true); } }
export function addArmour(d, at, color, trim) { return inRest(d, () => addArmour0(d, at, color, trim)); }
function addArmour0(d, at, color = 0x3d3a3a, trim = 0xb8792e) {
  const out = []; const zmin = -d.len / 2, zmax = d.len / 2;
  // the low-poly skins have few vertices: search a wider slice, or the top can come from a leg inside the body (Frank, 31 Dec: the King's plates were inside him)
  at.forEach(f => { const z = lerp(zmin, zmax, f), y = topAt(d, z, .4 * d.len / 6, .3 * d.len / 6); if (y == null) return; const rg = ring(d, z, .25 * d.len / 6); const w = rg.s.x * .62, l = d.len * .085;
    const g = new THREE.Group(); const shell = new THREE.Mesh(new THREE.CylinderGeometry(w, w, l, 10, 1, true, -Math.PI * .42, Math.PI * .84), std(color, { metalness: .55, roughness: .4, side: THREE.DoubleSide })); shell.rotation.x = -Math.PI / 2; g.add(shell);
    const edge = new THREE.Mesh(new THREE.TorusGeometry(w, w * .07, 4, 12, Math.PI * .84), std(trim, { metalness: .6, roughness: .35 })); edge.rotation.z = Math.PI * .08; edge.position.z = l * .5; g.add(edge);
    [-.5, 0, .5].forEach(a => { const sp = new THREE.Mesh(new THREE.ConeGeometry(w * .1, w * .45, 5), std(0xd9d1c0)); sp.position.set(Math.sin(a) * w, Math.cos(a) * w + w * .18, 0); sp.rotation.z = -a; g.add(sp); });
    g.position.set(0, y - w * .78, z); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); d.attach(g, nearBone(d, z)); g.userData.plate = true; out.push(g); });
  return out;
}
// war paint: three claw stripes painted on each cheek, flat on the skin
export function addPaint(d, color = 0xf2efe6, at = [.36, .6]) {
  const h = d.blob.Head; const m = std(color, { roughness: .9, polygonOffset: true, polygonOffsetFactor: -1 });
  [-1, 1].forEach(sd => { for (let i = 0; i < 3; i++) { const z = h.mn.z + h.s.z * (at[0] - i * .07), y = h.mn.y + h.s.y * at[1]; const x = sideAt(d, y, z, sd, h.s.y * .12, h.s.z * .05); if (x == null) continue;
    const s = new THREE.Mesh(new THREE.BoxGeometry(hs(d) * .025, hs(d) * .2, hs(d) * .045), m); s.position.set(x, y, z); s.rotation.x = .55; d.attach(s, 'head'); } });
}
export function addScar(d, side = 1, f = .45, u = .72) { const h = d.blob.Head; const y = h.mn.y + h.s.y * u, z = h.mn.z + h.s.z * f; const x = sideAt(d, y, z, side, h.s.y * .1, h.s.z * .05) ?? side * h.s.x * .45;
  const s = new THREE.Mesh(new THREE.BoxGeometry(hs(d) * .04, hs(d) * .55, hs(d) * .05), std(0xe9c9b4)); s.position.set(x, y, z); s.rotation.x = .6; d.attach(s, 'head'); }
export function addCrown(d) {
  const h = d.blob.Head; const z = h.mn.z + h.s.z * .34, y = topAt(d, z, h.s.x * .3, h.s.z * .06) ?? h.mx.y; const rg = ring(d, z, h.s.z * .05); const rr = rg.s.x * .45;
  const g = new THREE.Group(); const gold = std(0xe2b23c, { metalness: .7, roughness: .3 }), bone = std(0xece2cc);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(rr * .95, rr, hs(d) * .14, 10, 1, true), gold); band.material.side = THREE.DoubleSide; g.add(band);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const sp = new THREE.Mesh(new THREE.ConeGeometry(rr * .13, hs(d) * (i % 2 ? .28 : .5), 5), i % 2 ? gold : bone); sp.position.set(Math.cos(a) * rr, hs(d) * (i % 2 ? .2 : .3), Math.sin(a) * rr); sp.rotation.set(Math.sin(a) * .25, 0, -Math.cos(a) * .25); g.add(sp); }
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(hs(d) * .09), new THREE.MeshStandardMaterial({ color: 0xff3a1e, emissive: 0xff2a10, emissiveIntensity: 1.6, roughness: .2 })); gem.position.set(0, hs(d) * .02, rr * 1.02); g.add(gem);
  g.position.set(0, y - hs(d) * .03, z); g.scale.z = 1.3; d.attach(g, 'head');
}
export function addSail(d, color) { return inRest(d, () => addSail0(d, color)); }
function addSail0(d, color = 0x9b2a1e) { // a tall, ragged sail along the back, held up by spines
  const z0 = d.blob.Shoulders ? d.blob.Shoulders.c.z + d.len * .02 : d.len * .1, z1 = d.blob.Tail1 ? d.blob.Tail1.c.z : -d.len * .15; const n = 9; const m = std(color, { side: THREE.DoubleSide, roughness: .85 }), sp = std(0x2a1a14);
  // the back's height from a wide slice of the skin: a thin slice of these low-poly models can miss the back and find a leg (or nothing),
  // which hung the King's fins under his belly (Frank, 31 Dec)
  const H = d.len * .16; const pts = []; for (let i = 0; i < n; i++) { const k = i / (n - 1), z = lerp(z0, z1, k), y = topAt(d, z, .3 * d.len / 6, .3 * d.len / 6); pts.push({ z, y, h: H * (.35 + Math.sin(k * Math.PI) * .9) * (i % 2 ? .86 : 1) }); }
  pts.forEach((p, i) => { if (p.y == null) { const nb = pts.filter(q => q.y != null); p.y = nb.length ? nb.reduce((a, q) => Math.abs(q.z - p.z) < Math.abs(a.z - p.z) ? q : a).y : d.len * .35; } });
  for (let i = 0; i < n - 1; i++) { const a = pts[i], b = pts[i + 1]; const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, a.h); sh.lineTo((b.z - a.z) * .5, (a.h + b.h) * .5 - H * .08); sh.lineTo(b.z - a.z, b.h); sh.lineTo(b.z - a.z, b.y - a.y); sh.lineTo(0, 0);
    const sail = new THREE.Mesh(new THREE.ShapeGeometry(sh), m); sail.rotation.y = -Math.PI / 2; sail.position.set(0, a.y - d.len * .01, a.z); sail.castShadow = true; d.attach(sail, nearBone(d, a.z)); }
  pts.forEach(p => { const s = new THREE.Mesh(new THREE.CylinderGeometry(d.len * .004, d.len * .01, p.h * 1.06, 5), sp); s.position.set(0, p.y + p.h * .5, p.z); d.attach(s, nearBone(d, p.z)); });
}
// the nearest point on the skin as the dino stands right now, and the bone that moves it
export function skinPoint(d, wp) {
  d.root.updateMatrixWorld(true); const v = V(); let bd = 1e18, best = null, bone = null;
  d.meshes.forEach(m => { if (!m.isSkinnedMesh) return; const pa = m.geometry.attributes.position, si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight; const step = Math.max(1, (pa.count / 2500) | 0);
    for (let i = 0; i < pa.count; i += step) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); const dd = v.distanceToSquared(wp); if (dd < bd) { bd = dd; best = v.clone(); let bi = 0, bw = 0; for (let q = 0; q < 4; q++) { const w = sw.getComponent(i, q); if (w > bw) { bw = w; bi = si.getComponent(i, q); } } bone = m.skeleton.bones[bi]; } } });
  return best && { p: best, bone };
}
// claw marks on the skin: three dark-red scratches side by side, stuck to the bone under them
export function wound(d, worldP, size) {
  const sp = skinPoint(d, worldP); if (!sp) return; const n = sp.p.clone().sub(sp.bone.getWorldPosition(V())).normalize();
  const g = new THREE.Group(); const m1 = std(0x8c1c1c, { roughness: .45 }), m2 = std(0xd9897a, { roughness: .6 });
  for (let i = -1; i <= 1; i++) { const L = size * (1.5 - Math.abs(i) * .25); const s = new THREE.Mesh(new THREE.BoxGeometry(size * .13, size * .05, L), m1); s.position.set(i * size * .3, 0, i * size * .08); g.add(s);
    const e = new THREE.Mesh(new THREE.BoxGeometry(size * .22, size * .03, L * 1.04), m2); e.position.copy(s.position); e.position.y -= size * .015; g.add(e); }
  g.position.copy(sp.p).addScaledVector(n, size * .01); g.quaternion.setFromUnitVectors(V(0, 1, 0), n); g.rotateY(.5 + Math.random() * .6);
  d.root.parent.add(g); g.updateMatrixWorld(true); sp.bone.attach(g); d.gear.push(g); d.marks = (d.marks || []).concat(g); return g;
}
// scratches fade at the oasis
export function healMarks(d) { (d.marks || []).forEach(m => m.parent && m.parent.remove(m)); d.marks = []; }

// ---- a saddle on the back: blanket, leather seat with a horn, straps around the belly. Returns the seat (put the rider in it)
export function addSaddle(d, at = .5) {
  const zS = d.blob.Shoulders ? d.blob.Shoulders.c.z : d.len * .15, zH = d.blob.Hips ? d.blob.Hips.c.z : -d.len * .1; const z = lerp(zH, zS, at);
  const y = topAt(d, z, .35 * d.len / 6, .12 * d.len / 6); const rg = ring(d, z, .1 * d.len / 6); const w = rg.s.x * .5, u = d.len / 6;
  const g = new THREE.Group(); const blanket = std(0x2f6f8f, { side: THREE.DoubleSide }), trim = std(0xf2b632), leather = std(0x7a4426), dark = std(0x3e2414, { metalness: .2 });
  const bl = new THREE.Mesh(new THREE.CylinderGeometry(w * 1.08, w * 1.08, u * .95, 14, 1, true, -Math.PI * .5, Math.PI), blanket); bl.rotation.x = -Math.PI / 2; bl.position.y = -w * .92; g.add(bl);
  [-1, 1].forEach(sd => { const t = new THREE.Mesh(new THREE.BoxGeometry(u * .025, w * .14, u * .95), trim); t.position.set(sd * w * 1.07, -w * .9, 0); t.rotation.z = sd * .15; g.add(t); });
  const seat = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), leather); seat.scale.set(w * .62, u * .08, u * .3); seat.position.y = u * .01; g.add(seat);
  const cantle = new THREE.Mesh(new THREE.BoxGeometry(w * 1.0, u * .1, u * .05), leather); cantle.position.set(0, u * .07, -u * .25); cantle.rotation.x = .3; g.add(cantle);
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(u * .025, u * .035, u * .13, 6), dark); horn.position.set(0, u * .09, u * .25); horn.rotation.x = .35; g.add(horn);
  const strap = new THREE.Mesh(new THREE.TorusGeometry(1, .035, 4, 18), dark); strap.scale.set(w * 1.12, rg.s.y * .62, 1); strap.rotation.y = Math.PI / 2; strap.position.y = -rg.s.y * .55; g.add(strap);
  [-1, 1].forEach(sd => { const st = new THREE.Mesh(new THREE.TorusGeometry(u * .04, u * .012, 4, 8), dark); st.position.set(sd * w * 1.12, -w * 1.5, u * .05); st.rotation.y = Math.PI / 2; g.add(st); });
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  g.position.set(0, y + u * .01, z); d.attach(g, nearBone(d, z)); d.saddleZ = z;
  const seatPt = new THREE.Group(); seatPt.position.set(0, u * .04, -u * .02); g.add(seatPt); d.seat = seatPt; return seatPt;
}

// ---- tear off a front leg: the skinned arm becomes a loose piece of meat and skin, the bone shrinks to nothing, a raw stump is left
export function severArm(d, side = 'R') {
  const names = new Set(['FrontUpLeg', 'FrontLowLeg', 'FrontFoot'].map(n => n + side)); d.root.updateMatrixWorld(true);
  const v = V(), parts = [];
  d.meshes.forEach(m => { if (!m.isSkinnedMesh) return; const ga = m.geometry, pa = ga.attributes.position, si = ga.attributes.skinIndex, sw = ga.attributes.skinWeight, bones = m.skeleton.bones;
    const inArm = new Uint8Array(pa.count); for (let i = 0; i < pa.count; i++) { let w = 0; for (let q = 0; q < 4; q++) if (names.has(bones[si.getComponent(i, q)].name)) w += sw.getComponent(i, q); inArm[i] = w > .5 ? 1 : 0; }
    const idx = ga.index ? ga.index.array : [...Array(pa.count).keys()]; const groups = ga.groups.length ? ga.groups : [{ start: 0, count: idx.length, materialIndex: 0 }];
    const pos = [], grp = []; groups.forEach(gr => { const st = pos.length / 3; for (let t = gr.start; t < gr.start + gr.count; t += 3) { const a = idx[t], b = idx[t + 1], c = idx[t + 2]; if (!(inArm[a] && inArm[b] && inArm[c])) continue; [a, b, c].forEach(k => { m.getVertexPosition(k, v); v.applyMatrix4(m.matrixWorld); pos.push(v.x, v.y, v.z); }); } const n = pos.length / 3 - st; if (n) grp.push([st, n, gr.materialIndex || 0]); });
    if (pos.length) parts.push({ pos, grp, mat: m.material }); });
  if (!parts.length) return null;
  // one loose piece, centred on its middle
  const all = []; parts.forEach(p => all.push(...p.pos)); const c = V(); for (let i = 0; i < all.length; i += 3) c.add(V(all[i], all[i + 1], all[i + 2])); c.multiplyScalar(3 / all.length);
  const piece = new THREE.Group(); piece.position.copy(c);
  parts.forEach(p => { const g = new THREE.BufferGeometry(); const a = new Float32Array(p.pos); for (let i = 0; i < a.length; i += 3) { a[i] -= c.x; a[i + 1] -= c.y; a[i + 2] -= c.z; } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.computeVertexNormals();
    const mats = (Array.isArray(p.mat) ? p.mat : [p.mat]).map(mt => { const k = mt.clone(); k.side = THREE.DoubleSide; goreMat(k); return k; }); p.grp.forEach(([s, n, mi]) => g.addGroup(s, n, Math.min(mi, mats.length - 1)));
    const mesh = new THREE.Mesh(g, mats.length > 1 ? mats : mats[0]); mesh.castShadow = true; piece.add(mesh); });
  // shrink the arm on the dino, leave a raw stump at the shoulder
  const up = d.root.getObjectByName('FrontUpLeg' + side); d.cut = d.cut || []; d.cut.push(up);
  const jp = up.getWorldPosition(V()); const sk = skinPoint(d, jp); const sp = sk ? sk.p.clone().lerp(jp, .25) : jp; const st = new THREE.Group(); const raw = std(0x9c1c24, { roughness: .3 }), bone = std(0xf0e4c8);
  const s = d.len * .035; const m1 = new THREE.Mesh(new THREE.SphereGeometry(s, 8, 6), raw); m1.scale.set(1, .7, 1); st.add(m1); const b1 = new THREE.Mesh(new THREE.SphereGeometry(s * .38, 6, 5), bone); b1.position.set(0, -s * .35, s * .2); st.add(b1);
  st.position.copy(sp); d.root.parent.add(st); st.updateMatrixWorld(true); d.root.getObjectByName('FrontLeg' + side).attach(st); d.gear.push(st); d.stump = st;
  return piece;
}

// where the mouth is right now (follows the head as it moves)
export function mouthAt(d) { d.root.updateMatrixWorld(true); return d.B.head.localToWorld(d.mouthLocal.clone()); }
