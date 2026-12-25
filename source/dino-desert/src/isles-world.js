// Glow Lagoon: a round lagoon at dusk, Lantern Rock in the middle, four islands joined to it by wooden bridges.
// Story Island (NW), Science Island (NE), Word Island (SE), Number Island (SW, misty until the maths arrives).
import * as THREE from 'three';
import { V, lerp, clamp, cam } from './engine.js';

export const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); R.setSize(innerWidth, innerHeight); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.08;
document.body.prepend(R.domElement);
export const scene = new THREE.Scene(); const HOR = new THREE.Color(0xf3b08a); scene.fog = new THREE.Fog(HOR, 120, 380);
addEventListener('resize', () => { R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
const hemi = new THREE.HemisphereLight(0xffe6d0, 0x4a5a7a, 1.45); scene.add(hemi);
const SUNOFF = V(-40, 34, -30); export const sun = new THREE.DirectionalLight(0xffc89a, 2.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 150 }); sun.shadow.bias = -.0006; scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight(0x9fb8ff, .5); fill.position.set(30, 20, 40); scene.add(fill);
const skyU = { top: { value: new THREE.Color(0x2d3f86) }, mid: { value: new THREE.Color(0xc68aa8) }, hor: { value: HOR.clone() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform vec3 top, mid, hor; varying vec3 p; void main(){ float y = max(p.y, 0.); vec3 c = mix(hor, mid, smoothstep(0., .16, y)); c = mix(c, top, smoothstep(.16, .7, y)); gl_FragColor = vec4(c, 1.); }' }));
scene.add(sky);
// a low sun disc on the horizon
{ const s = new THREE.Mesh(new THREE.CircleGeometry(30, 32), new THREE.MeshBasicMaterial({ color: 0xffd9a0, fog: false })); s.position.set(-420, 40, -380); s.lookAt(0, 0, 0); scene.add(s); }

// ---------- layout
export const HUB = V(0, 0, 0), HUB_R = 21, ISLE_R = 40, ISLE_RS = [40, 40, 48, 40], HOME_N = [6, 6, 9, 6];
const DIRS = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => V(x, 0, z).normalize());
export const ISLES = DIRS.map(d => d.clone().multiplyScalar(118)); // story, science, word, number
const seedEdge = [1.3, 2.7, 4.1, 5.6, 0];
const edgeR = (i, a) => (i < 4 ? ISLE_RS[i] : HUB_R) * (1 + .07 * Math.sin(3 * a + seedEdge[i]) + .05 * Math.sin(5 * a + seedEdge[i] * 2) + .03 * Math.sin(9 * a));
const CENTRES = [...ISLES, HUB];
export const BRIDGES = ISLES.map((c, i) => { const d = c.clone().normalize(); return { a: d.clone().multiplyScalar(HUB_R - 5), b: c.clone().addScaledVector(d, -(ISLE_RS[i] - 6)), i }; });
export const DOCK = { a: V(0, 0, HUB_R - 4), b: V(0, 0, HUB_R + 22) }; // the pier to Dino Valley (south)
const noise = (x, z) => Math.sin(x * .09) * Math.cos(z * .08) * .5 + Math.sin(x * .21 + z * .17) * .25;
function landH(x, z) { let best = -3;
  CENTRES.forEach((c, i) => { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), r = edgeR(i, Math.atan2(dz, dx)), t = r - d;
    const h = t > 0 ? .55 + Math.min(1, t / 5) * .75 + Math.min(1, t / 14) * (noise(x, z) + .6) * .9 : Math.max(-3, t * .45 + .55); if (h > best) best = h; });
  return best; }
const segK = (x, z, a, b) => { const ax = b.x - a.x, az = b.z - a.z, l = ax * ax + az * az; const t = clamp(((x - a.x) * ax + (z - a.z) * az) / l, 0, 1); return [t, Math.hypot(x - a.x - ax * t, z - a.z - az * t)]; };
function bridgeH(x, z) { for (const br of [...BRIDGES, DOCK]) { const [t, d] = segK(x, z, br.a, br.b); if (d < 3.4) return 1.55 + Math.sin(t * Math.PI) * (br === DOCK ? .2 : 1.4); } return null; }
export const groundY = (x, z) => { const l = landH(x, z), b = bridgeH(x, z); return b != null ? Math.max(b, l) : Math.max(l, -3); };
export const walkable = (x, z) => landH(x, z) > .5 || bridgeH(x, z) != null;
export const isleAt = p => { let bi = -1, bd = 1e9; ISLES.forEach((c, i) => { const d = Math.hypot(p.x - c.x, p.z - c.z); if (d < bd) { bd = d; bi = i; } }); return bi >= 0 && bd < ISLE_RS[bi] + 6 ? bi : -1; };
// where the six homes are on island i: a ring around the middle, leaving the bridge end clear. yaw faces the middle
export function homeSpots(i) { const c = ISLES[i], toHub = Math.atan2(-c.z, -c.x), n = HOME_N[i], rr = ISLE_RS[i] - 15; return Array.from({ length: n }, (_, k) => 52 + k * 256 / (n - 1)).map(o => { const a = toHub + o * Math.PI / 180; const p = V(c.x + Math.cos(a) * rr, 0, c.z + Math.sin(a) * rr); p.y = groundY(p.x, p.z); return { p, yaw: Math.atan2(c.x - p.x, c.z - p.z), a }; }); }

// ---------- ground and water
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, flatShading: true, ...o });
{ const g = new THREE.PlaneGeometry(380, 380, 190, 190); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = []; const sand = new THREE.Color(0xf0d2a0), grass = [new THREE.Color(0x7fb850), new THREE.Color(0x6aa860), new THREE.Color(0xa0b860), new THREE.Color(0x8a9a80), new THREE.Color(0x86b85a)], wet = new THREE.Color(0xc9b088), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = groundY(x, z); p.setY(i, Math.min(y, landH(x, z) < -2.9 ? -3 : y)); const k = isleAt(V(x, 0, z)); const gr = grass[k < 0 ? 4 : k];
    if (y < .5) t.copy(wet); else t.copy(sand).lerp(gr, clamp((y - .8) / .5, 0, 1)); t.offsetHSL(0, 0, noise(x * 2, z * 2) * .03); col.push(t.r, t.g, t.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; scene.add(m); }
const waterU = { t: { value: 0 }, glow: { value: 0 } };
const water = new THREE.Mesh(new THREE.CircleGeometry(900, 48), new THREE.MeshStandardMaterial({ color: 0x2c6f9c, roughness: .18, metalness: .1, transparent: true, opacity: .88, emissive: 0x0a5a6a, emissiveIntensity: .35 }));
water.rotation.x = -Math.PI / 2; water.position.y = .2; scene.add(water);
export function setGlow(k) { water.material.emissiveIntensity = .35 + k * 1.1; water.material.emissive.setHSL(.5, .7, .18 + k * .08); waterU.glow.value = k; }

const rand = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
const add = (o, cast = true) => { o.traverse(m => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = true; } }); scene.add(o); return o; };
const wood = std(0x8a5a32), wood2 = std(0x6b4426), rope = std(0xd8c08a), stone = std(0xb8b0a0), stone2 = std(0x8e8678);
export const MAT = { std, wood, wood2, rope, stone, stone2 };

