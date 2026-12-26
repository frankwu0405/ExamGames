// NATURE ISLE — the science island (finals plan, Dec 25): Unit 11 Sounds and Unit 12 Non-living Things.
// Seven places round a square, one per science topic. Each is built with that topic's questions, the same way as
// Grammar Street: a good round (2★ or more) puts the walls up, a second good round finishes it and its keeper moves in
// (with a gift for her house). Every finished place lays one stretch of Line 3, a little shuttle train from the main
// island's west shore; the last stretch opens the line and brings the Greenhouse key.
// A new science topic = a new entry in PLACES (and a free slot round the square).
import { S, save, h, sfx, say, pip, wait, giveCoins, confetti, setQ, REPLAY } from './core.js';
import { T, ISLES, overview, isleGrow } from './town3d.js';
import { person } from './folk.js';
import { askChoice } from './widgets.js';
import { shuffle } from './mathgen.js';
import * as HOME from './home.js';
import { menu, playRound } from './shell.js';
import { talk, talkEnd } from './story.js';

export const NEED = 2;
// ---------------------------------------------------------------- the topics: [question, choices, answer]
export const LOUDSOFT = [['🚒 A fire truck siren', 'loud'], ['🤫 A whisper', 'soft'], ['⛈️ Thunder', 'loud'], ['🍃 Leaves in the wind', 'soft'], ['🥁 A big drum', 'loud'], ['🐱 A cat walking', 'soft'],
  ['✈️ An airplane taking off', 'loud'], ['🪶 A feather landing', 'soft'], ['🦁 A lion roaring', 'loud'], ['⏰ A clock ticking', 'soft']];
export const FLOAT = [['🍃 a dry leaf', 'float'], ['🪙 a coin', 'sink'], ['🦆 a rubber duck', 'float'], ['🪨 a stone', 'sink'], ['🪵 a wooden block', 'float'], ['🔑 a metal key', 'sink'],
  ['🪶 a feather', 'float'], ['🔩 a nail', 'sink'], ['🍎 an apple', 'float'], ['🥄 a metal spoon', 'sink'], ['🧴 an empty plastic bottle', 'float'], ['⚪ a glass marble', 'sink']];
export const LIVING = [['🦆 a duck', 1], ['🌳 a tree', 1], ['🐕 a dog', 1], ['🌻 a sunflower', 1], ['🐛 a caterpillar', 1], ['🐟 a fish', 1], ['🍄 a mushroom', 1], ['🌱 a seedling', 1],
  ['🪨 a rock', 0], ['🚲 a bike', 0], ['✏️ a pencil', 0], ['🧸 a teddy bear', 0], ['☁️ a cloud', 0], ['🤖 a toy robot', 0], ['🚗 a car', 0], ['🔔 a bell', 0]];
