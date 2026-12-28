// The small DOM helpers that need no 3D: h() builds an element, card() shows a story card and waits for its button.
// Kept apart from core.js so that Old Quill's exam can also run on the valley page, which has its own 3D (Frank, 28 Dec).
export const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } kids.flat().forEach(c => c != null && c !== false && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
export function card({ kick, title, text, go = 'Go!', extra } = {}) {
  return new Promise(res => { const c = h('div', { class: 'start dkx' }, h('div', { class: 'card' }, kick && h('div', { class: 'kick' }, kick), h('h1', {}, title), text && h('p', {}, text), extra,
    h('button', { class: 'go', onclick: () => { c.remove(); res(); } }, go))); document.body.append(c); });
}
