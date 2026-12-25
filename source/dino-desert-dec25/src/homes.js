// A family home on a lesson island next to Dino Valley. Three stars, each one a round of questions:
//   ★ clear the raiders' mess and put up a fence   ★★ build the den   ★★★ the lesson's own decorations, a lantern, and the family acts it out.
// During a round every right answer adds one piece (or clears one piece of junk), so he sees the home grow as he answers.
import * as THREE from 'three';
import { V, lerp, clamp, angLerp, yawOf, flat } from './engine.js';
import { K as KIT, MAT, textTex, signBoard, lantern, glow } from './isle-kit.js';
const groundY = (x, z) => KIT.groundY(x, z);
import { SPECIES, TITLES, isPlantEater } from './families.js';
import { setMood, play } from './dino.js';

const { std, wood, wood2, stone, stone2 } = MAT;
const rand = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(29);
const M = (geo, mat, x = 0, y = 0, z = 0, o = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; if (o.s) m.scale.set(...[].concat(o.s.length ? o.s : [o.s, o.s, o.s])); m.castShadow = true; m.receiveShadow = true; return m; };
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), C = (r1, r2, h, n = 8) => new THREE.CylinderGeometry(r1, r2, h, n), S = (r, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b), K = (r, h, n = 6) => new THREE.ConeGeometry(r, h, n);
const glowM = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.3, roughness: .4 });
const grp = (...kids) => { const g = new THREE.Group(); kids.forEach(k => g.add(k)); return g; };
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
export function bubble(text) { const t = textTex([text], { w: 768, h: 160, bg: '#ffffff', border: '#3a2412', size: 64 }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.scale.set(8, 1.7, 1); s.renderOrder = 8; s.visible = false; return s; }

// ---------- the lessons' decorations. build(words) → list of pieces (revealed in order); act(h, dt, T) moves the family
const RED = std(0xc0281e), GOLD = std(0xe2b23c, { metalness: .4, roughness: .4 }), WHITE = std(0xfff6e8), DARK = std(0x2a1a10), GREEN = std(0x5f9a3a), CORN = std(0xf2c94a), BLUE = std(0x3f8fd0);
const DECOR = {
  // Lesson 9: a puppet theatre with a glowing silk screen and shadow puppets behind it
  L9: { build() { const ps = []; ps.push(at(grp(M(B(5.6, .5, 2.4), wood, 0, .25, 0)), 0, 0, 3.4)); ps.push(at(grp(M(C(.12, .12, 4.4, 6), wood2, -2.7, 2.2, 0), M(C(.12, .12, 4.4, 6), wood2, 2.7, 2.2, 0), M(B(5.8, .35, .3), RED, 0, 4.4, 0)), 0, 0, 3.4));
      const screen = M(new THREE.PlaneGeometry(4.6, 2.8), new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd890, emissiveIntensity: .9, side: THREE.DoubleSide }), 0, 2.2, 3.55); ps.push(screen);
      [-1, 1].forEach(sd => ps.push(M(B(1, 3.4, .2), RED, sd * 2.6, 2.2, 3.2, { rz: sd * .06 })));
      const sh = new THREE.MeshBasicMaterial({ color: 0x2a1a10, side: THREE.DoubleSide }); const shapes = [0, 1].map(i => { const g = grp(M(B(.9, .55, .02), sh, 0, 0, 0), M(B(.35, .35, .02), sh, .55 * (i ? -1 : 1), .3, 0), M(C(.03, .03, 1.2, 4), sh, 0, -.8, 0)); g.position.set(i ? 1 : -1, 2.1, 3.62); return g; }); ps.push(...shapes);
      this.shapes = shapes; ps.push(M(B(1.4, .5, .8), wood2, -1.8, .25, 7.6), M(B(1.4, .5, .8), wood2, 1.8, .25, 7.8)); return ps; },
    act(h, dt, T) { const sh = h.dec.shapes; if (sh) sh.forEach((s, i) => { s.position.x = Math.sin(T * .9 + i * 2) * 1.5; s.position.y = 2.1 + Math.abs(Math.sin(T * 2.4 + i)) * .3; s.rotation.z = Math.sin(T * 3 + i) * .2; });
      sitFacing(h, [[-2.6, 0, 6.6], [2.2, 0, 6.2]], V(0, 0, 3.4), dt); if (beat(h, T, 7)) { h.say('Hooray! Applause!'); h.fam.forEach(d => { d.add.headPitch = -.4; setTimeout(() => d.add.headPitch = 0, 400); }); } } },
  // Lesson 10: Aleck's sound lab: a workbench with a big horn, and a tin-can telephone between two posts
  L10: { build() { const ps = []; ps.push(grp(M(B(3.4, .2, 1.6), wood, 0, 1.4, 0), ...[[-1.5, -.6], [1.5, -.6], [-1.5, .6], [1.5, .6]].map(([x, z]) => M(B(.15, 1.4, .15), wood2, x, .7, z))));
      ps[0].position.set(-3.5, 0, 2); ps.push(at(grp(M(K(.7, 1.6, 10), GOLD, 0, 0, 0, { rz: Math.PI / 2 }), M(C(.12, .12, 1, 6), GOLD, .9, 0, 0, { rz: Math.PI / 2 })), -3.6, 2.3, 2));
      ps.push(at(grp(M(B(.6, .4, .4), std(0x6a4a3a), 0, 0, 0), M(C(.08, .08, .5, 6), DARK, 0, .4, 0)), -2.6, 1.7, 2.2));
      [-1, 1].forEach(sd => ps.push(at(grp(M(C(.12, .14, 2.4, 6), wood2, 0, 1.2, 0), M(C(.25, .22, .45, 10), std(0xb8c0c8, { metalness: .6, roughness: .3 }), 0, 2.5, 0, { rz: Math.PI / 2 })), sd * 3.2 + 1, 0, 4.2)));
      ps.push(M(C(.025, .025, 6.4, 4), std(0xe8dcc0), 1, 2.5, 4.2, { rz: Math.PI / 2 })); return ps; },
    act(h, dt, T) { const ph = (T % 10) / 10; standAt(h.fam[0], V(-2.2, 0, 4.2), V(1, 0, 4.2), h, dt); if (h.fam[1]) { const far = ph > .55 ? V(-1.2, 0, 3.2) : V(4.6, 0, 4.2); goTo(h.fam[1], far, h, dt, 3.5); }
      if (beat(h, T, 10, 0)) h.say('Mr. Watson, come here!'); } },
  // Lesson 11: a race track with a finish line and a giant stopwatch
  L11: { build() { const ps = []; ps.push(M(new THREE.TorusGeometry(4.2, .45, 4, 32), std(0xc87a4a), 0, .08, 2.4, { rx: Math.PI / 2, s: [1, 1.6, 1] }));
      ps.push(at(grp(M(C(.1, .1, 2.6, 6), WHITE, -1, 1.3, 0), M(C(.1, .1, 2.6, 6), WHITE, 1, 1.3, 0), M(new THREE.PlaneGeometry(2, .5), new THREE.MeshStandardMaterial({ map: checker(), side: THREE.DoubleSide }), 0, 2.4, 0)), 4.2, 0, 2.4, Math.PI / 2));
      const watch = grp(M(C(1.3, 1.3, .3, 24), std(0xd8d8d8, { metalness: .5, roughness: .3 }), 0, 0, 0, { rx: Math.PI / 2 }), M(C(1.12, 1.12, .32, 24), WHITE, 0, 0, .02, { rx: Math.PI / 2 }), M(C(.25, .25, .4, 8), std(0xd8d8d8), 0, 1.45, 0));
      const hand = M(B(.08, .95, .05), RED, 0, .45, .22); const pivot = grp(hand); pivot.position.z = .02; watch.add(pivot); this.hand = pivot; ps.push(at(watch, -4.6, 3.4, 3.2));
      ps.push(M(C(.12, .12, 2.2, 6), wood2, -4.6, 1.1, 3.2)); ps.push(at(grp(M(B(.8, .2, .8), WHITE), M(B(.6, .2, .6), WHITE, .7, -.2, 0), M(B(.6, .2, .6), WHITE, -.7, -.4, 0)), 0, .5, 2.4)); return ps; },
    act(h, dt, T) { if (h.dec.hand) h.dec.hand.rotation.z = -T * 2; h.fam.forEach((d, i) => { const a = T * (i ? .9 : .8) + i * 1.2; const p = V(Math.cos(a) * 4.2, 0, 2.4 + Math.sin(a) * 6.6); goTo(d, p, h, dt, 8, true); });
      if (beat(h, T, 9)) h.say('Photo finish! A thousandth of a second!'); } },
  // Lesson 12: Anansi's cornfield, a stew pot on a fire, and the too-hot hat
  L12: { build() { const ps = []; for (let r = 0; r < 3; r++) { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const x = -5 + i * .9; g.add(M(C(.06, .08, 2, 4), GREEN, x, 1, 0), M(C(.16, .12, .7, 6), CORN, x + .12, 1.4, .05, { rz: -.4 }), M(K(.35, .9, 4), GREEN, x, 2.1, 0)); } g.position.z = 1.4 + r * 1.3; ps.push(g); }
      ps.push(at(grp(...[0, 1, 2, 3, 4].map(i => M(new THREE.DodecahedronGeometry(.3, 0), stone2, Math.cos(i * 1.26) * .8, .15, Math.sin(i * 1.26) * .8))), 3.2, 0, 3));
      ps.push(at(grp(M(S(.75, 12, 8), DARK, 0, .9, 0, { s: [1, .8, 1] }), M(C(.62, .62, .1, 12), std(0x8a4a1e), 0, 1.4, 0)), 3.2, 0, 3)); const fire = M(K(.4, 1, 6), new THREE.MeshBasicMaterial({ color: 0xffa030 }), 3.2, .4, 3); this.fire = fire; ps.push(fire);
      const hat = grp(M(C(.9, .9, .08, 14), std(0x6a3a7a), 0, 0, 0), M(C(.5, .55, .7, 12), std(0x6a3a7a), 0, .38, 0), M(C(.56, .56, .14, 12), std(0xf2c94a), 0, .15, 0)); this.hat = hat; ps.push(at(hat, 1.8, 1.4, 4.6));
      ps.push(M(C(.08, .08, 1.4, 5), wood2, 1.8, .7, 4.6)); return ps; },
    act(h, dt, T) { const hat = h.dec.hat, d = h.fam[h.fam.length - 1]; if (h.dec.fire) h.dec.fire.scale.y = 1 + Math.sin(T * 12) * .2; standAt(h.fam[0], V(2, 0, 1.4), V(3.2, 0, 3), h, dt);
      if (hat && d) { const ph = (T % 9) / 9; if (ph < .2) { hat.position.set(1.8, 1.4, 4.6); standAt(d, V(.6, 0, 4.4), V(1.8, 0, 4.6), h, dt); } else { const hp = d.B.head.getWorldPosition(V()); h.g.worldToLocal(hp); hat.position.copy(hp).add(V(0, .45 * (d.len / 3), 0)); if (ph > .45) { d.add.headYaw = Math.sin(T * 22) * .5; d.add.headRoll = Math.sin(T * 17) * .3; } if (ph > .85) { hat.position.y += (ph - .85) * 30; d.add.headYaw = d.add.headRoll = 0; } }
        if (beat(h, T, 9, .45)) h.say('It\'s Hat-Shaking Day!'); } } },
  // Lesson 13: a misty lake with a rainbow over it, and Strong Wind's bow on a stand
  L13: { build() { const ps = []; ps.push(M(C(3.4, 3.4, .1, 24), new THREE.MeshStandardMaterial({ color: 0x4fa8d8, roughness: .1, emissive: 0x0a3a5a, emissiveIntensity: .4 }), 0, .12, 3.2));
      const cols = [0xe84a3a, 0xf6a821, 0xf6e04a, 0x6ac44a, 0x3f8fd0, 0x8a5ad6]; const rb = new THREE.Group(); cols.forEach((c, i) => rb.add(M(new THREE.TorusGeometry(3.6 - i * .22, .11, 4, 24, Math.PI), glowM(c), 0, 0, 0))); rb.position.set(0, .3, 3.2); ps.push(rb);
      const mm = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .45, depthWrite: false }); const mist = [0, 1, 2].map(i => M(S(1, 10, 6), mm, -1.5 + i * 1.5, .6, 3.2 + (i - 1), { s: [2.4, .5, 1.6] })); mist.forEach(m => m.castShadow = false); this.mist = mist; ps.push(...mist);
      ps.push(at(grp(M(C(.1, .1, 2, 6), wood2, 0, 1, 0), M(new THREE.TorusGeometry(.9, .06, 4, 12, Math.PI), wood, 0, 2, 0, { rz: -Math.PI / 2 }), M(C(.02, .02, 1.8, 4), glowM(0xf6e04a), 0, 2, 0)), 4.6, 0, 1.4)); return ps; },
    act(h, dt, T) { (h.dec.mist || []).forEach((m, i) => { m.position.x = -1.5 + i * 1.5 + Math.sin(T * .4 + i) * .8; }); h.fam.forEach((d, i) => { const a = T * .25 + i * Math.PI; goTo(d, V(Math.cos(a) * 4.6, 0, 3.2 + Math.sin(a) * 4.2), h, dt, 2); });
      if (beat(h, T, 11)) h.say('Tell the truth, and you can see the truth.'); } },
  // Lesson 14: a helper school: a road with a crossing and a traffic light that turns red and green
  L14: { build() { const ps = []; ps.push(M(B(9, .06, 2.4), std(0x5a5a5e), 0, .16, 3.6)); for (let i = 0; i < 5; i++) ps.push(M(B(.4, .07, 2.2), WHITE, -1.6 + i * .8, .19, 3.6));
      const lightR = M(S(.25, 10, 8), std(0x5a1a1a), 0, 3.4, 0), lightG = M(S(.25, 10, 8), std(0x1a4a1a), 0, 2.8, 0); ps.push(at(grp(M(C(.1, .12, 3.6, 6), DARK, 0, 1.8, 0), M(B(.7, 1.4, .5), DARK, 0, 3.1, 0), lightR, lightG), 3.2, 0, 2.2)); this.r = lightR; this.gl = lightG;
      ps.push(at(grp(M(B(.15, 1, .15), wood2, 0, .5, 0), M(new THREE.TorusGeometry(.4, .06, 4, 10), std(0xd8443a), 0, 1.1, 0)), -4, 0, 2), at(grp(M(B(1.6, .6, .1), wood, 0, .9, 0)), -4.2, 0, 5)); return ps; },
    act(h, dt, T) { const green = (T % 8) > 4; const dc = h.dec; if (dc.r) { dc.r.material = green ? std(0x5a1a1a) : glowM(0xff3a2a); dc.gl.material = green ? glowM(0x4aff6a) : std(0x1a4a1a); }
      h.fam.forEach((d, i) => { const z = green ? 5.4 : 1.6; goTo(d, V(-1 + i * 1.6, 0, green ? (((T % 16) > 8) ? 1.6 : 5.6) : z), h, dt, 2.2); }); if (beat(h, T, 8, .5)) h.say('Green light! Now we cross.'); } },

  // ---- Science Island
  sci1: { build() { const ps = []; ps.push(grp(M(B(5, .25, 1.8), wood, 0, 1.2, 3), ...[[-2.3, 2.3], [2.3, 2.3], [-2.3, 3.7], [2.3, 3.7]].map(([x, z]) => M(B(.18, 1.2, .18), wood2, x, .6, z))));
      const foods = [['egg', M(S(.3, 10, 8), WHITE, 0, 0, 0, { s: [1, 1.3, 1] })], ['meat', grp(M(S(.35, 8, 6), std(0xa0522d)), M(C(.06, .06, .5, 5), WHITE, .35, 0, 0, { rz: 1.2 }))], ['rice', grp(M(new THREE.SphereGeometry(.4, 10, 6, 0, 6.3, 0, 1.6), std(0x3f6fb0), 0, 0, 0, { rx: Math.PI }), M(S(.33, 8, 6), WHITE, 0, .08, 0, { s: [1, .5, 1] }))],
        ['carrot', M(K(.16, .8, 6), std(0xf07a2a), 0, 0, 0, { rz: 1.4 })], ['milk', grp(M(C(.22, .22, .7, 10), WHITE), M(C(.1, .14, .2, 8), WHITE, 0, .44, 0))], ['spinach', M(new THREE.IcosahedronGeometry(.35, 0), GREEN)]];
      foods.forEach(([, m], i) => { m.position.set(-2 + i * .8, 1.6, 3); ps.push(m); }); ps.push(M(C(1.2, 1.2, .1, 16), std(0xd8443a), 0, .17, 5.6)); return ps; },
    act(h, dt, T) { h.fam.forEach((d, i) => { standAt(d, V(-1.4 + i * 2.6, 0, 5.2), V(-1.4 + i * 2.6, 0, 3), h, dt); d.add.neckPitch = Math.max(0, Math.sin(T * 2 + i)) * .5; }); if (beat(h, T, 9)) h.say('Proteins help us grow!'); } },
  sci2: { build() { const ps = []; const tooth = (kind) => { const g = new THREE.Group(); g.add(M(C(.45, .3, 1.2, 8), WHITE, 0, .6, 0)); if (kind === 'incisor') g.add(M(B(.9, .9, .3), WHITE, 0, 1.6, 0)); else if (kind === 'canine') g.add(M(K(.45, 1.3, 8), WHITE, 0, 1.8, 0)); else g.add(M(C(.55, .5, .8, 8), WHITE, 0, 1.5, 0), ...(kind === 'molar' ? [-1, 1].flatMap(a => [-1, 1].map(b => M(S(.2, 6, 4), WHITE, a * .25, 1.95, b * .25))) : [M(S(.22, 6, 4), WHITE, -.2, 1.95, 0), M(S(.22, 6, 4), WHITE, .2, 1.95, 0)])); return g; };
      ['incisor', 'canine', 'premolar', 'molar'].forEach((k, i) => { const t = tooth(k); t.position.set(-3.3 + i * 2.2, .1, 2); t.scale.setScalar(1.15); ps.push(t); });
      ps.push(at(grp(M(B(.18, 2.6, .18), std(0x4ab0d8), 0, 0, 0), M(B(.5, .5, .3), WHITE, 0, 1.4, .1)), 3.4, 1.6, 4.4, .3)); ps.push(M(C(.4, .4, 1, 10), std(0x8ad0ff, { transparent: true, opacity: .7 }), 4.4, .5, 4.6)); return ps; },
    act(h, dt, T) { standAt(h.fam[0], V(-1, 0, 4.6), V(1, 0, 4.6), h, dt); const open = Math.max(0, Math.sin(T * 1.3)); h.fam[0].add.headPitch = -open * .45; if (h.fam[1]) { standAt(h.fam[1], V(1.6, 0, 4.6), V(-1, 0, 4.6), h, dt); h.fam[1].add.headYaw = Math.sin(T * 9) * .25 * open; }
      if (beat(h, T, 10)) h.say(['Incisors cut!', 'Canines tear!', 'Molars grind!'][Math.floor(T / 10) % 3]); } },
  sci3: { build() { const ps = []; ps.push(grp(...[0, 1, 2, 3, 4, 5, 6].map(i => M(new THREE.DodecahedronGeometry(.45, 0), stone, Math.cos(i * .9) * 1.4, .25, 3 + Math.sin(i * .9) * 1.4))));
      ps.push(M(C(1.2, 1.2, .2, 16), new THREE.MeshStandardMaterial({ color: 0x6ac0f0, roughness: .1, emissive: 0x1a5a8a, emissiveIntensity: .5 }), 0, .4, 3)); const spout = M(C(.25, .32, 1.8, 8), stone, 0, .9, 3); ps.push(spout);
      const jet = M(K(.35, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: .7 }), 0, 2.2, 3, { rx: Math.PI }); this.jet = jet; ps.push(jet);
      ps.push(at(grp(M(new THREE.DodecahedronGeometry(1.2, 0), stone2, 0, .8, 0), M(B(.25, 1.8, .2), std(0x4ab0d8), .6, 1.9, .5, { rz: .3 }), M(B(.5, .5, .25), WHITE, .85, 2.75, .5)), -3.6, 0, 3)); return ps; },
    act(h, dt, T) { if (h.dec.jet) h.dec.jet.scale.y = 1 + Math.sin(T * 8) * .15; h.fam.forEach((d, i) => { standAt(d, V(Math.cos(i * 2.4 + .5) * 2.6, 0, 3 + Math.sin(i * 2.4 + .5) * 2.6), V(0, 0, 3), h, dt); d.add.neckPitch = Math.max(0, Math.sin(T * 1.6 + i)) * .6; }); if (beat(h, T, 10)) h.say('Water carries nutrients around our body!'); } },
  sci4: { build() { const ps = []; ps.push(at(grp(M(new THREE.SphereGeometry(1.3, 10, 6, 0, 6.3, 0, 1.6), std(0x8a6a3a)), M(C(.45, .45, .2, 10), DARK, 0, .5, 1.1, { rx: 1.2 })), -3.6, 0, 2.4));
      ps.push(M(C(1.4, 1.4, .1, 16), new THREE.MeshStandardMaterial({ color: 0x4fa8d8, roughness: .1 }), 0, .17, 4.2)); ps.push(M(S(.25, 8, 6), GREEN, .4, .35, 4.2));
      ps.push(at(grp(M(C(.2, .3, 3, 6), wood2, 0, 1.5, 0), M(new THREE.IcosahedronGeometry(1.4, 0), GREEN, 0, 3.6, 0), M(new THREE.TorusGeometry(.35, .15, 5, 10), std(0xa07040), .6, 3.2, .8, { rx: Math.PI / 2 })), 3.6, 0, 2.4));
      ps.push(M(C(1, 1.1, .3, 10), std(0x5a3a1e), 1.4, .15, 1.2), M(new THREE.TorusGeometry(.3, .07, 5, 10, 4), std(0xd88aa0), 1.4, .35, 1.2, { rx: Math.PI / 2 })); return ps; },
    act(h, dt, T) { const spots = [V(-2.6, 0, 3.6), V(0, 0, 5.8), V(2.6, 0, 3.6), V(1.4, 0, 2.4)]; h.fam.forEach((d, i) => goTo(d, spots[(Math.floor(T / 6) + i * 2) % 4], h, dt, 2.4)); if (beat(h, T, 9)) h.say(['Rabbits live in a burrow.', 'Frogs live in a pond.', 'Birds live in a tree.'][Math.floor(T / 9) % 3]); } },
  sci5: { build() { const ps = []; const trough = (x, label, fill) => grp(M(B(2.2, .5, 1.1), wood, 0, .25, 0), ...fill, at(grp(M(B(1.6, .7, .08), new THREE.MeshStandardMaterial({ map: textTex([label], { w: 256, h: 112, size: 64 }) }), 0, 0, 0)), 0, 1.4, -.6));
      ps.push(at(trough(0, 'Plants', [0, 1, 2, 3].map(i => M(new THREE.IcosahedronGeometry(.32, 0), GREEN, -.7 + i * .45, .65, 0))), -3, 0, 2.8));
      ps.push(at(trough(0, 'Meat', [0, 1, 2].map(i => M(S(.3, 8, 6), std(0xa0522d), -.5 + i * .5, .7, 0))), 0, 0, 2.8)); ps.push(at(trough(0, 'Both', [M(new THREE.IcosahedronGeometry(.3, 0), GREEN, -.4, .65, 0), M(S(.28, 8, 6), std(0xa0522d), .4, .7, 0)]), 3, 0, 2.8)); return ps; },
    act(h, dt, T) { const plant = isPlantEater(h.sp); h.fam.forEach((d, i) => { const x = plant ? -3 : 0; standAt(d, V(x + (i ? 1.2 : -.6), 0, 4.6 + i * .4), V(x, 0, 2.8), h, dt); d.add.neckPitch = Math.max(0, Math.sin(T * 2.2 + i)) * .55; });
      if (beat(h, T, 9)) h.say(plant ? 'We eat only plants. We are herbivores!' : 'We eat meat. We are carnivores!'); } },
  sci6: { build() { const ps = []; [-2, 0, 2].forEach(x => ps.push(grp(M(B(.12, .8, .12), WHITE, x - .7, .4, 3), M(B(.12, .8, .12), WHITE, x + .7, .4, 3), M(B(1.6, .12, .12), RED, x, .75, 3))));
      ps.push(at(grp(M(B(2.6, 2, 2.2), std(0xf0e6d0), 0, 1, 0), M(K(2.2, 1.2, 4), std(0x3f8f6a), 0, 2.6, 0, { ry: Math.PI / 4 }), M(B(.9, .9, .05), new THREE.MeshStandardMaterial({ map: textTex(['VET'], { w: 160, h: 160, size: 60, bg: '#ffffff', border: '#3f8f6a', fg: '#3f8f6a' }) }), 0, 1.3, 1.13)), 4.2, 0, 2.6));
      ps.push(at(grp(M(C(.1, .1, 1.4, 6), wood2, 0, .7, 0), M(B(1.2, .5, .08), new THREE.MeshStandardMaterial({ map: textTex(['wings · fins · legs'], { w: 384, h: 128, size: 52 }) }), 0, 1.4, 0)), -4.3, 0, 4.6)); return ps; },
    act(h, dt, T) { const d = h.fam[h.fam.length - 1]; const k = (T * .18) % 1; const x = -3.4 + k * 6.8; goTo(d, V(x, 0, 3), h, dt, 4, true); d.root.position.y += Math.abs(Math.sin(k * Math.PI * 6)) * (d.len * .18);
      if (h.fam.length > 1) standAt(h.fam[0], V(-3, 0, 5), V(0, 0, 3), h, dt); if (beat(h, T, 9)) h.say(['A rabbit hops with its legs!', 'A bat flies with its wings!', 'A seal swims with its flippers!'][Math.floor(T / 9) % 3]); } },

  // ---- Word Island grammar homes
  G1: { build() { const ps = []; [['a', [M(C(.08, .08, .9, 6), BLUE, -.3, .9, 0, { rz: .3 }), M(C(.08, .08, .9, 6), RED, .2, .9, 0, { rz: -.2 })]], ['an', [M(S(.3, 10, 8), RED, -.25, .85, 0), M(S(.26, 10, 8), WHITE, .3, .85, 0, { s: [1, 1.3, 1] })]], ['the', [M(S(.3, 10, 8), RED, 0, .85, 0)]]].forEach(([w, items], i) => {
        ps.push(at(grp(M(B(1.8, .7, 1.2), wood, 0, .35, 0), ...items, M(B(1.4, .7, .08), new THREE.MeshStandardMaterial({ map: textTex([w], { w: 256, h: 128, size: 90 }) }), 0, 1.6, -.5)), -3.2 + i * 3.2, 0, 3.4)); });
      ps.push(at(grp(M(C(.08, .08, 1.6, 5), wood2, 0, .8, 0), M(B(2.4, .9, .08), new THREE.MeshStandardMaterial({ map: textTex(['an + a, e, i, o, u'], { w: 512, h: 160, size: 64 }) }), 0, 1.7, 0)), 4.6, 0, 5.6)); return ps; },
    act(h, dt, T) { const k = Math.floor(T / 4) % 3; h.fam.forEach((d, i) => standAt(d, V(-3.2 + ((k + i) % 3) * 3.2, 0, 5.6 + i * .6), V(-3.2 + ((k + i) % 3) * 3.2, 0, 3.4), h, dt)); if (beat(h, T, 4)) h.say(['a pen, a pig, a cat', 'an apple, an egg, an owl', 'There is an apple. THE apple is red!'][k]); } },
  G2: { build() { const ps = []; ps.push(at(grp(M(C(1, 1, 2.2, 14), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: .45 }), 0, 1.1, 0), M(C(.95, .95, 1.4, 14), std(0xf6a821, { transparent: true, opacity: .85 }), 0, .75, 0), M(B(1.6, .6, .08), new THREE.MeshStandardMaterial({ map: textTex(['How much?'], { w: 320, h: 120, size: 60 }) }), 0, 2.7, 0)), -2.8, 0, 3.4));
      ps.push(at(grp(M(C(1.2, .9, .9, 14), std(0xa07040), 0, .45, 0), ...Array.from({ length: 9 }, (_, i) => M(S(.28, 8, 6), RED, Math.cos(i * .7) * .6, 1 + (i % 3) * .2, Math.sin(i * .7) * .6)), M(B(1.6, .6, .08), new THREE.MeshStandardMaterial({ map: textTex(['How many?'], { w: 320, h: 120, size: 60 }) }), 0, 2.4, -.8)), 2.8, 0, 3.4)); return ps; },
    act(h, dt, T) { const k = Math.floor(T / 5) % 2; h.fam.forEach((d, i) => standAt(d, V((k ? 2.8 : -2.8) + (i ? 1.6 : -1.2), 0, 5.6), V(k ? 2.8 : -2.8, 0, 3.4), h, dt)); if (beat(h, T, 5)) h.say(k ? 'How many apples? There are a lot of apples!' : 'How much juice? There is some juice.'); } },
  G3: { build() { const ps = []; const words = ['never', 'sometimes', 'often', 'usually', 'always'];
      const dial = grp(M(C(2.2, 2.2, .15, 24, 1, false, 0, Math.PI), std(0xfff6e0), 0, 0, 0, { rx: Math.PI / 2 })); words.forEach((w, i) => { const a = Math.PI - i * Math.PI / 4; const t = M(B(1.1, .32, .05), new THREE.MeshStandardMaterial({ map: textTex([w], { w: 256, h: 80, size: 52, bg: '#ffffff', border: '#ffffff' }) }), Math.cos(a) * 1.65, Math.sin(a) * 1.65, .1); t.rotation.z = a - Math.PI / 2; dial.add(t); });
      const needle = grp(M(B(.1, 1.5, .06), RED, 0, .75, .15)); dial.add(needle); this.needle = needle; ps.push(at(grp(dial, M(C(.1, .1, 2, 5), wood2, -2.4, -1, 0), M(C(.1, .1, 2, 5), wood2, 2.4, -1, 0)), -1.6, 2.2, 3));
      ps.push(at(grp(M(B(3, .8, .08), new THREE.MeshStandardMaterial({ map: textTex(['swimming · riding · writing'], { w: 640, h: 160, size: 60 }) }), 0, 1.4, 0), M(C(.08, .08, 1.4, 5), wood2, -1.3, .7, 0), M(C(.08, .08, 1.4, 5), wood2, 1.3, .7, 0)), 3.6, 0, 5)); return ps; },
    act(h, dt, T) { const k = Math.floor(T / 4) % 5; if (h.dec.needle) h.dec.needle.rotation.z = angLerp(h.dec.needle.rotation.z, Math.PI / 2 - k * Math.PI / 4, Math.min(1, dt * 4)); sitFacing(h, [[-2.6, 0, 6], [.4, 0, 6.2]], V(-1.6, 0, 3), dt);
      if (beat(h, T, 4)) h.say(['I never eat rocks.', 'I sometimes swim.', 'I often run.', 'I usually nap after lunch.', 'I always brush my teeth.'][k]); } },
  // ---- Number Island
  N1: { build() { const ps = []; const fr = grp(M(B(4.2, .15, .15), wood, 0, 2.6, 0), M(B(4.2, .15, .15), wood, 0, .4, 0), M(B(.15, 2.4, .15), wood, -2.1, 1.5, 0), M(B(.15, 2.4, .15), wood, 2.1, 1.5, 0)); const beads = [];
      for (let r = 0; r < 4; r++) { fr.add(M(C(.03, .03, 4.1, 4), DARK, 0, .8 + r * .5, 0, { rz: Math.PI / 2 })); for (let b = 0; b < 10; b++) { const bd = M(S(.15, 8, 6), [RED, GOLD, BLUE, GREEN][r], -1.8 + b * .22, .8 + r * .5, 0); fr.add(bd); beads.push({ m: bd, r, b }); } }
      this.beads = beads; ps.push(at(fr, 0, 0, 3.4)); ps.push(at(grp(M(B(2.6, 1.2, .1), std(0x2a4a3a)), M(B(2.2, .5, .02), new THREE.MeshStandardMaterial({ map: textTex(['21 × 4 = 84'], { w: 384, h: 96, size: 60, bg: '#2a4a3a', border: '#2a4a3a', fg: '#ffffff' }) }), 0, 0, .06)), 4.4, 1.6, 4.4)); return ps; },
    act(h, dt, T) { (h.dec.beads || []).forEach(o => { const on = o.b < 2 + ((Math.floor(T / 2) + o.r) % 3); o.m.position.x = lerp(o.m.position.x, on ? -1.8 + o.b * .22 : .2 + o.b * .18, Math.min(1, dt * 5)); }); sitFacing(h, [[-1.5, 0, 6.2], [1.5, 0, 6]], V(0, 0, 3.4), dt); if (beat(h, T, 6)) h.say(mathLine('mul')); } },
  N2: { build() { const ps = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) ps.push(M(B(.9, .9, .9), [wood, std(0xc8925a)][(r + c) % 2], -1.5 + c * 1, .45 + r * .92, 3.4)); ps.push(at(grp(M(B(1.8, .7, .08), new THREE.MeshStandardMaterial({ map: textTex(['3 × 4 = 12'], { w: 320, h: 120, size: 60 }) }), 0, 1.4, 0), M(C(.08, .08, 1.4, 5), wood2, 0, .7, -.05)), 3.4, 0, 5.2)); return ps; },
    act(h, dt, T) { sitFacing(h, [[-2.6, 0, 6], [-.6, 0, 6.4]], V(0, 0, 3.4), dt); if (beat(h, T, 6)) h.say(mathLine('mulbig')); } },
  N3: { build() { const ps = []; ps.push(grp(M(B(5, .25, 1.6), wood, 0, 1.1, 3.4), ...[[-2.3, 2.7], [2.3, 2.7], [-2.3, 4.1], [2.3, 4.1]].map(([x, z]) => M(B(.18, 1.1, .18), wood2, x, .55, z))));
      for (let i = 0; i < 4; i++) ps.push(at(grp(M(C(.5, .4, .4, 10), std(0xa07040), 0, 0, 0), ...[0, 1, 2].map(k => M(S(.16, 6, 4), [RED, GOLD, GREEN][i % 3], Math.cos(k * 2) * .2, .25, Math.sin(k * 2) * .2))), -1.8 + i * 1.2, 1.45, 3.4)); return ps; },
    act(h, dt, T) { standAt(h.fam[0], V(0, 0, 5.4), V(0, 0, 3.4), h, dt); if (h.fam[1]) goTo(h.fam[1], V(-2 + ((T * .5) % 4), 0, 6.4), h, dt, 2); if (beat(h, T, 7)) h.say(mathLine('mulword')); } },
  N4: { build() { const ps = []; for (let i = 0; i < 4; i++) ps.push(at(grp(M(C(.7, .55, .6, 12), std(0xa07040), 0, .3, 0), ...[0, 1, 2].map(k => M(S(.2, 8, 6), RED, (k - 1) * .3, .7, 0))), -3 + i * 2, 0, 3.4));
      ps.push(at(grp(M(B(2.2, .7, .08), new THREE.MeshStandardMaterial({ map: textTex(['12 ÷ 4 = 3'], { w: 320, h: 120, size: 60 }) }), 0, 1.4, 0), M(C(.08, .08, 1.4, 5), wood2, 0, .7, -.05)), 3.8, 0, 5.6)); return ps; },
    act(h, dt, T) { h.fam.forEach((d, i) => goTo(d, V(-3 + ((Math.floor(T / 2.5) + i * 2) % 4) * 2, 0, 5), h, dt, 2.4)); if (beat(h, T, 6)) h.say(mathLine('div')); } },
  N5: { build() { const ps = []; for (let i = 0; i < 4; i++) ps.push(at(grp(M(C(.7, .55, .6, 12), std(0xa07040), 0, .3, 0), ...[0, 1].map(k => M(S(.2, 8, 6), RED, (k - .5) * .35, .7, 0))), -3.4 + i * 1.9, 0, 3.4));
      ps.push(at(grp(M(C(.45, .5, .6, 8), wood2, 0, .3, 0), M(S(.22, 8, 6), RED, 0, .8, 0), M(B(.9, .45, .06), new THREE.MeshStandardMaterial({ map: textTex(['R1'], { w: 160, h: 80, size: 60 }) }), 0, 1.4, 0)), 4.2, 0, 4.4));
      ps.push(at(grp(M(B(2.4, .7, .08), new THREE.MeshStandardMaterial({ map: textTex(['9 ÷ 4 = 2 R1'], { w: 384, h: 120, size: 60 }) }), 0, 1.4, 0), M(C(.08, .08, 1.4, 5), wood2, 0, .7, -.05)), -3.6, 0, 6)); return ps; },
    act(h, dt, T) { const d = h.fam[h.fam.length - 1]; standAt(d, V(3.2, 0, 5.4), V(4.2, 0, 4.4), h, dt); if (h.fam.length > 1) standAt(h.fam[0], V(0, 0, 5.6), V(0, 0, 3.4), h, dt); if (beat(h, T, 6)) h.say(mathLine('rem')); } },
  N6: { build() { const ps = []; ps.push(at(grp(M(B(3.4, 2, .12), std(0x2a4a3a)), M(B(3.6, .15, .3), wood, 0, -1.05, .1), M(B(3, .6, .02), new THREE.MeshStandardMaterial({ map: textTex(['85 ÷ 4 = 21 R1'], { w: 512, h: 110, size: 64, bg: '#2a4a3a', border: '#2a4a3a', fg: '#ffffff' }) }), 0, .35, .07),
        M(B(3, .6, .02), new THREE.MeshStandardMaterial({ map: textTex(['21 × 4 + 1 = 85'], { w: 512, h: 110, size: 64, bg: '#2a4a3a', border: '#2a4a3a', fg: '#ffe08a' }) }), 0, -.4, .07), M(B(.12, 2.2, .12), wood2, -1.6, -1.6, 0), M(B(.12, 2.2, .12), wood2, 1.6, -1.6, 0)), 0, 2.7, 3.2));
      for (let i = 0; i < 4; i++) ps.push(at(grp(M(C(.5, .4, .45, 10), std(0xa07040), 0, .22, 0)), -3.6 + i * 2.4, 0, 5.6)); return ps; },
    act(h, dt, T) { sitFacing(h, [[-2, 0, 6.8], [2, 0, 7]], V(0, 0, 3.2), dt); if (beat(h, T, 7)) h.say(mathLine(Math.random() < .5 ? 'rem' : 'mulword')); } },
};
// Word Island: every home is a nest with the lesson's four words on standing stones around it
function wordDecor(words) { return { build() { const ps = []; ps.push(M(new THREE.TorusGeometry(1.4, .5, 6, 14), std(0xa07040), 0, .4, 3.4, { rx: Math.PI / 2 }));
    ps.push(M(S(.55, 10, 8), std(0xf6efe0), -.3, .8, 3.4, { s: [1, 1.3, 1] }), M(S(.5, 10, 8), std(0xe8f0ff), .4, .75, 3.2, { s: [1, 1.3, 1] }));
    const n = words.length, sw = n > 5 ? 1.6 : 2.2, span = Math.min(2.6, .62 * (n - 1));
    const stones = words.map((w, i) => { const a = n > 1 ? -span / 2 + i * span / (n - 1) : 0; const tex = textTex([w], { w: 384, h: 192, bg: '#d8d0c0', border: '#8e8678', size: 74 });
      const st = M(B(sw, 1.1, .3), [stone, stone, stone, stone, new THREE.MeshStandardMaterial({ map: tex, emissive: 0x000000 }), stone], Math.sin(a) * 5, .9, 3.4 - Math.cos(a) * 2.8); st.rotation.y = -a * .5; return st; });
    this.stones = stones; ps.push(...stones); return ps; },
  act(h, dt, T) { const st = h.dec.stones || []; const k = Math.floor(T / 3) % st.length; st.forEach((s, i) => { s.material[4].emissive.setHex(i === k ? 0x5a4a10 : 0x000000); });
    h.fam.forEach((d, i) => { const s = st[(k + i * 2) % st.length]; if (s) goTo(d, s.position.clone().add(V(0, 0, 1.6)).setY(0), h, dt, 3); }); if (beat(h, T, 3 * st.length)) h.say(words.join(' · ')); } }; }
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function mathLine(kind) { for (;;) { if (kind === 'div' || kind === 'rem') { const d = rint(2, 9), q = rint(10, 30), r = kind === 'rem' ? rint(1, d - 1) : 0, x = q * d + r; if (x > 99) continue; return `${x} ÷ ${d} = ${q}${r ? ' R' + r : ''}!`; }
    const n = kind === 'mulbig' ? rint(5, 9) : rint(2, 4), t = rint(2, 9), o = rint(0, 3); if (o * n > 9 || t * n < 10) continue; const a = t * 10 + o;
    return kind === 'mulword' ? `${n} nests with ${a} eggs each: ${a} × ${n} = ${a * n} eggs!` : `${a} × ${n} = ${a * n}!`; } }
