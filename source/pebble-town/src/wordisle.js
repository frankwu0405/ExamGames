// WORD ISLAND — a town with one neighbourhood per lesson.
// Finals plan (Dec 25): the island is one rounded piece of land (town3d WORD_LAND) and every neighbourhood has its plot
// inside it from the start (a roped-off 'coming soon' plot until its letter is read). No new land is added any more.
// Each neighbourhood: 2–3 buildings whose parts are the spelling words, decorations unlocked by the vocab words, and
// the 2–3 neighbours who move in when their building is finished.
// The loop: PRACTISE (repeatable rounds, coins for every right answer, streak bonuses) → a word answered right twice builds
// its part or decoration by itself (parts in order) → finished buildings bring their owner to live there.
import { S, save, h, sfx, say, hush, pip, wait, giveCoins, confetti, renderCoins } from './core.js';
import { T, ISLES, isleFly, isleShown, labelsVisible, overview, trainStop, trainBoard, trainAlight } from './town3d.js';
import { person } from './folk.js';
import * as F from './folk.js';
import { TASK, SPELL, PLURAL, FILL, VOCAB } from './wordbridge.js';
import { talk, talkEnd } from './story.js';
import { shuffle } from './mathgen.js';
import { LESSONS, soundItem } from './lessons.js';
import { onSpelled } from './core.js';
import * as HOME from './home.js';
import { askChoice } from './widgets.js';

const NEED = 2;   // right answers that learn a word (and build its part or decoration)
// ---------------------------------------------------------------- the neighbourhoods
export const HOODS = [
  { lesson: 11, name: 'Market Corner', at: [19, -6], R: 9.5, seed: 2.6,
    buildings: [
      { id: 'market', name: 'The Market', at: [-3.6, -3.2], parts: ['grapes', 'eggs', 'dishes', 'boxes'],
        keeper: { name: 'Mrs. Egg', role: 'the market cook', shirt: 0xFFFDF4, hat: 'chef', line: 'Fresh eggs and sweet grapes! Would you like another?' } },
      { id: 'park', name: 'Pond Park', at: [1.2, 4.6], parts: ['ducks', 'bikes', 'wishes'],
        keeper: { name: 'Dan', role: 'the park keeper', shirt: 0x4FB3D9, hat: 'cap', line: 'The ducks love the pond. Make a wish at the well!' } },
      { id: 'shop', name: 'Daisy’s Dress Shop', at: [4.6, -3.6], parts: ['dresses', 'names', 'bells'],
        keeper: { name: 'Daisy', role: 'the dress maker', shirt: 0xF49AA4, hat: 'bow', line: 'Ding! My door bell rings when friends come in.' } },
    ],
    decor: [
      { w: 'pool', name: 'a swimming pool', at: [-5.6, 3.2] }, { w: 'cool', name: 'a cool lemonade cart', at: [0.4, -0.2] },
      { w: 'invite', name: 'party flags and a WELCOME sign', at: [0.6, -4.6] }, { w: 'uncle', name: 'Uncle’s bench and tree', at: [6.4, 1.8] },
      { w: 'another', name: 'another flower garden', at: [-6.4, -0.6] },
    ] },
  // ---- Lesson 12: Kay's letter (ai / ay)
  { lesson: 12, name: 'Sunny Shore', at: [6, 15], R: 9.2, seed: 3.4, mover: 'Kay',
    buildings: [
      { id: 'studio', name: 'Kay’s Paint Studio', at: [-3.6, -3.0], parts: ['clay', 'paint', 'gray', 'tray'],
        keeper: { name: 'Kay', role: 'the painter', shirt: 0xF49AA4, hat: 'bow', line: 'I paint all day! Gray clay and a tray of paint. Hooray!', lines: ['I paint all day!', 'Gray clay makes the best pots.', 'Today is a sunny day. Let’s paint the beach!', 'My family goes to the park on Sundays.'], errand: { thing: 'tray', name: 'paint tray', at: [3.4, 6.8], ask: 'Oh no! I lost my paint tray. I think I left it by the station. Can you find it?', thanks: 'My tray! Hooray! This painting is for your house. I made it today!', gift: 'painting' } } },
      { id: 'station', name: 'Sunny Station', at: [1.0, 4.6], parts: ['train', 'wait', 'away'], site: [3.4, 1.8],
        keeper: { name: 'Jay', role: 'the train driver', shirt: 0x4F6BD9, hat: 'cap', line: 'Wait on the platform. Then away we go!', lines: ['Please wait for the train!', 'Away we go! Choo choo!', 'The train is gray and red.', 'We had a special trip today.'], errand: { thing: 'clock', name: 'station clock', at: [6.8, -1.4], ask: 'My little clock fell off the platform! Maybe it rolled to the beach hut. Can you look?', thanks: 'Now I know when to go! Here, take my toy train!', gift: 'toyTrain' } } },
      { id: 'hut', name: 'Gail’s Beach Hut', at: [4.6, -3.4], parts: ['pail', 'hay', 'stain'],
        keeper: { name: 'Gail', role: 'the beach keeper', shirt: 0xFFC94A, hat: 'cap', line: 'Fill your pail with sand, then rest on the hay!', lines: ['We play at the beach!', 'Hay makes a soft bed for a nap.', 'My hut has a stained-glass window.', 'We laugh at the funny waves!'], errand: { thing: 'pail', name: 'red pail', at: [-6.0, -4.6], ask: 'My red pail rolled away! I think it went past Kay’s studio. Can you find it?', thanks: 'My pail! Thank you! Here is a beach chair for you.', gift: 'beachChair' } } },
    ],
    decor: [
      { w: 'beach', name: 'a sandy beach with shells', at: [-6.2, 2.6] }, { w: 'day', name: 'a sunny-day sunflower patch', at: [0.4, -0.4] },
      { w: 'family', name: 'a family picnic', at: [6.4, 1.6] }, { w: 'laugh', name: 'a see-saw that makes you laugh', at: [-1.6, -5.4] },
      { w: 'special', name: 'a special golden fountain', at: [-6.6, -1.2] },
    ] },
  // ---- Lesson 13: Coach Dee's letter (ee / ea)
  { lesson: 13, name: 'The Ballpark', at: [22, 10], R: 9.6, seed: 4.2, mover: 'Coach Dee',
    buildings: [
      { id: 'field', name: 'Dee’s Ball Field', at: [-2.4, -3.0], parts: ['team', 'teach', 'speak', 'wheel'], site: [3.4, 2.6],
        keeper: { name: 'Coach Dee', role: 'the baseball coach', shirt: 0xEF5B4C, hat: 'cap', line: 'Our team plays baseball! Speak up and cheer, please!', lines: ['We play baseball after school!', 'Our team is quick!', 'I teach the team to throw.', 'Speak up and cheer, please!'], errand: { thing: 'baseball', name: 'baseball', at: [3.9, 6.8], ask: 'Our ball crashed over the fence! I think it is by the sheep farm. Can you find it, please?', thanks: 'You found it! You are a star player. This trophy is for you!', gift: 'trophy' } } },
      { id: 'farm', name: 'Seaside Sheep Farm', at: [1.2, 4.6], parts: ['sheep', 'weave', 'beach'], site: [3.2, 2.0],
        keeper: { name: 'Jean', role: 'the farmer', shirt: 0x5DBA6B, hat: 'straw', line: 'My sheep eat by the beach. I weave their wool.', lines: ['My sheep eat by the beach.', 'I weave a basket from wool.', 'Sheep say baa! Can you speak like a sheep?', 'We hike in the hills with the sheep.'], errand: { thing: 'sheep', name: 'little sheep', at: [7.4, -0.4], ask: 'One little sheep ran away! I think she is near the clinic. Please find her!', thanks: 'Baa! She is home! Please take this basket of wool.', gift: 'woolBasket' } } },
      { id: 'clinic', name: 'Dr. Lee’s Smile Clinic', at: [5.2, -2.8], parts: ['teeth', 'sneeze', 'please'],
        keeper: { name: 'Dr. Lee', role: 'the dentist', shirt: 0xFFFDF4, hat: 'bun', line: 'Brush your teeth, please! And cover your sneeze.', lines: ['Brush your teeth after you eat!', 'Please cover your sneeze.', 'Clean teeth make a big smile.', 'An apple a day is good for your teeth.'], errand: { thing: 'tissue', name: 'tissue box', at: [-6.0, -0.8], ask: 'Achoo! I need my tissue box. Did I leave it at the ball field?', thanks: 'Achoo… thank you! This tooth friend is for you. Keep smiling!', gift: 'toothPlush' } } },
    ],
    decor: [
      { w: 'baseball', name: 'a giant baseball', at: [-6.6, 1.8] }, { w: 'crash', name: 'rocks where the waves crash', at: [6.6, 2.4] },
      { w: 'hike', name: 'a hiking trail sign', at: [-5.8, -5.0] }, { w: 'quick', name: 'a quick snack cart', at: [0.4, -0.4] },
      { w: 'tree', name: 'a tree with a bird’s nest', at: [-5.0, 5.2] },
    ] },
];
// ---------------------------------------------------------------- letters: each new neighbourhood arrives as a letter in the 📬 Mail.
// The next letter comes once the neighbourhood before it has its first neighbour (or a grown-up delivers it from Test tools).
const hoodOf = L => HOODS.find(H => H.lesson === +L);
const firstHome = H => H.buildings.some(B => B.parts.every(w => st().parts[w]));
export function letterArrived(L) { const H = hoodOf(L), i = HOODS.indexOf(H); if (i <= 0) return true; const s = st(); return !!(s.deliver && s.deliver >= H.lesson) || firstHome(HOODS[i - 1]); }
export const homeOf = L => { const H = hoodOf(L); return !!(H && firstHome(H)); };   // a lesson's family has moved in
export const letterRead = L => !!(st().read || {})[L];
export function unreadLetters() { return HOODS.filter(H => LESSONS[H.lesson] && letterArrived(H.lesson) && !letterRead(H.lesson)).map(H => H.lesson); }
export function markLetterRead(L) { const s = st(); s.read = s.read || {}; s.read[L] = 1; save(); }
export function devDeliverNext() { const s = st(); const H = HOODS.find(H => LESSONS[H.lesson] && !letterArrived(H.lesson)); if (H) s.deliver = H.lesson; save(); return H && H.lesson; }
const openHoods = () => HOODS.filter(H => !LESSONS[H.lesson] || (letterArrived(H.lesson) && letterRead(H.lesson)));
const PART_NAMES = { clay: 'clay walls', paint: 'painted walls', gray: 'gray roof', tray: 'paint easel', train: 'little train', wait: 'waiting platform', away: 'station roof', pail: 'beach hut', hay: 'hay roof', stain: 'stained-glass window', team: 'ball field', teach: 'coach’s board', speak: 'loudspeaker', wheel: 'pitching machine', sheep: 'sheep pen', weave: 'weaving hut', beach: 'little beach', teeth: 'smile clinic', sneeze: 'tissue tower', please: 'welcome porch', grapes: 'grape stall', eggs: 'egg stall', dishes: 'dish stall', boxes: 'box stall + roof', ducks: 'duck pond', bikes: 'bike path', wishes: 'wishing well', dresses: 'dress shop', names: 'name sign', bells: 'bell tower' };
const I = ISLES.word;
const st = () => { const s = (S.wi = S.wi || {}); s.ok = s.ok || {}; s.parts = s.parts || {}; s.decor = s.decor || {}; s.land = s.land || {}; return s; };
const unlocked = w => (st().ok[w] || 0) >= NEED;

