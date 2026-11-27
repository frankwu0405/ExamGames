
/* =========================================================
   SETTINGS · GROWN-UPS · BACKUPS · GLITCH BOX · HOW TO PLAY
   (same layout and behaviour as Pebble Town)
   ========================================================= */

/* ---------- read-aloud & music toggles ---------- */
function refreshReadBtn() {
  $$('.read-btn').forEach(b => {
    b.classList.toggle('on', !!S.settings.read);
    const i = b.querySelector('.spk'); if (i) i.innerHTML = S.settings.read ? SPEAKER_SVG : SPK_OFF;
    const s = b.querySelector('span'); if (s) s.textContent = S.settings.read ? 'Read aloud: on' : 'Read aloud: off';
  });
  $$('.music-row span').forEach(s => s.textContent = S.settings.music ? 'Music: on' : 'Music: off');
}
function toggleRead() {
  S.settings.read = !S.settings.read; save(); refreshReadBtn(); SFX.tap();
  if (S.settings.read) speak('I will read things out loud.'); else hush();
}
function toggleMusic() {
  S.settings.music = !S.settings.music; save(); audioInit();
  S.settings.music ? musicStart() : musicStop(); refreshReadBtn(); SFX.tap();
}
function miniRead() {
  const b = h('button', { class: 'btn icon panel read-btn mini', 'aria-label': 'Read aloud on or off', title: 'Read aloud', onclick: toggleRead }, h('i', { class: 'spk' }));
  setTimeout(refreshReadBtn, 0);
  return b;
}

/* ---------- the ⚙️ tray on the base ---------- */
function buildTray() {
  const row = (icon, label, fn, cls = '') => h('button', { class: 'tray-row ' + cls, onclick: e => { e.stopPropagation(); fn(); } }, h('i', { class: 'spk', html: icon }), h('span', {}, label));
  const tray = h('div', { class: 'tray hidden' },
    row('', '', toggleRead, 'read-btn'),
    row('🎵', '', toggleMusic, 'music-row'),
    row('🧭', 'Show me around', async () => { closeTray(); if (CUR || STORY_BUSY) return; await baseTour(); }),
    row('👪', 'Grown-ups', () => { closeTray(); openGrownups(); }));
  const menuBtn = h('button', { class: 'btn icon panel menu-btn', 'aria-label': 'Settings', title: 'Settings', onclick: e => { e.stopPropagation(); SFX.tap(); tray.classList.toggle('hidden'); refreshReadBtn(); } }, '⚙️');
  const closeTray = () => tray.classList.add('hidden');
  addEventListener('pointerdown', e => { if (!tray.contains(e.target) && e.target !== menuBtn) closeTray(); });
  setTimeout(refreshReadBtn, 0);
  return h('div', { class: 'menu-wrap' }, menuBtn, tray);
}

/* ---------- grown-ups gate: press and hold ---------- */
function openGrownups(after) {
  SFX.tap();
  const fill = h('span', { class: 'fill' });
  let timer, t0;
  const open = () => { clearInterval(timer); gate.remove(); (after || openReadiness)(); };
  const stop = () => { clearInterval(timer); if (t0 && performance.now() - t0 >= 1500 && gate.isConnected) return open(); t0 = 0; fill.style.width = '0'; };
  const hold = h('button', { class: 'btn panel hold-btn',
    onpointerdown: () => { t0 = performance.now(); timer = setInterval(() => { const k = (performance.now() - t0) / 1500; fill.style.width = Math.min(100, k * 100) + '%'; if (k >= 1) open(); }, 30); },
    onpointerup: stop, onpointerleave: stop, onpointercancel: stop }, fill, h('span', { style: { position: 'relative' } }, 'Hold for grown-ups'));
  const gate = h('div', { class: 'overlay', onclick: e => { if (e.target === gate) gate.remove(); } },
    h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(460px,94vw)' } },
      h('h2', {}, 'Grown-ups only'), h('p', { style: { fontWeight: 700 } }, 'Press and hold the button.'), hold));
  document.body.append(gate);
}

