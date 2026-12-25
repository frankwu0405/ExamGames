// The Red Badlands: one open region. The Trail Gate and the oasis in the south, four stops to the north,
// flat ground at every stop so fights happen on level sand. Also: smoke over the next stop, and tracks that lead there.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, lerp, clamp, cam } from './engine.js';

export const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); R.setSize(innerWidth, innerHeight); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.localClippingEnabled = true;
document.body.prepend(R.domElement);
// which region this page shows: ?r=quarry, else the last region played, else the Badlands
export const REGION = (() => { const q = new URLSearchParams(location.search).get('r'); if (q) return q; try { return (JSON.parse(localStorage.getItem('dinoDesert.v1') || '{}') || {}).region || 'badlands'; } catch (e) { return 'badlands'; } })();
const PAL = {
  badlands: { sky: 0xf0c58e, g: [0xe8c189, 0xd9a466, 0xf1d3a1], rock: [0xb86a3c, 0x8c4a2c], wood: 0x6b4426, amp: 1 },
  quarry: { sky: 0xd8c0b0, g: [0xb8a090, 0x9a8070, 0xcab4a0], rock: [0x8a7a72, 0x6a5a54], wood: 0x4a3a32, amp: 1.1 },
  dunes: { sky: 0xf6e6c0, g: [0xf4e2b4, 0xe8d09a, 0xfff0cc], rock: [0xd8c098, 0xb8a078], wood: 0x8a6a44, amp: 2.4 },
  forest: { sky: 0xc8e0b0, g: [0x7aa850, 0x5f8f3a, 0x9ac070], rock: [0x7a7a6a, 0x5a5a4a], wood: 0x5a3a22, amp: 1 },
  palace: { sky: 0xf0d8a0, g: [0xd8c8a8, 0xc8b490, 0xe8dcc0], rock: [0xc8a870, 0xa88850], wood: 0x6b4426, amp: .5 },
}[REGION] || {};
export const scene = new THREE.Scene(); const SKY = new THREE.Color(PAL.sky); scene.fog = new THREE.Fog(SKY, 80, 330);
addEventListener('resize', () => { R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
const hemi = new THREE.HemisphereLight(0xfff0d8, 0x9a6a3c, 1.35); scene.add(hemi);
const SUNOFF = V(-30, 46, 24); export const sun = new THREE.DirectionalLight(0xffe2b0, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 150 }); sun.shadow.bias = -.0006; scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight(0xffb0a0, .8); rim.position.set(20, 10, -30); scene.add(rim);
const skyU = { top: { value: new THREE.Color(0x3f78c4) }, mid: { value: new THREE.Color(0xa9c6e0) }, hor: { value: SKY.clone() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform vec3 top, mid, hor; varying vec3 p; void main(){ float y = max(p.y, 0.); vec3 c = mix(hor, mid, smoothstep(0., .18, y)); c = mix(c, top, smoothstep(.18, .75, y)); gl_FragColor = vec4(c, 1.); }' }));
scene.add(sky);
// night, for the sneak-in scene
export function setNight(on) { const k = on ? 1 : 0; skyU.top.value.set(on ? 0x0b1430 : 0x3f78c4); skyU.mid.value.set(on ? 0x1d2c56 : 0xa9c6e0); skyU.hor.value.set(on ? 0x3a3a62 : PAL.sky); scene.fog.color.set(on ? 0x2a2c4a : PAL.sky);
  sun.intensity = on ? 1.1 : 2.6; sun.color.set(on ? 0x9fb4ff : 0xffe2b0); hemi.intensity = on ? .9 : 1.35; hemi.color.set(on ? 0x8898d0 : 0xfff0d8); R.toneMappingExposure = on ? .9 : 1.05; void k; }

// ---------- where things are (z goes north as it gets more negative)
export const GATE = V(0, 0, 232), OASIS = V(0, 0, 196), WORLD = 255;
const NAMES = { badlands: ["Scar's Camp", 'Raptor Canyon', 'The Watchtower', 'Fort Rattlejaw'], quarry: ['The Ore Pit', 'Chain Gang Canyon', 'The Big Crane', "Ironhide's Forge"],
  dunes: ['The Nest Rocks', 'Sandstorm Pass', 'The Giant Skeleton', "Queen Shriek's Spire"], forest: ['Cage Village', 'The Work Camp', "The King's Statue", 'Grumble the Tower'], palace: ['', '', '', 'The Palace'] }[REGION] || [];
export const STOPS = {
  scar: { name: NAMES[0], c: V(25, 0, 80) },
  canyon: { name: NAMES[1], c: V(-95, 0, -10) },
  tower: { name: NAMES[2], c: V(95, 0, -60) },
  fort: { name: NAMES[3], c: V(0, 0, -175) },
};
const FLATS = [[OASIS, 26], [GATE, 18], ...Object.values(STOPS).map(s => [s.c, 30]), [V(0, 0, -125), 26], [V(65, 0, -50), 24]];
const ROUTE = [GATE, OASIS, STOPS.scar.c, V(STOPS.canyon.c.x, 0, STOPS.canyon.c.z + 52), STOPS.canyon.c, STOPS.tower.c, STOPS.fort.c];
const noise = (x, z) => Math.sin(x * .045) * Math.cos(z * .05) * 3.2 + Math.sin(x * .11 + z * .07) * 1.3 + Math.sin(z * .19 - x * .03) * .5;
export const groundY = (x, z) => { let f = 1; for (const [p, r] of FLATS) f = Math.min(f, clamp((Math.hypot(x - p.x, z - p.z) - r) / 35, 0, 1));
  // the canyon floor is flat along its length
  if (Math.abs(x - STOPS.canyon.c.x) < 22 && z > STOPS.canyon.c.z - 50 && z < STOPS.canyon.c.z + 50) f = Math.min(f, clamp((Math.abs(x - STOPS.canyon.c.x) - 18) / 4, 0, 1));
  const r = Math.hypot(x, z); const amp = (.5 + clamp((r - 170) / 90, 0, 1) * 1.6) * PAL.amp; return noise(x, z) * amp * f - .02; };
{ const g = new THREE.PlaneGeometry(800, 800, 160, 160); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = []; const c1 = new THREE.Color(PAL.g[0]), c2 = new THREE.Color(PAL.g[1]), c3 = new THREE.Color(PAL.g[2]), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = groundY(x, z); p.setY(i, y); t.copy(c1).lerp(c2, clamp(.5 + noise(x * 1.7, z * 1.7) * .18, 0, 1)).lerp(c3, clamp(y / 6, 0, .6)); col.push(t.r, t.g, t.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const ground = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); ground.receiveShadow = true; scene.add(ground); }
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, flatShading: true, ...o });
const rockM = std(PAL.rock[0], { roughness: .95 }), rockM2 = std(PAL.rock[1], { roughness: .95 }), wood = std(PAL.wood), wood2 = std(0x8a5a32), iron = std(0x3a3a3e, { roughness: .5, metalness: .6 }), boneM = std(0xf2e6cc, { roughness: .8 }), cloth = std(0xe8dcc0, { side: THREE.DoubleSide });
const rand = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const segDist = (x, z, a, b) => { const ax = b.x - a.x, az = b.z - a.z, l = ax * ax + az * az; const t = clamp(((x - a.x) * ax + (z - a.z) * az) / l, 0, 1); return Math.hypot(x - a.x - ax * t, z - a.z - az * t); };
export const clear = (x, z, m = 9) => { for (let i = 1; i < ROUTE.length; i++) if (segDist(x, z, ROUTE[i - 1], ROUTE[i]) < m) return false; for (const [p, r] of FLATS) if (Math.hypot(x - p.x, z - p.z) < r + 4) return false; return !(Math.abs(x - STOPS.canyon.c.x) < 34 && Math.abs(z - STOPS.canyon.c.z) < 60); };
const add = (o, cast = true) => { o.traverse(m => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = true; } }); scene.add(o); return o; };

