// Old Quill's Science paper. There are no pages of Lemon's own science exam yet, so this follows the style of the Grade 4 science papers
// Frank sent (fill in from a word bank, circle, true or false, match, answer in complete sentences), with Lemon's finals content
// (Unit 3 Food, Nutrients and Teeth 3.1–3.6, Ch. 6 Animals 6.1–6.6; the bank follows Lemon's own G3 science review sheets). 100 points: A 20 · B 20 · C 20 · D 20 · E 20. A new paper every time.
import { FINALS } from '../finals.js';
import { shuffle, choose, B, C, SEL, SENT } from './kit.js';
import { PICS } from './pics.js';

// a picture from Lemon's review sheets when the question names that animal or food (never the answer: blanks and options are left out)
const PW = { teeth: ['teeth', 'tooth', 'molar', 'molars', 'incisor', 'incisors', 'canines'], 'in-water': ['in water', 'in the water', 'in the sea'], 'on-land': ['on land'], 'in-a-pond': ['pond'],
  'blue-tang': ['blue tang', 'fish'], 'ice-cream': ['ice cream'], 'rice-and-corn': ['rice', 'corn'], 'meat-and-eggs': ['meat', 'egg', 'eggs'], 'milk-and-spinach': ['milk', 'spinach'], carrots: ['carrot', 'carrots'] };
const picFor = t => { t = (' ' + String(t).toLowerCase().replace(/[^a-z ]/g, ' ') + ' ').replace(/ milk teeth /g, ' teeth ');
  for (const k of PICS) { const ws = PW[k] || [k, k + 's']; if (ws.some(w => t.includes(' ' + w + ' '))) return k; } return null; };
const withPic = (t, segs) => { const k = picFor(t); return k ? [{ img: k, small: 1, pic: '' }, ...segs] : segs; };

const SCI = FINALS.filter(it => it.s === 'Science');
const all = (k, test = () => true) => SCI.flatMap((it, i) => it.vs.map((v, j) => ({ v, key: `s:${i}:${j}`, i })).filter(x => typeof x.v !== 'function' && x.v.k === k && !x.v.passage && test(x.v)));
const SCR = i => ({ sci1: 'food', sci2: 'teeth', sci3: 'teeth', sci4: 'animals', sci5: 'animals', sci6: 'moving' })[SCI[i].tp] || 'animals'; // the Scroll Library topic
const one = list => { const seen = new Set(); return list.filter(x => !seen.has(x.i) && seen.add(x.i)); };
const clean = q => q.replace(/\s*\([^)]*…\)\s*$/, '').replace(/\s*\((m|p|e|n|b|a|h|c|o|f|t|de|s)…\)/g, '').trim();
// E: complete sentences, written for this paper from the bank's facts
const WHY = [
  ['Why do we need food?', [['energy', 'alive', 'grow', 'healthy', 'nutrients']], 'We need food to stay alive, to grow and to get energy.'],
  ['Why do we need to drink enough water?', [['dehydrated', 'nutrients', 'waste', 'heat', 'healthy']], 'We need water so we don\'t get dehydrated. Water carries nutrients and takes away waste.'],
  ['What does calcium do for our body?', [['bones', 'teeth']], 'Calcium builds strong bones and teeth.'],
  ['What is the difference between an herbivore and a carnivore?', [['plant'], ['meat', 'animals']], 'An herbivore eats only plants, and a carnivore eats only other animals.', 2],
  ['How can we keep our teeth healthy?', [['brush', 'floss', 'sugar', 'dentist', 'mouthwash', 'toothpaste']], 'We can brush gently, floss, and eat less sugar.'],
  ['How does a seal move, and how does a bat move?', [['flipper'], ['wing']], 'A seal swims with its flippers, and a bat flies with its wings.', 2],
  ['Why do animals have different mouth parts?', [['food', 'eat']], 'Animals have different mouth parts because they eat different food.'],
  ['How can we take care of animals?', [['food', 'water', 'clean', 'vet', 'air', 'love']], 'We can give them food, air and water, keep their homes clean, and take them to the vet.'],
  ['How are animals useful to us?', [['food', 'milk', 'wool', 'work', 'travel', 'rescue', 'egg', 'meat', 'sweater', 'carry']], 'Animals give us food like milk and eggs, wool for sweaters, and they help us work and travel.'],
  ['Why is plaque bad for our teeth?', [['decay', 'germs', 'holes', 'cavity', 'cavities']], 'Plaque can make our teeth decay.'],
  ['What do proteins do for our body?', [['grow', 'muscles']], 'Proteins help us grow and build our muscles.'],
  ['What happens when your body does not have enough water?', [['dehydrated', 'headache', 'tired', 'thirsty', 'hot']], 'We get dehydrated. We may get a headache and feel tired and thirsty.'],
  ['What do molars do, and what do incisors do?', [['grind'], ['cut']], 'Molars grind food, and incisors cut food.', 2],
];

