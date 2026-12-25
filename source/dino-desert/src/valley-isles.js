// Dino Valley add-on (Dec 2026 finals): four subject islands next to the main land, built with the valley's own island system,
// with the lesson homes, the freed dino families and the question rounds on them, and the Desert Gate on the main island.
// The valley's own code is the big script before this one; this talks to it through window.__dvApp.
import './root.js';
import * as THREE from 'three';
import { V, lerp, clamp, eOut, angLerp, h, flat, yawOf, E, tween, wait, stepTime, ui, say, ban, flash, ROOT } from './engine.js';
import { K, MAT, std, signBoard, add, glow, textTex } from './isle-kit.js';
import { loadModels, updateDino, tickWaits, play, setMood } from './dino.js';
import { FX } from './fx.js';
import { sound } from './sound.js';
import { ask, mountQuestions, bindStats } from './questions.js';
import { byTp, WORDS } from './bank.js';
import { S, save, sync } from './save.js';
import { SPECIES, ISLANDS, HOMES, TITLES, CAGE, placeOf, assignFamilies, makeFamilyDino } from './families.js';
import { makeHome, placeFamily, actHome } from './homes.js';

const VALLEY_IDS = { story: 'story', science: 'science', word: 'words', number: 'numbers' }; // our island id → the valley's island id
const DESERT_URL = './desert/index.html';
const rec = tp => S.isles.homes[tp] || (S.isles.homes[tp] = { st: 0, best: 0, plays: 0 });
const freed = tp => (S.freed || []).includes(CAGE[tp]);
const lanterns = () => Object.values(S.isles.homes).filter(r => r.st >= 3).length;
let A, VL, I, W, fx, busy = false; const homes = {}, live = new Set();
const P = () => { const p = typeof W.pos === 'function' ? W.pos() : W.pos; return V(p.x, p.y || 0, p.z); };

// ---------- the valley's own dialogue box (faces + voice) for story lines; falls back to our bubble if the valley skips it
let lineN = 0;
const LOG = window.__vIslesLog = []; const log = m => { LOG.push(Math.round(performance.now()) + ' ' + m); if (LOG.length > 80) LOG.shift(); };
const within = (pr, ms) => new Promise(res => { const t = setTimeout(() => { log('timeout ' + ms); res(); }, ms); Promise.resolve(pr).catch(e => log('err ' + e)).then(() => { clearTimeout(t); res(); }); });
// camera moves never hang the game: if the valley drops a move (a tap, another scene), carry on after a moment
const fly = (pos, tgt, dur) => within(VL.flyTo(pos, tgt, dur), (dur + 2.5) * 1000);
let skipIntro = false;
async function line(text, ms = 0, who = 'tops') { if (skipIntro && introRunning) return; const my = ++lineN, t0 = performance.now(), auto = ms || Math.max(2600, text.length * 70); log('line ' + text.slice(0, 24));
  try { await within(A.story.talk(who, text, { auto }), auto + 4000); } catch (e) { log('talk err ' + e); }
  if (performance.now() - t0 < 80) await say(who === 'grandpa' ? 'Grandpa Bronto' : 'Tops', text, ms || 3200);
  if (my === lineN) { const d = document.querySelector('.dlg .dlg-text'); if (!d || d.textContent.startsWith(text.slice(0, 12)) || !d.textContent) try { A.story.talkEnd(); } catch (e) { } } }
const valleyBusy = () => document.body.classList.contains('cinema-on') || !!document.querySelector('.dlg:not(.hidden), .tour, .overlay:not(.hidden)');
// ---------- ui (in the add-on's own layer)
const actBtn = h('button', { class: 'act hidden', onclick: () => doAct() }, '');
const chipTxt = h('span', {}, ''), chip = h('div', { class: 'chip hidden' }, chipTxt, h('button', { onclick: () => openList() }, 'Homes'));
const strip = h('div', { class: 'strip hidden' }); ui.append(actBtn, chip, strip); mountQuestions(ui, sound);