function checker() { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 16; const c = cv.getContext('2d'); for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(i * 4, j * 4, 4, 4); } const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; return t; }

// ---------- moving the family around the home (positions are in the home's own space)
function toW(h, p) { return h.g.localToWorld(p.clone()).setY(0); }
function goTo(d, pLocal, h, dt, speed = 3, loop = false) { const w = toW(h, pLocal); const v = flat(w).sub(flat(d.root.position)); const dist = v.length();
  if (dist > .4) { d.root.rotation.y = angLerp(d.root.rotation.y, yawOf(v), Math.min(1, dt * (loop ? 8 : 4))); d.root.position.addScaledVector(v.normalize(), Math.min(dist, speed * dt)); d.base = speed > 5 ? 'run' : 'walk'; d.speed = clamp(speed / (d.len * .9), .6, 1.4); }
  else d.base = 'idle'; d.root.position.y = groundY(d.root.position.x, d.root.position.z); }
function standAt(d, pLocal, lookLocal, h, dt) { goTo(d, pLocal, h, dt, 2.5); if (d.base === 'idle') { const v = flat(toW(h, lookLocal)).sub(flat(d.root.position)); d.root.rotation.y = angLerp(d.root.rotation.y, yawOf(v), Math.min(1, dt * 3)); } }
function sitFacing(h, spots, look, dt) { h.fam.forEach((d, i) => standAt(d, V(...spots[i % spots.length]), look, h, dt)); }
function beat(h, T, every, off = 0) { const n = Math.floor((T - off * every + h.seed) / every); if (n !== h.beats) { const first = h.beats == null; h.beats = n; return !first; } return false; }

