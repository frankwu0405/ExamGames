
/* =========================================================
   TODAY'S MISSION — a guided ~15-minute session through the weakest areas
   ========================================================= */
const SEC_ORDER = ['Vocabulary', 'Grammar', 'Journeys', 'Reading', 'Writing'];
const SEC_ICON = { Vocabulary: '🔤', Grammar: '🧩', Journeys: '🪐', Reading: '🛰️', Writing: '✍️', Science: '🧪' };
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function missionPlan() {
  const R = readiness();
  const counts = { Vocabulary: 4, Grammar: 4, Journeys: 2, Reading: 1, Writing: 1 };
  const weak = SEC_ORDER.map(s => ({ s, w: 1 - R[s].pct })).sort((a, b) => b.w - a.w);
  [weak[0].s, weak[0].s, weak[1].s, weak[1].s].forEach(s => counts[s]++);
  const legs = weak.map(({ s }) => ({ sec: s, n: counts[s], pct: R[s].pct }));
  return { legs, R };
}
function pickKinds(sec, n) {
  const K = SECTION_KINDS[sec]; const out = [];
  if (sec === 'Vocabulary') { out.push('spellType'); if (n >= 4) out.push('sentence'); }
  if (sec === 'Grammar' && n >= 4) out.push('fixType');
  if (sec === 'Journeys') out.push(allJQ().some(x => boxOf(jqKey(x.Jr.L, x.k)) >= 2) ? 'jType' : 'jMC');
  if (sec === 'Writing' && n >= 2) out.push('hook');
  const rest = shuffle(K.filter(k => !out.includes(k)));
  while (out.length < n) out.push(rest.length ? rest.shift() : pickOne(K));
  return shuffle(out.slice(0, n));
}
function openMission() {
  const scr = openScreen({ id: 'mission', title: "Today's Mission", icon: '🎯', bgClass: 'bg-control' });
  const { legs, R } = missionPlan();
  const total = legs.reduce((t, l) => t + l.n, 0);
  const days = Object.keys(S.daily || {}).length;
  scr.stage.append(h('div', { class: 'plate pop', style: { width: 'min(720px,95vw)', display: 'flex', flexDirection: 'column', gap: '12px' } },
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px' } },
      h('h2', { style: { fontFamily: 'var(--display)', margin: 0, fontSize: '32px' } }, "Today's Mission"),
      h('span', { class: 'chip count', style: { fontSize: '15px' } }, '⏱ ', h('b', {}, examCountdown()))),
    h('div', { style: { fontSize: '18px' } }, `${total} questions · about 15 minutes. The hardest parts come first.`),
    h('div', { class: 'legs' }, legs.map((l, i) => h('div', { class: 'leg' },
      h('span', { class: 'legn' }, i + 1), h('span', { class: 'secchip s-' + l.sec.toLowerCase() }, SEC_ICON[l.sec] + ' ' + l.sec),
      h('span', { class: 'legc' }, `${l.n} question${l.n === 1 ? "" : "s"}`), h('span', { class: 'legbar' }, h('i', { style: { width: Math.round(R[l.sec].cov * 100) + '%' } })), h('span', { class: 'legp' }, R[l.sec].seen ? `${Math.round(R[l.sec].acc * 100)}% correct` : 'not started'),
      i === 0 ? h('span', { class: 'tagw' }, 'focus') : null))),
    days ? h('div', { style: { fontWeight: 700, color: 'var(--orange-d)' } }, `🔥 Missions done: ${days} day${days > 1 ? 's' : ''}`) : null,
    h('button', { class: 'btn orange', style: { alignSelf: 'center', fontSize: '26px' }, onclick: () => run() }, 'Start mission')));
  bolt('Do all the parts in one go!');
  async function run() {
    const Q = legs.flatMap(l => pickKinds(l.sec, l.n).map(k => QB[k]()));
    const seen = new Set(); for (let i = 0; i < Q.length; i++) { let g = 0; while (seen.has(Q[i].key) && g++ < 6) Q[i] = QB[pickOne(SECTION_KINDS[Q[i].sec])](); seen.add(Q[i].key); }
    window.__MQ = Q; const beforeCov = {}; SEC_ORDER.forEach(s => beforeCov[s] = R[s].cov);
    const score = {}; let right = 0;
    scr.clear();
    const dots = h('div', { class: 'dots' }, Q.map(() => h('i')));
    const hold = h('div', { class: 'plate lcard', style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' } });
    scr.stage.append(dots, hold);
    let lastSec = null;
    for (let k = 0; k < Q.length; k++) {
      if (CUR !== scr) return;
      const q = Q[k]; hold.innerHTML = '';
      $$('i', dots).forEach((d, j) => d.classList.toggle('now', j === k));
      if (q.sec !== lastSec) { lastSec = q.sec; const li = legs.findIndex(l => l.sec === q.sec); flash(`LEG ${li + 1}: ${q.sec.toUpperCase()}`); await wait(900); }
      const ok = await askQ(hold, q, { num: k + 1, total: Q.length });
      score[q.sec] = score[q.sec] || { r: 0, n: 0 }; score[q.sec].n++; if (ok) { score[q.sec].r++; right++; }
      dots.children[k].classList.remove('now'); dots.children[k].classList.add(ok ? 'ok' : 'oops'); scr.streak(ok);
      if (q.t && q.t !== 'type') await nextBtn(hold); else await wait(ok ? 900 : (q.why ? 2600 : 2000));
    }
    S.daily = S.daily || {}; S.daily[todayKey()] = { n: Q.length, r: right }; save();
    const after = readiness(); const earn = right * 2 + (right / Q.length >= .8 ? 10 : 0); addStars(earn);
    if (right / Q.length >= .7) { SFX.win(); confetti(90); }
    scr.clear();
    scr.stage.append(h('div', { class: 'plate result pop', style: { width: 'min(640px,94vw)' } },
      h('h2', {}, right / Q.length >= .8 ? 'Mission accomplished!' : right / Q.length >= .6 ? 'Good mission!' : 'Mission done. Keep training!'),
      h('div', { style: { fontWeight: 700, fontSize: '22px' } }, `${right} / ${Q.length} correct · +${earn} ⭐`),
      h('div', { class: 'legs', style: { width: '100%' } }, legs.map(l => { const sc = score[l.sec] || { r: 0, n: 0 }; const d = Math.round((after[l.sec].cov - beforeCov[l.sec]) * 100);
        return h('div', { class: 'leg' }, h('span', { class: 'secchip s-' + l.sec.toLowerCase() }, SEC_ICON[l.sec] + ' ' + l.sec), h('span', { class: 'legc' }, `${sc.r}/${sc.n}`),
          h('span', { class: 'legbar' }, h('i', { style: { width: Math.round(after[l.sec].cov * 100) + '%' } })), h('span', { class: 'legp' }, `${Math.round(after[l.sec].cov * 100)}% practised${d > 0 ? ` (+${d})` : ''}`)); })),
      h('div', { style: { display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' } },
        h('button', { class: 'btn orange', onclick: () => openMission() }, 'Another mission'),
        h('button', { class: 'btn teal', onclick: () => openGrownups() }, '📊 Readiness'),
        h('button', { class: 'btn panel', onclick: () => closeScreen() }, 'Back to base'))));
    bolt(right / Q.length >= .8 ? 'Amazing! Now try Launch Day!' : 'The ones you missed will come back next time.', { mood: right / Q.length >= .7 ? 'happy' : null });
  }
}

/* =========================================================
   READINESS PAGE — for the grown-ups
   ========================================================= */
function openReadiness() {
  clearTimeout(bubbleTimer); $('#bubble')?.classList.add('hidden'); document.querySelectorAll('.confetti').forEach(c => c.remove());
  const scr = openScreen({ id: 'ready', title: 'Grown-ups · Readiness', icon: '👪', bgClass: 'bg-control' });
  const R = readiness();
  const lvl = x => x.cov >= .6 && x.acc >= .8 ? ['Ready', 'g'] : x.cov >= .3 && x.acc >= .65 ? ['Getting there', 'a'] : ['Needs work', 'r'];
  const weak = Object.entries(S.items).filter(([k, v]) => v.w > 0 && v.box < 2).sort((a, b) => b[1].w - a[1].w || b[1].t - a[1].t).slice(0, 10);
  const sents = (S.sentences || []).slice(-8).reverse();
  const essay = S.log.essay && S.log.essay.text ? S.log.essay : null;
  const weakest = SEC_ORDER.slice().sort((a, b) => R[a].pct - R[b].pct)[0];
  const advice = { Vocabulary: 'Do Launch Control (Mixed codes + Watch the ending) and Sentence Forge.', Grammar: 'Do Robot Repair → Broken Robots and Cargo Bay → Plural Packer.', Journeys: 'Do Comms Tower planets until each one switches to "write it yourself".', Reading: 'Do one Signal Lab passage he hasn\'t done yet, and read the booklet passage on page 14.', Writing: 'Do Mission Log steps 1–5, then write the essay on paper with the booklet checklist.' }[weakest];
  const lines = [];
  const card = h('div', { class: 'plate pop', style: { width: 'min(900px,96vw)', display: 'flex', flexDirection: 'column', gap: '16px' } },
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px' } },
      h('h2', { style: { fontFamily: 'var(--display)', margin: 0, fontSize: '30px' } }, S.name ? `Readiness report: ${S.name}` : 'Readiness report'), h('span', { class: 'chip count', style: { fontSize: '15px' } }, '⏱ ', h('b', {}, examCountdown()))),
    h('div', { class: 'hint-line', style: { textAlign: 'left' } }, 'The bar shows how much of the test scope he has practised. The big number is how many of his answers were correct. "Ready" means 60%+ practised and 80%+ correct.'),
    h('div', { class: 'rd-rows' }, SEC_ORDER.map(s => { const x = R[s], [t, c] = lvl(x); lines.push(`${s}: practised ${Math.round(x.cov * 100)}%, ${Math.round(x.acc * 100)}% correct (${t})`);
      return h('div', { class: 'rd-row' }, h('span', { class: 'secchip s-' + s.toLowerCase() }, SEC_ICON[s] + ' ' + s),
        h('span', { class: 'rd-bar' }, h('i', { class: c, style: { width: Math.max(2, Math.round(x.cov * 100)) + '%' } })),
        h('b', { class: 'rd-pct' }, x.seen ? Math.round(x.acc * 100) + '%' : '–'), h('span', { class: 'rd-lvl ' + c }, t),
        h('span', { class: 'rd-sub' }, (x.extra ? x.extra + ' · ' : `practised ${x.seen} of ${x.total} items (${Math.round(x.cov * 100)}%) · `) + (x.seen ? `${Math.round(x.acc * 100)}% of his answers correct` : 'not started'))); })),
    (() => { const K = sciKeys(), its = K.map(k => S.items[k]).filter(Boolean), r = its.reduce((t, x) => t + x.r, 0), w = its.reduce((t, x) => t + x.w, 0), x = { cov: its.length / K.length, acc: r + w ? r / (r + w) : 0, seen: its.length }, [t, c] = lvl(x);
      lines.push(`Science (Life Support Lab): practised ${Math.round(x.cov * 100)}%, ${Math.round(x.acc * 100)}% correct (${t})`);
      return h('div', { class: 'rd-rows' }, h('div', { class: 'rd-row' }, h('span', { class: 'secchip s-science' }, '🧪 Science'), h('span', { class: 'rd-bar' }, h('i', { class: c, style: { width: Math.max(2, Math.round(x.cov * 100)) + '%' } })),
        h('b', { class: 'rd-pct' }, x.seen ? Math.round(x.acc * 100) + '%' : '–'), h('span', { class: 'rd-lvl ' + c }, t), h('span', { class: 'rd-sub' }, `Air, water, matter (Life Support Lab) · practised ${x.seen} of ${K.length} items` + (x.seen ? ` · ${Math.round(x.acc * 100)}% correct` : ' · not started')))); })(),
    h('div', { class: 'why', style: { textAlign: 'left', maxWidth: 'none' } }, h('b', {}, `Next step (weakest: ${weakest}): `), advice),
    h('div', { class: 'rd-grid' },
      h('div', {}, h('h3', { class: 'rd-h' }, 'Biggest trouble spots'),
        weak.length ? h('ol', { class: 'rd-list' }, weak.map(([k, v]) => { lines.push(`- ${v.label || k} (missed ${v.w}×)`); return h('li', {}, v.label || k, h('span', { class: 'rd-x' }, ` missed ${v.w}×`)); })) : h('p', {}, 'Nothing yet. Play a mission first!')),
      h('div', {}, h('h3', { class: 'rd-h' }, 'Sentences he wrote'),
        sents.length ? h('ul', { class: 'rd-list' }, sents.map(x => h('li', {}, h('b', {}, x.w + ': '), x.text, h('span', { class: x.ok ? 'rd-ok' : 'rd-x' }, x.ok ? ' ✓' : ' needs fixing')))) : h('p', {}, 'None yet. Try Launch Control → Sentence Forge.'))),
    essay ? h('div', {}, h('h3', { class: 'rd-h' }, `Mission Log essay · ${essay.topic} · ${(essay.text.match(/\b\w+\b/g) || []).length} words`), h('div', { class: 'minipassage', style: { maxHeight: '160px', whiteSpace: 'pre-wrap' } }, essay.text)) : null,
    h('div', { style: { fontWeight: 700 } }, `Launch Day best: ${S.best.launch || 0} / 20 · Launches: ${S.launched || 0} · Missions done: ${Object.keys(S.daily || {}).length} day(s) · Crew radio checks: ${S.story.quests || 0}`),
    ...grownupExtras(),
    h('div', { style: { display: 'flex', gap: '12px', flexWrap: 'wrap' } },
      h('button', { class: 'btn teal', onclick: e => copyText(`Rocket Base readiness${S.name ? ' for ' + S.name : ''} (${examCountdown()})\n${lines.join('\n')}`, e.currentTarget) }, '📋 Copy report'),
      h('button', { class: 'btn orange', onclick: () => openMission() }, "🎯 Today's Mission"),
      h('button', { class: 'btn panel', onclick: () => closeScreen() }, 'Back to base')));
  scr.stage.append(card);
}
