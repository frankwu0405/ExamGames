// Episode 8 — The Chase. Clear blue sea after the fog, a long run toward a rocky beach with green hills behind it.
// A swarm of swordfish (Quaternius CC0 model, restyled) with glowing gems on their foreheads leaps across the water after the boat.
// At the end of the run: the big rock at the water's edge, the soft sand, and the shadow.
import { THREE, builder, onTick, toon, scene, tween } from './gfx.js';
import { rockMat, lumpy, water, loader, PROPS, crysMat, INK, setSeed, rnd, load } from './props.js';
import { glowSprite, cloudTex } from './effects.js';
import { cartBoat } from './sets4.js';
import { newWorld } from './gfx.js';
import { clone as skClone } from 'three/examples/jsm/utils/SkeletonUtils.js';

const rr = (a, b) => a + rnd() * (b - a);
export const CRASH_Z = -236;            // the big rock at the water's edge
export const SAND_Y = 0.32;
const SKY = 0x8FD0F2, FOGC = 0xCFEAF5;

// one swordfish model, loaded once (with its swim animation)
let FISH = null;
const fishSrc = () => FISH || (FISH = new Promise(res => loader.load(PROPS.base + 'q/swordfish.glb', g => res(g), undefined, () => res(null))));
const FISH_MATS = { Swordfish_Light: 0xDCE8F0, Swordfish_Main: 0x3368A6, Swordfish_Dark: 0x1E3A63, Eyes: 0x151A2C };
const gemGeo = new THREE.OctahedronGeometry(0.22, 0);
function makeFish(gltf, { animate = true } = {}) {
  const root = new THREE.Group(), body = skClone(gltf.scene); root.add(body);
  body.traverse(o => { if (o.isMesh) { const c = FISH_MATS[o.material.name]; o.material = toon(c == null ? 0x3368A6 : c); o.frustumCulled = false; o.castShadow = false; } });
  // the gem on its forehead (model units: the nose points along +z; the head is about z = +1)
  const gem = new THREE.Mesh(gemGeo, crysMat(0x7FE9FF)); gem.position.set(0, 1.05, 0.85); gem.scale.set(1.6, 2.0, 1.2); root.add(gem);
  const ink = new THREE.Mesh(gemGeo, INK); ink.scale.setScalar(1.12); gem.add(ink);
  const glow = glowSprite(0x7FE9FF, 3.2, 0.95); glow.position.copy(gem.position); root.add(glow);
  let mixer = null;
  if (animate && gltf.animations.length) { mixer = new THREE.AnimationMixer(body); const clip = gltf.animations.find(a => /Swimming_Fast/.test(a.name)) || gltf.animations[0]; const act = mixer.clipAction(clip); act.time = Math.random() * clip.duration; act.timeScale = 1.6 + Math.random() * 0.5; act.play(); }
  root.userData = { mixer, glow, gem };
  return root;
}

