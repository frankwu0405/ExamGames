const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ ...devices['iPad (gen 7) landscape'] }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push('PE ' + e.message.slice(0, 200)));
  await ctx.route(/firestore|no-cloud/, r => r.abort());
  await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); localStorage.setItem('dinoValley.v1', JSON.stringify({ name: 'Lemon', intro: true, storyVer: 9, amber: 50, dinos: ['rex', 'stego', 'raptor', 'para', 'bronto'], ch: { c2: 1, c3: 1, c4: 1 }, toured: 1, avatar: { a: 1 }, items: {} })); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(12000);
  try { await p.click('text=Keep exploring', { timeout: 5000 }); } catch (e) { console.log('no title'); }
  const t0 = Date.now(); let n = 0;
  while (Date.now() - t0 < 230000 && !p.url().includes('desert')) { await p.waitForTimeout(2500);
    let s; try { s = await p.evaluate(() => { const d = document.querySelector('.dlg:not(.hidden)'); const go = document.querySelector('.desert-go'); return { who: d && d.querySelector('.dlg-who') && d.querySelector('.dlg-who').textContent, t: d && d.querySelector('.dlg-text').textContent.slice(0, 70), king: (() => { const k = document.querySelector('.desert-king-box'); return k && k.style.display !== 'none' ? k.textContent.slice(0, 60) : null; })(), go: go && go.offsetParent ? go.textContent : null, btns: [...document.querySelectorAll('.dlg:not(.hidden) button, .desert-card button')].filter(e => e.offsetParent).map(e => e.textContent).slice(0, 4) }; }); } catch (e) { break; }
    console.log(((Date.now() - t0) / 1000) | 0, JSON.stringify(s)); if (n++ % 3 === 0) await p.screenshot({ path: `shots/L${String(n).padStart(2, '0')}.png` });
    try { const nx = p.locator('.dlg:not(.hidden) .dlg-next'); if (await nx.count()) await nx.first().click({ force: true, timeout: 800 }); } catch (e) { }
    if (s && s.king) { try { await p.evaluate(() => document.querySelector('.desert-king-box button').click()); } catch (e) { } }
    try { const c = p.locator('.desert-card button'); if (await c.count()) await c.first().click({ force: true, timeout: 800 }); } catch (e) { }
    if (s && s.go) { try { await p.click('.desert-go', { force: true, timeout: 800 }); } catch (e) { } } }
  await p.waitForTimeout(8000); console.log('url', p.url()); await p.screenshot({ path: 'shots/Lend.png' }); console.log(errs); await b.close(); })();
