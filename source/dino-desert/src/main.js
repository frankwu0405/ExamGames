// Dino Valley: The Desert King. One page: the Raid opening, the world map, and the stops.
// Test links: ?raid replays the opening, ?map goes straight to the map, ?stop=b1 starts that stop, ?auto plays by itself
// (?auto=wrong loses, ?auto=mix alternates). ?fresh ignores the save (nothing is written either).
import { loadModels } from './engine/dino.js';
import { loadRider } from './engine/rider.js';
import { sound } from './engine/sound.js';
import { h, Q, card, fade, NOGL } from './engine/core.js';
import { load, save, ranger, fresh } from './save.js';
import { showMap, hideMap, REGIONS } from './map.js';
import { runFight, rideOff, leaveFight } from './fight.js';
import { runRaid } from './raid.js';
import { ask } from './qbox.js';
import { BANK } from './bank.js';

// ?qtest shows the question box alone, one of each kind in turn (?qtest=match for one kind, &hard for the hard versions).
async function qtest() {
  document.body.classList.add('qtest'); const k = Q.get('qtest'); const items = BANK.filter(it => !k || it.k === k);
  for (let i = 0; ; i = (i + 1) % items.length) { const ok = await ask({ item: items[i], hard: Q.has('hard') }); if (!ok) i--; }
}

const FRESH = Q.has('fresh');
const sv = FRESH ? fresh() : load();
const keep = () => { if (!FRESH) save(sv); };
window.__desert = sv;

function toMap() { leaveFight(); showMap(sv, { onPlay: ({ stop }) => playStop(stop), onRaid: () => { hideMap(); raid(); }, onChange: () => { keep(); toMap(); } }); }

function raid() { runRaid({ name: ranger(), onDone: () => { sv.raid = true; keep(); fade(async () => toMap()); } }); }

function findStop(id) { for (const r of REGIONS) for (const s of r.stops) if (s.id === id) return s; return null; }
async function playStop(stop, again) {
  hideMap(); const rec = sv.stops[stop.id] || (sv.stops[stop.id] = { won: false, tries: 0 });
  await runFight({ near: !!again, stage: sv.dash.stage, growth: sv.dash.growth, reveal: !rec.won, ask: () => ({ unit: stop.unit, hard: sv.hard }),
    onWin: async ({ stage, growth }) => { const first = !rec.won; rec.won = true; rec.at = Date.now(); sv.dash = { stage, growth }; keep();
      await card({ kick: stop.name, title: first ? 'Stop won!' : 'Won again!', text: first ? 'Scar is beaten, and Dash grew. The next stops on the map open in the next update.' : 'Dash beat Scar again.', go: 'To the map' });
      fade(async () => toMap()); },
    onLose: async () => { rec.tries++; keep();
      const back = h('button', { class: 'go ghost', onclick: () => { document.querySelector('.start').remove(); fade(async () => toMap()); } }, 'Map');
      await card({ kick: 'Scar won this time', title: 'Dash was taken!', text: 'Scar dragged Dash off to the King’s cages. Read each question slowly, and try again.', go: 'Try again', extra: back });
      fade(async () => playStop(stop, true)); } });
  await card({ kick: 'The Red Badlands · ' + stop.name, title: again ? 'Round two' : 'Into the desert', text: again ? 'Scar’s camp is just ahead. This time, win!' : 'Something huge left tracks in the sand. Ride Dash and follow them.', go: 'Ride!' });
  sound('start'); rideOff();
}

(async () => {
  const loading = h('div', { class: 'loading' }, h('b', {}, 'The Desert King'), h('span', {}, 'Loading…')); document.body.append(loading);
  await loadModels(); await loadRider(); loading.remove();
  if (NOGL && !Q.has('map') && !Q.has('qtest')) await card({ kick: 'Heads up', title: 'No 3D here', text: 'This browser can’t draw the 3D desert. Try another browser, or turn on hardware acceleration. The map still works.', go: 'Open the map' });
  if (Q.has('qtest')) return qtest();
  if (NOGL) return toMap();
  if (Q.get('stop')) { const s = findStop(Q.get('stop')); if (s) return playStop(s); }
  if (Q.has('raid') || (!sv.raid && !Q.has('map'))) return raid();
  toMap();
})();