/* ---------- extra sections for the grown-ups page ---------- */
function grownupExtras() {
  const sec = (t, ...k) => h('div', { class: 'gu-sec' }, h('h3', { class: 'rd-h' }, t), ...k);
  // Glitch Box table
  const G = S.glitch;
  const gTbl = G.length ? h('table', { class: 'report' }, h('tr', {}, h('th', {}, 'Where'), h('th', {}, 'Question'), h('th', {}, 'His answer'), h('th', {}, 'Times')),
    G.slice(0, 30).map(e => h('tr', {}, h('td', {}, AREA_NAME[e.area] || '—'), h('td', {}, e.label || e.key), h('td', {}, e.wrong || ''), h('td', {}, String(e.n)))))
    : h('p', {}, S.fixed ? `All glitches fixed (${S.fixed} so far).` : 'No mistakes saved yet.');
  // settings
  const rate = h('input', { type: 'range', min: '0.6', max: '1.1', step: '0.05', value: String(S.settings.rate), oninput: e => { S.settings.rate = +e.target.value; save(); } });
  const vsel = h('select', { class: 'gu-select', onchange: e => { setVoice(e.target.value); speak('Hello Commander! Let us build the rocket.'); } },
    h('option', { value: '' }, 'Automatic'), englishVoices().map(v => h('option', { value: v.name, selected: S.settings.voice === v.name ? '' : null }, `${v.name} (${v.lang})`)));
  const sfxBox = h('input', { type: 'checkbox', checked: S.settings.sfx ? '' : null, onchange: e => { S.settings.sfx = e.target.checked; save(); } });
  const reset = h('button', { class: 'btn small red', onclick: () => { if (confirm('Erase all progress and stars? This cannot be undone.')) { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} location.reload(); } } }, 'Erase progress');
  return [
    sec('☁ Cloud save', cloudBox()),
    sec('✉ Message Frank', messageBox()),
    sec('Backup link (extra safety)', backupBox()),
    sec(`Glitch Box: mistakes to redo (${G.length})${S.fixed ? ` · fixed so far: ${S.fixed}` : ''}`, h('p', { class: 'gu-note' }, 'He redoes these from the 👾 Glitch Box button on the base. A question leaves the list when he gets it right there, or once he has it right twice anywhere else.'), gTbl),
    sec('Story',
      h('div', { class: 'gu-row' },
        h('button', { class: 'btn small purple', onclick: () => { S.story.intro = 0; save(); location.reload(); } }, '▶ Replay the opening'),
        h('button', { class: 'btn small red', onclick: () => { closeScreen(); previewEnding(); } }, '⚡ Preview the ending'))),
    sec('Settings',
      h('p', {}, h('label', {}, 'Speaking speed ', rate)),
      h('p', {}, h('label', {}, 'Voice ', vsel)),
      h('p', {}, h('label', {}, sfxBox, ' Sound effects')),
      h('p', { class: 'gu-note' }, 'Progress is saved on this device and in the cloud (see Cloud save above).'),
      h('div', { class: 'gu-row' }, h('button', { class: 'btn small teal', onclick: printList }, '🛠️ Practice list'), reset)),
  ];
}
const AREA_NAME = { control: 'Launch Control', starmap: 'Star Map', cargo: 'Cargo Bay', docking: 'Docking Bay', robot: 'Robot Repair', comms: 'Comms Tower', signal: 'Signal Lab', log: 'Mission Log', science: 'Life Support Lab', launch: 'Launch Day', mission: "Today's Mission", crew: 'Crew radio', glitch: 'Glitch Box' };

/* ---------- printing (certificate, practice list) ---------- */
function printEl(el) {
  el.classList.add('print-me'); document.body.classList.add('printing');
  const done = () => { el.classList.remove('print-me'); document.body.classList.remove('printing'); removeEventListener('afterprint', done); };
  addEventListener('afterprint', done); setTimeout(() => { try { print(); } catch (e) {} setTimeout(done, 1500); }, 60);
}

