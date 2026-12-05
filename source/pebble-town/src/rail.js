// THE RAILWAY — Line 1: Pebble Town ↔ Word Island.
// Word Island's residents walk the long bridge to town, so Mayor Pebble calls a meeting: let's build a railway!
// Three shops each make their own part, with this term's lessons (2 good rounds each, 2★ or better):
//   Detective's Office finds the way across the sea → the track is laid to a platform on Word Island
//   Sign Shop paints the station signs · Library prints the timetable and tickets.
// When all three are done Jay drives the first train, residents ride it into town, and the Study at home opens.
// The town's own Train Station is the railway's station; its old loop track becomes the start of the line.
import { S, save, h, sfx, pip, wait, confetti, giveCoins } from './core.js';
import { T, setTrainRoute, trainRunning, overview, trainBoard } from './town3d.js';
import * as F from './folk.js';
import { talk, talkEnd } from './story.js';
import * as WBR from './wordbridge.js';
import * as WI from './wordisle.js';
import * as HOME from './home.js';

export const NEED = 2;
export const JOBS = [
  { area: 'detective', icon: '🔎', shop: 'Detective’s Office', job: 'Find the way across the sea', part: 'track', done: 'The detectives found the way! Builder Bob’s crew laid the track.' },
  { area: 'signs', icon: '🪧', shop: 'Sign Shop', job: 'Paint the station signs', part: 'signs', done: 'New station signs! TO WORD ISLAND and WORD ISLAND.' },
  { area: 'library', icon: '📚', shop: 'Library', job: 'Print the timetable and tickets', part: 'board', done: 'The timetable and the ticket booth are ready!' },
];
const st = () => (S.rail = S.rail || { jobs: {} });
// While the town builds the railway, only the shops helping with the current section are open (Frank, Dec 5).
// Line 1 (Word Island): Detective's Office, Sign Shop, Library. The next sections add their own shops here.
// The Train Station is for riding the train; the Lighthouse and home are always open.
const SECTIONS = [{ key: 'word', areas: ['detective', 'signs', 'library'] }];
export const openShops = () => SECTIONS[0].areas;
export const shopLocked = area => met() && !isOpen() && area !== 'train' && area !== 'storm' && area !== 'home' && !openShops().includes(area);   // until the next section is planned, everything reopens when Line 1 opens
T.shopLocked = shopLocked;
export const met = () => !!st().met;
export const isOpen = () => !!st().open;
const jobsDone = () => JOBS.filter(J => (st().jobs[J.area] || 0) >= NEED).length;
export const canMeet = () => !met() && !!(S.story && S.story.finale) && WBR.bridgeDone('word') && WI.letterRead(12) && WI.homeOf(12);   // Kay lives on Word Island

