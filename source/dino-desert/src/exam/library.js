// OLD QUILL'S SCROLL LIBRARY (Frank, 28 Dec: "see how it crafted that star archive"). The study hub, built the Rocket Base way:
// every finals topic is a short run of picture-led cards (tables, steps, word cards with Chinese, syllables and a picture),
// then a 3-question check. Passing the check mends that scroll (the King tore them all up) and, on the valley, pays 2 amber.
// Story and science facts come from the true sentences and answers in finals.js, so the cards say what the papers ask.
import { h } from '../engine/ui.js';
import { sound } from '../engine/sound.js';
import { FINALS, TOPIC, WORDS, SPELL, SPELL_RULE, spellSay } from '../finals.js';
import { PICS, picSrc } from './pics.js';

const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[(Math.random() * a.length) | 0];
const E_ = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const speak = t => { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = .75; u.lang = 'en-US'; speechSynthesis.speak(u); } catch { } };
window.__qSay = speak;

// ---------------------------------------------------------------- the drawing kit (HTML strings, like Rocket Base)
const C = (t, body, ex, trap) => ({ t, body, ex, trap });
const MC = (q, a, o, why) => ({ q, a, o, why });
const TY = (q, a, why, alts, say) => ({ q, a, type: 1, why, alts, say });
const tbl = (head, rows) => `<table class="lb-t">${head ? `<tr>${head.map(x => `<th>${x}</th>`).join('')}</tr>` : ''}${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
const flow = items => `<div class="lb-flow">${items.map(x => `<div class="lb-step">${x}</div>`).join('<div class="lb-arr">➜</div>')}</div>`;
const tag = (t, c) => `<span class="lb-tag" style="background:${c}">${t}</span>`;
const qa = (q, a) => `<div class="lb-qa"><div class="q">❓ ${E_(q)}</div><div class="a">✅ ${E_(a)}</div></div>`;
const syl = s => `<span class="lb-syl">${s.split('·').map((p, i) => `<b class="c${i % 4}">${p}</b>`).join('<i>·</i>')}</span>`;
const grid = (cells, cols = 2) => `<div class="lb-grid" style="grid-template-columns:repeat(${cols},1fr)">${cells.map(([ic, t, sub, bg]) => `<div class="lb-cell"${bg ? ` style="background:${bg}"` : ''}><div class="ic">${ic}</div><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</div>`).join('')}</div>`;
const parts = list => `<div class="lb-parts">${list.map(([t, c, lab]) => `<span style="background:${c}">${t}${lab ? `<small>${lab}</small>` : ''}</span>`).join('')}</div>`;
const eq = t => `<div class="lb-eq">${t}</div>`;
const img = k => PICS.has(k) ? `<img class="lb-img" src="${picSrc(k)}" alt="${E_(k.replace(/-/g, ' '))}" loading="lazy" onerror="this.remove()">` : '';
const pics = (rows, cols = 3) => `<div class="lb-pics" style="grid-template-columns:repeat(${cols},1fr)">${rows.map(([k, t]) => `<figure>${img(k)}<figcaption>${t}</figcaption></figure>`).join('')}</div>`;
const G = '#caecc8', B = '#cce3fd', Y = '#f9dca4', R = '#f9bebe', P = '#e4deff';

// ---------------------------------------------------------------- facts from the finals bank
const vsOf = tps => FINALS.filter(it => tps.includes(it.tp)).map(it => it.vs.filter(v => typeof v !== 'function'));
const trues = tps => vsOf(tps).map(vs => vs.find(v => v.k === 'tf' && v.a === 'True')).filter(Boolean).map(v => v.q);
const choices = tps => vsOf(tps).map(vs => vs.find(v => v.k === 'choice' && v.o && v.o.length >= 2)).filter(Boolean);
const bankCheck = tps => () => shuffle(choices(tps)).slice(0, 3).map(v => MC(v.q, v.a, v.o, ''));

// ---------------------------------------------------------------- the words: Chinese, syllables, a short meaning, the bank's own sentence
const ZH = {
  familiar: ['熟悉的', 'fa·mil·iar'], jerky: ['一頓一頓的', 'jerk·y'], vacant: ['空著的', 'va·cant'], applause: ['掌聲', 'ap·plause'], shadow: ['影子', 'shad·ow'], hollow: ['空心的', 'hol·low'], strange: ['奇怪的', 'strange'],
  invention: ['發明', 'in·ven·tion'], genius: ['天才', 'ge·nius'], laboratory: ['實驗室', 'lab·o·ra·to·ry'], experiment: ['實驗', 'ex·per·i·ment'], deaf: ['聽不見的', 'deaf'], advice: ['建議', 'ad·vice'], footsteps: ['腳步（聲）；腳印', 'foot·steps'],
  fraction: ['一小部分', 'frac·tion'], improved: ['進步了', 'im·proved'], athletes: ['運動員', 'ath·letes'], compete: ['比賽；競爭', 'com·pete'], replay: ['重播', 're·play'], instant: ['立刻的', 'in·stant'], linked: ['連接的', 'linked'], insists: ['堅持', 'in·sists'], umpire: ['裁判', 'um·pire'],
  hollered: ['大喊', 'hol·lered'], scowled: ['皺眉生氣', 'scowled'], risky: ['危險的', 'risk·y'], tugged: ['用力拉', 'tugged'], simmering: ['小火慢煮的', 'sim·mer·ing'], scurried: ['小步快跑', 'scur·ried'], suspiciously: ['懷疑地', 'sus·pi·cious·ly'], lounge: ['懶洋洋地躺著', 'lounge'], ashamed: ['羞愧的', 'a·shamed'], punished: ['被處罰', 'pun·ished'],
  rugged: ['崎嶇的', 'rug·ged'], steep: ['陡峭的', 'steep'], mist: ['薄霧', 'mist'], fondly: ['充滿愛地', 'fond·ly'], tribe: ['部落', 'tribe'], bowstring: ['弓弦', 'bow·string'], wigwam: ['圓頂棚屋', 'wig·wam'], canoe: ['獨木舟', 'ca·noe'],
  partners: ['夥伴', 'part·ners'], ability: ['能力', 'a·bil·i·ty'], lying: ['躺著', 'ly·ing'], loyal: ['忠心的', 'loy·al'], wheelchair: ['輪椅', 'wheel·chair'], nudged: ['輕輕推', 'nudged'], 'grown-ups': ['大人', 'grown-ups'],
};
const exOf = ([w, , sents]) => { const s = (sents || []).find(x => (x.match(/___/g) || []).length === 1) || ''; return s.replace('___', w); };
const markW = (s, w) => E_(s).replace(new RegExp('\\b(' + w.replace(/-/g, '\\-') + ')', 'i'), '<mark>$1</mark>');
const wordCard = W => { const [w, mean] = W, z = ZH[w] || ['', w], ex = exOf(W);
  return C(w, `${PICS.has(w) ? `<div class="lb-wpic">${img(w)}</div>` : ''}<div class="lb-word">${syl(z[1])}<button class="lb-say" type="button" onclick="event.stopPropagation();window.__qSay('${w}')">🔊</button></div>
    <div class="lb-zh">${z[0]}</div><div class="lb-def">${E_(mean)}</div>${ex ? `<div class="lb-ex">💬 ${markW(ex, w)}</div>` : ''}`); };
const deck = (key, n) => { const ws = WORDS[key];
  return { id: 'w' + n, sub: 'Words', ic: '🃏', t: `Lesson ${n} words`, cards: ws.map(wordCard),
    // vocabulary is about meaning (Frank, 28 Dec): three "what does it mean?" picks, one of them inside a sentence
    check: () => { const [a, b, c] = shuffle(ws).slice(0, 3), wrong = W => shuffle(ws.filter(x => x !== W)).slice(0, 2).map(x => x[1]), sb = exOf(b);
      return [MC(`What does “${a[0]}” mean?`, a[1], shuffle([a[1], ...wrong(a)]), `${a[0]} = ${(ZH[a[0]] || [''])[0]}`),
        sb ? MC(`${markW(sb, b[0])}<br>What does “${b[0]}” mean here?`, b[1], shuffle([b[1], ...wrong(b)]), `${b[0]} = ${(ZH[b[0]] || [''])[0]}`) : MC(`What does “${b[0]}” mean?`, b[1], shuffle([b[1], ...wrong(b)]), ''),
        MC(`What does “${c[0]}” mean?`, c[1], shuffle([c[1], ...wrong(c)]), `${c[0]} = ${(ZH[c[0]] || [''])[0]}`)]; } }; };
// spelling decks (Lessons 8–14): hear each word, see how it is spelled, then hear 3 and type them
const sayBtn = (say, big) => `<button class="lb-say${big ? ' big' : ''}" type="button" data-s="${E_(say)}" onclick="event.stopPropagation();window.__qSay(this.dataset.s)">🔊</button>`;
const spDeck = (tp, n) => { const ws = SPELL[tp], half = Math.ceil(ws.length / 2), rule = SPELL_RULE[tp];
  const chips = list => `<div class="lb-spl">${list.map(w => `<span>${sayBtn(spellSay(w))}<b>${E_(w)}</b></span>`).join('')}</div>`;
  return { id: 'sp' + n, sub: 'Spelling', ic: '🔤', t: `Lesson ${n} spelling`, cards: [C(rule, chips(ws.slice(0, half)), 'Tap 🔊 to hear a word.'), C('More words', chips(ws.slice(half)))],
    check: () => shuffle(ws).slice(0, 3).map(w => TY(`Listen and spell the word. ${sayBtn(spellSay(w), 1)}`, w, rule + '.', w === 'March' ? ['march'] : [], spellSay(w))) }; };

// ---------------------------------------------------------------- the topics
const story = (tp, ic) => { const q = choices([tp]), t = trues([tp]);
  // only the comprehension questions on the English review, with its answers (Frank, 28 Dec)
  const cards = [C('The review questions', q.slice(0, 3).map(v => qa(v.q, v.a)).join(''))];
  if (q.length > 3) cards.push(C('More review questions', q.slice(3, 6).map(v => qa(v.q, v.a)).join('')));
  if (t.length) cards.push(C('These are TRUE', `<div class="lb-true">${t.slice(0, 5).map(x => `<div>✅ ${E_(x)}</div>`).join('')}</div>`, '', 'A True/False sentence that changes one word is False!'));
  return { id: 's' + tp, sub: 'Stories', ic, t: TOPIC[tp], cards, check: bankCheck([tp]) }; };

export const TOPICS = [
  story('L9', '🎭'), story('L10', '💡'), story('L11', '⚾'), story('L12', '🕷️'), story('L13', '🧒'), story('L14', '🐕'),
  ...['W1', 'W2', 'W3', 'W4', 'W5', 'W6'].map((k, i) => deck(k, 9 + i)),
  ...Object.keys(SPELL).map(tp => spDeck(tp, +tp.slice(2))),
  // ---------------- grammar, Lessons 6–10
  { id: 'g6', sub: 'Grammar', ic: '🅰️', t: 'a / an · count nouns · is / are', cards: [
    C('a or an?', tbl(['Next sound', 'Use', 'Example'], [['b, d, t, p…', tag('a', G), '<b>a</b> dino · <b>a</b> tent'], ['a, e, i, o, u', tag('an', B), '<b>an</b> egg · <b>an</b> owl · <b>an</b> apple']]), 'Listen to the sound, not the letter.', ''),
    C('Count or noncount?', grid([['🥚', 'count', 'one egg, two eggs', G], ['🥛', 'noncount', 'milk, water, rice, sand', B]], 2), 'Can you put a number in front? Then it is a count noun.', 'two milks ✗'),
    C('is or are?', tbl(['', '', ''], [['one thing / noncount', tag('is', G), 'There <b>is</b> some juice.'], ['more than one', tag('are', B), 'There <b>are</b> two eggs.']]), '', ''),
    C('More than one', tbl(['one', 'many', 'rule'], [['box', 'box<b>es</b>', 'x, s, sh, ch → -es'], ['baby', 'bab<b>ies</b>', 'y → ies'], ['leaf', 'lea<b>ves</b>', 'f → ves'], ['child', '<b>children</b>', 'special!'], ['tooth', '<b>teeth</b>', 'special!']]), '', 'mouse → mice · foot → feet · person → people')],
    check: [MC('We saw ___ elephant at the zoo.', 'an', ['a', 'an'], 'e is a vowel sound.'), MC('"Rice" is a…', 'noncount noun', ['count noun', 'noncount noun'], 'You can\'t count rice one by one.'), TY('one baby, two ___', 'babies', 'y → ies')] },
  { id: 'g7', sub: 'Grammar', ic: '🍪', t: 'many · much · a lot of', cards: [
    C('Which word?', tbl(['', 'Use', 'Example'], [['🍪 count', tag('many', G), 'How <b>many</b> cookies?'], ['🥛 noncount', tag('much', B), 'How <b>much</b> milk?'], ['both', tag('a lot of', Y), '<b>a lot of</b> cookies · <b>a lot of</b> milk']]), '', 'much cookies ✗')],
    check: [MC('There are too ___ cars on the road.', 'many', ['many', 'much'], 'cars: you can count them.'), MC('I ate too ___ bread.', 'much', ['many', 'much'], 'bread: noncount.'), MC('There is ___ water in the pool.', 'a lot of', ['many', 'a lot of'], 'a lot of goes with both.')] },
  { id: 'g8', sub: 'Grammar', ic: '❓', t: 'some · any · how much / how many', cards: [
    C('some or any?', tbl(['Sentence', 'Use', 'Example'], [['✅ yes', tag('some', G), 'There is <b>some</b> milk.'], ['❌ not', tag('any', B), 'There isn\'t <b>any</b> milk.'], ['❓ question', tag('any', B), 'Is there <b>any</b> milk?']]), '', ''),
    C('Short answers', tbl(['Question', 'Yes', 'No'], [['Is there any juice?', 'Yes, there <b>is</b>.', 'No, there <b>isn\'t</b>.'], ['Are there any eggs?', 'Yes, there <b>are</b>.', 'No, there <b>aren\'t</b>.']]), '', ''),
    C('How much or how many?', eq(`${tag('How many', G)} + count &nbsp; ${tag('How much', B)} + noncount`), 'How <b>many</b> apples are there? · How <b>much</b> water is there?', '')],
    check: [TY('The box is empty. There aren\'t ___ toys.', 'any', 'A not sentence: any.'), MC('Are there any eggs? Yes, there…', 'are', ['is', 'are'], 'eggs = more than one.'), MC('How ___ jam is there?', 'much', ['many', 'much'], 'jam: noncount.')] },
  { id: 'g9', sub: 'Grammar', ic: '📅', t: 'How often', cards: [
    C('From every time to never', `<div class="lb-scale">${[['always', '100%', '#18a058'], ['usually', '', '#7bc96f'], ['often', '', '#f2b632'], ['sometimes', '', '#f08a3c'], ['never', '0%', '#d8443a']].map(([w, p, c]) => `<div style="background:${c}"><b>${w}</b>${p ? `<small>${p}</small>` : ''}</div>`).join('')}</div>`, 'Dash <b>always</b> eats leaves. · Tops is <b>never</b> late.', 'It goes before the action word, but after am, is, are.')],
    check: [MC('Lemon brushes his teeth every night. He ___ brushes his teeth.', 'always', ['always', 'never', 'sometimes'], 'every night = always'), MC('Not at any time = …', 'never', ['usually', 'never', 'often'], ''), MC('Which is right?', 'Tops is never late.', ['Tops never is late.', 'Tops is never late.'], 'After is.')] },
  { id: 'g10', sub: 'Grammar', ic: '🏃', t: 'am / is / are + -ing', cards: [
    C('Happening right now', tbl(['Who', '', 'Example'], [['I', tag('am', G), 'I <b>am reading</b>.'], ['he · she · it · Dash', tag('is', B), 'Dash <b>is running</b>.'], ['we · you · they', tag('are', Y), 'They <b>are swimming</b>.']]), '', 'Dash running ✗ (am / is / are is missing)'),
    C('Spelling the -ing', tbl(['Word', '-ing', 'Rule'], [['read', 'read<b>ing</b>', 'just add -ing'], ['make', 'mak<b>ing</b>', 'drop the e'], ['swim', 'swim<b>ming</b>', 'short word: double'], ['cry', 'cry<b>ing</b>', 'keep the y']]), '', 'runing ✗ → running ✓')],
    check: [TY('ride → ___ (type the -ing word)', 'riding', 'drop the e'), TY('sit → ___', 'sitting', 'double the t'), MC('The baby dinos ___ in the nest.', 'are sitting', ['is sitting', 'are sitting', 'sitting'], 'they → are')] },
  // ---------------- writing
  { id: 'essay', sub: 'Writing', ic: '✍️', t: 'The 3-paragraph essay', cards: [
    C('A to G', tbl(['', 'Part', 'Where'], [[tag('A', Y), 'Title', 'on top, with the date'], [tag('B', G), 'Hook', 'paragraph 1'], [tag('C', G), 'Topic sentence', 'paragraph 1'], [tag('D', B), 'Detail 1', 'paragraph 2'], [tag('E', B), 'Detail 2', 'paragraph 2'], [tag('F', P), 'Concluding sentence', 'paragraph 3'], [tag('G', P), 'Ending sentence', 'paragraph 3']]), '', ''),
    C('What it looks like', `<div class="lb-essay"><b>My Own Big Invention</b><br><span class="e1">Have you ever wished your bed could make itself?</span> <span class="e2">I would invent a robot that tidies my room.</span><br><br><span class="e3">First, it would pick up my toys and put them in the box.</span> <span class="e3">It would also fold my clothes, so Mom would smile.</span><br><br><span class="e4">My robot would make every morning easier.</span> <span class="e4">Maybe one day I will really build it!</span></div>`, 'Hook · topic · details · concluding · ending.', 'Leave a space between paragraphs.')],
    check: [MC('What comes first in paragraph 1?', 'the hook', ['the hook', 'the ending sentence'], ''), MC('Paragraph 2 has…', 'the details', ['the details', 'the title'], ''), MC('A good hook can be…', 'a question', ['a question', 'a list of words'], '')] },
  { id: 'unseen', sub: 'Writing', ic: '🔎', t: 'A new story: answering', cards: [
    C('4 steps', flow(['① Read the <b>questions</b>', '② Find the <b>key word</b> in the story', '③ Answer in a <b>whole sentence</b>', '④ Capital + full stop']), '', ''),
    C('Use the question\'s words', parts([['What did Ana\'s class make?', B, 'question'], ['Ana\'s class made', G, 'its words'], ['cookies.', Y, 'the answer']]), '', 'Only "cookies" = not a whole sentence.')],
    check: [MC('How should you answer a reading question?', 'in a whole sentence', ['with one word', 'in a whole sentence'], ''), MC('What do you read first?', 'the questions', ['the questions', 'only the title'], ''), MC('Which answer is best?', 'Kip found an empty shell.', ['shell', 'Kip found an empty shell.', 'found shell'], '')] },
  { id: 'own', sub: 'Writing', ic: '🧱', t: 'Your own sentence', cards: [
    C('Build it', parts([['Anansi', B, 'who'], ['scurried', Y, 'your word'], ['into the tall grass', G, 'where'], ['to hide.', R, 'why']]), 'Aim for 6 words or more.', ''),
    C('Show the meaning', tbl(['', 'Sentence'], [['✗', 'The hill is steep.'], ['✓', 'The hill was so <b>steep</b> that we had to stop and rest.']]), '', 'Capital letter at the start, full stop at the end.')],
    check: [MC('Which sentence shows the meaning of "tugged" best?', 'Dash tugged the rope hard to pull the cage open.', ['Dash tugged.', 'Dash tugged the rope hard to pull the cage open.'], ''), MC('Which is written correctly?', 'The mist covered the hill.', ['the mist covered the hill', 'The mist covered the hill.'], ''), MC('How many words should you aim for?', '6 or more', ['2', '6 or more'], '')] },
  // ---------------- maths, Chapters 3, 4 and 6
  { id: 'm3', sub: 'Maths', ic: '✖️', t: 'Tables and fact families', cards: [
    C('Both ways round', eq(`6 × 7 = <b>42</b> &nbsp;&nbsp; 7 × 6 = <b>42</b>`), 'Tables 2 to 10.', ''),
    C('A fact family: 3 numbers, 4 facts', `<div class="lb-fam"><div class="tri">24<br><span>3 · 8</span></div><div>${tbl(null, [['3 × 8 = 24', '8 × 3 = 24'], ['24 ÷ 3 = 8', '24 ÷ 8 = 3']])}</div></div>`, '', ''),
    C('The bar model', `<div class="lb-bar">${'<i>12</i>'.repeat(4)}</div><div class="lb-bartot">? in all</div>`, '4 baskets with 12 in each: 4 × 12 = <b>48</b>', '')],
    check: [TY('7 × 8 = ?', '56', ''), TY('Numbers 4, 9, 36: 36 ÷ 4 = ?', '9', ''), TY('6 bags with 5 in each. How many in all?', '30', '6 × 5 = 30')] },
  { id: 'm4', sub: 'Maths', ic: '➗', t: '× and ÷ by one digit', cards: [
    C('× 0 and × 1', grid([['0️⃣', '× 0 = 0', '45 × 0 = 0', R], ['1️⃣', '× 1 = itself', '1 × 45 = 45', G]], 2), '', ''),
    C('Column ×: ones first', flow(['47 × 3', '7 × 3 = 21<br>write <b>1</b>, carry <b>2</b>', '4 × 3 = 12<br>12 + 2 = <b>14</b>', '<b>141</b>']), '', 'Don\'t forget the carried number!'),
    C('÷ with a remainder', flow(['47 ÷ 5', '5 × 9 = 45', '47 − 45 = 2', '<b>9 R 2</b>']), '', 'The remainder is always smaller than the number you divide by.'),
    C('Odd or even? Estimate', grid([['🔢', 'even', 'ends in 0, 2, 4, 6, 8', G], ['🔣', 'odd', 'ends in 1, 3, 5, 7, 9', Y]], 2) + eq('48 × 3 ≈ <b>50</b> × 3 = <b>150</b>'), 'Estimate: round to the nearest ten first.', '')],
    check: [TY('36 × 4 = ?', '144', '6 × 4 = 24, carry 2; 3 × 4 = 12 + 2 = 14'), TY('29 ÷ 4 = ? (like 7 R 1)', '7 R 1', '4 × 7 = 28, 1 left', ['7R1', '7 r 1', '7r1']), MC('Is 127 odd or even?', 'odd', ['odd', 'even'], 'ends in 7')] },
  { id: 'm6', sub: 'Maths', ic: '🧠', t: 'Maths in your head', cards: [
    C('Pairs to 100 and 1,000', eq('37 + <b>63</b> = 100 &nbsp;&nbsp; 350 + <b>650</b> = 1,000'), 'The ones make 10, the tens make 90.', ''),
    C('Only one digit changes', tbl(['', 'Example'], [['+ tens', '452 + 30 = 4<b>8</b>2'], ['− hundreds', '657 − 200 = <b>4</b>57']]), '', ''),
    C('Double and half', flow(['double 36', '30 → 60', '6 → 12', '<b>72</b>']) + flow(['half of 148', '100 → 50', '48 → 24', '<b>74</b>']), '', '')],
    check: [TY('64 + ? = 100', '36', ''), TY('Double 27 = ?', '54', '20 → 40, 7 → 14'), TY('Half of 180 = ?', '90', '')] },
  { id: 'mw', sub: 'Maths', ic: '📦', t: 'Word problems: the box', cards: [
    C('The school box', tbl(['', 'Write'], [['📖 Story', 'read it twice'], ['🟰 Equation', '6 × 12 = 72'], ['🧮 Calculation', 'show your working'], ['✅ Answer', '<b>72 eggs</b> (with the unit!)']]), '', 'No unit, no full marks.'),
    C('Two steps', flow(['3 baskets × 21 apples = <b>63</b>', '63 + 6 more = <b>69</b>', 'Ans: <b>69 apples</b>']), 'Use the answer of step 1 in step 2.', '')],
    check: [MC('What must the answer have?', 'a number and a unit', ['just a number', 'a number and a unit'], ''), TY('5 nests with 6 eggs each. How many eggs? (number)', '30', '5 × 6 = 30'), TY('4 boxes of 10 crayons, then 3 more. How many crayons?', '43', '4 × 10 = 40, 40 + 3 = 43')] },
  // ---------------- science, Unit 3 and Chapter 6
  { id: 'food', sub: 'Science', ic: '🥕', t: 'Food and nutrients', cards: [
    C('What each food gives us', pics([['rice-and-corn', '<b>carbohydrates</b><br>energy'], ['meat-and-eggs', '<b>proteins</b><br>grow, muscles'], ['milk-and-spinach', '<b>calcium</b><br>bones, teeth'], ['carrots', '<b>vitamin A</b><br>eyes'], ['butter', '<b>fats</b><br>keep us warm'], ['ice-cream', 'fats and sugar<br>only a little']], 3), '', ''),
    C('Remember', `<div class="lb-true">${trues(['sci1']).slice(0, 6).map(x => `<div>✅ ${E_(x)}</div>`).join('')}</div>`)],
    check: bankCheck(['sci1']) },
  { id: 'teeth', sub: 'Science', ic: '🦷', t: 'Teeth and water', cards: [
    C('Our teeth', `<div class="lb-wpic">${img('teeth')}</div>` + tbl(['Teeth', 'Job'], [['incisors', 'cut'], ['canines', 'tear'], ['premolars', 'chew and crush'], ['molars', 'grind']]), '20 milk teeth, then 32 permanent teeth.', ''),
    C('Healthy teeth', grid([['🪥', 'brush gently', 'toothbrush + toothpaste remove plaque', G], ['🧴', 'mouthwash', 'kills germs', B], ['🍬', 'less sugar', 'plaque can make teeth decay', Y], ['🍊', 'vitamin C', 'good for our gums', P]], 2), '', ''),
    C('Water', grid([['🍽️', 'breaks down food', '', B], ['🚚', 'carries nutrients', '', G], ['🚽', 'takes away waste', '', Y], ['🌡️', 'keeps body heat right', '', P]], 2), 'Not enough water = <b>dehydrated</b>: headache, tired, thirsty.', '')],
    check: bankCheck(['sci2', 'sci3']) },
  { id: 'animals', sub: 'Science', ic: '🐾', t: 'Homes and eaters', cards: [
    C('Where they live', pics([['in-water', 'in water<br>dolphins'], ['on-land', 'on land<br>snails'], ['in-a-pond', 'a pond<br>frogs'], ['turtle', 'land and water<br>turtles'], ['rabbit', 'a burrow<br>rabbits'], ['earthworm', 'the soil<br>earthworms']], 3), '', ''),
    C('Who eats what', tbl(['', 'Eats', 'Like'], [[tag('herbivore', G), 'only plants', 'elephant, koala, grasshopper'], [tag('carnivore', R), 'only other animals', 'tiger, eagle, frog'], [tag('omnivore', Y), 'plants and animals', 'monkey, baboon, duck']]), '', 'A frog is a carnivore!'),
    C('Mouth parts', pics([['elephant', 'flat teeth<br>grind leaves'], ['grasshopper', 'no teeth<br>cuts like a cutter'], ['baboon', 'teeth to tear and chew']], 3), 'Different food, different mouth parts.', '')],
    check: bankCheck(['sci4', 'sci5']) },
  { id: 'moving', sub: 'Science', ic: '🦘', t: 'How animals move', cards: [
    C('Body parts for moving', pics([['rabbit', 'hops · legs'], ['snake', 'slithers · body'], ['bat', 'flies · wings'], ['seal', 'swims · flippers'], ['blue-tang', 'swims · fins'], ['monkey', 'swings · arms, legs, tail']], 3), '', ''),
    C('Animals help us', grid([['🥛', 'food', 'milk, eggs, fish', G], ['🧶', 'objects', 'wool for sweaters', B], ['🐕', 'work', 'rescue dogs', Y], ['🐫', 'travel', 'camels in the desert', P]], 2), 'Care: food, air, water, clean homes, the vet.', '')],
    check: bankCheck(['sci6']) },
];
const TABS = ['Stories', 'Words', 'Spelling', 'Grammar', 'Writing', 'Maths', 'Science'];
export const topicById = id => TOPICS.find(t => t.id === id) || TOPICS.find(t => t.id === ALIAS[id]);
const ALIAS = { words: 'w9', spelling: 'sp8' };
const checksOf = T => typeof T.check === 'function' ? T.check() : T.check;

// ---------------------------------------------------------------- the screens
let L = null, root = null, tab = 'Stories';
const css = `
.lb{position:fixed;inset:0;z-index:9150;overflow:auto;-webkit-overflow-scrolling:touch;background:radial-gradient(ellipse at 50% 0%,#f6dfae,#b97a44);color:#2b1d12;font-family:var(--body,'Andika',system-ui,sans-serif);user-select:text}
.lb-top{position:sticky;top:0;z-index:2;display:flex;gap:10px;align-items:center;padding:calc(8px + env(safe-area-inset-top,0px)) 14px 8px;background:#6b4426f0;color:#fff3d6}
.lb-top b{flex:1;font:400 22px var(--display,'Lilita One',sans-serif)}.lb-top button{font:400 17px var(--display,'Lilita One',sans-serif);border:3px solid #2b1d12;border-radius:12px;padding:6px 14px;background:#fff3d6;color:#2b1d12}
.lb-wrap{max-width:900px;margin:12px auto 60px;padding:0 14px}
.lb-intro{display:flex;gap:12px;align-items:center;margin:6px 0 12px}.lb-intro .q{font-size:50px}.lb-intro p{margin:0;font-size:18px;line-height:1.4}
.lb-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px}.lb-tabs button{font:400 18px var(--display,'Lilita One',sans-serif);border:3px solid #2b1d12;background:#fff3d6;color:#2b1d12;border-radius:20px;padding:6px 16px}.lb-tabs button.on{background:#ffb64a}
.lb-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.lb-tile{position:relative;display:flex;gap:12px;align-items:center;text-align:left;font:700 18px var(--body,'Andika',sans-serif);color:#5b4a33;background:#e9dcc1;border:0;padding:14px 14px 14px 12px;cursor:pointer;
  clip-path:polygon(0 6%,9% 0,22% 7%,37% 1%,52% 8%,66% 0,80% 6%,100% 2%,97% 30%,100% 55%,96% 78%,100% 100%,84% 94%,68% 100%,50% 93%,33% 100%,18% 94%,0 100%,4% 70%,0 45%,3% 22%)}
.lb-tile .i{font-size:32px}.lb-tile small{display:block;font-weight:400;font-size:14px;color:#7a6548}
.lb-tile.done{clip-path:none;background:#fff8e6;color:#2b1d12;border-radius:10px;box-shadow:0 4px 0 #8a6a3a}.lb-tile.done small{color:#2d7a2f}
.lb-tile .tape{position:absolute;top:-2px;left:50%;transform:translateX(-50%) rotate(-4deg);background:rgba(255,240,170,.95);border:1px solid #d9c27a;padding:0 12px;font-size:12px;color:#6b5512}
.lb-card{max-width:720px;margin:16px auto;background:#fffaf0;border:4px solid #2b1d12;border-radius:22px;padding:22px 24px;box-shadow:0 8px 0 rgba(43,29,18,.85);animation:lbIn .25s ease}
@keyframes lbIn{from{transform:translateY(14px) scale(.97);opacity:0}}
.lb-card h3{margin:0 0 12px;font:400 26px var(--display,'Lilita One',sans-serif);color:#8a3a12}.lb-card .body{font-size:19px;line-height:1.5}
.lb-ex{margin:12px 0 0;padding:10px 14px;background:#e9f6ff;border-left:6px solid #3aa0ff;border-radius:10px;font-size:18px}
.lb-trap{margin:10px 0 0;padding:10px 14px;background:#fff0ea;border-left:6px solid #ff6a3d;border-radius:10px;font-size:17px}
.lb-dots{display:flex;gap:6px;justify-content:center;margin:12px 0}.lb-dots i{width:11px;height:11px;border-radius:50%;background:#2b1d1233}.lb-dots i.on{background:#d8443a}
.lb-nav{display:flex;gap:10px;justify-content:center;margin-top:14px}.lb-nav button{font:400 21px var(--display,'Lilita One',sans-serif);border:3px solid #2b1d12;border-radius:14px;padding:10px 24px;background:#ffb64a;color:#2b1d12;box-shadow:0 4px 0 #2b1d12}.lb-nav button.q{background:#fff3d6}
.lb-nav .skip{background:transparent;box-shadow:none;font-size:16px;padding:6px 14px}
.lb-opts{display:flex;flex-direction:column;gap:8px;margin-top:12px}.lb-opts button{font:700 18px var(--body,'Andika',sans-serif);text-align:left;border:3px solid #c9b899;background:#fff;border-radius:14px;padding:10px 14px;color:#2b1d12}
.lb-opts button.ok{border-color:#18a058;background:#dcf7e9}.lb-opts button.no{border-color:#d22;background:#ffe3e3}
.lb-in{display:flex;gap:8px;margin-top:12px}.lb-in input{flex:1;min-width:0;font:700 20px var(--body,'Andika',sans-serif);padding:10px 12px;border:3px solid #c9b899;border-radius:12px;color:#1d3f8a}.lb-in button{font:400 19px var(--display,'Lilita One',sans-serif);border:3px solid #2b1d12;border-radius:12px;padding:6px 16px;background:#ffb64a}
.lb-why{margin-top:10px;font-size:17px}.lb-why b{color:#18a058}.lb-why b.no{color:#d22}
.lb-t{width:100%;border-collapse:separate;border-spacing:0;margin:6px 0;font-size:18px;border-radius:12px;overflow:hidden;box-shadow:0 0 0 2px #e6d9bd}
.lb-t th{background:#6b4426;color:#fff3d6;text-align:left;padding:8px 10px;font-size:15px}.lb-t td{padding:8px 10px;border-top:1px solid #eee2c8;vertical-align:top}.lb-t tr:nth-child(odd) td{background:#fdf6e6}
.lb-tag{display:inline-block;padding:3px 10px;border-radius:999px;font-weight:700;font-size:17px;margin:0 2px}
.lb-flow{display:flex;flex-wrap:wrap;align-items:stretch;gap:6px;margin:8px 0}.lb-step{flex:1 1 110px;background:#f3ead6;border-radius:12px;padding:10px;font-size:17px;text-align:center}.lb-arr{align-self:center;color:#b3562a;font-size:22px;font-weight:700}
.lb-qa{margin:10px 0;border-radius:14px;overflow:hidden;box-shadow:0 0 0 2px #e6d9bd}.lb-qa .q{background:#f3ead6;padding:9px 12px;font-size:17px}.lb-qa .a{background:#e3f8ec;padding:9px 12px;font-size:18px;font-weight:700;color:#0f6a3c}
.lb-true div{background:#e3f8ec;border-radius:10px;padding:8px 12px;margin:6px 0;font-size:18px}
.lb-syl{display:inline-flex;align-items:baseline;gap:2px;font-size:42px;font-weight:700}.lb-syl i{color:#bbb;font-style:normal}.lb-syl .c0{color:#d8443a}.lb-syl .c1{color:#1a73c8}.lb-syl .c2{color:#18a058}.lb-syl .c3{color:#9a5bd0}
.lb-word{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap}.lb-say{font-size:24px;border:3px solid #2b1d12;border-radius:50%;width:50px;height:50px;background:#ffd23f}
.lb-zh{text-align:center;font-size:30px;font-weight:700;color:#8a3a12;margin:6px 0}.lb-def{font-size:20px;text-align:center}
.lb-wpic{text-align:center}.lb-wpic .lb-img{width:min(300px,80%);height:190px}
.lb-img{width:100%;height:120px;object-fit:contain;background:#fff;border:3px solid #2b1d12;border-radius:10px;display:block;margin:0 auto}
.lb-pics{display:grid;gap:10px;margin:8px 0}.lb-pics figure{margin:0;text-align:center}.lb-pics figcaption{font-size:15px;line-height:1.3;margin-top:4px}
.lb-grid{display:grid;gap:8px;margin:8px 0}.lb-cell{background:#f3ead6;border-radius:14px;padding:10px;text-align:center;font-size:16px}.lb-cell .ic{font-size:32px}.lb-cell b{display:block;font-size:18px}.lb-cell small{display:block;color:#555;font-size:14px;margin-top:3px}
.lb-parts{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.lb-parts span{padding:8px 12px;border-radius:12px;font-size:19px;font-weight:700;text-align:center}.lb-parts small{display:block;font-size:12px;font-weight:400;color:#555}
.lb-eq{font-size:24px;text-align:center;margin:12px 0}
.lb-scale{display:flex;border-radius:12px;overflow:hidden;margin:8px 0}.lb-scale div{flex:1;color:#fff;text-align:center;padding:12px 4px;font-size:17px}.lb-scale small{display:block;font-size:13px}
.lb-essay{background:#fff;border:2px dashed #d8c8a0;border-radius:12px;padding:12px;font-size:17px;line-height:1.7}.lb-essay .e1{background:#ffe07a}.lb-essay .e2{background:#caecc8}.lb-essay .e3{background:#cce3fd}.lb-essay .e4{background:#e4deff}
.lb-fam{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.lb-fam .tri{width:120px;height:104px;clip-path:polygon(50% 0,100% 100%,0 100%);background:#ffb64a;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding-bottom:10px;font-size:24px;font-weight:700;line-height:1.1}.lb-fam .tri span{font-size:18px}.lb-fam>div:last-child{flex:1;min-width:200px}
.lb-bar{display:flex;border:3px solid #2b1d12;max-width:420px;margin:8px auto 0}.lb-bar i{flex:1;text-align:center;padding:8px 0;border-left:3px solid #2b1d12;background:#fff6d8;font-style:normal;font-weight:700}.lb-bar i:first-child{border-left:0}.lb-bartot{max-width:420px;margin:4px auto 0;text-align:center;border-top:3px solid #888;font-weight:700}
.lb-card mark{background:#ffe07a;padding:0 3px;border-radius:4px}
.lb-spl{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.lb-spl span{display:flex;align-items:center;gap:8px;background:#f3ead6;border-radius:14px;padding:6px 10px;font-size:22px}.lb-spl .lb-say{width:40px;height:40px;font-size:18px;flex:none}
.lb-say.big{display:block;margin:12px auto 0;width:70px;height:70px;font-size:32px}`;
let styled = false;
const addCss = () => { if (styled) return; styled = true; document.head.append(h('style', {}, css)); };
const mended = () => L.E.scrolls = L.E.scrolls || {};
function close() { if (root) root.remove(); root = null; try { speechSynthesis.cancel(); } catch { } const f = L && L.onDone; if (L) L.onDone = null; if (f) f(); }
function shell(title, onBack) {
  addCss(); if (root) root.remove(); root = h('div', { class: 'lb' }); const wrap = h('div', { class: 'lb-wrap' });
  ['keydown', 'keyup', 'keypress'].forEach(t => root.addEventListener(t, e => e.stopPropagation()));
  root.append(h('div', { class: 'lb-top' }, h('b', {}, title), onBack ? h('button', { onclick: () => { sound('pop'); onBack(); } }, '← Back') : null, h('button', { onclick: () => { sound('pop'); close(); } }, 'Close')), wrap);
  document.body.append(root); root.scrollTop = 0; return wrap;
}
function home() {
  const M = mended(), done = TOPICS.filter(t => M[t.id]).length, w = shell('📜 Old Quill\u2019s Scroll Library');
  w.append(h('div', { class: 'lb-intro' }, h('div', { class: 'q' }, '🦕'), h('p', {}, h('b', {}, 'Old Quill: '), 'The King tore up every scroll. Read one, pass 3 questions, and it\u2019s mended!', h('br'), h('small', {}, `${done} of ${TOPICS.length} mended${L.reward ? ' · first time: +2 amber' : ''}`))));
  w.append(h('div', { class: 'lb-tabs' }, TABS.map(s => h('button', { class: tab === s ? 'on' : '', onclick: () => { tab = s; sound('pop'); home(); } }, s))));
  const list = h('div', { class: 'lb-list' }); w.append(list);
  TOPICS.filter(t => t.sub === tab).forEach(t => list.append(h('button', { class: 'lb-tile' + (M[t.id] ? ' done' : ''), onclick: () => { sound('pop'); run(t.id, home); } },
    h('span', { class: 'i' }, t.ic), h('span', {}, t.t, h('small', {}, M[t.id] ? '✓ mended' : `${t.cards.length} card${t.cards.length > 1 ? 's' : ''} · 3 questions`)), M[t.id] ? h('span', { class: 'tape' }, 'mended') : null)));
}
function run(id, back) {
  const T = topicById(id); if (!T) return; tab = T.sub; let i = 0; const n = T.cards.length;
  const draw = () => { const w = shell(`${T.ic} ${T.t}`, back), c = T.cards[i];
    w.append(h('div', { class: 'lb-dots' }, [...Array(n + 1)].map((_, k) => h('i', { class: k <= i ? 'on' : '' }))),
      h('div', { class: 'lb-card' }, h('h3', {}, c.t), h('div', { class: 'body', html: c.body }), c.ex ? h('div', { class: 'lb-ex', html: '💡 ' + c.ex }) : null, c.trap ? h('div', { class: 'lb-trap', html: '⚠️ ' + c.trap }) : null),
      h('div', { class: 'lb-nav' }, i ? h('button', { class: 'q', onclick: () => { i--; sound('pop'); draw(); } }, '←') : null,
        h('button', { onclick: () => { sound('pop'); if (i < n - 1) { i++; draw(); } else check(T, back); } }, i < n - 1 ? 'Next ➜' : 'Mend it! 🩹')),
      i < n - 1 ? h('div', { class: 'lb-nav' }, h('button', { class: 'skip', onclick: () => { sound('pop'); check(T, back); } }, '⏩ Go to the 3 questions')) : null); };
  draw();
}
function check(T, back) {
  let k = 0, right = 0; const CH = checksOf(T);
  const step = () => { const w = shell(`${T.ic} 3 questions`, back), q = CH[k];
    w.append(h('div', { class: 'lb-dots' }, CH.map((_, j) => h('i', { class: j <= k ? 'on' : '' }))));
    const card = h('div', { class: 'lb-card' }, h('h3', {}, `Question ${k + 1} of ${CH.length}`), h('div', { class: 'body', html: q.q })); w.append(card);
    const next = h('div', { class: 'lb-nav' });
    const after = ok => { if (ok) { right++; sound('right'); } else sound('wrong');
      card.append(h('div', { class: 'lb-why' }, h('b', { class: ok ? '' : 'no' }, ok ? '✓ Right! ' : `✗ It\u2019s \u201c${q.a}\u201d. `), q.why || ''));
      next.append(h('button', { onclick: () => { sound('pop'); k++; if (k < CH.length) step(); else finish(T, right, CH.length, back); } }, k < CH.length - 1 ? 'Next ➜' : 'Finish 🏁')); };
    if (q.say) setTimeout(() => speak(q.say), 250);
    if (q.type) { const inp = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }), go = h('button', {}, 'Check');
      const nrm = x => String(x).trim().toLowerCase().replace(/[’‘]/g, '\'').replace(/\s+/g, ' ');
      const sub = () => { if (!inp.value.trim()) return; inp.disabled = true; go.remove(); after([q.a, ...(q.alts || [])].some(a => nrm(a) === nrm(inp.value))); };
      go.onclick = sub; inp.onkeydown = e => { if (e.key === 'Enter') sub(); }; card.append(h('div', { class: 'lb-in' }, inp, go)); setTimeout(() => inp.focus(), 80); }
    else { const box = h('div', { class: 'lb-opts' }); shuffle(q.o.slice()).forEach(o => box.append(h('button', { onclick: e => { [...box.children].forEach(b => { b.disabled = true; if (b.textContent === q.a) b.classList.add('ok'); }); if (o !== q.a) e.currentTarget.classList.add('no'); after(o === q.a); } }, o))); card.append(box); }
    w.append(next); };
  step();
}
function finish(T, right, n, back) {
  const M = mended(), all = right === n, first = all && !M[T.id];
  if (all) { M[T.id] = Date.now(); L.keep(); } if (first && L.reward) L.reward(2);
  const done = TOPICS.filter(t => M[t.id]).length, every = done === TOPICS.length && first;
  const w = shell(`${T.ic} ${T.t}`, back);
  w.append(h('div', { class: 'lb-card', style: 'text-align:center' }, h('div', { style: 'font-size:62px' }, all ? '🩹📜' : '🔁'),
    h('h3', {}, all ? (first ? 'Mended!' : 'Still mended!') : `${right} of ${n} right`),
    h('p', {}, all ? (first ? `Old Quill tapes it back on the wall.${L.reward ? ' +2 amber!' : ''} ${done} of ${TOPICS.length} mended.` : 'Still sharp. Nice!') : 'Read the cards once more and try again.'),
    every ? h('p', {}, h('b', {}, 'The Desert King, from far away: '), '\u201cMY SCROLLS?! All of them, mended?! \u2026This changes nothing!\u201d') : null),
    h('div', { class: 'lb-nav' }, h('button', { class: 'q', onclick: () => run(T.id, back) }, '↺ Again'), h('button', { onclick: () => { sound('pop'); back(); } }, 'Done ✓')));
}
// open the library (or one scroll); come back to where Lemon was afterwards
export function openLibrary({ E, keep, onDone, reward, id } = {}) { L = { E, keep: keep || (() => { }), onDone, reward }; mended(); if (id && topicById(id)) run(id, () => close()); else home(); }
export const libraryCount = E => { const M = (E && E.scrolls) || {}; return [TOPICS.filter(t => M[t.id]).length, TOPICS.length]; };
