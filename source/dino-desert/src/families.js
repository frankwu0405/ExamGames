// The dino families of the lesson islands: who lives in which home, where each family is caged in the desert, and how to draw them.
// Families are Lemon's own valley dinos (read from his Dino Valley save on this device), plus a few new ones when there are
// more homes than species he owns. Flyers and swimmers stay in the valley (no model for them here).
import { makeDino, setMood } from './dino.js';

// the valley's species (id, name, body, belly, accent, model). Model = which of our six dino models draws it.
const L = (id, name, color, belly, acc, model, size = 1) => ({ id, name, color, belly, acc, model, size });
export const SPECIES = Object.fromEntries([
  L('tri', 'Triceratops', 0x7cc35b, 0xd9efb4, 0xf6a821, 'trike'), L('rex', 'T-Rex', 0xec7a4a, 0xfbd3b0, 0x7a3a1c, 'trex'), L('stego', 'Stegosaurus', 0x7fa9dd, 0xd5e5f7, 0xec5a2b, 'stego'),
  L('bronto', 'Brachiosaurus', 0xb58ad6, 0xe6d6f2, 0x7a54a0, 'apato', 1.2), L('anky', 'Ankylosaurus', 0xc9a25e, 0xefdcb4, 0x7a5a2c, 'stego', .85), L('raptor', 'Velociraptor', 0xf2c14e, 0xfbe8b0, 0xa0562a, 'raptor'),
  L('para', 'Parasaurolophus', 0xf08bb0, 0xfbd6e4, 0xa8466e, 'para'), L('spino', 'Spinosaurus', 0x5fa0b8, 0xcde6ee, 0xec5a2b, 'trex', 1.1), L('pachy', 'Pachycephalosaurus', 0xe6a15a, 0xf8dcb8, 0x8a4f1c, 'para', .8),
  L('diplo', 'Diplodocus', 0x8fcf8a, 0xd8f0d2, 0x3f8f4f, 'apato', 1.2), L('dilo', 'Dilophosaurus', 0xa7d44a, 0xe6f3c4, 0xe0663f, 'raptor', 1.2), L('proto', 'Protoceratops', 0xd9b26a, 0xf4e2bd, 0xa5743a, 'trike', .7),
  L('psitta', 'Psittacosaurus', 0x9fc46a, 0xe2efc4, 0x5f7a2c, 'trike', .65), L('galli', 'Gallimimus', 0xe8c690, 0xfaeedb, 0x9a6a36, 'raptor'), L('compy', 'Compsognathus', 0x8fd16f, 0xdff3d2, 0x3f7a2c, 'raptor', .6),
  L('maia', 'Maiasaura', 0x7fc2a8, 0xd6efe5, 0x2f7a5f, 'para'), L('edmonto', 'Edmontosaurus', 0xa9b8c9, 0xe4eaf1, 0x56657a, 'para'), L('iguano', 'Iguanodon', 0x84b85a, 0xdcecc8, 0x3d6e2a, 'para'),
  L('apato', 'Apatosaurus', 0xc7a47c, 0xefe0cc, 0x7a5a3a, 'apato', 1.2), L('camara', 'Camarasaurus', 0xd79a7a, 0xf4d9cc, 0x8a4a3a, 'apato', 1.1), L('kentro', 'Kentrosaurus', 0xc4a050, 0xefe0b5, 0x6e4a1a, 'stego', .85),
  L('nodo', 'Nodosaurus', 0xa08a6a, 0xe2d6c4, 0x5a4a34, 'stego', .85), L('styraco', 'Styracosaurus', 0xe2a54a, 0xf6e0b8, 0xa04a2a, 'trike'), L('carno', 'Carnotaurus', 0xe2655a, 0xf7cfc6, 0x7a2a24, 'trex', .9),
  L('allo', 'Allosaurus', 0xc8935a, 0xf1dcc0, 0x6a3e1a, 'trex'), L('cerato', 'Ceratosaurus', 0xd88a4a, 0xf6d6b4, 0x4a2a14, 'trex', .9), L('coryth', 'Corythosaurus', 0x6fb0d6, 0xd2e8f4, 0xe0663f, 'para'),
  L('lambeo', 'Lambeosaurus', 0xc78ad6, 0xecd8f2, 0xf6a821, 'para'), L('ovi', 'Oviraptor', 0xef8f5a, 0xfbdcc8, 0x3f7ab8, 'raptor', .8), L('deino', 'Deinonychus', 0x7a8fd6, 0xd8def5, 0x2a3a7a, 'raptor'),
  L('euo', 'Euoplocephalus', 0x8a9a5a, 0xdfe6c8, 0x3a4a1a, 'stego', .85), L('sauro', 'Sauropelta', 0xb87a5a, 0xf0d6c8, 0x5a2a1a, 'stego', .85), L('stygi', 'Stygimoloch', 0x8a6ab8, 0xe2d6f2, 0x4a2a7a, 'para', .8),
  L('mamench', 'Mamenchisaurus', 0xa8c46a, 0xe6efc8, 0x4a6a1a, 'apato', 1.3), L('giga', 'Giganotosaurus', 0x9a6aa8, 0xe6d6ec, 0x3a1a4a, 'trex', 1.15), L('theri', 'Therizinosaurus', 0xd6c26a, 0xf4eec8, 0x7a5a1a, 'raptor', 1.4),
  L('micro', 'Microraptor', 0x3a4a7a, 0x9aaad6, 0x6fc7e0, 'raptor', .55), L('amarga', 'Amargasaurus', 0xd6a05a, 0xf6e2c4, 0xa0402a, 'apato', 1.1), L('cryo', 'Cryolophosaurus', 0x6ac4d6, 0xd2eff4, 0xf6a821, 'trex', .9),
  L('ourano', 'Ouranosaurus', 0xe2b84a, 0xf6eac4, 0xc45a2a, 'para'), L('argent', 'Argentinosaurus', 0x8a9ab8, 0xdee4ef, 0x3a4a6a, 'apato', 1.4), L('ember', 'Ember Spinosaurus', 0xe2552a, 0xffd2a0, 0xffb03a, 'trex', 1.1),
  L('gold', 'Golden Rumble Rex', 0xf6c445, 0xfff2b8, 0xc9800e, 'trex', 1.1),
].map(s => [s.id, s]));
export const PLANT = { trike: 1, para: 1, stego: 1, apato: 1 }; // the model's diet, for the lunch line
export const isPlantEater = sp => !!PLANT[SPECIES[sp].model] || sp === 'theri';