// bridges: planks, posts and rope rails
[...BRIDGES, DOCK].forEach(br => { const L0 = br.a.distanceTo(br.b), n = Math.floor(L0 / 1.1), dir = br.b.clone().sub(br.a).normalize(), yaw = Math.atan2(dir.x, dir.z), side = V(dir.z, 0, -dir.x);
  const plank = new THREE.BoxGeometry(6.6, .25, .9), im = new THREE.InstancedMesh(plank, wood, n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let k = 0; k < n; k++) { const t = (k + .5) / n, p = br.a.clone().lerp(br.b, t); p.y = 1.42 + Math.sin(t * Math.PI) * (br === DOCK ? .2 : 1.4); const pitch = Math.cos(t * Math.PI) * (br === DOCK ? 0 : 1.4 * Math.PI / L0);
    q.setFromEuler(new THREE.Euler(-pitch, yaw, (rand() - .5) * .03, 'YXZ')); m4.compose(p, q, V(1, 1, 1)); im.setMatrixAt(k, m4); }
  im.castShadow = true; im.receiveShadow = true; scene.add(im);
  for (let k = 0; k <= 6; k++) { const t = k / 6, base = br.a.clone().lerp(br.b, t); const y = 1.4 + Math.sin(t * Math.PI) * (br === DOCK ? .2 : 1.4); [-1, 1].forEach(sd => { const pp = base.clone().addScaledVector(side, sd * 3.2); const post = new THREE.Mesh(new THREE.CylinderGeometry(.16, .2, 4.4, 6), wood2); post.position.set(pp.x, y - .4, pp.z); add(post); }); }
  [-1, 1].forEach(sd => { const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12, p = br.a.clone().lerp(br.b, t).addScaledVector(side, sd * 3.2); p.y = 1.4 + Math.sin(t * Math.PI) * (br === DOCK ? .2 : 1.4) + 1.5 - Math.sin((t * 6 % 1) * Math.PI) * .25; pts.push(p); }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .07, 4), rope); scene.add(tube); }); });

