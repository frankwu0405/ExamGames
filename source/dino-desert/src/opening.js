// The end of the opening (phase O4, Frank 15 Dec): after the first battle the King's map unrolls in front of you,
// then a sky view: the camera rises from the landing over the whole half-circle kingdom (four walled lands, the Palace
// in the middle, the islands in the sand), and dives down to the Red Badlands' outer wall. Then the map screen opens.
import * as THREE from 'three';
import { V, h, cam, S, newWorld, setLook, setShot, say, ban, hush, ease, lerp } from './engine/core.js';
import { sound } from './engine/sound.js';
import { R, LAYERS, LANDING, polar, rad } from './world.js';

const std = (color, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color, flatShading: true }, o));
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---------------- 1. the map unrolls: a parchment scroll between two wooden rods, opening from the middle
export function unrollMap(mapSvg, who = 'Dash') {
  return new Promise(res => {
    const paper = h('div', { class: 'ur-paper' }); if (mapSvg) paper.append(mapSvg);
    const rodL = h('div', { class: 'ur-rod' }), rodR = h('div', { class: 'ur-rod' }), seal = h('div', { class: 'ur-seal' });
    const sheet = h('div', { class: 'ur-sheet' }, paper, rodL, rodR, seal);
    const line = h('div', { class: 'ur-say' }), go = h('button', { class: 'go ur-go' }, 'Look closer');
    const ov = h('div', { class: 'unroll' }, sheet, line, go); document.body.append(ov);
    const talk = (b, t) => { line.innerHTML = ''; line.append(h('b', {}, b), t); line.classList.add('on'); };
    (async () => {
      await wait(500); sound('pop'); seal.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(1.3)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }], { duration: 500, fill: 'forwards' });
      await wait(350); sound('whoosh', .7);
      const ms = 1500, ez = 'cubic-bezier(.3,.7,.3,1)';
      paper.animate([{ clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)' }], { duration: ms, easing: ez, fill: 'forwards' });
      rodL.animate([{ left: '50%' }, { left: '0%' }], { duration: ms, easing: ez, fill: 'forwards' });
      rodR.animate([{ left: '50%' }, { left: '100%' }], { duration: ms, easing: ez, fill: 'forwards' });
      await wait(ms + 300);
      talk(who, 'Whoa… the whole kingdom! Four walls, one inside the other, and the King\u2019s palace right in the middle.');
      await wait(1200); go.classList.add('on');
    })();
    go.onclick = () => { sound('start'); ov.remove(); res(); };
  });
}