// far mesas
for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + rand() * .3, r = 300 + rand() * 80, hgt = 30 + rand() * 50, w = 20 + rand() * 30;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(w * .82, w, hgt, 7, 3), i % 2 ? rockM : rockM2); m.position.set(Math.cos(a) * r, hgt / 2 - 2, Math.sin(a) * r); m.rotation.y = rand() * 6; scene.add(m);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(w * .86, w * .82, 2.4, 7), rockM2); cap.position.set(m.position.x, hgt - 1.6, m.position.z); cap.rotation.y = m.rotation.y; scene.add(cap); }
// rock outcrops, scattered rocks and cacti (kept off the trails and stops)
function outcrop(x, z, s) { const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s * (.5 + rand() * .5), 0), rand() < .5 ? rockM : rockM2); m.position.set((rand() - .5) * s * 1.4, s * .25 * rand(), (rand() - .5) * s * 1.4); m.scale.y = .7 + rand() * .7; m.rotation.set(rand(), rand() * 6, rand()); g.add(m); } add(g); }
for (let i = 0; i < 22; i++) { const x = (rand() - .5) * 2 * WORLD * .85, z = (rand() - .5) * 2 * WORLD * .85; if (clear(x, z, 16)) outcrop(x, z, 5 + rand() * 6); }
{ const geo = new THREE.DodecahedronGeometry(1, 0); const N = 90; const im1 = new THREE.InstancedMesh(geo, rockM, N), im2 = new THREE.InstancedMesh(geo, rockM2, N); let a = 0, b = 0; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < 220 && (a < N || b < N); i++) { const x = (rand() - .5) * 2 * WORLD * .85, z = (rand() - .5) * 2 * WORLD * .85; if (!clear(x, z)) continue; const s = .6 + rand() * 2.2; q.setFromEuler(e.set(rand(), rand() * 6, rand()));
    m4.compose(V(x, groundY(x, z) + s * .3, z), q, V(s, s * (.6 + rand() * .5), s)); if (rand() < .5 && a < N) im1.setMatrixAt(a++, m4); else if (b < N) im2.setMatrixAt(b++, m4); }
  im1.count = a; im2.count = b; [im1, im2].forEach(m => { m.castShadow = true; scene.add(m); }); }