// trees (instanced): trunks plus round tops, coloured per island
function trees(list) { const trunkG = new THREE.CylinderGeometry(.35, .5, 1, 6); trunkG.translate(0, .5, 0); const topG = new THREE.IcosahedronGeometry(1, 0);
  const tr = new THREE.InstancedMesh(trunkG, wood2, list.length), tp = new THREE.InstancedMesh(topG, std(0xffffff), list.length * 2); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); const c = new THREE.Color();
  list.forEach(([x, z, s, col], i) => { const y = groundY(x, z); m4.compose(V(x, y - .2, z), q, V(s, s * 3.2, s)); tr.setMatrixAt(i, m4);
    for (let k = 0; k < 2; k++) { q.setFromEuler(new THREE.Euler(rand(), rand() * 6, rand())); m4.compose(V(x + (k ? .6 : -.4) * s, y + s * (3 + k * 1.3), z + (k ? -.4 : .3) * s), q, V(s * (2.1 - k * .5), s * (1.8 - k * .4), s * (2.1 - k * .5))); tp.setMatrixAt(i * 2 + k, m4); tp.setColorAt(i * 2 + k, c.set(col).offsetHSL(0, 0, (rand() - .5) * .08)); } q.identity(); });
  [tr, tp].forEach(m => { m.castShadow = true; m.receiveShadow = true; scene.add(m); }); }
const TREECOL = [[0x6fae4a, 0xe8a03a, 0x9cc24a], [0x5aa060, 0x7fc070, 0xc8d860], [0xd88ab0, 0x9cc070, 0xe8b8d0], [0x8a9a8a, 0x7a8a7a]];
{ const list = []; ISLES.forEach((c, i) => { for (let k = 0; k < 26; k++) { const a = rand() * Math.PI * 2, r = ISLE_RS[i] - 10 + rand() * 9; const x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
    if (landH(x, z) < 1 || BRIDGES.some(b => segK(x, z, b.a, b.b)[1] < 8) || homeSpots(i).some(sp => Math.hypot(sp.p.x - x, sp.p.z - z) < 12)) continue; list.push([x, z, .8 + rand() * .7, TREECOL[i][k % TREECOL[i].length]]); } });
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + .4, x = Math.cos(a) * 16, z = Math.sin(a) * 16; if (BRIDGES.some(b => segK(x, z, b.a, b.b)[1] < 6) || segK(x, z, DOCK.a, DOCK.b)[1] < 6) continue; list.push([x, z, .9, 0x7fb860]); }
  trees(list); }
