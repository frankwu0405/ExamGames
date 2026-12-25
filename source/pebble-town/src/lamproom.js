// THE LAMP ROOM and THE TICKET BOOTH — the two finals review screens.
//   Lamp room (top of her Lighthouse, needs all four island keys): the practice test. 20 questions from the whole
//   finals scope, English first, then Math and Science, like the real papers. 16 right lights the lamp.
//   Ticket booth (Central Station): ten quick questions a day from due review cards, her weak spots and the places
//   she has practised least. The first ticket each day pays a bonus.
import { S, save, h, sfx, pip, wait, giveCoins, confetti, dueCards } from './core.js';
import { playRound, bigToast } from './shell.js';
import { practiceTest, ticketSet, askQ, TEST_PARTS, today } from './finalmix.js';
import { T } from './town3d.js';

export const N = 20, GOAL = 16, TICKET_BONUS = 10;
const lamp = () => (S.lamp = S.lamp || { runs: 0, best: 0, lit: 0 });
export const lampLit = () => !!(S.lamp && S.lamp.lit);
const tk = () => (S.ticket = S.ticket || { day: '', days: 0 });
export const ticketDone = () => tk().day === today();

// ---------------------------------------------------------------- Lamp room
export const LAMP = {
  id: 'lamp', title: '💡 The Lamp Room', dark: true,
  bg: 'radial-gradient(ellipse at 50% 30%, #3B3F78 0%, #232659 55%, #171A40 100%)',
  enter(ui) {
    ui.clear(); const L = lamp();
    const parts = TEST_PARTS.map(([, name, n]) => h('li', {}, h('b', {}, name), ` · ${n} questions`));
    ui.stage.append(h('div', { class: 'qcard lamp-card' },
      h('div', { class: 'lamp-big' + (L.lit ? ' lit' : '') }, h('i')),
      h('div', { class: 'prompt big' }, L.lit ? 'The lamp is lit!' : 'Light the lamp!'),
      h('div', { class: 'sub' }, `This is your practice test: ${N} questions, like the real one.`),
      h('ol', { class: 'lamp-parts' }, ...parts),
      h('div', { class: 'sub' }, `Get ${GOAL} right to light the lamp.`),
      L.runs ? h('div', { class: 'lamp-best' }, `Your best: ${L.best} / ${N}` + (L.last ? ` · last time ${TEST_PARTS.map(([k, name]) => `${name} ${L.last[k] || 0}/${L.last[k + 'N'] || 0}`).join(', ')}` : '')) : null,
      h('div', { class: 'lamp-btns' }, h('button', { class: 'btn red', onclick: () => runTest(ui) }, L.runs ? 'Take the test again' : 'Start the test'),
        L.lit ? h('button', { class: 'btn paper', onclick: () => { L.fest = 1; save(); ui.leave(); } }, '🎆 Watch the festival') : null)));
    pip(L.lit ? 'You lit the lamp! Practise again any time.' : 'Take your time. Read each question twice!');
  },
};
function runTest(ui) {
  const qs = practiceTest(), got = { en: 0, ma: 0, sci: 0, enN: 0, maN: 0, sciN: 0 };
  const bulbs = h('div', { class: 'lamps lamp-bulbs' }, ...qs.map(() => h('i')));
  let partShown = '';
  playRound(ui, { n: qs.length, quiet: true, ask: async (i, host) => {
    if (i === 0) { ui.stage.prepend(bulbs); const d = ui.stage.querySelector('.progress-dots'); if (d) d.style.display = 'none'; }
    const q = qs[i];
    if (q.sub !== partShown) { partShown = q.sub; const name = TEST_PARTS.find(p => p[0] === q.sub)[1]; bigToast(name); await pip(q.sub === 'en' ? 'Part 1: English.' : `Next part: ${name}!`, { hold: 1600 }); }
    // the score and the lamp are saved even if the last question fails to play
    let ok = false;
    try { ok = await askQ(host, q); } finally {
      got[q.sub + 'N']++; if (ok) got[q.sub]++; bulbs.children[i].className = ok ? 'on' : 'off';
      if (i === qs.length - 1) await finishTest(got);
    }
    return ok;
  } });
}
async function finishTest(got) {
  const L = lamp(), right = got.en + got.ma + got.sci, first = !L.lit && right >= GOAL;
  L.runs++; L.best = Math.max(L.best, right); L.last = got; L.at = Date.now(); if (right >= GOAL) L.lit = 1;
  // lighting the lamp for the first time starts the Exam Day festival as soon as she leaves this room
  if (first) L.fest = 1; save();
  await new Promise(res => {
    const rows = TEST_PARTS.map(([k, name]) => h('div', { class: 'lamp-row' + (got[k] === got[k + 'N'] ? ' full' : '') }, h('b', {}, name), h('span', {}, `${got[k]} / ${got[k + 'N']}`)));
    const ov = h('div', { class: 'overlay' }, h('div', { class: 'panel', style: { textAlign: 'center' } },
      h('div', { class: 'lamp-big' + (right >= GOAL ? ' lit' : '') }, h('i')),
      h('h2', {}, right >= GOAL ? (first ? 'You lit the lamp!' : 'The lamp shines bright!') : `${right} right. You need ${GOAL}.`),
      h('div', { class: 'lamp-rows' }, ...rows),
      h('p', {}, right >= GOAL ? (first ? 'You are ready for Exam Day! Leave the room to see the festival.' : 'You are ready for Exam Day!') : 'The parts with fewer right answers are the ones to practise.'),
      h('button', { class: 'btn green', onclick: () => { ov.remove(); res(); } }, 'OK')));
    document.body.append(ov);
    if (right >= GOAL) { sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 90); if (first) giveCoins(20); }
    pip(right >= GOAL ? (first ? 'The lamp is lit! The whole town can see it!' : 'Bright as ever!') : 'Good try! Look at which part needs more practice.', { mood: right >= GOAL ? 'happy' : '' });
  });
}

