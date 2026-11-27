
/* =========================================================
   GLITCH STORM · particles, laser bolts, Glitch enemies, bosses
   ========================================================= */
const RFX = (() => {
  const T = THREE, N = 2800;
  let pts, geo, mat, P, V, C, SZ, LF, MX, GR, DR, cur = 0, scene, flashLight, waves = [], uScale = { value: 600 };
  const tmpC = new T.Color();
  function init(sc) {
    scene = sc; P = new Float32Array(N * 3); V = new Float32Array(N * 3); C = new Float32Array(N * 4); SZ = new Float32Array(N); LF = new Float32Array(N); MX = new Float32Array(N); GR = new Float32Array(N); DR = new Float32Array(N);
    geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('color', new T.BufferAttribute(C, 4)); geo.setAttribute('size', new T.BufferAttribute(SZ, 1));
    mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uScale },
      vertexShader: 'attribute vec4 color;attribute float size;varying vec4 vC;uniform float uScale;void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(size*uScale/max(.1,-mv.z),0.,180.);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=clamp(1.-d,0.,1.);a=a*a*(.6+.4*(1.-d));gl_FragColor=vec4(vC.rgb*a*vC.a,a*vC.a);}' });
    pts = new T.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
    flashLight = new T.PointLight(0xffa860, 0, 90, 1.8); scene.add(flashLight);
    const sg = new T.SphereGeometry(1, 20, 14);
    for (let i = 0; i < 8; i++) { const m = new T.Mesh(sg, new T.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.BackSide })); m.visible = false; scene.add(m); waves.push({ m, t: 1, d: .5, s: 1 }); }
    cur = 0; LF.fill(0);
  }
  function emit(x, y, z, vx, vy, vz, col, size, life, grav = 0, drag = 0, a = 1) {
    const i = cur; cur = (cur + 1) % N; tmpC.set(col);
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; V[i * 3] = vx; V[i * 3 + 1] = vy; V[i * 3 + 2] = vz;
    C[i * 4] = tmpC.r; C[i * 4 + 1] = tmpC.g; C[i * 4 + 2] = tmpC.b; C[i * 4 + 3] = a; SZ[i] = size; LF[i] = MX[i] = life; GR[i] = grav; DR[i] = drag;
  }
  const rnd = () => Math.random() * 2 - 1;
  function burst(p, n, col, speed, size, life, grav = 0, drag = 1.2) { for (let i = 0; i < n; i++) { const d = new T.Vector3(rnd(), rnd(), rnd()).normalize().multiplyScalar(speed * (.3 + Math.random() * .7)); emit(p.x, p.y, p.z, d.x, d.y, d.z, col, size * (.5 + Math.random() * .8), life * (.5 + Math.random() * .6), grav, drag); } }
  function spark(p, n, col, dir, speed) { for (let i = 0; i < n; i++) emit(p.x, p.y, p.z, (dir.x + rnd() * .7) * speed * Math.random(), (dir.y + rnd() * .7) * speed * Math.random(), (dir.z + rnd() * .7) * speed * Math.random(), col, .35 + Math.random() * .4, .25 + Math.random() * .35, 14, 1.5); }
  function wave(p, scale, col, dur = .5) { const w = waves.find(x => x.t >= 1) || waves[0]; w.t = 0; w.d = dur; w.s = scale; w.m.position.copy(p); w.m.material.color.set(col); w.m.visible = true; }
  function explode(p, scale = 1, col = 0xffa040) {
    burst(p, 46 * Math.min(2, scale), 0xfff1c0, 34 * scale, 1.3 * scale, .55, 0, 1.6);
    burst(p, 34 * Math.min(2, scale), col, 22 * scale, 2.2 * scale, .9, -3, 1.2);
    burst(p, 18, 0xff3a20, 12 * scale, 3 * scale, 1.1, 0, 1.4);
    for (let i = 0; i < 16 * scale; i++) emit(p.x, p.y, p.z, rnd() * 28 * scale, Math.random() * 22 * scale, rnd() * 28 * scale, 0xffd9a0, .45, 1.1, 18, .6);
    wave(p, 7 * scale, col, .5); flashLight.position.copy(p); flashLight.color.set(col); flashLight.intensity = Math.max(flashLight.intensity, 90 * scale);
  }
  function update(dt, cam, viewH) {
    uScale.value = viewH * .5 / Math.tan(cam.fov * Math.PI / 360);
    for (let i = 0; i < N; i++) {
      if (LF[i] <= 0) { C[i * 4 + 3] = 0; continue; }
      LF[i] -= dt; const k = Math.max(0, LF[i] / MX[i]);
      V[i * 3 + 1] -= GR[i] * dt; const dr = Math.max(0, 1 - DR[i] * dt); V[i * 3] *= dr; V[i * 3 + 1] *= dr; V[i * 3 + 2] *= dr;
      P[i * 3] += V[i * 3] * dt; P[i * 3 + 1] += V[i * 3 + 1] * dt; P[i * 3 + 2] += V[i * 3 + 2] * dt; C[i * 4 + 3] = k;
    }
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = geo.attributes.size.needsUpdate = true;
    for (const w of waves) { if (w.t >= 1) { w.m.visible = false; continue; } w.t += dt / w.d; const e = 1 - Math.pow(1 - Math.min(1, w.t), 3); w.m.scale.setScalar(.4 + e * w.s); w.m.material.opacity = (1 - Math.min(1, w.t)) * .55; }
    flashLight.intensity *= Math.max(0, 1 - dt * 9);
  }
  function dispose() { if (pts) { scene.remove(pts); geo.dispose(); mat.dispose(); } waves.forEach(w => { scene.remove(w.m); w.m.material.dispose(); }); waves = []; if (flashLight) scene.remove(flashLight); }
  return { init, emit, burst, spark, explode, wave, update, dispose };
})();