export function sciencePaper(miss) {
  const ch = (pool, n, key) => choose(pool, n, key, miss);
  // A: word bank cloze (one word answers, each different)
  const clozePool = one(all('type', v => v.q.includes('___') && /^[a-z]+$/i.test(v.a) && v.a.length > 2));
  const cloze = []; for (const x of ch(clozePool, 40, x => x.key)) if (cloze.length < 10 && !cloze.some(y => y.v.a.toLowerCase() === x.v.a.toLowerCase() || y.i === x.i)) cloze.push(x);
  const usedI = new Set(cloze.map(x => x.i));
  const circ = []; for (const x of ch(one(all('choice', v => v.o.length >= 3 && !/^\d+$/.test(v.a))), 60, x => x.key)) if (circ.length < 10 && !usedI.has(x.i)) { circ.push(x); usedI.add(x.i); }
  // true or false: about half of each, so the answers aren't nearly all True (the bank leans that way)
  const tfPool = ch(one(all('tf')), 60, x => x.key).filter(x => !usedI.has(x.i)), half = { True: 0, False: 0 }, tf = [];
  for (const x of tfPool) if (tf.length < 10 && half[x.v.a] < 5) { tf.push(x); half[x.v.a]++; }
  for (const x of tfPool) if (tf.length < 10 && !tf.includes(x)) tf.push(x);
  tf.sort(() => Math.random() - .5); tf.forEach(x => usedI.add(x.i));
  // D: match tables, 10 pairs in all
  const tables = []; let pairs = 0;
  for (const x of ch(one(all('match', v => v.pairs.length >= 3)), 20, x => x.key)) { if (pairs >= 10) break; let take = Math.min(x.v.pairs.length, 10 - pairs); if (10 - pairs - take === 1) take--; if (take < 2) continue; const p = shuffle(x.v.pairs).slice(0, take); tables.push({ ...x, p }); pairs += p.length; }
  const WHYS = 'fffafaaaaffff', why = ch(WHY.map((w, i) => ({ w, key: 'sw:' + i, scroll: WHYS[i] === 'f' ? 'food' : 'animals' })), 4, x => x.key);
  const bank = shuffle(cloze.map(x => x.v.a.toLowerCase()));
  return [
    { part: 'A. Fill in the blanks', ins: 'Write the correct word from the word bank. (2 points each)', pts: 20, bank,
      items: cloze.map((x, n) => { const [a, b] = clean(x.v.q).split('___'); return { key: x.key, scroll: SCR(x.i), segs: withPic(a + ' ' + b, [`${n + 1}. ${a}`, B([x.v.a, ...(x.v.alt || [])], 2, 150), b]) }; }) },
    { part: 'B. Circle the best answer', ins: 'Neatly circle the best answer. (2 points each)', pts: 20,
      items: circ.map((x, n) => ({ key: x.key, scroll: SCR(x.i), segs: withPic(x.v.q, [`${n + 1}. ${x.v.q}`, { br: 1 }, C(shuffle(x.v.o.slice()), x.v.a, 2, { abc: 1 })]) })) },
    { part: 'C. True or False', ins: 'Read each sentence. Circle True or False. (2 points each)', pts: 20, table: 1,
      items: tf.map((x, n) => ({ key: x.key, scroll: SCR(x.i), segs: withPic(x.v.q, [`${n + 1}. ${x.v.q}`, C(['True', 'False'], x.v.a, 2, { tf: 1 })]) })) },
    ...tables.map((t, n) => { const rights = shuffle([...new Set(t.v.pairs.map(p => p[1].trim()))]);
      return { part: n === 0 ? 'D. Match' : '', sub: t.v.q + ' Pick the answer for each one. (2 points each)', pts: t.p.length * 2,
        items: t.p.map(([l, r]) => ({ key: t.key + ':' + l, scroll: SCR(t.i), segs: withPic(l, [l + '  →  ', SEL(rights, r.trim(), 2)]) })) }; }),
    { part: 'E. Answer in complete sentences', ins: 'Write a whole sentence for each answer. (5 points each)', pts: 20,
      items: why.map(({ w: [q, keys, model, need], key, scroll }, n) => ({ key, scroll, segs: [`${n + 1}. ${q}`, { br: 1 }, SENT({ keys, need: need || 1, model, pts: 5 })] })) },
  ];
}
