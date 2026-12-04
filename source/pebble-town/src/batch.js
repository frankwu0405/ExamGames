// Auto-batching: the town is thousands of small hand-built pieces. Pieces that sit still are merged,
// per area of the map, into one mesh per material kind (colours baked into the vertices), so the iPad
// draws a few hundred things a frame instead of thousands. Nothing in the game has to know about it:
// every piece is watched, and the moment one moves, hides, changes colour or leaves the scene its area
// un-merges (the real pieces come back) and re-merges once things have been still for a moment.
// Pieces that keep moving (people, animals, animations) are left alone for good.
import * as THREE from 'three';

const CELL = 16;            // world units per area cell
const SETTLE = 1500;        // ms an area must be quiet before it merges
const STILL = 1000;         // ms a piece must be still to join a merge
const VOLATILE = 3;         // after this many moving episodes a piece is never merged again
const SWEEP = 700;          // pieces checked per frame
const HIDDEN = 1;           // layer that keeps absorbed originals out of the camera and shadow passes

let scene = null, recs = [], cursor = 0, lastScan = 0, enabled = true;
const chunks = new Map();
const R = new WeakMap();
export const stats = { chunks: 0, merged: 0, absorbed: 0, rebakes: 0 };

const okMat = m => m && !Array.isArray(m) && m.visible !== false && !m.transparent && !m.map && !m.alphaMap && !m.wireframe && !m.vertexColors &&
  (m.isMeshToonMaterial || m.isMeshBasicMaterial || m.isMeshLambertMaterial || m.isMeshStandardMaterial);
function eligible(o) { if (!shapeOk(o)) return false; for (let p = o; p; p = p.parent) if (p.userData.noBatch) return false; return true; }
function shapeOk(o) {
  if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !okMat(o.material) || o.renderOrder) return false;
  const g = o.geometry; if (!g || !g.attributes.position || (g.morphAttributes && Object.keys(g.morphAttributes).length)) return false;
  return true;
}
const classKey = (o) => { const m = o.material; return [m.type, m.side, m.flatShading ? 1 : 0, m.fog ? 1 : 0, m.gradientMap ? m.gradientMap.uuid : '', m.emissive ? m.emissive.getHex() + ':' + m.emissiveIntensity : '', o.castShadow ? 1 : 0, o.receiveShadow ? 1 : 0].join('|'); };

function inScene(o) { let p = o; for (; p; p = p.parent) { if (!p.visible) return false; if (p === scene) return true; } return false; }
function sigDiff(r, now) {
  const o = r.o, e = o.matrixWorld.elements, m = o.material, v = inScene(o);
  let moved = false; for (let i = 0; i < 16; i++) if (e[i] !== r.m[i]) { moved = true; break; }
  const c = m.color, recol = c.r !== r.c[0] || c.g !== r.c[1] || c.b !== r.c[2] || m !== r.mat || !okMat(m);
  if (!moved && !recol && v === r.v) return false;
  if (moved) r.m.set(e); r.c[0] = c.r; r.c[1] = c.g; r.c[2] = c.b; r.mat = m; r.v = v; r.t = now;
  if (moved && r.seen) r.ep++;
  return true;
}
function chunkFor(o) {
  let top = o; while (top.parent && top.parent !== scene) top = top.parent;
  const p = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
  const k = top.id + ':' + Math.floor(p.x / CELL) + ':' + Math.floor(p.z / CELL);
  let ch = chunks.get(k); if (!ch) { ch = { k, recs: new Set(), meshes: [], baked: false, want: true, at: performance.now(), bakedAt: 0 }; chunks.set(k, ch); }
  return ch;
}
function track(o, now) {
  const r = { o, m: new Float64Array(o.matrixWorld.elements), c: [o.material.color.r, o.material.color.g, o.material.color.b], mat: o.material, v: inScene(o), t: now, ep: 0, seen: false, in: false, ch: null };
  r.ch = chunkFor(o); r.ch.recs.add(r); R.set(o, r); recs.push(r); r.ch.want = true; r.ch.at = now;
}
function unbake(ch) {
  if (!ch.baked) return;
  for (const r of ch.recs) if (r.in) { r.o.layers.enable(0); r.o.layers.disable(HIDDEN); r.in = false; stats.absorbed--; }
  for (const m of ch.meshes) { m.parent && m.parent.remove(m); m.geometry.dispose(); stats.merged--; }
  ch.meshes = []; ch.baked = false;
}
const VMATS = new Map();
function vmat(src) {
  const k = classKeyMat(src); if (VMATS.has(k)) return VMATS.get(k);
  const m = src.clone(); m.color = new THREE.Color(1, 1, 1); m.vertexColors = true; VMATS.set(k, m); return m;
}
const classKeyMat = m => [m.type, m.side, m.flatShading ? 1 : 0, m.fog ? 1 : 0, m.gradientMap ? m.gradientMap.uuid : '', m.emissive ? m.emissive.getHex() + ':' + m.emissiveIntensity : ''].join('|');
const _n = new THREE.Matrix3(), _v = new THREE.Vector3();
function build(list, matOf = r => r.o.matrixWorld) {
  let nv = 0, ni = 0;
  for (const r of list) { const g = r.o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  let vo = 0, io = 0;
  for (const r of list) {
    const o = r.o, g = o.geometry, P = g.attributes.position; if (!g.attributes.normal) g.computeVertexNormals(); const N = g.attributes.normal;
    const mw = matOf(r); _n.getNormalMatrix(mw); const flip = mw.determinant() < 0; const c = o.material.color;
    for (let i = 0; i < P.count; i++) {
      const q = (vo + i) * 3;
      _v.fromBufferAttribute(P, i).applyMatrix4(mw); pos[q] = _v.x; pos[q + 1] = _v.y; pos[q + 2] = _v.z;
      _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); nor[q] = _v.x; nor[q + 1] = _v.y; nor[q + 2] = _v.z;
      col[q] = c.r; col[q + 1] = c.g; col[q + 2] = c.b;
    }
    const n = g.index ? g.index.count : P.count;
    for (let t = 0; t < n; t += 3) for (let j = 0; j < 3; j++) { const jj = flip ? 2 - j : j; idx[io + t + j] = vo + (g.index ? g.index.getX(t + jj) : t + jj); }
    vo += P.count; io += n;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1)); out.computeBoundingSphere(); out.computeBoundingBox(); return out;
}
function bake(ch, now) {
  unbake(ch); ch.want = false;
  const groups = new Map();
  for (const r of ch.recs) {
    if (r.ep >= VOLATILE || !r.v || now - r.t < STILL || !r.o.parent || !eligible(r.o)) continue;
    const k = classKey(r.o); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r);
  }
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const src = list[0].o, m = new THREE.Mesh(build(list), vmat(src.material));
    m.castShadow = src.castShadow; m.receiveShadow = src.receiveShadow; m.matrixAutoUpdate = false; m.userData.noBatch = true; m.userData.batch = true;
    scene.add(m); ch.meshes.push(m); stats.merged++;
    for (const r of list) { r.o.layers.disable(0); r.o.layers.enable(HIDDEN); r.in = true; stats.absorbed++; }
  }
  ch.baked = ch.meshes.length > 0; ch.bakedAt = now; stats.rebakes++;
}

