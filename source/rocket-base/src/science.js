
/* =========================================================
   LIFE SUPPORT LAB — Science: matter & pressure, air, water
   (from the Unit 13, Air and Water self-checks + glossaries)
   ========================================================= */
const LAYERS = [
  { id: 'tropo', name: 'troposphere', pre: 'tropo', c: '#9FD8FF', what: 'weather' },
  { id: 'strato', name: 'stratosphere', pre: 'strato', c: '#5E8FE0', what: 'ozone' },
  { id: 'meso', name: 'mesosphere', pre: 'meso', c: '#4B4FB8', what: 'meteors' },
  { id: 'thermo', name: 'thermosphere', pre: 'thermo', c: '#2A2F86', what: 'iss' },
  { id: 'exo', name: 'exosphere', pre: 'exo', c: '#10143F', what: 'satellites' },
];
const SKY_THINGS = {
  weather: { label: 'Weather (clouds and rain)', layer: 'tropo', q: 'Events related to weather take place in the ___.' },
  ozone: { label: 'The ozone layer', layer: 'strato', q: 'The ozone layer is present in the ___.' },
  meteors: { label: 'Meteors burning up', layer: 'meso', q: "Meteors entering the Earth's atmosphere burn up in the ___." },
  iss: { label: 'Space shuttles and the International Space Station', layer: 'thermo', q: 'Space shuttles and the International Space Station are present in the ___.' },
  satellites: { label: 'Satellites', layer: 'exo', q: 'Satellites orbit the Earth in the ___.' },
};
/* the book's self-check sentences (exactly as the test may ask them) */
const SCI_CLOZE = [
  ['m1', 'Matter', '___ have a definite shape, but liquids and gases do not.', ['solids']],
  ['m2', 'Matter', 'Solids and liquids have a definite ___ and cannot be compressed.', ['volume']],
  ['m3', 'Matter', '___ do not have a definite volume and can be compressed.', ['gases']],
  ['m3b', 'Matter', 'Gases do not have a definite volume and can be ___.', ['compressed']],
  ['m4', 'Matter', 'Solids do not ___, but liquids and gases can flow easily.', ['flow']],
  ['m5', 'Matter', 'The push exerted by air on an object is called ___.', ['air pressure']],
  ['m6', 'Matter', 'The push exerted by liquids on an object is called ___.', ['liquid pressure']],
  ['m7', 'Matter', 'As depth increases, liquid pressure ___.', ['increases']],
  ['m8', 'Matter', 'Air pressure and liquid pressure have many useful applications such as drinking ___ and water jets.', ['straws']],
  ['m9', 'Matter', 'Air pressure and liquid pressure have many useful applications such as drinking straws and water ___.', ['jets']],
  ['a1', 'Air', 'Air is ___ and has the same properties as gases.', ['matter']],
  ['a2', 'Air', 'Air ___ on heating and contracts on cooling.', ['expands']],
  ['a3', 'Air', 'Air expands on heating and ___ on cooling.', ['contracts']],
  ['a4', 'Air', 'Air is made up of ___, oxygen, carbon dioxide, water vapour and small amounts of other gases.', ['nitrogen']],
  ['a5', 'Air', 'Air is made up of nitrogen, oxygen, carbon dioxide, ___ and small amounts of other gases.', ['water vapour', 'water vapor']],
  ['a6', 'Air', 'Oxygen is needed for ___ and burning.', ['respiration']],
  ['a7', 'Air', 'Oxygen is needed for respiration and ___.', ['burning']],
  ['a8', 'Air', 'Plants need the gas ___ to make their food.', ['carbon dioxide']],
  ['a9', 'Air', 'Some bacteria can change nitrogen in air into a ___ that plants can use.', ['nutrient']],
  ['a10', 'Air', 'The layer of air surrounding the Earth is called the ___.', ['atmosphere']],
  ['a11', 'Air', 'The ___ helps to keep the Earth warm by trapping some heat from the Sun.', ['atmosphere']],
  ['a12', 'Air', "The ___ is the layer of the atmosphere closest to the Earth's surface.", ['troposphere']],
  ['a13', 'Air', "The ___ is the layer of the atmosphere farthest from the Earth's surface.", ['exosphere']],
  ['a14', 'Air', 'Events related to weather take place in the ___.', ['troposphere']],
  ['a15', 'Air', 'The ozone layer is present in the ___.', ['stratosphere']],
  ['a16', 'Air', "Meteors entering the Earth's atmosphere burn up in the ___.", ['mesosphere']],
  ['a17', 'Air', 'Space shuttles and the International Space Station are present in the ___.', ['thermosphere']],
  ['a18', 'Air', 'Satellites orbit the Earth in the ___.', ['exosphere']],
  ['w1', 'Water', 'Pure water is ___, odourless and tasteless.', ['colourless', 'colorless']],
  ['w2', 'Water', 'Pure water is colourless, ___ and tasteless.', ['odourless', 'odorless']],
  ['w3', 'Water', 'Pure water is colourless, odourless and ___.', ['tasteless']],
  ['w4', 'Water', 'Water can exist in the solid, liquid or ___ state.', ['gaseous']],
  ['w5', 'Water', 'Water can change from one state to another when it is heated or ___.', ['cooled']],
  ['w6', 'Water', 'The change of state from ice to liquid water is called ___.', ['melting']],
  ['w7', 'Water', 'The change of state from liquid water to ice is called ___.', ['freezing']],
  ['w8', 'Water', 'When liquid water changes into water vapour at the boiling point, it is called ___.', ['boiling']],
  ['w9', 'Water', 'When water vapour changes into liquid water, it is called ___.', ['condensation']],
  ['w10', 'Water', "Water on the Earth's surface is present in the form of oceans, lakes, rivers, ice sheets, ___, underground water and water vapour in air.", ['glaciers']],
  ['w11', 'Water', 'Water for drinking must not look ___ or have a bad smell.', ['turbid', 'murky']],
  ['w12', 'Water', 'Water for drinking must not look turbid or have a bad ___.', ['smell', 'odour', 'odor']],
  ['w13', 'Water', 'Water from natural resources is treated in water ___ plants to make it safe for drinking.', ['treatment']],
].map(([id, unit, s, a]) => ({ id, unit, s, a }));
const SCI_GLOSS = [
  ['Air pressure', 'Push exerted by air on an object'], ['Compressed', 'Reduced the volume of a substance'], ['Definite shape', 'Fixed shape of its own'],
  ['Definite volume', 'Fixed volume of its own'], ['Inflated', 'Filled with air'], ['Liquid pressure', 'Push exerted by liquids on objects that are placed in them'],
  ['Boiling', 'Change of state from liquid to gas at a specific temperature'], ['Boiling point', 'The temperature at which a liquid boils and changes into the gaseous state'],
  ['Condensation', 'Change of state from gas to liquid which can take place at any temperature'], ['Evaporation', 'Change of state from liquid to gas which can take place at any temperature'],
  ['Freezing', 'Change of state from liquid to solid at a specific temperature'], ['Freezing point', 'The temperature at which a liquid changes into the solid state'],
  ['Glaciers', 'Masses of ice which flow slowly over land'], ['Ice sheets', 'Layers of ice covering large areas'],
  ['Melting', 'Change of state from solid to liquid at a specific temperature'], ['Melting point', 'The temperature at which a solid changes into the liquid state'],
  ['Murky', 'Cloudy'], ['Odour', 'Smell'], ['Odourless', 'Having no smell'], ['Polar regions', 'Regions around the North pole and South pole of the Earth'],
  ['Purpose', 'Use'], ['Treat', 'Make changes to make the quality of something better'], ['Turbidity', 'How clear or cloudy a liquid appears'],
  ['Water quality', 'Characteristics of water that determine whether it is suitable for certain uses'], ['Water treatment plant', 'Place where water is treated'], ['Water vapour', 'Water in the gaseous state'],
].map(([t, d]) => ({ t, d }));
const CHANGES = [
  { id: 'melting', from: 'solid', to: 'liquid', act: 'heat', story: 'An ice cube sits in the hot sun.' },
  { id: 'freezing', from: 'liquid', to: 'solid', act: 'cool', story: 'A cup of water goes into the freezer.' },
  { id: 'boiling', from: 'liquid', to: 'gas', act: 'heat', story: 'Water is heated to its boiling point, 100°C.' },
  { id: 'condensation', from: 'gas', to: 'liquid', act: 'cool', story: 'Water vapour touches a cold glass. Drops appear!' },
  { id: 'evaporation', from: 'liquid', to: 'gas', act: 'heat', story: 'A puddle slowly dries up on a warm day. No boiling!' },
];
const PROPS = [
  { id: 'shape', q: s => `Do ${s} have a definite shape?`, yes: ['solids'], test: 'Move it to a new container' },
  { id: 'volume', q: s => `Do ${s} have a definite volume?`, yes: ['solids', 'liquids'], test: 'Does the amount stay the same?' },
  { id: 'compress', q: s => `Can ${s} be compressed?`, yes: ['gases'], test: 'Squeeze it in a syringe' },
  { id: 'flow', q: s => `Can ${s} flow?`, yes: ['liquids', 'gases'], test: 'Pour it' },
];
const WATER_SPOTS = [
  { id: 'oceans', name: 'Oceans', x: 18, y: 78 }, { id: 'lakes', name: 'Lakes', x: 62, y: 66 }, { id: 'rivers', name: 'Rivers', x: 44, y: 62 },
  { id: 'icesheets', name: 'Ice sheets', x: 10, y: 34 }, { id: 'glaciers', name: 'Glaciers', x: 78, y: 32 }, { id: 'underground', name: 'Underground water', x: 66, y: 90 },
  { id: 'vapour', name: 'Water vapour in air', x: 46, y: 12 },
];
const WATER_SAMPLES = [
  { id: 'clear', look: 'clear', smell: false, safe: true, why: 'Pure water is colourless, odourless and tasteless.' },
  { id: 'turbid', look: 'murky', smell: false, safe: false, why: 'It looks turbid (murky). Turbidity tells how clear or cloudy water is.' },
  { id: 'odour', look: 'clear', smell: true, safe: false, why: 'It has a bad odour (smell).' },
  { id: 'both', look: 'murky', smell: true, safe: false, why: 'It is turbid (murky) AND has a bad odour.' },
];
const PRESSURE_CARDS = [
  { id: 'straw', t: 'Drinking juice with a straw', a: 'Air pressure' }, { id: 'jets', t: 'Water jets shooting out of a fountain', a: 'Liquid pressure' },
  { id: 'diver', t: 'A diver feels a bigger push deep under water', a: 'Liquid pressure' }, { id: 'balloon', t: 'An inflated balloon pushes out', a: 'Air pressure' },
  { id: 'tyre', t: 'Air inside a bicycle tyre keeps it hard', a: 'Air pressure' }, { id: 'dam', t: 'A dam is thicker at the bottom', a: 'Liquid pressure' },
];

