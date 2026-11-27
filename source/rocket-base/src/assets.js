
/* =========================================================
   ASSETS · embedded CC0 models (Kenney Space Kit, Net Forge low-poly)
   and sampled sound effects. Filled in by build.py.
   ========================================================= */
/*@ASSETDATA@*/const b64buf = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };

const ASSET = (() => {
  const T = THREE, tpl = {}, mats = {};
  // physically-based look for the kit's flat colours (name → colour, metalness, roughness, emissive)
  const PAL = {
    metal: [0xdfe4ec, .55, .34], metalDark: [0x9aa4b6, .6, .42], metalRed: [0xff8a3d, .3, .4], dark: [0x343b4a, .45, .55], _defaultMat: [0xf2f4f8, .2, .5],
    rock: [0xb7836c, 0, .93], rockTrack: [0xc99579, 0, .9], rockDark: [0x8a5442, 0, .95],
    crystal: [0x3df0b0, .1, .18, 0x1fbf86], leafsDark: [0x2f9c8a, 0, .8], leafsGreen: [0x3fbf7a, 0, .78], woodBark: [0x9a5e42, 0, .9], woodBarkDark: [0x7a4a36, 0, .92], grass: [0x4fcf8a, 0, .8], colorRed: [0xe0484e, 0, .6]
  };
  function conv(m) {
    const key = m.name || ('c' + (m.color ? m.color.getHex() : 0));
    if (mats[key]) return mats[key];
    const p = PAL[m.name];
    const n = new T.MeshStandardMaterial({ name: m.name, color: p ? p[0] : (m.color ? m.color.getHex() : 0xffffff), metalness: p ? p[1] : .1, roughness: p ? p[2] : .7, flatShading: true });
    if (p && p[3]) { n.emissive = new T.Color(p[3]); n.emissiveIntensity = .9; }
    if (m.map) n.map = m.map;
    return (mats[key] = n);
  }
  function fix(root) { root.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); } }); }
  let ready = null;
  function load() {
    if (ready) return ready;
    if (!window.PFX || !PFX.GLTFLoader) return (ready = Promise.resolve());
    const L = new PFX.GLTFLoader(); try { L.setMeshoptDecoder(PFX.MeshoptDecoder); } catch (e) {}
    ready = Promise.all(Object.keys(GLB).map(k => new Promise(res => {
      try { L.parse(b64buf(GLB[k]), '', g => { fix(g.scene); tpl[k] = g.scene; res(); }, e => { console.warn('asset', k, e); res(); }); } catch (e) { res(); }
    })));
    return ready;
  }
  /* get a fresh copy; `accent` recolours the kit's orange trim, `size` scales so the longest side is that big */
  function get(name, { accent, size, scale } = {}) {
    const t = tpl[name]; const g = new T.Group(); if (!t) return g;
    const c = t.clone(true); g.add(c);
    if (accent != null) c.traverse(o => { if (o.isMesh && o.material.name === 'metalRed') { o.material = o.material.clone(); o.material.color.setHex(accent); } });
    if (size) { const b = new T.Box3().setFromObject(c), s = b.getSize(new T.Vector3()); c.scale.setScalar(size / Math.max(s.x, s.y, s.z)); const b2 = new T.Box3().setFromObject(c), ctr = b2.getCenter(new T.Vector3()); c.position.set(-ctr.x, -b2.min.y, -ctr.z); }
    else if (scale) c.scale.setScalar(scale);
    return g;
  }
  return { load, get, has: n => !!tpl[n] };
})();

/* sampled sounds (Net Forge CC0), played through the game's audio graph */
const SND = (() => {
  const buf = {}; let decoding = false;
  function prep() {
    if (decoding || !AC) return; decoding = true;
    for (const k of Object.keys(SFXB)) { try { AC.decodeAudioData(b64buf(SFXB[k]), b => buf[k] = b, () => {}); } catch (e) {} }
  }
  function play(k, vol = .5, rate = 1) {
    try { if (!S.settings.sfx || !audioInit()) return false; prep(); const b = buf[k]; if (!b) return false;
      const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(MASTER); s.start(); return true; } catch (e) { return false; }
  }
  return { prep, play };
})();