const cactM = std(0x5f8f3a, { roughness: .8 });
function cactus(x, z) { const H = 3 + rand() * 4; const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); const t = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, H, 7), cactM); t.position.y = H / 2; g.add(t);
  [-1, 1].forEach(sd => { if (rand() < .3) return; const y = H * (.35 + rand() * .3); const arm = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, 1.2, 6), cactM); arm.rotation.z = Math.PI / 2; arm.position.set(sd * .8, y, 0); g.add(arm); const up = new THREE.Mesh(new THREE.CylinderGeometry(.3, .32, 1.6, 6), cactM); up.position.set(sd * 1.35, y + .7, 0); g.add(up); }); add(g); }
if (REGION === 'badlands') for (let i = 0; i < 60; i++) { const x = (rand() - .5) * 2 * WORLD * .8, z = (rand() - .5) * 2 * WORLD * .8; if (clear(x, z)) cactus(x, z); }
function ribs(x, z, r, s = 1) { const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); g.rotation.y = r; g.scale.setScalar(s);
  for (let i = 0; i < 6; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(1.3 - Math.abs(i - 2.5) * .15, .12, 5, 12, Math.PI), boneM); rib.position.set(i * .7 - 1.8, 0, 0); rib.rotation.y = Math.PI / 2; g.add(rib); }
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, 5, 6), boneM); sp.rotation.z = Math.PI / 2; sp.position.y = 1.15; g.add(sp); add(g); }
[[-24, 140, .3, 1], [40, 120, 2.2, 1.4], [-40, 40, 4, 1], [60, 20, .5, 2], [-60, -110, 1, 2.6], [130, 60, 2, 1.6]].forEach(a => ribs(...a));

// ---------- the King's banner (shared texture)
const bannerTex = (() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#8e2418'; c.fillRect(0, 0, 128, 256); c.fillStyle = '#e2b23c';
  c.beginPath(); c.moveTo(24, 120); c.lineTo(24, 70); c.lineTo(44, 96); c.lineTo(64, 56); c.lineTo(84, 96); c.lineTo(104, 70); c.lineTo(104, 120); c.closePath(); c.fill(); c.fillRect(24, 126, 80, 12);
  c.fillStyle = '#2b1d12'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 22, 256); c.lineTo(i * 22 + 11, 226 - (i % 2) * 14); c.lineTo(i * 22 + 22, 256); c.fill(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const flags = [];
function banner(x, z, hgt = 11) { const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, hgt, 6), wood); pole.position.y = hgt / 2; g.add(pole);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(3, 6, 4, 4), new THREE.MeshStandardMaterial({ map: bannerTex, side: THREE.DoubleSide, roughness: .9, alphaTest: .5 })); fl.position.set(1.6, hgt - 3.4, 0); g.add(fl); flags.push(fl);
  const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(.6, 0), boneM); skull.position.y = hgt + .3; skull.scale.set(1, .8, 1.4); g.add(skull); return add(g); }