// ---------------------------------------------------------------- 3D: the neighbourhood's land, buildings, parts and decorations
const made = {}, people = [];
let wsLabel = null;
const hoodG = {};
const V = (x, y, z) => new T.THREE.Vector3(x, y, z);
function hoodGroup(H, animate) {
  if (hoodG[H.lesson]) return hoodG[H.lesson];
  const g = new T.THREE.Group(); g.position.set(H.at[0], 0, H.at[1]); I.group.add(g); hoodG[H.lesson] = g;
  // a little cobbled street through the middle
  const road = new T.THREE.Mesh(new T.THREE.CircleGeometry(2.4, 24), T.toon(0xE9DCC0)); road.rotation.x = -Math.PI / 2; road.position.y = 0.03; g.add(road);
  return g;
}
const facing = (x, z) => Math.atan2(-x, -z);   // things face the middle of their neighbourhood
function bGroup(H, B) { const key = 'b:' + B.id; if (made[key]) return made[key]; T.walkObs.push({ key: 'word', x: H.at[0] + B.at[0], z: H.at[1] + B.at[1], r: 3.0 }); const g = new T.THREE.Group(); g.position.set(B.at[0], 0, B.at[1]); g.rotation.y = facing(B.at[0], B.at[1]); hoodGroup(H).add(g); made[key] = g; return g; }
const awning = (b, x, w, col) => { for (let k = 0; k < 4; k++) b.box(w / 4, 0.08, 0.9, k % 2 ? 0xFFFDF4 : col, x - w / 2 + w / 8 + k * w / 4, 1.75, 0.55, { rx: 0.28, line: 0.01 }); };
// each part: draws itself into the building's group
const PARTS = {
  // The Market: a wooden platform with four stalls under striped awnings, and a big roof once the box stall is in
  grapes: b => { frame(b); stall(b, -1.9, 0x7A5BA6); for (let k = 0; k < 7; k++) b.ball(0.13, 0x7A5BA6, -2.2 + (k % 4) * 0.18, 1.0 + Math.floor(k / 4) * 0.16, 0.3, { line: 0.01 }); },
  eggs: b => { frame(b); stall(b, -0.65, 0xFFC94A); b.cyl(0.35, 0.28, 0.25, 0xC98B4F, -0.65, 0.98, 0.3, { seg: 10, line: 0.01 }); for (let k = 0; k < 5; k++) { const e = b.ball(0.1, 0xFFFDF4, -0.85 + k * 0.1, 1.15, 0.3, { line: 0.01 }); e.scale.y = 1.3; } },
  dishes: b => { frame(b); stall(b, 0.6, 0x4FB3D9); for (let k = 0; k < 4; k++) b.cyl(0.22, 0.22, 0.04, 0xFFFDF4, 0.45 + (k % 2) * 0.35, 0.92 + Math.floor(k / 2) * 0.06, 0.3, { seg: 12, line: 0.01 }); },
  boxes: b => { frame(b); stall(b, 1.85, 0xC98B4F); [[1.7, 0.95, 0.25], [2.0, 0.95, 0.3], [1.85, 1.2, 0.28]].forEach(([x, y, z]) => b.box(0.28, 0.24, 0.28, 0xC98B4F, x, y, z, { line: 0.01 }));
    b.box(5.2, 0.16, 2.4, 0xC2513F, 0, 2.45, -0.1, { line: 0.03 }); b.cone(2.9, 0.9, 0xC2513F, 0, 3.0, -0.1, { seg: 4, ry: Math.PI / 4 }).scale.z = 0.5; sign(b, 'MARKET', 0, 2.3, 1.12, 1.8); },
  // Pond Park: a pond with ducks and a duck house, a bike path with a rack, and a wishing well
  ducks: b => { const w = new T.THREE.Mesh(new T.THREE.CircleGeometry(1.6, 24), T.toon(0x4FB3D9)); w.rotation.x = -Math.PI / 2; w.position.set(-1.2, 0.05, 0); b.g.add(w);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; b.box(0.36, 0.2, 0.28, 0xB3AC9C, -1.2 + Math.cos(a) * 1.7, 0.1, Math.sin(a) * 1.7, { ry: -a, line: 0.01 }); }
    [[-1.5, 0.3], [-0.8, -0.4], [-1.0, 0.6]].forEach(([x, z]) => { b.ball(0.16, 0xFFFDF4, x, 0.18, z, { line: 0.01 }); b.ball(0.09, 0xFFFDF4, x, 0.34, z + 0.12, { line: 0.01 }); b.cone(0.05, 0.1, 0xF08A2E, x, 0.33, z + 0.24, { rx: Math.PI / 2, line: 0 }); });
    b.box(0.6, 0.4, 0.5, 0xF7DDA8, -2.8, 0.2, -1.1, { line: 0.02 }); b.cone(0.5, 0.35, 0x4FB3D9, -2.8, 0.58, -1.1, { seg: 4, ry: Math.PI / 4 }); },
  bikes: b => { const path = new T.THREE.Mesh(new T.THREE.PlaneGeometry(4.6, 0.9), T.toon(0xD9C49A)); path.rotation.x = -Math.PI / 2; path.position.set(0.4, 0.04, 1.7); b.g.add(path);
    b.box(1.4, 0.06, 0.06, 0x8D8D99, 1.4, 0.5, 0.9, { line: 0 }); [0.9, 1.9].forEach(x => { [-0.22, 0.22].forEach(dx => { const wh = new T.THREE.Mesh(new T.THREE.TorusGeometry(0.2, 0.035, 6, 14), T.toon(0x2E2A4F)); wh.position.set(x + dx, 0.22, 0.9); b.g.add(wh); });
      b.box(0.46, 0.05, 0.05, x === 0.9 ? 0xEF5B4C : 0x5DBA6B, x, 0.35, 0.9, { line: 0 }); b.box(0.05, 0.22, 0.05, 0x2E2A4F, x + 0.15, 0.45, 0.9, { line: 0 }); }); },
  wishes: b => { b.cyl(0.55, 0.6, 0.6, 0xB3AC9C, 2.2, 0.3, -0.6, { seg: 12 }); b.cyl(0.42, 0.42, 0.05, 0x2E4F8A, 2.2, 0.6, -0.6, { seg: 12, line: 0 });
    b.box(0.08, 1.1, 0.08, 0x8A5A3B, 1.75, 1.0, -0.6); b.box(0.08, 1.1, 0.08, 0x8A5A3B, 2.65, 1.0, -0.6); b.cone(0.8, 0.5, 0xC2513F, 2.2, 1.75, -0.6, { seg: 4, ry: Math.PI / 4 }); b.cyl(0.12, 0.1, 0.16, 0xC98B4F, 2.2, 1.05, -0.6, { seg: 8, line: 0.01 }); },
  // Daisy's Dress Shop: the shop with dresses in the window → its big name sign → a bell tower on top
  dresses: b => { b.box(3.0, 2.2, 2.2, 0xFBE3E6, 0, 1.1, -0.2); b.box(3.2, 0.18, 2.4, 0xF49AA4, 0, 2.28, -0.2, { line: 0.02 }); b.box(0.6, 1.1, 0.06, 0x8A5A3B, 0.9, 0.55, 0.92, { line: 0.01 });
    b.box(1.5, 1.0, 0.06, 0xBFE6F5, -0.55, 1.0, 0.92, { line: 0.02 }); [-0.95, -0.15].forEach((x, k) => { b.cone(0.22, 0.6, k ? 0xF49AA4 : 0x7A5BA6, x, 0.85, 0.98, { seg: 8, line: 0.01 }); b.ball(0.08, 0xF7DDA8, x, 1.2, 0.98, { line: 0.01 }); });
    awning(b, -0.55, 1.6, 0xF49AA4); },
  names: b => { b.cone(2.3, 1.1, 0xF49AA4, 0, 2.9, -0.2, { seg: 4, ry: Math.PI / 4 }).scale.z = 0.75; sign(b, 'DAISY’S DRESSES', 0, 1.95, 0.95, 2.6); },
  bells: b => { b.box(0.7, 0.7, 0.7, 0xFFF4D6, 0, 3.6, -0.2); b.cone(0.6, 0.6, 0xF49AA4, 0, 4.25, -0.2, { seg: 4, ry: Math.PI / 4 }); b.cone(0.22, 0.32, 0xFFC94A, 0, 3.55, 0.16, { seg: 10, line: 0.01 }); b.ball(0.06, 0xFFC94A, 0.9, 1.32, 1.0, { line: 0.01 }); },
};
// ---- Lesson 12 · Sunny Shore
const P = Math.PI;
const wheelsAt = (b, xs, z1, z2, y = 0.2, r = 0.2) => xs.forEach(x => [z1, z2].forEach(z => b.cyl(r, r, 0.1, 0x2E2A4F, x, y, z, { rx: P / 2, seg: 12, line: 0.01 })));
Object.assign(PARTS, {
  clay: b => { b.box(3.0, 2.0, 2.2, 0xE3A27A, 0, 1.0, -0.2); b.box(0.6, 1.1, 0.06, 0x8A5A3B, 0.8, 0.55, 0.92, { line: 0.01 });
    [[-1.9, 0.9, 0.42], [-2.3, 0.5, 0.3]].forEach(([x, z, hh]) => b.cyl(0.24, 0.17, hh, 0xC2703F, x, hh / 2, z, { seg: 10, line: 0.01 })); },
  paint: b => { b.box(1.0, 0.8, 0.06, 0xBFE6F5, -0.6, 1.25, 0.93, { line: 0.02 });
    [[0xEF5B4C, -1.2, 0.5], [0xFFC94A, 0.2, 1.6], [0x4FB3D9, 1.2, 1.3], [0x5DBA6B, -0.2, 0.45], [0x7A5BA6, 1.25, 0.45]].forEach(([c, x, y]) => b.box(0.34, 0.28, 0.04, c, x, y, 0.94, { rz: x * 0.3, line: 0 })); },
  gray: b => { b.cone(2.4, 1.2, 0x8D8D99, 0, 2.6, -0.2, { seg: 4, ry: P / 4 }).scale.z = 0.75; sign(b, 'KAY’S STUDIO', 0, 2.25, 0.98, 1.9); },
  tray: b => { [-0.25, 0.25].forEach(dx => b.box(0.06, 1.5, 0.06, 0x8A5A3B, 2.1 + dx, 0.75, 0.75, { rz: -dx * 0.5, line: 0 })); b.box(0.86, 0.66, 0.05, 0xFFFDF4, 2.1, 1.25, 0.8, { line: 0.02 });
    b.ball(0.13, 0xFFC94A, 2.25, 1.38, 0.84, { line: 0 }); b.box(0.6, 0.05, 0.12, 0x5DBA6B, 2.0, 1.05, 0.84, { line: 0 });
    b.box(0.7, 0.05, 0.4, 0xC98B4F, 2.1, 0.62, 1.15, { line: 0.01 }); [0xEF5B4C, 0x4FB3D9, 0xFFC94A].forEach((c, k) => b.ball(0.07, c, 1.9 + k * 0.2, 0.67, 1.15, { line: 0 })); },
  train: b => { [0.95, 1.45].forEach(z => b.box(6.4, 0.06, 0.08, 0x8D8D99, 0, 0.1, z, { line: 0 })); for (let k = 0; k < 9; k++) b.box(0.18, 0.06, 0.9, 0x8A5A3B, -3 + k * 0.75, 0.04, 1.2, { line: 0 });
    b.box(1.4, 0.7, 0.8, 0xEF5B4C, -1.2, 0.6, 1.2, { line: 0.02 }); b.cyl(0.34, 0.34, 0.9, 0x2E2A4F, -0.35, 0.65, 1.2, { rz: P / 2, seg: 12 });
    b.cyl(0.11, 0.15, 0.4, 0x2E2A4F, -0.1, 1.15, 1.2, { seg: 8 }); b.box(0.7, 0.62, 0.84, 0xEF5B4C, -1.6, 1.25, 1.2, { line: 0.02 }); b.box(0.86, 0.08, 1.0, 0x2E2A4F, -1.6, 1.6, 1.2);
    b.box(1.2, 0.55, 0.8, 0x4FB3D9, 0.9, 0.55, 1.2, { line: 0.02 }); wheelsAt(b, [-1.6, -0.9, -0.2, 0.5, 1.3], 0.78, 1.62); },
  wait: b => { b.box(5.0, 0.35, 1.4, 0xD9C49A, 0, 0.17, -0.6, { line: 0.02 }); b.box(1.3, 0.08, 0.4, 0xC98B4F, 1.2, 0.62, -0.9, { line: 0.01 }); b.box(1.3, 0.4, 0.06, 0xC98B4F, 1.2, 0.85, -1.1, { line: 0.01 });
    [0.65, 1.75].forEach(x => b.box(0.08, 0.3, 0.36, 0x6B4A33, x, 0.47, -0.9)); b.box(0.08, 1.6, 0.08, 0x2E2A4F, -1.8, 1.15, -0.6, { line: 0 });
    b.cyl(0.3, 0.3, 0.08, 0xFFFDF4, -1.8, 2.0, -0.55, { rx: P / 2, seg: 16, line: 0.02 }); b.box(0.03, 0.2, 0.03, 0x2E2A4F, -1.8, 2.06, -0.5, { line: 0 }); },
  away: b => { [[-2.3, -1.25], [2.3, -1.25], [-2.3, -0.3], [2.3, -0.3]].forEach(([x, z]) => b.box(0.12, 1.9, 0.12, 0xFFFDF4, x, 1.3, z)); b.box(5.2, 0.16, 1.3, 0x4F6BD9, 0, 2.3, -0.8, { line: 0.02 });
    sign(b, 'AWAY WE GO!', 0, 1.95, -0.12, 2.2); },
  pail: b => { b.box(2.4, 1.8, 2.0, 0xF7DDA8, 0, 0.9, -0.2); b.box(0.6, 1.1, 0.06, 0x4FB3D9, 0.6, 0.55, 0.82, { line: 0.01 });
    b.cyl(0.22, 0.17, 0.32, 0xEF5B4C, 1.6, 0.16, 0.9, { seg: 12, line: 0.01 }); b.box(0.06, 0.5, 0.06, 0x8A5A3B, 1.95, 0.3, 0.9, { rz: 0.3, line: 0 }); b.box(0.2, 0.06, 0.26, 0x8D8D99, 2.05, 0.06, 0.9, { line: 0 }); },
  hay: b => { b.cone(2.0, 1.2, 0xE8C25A, 0, 2.4, -0.2, { seg: 8 }); [[-1.7, 0.22], [-1.7, 0.67]].forEach(([x, y]) => b.box(0.7, 0.44, 0.5, 0xE8C25A, x, y, 0.8, { line: 0.02 })); },
  stain: b => { b.cyl(0.52, 0.52, 0.06, 0x2E2A4F, -0.5, 1.15, 0.82, { rx: P / 2, seg: 16 }); [[0xEF5B4C, -0.2, 0.2], [0xFFC94A, 0.2, 0.2], [0x4FB3D9, -0.2, -0.2], [0x5DBA6B, 0.2, -0.2]].forEach(([c, dx, dy]) => b.box(0.34, 0.34, 0.04, c, -0.5 + dx, 1.15 + dy, 0.86, { line: 0 })); },
  // ---- Lesson 13 · The Ballpark
  team: b => { b.box(6.4, 0.14, 4.8, 0x8BD46E, 0, 0.07, 0, { line: 0.02 }); b.box(2.6, 0.06, 2.6, 0xD9A06C, 0, 0.17, 0.3, { ry: P / 4, line: 0.01 });
    [[0, 2.14], [1.84, 0.3], [0, -1.54], [-1.84, 0.3]].forEach(([x, z]) => b.box(0.32, 0.08, 0.32, 0xFFFDF4, x, 0.22, z, { ry: P / 4, line: 0.01 })); b.cyl(0.35, 0.4, 0.12, 0xC98B4F, 0, 0.24, 0.3, { seg: 10, line: 0.01 });
    [-2, 0, 2].forEach((x, k) => { b.box(0.06, 1.5, 0.06, 0x8D8D99, x, 0.75, -2.3, { line: 0 }); b.cone(0.2, 0.5, [0xEF5B4C, 0x4FB3D9, 0xFFC94A][k], x + 0.25, 1.3, -2.3, { rz: -P / 2, seg: 3, line: 0.01 }); }); },
  teach: b => { b.box(1.9, 0.4, 0.5, 0xC98B4F, -2.4, 0.2, 1.9, { line: 0.01 }); b.box(2.1, 0.1, 0.9, 0x4F6BD9, -2.4, 1.3, 1.9, { line: 0.01 }); [-3.3, -1.5].forEach(x => b.box(0.08, 1.1, 0.08, 0x8D8D99, x, 0.75, 1.6, { line: 0 }));
    b.box(1.1, 0.75, 0.06, 0x2E4F3A, -0.9, 1.2, 2.1, { line: 0.02 }); [-1.3, -0.5].forEach(x => b.box(0.06, 0.9, 0.06, 0x8A5A3B, x, 0.45, 2.1, { line: 0 })); b.box(0.5, 0.04, 0.02, 0xFFFDF4, -0.95, 1.3, 2.14, { line: 0 }); },
  speak: b => { b.box(0.14, 3.4, 0.14, 0x8D8D99, 2.7, 1.7, -1.9); [-0.35, 0.35].forEach(dx => b.cone(0.26, 0.5, 0xFFFDF4, 2.7 + dx, 3.2, -1.7, { rx: P / 2, seg: 10, line: 0.01 })); },
  wheel: b => { b.box(0.6, 0.5, 0.5, 0x4F6BD9, 0.5, 0.55, -0.4, { line: 0.02 }); [0.12, 0.88].forEach(x => b.cyl(0.32, 0.32, 0.1, 0x2E2A4F, x, 0.55, -0.4, { rz: P / 2, seg: 14, line: 0.01 }));
    b.cyl(0.25, 0.2, 0.3, 0xC98B4F, 1.3, 0.15, -0.7, { seg: 10, line: 0.01 }); [[1.25, -0.7], [1.38, -0.62]].forEach(([x, z]) => b.ball(0.08, 0xFFFDF4, x, 0.32, z, { line: 0 })); },
  sheep: b => { [[-2.6, 0, 0.06, 3.0], [0.6, 0, 0.06, 3.0], [-1, -1.5, 3.2, 0.06], [-1, 1.5, 3.2, 0.06]].forEach(([x, z, w, d]) => b.box(w, 0.5, d, 0xFFFDF4, x, 0.35, z, { line: 0.01 }));
    [[-1.8, -0.5], [-0.6, 0.6], [-0.3, -0.7]].forEach(([x, z], k) => { b.ball(0.38, 0xFFFDF4, x, 0.55, z, { line: 0.02 }); b.ball(0.17, 0x2E2A4F, x + 0.35, 0.65, z + (k - 1) * 0.1, { line: 0.01 });
      [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]].forEach(([dx, dz]) => b.box(0.08, 0.3, 0.08, 0x2E2A4F, x + dx, 0.15, z + dz, { line: 0 })); }); },
  weave: b => { b.box(1.6, 1.4, 1.4, 0xF7DDA8, 2.0, 0.7, -1.0); b.cone(1.3, 0.8, 0xC2513F, 2.0, 1.8, -1.0, { seg: 4, ry: P / 4 });
    [1.4, 2.6].forEach(x => b.box(0.08, 1.1, 0.08, 0x8A5A3B, x, 0.55, 0.3, { line: 0 })); b.box(1.3, 0.08, 0.08, 0x8A5A3B, 2.0, 1.1, 0.3, { line: 0 });
    [0xEF5B4C, 0xFFC94A, 0x4FB3D9, 0x7A5BA6, 0xF49AA4].forEach((c, k) => b.box(0.06, 0.8, 0.04, c, 1.6 + k * 0.2, 0.65, 0.3, { line: 0 })); },
  beach: b => { b.box(2.6, 0.06, 1.5, 0xF2DEA8, -1.6, 0.03, 2.3, { line: 0.01 }); b.box(1.2, 0.3, 0.5, 0xC98B4F, -1.6, 0.2, 2.4, { line: 0.02 });
    b.box(0.06, 1.2, 0.06, 0x8A5A3B, -1.6, 0.9, 2.4, { line: 0 }); b.cone(0.4, 0.8, 0xFFFDF4, -1.4, 0.95, 2.4, { rz: -P / 2, seg: 3, line: 0.01 }); },
  teeth: b => { b.box(2.8, 2.0, 2.2, 0xFFFDF4, 0, 1.0, -0.2); b.box(0.6, 1.1, 0.06, 0x4FB3D9, 0.7, 0.55, 0.92, { line: 0.01 }); b.box(0.9, 0.7, 0.06, 0xBFE6F5, -0.6, 1.2, 0.92, { line: 0.02 });
    b.box(3.0, 0.16, 2.4, 0x4FB3D9, 0, 2.08, -0.2, { line: 0.02 }); b.box(0.8, 0.6, 0.3, 0xFFFFFF, 0, 2.65, 0.2, { line: 0.03 }); [-0.22, 0.22].forEach(x => b.box(0.24, 0.45, 0.3, 0xFFFFFF, x, 2.2, 0.2, { line: 0.02 })); },
  sneeze: b => { b.box(1.1, 1.3, 1.1, 0xBFE6F5, -2.0, 0.65, -0.4, { line: 0.02 }); b.box(0.7, 0.4, 0.5, 0x7FC8F8, -2.0, 1.5, -0.4, { line: 0.02 });
    b.box(0.26, 0.36, 0.04, 0xFFFFFF, -2.0, 1.85, -0.4, { rz: 0.2, line: 0.01 }); },
  please: b => { b.box(2.0, 0.16, 0.9, 0xC98B4F, 0.4, 0.08, 1.45, { line: 0.02 }); [-0.5, 1.3].forEach(x => b.box(0.1, 1.4, 0.1, 0xFFFDF4, x, 0.85, 1.8));
    b.box(2.2, 0.1, 1.0, 0x4FB3D9, 0.4, 1.58, 1.45, { line: 0.01 }); sign(b, 'PLEASE COME IN', 0.4, 1.35, 1.95, 1.8); },
});
// signs of what's coming: a building site (rope barrier, cones, lumber and bricks, a name board) until the building is finished,
// and a covered crate where a decoration will go
function site(H, B) { const key = 's:' + B.id; if (made[key] || bDone(B)) return; const g = new T.THREE.Group(); bGroup(H, B).add(g); made[key] = g; const b = T.builder(g);
  const [W, D2] = B.site || (B.id === 'park' ? [3.4, 2.6] : [2.8, 1.6]);
  T.isleTap(g, [1.6, 2.0, 1.6], [0, 1.0, 0], () => window.dispatchEvent(new CustomEvent('workshop', { detail: H.lesson })));   // only the middle of the site, so walking around stays easy
  [[-W, -D2], [W, -D2], [W, D2], [-W, D2]].forEach(([x, z]) => b.box(0.1, 0.7, 0.1, 0x8A5A3B, x, 0.35, z, { line: 0.01 }));
  [[-W, -D2, W, -D2], [W, -D2, W, D2], [W, D2, -W, D2], [-W, D2, -W, -D2]].forEach(([x1, z1, x2, z2]) => { const len = Math.hypot(x2 - x1, z2 - z1); b.box(len, 0.04, 0.04, 0xF2C14E, (x1 + x2) / 2, 0.6, (z1 + z2) / 2, { ry: -Math.atan2(z2 - z1, x2 - x1), line: 0 }); });
  [[W + 0.5, D2 + 0.3], [-W - 0.4, D2 + 0.4]].forEach(([x, z]) => { b.cone(0.2, 0.55, 0xF08A2E, x, 0.28, z, { seg: 10, line: 0.01 }); b.cyl(0.14, 0.16, 0.08, 0xFFFDF4, x, 0.3, z, { seg: 10, line: 0 }); });
  for (let k = 0; k < 4; k++) b.box(1.6, 0.12, 0.26, k % 2 ? 0xC98B4F : 0xB8763F, -W + 1.2, 0.08 + k * 0.13, -D2 + 0.6 + (k % 2) * 0.05, { ry: (k % 2) * 0.12, line: 0.01 });
  for (let k = 0; k < 6; k++) b.box(0.3, 0.16, 0.16, 0xC2513F, W - 1.1 + (k % 3) * 0.32, 0.08 + Math.floor(k / 3) * 0.17, -D2 + 0.5, { line: 0.01 });
  b.box(0.08, 1.2, 0.08, 0x8A5A3B, 0, 0.6, D2 + 0.25, { line: 0.01 }); const sg = T.isleSign(B.name, 1.9, 0.5); sg.position.set(0, 1.3, D2 + 0.3); g.add(sg);
}
// a neighbourhood whose lesson hasn't opened yet: a roped-off plot with a sign
function plot(H) { const key = 'plot:' + H.lesson; if (made[key]) return; const g = new T.THREE.Group(); g.position.set(H.at[0], 0, H.at[1]); I.group.add(g); made[key] = g; const b = T.builder(g);
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; b.box(0.16, 0.8, 0.16, 0x8A5A3B, Math.cos(a) * 5.6, 0.4, Math.sin(a) * 5.6, { line: 0.01 }); }
  const rope = new T.THREE.Mesh(new T.THREE.TorusGeometry(5.6, 0.05, 6, 56), T.toon(0xE9B44C)); rope.rotation.x = Math.PI / 2; rope.position.y = 0.66; g.add(rope);
  b.box(0.14, 2.6, 0.14, 0x8A5A3B, 0, 1.3, 0, { line: 0.01 });
  const nm = T.isleSign(H.name, 4.4, 0.9); nm.position.set(0, 2.55, 0.09); g.add(nm); const cs = T.isleSign('COMING SOON', 3.0, 0.6); cs.position.set(0, 1.65, 0.09); g.add(cs); }