export const PLACES = [
  { id: 'bell', name: 'Bell Tower', pic: '🔔', who: 'Bea', shirt: 0xFFC94A, hat: 'bow', color: 0xE9B44C, blurb: 'How sounds are made',
    hint: 'Sounds are made when things vibrate: they move back and forth very fast!', gift: 'floorLamp',
    hello: ['Ding dong! The bell vibrates when I ring it.', 'Hum and touch your throat. Can you feel it buzz?', 'We hear sounds with our ears!'],
    items: [['A sound is made when something ___.', ['vibrates', 'sleeps', 'melts'], 'vibrates'], ['When you hit a drum, it moves back and forth very ___.', ['fast', 'slowly', 'quietly'], 'fast'],
      ['We hear sounds with our ___.', ['ears', 'eyes', 'nose'], 'ears'], ['A guitar string makes a sound when it ___.', ['vibrates', 'stops', 'sleeps'], 'vibrates'],
      ['Hum and touch your throat. What do you feel?', ['a buzz', 'nothing', 'ice'], 'a buzz'], ['When the bell stops moving, the sound ___.', ['stops', 'gets louder', 'turns red'], 'stops'],
      ['Sounds are made when things vibrate. True or false?', ['True', 'False'], 'True'], ['A rock sitting still makes a loud sound. True or false?', ['True', 'False'], 'False'],
      ['Which body part helps us hear?', ['👂 ears', '👀 eyes', '🦶 feet'], '👂 ears']] },
  { id: 'band', name: 'Band Stand', pic: '🥁', who: 'Leo', shirt: 0xEF5B4C, hat: 'cap', color: 0xEF5B4C, blurb: 'Loud or soft? Noisy or quiet?',
    hint: 'Loud sounds are big, soft sounds are small. A busy place is noisy; a calm place is quiet.', gift: 'piano',
    hello: ['Boom boom! My drum is loud.', 'Shh! Now I play it soft.', 'The library is quiet. The playground is noisy!'],
    items: [...LOUDSOFT.map(([t, a]) => [`${t}: is it loud or soft?`, ['loud', 'soft'], a]),
      ['A library is ___.', ['quiet', 'noisy'], 'quiet'], ['A playground at break time is ___.', ['noisy', 'quiet'], 'noisy'],
      ['Your bedroom at night is ___.', ['quiet', 'noisy'], 'quiet'], ['A busy market is ___.', ['noisy', 'quiet'], 'noisy']] },
  { id: 'echo', name: 'Listening Hill', pic: '👂', who: 'Ana', shirt: 0x4FB3D9, hat: 'bun', color: 0x4FB3D9, blurb: 'Near or far: louder or softer?',
    hint: 'A sound is louder when you are near it, and softer when you are far from it.', gift: 'globe',
    hello: ['Walk to the bell. It gets louder!', 'Walk away. Now it is softer.', 'Near is loud. Far is soft!'],
    items: [['A bell sounds louder when you are ___ it.', ['near', 'far from'], 'near'], ['A dog barks far away. The bark sounds ___.', ['soft', 'loud'], 'soft'],
      ['Mia walks toward the music. The music gets ___.', ['louder', 'softer'], 'louder'], ['Tom walks away from the radio. It gets ___.', ['softer', 'louder'], 'softer'],
      ['Sam is next to the drum. Kim is across the park. Who hears it louder?', ['Sam', 'Kim'], 'Sam'], ['A plane is high in the sky. It sounds ___ than on the runway.', ['softer', 'louder'], 'softer'],
      ['You hear a bell louder when you are far away. True or false?', ['True', 'False'], 'False'], ['To hear a soft sound better, you should move ___.', ['closer', 'away'], 'closer'],
      ['The ice cream truck is coming down your street. Its song gets ___.', ['louder', 'softer'], 'louder']] },
  { id: 'farm', name: 'Little Farm', pic: '🐑', who: 'Farmer Joe', shirt: 0x5DBA6B, hat: 'straw', color: 0x5DBA6B, blurb: 'Living or non-living?',
    hint: 'Living things grow, need food and water, and have babies. Non-living things do not.', gift: 'teddy',
    hello: ['My sheep and trees are living. They grow!', 'My tractor is non-living. It does not eat.', 'Living things need food and water.'],
    items: [...LIVING.map(([t, l]) => [`${t}: is it living or non-living?`, ['living', 'non-living'], l ? 'living' : 'non-living']),
      ['Living things grow. True or false?', ['True', 'False'], 'True'], ['A car moves, so it is living. True or false?', ['True', 'False'], 'False'],
      ['What do all living things need?', ['food and water', 'paint', 'wheels'], 'food and water']] },
  { id: 'mill', name: 'Craft Mill', pic: '🧶', who: 'Gran Oak', shirt: 0xF49AA4, hat: 'bun', color: 0xC98B4F, blurb: 'What is it made of?',
    hint: 'Cotton, wood and rubber come from plants. Wool and leather come from animals. Metal and plastic do not come from living things.', gift: 'rugSquare',
    hello: ['My sweater is wool, from a sheep.', 'My table is wood, from a tree.', 'My scissors are metal. Metal is not from a living thing.'],
    items: [['Wool comes from ___.', ['animals', 'plants', 'not living things'], 'animals'], ['Cotton comes from ___.', ['plants', 'animals', 'not living things'], 'plants'],
      ['Wood comes from ___.', ['plants', 'animals', 'not living things'], 'plants'], ['Leather comes from ___.', ['animals', 'plants', 'not living things'], 'animals'],
      ['Rubber comes from ___.', ['plants', 'animals', 'not living things'], 'plants'], ['Metal comes from ___.', ['not living things', 'plants', 'animals'], 'not living things'],
      ['Plastic comes from ___.', ['not living things', 'plants', 'animals'], 'not living things'], ['A warm sweater from a sheep is made of ___.', ['wool', 'metal', 'plastic'], 'wool'],
      ['A chair from a tree is made of ___.', ['wood', 'wool', 'leather'], 'wood'], ['Shoes made from cow skin are made of ___.', ['leather', 'cotton', 'metal'], 'leather'],
      ['A shiny, hard spoon is made of ___.', ['metal', 'wool', 'cotton'], 'metal'], ['A soft T-shirt from a plant is made of ___.', ['cotton', 'metal', 'leather'], 'cotton']] },
  { id: 'dock', name: 'Duck Dock', pic: '🦆', who: 'Captain Ray', shirt: 0x4F6BD9, hat: 'cap', color: 0x2F6E8E, blurb: 'Float or sink?',
    hint: 'Some things float on water and some sink. Heavy-looking things can float too, like a big log!', gift: 'aquarium',
    hello: ['My boat floats on the water!', 'Drop a stone in. Plop! It sinks.', 'A big log can float. Surprise!'],
    items: [...FLOAT.map(([t, a]) => [`Put ${t} in the water. Does it float or sink?`, ['float', 'sink'], a]),
      ['Big things always sink. True or false?', ['True', 'False'], 'False'], ['A big wooden log floats. True or false?', ['True', 'False'], 'True']] },
  { id: 'garden', name: 'Shape Garden', pic: '🔺', who: 'Mr. Square', shirt: 0x7A5BA6, hat: 'cap', color: 0x7A5BA6, blurb: 'Size, shape, colour and texture',
    hint: 'We can group things by size, shape, colour and texture. Texture is how something feels: rough, smooth, soft or hard.', gift: 'plant',
    hello: ['A triangle has 3 sides!', 'Sandpaper feels rough. Glass feels smooth.', 'Let’s sort the blocks by colour!'],
    items: [['Which shape has 3 sides?', ['triangle', 'square', 'circle'], 'triangle'], ['Which shape has 4 sides that are all the same?', ['square', 'rectangle', 'triangle'], 'square'],
      ['Which shape has 2 long sides and 2 short sides?', ['rectangle', 'square', 'circle'], 'rectangle'], ['Which shape is round, with no corners?', ['circle', 'square', 'triangle'], 'circle'],
      ['How does sandpaper feel?', ['rough', 'smooth'], 'rough'], ['How does a mirror feel?', ['smooth', 'rough'], 'smooth'], ['A rock feels ___.', ['hard', 'soft'], 'hard'],
      ['A pillow feels ___.', ['soft', 'hard'], 'soft'], ['We put red, blue and yellow blocks in groups. We sorted by ___.', ['colour', 'size', 'texture'], 'colour'],
      ['We put big balls and small balls in groups. We sorted by ___.', ['size', 'colour', 'shape'], 'size'], ['We put rough and smooth stones in groups. We sorted by ___.', ['texture', 'size', 'colour'], 'texture'],
      ['We put triangles and circles in groups. We sorted by ___.', ['shape', 'texture', 'colour'], 'shape'], ['Texture is how something ___.', ['feels', 'sounds', 'smells'], 'feels']] },
];
// round the square (island-local, around SQ): 0° = east, where Line 3 comes in, is kept free for the path to the platform
const SQ = [-8, 1], SLOTS = [45, 95, 140, 185, 230, 275, 320], RING = 7.4;
const LAND = { x: -8, z: 1, R: 19, seed: 4.6 };          // the island grows to the standard size, away from the main island
const st = () => (S.ni = S.ni || { h: {}, pend: [] });
export const placeRounds = id => Math.min(NEED, st().h[id] || 0);
export const placesDone = () => PLACES.filter(P => placeRounds(P.id) >= NEED).length;
export const lineOpen = () => !!st().open;
export const placesLine = () => `${placesDone()}/${PLACES.length}`;
const V = (x, y, z) => new T.THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the square and the places
let built = false; const O = {};   // per place: { P, g, plot, walls, done, who, label, x, z, a }
function buildIsle() {
  if (built) return; built = true; const I = ISLES.nature; isleGrow('nature', LAND.x, LAND.z, LAND.R, LAND.seed, false);
  const g = I.group, b = T.builder(g);
  b.cyl(4.4, 4.4, 0.08, 0xE8DCC4, SQ[0], 0.04, SQ[1], { seg: 24, line: 0.02 });
  // a path from the square east to the Line 3 platform, and a pond with lily pads in the middle
  for (let k = 0; k <= 14; k++) { const u = k / 14; b.cyl(0.55, 0.55, 0.06, 0xE8DCC4, SQ[0] + 4.2 + (PLAT[0] - 1 - SQ[0] - 4.2) * u, 0.035, SQ[1] + (PLAT[1] + 2.6 - SQ[1]) * u, { seg: 8, line: 0 }); }
  b.cyl(1.4, 1.4, 0.1, 0x4FB3D9, SQ[0], 0.07, SQ[1], { seg: 20, line: 0.02 }); [[0.5, 0.3], [-0.6, -0.2], [0.1, -0.7]].forEach(([x, z]) => b.cyl(0.22, 0.22, 0.04, 0x5DBA6B, SQ[0] + x, 0.13, SQ[1] + z, { seg: 10, line: 0 }));
  const sg = T.isleSign('NATURE ISLE', 2.6, 0.55); sg.position.set(SQ[0], 2.0, SQ[1] + 3.75); g.add(sg); b.box(0.14, 2.2, 0.14, 0x8A5A3B, SQ[0], 1.1, SQ[1] + 3.7, { line: 0.02 });   // the sign stands at the edge of the square: the island landmark (landmarks.js) fills the middle
  for (const [x, z, k] of [[-22, -6, 0.2], [-23, 7, 0.7], [-14, 13, 0.2], [-2, 14, 0.7], [-16, -12, 0.7], [-3, -12, 0.2], [4, 10, 0.7], [-25, 1, 0.2]]) T.tree(b, x, z, k);
  T.walkObs.push({ key: 'nature', x: SQ[0], z: SQ[1], r: 1.6 });
  PLACES.forEach((P, i) => {
    const a = SLOTS[i % SLOTS.length] * Math.PI / 180, x = SQ[0] + Math.cos(a) * RING, z = SQ[1] + Math.sin(a) * RING;
    const hg = new T.THREE.Group(); hg.position.set(x, 0, z); hg.rotation.y = Math.atan2(-(x - SQ[0]), -(z - SQ[1])); g.add(hg);   // the door (+z) faces the square
    const o = O[P.id] = { P, g: hg, a, x, z };
    o.plot = new T.THREE.Group(); hg.add(o.plot); plot(T.builder(o.plot), P, o.plot);
    o.walls = new T.THREE.Group(); hg.add(o.walls); walls(T.builder(o.walls), P);
    o.done = new T.THREE.Group(); hg.add(o.done); finish(T.builder(o.done), P, o.done);
    T.isleTap(hg, [3.0, 3.4, 3.0], [0, 1.5, 0], () => tapPlace(P.id));
    o.label = T.makeLabel('', 'gs-label', () => tapPlace(P.id));
  });
  buildLine(); T.ticks.push(tick);
  if (I.label) I.label.innerHTML = I.name;   // open to build now: no padlock (its old bridge stays broken; Line 3 is the way in)
}
function plot(b, P, grp) {
  b.box(2.8, 0.06, 2.6, 0xB5916B, 0, 0.03, 0, { line: 0 });
  for (const [x, z] of [[-1.4, -1.3], [1.4, -1.3], [-1.4, 1.3], [1.4, 1.3]]) b.box(0.1, 0.5, 0.1, 0xFFFDF4, x, 0.25, z, { line: 0.02 });
  b.box(0.1, 1.1, 0.1, 0x8A5A3B, 0, 0.55, 1.4, { line: 0.02 }); const s = T.isleSign(P.name, 1.7, 0.38); s.position.set(0, 1.0, 1.46); grp.add(s);
}
function walls(b, P) {
  b.box(2.4, 1.2, 2.2, 0xFFF4D6, 0, 0.6, 0);
  for (const [x, z] of [[-1.35, -1.25], [1.35, -1.25], [-1.35, 1.25], [1.35, 1.25]]) b.box(0.08, 2.0, 0.08, 0xC98B4F, x, 1.0, z, { line: 0.02 });
  b.box(2.8, 0.08, 0.3, 0xC98B4F, 0, 1.4, 1.3, { line: 0.02 }); b.box(0.5, 0.3, 0.4, P.color, 0.7, 0.15, 1.6);
}
// each finished place looks like what it is about
function finish(b, P, grp) {
  const sign = (txt, y = 1.6) => { const s = T.isleSign(txt, 1.7, 0.38); s.position.set(0, y, 1.18); grp.add(s); };
  const roof = (y, c = P.color, s = 1) => b.cone(1.95 * s, 1.0 * s, c, 0, y + 0.5 * s, 0, { seg: 4, ry: Math.PI / 4 });
  const door = () => { b.box(0.6, 0.95, 0.06, 0x8A5A3B, 0, 0.48, 1.12); b.ball(0.05, 0xFFC94A, 0.18, 0.5, 1.16, { line: 0 }); };
  switch (P.id) {
    case 'bell':   // a tall tower with a golden bell in an open top
      b.box(1.8, 2.8, 1.8, 0xFFF4D6, 0, 1.4, 0); door(); for (const [x, z] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) b.box(0.2, 1.3, 0.2, 0xFFF4D6, x, 3.45, z);
      b.cone(1.5, 1.1, P.color, 0, 4.65, 0, { seg: 4, ry: Math.PI / 4 }); b.cone(0.45, 0.6, 0xFFC94A, 0, 3.6, 0, { seg: 12 }); b.ball(0.1, 0x8A5A3B, 0, 3.25, 0, { line: 0 }); sign(P.name, 2.0); break;
    case 'band':   // a round stage with a roof, a drum and music notes
      b.cyl(1.4, 1.5, 0.4, 0xFFF4D6, 0, 0.2, 0, { seg: 16 }); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; b.box(0.12, 2.0, 0.12, 0xFFFDF4, Math.cos(a) * 1.25, 1.4, Math.sin(a) * 1.25, { line: 0.01 }); }
      b.cone(1.8, 0.9, P.color, 0, 2.85, 0, { seg: 12 }); b.cyl(0.4, 0.4, 0.45, 0xEF5B4C, 0.3, 0.65, -0.2, { seg: 12 }); b.cyl(0.42, 0.42, 0.04, 0xFFFDF4, 0.3, 0.89, -0.2, { seg: 12, line: 0 });
      b.ball(0.12, 0x2E2A4F, -0.5, 1.4, 0.4, { line: 0 }); b.box(0.04, 0.4, 0.04, 0x2E2A4F, -0.42, 1.6, 0.4, { line: 0 }); sign(P.name, 0.65); break;
    case 'echo':   // a grassy hill with a lookout and a big ear-trumpet
      b.cone(1.9, 1.6, 0x8CCB62, 0, 0.8, 0, { seg: 12 }); b.box(0.9, 0.6, 0.9, 0xFFF4D6, 0, 1.9, 0); b.cone(0.8, 0.5, P.color, 0, 2.45, 0, { seg: 4, ry: Math.PI / 4 });
      b.cone(0.45, 1.0, 0xFFC94A, 0.9, 1.6, 0.4, { rz: Math.PI / 2, seg: 10 }); sign(P.name, 0.7); break;
    case 'farm':   // a red barn, a sheep and a little tree
      b.box(2.4, 1.6, 2.0, 0xC2513F, 0, 0.8, 0); b.cone(1.9, 0.9, 0x8A5A3B, 0, 2.05, 0, { seg: 4, ry: Math.PI / 4 }); door();
      b.ball(0.32, 0xFFFDF4, 1.6, 0.4, 1.4); b.ball(0.16, 0x2E2A4F, 1.85, 0.5, 1.6, { line: 0 }); T.tree(b, -1.8, 1.4, 0.7); sign(P.name, 1.9); break;
    case 'mill':   // a workshop with a turning wheel and a yarn ball
      b.box(2.4, 1.8, 2.2, 0xF7DDA8, 0, 0.9, 0); roof(1.8, 0x8A5A3B); door(); b.cyl(0.9, 0.9, 0.15, 0xC98B4F, 1.32, 1.1, 0, { rz: Math.PI / 2, seg: 12 });
      for (let k = 0; k < 4; k++) b.box(0.08, 1.7, 0.1, 0x8A5A3B, 1.42, 1.1, 0, { rx: k * Math.PI / 4, line: 0 }); b.ball(0.3, 0xF49AA4, -1.4, 0.3, 1.4); sign(P.name); break;
    case 'dock':   // a pier on a little pond with a boat and a duck
      b.cyl(1.6, 1.6, 0.08, 0x4FB3D9, 0, 0.05, 0.2, { seg: 20, line: 0.02 }); b.box(0.9, 0.16, 2.4, 0x8A5A3B, -0.8, 0.25, 0, { line: 0.02 });
      b.box(0.9, 0.3, 0.45, 0xEF5B4C, 0.6, 0.2, 0.3); b.box(0.05, 0.8, 0.05, 0xFFFDF4, 0.6, 0.7, 0.3, { line: 0 }); b.box(0.04, 0.5, 0.35, 0xFFFDF4, 0.6, 0.85, 0.45, { line: 0.01 });
      b.ball(0.16, 0xFFC94A, 0.2, 0.18, 1.1, { line: 0.01 }); b.ball(0.09, 0xFFC94A, 0.2, 0.33, 1.22, { line: 0.01 }); sign(P.name, 0.85); break;
    default:       // the Shape Garden: hedges cut into a cube, a cone and a ball
      b.box(2.6, 0.2, 2.4, 0x5DBA6B, 0, 0.1, 0); b.box(0.8, 0.8, 0.8, 0x3E9B5C, -0.8, 0.6, -0.4); b.cone(0.5, 1.2, 0x56B36E, 0.4, 0.8, -0.6, { seg: 3 });
      b.ball(0.45, 0x3E9B5C, 0.8, 0.65, 0.5); b.cyl(0.4, 0.4, 0.5, 0x7A5BA6, -0.6, 0.45, 0.7, { seg: 16 }); sign(P.name, 1.5);
  }
}
const stageOf = id => Math.max(0, placeRounds(id) - (st().pend.includes(id) ? 1 : 0));
function showStage(id) { const o = O[id], s = stageOf(id); o.plot.visible = s === 0; o.walls.visible = s === 1; o.done.visible = s >= 2; if (s >= NEED) moveIn(id); }
function moveIn(id) {
  const o = O[id]; if (o.who) return; const P = o.P, F = person(P.shirt, P.hat, PLACES.indexOf(P) * 17 + 3, 0.95), g = F.g;
  const d = RING - 2.1; g.position.set(SQ[0] + Math.cos(o.a) * d, 0, SQ[1] + Math.sin(o.a) * d); g.rotation.y = Math.atan2(-(g.position.x - SQ[0]), -(g.position.z - SQ[1])) + Math.PI;
  ISLES.nature.group.add(g); o.who = Object.assign(F, { li: -1, bubble: null, bubbleT: 0, phase: Math.random() * 6 });
  o.who.name = T.makeLabel(P.who, 'speech-label', () => talkTo(id)); T.isleTap(g, [1.4, 2.4, 1.4], [0, 1.1, 0], () => talkTo(id));
}
function talkTo(id) {
  const o = O[id], f = o.who; if (!f) return; f.li = (f.li + 1) % o.P.hello.length; const t = o.P.hello[f.li];
  if (f.bubble) f.bubble.remove(); f.bubble = T.makeLabel(t, 'speech-label', () => {}); f.bubbleT = 5; say(t); sfx('pop');
}
const labelText = o => { const n = placeRounds(o.P.id); return n >= NEED ? `${o.P.pic} ${o.P.who}` : `${o.P.pic} ${o.P.name} · ${n}/${NEED}`; };

