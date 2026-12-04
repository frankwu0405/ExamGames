// FINALS SCOPE — what the stations practise after the midterm: Lessons 10 and 11 (built before the kit) + every
// lesson block in lessons.js. Midterm lessons (1–7) stay on each station's "Midterm shelf".
import { SPELL, FILL } from './wordbridge.js';
import { LESSONS } from './lessons.js';

const KIT = Object.keys(LESSONS).map(Number).sort((a, b) => a - b);
export const FINAL_LESSONS = [10, 11, ...KIT];
const L10_11 = SPELL.map((s, i) => ({ ...s, L: i < 10 ? 10 : 11 }));
export const FINAL_SPELL = [...L10_11, ...KIT.flatMap(L => LESSONS[L].spell.map(s => ({ ...s, L })))];
export const FINAL_SOUNDS = { 10: 'Blends and long vowels', 11: 'Adding s and es', ...Object.fromEntries(KIT.map(L => [L, LESSONS[L].sound || LESSONS[L].phonics.name])) };
export const finalWordsOf = L => FINAL_SPELL.filter(s => s.L === L);
// vocab words with their weekly sentence (___ marks the word) and, where honest, a picture
const PICS_10_11 = { heat: '🔥', idea: '💡', cool: '🧊', invite: '💌', pool: '🏊', uncle: '👨' };
export const FINAL_VOCAB = [
  ...FILL.map(([t, w], i) => ({ w, t, L: i < 5 ? 10 : 11, e: PICS_10_11[w] })),
  ...KIT.flatMap(L => LESSONS[L].fill.map(([t, w]) => ({ w, t, L, e: (LESSONS[L].pics || {})[w] }))),
];
export const PICTURE_VOCAB = FINAL_VOCAB.filter(v => v.e);
export const FINAL_SENTENCES = FINAL_VOCAB.map(v => ({ t: v.t.replace('___', v.w), L: v.L }));
export const BRIDGE_SENTENCES = FINAL_VOCAB.map((v, i) => ({ id: `f${v.L}:${i}`, t: v.t.replace('___', v.w), L: v.L, b: v.w, F: 1 }));
// one grammar machine per kit lesson
export const KIT_GRAMMAR = KIT.map(L => ({ L, ...LESSONS[L].grammar }));