function clearPlot(H) { const g = made['plot:' + H.lesson]; if (g) { g.parent.remove(g); made['plot:' + H.lesson] = null; } }
function clearSite(B) { const g = made['s:' + B.id]; if (g) { g.parent.remove(g); made['s:' + B.id] = null; } }
function crate(H, D) { const key = 'c:' + D.w; if (made[key] || st().decor[D.w]) return; const g = new T.THREE.Group(); g.position.set(D.at[0], 0, D.at[1]); hoodGroup(H).add(g); made[key] = g; const b = T.builder(g);
  b.box(0.6, 0.5, 0.6, 0xC98B4F, 0, 0.25, 0, { line: 0.02 }); b.box(0.66, 0.08, 0.66, 0x5DBA6B, 0, 0.52, 0, { line: 0.01 }); b.box(0.06, 0.52, 0.62, 0x8A5A3B, 0, 0.26, 0, { line: 0 }); }
function frame(b) { if (b.g.userData.framed) return; b.g.userData.framed = true; b.box(5.0, 0.2, 2.2, 0xC98B4F, 0, 0.1, 0, { line: 0.02 }); [[-2.4, 0.95], [2.4, 0.95], [-2.4, -0.95], [2.4, -0.95]].forEach(([x, z]) => b.box(0.14, 2.2, 0.14, 0x8A5A3B, x, 1.2, z)); }
function stall(b, x, col) { b.box(1.1, 0.7, 0.8, 0xF7DDA8, x, 0.55, 0.2, { line: 0.02 }); awning(b, x, 1.2, col); }
function sign(b, txt, x, y, z, w) { const s = T.isleSign(txt, w, w * 0.22); s.position.set(x, y, z); b.g.add(s); return s; }
const DECOR = {
  pool: b => { b.box(2.6, 0.22, 1.7, 0xFFFDF4, 0, 0.11, 0, { line: 0.02 }); const w = new T.THREE.Mesh(new T.THREE.PlaneGeometry(2.2, 1.3), T.toon(0x56C2E2)); w.rotation.x = -Math.PI / 2; w.position.y = 0.23; b.g.add(w); b.box(0.06, 0.5, 0.06, 0x8D8D99, 1.15, 0.45, 0.6, { line: 0 }); b.box(0.6, 0.05, 0.5, 0xEF5B4C, -0.6, 0.27, 0.95, { line: 0.01 }); },
  cool: b => { b.box(1.0, 0.6, 0.6, 0xFFC94A, 0, 0.5, 0, { line: 0.02 }); [-0.35, 0.35].forEach(x => { const wh = new T.THREE.Mesh(new T.THREE.TorusGeometry(0.16, 0.04, 6, 12), T.toon(0x2E2A4F)); wh.position.set(x, 0.18, 0.32); b.g.add(wh); });
    b.box(0.05, 0.9, 0.05, 0x8A5A3B, 0, 1.2, 0, { line: 0 }); b.cone(0.7, 0.3, 0xEF5B4C, 0, 1.7, 0, { seg: 8 }); b.cyl(0.08, 0.07, 0.2, 0xFFF59A, -0.2, 0.9, 0.1, { seg: 8, line: 0.01 }); },
  invite: b => { b.box(0.1, 2.4, 0.1, 0x8A5A3B, -2.2, 1.2, 0); b.box(0.1, 2.4, 0.1, 0x8A5A3B, 2.2, 1.2, 0); sign(b, 'WELCOME!', 0, 1.6, 0.06, 2.4);
    for (let k = 0; k < 9; k++) b.cone(0.13, 0.26, [0xEF5B4C, 0xFFC94A, 0x4FB3D9][k % 3], -2 + k * 0.5, 2.2 - Math.sin(k / 8 * Math.PI) * 0.25, 0, { rx: Math.PI, seg: 3, line: 0.01 }); },
  uncle: b => { b.box(1.4, 0.08, 0.45, 0xC98B4F, 0, 0.45, 0, { line: 0.02 }); b.box(1.4, 0.4, 0.06, 0xC98B4F, 0, 0.7, -0.2, { line: 0.02 }); [-0.6, 0.6].forEach(x => b.box(0.08, 0.42, 0.4, 0x6B4A33, x, 0.21, 0)); T.tree(b, 1.4, -0.8, 0.2); },
  another: b => { for (let k = 0; k < 9; k++) { const x = (k % 3 - 1) * 0.55, z = (Math.floor(k / 3) - 1) * 0.55; b.cyl(0.03, 0.03, 0.35, 0x5DBA6B, x, 0.18, z, { seg: 5, line: 0 }); b.ball(0.13, [0xEF5B4C, 0xFFC94A, 0xF49AA4, 0x7A5BA6][k % 4], x, 0.4, z, { line: 0.01 }); } b.box(1.9, 0.12, 1.9, 0x8C6A48, 0, 0.06, 0, { line: 0.01 }); },
};
Object.assign(DECOR, {
  beach: b => { b.box(2.6, 0.08, 1.8, 0xF2DEA8, 0, 0.04, 0, { line: 0.01 }); b.box(0.06, 1.4, 0.06, 0xFFFDF4, 0.4, 0.7, 0, { line: 0 }); b.cone(0.9, 0.4, 0xEF5B4C, 0.4, 1.45, 0, { seg: 8 });
    [[-0.8, 0.4, 0xF49AA4], [-0.4, -0.5, 0xFFFDF4], [0.9, 0.6, 0xFFC94A]].forEach(([x, z, c]) => b.ball(0.1, c, x, 0.1, z, { line: 0.01 })); },
  day: b => { for (let k = 0; k < 5; k++) { const x = (k - 2) * 0.45, hh = 0.9 + (k % 2) * 0.3; b.cyl(0.03, 0.03, hh, 0x5DBA6B, x, hh / 2, 0, { seg: 5, line: 0 }); b.cyl(0.25, 0.25, 0.06, 0xFFC94A, x, hh, 0.05, { rx: P / 2, seg: 10, line: 0.01 }); b.ball(0.1, 0x8A5A3B, x, hh, 0.09, { line: 0 }); } },
  family: b => { b.box(1.8, 0.04, 1.3, 0xEF5B4C, 0, 0.02, 0, { line: 0.01 }); for (let k = 0; k < 4; k++) b.box(0.4, 0.05, 0.3, 0xFFFDF4, -0.6 + (k % 2) * 0.9, 0.03, -0.3 + Math.floor(k / 2) * 0.6, { line: 0 });
    b.box(0.5, 0.35, 0.35, 0xC98B4F, 0.5, 0.2, 0.1, { line: 0.02 }); b.ball(0.1, 0xEF5B4C, -0.3, 0.1, 0.2, { line: 0 }); },
  laugh: b => { b.box(0.3, 0.4, 0.3, 0x8D8D99, 0, 0.2, 0, { line: 0.01 }); b.box(2.6, 0.08, 0.3, 0xFFC94A, 0, 0.45, 0, { rz: 0.22, line: 0.02 }); [-1.15, 1.15].forEach(x => b.box(0.1, 0.35, 0.1, 0xEF5B4C, x, 0.65 + x * 0.22, 0, { line: 0 })); },
  special: b => { b.cyl(0.9, 1.0, 0.4, 0xB3AC9C, 0, 0.2, 0, { seg: 14 }); b.cyl(0.75, 0.75, 0.05, 0x56C2E2, 0, 0.41, 0, { seg: 14, line: 0 }); b.cyl(0.12, 0.14, 0.9, 0xB3AC9C, 0, 0.8, 0, { seg: 8 });
    b.ball(0.26, 0xFFC94A, 0, 1.4, 0, { line: 0.02 }); },
  baseball: b => { b.cyl(0.3, 0.4, 0.5, 0x8D8D99, 0, 0.25, 0, { seg: 8 }); b.ball(0.6, 0xFFFDF4, 0, 1.05, 0, { line: 0.03 }); [-0.25, 0.25].forEach(x => b.box(0.05, 0.6, 0.05, 0xEF5B4C, x, 1.05, 0.55, { rz: x * 1.2, line: 0 })); },
  crash: b => { [[0, 0, 0.6], [0.7, 0.3, 0.4], [-0.6, 0.2, 0.45]].forEach(([x, z, r]) => { const m = b.ball(r, 0x8D8D99, x, r * 0.6, z, { line: 0.02 }); m.scale.y = 0.7; });
    [[0.3, 0.7], [-0.3, 0.7], [0.9, 0.8]].forEach(([x, z]) => b.ball(0.16, 0xFFFFFF, x, 0.18, z, { line: 0 })); },
  hike: b => { b.box(0.1, 1.6, 0.1, 0x8A5A3B, 0, 0.8, 0); b.box(0.9, 0.24, 0.06, 0xC98B4F, 0.35, 1.35, 0, { line: 0.01 }); b.box(0.9, 0.24, 0.06, 0x5DBA6B, -0.35, 1.0, 0, { line: 0.01 });
    [[0.5, 0.6], [0.9, 1.2], [1.4, 1.6]].forEach(([x, z]) => b.cyl(0.22, 0.24, 0.08, 0xB3AC9C, x, 0.04, z, { seg: 8, line: 0.01 })); },
  quick: b => { b.box(1.0, 0.6, 0.6, 0x4FB3D9, 0, 0.5, 0, { line: 0.02 }); wheelsAt(b, [-0.35, 0.35], 0.32, 0.32, 0.18, 0.16); b.box(0.05, 0.9, 0.05, 0x8A5A3B, 0, 1.2, 0, { line: 0 });
    b.cone(0.7, 0.3, 0xFFC94A, 0, 1.7, 0, { seg: 8 }); b.box(0.3, 0.12, 0.2, 0xE8C25A, -0.2, 0.86, 0.1, { line: 0.01 }); },
  tree: b => { b.cyl(0.16, 0.22, 1.8, 0x8A5A3B, 0, 0.9, 0, { seg: 8 }); [[0, 2.1, 0, 0.8], [0.5, 1.9, 0.2, 0.55], [-0.45, 1.95, -0.2, 0.6]].forEach(([x, y, z, r]) => b.ball(r, 0x56B36E, x, y, z, { line: 0.02 }));
    b.box(0.6, 0.06, 0.06, 0x8A5A3B, 0.35, 1.3, 0.3, { ry: -0.6, line: 0 }); b.cyl(0.2, 0.14, 0.12, 0x6B4A33, 0.55, 1.38, 0.5, { seg: 10, line: 0.01 }); b.ball(0.09, 0x4FB3D9, 0.55, 1.5, 0.5, { line: 0 }); },
});
function addPart(H, B, w, animate) {
  const g = bGroup(H, B), sub = new T.THREE.Group(); g.add(sub); const b = T.builder(sub); b.g = sub; b.g.userData = g.userData; PARTS[w](Object.assign(b, { g: sub }));
  // frame() marks the building (not the part) as framed
  if (animate) pop(sub, g);
}
function addDecor(H, D, animate) {
  const g = new T.THREE.Group(); g.position.set(D.at[0], 0, D.at[1]); g.rotation.y = facing(D.at[0], D.at[1]); hoodGroup(H).add(g); const b = T.builder(g); b.g = g; DECOR[D.w](b); made['d:' + D.w] = g; if (animate) pop(g, g);
}
function pop(m, anchor) { m.scale.setScalar(0.01); sfx('build'); const t0 = performance.now(); const step = () => { const q = Math.min(1, (performance.now() - t0) / 700); m.scale.setScalar(Math.max(0.01, q + Math.sin(q * Math.PI) * 0.18)); if (q < 1) requestAnimationFrame(step); }; step();
  const w = anchor.getWorldPosition(V(0, 0, 0)); T.dust(w.x, w.y + 0.2, w.z, 18); T.sparkles(w.x, w.y + 1.5, w.z, 22); }