/* ---------- small illustrations ---------- */
const SCI_ART = {
  weather: '<svg viewBox="0 0 80 60"><g stroke="#141B3D" stroke-width="3"><path d="M18 38a12 12 0 0 1 4-23 16 16 0 0 1 30 2 11 11 0 0 1 10 21z" fill="#fff"/><path d="M24 44l-4 10M38 44l-4 10M52 44l-4 10" stroke="#2E6FE0" stroke-linecap="round"/></g></svg>',
  ozone: '<svg viewBox="0 0 80 60"><path d="M4 40Q40 4 76 40" fill="none" stroke="#7CFFCB" stroke-width="10" opacity=".7"/><path d="M4 40Q40 4 76 40" fill="none" stroke="#141B3D" stroke-width="3"/><text x="40" y="44" text-anchor="middle" font-family="Fredoka,Arial" font-weight="700" font-size="16" fill="#141B3D">O₃</text><circle cx="62" cy="10" r="7" fill="#FFD23F" stroke="#141B3D" stroke-width="3"/></svg>',
  meteors: '<svg viewBox="0 0 80 60"><path d="M8 6L48 38" stroke="#FFB347" stroke-width="12" stroke-linecap="round" opacity=".8"/><path d="M14 8L48 36" stroke="#FFF3B0" stroke-width="5" stroke-linecap="round"/><circle cx="52" cy="40" r="11" fill="#9C6B4A" stroke="#141B3D" stroke-width="3"/><circle cx="49" cy="37" r="3" fill="#7A5A3E"/></svg>',
  iss: '<svg viewBox="0 0 80 60"><g stroke="#141B3D" stroke-width="2.5"><rect x="6" y="18" width="16" height="24" fill="#2E6FE0"/><rect x="58" y="18" width="16" height="24" fill="#2E6FE0"/><rect x="22" y="28" width="36" height="5" fill="#AEB8CF"/><rect x="32" y="22" width="16" height="17" rx="4" fill="#F4F6FB"/></g><path d="M6 26h16M6 34h16M58 26h16M58 34h16" stroke="#9FD8FF" stroke-width="1.5"/></svg>',
  satellites: '<svg viewBox="0 0 80 60"><g stroke="#141B3D" stroke-width="2.5"><rect x="30" y="22" width="20" height="18" fill="#F2C14E"/><rect x="6" y="24" width="22" height="14" fill="#2E6FE0"/><rect x="52" y="24" width="22" height="14" fill="#2E6FE0"/><path d="M40 22v-8" /><circle cx="40" cy="11" r="4" fill="#F0476A"/></g></svg>',
  glass: (murky, smell) => `<svg viewBox="0 0 90 110"><path d="M18 18h54l-7 84H25z" fill="${murky ? '#A8875A' : '#CFEFFF'}" stroke="#141B3D" stroke-width="3.5" stroke-linejoin="round" opacity=".95"/>${murky ? '<circle cx="35" cy="70" r="3" fill="#6E5432"/><circle cx="52" cy="82" r="4" fill="#6E5432"/><circle cx="58" cy="56" r="2.5" fill="#6E5432"/>' : '<path d="M28 30l6 60" stroke="#fff" stroke-width="4" opacity=".7"/>'}${smell ? '<path d="M30 14q-6-6 0-12M45 14q-6-6 0-12M60 14q-6-6 0-12" stroke="#5E9A3A" stroke-width="3" fill="none" stroke-linecap="round"/>' : ''}</svg>`,
  syringe: '<svg viewBox="0 0 220 70" class="syr"><rect x="20" y="15" width="150" height="40" rx="6" fill="#EEF8FF" stroke="#141B3D" stroke-width="3"/><rect x="170" y="27" width="40" height="16" rx="3" fill="#AEB8CF" stroke="#141B3D" stroke-width="3"/><rect x="6" y="22" width="16" height="26" rx="3" fill="#AEB8CF" stroke="#141B3D" stroke-width="3"/></svg>',
};