// the homes: four islands, six homes each. Rescue = the cage in the desert that holds that family.
export const ISLANDS = [
  { id: 'story', name: 'Story Island', subject: 'Reading', region: 'The Red Badlands', homes: ['L9', 'L10', 'L11', 'L12', 'L13', 'L14'] },
  { id: 'science', name: 'Science Island', subject: 'Science', region: 'The Iron Quarry', homes: ['sci1', 'sci2', 'sci3', 'sci4', 'sci5', 'sci6'] },
  { id: 'word', name: 'Word Island', subject: 'Words and Grammar', region: 'The Dune Sea', homes: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'G1', 'G2', 'G3'] },
  { id: 'number', name: 'Number Island', subject: 'Maths', region: 'The Forest Kingdom', homes: ['N1', 'N2', 'N3', 'N4', 'N5', 'N6'] },
];
export const HOMES = ISLANDS.flatMap(i => i.homes);
export const TITLES = {
  L9: 'Puppets Around the World', L10: 'Aleck\'s Big Ideas', L11: 'Sports, Exactly', L12: 'Anansi\'s Bad Hair Day', L13: 'Little Mud-Face', L14: 'Dogs That Help',
  sci1: 'Food and Nutrients', sci2: 'Our Teeth', sci3: 'Healthy Teeth and Water', sci4: 'Animal Homes and Sizes', sci5: 'Who Eats What?', sci6: 'Moving and Caring',
  W1: 'Word Nest 1', W2: 'Word Nest 2', W3: 'Word Nest 3', W4: 'Word Nest 4', W5: 'Word Nest 5', W6: 'Word Nest 6',
  G1: 'A, An, The', G2: 'How Much? How Many?', G3: 'How Often? -ing Words',
  N1: 'Times Tens', N2: 'Bigger Times', N3: 'Times Stories', N4: 'Fair Shares', N5: 'Leftovers (R)', N6: 'Sharing Stories',
};
// which cage holds which family
export const CAGE = { L9: 'scar0', L10: 'canyon0', L11: 'canyon1', L12: 'tower0', L13: 'tower1', L14: 'fort0' };
[['sci1', 'sci2', 'sci3', 'sci4', 'sci5', 'sci6'], ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'G1', 'G2', 'G3'], ['N1', 'N2', 'N3', 'N4', 'N5', 'N6']].forEach((hs, k) => hs.forEach((h, i) => { CAGE[h] = ['quarry', 'dune', 'forest'][k] + i; }));
export const CAGE_PLACE = { scar0: 'Scar\'s Camp', canyon0: 'Raptor Canyon', canyon1: 'Raptor Canyon', tower0: 'the Watchtower', tower1: 'the Watchtower', fort0: 'Fort Rattlejaw' };
export const placeOf = cage => CAGE_PLACE[cage] || (cage.startsWith('quarry') ? 'the Iron Quarry' : cage.startsWith('dune') ? 'the Dune Sea' : 'the Forest Kingdom');
export const homeOfCage = cage => Object.keys(CAGE).find(h => CAGE[h] === cage);

