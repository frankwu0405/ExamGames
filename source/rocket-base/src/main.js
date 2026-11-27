
/* =============== boot =============== */
function nextGoal() {
  if (S.story.finale) return 'Get ★★★ everywhere!';
  const need = STATIONS.filter(s => !partBuilt(s.id)).map(s => s.name);
  if (!need.length) return 'All parts built! Now pass Launch Day!';
  return need.length <= 3 ? `Still to fix: ${need.join(', ')}.` : "Fix the stations. Or tap Today's Mission!";
}
function openMissionPanel() {
  SFX.tap();
  const rows = STATIONS.map(s => { const p = s.progress(), st = starsOfP(p), C = CREW[s.id];
    return h('tr', {}, h('td', {}, h('b', {}, s.name)), h('td', {}, partBuilt(s.id) ? h('b', { style: { color: 'var(--mint-d)' } }, '✓ ' + s.part) : h('span', { style: { color: 'var(--ink2)' } }, s.part)),
      h('td', {}, (S.crewHome[s.id] || S.story.finale) ? `✓ ${C.name}` : '—'), h('td', { style: { color: 'var(--yellow-d)', letterSpacing: '1px' } }, '★'.repeat(st) + '☆'.repeat(3 - st))); });
  const ov = h('div', { class: 'overlay', onclick: e => { if (e.target === ov) ov.remove(); } }, h('div', { class: 'panel' },
    h('button', { class: 'btn small panel close', onclick: () => ov.remove() }, 'Close'),
    h('h2', {}, 'Your mission'),
    h('ol', { class: 'mission-steps' },
      h('li', { class: S.story.intro ? 'ok' : '' }, 'Play at each station.'),
      h('li', { class: crewCount() === STATIONS.length ? 'ok' : '' }, 'Bring back all the crew and rocket parts.'),
      h('li', { class: S.story.finale ? 'ok' : '' }, 'Pass Launch Day to beat the Glitch!'),
      h('li', {}, 'Get ★★★ on every station.')),
    h('table', { class: 'report' }, h('tr', {}, h('th', {}, 'Station'), h('th', {}, 'Rocket part'), h('th', {}, 'Crew'), h('th', {}, 'Stars')), rows)));
  document.body.append(ov);
}
function toggleLook() {
  const off = document.body.classList.toggle('no-labels'); SFX.tap();
  $$('.eye-btn small').forEach(s => s.textContent = off ? 'Signs' : 'Look');
  $$('.eye-btn').forEach(b => b.classList.toggle('on', off));
  HUB.crewUI(!off);
  if (off) bolt('Tap 👁 again to bring the signs back.', { ms: 3000 });
}
function moreToggle(on) { const p = $('#morePop'); if (!p) return; p.classList.toggle('hidden', on == null ? !p.classList.contains('hidden') : !on); if (!p.classList.contains('hidden')) SFX.tap(); }
(async function boot() {
  $('#bolt').innerHTML = BOLT_SVG;
  $('#bolt').onclick = () => { if (STORY_BUSY) return; audioInit(); bolt(HOME.goal().t, { speak: true }); };
  const hud = $('#hud');
  const dockBtn = (icon, label, fn, cls = '', extra = null) => h('button', { class: 'dock-btn ' + cls, onclick: () => { if (!STORY_BUSY) fn(); } }, h('span', { class: 'dock-ic' }, icon), h('small', {}, label), extra);
  hud.append(h('div', { class: 'hud-top' },
    h('div', { class: 'hud-row' },
      h('div', { class: 'chip count exam-only' }, '⏱ ', h('b', { id: 'countH' }, examCountdown())),
      h('div', { class: 'chip star-chip' }, h('i', { class: 'star-ico' }), h('span', { id: 'starsH' }, S.stars)),
      h('div', { class: 'chip gem-chip', title: 'Crystals from Planet Krix' }, h('i', { class: 'gem-ico' }, '💎'), h('span', { id: 'gemsH' }, S.gems || 0)),
      h('button', { class: 'mission-chip exam-only', onclick: openMissionPanel, title: 'Your mission' }, h('span', { class: 'm-crew' }), h('span', { class: 'm-goal' }))),
    h('div', { class: 'hud-row' }, buildTray())),
    h('div', { class: 'hud-mission exam-only' }, h('button', { class: 'btn orange', id: 'missionBtn', onclick: () => { if (!STORY_BUSY) openMission(); } }, "🎯 Today's Mission"), h('div', { class: 'hud-hint' }, 'or tap any station · drag to look around')),
    h('div', { class: 'more-pop hidden', id: 'morePop' },
      dockBtn('🏗️', 'Base shop', () => { moreToggle(false); openBuild(); }, 'build-btn'),
      dockBtn('🛠️', 'Hangar', () => { moreToggle(false); openHangar(); }, 'shop-btn', h('i', { class: 'can-dot' })),
      dockBtn('👾', 'Glitch Box', () => { moreToggle(false); openGlitch(); }, 'glitch-btn', h('b', { class: 'glitch-count' }, '0'))),
    h('div', { class: 'dock' },
      dockBtn('🚶', 'Walk', () => WALK.toggle(), 'view-btn'),
      dockBtn('🏍', 'Fly', () => openTrip(), 'ride-btn'),
      dockBtn('☰', 'More', () => moreToggle(), 'more-btn')));
  addEventListener('pointerdown', e => { if (!e.target.closest('#morePop,.more-btn')) moreToggle(false); });
  HUB.init(); BASE.init(); WALK.init(); HOME.init(); HUB.onGlitch(tapGlitch); HUB.onVehicle(tapVehicle);
  applyHangar(); crewSync(false); glitchSync(); updateHUD(); refreshCrewChip(); refreshGlitch(); refreshHangarBadge();
  setInterval(updateHUD, 30000);
  if (await restoreFromLink()) return;
  protectStorage();
  hudShow(false);
  if (S.name) cloudStart();
  const built = STATIONS.filter(s => partBuilt(s.id)).length;
  const nameIn = h('input', { class: 'name-in', id: 'nameIn', type: 'text', maxlength: '16', placeholder: 'Your name', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Your name' });
  nameIn.value = S.name || '';
  const quiet = h('input', { type: 'checkbox', checked: S.settings.music ? null : '' });
  const go = async () => {
    const nm = nameIn.value.trim().replace(/\s+/g, ' ');
    if (!nm) { nameIn.classList.remove('shake'); void nameIn.offsetWidth; nameIn.classList.add('shake'); nameIn.focus(); SFX.no(); return; }
    if (await switchPlayer(nm.charAt(0).toUpperCase() + nm.slice(1))) return;
    S.name = nm.charAt(0).toUpperCase() + nm.slice(1);
    S.settings.music = !quiet.checked; save();
    await cloudStart(); // may offer to bring back a saved game for this name
    audioInit(); if (!S.settings.music) musicStop(); else musicStart();
    tc.remove(); try { speechSynthesis.getVoices(); } catch (e) {} SFX.win();
    S.story.intro = 1; S.story.toured = 1; save();
    if (!S.home.escaped) await HOME.escapeScene();
    else { hudShow(true); if (!WALK.on) await HUB.overview(600); bolt(`Welcome back, Commander! ${HOME.goal().t}`, { ms: 6500 }); }
    STATIONS.forEach(st => { if (partBuilt(st.id)) S.seenParts[st.id] = 1; }); save();
    refreshHangarBadge(); HOME.refreshGoal();
  };
  nameIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  const tc = h('div', { class: 'titlecard' },
    h('div', { class: 'mission' }, 'SEASON 2 · NEW PLANETS'),
    h('h1', { html: 'ROCKET<br><span>BASE</span>' }),
    h('p', {}, 'Fly your hoverbike to new planets. Answer questions to build colonies.'),
    h('label', { class: 'name-row', for: 'nameIn' }, h('span', { class: 'name-lbl' }, 'Commander'), nameIn),
    h('label', { class: 'quiet-row' }, quiet, ' No music'),
    h('button', { class: 'btn orange', style: { fontSize: '28px' }, onclick: go }, S.name ? 'Continue mission' : 'Start mission'));
  document.body.append(tc);
  setTimeout(() => { if (!matchMedia('(pointer:coarse)').matches) nameIn.focus(); }, 300);
})();