// ---------- the islands, built by the valley itself; we add sandy shores, a landmark in the middle and the homes
function geoOf(id) { return I.geo().find(g => g.id === id); }
function ringSpots(g, n) { const toMain = Math.atan2(-g.dir.z, -g.dir.x) + Math.PI, rr = g.r - (n > 6 ? 15 : 14); return Array.from({ length: n }, (_, k) => 52 + k * 256 / (n - 1)).map(o => { const a = toMain + o * Math.PI / 180; const p = V(g.x + Math.cos(a) * rr, 0, g.z + Math.sin(a) * rr); p.y = K.groundY(p.x, p.z); return { p, yaw: Math.atan2(g.x - p.x, g.z - p.z), a }; }); }
function shore(g) { const sand = std(0xf2d8a0), wet = std(0xd9bd88); const m = new THREE.Mesh(new THREE.CylinderGeometry(g.r + 5, g.r + 8, 1.6, 48), sand); m.position.set(g.x, -.7, g.z); m.receiveShadow = true; K.scene.add(m);
  const m2 = new THREE.Mesh(new THREE.CylinderGeometry(g.r + 8.2, g.r + 10, .6, 48), wet); m2.position.set(g.x, -1.2, g.z); K.scene.add(m2);
  const rk = new THREE.DodecahedronGeometry(1, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + Math.random() * .3; if (Math.abs(Math.atan2(Math.sin(a - Math.atan2(-g.dir.z, -g.dir.x) - Math.PI), Math.cos(a - Math.atan2(-g.dir.z, -g.dir.x) - Math.PI))) < .3) continue;
    const r = new THREE.Mesh(rk, MAT.stone2); r.position.set(g.x + Math.cos(a) * (g.r + 4), .1, g.z + Math.sin(a) * (g.r + 4)); r.scale.set(1 + Math.random(), .6 + Math.random() * .5, 1 + Math.random()); r.rotation.set(Math.random(), Math.random() * 6, 0); r.castShadow = true; K.scene.add(r); } }
function trees(g, spots) { const trunk = std(0x6b4426), cols = [0x6fae4a, 0x9cc24a, 0xe8a03a, 0x5aa060]; for (let k = 0; k < 14; k++) { const a = Math.random() * Math.PI * 2, r = g.r - 3 - Math.random() * 3; const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r;
    if (spots.some(s => Math.hypot(s.p.x - x, s.p.z - z) < 11) || Math.hypot(x - g.land.x, z - g.land.z) < 10) continue; const gr = new THREE.Group(); gr.position.set(x, K.groundY(x, z), z); const s = .8 + Math.random() * .6;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.35 * s, .5 * s, 3.2 * s, 6), trunk); t.position.y = 1.6 * s; gr.add(t); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(2 * s, 0), std(cols[k % 4])); c.position.y = 3.8 * s; gr.add(c); add(gr); } }
function landmark(id, g) { const y = K.groundY(g.x, g.z), gr = new THREE.Group(); gr.position.set(g.x, y, g.z); gr.rotation.y = Math.atan2(-g.dir.x, -g.dir.z);
  if (id === 'story') { [-1, 1].forEach(sd => { const c = new THREE.Mesh(new THREE.BoxGeometry(4.2, .35, 5.6), std(0xb8402e)); c.position.set(sd * 2.1, 1.6, 0); c.rotation.z = -sd * .32; gr.add(c); const pg = new THREE.Mesh(new THREE.BoxGeometry(3.9, .5, 5.2), std(0xfff6e0)); pg.position.set(sd * 2.05, 1.95, 0); pg.rotation.z = -sd * .32; gr.add(pg); }); }
  if (id === 'science') { gr.add(new THREE.Mesh(new THREE.SphereGeometry(5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, roughness: .1, transparent: true, opacity: .35, side: THREE.DoubleSide }))); gr.add(new THREE.Mesh(new THREE.SphereGeometry(5.02, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe8f0f0, wireframe: true }))); }
  if (id === 'word') { const n = new THREE.Mesh(new THREE.TorusGeometry(3.2, 1.1, 6, 16), std(0xa07040)); n.rotation.x = Math.PI / 2; n.position.y = .8; gr.add(n); const e = new THREE.Mesh(new THREE.SphereGeometry(1.9, 14, 10), std(0xf6efe0, { flatShading: false })); e.scale.y = 1.35; e.position.y = 2.4; gr.add(e); }
  if (id === 'number') { for (let i = 1; i <= 5; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.6, i * 1.4, 1.6), MAT.stone); p.position.set((i - 3) * 2.2, i * .7, 0); gr.add(p); } }
  add(gr); const isl = ISLANDS.find(x => x.id === id); signBoard(V(g.land.x, y, g.land.z).addScaledVector(V(g.dir.z, 0, -g.dir.x), 5), Math.atan2(-g.dir.x, -g.dir.z) + Math.PI, [isl.name, isl.subject], { size: 58 }); }
