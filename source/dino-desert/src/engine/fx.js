// Hit effects (cartoon level): a small splash of red that is gone in a moment, sand puffs, flying armour,
// cutting a dino in two (clean, skin-coloured cut), bursting it into cartoon meat, and sucking the meat into a mouth.
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';


const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const G = 22;
export class FX {
  constructor(scene, groundY) {
    this.scene = scene; this.gy = groundY; this.parts = []; this.bits = []; this.debris = []; this.halves = []; this.rings = []; this.fliers = []; this.puffs = [];
    // blood droplets: one instanced mesh
    this.N = 1200; this.drops = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .25, metalness: .1 }), this.N);
    this.drops.frustumCulled = false; this.drops.castShadow = false; scene.add(this.drops); this.D = []; this.di = 0; const Z = new THREE.Matrix4().makeScale(0, 0, 0), c = new THREE.Color();
    for (let i = 0; i < this.N; i++) { this.D.push({ p: V(), v: V(), life: 0, s: .1, land: false }); this.drops.setMatrixAt(i, Z); this.drops.setColorAt(i, c.setHex(0x9a1018)); }
    this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.S = V(); this.E = new THREE.Euler(); this.C = new THREE.Color();
  }
  // a spray of blood from p, thrown toward dir (x sign) and up
  blood(p, dir, n, power = 1) {
    const cols = [0xd0242c, 0xb81c24, 0xe8404a];
    for (let i = 0; i < n; i++) { const d = this.D[this.di]; const idx = this.di; this.di = (this.di + 1) % this.N;
      d.p.copy(p).add(V((Math.random() - .5) * .3, (Math.random() - .5) * .3, (Math.random() - .5) * .3));
      d.v.set(dir * (2 + Math.random() * 5) * power, (2 + Math.random() * 5) * power, (Math.random() - .5) * 5 * power); d.life = .9 + Math.random() * .5; d.s = .04 + Math.random() * .09 * power; d.land = false; d.r = Math.random() * 6;
      this.drops.setColorAt(idx, this.C.setHex(cols[(Math.random() * cols.length) | 0])); }
    this.drops.instanceColor.needsUpdate = true;
  }
  // lumps of flesh (or bone) that bounce and stay on the ground until eaten
  chunks(p, n, dir, color) {
    const mats = { 0x8e1a1f: [0x7a1318, 0x5a0a0f, 0x9c2a2c, 0xc98a78, this.skin || 0x6b3a26], 0xf0e4c8: [0xf0e4c8, 0xe2d2b0] }[color] || [color];
    for (let i = 0; i < n; i++) { const s = .12 + Math.random() * .24; const geo = i % 3 ? new THREE.DodecahedronGeometry(s, 0) : new THREE.BoxGeometry(s * 1.6, s * .8, s * 1.1); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: mats[i % mats.length], roughness: .55, flatShading: true }));
      m.position.copy(p); m.castShadow = true; m.scale.set(1, .7 + Math.random() * .5, 1); this.scene.add(m);
      this.bits.push({ m, v: V(dir.x * (1 + Math.random() * 5) + (Math.random() - .5) * 4, 3 + Math.random() * 7, dir.z + (Math.random() - .5) * 5), w: V(Math.random() * 9, Math.random() * 9, Math.random() * 9), rest: false }); }
  }
  flyPart(obj, v) { this.debris.push({ m: obj, v, w: V(Math.random() * 6 - 3, Math.random() * 8 - 4, Math.random() * 6 - 3), rest: false }); }
  // sand puffs: soft balls that swell and fade
  dust(p, n = 6, size = 1, color = 0xe2c08a) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(this.puffG || (this.puffG = new THREE.IcosahedronGeometry(1, 1)), new THREE.MeshLambertMaterial({ color, transparent: true, opacity: .75, depthWrite: false }));
      m.position.copy(p).add(V((Math.random() - .5) * size, Math.random() * size * .4, (Math.random() - .5) * size)); m.scale.setScalar(size * (.3 + Math.random() * .3)); this.scene.add(m);
      this.puffs.push({ m, v: V((Math.random() - .5) * 3, 1 + Math.random() * 2, (Math.random() - .5) * 3).multiplyScalar(size), t: 0, s0: m.scale.x }); } }
  // cartoon meat: drumsticks with a bone through them, and steaks. They bounce and wait on the ground to be eaten
  meat(p, n, size = 1, spread = 1) {
    if (!this.meatG) { this.meatG = { m: new THREE.SphereGeometry(.5, 10, 7), b: new THREE.CylinderGeometry(.07, .07, .7, 6), k: new THREE.SphereGeometry(.11, 6, 5), s: new THREE.CylinderGeometry(.45, .5, .2, 9), f: new THREE.TorusGeometry(.47, .06, 4, 14) };
      this.meatM = { m: new THREE.MeshStandardMaterial({ color: 0xc4523c, roughness: .55, flatShading: true }), m2: new THREE.MeshStandardMaterial({ color: 0xa8402e, roughness: .5, flatShading: true }), b: new THREE.MeshStandardMaterial({ color: 0xf4ead2, roughness: .6, flatShading: true }), f: new THREE.MeshStandardMaterial({ color: 0xf2d6c4, roughness: .6, flatShading: true }) }; }
    const G2 = this.meatG, M2 = this.meatM;
    for (let i = 0; i < n; i++) { const g = new THREE.Group();
      if (i % 3 !== 2) { const mm = new THREE.Mesh(G2.m, i % 2 ? M2.m : M2.m2); mm.scale.set(1, .85, 1.25); g.add(mm); const b = new THREE.Mesh(G2.b, M2.b); b.rotation.x = Math.PI / 2; b.position.z = .55; g.add(b); [-.07, .07].forEach(x => { const k = new THREE.Mesh(G2.k, M2.b); k.position.set(x, 0, .9); g.add(k); }); }
      else { const st = new THREE.Mesh(G2.s, M2.m2); g.add(st); const f = new THREE.Mesh(G2.f, M2.f); f.rotation.x = Math.PI / 2; g.add(f); }
      g.traverse(o => { if (o.isMesh) o.castShadow = true; }); const s = size * (.7 + Math.random() * .5); g.scale.setScalar(s); g.position.copy(p).add(V((Math.random() - .5) * size, Math.random() * size * .5, (Math.random() - .5) * size)); g.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); this.scene.add(g);
      const a = Math.random() * Math.PI * 2; this.bits.push({ m: g, v: V(Math.cos(a) * (2 + Math.random() * 4) * spread, 5 + Math.random() * 6, Math.sin(a) * (2 + Math.random() * 4) * spread), w: V(Math.random() * 8, Math.random() * 8, Math.random() * 8), rest: false, meat: true, sz: s }); }
  }
  // the halves of a sliced dino pop into meat with a puff
  burst(halves, size, n) { halves.forEach(piv => { if (!piv.parent) return; const p = piv.getWorldPosition(V()).add(V(0, size * .6, 0)); piv.userData.half && (piv.userData.half.eaten = true); this.scene.remove(piv); this.dust(p, 7, size * 1.4, 0xf0d2a0); this.meat(p, n, size * .55, 1); }); }
  // a whole dino (no cut) pops into meat
  pop(d, n, size) { const p = d.root.position.clone().add(V(0, d.len * .25, 0)); d.root.visible = false; d.frozen = true; this.dust(p, 8, size * 1.5, 0xf0d2a0); this.meat(p, n, size * .5, 1); }
  pool() { } teeth() { } // not used at the cartoon gore level (Frank, 22 Dec)
  ring(p, color, grow = 14) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .12, 6, 40), new THREE.MeshBasicMaterial({ color, transparent: true })); m.rotation.x = -Math.PI / 2; m.position.copy(p); this.scene.add(m); this.rings.push({ m, t: 0, grow }); }

  // cut a dino in two with a plane through p (normal n). Returns the two halves (pivots at the cut)
  slice(d, p, n) {
    d.frozen = true; d.root.updateMatrixWorld(true);
    const axis = V().crossVectors(n, V(0, 1, 0)).normalize(); const out = [];
    [1, -1].forEach(sg => {
      const plane = new THREE.Plane(); const c = SkeletonUtils.clone(d.root);
      c.traverse(o => { if (!o.isMesh) return; const conv = (m) => { const k = m.clone(); k.onBeforeCompile = m.onBeforeCompile; k.customProgramCacheKey = m.customProgramCacheKey; k.side = THREE.DoubleSide; k.clippingPlanes = [plane]; k.clipShadows = true; return k; };
        o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); o.castShadow = true; });
      const piv = new THREE.Group(); piv.position.copy(p); this.scene.add(piv); c.position.copy(d.root.position).sub(p); piv.add(c);
      const h = { piv, c, plane, local: new THREE.Plane(n.clone().multiplyScalar(sg), 0), sg, axis, t: 0, p0: p.clone(), drop: p.y * .62, spread: 1.6 + Math.random() * .6 };
      this.halves.push(h); out.push(piv); piv.userData.half = h;
    });
    d.root.visible = false;
    return out;
  }
  // a half shrinks into the mouth
  toMouth(piv, mouth) { const h = piv.userData.half; if (h) h.eaten = true; const p0 = piv.position.clone(), s0 = piv.scale.x; this.fliers.push({ m: piv, t: 0, dur: .38, p0, s0, mouth, done: () => { this.scene.remove(piv); } }); }
  // every chunk and tooth on the ground flies into the mouth, one after another
  suck(mouth, dur, onEach) {
    const list = this.bits.filter(b => b.meat); this.bits = this.bits.filter(b => !b.meat); const dt = dur / Math.max(1, list.length);
    return new Promise(res => { if (!list.length) return res(); list.forEach((c, i) => setTimeout(() => { this.fliers.push({ m: c.m, t: 0, dur: .32, p0: c.m.position.clone(), s0: c.m.scale.x, mouth, arc: true, done: () => { this.scene.remove(c.m); onEach && onEach(); if (i === list.length - 1) res(); } }); }, i * dt * 1000)); });
  }
  update(dt) {
    // drops
    const Z = this.S;
    for (let i = 0; i < this.N; i++) { const d = this.D[i]; if (d.life <= 0) continue; d.life -= dt;
      if (!d.land) { d.v.y -= G * dt; d.p.addScaledVector(d.v, dt); const gy = this.gy(d.p.x, d.p.z); if (d.p.y < gy + .02) { d.p.y = gy + .02; d.land = true; } }
      const k = d.life <= 0 ? 0 : Math.min(1, d.life / .5);
      if (d.land) { d.life = Math.min(d.life, .35); this.E.set(0, d.r, 0); this.Q.setFromEuler(this.E); Z.set(d.s * 1.6 * k, .02, d.s * 1.6 * k); }
      else { this.Q.setFromUnitVectors(V(0, 1, 0), d.v.clone().normalize()); Z.set(d.s, d.s * (1 + Math.min(.9, d.v.length() * .05)), d.s); }
      this.M.compose(d.p, this.Q, Z); this.drops.setMatrixAt(i, this.M); }
    this.drops.instanceMatrix.needsUpdate = true;
    // bouncing bits
    const phys = (c) => { if (c.rest) return; c.v.y -= G * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += c.w.x * dt; c.m.rotation.y += c.w.y * dt; c.m.rotation.z += c.w.z * dt;
      const gy = this.gy(c.m.position.x, c.m.position.z) + (c.sz ? c.sz * .3 : .12); if (c.m.position.y < gy) { c.m.position.y = gy; if (Math.abs(c.v.y) < 2.5) { c.rest = true; } else { c.v.y *= -.32; c.v.x *= .55; c.v.z *= .55; c.w.multiplyScalar(.5); } } };
    this.bits.forEach(phys); this.debris.forEach(phys);
    // halves topple apart, spurting
    this.halves.forEach(h => { if (h.eaten) return; h.t = Math.min(1, h.t + dt / .9); const k = h.t, e = 1 - Math.pow(1 - k, 3);
      h.piv.position.copy(h.p0).addScaledVector(h.local.normal, h.spread * e); h.piv.position.y = h.p0.y - h.drop * (k * k);
      h.piv.quaternion.setFromAxisAngle(h.axis, -h.sg * 1.25 * e); h.piv.updateMatrixWorld(true); h.plane.copy(h.local).applyMatrix4(h.piv.matrixWorld);
    });
    this.puffs = this.puffs.filter(f => { f.t += dt; f.m.position.addScaledVector(f.v, dt); f.v.multiplyScalar(Math.exp(-dt * 2)); f.m.scale.setScalar(f.s0 * (1 + f.t * 1.6)); f.m.material.opacity = Math.max(0, .75 * (1 - f.t / .9)); if (f.t > .9) { this.scene.remove(f.m); f.m.material.dispose(); return false; } return true; });
    this.rings = this.rings.filter(r => { r.t += dt; r.m.scale.setScalar(1 + r.t * r.grow); r.m.material.opacity = Math.max(0, 1 - r.t * 1.6); if (r.t > .7) { this.scene.remove(r.m); return false; } return true; });
    this.fliers = this.fliers.filter(f => { f.t += dt; const k = Math.min(1, f.t / f.dur); const to = f.mouth(); f.m.position.lerpVectors(f.p0, to, k * k); if (f.arc) f.m.position.y += Math.sin(k * Math.PI) * 1.2; f.m.scale.setScalar(f.s0 * (1 - k * .9)); if (k >= 1) { f.done(); return false; } return true; });
  }
}
