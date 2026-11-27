
/* =========================================================
   3D ROCKET BASE (three.js r149)
   ========================================================= */
/* where the hoverbike shed stands on the island (angle, distance from the centre) */
const SHED_A = .474, SHED_R = 20.6;
const HUB = (() => {
  const T = THREE;
  const wrap = $('#space');
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); }
  catch (e) { wrap.append(h('div', { style: { color: '#fff', padding: '40px', fontSize: '22px' } }, '3D view not available on this device. You can still play every station from the buttons below.')); return fallbackHub(); }
  renderer.setPixelRatio(QUAL.pr());
  renderer.outputEncoding = T.LinearEncoding; renderer.toneMapping = T.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  wrap.append(renderer.domElement);
  const scene = new T.Scene();
  scene.fog = new T.Fog(0x141a44, 90, 260);
  const cam = new T.PerspectiveCamera(42, 1, .1, 900);
  const INK = 0x141B3D;
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .52, metalness: .08, ...o });
  const outlineMat = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
  function mesh(geo, color, { outline = 0, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, parent, emissive } = {}) {
    const m = new T.Mesh(geo, mat(color, emissive ? { emissive, emissiveIntensity: 1.1 } : {}));
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true;
    if (parent) parent.add(m);
    return m;
  }
  /* lights: soft sky fill + one warm key sun with soft shadows + image-based reflections */
  const hemi = new T.HemisphereLight(0xB9C6FF, 0x3B2C86, .35); scene.add(hemi);
  const sun = new T.DirectionalLight(0xFFF0DC, 1.1); sun.position.set(26, 40, 18); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 5, far: 120 }); sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true; sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; sun.shadow.radius = 4;
  scene.add(sun, sun.target);
  const rim = new T.DirectionalLight(0x8a7cff, .55); rim.position.set(-30, 14, -26); scene.add(rim);
  { const env = new T.Scene(), dome = new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float y=normalize(p).y;vec3 c=mix(vec3(.32,.22,.55),vec3(.08,.1,.3),smoothstep(-.2,.8,y));c+=vec3(.9,.5,.3)*pow(max(0.,dot(normalize(p),normalize(vec3(.6,.5,.4)))),12.)*2.;gl_FragColor=vec4(c,1.);}' })); env.add(dome);
    const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .04).texture; pm.dispose(); }

  /* sky: nebula dome + stars */
  { const dome = new T.Mesh(new T.SphereGeometry(600, 48, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 vp;float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
        float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
        float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
        void main(){vec3 d=normalize(vp);float y=d.y;vec3 c=mix(vec3(.10,.08,.24),vec3(.02,.03,.10),smoothstep(-.3,.9,y));
          float neb=fbm(d*2.6+vec3(3.,1.,0.));float neb2=fbm(d*4.1-vec3(1.,5.,2.));
          c+=vec3(.55,.16,.55)*pow(neb,3.)*1.3*smoothstep(-.4,.5,y+.2);c+=vec3(.1,.45,.6)*pow(neb2,4.)*1.2;
          float st=step(.9975,h(floor(d*420.)));c+=vec3(st)*(.6+.4*h(floor(d*90.)));
          gl_FragColor=vec4(c,1.);}` }));
    /* paint the nebula once into a sky texture instead of computing it for every pixel every frame */
    try { const crt = new T.WebGLCubeRenderTarget(512), cc = new T.CubeCamera(1, 2000, crt), ts = new T.Scene(); ts.add(dome); cc.update(renderer, ts); renderer.setRenderTarget(null); scene.background = crt.texture; dome.geometry.dispose(); dome.material.dispose(); }
    catch (e) { dome.renderOrder = -10; scene.add(dome); } }
  { const g = new T.BufferGeometry(), n = 700, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const v = new T.Vector3().randomDirection().multiplyScalar(300 + Math.random() * 80); v.y = Math.abs(v.y) * .9 + 8; p.set([v.x, v.y, v.z], i * 3); }
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    scene.add(new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: true, fog: false }))); }
  const glowTexH = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(cv); })();
  const halo = (c, s, o = .5) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTexH, color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, fog: false })); sp.scale.setScalar(s); return sp; };
  /* planets: home Earth, and Planet Krix — the crystal planet the Glitch took over */
  const sky = new T.Group(); scene.add(sky);
  const planetTex = (draw, w = 512, hh = 256) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = hh; draw(cv.getContext('2d'), w, hh); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t; };
  const earth = new T.Mesh(new T.SphereGeometry(9, 48, 32), new T.MeshStandardMaterial({ roughness: .7, map: planetTex((x, w, hh) => { x.fillStyle = '#2e6fe0'; x.fillRect(0, 0, w, hh); for (let i = 0; i < 26; i++) { x.fillStyle = i % 3 ? '#4fbf6a' : '#3a9a55'; x.beginPath(); x.ellipse(Math.random() * w, hh * .2 + Math.random() * hh * .6, 18 + Math.random() * 46, 10 + Math.random() * 28, Math.random() * 3, 0, 7); x.fill(); } x.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.ellipse(Math.random() * w, Math.random() * hh, 20 + Math.random() * 50, 3 + Math.random() * 5, 0, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.fillRect(0, 0, w, 14); x.fillRect(0, hh - 14, w, 14); }) }));
  earth.position.set(-150, -14, -120); earth.add(halo(0x6fb0ff, 26, .45)); sky.add(earth);
  const krixCracks = planetTex((x, w, hh) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, hh); x.lineWidth = 3; x.lineJoin = 'bevel'; for (let i = 0; i < 34; i++) { x.strokeStyle = i % 3 ? '#ff3fb0' : '#35e7ff'; x.beginPath(); let px = Math.random() * w, py = Math.random() * hh; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (Math.random() - .5) * 60; py += (Math.random() - .5) * 30; x.lineTo(px, py); } x.stroke(); } for (let i = 0; i < 60; i++) { x.fillStyle = i % 2 ? '#ff3fb0' : '#7affe0'; x.fillRect(Math.random() * w, Math.random() * hh, 4 + Math.random() * 10, 3 + Math.random() * 6); } });
  const krix = new T.Mesh(new T.IcosahedronGeometry(20, 4), new T.MeshStandardMaterial({ roughness: .55, metalness: .1, flatShading: true, emissive: 0xffffff, emissiveMap: krixCracks, emissiveIntensity: 1.2,
    map: planetTex((x, w, hh) => { const g = x.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, '#5a2a8a'); g.addColorStop(.5, '#8a3a9a'); g.addColorStop(1, '#3a1e6a'); x.fillStyle = g; x.fillRect(0, 0, w, hh); for (let i = 0; i < 90; i++) { x.fillStyle = ['#b0508a', '#4a2a7a', '#d07a9a', '#2a1a5a', '#6a5ad0'][i % 5]; x.globalAlpha = .5; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * hh, 10 + Math.random() * 60, 6 + Math.random() * 20, Math.random() * 3, 0, 7); x.fill(); } x.globalAlpha = 1; }) }));
  krix.position.set(150, -22, -110); krix.userData.krix = 1; sky.add(krix);
  const krixHalo = halo(0xff5ad0, 66, .5); krix.add(krixHalo);
  const krixRing = new T.Mesh(new T.TorusGeometry(32, .7, 6, 90), new T.MeshBasicMaterial({ color: 0xff3fb0, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false })); krixRing.rotation.x = 1.25; krixRing.rotation.y = .3; krix.add(krixRing);
  const krixBits = Array.from({ length: 18 }, (_, i) => { const b = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: 0x2a1a40, emissive: i % 2 ? 0xff3fb0 : 0x35e7ff, emissiveIntensity: 1.4 })); b.userData.a = Math.random() * 6.3; b.userData.r = 26 + Math.random() * 7; b.scale.setScalar(1.6); b.userData.s = .15 + Math.random() * .25; krix.add(b); return b; });
  krix.traverse(o => o.userData.krix = 1);
  const krixLabel = h('button', { class: 'st-label krix', onclick: () => { if (!busy && !lock) { SFX.tap(); openRide(); } } }, '🪐 Planet Krix', h('span', { class: 'sub' }, 'Ride · get 💎'));
  $('#labels').append(krixLabel);
  const DARK_DIR = new T.Vector3(-1, 0, .42).normalize();
  const darkGlow = halo(0x7a2be2, 340, 0); darkGlow.position.copy(DARK_DIR).multiplyScalar(420).setY(-70); scene.add(darkGlow);
  const darkGlow2 = halo(0xff3fb0, 160, 0); darkGlow2.position.copy(DARK_DIR).multiplyScalar(400).setY(-55); scene.add(darkGlow2);
  function krixHeal(k) { // 0 = Glitch everywhere … 1 = freed
    krix.material.emissiveIntensity = 1.2 - k * .7; krixRing.material.color.setHex(k >= 1 ? 0x35e7ff : 0xff3fb0); krixHalo.material.color.setHex(k >= 1 ? 0x6fdcff : 0xff5ad0); krixBits.forEach((b, i) => b.visible = i / krixBits.length >= k * .85);
  }

  /* ===== the floating island (grows when he expands it) ===== */
  let shadowDirty = 2;
  const ground = new T.Group(); scene.add(ground);
  const ISL_R = [0, 24, 30, 36];
  let islandLvl = 1;
  const nz = (x, z) => Math.sin(x * .31 + z * .17) * .5 + Math.sin(x * .13 - z * .29) * .5 + Math.sin(x * .71 + z * .93) * .18 + Math.sin(x * 1.7 - z * 1.3) * .06;
  function islandTop(x, z) { const r = Math.hypot(x, z), R = ISL_R[islandLvl], e = Math.max(0, r - (R - 3.2)) / 3.2; return nz(x, z) * .08 * Math.min(1, r / 8) - e * e * 1.6; }
  function buildIsland(lvl) {
    islandLvl = lvl; ground.children.slice().forEach(c => { if (c.userData.isl) { ground.remove(c); c.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } });
    const R = ISL_R[lvl], rings = 34, segs = 140, pos = [], col = [], idx = [], c = new T.Color(), cA = new T.Color(0x8178c2), cB = new T.Color(0x625aa6), cC = new T.Color(0xa49cdc), cP = new T.Color(0x9aa0ba);
    pos.push(0, islandTop(0, 0), 0); col.push(cP.r, cP.g, cP.b);
    for (let i = 1; i <= rings; i++) { const r = R * Math.pow(i / rings, .85); for (let j = 0; j < segs; j++) { const a = j / segs * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, y = islandTop(x, z); pos.push(x, y, z);
      const n = nz(x * 2.3, z * 2.3) * .5 + .5; c.copy(cB).lerp(cA, n).lerp(cC, Math.max(0, nz(x * 5, z * 5) - .6) * .8); if (r < 5.2) c.lerp(cP, .6); col.push(c.r, c.g, c.b); } }
    for (let j = 0; j < segs; j++) idx.push(0, 1 + (j + 1) % segs, 1 + j);
    for (let i = 1; i < rings; i++) for (let j = 0; j < segs; j++) { const a = 1 + (i - 1) * segs + j, b = 1 + (i - 1) * segs + (j + 1) % segs, cc = 1 + i * segs + j, d = 1 + i * segs + (j + 1) % segs; idx.push(a, b, d, a, d, cc); }
    const gt = new T.BufferGeometry(); gt.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gt.setAttribute('color', new T.Float32BufferAttribute(col, 3)); gt.setIndex(idx); gt.computeVertexNormals();
    const top = new T.Mesh(gt, new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0 })); top.receiveShadow = true; top.userData.isl = 1; ground.add(top);
    // rocky underside: jagged cone with strata
    const prof = [[R, -1.55], [R * .985, -2.6], [R * .93, -4.4], [R * .82, -7], [R * .66, -10.5], [R * .48, -14], [R * .3, -17.5], [R * .14, -21], [.01, -24]].map(([x, y]) => new T.Vector2(x, y));
    const gu = new T.LatheGeometry(prof, 120); const pa = gu.attributes.position, uc = [], rc = new T.Color(), r1 = new T.Color(0x5a4a86), r2 = new T.Color(0x3a2e62), r3 = new T.Color(0x7a6aa8);
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), r = Math.hypot(x, z) || 1, k = 1 + (nz(x * .7 + y * .4, z * .7 - y * .3) * .09 + Math.sin(y * 1.9 + Math.atan2(z, x) * 7) * .025) * Math.min(1, -y / 3);
      pa.setXYZ(i, x * k, y + nz(x, z) * .5 * Math.min(1, -y / 4), z * k); const s = Math.sin(y * 1.4 + nz(x, z) * 2) * .5 + .5; rc.copy(r2).lerp(r1, s).lerp(r3, Math.max(0, Math.sin(y * 3.1) - .7) * 2); uc.push(rc.r, rc.g, rc.b); }
    gu.setAttribute('color', new T.Float32BufferAttribute(uc, 3)); gu.computeVertexNormals();
    const under = new T.Mesh(gu, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: true })); under.castShadow = true; under.userData.isl = 1; ground.add(under);
    // glowing crystals hanging underneath
    const cr = new T.Group(); cr.userData.isl = 1; ground.add(cr); const crM = [0x35e7ff, 0xff5ad0].map(e => new T.MeshStandardMaterial({ color: 0x2a1840, emissive: e, emissiveIntensity: 1.6, roughness: .2 })), crG = [[], []];
    for (let i = 0; i < 14 + lvl * 4; i++) { const a = Math.random() * 6.28, rr = R * (.25 + Math.random() * .55), y = -2 - (1 - rr / R) * 18 * .9, L = 2 + Math.random() * 3.5;
      const m = new T.Object3D(), cg = new T.ConeGeometry(.35 + Math.random() * .4, L, 5);
      m.position.set(Math.cos(a) * rr, y - L / 2, Math.sin(a) * rr); m.rotation.set(Math.PI + (Math.random() - .5) * .5, 0, (Math.random() - .5) * .5); m.updateMatrix(); cg.applyMatrix4(m.matrix); crG[i % 3 ? 0 : 1].push(cg); }
    crG.forEach((list, k) => { if (list.length) cr.add(new T.Mesh(PFX.merge(list, false), crM[k])); });
    if (typeof onIsland === 'function') onIsland(lvl); shadowDirty = 2;
  }
  let onIsland = null;
  buildIsland(1);
  /* kit decor (rocks, craters, rover) once the models load */
  const decor = new T.Group(); scene.add(decor);
  function buildDecor() {
    decor.children.slice().forEach(c => decor.remove(c));
    const R = ISL_R[islandLvl], rnd = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < 7; i++) { const a = stationAngle(i) + Math.PI / STATIONS.length, r = rnd(13.6, 14.6); const c = ASSET.get('k_craterLarge', { size: rnd(2.6, 4) }); c.position.set(Math.cos(a) * r, islandTop(Math.cos(a) * r, Math.sin(a) * r) - .05, Math.sin(a) * r); c.rotation.y = Math.random() * 6; decor.add(c); }
    for (let i = 0; i < 26 + islandLvl * 8; i++) { const a = Math.random() * 6.28; if (Math.abs(Math.atan2(Math.sin(a - SHED_A), Math.cos(a - SHED_A))) < .3) continue; const r = rnd(R - 2.4, R - .9), k = ['k_rocks_smallA', 'k_rocks_smallB', 'k_rock_largeA', 'k_rock_largeB', 'k_meteor_detailed'][i % 5]; const m = ASSET.get(k, { size: k.includes('large') || k.includes('meteor') ? rnd(1.6, 2.8) : rnd(1, 1.8) }); m.position.set(Math.cos(a) * r, islandTop(Math.cos(a) * r, Math.sin(a) * r) - .1, Math.sin(a) * r); m.rotation.y = Math.random() * 6; decor.add(m); }
    for (let i = 0; i < 4; i++) { const a = stationAngle(i * 2) - .18, r = 10.6; const m = ASSET.get(['k_machine_barrelLarge', 'k_machine_wireless', 'k_rocks_smallA', 'k_machine_barrelLarge'][i], { size: 1.1 }); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.rotation.y = -a; decor.add(m); }
    if (ASSET.has('k_rover') && !rover.userData.kit) { rover.userData.kit = 1; rover.children.forEach(c => c.visible = false); const rv = ASSET.get('k_rover', { size: 1.9 }); rv.rotation.y = Math.PI / 2; rv.traverse(o => o.castShadow = false); rover.add(rv); }
    bakeStatic(decor); shadowDirty = 2;
  }

  /* launch pad */
  const pad = new T.Group(); scene.add(pad);
  mesh(new T.CylinderGeometry(3.6, 3.9, .6, 40), 0xAEB8CF, { y: .3, parent: pad });
  const stripe = new T.Mesh(new T.TorusGeometry(3.25, .14, 8, 48), mat(0xFFD23F)); stripe.rotation.x = Math.PI / 2; stripe.position.y = .62; pad.add(stripe);
  // tower
  const tower = new T.Group(); tower.position.set(-3, 0, 1.3); pad.add(tower);
  for (const [x, z] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]) mesh(new T.BoxGeometry(.16, 9.2, .16), 0xF0476A, { x, y: 4.6, z, parent: tower, outline: .2 });
  for (let y = 1; y < 9.5; y += 1.4) mesh(new T.BoxGeometry(1.15, .12, 1.15), 0xF0476A, { y, parent: tower, outline: .12 });
  const arm = mesh(new T.BoxGeometry(2.1, .18, .3), 0xAEB8CF, { x: 1.4, y: 6.4, parent: tower, outline: .12 });
  const beacon = mesh(new T.SphereGeometry(.28, 12, 10), 0xFF7A3D, { y: 9.4, parent: tower, emissive: 0xFF7A3D });

  /* ===== rocket with buildable parts ===== */
  const rocket = new T.Group(); rocket.position.y = .6; scene.add(rocket);
  const ghostMat = new T.MeshBasicMaterial({ color: 0x9FD8FF, transparent: true, opacity: .2, depthWrite: false });
  const ghostLine = new T.LineBasicMaterial({ color: 0x9FD8FF, transparent: true, opacity: .55 });
  const parts = {};
  function part(id, build) {
    const real = new T.Group(), ghost = new T.Group(); rocket.add(real, ghost);
    build(real);
    real.traverse(o => { if (o.isMesh && o.material !== outlineMat) { const g = new T.Mesh(o.geometry, ghostMat); o.updateWorldMatrix(true, false); g.applyMatrix4(o.matrixWorld.clone().premultiply(new T.Matrix4().copy(rocket.matrixWorld).invert())); ghost.add(g); const e = new T.LineSegments(new T.EdgesGeometry(o.geometry, 25), ghostLine); e.applyMatrix4(g.matrix); ghost.add(e); } });
    parts[id] = { real, ghost };
  }
  mesh(new T.CylinderGeometry(1.05, 1.2, 5.2, 32), 0xF4F6FB, { y: 3.2, parent: rocket });
  mesh(new T.CylinderGeometry(1.08, 1.08, .25, 32), 0x4A5280, { y: 5.75, parent: rocket, outline: .02 });
  scene.updateMatrixWorld(true);
  part('control', g => mesh(new T.ConeGeometry(1.06, 2.4, 32), 0xFF7A3D, { y: 7.05, parent: g }));
  part('starmap', g => { [4.6, 3.3].forEach(y => { const w = mesh(new T.CylinderGeometry(.36, .36, .14, 24), 0x7FD1FF, { y, z: 1.1, rx: Math.PI / 2, parent: g, emissive: 0x2E7FCC }); const rim = new T.Mesh(new T.TorusGeometry(.38, .07, 8, 24), mat(0x7A5CFA)); rim.position.set(0, y, 1.13); g.add(rim); }); });
  part('cargo', g => { [-1, 1].forEach(s => { mesh(new T.CylinderGeometry(.42, .46, 3.4, 20), 0xFFD23F, { x: s * 1.62, y: 2.2, parent: g }); mesh(new T.ConeGeometry(.42, .9, 20), 0xFF7A3D, { x: s * 1.62, y: 4.35, parent: g }); }); });
  part('docking', g => { const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(1.25, -.55); sh.lineTo(1.25, -1.4); sh.lineTo(0, -.95); sh.lineTo(0, 0);
    const geo = new T.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: false }); geo.translate(0, 0, -.08);
    for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3 + Math.PI / 6; const f = mesh(geo, 0x22C3B5, { y: 1.6, parent: g, outline: .03 }); f.position.x = Math.cos(a) * 1.08; f.position.z = Math.sin(a) * 1.08; f.rotation.y = -a; } });
  part('robot', g => { mesh(new T.CylinderGeometry(.62, 1.02, 1.1, 24, 1, true), 0x4A5280, { y: .1, parent: g }); mesh(new T.CylinderGeometry(.66, .66, .2, 24), 0xF0476A, { y: .66, parent: g, outline: .03 }); });
  part('comms', g => { mesh(new T.CylinderGeometry(.05, .05, 1.2, 8), 0xAEB8CF, { y: 8.75, parent: g, outline: .2 }); mesh(new T.SphereGeometry(.18, 12, 10), 0x3DDC97, { y: 9.4, parent: g, emissive: 0x3DDC97 }); });
  part('signal', g => { mesh(new T.CylinderGeometry(1.24, 1.24, .55, 32), 0xF0476A, { y: 1.15, parent: g, outline: .03 }); mesh(new T.CylinderGeometry(1.13, 1.13, .3, 32), 0xFFD23F, { y: 5.2, parent: g, outline: .03 }); });
  part('log', g => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#141B3D'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.fillStyle = '#FFD23F'; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.fillStyle = '#7A5CFA'; x.beginPath(); x.arc(64, 64, 46, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.font = 'bold 26px sans-serif'; x.textAlign = 'center'; x.fillText('G4', 64, 58); x.font = 'bold 16px sans-serif'; x.fillText('MIDTERM', 64, 80);
    const tex = new T.CanvasTexture(c); const p = new T.Mesh(new T.CircleGeometry(.62, 32), new T.MeshBasicMaterial({ map: tex })); p.position.set(1.17, 3.1, .25); p.rotation.y = Math.PI / 2 - .2; g.add(p); });
  part('science', g => { [2.356, -.785].forEach(a => { const x = Math.cos(a) * 1.22, z = Math.sin(a) * 1.22; mesh(new T.SphereGeometry(.38, 16, 12), 0xEEF1F8, { x, y: 4.05, z, parent: g }); mesh(new T.SphereGeometry(.24, 12, 10), 0x7CFFCB, { x: x * 1.12, y: 4.05, z: z * 1.12, parent: g, outline: .06, emissive: 0x1E9A63 }); }); });
  const flame = new T.Mesh(new T.ConeGeometry(.8, 3.4, 20, 1, true), new T.MeshBasicMaterial({ color: 0xFFB347, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false }));
  flame.rotation.x = Math.PI; flame.position.y = -1.6; flame.visible = false; rocket.add(flame);
  const flame2 = new T.Mesh(new T.ConeGeometry(.45, 2.2, 16, 1, true), new T.MeshBasicMaterial({ color: 0xFFF3B0, transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false }));
  flame2.rotation.x = Math.PI; flame2.position.y = -1; flame.add(flame2);

  /* ===== junk stand-ins for parts he hasn't earned (only shown at launch) ===== */
  const junk = {}, JUNK_NAME = { control: 'a crooked cardboard nose cone', starmap: 'taped-over windows', cargo: 'one wobbly soda-can fuel tank', docking: 'bent scrap-metal fins', science: 'two soda bottles for air tanks', robot: 'a bucket instead of an engine', comms: 'a coat-hanger antenna', signal: 'duct tape instead of a heat shield', log: 'no mission patch' };
  function junkPart(id, build) { const g = new T.Group(); g.visible = false; rocket.add(g); build(g); junk[id] = g; g.userData.home = { p: g.position.clone(), r: g.rotation.clone() }; }
  junkPart('control', g => { mesh(new T.ConeGeometry(.95, 1.7, 6), 0xB98A5A, { x: .18, y: 6.75, rz: .28, parent: g, outline: .05 }); mesh(new T.BoxGeometry(1.5, .14, .06), 0xC9CED8, { x: .1, y: 6.2, z: .95, rz: -.2, parent: g, outline: 0 }); });
  junkPart('starmap', g => { [4.6, 3.3].forEach(y => { [.8, -.8].forEach(r => mesh(new T.BoxGeometry(.95, .18, .06), 0x8D93A1, { y, z: 1.1, rz: r, parent: g, outline: .1 })); }); });
  junkPart('cargo', g => { mesh(new T.CylinderGeometry(.3, .3, 1.3, 12), 0xD94F4F, { x: 1.38, y: 2.6, rz: .22, parent: g, outline: .06 }); mesh(new T.BoxGeometry(.7, .12, .7), 0xC9CED8, { x: 1.2, y: 2.6, parent: g, outline: 0 }); });
  junkPart('docking', g => { mesh(new T.BoxGeometry(1.2, 1.3, .1), 0x6E7586, { x: 1.45, y: .9, rz: -.4, parent: g, outline: .06 }); mesh(new T.BoxGeometry(.7, .8, .1), 0x9C6B4A, { x: -1.3, y: 1.3, rz: .55, ry: .3, parent: g, outline: .06 }); });
  junkPart('robot', g => { mesh(new T.CylinderGeometry(.72, .52, .85, 14), 0x7D8597, { y: .15, parent: g, outline: .05 }); const hnd = new T.Mesh(new T.TorusGeometry(.6, .04, 6, 20, Math.PI), mat(0x4A5280)); hnd.position.set(0, .1, 0); hnd.rotation.y = Math.PI / 2; g.add(hnd); });
  junkPart('comms', g => { mesh(new T.CylinderGeometry(.03, .03, .9, 6), 0xAEB8CF, { y: 8.6, rz: .5, x: -.2, parent: g, outline: .3 }); mesh(new T.CylinderGeometry(.03, .03, .7, 6), 0xAEB8CF, { y: 9.1, x: -.55, rz: -.9, parent: g, outline: .3 }); });
  junkPart('signal', g => { mesh(new T.CylinderGeometry(1.25, 1.25, .38, 24), 0x8D93A1, { y: 1.35, rx: .1, parent: g, outline: .04 }); mesh(new T.CylinderGeometry(1.22, 1.22, .22, 24), 0xB4BAC6, { y: 1.75, rx: -.08, parent: g, outline: .04 }); });
  junkPart('log', g => {});
  junkPart('science', g => { [2.356, -.785].forEach(a => { mesh(new T.CylinderGeometry(.22, .22, .8, 10), 0x66C27A, { x: Math.cos(a) * 1.25, y: 4.1, z: Math.sin(a) * 1.25, rz: .3, parent: g, outline: .08 }); mesh(new T.CylinderGeometry(.08, .1, .25, 8), 0xE8473A, { x: Math.cos(a) * 1.25 + .12, y: 4.6, z: Math.sin(a) * 1.25, parent: g, outline: .1 }); }); });
  const falling = [];

  /* ===== stations ===== */
  const groups = [];
  const builders = {
    control(g, c) { mesh(new T.BoxGeometry(3.4, 2.2, 2.6), 0xEEF1F8, { y: 1.1, parent: g }); mesh(new T.BoxGeometry(3.6, .4, 2.8), c, { y: 2.4, parent: g });
      mesh(new T.BoxGeometry(2.6, .55, .08), 0x0A2A2E, { y: 1.35, z: 1.32, parent: g, outline: .04, emissive: 0x1B8F7A });
      const d = new T.Group(); d.position.set(.7, 2.6, 0); g.add(d); mesh(new T.CylinderGeometry(.06, .06, .9, 8), 0xAEB8CF, { y: .45, parent: d, outline: .3 });
      const dish = mesh(new T.SphereGeometry(.75, 20, 10, 0, Math.PI * 2, 0, 1.1), 0xEEF1F8, { y: 1.1, rx: -.9, parent: d }); dish.material.side = T.DoubleSide; g.userData.spin = d; },
    starmap(g, c) { mesh(new T.CylinderGeometry(1.7, 1.8, 1.6, 24), 0xEEF1F8, { y: .8, parent: g }); mesh(new T.SphereGeometry(1.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), c, { y: 1.6, parent: g });
      const t = mesh(new T.CylinderGeometry(.28, .36, 2.2, 14), 0x4A5280, { y: 2.9, z: .5, rx: -.7, parent: g }); g.userData.scope = t; },
    cargo(g, c) { const hang = mesh(new T.CylinderGeometry(1.7, 1.7, 3.2, 20, 1, false, 0, Math.PI), c, { y: 0, rz: Math.PI / 2, ry: Math.PI / 2, parent: g }); hang.position.y = .05;
      mesh(new T.BoxGeometry(.05, 1.4, 2.6), 0x4A5280, { x: 0, y: .75, z: 0, parent: g, outline: 0 });
      [[-1.9, .35, 1.2, .7], [-2.1, .35, .2, .6], [-1.95, 1, .7, .55], [2, .3, 1.3, .55]].forEach(([x, y, z, s]) => mesh(new T.BoxGeometry(s, s, s), 0xE39A3B, { x, y, z, ry: Math.random(), parent: g, outline: .08 })); },
    docking(g, c) { mesh(new T.CylinderGeometry(1.1, 1.3, .6, 20), 0xAEB8CF, { y: .3, parent: g }); mesh(new T.CylinderGeometry(.35, .35, 2, 12), 0xAEB8CF, { y: 1.5, parent: g, outline: .1 });
      const ring = mesh(new T.TorusGeometry(1.25, .22, 10, 32), c, { y: 3, parent: g, outline: .06 }); g.userData.ring = ring;
      const sh = new T.Group(); sh.position.y = 3; g.add(sh); mesh(new T.CylinderGeometry(.42, .42, 1.2, 14), 0xEEF1F8, { rz: Math.PI / 2, x: 0, parent: sh }); mesh(new T.ConeGeometry(.42, .7, 14), 0xFF7A3D, { rz: -Math.PI / 2, x: .95, parent: sh }); g.userData.shuttle = sh; },
    robot(g, c) { mesh(new T.BoxGeometry(3, 2.1, 2.4), 0xEEF1F8, { y: 1.05, parent: g }); mesh(new T.BoxGeometry(3.2, .35, 2.6), c, { y: 2.2, parent: g });
      for (let k = 0; k < 4; k++) mesh(new T.BoxGeometry(2, .3, .06), k % 2 ? 0xFFD23F : 0x4A5280, { y: .35 + k * .34, z: 1.22, parent: g, outline: 0 });
      const a = new T.Group(); a.position.set(1.7, 2.35, -.3); g.add(a); mesh(new T.CylinderGeometry(.14, .14, 1.4, 10), 0xFF7A3D, { y: .7, parent: a, outline: .15 });
      const a2 = new T.Group(); a2.position.y = 1.4; a.add(a2); mesh(new T.CylinderGeometry(.11, .11, 1.1, 10), 0xFFD23F, { y: .55, rz: .8, parent: a2, outline: .15 }); mesh(new T.SphereGeometry(.2, 10, 8), 0x4A5280, { parent: a2 }); g.userData.arm = a; },
    comms(g, c) { mesh(new T.CylinderGeometry(.9, 1.1, .6, 16), 0xAEB8CF, { y: .3, parent: g }); mesh(new T.CylinderGeometry(.13, .2, 6, 10), 0xEEF1F8, { y: 3.3, parent: g, outline: .1 });
      [[2.2, 1], [3.8, -1], [5.1, 1]].forEach(([y, s]) => { const d = mesh(new T.SphereGeometry(.6, 16, 8, 0, Math.PI * 2, 0, 1.1), c, { y, x: s * .35, rz: -s * 1.2, parent: g }); d.material.side = T.DoubleSide; });
      g.userData.blink = mesh(new T.SphereGeometry(.25, 10, 8), 0xFF7A3D, { y: 6.45, parent: g, emissive: 0xFF3D3D }); },
    signal(g, c) { mesh(new T.CylinderGeometry(1.8, 1.9, 1.8, 6), 0xEEF1F8, { y: .9, parent: g }); mesh(new T.CylinderGeometry(1.95, 1.95, .3, 6), c, { y: 1.95, parent: g });
      [-.8, 0, .8].forEach((x, k) => { mesh(new T.CylinderGeometry(.05, .05, 1.4 + k * .4, 6), 0xAEB8CF, { x, y: 2.8 + k * .2, parent: g, outline: .3 }); mesh(new T.SphereGeometry(.16, 10, 8), 0x7A5CFA, { x, y: 3.5 + k * .4, parent: g, emissive: 0x7A5CFA }); });
      mesh(new T.BoxGeometry(1.4, .5, .06), 0x7A5CFA, { y: 1.1, z: 1.62, parent: g, outline: .04, emissive: 0x3B2C86 }); },
    science(g, c) { mesh(new T.CylinderGeometry(2, 2.1, .5, 28), 0xEEF1F8, { y: .25, parent: g });
      const dome = new T.Mesh(new T.SphereGeometry(1.9, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhysicalMaterial({ color: 0x9FFFE0, transparent: true, opacity: .32, roughness: .05, metalness: 0, clearcoat: 1, depthWrite: false })); dome.position.y = .5; g.add(dome);
      const ring = new T.Mesh(new T.TorusGeometry(1.9, .09, 8, 40), mat(c)); ring.rotation.x = Math.PI / 2; ring.position.y = .52; g.add(ring);
      mesh(new T.CylinderGeometry(.12, .16, 1, 8), 0x8A5A3B, { x: -.6, y: 1, parent: g, outline: .12 }); mesh(new T.SphereGeometry(.6, 12, 10), 0x3DDC97, { x: -.6, y: 1.7, parent: g, outline: .05 }); mesh(new T.SphereGeometry(.4, 12, 10), 0x5CC27A, { x: -.25, y: 2, z: .2, parent: g, outline: .05 });
      const tank = mesh(new T.CylinderGeometry(.45, .45, 1.3, 16), 0x9FD8FF, { x: .7, y: 1.15, parent: g, outline: .06, emissive: 0x2E6FE0 }); tank.material.transparent = true; tank.material.opacity = .85;
      mesh(new T.CylinderGeometry(.48, .48, .12, 16), 0xAEB8CF, { x: .7, y: 1.85, parent: g, outline: .1 });
      g.userData.bubble = mesh(new T.SphereGeometry(.12, 8, 6), 0xffffff, { x: .7, y: 1, parent: g, outline: 0 }); },
    log(g, c) { const pod = mesh(new T.CapsuleGeometry(.95, 2.2, 6, 16), 0xEEF1F8, { y: 1, rz: Math.PI / 2, parent: g });
      mesh(new T.CylinderGeometry(.97, .97, .4, 16), c, { y: 1, rz: Math.PI / 2, parent: g, outline: .03 });
      mesh(new T.CylinderGeometry(.05, .05, 3, 6), 0xAEB8CF, { x: 1.9, y: 1.5, z: .6, parent: g, outline: .3 });
      const fl = mesh(new T.PlaneGeometry(1.1, .7), c, { x: 2.45, y: 2.6, z: .6, parent: g, outline: 0 }); fl.material.side = T.DoubleSide; g.userData.flag = fl; },
  };
  const labelLayer = $('#labels');
  const R = 12.2;
  const stationAngle = k => -Math.PI / 2 + k * Math.PI * 2 / STATIONS.length + Math.PI / STATIONS.length;
  function buildStations() {
    STATIONS.forEach((st, k) => {
      const a = stationAngle(k), g = new T.Group();
      g.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); g.rotation.y = -a - Math.PI / 2;
      builders[st.id](g, st.color);
      g.traverse(o => { o.userData.station = st.id; });
      bakeStatic(g, Object.values(g.userData).flat().filter(x => x && x.isObject3D), { station: st.id });
      scene.add(g);
      // walkway tube to the pad
      const len = R - 5.6, tube = mesh(new T.CylinderGeometry(.32, .32, len, 12), 0xC9D0E3, { parent: scene, outline: .06 });
      tube.rotation.z = Math.PI / 2; tube.rotation.y = -a; tube.position.set(Math.cos(a) * (4.2 + len / 2), .32, Math.sin(a) * (4.2 + len / 2));
      const lab = h('button', { class: 'st-label', onclick: () => enter(st.id) });
      labelLayer.append(lab);
      groups.push({ st, g, lab, anchor: new T.Vector3(g.position.x, st.id === 'comms' ? 7.4 : 4.8, g.position.z) });
    });
    const lab = h('button', { class: 'st-label launch', style: { transform: 'translate(-50%,-30%)' }, onclick: () => enter('launch') }, '🚀 Launch Pad', h('span', { class: 'sub' }, 'Launch Day · mock test'));
    labelLayer.append(lab);
    groups.push({ st: { id: 'launch' }, g: rocket, lab, anchor: new T.Vector3(0, 12.5, 0) });
    rocket.traverse(o => o.userData.station = 'launch'); pad.traverse(o => o.userData.station = 'launch');
  }
  /* rover driving around */
  const rover = new T.Group(); scene.add(rover);
  mesh(new T.BoxGeometry(1.2, .45, .8), 0xFFD23F, { y: .5, parent: rover }); mesh(new T.BoxGeometry(.5, .35, .6), 0x7FD1FF, { y: .9, x: .2, parent: rover, emissive: 0x1B5A8F });
  [[-.4, .4], [.4, .4], [-.4, -.4], [.4, -.4]].forEach(([x, z]) => mesh(new T.CylinderGeometry(.22, .22, .16, 12), 0x4A5280, { x, y: .24, z, rx: Math.PI / 2, parent: rover, outline: .1 }));

  /* =====================================================
     CREW · GLITCH · HANGAR VEHICLES · ROCKET LOOK · FX
     ===================================================== */
  const bubbleLayer = $('#labels');
  /* ---------- crew ---------- */
  const crew = {};
  function astronaut(color) {
    const g = new T.Group(), body = new T.Group(); g.add(body);
    mesh(new T.CapsuleGeometry(.36, .55, 4, 12), 0xF4F6FB, { y: .95, parent: body });
    mesh(new T.BoxGeometry(.5, .32, .08), color, { y: 1.02, z: .34, parent: body, outline: .06 });
    mesh(new T.BoxGeometry(.5, .62, .3), 0xC9D0E3, { y: 1.05, z: -.38, parent: body, outline: .06 });
    const head = new T.Group(); head.position.y = 1.72; body.add(head);
    mesh(new T.SphereGeometry(.42, 20, 14), 0xF4F6FB, { parent: head });
    mesh(new T.SphereGeometry(.34, 20, 14, -1.2, 2.4, .7, 1.25), 0x0A2A2E, { z: .12, parent: head, outline: 0, emissive: 0x1B5A8F });
    const legs = [-.16, .16].map(x => { const l = new T.Group(); l.position.set(x, .55, 0); body.add(l); mesh(new T.CylinderGeometry(.13, .14, .5, 10), 0xF4F6FB, { y: -.25, parent: l, outline: .08 }); mesh(new T.BoxGeometry(.24, .14, .32), 0x4A5280, { y: -.5, z: .04, parent: l, outline: .08 }); return l; });
    const arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * .44, 1.25, 0); body.add(a); mesh(new T.CylinderGeometry(.11, .11, .55, 10), 0xF4F6FB, { y: -.25, parent: a, outline: .08 }); mesh(new T.SphereGeometry(.13, 10, 8), color, { y: -.55, parent: a, outline: .08 }); a.rotation.z = s * .15; return a; });
    const jet = new T.Mesh(new T.ConeGeometry(.16, .7, 10, 1, true), new T.MeshBasicMaterial({ color: 0xFFB347, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false }));
    jet.rotation.x = Math.PI; jet.position.set(0, .55, -.4); jet.visible = false; body.add(jet);
    g.userData = { body, head, legs, arms, jet };
    return g;
  }
  function buildCrew() {
    STATIONS.forEach((st, k) => {
      const a = stationAngle(k) + .2, r = 9.6;
      const g = astronaut(st.color); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2 + Math.PI;
      g.traverse(o => { o.userData.crew = st.id; o.castShadow = false; }); g.visible = false; scene.add(g);
      const mark = h('button', { class: 'quest-mark hidden', 'aria-label': 'Radio call', onclick: e => { e.stopPropagation(); onCrew && onCrew(st.id); } }, '!');
      const bub = h('div', { class: 'crew-bubble hidden' });
      bubbleLayer.append(mark, bub);
      crew[st.id] = { g, mark, bub, home: g.position.clone(), arrive: 0, cheer: 0, quest: false, bubT: 0, wave: 0 };
    });
  }
  let onCrew = null, onGlitch = null;
  function crewVisible(id, on, animate) {
    const c = crew[id]; if (!c) return;
    if (on && !c.g.visible && animate) { c.leave = 0; c.g.visible = true; c.arrive = 1; c.g.position.y = 14; c.g.userData.jet.visible = true; SFX.whoosh(); }
    else if (!on && c.g.visible && animate) { c.arrive = 0; c.leave = 1; c.g.userData.jet.visible = true; }
    else if (!c.arrive) { c.leave = 0; c.g.visible = on; c.g.position.y = 0; c.g.userData.jet.visible = false; }
    if (!on) c.mark.classList.add('hidden');
  }
  function crewSay(id, text, secs = 3.5) { const c = crew[id]; if (!c) return; c.bub.textContent = text; c.bub.classList.remove('hidden'); c.bubT = performance.now() + secs * 1000; c.wave = 1.2; }
  function setQuest(id, on) { const c = crew[id]; if (!c) return; c.quest = on; c.mark.classList.toggle('hidden', !on || !c.g.visible); }
  /* ---------- the Glitch ---------- */
  const glitch = new T.Group(); scene.add(glitch);
  { const gb = new T.Group(); glitch.add(gb); glitch.userData.gb = gb;
    mesh(new T.SphereGeometry(1, 24, 18), 0x8E5CF7, { parent: gb, outline: .05 });
    mesh(new T.SphereGeometry(.7, 20, 14), 0xC7B2FF, { y: -.25, z: .45, parent: gb, outline: 0 });
    [-1, 1].forEach(s => { mesh(new T.ConeGeometry(.32, .9, 10), 0x3DDC97, { x: s * .72, y: .82, rz: -s * .55, parent: gb, outline: .08 });
      const eye = mesh(new T.SphereGeometry(.3, 16, 12), 0xffffff, { x: s * .36, y: .22, z: .8, parent: gb, outline: .08 });
      mesh(new T.SphereGeometry(.15, 12, 10), 0x3DDC97, { z: .2, parent: eye, outline: 0, emissive: 0x1E9A63 });
      mesh(new T.SphereGeometry(.07, 8, 6), 0x141B3D, { z: .31, parent: eye, outline: 0 });
      const arm = mesh(new T.CylinderGeometry(.09, .09, .7, 8), 0x8E5CF7, { x: s * 1.05, y: -.2, rz: s * 1.1, parent: gb, outline: .12 }); arm.userData.side = s; });
    const grin = new T.Mesh(new T.TorusGeometry(.38, .07, 8, 20, Math.PI), mat(0x141B3D)); grin.rotation.z = Math.PI; grin.position.set(0, -.12, .9); gb.add(grin);
    for (let k = 0; k < 4; k++) mesh(new T.BoxGeometry(.1, .12, .05), 0xffffff, { x: -.24 + k * .16, y: -.28, z: .92, parent: gb, outline: 0 });
    mesh(new T.CylinderGeometry(.04, .04, .7, 6), 0x141B3D, { y: 1.25, parent: gb, outline: 0 });
    glitch.userData.orb = mesh(new T.SphereGeometry(.17, 10, 8), 0xFF4FD8, { y: 1.62, parent: gb, emissive: 0xFF4FD8 });
    glitch.userData.px = Array.from({ length: 10 }, (_, i) => mesh(new T.BoxGeometry(.22, .22, .22), i % 2 ? 0xFF4FD8 : 0x3DDC97, { parent: glitch, outline: 0, emissive: i % 2 ? 0xB0208F : 0x1E9A63 }));
    glitch.position.set(-7, 13, -9); glitch.traverse(o => o.userData.glitch = 1); }
  let glitchScale = 1.2, glitchGone = false, glitchVanish = 0;
  const bolts = [];
  function zap(from, to) {
    const pts = [], n = 9; for (let i = 0; i <= n; i++) { const p = from.clone().lerp(to, i / n); if (i && i < n) p.add(new T.Vector3((Math.random() - .5) * 1.4, (Math.random() - .5) * 1.4, (Math.random() - .5) * 1.4)); pts.push(p); }
    const l = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0xFF4FD8, transparent: true, linewidth: 3 })); scene.add(l); bolts.push({ l, life: .5 });
    const l2 = new T.Line(new T.BufferGeometry().setFromPoints(pts.map(p => p.clone().add(new T.Vector3(.08, .08, 0)))), new T.LineBasicMaterial({ color: 0xFFFFFF, transparent: true })); scene.add(l2); bolts.push({ l: l2, life: .4 });
    SFX.zap();
  }
  /* ---------- fireworks ---------- */
  const fws = [];
  const dotTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(cv); })();
  function firework(x, y, z) {
    const g = new T.BufferGeometry(), n = 90, p = new Float32Array(n * 3), v = [];
    const c = [0xFFD23F, 0xFF7A3D, 0x3DDC97, 0x7A5CFA, 0xFF4FD8, 0x9FD8FF][Math.floor(Math.random() * 6)];
    x = x ?? (Math.random() - .5) * 30; y = y ?? 14 + Math.random() * 10; z = z ?? (Math.random() - .5) * 30;
    for (let i = 0; i < n; i++) { p.set([x, y, z], i * 3); v.push(new T.Vector3().randomDirection().multiplyScalar(.12 + Math.random() * .12)); }
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    const pts = new T.Points(g, new T.PointsMaterial({ color: c, size: .9, map: dotTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); scene.add(pts); fws.push({ pts, v, life: 1 });
  }
  /* ---------- parts blast off (opening) ---------- */
  const blasts = [];
  function blastParts() {
    Object.entries(parts).forEach(([id, P], i) => { P.real.visible = true; P.ghost.visible = false;
      blasts.push({ o: P.real, v: new T.Vector3((Math.random() - .5) * .5, .25 + Math.random() * .25, (Math.random() - .5) * .5), s: (Math.random() - .5) * .3, life: 1.4, delay: i * .08 }); });
    SFX.boom();
  }
  let showAll = false;
  /* ---------- rocket look: paint, decal, flame ---------- */
  const rocketBody = rocket.children[0], rocketBand = rocket.children[1];
  const PAINTS = { classic: [0xF4F6FB, 0x4A5280], lava: [0xE8473A, 0x141B3D], galaxy: [0x6A4BE0, 0xFFD23F], camo: [0x6F8F4E, 0x3F5530], gold: [0xF2C14E, 0xB5274A], ice: [0x9FE4FF, 0x2E6FE0], stealth: [0x3A3F5C, 0xFF7A3D] };
  const FLAMES = { fire: [0xFFB347, 0xFFF3B0], plasma: [0x3D8BFF, 0xC9F0FF], toxic: [0x3DDC6A, 0xE1FFB0], purple: [0xB04DFF, 0xF3D6FF], rainbow: [0xFF5555, 0xFFFFFF] };
  let flameKind = 'fire';
  const decalCanvas = document.createElement('canvas'); decalCanvas.width = 512; decalCanvas.height = 384;
  const decalTex = new T.CanvasTexture(decalCanvas);
  const decalMesh = new T.Mesh(new T.CylinderGeometry(1.072, 1.214, 4.4, 40, 1, true, -.65, 1.3), new T.MeshBasicMaterial({ map: decalTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  decalMesh.position.y = 3.3; decalMesh.rotation.y = -2.356; decalMesh.visible = false; rocket.add(decalMesh);
  function drawDecal(kind, ctx = decalCanvas.getContext('2d'), W = 512, H = 384) {
    ctx.clearRect(0, 0, W, H); ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#141B3D';
    const cx = W / 2;
    if (kind === 'bolt') { ctx.fillStyle = '#FFD23F'; ctx.beginPath(); [[cx + 30, 20], [cx - 60, 200], [cx, 200], [cx - 40, 360], [cx + 80, 150], [cx + 15, 150], [cx + 60, 20]].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    if (kind === 'shark') { ctx.fillStyle = '#E8473A'; ctx.beginPath(); ctx.moveTo(cx - 170, 270); ctx.quadraticCurveTo(cx, 380, cx + 170, 270); ctx.quadraticCurveTo(cx, 300, cx - 170, 270); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { const x = cx - 140 + i * 35; ctx.beginPath(); ctx.moveTo(x - 14, 285 + Math.abs(i - 4) * -2); ctx.lineTo(x, 320); ctx.lineTo(x + 14, 285); ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); }
      ctx.lineWidth = 10; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + 70, 200, 30, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#141B3D'; ctx.beginPath(); ctx.arc(cx + 76, 202, 13, 0, 7); ctx.fill(); }
    if (kind === 'flames') { const fl = (c, s) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx - 220, H); for (let i = 0; i <= 8; i++) { const x = cx - 220 + i * 55; ctx.quadraticCurveTo(x - 10, H - 160 * s - (i % 2) * 70 * s, x + 27, H - (i % 2 ? 40 : 120) * s); } ctx.lineTo(cx + 220, H); ctx.closePath(); ctx.fill(); ctx.stroke(); }; fl('#FF7A3D', 1.3); fl('#FFD23F', .8); }
    if (kind === 'seven') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, 190, 120, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#E8473A'; ctx.font = '900 190px Fredoka, Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 12; ctx.strokeText('7', cx, 200); ctx.fillText('7', cx, 200); }
    if (kind === 'stars') { const star = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); }; star(cx - 90, 120, 60, '#FFD23F'); star(cx + 80, 230, 75, '#FF7A3D'); star(cx - 40, 310, 40, '#3DDC97'); star(cx + 120, 70, 35, '#9FD8FF'); }
    if (kind === 'race') { ctx.lineWidth = 6; for (let r = 0; r < 12; r++) for (let k = 0; k < 2; k++) { ctx.fillStyle = (r + k) % 2 ? '#141B3D' : '#fff'; ctx.fillRect(cx - 64 + k * 64, r * 32, 64, 32); } ctx.strokeRect(cx - 64, 0, 128, H); }
    if (kind === 'claw') { ctx.strokeStyle = '#141B3D'; for (let i = 0; i < 3; i++) { ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 110 + i * 80, 60); ctx.quadraticCurveTo(cx - 60 + i * 80, 190, cx - 120 + i * 80, 330); ctx.stroke(); ctx.lineWidth = 18; ctx.strokeStyle = '#3DDC97'; ctx.stroke(); ctx.strokeStyle = '#141B3D'; } }
  }
  function setLook({ paint = 'classic', decal = 'none', flame = 'fire' } = {}) {
    const [b, s] = PAINTS[paint] || PAINTS.classic; rocketBody.material.color.setHex(b); rocketBand.material.color.setHex(s);
    drawDecal(decal); decalTex.needsUpdate = true; decalMesh.visible = decal !== 'none';
    flameKind = flame; const [f1, f2] = FLAMES[flame] || FLAMES.fire; flame0.material.color.setHex(f1); flame2.material.color.setHex(f2);
  }
  const flame0 = flame;
  let engineTest = 0;
  /* ---------- hangar vehicles ---------- */
  const VEH = {};
  const wheel = (parent, x, y, z, r = .3, w = .2, c = 0x4A5280) => { const wh = mesh(new T.CylinderGeometry(r, r, w, 14), c, { x, y, z, rx: Math.PI / 2, parent, outline: .08 }); mesh(new T.CylinderGeometry(r * .45, r * .45, w + .02, 10), 0xAEB8CF, { rx: 0, parent: wh, outline: 0 }); return wh; };
  const VEH_BUILD = {
    buggy(g) { mesh(new T.BoxGeometry(1.7, .35, 1), 0xE8473A, { y: .65, parent: g }); mesh(new T.BoxGeometry(.6, .3, .7), 0x141B3D, { x: -.2, y: .95, parent: g, outline: .06 });
      [[-.75, .45], [.75, .45], [-.75, -.45], [.75, -.45]].forEach(([x, z]) => mesh(new T.CylinderGeometry(.05, .05, .7, 6), 0xAEB8CF, { x: x * .7, y: 1.15, z: z * 1.1, parent: g, outline: .2 }));
      mesh(new T.BoxGeometry(1.2, .06, .9), 0xFFD23F, { y: 1.5, parent: g, outline: .1 }); g.userData.wheels = [[-.6, .55], [.6, .55], [-.6, -.55], [.6, -.55]].map(([x, z]) => wheel(g, x, .4, z, .4, .26));
      mesh(new T.CylinderGeometry(.02, .02, 1, 4), 0xAEB8CF, { x: -.8, y: 1.6, z: -.35, parent: g, outline: 0 }); mesh(new T.PlaneGeometry(.45, .3), 0xFFD23F, { x: -.58, y: 1.95, z: -.35, parent: g, outline: 0 }).material.side = T.DoubleSide; },
    drone(g) { mesh(new T.BoxGeometry(.8, .28, .8), 0x22C3B5, { parent: g }); mesh(new T.SphereGeometry(.2, 12, 10), 0x0A2A2E, { y: -.15, z: .3, parent: g, emissive: 0x1B8F7A });
      g.userData.rotors = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => { mesh(new T.BoxGeometry(.7, .08, .08), 0x4A5280, { x: x * .5, z: z * .5, ry: x * z * .8, parent: g, outline: .1 }); const r = mesh(new T.CylinderGeometry(.42, .42, .03, 16), 0xEEF1F8, { x: x * .78, y: .14, z: z * .78, parent: g, outline: .05 }); r.material.transparent = true; r.material.opacity = .7; return r; }); },
    dog(g) { const b = new T.Group(); g.add(b); g.userData.b = b; mesh(new T.BoxGeometry(1.1, .5, .55), 0xEEF1F8, { y: .85, parent: b }); mesh(new T.BoxGeometry(.5, .45, .5), 0xFF7A3D, { x: .7, y: 1.2, parent: b });
      mesh(new T.BoxGeometry(.14, .24, .1), 0xFF7A3D, { x: .6, y: 1.5, z: .17, parent: b, outline: .1 }); mesh(new T.BoxGeometry(.14, .24, .1), 0xFF7A3D, { x: .6, y: 1.5, z: -.17, parent: b, outline: .1 });
      mesh(new T.BoxGeometry(.1, .14, .4), 0x0A2A2E, { x: .96, y: 1.25, parent: b, outline: 0, emissive: 0x7CFFCB }); mesh(new T.CylinderGeometry(.04, .04, .5, 6), 0x4A5280, { x: -.7, y: 1.2, rz: .9, parent: b, outline: .2 });
      g.userData.legs = [[.38, .2], [.38, -.2], [-.38, .2], [-.38, -.2]].map(([x, z]) => { const l = new T.Group(); l.position.set(x, .62, z); b.add(l); mesh(new T.CylinderGeometry(.08, .07, .55, 8), 0x4A5280, { y: -.27, parent: l, outline: .12 }); return l; }); },
    mech(g) { const b = new T.Group(); g.add(b); g.userData.b = b; mesh(new T.BoxGeometry(1.3, 1, 1.1), 0xFFD23F, { y: 2.3, parent: b }); mesh(new T.BoxGeometry(.8, .45, .1), 0x7FD1FF, { x: 0, y: 2.45, z: .56, parent: b, outline: .05, emissive: 0x1B5A8F });
      [-1, 1].forEach(s => { mesh(new T.BoxGeometry(.3, .9, .3), 0x4A5280, { x: s * .85, y: 2.1, parent: b, outline: .08 }); mesh(new T.BoxGeometry(.24, .2, .5), 0xF0476A, { x: s * .85, y: 1.6, z: .15, parent: b, outline: .08 }); });
      g.userData.legs = [-1, 1].map(s => { const l = new T.Group(); l.position.set(s * .38, 1.8, 0); b.add(l); mesh(new T.BoxGeometry(.32, .95, .32), 0x4A5280, { y: -.45, parent: l, outline: .08 }); mesh(new T.BoxGeometry(.5, .2, .7), 0xFFD23F, { y: -1.05, z: .1, parent: l, outline: .08 }); return l; }); },
    hover(g) { mesh(new T.CapsuleGeometry(.32, 1.3, 6, 14), 0x7A5CFA, { rz: Math.PI / 2, parent: g }); mesh(new T.BoxGeometry(.5, .14, .4), 0x141B3D, { x: -.15, y: .34, parent: g, outline: .08 });
      mesh(new T.BoxGeometry(.08, .4, .6), 0xAEB8CF, { x: .55, y: .4, parent: g, outline: .1 }); const glow = mesh(new T.CylinderGeometry(.55, .55, .06, 20), 0x7CFFCB, { y: -.38, parent: g, outline: 0, emissive: 0x3DDC97 }); glow.material.transparent = true; glow.material.opacity = .8; },
    sat(g) { mesh(new T.BoxGeometry(.9, .9, .9), 0xF2C14E, { parent: g }); [-1, 1].forEach(s => mesh(new T.BoxGeometry(2, .06, .8), 0x2E6FE0, { x: s * 1.5, parent: g, outline: .04 }));
      const d = mesh(new T.SphereGeometry(.45, 14, 8, 0, Math.PI * 2, 0, 1.1), 0xEEF1F8, { y: .7, parent: g }); d.material.side = T.DoubleSide; },
    ufo(g) { mesh(new T.SphereGeometry(1.2, 24, 10), 0xAEB8CF, { parent: g }).scale.set(1, .32, 1); mesh(new T.SphereGeometry(.55, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0x9FE4FF, { y: .25, parent: g, emissive: 0x2E6FE0 });
      g.userData.lights = Array.from({ length: 8 }, (_, i) => mesh(new T.SphereGeometry(.1, 8, 6), [0xFFD23F, 0xFF4FD8, 0x3DDC97][i % 3], { x: Math.cos(i * Math.PI / 4) * 1.1, z: Math.sin(i * Math.PI / 4) * 1.1, y: -.05, parent: g, outline: 0, emissive: 0xffffff }));
      const beam = new T.Mesh(new T.ConeGeometry(1, 3.6, 20, 1, true), new T.MeshBasicMaterial({ color: 0x9FFFE0, transparent: true, opacity: .22, blending: T.AdditiveBlending, depthWrite: false })); beam.position.y = -1.9; g.add(beam); g.userData.beam = beam; },
    rex(g) { const b = new T.Group(); g.add(b); g.userData.b = b; const C = 0x3DDC97;
      mesh(new T.BoxGeometry(1.6, 1, .9), C, { y: 2, parent: b }); const neck = new T.Group(); neck.position.set(.8, 2.4, 0); b.add(neck); g.userData.neck = neck;
      mesh(new T.BoxGeometry(1, .6, .7), C, { x: .5, y: .3, parent: neck }); const jaw = new T.Group(); jaw.position.set(.15, 0, 0); neck.add(jaw); mesh(new T.BoxGeometry(.85, .2, .6), 0x1E9A63, { x: .4, y: -.1, parent: jaw }); g.userData.jaw = jaw;
      for (let k = 0; k < 4; k++) mesh(new T.ConeGeometry(.05, .14, 4), 0xffffff, { x: .25 + k * .18, y: .02, z: .25, rz: Math.PI, parent: neck, outline: 0 });
      mesh(new T.SphereGeometry(.1, 8, 6), 0xFF4FD8, { x: .65, y: .5, z: .3, parent: neck, outline: .1, emissive: 0xB0208F });
      const tail = mesh(new T.ConeGeometry(.4, 1.6, 8), C, { x: -1.4, y: 2.2, rz: Math.PI / 2 + .25, parent: b }); g.userData.tail = tail;
      [-1, 1].forEach(s => mesh(new T.BoxGeometry(.3, .1, .1), 0x1E9A63, { x: .8, y: 1.8, z: s * .3, rz: -.6, parent: b, outline: .12 }));
      for (let k = 0; k < 4; k++) mesh(new T.ConeGeometry(.16, .35, 4), 0xFF7A3D, { x: .4 - k * .4, y: 2.6, parent: b, outline: .1 });
      g.userData.legs = [-1, 1].map(s => { const l = new T.Group(); l.position.set(-.1, 1.6, s * .32); b.add(l); mesh(new T.BoxGeometry(.4, 1.3, .32), 0x1E9A63, { y: -.6, parent: l, outline: .08 }); mesh(new T.BoxGeometry(.6, .18, .4), 0x1E9A63, { x: .15, y: -1.25, parent: l, outline: .08 }); return l; }); },
    truck(g) { const b = new T.Group(); g.add(b); g.userData.b = b; mesh(new T.BoxGeometry(1.7, .6, 1.1), 0xFF7A3D, { y: 1.35, parent: b }); mesh(new T.BoxGeometry(.8, .5, 1), 0x7FD1FF, { x: .25, y: 1.85, parent: b, emissive: 0x1B5A8F });
      mesh(new T.BoxGeometry(1.9, .14, 1.3), 0x141B3D, { y: 1.02, parent: b, outline: .05 }); g.userData.wheels = [[-.65, .75], [.65, .75], [-.65, -.75], [.65, -.75]].map(([x, z]) => wheel(g, x, .6, z, .6, .45, 0x2A2F4D)); },
    shuttle(g) { const s = new T.Group(); g.add(s); g.userData.s = s; mesh(new T.CylinderGeometry(1.4, 1.5, .3, 24), 0xAEB8CF, { y: .15, parent: g });
      mesh(new T.CapsuleGeometry(.4, 1.4, 6, 14), 0xF4F6FB, { y: 1.5, parent: s }); mesh(new T.ConeGeometry(.4, .7, 14), 0x22C3B5, { y: 2.6, parent: s });
      [0, 1, 2].forEach(k => { const a = k * Math.PI * 2 / 3; mesh(new T.BoxGeometry(.08, .6, .5), 0x22C3B5, { x: Math.cos(a) * .4, y: .8, z: Math.sin(a) * .4, ry: -a, parent: s, outline: .1 }); });
      const f = new T.Mesh(new T.ConeGeometry(.3, 1.3, 12, 1, true), new T.MeshBasicMaterial({ color: 0xFFB347, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false })); f.rotation.x = Math.PI; f.position.y = .2; f.visible = false; s.add(f); g.userData.f = f; },
    tower(g) { mesh(new T.CylinderGeometry(.35, .5, 4.6, 10), 0xEEF1F8, { y: 2.3, parent: g }); const head = new T.Group(); head.position.y = 4.8; g.add(head); g.userData.head = head;
      mesh(new T.BoxGeometry(.8, .5, .8), 0x4A5280, { parent: head }); [-1, 1].forEach(s => { const beam = new T.Mesh(new T.CylinderGeometry(.08, .9, 16, 12, 1, true), new T.MeshBasicMaterial({ color: s > 0 ? 0x9FD8FF : 0xFF4FD8, transparent: true, opacity: .18, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); beam.position.set(0, 7.5, 0); const piv = new T.Group(); piv.rotation.z = s * .5; piv.add(beam); head.add(piv); }); },
  };
  const VEH_PATH = { buggy: { r: 17.3, sp: .32 }, drone: { r: 6, sp: .3 }, dog: { r: 5.1, sp: -.28 }, mech: { r: 6.9, sp: .12 }, hover: { r: 15.5, sp: -.42 }, sat: { r: 24, sp: .08 }, ufo: { r: 11, sp: .05 }, rex: { r: 18.7, sp: -.07 }, truck: { r: 16.3, sp: .2 }, shuttle: { r: 16.4, sp: 0, a: .78 }, tower: { r: 17.2, sp: 0, a: 2.35 } };
  function setVehicles(list, focusId) {
    let at = null;
    for (const id of list) if (!VEH[id] && VEH_BUILD[id]) { const g = new T.Group(); VEH_BUILD[id](g); g.traverse(o => o.userData.vehicle = id); scene.add(g); VEH[id] = g; g.userData.phase = Math.random() * 6; }
    Object.entries(VEH).forEach(([id, g]) => g.visible = list.includes(id));
    if (focusId && VEH[focusId]) at = VEH[focusId];
    return at;
  }
  function tickVehicles(t, dt) {
    for (const [id, g] of Object.entries(VEH)) { if (!g.visible) continue; const P = VEH_PATH[id], u = g.userData, ph = u.phase;
      if (id === 'drone') { const a = t * P.sp + ph; g.position.set(Math.sin(a) * 9, 7 + Math.sin(t * 1.3) * .6, Math.sin(a) * Math.cos(a) * 9); g.rotation.y = -a; u.rotors.forEach((r, i) => r.rotation.y += dt * 30); continue; }
      if (id === 'sat') { const a = t * P.sp + ph; g.position.set(Math.cos(a) * P.r, 19 + Math.sin(a * 2) * 2, Math.sin(a) * P.r); g.rotation.y = t * .2; continue; }
      if (id === 'ufo') { const a = t * .09 + ph; g.position.set(Math.sin(a * 1.3) * P.r, 6.5 + Math.sin(t) * .4, Math.cos(a) * P.r * .8); g.rotation.y = t * 1.2; u.lights.forEach((l, i) => l.visible = Math.sin(t * 6 + i) > -.3); u.beam.visible = Math.sin(t * .5) > .3; continue; }
      if (id === 'tower') { g.position.set(Math.cos(P.a) * P.r, 0, Math.sin(P.a) * P.r); u.head.rotation.y = t * .8; continue; }
      if (id === 'shuttle') { g.position.set(Math.cos(P.a) * P.r, 0, Math.sin(P.a) * P.r); const cyc = (t + ph * 3) % 22, s = u.s; let y = 0;
        if (cyc > 12 && cyc < 20) { const k = cyc - 12; y = k < 4 ? Math.pow(k, 2) * .9 : Math.pow(8 - k, 2) * .9; u.f.visible = true; u.f.scale.y = 1 + Math.sin(t * 40) * .2; } else u.f.visible = false;
        s.position.y = y; s.rotation.y = cyc > 12 && cyc < 20 ? t * 2 : 0; continue; }
      const a = t * P.sp + ph, r = P.r; g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.rotation.y = P.sp > 0 ? -a - Math.PI / 2 : -a + Math.PI / 2;
      if (id === 'hover') { g.position.y = 1.3 + Math.sin(t * 2.4) * .2; g.rotation.x = Math.sin(t * 1.3) * .08; }
      if (u.wheels) u.wheels.forEach(w => w.rotation.y += dt * 6 * Math.sign(P.sp));
      if (u.legs) { const sw = id === 'rex' ? 2.2 : id === 'mech' ? 2 : 9; u.legs.forEach((l, i) => l.rotation.z = Math.sin(t * sw + i * Math.PI) * (id === 'dog' ? .5 : .35)); }
      if (u.b) u.b.position.y = Math.abs(Math.sin(t * (id === 'dog' ? 9 : 2.2))) * (id === 'dog' ? .12 : .08) + (id === 'truck' ? Math.sin(t * 7) * .04 : 0);
      if (u.jaw) u.jaw.rotation.z = -Math.max(0, Math.sin(t * 1.4)) * .5;
      if (u.neck) u.neck.rotation.z = Math.sin(t * 1.1) * .12;
      if (u.tail) u.tail.rotation.y = Math.sin(t * 2.2) * .25;
    }
  }
  /* ---------- thumbnails for the shop (rendered once) ---------- */
  let thumbR = null; const thumbCache = {};
  function thumb(id) {
    if (thumbCache[id]) return thumbCache[id];
    try {
      if (!thumbR) { thumbR = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); thumbR.setSize(180, 180); thumbR.setPixelRatio(1); thumbR.outputEncoding = T.sRGBEncoding; thumbR.toneMapping = T.ACESFilmicToneMapping; }
      const sc = new T.Scene(); sc.add(new T.HemisphereLight(0xffffff, 0x6655aa, .9)); const dl = new T.DirectionalLight(0xffffff, .7); dl.position.set(4, 8, 6); sc.add(dl);
      const g = new T.Group(); VEH_BUILD[id](g); g.traverse(o => { if (o.material && o.material.blending === T.AdditiveBlending) o.visible = false; }); sc.add(g);
      const box = new T.Box3(); g.traverse(o => { if (o.isMesh && o.visible && o.material !== outlineMat) { o.updateWorldMatrix(true, false); box.expandByObject(o); } }); const c = box.getCenter(new T.Vector3()), s = box.getSize(new T.Vector3()).length();
      const cm = new T.PerspectiveCamera(32, 1, .1, 100); cm.position.set(c.x + s * .95, c.y + s * .55, c.z + s * 1.25); cm.lookAt(c);
      thumbR.render(sc, cm); thumbCache[id] = thumbR.domElement.toDataURL('image/png'); clearTimeout(thumbR._t); thumbR._t = setTimeout(() => { try { thumbR.dispose(); thumbR.forceContextLoss(); } catch (e) {} thumbR = null; }, 1500);
    } catch (e) { thumbCache[id] = ''; }
    return thumbCache[id];
  }
  function drawRocketIcon(paint, decal, flame) {
    const cv = document.createElement('canvas'); cv.width = 180; cv.height = 180; const x = cv.getContext('2d');
    const hex = n => '#' + n.toString(16).padStart(6, '0'); const [b, s] = PAINTS[paint || 'classic'];
    x.lineJoin = 'round'; x.lineWidth = 5; x.strokeStyle = '#141B3D';
    if (flame) { const [f1, f2] = FLAMES[flame]; const grd = x.createLinearGradient(0, 120, 0, 178); grd.addColorStop(0, flame === 'rainbow' ? '#FF5555' : hex(f1)); grd.addColorStop(.5, flame === 'rainbow' ? '#FFD23F' : hex(f1)); grd.addColorStop(1, flame === 'rainbow' ? '#3D8BFF' : hex(f2)); x.fillStyle = grd; x.beginPath(); x.moveTo(72, 128); x.quadraticCurveTo(90, 200, 108, 128); x.fill(); }
    x.fillStyle = '#22C3B5'; [[-1], [1]].forEach(([d]) => { x.beginPath(); x.moveTo(90 + d * 22, 100); x.lineTo(90 + d * 44, 128); x.lineTo(90 + d * 22, 124); x.closePath(); x.fill(); x.stroke(); });
    x.fillStyle = hex(b); x.beginPath(); x.moveTo(68, 128); x.lineTo(72, 58); x.lineTo(108, 58); x.lineTo(112, 128); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#FF7A3D'; x.beginPath(); x.moveTo(72, 58); x.quadraticCurveTo(90, 8, 108, 58); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = hex(s); x.fillRect(71, 62, 38, 8); x.strokeRect(71, 62, 38, 8);
    if (decal && decal !== 'none') { const dc = document.createElement('canvas'); dc.width = 512; dc.height = 384; drawDecal(decal, dc.getContext('2d')); x.save(); x.beginPath(); x.moveTo(69, 126); x.lineTo(73, 72); x.lineTo(107, 72); x.lineTo(111, 126); x.closePath(); x.clip(); x.drawImage(dc, 46, 70, 88, 64); x.restore(); x.beginPath(); x.moveTo(68, 128); x.lineTo(72, 58); x.lineTo(108, 58); x.lineTo(112, 128); x.closePath(); x.stroke(); }
    return cv.toDataURL('image/png');
  }

  /* ===== camera control ===== */
  const ctl = { yaw: .35, pitch: .62, dist: 41, target: new T.Vector3(0, 1.5, 0), auto: true };
  let tween = null;
  function placeCam() {
    const { yaw, pitch, dist, target } = ctl;
    cam.position.set(target.x + Math.cos(yaw) * Math.cos(pitch) * dist, target.y + Math.sin(pitch) * dist, target.z + Math.sin(yaw) * Math.cos(pitch) * dist);
    cam.lookAt(target);
  }
  function animateTo(to, ms = 700) { const from = { yaw: ctl.yaw, pitch: ctl.pitch, dist: ctl.dist, ty: ctl.target.y, tx: ctl.target.x, tz: ctl.target.z }; const t0 = performance.now();
    return new Promise(res => { tween = now => { const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ctl.yaw = from.yaw + (to.yaw - from.yaw) * e; ctl.pitch = from.pitch + ((to.pitch ?? from.pitch) - from.pitch) * e; ctl.dist = from.dist + ((to.dist ?? from.dist) - from.dist) * e;
      ctl.target.set(from.tx + ((to.tx ?? from.tx) - from.tx) * e, from.ty + ((to.ty ?? from.ty) - from.ty) * e, from.tz + ((to.tz ?? from.tz) - from.tz) * e);
      if (k >= 1) { tween = null; res(); } }; }); }
  let drag = null; const el = renderer.domElement;
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw: ctl.yaw, pitch: ctl.pitch, moved: 0 }; ctl.auto = false; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy)); ctl.yaw = drag.yaw + dx * .006; ctl.pitch = Math.min(1.1, Math.max(.22, drag.pitch + dy * .004)); });
  el.addEventListener('pointerup', e => { if (drag && drag.moved < 8) pick(e); drag = null; setTimeout(() => ctl.auto = true, 4000); });
  el.addEventListener('wheel', e => { ctl.dist = Math.min(90, Math.max(18, ctl.dist + e.deltaY * .02)); }, { passive: true });
  const ray = new T.Raycaster(), mv = new T.Vector2();
  function pick(e) { const r = el.getBoundingClientRect(); mv.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mv, cam);
    const hits = ray.intersectObjects(scene.children, true).filter(x => x.object.visible);
    for (const f of pickers) if (f(hits, e)) return;
    if (!quiet && hits.find(x => x.object.userData.krix)) { SFX.tap(); openRide(); return; }
    const hc = hits.find(x => x.object.userData.crew && crew[x.object.userData.crew].g.visible); if (hc) { onCrew && onCrew(hc.object.userData.crew); return; }
    const hg = hits.find(x => x.object.userData.glitch); if (hg && glitch.visible) { onGlitch && onGlitch(); return; }
    const hv = hits.find(x => x.object.userData.vehicle); if (hv) { onVehicle && onVehicle(hv.object.userData.vehicle); return; }
    const hit = hits.find(x => x.object.userData.station); if (hit) enter(hit.object.userData.station); }
  let onVehicle = null, onAssets = null, camFn = null; const ticks = [];
  let busy = false, lock = false, quiet = false, flee = null;
  async function enter(id) {
    if (busy || lock || quiet) return; busy = true; SFX.tap();
    if (id === 'launch') { await animateTo({ yaw: ctl.yaw, pitch: .35, dist: 18, tx: 0, ty: 4, tz: 0 }, 600); openLaunch(); }
    else { const G = groups.find(x => x.st.id === id); const a = Math.atan2(G.g.position.z, G.g.position.x); let y0 = ctl.yaw; const tgt = a + Math.PI; y0 = tgt + Math.atan2(Math.sin(y0 - tgt), Math.cos(y0 - tgt)); ctl.yaw = y0; await animateTo({ yaw: tgt, pitch: .32, dist: 11, tx: G.g.position.x, ty: 2, tz: G.g.position.z }, 650); G.st.open(); }
    busy = false;
  }
  /* ===== label & part refresh ===== */
  function refresh() {
    groups.forEach(G => {
      if (G.st.id === 'launch') return;
      const p = G.st.progress(), stars = p >= .85 ? 3 : p >= .55 ? 2 : p >= .25 ? 1 : 0;
      G.lab.className = 'st-label' + (stars === 3 ? ' done' : '');
      G.lab.innerHTML = '';
      G.lab.append(G.st.name, h('span', { class: 'sub' }, G.st.sub), h('span', { class: 'meter', style: { '--p': Math.round(p * 100) + '%' } }, h('i')), h('span', { class: 'stars' }, '★'.repeat(stars) + '☆'.repeat(3 - stars)));
    });
    STATIONS.forEach(st => { const on = showAll || partBuilt(st.id); parts[st.id].real.visible = on; parts[st.id].ghost.visible = !on; });
  }
  /* sparkle burst */
  const bursts = [];
  function celebrate(id) {
    const g = new T.BufferGeometry(), n = 120, p = new Float32Array(n * 3), v = [];
    for (let i = 0; i < n; i++) { p.set([0, 4, 0], i * 3); v.push(new T.Vector3().randomDirection().multiplyScalar(.12 + Math.random() * .2)); }
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    const pts = new T.Points(g, new T.PointsMaterial({ color: 0xFFD23F, size: .45, transparent: true })); rocket.add(pts); bursts.push({ pts, v, life: 1 });
    const P = parts[id]; if (P) { P.real.scale.setScalar(1.25); setTimeout(() => P.real.scale.setScalar(1), 300); }
  }
  /* launch animation */
  let launching = null; const smoke = [];
  function launch() {
    return new Promise(async res => {
      const missing = STATIONS.filter(st => !partBuilt(st.id)).map(st => st.id);
      STATIONS.forEach(st => { const on = !missing.includes(st.id); parts[st.id].real.visible = on; parts[st.id].ghost.visible = false; junk[st.id].visible = !on; });
      ctl.auto = false;
      const ly = 3.93; ctl.yaw = ly + Math.atan2(Math.sin(ctl.yaw - ly), Math.cos(ctl.yaw - ly));
      await animateTo({ yaw: ly, pitch: .2, dist: 15, tx: 0, ty: 4.2, tz: 0 }, 1000);
      if (missing.length) { bolt(missing.length >= 4 ? 'Uh oh… cardboard, duct tape and a bucket. Hold on tight, Commander!' : 'Hmm, a few parts are made of junk. This could get bumpy!', { ms: 3000 }); await wait(2200); }
      else { bolt('Every part is real. All systems go!', { ms: 2500 }); await wait(1400); }
      await animateTo({ yaw: ly, pitch: .18, dist: 26, tx: 0, ty: 5, tz: 0 }, 800);
      SFX.whoosh(); flame.visible = true;
      launching = { t0: performance.now(), res, missing, wob: missing.length / STATIONS.length, noEngine: missing.includes('robot'), dropped: false };
    });
  }
  function orbit() { launching = null; flame.visible = false; rocket.visible = false; smoke.splice(0).forEach(s => scene.remove(s.s)); }
  function reset() {
    rocket.visible = true; rocket.position.set(0, .6, 0); rocket.rotation.set(0, 0, 0); flame.visible = false; launching = null; ctl.auto = true;
    falling.splice(0).forEach(f => { scene.remove(f.o); rocket.add(f.o); f.o.position.copy(f.o.userData.home.p); f.o.rotation.copy(f.o.userData.home.r); });
    Object.values(junk).forEach(g => g.visible = false);
    animateTo({ yaw: ctl.yaw, pitch: .62, dist: ovDist(), tx: 0, ty: 1.5, tz: 0 }, 900); refresh();
  }
  /* ===== loop ===== */
  let paused = false, last = performance.now(), hideCrewUI = false; const pickers = [];
  /* post: bloom + filmic tone curve (falls back to a plain render if unavailable) */
  let comp = null, finPass = null, bloomP = null;
  /* pick a quality level from real frame times, a few seconds after start; only ever step down after that */
  const pf = { t: 0, n: 0, sum: 0, done: 0 };
  function probe(dt) { pf.t += dt; if (pf.t < 2.5) return; pf.n++; pf.sum += dt; if (pf.n < 90) return; const avg = pf.sum / pf.n; pf.n = 0; pf.sum = 0;
    if (!pf.done) { pf.done = 1; if (avg < .0135) QUAL.set(2); else if (avg > .026) QUAL.set(0); } else if (avg > .03 && QUAL.level > 0) QUAL.set(QUAL.level - 1); }
  function applyQual() { if (bloomP) bloomP.enabled = QUAL.level >= 2; sun.castShadow = QUAL.level >= 1; renderer.shadowMap.enabled = QUAL.level >= 1; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); renderer.setPixelRatio(QUAL.pr()); resize(); shadowDirty = 2; }
  QUAL.listeners.push(() => { if (!paused) applyQual(); else qualPending = true; }); let qualPending = false;
  try { comp = new PFX.EffectComposer(renderer); comp.addPass(new PFX.RenderPass(scene, cam)); bloomP = new PFX.UnrealBloomPass(new T.Vector2(innerWidth, innerHeight), .45, .5, 1.3); bloomP.enabled = QUAL.level >= 2; comp.addPass(bloomP);
    finPass = new PFX.ShaderPass(hubFinal(.8)); comp.addPass(finPass); } catch (e) { comp = null; renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; }
  window.__hub = { get comp() { return comp; }, get fin() { return finPass; }, get bloom() { return bloomP; }, sun, hemi, rim, scene, renderer };
  function resize() { const w = window.innerWidth, hh = window.innerHeight; renderer.setSize(w, hh, false); if (comp) { comp.setPixelRatio(renderer.getPixelRatio()); comp.setSize(w, hh); } cam.aspect = w / hh; cam.fov = w < 700 ? 55 : 42; cam.updateProjectionMatrix(); }
  window.addEventListener('resize', resize);
  const tmp = new T.Vector3();
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (paused) return;
    if (document.querySelector('.screen')) return; // a study screen covers the base: draw nothing
    if (shadowDirty > 0) { shadowDirty--; sun.shadow.needsUpdate = true; }
    probe(dt);
    if (tween) tween(now); else if (ctl.auto && !launching && !camFn) ctl.yaw += dt * .05;
    const t = now / 1000;
    groups.forEach(G => { const u = G.g.userData; if (u.spin) u.spin.rotation.y = t * .6; if (u.ring) u.ring.rotation.z = t * .5; if (u.shuttle) u.shuttle.position.y = 3 + Math.sin(t * 1.4) * .12;
      if (u.arm) u.arm.rotation.z = Math.sin(t * 1.2) * .5; if (u.bubble) u.bubble.position.y = .6 + ((t * .6) % 1) * 1.1; if (u.blink) u.blink.visible = Math.sin(t * 5) > 0; if (u.flag) u.flag.rotation.y = Math.sin(t * 3) * .25; if (u.scope) u.scope.rotation.z = Math.sin(t * .4) * .3; });
    beacon.visible = Math.sin(t * 4) > -.2;
    const ra = t * .12; rover.position.set(Math.cos(ra) * 8.4, 0, Math.sin(ra) * 8.4); rover.rotation.y = -ra - Math.PI / 2 + Math.PI;
    for (let i = bursts.length - 1; i >= 0; i--) { const b = bursts[i]; b.life -= dt * .8; const pa = b.pts.geometry.attributes.position; for (let k = 0; k < b.v.length; k++) { pa.array[k * 3] += b.v[k].x; pa.array[k * 3 + 1] += b.v[k].y; pa.array[k * 3 + 2] += b.v[k].z; } pa.needsUpdate = true; b.pts.material.opacity = Math.max(0, b.life); if (b.life <= 0) { rocket.remove(b.pts); bursts.splice(i, 1); } }
    if (launching) {
      const e = (now - launching.t0) / 1000;
      const L = launching, fw = L.noEngine ? .55 : 1;
      flame.scale.set((1 + Math.sin(t * 40) * .1) * fw, (1 + Math.sin(t * 33) * .2 + Math.min(1, e)) * fw, fw);
      if (L.noEngine) flame.visible = Math.random() > .25;
      if (e > .6) { const k = e - .6; rocket.position.y = .6 + k * k * 4.2 * (1 - .45 * L.wob); rocket.position.x = Math.sin(e * 30) * .03 * Math.max(0, 1.5 - k) + Math.sin(e * 3.1) * 1.2 * L.wob; rocket.rotation.z = Math.sin(e * 6.5) * .22 * L.wob; rocket.rotation.x = Math.cos(e * 4.3) * .1 * L.wob; }
      if (!L.dropped && e > 2.4 && L.missing.length >= 2) { L.dropped = true; const id = L.missing.find(m => m !== 'log') || L.missing[0]; const o = junk[id]; if (o) { o.updateWorldMatrix(true, true); const wp = new T.Vector3(), wq = new T.Quaternion(); o.getWorldPosition(wp); o.getWorldQuaternion(wq); rocket.remove(o); scene.add(o); o.position.copy(wp); o.quaternion.copy(wq); falling.push({ o, v: new T.Vector3((Math.random() - .5) * .15, -.02, .05), spin: (Math.random() - .5) * .3 }); SFX.no(); } }
      if (Math.random() < .7 && rocket.position.y < 30) { const s = new T.Mesh(new T.SphereGeometry(.6 + Math.random() * .8, 8, 6), new T.MeshStandardMaterial({ color: launching.noEngine ? 0x5E6270 : 0xDDE3F0, roughness: 1, transparent: true, opacity: .9 })); s.position.set((Math.random() - .5) * 1.5, Math.max(.4, rocket.position.y - 1.5), (Math.random() - .5) * 1.5); scene.add(s); smoke.push({ s, v: new T.Vector3((Math.random() - .5) * .12, .01, (Math.random() - .5) * .12), life: 1 }); }
      ctl.target.y = Math.max(5, rocket.position.y + 2); ctl.dist = 26 + Math.min(20, rocket.position.y * .4);
      if (e > 5.6 && launching.res) { const r = launching.res; launching.res = null; r({ missing: launching.missing.map(m => JUNK_NAME[m]), stations: launching.missing.map(m => STATIONS.find(s => s.id === m).name) }); }
    }
    /* crew */
    for (const [id, c] of Object.entries(crew)) { const u = c.g.userData;
      if (c.leave) { c.leave = Math.max(0, c.leave - dt * .6); c.g.position.y = Math.pow(1 - c.leave, 2) * 18; c.g.rotation.y += dt * 4; if (!c.leave) { c.g.visible = false; c.g.position.y = 0; u.jet.visible = false; } }
      if (c.arrive) { c.arrive = Math.max(0, c.arrive - dt * .55); c.g.position.y = Math.pow(c.arrive, 2) * 14; u.jet.scale.y = 1 + Math.sin(t * 40) * .3; if (!c.arrive) { u.jet.visible = false; c.cheer = 1.5; } }
      if (c.cheer > 0) { c.cheer -= dt; u.body.position.y = Math.abs(Math.sin(t * 9)) * .35; u.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (2.6 + Math.sin(t * 12) * .3)); }
      else if (c.wave > 0) { c.wave -= dt; u.arms[1].rotation.z = 2.4 + Math.sin(t * 10) * .4; u.body.position.y = 0; }
      else { u.body.position.y = 0; u.arms[0].rotation.z = -.15; u.arms[1].rotation.z = .15 + (c.quest ? Math.max(0, Math.sin(t * 3)) * 2.2 : 0); u.head.rotation.y = Math.sin(t * .7 + id.length) * .4; }
      const vis = c.g.visible && !launching && !paused && !hideCrewUI;
      if (vis) { tmp.set(c.g.position.x, c.g.position.y + 2.6, c.g.position.z).project(cam); }
      const on = vis && tmp.z < 1;
      const sx = (tmp.x + 1) / 2 * innerWidth, sy = (1 - tmp.y) / 2 * innerHeight;
      c.mark.classList.toggle('hidden', !(on && c.quest)); if (on && c.quest) { c.mark.style.left = sx + 'px'; c.mark.style.top = sy + 'px'; }
      if (c.bubT && now > c.bubT) { c.bubT = 0; c.bub.classList.add('hidden'); }
      if (c.bubT) { c.bub.classList.toggle('hidden', !on); c.bub.style.left = sx + 'px'; c.bub.style.top = (sy - (c.quest ? 46 : 4)) + 'px'; }
    }
    /* the Glitch */
    if (glitch.visible) { const gb = glitch.userData.gb;
      if (glitchVanish > 0) { glitchVanish = Math.max(0, glitchVanish - dt * .5); glitch.scale.setScalar(glitchScale * glitchVanish); glitch.rotation.y += dt * 12; glitch.position.y += dt * 3; if (!glitchVanish) glitch.visible = false; }
      else if (flee) { const k = Math.min(1, (performance.now() - flee.t0) / flee.ms), e = k * k * (3 - 2 * k), a = flee.a, b = flee.b, c = flee.c;
        glitch.position.set((1 - e) * (1 - e) * a.x + 2 * (1 - e) * e * b.x + e * e * c.x, (1 - e) * (1 - e) * a.y + 2 * (1 - e) * e * b.y + e * e * c.y, (1 - e) * (1 - e) * a.z + 2 * (1 - e) * e * b.z + e * e * c.z);
        glitch.rotation.y += dt * (4 + k * 10); glitch.scale.setScalar(glitchScale * (1 - k * .6)); gb.position.y = Math.sin(t * 9) * .3;
        if (Math.random() < .35) { const p = glitch.position; zap(p.clone(), p.clone().add(new T.Vector3((Math.random() - .5) * 6, (Math.random() - .5) * 6, (Math.random() - .5) * 6))); }
        if (k >= 1) { glitch.visible = false; glitchGone = true; const r = flee.res; flee = null; r(); } }
      else { glitch.scale.setScalar(glitchScale * (1 + Math.sin(t * 2) * .04)); gb.position.y = Math.sin(t * 1.6) * .5; gb.rotation.y = Math.sin(t * .8) * .5; gb.rotation.z = Math.sin(t * 1.3) * .12; glitch.position.x = -7 + Math.sin(t * .23) * 3; }
      glitch.userData.px.forEach((p, i) => { const a = t * (1.2 + i * .07) + i; p.position.set(Math.cos(a) * 1.8, Math.sin(a * 1.7) * .9, Math.sin(a) * 1.8); p.visible = Math.sin(t * 9 + i * 3) > -.5; });
      glitch.userData.orb.visible = Math.sin(t * 6) > -.3; }
    for (let i = bolts.length - 1; i >= 0; i--) { const b = bolts[i]; b.life -= dt; b.l.material.opacity = Math.max(0, b.life * 2); b.l.visible = Math.random() > .2; if (b.life <= 0) { scene.remove(b.l); bolts.splice(i, 1); } }
    for (let i = fws.length - 1; i >= 0; i--) { const b = fws[i]; b.life -= dt * .55; const pa = b.pts.geometry.attributes.position; for (let k = 0; k < b.v.length; k++) { b.v[k].y -= dt * .06; pa.array[k * 3] += b.v[k].x; pa.array[k * 3 + 1] += b.v[k].y; pa.array[k * 3 + 2] += b.v[k].z; } pa.needsUpdate = true; b.pts.material.opacity = Math.max(0, b.life); if (b.life <= 0) { scene.remove(b.pts); fws.splice(i, 1); } }
    for (let i = blasts.length - 1; i >= 0; i--) { const b = blasts[i]; if (b.delay > 0) { b.delay -= dt; continue; } b.life -= dt; b.o.position.add(b.v); b.v.y -= dt * .2; b.o.rotation.x += b.s; b.o.rotation.z += b.s * .7; b.o.scale.setScalar(Math.max(.01, Math.min(1, b.life))); if (b.life <= 0) { b.o.position.set(0, 0, 0); b.o.rotation.set(0, 0, 0); b.o.scale.setScalar(1); b.o.visible = false; blasts.splice(i, 1); } }
    tickVehicles(t, dt);
    if (flameKind === 'rainbow' && flame.visible) flame.material.color.setHSL((t * .8) % 1, .9, .6);
    if (engineTest > 0) { engineTest -= dt; flame.visible = engineTest > 0; flame.scale.set(1 + Math.sin(t * 40) * .1, 1 + Math.sin(t * 33) * .2, 1); if (engineTest <= 0) flame.scale.set(1, 1, 1); }
    for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.life -= dt * .45; s.s.position.add(s.v); s.s.scale.multiplyScalar(1 + dt * .9); s.s.material.opacity = Math.max(0, s.life * .9); if (s.life <= 0) { scene.remove(s.s); smoke.splice(i, 1); } }
    falling.forEach(f => { f.v.y -= dt * .35; f.o.position.add(f.v); f.o.rotation.x += f.spin; f.o.rotation.z += f.spin * .7; });
    if (camFn && !tween && !launching && !busy && !document.body.classList.contains('building')) camFn(dt); else placeCam();
    krix.rotation.y = t * .03; krixRing.rotation.z = t * .05; krixBits.forEach(b => { const u = b.userData, a = u.a + t * u.s; b.position.set(Math.cos(a) * u.r, Math.sin(a * 1.3) * 3, Math.sin(a) * u.r); b.rotation.set(t * u.s * 3, t, 0); });
    earth.rotation.y = t * .02;
    for (const f of ticks) f(t, dt);
    if (comp) { finPass.uniforms.uT.value = t; comp.render(); } else renderer.render(scene, cam);
    tmp.copy(krix.position).project(cam); { const vis = tmp.z < 1 && !launching && !hideCrewUI && Math.abs(tmp.x) < 1.05 && tmp.y < 1.05; krixLabel.style.display = vis && !quiet ? '' : 'none'; if (vis) { krixLabel.style.left = ((tmp.x + 1) / 2 * innerWidth) + 'px'; krixLabel.style.top = ((1 - tmp.y) / 2 * innerHeight + 70) + 'px'; } }
    const W = window.innerWidth, H = window.innerHeight;
    groups.forEach(G => { tmp.copy(G.anchor); if (G.st.id === 'launch') tmp.set(Math.cos(ctl.yaw) * 5.4, .2, Math.sin(ctl.yaw) * 5.4); tmp.project(cam);
      const vis = tmp.z < 1 && !launching && !quiet; G.lab.style.display = vis ? '' : 'none';
      if (vis) { G.lab.style.left = ((tmp.x + 1) / 2 * W) + 'px'; G.lab.style.top = ((1 - tmp.y) / 2 * H) + 'px'; G.lab.style.zIndex = String(Math.round((1 - tmp.z) * 1000)); } });
  }
  const overviewView = { pitch: .62, dist: 41, tx: 0, ty: 1.5, tz: 0 }; const ovDist = () => [0, 41, 49, 57][islandLvl];
  function focusStation(id, close = true) { const G = groups.find(x => x.st.id === id); if (!G) return Promise.resolve(); const a = Math.atan2(G.g.position.z, G.g.position.x); let tgt = a; ctl.yaw = tgt + Math.atan2(Math.sin(ctl.yaw - tgt), Math.cos(ctl.yaw - tgt)); ctl.auto = false;
    return animateTo({ yaw: tgt + .35, pitch: .42, dist: close ? 17 : 26, tx: G.g.position.x * .8, ty: 2, tz: G.g.position.z * .8 }, 1000); }
  function focusAt(p, d = 14) { const a = Math.atan2(p.z, p.x); ctl.yaw = a + Math.atan2(Math.sin(ctl.yaw - a), Math.cos(ctl.yaw - a)); ctl.auto = false; return animateTo({ yaw: a + .3, pitch: .45, dist: d, tx: p.x, ty: Math.max(1.5, p.y), tz: p.z }, 1000); }
  return {
    init() { buildStations(); buildCrew(); resize(); refresh(); placeCam(); requestAnimationFrame(loop); ASSET.load().then(() => { buildDecor(); if (onAssets) onAssets(); }); },
    scene: () => scene, cam: () => cam, ctl: () => ctl, islandTop: (x, z) => islandTop(x, z), islandR: () => ISL_R[islandLvl], level: () => islandLvl,
    setLevel(l) { if (l === islandLvl) return; buildIsland(l); buildDecor(); }, onIsland(f) { onIsland = f; }, onAssets(f) { onAssets = f; }, onTick(f) { ticks.push(f); }, setCamFn(f) { camFn = f; if (!f) ctl.auto = true; }, enter: id => enter(id), tapCrew: id => onCrew && onCrew(id), isBusy: () => busy || !!tween || !!launching,
    places: () => groups.map(G => ({ id: G.st.id, name: G.st.name, lab: G.lab, x: G.g.position.x, z: G.g.position.z })), crewNow: () => Object.keys(crew).filter(k => crew[k].g.visible).map(k => ({ id: k, x: crew[k].g.position.x, z: crew[k].g.position.z })), addPicker(f) { pickers.push(f); }, krixHeal, halo, busy: () => busy || lock,
    overview(ms = 900) { ctl.auto = true; return animateTo({ yaw: ctl.yaw, ...overviewView, dist: ovDist() }, ms); },
    fly: (to, ms) => { ctl.auto = false; return animateTo(to, ms); }, focusStation, focusAt, lock(v) { lock = v; },
    crewVisible, crewSay, setQuest, crewPos: id => crew[id] ? crew[id].g.position.clone() : null, crewOn: id => !!(crew[id] && crew[id].g.visible),
    crewCheer(secs = 3) { Object.values(crew).forEach(c => { if (c.g.visible) c.cheer = secs; }); }, crewUI(v) { hideCrewUI = !v; },
    onCrew(f) { onCrew = f; }, onGlitch(f) { onGlitch = f; }, onVehicle(f) { onVehicle = f; },
    setQuiet(v) { quiet = v; }, quiet: () => quiet, glitchPos: () => glitch.position.clone(),
    glitchFlee(ms = 3600) { glitch.visible = true; glitchGone = false; glitchVanish = 0; const a = glitch.position.clone(), c = DARK_DIR.clone().multiplyScalar(170).setY(-60), b = a.clone().lerp(c, .35).setY(a.y + 16); return new Promise(res => { flee = { a, b, c, t0: performance.now(), ms, res }; }); },
    darkSide(v) { darkGlow.material.opacity = v ? .42 : 0; darkGlow2.material.opacity = v ? .3 : 0; },
    glitchShow(v) { glitch.visible = v; glitchVanish = 0; glitchGone = !v; }, glitchSize(s) { glitchScale = s; }, glitchVanish() { glitchVanish = 1; },
    glitchZap(target) { const gp = glitch.position.clone().add(glitch.userData.gb.position); zap(gp, target ? new T.Vector3(...target) : new T.Vector3(0, 5, 0)); },
    glitchPos: () => glitch.position.clone(),
    firework, blastParts, showAll(v) { showAll = v; refresh(); },
    setLook, engineTest(s = 2.2) { engineTest = s; SFX.whoosh(); }, setVehicles, vehiclePos: id => VEH[id] ? VEH[id].position.clone() : null, thumb, drawRocketIcon,
    rocketView() { ctl.auto = false; const ly = 3.93; ctl.yaw = ly + Math.atan2(Math.sin(ctl.yaw - ly), Math.cos(ctl.yaw - ly)); return animateTo({ yaw: ly, pitch: .25, dist: 15, tx: 0, ty: 4, tz: 0 }, 900); },
    gl: () => renderer, shadowDirty() { shadowDirty = 2; }, pause(p) { paused = p; if (!p && qualPending) { qualPending = false; applyQual(); } if (!p) last = performance.now(); if (!p) animateTo({ yaw: ctl.yaw, pitch: .62, dist: ovDist(), tx: 0, ty: 1.5, tz: 0 }, 700); },
    refresh, celebrate, launch, reset, orbit, enter, labelEl: id => { const G = groups.find(x => x.st.id === id); return G && G.lab; },
  };
})();
function fallbackHub() {
  const box = h('div', { style: { position: 'fixed', inset: '90px 20px 140px', display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'center', alignContent: 'center', zIndex: 3 } });
  document.body.append(box);
  return { init() { STATIONS.forEach(st => box.append(h('button', { class: 'btn panel', onclick: () => st.open() }, st.name))); box.append(h('button', { class: 'btn orange', onclick: openLaunch }, '🚀 Launch Day')); },
    gl() { return null; }, pause() {}, refresh() {}, celebrate() {}, orbit() {}, launch() { return Promise.resolve({ missing: [], stations: [] }); }, reset() {}, enter() {}, overview() { return Promise.resolve(); }, fly() { return Promise.resolve(); }, focusStation() { return Promise.resolve(); }, focusAt() { return Promise.resolve(); }, lock() {},
    crewVisible() {}, crewSay() {}, setQuest() {}, crewPos() { return null; }, crewOn() { return false; }, crewCheer() {}, crewUI() {}, onCrew() {}, onGlitch() {}, onVehicle() {}, glitchShow() {}, glitchSize() {}, glitchVanish() {}, glitchZap() {}, glitchPos() { return null; },
    firework() {}, blastParts() {}, showAll() {}, setLook() {}, engineTest() {}, setVehicles() {}, vehiclePos() { return null; }, thumb() { return ''; }, drawRocketIcon() { return ''; }, rocketView() { return Promise.resolve(); }, labelEl() { return null; } };
}