// ---------------------------------------------------------------- neighbours: they wander their neighbourhood and say hello when tapped
function moveIn(H, B, animate) {
  if (made['p:' + B.id]) return; const K = B.keeper, P = person(K.shirt, K.hat, K.name.length * 7, 0.95); const g = P.g; made['p:' + B.id] = P;
  const c = hoodGroup(H).localToWorld(V(B.at[0] * 0.5, 0, B.at[1] * 0.5)); g.position.copy(c); T.scene.add(g);
  const f = Object.assign(P, { K, H, to: null, wait: Math.random() * 2, phase: Math.random() * 6, speed: 0.6 + Math.random() * 0.3, bubble: null, bubbleT: 0 });
  f.label = T.makeLabel(K.name, 'speech-label', () => talkTo(f)); people.push(f);
  T.isleTap(g, [1.8, 2.8, 1.8], [0, 1.3, 0], () => talkTo(f));
  refreshMark(f); if (errandState(f) === 'asked') spawnThing(f);
  if (animate) pop(g, g);
  return f;
}
// ---------------------------------------------------------------- chatter and errands: residents talk about town life; some ask for help and give a gift
const ER = () => (st().err = st().err || {});
const THINGS = {
  tray: b => { b.box(0.7, 0.06, 0.4, 0xC98B4F, 0, 0.05, 0, { line: 0.01 }); [0xEF5B4C, 0x4FB3D9, 0xFFC94A].forEach((c, k) => b.ball(0.08, c, -0.2 + k * 0.2, 0.12, 0, { line: 0 })); },
  clock: b => { b.cyl(0.32, 0.32, 0.1, 0xFFFDF4, 0, 0.32, 0, { rx: Math.PI / 2, seg: 16, line: 0.02 }); b.box(0.03, 0.2, 0.03, 0x2E2A4F, 0, 0.38, 0.06, { line: 0 }); b.box(0.15, 0.03, 0.03, 0x2E2A4F, 0.06, 0.32, 0.06, { line: 0 }); },
  pail: b => { b.cyl(0.24, 0.18, 0.34, 0xEF5B4C, 0, 0.17, 0, { seg: 12, line: 0.01 }); },
  baseball: b => { b.ball(0.22, 0xFFFDF4, 0, 0.22, 0, { line: 0.02 }); b.box(0.03, 0.3, 0.03, 0xEF5B4C, -0.08, 0.22, 0.2, { rz: 0.3, line: 0 }); },
  sheep: b => { b.ball(0.32, 0xFFFDF4, 0, 0.45, 0, { line: 0.02 }); b.ball(0.15, 0x2E2A4F, 0.3, 0.55, 0, { line: 0.01 }); [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]].forEach(([x, z]) => b.box(0.07, 0.25, 0.07, 0x2E2A4F, x, 0.12, z, { line: 0 })); },
  tissue: b => { b.box(0.5, 0.3, 0.35, 0x7FC8F8, 0, 0.15, 0, { line: 0.02 }); b.box(0.2, 0.25, 0.03, 0xFFFFFF, 0, 0.4, 0, { rz: 0.2, line: 0.01 }); },
};
function errandState(f) { const E = f.K.errand; return E ? ER()[f.K.name] : null; }
// the lost thing lies among two look-alikes: she has to know the word to pick the right one (wrong picks say what they are)
const THING_WORD = { tray: 'tray', clock: 'clock', pail: 'pail', baseball: 'baseball', sheep: 'sheep', tissue: 'tissue box' };
const THING_MEANS = { tray: 'a flat board for carrying or holding things', clock: 'a thing that tells the time', pail: 'a bucket with a handle', baseball: 'a small hard ball you hit with a bat', sheep: 'a farm animal with soft wool', tissue: 'a box of soft paper for your nose' };
const SLOTS3 = [[0, 0], [1.5, 1.1], [-1.5, 1.1]];
function spawnThing(f) {
  const E = f.K.errand, key = 't:' + f.K.name; if (made[key]) return;
  const kinds = [E.thing, ...shuffle(Object.keys(THINGS).filter(k => k !== E.thing)).slice(0, 2)], slots = shuffle(SLOTS3.slice()), decoys = [];
  const putThing = (kind, [dx, dz]) => {
    const g = new T.THREE.Group(); g.position.set(E.at[0] + dx, 0, E.at[1] + dz); g.scale.setScalar(1.6); hoodGroup(f.H).add(g); const b = T.builder(g); THINGS[kind](b);
    const glow = new T.THREE.Mesh(new T.THREE.RingGeometry(0.55, 0.75, 20), new T.THREE.MeshBasicMaterial({ color: 0xFFE27A, transparent: true, opacity: 0.8, side: T.THREE.DoubleSide })); glow.rotation.x = -Math.PI / 2; glow.position.y = 0.04; g.add(glow); g.userData.glow = glow;
    return g;
  };
  const drop = rec => { if (rec.spark) rec.spark.remove(); const i = things.indexOf(rec); if (i >= 0) things.splice(i, 1); const w = rec.g.getWorldPosition(V(0, 0, 0)); T.sparkles(w.x, w.y + 0.6, w.z, 14); if (rec.g.parent) rec.g.parent.remove(rec.g); };
  const g = putThing(E.thing, slots[0]); made[key] = g;
  const collect = () => {
    if (ER()[f.K.name] !== 'asked') return; drop(rec); decoys.forEach(drop); decoys.length = 0; ER()[f.K.name] = 'found'; save(); sfx('great'); made[key] = null;
    pip(`Yes! That’s the ${THING_WORD[E.thing]}: ${THING_MEANS[E.thing]}. Take it back to ${f.K.name}.`, { mood: 'happy', hold: 4200 });
    refreshMark(f);
  };
  T.isleTap(g, [1.2, 1.2, 1.2], [0, 0.4, 0], collect);
  const rec = { g, spark: T.makeLabel('✨', 'quest-mark find-spark', collect) }; things.push(rec);
  kinds.slice(1).forEach((kind, k) => {
    const dg = putThing(kind, slots[k + 1]); let d;
    const wrong = () => { if (ER()[f.K.name] !== 'asked' || !decoys.includes(d)) return; sfx('tap'); drop(d); decoys.splice(decoys.indexOf(d), 1);
      pip(`That’s a ${THING_WORD[kind]}: ${THING_MEANS[kind]}. ${f.K.name} lost a ${THING_WORD[E.thing]}. Try another one!`, { hold: 4200 }); };
    T.isleTap(dg, [1.2, 1.2, 1.2], [0, 0.4, 0], wrong);
    d = { g: dg, spark: T.makeLabel('✨', 'quest-mark find-spark', wrong) }; decoys.push(d); things.push(d);
  });
}
const things = [];
function refreshMark(f) {
  const st8 = errandState(f), sym = !f.K.errand || st8 === 'done' ? '' : st8 === 'found' ? '🎁' : st8 === 'asked' ? '' : '❓';
  if (!sym) { if (f.mark) { f.mark.remove(); f.mark = null; } return; }
  if (!f.mark) f.mark = T.makeLabel(sym, 'quest-mark errand-mark', () => talkTo(f)); f.mark.textContent = sym;
}
async function talkTo(f) {
  if (f.trip) { hello(f, f.trip.back ? tripBack(f) : tripOut(f)); f.wait = 0; return; }   // on the way to town: no errands mid-bridge
  const E = f.K.errand, st8 = errandState(f);
  if (E && !st8) { ER()[f.K.name] = 'asked'; save(); hello(f, E.ask, 6); spawnThing(f); refreshMark(f); return; }
  if (E && st8 === 'found') { ER()[f.K.name] = 'done'; save(); hello(f, E.thanks, 6); sfx('fanfare'); giveCoins(5); HOME.giveGift(E.gift); refreshMark(f);
    await wait(2200); pip('🎁 A gift for your house! Find it in your Furniture bag at home.', { hold: 3600 }); return; }
  if (E && st8 === 'asked') { hello(f, `Did you find my ${E.name}? ${E.ask.split('!')[0]}!`); return; }
  const L = f.K.lines; if (L && L.length) { f.li = ((f.li ?? -1) + 1) % L.length; hello(f, L[f.li]); return; }
  hello(f);
}
function hello(f, text, secs = 4.5) { if (f.bubble) f.bubble.remove(); const t = text || f.K.line; f.bubble = T.makeLabel(t, 'speech-label', () => {}); f.bubbleT = secs; f.wait = secs; f.to = null; say(t); }
// ---------------------------------------------------------------- the long walk to town: now and then one resident walks over the bridge
// to the mainland (shopping, the library…) and back. It is slow — which is why the Mayor will want a railway.
const TRIP_TO = [['market', 'the Market', 'some bread and milk'], ['library', 'the Library', 'a new book'], ['workshop', 'the Workshop', 'a new paint brush'], ['signs', 'the Sign Shop', 'a sign for my door'], ['train', 'the Train Station', 'a look at the trains'], ['storm', 'the Lighthouse', 'a look at the sea']];
let tripClock = 45 + Math.random() * 40, tripping = null;
const tripOut = f => f.trip.rail ? (f.trip.stay > 0 || f.trip.there ? `Shopping at ${f.trip.name}! Then the train home. Choo choo!` : `Off to ${f.trip.name} by train! Choo choo!`)
  : f.trip.stay > 0 || f.trip.there ? `Shopping at ${f.trip.name}! Then the long, long walk home…` : `Off to ${f.trip.name} for ${f.trip.what}! It is a long walk from Word Island…`;
