// Shell: title screen, town HUD, opening places, rounds, results, rebuild celebrations.
import { setShelf, shelfOn, runClear, clearQ, replayOops, oopsFixed, liveOops, dueCards, dueCount, reviewed, protectStorage, unpackSave, writeSave, S, save, load, h, $, wait, sfx, say, hush, pip, pipMount, pipVisible, audioInit, musicStart, musicStop, giveCoins, confetti, burst, renderCoins, streakHit, streakReset, PIP_SVG, speakBtn, SPEAKER_SVG } from './core.js';
import { caveView, flyIntoCave, setCameraAt } from './town3d.js';
import { cloudsIn, cloudsCovered, cloudsOut } from './clouds.js';
import { T, initTown, labelsVisible, setProgress, setWords, setDecor, focus, overview, pauseTown, setIdleSpin, setLabelHTML, lighthouseOn, trainRunning, setSky, PLACE_NAMES, TOWN_WORDS, DECOR_LIST, decorThumb, decorFull, focusSpot, visit, viewing, setWorldOpen, WB_N, ISLES, isleFly, isleShown, bridgeFog } from './town3d.js';
import { SPELLING, SENTENCES, GRAMMAR } from './data.js';
import * as F from './folk.js';
import * as ST from './story.js';
import * as WALK from './walk.js';
import * as HOME from './home.js';
import * as WBR from './wordbridge.js';
import * as WI from './wordisle.js';
import * as RAIL from './rail.js';
import * as GS from './gramisle.js';
import * as NI from './natureisle.js';
import * as NU from './numberisle.js';
import { natureQ, numberQ } from './finalmix.js';
import * as LR from './lamproom.js';
import * as FE from './festival.js';
import * as EX from './examhall.js';
import * as LM from './landmarks.js';
import * as RW from './railway.js';
import * as DR from './drills.js';
import * as SDY from './study.js';
import { LESSONS, letterHTML, letterText } from './lessons.js';
import * as G from './guide.js';

const AREAS = {};
export function registerArea(a) { AREAS[a.id] = a; }

// ---------------------------------------------------------------- progress per place (0..1)
const cnt = (pref, test = r => r.box >= 1) => Object.entries(S.items).filter(([k, r]) => k.startsWith(pref) && test(r)).length;
// Finals practice at a mainland station (not on its Midterm shelf) finishes that station's building if it isn't done yet:
// every right answer adds FIN_STEP to the station's bar, on top of her midterm progress, which is never lowered.
export const FIN_STEP = 0.025;
// (not the Train Station: it has no Midterm shelf and every right answer there already builds it)
const FIN_AREAS = () => ST.BUILD_AREAS.filter(a => a !== 'train');
const finCredit = area => FIN_AREAS().includes(area) ? (S.bricks['fin_' + area] || 0) * FIN_STEP : 0;
export function progressOf(area) { return area === 'storm' ? midtermProgress(area) : Math.min(1, midtermProgress(area) + finCredit(area)); }
// what her midterm work alone earned (the trophy shows these stars)
export function midtermProgress(area) {
  switch (area) {
    case 'signs': return SPELLING.reduce((a, s) => a + Math.min(3, (S.items['sp:' + s.w] || { box: 0 }).box), 0) / (SPELLING.length * 3);
    case 'train': return Math.min(1, (S.bricks.train || 0) / 45);
    case 'bridge': return SENTENCES.reduce((a, s) => a + ['sb:', 'sf:', 'sm:'].filter(p => (S.items[p + s.id] || { box: 0 }).box >= 1).length, 0) / (SENTENCES.length * 2);
    case 'library': return Math.min(1, (cnt('lib:') + cnt('use:')) / 34);
    case 'science': return Math.min(1, (S.bricks.science || 0) / 36);
    case 'workshop': { let t = 0; for (const L of Object.keys(GRAMMAR)) t += Math.min(6, cnt('g' + L + ':')); return Math.min(1, (t + Math.min(12, cnt('fix:'))) / 54); }
    case 'detective': return Math.min(1, (S.bricks.detective || 0) / 30);
    case 'market': return ['num', 'add', 'story', 'len', 'mass', 'miss'].reduce((a, k) => a + Math.min(8, S.bricks['m_' + k] || 0), 0) / 48;
    case 'storm': return S.story.finale ? 1 : ST.readyCount() / ST.BUILD_AREAS.length * 0.75;
  }
  return 0;
}
export function machineProgress(L) { return Math.min(6, cnt('g' + L + ':')) / 6; }
function masteredTownWords() { return TOWN_WORDS.filter(w => (S.items['sp:' + w] || { box: 0 }).box >= 2); }
const starsOf = p => p >= 1 ? '★★★' : p >= 0.67 ? '★★☆' : p >= ST.READY ? '★☆☆' : '☆☆☆';
function labelHTML(area) {
  if (area === 'storm') {
    const r = ST.readyCount(), n = ST.BUILD_AREAS.length;
    const sub = S.story.finale ? '<span class="stars">Festival ★</span>' : r >= n ? '<span class="stars go">⚡ Ready!</span>' : `<span class="stars">🔒 ${r}/${n} ★</span>`;
    return `<span>${PLACE_NAMES[area]}</span>${sub}`;
  }
  if (RAIL.met() && area === 'train') return `<span>${PLACE_NAMES[area]} 🚂</span>${RAIL.isOpen() ? '<span class="stars go">Ride the train!</span>' : ''}`;
  if (RAIL.met() && !RAIL.isOpen() && RAIL.openShops().includes(area)) { const j = RAIL.jobLine(area); return `<span>${PLACE_NAMES[area]}</span>${j ? `<span class="stars go">${j}</span>` : ''}`; }
  const p = progressOf(area), toStar = Math.min(1, p / ST.READY);
  // finished: a trophy instead of a progress bar
  if (p >= 1 && area !== 'storm') return `<span>${PLACE_NAMES[area]}</span><span class="stars trophy">🏆 ★★★</span>`;
  const pc = Math.round((p < ST.READY ? toStar : p) * 100);
  return `<span>${PLACE_NAMES[area]}</span><span class="bar${p < ST.READY ? ' first' : ''}"><i style="--p:${pc}%"></i></span><span class="stars">${starsOf(p)}</span>`;
}
// FOCUS (Frank, Dec 29): the main island is now only for building the railway to the new islands. Her older places are
// shown finished and left quiet (no sign, no tap); nothing in her save changes, so this can be turned off again (FOCUS = false).
const FOCUS = true;
const OLD_PLACES = ['bridge', 'market', 'workshop', 'science'];
const RAIL_SHOPS = ['signs', 'library', 'detective'];
export const offFocus = a => FOCUS && (OLD_PLACES.includes(a) || (RAIL_SHOPS.includes(a) && !(RAIL.met() && !RAIL.isOpen())));
const shownProgress = a => offFocus(a) ? 1 : progressOf(a);
T.offFocus = offFocus;
function refreshLabels() {
  for (const a of Object.keys(PLACE_NAMES)) { setLabelHTML(a, labelHTML(a)); const P = T.places[a]; if (P && P.label) { P.label.classList.toggle('shop-locked', RAIL.shopLocked(a)); P.label.classList.toggle('focus-off', offFocus(a)); } }
  document.body.classList.toggle('focus-town', FOCUS);
  document.querySelectorAll('.place-label').forEach(el => { const a = Object.keys(PLACE_NAMES).find(k => el.textContent.startsWith(PLACE_NAMES[k])); if (a) { el.classList.toggle('done', progressOf(a) >= 1); el.classList.toggle('ready', a !== 'storm' && progressOf(a) >= ST.READY); } });
}
function cloudForProgress() { if (S.story.finale) F.cloudGone(); else F.cloudSize(1.35 - 0.55 * ST.readyCount() / ST.BUILD_AREAS.length); }
function syncTown(animate = false) {
  for (const a of Object.keys(PLACE_NAMES)) setProgress(a, shownProgress(a), animate);
  setWords(masteredTownWords(), false); setDecor(S.decor); refreshLabels();
  lighthouseOn(ST.finaleUnlocked() || !!S.story.finale || LR.lampLit()); trainRunning(progressOf('train') > 0); cloudForProgress(); LR.boothShown(RAIL.isOpen());
}
const decorCounts = () => S.decor.reduce((m, k) => (m[k] = (m[k] || 0) + 1, m), {});
const syncPeople = (animate = false) => F.syncFolk(S.story.finale ? () => 1 : progressOf, { animate, bridge: progressOf('bridge') });