/* =========================================================
   BACKUPS: link (compressed + short), file, restore
   ========================================================= */
const b64u = bytes => { let s = ''; bytes.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function pipeBytes(bytes, stream) { const r = new Blob([bytes]).stream().pipeThrough(stream); return new Uint8Array(await new Response(r).arrayBuffer()); }
function compactSave(lean) {
  const o = JSON.parse(JSON.stringify(S)); delete o.savedAt;
  o.items = Object.fromEntries(Object.entries(S.items).map(([k, r]) => [k, r.w > 0 && r.label && !lean ? [r.box, r.r, r.w, r.label] : [r.box, r.r, r.w]]));
  o.glitch = S.glitch.slice(0, lean ? 20 : 60).map(e => [e.key, e.gen || '', e.n, e.area || '', lean ? '' : (e.wrong || '')]);
  o.sentences = (S.sentences || []).slice(lean ? -8 : -20).map(x => [x.w, x.ok ? 1 : 0, lean ? '' : String(x.text).slice(0, 160)]);
  if (lean && o.log && o.log.essay) o.log.essay = Object.assign({}, o.log.essay, { text: String(o.log.essay.text || '').slice(0, 300) });
  delete o.cloudCode; delete o.cloudOff;
  o.v = 2;
  return o;
}
async function packSave(lean) {
  const raw = new TextEncoder().encode(JSON.stringify(compactSave(lean)));
  if (window.CompressionStream) { try { return 'z' + b64u(await pipeBytes(raw, new CompressionStream('deflate-raw'))); } catch (e) {} }
  return 'j' + b64u(raw);
}
async function unpackSave(t) {
  t = String(t).trim();
  let bytes = unb64u(t.slice(1));
  if (t[0] === 'z') bytes = await pipeBytes(bytes, new DecompressionStream('deflate-raw'));
  return expandSave(JSON.parse(new TextDecoder().decode(bytes)));
}
function expandSave(o) {
  if (!o || typeof o !== 'object' || !o.items) throw new Error('not a Rocket Base save');
  delete o.cloudCode; delete o.cloudOff;
  o.items = Object.fromEntries(Object.entries(o.items).map(([k, a]) => Array.isArray(a) ? [k, { box: a[0], r: a[1], w: a[2], label: a[3], t: 0 }] : [k, a]));
  if (Array.isArray(o.glitch)) o.glitch = o.glitch.map(e => Array.isArray(e) ? { key: e[0], gen: e[1] || null, n: e[2], area: e[3], wrong: e[4] || undefined, label: (o.items[e[0]] || {}).label || '' } : e);
  if (Array.isArray(o.sentences)) o.sentences = o.sentences.map(x => Array.isArray(x) ? { w: x[0], ok: !!x[1], text: x[2] || '(saved in a short backup)', t: 0 } : x);
  return o;
}
async function backupLink(lean) { return location.origin + location.pathname + '?r=' + await packSave(lean); }
function shortenLink(long) {
  return new Promise((res, rej) => {
    if (long.length > 4900) return rej(new Error('too long'));
    const cb = '__isgd' + Date.now(), sc = document.createElement('script');
    const done = () => { delete window[cb]; sc.remove(); clearTimeout(tm); };
    const tm = setTimeout(() => { done(); rej(new Error('timeout')); }, 9000);
    window[cb] = d => { done(); d && d.shorturl ? res(d.shorturl) : rej(new Error((d && d.errormessage) || 'failed')); };
    sc.onerror = () => { done(); rej(new Error('offline')); };
    sc.src = 'https://is.gd/create.php?format=json&callback=' + cb + '&url=' + encodeURIComponent(long);
    document.head.append(sc);
  });
}
function writeSave(o) {
  if (!o || !o.items) throw new Error('not a Rocket Base save');
  try { const cur = localStorage.getItem(SAVE_KEY); if (cur && !blankSave(JSON.parse(cur))) localStorage.setItem(PRE_KEY, cur); } catch (e) {} // keep a "before restore" copy
  localStorage.setItem(SAVE_KEY, JSON.stringify(o)); return o;
}
const exportSave = () => 'ROCKET1:' + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function importSave(text) {
  const t = String(text || '').trim(); if (!t) throw new Error('empty');
  const o = t.startsWith('ROCKET1:') ? JSON.parse(decodeURIComponent(escape(atob(t.slice(8).replace(/\s+/g, ''))))) : JSON.parse(t);
  return writeSave(expandSave(o));
}
/* on load: ?r=… asks to restore */
async function restoreFromLink() {
  const r = new URLSearchParams(location.search).get('r');
  if (!r) return false;
  const clean = () => history.replaceState(null, '', location.pathname);
  let o; try { o = await unpackSave(r); } catch (e) { clean(); return false; }
  const have = S.name || Object.keys(S.items).length;
  const ov = h('div', { class: 'overlay', style: { zIndex: 60 } }, h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px,94vw)' } },
    h('h2', {}, 'Restore progress?'),
    h('p', { style: { fontWeight: 700, fontSize: '20px' } }, `${o.name || 'Commander'} · ${o.stars || 0} stars · ${Object.keys(o.items || {}).length} things learned`),
    have ? h('p', {}, `This will replace the progress now on this device (${S.name || 'Commander'} · ${S.stars || 0} stars).`) : null,
    h('div', { class: 'gu-row', style: { justifyContent: 'center', marginTop: '12px' } },
      h('button', { class: 'btn mint', onclick: () => { writeSave(o); clean(); location.reload(); } }, 'Yes, restore'),
      h('button', { class: 'btn panel', onclick: () => { clean(); location.reload(); } }, 'No, keep this device'))));
  document.body.append(ov);
  return true;
}
function backupBox() {
  const when = S.savedAt ? new Date(S.savedAt).toLocaleString() : '—';
  const status = h('span', {}, 'checking…');
  isProtected().then(p => { status.textContent = p === true ? 'Yes ✓' : p === false ? 'Not yet. Tap "Protect".' : 'This browser cannot say'; });
  const msg = h('p', { class: 'gu-msg' });
  const btn = (cls, label, fn) => h('button', { class: 'btn small ' + cls, onclick: fn }, label);
  const linkOut = h('div', { class: 'backup-link' });
  const makeLink = async () => {
    linkOut.innerHTML = ''; msg.textContent = 'Making the link…';
    let long = await backupLink(false); if (long.length > 4900) long = await backupLink(true);
    let url = long, short = false;
    try { url = await shortenLink(long); short = true; } catch (e) {}
    msg.textContent = short ? 'Done! Keep this link. Opening it on any device brings his progress back.' : 'Done! (The short-link service did not answer, so this is the full link. It works the same.)';
    const box = h('input', { value: url, readonly: '', onclick: e => e.target.select(), class: 'gu-link' + (short ? ' short' : '') });
    const copy = async () => { try { await navigator.clipboard.writeText(url); msg.textContent = 'Link copied.'; } catch (e) { box.select(); msg.textContent = 'Select the link and copy it.'; } };
    const share = async () => { try { if (navigator.share) { await navigator.share({ title: `${S.name || 'Rocket Base'} backup`, text: `Rocket Base backup for ${S.name || 'him'} (${new Date().toLocaleDateString()})`, url }); return; } } catch (e) { if (e.name === 'AbortError') return; } copy(); };
    linkOut.append(box, h('div', { class: 'gu-row', style: { marginTop: '8px' } }, btn('mint', '📤 Share', share), btn('panel', '📋 Copy', copy)));
  };
  const restoreText = async text => {
    const t = String(text || '').trim(); if (!t) return;
    if (/^(https?:\/\/)?(is\.gd|v\.gd)\//i.test(t)) { location.href = t.startsWith('http') ? t : 'https://' + t; return; }
    if (/^[A-Za-z0-9_]{5,30}$/.test(t)) { location.href = 'https://is.gd/' + t; return; }
    try {
      const m = t.match(/[?&]r=([^&#\s]+)/);
      if (!m) { importSave(t); location.reload(); return; }
      const o = await unpackSave(m[1]);
      if (!confirm(`Replace the progress on this device with ${o.name || 'this backup'} (${o.stars || 0} stars)?`)) return;
      writeSave(o); location.reload();
    } catch (e) { msg.textContent = 'That is not a Rocket Base backup.'; }
  };
  const fileIn = h('input', { type: 'file', accept: '.txt,.json,text/plain,application/json', style: { display: 'none' }, onchange: e => { const f = e.target.files[0]; if (f) f.text().then(restoreText); } });
  const code = h('input', { class: 'gu-code', placeholder: 'Paste a backup link or short code' });
  const download = () => { const a = h('a', { href: URL.createObjectURL(new Blob([exportSave()], { type: 'text/plain' })), download: `rocket-base-${(S.name || 'save').toLowerCase()}-${new Date().toISOString().slice(0, 10)}.txt` }); document.body.append(a); a.click(); a.remove(); msg.textContent = 'Backup file saved.'; };
  return h('div', {},
    h('p', { class: 'gu-note' }, `Progress saves automatically in this browser (last saved: ${when}). It can be lost if site data is cleared, in a private window, or on iPad Safari if the game isn't opened for 7 days. Make a backup link now and then. It holds everything, and it also moves his progress between the copy on your computer and the website.`),
    h('div', { class: 'gu-row' }, btn('mint', '🔗 Make backup link', makeLink)),
    linkOut, msg,
    h('h4', { style: { margin: '14px 0 6px' } }, 'Restore'),
    h('div', { class: 'gu-row' }, code, btn('red', 'Restore', () => restoreText(code.value))),
    h('details', { class: 'gu-more' }, h('summary', {}, 'More: backup file, storage protection'),
      h('p', {}, h('b', {}, 'Protected from auto-clearing: '), status, ' ', btn('panel', '🛡 Protect', async () => { const p = await protectStorage(); status.textContent = p ? 'Yes ✓' : 'The browser said no. Keep backup links.'; })),
      h('div', { class: 'gu-row' }, btn('panel', '⬇ Save backup file', download), btn('panel', '⬆ Load backup file', () => fileIn.click()), fileIn)));
}

/* =========================================================
   GLITCH BOX — redo every mistake
   ========================================================= */
function refreshGlitch() {
  const n = S.glitch.length;
  $$('.glitch-count').forEach(e => e.textContent = String(n));
  $$('.glitch-btn').forEach(b => b.classList.toggle('has', n > 0));
}
function openGlitch() {
  if (CUR || STORY_BUSY) return;
  audioInit(); SFX.whoosh(); hush();
  const scr = openScreen({ id: 'glitch', title: 'Glitch Box', icon: '👾', bgClass: 'bg-glitch' });
  const menu = () => {
    S.glitch = S.glitch.filter(e => qForKey(e.key, e.gen)); save(); refreshGlitch();
    const list = S.glitch;
    if (!list.length) {
      scr.clear();
      scr.stage.append(h('div', { class: 'plate result pop' }, h('div', { style: { fontSize: '64px' } }, '🎉'), h('h2', {}, 'No glitches left!'),
        h('p', { style: { fontWeight: 700, fontSize: '20px' } }, S.fixed ? `You fixed ${S.fixed}! The Glitch is shaking!` : 'Missed questions go here. Come back and zap them!'),
        h('button', { class: 'btn orange', onclick: () => closeScreen() }, 'Back to base')));
      bolt(S.fixed ? 'All fixed! Great job, Commander!' : 'Nothing here yet!');
      return;
    }
    const groups = {};
    for (const e of list) { const q = qForKey(e.key, e.gen); const s = q ? q.sec : 'Other'; (groups[s] = groups[s] || []).push(e); }
    const cards = [{ name: 'Zap them all', desc: `${list.length} to fix`, em: '⚡', color: '#FFD0DA', noTrack: true, go: () => round(list) }];
    for (const s of [...SEC_ORDER, 'Science']) if (groups[s]) cards.push({ name: s, desc: `${groups[s].length} to fix`, em: SEC_ICON[s], noTrack: true, go: () => round(groups[s]) });
    missionMenu(scr, 'Get each one right to zap it!', cards);
    bolt('Fix your mistakes. The Glitch gets smaller!');
  };
  scr._menu = menu;
  function round(entries) {
    const L = entries.slice(0, 12);
    runRound(scr, { n: L.length, back: menu, again: () => S.glitch.length ? round(S.glitch) : menu(), ask: async (i, hold) => {
      const e = L[i], q = qForKey(e.key, e.gen);
      if (!q) return true;
      const card = h('div', { class: 'plate lcard', style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' } }); hold.append(card);
      if (e.wrong) card.append(h('div', { class: 'glitch-was' }, '👾 Last time you said: ', h('b', {}, e.wrong)));
      REPLAYING = true; let ok;
      try { ok = await askQ(card, q); } finally { REPLAYING = false; }
      if (ok) { S.glitch = S.glitch.filter(x => x.key !== e.key); S.fixed++; save(); SFX.laser(); flash('ZAPPED!'); }
      else { e.n++; save(); }
      refreshGlitch();
      if (q.t && q.t !== 'type') await nextBtn(card); else await wait(ok ? 900 : 2400);
      return ok;
    } });
  }
  menu();
}

/* =========================================================
   HOW TO PLAY — shown the first time, "?" brings it back
   ========================================================= */
const HELP = [
  ['control', /^Lesson|Mixed|Tricky/, 'Code typing', ['Read the sentence and the clue in ( ).', 'Type the missing word with the keys.', 'Wrong? Bolt gives a hint. Try again!']],
  ['control', /Forge/, 'Sentence Forge', ['Read what the word means.', 'Write your OWN sentence with the word.', 'Capital at the start. Full stop at the end. 6+ words.']],
  ['control', /ending/, 'Watch the ending', ['Read the sentence.', 'Type the word with the right ending: -ed, -ly, -s, -ies…']],
  ['starmap', /Lesson|galaxy/, 'Connect the stars', ['Tap a word star.', 'Then tap the star with its meaning.', 'Link them all!']],
  ['starmap', /Telescope/, 'Telescope', ['Look at the photo.', 'Tap the word that matches it.']],
  ['cargo', /Plural/, 'Plural Packer', ['Read the word on the crate.', 'Stamp it with the plural: one box → two boxes.']],
  ['cargo', /Name/, 'Name Tags', ['Is it a special name (proper noun)?', 'Or an everyday word (common noun)?']],
  ['cargo', /Airlock/, 'Airlock Sort', ['Can you count it one by one?', 'Countable or uncountable? Send it to the right airlock.']],
  ['cargo', /Packing/, 'Packing Station', ['Read the food or thing.', 'Pick the right container: a loaf of bread, a bar of soap…']],
  ['cargo', /Scanner/, 'Cargo Scanner', ['Read the sentence.', 'There is or there are? Some or any?']],
  ['docking', /./, 'Docking Bay', ['Read the sentence.', 'Pick a, an, the, or nothing (–).', 'an goes before a vowel SOUND: an hour, a unicorn.']],
  ['robot', /Pronoun/, 'Pronoun Power', ['Read the words in bold.', 'Pick the pronoun that can replace them.']],
  ['robot', /Voice/, 'Voice Box', ['Read the sentence.', 'Pick am, is or are.']],
  ['robot', /Gears|Chip/, 'Have got', ['he / she / it → has got', 'I / you / we / they → have got']],
  ['robot', /Broken/, 'Broken Robots', ['Each sentence has ONE mistake.', 'Tap the wrong word.', 'Pick the right word to fix it.']],
  ['comms', /./, 'Comms Tower', ['Tap a story planet.', 'Build the answer from the pieces, in order.', 'Watch out for trick pieces that do not belong!', 'Later, you write the answer yourself.']],
  ['signal', /./, 'Signal Lab', ['Read the whole story first.', 'Then answer the questions.', 'Answers come in story order.']],
  ['log', /Build/, 'Build the log', ['Tap a piece of the essay.', 'Tap where it goes on the rocket.']],
  ['log', /Hook/, 'Hook hunter', ['Read the topic.', 'Pick the sentence that grabs the reader.']],
  ['log', /Transition/, 'Transition thrusters', ['Fill each blank with First, Next, Finally or In conclusion.']],
  ['log', /Sense/, 'Sense scanner', ['Read the detail.', 'Which sense is it: see, hear, smell, taste or feel?']],
  ['log', /Power/, 'Power words', ['Read the underlined words.', 'Pick the vocab word that can replace them.']],
  ['log', /Write/, 'Write your log', ['Pick a topic.', 'Plan: hook, 3 details, conclusion.', 'Write it. Then check the list.']],
  ['science', /Sky Layers/, 'Sky Layers', ['Tap the layer closest to Earth first.', 'Then the next one up, and the next.', 'Memory trick: The Strong Man Throws Eggs!']],
  ['science', /Up There/, "Who's Up There?", ['Look at the picture.', 'Tap the layer where it belongs.']],
  ['science', /State/, 'State Shifter', ['Read what happens.', 'Heat it or cool it?', 'Then name the change.']],
  ['science', /Matter/, 'Matter Tester', ['Read the question.', 'Guess Yes or No.', 'Then watch the test!']],
  ['science', /Air/, 'Air Mixer', ['Put every gas in air into the jar.', 'Match each job to its gas.', 'Watch the balloon!']],
  ['science', /Find/, 'Find the Water', ['Look at the "?" on the picture.', 'Tap its name.']],
  ['science', /Inspector/, 'Water Inspector', ['Look at the water and smell it.', 'Is it safe to drink?']],
  ['science', /Pressure/, 'Pressure Lab', ['Deeper water pushes harder.', 'Air pressure or liquid pressure?']],
  ['science', /Memory/, 'Memory Match', ['Flip two cards.', 'Find a word and its meaning.', 'Remember where the cards are!']],
  ['science', /Blaster/, 'Term Blaster', ['Read the sentence.', 'Type the missing word.', 'Spell it right to blast it!']],
  ['launch', /./, 'Launch Day', ['20 questions, like the real test.', 'Right answers zap meteors.', 'Get 14 right to blast off!']],
  ['mission', /./, "Today's Mission", ['The hardest parts come first.', 'Do them all in one go.']],
  ['glitch', /./, 'Glitch Box', ['These are questions you missed.', 'Get one right to zap it!']],
];
let lastHelp = null;
const helpFor = (area, name) => { const m = HELP.find(([a, re]) => a === area && re.test(name || '')); return m ? { key: area + ':' + m[2], title: m[2], steps: m[3] } : null; };
const clearHelp = () => { lastHelp = null; };
function showHelp(hp) {
  return new Promise(res => {
    if (!hp) return res();
    lastHelp = hp;
    const ov = h('div', { class: 'overlay' }, h('div', { class: 'panel howto' },
      h('div', { class: 'howto-top' }, 'How to play'), h('h2', {}, hp.title),
      h('ol', {}, hp.steps.map(s => h('li', {}, s))),
      h('button', { class: 'btn orange', onclick: () => { ov.remove(); res(); } }, "Let's go!")));
    document.body.append(ov); SFX.tap(); readOut(hp.title + '. ' + hp.steps.join(' '));
  });
}
async function maybeHelp(area, name) {
  const hp = helpFor(area, name); if (!hp) return;
  lastHelp = hp;
  if (S.seenHelp[hp.key]) return;
  S.seenHelp[hp.key] = 1; save();
  await showHelp(hp);
}
function replayHelp() {
  if (lastHelp) return showHelp(lastHelp);
  const m = CUR && HELP.find(x => x[0] === CUR.id);
  if (m) return showHelp({ key: CUR.id + ':' + m[2], title: m[2], steps: m[3] });
  bolt('Pick a game first. Then tap ?');
}
