const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 620 } }); const errs = []; p.on('pageerror', e => errs.push('PE ' + e.message.slice(0, 300))); p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/CORS|Failed to load|GL Driver|Multiple instances/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await p.addInitScript(() => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', 1); localStorage.clear(); localStorage.setItem('dinoValley.v1', JSON.stringify({ name: 'Test', intro: true, storyVer: 9, dinos: ['tri', 'rex', 'para', 'stego', 'raptor'], ch: { c2: 1, c3: 1, c4: 1 }, toured: 1, avatar: { a: 1 } }));
    localStorage.setItem('dinoDesert.v1', JSON.stringify({ v: 1, name: 'Test', t: Date.now() + 1e9, prologue: true, stops: { scar: { done: 1 }, canyon: { done: 1 } }, dinos: { dash: { g: .2, st: 1 } }, freed: ['scar0', 'canyon0', 'canyon1'], q: { it: {}, due: [] } })); });
  await p.goto('file:///home/claude/work/vprobe/index.html'); await p.waitForTimeout(9000);
  try { await p.click('text=Keep exploring', { timeout: 5000 }); } catch (e) { console.log('no title'); }
  const clicker = setInterval(() => p.evaluate(() => { const b = document.querySelector('.dlg:not(.hidden) .dlg-next'); if (b && !window.__vIsles) b.click(); }).catch(() => {}), 1500);
  let n = 0; const shot = t => p.screenshot({ path: 'shots/v' + (n++) + '-' + t + '.png' });
  await p.waitForTimeout(6000); await p.evaluate(() => { const iv = setInterval(() => { if (!window.__vIsles) return; }, 500); }); await p.waitForTimeout(6000); await shot('tour1'); await p.waitForTimeout(9000); await shot('tour2'); await p.waitForTimeout(12000); await shot('tour3'); await p.waitForTimeout(14000); await shot('after');
  console.log(JSON.stringify(await p.evaluate(() => window.__vIsles && window.__vIsles.state())));
  await p.evaluate(() => { const c = document.querySelector('div[style*="z-index:9000"]'); if (c) c.remove(); window.__dvApp.valley.islands.goTo('story'); }); await p.waitForTimeout(14000); await shot('story');
  await p.waitForTimeout(16000); await shot('arrive');
  console.log(JSON.stringify(await p.evaluate(() => window.__vIsles.state())));
  p.evaluate(() => { window.__vIsles.fix('L9'); }); let last = null, q = 0; const t0 = Date.now();
  while (Date.now() - t0 < 120000) { await p.waitForTimeout(300); const s = await p.evaluate(() => { const R = window.__dvxRoot; return { q: !!R.querySelector('.qp:not(.hide)') && !R.querySelector('.qp.ok,.qp.no'), id: window.__qn, busy: window.__vIsles.state().busy }; });
    if (s.q && s.id !== last) { last = s.id; await p.waitForTimeout(300); if (q === 1) await shot('q'); await p.evaluate(() => window.__answer(true)); q++; } if (!s.busy && q > 0) break; }
  await p.waitForTimeout(2500); await shot('fixed'); console.log('q', q, JSON.stringify(await p.evaluate(() => window.__vIsles.state())), errs.slice(0, 8));
  await b.close(); })();
