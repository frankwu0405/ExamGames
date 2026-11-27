
/* =========================================================
   PLANET KRIX · hoverbike missions. Smash Glitch Nests, beat the swarms,
   bring 💎 crystals home to build Rocket Base.
   ========================================================= */
function ensureRide() {
  const R = S.ride = Object.assign({ done: {}, best: {}, kills: 0, paint: 'red', laser: 'cyan', ownP: ['red', 'blue'], ownL: ['cyan', 'green'], islands: {}, seenIntro: 0, flights: 0, gemsTotal: 0 }, S.ride || {});
  const MAP = { dawn: 'dunes', crystal: 'canyon', storm: 'core' }; for (const k in MAP) if (R.done[k]) { R.done[MAP[k]] = true; delete R.done[k]; }
  return R;
}

/* ---------- sound: synth engine + lasers, sampled hits ---------- */
const SFXR = (() => {
  let eng = null;
  const ok = () => S.settings.sfx && audioInit();
  const noise = (dur, f0, f1, vol, type = 'lowpass', q = 1) => { try { if (!ok()) return; const len = AC.sampleRate * dur, b = AC.createBuffer(1, len, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, AC.currentTime); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), AC.currentTime + dur); g.gain.value = vol; s.buffer = b; s.connect(f); f.connect(g); g.connect(MASTER); s.start(); } catch (e) {} };
  const sweep = (type, f0, f1, dur, vol) => { try { if (!ok()) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + dur + .05); } catch (e) {} };
  let gemRun = 0, gemT = 0;
  return {
    shot() { sweep('sawtooth', 1500 + Math.random() * 300, 220, .14, .04); sweep('square', 900, 120, .1, .025); },
    hit() { sweep('square', 520 + Math.random() * 120, 180, .05, .035); },
    pop() { SND.play('kill', .28, .9 + Math.random() * .5) || sweep('square', 900, 200, .08, .05); },
    enemyShot() { sweep('sawtooth', 420, 120, .2, .03); },
    bossPulse() { SND.play('boss', .45) || sweep('sawtooth', 120, 40, .7, .12); },
    explode(s = 1) { if (s > 1.4) SND.play('big_kill', .55); else SND.play('impact', .5, .8 + Math.random() * .3); noise(.4 + .3 * Math.min(2, s), 700, 60, .35 * Math.min(1.5, .5 + s * .4)); },
    hurt() { SND.play('hurt', .45) || noise(.35, 500, 80, .4); },
    ring() { SND.play('confirm', .5) || [660, 880, 1320].forEach((f, i) => tone(f, .16, 'triangle', .1, i * .06)); },
    gem() { const now = performance.now(); gemRun = now - gemT < 600 ? Math.min(gemRun + 1, 12) : 0; gemT = now; SND.play('gem', .32, 1 + gemRun * .06) || tone(1200 + gemRun * 60, .08, 'triangle', .06); },
    pickup() { SND.play('level_up', .5) || [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'triangle', .1, i * .07)); },
    boost() { SND.play('dash', .4) || noise(.7, 400, 2200, .22, 'bandpass', 2); },
    engineStart() { try { if (!ok() || eng) return; SND.prep(); const o = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(), len = AC.sampleRate * 2, b = AC.createBuffer(1, len, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const ns = AC.createBufferSource(), nf = AC.createBiquadFilter(), ng = AC.createGain(); ns.buffer = b; ns.loop = true; nf.type = 'bandpass'; nf.frequency.value = 700; nf.Q.value = .6; ng.gain.value = 0; ns.connect(nf); nf.connect(ng); ng.connect(MASTER);
      o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 380; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(MASTER); o.start(); o2.start(); ns.start(); eng = { o, o2, f, g, ns, ng, nf }; } catch (e) { eng = null; } },
    engine(sp, bo) { if (!eng) return; try { const t = AC.currentTime; eng.o.frequency.setTargetAtTime(52 + sp * 55 + bo * 40, t, .1); eng.o2.frequency.setTargetAtTime(26 + sp * 28 + bo * 20, t, .1); eng.f.frequency.setTargetAtTime(300 + sp * 500 + bo * 500, t, .1); eng.g.gain.setTargetAtTime(.045 + sp * .03 + bo * .03, t, .1); eng.ng.gain.setTargetAtTime(.02 + sp * .06 + bo * .1, t, .1); eng.nf.frequency.setTargetAtTime(600 + sp * 900 + bo * 1400, t, .1); } catch (e) {} },
    engineStop() { if (!eng) return; try { const e = eng; eng = null; e.g.gain.setTargetAtTime(0, AC.currentTime, .1); e.ng.gain.setTargetAtTime(0, AC.currentTime, .1); setTimeout(() => { try { e.o.stop(); e.o2.stop(); e.ns.stop(); } catch (x) {} }, 500); } catch (e) {} }
  };
})();

