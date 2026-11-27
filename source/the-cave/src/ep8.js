// Episode 8 — The Chase. Stops 22–24, in Frank's present-tense text, staged from the page-8 panels and the four covers.
// The clear sea after the fog; a swarm of swordfish with glowing gems leaps after the boat; Mia's secret; the gem thrown away;
// the crash on the rock; the soft sand; and the shadow.
// Speaking is one task per stop: pick the right sentence from the story, then read it aloud. Keywords: choose the word, then spell it from a letter pile with extras.
import { S, save, sfx, wait, h } from './core.js';
import { THREE, setCam, flyCam, followCam, stopFollow, tween, onTick, sparkles, cut, dolly, quake, camera } from './gfx.js';
import { buildChase, CRASH_Z, SAND_Y } from './sets8.js';
import { frost } from './effects.js';
import { tell, beat, hideStory, hideTask, chooseWord, pick3D, order, think, offerStretch, earnCard, task, toby as tobyTip, filled, spyglass, spellOn, MODE } from './ui.js';
import { speakIt } from './voice.js';
import { playMusic } from './music.js';
import { sailing, rowing, seat, standUp, ride, boatShot, boatDolly, boatFly, sadMia, fadeIn } from './ep7.js';

const star = n => { S.stars[n] = 1; save(); sfx('great'); };
const visits = n => (S.stops[n] && S.stops[n].visits) || 0;
const finish = n => { const v = visits(n) + 1; S.stops[n] = Object.assign(S.stops[n] || {}, { done: 1, t: Date.now(), visits: v }); if (MODE.captain && MODE.perfect) { S.captain = S.captain || {}; S.captain[n] = 1; } save(); };
const pickV = (n, pool) => pool[visits(n) % pool.length];
const hitBox = (parent, [sx, sy, sz], [x, y, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); parent.add(m); return m; };

