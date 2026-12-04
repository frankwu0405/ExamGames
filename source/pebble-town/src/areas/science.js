// SCIENCE LAB — Light and Shadows & Heat (from the teacher's Science Kahoot slides). Reading + pictures.
import { setShelf, S, h, sfx, pip, mark, setQ, REPLAY, addBricks, giveCoins, burst, shake, cheer, wait, picHTML } from '../core.js';
import { menu, playRound } from '../shell.js';
import { askChoice } from '../widgets.js';
import { shuffle, pick } from '../mathgen.js';

const LIGHT = ['s_sun', 's_bulb', 's_candle', 's_fire', 's_torch', 's_traffic', 's_lamp'];
const NOLIGHT = ['v_yarn', 'v_snack', 'bring', 'rose', 'v_own', 'v_house'];
const HOT = ['s_sun', 's_fire', 'hot', 's_candle'], COLD = ['s_ice', 's_snowman', 's_polar', 's_icecream', 's_cold'];
const CHANGES = [['s_melt', 'ice cream', 'shape'], ['s_ice', 'ice cube', 'shape'], ['s_toast', 'bread', 'colour'], ['s_marsh', 'marshmallow', 'colour'], ['s_egg', 'egg', 'colour'], ['s_iron', 'shirt', 'texture'], ['s_candle', 'candle', 'size']];
const SENT = [
  ['_____ helps us to see.', 'Light', ['Shadow', 'Dark']],
  ['We see things when light enters our _____.', 'eyes', ['face', 'shadow']],
  ['When light cannot enter our eyes, we cannot _____.', 'see', ['hear', 'eat']],
  ['A shadow is made when something _____ the light.', 'blocks', ['makes', 'eats']],
  ['The light from the sun cannot _____ through you.', 'shine', ['shadow', 'see']],
  ['When you block the light from the sun, your _____ is formed.', 'shadow', ['light', 'eye']],
  ['Heat is the warmth we feel from the sun, fire, or our _____.', 'bodies', ['shadows', 'ice']],
];
const TF = [['Rubbing two rocks together makes heat.', 'True'], ['Fire gives off heat.', 'True'], ['When it is cold, you rub your hands together.', 'True'], ['Ice cream gives off heat.', 'False'], ['A shadow is a dark shape.', 'True'], ['Light can shine through your body.', 'False'], ['Rubbing and burning give off heat.', 'True']];
const SHADOW_Q = [
  ['A shadow is made when something _____ the light.', 'blocks', ['makes', 'eats']],
  ['A shadow is a dark _____.', 'shape', ['light', 'sound']],
  ['When you block the light from the sun, your _____ is formed.', 'shadow', ['light', 'eye']],
  ['The light from the sun cannot _____ through you.', 'shine', ['shadow', 'see']],
  ['A shadow is dark.', 'True'], ['Light can shine through your body.', 'False'], ['Your shadow is on the side away from the light.', 'True'],
];
const done = ok => { if (ok) addBricks('science'); return ok; };

export default {
  id: 'science', title: 'Science Lab — Living Things',
  bg: 'linear-gradient(#E4F4FF 0 60%, #9FC7E0 60% 62%, #C8E3F0 62%)',
  enter(ui) { finalsMenu(ui); },
};
// ---------- this term (Lessons 12–13): living and non-living things
const THINGS = [['🦆', 'a duck', 1], ['🌳', 'a tree', 1], ['🐕', 'a dog', 1], ['🌻', 'a sunflower', 1], ['🐟', 'a fish', 1], ['🐛', 'a caterpillar', 1], ['🐴', 'a horse', 1],
  ['🐑', 'a sheep', 1], ['🐦', 'a bird', 1], ['🌱', 'a seedling', 1], ['👧', 'a girl', 1], ['🍄', 'a mushroom', 1], ['🐝', 'a bee', 1],
  ['🪨', 'a rock', 0], ['🚲', 'a bike', 0], ['📦', 'a box', 0], ['🔔', 'a bell', 0], ['✏️', 'a pencil', 0], ['🧸', 'a teddy bear', 0], ['☁️', 'a cloud', 0], ['🚗', 'a car', 0],
  ['🚂', 'a train', 0], ['⚾', 'a baseball', 0], ['🪣', 'a pail', 0], ['🤖', 'a toy robot', 0], ['🏺', 'a clay pot', 0], ['🛞', 'a wheel', 0]].map(([e, n, l]) => ({ e, n, living: !!l }));
const FACTS = [['Living things grow.', 'True'], ['Living things need food and water.', 'True'], ['A rock grows bigger every day.', 'False'], ['Non-living things do not need food.', 'True'],
  ['A car moves, so it is living.', 'False'], ['A tree is living. It grows and needs water.', 'True'], ['A teddy bear needs to eat.', 'False'], ['Living things can have babies.', 'True'],
  ['A toy robot can move, so it is living.', 'False'], ['A seed can grow into a plant, so it is living.', 'True'], ['A cloud breathes air.', 'False'], ['Animals and plants are living things.', 'True']];