// ---------------------------------------------------------------- the 3D parts (built once, hidden until their job is done)
const V = (x, y, z) => new T.THREE.Vector3(x, y, z);
let P = null;   // { route, track, signs, board, platformAt, stationAt }
function build() {
  if (P) return P; const { THREE } = T, SP = T.SP, I = T.ISLES.word;
  const zT = -13.2 * SP, x0 = 1.5 * SP, x1 = 17.5 * SP;
  I.group.updateMatrixWorld(true);
  const end = I.group.localToWorld(V(-10.5, 0.06, -5.8));      // the platform on Word Island's west coast, north of the bridge gate
  const line = new THREE.LineCurve3(V(x0, 0.66, zT), V(x1, 0.66, zT));
  const spur = new THREE.QuadraticBezierCurve3(V(x1, 0.66, zT), V(x1 + (end.x - x1) * 0.5, 0.5, zT + 0.3), end);
  const route = new THREE.CurvePath(); route.add(line); route.add(spur);
  // the track over the sea: sleepers, two rails, and posts underneath
  const track = new THREE.Group(); track.visible = false; T.scene.add(track); const tb = T.builder(track);
  const L = spur.getLength(), n = Math.ceil(L / 0.7); let prev = null;
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = spur.getPointAt(u), tg = spur.getTangentAt(u), yaw = Math.atan2(-tg.z, tg.x), nx = -tg.z, nz = tg.x;
    if (i) tb.box(0.18, 0.08, 1.4, 0x8A5A3B, p.x, p.y, p.z, { ry: yaw, line: 0 });
    if (prev) for (const s of [-0.5, 0.5]) { const a = prev.clone().add(V(nx * s, 0.08, nz * s)), b = p.clone().add(V(nx * s, 0.08, nz * s)), m = a.clone().add(b).multiplyScalar(0.5);
      tb.box(a.distanceTo(b) + 0.02, 0.1, 0.1, 0x8D8D99, m.x, m.y, m.z, { ry: yaw, line: 0 }); }
    if (i % 6 === 3 && u < 0.92) for (const s of [-0.62, 0.62]) tb.box(0.2, 2.4, 0.2, 0x6B4A33, p.x + nx * s, p.y - 1.25, p.z + nz * s, { line: 0.02 });
    prev = p;
  }
  // the platform beside the end of the line
  const pg = new THREE.Group(); const tg = spur.getTangentAt(1), yawE = Math.atan2(-tg.z, tg.x); pg.position.copy(end); pg.rotation.y = yawE; track.add(pg); const pb = T.builder(pg);
  pb.box(3.6, 0.28, 1.5, 0xD9CFBF, -1.6, -0.02, -1.35); pb.box(3.6, 0.06, 0.18, 0xFFC94A, -1.6, 0.14, -0.68, { line: 0 });
  pb.box(0.6, 0.1, 1.6, 0x8A5A3B, 0.2, -0.02, 0, { line: 0.02 });   // buffer stop
  pb.box(0.2, 0.6, 1.4, 0xEF5B4C, 0.45, 0.3, 0);
  // the Sign Shop's part: a sign in town by the station track, and the station name on the platform
  const signs = new THREE.Group(); signs.visible = false; T.scene.add(signs); const sb = T.builder(signs);
  const townSign = T.isleSign('TO WORD ISLAND →', 2.9, 0.55); townSign.position.set(19, 1.95, zT + 2.2); signs.add(townSign);
  sb.box(0.12, 1.9, 0.12, 0x8A5A3B, townSign.position.x - 1.52, 0.95 + 0.6, townSign.position.z - 0.04); sb.box(0.12, 1.9, 0.12, 0x8A5A3B, townSign.position.x + 1.52, 0.95 + 0.6, townSign.position.z - 0.04);
  const isleBoard = new THREE.Group(); isleBoard.position.copy(end); isleBoard.rotation.y = yawE; signs.add(isleBoard); const ib = T.builder(isleBoard);
  const nm = T.isleSign('WORD ISLAND', 2.6, 0.55); nm.position.set(-1.6, 2.1, -2.0); isleBoard.add(nm);
  ib.box(0.12, 2.2, 0.12, 0x8A5A3B, -2.85, 1.1, -2.06); ib.box(0.12, 2.2, 0.12, 0x8A5A3B, -0.35, 1.1, -2.06);
  // the Library's part: a timetable board and a little ticket booth on the platform
  const board = new THREE.Group(); board.position.copy(end); board.rotation.y = yawE; T.scene.add(board); board.visible = false; const bb = T.builder(board);
  bb.box(1.1, 0.8, 0.08, 0xFFFDF4, -3.0, 1.15, -1.9); for (let r = 0; r < 3; r++) bb.box(0.8, 0.06, 0.02, 0x2E2A4F, -3.0, 1.35 - r * 0.2, -1.85, { line: 0 });
  bb.box(0.1, 1.2, 0.1, 0x8A5A3B, -3.0, 0.5, -1.95);
  bb.box(1.0, 1.3, 0.9, 0x4FB3D9, -0.5, 0.65, -1.5); bb.box(1.2, 0.14, 1.1, 0xEF5B4C, -0.5, 1.37, -1.5); bb.box(0.5, 0.35, 0.04, 0xBFE6F5, -0.5, 0.85, -1.04, { line: 0.01 });
  P = { route, track, signs, board, end, stationAt: nearWalk(x0 - 0.6, zT + 1.6), platformAt: null };   // on the platform
  // Walk mode: the ticket booth, the timetable and the sign posts are solid
  { const c = pg.localToWorld(V(-1.6, 0, -1.35)); (T.walkPads = T.walkPads || []).push({ x: c.x, z: c.z, yaw: yawE, hw: 2.4, hd: 1.7, y: end.y + 0.24 }); }   // the platform can be walked on
  track.updateMatrixWorld(true); for (const [x, z, r] of [[-0.5, -1.5, 0.8], [-3.0, -1.95, 0.4], [-2.85, -2.06, 0.3], [-0.35, -2.06, 0.3]]) { const w = pg.localToWorld(V(x, 0, z)); T.walkObs.push({ key: 'word', x: w.x - I.pos.x, z: w.z - I.pos.z, r }); }
  { const q = pg.localToWorld(V(-1.6, 0, -1.1)); P.platformAt = [q.x, q.z]; }   // waiting spot on the platform, beside the track
  return P;
}
T.railDbg = () => P && { track: P.track.visible, kids: P.track.children.length, vis: P.track.children.filter(m => m.visible).length, inScene: !!P.track.parent };
// the nearest walkable spot to (x, z)
function nearWalk(x, z) { if (!T.walkY || T.walkY(x, z) != null) return [x, z]; for (let r = 0.4; r < 4; r += 0.4) for (let a = 0; a < 6.28; a += 0.5) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (T.walkY(px, pz) != null) return [px, pz]; } return [x, z]; }
// someone is always on the train
let rider = null; function passenger() { if (rider) return; rider = F.person(0x7A5BA6, 'hat', 0, 0.9).g; trainBoard(rider); }
const PART = { track: () => P.track, signs: () => P.signs, board: () => P.board };