/* ---------- laser bolts (player) + plasma (enemy), drawn as instanced meshes ---------- */
const BOLTS = (() => {
  const T = THREE, NP = 90, NE = 80;
  let pCore, pGlow, eCore, eGlow, scene; const P = [], Ee = []; const d = new T.Object3D(), up = new T.Vector3(0, 1, 0), q = new T.Quaternion();
  function init(sc, laserCol) {
    scene = sc; P.length = 0; Ee.length = 0;
    const cg = new T.CylinderGeometry(.05, .05, 2.6, 6), gg = new T.CylinderGeometry(.22, .22, 3.3, 10); cg.rotateX(Math.PI / 2); gg.rotateX(Math.PI / 2);
    pCore = new T.InstancedMesh(cg, new T.MeshBasicMaterial({ color: 0xffffff }), NP); pGlow = new T.InstancedMesh(gg, new T.MeshBasicMaterial({ color: laserCol, transparent: true, opacity: .75, blending: T.AdditiveBlending, depthWrite: false }), NP);
    const sg = new T.SphereGeometry(.45, 12, 10), sg2 = new T.SphereGeometry(1.0, 12, 10);
    eCore = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ color: 0xffffff }), NE); eGlow = new T.InstancedMesh(sg2, new T.MeshBasicMaterial({ color: 0xff3fb0, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false }), NE);
    for (const m of [pCore, pGlow, eCore, eGlow]) { m.frustumCulled = false; m.count = 0; m.renderOrder = 4; scene.add(m); }
  }
  function setColor(c) { pGlow.material.color.setHex(c); }
  function firePlayer(pos, dir, speed = 170, dmg = 1, tg = null) { if (P.length >= NP) P.shift(); P.push({ p: pos.clone(), v: dir.clone().multiplyScalar(speed), life: tg ? 2.2 : 1.1, dmg, tg }); }
  function fireEnemy(pos, dir, speed = 44, dmg = 8, col = 0xff3fb0, size = 1, homing = 0) { if (Ee.length >= NE) Ee.shift(); Ee.push({ p: pos.clone(), v: dir.clone().multiplyScalar(speed), life: 5, dmg, size, homing, col }); }
  const tmp = new T.Vector3();
  function update(dt, ctx) {
    // player bolts
    for (let i = P.length - 1; i >= 0; i--) {
      const b = P[i], from = b.p.clone(); if (b.tg) { if (b.tg.dead) b.tg = null; else { const want = tmp.copy(b.tg.pos || b.tg.p).sub(b.p).normalize().multiplyScalar(b.v.length()); b.v.lerp(want, Math.min(1, 9 * dt)); } }
      b.p.addScaledVector(b.v, dt); b.life -= dt;
      let hit = false; const gy = ctx.H.h(b.p.x, b.p.z);
      if (b.p.y < gy + .3) { RFX.spark(b.p, 8, 0xffd9a0, new T.Vector3(0, 1, 0), 12); hit = true; }
      else for (const e of ctx.enemies) { if (e.dead || e.untargetable) continue;
        const seg = tmp.copy(b.p).sub(from), L = seg.length() || 1e-6, t = Math.max(0, Math.min(1, e.pos.clone().sub(from).dot(seg) / (L * L))), cp = from.clone().addScaledVector(seg, t);
        if (cp.distanceTo(e.pos) < e.r + .5) { ctx.damage(e, b.dmg, cp); hit = true; break; } }
      if (!hit && SWARM.hit(from, b.p)) hit = true;
      if (hit || b.life <= 0) P.splice(i, 1);
    }
    // enemy plasma
    for (let i = Ee.length - 1; i >= 0; i--) {
      const b = Ee[i]; if (b.homing) { const want = ctx.player.pos.clone().sub(b.p).normalize().multiplyScalar(b.v.length()); b.v.lerp(want, Math.min(1, b.homing * dt)); }
      b.p.addScaledVector(b.v, dt); b.life -= dt; let gone = b.life <= 0;
      if (b.p.y < ctx.H.h(b.p.x, b.p.z) + .3) { RFX.burst(b.p, 8, b.col, 8, .8, .35); gone = true; }
      else if (b.p.distanceTo(ctx.player.pos) < 1.9 + b.size * .5) { ctx.hurt(b.dmg, b.p); RFX.burst(b.p, 14, b.col, 14, 1.1, .45); gone = true; }
      else if (ctx.player.bolts && Math.random() < dt * 14) RFX.emit(b.p.x, b.p.y, b.p.z, 0, 0, 0, b.col, 1.2 * b.size, .3, 0, 0);
      if (gone) Ee.splice(i, 1);
    }
    let n = 0; for (const b of P) { d.position.copy(b.p); q.setFromUnitVectors(new T.Vector3(0, 0, 1), tmp.copy(b.v).normalize()); d.quaternion.copy(q); d.scale.set(1, 1, 1); d.updateMatrix(); pCore.setMatrixAt(n, d.matrix); pGlow.setMatrixAt(n, d.matrix); n++; }
    pCore.count = pGlow.count = n; pCore.instanceMatrix.needsUpdate = pGlow.instanceMatrix.needsUpdate = true;
    n = 0; for (const b of Ee) { d.position.copy(b.p); d.quaternion.identity(); d.scale.setScalar(b.size * (.9 + .15 * Math.sin(ctx.t * 30 + n))); d.updateMatrix(); eCore.setMatrixAt(n, d.matrix); eGlow.setMatrixAt(n, d.matrix); n++; }
    eCore.count = eGlow.count = n; eCore.instanceMatrix.needsUpdate = eGlow.instanceMatrix.needsUpdate = true;
  }
  function clearEnemy() { Ee.length = 0; }
  function dispose() { for (const m of [pCore, pGlow, eCore, eGlow]) { if (!m) continue; scene.remove(m); m.geometry.dispose(); m.material.dispose(); } }
  return { init, setColor, firePlayer, fireEnemy, update, clearEnemy, dispose, get enemyCount() { return Ee.length; } };
})();

