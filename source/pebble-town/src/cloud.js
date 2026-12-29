// Cloud save + message box (Firebase Firestore over plain HTTPS; no SDK, stays tiny, fails silently when offline).
import { S, save, packSave, unpackSave, onSave, writeSave } from './core.js';
const PROJECT = 'exam-games', KEY = 'AIzaSyB9v9S8A1nMQ2_TiKxtNFO4GUuc26WrZSE';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const GAME = 'Pebble Town';
export const cloud = { last: 0, err: '', busy: false };
export const idFor = name => { const n = String(name || '').toUpperCase().replace(/[^\p{L}\p{N}]/gu, '').slice(0, 20); return n ? 'PEBBLE-' + n : ''; };
const seg = id => encodeURIComponent(id);
const fields = o => ({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v }])) });
let lastSent = '', timer = 0;
// How much she has done. Only grows while she plays, so it tells which copy is ahead (timestamps can't: an old device saves "newer").
export const progressOf = o => { if (!o) return 0; let n = 0; for (const r of Object.values(o.items || {})) n += (r.c || 0) + (r.w || 0);
  return n + ((o.wb && o.wb.marks) || '').length * 3 + ((o.gb && o.gb.marks) || '').length * 3 + ((o.natb && o.natb.marks) || '').length * 3 + ((o.numb && o.numb.marks) || '').length * 3 + Object.keys((o.wi && o.wi.parts) || {}).length * 2 + (o.decor || []).length + (o.home ? o.home.rev || 0 : 0) + ((o.storm && o.storm.runs) || 0) + Object.values((o.gs && o.gs.h) || {}).reduce((a, v) => a + v * 3, 0) + Object.values(o.exam || {}).reduce((a, e) => a + (e.runs || 0) * 10, 0); };
