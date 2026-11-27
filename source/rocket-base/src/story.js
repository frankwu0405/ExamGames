
/* =========================================================
   STORY · CREW · GLITCH · TOUR · ENDING · HANGAR
   ========================================================= */
let STORY_BUSY = false;
const BASE_NAME = 'Moon Base Seven';

/* ---------- faces for the dialogue box ---------- */
const FACE = {
  nova: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#C9E8FF"/><path d="M22 62q0-36 28-36t28 36" fill="#3B2C1E"/><circle cx="50" cy="56" r="22" fill="#E8B48A" stroke="#141B3D" stroke-width="3"/>
<path d="M28 50q4-22 22-22t22 22q-8-10-22-12q-14 2-22 12z" fill="#3B2C1E"/><circle cx="42" cy="56" r="3.2" fill="#141B3D"/><circle cx="58" cy="56" r="3.2" fill="#141B3D"/><path d="M43 66q7 5 14 0" stroke="#141B3D" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M24 56a26 26 0 0 1 52 0" stroke="#141B3D" stroke-width="4" fill="none"/><rect x="18" y="50" width="10" height="16" rx="4" fill="#FF7A3D" stroke="#141B3D" stroke-width="3"/><path d="M24 66q2 10 16 10" stroke="#141B3D" stroke-width="3" fill="none"/><circle cx="41" cy="76" r="3" fill="#FF7A3D" stroke="#141B3D" stroke-width="2"/>
<path d="M30 84q20 -8 40 0v16H30z" fill="#22C3B5" stroke="#141B3D" stroke-width="3"/></svg>`,
  glitch: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#2A1B5E"/><path d="M26 34l-8-20 18 12zM74 34l8-20-18 12z" fill="#3DDC97" stroke="#141B3D" stroke-width="3" stroke-linejoin="round"/>
<circle cx="50" cy="56" r="30" fill="#8E5CF7" stroke="#141B3D" stroke-width="3"/><circle cx="39" cy="50" r="9" fill="#fff" stroke="#141B3D" stroke-width="2.5"/><circle cx="61" cy="50" r="9" fill="#fff" stroke="#141B3D" stroke-width="2.5"/>
<circle cx="41" cy="51" r="4.5" fill="#3DDC97"/><circle cx="59" cy="51" r="4.5" fill="#3DDC97"/><circle cx="41" cy="51" r="2" fill="#141B3D"/><circle cx="59" cy="51" r="2" fill="#141B3D"/>
<path d="M33 40l10 4M67 40l-10 4" stroke="#141B3D" stroke-width="3.5" stroke-linecap="round"/><path d="M34 66q16 14 32 0z" fill="#141B3D"/><path d="M38 67l3 5 3-4 3 5 3-5 3 5 3-5 3 4 3-5" fill="#fff"/>
<rect x="12" y="20" width="7" height="7" fill="#FF4FD8"/><rect x="80" y="72" width="6" height="6" fill="#3DDC97"/><rect x="74" y="16" width="5" height="5" fill="#FF4FD8"/></svg>`,
  story: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#1D2660"/><circle cx="50" cy="50" r="20" fill="#7069B8" stroke="#fff" stroke-width="3"/><circle cx="44" cy="44" r="5" fill="#625BAA"/><circle cx="57" cy="56" r="4" fill="#625BAA"/>
<ellipse cx="50" cy="50" rx="34" ry="9" fill="none" stroke="#FFD23F" stroke-width="3" transform="rotate(-18 50 50)"/><circle cx="22" cy="26" r="2" fill="#fff"/><circle cx="80" cy="30" r="2.5" fill="#fff"/><circle cx="74" cy="80" r="2" fill="#fff"/></svg>`,
  crew: c => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#C9E8FF"/><path d="M26 100v-14q24-12 48 0v14z" fill="#F4F6FB" stroke="#141B3D" stroke-width="3"/><rect x="40" y="86" width="20" height="10" rx="2" fill="${c}" stroke="#141B3D" stroke-width="2"/>
<circle cx="50" cy="48" r="30" fill="#F4F6FB" stroke="#141B3D" stroke-width="3"/><path d="M28 48q0-18 22-18t22 18q0 16-22 16t-22-16z" fill="#0A2A2E" stroke="#141B3D" stroke-width="2.5"/>
<path d="M34 44q6-8 14-8" stroke="#7CFFCB" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/><circle cx="43" cy="50" r="3" fill="#7CFFCB"/><circle cx="57" cy="50" r="3" fill="#7CFFCB"/><path d="M45 57q5 3 10 0" stroke="#7CFFCB" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`,
};
FACE.bolt = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#FFE9DC"/><g transform="translate(6 2) scale(.78)">${BOLT_SVG.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></svg>`;