function finalsMenu(ui) {
  setShelf(false);
  menu(ui, 'Living or non-living?', [
    { name: 'Living or not?', desc: 'Sort each thing.', pic: '🌱', go: () => fRound(ui, 'sort') },
    { name: 'Odd one out', desc: 'Find the one that is different.', pic: '🔍', color: '#CFE8FF', go: () => fRound(ui, 'odd') },
    { name: 'True or false?', desc: 'What do living things do?', pic: '✅', color: '#FFE07A', go: () => fRound(ui, 'fact') },
    { name: 'Midterm shelf', desc: 'Light, shadows, heat', pic: '📦', color: '#E9E4D6', noTrack: true, go: () => { setShelf(true); OLD.enter(ui); } },
  ]);
  pip('Living things grow, eat and breathe.');
}
function fRound(ui, k) {
  playRound(ui, { n: 8, again: () => fRound(ui, k), ask: async (i, host) => {
    const it = k === 'sort' ? pick(THINGS) : k === 'fact' ? pick(FACTS) : (() => { const wantLiving = Math.random() < 0.5, odd = pick(THINGS.filter(t => t.living === wantLiving)), rest = shuffle(THINGS.filter(t => t.living !== wantLiving)).slice(0, 2); return { odd, rest, wantLiving }; })();
    setQ('fsci', { k, it }, k === 'sort' ? `Is ${it.n} living?` : k === 'fact' ? it[0] : 'Odd one out'); const ok = await FSCI[k](host, it); if (ok) addBricks('f_science'); return ok;
  } });
}
REPLAY.fsci = (host, d) => FSCI[d.k](host, d.it);
const FSCI = {
  sort: (host, it) => askChoice(host, { prompt: `Is <b>${it.n}</b> living or non-living?`, options: ['Living', 'Non-living'], answer: it.living ? 'Living' : 'Non-living', id: 'fsci:' + it.n, extra: h('div', { class: 'wb-pics big' }, it.e), hint: 'Does it grow, eat and breathe?', big: true }),
  odd: (host, it) => { const pr = askChoice(host, { prompt: `Which one is <b>${it.wantLiving ? 'living' : 'non-living'}</b>?`, options: shuffle([it.odd, ...it.rest]).map(t => t.e), answer: it.odd.e, id: 'fsci:odd:' + it.odd.n, hint: 'Living things grow, eat and breathe.', big: true });
    host.querySelectorAll('.choice').forEach(c => c.classList.add('emoji-choice')); return pr; },
  fact: (host, it) => askChoice(host, { prompt: it[0], options: ['True', 'False'], answer: it[1], id: 'fsci:tf:' + it[0], hint: 'Living things grow, need food and water, and breathe.', big: true }),
};
const OLD = {
  enter(ui) {
    menu(ui, 'Science Lab', [
      { name: 'Light Lab', desc: 'Light', pic: '💡', go: () => round(ui, 'light') },
      { name: 'Shadow Lab', desc: 'Shadows', pic: '🔦', go: () => shadowLab(ui) },
      { name: 'Heat Lab', desc: 'Hot and cold', pic: '🔥', go: () => round(ui, 'heat') },
      { name: 'Science quiz', desc: 'Everything', pic: '🔬', color: '#FFE07A', go: () => round(ui, 'mix') },
      { name: '← This term', desc: 'Living and non-living', pic: '✨', color: '#FFE07A', noTrack: true, go: () => finalsMenu(ui) },
    ]);
  },
};
function round(ui, kind) {
  playRound(ui, { n: 8, again: () => round(ui, kind), ask: async (i, host) => {
    const t = kind === 'light' ? pick(['src', 'sent', 'sent', 'tf']) : kind === 'heat' ? pick(['hot', 'change', 'change', 'tf']) : pick(['src', 'sent', 'hot', 'change', 'tf']);
    let q;
    if (t === 'src') { const yes = Math.random() < 0.6; const k = pick(yes ? LIGHT : NOLIGHT); q = { prompt: `${picHTML(k, 150)}<br>Does it give off light?`, options: ['Yes', 'No'], answer: yes ? 'Yes' : 'No', id: 'sci:src:' + k }; }
    else if (t === 'sent') { const s = pick(SENT); q = { prompt: s[0], options: shuffle([s[1], ...s[2]]), answer: s[1], id: 'sci:sent:' + s[1] }; }
    else if (t === 'hot') { const hot = Math.random() < 0.5; const k = pick(hot ? HOT : COLD); q = { prompt: `${picHTML(k, 150)}<br>Is it hot or cold?`, options: ['hot', 'cold'], answer: hot ? 'hot' : 'cold', id: 'sci:hot:' + k }; }
    else if (t === 'change') { const c = pick(CHANGES); q = { prompt: `${picHTML(c[0], 150)}<br>Heat changes the _____ of the ${c[1]}.`, options: ['shape', 'colour', 'size', 'texture'], answer: c[2], id: 'sci:chg:' + c[1] }; }
    else { const f = pick(TF); q = { prompt: f[0], options: ['True', 'False'], answer: f[1], id: 'sci:tf:' + f[0].slice(0, 20) }; }
    return done(await askChoice(host, Object.assign({ hint: 'Look again!' }, q)));
  } });
}

