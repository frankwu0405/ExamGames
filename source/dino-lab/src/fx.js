// Gore and impact effects: blood spray, flesh chunks, flying teeth and armour, blood pools,
// cutting a dino in two (the halves show red meat where they were cut), and sucking it all into a mouth.
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { goreMat } from './dino.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const G = 22;
export class FX {
  constructor(scene, groundY) {
    this.scene = scene; this.gy = groundY; this.parts = []; this.bits = []; this.debris = []; this.halves = []; this.pools = []; this.rings = []; this.fliers = [];
    // blood droplets: one instanced mesh
    this.N = 1200; this.drops = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .25, metalness: .1 }), this.N);
    this.drops.frustumCulled = false; this.drops.castShadow = false; scene.add(this.drops); this.D = []; this.di = 0; const Z = new THREE.Matrix4().makeScale(0, 0, 0), c = new THREE.Color();
    for (let i = 0; i < this.N; i++) { this.D.push({ p: V(), v: V(), life: 0, s: .1, land: false }); this.drops.setMatrixAt(i, Z); this.drops.setColorAt(i, c.setHex(0x9a1018)); }
    this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.S = V(); this.E = new THREE.Euler(); this.C = new THREE.Color();
  }
  // a spray of blood from p, thrown toward dir (x sign) and up
  blood(p, dir, n, power = 1) {
    const cols = [0x9a1018, 0x6e0a10, 0xc0202a, 0x4e060b];
    for (let i = 0; i < n; i++) { const d = this.D[this.di]; const idx = this.di; this.di = (this.di + 1) % this.N;
      d.p.copy(p).add(V((Math.random() - .5) * .3, (Math.random() - .5) * .3, (Math.random() - .5) * .3));
      d.v.set(dir * (2 + Math.random() * 7) * power, (2 + Math.random() * 7) * power, (Math.random() - .5) * 7 * power); d.life = 5 + Math.random() * 3; d.s = .05 + Math.random() * .14 * power; d.land = false; d.r = Math.random() * 6;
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
  teeth(p, dir, n) { const mt = new THREE.MeshStandardMaterial({ color: 0xf6ecd4, roughness: .4, flatShading: true });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(.07, .3, 4), mt); m.position.copy(p); this.scene.add(m); this.bits.push({ m, v: V(dir * (3 + Math.random() * 5), 4 + Math.random() * 5, (Math.random() - .5) * 5), w: V(9, 6, 4), rest: false }); } }
  flyPart(obj, v) { this.debris.push({ m: obj, v, w: V(Math.random() * 6 - 3, Math.random() * 8 - 4, Math.random() * 6 - 3), rest: false }); }
  pool(p, r) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshStandardMaterial({ color: 0x5a070d, roughness: .12, metalness: .2, transparent: true, opacity: .92, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.rotation.x = -Math.PI / 2; m.position.set(p.x, this.gy(p.x, p.z) + .03, p.z); m.scale.setScalar(.01); this.scene.add(m); this.pools.push({ m, r, t: 0 }); }
  ring(p, color, grow = 14) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .12, 6, 40), new THREE.MeshBasicMaterial({ color, transparent: true })); m.rotation.x = -Math.PI / 2; m.position.copy(p); this.scene.add(m); this.rings.push({ m, t: 0, grow }); }

  // cut a dino in two with a plane through p (normal n). Returns the two halves (pivots at the cut)
  slice(d, p, n) {
    d.frozen = true; d.root.updateMatrixWorld(true);
    const axis = V().crossVectors(n, V(0, 1, 0)).normalize(); const out = [];
    [1, -1].forEach(sg => {
      const plane = new THREE.Plane(); const c = SkeletonUtils.clone(d.root);
      c.traverse(o => { if (!o.isMesh) return; const conv = (m) => { const k = m.clone(); goreMat(k); k.side = THREE.DoubleSide; k.clippingPlanes = [plane]; k.clipShadows = true; return k; };
        o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); o.castShadow = true; });
      const piv = new THREE.Group(); piv.position.copy(p); this.scene.add(piv); c.position.copy(d.root.position).sub(p); piv.add(c);
      const h = { piv, c, plane, local: new THREE.Plane(n.clone().multiplyScalar(sg), 0), sg, axis, t: 0, p0: p.clone(), drop: p.y * .62, spread: 1.6 + Math.random() * .6 };
      this.halves.push(h); out.push(piv); piv.userData.half = h;
      // a gush from each cut face
      h.spurt = 1.2;
    });
    d.root.visible = false;
    return out;
  }
  // a half shrinks into the mouth
  toMouth(piv, mouth) { const h = piv.userData.half; if (h) h.eaten = true; const p0 = piv.position.clone(), s0 = piv.scale.x; this.fliers.push({ m: piv, t: 0, dur: .38, p0, s0, mouth, done: () => { this.scene.remove(piv); } }); }
  // every chunk and tooth on the ground flies into the mouth, one after another
  suck(mouth, dur, onEach) {
    const list = this.bits.slice(); this.bits.length = 0; const dt = dur / Math.max(1, list.length);
    return new Promise(res => { if (!list.length) return res(); list.forEach((c, i) => setTimeout(() => { this.fliers.push({ m: c.m, t: 0, dur: .32, p0: c.m.position.clone(), s0: c.m.scale.x, mouth, arc: true, done: () => { this.scene.remove(c.m); onEach && onEach(); if (i === list.length - 1) res(); } }); }, i * dt * 1000)); });
  }
  update(dt) {
    // drops
    const Z = this.S;
    for (let i = 0; i < this.N; i++) { const d = this.D[i]; if (d.life <= 0) continue; d.life -= dt;
      if (!d.land) { d.v.y -= G * dt; d.p.addScaledVector(d.v, dt); const gy = this.gy(d.p.x, d.p.z); if (d.p.y < gy + .02) { d.p.y = gy + .02; d.land = true; } }
      const k = d.life <= 0 ? 0 : Math.min(1, d.life / 1.2);
      if (d.land) { this.E.set(0, d.r, 0); this.Q.setFromEuler(this.E); Z.set(d.s * 2.2 * k, .02, d.s * 2.2 * k); }
      else { this.Q.setFromUnitVectors(V(0, 1, 0), d.v.clone().normalize()); Z.set(d.s, d.s * (1 + Math.min(.9, d.v.length() * .05)), d.s); }
      this.M.compose(d.p, this.Q, Z); this.drops.setMatrixAt(i, this.M); }
    this.drops.instanceMatrix.needsUpdate = true;
    // bouncing bits
    const phys = (c) => { if (c.rest) return; c.v.y -= G * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += c.w.x * dt; c.m.rotation.y += c.w.y * dt; c.m.rotation.z += c.w.z * dt;
      const gy = this.gy(c.m.position.x, c.m.position.z) + .12; if (c.m.position.y < gy) { c.m.position.y = gy; if (Math.abs(c.v.y) < 2.5) { c.rest = true; } else { c.v.y *= -.32; c.v.x *= .55; c.v.z *= .55; c.w.multiplyScalar(.5); } } };
    this.bits.forEach(phys); this.debris.forEach(phys);
    // halves topple apart, spurting
    this.halves.forEach(h => { if (h.eaten) return; h.t = Math.min(1, h.t + dt / .9); const k = h.t, e = 1 - Math.pow(1 - k, 3);
      h.piv.position.copy(h.p0).addScaledVector(h.local.normal, h.spread * e); h.piv.position.y = h.p0.y - h.drop * (k * k);
      h.piv.quaternion.setFromAxisAngle(h.axis, -h.sg * 1.25 * e); h.piv.updateMatrixWorld(true); h.plane.copy(h.local).applyMatrix4(h.piv.matrixWorld);
      if (h.spurt > 0) { h.spurt -= dt; if (Math.random() < .7) { const p = h.plane.coplanarPoint(V()); this.blood(p, h.sg * -h.local.normal.x, 3, .6); } } });
    this.pools.forEach(pl => { pl.t = Math.min(1, pl.t + dt / 2.2); pl.m.scale.setScalar(pl.r * (1 - Math.pow(1 - pl.t, 2))); });
    this.rings = this.rings.filter(r => { r.t += dt; r.m.scale.setScalar(1 + r.t * r.grow); r.m.material.opacity = Math.max(0, 1 - r.t * 1.6); if (r.t > .7) { this.scene.remove(r.m); return false; } return true; });
    this.fliers = this.fliers.filter(f => { f.t += dt; const k = Math.min(1, f.t / f.dur); const to = f.mouth(); f.m.position.lerpVectors(f.p0, to, k * k); if (f.arc) f.m.position.y += Math.sin(k * Math.PI) * 1.2; f.m.scale.setScalar(f.s0 * (1 - k * .9)); if (k >= 1) { f.done(); return false; } return true; });
  }
}