export const summary = o => `${o.coins || 0} coins, ${((o.wb && o.wb.marks) || '').length}/28 Word Island bridge planks, ${((o.gb && o.gb.marks) || '').length}/28 Grammar Isle planks, ${Object.keys(o.items || {}).length} words practised`;
// The copy that is ahead wins; questions she practised only on the other device are kept too.
export function mergeSaves(win, other) { const o = JSON.parse(JSON.stringify(win)); o.items = o.items || {};
  for (const [k, r] of Object.entries((other && other.items) || {})) { const m = o.items[k]; if (!m || (r.c || 0) + (r.w || 0) > (m.c || 0) + (m.w || 0)) o.items[k] = r; }
  if (!other) return o;
  // bridges: never go backwards, whichever copy won
  for (const b of ['wb', 'gb', 'natb', 'numb']) if (other[b] && ((other[b].marks || '').length > ((o[b] && o[b].marks) || '').length)) o[b] = JSON.parse(JSON.stringify(other[b]));
  // Word Island: keep everything either copy has built or unlocked
  { const keys = [...new Set([...((o.home && o.home.keys) || []), ...((other.home && other.home.keys) || [])])];   // keys never go backwards
  if (other.home && (!o.home || (other.home.rev || 0) > (o.home.rev || 0))) o.home = JSON.parse(JSON.stringify(other.home));
  if (o.home && keys.length) o.home.keys = keys; }
  if (other.wi) { const w = o.wi = o.wi || {}; for (const f of ['ok', 'parts', 'decor', 'land']) { w[f] = w[f] || {}; for (const [k, v] of Object.entries(other.wi[f] || {})) if (typeof v !== 'number' ? !w[f][k] : !(w[f][k] >= v)) w[f][k] = v; } }
  // station counters (finals practice finishing a building) never go backwards
  if (other.bricks) { const bk = o.bricks = o.bricks || {}; for (const [k, v] of Object.entries(other.bricks)) if (!(bk[k] >= v)) bk[k] = v; }
  if (other.me) { if (!o.me) o.me = JSON.parse(JSON.stringify(other.me)); else o.me.own = [...new Set([...(o.me.own || []), ...(other.me.own || [])])]; }
  if (other.gs) { const g = o.gs = o.gs || { h: {}, pend: [] }; g.h = g.h || {}; for (const [k, v] of Object.entries(other.gs.h || {})) if (!(g.h[k] >= v)) g.h[k] = v; g.pend = [...new Set([...(g.pend || []), ...(other.gs.pend || [])])]; }
  if (other.ni) { const g = o.ni = o.ni || { h: {}, pend: [] }; g.h = g.h || {}; for (const [k, v] of Object.entries(other.ni.h || {})) if (!(g.h[k] >= v)) g.h[k] = v; g.pend = [...new Set([...(g.pend || []), ...(other.ni.pend || [])])]; if (other.ni.open) g.open = other.ni.open; }
  if (other.nu) { const g = o.nu = o.nu || { h: {}, pend: [] }; g.h = g.h || {}; for (const [k, v] of Object.entries(other.nu.h || {})) if (!(g.h[k] >= v)) g.h[k] = v; g.pend = [...new Set([...(g.pend || []), ...(other.nu.pend || [])])]; if (other.nu.open) g.open = other.nu.open; }
  // Exam Hall papers: runs and best scores never go backwards
  if (other.drills) { const d = o.drills = o.drills || {}; for (const [isle, v] of Object.entries(other.drills)) { const m = d[isle] = d[isle] || { best: {} }; m.best = m.best || {}; for (const [id, st] of Object.entries((v && v.best) || {})) m.best[id] = Math.max(m.best[id] || 0, st || 0); m.runs = Math.max(m.runs || 0, (v && v.runs) || 0); } }   // quick-fire drills: best stars per drill never go down
  if (other.exam) { const e = o.exam = o.exam || {}; for (const [k, v] of Object.entries(other.exam)) { const m = e[k]; if (!m || (v.runs || 0) > (m.runs || 0)) e[k] = JSON.parse(JSON.stringify(v)); if (e[k] && m) e[k].best = Math.max(e[k].best || 0, m.best || 0, v.best || 0); } }
  // the shared paper record: join both, one entry per hand-in time (the newer copy of an entry wins), newest 20
  if (other.mockLog || o.mockLog) { const by = new Map(); for (const e of [...(other.mockLog || []), ...(o.mockLog || [])]) if (e && e.at) { const m = by.get(e.at); if (!m || (e.teach != null && m.teach == null)) by.set(e.at, e); }
    o.mockLog = [...by.values()].sort((a, b) => b.at - a.at).slice(0, 20); if (other.mockLogSeeded) o.mockLogSeeded = 1; }
  // Study stickers never disappear
  if (other.study && other.study.st) { const t = o.study = o.study || { st: {} }; t.st = t.st || {}; for (const [k, v] of Object.entries(other.study.st)) if (!t.st[k]) t.st[k] = v; }
  // festival things she bought never disappear
  if (other.fest) o.fest = [...new Set([...(o.fest || []), ...other.fest])];
  // the practice test and the daily ticket: the best score, a lit lamp and a used ticket never go backwards
  if (other.lamp) { const L = o.lamp = o.lamp || { runs: 0, best: 0, lit: 0 }; L.runs = Math.max(L.runs || 0, other.lamp.runs || 0); L.best = Math.max(L.best || 0, other.lamp.best || 0); if (other.lamp.lit) L.lit = 1; if ((other.lamp.at || 0) > (L.at || 0)) { L.last = other.lamp.last; L.at = other.lamp.at; } }
  if (other.ticket) { const t = o.ticket = o.ticket || { day: '', days: 0 }; t.days = Math.max(t.days || 0, other.ticket.days || 0); if ((other.ticket.day || '') > (t.day || '')) t.day = other.ticket.day; }
  if (other.rail) { const r = o.rail = o.rail || {}; for (const f of ['met', 'open', 'l2']) if (other.rail[f]) r[f] = other.rail[f]; r.jobs = r.jobs || {}; for (const [k, v] of Object.entries(other.rail.jobs || {})) if (!(r.jobs[k] >= v)) r.jobs[k] = v; }
  if (other.story) { o.story = o.story || {}; for (const [k, v] of Object.entries(other.story)) if (!o.story[k]) o.story[k] = v; }
  return o; }
