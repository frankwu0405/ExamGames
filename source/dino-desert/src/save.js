// Progress: on this device, and in the cloud under DESERT-<NAME> (same Firestore project as the other games).
// The name comes from Lemon's Dino Valley save on this device when there is one.
const KEY = 'dinoDesert.v1', PROJECT = 'exam-games', APIKEY = 'AIzaSyB9v9S8A1nMQ2_TiKxtNFO4GUuc26WrZSE', PREFIX = 'DESERT-', GAME = 'Dino Valley: The Desert King';
const URL = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const fresh = () => ({ v: 1, name: '', t: 0, prologue: false, stops: {}, dinos: { dash: { g: .55, st: 0 } }, freed: [], q: { it: {}, due: [] }, openAll: false });
export const S = (() => { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) return Object.assign(fresh(), s); } catch (e) { } return fresh(); })();
export function valleyName() { try { return (JSON.parse(localStorage.getItem('dinoValley.v1') || 'null') || {}).name || ''; } catch (e) { return ''; } }
const docId = n => { const a = String(n || '').toUpperCase().replace(/[^\p{L}\p{N}]/gu, '').slice(0, 20); return a ? PREFIX + a : ''; };
let pushT = 0;
export function save(cloud = true) {
  S.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  if (cloud && S.name) { clearTimeout(pushT); pushT = setTimeout(push, 800); }
}
async function push() {
  const id = docId(S.name); if (!id) return;
  try { await fetch(`${URL}/saves/${encodeURIComponent(id)}?key=${APIKEY}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, keepalive: true,
    body: JSON.stringify({ fields: { d: { stringValue: JSON.stringify(S) }, t: { integerValue: String(S.t) }, game: { stringValue: GAME } } }) }); } catch (e) { }
}
// on start: if the cloud copy for this name is newer, use it; otherwise send ours up
export async function sync(name) {
  const id = docId(name); if (!id) return false;
  if (S.name && docId(S.name) !== id) { Object.keys(S).forEach(k => delete S[k]); Object.assign(S, fresh()); } // a different name starts fresh (unless the cloud has theirs)
  try {
    const r = await fetch(`${URL}/saves/${encodeURIComponent(id)}?key=${APIKEY}`, { signal: AbortSignal.timeout(4000) });
    if (r.ok) { const j = await r.json(); const c = JSON.parse(j.fields.d.stringValue); if (c && c.v === 1 && c.t > S.t) { Object.keys(S).forEach(k => delete S[k]); Object.assign(S, fresh(), c); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } return true; } }
  } catch (e) { }
  S.name = name; save(); return false;
}
export function startOver() { const n = S.name; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, fresh(), { name: n }); save(); }