function buildIslands() {
  ISLANDS.forEach(isl => { const vid = VALLEY_IDS[isl.id], g = geoOf(vid); if (!g) return; shore(g); landmark(isl.id, g); const spots = ringSpots(g, isl.homes.length); trees(g, spots);
    isl.homes.forEach((tp, k) => { const fam = S.fam[tp]; const hm = makeHome({ tp, spot: spots[k], sp: fam.sp, words: WORDS[tp] ? WORDS[tp].map(w => w[0]) : null }); hm.isl = isl.id; hm.vid = vid; hm.show(rec(tp).st); homes[tp] = hm; }); }); }
// the Desert Gate: on the main island, by the bridge to Sunny Beach
let gate = null;
function buildGate() { const b = geoOf('beach'); const from = b ? V(b.bridge[0].x, 0, b.bridge[0].z) : V(-55, 0, 10); const inward = from.clone().normalize().multiplyScalar(-9), side = V(-inward.z, 0, inward.x).normalize().multiplyScalar(10); const p = from.clone().add(inward).add(side); p.y = K.groundY(p.x, p.z);
  const g = new THREE.Group(); g.position.copy(p); g.rotation.y = Math.atan2(from.x, from.z); const wd = std(0x6b4426), red = std(0x8e2418), gold = std(0xe2b23c, { metalness: .4 });
  [-3, 3].forEach(x => { const post = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, 7, 7), wd); post.position.set(x, 3.5, 0); g.add(post); const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3), new THREE.MeshStandardMaterial({ color: 0x8e2418, side: THREE.DoubleSide })); fl.position.set(x * 1.25, 5, 0); g.add(fl); });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(8, .8, .8), wd); beam.position.y = 7; g.add(beam); const crown = new THREE.Mesh(new THREE.CylinderGeometry(.8, 1, .8, 8), gold); crown.position.y = 7.8; g.add(crown); add(g);
  signBoard(p.clone().add(V(0, 0, 0)).addScaledVector(side.clone().normalize(), 5), g.rotation.y, ['The Desert', 'The King took our dinos!'], { bg: '#e8c189', border: '#8e2418', fg: '#5a1a10' });
  gate = { p, g }; }

// ---------- families
function familyFor(tp) { const sp = S.fam[tp].sp; const p = makeFamilyDino(sp), b = makeFamilyDino(sp, true); [p, b].forEach(d => { K.scene.add(d.root); live.add(d); setMood(d, 'happy'); }); return [p, b]; }
function settleFamilies() { Object.entries(homes).forEach(([tp, hm]) => { if (freed(tp) && S.isles.arrived.includes(tp) && !hm.fam.length) placeFamily(hm, familyFor(tp)); }); }
async function arrive(tp) { try { return await arriveRaw(tp); } catch (e) { log('arrive err ' + e); } finally { VL.lockControls && VL.lockControls(false); busy = false; } }
async function arriveRaw(tp) { const hm = homes[tp]; const g = geoOf(hm.vid); const fam = familyFor(tp); busy = true;
  const path = [V(g.bridge[0].x, 0, g.bridge[0].z), V(g.bridge[1].x, 0, g.bridge[1].z), V(g.land.x, 0, g.land.z), hm.stage >= 1 ? hm.g.localToWorld(V(0, 0, 2)) : hm.tent.position.clone().add(V(0, 0, 3))].map(p => (p.y = K.groundY(p.x, p.z), p));
  fam.forEach((d, i) => d.root.position.copy(path[0]).add(V(i * 2, 0, i * 2))); hm.tent.visible = hm.stage < 1;
  VL.lockControls && VL.lockControls(true); const mid = path[1].clone().lerp(path[2], .5); await fly([mid.x + 22, 22, mid.z + 26], [mid.x, 2, mid.z], 1.2);
  line('Look! The ' + SPECIES[S.fam[tp].sp].name + ' family is coming home!', 3200); sound('pop');
  for (let s = 1; s < path.length; s++) { const a = path[s - 1], b = path[s], dur = a.distanceTo(b) / 11; fam.forEach(d => { d.root.rotation.y = yawOf(flat(b).sub(flat(a))); d.base = 'run'; d.speed = 1.1; });
    if (s === 3) fly(hm.g.localToWorld(V(10, 12, 20)).toArray(), hm.g.localToWorld(V(0, 1, 0)).toArray(), .8);
    await tween(dur, k => fam.forEach((d, i) => { d.root.position.lerpVectors(a, b, k).add(V(i * 1.8, 0, i * 1.2)); d.root.position.y = K.groundY(d.root.position.x, d.root.position.z); }), true); }
  placeFamily(hm, fam); fam.forEach(d => { d.base = 'idle'; play(d, 'jump'); }); sound('grow');
  await line(hm.stage >= 1 ? 'They\'re home! Welcome back!' : 'Their home is still smashed. They\'ll sleep in a tent until you fix it!', 3600);
  S.isles.arrived.push(tp); save(); VL.lockControls && VL.lockControls(false); busy = false; }