/* ---------- Glitch enemies ---------- */
const FOES = (() => {
  const T = THREE, { clamp, lerp, sprite, addMat } = RU;
  const metal = (c, o = {}) => new T.MeshStandardMaterial({ color: c, metalness: .85, roughness: .32, ...o });
  const glow = c => new T.MeshBasicMaterial({ color: c });
  const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const geos = {};
  const G = (k, f) => geos[k] || (geos[k] = f());
  function flashable(mesh) { mesh.userData.flash = true; return mesh; }

  function modelDrone() {
    const g = new T.Group(), body = new T.Mesh(G('drB', () => new T.IcosahedronGeometry(.85, 1)), metal(0x2a1840, { emissive: 0x3a0a4a, emissiveIntensity: .5, flatShading: true })); body.castShadow = true; g.add(body); body.userData.flash = true;
    const eye = new T.Mesh(G('drE', () => new T.SphereGeometry(.38, 16, 12)), glow(0xff3fb0)); eye.position.z = -.62; g.add(eye);
    const pupil = new T.Mesh(G('drP', () => new T.SphereGeometry(.16, 12, 10)), glow(0x1a0020)); pupil.position.z = -.9; g.add(pupil);
    const ringA = new T.Mesh(G('drR', () => new T.TorusGeometry(1.35, .07, 8, 36)), glow(0x35e7ff)), ringB = ringA.clone(); ringB.rotation.x = Math.PI / 2; g.add(ringA, ringB);
    for (let i = 0; i < 4; i++) { const sp = new T.Mesh(G('drS', () => new T.ConeGeometry(.12, .9, 6)), metal(0x1a0f28)); const a = i * Math.PI / 2 + .8; sp.position.set(Math.cos(a) * .78, Math.sin(a) * .78, .25); sp.rotation.z = a - Math.PI / 2; sp.rotation.x = .5; g.add(sp); }
    const shell = new T.LineSegments(G('drL', () => new T.EdgesGeometry(new T.BoxGeometry(2, 2, 2))), new T.LineBasicMaterial({ color: 0xff3fb0, transparent: true, opacity: .7, blending: T.AdditiveBlending })); g.add(shell);
    const halo = sprite(0xff3fb0, 5, .5); g.add(halo);
    g.userData = { eye, shell, ringA, ringB, halo, body }; return g;
  }
  function modelChaser() {
    const g = new T.Group(), body = new T.Mesh(G('chB', () => new T.TetrahedronGeometry(1, 0)), metal(0x40101a, { emissive: 0xff2030, emissiveIntensity: .8, flatShading: true })); body.castShadow = true; body.userData.flash = true; g.add(body);
    const core = new T.Mesh(G('chC', () => new T.OctahedronGeometry(.4, 0)), glow(0xffe0a0)); g.add(core);
    const halo = sprite(0xff3040, 4, .6); g.add(halo); g.userData = { body, core, halo }; return g;
  }
  function modelTurret() {
    const g = new T.Group(), base = new T.Mesh(G('tuB', () => new T.CylinderGeometry(2.6, 3.2, 1.6, 8)), metal(0x2a2a34, { roughness: .55 })); base.position.y = .5; base.castShadow = true; g.add(base);
    const head = new T.Group(); head.position.y = 2.2; g.add(head);
    const hb = new T.Mesh(G('tuH', () => new T.SphereGeometry(1.7, 18, 14)), metal(0x40204a, { emissive: 0x4a0a40, emissiveIntensity: .5 })); hb.castShadow = true; hb.userData.flash = true; head.add(hb);
    for (const s of [-1, 1]) { const br = new T.Mesh(G('tuBr', () => new T.CylinderGeometry(.22, .3, 3.2, 10)), metal(0x15151c)); br.rotation.x = Math.PI / 2; br.position.set(s * .8, .2, -2.2); head.add(br); const tip = new T.Mesh(G('tuT', () => new T.SphereGeometry(.28, 10, 8)), glow(0xff3fb0)); tip.position.set(s * .8, .2, -3.8); head.add(tip); }
    const eye = new T.Mesh(G('tuE', () => new T.SphereGeometry(.5, 12, 10)), glow(0xff3fb0)); eye.position.set(0, .5, -1.5); head.add(eye);
    const halo = sprite(0xff3fb0, 6, .35); halo.position.y = 2.2; g.add(halo); g.userData = { head, eye, halo }; return g;
  }
  function modelCarrier() {
    const g = new T.Group(), body = new T.Mesh(G('caB', () => new T.BoxGeometry(3.4, 2, 3.4, 2, 2, 2)), metal(0x1d2a48, { emissive: 0x0a2a55, emissiveIntensity: .4, roughness: .4 })); body.castShadow = true; body.userData.flash = true; g.add(body);
    for (const s of [-1, 1]) { const rot = new T.Mesh(G('caR', () => new T.TorusGeometry(1.1, .12, 8, 24)), glow(0x35e7ff)); rot.rotation.x = Math.PI / 2; rot.position.set(s * 2.4, 1.1, 0); g.add(rot); }
    const core = new T.Mesh(G('caC', () => new T.OctahedronGeometry(.9, 0)), glow(0x5ad0ff)); core.position.y = 2.4; g.add(core);
    const halo = sprite(0x35e7ff, 8, .45); halo.position.y = 2.4; g.add(halo); g.userData = { core, halo }; return g;
  }
  function modelGunship(v2) {
    const g = new T.Group(), c1 = v2 ? 0x1a2a4a : 0x30203f, em = v2 ? 0x1a60ff : 0xa01a8a;
    const hull = new T.Mesh(G('gsH' + v2, () => { const q = new T.IcosahedronGeometry(1, 2); q.scale(4.6, 2.2, 7); return q; }), metal(c1, { emissive: em, emissiveIntensity: .25, flatShading: false })); hull.castShadow = true; hull.userData.flash = true; g.add(hull);
    for (const s of [-1, 1]) {
      const wing = new T.Mesh(G('gsW', () => new T.BoxGeometry(7, .5, 3.4)), metal(0x15151e)); wing.position.set(s * 6.2, -.2, 1.5); wing.rotation.z = s * -.12; wing.castShadow = true; g.add(wing);
      const can = new T.Mesh(G('gsC', () => new T.CylinderGeometry(.5, .6, 6, 12)), metal(0x15151e)); can.rotation.x = Math.PI / 2; can.position.set(s * 7.5, -.4, -2.5); g.add(can);
      const tip = new T.Mesh(G('gsT', () => new T.SphereGeometry(.55, 12, 10)), glow(0xff3fb0)); tip.position.set(s * 7.5, -.4, -5.6); g.add(tip);
      const vent = new T.Mesh(G('gsV', () => new T.BoxGeometry(1.2, .25, 2.4)), glow(v2 ? 0x35a0ff : 0xff3fb0)); vent.position.set(s * 2, 1.9, 1.5); g.add(vent);
    }
    const eye = new T.Mesh(G('gsE', () => new T.SphereGeometry(1.15, 18, 14)), glow(0xff3fb0)); eye.position.set(0, .3, -6.6); g.add(eye);
    const pup = new T.Mesh(G('gsP', () => new T.SphereGeometry(.5, 12, 10)), glow(0x1a0020)); pup.position.set(0, .3, -7.5); g.add(pup);
    const halo = sprite(0xff3fb0, 20, .4); g.add(halo); const jet = sprite(0x6fdcff, 8, .8); jet.position.set(0, 0, 7.8); g.add(jet);
    g.userData = { eye, halo, hull }; return g;
  }
  function modelCore() {
    const g = new T.Group(), core = new T.Mesh(G('coC', () => new T.IcosahedronGeometry(5, 1)), metal(0x1a1030, { emissive: 0xff2a8a, emissiveIntensity: .7, flatShading: true })); core.castShadow = true; core.userData.flash = true; g.add(core);
    const inner = new T.Mesh(G('coI', () => new T.IcosahedronGeometry(3.4, 1)), glow(0xff5ab0)); g.add(inner);
    const cage = new T.LineSegments(G('coL', () => new T.EdgesGeometry(new T.IcosahedronGeometry(7.2, 0))), new T.LineBasicMaterial({ color: 0x35e7ff, transparent: true, opacity: .8, blending: T.AdditiveBlending })); g.add(cage);
    const halo = sprite(0xff3fb0, 40, .6); g.add(halo); g.userData = { inner, cage, halo, core }; return g;
  }
  function modelLock() {
    const g = new T.Group(), b = new T.Mesh(G('lkB', () => new T.OctahedronGeometry(1.5, 0)), metal(0x40103a, { emissive: 0xff3fb0, emissiveIntensity: 1.2, flatShading: true })); b.userData.flash = true; g.add(b);
    const r = new T.Mesh(G('lkR', () => new T.TorusGeometry(2.1, .14, 8, 28)), glow(0xffffff)); g.add(r); g.add(sprite(0xff3fb0, 8, .6)); g.userData = { b, r }; return g;
  }
  function modelNest() {
    const g = new T.Group(), mound = new T.Mesh(G('neM', () => { const q = new T.IcosahedronGeometry(4.2, 1); q.scale(1, .5, 1); return q; }), metal(0x2a1830, { roughness: .7, metalness: .3, flatShading: true })); mound.castShadow = true; mound.receiveShadow = true; mound.userData.flash = true; g.add(mound);
    const spikes = new T.Group(); g.add(spikes);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, sp = new T.Mesh(G('neS', () => { const q = new T.OctahedronGeometry(1, 0); q.scale(.5, 3, .5); return q; }), metal(0x1a0f28, { emissive: 0x6a0a5a, emissiveIntensity: .6, flatShading: true })); sp.position.set(Math.cos(a) * 3, 1.6, Math.sin(a) * 3); sp.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); sp.scale.y = .8 + (i % 3) * .3; sp.castShadow = true; spikes.add(sp); }
    const core = new T.Mesh(G('neC', () => new T.SphereGeometry(1.7, 24, 16)), glow(0xff4fd0)); core.position.y = 2.6; g.add(core);
    const ring = new T.Mesh(G('neR', () => new T.TorusGeometry(3, .12, 8, 40)), glow(0xff7ae0)); ring.position.y = 2.6; ring.rotation.x = 1.2; g.add(ring);
    const ring2 = ring.clone(); ring2.rotation.x = -1.1; ring2.rotation.y = .8; g.add(ring2);
    const beam = new T.Mesh(G('neB', () => { const q = new T.CylinderGeometry(.9, 1.6, 140, 16, 1, true); q.translate(0, 70, 0); return q; }), new T.MeshBasicMaterial({ color: 0xff3fb0, transparent: true, opacity: .25, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); g.add(beam);
    const halo = sprite(0xff3fb0, 16, .55); halo.position.y = 2.6; g.add(halo);
    g.userData = { core, ring, ring2, beam, spikes, halo }; return g;
  }
  function modelPlate() {
    const g = new T.Group(), m = new T.Mesh(G('plA', () => { const b = new T.BoxGeometry(7, 7, 1.4, 2, 2, 1); return b; }), metal(0x2a2f52, { emissive: 0x1a3fff, emissiveIntensity: .35, roughness: .3 })); m.castShadow = true; m.userData.flash = true; g.add(m);
    const rim = new T.LineSegments(G('plE', () => new T.EdgesGeometry(new T.BoxGeometry(7.1, 7.1, 1.5))), new T.LineBasicMaterial({ color: 0x35e7ff })); g.add(rim); g.userData = { }; return g;
  }
  const SPEC = {
    drone: { hp: 4, r: 2.4, score: 10, model: modelDrone, speed: 34, name: 'Glitch Drone' },
    chaser: { hp: 2, r: 1.5, score: 12, model: modelChaser, speed: 46, name: 'Glitch Spike' },
    turret: { hp: 7, r: 2.8, score: 18, model: modelTurret, speed: 0, name: 'Glitch Cannon' },
    carrier: { hp: 9, r: 2.6, score: 25, model: modelCarrier, speed: 11, name: 'Data Carrier' },
    gunship: { hp: 70, r: 7, score: 120, model: () => modelGunship(0), speed: 20, name: 'Glitch Gunship', boss: true },
    gunship2: { hp: 110, r: 7, score: 180, model: () => modelGunship(1), speed: 24, name: 'Storm Gunship', boss: true },
    core: { hp: 100, r: 5.4, score: 300, model: modelCore, speed: 0, name: 'The Glitch Core', boss: true },
    lock: { hp: 3, r: 2.6, score: 5, model: modelLock, speed: 0, name: 'Cage Lock' },
    nest: { hp: 24, r: 5.2, score: 50, model: modelNest, speed: 0, name: 'Glitch Nest' },
    plate: { hp: 14, r: 4.2, score: 40, model: modelPlate, speed: 0, name: 'Shield Plate' },
  };

  function make(type, pos, ctx) {
    const sp = SPEC[type], mesh = sp.model(); mesh.position.copy(pos);
    const e = { type, sp, mesh, pos: mesh.position, vel: V3(), hp: sp.hp, maxhp: sp.hp, r: sp.r, t: Math.random() * 10, fire: 1.2 + Math.random() * 2, tele: 0, dead: false, flash: 0, boss: !!sp.boss, ph: Math.random() * 6.28, home: pos.clone(), dir: Math.random() < .5 ? 1 : -1, orb: 28 + Math.random() * 12, alt: 8 + Math.random() * 12, spawnT: 0, shown: type !== 'turret' };
    if (type === 'turret') { e.pos.y -= 5; e.rise = 0; }
    // each enemy gets its own flash materials
    mesh.traverse(o => { if (o.userData && o.userData.flash && o.material) { o.material = o.material.clone(); o.userData.base = o.material.emissive ? o.material.emissive.clone() : null; o.userData.ei = o.material.emissiveIntensity; } });
    ctx.scene.add(mesh); return e;
  }
  function flashMat(e, k) { e.mesh.traverse(o => { if (o.userData && o.userData.flash && o.material && o.material.emissive) { o.material.emissive.copy(o.userData.base || o.material.emissive).lerp(new T.Color(0xffffff), k); o.material.emissiveIntensity = o.userData.ei + k * 2.5; } }); }
  const lead = (from, p, v, speed) => { const t = from.distanceTo(p) / speed; return p.clone().addScaledVector(v, t * .55); };

  function update(e, dt, ctx) {
    const P = ctx.player, H = ctx.H, t = ctx.t; e.t += dt; const toP = P.pos.clone().sub(e.pos), dist = toP.length(), flat = V3(toP.x, 0, toP.z).length();
    if (e.flash > 0) { e.flash = Math.max(0, e.flash - dt * 6); flashMat(e, e.flash); }
    const gy = H.h(e.pos.x, e.pos.z), U = e.mesh.userData;
    const face = (dir, k = 8) => { const m = new T.Matrix4().lookAt(V3(), dir.clone().negate(), V3(0, 1, 0)), q = new T.Quaternion().setFromRotationMatrix(m); e.mesh.quaternion.slerp(q, Math.min(1, k * dt)); };
    const shoot = (from, dir, speed, dmg, col, size, homing) => { BOLTS.fireEnemy(from, dir, speed, dmg, col, size, homing); SFXR.enemyShot(); };
    switch (e.type) {
      case 'drone': {
        e.spawnT += dt; const k = Math.min(1, e.spawnT / .8); e.mesh.scale.setScalar(k * 1.45);
        const side = V3(-toP.z, 0, toP.x).normalize().multiplyScalar(e.dir), want = V3();
        if (flat > e.orb + 10) want.add(V3(toP.x, 0, toP.z).normalize()); else if (flat < e.orb - 8) want.sub(V3(toP.x, 0, toP.z).normalize()); want.addScaledVector(side, .9);
        const ty = Math.max(gy + 6, P.pos.y + 2 + Math.sin(e.t * .7 + e.ph) * 5 + (e.alt - 12) * .6); want.y = clamp((ty - e.pos.y) * .15, -1, 1);
        e.vel.lerp(want.normalize().multiplyScalar(sp(e).speed), Math.min(1, 1.6 * dt)); e.pos.addScaledVector(e.vel, dt); e.pos.y = Math.max(e.pos.y, gy + 3);
        U.ringA.rotation.z += dt * 3; U.ringB.rotation.y += dt * 4; U.shell.position.set((Math.random() - .5) * .07, (Math.random() - .5) * .07, 0); U.shell.rotation.set(t * .5, t * .7, 0);
        face(toP.clone().normalize(), 6); e.fire -= dt;
        if (e.fire < .55 && e.fire > 0) { e.tele = 1; U.eye.scale.setScalar(1 + (.55 - e.fire) * 2.5); U.eye.material.color.setHex(0xffffff); }
        if (e.fire <= 0 && dist < 120) { const m = V3(); e.mesh.localToWorld(m.set(0, 0, -1.2)); const tgt = lead(m, P.pos, P.vel, 46); shoot(m, tgt.sub(m).normalize(), 46, 8, 0xff3fb0, 1, 0); e.fire = 2.2 + Math.random() * 1.8; e.tele = 0; U.eye.scale.setScalar(1); U.eye.material.color.setHex(0xff3fb0); }
        U.halo.material.opacity = .35 + .15 * Math.sin(t * 6 + e.ph); break;
      }
      case 'chaser': {
        e.spawnT += dt; e.mesh.scale.setScalar(Math.min(1, e.spawnT / .5));
        const want = toP.clone().normalize().multiplyScalar(sp(e).speed * (dist < 60 ? 1 : .8)); e.vel.lerp(want, Math.min(1, 1.3 * dt)); e.pos.addScaledVector(e.vel, dt); e.pos.y = Math.max(e.pos.y, gy + 2);
        e.mesh.rotation.x += dt * 9; e.mesh.rotation.y += dt * 6;
        if (dist < 3.6) { ctx.hurt(12, e.pos); e.hp = 0; ctx.kill(e, true); }
        break;
      }
      case 'turret': {
        if (!e.rise) e.rise = 0; const near = dist < 150; e.rise = clamp(e.rise + (near ? dt : -dt) * .8, 0, 1); e.pos.y = gy - 5 + e.rise * 5.4;
        if (e.rise > .95) {
          const tgt = lead(e.pos, P.pos, P.vel, 50), m = new T.Matrix4().lookAt(V3(), e.pos.clone().sub(tgt).setY(e.pos.y - tgt.y), V3(0, 1, 0)); U.head.quaternion.slerp(new T.Quaternion().setFromRotationMatrix(m).premultiply(e.mesh.quaternion.clone().invert()), Math.min(1, 4 * dt));
          e.fire -= dt; if (e.fire < .5 && e.fire > 0) { U.eye.scale.setScalar(1 + (.5 - e.fire) * 3); }
          if (e.fire <= 0 && dist < 135) { U.eye.scale.setScalar(1); for (let i = 0; i < 2; i++) setTimeout(() => { if (e.dead) return; const m2 = V3(); U.head.localToWorld(m2.set(0, .2, -3.8)); shoot(m2, lead(m2, P.pos, P.vel, 50).sub(m2).normalize(), 50, 8, 0xff8a3f, 1.2, 0); }, i * 260); e.fire = 2.6 + Math.random(); }
        } break;
      }
      case 'carrier': {
        const away = toP.clone().setY(0).normalize().multiplyScalar(dist < 70 ? -1 : .3), side = V3(-toP.z, 0, toP.x).normalize().multiplyScalar(.7 * e.dir);
        e.vel.lerp(away.add(side).normalize().multiplyScalar(sp(e).speed), Math.min(1, dt)); e.pos.addScaledVector(e.vel, dt); e.pos.y = lerp(e.pos.y, Math.max(gy + 12, P.pos.y + 4), dt * .6);
        U.core.rotation.y += dt * 2; U.core.position.y = 2.4 + Math.sin(t * 3) * .2; face(V3(e.vel.x, 0, e.vel.z).normalize().add(V3(0, 0, .001)), 2); e.mesh.rotation.x = 0; e.mesh.rotation.z = 0; break;
      }
      case 'gunship': case 'gunship2': {
        const v2 = e.type === 'gunship2', rage = e.hp < e.maxhp * .5;
        const ang = Math.atan2(-toP.z, -toP.x) + e.dir * dt * (rage ? .5 : .32) * (v2 ? 1.3 : 1), rad = rage ? 52 : 68; const tx = P.pos.x + Math.cos(ang) * rad, tz = P.pos.z + Math.sin(ang) * rad, ty = Math.max(H.h(tx, tz) + 20, P.pos.y + 8);
        e.vel.lerp(V3(tx - e.pos.x, (ty - e.pos.y) * 1.5, tz - e.pos.z).clampLength(0, sp(e).speed * (rage ? 1.5 : 1.2)), Math.min(1, 1.4 * dt)); e.pos.addScaledVector(e.vel, dt); e.pos.y = Math.max(e.pos.y, gy + 12);
        face(toP.clone().normalize(), 2.5); e.fire -= dt; U.halo.material.opacity = .25 + (rage ? .25 : 0) + .1 * Math.sin(t * 8); U.eye.scale.setScalar(1 + (e.fire < .6 ? (.6 - e.fire) * 1.4 : 0));
        if (e.fire <= 0) { const n = rage ? 5 : 3; for (let i = 0; i < n; i++) { const m = V3(); e.mesh.localToWorld(m.set((i - (n - 1) / 2) * 3.2, -.4, -6)); const tgt = lead(m, P.pos, P.vel, 52).add(V3((i - (n - 1) / 2) * 7, 0, 0)); shoot(m, tgt.sub(m).normalize(), 52, 9, 0xff3fb0, 1.5, 0); } e.fire = rage ? 1.7 : 2.5; }
        e.spawnT += dt; if (e.spawnT > (rage ? 8 : 13)) { e.spawnT = 0; ctx.spawn('chaser', e.pos.clone().add(V3(6, -2, 0))); ctx.spawn('chaser', e.pos.clone().add(V3(-6, -2, 0))); ctx.say('The Glitch', 'Go, my spikes!'); } break;
      }
      case 'core': {
        e.spawnT += dt; const baseY = Math.max(gy + 38, e.home.y); e.pos.y = baseY + Math.sin(t * .8) * 3; e.mesh.rotation.y += dt * .25; U.cage.rotation.y -= dt * .6; U.cage.rotation.x += dt * .3; U.inner.scale.setScalar(1 + .06 * Math.sin(t * 5));
        const plates = ctx.enemies.filter(x => x.type === 'plate' && !x.dead); e.armored = plates.length > 0; e.untargetableFlag = e.armored;
        plates.forEach((pl, i) => { const a = t * .55 + i * Math.PI * 2 / plates.length; pl.pos.set(e.pos.x + Math.cos(a) * 13, e.pos.y + Math.sin(t * .7 + i) * 3, e.pos.z + Math.sin(a) * 13); pl.mesh.lookAt(e.pos); });
        e.fire -= dt; if (e.fire <= 0 && dist < 220) { const rage = e.hp < e.maxhp * .45; const n = rage ? 14 : 9; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t; shoot(e.pos.clone(), V3(Math.cos(a), (Math.random() - .5) * .2, Math.sin(a)).normalize(), 34, 8, 0xff3fb0, 1.6, 0); }
          for (let i = -1; i <= 1; i++) { shoot(e.pos.clone(), lead(e.pos, P.pos, P.vel, 48).sub(e.pos).normalize().add(V3(i * .08, 0, 0)).normalize(), 48, 9, 0xffd04a, 1.4, 0); } e.fire = rage ? 2.0 : 3.2; SFXR.bossPulse(); }
        if (e.spawnT > 14) { e.spawnT = 0; for (let i = 0; i < 3; i++) ctx.spawn('drone', e.pos.clone().add(V3((i - 1) * 14, -4, 10))); ctx.say('The Glitch', 'More drones! Hee hee!'); }
        U.halo.material.opacity = .45 + .15 * Math.sin(t * 4); break;
      }
      case 'plate': break;
      case 'lock': U.b.rotation.y += dt * 2; U.r.rotation.x += dt * 3; U.r.rotation.y += dt * 1.3; break;
      case 'nest': {
        e.spawnT -= dt; const near = dist < 150; U.core.scale.setScalar(1 + .12 * Math.sin(t * 5 + e.ph) + (e.spawnT < .5 ? (.5 - e.spawnT) * .8 : 0)); U.ring.rotation.z += dt * 1.5; U.ring2.rotation.z -= dt * 1.1; U.beam.material.opacity = .22 + .1 * Math.sin(t * 3 + e.ph);
        U.spikes.rotation.y += dt * .2;
        if (e.spawnT <= 0) { e.spawnT = 2.4; if (SWARM.count() < (ctx.swarmCap || 60) && e.active) { SWARM.spawn(e.pos.clone().add(V3(0, 4, 0)), 3); RFX.burst(e.pos.clone().add(V3(0, 4, 0)), 14, 0xff4fd0, 12, 1.2, .5); } }
        break;
      }
    }
  }
  const sp = e => e.sp;
  return { make, update, SPEC };
})();