export async function buildChase() {
  const w = newWorld({ sky: SKY, fog: [FOGC, 80, 520], ambientI: 1.7, sunI: 1.75, sunPos: [16, 26, 10] }); const b = builder(w); setSeed(88);
  scene.background = new THREE.Color(SKY);
  // ---- the sea
  const seaGeo = new THREE.PlaneGeometry(3200, 3200, 1, 1); seaGeo.rotateX(-Math.PI / 2);
  const sea = water(w, seaGeo, { deep: 0x1F7FB8, shallow: 0x56C2E2, opacity: 1, sparkle: 0.35, scale: 0.8 }); sea.position.set(0, 0, -200);
  // ---- the run: straight on from the clear water to the rocky beach (a gentle bend), ending at the rock
  const route = new THREE.CatmullRomCurve3([[0, 10], [0, -30], [-1.5, -80], [-2.5, -130], [-2, -180], [-0.6, -215], [0, CRASH_Z + 2.2]].map(([x, z]) => new THREE.Vector3(x, 0.15, z)), false, 'centripetal');
  const RL = route.getLength();
  // the open-sea chase runs on a huge circle far out from the beach, so the boat can keep racing while she answers
  const LC = new THREE.Vector3(0, 0, CRASH_Z + 150);   // (an oval in front of the island's beach: the island stays in sight the whole chase)
  const loop = new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2; return new THREE.Vector3(LC.x + Math.sin(a) * 120, 0.15, LC.z + Math.cos(a) * 70); }), true, 'centripetal');
  const loopRL = loop.getLength();
  const dAt = z => { let best = 0, bd = 1e9; for (let i = 0; i <= 800; i++) { const q = route.getPointAt(i / 800), d = Math.abs(q.z - z); if (d < bd) { bd = d; best = i / 800; } } return best * RL; };
  // ---- far hills on the horizon (the covers: low blue-green hills all round)
  [[-160, -420, 60, 22], [-40, -470, 50, 16], [90, -440, 70, 26], [220, -380, 55, 18], [-260, -300, 50, 20], [260, -150, 40, 14], [-250, -60, 40, 12]].forEach(([x, z, r, hgt]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x6E9C8C)); m.scale.y = hgt / r; m.position.set(x, -1, z); w.add(m); });
  // ---- the beach: soft sand rising out of the shallows, big gray-brown rocks on both sides, green hills behind
  const beach = new THREE.Group(); w.add(beach);
  { const sand = new THREE.Mesh(new THREE.CylinderGeometry(40, 46, 2, 40, 1), toon(0xEED8A4)); sand.scale.set(1.4, 1, 0.55); sand.position.set(0, SAND_Y - 1, CRASH_Z - 26); beach.add(sand);
    const wet = new THREE.Mesh(new THREE.CylinderGeometry(42, 48, 0.4, 40, 1), toon(0xD7BE86)); wet.scale.set(1.4, 1, 0.55); wet.position.set(0, -0.1, CRASH_Z - 25.2); beach.add(wet);
    const hill = new THREE.Mesh(new THREE.SphereGeometry(48, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x5E9E5A)); hill.scale.set(1.5, 0.42, 0.5); hill.position.set(0, -1, CRASH_Z - 58); beach.add(hill);
    const crag = rockMat(0x8D847A, 0.22, { steep: true });
    const boulder = (r, x, z, sy = 1, y = 0) => { const m = new THREE.Mesh(lumpy(r, 2, 0.3, 0.8), crag); m.position.set(x, y + r * 0.35 * sy, z); m.scale.set(1, sy, rr(0.8, 1.2)); m.rotation.y = rnd() * 6; beach.add(m); const ink = new THREE.Mesh(m.geometry, INK); ink.scale.setScalar(1.03); m.add(ink); return m; };
    // big rocks framing the cove (left and right), smaller ones scattered on the sand
    [[-14, -6, 4.2, 1.6], [-19, -14, 5.5, 1.9], [-11, -16, 3.0, 1.3], [13, -5, 3.6, 1.5], [18, -12, 5.0, 2.0], [24, -3, 3.4, 1.4], [-24, -2, 3.0, 1.2]].forEach(([x, dz, r, sy]) => boulder(r, x, CRASH_Z + dz, sy, -0.4));
    for (let i = 0; i < 14; i++) boulder(rr(0.25, 0.7), rr(-12, 12), CRASH_Z - rr(4, 20), 0.8, SAND_Y - 0.1);
    for (let i = 0; i < 10; i++) { const s = b.cone(0.12, 0.08, [0xF7C6B0, 0xFFF2E0, 0xF4A88A][i % 3], rr(-8, 8), SAND_Y + 0.02, CRASH_Z - rr(5, 16), { seg: 6, line: 0.01 }); s.rotation.x = Math.PI / 2; } }
  // ---- THE ROCK the boat smashes into: a jagged spire at the water's edge, in the middle of the way
  const rock = new THREE.Group(); rock.position.set(0, 0, CRASH_Z); w.add(rock);
  { const dark = rockMat(0x6F665E, 0.22, { steep: true });
    const add = (r, sx, sy, sz, x, y, z, ry = 0) => { const m = new THREE.Mesh(lumpy(r, 3, 0.36, 0.78), dark); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.y = ry; rock.add(m); const ink = new THREE.Mesh(m.geometry, INK); ink.scale.setScalar(1.03); m.add(ink); return m; };
    add(1.4, 1, 2.6, 1, 0.4, 2.2, -0.4, 0.3); add(1.0, 1, 2.8, 0.9, -0.9, 2.6, 0.2, 1.1); add(0.7, 1, 2.6, 0.8, 1.3, 3.4, -0.9, 2.0); add(1.5, 1.4, 0.9, 1.2, 0, 0.5, 0.6); add(1.0, 1.1, 0.8, 1, -1.8, 0.4, -0.6);
    const foam = new THREE.Mesh(new THREE.RingGeometry(2.0, 3.4, 32), new THREE.MeshBasicMaterial({ color: 0xF4F8FA, transparent: true, opacity: 0.55, depthWrite: false })); foam.rotation.x = -Math.PI / 2; foam.position.y = 0.12; rock.add(foam);
    onTick(t => { foam.material.opacity = 0.4 + Math.sin(t * 1.5) * 0.15; }); }
  // a few clouds high up
  { const ct = cloudTex(); for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ct, color: 0xFFFFFF, transparent: true, opacity: 0.9, depthWrite: false, fog: false })); const sz = rr(30, 60); s.scale.set(sz * 1.8, sz * 0.7, 1); s.position.set(rr(-300, 300), rr(60, 110), rr(-500, 50)); w.add(s); } }

  // ---- the boat and its crew (as in Episode 7: Leo front-left, Mia behind him on the right, Toby on his crate at the back)
  const B = cartBoat(w), k = B.cast;
  k.leo.g.position.set(-0.3, 0.45, 0.25); k.mia.g.position.set(0.3, 0.45, -0.15); k.toby.g.position.set(-0.28, 0.62, -0.5); k.toby.g.scale.setScalar(0.85);
  const crate = builder(B.g).box(0.5, 0.2, 0.45, 0x6E4529, -0.28, 0.5, -0.5, { line: 0.012 });
  const paddles = {}; const paddleOf = (c, name) => { const g = new THREE.Group(); c.AR.add(g); g.position.set(0, -0.44, 0.06); paddles[name] = g;
    load('q/paddle').then(src => { if (!src) return; const m = src.clone(true); const box = new THREE.Box3().setFromObject(m), ctr = box.getCenter(new THREE.Vector3()); m.position.sub(ctr); const ms = []; m.traverse(o => { if (o.isMesh) ms.push(o); }); ms.forEach(o => { o.material = toon(0xB8763F); const ink = new THREE.Mesh(o.geometry, INK); ink.scale.setScalar(1.06); o.add(ink); });
      const holder = new THREE.Group(); holder.add(m); holder.rotation.x = Math.PI / 2; holder.scale.setScalar(1.25); holder.position.y = -0.35; g.add(holder); }); g.visible = false; return g; };
  paddleOf(k.leo, 'leo'); paddleOf(k.mia, 'mia');
  // the boat's planks: the cart's own wooden boards (the swordfish knock some off; the crash throws them all)
  const cartG = B.g.children[0]; const boards = cartG.children.filter(m => m.isMesh);
  const topBoards = boards.filter(m => m.position.y > 0.8 && m.position.y < 0.9);
  // ---- the gem (the little blue shard from Episode 7), very bright now
  const gem = new THREE.Group(); w.add(gem); gem.visible = false;
  load('q/gem-blue').then(src => { const m = src ? src.clone(true) : new THREE.Mesh(new THREE.OctahedronGeometry(0.5), toon(0)); const box = new THREE.Box3().setFromObject(m), sz = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3()); m.position.sub(ctr);
    const ms = []; m.traverse(o => { if (o.isMesh) ms.push(o); }); ms.forEach(o => { o.material = toon(0x8FE6FF, { emissive: 0x2AA8E8, emissiveIntensity: 0.9 }); const ink = new THREE.Mesh(o.geometry, INK); ink.scale.setScalar(1.08); o.add(ink); });
    const hold = new THREE.Group(); hold.add(m); hold.scale.setScalar(0.17 / Math.max(sz.x, sz.y, sz.z)); hold.rotation.z = 0.3; gem.add(hold); });
  const gemGlow = glowSprite(0x7FE9FF, 0.6, 0.85); gem.add(gemGlow); const gemLight = new THREE.PointLight(0x5AD1FF, 1.2, 6, 1.6); gem.add(gemLight);
  const GM = { bright: 1 };
  onTick(t => { const k = Math.min(GM.bright, 1.35); gem.rotation.y = t * 1.5; gemGlow.scale.setScalar(0.5 * k * (1 + Math.sin(t * 5) * 0.08)); gemGlow.material.opacity = Math.min(0.9, 0.5 + k * 0.2); gemLight.intensity = 1.0 * Math.min(GM.bright, 2); });

  // ---- THE SWARM: a wedge of swordfish leaping across the water, gems on their foreheads
  const SW = { at: new THREE.Vector3(-150, 0, -40), dir: new THREE.Vector3(1, 0, 0), speed: 0, spread: 1, fish: [], marker: new THREE.Object3D(), visible: false, leap: 1, attack: [] };
  w.add(SW.marker);
  const swarm = new THREE.Group(); w.add(swarm); swarm.visible = false;
  const gltf = await fishSrc();
  if (gltf) {
    for (let i = 0; i < 46; i++) {
      const near = i < 24, f = makeFish(gltf, { animate: near }), sc = rr(0.3, 0.38); f.scale.set(sc * 0.85, sc * 0.9, sc * 1.45); swarm.add(f);
      // a place in the wedge: rows behind the leader, wider as they go back
      const row = Math.floor(Math.sqrt(i * 1.6)), lane = rr(-1, 1) * (2 + row * 2.2);
      f.userData.o = { back: row * 3.2 + rr(0, 2.4), lane, ph: rnd(), rate: rr(0.42, 0.6), hgt: rr(0.9, 1.9), wob: rnd() * 6 };
      SW.fish.push(f);
    }
  }
  const up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3(), tmp = new THREE.Vector3();
  onTick((t, dt) => {
    if (!swarm.visible) return;
    SW.at.addScaledVector(SW.dir, SW.speed * dt); SW.marker.position.set(SW.at.x, 1.2, SW.at.z);
    side.crossVectors(up, SW.dir).normalize(); const yaw = Math.atan2(SW.dir.x, SW.dir.z);
    SW.fish.forEach(f => {
      const o = f.userData.o; if (f.userData.mixer) f.userData.mixer.update(dt);
      if (f.userData.attack) return;                           // (driven by the attack code instead)
      tmp.copy(SW.at).addScaledVector(SW.dir, -o.back * SW.spread).addScaledVector(side, o.lane * SW.spread + Math.sin(t * 0.7 + o.wob) * 0.6);
      // porpoising: up out of the water in an arc, then a long run just under the surface
      const p = (t * o.rate * SW.leap + o.ph) % 1, inAir = p < 0.42, a = inAir ? p / 0.42 : 0;
      const y = inAir ? Math.sin(a * Math.PI) * o.hgt - 0.15 : -0.55;
      f.position.set(tmp.x, y, tmp.z); f.rotation.set(0, yaw, 0); f.rotateX(inAir ? -Math.cos(a * Math.PI) * 0.75 : 0);
      if (o.wasIn !== inAir) { o.wasIn = inAir; if (o.splash) o.splash(f.position); }
    });
  });
  // little white splashes where fish go in and out (pooled sprites)
  const spl = []; const splTex = cloudTex();
  for (let i = 0; i < 30; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: splTex, color: 0xFFFFFF, transparent: true, opacity: 0, depthWrite: false })); s.userData.t = 9; w.add(s); spl.push(s); }
  let si = 0; const splash = (p, size = 1.2) => { const s = spl[si++ % spl.length]; s.position.set(p.x, 0.3, p.z); s.userData.t = 0; s.userData.sz = size; };
  onTick((t, dt) => spl.forEach(s => { const u = s.userData; if (u.t > 1) { s.material.opacity = 0; return; } u.t += dt * 1.6; s.scale.set(u.sz * (0.5 + u.t * 0.8), u.sz * (0.3 + u.t * 0.4), 1); s.material.opacity = 0.8 * (1 - u.t); }));
  SW.fish.forEach((f, i) => { if (i < 20) f.userData.o.splash = p => splash(p, 1.0); });
  SW.show = on => { swarm.visible = SW.visible = on; };

  // ---- the shadow on the beach (stop 24): a huge dark shape gliding over the sand
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: 0x0E1A2A, transparent: true, opacity: 0, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.scale.set(22, 34, 1); shadow.position.set(0, SAND_Y + 0.05, CRASH_Z - 10); w.add(shadow);
  const hemi = w.children.find(o => o.isHemisphereLight), sun = w.children.find(o => o.isDirectionalLight);
  const dim = e => { if (sun) sun.intensity = 1.75 * (1 - 0.75 * e); if (hemi) hemi.intensity = 1.7 * (1 - 0.45 * e); scene.background = new THREE.Color(SKY).lerp(new THREE.Color(0x4C6273), e * 0.7); scene.fog.color.set(FOGC).lerp(new THREE.Color(0x56697A), e * 0.7); };

  return { w, b, sea, route, RL, loop, loopRL, dAt, B, k, cartG, boards, topBoards, crate, paddles, gem, gemGlow, gemLight, GM, SW, swarm, splash, rock, beach, shadow, dim };
}