// ---------------------------------------------------------------- Line 3: a shuttle train from the main island's west shore
const L3_N = PLACES.length, PLAT = [9.6, -4.2];   // the Nature Isle platform (island-local)
let LN = null;   // { curve, parts, train, t, dir, wait }
function buildLine() {
  const I = ISLES.nature; I.group.updateMatrixWorld(true);
  const A = V(-T.RX + 3.4, T.Y0 + 0.06, -4.2), B = I.group.localToWorld(V(PLAT[0], 0.06, PLAT[1]));
  const curve = new T.THREE.LineCurve3(A, B), parts = Array.from({ length: L3_N }, () => { const g = new T.THREE.Group(); g.visible = false; T.scene.add(g); return g; });
  const len = curve.getLength(), n = Math.ceil(len / 0.7), tg = curve.getTangentAt(0), yaw = Math.atan2(-tg.z, tg.x), nx = -tg.z, nz = tg.x;
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = curve.getPointAt(u), tb = T.builder(parts[Math.min(L3_N - 1, Math.floor(u * L3_N))]);
    if (i) tb.box(0.18, 0.08, 1.4, 0x8A5A3B, p.x, p.y, p.z, { ry: yaw, line: 0 });
    if (i < n) for (const s of [-0.5, 0.5]) { const q = curve.getPointAt(Math.min(1, (i + 0.5) / n)); tb.box(len / n + 0.02, 0.1, 0.1, 0x8D8D99, q.x + nx * s, q.y + 0.08, q.z + nz * s, { ry: yaw, line: 0 }); }
    if (i % 6 === 3 && u > 0.08 && u < 0.92) for (const s of [-0.62, 0.62]) tb.box(0.2, 2.4, 0.2, 0x6B4A33, p.x + nx * s, p.y - 1.25, p.z + nz * s, { line: 0.02 });
  }
  // a platform at each end (the main island one is part of the first stretch, Nature Isle's of the last)
  const platform = (parent, at, label, flip) => { const pg = new T.THREE.Group(); pg.position.copy(at); pg.rotation.y = yaw + (flip ? Math.PI : 0); parent.add(pg); const pb = T.builder(pg);
    pb.box(3.6, 0.28, 1.4, 0xD9CFBF, 0, -0.02, -1.4); pb.box(3.6, 0.06, 0.16, 0xFFC94A, 0, 0.14, -0.76, { line: 0 });
    for (const x of [-1.5, 1.5]) pb.box(0.12, 2.0, 0.12, 0x8A5A3B, x, 1.0, -1.9, { line: 0.02 }); pb.box(3.8, 0.14, 1.5, 0x5DBA6B, 0, 2.05, -1.5, { line: 0.02 });
    const s = T.isleSign(label, 2.6, 0.5); s.position.set(0, 2.55, -1.9); pg.add(s); return pg; };
  platform(parts[0], A, 'TO NATURE ISLE', false); platform(parts[L3_N - 1], B, 'NATURE ISLE', false);   // on the square side of the track, where the path comes in
  // the shuttle: a little green engine and one carriage
  const train = new T.THREE.Group(); train.visible = false; T.scene.add(train); const kb = T.builder(train);
  kb.box(1.6, 0.8, 1.0, 0x3E9B5C, 0.9, 0.6, 0); kb.box(0.7, 0.7, 1.0, 0x3E9B5C, 0.35, 1.3, 0); kb.box(0.8, 0.1, 1.1, 0x2E2A4F, 0.35, 1.7, 0); kb.cyl(0.12, 0.16, 0.45, 0x2E2A4F, 1.45, 1.2, 0, { seg: 8 });
  kb.box(1.8, 0.75, 1.0, 0xFFC94A, -1.2, 0.58, 0); kb.box(1.9, 0.1, 1.1, 0xEF5B4C, -1.2, 1.0, 0); for (const x of [-1.7, -0.7]) kb.box(0.4, 0.3, 1.02, 0xBFE6F5, x, 0.7, 0, { line: 0.01 });
  for (const x of [-1.8, -0.6, 0.4, 1.4]) for (const z of [-0.5, 0.5]) kb.cyl(0.2, 0.2, 0.1, 0x2E2A4F, x, 0.2, z, { rx: Math.PI / 2, seg: 10, line: 0.01 });
  LN = { curve, parts, train, t: 0, dir: 1, wait: 3, yaw };
}
export function showLine(k) { if (!LN) return; LN.parts.forEach((g, i) => g.visible = i < k); LN.train.visible = lineOpen(); }
async function layStretch(i) {
  const g = LN && LN.parts[i]; if (!g || g.visible) return; const mid = LN.curve.getPointAt((i + 0.5) / L3_N);
  await T.fly(mid.clone().add(V(-6, 13, 18)), mid.clone(), 1400);
  const kids = g.children.slice(); kids.forEach(m => m.visible = false); g.visible = true; sfx('hammer');
  const per = Math.max(1, Math.ceil(kids.length / 20)); for (let k = 0; k < kids.length; k += per) { for (let j = k; j < k + per && j < kids.length; j++) kids[j].visible = true; if (k % (per * 5) === 0) sfx('build'); await wait(55); }
  await wait(400);
}
function trainTick(dt) {
  if (!LN || !LN.train.visible) return;
  if (LN.wait > 0) LN.wait -= dt; else { LN.t += LN.dir * dt / 11; if (LN.t >= 1 || LN.t <= 0) { LN.t = Math.max(0, Math.min(1, LN.t)); LN.dir *= -1; LN.wait = 5; } }
  const e = LN.t * LN.t * (3 - 2 * LN.t), p = LN.curve.getPointAt(e); LN.train.position.copy(p); LN.train.rotation.y = LN.yaw + (LN.dir < 0 ? Math.PI : 0);
}