// ---------- a round at a home: 8 questions; each right answer adds a piece; 6 right finishes the step
const LINES = { 0: ['The raiders smashed this home! Every right answer clears away one piece of junk.', 'easy'], 1: ['Let\'s build them a den! Every right answer adds a piece.', 'hard'], 2: ['Last step: make it theirs! No choices this time. Type it, spell it!', 'nochoice'], 3: ['Practice round! Keep this lantern shining.', null] };
async function fixHome(hm) { try { return await fixRaw(hm); } catch (e) { log('fix err ' + e); strip.classList.add('hidden'); } finally { VL.lockControls && VL.lockControls(false); busy = false; } }
async function fixRaw(hm) {
  busy = true; actBtn.classList.add('hidden'); const tp = hm.tp, r = rec(tp), st = r.st, pool = byTp(tp);
  VL.lockControls && VL.lockControls(true); await fly(hm.g.localToWorld(V(8, 12, 21)).toArray(), hm.g.localToWorld(V(-.5, 1.8, 1)).toArray(), .8);
  await line(LINES[st][0], 3600);
  const dots = []; strip.innerHTML = ''; strip.append(h('b', {}, TITLES[tp])); for (let i = 0; i < 8; i++) { const d = h('i'); dots.push(d); strip.append(d); } strip.classList.remove('hidden');
  let n = 0;
  for (let q = 0; q < 8; q++) { dots[q].className = 'now'; const lv = LINES[st][1] || (Math.random() < .6 ? 'hard' : 'easy'); const ok = await ask({ level: lv, pool, title: TITLES[tp] + ' · ' + (q + 1) + ' of 8' }); dots[q].className = ok ? 'ok' : 'no';
    if (ok) { n++; if (st < 3) { const before = new Set(hm.all().filter(p => p.visible)); hm.show(st, n); const after = hm.all().filter(p => p.visible);
        after.filter(p => !before.has(p)).forEach(p => { const s0 = p.scale.clone(); p.scale.multiplyScalar(.01); tween(.45, k => p.scale.copy(s0).multiplyScalar(Math.max(.01, eOut(k) * (1 + Math.sin(k * Math.PI) * .15)))); fx.dust(p.getWorldPosition(V()), 3, .7, 0xfff0c0); });
        [...before].filter(p => !p.visible).forEach(p => fx.dust(p.getWorldPosition(V()).add(V(0, .5, 0)), 5, 1, 0xd8c8a8)); sound('pop', 1 + n * .05); } }
    else if (q < 7) say('Tops', ['Not quite. That one will come back!', 'Read it once more next time.', 'It\'s okay! Keep going.'][q % 3], 1800);
    await wait(.35, true); }
  strip.classList.add('hidden'); r.plays++; r.best = Math.max(r.best, n);
  if (st < 3 && n >= 6) { r.st = st + 1; hm.show(r.st); save(); sound('grow'); flash(.5, '#fff3c0'); fx.ring(hm.g.position.clone().add(V(0, .4, 0)), 0xffd860, 18);
    ban('★'.repeat(r.st) + '☆'.repeat(3 - r.st), ['Mess cleared!', 'Den built!', 'Home finished!'][st], 2200); await wait(1.2, true);
    if (r.st === 3) { setChip(); await line('The lantern is lit! That\'s one more spare leaf for your dinos in the desert.', 3800); }
    if (freed(tp) && hm.fam.length && st === 0) { placeFamily(hm, hm.fam); hm.tent.visible = false; await line('The ' + SPECIES[S.fam[tp].sp].name + ' family can move in now!', 3000); }
    else if (!freed(tp)) await line('Now we need the ' + SPECIES[S.fam[tp].sp].name + ' family! They are caged at ' + placeOf(CAGE[tp]) + '. Ride out through the Desert Gate!', 4200);
    else await line(r.st === 3 ? 'Look! They\'re acting out the lesson!' : 'They love it!', 2600); }
  else if (st < 3) { hm.show(st, 0); sound('wrong'); await line('So close! ' + n + ' of 8. You need 6 to finish this step. Let\'s try again!', 3800); }
  else { save(); await line(n === 8 ? 'All 8! The lantern is extra bright!' : n + ' of 8! Practise again any time.', 3000); }
  save(); VL.lockControls && VL.lockControls(false); W.settle && W.settle(); busy = false; }