/* shared final post pass: filmic ACES curve, sRGB, soft vignette, fine grain */
function hubFinal(exp = 1.0) {
  return { uniforms: { tDiffuse: { value: null }, uExp: { value: exp }, uT: { value: 0 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D tDiffuse;uniform float uExp,uT;varying vec2 vUv;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 c=vUv-.5;vec3 col=texture2D(tDiffuse,vUv).rgb*uExp/.6;col=aces(col);col*=1.-smoothstep(.25,1.1,dot(c,c)*2.2)*.45;
        col=pow(col,vec3(1./2.2));col+=(fract(sin(dot(vUv*(800.+uT),vec2(12.9898,78.233)))*43758.5453)-.5)*.012;gl_FragColor=vec4(col,1.);}` };
}

/* ---------- performance helpers ---------- */
/* quality level: 0 = light (no shadows, 1x), 1 = normal (still shadows, no glow), 2 = fancy (glow) */
const QUAL = { level: 1, pr: () => Math.min(window.devicePixelRatio || 1, [1, 1.5, 1.75][QUAL.level]), listeners: [], set(l) { l = Math.max(0, Math.min(2, l)); if (l === QUAL.level) return; QUAL.level = l; QUAL.listeners.forEach(f => { try { f(l); } catch (e) {} }); } };
/* merge every still, plain mesh under `root` into one or two meshes with baked vertex colours.
   `keep` lists objects (and their children) that move or change and must stay separate. */
function bakeStatic(root, keep = [], userData = null) {
  const T = THREE; if (!window.PFX || !PFX.merge) return 0;
  const keepSet = new Set(); keep.forEach(k => { if (k && k.traverse) k.traverse(o => keepSet.add(o)); });
  root.updateMatrixWorld(true); const inv = new T.Matrix4().copy(root.matrixWorld).invert(), buckets = {}, gone = [], m4 = new T.Matrix4(), c = new T.Color();
  const visible = o => { for (let p = o; p && p !== root.parent; p = p.parent) if (!p.visible) return false; return true; };
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || keepSet.has(o) || !visible(o)) return; const m = o.material;
    if (!m || Array.isArray(m) || (m.type !== 'MeshStandardMaterial' && m.type !== 'MeshPhysicalMaterial') || m.transmission > 0 || m.transparent || m.map || m.emissiveMap || (m.emissive && m.emissive.getHex() && m.emissiveIntensity > 0) || m.side !== T.FrontSide) return;
    const src = o.geometry; if (!src.attributes.position || !src.attributes.normal) return;
    let g = src.index ? src.toNonIndexed() : src.clone(); g.applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld));
    const n = g.attributes.position.count, col = new Float32Array(n * 3), vc = m.vertexColors && g.attributes.color ? g.attributes.color : null;
    for (let i = 0; i < n; i++) { c.copy(m.color); if (vc) { c.r *= vc.getX(i); c.g *= vc.getY(i); c.b *= vc.getZ(i); } col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    const out = new T.BufferGeometry(); out.setAttribute('position', g.attributes.position); out.setAttribute('normal', g.attributes.normal); out.setAttribute('color', new T.BufferAttribute(col, 3));
    const key = (m.metalness >= .4 ? 'M' : 'D') + (m.flatShading ? 'F' : 'S'); (buckets[key] = buckets[key] || []).push(out); gone.push(o);
  });
  if (gone.length < 3) return 0;
  gone.forEach(o => o.parent && o.parent.remove(o));
  for (const key in buckets) { const g = PFX.merge(buckets[key], false); if (!g) continue; if (key[1] === 'F') g.deleteAttribute('normal'), g.computeVertexNormals();
    const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, metalness: key[0] === 'M' ? .55 : .08, roughness: key[0] === 'M' ? .36 : .6, flatShading: key[1] === 'F' }));
    mesh.castShadow = mesh.receiveShadow = true; if (userData) Object.assign(mesh.userData, userData); mesh.userData.baked = 1; root.add(mesh); }
  return gone.length;
}