/* ---------- dialogue box ---------- */
let dlg = null, skipping = false;
function dialogueBox() {
  if (dlg) return dlg;
  const face = h('div', { class: 'dlg-face' }), who = h('div', { class: 'dlg-who' }), text = h('div', { class: 'dlg-text' });
  const next = h('button', { class: 'btn small orange dlg-next' }, 'Next ▸'), skip = h('button', { class: 'btn small panel dlg-skip' }, 'Skip story');
  const el = h('div', { class: 'dlg hidden' }, face, h('div', { class: 'dlg-body' }, who, text), next, skip);
  document.body.append(el);
  return dlg = { el, face, who, text, next, skip };
}
function talk(speaker, line, { auto = 0, canSkip = false, crewId } = {}) {
  const B = dialogueBox(); line = withName(line);
  B.el.classList.remove('hidden'); $('#bubble').classList.add('hidden');
  const C = crewId && CREW[crewId];
  const map = { nova: ['Flight Director Nova', FACE.nova], bolt: ['Bolt', FACE.bolt], story: ['', FACE.story], glitch: ['The Glitch', FACE.glitch], crew: [C ? `${C.name} · ${C.role}` : 'Crew', FACE.crew(C ? '#' + STATIONS.find(s => s.id === crewId).color.toString(16).padStart(6, '0') : '#FF7A3D')] };
  const [name, svg] = map[speaker] || map.story;
  B.face.innerHTML = svg; B.who.textContent = name; B.who.style.display = name ? '' : 'none';
  B.el.classList.toggle('narrate', speaker === 'story'); B.el.classList.toggle('villain', speaker === 'glitch');
  B.text.textContent = ''; B.skip.style.display = canSkip ? '' : 'none';
  if (S.settings.read) speak(line);
  return new Promise(res => {
    if (skipping) { res(); return; }
    let i = 0; const typer = setInterval(() => { i += 2; B.text.textContent = line.slice(0, i); if (i >= line.length) clearInterval(typer); }, 22);
    const done = () => { clearInterval(typer); B.next.onclick = null; SFX.tap(); res(); };
    B.next.onclick = e => { e.stopPropagation(); if (B.text.textContent.length < line.length) { clearInterval(typer); B.text.textContent = line; return; } done(); };
    B.skip.onclick = e => { e.stopPropagation(); skipping = true; hush(); done(); };
    if (auto) setTimeout(() => { if (B.next.onclick) done(); }, auto);
    setTimeout(() => B.next.focus(), 50);
  });
}
function talkEnd() { if (dlg) dlg.el.classList.add('hidden'); }
function screenFlash() { const f = h('div', { class: 'screen-flash' }); document.body.append(f); f.animate([{ opacity: 0 }, { opacity: .85 }, { opacity: 0 }, { opacity: .5 }, { opacity: 0 }], { duration: 700 }).onfinish = () => f.remove(); }
function bigToast(t) { const e = h('div', { class: 'toast-big' }, t); document.body.append(e); e.animate([{ transform: 'translateX(-50%) scale(.3)', opacity: 0 }, { transform: 'translateX(-50%) scale(1.1)', opacity: 1, offset: .2 }, { transform: 'translateX(-50%) scale(1)', opacity: 1, offset: .8 }, { transform: 'translateX(-50%) scale(1)', opacity: 0 }], { duration: 2600 }).onfinish = () => e.remove(); }
function hudShow(v) { $('#hud').classList.toggle('hidden', !v); $('#labels').classList.toggle('hidden', !v); $('#bolt').classList.toggle('hidden', !v); if (!v) $('#bubble').classList.add('hidden'); HUB.crewUI(v); }