const RIDE = (() => {
  const T = THREE, { clamp, lerp } = RU;
  const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const SHARDS = { mite: .3, drone: 3, chaser: 1, turret: 3, carrier: 6, plate: 3, nest: 8, gunship: 25, gunship2: 30, core: 40, spire: 7 };
  let run = null, menu = null;
  const paintOf = id => PAINTS.find(p => p.id === id) || PAINTS[0], laserOf = id => LASERS.find(p => p.id === id) || LASERS[0];
  const hex = c => '#' + c.toString(16).padStart(6, '0');
  const coarse = () => { try { return window.matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window; } catch (e) { return false; } };
  const perks = () => { try { return BASE.perks(); } catch (e) { return { shield: 100, fire: .105, boostDrain: 30, magnet: 10, drone: false, list: [] }; } };

  /* ============ the menu: Planet Krix map + garage ============ */
  function previewScene(wrap) {
    let r; try { r = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.setSize(420, 260, false); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.domElement.style.cssText = 'width:100%;height:100%;display:block'; wrap.append(r.domElement);
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 420 / 260, .1, 50);
    const env = new T.Scene(), dome = new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float y=normalize(p).y;vec3 c=mix(vec3(.9,.45,.5),vec3(.12,.1,.4),smoothstep(-.1,.7,y));c=mix(vec3(.05,.04,.08),c,smoothstep(-.5,0.,y));gl_FragColor=vec4(c*1.1,1.);}' })); env.add(dome);
    [[8, 9, 6, 6, 1], [-9, 6, 2, 4, 3], [0, 12, -8, 9, 1]].forEach(([x, y, z, s, k]) => { const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ color: new T.Color(k > 2 ? 0xff7ad8 : 0xfff0dd).multiplyScalar(3), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); });
    const pm = new T.PMREMGenerator(r); const rt = pm.fromScene(env, .02); sc.environment = rt.texture;
    const key = new T.DirectionalLight(0xfff0dd, 1.8); key.position.set(3, 5, 4); sc.add(key); const rim = new T.DirectionalLight(0xff6ad8, 1.2); rim.position.set(-4, 2, -4); sc.add(rim);
    const floor = new T.Mesh(new T.CircleGeometry(2.4, 48), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .35 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.55; sc.add(floor);
    const R = ensureRide(), bike = BIKE.build({ paint: paintOf(R.paint).c, laser: laserOf(R.laser).c, name: S.name }); sc.add(bike.root);
    cam.position.set(0, 1.3, 4.9); cam.lookAt(0, .1, 0);
    let raf = 0, t0 = performance.now(), alive = true;
    const loop = now => { if (!alive) return; raf = requestAnimationFrame(loop); const t = (now - t0) / 1000; bike.root.rotation.y = t * .5 + .6; bike.root.position.y = Math.sin(t * 1.6) * .05; bike.update(.016, { speed01: .35, steer: 0 }, t); r.render(sc, cam); };
    raf = requestAnimationFrame(loop);
    return { bike, dispose() { alive = false; cancelAnimationFrame(raf); try { RU.dispose(sc); rt.dispose(); pm.dispose(); r.dispose(); r.forceContextLoss && r.forceContextLoss(); r.domElement.remove(); } catch (e) {} } };
  }
  function krixArt(cv) {
    const x = cv.getContext('2d'), W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, R = Math.min(W, H) * .46;
    const g = x.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R); g.addColorStop(0, '#d07ab8'); g.addColorStop(.55, '#7a3a9a'); g.addColorStop(1, '#2a1250');
    x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fillStyle = g; x.fill(); x.clip();
    let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(${40 + rnd() * 60},${10 + rnd() * 30},${70 + rnd() * 60},.45)`; x.beginPath(); x.ellipse(cx + (rnd() - .5) * R * 2, cy + (rnd() - .5) * R * 2, 10 + rnd() * 50, 6 + rnd() * 26, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 9; i++) { const px = cx + (rnd() - .5) * R * 1.6, py = cy + (rnd() - .5) * R * 1.6, rr = 6 + rnd() * 16; x.fillStyle = 'rgba(30,10,50,.5)'; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,200,255,.25)'; x.lineWidth = 2; x.stroke(); }
    x.lineWidth = 3; for (let i = 0; i < 14; i++) { x.strokeStyle = i % 4 ? 'rgba(255,63,176,.8)' : 'rgba(79,240,255,.8)'; x.shadowColor = x.strokeStyle; x.shadowBlur = 8; x.beginPath(); let px = cx + (rnd() - .5) * R * 1.8, py = cy + (rnd() - .5) * R * 1.8; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (rnd() - .5) * 70; py += (rnd() - .5) * 40; x.lineTo(px, py); } x.stroke(); }
    x.shadowBlur = 0; const sh = x.createRadialGradient(cx + R * .5, cy + R * .5, R * .2, cx, cy, R * 1.05); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,20,.65)'); x.fillStyle = sh; x.fillRect(0, 0, W, H); x.restore();
    x.strokeStyle = 'rgba(255,120,220,.5)'; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, R + 4, 0, 7); x.stroke();
  }
  const PIN = [[.3, .62], [.55, .36], [.74, .66]];
  const unlocked = i => i === 0 || !!ensureRide().done[SORTIES[i - 1].id];
  function open() {
    if (STORY_BUSY || CUR) return; audioInit(); SFX.tap(); const R = ensureRide(); if (menu) menu.close();
    const el = h('div', { class: 'ride-menu' }), prev = h('div', { class: 'rm-prev' });
    let pv = null, sel = Math.max(0, SORTIES.findIndex((s, i) => unlocked(i) && !R.done[s.id])); if (sel < 0) sel = 0;
    const close = () => { if (pv) pv.dispose(); el.remove(); menu = null; hudShow(true); HUB.pause(false); };
    const gemsEl = h('span', {}, S.gems || 0);
    /* garage: colour dots, tap twice to buy */
    const garage = h('div', { class: 'rm-garage' }); let armed = null;
    const dot = (kind, item) => {
      const own = (kind === 'p' ? R.ownP : R.ownL).includes(item.id), on = (kind === 'p' ? R.paint : R.laser) === item.id, key = kind + item.id;
      return h('button', { class: 'dot' + (on ? ' on' : '') + (own ? '' : ' lock') + (armed === key ? ' armed' : ''), 'aria-label': item.name, style: { '--c': hex(item.c) }, onclick: () => {
        if (!own) { if ((S.gems || 0) < item.cost) { SFX.no(); flash(`Need ${item.cost - (S.gems || 0)} more 💎`); return; } if (armed !== key) { armed = key; SFX.tap(); draw(); return; } addGems(-item.cost); (kind === 'p' ? R.ownP : R.ownL).push(item.id); SND.play('coin', .5) || SFX.coin(); }
        armed = null; if (kind === 'p') R.paint = item.id; else R.laser = item.id; save(); if (pv) { pv.bike.setPaint(paintOf(R.paint).c); pv.bike.setLaser(laserOf(R.laser).c); } gemsEl.textContent = S.gems || 0; draw(); SFX.tap(); } },
        own ? null : h('small', {}, armed === key ? '✓' : '💎' + item.cost));
    };
    const pk = perks();
    function draw() { garage.innerHTML = ''; garage.append(h('div', { class: 'dots' }, h('span', { class: 'dl' }, '🎨'), PAINTS.map(p => dot('p', p))), h('div', { class: 'dots' }, h('span', { class: 'dl' }, '🔫'), LASERS.map(p => dot('l', p))),
      h('div', { class: 'rm-perks' }, pk.list.map(p => h('span', { class: 'pk' + (p.on ? ' on' : ''), title: p.on ? p.name : 'Build a ' + p.name + ' at your base', onclick: () => { if (!p.on) flash('Build a ' + p.name + ' 🏗'); } }, p.ic)))); }
    draw();
    /* the planet map */
    const art = h('canvas', { class: 'krix-art', width: 640, height: 520 }); krixArt(art);
    const map = h('div', { class: 'rm-map' }, art);
    const path = h('div', { class: 'rm-path', html: `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${PIN.map(([x, y]) => x * 100 + ',' + y * 100).join(' ')}" fill="none" stroke="#fff" stroke-width=".8" stroke-dasharray="2 2" opacity=".7"/></svg>` }); map.append(path);
    const goBox = h('div', { class: 'rm-go' });
    const pins = SORTIES.map((c, i) => { const b = h('button', { class: 'pin', style: { left: PIN[i][0] * 100 + '%', top: PIN[i][1] * 100 + '%' }, onclick: () => { if (!unlocked(i)) { SFX.no(); flash('Free the one before first! 🔒'); return; } sel = i; SFX.tap(); paint(); } }, h('span', { class: 'pi' }, c.ic), h('b', {}, c.name), h('i', { class: 'pstars' }, '★'.repeat((R.stars || {})[c.id] || 0) + '☆'.repeat(3 - ((R.stars || {})[c.id] || 0)))); map.append(b); return b; });
    function paint() {
      pins.forEach((b, i) => { b.className = 'pin' + (unlocked(i) ? '' : ' lock') + (R.done[SORTIES[i].id] ? ' done' : '') + (i === sel ? ' sel' : ''); });
      const c = SORTIES[sel], done = R.done[c.id];
      goBox.innerHTML = ''; goBox.append(h('div', { class: 'rg-info' }, h('b', {}, c.ic + ' ' + c.name), h('span', { class: 'rg-icons' }, h('i', {}, '✅ ' + c.jobs.length + ' jobs'), h('i', {}, '👾 Boss'), h('i', { class: 'g' }, '💎 +' + (done ? 5 : c.prize) + ' bonus'))),
        h('button', { class: 'btn orange rg-btn', onclick: () => { close(); start(c.id); } }, 'GO! 🏍'));
    }
    paint();
    el.append(h('div', { class: 'rm-head' }, h('h2', {}, '🪐 Planet Krix'), h('div', { class: 'chip gem' }, '💎 ', gemsEl), h('button', { class: 'rm-x', 'aria-label': 'Back to base', onclick: () => { SFX.tap(); close(); } }, '✕')),
      h('div', { class: 'rm-body' }, h('div', { class: 'rm-left' }, map, goBox), h('div', { class: 'rm-side' }, prev, garage)),
      h('div', { class: 'rm-keys' }, coarse() ? [h('span', {}, '👈 drag = fly'), h('span', {}, '🔴 FIRE'), h('span', {}, '⚡ boost')] : [h('span', {}, h('kbd', {}, 'W'), h('kbd', {}, 'A'), h('kbd', {}, 'S'), h('kbd', {}, 'D'), ' fly'), h('span', {}, h('kbd', {}, 'Space'), ' or 🖱 shoot'), h('span', {}, h('kbd', {}, 'Shift'), ' boost')]));
    document.body.append(el); hudShow(false); HUB.pause(true);
    pv = previewScene(prev); menu = { close };
    if ((R.seenIntro || 0) < 2) { R.seenIntro = 2; save(); intro(); }
  }
  async function intro() {
    STORY_BUSY = true; skipping = false;
    try {
      await talk('story', 'Far away is Planet Krix. It is full of power crystals. 💎', { canSkip: true });
      await talk('glitch', 'Hee hee! Krix is MINE now! My swarms guard every crystal!', { canSkip: true });
      await talk('nova', 'Rocket Base needs those crystals to grow.', { canSkip: true });
      await talk('bolt', 'Ride the hoverbike! Smash the pink nests. Bring the 💎 home!', { canSkip: true });
    } finally { talkEnd(); STORY_BUSY = false; }
  }

  /* ============ the flight ============ */
  const FINAL = {
    uniforms: { tDiffuse: { value: null }, uExp: { value: 1 }, uDmg: { value: 0 }, uGl: { value: 0 }, uT: { value: 0 }, uBoost: { value: 0 }, uFlash: { value: 0 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D tDiffuse;uniform float uExp,uDmg,uGl,uT,uBoost,uFlash;varying vec2 vUv;
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 uv=vUv,c=uv-.5;float r=dot(c,c);float ab=(.001+uBoost*.004+uDmg*.007)*r*4.;vec2 g=vec2(0.);
      if(uGl>0.){float band=step(.965,fract(sin(floor(uv.y*38.+floor(uT*18.))*91.7)*437.5));g.x=band*uGl*.025;}
      vec3 col=vec3(texture2D(tDiffuse,uv+c*ab+g).r,texture2D(tDiffuse,uv+g).g,texture2D(tDiffuse,uv-c*ab+g).b);
      col*=uExp/.6;col+=vec3(.9,.95,1.)*uFlash*.25;col=aces(col);
      col*=1.-smoothstep(.2,.95,r*1.7)*(.42+uDmg*.3);col+=vec3(.95,.1,.12)*uDmg*smoothstep(.08,.5,r)*.4;
      col=pow(col,vec3(1./2.2));col+=(fract(sin(dot(uv*(900.+uT),vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(col,1.);}`
  };

  function start(id) {
    const cfg = SORTIES.find(s => s.id === id), R = ensureRide(); R.flights++; save();
    STORY_BUSY = true; hudShow(false); HUB.pause(true); audioInit(); SND.prep();
    const gl = HUB.gl(); if (!gl) { STORY_BUSY = false; hudShow(true); HUB.pause(false); flash('3D not available'); return; }
    const saved = { pr: gl.getPixelRatio(), tm: gl.toneMapping, enc: gl.outputEncoding, sh: gl.shadowMap.enabled, st: gl.shadowMap.type };
    gl.shadowMap.enabled = QUAL.level >= 1; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.NoToneMapping; gl.outputEncoding = T.LinearEncoding;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(68, innerWidth / innerHeight, .5, 1600);
    const world = RWORLD.build(cfg, scene, gl), H = world.H, A = H.A, pk = perks();
    const bike = BIKE.build({ paint: paintOf(R.paint).c, laser: laserOf(R.laser).c, name: S.name }); bike.root.traverse(o => { if (o.isMesh) o.castShadow = false; }); bike.root.scale.setScalar(1.35); scene.add(bike.root);
    RFX.init(scene); BOLTS.init(scene, laserOf(R.laser).c); SWARM.init(scene); GEMS.init(scene);
    const comp = new PFX.EffectComposer(gl); comp.addPass(new PFX.RenderPass(scene, cam));
    const bloom = new PFX.UnrealBloomPass(new T.Vector2(innerWidth, innerHeight), cfg.bloom * .7, .55, 1.0); bloom.enabled = QUAL.level >= 2; comp.addPass(bloom);
    const fin = new PFX.ShaderPass(FINAL); fin.uniforms.uExp.value = cfg.exposure * .74; comp.addPass(fin);
    const sx = -A * .72, P = { pos: V3(sx, 0, H.cy(sx)), vel: V3(), yaw: 0, vy: 0, pitch: 0, speed: 38, shield: pk.shield, maxShield: pk.shield, boost: 100, boosting: false, steer: 0 };
    P.pos.y = H.h(P.pos.x, P.pos.z) + 46; P.vy = -18;
    const ui = buildUI();
    run = { cfg, id, idx: SORTIES.indexOf(cfg), scene, cam, world, H, A, bike, P, gl, comp, bloom, fin, saved, ui, pk, enemies: [], pickups: [], rings: 0, kills: 0, mites: 0, gems: 0,  cores: { ok: 0, total: 0 },
      phase: 'jobs', state: 'fly', t: 0, shake: 0, dmg: 0, hurtCD: 1.5, fireT: 0, gun: 0, freeze: false, paused: false, slow: 1, boss: null, hintPlate: 0, reinfT: 20, lastHit: -9, intro: 2.2,
      keys: {}, mouse: { x: 0, y: 0, moved: 0 }, stick: { x: 0, y: 0, id: null, ox: 0, oy: 0 }, fire: false, boostBtn: false, q: Math.min(devicePixelRatio || 1, [1, 1.25, 1.5][QUAL.level]), fq: [], camInit: false, over: false, roll: 0, f: V3(1, 0, 0), wing: null };
    run.ctx = { scene, H, player: P, enemies: run.enemies, t: 0, pfwd: run.f, alive: true, swarmCap: 34 + run.idx * 10,
      spawn: (type, pos) => spawn(type, pos), say: (who, line) => comm(who, line), hurt: (d, p) => hurt(d, p), kill: (e, ram) => kill(e, ram), damage: (e, d, p) => damage(e, d, p),
      miteKilled: p => { run.mites++; run.kills++; if (Math.random() < SHARDS.mite) GEMS.spawn(p, 1, 8); SFXR.pop(); hitMark(); }, gem: p => { run.gems++; SFXR.gem(); popGems(); RFX.burst(p, 5, 0x9ffcff, 8, .6, .25); } };
    setupJobs();
    // crystal spires are targets too
    for (const s of world.spires) run.enemies.push({ type: 'spire', sp: { name: 'Crystals' }, mesh: s.g, pos: s.pos, vel: V3(), hp: 3, maxhp: 3, r: s.r, dead: false, spire: s, flash: 0 });
    if (pk.drone) run.wing = makeWing(scene);
    world.onThunder = () => { SFXR.bossPulse(); run.shake = Math.max(run.shake, .25); };
    bike.root.position.copy(P.pos);
    resize(); bindInput(); SFXR.engineStart();
    run.last = performance.now(); run.raf = requestAnimationFrame(frame);
    comm('Nova', 'Each beam is a job. Pick any one and fly to it!');
    if (R.flights <= 3) showHelp();
    window.__ride = { get run() { return run; }, tick, frameOnce: () => render(), kill: () => run.enemies.slice().forEach(e => e.type !== 'spire' && kill(e)), tp: (x, y, z) => P.pos.set(x, y, z), spawn, hurt, say: comm };
  }
  function makeWing(scene) {
    const g = new T.Group(), b = new T.Mesh(new T.SphereGeometry(.7, 18, 12), new T.MeshStandardMaterial({ color: 0xf2f4f8, metalness: .5, roughness: .25 })); g.add(b);
    const eye = new T.Mesh(new T.SphereGeometry(.28, 10, 8), new T.MeshBasicMaterial({ color: 0x3ddc97 })); eye.position.z = -.6; g.add(eye);
    const ring = new T.Mesh(new T.TorusGeometry(1.1, .08, 8, 30), new T.MeshBasicMaterial({ color: 0x35e7ff })); ring.rotation.x = Math.PI / 2; g.add(ring);
    g.add(RU.sprite(0x3ddc97, 5, .5)); scene.add(g); return { g, ring, t: 0 };
  }
  function showHelp() {
    const c = coarse(), el = h('div', { class: 'r-help' }, c ? [h('div', {}, h('span', { class: 'hb' }, '👈'), 'Drag to fly'), h('div', {}, h('span', { class: 'hb red' }, '●'), 'FIRE'), h('div', {}, h('span', { class: 'hb' }, '⚡'), 'Boost'), h('div', {}, h('span', { class: 'hb' }, '✋'), 'Slow down'), h('div', {}, h('span', { class: 'hb' }, '🎯'), 'Turn to target')]
      : [h('div', {}, h('span', { class: 'keys' }, h('kbd', {}, 'W'), h('br'), h('kbd', {}, 'A'), h('kbd', {}, 'S'), h('kbd', {}, 'D')), 'Up / down / turn'), h('div', {}, h('kbd', { class: 'wide' }, 'Space'), 'Shoot'), h('div', {}, h('kbd', { class: 'wide' }, 'Shift'), 'Boost'), h('div', {}, h('kbd', {}, 'X'), 'Slow down'), h('div', {}, h('kbd', {}, 'F'), 'Turn to target')]);
    document.body.append(el); setTimeout(() => el.classList.add('out'), 6000); setTimeout(() => el.remove(), 6800);
  }

  function resize() { if (!run) return; const w = innerWidth, hh = innerHeight; run.cam.aspect = w / hh; run.cam.updateProjectionMatrix(); run.gl.setPixelRatio(run.q); run.gl.setSize(w, hh, false); run.comp.setPixelRatio(run.q); run.comp.setSize(w, hh); }
  const onResize = () => resize();

  /* ---------- input ---------- */
  function bindInput() {
    const r = run, K = r.keys;
    r.on = {
      kd: e => { if (e.repeat && e.code !== 'Space') return; const c = e.code; K[c] = true; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(c)) e.preventDefault(); if (c === 'KeyP' || c === 'Escape') pause(); },
      ku: e => { K[e.code] = false; },
      mm: e => { if (e.pointerType === 'touch') return; r.mouse.x = (e.clientX / innerWidth - .5) * 2; r.mouse.y = (e.clientY / innerHeight - .5) * 2; r.mouse.moved = performance.now(); },
      md: e => { if (e.pointerType === 'touch' || e.target.closest('button')) return; r.fire = true; },
      mu: e => { if (e.pointerType === 'touch') return; r.fire = false; },
      vis: () => { if (document.hidden) pause(true); }
    };
    addEventListener('keydown', r.on.kd); addEventListener('keyup', r.on.ku); addEventListener('pointermove', r.on.mm); addEventListener('pointerdown', r.on.md); addEventListener('pointerup', r.on.mu); addEventListener('resize', onResize); document.addEventListener('visibilitychange', r.on.vis);
  }
  function unbind() { const o = run.on; removeEventListener('keydown', o.kd); removeEventListener('keyup', o.ku); removeEventListener('pointermove', o.mm); removeEventListener('pointerdown', o.md); removeEventListener('pointerup', o.mu); removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', o.vis); }

  /* ---------- HUD ---------- */
  function buildUI() {
    const bar = (cls, ic) => { const f = h('i'); return { f, el: h('div', { class: 'r-bar ' + cls }, h('span', {}, ic), h('div', {}, f)) }; };
    const sh = bar('sh', '🛡'), bo = bar('bo', '⚡'), obj = h('div', { class: 'r-obj' }), bossBar = h('div', { class: 'r-boss hidden' }, h('b', {}), h('div', {}, h('i')));
    const gems = h('span', {}, '0'), pauseB = h('button', { class: 'btn small panel r-pause', 'aria-label': 'Pause', onclick: () => pause() }, 'II');
    const radar = h('canvas', { class: 'r-radar', width: 260, height: 260 });
    const alt = h('div', { class: 'r-alt' }, h('i', { class: 'ag' }), h('b', {}));
    const cross = h('div', { class: 'r-cross' }), lock = h('div', { class: 'r-lock' }), hit = h('div', { class: 'r-hit' }), dmg = h('div', { class: 'r-dmg' });
    const marks = Array.from({ length: 8 }, () => h('div', { class: 'r-mark' })), paints = Array.from({ length: 6 }, () => h('div', { class: 'r-paint' }));
    const root = h('div', { class: 'rideui' }, dmg, h('div', { class: 'r-tl' }, sh.el, bo.el), h('div', { class: 'r-tc' }, obj, bossBar), h('div', { class: 'r-tr' }, h('div', { class: 'chip gem r-gems' }, '💎 ', gems), pauseB, radar), alt, cross, lock, hit, ...marks, ...paints);
    const comm = h('div', { class: 'r-comm hidden' }); root.append(comm);
    if (coarse()) {
      const ring = h('div', { class: 'r-stick' }), knob = h('i'); ring.append(knob);
      const fire = h('button', { class: 'r-fire' }, 'FIRE'), boost = h('button', { class: 'r-boostb' }, '⚡'), brake = h('button', { class: 'r-brakeb' }, '✋'), face = h('button', { class: 'r-faceb' }, '🎯');
      root.append(ring, fire, boost, brake, face);
      root.addEventListener('pointerdown', e => { const s = run.stick; if (e.target === fire || e.target === boost || e.target === brake || e.target === face || e.target.closest('.r-pause')) return; if (e.clientX < innerWidth * .55 && s.id == null) { s.id = e.pointerId; s.ox = e.clientX; s.oy = e.clientY; ring.style.cssText = `left:${e.clientX - 70}px;top:${e.clientY - 70}px;opacity:1`; knob.style.transform = 'translate(0,0)'; try { root.setPointerCapture(e.pointerId); } catch (x) {} } });
      root.addEventListener('pointermove', e => { const s = run.stick; if (e.pointerId !== s.id) return; let dx = e.clientX - s.ox, dy = e.clientY - s.oy; const L = Math.hypot(dx, dy), m = 64; if (L > m) { dx *= m / L; dy *= m / L; } s.x = dx / m; s.y = -dy / m; knob.style.transform = `translate(${dx}px,${dy}px)`; });
      const end = e => { const s = run.stick; if (e.pointerId !== s.id) return; s.id = null; s.x = s.y = 0; ring.style.opacity = '0'; };
      root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);
      const hold = (btn, on, off) => { btn.addEventListener('pointerdown', e => { e.stopPropagation(); on(); btn.classList.add('on'); }); const f = () => { off(); btn.classList.remove('on'); }; ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, f)); };
      hold(fire, () => run.fire = true, () => run.fire = false); hold(boost, () => run.boostBtn = true, () => run.boostBtn = false); hold(brake, () => run.brakeBtn = true, () => run.brakeBtn = false); face.addEventListener('pointerdown', e => { e.stopPropagation(); run.faceBtn = true; });
      root.classList.add('touch');
    }
    document.body.append(root);
    return { root, paints, sh, bo, obj, bossBar, gems, radar, rctx: radar.getContext('2d'), alt, cross, lock, hit, dmg, marks, comm, commT: 0 };
  }
  function comm(who, line) {
    const ui = run && run.ui; if (!ui) return; const k = /glitch/i.test(who) ? 'glitch' : /bolt/i.test(who) ? 'bolt' : 'nova';
    ui.comm.innerHTML = ''; ui.comm.className = 'r-comm' + (k === 'glitch' ? ' bad' : ''); ui.comm.append(h('span', { class: 'rc-face', html: FACE[k] }), h('div', {}, h('b', {}, who), h('p', {}, line)));
    ui.commT = 4.6; if (k !== 'glitch') tone(880, .09, 'triangle', .07); else tone(180, .2, 'sawtooth', .08);
  }
  function hitMark() { const u = run.ui.hit; u.classList.remove('on'); void u.offsetWidth; u.classList.add('on'); }
  function popGems() { const u = run.ui.gems; u.textContent = run.gems; u.parentNode.classList.remove('pop'); void u.offsetWidth; u.parentNode.classList.add('pop'); }
  function projMark(el, p, label, cls, dist) {
    const v = p.clone().project(run.cam); const behind = v.z > 1; let x = v.x, y = v.y; if (behind) { x = -x; y = -y; }
    const off = behind || Math.abs(x) > .9 || Math.abs(y) > .82; if (off) { const m = Math.max(Math.abs(x) / .9, Math.abs(y) / .82, .0001); x /= m; y /= m; }
    el.style.cssText = `display:flex;left:${(x * .5 + .5) * innerWidth}px;top:${(-y * .5 + .5) * innerHeight}px`; el.className = 'r-mark ' + cls + (off ? ' off' : '');
    el.innerHTML = label + (dist != null ? `<small>${Math.round(dist)}m</small>` : '');
    if (off) el.style.setProperty('--a', Math.atan2(-y, x) + 'rad');
  }

  /* ---------- jobs: one clear thing to do at each landmark ---------- */
  const JOBINFO = { nest: ['🎯', 0xff3fb0], cage: ['🔓', 0x4ff0ff], chase: ['🚚', 0xffa040], race: ['🏁', 0xffd23f] };
  function beamMesh(col) { const g = new T.CylinderGeometry(1.2, 2.2, 150, 14, 1, true); g.translate(0, 75, 0); return new T.Mesh(g, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); }
  function krixling(col) {
    const g = new T.Group(), b = new T.Mesh(new T.OctahedronGeometry(.9, 1), new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .7, roughness: .2, flatShading: true })); b.scale.set(1, 1.2, 1); b.position.y = 1.1; g.add(b);
    for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(.2, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff })); e.position.set(s * .3, 1.35, .7); g.add(e); const p = new T.Mesh(new T.SphereGeometry(.1, 6, 5), new T.MeshBasicMaterial({ color: 0x101030 })); p.position.set(s * .3, 1.35, .88); g.add(p); }
    const top = new T.Mesh(new T.ConeGeometry(.25, .7, 5), new T.MeshStandardMaterial({ color: 0xffffff, emissive: col, emissiveIntensity: 1.5 })); top.position.y = 2.4; g.add(top); return g;
  }
  function setupJobs() {
    const r = run, H = r.H, A = r.A, list = r.cfg.jobs, a0 = Math.random() * 6.28; r.jobs = []; r.job = null; r.krix = 0; r.oops = 0; r.brain = null; r.brainDone = false; r.charge = 0; r.paint = []; r.faceT = 0;
    list.forEach((type, i) => {
      const a = a0 + i / list.length * 6.28, rr = A * (.34 + (i % 2) * .2); let x = Math.cos(a) * rr + A * .06, z = Math.sin(a) * rr;
      const j = { type, state: 'idle', t: 0, n: 0, objs: [] };
      if (type === 'race') { const g0 = r.world.gates[0]; j.pos = g0.pos.clone(); }
      else j.pos = V3(x, H.h(x, z), z);
      if (type === 'nest') { j.nest = spawn('nest', V3(x, H.h(x, z) - .8, z)); j.nest.job = j; }
      else { j.beam = beamMesh(JOBINFO[type][1]); j.beam.position.copy(j.pos); r.scene.add(j.beam); }
      if (type === 'cage') {
        const g = new T.Group(); g.position.copy(j.pos); const base = new T.Mesh(new T.CylinderGeometry(6, 6.6, 1.2, 20), new T.MeshStandardMaterial({ color: 0x2a2140, roughness: .6, metalness: .4 })); base.position.y = .4; base.receiveShadow = true; g.add(base);
        const bars = new T.Group(); for (let k = 0; k < 12; k++) { const b = new T.Mesh(new T.CylinderGeometry(.16, .16, 7, 6), new T.MeshBasicMaterial({ color: 0xff4fd0 })); const an = k / 12 * 6.28; b.position.set(Math.cos(an) * 5.4, 4.4, Math.sin(an) * 5.4); bars.add(b); }
        const ring = new T.Mesh(new T.TorusGeometry(5.4, .25, 8, 30), new T.MeshBasicMaterial({ color: 0xff4fd0 })); ring.rotation.x = Math.PI / 2; ring.position.y = 7.9; bars.add(ring); g.add(bars);
        j.kx = [0x4ff0ff, 0x7affc8, 0xffe14a].map((c, k) => { const m = krixling(c); m.position.set(Math.cos(k * 2.1) * 2.4, 1, Math.sin(k * 2.1) * 2.4); m.rotation.y = k * 2; g.add(m); return m; });
        r.scene.add(g); j.g = g; j.bars = bars;
        j.locks = [0, 1, 2].map(k => { const an = k / 3 * 6.28 + 1, e = spawn('lock', V3(j.pos.x + Math.cos(an) * 9.5, j.pos.y + 6.5 + k * 1.5, j.pos.z + Math.sin(an) * 9.5)); e.job = j; return e; });
      }
      r.jobs.push(j);
    });
    r.hunt = { n: 0, total: r.world.spires.filter(s => s.isl).length };
    r.world.gates.forEach(g => { g.g.visible = list.includes('race'); });
  }
  const needJobs = () => run.jobs.length, doneJobs = () => run.jobs.filter(j => j.state === 'done').length;
  function jobDone(j) {
    const r = run; if (j.state === 'done') return; j.state = 'done'; if (j.beam) { r.scene.remove(j.beam); j.beam = null; } if (r.job === j) r.job = null; SWARM.popAll(); BOLTS.clearEnemy();
    SFXR.pickup(); GEMS.spawn(r.P.pos.clone().addScaledVector(r.f, 14), 8, 10); const left = needJobs() - doneJobs();
    bigToast(left ? `Job done! ${left} to go` : 'All jobs done!'); comm('Bolt', left ? 'Nice! Pick the next beam.' : 'All done! Uh oh... something BIG is coming!');
    if (!left) setTimeout(() => run === r && !r.over && startBoss(), 3200); else if (!r.brainDone && doneJobs() >= 1) setTimeout(() => run === r && !r.over && !r.job && brainGate(), 2600);
  }
  function resetJob(j) {
    const r = run; if (!j || j.state === 'done') return;
    if (j.type === 'chase') { if (j.thief && !j.thief.dead) { j.thief.dead = true; r.scene.remove(j.thief.mesh); const i = r.enemies.indexOf(j.thief); if (i >= 0) r.enemies.splice(i, 1); } j.thief = null; j.state = 'idle'; }
    else if (j.type === 'race') { j.state = 'idle'; j.n = 0; r.world.gates.forEach(g => { g.taken = false; g.g.children[0].material.color.setHex(0x35e7ff); g.g.children[0].material.opacity = 1; }); }
    else if (j.type === 'cage') { if (j.state === 'guard') { j.t = 16; } else j.state = 'idle'; }
    else j.state = 'idle';
    if (j.nest) j.nest.active = false; if (r.job === j && j.state === 'idle') r.job = null;
  }
  function jobsTick(dt, flying) {
    const r = run, P = r.P; if (r.phase !== 'jobs' || !flying) return;
    // which job is he at?
    if (!r.job && !r.brain) { for (const j of r.jobs) { if (j.state === 'done') continue; const d = Math.hypot(P.pos.x - j.pos.x, P.pos.z - j.pos.z);
        if (j.type === 'race' ? P.pos.distanceTo(j.pos) < 8 : j.type === 'cage' && j.state === 'guard' ? d < 70 : d < (j.type === 'nest' ? 75 : 55)) { r.job = j; startJob(j); break; } } }
    const j = r.job; if (!j) return; const d = Math.hypot(P.pos.x - j.pos.x, P.pos.z - j.pos.z);
    if (j.type === 'nest') { j.nest.active = true; if (d > 135) { j.nest.active = false; j.state = 'idle'; r.job = null; SWARM.popAll(); comm('Bolt', 'The nest is still there. Come back when you like!'); } }
    else if (j.type === 'cage') {
      if (j.state === 'guard') { if (d < 75) { j.t -= dt; j.wave -= dt; if (j.wave <= 0 && SWARM.count() < 22) { j.wave = 2.6; const a = Math.random() * 6.28; SWARM.spawn(V3(j.pos.x + Math.cos(a) * 45, j.pos.y + 14, j.pos.z + Math.sin(a) * 45), 4); } }
        j.kx.forEach((m, k) => { const up = clamp((16 - j.t - k * 4.5) / 4, 0, 1); m.position.y = 1 + up * up * 40 + Math.abs(Math.sin(r.t * 6 + k)) * .6; m.rotation.y += dt * (2 + up * 8); m.visible = up < 1; });
        if (j.t <= 0) { r.krix += 3; r.scene.remove(j.g); jobDone(j); comm('Nova', 'Three Krixlings are safe! They are coming home with us.'); } }
      else if (d > 120) { j.state = 'idle'; r.job = null; }
    }
    else if (j.type === 'chase') { j.t -= dt; const e = j.thief; if (e && !e.dead) { j.drop -= dt; if (j.drop <= 0) { j.drop = .7; GEMS.spawn(e.pos, 1, 4); } const L = Math.hypot(e.pos.x, e.pos.z), mx = r.A * .8; if (L > mx) { e.pos.x *= mx / L; e.pos.z *= mx / L; } }
      if (j.t <= 0) { comm('The Glitch', 'Too slow! Hee hee!'); resetJob(j); } }
    else if (j.type === 'race') { j.t -= dt; if (j.t <= 0) { bigToast('Time up! Try again'); resetJob(j); } }
  }
  function startJob(j) {
    const r = run; j.state = j.state === 'guard' ? 'guard' : 'active';
    if (j.type === 'nest') comm('Bolt', 'Smash the nest! Hold fire and the lasers find the bugs.');
    else if (j.type === 'cage' && j.state !== 'guard') comm('Nova', 'Krixlings in a cage! Shoot the 3 pink locks.');
    else if (j.type === 'chase') { j.t = 55; j.drop = 0; const e = spawn('carrier', j.pos.clone().add(V3(0, 14, 0))); e.sp = Object.assign({}, e.sp, { speed: 30 }); e.hp = e.maxhp = 12; e.job = j; j.thief = e; comm('Bolt', 'That drone stole crystals! Boost and catch it!'); }
    else if (j.type === 'race') { j.t = 34; j.n = 0; comm('Bolt', 'Ring race! Fly through the gold rings. Go go go!'); }
  }
  /* ---------- Brain Gate: fly through the right answer ---------- */
  function brainGate() {
    const r = run, P = r.P; let q = null; for (let k = 0; k < 12 && !q; k++) { try { const c = QB[pickOne(QUEST_KINDS)](); if (!c.t && !c.passage && !c.img && c.o && c.o.length >= 2 && c.o.includes(c.a) && c.o.every(o => String(o).length <= 22)) q = c; } catch (e) {} }
    if (!q) return; r.brainDone = true;
    const wrong = q.o.filter(o => o !== q.a).sort(() => Math.random() - .5).slice(0, 2), opts = [q.a, ...wrong].sort(() => Math.random() - .5), cols = [0x3d8bff, 0xffd23f, 0x3ddc97], n = opts.length;
    let f = r.f; if (Math.hypot(P.pos.x + f.x * 120, P.pos.z + f.z * 120) > r.A * .68) { const L = Math.hypot(P.pos.x, P.pos.z) || 1; f = V3(-P.pos.x / L, 0, -P.pos.z / L); }
    const gyaw = Math.atan2(f.z, f.x), gates = opts.map((o, i) => { const off = (i - (n - 1) / 2) * 24, x = P.pos.x + f.x * 120 - f.z * off, z = P.pos.z + f.z * 120 + f.x * off, y = Math.max(P.pos.y, r.H.h(x, z) + 12);
      const g = new T.Group(), t = new T.Mesh(new T.TorusGeometry(8, .8, 10, 36), new T.MeshBasicMaterial({ color: cols[i] })), d = new T.Mesh(new T.CircleGeometry(7.6, 30), new T.MeshBasicMaterial({ color: cols[i], transparent: true, opacity: .22, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })); g.add(t, d);
      g.position.set(x, y, z); g.rotation.y = -gyaw + Math.PI / 2; r.scene.add(g); return { g, pos: g.position, o, el: h('div', { class: 'r-gatel g' + i }, String(o)) }; });
    const panel = h('div', { class: 'r-brain' }, h('b', {}, '🧠 Fly through the right answer!'), h('p', { html: q.q })); r.ui.root.append(panel, ...gates.map(g => g.el));
    r.brain = { q, gates, panel, t: 30 }; SFXR.ring(); comm('Nova', 'Brain Gate! Pick the right ring for bonus 💎.');
  }
  function brainEnd(pick) {
    const r = run, b = r.brain; if (!b) return; r.brain = null; b.panel.remove(); b.gates.forEach(g => { r.scene.remove(g.g); g.el.remove(); });
    if (!pick) return; const ok = pick.o === b.q.a; try { QGEN = b.q.gen || null; mark(b.q.key, ok, b.q.label, pick.o); QGEN = null; } catch (e) {}
    if (ok) { r.gems += 8; popGems(); r.P.shield = r.P.maxShield; r.P.boost = 100; SFX.ok(); bigToast('Correct! +8 💎'); RFX.burst(pick.pos, 50, 0x9ffcff, 26, 1.5, .9); r.cores.ok++; }
    else { SFX.no(); bigToast('It was: ' + b.q.a); comm('Bolt', 'No worries. We will practise that one!'); } r.cores.total++;
  }
  function brainTick(dt) {
    const r = run, b = r.brain; if (!b) return; b.t -= dt;
    for (const g of b.gates) { g.g.children[0].rotation.z += dt * .6; if (r.P.pos.distanceTo(g.pos) < 8.6) { brainEnd(g); return; }
      const v = tA.copy(g.pos).project(r.cam); if (v.z < 1 && Math.abs(v.x) < 1.1) g.el.style.cssText = `display:block;left:${(v.x * .5 + .5) * innerWidth}px;top:${(-v.y * .5 + .5) * innerHeight}px`; else g.el.style.display = 'none'; }
    if (b.t <= 0) brainEnd(null);
  }

  /* ---------- enemies ---------- */
  function spawn(type, pos) { const e = FOES.make(type, pos, run.ctx); run.enemies.push(e); return e; }
  const fwd = (P, out = V3()) => out.set(Math.cos(P.yaw), 0, Math.sin(P.yaw));
  function startBoss() {
    const r = run, P = r.P; r.phase = 'boss';
    const t = r.cfg.boss, pos = V3(0, 0, 0); pos.y = Math.max(r.H.h(0, 0) + 45, P.pos.y + 12);
    const e = spawn(t, pos); r.boss = e; if (t === 'core') for (let i = 0; i < 4; i++) spawn('plate', pos.clone());
    bigToast('👾 BOSS!'); SFXR.bossPulse(); r.shake = .6; screenFlash();
    comm('The Glitch', t === 'gunship' ? 'My nests! You will PAY! Gunship, get him!' : t === 'gunship2' ? 'Storm Gunship! ZAP ZAP ZAP!' : 'I AM THE CORE! You cannot win!');
    r.ui.bossBar.classList.remove('hidden'); r.ui.bossBar.firstChild.textContent = e.sp.name;
  }
  function damage(e, d, p) {
    if (e.dead || (run.state !== 'fly' && run.state !== 'win')) return;
    if (e.type === 'core' && run.enemies.some(x => x.type === 'plate' && !x.dead)) { RFX.spark(p, 6, 0x66ccff, V3(0, 1, 0), 18); SFXR.hit(); e.flash = .3; if (run.hintPlate++ === 0) comm('Bolt', 'The Core has a shield! Break the plates first!'); return; }
    e.hp -= d; e.flash = 1; RFX.spark(p, 5, e.type === 'spire' ? 0x9ffcff : 0xfff0c0, V3(0, 1, 0), 22); SFXR.hit(); hitMark();
    if (e.type === 'spire') { e.mesh.children.forEach((c, i) => { if (i) c.scale.multiplyScalar(.93); }); }
    if (e.hp <= 0) kill(e);
  }
  function kill(e) {
    if (e.dead) return; e.dead = true; const r = run;
    const i = r.enemies.indexOf(e); if (i >= 0) r.enemies.splice(i, 1); r.scene.remove(e.mesh);
    if (e.type === 'spire') { e.spire.dead = true; if (e.spire.isl) { r.hunt.n++; bigToast(`Hidden crystals ${r.hunt.n}/${r.hunt.total}`); } RFX.burst(e.pos, 40, 0x9ffcff, 22, 1.4, .8); RFX.burst(e.pos, 16, 0xffffff, 14, .8, .5); GEMS.spawn(e.pos, SHARDS.spire, 16); SND.play('gem', .5, .7) || SFXR.ring(); return; }
    const sc = clamp(e.r / 2, .6, 5); RFX.explode(e.pos, sc, e.type === 'nest' ? 0xff4fd0 : 0xff9a40); SFXR.explode(sc);
    r.shake = Math.max(r.shake, Math.min(.9, sc * .2 / Math.max(1, e.pos.distanceTo(r.P.pos) / 60)));
    r.kills++; GEMS.spawn(e.pos, SHARDS[e.type] || 1, 14);
    if (e.job) { const j = e.job; if (e.type === 'lock') { j.n++; if (j.n >= 3) { j.state = 'guard'; j.t = 16; j.wave = 0; j.bars.visible = false; if (!r.job) r.job = j; bigToast('Cage open!'); comm('Nova', 'They are free! Guard them while they beam up!'); } else bigToast(`Lock ${j.n}/3`); } else jobDone(j); }
    if (e === r.boss) bossDown(e);
  }
  function dropCore(pos) {
    const r = run, g = new T.Group(), c = new T.Mesh(new T.OctahedronGeometry(1.5, 0), new T.MeshStandardMaterial({ color: 0x2a2000, emissive: 0xffd23f, emissiveIntensity: 2.2 })), ring = new T.Mesh(new T.TorusGeometry(2.4, .12, 8, 28), new T.MeshBasicMaterial({ color: 0xffffff })), halo = RU.sprite(0xffcc33, 12, .7);
    g.add(c, ring, halo); g.position.copy(pos); g.position.y = Math.max(pos.y, r.H.h(pos.x, pos.z) + 5); r.scene.add(g); r.pickups.push({ g, c, ring, pos: g.position, t: 0 }); comm('Bolt', 'A DATA CORE! Fly into it!');
  }
  function bossDown(e) {
    const r = run; r.state = 'win'; r.ctx.alive = false; r.slow = .3; r.shake = 1; r.ui.bossBar.classList.add('hidden'); SWARM.popAll(); BOLTS.clearEnemy();
    r.enemies.slice().forEach(x => { if (x !== e && x.type !== 'spire') kill(x); });
    for (let i = 0; i < 6; i++) setTimeout(() => { if (run === r) RFX.explode(e.pos.clone().add(V3((Math.random() - .5) * 10, (Math.random() - .5) * 6, (Math.random() - .5) * 10)), 2.4); }, i * 170);
    screenFlash(); setTimeout(() => { if (run === r) { r.slow = 1; r.ctx.alive = true; r.state = 'collect'; comm('Nova', 'You did it! Grab the last 💎!'); } }, 1500); setTimeout(() => { if (run === r && !r.over) finish(true); }, 6500);
  }
  function hurt(d, p) {
    const r = run; if (!r || r.state !== 'fly' || r.hurtCD > 0) return; r.hurtCD = .3; r.P.shield = Math.max(0, r.P.shield - d); r.dmg = 1; r.shake = Math.max(r.shake, .5); SFXR.hurt();
    r.ui.dmg.classList.remove('on'); void r.ui.dmg.offsetWidth; r.ui.dmg.classList.add('on'); r.lastHit = r.t;
    if (r.P.shield < r.P.maxShield * .3 && !r.lowWarn) { r.lowWarn = 1; comm('Bolt', 'Shield low! Fly away, it fills back up!'); }
    if (r.P.shield <= 0) down();
  }
  function down() {
    const r = run; r.state = 'down'; r.ctx.alive = false; const P = r.P; RFX.explode(P.pos, 3, 0xff7a30); SFXR.explode(2.5); r.bike.root.visible = false; r.shake = 1.2; r.slow = .4; BOLTS.clearEnemy();
    setTimeout(() => { if (run !== r) return; r.slow = 1; r.freeze = true; const card = h('div', { class: 'panel quest r-end' }, h('h2', {}, '💥 Oops!'), h('p', {}, 'Bolt fixed your bike. Keep going!'),
      h('div', { class: 'r-endbtns' }, h('button', { class: 'btn orange', onclick: () => { ov.remove(); retry(); } }, '🏍 Fly on'), h('button', { class: 'btn panel', onclick: () => { ov.remove(); leave(); } }, 'Go home')));
      const ov = h('div', { class: 'overlay' }, card); document.body.append(ov); }, 1300);
  }
  function retry() {
    const r = run, P = r.P; r.oops++; resetJob(r.job); if (r.brain) brainEnd(null); SWARM.popAll(); BOLTS.clearEnemy(); P.shield = P.maxShield; P.boost = 100; r.state = 'fly'; r.ctx.alive = true; r.freeze = false; r.bike.root.visible = true; r.lowWarn = 0;
    P.pos.y = Math.max(P.pos.y, r.H.h(P.pos.x, P.pos.z) + 22); P.vel.set(0, 0, 0); P.vy = 0; r.hurtCD = 2.5; r.last = performance.now();
  }

  /* ---------- Data Core questions ---------- */
  function ask() {
    const r = run; r.freeze = true; r.cores.total++; SFXR.pickup(); const q = QB[pickOne(QUEST_KINDS)]();
    const card = h('div', { class: 'panel quest' }), ov = h('div', { class: 'overlay' }, card), hold = h('div', { class: 'quest-hold' });
    card.append(h('div', { class: 'quest-who' }, h('span', { class: 'quest-face', html: FACE.bolt }), '💾 Data Core! Answer to power up:'), hold); document.body.append(ov);
    const prevCur = CUR; CUR = { id: 'crew' };
    askQ(hold, q).then(ok => {
      CUR = prevCur;
      if (ok) { r.cores.ok++; r.gems += 5; popGems(); r.P.shield = Math.min(r.P.maxShield, r.P.shield + r.P.maxShield * .45); r.P.boost = 100; SFX.coin(); }
      else r.P.shield = Math.min(r.P.maxShield, r.P.shield + 15);
      const go = h('button', { class: 'btn orange', style: { marginTop: '12px' }, onclick: () => { ov.remove(); if (run === r) { r.freeze = false; r.last = performance.now(); comm('Bolt', ok ? 'Shield up! +5 💎' : 'Shield patched. We will practise that one!'); } } }, ok ? 'Power up! ➜' : 'Keep flying ➜');
      card.append(go); setTimeout(() => go.focus(), 60);
    });
  }

  /* ---------- pause / leave / finish ---------- */
  function pause(force) {
    const r = run; if (!r || r.over || r.state === 'win') return; if (r.pauseEl) { if (force !== true) resume(); return; } if (r.freeze) return;
    r.freeze = true; r.paused = true;
    const card = h('div', { class: 'panel quest r-end' }, h('h2', {}, 'Paused'), h('div', { class: 'r-endbtns' }, h('button', { class: 'btn orange', onclick: resume }, '▶ Keep flying'), h('button', { class: 'btn panel', onclick: () => { r.pauseEl.remove(); r.pauseEl = null; leave(); } }, 'Go home')));
    r.pauseEl = h('div', { class: 'overlay' }, card); document.body.append(r.pauseEl);
  }
  function resume() { const r = run; if (!r || !r.pauseEl) return; r.pauseEl.remove(); r.pauseEl = null; r.freeze = false; r.paused = false; r.last = performance.now(); }
  function leave() { const g = run ? run.gems : 0; teardown(); if (g) addGems(g); closeOut(); if (g) setTimeout(() => flash(`+${g} 💎 brought home`), 400); }
  function closeOut() { STORY_BUSY = false; hudShow(true); HUB.pause(false); updateHUD(); try { HUB.refresh(); } catch (e) {} }
  function teardown() {
    const r = run; if (!r) return; r.over = true; cancelAnimationFrame(r.raf); unbind(); SFXR.engineStop(); r.ui.root.remove(); r.pauseEl && r.pauseEl.remove();
    try { r.world.dispose(); RFX.dispose(); BOLTS.dispose(); SWARM.dispose(); GEMS.dispose(); RU.dispose(r.scene); r.comp.passes.forEach(p => p.dispose && p.dispose()); r.comp.renderTarget1.dispose(); r.comp.renderTarget2.dispose(); } catch (e) {}
    const g = r.gl, s = r.saved; g.shadowMap.enabled = s.sh; g.shadowMap.type = s.st; g.toneMapping = s.tm; g.outputEncoding = s.enc; g.setPixelRatio(s.pr); g.setSize(innerWidth, innerHeight, false);
    g.setRenderTarget(null); g.setClearColor(0x000000, 0); window.__ride = null; run = null;
  }
  function finish(win) {
    const r = run, R = ensureRide(), cfg = r.cfg; r.over = true; r.freeze = true; SFXR.engineStop();
    const huntAll = r.hunt.total > 0 && r.hunt.n >= r.hunt.total, stars = win ? 1 + (huntAll ? 1 : 0) + (huntAll && !r.oops ? 1 : 0) : 0; R.stars = R.stars || {}; R.stars[cfg.id] = Math.max(R.stars[cfg.id] || 0, stars); R.krix = (R.krix || 0) + r.krix;
    const first = win && !R.done[cfg.id], bonus = win ? (first ? cfg.prize : 5) : 0, total = r.gems + bonus;
    if (win) { R.done[cfg.id] = true; } R.kills += r.kills; R.best[cfg.id] = Math.max(R.best[cfg.id] || 0, r.kills); R.gemsTotal = (R.gemsTotal || 0) + total; addGems(total); save();
    try { HUB.krixHeal(Object.keys(R.done).filter(k => SORTIES.some(s => s.id === k)).length / SORTIES.length); } catch (e) {}
    const last = win && r.idx === SORTIES.length - 1;
    const rows = [['💎', 'Crystals', r.gems], ['✅', 'Jobs', `${doneJobs()}/${needJobs()}`], ['🧊', 'Krixlings saved', r.krix], ['🔍', 'Hidden crystals', `${r.hunt.n}/${r.hunt.total}`], ['🏆', first ? 'First win!' : 'Bonus', '+' + bonus]];
    const card = h('div', { class: 'panel quest r-end win' }, h('h2', {}, win ? `${cfg.ic} ${cfg.name} is free!` : 'Back home'), win ? h('div', { class: 'r-stars' }, [1, 2, 3].map(k => h('span', { class: k <= stars ? 'on' : '' }, '★'))) : null, win && stars < 3 ? h('p', { class: 'r-endtxt' }, stars < 2 ? '★★ Find every hidden crystal on the sky islands' : '★★★ Do it without crashing') : null, last ? h('p', { class: 'r-endtxt' }, 'The Glitch Core is gone! Krix is free!') : null,
      h('div', { class: 'r-rows' }, rows.map(([ic, a, b]) => h('div', {}, h('span', {}, ic + ' ' + a), h('b', {}, b)))), h('div', { class: 'r-total' }, `+${total} 💎`),
      h('div', { class: 'r-endbtns' }, h('button', { class: 'btn orange', onclick: () => { ov.remove(); teardown(); closeOut(); setTimeout(openBuild, 300); } }, '🏗 Build!'), h('button', { class: 'btn panel', onclick: () => { ov.remove(); teardown(); closeOut(); open(); } }, '🏍 Fly again'), h('button', { class: 'btn panel', onclick: () => { ov.remove(); teardown(); closeOut(); } }, '🏠')));
    const ov = h('div', { class: 'overlay' }, card); document.body.append(ov); SND.play('level_up', .6); if (win) { try { confetti(); } catch (e) {} }
    r.ui.root.style.opacity = '.15';
  }

  /* ---------- the loop ---------- */
  function frame(now) {
    const r = run; if (!r) return; r.raf = requestAnimationFrame(frame);
    let dt = Math.min(.05, (now - r.last) / 1000); r.last = now;
    r.fq.push(dt); if (r.fq.length >= 50) { const m = r.fq.reduce((a, b) => a + b, 0) / r.fq.length; r.fq.length = 0; const mx = Math.min(devicePixelRatio || 1, [1, 1.25, 1.5][QUAL.level]);
      if (m > .03 && r.q <= .75 && QUAL.level > 0) { QUAL.set(QUAL.level - 1); r.bloom.enabled = false; if (QUAL.level < 1) { r.gl.shadowMap.enabled = false; r.world.sun.castShadow = false; } }
      if (m > .028 && r.q > .6) { r.q = Math.max(.6, r.q - .15); resize(); } else if (m < .0185 && r.q < mx) { r.q = Math.min(mx, r.q + .1); resize(); } }
    tick(dt); render();
  }
  function render() { const r = run; if (!r) return; r.fin.uniforms.uT.value = r.t; r.comp.render(); }
  function readInput(r) {
    const K = r.keys, st = r.stick, ms = r.mouse; let sx = 0, sy = 0;
    if (K.KeyA || K.ArrowLeft) sx -= 1; if (K.KeyD || K.ArrowRight) sx += 1; if (K.KeyW || K.ArrowUp) sy += 1; if (K.KeyS || K.ArrowDown) sy -= 1;
    if (!sx && !sy) { if (st.id != null) { sx = st.x; sy = st.y; } else if (performance.now() - ms.moved < 4000) { const dz = .1; sx = Math.abs(ms.x) < dz ? 0 : clamp((ms.x - Math.sign(ms.x) * dz) / .5, -1, 1); sy = Math.abs(ms.y) < dz ? 0 : clamp(-(ms.y - Math.sign(ms.y) * dz) / .5, -1, 1); } }
    return { sx, sy, fire: r.fire || !!K.Space, boost: !!(K.ShiftLeft || K.ShiftRight || r.boostBtn), brake: !!(K.KeyX || K.ControlLeft || r.brakeBtn), face: !!(K.KeyF || r.faceBtn) };
  }
  const tA = V3(), tB = V3();
  function tick(dt) {
    const r = run; if (!r) return; const P = r.P, ctx = r.ctx, H = r.H, A = r.A, pk = r.pk;
    if (r.freeze) { r.world.update(0, r.t, P.pos, r.cam); return; }
    dt *= r.slow; r.t += dt; ctx.t = r.t; r.hurtCD = Math.max(0, r.hurtCD - dt); r.intro = Math.max(0, r.intro - dt);
    const flying = r.state === 'fly' || r.state === 'collect', inp = flying && r.intro <= 0 ? readInput(r) : { sx: 0, sy: 0, fire: false, boost: false, brake: false, face: false };
    // ----- flight: turn with left/right, climb/dive directly with up/down
    const wantBoost = inp.boost && P.boost > 4 && (P.boosting || P.boost > 14); if (wantBoost && !P.boosting) SFXR.boost(); P.boosting = wantBoost;
    P.boost = clamp(P.boost + (P.boosting ? -pk.boostDrain : 16) * dt, 0, 100);
    const tgtSp = r.state === 'down' ? 0 : inp.brake ? 6 : P.boosting ? 70 : 38; P.speed = lerp(P.speed, tgtSp, 1 - Math.exp(-(P.boosting ? 3 : 1.8) * dt));
    P.steer = lerp(P.steer, inp.sx, 1 - Math.exp(-8 * dt)); P.yaw += P.steer * (inp.brake ? 2.6 : 1.9) * dt;
    if (inp.face && r.faceT <= 0) { r.faceT = 1.1; r.faceBtn = false; SFX.tap(); }
    if (r.faceT > 0) { r.faceT -= dt; let tg = null, bd = 170; for (const e of r.enemies) { if (e.type === 'spire') continue; const d = e.pos.distanceTo(P.pos); if (d < bd) { bd = d; tg = e.pos; } } const nm = SWARM.list[0]; if (!tg && nm) tg = nm.p;
      if (!tg) { const j = r.job || r.jobs.filter(j => j.state !== 'done').sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))[0]; if (j) tg = j.pos; }
      if (tg) { const want = Math.atan2(tg.z - P.pos.z, tg.x - P.pos.x), dd = Math.atan2(Math.sin(want - P.yaw), Math.cos(want - P.yaw)); P.yaw += clamp(dd * 5, -4, 4) * dt; } }
    const gy = H.h(P.pos.x, P.pos.z), f = fwd(P, r.f);
    let lift = 0; for (const d of [14, 30, 50]) { const need = H.h(P.pos.x + f.x * d, P.pos.z + f.z * d) + 4; if (need > P.pos.y) lift = Math.max(lift, (need - P.pos.y) / (d / Math.max(10, P.speed)) * .9); }
    const tvy = r.intro > 0 ? -16 : Math.max(inp.sy * 26, inp.sy < -.2 ? -26 : 0) + Math.min(30, lift);
    P.vy = lerp(P.vy, tvy, 1 - Math.exp(-4.5 * dt));
    // wall at the arena edge
    const L = Math.hypot(P.pos.x, P.pos.z), RW = A * .88; if (L > RW && flying) { const toC = Math.atan2(-P.pos.z, -P.pos.x); const dd = Math.atan2(Math.sin(toC - P.yaw), Math.cos(toC - P.yaw)); P.yaw += clamp(dd, -1, 1) * dt * clamp((L - RW) / 8, 0, 3); if (L > A * .92) { P.pos.x *= A * .92 / L; P.pos.z *= A * .92 / L; } if (r.t - (r.warnT || -9) > 6) { r.warnT = r.t; comm('Nova', 'That pink wall is the Glitch! Turn back!'); } }
    P.vel.set(f.x * P.speed, P.vy, f.z * P.speed); P.pos.addScaledVector(P.vel, dt);
    const minY = gy + 2.6; if (P.pos.y < minY) { if (P.speed > 30 && P.pos.y < minY - .4 && flying) { RFX.spark(tA.copy(P.pos).setY(gy + .3), 5, 0xffc880, V3(0, 1, 0), 12); r.shake = Math.max(r.shake, .12); } P.pos.y = minY; if (P.vy < 0) P.vy = 0; }
    if (P.pos.y > 125) { P.pos.y = 125; if (P.vy > 0) P.vy = 0; }
    for (const pl of r.world.pillars) { const dx = P.pos.x - pl.x, dz = P.pos.z - pl.z, d = Math.hypot(dx, dz), R2 = pl.w + 1.6; if (d < R2 && P.pos.y < pl.top) { P.pos.x = pl.x + dx / d * R2; P.pos.z = pl.z + dz / d * R2; P.speed *= .8; r.shake = Math.max(r.shake, .3); RFX.spark(P.pos, 8, 0xffd9a0, V3(dx / d, .3, dz / d), 14); } }
    P.pitch = lerp(P.pitch, Math.atan2(P.vy, Math.max(12, P.speed)) * .9, 1 - Math.exp(-6 * dt));
    // bike transform
    const b = r.bike; r.roll = lerp(r.roll, -P.steer * .62, 1 - Math.exp(-6 * dt));
    b.root.position.copy(P.pos); b.root.position.y += Math.sin(r.t * 2.3) * .06; b.root.rotation.set(P.pitch, -P.yaw - Math.PI / 2, r.roll, 'YXZ');
    b.update(dt, { speed01: P.speed / 70, boost: P.boosting ? 1 : 0, bank: P.steer, steer: P.steer, pitch: P.pitch }, r.t);
    // ----- aim + weapons
    const aimDir = tB.set(Math.cos(P.yaw) * Math.cos(P.pitch * .6), Math.sin(P.pitch * .6), Math.sin(P.yaw) * Math.cos(P.pitch * .6)).normalize();
    let lock = null, best = .962;
    for (const e of r.enemies) { const d = tA.copy(e.pos).sub(P.pos), dl = d.length(); if (dl > 230 || dl < 6) continue; let c = d.dot(aimDir) / dl; if (e.type === 'spire') c -= .012; if (c > best) { best = c; lock = e; } }
    const mite = SWARM.nearest(P.pos, aimDir, Math.max(best - .02, .955), 150); if (mite) lock = mite;
    r.lock = lock; r.fireT -= dt;
    if (flying && inp.fire && r.fireT <= 0) {
      r.fireT = pk.fire; r.gun ^= 1; const m = V3(); b.muzzleWorld(r.gun, m); let aim = P.pos.clone().addScaledVector(aimDir, 120);
      if (lock) { const tl = lock.pos.distanceTo(m) / 180; aim = lock.pos.clone().addScaledVector(lock.vel || V3(), tl * .85); }
      BOLTS.firePlayer(m, aim.sub(m).normalize(), 180, 1, lock && lock.type !== 'spire' ? lock : null); b.fire(r.gun); SFXR.shot();
      if (r.charge >= 1 && r.paint.length) { for (const tg of r.paint) { if (tg.dead) continue; BOLTS.firePlayer(m.clone(), tA.copy(tg.pos).sub(m).normalize().add(V3(0, .25, 0)).normalize(), 150, 3, tg); } SND.play('dash', .5, 1.4); r.shake = Math.max(r.shake, .2); r.paint = []; }
      r.charge = 0;
      RFX.emit(m.x, m.y, m.z, 0, 0, 0, laserOf(S.ride.laser).c, 1.4, .08, 0, 0, 1);
    }
    // lock-on charge: stop firing for a moment and up to 6 enemies get marked; the next shot sends a homing laser to each
    if (flying && !inp.fire) r.charge = Math.min(1, r.charge + dt / 1.2);
    if (r.charge >= 1) { r.paintT = (r.paintT || 0) - dt; if (r.paintT <= 0) { r.paintT = .15; const list = []; for (const e of r.enemies) { if (list.length >= 6) break; if (e.type === 'spire') continue; const d = tA.copy(e.pos).sub(P.pos), dl = d.length(); if (dl < 170 && d.dot(aimDir) / dl > .74) list.push(e); } SWARM.inCone(P.pos, aimDir, .74, 150, list, 6); r.paint = list; } } else r.paint = [];
    if (r.wing) { const w = r.wing, tp = tA.copy(P.pos).addScaledVector(f, -3); tp.x += -f.z * 4.5; tp.z += f.x * 4.5; tp.y += 3 + Math.sin(r.t * 2) * .4; w.g.position.lerp(tp, 1 - Math.exp(-5 * dt)); w.g.rotation.y = -P.yaw - Math.PI / 2; w.ring.rotation.z += dt * 4; w.t -= dt;
      if (w.t <= 0 && flying) { const tg = SWARM.nearest(w.g.position, f, .3, 90) || r.enemies.find(e => e.type !== 'spire' && e.pos.distanceTo(w.g.position) < 80); if (tg) { BOLTS.firePlayer(w.g.position.clone(), tg.pos.clone().sub(w.g.position).normalize(), 170, 1); w.t = .45; } else w.t = .2; } }
    // ----- world + enemies
    r.world.update(dt, r.t, P.pos, r.cam);
    for (const e of r.enemies.slice()) { if (e.dead || e.type === 'spire') continue; FOES.update(e, dt, ctx);
      if (r.state === 'fly' && e.type !== 'chaser' && e.pos.distanceTo(P.pos) < e.r + 1.7) { hurt(e.boss || e.type === 'plate' ? 12 : 6, e.pos); const away = tA.copy(P.pos).sub(e.pos).normalize(); P.pos.addScaledVector(away, 2.5); } }
    SWARM.update(dt, ctx); BOLTS.update(dt, ctx); GEMS.update(dt, ctx, pk.magnet);
    jobsTick(dt, flying); brainTick(dt);
    // rings
    { const rj = r.jobs.find(j => j.type === 'race'); if (rj && rj.state !== 'done') r.world.gates.forEach((g, i) => { const next = rj.state === 'active' ? i === rj.n : i === 0; g.g.children[1].material.opacity = next ? .35 + .2 * Math.sin(r.t * 6) : .06; g.g.children[0].material.color.setHex(g.taken ? 0x4ff0ff : next ? 0xffd23f : 0x35e7ff);
        if (!g.taken && flying && rj.state === 'active' && i === rj.n && P.pos.distanceTo(g.pos) < 8) { g.taken = true; rj.n++; r.rings++; P.boost = 100; SFXR.ring(); RFX.burst(g.pos, 26, 0xffe14a, 18, 1.2, .7); if (rj.n >= r.world.gates.length) { r.gems += 10; popGems(); jobDone(rj); } } }); }
    // data cores
    for (let i = r.pickups.length - 1; i >= 0; i--) { const pkp = r.pickups[i]; pkp.t += dt; pkp.c.rotation.y += dt * 2.4; pkp.c.rotation.x += dt * 1.1; pkp.ring.rotation.x = Math.PI / 2 + Math.sin(pkp.t * 2) * .3; pkp.ring.rotation.z += dt * 2;
      if (flying && P.pos.distanceTo(pkp.pos) < 7) { r.scene.remove(pkp.g); r.pickups.splice(i, 1); RFX.burst(pkp.pos, 30, 0xffe14a, 22, 1.4, .8); ask(); break; } }
    if (r.state === 'fly' && r.t - r.lastHit > 4 && P.shield < P.maxShield) P.shield = Math.min(P.maxShield, P.shield + 6 * dt);
    // ambient fx
    if (r.state !== 'down') {
      const h0 = P.pos.y - gy; if (h0 < 12 && P.speed > 8 && Math.random() < dt * 60 * (1 - h0 / 12)) RFX.emit(P.pos.x + (Math.random() - .5) * 3, gy + .5, P.pos.z + (Math.random() - .5) * 3, (Math.random() - .5) * 4 - f.x * 8, 2 + Math.random() * 4, (Math.random() - .5) * 4 - f.z * 8, 0xe0b8a0, 3 + Math.random() * 3, .9, -1, 1.2, .45);
      if (Math.random() < dt * (P.boosting ? 90 : 24)) { const o = V3((Math.random() - .5) * 26, (Math.random() - .3) * 14, (Math.random() - .5) * 26).addScaledVector(f, 30 + Math.random() * 30); RFX.emit(P.pos.x + o.x, P.pos.y + o.y, P.pos.z + o.z, -f.x * P.speed * .9, -P.vy * .5, -f.z * P.speed * .9, P.boosting ? 0xbfe6ff : 0xffffff, .6, .5, 0, 0, P.boosting ? .8 : .3); }
      if (P.boosting && Math.random() < dt * 50) for (const en of b.engines) { const w = V3(); en.getWorldPosition(w); RFX.emit(w.x, w.y, w.z, -f.x * 30 + (Math.random() - .5) * 4, (Math.random() - .5) * 4, -f.z * 30 + (Math.random() - .5) * 4, 0xffa840, 1.1, .35, 0, .8, .9); }
    }
    RFX.update(dt, r.cam, innerHeight); SFXR.engine(P.speed / 70, P.boosting ? 1 : 0);
    // ----- camera
    const back = 9 + (P.boosting ? 2.6 : 0) + P.speed * .02, tp = tA.copy(P.pos).addScaledVector(f, -back); tp.y += 3.2 - P.pitch * 4; tp.y = Math.max(tp.y, H.h(tp.x, tp.z) + 2.2);
    if (!r.camInit) { r.cam.position.copy(tp); r.camInit = true; } else r.cam.position.lerp(tp, 1 - Math.exp(-(r.state === 'down' ? 1.2 : 7) * dt));
    r.shake = Math.max(0, r.shake - dt * 1.6); const sk = r.shake * r.shake * 1.1, cp = r.cam.position.clone(); cp.x += (Math.random() - .5) * sk; cp.y += (Math.random() - .5) * sk; cp.z += (Math.random() - .5) * sk;
    r.cam.position.copy(cp); r.cam.lookAt(tB.copy(P.pos).addScaledVector(f, 16).add(V3(0, P.pitch * 8 + .8, 0)));
    r.cam.rotation.z += -P.steer * .05; r.cam.fov = lerp(r.cam.fov, 66 + (P.boosting ? 14 : 0) + (P.speed - 38) * .1, 1 - Math.exp(-5 * dt)); r.cam.updateProjectionMatrix();
    // post
    r.dmg = Math.max(0, r.dmg - dt * 2.2); r.fin.uniforms.uDmg.value = r.dmg * r.dmg + (P.shield < P.maxShield * .3 && r.state === 'fly' ? .12 + .1 * Math.sin(r.t * 8) : 0); r.fin.uniforms.uBoost.value = lerp(r.fin.uniforms.uBoost.value, P.boosting ? 1 : 0, 1 - Math.exp(-6 * dt));
    r.fin.uniforms.uFlash.value = r.world.flash || 0; r.fin.uniforms.uGl.value = r.phase === 'boss' && r.cfg.id === 'core' ? .3 : Math.max(0, r.fin.uniforms.uGl.value - dt);
    hud(dt, f, aimDir);
  }

  function hud(dt, f, aimDir) {
    const r = run, P = r.P, ui = r.ui;
    ui.sh.f.style.width = (P.shield / P.maxShield * 100) + '%'; ui.sh.el.classList.toggle('low', P.shield < P.maxShield * .3); ui.bo.f.style.width = P.boost + '%'; ui.bo.el.classList.toggle('on', P.boosting);
    { const j = r.job; ui.obj.textContent = r.state === 'collect' ? '💎 Grab the crystals!' : r.phase === 'boss' ? '👾 Beat the boss!' : r.brain ? '🧠 Fly through the right answer!' : !j ? `⭐ Jobs ${doneJobs()}/${needJobs()} · fly to a beam` :
      j.type === 'nest' ? `🎯 Smash the nest ${Math.round((1 - j.nest.hp / j.nest.maxhp) * 100)}%` : j.type === 'cage' ? (j.state === 'guard' ? `🛡 Guard them! ${Math.ceil(j.t)}s` : `🔓 Shoot the locks ${j.n}/3`) : j.type === 'chase' ? `🚚 Catch the thief! ${Math.ceil(j.t)}s` : `🏁 Ring ${j.n}/${r.world.gates.length} · ${Math.ceil(j.t)}s`; }
    if (r.boss && !r.boss.dead) ui.bossBar.lastChild.firstChild.style.width = Math.max(0, r.boss.hp / r.boss.maxhp * 100) + '%';
    if (ui.commT > 0) { ui.commT -= dt; if (ui.commT <= 0) ui.comm.classList.add('hidden'); }
    // crosshair sits where the lasers go
    const ap = tA.copy(P.pos).addScaledVector(aimDir, 60).project(r.cam); ui.cross.style.left = ((ap.x + 1) / 2 * innerWidth) + 'px'; ui.cross.style.top = ((1 - ap.y) / 2 * innerHeight) + 'px';
    const le = r.lock && !r.lock.dead ? r.lock : null;
    if (le) { const v = tA.copy(le.pos).project(r.cam); if (v.z < 1) ui.lock.style.cssText = `display:block;left:${(v.x * .5 + .5) * innerWidth}px;top:${(-v.y * .5 + .5) * innerHeight}px;--s:${clamp((le.r || 1.5) * 900 / le.pos.distanceTo(r.cam.position), 34, 160)}px`; else ui.lock.style.display = 'none'; } else ui.lock.style.display = 'none';
    ui.cross.classList.toggle('lock', !!le);
    // markers: nests, data cores, boss
    let mi = 0; const M = ui.marks.length;
    for (const pkp of r.pickups) if (mi < M) projMark(ui.marks[mi++], pkp.pos, '💾', 'core', pkp.pos.distanceTo(P.pos));
    if (r.boss && !r.boss.dead && mi < M) projMark(ui.marks[mi++], r.boss.pos, '👾', 'boss', r.boss.pos.distanceTo(P.pos));
    if (r.brain && mi < M) { const g = r.brain.gates[(r.brain.gates.length / 2) | 0]; projMark(ui.marks[mi++], g.pos, '🧠', 'core cur', g.pos.distanceTo(P.pos)); }
    if (r.phase === 'jobs') for (const j of r.jobs) if (j.state !== 'done' && mi < M) { const jp = j.type === 'chase' && j.thief && !j.thief.dead ? j.thief.pos : j.pos; projMark(ui.marks[mi++], tA.copy(jp).add(V3(0, 8, 0)), JOBINFO[j.type][0], 'nest' + (j === r.job ? ' cur' : ''), jp.distanceTo(P.pos)); }
    ui.paints.forEach((el, i) => { const tg = r.paint[i]; if (!tg || tg.dead) { el.style.display = 'none'; return; } const v = tA.copy(tg.pos).project(r.cam); if (v.z > 1) { el.style.display = 'none'; return; } el.style.cssText = `display:block;left:${(v.x * .5 + .5) * innerWidth}px;top:${(-v.y * .5 + .5) * innerHeight}px`; });
    ui.cross.classList.toggle('charged', r.charge >= 1);
    for (; mi < M; mi++) ui.marks[mi].style.display = 'none';
    // altitude gauge
    const gy = r.H.h(P.pos.x, P.pos.z), k = clamp(P.pos.y / 125, 0, 1); ui.alt.lastChild.style.bottom = (k * 100) + '%'; ui.alt.firstChild.style.height = clamp(gy / 125, 0, 1) * 100 + '%';
    // radar
    const c = ui.rctx, hx = Math.cos(P.yaw), hz = Math.sin(P.yaw), sc = 116 / 170; c.clearRect(0, 0, 260, 260);
    c.save(); c.translate(130, 130); c.beginPath(); c.arc(0, 0, 124, 0, 7); c.fillStyle = 'rgba(10,16,48,.62)'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(120,190,255,.7)'; c.stroke(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(120,190,255,.3)'; c.beginPath(); c.arc(0, 0, 62, 0, 7); c.moveTo(0, -124); c.lineTo(0, 124); c.moveTo(-124, 0); c.lineTo(124, 0); c.stroke();
    const dot = (p, col, rad, sq) => { const dx = p.x - P.pos.x, dz = p.z - P.pos.z, fw = dx * hx + dz * hz, rt = -dx * hz + dz * hx; let x = rt * sc, y = -fw * sc; const L = Math.hypot(x, y); if (L > 116) { x *= 116 / L; y *= 116 / L; } c.fillStyle = col; if (sq) c.fillRect(x - rad, y - rad, rad * 2, rad * 2); else { c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill(); } };
    for (const m of SWARM.list) dot(m.p, 'rgba(255,90,210,.8)', 2.6);
    for (const j of r.jobs) if (j.state !== 'done') dot(j.pos, '#' + JOBINFO[j.type][1].toString(16).padStart(6, '0'), 8, true);
    for (const e of r.enemies) if (e.type === 'nest' || e.type === 'lock') continue; else if (e.type !== 'spire' && e.type !== 'plate') dot(e.pos, e.boss ? '#ff3fb0' : '#ff9a3f', e.boss ? 10 : 5);
    for (const pkp of r.pickups) dot(pkp.pos, '#ffe14a', 7);
    c.beginPath(); c.moveTo(0, -11); c.lineTo(8, 9); c.lineTo(0, 5); c.lineTo(-8, 9); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore();
    if (r.state === 'collect' && !GEMS.list.length && !r.endSoon) { r.endSoon = 1; setTimeout(() => run === r && !r.over && finish(true), 900); }
  }

  return { open, start, intro, get run() { return run; } };
})();
function openRide() { RIDE.open(); }
