/* =========================================================
   WORDS · Journeys vocabulary & spelling, semester 2 (Lessons 8–15).
   Definitions and example sentences are exactly as on the class sheets.
   a = the word as it appears in the example sentence.
   Only lessons up to WORDS_NOW are used; raise it as class moves on.
   ========================================================= */
const WORDS_NOW = 11;
const WORDS = [
 // Lesson 8
 {w:'glorious',L:8,pos:'adj',def:'Very beautiful; magnificent',ex:'We saw a glorious sunset.'},
 {w:'studio',L:8,pos:'n',def:'The place where an artist works',ex:'The artist was working on his painting in his studio.'},
 {w:'model',L:8,pos:'adj',def:'Being a small or miniature version of something',ex:"This isn't a real airplane. It's just a model airplane."},
 {w:'concerned',L:8,pos:'adj',def:'Worried or anxious',ex:'The concerned citizens went to the town meeting to talk about the typhoon.'},
 {w:'smear',L:8,pos:'v',def:'To become spread or blurred',ex:'The ink smeared easily.',a:'smeared'},
 {w:'ruin',L:8,pos:'v',def:'To damage beyond repair; wreck',ex:'She ruined the sand castle by stepping on it.',a:'ruined'},
 {w:'yank',L:8,pos:'v',def:'To pull with a sudden, sharp movement',ex:'We yanked the heavy door open.',a:'yanked'},
 {w:'streak',L:8,pos:'v',def:'To mark with lines',ex:'The light seemed to streak across the sky.'},
 {w:'schedule',L:8,pos:'n',def:'A program of events, appointments, or classes',ex:'We have a full schedule of activities after school.'},
 {w:'feast',L:8,pos:'n',def:'A fancy meal; banquet',ex:'We prepared a feast for the wedding.'},
 // Lesson 9
 {w:'fault',L:9,pos:'n',def:'Responsibility for a mistake',ex:'Failing the test was my own fault because I did not study.'},
 {w:'borrow',L:9,pos:'v',def:'To ask someone to lend you something',ex:'May I borrow a pencil, please? Could you also lend me an eraser?'},
 {w:'reference',L:9,pos:'adj',def:'A book to which you can refer for informative facts',ex:'A dictionary is a reference book that tells us what certain words mean.'},
 {w:'faint',L:9,pos:'v',def:'To lose consciousness for a short time; pass out',ex:'She fainted after standing in the sun for too long at assembly.',a:'fainted'},
 {w:'genuine',L:9,pos:'adj',def:'Sincere; honest; real',ex:'They showed genuine interest in my work. They were actually excited about it.'},
 {w:'local',L:9,pos:'adj',def:'Something that comes from a nearby area',ex:'These sweet potatoes were grown in a local area called Banqiao.'},
 {w:'apologize',L:9,pos:'v',def:'To say one is sorry',ex:'Did you apologize to your mother for burning the pancakes?'},
 {w:'proof',L:9,pos:'n',def:'Evidence of truth or accuracy',ex:'We have proof that Jerry stole the cookies. Look! There is chocolate on his hands!'},
 {w:'slimy',L:9,pos:'adj',def:'Greasy, oozy, and slippery',ex:'The slimy mud made him slip and fall.'},
 {w:'insist',L:9,pos:'v',def:'To demand',ex:'I insisted on going to the beach. I really wanted to go there.',a:'insisted'},
 // Lesson 10
 {w:'debut',L:10,pos:'n',def:'The act of beginning something new',ex:'The juggler had his debut on television that night.'},
 {w:'discouraged',L:10,pos:'adj',def:'Having less hope, not believing in something',ex:"After losing the drama competition, the discouraged teacher realized that drama wasn't his strong point."},
 {w:'permission',L:10,pos:'n',def:'When you are allowed to do something',ex:'The teacher gave me permission to use the bathroom.'},
 {w:'tour',L:10,pos:'v',def:'To travel from place to place',ex:'We toured the world, from China to Timbuktu.',a:'toured'},
 {w:'triumph',L:10,pos:'n',def:'The fact of being victorious',ex:'It was a triumph when Brazil won the World Cup.'},
 {w:'stubborn',L:10,pos:'adj',def:'Difficult to deal with',ex:'The stubborn donkey did not want to move.'},
 {w:'haul',L:10,pos:'v',def:'To move from one place to another, as with a truck',ex:'I was hauling the bed from my house to hers when I heard the news.',a:'hauling'},
 {w:'mournful',L:10,pos:'adj',def:'Expressing sadness; sorrowful',ex:'The mournful owner buried his dog in the back of the yard.'},
 {w:'tower',L:10,pos:'v',def:'To rise very high above',ex:'Taipei 101 towered over the city.',a:'towered'},
 {w:'border',L:10,pos:'n',def:'The line that indicates a boundary',ex:'The Americans had to cross the Mexican border on their way to Central America.'},
 // Lesson 11
 {w:'whirling',L:11,pos:'adj',def:'To spin quickly',ex:'The whirling wind messed up her hair.'},
 {w:'rapidly',L:11,pos:'adv',def:'Done in quick or speedy fashion',ex:'The afterschool students wrote their homework rapidly.'},
 {w:'condense',L:11,pos:'v',def:'To change from a gas to a liquid form',ex:'Water in the atmosphere will condense to form clouds.'},
 {w:'source',L:11,pos:'n',def:'The point where something comes from',ex:'The source of the stream is melting water from the mountain.'},
 {w:'rotate',L:11,pos:'v',def:'To turn on an axis; revolve',ex:'The Earth is constantly rotating.',a:'rotating'},
 {w:'rage',L:11,pos:'v',def:'To move with great violence',ex:'Large storms can quickly rage through a city.'},
 {w:'experience',L:11,pos:'v',def:'To have something happen to oneself',ex:'We often experience earthquakes in Taiwan.'},
 {w:'ancient',L:11,pos:'adj',def:'Having existed for a long time; very old',ex:'The explorer discovered an ancient artifact.'},
 {w:'predict',L:11,pos:'v',def:'To tell about in advance; to guess what will happen',ex:'I predict that it will rain later because there are lots of gray clouds in the sky.'},
 {w:'registered',L:11,pos:'v',def:'To show some kind of information, as on a scale or other device',ex:'The scale registered the weight of the apples.'},
 // Lesson 12
 {w:'tremble',L:12,pos:'v',def:'To shake',ex:"He trembles in winter when he doesn't wear a hat.",a:'trembles'},
 {w:'wreckage',L:12,pos:'n',def:'The remains of something that has been broken, like a car or airplane',ex:'The wreckage of the car was hauled away.'},
 {w:'slab',L:12,pos:'n',def:'A broad, flat, thick piece, as of bread, stone, or meat',ex:'My mother threw a slab of steak on the grill to cook.'},
 {w:'possession',L:12,pos:'n',def:'Something that is owned; belonging',ex:'They fled the burning building, leaving their possessions behind.',a:'possessions'},
 {w:'tenement',L:12,pos:'n',def:'An old apartment house that is badly maintained',ex:'My grandfather grew up in a tenement that had holes in the roof.'},
 {w:'crush',L:12,pos:'v',def:'To press, squeeze, or bear down on with enough force to break or injure',ex:'The tree fell, crushing the car.',a:'crushing'},
 {w:'rubble',L:12,pos:'n',def:'Broken or crumbled material, as brick, that is left when a building falls down.',ex:'The building exploded and left rubble everywhere.'},
 {w:'debris',L:12,pos:'n',def:'The scattered remains of something broken or destroyed',ex:'The man used a bulldozer to clear away the debris after the storm.'},
 {w:'timber',L:12,pos:'n',def:'A long, heavy piece of wood for building; beam',ex:'The carpenter laid down several timbers that he was going to use to build the house.',a:'timbers'},
 {w:'construct',L:12,pos:'v',def:'To make by fitting parts together; build',ex:'We constructed a bookcase.',a:'constructed'},
 // Lesson 13
 {w:'alert',L:13,pos:'adj',def:'Quick to notice any danger',ex:'The zebras must remain alert, or the lions might eat them.'},
 {w:'display',L:13,pos:'v',def:'To show an emotion, skill, or quality',ex:'I displayed my bravery when I caught the large, hairy spider!',a:'displayed'},
 {w:'huddle',L:13,pos:'v',def:'Crowd together; nestle closely',ex:'They huddled together for warmth.',a:'huddled'},
 {w:'stranded',L:13,pos:'adj',def:'Describing a boat, person, or sea creature stuck on a beach',ex:'Damien and Edward were stranded on the remote island! They could not leave!'},
 {w:'explorer',L:13,pos:'n',def:'A person who discovers a new area',ex:'Amelia was a brave explorer who explored the vast rainforest to discover new creatures and plants.'},
 {w:'photographer',L:13,pos:'n',def:'A person who takes pictures with a camera',ex:'The school photographer took our class pictures recently.'},
 {w:'bulky',L:13,pos:'adj',def:'Taking up much space; large and difficult to carry',ex:'I have a heavy, bulky school bag.'},
 {w:'temperature',L:13,pos:'n',def:'Measurements of hot and cold',ex:'During the day, the desert is very hot, but at night it becomes colder as the temperature drops.'},
 {w:'weariness',L:13,pos:'n',def:'A feeling of being very tired',ex:"You could see the weariness on the students' faces after they had a four hour test!"},
 {w:'particularly',L:13,pos:'adv',def:'In a focused, precise manner',ex:'This summer was a particularly hot one.'},
 // Lesson 14
 {w:'excess',L:14,pos:'adj',def:'More than enough of something (usually too much!)',ex:'There is plenty of food to be found now, maybe even excess.'},
 {w:'scarce',L:14,pos:'adj',def:"When there isn't enough of something such as food, money, or other things",ex:'The ants fight ants from other colonies over food, which is becoming scarce.'},
 {w:'social',L:14,pos:'adj',def:'Animals and insects that breed or nest in colonies.',ex:'Ants and bees are social insects.'},
 {w:'storage',L:14,pos:'n',def:'The way of storing something for future use',ex:'Inside the anthill, an ant transfers food into a chamber for storage.'},
 {w:'transport',L:14,pos:'v',def:'To move something or someone from one place to another',ex:'The ants collect as much food as possible and transport it back to the anthill.'},
 {w:'thousand',L:14,pos:'adj',def:"A large number that isn't exact or clear",ex:'Ant colonies are habitats to thousands, even millions, of ants.',a:'thousands'},
 {w:'information',L:14,pos:'n',def:'Facts about something or someone',ex:'Ants communicate information to other ants by making clicking sounds.'},
 {w:'drone',L:14,pos:'n',def:'Male bees that are larger than the worker bees, who are all females',ex:'The drones choose a baby female bee to become the queen.',a:'drones'},
 {w:'nectar',L:14,pos:'n',def:'A sugary fluid in flowers collected by bees to turn in to honey',ex:'Flowers provide bees with nectar which they turn in to honey.'},
 {w:'production',L:14,pos:'n',def:'The total amount of something that is made',ex:'The U.S state of North Dakota had the largest honey production in 2007.'},
 // Lesson 15
 {w:'affect',L:15,pos:'v',def:'To have an effect upon something or someone',ex:'Pollution affects the air by making it difficult to breathe.',a:'affects'},
 {w:'directly',L:15,pos:'adv',def:'With nothing or no one in between',ex:'Edward walked directly to the pretty girl, and did not stop or change direction.'},
 {w:'habitat',L:15,pos:'n',def:'Places where many different animals or plants live',ex:'Forests and oceans are types of habitats for different plants and animals.',a:'habitats'},
 {w:'species',L:15,pos:'n',def:'A group of living organisms that have lots of similar individuals',ex:'The oceans have many different species of sharks such as the hammerhead and great white.'},
 {w:'trace',L:15,pos:'n',def:'A very small amount of something',ex:'Wash your hands thoroughly or else traces of dirt and germs might not get washed off.',a:'traces'},
 {w:'organism',L:15,pos:'n',def:'An individual form of life, such as a plant or an animal',ex:'We saw a lot of different kinds of organisms in the aquarium.',a:'organisms'},
 {w:'variety',L:15,pos:'n',def:'A number of different things within the same group or category',ex:'There is a variety of students in the classroom.'},
 {w:'ban',L:15,pos:'v',def:'To forbid by making illegal; to not allow',ex:'Fishing is banned in some places to protect the fish.',a:'banned'},
 {w:'radiation',L:15,pos:'n',def:'Energy that travels through space as rays or waves',ex:"Sunscreen helps protect people from the sun's radiation."},
 {w:'resemble',L:15,pos:'v',def:'Have a similar appearance to or qualities in common with someone or something',ex:'Many people resemble the dog that they have!'},
];
WORDS.forEach(v => { v.a = v.a || v.w; const re = new RegExp('\\b' + v.a + '\\b', 'i'); v.s = v.ex.replace(re, '___'); });
const wordsNow = (L = 'all') => WORDS.filter(v => v.L <= WORDS_NOW && (L === 'all' || v.L === L));
/* meaning and using the word; spelling kinds (sp, ty) are kept but switched off for now */
const WORD_KINDS = ['df', 'mn', 'fit', 'use'];
const wordKeys = (L = 'all', kinds = WORD_KINDS) => wordsNow(L).flatMap(v => kinds.map(k => `w:${k}:${v.w}`));
/* wrong spellings that look like real slips (drop, swap, double, vowel mix-up) */
function slips(w) {
  const out = new Set(misspell(w).filter(x => x !== w));
  for (let i = 1; i < w.length - 1 && out.size < 6; i++) if (w[i] === w[i + 1]) out.add(w.slice(0, i) + w.slice(i + 1));
  for (let i = 2; i < w.length - 1 && out.size < 6; i += 2) out.add(w.slice(0, i) + w.slice(i + 1));
  const all = new Set(WORDS.flatMap(v => [v.w, v.a])); return shuffle([...out].filter(x => x !== w && x.length > 2 && !all.has(x)));
}
function wordQ(key) {
  const [, k, w] = key.split(':'), v = WORDS.find(x => x.w === w); if (!v) return null;
  const mates = shuffle(WORDS.filter(x => x !== v && x.L === v.L)).concat(shuffle(WORDS.filter(x => x.L !== v.L && x.L <= WORDS_NOW)));
  const gap = esc(v.s).replace('___', '<span class="gap">&nbsp;</span>'), inUse = esc(v.ex).replace(new RegExp('\\b' + v.a + '\\b', 'i'), m => `<b>${m}</b>`);
  const base = { sec: 'Vocabulary', key, gen: null, wq: 1 }, lesson = `Lesson ${v.L}`;
  // easier wrong answers: words of a different kind (verb / noun / adjective) come first
  const easy = [...mates.filter(x => x.pos !== v.pos), ...mates.filter(x => x.pos === v.pos)];
  if (k === 'mn') return { ...base, kind: `${lesson} · Which word?`, q: `Which word means: <span class="w-def">${esc(v.def)}</span><span class="w-ex">“${gap}”</span>`, o: four(v.w, mates.map(x => x.w)), a: v.w, label: `${v.w}: ${v.def}`, why: v.ex, clue: `It starts with "${v.w[0]}".` };
  if (k === 'df') return { ...base, kind: `${lesson} · Meaning`, q: `What does <b>${esc(v.w)}</b> mean?<span class="w-ex">“${inUse}”</span>`, o: four(v.def, mates.map(x => x.def)), a: v.def, label: `${v.w}: ${v.def}`, why: v.ex };
  if (k === 'fit') return { ...base, kind: `${lesson} · Use the word`, q: `${gap}<span class="w-ex">Which word fits?</span>`, o: four(v.a, easy.map(x => x.a)), a: v.a, label: v.ex, why: `${v.a}: ${v.def}`, clue: `The word means: ${v.def}` };
  if (k === 'use') { const wrong = easy.slice(0, 2).map(x => x.ex.replace(new RegExp('\\b' + x.a + '\\b', 'i'), v.a));
    return { ...base, kind: `${lesson} · Use the word`, q: `Which sentence uses <b>${esc(v.a)}</b> the right way?`, o: four(v.ex, wrong), a: v.ex, label: `using "${v.a}"`, why: `${v.w}: ${v.def}` }; }
  if (k === 'sp') return { ...base, kind: `${lesson} · Spell it right`, q: clueGap(v.s, v.def), o: four(v.a, slips(v.a)), a: v.a, label: v.a, clue: `It starts with "${v.a.slice(0, 3)}"` };
  if (k === 'ty') return { ...base, kind: `${lesson} · Spelling`, t: 'type', q: `🔊 Listen and spell the word.<br><span class="clue">(${esc(v.def)})</span>`, say: `${v.w}. ${v.ex} ${v.w}.`, a: v.w, alts: [v.w], label: v.w, why: v.ex };
  return null;
}