/* ---------- crew ---------- */
const CREW = {
  control: { name: 'Max', role: 'Launch Engineer', lines: ['Spell it right, fly it right!', 'conferred has two r\'s!', 'Ten, nine, eight… just kidding!'] },
  starmap: { name: 'Luna', role: 'Star Navigator', lines: ['Know the meaning, find the way!', 'remote means far away. Like Earth!', 'I counted 900 stars today.'] },
  cargo: { name: 'Tank', role: 'Cargo Chief', lines: ['One box, two boxES!', 'You can\'t count water!', 'A loaf of bread, a bar of soap. Easy!'] },
  docking: { name: 'Zara', role: 'Docking Pilot', lines: ['an hour, a unicorn. Listen to the SOUND!', 'We play soccer. No "the"!', 'Smooth docking, Commander!'] },
  robot: { name: 'Gizmo', role: 'Robot Mechanic', lines: ['He HAS got. They HAVE got.', 'I fixed 12 robots before lunch!', 'Grandpa → He. Lisa and I → We.'] },
  comms: { name: 'Sparky', role: 'Radio Officer', lines: ['Full sentences, please. Over!', 'Capital at the start. Full stop at the end!', 'Over and out!'] },
  signal: { name: 'Dr. Ray', role: 'Signal Scientist', lines: ['Read the whole story first!', 'A fact can be checked. An opinion can\'t.', 'Answers come in story order.'] },
  science: { name: 'Dr. Nia', role: 'Science Officer', lines: ['The Strong Man Throws Eggs! T-S-M-T-E!', 'Deeper water pushes harder!', 'Ice → water is melting. Water → ice is freezing!'] },
  log: { name: 'Scout', role: 'Mission Writer', lines: ['Hook, 3 details, conclusion!', 'Use your 5 senses!', 'In conclusion… I love writing!'] },
};
const crewWants = id => !!S.story.finale || !!S.crewHome[id] || STATIONS.find(s => s.id === id).progress() >= .25;
function crewSync(animate) {
  const arrived = [];
  for (const st of STATIONS) {
    const want = crewWants(st.id);
    if (want && !S.crewHome[st.id]) { S.crewHome[st.id] = 1; arrived.push(st.id); }
    HUB.crewVisible(st.id, want, animate && arrived.includes(st.id));
  }
  if (arrived.length) save();
  refreshCrewChip();
  return arrived;
}
const crewCount = () => STATIONS.filter(s => S.crewHome[s.id] || S.story.finale).length;
function refreshCrewChip() {
  const parts = STATIONS.filter(s => partBuilt(s.id)).length;
  $$('.m-crew').forEach(e => e.innerHTML = `<b>${crewCount()}</b>/${STATIONS.length} crew`);
  $$('.m-goal').forEach(e => { e.className = 'm-goal' + (parts === STATIONS.length && !S.story.finale ? ' go' : ''); e.textContent = S.story.finale ? 'Base saved! 🎉' : parts === STATIONS.length ? 'Launch Day!' : `🚀 ${parts}/${STATIONS.length} parts`; });
}
const QUESTS = new Set();
const QUEST_KINDS = ['sci', 'sci', 'spellMC', 'meaning', 'ending', 'plural', 'proper', 'article', 'pronoun', 'be', 'haveGot', 'countSort', 'there', 'fixMC', 'factOp'];
function topUpQuests() {
  if (STORY_BUSY) return;
  const home = STATIONS.filter(s => HUB.crewOn(s.id)).map(s => s.id);
  [...QUESTS].forEach(id => { if (!home.includes(id)) { QUESTS.delete(id); HUB.setQuest(id, false); } });
  const free = shuffle(home.filter(id => !QUESTS.has(id)));
  while (QUESTS.size < Math.min(2, home.length) && free.length) { const id = free.pop(); QUESTS.add(id); HUB.setQuest(id, true); }
}
function tapCrew(id) {
  if (CUR || STORY_BUSY) return;
  const C = CREW[id]; audioInit(); SFX.tap();
  if (!QUESTS.has(id)) { HUB.crewSay(id, `${C.name}: ${pickOne(C.lines)}`); return; }
  QUESTS.delete(id); HUB.setQuest(id, false);
  const q = QB[pickOne(QUEST_KINDS)]();
  const card = h('div', { class: 'panel quest' });
  const ov = h('div', { class: 'overlay' }, card);
  const later = h('button', { class: 'btn small panel', style: { marginTop: '8px' }, onclick: () => { ov.remove(); QUESTS.add(id); HUB.setQuest(id, true); } }, 'Maybe later');
  const hold = h('div', { class: 'quest-hold' });
  card.append(h('div', { class: 'quest-who' }, h('span', { class: 'quest-face', html: FACE.crew('#' + STATIONS.find(s => s.id === id).color.toString(16).padStart(6, '0')) }), `📻 ${C.name} radios:`), hold, later);
  document.body.append(ov);
  const prevCur = CUR; CUR = { id: 'crew' };
  askQ(hold, q).then(async ok => {
    CUR = prevCur; later.remove();
    S.story.quests++; save();
    if (ok) { addStars(4); SFX.coin(); flash('+4 ⭐'); }
    const close = h('button', { class: 'btn orange', style: { marginTop: '12px' }, onclick: () => { ov.remove(); HUB.crewSay(id, ok ? 'Thanks, Commander! Over and out!' : 'Thanks! We\'ll practise that one.'); setTimeout(topUpQuests, 25000); } }, ok ? 'Over and out! ✓' : 'Got it');
    card.append(close); setTimeout(() => close.focus(), 60);
  });
}