// ---------------------------------------------------------------- the daily ticket
export const TICKET = {
  id: 'ticket', title: '🎟 Ticket Booth',
  bg: 'linear-gradient(#FFF3D6 0 60%, #E8DCC4 60%)',
  enter(ui) {
    ui.clear(); const done = ticketDone(), t = tk();
    ui.stage.append(h('div', { class: 'qcard ticket-card' },
      h('div', { class: 'ticket' + (done ? ' used' : '') }, h('span', { class: 'ticket-ic' }, '🎟'), h('div', {}, h('b', {}, done ? 'Today’s ticket: used ✓' : 'Today’s ticket'), h('small', {}, '10 quick questions · the ones you need most'))),
      h('div', { class: 'sub' }, done ? 'A new ticket comes tomorrow. You can still ride again for practice.' : `Finish it for a bonus of ${TICKET_BONUS} coins!`),
      t.days ? h('div', { class: 'lamp-best' }, `Tickets used: ${t.days} ${t.days === 1 ? 'day' : 'days'}`) : null,
      h('button', { class: 'btn ' + (done ? 'paper' : 'green'), onclick: () => runTicket(ui) }, done ? 'Ride again' : 'Use my ticket')));
    // the residents' letters can be read again from here (the dock's Today button opens this screen)
    const more = TICKET.extra && TICKET.extra(ui); if (more) ui.stage.append(more);
    pip(done ? 'See you tomorrow for a new ticket!' : 'Ten questions a day keep the exam away!');
  },
};
function runTicket(ui) {
  const qs = ticketSet(dueCards(4)), daily = !ticketDone();
  playRound(ui, { n: qs.length, again: () => runTicket(ui), ask: async (i, host) => {
    // the ticket is stamped even if the last question fails to play
    let ok = false;
    try { ok = await askQ(host, qs[i]); } finally {
      if (i === qs.length - 1 && daily && !ticketDone()) { const t = tk(); t.day = today(); t.days++; save(); giveCoins(TICKET_BONUS); bigToast(`🎟 +${TICKET_BONUS} coins!`); await wait(1200); }
    }
    return ok;
  } });
}

// ---------------------------------------------------------------- the booth at Central Station (3D)
// A small striped kiosk at the end of the station platform. It appears once Line 1 runs; tap it for the ticket.
let booth = null, boothChip = null;
export function buildBooth(onTap) {
  if (booth) return booth; const P = T.PLOTS.find(p => p.area === 'train'); if (!P) return null;
  const g = new T.THREE.Group(); g.position.set(P.x - 3.5, T.Y0, P.z + 1.6); g.rotation.y = P.rot + 0.5; T.scene.add(g); const b = T.builder(g, true);
  b.box(1.5, 0.2, 1.2, 0xB7B1A6, 0, 0.1, 0);
  b.box(1.3, 1.5, 1.0, 0xFFFDF4, 0, 0.95, 0); b.box(1.32, 0.5, 1.02, 0xEF5B4C, 0, 0.45, 0, { line: 0.02 });
  b.box(0.9, 0.55, 0.06, 0x6FB8E8, 0, 1.25, 0.51, { line: 0.02 }); b.box(1.1, 0.08, 0.3, 0xC58A5B, 0, 0.95, 0.62);
  for (let i = 0; i < 5; i++) b.box(0.3, 0.12, 0.6, i % 2 ? 0xFFFDF4 : 0xEF5B4C, -0.6 + i * 0.3, 1.82, 0.7, { rx: 0.35, line: 0.02 });
  b.box(1.5, 0.14, 1.2, 0x2E2A4F, 0, 1.78, 0, { line: 0 });
  const sign = T.isleSign('🎟 TICKETS', 1.5, 0.42); sign.position.set(0, 2.15, 0.2); g.add(sign);
  T.isleTap(g, [1.8, 2.6, 1.8], [0, 1.2, 0], onTap);
  booth = g; return g;
}
// walkers go round the booth only while it is there
export function boothShown(on) {
  if (!booth) return; booth.visible = !!on; const i = T.walkObs.findIndex(o => o.key === 'booth');
  if (on && i < 0) T.walkObs.push({ key: 'booth', x: booth.position.x, z: booth.position.z, r: 1.1 }); else if (!on && i >= 0) T.walkObs.splice(i, 1);
}
