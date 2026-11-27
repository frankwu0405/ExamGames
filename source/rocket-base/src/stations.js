
/* =========================================================
   1 · LAUNCH CONTROL — vocab spelling in the class-quiz format
   ========================================================= */
const spKey = v => 'sp:' + v.w, formKey = f => 'form:' + f.base;
const byLesson = n => VOCAB.filter(v => v.L === n);
const LESSON_NAMES = { 1: 'Paige Starts Over', 2: 'Gwendolyn Brooks', 3: 'Spreading the Words', 4: 'Concert for a Cause', 5: "Babe's Vacation", 6: 'Space Flight Simulator', 7: 'Film Facts' };

function openControl() {
  const scr = openScreen({ id: 'control', title: 'Launch Control', icon: '🖥️', bgClass: 'bg-control' });
  const menu = () => {
    const weak = VOCAB.filter(v => { const it = S.items[spKey(v)]; return it && it.w > 0 && it.box < 2; });
    const cards = [1, 2, 3, 4, 5, 6, 7].map(n => ({ name: 'Lesson ' + n, desc: LESSON_NAMES[n], em: ['🔑', '🔐', '🛰️', '🕹️', '📡', '🧭', '🎛️'][n - 1], meter: mastery(byLesson(n).map(spKey)), go: () => codes(byLesson(n), 'Lesson ' + n) }));
    cards.push({ name: 'Mixed codes', desc: '10 words from every lesson, like the real test', em: '🎲', color: '#FFE58A', go: () => codes(choose(VOCAB, 10, spKey), 'Mixed codes') });
    cards.push({ name: 'Sentence Forge', desc: 'Write your OWN sentence with a vocab word, like the test asks', em: '✍️', color: '#FFD0DA', tag: 'on the test!', meter: mastery(VOCAB.map(v => 'sent:' + v.w)), go: forge });
    cards.push({ name: 'Watch the ending', desc: '-ed, -ly, -ies, double letters…', em: '🔧', color: '#C9F5DF', tag: 'tricky!', meter: mastery(FORMS.map(formKey)), go: () => endings() });
    if (weak.length >= 3) cards.push({ name: 'Tricky codes', desc: `${weak.length} words to fix`, em: '🚨', color: '#FFD0DA', go: () => codes(choose(weak, Math.min(10, weak.length), spKey), 'Tricky codes') });
    missionMenu(scr, 'The rocket computer is locked! Type each password to open it.', cards);
    bolt('Each password is a vocab word. The ( ) tells you what it means!');
  };
  scr._menu = menu;
  function codes(list, label) {
    const items = shuffle(list).slice(0, 8);
    runRound(scr, { n: items.length, again: () => codes(list, label), back: menu, ask: (i, hold) => typeCode(scr, hold, {
      i, n: items.length, label, sentence: items[i].s, clue: items[i].def, answer: items[i].a, word: items[i].w, end: items[i].end, key: spKey(items[i])
    }) });
  }
  function forge() {
    const items = choose(VOCAB, 5, v => 'sent:' + v.w);
    runRound(scr, { n: items.length, again: forge, back: menu, ask: async (i, hold) => {
      const box = h('div', { class: 'plate pop', style: { width: 'min(820px,96vw)', display: 'flex', flexDirection: 'column', gap: '12px' } }); hold.append(box);
      const ok = await askQ(box, QB.sentence(items[i]));
      await nextBtn(box); return ok ? true : { ok: false, miss: items[i].w };
    } });
  }
  function endings() {
    const items = choose(FORMS, 8, formKey);
    runRound(scr, { n: items.length, again: endings, back: menu, ask: (i, hold) => typeCode(scr, hold, {
      i, n: items.length, label: 'Watch the ending', sentence: items[i].s, base: items[i].base, answer: items[i].a, word: items[i].a, end: items[i].tip, key: formKey(items[i])
    }) });
  }
  menu();
}

