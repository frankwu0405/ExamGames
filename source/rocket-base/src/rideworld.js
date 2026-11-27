
/* =========================================================
   PLANET KRIX · the crystal planet the Glitch took over.
   Three zones; each has Glitch Nests that pour out swarms.
   ========================================================= */
const GEMC = '#4ff0ff';
const SORTIES = [
  { id: 'dunes', name: 'Red Dunes', ic: '🏜️', jobs: ['nest', 'cage', 'race'], nests: 3, boss: 'gunship', prize: 20, extra: { drone: 2 },
    seed: 11, A: 150, amp: 26, dune: 3, mesa: 28, canyon: 16, rocks: 160, pillars: 10, spires: 14, isles: 3, rings: 8, plants: 0,
    sky: { top: '#27468f', mid: '#d0709a', hor: '#ffb38a', sun: '#fff0c8', dir: [.55, .3, -.78], stars: .1, cloud: .5, sunPow: 1.0 }, fog: '#e0907e', fogD: .0021, sunI: 2.4, hemi: [0xc8d0ff, 0x8a4a3a, .7], exposure: 1.0, bloom: .6,
    pal: { low: '#b8603e', mid: '#d88a5a', high: '#a24c38', rock: '#6e3430', snow: '#ffd2a8', sand: '#eaa870' } },
  { id: 'canyon', name: 'Crystal Canyon', ic: '💠', jobs: ['nest', 'cage', 'chase', 'race'], nests: 4, boss: 'gunship2', prize: 30, extra: { drone: 2, turret: 2 },
    seed: 23, A: 150, amp: 30, dune: 1, mesa: 36, canyon: 26, rocks: 140, pillars: 14, spires: 20, isles: 4, rings: 8, plants: 70, plantC: '#7affd0',
    sky: { top: '#1a1450', mid: '#5a2f8f', hor: '#ff7f9c', sun: '#ffd6e0', dir: [-.5, .28, -.82], stars: .4, cloud: .45, sunPow: .8 }, fog: '#6a3f8a', fogD: .0023, sunI: 2.1, hemi: [0xa89cff, 0x2a1a4a, .75], exposure: 1.05, bloom: .8,
    pal: { low: '#3a3a7a', mid: '#5a50a0', high: '#b090d0', rock: '#2a2050', snow: '#e8d8ff', sand: '#7a6ab0' } },
  { id: 'core', name: 'Glitch Core', ic: '🌀', jobs: ['nest', 'cage', 'chase', 'nest'], nests: 5, boss: 'core', prize: 45, extra: { drone: 3, turret: 3 }, storm: true,
    seed: 37, A: 150, amp: 34, dune: 0, mesa: 30, canyon: 22, rocks: 150, pillars: 12, spires: 18, isles: 4, rings: 8, plants: 60, plantC: '#ff5ad0',
    sky: { top: '#05060f', mid: '#1a1538', hor: '#5a2068', sun: '#ff6a9a', dir: [.1, .45, -.88], stars: .9, cloud: .9, sunPow: .35 }, fog: '#2a1440', fogD: .003, sunI: 1.2, hemi: [0x8a7cff, 0x281a40, 1.05], exposure: 1.4, bloom: 1.0,
    pal: { low: '#2c2836', mid: '#4a3054', high: '#7a3a62', rock: '#1d1a2a', snow: '#ff7ac0', sand: '#3a3040' } },
];

