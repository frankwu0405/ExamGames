// The Desert King inside the valley game: a small add-on that runs on top of the built Dino Valley page.
// It only uses what the valley shares on window.__dvApp (save, scene, sky, camera moves, the ranger) and adds:
//  - the King's sand under and around the bottom of the islands (after the Raid),
//  - the Raid opening (empty valley, tracks, crown banners, Tops' lines, the sand and the King's towers far off),
//  - a spot at the island's edge where you ride off onto the sand into the desert page,
//  - in the test copy only: a small test menu (replay the Raid, sample save, go to the desert).
import { Group, Mesh, InstancedMesh, PlaneGeometry, BoxGeometry, CylinderGeometry, ConeGeometry, RingGeometry, CircleGeometry,
  MeshLambertMaterial, MeshBasicMaterial, CanvasTexture, Color, Vector3, Object3D, DoubleSide, SRGBColorSpace, RepeatWrapping, Float32BufferAttribute } from 'three';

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
function say(who, text) {
  if (!dlg) {
    const face = el('div', { class: 'dlg-face' }), name = el('div', { class: 'dlg-who' }), txt = el('div', { class: 'dlg-text' });
    const next = el('button', { class: 'btn small green dlg-next' }, 'Next ▸'), skip = el('button', { class: 'btn small paper dlg-skip' }, 'Skip story');
    const box = el('div', { class: 'dlg hidden desert-dlg' }, face, el('div', { class: 'dlg-body' }, name, txt), el('div', { class: 'dlg-btns' }, next, skip));
    document.body.append(box); dlg = { box, face, name, txt, next, skip };
  }
  const S = window.__dvApp.S, speak = S.settings ? S.settings.read !== false : true;
  dlg.box.classList.remove('hidden', 'narrate', 'villain', 'soft'); if (who === 'story') dlg.box.classList.add('narrate');
  dlg.face.innerHTML = who === 'tops' ? topsFace : ''; dlg.face.style.display = who === 'tops' && topsFace ? '' : 'none';
  dlg.name.textContent = who === 'tops' ? 'Tops' : ''; dlg.name.style.display = who === 'tops' ? '' : 'none';
  if (skipAll) return Promise.resolve();
  try { if (speak && window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = (S.settings && S.settings.rate) || .9; u.pitch = who === 'tops' ? 1.15 : 1;
    const v = speechSynthesis.getVoices().find(v => v.name === (S.settings && S.settings.voice)); if (v) u.voice = v; speechSynthesis.speak(u); } } catch { }
  return new Promise(res => {
    let n = 0; dlg.txt.textContent = ''; const iv = setInterval(() => { n += 2; dlg.txt.textContent = text.slice(0, n); if (n >= text.length) clearInterval(iv); }, 22);
    const done = () => { clearInterval(iv); dlg.next.onclick = dlg.skip.onclick = null; res(); };
    dlg.next.onclick = e => { e.stopPropagation(); if (dlg.txt.textContent.length < text.length) { clearInterval(iv); dlg.txt.textContent = text; return; } done(); };
    dlg.skip.onclick = e => { e.stopPropagation(); skipAll = true; try { speechSynthesis.cancel(); } catch { } done(); };
  });
}
const sayEnd = () => { if (dlg) dlg.box.classList.add('hidden'); try { speechSynthesis.cancel(); } catch { } };

function fadeTo(on, ms = 600) { let f = document.getElementById('desert-fade'); if (!f) { f = el('div', { id: 'desert-fade' }); document.body.append(f); } f.style.transition = `opacity ${ms}ms`; void f.offsetWidth; f.style.opacity = on ? 1 : 0; return wait(ms); }
function titleCard(kick, title, text, go) {
  return new Promise(res => { const c = el('div', { class: 'desert-card' }, el('div', { class: 'k' }, kick), el('h2', {}, title), el('p', {}, text), el('button', { class: 'btn red', onclick: () => { c.remove(); res(); } }, go)); document.body.append(c); });
}