// ---------------- 2. the sky view
function label(text, size = 1, color = '#fff6dc') {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 192; const c = cv.getContext('2d');
  c.font = 'bold 96px Arial Black, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 18; c.strokeStyle = 'rgba(43,29,18,.9)'; c.strokeText(text, 512, 96); c.fillStyle = color; c.fillText(text, 512, 96);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, opacity: 0, fog: false })); s.scale.set(160 * size, 30 * size, 1); s.renderOrder = 20; return s;
}
function ringHalf(r0, r1, color, y) { const m = new THREE.Mesh(new THREE.RingGeometry(Math.max(.1, r0), r1, 72, 1, 0, Math.PI), std(color, { side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; }
function wall(g, r, y, hgt = 16, step = 3) { // an arc of wall from one end of the flat edge to the other, with towers
  const stone = std(0x9a7b5c), dark = std(0x6e5640), roof = std(0x8e2418);
  for (let a = 0; a < 180; a += step) { const p0 = polar(a, r), p1 = polar(a + step, r), m = { x: (p0.x + p1.x) / 2, z: (p0.z + p1.z) / 2 }, len = Math.hypot(p1.x - p0.x, p1.z - p0.z) + .6;
    const b = new THREE.Mesh(new THREE.BoxGeometry(len, hgt, 5), stone); b.position.set(m.x, y + hgt / 2, m.z); b.rotation.y = rad(a + step / 2) + Math.PI / 2; g.add(b); }
  for (let a = 0; a <= 180; a += 20) { const p = polar(a, r), t = new THREE.Mesh(new THREE.CylinderGeometry(5, 6, hgt * 1.7, 8), dark); t.position.set(p.x, y + hgt * .85, p.z); g.add(t);
    const c = new THREE.Mesh(new THREE.ConeGeometry(7, 9, 8), roof); c.position.set(p.x, y + hgt * 1.7 + 4.5, p.z); g.add(c); }
}
function fort(g, a, r, y, s = 1) {
  const p = polar(a, r), stone = std(0x7d6450), roof = std(0x8e2418), gold = std(0xe2b23c);
  const keep = new THREE.Mesh(new THREE.BoxGeometry(26 * s, 26 * s, 26 * s), stone); keep.position.set(p.x, y + 13 * s, p.z); keep.rotation.y = rad(a); g.add(keep);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(5 * s, 6 * s, 38 * s, 8), stone); t.position.set(p.x + i * 15 * s, y + 19 * s, p.z + j * 15 * s); g.add(t);
    const c = new THREE.Mesh(new THREE.ConeGeometry(7 * s, 11 * s, 8), roof); c.position.set(t.position.x, y + 43 * s, t.position.z); g.add(c); });
  const fl = new THREE.Mesh(new THREE.BoxGeometry(1, 10 * s, 7 * s), gold); fl.position.set(p.x, y + 34 * s, p.z); g.add(fl);
}
function buildKingdom() {
  const g = new THREE.Group();
  const sand = new THREE.Mesh(new THREE.CircleGeometry(1500, 48), std(0xe3b878)); sand.rotation.x = -Math.PI / 2; g.add(sand);
  // each land a little higher than the one outside it, so the walls read as steps up to the Palace
  const Y = n => (4 - n) * 3 + 1;
  LAYERS.forEach(L => g.add(ringHalf(L.r0, L.r1, L.ground, Y(L.n))));
  LAYERS.forEach(L => wall(g, L.r1, Y(L.n), L.n === 1 ? 20 : 15));
  // the Palace: a red rock cliff with the King's palace on top (the King himself stays out of sight)
  const cliff = new THREE.Mesh(new THREE.CylinderGeometry(R[1] * .85, R[1], 34, 24, 1, false, -Math.PI / 2, Math.PI), std(0x8a5a40)); cliff.position.y = 17; g.add(cliff);
  const cap = ringHalf(0, R[1] * .85, 0x9e6a48, 34.2); g.add(cap);
  const pal = std(0xd8c0a0), gold = std(0xe2b23c, { emissive: 0x3a2400 }), red = std(0x8e2418);
  [[0, 22, 40, 26], [0, 18, 26, 46], [-22, 10, 12, 34], [22, 10, 12, 34]].forEach(([x, zb, w, hh]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, w), pal); b.position.set(x, 34 + hh / 2, -zb); g.add(b); });
  [[0, 18, 46], [-22, 10, 34], [22, 10, 34]].forEach(([x, zb, hh]) => { const sp = new THREE.Mesh(new THREE.ConeGeometry(x ? 7 : 11, x ? 18 : 30, 8), gold); sp.position.set(x, 34 + hh + (x ? 9 : 15), -zb); g.add(sp); });
  for (let i = -2; i <= 2; i++) { const bn = new THREE.Mesh(new THREE.BoxGeometry(1, 16, 6), red); bn.position.set(i * 10, 44, -2); g.add(bn); }
  // the forts, zig-zagging across the lands
  LAYERS.forEach(L => fort(g, L.fort, L.r0 + (L.r1 - L.r0) * .5, Y(L.n), L.n === 1 ? 1 : .85));
  // mesas and dunes
  for (let i = 0; i < 40; i++) { const a = rad(Math.random() * 180), r = 380 + Math.random() * 400; const m = new THREE.Mesh(new THREE.CylinderGeometry(10 + Math.random() * 20, 18 + Math.random() * 28, 14 + Math.random() * 30, 7), std(0xc07a4a)); m.position.set(Math.cos(a) * r, 8, -Math.sin(a) * r); g.add(m); }
  // the islands, off the flat edge in the sand (south-west), where you came from
  const isle = (x, z, r) => { const rim = new THREE.Mesh(new THREE.CylinderGeometry(r + 8, r + 12, 4, 24), std(0xe4c48a)); rim.position.set(x, 1, z); g.add(rim);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 4, 10, 24), std(0x7fb55a)); top.position.set(x, 6, z); g.add(top);
    for (let i = 0; i < r / 4; i++) { const a = Math.random() * 7, d = Math.random() * r * .8, t = new THREE.Mesh(new THREE.ConeGeometry(2.5, 8, 6), std(0x3f7a3a)); t.position.set(x + Math.cos(a) * d, 15, z + Math.sin(a) * d); g.add(t); } };
  isle(-330, 100, 48); isle(-405, 76, 18); isle(-250, 120, 20); isle(-360, 135, 16);
  // labels, shown once the camera is high up
  const labels = [];
  LAYERS.forEach(L => { const s = label(L.short, L.n === 1 ? 1.1 : .9, L.n === 1 ? '#ffd34a' : '#fff6dc'); const p = polar(90 - (L.n % 2 ? 25 : -25), (L.r0 + L.r1) / 2); s.position.set(p.x, 70, p.z); g.add(s); labels.push(s); });
  { const s = label('The King\u2019s Palace', 1, '#ff9a7a'); s.position.set(0, 120, -10); g.add(s); labels.push(s); }
  { const s = label('Dino Valley', .8, '#c8f0a8'); s.position.set(-330, 50, 100); g.add(s); labels.push(s); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  return { g, labels };
}