/* ---------- item keys & rebuildable questions (Glitch Box, crew calls) ---------- */
const sciKeys = () => [...SCI_CLOZE.map(f => 'sci:f:' + f.id), ...SCI_GLOSS.map(g => 'sci:g:' + g.t), ...LAYERS.map(l => 'sci:L:' + l.id), ...Object.keys(SKY_THINGS).map(k => 'sci:where:' + k),
  ...CHANGES.map(c => 'sci:chg:' + c.id), ...['solids', 'liquids', 'gases'].flatMap(s => PROPS.map(p => `sci:prop:${s}:${p.id}`)), ...WATER_SPOTS.map(w => 'sci:wsrc:' + w.id),
  ...WATER_SAMPLES.map(w => 'sci:wq:' + w.id), ...PRESSURE_CARDS.map(p => 'sci:pr:' + p.id), 'sci:pr:depth', 'sci:need:respiration', 'sci:need:plants', 'sci:need:nutrient', 'sci:air:recipe', 'sci:air:heat', 'sci:air:cool'];
const sciAccept = (f, text) => f.a.some(x => norm(text).replace(/[.!]$/, '') === x);
function sciQ(key) {
  const p = key.split(':'), kind = p[1], id = p.slice(2).join(':');
  const L = id => LAYERS.find(l => l.id === id);
  const base = { sec: 'Science', key };
  if (kind === 'f') { const f = SCI_CLOZE.find(x => x.id === id); if (!f) return null;
    return { ...base, kind: `Science · ${f.unit} · fill in`, t: 'type', q: esc(f.s).replace('___', '<span class="gap">&nbsp;</span>'), a: f.a[0], alts: f.a, label: f.s.replace('___', f.a[0]) }; }
  if (kind === 'g') { const g = SCI_GLOSS.find(x => x.t === id); if (!g) return null;
    return { ...base, kind: 'Science · Glossary', q: `What does <b>${esc(g.t)}</b> mean?`, o: four(g.d, shuffle(SCI_GLOSS.filter(x => x !== g)).map(x => x.d)), a: g.d, label: `${g.t}: ${g.d}` }; }
  if (kind === 'sp') { const l = LAYERS.find(x => x.id === id); if (!l) return null; const k = LAYERS.indexOf(l);
    return { ...base, kind: 'Science · Spell the layer', t: 'type', q: `Layer number ${k + 1} from the Earth's surface. Spell it!`, a: l.name, alts: [l.name], label: l.name, why: `${l.pre} + sphere` }; }
  if (kind === 'L') { const k = LAYERS.findIndex(l => l.id === id); if (k < 0) return null;
    return { ...base, kind: 'Science · Layers of air', q: `Counting up from the Earth's surface, which layer is number ${k + 1}?`, o: four(LAYERS[k].name, LAYERS.filter((x, j) => j !== k).map(x => x.name)), a: LAYERS[k].name, label: `layer ${k + 1}: ${LAYERS[k].name}`, why: 'The Strong Man Throws Eggs: troposphere, stratosphere, mesosphere, thermosphere, exosphere.' }; }
  if (kind === 'where') { const t = SKY_THINGS[id]; if (!t) return null;
    return { ...base, kind: 'Science · Layers of air', q: esc(t.q).replace('___', '<span class="gap">&nbsp;</span>'), o: four(L(t.layer).name, LAYERS.filter(x => x.id !== t.layer).map(x => x.name)), a: L(t.layer).name, label: t.q.replace('___', L(t.layer).name) }; }
  if (kind === 'chg') { const c = CHANGES.find(x => x.id === id); if (!c) return null;
    return { ...base, kind: 'Science · Changes of state', q: `${esc(c.story)}<br>What is this change called?`, o: four(c.id, CHANGES.filter(x => x !== c).map(x => x.id)), a: c.id, label: `${c.from} → ${c.to}: ${c.id}` }; }
  if (kind === 'prop') { const [s, pid] = id.split(':'), pr = PROPS.find(x => x.id === pid); if (!pr) return null; const yes = pr.yes.includes(s);
    return { ...base, kind: 'Science · Solids, liquids, gases', q: pr.q(s), o: ['Yes', 'No'], a: yes ? 'Yes' : 'No', label: pr.q(s) + ' ' + (yes ? 'Yes' : 'No') }; }
  if (kind === 'wsrc') { const w = WATER_SPOTS.find(x => x.id === id); if (!w) return null;
    const g = { glaciers: 'Masses of ice which flow slowly over land are called ___.', icesheets: 'Layers of ice covering large areas are called ___.', vapour: 'Water in the gaseous state is called ___.' }[id];
    if (g) return { ...base, kind: 'Science · Water on Earth', q: esc(g).replace('___', '<span class="gap">&nbsp;</span>'), o: four(w.name.replace(' in air', ''), ['Glaciers', 'Ice sheets', 'Water vapour', 'Oceans', 'Underground water'].filter(x => x !== w.name.replace(' in air', ''))), a: w.name.replace(' in air', ''), label: w.name };
    return { ...base, kind: 'Science · Water on Earth', q: `Which of these is a form of water on the Earth's surface?`, o: four(w.name, ['Sand dunes', 'Volcanoes', 'Deserts', 'Clouds of dust']), a: w.name, label: w.name }; }
  if (kind === 'wq') { const w = WATER_SAMPLES.find(x => x.id === id); if (!w) return null;
    return { ...base, kind: 'Science · Water quality', q: `A glass of water ${w.look === 'murky' ? 'looks cloudy' : 'looks clear'}${w.smell ? ' and smells bad' : ' and has no smell'}. Is it safe to drink?`, o: ['Yes, it is safe', 'No, it must be treated first'], a: w.safe ? 'Yes, it is safe' : 'No, it must be treated first', label: w.why, why: w.why }; }
  if (kind === 'pr') {
    if (id === 'depth') return { ...base, kind: 'Science · Pressure', q: 'As depth increases, liquid pressure <span class="gap">&nbsp;</span>.', o: ['increases', 'decreases', 'stays the same'], a: 'increases', label: 'As depth increases, liquid pressure increases.' };
    const c = PRESSURE_CARDS.find(x => x.id === id); if (!c) return null;
    return { ...base, kind: 'Science · Pressure', q: `${esc(c.t)}.<br>Air pressure or liquid pressure?`, o: ['Air pressure', 'Liquid pressure'], a: c.a, label: `${c.t}: ${c.a.toLowerCase()}` }; }
  if (kind === 'need') { const m = { respiration: ['Oxygen is needed for respiration and burning. Which gas?', 'Oxygen'], plants: ['Plants need this gas to make their food.', 'Carbon dioxide'], nutrient: ['Some bacteria change this gas into a nutrient that plants can use.', 'Nitrogen'] }[id]; if (!m) return null;
    return { ...base, kind: 'Science · Air', q: m[0], o: four(m[1], ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Water vapour'].filter(x => x !== m[1])), a: m[1], label: m[0] + ' ' + m[1] }; }
  if (kind === 'air') {
    if (id === 'recipe') return { ...base, kind: 'Science · Air', q: 'Which of these is NOT in air?', o: four('Sand', ['Nitrogen', 'Oxygen', 'Carbon dioxide', 'Water vapour']), a: 'Sand', label: 'Air: nitrogen, oxygen, carbon dioxide, water vapour, other gases' };
    if (id === 'heat') return { ...base, kind: 'Science · Air', q: 'Air <span class="gap">&nbsp;</span> on heating.', o: ['expands', 'contracts'], a: 'expands', label: 'Air expands on heating.' };
    if (id === 'cool') return { ...base, kind: 'Science · Air', q: 'Air <span class="gap">&nbsp;</span> on cooling.', o: ['expands', 'contracts'], a: 'contracts', label: 'Air contracts on cooling.' };
  }
  return null;
}
QB.sci = () => { const k = choose(sciKeys().filter(k => !k.startsWith('sci:f:') && !k.startsWith('sci:wq:')), 1, x => x)[0]; return sciQ(k); };
