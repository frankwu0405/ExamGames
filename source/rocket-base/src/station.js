
/* =========================================================
   THE STATION
   ========================================================= */
function openScience() {
  const scr = openScreen({ id: 'science', title: 'Life Support Lab', icon: '🧪', bgClass: 'bg-lab' });
  const M = keys => mastery(keys);
  const menu = () => missionMenu(scr, 'Keep the crew alive! Learn about air, water and matter.', [
    { name: 'Sky Layers', desc: 'Stack the 5 layers of air', em: '🌍', color: '#C9E8FF', meter: M(LAYERS.map(l => 'sci:L:' + l.id)), go: skyStack },
    { name: "Who's Up There?", desc: 'Send each thing to its layer', em: '🛰️', meter: M(Object.keys(SKY_THINGS).map(k => 'sci:where:' + k)), go: whoUp },
    { name: 'State Shifter', desc: 'Heat it, cool it, name the change', em: '🧊', color: '#FFE58A', meter: M(CHANGES.map(c => 'sci:chg:' + c.id)), go: shifter },
    { name: 'Matter Tester', desc: 'Squeeze it, pour it, test it', em: '🔬', meter: M(['solids', 'liquids', 'gases'].flatMap(s => PROPS.map(p => `sci:prop:${s}:${p.id}`))), go: tester },
    { name: 'Air Mixer', desc: 'What is air made of?', em: '🫧', meter: M(['sci:air:recipe', 'sci:need:respiration', 'sci:need:plants', 'sci:need:nutrient', 'sci:air:heat', 'sci:air:cool']), go: airMixer },
    { name: 'Find the Water', desc: 'Where is water on Earth?', em: '🌊', meter: M(WATER_SPOTS.map(w => 'sci:wsrc:' + w.id)), go: findWater },
    { name: 'Water Inspector', desc: 'Is it safe to drink?', em: '🚰', meter: M(WATER_SAMPLES.map(w => 'sci:wq:' + w.id)), go: inspector },
    { name: 'Pressure Lab', desc: 'Air pressure, liquid pressure', em: '💦', meter: M(['sci:pr:depth', ...PRESSURE_CARDS.map(p => 'sci:pr:' + p.id)]), go: pressure },
    { name: 'Memory Match', desc: 'Match words to meanings', em: '🃏', color: '#E4D6FF', meter: M(SCI_GLOSS.map(g => 'sci:g:' + g.t)), go: memory },
    { name: 'Term Blaster', desc: 'Type the missing word, like the test', em: '☄️', color: '#FFD0DA', tag: 'test style', meter: M(SCI_CLOZE.map(f => 'sci:f:' + f.id)), go: blaster },
  ]);
  scr._menu = menu;
  const done = (hold, ok, extra) => { feedback(hold, ok, extra); };

  /* ----- Sky Layers: stack, build the word, spell it ----- */
  function skyColumn(fillFn) {
    const col = h('div', { class: 'sky-col' });
    [...LAYERS].reverse().forEach(l => col.append(h('div', { class: 'sky-band', 'data-id': l.id, style: { background: l.c } }, fillFn ? fillFn(l) : null)));
    col.append(h('div', { class: 'sky-earth' }, "Earth's surface"));
    return col;
  }
  function skyStack() {
    runRound(scr, { n: 3, again: skyStack, back: menu, ask: async (i, hold) => {
      const mode = ['order', 'prefix', 'spell'][i];
      if (mode === 'spell') {
        const l = choose(LAYERS, 1, x => 'sci:sp:' + x.id)[0], k = LAYERS.indexOf(l);
        const col = skyColumn(x => x === l ? h('span', { class: 'sky-q' }, '?') : h('span', { class: 'sky-name dim' }, x.name));
        const box = h('div', { class: 'plate lcard sci-card' }); hold.append(h('div', { class: 'sky-wrap' }, col, box));
        const q = { sec: 'Science', kind: 'Science · Spell the layer', t: 'type', q: `Layer number ${k + 1} from the ground. Spell it!`, a: l.name, alts: [l.name], key: 'sci:sp:' + l.id, label: l.name, why: `${l.pre} + sphere` };
        const ok = await askQ(box, q); await wait(ok ? 900 : 2200); return ok;
      }
      let next = 0, misses = 0;
      const col = skyColumn(l => h('span', { class: 'sky-slot' }, mode === 'prefix' ? h('span', {}, h('b', { class: 'pre' }, '_____'), 'sphere') : '?'));
      const tiles = h('div', { class: 'sky-tiles' });
      const tip = h('div', { class: 'hint-line', style: { color: '#DDE6FF' } }, mode === 'order' ? 'Start at the bottom! Tap the layer closest to Earth first.' : 'Build each word! Tap the start of the word, bottom first.');
      hold.append(h('div', { class: 'sky-wrap' }, col, h('div', { class: 'sky-side' }, tip, tiles, h('div', { class: 'mnemo' }, '🥚 Memory trick: ', h('b', {}, 'T'), 'he ', h('b', {}, 'S'), 'trong ', h('b', {}, 'M'), 'an ', h('b', {}, 'T'), 'hrows ', h('b', {}, 'E'), 'ggs'))));
      return await new Promise(res => {
        shuffle(LAYERS).forEach(l => tiles.append(h('button', { class: 'sky-tile', onclick: e => {
          const b = e.currentTarget, want = LAYERS[next];
          if (l === want) {
            SFX.ok(); b.remove(); const band = col.querySelector(`[data-id="${l.id}"]`); band.classList.add('done');
            band.firstChild.replaceWith(h('span', { class: 'sky-name pop' }, mode === 'prefix' ? h('span', {}, h('b', { class: 'pre' }, l.pre), 'sphere') : l.name));
            mark('sci:L:' + l.id, true, `layer ${next + 1}: ${l.name}`); speak(l.name); next++;
            if (next === LAYERS.length) { confetti(40); SFX.win(); setTimeout(() => res(misses <= 1), 900); }
          } else { SFX.no(); misses++; b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 400); mark('sci:L:' + want.id, false, `layer ${next + 1}: ${want.name}`, l.name); bolt(`Not yet! Layer ${next + 1} starts with "${want.name[0].toUpperCase()}". The Strong Man Throws Eggs!`, { ms: 3000 }); }
        } }, mode === 'prefix' ? l.pre : l.name)));
      });
    } });
  }
  /* ----- Who's up there? ----- */
  function whoUp() {
    const items = [...shuffle(Object.keys(SKY_THINGS)), 'closest', 'farthest'];
    runRound(scr, { n: items.length, again: whoUp, back: menu, ask: async (i, hold) => {
      const it = items[i], thing = SKY_THINGS[it];
      const want = thing ? thing.layer : it === 'closest' ? 'tropo' : 'exo';
      const label = thing ? thing.label : it === 'closest' ? "The layer CLOSEST to the Earth's surface" : "The layer FARTHEST from the Earth's surface";
      const card = h('div', { class: 'sky-thing pop' }, thing ? h('span', { class: 'sky-art', html: SCI_ART[it] }) : h('span', { class: 'sky-art big' }, it === 'closest' ? '⬇️' : '⬆️'), h('b', {}, label));
      let picked = null;
      const col = skyColumn(l => h('button', { class: 'sky-pick', onclick: () => { if (picked) return; picked = l; resolve(); } }, l.name));
      let resolve; const p = new Promise(r => resolve = r);
      hold.append(h('div', { class: 'sky-wrap' }, col, h('div', { class: 'sky-side' }, h('div', { class: 'hint-line', style: { color: '#DDE6FF' } }, 'Tap the layer where this belongs:'), card)));
      readOut(label); await p;
      const ok = picked.id === want, band = col.querySelector(`[data-id="${want}"]`);
      band.classList.add('done'); if (thing) band.append(h('span', { class: 'sky-mini', html: SCI_ART[it] }));
      if (!ok) col.querySelector(`[data-id="${picked.id}"]`).classList.add('nope');
      ok ? SFX.ok() : SFX.no();
      mark(thing ? 'sci:where:' + it : 'sci:L:' + want, ok, thing ? thing.q.replace('___', LAYERS.find(l => l.id === want).name) : label, picked.name);
      done(card.parentNode, ok, ok ? null : `${label}: ${LAYERS.find(l => l.id === want).name}`);
      await wait(ok ? 1000 : 2400); return ok;
    } });
  }
  /* ----- State Shifter: particles in a beaker ----- */
  function beaker(state) {
    const cv = h('canvas', { class: 'beaker-cv', width: 240, height: 260 }), ctx = cv.getContext('2d');
    const N = 30, P = Array.from({ length: N }, (_, i) => ({ x: 120, y: 200, vx: 0, vy: 0, i }));
    let st = state, temp = { solid: -10, liquid: 25, gas: 100 }[state], alive = true;
    const grid = i => ({ x: 70 + (i % 6) * 20, y: 230 - Math.floor(i / 6) * 20 });
    P.forEach(p => { const g = grid(p.i); if (st === 'solid') { p.x = g.x; p.y = g.y; } else if (st === 'liquid') { p.x = 50 + Math.random() * 140; p.y = 170 + Math.random() * 70; } else { p.x = 40 + Math.random() * 160; p.y = 40 + Math.random() * 200; } p.vx = (Math.random() - .5) * 2; p.vy = (Math.random() - .5) * 2; });
    const draw = () => {
      if (!alive || !cv.isConnected && performance.now() > t0 + 2000) return;
      ctx.clearRect(0, 0, 240, 260);
      ctx.fillStyle = st === 'gas' ? '#E8F6FF' : '#D7EEFF'; ctx.strokeStyle = '#141B3D'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(30, 20); ctx.lineTo(30, 248); ctx.quadraticCurveTo(30, 255, 38, 255); ctx.lineTo(202, 255); ctx.quadraticCurveTo(210, 255, 210, 248); ctx.lineTo(210, 20); ctx.stroke();
      for (const p of P) {
        if (st === 'solid') { const g = grid(p.i); p.x += (g.x - p.x) * .15 + (Math.random() - .5) * 1.2; p.y += (g.y - p.y) * .15 + (Math.random() - .5) * 1.2; }
        else if (st === 'liquid') { p.vy += .25; p.vx += (Math.random() - .5) * .6; p.vx *= .92; p.vy *= .92; p.x += p.vx; p.y += p.vy; if (p.y > 242) { p.y = 242; p.vy *= -.3; } if (p.y < 165) p.vy += .4; }
        else { p.x += p.vx * 2.4; p.y += p.vy * 2.4; if (Math.hypot(p.vx, p.vy) < 1.2) { p.vx *= 1.1; p.vy *= 1.1; } if (p.y < 30 || p.y > 245) p.vy *= -1; }
        p.x = Math.max(40, Math.min(200, p.x)); p.y = Math.max(28, Math.min(245, p.y)); if (p.x <= 40 || p.x >= 200) p.vx *= -1;
        ctx.fillStyle = st === 'solid' ? '#9FD8FF' : st === 'liquid' ? '#3D8BFF' : '#C9E8FF'; ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, 7); ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
      }
      requestAnimationFrame(draw);
    };
    const t0 = performance.now(); requestAnimationFrame(draw);
    const therm = h('div', { class: 'therm' }, h('i', { style: { height: '40%' } }), h('span', {}, temp + '°C'));
    const setT = (s, t) => { st = s; temp = t; therm.firstChild.style.height = Math.max(8, Math.min(100, (t + 20) / 1.3)) + '%'; therm.lastChild.textContent = t + '°C'; if (s === 'gas') P.forEach(p => { p.vx = (Math.random() - .5) * 3; p.vy = -2 - Math.random() * 2; }); };
    setT(state, temp);
    const name = h('div', { class: 'state-name' }, state === 'gas' ? 'gas (water vapour)' : state === 'solid' ? 'solid (ice)' : 'liquid (water)');
    onClear(() => alive = false);
    return { el: h('div', { class: 'beaker' }, h('div', { style: { display: 'flex', alignItems: 'flex-end', gap: '10px' } }, cv, therm), name), set(s, t) { setT(s, t); name.textContent = s === 'gas' ? 'gas (water vapour)' : s === 'solid' ? 'solid (ice)' : 'liquid (water)'; }, stop() { alive = false; } };
  }
  const onClear = f => { const o = scr._clears || (scr._clears = []); o.push(f); };
  function shifter() {
    const tasks = shuffle(CHANGES);
    runRound(scr, { n: tasks.length, again: shifter, back: menu, ask: async (i, hold) => {
      const c = tasks[i], B = beaker(c.from);
      const ask = h('div', { class: 'sci-card plate' }, h('div', { class: 'prompt' }, speakBtn(c.story), h('span', {}, c.story)), h('div', { class: 'hint-line' }, `Make the ${c.from === 'gas' ? 'water vapour' : c.from === 'solid' ? 'ice' : 'water'} change. Heat it or cool it?`));
      const btns = h('div', { class: 'opts' }); ask.append(btns);
      hold.append(h('div', { class: 'shift-wrap' }, B.el, ask)); readOut(c.story);
      let first = true;
      await new Promise(res => [['heat', '🔥 Heat it'], ['cool', '❄️ Cool it']].forEach(([a, t]) => btns.append(h('button', { class: 'opt ' + a, onclick: e => {
        if (a === c.act) { SFX.whoosh(); B.set(c.to, c.to === 'gas' ? (c.id === 'boiling' ? 100 : 35) : c.to === 'liquid' ? (c.id === 'condensation' ? 15 : 10) : -5); e.currentTarget.classList.add('right'); res(); }
        else { first = false; SFX.no(); e.currentTarget.classList.add('wrong'); bolt(a === 'heat' ? 'Hot makes it go the other way! Try cooling.' : 'Brrr! Cold makes it go the other way. Try heating.', { ms: 2600 }); }
      } }, t))));
      await wait(1500);
      ask.append(h('div', { class: 'prompt', style: { fontSize: '22px' } }, 'What is this change called?'));
      const wrap = h('div', { class: 'opts' }); ask.append(wrap);
      let picked; const ok2 = await askChoice(ask, { options: shuffle(CHANGES.map(x => x.id)), answer: c.id, wrap, onPick: (k, o) => picked = o });
      const ok = ok2 && first;
      mark('sci:chg:' + c.id, ok2, `${c.from} → ${c.to}: ${c.id}`, picked);
      const gl = SCI_GLOSS.find(g => g.t.toLowerCase() === c.id);
      ask.append(h('div', { class: 'why pop' }, h('b', {}, c.id + ': '), gl ? gl.d.toLowerCase() : ''));
      await nextBtn(ask); B.stop(); return ok;
    } });
  }
  /* ----- Matter Tester: predict, then test ----- */
  function tester() {
    const cells = shuffle(['solids', 'liquids', 'gases'].flatMap(s => PROPS.map(p => [s, p]))).slice(0, 6);
    const chart = {};
    runRound(scr, { n: cells.length, again: tester, back: menu, ask: async (i, hold) => {
      const [s, p] = cells[i], yes = p.yes.includes(s);
      const card = h('div', { class: 'sci-card plate' }, h('div', { class: 'secrow' }, h('span', { class: 'secchip s-science' }, '🔬 Test: ' + p.test)), h('div', { class: 'prompt' }, speakBtn(p.q(s)), h('span', {}, p.q(s))), h('div', { class: 'hint-line' }, 'Predict first!'));
      hold.append(card); readOut(p.q(s));
      const wrap = h('div', { class: 'opts' }); card.append(wrap);
      let picked; const ok = await askChoice(card, { options: ['Yes', 'No'], answer: yes ? 'Yes' : 'No', wrap, onPick: (k, o) => picked = o });
      mark(`sci:prop:${s}:${p.id}`, ok, p.q(s) + ' ' + (yes ? 'Yes' : 'No'), picked);
      card.append(testScene(s, p.id));
      chart[s + p.id] = yes;
      card.append(chartEl(chart));
      await nextBtn(card); return ok;
    } });
  }
  function testScene(s, pid) {
    const icon = { solids: '🧱 a wooden block', liquids: '💧 water', gases: '💨 air' }[s];
    const d = h('div', { class: 'test-scene pop' });
    if (pid === 'compress') {
      const sy = h('div', { class: 'syr-wrap' + (s === 'gases' ? ' squeeze' : ' stuck') }, h('span', { html: SCI_ART.syringe }), h('div', { class: 'syr-fill ' + s }));
      d.append(sy, h('p', {}, s === 'gases' ? `The plunger goes in! ${icon} can be squeezed into less space. Gases can be compressed.` : `The plunger will not move. ${icon} cannot be compressed.`));
    } else if (pid === 'shape' || pid === 'volume' || pid === 'flow') {
      const cls = { solids: 'keep', liquids: 'take', gases: 'fill' }[s];
      d.append(h('div', { class: 'pour ' + cls }, h('div', { class: 'cup a' }, h('i')), h('div', { class: 'arrow' }, '➜'), h('div', { class: 'cup b' }, h('i'))),
        h('p', {}, pid === 'shape' ? { solids: 'The block keeps its own shape. Solids have a definite shape.', liquids: 'The water takes the shape of the new container.', gases: 'The air spreads out to fill the whole container.' }[s]
          : pid === 'volume' ? { solids: 'Same amount, same size. Solids have a definite volume.', liquids: 'Same amount of water. Liquids have a definite volume.', gases: 'The air spreads to fill ANY container. Gases do not have a definite volume.' }[s]
          : { solids: 'The block does not flow.', liquids: 'Water pours and flows easily.', gases: 'Air flows easily too, like wind!' }[s]));
    }
    return d;
  }
  function chartEl(chart) {
    const t = h('table', { class: 'prop-chart' }, h('tr', {}, h('th', {}), ...PROPS.map(p => h('th', {}, { shape: 'definite shape', volume: 'definite volume', compress: 'can be compressed', flow: 'can flow' }[p.id]))));
    ['solids', 'liquids', 'gases'].forEach(s => t.append(h('tr', {}, h('th', {}, s), ...PROPS.map(p => { const v = chart[s + p.id]; return h('td', { class: v == null ? '' : v ? 'y' : 'n' }, v == null ? '?' : v ? '✓' : '✗'); }))));
    return t;
  }
  /* ----- Air Mixer ----- */
  function airMixer() {
    const steps = ['recipe', 'needs', 'heat', 'cool', 'atmos'];
    runRound(scr, { n: steps.length, again: airMixer, back: menu, ask: async (i, hold) => {
      const st = steps[i];
      if (st === 'recipe') {
        const GAS = [['Nitrogen', '#7A5CFA'], ['Oxygen', '#3D8BFF'], ['Carbon dioxide', '#8D93A1'], ['Water vapour', '#9FE4FF'], ['Other gases', '#FFB0C8']], DECOY = ['Sand', 'Sugar', 'Gold'];
        const jar = h('div', { class: 'jar' }), list = h('div', { class: 'jar-list' });
        const card = h('div', { class: 'sci-card plate' }, h('div', { class: 'prompt' }, 'Make AIR! Put every gas that air is made of into the jar.'), h('div', { class: 'jar-row' }, jar, list));
        const bins = h('div', { class: 'opts' }); card.append(bins); hold.append(card);
        let got = 0, miss = 0;
        return await new Promise(res => shuffle([...GAS.map(g => g[0]), ...DECOY]).forEach(n => bins.append(h('button', { class: 'opt', onclick: e => {
          const b = e.currentTarget; const g = GAS.find(x => x[0] === n);
          if (g) { SFX.ok(); b.disabled = true; b.classList.add('right'); for (let k = 0; k < (n === 'Nitrogen' ? 14 : n === 'Oxygen' ? 6 : 2); k++) jar.append(h('i', { style: { background: g[1], left: 8 + Math.random() * 80 + '%', top: 8 + Math.random() * 80 + '%', animationDelay: -Math.random() * 3 + 's' } })); list.append(h('span', { style: { '--c': g[1] } }, n)); got++;
            if (got === GAS.length) { mark('sci:air:recipe', miss === 0, 'Air: nitrogen, oxygen, carbon dioxide, water vapour, other gases'); card.append(h('div', { class: 'why pop', style: { background: '#C9F5DF' } }, 'That is air! Most of it is nitrogen. Air is matter too.')); setTimeout(() => res(miss === 0), 1500); } }
          else { SFX.no(); miss++; b.classList.add('wrong'); bolt(`${n} is not in air!`, { ms: 2000 }); }
        } }, n))));
      }
      if (st === 'needs') {
        const pairs = [['🫁 Breathing (respiration)', 'Oxygen', 'respiration'], ['🔥 Burning', 'Oxygen', 'respiration'], ['🌱 Plants make food', 'Carbon dioxide', 'plants'], ['🦠 Bacteria make a nutrient for plants', 'Nitrogen', 'nutrient']];
        const card = h('div', { class: 'sci-card plate' }, h('div', { class: 'prompt' }, 'Which gas is needed? Tap a job, then tap its gas.'));
        const left = h('div', { class: 'match-col' }), right = h('div', { class: 'match-col' });
        card.append(h('div', { class: 'match' }, left, right)); hold.append(card);
        let sel = null, done = 0, miss = 0;
        return await new Promise(res => {
          pairs.forEach(p => left.append(h('button', { class: 'opt', onclick: e => { $$('.sel', left).forEach(x => x.classList.remove('sel')); sel = { p, b: e.currentTarget }; e.currentTarget.classList.add('sel'); } }, p[0])));
          ['Oxygen', 'Carbon dioxide', 'Nitrogen'].forEach(g => right.append(h('button', { class: 'opt gas', onclick: e => {
            if (!sel) { bolt('Tap a job first!', { ms: 1500 }); return; }
            const ok = sel.p[1] === g; mark('sci:need:' + sel.p[2], ok, `${sel.p[0]} → ${sel.p[1]}`, g);
            if (ok) { SFX.ok(); sel.b.classList.remove('sel'); sel.b.classList.add('right'); sel.b.disabled = true; sel.b.append(h('small', { class: 'matched' }, ' → ' + g)); sel = null; done++; if (done === pairs.length) setTimeout(() => res(miss <= 1), 700); }
            else { SFX.no(); miss++; e.currentTarget.classList.add('wrong'); setTimeout(() => e.currentTarget.classList.remove('wrong'), 400); }
          } }, g)));
        });
      }
      if (st === 'heat' || st === 'cool') {
        const card = h('div', { class: 'sci-card plate' });
        const bal = h('div', { class: 'balloon-rig ' + (st === 'heat' ? 'hot' : 'cold') }, h('div', { class: 'balloon' }), h('div', { class: 'bottle' }), h('div', { class: 'bath' }, st === 'heat' ? 'hot water' : 'ice water'));
        card.append(h('div', { class: 'prompt' }, st === 'heat' ? 'A balloon on a bottle goes into HOT water. Watch!' : 'Now the bottle goes into ICE water. Watch!'), bal);
        hold.append(card); await wait(1800);
        card.append(h('div', { class: 'prompt', style: { fontSize: '22px' } }, st === 'heat' ? 'Air ___ on heating.' : 'Air ___ on cooling.'));
        const wrap = h('div', { class: 'opts' }); card.append(wrap);
        let picked; const ok = await askChoice(card, { options: ['expands', 'contracts'], answer: st === 'heat' ? 'expands' : 'contracts', wrap, onPick: (k, o) => picked = o });
        mark('sci:air:' + st, ok, st === 'heat' ? 'Air expands on heating.' : 'Air contracts on cooling.', picked);
        done(card, ok, st === 'heat' ? 'Hot air takes up more space. The balloon grows!' : 'Cold air takes up less space. The balloon shrinks!');
        await nextBtn(card); return ok;
      }
      const card = h('div', { class: 'sci-card plate' }); hold.append(card);
      const ok = await askQ(card, sciQ(pickOne(['sci:f:a10', 'sci:f:a11', 'sci:f:a1'])));
      await nextBtn(card); return ok;
    } });
  }
  /* ----- Find the Water ----- */
  const WORLD = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="world">
