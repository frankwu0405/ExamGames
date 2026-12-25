// THE RAILWAY — Line 1: Pebble Town ↔ Word Island.
// Word Island's residents walk the long bridge to town, so Mayor Pebble calls a meeting: let's build a railway!
// Three shops each make their own part, with this term's lessons (2 good rounds each, 2★ or better):
//   Detective's Office finds the way across the sea → the track is laid to a platform on Word Island
//   Sign Shop paints the station signs · Library prints the timetable and tickets.
// When all three are done Jay drives the first train, residents ride it into town, and the Study at home opens.
// The town's own Train Station is the railway's station; its old loop track becomes the start of the line.
import { S, save, h, sfx, pip, wait, confetti, giveCoins } from './core.js';
import { T, setTrainRoute, trainRunning, overview, trainBoard, trainAlight, trainStop, isleGrow } from './town3d.js';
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
// Frank, Dec 5: once the line is open, the mainland shops closed until they reopened before the finals with a new story.
// Finals plan (Dec 25): that time is now. Once Line 1 is open every shop is open again (Central Station); while Line 1 is
// still being built, only its three helper shops are open.
// Finals plan (Frank chose: finals practice finishes her unfinished midterm buildings): a shop whose building isn't
// finished yet stays open while Line 1 is built, so she can finish it (e.g. the Bridge). shell.js sets the test.
let unfinished = () => false; export const setUnfinished = f => { unfinished = f; };
export const shopLocked = area => met() && !isOpen() && area !== 'train' && area !== 'storm' && area !== 'home' && !openShops().includes(area) && !unfinished(area);
export const closedLine = name => `${name} is closed for now. It will help with a later part of the railway!`;
T.shopLocked = shopLocked;
export const met = () => !!st().met;
export const isOpen = () => !!st().open;
export const l2Open = () => !!st().l2;
const jobsDone = () => JOBS.filter(J => (st().jobs[J.area] || 0) >= NEED).length;
export const canMeet = () => !met() && !!(S.story && S.story.finale) && WBR.bridgeDone('word') && WI.letterRead(12) && WI.homeOf(12);   // Kay lives on Word Island