// rocks and flowers around the shores
{ const geo = new THREE.DodecahedronGeometry(1, 0); const im = new THREE.InstancedMesh(geo, stone2, 90); let n = 0; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  CENTRES.forEach((c, i) => { for (let k = 0; k < 18; k++) { const a = rand() * Math.PI * 2, r = edgeR(i, a) - .5 - rand() * 2; const x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; if ([...BRIDGES, DOCK].some(b => segK(x, z, b.a, b.b)[1] < 6)) continue; const s = .5 + rand() * 1.3; q.setFromEuler(new THREE.Euler(rand(), rand() * 6, rand())); m4.compose(V(x, groundY(x, z) + s * .2, z), q, V(s, s * .7, s)); if (n < 90) im.setMatrixAt(n++, m4); } });
  im.count = n; im.castShadow = true; scene.add(im);
  const fg = new THREE.IcosahedronGeometry(.28, 0); const fl = new THREE.InstancedMesh(fg, std(0xffffff, { emissive: 0x332211 }), 260); let f = 0; const fc = [0xff7fa0, 0xffd84a, 0xffffff, 0xb08aff, 0xff9a4a]; const c = new THREE.Color();
  ISLES.slice(0, 3).forEach((cc, i) => { for (let k = 0; k < 80; k++) { const a = rand() * Math.PI * 2, r = 8 + rand() * 30; const x = cc.x + Math.cos(a) * r, z = cc.z + Math.sin(a) * r; if (landH(x, z) < 1.1) continue; m4.compose(V(x, groundY(x, z) + .2, z), q.identity(), V(1, .6, 1)); fl.setMatrixAt(f, m4); fl.setColorAt(f++, c.set(fc[(k + i) % fc.length])); if (f >= 260) break; } });
  fl.count = f; scene.add(fl); }

// ---------- text on a board, and floating name signs
export function textTex(lines, { w = 512, h = 256, bg = '#f3e2bd', fg = '#3a2412', border = '#7a4a26', font = 'Lilita One, Arial Black, Arial', size = 64 } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
  if (bg) { c.fillStyle = bg; c.beginPath(); c.roundRect ? c.roundRect(6, 6, w - 12, h - 12, 26) : c.rect(6, 6, w - 12, h - 12); c.fill(); c.lineWidth = 10; c.strokeStyle = border; c.stroke(); }
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = [].concat(lines); L.forEach((t, i) => { let s = i === 0 ? size : size * .62; c.font = `${s}px ${font}`; while (c.measureText(t).width > w - 40 && s > 14) { s -= 2; c.font = `${s}px ${font}`; } c.fillText(t, w / 2, h / 2 + (i - (L.length - 1) / 2) * size * .95); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export function signBoard(p, yaw, lines, o = {}) { const g = new THREE.Group(); g.position.copy(p); g.rotation.y = yaw; const H = o.h || 2.6;
  [-1, 1].forEach(sd => { const post = new THREE.Mesh(new THREE.CylinderGeometry(.12, .14, H + .6, 6), wood2); post.position.set(sd * 1.5, (H + .6) / 2, 0); g.add(post); });
  const tex = textTex(lines, o); const board = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.8, .14), [wood, wood, wood, wood, new THREE.MeshStandardMaterial({ map: tex, roughness: .8 }), wood]); board.position.y = H; g.add(board); g.board = board; g.tex = tex;
  g.setText = (ln, oo) => { const t2 = textTex(ln, { ...o, ...oo }); board.material[4].map.dispose(); board.material[4].map = t2; board.material[4].needsUpdate = true; };
  return add(g); }
export function floatName(p, text, sub, color = '#fff6e0') { const tex = textTex(sub ? [text, sub] : [text], { w: 1024, h: 256, bg: null, fg: color, size: 120 }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); s.scale.set(28, 7, 1); s.position.copy(p); scene.add(s); return s; }
const NAMES = [['Story Island', 'Reading'], ['Science Island', 'Science'], ['Word Island', 'Words and Grammar'], ['Number Island', 'Maths']];
export const nameSprites = ISLES.map((c, i) => floatName(c.clone().add(V(0, 26, 0)), NAMES[i][0], NAMES[i][1]));

// ---------- landmarks in the middle of each island, and Lantern Rock on the hub
const glowM = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6, roughness: .4 });
export const glowSprites = []; const glowTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,220,140,1)'); g.addColorStop(.35, 'rgba(255,190,90,.55)'); g.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
export function glow(p, s = 3, color = 0xffd890) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sp.scale.setScalar(s); sp.position.copy(p); scene.add(sp); glowSprites.push(sp); return sp; }
export function lantern(p, lit = true) { const g = new THREE.Group(); g.position.copy(p); const post = new THREE.Mesh(new THREE.CylinderGeometry(.1, .13, 3.4, 6), wood2); post.position.y = 1.7; g.add(post);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(.9, .1, .1), wood2); arm.position.set(.4, 3.3, 0); g.add(arm);
  const lampM = lit ? glowM(0xffc860) : std(0x5a4a3a); const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(.36, 0), lampM); lamp.scale.y = 1.4; lamp.position.set(.8, 2.85, 0); g.add(lamp);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(.34, .3, 4), wood2); cap.position.set(.8, 3.35, 0); g.add(cap); add(g); g.lamp = lamp;
  g.light = (on) => { lamp.material = on ? glowM(0xffc860) : std(0x5a4a3a); if (on && !g.halo) g.halo = glow(lamp.getWorldPosition(V()), 4.5); if (g.halo) g.halo.visible = on; }; g.light(lit); return g; }