/* ---------- Glitch swarm: lots of small mites, drawn as instances ---------- */
const SWARM = (() => {
  const T = THREE, N = 96; let body, eye, wing, scene, C = null; const M = [];
  const d = new T.Object3D(), fz = new T.Vector3(0, 0, 1), tv = new T.Vector3(), tw = new T.Vector3(), seg = new T.Vector3(), cp = new T.Vector3();
  function init(sc) {
    scene = sc; M.length = 0;
    const bg = new T.ConeGeometry(.55, 1.9, 5); bg.rotateX(Math.PI / 2);
    body = new T.InstancedMesh(bg, new T.MeshStandardMaterial({ color: 0x2a1838, metalness: .7, roughness: .3, emissive: 0x5a0a4a, emissiveIntensity: .7, flatShading: true }), N);
    const eg = new T.SphereGeometry(.34, 8, 6); eg.translate(0, .15, .6); eye = new T.InstancedMesh(eg, new T.MeshBasicMaterial({ color: 0xff5ad8 }), N);
    const wg = new T.BoxGeometry(2.8, .05, .8); wing = new T.InstancedMesh(wg, new T.MeshBasicMaterial({ color: 0xff8ae8, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false }), N);
    for (const m of [body, eye, wing]) { m.count = 0; m.frustumCulled = false; scene.add(m); } body.castShadow = true;
  }
  const R = () => Math.random() - .5;
  function spawn(pos, n) { for (let i = 0; i < n && M.length < N; i++) { const m = { p: pos.clone().add(tv.set(R() * 3, R() * 2, R() * 3)), v: new T.Vector3(R() * 20, 8 + Math.random() * 8, R() * 20), st: 'hunt', dive: 2.5 + Math.random() * 5, ph: Math.random() * 6.28, orb: 7 + Math.random() * 11, hh: R() * 12, spit: Math.random() < .14, fire: 2 + Math.random() * 3, life: 0, diveT: 0 }; m.pos = m.p; m.vel = m.v; m.r = 1.8; M.push(m); } }
  function pop(i, byPlayer) { const m = M[i]; m.dead = true; RFX.burst(m.p, 12, 0xff6ae0, 15, 1, .4); RFX.burst(m.p, 5, 0xffffff, 9, .7, .25); if (byPlayer && C) C.miteKilled(m.p); M.splice(i, 1); }
  function update(dt, ctx) {
    C = ctx; const P = ctx.player, t = ctx.t, f = ctx.pfwd;
    for (let i = M.length - 1; i >= 0; i--) {
      const m = M[i]; m.life += dt; let tgt;
      if (m.st === 'dive') { tgt = tw.copy(P.pos).addScaledVector(P.vel, .25); m.diveT -= dt; if (m.diveT <= 0) { m.st = 'hunt'; m.dive = 3 + Math.random() * 5; } }
      else { m.dive -= dt; const a = m.ph + t * (.7 + (i % 5) * .12); tgt = tw.set(P.pos.x + f.x * 34 + Math.cos(a) * m.orb, P.pos.y + 2 + m.hh * .5 + Math.sin(a * 1.7) * 3, P.pos.z + f.z * 34 + Math.sin(a) * m.orb);
        if (m.dive <= 0 && m.life > 2) { m.st = 'dive'; m.diveT = 2.4; } }
      const sp = m.st === 'dive' ? 38 : 27; tv.copy(tgt).sub(m.p); const L = tv.length() || 1; tv.multiplyScalar(Math.min(sp, L * 2.5) / L);
      for (let k = 1; k <= 5 && M.length > 1; k++) { const o = M[(i + k) % M.length]; if (o === m) continue; const dx = m.p.x - o.p.x, dy = m.p.y - o.p.y, dz = m.p.z - o.p.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 < 10 && d2 > 1e-4) { const s = (10 - d2) * 2.5; tv.x += dx * s; tv.y += dy * s; tv.z += dz * s; } }
      m.v.lerp(tv, Math.min(1, (m.st === 'dive' ? 2.4 : 1.7) * dt)); m.p.addScaledVector(m.v, dt);
      const gy = ctx.H.h(m.p.x, m.p.z) + 1.5; if (m.p.y < gy) { m.p.y = gy; m.v.y = Math.abs(m.v.y); }
      const d2p = m.p.distanceToSquared(P.pos);
      if (ctx.alive && d2p < 7) { ctx.hurt(m.st === 'dive' ? 5 : 3, m.p); pop(i, false); continue; }
      if (m.spit && ctx.alive) { m.fire -= dt; if (m.fire <= 0 && d2p < 4900) { const dir = tw.copy(P.pos).addScaledVector(P.vel, .4).sub(m.p).normalize(); BOLTS.fireEnemy(m.p, dir, 42, 5, 0xff4fd0, .7); m.fire = 3 + Math.random() * 3; } }
    }
    const n = M.length; body.count = eye.count = wing.count = n;
    for (let i = 0; i < n; i++) { const m = M[i]; d.position.copy(m.p); d.quaternion.setFromUnitVectors(fz, tv.copy(m.v).normalize()); d.scale.setScalar(Math.min(1, m.life * 3) * 1.5); d.updateMatrix(); body.setMatrixAt(i, d.matrix); eye.setMatrixAt(i, d.matrix);
      d.scale.set((.3 + .7 * Math.abs(Math.sin(t * 26 + m.ph))) * 1.5, 1.5, 1.5); d.updateMatrix(); wing.setMatrixAt(i, d.matrix); }
    body.instanceMatrix.needsUpdate = eye.instanceMatrix.needsUpdate = wing.instanceMatrix.needsUpdate = true;
  }
  function hit(a, b) {
    seg.copy(b).sub(a); const L2 = seg.lengthSq() || 1e-6;
    for (let i = 0; i < M.length; i++) { const m = M[i]; const t = Math.max(0, Math.min(1, tv.copy(m.p).sub(a).dot(seg) / L2)); cp.copy(a).addScaledVector(seg, t); if (cp.distanceToSquared(m.p) < 7) { pop(i, true); return true; } }
    return false;
  }
  function nearest(from, dir, cosMin, maxD) { let best = null, bc = cosMin; for (const m of M) { tv.copy(m.p).sub(from); const L = tv.length(); if (L > maxD || L < 5) continue; const c = tv.dot(dir) / L; if (c > bc) { bc = c; best = m; } } return best; }
  function inCone(from, dir, cosMin, maxD, out, max) { for (const m of M) { if (out.length >= max) break; tv.copy(m.p).sub(from); const L = tv.length(); if (L > maxD || L < 4) continue; if (tv.dot(dir) / L > cosMin && !out.includes(m)) out.push(m); } }
  function dispose() { for (const m of [body, eye, wing]) if (m) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } M.length = 0; }
  return { init, spawn, update, hit, nearest, inCone, dispose, count: () => M.length, list: M, clear() { M.length = 0; }, popAll() { while (M.length) pop(M.length - 1, false); } };
})();