const RWORLD = (() => {
  const T = THREE, { clamp, lerp, smooth, rng, makeNoise, glowTex } = RU;
  const col = h => new T.Color(h), _E = new T.Euler(), _Q = new T.Quaternion(), _S = new T.Vector3(), _M = new T.Matrix4();

  /* ---------- sky ---------- */
  const SKY_VS = 'varying vec3 vD;void main(){vD=normalize(position);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_Position.z=gl_Position.w;}';
  const SKY_FS = `varying vec3 vD;uniform vec3 uTop,uMid,uHor,uSun;uniform vec3 uSunDir;uniform float uT,uStars,uCloud,uFlash,uSunPow;
  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p*=2.02;a*=.5;}return s;}
  void main(){vec3 d=normalize(vD);float y=d.y;
   vec3 c=mix(uHor,uMid,smoothstep(-.02,.22,y));c=mix(c,uTop,smoothstep(.12,.8,y));
   float sd=max(dot(d,normalize(uSunDir)),0.);c+=uSun*(pow(sd,uSunPow*6.)*.35+pow(sd,90.)*.9+pow(sd,1200.)*8.);
   if(y>0.){vec2 uv=d.xz/(y+.22)*1.3+vec2(uT*.01,uT*.004);float n=fbm(uv*1.6);float cl=smoothstep(1.-uCloud*.75,1.05-uCloud*.2,n+.12);
     float lit=smoothstep(.25,.9,fbm(uv*1.6+normalize(uSunDir).xz*.35)*1.0+.1);vec3 cc=mix(uMid*.55,uSun*1.1+uHor*.4,pow(1.-lit,1.4)*.8+sd*.3);cl*=smoothstep(.0,.18,y);c=mix(c,cc,cl*.85);
     float st=step(.9965,h21(floor(d.xz/(y+.3)*260.)))*uStars*smoothstep(.1,.4,y)*(1.-cl);c+=vec3(.9,.95,1.)*st*1.6;
     c+=vec3(.35,.1,.6)*uStars*pow(max(0.,sin(d.x*5.+fbm(d.xz*4.+uT*.05)*4.)),6.)*smoothstep(.2,.7,y)*.3*step(.8,uStars);}
   c+=vec3(.7,.8,1.)*uFlash*(.35+.65*smoothstep(-.1,.7,y));
   gl_FragColor=vec4(c,1.);}`;
  function skyMaterial(s) {
    return new T.ShaderMaterial({ vertexShader: SKY_VS, fragmentShader: SKY_FS, side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
      uniforms: { uTop: { value: col(s.top) }, uMid: { value: col(s.mid) }, uHor: { value: col(s.hor) }, uSun: { value: col(s.sun) }, uSunDir: { value: new T.Vector3(...s.dir).normalize() }, uT: { value: 0 }, uStars: { value: s.stars }, uCloud: { value: s.cloud }, uFlash: { value: 0 }, uSunPow: { value: s.sunPow } } });
  }

  /* ---------- terrain: an arena basin ringed by cliffs, with mesas, a winding canyon and dunes ---------- */
  function makeHeight(cfg) {
    const N = makeNoise(cfg.seed), N2 = makeNoise(cfg.seed + 99), A = cfg.A;
    const cy = x => Math.sin(x * .013 + cfg.seed) * 48 + Math.sin(x * .031) * 12;
    const h = (x, z) => {
      const r = Math.hypot(x, z), n = N.fbm(x * .009 + 7, z * .009 + 3, 4), m = N2.fbm(x * .014 + 5, z * .014 + 9, 3);
      let y = (n - .45) * cfg.amp + Math.sin(x * .05 + n * 6) * cfg.dune * (.5 + .5 * Math.sin(z * .02));
      const mesa = smooth(.56, .62, m) * cfg.mesa; y += Math.floor(mesa / 7) * 7 + smooth(.5, 1, (mesa % 7) / 7) * 7 * (mesa > 0 ? 1 : 0); // stepped flat-top mesas
      const d = Math.abs(z - cy(x)); y -= cfg.canyon * smooth(30, 7, d);
      y = lerp(y, y * .25 - 2, smooth(26, 8, Math.hypot(x + A * .72, z - cy(-A * .72)))); // flat start pad
      y += smooth(A * .9, A * 1.2, r) * (120 + m * 90) + smooth(A * 1.2, A * 2, r) * 60; // the cliff ring
      return y;
    };
    return { h, cy, A };
  }
  function buildTerrain(cfg, H, scene) {
    const SIZE = cfg.A * 4, RES = QUAL.level >= 2 ? 220 : 170, geo = new T.PlaneGeometry(SIZE, SIZE, RES, RES); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position, colr = new Float32Array(p.count * 3), pal = {}; for (const k in cfg.pal) pal[k] = col(cfg.pal[k]);
    const N = makeNoise(cfg.seed + 5), tmp = new T.Color(), cell = SIZE / RES;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = H.h(x, z); p.setY(i, y);
      const hl = H.h(x - cell, z), hr = H.h(x + cell, z), hu = H.h(x, z - cell), hd = H.h(x, z + cell);
      const slope = clamp(Math.hypot(hr - hl, hd - hu) / (2 * cell), 0, 2), curv = y - (hl + hr + hu + hd) / 4, nz = N.fbm(x * .02, z * .02, 3);
      const band = .5 + .5 * Math.sin(y * .5 + nz * 5);
      tmp.copy(pal.low).lerp(pal.mid, smooth(-12, 14, y + nz * 16)).lerp(pal.high, smooth(24, 70, y + nz * 18));
      tmp.lerp(pal.sand, smooth(.25, .0, slope) * .55);
      const rock = smooth(.5, 1.05, slope); tmp.lerp(pal.rock, rock * .8).lerp(pal.high, band * rock * .35);
      tmp.lerp(pal.snow, smooth(120, 190, y) * .7);
      const ao = clamp(1 + curv * .1, .45, 1.12); colr[i * 3] = tmp.r * ao; colr[i * 3 + 1] = tmp.g * ao; colr[i * 3 + 2] = tmp.b * ao;
    }
    geo.setAttribute('color', new T.BufferAttribute(colr, 3)); geo.computeVertexNormals();
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0, envMapIntensity: .35 });
    mat.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWP;float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