/* one password: type the word with physical or on-screen keyboard */
function typeCode(scr, hold, o) {
  return new Promise(resolve => {
    const ans = o.answer.toLowerCase();
    let typed = '', phase = 'try', hints = 0;
    const clueHTML = o.base ? `<span class="clue">(${esc(o.base)})</span>` : `<span class="clue">(${esc(o.clue)})</span>`;
    const sentHTML = esc(o.sentence).replace('___', `<span class="gap">&nbsp;</span> ${clueHTML}`);
    const slots = h('div', { class: 'slots' });
    const fb = h('div', { class: 'feedback' });
    const helper = h('div', { class: 'hint-line', style: { color: '#BFFFE6' } }, o.base ? 'Change the word in ( ) so it fits the sentence.' : `${ans.length} letters`);
    const crt = h('div', { class: 'crt' },
      h('div', { class: 'sys' }, h('span', {}, `LAUNCH CODE ${o.i + 1}/${o.n}`), h('span', {}, o.label.toUpperCase())),
      h('div', { class: 'prompt', html: sentHTML }), slots, helper, fb);
    const keys = h('div', { class: 'keys' });
    ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach((row, ri) => {
      const r = h('div', { class: 'row' });
      if (ri === 2) r.append(h('button', { class: 'key wide', onclick: () => press('Backspace') }, '⌫'));
      [...row].forEach(ch => r.append(h('button', { class: 'key', onclick: () => press(ch) }, ch)));
      if (ri === 2) r.append(h('button', { class: 'key wide go', onclick: () => press('Enter') }, 'ENTER'));
      keys.append(r);
    });
    const tools = h('div', { style: { display: 'flex', gap: '10px', justifyContent: 'center' } },
      h('button', { class: 'btn small teal', onclick: () => speak(o.sentence.replace('___', 'blank')) }, '🔊 Read it'),
      h('button', { class: 'btn small panel', onclick: hint }, '💡 Hint'),
      h('button', { class: 'key wide', style: { width: 'auto', padding: '0 12px' }, onclick: () => press("'") }, "'"));
    const console_ = h('div', { class: 'console' }, crt, keys, tools);
    hold.append(console_);
    function draw(state) {
      slots.innerHTML = '';
      const len = Math.max(ans.length, typed.length);
      for (let i = 0; i < len; i++) {
        const c = typed[i] || '';
        let cls = i === typed.length && phase !== 'done' ? 'cur' : '';
        if (state === 'check') cls = c === ans[i] ? 'g' : 'b';
        slots.append(h('i', { class: cls }, c));
      }
    }
    function hint() {
      if (phase !== 'try') return;
      hints++; let k = 0; while (k < typed.length && typed[k] === ans[k]) k++;
      typed = ans.slice(0, k + 1); draw(); SFX.tap();
      bolt(hints === 1 ? 'Here is a letter. You can do the rest!' : 'Another letter. Keep going!');
    }
    function press(k) {
      if (phase === 'done') return;
      if (k === 'Enter') return submit();
      if (k === 'Backspace') { typed = typed.slice(0, -1); SFX.key(); return draw(); }
      if (/^[a-z']$/i.test(k) && typed.length < ans.length + 3) { typed += k.toLowerCase(); SFX.key(); draw(); }
    }
    async function submit() {
      if (!typed) return;
      if (phase === 'retype') {
        if (typed === ans) { phase = 'done'; draw('check'); SFX.ok(); cleanup(); await wait(500); resolve({ ok: false, miss: o.word }); }
        else { SFX.no(); fb.className = 'feedback no'; fb.textContent = 'Copy it exactly: ' + ans; typed = ''; draw(); }
        return;
      }
      draw('check');
      if (typed === ans) {
        phase = 'done'; SFX.ok();
        fb.className = 'feedback ok'; fb.textContent = hints ? 'Unlocked! (with a hint)' : pickOne(PRAISE);
        if (!hints) mark(o.key, true, o.word); else { const it = S.items[o.key]; if (it) it.w = it.w; }
        speak(o.sentence.replace('___', o.answer));
        cleanup(); await wait(1500); resolve(hints ? { ok: false, miss: o.word } : true);
      } else {
        SFX.no(); mark(o.key, false, `${o.word}: ${o.sentence.replace('___', '_____')}`);
        fb.className = 'feedback no';
        fb.innerHTML = ''; fb.append('Password: ', h('span', { style: { color: '#7CFFCB', letterSpacing: '3px' } }, ans), '. Type it once to lock it in!');
        if (o.end) helper.textContent = '🔧 ' + o.end;
        speak(o.answer);
        await wait(900); phase = 'retype'; typed = ''; draw();
      }
    }
    const onKey = e => { if (CUR !== scr) return cleanup(); if (e.key === 'Enter' || e.key === 'Backspace' || /^[a-z']$/i.test(e.key)) { e.preventDefault(); press(e.key); } };
    function cleanup() { window.removeEventListener('keydown', onKey); }
    window.addEventListener('keydown', onKey);
    draw();
  });
}

/* =========================================================
   2 · STAR MAP — word meanings (constellations + telescope)
   ========================================================= */
const meanKey = w => 'mean:' + w, picKey = w => 'pic:' + w;
function openStarMap() {
  const scr = openScreen({ id: 'starmap', title: 'Star Map', icon: '🔭', bgClass: 'bg-star' });
  const groups = [['Lessons 1–2', v => v.L <= 2, '✨'], ['Lessons 3–4', v => v.L === 3 || v.L === 4, '🌟'], ['Lessons 5–6', v => v.L === 5 || v.L === 6, '💫'], ['Lesson 7 + mix', v => v.L === 7 || Math.random() < .15, '☄️']];
  const menu = () => {
    const cards = groups.map(([name, f, em]) => { const list = VOCAB.filter(f); return { name, desc: 'Link each word star to its meaning', em, meter: mastery(list.map(v => meanKey(v.w))), go: () => sky(list, name) }; });
    cards.push({ name: 'Telescope', desc: 'Same photos as your booklet: which word is it?', em: '🔭', color: '#C9E8FF', meter: mastery(Object.keys(PICS).map(picKey)), go: telescope });
    cards.push({ name: 'Whole galaxy', desc: 'Words from every lesson', em: '🌌', color: '#FFE58A', go: () => sky(VOCAB, 'Whole galaxy') });
    missionMenu(scr, 'The star map lost its labels! Link each word to its meaning.', cards);
    bolt('Tap a word. Then tap what it means!');
  };
  function sky(list, label) {
    runRound(scr, { n: 3, again: () => sky(list, label), back: menu, ask: (i, hold) => constellation(hold, choose(list, 5, v => meanKey(v.w)), i) });
  }
  function telescope() {
    const words = Object.keys(PICS).filter(w => PICS[w]);
    const items = choose(words, 8, picKey);
    runRound(scr, { n: items.length, again: telescope, back: menu, ask: async (i, hold) => {
      const w = items[i];
      const others = shuffle(VOCAB.map(v => v.w).filter(x => x !== w)).slice(0, 3);
      hold.append(h('div', { class: 'telescope pop' }, h('img', { src: PICS[w], alt: '' })), h('div', { class: 'intro-line' }, 'Which word matches the picture?'));
      const ok = await askChoice(hold, { options: shuffle([w, ...others]), answer: w });
      mark(picKey(w), ok, w);
      feedback(hold, ok, `${w} = ${MEANING[w]}`); speak(w);
      await wait(ok ? 1300 : 2300); return ok ? true : { ok: false, miss: w };
    } });
  }
  menu();
}
function constellation(hold, words, idx) {
  return new Promise(resolve => {
    const map = h('div', { class: 'skymap pop' });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'lines');
    map.append(svg); hold.append(h('div', { class: 'intro-line' }, `Constellation ${idx + 1} of 3`), map);
    let means = shuffle(words); for (let g = 0; g < 6 && means.every((m, i) => m === words[i]); g++) means = shuffle(words);
    const pos = (k, n) => 12 + (76 / (n - 1)) * k;
    const nodes = {};
    words.forEach((v, k) => { const el = h('div', { class: 'sk-star word', style: { left: (14 + (k % 2) * 7) + '%', top: pos(k, words.length) + '%' } }, h('span', { class: 'dot' }), h('span', { class: 'txt' }, v.w)); el.dataset.w = v.w; map.append(el); nodes['w' + v.w] = el; });
    means.forEach((v, k) => { const el = h('div', { class: 'sk-star mean', style: { left: (82 - (k % 2) * 7) + '%', top: pos(k, means.length) + '%' } }, h('span', { class: 'dot' }), h('span', { class: 'txt' }, MEANING[v.w])); el.dataset.m = v.w; map.append(el); nodes['m' + v.w] = el; });
    let sel = null, done = 0, errs = 0; const missed = [];
    const center = el => { const r = el.querySelector('.dot').getBoundingClientRect(), m = map.getBoundingClientRect(); return [r.left + r.width / 2 - m.left, r.top + r.height / 2 - m.top]; };
    const line = (a, b, color, cls) => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); const [x1, y1] = a, [x2, y2] = b; Object.entries({ x1, y1, x2, y2, stroke: color, 'stroke-width': 4, 'stroke-linecap': 'round' }).forEach(([k, v]) => l.setAttribute(k, v)); if (cls) l.setAttribute('class', cls); l.style.filter = `drop-shadow(0 0 6px ${color})`; svg.append(l); return l; };
    let temp = null;
    function tryLink(w, m) {
      const we = nodes['w' + w], me = nodes['m' + m];
      if (w === m) {
        we.classList.add('done'); me.classList.add('done'); line(center(we), center(me), '#3DDC97'); SFX.ok();
        if (!missed.includes(w)) mark(meanKey(w), true, w);
        speak(w); done++;
        if (done === words.length) finish();
      } else {
        errs++; SFX.no(); missed.push(w); mark(meanKey(w), false, `${w} = ${MEANING[w]}`);
        me.classList.add('bad'); const l = line(center(we), center(me), '#F0476A'); setTimeout(() => { l.remove(); me.classList.remove('bad'); }, 600);
      }
    }
    function select(el) { if (sel) sel.classList.remove('sel'); sel = el; if (el) el.classList.add('sel'); }
    map.addEventListener('pointerdown', e => {
      const st = e.target.closest('.sk-star'); if (!st || st.classList.contains('done')) return;
      if (st.dataset.w) { select(st); SFX.tap(); const c = center(st); temp = line(c, c, '#FFD23F', 'temp'); map.setPointerCapture(e.pointerId); }
      else if (st.dataset.m && sel) { tryLink(sel.dataset.w, st.dataset.m); select(null); }
    });
    map.addEventListener('pointermove', e => { if (!temp) return; const m = map.getBoundingClientRect(); temp.setAttribute('x2', e.clientX - m.left); temp.setAttribute('y2', e.clientY - m.top); });
    map.addEventListener('pointerup', e => {
      if (!temp) return; temp.remove(); temp = null;
      const under = document.elementFromPoint(e.clientX, e.clientY); const st = under && under.closest('.sk-star');
      if (st && st.dataset.m && !st.classList.contains('done') && sel) { tryLink(sel.dataset.w, st.dataset.m); select(null); }
    });
    async function finish() {
      const pts = words.map(v => center(nodes['w' + v.w]));
      for (let k = 0; k < pts.length - 1; k++) { line(pts[k], pts[k + 1], '#9FD8FF'); await wait(120); }
      flash('★ COMPLETE ★'); await wait(1300);
      resolve(errs <= 1 ? true : { ok: false, miss: missed.join(', ') });
    }
  });
}

/* =========================================================
   3 · CARGO BAY — plurals, proper/common, countable, containers, there is/are
   ========================================================= */
function wrongPlurals(w, right) {
  const irr = { foot: ['foots', 'feets'], man: ['mans', 'mens'], woman: ['womans', 'womens'], child: ['childs', 'childrens'], tooth: ['tooths', 'teeths'], mouse: ['mouses', 'mices'], person: ['persons', 'peoples'], sheep: ['sheeps'], deer: ['deers'], fish: ['fishs'] };
  let c = irr[w] ? [...irr[w]] : [];
  c.push(w + 's', w + 'es');
  if (/y$/.test(w)) c.push(w.slice(0, -1) + 'ies');
  if (/fe?$/.test(w)) c.push(w.replace(/fe?$/, 'ves'));
  c = [...new Set(c)].filter(x => x !== right);
  return (irr[w] ? c.slice(0, 2) : shuffle(c).slice(0, 2));
}
function misspell(w) {
  const out = new Set();
  const rules = [[/able$/, 'ible'], [/ible$/, 'able'], [/ious$/, 'eous'], [/ous$/, 'us'], [/tion$/, 'sion'], [/fully$/, 'fuly'], [/ly$/, 'ley'], [/ence$/, 'ance'], [/ance$/, 'ence'], [/ie/, 'ei'], [/ei/, 'ie'], [/ph/, 'f'], [/ck/, 'k'], [/age$/, 'idge'], [/ure$/, 'er'], [/er$/, 'ur'], [/ed$/, 'd'], [/ing$/, 'in']];
  rules.forEach(([re, rep]) => { if (re.test(w)) out.add(w.replace(re, rep)); });
  const m = w.match(/([bcdfgklmnprst])\1/); if (m) out.add(w.replace(m[0], m[1]));
  for (let i = 1; i < w.length - 1; i++) { if (/[bcdfglmnprst]/.test(w[i]) && /[aeiou]/.test(w[i - 1]) && /[aeiou]/.test(w[i + 1] || '')) { out.add(w.slice(0, i) + w[i] + w.slice(i)); break; } }
  const sw = { a: 'e', e: 'i', i: 'e', o: 'u', u: 'o' };
  const vi = [...w].map((c, i) => sw[c] && i > 0 && i < w.length - 1 ? i : -1).filter(i => i > 0);
  shuffle(vi).slice(0, 3).forEach(i => out.add(w.slice(0, i) + sw[w[i]] + w.slice(i + 1)));
  if (w.length > 5) { const i = 2 + Math.floor(Math.random() * (w.length - 4)); out.add(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)); }
  const real = new Set(VOCAB.flatMap(v => [v.w, v.a]));
  let res = shuffle([...out].filter(x => x !== w && x.length > 2 && !real.has(x)));
  if (res.length < 2) [w + w.slice(-1), w[0] + w.slice(1).replace(/[aeiou]/, m => sw[m] || m), w.slice(0, -1) + (w.endsWith('e') ? 'a' : 'e'), w + 'e'].forEach(x => { if (x !== w && !real.has(x) && !res.includes(x)) res.push(x); });
  return res;
}
function crate(content, small) { return h('div', { class: 'crate' }, small ? h('small', {}, small) : null, content); }
function openCargo() {
  const scr = openScreen({ id: 'cargo', title: 'Cargo Bay', icon: '📦', bgClass: 'bg-cargo' });
  const menu = () => missionMenu(scr, 'Cargo is here! Pack every crate the right way.', [
    { name: 'Plural Packer', desc: 'Unit 1 · one box → two boxes', em: '📦', meter: mastery(PLURALS.map(p => 'pl:' + p[0])), go: plurals },
    { name: 'Name Tags', desc: 'Unit 1 · proper or common noun?', em: '🏷️', meter: mastery([...PROPER, ...COMMON].map(w => 'pn:' + w)), go: names },
    { name: 'Airlock Sort', desc: 'Unit 5 · countable or uncountable?', em: '🚪', meter: mastery([...COUNTABLE, ...UNCOUNTABLE].map(w => 'cu:' + w)), go: airlock },
    { name: 'Packing Station', desc: 'Unit 5 · a loaf of bread, a bar of…', em: '🍞', meter: mastery(CONTAINERS.map(c => 'ct:' + c.thing)), go: packing },
    { name: 'Cargo Scanner', desc: 'Unit 5 · there is / are, some / any', em: '📟', color: '#FFE58A', meter: mastery(THERE.map((t, i) => 'th:' + i)), go: scanner },
  ]);
  scr._menu = menu;
  function plurals() {
    const items = choose(PLURALS, 10, p => 'pl:' + p[0]);
    runRound(scr, { n: items.length, again: plurals, back: menu, ask: async (i, hold) => {
      const [w, pl] = items[i];
      const belt = h('div', { class: 'belt' }, h('div', { class: 'track' }), crate(w, 'ONE')); hold.append(h('div', { class: 'intro-line' }, 'Stamp the crate with the plural (more than one):'), belt);
      const opts = shuffle([pl, ...wrongPlurals(w, pl)]);
      const wrap = h('div', { class: 'stamps' }); hold.append(wrap);
      const ok = await askChoice(hold, { options: opts, answer: pl, cls: 'stamp', wrap });
      mark('pl:' + w, ok, `${w} → ${pl}`);
      belt.querySelector('.crate').textContent = pl; belt.querySelector('.crate').classList.add(ok ? 'out-right' : 'out-left');
      hold.append(h('div', { class: 'rulecard pop' }, PLURAL_RULE(w)));
      feedback(hold, ok); await wait(ok ? 1300 : 2400); return ok ? true : { ok: false, miss: `${w} → ${pl}` };
    } });
  }
  function names() {
    const all = [...PROPER.map(w => [w, true]), ...COMMON.map(w => [w, false])];
    const items = choose(all, 10, x => 'pn:' + x[0]);
    runRound(scr, { n: items.length, again: names, back: menu, ask: (i, hold) => new Promise(res => {
      const [w, proper] = items[i];
      const c = crate(w.toLowerCase(), 'NAME TAG');
      hold.append(h('div', { class: 'intro-line' }, 'Special name (proper noun) or everyday word (common noun)?'), h('div', { class: 'belt' }, h('div', { class: 'track' }), c));
      const go = async isProper => {
        const ok = isProper === proper; ok ? SFX.ok() : SFX.no(); mark('pn:' + w, ok, w);
        c.textContent = w; c.classList.add(isProper ? 'out-left' : 'out-right');
        feedback(hold, ok, proper ? `${w} is a proper noun, so it needs a Capital Letter.` : `${w} is a common noun (no capital needed).`);
        await wait(ok ? 1300 : 2300); res(ok ? true : { ok: false, miss: w });
      };
      hold.append(h('div', { class: 'airlocks' },
        h('button', { class: 'airlock', style: { '--c': '#FFE58A' }, onclick: () => go(true) }, '🏷️ Proper', h('small', {}, 'special name · Capital!')),
        h('button', { class: 'airlock', style: { '--c': '#C9E8FF' }, onclick: () => go(false) }, '📦 Common', h('small', {}, 'everyday thing'))));
    }) });
  }
  function airlock() {
    const all = [...COUNTABLE.map(w => [w, true]), ...UNCOUNTABLE.map(w => [w, false])];
    const items = choose(all, 12, x => 'cu:' + x[0]);
    runRound(scr, { n: items.length, again: airlock, back: menu, ask: (i, hold) => new Promise(res => {
      const [w, cnt] = items[i];
      const c = crate(w, 'CARGO');
      hold.append(h('div', { class: 'intro-line' }, 'Can you count it? Send it to the right airlock!'), h('div', { class: 'belt' }, h('div', { class: 'track' }), c));
      const go = async isCnt => {
        const ok = isCnt === cnt; ok ? SFX.ok() : SFX.no(); mark('cu:' + w, ok, `${w} (${cnt ? 'countable' : 'uncountable'})`);
        c.classList.add(isCnt ? 'out-left' : 'out-right');
        feedback(hold, ok, cnt ? `You can count ${w}s: one ${w}, two ${w}s.` : `${w} is uncountable: no -s, and we say "some ${w}". ${w === 'news' ? '(News IS good!)' : ''}`);
        await wait(ok ? 1200 : 2400); res(ok ? true : { ok: false, miss: w });
      };
      hold.append(h('div', { class: 'airlocks' },
        h('button', { class: 'airlock', style: { '--c': '#C9F5DF' }, onclick: () => go(true) }, '🔢 Countable', h('small', {}, 'one, two, three…')),
        h('button', { class: 'airlock', style: { '--c': '#E2D9FF' }, onclick: () => go(false) }, '🌊 Uncountable', h('small', {}, 'some… (no -s)'))));
    }) });
  }
  function packing() {
    const items = choose(CONTAINERS, 8, c => 'ct:' + c.thing);
    runRound(scr, { n: items.length, again: packing, back: menu, ask: async (i, hold) => {
      const it = items[i];
      hold.append(h('div', { class: 'belt' }, h('div', { class: 'track' }), crate(h('span', { class: 'em' }, it.e), 'PACK ME')),
        h('div', { class: 'prompt', html: `a <span class="gap">&nbsp;</span> of ${it.thing}` }));
      const opts = shuffle([it.c, ...shuffle(CONTAINER_WORDS.filter(x => x !== it.c && !(it.alt || []).includes(x))).slice(0, 3)]);
      const ok = await askChoice(hold, { options: opts, answer: it.c, cls: 'stamp', wrap: (() => { const w = h('div', { class: 'stamps' }); hold.append(w); return w; })() });
      mark('ct:' + it.thing, ok, `a ${it.c} of ${it.thing}`);
      hold.querySelector('.prompt').innerHTML = `a <span class="gap">${it.c}</span> of ${it.thing}`; speak(`a ${it.c} of ${it.thing}`);
      feedback(hold, ok); await wait(ok ? 1300 : 2200); return ok ? true : { ok: false, miss: `a ${it.c} of ${it.thing}` };
    } });
  }
  function scanner() {
    const items = choose(THERE.map((t, i) => ({ ...t, i })), 8, t => 'th:' + t.i);
    runRound(scr, { n: items.length, again: scanner, back: menu, ask: async (i, hold) => {
      const t = items[i];
      const scr2 = h('div', { class: 'crt', style: { width: 'min(760px,94vw)' } }, h('div', { class: 'sys' }, h('span', {}, 'CARGO SCANNER'), h('span', {}, `${i + 1}/${items.length}`)), h('div', { class: 'prompt', html: gapHTML(esc(t.s)) }));
      hold.append(scr2);
      const ok = await askChoice(hold, { options: t.o, answer: t.a, cls: 'stamp', wrap: (() => { const w = h('div', { class: 'stamps' }); hold.append(w); return w; })() });
      mark('th:' + t.i, ok, t.s.replace('___', t.a));
      scr2.querySelector('.prompt').innerHTML = gapHTML(esc(t.s), t.a);
      feedback(hold, ok, t.why); await wait(ok ? 1300 : 2300); return ok ? true : { ok: false, miss: t.s.replace('___', t.a) };
    } });
  }
  menu();
}

/* =========================================================
   4 · DOCKING BAY — articles a / an / the / –
   ========================================================= */
function openDocking() {
  const scr = openScreen({ id: 'docking', title: 'Docking Bay', icon: '🛸', bgClass: 'bg-dock' });
  const all = ARTICLES.map((a, i) => ({ ...a, i }));
  const menu = () => missionMenu(scr, 'Shuttles are coming! Pick a, an, the, or – (nothing).', [
    { name: 'Full docking', desc: 'All the article rules', em: '🛸', meter: mastery(all.map(a => 'ar:' + a.i)), go: () => dock(all) },
    { name: 'a or an?', desc: 'Listen for the vowel SOUND', em: '🔊', go: () => dock(all.filter(a => /^(a|an)$/i.test(a.a))) },
    { name: 'the or nothing?', desc: 'Meals, sports, countries, the moon…', em: '🌙', color: '#FFE58A', go: () => dock(all.filter(a => /^(the|–)$/i.test(a.a))) },
  ]);
  scr._menu = menu;
  function dock(list) {
    const items = choose(list, 10, a => 'ar:' + a.i);
    runRound(scr, { n: items.length, again: () => dock(list), back: menu, ask: async (i, hold) => {
      const a = items[i];
      const cap = /^___/.test(a.s);
      const opts = cap ? ['A', 'An', 'The', '–'] : ['a', 'an', 'the', '–'];
      const answer = cap && a.a !== '–' ? a.a[0].toUpperCase() + a.a.slice(1) : a.a;
      const hull = h('div', { class: 'hull', html: gapHTML(esc(a.s)) });
      const sh = h('div', { class: 'shuttle' }, h('div', { class: 'flame' }), hull, h('div', { class: 'nose' }));
      const port = h('div', { class: 'port' }, h('div', { class: 'lightrow' }, h('i'), h('i'), h('i'), h('i')));
      const scene = h('div', { class: 'dockscene' }, port, sh);
      hold.append(a.ctx ? h('div', { class: 'ctx' }, '📻 Earlier: "' + a.ctx + '"') : h('div', { class: 'ctx' }, ' '), scene);
      const clamps = h('div', { class: 'clamps' }); hold.append(clamps);
      hold.append(h('div', {}, speakBtn(() => a.s.replace('___', 'blank'))));
      const ok = await askChoice(hold, { options: opts, answer, cls: 'clamp', wrap: clamps });
      mark('ar:' + a.i, ok, a.s.replace('___', a.a));
      hull.innerHTML = gapHTML(esc(a.s), a.a);
      if (ok) { port.classList.add('ok'); sh.style.left = `calc(100% - ${sh.offsetWidth + 116}px)`; SFX.whoosh(); }
      else { port.classList.add('no'); sh.classList.add('bounce'); }
      feedback(hold, ok, a.why);
      await wait(ok ? 1700 : 2700); return ok ? true : { ok: false, miss: a.s.replace('___', a.a) };
    } });
  }
  menu();
}

/* =========================================================
   5 · ROBOT REPAIR — pronouns, am/is/are, have got, short answers, fix-it
   ========================================================= */
const robotSVG = c => `<svg viewBox="0 0 230 250">
<ellipse cx="115" cy="242" rx="70" ry="7" fill="#000" opacity=".25"/>
<line x1="115" y1="34" x2="115" y2="12" stroke="#141B3D" stroke-width="4"/><circle cx="115" cy="10" r="8" fill="#FFD23F" stroke="#141B3D" stroke-width="3.5"/>
<rect x="60" y="32" width="110" height="74" rx="20" fill="${c}" stroke="#141B3D" stroke-width="4"/>
<rect x="74" y="46" width="82" height="44" rx="12" fill="#0A2A2E" stroke="#141B3D" stroke-width="3"/>
<circle class="eye" cx="98" cy="68" r="9" fill="#4A5280"/><circle class="eye" cx="132" cy="68" r="9" fill="#4A5280"/>
<rect x="50" y="56" width="12" height="26" rx="5" fill="#AEB8CF" stroke="#141B3D" stroke-width="3"/><rect x="168" y="56" width="12" height="26" rx="5" fill="#AEB8CF" stroke="#141B3D" stroke-width="3"/>
<rect x="100" y="104" width="30" height="12" fill="#AEB8CF" stroke="#141B3D" stroke-width="3"/>
<rect x="46" y="114" width="138" height="92" rx="18" fill="${c}" stroke="#141B3D" stroke-width="4"/>
<rect class="chest" x="70" y="128" width="90" height="56" rx="10" fill="#4A5280" stroke="#141B3D" stroke-width="3"/>
<circle cx="88" cy="196" r="5" fill="#FF7A3D" stroke="#141B3D" stroke-width="2"/><circle cx="104" cy="196" r="5" fill="#3DDC97" stroke="#141B3D" stroke-width="2"/><circle cx="120" cy="196" r="5" fill="#FFD23F" stroke="#141B3D" stroke-width="2"/>
<path d="M46 140 Q20 150 22 186" stroke="#141B3D" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="22" cy="190" r="10" fill="#AEB8CF" stroke="#141B3D" stroke-width="3"/>
<g class="arm-r"><path d="M184 140 Q210 150 208 186" stroke="#141B3D" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="208" cy="190" r="10" fill="#AEB8CF" stroke="#141B3D" stroke-width="3"/></g>
<rect x="62" y="206" width="106" height="28" rx="14" fill="#4A5280" stroke="#141B3D" stroke-width="4"/>
<circle cx="82" cy="220" r="8" fill="#AEB8CF" stroke="#141B3D" stroke-width="3"/><circle cx="115" cy="220" r="8" fill="#AEB8CF" stroke="#141B3D" stroke-width="3"/><circle cx="148" cy="220" r="8" fill="#AEB8CF" stroke="#141B3D" stroke-width="3"/></svg>`;
const ROBO_COLORS = ['#FF9A66', '#22C3B5', '#B9A6FF', '#FFD23F', '#7FD1FF', '#F48FB1'];
function openRobot() {
  const scr = openScreen({ id: 'robot', title: 'Robot Repair', icon: '🤖', bgClass: 'bg-robot' });
  const P = PRONOUNS.map((p, i) => ({ np: p[0], a: p[1], i })), B = BE.map((b, i) => ({ ...b, i })), G = HAVEGOT.map((g, i) => ({ ...g, i })), A = SHORTANS.map((x, i) => ({ ...x, i })), F = FIXIT.map((x, i) => ({ ...x, i }));
  const menu = () => missionMenu(scr, 'The robots are broken! Pick the right word to fix each one.', [
    { name: 'Pronoun Power', desc: 'Unit 3 · Grandpa → He, Lisa and I → We', em: '🔋', meter: mastery(P.map(x => 'pr:' + x.i)), go: () => fix('pr') },
    { name: 'Voice Box', desc: 'Unit 3 · am, is or are?', em: '🗣️', meter: mastery(B.map(x => 'be:' + x.i)), go: () => fix('be') },
    { name: 'Have-Got Gears', desc: 'Unit 4 · has got / have got', em: '⚙️', meter: mastery(G.map(x => 'hg:' + x.i)), go: () => fix('hg') },
    { name: 'Answer Chip', desc: 'Unit 4 · Yes, I have. / No, he hasn\'t.', em: '💬', meter: mastery(A.map(x => 'sa:' + x.i)), go: () => fix('sa') },
    { name: 'Broken Robots', desc: 'Find the mistake and fix it (all units)', em: '🛠️', color: '#FFE58A', tag: 'test style', meter: mastery(F.map(x => 'fx:' + x.i)), go: () => fix('fx') },
  ]);
  scr._menu = menu;
  function fix(mode) {
    const src = { pr: P, be: B, hg: G, sa: A, fx: F }[mode];
    const items = choose(src, mode === 'fx' ? 8 : 10, x => mode + ':' + x.i);
    runRound(scr, { n: items.length, again: () => fix(mode), back: menu, ask: (i, hold) => robotTask(hold, mode, items[i], i) });
  }
  menu();
}
async function robotTask(hold, mode, it, i) {
  const robo = h('div', { class: 'robo pop', html: robotSVG(ROBO_COLORS[i % ROBO_COLORS.length]) });
  const screen = h('div', { class: 'chestscreen' });
  const right = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px', alignItems: 'center', maxWidth: '640px' } }, screen);
  hold.append(h('div', { class: 'bench' }, robo, right));
  const cellsWrap = () => { const w = h('div', { class: 'cells' }); right.append(w); return w; };
  let ok, full, why, miss, key = mode + ':' + it.i;
  if (mode === 'pr') {
    screen.innerHTML = `<span class="np">${esc(it.np)}</span> → <span class="gap">&nbsp;</span>`;
    right.append(h('div', { class: 'hint-line', style: { color: '#DDE6FF' } }, 'Which subject pronoun can replace the words in blue?'));
    ok = await askChoice(right, { options: ['I', 'You', 'He', 'She', 'It', 'We', 'They'], answer: it.a, cls: 'cell', wrap: cellsWrap() });
    screen.innerHTML = `<span class="np">${esc(it.np)}</span> → <span class="gap">${it.a}</span>`;
    full = `${it.np}. ${it.a}.`; miss = `${it.np} → ${it.a}`;
    why = /and I/.test(it.np) ? '"… and I" means me + someone → We' : /you and/i.test(it.np) ? 'you + someone else → You' : null;
  } else if (mode === 'be') {
    screen.innerHTML = gapHTML(esc(it.s));
    const cap = /^___/.test(it.s);
    ok = await askChoice(right, { options: cap ? ['Am', 'Is', 'Are'] : ['am', 'is', 'are'], answer: it.a, cls: 'cell', wrap: cellsWrap() });
    full = it.s.replace('___', it.a); screen.innerHTML = gapHTML(esc(it.s), it.a); why = it.why; miss = full;
  } else if (mode === 'hg') {
    screen.innerHTML = gapHTML(esc(it.s));
    ok = await askChoice(right, { options: ['has got', 'have got', "hasn't got", "haven't got"], answer: it.a, cls: 'cell', wrap: cellsWrap() });
    full = it.s.replace('___', it.a).replace(/ \((✓|✗)\)/, ''); screen.innerHTML = gapHTML(esc(it.s), it.a); why = it.why; miss = full;
  } else if (mode === 'sa') {
    screen.innerHTML = `${esc(it.q)} <span style="font-size:30px">${it.yes ? '✅' : '❌'}</span>`;
    const pron = /you/i.test(it.q) ? 'I' : /they|puppies/i.test(it.q) ? 'they' : /we\b/i.test(it.q) ? 'we' : /classroom/i.test(it.q) ? 'it' : /sister/i.test(it.q) ? 'she' : 'he';
    const pool = SHORT_OPTS.filter(o => o !== it.a);
    const near = pool.filter(o => o.toLowerCase().includes(' ' + pron.toLowerCase() + ' ') || o.startsWith(it.yes ? 'No' : 'Yes'));
    const opts = shuffle([it.a, ...shuffle(near).slice(0, 2), ...shuffle(pool).slice(0, 1)].filter((v, k, a) => a.indexOf(v) === k)).slice(0, 4);
    if (!opts.includes(it.a)) opts[0] = it.a;
    ok = await askChoice(right, { options: shuffle(opts), answer: it.a, cls: 'cell', wrap: cellsWrap() });
    full = `${it.q} ${it.a}`; miss = full; why = 'he / she / it → has · hasn\'t   ·   I / you / we / they → have · haven\'t';
  } else if (mode === 'fx') {
    screen.innerHTML = 'Find the broken part!';
    const parts = h('div', { class: 'wordparts' }, it.t.map((w, k) => h('button', { class: 'wpart', 'data-k': k }, w)));
    right.append(parts, h('div', { class: 'hint-line', style: { color: '#DDE6FF' } }, 'Each sentence has ONE mistake. Tap it.'));
    const found = await new Promise(res => $$('.wpart', parts).forEach(b => b.onclick = () => { const k = +b.dataset.k; b.classList.add(k === it.bad ? 'good' : 'bad'); if (k !== it.bad) { SFX.no(); parts.children[it.bad].classList.add('good'); } else SFX.tap(); res(k === it.bad); }));
    right.append(h('div', { class: 'hint-line', style: { color: '#fff', fontWeight: 700 } }, 'Now choose the fix:'));
    const okFix = await askChoice(right, { options: shuffle(it.opts), answer: it.fix, cls: 'cell', wrap: cellsWrap() });
    ok = found && okFix;
    const fixed = it.t.map((w, k) => k === it.bad ? (it.fix === '–' ? '' : it.fix) : w).filter(Boolean).join(' ');
    screen.textContent = fixed; full = fixed; why = it.why; miss = fixed;
  }
  mark(key, ok, miss);
  if (ok) { robo.classList.add('on'); speak(full); } else robo.classList.add('shake');
  feedback(right, ok, ok ? null : why);
  await wait(ok ? 1700 : 2800);
  return ok ? true : { ok: false, miss };
}

/* =========================================================
   6 · COMMS TOWER — Journeys stories (full-sentence answers)
   ========================================================= */
const jqKey = (L, q) => `jq:${L}:${q}`;
function openComms() {
  const scr = openScreen({ id: 'comms', title: 'Comms Tower', icon: '📡', bgClass: 'bg-comms', dark: true });
  const menu = () => {
    scr.clear(); scr.onBack = null;
    scr.stage.append(h('div', { class: 'intro-line' }, 'Story planets are calling! Answer in a FULL sentence.'));
    const row = h('div', { class: 'planets' });
    JOURNEYS.forEach(J => {
      const m = mastery(J.qs.map((q, k) => jqKey(J.L, k)));
      const ps = tileStatus({ meter: m });
      row.append(h('button', { class: 'planet st-' + ps.k, onclick: () => { SFX.tap(); planet(J); } },
        h('div', { class: 'ball', style: { '--c': J.planet } }, J.icon, ps.k === 'done' || ps.k === 'master' ? h('span', { class: 'tstamp ' + ps.k }, ps.icon) : null), h('span', { class: 'lv' }, 'L' + J.L), h('b', {}, J.title), statusStrip(ps)));
    });
    scr.stage.append(row, h('div', { style: { display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' } },
      h('button', { class: 'btn teal', onclick: whichStory }, '🪐 Which planet?'),
      h('button', { class: 'btn orange', onclick: writeIt }, '✍️ Write it yourself'),
      h('button', { class: 'btn panel', onclick: () => allMix() }, '🎲 Mixed messages')));
    bolt('Tap a planet. Build the answer. Watch out for trick pieces!');
  };
  scr._menu = menu;
  function planet(J) {
    const qs = J.qs.map((q, k) => ({ ...q, J, k }));
    runRound(scr, { n: qs.length, again: () => planet(J), back: menu, ask: async (i, hold) => {
      const q = qs[i];
      if (boxOf(jqKey(J.L, q.k)) >= 2) { const box = h('div', { class: 'radio plate dark pop' }); hold.append(h('div', { class: 'hint-line', style: { color: '#7CFFCB' } }, '⭐ You know this one with the pieces. Now write it yourself!'), box); const ok = await askQ(box, QB.jType({ q, Jr: J, k: q.k })); await nextBtn(hold); return ok ? true : { ok: false, miss: J.title }; }
      return transmission(hold, q);
    } });
  }
  function allMix() {
    const all = JOURNEYS.flatMap(J => J.qs.map((q, k) => ({ ...q, J, k })));
    const items = choose(all, 6, q => jqKey(q.J.L, q.k));
    runRound(scr, { n: items.length, again: allMix, back: menu, ask: (i, hold) => transmission(hold, items[i]) });
  }
  function whichStory() {
    const items = shuffle(JOURNEYS);
    runRound(scr, { n: items.length, again: whichStory, back: menu, ask: async (i, hold) => {
      const J = items[i];
      hold.append(h('div', { class: 'radio plate dark' }, h('div', { class: 'incoming' }, 'INCOMING', h('div', { class: 'wave' })), h('div', { class: 'qtext' }, J.about)));
      const ok = await askChoice(hold, { options: shuffle([J.title, ...shuffle(JOURNEYS.filter(x => x !== J)).slice(0, 2).map(x => x.title)]), answer: J.title });
      feedback(hold, ok); await wait(ok ? 1100 : 2000); return ok ? true : { ok: false, miss: J.title };
    } });
  }
  function writeIt() {
    const all = JOURNEYS.flatMap(J => J.qs.map((q, k) => ({ ...q, J, k })));
    const items = choose(all, 4, q => jqKey(q.J.L, q.k));
    runRound(scr, { n: items.length, again: writeIt, back: menu, ask: async (i, hold) => {
      const q = items[i];
      const ta = h('textarea', { class: 'answer', placeholder: 'Write your answer in a full sentence…' });
      const box = h('div', { class: 'radio plate dark' }, h('div', { class: 'incoming' }, `L${q.J.L} · ${q.J.title.toUpperCase()}`, h('div', { class: 'wave' })), h('div', { class: 'qtext' }, q.q), ta);
      hold.append(box); setTimeout(() => ta.focus(), 100);
      await nextBtn(hold, 'Send reply ➜'); hold.lastChild.remove();
      const model = q.chunks.join(' ');
      const words = norm(model).split(' ').filter(w => w.length > 3), got = norm(ta.value);
      const hit = words.filter(w => got.includes(w.replace(/[.,]/g, ''))).length;
      const startsOK = /^[A-Z]/.test(ta.value.trim()), endsOK = /[.!?]$/.test(ta.value.trim());
      box.append(h('div', { class: 'modelans' }, '📻 Mission control says: ' + model),
        h('div', { class: 'hint-line', style: { color: '#DDE6FF' } }, `Key words you used: ${hit}/${words.length}${startsOK ? '' : ' · Start with a capital letter!'}${endsOK ? '' : ' · End with a full stop!'}`));
      speak(model);
      const self = await new Promise(res => hold.append(h('div', { style: { display: 'flex', gap: '12px' } },
        h('button', { class: 'btn mint', onclick: () => res(true) }, '✓ My answer means the same'), h('button', { class: 'btn red', onclick: () => res(false) }, '✗ Not yet'))));
      mark(jqKey(q.J.L, q.k), self, `${q.q} → ${model}`);
      return self ? true : { ok: false, miss: q.J.title };
    } });
  }
  menu();
}
function transmission(hold, q) {
  return new Promise(resolve => {
    const reply = h('div', { class: 'reply' });
    const chips = h('div', { class: 'chips' });
    const fb = h('div', { class: 'feedback' });
    const box = h('div', { class: 'radio plate dark pop' },
      h('div', { class: 'incoming' }, `L${q.J.L} · ${q.J.title.toUpperCase()}`, h('div', { class: 'wave' }), speakBtn(q.q)),
      h('div', { class: 'qtext' }, q.q), reply, chips, fb);
    hold.append(box);
    let tries = 0;
    const pieces = shuffle([...q.chunks, ...q.extra]);
    pieces.forEach(p => {
      const b = h('button', { class: 'chipw' }, p);
      b.onclick = () => { SFX.tap(); (b.parentElement === chips ? reply : chips).append(b); };
      chips.append(b);
    });
    const check = h('button', { class: 'btn orange', onclick: send }, '📡 Send');
    hold.append(check);
    async function send() {
      const got = $$('.chipw', reply).map(b => b.textContent);
      if (!got.length) return;
      const ok = got.join('|') === q.chunks.join('|');
      if (ok) {
        reply.classList.add('ok'); SFX.ok(); fb.className = 'feedback ok'; fb.textContent = 'Message received! ' + pickOne(PRAISE);
        if (!tries) mark(jqKey(q.J.L, q.k), true, `${q.q} → ${q.chunks.join(' ')}`);
        speak(q.chunks.join(' ')); check.remove(); await wait(2200); resolve(tries ? { ok: false, miss: q.J.title } : true);
      } else {
        tries++; reply.classList.remove('no'); void reply.offsetWidth; reply.classList.add('no'); SFX.no();
        mark(jqKey(q.J.L, q.k), false, `${q.q} → ${q.chunks.join(' ')}`);
        const extraUsed = got.some(g => q.extra.includes(g));
        if (tries >= 2) {
          fb.className = 'feedback no'; fb.textContent = '';
          box.append(h('div', { class: 'modelans pop' }, '📻 The answer: ' + q.chunks.join(' ')));
          speak(q.chunks.join(' ')); check.remove(); await wait(800);
          hold.append(h('button', { class: 'btn orange', onclick: () => resolve({ ok: false, miss: q.J.title }) }, 'Got it ➜'));
        } else { fb.className = 'feedback no'; fb.textContent = extraUsed ? 'Static! One piece doesn\'t belong in this answer.' : 'The pieces are out of order. Try again!'; }
      }
    }
  });
}

/* =========================================================
   7 · SIGNAL LAB — unseen reading passages
   ========================================================= */
const rdKey = (p, k) => `rd:${p}:${k}`;
function openSignal() {
  const scr = openScreen({ id: 'signal', title: 'Signal Lab', icon: '🛰️', bgClass: 'bg-signal', dark: true });
  const menu = () => missionMenu(scr, 'New signals! Each one is a story to read.', PASSAGES.map((p, k) => ({
    name: p.title, desc: `${p.from} · ${p.qs.length} questions`, em: ['🌋', '🐦', '🏀'][k] || '📡', meter: mastery(p.qs.map((q, j) => rdKey(p.id, j))), go: () => lab(p)
  })));
  scr._menu = menu;
  function lab(p) {
    scr.clear();
    const passage = h('div', { class: 'passage' }, h('h3', {}, p.title), p.paras.map((t, k) => h('p', {}, h('span', { class: 'pn' }, k + 1), t)));
    const qpanel = h('div', { class: 'qpanel' });
    const readBtn = h('button', { class: 'btn small teal', onclick: () => speak(p.title + '. ' + p.paras.join(' '), .9) }, '🔊 Read it to me');
    scr.stage.append(h('div', { class: 'lab' }, h('div', {}, passage, h('div', { style: { marginTop: '10px', display: 'flex', gap: '10px' } }, readBtn)), qpanel));
    bolt('Read the whole story first. Answers come in story order!');
    let right = 0; const missed = [];
    (async () => {
      const dots = h('div', { class: 'dots' }, p.qs.map(() => h('i'))); qpanel.append(dots);
      const hold = h('div', { class: 'qpanel' }); qpanel.append(hold);
      for (let k = 0; k < p.qs.length; k++) {
        if (CUR !== scr) return;
        $$('i', dots).forEach((d, j) => d.classList.toggle('now', j === k));
        hold.innerHTML = '';
        const q = p.qs[k]; let ok;
        hold.append(h('div', { class: 'prompt' }, `${k + 1}. ${q.q}`));
        if (q.t === 'mc') {
          const order = shuffle(q.o.map((o, j) => j));
          ok = await askChoice(hold, { options: order.map(j => q.o[j]), answer: q.o[q.a] });
        } else if (q.t === 'fo') {
          ok = await askChoice(hold, { options: ['Fact', 'Opinion'], answer: q.a === 'fact' ? 'Fact' : 'Opinion' });
          hold.append(h('div', { class: 'why pop' }, q.why));
        } else if (q.t === 'order') {
          ok = await orderTask(hold, q.items);
        }
        mark(rdKey(p.id, k), ok, `${p.title}: ${q.q}`);
        if (ok) right++; else missed.push(`Q${k + 1}`);
        scr.streak(ok); dots.children[k].classList.remove('now'); dots.children[k].classList.add(ok ? 'ok' : 'oops');
        feedback(hold, ok); await nextBtn(hold);
      }
      showResult(scr, { right, n: p.qs.length, missed, again: () => lab(p), back: menu });
    })();
  }
  menu();
}
function orderTask(hold, items) {
  return new Promise(res => {
    const list = h('div', { class: 'orderlist' }); const picked = [];
    shuffle(items).forEach(t => {
      const num = h('span', { class: 'num' }, '');
      const el = h('button', { class: 'orderitem' }, num, t);
      el.onclick = () => {
        if (el.classList.contains('picked')) { const k = picked.indexOf(t); picked.splice(k, 1); el.classList.remove('picked'); num.textContent = ''; }
        else { picked.push(t); el.classList.add('picked'); }
        $$('.orderitem', list).forEach(x => { const tt = x.lastChild.textContent; const k = picked.indexOf(tt); x.firstChild.textContent = k >= 0 ? k + 1 : ''; });
        SFX.tap();
        if (picked.length === items.length) {
          const ok = picked.every((x, k) => x === items[k]);
          $$('.orderitem', list).forEach(x => { const tt = x.lastChild.textContent; x.classList.add(picked.indexOf(tt) === items.indexOf(tt) ? 'right' : 'wrong'); x.disabled = true; });
          ok ? SFX.ok() : SFX.no();
          if (!ok) hold.append(h('div', { class: 'why' }, 'Right order: ' + items.map((x, k) => `${k + 1}. ${x}`).join('  ')));
          res(ok);
        }
      };
      list.append(el);
    });
    hold.append(h('div', { class: 'hint-line', style: { color: '#DDE6FF' } }, 'Tap the events in the order they happened.'), list);
  });
}

/* =========================================================
   8 · MISSION LOG — descriptive essay skills
   ========================================================= */
function logDone(k) { S.log.stages = S.log.stages || {}; S.log.stages[k] = 1; save(); }
function openLog() {
  const scr = openScreen({ id: 'log', title: 'Mission Log', icon: '📓', bgClass: 'bg-log' });
  const st = () => S.log.stages || {};
  const menu = () => missionMenu(scr, 'Learn to write a great essay, step by step!', [
    { name: '1 · Build the log', desc: 'Put the essay parts in the right place', em: '🧩', tag: st().assemble ? '✓' : null, go: assemble },
    { name: '2 · Hook hunter', desc: 'Find the sentence that grabs the reader', em: '🎣', tag: st().hook ? '✓' : null, go: hooks },
    { name: '3 · Transition thrusters', desc: 'First, Next, Finally, In conclusion', em: '🔥', tag: st().trans ? '✓' : null, go: transitions },
    { name: '4 · Sense scanner', desc: 'See, hear, smell, taste, feel', em: '👃', tag: st().sense ? '✓' : null, go: senses },
    { name: '5 · Power words', desc: 'Swap boring words for vocab words', em: '⚡', tag: st().power ? '✓' : null, go: power },
    { name: '6 · Write your log', desc: 'Plan and write your own essay', em: '✍️', color: '#FFE58A', tag: st().write ? '✓' : null, go: write },
  ]);
  scr._menu = menu;
  function assemble() {
    scr.clear();
    const slotsDef = [['date', 's-flag', 'Date'], ['title', 's-title', 'Title'], ['intro', 's-intro', 'Introduction + hook'], ['body', 's-body', 'Body: 3 details'], ['end', 's-end', 'Conclusion']];
    const flames = h('div', { class: 'rb-flames' });
    const rocket = h('div', { class: 'rb-rocket' }, slotsDef.map(([k, cls, lab]) => h('button', { class: 'rb-slot ' + cls, 'data-k': k }, lab)), flames);
    const pieces = h('div', { class: 'rb-pieces' }, shuffle(ESSAY_PARTS).map(p => h('button', { class: 'piece', 'data-k': p.k }, p.t)));
    scr.stage.append(h('div', { class: 'intro-line' }, 'Tap a piece. Then tap where it goes.'), h('div', { class: 'rocketbuild' }, rocket, pieces));
    let sel = null, errs = 0, filled = 0;
    $$('.piece', pieces).forEach(p => p.onclick = () => { $$('.piece', pieces).forEach(x => x.classList.remove('sel')); sel = p; p.classList.add('sel'); SFX.tap(); $$('.rb-slot', rocket).forEach(s => s.classList.toggle('hot', !s.classList.contains('filled'))); });
    $$('.rb-slot', rocket).forEach(s => s.onclick = async () => {
      if (!sel || s.classList.contains('filled')) return;
      $$('.rb-slot', rocket).forEach(x => x.classList.remove('hot'));
      if (sel.dataset.k === s.dataset.k) {
        SFX.ok(); s.classList.add('filled'); s.textContent = ESSAY_PARTS.find(p => p.k === s.dataset.k).lab; sel.classList.add('used'); sel.classList.remove('sel'); sel = null; filled++;
        if (filled === 5) { flames.classList.add('on'); SFX.whoosh(); logDone('assemble'); await wait(900); showResult(scr, { right: Math.max(0, 5 - errs), n: 5, missed: [], again: assemble, back: menu }); }
      } else { SFX.no(); errs++; s.style.animation = 'shake .35s'; setTimeout(() => s.style.animation = '', 400); bolt(`Not there! ${sel.dataset.k === 'intro' ? 'The introduction starts with a hook.' : sel.dataset.k === 'end' ? 'The conclusion sums everything up.' : sel.dataset.k === 'body' ? 'The body has the details: First, Next, Finally.' : 'Date and title go at the very top.'}`); }
    });
    bolt('Essay order: Date, Title, Introduction, Body, Conclusion.');
  }
  function hooks() {
    const items = shuffle(HOOKS);
    runRound(scr, { n: items.length, again: hooks, back: menu, ask: async (i, hold) => {
      const it = items[i];
      hold.append(h('div', { class: 'logbook' }, h('div', { class: 'prompt' }, `Topic: "${it.topic}"`), h('div', { class: 'hint-line' }, 'Which sentence is the best HOOK? (A question, a sound, or a surprise!)')));
      const ok = await askChoice(hold, { options: shuffle(it.o), answer: it.o[it.a] });
      if (ok && i === items.length - 1) logDone('hook');
      feedback(hold, ok, ok ? null : 'A hook makes the reader curious: ask a question, use a sound word, or share a surprising fact.');
      await wait(ok ? 1200 : 2400); if (i === items.length - 1) logDone('hook'); return ok;
    } });
  }
  function transitions() {
    scr.clear();
    const T = TRANS_PARA; let cur = 0; const filled = []; let errs = 0;
    const para = h('div', { class: 'transpara' });
    const draw = () => { para.innerHTML = esc(T.text).replace(/\[(\d)\]/g, (m, d) => { const k = +d - 1; return `<span class="tg ${filled[k] ? 'ok' : ''} ${k === cur ? 'cur' : ''}">${filled[k] || '&nbsp;'}</span>`; }); };
    const bank = h('div', { class: 'opts' }, shuffle(T.bank).map(w => h('button', { class: 'opt', onclick: async e => {
      if (cur >= 4) return;
      if (w === T.answers[cur] || (cur === 1 && (w === 'Then') && false)) { filled[cur] = w; cur++; SFX.ok(); draw(); if (cur === 4) { logDone('trans'); speak(T.text.replace(/\[(\d)\]/g, (m, d) => T.answers[+d - 1])); await wait(1800); showResult(scr, { right: Math.max(0, 4 - errs), n: 4, missed: [], again: transitions, back: menu }); } }
      else { errs++; SFX.no(); e.target.classList.add('wrong'); setTimeout(() => e.target.classList.remove('wrong'), 400); bolt(cur === 3 ? 'The last part is the conclusion. Which transition starts a conclusion?' : 'Think about the order: first, then next, then finally!'); }
    } }, w)));
    scr.stage.append(h('div', { class: 'intro-line' }, 'Fill each blank with the right transition word.'), h('div', { class: 'logbook' }, para), bank);
    draw();
  }
  function senses() {
    const items = choose(SENSES.map((s, i) => ({ ...s, i })), 8, s => 'sn:' + s.i);
    const bins = [['see', '👀'], ['hear', '👂'], ['smell', '👃'], ['taste', '👅'], ['feel', '✋']];
    runRound(scr, { n: items.length, again: senses, back: menu, ask: async (i, hold) => {
      const it = items[i];
      hold.append(h('div', { class: 'logbook' }, h('div', { class: 'prompt' }, it.t)), h('div', { class: 'intro-line' }, 'Which sense does this detail use?'));
      const wrap = h('div', { class: 'sensebins' }); hold.append(wrap);
      const ok = await new Promise(res => bins.forEach(([s, e]) => wrap.append(h('button', { class: 'sensebin', onclick: ev => { const b = ev.currentTarget; const ok = s === it.a; b.classList.add(ok ? 'right' : 'wrong'); ok ? SFX.ok() : SFX.no(); res(ok); } }, h('span', { class: 'e' }, e), s))));
      mark('sn:' + it.i, ok, it.t);
      if (i === items.length - 1) logDone('sense');
      feedback(hold, ok, ok ? null : `This one is "${it.a}".`); await wait(ok ? 1000 : 2000); return ok;
    } });
  }
  function power() {
    const items = shuffle(UPGRADES).slice(0, 6);
    runRound(scr, { n: items.length, again: power, back: menu, ask: async (i, hold) => {
      const it = items[i];
      const pr = h('div', { class: 'prompt', html: esc(it.s).replace(esc(it.boring), `<u style="text-decoration-color:#FF7A3D;text-decoration-thickness:4px">${esc(it.boring)}</u>`) });
      hold.append(h('div', { class: 'logbook' }, pr), h('div', { class: 'intro-line' }, 'Which vocab word can replace the underlined words?'));
      const ok = await askChoice(hold, { options: shuffle(it.o), answer: it.a });
      if (ok) { pr.innerHTML = esc(it.s).replace(esc(it.boring), `<b style="color:#C9501A">${esc(it.a)}</b>`); speak(it.s.replace(it.boring, it.a)); }
      if (i === items.length - 1) logDone('power');
      feedback(hold, ok); await wait(ok ? 1600 : 2200); return ok;
    } });
  }
  function write() {
    scr.clear(); scr.onBack = menu;
    const L = S.log.essay = S.log.essay || { topic: ESSAY_PROMPTS[0], plan: {}, text: '', checks: {} };
    const topics = h('div', { class: 'opts' }, ESSAY_PROMPTS.map(t => h('button', { class: 'opt' + (L.topic === t ? ' right' : ''), onclick: e => { L.topic = t; save(); $$('.opt', topics).forEach(x => x.classList.remove('right')); e.target.classList.add('right'); } }, t)));
    const rows = [['hook', 'Hook', 'question? sound? surprise?', '#FFD23F'], ['desc', 'I will describe', 'what is it?', '#FFD23F'], ['d1', 'First,', 'detail + a sense', '#22C3B5'], ['d2', 'Next,', 'detail + a different sense', '#22C3B5'], ['d3', 'Finally,', 'a special memory or fact', '#22C3B5'], ['end', 'In conclusion,', 'sum it up + how I feel', '#FF7A3D'], ['vocab', 'Vocab words', 'at least 2 from Lessons 1–7', '#7A5CFA']];
    const planner = h('div', { class: 'planner' });
    rows.forEach(([k, lab, sub, c]) => { const inp = h('input', { value: L.plan[k] || '', placeholder: sub }); inp.oninput = () => { L.plan[k] = inp.value; save(); }; planner.append(h('div', { class: 'pl', style: { '--c': c } }, lab, h('small', {}, sub)), h('div', {}, inp)); });
    const ta = h('textarea', { class: 'answer', style: { minHeight: '220px' }, placeholder: 'Write your essay here. Date and title first, then your introduction, body and conclusion.' }); ta.value = L.text || '';
    const count = h('span', { class: 'hint-line' });
    const upd = () => { L.text = ta.value; save(); const n = (ta.value.match(/\b\w+\b/g) || []).length; count.textContent = `${n} words`; };
    ta.oninput = upd;
    const checkItems = ['Date at the top', 'Title', 'Hook sentence', '3 details in the body', 'Senses used', 'First / Next / Finally', 'In conclusion…', '2+ vocab words', 'Capital letters', 'Full stops . ? !', 'Spelling checked', 'My own ideas'];
    const checks = h('div', { class: 'checks' }, checkItems.map(c => { const cb = h('input', { type: 'checkbox' }); cb.checked = !!L.checks[c]; cb.onchange = () => { L.checks[c] = cb.checked; save(); }; return h('label', {}, cb, c); }));
    const printLog = e => copyText(`Mission Log · ${L.topic}\n\n${L.text}`, e.currentTarget);
    const finish = () => {
      const n = (ta.value.match(/\b\w+\b/g) || []).length, ticked = Object.values(L.checks).filter(Boolean).length;
      if (n < 60) return bolt(`Your log has ${n} words. Try for 60 or more!`);
      if (ticked < checkItems.length) return bolt('Tick every box on the checklist first!');
      if (!st().write) { logDone('write'); addStars(15); confetti(); SFX.win(); flash('LOG SAVED!'); }
      bolt('Log done! Ask a grown-up to read it.', { mood: 'happy' });
    };
    scr.stage.append(h('div', { class: 'logbook', style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
      h('div', { style: { fontFamily: 'var(--display)', fontWeight: 600, fontSize: '24px' } }, '1. Pick a topic'), topics,
      h('div', { style: { fontFamily: 'var(--display)', fontWeight: 600, fontSize: '24px' } }, '2. Plan in short notes'), planner,
      h('div', { style: { fontFamily: 'var(--display)', fontWeight: 600, fontSize: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' } }, '3. Write it (20 minutes)', count), ta,
      h('div', { style: { fontFamily: 'var(--display)', fontWeight: 600, fontSize: '24px' } }, '4. Check it'), checks,
      h('div', { style: { display: 'flex', gap: '12px', flexWrap: 'wrap' } }, h('button', { class: 'btn orange', onclick: finish }, '🚀 Finish my log'), h('button', { class: 'btn teal', onclick: () => speak(ta.value || 'Your log is empty.') }, '🔊 Read it to me'), h('button', { class: 'btn panel', onclick: printLog }, '📋 Copy my log'))));
    upd();
    bolt('Plan first: hook, 3 details, conclusion. Then write!');
  }
  menu();
}

/* =========================================================
   9 · LAUNCH DAY — mock exam
   ========================================================= */
function openLaunch() {
  const scr = openScreen({ id: 'launch', title: 'Launch Day', icon: '🚀', bgClass: 'bg-launch' });
  const built = STATIONS.filter(s => partBuilt(s.id)).length;
  scr.stage.append(h('div', { class: 'plate result pop' },
    h('div', { style: { fontSize: '70px' } }, '🚀'),
    h('h2', {}, 'Launch Day'),
    h('div', { style: { fontSize: '19px', maxWidth: '560px' } }, `A 20-question practice test, in the same order as the real test. Each right answer adds fuel. Get 14 right to blast off!`),
    h('div', { style: { fontWeight: 700 } }, `Rocket parts built: ${built} / ${STATIONS.length}`),
    built < STATIONS.length ? h('div', { class: 'why' }, `Missing parts become junk: cardboard, tape and buckets! It can still fly, but it will be bumpy.`) : h('div', { class: 'why', style: { background: '#C9F5DF' } }, 'All parts built. Ready!'),
    S.best.launch ? h('div', { style: { fontWeight: 700, color: 'var(--orange-d)' } }, `Best launch: ${S.best.launch} / 20`) : null,
    h('button', { class: 'btn orange', onclick: () => start() }, 'Start the countdown')));
  bolt(built < 4 ? 'Tip: build more parts first. But you can try any time!' : 'Take your time on each question!');
  function makeQs() {
    const V = ['spellMC', 'spellMC', 'spellType', 'ending', 'meaning', 'picture', 'sentence'].map(k => QB[k]());
    const gpool = shuffle(['plural', 'proper', 'article', 'pronoun', Math.random() < .5 ? 'be' : 'shortAns', Math.random() < .5 ? 'haveGot' : 'countSort', Math.random() < .5 ? 'container' : 'there', 'fixMC']).slice(0, 6);
    const G = [...gpool.map(k => QB[k]()), QB.fixType()];
    const jm = QB.jMC(); let jt = QB.jType(); for (let g = 0; g < 5 && jt.key === jm.key; g++) jt = QB.jType();
    return [...V, ...G, jm, jt, QB.readMC(), QB.factOp(), QB.hook(), QB.writing()];
  }
  window.__LQ = makeQs;
  async function start() {
    const Q = makeQs(); window.__CURQ = Q; let right = 0; const missed = []; const need = Math.ceil(Q.length * .7);
    scr.clear();
    const cd = h('div', { class: 'countdown' }, 'T-20'), fuel = h('div', { class: 'fuel' }, h('i'));
    const hold = h('div', { class: 'plate lcard', style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' } });
    const ms = S.story.finale ? null : meteorShower(scr, need);
    scr.stage.append(cd, ms ? ms.bar : null, fuel, hold);
    for (let k = 0; k < Q.length; k++) {
      if (CUR !== scr) return;
      const q = Q[k]; hold.innerHTML = ''; cd.textContent = 'T-' + (Q.length - k);
      const ok = await askQ(hold, q, { num: k + 1, total: Q.length });
      if (ok) right++; else missed.push(q.label);
      if (ms) ms.hit(ok, right);
      fuel.firstChild.style.width = (right / Q.length * 100) + '%';
      scr.streak(ok); if (q.t && q.t !== 'type') await nextBtn(hold, 'Next ➜'); else await wait(ok ? 900 : (q.why ? 2600 : 2000));
    }
    S.best.launch = Math.max(S.best.launch || 0, right); save();
    if (right >= need) {
      S.launched++; save(); addStars(right * 2);
      closeScreen(true); $('#hud').classList.add('hidden'); $('#labels').classList.add('hidden');
      HUB.pause(false); hudShow(false); const info = await HUB.launch() || { missing: [], stations: [] };
      const full = !info.missing.length;
      if (full && !S.story.finale) { CUR_SNAP = null; await ending(); return; }
      if (!full && !S.story.finale) { await talk('glitch', 'Hee hee! A junk rocket! Come back with REAL parts!'); talkEnd(); }
      const ov = h('div', { class: 'titlecard' }, h('div', { class: 'mission' }, 'MISSION REPORT'), h('h1', { html: full ? 'LIFT<span>OFF!</span>' : 'LIFT-OFF…<br><span>SORT OF!</span>' }),
        h('p', {}, full ? `${right} / ${Q.length}! Every part was real. Perfect launch, ${cmdr()}!` : `${right} / ${Q.length}! It flew… with ${info.missing.join(', ')}. Bumpy ride!`),
        full ? null : h('p', { style: { fontSize: '17px', color: 'var(--yellow)' } }, 'Get the real parts at: ' + info.stations.join(' · ')),
        missed.length ? h('p', { style: { fontSize: '16px' } }, 'Review: ' + missed.slice(0, 6).join(' · ')) : null,
        h('button', { class: 'btn orange', onclick: () => { ov.remove(); HUB.reset(); hudShow(true); closeScreen(); } }, 'Back to base'));
      document.body.append(ov); confetti(160); SFX.win(); speak('Lift off! Mission success, Commander!');
    } else {
      scr.clear();
      scr.stage.append(h('div', { class: 'plate result pop' }, h('div', { style: { fontSize: '60px' } }, '🛑'), h('h2', {}, 'Launch on hold'), h('div', { style: { fontWeight: 700, fontSize: '22px' } }, `${right} / ${Q.length}. You need ${need}.`),
        h('div', {}, 'Practise these:'), h('div', { class: 'missed' }, missed.map(m => h('span', {}, m))),
        h('div', { style: { display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' } }, h('button', { class: 'btn orange', onclick: start }, 'Try again'), h('button', { class: 'btn panel', onclick: () => closeScreen() }, 'Back to base'))));
      bolt('So close! Practise the ones you missed, then try again.');
    }
  }
}

/* =========================================================
   STATION REGISTRY
   ========================================================= */
const STATIONS = [
  { id: 'control', name: 'Launch Control', sub: 'Vocab spelling', part: 'nose cone', color: 0xFF7A3D, open: openControl, progress: () => mastery([...VOCAB.map(spKey), ...FORMS.map(formKey)]) },
  { id: 'starmap', name: 'Star Map', sub: 'Word meanings', part: 'windows', color: 0x7A5CFA, open: openStarMap, progress: () => mastery([...VOCAB.map(v => meanKey(v.w)), ...Object.keys(PICS).map(picKey)]) },
  { id: 'cargo', name: 'Cargo Bay', sub: 'Plurals & countable', part: 'fuel tanks', color: 0xFFD23F, open: openCargo, progress: () => mastery([...PLURALS.map(p => 'pl:' + p[0]), ...COUNTABLE.map(w => 'cu:' + w), ...UNCOUNTABLE.map(w => 'cu:' + w), ...CONTAINERS.map(c => 'ct:' + c.thing), ...THERE.map((t, i) => 'th:' + i)]) },
  { id: 'docking', name: 'Docking Bay', sub: 'a, an, the', part: 'fins', color: 0x22C3B5, open: openDocking, progress: () => mastery(ARTICLES.map((a, i) => 'ar:' + i)) },
  { id: 'robot', name: 'Robot Repair', sub: 'Pronouns & have got', part: 'engine', color: 0xF0476A, open: openRobot, progress: () => mastery([...PRONOUNS.map((p, i) => 'pr:' + i), ...BE.map((b, i) => 'be:' + i), ...HAVEGOT.map((g, i) => 'hg:' + i), ...SHORTANS.map((x, i) => 'sa:' + i), ...FIXIT.map((x, i) => 'fx:' + i)]) },
  { id: 'comms', name: 'Comms Tower', sub: 'Journeys stories', part: 'antenna', color: 0x3DDC97, open: openComms, progress: () => mastery(JOURNEYS.flatMap(J => J.qs.map((q, k) => jqKey(J.L, k)))) },
  { id: 'signal', name: 'Signal Lab', sub: 'Reading', part: 'heat shield', color: 0x9FD8FF, open: openSignal, progress: () => mastery(PASSAGES.flatMap(p => p.qs.map((q, k) => rdKey(p.id, k)))) },
  { id: 'science', name: 'Life Support Lab', sub: 'Science: air, water, matter', part: 'oxygen pods', color: 0x7CFFCB, open: openScience, progress: () => mastery(sciKeys()) },
  { id: 'log', name: 'Mission Log', sub: 'Essay writing', part: 'mission flag', color: 0xFFB0C8, open: openLog, progress: () => Object.keys(S.log.stages || {}).length / 6 },
];
