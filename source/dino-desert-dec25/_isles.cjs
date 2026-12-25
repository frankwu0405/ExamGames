// node _isles.cjs [query] — opens Glow Lagoon with a seeded save, fixes some homes, takes screenshots
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +(process.env.W || 1000), height: +(process.env.H || 700) } }); const errs = []; p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  await p.addInitScript((seed) => { try { localStorage.clear(); localStorage.setItem('dinoValley.v1', JSON.stringify({ name: 'Test', dinos: ['tri', 'rex', 'para', 'raptor', 'stego', 'tri', 'bronto', 'ptera', 'anky'] }));
    localStorage.setItem('dinoDesert.v1', JSON.stringify({ v: 1, name: 'Test', t: Date.now() + 1e9, prologue: true, stops: { scar: { done: true }, canyon: { done: true } }, dinos: { dash: { g: .2, st: 1 }, brick: { g: 0, st: 0, joined: true } }, freed: ['scar0', 'canyon0', 'canyon1'], q: { it: {}, due: [] }, isles: seed ? JSON.parse(seed) : undefined })); } catch (e) { } }, process.env.ISLES || '');
  await p.goto('file:///home/claude/work/desert/dist/isles.html' + (process.argv[2] || '?auto=1'));
  let n = 0; const shot = async (tag) => p.screenshot({ path: 'shots/i' + String(n++).padStart(2, '0') + '-' + tag + '.png' });
  const until = async (fn, ms = 60000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn)) return true; await p.waitForTimeout(250); } return false; };
  await until(() => window.__isles && window.__isles.state().mode === 'ride', 120000); await shot('start');
  const answerRound = async (wrong = []) => { let q = 0, last = null; const t0 = Date.now(); while (Date.now() - t0 < 120000) { const s = await p.evaluate(() => ({ q: !!document.querySelector('.qp:not(.hide)') && !document.querySelector('.qp.ok,.qp.no'), id: window.__qn, st: window.__isles.state() }));
      if (s.q && s.id !== last) { last = s.id; await p.waitForTimeout(300); if (q === 2) await shot('q'); await p.evaluate(r => window.__answer(r), !wrong.includes(q)); q++; }
      if (!s.st.busy && q > 0) break; await p.waitForTimeout(200); } return q; };
  for (const [tp, times] of (process.env.FIX || 'L9:3,sci5:1').split(',').map(x => x.split(':'))) { for (let k = 0; k < +times; k++) { await p.evaluate(t => { window.__isles.go(t); }, tp); await p.waitForTimeout(600); await p.evaluate(t => { window.__isles.fix(t); }, tp); const q = await answerRound(); await p.waitForTimeout(800); await shot(tp + '-' + k); console.log(tp, k, 'questions', q); } }
  await p.waitForTimeout(4000); await shot('end'); await p.evaluate(() => document.querySelector('.hud button').click()); await p.waitForTimeout(500); await shot('map');
  console.log('errs', errs.slice(0, 6), JSON.stringify(await p.evaluate(() => window.__isles.state())));
  await b.close();
})();