// ---------------------------------------------------------------- the 3D parts (built once, hidden until their job is done)
const V = (x, y, z) => new T.THREE.Vector3(x, y, z);
let P = null;   // { route, track, signs, board, platformAt, stationAt }
function build() {
  if (P) return P; const { THREE } = T, SP = T.SP, I = T.ISLES.word;
  const zT = -13.2 * SP, x0 = 6 * SP, x1 = 17.5 * SP;   // the train stops with its wagons beside the town platform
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
  canopy(pb, -1.6, -1.35, 3.8, 1.5);
  pb.box(1.2, 0.12, 0.42, 0x8A5A3B, -2.4, 0.55, -1.85); pb.box(0.1, 0.4, 0.38, 0x8A5A3B, -2.9, 0.33, -1.85); pb.box(0.1, 0.4, 0.38, 0x8A5A3B, -1.9, 0.33, -1.85);   // bench
  // the town station: a proper platform with a canopy along the track, where the train waits
  const tY = T.Y0, tp = { x: 4.4, z: zT + 1.38, hw: 3.4, hd: 0.72 };
  tb.box(tp.hw * 2, 0.34, tp.hd * 2, 0xD9CFBF, tp.x, tY + 0.13, tp.z); tb.box(tp.hw * 2, 0.06, 0.18, 0xFFC94A, tp.x, tY + 0.32, tp.z - tp.hd + 0.12, { line: 0 });
  canopy(tb, tp.x, tp.z, tp.hw * 2 - 0.4, tp.hd * 2, tY + 0.3, 0);
  tb.box(1.2, 0.12, 0.42, 0x8A5A3B, 2.6, tY + 0.85, tp.z + 0.35); tb.box(0.1, 0.4, 0.38, 0x8A5A3B, 2.1, tY + 0.63, tp.z + 0.35); tb.box(0.1, 0.4, 0.38, 0x8A5A3B, 3.1, tY + 0.63, tp.z + 0.35);
  tb.cyl(0.07, 0.08, 2.0, 0x2E2A4F, 7.4, tY + 1.3, tp.z + 0.4, { line: 0.02 }); tb.ball(0.2, 0xFFE9A0, 7.4, tY + 2.4, tp.z + 0.4, { line: 0.02 });   // lamp
  (T.walkPads = T.walkPads || []).push({ x: tp.x, z: tp.z, yaw: 0, hw: tp.hw, hd: tp.hd, y: tY + 0.3 });
  // the Sign Shop's part: a sign in town by the station track, and the station name on the platform
  const signs = new THREE.Group(); signs.visible = false; T.scene.add(signs); const sb = T.builder(signs);
  const townSign = T.isleSign('TO WORD ISLAND →', 2.9, 0.55); townSign.position.set(19, 1.95, zT + 2.2); signs.add(townSign);
  sb.box(0.12, 1.9, 0.12, 0x8A5A3B, townSign.position.x - 1.52, 0.95 + 0.6, townSign.position.z - 0.04); sb.box(0.12, 1.9, 0.12, 0x8A5A3B, townSign.position.x + 1.52, 0.95 + 0.6, townSign.position.z - 0.04);
  const isleBoard = new THREE.Group(); isleBoard.position.copy(end); isleBoard.rotation.y = yawE; signs.add(isleBoard); const ib = T.builder(isleBoard);
  const nm = T.isleSign('WORD ISLAND', 2.6, 0.55); nm.position.set(-1.6, 2.95, -2.06); isleBoard.add(nm);   // on top of the canopy
  const tn = T.isleSign('PEBBLE TOWN', 2.6, 0.55); tn.position.set(4.4, T.Y0 + 3.25, zT + 1.38 + 0.72); signs.add(tn);
  // the Library's part: a timetable board and a little ticket booth on the platform
  const board = new THREE.Group(); board.position.copy(end); board.rotation.y = yawE; T.scene.add(board); board.visible = false; const bb = T.builder(board);
  bb.box(1.1, 0.8, 0.08, 0xFFFDF4, -3.0, 1.15, -1.9); for (let r = 0; r < 3; r++) bb.box(0.8, 0.06, 0.02, 0x2E2A4F, -3.0, 1.35 - r * 0.2, -1.85, { line: 0 });
  bb.box(0.1, 1.2, 0.1, 0x8A5A3B, -3.0, 0.5, -1.95);
  const tt = new THREE.Group(); T.scene.add(tt); board.userData.town = tt; const tbb = T.builder(tt);   // town platform timetable
  tbb.box(1.1, 0.8, 0.08, 0xFFFDF4, 6.4, T.Y0 + 1.45, zT + 2.0); for (let r = 0; r < 3; r++) tbb.box(0.8, 0.06, 0.02, 0x2E2A4F, 6.4, T.Y0 + 1.65 - r * 0.2, zT + 2.05, { line: 0 }); tbb.box(0.1, 1.2, 0.1, 0x8A5A3B, 6.4, T.Y0 + 0.8, zT + 1.98);
  bb.box(1.0, 1.3, 0.9, 0x4FB3D9, -0.5, 0.65, -1.5); bb.box(1.2, 0.14, 1.1, 0xEF5B4C, -0.5, 1.37, -1.5); bb.box(0.5, 0.35, 0.04, 0xBFE6F5, -0.5, 0.85, -1.04, { line: 0.01 });
  P = { route, track, signs, board, end, yawE, pgLocal: (x, z) => { track.updateMatrixWorld(true); return pg.localToWorld(V(x, 0.26, z)); }, stationAt: [4.8, zT + 1.3], platformAt: null };   // on the platform
  // Walk mode: the ticket booth, the timetable and the sign posts are solid
  { const c = pg.localToWorld(V(-1.6, 0, -1.35)); (T.walkPads = T.walkPads || []).push({ x: c.x, z: c.z, yaw: yawE, hw: 2.4, hd: 1.7, y: end.y + 0.24 }); }   // the platform can be walked on
  track.updateMatrixWorld(true); for (const [x, z, r] of [[-0.5, -1.5, 0.8], [-3.0, -1.95, 0.4], [-2.85, -2.06, 0.3], [-0.35, -2.06, 0.3]]) { const w = pg.localToWorld(V(x, 0, z)); T.walkObs.push({ key: 'word', x: w.x - I.pos.x, z: w.z - I.pos.z, r }); }
  { const q = pg.localToWorld(V(-1.6, 0, -1.1)); P.platformAt = [q.x, q.z]; }   // waiting spot on the platform, beside the track
  return P;
}
T.railDbg = () => P && { track: P.track.visible, kids: P.track.children.length, vis: P.track.children.filter(m => m.visible).length, inScene: !!P.track.parent };
// a little station roof on four posts
function canopy(b, x, z, w, d, y = 0.12, ry = 0) { for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.cyl(0.07, 0.07, 2.2, 0xEF5B4C, x + px * (w / 2 - 0.15), y + 1.1, z + pz * (d / 2 - 0.12), { line: 0.02 });
  b.box(w + 0.3, 0.14, d + 0.5, 0xF6F1E4, x, y + 2.28, z); b.box(w + 0.4, 0.1, 0.16, 0xEF5B4C, x, y + 2.2, z + d / 2 + 0.25, { line: 0 }); b.box(w + 0.4, 0.1, 0.16, 0xEF5B4C, x, y + 2.2, z - d / 2 - 0.25, { line: 0 }); }