const tripBack = f => f.trip.rail ? ['The train is so fast! Thank you for the railway!', 'Jay is a great train driver!', 'Home already! I love the train.'][f.trip.n % 3]
  : ['Phew! That bridge is so long. My feet are tired!', 'Back home at last! Town is so far away.', 'I wish there was a train to Word Island…'][f.trip.n % 3];
let tripN = 0;
T.wiTrip = () => { tripClock = 0; return () => tripping && { name: tripping.K.name, to: tripping.trip && tripping.trip.name, back: tripping.trip && tripping.trip.back, left: tripping.trip && tripping.trip.pts.length, rail: tripping.trip && tripping.trip.rail, riding: tripping.trip && tripping.trip.riding && (tripping.trip.riding.on ? 'on' : 'wait'), vis: tripping.g.visible, rides: tripping.trip && tripping.trip.pts.filter(p => p.ride).length, x: tripping.g.position.x, y: tripping.g.position.y, z: tripping.g.position.z }; };   // test tools
// a way from A to B, riding the train between the Word Island platform and the town station when the line is open
const RIDE_WAIT = 90;   // if the train never comes (it always does), walk on after this long
function tripWay(ax, az, bx, bz, toTown) {
  const R = T.railStops && T.railStops(); if (!R || !R.platform) { const r = T.route(ax, az, bx, bz); return r && r.length ? { pts: r.map(([x, z]) => V(x, 0, z)), rail: false } : null; }
  const [s1, s2] = toTown ? [R.platform, R.station] : [R.station, R.platform];
  const a = T.route(ax, az, s1[0], s1[1]), b = T.route(s2[0], s2[1], bx, bz); if (!a || !b) return null;
  const ride = V(s1[0], 0, s1[1]); ride.ride = V(s2[0], 0, s2[1]); ride.from = toTown ? 'B' : 'A'; ride.to = toTown ? 'A' : 'B';   // A = town station, B = Word Island platform
  return { pts: [...a.map(([x, z]) => V(x, 0, z)), ride, ...b.map(([x, z]) => V(x, 0, z))], rail: true };
}
function startTrip() {
  if (!T.route || !T.walkY) return false;
  const cand = shuffle(people.filter(f => !f.trip && !f.bubble && errandState(f) !== 'asked' && errandState(f) !== 'found')); if (!cand.length) return false;
  const f = cand[0], g = f.g;
  const riverOk = T.places.bridge && T.places.bridge.disp >= 0.9;   // the Library and Sign Shop are across the river
  for (const [area, name, what] of shuffle(TRIP_TO.filter(([a]) => (riverOk || (a !== 'library' && a !== 'signs')) && !(T.shopLocked && T.shopLocked(a))))) {
    const pl = T.PLOTS.find(p => p.area === area); if (!pl) continue;
    const d = Math.hypot(pl.x, pl.z) || 1, tx = pl.x - pl.x / d * (pl.r + 0.8), tz = pl.z - pl.z / d * (pl.r + 0.8);   // in front of the door (town side)
    const w = tripWay(g.position.x, g.position.z, tx, tz, true); if (!w) continue;
    f.trip = { pts: w.pts, way: [V(g.position.x, 0, g.position.z), ...w.pts.map(p => p.ride ? Object.assign(p.ride.clone(), { ride: p.clone(), from: p.to, to: p.from }) : p.clone())], rail: w.rail, back: false, name, what, n: tripN++, stay: 0 }; f.to = null; f.wait = 0; tripping = f;
    if (f.mark) f.mark.style.display = 'none';
    return true;
  }
  return false;
}
function tripStep(f, dt) {   // returns true while the trip is running
  const tr = f.trip, g = f.g;
  if (tr.stay > 0) { tr.stay -= dt; f.L.rotation.x *= 0.8; f.R.rotation.x *= 0.8; f.AL.rotation.x *= 0.8; f.AR.rotation.x *= 0.8;
    if (tr.stay <= 0) { const home = hoodGroup(f.H).localToWorld(V((Math.random() - 0.5) * 2, 0, (Math.random() - 0.5) * 2)); const r = tripWay(g.position.x, g.position.z, home.x, home.z, false);
      tr.pts = r ? r.pts : tr.way.slice().reverse(); if (r) tr.rail = r.rail; tr.back = true;   // no way found: go back the way she came
      if (!f.bag) { const bag = new T.THREE.Group(); bag.userData.noBatch = true; T.builder(bag).box(0.32, 0.3, 0.2, 0xC98B4F, 0, 0, 0, { line: 0.02 }); bag.position.set(0.42, 0.55, 0.1); g.add(bag); f.bag = bag; }
      f.bag.visible = true; }
    return true; }
  const wp = tr.pts[0];
  if (!wp) { if (!tr.back) { tr.stay = 6 + Math.random() * 5; tr.there = true; return true; }   // in town: a little while at the shop
    f.trip = null; tripping = null; if (f.bag) f.bag.visible = false; f.wait = 2; g.position.y = I.pos.y; return false; }
  if (tr.riding) { const r = tr.riding; f.L.rotation.x *= 0.8; f.R.rotation.x *= 0.8; f.AL.rotation.x *= 0.8; f.AR.rotation.x *= 0.8;
    const off = () => { g.position.set(r.dest.x, T.walkY(r.dest.x, r.dest.z) ?? T.Y0, r.dest.z); g.rotation.set(0, 0, 0); tr.riding = null; };
    if (r.on) { if (trainStop() === r.to) { trainAlight(g); off(); } return true; }                    // riding: get off at the other end
    r.t += dt; if (trainStop() === r.from && trainBoard(g)) { r.on = true; sfx('pop'); } else if (r.t > RIDE_WAIT) off();   // waiting on the platform
    return true; }
  if (wp.ride && Math.hypot(wp.x - g.position.x, wp.z - g.position.z) < 0.4) { tr.pts.shift(); tr.riding = { from: wp.from, to: wp.to, dest: wp.ride, t: 0, on: false }; g.rotation.y = 0; return true; }   // at the stop: wait for the train
  if (f.wait > 0) { f.wait -= dt; return true; }   // stopped to chat
  const dx = wp.x - g.position.x, dz = wp.z - g.position.z, d = Math.hypot(dx, dz);
  if (d < 0.25) { tr.pts.shift(); return true; }
  const sp = Math.min(d, 1.7 * dt); g.position.x += dx / d * sp; g.position.z += dz / d * sp; g.rotation.y = Math.atan2(dx, dz);
  const y = T.walkY(g.position.x, g.position.z); if (y != null) g.position.y = y - 0.12;
  f.phase += dt * 14; const sw = Math.sin(f.phase) * 0.55; f.L.rotation.x = sw; f.R.rotation.x = -sw; f.AL.rotation.x = -sw * 0.8; f.AR.rotation.x = f.bag && f.bag.visible ? 0 : sw * 0.8;
  return true;
}
function tick(t, dt) {
  // trips are more often once the train runs
  if (!tripping && people.length && !document.hidden) { tripClock -= dt; if (tripClock <= 0) { tripClock = startTrip() ? (T.railStops && T.railStops() ? 45 + Math.random() * 45 : 120 + Math.random() * 90) : 30; } }
  for (const f of people) {
    const g = f.g, home = hoodGroup(f.H);
    if (f.trip && tripStep(f, dt)) { placeFolkLabels(f, dt); continue; }
    if (f.wait > 0) { f.wait -= dt; f.L.rotation.x *= 0.8; f.R.rotation.x *= 0.8; f.AL.rotation.x *= 0.8; f.AR.rotation.x *= 0.8; if (f.wait <= 0) { const a = Math.random() * Math.PI * 2, r = Math.random() * 2.2; f.to = home.localToWorld(V(Math.cos(a) * r, 0, Math.sin(a) * r)); } }
    else if (f.to) { const dx = f.to.x - g.position.x, dz = f.to.z - g.position.z, d = Math.hypot(dx, dz);
      if (d < 0.2) { f.to = null; f.wait = 2 + Math.random() * 5; }
      else { const sp = f.speed * dt; g.position.x += dx / d * sp; g.position.z += dz / d * sp; g.rotation.y = Math.atan2(dx, dz); f.phase += dt * f.speed * 9; const sw = Math.sin(f.phase) * 0.55; f.L.rotation.x = sw; f.R.rotation.x = -sw; f.AL.rotation.x = -sw * 0.8; f.AR.rotation.x = sw * 0.8; } }
    g.position.y = I.pos.y; placeFolkLabels(f, dt);
  }
  for (const r of things) { const w = r.g.getWorldPosition(V(0, 0, 0)); w.y += 1.5 + Math.sin(t * 3) * 0.15; T.placeLabel(r.spark, w); }
  if (wsLabel) { T.placeLabel(wsLabel, I.group.localToWorld(V(-6.4, 4.6, -4.2))); wsLabel.style.display = ''; }
}
function placeFolkLabels(f, dt) { const v = f.g.getWorldPosition(V(0, 0, 0)); v.y += 2.1;   // world position: riders sit in the train
  if (!f.g.visible) { f.label.style.display = 'none'; if (f.mark) f.mark.style.display = 'none'; if (f.bubble) { f.bubble.remove(); f.bubble = null; } return; }
  if (f.bubble) { f.bubbleT -= dt; if (f.bubbleT <= 0) { f.bubble.remove(); f.bubble = null; } else T.placeLabel(f.bubble, v.clone().add(V(0, 0.3, 0))); }
  f.label.style.display = f.bubble ? 'none' : ''; if (!f.bubble) T.placeLabel(f.label, v);
  if (f.mark) { f.mark.style.display = f.bubble || f.trip ? 'none' : ''; if (!f.bubble && !f.trip) T.placeLabel(f.mark, v.clone().add(V(0, 0.9, 0))); } }
