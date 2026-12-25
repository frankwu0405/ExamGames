// Glow Lagoon: the islands where the dinos freed in the desert live. Each island is a school subject and each home is one lesson.
// Fix a home with three rounds of questions (★ clear the mess, ★★ build the den, ★★★ make it theirs); the family moves in and acts the lesson out.
// Every finished home lights a lantern, and every lantern is a spare leaf for the fights in the desert.
import * as THREE from 'three';
import { V, lerp, clamp, eOut, wrapA, angLerp, h, flat, dirTo, rightOf, yawOf, facing, E, tween, wait, stepTime, cam, CAM, setShot, freeShot, updCam, portraitK, ui, say, ban, flash, cinema, card } from './engine.js';
import { R, scene, groundY, walkable, ISLES, HUB, HUB_R, BRIDGES, DOCK, homeSpots, isleAt, SIGNS, START, bigLamp, setGlow, signBoard, updateWorld, nameSprites } from './isles-world.js';
import { loadModels, makeDino, updateDino, tickWaits, play, setMood, addBandana, addSaddle } from './dino.js';
import { loadRider, makeRider, updateRider } from './rider.js';
import { FX } from './fx.js';
import { sound } from './sound.js';
import { ask, mountQuestions, bindStats } from './questions.js';
import { byTp, WORDS } from './bank.js';
import { S, save, sync, valleyName } from './save.js';
import { SPECIES, ISLANDS, TITLES, CAGE, placeOf, assignFamilies, makeFamilyDino } from './families.js';
import { makeHome, placeFamily, actHome } from './homes.js';
import { X, applyStage } from './fight.js';

const Q = new URLSearchParams(location.search), AUTO = Q.has('auto');
const ground = p => (p.y = groundY(p.x, p.z), p);
CAM.ground = groundY; bindStats(S);
const fx = new FX(scene, groundY);
S.isles = S.isles || { homes: {}, arrived: [], intro: false };
const rec = tp => S.isles.homes[tp] || (S.isles.homes[tp] = { st: 0, best: 0, plays: 0 });
const DESERT_URL = '../desert/index.html', VALLEY_URL = '../index.html';

// ---------- ui
const lampEl = h('span', { class: 'freed' }, ''), mapBtn = h('button', { onclick: () => openMap() }, 'Map'), hud = h('div', { class: 'hud hidden' }, lampEl, mapBtn);
const placeEl = h('div', { class: 'place hidden' }, '');
const actBtn = h('button', { class: 'act hidden', onclick: () => doAct() }, '');
const knob = h('i'), stick = h('div', { class: 'stick hidden' }, knob), hint = h('div', { class: 'hint hidden' }, 'Drag here to ride');
const strip = h('div', { class: 'strip hidden' });
ui.append(hud, placeEl, actBtn, stick, hint, strip); mountQuestions(ui, sound);
const lanterns = () => Object.values(S.isles.homes).filter(r => r.st >= 3).length;
const setLamps = () => { const n = lanterns(); lampEl.textContent = 'Lanterns ' + n + ' / 18'; setGlow(Math.min(1, n / 18)); bigLamp.halo.scale.setScalar(8 + n * .5); };

// ---------- input (same as the desert: a stick on the left, drag elsewhere to turn the camera)
const inp = { x: 0, y: 0, keys: {}, stickId: null, dragId: null, dragX: 0, dragging: 0 }; let camYaw = Math.PI, controls = false, mode = 'title';
addEventListener('keydown', e => inp.keys[e.key.toLowerCase()] = 1); addEventListener('keyup', e => inp.keys[e.key.toLowerCase()] = 0);
addEventListener('pointerdown', e => { if (!controls || e.target.closest('button, .qp, .hud, input, .imap')) return; const r = stick.getBoundingClientRect();
  if (e.clientX < innerWidth * .45 && e.clientY > innerHeight * .35) { inp.stickId = e.pointerId; stick.style.left = (e.clientX - r.width / 2) + 'px'; stick.style.top = (e.clientY - r.height / 2) + 'px'; stick.classList.add('on'); hint.classList.add('hidden'); moveStick(e); }
  else { inp.dragId = e.pointerId; inp.dragX = e.clientX; } });
