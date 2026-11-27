/* =========================================================
   HOME · the base is now a quiet home hub.
   The Glitch has fled to the far side of the planet. From the
   hoverbike shed he flies to new planets and builds colonies there.
   ========================================================= */
const PLANETS = [
  { id: 'lexi', name: 'Lexi', ic: '📖', subIc: '📚', subject: 'Vocabulary', get topic() { return `Lessons 8–${WORDS_NOW}`; }, col: ['#ffe2c4', '#f0a070', '#8a4fb8'], spots: 'rgba(90,50,140,.4)', own: true, bands: ['#fff3e0', '#ffd0a8', '#a070d0'] },
  { id: 'nimbus', name: 'Nimbus', ic: '☁️', subIc: '🔬', subject: 'Science', topic: 'Air & water', col: ['#cfeeff', '#7fc4f0', '#3f86c9'], ring: false, old: true },
];
/* old-review planets stay on the map only once he has been there */
const planetsShown = () => PLANETS.filter(p => !p.old || (S.colony && S.colony[p.id] && S.colony[p.id].visits));
const planetById = id => PLANETS.find(p => p.id === id);
function colonyOf(id) { S.colony = S.colony || {}; const c = S.colony[id] || (S.colony[id] = {}); for (const [k, v] of Object.entries({ built: {}, stage: {}, paid: {}, residents: 0, visits: 0, stones: {}, best: {} })) if (c[k] == null) c[k] = v; return c; }

