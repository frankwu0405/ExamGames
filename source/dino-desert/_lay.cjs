const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ ...devices['iPad (gen 7) landscape'] }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push('PE ' + e.message.slice(0, 300))); p.on('console', m => { if (m.type() === 'error') errs.push('CE ' + m.text().slice(0, 200)); });
  if (process.env.SEED) await p.addInitScript(s => { localStorage.setItem('dinoDesert.v2', s); }, process.env.SEED);
  await p.goto('http://localhost:8765/desert/index.html?' + process.env.QS); const t0 = Date.now(); let n = 0, last = '';
  while (Date.now() - t0 < (+process.env.T || 280000)) { await p.waitForTimeout(5000);
    const st = await p.evaluate(() => { const d = window.__desert; const L = d.layers || {}; return JSON.stringify({ L: Object.fromEntries(Object.entries(L).map(([k, v]) => [k, [v.beaten, v.bossBeaten ? 'BB' : '', v.boss ? 'GATE' : '']])), freed: d.freed, dash: d.dash, say: (document.querySelector('.say.on') || {}).textContent, ly: window.__layer && window.__layer.state() }); }).catch(e => 'ERR');
    if (st !== last) { console.log(((Date.now() - t0) / 1000) | 0, st.slice(0, 260)); last = st; }
    if (process.env.GATE && !p.__warped && n >= 2) { const ok = await p.evaluate(() => { const s = window.__layer.state(); if (s.mode === 'ride' && !s.busy) { window.__layer.toGate(); return true; } return false; }).catch(() => false); if (ok) p.__warped = true; }
    if (n++ % 3 === 0) await p.screenshot({ path: `shots/Y${String(n).padStart(3, '0')}.png` });
    await p.evaluate(() => { const g = [...document.querySelectorAll('.start .go:not(.ghost)')].find(b => b.offsetParent); if (g) g.click(); }).catch(() => {}); }
  console.log(errs.slice(0, 10)); await b.close(); })();