function moveStick(e) { const r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R0 = r.width * .42; let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy); if (l > R0) { dx *= R0 / l; dy *= R0 / l; }
  knob.style.transform = `translate(${dx}px, ${dy}px)`; inp.x = dx / R0; inp.y = -dy / R0; }
addEventListener('pointermove', e => { if (e.pointerId === inp.stickId) moveStick(e); else if (e.pointerId === inp.dragId) { camYaw -= (e.clientX - inp.dragX) * .006; inp.dragX = e.clientX; inp.dragging = .8; } });
const up = e => { if (e.pointerId === inp.stickId) { inp.stickId = null; inp.x = inp.y = 0; knob.style.transform = ''; stick.classList.remove('on'); stick.style.left = stick.style.top = ''; } if (e.pointerId === inp.dragId) inp.dragId = null; };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
function setControls(on) { controls = on; stick.classList.toggle('hidden', !on); hud.classList.toggle('hidden', !on); placeEl.classList.toggle('hidden', !on); if (!on) { inp.x = inp.y = 0; hint.classList.add('hidden'); actBtn.classList.add('hidden'); } }

// ---------- the cast: Dash with Lemon in the saddle and Tops in the saddlebag; Brick follows if he has joined
let me, rider, tops, brick; const live = new Set(); const homes = {};
const TRIKE_EYES = { f: .8, u: .55, r: .2, iris: 0x4a2a12, lid: 0x9a7a4a, brow: 0x6a4a2a, fwd: .45, sink: .3 };
function build() {
  me = makeDino('raptor', { len: 6.6, colors: { Brown: 0x3f8f4a, LightBrown: 0xe9d27a, Black: 0x24170f }, eyes: { f: .42, u: .7, r: .2, iris: 0xf2b632, slit: false, lid: 0x2f6b39, brow: 0x24502c, fwd: .4, sink: .3 } });
  addBandana(me, 0xd8443a); const seat = addSaddle(me, .62); scene.add(me.root); live.add(me); setMood(me, 'happy');
  const st = (S.dinos && S.dinos.dash && S.dinos.dash.st) || 0; if (st) { X.scene = scene; X.fx = fx; try { applyStage(me, st); } catch (e) { console.warn(e); } }
  rider = makeRider(1.5); seat.add(rider.root);
  const bag = new THREE.Group(); const leather = new THREE.MeshStandardMaterial({ color: 0x7a4426, roughness: .8, flatShading: true }); bag.add(new THREE.Mesh(new THREE.BoxGeometry(.6, .62, .8), leather)); bag.position.set(-.92, -.6, -.3); seat.parent.add(bag);
  tops = makeDino('trike', { len: 1.35, colors: { Purple: 0x4f9a6a, Brown: 0xf3e6c8, LightBrown: 0x2a1a10 }, eyes: { ...TRIKE_EYES, r: .24, iris: 0x2e6aa8, lid: 0x3f7a52, brow: 0x2f5a3a } }); tops.root.position.set(0, -.16, .1); bag.add(tops.root); setMood(tops, 'happy'); live.add(tops);
  if (S.dinos && S.dinos.brick) { brick = makeDino('trike', { len: 6.4, colors: { Purple: 0xc0622e, Brown: 0xf3e6c8, LightBrown: 0x2a1a10 }, eyes: { ...TRIKE_EYES, r: .17, iris: 0x3a2a12, lid: 0x8a4a22, brow: 0x5a2a12 } }); scene.add(brick.root); live.add(brick); }
  me.root.position.copy(ground(START.clone())); me.root.rotation.y = Math.PI; if (brick) brick.root.position.copy(ground(START.clone().add(V(5, 0, 4))));
}
// the homes, and the families who have come home
function buildHomes() {
  ISLANDS.forEach((isl, i) => { const spots = homeSpots(i);
    if (isl.soon) { spots.forEach((s, k) => { const p = s.p.clone(); signBoard(p, s.yaw, ['Maths ' + (k + 1), 'Coming soon!'], { size: 54, bg: '#e0dcef', border: '#6a6a8a' }); }); return; }
    isl.homes.forEach((tp, k) => { const fam = S.fam[tp]; const hm = makeHome({ tp, spot: spots[k], sp: fam.sp, words: tp.startsWith('W') ? WORDS[tp].map(w => w[0]) : null }); hm.isl = i; hm.show(rec(tp).st); homes[tp] = hm; }); });
}
const freed = tp => S.freed.includes(CAGE[tp]);
function familyFor(tp) { const sp = S.fam[tp].sp; const p = makeFamilyDino(sp), b = makeFamilyDino(sp, true); [p, b].forEach(d => { scene.add(d.root); live.add(d); setMood(d, 'happy'); }); return [p, b]; }
function settleFamilies() { Object.entries(homes).forEach(([tp, hm]) => { if (freed(tp) && S.isles.arrived.includes(tp) && !hm.fam.length) placeFamily(hm, familyFor(tp)); }); }