// on load: show what is built; the train runs the whole line once it is open
export function sync() {
  if (!met()) return; build();
  for (const J of JOBS) PART[J.part]().visible = (st().jobs[J.area] || 0) >= NEED;
  if (isOpen()) { setTrainRoute(P.route); trainRunning(true); passenger(); if (!HOME.hasKey('study')) HOME.awardKey('study'); }
}
export const railStops = () => isOpen() && P ? { platform: P.platformAt, station: P.stationAt } : null;
T.railStops = railStops;   // Word Island residents ride the train once the line is open

// ---------------------------------------------------------------- the meeting
export async function meeting(hooks) {
  st().met = 1; save(); build(); hooks.hud(false);
  const I = T.ISLES.word, b = T.BR.word, mid = b.point(0.5);
  await T.fly(mid.clone().add(V(-6, 9, 16)), mid.clone().add(V(0, -1, 0)), 1800);
  await talk('mayor', 'Look at our friends from Word Island. They walk ALL the way over the long bridge to get to town!');
  await talk('pip', 'Kay walks all the way to the Market. It takes so long!');
  await talk('mayor', 'I have an idea. Let’s build a RAILWAY from our Train Station to Word Island!');
  const mid2 = P.route.getPointAt(0.7); await T.fly(mid2.clone().add(V(-4, 22, 26)), mid2.clone(), 1500);   // the sea between the station and Word Island
  await talk('mayor', 'Three shops in town will help. Each one makes its own part.');
  await talk('mayor', '🔎 The Detective’s Office will find the way across the sea. 🪧 The Sign Shop will paint the station signs. 📚 The Library will print the timetable and tickets.');
  await talk('pip', `${S.name}, practise this term’s lessons at those three shops. Tap 🚂 Railway at the top to see the jobs!`);
  talkEnd(); await overview(1200); hooks.hud(true);
}

// ---------------------------------------------------------------- a finished round at a shop counts for its job
export function roundDone(area, stars, shelf) {
  if (!met() || isOpen() || shelf || stars < 2) return; const J = JOBS.find(j => j.area === area); if (!J) return;
  const s = st(), n = s.jobs[area] || 0; if (n >= NEED) return; s.jobs[area] = n + 1; if (n + 1 >= NEED) s.pending = area; save();
}
export function stillToDo() { const left = JOBS.filter(J => (st().jobs[J.area] || 0) < NEED).map(J => `${J.icon} ${J.shop} (${st().jobs[J.area] || 0}/${NEED})`);
  return left.length ? `The railway is not ready yet. Still to do: ${left.join(', ')}. A good round is 2★ or more!` : 'The railway is almost ready!'; }
