// DEMO ONLY: the finished town. A made-up "Demo" player with every train line built and running, every island
// finished, the landmarks at full size and the lighthouse lamp lit. Uses its own save key (sed in the build), cloud off.
import './main.js';   // first, so the modules load in the same order as the live game (a different order broke the finals lists)
import { S, load, save } from './core.js';
import { SPELLING, SENTENCES, GRAMMAR, VOCAB } from './data.js';
import { WB_N } from './town3d.js';
import { HOODS } from './wordisle.js';
import { GHOMES } from './gramdata.js';
import { PLACES as NATURE } from './natureisle.js';
import { PLACES as NUMBER } from './numberisle.js';
import { devRail } from './rail.js';
import { DRILLS } from './drills.js';

// ?stage=1..4 shows the railway part way: 1 Line 1 only, 2 + Grammar Isle, 3 + Nature Isle, 4 (or none) everything, and the loop joins up
const STAGE = +(new URLSearchParams(location.search).get('stage') || 4);
load();
if (!S.demoMade || S.demoStage !== STAGE) {
  for (const k of ['rail', 'gs', 'ni', 'nu', 'drills']) delete S[k];
  const item = (id, box) => { S.items[id] = { c: box, w: 0, box, miss: [], t: Date.now() }; };
  Object.assign(S, { name: 'Demo', intro: true, toured: 1, coins: 800, demoMade: 1, demoStage: STAGE });
  Object.assign(S.story, { finale: 1, quests: 9, examIntro: 1, gramIntro: 1, homeIntro2: 1, lookIntro: 1, shopsBack: 1, town100: 1, walkIntro: 1, wiIntro: 1, wordIsle3: 1 });
  S.storm.won = 1; S.storm.runs = 3; S.storm.best = 30;
  SPELLING.forEach(s => item('sp:' + s.w, 3));
  SENTENCES.forEach(s => ['sb:', 'sf:', 'sm:'].forEach(p => item(p + s.id, 1)));
  VOCAB.forEach(v => item('lib:' + v.w, 1)); SENTENCES.forEach(s => item('use:' + s.id, 1));
  for (let i = 0; i < 34; i++) item('lib:dev' + i, 1);
  Object.keys(GRAMMAR).forEach(L => { for (let i = 0; i < 6; i++) item('g' + L + ':' + i, 1); });
  for (let i = 0; i < 12; i++) item('fix:dev' + i, 1);
  Object.assign(S.bricks, { train: 45, science: 36, detective: 30 }); ['num', 'add', 'story', 'len', 'mass', 'miss'].forEach(k => { S.bricks['m_' + k] = 8; });
  S.wb = { marks: 'g'.repeat(WB_N) }; S.gb = { marks: 'g'.repeat(WB_N) };
  const wi = S.wi = { ok: {}, parts: {}, decor: {}, land: {}, read: {}, v2: 1 };
  HOODS.forEach(H => { wi.land[H.lesson] = 1; wi.read[H.lesson] = 1; H.buildings.forEach(B => B.parts.forEach(w => { wi.parts[w] = 1; wi.ok[w] = 2; })); (H.decor || []).forEach(D => { wi.decor[D.w] = 1; wi.ok[D.w] = 2; }); });
  wi.deliver = Math.max(...HOODS.map(H => H.lesson));
  devRail('open');
  S.gs = { h: {}, pend: [] }; S.ni = { h: {}, pend: [] }; S.nu = { h: {}, pend: [] };
  if (STAGE >= 2) { S.rail.l2 = 1; GHOMES.forEach(G => { S.gs.h[G.L] = 2; }); }
  if (STAGE >= 3) { S.ni.open = 1; NATURE.forEach(P => { S.ni.h[P.id] = 2; }); }
  if (STAGE >= 4) { S.nu.open = 1; NUMBER.forEach(P => { S.nu.h[P.id] = 2; }); }   // the loop's last stretch is laid when the town loads
  S.home = { rooms: {}, bag: [], seq: 1, rev: 1, keys: ['study', 'craft', 'greenhouse', 'clock'].slice(0, STAGE) };
  S.lamp = { runs: 3, best: 20, lit: STAGE >= 4 ? 1 : 0, fest: 0 };
  S.drills = {}; for (const k of ['word', 'grammar', 'nature', 'number']) { S.drills[k] = { best: {}, runs: 3 }; (DRILLS[k] || []).forEach(d => { S.drills[k].best[d.id] = 3; }); }
  save();
}
