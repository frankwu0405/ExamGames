/* =========================================================
   TRAVEL · a hoverbike trip from home to a planet.
   Liftoff through the five layers of air, an asteroid belt, a Glitch
   patrol, a comet shower, then landing. Questions come as slow
   "cruise" moments: fly through the ring with the right answer.
   ========================================================= */
const TRAVEL = (() => {
  const T = THREE, { clamp, lerp, makeNoise } = RU;
  const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const L = 2600;                       // trip length along +x
  const LANE_Z = 95, LANE_Y = 60;       // soft walls of the travel lane
  /* the trip, by how far along it he is (0 → 1) */
  const PLAN = [
    { at: .00, to: .13, kind: 'liftoff' }, { at: .075, q: 'layers' },
    { at: .14, to: .38, kind: 'rocks' }, { at: .40, q: 'mixed' },
    { at: .43, to: .64, kind: 'patrol' }, { at: .66, q: 'mixed' },
    { at: .69, to: .86, kind: 'comets' }, { at: .885, q: 'planet' },
    { at: .91, to: 1, kind: 'approach' },
  ];
  const SEG_NAME = { liftoff: '🌤 Leaving the sky', rocks: '🪨 Asteroid belt', patrol: '👾 Glitch patrol!', comets: '☄️ Comet shower', approach: '🪐 Landing' };
  let run = null;
  const paintOf = id => PAINTS.find(p => p.id === id) || PAINTS[0], laserOf = id => LASERS.find(p => p.id === id) || LASERS[0];
  const coarse = () => { try { return matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window; } catch (e) { return false; } };
  const perks = () => { try { return BASE.perks(); } catch (e) { return { shield: 100, fire: .105, boostDrain: 30, magnet: 10, drone: false }; } };
  const stripTags = s => String(s).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

  /* ---------- questions that fit a flight: short, multiple choice ---------- */
  const flyable = q => q && !q.t && !q.passage && !q.img && Array.isArray(q.o) && q.o.length >= 2 && q.o.includes(q.a) && q.o.every(o => String(o).length <= 26) && (q.wq || stripTags(q.q).length <= 120);
  function pickQ(kind, planet) {
    const P = run.planet;
    if (kind === 'layers' && !P.own) { const k = 'sci:where:meteors'; const q = sciQ(k); if (q) { q.q = 'We are flying through the layer where meteors burn up. ' + q.q; return q; } }
    for (let i = 0; i < 30; i++) {
      let q = null;
      try { if (kind === 'planet' || P.own) q = COLONY.flightQ(P.id); else q = QB[pickOne(QUEST_KINDS)](); } catch (e) {}
      if (flyable(q) && !run.asked.has(q.key)) { run.asked.add(q.key); return q; }
    }
    return { sec: 'Science', kind: 'Air', key: 'sci:air:heat', q: 'Air <span class="gap">&nbsp;</span> on heating.', o: ['expands', 'contracts'], a: 'expands', label: 'Air expands on heating.' };
  }
  const clueFor = q => q.clue ? q.clue : q.why ? stripTags(q.why) : `It starts with "${String(q.a).charAt(0).toUpperCase()}".`;

  /* ---------- scenery ---------- */
  function rockGeo(seed) {
    const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, N = makeNoise(seed);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .75 + .45 * N.fbm(x * 1.6 + 3, y * 1.6 + z, 3); p.setXYZ(i, x * k, y * k * .9, z * k); }
    g.computeVertexNormals(); return g;
  }
  function planetTex(cols, seed, bands) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const x = cv.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, cols[0]); g.addColorStop(.5, cols[1]); g.addColorStop(1, cols[2]); x.fillStyle = g; x.fillRect(0, 0, 512, 256);
    let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 70; i++) { x.fillStyle = bands[i % bands.length]; x.globalAlpha = .25 + rnd() * .4; x.beginPath(); x.ellipse(rnd() * 512, rnd() * 256, 20 + rnd() * 90, 3 + rnd() * 10, (rnd() - .5) * .3, 0, 7); x.fill(); }
    x.globalAlpha = 1; const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t;
  }
  function buildScene(planet) {
    const scene = new T.Scene(); scene.background = HUB.scene().background || new T.Color(0x070a1e);
    scene.fog = new T.Fog(0x0a0e28, 380, 900);
    scene.add(new T.HemisphereLight(0xb8c8ff, 0x302050, .75));
    const sun = new T.DirectionalLight(0xfff2e0, 1.7); sun.position.set(400, 300, -200); scene.add(sun);
    // home planet below and behind, the destination far ahead
    const home = new T.Mesh(new T.SphereGeometry(760, 64, 32), new T.MeshStandardMaterial({ map: planetTex(['#b6aef0', '#8a80cc', '#5e55a8'], 3, ['#ffffff', '#6a5fb0', '#c9c2f5']), roughness: .95, fog: false }));
    home.position.set(150, -790, 0); scene.add(home);
    const dest = new T.Mesh(new T.SphereGeometry(700, 64, 32), new T.MeshStandardMaterial({ map: planetTex(planet.col, 11, planet.bands || ['#ffffff', '#e8f6ff', '#5aa8d8']), roughness: .8, emissive: 0x1a3a5a, emissiveIntensity: .25, fog: false }));
    dest.position.set(L + 1050, -140, 0); scene.add(dest);
    const glowM = new T.SpriteMaterial({ map: RU.glowTex ? RU.glowTex() : null, color: 0x8fd0ff, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false, fog: false });
    const glow = new T.Sprite(glowM); glow.scale.setScalar(1900); glow.position.copy(dest.position); scene.add(glow);
    // the sky he climbs out of: one big sphere around the camera that fades out
    const skyM = new T.MeshBasicMaterial({ color: 0x9fd8ff, side: T.BackSide, transparent: true, opacity: 1, depthWrite: false, fog: false });
    const sky = new T.Mesh(new T.SphereGeometry(300, 24, 12), skyM); sky.renderOrder = -5; scene.add(sky);
    // asteroids: plain rock and crystal rock, drawn as instances
    const rockM = new T.MeshStandardMaterial({ color: 0x8c7f78, roughness: .92, flatShading: true });
    const gemM = new T.MeshStandardMaterial({ color: 0x4a6a8a, roughness: .4, metalness: .2, emissive: 0x2fd0ff, emissiveIntensity: .75, flatShading: true });
    const rocks = new T.InstancedMesh(rockGeo(4), rockM, 140), gems = new T.InstancedMesh(rockGeo(9), gemM, 30);
    for (const m of [rocks, gems]) { m.count = 0; m.frustumCulled = false; scene.add(m); }
    return { scene, home, dest, sky, skyM, rocks, gems, glow };
  }

  /* ---------- start ---------- */
  function start(planetId) {
    const planet = planetById(planetId); if (!planet || run) return;
    const R = ensureRide(); STORY_BUSY = true; hudShow(false); HUB.pause(true); audioInit(); SND.prep(); document.body.classList.add('away');
    const gl = HUB.gl(); if (!gl) { STORY_BUSY = false; hudShow(true); HUB.pause(false); flash('3D not available'); return; }
    const saved = { pr: gl.getPixelRatio(), tm: gl.toneMapping, enc: gl.outputEncoding, sh: gl.shadowMap.enabled, exp: gl.toneMappingExposure };
    gl.shadowMap.enabled = false; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.outputEncoding = T.sRGBEncoding;
    const W = buildScene(planet), scene = W.scene, cam = new T.PerspectiveCamera(66, innerWidth / innerHeight, .5, 4000), pk = perks();
    const bike = BIKE.build({ paint: paintOf(R.paint).c, laser: laserOf(R.laser).c, name: S.name }); bike.root.scale.setScalar(1.35); scene.add(bike.root);
    RFX.init(scene); BOLTS.init(scene, laserOf(R.laser).c); SWARM.init(scene); GEMS.init(scene);
    const P = { pos: V3(0, -6, 0), vel: V3(), yaw: 0, vy: 0, pitch: 0, speed: 30, shield: pk.shield, maxShield: pk.shield, boost: 100, boosting: false, steer: 0 };
    const ui = buildUI(planet);
    run = { planet, W, scene, cam, gl, saved, bike, P, ui, pk, t: 0, maxX: 0, gems: 0, qRight: 0, qTotal: 0, kills: 0, oops: 0, done: new Set(), asked: new Set(), seg: null, qm: null,
      rocks: [], drones: [], targets: [], state: 'fly', shake: 0, hurtCD: 1.5, fireT: 0, gun: 0, freeze: false, slow: 1, lastHit: -9, roll: 0, f: V3(1, 0, 0), wing: null, spawnT: 0,
      keys: {}, mouse: { x: 0, y: 0, moved: 0 }, stick: { x: 0, y: 0, id: null, ox: 0, oy: 0 }, fire: false, boostBtn: false, q: Math.min(devicePixelRatio || 1, [1, 1.25, 1.5][QUAL.level]), fq: [], camInit: false, over: false };
    const H = { h: () => -1e9, cy: () => 0, A: 1e9 };
    run.ctx = { scene, H, player: P, enemies: run.targets, t: 0, pfwd: run.f, alive: true, swarmCap: 14,
      spawn: () => null, say: (w, l) => comm(w, l), hurt: (d, p) => hurt(d, p), kill: e => kill(e), damage: (e, d, p) => damage(e, d, p),
      miteKilled: p => { run.kills++; if (Math.random() < .35) GEMS.spawn(p, 1, 6); SFXR.pop(); hitMark(); }, gem: p => { run.gems++; SFXR.gem(); popGems(); RFX.burst(p, 5, 0x9ffcff, 8, .6, .25); } };
    if (pk.drone) run.wing = makeWing(scene);
    bike.root.position.copy(P.pos);
    resize(); bindInput(); SFXR.engineStart();
    run.last = performance.now(); run.raf = requestAnimationFrame(frame);
    comm('Nova', `Next stop: ${planet.name}! Steer, shoot rocks for 💎, and fly through the right answers.`);
    if ((S.home.trips || 0) < 2) showHelp();
    window.__trip = { get run() { return run; }, tick, frameOnce: () => render(), jump: x => { P.pos.x = x; run.maxX = Math.max(run.maxX, x); } };
  }
  function makeWing(scene) {
    const g = new T.Group(), b = new T.Mesh(new T.SphereGeometry(.7, 18, 12), new T.MeshStandardMaterial({ color: 0xf2f4f8, metalness: .5, roughness: .25 })); g.add(b);
    const eye = new T.Mesh(new T.SphereGeometry(.28, 10, 8), new T.MeshBasicMaterial({ color: 0x3ddc97 })); eye.position.z = -.6; g.add(eye);
    const ring = new T.Mesh(new T.TorusGeometry(1.1, .08, 8, 30), new T.MeshBasicMaterial({ color: 0x35e7ff })); ring.rotation.x = Math.PI / 2; g.add(ring);
    scene.add(g); return { g, ring, t: 0 };
  }
  function showHelp() {
    const c = coarse(), el = h('div', { class: 'r-help' }, c ? [h('div', {}, h('span', { class: 'hb' }, '👈'), 'Drag to steer'), h('div', {}, h('span', { class: 'hb red' }, '●'), 'FIRE'), h('div', {}, h('span', { class: 'hb' }, '⚡'), 'Boost')]
      : [h('div', {}, h('span', { class: 'keys' }, h('kbd', {}, 'W'), h('br'), h('kbd', {}, 'A'), h('kbd', {}, 'S'), h('kbd', {}, 'D')), 'Steer'), h('div', {}, h('kbd', { class: 'wide' }, 'Space'), 'Shoot'), h('div', {}, h('kbd', { class: 'wide' }, 'Shift'), 'Boost')]);
    document.body.append(el); setTimeout(() => el.classList.add('out'), 6500); setTimeout(() => el.remove(), 7300);
  }
  function resize() { if (!run) return; const w = innerWidth, hh = innerHeight; run.cam.aspect = w / hh; run.cam.updateProjectionMatrix(); run.gl.setPixelRatio(run.q); run.gl.setSize(w, hh, false); }
  const onResize = () => resize();

  /* ---------- input ---------- */
  function bindInput() {
    const r = run, K = r.keys;
    r.on = {
      kd: e => { if (/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) return; if (e.repeat && e.code !== 'Space') return; K[e.code] = true; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (e.code === 'KeyP' || e.code === 'Escape') pause(); const dg = /^(Digit|Numpad)([1-4])$/.exec(e.code); if (dg) pickGate(+dg[2] - 1); },
      ku: e => { K[e.code] = false; },
      mm: e => { if (e.pointerType === 'touch') return; r.mouse.x = (e.clientX / innerWidth - .5) * 2; r.mouse.y = (e.clientY / innerHeight - .5) * 2; r.mouse.moved = performance.now(); },
      md: e => { if (r.qm) { tapRing(e.clientX, e.clientY); return; } if (e.pointerType === 'touch' || e.target.closest('button')) return; r.fire = true; },
      mu: e => { if (e.pointerType === 'touch') return; r.fire = false; },
      vis: () => { if (document.hidden) pause(true); }
    };
    addEventListener('keydown', r.on.kd); addEventListener('keyup', r.on.ku); addEventListener('pointermove', r.on.mm); addEventListener('pointerdown', r.on.md); addEventListener('pointerup', r.on.mu); addEventListener('resize', onResize); document.addEventListener('visibilitychange', r.on.vis);
  }
  function unbind() { const o = run.on; removeEventListener('keydown', o.kd); removeEventListener('keyup', o.ku); removeEventListener('pointermove', o.mm); removeEventListener('pointerdown', o.md); removeEventListener('pointerup', o.mu); removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', o.vis); }
  function readInput(r) {
    const K = r.keys, st = r.stick, ms = r.mouse; let sx = 0, sy = 0;
    if (K.KeyA || K.ArrowLeft) sx -= 1; if (K.KeyD || K.ArrowRight) sx += 1; if (K.KeyW || K.ArrowUp) sy += 1; if (K.KeyS || K.ArrowDown) sy -= 1;
    if (!sx && !sy) { if (st.id != null) { sx = st.x; sy = st.y; } else if (performance.now() - ms.moved < 4000) { const dz = .1; sx = Math.abs(ms.x) < dz ? 0 : clamp((ms.x - Math.sign(ms.x) * dz) / .5, -1, 1); sy = Math.abs(ms.y) < dz ? 0 : clamp(-(ms.y - Math.sign(ms.y) * dz) / .5, -1, 1); } }
    return { sx, sy, fire: r.fire || !!K.Space, boost: !!(K.ShiftLeft || K.ShiftRight || r.boostBtn) };
  }

  /* ---------- HUD ---------- */
  function buildUI(planet) {
    const bar = (cls, ic) => { const f = h('i'); return { f, el: h('div', { class: 'r-bar ' + cls }, h('span', {}, ic), h('div', {}, f)) }; };
    const sh = bar('sh', '🛡'), bo = bar('bo', '⚡');
    const fill = h('i', { class: 'tr-fill' }), me = h('b', { class: 'tr-me' }, '🏍');
    const route = h('div', { class: 'tr-route' }, h('span', { class: 'tr-end' }, '🏠'), h('div', { class: 'tr-track' }, fill, ...PLAN.filter(s => s.q).map(s => h('em', { class: 'tr-q', style: { left: (s.at * 100) + '%' } }, '?')), me), h('span', { class: 'tr-end' }, planet.ic + ' ' + planet.name));
    const seg = h('div', { class: 'tr-seg' }), layer = h('div', { class: 'tr-layer hidden' });
    const gems = h('span', {}, '0'), pauseB = h('button', { class: 'btn small panel r-pause', 'aria-label': 'Pause', onclick: () => pause() }, 'II');
    const cross = h('div', { class: 'r-cross' }), lock = h('div', { class: 'r-lock' }), hit = h('div', { class: 'r-hit' }), dmg = h('div', { class: 'r-dmg' });
    const qp = h('div', { class: 'tr-q-panel hidden' }), labels = [0, 1, 2, 3].map(i => { const el = h('div', { class: 'r-gatel' }); el.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); pickGate(i); }); return el; });
    const root = h('div', { class: 'rideui trip' }, dmg, h('div', { class: 'r-tl' }, sh.el, bo.el), h('div', { class: 'r-tc' }, route, seg), h('div', { class: 'r-tr' }, h('div', { class: 'chip gem r-gems' }, '💎 ', gems), pauseB), layer, cross, lock, hit, qp, ...labels);
    const commEl = h('div', { class: 'r-comm hidden' }); root.append(commEl);
    if (coarse()) {
      const ring = h('div', { class: 'r-stick' }), knob = h('i'); ring.append(knob);
      const fire = h('button', { class: 'r-fire' }, 'FIRE'), boost = h('button', { class: 'r-boostb' }, '⚡'); root.append(ring, fire, boost);
      root.addEventListener('pointerdown', e => { const s = run.stick; if (e.target === fire || e.target === boost || e.target.closest('.r-pause') || e.target.closest('.r-gatel')) return; if (run.qm) { tapRing(e.clientX, e.clientY); return; } if (e.clientX < innerWidth * .55 && s.id == null) { s.id = e.pointerId; s.ox = e.clientX; s.oy = e.clientY; ring.style.cssText = `left:${e.clientX - 70}px;top:${e.clientY - 70}px;opacity:1`; knob.style.transform = 'translate(0,0)'; try { root.setPointerCapture(e.pointerId); } catch (x) {} } });
      root.addEventListener('pointermove', e => { const s = run.stick; if (e.pointerId !== s.id) return; let dx = e.clientX - s.ox, dy = e.clientY - s.oy; const Lh = Math.hypot(dx, dy), m = 64; if (Lh > m) { dx *= m / Lh; dy *= m / Lh; } s.x = dx / m; s.y = -dy / m; knob.style.transform = `translate(${dx}px,${dy}px)`; });
      const end = e => { const s = run.stick; if (e.pointerId !== s.id) return; s.id = null; s.x = s.y = 0; ring.style.opacity = '0'; };
      root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);
      const hold = (btn, on, off) => { btn.addEventListener('pointerdown', e => { e.stopPropagation(); on(); btn.classList.add('on'); }); const f = () => { off(); btn.classList.remove('on'); }; ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, f)); };
      hold(fire, () => run.fire = true, () => run.fire = false); hold(boost, () => run.boostBtn = true, () => run.boostBtn = false);
      root.classList.add('touch');
    }
    document.body.append(root);
    return { root, sh, bo, fill, me, seg, layer, gems, cross, lock, hit, dmg, qp, labels, comm: commEl, commT: 0 };
  }
  function comm(who, line) {
    const ui = run && run.ui; if (!ui) return; const k = /glitch/i.test(who) ? 'glitch' : /bolt/i.test(who) ? 'bolt' : 'nova';
    ui.comm.innerHTML = ''; ui.comm.className = 'r-comm' + (k === 'glitch' ? ' bad' : ''); ui.comm.append(h('span', { class: 'rc-face', html: FACE[k] }), h('div', {}, h('b', {}, who), h('p', {}, line)));
    ui.commT = 5; tone(k === 'glitch' ? 180 : 880, .09, k === 'glitch' ? 'sawtooth' : 'triangle', .07);
  }
  function hitMark() { const u = run.ui.hit; u.classList.remove('on'); void u.offsetWidth; u.classList.add('on'); }
  function popGems() { const u = run.ui.gems; u.textContent = run.gems; u.parentNode.classList.remove('pop'); void u.offsetWidth; u.parentNode.classList.add('pop'); }

  /* ---------- rocks ---------- */
  function addRock(x, y, z, s, gem, vx = 0) {
    const r = run; if (r.rocks.length > 150) return;
    const o = { type: 'rock', gem, pos: V3(x, y, z), vel: V3(vx + (Math.random() - .5) * 2, (Math.random() - .5) * 2, (Math.random() - .5) * 2), s, r: s * .95, hp: gem ? 2 : Math.max(1, Math.round(s / 1.6)), dead: false,
      rot: new T.Euler(Math.random() * 6, Math.random() * 6, 0), spin: V3((Math.random() - .5), (Math.random() - .5), (Math.random() - .5)).multiplyScalar(1.4), flash: 0 };
    r.rocks.push(o); return o;
  }
  function spawnRocks(dt, seg) {
    const r = run, P = r.P, want = seg.kind === 'rocks' ? 46 : seg.kind === 'comets' ? 30 : seg.kind === 'patrol' ? 10 : 0;
    const ahead = r.rocks.filter(o => o.pos.x > P.pos.x + 40).length;
    let n = 0; while (ahead + n < want && n < 6) { n++;
      const near = Math.random() < .55, comet = seg.kind === 'comets';
      const y = near ? clamp(P.pos.y + (Math.random() - .5) * 28, -LANE_Y, LANE_Y) : (Math.random() - .5) * LANE_Y * 1.8, z = near ? clamp(P.pos.z + (Math.random() - .5) * 36, -LANE_Z, LANE_Z) : (Math.random() - .5) * LANE_Z * 1.8;
      const gem = Math.random() < (comet ? .22 : .16), s = gem ? 1.8 + Math.random() * 1.2 : comet ? 1.2 + Math.random() * 1.6 : 1.4 + Math.pow(Math.random(), 2) * 6;
      addRock(P.pos.x + 260 + Math.random() * 260, y, z, s, gem, comet ? -(30 + Math.random() * 30) : 0); }
  }
  function breakRock(o) {
    const r = run; o.dead = true; const k = Math.min(2.2, o.s / 2.2);
    RFX.burst(o.pos, 18 + o.s * 4, o.gem ? 0x9ffcff : 0xc8b8a8, 10 + o.s * 2, 1 + o.s * .25, .6); if (o.gem) RFX.burst(o.pos, 12, 0xffffff, 8, .7, .3);
    SFXR.explode(k * .6); if (o.gem) GEMS.spawn(o.pos, 4, 6); else if (Math.random() < .3) GEMS.spawn(o.pos, 1, 5);
    if (!o.gem && o.s > 4) for (let i = 0; i < 2; i++) addRock(o.pos.x, o.pos.y + (i ? 1 : -1) * o.s * .4, o.pos.z + (Math.random() - .5) * o.s, o.s * .45, false, o.vel.x);
  }

  /* ---------- the Glitch patrol: drones fly ahead of him and shoot back ---------- */
  function spawnPatrol() {
    const r = run, P = r.P;
    for (let i = 0; i < 3; i++) { const e = FOES.make('drone', V3(P.pos.x + 160 + i * 20, P.pos.y + (i - 1) * 10, P.pos.z + (i - 1) * 24), r.ctx); e.slot = i; e.hp = e.maxhp = 4; e.fire = 2 + i * .8; r.drones.push(e); }
    setTimeout(() => run === r && !r.over && r.seg && r.seg.kind === 'patrol' && SWARM.spawn(V3(P.pos.x + 140, P.pos.y + 6, P.pos.z), 7), 4000);
    setTimeout(() => run === r && !r.over && r.seg && r.seg.kind === 'patrol' && SWARM.spawn(V3(P.pos.x + 140, P.pos.y - 4, P.pos.z + 10), 7), 11000);
    comm('The Glitch', 'My patrol will stop you! Hee hee!');
  }
  function droneTick(e, dt) {
    const r = run, P = r.P, U = e.mesh.userData; e.t = (e.t || 0) + dt;
    e.spawnT = (e.spawnT || 0) + dt; e.mesh.scale.setScalar(Math.min(1, e.spawnT / .6) * 1.6);
    const tgt = V3(P.pos.x + 48 + e.slot * 9, P.pos.y + 4 + Math.sin(e.t * .9 + e.slot * 2) * 9, P.pos.z + Math.sin(e.t * .6 + e.slot * 2.1) * 20 + (e.slot - 1) * 10);
    e.pos.lerp(tgt, 1 - Math.exp(-1.6 * dt)); e.pos.x += P.vel.x * dt * .15;
    e.mesh.lookAt(P.pos); e.mesh.rotateY(Math.PI);
    U.ringA.rotation.z += dt * 3; U.ringB.rotation.y += dt * 4; U.halo.material.opacity = .35 + .15 * Math.sin(e.t * 6);
    if (e.flash > 0) { e.flash = Math.max(0, e.flash - dt * 6); }
    e.fire -= dt;
    if (e.fire < .7 && e.fire > 0) { U.eye.scale.setScalar(1 + (.7 - e.fire) * 2.2); U.eye.material.color.setHex(0xffffff); }
    if (e.fire <= 0) { U.eye.scale.setScalar(1); U.eye.material.color.setHex(0xff3fb0); const m = e.pos.clone(), lead = P.pos.clone().addScaledVector(P.vel, m.distanceTo(P.pos) / 42 * .5);
      BOLTS.fireEnemy(m, lead.sub(m).normalize(), 42, 7, 0xff3fb0, 1.1, 0); SFXR.enemyShot(); e.fire = 2.4 + Math.random() * 1.4; }
  }

  /* ---------- hits ---------- */
  function damage(e, d, p) {
    if (e.dead || run.state !== 'fly') return; e.hp -= d; e.flash = 1; RFX.spark(p, 5, 0xfff0c0, V3(0, 1, 0), 18); SFXR.hit(); hitMark();
    if (e.hp <= 0) kill(e);
  }
  function kill(e) {
    if (e.dead && e.type !== 'rock') return; const r = run;
    if (e.type === 'rock') { if (!e.dead) breakRock(e); return; }
    e.dead = true; r.scene.remove(e.mesh); const i = r.drones.indexOf(e); if (i >= 0) r.drones.splice(i, 1);
    RFX.explode(e.pos, 1.4, 0xff9a40); SFXR.explode(1.4); r.kills++; GEMS.spawn(e.pos, 3, 8); r.shake = Math.max(r.shake, .25);
    if (!r.drones.length && r.seg && r.seg.kind === 'patrol') comm('Bolt', 'Patrol down! Nice flying!');
  }
  function hurt(d) {
    const r = run; if (!r || r.state !== 'fly' || r.hurtCD > 0 || r.qm) return; r.hurtCD = .35; r.P.shield = Math.max(0, r.P.shield - d); r.shake = Math.max(r.shake, .5); SFXR.hurt(); r.lastHit = r.t;
    r.ui.dmg.classList.remove('on'); void r.ui.dmg.offsetWidth; r.ui.dmg.classList.add('on');
    if (r.P.shield <= 0) down();
  }
  function down() {
    const r = run; r.state = 'down'; r.ctx.alive = false; RFX.explode(r.P.pos, 3, 0xff7a30); SFXR.explode(2.5); r.bike.root.visible = false; r.shake = 1.2; BOLTS.clearEnemy(); r.oops++;
    setTimeout(() => { if (run !== r) return; r.freeze = true; const card = h('div', { class: 'panel quest r-end' }, h('h2', {}, '💥 Oops!'), h('p', {}, 'Bolt fixed your bike. Keep going!'),
      h('div', { class: 'r-endbtns' }, h('button', { class: 'btn orange', onclick: () => { ov.remove(); respawn(); } }, '🏍 Fly on'), h('button', { class: 'btn panel', onclick: () => { ov.remove(); goHome(); } }, 'Go home')));
      const ov = h('div', { class: 'overlay' }, card); document.body.append(ov); }, 1300);
  }
  function respawn() {
    const r = run, P = r.P; r.rocks.forEach(o => { if (o.pos.distanceTo(P.pos) < 90) o.dead = true; }); SWARM.popAll(); BOLTS.clearEnemy();
    P.shield = P.maxShield; P.boost = 100; r.state = 'fly'; r.ctx.alive = true; r.freeze = false; r.bike.root.visible = true; r.hurtCD = 2.5; r.last = performance.now();
  }

  /* ---------- question moments: a slow cruise into answer rings ---------- */
  const QV = V3(), GATE_COLS = [0x3d8bff, 0xffd23f, 0x3ddc97, 0xff7ad0];
  function startQ(kind) {
    const r = run, q = pickQ(kind); r.qTotal++;
    r.drones.slice().forEach(e => { e.dead = true; RFX.burst(e.pos, 14, 0xff3fb0, 12, 1, .4); r.scene.remove(e.mesh); }); r.drones.length = 0; SWARM.popAll(); BOLTS.clearEnemy();
    r.rocks.forEach(o => { if (o.pos.x > r.P.pos.x - 10 && o.pos.x < r.P.pos.x + 260) o.dead = true; });
    const opts = shuffle([q.a, ...shuffle(q.o.filter(o => o !== q.a)).slice(0, 2)]);
    r.qm = { q, kind, opts, tries: 0, gates: [], reveal: false, ended: 0, t: 0, hold: clamp(3 + stripTags(q.q).length * .045, 3.5, 8), pick: null };
    r.ui.root.classList.add('q'); r.ui.qp.classList.remove('hidden'); r.ui.qp.innerHTML = ''; r.ui.qp.append(h('b', {}, kind === 'layers' && !r.planet.own ? '🌤 Sky question' : kind === 'planet' ? `🛬 ${r.planet.name} landing code` : '🧭 Pick the right route'), h('p', { html: q.q }), h('small', { class: 'tr-clue' }, ''));
    SFXR.ring(); comm(kind === 'planet' ? 'Nova' : 'Bolt', `${kind === 'planet' ? 'Landing code! ' : ''}Take your time. ${coarse() ? 'Tap' : 'Click'} the right answer!`);
    placeGates();
  }
  function placeGates() {
    const r = run, P = r.P, qm = r.qm; qm.gates.forEach(g => r.scene.remove(g.g)); qm.gates = [];
    const list = qm.reveal ? [qm.q.a] : qm.opts, n = list.length, x = P.pos.x + 62, zc = P.pos.z, yc = clamp(P.pos.y, -LANE_Y + 12, LANE_Y - 12);
    list.forEach((o, i) => { const off = (i - (n - 1) / 2) * 26, ci = qm.opts.indexOf(o);
      const g = new T.Group(), col = qm.reveal ? 0xffd23f : GATE_COLS[ci % 4];
      const ring = new T.Mesh(new T.TorusGeometry(8, .7, 10, 40), new T.MeshBasicMaterial({ color: col })), disc = new T.Mesh(new T.CircleGeometry(7.6, 32), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
      g.add(ring, disc); g.rotation.y = Math.PI / 2; g.position.set(x, yc, zc + off); r.scene.add(g); qm.gates.push({ g, ring, o, ci, pos: g.position }); });
  }
  function passGate(gt) {
    const r = run, qm = r.qm, q = qm.q, ok = gt.o === q.a;
    if (qm.reveal) { endQ(); return; }
    try { QGEN = q.gen || null; mark(q.key, ok, q.label, ok ? null : gt.o); QGEN = null; } catch (e) {}
    if (ok) { const g = qm.tries ? 2 : 5; r.gems += g; popGems(); r.qRight++; r.P.shield = r.P.maxShield; r.P.boost = 100; SFX.ok && SFX.ok(); SND.play('level_up', .5);
      RFX.burst(gt.pos, 60, 0x9ffcff, 26, 1.6, .9); bigToast(`✔ Right! +${g} 💎`); endQ(); return; }
    SFX.no(); qm.tries++; RFX.burst(gt.pos, 20, 0xff6a7a, 14, 1, .5);
    if (qm.tries === 1 && qm.opts.length > 2) { qm.opts = qm.opts.filter(o => o !== gt.o); r.ui.qp.querySelector('.tr-clue').textContent = '💡 Clue: ' + clueFor(q); comm('Bolt', 'Try again! One wrong ring is gone.'); }
    else { qm.reveal = true; r.ui.qp.querySelector('.tr-clue').textContent = `✔ The answer is: ${q.a}. Fly through the gold ring!`; comm('Bolt', 'We will practise that one at the colony!'); }
    qm.pick = null; placeGates();
  }
  function endQ() {
    const r = run, qm = r.qm; if (!qm) return; qm.gates.forEach(g => r.scene.remove(g.g)); r.qm = null; r.ui.root.classList.remove('q'); r.ui.qp.classList.add('hidden'); r.ui.labels.forEach(l => l.style.display = 'none');
  }
  const _ray = new T.Raycaster(), _v2 = new T.Vector2();
  function tapRing(x, y) { const r = run, qm = r && r.qm; if (!qm || qm.pick) return false; _v2.set(x / innerWidth * 2 - 1, -y / innerHeight * 2 + 1); _ray.setFromCamera(_v2, r.cam);
    let best = -1, bd = 1e9; qm.gates.forEach((g, i) => { const d = _ray.ray.distanceToPoint(g.pos); if (d < 11 && d < bd) { bd = d; best = i; } }); if (best >= 0) { pickGate(best); return true; } return false; }
  function pickGate(i) {
    const r = run, qm = r && r.qm; if (!qm || qm.pick || r.freeze || r.state !== 'fly') return; const g = qm.gates[i]; if (!g) return;
    qm.pick = g; qm.hold = 0; SFX.tap(); const el = r.ui.labels[i]; el.classList.add('picked');
  }
  function qTick(dt = 0) {
    const r = run, qm = r.qm, P = r.P; if (!qm) return; qm.t += dt; const minTop = r.ui.qp.getBoundingClientRect().bottom + 70;
    const gx = qm.gates[0].pos.x, left = gx - P.pos.x;
    // autopilot to the picked ring; near the rings, a gentle pull so he always goes through one
    const aim = qm.pick; P.vy = 0;
    if (!qm.pick) P.yaw *= 1 - Math.min(1, dt * 1.2); // face the rings while reading
    if (aim) { const k = 1 - Math.exp(-3.4 * dt); P.pos.y += (aim.pos.y - P.pos.y) * k; P.pos.z += (aim.pos.z - P.pos.z) * k; if (qm.pick) P.yaw *= 1 - k; }
    qm.gates.forEach((g, i) => { g.ring.rotation.z += .02; const v = QV.copy(g.pos).setY(g.pos.y + 10.5).project(r.cam), el = r.ui.labels[i];
      if (v.z < 1) { el.style.cssText = `display:block;left:${clamp((v.x * .5 + .5) * innerWidth, 80, innerWidth - 80)}px;top:${clamp((-v.y * .5 + .5) * innerHeight, minTop, innerHeight - 120)}px`; el.className = 'r-gatel g' + (qm.reveal ? 1 : g.ci % 4) + (qm.pick === g ? ' picked' : ''); el.textContent = (qm.reveal ? '✔ ' : '') + g.o; } else el.style.display = 'none'; });
    for (let i = qm.gates.length; i < r.ui.labels.length; i++) r.ui.labels[i].style.display = 'none';
    // keep the answer labels from covering each other: nudge them apart left/right
    const vis = qm.gates.map((g, i) => r.ui.labels[i]).filter(el => el.style.display === 'block').map(el => ({ el, x: parseFloat(el.style.left), w: el.offsetWidth })).sort((a, b) => a.x - b.x);
    for (let k = 1; k < vis.length; k++) { const A = vis[k - 1], B = vis[k], need = (A.w + B.w) / 2 + 10; if (B.x - A.x < need) { const push = (need - (B.x - A.x)) / 2; A.x -= push; B.x += push; for (let j = k - 2; j >= 0; j--) { const a2 = vis[j], b2 = vis[j + 1], n2 = (a2.w + b2.w) / 2 + 10; if (b2.x - a2.x < n2) a2.x = b2.x - n2; } } }
    vis.forEach(v => v.el.style.left = v.x + 'px');
    if (P.pos.x >= gx) { let best = null, bd = 1e9; for (const g of qm.gates) { const d = Math.hypot(P.pos.y - g.pos.y, P.pos.z - g.pos.z); if (d < bd) { bd = d; best = g; } }
      if (bd < 12) passGate(best); else { bigToast('Fly through a ring!'); placeGates(); } }
  }

  /* ---------- pause / leave / arrive ---------- */
  function pause(force) {
    const r = run; if (!r || r.over) return; if (r.pauseEl) { if (force !== true) resume(); return; } if (r.freeze) return;
    r.freeze = true; const card = h('div', { class: 'panel quest r-end' }, h('h2', {}, 'Paused'), h('div', { class: 'r-endbtns' }, h('button', { class: 'btn orange', onclick: resume }, '▶ Keep flying'), h('button', { class: 'btn panel', onclick: () => { r.pauseEl.remove(); r.pauseEl = null; goHome(); } }, 'Go home')));
    r.pauseEl = h('div', { class: 'overlay' }, card); document.body.append(r.pauseEl);
  }
  function resume() { const r = run; if (!r || !r.pauseEl) return; r.pauseEl.remove(); r.pauseEl = null; r.freeze = false; r.last = performance.now(); }
  function teardown() {
    const r = run; if (!r) return; r.over = true; cancelAnimationFrame(r.raf); unbind(); SFXR.engineStop(); r.ui.root.remove(); r.pauseEl && r.pauseEl.remove();
    try { RFX.dispose(); BOLTS.dispose(); SWARM.dispose(); GEMS.dispose(); r.drones.forEach(e => r.scene.remove(e.mesh)); r.scene.background = null; RU.dispose(r.scene); } catch (e) {}
    const g = r.gl, s = r.saved; g.shadowMap.enabled = s.sh; g.toneMapping = s.tm; g.toneMappingExposure = s.exp; g.outputEncoding = s.enc; g.setPixelRatio(s.pr); g.setSize(innerWidth, innerHeight, false); g.setRenderTarget(null); g.setClearColor(0x000000, 0);
    window.__trip = null; run = null;
  }
  function backToHub() { document.body.classList.remove('away'); STORY_BUSY = false; hudShow(true); HUB.pause(false); updateHUD(); try { HOME.refreshGoal(); } catch (e) {} }
  function goHome() { const g = run ? run.gems : 0; teardown(); if (g) addGems(g); backToHub(); if (g) setTimeout(() => flash(`+${g} 💎 brought home`), 400); }
  function arrive() {
    const r = run; if (r.over) return; r.over = true; SFXR.engineStop();
    const fade = h('div', { class: 'tr-fade' }); document.body.append(fade); SND.play('dash', .5, .7);
    const info = { gems: r.gems, right: r.qRight, total: r.qTotal, kills: r.kills, id: r.planet.id };
    setTimeout(() => { teardown(); addGems(info.gems); S.home.trips = (S.home.trips || 0) + 1; save(); COLONY.enter(info.id, info); setTimeout(() => fade.remove(), 900); fade.classList.add('out'); }, 900);
  }

  /* ---------- the loop ---------- */
  function frame(now) {
    const r = run; if (!r || r.over) return; r.raf = requestAnimationFrame(frame);
    let dt = Math.min(.05, (now - r.last) / 1000); r.last = now;
    r.fq.push(dt); if (r.fq.length >= 50) { const m = r.fq.reduce((a, b) => a + b, 0) / r.fq.length; r.fq.length = 0; const mx = Math.min(devicePixelRatio || 1, [1, 1.25, 1.5][QUAL.level]);
      if (m > .028 && r.q > .6) { r.q = Math.max(.6, r.q - .15); resize(); } else if (m < .0185 && r.q < mx) { r.q = Math.min(mx, r.q + .1); resize(); } }
    tick(dt); render();
  }
  function render() { const r = run; if (!r) return; r.gl.render(r.scene, r.cam); }
  const tA = V3(), tB = V3(), D = new T.Object3D();
  function tick(dt) {
    const r = run; if (!r || r.over) return; const P = r.P, W = r.W;
    if (r.freeze) return;
    r.t += dt; r.ctx.t = r.t; r.hurtCD = Math.max(0, r.hurtCD - dt);
    const p = clamp(r.maxX / L, 0, 1), flying = r.state === 'fly';
    // segments + question points
    r.seg = PLAN.find(s => s.kind && p >= s.at && p < s.to) || null;
    for (const s of PLAN) if (s.q && p >= s.at && !r.done.has(s.at) && !r.qm) { r.done.add(s.at); startQ(s.q); }
    for (const s of PLAN) if (s.kind === 'patrol' && p >= s.at && !r.done.has('patrol')) { r.done.add('patrol'); spawnPatrol(); }
    if (r.seg && r.ui.seg.dataset.k !== r.seg.kind) { r.ui.seg.dataset.k = r.seg.kind; r.ui.seg.textContent = SEG_NAME[r.seg.kind]; if (r.seg.kind === 'rocks') comm('Bolt', 'Rocks ahead! Shoot the glowing blue ones for 💎.'); if (r.seg.kind === 'comets') comm('Nova', 'Comets coming at us! Dodge or shoot them!'); if (r.seg.kind === 'approach') comm('Nova', `${r.planet.name} is right there. Bring her in!`); }
    if (p >= 1 && !r.qm) { arrive(); return; }
    // ----- flight
    const inp = flying && !r.qm ? readInput(r) : { sx: 0, sy: 0, fire: false, boost: false };
    const wantBoost = inp.boost && !r.qm && P.boost > 4 && (P.boosting || P.boost > 14); if (wantBoost && !P.boosting) SFXR.boost(); P.boosting = wantBoost;
    P.boost = clamp(P.boost + (P.boosting ? -r.pk.boostDrain : 16) * dt, 0, 100);
    const cruise = r.qm ? (r.qm.pick ? 34 : 0) : r.seg && r.seg.kind === 'patrol' ? 30 : r.seg && r.seg.kind === 'liftoff' ? 36 : 40;
    P.speed = lerp(P.speed, r.state === 'down' ? 0 : P.boosting ? 72 : cruise, 1 - Math.exp(-(P.boosting ? 3 : r.qm ? 2.6 : 1.6) * dt));
    P.steer = lerp(P.steer, inp.sx, 1 - Math.exp(-8 * dt)); P.yaw += P.steer * 1.5 * dt;
    // the lane keeps him pointed at the planet: free to steer, gently pulled back past ~50 degrees
    let dy = Math.atan2(Math.sin(P.yaw), Math.cos(P.yaw)); if (Math.abs(dy) > .85) P.yaw -= Math.sign(dy) * (Math.abs(dy) - .85) * Math.min(1, dt * 4);
    if (Math.abs(P.pos.z) > LANE_Z) { P.yaw -= Math.sign(P.pos.z) * dt * .9; if (r.t - (r.warnT || -9) > 6) { r.warnT = r.t; comm('Nova', 'Stay in the travel lane!'); } }
    P.vy = lerp(P.vy, inp.sy * 24 - (Math.abs(P.pos.y) > LANE_Y ? Math.sign(P.pos.y) * 20 : 0), 1 - Math.exp(-4.5 * dt));
    const f = r.f.set(Math.cos(P.yaw), 0, Math.sin(P.yaw));
    P.vel.set(f.x * P.speed, P.vy, f.z * P.speed); P.pos.addScaledVector(P.vel, dt); P.pos.y = clamp(P.pos.y, -LANE_Y - 15, LANE_Y + 15); P.pos.z = clamp(P.pos.z, -LANE_Z - 20, LANE_Z + 20);
    r.maxX = Math.max(r.maxX, P.pos.x);
    P.pitch = lerp(P.pitch, Math.atan2(P.vy, Math.max(12, P.speed)) * .9, 1 - Math.exp(-6 * dt));
    const b = r.bike; r.roll = lerp(r.roll, -P.steer * .62, 1 - Math.exp(-6 * dt));
    b.root.position.copy(P.pos); b.root.rotation.set(P.pitch, -P.yaw - Math.PI / 2, r.roll, 'YXZ');
    b.update(dt, { speed01: P.speed / 72, boost: P.boosting ? 1 : 0, bank: P.steer, steer: P.steer, pitch: P.pitch }, r.t);
    // ----- aim + fire (no shooting during a question)
    const aimDir = tB.set(Math.cos(P.yaw) * Math.cos(P.pitch * .6), Math.sin(P.pitch * .6), Math.sin(P.yaw) * Math.cos(P.pitch * .6)).normalize();
    r.targets.length = 0; for (const e of r.drones) r.targets.push(e); for (const o of r.rocks) if (!o.dead) r.targets.push(o);
    let lock = null, best = .955; for (const e of r.targets) { const d = tA.copy(e.pos).sub(P.pos), dl = d.length(); if (dl > 230 || dl < 6) continue; let c = d.dot(aimDir) / dl; if (e.type === 'rock' && !e.gem) c -= .01; if (c > best) { best = c; lock = e; } }
    const mite = SWARM.nearest(P.pos, aimDir, Math.max(best - .01, .955), 150); if (mite) lock = mite;
    r.lock = r.qm ? null : lock; r.fireT -= dt;
    if (flying && !r.qm && inp.fire && r.fireT <= 0) {
      r.fireT = r.pk.fire; r.gun ^= 1; const m = V3(); b.muzzleWorld(r.gun, m); let aim = P.pos.clone().addScaledVector(aimDir, 120);
      if (lock) aim = lock.pos.clone().addScaledVector(lock.vel || V3(), lock.pos.distanceTo(m) / 180 * .85);
      BOLTS.firePlayer(m, aim.sub(m).normalize(), 180, 1, lock); b.fire(r.gun); SFXR.shot();
    }
    if (r.wing) { const w = r.wing, tp = tA.copy(P.pos).addScaledVector(f, -3); tp.x += -f.z * 4.5; tp.z += f.x * 4.5; tp.y += 3; w.g.position.lerp(tp, 1 - Math.exp(-5 * dt)); w.ring.rotation.z += dt * 4; w.t -= dt;
      if (w.t <= 0 && flying && !r.qm) { const tg = SWARM.nearest(w.g.position, f, .3, 90) || r.targets.find(e => e.pos.distanceTo(w.g.position) < 80 && e.pos.x > P.pos.x); if (tg) { BOLTS.firePlayer(w.g.position.clone(), tg.pos.clone().sub(w.g.position).normalize(), 170, 1, tg); w.t = .45; } else w.t = .2; } }
    // ----- the world
    if (!r.qm && r.seg) spawnRocks(dt, r.seg);
    for (const o of r.rocks) { if (o.dead) continue; o.pos.addScaledVector(o.vel, dt); o.rot.x += o.spin.x * dt; o.rot.y += o.spin.y * dt; o.flash = Math.max(0, o.flash - dt * 5);
      if (flying && !r.qm && o.pos.distanceTo(P.pos) < o.r + 1.8) { hurt(5 + o.s * 1.6); if (o.s < 3.5 || o.gem) breakRock(o); else { const away = tA.copy(P.pos).sub(o.pos).normalize(); P.pos.addScaledVector(away, 2.5); o.vel.addScaledVector(away, -6); } } }
    r.rocks = r.rocks.filter(o => !o.dead && o.pos.x > P.pos.x - 60);
    for (const e of r.drones.slice()) droneTick(e, dt);
    SWARM.update(dt, r.ctx); for (const m of SWARM.list) m.p.x += P.vel.x * dt * .85;
    BOLTS.update(dt, r.ctx); GEMS.update(dt, r.ctx, r.pk.magnet); for (const g of GEMS.list) if (!g.mag) g.p.x += P.vel.x * dt * .2;
    qTick(dt);
    if (flying && r.t - r.lastHit > 4 && P.shield < P.maxShield) P.shield = Math.min(P.maxShield, P.shield + 6 * dt);
    // draw the rocks
    let nr = 0, ng = 0; for (const o of r.rocks) { D.position.copy(o.pos); D.rotation.copy(o.rot); D.scale.setScalar(o.s * (1 + o.flash * .12)); D.updateMatrix(); if (o.gem) W.gems.setMatrixAt(ng++, D.matrix); else W.rocks.setMatrixAt(nr++, D.matrix); }
    W.rocks.count = nr; W.gems.count = ng; W.rocks.instanceMatrix.needsUpdate = W.gems.instanceMatrix.needsUpdate = true;
    // the sky he climbs out of, layer by layer
    const sk = clamp(p / .13, 0, 1), li = Math.min(4, Math.floor(sk * 5)); W.sky.position.copy(r.cam.position); W.skyM.opacity = 1 - Math.pow(sk, 1.6); W.skyM.color.set(LAYERS[li].c); W.sky.visible = W.skyM.opacity > .01;
    if (sk < 1) { r.ui.layer.classList.remove('hidden'); const Ly = LAYERS[li], thing = Object.values(SKY_THINGS).find(x => x.layer === Ly.id); r.ui.layer.innerHTML = `<b>${Ly.name}</b><span>${thing ? thing.label : ''}</span>`;
      if (li === 2 && Math.random() < dt * 8) { const s0 = P.pos.clone().add(V3(40 + Math.random() * 120, 30 + Math.random() * 30, (Math.random() - .5) * 120)); for (let k = 0; k < 6; k++) RFX.emit(s0.x - k * 1.5, s0.y + k * 1.2, s0.z, -30, -26, 0, k ? 0xffa040 : 0xffffff, 2 - k * .2, .6, 0, 0, 1); } }
    else r.ui.layer.classList.add('hidden');
    W.dest.rotation.y += dt * .01; W.home.rotation.y += dt * .005;
    // speed dust
    if (Math.random() < dt * (P.boosting ? 90 : 30)) { const o = V3((Math.random() - .5) * 30, (Math.random() - .5) * 18, (Math.random() - .5) * 30).addScaledVector(f, 34 + Math.random() * 30); RFX.emit(P.pos.x + o.x, P.pos.y + o.y, P.pos.z + o.z, -f.x * P.speed * .9, 0, -f.z * P.speed * .9, P.boosting ? 0xbfe6ff : 0xffffff, .6, .5, 0, 0, P.boosting ? .8 : .35); }
    RFX.update(dt, r.cam, innerHeight); SFXR.engine(P.speed / 72, P.boosting ? 1 : 0);
    // ----- camera
    const back = 9.5 + (P.boosting ? 2.6 : 0) + P.speed * .02, tp = tA.copy(P.pos).addScaledVector(f, -back); tp.y += 3.2 - P.pitch * 4;
    if (!r.camInit) { r.cam.position.copy(tp); r.camInit = true; } else r.cam.position.lerp(tp, 1 - Math.exp(-7 * dt));
    r.shake = Math.max(0, r.shake - dt * 1.6); const s2 = r.shake * r.shake; r.cam.position.x += (Math.random() - .5) * s2; r.cam.position.y += (Math.random() - .5) * s2;
    r.cam.lookAt(tB.copy(P.pos).addScaledVector(f, 16).add(V3(0, P.pitch * 8 + .8, 0))); r.cam.rotation.z += -P.steer * .05;
    r.cam.fov = lerp(r.cam.fov, 66 + (P.boosting ? 12 : 0), 1 - Math.exp(-5 * dt)); r.cam.updateProjectionMatrix();
    hud(dt, aimDir, p);
  }
  function hud(dt, aimDir, p) {
    const r = run, P = r.P, ui = r.ui;
    ui.sh.f.style.width = (P.shield / P.maxShield * 100) + '%'; ui.sh.el.classList.toggle('low', P.shield < P.maxShield * .3); ui.bo.f.style.width = P.boost + '%'; ui.bo.el.classList.toggle('on', P.boosting);
    ui.fill.style.width = (p * 100) + '%'; ui.me.style.left = (p * 100) + '%';
    if (ui.commT > 0) { ui.commT -= dt; if (ui.commT <= 0) ui.comm.classList.add('hidden'); }
    const ap = tA.copy(P.pos).addScaledVector(aimDir, 60).project(r.cam); ui.cross.style.left = ((ap.x + 1) / 2 * innerWidth) + 'px'; ui.cross.style.top = ((1 - ap.y) / 2 * innerHeight) + 'px'; ui.cross.style.display = r.qm ? 'none' : '';
    const le = r.lock && !r.lock.dead ? r.lock : null;
    if (le) { const v = tA.copy(le.pos).project(r.cam); if (v.z < 1) ui.lock.style.cssText = `display:block;left:${(v.x * .5 + .5) * innerWidth}px;top:${(-v.y * .5 + .5) * innerHeight}px;--s:${clamp((le.r || 1.5) * 900 / le.pos.distanceTo(r.cam.position), 34, 150)}px`; else ui.lock.style.display = 'none'; } else ui.lock.style.display = 'none';
  }
  return { start, get run() { return run; } };
})();
