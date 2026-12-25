// Chapter 0, the Raid. Dawn in Dino Valley: the ranger rides Dash home and finds the valley empty. Smashed fences, giant
// three-toed tracks, a red banner with a gold crown. Tops trembles in the barn: "Giant dinos with crowns… they took everyone!"
// The tracks lead to the Trail Gate on Sunny Beach, smashed open toward the desert. Tops climbs into the saddlebag, and off they go.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeDino, updateDino, tickWaits, play, setMood, addBandana, addSaddle } from './engine/dino.js';
import { makeRider, updateRider } from './engine/rider.js';
import { sound } from './engine/sound.js';
import { V, lerp, clamp, ease, eOut, h, S, newWorld, tween, wait, setShot, say, hush, ban, setLook, card } from './engine/core.js';
import { makeTops } from './tops.js';

const noise = (x, z) => Math.sin(x * .04) * Math.cos(z * .05) * 2.2 + Math.sin(x * .1 + z * .07) * .8;
const BARN = V(0, 0, 0), GATE = V(14, 0, 62), START = V(-46, 0, -62);
const flatNear = (x, z, p, r) => clamp((Math.hypot(x - p.x, z - p.z) - r) / 14, 0, 1);
const groundY = (x, z) => noise(x, z) * flatNear(x, z, BARN, 16) * flatNear(x, z, GATE, 10) * (.4 + clamp(Math.hypot(x, z) / 120, 0, 1));
const ground = p => (p.y = groundY(p.x, p.z), p);
const yawOf = v => Math.atan2(v.x, v.z), flat = v => V(v.x, 0, v.z);
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, flatShading: true, ...o });