// ---------------------------------------------------------------- boot
let townEl, hudEl, screenEl, titleEl, current = null, before = null, busy = false;
export const isBusy = () => busy || !!current;
export async function boot() {
  load(); protectStorage(); if (await restoreFromLink()) return; document.body.innerHTML = '';
  const fromCave = new URLSearchParams(location.search).get('from') === 'cave'; const curtain = fromCave ? cloudsCovered() : null;
  try { await Promise.race([Promise.all([document.fonts.load('40px Chewy'), document.fonts.load('bold 20px Andika')]), wait(1500)]); } catch (e) { }
  WBR.addIsleBridge('nature', 'Nature Isle', 'natb', NI.PLACES, natureQ); WBR.addIsleBridge('number', 'Number Isle', 'numb', NU.PLACES, numberQ);   // Dec 29: their bridges are practice too
  townEl = h('div', { id: 'town' }); document.body.append(townEl);
  initTown(townEl, { onPick: id => WALK.isOn() ? WALK.toPlace(id) : openArea(id), onWordTap: tapWord, onPerson: id => { if (!busy && !current) ST.tapPerson(id); }, onCave: goCave }); WBR.syncBridge(); setWorldOpen(WBR.bridgeDone('word')); ['grammar', 'nature', 'number'].forEach(k => isleShown(k, WBR.bridgeDone('word') || LM.PREVIEW != null)); if (LM.PREVIEW != null) bridgeFog('word'); /* the outer islands appear once Word Island is reached */ WI.syncWordIsle(WBR.bridgeDone('word')); RAIL.sync(); GS.sync(); NI.sync(); NU.sync(); try { RW.refresh(); } catch (e) { console.warn('railway', e); } FE.setHooks({ hud: v => { hudEl.classList.toggle('hidden', !v); pipVisible(v); }, sync: () => syncTown(false) }); FE.sync(); LR.buildBooth(() => { if (!busy && !current && RAIL.isOpen()) openTicket(); }); try { EX.buildHall(() => { if (!busy && !current) openExam(); }); } catch (e) { console.warn('exam hall', e); } try { LM.setOpen(k => { if (!busy && !current) openDrills(k); }); LM.build(); } catch (e) { console.warn('landmarks', e); } RAIL.setUnfinished(a => FIN_AREAS().includes(a) && progressOf(a) < 1); LR.boothShown(RAIL.isOpen());
  try { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = 'cave.html'; document.head.append(l); } catch (e) { }
  T.onPersonProxy = id => { if (!busy && !current) ST.tapPerson(id); };
  F.initFolk({}); ST.setPipFace(PIP_SVG.replace('class="pip-svg"', ''));
  WALK.initWalk({ busy: () => busy || !!current, roomRebuild: HOME.rebuildAvatar, roomLook: HOME.roomLook, onPick: openArea, onPerson: id => { if (!busy && !current) ST.tapPerson(id); } });
  if (S.intro) WALK.spawn();
  ST.initStory({ chip: missionChip, chapterPanel, progressOf, hud: v => { hudEl.classList.toggle('hidden', !v); pipVisible(v); }, sync: () => { syncTown(false); syncPeople(false); },
    festivalTown: () => { Object.keys(PLACE_NAMES).forEach(a => setProgress(a, 1, true)); setWords(TOWN_WORDS, true); F.syncFolk(() => 1, { bridge: 1 }); } });
  syncTown(false); syncPeople(false);
  F.setNews(WI.townNews); hudEl = buildHud(); document.body.append(hudEl); hudEl.classList.add('hidden');
  screenEl = h('div', { class: 'screen hidden' }); document.body.append(screenEl);
  pipMount(); pipVisible(false);
  // coming back from The Cave: start at the cave mouth in the dark, then pull back out to the town
  // coming back from The Cave: start behind the clouds looking at the sky island, then the clouds part and the camera pulls back
  if (fromCave) { history.replaceState(null, '', location.pathname); const v = caveView(); setCameraAt(v.pos, v.target); }
  showTitle();
  if (fromCave) { if (S.name) { const b = titleEl && titleEl.querySelector('.btn'); if (b) setTimeout(() => b.click(), 30); } setTimeout(() => cloudsOut(curtain), 600); }
}
// Into The Cave: the camera walks into the dark mouth, everything goes black around the blue glow, then the story page opens.
async function goCave() {
  if (busy || current) return; busy = true; sfx('whoosh'); hush(); setIdleSpin(false); labelsVisible(false); hudEl.classList.add('hidden'); pipVisible(false);
  save(); const fly = flyIntoCave(1900); await wait(650); await cloudsIn(); await fly;
  location.href = 'cave.html?from=town';
}
// Opening a backup link (…/Qin/?r=…) puts that progress on this device, after asking.
async function restoreFromLink() {
  const r = new URLSearchParams(location.search).get('r'); if (!r) return false;
  const clean = () => history.replaceState(null, '', location.pathname);
  let o; try { o = await unpackSave(r); } catch (e) { clean(); return false; }
  const have = S.name || Object.keys(S.items).length;
  return new Promise(res => {
    document.body.innerHTML = '';
    const ov = h('div', { class: 'overlay' }, h('div', { class: 'panel', style: { textAlign: 'center', width: 'min(520px,94vw)' } },
      h('h2', {}, 'Restore progress?'),
      h('p', { style: { fontWeight: 700, fontSize: '20px' } }, `${o.name || 'Player'} · ${o.coins || 0} coins · ${Object.keys(o.items || {}).length} things learned`),
      have ? h('p', {}, `This will replace the progress now on this device (${S.name || 'Player'} · ${S.coins || 0} coins).`) : null,
      h('div', { style: { display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '12px' } },
        h('button', { class: 'btn green', onclick: () => { writeSave(o); clean(); location.reload(); } }, 'Yes, restore'),
        h('button', { class: 'btn paper', onclick: () => { clean(); location.reload(); } }, 'No, keep this device'))));
    document.body.append(ov); res(true);
  });
}
function tapWord(w) { const s = SPELLING.find(x => x.w === w); sfx('pop'); pip(`${s.pic} ${w}: ${s.ctx}`, { speech: `${w}. ${s.ctx}` }); }

function showTitle() {
  setIdleSpin(true); overview(10); labelsVisible(false); F.folkLabels(false);
  const input = h('input', { class: 'name-input', placeholder: 'Your name', maxlength: 14, value: S.name || '', 'aria-label': 'Your name' });
  const quiet = h('input', { type: 'checkbox', checked: !S.settings.music ? '' : null });
  const go = async () => {
    const n = input.value.trim(); if (!n) { input.focus(); sfx('bad'); input.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 300 }); return; }
    S.settings.music = !quiet.checked; S.settings.read = false; if (quiet.checked) S.settings.sfx = true; save();
    audioInit(); if (!S.settings.music) musicStop();
    { const { switchPlayer } = await import('./cloud.js'); if (await switchPlayer(n)) return; }
    S.name = n.charAt(0).toUpperCase() + n.slice(1); save();
    { const { cloudStart } = await import('./cloud.js'); if (await cloudStart((o, t) => confirm(`Found ${o.name || S.name}'s saved game (${o.coins || 0} coins, saved ${new Date(t).toLocaleDateString()}). Bring it back?\n\nOK = bring it back · Cancel = keep this game`))) return; }
    sfx('great'); titleEl.remove(); $('.hud-name').textContent = S.name; refreshReadBtn();
    setIdleSpin(false);
    if (!S.intro) { S.intro = true; save(); busy = true; try { await ST.opening(); if (!S.toured) await G.townTour({ placeLabel }); } finally { busy = false; } ST.topUpQuests(); }
    else { hudEl.classList.remove('hidden'); pipVisible(true); labelsVisible(true); F.folkLabels(true); ST.refreshMission(); ST.topUpQuests(); await overview(900); if (S.toured && !S.story.wordIsle3) { busy = true; try { await ST.wordIsleIntro(); } finally { busy = false; } } if (S.toured && WBR.bridgeDone('word') && !S.story.gramIntro) { busy = true; try { await WI.grammarIntro(HOOKS); } finally { busy = false; } } if (RAIL.canMeet()) { busy = true; try { await RAIL.meeting(HOOKS); } finally { busy = false; ST.refreshMission(); refreshLabels(); } } { busy = true; try { if (await RAIL.showPending(HOOKS)) { ST.refreshMission(); refreshLabels(); } if (await GS.showPending(HOOKS)) { ST.refreshMission(); refreshLabels(); } if (await RAIL.closeLoop(HOOKS)) { ST.refreshMission(); refreshLabels(); } } finally { busy = false; } } if (!S.toured) { busy = true; try { await G.townTour({ placeLabel }); } finally { busy = false; } } else pip(`Welcome back, ${S.name}! ${nextGoal()}`, { hold: 6000 }); }
    if (S.toured && EX.introDue()) { busy = true; try { await EX.intro(ST.talk, ST.talkEnd, T.fly); await overview(1000); } catch (e) { console.warn('exam intro', e); } finally { busy = false; } }
    F.folkLabels(true); WALK.spawn();
    { const dq = new URLSearchParams(location.search).get('drills'); if (dq && DR.DRILLS[dq]) openDrills(dq); }   // test links: open an island's town hall straight away
  };
  input.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  titleEl = h('div', { id: 'title' },
    h('div', { class: 'logo' }, 'Pebble', h('span', {}, 'Town')),
    h('div', { class: 'title-card' }, h('p', {}, S.name ? 'Welcome back!' : 'What is your name?'), input,
      h('label', { class: 'quiet-row' }, quiet, ' No music'),
      h('button', { class: 'btn red', onclick: go }, S.name ? 'Keep building' : 'Start')));
  document.body.append(titleEl);
}
function nextGoal() {
  { const r = RAIL.chip(); if (r) return 'Help build the railway! Tap 🚂 Railway at the top to see the jobs.'; }
  if (S.story.finale) { const k = WBR.nextBridge(); if (k) return `The bridge to ${WBR.isleName(k)} needs ${WB_N - WBR.bridgeMarks(k)} more planks!`; return WBR.bridgeDone('word') ? 'Practise with Builder Bob to build new homes!' : 'Get ★★★ on every place!'; }
  if (ST.finaleUnlocked()) return 'Go to the Lighthouse!';
  const need = ST.BUILD_AREAS.filter(a => progressOf(a) < ST.READY).map(a => PLACE_NAMES[a]);
  return need.length <= 3 ? `Still need: ${need.join(', ')}.` : 'Get a ★ on every place!';
}