let TMP = null;
function tick(t, dt) {
  TMP = TMP || V(0, 0, 0); trainTick(dt);
  const I = ISLES.nature, cam = T.camera, near = I.group.visible && cam && cam.position.distanceTo(I.group.localToWorld(V(SQ[0], 0, SQ[1]))) < 52;
  for (const id in O) {
    const o = O[id];
    if (o.who && o.who.g.visible !== near) o.who.g.visible = near;
    if (!near) { o.label.style.display = 'none'; if (o.who) { o.who.name.style.display = 'none'; if (o.who.bubble) { o.who.bubble.remove(); o.who.bubble = null; } } continue; }
    if (!o.who) { const tx = labelText(o); if (o.lt !== tx) { o.label.innerHTML = tx; o.lt = tx; o.label.classList.toggle('done', !tx.includes(' · ')); } T.placeLabel(o.label, I.group.localToWorld(TMP.set(o.x, id === 'bell' ? 5.4 : 3.6, o.z))); }
    else {
      o.label.style.display = 'none'; const f = o.who, w = f.g.getWorldPosition(TMP); w.y += 2.1; f.g.position.y = Math.abs(Math.sin(t * 1.6 + f.phase)) * 0.03;
      if (f.bubble) { f.bubbleT -= dt; if (f.bubbleT <= 0) { f.bubble.remove(); f.bubble = null; } else { w.y += 0.3; T.placeLabel(f.bubble, w); w.y -= 0.3; } }
      f.name.style.display = f.bubble ? 'none' : ''; if (!f.bubble) T.placeLabel(f.name, w);
    }
  }
}
function tapPlace(id) { sfx('pop'); if (placeRounds(id) >= NEED) { talkTo(id); return; } window.dispatchEvent(new CustomEvent('nstreet', { detail: id })); }

