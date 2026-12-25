// Old Quill's Maths paper. There are no pages of Lemon's own maths exam yet, so this follows the style of the Grade 4 maths papers
// Frank sent (sections with points each, column work, word problems with an equation, the answer and a unit), with Lemon's finals
// maths: multiplying and dividing 2-digit numbers by 1-digit numbers. 100 points. Every number is new each time.
import { shuffle, pick, ri, B, C } from './kit.js';

function mulPair() { for (;;) { const n = ri(2, 9), a = ri(12, 49); if (a * n <= 450 && a % 10) return [a, n]; } }
function divPair(rem) { for (;;) { const d = ri(2, 9), q = ri(11, 39), r = rem ? ri(1, d - 1) : 0, x = q * d + r; if (x >= 24 && x <= 99) return [x, d, q, r]; } }
const qr = (q, r) => r ? `${q} R ${r}` : String(q);
const col = (a, op, b) => ({ col: [String(a), op + ' ' + b] });
const WORD = [
  // [text, op, unit(s)]
  (a, n) => [`Dash eats ${a} leaves every day. How many leaves does he eat in ${n} days?`, '×', ['leaves', 'leaf']],
  (a, n) => [`There are ${n} nests. Each nest has ${a} eggs. How many eggs are there in all?`, '×', ['eggs', 'egg']],
  (a, n) => [`Grandpa Bronto walks ${a} meters to the pond. He walks there ${n} times. How far does he walk?`, '×', ['meters', 'meter', 'm']],
  (a, n) => [`A box holds ${a} crayons. Lemon has ${n} boxes. How many crayons does he have?`, '×', ['crayons', 'crayon']],
  (a, n) => [`One cage has ${a} bars. The King has ${n} cages. How many bars are there?`, '×', ['bars', 'bar']],
];
const DIV = [
  (x, d) => [`${x} apples are shared equally by ${d} baby dinos. How many apples does each one get?`, ['apples', 'apple']],
  (x, d) => [`Tops puts ${x} stones into ${d} equal piles. How many stones are in each pile?`, ['stones', 'stone']],
  (x, d) => [`${x} children sit in ${d} equal rows. How many children are in each row?`, ['children', 'child']],
  (x, d) => [`Brick has ${x} leaves. He puts them into bags of ${d}. How many bags does he fill?`, ['bags', 'bag']],
];

export function mathsPaper() {
  const facts = Array.from({ length: 10 }, (_, i) => { const a = ri(3, 9), b = ri(3, 9); return i % 2 ? { key: `mf:${a * b}/${a}`, segs: [`${a * b} ÷ ${a} = `, B(b, 1, 70, true)] } : { key: `mf:${a}x${b}`, segs: [`${a} × ${b} = `, B(a * b, 1, 70, true)] }; });
  const muls = Array.from({ length: 6 }, () => mulPair()), divs = shuffle([0, 0, 0, 1, 1, 1]).map(r => divPair(r));
  const miss = Array.from({ length: 6 }, (_, i) => { if (i % 2 === 0) { const [a, n] = mulPair(); return Math.random() < .5 ? { key: 'mm', segs: [B(a, 2, 70, true), ` × ${n} = ${a * n}`] } : { key: 'mm', segs: [`${a} × `, B(n, 2, 60, true), ` = ${a * n}`] }; }
    const [x, d, q] = divPair(false); return Math.random() < .5 ? { key: 'mm', segs: [`${x} ÷ `, B(d, 2, 60, true), ` = ${q}`] } : { key: 'mm', segs: [B(x, 2, 70, true), ` ÷ ${d} = ${q}`] }; });
  const cmp = Array.from({ length: 6 }, () => { const [a, n] = mulPair(), p = a * n, other = p + pick([-10, -3, -1, 0, 1, 4, 10]), s = p > other ? '>' : p < other ? '<' : '=';
    return { key: 'mc', segs: [`${a} × ${n}  `, C(['>', '<', '='], s, 2), `  ${other}`] }; });
  const checks = Array.from({ length: 5 }, () => { const [x, d, q, r] = divPair(Math.random() < .7), wrong = Math.random() < .4, shownR = wrong ? (r + 1) % d : r, shownQ = q;
    const real = shownQ * d + shownR; return { key: 'mk', segs: [`Lemon says ${x} ÷ ${d} = ${qr(shownQ, shownR)}. Check: ${shownQ} × ${d} + ${shownR} = `, B(real, 1, 70, true), '  Is he right? ', C(['Right', 'Wrong'], real === x ? 'Right' : 'Wrong', 1)] }; });
  const words = shuffle([0, 1, 2, 3, 4]).slice(0, 3).map(i => { const [a, n] = mulPair(), [t, op, units] = WORD[i](a, n);
    return { key: 'mw', segs: [t, { br: 1 }, { eq: { op, a, b: n, res: a * n, ans: a * n, units, show: `${a} × ${n} = ${a * n}` }, pts: 4 }] }; })
    .concat(shuffle([0, 1, 2, 3]).slice(0, 2).map(i => { const [x, d, q] = divPair(false), [t, units] = DIV[i](x, d);
      return { key: 'mw', segs: [t, { br: 1 }, { eq: { op: '÷', a: x, b: d, res: q, ans: q, units, show: `${x} ÷ ${d} = ${q}` }, pts: 4 }] }; }));
  return [
    { part: 'SECTION A. Facts', ins: 'Fill in the blanks. (1 point each)', pts: 10, cols: 2, items: facts },
    { part: 'SECTION B. Multiplication', ins: 'Work it out. Write the answer under the line. (3 points each)', pts: 18, cols: 3,
      items: muls.map(([a, n]) => ({ key: 'mb', segs: [col(a, '×', n), B(a * n, 3, 90, true)] })) },
    { part: 'SECTION C. Division', ins: 'Work it out. Write the remainder with R, like 13 R 2. (3 points each)', pts: 18, cols: 2,
      items: divs.map(([x, d, q, r]) => ({ key: 'md', segs: [`${x} ÷ ${d} = `, B([qr(q, r), r ? `${q}R${r}` : String(q)], 3, 110, true)] })) },
    { part: 'SECTION D. Missing Numbers', ins: 'Find the missing number. (2 points each)', pts: 12, cols: 2, items: miss },
    { part: 'SECTION E. Compare', ins: 'Work out the left side. Circle >, < or =. (2 points each)', pts: 12, cols: 2, items: cmp },
    { part: 'SECTION F. Check the Division', ins: 'Multiply and add to check. Then circle Right or Wrong. (2 points each)', pts: 10, items: checks },
    { part: 'SECTION G. Word Problems', ins: 'Write an equation, then the answer with a unit. (4 points each)', pts: 20, items: words },
  ];
}
