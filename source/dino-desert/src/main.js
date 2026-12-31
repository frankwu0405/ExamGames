// Dino Valley: The Desert King. One page: the landing fight, the half-circle map, and the ride area of each layer.
// The Raid itself now happens inside the valley game (see src/valley/addon.js).
// Test links: ?sky replays the map unrolling and the sky view, ?map goes straight to the map, ?landing replays the landing fight, ?layer=1 rides into a layer, ?auto plays by itself
// (?auto=wrong loses, ?auto=mix alternates). ?fresh ignores the save (nothing is written either). ?demo (with ?fresh) fakes some progress.
import { loadModels } from './engine/dino.js';
import { loadRider } from './engine/rider.js';
import { sound } from './engine/sound.js';
import { h, Q, card, fade, NOGL } from './engine/core.js';
import { load, save, ranger, fresh } from './save.js';
import { showMap, hideMap } from './map.js';
import { LAYERS, reveal, ensureLayer } from './world.js';
import { runFight, rideOff, leaveFight } from './fight.js';
import { runLayer } from './layer.js';
import { ask, POOLS, onAnswer, answerText } from './qbox.js';
import { unrollMap, skyView } from './opening.js';
import { openExam } from './exam/exam.js';

// ?qtest shows the question box alone, going through the finals questions (?qtest=reading|science|words|maths for one subject, &hard for the hard versions, &kind=passage|build|steps|type for one kind).
async function qtest() {
  document.body.classList.add('qtest'); const k = Q.get('qtest'), only = Q.get('kind'); // &kind=passage|build|steps|type… shows only that kind
  const items = (POOLS[k] || POOLS.all).filter(it => !only || it.gen || (it.vs || []).some(v => typeof v === 'function' || v.k === only || (only === 'passage' && v.passage)));
  for (let i = 0; ; i = (i + 1) % items.length) { const ok = await ask({ item: items[(Math.random() * items.length) | 0], hard: Q.has('hard'), only }); }
}

const FRESH = Q.has('fresh');
const sv = FRESH ? fresh() : load();
if (FRESH && Q.has('demo')) { sv.raid = sv.landing = true; const s = ensureLayer(sv, 1); s.beaten = 2; for (const a of [175, 150, 125, 100]) reveal(sv, 1, a); s.cages = []; sv.pos = { n: 1, a: 104, f: .55 }; }
const keep = () => { if (!FRESH && !sv.__noSave) save(sv); };
// every answer counts; a miss is kept (newest first, last 40) so the grown-ups' settings can show what Lemon gets wrong (Dec 25 playtest)
onAnswer(({ ok, it, v, given }) => { const st = sv.qstats = sv.qstats || { right: 0, wrong: 0 }; if (ok) st.right++; else st.wrong++;
  if (!ok && given !== '(auto)') { sv.misses = sv.misses || []; sv.misses.unshift({ t: Date.now(), s: v.s || it.s, tp: it.tp || '', q: String(v.q || '').slice(0, 140), a: answerText(v).slice(0, 80), given: String(given).slice(0, 60) }); sv.misses.length = Math.min(sv.misses.length, 40); }
  keep(); });
window.__desert = sv;

function toMap() { leaveFight(); showMap(sv, { onLanding: () => landing(), onRide: L => ride(L), onPalace: () => ride(LAYERS[3], true), onExam: () => exam(), onSave: keep, onChange: () => { keep(); toMap(); } }); }
// Old Quill's tent: the mock exam, out of 100 like the real paper (Frank, 25 Dec). ?exam opens it (?exam=en|ma|sci for one paper).
function exam(direct) { openExam(sv, keep, { who: ranger() || 'Lemon', direct, onClose: () => toMap() }); }