// Word Island's land grows out under its platform when the track is laid
let landGrown = false; function growLand(animate) { if (landGrown) return; landGrown = true; isleGrow('word', -11.6, -7.2, 4.6, 3.3, animate);
  // clear the town platform: trees and rocks in front of it are taken away
  for (const f of T.FILLERS) if (f.x > -1 && f.x < 10 && f.z < -10.3 && f.z > -18.5) { f.g.visible = false; f.r = 0; } }
// the nearest walkable spot to (x, z)
function nearWalk(x, z) { if (!T.walkY || T.walkY(x, z) != null) return [x, z]; for (let r = 0.4; r < 4; r += 0.4) for (let a = 0; a < 6.28; a += 0.5) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (T.walkY(px, pz) != null) return [px, pz]; } return [x, z]; }
// someone is always on the train
// two everyday commuters: wait on a platform, ride across, get off, wait for the train back (residents travel too)
const COMMUTERS = [[0x7A5BA6, 'hat', 'A', 'B'], [0xE88A3C, 'cap', 'B', 'A']], GCOMMUTER = [0x4FB3D9, 'bow', 'C', 'A']; let riders = null;
function spotAt(stop, i) {
  if (stop === 'A') return V(3.2 + i * 2.4, T.Y0 + 0.3, -13.2 * T.SP + 1.55);
  if (stop === 'C') return Q.pgLocal(-1.4 - (i % 2) * 1.6, -1.5);
  return P.pgLocal(-2.6 + (i % 2) * 1.5, -1.5);
}
function addRider([c, hat, at, other], i) { const g = F.person(c, hat, 0, 0.9).g; T.scene.add(g); const r = { g, i, at, home: at, other, on: false, wait: 3 + i * 9 }; stand(r); riders.push(r); }
function passenger() {
  if (riders) { if (l2Open() && riders.length < 3) addRider(GCOMMUTER, 2); return; }
  riders = []; COMMUTERS.forEach(addRider); if (l2Open()) addRider(GCOMMUTER, 2);
  T.ticks.push((t, dt) => { for (const r of riders) {
    if (r.on) { if (trainStop() === r.to) { trainAlight(r.g); r.on = false; r.at = r.to; r.wait = 6 + Math.random() * 30; stand(r); } continue; }
    r.wait -= dt; r.g.position.y = r.base + Math.abs(Math.sin(t * 2 + r.i)) * 0.02;
    if (r.wait <= 0 && trainStop() === r.at && trainBoard(r.g)) { r.on = true; r.to = r.at === r.home ? r.other : r.home; }
  } }); }
