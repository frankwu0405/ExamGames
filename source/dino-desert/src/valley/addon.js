// The Desert King inside the valley game: a small add-on that runs on top of the built Dino Valley page.
// It only uses what the valley shares on window.__dvApp (save, scene, sky, camera moves, the ranger) and adds:
//  - the King's sand under and around the bottom of the islands (after the Raid),
//  - the opening: an empty valley, the ground shakes, sand pours in under the island, and the King speaks from far off (never shown),
//  - a spot at the island's edge where you ride off onto the sand into the desert page,
//  - in the test copy only: a small test menu (replay the Raid, sample save, go to the desert).
import { Group, Mesh, InstancedMesh, PlaneGeometry, BoxGeometry, DodecahedronGeometry, CylinderGeometry, ConeGeometry, RingGeometry, CircleGeometry, SphereGeometry, TorusGeometry,
  MeshLambertMaterial, MeshBasicMaterial, Sprite, SpriteMaterial, CanvasTexture, Color, Vector3, Object3D, DoubleSide, SRGBColorSpace, RepeatWrapping, Float32BufferAttribute } from 'three';

import { openExam } from '../exam/exam.js';
import { setPicBase } from '../exam/pics.js';
import { finalsQuestion, CSS as FQ_CSS } from './finalsq.js';
const TEST = typeof __TEST__ !== 'undefined' && __TEST__;
const DESERT_URL = 'desert/';
const EXIT = { x: -39.5, z: -34.8 }; // the island's edge where the tracks go over (north-west rim of the main island)
const OUT = new Vector3(EXIT.x, 0, EXIT.z).normalize(); // outward from the island
const KING = { x: -175, z: -335 }; // where the King's cliffs and towers stand on the horizon, out along the tracks

const wait = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a + (b - a) * k;
const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v); } e.append(...kids); return e; };

// ---------- the island shapes (copied from the valley's own numbers) ----------
const mainR = th => 2 * (30 + Math.sin(th * 3) * 2.2 + Math.cos(th * 5 + 1) * 1.4 + Math.sin(th * 7 + 2) * .8) + .8;
const ISLES = [{ x: 116, z: 8, r: 30 }, { x: -12, z: 102, r: 24 }, { x: -114, z: 14, r: 26 }, { x: 62, z: -104, r: 24 }];
function edgeDist(x, z) { // how far outside the nearest island's edge (negative = on top of an island)
  const th = Math.atan2(-z / .82, x); let d = Math.hypot(x, z / .82) - mainR(th);
  for (const i of ISLES) d = Math.min(d, Math.hypot(x - i.x, z - i.z) - i.r);
  return d;
}
const dunes = (x, z) => Math.sin(x * .035 + z * .012) * 1.6 + Math.sin(z * .05 - x * .02) * 1.1 + Math.sin(x * .11 + z * .09) * .35 + Math.sin((x + z) * .021) * 2.2;
export function sandY(x, z) {
  const d = Math.max(edgeDist(x, z), 0), near = Math.exp(-d / 18);
  let y = mix(-11 + dunes(x, z), -2.4 + dunes(x, z) * .15, near); // drifts piled against the cliffs
  // the ramp: where the tracks go, the sand is piled right up to the grass
  const px = x - EXIT.x, pz = z - EXIT.z, t = px * OUT.x + pz * OUT.z, s = Math.abs(-px * OUT.z + pz * OUT.x);
  const w = (1 - smooth(9, 17, s)) * smooth(-14, -6, t);
  y = mix(y, mix(.38, y, smooth(0, 55, t)), w);
  return y;
}

// ---------- textures drawn on canvases ----------
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }
const printTex = () => canvasTex(128, 128, (g) => { // a giant three-toed footprint
  g.fillStyle = 'rgba(70,44,24,.78)'; g.translate(64, 70);
  g.beginPath(); g.ellipse(0, 22, 20, 24, 0, 0, 7); g.fill();
  for (const a of [-.5, 0, .5]) { g.save(); g.rotate(a); g.beginPath(); g.ellipse(0, -22, 8, 26, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-6, -46); g.lineTo(0, -62); g.lineTo(6, -46); g.fill(); g.restore(); }
});
const bannerTex = () => canvasTex(128, 192, (g, w, h) => { // red banner with a gold crown
  g.fillStyle = '#9b1d17'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w / 2, h - 34); g.lineTo(0, h); g.closePath(); g.fill();
  g.strokeStyle = '#e7b43c'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, 40);
  g.fillStyle = '#f2c14e'; g.strokeStyle = '#6b3a0c'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(28, 120); g.lineTo(22, 66); g.lineTo(44, 90); g.lineTo(64, 58); g.lineTo(84, 90); g.lineTo(106, 66); g.lineTo(100, 120); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d33'; [[44, 108], [64, 104], [84, 108]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); });
});
const sandTex = () => canvasTex(256, 256, (g, w, h) => { // fine ripples, used as a light detail map
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(150,110,60,${Math.random() * .12})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  g.strokeStyle = 'rgba(160,115,60,.16)'; g.lineWidth = 2;
  for (let y = 0; y < h; y += 9) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * .05 + y) * 3); g.stroke(); }
});

// ---------- building the scenery ----------
function buildSand() {
  const S = 1100, N = 260, geo = new PlaneGeometry(S, S, N, N); geo.rotateX(-Math.PI / 2); geo.translate(-60, 0, -90);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new Color(), lo = new Color(0xc79a5e), hi = new Color(0xf0d39a);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = sandY(x, z); p.setY(i, y);
    const k = clamp(.55 + (sandY(x + 2, z + 2) - y) * .35 + Math.sin(x * .7 + z * .3) * .04, 0, 1); c.copy(lo).lerp(hi, k); col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const tex = sandTex(); tex.wrapS = tex.wrapT = RepeatWrapping; tex.repeat.set(90, 90);
  const m = new Mesh(geo, new MeshLambertMaterial({ vertexColors: true, map: tex })); m.receiveShadow = true; m.name = 'desertSand';
  return m;
}

function buildKingdom() { // red cliffs, the outer wall and the palace towers, far off along the tracks
  const g = new Group(); g.name = 'desertKingdom'; const haze = new Color(0xe8c9a0);
  const mat = (c, k = .45) => new MeshBasicMaterial({ color: new Color(c).lerp(haze, k), fog: false });
  const cliff = mat(0x9a3b22), cliff2 = mat(0x7f2d1a, .5), wall = mat(0xa86a3c, .5), gold = mat(0xe2a530, .35), red = mat(0xa01c14, .4);
  const dir = new Vector3(KING.x, 0, KING.z).normalize(), side = new Vector3(-dir.z, 0, dir.x);
  const at = (f, s, y = 0) => new Vector3(KING.x, y, KING.z).addScaledVector(dir, f).addScaledVector(side, s);
  for (let i = -6; i <= 6; i++) { // mesas
    const h = 22 + ((i * 37) % 17 + 17) % 17 * 2.2, w = 26 + (i % 3) * 9, m = new Mesh(new CylinderGeometry(w * .8, w, h, 7), i % 2 ? cliff : cliff2);
    m.position.copy(at(30 + (i * i) % 5 * 8, i * 42, h / 2 - 12)); m.rotation.y = i; g.add(m);
  }
  for (let i = -9; i <= 9; i++) { // the outer wall, in a curve
    const a = i / 9 * 1.1, p = at(-20 + (1 - Math.cos(a)) * 120, Math.sin(a) * 260, 0);
    const seg = new Mesh(new BoxGeometry(34, 16, 6), wall); seg.position.copy(p).setY(-2); seg.lookAt(at(160, 0, -2)); seg.rotateY(Math.PI / 2); g.add(seg);
    if (i % 3 === 0) { const t = new Mesh(new CylinderGeometry(6, 7, 30, 6), wall); t.position.copy(p).setY(5); g.add(t); const r = new Mesh(new ConeGeometry(8, 10, 6), red); r.position.copy(p).setY(25); g.add(r); }
  }
  const pal = at(110, 0, 0); // the palace, high on the red cliff in the middle
  const rock = new Mesh(new CylinderGeometry(52, 70, 46, 8), cliff); rock.position.copy(pal).setY(10); g.add(rock);
  [[0, 0, 70, 12], [-26, 10, 54, 9], [26, 10, 54, 9], [-12, -18, 46, 8], [14, -18, 46, 8]].forEach(([s, f, h, r]) => {
    const p = pal.clone().addScaledVector(side, s).addScaledVector(dir, f), t = new Mesh(new CylinderGeometry(r * .8, r, h, 8), wall); t.position.copy(p).setY(33 + h / 2); g.add(t);
    const c = new Mesh(new ConeGeometry(r * 1.15, h * .32, 8), gold); c.position.copy(p).setY(33 + h + h * .16); g.add(c);
  });
  g.traverse(o => { o.castShadow = o.receiveShadow = false; o.matrixAutoUpdate = true; });
  return g;
}

