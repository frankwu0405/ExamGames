const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ ...devices['iPad (gen 7) landscape'] }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push('PE ' + e.message.slice(0, 200)));
  await p.goto('http://localhost:8765/desert/index.html?' + (process.env.QS || 'landing&auto&fresh')); const t0 = Date.now(); let n = 0;
  while (Date.now() - t0 < (+process.env.T || 150000)) { await p.waitForTimeout(+process.env.STEP || 4000); await p.screenshot({ path: `shots/F${String(n++).padStart(2, '0')}.png` });
    await p.evaluate(() => { const g = [...document.querySelectorAll('.start .go, .card .go, button.go')].find(b => b.offsetParent && !b.closest('.qp')); if (g) g.click(); }).catch(() => {}); }
  console.log(errs); await b.close(); })();