/* ---------- the Glitch on the base ---------- */
const GLITCH_TAUNTS = () => [
  'Hee hee! You can\'t spell "impassable"!', 'My meteors are coming on Launch Day!', 'Bucket engine! Hee hee!',
  S.glitch.length ? `I hid ${S.glitch.length} mistakes in my box. Bet you can't fix them!` : 'You fixed all my glitches?! Grrr!',
  'One mouse, two… mouses? Hee hee!', 'An unicorn! A hour! Hee hee!', 'Is it evaporation or condensation? Hee hee!'];
function glitchSync() {
  if (S.story.finale || (S.home && S.home.escaped)) { HUB.glitchShow(false); return; }
  const parts = STATIONS.filter(s => partBuilt(s.id)).length;
  HUB.glitchShow(true); HUB.glitchSize(Math.max(.55, 1.45 - .1 * parts - Math.min(.25, S.fixed * .01)));
}
function tapGlitch() { if (STORY_BUSY || CUR) return; SFX.zap(); HUB.glitchZap(); bolt('The Glitch says: ' + pickOne(GLITCH_TAUNTS()), { ms: 4200 }); }

/* ---------- opening ---------- */
async function opening() {
  STORY_BUSY = true; skipping = false; HUB.lock(true);
  hudShow(false);
  HUB.showAll(true); STATIONS.forEach(s => HUB.crewVisible(s.id, true, false)); HUB.glitchShow(false);
  HUB.fly({ yaw: -.8, pitch: .5, dist: 36, tx: 0, ty: 3, tz: 0 }, 10); HUB.fly({ yaw: .2, pitch: .42, dist: 30, tx: 0, ty: 3, tz: 0 }, 9000);
  await talk('story', `This is ${BASE_NAME}.`, { canSkip: true });
  await talk('story', 'The crew is building a rocket. It flies on Wednesday!', { canSkip: true });
  if (!skipping) {
    SFX.boom(); screenFlash(); HUB.glitchShow(true); HUB.glitchSize(1.7);
    await HUB.fly({ yaw: .35, pitch: .45, dist: 38, tx: -2, ty: 6, tz: -2 }, 1200);
    await talk('glitch', 'Hee hee hee! I am the GLITCH!', { canSkip: true });
    HUB.glitchZap([0, 5, 0]); screenFlash(); await wait(250); HUB.glitchZap([0, 3, 0]); HUB.blastParts(); screenFlash();
    await wait(500);
    STATIONS.forEach((s, i) => setTimeout(() => HUB.crewVisible(s.id, false, true), i * 90));
    await wait(1600);
    await talk('glitch', 'I broke your rocket and mixed up your words! Hee hee!', { canSkip: true });
  } else { HUB.glitchShow(true); }
  skipping = false;
  HUB.showAll(false); STATIONS.forEach(s => HUB.crewVisible(s.id, false, false)); crewSync(false); glitchSync(); HUB.refresh();
  await HUB.rocketView();
  await talk('nova', `Commander ${S.name}! This is Flight Director Nova.`);
  await talk('nova', 'The Glitch broke our rocket! The crew flew away!');
  $('#bolt').classList.remove('hidden');
  await talk('bolt', "I'm Bolt. I'll help you!");
  await talk('nova', 'Play at each station. Fix it, and a part and a crew member come back.');
  await talk('nova', 'Then pass Launch Day to blast off and beat the Glitch!');
  await talk('bolt', "Let's go!");
  talkEnd();
  S.story.intro = 1; save();
  await HUB.overview(1200);
  hudShow(true); STORY_BUSY = false; HUB.lock(false);
}

