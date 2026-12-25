const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ ...devices[process.env.DEV || 'iPad (gen 7) landscape'] }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push('PE ' + e.message.slice(0, 300)));
  await p.addInitScript(() => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', 1); localStorage.clear(); localStorage.setItem('dinoValley.v1', JSON.stringify({ name: 'Test', intro: true, storyVer: 9, dinos: ['tri', 'rex', 'para', 'stego', 'raptor'], ch: { c2: 1, c3: 1, c4: 1 }, toured: 1, avatar: { a: 1 } }));
    localStorage.setItem('dinoDesert.v1', JSON.stringify({ v: 1, name: 'Test', t: Date.now() + 1e9, prologue: true, freed: ['scar0'], q: { it: {}, due: [] } })); });
  await p.goto('file:///home/claude/work/vprobe/index.html'); await p.waitForTimeout(12000);
  try { await p.tap('text=Keep exploring', { timeout: 5000 }); } catch (e) { console.log('no title', e.message.slice(0, 80)); }
  const t0 = Date.now();
  for (let i = 0; i < 30; i++) { await p.waitForTimeout(1500);
    const s = await p.evaluate(() => { const d = document.querySelector('.dlg:not(.hidden)'); let hit = null; if (d) { const n = d.querySelector('.dlg-next').getBoundingClientRect(); const e = document.elementFromPoint(n.x + n.width / 2, n.y + n.height / 2); hit = e && (e.id || e.className || e.tagName); }
      return { dlg: d && d.querySelector('.dlg-text').textContent.slice(0, 30), hit, vi: window.__vIsles && window.__vIsles.state().busy, intro: window.__vIsles && window.__vIsles.S.isles.introV }; });
    console.log(((Date.now() - t0) / 1000).toFixed(1), JSON.stringify(s)); if (i === 2) await p.screenshot({ path: 'shots/m0.png' });
    if (process.env.SKIP && i === 3) { await p.evaluate(() => window.__dvxRoot.querySelector('.skipi').click()); console.log('skipped'); }
    if (process.env.GROUND && s.vi) { const vp = p.viewportSize(); await p.touchscreen.tap(vp.width * .5, vp.height * .4); await p.mouse.click(vp.width * .6, vp.height * .35); }
    if (s.intro && !s.vi) break; }
  await p.screenshot({ path: 'shots/m1.png' }); console.log(await p.evaluate(() => window.__vIslesLog.join(' | '))); console.log(errs); await b.close(); })();