// read-aloud switch: a speaker icon (slashed when off). Lives in the town menu and on every activity bar.
const SPK_OFF = SPEAKER_SVG.replace('</svg>', '<path d="M4 4l32 32" stroke="#EF5B4C" stroke-width="4" stroke-linecap="round"/></svg>');
function refreshReadBtn() {
  document.querySelectorAll('.read-btn').forEach(b => { b.classList.toggle('on', !!S.settings.read); const i = b.querySelector('.spk'); if (i) i.innerHTML = S.settings.read ? SPEAKER_SVG : SPK_OFF; const s = b.querySelector('span'); if (s) s.textContent = S.settings.read ? 'Read aloud: on' : 'Read aloud: off'; });
  document.querySelectorAll('.music-row span').forEach(s => s.textContent = S.settings.music ? 'Music: on' : 'Music: off');
}
const toggleRead = () => { S.settings.read = !S.settings.read; save(); refreshReadBtn(); sfx('tap'); if (S.settings.read) say('I will read things out loud.'); else hush(); };
const miniRead = () => { const b = h('button', { class: 'btn icon paper read-btn mini', 'aria-label': 'Read aloud on or off', title: 'Read aloud', onclick: toggleRead }, h('i', { class: 'spk' })); setTimeout(refreshReadBtn, 0); return b; };
// give every question line a 🔊 button, and read it out if read-aloud is on
function addSpeakers(root) {
  let firstText = '';
  root.querySelectorAll('.prompt, .story-text, .sentence-card, .sub').forEach(el => {
    if (el.querySelector('.speak') || el.closest('.clue-card') || el.closest('.oops-ctx') || el.closest('.choices')) return; const t = el.textContent.replace(/_{2,}/g, 'blank').trim(); if (!t) return;
    if (el.classList.contains('sentence-card') && el.querySelector('.gap')) return;
    el.prepend(speakBtn(() => el.textContent.replace(/_{2,}/g, 'blank').trim())); if (!firstText) firstText = t; });
  if (firstText && S.settings.read && window.speechSynthesis && !speechSynthesis.speaking) say(firstText);
}
function buildHud() {
  // settings tray: everything that is not part of playing
  const row = (icon, label, fn, cls = '') => h('button', { class: 'tray-row ' + cls, onclick: e => { e.stopPropagation(); fn(); } }, h('i', { class: 'spk', html: icon }), h('span', {}, label));
  const tray = h('div', { class: 'tray hidden' },
    row('', '', toggleRead, 'read-btn'),
    row('🎵', '', () => { S.settings.music = !S.settings.music; save(); S.settings.music ? musicStart() : musicStop(); refreshReadBtn(); sfx('tap'); }, 'music-row'),
    row('👪', 'Grown-ups', () => { closeTray(); import('./parent.js').then(m => m.openParent()); }));
  const menuBtn = h('button', { class: 'btn icon paper menu-btn', 'aria-label': 'Settings', onclick: e => { e.stopPropagation(); sfx('tap'); tray.classList.toggle('hidden'); refreshReadBtn(); } }, '⚙️');
  const closeTray = () => tray.classList.add('hidden');
  addEventListener('pointerdown', e => { if (!tray.contains(e.target) && e.target !== menuBtn) closeTray(); });
  // where to look: the town or one of the islands (browse it like the main island)
  const goBtn = (k, icon, label) => h('button', { class: 'go-btn', 'data-k': k, onclick: () => { if (busy || current) return; sfx('tap'); goTo(k); } }, h('span', {}, icon), h('small', {}, label));
  const goBar = h('div', { class: 'go-bar' }, goBtn('home', '🏠', 'Town'), goBtn('word', '📖', 'Word Island'), goBtn('grammar', '✏️', 'Grammar Isle'), goBtn('nature', '🌱', 'Nature Isle'), goBtn('number', '🔢', 'Number Isle'));
  const refreshGo = () => { for (const b of goBar.children) { const k = b.dataset.k; b.classList.toggle('on', viewing === k); b.hidden = (k === 'grammar' || k === 'nature' || k === 'number') && !WBR.bridgeDone('word') && LM.PREVIEW == null; }
    const wb = document.querySelector('.walk-btn'); if (wb) wb.classList.toggle('on', WALK.isOn());
    ST.refreshMission(); };
  setInterval(refreshGo, 400); setTimeout(refreshGo, 0);
  // game dock: the things she does in town
  const dockBtn = (icon, label, fn, cls = '', extra = null) => h('button', { class: 'dock-btn ' + cls, onclick: fn }, h('span', { class: 'dock-ic' }, icon), h('small', {}, label), extra);
  const hud = h('div', { id: 'hud' },
    h('div', { class: 'hud-top' },
      h('div', { class: 'hud-row' }, h('button', { class: 'chip me-chip', 'aria-label': 'Change my look', onclick: async () => { if (busy || current || HOME.isLookout()) return; if (HOME.isIn()) { WALK.openMe({ room: true }); return; } await WALK.openMe(); if (!WALK.isOn()) visit('home'); } }, h('span', { class: 'hud-name' }, S.name || ''), h('i', { class: 'me-pen' }, '✎')), goBar),
      h('div', { class: 'hud-row' }, h('div', { class: 'chip' }, h('i', { class: 'coin' }), h('span', { class: 'coin-count' }, String(S.coins))), h('div', { class: 'menu-wrap' }, menuBtn, tray))),
    h('div', { class: 'dock' },
      dockBtn('🚶', 'Walk', () => { if (busy || current) return; sfx('tap'); WALK.setOn(!WALK.isOn()); }, 'walk-btn'),
      // one button for today's work: a new resident's letter when there is one, otherwise the daily ticket
      // one shortcut to test practice (Frank, Dec 28): the mock exam papers and the cheat sheets, from anywhere in town
      dockBtn('📝', 'Test', openTestMenu, 'test-btn'),
      dockBtn('🎟', 'Today', () => WI.unreadLetters().length || !RAIL.isOpen() || FOCUS ? openMail() : openTicket(), 'mail-btn', h('b', { class: 'mail-count' }, '0')),
      dockBtn('📕', 'Oops', openOops, 'oops-btn', h('b', { class: 'oops-count' }, '0')),
      dockBtn('🛍', 'Shop', () => openShop(), 'shop-btn'),
      dockBtn('👁', 'Look', toggleSigns, 'eye-btn')));
  // from the house: step out properly first, and come back inside after the Oops Book
  HOME.initHome(hud, { busy: () => busy || !!current, openOops: async () => { await HOME.leave(); backHome = true; openOops(); }, openSeaChart: async () => { await HOME.leave(); openSeaChart(); }, openKeys: () => openKeys(), openLamp: async () => { await HOME.leave(); backHome = true; openLamp(); }, openStudy: async () => { await HOME.leave(); backHome = true; openStudy(); } });
  ST.missionBanner(hud); setTimeout(() => { refreshOops(); refreshReadBtn(); }, 0); setInterval(refreshOops, 2500);
  return hud;
}
const noteIcon = () => S.settings.music ? '<svg viewBox="0 0 32 32"><path d="M12 24V7l14-3v17" fill="none" stroke="#2E2A4F" stroke-width="3" stroke-linejoin="round"/><circle cx="9" cy="24" r="4" fill="#2E2A4F"/><circle cx="23" cy="21" r="4" fill="#2E2A4F"/></svg>'
  : '<svg viewBox="0 0 32 32"><path d="M12 24V7l14-3v17" fill="none" stroke="#9A97B0" stroke-width="3"/><circle cx="9" cy="24" r="4" fill="#9A97B0"/><circle cx="23" cy="21" r="4" fill="#9A97B0"/><path d="M4 4l24 24" stroke="#EF5B4C" stroke-width="3.5" stroke-linecap="round"/></svg>';