const bDone = B => B.parts.every(w => st().parts[w]);

// ---------------------------------------------------------------- on load: rebuild what she has built
export function syncWordIsle(open) {
  if (!open) return; const s = st(), live = openHoods().filter(H => s.land[H.lesson]);
  HOODS.forEach(H => live.includes(H) ? clearPlot(H) : plot(H));
  openHoods().forEach(H => { if (!s.land[H.lesson]) return; hoodGroup(H, false);
    H.buildings.forEach(B => { B.parts.forEach(w => { if (s.parts[w] && !made['x:' + w]) { made['x:' + w] = 1; addPart(H, B, w, false); } }); if (bDone(B)) { clearSite(B); moveIn(H, B, false); } else site(H, B); });
    H.decor.forEach(D => { if (s.decor[D.w] && !made['d:' + D.w]) addDecor(H, D, false); else crate(H, D); }); });
  if (!wsLabel) { wsLabel = T.makeLabel('🔨 Builder Bob', 'place-label', () => window.dispatchEvent(new Event('workshop'))); T.ticks.push(tick); }
}
export const homesBuilt = () => Object.keys(st().parts).length;
export const buildStats = () => ({ built: Object.keys(st().parts).length + Object.keys(st().decor).length, total: openHoods().reduce((n, H) => n + H.buildings.reduce((m, B) => m + B.parts.length, 0) + H.decor.length, 0) });

