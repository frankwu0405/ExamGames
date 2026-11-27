
/* =========================================================
   SHARED QUESTION BANK — used by Launch Day and Today's Mission
   ========================================================= */
const four = (right, wrongs) => shuffle([right, ...[...new Set(wrongs)].filter(x => x && x !== right).slice(0, 3)]);
const STOP = new Set('the a an and to of in on is was are were it its that this with for at as be by he she they his her them their there what when who why how did does had has have from'.split(' '));
const keyWords = s => [...new Set(norm(s).replace(/[^a-z0-9%' ]/g, ' ').split(' ').filter(w => w.length > 2 && !STOP.has(w)))];
const clueGap = (s, clue) => esc(s).replace('___', `<span class="gap">&nbsp;</span> <span class="clue">(${esc(clue)})</span>`);
const FO_POOL = () => [...PASSAGES.flatMap(p => p.qs.filter(q => q.t === 'fo').map(q => ({ s: q.q.replace(/ (Is this a fact or an opinion\?|Fact or opinion\?)/, ''), a: q.a, why: q.why }))),
  { s: '"A storyboard uses pictures to plan a movie."', a: 'fact', why: 'This can be checked.' }, { s: '"Movies are more fun than books."', a: 'opinion', why: 'Some people may not agree.' },
  { s: '"Gwendolyn Brooks won many awards for her poems."', a: 'fact', why: 'This can be checked.' }, { s: '"Pizza is the most delicious food in the world."', a: 'opinion', why: 'Not everyone agrees.' },
  { s: '"Taipei 101 is a tall building in Taiwan."', a: 'fact', why: 'This can be checked.' }, { s: '"Tall tales are the best kind of story."', a: 'opinion', why: 'It is what someone thinks.' }];
const allJQ = () => JOURNEYS.flatMap(Jr => Jr.qs.map((q, k) => ({ q, Jr, k })));
const fixedSentence = f => f.t.map((w, k) => k === f.bad ? (f.fix === '–' ? '' : f.fix) : w).filter(Boolean).join(' ');

const QB = {
  // ---------- Vocabulary ----------
  spellMC() { const v = choose(VOCAB, 1, spKey)[0]; const other = pickOne(VOCAB.filter(x => x !== v && x.pos === v.pos)).a;
    return { sec: 'Vocabulary', kind: 'Spell it right', q: clueGap(v.s, v.def), o: four(v.a, [...misspell(v.a).slice(0, 2), other]), a: v.a, key: spKey(v), label: v.a }; },
  spellType() { const v = choose(VOCAB, 1, spKey)[0];
    return { sec: 'Vocabulary', kind: 'Write the word', t: 'type', q: clueGap(v.s, v.def), a: v.a, key: spKey(v), label: v.a, why: v.end }; },
  ending() { const f = choose(FORMS, 1, formKey)[0]; const wr = [f.base, f.base + 'ed', f.base + 's', f.base.replace(/y$/, 'ied'), misspell(f.a)[0]].filter(x => x !== f.a && !(x === f.base + 'ed' && f.base.endsWith('e')));
    return { sec: 'Vocabulary', kind: 'Watch the ending', q: clueGap(f.s, f.base), o: four(f.a, shuffle(wr)), a: f.a, key: formKey(f), label: f.a, why: f.tip }; },
  meaning() { const v = choose(VOCAB, 1, x => meanKey(x.w))[0];
    return { sec: 'Vocabulary', kind: 'Meaning', q: `What does <b>${esc(v.w)}</b> mean?`, o: four(MEANING[v.w], shuffle(VOCAB.filter(x => x !== v)).slice(0, 3).map(x => MEANING[x.w])), a: MEANING[v.w], key: meanKey(v.w), label: v.w }; },
  picture() { const w = choose(Object.keys(PICS).filter(k => PICS[k]), 1, picKey)[0];
    return { sec: 'Vocabulary', kind: 'Picture match', img: PICS[w], q: 'Which word matches the picture?', o: four(w, [...misspell(w).slice(0, 1), ...shuffle(Object.keys(PICS).filter(x => x !== w)).slice(0, 2)]), a: w, key: picKey(w), label: w }; },
  useIt() { const v = pickOne(VOCAB); const wrongs = shuffle(VOCAB.filter(x => x.pos !== v.pos)).slice(0, 2).map(x => x.s.replace('___', v.a));
    return { sec: 'Vocabulary', kind: 'Use it correctly', q: `Which sentence uses <b>${esc(v.a)}</b> correctly?`, o: four(v.s.replace('___', v.a), wrongs), a: v.s.replace('___', v.a), key: spKey(v), label: `using "${v.a}"` }; },
  sentence(v) { v = v || choose(VOCAB, 1, x => 'sent:' + x.w)[0];
    return { sec: 'Vocabulary', kind: 'Write a sentence', t: 'sentence', v, q: `Write your own sentence using <b>${esc(v.w)}</b>.`, a: v.w, key: 'sent:' + v.w, label: `sentence with "${v.w}"` }; },
  // ---------- Grammar ----------
  plural() { const [w, pl] = choose(PLURALS, 1, p => 'pl:' + p[0])[0];
    return { sec: 'Grammar', kind: 'Plurals', q: `one ${esc(w)} → two <span class="gap">&nbsp;</span>`, o: four(pl, wrongPlurals(w, pl).concat([w + 's'])), a: pl, key: 'pl:' + w, label: `${w} → ${pl}`, why: PLURAL_RULE(w) }; },
  proper() { const p = choose(PROPER, 1, x => 'pn:' + x)[0];
    return { sec: 'Grammar', kind: 'Proper nouns', q: 'Which word should start with a capital letter?', o: four(p.toLowerCase(), shuffle(COMMON).slice(0, 3)), a: p.toLowerCase(), key: 'pn:' + p, label: p, why: `${p} is a special name (proper noun).` }; },
  article() { const a = choose(ARTICLES.map((x, i) => ({ ...x, i })), 1, x => 'ar:' + x.i)[0]; const cap = /^___/.test(a.s);
    return { sec: 'Grammar', kind: 'Articles', q: (a.ctx ? `<span class="ctxline">${esc(a.ctx)}</span><br>` : '') + gapHTML(esc(a.s)), o: cap ? ['A', 'An', 'The', '–'] : ['a', 'an', 'the', '–'], a: cap && a.a !== '–' ? a.a[0].toUpperCase() + a.a.slice(1) : a.a, key: 'ar:' + a.i, label: a.s.replace('___', a.a), why: a.why }; },
  pronoun() { const i = choose(PRONOUNS.map((p, i) => i), 1, i => 'pr:' + i)[0]; const [np, pr] = PRONOUNS[i];
    return { sec: 'Grammar', kind: 'Subject pronouns', q: `Which pronoun can replace <b>${esc(np)}</b>?`, o: four(pr, shuffle(['I', 'You', 'He', 'She', 'It', 'We', 'They'].filter(x => x !== pr))), a: pr, key: 'pr:' + i, label: `${np} → ${pr}` }; },
  be() { const b = choose(BE.map((x, i) => ({ ...x, i })), 1, x => 'be:' + x.i)[0];
    return { sec: 'Grammar', kind: 'am / is / are', q: gapHTML(esc(b.s)), o: /^___/.test(b.s) ? ['Am', 'Is', 'Are'] : ['am', 'is', 'are'], a: b.a, key: 'be:' + b.i, label: b.s.replace('___', b.a), why: b.why }; },
  haveGot() { const g = choose(HAVEGOT.map((x, i) => ({ ...x, i })), 1, x => 'hg:' + x.i)[0];
    return { sec: 'Grammar', kind: 'Have got', q: gapHTML(esc(g.s)), o: ['has got', 'have got', "hasn't got", "haven't got"], a: g.a, key: 'hg:' + g.i, label: g.s.replace('___', g.a), why: g.why }; },
  shortAns() { const x = choose(SHORTANS.map((s, i) => ({ ...s, i })), 1, s => 'sa:' + s.i)[0];
    return { sec: 'Grammar', kind: 'Have got · short answers', q: `${esc(x.q)} ${x.yes ? '✅' : '❌'}`, o: four(x.a, shuffle(SHORT_OPTS.filter(o => o !== x.a && (o.startsWith(x.yes ? 'Yes' : 'No') || Math.random() < .3)))), a: x.a, key: 'sa:' + x.i, label: `${x.q} ${x.a}`, why: 'he / she / it → has · hasn\'t   ·   I / you / we / they → have · haven\'t' }; },
  container() { const c = choose(CONTAINERS, 1, x => 'ct:' + x.thing)[0];
    return { sec: 'Grammar', kind: 'Countable & uncountable', q: `a <span class="gap">&nbsp;</span> of ${esc(c.thing)} ${c.e}`, o: four(c.c, shuffle(CONTAINER_WORDS.filter(x => x !== c.c && !(c.alt || []).includes(x)))), a: c.c, key: 'ct:' + c.thing, label: `a ${c.c} of ${c.thing}` }; },
  there() { const t = choose(THERE.map((x, i) => ({ ...x, i })), 1, x => 'th:' + x.i)[0];
    return { sec: 'Grammar', kind: 'There is / are · some / any', q: gapHTML(esc(t.s)), o: t.o, a: t.a, key: 'th:' + t.i, label: t.s.replace('___', t.a), why: t.why }; },
  countSort() { const all = [...COUNTABLE.map(w => [w, 'Countable']), ...UNCOUNTABLE.map(w => [w, 'Uncountable'])]; const [w, a] = choose(all, 1, x => 'cu:' + x[0])[0];
    return { sec: 'Grammar', kind: 'Countable & uncountable', q: `Can you count <b>${esc(w)}</b> one by one?`, o: ['Countable', 'Uncountable'], a, key: 'cu:' + w, label: `${w} (${a.toLowerCase()})` }; },
  fixMC() { const f = choose(FIXIT.map((x, i) => ({ ...x, i })), 1, x => 'fx:' + x.i)[0]; const good = fixedSentence(f);
    const alt = f.opts.filter(o => o !== f.fix)[0]; const bad2 = f.t.map((w, k) => k === f.bad ? (alt === '–' ? '' : alt) : w).filter(Boolean).join(' ');
    return { sec: 'Grammar', kind: 'Find the correct sentence', q: 'Which sentence is correct?', o: four(good, [f.t.join(' '), bad2]), a: good, key: 'fx:' + f.i, label: good, why: f.why }; },
  fixType() { const f = choose(FIXIT.map((x, i) => ({ ...x, i })), 1, x => 'fx:' + x.i)[0];
    return { sec: 'Grammar', kind: 'Fix it · write it correctly', t: 'fixtype', broken: f.t.join(' '), q: `This sentence has ONE mistake. Write it correctly:<br><span class="broken">${esc(f.t.join(' '))}</span>`, a: fixedSentence(f), key: 'fx:' + f.i, label: fixedSentence(f), why: f.why }; },
  // ---------- Journeys ----------
  jMC() { const all = allJQ(); const { q, Jr, k } = choose(all, 1, x => jqKey(x.Jr.L, x.k))[0];
    const same = Jr.qs.filter(x => x !== q).map(x => x.chunks.join(' ')), diff = shuffle(all.filter(x => x.Jr !== Jr)).slice(0, 2).map(x => x.q.chunks.join(' '));
    return { sec: 'Journeys', kind: `Journeys · ${Jr.title}`, q: esc(q.q), o: four(q.chunks.join(' '), [...shuffle(same).slice(0, 1), ...diff]), a: q.chunks.join(' '), key: jqKey(Jr.L, k), label: Jr.title }; },
  jType(pick) { const { q, Jr, k } = pick || choose(allJQ(), 1, x => jqKey(x.Jr.L, x.k))[0]; const model = q.chunks.join(' ');
    return { sec: 'Journeys', kind: `Journeys · ${Jr.title} · write it`, t: 'jtype', q: esc(q.q), a: model, kw: keyWords(model), key: jqKey(Jr.L, k), label: Jr.title }; },
  whichStory() { const Jr = pickOne(JOURNEYS);
    return { sec: 'Journeys', kind: 'Journeys · Which story?', q: `Which story is this? <br><i>"${esc(Jr.about)}"</i>`, o: four(Jr.title, shuffle(JOURNEYS.filter(x => x !== Jr)).map(x => x.title)), a: Jr.title, key: 'js:' + Jr.L, label: Jr.title }; },
  // ---------- Reading ----------
  readMC() { const p = pickOne(PASSAGES); const q = pickOne(p.qs.filter(x => x.t === 'mc'));
    return { sec: 'Reading', kind: 'Reading', passage: p, q: esc(q.q), o: shuffle([...q.o]), a: q.o[q.a], key: rdKey(p.id, p.qs.indexOf(q)), label: `${p.title}: ${q.q}` }; },
  factOp() { const x = pickOne(FO_POOL());
    return { sec: 'Reading', kind: 'Fact or opinion?', q: `${esc(x.s)}<br>Is this a fact or an opinion?`, o: ['Fact', 'Opinion'], a: x.a === 'fact' ? 'Fact' : 'Opinion', key: 'fo:' + x.s.slice(1, 20), label: 'fact / opinion', why: x.why }; },
  // ---------- Writing ----------
  hook() { const hk = pickOne(HOOKS);
    return { sec: 'Writing', kind: 'Writing · Hooks', q: `Topic: <b>"${esc(hk.topic)}"</b><br>Which sentence is the best hook?`, o: shuffle([...hk.o]), a: hk.o[hk.a], key: 'hk:' + hk.topic, label: 'hooks' }; },
  writing() { const r = Math.random();
    if (r < .34) { const u = pickOne(UPGRADES); return { sec: 'Writing', kind: 'Writing · Power words', q: `${esc(u.s).replace(esc(u.boring), `<u>${esc(u.boring)}</u>`)}<br>Which vocab word could replace the underlined words?`, o: shuffle([...u.o]), a: u.a, key: 'up:' + u.a, label: u.a }; }
    if (r < .67) { const i = Math.floor(Math.random() * SENSES.length), se = SENSES[i]; return { sec: 'Writing', kind: 'Writing · Senses', q: `"${esc(se.t)}"<br>Which sense does this detail use?`, o: ['see', 'hear', 'smell', 'taste', 'feel'], a: se.a, key: 'sn:' + i, label: se.t }; }
    const [qq, aa] = pickOne([['Which word starts the conclusion of an essay?', 'In conclusion'], ['Which word starts the FIRST detail in the body?', 'First'], ['Which word starts the LAST detail in the body?', 'Finally']]);
    return { sec: 'Writing', kind: 'Writing · Transitions', q: qq, o: four(aa, shuffle(['First', 'Next', 'Finally', 'In conclusion', 'Because'])), a: aa, key: 'tr:' + aa, label: aa }; },
};
/* tag every generated question with the generator that made it (used by the Glitch Box to rebuild it) */
for (const k of Object.keys(QB)) { const f = QB[k]; QB[k] = (...a) => { const q = f(...a); if (q) q.gen = k; return q; }; }
/* ---------- rebuild the exact question for one item key (Glitch Box) ---------- */
const GEN_BY_PREFIX = { sp: 'spellType', form: 'ending', mean: 'meaning', pic: 'picture', sent: 'sentence', pl: 'plural', pn: 'proper', ar: 'article', pr: 'pronoun', be: 'be', hg: 'haveGot', sa: 'shortAns', ct: 'container', th: 'there', cu: 'countSort', fx: 'fixType', jq: 'jMC' };
const FORCEABLE = new Set(['spellMC', 'spellType', 'ending', 'meaning', 'picture', 'sentence', 'plural', 'proper', 'article', 'pronoun', 'be', 'haveGot', 'shortAns', 'container', 'there', 'countSort', 'fixMC', 'fixType', 'jMC', 'jType']);
const SPECIAL_PREFIX = ['rd', 'fo', 'hk', 'up', 'sn', 'tr', 'js', 'sci'];
const canReplay = key => { const p = String(key).split(':')[0]; return !!GEN_BY_PREFIX[p] || SPECIAL_PREFIX.includes(p); };
function qForKey(key, gen) {
  const parts = String(key).split(':'), pre = parts[0];
  try {
    if (pre === 'sci') return sciQ(key);
    if (pre === 'rd') { const p = PASSAGES.find(x => x.id === parts[1]), k = +parts[2], q = p && p.qs[k]; if (!q) return null;
      if (q.t === 'mc') return { sec: 'Reading', kind: 'Reading', passage: p, q: esc(q.q), o: shuffle([...q.o]), a: q.o[q.a], key, label: `${p.title}: ${q.q}` };
      if (q.t === 'fo') return { sec: 'Reading', kind: 'Fact or opinion?', passage: p, q: esc(q.q), o: ['Fact', 'Opinion'], a: q.a === 'fact' ? 'Fact' : 'Opinion', key, label: `${p.title}: ${q.q}`, why: q.why };
      if (q.t === 'order') { const right = q.items.join(' → '); const wr = [1, 2, 3].map(() => shuffle(q.items).join(' → ')).filter(x => x !== right);
        return { sec: 'Reading', kind: 'Reading · order', passage: p, q: 'Which list is in the right order?', o: four(right, wr.length ? wr : [[...q.items].reverse().join(' → ')]), a: right, key, label: `${p.title}: order` }; }
      return null; }
    if (pre === 'fo') { const x = FO_POOL().find(x => 'fo:' + x.s.slice(1, 20) === key); return x && { sec: 'Reading', kind: 'Fact or opinion?', q: `${esc(x.s)}<br>Is this a fact or an opinion?`, o: ['Fact', 'Opinion'], a: x.a === 'fact' ? 'Fact' : 'Opinion', key, label: 'fact / opinion', why: x.why }; }
    if (pre === 'hk') { const hk = HOOKS.find(x => 'hk:' + x.topic === key); return hk && { sec: 'Writing', kind: 'Writing · Hooks', q: `Topic: <b>"${esc(hk.topic)}"</b><br>Which sentence is the best hook?`, o: shuffle([...hk.o]), a: hk.o[hk.a], key, label: 'hooks' }; }
    if (pre === 'up') { const u = UPGRADES.find(x => 'up:' + x.a === key); return u && { sec: 'Writing', kind: 'Writing · Power words', q: `${esc(u.s).replace(esc(u.boring), `<u>${esc(u.boring)}</u>`)}<br>Which vocab word could replace the underlined words?`, o: shuffle([...u.o]), a: u.a, key, label: u.a }; }
    if (pre === 'sn') { const se = SENSES[+parts[1]]; return se && { sec: 'Writing', kind: 'Writing · Senses', q: `"${esc(se.t)}"<br>Which sense does this detail use?`, o: ['see', 'hear', 'smell', 'taste', 'feel'], a: se.a, key, label: se.t }; }
    if (pre === 'tr') { const aa = parts.slice(1).join(':'); const qq = { 'In conclusion': 'Which word starts the conclusion of an essay?', First: 'Which word starts the FIRST detail in the body?', Finally: 'Which word starts the LAST detail in the body?' }[aa]; return qq && { sec: 'Writing', kind: 'Writing · Transitions', q: qq, o: four(aa, shuffle(['First', 'Next', 'Finally', 'In conclusion', 'Because'])), a: aa, key, label: aa }; }
    if (pre === 'js') { const Jr = JOURNEYS.find(x => String(x.L) === parts[1]); return Jr && { sec: 'Journeys', kind: 'Journeys · Which story?', q: `Which story is this? <br><i>"${esc(Jr.about)}"</i>`, o: four(Jr.title, shuffle(JOURNEYS.filter(x => x !== Jr)).map(x => x.title)), a: Jr.title, key, label: Jr.title }; }
    const g = gen && FORCEABLE.has(gen) ? gen : GEN_BY_PREFIX[pre];
    if (!g) return null;
    FORCE = key; const q = QB[g](); FORCE = null;
    return q && q.key === key ? q : null;
  } catch (e) { FORCE = null; return null; }
}

const SECTION_KINDS = {
  Vocabulary: ['spellMC', 'spellType', 'ending', 'meaning', 'picture', 'useIt', 'sentence'],
  Grammar: ['plural', 'proper', 'article', 'pronoun', 'be', 'haveGot', 'shortAns', 'container', 'there', 'countSort', 'fixMC', 'fixType'],
  Journeys: ['jMC', 'jType', 'whichStory'],
  Reading: ['readMC', 'factOp'],
  Writing: ['hook', 'writing'],
};

/* ---------- sentence checker (for "use it in a sentence") ---------- */
function wordForms(v) {
  const w = v.w, f = new Set([w, v.a, w + 's', w + 'es', w + 'ed', w + 'd', w + 'ing', w + 'ly', w.replace(/e$/, 'ing'), w.replace(/y$/, 'ies'), w.replace(/y$/, 'ied'), w + 'ful', w + 'ness']);
  if (w === 'confer') f.add('conferred').add('conferring');
  if (w === 'extreme') f.add('extremely');
  if (w === 'talent') f.add('talented');
  return [...f];
}
function checkSentence(v, text) {
  const t = text.trim(), issues = [];
  const words = (t.match(/[A-Za-z']+/g) || []);
  const lower = words.map(x => x.toLowerCase());
  const used = wordForms(v).some(f => lower.includes(f.toLowerCase()));
  if (!used) issues.push(`Use the word "${v.w}" (or a form of it, like "${v.a}").`);
  if (!/^[A-Z"]/.test(t)) issues.push('Start with a capital letter.');
  if (!/[.!?]["']?$/.test(t)) issues.push('End with a full stop, ? or !');
  if (words.length < 6) issues.push('Make it longer: 6 words or more.');
  const sim = keyWords(t).filter(x => keyWords(v.s).includes(x)).length;
  if (words.length && sim >= Math.max(4, keyWords(v.s).length - 1)) issues.push('Too close to the example. Make your own!');
  return { ok: !issues.length, issues };
}

/* ---------- one renderer for every question type ---------- */
async function askQ(hold, q, { num, total } = {}) {
  hold.append(h('div', { class: 'secrow' }, h('span', { class: 'secchip s-' + q.sec.toLowerCase() }, q.sec), h('span', { class: 'kind' }, q.kind + (num ? ` · Question ${num} of ${total}` : ''))));
  if (q.passage) hold.append(h('div', { class: 'minipassage' }, h('b', {}, q.passage.title), q.passage.paras.map(t => h('p', {}, t))));
  if (q.img) hold.append(h('div', { class: 'telescope', style: { width: 'min(230px,50vw)' } }, h('img', { src: q.img, alt: '' })));
  hold.append(h('div', { class: 'prompt' }, speakBtn(() => q.say || plainText(q.q)), h('span', { html: q.q })));
  if (q.say) setTimeout(() => speak(q.say), 250); else readOut(plainText(q.q));
  let ok; let picked = null;
  if (!q.t) {
    const long = q.o.some(o => o.length > 28);
    const wrap = h('div', { class: 'opts' + (long ? ' col' : '') }); hold.append(wrap);
    ok = await askChoice(hold, { options: q.o, answer: q.a, wrap, onPick: (k, o) => picked = o });
    if (!ok && q.why) hold.append(h('div', { class: 'why pop' }, q.why));
    QGEN = q.gen || null; mark(q.key, ok, q.label, picked); QGEN = null;
    return ok;
  }
  if (q.t === 'type') {
    const inp = h('input', { autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', id: 'qin' });
    const go = h('button', { class: 'btn orange' }, 'Check ➜');
    hold.append(h('div', { class: 'typein' }, inp, go)); setTimeout(() => inp.focus(), 60);
    ok = await new Promise(res => { const sub = () => { if (!inp.value.trim()) return; inp.disabled = true; res((q.alts || [q.a]).some(x => norm(inp.value).replace(/[.!]$/, '') === x.toLowerCase())); }; go.onclick = sub; inp.onkeydown = e => { if (e.key === 'Enter') sub(); }; });
    inp.classList.add(ok ? 'ok' : 'no'); go.remove(); ok ? SFX.ok() : SFX.no();
    if (!ok) hold.append(h('div', { class: 'why pop' }, `Answer: ${q.a}${q.why ? '  ·  ' + q.why : ''}`));
    QGEN = q.gen || null; mark(q.key, ok, q.label, inp.value.trim()); QGEN = null;
    return ok;
  }
  // writing-style answers in a text box
  const ta = h('textarea', { class: 'answer', id: 'qta', style: { minHeight: q.t === 'fixtype' ? '70px' : '90px' }, placeholder: q.t === 'sentence' ? 'Write a full sentence…' : q.t === 'jtype' ? 'Answer in a full sentence…' : 'Write the whole sentence correctly…' });
  if (q.t === 'sentence') hold.append(h('div', { class: 'hint-line' }, `"${q.v.w}" means: ${MEANING[q.v.w]}. Your sentence should SHOW that meaning.`));
  const go = h('button', { class: 'btn orange' }, 'Check ➜');
  hold.append(ta, go); setTimeout(() => ta.focus(), 60);
  await new Promise(res => { go.onclick = () => { if (ta.value.trim().length > 2) res(); }; });
  go.remove(); ta.disabled = true;
  const text = ta.value.trim();
  if (q.t === 'sentence') {
    const r = checkSentence(q.v, text); ok = r.ok;
    S.sentences = S.sentences || []; S.sentences.push({ w: q.v.w, text, ok, t: Date.now() }); S.sentences = S.sentences.slice(-40); save();
    hold.append(ok ? h('div', { class: 'why pop', style: { background: '#C9F5DF' } }, '✓ Nice sentence!')
      : h('div', { class: 'why pop' }, h('b', {}, 'Fix-up checklist: '), r.issues.join(' '), h('br'), h('span', { style: { color: 'var(--ink2)' } }, 'Example: ' + q.v.s.replace('___', q.v.a))));
  } else if (q.t === 'fixtype') {
    const clean = s => norm(s).replace(/[.!?]+$/, '').replace(/\s+/g, ' ');
    ok = clean(text) === clean(q.a);
    hold.append(h('div', { class: 'why pop', style: ok ? { background: '#C9F5DF' } : null }, ok ? '✓ Fixed! ' + q.why : `Correct sentence: ${q.a}  ·  ${q.why}`));
  } else if (q.t === 'jtype') {
    const got = keyWords(text), hit = q.kw.filter(k => got.some(g => g === k || g.startsWith(k.slice(0, 5)))).length;
    const startsOK = /^[A-Z]/.test(text), endsOK = /[.!?]$/.test(text);
    ok = hit >= Math.ceil(q.kw.length * .55) && startsOK && endsOK;
    hold.append(h('div', { class: 'modelans pop', style: { color: '#E9FFF6' } }, '📻 Model answer: ' + q.a),
      h('div', { class: 'hint-line' }, `Key ideas you included: ${hit} of ${q.kw.length}${startsOK ? '' : ' · Start with a capital letter'}${endsOK ? '' : ' · End with a full stop'}`));
  }
  ok ? SFX.ok() : SFX.no();
  QGEN = q.gen || null; mark(q.key, ok, q.label, text); QGEN = null;
  return ok;
}

/* ---------- readiness (shared by Today's Mission and the parent page) ---------- */
function sectionKeys() {
  return {
    Vocabulary: [...VOCAB.map(spKey), ...VOCAB.map(v => meanKey(v.w)), ...FORMS.map(formKey), ...Object.keys(PICS).map(picKey)],
    Grammar: [...PLURALS.map(p => 'pl:' + p[0]), ...[...PROPER, ...COMMON].map(w => 'pn:' + w), ...[...COUNTABLE, ...UNCOUNTABLE].map(w => 'cu:' + w), ...CONTAINERS.map(c => 'ct:' + c.thing), ...THERE.map((t, i) => 'th:' + i), ...ARTICLES.map((a, i) => 'ar:' + i), ...PRONOUNS.map((p, i) => 'pr:' + i), ...BE.map((b, i) => 'be:' + i), ...HAVEGOT.map((g, i) => 'hg:' + i), ...SHORTANS.map((x, i) => 'sa:' + i), ...FIXIT.map((x, i) => 'fx:' + i)],
    Journeys: allJQ().map(x => jqKey(x.Jr.L, x.k)),
    Reading: PASSAGES.flatMap(p => p.qs.map((q, k) => rdKey(p.id, k))),
  };
}
function readiness() {
  const K = sectionKeys(), out = {};
  for (const [s, keys] of Object.entries(K)) {
    const its = keys.map(k => S.items[k]).filter(Boolean);
    const r = its.reduce((t, x) => t + x.r, 0), w = its.reduce((t, x) => t + x.w, 0);
    const cov = its.length / keys.length, acc = r + w ? r / (r + w) : 0;
    out[s] = { cov, acc, pct: cov * .45 + acc * Math.min(1, cov * 4) * .55, seen: its.length, total: keys.length };
  }
  const stages = Object.keys(S.log.stages || {}).length, sents = S.sentences || [], good = sents.filter(x => x.ok).length, essay = (S.log.stages || {}).write ? 1 : 0;
  const wcov = Math.min(1, (stages + Math.min(good, 5) + essay * 3) / 14), wacc = sents.length ? good / sents.length : (stages ? .8 : 0);
  out.Writing = { cov: wcov, acc: wacc, pct: wcov * .45 + wacc * Math.min(1, wcov * 4) * .55, seen: stages + good, total: 14, extra: `${stages}/6 essay skills · ${good} good sentences · essay ${essay ? 'done' : 'not yet'}` };
  return out;
}