// ---------- what's near the ranger
let near = null;
function findNear() { const p = P(); let best = null, bd = 9;
  for (const tp in homes) { const hm = homes[tp]; const d = Math.min(flat(p).distanceTo(flat(hm.front)), flat(p).distanceTo(flat(hm.g.position)) - 2); if (d < bd) { bd = d; best = { kind: 'home', hm }; } }
  if (gate && flat(p).distanceTo(flat(gate.p)) < 9) best = { kind: 'desert' }; return best; }
function label(n) { if (n.kind === 'desert') return '🏜️ Ride to the desert'; const r = rec(n.hm.tp); return (r.st >= 3 ? 'Practise ' : ['Clear the mess ', 'Build the den ', 'Make it theirs '][r.st]) + '★'.repeat(r.st) + '☆'.repeat(3 - r.st); }
function doAct() { const n = near; if (!n || busy) return; if (n.kind === 'desert') { save(); flash(1, '#000'); setTimeout(() => location.href = DESERT_URL, 250); } else fixHome(n.hm); }
function setChip() { const pl = I.place(), isl = ISLANDS.find(x => VALLEY_IDS[x.id] === pl); chip.classList.toggle('hidden', !isl); if (isl) chipTxt.textContent = isl.name + ' · Lanterns ' + lanterns() + ' / ' + HOMES.length; }
function openList() { const wrap = h('div', { class: 'imap' }); const close = () => wrap.remove();
  const cards = ISLANDS.map((isl, i) => h('div', { class: 'icard i' + i }, h('h2', {}, isl.name), h('small', {}, isl.subject),
    ...isl.homes.map(tp => { const r = rec(tp), sp = SPECIES[S.fam[tp].sp]; const status = freed(tp) ? (r.st >= 1 ? 'living here' : 'in a tent') : 'caged at ' + placeOf(CAGE[tp]);
      return h('button', { class: 'hrow', onclick: () => { close(); I.goTo(VALLEY_IDS[isl.id]); } }, h('span', { class: 'st' }, '★'.repeat(r.st) + '☆'.repeat(3 - r.st)), h('b', {}, TITLES[tp]), h('small', {}, sp.name + ' family · ' + status)); })));
  wrap.append(h('div', { class: 'ihead' }, h('h1', {}, 'The lesson islands'), h('span', {}, 'Lanterns ' + lanterns() + ' / ' + HOMES.length + ' · each one is a spare leaf in the desert'), h('button', { class: 'go', onclick: close }, 'Close')), h('div', { class: 'igrid' }, ...cards)); ROOT.append(wrap); }

// ---------- first time: the new islands rise
let introRunning = false;
const skipBtn = h('button', { class: 'skipi hidden', onclick: () => { skipIntro = true; skipBtn.classList.add('hidden'); const nx = document.querySelector('.dlg:not(.hidden) .dlg-next'); if (nx) { nx.click(); nx.click(); } } }, 'Skip ▸'); ui.append(skipBtn);
async function intro() { busy = true; introRunning = true; S.isles.introV = true; save(); log('intro start'); skipBtn.classList.remove('hidden');
  const go = async (pos, tgt, dur) => { if (!skipIntro) await fly(pos, tgt, dur); };
  try { VL.lockControls && VL.lockControls(true);
    await go([0, 170, 190], [0, 0, -10], 1.6);
    await line('Look! Four new islands rose up out of the sea, right next to the valley!', 4200, 'grandpa');
    const TOUR = { story: 'Story Island, for your reading stories.', science: 'Science Island, for plants, light and sound.', word: 'Word Island, for words and grammar.', number: 'Number Island, for times and sharing.' };
    for (const isl of ISLANDS) { if (skipIntro) break; const g = geoOf(VALLEY_IDS[isl.id]); if (!g) continue; const back = V(-g.x, 0, -g.z).normalize(); await go([g.x + back.x * (g.r + 30), 42, g.z + back.z * (g.r + 30)], [g.x, 0, g.z], 1.3); await line(TOUR[isl.id], 2800); }
    await line('The dinos we free in the desert will live on these islands. Each home is one lesson.', 4600);
    await line('Answer questions to fix a home. Three stars, and its lantern lights up. Every lantern is a spare leaf in desert fights!', 5200);
    if (gate) { await go([gate.p.x + 16, 14, gate.p.z + 18], [gate.p.x, 3, gate.p.z], 1.4); await line('And this is the Desert Gate. That\'s where the King took our dinos. Ride out when you\'re ready!', 4600); }
  } catch (e) { log('intro err ' + e); }
  finally { skipBtn.classList.add('hidden'); introRunning = false; try { A.story.talkEnd(); } catch (e) { } VL.lockControls && VL.lockControls(false); await within(VL.goHome && VL.goHome(), 3000); try { W.settle && W.settle(); } catch (e) { } busy = false; log('intro end'); } }