// Story Island: a giant open book and a campfire ring of stones
{ const c = ISLES[0], y = groundY(c.x, c.z); const g = new THREE.Group(); g.position.set(c.x, y, c.z); g.rotation.y = Math.atan2(-c.x, -c.z);
  [-1, 1].forEach(sd => { const cover = new THREE.Mesh(new THREE.BoxGeometry(4.2, .35, 5.6), std(0xb8402e)); cover.position.set(sd * 2.1, 1.6, 0); cover.rotation.z = -sd * .32; g.add(cover);
    const page = new THREE.Mesh(new THREE.BoxGeometry(3.9, .5, 5.2), std(0xfff6e0)); page.position.set(sd * 2.05, 1.95, 0); page.rotation.z = -sd * .32; g.add(page); });
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, 5.6, 8), std(0x8a2a1e)); spine.rotation.x = Math.PI / 2; spine.position.y = .95; g.add(spine);
  for (let i = 0; i < 9; i++) { const st = new THREE.Mesh(new THREE.DodecahedronGeometry(.5, 0), stone2); st.position.set(Math.cos(i / 9 * 6.28) * 2.2, .25, 7 + Math.sin(i / 9 * 6.28) * 2.2); g.add(st); }
  const fire = new THREE.Mesh(new THREE.ConeGeometry(.7, 1.8, 6), new THREE.MeshBasicMaterial({ color: 0xffa030 })); fire.position.set(0, .9, 7); g.add(fire); scene.userData.fire = fire; add(g); glow(g.localToWorld(V(0, 1.4, 7)), 6, 0xffa050); }
// Science Island: a glass greenhouse dome and a little windmill
{ const c = ISLES[1], y = groundY(c.x, c.z); const g = new THREE.Group(); g.position.set(c.x, y, c.z);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, roughness: .1, metalness: .1, transparent: true, opacity: .35, side: THREE.DoubleSide })); g.add(dome);
  const ribs = new THREE.Mesh(new THREE.SphereGeometry(5.02, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe8f0f0, wireframe: true })); g.add(ribs);
  for (let i = 0; i < 6; i++) { const pl = new THREE.Mesh(new THREE.IcosahedronGeometry(.9, 0), std([0x6aa84f, 0xe8843a, 0xd8443a][i % 3])); pl.position.set(Math.cos(i) * 2.6, .8, Math.sin(i) * 2.6); g.add(pl); }
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1, 8, 6), std(0xf0e6d0)); tower.position.set(8, 4, -3); g.add(tower); const blades = new THREE.Group(); blades.position.set(8, 7.6, -2.2);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.5, 4, .1), std(0xd8443a)); b.position.y = 2; const p = new THREE.Group(); p.rotation.z = i * Math.PI / 2; p.add(b); blades.add(p); } g.add(blades); scene.userData.mill = blades; add(g); }
// Word Island: a big nest with a giant speckled egg, ring of letter stones
{ const c = ISLES[2], y = groundY(c.x, c.z); const g = new THREE.Group(); g.position.set(c.x, y, c.z);
  const nest = new THREE.Mesh(new THREE.TorusGeometry(3.2, 1.1, 6, 16), std(0xa07040)); nest.rotation.x = Math.PI / 2; nest.position.y = .8; g.add(nest);
  const egg = new THREE.Mesh(new THREE.SphereGeometry(1.9, 14, 10), std(0xf6efe0, { flatShading: false })); egg.scale.y = 1.35; egg.position.y = 2.4; g.add(egg); scene.userData.egg = egg;
  'ABCDEFGH'.split('').forEach((ch, i) => { const a = i / 8 * Math.PI * 2; const st = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, .5), [stone, stone, stone, stone, new THREE.MeshStandardMaterial({ map: textTex([ch], { w: 128, h: 192, bg: '#c8c0b0', border: '#8e8678', size: 110 }) }), stone]); st.position.set(Math.cos(a) * 7, 1.1, Math.sin(a) * 7); st.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); g.add(st); });
  add(g); }