// ---------------------------------------------------------------- on load
export function sync() {
  buildIsle(); PLACES.forEach(P => showStage(P.id));
  showLine(placesDone() - st().pend.filter(id => placeRounds(id) >= NEED).length);   // a stretch still waiting for its scene is laid then
  if (lineOpen() && !HOME.hasKey('greenhouse')) HOME.awardKey('greenhouse');
}

// ---------------------------------------------------------------- practice (the 'nstreet' screen)
let cur = null, roundId = null;
const presentQ = (P, it) => (window.__TEST && (window.__ans = it[2]), { prompt: it[0].replace('___', '<span class="wb-gap">?</span>'), speech: it[0].replace('___', 'blank'), options: shuffle(it[1].slice()), answer: it[2], id: `ni:${P.id}:${it[0]}`, coins: 2, hint: P.hint });
export const AREA = {
  id: 'nstreet', title: 'Nature Isle',
  bg: 'linear-gradient(#E4F4FF 0 58%, #BFE3A5 58% 60%, #E8DCC4 60%)',
  enter(ui) { if (cur) { const id = cur; cur = null; return round(ui, PLACES.find(P => P.id === id)); } isleMenu(ui); },
};
export function openPlace(id) { cur = id; }
function isleMenu(ui) {
  menu(ui, 'Which place on Nature Isle will you build?', PLACES.map(P => {
    const n = placeRounds(P.id);
    return { name: P.name, desc: P.blurb, pic: P.pic, count: [n, NEED, 'good rounds'], countText: n >= NEED ? 'Built ✓ · practise again' : `${n}/${NEED} good rounds`, go: () => round(ui, P) };
  }));
  pip('Pick a place to build with science!');
}
function round(ui, P) {
  roundId = P.id; const items = shuffle(P.items.slice()).slice(0, 8);
  playRound(ui, { n: items.length, again: () => round(ui, P), ask: async (i, host) => {
    if (i === 0) await pip(`${P.who}: ${P.hint}`, { hold: 4600 });
    const it = items[i]; setQ('nis', { id: P.id, it }, `${P.name}: ${it[0].replace('___', '__')}`); return askChoice(host, presentQ(P, it));
  } });
}
REPLAY.nis = (host, d) => askChoice(host, presentQ(PLACES.find(P => P.id === d.id), d.it));
// a finished round (shell.js playRound): a good one counts for that place
export function roundDone(area, stars) {
  if (area !== 'nstreet' || roundId == null || stars < 2) return; const s = st(), n = s.h[roundId] || 0; if (n >= NEED) return;
  s.h[roundId] = n + 1; if (!s.pend.includes(roundId)) s.pend.push(roundId);
  if (n + 1 >= NEED) { giveCoins(5); const P = PLACES.find(x => x.id === roundId); if (P && P.gift) HOME.giveGift(P.gift); }   // given now, so closing during the scene loses nothing
  save();
}

