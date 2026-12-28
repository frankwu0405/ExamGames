// Old Quill's Maths paper, on the finals Test Scope (Frank, 27 Dec): Ch. 3 Multiplication Tables (tables 2–10, facts both ways,
// fact families, bar-model word problems), Ch. 4 Multiplication and Division (× 0 and × 1, 1- and 2-digit × 1-digit with
// regrouping, estimating, ÷ with remainders, odd and even, 1- and 2-step bar-model problems) and Ch. 6 Mental Strategies
// (pairs to 100 and 1,000, mental + and − with ones, tens and hundreds, doubling 2-digit numbers, halving even numbers to 200).
// Word problems use the school's box: Story, Equation, Calculation, and an answer box with units.
// There are no pages of Lemon's own maths exam yet, so the section layout follows the Grade 4 papers Frank sent. 100 points, new every time.
import { shuffle, pick, ri, B, C } from './kit.js';

const qr = (q, r) => r ? `${q} R ${r}` : String(q);
const col = (a, op, b) => ({ col: [String(a), op + ' ' + b] });
// like Lemon's practice book (Ex. 1.4): 2-digit × 1-digit with regrouping in the ones or the tens, answers up to 3 digits
function mulPair(oneDigit) { for (;;) { const n = ri(2, 9), a = oneDigit ? ri(2, 9) : ri(12, 99); if (oneDigit || (a % 10 && ((a % 10) * n >= 10 || Math.floor(a / 10) * n >= 10))) return [a, n]; } }
// Estimating ÷: the rounded number must share out evenly, so the estimate is a whole number (90 ÷ 3, not 100 ÷ 3)
function estDiv() { for (;;) { const d = ri(2, 9), t = ri(3, 9) * 10, x = t + ri(-4, 4); if (t % d === 0 && x % 10 && near10(x) === t) return [x, d, t]; } }
function divPair(rem) { for (;;) { const d = ri(2, 9), q = ri(11, 39), r = rem ? ri(1, d - 1) : 0, x = q * d + r; if (x >= 24 && x <= 99) return [x, d, q, r]; } }
const near10 = n => Math.round(n / 10) * 10;
// n made items with no two alike (Frank, 28 Dec: a paper must not ask the same thing twice); key(it) says when two are alike
const uniq = (n, make, key = it => JSON.stringify(it)) => { const out = [], seen = new Set(); for (let t = 0; out.length < n && t < 500; t++) { const it = make(out.length); const k = key(it); if (seen.has(k)) continue; seen.add(k); out.push(it); } return out; };
const bar = (parts, each, total) => ({ bar: { parts, each: String(each), total: String(total) } });
// [story, units]; a = how many in each, n = how many groups
const MUL = [
  (a, n) => [`Dash eats ${a} leaves every day. How many leaves does he eat in ${n} days?`, ['leaves', 'leaf']],
  (a, n) => [`There are ${n} nests. Each nest has ${a} eggs. How many eggs are there in all?`, ['eggs', 'egg']],
  (a, n) => [`A box holds ${a} crayons. Lemon has ${n} boxes. How many crayons does he have?`, ['crayons', 'crayon']],
  (a, n) => [`One cage has ${a} bars. The King has ${n} cages. How many bars are there?`, ['bars', 'bar']],
];
const DIV = [
  (x, d) => [`${x} apples are shared equally by ${d} baby dinos. How many apples does each one get?`, ['apples', 'apple']],
  (x, d) => [`Tops puts ${x} stones into ${d} equal piles. How many stones are in each pile?`, ['stones', 'stone']],
  (x, d) => [`${x} children sit in ${d} equal rows. How many children are in each row?`, ['children', 'child']],
];