// Number Island: stone pillars in steps, hidden in mist for now
export const mist = []; { const c = ISLES[3], y = groundY(c.x, c.z); const g = new THREE.Group(); g.position.set(c.x, y, c.z);
  for (let i = 1; i <= 5; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.6, i * 1.4, 1.6), stone); p.position.set((i - 3) * 2.2, i * .7, 0); g.add(p); } add(g);
  const mm = new THREE.MeshLambertMaterial({ color: 0xe8e0f0, transparent: true, opacity: .55, depthWrite: false });
  for (let i = 0; i < 0; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), mm); const a = rand() * 6.28, r = rand() * 36; s.position.set(c.x + Math.cos(a) * r, 3 + rand() * 6, c.z + Math.sin(a) * r); s.scale.set(10 + rand() * 8, 4 + rand() * 3, 10 + rand() * 8); scene.add(s); mist.push(s); } }
// the hub: Lantern Rock with the big lamp, and two signposts
export const bigLamp = (() => { const g = new THREE.Group(); const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(4, 0), stone2); rock.scale.set(1, 1.4, 1); rock.position.y = 3.4; g.add(rock);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.25, .3, 4, 6), wood2); post.position.y = 9; g.add(post); const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), glowM(0xffc860)); lamp.scale.y = 1.4; lamp.position.y = 11.8; g.add(lamp);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1, 4), wood2); roof.position.y = 13.4; g.add(roof); g.position.set(0, groundY(0, 0), 0); add(g); g.halo = glow(V(0, g.position.y + 11.8, 0), 8); return g; })();
export const SIGNS = { desert: V(-8, 0, 11), valley: V(5, 0, HUB_R + 18) };
SIGNS.desert.y = groundY(SIGNS.desert.x, SIGNS.desert.z); SIGNS.valley.y = groundY(SIGNS.valley.x, SIGNS.valley.z);
signBoard(SIGNS.desert, -.5, ['To the Desert', 'Ride out and free the dinos'], { bg: '#e8c189', border: '#8e2418', fg: '#5a1a10' });
signBoard(SIGNS.valley, 0, ['Dino Valley', 'Back home'], { bg: '#cfe8b0', border: '#3f6a2a' });
export const START = V(0, 0, HUB_R + 12);

// ---------- per frame
export function updateWorld(dt, T, focus) {
  if (scene.userData.fire) scene.userData.fire.scale.set(1 + Math.sin(T * 13) * .12, 1 + Math.sin(T * 9) * .2, 1);
  if (scene.userData.mill) scene.userData.mill.rotation.z += dt * .8;
  if (scene.userData.egg) scene.userData.egg.rotation.z = Math.sin(T * 2.1) * Math.max(0, Math.sin(T * .7)) * .08;
  mist.forEach((m, i) => { m.position.x += Math.sin(T * .2 + i) * dt * .6; });
  glowSprites.forEach((g, i) => { g.material.opacity = .8 + Math.sin(T * 3 + i * 1.7) * .15; });
  sun.target.position.copy(focus); sun.position.copy(focus).add(SUNOFF); sky.position.copy(cam.position);
}