// ---------- riding (kept on land and bridges)
let spd = 0, busy = false;
function ride(dt) {
  let ix = inp.x, iy = inp.y; const K = inp.keys; if (K.w || K.arrowup) iy = 1; if (K.s || K.arrowdown) iy = -1; if (K.a || K.arrowleft) ix = -1; if (K.d || K.arrowright) ix = 1;
  let wd = null; const mag = Math.min(1, Math.hypot(ix, iy));
  if (mag > .08) { const fw = flat(CAM.l.clone().sub(CAM.p)).normalize(), rt = rightOf(fw); wd = fw.multiplyScalar(iy).addScaledVector(rt, ix).normalize(); }
  if (wd) me.root.rotation.y = angLerp(me.root.rotation.y, yawOf(wd), Math.min(1, dt * 3.2));
  spd += ((wd ? mag * 13 : 0) - spd) * Math.min(1, dt * 2.5);
  const p = me.root.position, f = facing(me), step = spd * dt; const nx = p.x + f.x * step, nz = p.z + f.z * step;
  if (walkable(nx, nz)) { p.x = nx; p.z = nz; } else if (walkable(nx, p.z)) p.x = nx; else if (walkable(p.x, nz)) p.z = nz; else spd *= .5; ground(p);
  me.base = spd > 7.5 ? 'run' : spd > .6 ? 'walk' : 'idle'; me.speed = me.base === 'run' ? clamp(spd / 12, .7, 1.3) : me.base === 'walk' ? clamp(spd / 3.2, .5, 1.6) : 1; me.stride = (me.stride || 0) + dt * spd * .55;
  if (inp.dragging > 0) inp.dragging -= dt; else if (spd > 1.5) camYaw = angLerp(camYaw, me.root.rotation.y + Math.PI, Math.min(1, dt * 1.4));
}
function follow(dt) { if (!brick) return; const behind = ground(me.root.position.clone().addScaledVector(facing(me), -9).addScaledVector(rightOf(facing(me)), 4)); const v = flat(behind).sub(flat(brick.root.position)), dist = v.length(); const sp = dist > 2 ? Math.min(15, dist * 1.4) : 0;
  if (sp > 0) { brick.root.rotation.y = angLerp(brick.root.rotation.y, yawOf(v), Math.min(1, dt * 4)); const n = brick.root.position.clone().addScaledVector(facing(brick), sp * dt); if (walkable(n.x, n.z)) brick.root.position.copy(n); ground(brick.root.position); }
  brick.base = sp > 7 ? 'run' : sp > .5 ? 'walk' : 'idle'; if (dist > 40) brick.root.position.copy(behind); }
function rideCam() { const m = me.root.position, f = facing(me); const back = V(Math.sin(camYaw), 0, Math.cos(camYaw)); const k = portraitK();
  return { p: m.clone().addScaledVector(back, 15 * k).add(V(0, 7.5 * k, 0)), l: m.clone().addScaledVector(f, 3).add(V(0, 3, 0)) }; }
