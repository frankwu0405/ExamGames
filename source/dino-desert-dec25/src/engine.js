// Shared runtime: helpers, time (tweens, slow motion), the camera (scripted shots or a live follow camera), and the on-screen words.
import * as THREE from 'three';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
export const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a)), angLerp = (a, b, k) => a + wrapA(b - a) * k;
export const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
export const flat = v => V(v.x, 0, v.z);
export const posOf = a => a.root ? a.root.position : a;
export const dirTo = (a, b) => flat(posOf(b)).sub(flat(posOf(a))).normalize();
export const rightOf = d => V(-d.z, 0, d.x); // the right-hand side when facing direction d
export const yawOf = v => Math.atan2(v.x, v.z);
export const facing = d => V(Math.sin(d.root.rotation.y), 0, Math.cos(d.root.rotation.y));

// ---------- time
export const E = { slow: 1, slowT: 0, slowTo: 1, shake: 0, T: 0 };
const tweens = [];
export function slowmo(k, dur, back = .25) { E.slow = k; E.slowT = dur; E.slowTo = back; }
export function tween(dur, fn, real) { return new Promise(res => tweens.push({ t: 0, dur, fn, res, real })); }
export const wait = (s, real) => tween(s, () => { }, real);
export function stepTime(rdt) {
  if (E.slowT > 0) { E.slowT -= rdt; if (E.slowT <= 0) E.slow = E.slowTo; } else E.slow += (1 - E.slow) * Math.min(1, rdt * 4);
  const dt = rdt * E.slow; E.T += rdt;
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; tw.t += tw.real ? rdt : dt; const k = Math.min(1, tw.t / tw.dur); tw.fn(k); if (k >= 1) { tweens.splice(i, 1); tw.res(); } }
  E.shake = Math.max(0, E.shake - rdt * 2.2); E.nt = tweens.length;
  return dt;
}

// ---------- camera: a scripted shot (that can glide), otherwise whatever the current follow function returns
export const cam = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, .1, 1000);
export const CAM = { shot: null, follow: null, p: V(0, 10, 120), l: V(0, 3, 90), ground: () => 0 };
export const portraitK = () => cam.aspect < 1 ? Math.min(1.9, .9 / cam.aspect) : 1;
export function setShot(p, l, glide = 0) {
  if (cam.aspect < 1) p = l.clone().add(p.clone().sub(l).multiplyScalar(Math.min(2.1, .85 / cam.aspect)));
  p.y = Math.max(p.y, CAM.ground(p.x, p.z) + .6); CAM.shot = { p, l, g: glide }; if (!glide) { CAM.p.copy(p); CAM.l.copy(l); }
}
export const freeShot = () => { CAM.shot = null; };
export function updCam(rdt) {
  let s = CAM.shot; if (!s) s = (CAM.follow && CAM.follow()) || { p: CAM.p.clone(), l: CAM.l.clone() };
  const k = CAM.shot ? (CAM.shot.g ? 1 - Math.exp(-rdt * 2.2 / Math.max(.05, CAM.shot.g)) : 1) : 1 - Math.exp(-rdt * 4);
  CAM.p.lerp(s.p, k); CAM.l.lerp(s.l, k); CAM.p.y = Math.max(CAM.p.y, CAM.ground(CAM.p.x, CAM.p.z) + .6);
  cam.position.copy(CAM.p); if (E.shake > 0) { cam.position.x += (Math.random() - .5) * E.shake; cam.position.y += (Math.random() - .5) * E.shake * .7; } cam.lookAt(CAM.l);
}

// ---------- words on screen
export const ui = h('div', { class: 'ui' });
const flashEl = h('div', { class: 'flash' }), banner = h('div', { class: 'banner' }), sayEl = h('div', { class: 'say' }), cine = h('div', { class: 'cine' }, h('i'), h('i'));
ui.append(banner, sayEl); export const ROOT = (typeof window !== 'undefined' && window.__dvxRoot) || document.body; ROOT.append(ui, flashEl, cine);
export function say(who, text, ms = 3200, cls = '') { sayEl.innerHTML = ''; sayEl.append(h('b', {}, who), text); sayEl.className = 'say on ' + cls; clearTimeout(say.t); say.t = setTimeout(() => sayEl.className = 'say', ms); return wait(ms / 1000 * .85, true); }
export function ban(t, sub, ms = 1300) { banner.innerHTML = ''; banner.append(t); if (sub) banner.append(h('small', {}, sub)); banner.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.5)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .15 }, { opacity: 1, offset: .75 }, { opacity: 0, transform: 'translate(-50%,-60%) scale(.96)' }], { duration: ms, easing: 'ease-out' }); }
export const flash = (s = 1, color = '#fff') => { flashEl.style.background = color; flashEl.animate([{ opacity: .9 * s }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }); };
export const cinema = on => cine.classList.toggle('on', on); // black bars for story scenes
export function card(kick, title, text, btn, extra) { return new Promise(res => { const c = h('div', { class: 'start' }, h('div', { class: 'card' }, h('div', { class: 'kick' }, kick), h('h1', {}, title), text ? h('p', {}, text) : null, extra || null, h('button', { class: 'go', onclick: () => { c.remove(); res(); } }, btn))); ROOT.append(c); }); }
