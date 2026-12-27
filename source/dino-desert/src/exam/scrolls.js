// THE KING'S TORN SCROLLS (Frank's exam-alignment plan, 27 Dec): the study hub. The King tore up Old Quill's scrolls, so her tent
// wall holds them torn, one per finals topic. Each scroll is a short picture page with the key facts; Lemon mends it by reading it
// and passing a 3-question check, and it is taped back on the wall. A section he lost points on points to its scroll.
// Facts for the stories and for science are the true sentences in finals.js, so the scrolls say what the papers ask.
import { FINALS, TOPIC, WORDS } from '../finals.js';
import { C } from './kit.js';

const facts = (tps, n) => FINALS.filter(it => tps.includes(it.tp)).flatMap(it => { const t = it.vs.find(v => typeof v !== 'function' && v.k === 'tf' && v.a === 'True'); return t ? [t.q] : []; }).slice(0, n);
const WORD = Object.fromEntries(Object.values(WORDS).flat().map(([w, mean]) => [w, mean]));

export const SCROLLS = [
  ...[['L9', '🎭'], ['L10', '💡'], ['L11', '⚾'], ['L12', '🕷️'], ['L13', '🧒'], ['L14', '🐕']].map(([tp, icon]) => ({ id: 's' + tp, sub: 'en', icon, name: TOPIC[tp], kind: 'Journeys story', facts: () => facts([tp], 7) })),
  { id: 'words', sub: 'en', icon: '🔤', name: 'Lesson 9–14 words', kind: 'Words', pics: ['shadow', 'footsteps', 'fraction', 'advice', 'scowled', 'tugged', 'tribe', 'bowstring', 'umpire', 'lounge'],
    caption: k => `${k}: ${WORD[k] || ''}`, lines: ['Say each word, spell it, then use it in a sentence of your own.', 'A word box sentence needs a capital letter and a full stop.'] },
  { id: 'g6', sub: 'en', icon: '🅰️', name: 'Nouns, a and an, is and are', kind: 'Grammar, Lesson 6',
    lines: ['a + a consonant sound: a dino, a tent, a bike.', 'an + a vowel sound (a, e, i, o, u): an egg, an apple, an hour.', 'Count nouns can be counted: one egg, two eggs.', 'Noncount nouns can\u2019t be counted: water, sand, milk.', 'One thing: is. More than one: are. The egg is big. The eggs are big.'] },
  { id: 'g7', sub: 'en', icon: '🥚', name: 'Many, much, a lot of', kind: 'Grammar, Lesson 7',
    lines: ['many + things you can count: many eggs, many friends.', 'much + things you can\u2019t count: much water, much sand.', 'a lot of goes with both: a lot of eggs, a lot of water.'] },
  { id: 'g8', sub: 'en', icon: '❓', name: 'Some, any, how much, how many', kind: 'Grammar, Lesson 8',
    lines: ['some in yes sentences: There is some milk.', 'any in no sentences: There isn\u2019t any milk.', 'any in questions: Is there any milk? Yes, there is. / No, there isn\u2019t.', 'How many + count nouns: How many eggs are there?', 'How much + noncount nouns: How much water is there?'] },
  { id: 'g9', sub: 'en', icon: '📅', name: 'How often', kind: 'Grammar, Lesson 9',
    lines: ['always (every time) → usually → sometimes → never (not at any time)', 'It goes before the action word: Dash always eats leaves.', 'It goes after am, is, are: Tops is never late.'] },
  { id: 'g10', sub: 'en', icon: '🏃', name: 'Am, is, are + -ing', kind: 'Grammar, Lesson 10',
    lines: ['Happening right now: am / is / are + the -ing word.', 'I am reading. Dash is running. They are swimming.', 'Most words add -ing: read → reading, eat → eating.', 'Silent e goes away: make → making, ride → riding.', 'Short words double the last letter: swim → swimming, sit → sitting, run → running.'] },
  { id: 'essay', sub: 'en', icon: '✍️', name: 'The 3-paragraph essay', kind: 'Writing',
    lines: ['A Title, and the date at the top.', 'Paragraph 1: B a hook (a question or a surprise), then C the topic sentence (what the essay is about).', 'Paragraph 2: D detail 1 and E detail 2, each with an example or a little story.', 'Paragraph 3: F the concluding sentence (say your idea again), then G an ending sentence.', 'Check every capital letter and full stop. Check your spelling!'],
    quiz: () => [
      ['Which comes first in paragraph 1?', ['the hook', 'the ending sentence'], 'the hook'], ['The topic sentence tells…', ['what the essay is about', 'the date'], 'what the essay is about'],
      ['Paragraph 2 has…', ['the details', 'the title'], 'the details'], ['Paragraph 3 ends with…', ['the ending sentence', 'the hook'], 'the ending sentence'],
      ['A good hook can be…', ['a question', 'a list of words'], 'a question'], ['Every sentence starts with…', ['a capital letter', 'a full stop'], 'a capital letter']] },
  { id: 'unseen', sub: 'en', icon: '🔎', name: 'Reading a new story', kind: 'Unseen reading',
    lines: ['Read the questions first, so you know what to look for.', 'Find the key word of the question in the story.', 'Answer in a whole sentence, using the words of the question.', 'Check: capital letter, full stop, right spelling.'],
    passage: 'Kip the crab lives under a big rock by the sea. Every morning, he looks for food on the sand. One day, a big wave took his rock away! Kip was sad. Then he found an empty shell, and he made it his new home.',
    quiz: () => [['Where does Kip live at first?', ['under a big rock', 'in a tree'], 'under a big rock'], ['What does Kip do every morning?', ['he looks for food', 'he sleeps'], 'he looks for food'],
      ['What took Kip\u2019s rock away?', ['a big wave', 'a bird'], 'a big wave'], ['What is Kip\u2019s new home?', ['an empty shell', 'a box'], 'an empty shell'], ['How did Kip feel when his rock was gone?', ['sad', 'happy'], 'sad']] },
  { id: 'food', sub: 'sci', icon: '🥕', name: 'Food, nutrients and teeth', kind: 'Science, Unit 3',
    pics: ['rice-and-corn', 'meat-and-eggs', 'milk-and-spinach', 'carrots', 'butter', 'teeth'], caption: k => ({ 'rice-and-corn': 'carbohydrates: energy', 'meat-and-eggs': 'proteins: growing', 'milk-and-spinach': 'calcium: bones and teeth', carrots: 'vitamins', butter: 'fats: a little is enough', teeth: 'our teeth' })[k] || k,
    facts: () => facts(['sci1', 'sci2', 'sci3'], 8) },
  { id: 'animals', sub: 'sci', icon: '🐾', name: 'Animals', kind: 'Science, Chapter 6',
    pics: ['rabbit', 'snake', 'bat', 'seal', 'earthworm', 'monkey', 'blue-tang', 'squirrel'], caption: k => ({ rabbit: 'A rabbit hops.', snake: 'A snake slithers.', bat: 'A bat flies.', seal: 'A seal swims.', earthworm: 'An earthworm crawls.', monkey: 'A monkey swings.', 'blue-tang': 'A blue tang swims.', squirrel: 'A squirrel climbs.' })[k] || k, facts: () => facts(['sci4', 'sci5', 'sci6'], 8) },
  { id: 'm3', sub: 'ma', icon: '✖️', name: 'Times tables and fact families', kind: 'Maths, Chapter 3',
    lines: ['Tables 2 to 10 work both ways: 6 × 7 = 42 and 7 × 6 = 42.', 'A fact family uses 3 numbers: 3, 8, 24 → 3 × 8 = 24, 8 × 3 = 24, 24 ÷ 3 = 8, 24 ÷ 8 = 3.', 'Bar model: the parts are equal. How many in each × how many parts = the whole.', 'Word problems: Story, Equation, Calculation, then the answer with its unit (8 eggs, not just 8).'] },
  { id: 'm4', sub: 'ma', icon: '➗', name: '× and ÷ by one digit', kind: 'Maths, Chapter 4',
    lines: ['Any number × 0 = 0. Any number × 1 = the same number.', 'Column ×: ones first. 47 × 3: 7 × 3 = 21, write 1, carry 2. 4 × 3 = 12, + 2 = 14. So 141.', '÷ with a remainder: 47 ÷ 5 = 9 R 2, because 5 × 9 = 45 and 2 are left.', 'Odd numbers end in 1, 3, 5, 7, 9. Even numbers end in 0, 2, 4, 6, 8.', 'Estimate: round to the nearest ten first. 48 × 3 is about 50 × 3 = 150.', 'Two steps: work out step 1, then use that answer in step 2.'] },
  { id: 'm6', sub: 'ma', icon: '🧠', name: 'Maths in your head', kind: 'Maths, Chapter 6',
    lines: ['Pairs to 100: 37 + 63 = 100. The ones make 10, the tens make 90.', 'Pairs to 1,000: 350 + 650 = 1,000.', 'Add or take away tens or hundreds: only that digit changes. 452 + 30 = 482.', 'Double 36: double 30 is 60, double 6 is 12. 60 + 12 = 72.', 'Half of 148: half of 100 is 50, half of 48 is 24. 50 + 24 = 74.'] },
];
export const scrollById = id => SCROLLS.find(s => s.id === id);
export const quizItems = S => S.quiz ? S.quiz().map(([q, o, a]) => ({ key: 'q:' + q, segs: [q, { br: 1 }, C(o.slice().sort(() => Math.random() - .5), a, 1, { abc: 1 })] })) : null;
