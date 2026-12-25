// Shared building bits for the island homes (signs, lanterns, glows, text boards), drawn into whatever scene K points at:
// the Dino Valley world (the valley add-on) or a stand-alone scene.
import * as THREE from 'three';
import { V } from './engine.js';

export const K = { scene: null, groundY: () => 0 };
export const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, flatShading: true, ...o });
const wood = std(0x8a5a32), wood2 = std(0x6b4426), rope = std(0xd8c08a), stone = std(0xb8b0a0), stone2 = std(0x8e8678);
export const MAT = { std, wood, wood2, rope, stone, stone2 };
export const add = (o, cast = true) => { o.traverse(m => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = true; } }); K.scene.add(o); return o; };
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
const glowM = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6, roughness: .4 });
export const glowSprites = []; const glowTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,220,140,1)'); g.addColorStop(.35, 'rgba(255,190,90,.55)'); g.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
export function glow(p, s = 3, color = 0xffd890) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sp.scale.setScalar(s); sp.position.copy(p); K.scene.add(sp); glowSprites.push(sp); return sp; }
export function lantern(p, lit = true) { const g = new THREE.Group(); g.position.copy(p); const post = new THREE.Mesh(new THREE.CylinderGeometry(.1, .13, 3.4, 6), wood2); post.position.y = 1.7; g.add(post);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(.9, .1, .1), wood2); arm.position.set(.4, 3.3, 0); g.add(arm);
  const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(.36, 0), lit ? glowM(0xffc860) : std(0x5a4a3a)); lamp.scale.y = 1.4; lamp.position.set(.8, 2.85, 0); g.add(lamp);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(.34, .3, 4), wood2); cap.position.set(.8, 3.35, 0); g.add(cap); add(g); g.lamp = lamp;
  g.light = (on) => { lamp.material = on ? glowM(0xffc860) : std(0x5a4a3a); if (on && !g.halo) g.halo = glow(lamp.getWorldPosition(V()), 4.5); if (g.halo) g.halo.visible = on; }; g.light(lit); return g; }