// ---------- a cage (cart or crate) with a locked door. Returns { g, door, lock, inside: world pos, open() }
function cage(x, z, rot, { cart = true, w = 7, d = 4.2, hgt = 4 } = {}) {
  const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); g.rotation.y = rot; const base = cart ? 1.6 : .3;
  const bed = new THREE.Mesh(new THREE.BoxGeometry(w + .6, .5, d + .4), wood); bed.position.y = base - .25; g.add(bed);
  if (cart) [[-w * .36, d / 2 + .3], [w * .36, d / 2 + .3], [-w * .36, -d / 2 - .3], [w * .36, -d / 2 - .3]].forEach(([px, pz]) => { const wh = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .3, 10), wood2); wh.rotation.x = Math.PI / 2; wh.position.set(px, 1.1, pz); g.add(wh); });
  const bar = new THREE.CylinderGeometry(.08, .08, hgt, 5);
  for (let i = 0; i <= 8; i++) { const bx = -w / 2 + i * w / 8; [-d / 2, d / 2].forEach(bz => { const b = new THREE.Mesh(bar, iron); b.position.set(bx, base + hgt / 2, bz); g.add(b); }); }
  for (let i = 1; i < 4; i++) { const b = new THREE.Mesh(bar, iron); b.position.set(-w / 2, base + hgt / 2, -d / 2 + i * d / 4); g.add(b); }
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + .2, .2, d + .2), iron); top.position.y = base + hgt; g.add(top);
  const door = new THREE.Group(); door.position.set(w / 2, base, -d / 2); g.add(door);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(bar, iron); b.position.set(0, hgt / 2, (i + .5) * d / 4); door.add(b); }
  [.4, hgt - .4].forEach(y => { const r = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, d), iron); r.position.set(0, y, d / 2); door.add(r); });
  // two big padlocks on the door
  const locks = [hgt * .35, hgt * .65].map(y => { const l = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(.25, .55, .5), std(0xc8962a, { metalness: .5, roughness: .4 })); l.add(body); const sh = new THREE.Mesh(new THREE.TorusGeometry(.18, .05, 5, 10, Math.PI), iron); sh.position.y = .28; sh.rotation.y = Math.PI / 2; l.add(sh); l.position.set(.2, y, d - .2); door.add(l); return l; });
  add(g);
  const inside = () => g.localToWorld(V(0, base, 0)); const front = () => g.localToWorld(V(w / 2 + 3.5, 0, 0));
  return { g, door, locks, inside, front, base, open: (k) => { door.rotation.y = -k * 1.9; } };
}

// ---------- the oasis: pond, palms, the ranger's tent and campfire
{ const o = OASIS; const pond = new THREE.Mesh(new THREE.CircleGeometry(9, 28), new THREE.MeshStandardMaterial({ color: 0x3f9fc4, roughness: .15, metalness: .1, emissive: 0x0b3348, emissiveIntensity: .4 })); pond.rotation.x = -Math.PI / 2; pond.position.set(o.x + 12, .05, o.z - 4); scene.add(pond);
  const grass = std(0x7da64a); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; const t = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.4, 4), grass); t.position.set(pond.position.x + Math.cos(a) * 9.4, .6, pond.position.z + Math.sin(a) * 9.4); scene.add(t); }
  const trunk = std(0x8a6a44), leaf = std(0x4f8f3a, { side: THREE.DoubleSide });
  [[o.x + 2, o.z - 12, 9], [o.x + 22, o.z + 4, 11], [o.x + 20, o.z - 14, 8], [o.x - 10, o.z + 8, 10]].forEach(([x, z, H]) => { const g = new THREE.Group(); g.position.set(x, groundY(x, z), z);
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.34 - i * .03, .4 - i * .03, H / 6, 6), trunk); s.position.set(i * i * .04, H / 6 * (i + .5), 0); s.rotation.z = -i * .04; g.add(s); }
    for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 5, 1, 3), leaf); const pa = l.geometry.attributes.position; for (let k = 0; k < pa.count; k++) pa.setZ(k, -Math.pow((pa.getY(k) + 2.5) / 5, 2) * 1.6); l.geometry.computeVertexNormals();
      const p = new THREE.Group(); p.position.set(1.4, H, 0); p.rotation.y = i / 7 * Math.PI * 2; l.rotation.x = -1.1; l.position.set(0, 0, 2.3); p.add(l); g.add(p); } add(g); });
  const tent = new THREE.Mesh(new THREE.ConeGeometry(2.8, 3.4, 4), std(0xc9a46a, { side: THREE.DoubleSide })); tent.position.set(o.x - 14, 1.7, o.z - 10); tent.rotation.y = .4; add(tent);
  const fire = new THREE.Group(); fire.position.set(o.x - 6, 0, o.z + 2); for (let i = 0; i < 7; i++) { const st = new THREE.Mesh(new THREE.DodecahedronGeometry(.4, 0), rockM2); st.position.set(Math.cos(i) * 1.1, .2, Math.sin(i) * 1.1); fire.add(st); }
  const fl = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.6, 6), new THREE.MeshBasicMaterial({ color: 0xffa030 })); fl.position.y = .9; fire.add(fl); scene.userData.fire = fl; scene.add(fire); }