float g1=vn2(vWP.xz*.6),g2=vn2(vWP.xz*3.1),g3=vn2(vWP.xz*.08);diffuseColor.rgb*=.8+.3*g1+.2*(g2-.5)+.25*(g3-.5);
float st=sin(vWP.y*1.6+g1*2.)*.5+.5;diffuseColor.rgb*=.9+.14*st;`);
    };
    const m = new T.Mesh(geo, mat); m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
    return m;
  }

  /* ---------- props ---------- */
  function rockGeo(seed = 5, d = 2) {
    const g = new T.IcosahedronGeometry(1, d), p = g.attributes.position, N = makeNoise(seed);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .72 + .5 * N.fbm(x * 1.7 + 4, z * 1.7 + y * 1.3, 3); p.setXYZ(i, x * k, y * k * .85, z * k); }
    g.computeVertexNormals(); return g;
  }
  const inArena = (H, x, z, pad = 0) => Math.hypot(x, z) < H.A * .86 - pad;
  function scatter(cfg, H, scene, out) {
    const r = rng(cfg.seed * 7 + 1), pal = cfg.pal, d = new T.Object3D(), c = new T.Color();
    // boulders
    const rocks = new T.InstancedMesh(rockGeo(), new T.MeshStandardMaterial({ roughness: .95, metalness: 0, color: 0xffffff, flatShading: true }), cfg.rocks), cs = [col(pal.rock), col(pal.high), col(pal.mid)];
    for (let i = 0, n = 0; i < cfg.rocks && n < 4000; n++) { const a = r() * 6.283, rad = Math.sqrt(r()) * H.A * 1.15, x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      const s = .8 + Math.pow(r(), 2.4) * 6; d.position.set(x, H.h(x, z) + s * .1, z); d.rotation.set(r() * 6, r() * 6, r() * 6); d.scale.set(s * (.8 + r() * .6), s * (.6 + r() * .6), s * (.8 + r() * .6)); d.updateMatrix();
      rocks.setMatrixAt(i, d.matrix); rocks.setColorAt(i, c.copy(cs[i % 3]).multiplyScalar(.75 + r() * .45)); i++; }
    rocks.castShadow = rocks.receiveShadow = true; rocks.frustumCulled = false; scene.add(rocks);
    // tall rock pillars to weave between
    out.pillars = []; const pg = new T.CylinderGeometry(1, 1.35, 1, 9, 6), pp = pg.attributes.position, PN = makeNoise(cfg.seed + 3);
    for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), k = .8 + .45 * PN.fbm(x * 2 + y * 3, z * 2 + 9, 3); pp.setXYZ(i, x * k, y, z * k); } pg.computeVertexNormals(); pg.translate(0, .5, 0);
    const pm = new T.MeshStandardMaterial({ color: col(pal.rock).lerp(col(pal.high), .35), roughness: .92, flatShading: true });
    for (let k = 0, n = 0; k < cfg.pillars && n < 400; n++) { const a = r() * 6.283, rad = H.A * (.2 + r() * .62), x = Math.cos(a) * rad, z = Math.sin(a) * rad; if (Math.hypot(x + H.A * .72, z - H.cy(-H.A * .72)) < 30) continue;
      const w = 3.5 + r() * 3, ht = 26 + r() * 30, m = new T.Mesh(pg, pm); m.scale.set(w, ht, w); m.position.set(x, H.h(x, z) - 3, z); m.rotation.y = r() * 6; m.castShadow = m.receiveShadow = true; scene.add(m);
      const cap = new T.Mesh(rockGeo(cfg.seed + k), pm); cap.scale.set(w * 1.6, w * .8, w * 1.6); cap.position.set(x, m.position.y + ht, z); cap.castShadow = true; scene.add(cap); out.pillars.push({ x, z, w: w * 1.35, top: m.position.y + ht + w * .5 }); k++; }
    // alien plants (glowing bulbs) for life
    if (cfg.plants) { const sg = new T.SphereGeometry(1, 10, 8), stem = new T.CylinderGeometry(.12, .2, 1, 6); stem.translate(0, .5, 0);
      const bm = new T.MeshStandardMaterial({ color: 0x1a1030, emissive: col(cfg.plantC), emissiveIntensity: 1.3, roughness: .4 }), sm = new T.MeshStandardMaterial({ color: col(pal.rock).multiplyScalar(.7), roughness: .8 });
      const bulbs = new T.InstancedMesh(sg, bm, cfg.plants), stems = new T.InstancedMesh(stem, sm, cfg.plants);
      for (let i = 0, n = 0; i < cfg.plants && n < 3000; n++) { const a = r() * 6.283, rad = Math.sqrt(r()) * H.A * .9, x = Math.cos(a) * rad, z = Math.sin(a) * rad, y = H.h(x, z); if (y > 20) continue; const ht = 1.5 + r() * 3.5, s = .35 + r() * .5;
        d.position.set(x, y, z); d.rotation.set((r() - .5) * .4, 0, (r() - .5) * .4); d.scale.set(1, ht, 1); d.updateMatrix(); stems.setMatrixAt(i, d.matrix);
        d.position.set(x, y + ht, z); d.scale.set(s, s * 1.2, s); d.updateMatrix(); bulbs.setMatrixAt(i, d.matrix); i++; }
      bulbs.frustumCulled = stems.frustumCulled = false; stems.castShadow = true; scene.add(bulbs, stems); }
  }
  /* crystal clusters: shoot them to break out 💎 */
  function crystals(cfg, H, scene, out) {
    const r = rng(cfg.seed * 5 + 9), cc = col(GEMC), cgeo = new T.OctahedronGeometry(1, 0); cgeo.scale(.42, 2, .42); cgeo.translate(0, 1.4, 0);
    const mat = new T.MeshPhysicalMaterial({ color: cc, emissive: cc, emissiveIntensity: 1.1, metalness: .1, roughness: .1, clearcoat: 1, flatShading: true });
    const base = new T.MeshStandardMaterial({ color: col(cfg.pal.rock), roughness: .9, flatShading: true }), rg = rockGeo(cfg.seed + 7, 1);
    out.spires = [];
    const make = (x, y, z, s) => { const g = new T.Group(); g.position.set(x, y, z); const b = new T.Mesh(rg, base); b.scale.set(s * 1.4, s * .6, s * 1.4); b.castShadow = true; g.add(b);
      for (let j = 0; j < 5; j++) { const m = new T.Mesh(cgeo, mat); const k = s * (.5 + r() * .7); m.scale.setScalar(k); m.position.set((r() - .5) * s * 1.2, s * .2, (r() - .5) * s * 1.2); m.rotation.set((r() - .5) * .9, r() * 6, (r() - .5) * .9); g.add(m); }
      scene.add(g); out.spires.push({ g, pos: new T.Vector3(x, y + s * 1.6, z), r: s * 1.7, s }); };
    for (let k = 0, n = 0; k < cfg.spires && n < 600; n++) { const a = r() * 6.283, rad = H.A * (.12 + r() * .72), x = Math.cos(a) * rad, z = k % 3 === 0 ? H.cy(x) + (r() - .5) * 10 : Math.sin(a) * rad; if (!inArena(H, x, z, 8)) continue; make(x, H.h(x, z) - .5, z, 2.2 + r() * 1.6); k++; }
    // sky islands with crystals on top (fly high to reach them)
    out.islands = new T.Group(); scene.add(out.islands); const N = makeNoise(cfg.seed + 77), pal = cfg.pal;
    for (let k = 0; k < cfg.isles; k++) {
      const a = k / cfg.isles * 6.283 + r() * .6, rad = H.A * (.3 + r() * .4), x = Math.cos(a) * rad, z = Math.sin(a) * rad, s = 9 + r() * 7, y = Math.max(H.h(x, z) + 40, 62 + r() * 22);
      const top = new T.CylinderGeometry(s, s * .9, 3, 22, 2), tp = top.attributes.position; for (let i = 0; i < tp.count; i++) if (tp.getY(i) > 0) tp.setY(i, tp.getY(i) + (N.fbm(tp.getX(i) * .1 + k, tp.getZ(i) * .1, 3) - .45) * 2.5); top.computeVertexNormals();
      const isl = new T.Group(), tm = new T.Mesh(top, new T.MeshStandardMaterial({ color: col(pal.sand), roughness: .95, flatShading: true })); tm.castShadow = tm.receiveShadow = true;
      const under = new T.ConeGeometry(s * .9, s * 1.7, 14, 4, true); under.rotateX(Math.PI); under.translate(0, -s * .85 - 1.5, 0); const up = under.attributes.position;
      for (let i = 0; i < up.count; i++) { const f = N.fbm(up.getX(i) * .12 + k * 3, up.getZ(i) * .12 + up.getY(i) * .1, 3); up.setXYZ(i, up.getX(i) * (.8 + f * .5), up.getY(i) + (f - .5) * 3, up.getZ(i) * (.8 + f * .5)); } under.computeVertexNormals();
      const un = new T.Mesh(under, new T.MeshStandardMaterial({ color: col(pal.rock), roughness: .95, flatShading: true })); un.castShadow = true; isl.add(tm, un);
      isl.position.set(x, y, z); isl.userData = { y0: y, bob: r() * 6 }; out.islands.add(isl); make(x, y + 1.5, z, 2.4); out.spires[out.spires.length - 1].isl = isl;
    }
  }
  /* the Glitch's force wall at the edge of the arena */
  function wall(cfg, H, scene, out) {
    const geo = new T.CylinderGeometry(H.A * .93, H.A * .93, 260, 96, 1, true), mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false,
      uniforms: { uT: { value: 0 }, uP: { value: new T.Vector3() }, uC: { value: col('#ff3fb0') } },
      vertexShader: 'varying vec3 vW;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `varying vec3 vW;varying vec2 vU;uniform float uT;uniform vec3 uP,uC;
        void main(){vec2 g=vec2(vU.x*160.,vW.y*.22);vec2 f=abs(fract(g+vec2(0.,uT*.3))-.5);float line=smoothstep(.46,.5,max(f.x,f.y));
        float d=distance(vW.xz,uP.xz)+abs(vW.y-uP.y)*.6;float near=smoothstep(110.,15.,d);float base=.03+.03*sin(vW.y*.1-uT*2.);
        float a=(line*(.03+near*1.3)+base*(.3+near))*smoothstep(-40.,0.,vW.y)*(1.-smoothstep(120.,200.,vW.y));gl_FragColor=vec4(uC*a,a);}` });
    const m = new T.Mesh(geo, mat); m.position.y = 60; m.frustumCulled = false; m.renderOrder = 3; scene.add(m); out.wall = m;
  }
  function ringGates(cfg, H, scene, out) {
    const gates = [], gm = new T.MeshBasicMaterial({ color: 0x35e7ff }), gg = new T.TorusGeometry(6, .5, 12, 40), gh = new T.Mesh(new T.TorusGeometry(6, 1.3, 8, 40), new T.MeshBasicMaterial({ color: 0x35e7ff, transparent: true, opacity: .18, blending: T.AdditiveBlending, depthWrite: false }));
    const r = rng(cfg.seed + 13), n = cfg.rings;
    for (let i = 0; i < n; i++) { // a loop through the canyon and around the arena
      const t = i / n, x = -H.A * .62 + t * H.A * 1.24, z = H.cy(x) + Math.sin(t * 6.28) * 6, y = H.h(x, z) + 6 + (i % 3) * 5;
      const g = new T.Group(); g.add(new T.Mesh(gg, gm.clone()), gh.clone()); g.position.set(x, y, z);
      const nx = x + 8, nz = H.cy(nx); g.rotation.y = -Math.atan2(nz - z, nx - x) + Math.PI / 2; scene.add(g); gates.push({ g, taken: false, pos: g.position });
    }
    out.gates = gates;
  }
  function debris(cfg, scene, out, H) {
    const r = rng(cfg.seed + 40), n = 120, geo = new T.BoxGeometry(1, 1, 1), mat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false });
    const im = new T.InstancedMesh(geo, mat, n), data = []; const c = new T.Color(), cols = [0xff3fd1, 0xff4a6a, 0xa37bff, 0xff3fd1];
    for (let i = 0; i < n; i++) { data.push({ p: new T.Vector3((r() - .5) * H.A * 2.4, 20 + r() * 120, (r() - .5) * H.A * 2.4), s: .3 + r() * 1.4, sp: new T.Vector3(r() - .5, r() - .5, r() - .5).multiplyScalar(.6), ph: r() * 6 }); im.setColorAt(i, c.setHex(cols[i % 4])); }
    im.frustumCulled = false; scene.add(im); out.debris = { im, data };
  }

  function build(cfg, scene, renderer) {
    const out = { cfg }, H = makeHeight(cfg); out.H = H;
    scene.fog = new T.FogExp2(col(cfg.fog).multiplyScalar(.85), cfg.fogD);
    const skyM = skyMaterial(cfg.sky), dome = new T.Mesh(new T.SphereGeometry(1, 40, 24), skyM); dome.scale.setScalar(900); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome); out.sky = dome;
    if (QUAL.level < 2 && !cfg.storm) { try { const crt = new T.WebGLCubeRenderTarget(512), cc = new T.CubeCamera(1, 2000, crt), ts = new T.Scene(); scene.remove(dome); ts.add(dome); dome.position.set(0, 0, 0); cc.update(renderer, ts); renderer.setRenderTarget(null); ts.remove(dome); scene.background = crt.texture; out.skyRT = crt; } catch (e) { scene.add(dome); } }
    const envScene = new T.Scene(), envDome = new T.Mesh(new T.SphereGeometry(1, 40, 24), skyM); envDome.scale.setScalar(50); envScene.add(envDome);
    const gnd = new T.Mesh(new T.CircleGeometry(60, 20), new T.MeshBasicMaterial({ color: col(cfg.pal.mid).multiplyScalar(.35) })); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -3; envScene.add(gnd);
    const pm = new T.PMREMGenerator(renderer); out.envRT = pm.fromScene(envScene, .02); out.pmrem = pm; scene.environment = out.envRT.texture;
    envDome.geometry.dispose(); gnd.geometry.dispose(); gnd.material.dispose();
    const sd = new T.Vector3(...cfg.sky.dir).normalize(); out.sunDir = sd;
    const sun = new T.DirectionalLight(col(cfg.sky.sun).lerp(col('#ffffff'), .45), cfg.sunI); sun.castShadow = true;
    sun.shadow.mapSize.set(QUAL.level >= 2 ? 2048 : 1024, QUAL.level >= 2 ? 2048 : 1024); sun.castShadow = QUAL.level >= 1; Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80, near: 1, far: 420 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .5;
    scene.add(sun, sun.target); out.sun = sun;
    const hemi = new T.HemisphereLight(cfg.hemi[0], cfg.hemi[1], cfg.hemi[2]); scene.add(hemi); out.hemi = hemi; out.hemi0 = cfg.hemi[2];
    out.terrain = buildTerrain(cfg, H, scene);
    scatter(cfg, H, scene, out); crystals(cfg, H, scene, out); wall(cfg, H, scene, out); debris(cfg, scene, out, H); ringGates(cfg, H, scene, out);
    out.flash = 0; out.nextBolt = 3 + Math.random() * 5;
    out.update = (dt, t, focus, cam) => {
      skyM.uniforms.uT.value = t; dome.position.copy(cam.position); out.wall.material.uniforms.uT.value = t; out.wall.material.uniforms.uP.value.copy(focus);
      const tx = 160 / 2048; sun.target.position.set(Math.round(focus.x / tx) * tx, focus.y, Math.round(focus.z / tx) * tx); sun.position.copy(sun.target.position).addScaledVector(sd, 180);
      if (cfg.storm) { out.nextBolt -= dt; if (out.nextBolt < 0) { out.flash = 1; out.nextBolt = 2.5 + Math.random() * 6; if (out.onThunder) out.onThunder(); } out.flash = Math.max(0, out.flash - dt * 3.2); skyM.uniforms.uFlash.value = out.flash * out.flash; hemi.intensity = out.hemi0 + out.flash * 2.2; }
      const dd = out.debris; for (let i = 0; i < dd.data.length; i++) { const q = dd.data[i]; q.p.addScaledVector(q.sp, dt * 2); const k = q.s * (.7 + .3 * Math.sin(t * 6 + q.ph)); _E.set(t * q.sp.x + q.ph, t * q.sp.y, t * q.sp.z); _Q.setFromEuler(_E); _S.set(k, k, k); _M.compose(q.p, _Q, _S); dd.im.setMatrixAt(i, _M); }
      dd.im.instanceMatrix.needsUpdate = true;
      out.islands.children.forEach(isl => { const dy = Math.sin(t * .4 + isl.userData.bob) * 1.5; isl.position.y = isl.userData.y0 + dy; });
      for (const s of out.spires) if (s.isl && !s.dead) { s.g.position.y = s.isl.position.y + 1.5; s.pos.y = s.g.position.y + s.s * 1.6; }
    };
    out.dispose = () => { scene.remove(dome); if (out.skyRT) out.skyRT.dispose(); out.envRT.dispose(); pm.dispose(); };
    return out;
  }
  return { build };
})();