// ---------------------------------------------------------------- opening a place
export async function openArea(id) {
  if (current || busy) return;
  if (id === 'storm') return lighthouse();
  if (id === 'home') return HOME.enter();
  if (RAIL.met() && id === 'train') { if (RAIL.isOpen()) window.dispatchEvent(new Event('train-tap')); else { pip(RAIL.stillToDo(), { hold: 5200 }); (async () => { busy = true; try { if (await RAIL.showPending(HOOKS)) { ST.refreshMission(); refreshLabels(); } } finally { busy = false; } })(); } return; }   // the station is for riding now
  if (offFocus(id)) { sfx('pop'); pip(RAIL.isOpen() ? 'This part of town is all built! Ride the train 🚂 to the islands.' : 'This part of town is all built! Help the 🚂 railway shops.', { hold: 3400 }); return; }
  if (RAIL.shopLocked(id)) { sfx('pop'); pip(RAIL.closedLine(PLACE_NAMES[id]), { hold: 3400 }); return; }
  const A = AREAS[id]; if (!A) return;
  audioInit(); sfx('whoosh'); hush(); current = A; S.lastArea = id; save();
  snapshot();
  await focus(id); pauseTown(true); hudEl.classList.add('hidden'); F.folkLabels(false);
  screenEl.innerHTML = ''; screenEl.classList.remove('hidden'); screenEl.classList.toggle('dark', !!A.dark);
  const bg = h('div', { class: 'screen-bg', style: { background: A.bg } });
  const title = h('div', { class: 'title' }, A.title);
  const top = h('div', { class: 'bar-top' },
    h('button', { class: 'btn small paper', onclick: () => leaveArea() }, '← Town'), title,
    h('button', { class: 'btn icon paper help-btn', 'aria-label': 'How to play', onclick: () => { if (G.hasHelp()) G.replayHelp(); } }, '?'), miniRead(),
    h('div', { class: 'streak' }, 'Streak', h('div', { class: 'streak-track' }, h('div', { class: 'streak-fill' }))),
    h('div', { class: 'chip' }, h('i', { class: 'coin' }), h('span', { class: 'coin-count' }, String(S.coins))));
  const stage = h('div', { class: 'stage' });
  screenEl.append(bg, top, stage); streakReset();
  G.clearHelp();
  const ui = { stage, bg, setTitle: t => title.textContent = t, clear: () => { runClear(); stage.innerHTML = ''; stage.scrollTop = 0; }, home: () => A.enter(ui), leave: leaveArea };
  A.enter(ui);
}
function snapshot() { before = Object.fromEntries(Object.keys(PLACE_NAMES).map(a => [a, progressOf(a)])); before.__words = masteredTownWords(); before.__unlocked = ST.finaleUnlocked(); }
let backHome = false;
const backLabel = () => backHome ? '← Home' : '← Town';
export async function leaveArea() { setShelf(false);
  if (!current) return; runClear(); hush(); sfx('whoosh'); current = null;
  screenEl.classList.add('hidden'); screenEl.innerHTML = ''; hudEl.classList.remove('hidden'); pauseTown(false); renderCoins();
  await celebrate();
  if (backHome) { backHome = false; HOME.enter(); } else if (WALK.isOn()) WALK.recenter();
}
async function celebrate() { busy = true; try { await celebrateInner(); } finally { busy = false; F.folkLabels(true); } }
async function celebrateInner() {
  const changed = Object.keys(PLACE_NAMES).filter(a => !offFocus(a) && progressOf(a) > (before[a] || 0) + 0.0001);
  const newWords = masteredTownWords().filter(w => !before.__words.includes(w));
  for (const a of changed) {
    await focus(a); sfx('hammer'); await wait(300); sfx('build');
    await setProgress(a, progressOf(a), true); refreshLabels();
    const p = progressOf(a), b = before[a] || 0;
    if (p >= 1 && b < 1) { sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 70); bigToast(`${PLACE_NAMES[a]} is fixed!`); await pip(`Hooray! ${PLACE_NAMES[a]}: ★★★!`, { mood: 'happy' }); }
    else if (a !== 'storm' && p >= ST.READY && b < ST.READY) { sfx('fanfare'); bigToast(`★ ${PLACE_NAMES[a]}!`); await pip(`${PLACE_NAMES[a]} got a ★!`, { mood: 'happy' }); }
    else if (a !== 'storm') await pip(p < ST.READY ? `The ${PLACE_NAMES[a]} is growing!` : `The ${PLACE_NAMES[a]} is growing!`, { mood: 'happy' });
  }
  if (RAIL.isOpen() && !S.story.shopsBack) await shopsReopen();
  if (!S.story.town100 && ST.BUILD_AREAS.every(a => progressOf(a) >= 1)) await townMedal();
  const arrived = syncPeople(true);
  if (arrived.length) await ST.welcomeArrivals(arrived);
  if (newWords.length) {
    setWords(masteredTownWords(), true); sfx('great');
    await pip(newWords.length === 1 ? `Look! A ${newWords[0]} came back!` : `New things in town!`, { mood: 'happy' });
  }
  trainRunning(progressOf('train') > 0); setDecor(S.decor); cloudForProgress(); refreshLabels(); ST.refreshMission();
  if (!before.__unlocked && ST.finaleUnlocked() && !S.story.finale) {
    await focus('storm', { close: false }); lighthouseOn(true); sfx('fanfare');
    await ST.talk('mayor', `Every place has a ★! Go to the Lighthouse!`); ST.talkEnd();
  }
  if (await RAIL.showPending(HOOKS)) { ST.refreshMission(); refreshLabels(); }   // (test tools: T.railShow)
  if (await GS.showPending(HOOKS)) { ST.refreshMission(); refreshLabels(); }
  if (await NI.showPending(HOOKS)) { ST.refreshMission(); refreshLabels(); }
  if (await NU.showPending(HOOKS)) { ST.refreshMission(); refreshLabels(); }
  if (await RAIL.closeLoop(HOOKS)) { ST.refreshMission(); refreshLabels(); }   // the Pebble Loop joins up
  if (RAIL.canMeet()) { await RAIL.meeting(HOOKS); ST.refreshMission(); refreshLabels(); }
  if (S.toured && EX.introDue()) { try { await EX.intro(ST.talk, ST.talkEnd, T.fly); } catch (e) { console.warn('exam intro', e); } refreshLabels(); }
  if (!changed.length && !arrived.length) await overview(900);
  else { await wait(300); overview(1200); }
  // the lamp was just lit (or she asked to watch again): the Exam Day festival
  if (S.lamp && S.lamp.fest) { S.lamp.fest = 0; save(); await FE.show(); }
  before = null;
}
// the finals begin: every shop in town opens again (once)
async function shopsReopen() {
  S.story.shopsBack = Date.now(); save(); refreshLabels(); await overview(900); sfx('fanfare'); F.cheerAll(6);
  await ST.talk('mayor', 'Big news! Every shop in Pebble Town is open again.');
  await ST.talk('mayor', 'Practise there for the big test. It will finish the last buildings in town, too!'); ST.talkEnd();
}
// every building on the main island is finished: the Mayor gives her the Pebble Town medal (once)
async function townMedal() {
  S.story.town100 = Date.now(); save(); await overview(900); sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 120); F.cheerAll(8);
  await ST.talk('mayor', 'Every building in Pebble Town is finished. You built the whole town!');
  await ST.talk('mayor', 'This is the Pebble Town medal. It is for you!');
  bigToast('🏅 Pebble Town medal!');
  await ST.talk('mayor', 'Now the town is Central Station. Practise here, and the trains will carry it out to the islands.'); ST.talkEnd();
}
export function bigToast(t) { const e = h('div', { class: 'toast-big' }, t); document.body.append(e); e.animate([{ transform: 'translateX(-50%) scale(.3)', opacity: 0 }, { transform: 'translateX(-50%) scale(1.1)', opacity: 1, offset: .2 }, { transform: 'translateX(-50%) scale(1)', opacity: 1, offset: .8 }, { transform: 'translateX(-50%) scale(1)', opacity: 0 }], { duration: 2600 }).onfinish = () => e.remove(); }

// ---------------------------------------------------------------- the lighthouse (finale)
async function lighthouse() {
  audioInit(); sfx('pop');
  // after Chapter 1 the Lighthouse is simply her home: tapping it goes inside (the Lamp room test replaced the Storm quizzes)
  if (S.story.finale) { HOME.enter(); return; }
  if (!ST.finaleUnlocked()) {
    busy = true; await focus('storm', { close: false });
    const need = ST.BUILD_AREAS.filter(a => progressOf(a) < ST.READY).map(a => PLACE_NAMES[a]);
    await ST.talk('mayor', `Not yet! Every place needs a ★ first.`);
    await ST.talk('mayor', `Still need: ${need.join(', ')}.`); ST.talkEnd(); await overview(1000); busy = false; return;
  }
  runFinale();
}
async function runFinale(preview = false) {
  busy = true; snapshot();
  try { const won = await ST.finale({ preview }); if (won) { syncTown(false); syncPeople(false); } } finally { busy = false; ST.refreshMission(); refreshLabels(); }
}
export function previewFinale() { if (current || busy) return; runFinale(true); }
function openScreen(A, dark = false) {
  current = A; curCard = null; snapshot(); pauseTown(true); hudEl.classList.add('hidden'); screenEl.dataset.id = A.id || '';
  screenEl.innerHTML = ''; screenEl.classList.remove('hidden'); screenEl.classList.toggle('dark', dark); streakReset(); G.clearHelp();
  const bg = h('div', { class: 'screen-bg', style: { background: A.bg } }); const stage = h('div', { class: 'stage' });
  const top = h('div', { class: 'bar-top' }, h('button', { class: 'btn small paper', onclick: () => leaveArea() }, backLabel()), h('div', { class: 'title' }, A.title), miniRead(),
    h('div', { class: 'streak' }, 'Streak', h('div', { class: 'streak-track' }, h('div', { class: 'streak-fill' }))), h('div', { class: 'chip' }, h('i', { class: 'coin' }), h('span', { class: 'coin-count' }, String(S.coins))));
  screenEl.append(bg, top, stage);
  const ui = { stage, bg, setTitle: () => {}, clear: () => { runClear(); stage.innerHTML = ''; }, home: () => A.enter(ui), leave: leaveArea };
  A.enter(ui);
}