function stand(r) { const q = spotAt(r.at, r.i); r.g.position.copy(q); r.base = q.y; r.g.rotation.set(0, r.at === 'A' ? Math.PI : (r.at === 'C' ? Q.yawE : P.yawE) + Math.PI / 2 + Math.PI, 0); }
const PART = { track: () => P.track, signs: () => P.signs, board: () => P.board };

// on load: show what is built; the train runs the whole line once it is open
export function sync() {
  if (!met()) return; build();
  for (const J of JOBS) PART[J.part]().visible = (st().jobs[J.area] || 0) >= NEED;
  P.board.userData.town.visible = P.board.visible; if (P.track.visible) growLand(false);
  if (isOpen()) { runLine(); trainRunning(true); passenger(); if (!HOME.hasKey('study')) HOME.awardKey('study'); }
  if (l2Open() && !HOME.hasKey('craft')) HOME.awardKey('craft');   // each train line brings its island's key (finals plan)
}
// the train's route: Line 1, or Line 1 + the Grammar line (a switchback at Word Island) once that is open
function runLine() {
  if (!l2Open()) { setTrainRoute(P.route); return; }
  build2(); showL2(L2_N);
  const dB = P.route.getLength(), L = Q.route.getLength();
  setTrainRoute(Q.route, { stops: [{ id: 'A', d: 0 }, { id: 'B', d: dB }, { id: 'C', d: L - Q.tail }], flip: dB, keep: true });
}
export const railStops = () => isOpen() && P ? { platform: P.platformAt, station: P.stationAt, grammar: l2Open() && Q ? Q.platformAt : null } : null;
T.railStops = railStops;
T.railRoutes = () => [P && P.route, Q && Q.ext].filter(Boolean);   // test tools: the track curves   // Word Island residents ride the train once the line is open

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
  if (J.part === 'track') await layTrack(); else { part.visible = true; if (part.userData.town) part.userData.town.visible = true; sfx('build'); T.sparkles(at.x, at.y + 1.5, at.z, 26); }
  sfx('great'); await pip(`${J.icon} ${J.done}`, { mood: 'happy', hold: 3200 }); await wait(1200);
  if (jobsDone() === JOBS.length) await opening(hooks); else { await overview(1200); hooks.hud(true); }
  return true;
}
async function layTrack() {   // the crew lays the track out over the sea, a stretch at a time
  const kids = P.track.children.slice(); kids.forEach(m => m.visible = false); P.track.visible = true; sfx('hammer');
  const per = Math.max(1, Math.ceil(kids.length / 40));
  for (let i = 0; i < kids.length; i += per) { for (let k = i; k < i + per && k < kids.length; k++) kids[k].visible = true; if (i % (per * 8) === 0) sfx('build'); await wait(45); }
  growLand(true); const e = P.end; T.dust(e.x, e.y + 0.2, e.z, 20);
}
async function opening(hooks) {
  HOME.awardKey('study'); giveCoins(20); st().open = 1; save(); setTrainRoute(P.route); trainRunning(true); passenger(); window.dispatchEvent(new Event('rail-open'));
  const e = P.end; await T.fly(e.clone().add(V(-12, 10, 16)), e.clone(), 1600);
  sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 90);
  await talk('mayor', 'The railway is OPEN! Jay will drive the train between Pebble Town and Word Island.');
  await talk('pip', `Choo choo! Our friends can ride the train to town. You can too, ${S.name}: tap the train to ride it!`);
  await talk('mayor', `Thank you, ${S.name}! Here is a key for you: the Study in your house is open now. 📚`);
  await talk('mayor', 'The shops in town worked so hard. They are closed for a little rest now. Visit Word Island and Builder Bob!');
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