const CSS = `#desert-fade{position:fixed;inset:0;background:#1a120b;opacity:0;pointer-events:none;z-index:9000}
.desert-card{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9100;width:min(86vw,440px);background:#fff8e7;border:4px solid #2d2416;border-radius:22px;padding:22px 22px 20px;text-align:center;box-shadow:0 10px 0 #2d2416;font-family:Andika,system-ui,sans-serif;color:#2d2416}
.desert-card .k{font:700 13px Andika,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#a0451f}
.desert-card h2{font-family:'Lilita One',system-ui,sans-serif;font-weight:400;font-size:30px;margin:6px 0 8px;color:#9b1d17}
.desert-card p{font-size:17px;line-height:1.45;margin:0 0 16px}
.desert-go{position:fixed;z-index:60;transform:translate(-50%,-120%);white-space:nowrap;font:700 15px Andika,system-ui,sans-serif;padding:9px 14px;border-radius:999px;border:3px solid #2d2416;background:#ffd27a;color:#2d2416;box-shadow:0 4px 0 #2d2416;cursor:pointer;display:none}
.desert-go.on{display:block;animation:dgo 1.6s ease-in-out infinite}@keyframes dgo{50%{transform:translate(-50%,-135%)}}
body.cinema-on .desert-go,body.no-labels-story .desert-go{display:none!important}
.desert-test{position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:9500;font:700 12px system-ui,sans-serif}
.desert-test>button{border:2px solid #2d2416;background:#fffbe6;border-radius:999px;padding:4px 10px;cursor:pointer;font:inherit}
.desert-test .m{display:none;flex-direction:column;gap:6px;margin-top:6px;background:#fff8e7;border:3px solid #2d2416;border-radius:14px;padding:10px;min-width:230px}
.desert-test.open .m{display:flex}.desert-test .m button{border:2px solid #2d2416;background:#ffe3a3;border-radius:10px;padding:8px;cursor:pointer;font:inherit;text-align:left}
.desert-test .m small{font-weight:400;color:#6a5a44;line-height:1.3}`;