/* ---------- spotlight tour ---------- */
function spot(target, text, { pad = 10, place = 'below' } = {}) {
  return new Promise(res => {
    const el = typeof target === 'function' ? target() : $(target);
    const r = el && el.offsetParent !== null ? el.getBoundingClientRect() : { left: innerWidth / 2 - 60, top: innerHeight / 2 - 40, width: 120, height: 80 };
    const hole = h('div', { class: 'tour-hole' });
    Object.assign(hole.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
    const next = h('button', { class: 'btn small orange' }, 'Next ▸');
    const tip = h('div', { class: 'tour-tip' }, h('div', { class: 'tour-text' }, text), next);
    const ov = h('div', { class: 'tour' }, hole, tip);
    document.body.append(ov);
    const tw = Math.min(380, innerWidth - 24); tip.style.width = tw + 'px';
    const x = Math.max(12, Math.min(innerWidth - tw - 12, r.left + r.width / 2 - tw / 2));
    let y = r.top + r.height + pad + 16;
    if (place === 'above' || y + 160 > innerHeight) y = Math.max(12, r.top - pad - 16 - 150);
    Object.assign(tip.style, { left: x + 'px', top: y + 'px' });
    SFX.tap(); readOut(text);
    const done = () => { ov.remove(); res(); };
    next.onclick = e => { e.stopPropagation(); done(); }; ov.onclick = e => { if (e.target === ov) done(); };
    setTimeout(() => next.focus(), 50);
  });
}
async function baseTour() {
  STORY_BUSY = true; HUB.lock(true);
  try {
    await HUB.overview(600);
    await spot('.mission-chip', 'Bring back all the crew and rocket parts!');
    const mid = () => STATIONS.map(s => HUB.labelEl(s.id)).filter(l => l && l.style.display !== 'none').map(l => { const r = l.getBoundingClientRect(); return { l, d: Math.hypot(r.left + r.width / 2 - innerWidth / 2, r.top + r.height / 2 - innerHeight * .45) + (r.left < 0 || r.right > innerWidth ? 9999 : 0) }; }).sort((x, y) => x.d - y.d)[0];
    await spot(() => (mid() || {}).l, 'Tap a station to play.');
    await spot('.star-chip', 'Right answers give you stars ⭐');
    await spot('.dock', 'Fix mistakes in the Glitch Box. Spend stars in the Hangar!', { place: 'above' });
    await spot('.menu-btn', 'Sound and help are here.');
    await spot('#bolt', "That's me! Tap me for tips.", { place: 'above' });
    await spot('#missionBtn', "Start here! Tap Today's Mission.", { place: 'above' });
    S.story.toured = 1; save();
    $('#missionBtn').classList.add('pulse-me'); setTimeout(() => $('#missionBtn').classList.remove('pulse-me'), 12000);
  } finally { STORY_BUSY = false; HUB.lock(false); topUpQuests(); }
}

/* ---------- coming back from a station ---------- */
const starsOfP = p => p >= .85 ? 3 : p >= .55 ? 2 : p >= .25 ? 1 : 0;
async function celebrateReturn(snap) {
  if (!snap || STORY_BUSY || !stationsRef()) { glitchSync(); topUpQuests(); return; }
  STORY_BUSY = true; HUB.lock(true);
  try {
    const changed = STATIONS.filter(s => s.progress() > (snap[s.id] || 0) + 1e-4).slice(0, 3);
    for (const s of changed) {
      await HUB.focusStation(s.id); SFX.build();
      const lab = HUB.labelEl(s.id); if (lab) lab.animate([{ transform: 'translate(-50%,-100%) scale(1)' }, { transform: 'translate(-50%,-100%) scale(1.25)' }, { transform: 'translate(-50%,-100%) scale(1)' }], { duration: 600 });
      const b = starsOfP(snap[s.id] || 0), a = starsOfP(s.progress());
      if (a > b) { SFX.fanfare(); bigToast(`${'★'.repeat(a)} ${s.name}!`); bolt(`${s.name} got ${a === 3 ? 'all three stars!' : a === 1 ? 'its first star!' : 'another star!'}`, { mood: 'happy' }); await wait(2000); }
      else { bolt(`${s.name} is getting stronger!`, { mood: 'happy', ms: 2200 }); await wait(1300); }
    }
    const arrived = crewSync(true);
    for (const id of arrived.slice(0, 3)) {
      const p = HUB.crewPos(id); if (p) await HUB.focusAt({ x: p.x, y: 1, z: p.z }, 12);
      await wait(1900); HUB.crewSay(id, `I'm back! I'm ${CREW[id].name}, the ${CREW[id].role}.`, 3.5); SFX.win(); await wait(2600);
    }
    for (const st of STATIONS) if (partBuilt(st.id) && !S.seenParts[st.id]) {
      S.seenParts[st.id] = 1; save();
      await HUB.rocketView(); flash('NEW PART!'); SFX.win(); HUB.celebrate(st.id); HUB.refresh();
      bolt(`${st.name} unlocked the ${st.part}!`, { mood: 'happy' }); await wait(2400);
    }
    glitchSync();
    if (STATIONS.every(s => partBuilt(s.id)) && !S.story.finale && !S.story.allParts) {
      S.story.allParts = 1; save(); await HUB.rocketView();
      await talk('nova', 'All the parts are built! Now pass Launch Day!'); talkEnd();
    }
    if (changed.length || arrived.length) await HUB.overview(1100);
  } finally { STORY_BUSY = false; HUB.lock(false); updateHUD(); refreshCrewChip(); setTimeout(topUpQuests, 400); }
}

/* ---------- Launch Day: meteor shower ---------- */
function meteorShower(scr, need) {
  const sky = h('div', { class: 'meteor-sky' }); scr.bg.append(sky);
  for (let i = 0; i < 9; i++) sky.append(h('i', { class: 'meteor', style: { left: (8 + Math.random() * 84) + '%', animationDelay: (-Math.random() * 6) + 's', animationDuration: (4 + Math.random() * 3) + 's' } }));
  const pips = h('div', { class: 'shield-pips' }, Array.from({ length: need }, () => h('i')));
  const bar = h('div', { class: 'glitch-bar' }, h('span', { class: 'gb-face', html: FACE.glitch }), h('div', {}, h('small', {}, "Glitch's meteor shield"), pips));
  return {
    bar,
    hit(ok, hits) {
      if (ok) { if (hits <= need) pips.children[need - hits].classList.add('off'); const beam = h('i', { class: 'laser', style: { left: (20 + Math.random() * 60) + '%' } }); scr.bg.append(beam); setTimeout(() => beam.remove(), 700); SFX.laser(); }
      else { bar.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 300 }); SFX.zap(); }
    },
  };
}