// ---------- the home
const SIZE = { apato: 1.5, trex: 1.25, stego: 1.15 };
export function makeHome({ tp, spot, sp, words }) {
  const g = new THREE.Group(); g.position.copy(spot.p); g.rotation.y = spot.yaw; KIT.scene.add(g); g.updateMatrixWorld(true); const spc = SPECIES[sp] || SPECIES.tri, big = SIZE[spc.model] || 1;
  const h = { tp, g, sp, stage: 0, fam: [], seed: rand() * 20, beats: null, pieces: [[], [], [], []], dec: null };
  // the plot: a patch of dirt that turns to grass at one star
  const dirt = M(C(7.6, 7.8, .2, 24), std(0x9a7a52), 0, .02, 0); dirt.receiveShadow = true; g.add(dirt); h.dirt = dirt;
  // stage 0: the raiders' mess (8 pieces of junk); they disappear one per right answer
  const junk = [];
  for (let i = 0; i < 3; i++) junk.push(M(B(1.2, 1, 1.2), wood, 0, .45, 0, { rz: rand() * .8, ry: rand() * 3 }));
  junk.push(M(new THREE.DodecahedronGeometry(.8, 0), stone2, 0, .4, 0), M(new THREE.DodecahedronGeometry(.6, 0), stone2, 0, .3, 0));
  junk.push(grp(...[0, 1, 2, 3, 4].map(i => M(C(.06, .06, 3, 4), std(0x3a3a3e, { metalness: .6, roughness: .5 }), i * .5 - 1, 0, 0))), grp(M(C(.1, .1, 3, 5), wood2, 0, 1, 0, { rz: .5 }), M(new THREE.PlaneGeometry(1.2, 1.6), new THREE.MeshStandardMaterial({ color: 0x8e2418, side: THREE.DoubleSide }), .6, 1.8, 0, { rz: .7 })), grp(...[0, 1, 2].map(i => M(B(2.4, .15, .4), wood2, 0, .1 + i * .16, i * .3 - .3, { ry: i * .5 }))));
  junk.forEach((j, i) => { const a = i / 8 * Math.PI * 2 + .3, r = 2 + (i % 3) * 1.6; j.position.x = Math.cos(a) * r; j.position.z = Math.sin(a) * r; if (i === 5) { j.rotation.z = Math.PI / 2; j.position.y = .4; } g.add(j); }); h.pieces[0] = junk;
  // stage 1: a fence of 8 posts with rails, open at the front
  const posts = []; for (let i = 0; i < 8; i++) { const a = Math.PI / 2 + .55 + i * (Math.PI * 2 - 1.1) / 7, x = Math.cos(a) * 7, z = Math.sin(a) * 7; const pg = grp(M(C(.16, .2, 1.8, 6), wood2, 0, .9, 0));
    if (i < 7) { const a2 = Math.PI / 2 + .55 + (i + 1) * (Math.PI * 2 - 1.1) / 7, x2 = Math.cos(a2) * 7, z2 = Math.sin(a2) * 7; const L = Math.hypot(x2 - x, z2 - z); [.7, 1.4].forEach(y => { const rl = M(B(.1, .14, L), wood, (x2 - x) / 2, y, (z2 - z) / 2); rl.rotation.y = Math.atan2(x2 - x, z2 - z); pg.add(rl); }); }
    pg.position.set(x, 0, z); g.add(pg); posts.push(pg); } h.pieces[1] = posts;
  // stage 2: the den (8 pieces) at the back of the plot. Word Island families get a big woven nest instead of a hut
  const den = new THREE.Group(); den.position.set(0, 0, -3.6); den.scale.setScalar(big); g.add(den); const wall = std(tp.startsWith('sci') ? 0xf0e6d0 : tp.startsWith('N') ? 0xe0dcef : 0xc8925a), roof = std(tp.startsWith('sci') ? 0x3f8f6a : /^[WG]/.test(tp) ? 0xd88aa0 : tp.startsWith('N') ? 0x4a6ad6 : 0xc9a24a);
  if (tp.startsWith('W')) { const parts = [M(C(3, 3.2, .3, 16), std(0xa07040), 0, .15, 0)]; for (let i = 0; i < 4; i++) parts.push(M(new THREE.TorusGeometry(2.9 - i * .08, .35, 5, 16), std([0xa07040, 0x8a5a32][i % 2]), 0, .5 + i * .5, 0, { rx: Math.PI / 2 }));
    parts.push(M(S(.9, 10, 8), std(0xf6efe0), -1, 1, .4, { s: [1, 1.3, 1] }), M(S(.8, 10, 8), std(0xe8f0ff), 1, .9, -.3, { s: [1, 1.3, 1] }), M(new THREE.TorusGeometry(3, .12, 4, 20), std(0xf2c94a), 0, 2.6, 0, { rx: Math.PI / 2 })); parts.forEach(p => den.add(p)); h.pieces[2] = parts; }
  else { const parts = [M(C(3.2, 3.3, .35, 16), stone, 0, .17, 0)]; [[-Math.PI * .1, Math.PI * .7], [Math.PI * .6, Math.PI * .8], [Math.PI * 1.4, Math.PI * .5]].forEach(([s0, len]) => { const w = M(new THREE.CylinderGeometry(3, 3, 2.6, 16, 1, true, s0 + Math.PI / 2, len), wall, 0, 1.6, 0); w.material = wall.clone(); w.material.side = THREE.DoubleSide; parts.push(w); });
    parts.push(M(K(3.9, 2.4, 16), roof, 0, 4.1, 0)); parts.push(M(new THREE.TorusGeometry(.95, .14, 5, 10, Math.PI), wood2, 0, 1.6, 2.95)); parts.push(grp(M(B(1.2, .35, .4), wood, -2, 1.5, 2.3, { ry: -.6 }), ...[0, 1, 2].map(i => M(S(.18, 6, 4), std([0xff7fa0, 0xffd84a, 0xffffff][i]), -2.4 + i * .4, 1.8, 2.5, { ry: -.6 }))));
    parts.push(M(C(.25, .3, 1.4, 6), stone2, 1.6, 4.4, -1)); parts.forEach(p => den.add(p)); h.pieces[2] = parts; }
  const plaque = M(B(2.4, .7, .1), new THREE.MeshStandardMaterial({ map: textTex([spc.name + ' family'], { w: 512, h: 150, size: 60 }) }), 0, tp.startsWith('W') ? 3.2 : 2.9, 3.1); den.add(plaque); h.pieces[2].push(plaque);
  // stage 3: the lesson's decorations
  const D = tp.startsWith('W') ? wordDecor(words || []) : DECOR[tp]; h.dec = Object.create(D); h.pieces[3] = h.dec.build ? h.dec.build.call(h.dec) : []; h.pieces[3].forEach(p => g.add(p));
  { const lp = g.localToWorld(V(5.2, 0, 4.8)); lp.y = groundY(lp.x, lp.z); h.lantern = lantern(lp, false); }
  // the sign at the front
  const sp0 = g.localToWorld(V(-4.6, 0, 7.6)); sp0.y = groundY(sp0.x, sp0.z); h.sign = signBoard(sp0, spot.yaw, [TITLES[tp], '☆☆☆'], { size: 54 }); h.signPos = sp0;
  h.front = g.localToWorld(V(0, 0, 10.5)); h.front.y = groundY(h.front.x, h.front.z);
  // a tent for a family that comes home before the den is built
  h.tent = grp(M(K(2.2, 2.6, 4), std(0xd8c49a, { side: THREE.DoubleSide }), 0, 1.3, 0, { ry: Math.PI / 4 })); const tp0 = g.localToWorld(V(8.5, 0, -2)); h.tent.position.set(tp0.x, groundY(tp0.x, tp0.z), tp0.z); h.tent.visible = false; KIT.scene.add(h.tent);
  // speech bubble over the home
  h.bub = bubble(''); h.bub.position.copy(g.localToWorld(V(0, 7.5 * big, 0))); KIT.scene.add(h.bub); let bubT = 0;
  h.say = (t) => { const nt = textTex([t], { w: 1024, h: 180, bg: '#ffffff', border: '#3a2412', size: 66 }); h.bub.material.map.dispose(); h.bub.material.map = nt; h.bub.material.needsUpdate = true; h.bub.visible = true; bubT = 3.2; };
  h.updateBubble = dt => { if (bubT > 0) { bubT -= dt; if (bubT <= 0) h.bub.visible = false; } };
  // show stage `st` fully built, plus `n` of 8 steps toward the next one
  h.show = (st, n = 0) => { h.stage = st; const next = st + 1, k = n / 8;
    h.pieces[0].forEach((p, i) => p.visible = st === 0 && !(next === 1 && i < n));
    h.pieces[1].forEach((p, i) => p.visible = st >= 1 || (next === 1 && i < Math.round(k * h.pieces[1].length)));
    h.pieces[2].forEach((p, i) => p.visible = st >= 2 || (next === 2 && i < Math.round(k * h.pieces[2].length)));
    h.pieces[3].forEach((p, i) => p.visible = st >= 3 || (next === 3 && i < Math.round(k * h.pieces[3].length)));
    h.dirt.material.color.set(st >= 1 ? 0x8cbf5a : 0x9a7a52); h.lantern.light(st >= 3);
    h.sign.setText([TITLES[tp], '★'.repeat(st) + '☆'.repeat(3 - st)], { size: 54 }); };
  // pieces that just appeared pop in
  h.all = () => h.pieces.flat();
  h.show(0); return h;
}
// the family moves in: parent (and a baby) stand in the home, or in the tent until it is built
export function placeFamily(h, fam) { h.fam = fam; const inHome = h.stage >= 1; h.tent.visible = !inHome && fam.length > 0;
  fam.forEach((d, i) => { const p = inHome ? h.g.localToWorld(V(i ? 2 : -2, 0, 1)) : h.tent.position.clone().add(V(i ? 2.5 : -2.5, 0, 2)); p.y = groundY(p.x, p.z); d.root.position.copy(p); d.root.rotation.y = h.g.rotation.y; }); }
export function actHome(h, dt, T) { if (!h.fam.length) return; if (h.stage >= 3 && h.dec.act) h.dec.act.call(h.dec, h, dt, T);
  else if (h.stage >= 1) h.fam.forEach((d, i) => { const a = T * .2 + i * 3 + h.seed; goTo(d, V(Math.cos(a) * 3, 0, 1.5 + Math.sin(a) * 2.5), h, dt, 1.6); });
  else h.fam.forEach(d => { d.base = 'idle'; }); h.updateBubble(dt); }