// ---------------------------------------------------------------- Line 2: Word Island → Grammar Isle
// Every finished home on Grammar Street (gramisle.js) lays one of 8 stretches of track. The train backs out of the
// Word Island platform (a switchback), and the engine pushes it across the sea to a platform on Grammar Isle's east coast.
export const L2_N = 8;
let Q = null;
function build2() {
  if (Q) return Q; build(); const { THREE } = T, I = T.ISLES.grammar, SP = T.SP;
  I.group.updateMatrixWorld(true);
  const gEnd = I.group.localToWorld(V(8.2, 0.06, 0.4)), tail = 5.4;   // the buffer stop; the train's wagons reach it, the engine stops 5.4 back
  const w = P.end.clone(), tw = P.route.getTangentAt(1);
  const ext = new THREE.CubicBezierCurve3(w, w.clone().addScaledVector(tw, -14), gEnd.clone().add(V(16, 0.5, 0)), gEnd);
  const route = new THREE.CurvePath(); route.curves.push(...P.route.curves); route.add(ext);
  // the track: 8 stretches, laid one per finished home (skips the first bit, where it runs on Line 1's rails)
  const spurPts = Array.from({ length: 40 }, (_, k) => P.route.curves[1].getPointAt(0.6 + 0.4 * k / 39));
  const parts = Array.from({ length: L2_N }, () => { const g = new THREE.Group(); g.visible = false; T.scene.add(g); return g; });
  const L = ext.getLength(), n = Math.ceil(L / 0.7); let prev = null;
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = ext.getPointAt(u), tg = ext.getTangentAt(u), yaw = Math.atan2(-tg.z, tg.x), nx = -tg.z, nz = tg.x;
    const onSpur = spurPts.some(q => q.distanceTo(p) < 0.9), tb = T.builder(parts[Math.min(L2_N - 1, Math.floor(u * L2_N))]);
    if (!onSpur) {
      if (i) tb.box(0.18, 0.08, 1.4, 0x8A5A3B, p.x, p.y, p.z, { ry: yaw, line: 0 });
      if (prev) for (const s of [-0.5, 0.5]) { const a = prev.clone().add(V(nx * s, 0.08, nz * s)), b = p.clone().add(V(nx * s, 0.08, nz * s)), m = a.clone().add(b).multiplyScalar(0.5);
        tb.box(a.distanceTo(b) + 0.02, 0.1, 0.1, 0x8D8D99, m.x, m.y, m.z, { ry: yaw, line: 0 }); }
      if (i % 6 === 3 && u < 0.86) for (const s of [-0.62, 0.62]) tb.box(0.2, 2.6, 0.2, 0x6B4A33, p.x + nx * s, p.y - 1.35, p.z + nz * s, { line: 0.02 });
    }
    prev = p;
  }
  // the Grammar Isle platform, beside the wagons, with a buffer stop at the end of the line (it is part of the last stretch)
  const pg = new THREE.Group(), tE = ext.getTangentAt(1), yawE = Math.atan2(-tE.z, tE.x); pg.position.copy(gEnd); pg.rotation.y = yawE; parts[L2_N - 1].add(pg); const pb = T.builder(pg);
  pb.box(4.6, 0.28, 1.5, 0xD9CFBF, -2.6, -0.02, -1.35); pb.box(4.6, 0.06, 0.18, 0xFFC94A, -2.6, 0.14, -0.68, { line: 0 });
  pb.box(0.6, 0.1, 1.6, 0x8A5A3B, 0.2, -0.02, 0, { line: 0.02 }); pb.box(0.2, 0.6, 1.4, 0x4FB3D9, 0.45, 0.3, 0);
  canopy(pb, -2.6, -1.35, 4.6, 1.5);
  pb.box(1.2, 0.12, 0.42, 0x8A5A3B, -3.8, 0.55, -1.85); pb.box(0.1, 0.4, 0.38, 0x8A5A3B, -4.3, 0.33, -1.85); pb.box(0.1, 0.4, 0.38, 0x8A5A3B, -3.3, 0.33, -1.85);
  const nm = T.isleSign('GRAMMAR ISLE', 2.8, 0.55); nm.position.set(-2.6, 2.95, -2.06); pg.add(nm);
  Q = { route, ext, parts, pg, yawE, tail, end: gEnd, pgLocal: (x, z) => { pg.updateMatrixWorld(true); return pg.localToWorld(V(x, 0.26, z)); }, platformAt: null };
  { const q = Q.pgLocal(-2.6, -1.1); Q.platformAt = [q.x, q.z]; }
  return Q;
}
let l2Land = false;
function l2Ground(animate) {   // the land under the platform, and Walk mode on it
  if (l2Land) return; l2Land = true; isleGrow('grammar', 11.2, 1.4, 3.6, 4.4, animate);
  const I = T.ISLES.grammar, c = Q.pgLocal(-2.6, -1.35); (T.walkPads = T.walkPads || []).push({ x: c.x, z: c.z, yaw: Q.yawE, hw: 2.6, hd: 1.0, y: Q.end.y + 0.24 });
  for (const [x, z, r] of [[0.2, 0, 0.7], [-3.8, -1.95, 0.3]]) { const w = Q.pgLocal(x, z); T.walkObs.push({ key: 'grammar', x: w.x - I.pos.x, z: w.z - I.pos.z, r }); }
}
// how many stretches are down (gramisle.js calls this on load with the finished homes)
export function showL2(n) {
  build2(); n = l2Open() ? L2_N : Math.min(L2_N, n);
  Q.parts.forEach((g, i) => { g.visible = i < n; }); if (n >= L2_N) l2Ground(false);
}
// a home was just finished: the crew lays the next stretch
export async function layL2(i) {
  build2(); const g = Q.parts[i]; if (!g || g.visible) return; const mid = Q.ext.getPointAt((i + 0.5) / L2_N);
  await T.fly(mid.clone().add(V(-10, 13, 18)), mid.clone(), 1500);
  const kids = g.children.slice(); kids.forEach(m => m.visible = false); g.visible = true; sfx('hammer');
  const per = Math.max(1, Math.ceil(kids.length / 24));
  for (let k = 0; k < kids.length; k += per) { for (let j = k; j < k + per && j < kids.length; j++) kids[j].visible = true; if (k % (per * 6) === 0) sfx('build'); await wait(55); }
  if (i === L2_N - 1) { l2Ground(true); T.dust(Q.end.x, Q.end.y + 0.2, Q.end.z, 20); }
  await wait(500);
}
export const canOpenL2 = built => isOpen() && !l2Open() && built >= L2_N;
export async function openLine2(hooks) {
  build2(); showL2(L2_N); st().l2 = 1; HOME.awardKey('craft'); save(); giveCoins(20); runLine(); trainRunning(true); passenger();
  const e = Q.end; await T.fly(e.clone().add(V(14, 11, 14)), e.clone(), 1700);
  sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 90);
  await talk('mayor', 'The train goes to Grammar Isle now! Pebble Town, Word Island, Grammar Isle — all on one line!');
  await talk('pip', `Grammar Street is so happy, ${S.name}! The train stops at Word Island, then backs out and goes on to Grammar Isle.`);
  await talk('mayor', 'Thank you for all your grammar practice! Here are 20 coins.');
  await talk('mayor', 'And Jay brought you this: the Grammar Isle key! It opens the Craft room in your Lighthouse.'); sfx('great');
  talkEnd(); await overview(1400);
}
T.l2Dbg = () => Q && { parts: Q.parts.map(g => g.visible), open: l2Open(), stops: railStops() };

// test tools
export function devRail(step) { const s = st(); if (step === 'meet') { s.met = 1; return; } if (step === 'open') { s.met = 1; JOBS.forEach(J => { s.jobs[J.area] = NEED; }); s.open = 1; return; } s.met = 1; const J = JOBS.find(j => (s.jobs[j.area] || 0) < NEED); if (J) { s.jobs[J.area] = NEED; s.pending = J.area; } }
