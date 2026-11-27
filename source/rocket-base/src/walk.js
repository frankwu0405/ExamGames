
/* =========================================================
   WALK · he can switch from the overhead view to walking his own
   character around the island. One action button shows what he can
   do with whatever he is standing next to.
   ========================================================= */
/* the cadet: his walking character (also used for colonists on other planets) */
function makeCadet(suit, { visor = 0x1a2a55, scale = .92 } = {}) {
  const T = THREE, g = new T.Group();
  const m = (geo, c, o = {}) => { const x = new T.Mesh(geo, new T.MeshStandardMaterial({ color: c, roughness: .5, metalness: .1, ...o })); x.castShadow = false; return x; };
  const body = m(new T.CapsuleGeometry(.36, .5, 6, 12), suit); body.position.y = 1.0; g.add(body);
  const belt = m(new T.TorusGeometry(.37, .06, 6, 16), 0xffd23f); belt.rotation.x = Math.PI / 2; belt.position.y = .82; g.add(belt);
  const pack = m(new T.BoxGeometry(.5, .55, .26), 0xdfe4ec, { metalness: .4 }); pack.position.set(0, 1.08, -.36); g.add(pack);
  const head = new T.Group(); head.position.y = 1.72; g.add(head);
  head.add(m(new T.SphereGeometry(.4, 20, 16), 0xf4f6fb, { roughness: .25 }));
  const vz = m(new T.SphereGeometry(.33, 18, 12, 0, Math.PI * 2, 0, Math.PI * .55), visor, { roughness: .1, metalness: .6 }); vz.rotation.x = Math.PI / 2; vz.position.z = .14; head.add(vz);
  const stripe = m(new T.TorusGeometry(.4, .04, 6, 20, Math.PI), suit); stripe.rotation.z = Math.PI / 2; stripe.rotation.y = Math.PI / 2; head.add(stripe);
  const limb = (x, y, len, c) => { const p = new T.Group(); p.position.set(x, y, 0); const l = m(new T.CapsuleGeometry(.12, len, 4, 8), c); l.position.y = -len / 2 - .08; p.add(l); g.add(p); return p; };
  const armL = limb(-.5, 1.3, .42, suit), armR = limb(.5, 1.3, .42, suit), legL = limb(-.18, .62, .4, 0x2a3350), legR = limb(.18, .62, .4, 0x2a3350);
  const sh = new T.Mesh(new T.CircleGeometry(.6, 20), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .04; g.add(sh);
  g.scale.setScalar(scale); return { g, parts: { body, head, armL, armR, legL, legR }, phase: Math.random() * 6 };
}
function poseCadet(c, t, dt, speed, run = 7.5) {
  const k = Math.min(1, speed / run), P = c.parts; c.phase += dt * (4 + k * 9); const s = Math.sin(c.phase) * k;
  P.legL.rotation.x = s * .9; P.legR.rotation.x = -s * .9; P.armL.rotation.x = -s * .8; P.armR.rotation.x = s * .8;
  P.body.position.y = 1.0 + Math.abs(Math.cos(c.phase)) * .06 * k + Math.sin(t * 2) * .012; P.head.position.y = 1.72 + Math.abs(Math.cos(c.phase)) * .06 * k; P.head.rotation.y = Math.sin(t * .6 + c.phase * .1) * .15 * (1 - k);
}
const WALK = (() => {
  const T = THREE; let on = false, av = null, parts = null, btn = null, stickEl = null, cur = null, target = null, phase = 0, speed = 0, camYaw = 0, lastLab = null;
  const pos = new T.Vector3(0, 0, 8), keys = {}, stick = { x: 0, y: 0, id: null, ox: 0, oy: 0 }; let face = 0;
  const coarse = () => { try { return matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window; } catch (e) { return false; } };
  let cad = null;
  function build() { const R = ensureRide(), suit = (PAINTS.find(p => p.id === R.paint) || PAINTS[0]).c; cad = makeCadet(suit); parts = cad.parts; return cad.g; }
  /* what is he standing next to? */
  function nearest() {
    let best = null, bd = 1e9; const add = (x, z, r, a) => { const d = Math.hypot(pos.x - x, pos.z - z) - r; if (d < bd) { bd = d; best = a; } };
    { const sp = HOME.spot(); add(sp.x, sp.z, 3.4, { ic: '🏍', label: 'Fly to a planet', run: () => openTrip() }); }
    for (const p of HUB.places()) { if (HUB.quiet()) continue; if (p.id === 'launch') add(p.x, p.z, 4.2, { ic: '🏍', label: 'Ride', run: () => openRide(), lab: null }); else add(p.x, p.z, 3.2, { ic: '📖', label: p.name || 'Study', run: () => HUB.enter(p.id), lab: p.lab }); }
    for (const c of HUB.crewNow()) add(c.x, c.z, .7, { ic: '💬', label: 'Talk', run: () => HUB.tapCrew(c.id) });
    try { const s = BASE.spots(); for (const b of s.built) add(b.x, b.z, 3.2, b.gems ? { ic: '💎', label: 'Collect ' + b.gems, run: () => BASE.collect(b.p) } : { ic: '👀', label: 'Look', run: () => BASE.info(b.p) });
      for (const f of s.free) add(f.x, f.z, 2.2, { ic: '🏗️', label: 'Build here', run: () => openBuild() }); } catch (e) {}
    return bd < 1.8 ? best : null;
  }
  function blockers() { const out = []; { const sp = HOME.spot(); out.push([sp.x - Math.cos(SHED_A) * 1.2, sp.z - Math.sin(SHED_A) * 1.2, 3.4]); } for (const p of HUB.places()) out.push([p.x, p.z, p.id === 'launch' ? 3.6 : 2.4]); try { for (const b of BASE.spots().built) out.push([b.x, b.z, 2.6]); } catch (e) {} return out; }
  let blk = [], blkT = 0;
  function tick(t, dt) {
    if (!on || !av) return; const idle = document.querySelector('.screen,.ride-menu,.rideui,.build-tray,.overlay,.bt-hint') || STORY_BUSY || CUR || HUB.isBusy();
    btn.classList.toggle('hidden', !!idle || !cur); stickEl && stickEl.classList.toggle('hidden', !!idle);
    if (idle) { speed = 0; pose(t, dt); return; }
    let mx = 0, mz = 0; if (keys.KeyW || keys.ArrowUp) mz += 1; if (keys.KeyS || keys.ArrowDown) mz -= 1; if (keys.KeyA || keys.ArrowLeft) mx -= 1; if (keys.KeyD || keys.ArrowRight) mx += 1;
    if (stick.id != null) { mx = stick.x; mz = stick.y; }
    const c = HUB.ctl(), fx = -Math.cos(c.yaw), fz = -Math.sin(c.yaw); // camera looks from yaw toward the avatar
    let vx = fx * mz + -fz * mx, vz = fz * mz + fx * mx, L = Math.hypot(vx, vz);
    if (L > .08) target = null; else if (target) { vx = target.x - pos.x; vz = target.z - pos.z; L = Math.hypot(vx, vz); if (L < .5) { target = null; L = 0; } }
    const want = L > .08 ? 7.5 * Math.min(1, L) : 0; speed += (want - speed) * Math.min(1, dt * 10);
    if (L > .08) { vx /= L; vz /= L; pos.x += vx * speed * dt; pos.z += vz * speed * dt; const a = Math.atan2(vx, vz); face += Math.atan2(Math.sin(a - face), Math.cos(a - face)) * Math.min(1, dt * 12); }
    blkT -= dt; if (blkT <= 0) { blkT = 1; blk = blockers(); }
    for (const [x, z, r] of blk) { const dx = pos.x - x, dz = pos.z - z, d = Math.hypot(dx, dz) || 1e-3; if (d < r) { pos.x = x + dx / d * r; pos.z = z + dz / d * r; if (target) target = null; } }
    const R = HUB.islandR() - 1.6, d0 = Math.hypot(pos.x, pos.z); if (d0 > R) { pos.x *= R / d0; pos.z *= R / d0; target = null; }
    pos.y = HUB.islandTop(pos.x, pos.z); pose(t, dt);
    const n = nearest(); if ((n && n.label) !== (cur && cur.label)) { cur = n; if (n) { btn.firstChild.textContent = n.ic; btn.lastChild.textContent = n.label; } }
    else if (n) cur = n;
    const lab = cur && cur.lab; if (lab !== lastLab) { if (lastLab) delete lastLab.dataset.near; if (lab) lab.dataset.near = '1'; lastLab = lab; }
  }
  function pose(t, dt) { av.position.copy(pos); av.rotation.y = face; poseCadet(cad, t, dt, speed); }
  const look = new T.Vector3();
  function camFn(dt) {
    const c = HUB.ctl(), cam = HUB.cam(); c.pitch = Math.max(.16, Math.min(.95, c.pitch)); const dist = 11;
    cam.position.set(pos.x + Math.cos(c.yaw) * Math.cos(c.pitch) * dist, pos.y + 1.4 + Math.sin(c.pitch) * dist, pos.z + Math.sin(c.yaw) * Math.cos(c.pitch) * dist);
    cam.lookAt(look.set(pos.x, pos.y + 1.5, pos.z));
  }
  function picker(hits) {
    if (!on) return false; if (document.body.classList.contains('building')) return false;
    const hgt = hits.find(x => x.point && Math.abs(x.point.y) < 1.2 && Math.hypot(x.point.x, x.point.z) < HUB.islandR()) || hits[0];
    if (hgt && hgt.point) { target = new T.Vector3(hgt.point.x, 0, hgt.point.z); const d = Math.hypot(target.x, target.z), R = HUB.islandR() - 1.6; if (d > R) { target.x *= R / d; target.z *= R / d; } SFX.tap(); }
    return true;
  }
  function set(v, quiet) {
    on = v; S.settings.view = v ? 'walk' : 'sky'; save(); document.body.classList.toggle('walking', v);
    if (v) { if (!av) { av = build(); HUB.scene().add(av); } av.visible = true; HUB.ctl().pitch = .42; HUB.ctl().auto = false; HUB.setCamFn(camFn); }
    else { if (av) av.visible = false; HUB.setCamFn(null); btn.classList.add('hidden'); stickEl && stickEl.classList.add('hidden'); if (lastLab) { delete lastLab.dataset.near; lastLab = null; } if (!quiet) HUB.overview(700); }
    $$('.view-btn small').forEach(s => s.textContent = v ? 'Sky view' : 'Walk'); $$('.view-btn span').forEach(s => s.textContent = v ? '🛰️' : '🚶');
  }
  function init() {
    btn = h('button', { class: 'act-btn hidden', onclick: () => { if (cur) { SFX.tap(); cur.run(); } } }, h('span', {}, ''), h('b', {}, '')); document.body.append(btn);
    addEventListener('keydown', e => { if (!on) return; keys[e.code] = true; if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') && cur && !btn.classList.contains('hidden') && !e.repeat && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); btn.click(); } });
    addEventListener('keyup', e => { keys[e.code] = false; });
    if (coarse()) { const knob = h('i'); stickEl = h('div', { class: 'w-stick hidden' }, knob); document.body.append(stickEl);
      stickEl.addEventListener('pointerdown', e => { stick.id = e.pointerId; const r = stickEl.getBoundingClientRect(); stick.ox = r.left + r.width / 2; stick.oy = r.top + r.height / 2; stickEl.setPointerCapture(e.pointerId); mv(e); });
      const mv = e => { if (e.pointerId !== stick.id) return; let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const L = Math.hypot(dx, dy), m = 52; if (L > m) { dx *= m / L; dy *= m / L; } stick.x = dx / m; stick.y = -dy / m; knob.style.transform = `translate(${dx}px,${dy}px)`; };
      stickEl.addEventListener('pointermove', mv); const end = e => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; }; stickEl.addEventListener('pointerup', end); stickEl.addEventListener('pointercancel', end); }
    HUB.addPicker(picker); HUB.onTick(tick);
    set(S.settings.view !== 'sky', true);
  }
  return { init, toggle: () => { SFX.tap(); set(!on); }, set, get on() { return on; }, pos };
})();