/* ---------- the ending ---------- */
async function ending({ preview = false } = {}) {
  STORY_BUSY = true; HUB.lock(true); hudShow(false);
  try {
    HUB.orbit(); HUB.glitchShow(true); HUB.glitchSize(1.1);
    await HUB.fly({ yaw: .35, pitch: .4, dist: 38, tx: -3, ty: 8, tz: -3 }, 1200);
    await talk('glitch', 'NOOO! You beat my meteors! How are you so SMART?!');
    HUB.glitchVanish(); SFX.boom(); screenFlash(); await wait(1800);
    if (!preview) { S.story.finale = 1; save(); }
    STATIONS.forEach(s => HUB.crewVisible(s.id, true, false));
    HUB.crewCheer(14);
    const fw = setInterval(() => { HUB.firework(); if (Math.random() < .6) HUB.firework(); SFX.tap(); }, 450);
    HUB.fly({ yaw: 1.2, pitch: .5, dist: 34, tx: 0, ty: 3, tz: 0 }, 4000);
    await talk('nova', `We made it to space! Thank you, Commander ${S.name}!`, { auto: 6000 });
    HUB.fly({ yaw: 2.6, pitch: .55, dist: 36, tx: 0, ty: 3, tz: 0 }, 4000);
    await talk('bolt', 'Look! Everyone is cheering for you!', { auto: 4500 });
    talkEnd(); await wait(1500); clearInterval(fw);
    await certificate(preview);
  } finally {
    if (preview && !S.story.finale) { crewSync(false); }
    HUB.reset(); glitchSync(); await HUB.overview(1000);
    hudShow(true); STORY_BUSY = false; HUB.lock(false); updateHUD(); refreshCrewChip(); topUpQuests();
    bolt(S.story.finale ? 'Now get ★★★ everywhere!' : 'That was a preview!', { ms: 6000 });
  }
}
function previewEnding() { if (STORY_BUSY) return; ending({ preview: true }); }
function certificate() {
  return new Promise(res => {
    const words = VOCAB.filter(v => boxOf(spKey(v)) >= 2).length;
    const sents = (S.sentences || []).filter(x => x.ok).length;
    const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const cert = h('div', { class: 'panel cert' },
      h('div', { class: 'cert-top' }, `★ ${BASE_NAME} ★`),
      h('h2', {}, 'Certified Astronaut'),
      h('p', {}, 'This certificate is given to'),
      h('div', { class: 'cert-name' }, S.name || 'Commander'),
      h('p', {}, 'for beating the Glitch!'),
      h('div', { class: 'cert-stats' }, h('span', {}, h('b', {}, String(words)), ' words spelled'), h('span', {}, h('b', {}, String(sents)), ' sentences written'), h('span', {}, h('b', {}, `${S.best.launch || 0}/20`), ' Launch Day best')),
      h('p', { class: 'cert-date' }, date + ' · signed, Flight Director Nova and Bolt'));
    const btns = h('div', { class: 'gu-row no-print', style: { justifyContent: 'center' } },
      h('button', { class: 'btn teal', onclick: () => printEl(cert) }, 'Print'),
      h('button', { class: 'btn orange', onclick: () => { ov.remove(); res(); } }, 'Back to base'));
    cert.append(btns);
    const ov = h('div', { class: 'overlay' }, cert);
    document.body.append(ov); confetti(120); SFX.fanfare();
  });
}