// ---------- the add-on ----------
(async function start() {
  grabFace();
  let app; for (let i = 0; i < 600 && !(app = window.__dvApp) ; i++) await wait(100);
  if (!app || !app.valley || !app.valley.scene) return;
  grabFace();
  document.head.append(el('style', {}, CSS));
  const V = app.valley, S = () => app.S, walker = V.walker;
  const groundY = (x, z) => { try { const y = walker._dbg.groundY(x, z); if (isFinite(y)) return y; } catch { } return .6; };
  const desert = () => S().desert || {};
  const raidDone = () => !!desert().raid;

  let camera = null; const prevBR = V.scene.onBeforeRender;
  V.scene.onBeforeRender = function (r, s, c, ...rest) { camera = c; if (prevBR) prevBR.call(this, r, s, c, ...rest); };

  // scenery, built once and shown after the Raid has happened
  const sand = buildSand(), kingdom = buildKingdom(), props = buildRaidProps(groundY), exit = buildExitMarker(groundY);
  [sand, kingdom, props, exit].forEach(o => { o.visible = false; V.scene.add(o); });
  const showWorld = on => { sand.visible = kingdom.visible = props.visible = on; exit.visible = on; };

  // dinos: after the Raid the valley only shows the dinos you've brought home
  const realSet = V.setDinos.bind(V); let lastList = [];
  const homeList = list => { if (!raidDone()) return list; const freed = (desert().freed || []).length; return list.slice(0, Math.round(list.length * Math.min(1, freed / 20))); };
  V.setDinos = list => { lastList = list || []; return realSet(homeList(lastList)); };
  const refreshDinos = () => { try { app.refreshValley(); } catch { realSet(homeList(lastList)); } };

  // the "ride into the desert" button over the exit spot
  const go = el('button', { class: 'desert-go', onclick: () => rideOff() }, '🏜️ Ride into the desert');
  document.body.append(go);
  const hudShown = () => { const h = document.getElementById('hud'); return h && !h.classList.contains('hidden'); };
  let t0 = performance.now();
  (function tick() {
    const t = (performance.now() - t0) / 1000;
    if (exit.visible) { const k = .5 + .5 * Math.sin(t * 3); exit.userData.ring.scale.setScalar(1 + k * .15); exit.userData.ring.material.opacity = .5 + k * .4; }
    for (const b of props.userData.banners || []) b.userData.cloth.rotation.y = Math.sin(t * 2.3 + b.position.x) * .25;
    if (camera && exit.visible && raidDone() && hudShown()) {
      const p = exit.userData.at.clone().project(camera);
      if (p.z < 1 && Math.abs(p.x) < 1.1 && Math.abs(p.y) < 1.1) { go.classList.add('on'); go.style.left = ((p.x + 1) / 2 * innerWidth) + 'px'; go.style.top = ((1 - p.y) / 2 * innerHeight) + 'px'; }
      else go.classList.remove('on');
    } else go.classList.remove('on');
    requestAnimationFrame(tick);
  })();

  let leaving = false;
  async function rideOff() {
    if (leaving) return; leaving = true; go.classList.remove('on');
    const { x, z } = exit.userData;
    const travel = () => fadeTo(true, 700).then(() => { location.href = DESERT_URL; });
    try {
      if (walker.mode && walker.mode() === 'walk') {
        let done = false; walker.goAct(x, z, 1.2, () => { done = true; }); const t = performance.now();
        while (!done && performance.now() - t < 9000) await wait(100);
        // a short look down the sand before the page changes
        V.lockControls(true); V.setCinema(true); document.body.classList.add('cinema-on');
        await V.flyTo([x - OUT.x * 10, 9, z - OUT.z * 10], [x + OUT.x * 60, -6, z + OUT.z * 60], 1.4);
      }
    } catch { }
    travel();
  }

  // ----- the Raid -----
  let raiding = false;
  async function raid() {
    if (raiding) return; raiding = true; skipAll = false;
    const hud = document.getElementById('hud'), isle = document.querySelector('.isle-wrap');
    const cinema = on => { V.setCinema(on); V.lockControls(on); document.body.classList.toggle('cinema-on', on); document.body.classList.toggle('no-labels-story', on); if (hud) hud.classList.toggle('hidden', on); if (isle) isle.classList.toggle('off', on); };
    try {
      await fadeTo(true, 500); cinema(true); V.setSky('storm'); showWorld(true); realSet([]);
      await V.flyTo([70, 60, 120], [0, 0, -10], .1);
      await fadeTo(false, 900);
      const fly = V.flyTo([40, 34, 70], [-6, 0, -8], 4);
      await say('story', 'Dawn. You ride home on Dash after an early-morning run…'); await say('story', '…but Dino Valley is quiet. Too quiet.'); await fly;
      await V.flyTo([6, 11, 16], [-12, 0, -14], 2.4);
      await say('tops', 'Ranger! You\'re back! I hid in the barn all night!');
      await say('tops', 'Giant dinos with crowns came in the dark. They smashed the fences and took EVERYONE!');
      await V.flyTo([-24, 7, -14], [-38, 5.5, -30], 2.2);
      await say('story', 'A red banner with a gold crown. It belongs to the Desert King.');
      await say('tops', 'He makes dinos work for him. Hauling stone, digging iron, building his palace.');
      V.setSky('dusk');
      const look = V.flyTo([EXIT.x - OUT.x * 14, 13, EXIT.z - OUT.z * 14], [EXIT.x + OUT.x * 120, -8, EXIT.z + OUT.z * 120], 3);
      await say('tops', 'And look at the water…'); await look;
      const far = V.flyTo([EXIT.x + OUT.x * 6, 12, EXIT.z + OUT.z * 6], [KING.x, 20, KING.z], 4.5);
      await say('tops', 'It\'s gone! His sandstorm filled it all in. The sand goes right up under our islands!');
      await far;
      await say('tops', 'His tracks go over the edge… all the way to those towers. That\'s his kingdom.');
      await say('tops', 'Dash is the only dino left. He can run on sand! Let\'s go get everyone back!');
      sayEnd();
      await fadeTo(true, 600);
      const d = S().desert = Object.assign(S().desert || {}, { raid: true, at: Date.now() }); d.v = d.v || 1; app.save();
      V.setSky('day'); cinema(false); refreshDinos();
      try { if (walker.mode && walker.mode() === 'walk') walker.settle(1); else await V.flyTo([0, 190, 232], [0, 2, 0], .1); } catch { }
      await fadeTo(false, 700);
      await titleCard('The Desert King', 'Ride off the edge!', 'The King\'s tracks go over the island\'s edge, where the crown banners are. Walk there with Dash and ride onto the sand.', 'Let\'s go!');
      try { await V.flyTo([EXIT.x + 35, 70, EXIT.z + 95], [EXIT.x, 0, EXIT.z], 1.8); } catch { }
    } finally { raiding = false; sayEnd(); }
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
    const again = () => { box.classList.remove('open'); const d = S().desert; if (d) { d.raid = false; app.save(); } refreshDinos(); showWorld(false); raid(); };
    const box = el('div', { class: 'desert-test' },
      el('button', { onclick: () => box.classList.toggle('open') }, '🧪 Test copy'),
      el('div', { class: 'm' },
        el('small', {}, 'This is a hidden test copy with its own save. Lemon’s real game and save are not touched.'),
        el('button', { onclick: again }, '▶ Play the Raid again'),
        el('button', { onclick: () => { box.classList.remove('open'); if (!raidDone()) { const d = S().desert = Object.assign(S().desert || {}, { raid: true }); app.save(); } location.href = DESERT_URL; } }, '🏜️ Go to the desert'),
        el('button', { onclick: sample }, '🦖 Start with a sample save (12 dinos)'),
        el('button', { onclick: wipe }, '🧹 Wipe the test save')));
    document.body.append(box);
  }
  window.__desertAddon = { raid, rideOff, sandY, showWorld };
})();