// ---------- loop
let last = performance.now(), arriving = false;
function tick(now) { requestAnimationFrame(tick); const rdt = Math.min(.05, (now - last) / 1000); last = now; const dt = stepTime(rdt); const T = E.T, p = P();
  for (const tp in homes) { const hm = homes[tp]; const far = hm.g.position.distanceTo(p) > 110; hm.fam.forEach(d => d.root.visible = !far); if (!far) actHome(hm, dt, T); }
  live.forEach(d => { if (!d.root.visible) return; if (d.root.position.distanceTo(p) > 90) return; updateDino(d, dt); tickWaits(d); }); fx.update(dt);
  if ((tick.n = (tick.n || 0) + 1) % 8 === 0) { setChip(); near = busy ? null : findNear(); const blocked = valleyBusy(); actBtn.classList.toggle('hidden', !near || !!blocked); if (near) actBtn.textContent = label(near);
    // a family that was freed comes home the first time he walks onto its island
    if (!busy && !arriving && !valleyBusy()) { const pl = I.place(); const tp = Object.keys(homes).find(t => homes[t].vid === pl && freed(t) && !S.isles.arrived.includes(t)); if (tp) { arriving = true; arrive(tp).finally(() => { arriving = false; }); } } } }

(async () => {
  if (new URLSearchParams(location.search).get('go')) try { sessionStorage.setItem('finalsCard', '1'); } catch (e) { }
  for (let i = 0; i < 200 && !(window.__dvApp && window.__dvApp.valley && window.__dvApp.valley.scene); i++) await new Promise(r => setTimeout(r, 200));
  A = window.__dvApp; if (!A) return; VL = A.valley; I = VL.islands; W = VL.walker;
  K.scene = VL.scene; K.groundY = (x, z) => { try { const y = W.ground(x, z); return typeof y === 'number' ? y : .6; } catch (e) { return .6; } };
  fx = new FX(K.scene, K.groundY);
  Object.values(VALLEY_IDS).forEach(id => { try { I.ensure(id); I.step(id, id + '-bridge', false); } catch (e) { console.warn('island', id, e); } });
  const name = (A.S && A.S.name) || S.name; if (name) { await sync(name); S.name = name; } bindStats(S); S.isles = S.isles || { homes: {}, arrived: [], intro: false }; S.isles.arrived = S.isles.arrived || []; S.freed = S.freed || [];
  await loadModels(); assignFamilies(S); save(); buildIslands(); buildGate(); settleFamilies(); requestAnimationFrame(tick);
  window.__vIsles = { homes, S, fix: tp => fixHome(homes[tp]), state: () => ({ busy, near: near && (near.hm ? near.hm.tp : near.kind), place: I.place(), lanterns: lanterns(), pos: P() }) };

  // wait until the valley's own opening (name card, story) is out of the way before the first-time tour
  if (!S.isles.introV) { let calm = 0; for (let i = 0; i < 1200 && calm < 3; i++) { await new Promise(r => setTimeout(r, 500)); const row = document.querySelector('.hud-top .hud-row'); calm = row && row.offsetParent && !valleyBusy() ? calm + 1 : 0; } await intro(); }
  const go = new URLSearchParams(location.search).get('go');
  if (go) { let calm = 0; for (let i = 0; i < 600 && calm < 2; i++) { await new Promise(r => setTimeout(r, 400)); const row = document.querySelector('.hud-top .hud-row'); calm = row && row.offsetParent && !valleyBusy() && !busy ? calm + 1 : 0; }
    try { I.goTo(VALLEY_IDS[go] || go); } catch (e) { } history.replaceState(null, '', location.pathname); }
})();