// ---------------------------------------------------------------- shared round engine
// ask(i, host) must resolve to true (right first time) or false.
export async function playRound(ui, { n, ask, again, quiet }) {
  ui.clear();
  const dots = h('div', { class: 'progress-dots' }, ...Array.from({ length: n }, () => h('i')));
  const host = h('div', { class: 'qhost' });
  ui.stage.append(dots, host);
  let right = 0;
  for (let i = 0; i < n; i++) {
    dots.children[i].className = 'now'; runClear(); host.innerHTML = ''; if (window.__TEST) window.__solve = null;
    clearQ(); let ok = false; const spk = setTimeout(() => addSpeakers(host), 80); try { ok = await ask(i, host); } catch (e) { console.error(e); } clearQ();
    if (ok === 'quit') return;
    dots.children[i].className = ok ? 'ok' : 'oops'; if (ok) { right++; if (curCard) { S.tileRight = S.tileRight || {}; S.tileRight[curCard] = (S.tileRight[curCard] || 0) + 1; save(); } }
    clearTimeout(spk); streakHit(!!ok); await wait(450);
  }
  giveCoins(3); const card = curCard; if (card) { const st = starsFor(right, n); S.done = S.done || {}; S.done[card] = Math.max(S.done[card] || 0, st); save(); }
  if (current) { RAIL.roundDone(current.id, starsFor(right, n), shelfOn()); GS.roundDone(current.id, starsFor(right, n)); NI.roundDone(current.id, starsFor(right, n)); NU.roundDone(current.id, starsFor(right, n)); }
  // finals practice at a mainland station also builds its unfinished building
  if (current && !shelfOn() && right && FIN_AREAS().includes(current.id)) { const k = 'fin_' + current.id; S.bricks[k] = (S.bricks[k] || 0) + right; save(); }
  // quiet: the activity showed its own result screen, so go back to its start
  if (quiet) ui.home(); else await results(ui, right, n, again);
}
const starsFor = (right, n) => { const r = right / n; return r >= 0.9 ? 3 : r >= 0.6 ? 2 : 1; };
let curCard = null;
function results(ui, right, n, again) {
  return new Promise(res => {
    const stars = starsFor(right, n);
    sfx(stars === 3 ? 'fanfare' : 'great'); confetti(innerWidth / 2, innerHeight / 3, stars * 25);
    const msg = stars === 3 ? `Amazing, ${S.name}!` : stars === 2 ? 'Great job!' : 'Good try! Play again?';
    const ov = h('div', { class: 'overlay' }, h('div', { class: 'panel', style: { textAlign: 'center' } },
      h('div', { class: 'result-stars' }, ...[1, 2, 3].map(k => h('span', { class: k <= stars ? '' : 'dim' }, '⭐'))),
      h('h2', {}, msg), h('p', { style: { fontSize: '22px', fontWeight: 700 } }, `${right} / ${n} right`),
      h('div', { style: { display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '10px' } },
        h('button', { class: 'btn green', onclick: () => { ov.remove(); res(); again ? again() : ui.home(); } }, 'Play again'),
        h('button', { class: 'btn paper', onclick: () => { ov.remove(); res(); ui.home(); } }, 'Choose another'),
        h('button', { class: 'btn red', onclick: () => { ov.remove(); res(); leaveArea(); } }, 'See my town'))));
    document.body.append(ov); pip(msg);
  });
}

// Every tile shows a bar with words under it, so it is clear what the bar counts.
// Areas can pass count: [done, total, 'words'] ; otherwise the bar counts right answers in this activity (goal 16).
const TILE_GOAL = 16;
function tileMeter(c, key) {
  if (c.noTrack) return [];
  let [x, y, what] = c.count || [Math.min(TILE_GOAL, (S.tileRight || {})[key] || 0), TILE_GOAL, 'right'];
  x = Math.min(x, y); const full = x >= y;
  return [h('div', { class: 'meter' + (full ? ' full' : '') }, h('i', { style: { width: Math.round(x / y * 100) + '%' } })),
    h('span', { class: 'meter-txt' }, c.countText || (full ? `${y}/${y} ${what} ✓` : `${x}/${y} ${what}`))];
}
// Simple menu of cards inside a place
export function menu(ui, intro, cards) {
  if (FOCUS) cards = cards.filter(c => c && c.name !== 'Midterm shelf');   // Dec 29: the midterm shelves rest (her midterm work is kept)
  ui.clear();
  if (intro) ui.stage.append(h('div', { class: 'prompt' }, intro));
  const grid = h('div', { class: 'menu-grid' });
  for (const c of cards) {
    const key = (current ? current.id : '') + '|' + c.name, best = (S.done || {})[key] || 0;
    const card = h('button', { class: 'menu-card' + (c.sound ? ' sound' : '') + (best ? ' played' : '') + (best === 3 ? ' perfect' : ''), style: c.color ? { '--c': c.color } : null, onclick: async () => { sfx('pop'); curCard = c.noTrack ? null : key; if (current) await G.maybeHelp(current.id, c.name + ' ' + (c.desc || '')); c.go(); } },
      best ? h('span', { class: 'done-badge', title: 'Your best' }, '★'.repeat(best) + '☆'.repeat(3 - best)) : null,
      c.pic ? h('div', { class: 'big-emoji' }, c.pic) : null, h('b', {}, c.name), c.desc ? h('small', {}, c.desc) : null,
      c.level ? h('span', { class: 'level' }, c.level) : null,
      ...tileMeter(c, key));
    grid.append(card);
  }
  ui.stage.append(grid);
}

// ---------------------------------------------------------------- decoration shop
// the Shop: festival things (on the islands), town decorations, and a pointer to the furniture shop at home
function openShop(tab) {
  if (busy || current) return; if (!['fest', 'town', 'home'].includes(tab)) tab = null;
  sfx('pop'); const counts = decorCounts(); const imgs = [];
  const affordFest = FE.FEST.some(f => !FE.owned(f.id) && FE.canPlace(f));
  tab = tab || (affordFest ? 'fest' : 'town');
  const coinLine = () => h('p', { style: { margin: '0 0 12px', fontWeight: 700 } }, h('span', {}, 'You have '), h('i', { class: 'coin' }), h('b', {}, ' ' + S.coins));
  const tabs = h('div', { class: 'shop-tabs' }, ...[['fest', '🎆 Festival'], ['town', '🌳 Town'], ...(S.story.finale ? [['home', '🛋 Home']] : [])].map(([k, t]) => h('button', { class: 'shop-tab' + (k === tab ? ' on' : ''), onclick: () => { ov.remove(); openShop(k); } }, t)));
  const list = h('div', { class: 'shop-list' });
  let intro = null;
  if (tab === 'fest') {
    intro = h('p', { class: 'shop-note' }, '🛍 Buy it → 🏝 it shows on the islands → 🎉 the party!');
    for (const f of FE.FEST) {
      const have = FE.owned(f.id), place = FE.canPlace(f), can = !have && place && S.coins >= f.price;
      const img = h('img', { class: 'shop-pic', alt: f.name }); imgs.push([img, () => FE.thumb(f)]);
      list.append(h('div', { class: 'shop-item' + (have ? ' full' : '') }, img, h('b', {}, f.name), h('small', {}, have ? `✓ On ${f.place}` : place ? `For ${f.place}` : `${f.place}: not reached yet`),
        h('button', { class: 'btn small ' + (can ? 'green' : 'paper'), disabled: can ? null : '', onclick: async () => {
          ov.remove(); busy = true; try { if (await FE.buy(f)) { renderCoins(); pip(`Your ${f.name} ${f.many ? 'are' : 'is'} ready for the festival!`, { mood: 'happy' }); } } finally { busy = false; }
        } }, have ? '✓' : [h('i', { class: 'coin' }), String(f.price)])));
    }
  } else if (tab === 'town') {
    for (const d of [...DECOR_LIST].sort((x, y) => x.price - y.price)) {
      const have = counts[d.kind] || 0, maxed = have >= d.max, full = maxed || decorFull(d.kind), can = S.coins >= d.price && !full;
      const img = h('img', { class: 'shop-pic', alt: d.name }); imgs.push([img, () => decorThumb(d.kind)]);
      list.append(h('div', { class: 'shop-item' + (full ? ' full' : '') }, img, h('b', {}, d.name), h('small', {}, maxed ? 'All done!' : full ? 'No room left' : `${have} / ${d.max}`),
        h('button', { class: 'btn small ' + (can ? 'green' : 'paper'), disabled: can ? null : '', onclick: () => {
          S.coins -= d.price; S.decor.push(d.kind); save(); renderCoins(); ov.remove(); sfx('coin');
          const at = setDecor(S.decor, true); if (at) focusSpot(at.x, at.z, at.y); setTimeout(() => sfx('place'), 900); pip('So pretty!', { mood: 'happy' });
        } }, h('i', { class: 'coin' }), String(d.price))));
    }
  } else {
    intro = h('div', { class: 'shop-note' }, h('p', {}, '🛋 Furniture: buy it inside your 🏠 Lighthouse.'),
      h('button', { class: 'btn green', onclick: () => { ov.remove(); HOME.enter().then(() => { if (HOME.isIn()) HOME.openFurniture(); }); } }, '🏠 Go home and shop'));
  }
  const ov = h('div', { class: 'overlay', onclick: e => { if (e.target === ov) ov.remove(); } }, h('div', { class: 'panel shop-panel' },
    h('button', { class: 'btn small paper close', onclick: () => ov.remove() }, 'Close'), h('h2', {}, '🛍 Shop'), tabs, coinLine(), intro || '', list));
  document.body.append(ov);
  let k = 0; const next = () => { if (!ov.isConnected || k >= imgs.length) return; const [img, mk] = imgs[k++]; img.src = mk(); setTimeout(next, 0); }; next();
}
export { syncTown };

// ---------------------------------------------------------------- hide the signs to look at the town
function toggleSigns() {
  const off = document.body.classList.toggle('no-labels'); sfx('tap');
  document.querySelectorAll('.eye-btn small').forEach(s => s.textContent = off ? 'Signs' : 'Look'); document.querySelectorAll('.eye-btn').forEach(b => b.classList.toggle('on', off));
  if (off) pip('Tap 👁 again to bring the signs back.', { speak: false });
}

