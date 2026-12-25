// Test tools for grown-ups: jump the game to any stage without playing through it.
// Hidden on Qin's save so her real progress can't be changed by accident.
import { S, save, h } from './core.js';
import { SPELLING, SENTENCES, GRAMMAR, VOCAB } from './data.js';
import { WB_N } from './town3d.js';
import { devUnlockWords, devDeliverNext } from './wordisle.js';
import { devRail } from './rail.js';
import { devHome } from './gramisle.js';
import { devPlace, devAllPlaces } from './natureisle.js';
import { devPlace as devNum, devAllPlaces as devAllNum } from './numberisle.js';

const CP = 'pebbleTown_devCheckpoint';
export const devAllowed = () => !/^\s*qin\s*$/i.test(S.name || '');
const item = (id, box) => { const r = S.items[id] || (S.items[id] = { c: 0, w: 0, box: 0, miss: [], t: Date.now() }); r.box = Math.max(r.box, box); r.c = Math.max(r.c, box); };

const ACTIONS = [
  ['🪙 +500 coins', () => { S.coins += 500; }],
  ['⛈ Finish Chapter 1 (Storm Cloud beaten)', () => { S.intro = true; S.toured = 1; S.story.finale = 1; S.storm.won = Math.max(1, S.storm.won || 0); }],
  ['🏘 Every town place ★★★', () => {
    SPELLING.forEach(s => item('sp:' + s.w, 3));
    SENTENCES.forEach(s => ['sb:', 'sf:', 'sm:'].forEach(p => item(p + s.id, 1)));
    VOCAB.forEach(v => item('lib:' + v.w, 1)); SENTENCES.forEach(s => item('use:' + s.id, 1));
    for (let i = 0; i < 34; i++) item('lib:dev' + i, 1);
    Object.keys(GRAMMAR).forEach(L => { for (let i = 0; i < 6; i++) item('g' + L + ':' + i, 1); });
    for (let i = 0; i < 12; i++) item('fix:dev' + i, 1);
    Object.assign(S.bricks, { train: 45, science: 36, detective: 30 }); ['num', 'add', 'story', 'len', 'mass', 'miss'].forEach(k => { S.bricks['m_' + k] = 8; });
  }],
  ['🌉 Finish the next bridge', () => { for (const k of ['wb', 'gb']) { const b = S[k] = S[k] || { marks: '' }; if (b.marks.length < WB_N) { b.marks = b.marks.padEnd(WB_N, 'g'); break; } } }],
  ['🔤 Unlock every Word Island word', () => devUnlockWords()],
  ['🔑 Unlock all lighthouse rooms', () => { S.home = S.home || { rooms: {}, bag: [], seq: 1, rev: 0, keys: [] }; S.home.keys = ['study', 'craft', 'greenhouse', 'clock']; S.home.rev = (S.home.rev || 0) + 1; }],
  ['📬 Make all mail due now', () => { const top = Math.max(0, ...Object.values(S.rev || {}).map(c => c.dueS || 0)); S.sess = Math.max(S.sess || 1, top); }],
  ['📕 Empty the Oops Book', () => { S.oops = []; }],
  ['💌 Deliver the next resident letter', () => devDeliverNext()],
  ['🚂 Railway: finish the next shop job', () => devRail('job')],
  ['🏠 Grammar Street: one good round at the next home', () => devHome()],
  ['🌱 Nature Isle: one good round at the next place', () => devPlace()],
  ['🌱 Nature Isle: finish every place', () => devAllPlaces()],
  ['🔢 Number Isle: one good round at the next place', () => devNum()],
  ['🔢 Number Isle: finish every place', () => devAllNum()],
  ['💡 Lamp room: light / unlight the lamp', () => { S.lamp = S.lamp || { runs: 0, best: 0 }; S.lamp.lit = S.lamp.lit ? 0 : 1; save(); }],
  ['🎟 Ticket: give a new ticket today', () => { if (S.ticket) S.ticket.day = ''; save(); }],
];

export function devBox(close) {
  if (!devAllowed()) return h('p', { style: { fontSize: '15px', opacity: .7 } }, 'Test tools are switched off on Qin’s save. Make a test player (any other name) to use them.');
  const run = fn => () => { fn(); save(); close(); location.reload(); };
  const hasCp = (() => { try { return !!localStorage.getItem(CP); } catch (e) { return false; } })();
  return h('div', {},
    h('p', { style: { fontSize: '15px', margin: '0 0 8px' } }, `Changes ${S.name || 'this player'}’s save on this device (and its cloud save). Each button reloads the game.`),
    h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
      ...ACTIONS.map(([t, fn]) => h('button', { class: 'btn small blue', onclick: run(fn) }, t))),
    h('p', { style: { fontSize: '15px', margin: '12px 0 6px' } }, 'Checkpoint: save the current state, try something, then jump back.'),
    h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
      h('button', { class: 'btn small green', onclick: e => { try { localStorage.setItem(CP, JSON.stringify(S)); e.target.textContent = '✓ Saved'; } catch (x) { } } }, '💾 Save checkpoint'),
      h('button', { class: 'btn small paper', disabled: hasCp ? null : '', onclick: () => { try { const o = JSON.parse(localStorage.getItem(CP)); if (!o || /^\s*qin\s*$/i.test(o.name || '')) return; o.savedAt = Date.now(); localStorage.setItem('pebbleTown_v1', JSON.stringify(o)); close(); location.reload(); } catch (x) { } } }, '↩ Back to checkpoint')));
}
