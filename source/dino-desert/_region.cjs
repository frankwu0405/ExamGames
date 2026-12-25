// node _region.cjs <region> — plays one region by itself from a seeded save (earlier regions done), answers right except WRONG list
const { chromium } = require('playwright');
(async () => { const R = process.argv[2] || 'quarry', wrong = new Set((process.env.WRONG || '').split(',').filter(Boolean).map(Number));
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +(process.env.W || 640), height: +(process.env.H || 440) } }); const errs = []; p.on('pageerror', e => errs.push(e.stack.slice(0, 500))); p.on('console', m => { if (m.type() === 'error' && !/CORS|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await p.addInitScript((R) => { localStorage.clear(); const order = ['badlands', 'quarry', 'dunes', 'forest', 'palace']; const i = order.indexOf(R); const dinos = { dash: { g: .2, st: 2 }, brick: { g: 0, st: 0, joined: true } }; if (i > 1) dinos.spike = { g: 0, st: 0, joined: true }; if (i > 2) dinos.bo = { g: 0, st: 0, joined: true };
    const freed = ['scar0', 'canyon0', 'canyon1', 'tower0', 'tower1', 'fort0', 'brick']; const rs = {}; order.slice(1, i).forEach(r => rs[r] = { scar: { done: 1 }, canyon: { done: 1 }, tower: { done: 1 }, fort: { done: 1 } });
    localStorage.setItem('dinoDesert.v1', JSON.stringify({ v: 1, name: 'Test', t: Date.now() + 1e9, prologue: true, seenKing: true, stops: { scar: { done: 1 }, canyon: { done: 1 }, tower: { done: 1 }, fort: { done: 1 } }, rstops: rs, regions: order.slice(1, i + 1), seen: {}, dinos, freed, q: { it: {}, due: [] } })); }, R);
  await p.goto('file:///home/claude/work/desert/dist/index.html?auto=1&r=' + R);
  const t0 = Date.now(); let n = 0, qn = 0, lastShot = 0, lastQ = null;
  while (Date.now() - t0 < +(process.env.MAXT || 400000)) { await p.waitForTimeout(250);
    const st = await p.evaluate(() => ({ q: !!document.querySelector('.qp:not(.hide)') && !document.querySelector('.qp.ok,.qp.no'), go: document.querySelector('.start .go') ? document.querySelector('.start .go').textContent : null, qid: window.__qn, s: window.__state && window.__state() }));
    if (st.q && st.qid !== lastQ) { await p.waitForTimeout(400); lastQ = st.qid; await p.evaluate(r => window.__answer(r), !wrong.has(qn)); qn++; }
    if (st.go) { await p.waitForTimeout(700); if (st.go === 'Ride on!' || st.go === 'Glow Lagoon') { await p.screenshot({ path: 'shots/r' + String(n++).padStart(3, '0') + '.png' }); break; } try { await p.click('.start .go', { timeout: 2000 }); } catch (e) { } }
    if (Date.now() - lastShot > +(process.env.EVERY || 15000)) { lastShot = Date.now(); await p.screenshot({ path: 'shots/r' + String(n++).padStart(3, '0') + '.png' }); }
  }
  console.log(R, 'frames', n, 'questions', qn, 'errs', errs.slice(0, 5).map(e => e.slice(0, 260)), JSON.stringify(await p.evaluate(() => window.__state && window.__state())));
  await b.close(); })();
