
/* =========================================================
   BUILD YOUR BASE · spend ⭐ (from studying) + 💎 (from Planet Krix)
   on buildings that power up the hoverbike, and grow the island.
   ========================================================= */
const BUILDS = [
  { id: 'drill', name: 'Crystal Drill', ic: '⛏️', star: 10, gem: 0, perk: 'Makes 💎 for you', max: 3, acc: 0x35e7ff },
  { id: 'shield', name: 'Shield Tower', ic: '🛡️', star: 20, gem: 15, perk: 'Bike shield +30', max: 1, acc: 0x3d8bff },
  { id: 'fuel', name: 'Boost Tanks', ic: '⚡', star: 15, gem: 12, perk: 'Boost lasts longer', max: 1, acc: 0xffd23f },
  { id: 'laser', name: 'Laser Lab', ic: '🔫', star: 25, gem: 20, perk: 'Lasers shoot faster', max: 1, acc: 0xff3f5a },
  { id: 'radar', name: 'Radar Dish', ic: '📡', star: 15, gem: 10, perk: 'Bigger 💎 magnet', max: 1, acc: 0x7a5cfa },
  { id: 'hangar', name: 'Bike Hangar', ic: '🏍️', star: 20, gem: 15, perk: 'Your bike lives here', max: 1, acc: 0xff8a3d },
  { id: 'dome', name: 'Green Dome', ic: '🌱', star: 12, gem: 8, perk: 'Plants for the crew', max: 3, acc: 0x3ddc97 },
  { id: 'trees', name: 'Moon Trees', ic: '🌲', star: 4, gem: 2, perk: 'So pretty!', max: 12, acc: 0x3ddc97 },
  { id: 'drone', name: 'Drone Pad', ic: '🤖', star: 35, gem: 30, perk: 'A helper drone flies with you', max: 1, lvl: 2, acc: 0x3ddc97 },
  { id: 'statue', name: 'Hero Statue', ic: '🏆', star: 45, gem: 45, perk: 'A gold statue of you!', max: 1, lvl: 3, acc: 0xffd23f },
];
const LAND = [null, null, { star: 30, gem: 25 }, { star: 60, gem: 50 }];
/* one currency: building prices are crystals only (old star price folded in) */
[...BUILDS, ...LAND.filter(Boolean)].forEach(d => { d.gem += d.star; d.star = 0; });
const DRILL_EVERY = 4 * 60 * 1000, DRILL_CAP = 12;
function addGems(n) { S.gems = Math.max(0, (S.gems || 0) + n); save(); updateHUD(); }
const bcount = id => (S.base.items || []).filter(x => x.id === id).length;