CAM.follow = () => mode === 'ride' ? rideCam() : null;

// ---------- what's near: a home, a signpost, the misty island
let near = null;
function findNear() { const p = me.root.position; let best = null, bd = 9;
  for (const tp in homes) { const hm = homes[tp]; const d = Math.min(flat(p).distanceTo(flat(hm.front)), flat(p).distanceTo(flat(hm.g.position)) - 2); if (d < bd) { bd = d; best = { kind: 'home', hm }; } }
  [['desert', SIGNS.desert, 'Ride to the desert'], ['valley', SIGNS.valley, 'Back to Dino Valley']].forEach(([k, sp, label]) => { const d = flat(p).distanceTo(flat(sp)); if (d < 8 && d < bd) { bd = d; best = { kind: k, label }; } });
  if (isleAt(p) === 3 && !best) best = { kind: 'number', label: 'Number Island' };
  return best; }
function actLabel(n) { if (!n) return ''; if (n.kind !== 'home') return n.kind === 'number' ? 'Coming soon' : n.label; const r = rec(n.hm.tp); return r.st >= 3 ? 'Practise · ★★★' : ['Clear the mess', 'Build the den', 'Make it theirs'][r.st] + ' · ' + '★'.repeat(r.st) + '☆'.repeat(3 - r.st); }
function updAct() { const n = busy ? null : findNear(); near = n; actBtn.classList.toggle('hidden', !n || !controls); if (n) actBtn.textContent = actLabel(n);
  const i = isleAt(me.root.position); placeEl.textContent = i < 0 ? (flat(me.root.position).length() < HUB_R + 4 ? 'Lantern Rock' : 'Glow Lagoon') : ISLANDS[i].name + ' · ' + ISLANDS[i].subject; }
function doAct() { const n = near; if (!n || busy) return; if (n.kind === 'home') fixHome(n.hm);
  else if (n.kind === 'desert') { sound('start'); save(); flash(1, '#000'); setTimeout(() => location.href = DESERT_URL, 300); }
  else if (n.kind === 'valley') { save(); location.href = VALLEY_URL; }
  else if (n.kind === 'number') say('Tops', 'Number Island is still in the mist. The maths lessons are coming soon!', 3200); }

