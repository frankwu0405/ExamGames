const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 620 } }); const errs = []; p.on('pageerror', e => errs.push('PE ' + e.message.slice(0, 300)));
  await p.addInitScript(() => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', 1); localStorage.clear(); localStorage.setItem('dinoValley.v1', JSON.stringify({ name: 'Test', intro: true, storyVer: 9, dinos: ['tri', 'rex', 'para', 'stego', 'raptor'], ch: { c2: 1, c3: 1, c4: 1 }, toured: 1, avatar: { a: 1 } }));
    localStorage.setItem('dinoDesert.v1', JSON.stringify({ v: 1, name: 'Test', t: Date.now() + 1e9, prologue: true, freed: ['scar0', 'canyon0', 'canyon1'], q: { it: {}, due: [] } })); });
  await p.goto('file:///home/claude/work/vprobe/index.html'); const t0 = Date.now(); await p.waitForTimeout(9000);
  try { await p.click('text=Keep exploring', { timeout: 4000 }); } catch (e) { console.log('no title'); }
  for (let i = 0; i < 8; i++) { await p.waitForTimeout(5000); await p.screenshot({ path: 'shots/w' + i + '.png' }); console.log(((Date.now() - t0) / 1000) | 0, await p.evaluate(() => JSON.stringify({ dlg: (document.querySelector('.dlg:not(.hidden) .dlg-text') || {}).textContent, busy: document.body.className, intro: window.__vIsles && window.__vIsles.S.isles.introV, st: window.__vIsles && window.__vIsles.state().busy }))); }
  console.log(errs); await b.close(); })();
