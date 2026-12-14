// PLACEHOLDER questions, one small set per kind, until Lemon's finals units and word lists arrive.
// u = which unit (stop) it belongs to. Every item has a hard version, as the Underworld bank does.
// To add the real finals: replace this list with one block per unit, same shape.
export const UNITS = {
  sample1: 'Sample unit 1 (placeholder)',
  sample2: 'Sample unit 2 (placeholder)',
  sample3: 'Sample unit 3 (placeholder)',
};
export const BANK = [
  // ---- choose
  { u: 'sample1', s: 'Math', k: 'choice', q: 'Round 467 to the nearest ten.', a: '470', o: ['460', '470', '500'], hint: 'Look at the ones: 7 is 5 or more, so round up.',
    hard: { k: 'choice', q: 'Round 4,651 to the nearest hundred.', a: '4,700', o: ['4,600', '4,700', '4,650', '5,000'], hint: 'Look at the tens: 5 or more rounds the hundreds up.' } },
  { u: 'sample2', s: 'Science', k: 'choice', q: 'Which sense organ helps you smell?', a: 'nose', o: ['ear', 'nose', 'skin'], hint: 'Sniff, sniff!',
    hard: { k: 'choice', q: 'Which part of a plant takes in water from the soil?', a: 'roots', o: ['leaves', 'roots', 'flower', 'seeds'], hint: 'It grows under the ground.' } },
  { u: 'sample3', s: 'Grammar', k: 'choice', q: '___ she like pizza?', a: 'Does', o: ['Do', 'Does', 'Is'], hint: 'She, he and it take “does”.',
    hard: { k: 'choice', q: 'Which sentence is right?', a: 'He doesn’t have a pet.', o: ['He don’t have a pet.', 'He doesn’t have a pet.', 'He doesn’t has a pet.', 'He not have a pet.'], hint: 'After “doesn’t”, use the plain verb: have.' } },
  // ---- true / false
  { u: 'sample1', s: 'Math', k: 'tf', q: '9 × 3 = 27', a: 'True',
    hard: { k: 'tf', q: '6 × 7 is the same as 7 × 6, and both are 43.', a: 'False', hint: '6 × 7 = 42.' } },
  { u: 'sample2', s: 'Science', k: 'tf', q: 'A magnet pulls on iron.', a: 'True',
    hard: { k: 'tf', q: 'A magnet pulls on a plastic spoon.', a: 'False', hint: 'Magnets pull on iron and steel, not plastic.' } },
  // ---- number (keypad)
  { u: 'sample1', s: 'Math', k: 'num', q: '308 + 245 = ?', a: '553', hint: 'Add the ones first: 8 + 5 = 13.',
    hard: { k: 'num', q: '702 − 358 = ?', a: '344', hint: 'Borrow from the hundreds.' } },
  { u: 'sample3', s: 'Math', k: 'num', q: 'Dash has 4 bags with 6 bones in each. How many bones?', a: '24',
    hard: { k: 'num', q: 'Tops has 45 leaves and shares them equally with 5 friends (not himself). How many does each friend get?', a: '9' } },
  // ---- type the word
  { u: 'sample2', s: 'Spelling', k: 'type', q: 'Type the word: a big animal that lived long ago, like a T. rex.', a: 'dinosaur',
    hard: { k: 'type', q: 'Type the opposite of “dangerous”.', a: 'safe' } },
  { u: 'sample3', s: 'Vocab', k: 'type', q: 'Type the word that means “very big”: h _ _ e', a: 'huge',
    hard: { k: 'type', q: 'Type the word that means “very, very big” (8 letters, starts with “e”).', a: 'enormous' } },
  // ---- letter tiles
  { u: 'sample1', s: 'Spelling', k: 'tiles', q: 'Spell it: the hot, dry place with lots of sand.', a: 'desert', x: '',
    hard: { k: 'tiles', q: 'Spell it: the hot, dry place with lots of sand.', a: 'desert', x: 'sza' } },
  { u: 'sample2', s: 'Spelling', k: 'tiles', q: 'Spell it: a king wears one on his head.', a: 'crown', x: '',
    hard: { k: 'tiles', q: 'Spell it: the place where a king lives.', a: 'palace', x: 'sle' } },
  // ---- put in order
  { u: 'sample2', s: 'Science', k: 'order', q: 'Put a dino’s life in order.', a: ['egg', 'hatchling', 'adult'],
    hard: { k: 'order', q: 'Put a plant’s life in order.', a: ['seed', 'sprout', 'young plant', 'flower', 'fruit'] } },
  { u: 'sample1', s: 'Math', k: 'order', q: 'Smallest to biggest.', a: ['89', '198', '891'],
    hard: { k: 'order', q: 'Smallest to biggest.', a: ['1,089', '1,098', '1,809', '1,890'] } },
  // ---- match
  { u: 'sample3', s: 'Vocab', k: 'match', q: 'Match each word to its opposite.', pairs: [['hot', 'cold'], ['big', 'small'], ['fast', 'slow']],
    hard: { k: 'match', q: 'Match each word to its opposite.', pairs: [['brave', 'scared'], ['ancient', 'new'], ['narrow', 'wide'], ['empty', 'full']] } },
  { u: 'sample1', s: 'Math', k: 'match', q: 'Match each sum to its answer.', pairs: [['3 × 4', '12'], ['5 × 5', '25'], ['2 × 9', '18']],
    hard: { k: 'match', q: 'Match each sum to its answer.', pairs: [['7 × 8', '56'], ['6 × 9', '54'], ['8 × 8', '64'], ['9 × 7', '63']] } },
];