// ---------- the smashed Trail Gate to Dino Valley, with the King's banner thrown down
{ const g = GATE; const sign = (() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#9a6a3c'; c.fillRect(0, 0, 512, 128); c.strokeStyle = '#5a3a1c'; c.lineWidth = 10; c.strokeRect(5, 5, 502, 118);
    c.fillStyle = '#fff3d6'; c.font = 'bold 64px Arial'; c.textAlign = 'center'; c.fillText({ badlands: 'DINO VALLEY', quarry: 'IRON PASS', dunes: 'SALT PASS', forest: 'ROOT GATE', palace: 'THE PALACE' }[REGION] || 'DINO VALLEY', 256, 86); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  [-6, 6].forEach(x => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, 9, 7), wood); p.position.set(g.x + x, 4.5, g.z); p.rotation.z = x * .012; add(p); });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(13, .8, .8), wood2); beam.position.set(g.x + 2, .5, g.z - 2.5); beam.rotation.set(.1, .4, .12); add(beam);
  const pl = new THREE.Mesh(new THREE.BoxGeometry(8, 2, .3), [wood2, wood2, wood2, wood2, new THREE.MeshStandardMaterial({ map: sign, roughness: .9 }), wood2]); pl.position.set(g.x - 3, .4, g.z - 5); pl.rotation.set(-1.45, 0, .3); add(pl);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(3, 6), new THREE.MeshStandardMaterial({ map: bannerTex, side: THREE.DoubleSide, roughness: .9, alphaTest: .5 })); fl.rotation.set(-Math.PI / 2, 0, .7); fl.position.set(g.x + 4, .06, g.z - 8); scene.add(fl); }

// ---------- stop 1: Scar's camp: a cage cart with a baby dino inside, banners, a fire pit
STOPS.scar.cage = cage(STOPS.scar.c.x - 13, STOPS.scar.c.z - 12, .5);
banner(STOPS.scar.c.x + 14, STOPS.scar.c.z - 16); banner(STOPS.scar.c.x - 22, STOPS.scar.c.z + 4);
// ---------- stop 2: Raptor Canyon: two long rock walls, bone piles, a crate cage
{ const c = STOPS.canyon.c; STOPS.canyon.ledges = []; STOPS.canyon.mouth = V(c.x, 0, c.z + 52); [-1, 1].forEach(sd => { for (let i = 0; i < 7; i++) { const z = c.z - 48 + i * 15 + rand() * 3, hgt = 16 + rand() * 10, w = 7 + rand() * 3; const m = new THREE.Mesh(new THREE.CylinderGeometry(w * .8, w, hgt, 6, 2), i % 2 ? rockM : rockM2);
    m.position.set(c.x + sd * (21 + w * .75), groundY(c.x + sd * 30, z) + hgt / 2 - 1, z); m.rotation.y = rand() * 6; m.castShadow = true; m.receiveShadow = true; scene.add(m);
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(5, 1.2, 6), rockM2); ledge.position.set(c.x + sd * 20.5, 7 + rand() * 3, z); ledge.rotation.y = rand(); add(ledge); STOPS.canyon.ledges.push(V(ledge.position.x - sd * .8, ledge.position.y + .6, z)); } });
  STOPS.canyon.cage = cage(c.x + 7, c.z - 26, Math.PI, { cart: false, w: 6, d: 4, hgt: 3.4 }); ribs(c.x - 6, c.z + 14, 1.2, 1.3); ribs(c.x + 5, c.z - 6, 2.6, .9); }
// ---------- stop 3: the Watchtower (coming next)
{ const c = STOPS.tower.c; const g = new THREE.Group(); g.position.set(c.x, groundY(c.x, c.z), c.z); const H = 16;
  [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, H, 6), wood); l.position.set(x * (1 + .1), H / 2, z * 1.1); l.rotation.set(z * -.02, 0, x * .02); g.add(l); });
  for (let y = 3; y < H; y += 4) { const b = new THREE.Mesh(new THREE.BoxGeometry(6, .3, .3), wood2); b.position.y = y; b.rotation.z = .5; g.add(b); }
  const plat = new THREE.Mesh(new THREE.BoxGeometry(7.5, .5, 7.5), wood2); plat.position.y = H; g.add(plat); const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 3.6, 4), std(0x8e2418)); roof.position.y = H + 4.6; roof.rotation.y = Math.PI / 4; g.add(roof);
  [[-3, -3], [3, -3], [-3, 3], [3, 3]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, 3, 5), wood); p.position.set(x, H + 1.6, z); g.add(p); }); add(g);
  banner(c.x + 10, c.z + 8); STOPS.tower.g = g; STOPS.tower.top = V(c.x, g.position.y + H + .3, c.z);
  STOPS.tower.cage = cage(c.x + 14, c.z - 4, 0, { cart: false, w: 6, d: 4, hgt: 3.4 }); }