function buildRaidProps(groundY) {
  const g = new Group(); g.name = 'desertRaid';
  // the tracks: from the middle of the valley out over the edge and down the sand
  const prints = []; const from = new Vector3(6, 0, 2), to = new Vector3(EXIT.x, 0, EXIT.z).addScaledVector(OUT, 34);
  const len = from.distanceTo(to), step = 3.4, dir = to.clone().sub(from).normalize(), side = new Vector3(-dir.z, 0, dir.x);
  for (let i = 0, n = Math.floor(len / step); i < n; i++) {
    const p = from.clone().addScaledVector(dir, i * step + Math.sin(i * .7) * .4).addScaledVector(side, (i % 2 ? 1 : -1) * 1.5 + Math.sin(i * .23) * 2);
    const onIsland = edgeDist(p.x, p.z) < -1; p.y = onIsland ? groundY(p.x, p.z) + .07 : sandY(p.x, p.z) + .1; prints.push({ p, yaw: Math.atan2(dir.x, dir.z) + (i % 2 ? .12 : -.12) });
  }
  const pm = new InstancedMesh(new PlaneGeometry(2.6, 2.6), new MeshBasicMaterial({ map: printTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), prints.length);
  const O = new Object3D();
  prints.forEach(({ p, yaw }, i) => { O.position.copy(p); O.rotation.set(-Math.PI / 2, 0, yaw + Math.PI); O.updateMatrix(); pm.setMatrixAt(i, O.matrix); });
  pm.renderOrder = 3; g.add(pm);
  // crown banners on poles: two where the tracks go over, two more in the valley
  const bt = bannerTex(), pole = new MeshLambertMaterial({ color: 0x5a3a20 }), cloth = new MeshLambertMaterial({ map: bt, side: DoubleSide });
  const banner = (x, z, rot) => { const b = new Group(), y = groundY(x, z); const p = new Mesh(new CylinderGeometry(.18, .22, 9, 6), pole); p.position.y = 4.5; p.castShadow = true; b.add(p);
    const c = new Mesh(new PlaneGeometry(2.6, 3.9), cloth); c.position.set(1.4, 6.6, 0); c.castShadow = true; b.add(c); b.position.set(x, y, z); b.rotation.y = rot; b.userData.cloth = c; g.add(b); return b; };
  const b1 = banner(EXIT.x + 7, EXIT.z - 4, 2.2), b2 = banner(EXIT.x - 3, EXIT.z + 7, 2.2), b3 = banner(-18, -26, .4), b4 = banner(30, -24, -.6);
  g.userData.banners = [b1, b2, b3, b4];
  // smashed fences along the way
  const wood = new MeshLambertMaterial({ color: 0x8a5a33 });
  [[-6, -16, .3], [-24, -22, -.4], [24, -8, 1.1], [-30, -30, .9], [3, 9, -.2]].forEach(([x, z, r], k) => {
    const f = new Group(), y = groundY(x, z);
    for (let i = 0; i < 4; i++) { const post = new Mesh(new BoxGeometry(.35, 2.2, .35), wood); post.position.set(i * 1.6 - 2.4, 1.1, 0); post.rotation.z = (i % 2 ? .5 : -.25) * (k % 2 ? 1 : -1); post.castShadow = true; f.add(post); }
    const rail = new Mesh(new BoxGeometry(5.5, .3, .2), wood); rail.position.set(.6, .5, .4); rail.rotation.set(.2, .3, .4); f.add(rail);
    const rail2 = new Mesh(new BoxGeometry(3, .3, .2), wood); rail2.position.set(-2, .2, -.8); rail2.rotation.set(1.4, -.6, 0); f.add(rail2);
    f.position.set(x, y, z); f.rotation.y = r; g.add(f);
  });
  return g;
}

function buildExitMarker(groundY) { // a soft pulsing ring and a sign where you ride off onto the sand
  const g = new Group(); g.name = 'desertExit';
  const x = EXIT.x - OUT.x * 5, z = EXIT.z - OUT.z * 5, y = groundY(x, z);
  const ring = new Mesh(new RingGeometry(2.2, 3, 40), new MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .8, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + .12, z); g.add(ring);
  const disc = new Mesh(new CircleGeometry(2.2, 40), new MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: .25, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2; disc.position.set(x, y + .1, z); g.add(disc);
  const wood = new MeshLambertMaterial({ color: 0x6b4426 }), post = new Mesh(new BoxGeometry(.3, 3.4, .3), wood); post.position.set(x + 3.4, y + 1.7, z); g.add(post);
  const sign = new Mesh(new PlaneGeometry(3, 1.3), new MeshLambertMaterial({ side: DoubleSide, map: canvasTex(256, 112, (c, w, h) => {
    c.fillStyle = '#c9965a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#5a3416'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = '#3a200c'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DESERT ➜', w / 2, h / 2 + 2); }) }));
  sign.position.set(x + 3.4, y + 3, z); sign.rotation.y = Math.atan2(OUT.x, OUT.z) + Math.PI / 2; g.add(sign);
  g.userData = { ring, disc, at: new Vector3(x, y + 1.5, z), x, z };
  return g;
}

// ---------- Tops' lines: our own dialog box in the valley's style (the valley's own one can be stuck on "skip") ----------
let topsFace = '';
function grabFace() { const t = document.querySelector('#title .title-dinos'); if (t && t.children[1]) topsFace = t.children[1].outerHTML; }
let dlg = null, skipAll = false;
const KING_FACE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%"><defs><radialGradient id="kg" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#ffcf5a"/><stop offset=".45" stop-color="#f07a1e"/><stop offset="1" stop-color="#7a1a08"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#kg)"/><path fill="#140a05" d="M14 100 C18 84 22 70 27 60 C29 50 31 42 38 37 C46 31 60 30 72 33 C80 35 88 38 93 43 C96 46 96 50 93 52 L84 53 L86 56 L80 55 L81 58 L74 57 L75 60 C70 63 62 65 55 65 C50 67 47 71 47 76 C48 84 52 92 55 100 Z"/><path fill="#140a05" stroke="#ffd66b" stroke-width="1.6" stroke-linejoin="round" d="M37 37 L34 20 L42 28 L47 15 L52 27 L59 18 L58 35 C51 33 43 34 37 37 Z"/><circle cx="47" cy="20" r="2" fill="#ffd66b"/><circle cx="34.5" cy="22" r="1.5" fill="#ffd66b"/><circle cx="58.5" cy="20" r="1.5" fill="#ffd66b"/><path d="M60 41 L69 39 L66 44 Z" fill="#ff3b1a"/></svg>`;
const DASH_FACE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="50" fill="#dff3c8"/><path fill="#6fae3e" stroke="#2d2416" stroke-width="2.5" stroke-linejoin="round" d="M22 100 C24 86 26 74 30 66 C31 56 34 46 42 41 C52 35 66 36 76 40 C84 43 90 47 90 53 C90 58 85 60 79 60 L62 62 C56 64 53 68 53 74 C54 84 58 92 60 100 Z"/><path fill="#b8dc8a" d="M62 62 L79 60 C84 60 88 58 89 55 C80 57 70 57 60 58 Z"/><path d="M44 40 C47 33 52 31 56 33 M54 38 C57 32 62 31 65 34" stroke="#2d2416" stroke-width="2.5" fill="#4f8f2a" stroke-linecap="round"/><circle cx="60" cy="47" r="6.5" fill="#fff" stroke="#2d2416" stroke-width="2"/><circle cx="62" cy="47" r="3.2" fill="#2d2416"/><circle cx="63" cy="45.6" r="1.1" fill="#fff"/><path d="M70 58 Q75 61 81 58" stroke="#2d2416" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="36" cy="70" r="2.5" fill="#4f8f2a"/><circle cx="40" cy="80" r="2" fill="#4f8f2a"/><circle cx="31" cy="82" r="2.2" fill="#4f8f2a"/></svg>`;
// the King's voice has its own box (dark, with his silhouette). Its text shows at once: no typing effect.
let kbox = null;
function kingSay(text) {
  if (dlg) dlg.box.classList.add('hidden');
  if (!kbox) {
    const css = (e, st) => { Object.assign(e.style, st); return e; };
    const face = css(el('div', {}), { width: '92px', height: '92px', flex: '0 0 auto', borderRadius: '50%', border: '3px solid #f2b23c', overflow: 'hidden', boxShadow: '0 0 18px rgba(240,120,30,.7)', background: '#7a1a08' });
    face.innerHTML = KING_FACE;
    const who = css(el('div', {}, 'A voice from the desert'), { font: '700 14px Andika,system-ui,sans-serif', letterSpacing: '.08em', textTransform: 'uppercase', color: '#f2b23c', marginBottom: '4px' });
    const txt = css(el('div', {}), { font: '700 21px/1.35 Andika,system-ui,sans-serif', color: '#fbe9d2', minHeight: '2.7em' });
    const btn = (label, bg) => css(el('button', {}, label), { font: '700 15px Andika,system-ui,sans-serif', padding: '8px 14px', borderRadius: '14px', border: '3px solid #120a05', background: bg, color: '#2d2416', cursor: 'pointer', boxShadow: '0 3px 0 #120a05' });
    const next = btn('Next ▸', '#f2b23c'), skip = btn('Skip story', '#e9dcc4');
    const root = css(el('div', { class: 'desert-king-box' }, face, css(el('div', {}, who, txt), { flex: '1', minWidth: '0' }), css(el('div', {}, next, skip), { display: 'flex', flexDirection: 'column', gap: '8px' })),
      { position: 'fixed', left: '50%', bottom: '18px', transform: 'translateX(-50%)', width: 'min(94vw,720px)', boxSizing: 'border-box', display: 'none', alignItems: 'center', gap: '14px',
        background: '#2a1a10', border: '4px solid #120a05', borderRadius: '22px', padding: '14px 16px', boxShadow: '0 7px 0 #120a05,0 0 40px rgba(180,60,20,.45)', zIndex: '8800' });
    document.body.append(root); kbox = { root, txt, next, skip };
  }
  kbox.txt.textContent = text; kbox.root.style.display = 'flex';
  if (skipAll) return Promise.resolve();
  if (!/^R+O+A+R+!*$/.test(text)) try { const S = window.__dvApp.S; if ((S.settings ? S.settings.read !== false : true) && window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.pitch = .35; u.rate = .8; speechSynthesis.speak(u); } } catch { }
  return new Promise(res => {
    const done = () => { kbox.next.onclick = kbox.skip.onclick = null; res(); };
    kbox.next.onclick = e => { e.stopPropagation(); done(); };
    kbox.skip.onclick = e => { e.stopPropagation(); skipAll = true; try { speechSynthesis.cancel(); } catch { } done(); };
  });
}
function say(who, text) {
  if (who === 'king') return kingSay(text);
  if (kbox) kbox.root.style.display = 'none';
  if (!dlg) {
    const face = el('div', { class: 'dlg-face' }), name = el('div', { class: 'dlg-who' }), txt = el('div', { class: 'dlg-text' });
    const next = el('button', { class: 'btn small green dlg-next' }, 'Next ▸'), skip = el('button', { class: 'btn small paper dlg-skip' }, 'Skip story');
    const box = el('div', { class: 'dlg hidden desert-dlg' }, face, el('div', { class: 'dlg-body' }, name, txt), el('div', { class: 'dlg-btns' }, next, skip));
    document.body.append(box); dlg = { box, face, name, txt, next, skip };
  }
  const S = window.__dvApp.S, speak = S.settings ? S.settings.read !== false : true;
  dlg.box.classList.remove('hidden', 'narrate', 'villain', 'soft', 'king'); if (who === 'story') dlg.box.classList.add('narrate'); if (who === 'king') dlg.box.classList.add('villain', 'king');
  const face = who === 'tops' ? topsFace : who === 'dash' ? DASH_FACE : '';
  dlg.face.innerHTML = face; dlg.face.style.display = face ? '' : 'none'; const fs = dlg.face.querySelector('svg'); if (fs) { fs.style.width = '100%'; fs.style.height = '100%'; }
  dlg.name.textContent = who === 'tops' ? 'Tops' : who === 'dash' ? 'Dash' : ''; dlg.name.style.display = who === 'tops' || who === 'dash' ? '' : 'none';
  if (skipAll) return Promise.resolve();
  try { if (speak && window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = (S.settings && S.settings.rate) || .9; u.pitch = who === 'tops' ? 1.15 : who === 'dash' ? 1.35 : 1; if (who === 'dash') u.rate = 1;
    const v = speechSynthesis.getVoices().find(v => v.name === (S.settings && S.settings.voice)); if (v) u.voice = v; speechSynthesis.speak(u); } } catch { }
  return new Promise(res => {
    let n = 0; dlg.txt.textContent = ''; const iv = setInterval(() => { n += 2; dlg.txt.textContent = text.slice(0, n); if (n >= text.length) clearInterval(iv); }, 22);
    const done = () => { clearInterval(iv); dlg.next.onclick = dlg.skip.onclick = null; res(); };
    dlg.next.onclick = e => { e.stopPropagation(); if (dlg.txt.textContent.length < text.length) { clearInterval(iv); dlg.txt.textContent = text; return; } done(); };
    dlg.skip.onclick = e => { e.stopPropagation(); skipAll = true; try { speechSynthesis.cancel(); } catch { } done(); };
  });
}
const sayEnd = () => { if (dlg) dlg.box.classList.add('hidden'); if (kbox) kbox.root.style.display = 'none'; try { speechSynthesis.cancel(); } catch { } };

function fadeTo(on, ms = 600) { let f = document.getElementById('desert-fade'); if (!f) { f = el('div', { id: 'desert-fade' }); document.body.append(f); } f.style.transition = `opacity ${ms}ms`; void f.offsetWidth; f.style.opacity = on ? 1 : 0; return wait(ms); }
function titleCard(kick, title, text, go) {
  return new Promise(res => { const c = el('div', { class: 'desert-card' }, el('div', { class: 'k' }, kick), el('h2', {}, title), el('p', {}, text), el('button', { class: 'btn red', onclick: () => { c.remove(); res(); } }, go)); document.body.append(c); });
}

const CSS = `body.dk-shut .plabel{filter:grayscale(1);opacity:.62}body.dk-shut .plabel>span:first-child::before{content:'🔒 '}body.dk-shut .plabel .pips,body.dk-shut .plabel .stars,body.dk-shut .plabel .tarcount{display:none}
#desert-fade{position:fixed;inset:0;background:#1a120b;opacity:0;pointer-events:none;z-index:9000}
.desert-card{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9100;width:min(86vw,440px);background:#fff8e7;border:4px solid #2d2416;border-radius:22px;padding:22px 22px 20px;text-align:center;box-shadow:0 10px 0 #2d2416;font-family:Andika,system-ui,sans-serif;color:#2d2416}
.desert-card .k{font:700 13px Andika,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#a0451f}
.desert-card h2{font-family:'Lilita One',system-ui,sans-serif;font-weight:400;font-size:30px;margin:6px 0 8px;color:#9b1d17}
.desert-card p{font-size:17px;line-height:1.45;margin:0 0 16px}
.desert-go{position:fixed;z-index:60;transform:translate(-50%,-120%);white-space:nowrap;font:700 15px Andika,system-ui,sans-serif;padding:9px 14px;border-radius:999px;border:3px solid #2d2416;background:#ffd27a;color:#2d2416;box-shadow:0 4px 0 #2d2416;cursor:pointer;display:none}
.dk-exam-btn{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:60;display:none;gap:10px}
.dk-exam-btn.on{display:flex}.dk-exam-btn button{font:400 20px 'Lilita One',system-ui,sans-serif;padding:8px 16px;border-radius:16px;border:3px solid #2b1d12;background:#fff3d6;color:#2b1d12;box-shadow:0 5px 0 #2b1d12;cursor:pointer;line-height:1.1}
.dk-exam-btn button:last-child{background:#ffd98a}.dk-exam-btn small{display:block;font:700 12px Andika,system-ui,sans-serif;opacity:.75}.dk-exam-btn button:active{transform:translateY(3px);box-shadow:0 2px 0 #2b1d12}
.desert-go.on{display:block;animation:dgo 1.6s ease-in-out infinite}@keyframes dgo{50%{transform:translate(-50%,-135%)}}
body.cinema-on .desert-go,body.no-labels-story .desert-go{display:none!important}
.desert-dlg.king{background:#2a1a10;border-color:#120a05;box-shadow:0 7px 0 #120a05,0 0 40px rgba(180,60,20,.45);color:#fbe9d2}
.desert-dlg.king .dlg-who{color:#f2b23c;letter-spacing:.06em}
.desert-dlg.king .dlg-text{color:#fbe9d2;font-weight:700}
.desert-test{position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:9500;font:700 12px system-ui,sans-serif}
.desert-test>button{border:2px solid #2d2416;background:#fffbe6;border-radius:999px;padding:4px 10px;cursor:pointer;font:inherit}
.desert-test .m{display:none;flex-direction:column;gap:6px;margin-top:6px;background:#fff8e7;border:3px solid #2d2416;border-radius:14px;padding:10px;min-width:230px}
.desert-test.open .m{display:flex}.desert-test .m button{border:2px solid #2d2416;background:#ffe3a3;border-radius:10px;padding:8px;cursor:pointer;font:inherit;text-align:left}
.desert-test .m small{font-weight:400;color:#6a5a44;line-height:1.3}`;

// ---------- sounds made on the spot (no files): a deep rumble and a far-off roar ----------
let ac = null;
const actx = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { ac = null; } return ac; };
function noiseSrc(c, sec) { const b = c.createBuffer(1, Math.ceil(c.sampleRate * sec), c.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < d.length; i++) { last = (last + .04 * (Math.random() * 2 - 1)) / 1.04; d[i] = last * 3.5; } const s = c.createBufferSource(); s.buffer = b; return s; }
function rumble(sec = 5, vol = .7) {
  const c = actx(); if (!c) return; const t = c.currentTime, n = noiseSrc(c, sec), lp = c.createBiquadFilter(), g = c.createGain();
  lp.type = 'lowpass'; lp.frequency.value = 140; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .6); g.gain.setValueAtTime(vol, t + sec * .6); g.gain.linearRampToValueAtTime(0, t + sec);
  n.connect(lp).connect(g).connect(c.destination); n.start(t); n.stop(t + sec);
}
function roar(sec = 2.6, vol = .55) {
  const c = actx(); if (!c) return; const t = c.currentTime, o = c.createOscillator(), o2 = c.createOscillator(), n = noiseSrc(c, sec), bp = c.createBiquadFilter(), lp = c.createBiquadFilter(), g = c.createGain(), trem = c.createOscillator(), tg = c.createGain();
  o.type = 'sawtooth'; o2.type = 'sawtooth'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(48, t + sec); o2.frequency.setValueAtTime(142, t); o2.frequency.exponentialRampToValueAtTime(70, t + sec);
  bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = .8; lp.type = 'lowpass'; lp.frequency.value = 900; // far away: soft and muffled
  trem.frequency.value = 23; tg.gain.value = .35; trem.connect(tg).connect(g.gain);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .35); g.gain.setValueAtTime(vol * .9, t + sec * .55); g.gain.exponentialRampToValueAtTime(.001, t + sec);
  o.connect(lp); o2.connect(lp); n.connect(bp).connect(lp); lp.connect(g).connect(c.destination);
  [o, o2, n, trem].forEach(x => { x.start(t); x.stop(t + sec); });
}
function wind(sec = 8, vol = .3) {
  const c = actx(); if (!c) return; const t = c.currentTime, n = noiseSrc(c, sec), bp = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
  bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = .6; lfo.frequency.value = .35; lg.gain.value = 380; lfo.connect(lg).connect(bp.frequency);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 1.5); g.gain.setValueAtTime(vol, t + sec - 2); g.gain.linearRampToValueAtTime(0, t + sec);
  n.connect(bp).connect(g).connect(c.destination); n.start(t); n.stop(t + sec); lfo.start(t); lfo.stop(t + sec);
}
// the old saddle: a red blanket, a brown seat with a horn, and an empty saddlebag (for the friends you free)
function buildSaddle() { // the same saddle Dash wears in the desert (engine/dino.js addSaddle + fight.js addBag): blue blanket with gold trim, leather seat with a horn, belly strap, stirrups, a saddlebag
  const g = new Group(); g.name = 'dashSaddle';
  const k = new Group(); k.rotation.y = Math.PI / 2; g.add(k); // built facing +z as in the desert, turned to face the valley dino's +x
  const u = 1, w = .5, rh = w * 1.7;
  const blanket = new MeshLambertMaterial({ color: 0x2f6f8f, side: DoubleSide }), trim = new MeshLambertMaterial({ color: 0xf2b632 }), leather = new MeshLambertMaterial({ color: 0x7a4426 }), dark = new MeshLambertMaterial({ color: 0x3e2414 });
  const bagLeather = new MeshLambertMaterial({ color: 0x7a4a26, flatShading: true }), bagDark = new MeshLambertMaterial({ color: 0x4e2c14, flatShading: true });
  const bl = new Mesh(new CylinderGeometry(w * 1.08, w * 1.08, u * .95, 14, 1, true, -Math.PI * .5, Math.PI), blanket); bl.rotation.x = -Math.PI / 2; bl.position.y = -w * .92; k.add(bl);
  [-1, 1].forEach(sd => { const t = new Mesh(new BoxGeometry(u * .025, w * .14, u * .95), trim); t.position.set(sd * w * 1.07, -w * .9, 0); t.rotation.z = sd * .15; k.add(t); });
  const seat = new Mesh(new SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), leather); seat.scale.set(w * .62, u * .08, u * .3); seat.position.y = u * .01 + w * .16; k.add(seat);
  const cantle = new Mesh(new BoxGeometry(w * 1.0, u * .1, u * .05), leather); cantle.position.set(0, u * .07 + w * .16, -u * .25); cantle.rotation.x = .3; k.add(cantle);
  const horn = new Mesh(new CylinderGeometry(u * .025, u * .035, u * .13, 6), dark); horn.position.set(0, u * .09 + w * .16, u * .25); horn.rotation.x = .35; k.add(horn);
  const strap = new Mesh(new TorusGeometry(1, .035, 4, 18), dark); strap.scale.set(w * 1.12, rh * .62, 1); strap.rotation.y = Math.PI / 2; strap.position.y = -rh * .55; k.add(strap);
  [-1, 1].forEach(sd => { const st = new Mesh(new TorusGeometry(u * .04, u * .012, 4, 8), dark); st.position.set(sd * w * 1.12, -w * 1.5, u * .05); st.rotation.y = Math.PI / 2; k.add(st); });
  const bag = new Group(); const box = new Mesh(new BoxGeometry(u * .34, u * .42, u * .55), bagLeather); box.position.y = -u * .16; bag.add(box);
  const bs = new Mesh(new BoxGeometry(u * .36, u * .05, u * .08), bagDark); bs.position.y = -u * .1; bag.add(bs);
  bag.position.set(-w * 1.05, -w * .7, -u * .3); k.add(bag); // empty for now: Tops rides in it only once he's freed
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
// Dash's red bandana with the gold badge (engine/dino.js addBandana), tied round the valley raptor's neck and moving with it
function addBandana(r) {
  try {
    const bones = {}; r.sp.traverse(o => { if (o.isBone) bones[o.name.toLowerCase()] = o; });
    const head = bones.head, neck = bones.neck || bones.neck1 || bones.neck_1 || bones.body || bones.hips; if (!head || !neck) return null;
    r.sp.updateMatrixWorld(true); const h = head.getWorldPosition(new Vector3()), n = neck.getWorldPosition(new Vector3());
    const at = n.clone().lerp(h, bones.neck ? .35 : .7), axis = h.clone().sub(n).normalize();
    const ry = Math.max(.12, (r.len || 4) * .8 * .05), rx = ry * 1.1; // r.len is the full-size length; Dash is shrunk to .8
    const g = new Group(); const m = new MeshLambertMaterial({ color: 0xd8443a, side: DoubleSide });
    const band = new Mesh(new TorusGeometry(1, .22, 6, 20), m); band.scale.set(rx, ry, rx); g.add(band);
    const flap = new Mesh(new ConeGeometry(ry * .75, ry * 1.3, 3), m); flap.rotation.z = Math.PI; flap.position.set(0, -ry * 1.45, ry * .15); flap.scale.z = .3; g.add(flap);
    const badge = new Mesh(new CylinderGeometry(ry * .25, ry * .25, ry * .1, 12), new MeshLambertMaterial({ color: 0xf6c445 })); badge.rotation.x = Math.PI / 2; badge.position.set(0, -ry * 1.05, ry * .12); g.add(badge);
    g.position.copy(at); r.sp.parent.add(g); g.lookAt(at.clone().add(axis)); g.updateMatrixWorld(true); neck.attach(g); return g;
  } catch { return null; }
}
function buildShed(groundY, at) { // the ranger's tack shed, knocked about in the Raid, with a hay pile inside
  const g = new Group(); g.name = 'rangerShed'; const y = groundY(at.x, at.z);
  const wood = new MeshLambertMaterial({ color: 0x9a6a3e }), dark = new MeshLambertMaterial({ color: 0x6b4426 }), roofM = new MeshLambertMaterial({ color: 0xb5452e }), hay = new MeshLambertMaterial({ color: 0xe6c25a, flatShading: true });
  const floor = new Mesh(new BoxGeometry(5, .2, 4), dark); floor.position.y = .1; g.add(floor);
  const wall = (w, h, x, z, ry, tilt = 0) => { const m = new Mesh(new BoxGeometry(w, h, .2), wood); m.position.set(x, h / 2 + .2, z); m.rotation.set(tilt, ry, 0); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  wall(5, 3, 0, -2); wall(4, 3, -2.5, 0, Math.PI / 2); wall(4, 2.2, 2.5, .3, Math.PI / 2, .35);
  const roof = new Mesh(new BoxGeometry(5.6, .18, 4.6), roofM); roof.position.set(-.3, 3.1, -.2); roof.rotation.set(.12, 0, .22); roof.castShadow = true; g.add(roof);
  const door = new Mesh(new BoxGeometry(1.6, .12, 2.6), wood); door.position.set(1.2, .3, 3.2); door.rotation.y = .5; g.add(door);
  for (let i = 0; i < 7; i++) { const h = new Mesh(new DodecahedronGeometry(.55 + (i % 3) * .15, 0), hay); h.scale.y = .55; h.position.set(-1.1 + (i % 4) * .55, .45 + Math.floor(i / 4) * .35, -.8 + (i % 2) * .5); g.add(h); }
  const ring = new Mesh(new RingGeometry(2.4, 3.1, 40), new MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .8, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(0, .14, 3.4); g.add(ring);
  g.position.set(at.x, y, at.z); g.rotation.y = Math.atan2(-OUT.x, -OUT.z);
  g.userData = { ring, at: new Vector3(at.x, y + 2, at.z) }; return g;
}
const tweenMs = (ms, f) => new Promise(res => { const t0 = performance.now(); (function step() { const k = Math.min(1, (performance.now() - t0) / ms); f(k); if (k < 1) requestAnimationFrame(step); else res(); })(); });
const ease = k => k * k * (3 - 2 * k);

function buildDust() { // big soft clouds of sand far off toward the King's land (the King himself is never shown)
  const g = new Group(); g.name = 'desertDust';
  const tex = canvasTex(128, 128, (c, w) => { const r = c.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(214,160,96,.9)'); r.addColorStop(.6, 'rgba(200,140,80,.45)'); r.addColorStop(1, 'rgba(190,130,70,0)'); c.fillStyle = r; c.fillRect(0, 0, w, w); });
  const dir = new Vector3(KING.x, 0, KING.z).normalize(), side = new Vector3(-dir.z, 0, dir.x);
  for (let i = 0; i < 16; i++) {
    const sp = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, opacity: 0 }));
    const f = 250 + (i % 4) * 28, s = (i - 7.5) * 26 + Math.sin(i * 3.1) * 14, sc = 70 + (i * 37) % 60;
    sp.position.copy(dir.clone().multiplyScalar(f).addScaledVector(side, s)).setY(12 + (i % 3) * 14); sp.scale.set(sc * 1.6, sc, 1); sp.userData = { y0: sp.position.y, ph: i * .7 }; g.add(sp);
  }
  g.userData.at = dir.clone().multiplyScalar(270);
  return g;
}

// ---------- the add-on ----------
(async function start() {
  grabFace();
  let app; for (let i = 0; i < 600 && !(app = window.__dvApp) ; i++) await wait(100);
  if (!app || !app.valley || !app.valley.scene) return;
  grabFace();
  document.head.append(el('style', {}, CSS + FQ_CSS));
  // the baby dinos' questions come from the finals bank (the valley's picker asks this first); misses go to the desert's misses list
  window.__dvFinalsQ = () => finalsQuestion(m => { const d = S().desert = S().desert || {}; d.misses = d.misses || []; d.misses.unshift({ t: Date.now(), from: 'valley', ...m }); d.misses.length = Math.min(d.misses.length, 40); try { app.save(); } catch { } });
  const V = app.valley, S = () => app.S, walker = V.walker;
  const groundY = (x, z) => { try { const y = walker._dbg.groundY(x, z); if (isFinite(y)) return y; } catch { } return .6; };
  const desert = () => S().desert || {};
  const raidDone = () => desert().raid === 2; // 2 = the rebuilt opening (Dec 15); older test saves see it again

  // the camera: we remember it, and shake it while the ground rumbles (put back after each frame)
  let camera = null, shake = 0, shaken = null; const prevBR = V.scene.onBeforeRender, prevAR = V.scene.onAfterRender;
  V.scene.onBeforeRender = function (r, s, c, ...rest) { camera = c; if (prevBR) prevBR.call(this, r, s, c, ...rest);
    if (shake > .01) { shaken = c.position.clone(); c.position.x += (Math.random() - .5) * shake; c.position.y += (Math.random() - .5) * shake * .7; c.position.z += (Math.random() - .5) * shake; c.updateMatrixWorld(); } };
  V.scene.onAfterRender = function (r, s, c, ...rest) { if (shaken) { c.position.copy(shaken); c.updateMatrixWorld(); shaken = null; } if (prevAR) prevAR.call(this, r, s, c, ...rest); };

  // the sea: the valley's own big flat blue water. It drains away while the sand comes in.
  const sea = []; V.scene.traverse(o => { try {
    if (!o.isMesh || !o.geometry || !o.material || Array.isArray(o.material)) return; const col = o.material.color; if (!col || col.b < col.r + .08) return;
    o.geometry.computeBoundingSphere(); const bs = o.geometry.boundingSphere, sc = Math.max(o.scale.x, o.scale.z); const wp = new Vector3(); o.getWorldPosition(wp);
    if (bs && bs.radius * sc > 220 && Math.abs(wp.y) < 4) sea.push({ o, y: o.position.y, vis: o.visible });
  } catch { } });
  const sinkSea = k => sea.forEach(w => { w.o.position.y = w.y - 9 * k; w.o.visible = w.vis && k < .999; });

  // scenery, built once and shown after the Raid has happened
  // (the King's towers are no longer shown from the valley: the first look at his kingdom is the sky view after the first fight)
  const sand = buildSand(), props = buildRaidProps(groundY), exit = buildExitMarker(groundY), dust = buildDust();
  const SIDE = new Vector3(-OUT.z, 0, OUT.x), ROCK = { x: EXIT.x - OUT.x * 9 + SIDE.x * 4, z: EXIT.z - OUT.z * 9 + SIDE.z * 4 };
  { const rk = new Group(), mat = new MeshLambertMaterial({ color: 0x9a8c78, flatShading: true }), y = groundY(ROCK.x, ROCK.z);
    [[0, 0, 0, 2.6, 1.5], [1.9, 0, .8, 1.5, 1], [-1.6, 0, -.6, 1.3, .9]].forEach(([dx, dy, dz, r, h]) => { const m = new Mesh(new DodecahedronGeometry(r, 0), mat); m.scale.set(1, h, 1); m.position.set(dx, dy + r * h * .6, dz); m.rotation.set(dx, dz * 2, .3); m.castShadow = m.receiveShadow = true; rk.add(m); });
    rk.position.set(ROCK.x, y - .3, ROCK.z); rk.rotation.y = Math.atan2(OUT.x, OUT.z); props.add(rk); }
  const SHED = { x: -16, z: -8 }, shed = buildShed(groundY, SHED); props.add(shed);
  const shedSpot = () => shed.localToWorld(new Vector3(0, 0, 3.4));
  [sand, props, exit, dust].forEach(o => { o.visible = false; V.scene.add(o); });
  const showWorld = on => { sand.visible = props.visible = exit.visible = on; sand.position.y = 0; sinkSea(on ? 1 : 0); };

  // dinos: after the Raid the valley only shows the dinos you've brought home
  const roamers = () => { try { return (V.roamerList ? V.roamerList() : V._roamers) || []; } catch { return []; } };
  const setExact = list => { const r = roamers(); for (let i = 1; i < r.length && i - 1 < list.length; i++) if (r[i].id !== list[i - 1]) { realSet([]); break; } return realSet(list); }; // the valley keeps old dinos in place, so clear when the kinds differ
  const realSet0 = V.setDinos.bind(V), realSet = l => realSet0(l); let lastList = [];
  const metDash = () => raidDone() && !!desert().met;
  const homeList = list => { if (!raidDone()) return list; const freed = (desert().freed || []).length; const back = list.slice(0, Math.round(list.length * Math.min(1, freed / 20))); return metDash() ? ['raptor', ...back] : back; };
  V.setDinos = list => { lastList = list || []; return setExact(homeList(lastList)); };

  // Tops (the valley's home triceratops, always kept by the valley) was taken in the Raid: hidden until he is freed in the desert
  const topsGone = () => raiding || (raidDone() && !(desert().freed || []).includes('tops'));
  const hideObj = (o, off) => o.traverse(x => { if (off) { if (x.userData.__lm === undefined) x.userData.__lm = x.layers.mask; x.layers.disableAll(); } else if (x.userData.__lm !== undefined) { x.layers.mask = x.userData.__lm; delete x.userData.__lm; } });
  const offRide = () => { try { const r = walker.riding && walker.riding(); if (r) walker.dismount(true); } catch { } };

  // Dash: the small green raptor who hid behind the rock. In the valley he's a valley raptor, painted green, a bit smaller, and he follows you.
  let dashR = null, dashMode = 'follow';
  const paintDash = r => { r.ride = false; r.sp.scale.multiplyScalar(.8); r.k = (r.k || 1) * .8;
    r.sp.traverse(o => { if (!o.isMesh || !o.material || Array.isArray(o.material) || !o.material.color) return; const role = o.userData.role; const c = o.material.color;
      const lum = .3 * c.r + .59 * c.g + .11 * c.b; if (role === 'dark' || role === 'acc' || (!role && lum < .12)) return;
      o.material = o.material.clone(); o.material.color.setHex(role === 'belly' || (!role && lum > .55) ? 0xe9d27a : 0x3f8f4a); if (role === 'tex' && o.material.map) o.material.map = null; o.material.needsUpdate = true; }); if (!r.__band) r.__band = addBandana(r); };
  const hasSaddle = () => !!desert().saddle;
  const putSaddle = r => { if (!r || r.__saddle || !r.d3) return null; const sd = buildSaddle(), at = r.d3.saddle;
    sd.scale.setScalar(1.45 / (r.k || 1)); if (at) sd.position.set(at.x, at.y - .02 * 1.45 / (r.k || 1), 0); else sd.position.set(0, (r.top || 1) / (r.k || 1) * .7, 0);
    r.sp.add(sd); r.__saddle = sd; return sd; };
  const findDash = () => { const r = roamers().find(x => x.id === 'raptor' && !x.home); if (r && r !== dashR) { dashR = r; paintDash(r); } if (r && hasSaddle() && !r.__saddle) putSaddle(r); if (!r) dashR = null; return dashR; };
  const steer = (r, x, z, spd) => { r.tx = x; r.tz = z; r.pause = 0; r.route = r.route || []; r.speed = spd; r.gather = false; };
  const wpos = () => { const p = walker.pos; return typeof p === 'function' ? p() : p; };
  const refreshDinos = () => { try { app.refreshValley(); } catch { realSet(homeList(lastList)); } };

  let leaving = false, raiding = false, busy = false, tremble = false;
  const stationsShut = () => true; // Frank, 30 Dec: "All old contents must be locked from now on": the island's stations, Mount Rumble and the Tar Pit are the midterm review (Lessons 1-7, Maths Ch 1 and 5), so they stay shut. Finals practice: the Royal Exam, the Scroll Library, the baby dinos' questions and the desert
  // the "step onto the sand" button over the exit spot
  const go = el('button', { class: 'desert-go', onclick: () => (metDash() && !hasSaddle() ? findSaddle : rideOff)() }, '🏜️ Step onto the sand');
  document.body.append(go);
  // Old Quill's mock exam, right here on the main island (Frank, 28 Dec: "make it easily accessible in the main game").
  // It uses the same records as the desert's tent (S().desert.exam), and the shared exam record at the top of the save.
  setPicBase('desert/pics/');
  let examOn = false;
  const openQuill = lib => { if (examOn) return; examOn = true; skipAll = false;
    const j = S(), d = j.desert = j.desert || {};
    if (!Object.getOwnPropertyDescriptor(d, 'mockLog')) Object.defineProperty(d, 'mockLog', { get: () => j.mockLog, set: v => { j.mockLog = v; }, enumerable: false, configurable: true });
    try { V.lockControls(true); } catch { } document.body.classList.add('dk-exam-on');
    const reward = n => { j.amber = (j.amber || 0) + n; app.save(); };
    openExam(d, () => app.save(), { who: j.name || 'Lemon', valley: true, library: lib, reward, onClose: () => { examOn = false; document.body.classList.remove('dk-exam-on'); try { V.lockControls(false); } catch { } app.save(); } }); };
  // two places on the main island, like Rocket Base's Star Academy and Star Archive (Frank, 28 Dec)
  const examBtn = el('div', { class: 'dk-exam-btn' }, el('button', { onclick: () => openQuill(false) }, '🦕 Royal Exam', el('small', {}, 'mock papers · out of 100')), el('button', { onclick: () => openQuill(true) }, '📜 Scroll Library', el('small', {}, 'study cards · 3 questions')));
  document.body.append(examBtn);
  const hudShown = () => { const h = document.getElementById('hud'); return h && !h.classList.contains('hidden'); };
  let t0 = performance.now();
  (function tick() {
    const t = (performance.now() - t0) / 1000;
    if (exit.visible) { const k = .5 + .5 * Math.sin(t * 3); exit.userData.ring.scale.setScalar(1 + k * .15); exit.userData.ring.material.opacity = .5 + k * .4; }
    for (const b of props.userData.banners || []) b.userData.cloth.rotation.y = Math.sin(t * 2.3 + b.position.x) * .25;
    if (dust.visible) dust.children.forEach(sp => { sp.position.y = sp.userData.y0 + Math.sin(t * .6 + sp.userData.ph) * 5; sp.material.rotation = Math.sin(t * .2 + sp.userData.ph) * .4; });
    const rl = roamers();
    for (const r of rl) if (r.home && r.id === 'tri') { const off = topsGone(); if (r.__off !== off) { if (off && r.ridden) offRide(); hideObj(r.sp, off); r.__off = off; } }
    const dr = (metDash() || dashMode === 'script') ? findDash() : null;
    if (dr && dashMode === 'follow') { const me = wpos(); let tx = EXIT.x - OUT.x * 6, tz = EXIT.z - OUT.z * 6;
      if (me && walker.mode && walker.mode() === 'walk') { const h = walker.heading ? walker.heading() : 0; tx = me.x - Math.sin(h) * 2.6 + Math.cos(h) * 1.4; tz = me.z - Math.cos(h) * 2.6 - Math.sin(h) * 1.4; }
      const d = Math.hypot(tx - dr.sp.position.x, tz - dr.sp.position.z);
      if (d > 40) { dr.sp.position.set(tx, groundY(tx, tz), tz); }
      if (d > 1.6) steer(dr, tx, tz, d > 9 ? 4.5 : 2.4); else { dr.tx = dr.sp.position.x; dr.tz = dr.sp.position.z; dr.pause = .5; } }
    document.body.classList.toggle('dk-shut', stationsShut());
    examBtn.classList.toggle('on', hudShown() && !examOn && !busy && !leaving && !raiding && !document.body.classList.contains('cinema-on'));
    if (dr) dr.sp.rotation.z = tremble ? Math.sin(t * 38) * .05 : 0;
    shed.userData.ring.visible = metDash() && !hasSaddle(); exit.userData.ring.visible = !metDash() || hasSaddle();
    if (shed.userData.ring.visible) { const k = .5 + .5 * Math.sin(t * 3); shed.userData.ring.scale.setScalar(1 + k * .15); shed.userData.ring.material.opacity = .5 + k * .4; }
    const quest = !exit.visible || !metDash() ? null : hasSaddle() ? 'edge' : 'shed';
    if (!leaving && !busy && quest && hudShown() && walker.mode && walker.mode() === 'walk') { const me = wpos(), spot = quest === 'edge' ? exit.userData : shedSpot();
      if (me && Math.hypot(me.x - spot.x, me.z - spot.z) < 3) (quest === 'edge' ? rideOff : findSaddle)(); }
    go.textContent = quest === 'shed' ? '🐾 Look in the shed' : '🏜️ Step onto the sand';
    if (camera && quest && !busy && hudShown()) {
      const p = (quest === 'shed' ? shed.userData.at : exit.userData.at).clone().project(camera);
      if (p.z < 1 && Math.abs(p.x) < 1.1 && Math.abs(p.y) < 1.1) { go.classList.add('on'); go.style.left = ((p.x + 1) / 2 * innerWidth) + 'px'; go.style.top = ((1 - p.y) / 2 * innerHeight) + 'px'; }
      else go.classList.remove('on');
    } else go.classList.remove('on');
    requestAnimationFrame(tick);
  })();

  // the island's stations are closed while the dinos are gone: tapping one gets a word from Dash instead of the game
  // (the test copy's build sends every station opening, and every expedition stop, through window.__dvLock first)
  let shutTalk = false;
  window.__dvLock = id => {
    if (!stationsShut()) return false;
    if (shutTalk || busy || leaving || raiding) return true;
    shutTalk = true; skipAll = false;
    const st = (app.STATIONS || []).find(x => x.id === id), name = st ? st.name : 'station';
    (async () => { try {
      if (!raiding && raidDone()) { // the old midterm games are locked for good: point to the finals practice
        await say('dash', `The ${name} is the old midterm review, so it's locked now. Finals are coming!`);
        await say('dash', 'Try the Royal Exam or the Scroll Library at the bottom, tap a baby dino with a question, or ride into the desert with me!');
      } else {
        await say('dash', `The ${name} is closed. There are no dinos left to help out!`);
        await say('dash', hasSaddle() ? 'Let\'s go to the desert and bring everyone home!' : 'First, the old saddle in the ranger\'s shed. Then we can go!');
      }
    } finally { sayEnd(); shutTalk = false; } })();
    return true;
  };

  const cine = on => { V.setCinema(on); V.lockControls(on); document.body.classList.toggle('cinema-on', on); document.body.classList.toggle('no-labels-story', on);
    const hud = document.getElementById('hud'), isle = document.querySelector('.isle-wrap'); if (hud) hud.classList.toggle('hidden', on); if (isle) isle.classList.toggle('off', on); };
  const walkTo = async (x, z) => { try { if (!(walker.mode && walker.mode() === 'walk')) return; let done = false; walker.goAct(x, z, 1.2, () => { done = true; }); const t = performance.now(); while (!done && performance.now() - t < 9000) await wait(100); } catch { } };

  // ----- the saddle: Dash is fast, but the desert is huge. The old saddle is in the ranger's shed. -----
  async function findSaddle() {
    if (busy || hasSaddle()) return; busy = true; go.classList.remove('on'); skipAll = false;
    const sp = shedSpot(), a = shed.userData.at;
    try {
      await walkTo(sp.x, sp.z);
      cine(true); dashMode = 'script'; const dr = findDash();
      if (dr) steer(dr, sp.x + SIDE.x * 2, sp.z + SIDE.z * 2, 3);
      await V.flyTo([sp.x - OUT.x * 6 + SIDE.x * 5, a.y + 3.5, sp.z - OUT.z * 6 + SIDE.z * 5], [a.x, a.y - .8, a.z], 1.6);
      await say('story', 'The shed door is smashed and the roof is crooked. Hay is everywhere.');
      await say('dash', 'It\'s in here somewhere. Dig, dig, dig!');
      await say('story', 'Under the hay, something red pokes out. It\'s the old ranger saddle, with a bag on the side!');
      await fadeTo(true, 400); const sd = putSaddle(dr); if (sd) sd.scale.multiplyScalar(.01);
      const ds = S().desert = Object.assign(S().desert || {}, { saddle: true }); app.save();
      if (dr) { dr.sp.position.set(sp.x + OUT.x * 1.5, groundY(sp.x, sp.z), sp.z + OUT.z * 1.5); steer(dr, dr.sp.position.x, dr.sp.position.z, .1); }
      await V.flyTo([sp.x - OUT.x * 5 + SIDE.x * 4, a.y + 2.8, sp.z - OUT.z * 5 + SIDE.z * 4], [sp.x + OUT.x * 1.5, a.y - .6, sp.z + OUT.z * 1.5], .1);
      await fadeTo(false, 400);
      if (sd) { const s1 = sd.scale.x * 100; await tweenMs(500, k => sd.scale.setScalar(s1 * Math.max(.01, k < .7 ? k / .7 * 1.15 : 1.15 - (k - .7) / .3 * .15))); }
      await say('story', 'Buckle here… tighten there… The saddle fits Dash just right.');
      await say('dash', 'I look like a REAL desert runner! And the bag is empty… we can fill it with friends on the way home.');
      await say('dash', 'You ride, I run. Now let\'s follow the tracks to the edge!');
      sayEnd();
    } catch { } finally { cine(false); dashMode = 'follow'; busy = false; }
  }

  // ----- stepping onto the sand: scared, but together -----
  async function rideOff() {
    if (leaving) return; leaving = true; go.classList.remove('on'); skipAll = false;
    const { x, z } = exit.userData, nm = S().name || 'Ranger';
    const travel = () => fadeTo(true, 700).then(() => { location.href = DESERT_URL; });
    try {
      await walkTo(x, z);
      cine(true); dashMode = 'script'; const dr = findDash(); const ey = groundY(EXIT.x, EXIT.z);
      if (dr) steer(dr, EXIT.x - OUT.x * 1.5 + SIDE.x * 2, EXIT.z - OUT.z * 1.5 + SIDE.z * 2, 1.6);
      // low, behind the two of them, looking out over the endless sand
      await V.flyTo([x - OUT.x * 7 - SIDE.x * 2, ey + 2.6, z - OUT.z * 7 - SIDE.z * 2], [EXIT.x + OUT.x * 80, ey - 4, EXIT.z + OUT.z * 80], 2.2);
      wind(30, .28);
      await say('story', 'At the edge of the grass, the sand begins. It goes on and on, all the way to the sky.');
      tremble = true;
      await say('dash', 'It\'s so big… and so quiet.');
      rumble(2.5, .3);
      await say('story', 'A hot wind blows. Far, far away, something rumbles.');
      await say('dash', 'R-Ranger? My knees are wobbly. I\'m a little bit scared.');
      await say('story', `Ranger ${nm} is a little bit scared too. So the two of you stand very close together.`);
      await say('dash', 'Together, then. On three? One… two…');
      await say('dash', 'THREE!');
      tremble = false;
      // one careful step down onto the sand, both at once
      const on = { x: EXIT.x + OUT.x * 6 + SIDE.x * 2, z: EXIT.z + OUT.z * 6 + SIDE.z * 2 };
      if (dr) steer(dr, on.x, on.z, 1.1);
      await V.flyTo([EXIT.x - OUT.x * 2 - SIDE.x * 3, ey + 2.2, EXIT.z - OUT.z * 2 - SIDE.z * 3], [on.x + OUT.x * 30, ey - 6, on.z + OUT.z * 30], 3);
      await say('story', 'Crunch. Crunch. The sand is warm and soft. Nothing bites. Nothing roars.');
      await say('dash', 'We did it! We\'re in the desert! Hop in the saddle. Let\'s go and find our friends!');
      sayEnd();
    } catch { } finally { tremble = false; }
    travel();
  }

  // ----- the opening, part 1: the empty morning, the rumble, the King's voice from far off -----
  async function raid() {
    if (raiding) return; raiding = true; skipAll = false;
    const hud = document.getElementById('hud'), isle = document.querySelector('.isle-wrap'), nm = S().name || 'Ranger';
    const cinema = on => { V.setCinema(on); V.lockControls(on); document.body.classList.toggle('cinema-on', on); document.body.classList.toggle('no-labels-story', on); if (hud) hud.classList.toggle('hidden', on); if (isle) isle.classList.toggle('off', on); };
    const dustTo = (o, ms) => tweenMs(ms, k => dust.children.forEach(sp => { sp.material.opacity = mix(sp.material.opacity, o, k); }));
    try {
      await fadeTo(true, 500); offRide(); cinema(true); V.setSky('day'); showWorld(false); props.visible = true; realSet([]); dashMode = 'script';
      await V.flyTo([70, 60, 120], [0, 0, -10], .1);
      await fadeTo(false, 900);
      // 1. the morning
      const fly = V.flyTo([40, 34, 70], [-6, 0, -8], 5);
      await say('story', 'Morning in Dino Valley.');
      await say('story', `Ranger ${nm} steps outside to say good morning to the dinos…`); await fly;
      await V.flyTo([6, 11, 16], [-12, 0, -14], 2.4);
      await say('story', '…but nobody comes running. The valley is empty.');
      await say('story', 'The fences are smashed. Not one dino anywhere.');
      await V.flyTo([-24, 7, -14], [-38, 5.5, -30], 2.2);
      await say('story', 'Giant three-toed tracks cross the grass. And a red banner with a gold crown…');
      // 2. the rumble: the sea drains and the sand pours in under the island
      V.setSky('storm'); shake = .9; rumble(7, .75);
      await say('story', 'Then the ground starts to SHAKE!');
      const look = V.flyTo([EXIT.x - OUT.x * 14, 13, EXIT.z - OUT.z * 14], [EXIT.x + OUT.x * 120, -8, EXIT.z + OUT.z * 120], 2.6);
      sand.visible = true; sand.position.y = -16;
      const rise = tweenMs(6500, k => { const e = ease(k); sand.position.y = -16 * (1 - e); sinkSea(e); shake = .25 + .65 * (1 - k); });
      await say('story', 'Out past the cliffs, the sea is draining away…'); await look;
      await say('story', '…and SAND pours in under the island, all the way up to the grass!'); await rise; shake = 0;
      // 3. a roar from far off, and the King's voice. He is never shown.
      dust.visible = true; dustTo(.85, 2500); roar(); shake = .35; setTimeout(() => { shake = 0; }, 900);
      const d = dust.userData.at, far = V.flyTo([EXIT.x + OUT.x * 6, 12, EXIT.z + OUT.z * 6], [d.x, 22, d.z], 3.5);
      await say('king', 'ROOOOAAAAR!'); await far;
      await say('king', `Good morning, little ranger. Looking for your dinos?`);
      await say('king', 'They belong to ME now. They will haul my stone, dig my iron and build my palace.');
      await say('king', 'Dinos who only PLAY are no use to a king!');
      roar(1.8, .35);
      await say('king', 'My sand reaches all the way to your island now. Come and take them back… if you dare. HA HA HA!');
      V.setSky('dusk'); dustTo(0, 3000).then(() => { dust.visible = false; });
      await say('story', 'Then the voice is gone. Only the wind is left, blowing sand over the edge of the island.');
      // 4. Dash, the only dino left, peeks out from behind the rock
      const gy = groundY(ROCK.x, ROCK.z), hide = { x: ROCK.x + OUT.x * 3, z: ROCK.z + OUT.z * 3 }, peek = { x: ROCK.x + SIDE.x * 3.6 + OUT.x * .8, z: ROCK.z + SIDE.z * 3.6 + OUT.z * .8 }, meet = { x: ROCK.x - OUT.x * 5 + SIDE.x * 1.5, z: ROCK.z - OUT.z * 5 + SIDE.z * 1.5 };
      realSet(['raptor']); await wait(60); const dr = findDash();
      if (dr) { dr.sp.position.set(hide.x, groundY(hide.x, hide.z), hide.z); steer(dr, hide.x, hide.z, .1); dr.sp.rotation.y = Math.atan2(-OUT.x, -OUT.z); }
      await V.flyTo([ROCK.x - OUT.x * 13 + SIDE.x * 2, gy + 4.5, ROCK.z - OUT.z * 13 + SIDE.z * 2], [ROCK.x, gy + 1.4, ROCK.z], 2.4);
      await say('story', 'Then… a tiny sound. Scritch, scritch. Something is hiding behind that rock.');
      if (dr) steer(dr, peek.x, peek.z, 1.2); await wait(1300);
      await say('story', 'A small green raptor peeks out, shaking. It\'s Dash, the littlest dino in the valley!');
      if (dr) steer(dr, meet.x, meet.z, 2.2);
      await say('dash', 'Ranger! You came back! I hid behind this rock when the big dinos stomped in.');
      await say('dash', 'They took everyone. Even Tops! I\'m the only one left.');
      await say('dash', 'I\'m small… but I\'m FAST. Let\'s go and get them back. Together!');
      await say('dash', 'But the desert is SO big. You\'ll never keep up on foot… Wait! The old saddle in the ranger\'s shed! Then you can ride me!');
      sayEnd();
      await fadeTo(true, 600);
      const ds = S().desert = Object.assign(S().desert || {}, { raid: 2, met: true, at: Date.now() }); ds.v = ds.v || 1; app.save();
      dashMode = 'follow'; V.setSky('day'); cinema(false); showWorld(true); refreshDinos();
      try { if (walker.mode && walker.mode() === 'walk') walker.settle(1); else await V.flyTo([0, 190, 232], [0, 2, 0], .1); } catch { }
      await fadeTo(false, 700);
      await titleCard('Dash joins you!', 'Find the saddle', 'Dash will follow you now. Walk to the ranger\'s shed (the one with the crooked red roof) and look for the old saddle.', 'Let\'s go!');
      try { await V.flyTo([SHED.x + 30, 55, SHED.z + 70], [SHED.x, 0, SHED.z], 1.8); } catch { }
    } finally { raiding = false; shake = 0; sayEnd(); if (dashMode === 'script') dashMode = 'follow'; }
  }

  if (raidDone()) { showWorld(true); refreshDinos(); }

  // start the Raid the first time the valley is free (after the title screen and any welcome story)
  const idle = () => !document.getElementById('title') && hudShown() && !document.querySelector('.overlay') && !document.querySelector('.dlg:not(.hidden)') && !document.body.classList.contains('cinema-on') && !document.querySelector('.desert-card');
  let calm = 0;
  setInterval(() => {
    if (raiding || raidDone() || !S().intro) { calm = 0; return; }
    calm = idle() ? calm + 1 : 0;
    if (calm >= 4) { calm = 0; raid(); }
  }, 500);

  // ----- test copy only: a small menu -----
  if (TEST) {
    const KEY = 'dinoValleyTest.v1';
    const sample = () => { let j = {}; try { j = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { }
      Object.assign(j, { name: j.name || 'Tester', intro: true, storyVer: 1, toured: true, amber: Math.max(j.amber || 0, 120),
        dinos: Array.from(new Set([...(j.dinos || []), 'rex', 'stego', 'bronto', 'anky', 'raptor', 'para', 'pachy', 'diplo', 'dilo', 'maia', 'iguano', 'ptera'])) });
      delete j.desert; localStorage.setItem(KEY, JSON.stringify(j)); location.reload(); };
    const wipe = () => { if (!confirm('Wipe the test save? (Lemon\'s real save is not touched.)')) return; ['dinoValleyTest.v1', 'dinoValleyTest.beforeRestore', 'dinoValleyTest.quality', 'dinoDesertTest.v1'].forEach(k => localStorage.removeItem(k)); location.reload(); };
    const again = () => { box.classList.remove('open'); const d = S().desert; if (d) { d.raid = false; d.met = false; d.saddle = false; app.save(); } location.reload(); return; refreshDinos(); showWorld(false); raid(); };
    const box = el('div', { class: 'desert-test' },
      el('button', { onclick: () => box.classList.toggle('open') }, '🧪 Test copy'),
      el('div', { class: 'm' },
        el('small', {}, 'This is a hidden test copy with its own save. Lemon’s real game and save are not touched.'),
        el('button', { onclick: again }, '▶ Play the opening again'),
        el('button', { onclick: () => { box.classList.remove('open'); if (!raidDone()) { const d = S().desert = Object.assign(S().desert || {}, { raid: 2, met: true, saddle: true }); app.save(); } location.href = DESERT_URL; } }, '🏜️ Go to the desert'),
        el('button', { onclick: () => { location.href = DESERT_URL + '?palace'; } }, '👑 Jump to the King\'s Palace fight'),
        el('button', { onclick: () => { location.href = DESERT_URL + '?palace=titan'; } }, '👑 Jump to the Titan King round'),
        el('button', { onclick: sample }, '🦖 Start with a sample save (12 dinos)'),
        el('button', { onclick: wipe }, '🧹 Wipe the test save')));
    document.body.append(box);
  }
  window.__desertAddon = { raid, rideOff, sandY, showWorld };
})();