// ---------- a round at a home: 8 questions; each right answer adds a piece; 6 right finishes the step
const LINES = { 0: ['The raiders smashed this home! Every right answer clears away one piece of junk.', 'easy'], 1: ['Let\'s build them a den! Every right answer adds a piece.', 'hard'], 2: ['Last step: make it theirs! No choices this time. Type it, spell it!', 'nochoice'], 3: ['Practice round! Keep this lantern shining.', null] };
async function fixHome(hm) {
  busy = true; setControls(false); mode = 'scene'; const tp = hm.tp, r = rec(tp), st = r.st; const pool = byTp(tp);
  // stand at the front, camera on the home
  const fr = ground(hm.g.localToWorld(V(-6.5, 0, 9.5))); spd = 0; me.base = 'walk'; const from = me.root.position.clone(); me.root.rotation.y = yawOf(flat(fr).sub(flat(from)));
  view(hm, .7); await tween(.7, k => { me.root.position.lerpVectors(from, fr, eOut(k)); ground(me.root.position); }); me.base = 'idle'; me.root.rotation.y = yawOf(flat(hm.g.position).sub(flat(me.root.position)));
  await say('Tops', LINES[st][0], 3600);
  const dots = []; strip.innerHTML = ''; strip.append(h('b', {}, TITLES[tp])); for (let i = 0; i < 8; i++) { const d = h('i'); dots.push(d); strip.append(d); } strip.classList.remove('hidden');
  let n = 0;
  for (let q = 0; q < 8; q++) { dots[q].className = 'now';
    const lv = LINES[st][1] || (Math.random() < .6 ? 'hard' : 'easy'); const ok = await ask({ level: lv, pool, title: TITLES[tp] + ' · ' + (q + 1) + ' of 8' });
    dots[q].className = ok ? 'ok' : 'no';
    if (ok) { n++; if (st < 3) { const before = new Set(hm.all().filter(p => p.visible)); hm.show(st, n); const after = hm.all().filter(p => p.visible);
        after.filter(p => !before.has(p)).forEach(p => { const s0 = p.scale.clone(); p.scale.multiplyScalar(.01); tween(.45, k => p.scale.copy(s0).multiplyScalar(Math.max(.01, eOut(k) * (1 + Math.sin(k * Math.PI) * .15)))); fx.dust(p.getWorldPosition(V()), 3, .7, 0xfff0c0); });
        [...before].filter(p => !p.visible).forEach(p => fx.dust(p.getWorldPosition(V()).add(V(0, .5, 0)), 5, 1, 0xd8c8a8)); sound('pop', 1 + n * .05); }
      play(me, 'jump', { speed: 1.4 }); }
    else if (q < 7) say('Tops', ['Not quite. That one will come back!', 'Read it once more next time.', 'It\'s okay! Keep going.'][q % 3], 1800);
    await wait(.35, true); }
  strip.classList.add('hidden'); r.plays++; r.best = Math.max(r.best, n);
  if (st < 3 && n >= 6) { r.st = st + 1; hm.show(r.st); save(); sound('grow'); flash(.5, '#fff3c0'); fx.ring(hm.g.position.clone().add(V(0, .4, 0)), 0xffd860, 18);
    ban('★'.repeat(r.st) + '☆'.repeat(3 - r.st), ['Mess cleared!', 'Den built!', 'Home finished!'][st], 2200); await wait(1.2, true);
    if (r.st === 3) { setLamps(); setShot(hm.lantern.lamp.getWorldPosition(V()).add(V(6, 3, 8)), hm.lantern.lamp.getWorldPosition(V()), .5); await say('Tops', 'The lantern is lit! That\'s one more spare leaf for Dash in the desert.', 3800); }
    if (freed(tp) && hm.fam.length && st === 0) { placeFamily(hm, hm.fam); hm.tent.visible = false; await say('Tops', 'The ' + SPECIES[S.fam[tp].sp].name + ' family can move in now!', 3000); }
    else if (!freed(tp)) await say('Tops', 'Now we need the ' + SPECIES[S.fam[tp].sp].name + ' family! They are caged at ' + placeOf(CAGE[tp]) + '.', 3800);
    else await say('Tops', r.st === 3 ? 'Look! They\'re acting out the lesson!' : 'They love it!', 2600); }
  else if (st < 3) { hm.show(st, 0); sound('wrong'); await say('Tops', 'So close! ' + n + ' of 8. You need 6 to finish this step. Let\'s try again!', 3800); }
  else { save(); await say('Tops', n === 8 ? 'All 8! The lantern is extra bright!' : n + ' of 8! Practise again any time.', 3000); }
  save(); freeShot(); mode = 'ride'; busy = false; setControls(true); camYaw = me.root.rotation.y + Math.PI;
}

