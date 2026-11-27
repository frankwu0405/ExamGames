
/* =============== helpers =============== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sv == null) continue; if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(k));
  return el;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const norm = s => (s || '').toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
const gapHTML = (s, fill) => s.replace('___', `<span class="gap">${fill || '&nbsp;'}</span>`);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* =============== state & memory =============== */
const SAVE_KEY = 'rocketbase_g4_v1';
const hubRef = () => { try { return HUB; } catch (e) { return null; } };
const stationsRef = () => { try { return STATIONS; } catch (e) { return null; } };
const S = (() => {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) {}
  s = s || {};
  s.stars = s.stars || 0; s.gems = s.gems || 0; s.base = Object.assign({ lvl: 1, items: [], drill: {} }, s.base || {}); s.items = s.items || {}; s.done = s.done || {}; s.log = s.log || {}; s.best = s.best || {}; s.launched = s.launched || 0; s.seenParts = s.seenParts || {};
  s.settings = Object.assign({ music: true, sfx: s.sound !== false, read: false, rate: .9, voice: '' }, s.settings || {}); delete s.sound;
  s.story = Object.assign({ intro: 0, toured: 0, finale: 0, quests: 0 }, s.story || {});
  s.glitch = s.glitch || []; s.fixed = s.fixed || 0; s.seenHelp = s.seenHelp || {}; s.cardBest = s.cardBest || {}; s.crewHome = s.crewHome || {};
  s.ride = Object.assign({ done: {}, best: {}, kills: 0, paint: 'red', laser: 'cyan', ownP: ['red', 'blue'], ownL: ['cyan', 'green'], islands: {}, seenIntro: 0, flights: 0 }, s.ride || {});
  /* one currency: old spendable stars become crystals once; stars stay as a mastery score */
  s.home = Object.assign({ escaped: 0, starsMoved: 0, trips: 0 }, s.home || {}); if (!s.home.starsMoved) { s.gems = (s.gems || 0) + (s.stars || 0); s.home.starsMoved = s.stars || 0; if (!s.home.starsMoved) s.home.starsMoved = -1; }
  s.colony = s.colony || {};
  s.hangar = Object.assign({ own: [], paint: 'classic', flame: 'fire', decal: 'none' }, s.hangar || {});
  return s;
})();
function save() { S.savedAt = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} try { cloudTouch(); } catch (e) {} }
async function protectStorage() { try { if (navigator.storage && navigator.storage.persist) return (await navigator.storage.persisted()) || (await navigator.storage.persist()); } catch (e) {} return null; }
async function isProtected() { try { return navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : null; } catch (e) { return null; } }
/* Leitner-style memory: box 0..3. right → +1, wrong → 0 */
let REPLAYING = false, QGEN = null;
function mark(key, ok, label, wrong) {
  const it = S.items[key] || (S.items[key] = { box: 0, r: 0, w: 0 });
  if (ok) { it.box = Math.min(3, it.box + 1); it.r++; } else { it.box = 0; it.w++; }
  if (label) it.label = label;
  it.t = Date.now();
  if (!ok && !REPLAYING) logGlitch(key, label || it.label, wrong);
  if (ok && !REPLAYING && it.box >= 2) S.glitch = S.glitch.filter(g => g.key !== key);
  save(); try { refreshGlitch(); } catch (e) {}
}
/* Glitch Box: every miss is kept so he can redo that exact item */
function logGlitch(key, label, wrong) {
  if (!canReplay(key)) return;
  let e = S.glitch.find(g => g.key === key);
  if (!e) { e = { key, gen: QGEN, label: label || '', area: (CUR && CUR.id) || '', n: 0 }; S.glitch.unshift(e); }
  e.n++; e.t = Date.now(); if (QGEN) e.gen = QGEN; if (label) e.label = label; if (wrong != null) e.wrong = String(wrong).slice(0, 80);
  S.glitch = S.glitch.slice(0, 80);
}
const boxOf = k => (S.items[k] || { box: 0 }).box;
/* choose n items, favouring weak / unseen ones */
let FORCE = null;
function choose(list, n, keyFn) {
  if (FORCE) { const hit = list.find(x => keyFn(x) === FORCE); if (hit) return [hit]; }
  const scored = list.map(x => { const it = S.items[keyFn(x)]; const b = it ? it.box : -0.5; const w = it ? it.w : 0; return { x, s: b * 2 - Math.min(w, 3) + Math.random() * 2.2 }; });
  scored.sort((a, b) => a.s - b.s);
  return shuffle(scored.slice(0, Math.min(n, list.length)).map(o => o.x));
}
const mastery = keys => keys.length ? keys.reduce((t, k) => t + Math.min(2, boxOf(k)), 0) / (keys.length * 2) : 0;
function addStars(n) { S.stars += n; save(); updateHUD(); try { refreshHangarBadge(); } catch (e) {} }

