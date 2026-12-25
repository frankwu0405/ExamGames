const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 620 } }); const errs = []; p.on('pageerror', e => errs.push('PE ' + e.message.slice(0, 300)));
  await p.addInitScript(() => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', 1); localStorage.clear(); localStorage.setItem('dinoValley.v1', JSON.stringify({ name: 'Test', intro: true, storyVer: 9, dinos: ['tri', 'rex', 'para', 'stego', 'raptor'], ch: { c2: 1, c3: 1, c4: 1 }, toured: 1, avatar: { a: 1 } }));
    localStorage.setItem('dinoDesert.v1', JSON.stringify({ v: 1, name: 'Test', t: Date.now() + 1e9, prologue: true, freed: ['scar0', 'canyon0', 'canyon1', 'quarry0'], isles: { homes: { L9: { st: 2, best: 7, plays: 2 } }, arrived: ['L9'], introV: true }, q: { it: {}, due: [] } })); });
  await p.goto('file:///home/claude/work/vprobe/index.html?go=science'); await p.waitForTimeout(9000);
  try { await p.click('text=Keep exploring', { timeout: 4000 }); } catch (e) { console.log('no title'); }
  await p.waitForTimeout(8000); await p.screenshot({ path: 'shots/g0.png' }); console.log(await p.evaluate(() => JSON.stringify([window.__vIsles.state(), location.search, !!document.querySelector('div[style*="z-index:9000"]')])));
  await p.waitForTimeout(14000); await p.screenshot({ path: 'shots/g1.png' });
  await p.evaluate(() => window.__dvApp.valley.islands.goTo('story')); await p.waitForTimeout(9000); await p.screenshot({ path: 'shots/g2.png' }); console.log(await p.evaluate(() => JSON.stringify([window.__vIsles.state(), window.__vIsles.homes.L9.stage, window.__vIsles.S.isles.homes.L9])));
  // desert page loads
  const d = await b.newPage({ viewport: { width: 900, height: 620 } }); d.on('pageerror', e => errs.push('DPE ' + e.message.slice(0, 300))); await d.goto('file:///home/claude/work/vprobe/desert/index.html'); await d.waitForTimeout(8000); await d.screenshot({ path: 'shots/g3.png' });
  console.log(errs); await b.close(); })();
