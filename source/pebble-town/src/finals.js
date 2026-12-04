// FINALS SCOPE — what the old buildings (now "stations") practise after the midterm: Lessons 10 onward.
// Midterm lessons (1–7) stay on a small "Midterm shelf" in each station but are no longer the main menu.
import { SPELL } from './wordbridge.js';
import { LESSONS } from './lessons.js';

export const FINAL_LESSONS = [10, 11, 12, 13];
const L10_11 = SPELL.map((s, i) => ({ ...s, L: i < 10 ? 10 : 11 }));
export const FINAL_SPELL = [...L10_11, ...[12, 13].flatMap(L => LESSONS[L].spell.map(s => ({ ...s, L })))];
export const FINAL_SOUNDS = { 10: 'Blends and long vowels', 11: 'Adding s and es', 12: 'ai and ay', 13: 'ee and ea' };
export const finalWordsOf = L => FINAL_SPELL.filter(s => s.L === L);