// ---------- the fort: a ring of sharpened logs, a gate under a giant skull
{ const c = STOPS.fort.c, Rr = 26; const logs = []; for (let i = 0; i < 70; i++) { const a = i / 70 * Math.PI * 2; if (Math.abs(wrapPI(a - Math.PI / 2)) < .2) continue; const x = c.x + Math.cos(a) * Rr, z = c.z + Math.sin(a) * Rr, hh = 7 + rand() * 2.5;
    const g = new THREE.CylinderGeometry(.55, .6, hh, 6); g.translate(0, hh / 2, 0); const tip = new THREE.ConeGeometry(.55, 1.4, 6); tip.translate(0, hh + .7, 0); const m = mergeGeometries([g, tip]); m.translate(x, groundY(x, z), z); logs.push(m); }
  const wall = new THREE.Mesh(mergeGeometries(logs), wood); wall.castShadow = true; wall.receiveShadow = true; scene.add(wall); wall.visible = REGION !== 'palace';
  const gx = c.x, gz = c.z + Rr; const skull = new THREE.Group(); skull.position.set(gx, 11, gz + .5); const sk = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6, 0), boneM); sk.scale.set(1.3, .9, 1.6); skull.add(sk);
  [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(.6, 8, 6), std(0x1a0e08)); e.position.set(s * 1.3, .5, 2.6); skull.add(e); const horn = new THREE.Mesh(new THREE.ConeGeometry(.5, 3, 6), boneM); horn.position.set(s * 2.6, 1.6, 0); horn.rotation.z = -s * .8; skull.add(horn); });
  add(skull); [-4, 4].forEach(x => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.8, .9, 12, 7), wood); p.position.set(gx + x, 6, gz); add(p); }); banner(gx - 8, gz + 4, 13); banner(gx + 8, gz + 4, 13);
  // two gate doors made of logs, hinged on the posts, opening inward
  const doors = [-1, 1].map(sd => { const hinge = new THREE.Group(); hinge.position.set(gx + sd * 4, groundY(gx, gz), gz); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.42, .45, 7.5, 6), wood2); l.position.set(-sd * (.5 + i * .9), 3.75, 0); hinge.add(l); }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(3.8, .4, .3), wood); bar.position.set(-sd * 1.85, 2, .5); hinge.add(bar); add(hinge); hinge.visible = REGION !== 'palace'; return { hinge, sd }; });
  STOPS.fort.gate = { pos: V(gx, 0, gz), open: k => doors.forEach(d => { d.hinge.rotation.y = d.sd * k * 1.6; }) };
  // inside: a wagon of stone and a post with a chain (where Brick is kept)
  const wg = new THREE.Group(); wg.position.set(c.x + 8, groundY(c.x + 8, c.z - 6), c.z - 6); wg.rotation.y = .3; const bed = new THREE.Mesh(new THREE.BoxGeometry(7, .6, 4), wood); bed.position.y = 1.4; wg.add(bed);
  [[-2.6, 2.2], [2.6, 2.2], [-2.6, -2.2], [2.6, -2.2]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .3, 10), wood2); w.rotation.x = Math.PI / 2; w.position.set(x, 1, z); wg.add(w); });
  for (let i = 0; i < 5; i++) { const st = new THREE.Mesh(new THREE.DodecahedronGeometry(.8 + rand() * .4, 0), rockM2); st.position.set(-2.4 + i * 1.2, 2.3, (rand() - .5) * 2); wg.add(st); } add(wg); wg.visible = REGION !== 'palace';
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.35, .4, 3.2, 7), wood); const pp = V(c.x - 6, 0, c.z - 2); post.position.set(pp.x, groundY(pp.x, pp.z) + 1.6, pp.z); add(post);
  STOPS.fort.post = post.position.clone(); STOPS.fort.inside = V(c.x - 1, 0, c.z - 1);
  STOPS.fort.cage = cage(c.x - 9, c.z - 14, -.3, { cart: false, w: 6, d: 4, hgt: 3.4 }); if (REGION === 'palace') { STOPS.fort.cage.g.visible = false; post.visible = false; } }
function wrapPI(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }

// ---------- smoke over the next stop (a column you can see from far away)
const smokeG = new THREE.Group(); scene.add(smokeG); const puffs = [];
for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0x6a5a50, transparent: true, opacity: .5, depthWrite: false })); smokeG.add(m); puffs.push({ m, t: i / 12 }); }
export function smokeAt(p) { smokeG.visible = !!p; if (p) smokeG.position.set(p.x, groundY(p.x, p.z), p.z); }
smokeAt(null);

// ---------- tracks in the sand along a line of points
const print = (() => { const toe = (a) => { const g = new THREE.CylinderGeometry(.18, .26, .04, 6); g.scale(1, 1, 3.2); g.translate(0, 0, .55); g.rotateY(a); return g; }; return mergeGeometries([toe(-.45), toe(0), toe(.45), new THREE.CylinderGeometry(.45, .5, .04, 7)]); })();
const tracks = new THREE.InstancedMesh(print, new THREE.MeshLambertMaterial({ color: 0xb98652 }), 260); tracks.count = 0; scene.add(tracks);
export function setTrack(pts) {
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0;
  for (let s = 1; s < pts.length && k < 260; s++) { const a = pts[s - 1], b = pts[s], L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.floor(L / 2.4), yaw = Math.atan2(b.x - a.x, b.z - a.z);
    for (let i = 2; i < n - 2 && k < 260; i++) { const t = i / n; const wig = Math.sin(t * 8 + s) * 4; const px0 = lerp(a.x, b.x, t) + Math.cos(yaw) * wig, pz0 = lerp(a.z, b.z, t) - Math.sin(yaw) * wig; const sd = i % 2 ? 1 : -1;
      const px = px0 + Math.cos(yaw) * sd * .9, pz = pz0 - Math.sin(yaw) * sd * .9; q.setFromAxisAngle(V(0, 1, 0), yaw); m4.compose(V(px, groundY(px, pz) + .02, pz), q, V(1.1, 1, 1.1)); tracks.setMatrixAt(k++, m4); } }
  tracks.count = k; tracks.instanceMatrix.needsUpdate = true;
}
// per frame: flags flap, fire flickers, smoke rises, the shadow follows the action, the sky follows the camera
export function updateWorld(dt, T, focus) {
  flags.forEach((f, i) => { f.rotation.y = Math.sin(T * 2 + i) * .25; });
  if (scene.userData.fire) scene.userData.fire.scale.set(1 + Math.sin(T * 13) * .12, 1 + Math.sin(T * 9) * .2, 1);
  if (smokeG.visible) puffs.forEach(p => { p.t = (p.t + dt * .08) % 1; p.m.position.set(Math.sin(p.t * 9 + p.t) * 2 * p.t, p.t * 40, Math.cos(p.t * 7) * 1.5 * p.t); p.m.scale.setScalar(1.5 + p.t * 7); p.m.material.opacity = .5 * (1 - p.t); });
  sun.target.position.copy(focus); sun.position.copy(focus).add(SUNOFF); sky.position.copy(cam.position);
}