export function mathsPaper() {
  // A: tables 2–10, both ways round (Ch. 3)
  const facts = uniq(12, i => { const a = ri(2, 10), b = ri(2, 10);
    return i % 3 === 2 ? { key: 'mf', segs: [`${a} × `, B(b, 1, 60, true), ` = ${a * b}`] } : i % 3 === 1 ? { key: 'mf', segs: [`${a * b} ÷ ${a} = `, B(b, 1, 60, true)] } : { key: 'mf', segs: [`${a} × ${b} = `, B(a * b, 1, 70, true)] }; });
  // B: fact families (Ch. 3)
  const fams = uniq(3, () => { let a, b; do { a = ri(3, 9); b = ri(3, 9); } while (a === b); const p = a * b;
    return { key: 'mff', segs: [`Numbers: ${a}, ${b}, ${p}`, { br: 1 }, `${a} × ${b} = ${p}   ·   ${b} × ${a} = `, B(p, 1, 60, true), `   ·   ${p} ÷ ${a} = `, B(b, 1, 50, true), `   ·   ${p} ÷ `, B(b, 1, 50, true), ` = ${a}`] }; });
  // C: × 0, × 1, and with regrouping (Ch. 4)
  const z = ri(12, 99), o = ri(12, 99);
  const zero = [{ key: 'm0', segs: [`${z} × 0 = `, B(0, 1, 60, true)] }, { key: 'm1', segs: [`1 × ${o} = `, B(o, 1, 60, true)] }];
  const muls = [mulPair(true), ...uniq(4, () => mulPair(false))];
  // D: division, with remainders (Ch. 4)
  const divs = uniq(5, i => divPair([0, 0, 1, 1, 1][i]), ([x, d]) => x + '/' + d).sort(() => Math.random() - .5);
  // E: odd or even, estimating (Ch. 4)
  const odd = uniq(4, () => { const n = ri(11, 199); return { key: 'mo', segs: [`${n} is `, C(['odd', 'even'], n % 2 ? 'odd' : 'even', 1)] }; });
  const [ea, en] = mulPair(false), er = near10(ea), [ex, ed, exr] = estDiv();
  const est = [{ key: 'me', segs: [`Estimate ${ea} × ${en}. Round ${ea} to the nearest ten: `, B(er, 1, 60, true), ` × ${en} = `, B(er * en, 1, 70, true)] },
    { key: 'me', segs: [`Estimate ${ex} ÷ ${ed}. Round ${ex} to the nearest ten: `, B(exr, 1, 60, true), ` ÷ ${ed} is about `, B(exr / ed, 1, 60, true)] }];
  // F: mental strategies (Ch. 6)
  const p100 = uniq(3, () => { const a = ri(11, 89); return { key: 'mp', segs: [`${a} + `, B(100 - a, 1, 60, true), ' = 100'] }; });
  const p1000 = uniq(3, () => { const a = ri(1, 19) * 50; return { key: 'mp', segs: [`${a} + `, B(1000 - a, 1, 70, true), ' = 1,000'] }; });
  // a take-away never goes below zero: the step is always smaller than the number (28 Dec: 134 − 300 came up)
  const ment = uniq(4, i => { const base = ri(120, 680), step = pick(i % 2 ? [3, 20, 40, 100, 200, 300].filter(x => x < base - 10) : [3, 20, 40, 100, 200, 300]);
    return i % 2 ? { key: 'mm', segs: [`${base} − ${step} = `, B(base - step, 1, 70, true)] } : { key: 'mm', segs: [`${base} + ${step} = `, B(base + step, 1, 70, true)] }; });
  const dbl = uniq(3, () => { const a = ri(13, 49); return { key: 'md', segs: [`Double ${a} = `, B(a * 2, 1, 70, true)] }; });
  const half = uniq(2, () => { const a = ri(30, 100) * 2; return { key: 'mh', segs: [`Half of ${a} = `, B(a / 2, 1, 70, true)] }; });
  // G: word problems in the Story / Equation / Calculation / Answer box (Ch. 3, 4 and 6)
  const [ma, mn] = mulPair(false), [mt, mu] = pick(MUL)(ma, mn), [dx, dd, dq] = divPair(false), [dt, du] = pick(DIV)(dx, dd);
  const ga = ri(120, 480), gb = ri(2, 4) * 100;
  const ba = ri(12, 25), bn = ri(3, 6), bx = ri(5, 19), bp = ba * bn, cd = ri(3, 6), cq = ri(11, 19), cx = cd * cq, ce = ri(2, cq - 3);
  const words = [
    { key: 'mw', segs: [{ story: mt }, bar(mn, ma, '?'), { eq: { steps: [{ a: ma, op: '×', b: mn, res: ma * mn }], ans: ma * mn, units: mu, show: `${ma} × ${mn} = ${ma * mn}` }, pts: 4 }] },
    { key: 'mw', segs: [{ story: dt }, bar(dd, '?', dx), { eq: { steps: [{ a: dx, op: '÷', b: dd, res: dq }], ans: dq, units: du, show: `${dx} ÷ ${dd} = ${dq}` }, pts: 4 }] },
    { key: 'mw', segs: [{ story: `The King's guards marched ${ga} meters in the morning and ${gb} meters after lunch. How far did they march? (Do it in your head!)` },
      { eq: { steps: [{ a: ga, op: '+', b: gb, res: ga + gb }], ans: ga + gb, units: ['meters', 'meter', 'm'], show: `${ga} + ${gb} = ${ga + gb}` }, pts: 4 }] },
    { key: 'mw2', segs: [{ story: `Grandpa Bronto has ${bn} baskets with ${ba} apples in each. Then he finds ${bx} more apples. How many apples does he have now? (2 steps)` }, bar(bn, ba, '?'),
      { eq: { steps: [{ a: ba, op: '×', b: bn, res: bp }, { a: bp, op: '+', b: bx, res: bp + bx }], ans: bp + bx, units: ['apples', 'apple'], show: `${ba} × ${bn} = ${bp}, ${bp} + ${bx} = ${bp + bx}` }, pts: 6 }] },
    { key: 'mw2', segs: [{ story: `Brick puts ${cx} berries into ${cd} baskets equally. Then he eats ${ce} berries from one basket. How many berries are left in that basket? (2 steps)` }, bar(cd, '?', cx),
      { eq: { steps: [{ a: cx, op: '÷', b: cd, res: cq }, { a: cq, op: '−', b: ce, res: cq - ce }], ans: cq - ce, units: ['berries', 'berry'], show: `${cx} ÷ ${cd} = ${cq}, ${cq} − ${ce} = ${cq - ce}` }, pts: 6 }] },
  ];
  return [
    { part: 'SECTION A. Times Tables', scroll: 'm3', ins: 'Fill in the blanks. (1 point each)', pts: 12, cols: 3, items: facts },
    { part: 'SECTION B. Fact Families', scroll: 'm3', ins: 'Complete each fact family. (1 point each)', pts: 9, items: fams },
    { part: 'SECTION C. Multiplication', scroll: 'm4', ins: 'Work it out. Regroup when you need to. (1 point each for × 0 and × 1, 3 points each for the others)', pts: 17, cols: 3,
      items: [...zero, ...muls.map(([a, n]) => ({ key: 'mb', segs: [col(a, '×', n), B(a * n, 3, 90, true)] }))] },
    { part: 'SECTION D. Division', scroll: 'm4', ins: 'Work it out. Write the remainder with R, like 13 R 2. (3 points each)', pts: 15, cols: 2,
      items: divs.map(([x, d, q, r]) => ({ key: 'mdv', segs: [`${x} ÷ ${d} = `, B([qr(q, r), r ? `${q}R${r}` : String(q)], 3, 110, true)] })) },
    { part: 'SECTION E. Odd, Even and Estimating', scroll: 'm4', ins: 'Circle odd or even. Then estimate by rounding to the nearest ten. (1 point each)', pts: 8, items: [...odd, ...est] },
    { part: 'SECTION F. Mental Maths', scroll: 'm6', ins: 'Work these out in your head. (1 point each)', pts: 15, cols: 3, items: [...p100, ...p1000, ...ment, ...dbl, ...half] },
    { part: 'SECTION G. Word Problems', scroll: 'mw', ins: 'Read the story. Write the equation, show your calculation, and write the answer with units. (4 points each, 6 for the two-step problems)', pts: 24, items: words },
  ];
}
