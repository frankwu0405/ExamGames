// FINALS SCOPE — what the old buildings (now "stations") practise after the midterm: Lessons 10 onward.
// Midterm lessons (1–7) stay on a small "Midterm shelf" in each station but are no longer the main menu.
import { SPELL, FILL } from './wordbridge.js';
import { LESSONS } from './lessons.js';

export const FINAL_LESSONS = [10, 11, 12, 13];
const L10_11 = SPELL.map((s, i) => ({ ...s, L: i < 10 ? 10 : 11 }));
export const FINAL_SPELL = [...L10_11, ...[12, 13].flatMap(L => LESSONS[L].spell.map(s => ({ ...s, L })))];
export const FINAL_SOUNDS = { 10: 'Blends and long vowels', 11: 'Adding s and es', 12: 'ai and ay', 13: 'ee and ea' };
export const finalWordsOf = L => FINAL_SPELL.filter(s => s.L === L);

// vocab words with a picture and their weekly sentence (___ marks the word)
const EMO = { heat: '🔥', idea: '💡', place: '📍', stay: '🏠', things: '🧸', another: '🍪', cool: '🧊', invite: '💌', pool: '🏊', uncle: '👨',
  beach: '🏖️', day: '🌞', family: '👨‍👩‍👧', laugh: '😂', special: '⭐', baseball: '⚾', crash: '💥', crashes: '💥', hike: '🥾', quick: '⚡', tree: '🌳' };
export const FINAL_VOCAB = [
  ...FILL.map(([t, w], i) => ({ w, t, L: i < 5 ? 10 : 11, e: EMO[w] })),
  ...[12, 13].flatMap(L => LESSONS[L].fill.map(([t, w]) => ({ w, t, L, e: EMO[w] }))),
];
export const FINAL_SENTENCES = FINAL_VOCAB.map(v => ({ t: v.t.replace('___', v.w), L: v.L }));

// words a picture can show honestly (abstract words are practised in sentences only)
const ABSTRACT = ['another', 'stay', 'things', 'place', 'special', 'quick'];
export const PICTURE_VOCAB = FINAL_VOCAB.filter(v => !ABSTRACT.includes(v.w));

// the weekly sentences in the shape the Bridge uses ({ id, t, L, b = the bold word })
export const BRIDGE_SENTENCES = FINAL_VOCAB.map((v, i) => ({ id: `f${v.L}:${i}`, t: v.t.replace('___', v.w), L: v.L, b: v.w, F: 1 }));