/* =========================================================
   HANGAR — spend stars on vehicles and rocket upgrades
   ========================================================= */
const HANGAR = {
  vehicles: [['dog', 'Robo-Dog', 30], ['drone', 'Quad Drone', 35], ['buggy', 'Moon Buggy', 45], ['hover', 'Hover Bike', 55], ['tower', 'Laser Light Tower', 60], ['truck', 'Monster Rover', 70], ['ufo', 'Friendly UFO', 80], ['sat', 'Satellite', 85], ['shuttle', 'Mini Shuttle', 95], ['mech', 'Mech Walker', 120], ['rex', 'Robo-Rex', 150]],
  paint: [['classic', 'Classic White', 0], ['lava', 'Lava Red', 40], ['ice', 'Ice Blue', 40], ['camo', 'Moon Camo', 50], ['galaxy', 'Galaxy Purple', 60], ['stealth', 'Stealth', 70], ['gold', 'Gold Rush', 100]],
  decal: [['none', 'No sticker', 0], ['bolt', 'Lightning Bolt', 30], ['stars', 'Star Burst', 30], ['race', 'Race Stripe', 35], ['flames', 'Hot Flames', 45], ['claw', 'Claw Marks', 45], ['shark', 'Shark Mouth', 55], ['seven', 'Number 7', 60]],
  flame: [['fire', 'Fire Orange', 0], ['plasma', 'Blue Plasma', 40], ['toxic', 'Toxic Green', 45], ['purple', 'Purple Power', 50], ['rainbow', 'Rainbow Blast', 100]],
};
const HG_TABS = [['vehicles', '🚙 Vehicles'], ['paint', '🎨 Paint'], ['decal', '⚡ Stickers'], ['flame', '🔥 Engine flame']];
const owns = (tab, id) => tab !== 'vehicles' && HANGAR[tab][0][0] === id || S.hangar.own.includes(tab + ':' + id);
const ownedVehicles = () => HANGAR.vehicles.map(v => v[0]).filter(id => owns('vehicles', id));
function applyHangar(focus) { HUB.setLook({ paint: S.hangar.paint, decal: S.hangar.decal, flame: S.hangar.flame }); return HUB.setVehicles(ownedVehicles(), focus); }
function refreshHangarBadge() {
  const can = Object.entries(HANGAR).some(([tab, list]) => list.some(([id, , p]) => !owns(tab, id) && (S.gems || 0) >= p));
  $$('.shop-btn').forEach(b => b.classList.toggle('can', can));
}
function openHangar(tab = 'vehicles') {
  if (CUR || STORY_BUSY) return;
  audioInit(); SFX.tap();
  const list = h('div', { class: 'shop-list' });
  const tabs = h('div', { class: 'shop-tabs' }, HG_TABS.map(([t, label]) => h('button', { class: 'shop-tab' + (t === tab ? ' on' : ''), onclick: () => { ov.remove(); openHangar(t); } }, label)));
  const nV = ownedVehicles().length;
  for (const [id, name, price] of HANGAR[tab]) {
    const have = owns(tab, id), eq = tab !== 'vehicles' && S.hangar[tab] === id;
    const img = h('img', { class: 'shop-pic', alt: name });
    const status = tab === 'vehicles' ? (have ? 'In your base ✓' : '') : eq ? 'On your rocket ✓' : have ? 'Yours' : '';
    let btn;
    if (tab === 'vehicles') btn = have ? h('button', { class: 'btn small panel', onclick: () => { ov.remove(); showVehicle(id, name); } }, 'Find it')
      : h('button', { class: 'btn small ' + ((S.gems || 0) >= price ? 'mint' : 'panel'), disabled: (S.gems || 0) >= price ? null : '', onclick: () => buy(tab, id, name, price) }, '💎 ' + price);
    else btn = eq ? h('button', { class: 'btn small panel', disabled: '' }, 'Equipped')
      : have ? h('button', { class: 'btn small teal', onclick: () => equip(tab, id, name) }, 'Use it')
      : h('button', { class: 'btn small ' + ((S.gems || 0) >= price ? 'mint' : 'panel'), disabled: (S.gems || 0) >= price ? null : '', onclick: () => buy(tab, id, name, price) }, '💎 ' + price);
    list.append(h('div', { class: 'shop-item' + (have ? ' have' : '') + (eq ? ' eq' : '') }, img, h('b', {}, name), h('small', {}, status || ' '), btn));
    img.src = tab === 'vehicles' ? HUB.thumb(id) : HUB.drawRocketIcon(tab === 'paint' ? id : S.hangar.paint, tab === 'decal' ? id : S.hangar.decal, tab === 'flame' ? id : null);
  }
  const ov = h('div', { class: 'overlay', onclick: e => { if (e.target === ov) ov.remove(); } }, h('div', { class: 'panel shop-panel' },
    h('button', { class: 'btn small panel close', onclick: () => ov.remove() }, 'Close'),
    h('h2', {}, '🛠️ Hangar'),
    h('p', { class: 'shop-sub' }, h('span', {}, 'You have '), h('b', {}, '💎 ' + (S.gems || 0)), h('span', {}, ` · Vehicles ${nV}/${HANGAR.vehicles.length}`)),
    tabs, list));
  document.body.append(ov);
  async function buy(t, id, name, price) {
    if ((S.gems || 0) < price) return;
    S.gems -= price; S.hangar.own.push(t + ':' + id); if (t !== 'vehicles') S.hangar[t] = id; save(); updateHUD(); refreshHangarBadge();
    ov.remove(); SFX.coin();
    if (t === 'vehicles') return showVehicle(id, name, true);
    showLook(t, name, true);
  }
  function equip(t, id, name) { S.hangar[t] = id; save(); ov.remove(); showLook(t, name, false); }
}
async function showVehicle(id, name, isNew) {
  STORY_BUSY = true; HUB.lock(true);
  try {
    applyHangar(id); await wait(50);
    const p = HUB.vehiclePos(id); if (p) await HUB.focusAt(p, id === 'sat' ? 30 : id === 'rex' || id === 'mech' ? 16 : 13);
    if (isNew) { SFX.build(); confetti(50); bolt(`Whoa! The ${name} joined ${BASE_NAME}!`, { mood: 'happy' }); } else bolt(`There's your ${name}!`);
    await wait(3200); await HUB.overview(1000);
  } finally { STORY_BUSY = false; HUB.lock(false); }
}
async function showLook(t, name, isNew) {
  STORY_BUSY = true; HUB.lock(true);
  try {
    applyHangar(); await HUB.rocketView();
    if (t === 'flame') HUB.engineTest(2.6);
    SFX.build(); if (isNew) confetti(50);
    bolt(t === 'flame' ? `Engine test! ${name} looks awesome!` : `Your rocket has ${name} now!`, { mood: 'happy' });
    await wait(3000); await HUB.overview(1000);
  } finally { STORY_BUSY = false; HUB.lock(false); }
}
function tapVehicle(id) { if (STORY_BUSY || CUR) return; const v = HANGAR.vehicles.find(x => x[0] === id); SFX.tap(); bolt(v ? `${v[1]}: ${pickOne(['Vroom vroom!', 'Beep beep!', 'Patrolling the base!', 'Ready for action, Commander!'])}` : 'Beep!', { ms: 2400 }); }

(