// ---------------------------------------------------------------- the practice round: quick repeated questions on this lesson's words
// built on first use (Dec 27): read at load time, these broke any page that loads the modules in another order (the print page)
let SP11, FILL11, VOC11; const l11 = () => { if (!SP11) { SP11 = SPELL.slice(10); FILL11 = FILL.slice(5); VOC11 = VOCAB.slice(5); } };
function roundItems(H, focus = []) {
  // words she knows less come up more, and the building she is looking at comes up most
  const s = st(), L = LESSONS[H.lesson], weight = w => (1 / (1 + (s.ok[w] || 0)) + (s.miss && s.miss[w] ? 0.6 : 0)) * (focus.includes(w) ? 3 : 1);
  const pickW = (list, key) => { const ws = list.map(x => [x, weight(key(x))]); let tot = ws.reduce((a, b) => a + b[1], 0), r = Math.random() * tot; for (const [x, wt] of ws) { r -= wt; if (r <= 0) return x; } return ws[0][0]; };
  const out = [];
  if (L) {   // a lesson from a letter: spelling, phonics, vocab sentences and the week's grammar
    const key = f => (L.fillKey && L.fillKey[f[1]]) || f[1];
    ['spell', 'sound', 'vocab', 'spell', 'gram', 'vocab'].forEach(kind => {
      if (kind === 'spell') { const it = pickW(L.spell, x => x.w); out.push({ kind, w: it.w, it }); }
      else if (kind === 'sound') { const sp = pickW(L.spell, x => x.w), it = soundItem(L, sp); out.push(it ? { kind, w: sp.w, it } : { kind: 'spell', w: sp.w, it: sp }); }
      else if (kind === 'gram') { const g = L.grammar.items[Math.floor(Math.random() * L.grammar.items.length)]; out.push({ kind, w: null, it: g }); }
      else { const f = pickW(L.fill, key); out.push({ kind, w: key(f), it: { type: 'fill', t: f[0], ans: f[1], pool: L.fill.map(x => x[1]) } }); }
    });
    return out;
  }
  l11();
  for (let k = 0; k < 6; k++) {
    const kind = ['spell', 'plural', 'vocab', 'spell', 'vocab', 'plural'][k];
    if (kind === 'spell') { const it = pickW(SP11, x => x.w); out.push({ kind, w: it.w, it }); }
    else if (kind === 'plural') { const sp = pickW(SP11, x => x.w), p = PLURAL.find(q => q.w + (q.es ? 'es' : 's') === sp.w); out.push(p ? { kind, w: sp.w, it: p } : { kind: 'spell', w: sp.w, it: sp }); }
    else { const f = pickW(FILL11, x => x[1]); out.push({ kind, w: f[1], it: { type: 'fill', t: f[0], ans: f[1], pool: VOC11 } }); }
  }
  return out;
}
async function practiceRound(H, body, coinsEl, cancel, focus) {
  const s = st(); let streak = 0, earned = 0; const items = roundItems(H, focus);
  for (let k = 0; k < items.length; k++) {
    const q = items[k]; body.innerHTML = '';
    body.append(h('div', { class: 'wi-round' }, `Question ${k + 1} of ${items.length}`, h('span', { class: 'wi-streak' }, streak >= 2 ? `🔥 ${streak} in a row!` : '')));
    const host = h('div', { class: 'wb-body' }); body.append(host);
    const L = LESSONS[H.lesson];
    const run = q.kind === 'spell' ? TASK.spell(host, q.it) : q.kind === 'plural' ? TASK.plural(host, q.it) : q.kind === 'sound' ? TASK.sound(host, Object.assign({}, q.it, { pre: q.it.pre })) :
      q.kind === 'gram' ? askChoice(host, { prompt: q.it[0].replace('___', '<span class="wb-gap">?</span>'), speech: q.it[0].replace('___', 'blank'), options: shuffle(q.it[1].slice()), answer: q.it[2], id: 'gr' + H.lesson + ':' + q.it[0], coins: 2, hint: L.grammar.hint }) :
      TASK.sent(host, q.it);
    const first = await Promise.race([run, cancel]); if (first === null) return earned;
    const was = unlocked(q.w);
    if (first) { if (q.w) s.ok[q.w] = (s.ok[q.w] || 0) + 1; streak++; if (s.miss && q.w) delete s.miss[q.w]; } else { streak = 0; if (q.w) { s.miss = s.miss || {}; s.miss[q.w] = 1; } }
    const c = (first ? 3 : 1) + (streak && streak % 3 === 0 ? 3 : 0); earned += c; giveCoins(c, coinsEl); save();
    if (q.w && !was && unlocked(q.w)) { sfx('great'); pip(`“${q.w}” learned! ${PART_NAMES[q.w] ? 'The ' + PART_NAMES[q.w] : 'A decoration'} will be built!`, { mood: 'happy', hold: 2600 }); await wait(900); }
  }
  return earned;
}