// ---------------------------------------------------------------- Shadow Lab: a flashlight, a tree, and its shadow
const TREE = '<svg viewBox="0 0 80 120" width="80" height="120"><rect x="34" y="70" width="12" height="46" rx="3" fill="#8A5A3B" stroke="#2E2A4F" stroke-width="3"/><circle cx="40" cy="44" r="32" fill="#3E9B5C" stroke="#2E2A4F" stroke-width="3"/><circle cx="28" cy="36" r="8" fill="#5DBA6B"/></svg>';
const TORCH = '<svg viewBox="0 0 60 60" width="60" height="60"><circle cx="30" cy="30" r="16" fill="#FFE07A" stroke="#2E2A4F" stroke-width="3"/><g stroke="#F2B62B" stroke-width="4" stroke-linecap="round"><path d="M30 4v6M30 50v6M4 30h6M50 30h6M11 11l4 4M45 45l4 4M49 11l-4 4M11 49l4-4"/></g></svg>';
function shadowScene() {
  const shadow = h('div', { class: 'sh-shadow' }), light = h('div', { class: 'sh-light', html: TORCH }), beam = h('div', { class: 'sh-beam' });
  const el = h('div', { class: 'sh-scene' }, h('div', { class: 'sh-ground' }), shadow, h('div', { class: 'sh-tree', html: TREE }), beam, light);
  const set = (x, showShadow = true) => { // x from -1 (far left) to 1 (far right)
    light.style.left = `calc(50% + ${x * 42}% - 30px)`; light.style.top = `${18 + (1 - Math.abs(x)) * -10 + Math.abs(x) * 70}px`;
    const len = 30 + Math.abs(x) * 190; shadow.style.width = len + 'px'; shadow.style.left = x > 0 ? `calc(50% - ${len}px)` : '50%';
    shadow.style.opacity = showShadow ? (Math.abs(x) < 0.15 ? 0.35 : 0.75) : 0;
    beam.style.left = `calc(50% + ${x * 42}%)`; beam.style.transform = `rotate(${x * -55}deg)`; };
  return { el, set };
}
function shadowLab(ui) {
  playRound(ui, { n: 6, again: () => shadowLab(ui), ask: async (i, host) => {
    if (i % 2 === 0) return whereShadow(host);
    const q = pick(SHADOW_Q); return done(await askChoice(host, { prompt: q[0], options: q[0].includes('_') ? shuffle([q[1], ...q[2]]) : ['True', 'False'], answer: q[1], id: 'sci:shq:' + q[0].slice(0, 18), hint: 'Look again!' }));
  } });
}
REPLAY.shadow = (host, d) => whereShadow(host, d.x);
function whereShadow(host, x0) {
  return new Promise(res => {
    const x = x0 ?? (Math.random() < 0.5 ? -0.8 : 0.8); setQ('shadow', { x }, `Light on the ${x < 0 ? 'left' : 'right'}. Where is the shadow?`); const sc = shadowScene(); sc.set(x, false); let first = true;
    const ans = x < 0 ? 'right' : 'left'; const row = h('div', { class: 'choices' });
    for (const o of ['left', 'right']) { const b = h('button', { class: 'choice' }, `on the ${o}`); b.onclick = async () => {
      if (row.dataset.done) return;
      if (o === ans) { row.dataset.done = 1; b.classList.add('right'); sc.set(x, true); sfx('good'); burst(b, cheer()); mark('sci:shadow:where', true, first); if (first) { giveCoins(1, b); addBricks('science'); } pip('The shadow is on the other side!'); await wait(1600); res(first); }
      else { b.classList.add('wrong'); sfx('bad'); shake(b); if (first) mark('sci:shadow:where', false, true, o); first = false; pip('Look away from the light.'); }
    }; if (window.__TEST && o === ans) window.__solve = () => { b.click(); window.__solve = null; }; row.append(b); }
    host.append(h('div', { class: 'prompt' }, `Light on the ${x < 0 ? 'LEFT' : 'RIGHT'}. Where is the shadow?`), sc.el, row);
  });
}