// ---------------------------------------------------------------- Oops Book: questions she got wrong, to try again
const MAIL = { id: 'mail', title: '📬 Today’s mail', bg: 'linear-gradient(#EAF4FF 0 70%, #D9E8FF 70%)', enter: ui => mailRound(ui) };
function openMail() { if (current || busy) return; audioInit(); sfx('whoosh'); hush(); snapshot(); openScreen(MAIL); }
function letterView(ui, L) {
  const Ls = LESSONS[L], lines = letterHTML(Ls, S.name), plain = letterText(Ls, S.name);
  ui.clear();
  const paper = h('div', { class: 'letter-paper' }, h('div', { class: 'letter-stamp' }, '✉️'),
    ...lines.map((t, i) => h('button', { class: 'letter-line' + (i === 0 ? ' first' : ''), html: t, onclick: () => say(plain[i]) })),
    h('div', { class: 'letter-sign' }, Ls.sign));
  const read = h('button', { class: 'btn paper', onclick: async () => { for (const t of plain) { say(t); await wait(Math.max(1600, t.length * 75)); } } }, '🔊 Read it to me');
  const help = h('button', { class: 'btn green', onclick: async () => { WI.markLetterRead(L); refreshOops(); await leaveArea(); await wait(500); window.dispatchEvent(new CustomEvent('workshop', { detail: L })); } }, `Help ${Ls.from}! →`);
  ui.stage.append(h('div', { class: 'letter-wrap' }, paper, h('div', { class: 'letter-btns' }, read, help)));
  pip('Tap a line to hear it!', { hold: 2400 });
}
function rereadMenu(ui) {
  const read = Object.keys(LESSONS).filter(L => WI.letterRead(L)); if (!read.length) return null;
  return h('div', { class: 'letter-shelf' }, h('div', { class: 'letter-shelf-t' }, 'Read a letter again'),
    ...read.map(L => h('button', { class: 'btn small paper', onclick: () => letterView(ui, L) }, `✉️ ${LESSONS[L].from}`)));
}
function mailRound(ui) {
  const un = WI.unreadLetters(); if (un.length) { letterView(ui, un[0]); return; }
  const L = dueCards(6);
  if (!L.length) {
    ui.clear(); ui.stage.append(h('div', { class: 'prompt', style: { fontSize: '30px' } }, 'No mail today! 📭'),
      h('p', { style: { textAlign: 'center', fontWeight: 700, fontSize: '20px' } }, 'Play in town. Your answers come back as letters next time you visit.'),
      h('div', { style: { textAlign: 'center' } }, h('button', { class: 'btn green', onclick: () => leaveArea() }, backLabel())), rereadMenu(ui) || '');
    pip('No letters yet. Come back next time!'); return;
  }
  pip(L.length === 1 ? 'One letter for you!' : `${L.length} letters for you!`, { hold: 2200 });
  playRound(ui, { n: L.length, again: () => dueCount() ? mailRound(ui) : leaveArea(), ask: async (i, host) => {
    const c = L[i]; const ok = await replayOops(host, c); reviewed(c, ok);
    if (ok) { giveCoins(1); burst(host, 'Remembered!'); }
    refreshOops(); return ok;
  } });
}
let announced = '';
function refreshOops() { const un = WI.unreadLetters(), m = Math.min(6, dueCount()) + un.length;
  if (!FOCUS && un.length && announced !== un.join() && !current && hudEl && !hudEl.classList.contains('hidden')) { announced = un.join(); setTimeout(() => { if (!current) pip(`📬 A letter from ${LESSONS[un[0]].from}! Tap 📬 Letter.`, { hold: 3500 }); }, 1200); } const tOpen = !FOCUS && RAIL.isOpen() && !LR.ticketDone(), badge = un.length ? String(un.length) : tOpen ? '!' : '';
  document.querySelectorAll('.mail-count').forEach(e => e.textContent = badge); document.querySelectorAll('.mail-btn').forEach(b => { b.classList.toggle('has', !!badge); const ic = b.querySelector('.dock-ic'), sm = b.querySelector('small'); if (ic) ic.textContent = un.length ? '📬' : '🎟'; if (sm) sm.textContent = un.length ? 'Letter' : 'Today'; });
 const n = liveOops().length; document.querySelectorAll('.oops-count').forEach(e => e.textContent = String(n)); document.querySelectorAll('.oops-btn').forEach(b => b.classList.toggle('has', n > 0)); }
const OOPS = { id: 'oops', title: 'Oops Book — Try again!', bg: 'linear-gradient(#FFF4DC 0 70%, #FFE0C9 70%)', enter: ui => oopsMenu(ui) };
function openOops() { if (current || busy) return; audioInit(); sfx('whoosh'); hush(); snapshot(); openScreen(OOPS); }
// the finals review screens: the practice test in the Lamp room, and the daily ticket at Central Station
function openDrills(k) { if (current || busy) return; audioInit(); sfx('whoosh'); hush(); openScreen(DR.screenFor(k)); }
function openExam() { if (current || busy) return; audioInit(); sfx('whoosh'); hush(); S.lastArea = 'exam'; openScreen(EX.HALL); }
function openLamp() { if (current || busy) return; if (HOME.keysHeld() < 4) { pip('🔒 The Lamp room needs 🔑🔑🔑🔑', { hold: 3000 }); return; } audioInit(); sfx('whoosh'); hush(); S.lastArea = 'lamp'; openScreen(LR.LAMP, true); }
// on the ticket screen: review cards that did not fit in today's ticket, and the residents' letters to read again
LR.TICKET.extra = ui => { const more = dueCount() - 4, box = h('div', { class: 'ticket-extra' });
  if (more > 0) box.append(h('button', { class: 'btn paper', onclick: () => mailRound(ui) }, `📬 More review cards (${more})`));
  const rr = rereadMenu(ui); if (rr) box.append(rr); return box.children.length ? box : null; };
// the Test button: two big choices, the practice papers and the cheat sheets (the Study)
function openTestMenu() {
  if (busy || current) return; audioInit(); sfx('pop');
  const go = fn => () => { ov.remove(); fn(); };
  const ov = h('div', { class: 'overlay', onclick: e => { if (e.target === ov) ov.remove(); } }, h('div', { class: 'panel test-menu' },
    h('button', { class: 'btn small paper close', onclick: () => ov.remove() }, 'Close'), h('h2', {}, '📝 Get ready for the test'),
    h('div', { class: 'test-pick' },
      h('button', { class: 'test-card', style: '--c:#EF5B4C', onclick: go(openExam) }, h('span', {}, '📝'), h('b', {}, 'Mock exam'), h('small', {}, 'English · Math · Science')),
      h('button', { class: 'test-card', style: '--c:#4FB3D9', onclick: go(() => openStudy()) }, h('span', {}, '📚'), h('b', {}, 'Cheat sheets'), h('small', {}, `⭐ ${SDY.stickerCount()} / ${SDY.pageCount()} stickers`)))));
  document.body.append(ov);
}
// the Lighthouse Study (Dec 27): open without a key, from the shelf at home, the review list, or a marked paper (straight to a page)
async function openStudy(page) { if (busy) return; if (current) await leaveArea(); if (current) return; audioInit(); sfx('whoosh'); hush(); S.lastArea = 'study'; openScreen(SDY.openAt(page)); }
function openTicket() { if (current || busy) return; audioInit(); sfx('whoosh'); hush(); S.lastArea = 'ticket'; openScreen(LR.TICKET); }
function oopsMenu(ui) {
  ui.clear(); const list = liveOops();
  if (!list.length) {
    ui.stage.append(h('div', { class: 'prompt', style: { fontSize: '30px' } }, 'No mistakes to fix! 🎉'),
      h('p', { style: { textAlign: 'center', fontWeight: 700, fontSize: '20px' } }, S.fixed ? `You fixed ${S.fixed} mistakes. Great work!` : 'When you get one wrong, it goes here.'),
      h('div', { style: { textAlign: 'center' } }, h('button', { class: 'btn green', onclick: () => leaveArea() }, backLabel())));
    pip(S.fixed ? 'All fixed! Great job!' : 'Nothing here yet!'); return;
  }
  const groups = {}; for (const e of list) (groups[e.area || 'other'] = groups[e.area || 'other'] || []).push(e);
  const cards = [{ name: 'Fix them all', desc: `${list.length} to fix`, pic: '📕', color: '#FFD1CB', noTrack: true, go: () => oopsRound(ui, list) }];
  for (const [a, es] of Object.entries(groups)) cards.push({ name: PLACE_NAMES[a] || 'Other', desc: `${es.length} to fix`, pic: '✏️', noTrack: true, go: () => oopsRound(ui, es) });
  menu(ui, 'Get it right to fix it!', cards);
  pip('Try your mistakes again!');
}
function oopsRound(ui, entries) {
  const L = entries.slice(0, 12);
  playRound(ui, { n: L.length, again: () => liveOops().length ? oopsRound(ui, liveOops()) : oopsMenu(ui), ask: async (i, host) => {
    const e = L[i]; const ok = await replayOops(host, e);
    if (ok) { oopsFixed(e); burst(host, 'Fixed!'); } else { e.n++; save(); }
    refreshOops(); return ok;
  } });
}

function placeLabel(area) { return () => [...document.querySelectorAll('.place-label')].find(el => el.textContent.startsWith(PLACE_NAMES[area])); }

// the same top bar the places use (← Town, read aloud, coins), so the islands feel like the same game
T.railShow = () => RAIL.showPending(HOOKS).then(() => refreshLabels());
T.gsShow = () => { busy = true; return GS.showPending(HOOKS).then(() => { refreshLabels(); ST.refreshMission(); }).finally(() => { busy = false; }); };
const HOOKS = { hud: v => hudEl.classList.toggle('hidden', !v),
  bar: (title, back) => { const el = h('div', { class: 'bar-top isle-bar' }, h('button', { class: 'btn small paper', onclick: () => { sfx('pop'); back(); } }, '← Town'), h('div', { class: 'title' }, title), miniRead(),
    h('div', { class: 'chip' }, h('i', { class: 'coin' }), h('span', { class: 'coin-count' }, String(S.coins)))); document.body.append(el); return () => el.remove(); } };