async function world() {
  const G = await buildChase(); G.W = { at: new THREE.Vector3() }; window.__ep8 = G;
  const { k } = G; seat(k.mia); seat(k.leo); k.toby.pose('sit'); k.mia.holding = false;
  return G;
}
// the gem in someone's raised hand (or gone)
function gemTo(G, who) {
  const { gem, k, w } = G; if (G._gemOff) { G._gemOff(); G._gemOff = null; }
  if (!who) { gem.visible = false; return; }
  gem.visible = true; w.add(gem); const c = k[who], hand = new THREE.Vector3();
  G._gemOff = onTick(() => { c.AR.updateMatrixWorld(true); c.AR.localToWorld(hand.set(0, -0.52, 0.08)); gem.position.copy(hand); });
}
// the swarm, kept a set distance behind (or beside) the boat, heading the same way
function swarmFollow(G, st, { gap = 30, lane = 0 } = {}) {
  const SW = G.SW; SW.show(true); SW.speed = 0; const s = { gap, lane };
  const off = onTick(() => { const { pp, tg } = st; SW.dir.copy(tg).setY(0).normalize(); SW.at.copy(pp).addScaledVector(tg, -s.gap).add(new THREE.Vector3(-tg.z * s.lane, 0, tg.x * s.lane)); });
  s.stop = off; return s;
}
// attackers: a few fish peel off and lunge at the boat's sides with their horns
function attackers(G, n = 3) {
  const { SW, B } = G; const list = SW.fish.slice(0, n); let on = true, hold = null;
  const P = new THREE.Vector3(), L = new THREE.Vector3();
  list.forEach((f, i) => { f.userData.attack = true; f.userData.k = i * 1.3; });
  const tick = onTick((t, dt) => { if (!on) return; B.g.updateMatrixWorld(true);
    list.forEach((f, i) => { const sd = i % 2 ? 1 : -1, z = 0.6 - i * 0.7;
      if (hold === f) { P.set(sd * 2.3, 0.15 + Math.sin(t * 2) * 0.12, z); L.set(sd * 0.2, 0.4, z); }
      else { const u = ((t + f.userData.k) % 2.6) / 2.6, lunge = u < 0.25 ? u / 0.25 : u < 0.4 ? 1 : 1 - (u - 0.4) / 0.6; const dist = 3.6 - lunge * 2.6;
        P.set(sd * dist, -0.1 + Math.sin(u * Math.PI) * 0.5, z + (1 - lunge) * 1.5); L.set(0, 0.5, z);
        if (u >= 0.25 && !f.userData.hit) { f.userData.hit = true; G.onHit && G.onHit(f); } if (u < 0.25) f.userData.hit = false; }
      B.g.localToWorld(P); B.g.localToWorld(L); f.position.copy(P); f.lookAt(L); });
  });
  return { list, hold: f => { hold = f; }, stop: () => { on = false; tick(); list.forEach(f => { f.userData.attack = false; }); } };
}
// throw things off: each mesh is moved into the world and flies with gravity until it lands on sand or floats on the water
function flingAll(G, meshes, { power = 5, up = 4, from = null } = {}) {
  const items = meshes.map(m => { G.w.attach(m); const v = new THREE.Vector3((Math.random() - 0.5) * power, up * (0.6 + Math.random() * 0.7), (Math.random() - 0.5) * power - (from ? 0 : 0)); if (from) v.add(from.clone().multiplyScalar(0.6 + Math.random() * 0.5));
    return { m, v, s: new THREE.Vector3((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9), rest: false }; });
  return onTick((t, dt) => items.forEach(o => { if (o.rest) { if (o.float) o.m.position.y = 0.05 + Math.sin(t * 1.6 + o.float) * 0.04; return; }
    o.v.y -= 9.8 * dt; o.m.position.addScaledVector(o.v, dt); o.m.rotation.x += o.s.x * dt; o.m.rotation.y += o.s.y * dt; o.m.rotation.z += o.s.z * dt;
    const onSand = o.m.position.z < CRASH_Z - 1.5, floor = onSand ? SAND_Y + 0.05 : 0.02;
    if (o.m.position.y < floor && o.v.y < 0) { if (onSand) { o.m.position.y = floor; o.rest = true; o.m.rotation.x = Math.round(o.m.rotation.x / Math.PI) * Math.PI; o.m.rotation.z = Math.round(o.m.rotation.z / Math.PI) * Math.PI; }
      else { o.rest = true; o.float = Math.random() * 6; if (Math.random() < 0.4) G.splash(o.m.position, 0.8); } } }));
}
// a flick to throw (swipe up anywhere on the big glowing gem button; a tap works too)
function fling(prompt) {
  return new Promise(res => {
    let y0 = null, done = false;
    const go = () => { if (done) return; done = true; hideTask(); res(); };
    const btn = h('button', { class: 'idea fling-gem', style: { fontSize: '44px', padding: '16px 34px', touchAction: 'none' },
      onpointerdown: e => { y0 = e.clientY; }, onpointerup: e => { if (y0 == null) return; go(); }, onclick: go }, '💎 ⤴');
    window.__solve = go; task(prompt, h('div', { class: 'think' }, btn), h('div', { style: { fontSize: '17px', opacity: 0.75, marginTop: '6px' } }, 'Swipe it up and away — or just tap it.'));
  });
}
// spelling from a pile: the word's letters plus a few look-alike extras that don't belong
const spellPile = (word, decoys, sentence, hints) => spellOn({ prompt: 'Now spell it! Tap the letters in order — watch out, some letters don’t belong.', word, decoys, sentence, hints });
// find the right sentence first (comprehension), then read that whole sentence out loud (the spoken task)
async function pickRead({ prompt, options, answer, hints = [], key = [] }) {
  await think({ prompt, options, answer, hints });
  await speakIt({ prompt: 'Yes! Now read that whole sentence out loud, clearly:', line: answer.replace(/[“”"]/g, ''), key, hints: ['Read it slowly, word by word.', 'Look at the gray words you missed.'] });
}
// sitting on the sand (hips on the ground, legs out) / standing on it
const sitSand = c => { c.pose('sit'); c.g.position.y = SAND_Y - 0.2; };
const standSand = (c, pose = 'idle') => { c.pose(pose); c.g.position.y = SAND_Y; };
// sail the open-sea circle (endless: the boat never has to stop while she answers)
const openSea = (G, d0 = 10) => sailing(Object.assign({}, G, { route: G.loop, RL: G.loopRL }), d0);
// spray: white splashes off the bow and the sides while the boat moves fast
function wake(G, st) { let last = 0; const P = new THREE.Vector3(); return onTick(t => { if (st.sp < 1.5 || t - last < 0.22) return; last = t; const B = G.B.g; B.updateMatrixWorld(true);
  const sd = Math.random() < 0.5 ? -1 : 1; G.splash(B.localToWorld(P.set(sd * 0.9, 0, 0.9 - Math.random() * 1.8)), 0.6 + st.sp * 0.08); if (Math.random() < 0.5) G.splash(B.localToWorld(P.set(0, 0, 1.2)), 0.7); }); }
// a camera that rides with the boat at a boat-relative spot (x right, y up, z forward), ignoring the boat's rocking; optionally drifting to a second spot
function followShot(G, cam, look, fov = 46, { to = null, ms = 6000 } = {}) {
  camera.fov = fov; camera.updateProjectionMatrix(); const t0 = performance.now(), A = new THREE.Vector3(), L = new THREE.Vector3();
  const f = () => { const p = G.B.g.position, a = G.B.g.rotation.y, c = Math.cos(a), s = Math.sin(a); const e = to ? Math.min(1, (performance.now() - t0) / ms) : 0;
    const k = e * e * (3 - 2 * e), x = cam[0] + (to ? (to[0] - cam[0]) * k : 0), y = cam[1] + (to ? (to[1] - cam[1]) * k : 0), z = cam[2] + (to ? (to[2] - cam[2]) * k : 0);
    A.set(p.x + x * c + z * s, y, p.z - x * s + z * c); L.set(p.x + look[0] * c + look[2] * s, look[1], p.z - look[0] * s + look[2] * c); return [A, L]; };
  const [a0, l0] = f(); setCam(a0.toArray(), l0.toArray()); followCam(f);
}
// while she answers, the camera keeps cutting between chase angles (stop() to end it)
const CHASE = [[[2.6, 2.4, 8.5], [0, 0.8, -12], 48], [[-7.5, 3.6, 1.5], [0, 0.6, -2], 48], [[3.4, 2.4, 5.0], [0.1, 1.2, 0], 42], [[5, 7, -12], [0, 0.4, 3], 50]];
function director(G, shots = CHASE, period = 5200) { let i = 0, on = true; const go = () => { if (!on) return; const [c, l, fov] = shots[i++ % shots.length]; followShot(G, c, l, fov); };
  go(); const iv = setInterval(go, period); return () => { on = false; clearInterval(iv); }; }
const during = async (G, p, shots) => { const stop = director(G, shots); try { return await p; } finally { stop(); } };
// an opinion: every answer is fine; Toby answers it kindly
function opinion(prompt, opts, replyOf) {
  return new Promise(res => { let done = false;
    const row = h('div', { class: 'think' }, ...opts.map(o => h('button', { class: 'idea', onclick: async e => { if (done) return; done = true; e.target.classList.add('right'); sfx('good'); tobyTip(replyOf(o)); await wait(3200); hideTask(); res(); } }, o)));
    window.__solve = () => row.children[0].click(); task(prompt, row); });
}

// ================================================================ stop 22 — the swarm
export async function stop22() {
  playMusic('wonder');
  const G = await world(), { k, B, SW } = G, { leo, mia, toby: dog } = k;
  const st = sailing(G, 0); st.bob = 0.6;   // (calm water after the fog: they sit still, staring)
  standUp(leo); leo.pose('point'); gemTo(G, 'leo'); G.GM.bright = 1;
  boatShot(G, [2.4, 2.1, 5.2], [-0.2, 1.5, 0], 42); fadeIn('#E6F4FA');
  boatDolly(G, [2.0, 2.0, 4.6], [-0.2, 1.55, 0], 7000);
  await beat('The thick fog finally clears away, but the blue gem in Leo’s hand still keeps shining.', { min: 4200 });
  sfx('glow'); tween(3200, e => { G.GM.bright = 1 + e * 1.8; });
  { const gp = new THREE.Vector3(); G.gem.getWorldPosition(gp); sparkles(gp, 0x9FEFFF); }
  boatShot(G, [-2.4, 1.9, 3.6], [-0.3, 1.8, 0.1], 40); mia.pose('wow');
  await beat('In fact, it gets brighter and brighter.', { min: 3200 });
  // Mia stands, a hand over her eyes, and stares across the water: far off, something is coming
  standUp(mia); mia.pose('shade'); mia.g.rotation.y = -0.9;
  B.g.updateMatrixWorld(true); { const far = B.g.localToWorld(new THREE.Vector3(-150, 0, 70)); SW.at.copy(far); SW.dir.copy(B.g.localToWorld(new THREE.Vector3(0, 0, 0))).sub(far).setY(0).normalize(); } SW.speed = 4; SW.show(true); SW.spread = 1.6;
  boatShot(G, [-2.2, 2.0, 1.85], [0.3, 1.85, -0.15], 42);
  await beat('Suddenly, Mia looks across the water and spotted something.');
  // through the spyglass: find it on the horizon (start looking straight ahead; it is off to the left)
  { B.g.updateMatrixWorld(true); const eye = B.g.localToWorld(new THREE.Vector3(-1.3, 2.3, -1.6)), ahead = B.g.localToWorld(new THREE.Vector3(-0.5, 2.1, 12)); cut(eye.toArray(), ahead.toArray(), 50); }
  tell('She sees something coming from afar.', { wait: false });
  await spyglass({ prompt: 'What does Mia see? Drag to look around. Find it far away on the water!', target: SW.marker, hints: ['Look to the left, far out on the water.', 'Look for lots of little splashes and blue lights.'] });
  // the reveal: low on the water, the swarm leaping toward us
  SW.at.copy(B.g.localToWorld(new THREE.Vector3(-26, 0, 18))); SW.speed = 2.5; setTimeout(() => { SW.speed = 0; }, 2500); SW.spread = 0.9; playMusic('danger');
  { const p = B.g.localToWorld(new THREE.Vector3(-5.5, 1.2, 4.5)), l = B.g.localToWorld(new THREE.Vector3(-16, 0.6, 12)); cut(p.toArray(), l.toArray(), 48); }
  tell('It is a giant {swarm} of swordfish!', { wait: false }); await wait(2600);
  await chooseWord({ prompt: 'Which word fits? A big group of animals moving together is a…', sentence: 'It is a giant {_} of swordfish!', tiles: ['swarm', 'storm', 'swing', 'swan'], answer: 'swarm', note: 'swarm = a big group of animals moving together', hints: ['A big group of bees is one too.', 'It starts with sw…'] });
  await spellPile('swarm', pickV(22, ['owe', 'eop']), 'It is a giant ______ of swordfish!', ['After w, “ar” sounds like “or”.', 's – w – a – r – m']);
  await filled('swarm'); await earnCard('swarm');
  // up close: one fish leaps right past — the gem on its forehead
  { const p = B.g.localToWorld(new THREE.Vector3(-3.5, 1.2, 1.5)), l = B.g.localToWorld(new THREE.Vector3(-9, 1.0, 7)); cut(p.toArray(), l.toArray(), 40); }
  SW.speed = 0;
  // the hero fish: leaps again and again right past the camera, its gem shining
  const hero = SW.fish[5]; hero.userData.attack = true; const hA = B.g.localToWorld(new THREE.Vector3(-11.5, 0, 9.5)), hB = B.g.localToWorld(new THREE.Vector3(-6, 0, 4.5)), hp = new THREE.Vector3(), hq = new THREE.Vector3();
  const heroOff = onTick(t => { const u = (t * 0.26) % 1, y = Math.sin(u * Math.PI) * 2.4 - 0.5; hp.lerpVectors(hA, hB, u).setY(y); hq.lerpVectors(hA, hB, Math.min(1, u + 0.02)).setY(Math.sin(Math.min(1, u + 0.02) * Math.PI) * 2.4 - 0.5); hero.position.copy(hp); hero.lookAt(hq); });
  await beat('Each one has a glowing blue gem on its forehead.', { min: 4200 });
  heroOff(); hero.userData.attack = false;
  // Leo counts: say it with him (the one spoken task here)
  leo.pose('scared'); boatShot(G, [-3.4, 2.4, 3.6], [-0.2, 1.6, 0], 44);
  tell('“One, two, three… ten!” Leo counts in fear, watching more and more appear.', { wait: false });
  await think(pickV(22, [
    { prompt: 'Why does Leo count “in fear”?', options: ['More and more fish keep coming.', 'He is bad at counting.', 'The fish are very small.'], answer: 'More and more fish keep coming.', hints: ['Read the end: “…watching more and more appear.”'] },
    { prompt: '“In fear” means Leo feels…', options: ['scared', 'happy', 'sleepy'], answer: 'scared', hints: ['Look at Leo’s face.'] },
  ]));
  SW.speed = 1.5; setTimeout(() => { SW.speed = 0; }, 2600); { const p = B.g.localToWorld(new THREE.Vector3(5, 5, -7)), l = B.g.localToWorld(new THREE.Vector3(-16, 0, 12)); flyCam(p.toArray(), l.toArray(), 2400); }
  await beat('More and more appear!', { min: 2400 });
  // Mia: why the gem glows
  mia.pose('scared'); mia.g.rotation.y = 0; boatShot(G, [2.6, 2.0, 3.6], [0.25, 1.6, -0.1], 40);
  tell('“The fish are after their magic stone, and that is why it glows!” Mia cried.', { wait: false });
  await pickRead(pickV(22, [
    { prompt: 'Which sentence tells WHY the gem glows? Pick it.', options: ['The fish are after their magic stone, and that is why it glows!', 'The thick fog finally clears away.', 'Each one has a glowing blue gem on its forehead.'], answer: 'The fish are after their magic stone, and that is why it glows!', hints: ['Look for the word “why”.', 'Mia says it.'], key: ['fish', 'stone', 'glows'] },
    { prompt: 'Which sentence tells what the swordfish WANT? Pick it.', options: ['The fish are after their magic stone, and that is why it glows!', 'It is a giant swarm of swordfish!', 'In fact, it gets brighter and brighter.'], answer: 'The fish are after their magic stone, and that is why it glows!', hints: ['“after” means “trying to get”.'], key: ['fish', 'stone', 'glows'] },
  ]));
  await think({ prompt: 'Mia says the fish are “after” their stone. Here, “after” means…', options: ['trying to get it', 'behind it in a line', 'later in the day'], answer: 'trying to get it', hints: ['They want it back!'] });
  if (await offerStretch('More words where ar says “or”.')) {
    await chooseWord(pickV(22, [
      { prompt: 'Bonus! Which word sounds like “worm” but means not cold?', sentence: 'The sun feels {_} on my face.', tiles: ['warm', 'worm', 'wurm'], answer: 'warm', note: 'swarm · warm — ar after w says “or”', hints: ['It rhymes with swarm.'] },
      { prompt: 'Bonus! Which word is spelled right?', sentence: 'The pirates went to {_}.', tiles: ['war', 'wor', 'waur'], answer: 'war', note: 'war · warm · swarm', hints: ['Like swarm: w + ar.'] },
    ]));
    star(22);
  }
  // and they're off: Mia grabs her paddle, the boat leaps forward, the swarm turns after them
  hideStory(); seat(mia); const stopRow = rowing(G, ['mia']); leo.pose('point'); leo.forceFace = 'scared'; mia.forceFace = 'scared'; SW.show(true);
  const sf = swarmFollow(G, st, { gap: 26 }); st.bob = 1.2; st.go(st.d + 60, 5); wake(G, st); sfx('whoosh'); playMusic('danger');
  followShot(G, [2.6, 2.6, 9], [0, 0.8, -12], 48, { to: [1.8, 2.2, 7], ms: 5000 });
  await tween(4800, e => { sf.gap = 26 - e * 4; });
  stopRow(); finish(22);
}

// ================================================================ stop 23 — they're gaining
export async function stop23() {
  playMusic('danger');
  const G = await world(), { k, B, SW } = G, { leo, mia, toby: dog } = k;
  const st = openSea(G, 10); st.bob = 1.3; st.go(G.loopRL, 2.6); wake(G, st);
  gemTo(G, 'leo'); G.GM.bright = 2; standUp(leo); leo.pose('point');
  const sf = swarmFollow(G, st, { gap: 22 }); leo.forceFace = 'scared'; mia.forceFace = 'scared';
  // the swarm leaping along behind them, gaining
  followShot(G, [2.6, 2.6, 8.5], [0, 0.8, -12], 48, { to: [1.6, 2.2, 7], ms: 6000 }); fadeIn('#E6F4FA');
  tween(6000, e => { sf.gap = 22 - e * 6; });
  await beat('As the swordfish get closer and closer, Mia and Leo start to panic.', { min: 3800 });
  leo.pose('scared'); dog.pose('bark'); sfx('bark');
  // Mia grabs her paddle and digs in: the boat surges, spray flying
  const stopRow = rowing(G, ['mia']); st.go(G.loopRL, 5.2); st.roll = 0;
  followShot(G, [3.4, 2.4, 5.0], [0.1, 1.2, 0], 42, { to: [4.2, 2.6, 2.4], ms: 5000 });
  await beat('Mia quickly picks up her paddle and rows as hard as she can.', { min: 3000 });
  dog.pose('sit');
  // wide from the side: the boat racing, the swarm closing the gap anyway
  followShot(G, [9, 4.5, 3], [0, 0.4, -6], 50, { to: [8, 3.5, -3], ms: 5000 });
  await tween(4200, e => { sf.gap = 16 - e * 9; });
  followShot(G, [-5, 1.3, -1.5], [0, 0.9, 2], 46);
  await beat('But the fast fish easily catch up to them.', { min: 2400 });
  await during(G, pickRead(pickV(23, [
    { prompt: 'Mia rows as hard as she can. Do they get away? Find the sentence that tells you.', options: ['But the fast fish easily catch up to them.', 'They row away and the fish give up.', 'The fish swim back to the cave.'], answer: 'But the fast fish easily catch up to them.', hints: ['Only one of these is in the story.', 'It starts with “But…”'], key: ['fast', 'fish', 'catch'] },
    { prompt: 'Which sentence shows that rowing hard is NOT enough? Pick it.', options: ['But the fast fish easily catch up to them.', 'Mia quickly picks up her paddle.', 'Mia and Leo start to panic.'], answer: 'But the fast fish easily catch up to them.', hints: ['Look for “But”.'], key: ['fast', 'fish', 'catch'] },
  ])));
  // BUMP! CRASH! — the horns hit the boat as it races along; boards fly off
  sf.gap = 6; const A = attackers(G, 3); let lost = 0;
  const hit = (maxLeft, chance) => f => { sfx('crash'); quake(0.4, 0.07); G.splash(f.position, 1.0); if (lost < G.topBoards.length - maxLeft && Math.random() < chance) { const bd = G.topBoards[lost++]; flingAll(G, [bd], { power: 3, up: 3.5 }); } };
  G.onHit = hit(3, 0.6);
  followShot(G, [3.6, 2.6, 4.2], [0, 0.6, 0], 46);
  tell('BUMP! CRASH! The fish begin hitting and chipping the wooden boat with their sharp, long {horn}s.', { wait: false }); await wait(3400);
  // one fish races alongside, horn out: tap it (the camera rides with them)
  const hf = A.list[0]; A.hold(hf);
  followShot(G, [-0.6, 2.6, 5.4], [-1.6, 0.4, 0.4], 46);
  const horn = hitBox(hf, [1.2, 1.2, 4.0], [0, 0.4, 4.6]), fgem = hitBox(hf, [1.4, 1.4, 1.4], [0, 0.95, 0.75]), tail = hitBox(hf, [2, 3, 2.4], [0, 0.4, -2.6]);
  await pick3D({ prompt: 'Tap the swordfish’s long, sharp horn!', answer: 'horn', targets: [{ id: 'horn', obj: horn }, { id: 'gem', obj: fgem }, { id: 'tail', obj: tail }],
    hints: ['It is the long, pointy part at the front.', 'Look at its nose: long and sharp like a sword.'], onWrong: id => tobyTip(id === 'gem' ? 'That is its glowing gem! The horn is the long, pointy part.' : 'That is its tail! The horn is at the front.') });
  A.hold(null);
  const ATTACK = [[[3.6, 2.6, 4.2], [0, 0.6, 0], 46], [[-3.8, 2.2, -3], [0, 0.7, 0.6], 46], [[2.6, 7, -9], [0, 0.4, 2], 50]];
  await during(G, chooseWord({ prompt: 'Which word fits?', sentence: 'They hit the boat with their sharp, long {_}s.', tiles: ['horn', 'corn', 'home', 'hose'], answer: 'horn', note: 'horn = a hard, pointy part on an animal’s head', hints: ['A rhino has one on its nose.', 'h… or… n'] }), ATTACK);
  await during(G, spellPile('horn', pickV(23, ['ua', 'ue']), 'They hit the boat with their sharp, long ______s.', ['h + or + n', 'Like corn and born.']), ATTACK);
  await filled('horn'); await earnCard('horn');
  G.onHit = hit(0, 0.75); followShot(G, [2.6, 3.0, -3.2], [0, 0.6, 0.4], 46, { to: [3.4, 2.4, -1.5], ms: 4000 }); sfx('crash');
  await beat('The small boat cracks loudly and is almost falling apart.', { min: 3600 });
  await during(G, think(pickV(23, [
    { prompt: '“Almost falling apart” means the boat is…', options: ['nearly breaking into pieces', 'going very fast', 'already at the beach'], answer: 'nearly breaking into pieces', hints: ['Look at the planks flying off!'] },
    { prompt: 'Why is the boat cracking?', options: ['The swordfish keep hitting it with their horns.', 'It hit a big rock.', 'Toby is jumping in it.'], answer: 'The swordfish keep hitting it with their horns.', hints: ['What are the fish doing?'] },
  ])), ATTACK);
  // Mia, heartbroken — the boat still racing on, the fish still bumping it
  G.onHit = hit(0, 0.3); st.go(G.loopRL, 4.6); const unSad = sadMia(G); leo.pose('scared');   // (she keeps rowing through her tears)
  followShot(G, [3.0, 2.3, 4.4], [0.1, 1.25, -0.15], 40, { to: [2.6, 2.1, 3.6], ms: 7000 });
  await beat('Mia looks at the scared boy and the broken wood.');
  tell('“It is all my {fault},” she cries. “The gem, the monster, all of this!”', { wait: false });
  const SAD = [[[3.0, 2.3, 4.4], [0.1, 1.25, -0.15], 40], [[-2.6, 2.2, 3.0], [0.1, 1.3, 0], 40], [[6, 4, 4], [0, 0.8, -2], 50]];
  await during(G, chooseWord({ prompt: 'Which word fits?', sentence: '“It is all my {_},” she cries.', tiles: ['fault', 'fall', 'salt', 'false'], answer: 'fault', note: 'fault = when something bad happened because of you', hints: ['Mia thinks she made this happen.', 'f… au… lt'] }), SAD);
  await during(G, spellPile('fault', pickV(23, ['owe', 'ore']), '“It is all my ______,” she cries.', ['au says “aw”, like sauce.', 'f – a – u – l – t']), SAD);
  await filled('fault'); await earnCard('fault');
  await during(G, think({ prompt: 'Mia says, “The gem, the monster, all of this!” What is she sad about?', options: ['All the trouble since she took the gem', 'Losing her paddle', 'Being hungry'], answer: 'All the trouble since she took the gem', hints: ['The gem, Varn, the fog, the fish… what started it all?'] }), SAD);
  await during(G, opinion('Is it really all Mia’s fault? What do YOU think?', ['Yes, a little.', 'No, not all of it.', 'Everyone makes mistakes.'],
    o => o === 'Yes, a little.' ? 'Maybe a little… but she is brave to say so. Saying sorry is a good start!' : o === 'No, not all of it.' ? 'You are kind! The fish want their stone — Mia didn’t make them fast!' : 'Yes! What matters is what we do next.'), SAD);
  G.onHit = null; A.stop(); unSad(); stopRow(); hideStory(); finish(23);
}

// ================================================================ stop 24 — the crash
export async function stop24() {
  playMusic('danger');
  const G = await world(), { k, B, SW } = G, { leo, mia, toby: dog } = k;
  let st = openSea(G, 60); st.bob = 1.3; st.go(G.loopRL, 3.6); const wk = wake(G, st);
  gemTo(G, 'leo'); G.GM.bright = 2; standUp(leo); leo.pose('scared'); leo.forceFace = 'scared';
  let stopRow = rowing(G, ['mia']);   // (Mia never stops rowing while she confesses)
  const sf = swarmFollow(G, st, { gap: 7 }); const A = attackers(G, 2); G.onHit = f => { sfx('crash'); quake(0.3, 0.05); G.splash(f.position, 1.0); };
  G.topBoards.slice(0, 3).forEach(bd => { bd.visible = false; });   // (the boat already lost some boards)
  const unSad = sadMia(G); followShot(G, [3.2, 2.4, 4.6], [0.1, 1.3, -0.15], 40, { to: [2.7, 2.2, 3.8], ms: 8000 }); fadeIn('#E6F4FA');
  await beat('Mia finally tells her secret.');
  await beat('“I took two gems from the cave! I wanted to bring one home, so I hid it in your pocket!” she said.', { min: 4200 });
  unSad(); mia.forceFace = 'scared'; leo.pose('wow'); leo.forceFace = 'surprised';
  const TALK = [[[-2.2, 2.1, 3.4], [-0.3, 1.6, 0], 40], [[2.6, 2.4, 8.5], [0, 0.8, -12], 48], [[2.4, 2.0, 3.4], [0.2, 1.4, 0], 40]];
  await during(G, think(pickV(24, [
    { prompt: 'In Episode 7, Leo thought the gem fell into his pocket in the water. Was he right?', options: ['No — Mia hid it there.', 'Yes — it fell in from the sea.', 'No — Varn put it there.'], answer: 'No — Mia hid it there.', hints: ['Read Mia’s secret again.'] },
    { prompt: 'Why did Mia keep her secret until now?', options: ['She was scared to tell the truth.', 'She forgot about the gem.', 'Leo told her not to say it.'], answer: 'She was scared to tell the truth.', hints: ['Think about how she felt after lying to Varn.'] },
  ])), TALK);
  await during(G, think({ prompt: 'Mia took TWO gems. What happened to the other one?', options: ['Varn took it back.', 'It is in Toby’s collar.', 'It fell into the fog.'], answer: 'Varn took it back.', hints: ['Remember when Varn found out Mia lied.', 'Who wanted the gems back?'] }), TALK);
  // nowhere to run: wide and high, the swarm all round the little boat
  followShot(G, [5, 4.5, -9], [0, 0.5, 1], 48, { to: [7, 6, -4], ms: 7000 });
  tell('Thinking they have nowhere to {escape}, Mia makes a brave choice.', { wait: false }); await wait(2200);
  const WIDE = [[[5, 4.5, -9], [0, 0.5, 1], 48], [[-8, 3.5, 2], [0, 0.6, -2], 48], [[2.6, 2.4, 8.5], [0, 0.8, -12], 48]];
  await during(G, chooseWord({ prompt: 'Which word fits? To get away from danger is to…', sentence: 'They have nowhere to {_}.', tiles: ['escape', 'escort', 'estate', 'cape'], answer: 'escape', note: 'escape = to get away from danger', hints: ['To run away and get free.', 'es… cape'] }), WIDE);
  await during(G, spellPile('escape', pickV(24, ['ki', 'kai']), 'They have nowhere to ______.', ['es + cape', 'The e at the end makes the a say its name.']), WIDE);
  await filled('escape'); await earnCard('escape');
  await during(G, think({ prompt: 'Why is it a BRAVE choice?', options: ['She gives up the gem she wanted, to keep everyone safe.', 'She jumps into the sea.', 'She fights the swordfish.'], answer: 'She gives up the gem she wanted, to keep everyone safe.', hints: ['What did Mia want to bring home?'] }), WIDE);
  // she grabs the gem…
  stopRow(); standUp(mia); mia.pose('reach'); followShot(G, [0.6, 2.3, 4.4], [0, 1.6, 0], 42);
  tell('She grabs the gem from Leo and throws it far away into the water.', { wait: false });
  await wait(700); gemTo(G, 'mia'); sfx('chime'); leo.pose('wow');
  followShot(G, [-2.2, 1.6, -2.4], [4, 1.6, 6], 46);
  await fling('Help Mia throw the gem far, far away!');
  // …and throws it: a long glowing arc, a splash, a light under the water
  mia.pose('point'); sfx('whoosh'); gemTo(G, null); G.gem.visible = true; G.w.add(G.gem);
  B.g.updateMatrixWorld(true); const g0 = B.g.localToWorld(new THREE.Vector3(0.3, 1.9, 0)), g1 = B.g.localToWorld(new THREE.Vector3(40, 0, 26));
  stopFollow(); { const p = B.g.localToWorld(new THREE.Vector3(-4, 4, -6)), l = B.g.localToWorld(new THREE.Vector3(18, 2, 14)); cut(p.toArray(), l.toArray(), 52); }
  await tween(1700, e => { G.gem.position.lerpVectors(g0, g1, e); G.gem.position.y = g0.y * (1 - e) + Math.sin(e * Math.PI) * 9; });
  sfx('splash'); G.splash(g1, 2.4); G.gem.position.set(g1.x, -0.1, g1.z); G.GM.bright = 6;
  // the swarm turns away after the light, and the boat races on
  G.onHit = null; A.stop(); sf.stop(); SW.dir.copy(g1).sub(SW.at).setY(0).normalize(); SW.speed = 14; SW.spread = 1.3;
  const steerSwarm = onTick(() => { const d = g1.clone().sub(SW.at).setY(0); if (d.length() > 3) SW.dir.copy(d.normalize()); else SW.speed = 2; });
  ride(st, { back: 14, side: -6, up: 8, ahead: 6, across: 4, y: 0 });
  await beat('The swordfish quickly rush after the glowing light.', { min: 3800 });
  // got away… but too fast
  playMusic('wonder'); leo.forceFace = null; mia.forceFace = null; leo.pose('cheer'); seat(mia); stopRow = rowing(G, ['mia']); dog.pose('wag'); st.go(G.loopRL, 8);
  followShot(G, [1.6, 1.1, 7], [0, 1.1, 0], 46, { to: [2.4, 1.5, 9], ms: 5000 });
  await beat('They got away from the fish, but their boat is moving too fast.', { min: 3400 });
  leo.pose('scared'); leo.forceFace = 'scared'; mia.forceFace = 'scared';
  const FAST = [[[1.6, 1.1, 7], [0, 1.1, 0], 46], [[-7, 2.5, 1], [0, 0.7, -1], 50], [[0, 3.2, -8], [0, 1.0, 6], 50]];
  await during(G, pickRead(pickV(24, [
    { prompt: 'Why are they still in danger? Pick the sentence that tells you.', options: ['They got away from the fish, but their boat is moving too fast.', 'The swordfish quickly rush after the glowing light.', 'She grabs the gem from Leo and throws it far away.'], answer: 'They got away from the fish, but their boat is moving too fast.', hints: ['Look for “but”.'], key: ['fish', 'boat', 'fast'] },
    { prompt: 'What did the swordfish do when Mia threw the gem? Pick it.', options: ['The swordfish quickly rush after the glowing light.', 'The swordfish jump into the boat.', 'The swordfish swim home to the cave.'], answer: 'The swordfish quickly rush after the glowing light.', hints: ['Where did the light go?'], key: ['swordfish', 'rush', 'light'] },
  ])), FAST);
  // the rocky beach rushes up: from behind the kids, the rock dead ahead
  steerSwarm(); SW.show(false); wk(); st.stop(); stopRow(); standUp(mia); st = sailing(G, G.dAt(CRASH_Z + 46)); st.bob = 1.2; wake(G, st);
  playMusic('danger'); leo.pose('scared'); mia.pose('scared'); dog.pose('bark'); sfx('bark');
  const dHit = G.dAt(CRASH_Z + 2.6); followShot(G, [0.2, 2.0, -3.4], [0, 1.6, 6], 50);
  st.go(dHit, 8.5);
  while (st.d < G.dAt(CRASH_Z + 14)) await wait(30);
  while (st.d < dHit - 0.05) await wait(30); stopFollow(); st.sp = 0; st.bob = 0;
  // CRASH: everything flies
  sfx('crash'); setTimeout(() => sfx('crash'), 160); quake(1.2, 0.18);
  { const p = new THREE.Vector3(9, 3.2, CRASH_Z - 2), l = new THREE.Vector3(0, 1.4, CRASH_Z + 2); cut(p.toArray(), l.toArray(), 50); }
  const fwd = new THREE.Vector3(0, 0, -1);
  const parts = [...G.boards.filter(m => m.visible), ...G.cartG.children.filter(m => m.isMesh && !G.boards.includes(m)), G.B.pole, G.B.flag, ...G.B.vines, G.crate];
  flingAll(G, parts, { power: 5, up: 4.5, from: fwd.clone().multiplyScalar(5) });
  G.splash(G.B.g.position, 2.6); G.splash(G.B.g.position.clone().add(new THREE.Vector3(1.5, 0, -1)), 2);
  // the kids fly out in slow arcs and land on the sand
  const land = { leo: [1.3, CRASH_Z - 7.5], mia: [-0.9, CRASH_Z - 8.3], toby: [2.6, CRASH_Z - 8.8] };
  const flights = ['leo', 'mia', 'toby'].map((n, i) => { const c = k[n]; G.w.attach(c.g); c.pose(n === 'toby' ? 'run' : 'scared'); const p0 = c.g.position.clone(), [lx, lz] = land[n];
    return tween(1900 + i * 200, e => { c.g.position.set(p0.x + (lx - p0.x) * e, p0.y + (SAND_Y - p0.y) * e + Math.sin(e * Math.PI) * (4.2 - i * 0.6), p0.z + (lz - p0.z) * e); c.g.rotation.x = e < 1 ? e * 6.28 * (i % 2 ? -1 : 1) : 0; }); });
  tell('SMASH! They crash into a big rock and fly out of the boat!', { wait: false });
  await Promise.all(flights); sfx('fall');
  ['leo', 'mia', 'toby'].forEach(n => { const c = k[n]; c.g.rotation.set(0, 0, 0); c.g.position.y = SAND_Y; }); leo.forceFace = 'scared'; mia.forceFace = 'sad';
  await wait(1400);
  // ---- the beach (the panel): Mia sitting, hands on her face; Leo kneeling beside her; Toby; the broken boat behind
  playMusic('cave'); sitSand(leo); sitSand(mia); dog.pose('sit'); leo.forceFace = 'sad'; mia.forceFace = 'sad';
  // (they sit facing up the beach, the sea, the rock and the broken boat behind them)
  leo.g.position.set(0.5, SAND_Y - 0.2, CRASH_Z - 8.1); mia.g.position.set(-0.6, SAND_Y - 0.2, CRASH_Z - 8.4); dog.g.position.set(1.6, SAND_Y, CRASH_Z - 8.0);
  [leo, mia, dog].forEach(c => { c.g.rotation.y = Math.PI - 0.15; }); leo.g.rotation.y = Math.PI + 0.5;
  cut([0.4, 1.5, CRASH_Z - 13.2], [0.2, 0.8, CRASH_Z - 7.5], 44); dolly([0.3, 1.4, CRASH_Z - 12.4], [0.2, 0.8, CRASH_Z - 7.5], 9000);
  await beat('Mia, Leo, and Toby fall onto the soft sand.');
  await beat('They are fine, but their boat isn’t.');
  { cut([5.5, 3.2, CRASH_Z - 5], [0, 0.4, CRASH_Z - 1], 48); }
  await beat('It is broken into tiny pieces.', { min: 3000 });
  await think(pickV(24, [
    { prompt: 'Why can’t they go home now?', options: ['Their boat is broken.', 'They are too sleepy.', 'It is nighttime.'], answer: 'Their boat is broken.', hints: ['Look at the boat!'] },
    { prompt: 'What happened to the boat?', options: ['It broke into tiny pieces.', 'It sailed away.', 'It sank to the bottom.'], answer: 'It broke into tiny pieces.', hints: ['Look at all the wood on the sand.'] },
  ]));
  cut([0.2, 1.3, CRASH_Z - 11.8], [0.0, 0.85, CRASH_Z - 7.8], 40);
  await beat('They really have no way home now.');
  mia.forceFace = null; const unSad2 = sadMia(G); mia.holding = true; sfx('whine');
  await beat('Mia starts crying loudly.');
  await beat('“I am so sorry, Leo. I should have been honest with Varn. I am the reason we cannot go home.”', { min: 4600 });
  await think({ prompt: 'Leo wants to help Mia feel better. What could he say?', options: ['“It’s okay, Mia. We are in this together.”', '“Stop crying!”', '“This is all your fault.”'], answer: '“It’s okay, Mia. We are in this together.”', hints: ['Which words are kind?'] });
  // Leo gets up on his knees beside her and reaches over to comfort her
  leo.g.position.x = -0.05; leo.g.position.z = CRASH_Z - 8.9; standSand(leo, 'reach'); leo.g.position.y = SAND_Y - 0.25; leo.g.rotation.y = Math.PI + 1.1;
  await beat('Leo tries to comfort her.');
  // ---- the shadow
  playMusic('cave'); sfx('rumble');
  await tween(3200, e => { G.shadow.material.opacity = e * 0.55; G.shadow.position.z = CRASH_Z + 10 - e * 18; G.dim(e); });
  [leo, mia, dog].forEach(c => { c.g.rotation.y = 0; c.head.rotation.x = -0.45; }); unSad2(); mia.holding = false; standSand(mia, 'scared'); standSand(leo, 'scared'); leo.forceFace = null; mia.forceFace = null; dog.pose('bark'); sfx('bark');
  cut([0.3, 0.7, CRASH_Z - 11.5], [0.2, 3.2, CRASH_Z - 2], 56);
  await beat('But then, a huge shadow blocks the bright sunlight.', { min: 3600 });
  frost(true, 2600); sfx('glow');
  dolly([0.4, 0.8, CRASH_Z - 12.5], [0.2, 4.5, CRASH_Z + 6], 6000);
  await beat('A chilly feeling fills the air…', { min: 3600 });
  await beat('To be continued…', { min: 3000 });
  frost(false, 1200); hideStory(); finish(24);
}

export async function sumUp8() {
  playMusic('cave');
  const ov = h('div', { class: 'sumup' }, h('div', { class: 'sumup-title' }, 'Sum it up!'), h('div', { class: 'sumup-sub' }, 'Pass the challenge to finish Episode 8'));
  document.body.append(ov); await wait(600);
  await order({ prompt: 'Put what happened in order.', compact: true, items: ['The gem gets brighter and brighter.', 'A swarm of swordfish comes.', 'The fish hit the boat with their horns.', 'Mia tells her secret.', 'Mia throws the gem into the water.', 'The boat crashes into a rock.', 'A huge shadow blocks the sun.'], hints: ['What happened first?', 'Mia tells her secret before she throws the gem.'] });
  await think({ prompt: 'Why were the swordfish chasing the boat?', options: ['They wanted their glowing stone.', 'They were hungry for fish.', 'They wanted to play.'], answer: 'They wanted their glowing stone.', hints: ['“The fish are after their magic stone…”'] });
  await think({ prompt: 'Why did Mia throw the gem away?', options: ['So the fish would chase it, not them.', 'Because it was too heavy.', 'Because Leo told her to.'], answer: 'So the fish would chase it, not them.', hints: ['Where did the swordfish go after she threw it?'] });
  ov.remove(); S.ep8 = 1; save();
}