export function jobLine(area) { const n = st().jobs[area] || 0; return isOpen() ? '' : n >= NEED ? '🚂 ✓' : `🚂 ${n}/${NEED}`; }
export function roundNote(area) { const J = JOBS.find(j => j.area === area); if (!J || !met() || isOpen()) return ''; const n = st().jobs[area] || 0;
  return n >= NEED ? '' : `🚂 Railway job: ${J.job.toLowerCase()} (${n}/${NEED} rounds)`; }

// back in town after a round: show the new part going up; the line opens when all three are done
export async function showPending(hooks) {
  const s = st(); if (!met() || isOpen()) return false; build();
  if (!s.pending) { if (jobsDone() === JOBS.length) { await opening(hooks); return true; } return false; }   // all done but the opening was missed (app closed): open now
  const J = JOBS.find(j => j.area === s.pending); delete s.pending; save(); if (!J) return false;
  hooks.hud(false); const part = PART[J.part](), at = J.part === 'signs' ? P.signs.children[0].position.clone() : P.end.clone();
  await T.fly(at.clone().add(V(-9, 9, 13)), at.clone(), 1500);
  if (J.part === 'track') await layTrack(); else { part.visible = true; sfx('build'); T.sparkles(at.x, at.y + 1.5, at.z, 26); }
  sfx('great'); await pip(`${J.icon} ${J.done}`, { mood: 'happy', hold: 3200 }); await wait(1200);
  if (jobsDone() === JOBS.length) await opening(hooks); else { await overview(1200); hooks.hud(true); }
  return true;
}
async function layTrack() {   // the crew lays the track out over the sea, a stretch at a time
  const kids = P.track.children.slice(); kids.forEach(m => m.visible = false); P.track.visible = true; sfx('hammer');
  const per = Math.max(1, Math.ceil(kids.length / 40));
  for (let i = 0; i < kids.length; i += per) { for (let k = i; k < i + per && k < kids.length; k++) kids[k].visible = true; if (i % (per * 8) === 0) sfx('build'); await wait(45); }
  const e = P.end; T.dust(e.x, e.y + 0.2, e.z, 20);
}
async function opening(hooks) {
  HOME.awardKey('study'); giveCoins(20); st().open = 1; save(); setTrainRoute(P.route); trainRunning(true); passenger();
  const e = P.end; await T.fly(e.clone().add(V(-12, 10, 16)), e.clone(), 1600);
  sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 90);
  await talk('mayor', 'The railway is OPEN! Jay will drive the train between Pebble Town and Word Island.');
  await talk('pip', `Choo choo! Our friends can ride the train to town. You can too, ${S.name}: tap the train to ride it!`);
  await talk('mayor', `Thank you, ${S.name}! Here is a key for you: the Study in your house is open now. 📚`);
  talkEnd(); await overview(1400); hooks.hud(true);
}

// ---------------------------------------------------------------- the checklist (top-left chip and the mission panel)
export function chip() { return met() && !isOpen() ? `🚂 Railway ${jobsDone()}/${JOBS.length}` : null; }
export function checklist(go) {
  if (!met() || isOpen()) return null;
  return h('div', { class: 'rail-list' }, h('h3', { style: { margin: '0 0 6px' } }, '🚂 The railway to Word Island'),
    ...JOBS.map(J => { const n = Math.min(NEED, st().jobs[J.area] || 0), ok = n >= NEED;
      return h('div', { class: 'rail-job' + (ok ? ' done' : '') }, h('span', { class: 'rail-ic' }, J.icon),
        h('div', { class: 'rail-txt' }, h('b', {}, J.shop), h('small', {}, ok ? '✓ ' + J.job : `${J.job} · ${n}/${NEED} good rounds`)),
        ok ? '' : h('button', { class: 'btn small green', onclick: e => { const ov = e.target.closest('.overlay'); if (ov) ov.remove(); go(J.area); } }, 'Go')); }),
    h('p', { style: { margin: '6px 0 0', fontSize: '15px', opacity: .8 } }, 'A good round = 2★ or more with this term’s lessons.'));
}

// test tools
export function devRail(step) { const s = st(); if (step === 'meet') { s.met = 1; return; } s.met = 1; const J = JOBS.find(j => (s.jobs[j.area] || 0) < NEED); if (J) { s.jobs[J.area] = NEED; s.pending = J.area; } }