// ---------------------------------------------------------------- the Word Workshop panel: Practise · Build
export async function openWorkshop(hooks, lesson) {
  const s = st(), hoods = openHoods(); let H = hoods.find(x => x.lesson === +lesson) || hoods[hoods.length - 1]; hush(); hooks.hud(false); labelsVisible(false); F.folkLabels(false);
  await isleFly('word', 1600);
  S.story = S.story || {};
  // today's ten little houses become the start of Market Corner (nothing she did is lost)
  if (s.built && s.built.length && !s.v2) {
    const M = HOODS[0].buildings[0]; s.built.forEach(w => { s.ok[w] = Math.max(s.ok[w] || 0, M.parts.includes(w) ? NEED : 1); }); M.parts.forEach(w => { s.parts[w] = 1; });
    s.v2 = 1; s.migrated = 1; delete s.built; save();
    await talk('mayor', `${S.name}, your words brought ten friends to Word Island. Thank you!`);
    await talk('mayor', 'Ten tiny houses are too crowded, so let’s build a real neighbourhood: Market Corner.');
    await talk('pip', 'All your work today built its first building: The Market! Mrs. Egg is moving in.'); talkEnd();
  } else if (!S.story.wiIntro) {
    S.story.wiIntro = 1; s.v2 = 1; save();
    await talk('mayor', 'Welcome to Word Island! Every lesson, a new neighbourhood grows here.');
    await talk('pip', 'Practise the words. Each word you learn builds a piece!'); talkEnd();
  }
  // this lesson's plot opens: the rope comes down and the neighbourhood can be built
  if (!s.land[H.lesson]) {
    await talk('mayor', H.mover ? `${H.mover} is moving to Word Island! Their new neighbourhood is ${H.name}.` : `This week’s neighbourhood is ${H.name}.`);
    const c = I.group.localToWorld(V(H.at[0], 0, H.at[1])); await T.fly(c.clone().add(V(-10, 10, 12)), c.clone(), 1200);
    clearPlot(H); hoodGroup(H, true); s.land[H.lesson] = 1; save(); sfx('great'); await wait(600);
    await talk('pip', `Builder Bob opened the plot. Practise the words to build ${H.name}!`); talkEnd();
  }
  syncWordIsle(true);
  if (s.migrated === 1 && H === HOODS[0]) { s.migrated = 2; save(); const M = H.buildings[0], g = bGroup(H, M), wp = g.getWorldPosition(V(0, 0, 0));
    await T.fly(wp.clone().add(V(-5, 6, 8)), wp.clone().add(V(0, -0.8, 0)), 1200); sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 60);
    const f = made['p:' + M.id]; if (f && !f.trip) hello(f, `Hi, ${S.name}! I’m ${M.keeper.name}. ${M.keeper.line}`);
    await talk('pip', 'The other friends are waiting in Pebble Town. Practise the words to build their homes!'); talkEnd(); }
  let c0 = I.group.localToWorld(V(H.at[0], 0, H.at[1])); T.fly(c0.clone().add(V(-6, 13, 15)), c0.clone().add(V(0, -2.5, 0)), 1200);

  // ---- the build screen: ONE building at a time, framed by the camera above a small panel; one Practise button.
  // Parts build by themselves once their word is learned (right 2 times), in order. No coins needed to build.
  let wake = null, closedNow = false, building = false;   // building: parts are going up, so the panel waits
  let bi = H.buildings.findIndex(B => !bDone(B)); if (bi < 0) bi = H.buildings.length;   // the last slot = the decorations
  const coinsEl = h('span', { class: 'wi-coins' }, `🪙 ${S.coins || 0}`);
  const body = h('div', { class: 'wb-body' });
  const rmBar = hooks.bar('Builder Bob', () => { if (wake) wake(); close(); });
  const hoodsEl = h('div', { class: 'wi-hoods' });
  const sheet = h('div', { class: 'wb-sheet bb' }, hoodsEl, body);
  const slots = () => H.buildings.length + 1;
  const focusB = (ms = 1000) => {
    if (bi < H.buildings.length) { const g = bGroup(H, H.buildings[bi]), wp = g.getWorldPosition(V(0, 0, 0)), dir = wp.clone().sub(I.group.localToWorld(V(H.at[0], 0, H.at[1]))).setY(0);
      if (dir.length() < 0.1) dir.set(0, 0, 1); dir.normalize(); return T.fly(wp.clone().addScaledVector(dir, 11).add(V(0, 8, 0)), wp.clone().add(V(0, -2.4, 0)), ms); }
    const c = I.group.localToWorld(V(H.at[0], 0, H.at[1])); return T.fly(c.clone().add(V(-5, 13, 14)), c.clone().add(V(0, -3.5, 0)), ms);
  };
  const pickHood = X => { if (wake || building || X === H) return; H = X; if (!s.land[H.lesson]) { clearPlot(H); hoodGroup(H, true); s.land[H.lesson] = 1; save(); syncWordIsle(true); }
    bi = H.buildings.findIndex(B => !bDone(B)); if (bi < 0) bi = H.buildings.length; focusB(); show(); };
  const drawHoods = () => { hoodsEl.innerHTML = ''; if (hoods.length < 2) return; hoods.forEach(X => hoodsEl.append(h('button', { class: 'wi-hood' + (X === H ? ' on' : ''), onclick: () => pickHood(X) }, X.name))); };
  document.body.append(sheet); document.body.classList.add('wb-open');
  let closed; const closedP = new Promise(r => { closed = r; });
  const close = () => { closedNow = true; closed(); };
  const refreshCoins = () => { coinsEl.textContent = `🪙 ${S.coins || 0}`; };
  const dots = w => { const n = Math.min(NEED, s.ok[w] || 0); return '●'.repeat(n) + '○'.repeat(NEED - n); };
  const show = () => { drawHoods(); refreshCoins(); body.innerHTML = ''; drawCard(); };
  function drawCard() {
    const decor = bi >= H.buildings.length, B = H.buildings[bi];
    const items = decor ? H.decor.map(D => ({ w: D.w, done: !!s.decor[D.w], what: D.name })) : B.parts.map(w => ({ w, done: !!s.parts[w], what: PART_NAMES[w] || w }));
    const n = items.filter(x => x.done).length;
    const title = decor ? `✨ Decorations` : B.name, sub = decor ? `${n} of ${items.length} added` : bDone(B) ? `Finished! ${B.keeper.name} lives here.` : `${n} of ${items.length} parts built`;
    const nav = d => h('button', { class: 'bb-nav', 'aria-label': d < 0 ? 'Previous' : 'Next', onclick: () => { if (wake || building) return; bi = (bi + d + slots()) % slots(); focusB(); show(); } }, d < 0 ? '◀' : '▶');
    body.append(h('div', { class: 'bb-top' }, nav(-1), h('div', { class: 'bb-title' }, h('b', {}, title), h('small', {}, sub)), nav(1), coinsEl),
      h('div', { class: 'bb-chips' }, ...items.map(x => h('div', { class: 'bb-chip' + (x.done ? ' done' : '') }, h('b', {}, x.w), h('small', {}, x.done ? '✓ ' + x.what : dots(x.w))))),
      h('div', { class: 'bb-go' }, h('button', { class: 'btn green', onclick: startRound }, '✏️ Practise'),
        h('small', {}, 'Get a word right 2 times and it builds by itself!')));
  }
  async function startRound() {
    if (wake || building) return; sheet.classList.add('busy', 'round'); const cancel = new Promise(r => { wake = () => r(null); });
    const focus = bi < H.buildings.length ? H.buildings[bi].parts : H.decor.map(D => D.w);
    // (__wiSkip: test tools skip the questions)
    if (!window.__wiSkip) await practiceRound(H, body, coinsEl, cancel, focus); wake = null; sheet.classList.remove('round'); if (closedNow) return;
    if (!(await buildNow())) pip('Keep practising! Each word needs 2 right answers.', { hold: 2400 });
  }
  async function buildNow() {
    body.innerHTML = ''; body.append(h('p', { class: 'wi-note big' }, '🔨 Building…')); building = true; sheet.classList.add('busy');
    let any = false; try { any = await buildReady(); } finally { building = false; sheet.classList.remove('busy'); }
    if (!closedNow) show(); return any;
  }
  // everything she has learned but not built yet goes up now, one piece at a time
  async function buildReady() {
    let any = false; const HH = H;
    for (const [k, B] of HH.buildings.entries()) for (const w of B.parts) { if (s.parts[w]) continue; if (!unlocked(w)) break; bi = k; await buildPart(HH, B, w); any = true; if (closedNow) return any; }
    for (const D of HH.decor) if (!s.decor[D.w] && unlocked(D.w)) { bi = HH.buildings.length; await buildDecor(HH, D); any = true; if (closedNow) return any; }
    if (any) { const j = HH.buildings.findIndex(B => !bDone(B)); bi = j < 0 ? HH.buildings.length : j; }   // back to the next unfinished building
    await focusB(900); return any;
  }
  async function buildPart(H, B, w) {
    s.parts[w] = 1; made['x:' + w] = 1; save(); await focusB(900);
    addPart(H, B, w, true); say(w); await wait(1300);
    if (bDone(B)) { clearSite(B); const f = moveIn(H, B, true); await wait(600); sfx('fanfare'); confetti(innerWidth / 2, innerHeight / 3, 60); F.cheerAll(4);
      giveCoins(10); refreshCoins(); if (closedNow) return;
      await talk('mayor', `${B.name} is finished! ${B.keeper.name}, ${B.keeper.role}, moves in.`); talkEnd(); hello(f, `Hi, ${S.name}! I’m ${B.keeper.name}. ${B.keeper.line}`); await wait(1500); }
    if (H.buildings.every(bDone) && !(s.hoodsDone || {})[H.lesson]) { s.hoodsDone = s.hoodsDone || {}; s.hoodsDone[H.lesson] = 1; save(); if (!closedNow) { await talk('mayor', `${H.name} is a real neighbourhood now. Look at all your neighbours!`); talkEnd(); } }
  }
  async function buildDecor(H, D) {
    s.decor[D.w] = 1; save(); const wp = hoodGroup(H).localToWorld(V(D.at[0], 0, D.at[1])); await T.fly(wp.clone().add(V(-4, 5, 6)), wp.clone().add(V(0, -1, 0)), 900);
    { const c = made['c:' + D.w]; if (c) { c.parent.remove(c); made['c:' + D.w] = null; } } addDecor(H, D, true); say(D.w); await wait(1300);
  }
  focusB(1200);
  if (H.buildings.some(B => B.parts.some(w => !s.parts[w] && unlocked(w))) || H.decor.some(D => !s.decor[D.w] && unlocked(D.w))) { show(); await wait(1300); if (!closedNow) await buildNow(); }
  show();
  await closedP;
  sheet.remove(); rmBar(); document.body.classList.remove('wb-open');
  await overview(1200); labelsVisible(true); F.folkLabels(true); hooks.hud(true);
}

// ---- the next island appears: Grammar Isle (once the Word Island bridge is done)
export async function grammarIntro(hooks) {
  S.story = S.story || {}; S.story.gramIntro = 1; save(); hooks.hud(false); labelsVisible(false); F.folkLabels(false);
  ['grammar', 'nature', 'number'].forEach(k => isleShown(k, true)); await isleFly('grammar', 2400); sfx('great');
  await talk('pip', 'Look! The light reaches further!');
  await talk('mayor', 'Another island! That is Grammar Isle. Friends want to live there too.');
  await talk('mayor', `${S.name}, build a bridge to it with this week’s grammar: adjectives, and bigger, smaller, taller!`);
  await talk('pip', 'Tap Word Island at the top to start!');
  talkEnd(); await overview(1400); labelsVisible(true); F.folkLabels(true); hooks.hud(true);
}

// test tools: every Word Island word unlocked (enough right answers to buy its part)
export function devUnlockWords() { const s = st(); Object.keys(PARTS).forEach(w => { s.ok[w] = Math.max(s.ok[w] || 0, NEED); }); save(); }

// what the town is talking about (used by the main-island residents)
export function townNews() {
  const out = [], un = unreadLetters();
  if (un.length) out.push('There is a letter for you at the lighthouse! Tap 📬 Letter.');
  HOODS.forEach((H, i) => { const L = LESSONS[H.lesson]; if (!L) return;
    if (letterRead(H.lesson) && L.news) out.push(...L.news);
    else if (!letterArrived(H.lesson) && L.rumor && i > 0 && letterRead(HOODS[i - 1].lesson)) out.push(L.rumor); });
  const R = S.rail || {}, jobs = R.jobs || {};
  if (R.open) out.push('Have you ridden the new train to Word Island? Jay drives it!', 'Kay rides the train to town now. So fast!');
  else if (R.met) { out.push('The Mayor wants a railway to Word Island! Everyone is helping.');
    if ((jobs.detective || 0) < 2) out.push('The detectives are looking for the best way across the sea…');
    if ((jobs.signs || 0) < 2) out.push('The Sign Shop needs to paint the station signs!');
    if ((jobs.library || 0) < 2) out.push('The Library is getting the timetable ready.'); }
  else if (letterRead(12)) out.push('Our little train only goes round Pebble Town. I wish it could go to Word Island!', 'Kay wants to visit the Market by train. But there are no tracks to the islands yet…');
  return out;
}
T.wiThing = n => made['t:' + n];

// Sign Shop spelling of a Word Island part's word also counts toward unlocking that part
onSpelled(w => { if (!PARTS[w]) return; const s = st(); s.ok[w] = Math.min(NEED, (s.ok[w] || 0) + 1); save(); });