const BASE = (() => {
  const T = THREE;
  const RINGS = [null, { r: 19.6, n: 10, off: .16 }, { r: 25.8, n: 12, off: 0 }, { r: 31.8, n: 14, off: .11 }];
  const plotPos = key => { const [ri, i] = key.split('-').map(Number), R = RINGS[ri], a = R.off + i / R.n * Math.PI * 2; return new T.Vector3(Math.cos(a) * R.r, 0, Math.sin(a) * R.r); };
  const NEAR_SHED = new Set(['2-1']); // kept clear for the hoverbike shed
  const allPlots = () => { const out = []; for (let ri = 1; ri <= HUB.level(); ri++) for (let i = 0; i < RINGS[ri].n; i++) if (!NEAR_SHED.has(ri + '-' + i)) out.push(ri + '-' + i); return out; };
  const used = () => new Set((S.base.items || []).map(x => x.p));
  const objs = {}; // plot → { g, id, u }
  let scene = null, markers = [], placing = null, tray = null, ready = false;

  /* ---------- models ---------- */
  const std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .45, metalness: .2, ...o });
  const glow = (c, i = 1.6) => new T.MeshStandardMaterial({ color: 0x111122, emissive: c, emissiveIntensity: i, roughness: .3 });
  function shadows(g) { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; }
  function model(id) {
    const g = new T.Group(), u = {}, A = (n, o) => { const m = ASSET.get(n, o); g.add(m); return m; }, def = BUILDS.find(b => b.id === id);
    switch (id) {
      case 'drill': { A('k_rock_crystalsLargeA', { size: 3.6 }); const fr = A('k_structure_detailed', { size: 2.3, accent: def.acc }); fr.position.set(.2, .9, .1);
        const bit = new T.Mesh(new T.ConeGeometry(.35, 1.4, 8), std(0xdfe4ec, { metalness: .8, roughness: .25 })); bit.rotation.x = Math.PI; bit.position.set(.2, 2.6, .1); g.add(bit); u.bit = bit;
        const c = new T.Mesh(new T.OctahedronGeometry(.45, 0), glow(0x35e7ff, 2)); c.position.set(.2, 4.1, .1); g.add(c); u.gemTop = c; break; }
      case 'shield': { A('k_machine_generatorLarge', { size: 3.4, accent: def.acc }); const d = new T.Mesh(new T.SphereGeometry(2.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhysicalMaterial({ color: 0x6fb0ff, emissive: 0x2a5aff, emissiveIntensity: .35, transparent: true, opacity: .22, roughness: .05, clearcoat: 1, depthWrite: false, side: T.DoubleSide })); g.add(d); u.dome = d; break; }
      case 'laser': { A('k_platform_large', { size: 4 }); const t = A('k_turret_double', { size: 3, accent: def.acc }); t.position.y = .45; u.spin = t; break; }
      case 'fuel': { const a = A('k_machine_barrelLarge', { size: 2.4, accent: def.acc }); a.position.set(-1, 0, 0); const b = A('k_machine_barrelLarge', { size: 2.1, accent: def.acc }); b.position.set(1.2, 0, .4); const p = new T.Mesh(new T.CylinderGeometry(.16, .16, 2.4, 10), std(0x9aa4b6, { metalness: .7 })); p.rotation.z = Math.PI / 2; p.position.set(.1, 1.6, .2); g.add(p); break; }
      case 'radar': { const d = A('k_satelliteDish_large', { size: 4.2, accent: def.acc }); u.spin = d; const l = new T.Mesh(new T.SphereGeometry(.18, 10, 8), glow(0xff3f5a, 3)); l.position.y = 4.4; g.add(l); u.blink = l; break; }
      case 'drone': { A('k_platform_large', { size: 4 }); const dr = new T.Group(); dr.position.y = 2.4; g.add(dr); const b = new T.Mesh(new T.SphereGeometry(.6, 20, 14), std(0xf2f4f8, { metalness: .5, roughness: .25 })); dr.add(b);
        const eye = new T.Mesh(new T.SphereGeometry(.25, 12, 10), glow(0x3ddc97, 2.4)); eye.position.z = .5; dr.add(eye); const r = new T.Mesh(new T.TorusGeometry(.95, .07, 8, 30), glow(0x35e7ff, 1.8)); r.rotation.x = Math.PI / 2; dr.add(r); u.drone = dr; break; }
      case 'hangar': { A('k_hangar_largeA', { size: 4.8, accent: def.acc }); try { const R = ensureRide(), bk = BIKE.build({ paint: (PAINTS.find(p => p.id === R.paint) || PAINTS[0]).c, laser: (LASERS.find(p => p.id === R.laser) || LASERS[0]).c, name: S.name }); bk.root.scale.setScalar(.62); bk.root.position.set(0, .7, 2.6); bk.root.rotation.y = Math.PI; g.add(bk.root); u.bike = bk; } catch (e) {} break; }
      case 'dome': { const d = A('k_hangar_roundGlass', { size: 4.2, accent: def.acc }); d.traverse(o => { if (o.isMesh && o.material.name === 'dark') o.material = new T.MeshPhysicalMaterial({ color: 0xa8fff0, transparent: true, opacity: .28, roughness: .05, clearcoat: 1, depthWrite: false }); });
        [['n_tree_oak', -.7, .2, 1.6], ['n_tree_fat', .8, -.3, 1.4], ['n_bush_large', .2, .9, .8], ['n_flower_red', -.2, -.8, .6]].forEach(([n, x, z, s]) => { const m = ASSET.get(n, { size: s }); m.position.set(x, .25, z); g.add(m); }); break; }
      case 'trees': { [['n_tree_pine', -1, -.6, 3], ['n_tree_oak', 1, -.2, 2.4], ['n_tree_fat', -.1, 1.1, 2], ['n_bush_large', 1.3, 1.2, .9], ['n_flower_red', -1.3, .9, .6], ['n_mushroom_red', .4, -1.3, .6]].forEach(([n, x, z, s]) => { const m = ASSET.get(n, { size: s }); m.position.set(x, 0, z); m.rotation.y = Math.random() * 6; g.add(m); }); break; }
      case 'statue': { const ped = new T.Mesh(new T.CylinderGeometry(1.6, 1.9, 1.4, 8), std(0xe8e4f4, { roughness: .35 })); ped.position.y = .7; g.add(ped); const rim = new T.Mesh(new T.TorusGeometry(1.62, .08, 8, 8), std(0xffd23f, { metalness: 1, roughness: .2 })); rim.rotation.x = Math.PI / 2; rim.position.y = 1.4; g.add(rim);
        try { const bk = BIKE.build({ paint: 0xffd23f, laser: 0xffd23f, name: S.name }), gold = std(0xffc94a, { metalness: 1, roughness: .22 }); bk.root.traverse(o => { if (o.isMesh) { if (o.material.blending === T.AdditiveBlending || o.isSprite) o.visible = false; else o.material = gold; } if (o.isSprite || o.isPoints || o.isLight) o.visible = false; }); bk.root.scale.setScalar(.75); bk.root.position.y = 2.6; bk.root.rotation.set(-.35, .6, .15); g.add(bk.root); } catch (e) {} break; }
    }
    shadows(g); if (u.bike) { u.bike.update(.016, { speed01: 0 }, 0); delete u.bike; }
    bakeStatic(g, Object.values(u).filter(x => x && x.isObject3D));
    return { g, u };
  }

  /* ---------- placing in the world ---------- */
  function spawn(item, anim) {
    const P = plotPos(item.p), { g, u } = model(item.id); g.position.copy(P); g.position.y = HUB.islandTop(P.x, P.z); g.rotation.y = -Math.atan2(P.z, P.x) - Math.PI / 2;
    g.traverse(o => { o.userData.bld = item.p; }); scene.add(g); const o = { g, id: item.id, u, item, grow: anim ? 0 : 1 }; objs[item.p] = o;
    if (item.id === 'drill') { const b = h('button', { class: 'gem-bubble hidden', onclick: e => { e.stopPropagation(); collect(item.p); } }, '💎', h('span', {}, '')); $('#labels').append(b); o.bub = b; }
    const SC = 1.35; o.sc = SC; g.scale.setScalar(SC);
    if (anim) { g.scale.setScalar(.01); dust(P); }
    return o;
  }
  function dust(P) {
    const n = 40, geo = new T.BufferGeometry(), pos = new Float32Array(n * 3), v = [];
    for (let i = 0; i < n; i++) { pos.set([P.x, .3, P.z], i * 3); const a = Math.random() * 6.28; v.push(new T.Vector3(Math.cos(a) * (2 + Math.random() * 3), 1 + Math.random() * 3, Math.sin(a) * (2 + Math.random() * 3))); }
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xe8e2ff, size: 1.4, map: dotTex(), transparent: true, opacity: .9, depthWrite: false })); scene.add(pts); puffs.push({ pts, v, life: 1 });
  }
  const puffs = []; let _dt = null;
  function dotTex() { if (_dt) return _dt; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (_dt = new T.CanvasTexture(cv)); }
  function drillGems(p) { const last = (S.base.drill || {})[p] || Date.now(); return Math.min(DRILL_CAP, Math.floor((Date.now() - last) / DRILL_EVERY)); }
  function collect(p) {
    const n = drillGems(p); if (!n) { SFX.no(); return; }
    S.base.drill[p] = Date.now() - ((Date.now() - S.base.drill[p]) % DRILL_EVERY) * (n >= DRILL_CAP ? 0 : 1); addGems(n);
    SND.play('gem', .6) || SFX.coin(); flash(`+${n} 💎`); const o = objs[p]; if (o) { o.pop = 1; dust(o.g.position); }
  }
  function tick(t, dt) {
    const tmp = new T.Vector3();
    for (const [p, o] of Object.entries(objs)) { const u = o.u;
      if (o.grow < 1) { HUB.shadowDirty(); o.grow = Math.min(1, o.grow + dt * 1.1); const k = o.grow, e = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); o.g.scale.setScalar(Math.max(.01, e) * o.sc); }
      if (o.pop > 0) { o.pop = Math.max(0, o.pop - dt * 3); o.g.scale.setScalar(o.sc * (1 + Math.sin(o.pop * Math.PI) * .12)); }
      if (u.bit) { u.bit.position.y = 2.3 + Math.abs(Math.sin(t * 2)) * .5; u.bit.rotation.y = t * 9; u.gemTop.rotation.y = t * 1.5; u.gemTop.position.y = 4.1 + Math.sin(t * 2) * .12; }
      if (u.dome) u.dome.material.opacity = .18 + Math.sin(t * 2) * .06;
      if (u.spin) u.spin.rotation.y = o.id === 'radar' ? t * .5 : Math.sin(t * .4) * 1.2;
      if (u.blink) u.blink.visible = Math.sin(t * 5) > 0;
      if (u.drone) { u.drone.position.y = 2.4 + Math.sin(t * 2.2) * .25; u.drone.rotation.y = Math.sin(t * .7) * 1.4; }
      if (o.bub) { const n = drillGems(p); tmp.copy(o.g.position); tmp.y += 5.2; tmp.project(HUB.cam()); const vis = n > 0 && tmp.z < 1 && !document.querySelector('.screen,.ride-menu,.rideui') && !placing;
        o.bub.classList.toggle('hidden', !vis); if (vis) { o.bub.style.left = ((tmp.x + 1) / 2 * innerWidth) + 'px'; o.bub.style.top = ((1 - tmp.y) / 2 * innerHeight) + 'px'; o.bub.lastChild.textContent = n; o.bub.classList.toggle('full', n >= DRILL_CAP); } }
    }
    for (let i = puffs.length - 1; i >= 0; i--) { const b = puffs[i]; b.life -= dt * 1.1; const pa = b.pts.geometry.attributes.position; for (let k = 0; k < b.v.length; k++) { b.v[k].y -= dt * 3; pa.array[k * 3] += b.v[k].x * dt; pa.array[k * 3 + 1] = Math.max(.1, pa.array[k * 3 + 1] + b.v[k].y * dt); pa.array[k * 3 + 2] += b.v[k].z * dt; } pa.needsUpdate = true; b.pts.material.opacity = Math.max(0, b.life); if (b.life <= 0) { scene.remove(b.pts); b.pts.geometry.dispose(); puffs.splice(i, 1); } }
    markers.forEach((m, i) => { m.ring.scale.setScalar(1 + Math.sin(t * 4 + i) * .08); m.beam.material.opacity = .25 + Math.sin(t * 3 + i) * .1; });
  }

  /* ---------- glowing plot markers while placing ---------- */
  function showMarkers(on) {
    markers.forEach(m => { scene.remove(m.g); }); markers = [];
    if (!on) return; const u = used();
    for (const p of allPlots()) { if (u.has(p)) continue; const P = plotPos(p), g = new T.Group(); g.position.set(P.x, HUB.islandTop(P.x, P.z) + .08, P.z);
      const ring = new T.Mesh(new T.RingGeometry(1.5, 2, 40), new T.MeshBasicMaterial({ color: 0x7affe0, transparent: true, opacity: .9, side: T.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; g.add(ring);
      const fill = new T.Mesh(new T.CircleGeometry(1.5, 40), new T.MeshBasicMaterial({ color: 0x35e7ff, transparent: true, opacity: .18, depthWrite: false })); fill.rotation.x = -Math.PI / 2; g.add(fill);
      const beam = new T.Mesh(new T.CylinderGeometry(1.5, 1.7, 7, 32, 1, true), new T.MeshBasicMaterial({ color: 0x35e7ff, transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); beam.position.y = 3.5; g.add(beam);
      const plus = HUB.halo(0x9ffff0, 2.2, .9); plus.position.y = .6; g.add(plus);
      g.traverse(o => o.userData.plot = p); scene.add(g); markers.push({ g, ring, beam, p }); }
  }
  function picker(hits) {
    if (placing) { const hit = hits.find(x => x.object.userData.plot); if (hit) { place(hit.object.userData.plot); return true; } return false; }
    const hb = hits.find(x => x.object.userData.bld); if (hb) { info(hb.object.userData.bld); return true; }
    return false;
  }
  function info(p) {
    const o = objs[p]; if (!o) return; const d = BUILDS.find(b => b.id === o.id); SFX.tap();
    if (o.id === 'drill' && drillGems(p)) { collect(p); return; }
    const pos = o.g.position.clone(); pos.y += 4.5; pos.project(HUB.cam());
    document.querySelectorAll('.bld-pop').forEach(x => x.remove());
    const pop = h('div', { class: 'bld-pop', style: { left: ((pos.x + 1) / 2 * innerWidth) + 'px', top: ((1 - pos.y) / 2 * innerHeight) + 'px' } }, h('b', {}, d.ic + ' ' + d.name), h('span', {}, o.id === 'drill' ? `Next 💎 soon` : d.perk));
    document.body.append(pop); setTimeout(() => pop.remove(), 2600);
  }

  /* ---------- the build tray ---------- */
  let thumbR = null; const thumbs = {};
  function thumb(id) {
    if (thumbs[id]) return thumbs[id];
    try { if (!thumbR) { thumbR = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); thumbR.setSize(220, 180); thumbR.setPixelRatio(1); thumbR.outputEncoding = T.sRGBEncoding; thumbR.toneMapping = T.ACESFilmicToneMapping; thumbR.toneMappingExposure = 1.1; }
      const sc = new T.Scene(); sc.environment = HUB.scene().environment; sc.add(new T.HemisphereLight(0xdde4ff, 0x554488, .6)); const dl = new T.DirectionalLight(0xfff0dd, 1.6); dl.position.set(5, 9, 6); sc.add(dl);
      const { g } = model(id); sc.add(g); const box = new T.Box3().setFromObject(g), c = box.getCenter(new T.Vector3()), s = box.getSize(new T.Vector3()).length();
      const cm = new T.PerspectiveCamera(30, 220 / 180, .1, 200); cm.position.set(c.x + s * .9, c.y + s * .62, c.z + s * 1.25); cm.lookAt(c); thumbR.render(sc, cm); thumbs[id] = thumbR.domElement.toDataURL('image/png');
    } catch (e) { thumbs[id] = ''; }
    return thumbs[id];
  }
  const cost = (st, gm) => h('span', { class: 'cost' }, st ? h('i', { class: 'c-star' + (S.stars >= st ? '' : ' short') }, '⭐' + st) : null, gm ? h('i', { class: 'c-gem' + ((S.gems || 0) >= gm ? '' : ' short') }, '💎' + gm) : null);
  function openTray() {
    if (STORY_BUSY || CUR || !ready) { if (!ready) flash('Loading…'); return; }
    audioInit(); SFX.tap(); closeTray(true);
    const lvl = HUB.level(), next = LAND[lvl + 1];
    const cards = h('div', { class: 'bt-cards' });
    for (const d of BUILDS) {
      const n = bcount(d.id), lockedLvl = d.lvl && lvl < d.lvl, full = n >= d.max, afford = S.stars >= d.star && (S.gems || 0) >= d.gem;
      const card = h('button', { class: 'bt-card' + (lockedLvl ? ' locked' : '') + (full ? ' full' : '') + (!afford && !lockedLvl && !full ? ' poor' : ''), onclick: () => pick(d) },
        h('img', { src: thumb(d.id), alt: '' }), h('b', {}, d.name), h('small', {}, d.perk),
        lockedLvl ? h('span', { class: 'cost' }, h('i', { class: 'c-lock' }, '🏝 Island ' + d.lvl)) : full ? h('span', { class: 'cost' }, h('i', { class: 'c-ok' }, '✔ Built')) : cost(d.star, d.gem));
      cards.append(card);
    }
    const land = next ? h('button', { class: 'bt-land', onclick: expand }, h('span', { class: 'bl-ic' }, '🏝️'), h('span', {}, h('b', {}, 'Bigger island'), cost(next.star, next.gem))) : h('div', { class: 'bt-land max' }, '🏝️ Biggest island!');
    tray = h('div', { class: 'build-tray' },
      h('div', { class: 'bt-top' }, h('div', { class: 'bt-res' }, h('span', { class: 'chip gem' }, '💎 ', S.gems || 0)), land, h('button', { class: 'bt-x', 'aria-label': 'Close', onclick: () => { SFX.tap(); closeTray(); } }, '✕')), cards);
    if (thumbR) { try { thumbR.dispose(); thumbR.forceContextLoss(); } catch (e) {} thumbR = null; }
    document.body.append(tray); document.body.classList.add('building'); hudShow(false); HUB.lock(true);
    HUB.fly({ yaw: HUB.ctl().yaw, pitch: .78, dist: [0, 48, 56, 66][lvl], tx: 0, ty: 0, tz: 4 }, 800);
  }
  function closeTray(keepView) { if (tray) { tray.remove(); tray = null; } document.querySelector('.bt-hint') && document.querySelector('.bt-hint').remove(); placing = null; showMarkers(false); if (!keepView) { document.body.classList.remove('building'); hudShow(true); HUB.lock(false); HUB.overview(800); } }
  function pick(d) {
    const lvl = HUB.level(); if (d.lvl && lvl < d.lvl) { SFX.no(); flash('Make your island bigger first! 🏝'); return; }
    if (bcount(d.id) >= d.max) { SFX.no(); flash('Already built! ✔'); return; }
    if (S.stars < d.star) { SFX.no(); flash(`Need ${d.star - S.stars} more ⭐ — study to earn them!`); return; }
    if ((S.gems || 0) < d.gem) { SFX.no(); flash(`Need ${d.gem - (S.gems || 0)} more 💎 — ride to Planet Krix!`); return; }
    if (allPlots().every(p => used().has(p))) { SFX.no(); flash('No room! Make the island bigger 🏝'); return; }
    SFX.tap(); placing = d; if (tray) tray.style.display = 'none'; showMarkers(true);
    const hint = h('div', { class: 'bt-hint' }, h('span', {}, d.ic), h('b', {}, 'Tap a glowing spot'), h('button', { class: 'btn small panel', onclick: () => { placing = null; showMarkers(false); hint.remove(); if (tray) tray.style.display = ''; SFX.tap(); } }, '✕'));
    document.body.append(hint);
  }
  function place(p) {
    const d = placing; if (!d || used().has(p)) return; placing = null; showMarkers(false); document.querySelector('.bt-hint') && document.querySelector('.bt-hint').remove();
    addStars(-d.star); if (d.gem) addGems(-d.gem);
    const item = { id: d.id, p, t: Date.now() }; S.base.items.push(item); if (d.id === 'drill') { S.base.drill = S.base.drill || {}; S.base.drill[p] = Date.now() - DRILL_EVERY * 2; } save();
    spawn(item, true); SND.play('level_up', .55) || SFX.win(); HUB.crewCheer(2.5);
    const P = plotPos(p); HUB.focusAt(new T.Vector3(P.x, 1, P.z), 16).then(() => setTimeout(() => { bolt(firstLine(d), { ms: 3200 }); if (tray) { tray.remove(); tray = null; } openTray(); }, 1100));
  }
  const firstLine = d => ({ drill: 'A Crystal Drill! Tap it when you see 💎.', shield: 'Shield Tower online! Your bike is tougher now.', fuel: 'Boost Tanks full! Boost goes longer.', laser: 'Laser Lab ready! Pew pew, faster!', radar: 'Radar up! Crystals fly to you from farther away.', hangar: 'Your hoverbike has a home!', dome: 'A Green Dome! The crew loves plants.', trees: 'Trees on the Moon! So pretty.', drone: 'Drone Pad! A helper drone will fly with you on Krix.', statue: 'A gold statue of YOU! Legend!' })[d.id];
  function expand() {
    const lvl = HUB.level(), c = LAND[lvl + 1]; if (!c) return;
    if (S.stars < c.star || (S.gems || 0) < c.gem) { SFX.no(); flash(S.stars < c.star ? `Need ${c.star - S.stars} more ⭐` : `Need ${c.gem - (S.gems || 0)} more 💎`); return; }
    addStars(-c.star); addGems(-c.gem); S.base.lvl = lvl + 1; save(); closeTray(true);
    SFX.boom && SFX.boom(); SND.play('big_kill', .5);
    HUB.fly({ yaw: HUB.ctl().yaw + .6, pitch: .55, dist: [0, 0, 64, 74][lvl + 1], tx: 0, ty: -2, tz: 0 }, 900).then(() => {
      HUB.setLevel(lvl + 1); respawnAll(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, R = HUB.islandR() - 3; setTimeout(() => dust(new T.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R)), i * 60); }
      HUB.crewCheer(3); bolt('The island grew! More room to build!', { ms: 3000 }); setTimeout(openTray, 1600);
    });
  }
  function respawnAll() { HUB.shadowDirty(); Object.values(objs).forEach(o => { scene.remove(o.g); o.bub && o.bub.remove(); }); for (const k in objs) delete objs[k]; (S.base.items || []).forEach(it => spawn(it, false)); }

  /* ---------- perks for the hoverbike ---------- */
  function perks() {
    const has = id => bcount(id) > 0;
    return { shield: has('shield') ? 130 : 100, fire: has('laser') ? .075 : .105, boostDrain: has('fuel') ? 18 : 30, magnet: has('radar') ? 18 : 10, drone: has('drone'), list: BUILDS.filter(b => ['shield', 'laser', 'fuel', 'radar', 'drone'].includes(b.id)).map(b => ({ ic: b.ic, on: has(b.id), name: b.name })) };
  }

  function init() {
    S.base = Object.assign({ lvl: 1, items: [], drill: {} }, S.base || {}); if (S.gems == null) S.gems = 0;
    scene = HUB.scene(); HUB.addPicker(picker); HUB.onTick(tick);
    HUB.onAssets(() => { if (S.base.lvl > 1) HUB.setLevel(S.base.lvl); respawnAll(); ready = true; S.base.seen = 1; try { HUB.krixHeal(Object.keys(ensureRide().done || {}).length / SORTIES.length); } catch (e) {} });
  }
  return { init, openTray, closeTray, perks, collect, get ready() { return ready; }, spots: () => ({ built: Object.values(objs).map(o => ({ p: o.item.p, id: o.id, x: o.g.position.x, z: o.g.position.z, gems: o.id === 'drill' ? drillGems(o.item.p) : 0 })), free: allPlots().filter(p => !used().has(p)).map(p => { const v = plotPos(p); return { p, x: v.x, z: v.z }; }) }), info: p => info(p),
    debug: { objs, plotPos, allPlots, place: p => place(p), pick } };
})();
function openBuild() { BASE.openTray(); }