let W, dash, rider, tops, T0 = 0;
function build() {
  const rand = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(3);
  // grass, the beach strip and the sea in the south-east, the sand road out through the gate
  { const g = new THREE.PlaneGeometry(520, 520, 120, 120); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = [], c = new THREE.Color();
    const grass = new THREE.Color(0x7fae4e), grass2 = new THREE.Color(0x5f9440), sand = new THREE.Color(0xf0d9a0), road = new THREE.Color(0xc9a46a);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, groundY(x, z)); c.copy(grass).lerp(grass2, clamp(.5 + noise(x * 2.3, z * 2.1) * .2, 0, 1));
      const beach = clamp((x + z * .3 - 45) / 20, 0, 1); c.lerp(sand, beach); if (z > GATE.z - 4) c.lerp(sand, clamp((z - GATE.z + 4) / 30, 0, 1));
      const t = clamp((z - START.z) / (GATE.z - START.z), 0, 1), rx = lerp(START.x, GATE.x, t) + Math.sin(t * 5) * 8; if (Math.abs(x - rx) < 3.2 && z < GATE.z + 120) c.lerp(road, .65);
      col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; W.add(m);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0x3f9ec2, roughness: .25, metalness: .1, transparent: true, opacity: .92 }));
    sea.rotation.x = -Math.PI / 2; sea.rotation.z = -.3; sea.position.set(330, .25, 170); W.add(sea); }
  // the barn
  { const red = std(0xa8382a), white = std(0xf4ecd8), roofM = std(0x5a3b2a), dark = std(0x2a1a12); const b = new THREE.Group(); b.position.copy(ground(BARN.clone()));
    const wall = new THREE.Mesh(new THREE.BoxGeometry(12, 7, 14), red); wall.position.y = 3.5; b.add(wall);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 15, 3, 1), roofM); roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.scale.set(1, 1, .62); roof.position.y = 9.2; b.add(roof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(5, 5.4, .3), dark); door.position.set(0, 2.7, 7.02); b.add(door);
    [-1, 1].forEach(sd => { const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.5, 5.4, .25), red); leaf.position.set(sd * 3.9, 2.7, 7.6); leaf.rotation.y = sd * 1.1; b.add(leaf);
      const x1 = new THREE.Mesh(new THREE.BoxGeometry(.25, 6, .3), white); x1.position.copy(leaf.position); x1.rotation.set(0, leaf.rotation.y, .45 * sd); b.add(x1); });
    const trim = new THREE.Mesh(new THREE.BoxGeometry(12.2, .35, 14.2), white); trim.position.y = 7; b.add(trim);
    b.rotation.y = .5; b.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); W.add(b); }
  // empty pens with smashed fences
  { const wood = std(0x8a5a32); const post = new THREE.CylinderGeometry(.18, .22, 2.2, 6), rail = new THREE.BoxGeometry(3.2, .22, .12);
    const pen = (cx, cz, w, d, broken) => { const pts = []; for (let i = 0; i <= w; i += 3.2) pts.push([cx - w / 2 + i, cz - d / 2], [cx - w / 2 + i, cz + d / 2]); for (let i = 3.2; i < d; i += 3.2) pts.push([cx - w / 2, cz - d / 2 + i], [cx + w / 2, cz - d / 2 + i]);
      pts.forEach(([x, z], k) => { const p = new THREE.Mesh(post, wood); p.position.set(x, groundY(x, z) + 1.1, z); if (broken && k % 5 === 2) { p.rotation.z = 1.3; p.position.y -= .9; } p.castShadow = true; W.add(p); });
      const sides = [[cx, cz - d / 2, w, 0], [cx, cz + d / 2, w, 0], [cx - w / 2, cz, d, Math.PI / 2], [cx + w / 2, cz, d, Math.PI / 2]];
      sides.forEach(([x, z, len, r], si) => { for (let i = 0; i < len / 3.2; i++) { const o = (i + .5) * 3.2 - len / 2, px = x + Math.cos(r) * o, pz = z - Math.sin(r) * o;
        [.8, 1.6].forEach(hy => { const m = new THREE.Mesh(rail, wood); m.position.set(px, groundY(px, pz) + hy, pz); m.rotation.y = r;
          if (broken && (si + i) % 3 === 0) { m.position.y = groundY(px, pz) + .15; m.rotation.set(rand() * .4, r + rand() * 1.2, rand() * .3); m.position.x += (rand() - .5) * 2; }
          m.castShadow = true; W.add(m); }); } }); };
    pen(-22, 8, 19.2, 16, true); pen(22, -14, 16, 12.8, true); pen(-20, -22, 12.8, 12.8, true); }
  // trees, a few rocks
  for (let i = 0; i < 40; i++) { const a = rand() * Math.PI * 2, r = 40 + rand() * 130, x = Math.cos(a) * r, z = Math.sin(a) * r; if (x + z * .3 > 40 || (Math.abs(x - GATE.x) < 14 && z > 20)) continue;
    const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); const s = .8 + rand() * .7; g.scale.setScalar(s);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.35, .5, 3, 6), std(0x6b4426)); tr.position.y = 1.5; g.add(tr);
    const top = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6, 0), std(rand() < .5 ? 0x4f8a3a : 0x5f9c44)); top.position.y = 4.6; g.add(top); g.traverse(o => o.isMesh && (o.castShadow = true)); W.add(g); }
  // the Trail Gate: two posts and a sign, its doors smashed flat in the sand, pointing to the desert
  { const wood = std(0x7a4a26), dark = std(0x4e2c14); const g = new THREE.Group(); g.position.copy(ground(GATE.clone()));
    [-4.2, 4.2].forEach(x => { const p = new THREE.Mesh(new THREE.BoxGeometry(.9, 7, .9), wood); p.position.set(x, 3.5, 0); g.add(p); });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(10.4, .8, 1), wood); beam.position.y = 6.6; beam.rotation.z = .12; g.add(beam);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#e8cf9a'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#4e2c14'; c.font = 'bold 40px Arial'; c.textAlign = 'center'; c.fillText('TRAIL GATE', 128, 46);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const sign = new THREE.Mesh(new THREE.BoxGeometry(5, 1.25, .2), [dark, dark, dark, dark, new THREE.MeshStandardMaterial({ map: tx }), dark]); sign.position.set(0, 5.4, -.6); sign.rotation.z = -.2; g.add(sign);
    [-1, 1].forEach(sd => { const d = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.9, .2, 4.4), wood); b.position.set(i * 1 - 1.5, 0, 0); d.add(b); }
      const x = new THREE.Mesh(new THREE.BoxGeometry(.3, .25, 5.6), dark); x.rotation.y = .7; d.add(x); d.position.set(sd * 2.8, .2, 4 + sd); d.rotation.set(0, sd * .5, sd * .08); g.add(d); });
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; } }); W.add(g); }
  // the King's banner, planted in the middle of the yard
  { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#8e2418'; c.fillRect(0, 0, 128, 256); c.fillStyle = '#e2b23c';
    c.beginPath(); c.moveTo(24, 120); c.lineTo(24, 70); c.lineTo(44, 96); c.lineTo(64, 56); c.lineTo(84, 96); c.lineTo(104, 70); c.lineTo(104, 120); c.closePath(); c.fill(); c.fillRect(24, 126, 80, 12);
    c.fillStyle = '#2b1d12'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 22, 256); c.lineTo(i * 22 + 11, 226 - (i % 2) * 14); c.lineTo(i * 22 + 22, 256); c.fill(); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group(); g.position.copy(ground(V(9, 0, 16)));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, 10, 6), std(0x4e2c14)); pole.position.y = 5; g.add(pole); g.rotation.z = .08;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(3, 6, 4, 4), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: .9, transparent: true, alphaTest: .5 })); fl.position.set(1.6, 7, 0); g.add(fl); W.userData.flag = fl;
    g.traverse(o => o.isMesh && (o.castShadow = true)); W.add(g); }
  // giant three-toed tracks: through the yard and out of the gate
  { const toe = a => { const g = new THREE.CylinderGeometry(.22, .3, .05, 6); g.scale(1, 1, 3.4); g.translate(0, 0, .65); g.rotateY(a); return g; };
    const print = mergeGeometries([toe(-.45), toe(0), toe(.45), new THREE.CylinderGeometry(.55, .6, .05, 7)]); const N = 60;
    const im = new THREE.InstancedMesh(print, new THREE.MeshLambertMaterial({ color: 0x6f5a3a }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0;
    for (let i = 0; i < N; i++) { const t = i / N, a = V(-30, 0, -28), b = V(GATE.x, 0, GATE.z + 30), p = a.clone().lerp(b, t); p.x += Math.sin(t * 7) * 5; const yaw = yawOf(b.clone().sub(a)) + Math.PI;
      const sd = i % 2 ? 1 : -1; p.x += Math.cos(yaw) * sd * 1.3; p.z -= Math.sin(yaw) * sd * 1.3; ground(p); p.y += .03; q.setFromAxisAngle(V(0, 1, 0), yaw + Math.PI); m4.compose(p, q, V(1.4, 1, 1.4)); im.setMatrixAt(k++, m4); }
    W.add(im); }
  // Dash with the ranger, and Tops hiding in the barn
  dash = makeDino('raptor', { len: 6.6, colors: { Brown: 0x3f8f4a, LightBrown: 0xe9d27a, Black: 0x24170f }, eyes: { f: .42, u: .7, r: .2, iris: 0xf2b632, slit: false, lid: 0x2f6b39, brow: 0x24502c, fwd: .4, sink: .3 } });
  addBandana(dash, 0xd8443a); const seat = addSaddle(dash, .62); rider = makeRider(1.5); seat.add(rider.root);
  dash.root.position.copy(ground(START.clone())); dash.root.rotation.y = yawOf(BARN.clone().sub(START)); W.add(dash.root);
  tops = makeTops(1.5); const tp = ground(V(Math.sin(.5) * 5, 0, Math.cos(.5) * 5)); tops.root.position.copy(tp); tops.root.rotation.y = .5; tops.root.visible = false; W.add(tops.root); setMood(tops, 'scared', 99);
}

function update(dt, rdt) { T0 += rdt; [dash, tops].forEach(d => { if (d.root.visible) { updateDino(d, dt); tickWaits(d); } }); updateRider(rider, dt, { stride: dash.stride || 0, speed: dash.base === 'walk' ? .3 : dash.base === 'run' ? 1 : 0 });
  if (W.userData.flag) W.userData.flag.rotation.y = Math.sin(T0 * 2) * .25; if (tops.tremble) { tops.add.bodyRoll = Math.sin(T0 * 38) * .05; tops.add.headYaw = Math.sin(T0 * 31) * .06; } S.sunAt.copy(dash.root.position); }

function walk(d, to, dur, base = 'walk', spd = 1) { const from = d.root.position.clone(); ground(to); d.base = base; d.speed = spd; d.root.rotation.y = yawOf(flat(to).sub(flat(from)));
  return tween(dur, k => { d.root.position.lerpVectors(from, to, k); ground(d.root.position); d.stride = (d.stride || 0) + .03; }).then(() => { d.base = 'idle'; }); }

// skip = tap anywhere to jump to the end
export async function runRaid({ name = '', onDone }) {
  W = newWorld(); S.groundY = groundY; T0 = 0;
  setLook({ top: 0x5f7fb8, mid: 0xf2b48a, hor: 0xffd2a0, fog: [60, 300], hemiC: [0xffe0c8, 0x6a7a4a, 1.25], sunC: [0xffb070, 2.2], rimC: [0xff9070, .9], exposure: 1.0 });
  build(); S.update = update; const me = name || 'Ranger';
  let skipped = false; const skip = h('button', { class: 'skip' }, 'Skip ▸'); document.body.append(skip);
  const finish = () => { if (skipped) return; skipped = true; skip.remove(); hush(); onDone(); }; skip.onclick = finish;
  const go = async () => {
    const d = dash; setShot(V(-30, 5, -40), d.root.position.clone().add(V(0, 2.5, 0)), 0);
    await card({ kick: 'Chapter 0 · The Raid', title: 'Dawn in Dino Valley', text: `${me} and Dash ride home after an early-morning ride. The sun is just coming up…`, go: 'Ride home' }); if (skipped) return;
    sound('start'); setShot(V(-26, 6, -30), V(-10, 2, -10), 3); const w1 = walk(d, V(-22, 0, -26), 5, 'walk', 1.1); await wait(2.2); say(me, 'Strange… it’s so quiet. Where is everyone?', 3400); await w1; if (skipped) return;
    // the empty pens and the smashed fence
    setShot(V(-34, 4, -6), V(-22, 1.5, 8), 1.2); setMood(d, 'scared', 6); d.add.neckPitch = .3; await wait(1.8); say(me, 'The fences are smashed! And the pens are empty!', 3400); await wait(2.8); if (skipped) return;
    // the tracks and the banner
    setShot(V(-4, 9, -6), V(6, .5, 12), 1.2); await wait(1.4); say('Dash', '*sniff sniff… GRRR*', 2200); d.add.neckPitch = .55; await wait(2.2);
    setShot(V(2, 3, 6), V(10, 7, 17), 1); await wait(1.2); say(me, 'Giant footprints… and a red flag with a gold crown.', 3600); await wait(3.2); if (skipped) return;
    // a noise in the barn: Tops creeps out, shaking
    d.add.neckPitch = 0; await walk(d, V(-6, 0, 12), 2.4, 'walk', 1.2); d.root.rotation.y = yawOf(V(Math.sin(.5), 0, Math.cos(.5)).multiplyScalar(5).sub(d.root.position));
    const tp = tops.root.position.clone(); tops.root.visible = true; tops.tremble = true; tops.root.position.copy(tp.clone().add(V(-Math.sin(.5) * 2.5, 0, -Math.cos(.5) * 2.5)));
    setShot(tp.clone().add(V(Math.sin(.5) * 7, 2, Math.cos(.5) * 7).add(V(3, 0, 0))), tp.clone().add(V(0, 1, 0)), .8); sound('yelp', 1.8);
    await walk(tops, tp.clone(), 1.6, 'walk', .7); setMood(tops, 'scared', 99); await wait(.4);
    say('Tops', 'G-giant dinos with crowns… they came in the night. They took everyone!', 4600); await wait(4.4); if (skipped) return;
    say('Tops', 'I hid in the hay. They went that way, through the Trail Gate!', 3800); await wait(3.6); if (skipped) return;
    // the Trail Gate on Sunny Beach, smashed open, the tracks running off into the desert
    const gp = GATE.clone(); setShot(gp.clone().add(V(-6, 5, -16)), gp.clone().add(V(0, 2, 40)), 1.8); tops.tremble = false; await wait(2.4);
    say(me, 'The Trail Gate is smashed open… the tracks go into the desert!', 3800); await wait(3.6); if (skipped) return;
    // Tops wants to come: into the saddlebag
    setShot(d.root.position.clone().add(V(8, 3.5, 6)), d.root.position.clone().add(V(0, 2.5, 0)), .8); setMood(tops, 'happy', 6);
    say('Tops', 'I’m small, but I know the way. I can ride in your saddlebag!', 3800); play(tops, 'jump', { speed: 1.2 });
    const t0 = tops.root.position.clone(), t1 = d.root.position.clone().add(V(-1.2, 3.6, 0)); await tween(.8, k => { tops.root.position.lerpVectors(t0, t1, ease(k)); tops.root.position.y += Math.sin(k * Math.PI) * 3; tops.root.scale.setScalar(lerp(1, .6, k)); }); sound('pop');
    tops.root.visible = false; setMood(d, 'angry', 5); await tween(.4, k => { d.add.neckPitch = -.5 * Math.sin(k * Math.PI / 2); }); play(d, 'attack', { speed: .7 }); sound('roar', 1.35); S.shake = .6; await wait(1.2); d.add.neckPitch = 0;
    say(me, 'Hang on, everyone. We’re coming to get you!', 3000); await wait(1.2);
    setShot(gp.clone().add(V(-4, 3, -10)), gp.clone().add(V(0, 2.5, 20)), 1.5); await walk(d, gp.clone().add(V(0, 0, 18)), 4.5, 'run', 1.1);
    if (skipped) return; ban('THE DESERT KING', 'Free every dino he took.', 2400); sound('quake'); await wait(2.6, true); finish();
  };
  go();
}