export function initBatch(sc) { scene = sc; }
export function setBatching(on) { enabled = !!on; if (!on) for (const ch of chunks.values()) unbake(ch); else for (const ch of chunks.values()) ch.want = true; }
// call once per frame, before render
export function batchTick() {
  if (!scene || !enabled) return;
  const now = performance.now();
  if (now - lastScan > 1000) { lastScan = now; scene.traverse(o => { if (!R.has(o) && !o.userData.batch && eligible(o)) track(o, now); }); }
  const n = recs.length; if (!n) return;
  for (let k = 0; k < Math.min(SWEEP, n); k++) {
    if (cursor >= recs.length) cursor = 0; const r = recs[cursor++];
    if (sigDiff(r, now)) {
      const ch = r.ch;
      if (r.in) unbake(ch);
      if (!r.v && !inScene(r.o) && !r.o.parent) { ch.recs.delete(r); R.delete(r.o); recs.splice(recs.indexOf(r), 1); }
      ch.want = true; ch.at = now;
    } else if (!r.in && r.v && r.ep < VOLATILE && now - r.t > 2000 && r.t > r.ch.bakedAt && !r.ch.want) { r.ch.want = true; r.ch.at = now - SETTLE; }
    r.seen = true;
  }
  // merge at most one area per frame so the cost is spread out
  for (const ch of chunks.values()) if (ch.want && now - ch.at > SETTLE) { bake(ch, now); break; }
  stats.chunks = chunks.size;
}

// For things that move as a whole but are built from many pieces (people's arms, legs, head):
// fold each rigid group's own pieces into one mesh per material kind, in the group's local space.
export function rigidMerge(root) {
  const groups = []; root.traverse(o => { if (!o.isMesh) groups.push(o); });
  for (const G of groups) {
    const list = [];
    for (const m of G.children) {
      if (!m.isMesh || !shapeOk(m) || m.children.some(c => !(c.isMesh && c.userData.isOutline && shapeOk(c)))) continue;
      m.updateMatrix(); list.push({ o: m, M: m.matrix.clone() });
      for (const c of m.children) { c.updateMatrix(); list.push({ o: c, M: m.matrix.clone().multiply(c.matrix) }); }
    }
    const byK = new Map(); for (const r of list) { const k = classKey(r.o); if (!byK.has(k)) byK.set(k, []); byK.get(k).push(r); }
    const used = new Set();
    for (const l of byK.values()) {
      if (l.length < 2) continue; const src = l[0].o;
      const mm = new THREE.Mesh(build(l, r => r.M), vmat(src.material)); mm.castShadow = src.castShadow; mm.receiveShadow = src.receiveShadow; mm.userData.rigid = true;
      G.add(mm); l.forEach(r => used.add(r.o));
    }
    for (const m of [...G.children]) if (m.isMesh && used.has(m)) {
      for (const c of [...m.children]) if (!used.has(c)) { c.applyMatrix4(m.matrix); G.add(c); }   // keep a lone outline where it was
      G.remove(m);
    }
    for (const m of G.children) if (m.isMesh && !used.has(m)) for (const c of [...m.children]) if (used.has(c)) m.remove(c);
  }
}