const view = (hm, g = 0) => setShot(hm.g.localToWorld(V(8, 11.5, 20)), hm.g.localToWorld(V(-.5, 1.8, 1)), g);
// ---------- a freed family comes home over the bridge
async function arrive(tp) { const hm = homes[tp]; if (!hm) return; const fam = familyFor(tp); const isl = hm.isl, br = BRIDGES[isl];
  const path = [br.a.clone(), br.b.clone(), ISLES[isl].clone().lerp(hm.g.position, .55), hm.stage >= 1 ? hm.g.localToWorld(V(0, 0, 2)) : hm.tent.position.clone().add(V(0, 0, 3))].map(ground);
  fam.forEach((d, i) => { d.root.position.copy(path[0]).add(V(i * 2, 0, i * 2)); ground(d.root.position); }); hm.tent.visible = hm.stage < 1;
  setShot(br.b.clone().lerp(br.a, .2).add(rightOf(br.b.clone().sub(br.a).normalize()).multiplyScalar(18)).add(V(0, 10, 0)), br.b.clone().lerp(br.a, .4).add(V(0, 2, 0)), .6);
  say('Tops', 'Look! The ' + SPECIES[S.fam[tp].sp].name + ' family is coming home!', 3200); sound('pop');
  for (let s = 1; s < path.length; s++) { const a = path[s - 1], b = path[s], L0 = a.distanceTo(b), dur = L0 / 11; fam.forEach(d => { d.root.rotation.y = yawOf(flat(b).sub(flat(a))); d.base = 'run'; d.speed = 1.1; });
    if (s === 2) setShot(hm.g.localToWorld(V(10, 10, 18)), hm.g.localToWorld(V(0, 1, 0)), .8);
    await tween(dur, k => fam.forEach((d, i) => { d.root.position.lerpVectors(a, b, k).add(V(i * 2.2 * Math.cos(k * 3), 0, i * 1.5)); ground(d.root.position); }), true); }
  placeFamily(hm, fam); fam.forEach(d => { d.base = 'idle'; setMood(d, 'happy', 4); play(d, 'jump'); }); sound('grow');
  await say('Tops', hm.stage >= 1 ? 'They\'re home! Welcome back!' : 'Their home is still smashed. They\'ll sleep in a tent until you fix it!', 3600);
  S.isles.arrived.push(tp); save(); }

// ---------- the map: four islands, their homes and stars. Tap a home to go there
function openMap() { if (busy) return; setControls(false);
  const wrap = h('div', { class: 'imap' }); const close = () => { wrap.remove(); setControls(true); };
  const cards = ISLANDS.map((isl, i) => h('div', { class: 'icard i' + i }, h('h2', {}, isl.name), h('small', {}, isl.subject + (isl.soon ? ' · coming soon' : '')),
    ...(isl.soon ? [h('p', {}, 'The maths lessons are on their way. The mist will lift when they arrive!')] : isl.homes.map(tp => { const r = rec(tp), fam = S.fam[tp], sp = SPECIES[fam.sp];
      const status = freed(tp) ? (r.st >= 1 ? 'living here' : 'in a tent') : 'caged at ' + placeOf(CAGE[tp]);
      return h('button', { class: 'hrow', onclick: () => { close(); goHome(tp); } }, h('span', { class: 'st' }, '★'.repeat(r.st) + '☆'.repeat(3 - r.st)), h('b', {}, TITLES[tp]), h('small', {}, sp.name + ' family · ' + status)); }))));
  wrap.append(h('div', { class: 'ihead' }, h('h1', {}, 'Glow Lagoon'), h('span', {}, 'Lanterns ' + lanterns() + ' / 18 · each one is a spare leaf in the desert'), h('button', { class: 'go', onclick: close }, 'Close')), h('div', { class: 'igrid' }, ...cards));
  document.body.append(wrap); }
function goHome(tp) { const hm = homes[tp]; flash(1, '#fff3d8'); me.root.position.copy(ground(hm.front.clone().addScaledVector(dirTo(hm.g.position, hm.front), 4))); me.root.rotation.y = yawOf(flat(hm.g.position).sub(flat(me.root.position))); camYaw = me.root.rotation.y + Math.PI; sound('whoosh'); }

// ---------- first visit
async function intro() { mode = 'scene'; cinema(true); setShot(V(0, 70, 150), V(0, 0, -20), 0); setShot(V(-60, 45, 60), V(-40, 0, -50), 6);
  await say('', 'Far out in the water, past Dino Valley, lies a lagoon that glows at night…', 4200, 'narr');
  await say('Tops', 'This is Glow Lagoon! The dinos we free are too scared to sleep in the valley.', 4000);
  setShot(V(60, 40, -10), V(90, 0, -90), 3); await say('Tops', 'But desert raiders HATE water. They can never come out here!', 3800);
  setShot(V(-20, 30, -30), V(-80, 4, -80), 2.5); await say('Tops', 'Each island is a school subject. Each home is a lesson.', 3600);
  await say('Tops', 'Answer questions to fix a home. Three stars and its lantern lights up!', 3800);
  setShot(V(14, 16, 34), V(0, 9, 0), 2); await say('Tops', 'And every lantern you light is a spare leaf for Dash in the desert. Let\'s go!', 4200);
  cinema(false); S.isles.intro = true; save(); }