/* ---------- 💎 crystal shards: drop, float, fly to you when close ---------- */
const GEMS = (() => {
  const T = THREE, N = 260; let mesh, scene; const G = []; const d = new T.Object3D(), tv = new T.Vector3();
  function init(sc) {
    scene = sc; G.length = 0; const g = new T.OctahedronGeometry(.55, 0); g.scale(1, 1.5, 1);
    const c = new T.Color(GEMC); mesh = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.8, metalness: .2, roughness: .15, flatShading: true }), N);
    mesh.count = 0; mesh.frustumCulled = false; scene.add(mesh);
  }
  function spawn(pos, n, up = 14) { for (let i = 0; i < n && G.length < N; i++) { const a = Math.random() * 6.28, s = 4 + Math.random() * 7; G.push({ p: pos.clone(), v: new T.Vector3(Math.cos(a) * s, up * (.5 + Math.random() * .6), Math.sin(a) * s), t: Math.random() * 6, mag: false, age: 0 }); } }
  function update(dt, ctx, magnet) {
    const P = ctx.player;
    for (let i = G.length - 1; i >= 0; i--) { const g = G[i]; g.t += dt; g.age += dt; const dist = g.p.distanceTo(P.pos);
      if (ctx.alive && g.age > .35 && dist < magnet) g.mag = true;
      if (g.mag) { tv.copy(P.pos).sub(g.p).normalize().multiplyScalar(40 + Math.max(0, magnet - dist) * 4 + g.age * 5); g.v.lerp(tv, Math.min(1, 7 * dt)); }
      else { g.v.multiplyScalar(Math.max(0, 1 - 2.2 * dt)); g.v.y -= (g.v.y > -2 ? 9 : 0) * dt; const gy = ctx.H.h(g.p.x, g.p.z) + 1.4; if (g.p.y < gy) { g.p.y = gy; g.v.y = 0; } if (g.v.lengthSq() < 1) g.p.y += Math.sin(g.t * 2.5) * .01; }
      g.p.addScaledVector(g.v, dt);
      if (ctx.alive && dist < 2.8) { G.splice(i, 1); ctx.gem(g.p); } }
    mesh.count = G.length;
    for (let i = 0; i < G.length; i++) { const g = G[i]; d.position.copy(g.p); d.rotation.set(0, g.t * 2.2, Math.sin(g.t) * .2); d.scale.setScalar(1 + .15 * Math.sin(g.t * 6)); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); }
    mesh.instanceMatrix.needsUpdate = true;
  }
  function dispose() { if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); } G.length = 0; }
  return { init, spawn, update, dispose, list: G };
})();
