
/* =========================================================
   GLITCH STORM · shared helpers + the hoverbike "Skiff-7"
   Everything here is built in code (no outside model files):
   physically based materials, clear-coat paint, glass, glowing parts.
   Local axes: forward = -Z, up = +Y, right = +X.
   ========================================================= */
const RU = (() => {
  const T = THREE;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* value noise + fbm, seedable, fast enough for terrain */
  function makeNoise(seed) {
    const r = rng(seed), P = new Uint8Array(512), V = new Float32Array(256);
    for (let i = 0; i < 256; i++) { P[i] = i; V[i] = r(); }
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [P[i], P[j]] = [P[j], P[i]]; }
    for (let i = 0; i < 256; i++) P[i + 256] = P[i];
    const f = t => t * t * t * (t * (t * 6 - 15) + 10);
    const n2 = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
      const a = V[P[P[X] + Y]], b = V[P[P[X + 1] + Y]], c = V[P[P[X] + Y + 1]], d = V[P[P[X + 1] + Y + 1]], u = f(xf), v = f(yf);
      return lerp(lerp(a, b, u), lerp(c, d, u), v); };
    const fbm = (x, y, o = 4) => { let s = 0, a = .5, fr = 1; for (let i = 0; i < o; i++) { s += a * n2(x * fr, y * fr); fr *= 2.03; a *= .5; } return s; };
    return { n2, fbm };
  }
  /* weld duplicated vertices so a bevelled extrusion shades smoothly */
  function weld(geo, prec = 2000) {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, map = new Map(), vs = [], idx = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = Math.round(x * prec) + ',' + Math.round(y * prec) + ',' + Math.round(z * prec);
      let j = map.get(k); if (j === undefined) { j = vs.length / 3; map.set(k, j); vs.push(x, y, z); } idx.push(j);
    }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(vs, 3)); out.setIndex(idx); out.computeVertexNormals(); return out;
  }
  const cv = (w, h2, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h2; draw(c.getContext('2d'), c); return c; };
  let _glow = null;
  const glowTex = () => _glow || (_glow = new T.CanvasTexture(cv(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,255,255,.75)'); r.addColorStop(.5, 'rgba(255,255,255,.18)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); })));
  const addMat = (c, o = {}) => new T.MeshBasicMaterial({ color: c, transparent: true, blending: T.AdditiveBlending, depthWrite: false, ...o });
  const sprite = (c, size, op = 1) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: c, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: op })); s.scale.setScalar(size); return s; };
  function dispose(root) { root.traverse(o => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => { for (const k in m) if (m[k] && m[k].isTexture && m[k] !== _glow) m[k].dispose(); m.dispose(); }); }); }
  return { T, clamp, lerp, smooth, rng, makeNoise, weld, cv, glowTex, addMat, sprite, dispose };
})();

const PAINTS = [
  { id: 'red', name: 'Rocket Red', c: 0xe23b25, cost: 0 }, { id: 'blue', name: 'Ocean Blue', c: 0x1a68e0, cost: 0 },
  { id: 'orange', name: 'Sunset Orange', c: 0xff8a1f, cost: 15 }, { id: 'lime', name: 'Lime Rush', c: 0x66d11c, cost: 15 },
  { id: 'white', name: 'Ghost White', c: 0xeef2f8, cost: 25 }, { id: 'black', name: 'Midnight', c: 0x14161f, cost: 25 },
  { id: 'gold', name: 'Champion Gold', c: 0xe8b21c, cost: 50 }];
const LASERS = [
  { id: 'cyan', name: 'Ice Blue', c: 0x35e7ff, cost: 0 }, { id: 'green', name: 'Toxic Green', c: 0x6dff6a, cost: 0 },
  { id: 'pink', name: 'Hot Pink', c: 0xff5ad2, cost: 10 }, { id: 'yellow', name: 'Sun Yellow', c: 0xffe14a, cost: 10 },
  { id: 'red', name: 'Red Alert', c: 0xff4747, cost: 20 }, { id: 'violet', name: 'Violet Storm', c: 0xa37bff, cost: 20 }];