// ---------- title (only when there is no name yet on this device)
function askName() { return new Promise(res => { const inpEl = h('input', { value: S.name || valleyName() || '', placeholder: 'Your name', maxlength: '20' });
  const el = h('div', { class: 'title' }, h('h1', {}, h('small', {}, 'Dino Valley'), 'Glow Lagoon'), h('div', { class: 'row' }, inpEl, h('button', { class: 'go', onclick: () => go() }, 'Go')));
  async function go() { const n = inpEl.value.trim(); if (!n) { inpEl.focus(); return; } el.remove(); res(n); } inpEl.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go(); });
  document.body.append(el); if (AUTO) setTimeout(() => { if (!inpEl.value) inpEl.value = 'Test'; go(); }, 300); }); }

// ---------- loop
let last = performance.now();
function tick(now) { requestAnimationFrame(tick); const rdt = Math.min(.05, (now - last) / 1000); last = now; const dt = stepTime(rdt);
  if (me) { if (mode === 'ride' && controls) ride(dt); if (mode === 'ride') follow(dt);
    const T = E.T; for (const tp in homes) { const hm = homes[tp]; const far = hm.g.position.distanceTo(cam.position) > 120; hm.fam.forEach(d => d.root.visible = !far); if (!far) actHome(hm, dt, T); }
    const cp = cam.position; live.forEach(d => { if (!d.root.visible) return; if (d !== me && d !== tops && d.root.position.distanceTo(cp) > 90) return; updateDino(d, dt); tickWaits(d); });
    rider.root.scale.setScalar(1 / me.root.scale.x); updateRider(rider, dt, { stride: me.stride || 0, speed: mode === 'ride' ? spd / 10 : 0 });
    if ((tick.n = (tick.n || 0) + 1) % 6 === 0) updAct(); nameSprites.forEach(s => s.material.opacity = clamp((s.position.distanceTo(cp) - 40) / 60, 0, 1));
    updateWorld(dt, T, me.root.position); }
  fx.update(dt); updCam(rdt); R.render(scene, cam); }

(async () => {
  await loadModels(); await loadRider(); build(); requestAnimationFrame(tick); mode = 'title';
  setShot(V(0, 60, 140), V(0, 0, -20), 0);
  const name = S.name || valleyName() || await askName(); await sync(name); S.name = name; bindStats(S); S.isles = S.isles || { homes: {}, arrived: [], intro: false }; S.freed = S.freed || [];
  assignFamilies(S); save(); buildHomes(); settleFamilies(); setLamps();
  if (!S.isles.intro && !AUTO) await intro();
  for (const tp of Object.keys(homes)) if (freed(tp) && !S.isles.arrived.includes(tp)) await arrive(tp);
  freeShot(); mode = 'ride'; camYaw = me.root.rotation.y + Math.PI; setControls(true); if (!AUTO) hint.classList.remove('hidden');
  say('Tops', lanterns() ? 'Which home shall we fix next?' : 'Story Island is that way (up and left). Its families come from the Red Badlands!', 4200);
  window.__isles = { homes, S, view: tp => { mode = 'scene'; view(homes[tp]); }, show: (tp, st) => { rec(tp).st = st; homes[tp].show(st); if (freed(tp) && homes[tp].fam.length) placeFamily(homes[tp], homes[tp].fam); }, fix: tp => fixHome(homes[tp]), go: tp => goHome(tp), state: () => ({ mode, busy, near: near && (near.hm ? near.hm.tp : near.kind), lanterns: lanterns(), pos: me.root.position.toArray().map(v => +v.toFixed(1)), q: !!document.querySelector('.qp:not(.hide)') }) };
})();
addEventListener('unhandledrejection', e => console.error('REJ', e.reason && e.reason.stack));