/* =============== sound =============== */
let AC = null, MASTER = null, MUSICG = null, musicTimer = null;
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return AC; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
  MASTER = AC.createGain(); MASTER.gain.value = .9; MASTER.connect(AC.destination);
  MUSICG = AC.createGain(); MUSICG.gain.value = 0; MUSICG.connect(MASTER);
  if (S.settings.music) musicStart();
  return AC;
}
function tone(freq, dur = .12, type = 'sine', vol = .16, when = 0, dest) {
  if (!dest && !S.settings.sfx) return;
  try {
    if (!audioInit()) return;
    const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(dest || MASTER); o.start(t); o.stop(t + dur + .03);
  } catch (e) {}
}
/* background music: a slow, floaty space loop (pentatonic arpeggio + bass) */
const MUS_MEL = [69, 72, 76, 79, 76, 72, 74, 76, 69, 72, 74, 79, 81, 79, 76, 74, 67, 71, 74, 79, 74, 71, 72, 74, 69, 72, 76, 81, 79, 76, 74, 72];
const MUS_BASS = [45, 45, 41, 41, 43, 43, 40, 40];
function musicStart() {
  if (!AC || musicTimer) return;
  MUSICG.gain.cancelScheduledValues(AC.currentTime); MUSICG.gain.linearRampToValueAtTime(.42, AC.currentTime + 2);
  let step = 0, next = AC.currentTime + .1; const beat = .36;
  musicTimer = setInterval(() => {
    while (next < AC.currentTime + .5) {
      const m = MUS_MEL[step % MUS_MEL.length];
      if (step % 8 !== 7) tone(440 * Math.pow(2, (m - 69) / 12), beat * 2.2, 'sine', .045, next - AC.currentTime, MUSICG);
      if (step % 4 === 0) tone(440 * Math.pow(2, (MUS_BASS[(step / 4) % MUS_BASS.length] - 69) / 12), beat * 3.8, 'triangle', .06, next - AC.currentTime, MUSICG);
      next += beat; step++;
    }
  }, 150);
}
function musicStop() { if (!musicTimer) return; clearInterval(musicTimer); musicTimer = null; if (AC) MUSICG.gain.linearRampToValueAtTime(0, AC.currentTime + .4); }
const SFX = {
  ok() { tone(660, .1, 'triangle'); tone(990, .16, 'triangle', .16, .09); },
  no() { tone(220, .18, 'sawtooth', .08); tone(170, .22, 'sawtooth', .07, .12); },
  tap() { tone(520, .05, 'square', .05); },
  key() { tone(880 + Math.random() * 120, .03, 'square', .04); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .18, 'triangle', .14, i * .11)); },
  whoosh() { if (!S.settings.sfx) return; try { if (!audioInit()) return; const len = AC.sampleRate * 1.2, b = AC.createBuffer(1, len, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len); const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = .25; src.buffer = b; src.connect(f); f.connect(g); g.connect(MASTER); src.start(); } catch (e) {} },
  boom() { if (!S.settings.sfx) return; try { if (!audioInit()) return; const len = AC.sampleRate * 1.4, b = AC.createBuffer(1, len, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2); const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'lowpass'; f.frequency.value = 220; g.gain.value = .6; src.buffer = b; src.connect(f); f.connect(g); g.connect(MASTER); src.start(); } catch (e) {} },
  zap() { tone(1400, .25, 'sawtooth', .07); tone(380, .3, 'square', .05, .05); },
  laser() { if (!S.settings.sfx) return; try { if (!audioInit()) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = 'square'; o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(240, t + .22); g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + .3); } catch (e) {} },
  coin() { tone(1319, .08, 'square', .05); tone(1760, .22, 'square', .05, .07); },
  build() { [262, 330, 392, 523, 659].forEach((f, i) => tone(f, .25, 'square', .045, i * .09)); },
  fanfare() { [[523, 0], [659, .12], [784, .24], [1047, .36], [784, .6], [1047, .72]].forEach(([f, d]) => { tone(f, .35, 'square', .05, d); tone(f / 2, .35, 'triangle', .1, d); }); },
};