<rect width="100" height="60" fill="#9FD8FF"/><rect y="56" width="100" height="44" fill="#8B6A4A"/><rect y="84" width="100" height="16" fill="#6E5432"/>
<path d="M50 96q10-3 20 0t20 0" stroke="#3D8BFF" stroke-width="3" fill="none"/><path d="M52 92h30" stroke="#3D8BFF" stroke-width="2" stroke-dasharray="3 2"/>
<path d="M0 60q12-4 30 0v40H0z" fill="#2E6FE0"/><path d="M0 28h22v14q-11 4-22 0z" fill="#F4FBFF" stroke="#141B3D" stroke-width=".6"/>
<path d="M60 58L78 22L96 58z" fill="#7D8597" stroke="#141B3D" stroke-width=".6"/><path d="M72 34l6-12 6 12-6 22z" fill="#F4FBFF" stroke="#141B3D" stroke-width=".5"/>
<ellipse cx="62" cy="66" rx="10" ry="3" fill="#3D8BFF" stroke="#141B3D" stroke-width=".5"/><path d="M30 60q8 2 14 2t14 4" stroke="#3D8BFF" stroke-width="2.5" fill="none"/>
<g fill="#fff" stroke="#141B3D" stroke-width=".5"><ellipse cx="44" cy="12" rx="8" ry="3.5"/><ellipse cx="50" cy="10" rx="6" ry="3.5"/></g><circle cx="12" cy="10" r="5" fill="#FFD23F" stroke="#141B3D" stroke-width=".6"/></svg>`;
  function findWater() {
    const order = shuffle(WATER_SPOTS);
    runRound(scr, { n: order.length, again: findWater, back: menu, ask: async (i, hold) => {
      const w = order[i];
      const scene = h('div', { class: 'world-wrap', html: WORLD });
      WATER_SPOTS.forEach(s => scene.append(h('span', { class: 'spot' + (s === w ? ' now' : order.indexOf(s) < i ? ' found' : ''), style: { left: s.x + '%', top: s.y + '%' } }, order.indexOf(s) < i ? '✓' : s === w ? '?' : '')));
      const card = h('div', { class: 'sci-card plate' }, h('div', { class: 'prompt' }, 'Where is the water? What is the place with the "?" called?'));
      const wrap = h('div', { class: 'opts' }); card.append(wrap);
      hold.append(h('div', { class: 'shift-wrap' }, scene, card));
      let picked; const ok = await askChoice(card, { options: four(w.name, WATER_SPOTS.filter(x => x !== w).map(x => x.name)), answer: w.name, wrap, onPick: (k, o) => picked = o });
      mark('sci:wsrc:' + w.id, ok, w.name, picked);
      const gl = SCI_GLOSS.find(g => w.name.startsWith(g.t)); if (gl) card.append(h('div', { class: 'why pop' }, h('b', {}, gl.t + ': '), gl.d));
      await wait(gl ? 2400 : 1100); return ok;
    } });
  }
  /* ----- Water Inspector ----- */
  function inspector() {
    const list = shuffle(WATER_SAMPLES);
    runRound(scr, { n: list.length + 1, again: inspector, back: menu, ask: async (i, hold) => {
      const card = h('div', { class: 'sci-card plate' }); hold.append(card);
      if (i === list.length) { const ok = await askQ(card, sciQ(pickOne(['sci:f:w13', 'sci:f:w11', 'sci:f:w1']))); await nextBtn(card); return ok; }
      const w = list[i];
      card.append(h('div', { class: 'inspect' }, h('div', { class: 'glass', html: SCI_ART.glass(w.look === 'murky', w.smell) }),
        h('div', { class: 'readout' }, h('div', {}, '👁 Looks: ', h('b', {}, w.look === 'murky' ? 'cloudy' : 'clear')), h('div', {}, '👃 Smell: ', h('b', {}, w.smell ? 'yuck, a bad smell!' : 'no smell')))),
        h('div', { class: 'prompt', style: { fontSize: '22px' } }, 'Is this water safe to drink?'));
      const wrap = h('div', { class: 'opts' }); card.append(wrap);
      let picked; const ok1 = await askChoice(card, { options: ['Yes, safe to drink', 'No, send it for treatment'], answer: w.safe ? 'Yes, safe to drink' : 'No, send it for treatment', wrap, onPick: (k, o) => picked = o });
      let ok2 = true;
      if (!w.safe) {
        card.append(h('div', { class: 'prompt', style: { fontSize: '20px' } }, 'Which word describes the problem?'));
        const w2 = h('div', { class: 'opts' }); card.append(w2);
        const ans = w.id === 'odour' ? 'bad odour' : 'turbid (murky)';
        ok2 = await askChoice(card, { options: shuffle(['turbid (murky)', 'bad odour', 'tasteless']), answer: ans, wrap: w2 });
      }
      const ok = ok1 && ok2;
      mark('sci:wq:' + w.id, ok, w.why, picked);
      card.append(h('div', { class: 'why pop' }, w.why + (w.safe ? '' : ' It goes to a water treatment plant to be treated.')));
      await nextBtn(card); return ok;
    } });
  }
  /* ----- Pressure Lab ----- */
  function pressure() {
    const cards = shuffle(PRESSURE_CARDS).slice(0, 4);
    runRound(scr, { n: 2 + cards.length, again: pressure, back: menu, ask: async (i, hold) => {
      const card = h('div', { class: 'sci-card plate' }); hold.append(card);
      if (i === 0) {
        const tank = h('div', { class: 'tank' }, h('div', { class: 'water' }), ...['top', 'mid', 'bot'].map(k => h('span', { class: 'hole ' + k }, h('i', { class: 'jet' }))));
        card.append(h('div', { class: 'prompt' }, 'A tall tank of water has 3 holes. Which hole will squirt the FARTHEST?'), tank);
        const wrap = h('div', { class: 'opts' }); card.append(wrap);
        let picked; const ok = await askChoice(card, { options: ['The top hole', 'The middle hole', 'The bottom hole'], answer: 'The bottom hole', wrap, onPick: (k, o) => picked = o });
        tank.classList.add('on'); mark('sci:pr:depth', ok, 'As depth increases, liquid pressure increases.', picked);
        card.append(h('div', { class: 'why pop' }, 'Deeper water pushes harder. As depth increases, liquid pressure increases!'));
        await nextBtn(card); return ok;
      }
      if (i === 1) { const ok = await askQ(card, sciQ('sci:f:m6')); await nextBtn(card); return ok; }
      const c = cards[i - 2];
      card.append(h('div', { class: 'pcard pop' }, h('span', { class: 'big-em' }, { straw: '🥤', jets: '⛲', diver: '🤿', balloon: '🎈', tyre: '🚲', dam: '🏞️' }[c.id]), h('b', {}, c.t)), h('div', { class: 'prompt', style: { fontSize: '22px' } }, 'Air pressure or liquid pressure?'));
      const wrap = h('div', { class: 'opts' }); card.append(wrap);
      let picked; const ok = await askChoice(card, { options: ['Air pressure', 'Liquid pressure'], answer: c.a, wrap, onPick: (k, o) => picked = o });
      mark('sci:pr:' + c.id, ok, `${c.t}: ${c.a.toLowerCase()}`, picked);
      await wait(ok ? 900 : 1800); return ok;
    } });
  }
  /* ----- Memory Match ----- */
  function memory() {
    scr.clear(); scr.onBack = menu;
    const pick = choose(SCI_GLOSS, 6, g => 'sci:g:' + g.t);
    const cards = shuffle(pick.flatMap(g => [{ g, side: 't' }, { g, side: 'd' }]));
    const missed = new Set(); let open = [], matched = 0, tries = 0, lock = false;
    const grid = h('div', { class: 'mem-grid' });
    const status = h('div', { class: 'intro-line' }, 'Flip two cards. Find a word and its meaning!');
    scr.stage.append(status, grid);
    cards.forEach(c => {
      const el = h('button', { class: 'mem-card' + (c.side === 'd' ? ' def' : '') }, h('span', { class: 'back' }, '🧪'), h('span', { class: 'front' }, c.side === 't' ? c.g.t : c.g.d));
      el.onclick = () => {
        if (lock || el.classList.contains('up')) return;
        el.classList.add('up'); SFX.tap(); open.push({ c, el });
        if (open.length === 2) {
          tries++; const [a, b] = open; open = [];
          if (a.c.g === b.c.g) { SFX.ok(); a.el.classList.add('got'); b.el.classList.add('got'); matched++; speak(a.c.g.t + '. ' + a.c.g.d);
            mark('sci:g:' + a.c.g.t, !missed.has(a.c.g.t), `${a.c.g.t}: ${a.c.g.d}`);
            if (matched === pick.length) setTimeout(() => showResult(scr, { right: pick.length - missed.size, n: pick.length, missed: [...missed], again: memory, back: menu }), 900); }
          else { lock = true; missed.add(a.c.g.t); missed.add(b.c.g.t); setTimeout(() => { a.el.classList.remove('up'); b.el.classList.remove('up'); lock = false; }, 1100); }
        }
      };
      grid.append(el);
    });
  }
  /* ----- Term Blaster: the book's fill-in sentences ----- */
  function blaster() {
    const list = choose(SCI_CLOZE, 8, f => 'sci:f:' + f.id);
    runRound(scr, { n: list.length, again: blaster, back: menu, ask: async (i, hold) => {
      const f = list[i];
      const rock = h('div', { class: 'blast-rock' }, h('div', { class: 'secrow' }, h('span', { class: 'secchip s-science' }, '🧪 ' + f.unit)), h('div', { class: 'prompt', html: esc(f.s).replace('___', `<span class="gap">${f.a[0].replace(/[a-z]/gi, '_ ').trim()}</span>`) }));
      const inp = h('input', { id: 'qin', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' }), go = h('button', { class: 'btn orange' }, '🔫 Blast');
      const fb = h('div');
      hold.append(h('div', { class: 'blast-wrap' }, rock), h('div', { class: 'typein' }, inp, go), fb);
      readOut(f.s.replace('___', 'blank')); setTimeout(() => inp.focus(), 60);
      let tries = 0;
      const ok = await new Promise(res => { const sub = () => { const v = inp.value.trim(); if (!v) return; tries++;
        if (sciAccept(f, v)) { res(tries === 1); return; }
        SFX.no(); inp.classList.add('no'); setTimeout(() => inp.classList.remove('no'), 400);
        if (tries === 1) { fb.innerHTML = ''; fb.append(h('div', { class: 'why pop' }, `Hint: it starts with "${f.a[0][0]}" and has ${f.a[0].replace(/ /g, '').length} letters.`)); inp.select(); }
        else { fb.innerHTML = ''; fb.append(h('div', { class: 'why pop' }, 'Answer: ', h('b', {}, f.a[0]))); inp.disabled = true; setTimeout(() => res(false), 2200); }
      }; go.onclick = sub; inp.onkeydown = e => { if (e.key === 'Enter') sub(); }; });
      mark('sci:f:' + f.id, ok, f.s.replace('___', f.a[0]), inp.value.trim());
      if (ok || tries) { rock.classList.add(ok ? 'boom' : 'miss'); if (ok) { SFX.laser(); flash('BOOM!'); } }
      await wait(ok ? 900 : 300); return ok;
    } });
  }
  menu();
}
