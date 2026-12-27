// The desert's progress lives in a `desert` section inside Lemon's Dino Valley save (localStorage "dinoValley.v1"),
// so it travels with the valley's cloud save and the valley can see who has been freed.
// Rules, same as the valley's: never overwrite newer progress. The cloud copy is only written when this device
// already holds the newest cloud version; otherwise the valley's own "Bring it back?" check sorts it out next time.
// The hidden test copy (built with TEST=1) uses its own keys and never touches the cloud, so it can't read or write Lemon's real save.
const TEST = typeof __TEST__ !== 'undefined' && __TEST__;
const KEY = TEST ? 'dinoValleyTest.v1' : 'dinoValley.v1', SPARE = TEST ? 'dinoDesertTest.v1' : 'dinoDesert.v2';
const CLOUD = 'https://firestore.googleapis.com/v1/projects/exam-games/databases/(default)/documents/saves/', API = 'AIzaSyB9v9S8A1nMQ2_TiKxtNFO4GUuc26WrZSE';

export const fresh = () => ({ v: 1, at: 0, raid: false, stops: {}, freed: [], dash: { stage: 'Hatchling', growth: .55 }, hard: false, openAll: false });
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const valley = () => { const j = read(KEY); return j && typeof j === 'object' ? j : null; };
const empty = j => !j.amber && !Object.keys(j.items || {}).length && !(j.dinos || []).length && !(j.outpost || []).length;

export function load() {
  const j = valley(), spare = read(SPARE); let d = j && j.desert;
  if (spare && (!d || (spare.at || 0) > (d.at || 0))) d = spare; // progress made before there was a valley save
  const sv = Object.assign(fresh(), d || {}, { dash: Object.assign(fresh().dash, (d && d.dash) || {}) });
  // mockLog: every handed-in mock paper, in the format Frank's Teacher dashboard reads (exam-alignment plan, 27 Dec).
  // It lives at the TOP of the valley save, next to desert, not inside it; in memory it rides on the desert object.
  sv.mockLog = Array.isArray(j && j.mockLog) ? j.mockLog : Array.isArray(sv.mockLog) ? sv.mockLog : [];
  return sv;
}
export const ranger = () => { const j = valley(); return (j && j.name) || ''; };

let cloudT = 0;
export function save(d) {
  d.at = Date.now(); const j = valley();
  try {
    if (j && !empty(j)) { const { mockLog, ...desert } = d; j.desert = desert; if (Array.isArray(mockLog)) j.mockLog = mockLog.slice(0, 20); j.savedAt = d.at; localStorage.setItem(KEY, JSON.stringify(j)); localStorage.removeItem(SPARE); if (!TEST) { clearTimeout(cloudT); cloudT = setTimeout(push, 1500); } }
    else localStorage.setItem(SPARE, JSON.stringify(d));
  } catch { }
}

// ---- cloud: the same format the valley writes (its gp() packing, then deflate or plain JSON, base64url)
function pack(t) {
  t = JSON.parse(JSON.stringify(t)); delete t.savedAt; delete t.log;
  t.items = Object.fromEntries(Object.entries(t.items || {}).map(([i, e]) => [i, [e.box, e.c, e.w, ...(e.miss || []).slice(0, 2)]]));
  t.missLog = (t.missLog || []).slice(0, 40).map(i => [Math.round(i.t / 6e4), i.key, i.given || '', i.ctx || '']);
  t.trap = Object.fromEntries(Object.entries(t.trap || {}).map(([i, e]) => [i, [e.n || 1, e.hits || 0, e.done ? 1 : 0, Math.round((e.first || 0) / 6e4), Math.round((e.last || 0) / 6e4), e.given || '', e.lastMission || 0, Math.round((e.doneAt || 0) / 6e4)]]));
  const A = Object.keys(t.exp || {}).pop(); t.exp = A ? { [A]: t.exp[A] } : {}; return t;
}
const b64 = u => { let s = ''; u.forEach(c => s += String.fromCharCode(c)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
async function encode(j) { const t = new TextEncoder().encode(JSON.stringify(pack(j)));
  if (window.CompressionStream) try { const s = new Blob([t]).stream().pipeThrough(new CompressionStream('deflate-raw')); return 'z' + b64(new Uint8Array(await new Response(s).arrayBuffer())); } catch { }
  return 'j' + b64(t); }
const fields = o => ({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v }])) });
export const cloud = { state: 'off', err: '' };
async function push() {
  if (TEST) return;
  const j = valley(); if (!j || !j.cloudCode || j.cloudOff === j.cloudCode || empty(j)) { cloud.state = 'off'; return; }
  try {
    const url = CLOUD + encodeURIComponent(j.cloudCode) + '?key=' + API;
    const r = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (r.ok) { const doc = await r.json(); const t = +doc.fields.t.integerValue; if (t !== j.cloudT) { cloud.state = 'newer-in-cloud'; return; } } // someone saved somewhere else: don't overwrite it
    else if (r.status !== 404) throw new Error('HTTP ' + r.status);
    const t = Date.now(), d = await encode(j);
    const w = await fetch(url, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, keepalive: d.length < 6e4, body: JSON.stringify(fields({ d, t, game: 'Dino Valley' })) });
    if (!w.ok) throw new Error('HTTP ' + w.status);
    const now = valley() || j; now.cloudT = t; now.savedAt = t; localStorage.setItem(KEY, JSON.stringify(now)); cloud.state = 'saved';
  } catch (e) { cloud.state = 'error'; cloud.err = String(e.message || e); }
}