// Lemon's own species, in the order he got them
export function ownedSpecies() { try { const j = JSON.parse(localStorage.getItem('dinoValley.v1') || 'null') || {}; const out = []; (j.dinos || []).forEach(id => { if (SPECIES[id] && !out.includes(id)) out.push(id); }); return out; } catch (e) { return []; } }
// give every home a family once, and keep it
export function assignFamilies(S) {
  S.fam = S.fam || {}; const own = ownedSpecies(); const freed = S.freed || [];
  // families picked before his valley save was on this device are swapped for his own dinos (unless already rescued)
  if (own.length && S.famSrc !== 'valley') { HOMES.forEach(h => { if (S.fam[h] && !freed.includes(CAGE[h])) delete S.fam[h]; }); S.famSrc = 'valley'; } else if (!S.famSrc) S.famSrc = own.length ? 'valley' : 'default';
  if (HOMES.every(h => S.fam[h])) return S.fam;
  const used = new Set(Object.values(S.fam).map(f => f.sp));
  const fresh = ['tri', 'para', 'stego', 'raptor', 'apato', 'maia', 'kentro', 'styraco', 'iguano', 'deino', 'diplo', 'coryth', 'proto', 'anky', 'galli', 'lambeo', 'camara', 'nodo', 'edmonto', 'ovi', 'psitta', 'ourano', 'sauro', 'compy', ...Object.keys(SPECIES)];
  const queue = [...own.filter(s => !used.has(s)), ...fresh.filter(s => !used.has(s) && !own.includes(s))];
  HOMES.forEach(h => { if (S.fam[h]) return; const sp = queue.shift() || 'tri'; used.add(sp); S.fam[h] = { sp, own: own.includes(sp) }; });
  return S.fam;
}
// colours by material role, per model
function colorsFor(sp) { const s = SPECIES[sp]; const dark = 0x2a1a10;
  return { trike: { Purple: s.color, Brown: 0xf3e6c8, LightBrown: dark }, raptor: { Brown: s.color, LightBrown: s.belly, Black: dark }, para: { Green: s.color, LightYellow: s.belly, LightGreen: s.acc, Red: dark },
    stego: { DarkBrown: s.color, LightBrown: s.belly, Brown: s.acc }, apato: { Brown: s.color, Material: s.belly }, trex: {} }[s.model]; }
const BASE_LEN = { trike: 5.2, raptor: 4.4, para: 5.4, stego: 6, apato: 8.5, trex: 6.8 };
const EYES = { trike: { f: .8, u: .55, r: .2 }, raptor: { f: .42, u: .72, r: .2 }, para: { f: .55, u: .6, r: .2 }, stego: { f: .7, u: .6, r: .22 }, apato: { f: .62, u: .62, r: .22 }, trex: { f: .5, u: .78, r: .15 } };
export function makeFamilyDino(sp, baby = false, maxLen = 99) {
  const s = SPECIES[sp] || SPECIES.tri; const len = Math.min(maxLen, BASE_LEN[s.model] * s.size * (baby ? .5 : 1));
  const d = makeDino(s.model, { len, colors: colorsFor(sp), tint: s.model === 'trex' ? s.color : undefined, eyes: { ...EYES[s.model], iris: 0x4a2a12, lid: s.color, brow: s.acc, fwd: .4, sink: .3 } });
  d.species = sp; d.baby = baby; setMood(d, 'calm'); return d;
}