const HOME = (() => {
  const T = THREE; let shed = null, label = null, goalEl = null, bike = null;
  const shedPos = () => new T.Vector3(Math.cos(SHED_A) * SHED_R, 0, Math.sin(SHED_A) * SHED_R);

  /* ---------- the hoverbike shed ---------- */
  function buildShed() {
    const scene = HUB.scene(), p = shedPos(), g = new T.Group(); g.position.set(p.x, HUB.islandTop(p.x, p.z), p.z);
    g.rotation.y = -SHED_A + Math.PI / 2 + Math.PI; // doors face the middle of the island
    const hangar = ASSET.get('k_hangar_largeA', { size: 5.2, accent: 0xff8a3d }); hangar.rotation.y = Math.PI; hangar.position.z = -.6; g.add(hangar);
    const padM = new T.MeshStandardMaterial({ color: 0x3a3f58, roughness: .7, metalness: .2 });
    const pad = new T.Mesh(new T.CylinderGeometry(2.6, 2.8, .18, 32), padM); pad.position.set(0, .09, 3.6); pad.receiveShadow = true; g.add(pad);
    const ring = new T.Mesh(new T.TorusGeometry(2.35, .09, 8, 48), new T.MeshStandardMaterial({ color: 0x111122, emissive: 0x35e7ff, emissiveIntensity: 1.8 })); ring.rotation.x = Math.PI / 2; ring.position.set(0, .2, 3.6); g.add(ring);
    try { const R = ensureRide(); bike = BIKE.build({ paint: (PAINTS.find(x => x.id === R.paint) || PAINTS[0]).c, laser: (LASERS.find(x => x.id === R.laser) || LASERS[0]).c, name: S.name });
      bike.root.scale.setScalar(.72); bike.root.position.set(0, .95, 3.6); bike.root.rotation.y = Math.PI / 2; bike.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.add(bike.root); } catch (e) { bike = null; }
    g.traverse(o => { o.userData.shed = 1; }); scene.add(g); shed = { g, ring, pad };
    label = h('button', { class: 'st-label shed', onclick: () => openTrip() }, '🏍 Hoverbike Shed', h('span', { class: 'sub' }, 'Fly to a planet'));
    $('#labels').append(label);
    HUB.shadowDirty();
  }
  const tmp = new T.Vector3();
  function tick(t, dt) {
    if (!shed) return; shed.ring.material.emissiveIntensity = 1.4 + Math.sin(t * 3) * .5;
    if (bike) { bike.root.position.y = .95 + Math.sin(t * 2) * .06; bike.update(dt, { speed01: .05 }, t); }
    tmp.copy(shed.g.position); tmp.y += 7.2; tmp.project(HUB.cam());
    const walking = document.body.classList.contains('walking'), near = walking && WALK.pos.distanceTo(shed.g.position) < 9;
    const vis = tmp.z < 1 && (!walking || near) && !document.body.classList.contains('building');
    label.style.display = vis ? '' : 'none'; if (vis) { label.style.left = ((tmp.x + 1) / 2 * innerWidth) + 'px'; label.style.top = ((1 - tmp.y) / 2 * innerHeight) + 'px'; }
  }

  /* ---------- the one goal line ---------- */
  function goal() {
    const list = planetsShown(), p = list.find(q => COLONY.nextBuild(q.id) || !colonyOf(q.id).residents) || list[0], c = colonyOf(p.id), next = COLONY.nextBuild(p.id);
    if (!S.home.trips) return { ic: '🏍', t: `Go to the hoverbike shed and fly to ${p.name}!` };
    if (next) return { ic: '🏗️', t: `${p.name}: build the ${next.name} (${next.cost}💎 · you have ${S.gems || 0}💎)` };
    if (!c.residents) return { ic: '🏠', t: `${p.name}: welcome the new residents!` };
    return { ic: '🌟', t: `${p.name} colony is complete! New lessons will add more.` };
  }
  function refreshGoal() { if (!goalEl) return; const g = goal(); goalEl.innerHTML = ''; goalEl.append(h('span', {}, g.ic), h('b', {}, g.t)); }

  /* ---------- where to? ---------- */
  function planetArt(p, size = 220) {
    const cv = h('canvas', { width: size, height: size, class: 'pl-art' }), x = cv.getContext('2d'), R = size * .44, c = size / 2;
    const g = x.createRadialGradient(c - R * .35, c - R * .4, R * .1, c, c, R); g.addColorStop(0, p.col[0]); g.addColorStop(.6, p.col[1]); g.addColorStop(1, p.col[2]);
    x.beginPath(); x.arc(c, c, R, 0, 7); x.fillStyle = g; x.fill(); x.save(); x.clip();
    let s = 5; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(c + (rnd() - .5) * R * 1.6, c + (rnd() - .5) * R * 1.6, R * (.25 + rnd() * .5), R * (.05 + rnd() * .08), (rnd() - .5) * .5, 0, 7); x.fill(); }
    for (let i = 0; i < 4; i++) { x.fillStyle = p.spots || 'rgba(40,120,170,.45)'; x.beginPath(); x.ellipse(c + (rnd() - .5) * R, c + (rnd() - .5) * R, R * (.12 + rnd() * .2), R * (.08 + rnd() * .1), rnd() * 3, 0, 7); x.fill(); }
    const sh = x.createRadialGradient(c + R * .5, c + R * .5, R * .2, c, c, R * 1.05); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,30,.55)'); x.fillStyle = sh; x.fillRect(0, 0, size, size); x.restore();
    x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 3; x.beginPath(); x.arc(c, c, R + 3, 0, 7); x.stroke();
    return cv;
  }
  function openTrip() {
    if (STORY_BUSY || CUR || document.querySelector('.trip-menu')) return; audioInit(); SFX.tap();
    const el = h('div', { class: 'trip-menu' }), close = () => el.remove();
    const cards = h('div', { class: 'tm-cards' });
    for (const p of planetsShown()) {
      const c = colonyOf(p.id), n = typeof COLONY !== 'undefined' ? COLONY.builtCount(p.id) : 0, tot = COLONY.total(p.id);
      cards.append(h('div', { class: 'tm-card' }, planetArt(p), h('b', {}, p.ic + ' ' + p.name), h('span', { class: 'tm-sub' }, `${p.subIc} ${p.subject} · ${p.topic}`),
        h('span', { class: 'tm-prog' }, h('i', { style: { width: (n / tot * 100) + '%' } })), h('small', {}, `🏗️ ${n} of ${tot} buildings` + (c.residents ? ` · 👩‍🚀 ${c.residents}` : '')),
        h('button', { class: 'btn orange tm-go', onclick: () => { close(); TRAVEL.start(p.id); } }, 'Fly! 🏍')));
    }
    cards.append(h('div', { class: 'tm-card soon' }, h('div', { class: 'pl-art q' }, '?'), h('b', {}, 'More planets'), h('small', {}, 'Coming with new lessons')));
    el.append(h('div', { class: 'tm-head' }, h('h2', {}, '🏍 Where to?'), h('div', { class: 'chip gem' }, '💎 ', S.gems || 0), h('button', { class: 'rm-x', 'aria-label': 'Close', onclick: () => { SFX.tap(); close(); } }, '✕')), cards, garage());
    document.body.append(el);
  }
  /* bike colours, bought with crystals: tap once to see the price, tap again to buy */
  function garage() {
    const R = ensureRide(), box = h('div', { class: 'tm-garage' }); let armed = null;
    const draw = () => { box.innerHTML = ''; const row = (kind, list, ic) => h('div', { class: 'dots' }, h('span', { class: 'dl' }, ic), list.map(item => {
      const own = (kind === 'p' ? R.ownP : R.ownL).includes(item.id), on = (kind === 'p' ? R.paint : R.laser) === item.id, key = kind + item.id;
      return h('button', { class: 'dot' + (on ? ' on' : '') + (own ? '' : ' lock') + (armed === key ? ' armed' : ''), 'aria-label': item.name, style: { '--c': '#' + item.c.toString(16).padStart(6, '0') }, onclick: () => {
        if (!own) { if ((S.gems || 0) < item.cost) { SFX.no(); flash(`Need ${item.cost - (S.gems || 0)} more 💎`); return; } if (armed !== key) { armed = key; SFX.tap(); draw(); return; } addGems(-item.cost); (kind === 'p' ? R.ownP : R.ownL).push(item.id); SFX.coin(); }
        armed = null; if (kind === 'p') R.paint = item.id; else R.laser = item.id; save(); if (bike) { bike.setPaint((PAINTS.find(x => x.id === R.paint) || PAINTS[0]).c); bike.setLaser((LASERS.find(x => x.id === R.laser) || LASERS[0]).c); } draw(); } },
        own ? null : h('small', {}, armed === key ? '✓' : '💎' + item.cost)); }));
      box.append(row('p', PAINTS, '🎨'), row('l', LASERS, '🔫')); };
    draw(); return box;
  }

  /* ---------- the Glitch runs away ---------- */
  async function escapeScene() {
    STORY_BUSY = true; skipping = false; HUB.lock(true); hudShow(false); WALK.set(false, true);
    try {
      HUB.glitchShow(true); HUB.glitchSize(1.2);
      const g = HUB.glitchPos(); await HUB.fly({ yaw: Math.atan2(g.z, g.x) + .9, pitch: .3, dist: 26, tx: g.x * .6, ty: g.y * .7, tz: g.z * .6 }, 1400);
      await talk('story', 'Launch Day worked. The rocket flew, and the Glitch saw your hoverbike.', { canSkip: true });
      await talk('glitch', 'Grrr! You did NOT beat me! I am going to the other side of the planet.', { canSkip: true });
      await talk('glitch', 'I will build my own kingdom there. You will see! Hee hee!', { canSkip: true });
      talkEnd(); SFX.whoosh && SFX.whoosh(); HUB.darkSide(true);
      const fleeP = HUB.glitchFlee(3600); HUB.fly({ yaw: Math.atan2(.42, -1) + Math.PI, pitch: .12, dist: 34, tx: -18, ty: 2, tz: 8 }, 3200); await fleeP;
      await talk('nova', 'He is gone, for now. That purple glow is his side of the planet.', { canSkip: true });
      await talk('nova', 'While he hides, we can explore. There are new planets out there!', { canSkip: true });
      const sp = shedPos(); await HUB.fly({ yaw: SHED_A + .25, pitch: .36, dist: 22, tx: sp.x * .9, ty: 2, tz: sp.z * .9 }, 1600);
      await talk('bolt', 'This is the hoverbike shed. Fly to a planet and answer questions to build a colony!', { canSkip: true });
      await talk('bolt', 'When the colony has homes, new friends will move in. Let\'s go!', { canSkip: true });
    } finally { talkEnd(); S.home.escaped = 1; save(); HUB.glitchShow(false); STORY_BUSY = false; HUB.lock(false); hudShow(true); refreshGoal(); }
    if (S.settings.view !== 'sky') WALK.set(true, true); else HUB.overview(800);
  }

  function crewChat(id) { if (CUR || STORY_BUSY) return; const C = CREW[id]; if (!C) return; audioInit(); SFX.tap(); HUB.crewSay(id, `${C.name}: ${pickOne(C.lines)}`); }
  function picker(hits) { if (hits.find(x => x.object.userData.shed)) { openTrip(); return true; } return false; }
  function init() {
    HUB.setQuiet(true); document.body.classList.add('quiet');
    goalEl = h('button', { class: 'goal-line', onclick: () => { SFX.tap(); const g = goal(); if (/shed|Fly/i.test(g.t) || !S.home.trips) openTrip(); else openTrip(); } }); $('#hud').append(goalEl); refreshGoal();
    HUB.addPicker(picker); HUB.onTick(tick); HUB.onCrew(crewChat); HUB.darkSide(!!S.home.escaped);
    const ready = () => { if (!shed) buildShed(); };
    if (BASE.ready) ready(); else { const iv = setInterval(() => { if (BASE.ready) { clearInterval(iv); ready(); } }, 300); }
  }
  return { init, openTrip, goal, refreshGoal, escapeScene, shedPos, spot: () => shedPos(), get bike() { return bike; } };
})();
function openTrip() { HOME.openTrip(); }
