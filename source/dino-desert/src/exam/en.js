// Old Quill's English paper: laid out like Lemon's real Grade 3 English exam (Semester 1 midterm, Mr. Pat),
// with the same sections, kinds of question and points (100 in all), but every question is our own and comes
// from this term's finals content (Lessons 9–14, the S1E2 words and grammar). A new paper is made every time.
// Points follow the finals Test Scope (Sem. 1 Exam 2, Frank 27 Dec): Words 30 (Spelling 10 · Sentence Patterns 4 · Vocabulary 16),
//   Grammar 30 (Lessons 6–10: A 5 · B 5 · C 5 · D 4 · E 4 · F 4 · G 3), Journeys 15 (five stories × 3) · Unseen Reading 10 · Writing 15 (3-paragraph essay, A–G)
import { WORDS, ADV_ONLY, FINALS, SPELL, spellSay } from '../finals.js';
import { shuffle, pick, choose, B, C, SENT, EXACT, OWN, contentWords } from './kit.js';
import { PICS } from './pics.js';

const WS = W => 'w' + (8 + +String(W.tp).slice(1)); // the Scroll Library's word deck for this word (W1 = Lesson 9)
// spelling words are their own lists (Lessons 8–14), not the vocabulary words (Frank, 28 Dec)
const SPW = Object.entries(SPELL).flatMap(([tp, list]) => list.map(w => ({ w, sc: 'sp' + tp.slice(2) })));
const REG = Object.entries(WORDS).flatMap(([tp, list]) => list.filter(w => !ADV_ONLY.includes(w[0])).map(([w, mean, sents]) => ({ tp, w, mean, sents })));
const EMO = { canoe: '🛶', wheelchair: '🦽', footsteps: '👣', applause: '👏', laboratory: '🔬', experiment: '🧪', invention: '💡', mist: '🌫️', bowstring: '🏹', athletes: '🏃🏃‍♀️', scowled: '😠', shadow: '🌳🌑', genius: '🧠', replay: '📺⏪', steep: '⛰️', simmering: '🍲' };
const NAMES = ['I', 'Dash', 'Lemon', 'Aleck', 'Anansi', 'Tom', 'Grandma', 'Grandpa', 'Mom', 'Mr.', 'Strong', 'Wind', 'Rainbow', 'Star', 'Taiwan', 'Brick', 'Tops', 'Bo', 'Mud-Face', 'Little'];