/* =============== speech =============== */
let VOICE = null;
const englishVoices = () => { try { return speechSynthesis.getVoices().filter(v => /^en(-|_)/i.test(v.lang)); } catch (e) { return []; } };
function pickVoice() {
  try {
    const vs = speechSynthesis.getVoices();
    if (S.settings.voice) { const v = vs.find(x => x.name === S.settings.voice); if (v) return VOICE = v; }
    VOICE = vs.find(v => /en-US/i.test(v.lang) && /Guy|Andrew|Brian|Christopher|Google US|Samantha|Aria|Jenny|Zira/i.test(v.name)) || vs.find(v => /en-US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  } catch (e) {}
}
function setVoice(name) { S.settings.voice = name; save(); VOICE = null; pickVoice(); }
try { speechSynthesis.onvoiceschanged = pickVoice; pickVoice(); } catch (e) {}
const cmdr = () => S.name ? 'Commander ' + S.name : 'Commander';
const withName = t => S.name ? String(t).replace(/\bCommander\b(?! [A-Z])/g, cmdr()) : t;
function speak(text, rate) {
  text = withName(text);
  try {
    speechSynthesis.cancel();
    if (!VOICE) pickVoice();
    const u = new SpeechSynthesisUtterance(String(text).replace(/_{2,}/g, 'blank').replace(/–/g, 'nothing'));
    if (VOICE) u.voice = VOICE; u.lang = (VOICE && VOICE.lang) || 'en-US'; u.rate = rate || S.settings.rate || .9; u.pitch = 1.05;
    setTimeout(() => speechSynthesis.speak(u), 40);
  } catch (e) {}
}
const hush = () => { try { speechSynthesis.cancel(); } catch (e) {} };
/* read-aloud setting: speaks only when it is on (tapping a speaker button always speaks) */
const readOut = text => { if (S.settings.read && text) speak(text); };
const SPEAKER_SVG = '<svg viewBox="0 0 40 40" width="100%" height="100%"><path d="M7 15h7l9-8v26l-9-8H7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M28 13c3 4 3 10 0 14M32 9c5 6 5 16 0 22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
const SPK_OFF = SPEAKER_SVG.replace('</svg>', '<path d="M4 4l32 32" stroke="#F0476A" stroke-width="4" stroke-linecap="round"/></svg>');
const plainText = html => { const d = document.createElement('div'); d.innerHTML = String(html).replace(/<br\s*\/?>/g, ' '); return d.textContent.replace(/\s+/g, ' ').trim(); };
const speakBtn = (text, big) => h('button', { class: 'speak' + (big ? ' big' : ''), title: 'Listen', 'aria-label': 'Hear it', onclick: e => { e.stopPropagation(); SFX.tap(); speak(typeof text === 'function' ? text() : text); }, html: SPEAKER_SVG });

/* =============== Bolt the robot =============== */
const BOLT_SVG = `<svg viewBox="0 0 112 120"><ellipse cx="56" cy="114" rx="30" ry="5" fill="#000" opacity=".2"/>
<g class="b-bob"><g class="b-ant"><line x1="56" y1="24" x2="56" y2="8" stroke="#141B3D" stroke-width="3"/><circle cx="56" cy="7" r="6" fill="#FF7A3D" stroke="#141B3D" stroke-width="3"/></g>
<rect x="22" y="22" width="68" height="54" rx="18" fill="#EEF1F8" stroke="#141B3D" stroke-width="3.5"/>
<rect x="30" y="31" width="52" height="34" rx="11" fill="#0A2A2E" stroke="#141B3D" stroke-width="2.5"/>
<g class="b-eyes"><ellipse cx="45" cy="47" rx="6" ry="7.5" fill="#7CFFCB"/><ellipse cx="67" cy="47" rx="6" ry="7.5" fill="#7CFFCB"/></g>
<path d="M48 58 Q56 63 64 58" stroke="#7CFFCB" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<circle cx="20" cy="49" r="6" fill="#22C3B5" stroke="#141B3D" stroke-width="3"/><circle cx="92" cy="49" r="6" fill="#22C3B5" stroke="#141B3D" stroke-width="3"/>
<rect x="34" y="76" width="44" height="30" rx="10" fill="#FF7A3D" stroke="#141B3D" stroke-width="3.5"/>
<circle cx="56" cy="90" r="6" fill="#FFD23F" stroke="#141B3D" stroke-width="2.5"/>
<path d="M34 84 Q22 88 20 98" stroke="#141B3D" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M78 84 Q90 80 94 70" stroke="#141B3D" stroke-width="5" fill="none" stroke-linecap="round"/>
<rect x="38" y="104" width="12" height="8" rx="3" fill="#4A5280" stroke="#141B3D" stroke-width="2.5"/><rect x="62" y="104" width="12" height="8" rx="3" fill="#4A5280" stroke="#141B3D" stroke-width="2.5"/></g></svg>`;
let bubbleTimer = null;
function bolt(text, opts = {}) {
  const b = $('#bubble'); if (!b) return;
  text = withName(text); b.textContent = text; b.dataset.say = text; b.classList.remove('hidden'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  b.prepend(h('span', { class: 'bubble-spk', html: SPEAKER_SVG }));
  b.append(h('button', { class: 'bubble-x', 'aria-label': 'Close', onclick: e => { e.stopPropagation(); clearTimeout(bubbleTimer); b.classList.add('hidden'); } }, '×'));
  b.onclick = () => { clearTimeout(bubbleTimer); speak(b.dataset.say); bubbleTimer = setTimeout(() => b.classList.add('hidden'), 6000); };
  clearTimeout(bubbleTimer);
  if (!opts.stay) bubbleTimer = setTimeout(() => b.classList.add('hidden'), opts.ms || Math.max(4200, text.length * 70));
  if (opts.speak || S.settings.read) speak(text);
  const bo = $('#bolt'); bo.classList.remove('happy', 'sad'); if (opts.mood) { void bo.offsetWidth; bo.classList.add(opts.mood); setTimeout(() => bo.classList.remove(opts.mood), 1200); }
}
const PRAISE = ['Great job, Commander!', 'Systems green!', 'Nailed it!', 'Perfect landing!', 'Rocket power!', 'Yes! Spot on!', 'Brilliant!', 'Mission accomplished!'];
const OOPS = ['Almost! Check it again.', 'Not quite, Commander.', 'Oops, let\'s fix that.', 'Close one! Look again.'];
const BOLT_TIPS = [
  'Tip: use vocab words in your OWN sentences!',
  'Tip: an hour, but a unicorn. Listen to the SOUND!',
  'Tip: no -s on bread, water, money, news.',
  'Tip: he HAS got. They HAVE got.',
  'Tip: some in yes-sentences. any in questions and no-sentences.',
  'Tip: answer Journeys in FULL sentences.',
  'Tip: essay = hook + 3 details + conclusion.',
  'Tip: yesterday → -ed. more than one → -s.',
];
function flash(text) { const f = $('#flash'); f.innerHTML = ''; f.append(h('div', { class: 'big' }, text)); setTimeout(() => f.innerHTML = '', 1300); }
function confetti(n = 80) {
  const cols = ['#FFD23F', '#FF7A3D', '#22C3B5', '#F0476A', '#7A5CFA', '#3DDC97'];
  for (let i = 0; i < n; i++) { const c = h('i', { class: 'confetti', style: { left: Math.random() * 100 + 'vw', background: pickOne(cols), animationDuration: 1.6 + Math.random() * 1.8 + 's', animationDelay: Math.random() * .5 + 's', borderRadius: Math.random() < .5 ? '50%' : '2px' } }); document.body.append(c); setTimeout(() => c.remove(), 4200); }
}

/* =============== screens =============== */
let CUR = null;
function openScreen({ id, title, icon, bgClass, light, dark }) {
  closeScreen(true);
  const scr = h('div', { class: 'screen' + (light ? ' light' : '') + (dark ? ' dark-stage' : '') });
  const bg = h('div', { class: 'bg ' + (bgClass || '') });
  const streakFill = h('div', { class: 'streak-fill' });
  const streak = h('div', { class: 'streak' }, 'Streak', h('div', { class: 'streak-track' }, streakFill));
  const back = h('button', { class: 'btn panel icon', title: 'Back to base', onclick: () => api.onBack ? api.onBack() : closeScreen() }, '⟵');
  const titleEl = h('div', { class: 'title' }, h('span', { class: 'ti' }, icon || ''), h('span', {}, title));
  const starChip = h('div', { class: 'chip' }, h('i', { class: 'star-ico' }), h('span', { id: 'starsS' }, S.stars));
  const help = h('button', { class: 'btn icon panel help-btn', 'aria-label': 'How to play', title: 'How to play', onclick: () => { SFX.tap(); replayHelp(); } }, '?');
  const top = h('div', { class: 'topbar' }, back, titleEl, help, miniRead(), streak, starChip);
  const stage = h('div', { class: 'stage' });
  scr.append(bg, top, stage);
  document.body.append(scr);
  $('#hud').classList.add('hidden'); $('#labels').classList.add('hidden'); clearTimeout(bubbleTimer); $('#bubble').classList.add('hidden');
  let st = 0;
  const api = {
    id, el: scr, stage, bg, onBack: null,
    clear() { stage.innerHTML = ''; stage.scrollTop = 0; },
    setTitle(t) { titleEl.lastChild.textContent = t; },
    streak(ok) { st = ok ? st + 1 : 0; streakFill.style.width = Math.min(100, (st % 5 || (st ? 5 : 0)) * 20) + '%'; streak.classList.toggle('hot', st >= 5); if (ok && st > 0 && st % 5 === 0) { SFX.fanfare(); confetti(40); bolt(`${st} in a row! Turbo boost! +3 ⭐`, { mood: 'happy' }); addStars(3); } },
  };
  clearHelp();
  if (['comms', 'launch', 'mission'].includes(id)) setTimeout(() => { if (CUR === api) maybeHelp(id, '*'); }, 450);
  if (!CUR_SNAP) CUR_SNAP = snapProgress();
  CUR = api; hubRef() && HUB.pause(true);
  return api;
}
let CUR_SNAP = null;
const snapProgress = () => { const st = stationsRef(); if (!st) return null; const o = {}; st.forEach(s => o[s.id] = s.progress()); o.__parts = st.filter(s => partBuilt(s.id)).map(s => s.id); return o; };
function closeScreen(silent) {
  if (CUR) { CUR.el.remove(); CUR = null; }
  hush(); curCard = null;
  $('#hud').classList.remove('hidden'); $('#labels').classList.remove('hidden');
  if (!silent) { hubRef() && HUB.pause(false); updateHUD(); hubRef() && HUB.refresh(); const snap = CUR_SNAP; CUR_SNAP = null; celebrateReturn(snap); }
}
/* mission menu */
let curCard = null;
/* one clear status for every game tile */
function tileStatus({ best = 0, meter, done }) {
  const pct = meter != null ? Math.round(meter * 100) : null;
  if (done === true || best >= 2 || (meter != null && meter >= .8)) return (best === 3 || (meter != null && meter >= .9)) ? { k: 'master', label: 'Mastered', icon: '🏆', pct } : { k: 'done', label: 'Done', icon: '✓', pct };
  if (best > 0 || (meter != null && meter > 0)) return { k: 'going', label: best ? 'Try again' : 'Keep going', icon: '▶', pct };
  return { k: 'new', label: 'Not started', icon: '●', pct };
}
function statusStrip(s) {
  return h('span', { class: 'tstat ' + s.k }, h('span', { class: 'tstat-ic' }, s.icon), h('span', { class: 'tstat-l' }, s.label),
    s.pct != null && s.k !== 'new' ? h('span', { class: 'tstat-m' }, h('i', { style: { width: Math.max(4, s.pct) + '%' } })) : null);
}
function missionMenu(scr, intro, cards) {
  scr.clear(); scr.onBack = null; curCard = null;
  readOut(intro);
  const tracked = cards.filter(c => !c.noTrack), stats = tracked.map(c => tileStatus({ best: S.cardBest[scr.id + '|' + c.name] || 0, meter: c.meter, done: c.done ?? (c.tag === '✓' ? true : undefined) }));
  const nDone = stats.filter(s => s.k === 'done' || s.k === 'master').length;
  scr.stage.append(h('div', { class: 'intro-line' }, speakBtn(intro), h('span', {}, intro)),
    tracked.length ? h('div', { class: 'tile-sum' }, h('b', {}, `${nDone} / ${tracked.length} done`), h('span', { class: 'tile-sum-bar' }, h('i', { style: { width: (nDone / tracked.length * 100) + '%' } }))) : null,
    h('div', { class: 'missions' }, cards.map(c => { const key = scr.id + '|' + c.name, best = S.cardBest[key] || 0;
    const st = c.noTrack ? null : tileStatus({ best, meter: c.meter, done: c.done ?? (c.tag === '✓' ? true : undefined) });
    const tag = c.tag === '✓' ? null : c.tag;
    return h('button', { class: 'mcard' + (st ? ' st-' + st.k : ''), style: c.color ? { '--c': c.color } : null, onclick: async () => { SFX.tap(); curCard = c.noTrack ? null : key; await maybeHelp(scr.id, c.name); c.go(); } },
      st && (st.k === 'done' || st.k === 'master') ? h('span', { class: 'tstamp ' + st.k }, st.icon) : null,
      tag ? h('span', { class: 'tag' }, tag) : null,
      h('div', { class: 'em' }, c.em || '🚀'), h('b', {}, c.name), h('small', {}, c.desc || ''),
      best ? h('span', { class: 'best' }, h('span', { class: 'best-l' }, 'Best '), '★'.repeat(best) + '☆'.repeat(3 - best)) : null,
      st ? statusStrip(st) : null); })));
}
/* round runner: ask(i, holder) → Promise<boolean> */
async function runRound(scr, { n, ask, again, back, label }) {
  scr.clear();
  const dots = h('div', { class: 'dots' }, Array.from({ length: n }, () => h('i')));
  const holder = h('div', { style: { display: 'contents' } });
  scr.stage.append(dots, holder);
  let right = 0; const missed = [];
  const token = {}; scr._token = token;
  for (let i = 0; i < n; i++) {
    if (scr._token !== token || CUR !== scr) return;
    $$('i', dots).forEach((d, j) => d.classList.toggle('now', j === i));
    holder.innerHTML = '';
    const r = await ask(i, holder);
    if (scr._token !== token || CUR !== scr) return;
    const ok = r === true || (r && r.ok);
    if (!ok && r && r.miss) missed.push(r.miss);
    dots.children[i].classList.remove('now'); dots.children[i].classList.add(ok ? 'ok' : 'oops');
    scr.streak(ok); if (ok) right++;
  }
  showResult(scr, { right, n, missed, again, back, label });
}
function showResult(scr, { right, n, missed, again, back, label }) {
  scr.clear();
  const pct = right / n, stars = pct >= .9 ? 3 : pct >= .7 ? 2 : pct >= .4 ? 1 : 0;
  const earn = right + stars * 2; addStars(earn);
  if (stars >= 2 && scr.id) { S.done[scr.id] = 1; save(); }
  if (curCard) { S.cardBest[curCard] = Math.max(S.cardBest[curCard] || 0, stars); save(); }
  if (stars >= 2) { SFX.win(); confetti(stars === 3 ? 120 : 60); }
  const msg = stars === 3 ? 'Mission perfect!' : stars === 2 ? 'Great flying!' : stars === 1 ? 'Good start!' : 'Let\'s train again!';
  const card = h('div', { class: 'plate result pop' },
    h('h2', {}, msg),
    h('div', { class: 'bigstars' }, [0, 1, 2].map(i => h('span', { class: i < stars ? '' : 'off' }, '⭐'))),
    h('div', { style: { fontWeight: 700, fontSize: '22px' } }, `${right} / ${n} correct`),
    h('div', { class: 'reward' }, '+', earn, h('i', { class: 'star-ico' }), 'stars for the rocket'),
    missed.length ? h('div', {}, h('div', { style: { fontWeight: 700, marginBottom: '6px' } }, 'Try these again:'), h('div', { class: 'missed' }, [...new Set(missed)].map(m => h('span', {}, m)))) : null,
    h('div', { style: { display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '6px' } },
      again ? h('button', { class: 'btn orange', onclick: again }, 'Play again') : null,
      back ? h('button', { class: 'btn teal', onclick: back }, 'More missions') : null,
      h('button', { class: 'btn panel', onclick: () => closeScreen() }, 'Back to base')));
  scr.stage.append(card);
  bolt(stars >= 2 ? pickOne(PRAISE) : 'Good try! Tricky ones will come back.', { mood: stars >= 2 ? 'happy' : null });
}
/* generic multiple-choice in a holder */
function askChoice(holder, { options, answer, onPick, cls = 'opt', wrap }) {
  return new Promise(res => {
    const box = wrap || h('div', { class: 'opts' });
    let done = false;
    options.forEach(o => {
      const b = h('button', { class: cls }, o);
      b.onclick = () => {
        if (done) return;
        const ok = o === answer; done = true;
        b.classList.add(ok ? 'right' : 'wrong');
        if (!ok) $$('button', box).forEach(x => { if (x.textContent === answer) x.classList.add('right'); else if (x !== b) x.classList.add('dim'); });
        ok ? SFX.ok() : SFX.no();
        onPick && onPick(ok, o);
        res(ok);
      };
      box.append(b);
    });
    if (!wrap) holder.append(box);
  });
}
function feedback(holder, ok, extra) {
  const f = h('div', { class: 'feedback ' + (ok ? 'ok' : 'no') }, ok ? pickOne(PRAISE) : pickOne(OOPS));
  holder.append(f);
  if (extra) holder.append(h('div', { class: 'why pop' }, extra));
  return f;
}
const nextBtn = (holder, label = 'Next ➜') => new Promise(res => { const b = h('button', { class: 'btn orange', onclick: () => { SFX.tap(); res(); } }, label); holder.append(b); setTimeout(() => b.focus(), 50); });

/* =============== practice list (print) =============== */
function copyText(text, btn) {
  const done = () => { if (btn) { const t = btn.textContent; btn.textContent = '✓ Copied'; setTimeout(() => btn.textContent = t, 1500); } };
  try { navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done)); } catch (e) { fallbackCopy(text, done); }
}
function fallbackCopy(text, done) { const ta = h('textarea', { style: { position: 'fixed', left: '-9999px' } }); ta.value = text; document.body.append(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} ta.remove(); }
function printList() {
  const weak = Object.entries(S.items).filter(([k, v]) => v.w > 0 && v.box < 2).sort((a, b) => b[1].w - a[1].w);
  const groups = { 'Vocabulary & spelling': [], 'Grammar': [], 'Journeys': [], 'Reading & writing': [] };
  weak.forEach(([k, v]) => {
    const g = /^(sp|mean|pic|form):/.test(k) ? 'Vocabulary & spelling' : /^(pl|cu|ct|th|ar|pr|be|hg|sa|fx|pn):/.test(k) ? 'Grammar' : /^jq:/.test(k) ? 'Journeys' : 'Reading & writing';
    groups[g].push(v.label || k.split(':').slice(1).join(':'));
  });
  const filled = Object.entries(groups).filter(([g, l]) => l.length);
  const text = filled.map(([g, l]) => g + '\n' + [...new Set(l)].map((x, i) => `${i + 1}. ${x}`).join('\n')).join('\n\n');
  const ov = h('div', { class: 'titlecard', style: { background: '#0E1330E6', zIndex: 45 } });
  const card = h('div', { class: 'plate', style: { width: 'min(760px,94vw)', maxHeight: '80vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' } },
    h('h2', { style: { fontFamily: 'var(--display)', margin: 0, fontSize: '30px' } }, '🛠️ Pre-flight practice list'),
    h('div', { class: 'hint-line', style: { textAlign: 'left' } }, 'Everything you missed and haven\'t fixed yet. Practise these before Wednesday!'),
    filled.length ? filled.map(([g, l]) => h('div', {}, h('div', { style: { fontFamily: 'var(--display)', fontWeight: 600, fontSize: '20px', borderBottom: '3px solid var(--ink)', marginBottom: '6px' } }, g),
      h('ol', { style: { margin: '0 0 6px', paddingLeft: '26px', fontSize: '17px', lineHeight: 1.5, userSelect: 'text', WebkitUserSelect: 'text' } }, [...new Set(l)].map(x => h('li', {}, x))))) : h('p', {}, 'Nothing to practise yet. Play some missions first!'),
    h('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap' } },
      filled.length ? h('button', { class: 'btn small teal', onclick: e => copyText(text, e.currentTarget) }, '📋 Copy list') : null,
      h('button', { class: 'btn small orange', onclick: () => ov.remove() }, 'Close')));
  ov.append(card); document.body.append(ov);
}

/* =============== countdown & HUD =============== */
function examCountdown() {
  const ms = EXAM_DATE - Date.now();
  if (ms <= 0) return 'Launch day!';
  const d = Math.floor(ms / 864e5), hr = Math.floor(ms % 864e5 / 36e5);
  return d > 0 ? `T-minus ${d} day${d > 1 ? 's' : ''} ${hr} h` : `T-minus ${hr} h ${Math.floor(ms % 36e5 / 6e4)} min`;
}
function updateHUD() {
  const s = $('#starsH'); if (s) s.textContent = S.stars; const gq = $('#gemsH'); if (gq) gq.textContent = S.gems || 0;
  const s2 = $('#starsS'); if (s2) s2.textContent = S.stars;
  const c = $('#countH'); if (c) c.textContent = examCountdown();
  const pips = $('#pipsH'); if (pips && stationsRef()) { pips.innerHTML = ''; STATIONS.forEach(st => pips.append(h('i', { class: partBuilt(st.id) ? 'on' : '', title: st.part }))); }
}
const partBuilt = id => { const st = STATIONS.find(s => s.id === id); return !!st && (!!S.done[id] || st.progress() >= .4); };