// what the top-left chip says: the town in chapter 1, then the islands and the weekly bridge
function missionChip() {
  const b = WI.buildStats();
  if (viewing === 'word') return `<span class="m-people">📖 <b>Word Island</b></span><span class="m-goal">🔨 ${b.built}/${b.total} built</span>`;
  const brLine = k => WBR.bridgeDone(k) ? '' : ` · 🌉 ${WBR.bridgeMarks(k)}/${WB_N}`;
  if (viewing === 'number') return `<span class="m-people">🔢 <b>Number Isle</b></span><span class="m-goal">➗ ${NU.placesLine()} places${NU.lineOpen() ? ' · 🚂' : ''}${brLine('number')}</span>`;
  if (viewing === 'nature') return `<span class="m-people">🌱 <b>Nature Isle</b></span><span class="m-goal">🔬 ${NI.placesLine()} places${NI.lineOpen() ? ' · 🚂' : ''}${brLine('nature')}</span>`;
  if (viewing === 'grammar') return `<span class="m-people">✏️ <b>Grammar Isle</b></span><span class="m-goal">${WBR.bridgeDone('grammar') ? '🏠 Grammar Street ' + GS.streetLine() : '🌉 ' + WBR.bridgeMarks('grammar') + '/' + WB_N}</span>`;
  if (!S.story.finale) return null;
  { const n = nextStep(); if (n) return `<span class="m-people">🔑 <b>${HOME.keysHeld()}</b>/4</span><span class="m-goal${n.go ? ' go' : ''}">${n.txt}</span>`; }
  const k = WBR.nextBridge();
  return `<span class="m-people"><b>${F.folkCount()}</b>/${F.TOTAL_FOLK} home</span><span class="m-goal${k ? ' go' : ''}">${k ? '🌉 ' + WBR.isleName(k) + ' ' + WBR.bridgeMarks(k) + '/' + WB_N : '🔨 ' + b.built + '/' + b.total + ' built'}</span>`;
}
// the one next thing to do, and the key it leads to (finals plan: every train line brings one island key)
function nextStep() {
  if (!RAIL.met()) return null;
  // Dec 29 (Frank): one island at a time. Each island: build its bridge, then lay its train line by finishing its places; the train brings its key.
  if (!RAIL.isOpen()) return { txt: `${RAIL.chip()} → 🔑`, go: 'rail' };
  if (!WBR.bridgeDone('grammar')) return { txt: `🌉 Grammar Isle ${WBR.bridgeMarks('grammar')}/${WB_N}`, go: 'gbridge' };
  if (!RAIL.l2Open()) return { txt: `🏠 Grammar homes ${GS.streetLine().replace(' homes', '')} → 🔑`, go: 'gstreet' };
  if (!WBR.bridgeDone('nature') && !NI.lineOpen()) return { txt: `🌉 Nature Isle ${WBR.bridgeMarks('nature')}/${WB_N}`, go: 'nbridge' };
  if (!NI.lineOpen()) return { txt: `🌱 Nature places ${NI.placesLine()} → 🔑`, go: 'nstreet' };
  if (!WBR.bridgeDone('number') && !NU.lineOpen()) return { txt: `🌉 Number Isle ${WBR.bridgeMarks('number')}/${WB_N}`, go: 'ubridge' };
  if (!NU.lineOpen()) return { txt: `🔢 Number places ${NU.placesLine()} → 🔑`, go: 'ustreet' };
  if (!LR.lampLit()) return { txt: '💡 Lamp room: light the lamp', go: 'lamp' };
  return null;   // every line runs: the chip goes back to the islands' own goals
}
function goStep(go) {
  if (go === 'gstreet') window.dispatchEvent(new CustomEvent('gstreet', { detail: null }));
  else if (go === 'gbridge') window.dispatchEvent(new CustomEvent('bridge', { detail: 'grammar' }));
  else if (go === 'nbridge') window.dispatchEvent(new CustomEvent('bridge', { detail: 'nature' }));
  else if (go === 'ubridge') window.dispatchEvent(new CustomEvent('bridge', { detail: 'number' }));
  else if (go === 'nstreet') window.dispatchEvent(new CustomEvent('nstreet', { detail: null }));
  else if (go === 'ustreet') window.dispatchEvent(new CustomEvent('ustreet', { detail: null }));
  else if (go === 'lamp') openLamp();
  else if (go === 'ticket') openTicket();
  else if (go === 'study') openStudy();
  else if (go === 'exam') openExam();
}
// the two finals review screens, as rows with a Go button (in the chapter panel)
function reviewTable(done) {
  const four = HOME.keysHeld() >= 4, L = S.lamp || {};
  const row = (ic, title, line, go, ok, cls = '') => h('div', { class: 'rail-job' + cls }, h('span', { class: 'rail-ic' }, ic), h('div', { class: 'rail-txt' }, h('b', {}, title), h('small', {}, line)),
    ok ? h('button', { class: 'btn small green', onclick: async e => { const ov = e.target.closest('.overlay'); if (ov) ov.remove(); await done(); goStep(go); } }, 'Go') : '');
  return h('div', {}, h('h3', { style: { margin: '12px 0 6px' } }, '📝 Practise for the test'),
    row(EX.allPassed() ? '🏫' : '📝', 'Exam Hall', `📝 Practice papers · ${EX.summary()}`, 'exam', true, EX.allPassed() ? ' done' : ''),
    row(LR.lampLit() ? '💡' : four ? '🕯' : '🔒', 'Lamp room', !four ? '🔒 Needs 🔑🔑🔑🔑' : L.runs ? `Best ${L.best}/${LR.N}` + (LR.lampLit() ? ' · 💡 lit ✓' : ` · 🎯 ${LR.GOAL} → 💡`) : `${LR.N} questions · 🎯 ${LR.GOAL} → 💡`, 'lamp', four, LR.lampLit() ? ' done' : ''),
    row('📚', 'Study', `📖 → ✅ → ⭐ · ${SDY.stickerCount()} / ${SDY.pageCount()} stickers`, 'study', true),
    FOCUS ? '' : row('🎟', 'Daily ticket', LR.ticketDone() ? '✓ Done today · new one tomorrow' : `10 questions · +${LR.TICKET_BONUS} 🪙`, 'ticket', RAIL.isOpen(), LR.ticketDone() ? ' done' : ''));
}
// the four island keys, shown as pictures (Frank, Dec 27: less reading): each island → 🚂 → 🔑, then 🔑🔑🔑🔑 → 💡
const KEY_ISLE_IC = { study: '🔤', craft: '✏️', greenhouse: '🌱', clock: '🔢' }, KEY_SHORT = { study: 'Word', craft: 'Grammar', greenhouse: 'Nature', clock: 'Number' };
function keysTable(done) {
  const n = nextStep(), held = HOME.keysHeld();
  const nowId = n && n.go && ({ rail: 'study', gstreet: 'craft', gbridge: 'craft', nstreet: 'greenhouse', ustreet: 'clock' })[n.go];
  const go = async e => { const ov = e.target.closest('.overlay'); if (ov) ov.remove(); await done(); goStep(n.go); };
  return h('div', { class: 'keys-vis' }, h('h3', {}, `🔑 ${held} / 4`),
    h('div', { class: 'key-strip' }, ...HOME.ISLE_KEYS.map(K => { const got = HOME.hasKey(K.id), now = !got && nowId === K.id;
      return h('div', { class: 'key-tile' + (got ? ' got' : '') + (now ? ' now' : '') },
        h('div', { class: 'key-row' }, h('span', { class: 'key-isle' }, KEY_ISLE_IC[K.id]), h('span', { class: 'key-train' }, '🚂'), h('span', { class: 'key-key' }, got ? '🔑' : '🔒')),
        h('b', {}, KEY_SHORT[K.id]), now && n.go !== 'rail' ? h('button', { class: 'btn small green', onclick: go }, 'Go ▶') : got ? h('small', {}, '✓') : h('small', {}, ' ')); })),
    h('div', { class: 'key-lamp' }, ...HOME.ISLE_KEYS.map((K, i) => h('span', { class: i < held ? 'on' : '' }, '🔑')), h('span', { class: 'key-arrow' }, '→'), h('span', { class: 'key-bulb' + (held >= 4 ? ' on' : '') }, '💡'), h('small', {}, 'Lamp room')));
}
function chapterPanel() {
  if (!S.story.finale) return null; const b = WI.buildStats();
  const canBuild = k => !WBR.bridgeDone(k) && WBR.bridgeOpenToBuild(k);
  const rows = WBR.BRIDGE_ORDER.map(k => h('tr', {}, h('td', {}, WBR.isleName(k)), h('td', {}, WBR.bridgeDone(k) ? h('b', { style: { color: '#2A6E40' } }, '🌉 open') : `🌉 ${WBR.bridgeMarks(k)}/${WB_N} planks`),
    h('td', {}, k === 'word' ? `🔨 ${b.built}/${b.total} built` : canBuild(k) ? h('button', { class: 'btn small green', onclick: e => { const o = e.target.closest('.overlay'); if (o) o.remove(); window.dispatchEvent(new CustomEvent('bridge', { detail: k })); } }, '🌉 Build') : '')));
  return h('div', {}, RAIL.checklist(a => WALK.isOn() ? WALK.toPlace(a) : openArea(a)) || '', h('h3', { style: { margin: '0 0 6px' } }, 'Chapter 2 · 🚂 Join the islands'),
    h('div', { class: 'step-strip' }, ...(FOCUS ? [['🌉', 'Build the bridge'], ['🚂', 'Lay the train line'], ['🔑', 'Get the island key']] : [['🚂', 'Train to every island'], ['⭐', 'Finish the shops'], ['🔨', 'Build new homes']]).map(([ic, t]) => h('div', { class: 'step' }, h('span', {}, ic), h('small', {}, t)))),
    keysTable(() => {}), reviewTable(() => {}),
    h('table', { class: 'report' }, ...rows), h('p', { style: { margin: '10px 0 0', opacity: .75 } }, '✓ Chapter 1: you saved Pebble Town!' + (S.story.town100 ? ' 🏅' : '')));
}
// the key board in the Lighthouse: the four island keys and where the missing ones come from
function openKeys() {
  sfx('pop'); const ov = h('div', { class: 'overlay', onclick: e => { if (e.target === ov) ov.remove(); } }, h('div', { class: 'panel' },
    h('button', { class: 'btn small paper close', onclick: () => ov.remove() }, 'Close'), h('h2', {}, '🔑 Key board'),
    keysTable(() => HOME.leave())));
  document.body.append(ov);
}
// the sea chart: where the islands are and what this week's work is
function openSeaChart() {
  sfx('pop'); const b = WI.buildStats(), wDone = WBR.bridgeDone('word'), gDone = WBR.bridgeDone('grammar');
  const btn = (cls, txt, fn) => h('button', { class: 'btn small ' + cls, onclick: () => { ov.remove(); fn(); } }, txt);
  const card = (icon, name, line, ...btns) => h('div', { class: 'sea-card' }, h('div', { class: 'big-emoji' }, icon), h('b', {}, name), h('small', {}, line), h('div', { class: 'sea-btns' }, ...btns));
  const ov = h('div', { class: 'overlay', onclick: e => { if (e.target === ov) ov.remove(); } }, h('div', { class: 'panel sea' },
    h('button', { class: 'btn small paper close', onclick: () => ov.remove() }, 'Close'), h('h2', {}, '🗺 Sea chart'),
    h('p', { class: 'sea-note' }, '🚂 → 🔤 ✏️ 🌱 🔢 · Bring the train to all 4 islands!'),
    h('div', { class: 'sea-grid' },
      card('📖', 'Word Island', wDone ? `🌉 open · 🔨 ${b.built}/${b.total} built` : `🌉 ${WBR.bridgeMarks('word')}/${WB_N} planks`,
        ...(wDone ? [btn('green', '🔨 Builder Bob', () => window.dispatchEvent(new Event('workshop'))), btn('paper', 'Visit', () => goTo('word'))] : [btn('green', '🌉 Build the bridge', () => window.dispatchEvent(new CustomEvent('bridge', { detail: 'word' }))), btn('paper', 'Look', () => goTo('word'))])),
      card('✏️', 'Grammar Isle', !wDone ? '🔒 finish the first bridge' : gDone ? `🏠 Grammar Street · ${GS.streetLine()}` : `🌉 ${WBR.bridgeMarks('grammar')}/${WB_N} planks`,
        ...(!wDone ? [] : gDone ? [btn('green', '🏠 Help build', () => window.dispatchEvent(new CustomEvent('gstreet', { detail: null }))), btn('paper', 'Visit', () => goTo('grammar'))] : [btn('green', '🌉 Build the bridge', () => window.dispatchEvent(new CustomEvent('bridge', { detail: 'grammar' }))), btn('paper', 'Look', () => goTo('grammar'))])),
      card('🌱', 'Nature Isle', !wDone ? '🔒 finish the first bridge' : NI.lineOpen() ? '🚂 the train runs!' : `🔬 science places · ${NI.placesLine()}`, ...(WBR.bridgeDone('nature') || !WBR.bridgeOpenToBuild('nature') ? [] : [btn('green', '🌉 Build the bridge', () => window.dispatchEvent(new CustomEvent('bridge', { detail: 'nature' })))]), ...(!wDone ? [] : [btn('green', '🔬 Help build', () => window.dispatchEvent(new CustomEvent('nstreet', { detail: null }))), btn('paper', 'Visit', () => goTo('nature'))])),
      card('🔢', 'Number Isle', !wDone ? '🔒 finish the first bridge' : NU.lineOpen() ? '🚂 the train runs!' : `➗ math places · ${NU.placesLine()}`, ...(WBR.bridgeDone('number') || !WBR.bridgeOpenToBuild('number') ? [] : [btn('green', '🌉 Build the bridge', () => window.dispatchEvent(new CustomEvent('bridge', { detail: 'number' })))]), ...(!wDone ? [] : [btn('green', '➗ Help build', () => window.dispatchEvent(new CustomEvent('ustreet', { detail: null }))), btn('paper', 'Visit', () => goTo('number'))])))));
  document.body.append(ov);
}
const runBridge = key => { busy = true; WBR.openBridge(key, HOOKS).then(async () => { if (WBR.bridgeDone('word') && !S.story.gramIntro) await WI.grammarIntro(HOOKS); if (key === 'word' && WBR.bridgeDone('word')) WI.syncWordIsle(true); }).finally(() => { busy = false; }); };
window.addEventListener('bridge', e => { if (busy || current) return; sfx('pop'); const k = e.detail || WBR.nextBridge(); if (!k) { pip('All the bridges are built! Visit the islands.', { hold: 3500 }); return; } runBridge(k); });
window.addEventListener('isle', e => { if (busy || current) return; sfx('pop'); const k = e.detail;
  if (k === 'nature' || k === 'number') return goTo(k);   // reached by Lines 3 and 4, not by a bridge
  if (ISLES[k] && ISLES[k].later) { (async () => { if (WALK.isOn()) await WALK.setOn(false); await visit(k, 1400, true); })(); pip(`That is ${ISLES[k].name}. Its old bridge is broken. Maybe one day…`, { hold: 4000 }); return; }   // west islands: nothing to build yet
  if (!WBR.bridgeDone(k)) return runBridge(k);
  goTo(k); });
