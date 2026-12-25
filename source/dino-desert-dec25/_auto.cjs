// node _auto.cjs "<wrong indexes, comma>" <shot every ms> [w h] [query] — plays by itself; answers right except the listed question numbers
const { chromium } = require('playwright');
(async () => {
  const wrong = new Set((process.argv[2] || '').split(',').filter(Boolean).map(Number)), every = +(process.argv[3] || 1000);
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +(process.argv[4] || 1000), height: +(process.argv[5] || 700) } }); const errs = []; p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript((seed) => { try { localStorage.clear(); if (seed) localStorage.setItem('dinoDesert.v1', seed); } catch (e) { } }, process.env.SEED || '');
  await p.goto('file:///home/claude/work/desert/dist/index.html' + (process.argv[6] || '?auto=1'));
  const t0 = Date.now(); let n = 0, qn = 0, lastShot = 0, lastQ = null;
  while (Date.now() - t0 < +(process.env.MAXT || 150000)) {
    await p.waitForTimeout(200);
    const st = await p.evaluate(() => ({ q: !!document.querySelector('.qp:not(.hide)') && !document.querySelector('.qp.ok,.qp.no'), go: !!document.querySelector('.start .go'), qid: window.__qn, s: window.__state && window.__state() }));
    if (st.q && st.qid !== lastQ || (st.q && Math.random() < .05)) { if (st.qid !== lastQ) { await p.waitForTimeout(500); lastQ = st.qid; const right = !wrong.has(qn); qn++; await p.evaluate(r => window.__answer(r), right); } }
    if (st.go) { await p.waitForTimeout(800); await p.click('.start .go'); }
    if (Date.now() - lastShot > every) { lastShot = Date.now(); await p.screenshot({ path: 'shots/a' + String(n++).padStart(3, '0') + '.png' }); }
    if (st.s && st.s.stops && st.s.stops[process.env.UNTIL || 'fort'] && st.s.mode === 'ride') { await p.waitForTimeout(1500); await p.screenshot({ path: 'shots/a' + String(n++).padStart(3, '0') + '.png' }); break; }
  }
  console.log('frames', n, 'questions', qn, 'errs', errs.slice(0, 4), JSON.stringify(await p.evaluate(() => window.__state && window.__state())));
  await b.close();
})();