async function cloudAhead() { try { const g = await fetchSave(S.cloudCode); return progressOf(g.save) > progressOf(S) ? g : null; } catch (e) { return null; } }
export async function syncNow(force) {
  if (!S.cloudCode || cloud.busy) return false;
  try {
    cloud.busy = true;
    if (!force) { const g = await cloudAhead(); if (g) { cloud.ahead = g; cloud.err = 'The cloud copy has more progress'; cloud.busy = false; return false; } }
    const d = await packSave();
    if (!force && d === lastSent) { cloud.busy = false; return true; }
    const r = await fetch(`${BASE}/saves/${seg(S.cloudCode)}?key=${KEY}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, keepalive: d.length < 60000, body: JSON.stringify(fields({ d, t: Date.now(), game: GAME })) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    lastSent = d; cloud.last = Date.now(); cloud.err = ''; cloud.busy = false; rollBackup(d); return true;
  } catch (e) { cloud.err = String(e.message || e); cloud.busy = false; return false; }
}
// Rolling backups: besides the live copy, keep the last 5 play days as separate cloud copies (<code>-BK0…BK4).
// One is written at most every 18 hours of real time, after a good sync, so a bad day (or a bad update of the game) can be undone.
const BK_N = 5, BK_GAP = 18 * 3600e3, BK_KEY = 'pebbleTown_v1_backup';
const bkId = (code, i) => `${code}-BK${i}`;   // idFor never makes a second '-', so this can't clash with a player
async function putBackup(d, why) {
  let st = {}; try { st = JSON.parse(localStorage.getItem(BK_KEY) || '{}'); } catch (e) { }
  const i = ((st.i ?? -1) + 1) % BK_N;
  const r = await fetch(`${BASE}/saves/${seg(bkId(S.cloudCode, i))}?key=${KEY}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields({ d, t: Date.now(), game: GAME, why: why || 'daily' })) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  localStorage.setItem(BK_KEY, JSON.stringify({ i, t: Date.now() }));
}
async function rollBackup(d) { try { const st = JSON.parse(localStorage.getItem(BK_KEY) || '{}'); if (Date.now() - (st.t || 0) < BK_GAP) return; await putBackup(d); } catch (e) { /* next time */ } }
// an extra copy right now, e.g. before the game reshapes her save
export async function backupNow(why) { if (!S.cloudCode) return false; try { await putBackup(await packSave(), why); return true; } catch (e) { return false; } }
// the older copies, newest first: [{ i, t, why, save }]
export async function listBackups() { const out = [];
  await Promise.all(Array.from({ length: BK_N }, async (_, i) => { try {
    const r = await fetch(`${BASE}/saves/${seg(bkId(S.cloudCode, i))}?key=${KEY}`, { signal: AbortSignal.timeout(6000) }); if (!r.ok) return;
    const j = await r.json(); out.push({ i, t: +j.fields.t.integerValue, why: (j.fields.why || {}).stringValue || '', save: await unpackSave(j.fields.d.stringValue) });
  } catch (e) { } }));
  return out.sort((a, b) => b.t - a.t); }
export async function turnOn() { const id = idFor(S.name); if (!id) throw new Error('no name'); S.cloudCode = id; S.cloudOff = ''; save(); const ok = await syncNow(true); if (!ok) { const bad = cloud.err; S.cloudCode = ''; save(); throw new Error(bad || 'offline'); } return S.cloudCode; }
export async function fetchSave(code) {
  const r = await fetch(`${BASE}/saves/${seg(code)}?key=${KEY}`, { signal: AbortSignal.timeout(6000) }); if (r.status === 404) throw new Error('nocode'); if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json(); const o = await unpackSave(j.fields.d.stringValue); o.cloudCode = code; o.cloudOff = ''; return { save: o, t: +j.fields.t.integerValue };
}
export async function sendMessage(from, text) {
  const r = await fetch(`${BASE}/messages?key=${KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields({ from: String(from || '').slice(0, 60), text: String(text).slice(0, 1900), game: GAME, t: Date.now() })) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
}
// auto-sync: a little after progress changes, and when the page is hidden
onSave(() => { if (!S.cloudCode) return; clearTimeout(timer); timer = setTimeout(() => syncNow(), 15000); });
document.addEventListener('visibilitychange', async () => { if (!S.cloudCode) return;
  if (document.visibilityState === 'hidden') { clearTimeout(timer); syncNow(); return; }
  const g = await cloudAhead(); if (g) { writeSave(mergeSaves(g.save, S)); location.reload(); } });

// Called when she starts the game with her name. Returns true if the page is reloading with a restored save.
// Safe by design: it never overwrites cloud progress with a blank or older game; it asks first.
const blank = () => !S.coins && !Object.keys(S.items || {}).length && !(S.decor || []).length;
export async function cloudStart(confirmFn) {
  const id = idFor(S.name); if (!id || S.cloudOff === id) return false;
  // a grown-up deliberately went back to an older copy: that copy becomes the cloud copy (don't pull the newer one back in)
  if (S.pushCloud) { delete S.pushCloud; if (S.cloudCode === id) { save(); syncNow(true); } else save(); return false; }
  if (S.cloudCode === id && !blank()) { const g = await cloudAhead(); if (g) { writeSave(mergeSaves(g.save, S)); location.reload(); return true; } syncNow(); return false; }
  try {
    const { save: o, t } = await fetchSave(id).catch(e => { if (e.message === 'nocode') return { save: null }; throw e; });
    if (!o) { S.cloudCode = id; save(); syncNow(true); return false; }                       // no cloud copy yet: start one
    const newer = t > (S.savedAt || 0) + 120000;
    if (blank() || (S.cloudCode !== id && newer)) {
      if (confirmFn(o, t)) { writeSave(o); location.reload(); return true; }
      S.cloudOff = id; save(); return false;                                                 // she chose to keep this game: leave the cloud copy alone
    }
    S.cloudCode = id; save(); syncNow(); return false;                                       // guarded: never pushes over a cloud copy with more progress
  } catch (e) { return false; }                                                              // offline: try again next time
}

// A different name on the title screen is a different player: look for that player's cloud save, otherwise start fresh. The old game stays saved.
// Returns true when the page is reloading (or the player cancelled), false to carry on normally.
export async function switchPlayer(n) {
  const nm = n.charAt(0).toUpperCase() + n.slice(1), nid = idFor(nm), oid = idFor(S.name);
  if (!nid || !oid || nid === oid || blank()) return false;
  const on = S.name;
  try { if (S.cloudCode === oid) await syncNow(); } catch (e) { /* offline is fine */ }
  let g = null, off = false;
  try { g = await fetchSave(nid); } catch (e) { if (e.message !== 'nocode') off = true; }
  const fresh = f => { writeSave({ name: nm, items: {}, cloudCode: '', cloudOff: f ? nid : '' }); location.reload(); return true; };
  if (g) {
    if (confirm(`Found ${g.save.name || nm}'s saved game (${g.save.coins || 0} coins, saved ${new Date(g.t).toLocaleDateString()}). Bring it back? ${on}'s game stays saved.\n\nOK = bring it back \u00B7 Cancel = start new`)) { writeSave(g.save); location.reload(); return true; }
    return fresh(true);
  }
  return confirm((off ? `Can't check online for ${nm} right now. ` : `There is no saved game for ${nm}. `) + `Start a new game for ${nm}? ${on}'s game stays saved.`) ? fresh(false) : true;
}