async function goTo(k) {
  if (WALK.isOn() && k === 'home') { await WALK.recenter(); return; }   // walking: Town brings the camera back to her
  if (WALK.isOn()) await WALK.setOn(false);
  if (k !== 'home' && viewing === k) return;
  await visit(k, 1400, k !== 'home' && k !== 'nature' && k !== 'number' && !WBR.bridgeDone(k));
  if (k === 'word') pip(WBR.bridgeDone('word') ? 'Welcome to Word Island! Drag to look around. Tap 🔨 Builder Bob to build.' : 'That is Word Island. Build the bridge 🌉 to get there!', { hold: 4000 });
  else if (k === 'grammar') pip(WBR.bridgeDone('grammar') ? 'Grammar Isle! Tap a home on Grammar Street to help build it with grammar.' : 'That is Grammar Isle. Build the bridge 🌉 to get there!', { hold: 4000 });
  else if (k === 'number') pip('Number Isle! Tap a place to build it with math: times tables, sharing, capacity…', { hold: 4200 });
  else if (k === 'nature') pip('Nature Isle! Tap a place to build it with science: sounds, materials, float or sink…', { hold: 4200 });
}
const ISLE_TALK = { word: { houses: 'W-O-R-D! The first four houses spell WORD.', tower: 'A tower of books! Every word you learn is another book.', fountain: 'The ink pot! Every word starts with a little ink.', book: 'A giant open book. A new page every week!' },
  grammar: {} };
window.addEventListener('isletap', e => { if (busy || current) return; const { key, what } = e.detail; sfx('pop');
  if (what === 'workshop') return window.dispatchEvent(new Event('workshop'));
  let t = (ISLE_TALK[key] || {})[what]; if (typeof t === 'function') t = t(); if (t) pip(t, { hold: 3500 }); });
window.addEventListener('ustreet', e => { if (busy || current) return; if (FOCUS && !WBR.bridgeDone('number') && !NU.lineOpen() && !NU.placesDone()) { pip('First build the bridge to Number Isle! 🌉', { hold: 3000 }); window.dispatchEvent(new CustomEvent('bridge', { detail: 'number' })); return; } NU.openPlace(e.detail); audioInit(); sfx('whoosh'); hush(); openScreen(NU.AREA); });
window.addEventListener('nstreet', e => { if (busy || current) return; if (FOCUS && !WBR.bridgeDone('nature') && !NI.lineOpen() && !NI.placesDone()) { pip('First build the bridge to Nature Isle! 🌉', { hold: 3000 }); window.dispatchEvent(new CustomEvent('bridge', { detail: 'nature' })); return; } NI.openPlace(e.detail); audioInit(); sfx('whoosh'); hush(); openScreen(NI.AREA); });
window.addEventListener('gstreet', e => { if (busy || current) return; GS.openHome(e.detail); audioInit(); sfx('whoosh'); hush(); openScreen(GS.AREA); });
window.addEventListener('train-tap', async () => { if (busy || current) return; sfx('pop'); if (!WALK.isOn()) await WALK.setOn(true); WALK.rideTrain(); });   // ride the train (Walk mode)
window.addEventListener('wordisle', () => window.dispatchEvent(new CustomEvent('isle', { detail: 'word' })));
window.addEventListener('workshop', e => { if (busy || current) return; sfx('pop');
  if (!WBR.bridgeDone('word')) { pip('First build the bridge to Word Island!', { hold: 3000 }); return; }
  WI.syncWordIsle(true); busy = true; WI.openWorkshop(HOOKS, e.detail).finally(() => { busy = false; if (WALK.isOn()) WALK.recenter(); }); });

// test tools: station progress and opening/leaving a station
T.progressOf = progressOf; T.openArea = a => openArea(a); T.leaveArea = () => leaveArea(); T.openLamp = () => openLamp(); T.openDrills = k => openDrills(k); T.openExam = () => openExam(); T.openTestMenu = () => openTestMenu(); T.openStudy = p => openStudy(p); T.openTicket = () => openTicket(); T.addFin = (a, n) => { S.bricks['fin_' + a] = (S.bricks['fin_' + a] || 0) + n; save(); };