export function skyView() {
  return new Promise(res => {
    const world = newWorld(); setLook({ top: 0x3f78c4, mid: 0xa9c6e0, hor: 0xf0c58e, fog: [700, 1900], exposure: 1.05 });
    const far0 = cam.far; cam.far = 2400; cam.updateProjectionMatrix();
    const { g, labels } = buildKingdom(); world.add(g);
    const outer = polar(177, R[5]), look1 = polar(150, R[4]);
    const P = new THREE.CatmullRomCurve3([V(LANDING.x - 10, 9, LANDING.z + 40), V(-260, 140, 260), V(30, 430, 330), V(330, 360, 60), V(outer.x - 40, 26, outer.z + 20)]);
    const L = new THREE.CatmullRomCurve3([V(LANDING.x + 40, 14, LANDING.z - 80), V(-60, 0, -120), V(0, 0, -150), V(-80, 0, -120), V(look1.x, 14, look1.z)]);
    const T = 13; let t = 0, done = false, said = 0;
    const skip = h('button', { class: 'go ghost sky-skip' }, 'Skip \u25B8'); document.body.append(skip);
    const end = () => { if (done) return; done = true; skip.remove(); hush(); cam.far = far0; cam.updateProjectionMatrix(); S.update = null; res(); };
    skip.onclick = end;
    sound('whoosh', .6);
    S.update = (dt, rdt) => {
      if (done) return; t += rdt; const k = Math.min(1, t / T), e = ease(k);
      setShot(P.getPoint(e), L.getPoint(e), 0);
      const show = k > .28 && k < .82 ? 1 : 0; labels.forEach(s => { s.material.opacity = lerp(s.material.opacity, show, Math.min(1, rdt * 3)); });
      if (said === 0 && t > .6) { said++; say('Dash', 'Hold on tight! Let\u2019s see it from up high!', 3000); }
      if (said === 1 && t > 4.2) { said++; ban('THE DESERT KINGDOM', 'Four walls. Four lands. One King.', 2600); sound('roar', .5); }
      if (said === 2 && t > 7.2) { said++; say('Dash', 'Our friends are caged somewhere in there. And the King is in the middle, waiting.', 3600); }
      if (said === 3 && t > 10.6) { said++; say('Dash', 'The Red Badlands come first. Let\u2019s go!', 2600); sound('whoosh', .8); }
      if (k >= 1 && t > T + 1.2) end();
    };
  });
}