// ---------------------------------------------------------------- back in town: the place goes up, its keeper moves in, Line 3 grows
export async function showPending(hooks) {
  if (ISLES.nature.hidden) return false;   // the outer islands appear once Word Island is reached
  const s = st(), canOpen = !s.open && placesDone() >= L3_N; if (!s.pend.length && !canOpen) return false; buildIsle(); hooks.hud(false);
  const I = ISLES.nature;
  while (s.pend.length) {
    const id = s.pend.shift(); save(); const o = O[id]; if (!o) continue;
    const at = I.group.localToWorld(V(o.x, 1.2, o.z)), out = I.group.localToWorld(V(SQ[0] + (o.x - SQ[0]) * 2.4, 9, SQ[1] + (o.z - SQ[1]) * 2.4));
    await T.fly(out, at, 1500); sfx('hammer'); await wait(300); sfx('build');
    const was = { p: o.plot.visible, w: o.walls.visible }; showStage(id); T.sparkles(at.x, at.y + 1, at.z, 26);
    if (placeRounds(id) >= NEED && (was.p || was.w)) {
      sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 70); await wait(500); talkTo(id);
      await pip(`${o.P.who} moved in! Thank you, ${S.name}! 🎁 A present for your house: look in your Furniture bag.`, { mood: 'happy', hold: 4200 });
      const done = placesDone(); await layStretch(done - 1);
      await pip(done < L3_N ? `The railway to Nature Isle grows! ${done}/${L3_N} 🚂` : 'The railway to Nature Isle is finished! 🚂', { mood: 'happy', hold: 3200 });
    } else await pip(`${o.P.name}: the walls are up! One more good round to finish it.`, { mood: 'happy', hold: 3400 });
    await wait(400);
  }
  if (!s.open && placesDone() >= L3_N) {
    s.open = 1; HOME.awardKey('greenhouse'); save(); showLine(L3_N); giveCoins(20);
    const e = LN.curve.getPointAt(1); await T.fly(e.clone().add(V(10, 10, 16)), e.clone(), 1600); sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 90);
    await talk('mayor', 'The little train runs to Nature Isle! Bell Tower, Duck Dock, Shape Garden: everyone can visit now.');
    await talk('mayor', 'Here is the Nature Isle key! It opens the Greenhouse in your Lighthouse. And 20 coins!'); talkEnd();
  }
  await overview(1200); hooks.hud(true);
  return true;
}
// test tools
export function devPlace() { const s = st(); const P = PLACES.find(p => (s.h[p.id] || 0) < NEED); if (!P) return; s.h[P.id] = (s.h[P.id] || 0) + 1; if (!s.pend.includes(P.id)) s.pend.push(P.id); save(); }
export function devAllPlaces() { const s = st(); PLACES.forEach(P => { s.h[P.id] = NEED; }); s.pend = []; save(); }