const BIKE = (() => {
  const T = THREE, { clamp, lerp, weld, cv, glowTex, addMat, sprite } = RU;
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, metalness: .6, roughness: .38, ...o });

  function profileGeo(pts, depth, bevel, taperFn) {
    const loop = new T.SplineCurve([...pts.map(([x, y]) => new T.Vector2(x, y)), new T.Vector2(pts[0][0], pts[0][1])]);
    let g = new T.ExtrudeGeometry(new T.Shape(loop.getPoints(160)), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 1, steps: 1 });
    g.rotateY(Math.PI / 2); g = weld(g, 3000);
    g.computeBoundingBox(); const bb = g.boundingBox; g.translate(-(bb.min.x + bb.max.x) / 2, 0, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const f = -p.getZ(i); p.setX(i, p.getX(i) * taperFn(clamp((f + 2.0) / 4.2, 0, 1))); }
    g.computeVertexNormals(); return g;
  }
  const nose = k => k > .5 ? 1 - .8 * Math.pow((k - .5) / .5, 1.5) : 1 - .3 * Math.pow((.5 - k) / .5, 1.6);
  function hullGeometry() {
    return profileGeo([[-1.75, .36], [-1.6, .52], [-1.2, .6], [-.6, .54], [.0, .56], [.5, .68], [1.0, .64], [1.55, .52], [2.05, .4], [2.2, .31], [1.85, .22], [1.0, .2], [.2, .22], [-.8, .2], [-1.55, .24]], .34, .07, nose);
  }
  function chassisGeometry() {
    return profileGeo([[-1.6, .12], [-1.0, .3], [.2, .34], [1.2, .3], [1.9, .2], [1.8, .1], [.8, .06], [-.6, .06], [-1.4, .08]], .3, .05, k => 1 - .35 * Math.abs(k - .45));
  }
  const FLAME_VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const FLAME_FS = 'uniform float uT;uniform vec3 uC;uniform float uB;varying vec2 vUv;void main(){float v=vUv.y;float f=1.-v;float fl=.85+.15*sin(uT*50.+v*18.);float a=pow(f,1.4)*fl*(.55+uB*.5);vec3 col=mix(vec3(1.),uC,smoothstep(.0,.55,v));col=mix(col,uC*.6+vec3(.4,.1,.0)*uB,smoothstep(.5,1.,v));gl_FragColor=vec4(col*(1.2+uB),a);}';
  const flameMat = c => new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uC: { value: new T.Color(c) }, uB: { value: 0 } }, vertexShader: FLAME_VS, fragmentShader: FLAME_FS, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  function tube(points, r, mat, seg = 40) { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a => new T.Vector3(...a))), seg, r, 10, false), mat); m.castShadow = true; return m; }
  function nacelle(side, laserCol) {
    const g = new T.Group();
    const prof = [[.0, 1.35], [.2, 1.34], [.23, 1.25], [.24, 1.0], [.25, .5], [.26, .1], [.25, -.05], [.2, -.1], [.17, -.08]].map(([r, y]) => new T.Vector2(r, y));
    const shell = new T.Mesh(new T.LatheGeometry(prof, 36), M(0x2b303c, { metalness: .85, roughness: .3 })); shell.castShadow = true; g.add(shell);
    const ring = new T.Mesh(new T.TorusGeometry(.215, .03, 10, 36), M(0xcfd6e2, { metalness: 1, roughness: .15 })); ring.position.y = 1.32; ring.rotation.x = Math.PI / 2; g.add(ring);
    const band = new T.Mesh(new T.TorusGeometry(.252, .012, 8, 36), new T.MeshBasicMaterial({ color: laserCol })); band.position.y = .55; band.rotation.x = Math.PI / 2; band.userData.accent = true; g.add(band);
    // fan inside intake (spins)
    const fan = new T.Group();
    for (let i = 0; i < 9; i++) { const b = new T.Mesh(new T.BoxGeometry(.2, .01, .055), M(0x9aa6b8, { metalness: 1, roughness: .25 })); b.position.x = .1; const a = new T.Group(); a.rotation.y = i / 9 * Math.PI * 2; a.add(b); b.rotation.y = .5; fan.add(a); }
    fan.position.y = 1.2; g.add(fan); g.userData.fan = fan;
    const core = new T.Mesh(new T.CylinderGeometry(.045, .045, .12, 12), M(0x111418)); core.position.y = 1.2; g.add(core);
    // exhaust glow (rear end)
    const exh = new T.Mesh(new T.CircleGeometry(.17, 24), new T.MeshBasicMaterial({ color: 0xffffff })); exh.rotation.x = Math.PI / 2; exh.position.y = -.075; exh.material.color.set(laserCol); g.add(exh); g.userData.exh = exh;
    const flame = new T.Mesh(new T.CylinderGeometry(.17, .03, 1, 24, 1, true), flameMat(0x4fc8ff)); flame.geometry.translate(0, -.5, 0); flame.position.y = -.08; g.add(flame); g.userData.flame = flame;
    const flameIn = new T.Mesh(new T.CylinderGeometry(.08, .01, 1, 16, 1, true), flameMat(0xaee8ff)); flameIn.geometry.translate(0, -.5, 0); flameIn.position.y = -.08; g.add(flameIn); g.userData.flameIn = flameIn;
    const halo = sprite(0x6fdcff, 1.2, .8); halo.position.y = -.12; g.add(halo); g.userData.halo = halo;
    // lay the lathe on its side so +Y (intake) points forward (-Z)
    const wrap = new T.Group(); g.rotation.x = -Math.PI / 2; wrap.add(g); wrap.userData = g.userData; return wrap;
  }
  function gun(laserCol) {
    const g = new T.Group();
    const body = new T.Mesh(new T.BoxGeometry(.16, .17, .6), M(0x303642, { metalness: .8, roughness: .32 })); body.castShadow = true; g.add(body);
    const top = new T.Mesh(new T.BoxGeometry(.12, .05, .5), M(0xdfe5ee, { metalness: .9, roughness: .2 })); top.position.set(0, .1, -.02); g.add(top);
    const barrel = new T.Mesh(new T.CylinderGeometry(.034, .04, .95, 14), M(0x1a1d25, { metalness: 1, roughness: .22 })); barrel.rotation.x = Math.PI / 2; barrel.position.z = -.7; barrel.castShadow = true; g.add(barrel);
    for (let i = 0; i < 3; i++) { const r = new T.Mesh(new T.TorusGeometry(.05, .014, 8, 16), M(0xcfd6e2, { metalness: 1, roughness: .2 })); r.position.z = -.4 - i * .28; g.add(r); }
    const coil = new T.Mesh(new T.CylinderGeometry(.046, .046, .22, 12), new T.MeshBasicMaterial({ color: laserCol })); coil.rotation.x = Math.PI / 2; coil.position.z = -.62; coil.userData.accent = true; g.add(coil);
    const tip = new T.Mesh(new T.SphereGeometry(.03, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff })); tip.position.z = -1.2; g.add(tip);
    const flash = sprite(laserCol, .0, 0); flash.position.z = -1.22; g.add(flash); g.userData.flash = flash;
    const muzzle = new T.Object3D(); muzzle.position.z = -1.24; g.add(muzzle); g.userData.muzzle = muzzle;
    return g;
  }
  function decalTexture(name) {
    return new T.CanvasTexture(cv(512, 160, (g) => {
      g.clearRect(0, 0, 512, 160);
      g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(20, 150); g.lineTo(130, 10); g.lineTo(190, 10); g.lineTo(80, 150); g.fill();
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(100, 150); g.lineTo(210, 10); g.lineTo(235, 10); g.lineTo(125, 150); g.fill();
      g.fillStyle = '#fff'; g.font = '700 84px Fredoka, Arial Black, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left';
      g.fillText(String(name || 'SEVEN').toUpperCase().slice(0, 7), 250, 84);
    }));
  }
  function rider(suit) {
    const r = new T.Group();
    const fab = new T.MeshPhysicalMaterial({ color: suit, metalness: .05, roughness: .6, clearcoat: .4 }), arm = new T.MeshPhysicalMaterial({ color: 0x1b1f2a, metalness: .5, roughness: .3, clearcoat: 1 });
    const cap = (a, b, rad, mat) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B); const m = new T.Mesh(new T.CapsuleGeometry(rad, Math.max(.001, L - rad * 2), 6, 12), mat); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); m.castShadow = true; return m; };
    const torso = new T.Group(); torso.position.set(0, .98, .55); r.add(torso); r.userData.torso = torso;
    torso.add(cap([0, 0, 0], [0, .42, -.2], .17, fab));
    const chest = new T.Mesh(new T.CapsuleGeometry(.1, .2, 6, 10), arm); chest.rotation.z = Math.PI / 2; chest.position.set(0, .3, -.17); chest.rotation.x = -.5; chest.castShadow = true; torso.add(chest);
    const pack = new T.Mesh(new T.CapsuleGeometry(.13, .22, 6, 12), M(0xe23b25, { metalness: .5, roughness: .35 })); pack.userData.paint = true; pack.position.set(0, .22, .1); pack.rotation.x = -.4; pack.castShadow = true; torso.add(pack);
    for (const s of [-1, 1]) { const l = sprite(0x6fdcff, .22, .9); l.position.set(s * .08, .12, .2); torso.add(l); }
    // head + helmet
    const head = new T.Group(); head.position.set(0, .62, -.3); torso.add(head); r.userData.head = head;
    const helmet = new T.Mesh(new T.SphereGeometry(.19, 28, 20), new T.MeshPhysicalMaterial({ color: 0xe23b25, metalness: .3, roughness: .25, clearcoat: 1, clearcoatRoughness: .08 })); helmet.userData.paint = true; helmet.scale.set(1, .96, 1.08); helmet.castShadow = true; head.add(helmet);
    const visor = new T.Mesh(new T.SphereGeometry(.2, 28, 20, -Math.PI / 2 - 1.0, 2.0, .42, 1.0), new T.MeshPhysicalMaterial({ color: 0x101a2e, metalness: 1, roughness: .05, clearcoat: 1, envMapIntensity: 2.2 })); visor.rotation.y = 0; visor.scale.set(1.01, 1, 1.09); head.add(visor);
    const stripe = new T.Mesh(new T.TorusGeometry(.172, .012, 8, 36, Math.PI), new T.MeshBasicMaterial({ color: 0xffffff })); stripe.rotation.set(0, Math.PI / 2, 0); stripe.userData.accent = true; head.add(stripe);
    // arms to the grips
    for (const s of [-1, 1]) {
      const sh = [s * .21, .36, -.12], el = [s * .36, .12, -.2], hand = [s * .34, -.17, -.58];
      torso.add(cap(sh, el, .06, fab)); torso.add(cap(el, hand, .052, fab));
      const glove = new T.Mesh(new T.SphereGeometry(.062, 12, 10), M(0x20242d, { metalness: .2, roughness: .6 })); glove.position.set(...hand); torso.add(glove);
      const pad = new T.Mesh(new T.SphereGeometry(.075, 12, 10), arm); pad.position.set(s * .22, .4, -.2); pad.scale.set(1, .7, 1); torso.add(pad);
    }
    // legs
    for (const s of [-1, 1]) {
      const hip = new T.Vector3(s * .12, 1.0, .5), knee = new T.Vector3(s * .36, .88, .05), foot = new T.Vector3(s * .5, .58, .12);
      r.add(cap(hip.toArray(), knee.toArray(), .085, fab)); r.add(cap(knee.toArray(), foot.toArray(), .07, fab));
      const boot = new T.Mesh(new T.BoxGeometry(.12, .1, .27), M(0x232832, { metalness: .4, roughness: .5 })); boot.position.set(foot.x, foot.y - .03, foot.z - .06); boot.castShadow = true; r.add(boot);
      const kp = new T.Mesh(new T.SphereGeometry(.075, 10, 8), arm); kp.position.copy(knee); kp.scale.set(1, .8, 1.2); r.add(kp);
    }
    // scarf (animated strip)
    const scarf = []; const sc = new T.Group(); sc.position.set(0, .5, .02); head.parent.add(sc);
    for (let i = 0; i < 7; i++) { const seg = new T.Mesh(new T.BoxGeometry(.13 - i * .008, .012, .16), new T.MeshStandardMaterial({ color: 0xffc928, roughness: .8, emissive: 0x442200, side: T.DoubleSide })); seg.position.z = .08 + i * .15; seg.castShadow = false; sc.add(seg); scarf.push(seg); }
    r.userData.scarf = scarf; r.userData.scarfRoot = sc;
    return r;
  }

  function build(opt = {}) {
    const paint = opt.paint || 0xe23b25, laser = opt.laser || 0x35e7ff, root = new T.Group(), body = new T.Group(); root.add(body);
    const hullMat = new T.MeshPhysicalMaterial({ color: paint, metalness: .55, roughness: .32, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.2 });
    const hull = new T.Mesh(hullGeometry(), hullMat); hull.castShadow = true; hull.receiveShadow = true; body.add(hull);
    // dark belly plate + centre spine
    const belly = new T.Mesh(chassisGeometry(), M(0x1a1d25, { metalness: .85, roughness: .42 })); belly.position.set(0, 0, 0); belly.castShadow = true; body.add(belly);
    const spine = new T.Mesh(new T.BoxGeometry(.05, .03, 1.5), new T.MeshBasicMaterial({ color: laser })); spine.position.set(0, .745, -.5); spine.userData.accent = true; body.add(spine);
    // windscreen
    const glass = new T.Mesh(new T.SphereGeometry(1, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhysicalMaterial({ color: 0x86d8ff, metalness: 0, roughness: .03, transparent: true, opacity: .28, envMapIntensity: 2.4, clearcoat: 1, side: T.DoubleSide, depthWrite: false }));
    glass.scale.set(.3, .3, .8); glass.position.set(0, .66, -.55); glass.rotation.x = -.18; body.add(glass);
    // seat
    const seat = new T.Mesh(new T.CapsuleGeometry(.2, .55, 8, 16), M(0x14161c, { metalness: .1, roughness: .85 })); seat.rotation.x = Math.PI / 2; seat.scale.set(1.2, 1, .5); seat.position.set(0, .7, .62); seat.castShadow = true; body.add(seat);
    // handlebars + dash
    const bar = tube([[-.46, .96, -.08], [-.24, 1.0, -.22], [0, 1.02, -.26], [.24, 1.0, -.22], [.46, .96, -.08]], .026, M(0x2d3340, { metalness: .9, roughness: .3 }), 40); body.add(bar);
    for (const s of [-1, 1]) { const grip = new T.Mesh(new T.CylinderGeometry(.04, .04, .2, 12), M(0x15171d, { metalness: .1, roughness: .8 })); grip.rotation.z = Math.PI / 2; grip.position.set(s * .44, .96, -.06); body.add(grip); }
    const dashTex = new T.CanvasTexture(cv(256, 128, (g) => { g.fillStyle = '#05121c'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#35e7ff'; g.lineWidth = 4; g.strokeRect(6, 6, 244, 116); g.fillStyle = '#35e7ff'; for (let i = 0; i < 12; i++) g.fillRect(16 + i * 18, 90 - i * 5, 12, 20 + i * 5); g.font = '700 22px Arial'; g.fillText('SKIFF-7', 20, 34); }));
    const dash = new T.Mesh(new T.PlaneGeometry(.3, .15), new T.MeshBasicMaterial({ map: dashTex })); dash.position.set(0, .86, -.62); dash.rotation.x = -.95; body.add(dash);
    // headlight + front strip
    const head = new T.Mesh(new T.BoxGeometry(.32, .05, .06), new T.MeshBasicMaterial({ color: 0xffffff })); head.position.set(0, .4, -2.12); head.rotation.x = .2; body.add(head);
    const hl = sprite(0xcff6ff, .9, .85); hl.position.set(0, .4, -2.2); body.add(hl);
    // side pods with guns + engines
    const guns = [], engines = [];
    for (const s of [-1, 1]) {
      const pod = new T.Mesh(new T.CapsuleGeometry(.1, .8, 8, 14), M(0xdce2ec, { metalness: .5, roughness: .25, clearcoat: 1 })); pod.rotation.x = Math.PI / 2; pod.position.set(s * .36, .36, -.7); pod.castShadow = true; body.add(pod);
      const gn = gun(laser); gn.position.set(s * .4, .34, -1.2); body.add(gn); guns.push(gn);
      const strut = tube([[s * .22, .42, .9], [s * .38, .46, 1.1], [s * .5, .5, 1.3]], .035, M(0x2b303c, { metalness: .9, roughness: .3 })); body.add(strut);
      const nc = nacelle(s, laser); nc.position.set(s * .52, .5, 1.62); nc.scale.set(1.0, 1.0, .72); nc.rotation.x = 0; body.add(nc); engines.push(nc);
      const wing = new T.Mesh(new T.BoxGeometry(.5, .03, .55), hullMat); wing.position.set(s * .6, .86, 1.7); wing.rotation.set(0, s * -.2, s * .45); wing.castShadow = true; body.add(wing);
    }
    // hover pads + underglow
    const pads = [];
    for (const [x, z] of [[0, -1.15], [-.6, 1.0], [.6, 1.0]]) {
      const p = new T.Mesh(new T.CylinderGeometry(.26, .3, .06, 28), M(0x14171e, { metalness: .9, roughness: .3 })); p.position.set(x, .06, z); body.add(p);
      const rg = new T.Mesh(new T.TorusGeometry(.24, .016, 8, 32), new T.MeshBasicMaterial({ color: laser })); rg.rotation.x = Math.PI / 2; rg.position.set(x, .025, z); rg.userData.accent = true; body.add(rg);
      const gl = sprite(laser, 1.1, .5); gl.position.set(x, -.05, z); body.add(gl); pads.push(gl);
    }
    const under = new T.PointLight(laser, 6, 7, 1.6); under.position.set(0, -.15, 0); body.add(under);
    // number plate decals
    const dtex = decalTexture(opt.name); dtex.anisotropy = 4;
    for (const s of [-1, 1]) { const d = new T.Mesh(new T.PlaneGeometry(1.0, .31), new T.MeshBasicMaterial({ map: dtex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, opacity: .92 })); d.position.set(s * .405, .44, .08); d.rotation.y = s * Math.PI / 2; if (s < 0) d.rotation.y = -Math.PI / 2; body.add(d); }
    const rd = rider(opt.suit || 0x1f5cff); rd.scale.setScalar(1.0); rd.position.set(0, -.02, .16); body.add(rd);
    // rider heading shield light
    const bikeObj = {
      root, body, hull, hullMat, guns, engines, rider: rd, pads, under, laser,
      muzzleWorld(i, out) { guns[i].userData.muzzle.getWorldPosition(out); return out; },
      setPaint(c) { hullMat.color.setHex(c); root.traverse(o => { if (o.userData && o.userData.paint && o.material) o.material.color.setHex(c); }); },
      setLaser(c) { laser2(c); },
      update(dt, s, t) {
        const sp = s.speed01 || 0, bo = s.boost || 0;
        for (const e of engines) {
          e.userData.fan.rotation.y += dt * (18 + sp * 60 + bo * 40);
          const L = .5 + sp * .9 + bo * 1.6, flick = 1 + Math.sin(t * 60 + e.position.x * 9) * .08;
          e.userData.flame.scale.set(1 + bo * .5, L * flick, 1 + bo * .5); e.userData.flameIn.scale.set(1, L * .6 * flick, 1);
          e.userData.halo.scale.setScalar(.9 + sp * .5 + bo * .9);
          for (const f of [e.userData.flame, e.userData.flameIn]) { f.material.uniforms.uT.value = t; f.material.uniforms.uB.value = bo; f.material.uniforms.uC.value.setHex(bo > .3 ? 0xffb04a : 0x3fb8ff); }
        }
        for (const g of guns) { const f = g.userData.flash; f.material.opacity = Math.max(0, f.material.opacity - dt * 14); f.scale.setScalar(Math.max(.01, f.material.opacity * .9)); }
        pads.forEach((p, i) => { p.material.opacity = .42 + .12 * Math.sin(t * 5 + i * 2); });
        // rider leans into the turn
        rd.userData.torso.rotation.z = -(s.bank || 0) * .22; rd.userData.torso.rotation.x = -(s.pitch || 0) * .3 + bo * .18;
        rd.userData.head.rotation.y = -(s.steer || 0) * .25;
        const sc = rd.userData.scarf; for (let i = 0; i < sc.length; i++) { const k = i / sc.length; sc[i].position.x = Math.sin(t * 13 - i * .9) * .05 * (1 + k) * (.4 + sp); sc[i].position.y = Math.sin(t * 11 - i * 1.1) * .035 * k * (.3 + sp) - k * .08 * (1 - sp); sc[i].rotation.z = Math.sin(t * 12 - i) * .35 * k; }
        under.intensity = 5 + sp * 2 + bo * 4;
      },
      fire(i) { const f = guns[i].userData.flash; f.material.opacity = 1; }
    };
    bikeObj.setPaint(paint);
    function laser2(c) { bikeObj.laser = c; root.traverse(o => { if (o.userData && o.userData.accent && o.material && o.material.color) o.material.color.setHex(c); }); pads.forEach(p => p.material.color.setHex(c)); under.color.setHex(c); guns.forEach(g => g.userData.flash.material.color.setHex(c)); engines.forEach(e => e.userData.exh.material.color.setHex(c)); }
    return bikeObj;
  }
  return { build };
})();
