/* =========================================================
   COLONY · landing on a planet. Walk around, collect crystals,
   answer Data Stones, and build the colony one building at a time:
   every right answer raises the next part of the building.
   When the colony has homes, residents move in and use it.
   ========================================================= */
const COLONY = (() => {
  const T = THREE, { clamp, lerp, makeNoise } = RU;
  const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const AREA = 44;
  /* what each colony builds, in order, and which questions build it */
  const DEFS = {
    nimbus: {
      lake: [17, -9, 9.5],
      builds: [
        { id: 'pad', name: 'Landing Pad', ic: '🛬', cost: 10, pool: 'matter', at: [-3, 9], says: 'A strong, flat pad. Solids keep their shape!' },
        { id: 'habitat', name: 'Habitat Dome', ic: '⛺', cost: 15, pool: 'air', at: [-15, -3], says: 'The dome is full of fresh air to breathe.' },
        { id: 'water', name: 'Water Works', ic: '💧', cost: 15, pool: 'water', at: [9, -6], says: 'Clean water for the whole colony!' },
        { id: 'greenhouse', name: 'Greenhouse', ic: '🌱', cost: 20, pool: 'plants', at: [-9, -19], says: 'Plants need air and water to grow.' },
        { id: 'homes', name: 'Homes', ic: '🏡', cost: 20, pool: 'mixed', at: [7, -22], says: 'Homes are ready. Time to call the residents!' },
      ],
      crystals: [[-24, 12], [22, 14], [-30, -14], [27, -24], [-4, -32], [32, 2], [-20, 26], [14, 28]],
      stones: [[-26, 2], [24, -2], [0, -12]], stoneName: 'Data Stone',
      keys: pool => sciKeys().filter(POOLS[pool] || POOLS.mixed), q: k => sciQ(k), flightPool: 'mixed',
      look: { sky: ['.93,.97,1.', '.42,.66,.92', '.85,.92,.98'], fog: 0xcfe4f6, hemi: [0xdcecff, 0x4a6a5a, .65], sun: [0xfff0d8, 1.35, [30, 60, 25]],
        ground: [0x3f9e78, 0x7cc790, 0xc8dc8c, 0x7a8898, 0xe8dcae], water: 0x4aa8e0, mist: 0xffffff, home: 0xb8a8ff,
        deco: ['n_tree_pine', 'n_tree_oak', 'n_tree_fat', 'n_bush_large', 'n_mushroom_red', 'k_rocks_smallA', 'k_rock_largeA', 'n_flower_red'] },
    },
    /* Planet Lexi: English vocabulary. Each lesson builds one part of the colony. */
    lexi: {
      lake: [-22, -14, 8.5],
      builds: [
        { id: 'l8', type: 'pad', L: 8, name: 'Landing Pad', ic: '🛬', cost: 10, pool: 8, at: [-3, 9], says: 'Lesson 8 words built a glorious landing pad!' },
        { id: 'l9', type: 'habitat', L: 9, name: 'Habitat Dome', ic: '⛺', cost: 15, pool: 9, at: [15, -3], says: 'Lesson 9 words: a genuine home dome!' },
        { id: 'l10', type: 'power', L: 10, name: 'Power Tower', ic: '⚡', cost: 15, pool: 10, at: [-9, -6], says: 'Lesson 10 words: the tower towers over the colony!' },
        { id: 'l11', type: 'library', L: 11, name: 'Word Library', ic: '📚', cost: 20, pool: 11, at: [9, -19], says: 'Lesson 11 words: a reference library full of books!' },
        { id: 'homes', type: 'homes', L: 11, name: 'Homes', ic: '🏡', cost: 20, pool: 'all', at: [-7, -23], says: 'Homes are ready. Time to call the residents!' },
      ],
      crystals: [[24, 12], [-22, 14], [30, -14], [-30, 4], [4, -33], [-33, -28], [20, 26], [-14, 28]],
      stones: [[26, 2], [-26, -2], [0, -13]], stoneName: 'Word Stone',
      keys: pool => wordKeys(pool), q: k => wordQ(k), flightPool: 'all', flightKinds: ['mn', 'fit'],
      look: { sky: ['1.,.84,.70', '.40,.30,.66', '.98,.80,.72'], fog: 0xf0c9b4, hemi: [0xffe6d6, 0x6a4a72, .7], sun: [0xffd2a6, 1.4, [-40, 38, 30]],
        ground: [0xc8775a, 0xe3a774, 0xf4d8a8, 0x8e6a92, 0xf7e4c4], water: 0x4b3fb8, mist: 0xffe0d0, home: 0x9fd4ff,
        deco: ['k_rock_largeA', 'k_rocks_smallA', 'n_mushroom_red', 'n_bush_large', 'n_tree_fat', 'k_rock_largeA', 'n_flower_red', 'k_rocks_smallA'], letters: true },
    },
  };
  const POOLS = {
    matter: k => /^sci:(f:m|prop:|pr:)/.test(k) || /^sci:g:(Compressed|Definite|Air pressure|Liquid pressure|Inflated)/.test(k),
    air: k => /^sci:(f:a|L:|where:|need:respiration|air:)/.test(k),
    water: k => /^sci:(f:w|wsrc:|wq:|chg:)/.test(k) || /^sci:g:(Glaciers|Ice sheets|Murky|Odour|Turbidity|Water quality|Treat)/.test(k),
    plants: k => /^sci:(need:|chg:|air:|g:(Evaporation|Condensation|Boiling|Melting|Freezing))/.test(k),
    mixed: k => /^sci:/.test(k),
  };
  const def = id => DEFS[id];
  const avail = D => D.builds.filter(b => !b.L || b.L <= WORDS_NOW);
  const total = id => avail(def(id)).length;
  const builtCount = id => { const c = colonyOf(id); return avail(def(id)).filter(b => c.built[b.id]).length; };
  function nextBuild(id) { const c = colonyOf(id); return avail(def(id)).find(b => !c.built[b.id]) || null; }
  const typeOf = b => b.type || b.id;
  const homesBuilt = () => avail(C.D).some(b => typeOf(b) === 'homes' && C.c.built[b.id]);
  function questionFor(D, pool, mcOnly, avoid, kinds) {
    let keys = D.keys(pool).filter(k => !avoid || !avoid.has(k)); if (kinds) keys = keys.filter(k => kinds.includes(k.split(':')[1]));
    for (let i = 0; i < 25; i++) { const k = choose(keys, 1, x => x)[0], q = k && D.q(k); if (!q) continue; if (mcOnly && (q.t || !q.o)) continue; return q; }
    return D.q(D.keys(pool).find(k => { const q = D.q(k); return q && q.o; }));
  }
  const flightQ = id => { const D = def(id); return questionFor(D, D.flightPool, true, null, D.flightKinds); };

  let C = null; // the open colony
  const coarse = () => { try { return matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window; } catch (e) { return false; } };

  /* ---------- scenery ---------- */
  function buildWorld(id) {
    const D = def(id), Lk = D.look, scene = new T.Scene(), N = makeNoise(id === 'nimbus' ? 31 : 57);
    // soft sky: a vertical gradient dome, painted once
    const skyM = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 vp;void main(){float y=vp.y;vec3 c=mix(vec3(${Lk.sky[0]}),vec3(${Lk.sky[1]}),smoothstep(0.,.75,y));c=mix(vec3(${Lk.sky[2]}),c,smoothstep(-.2,.05,y));gl_FragColor=vec4(c,1.);}` });
    const sky = new T.Mesh(new T.SphereGeometry(600, 32, 16), skyM); sky.renderOrder = -10; scene.add(sky);
    scene.fog = new T.Fog(Lk.fog, 90, 260);
    scene.add(new T.HemisphereLight(...Lk.hemi));
    const sun = new T.DirectionalLight(Lk.sun[0], Lk.sun[1]); sun.position.set(...Lk.sun[2]); sun.castShadow = QUAL.level >= 1; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 5, far: 160 }); sun.shadow.bias = -.0008; sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true; scene.add(sun);
    // ground: rolling mossy plain with a lake, falling away into mist at the edges
    const lake = D.lake, hgt = (x, z) => { const r = Math.hypot(x, z), dl = Math.hypot(x - lake[0], z - lake[1]); let y = (N.fbm(x * .04 + 2, z * .04, 3) - .45) * 2.2 + Math.max(0, r - AREA) * .5 + Math.max(0, r - AREA - 10) * 1.4; if (dl < lake[2] + 3) y = lerp(-1.2, y, RU.smooth(lake[2] - 1, lake[2] + 3, dl)); return y; };
    const g = new T.PlaneGeometry(240, 240, 120, 120); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color(), [cA, cB, cC, cR, cS] = Lk.ground.map(x => new T.Color(x));
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = hgt(x, z); p.setY(i, y); const n = N.fbm(x * .09, z * .09 + 5, 3); c.copy(cA).lerp(cB, n).lerp(cC, Math.max(0, n - .6) * 2); if (y > 3) c.lerp(cR, clamp((y - 3) / 10, 0, .8)); if (Math.hypot(x - lake[0], z - lake[1]) < lake[2] + 1.5) c.lerp(cS, .7); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals();
    const ground = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); ground.receiveShadow = true; ground.userData.ground = 1; scene.add(ground);
    const water = new T.Mesh(new T.CircleGeometry(lake[2] + 1, 40), new T.MeshStandardMaterial({ color: Lk.water, roughness: .08, metalness: .15, transparent: true, opacity: .88 })); water.rotation.x = -Math.PI / 2; water.position.set(lake[0], -.35, lake[1]); scene.add(water);
    // decoration: trees, bushes and rocks from the kit, merged into a few meshes
    const deco = new T.Group(); scene.add(deco); const r = RU.rng(7);
    const free = (x, z, pad = 6) => avail(D).every(b => Math.hypot(x - b.at[0], z - b.at[1]) > pad + 3) && Math.hypot(x - lake[0], z - lake[1]) > lake[2] + 3 && Math.hypot(x - 4, z - 13) > 6 && [...D.crystals, ...D.stones].every(q => Math.hypot(x - q[0], z - q[1]) > 3.5);
    for (let i = 0, n = 0; i < 46 && n < 600; n++) { const a = r() * 6.283, rr = 12 + r() * (AREA + 8), x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (!free(x, z)) continue;
      const k = Lk.deco[i % Lk.deco.length], s = k.includes('tree') ? 2.4 + r() * 2.2 : k.includes('rock_large') ? 2 + r() * 2 : .8 + r() * .8;
      const m = ASSET.get(k, { size: s }); m.position.set(x, hgt(x, z) - .05, z); m.rotation.y = r() * 6; deco.add(m); i++; }
    // Lexi: giant letter blocks tumbled across the plain, a few floating
    const floaters = [];
    if (Lk.letters) { const LET = 'GLORIOUS FEAST STUDIO PROOF GENUINE TRIUMPH SOURCE ANCIENT'.replace(/ /g, ''), cols = [0xffd23f, 0x7affc8, 0xff8fb8, 0x9fd4ff, 0xffb37a, 0xc9a8ff];
      for (let i = 0, n = 0; i < 26 && n < 400; n++) { const a = r() * 6.283, rr = 16 + r() * (AREA + 6), x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (!free(x, z, 4)) continue;
        const sz = 1.2 + r() * 1.8, b = letterBlock(LET[i % LET.length], cols[i % cols.length], sz), fl = i % 5 === 0;
        b.position.set(x, hgt(x, z) + (fl ? 5 + r() * 4 : sz * .35), z); b.rotation.set(fl ? .3 : (r() - .5) * .5, r() * 6, fl ? .2 : (r() - .5) * .5); b.castShadow = true;
        if (fl) { scene.add(b); floaters.push({ b, y: b.position.y, ph: r() * 6 }); } else deco.add(b); i++; }
      // the planet's name spelled in blocks by the landing pad
      'LEXI'.split('').forEach((ch, i) => { const b = letterBlock(ch, [0xffd23f, 0xff8fb8, 0x7affc8, 0x9fd4ff][i], 2.2); const x = -13 + i * 2.5, z = 15; b.position.set(x, hgt(x, z) + .8, z); b.rotation.y = .15 * (i - 1.5); b.castShadow = true; deco.add(b); }); }
    bakeStatic(deco);
    // mist puffs drifting over the plain
    const mist = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + r(), rr = 95 + r() * 30, sp = RU.sprite(Lk.mist, 50 + r() * 30, .55); sp.material.blending = T.NormalBlending; sp.position.set(Math.cos(a) * rr, 14 + r() * 14, Math.sin(a) * rr); scene.add(sp); mist.push(sp); }
    // home, high in the sky
    const homeP = RU.sprite(Lk.home, 60, .9); homeP.position.set(-160, 140, -300); scene.add(homeP);
    return { scene, sun, ground, hgt, water, mist, floaters };
  }

  let _qt = null; const qTex = () => _qt || (_qt = new T.CanvasTexture(RU.cv(64, 80, g => { g.fillStyle = '#2fd8a0'; g.fillRect(0, 0, 64, 80); g.fillStyle = '#0b3a2c'; g.font = 'bold 60px Arial'; g.textAlign = 'center'; g.fillText('?', 32, 62); })));
  const _lt = {}; function letterTex(ch) { return _lt[ch] || (_lt[ch] = new T.CanvasTexture(RU.cv(128, 128, g => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#2a1f4a'; g.lineWidth = 10; g.strokeRect(5, 5, 118, 118); g.fillStyle = '#2a1f4a'; g.font = 'bold 92px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 70); }))); }
  function letterBlock(ch, col, size) { const m = new T.Mesh(new T.BoxGeometry(size, size, size), new T.MeshStandardMaterial({ color: col, map: letterTex(ch), roughness: .6 })); m.receiveShadow = true; return m; }
  /* ---------- buildings: each one rises in 3 stages ---------- */
  const std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .5, metalness: .15, ...o });
  const glowM = c => new T.MeshStandardMaterial({ color: 0x111122, emissive: c, emissiveIntensity: 1.6 });
  function model(id) {
    const g = new T.Group(), st = [new T.Group(), new T.Group(), new T.Group()]; st.forEach(s => g.add(s)); const u = {};
    const A = (k, o, parent) => { const m = ASSET.get(k, o); parent.add(m); return m; };
    switch (id) {
      case 'pad': { const slab = new T.Mesh(new T.CylinderGeometry(5.2, 5.6, .5, 8), std(0x9aa3b8, { roughness: .7 })); slab.position.y = .25; st[0].add(slab);
        const mark = new T.Mesh(new T.RingGeometry(2.6, 3.2, 8), std(0xffd23f, { emissive: 0x664400, emissiveIntensity: .4 })); mark.rotation.x = -Math.PI / 2; mark.position.y = .52; st[1].add(mark);
        const H1 = new T.Mesh(new T.BoxGeometry(.5, .05, 2.6), std(0xffffff)); H1.position.set(-.8, .53, 0); const H2 = H1.clone(); H2.position.x = .8; const H3 = new T.Mesh(new T.BoxGeometry(1.6, .05, .5), std(0xffffff)); H3.position.y = .53; st[1].add(H1, H2, H3);
        for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, l = new T.Mesh(new T.SphereGeometry(.22, 10, 8), glowM(i % 2 ? 0x35e7ff : 0xffd23f)); l.position.set(Math.cos(a) * 4.9, .6, Math.sin(a) * 4.9); st[2].add(l); }
        const tower = A('k_satelliteDish_large', { size: 3, accent: 0x35e7ff }, st[2]); tower.position.set(4.6, .5, -3.4); break; }
      case 'habitat': { const base = new T.Mesh(new T.CylinderGeometry(4.6, 4.9, .7, 24), std(0xdfe4ec)); base.position.y = .35; st[0].add(base);
        for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, rib = new T.Mesh(new T.TorusGeometry(4.2, .1, 6, 20, Math.PI), std(0xb8c0d0, { metalness: .6 })); rib.rotation.y = a; rib.position.y = .7; st[1].add(rib); }
        const dome = new T.Mesh(new T.SphereGeometry(4.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhysicalMaterial({ color: 0xbfe8ff, roughness: .08, transparent: true, opacity: .45, clearcoat: 1, depthWrite: false })); dome.position.y = .7; st[2].add(dome);
        const door = new T.Mesh(new T.BoxGeometry(1.6, 2.2, .6), std(0xff8a3d)); door.position.set(0, 1.4, 4.1); st[2].add(door);
        const tree = A('n_tree_oak', { size: 3 }, st[2]); tree.position.set(-1, .7, -1); const lamp = new T.Mesh(new T.SphereGeometry(.3, 10, 8), glowM(0xfff0c0)); lamp.position.y = 4.4; st[2].add(lamp); break; }
      case 'water': { const pipe = new T.Mesh(new T.CylinderGeometry(.35, .35, 9, 10), std(0x8a96aa, { metalness: .6 })); pipe.rotation.z = Math.PI / 2; pipe.position.set(5, .5, -1.5); st[0].add(pipe);
        const pump = A('k_machine_barrelLarge', { size: 2.6, accent: 0x3d8bff }, st[0]); pump.position.set(0, 0, 0);
        const legs = new T.Group(); for (const [x, z] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) { const l = new T.Mesh(new T.CylinderGeometry(.15, .15, 5, 8), std(0x9aa3b8, { metalness: .6 })); l.position.set(x - 3.5, 2.5, z + 1); legs.add(l); } st[1].add(legs);
        const tank = new T.Mesh(new T.CylinderGeometry(2.1, 2.1, 2.6, 24), std(0x5ab0f0, { metalness: .3, roughness: .3 })); tank.position.set(-3.5, 6.2, 1); st[2].add(tank);
        const cap = new T.Mesh(new T.ConeGeometry(2.3, 1, 24), std(0xdfe4ec)); cap.position.set(-3.5, 8, 1); st[2].add(cap);
        const drop = new T.Mesh(new T.SphereGeometry(.45, 12, 10), glowM(0x35c7ff)); drop.position.set(-3.5, 9, 1); st[2].add(drop); u.drop = drop; break; }
      case 'greenhouse': { const base = new T.Mesh(new T.BoxGeometry(8, .5, 5), std(0xc9b89a, { roughness: .9 })); base.position.y = .25; st[0].add(base);
        for (const [x, z, k] of [[-2.5, -1, 'n_bush_large'], [0, 1, 'n_flower_red'], [2.5, -1, 'n_bush_large']]) { const m = A(k, { size: 1.1 }, st[1]); m.position.set(x, .5, z); }
        const gh = A('k_hangar_roundGlass', { size: 7.4, accent: 0x3ddc97 }, st[2]); gh.traverse(o => { if (o.isMesh && o.material.name === 'dark') o.material = new T.MeshPhysicalMaterial({ color: 0xa8fff0, transparent: true, opacity: .3, roughness: .05, clearcoat: 1, depthWrite: false }); });
        const t1 = A('n_tree_fat', { size: 2.6 }, st[2]); t1.position.set(-1.6, .5, 0); const t2 = A('n_tree_oak', { size: 2.2 }, st[2]); t2.position.set(1.8, .5, .3); break; }
      case 'power': { const base = new T.Mesh(new T.BoxGeometry(8, .5, 6), std(0xb9b2c8, { roughness: .8 })); base.position.y = .25; st[0].add(base);
        for (const x of [-2.6, -1.2]) { const bat = new T.Mesh(new T.CylinderGeometry(.55, .55, 1.6, 16), std(0x5a5f7a, { metalness: .5 })); bat.position.set(x, 1.3, 2); st[0].add(bat); const cap = new T.Mesh(new T.CylinderGeometry(.35, .35, .2, 12), glowM(0x7affc8)); cap.position.set(x, 2.2, 2); st[0].add(cap); }
        for (let i = 0; i < 3; i++) { const post = new T.Mesh(new T.CylinderGeometry(.1, .1, 1.4, 6), std(0x8a8fa8, { metalness: .6 })); post.position.set(-2.6 + i * 1.6, 1.2, -1.4); st[1].add(post);
          const pnl = new T.Mesh(new T.BoxGeometry(1.45, .1, 2.2), std(0x2a3f9a, { metalness: .7, roughness: .25, emissive: 0x0a1440, emissiveIntensity: .5 })); pnl.position.set(-2.6 + i * 1.6, 1.95, -1.4); pnl.rotation.x = -.45; st[1].add(pnl); }
        const tw = new T.Mesh(new T.CylinderGeometry(.28, .5, 10, 12), std(0xf2eef8)); tw.position.set(2.6, 5.5, 0); st[2].add(tw);
        const hub = new T.Group(); hub.position.set(2.6, 10.4, .55); st[2].add(hub); const nac = new T.Mesh(new T.CapsuleGeometry(.35, .9, 4, 10), std(0xf2eef8)); nac.rotation.x = Math.PI / 2; nac.position.z = -.5; hub.add(nac);
        const bl = new T.Group(); hub.add(bl); for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.BoxGeometry(.32, 4.2, .08), std(0xffffff)); b.position.y = 2.1; const arm = new T.Group(); arm.rotation.z = i / 3 * Math.PI * 2; arm.add(b); bl.add(arm); } u.blades = bl;
        const bolt = new T.Mesh(new T.OctahedronGeometry(.5, 0), glowM(0xffd23f)); bolt.position.set(2.6, 1.6, 2.2); st[2].add(bolt); u.spin = bolt; break; }
      case 'library': { const s1 = new T.Mesh(new T.BoxGeometry(9, .4, 7), std(0xe8dcc8, { roughness: .8 })); s1.position.y = .2; const s2 = new T.Mesh(new T.BoxGeometry(8, .4, 6), std(0xf2e8d6, { roughness: .8 })); s2.position.y = .6; st[0].add(s1, s2);
        const wall = new T.Mesh(new T.BoxGeometry(7, 3.6, .5), std(0xcfa8e8)); wall.position.set(0, 2.6, -2.3); st[1].add(wall); for (const x of [-3.4, 3.4]) { const sw = new T.Mesh(new T.BoxGeometry(.5, 3.6, 4.6), std(0xcfa8e8)); sw.position.set(x, 2.6, 0); st[1].add(sw); }
        for (let i = 0; i < 4; i++) { const col = new T.Mesh(new T.CylinderGeometry(.3, .34, 3.6, 12), std(0xffffff)); col.position.set(-2.4 + i * 1.6, 2.6, 2.4); st[1].add(col); }
        const roof = new T.Mesh(new T.CylinderGeometry(0, 5.6, 2.2, 4, 1), std(0x6a4fb8)); roof.rotation.y = Math.PI / 4; roof.scale.z = .8; roof.position.y = 5.5; st[2].add(roof);
        const book = new T.Group(); book.position.set(0, 7.3, 0); st[2].add(book); for (const sgn of [-1, 1]) { const pg = new T.Mesh(new T.BoxGeometry(1.9, .14, 2.6), std(0xfffaf0)); pg.position.x = sgn * .95; pg.rotation.z = sgn * .28; book.add(pg); const cv = new T.Mesh(new T.BoxGeometry(2.0, .08, 2.7), std(0xff6a5a)); cv.position.set(sgn * .98, -.12, 0); cv.rotation.z = sgn * .28; book.add(cv); } u.book = book;
        const sign = new T.Mesh(new T.PlaneGeometry(3.2, .8), new T.MeshStandardMaterial({ color: 0x111122, emissive: 0xffffff, emissiveIntensity: 1.1, emissiveMap: new T.CanvasTexture(RU.cv(256, 64, g => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#2a1f4a'; g.font = 'bold 40px Georgia, serif'; g.textAlign = 'center'; g.fillText('LIBRARY', 128, 46); })) })); sign.position.set(0, 4.75, 2.62); st[2].add(sign); break; }
      case 'homes': { [[-4, 0, 0xff8a3d], [0, -1.5, 0x7a5cfa], [4, 0, 0x3ddc97]].forEach(([x, z, c], i) => { const s = st[i];
        const hb = new T.Mesh(new T.BoxGeometry(3, 2.4, 3), std(0xf4f0e6)); hb.position.set(x, 1.2, z); s.add(hb);
        const roof = new T.Mesh(new T.ConeGeometry(2.5, 1.6, 4), std(c)); roof.rotation.y = Math.PI / 4; roof.position.set(x, 3.2, z); s.add(roof);
        const door = new T.Mesh(new T.BoxGeometry(.9, 1.5, .1), std(c)); door.position.set(x, .75, z + 1.52); s.add(door);
        const win = new T.Mesh(new T.BoxGeometry(.8, .7, .1), glowM(0xffe9a8)); win.position.set(x + .9, 1.6, z + 1.52); s.add(win); }); break; }
    }
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return { g, st, u };
  }
  function blueprint(b) {
    const g = new T.Group(), m = new T.MeshBasicMaterial({ color: 0x1fb8a8, transparent: true, opacity: .5, depthWrite: false, wireframe: true });
    const ring = new T.Mesh(new T.RingGeometry(4.6, 5.2, 40), new T.MeshBasicMaterial({ color: 0x18c8b0, transparent: true, opacity: .85, side: T.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .15; g.add(ring);
    const ghost = new T.Mesh(typeOf(b) === 'habitat' ? new T.SphereGeometry(4, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2) : typeOf(b) === 'pad' ? new T.CylinderGeometry(5, 5, .5, 8) : new T.BoxGeometry(6, 4, 4, 3, 2, 2), m); ghost.position.y = typeOf(b) === 'pad' ? .3 : typeOf(b) === 'habitat' ? 0 : 2; g.add(ghost);
    const beam = new T.Mesh(new T.ConeGeometry(.9, 1.6, 4), new T.MeshStandardMaterial({ color: 0x35e7ff, emissive: 0x1aa8c8, emissiveIntensity: .8 })); beam.rotation.x = Math.PI; beam.position.y = 9; g.add(beam);
    return { g, ring, ghost, beam };
  }

  /* ---------- enter the colony ---------- */
  function enter(id, trip = null) {
    const D = def(id), c = colonyOf(id); c.visits++; save();
    STORY_BUSY = true; hudShow(false); HUB.pause(true); document.body.classList.add('away');
    const gl = HUB.gl(), saved = { pr: gl.getPixelRatio(), tm: gl.toneMapping, enc: gl.outputEncoding, sh: gl.shadowMap.enabled, exp: gl.toneMappingExposure };
    gl.shadowMap.enabled = QUAL.level >= 1; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = .92; gl.outputEncoding = T.sRGBEncoding;
    const W = buildWorld(id), scene = W.scene, cam = new T.PerspectiveCamera(48, innerWidth / innerHeight, .3, 900);
    const R = ensureRide(), suit = (PAINTS.find(p => p.id === R.paint) || PAINTS[0]).c, me = makeCadet(suit); scene.add(me.g);
    const bike = BIKE.build({ paint: suit, laser: (LASERS.find(p => p.id === R.laser) || LASERS[0]).c, name: S.name }); bike.root.scale.setScalar(.95); scene.add(bike.root);
    const bikeAt = V3(4.5, 0, 11.5); bikeAt.y = W.hgt(bikeAt.x, bikeAt.z) + 1.1;
    C = { id, D, c, W, scene, cam, gl, saved, me, bike, bikeAt, pos: V3(1.5, 0, 7.5), face: Math.PI, speed: 0, target: null, keys: {}, stick: { x: 0, y: 0, id: null }, yaw: Math.PI / 2 + .3, pitch: .42, dist: 14,
      sites: {}, crystals: [], stones: [], residents: [], t: 0, mode: 'land', landT: 0, cur: null, ui: null, over: false, trip, puffs: [], camLook: V3(), asked: new Set(), view: S.settings.coView || (S.settings.view === 'walk' ? 'walk' : 'sky'), skyDist: 72, skyPitch: .92, ptrs: new Map() };
    // buildings and blueprints
    for (const b of avail(D)) spawnSite(b);
    // crystals to collect and Data Stones (fresh each visit)
    const crM = new T.MeshStandardMaterial({ color: 0x7ff4ff, emissive: 0x1aa8d8, emissiveIntensity: .7, roughness: .15, metalness: .1, flatShading: true }), crG = new T.OctahedronGeometry(.5, 0);
    D.crystals.forEach(([x, z], i) => { const m = new T.Group(); [[0, 1.5, 0, 0], [.5, 1, .2, .5], [-.45, .9, -.1, -.45], [.1, .7, -.5, .3]].forEach(([dx, sy, dz, tilt]) => { const c = new T.Mesh(crG, crM); c.scale.set(.75, sy * 1.6, .75); c.position.set(dx, sy * .7, dz); c.rotation.z = tilt; c.castShadow = true; m.add(c); });
      const base = ASSET.get('k_rocks_smallA', { size: 1.8 }); m.add(base); m.position.set(x, W.hgt(x, z) - .1, z); m.rotation.y = i; scene.add(m);
      const halo = RU.sprite(0x4ff0ff, 5, .45); halo.position.set(x, W.hgt(x, z) + 1.4, z); scene.add(halo); C.crystals.push({ m, halo, x, z, taken: false }); });
    D.stones.forEach(([x, z], i) => { const g = new T.Group(), y = W.hgt(x, z); g.position.set(x, y, z); const st = new T.Mesh(new T.BoxGeometry(1.4, 2.8, .7), std(0x6a7488, { roughness: .9 })); st.position.y = 1.4; st.rotation.y = .3 * i; g.add(st);
      const screen = new T.Mesh(new T.PlaneGeometry(1, 1.2), new T.MeshStandardMaterial({ color: 0x111122, emissive: 0xffffff, emissiveMap: qTex(), emissiveIntensity: 1.4 })); screen.position.set(0, 1.7, .36); screen.rotation.y = .3 * i; g.add(screen); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); C.stones.push({ g, screen, x, z, done: false }); });
    // residents already living here
    for (let i = 0; i < c.residents; i++) addResident(i, true);
    buildUI(); bindInput(); resize();
    bike.root.position.set(bikeAt.x, bikeAt.y + 40, bikeAt.z); me.g.visible = false;
    C.last = performance.now(); C.raf = requestAnimationFrame(frame);
    window.__colony = { get C() { return C; }, tick, frameOnce: () => gl.render(scene, cam), build: id => startBuild(avail(D).find(b => b.id === id)), to: (x, z) => C.pos.set(x, 0, z) };
  }
  function spawnSite(b) {
    const W = C.W, c = C.c, y = W.hgt(b.at[0], b.at[1]), M = model(typeOf(b)); M.g.position.set(b.at[0], y, b.at[1]); C.scene.add(M.g);
    const stage = c.built[b.id] ? 3 : (c.stage[b.id] || 0); M.st.forEach((s, i) => { s.visible = i < stage; s.scale.setScalar(1); });
    const bp = blueprint(b); bp.g.position.copy(M.g.position); C.scene.add(bp.g); bp.g.visible = !c.built[b.id];
    C.sites[b.id] = { b, M, bp, stage };
  }
  function addResident(i, here) {
    const cols = [0x3ddc97, 0xff7ad0, 0xffd23f, 0x3d8bff, 0xff8a3d, 0x7a5cfa], cad = makeCadet(cols[i % cols.length], { visor: 0x2a6a8a, scale: .78 });
    const p = here ? V3((Math.random() - .5) * 20, 0, -8 + (Math.random() - .5) * 16) : V3(-3, 0, 9); cad.g.position.copy(p); C.scene.add(cad.g);
    const bub = h('div', { class: 'res-bub hidden' }); C.ui.root.append(bub);
    const r = { cad, pos: p, target: null, wait: Math.random() * 3, speed: 0, bub, bubT: 0 }; C.residents.push(r); return r;
  }
  const EMO = { power: ['⚡', '😎'], library: ['📖', '🤓'], habitat: ['😊', '🫧'], water: ['💧', '😋'], greenhouse: ['🌱', '🍅'], homes: ['🏡', '😴'], pad: ['🚀', '👋'] };
  function residentTick(r, dt) {
    if (r.wait > 0) { r.wait -= dt; r.speed = lerp(r.speed, 0, dt * 6); if (r.wait <= 0) { const b = pickOne(avail(C.D).filter(x => C.c.built[x.id])); r.target = V3(b.at[0] + (Math.random() - .5) * 6, 0, b.at[1] + 6 + Math.random() * 3); r.goal = b; } }
    else if (r.target) { const dx = r.target.x - r.pos.x, dz = r.target.z - r.pos.z, d = Math.hypot(dx, dz); if (d < .6) { r.target = null; r.wait = 3 + Math.random() * 4; r.cad.g.rotation.y = Math.atan2(r.goal.at[0] - r.pos.x, r.goal.at[1] - r.pos.z); if (Math.random() < .6) { r.bub.textContent = pickOne(EMO[typeOf(r.goal)] || ['😊']); r.bubT = 2.5; } }
      else { r.speed = lerp(r.speed, 2.4, dt * 4); r.pos.x += dx / d * r.speed * dt; r.pos.z += dz / d * r.speed * dt; r.cad.g.rotation.y = Math.atan2(dx, dz); } }
    r.pos.y = C.W.hgt(r.pos.x, r.pos.z); r.cad.g.position.copy(r.pos); poseCadet(r.cad, C.t, dt, r.speed, 3);
    if (r.bubT > 0) { r.bubT -= dt; const v = r.pos.clone().add(V3(0, 2.4, 0)).project(C.cam); const vis = v.z < 1 && r.bubT > 0; r.bub.classList.toggle('hidden', !vis); if (vis) { r.bub.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; r.bub.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; } } else r.bub.classList.add('hidden');
  }

  /* ---------- UI ---------- */
  function buildUI() {
    const gemsEl = h('span', {}, S.gems || 0), goal = h('div', { class: 'co-goal' }), prog = h('div', { class: 'co-prog' });
    const act = h('button', { class: 'act-btn co-act hidden', onclick: () => { if (C.cur) { SFX.tap(); C.cur.run(); } } }, h('span', {}, ''), h('b', {}, ''));
    const label = h('div', { class: 'co-label hidden' });
    const viewB = h('button', { class: 'dock-btn co-view', onclick: () => { SFX.tap(); setView(C.view === 'sky' ? 'walk' : 'sky'); } }, h('span', { class: 'dock-ic' }, ''), h('small', {}, ''));
    const root = h('div', { class: 'colonyui' }, h('div', { class: 'co-tl' }, h('div', { class: 'chip gem' }, '💎 ', gemsEl), prog), goal, label, act, viewB);
    let stick = null;
    if (coarse()) { const knob = h('i'); stick = h('div', { class: 'w-stick co-stick' }, knob); root.append(stick); const s = C.stick;
      stick.addEventListener('pointerdown', e => { s.id = e.pointerId; const r = stick.getBoundingClientRect(); s.ox = r.left + r.width / 2; s.oy = r.top + r.height / 2; stick.setPointerCapture(e.pointerId); mv(e); });
      const mv = e => { if (e.pointerId !== s.id) return; let dx = e.clientX - s.ox, dy = e.clientY - s.oy; const L = Math.hypot(dx, dy), m = 52; if (L > m) { dx *= m / L; dy *= m / L; } s.x = dx / m; s.y = -dy / m; knob.style.transform = `translate(${dx}px,${dy}px)`; };
      stick.addEventListener('pointermove', mv); const end = e => { if (e.pointerId !== s.id) return; s.id = null; s.x = s.y = 0; knob.style.transform = ''; }; stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end); }
    document.body.append(root); C.ui = { root, gemsEl, goal, prog, act, label, stick, viewB }; setView(C.view, true); refreshUI();
  }
  function refreshUI() {
    const ui = C.ui, n = builtCount(C.id), next = nextBuild(C.id); ui.gemsEl.textContent = S.gems || 0;
    ui.prog.innerHTML = `🏗️ <b>${n}</b>/${total(C.id)}` + (C.c.residents ? ` · 👩‍🚀 <b>${C.c.residents}</b>` : '');
    ui.goal.innerHTML = ''; ui.goal.append(next ? h('span', {}, h('i', {}, next.ic), h('b', {}, `Next: ${next.name}`), h('em', {}, `${next.cost}💎` + ((S.gems || 0) < next.cost && !C.c.paid[next.id] ? ` · collect ${next.cost - (S.gems || 0)} more` : ''))) : h('span', {}, h('i', {}, '🌟'), h('b', {}, C.c.residents ? 'Colony complete!' : 'Welcome the residents!')));
  }
  function comm(text, ms = 4200) { bolt(text, { ms }); }
  /* sky view: see the whole colony from above and tap things; walk view: be the cadet */
  function setView(v, quiet) {
    C.view = v; S.settings.coView = v; save(); const b = C.ui.viewB; b.firstChild.textContent = v === 'sky' ? '🚶' : '🛰️'; b.lastChild.textContent = v === 'sky' ? 'Walk' : 'Sky view';
    document.body.classList.toggle('co-sky', v === 'sky'); C.target = null;
    if (!quiet) comm(v === 'sky' ? 'Sky view! Tap a building, a crystal or a stone.' : 'Walk view! Walk up to things and press the yellow button.', 3500);
  }
  const tapList = () => [C.W.ground, ...Object.values(C.sites).map(s => s.M.g), ...Object.values(C.sites).map(s => s.bp.g), ...C.crystals.filter(q => !q.taken).map(q => q.m), ...C.stones.map(q => q.g), C.bike.root];
  function skyTap(x, y) {
    mv2.set(x / innerWidth * 2 - 1, -y / innerHeight * 2 + 1); ray.setFromCamera(mv2, C.cam); const hit = ray.intersectObjects(tapList(), true)[0]; if (!hit) return;
    const a = nearest(hit.point.x, hit.point.z, 2.5); if (a) { SFX.tap(); a.run(); } else { C.target = V3(hit.point.x, 0, hit.point.z); SFX.tap(); }
  }

  /* ---------- what is he next to? ---------- */
  function nearest(px = C.pos.x, pz = C.pos.z, reach = 2) {
    let best = null, bd = 1e9; const add = (x, z, r, a) => { const d = Math.hypot(px - x, pz - z) - r; if (d < bd) { bd = d; best = a; } };
    add(C.bikeAt.x, C.bikeAt.z, 1.8, { ic: '🏍', label: 'Fly home', run: leave });
    const next = nextBuild(C.id);
    for (const b of avail(C.D)) { const s = C.sites[b.id]; if (C.c.built[b.id]) { add(b.at[0], b.at[1], 4.6, { ic: b.ic, label: b.name, run: () => comm(b.says) }); continue; }
      if (b === next) add(b.at[0], b.at[1], 4.6, { ic: '🏗️', label: C.c.paid[b.id] ? `Keep building ${b.name}` : `Build ${b.name} · ${b.cost}💎`, run: () => startBuild(b) });
      else add(b.at[0], b.at[1], 4.6, { ic: '🔒', label: `${b.name} comes later`, run: () => comm(`First build the ${next ? next.name : 'others'}.`) }); }
    for (const q of C.crystals) if (!q.taken) add(q.x, q.z, 1.4, { ic: '💎', label: 'Collect crystals', run: () => collect(q) });
    for (const q of C.stones) if (!q.done) add(q.x, q.z, 1.2, { ic: '🪨', label: 'Data Stone · answer for 💎', run: () => stone(q) });
    if (homesBuilt() && !C.c.residents) add(C.D.builds[0].at[0], C.D.builds[0].at[1], 6, { ic: '👋', label: 'Call the residents', run: welcome });
    return bd < reach ? best : null;
  }
  function collect(q) {
    q.taken = true; C.scene.remove(q.m); C.scene.remove(q.halo); addGems(3); SND.play('gem', .6) || SFX.coin(); flash('+3 💎'); puff(V3(q.x, 1, q.z), 0x9ffcff); refreshUI();
  }
  /* ---------- questions in a bottom sheet, the 3D stays visible above ---------- */
  function sheet(title, sub) {
    const hold = h('div', { class: 'quest-hold' }), foot = h('div', { class: 'bs-foot' }), dots = h('div', { class: 'bs-dots' }); let close;
    const closed = new Promise(r => close = r);
    const el = h('div', { class: 'build-sheet' }, h('div', { class: 'bs-head' }, h('b', {}, title), dots, h('button', { class: 'bs-x', 'aria-label': 'Later', onclick: () => { el.remove(); if (C) C.sheet = null; SFX.tap(); close(); } }, 'Later')), sub ? h('p', { class: 'bs-sub' }, sub) : null, hold, foot);
    document.body.append(el); C.sheet = el; document.body.classList.add('sheet-open'); closed.then(() => document.body.classList.remove('sheet-open')); const rm = el.remove.bind(el); el.remove = () => { rm(); document.body.classList.remove('sheet-open'); }; return { el, hold, foot, dots, closed };
  }
  async function ask(sh, q) {
    sh.hold.innerHTML = ''; sh.foot.innerHTML = ''; const prev = CUR; CUR = { id: 'crew' }; let ok = false;
    try { ok = await Promise.race([askQ(sh.hold, q), sh.closed.then(() => false)]); } finally { CUR = prev; }
    return ok;
  }
  const waitBtn = (sh, text) => Promise.race([sh.closed, new Promise(res => { const b = h('button', { class: 'btn orange', onclick: () => res() }, text); sh.foot.innerHTML = ''; sh.foot.append(b); setTimeout(() => b.focus(), 60); })]);
  async function stone(q) {
    if (C.sheet) return; const sh = sheet(`🪨 ${C.D.stoneName}`, 'Answer right for 4 💎.'), qq = questionFor(C.D, C.D.flightPool, false, C.asked); C.asked.add(qq.key);
    const ok = await ask(sh, qq); if (!C || !document.body.contains(sh.el)) return;
    q.done = true; q.screen.material.emissive.setHex(ok ? 0x3ddc97 : 0xffb84a);
    if (ok) { addGems(4); SFX.coin(); puff(V3(q.x, 2, q.z), 0x7affc8); }
    refreshUI(); await waitBtn(sh, ok ? '+4 💎 ✓' : 'OK'); sh.el.remove(); C.sheet = null;
  }
  async function startBuild(b) {
    if (C.sheet || C.mode !== 'walk') return; const c = C.c;
    if (!c.paid[b.id]) { if ((S.gems || 0) < b.cost) { SFX.no(); comm(`You need ${b.cost - (S.gems || 0)} more 💎. Collect crystals or answer a ${C.D.stoneName}!`); return; } addGems(-b.cost); c.paid[b.id] = 1; save(); SND.play('coin', .5); refreshUI(); }
    const site = C.sites[b.id]; C.mode = 'build'; frameSite(b);
    const sh = sheet(`${b.ic} ${b.name}`, 'Each right answer builds one part.'); let mistakes = c.best[b.id + ':m'] || 0, asked = 0;
    const drawDots = () => { sh.dots.innerHTML = ''; for (let i = 0; i < 3; i++) sh.dots.append(h('i', { class: i < site.stage ? 'on' : '' })); }; drawDots();
    while (site.stage < 3 && C && document.body.contains(sh.el)) {
      const q = questionFor(C.D, b.pool, mistakes >= 2, C.asked); C.asked.add(q.key); asked++;
      const ok = await ask(sh, q); if (!C || !document.body.contains(sh.el)) break;
      if (ok) { site.stage++; c.stage[b.id] = site.stage; raiseStage(site, site.stage - 1); addGems(1); drawDots(); }
      else { mistakes++; c.best[b.id + ':m'] = mistakes; }
      save(); refreshUI();
      if (site.stage >= 3) break;
      if (!ok && mistakes >= 3) { await waitBtn(sh, 'Bolt, help me build it!'); if (!document.body.contains(sh.el)) break; while (site.stage < 3) { site.stage++; raiseStage(site, site.stage - 1); } c.stage[b.id] = 3; drawDots(); break; }
      await waitBtn(sh, ok ? 'Next part ➜' : 'Try another ➜');
    }
    if (!C) return; C.mode = 'walk';
    if (site.stage >= 3) { if (document.body.contains(sh.el)) sh.el.remove(); C.sheet = null; finishBuild(b, mistakes); }
    else { comm(`The ${b.name} is waiting for you. Come back to finish it!`); }
  }
  function finishBuild(b, mistakes) {
    const c = C.c, site = C.sites[b.id], stars = mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;
    c.built[b.id] = stars; delete c.best[b.id + ':m']; save(); addGems(5); site.bp.g.visible = false; site.pop = 1;
    SND.play('level_up', .6) || SFX.win(); puff(site.M.g.position.clone().add(V3(0, 2, 0)), 0xffe14a, 50); confetti(60);
    bigToast(`${b.ic} ${b.name} built! ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`); comm(b.says, 5000);
    C.W.sun.shadow.needsUpdate = true; refreshUI();
    if (typeOf(b) === 'homes') setTimeout(() => C && welcome(), 2500);
  }
  function raiseStage(site, i) { const s = site.M.st[i]; s.visible = true; s.scale.set(1, .01, 1); site.anim = site.anim || []; site.anim.push({ s, t: 0 }); puff(site.M.g.position.clone().add(V3(0, 1, 0)), 0xd8e8ff, 24); SND.play('impact', .4, 1.2); C.W.sun.shadow.needsUpdate = true; }
  function frameSite(b) { const a = Math.atan2(C.pos.z - b.at[1], C.pos.x - b.at[0]); C.yaw = a; C.camOver = { x: b.at[0], z: b.at[1], dist: 17, pitch: .32 }; }
  /* ---------- residents arrive by shuttle ---------- */
  async function welcome() {
    if (C.c.residents || C.welcoming) return; C.welcoming = true; C.mode = 'cut';
    const pad = C.D.builds[0], ship = new T.Group(), bodyM = std(0xf4f6fb, { metalness: .4, roughness: .3 });
    const body = new T.Mesh(new T.CapsuleGeometry(1.6, 3.4, 8, 16), bodyM); body.rotation.z = Math.PI / 2; ship.add(body);
    for (const s of [-1, 1]) { const w = new T.Mesh(new T.BoxGeometry(1.6, .2, 2.6), std(0xff8a3d)); w.position.set(0, -.4, s * 2); ship.add(w); }
    const win = new T.Mesh(new T.SphereGeometry(.9, 16, 10), new T.MeshPhysicalMaterial({ color: 0x9fd8ff, roughness: .05, clearcoat: 1 })); win.position.set(2, .4, 0); ship.add(win);
    const jet = RU.sprite(0x6fdcff, 6, .8); jet.position.set(-3.2, 0, 0); ship.add(jet);
    const py = C.W.hgt(pad.at[0], pad.at[1]) + 1.9; ship.position.set(pad.at[0] - 60, py + 50, pad.at[1] - 30); C.scene.add(ship); C.ship = ship;
    C.camOver = { x: pad.at[0], z: pad.at[1], dist: 26, pitch: .45 }; comm('Here comes the shuttle with your new residents!', 4000); SND.play('dash', .5, .6);
    const t0 = performance.now(); await new Promise(res => { C.shipAnim = now => { const k = Math.min(1, (now - t0) / 3500), e = 1 - Math.pow(1 - k, 3); ship.position.set(lerp(pad.at[0] - 60, pad.at[0], e), lerp(py + 50, py, e), lerp(pad.at[1] - 30, pad.at[1], e)); ship.rotation.y = lerp(.5, 0, e); if (k >= 1) { C.shipAnim = null; res(); } }; });
    puff(V3(pad.at[0], 1, pad.at[1]), 0xffffff, 40);
    for (let i = 0; i < 4; i++) { await new Promise(r => setTimeout(r, 450)); const rr = addResident(i, false); rr.pos.set(pad.at[0] + 2, 0, pad.at[1] + 1); rr.wait = 0; rr.bub.textContent = pickOne(['👋', '😊', '🎉', '✨']); rr.bubT = 3; SFX.tap(); }
    C.c.residents = 4; save(); refreshUI(); bigToast('👩‍🚀 4 residents moved in!'); SND.play('level_up', .6); confetti(80);
    setTimeout(() => { if (!C) return; const t1 = performance.now(); C.shipAnim = now => { const k = Math.min(1, (now - t1) / 2500); ship.position.y = py + k * k * 70; ship.position.x = pad.at[0] + k * k * 50; if (k >= 1) { C.shipAnim = null; C.scene.remove(ship); } }; }, 1800);
    setTimeout(() => { if (!C) return; comm(`Look! The residents are exploring your ${total(C.id)} buildings. Tap a building to hear about it.`, 6000); C.camOver = null; C.mode = 'walk'; C.welcoming = false; }, 2600);
  }
  /* ---------- leave ---------- */
  function leave() {
    if (C.mode !== 'walk' || C.sheet) return; C.mode = 'cut'; C.me.g.visible = false; C.bike.rider.visible = true; SND.play('dash', .5, .8); const t0 = performance.now(), b0 = C.bike.root.position.clone();
    C.shipAnim = now => { const k = Math.min(1, (now - t0) / 1600); C.bike.root.position.set(b0.x, b0.y + k * k * 40, b0.z - k * k * 30); if (k >= 1) { C.shipAnim = null; } };
    setTimeout(() => { const fade = h('div', { class: 'tr-fade' }); document.body.append(fade); setTimeout(() => { const id = C.id, n = builtCount(id); teardown(); document.body.classList.remove('away'); STORY_BUSY = false; hudShow(true); HUB.pause(false); updateHUD(); HOME.refreshGoal(); fade.classList.add('out'); setTimeout(() => fade.remove(), 900);
      bolt(`Back home! ${planetById(id).name}: ${n} of ${total(id)} buildings. ${HOME.goal().t}`, { ms: 6000 }); }, 800); }, 1200);
  }
  function teardown() {
    if (!C) return; C.over = true; cancelAnimationFrame(C.raf); unbind(); C.ui.root.remove(); C.sheet && C.sheet.remove(); document.body.classList.remove('sheet-open'); C.residents.forEach(r => r.bub.remove());
    try { RU.dispose(C.scene); } catch (e) {}
    const g = C.gl, s = C.saved; g.shadowMap.enabled = s.sh; g.toneMapping = s.tm; g.toneMappingExposure = s.exp; g.outputEncoding = s.enc; g.setPixelRatio(s.pr); g.setSize(innerWidth, innerHeight, false); g.setRenderTarget(null); g.setClearColor(0x000000, 0);
    window.__colony = null; C = null;
  }

  /* ---------- input ---------- */
  const ray = new T.Raycaster(), mv2 = new T.Vector2();
  function bindInput() {
    const on = C.on = {
      kd: e => { if (/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) return; C.keys[e.code] = true; if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') && !e.repeat && C.cur && !C.sheet && C.mode === 'walk') { e.preventDefault(); C.cur.run(); } },
      ku: e => { C.keys[e.code] = false; },
      pd: e => { if (e.target !== C.gl.domElement) return; C.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (C.ptrs.size === 2) { const [a, b] = [...C.ptrs.values()]; C.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: C.skyDist }; C.drag = null; return; } C.drag = { x: e.clientX, y: e.clientY, yaw: C.yaw, pitch: C.view === 'sky' ? C.skyPitch : C.pitch, moved: 0 }; },
      pm: e => { if (C.ptrs.has(e.pointerId)) C.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (C.pinch && C.ptrs.size === 2) { const [a, b] = [...C.ptrs.values()]; C.skyDist = clamp(C.pinch.dist * C.pinch.d / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), 40, 100); return; } const d = C.drag; if (!d) return; if (C.view === 'sky') { const dx = e.clientX - d.x, dy = e.clientY - d.y; d.moved = Math.max(d.moved, Math.abs(dx) + Math.abs(dy)); C.yaw = d.yaw - dx * .006; C.skyPitch = clamp(d.pitch + dy * .003, .55, 1.3); return; } const dx = e.clientX - d.x, dy = e.clientY - d.y; d.moved = Math.max(d.moved, Math.abs(dx) + Math.abs(dy)); C.yaw = d.yaw - dx * .006; C.pitch = clamp(d.pitch + dy * .004, .15, 1.0); },
      pu: e => { C.ptrs.delete(e.pointerId); if (C.ptrs.size < 2) C.pinch = null; const d = C.drag; C.drag = null; if (!d || d.moved > 8 || C.mode !== 'walk' || C.sheet) return; if (C.view === 'sky') { skyTap(e.clientX, e.clientY); return; }
        mv2.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); ray.setFromCamera(mv2, C.cam); const hit = ray.intersectObject(C.W.ground)[0]; if (hit) { C.target = V3(hit.point.x, 0, hit.point.z); SFX.tap(); } },
      rs: () => resize(),
      wh: e => { if (C.view !== 'sky' || C.sheet) return; C.skyDist = clamp(C.skyDist + e.deltaY * .05, 40, 100); }
    };
    addEventListener('keydown', on.kd); addEventListener('keyup', on.ku); addEventListener('pointerdown', on.pd); addEventListener('pointermove', on.pm); addEventListener('pointerup', on.pu); addEventListener('resize', on.rs); addEventListener('wheel', on.wh, { passive: true });
  }
  function unbind() { const o = C.on; removeEventListener('keydown', o.kd); removeEventListener('keyup', o.ku); removeEventListener('pointerdown', o.pd); removeEventListener('pointermove', o.pm); removeEventListener('pointerup', o.pu); removeEventListener('resize', o.rs); removeEventListener('wheel', o.wh); document.body.classList.remove('co-sky'); }
  function resize() { if (!C) return; C.cam.aspect = innerWidth / innerHeight; C.cam.updateProjectionMatrix(); C.gl.setPixelRatio(QUAL.pr()); C.gl.setSize(innerWidth, innerHeight, false); }
  function puff(p, col, n = 30) {
    const geo = new T.BufferGeometry(), pos = new Float32Array(n * 3), v = []; for (let i = 0; i < n; i++) { pos.set([p.x, p.y, p.z], i * 3); v.push(V3((Math.random() - .5) * 8, 2 + Math.random() * 5, (Math.random() - .5) * 8)); }
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); const pts = new T.Points(geo, new T.PointsMaterial({ color: col, size: 1.1, map: RU.glowTex(), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); C.scene.add(pts); C.puffs.push({ pts, v, life: 1 });
  }

  /* ---------- the loop ---------- */
  function frame(now) { if (!C || C.over) return; C.raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - C.last) / 1000); C.last = now; if (C.shipAnim) C.shipAnim(now); tick(dt); C.gl.render(C.scene, C.cam); }
  const tA = V3(), tB = V3();
  function tick(dt) {
    if (!C || C.over) return; C.t += dt; const t = C.t, W = C.W;
    // landing: the bike comes down, then he hops off
    if (C.mode === 'land') { C.landT += dt; const k = Math.min(1, C.landT / 1.8), e = 1 - Math.pow(1 - k, 3); C.bike.root.position.set(C.bikeAt.x, C.bikeAt.y + (1 - e) * 40, C.bikeAt.z + (1 - e) * 10);
      if (k >= 1) { C.mode = 'walk'; C.me.g.visible = true; C.bike.rider.visible = false; puff(C.bikeAt.clone(), 0xffffff, 30); arrivalTalk(); } }
    C.bike.update(dt, { speed01: C.mode === 'land' ? .6 : .05 }, t); if (C.mode === 'walk') C.bike.root.position.y = C.bikeAt.y + Math.sin(t * 2) * .05;
    // walking
    let mx = 0, mz = 0; const K = C.keys; if (C.mode === 'walk' && !C.sheet) { if (K.KeyW || K.ArrowUp) mz += 1; if (K.KeyS || K.ArrowDown) mz -= 1; if (K.KeyA || K.ArrowLeft) mx -= 1; if (K.KeyD || K.ArrowRight) mx += 1; if (C.stick.id != null) { mx = C.stick.x; mz = C.stick.y; } }
    const fx = -Math.cos(C.yaw), fz = -Math.sin(C.yaw); let vx = fx * mz - fz * mx, vz = fz * mz + fx * mx, L = Math.hypot(vx, vz);
    if (L > .08) C.target = null; else if (C.target && C.mode === 'walk' && !C.sheet) { vx = C.target.x - C.pos.x; vz = C.target.z - C.pos.z; L = Math.hypot(vx, vz); if (L < .5) { C.target = null; L = 0; } } else L = 0;
    C.speed = lerp(C.speed, L > .08 ? 7 * Math.min(1, L) : 0, Math.min(1, dt * 10));
    if (L > .08) { vx /= L; vz /= L; C.pos.x += vx * C.speed * dt; C.pos.z += vz * C.speed * dt; const a = Math.atan2(vx, vz); C.face += Math.atan2(Math.sin(a - C.face), Math.cos(a - C.face)) * Math.min(1, dt * 12); }
    for (const b of avail(C.D)) { const s = C.sites[b.id], r = s.stage > 0 || C.c.built[b.id] ? 4.4 : 0; if (!r) continue; const dx = C.pos.x - b.at[0], dz = C.pos.z - b.at[1], d = Math.hypot(dx, dz) || 1e-3; if (d < r) { C.pos.x = b.at[0] + dx / d * r; C.pos.z = b.at[1] + dz / d * r; } }
    { const l = C.D.lake, dx = C.pos.x - l[0], dz = C.pos.z - l[1], d = Math.hypot(dx, dz) || 1e-3; if (d < l[2]) { C.pos.x = l[0] + dx / d * l[2]; C.pos.z = l[1] + dz / d * l[2]; } }
    const d0 = Math.hypot(C.pos.x, C.pos.z); if (d0 > AREA) { C.pos.x *= AREA / d0; C.pos.z *= AREA / d0; C.target = null; }
    C.pos.y = W.hgt(C.pos.x, C.pos.z); C.me.g.position.copy(C.pos); C.me.g.rotation.y = C.face; poseCadet(C.me, t, dt, C.speed);
    // buildings rising, blueprints breathing, crystals glinting
    for (const id in C.sites) { const s = C.sites[id]; if (s.anim) s.anim = s.anim.filter(a => { a.t = Math.min(1, a.t + dt * 1.6); const e = 1 + 2.7 * Math.pow(a.t - 1, 3) + 1.7 * Math.pow(a.t - 1, 2); a.s.scale.set(1, Math.max(.01, e), 1); return a.t < 1; });
      if (s.pop > 0) { s.pop = Math.max(0, s.pop - dt * 2.5); s.M.g.scale.setScalar(1 + Math.sin(s.pop * Math.PI) * .1); }
      if (s.bp.g.visible) { const isNext = nextBuild(C.id) === s.b; s.bp.beam.visible = isNext; s.bp.beam.position.y = 8.5 + Math.sin(t * 3) * .4; s.bp.beam.rotation.y += dt * 2; s.bp.ring.material.opacity = isNext ? .6 + .3 * Math.sin(t * 4) : .25; s.bp.ghost.material.opacity = isNext ? .35 : .12; s.bp.ghost.rotation.y += dt * .2; }
      if (s.M.u.drop) s.M.u.drop.position.y = 9 + Math.sin(t * 3) * .2; if (s.M.u.blades && C.c.built[s.b.id]) s.M.u.blades.rotation.z -= dt * 2.4; if (s.M.u.spin) s.M.u.spin.rotation.y += dt * 2; if (s.M.u.book) s.M.u.book.position.y = 7.3 + Math.sin(t * 2) * .25; }
    for (const f of W.floaters) { f.b.position.y = f.y + Math.sin(t * .8 + f.ph) * .6; f.b.rotation.y += dt * .15; }
    for (const q of C.crystals) if (!q.taken) q.halo.material.opacity = .3 + .2 * Math.sin(t * 3 + q.x);
    for (const q of C.stones) if (!q.done) q.screen.material.emissiveIntensity = 1.2 + Math.sin(t * 4 + q.z) * .5;
    W.mist.forEach((m, i) => { m.position.x += Math.sin(t * .05 + i) * dt * .8; });
    for (const r of C.residents) residentTick(r, dt);
    for (let i = C.puffs.length - 1; i >= 0; i--) { const b = C.puffs[i]; b.life -= dt * 1.2; const pa = b.pts.geometry.attributes.position; for (let k = 0; k < b.v.length; k++) { b.v[k].y -= dt * 4; pa.array[k * 3] += b.v[k].x * dt; pa.array[k * 3 + 1] += b.v[k].y * dt; pa.array[k * 3 + 2] += b.v[k].z * dt; } pa.needsUpdate = true; b.pts.material.opacity = Math.max(0, b.life); if (b.life <= 0) { C.scene.remove(b.pts); b.pts.geometry.dispose(); C.puffs.splice(i, 1); } }
    // camera: follows him, or frames a building while it goes up
    const sky = C.view === 'sky' && !C.camOver, o = C.camOver || (sky ? { x: 0, z: -6, dist: C.skyDist, pitch: C.skyPitch, sky: 1 } : null), tx = o ? o.x : C.pos.x, tz = o ? o.z : C.pos.z, ty = o ? W.hgt(o.x, o.z) + 2.5 : C.pos.y + 1.5, dist = o ? o.dist : C.dist, pitch = o ? o.pitch : C.pitch;
    const want = tA.set(tx + Math.cos(C.yaw) * Math.cos(pitch) * dist, ty + Math.sin(pitch) * dist, tz + Math.sin(C.yaw) * Math.cos(pitch) * dist);
    if (C.mode === 'land' && C.landT < .1) C.cam.position.copy(want); else C.cam.position.lerp(want, 1 - Math.exp(-(o && !o.sky ? 3 : 6) * dt));
    C.camLook.lerp(tB.set(tx, ty - (C.sheet ? 4.5 : 0), tz), 1 - Math.exp(-6 * dt)); C.cam.lookAt(C.camLook);
    if (!C.sheet && C.mode === 'walk') C.camOver = null;
    // action button + floating label
    const n = C.mode === 'walk' && !C.sheet && C.view === 'walk' ? nearest() : null, ui = C.ui;
    if ((n && n.label) !== (C.cur && C.cur.label)) { if (n) { ui.act.firstChild.textContent = n.ic; ui.act.lastChild.textContent = n.label; } } C.cur = n; ui.act.classList.toggle('hidden', !n);
    if (ui.stick) ui.stick.classList.toggle('hidden', !!C.sheet || C.mode !== 'walk' || C.view === 'sky'); ui.viewB.classList.toggle('hidden', !!C.sheet || C.mode !== 'walk');
    const next = nextBuild(C.id); if (next && C.mode === 'walk' && !C.sheet) { const v = tA.set(next.at[0], W.hgt(next.at[0], next.at[1]) + 7, next.at[1]).project(C.cam); const vis = v.z < 1; ui.label.classList.toggle('hidden', !vis); if (vis) { ui.label.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; ui.label.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; ui.label.innerHTML = `${next.ic} <b>${next.name}</b><small>${C.c.paid[next.id] ? 'Keep building!' : next.cost + '💎'}</small>`; } } else ui.label.classList.add('hidden');
    ui.gemsEl.textContent = S.gems || 0;
  }
  function arrivalTalk() {
    const tr = C.trip, next = nextBuild(C.id);
    if (tr) bigToast(`🛬 Trip: +${tr.gems} 💎 · ${tr.right}/${tr.total} right`);
    setTimeout(() => { if (!C) return; if (C.c.visits <= 1) comm(`Welcome to ${planetById(C.id).name}! ${C.view === 'sky' ? 'Tap' : 'Walk to'} the glowing blueprint to build the ${next.name}.`, 6500);
      else if (next) comm(`Next: the ${next.name}. ${(S.gems || 0) < next.cost && !C.c.paid[next.id] ? `Collect crystals and answer ${C.D.stoneName}s for 💎.` : (C.view === 'sky' ? 'Tap' : 'Walk to') + ' the glowing blueprint!'}`, 6000);
      else if (!C.c.residents) comm(`The homes are ready. ${C.view === 'sky' ? 'Tap' : 'Go to'} the landing pad and call the residents!`, 6000); else comm('Your colony is busy and happy!', 4000); }, 1600);
  }
  return { enter, nextBuild, builtCount, total, flightQ, DEFS, get C() { return C; } };
})();