// The landing: the first battle on the sand flats. A raider (Scar) attacks; the King is not shown (Frank, 15 Dec).
// The first win drops the King's map, and the map screen opens only after that. Tops rides along only once he's been freed.
async function landing(again) {
  hideMap(); const rec = sv.landingTries = sv.landingTries || 0, hasMap = !!sv.landing, tops = (sv.freed || []).includes('tops');
  await runFight({ near: !!again, stage: sv.dash.stage, growth: sv.dash.growth, reveal: false, mapDrop: !hasMap, tops, ranger: ranger() || 'You', ask: () => ({ unit: 'reading', hard: sv.hard }),
    onWin: async ({ stage, growth }) => { const first = !sv.landing; sv.landing = true; sv.dash = { stage, growth }; reveal(sv, 1, LAYERS[0].enter); keep();
      await card({ kick: 'The sand flats', title: first ? 'You found the King\u2019s map!' : 'Won again!', text: first ? 'The raider is beaten and Dash grew. He was carrying a map of the King\u2019s kingdom, and every dino the King took is somewhere on it.' : 'Dash beat the raider again.', go: first ? 'Open the map' : 'To the map' });
      if (first) return mapIntro(); fade(async () => toMap()); },
    onLose: async () => { sv.landingTries = rec + 1; keep();
      const back = hasMap ? h('button', { class: 'go ghost', onclick: () => { document.querySelector('.start').remove(); fade(async () => toMap()); } }, 'Map')
        : h('button', { class: 'go ghost', onclick: () => { location.href = '../'; } }, 'Back to the island');
      await card({ kick: 'The raider won this time', title: 'Dash was taken!', text: 'The raider dragged Dash off to the King\u2019s cages. Read each question slowly, and try again.', go: 'Try again', extra: back });
      fade(async () => landing(true)); } });
  await card({ kick: 'The sand flats', title: again ? 'Round two' : 'Into the desert', text: again ? 'The raider is waiting on the sand. This time, win!' : 'You and Dash are on the sand. Giant tracks lead away from the island. Follow them, and stay close.', go: 'Ride!' });
  sound('start'); rideOff();
}

// After the first win (O4): the King's map unrolls, then the sky view over the whole kingdom, then the map screen.
async function mapIntro() {
  leaveFight(); showMap(sv, {}); const svg = document.querySelector('.map .mwrap svg'), copy = svg ? svg.cloneNode(true) : null; hideMap();
  await unrollMap(copy, 'Dash');
  if (!NOGL) { let sky; await fade(async () => { sky = skyView(); }, 500); await sky; }
  sv.seenSky = true; keep(); fade(async () => toMap(), 600);
}

// Riding in a layer: the open ride area (strays, cages, the fort). Comes back to the map when you leave.
async function ride(L, palace) { hideMap(); leaveFight(); await runLayer(L, sv, { save: keep, palace, onLeave: () => fade(async () => toMap()), onNext: L2 => fade(async () => ride(L2)) }); }

(async () => {
  const loading = h('div', { class: 'loading' }, h('b', {}, 'The Desert King'), h('span', {}, 'Loading…')); document.body.append(loading);
  await loadModels(); await loadRider(); loading.remove();
  if (NOGL && !Q.has('map') && !Q.has('qtest')) await card({ kick: 'Heads up', title: 'No 3D here', text: 'This browser can’t draw the 3D desert. Try another browser, or turn on hardware acceleration. The map still works.', go: 'Open the map' });
  if (Q.has('qtest')) return qtest();
  if (Q.has('exam')) { toMap(); return exam(Q.get('exam')); }
  if (Q.has('sky')) return mapIntro(); // test link: the map unrolling and the sky view
  if (NOGL) return toMap();
  if (Q.has('landing')) return landing();
  if (Q.get('layer')) { const L = LAYERS[+Q.get('layer') - 1]; if (L) return ride(L); }
  // test copy only: ?palace jumps straight into the King's Palace fight with a made-up save (all four bosses beaten, Brick, Spike, Bo and Tops along,
  // Dash grown), and ?palace=titan skips to the Titan King round. Nothing is saved (Frank, 31 Dec: "I need quick access to the final stage")
  if (__TEST__ && Q.has('palace')) { const t = fresh(); Object.assign(t, { raid: true, landing: true, seenSky: true, dash: { stage: 'Adult', growth: .5 }, freed: ['tops', 'brick', 'spike', 'bo', 'grandpa'] });
    for (const L of LAYERS) { const s = ensureLayer(t, L.n); s.boss = true; s.bossBeaten = true; s.seen = true; s.beaten = 5; }
    t.pos = { n: 4, a: LAYERS[3].fort + 6, f: .7 }; Object.keys(sv).forEach(k => delete sv[k]); Object.assign(sv, t); sv.__noSave = true;
    hideMap(); leaveFight(); return runLayer(LAYERS[3], sv, { save: () => { }, palace: { titan: Q.get('palace') === 'titan' }, onLeave: () => fade(async () => toMap()), onNext: L2 => fade(async () => ride(L2)) }); }
  // the landing fight is on the map for whenever Lemon wants it; nothing has to be won first (Frank, 28 Dec)
  toMap();
})();