// ---------------------------------------------------------------- sentence patterns: our own sentences from the word lists
function patternPool() {
  const out = [];
  for (const W of REG) for (const s of W.sents) {
    const t = s.startsWith('___') ? W.w[0].toUpperCase() + W.w.slice(1) + s.slice(3) : s.replace('___', W.w);
    const n = t.split(' ').length;
    if (n >= 5 && n <= 9 && !/[,"“:;!]|\. [A-Z]/.test(t) && /[.?]$/.test(t)) out.push({ key: 'sp:' + t, t, w: W.w, sc: WS(W) });
  }
  return out;
}
const scramble = t => { const words = t.split(' ').map((w, i) => i === 0 && !NAMES.includes(w.replace(/[^A-Za-z.-]/g, '')) ? w.toLowerCase() : w);
  let s; do s = shuffle(words); while (s.join(' ') === words.join(' ')); return s.join('/ '); };

// ---------------------------------------------------------------- grammar (finals: count/noncount, a/an/the, is/are, many/much, some/any, how often, -ing)
const ART = [['I ate', 'apple for lunch.', 'an'], ['We saw', 'elephant at the zoo.', 'an'], ['Mom bought', 'umbrella.', 'an'], ['There is', 'owl in the tree.', 'an'], ['He has', 'orange T-shirt.', 'an'], ['Dash found', 'egg in the sand.', 'an'],
  ['I have', 'pen in my bag.', 'a'], ['There is', 'pig on the farm.', 'a'], ['She saw', 'bird on the roof.', 'a'], ['We have', 'big table at home.', 'a'], ['I ride', 'bike to school.', 'a'], ['Tops ate', 'banana.', 'a']];
const COUNTN = ['apple', 'pencil', 'egg', 'chair', 'book', 'flower', 'spoon', 'monkey', 'plate', 'tomato'];
const NONC = ['water', 'milk', 'rice', 'bread', 'sugar', 'juice', 'cheese', 'snow', 'butter', 'jam'];
const ISARE = [['There', 'a lot of people in the shop.', 'are'], ['There', 'some juice in the cup.', 'is'], ['There', 'many books on the shelf.', 'are'], ['There', 'not much water in the pond.', 'is'], ['There', 'two eggs in the nest.', 'are'], ['There', 'too much salt in the soup.', 'is']];
const MANYMUCH = [['There are too', 'cars on the road.', 'many'], ['I ate too', 'bread this morning.', 'much'], ['There isn\'t', 'milk in the fridge.', 'much'], ['There are so', 'birds in this tree.', 'many'], ['How', 'apples do you have?', 'many'], ['How', 'rice is on the plate?', 'much']];
const ING = [['write', 'writing'], ['sing', 'singing'], ['swim', 'swimming'], ['cry', 'crying'], ['dance', 'dancing'], ['walk', 'walking'], ['ride', 'riding'], ['eat', 'eating'], ['read', 'reading'], ['hit', 'hitting'], ['sit', 'sitting'], ['run', 'running'], ['make', 'making'], ['shop', 'shopping'], ['smile', 'smiling'], ['play', 'playing']];
const PLURAL = [['child', 'children'], ['person', 'people'], ['watch', 'watches'], ['box', 'boxes'], ['tomato', 'tomatoes'], ['baby', 'babies'], ['bus', 'buses'], ['dish', 'dishes'], ['leaf', 'leaves'], ['mouse', 'mice'], ['tooth', 'teeth'], ['foot', 'feet'], ['story', 'stories'], ['dog', 'dogs']];
// paragraphs with five gaps (C), each word used once
const PARA = [
  { id: 'oasis', ins: 'Use the correct word from the box. Use each word once.', box: ['are', 'is', 'an', 'many', 'much'],
    t: ['There ', 0, ' six dinos at the oasis. There ', 1, ' a lot of water in the pond. Dash finds ', 2, ' egg under a palm tree. There aren\'t ', 3, ' trees in the desert, and there isn\'t ', 4, ' shade.'] },
  { id: 'grandpa', ins: 'Use the correct word from the box. Use each word once.', box: ['some', 'any', 'How', 'many', 'much'],
    t: ['Grandpa Bronto has ', 0, ' leaves in his basket, but he doesn\'t have ', 1, ' fruit. Tops asks, "', 2, ' many leaves do you have?" Grandpa laughs, "Too ', 3, '! But I don\'t have ', 4, ' water. Can you get me some?"'] },
  { id: 'often', ins: 'Use the correct "how often" word from the box. Look at the clue in ( ).', box: ['always', 'usually', 'often', 'sometimes', 'never'],
    t: ['Lemon ', 0, ' brushes his teeth before bed. (every night) He ', 1, ' eats rice for lunch. (most days) He ', 2, ' plays soccer after school. (many days) He ', 3, ' helps his mom cook. (some days) He ', 4, ' eats bugs! (not at any time)'] },
  { id: 'ing', ins: 'Use the -ing form of the words in ( ).', box: null, ans: ['running', 'swimming', 'eating', 'riding', 'writing'],
    t: ['Look at the oasis! Dash is ', 0, ' (run) across the sand. Tops is ', 1, ' (swim) in the pond. Brick is ', 2, ' (eat) leaves. Bo is ', 3, ' (ride) on Grandpa\'s back, and Lemon is ', 4, ' (write) in his notebook.'] },
];
const NEGS = () => [
  ...shuffle(['milk', 'juice', 'bread', 'rice', 'water', 'cheese']).slice(0, 2).map(n => [`There is some ${n}.`, [`There isn't any ${n}.`, `There is not any ${n}.`]]),
  ...shuffle(['apples', 'cookies', 'pencils', 'eggs', 'birds', 'chairs']).slice(0, 2).map(n => [`There are some ${n}.`, [`There aren't any ${n}.`, `There are not any ${n}.`]]),
  ...shuffle(['crayons', 'stickers', 'grapes']).slice(0, 1).map(n => [`I have some ${n}.`, [`I don't have any ${n}.`, `I do not have any ${n}.`]]),
  ...shuffle(['Dash', 'Tops', 'She', 'He']).slice(0, 1).map(w => { const n = pick(['leaves', 'water', 'friends', 'toys']); return [`${w} has some ${n}.`, [`${w} doesn't have any ${n}.`, `${w} does not have any ${n}.`]]; }),
];
const QS = [['milk', 'Is'], ['juice', 'Is'], ['rice', 'Is'], ['bread', 'Is'], ['eggs', 'Are'], ['books', 'Are'], ['monkeys', 'Are'], ['cookies', 'Are'], ['water', 'Is'], ['apples', 'Are']];
const HOW = [['apples', 'many', 'are', 'There are six apples.'], ['milk', 'much', 'is', 'There is a lot of milk.'], ['dinos', 'many', 'are', 'There are ten dinos.'], ['jam', 'much', 'is', 'There is a little jam.'], ['eggs', 'many', 'are', 'There are three eggs.'], ['water', 'much', 'is', 'There is a lot of water.']];

// ---------------------------------------------------------------- Journeys: this term's stories (Lessons 9–14)
const TITLES = { L9: 'Puppets Around the World', L10: 'Aleck\'s Big Ideas', L11: 'Sports, Exactly', L12: 'Anansi\'s Bad Hair Day', L13: 'Little Mud-Face', L14: 'Dogs That Help' };
function storyQs(tp) {
  const items = FINALS.filter(it => it.s === 'Reading' && it.tp === tp), circ = [], tf = [], sent = [];
  items.forEach((it, i) => it.vs.forEach((v, j) => { if (typeof v === 'function' || v.passage) return; const key = `j:${tp}:${i}:${j}`;
    if (v.k === 'choice' && v.o && v.o.length >= 3) { circ.push({ key, i, v });
      const t = it.vs.find(x => x.k === 'type' && !x.passage), words = contentWords(v.a);
      if (/\?$/.test(v.q) && /^(What|Why|How|Who|Where|When)\b/.test(v.q) && words.length && v.a.split(' ').length <= 12) sent.push({ key, i, v, t }); }
    if (v.k === 'tf') tf.push({ key, i, v }); }));
  return { circ, tf, sent };
}
function sentFrom({ v, t }, pts) {
  // the item's typed answer is the key idea when it is part of this answer; otherwise the answer's longest words (2 of 3 for full marks)
  if (t && !/\d/.test(t.a) && v.a.toLowerCase().includes(String(t.a).toLowerCase())) return SENT({ keys: [[t.a, ...(t.alt || [])].map(String)], model: v.a, pts, need: 1 });
  const words = contentWords(v.a).sort((a, b) => b.length - a.length).slice(0, 3);
  return SENT({ keys: words.map(w => [w]), model: v.a, pts, need: words.length >= 3 ? 2 : 1 });
}

// ---------------------------------------------------------------- unseen reading: short stories written for this paper (not from any book)
const READ = [
  { title: 'Ben\'s Red Kite', pic: '🪁', text: ['Ben has a red kite. It has a long yellow tail. Every Saturday, Ben and his dad go to the hill near the river to fly it.', 'One windy day, the string broke! The kite flew over the trees. Ben was very sad. He looked and looked, but he could not find it.', 'The next morning, a girl knocked on the door. She had the red kite in her hands. "It was in my garden," she said. Ben smiled and said, "Thank you!" Now they fly the kite together.'],
    q: [['What color is Ben\'s kite?', 'red', ['blue', 'yellow']], ['Where do Ben and his dad fly the kite?', 'on the hill near the river', ['at school', 'on the beach']]],
    s: [['What happened on the windy day?', [['string', 'broke', 'flew', 'away']], 'The string broke and the kite flew away.', 1], ['Who brought the kite back?', [['girl']], 'A girl brought the kite back.', 1]],
    me: 'Would you like to fly a kite? Why or why not?', meEx: 'Yes, I would like to fly a kite because it is fun to watch it go up high.' },
  { title: 'The Lost Hat', pic: '👒', text: ['Mia has a big green hat. She wears it to school every day. One day, she could not find her hat.', 'She looked under her bed. She looked in the kitchen. She looked in the car. It was not there!', 'Then Mia heard a "meow." Her cat, Pip, was sleeping inside the hat in the garden. Mia laughed. "Pip, that is my hat, not your bed!"'],
    q: [['What color is Mia\'s hat?', 'green', ['red', 'black']], ['What is the cat\'s name?', 'Pip', ['Mia', 'Max']]],
    s: [['Where did Mia look for her hat?', [['bed', 'kitchen', 'car']], 'She looked under her bed, in the kitchen and in the car.', 1], ['Where was the hat?', [['garden', 'cat', 'pip']], 'The hat was in the garden, with Pip sleeping in it.', 1]],
    me: 'What is your favorite thing to wear? Why?', meEx: 'My favorite thing to wear is my blue hoodie because it is soft and warm.' },
  { title: 'Grandpa\'s Garden', pic: '🥕', text: ['Lily\'s grandpa has a small garden behind his house. He grows carrots, beans and big red tomatoes.', 'Every morning, Lily helps him. She gives the plants water, and Grandpa pulls out the weeds. Some days, the birds try to eat the beans!', 'In summer, they pick the tomatoes. Grandma makes tomato soup for dinner. Lily says it is the best soup in the world.'],
    q: [['Where is the garden?', 'behind Grandpa\'s house', ['at school', 'in the park']], ['Who makes tomato soup?', 'Grandma', ['Lily', 'Grandpa']]],
    s: [['What does Grandpa grow?', [['carrots', 'beans', 'tomatoes']], 'He grows carrots, beans and tomatoes.', 2], ['How does Lily help in the garden?', [['water']], 'She gives the plants water.', 1]],
    me: 'What would you like to grow in a garden? Why?', meEx: 'I would like to grow tomatoes because I can make soup with them.' },
  { title: 'The Rainy Day', pic: '🌧️', text: ['On Sunday, Sam wanted to play soccer in the park. But it was raining hard. Sam was not happy.', 'His mom said, "Let\'s make a fort in the living room!" They used chairs, blankets and pillows. Sam\'s little sister brought her teddy bear.', 'They read books in the fort and ate popcorn. When the rain stopped, Sam said, "Can we play in the fort again next time it rains?"'],
    q: [['What did Sam want to do?', 'play soccer in the park', ['go swimming', 'read a book']], ['What did they eat in the fort?', 'popcorn', ['pizza', 'ice cream']]],
    s: [['Why couldn\'t Sam play in the park?', [['rain', 'raining']], 'He couldn\'t play because it was raining.', 1], ['What did they use to make the fort?', [['chairs', 'blankets', 'pillows']], 'They used chairs, blankets and pillows.', 2]],
    me: 'What do you like to do on a rainy day? Why?', meEx: 'I like to read books on a rainy day because it is cozy inside.' },
  { title: 'Toby the Turtle', pic: '🐢', text: ['Toby is a small turtle. He lives in a pond at Kai\'s school. Toby likes to sit on a big rock in the sun.', 'Every day after lunch, Kai gives Toby some lettuce. Toby eats it very slowly. The other kids like to watch him.', 'One day, Toby was not on his rock. The kids were worried. Then Kai saw him swimming under the water. "There he is!" Kai shouted. Everyone cheered.'],
    q: [['Where does Toby live?', 'in a pond at Kai\'s school', ['in a box at home', 'in the sea']], ['What does Kai give Toby?', 'lettuce', ['bread', 'fish']]],
    s: [['Where does Toby like to sit?', [['rock']], 'He likes to sit on a big rock in the sun.', 1], ['Where was Toby when he was not on his rock?', [['swimming', 'water', 'under']], 'He was swimming under the water.', 1]],
    me: 'What kind of pet would you like to have? Why?', meEx: 'I would like to have a dog because dogs are loyal and fun.' },
  { title: 'The School Fair', pic: '🎪', text: ['Every year, Ana\'s school has a fair. This year, Ana\'s class made cookies to sell. Ana made fifty chocolate cookies with her mom.', 'At the fair, there were games, music and a big bouncy castle. Ana sold all of her cookies before lunch!', 'The class used the money to buy new books for the library. Ana felt proud. "Next year, I will make one hundred cookies," she said.'],
    q: [['What did Ana\'s class make?', 'cookies', ['cakes', 'hats']], ['When did Ana sell all her cookies?', 'before lunch', ['at night', 'after school']]],
    s: [['What was at the fair?', [['games', 'music', 'castle']], 'There were games, music and a bouncy castle.', 1], ['What did the class buy with the money?', [['books']], 'They bought new books for the library.', 1]],
    me: 'What would you like to sell at a school fair? Why?', meEx: 'I would like to sell cookies because everyone loves them.' },
];
// the finals essay's topic is tied to the Journeys stories (Test Scope)
const TOPICS3 = ['My Own Big Invention (like Aleck)', 'A Puppet Show I Would Make', 'If I Had a Helper Dog', 'A New Ending for Anansi', 'If I Were the Umpire', 'The Day I Told the Truth (like Little Mud-Face)'];
// present progressive positive (Lesson 10): am / is / are + -ing
const PROG = [['Dash', 'run', 'running', 'across the sand.'], ['I', 'read', 'reading', 'a book.'], ['They', 'swim', 'swimming', 'in the pond.'], ['Tops', 'eat', 'eating', 'leaves.'], ['We', 'make', 'making', 'a sand castle.'], ['She', 'write', 'writing', 'a letter.'], ['The baby dinos', 'sit', 'sitting', 'in the nest.'], ['Grandpa', 'ride', 'riding', 'his bike.']];
const BE = w => w === 'I' ? 'am' : /^(They|We|You|The baby dinos)$/.test(w) ? 'are' : 'is';
const OFTEN = [['He', 'eats bugs. (not at any time)', 'never', 'always'], ['Lemon', 'brushes his teeth at night. (every night)', 'always', 'never'], ['She', 'plays outside. (some days)', 'sometimes', 'always'], ['They', 'eat rice for lunch. (most days)', 'usually', 'never']];
const TOPICS = ['My Favorite Teacher', 'My Best Friend', 'My Favorite Animal', 'The Best Day of My Life', 'My Favorite Food', 'If I Had a Pet Dinosaur', 'My Weekend', 'My Favorite Place'];

export function englishPaper(miss) {
  const ch = (pool, n, key) => choose(pool, n, key, miss);
  // vocabulary first, so the spelling words are different
  const picW = ch(REG.filter(W => PICS.has(W.w) || EMO[W.w]), 3, W => 'vp:' + W.w), used = new Set(picW.map(W => W.w));
  const defW = ch(REG.filter(W => !used.has(W.w) && W.mean.length < 60), 3, W => 'vd:' + W.w); defW.forEach(W => used.add(W.w));
  const gapW = ch(REG.filter(W => !used.has(W.w) && W.sents.some(s => (s.match(/___/g) || []).length === 1 && !s.startsWith('___'))), 4, W => 'va:' + W.w); gapW.forEach(W => used.add(W.w));
  const decoy = shuffle(REG.filter(W => !used.has(W.w))).slice(0, 2); decoy.forEach(W => used.add(W.w));
  const ownW = shuffle(REG.filter(W => !used.has(W.w) && !W.w.includes('-'))).slice(0, 6); ownW.forEach(W => used.add(W.w));
  const spell = ch(SPW, 10, W => 'sp:' + W.w);
  const pats = []; for (const p of ch(patternPool(), 40, p => p.key)) if (pats.length < 2 && !pats.some(q => q.w === p.w) && !used.has(p.w)) pats.push(p);

  // grammar
  const art = shuffle(ART).slice(0, 1), oft = pick(OFTEN), prog = shuffle(PROG).slice(0, 3), cn = Math.random() < .5 ? [pick(COUNTN), 'count'] : [pick(NONC), 'noncount'], ia = pick(ISARE), mm = pick(MANYMUCH);
  const gA = [
    ...art.map(([a, b, x]) => ({ key: 'ga:' + a + b, scroll: 'g6', segs: [a + ' ', C(['a', 'an'], x), ' ' + b] })),
    { key: 'gc:' + cn[0], scroll: 'g6', segs: [`"${cn[0]}" is a `, C(['count', 'noncount'], cn[1]), ' noun.'] },
    { key: 'gi:' + ia[1], scroll: 'g6', segs: [ia[0] + ' ', C(['is', 'are'], ia[2]), ' ' + ia[1]] },
    { key: 'gm:' + mm[1], scroll: 'g7', segs: [mm[0] + ' ', C(['many', 'much'], mm[2]), ' ' + mm[1]] },
    { key: 'go:' + oft[2], scroll: 'g9', segs: [oft[0] + ' ', C(shuffle([oft[2], oft[3]]), oft[2]), ' ' + oft[1]] }];
  const useIng = Math.random() < .5, tbl = useIng ? shuffle(ING).slice(0, 5) : shuffle(PLURAL).slice(0, 5), leftGap = new Set(shuffle([0, 1, 2, 3, 4]).slice(0, 2));
  const para = pick(PARA.filter(p => !(useIng && p.id === 'ing')));
  const negs = shuffle(NEGS()).slice(0, 2), qs = shuffle(QS).slice(0, 2), how = shuffle(HOW).slice(0, 2);

  // Journeys: five of the six stories; one is three true/false questions, the others two questions for 4 points
  const lessons = shuffle(Object.keys(TITLES)).slice(0, 5).sort((a, b) => +a.slice(1) - +b.slice(1)), tfAt = (Math.random() * 5) | 0;
  const journeys = lessons.map((tp, n) => {
    const Q = storyQs(tp);
    if (n === tfAt && Q.tf.length >= 3) { const picks = []; for (const x of ch(Q.tf, 12, x => x.key)) if (!picks.some(p => p.i === x.i) && picks.length < 3) picks.push(x);
      return { tp, name: TITLES[tp], ins: '(Circle True or False)', pts: 3, table: 1, items: picks.map(x => ({ key: x.key, segs: [x.v.q, C(['True', 'False'], x.v.a, 1, { tf: 1 })] })) }; }
    const fmt = pick(Q.sent.length ? ['sc', 'sc', 'ccc'] : ['ccc']), its = [], usedI = new Set();
    for (const f of fmt) { const pool = f === 's' ? Q.sent : Q.circ; const x = ch(pool.filter(p => !usedI.has(p.i)), 1, p => p.key)[0]; if (!x) continue; usedI.add(x.i);
      its.push(f === 's' ? { key: x.key, segs: [x.v.q, { br: 1 }, sentFrom(x, 2)] } : { key: x.key, segs: [x.v.q + ' (circle one)', { br: 1 }, C(shuffle(x.v.o.slice()), x.v.a, 1, { abc: 1 })] }); }
    return { tp, name: TITLES[tp], ins: fmt.includes('s') ? 'Answer in sentences.' : '(Circle your answer)', pts: 3, items: its };
  });
  const R = ch(READ, 1, r => 'rd:' + r.title)[0];

  return [
    { part: 'Spelling', scroll: 'sp8', ins: 'Listen. Write the spelling word. Tap 🔊 to hear it again.', pts: 10, cols: 2,
      items: spell.map(W => ({ key: 'sp:' + W.w, scroll: W.sc, segs: [{ say: spellSay(W.w) }, B(W.w === 'March' ? ['March', 'march'] : W.w, 1, 190)] })) },
    { part: 'Sentence Patterns', scroll: 'words', ins: 'Put the words in order. Write the sentence.', pts: 4,
      items: pats.map((p, i) => ({ key: p.key, scroll: p.sc, segs: [`${i + 1}. `, { words: scramble(p.t) }, { br: 1 }, EXACT([p.t], 2)] })) },
    { part: 'Vocabulary', scroll: 'words', sub: 'A. Write the vocabulary word that completes each sentence.', pts: 4, bank: shuffle([...gapW, ...decoy].map(W => W.w)),
      items: gapW.map(W => { const s = pick(W.sents.filter(x => (x.match(/___/g) || []).length === 1 && !x.startsWith('___'))), [a, b] = s.split('___'); return { key: 'va:' + W.w, scroll: WS(W), segs: [a, B(W.w, 1, 150), b] }; }) },
    { scroll: 'words', sub: 'B. Write the vocabulary word that best matches the picture or definition.', pts: 6, bank: shuffle([...picW, ...defW].map(W => W.w)), cols: 3,
      items: [...picW.map(W => ({ key: 'vp:' + W.w, scroll: WS(W), pic: 1, segs: [{ pic: EMO[W.w] || '🖼️', img: PICS.has(W.w) ? W.w : null }, { br: 1 }, B(W.w, 1, 150)] })),
        ...defW.map(W => ({ key: 'vd:' + W.w, scroll: WS(W), segs: [B(W.w, 1, 150), ': ' + W.mean[0].toUpperCase() + W.mean.slice(1) + '.'] }))] },
    { scroll: 'own', sub: 'C. Choose 3 of the words below and make your own sentences.', pts: 6, bank: ownW.map(W => W.w), note: 'The computer checks the word, the capital letter and the full stop. A grown-up can change the mark.',
      items: [0, 1, 2].map(i => ({ key: 'vc' + i, segs: [`${i + 1}. `, OWN(ownW.map(W => W.w), 2)] })) },
    { part: 'Grammar', sub: 'A. Circle the correct word.', pts: 5, scroll: 'g6', items: gA },
    { sub: useIng ? 'B. Write the -ing form.' : 'B. Write the plural (more than one).', pts: 5, scroll: useIng ? 'g10' : 'g6',
      head: useIng ? ['Action word', '-ing word'] : ['One', 'More than one'], items: tbl.map(([a, b], i) => ({ key: 'gt:' + a, segs: leftGap.has(i) ? [B(a, 1, 130), b] : [a, B(b, 1, 130)] })) },
    { sub: 'C. ' + para.ins, pts: 5, scroll: { oasis: 'g7', grandpa: 'g8', often: 'g9', ing: 'g10' }[para.id], bank: para.box ? shuffle(para.box.slice()) : null,
      items: [{ key: 'gp:' + para.id, segs: para.t.map(x => typeof x === 'number' ? B(para.box ? para.box[x] : para.ans[x], 1, 120) : x), prose: 1 }] },
    { sub: 'D. Change the sentences into negative sentences.', ex: 'There is some milk.  →  There isn\'t any milk.', pts: 4, scroll: 'g8',
      items: negs.map(([pos, neg], i) => ({ key: 'gn:' + pos, segs: [`${i + 1}. ${pos}  →`, { br: 1 }, EXACT(neg, 2)] })) },
    { sub: 'E. Circle the correct word. Write the short answer.', pts: 4, scroll: 'g8',
      items: qs.map(([n, isAre], i) => { const yes = Math.random() < .5, sh = yes ? isAre.toLowerCase() : isAre === 'Is' ? 'isn\'t' : 'aren\'t';
        return { key: 'ge:' + n, segs: [`${i + 1}. Q: `, C(['Is', 'Are'], isAre), ` there any ${n}?  A: ${yes ? 'Yes' : 'No'}, there `, B(yes ? sh : [sh, isAre === 'Is' ? 'is not' : 'are not'], 1, 90), yes ? ' some.' : ' any.'] }; }) },
    { sub: 'F. Circle and fill in the blanks.', pts: 4, scroll: 'g8',
      items: how.map(([n, mm2, ia2, ans], i) => ({ key: 'gh:' + n, segs: [`${i + 1}. Q: How `, C(['much', 'many'], mm2), ` ${n} `, B(ia2, 1, 70), ' there?  A: ' + ans] })) },
    { sub: 'G. Use am, is or are and the -ing form of the word in ( ).', ex: 'Dash ___ (run).  →  Dash is running.', pts: 3, scroll: 'g10',
      items: prog.map(([w, v, ing, end], i) => ({ key: 'gg:' + w + v, segs: [`${i + 1}. ${w} `, B([`${BE(w)} ${ing}`, `${BE(w)}${ing}`], 1, 170), ` (${v}) ${end}`] })) },
    { part: 'Journeys', sub: 'Answer the questions about the JOURNEYS stories.', pts: 0, items: [] },
    ...journeys.map(j => ({ story: j.name, ins: j.ins, pts: j.pts, items: j.items, table: j.table, scroll: 's' + j.tp })),
    { part: 'Unseen Reading Comprehension', scroll: 'unseen', sub: 'Read and answer the following questions in sentences.', pts: 10, passage: R,
      items: [
        ...R.q.map(([q, a, o], i) => ({ key: `rd:${R.title}:${i}`, segs: [`${i + 1}. ${q}`, { br: 1 }, C(shuffle([a, ...o]), a, 2, { abc: 1 })] })),
        ...R.s.map(([q, keys, model, need], i) => ({ key: `rd:${R.title}:s${i}`, segs: [`${i + 3}. ${q} (sentence)`, { br: 1 }, SENT({ keys, model, pts: 2, need: 1, some: need })] })),
        { key: `rd:${R.title}:me`, segs: [`5. ${R.me} (sentence)`, { br: 1 }, SENT({ open: 1, model: 'Any answer with a reason, for example: ' + (R.meEx || 'I would like a dog because dogs are loyal.'), pts: 2 })] }] },
    { part: 'Writing', sub: 'Choose 1 topic and write a 3-paragraph essay.', pts: 15, essay: shuffle(TOPICS3).slice(0, 2), scroll: 'essay', items: [{ key: 'wr', segs: [{ essay: 1, three: 1, pts: 15 }] }] },
  ];
}
