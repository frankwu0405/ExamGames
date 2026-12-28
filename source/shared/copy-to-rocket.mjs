// Copies source/shared/exam-print.js into Rocket Base's test page (Seven/test/index.html), which has no build step.
// node source/shared/copy-to-rocket.mjs [page]   (default Seven/test/index.html)
import { readFileSync, writeFileSync } from 'fs';
const here = new URL('.', import.meta.url).pathname, page = process.argv[2] || here + '../../Seven/test/index.html';
const A = '/* EXAM PRINT (shared copy) start: copied from source/shared/exam-print.js, do not edit here */', Z = '/* EXAM PRINT (shared copy) end */';
const lib = readFileSync(here + 'exam-print.js', 'utf8').replace(/^export const ExamPrint/m, 'var ExamPrint').replace(/<\/script/gi, '<\\/script');
let html = readFileSync(page, 'utf8');
if (html.includes(A)) html = html.slice(0, html.indexOf(A)) + A + '\n' + lib + Z + html.slice(html.indexOf(Z) + Z.length);
else { const at = html.indexOf('const MOCK = (() => {'); if (at < 0) throw new Error('Star Academy not found'); html = html.slice(0, at) + A + '\n' + lib + Z + '\n' + html.slice(at); }
writeFileSync(page, html); console.log('copied ExamPrint into', page);
