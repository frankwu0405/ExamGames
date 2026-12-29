// FINALS SCOPE — what the stations practise after the midterm: Lessons 10 and 11 (built before the kit) + every
// lesson block in lessons.js. Midterm lessons (1–7) stay on each station's "Midterm shelf".
import { SPELL, FILL } from './wordbridge.js';
import { LESSONS } from './lessons.js';

const KIT = Object.keys(LESSONS).map(Number).sort((a, b) => a - b);
// Dec 29: Lessons 8, 9, 14 and 15 from her class sheets (202R, regular level), word for word: spelling words, vocabulary words
// and weekly sentences. The ctx lines (said aloud with a spelling word) are ours; the vocabulary sentences are the sheet's.
// Lesson 15 is a review week: its spelling words all come from earlier lessons, so they are listed once and tagged with both.
const SHEET = {
  8: { spell: [['add', '➕', 'Can you ___ two and three?'], ['kick', '⚽', 'I ___ the ball.'], ['black', '🐈‍⬛', 'The cat is ___.'], ['rock', '🪨', 'I sit on a big ___.'],
      ['class', '🏫', 'Our ___ has a fun teacher.'], ['spell', '🔤', 'Can you ___ your name?'], ['dress', '👗', 'She has a red ___.'], ['stuck', '🚗', 'The car is ___ in the mud.'],
      ['full', '🥛', 'My cup is ___.'], ['trick', '🎩', 'The dog can do a ___.']],
    fill: [['Please put your books ___.', 'away'], ['The babies ___ because they are hungry.', 'cry'], ['My sister gave a pen to ___ friend.', 'her'],
      ['How many cookies are ___?', 'left'], ['___ can take care of animals.', 'people']] },
  9: { spell: [['chase', '🐕', 'Dogs ___ cats.'], ['such', '☀️', 'It is ___ a hot day!'], ['chest', '🧰', 'The gold is in a ___.'], ['these', '👟', 'Are ___ your shoes?'],
      ['flash', '⚡', 'I saw a ___ of light.'], ['thin', '📏', 'The paper is very ___.'], ['push', '🛒', 'Please ___ the door.'], ['while', '⏳', 'I read a book ___ I wait.'],
      ['shine', '☀️', 'The stars ___ at night.'], ['white', '⚪', 'Snow is ___.']],
    fill: [['She wears a ___ dress to the party.', 'beautiful'], ['Ben ___ in the cold wind.', 'shivers'], ['The ___ swims in the pond.', 'swan'],
      ['She ___ the ball to her friend.', 'throws'], ['I wear a ___ jacket.', 'warm']], pics: { swan: '🦢' } },
  14: { spell: [['both', '👐', 'I use ___ hands.'], ['know', '💡', 'I ___ the answer.'], ['coach', '🧢', 'Our ___ helps the team.'], ['loaf', '🍞', 'Mom buys a ___ of bread.'],
      ['float', '🛟', 'A leaf can ___ on water.'], ['most', '🏆', 'She has the ___ stickers.'], ['flow', '🌊', 'Rivers ___ to the sea.'], ['soap', '🧼', 'Wash your hands with ___.'],
      ['goat', '🐐', 'The ___ eats grass.'], ['throw', '🥎', 'I can ___ the ball far.']],
    fill: [['The water feels very ___ today.', 'cold'], ['The bees live in a ___.', 'beehive'], ['The ___ runs across the field.', 'horse'],
      ['The chickens sleep on the ___.', 'roost'], ['___ is sitting beside you today?', 'who']], pics: { beehive: '🐝', horse: '🐴' } },
  15: { review: ['away', 'names', 'float', 'stain', 'flow', 'weave', 'grapes', 'wheel', 'loaf', 'wishes'],
    fill: [['My homework is finally ___ today!', 'done'], ['I ___ the ball very hard.', 'kick'], ['The cat sat in the ___.', 'middle'],
      ['We play ___ after school.', 'soccer'], ['___ read books every afternoon.', 'we']], pics: { soccer: '⚽' } },
};
export const FINAL_LESSONS = [8, 9, 10, 11, ...KIT, 14, 15];
const L10_11 = SPELL.map((s, i) => ({ ...s, L: i < 10 ? 10 : 11 }));
const sheetSpell = L => (SHEET[L].spell || []).map(([w, pic, ctx]) => ({ w, pic, ctx, L }));
// one entry per word (the exam never asks a word twice); Ls lists every lesson the word is on
const allSpell = [...sheetSpell(8), ...sheetSpell(9), ...L10_11, ...KIT.flatMap(L => LESSONS[L].spell.map(s => ({ ...s, L }))), ...sheetSpell(14)];
export const FINAL_SPELL = [];
for (const s of allSpell) { const x = FINAL_SPELL.find(y => y.w === s.w); if (x) x.Ls.push(s.L); else FINAL_SPELL.push({ ...s, Ls: [s.L] }); }
for (const w of SHEET[15].review) { const x = FINAL_SPELL.find(y => y.w === w); if (x && !x.Ls.includes(15)) x.Ls.push(15); }
export const spellOf = L => FINAL_SPELL.filter(s => s.Ls.includes(L));
export const FINAL_SOUNDS = { 8: '', 9: '', 10: 'Blends and long vowels', 11: 'Adding s and es', ...Object.fromEntries(KIT.map(L => [L, LESSONS[L].sound || LESSONS[L].phonics.name])), 14: '', 15: 'Review' };
export const finalWordsOf = spellOf;
// vocab words with their weekly sentence (___ marks the word) and, where honest, a picture
const PICS_10_11 = { heat: '🔥', idea: '💡', cool: '🧊', invite: '💌', pool: '🏊', uncle: '👨' };
const sheetFill = L => SHEET[L].fill.map(([t, w]) => ({ w, t, L, e: (SHEET[L].pics || {})[w] }));
export const FINAL_VOCAB = [
  ...sheetFill(8), ...sheetFill(9),
  ...FILL.map(([t, w], i) => ({ w, t, L: i < 5 ? 10 : 11, e: PICS_10_11[w] })),
  ...KIT.flatMap(L => LESSONS[L].fill.map(([t, w]) => ({ w, t, L, e: (LESSONS[L].pics || {})[w] }))),
  ...sheetFill(14), ...sheetFill(15),
];
const cap1 = t => t.charAt(0).toUpperCase() + t.slice(1);
export const PICTURE_VOCAB = FINAL_VOCAB.filter(v => v.e);
export const FINAL_SENTENCES = FINAL_VOCAB.map(v => ({ t: cap1(v.t.replace('___', v.w)), L: v.L }));
export const BRIDGE_SENTENCES = FINAL_VOCAB.map((v, i) => ({ id: `f${v.L}:${i}`, t: cap1(v.t.replace('___', v.w)), L: v.L, b: v.t.startsWith('___') ? cap1(v.w) : v.w, F: 1 }));
// one grammar machine per kit lesson
export const KIT_GRAMMAR = KIT.map(L => ({ L, ...LESSONS[L].grammar }));
