// node _homes.cjs — photographs every home at a given stage (STAGE env) with families present
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 760, height: 520 } }); p.on('pageerror', e => console.log('PE', e.stack.slice(0, 400))); p.on('console', m => { if (/REJ|Error|error/.test(m.text()) && !/CORS|Failed to load/.test(m.text())) console.log('C', m.text().slice(0, 300)); });
  await p.addInitScript(() => { localStorage.clear(); localStorage.setItem('dinoValley.v1', JSON.stringify({ name: 'Test', dinos: ['tri', 'rex', 'para', 'raptor', 'stego', 'bronto', 'anky', 'pachy', 'spino', 'galli'] }));
    const freed = ['scar0', 'canyon0', 'canyon1', 'tower0', 'tower1', 'fort0', 'quarry0', 'quarry1', 'quarry2', 'quarry3', 'quarry4', 'quarry5', 'dune0', 'dune1', 'dune2', 'dune3', 'dune4', 'dune5'];
    const homes = {}; ['L9', 'L10', 'L11', 'L12', 'L13', 'L14', 'sci1', 'sci2', 'sci3', 'sci4', 'sci5', 'sci6', 'W9', 'W10', 'W11', 'W12', 'W13', 'W14'].forEach(t => homes[t] = { st: 0, best: 0, plays: 0 });
    localStorage.setItem('dinoDesert.v1', JSON.stringify({ v: 1, name: 'Test', t: Date.now() + 1e9, prologue: true, stops: {}, dinos: { dash: { g: .2, st: 1 } }, freed, q: { it: {}, due: [] }, isles: { homes, arrived: Object.keys(homes), intro: true } })); });
  await p.goto('file:///home/claude/work/desert/dist/isles.html?auto=1');
  for (let i = 0; i < 60; i++) { await p.waitForTimeout(1000); const s = await p.evaluate(() => window.__isles ? window.__isles.state().mode : 'none'); if (s === 'ride') break; }
  const list = (process.env.TPS || 'L9,L10,L11,L12,L13,L14,sci1,sci2,sci3,sci4,sci5,sci6,W9').split(',');
  for (const tp of list) { await p.evaluate(([t, st]) => { window.__isles.show(t, st); window.__isles.go(t); window.__isles.view(t); }, [tp, +(process.env.STAGE || 3)]); await p.waitForTimeout(+(process.env.WAIT || 5000)); await p.screenshot({ path: 'shots/h-' + tp + '-' + (process.env.STAGE || 3) + '.png' }); }
  await b.close();
})();