// ---------- what makes each region look different
const add2 = (o) => add(o);
if (REGION === 'quarry') { // cranes, mine carts on rails, ore piles
  const iron2 = std(0x5a5a60, { metalness: .5, roughness: .5 }), ore = std(0x8a5a4a);
  [[60, 120], [-60, 60], [-30, -110], [120, -10], [-140, -90]].forEach(([x, z], i) => { const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); g.rotation.y = i;
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 22, 1.2), iron2); m.position.y = 11; g.add(m); const arm = new THREE.Mesh(new THREE.BoxGeometry(16, 1, 1), iron2); arm.position.set(6, 22, 0); g.add(arm);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 9, 4), std(0x2a2a2a)); rope.position.set(12, 17.5, 0); g.add(rope); const box = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 2.4), wood); box.position.set(12, 12.4, 0); g.add(box); add2(g); });
  for (let i = 0; i < 26; i++) { const x = (rand() - .5) * 2 * WORLD * .8, z = (rand() - .5) * 2 * WORLD * .8; if (!clear(x, z, 12)) continue; const g = new THREE.Group(); g.position.set(x, groundY(x, z), z);
    for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.8 + rand() * .6, 0), ore); r.position.set((rand() - .5) * 2.4, .4, (rand() - .5) * 2.4); g.add(r); } add2(g); }
  const railM = std(0x3a3030, { metalness: .4 }); for (let s2 = 1; s2 < ROUTE.length; s2++) { const a = ROUTE[s2 - 1], b = ROUTE[s2], L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.floor(L / 3); for (let i = 0; i < n; i += 1) { const t = i / n; const x = lerp(a.x, b.x, t) + 7, z = lerp(a.z, b.z, t); const sl = new THREE.Mesh(new THREE.BoxGeometry(3, .2, .5), wood); sl.position.set(x, groundY(x, z) + .1, z); sl.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2; scene.add(sl); } }
}
if (REGION === 'dunes') { // tall rock spires with nests, and a giant skeleton
  const sp = std(0xc8a878); for (let i = 0; i < 18; i++) { const x = (rand() - .5) * 2 * WORLD * .85, z = (rand() - .5) * 2 * WORLD * .85; if (!clear(x, z, 16)) continue; const H = 18 + rand() * 26;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.6 + rand(), 3.4 + rand() * 2, H, 7), sp); m.position.set(x, groundY(x, z) + H / 2 - 1, z); m.castShadow = true; scene.add(m);
    const nest = new THREE.Mesh(new THREE.TorusGeometry(2, .6, 5, 10), std(0x8a6a3a)); nest.rotation.x = Math.PI / 2; nest.position.set(x, m.position.y + H / 2 + .2, z); scene.add(nest); }
  const c = STOPS.tower.c; ribs(c.x - 16, c.z + 10, .6, 4.5); const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(4, 0), boneM); skull.scale.set(1.4, .9, 2); skull.position.set(c.x - 30, 3, c.z + 4); add2(skull);
}
if (REGION === 'forest') { // giant trees, ferns, and the King's statue
  const trunk = std(0x5a3a22), leaf = std(0x3f7a32), leaf2 = std(0x5a9a3a), fern = std(0x4a8a3a, { side: THREE.DoubleSide });
  for (let i = 0; i < 46; i++) { const x = (rand() - .5) * 2 * WORLD * .9, z = (rand() - .5) * 2 * WORLD * .9; if (!clear(x, z, 14)) continue; const H = 14 + rand() * 16; const g = new THREE.Group(); g.position.set(x, groundY(x, z), z);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.6, H, 7), trunk); t.position.y = H / 2; g.add(t); for (let k = 0; k < 3; k++) { const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(5 + rand() * 3, 0), k % 2 ? leaf : leaf2); c2.position.set((rand() - .5) * 5, H + k * 2.5, (rand() - .5) * 5); g.add(c2); } add2(g); }
  for (let i = 0; i < 70; i++) { const x = (rand() - .5) * 2 * WORLD * .8, z = (rand() - .5) * 2 * WORLD * .8; if (!clear(x, z, 6)) continue; const f = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.6, 5, 1, true), fern); f.position.set(x, groundY(x, z) + .8, z); scene.add(f); }
  const c = STOPS.tower.c; const st = new THREE.Group(); st.position.set(c.x - 22, groundY(c.x - 22, c.z - 14), c.z - 14); const stone = std(0x9a9488); const base = new THREE.Mesh(new THREE.BoxGeometry(10, 3, 10), stone); base.position.y = 1.5; st.add(base);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.4, 12, 8), stone); body.position.y = 9; st.add(body); const head = new THREE.Mesh(new THREE.BoxGeometry(4, 3.4, 7), stone); head.position.set(0, 16.5, 2); st.add(head);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2, 1.4, 8), std(0xe2b23c, { metalness: .6, roughness: .3 })); crown.position.set(0, 18.8, 1.5); st.add(crown); add2(st); STOPS.tower.statue = st;
}
if (REGION === 'palace') { // a temple courtyard of pillars and a gold throne where the fort stands
  const c = STOPS.fort.c, gold = std(0xe2b23c, { metalness: .6, roughness: .3 }), stone = std(0xd8c8a0);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; if (Math.abs(Math.sin(a) - 1) < .1) continue; const x = c.x + Math.cos(a) * 34, z = c.z + Math.sin(a) * 34; const p = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 18, 8), stone); p.position.set(x, groundY(x, z) + 9, z); add2(p); const cap = new THREE.Mesh(new THREE.BoxGeometry(4, 1.2, 4), stone); cap.position.set(x, groundY(x, z) + 18.4, z); add2(cap); }
  const th = new THREE.Group(); th.position.set(c.x, groundY(c.x, c.z - 22), c.z - 22); const seat = new THREE.Mesh(new THREE.BoxGeometry(14, 4, 8), gold); seat.position.y = 2; th.add(seat); const back = new THREE.Mesh(new THREE.BoxGeometry(14, 16, 2), gold); back.position.set(0, 10, -3.5); th.add(back);
  for (let i = 0; i < 5; i++) { const sk = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 0), boneM); sk.position.set(-5 + i * 2.5, 18.5, -3.5); th.add(sk); } add2(th); STOPS.fort.throne = th;
}
