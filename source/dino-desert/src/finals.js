// Lemon's finals question bank (from the class materials Frank sent on 25 Dec 2026).
// Every item is ONE fact asked several different ways (vs = its versions). The question box picks a version each time,
// by level: easy (choose, true/false, match), hard (mostly typing and spelling), nochoice (type, spell, number, order).
// Every vocabulary word has a meaning item and at least three sentences of its own to complete (Frank, 25 Dec).
// tp = the home it belongs to: L9..L14 (Story Island), sci1..sci6 (Science Island), W9..W14 (Word Island).

const ch = (q, a, o) => ({ k: 'choice', q, a, o: o.includes(a) ? o : [a, ...o] });
const tf = (q, a) => ({ k: 'tf', q, a: a ? 'True' : 'False' });
const ty = (q, a, alt) => ({ k: 'type', q, a, alt });
const tl = (q, a, x = '') => ({ k: 'tiles', q, a, x });
const nm = (q, a, unit) => ({ k: 'num', q, a: String(a), unit });
const or = (q, a) => ({ k: 'order', q, a });
const mt = (q, pairs) => ({ k: 'match', q, pairs });
const R = tp => (...vs) => ({ s: 'Reading', tp, vs });
const Sc = tp => (...vs) => ({ s: 'Science', tp, vs });

// ======================= STORY ISLAND (Reading, Lessons 9–14) =======================
const L9 = R('L9'), L10 = R('L10'), L11 = R('L11'), L12 = R('L12'), L13 = R('L13'), L14 = R('L14');
// Only the comprehension questions on Lemon's English Review S1E2 (Regular group), answered the way its answer key does
// (Frank, 28 Dec: no questions on small details of the stories). Each question is asked as a pick, and some also as a typed key word.
const STORY = [
  // ---- Lesson 9 · Puppets Around the World
  L9(ch('Where was the first puppet made?', 'in Egypt', ['in Japan', 'in China']), ty('The first puppets were made in ___. (a country)', 'Egypt')),
  L9(ch('What are shadow puppets made of? How do they move?', 'They are made of paper and moved by sticks.', ['They are made of wood and moved by strings.', 'They are made of cloth and moved by hand.']),
    ty('Shadow puppets are made of ___ and moved by sticks.', 'paper')),
  L9(ch('How do people make Bunraku puppets move smoothly?', 'Three people work together to move one puppet.', ['One person pulls long strings.', 'A machine moves the puppet.']),
    ty('Bunraku puppets: ___ men work together to move one puppet.', 'three', ['3'])),
  L9(ch('What can people learn from puppet shows?', 'history, news and a lesson', ['how to cook dinner', 'how to build a house'])),
  L9(ch('When do fans give applause during a puppet show?', 'when a hero fights a dragon', ['when the lights go off', 'when a puppet falls asleep'])),
  // ---- Lesson 10 · Aleck's Big Ideas
  L10(ch('When and where was Aleck born?', 'in Scotland in 1847', ['in America in 1900', 'in Japan in 1847']), ty('Aleck was born in ___ in 1847.', 'Scotland')),
  L10(ch('What does the wheat machine do?', 'It takes the shell off wheat.', ['It plants wheat seeds.', 'It bakes bread.']), ty('The wheat machine takes the ___ off wheat.', 'shell')),
  L10(ch('Why was Aleck curious about sound?', 'He wanted to help his mom and deaf people hear.', ['He wanted to be a famous singer.', 'He wanted to make loud noises.'])),
  L10(ch('What job did Aleck do in the United States?', 'He was a teacher.', ['He was a farmer.', 'He was a doctor.']), ty('In the United States, Aleck was a ___.', 'teacher')),
  L10(ch('What do you call the machine that sends messages through a wire?', 'a telephone', ['a television', 'a radio']), ty('The machine that sends messages through a wire is a ___.', 'telephone')),
  // ---- Lesson 11 · Sports, Exactly
  L11(ch('Why did people start to use cameras in sports games?', 'It can be very hard to see who wins a close race.', ['Cameras make the games longer.', 'The players wanted photos of themselves.'])),
  L11(ch('Which came first: stopwatches or instant replay?', 'the stopwatch', ['instant replay', 'They came at the same time.'])),
  L11(ch('What sport does not use instant replay and listens to the referee\'s decision?', 'soccer', ['tennis', 'football']), ty('___ games do not use instant replay on the field.', 'Soccer')),
  L11(ch('What happens when there is a false start in a race?', 'The athletes go back to the starting line and start over.', ['The race is over and nobody wins.', 'The runner who moved first wins.'])),
  // ---- Lesson 12 · Anansi's Bad Hair Day
  L12(ch('What is Anansi like?', 'He is lazy and full of excuses.', ['He is hard-working and honest.', 'He is shy and quiet.']), ty('Anansi is ___ and full of excuses.', 'lazy')),
  L12(ch('What was Anansi\'s wife cooking?', 'bean stew', ['corn soup', 'fish pie']), ty('Anansi\'s wife was cooking bean ___.', 'stew')),
  L12(ch('What does Anansi pick in the field?', 'corn', ['beans', 'flowers']), ty('In the field, Anansi picked ___.', 'corn')),
  L12(ch('Why does Anansi tell his wife it is "Hat-Shaking Day"?', 'He hid the hot bean stew in his hat and doesn\'t want her to know.', ['It is a real holiday in his village.', 'His hat is full of bugs.'])),
  // ---- Lesson 13 · Little Mud-Face
  L13(ch('How is Strong Wind different from the other characters?', 'Most people cannot see him. Only Bright Eyes can.', ['He is the tallest one in the village.', 'He can fly like a bird.'])),
  L13(ch('What is Strong Wind\'s bowstring made of?', 'a rainbow', ['a spider web', 'gold']), ty('Strong Wind\'s bowstring is made of a ___.', 'rainbow')),
  L13(ch('How did Little Mud-Face get her name?', 'Her arms and face were always dirty.', ['She liked to play in the rain.', 'She was born next to a muddy river.'])),
  L13(ch('How is Little Mud-Face different from her sisters?', 'She was honest, and her sisters were not.', ['She was older than her sisters.', 'She was meaner than her sisters.']),
    ty('Little Mud-Face was ___, and her sisters were not.', 'honest')),
  // ---- Lesson 14 · Dogs That Help
  L14(ch('Why must a dog go to school before it can become a helper dog?', 'There is a lot to learn.', ['It has to learn to read.', 'It has to make friends with cats.'])),
  L14(ch('How are a helper dog and its owner partners?', 'They take care of and help each other.', ['They play soccer together.', 'They go to school together every day.'])),
  L14(ch('What are two ways a person can take care of a dog?', 'Take it out to run and feed it healthy food.', ['Give it candy and keep it inside all day.', 'Let it sleep outside in the rain.'])),
  L14(ch('What are two things a helper dog might do for a person who can\'t walk?', 'It can pick things up and turn the lights on and off.', ['It can drive a car and cook dinner.', 'It can read books and write letters.'])),
];

// ======================= WORD ISLAND (the highlighted words of Lessons 9–14) =======================
// each word: what it means, and at least three sentences of its own (___ marks the word)
export const WORDS = {
  W1: [['familiar', 'well known; you have seen it before', ['This song sounds ___. I have heard it many times.', 'Grandma\'s house is ___ to me. I go there every week.', 'Dash knows this trail well. It is ___ to him.', 'I saw a ___ face in the crowd. It was my teacher!']],
    ['jerky', 'stopping and starting suddenly, not smooth', ['The old bus made ___ stops, and we bumped our heads.', 'The robot walked with ___ steps: stop, go, stop, go.', 'Bunraku puppets never make ___ moves. They move smoothly.']],
    ['vacant', 'empty; nobody is there', ['The seats were ___ because nobody came.', 'The nest was ___. The eggs had already hatched.', 'No one lives in that ___ house.']],
    ['applause', 'clapping to show you like something', ['When the show ended, there was loud ___.', 'The hero won, and the fans gave ___.', 'Lemon bowed when he heard the ___.']],
    ['shadow', 'a dark shape made when something blocks the light', ['The puppet made a big ___ on the screen.', 'My ___ follows me when I walk in the sun.', 'We sat in the cool ___ of the tree.']],
    ['hollow', 'empty inside', ['The skunk sleeps in that ___ log.', 'Long ago, hand puppets in China were made of ___ wood.', 'The drum is loud because it is ___ inside.']],
    ['strange', 'weird; not normal', ['The cat made a ___ noise when the dog barked.', 'What is that ___ smell?', 'A purple dino with five horns? How ___!']]],
  W2: [['invention', 'something new that someone makes for the first time', ['The telephone was Aleck\'s most famous ___.', 'My ___ is a hat that keeps the rain off and plays music.', 'The light bulb was a great ___.']],
    ['genius', 'a very, very smart person', ['Aleck was a ___ who had many big ideas.', 'You solved that puzzle so fast! You are a ___!', 'Only a ___ could build a machine that talks.']],
    ['laboratory', 'a room where scientists do tests', ['Aleck and Tom worked late in their ___.', 'The scientist wore goggles in her ___.', 'The ___ was full of wires, tubes and tools.']],
    ['experiment', 'a test to find something out', ['We did an ___ to see if a plant grows in the dark.', 'During one ___, Aleck spilled something on his clothes.', 'Let\'s do an ___ to find out which ball bounces highest.']],
    ['deaf', 'not able to hear', ['The old woman is ___, so she can\'t hear us calling.', 'Aleck\'s mother was ___.', 'Some ___ people talk with their hands.']],
    ['advice', 'an idea from someone about what you should do', ['My teacher gave me good ___: read the question twice.', 'Grandpa\'s ___ was to drink lots of water.', 'Ask a grown-up for ___ if you are not sure what to do.']],
    ['footsteps', 'the sounds or marks your feet make when you walk', ['I heard loud ___ in the hall.', 'We followed the dino\'s ___ in the sand.', 'Walk softly so nobody hears your ___.']]],
  W3: [['fraction', 'a small part of something', ['A ___ of a second is a tiny bit of time.', 'Only a ___ of the cake was left.', 'She won the race by a ___ of a second.']],
    ['improved', 'got better', ['Her score ___ from 75% to 90%.', 'People ___ the cameras, so they took faster photos.', 'My reading ___ because I practised every day.']],
    ['athletes', 'people who are good at or trained in sports', ['My parents were ___ when they were young.', 'The ___ ran around the track.', 'Soccer players and swimmers are ___.']],
    ['compete', 'to try to win', ['Ten runners will ___ in the race.', 'Referees do not want to ___ with machines.', 'The two teams will ___ for the cup.']],
    ['replay', 'a showing of something that happened before', ['We watched the ___ of the goal in slow motion.', 'The instant ___ showed it was a home run.', 'Let\'s watch the ___ to see who crossed the line first.']],
    ['instant', 'happening right away, right now', ['In an ___, the lights came on.', '___ noodles are ready very fast.', 'The sad dino felt better the ___ his friend came.']],
    ['linked', 'connected or joined', ['The cameras are ___ to a computer.', 'We ___ arms and walked together.', 'The two islands are ___ by a bridge.']],
    ['insists', 'says strongly that something must happen', ['Mr. Patrick ___ that we wear our masks in class.', 'Mom ___ that I brush my teeth every night.', 'The coach ___ that we warm up before we play.']],
    ['umpire', 'the person who makes the calls in a baseball or tennis game', ['The ___ shouted, "Strike three!"', 'The ___ said the ball was a foul.', 'In tennis, the ___ sits in a tall chair.']]],
  W4: [['hollered', 'shouted loudly', ['The old man ___ at the kids to get off his lawn.', '"When do we eat?" Anansi ___.', 'The coach ___, "Run faster!"']],
    ['scowled', 'made an angry face', ['Anansi\'s wife ___ when she saw him being lazy.', 'The grumpy dino ___ at the rain.', 'He ___ because he lost the game.']],
    ['risky', 'not safe; something bad might happen', ['Buying a new house right now is a ___ move.', 'Slurping hot stew from the pot was ___.', 'Climbing that tall tree is ___.']],
    ['tugged', 'pulled hard', ['Anansi ___ his hat down over his head.', 'The puppy ___ on the rope.', 'I ___ the door, but it would not open.']],
    ['simmering', 'cooking slowly and bubbling gently', ['The beans are in the ___ pot.', 'The bean stew was ___ on the fire.', 'Soup is ___ on the stove for dinner.']],
    ['scurried', 'moved fast with short, quick steps', ['The mouse ___ under the bed.', 'Anansi ___ home when he smelled the stew.', 'The baby dinos ___ back to their mom.']],
    ['suspiciously', 'in a way that shows you do not trust someone', ['Anansi\'s wife looked at him ___.', 'The cat sniffed the new food ___.', 'The guard watched the raiders ___.']],
    ['lounge', 'to sit or lie back in a lazy, relaxed way', ['Anansi liked to ___ in the shade all day.', 'On Sundays, we ___ on the sofa.', 'The lions ___ in the sun after lunch.']],
    ['ashamed', 'feeling bad about something you did', ['He was ___ of his exam score.', 'Anansi was ___ and hid in the tall grass.', 'I felt ___ after I was rude to my friend.']],
    ['punished', 'made to have a bad result for doing something wrong', ['He was ___ because he broke the rules.', 'The puppy was ___ for chewing the shoes.', 'If you cheat in the game, you will be ___.']]],
  W5: [['rugged', 'rough and rocky', ['It is very dangerous to go on that ___ road.', 'Little Mud-Face walked over the ___ land.', 'Brick\'s feet are tough enough for ___ ground.']],
    ['steep', 'going up sharply; hard to climb', ['They are learning how to climb up that ___ wall.', 'The hill was so ___ that she climbed slowly.', 'We zoomed down the ___ slide.']],
    ['mist', 'a cloud near the ground, like fog but not so thick', ['The lake was covered in ___, so it was hard to see.', 'In the morning, ___ floated over the river.', 'The ___ made everything look grey and soft.']],
    ['fondly', 'with love or liking', ['Strong Wind looked at Rainbow Star ___.', 'Grandpa smiled ___ at the baby dinos.', 'She talks ___ about her best friend.']],
    ['tribe', 'a group of families who live together and share the same ways', ['Everyone in the ___ came to the feast.', 'The ___ lived beside the lake.', 'Long ago, the ___ told this story around the fire.']],
    ['bowstring', 'the string on a bow that shoots arrows', ['Strong Wind\'s ___ was made from a rainbow.', 'Pull back the ___ to shoot the arrow.', 'The ___ snapped, so he made a new one.']],
    ['wigwam', 'a round home made of poles covered with bark or skins', ['The ___ of the tribe is very cozy and comfortable.', 'Smoke came out of the top of the ___.', 'The family slept inside their ___.']],
    ['canoe', 'a narrow boat that you paddle', ['We paddled the ___ down the river.', 'Strong Wind came home in his ___.', 'Sit still, or the ___ will tip over!']]],
  W6: [['partners', 'a team that works together and helps each other', ['The teacher said we can choose our ___ for this class.', 'The dog and its owner live as ___.', 'Dash and Lemon are ___ on every ride.']],
    ['ability', 'something you can do', ['Some people do not have the ___ to hear.', 'Birds have the ___ to fly.', 'Dogs have an amazing ___ to smell.']],
    ['lying', 'resting flat (lying down)', ['The dog was ___ on the rug.', 'The cat is ___ in the sun.', 'A baby dino was ___ in the nest, fast asleep.']],
    ['loyal', 'always on your side; a true friend', ['A ___ friend is honest and supportive.', 'Helper dogs are heroes and ___ friends.', 'Tops stays with Dash. He is very ___.']],
    ['wheelchair', 'something you use when you can\'t walk', ['A helper dog can push a ___.', 'My grandpa uses a ___ to get around.', 'The ramp helps people in a ___ get inside.']],
    ['nudged', 'pushed gently', ['He ___ my arm, so I looked at him.', 'The hearing dog ___ its owner when the doorbell rang.', 'Tops ___ Dash to wake him up.']],
    ['grown-ups', 'adults', ['My teachers and parents are ___.', 'Ask the ___ before you cross the road.', 'The ___ talked while the kids played.']]],
};
// the review's weekly sentences: put the words in order (and the key word in the gap).
// 'harvest' is on none of the word lists (Dec 25 playtest), so its sentence is only built, never asked as a gap.
const WEEKLY = [['W1', 'The skunk sleeps in that hollow log.', 'hollow'], ['W6', 'He was my partner for the science project.', 'partner'], ['W4', 'The old man hollered at the kids to get off his lawn.', 'hollered'],
  ['W4', 'The harvest was good this year because of all the rain.', null], ['W1', 'The cat made a strange noise when the dog barked.', 'strange'], ['W3', 'My parents were athletes when they were young.', 'athletes'],
  ['W5', 'We paddled the canoe down the river.', 'canoe'], ['W6', 'I am a loyal fan of the Taiwan baseball team.', 'loyal']];
const pickX = (w, n = 2) => { const al = 'aeiourstnlcdmpbgh'.split('').filter(c => !w.includes(c)); return al.sort(() => Math.random() - .5).slice(0, n).join(''); };
const shuffled = a => a.slice().sort(() => Math.random() - .5);
const WORD = [];
// Lemon is in the Regular group (Frank, 25 and 27 Dec). His review sheet lists lounge, umpire, risky, punished, grown-ups, wigwam and deaf
// in its Regular word boxes, so no word is left out any more (27 Dec). Kept as an empty list in case an Advanced-only word turns up.
export const ADV_ONLY = [];
for (const tp in WORDS) {
  const set = WORDS[tp].filter(w => !ADV_ONLY.includes(w[0])), words = set.map(w => w[0]);
  // wrong options come from the same lesson's words and are picked fresh every time the question is asked (a version can be a function)
  const others = w => shuffled(words.filter(x => x !== w)).slice(0, 3);
  // vocabulary is about meaning (Frank, 28 Dec): Lemon only picks the right meaning, never spells a vocabulary word
  const means = w => shuffled(set.filter(x => x[0] !== w)).slice(0, 2).map(x => x[1]);
  set.forEach(([w, mean, sents]) => {
    const why = `"${w}" means ${mean}.`;
    WORD.push({ s: 'Words', tp, word: w, why, vs: [
      () => ch(`What does "${w}" mean?`, mean, [mean, ...means(w)]),
      () => ch(`What does "${w}" mean?`, mean, [mean, ...means(w)]),
    ] });
    // its sentences: read the word in a sentence, then pick what it means
    sents.forEach(s0 => WORD.push({ s: 'Words', tp, word: w, why: s0.replace('___', w) + ' ' + why, vs: [
      () => ch(`${s0.replace('___', '“' + w + '”')} What does "${w}" mean here?`, mean, [mean, ...means(w)]),
    ] }));
  });
}

WEEKLY.forEach(([tp, sent, key]) => { const words = sent.replace(/\.$/, '').split(' '); words[words.length - 1] += '.';
  const vs = [or('Put the words in order to make the sentence.', words), or('Make the sentence.', words)];
  if (false && key) { const gap = sent.replace(new RegExp('\\b' + key + '\\b'), '___'), pool = (WORDS[tp] || []).map(w => w[0]).filter(x => !ADV_ONLY.includes(x) && x !== key && x !== key + 's' && x + 's' !== key);
    const ent = Object.values(WORDS).flat().find(w => w[0] === key || w[0] === key + 's' || w[0] + 's' === key);
    vs.push(() => ch(gap, key, [key, ...shuffled(pool).slice(0, 2)]), ty(gap + ` (Type the missing word${ent ? `: it means "${ent[1]}"` : ''}, ${key[0]}…)`, key)); }
  WORD.push({ s: 'Words', tp, why: sent, vs }); });

// ======================= SPELLING (Lemon's spelling lists, Lessons 8–14, typed by Frank on 28 Dec) =======================
// Spelling words are NOT the vocabulary words. In a fight the word is read out loud (the browser's own voice) and Lemon types it.
// Words that sound like other words (Lesson 12 and a few more) are read in a sentence, like a spelling test.
export const SPELL = {
  SP8: ['knock', 'knew', 'knee', 'knife', 'knot', 'wreck', 'wrap', 'write', 'stretch', 'watch', 'itch', 'patch', 'wrinkle', 'knuckle'],
  SP9: ['clown', 'powder', 'frown', 'crowd', 'power', 'crown', 'thousand', 'round', 'sound', 'count', 'cloud', 'blouse', 'mountain', 'coward'],
  SP10: ['talk', 'wall', 'salt', 'always', 'chalk', 'raw', 'crawl', 'lawn', 'awful', 'cross', 'cloth', 'cost', 'often', 'strawberry'],
  SP11: ['choice', 'point', 'voice', 'join', 'oil', 'coin', 'noise', 'spoil', 'joint', 'toy', 'boy', 'joy', 'poison', 'destroy'],
  SP12: ['hole', 'whole', 'its', 'it\'s', 'hear', 'here', 'won', 'one', 'our', 'hour', 'their', 'there', 'peace', 'piece'],
  SP13: ['couldn\'t', 'hasn\'t', 'haven\'t', 'doesn\'t', 'aren\'t', 'wouldn\'t', 'I\'d', 'what\'s', 'let\'s', 'there\'s', 'he\'s', 'they\'re', 'wasn\'t', 'weren\'t'],
  SP14: ['barking', 'March', 'artist', 'market', 'acorn', 'horse', 'storm', 'north', 'chore', 'stork', 'thorn', 'forest', 'fortune'],
};
export const SPELL_RULE = { SP8: 'Silent k (kn), silent w (wr) and -tch', SP9: 'ow and ou, like in "cow"', SP10: 'a, aw and o, like in "talk" and "saw"', SP11: 'oi and oy, like in "boy"',
  SP12: 'Homophones: words that sound the same', SP13: 'Contractions: two words made short with \'', SP14: 'ar and or, like in "car" and "horn"' };
// a sentence for each word that sounds like another word, and for each contraction (heard, not shown)
export const SPELL_SAY = {
  knew: 'I knew the answer.', knot: 'Tie a knot in the rope.', wrap: 'Wrap the present.', write: 'Write your name.', round: 'The ball is round.', raw: 'Don\'t eat raw meat.',
  hole: 'The mouse ran into a hole.', whole: 'He ate the whole cake.', its: 'The dog wagged its tail.', 'it\'s': 'It\'s a sunny day.', hear: 'I can hear the bird.', here: 'Come over here.',
  won: 'Our team won the game.', one: 'I have one dog.', our: 'This is our house.', hour: 'Wait one hour.', their: 'They washed their hands.', there: 'Put the box over there.',
  peace: 'The two kings made peace.', piece: 'Can I have a piece of cake?',
  'couldn\'t': 'I couldn\'t find my shoe.', 'hasn\'t': 'She hasn\'t eaten lunch.', 'haven\'t': 'We haven\'t seen it.', 'doesn\'t': 'He doesn\'t like rain.', 'aren\'t': 'They aren\'t home.',
  'wouldn\'t': 'The door wouldn\'t open.', 'I\'d': 'I\'d like some juice.', 'what\'s': 'What\'s your name?', 'let\'s': 'Let\'s go to the park.', 'there\'s': 'There\'s a cat on the roof.',
  'he\'s': 'He\'s my brother.', 'they\'re': 'They\'re my friends.', 'wasn\'t': 'It wasn\'t me.', 'weren\'t': 'We weren\'t late.',
  March: 'My birthday is in March.', horse: 'She rides a horse.', chore: 'Washing dishes is a chore.', stork: 'A stork is a big bird.' };
export const spellSay = w => SPELL_SAY[w] ? `${w}. ${SPELL_SAY[w]} ${w}.` : `${w}. ${w}.`;
const SPELLING = Object.entries(SPELL).flatMap(([tp, list]) => list.map(w => ({ s: 'Spelling', tp, word: w, why: SPELL_RULE[tp] + '.',
  vs: [{ k: 'type', q: 'Listen and spell the word. 🔊', a: w, say: spellSay(w), alt: w === 'March' ? ['march'] : undefined }] })));

// ======================= SCIENCE ISLAND (Ch. 3 Food and Nutrients, Ch. 6 Animals) =======================
const S1 = Sc('sci1'), S2 = Sc('sci2'), S3 = Sc('sci3'), S4 = Sc('sci4'), S5 = Sc('sci5'), S6 = Sc('sci6');
const SCIENCE = [
  // ---- sci1 · Food and nutrients (Feast kitchen)
  S1(ch('Why do we need food?', 'to stay alive', ['to stay alive', 'only to feel full', 'only to grow tall']),
    tf('We need food to stay alive.', true), tf('Our body only uses energy when we run.', false),
    ch('When does our body use energy?', 'all the time, even when we sleep', ['all the time, even when we sleep', 'only when we run', 'only when we eat']),
    ty('Our body needs ___ to move and do activities. (e…)', 'energy')),
  S1(ch('Food contains…', 'nutrients', ['nutrients', 'germs', 'plaque']),
    ty('Food contains ___ that our body needs. (n…)', 'nutrients', ['nutrient']), tl('Spell what food contains.', 'nutrients', 'a'),
    tf('Food contains nutrients.', true)),
  S1(ch('Meat and eggs give us…', 'proteins', ['proteins', 'carbohydrates', 'calcium']),
    ch('Which foods give us proteins?', 'meat and eggs', ['meat and eggs', 'rice and corn', 'butter and ice cream']),
    tf('Meat and eggs are rich in proteins.', true), ty('Meat and eggs give us ___. (p…)', 'proteins', ['protein'])),
  S1(ch('Rice and corn give us…', 'carbohydrates', ['carbohydrates', 'proteins', 'vitamin A']),
    ch('Which foods give us carbohydrates?', 'rice and corn', ['rice and corn', 'meat and eggs', 'carrots and mangoes']),
    tf('Noodles and bread give us carbohydrates.', true), tl('Spell the nutrient in rice, noodles and bread.', 'carbohydrates')),
  S1(ch('Milk and spinach give us…', 'calcium', ['calcium', 'fats', 'proteins']),
    ch('Which foods give us calcium?', 'milk and spinach', ['milk and spinach', 'butter and ice cream', 'rice and corn']),
    tf('Milk is rich in calcium.', true), tl('Spell the nutrient in milk.', 'calcium', 'e')),
  S1(ch('Carrots and mangoes give us…', 'vitamin A', ['vitamin A', 'vitamin C', 'fats']),
    ch('Which foods give us vitamin A?', 'carrots and mangoes', ['carrots and mangoes', 'meat and eggs', 'butter and ice cream']),
    ty('Carrots and mangoes give us vitamin ___.', 'A'), tf('Carrots are rich in vitamin A.', true)),
  S1(ch('Butter and ice cream have lots of…', 'fats and sugar', ['fats and sugar', 'calcium', 'proteins']),
    mt('Which nutrient does each food give you?', [['meat and eggs', 'proteins'], ['rice and corn', 'carbohydrates'], ['milk and spinach', 'calcium'], ['carrots and mangoes', 'vitamin A'], ['butter and ice cream', 'fats and sugar']]),
    mt('Match each food to its nutrient.', [['eggs', 'proteins'], ['corn', 'carbohydrates'], ['spinach', 'calcium']]),
    tf('Ice cream is rich in proteins.', false)),
  S1(ch('Which nutrient gives our body energy?', 'carbohydrates', ['carbohydrates', 'calcium', 'vitamin A']),
    tf('Carbohydrates give us energy.', true), ty('Carbohydrates give our body ___. (e…)', 'energy')),
  S1(ch('Proteins help us…', 'grow and build our muscles', ['grow and build our muscles', 'see in the dark', 'stay cool']),
    tf('Proteins help build our muscles.', true), ty('Proteins help build our ___. (m…)', 'muscles'), tl('Spell what proteins help build.', 'muscles', 'a')),
  S1(ch('Fats help our body to store energy and keep us…', 'warm', ['warm', 'cool', 'thirsty']),
    tf('Fats keep our body warm.', true), ty('Fats help our body ___ energy. (s…)', 'store')),
  S1(ch('Vitamins and minerals help our body…', 'work properly', ['work properly', 'store fat', 'feel sleepy']),
    ty('Vitamins and ___ help our body work properly.', 'minerals'), tf('Vitamins and minerals help keep our body healthy.', true)),
  S1(ch('Vitamin A is good for our…', 'eyes', ['eyes', 'hair', 'feet']),
    ch('Vitamin C helps keep us from…', 'falling sick', ['falling sick', 'growing tall', 'feeling warm']),
    tf('Vitamin A is good for our eyes.', true), tf('Vitamin C makes us fall sick.', false),
    mt('Match each nutrient to its job.', [['vitamin A', 'good eyes'], ['vitamin C', 'stops us falling sick'], ['calcium', 'strong bones and teeth'], ['carbohydrates', 'energy']])),
  S1(ch('Calcium builds strong bones and…', 'teeth', ['teeth', 'hair', 'eyes']),
    tf('Calcium helps build strong bones and teeth.', true), ty('Calcium builds strong ___ and teeth.', 'bones')),

  // ---- sci2 · Our teeth (Dino dentist)
  S2(ch('How many sets of teeth do we grow?', '2', ['1', '2', '3']), nm('How many sets of teeth do we grow?', 2),
    tf('We grow two sets of teeth.', true), tf('We only get one set of teeth.', false)),
  S2(ch('How many milk teeth do we have?', '20', ['20', '32', '10']), nm('How many milk teeth do we have?', 20),
    tf('We have 20 milk teeth.', true), ty('Our first teeth are called ___ teeth. (m…)', 'milk')),
  S2(ch('How many permanent teeth do we have?', '32', ['20', '28', '32']), nm('How many permanent teeth do we have?', 32),
    tf('We have 32 permanent teeth.', true), ch('Which teeth stay for our whole life?', 'permanent teeth', ['permanent teeth', 'milk teeth', 'baby teeth'])),
  S2(ch('How many types of permanent teeth are there?', '4', ['2', '4', '6']), nm('How many types of teeth are there?', 4),
    or('Front to back: put the teeth in order.', ['incisors', 'canines', 'premolars', 'molars'])),
  S2(ch('Which teeth cut food?', 'incisors', ['incisors', 'molars', 'canines']), ch('What do incisors do?', 'cut', ['cut', 'grind', 'tear']),
    tf('Incisors cut our food.', true), tl('Spell the teeth that cut.', 'incisors', 'a')),
  S2(ch('Which teeth tear food?', 'canines', ['canines', 'incisors', 'premolars']), ch('What do canines do?', 'tear', ['tear', 'cut', 'grind']),
    tf('Canines tear our food.', true), tl('Spell the teeth that tear.', 'canines', 'o')),
  S2(ch('Which teeth chew and crush food?', 'premolars', ['premolars', 'incisors', 'canines']), ch('What do premolars do?', 'chew and crush', ['chew and crush', 'cut', 'tear']),
    tf('Premolars chew and crush food.', true), ty('The teeth that chew and crush are the ___. (p…)', 'premolars', ['premolar'])),
  S2(ch('Which teeth grind food?', 'molars', ['molars', 'canines', 'incisors']), ch('What do molars do?', 'grind', ['grind', 'tear', 'cut']),
    tf('Molars grind our food.', true), tl('Spell the teeth that grind.', 'molars', 'e')),
  S2(mt('Match each tooth to its job.', [['incisors', 'cut'], ['canines', 'tear'], ['premolars', 'chew and crush'], ['molars', 'grind']]),
    mt('Match each tooth to its job.', [['incisors', 'cut'], ['canines', 'tear'], ['molars', 'grind']]),
    ch('A raptor has lots of sharp teeth for tearing. They are like our…', 'canines', ['canines', 'molars', 'premolars'])),

  // ---- sci3 · Healthy teeth and water (Spring and brushing rock)
  S3(tf('Vitamin C is good for our gums.', true), ch('Which vitamin is good for our gums?', 'vitamin C', ['vitamin C', 'vitamin A', 'calcium'])),
  S3(tf('We should change our toothbrush every year.', false), ch('Should you change your toothbrush only once a year?', 'No, more often', ['No, more often', 'Yes', 'Never change it'])),
  S3(tf('We should eat lots of food that has sugar.', false), ch('Which is good for our teeth?', 'eating less sugar', ['eating less sugar', 'eating lots of candy', 'never brushing'])),
  S3(tf('We should brush our teeth very hard.', false), ch('How should you brush your teeth?', 'gently', ['gently', 'very hard', 'only once a week'])),
  S3(tf('We can use a fork to take out food stuck between our teeth.', false), ch('What should you NOT use to clean between your teeth?', 'a fork', ['a fork', 'a toothbrush', 'dental floss'])),
  S3(tf('Mouthwash can kill germs in our mouth.', true), ch('What kills germs in our mouth?', 'mouthwash', ['mouthwash', 'candy', 'juice'])),
  S3(tf('A toothbrush and toothpaste remove plaque.', true), ch('What do we use to remove plaque?', 'a toothbrush and toothpaste', ['a toothbrush and toothpaste', 'a fork', 'a wet cloth']), tl('Spell what brushing removes.', 'plaque', 'ek')),
  S3(tf('We should visit the dentist every week.', false), ch('Do we need to visit the dentist every week?', 'No', ['No', 'Yes'])),
  S3(tf('Plaque can make our teeth decay.', true), ch('What can make our teeth decay?', 'plaque', ['plaque', 'water', 'calcium']), ty('Plaque can make our teeth ___. (d…)', 'decay')),
  S3(ch('How does water help our body?', 'It carries nutrients around the body.', ['It carries nutrients around the body.', 'It makes our hair grow.', 'It gives us fats.']),
    mt('How does water help us?', [['breaks down', 'food'], ['carries', 'nutrients'], ['takes away', 'waste'], ['keeps', 'body heat right']]),
    tf('Water helps take waste out of our body.', true), tf('Water makes us feel tired.', false)),
  S3(ch('When our body does not have enough water, we are…', 'dehydrated', ['dehydrated', 'healthy', 'sleepy']),
    ty('Not enough water in the body: we are ___. (de…)', 'dehydrated'),
    ch('Which is a sign of being dehydrated?', 'a headache and feeling tired', ['a headache and feeling tired', 'feeling cold and full', 'a runny nose']),
    tf('If you are dehydrated you may feel hot and thirsty.', true)),

  // ---- sci4 · Animal homes and sizes (Home builders)
  S4(or('From the tallest to the shortest.', ['giraffes', 'elephants', 'rhinos']), ch('Which is the tallest?', 'giraffe', ['giraffe', 'elephant', 'rhino']), ch('Which is the shortest?', 'rhino', ['giraffe', 'elephant', 'rhino'])),
  S4(or('From one colour to the most colourful.', ['gorillas', 'jaguars', 'parrots']), ch('Which animal is the most colourful?', 'parrot', ['parrot', 'gorilla', 'jaguar']), ch('Which animal has just one colour?', 'gorilla', ['gorilla', 'parrot', 'jaguar'])),
  S4(or('From the biggest to the smallest.', ['wolves', 'sloths', 'bats']), ch('Which is the smallest?', 'bat', ['bat', 'wolf', 'sloth']), ch('Which is the biggest?', 'wolf', ['wolf', 'sloth', 'bat'])),
  S4(mt('Where does each animal live?', [['snails', 'on land'], ['dolphins', 'in water'], ['turtles', 'on land and in water']]),
    ch('Where do dolphins live?', 'in water', ['in water', 'on land', 'in trees']), ch('Where do turtles live?', 'on land and in water', ['on land and in water', 'only in water', 'only on land']),
    tf('Butterflies live in water.', false), tf('Snails live on land.', true)),
  S4(mt('Match each animal to its home.', [['rabbits', 'a burrow'], ['frogs', 'a pond'], ['earthworms', 'the soil'], ['birds', 'a tree']]),
    ch('Where does a rabbit live?', 'in a burrow', ['in a burrow', 'in a pond', 'in a tree']), ch('Where does a frog live?', 'in a pond', ['in a pond', 'in the soil', 'in a burrow']),
    ch('Where does an earthworm live?', 'in the soil', ['in the soil', 'in a tree', 'in a pond']), ty('A rabbit lives in a ___. (b…)', 'burrow')),
  S4(ch('Animals live in ___ places.', 'different', ['different', 'the same', 'no']), ty('There are many kinds of ___ around us. (a…)', 'animals', ['animal']),
    tf('Animals come in different sizes, shapes and colours.', true), tf('All animals live in the same place.', false)),

  // ---- sci5 · Who eats what (Lunch line)
  S5(ch('An herbivore eats only…', 'plants', ['plants', 'meat', 'plants and meat']), ty('An animal that eats only plants is an ___. (h…)', 'herbivore'),
    tf('Herbivores eat only plants.', true), tl('Spell the word for a plant-eater.', 'herbivore', 'a')),
  S5(ch('A carnivore eats only…', 'other animals', ['other animals', 'plants', 'grass and fruit']), ty('A meat-eater is a ___. (c…)', 'carnivore'),
    tf('Carnivores eat only other animals.', true), tl('Spell the word for a meat-eater.', 'carnivore', 'e')),
  S5(ch('An omnivore eats…', 'plants and other animals', ['plants and other animals', 'only plants', 'only meat']), ty('An animal that eats plants AND meat is an ___. (o…)', 'omnivore'),
    tf('Omnivores eat both plants and animals.', true)),
  S5(mt('Herbivore, carnivore or omnivore?', [['koala', 'herbivore'], ['tiger', 'carnivore'], ['monkey', 'omnivore']]),
    mt('Herbivore, carnivore or omnivore?', [['hippo', 'herbivore'], ['eagle', 'carnivore'], ['duck', 'omnivore']]),
    mt('Herbivore, carnivore or omnivore?', [['caterpillar', 'herbivore'], ['shark', 'carnivore'], ['chicken', 'omnivore']]),
    mt('Herbivore, carnivore or omnivore?', [['elephant', 'herbivore'], ['coyote', 'carnivore'], ['rat', 'omnivore']])),
  S5(ch('Which animal is an herbivore?', 'elephant', ['elephant', 'wolf', 'snake']), ch('Which animal is an herbivore?', 'koala', ['koala', 'eagle', 'baboon']),
    ch('Which animal is NOT an herbivore?', 'frog', ['frog', 'koala', 'caterpillar']), tf('A grasshopper is an herbivore.', true)),
  S5(ch('Which animal is a carnivore?', 'coyote', ['coyote', 'hippo', 'grasshopper']), ch('Which animal is a carnivore?', 'eagle', ['eagle', 'panda', 'koala']),
    tf('A frog is a carnivore.', true), tf('A tiger is an herbivore.', false)),
  S5(ch('Which animal is an omnivore?', 'baboon', ['baboon', 'koala', 'coyote']), ch('Which animal is an omnivore?', 'hamster', ['hamster', 'shark', 'hippo']),
    tf('A monkey is an omnivore.', true), tf('A duck is a carnivore.', false)),
  S5(mt('Match each animal to its mouth parts.', [['elephant', 'flat teeth that grind leaves'], ['tiger', 'sharp teeth that tear meat'], ['snake', 'swallows its food whole']]),
    ch('Which animal has large flat teeth to chew and grind leaves?', 'elephant', ['elephant', 'tiger', 'snake']),
    ch('Which animal has very sharp teeth to tear meat but can\'t chew plants?', 'tiger', ['tiger', 'elephant', 'grasshopper']),
    ch('Which animal has no teeth, only fangs, and swallows its food whole?', 'snake', ['snake', 'baboon', 'elephant'])),
  S5(ch('A grasshopper has no teeth. Its mouth parts work like a…', 'cutter', ['cutter', 'grinder', 'straw']),
    ch('Which animal has different kinds of teeth to tear and chew?', 'baboon', ['baboon', 'snake', 'grasshopper']),
    tf('A snake chews its food with flat teeth.', false), ty('A snake has no teeth for chewing. It has ___. (f…)', 'fangs'),
    tf('Animals have different mouth parts because they eat different food.', true)),

  // ---- sci6 · How animals move, help us and need care (Movement meadow and vet hut)
  S6(mt('How does each animal move?', [['bat', 'wings'], ['seal', 'flippers'], ['blue tang', 'fins']]),
    mt('How does each animal move?', [['rabbit', 'legs'], ['snake', 'body'], ['bat', 'wings'], ['seal', 'flippers']]),
    ch('A bat flies with its…', 'wings', ['wings', 'fins', 'legs']), ch('A seal swims with its…', 'flippers', ['flippers', 'wings', 'legs'])),
  S6(ch('A snake slithers with its…', 'body', ['body', 'legs', 'fins']), ch('An earthworm crawls with its…', 'body', ['body', 'legs', 'wings']),
    tl('Spell it: the earthworm crawls with its ___.', 'body', 'ae'), tf('A snake moves with its body.', true)),
  S6(ch('A rabbit hops with its…', 'legs', ['legs', 'wings', 'fins']), ch('A blue tang swims with its…', 'fins', ['fins', 'legs', 'flippers']),
    ch('A millipede crawls with its…', 'legs', ['legs', 'body', 'wings']), tl('Spell it: a fish swims with its ___.', 'fins', 'ae')),
  S6(ch('A monkey swings with its arms, legs and…', 'tail', ['tail', 'fins', 'wings']), ch('A squirrel climbs with its…', 'legs and arms', ['legs and arms', 'wings', 'flippers']),
    ty('A monkey swings with its arms, legs and ___. (t…)', 'tail'), tf('A deer runs with its legs.', true)),
  S6(ch('Animals use different parts of their body to…', 'move', ['move', 'sleep', 'talk']), ty('Animals use different parts of their bodies to ___ in different ways.', 'move')),
  S6(mt('How are animals useful to us?', [['food', 'we drink milk'], ['objects', 'wool for sweaters'], ['work', 'rescue dogs save people']]),
    mt('How do animals help us?', [['food', 'chicken, fish, beef'], ['objects', 'wool for sweaters'], ['work', 'rescue dogs'], ['travel', 'camels in the desert']]),
    ch('Which animal carries people across the desert?', 'camel', ['camel', 'seal', 'snail']), ch('What can we make from wool?', 'sweaters', ['sweaters', 'shoes', 'milk'])),
  S6(tf('We should take an injured animal to the vet.', true), tf('It is okay to keep a fish tank\'s water dirty.', false),
    ch('Which is a good way to care for animals?', 'keep their homes clean', ['keep their homes clean', 'feed them only candy', 'leave their water dirty']),
    ch('Which is NOT a way to care for animals?', 'leave their water dirty', ['leave their water dirty', 'give them food, air and water', 'take them to the vet'])),
  S6(ch('Animals need enough food, air and…', 'water', ['water', 'toys', 'baths']), ty('We should take an injured animal to the ___.', 'vet'),
    tf('We should love and look after animals.', true), ty('We should ___ for animals. (c…)', 'care')),
];

// one line on why, for the items whose own versions don't already say it (shown after a miss, with the right answer)
{ const WHY = {
    'We should change our toothbrush every year.': 'Change your toothbrush more often than once a year.',
    'We should eat lots of food that has sugar.': 'Sugar is bad for our teeth, so eat less of it.',
    'We should brush our teeth very hard.': 'Brush your teeth gently.',
    'We can use a fork to take out food stuck between our teeth.': 'Use dental floss, not a fork, between your teeth.',
    'We should visit the dentist every week.': 'We don\'t need to visit the dentist every week.',
    'Butter and ice cream have lots of…': 'Butter and ice cream have lots of fats and sugar.',
    'How many types of permanent teeth are there?': 'There are 4 types: incisors, canines, premolars and molars.',
    'A rabbit hops with its…': 'A rabbit hops with its legs, and a blue tang swims with its fins.',
    'Animals use different parts of their body to…': 'Animals use different parts of their bodies to move.',
    'What is the lesson of the story?': 'Little Mud-Face teaches us to tell the truth.' };
  [...STORY, ...SCIENCE].forEach(it => { const v = it.vs[0]; if (WHY[v.q]) it.why = WHY[v.q]; }); }

// ======================= WORD ISLAND: the grammar homes (S1E2 review) =======================
const G = tp => (...vs) => ({ s: 'Grammar', tp, vs });
const G1 = G('G1'), G2 = G('G2'), G3 = G('G3');
const COUNT = ['pig', 'apple', 'children', 'watches', 'pen', 'dogs', 'cat', 'elephant', 'people', 'egg', 'umbrella', 'table', 'books', 'flowers', 'tomatoes', 'spoons', 'monkeys', 'pencils', 'plates', 'birds'];
const NONCOUNT = ['water', 'juice', 'milk', 'coffee', 'rice', 'bread', 'sugar', 'salt', 'jam', 'meat', 'snow', 'cheese', 'butter', 'flour', 'ice cream'];
const GRAMMAR = [
  // ---- G1: count and noncount nouns, a / an / the
  ...COUNT.slice(0, 12).map((n, i) => G1(ch(`Is "${n}" a count noun or a noncount noun?`, 'count noun', ['count noun', 'noncount noun']), tf(`"${n}" is a count noun. You can count it.`, true), ch(`Which one is a COUNT noun?`, n, [n, NONCOUNT[i % NONCOUNT.length], NONCOUNT[(i + 5) % NONCOUNT.length]]))),
  ...NONCOUNT.slice(0, 10).map((n, i) => G1(ch(`Is "${n}" a count noun or a noncount noun?`, 'noncount noun', ['count noun', 'noncount noun']), tf(`"${n}" is a count noun.`, false), ch(`Which one is a NONCOUNT noun?`, n, [n, COUNT[i], COUNT[i + 8]]))),
  G1(mt('Count or noncount?', [['apple', 'count'], ['water', 'noncount'], ['children', 'count '], ['milk', 'noncount ']].map(([a, b]) => [a, b])), mt('Count or noncount?', [['juice', 'noncount'], ['pen', 'count'], ['coffee', 'noncount '], ['people', 'count ']])),
  ...[['apple', 'an'], ['elephant', 'an'], ['egg', 'an'], ['umbrella', 'an'], ['orange T-shirt', 'an'], ['owl', 'an'], ['ice cream', 'an'], ['pig', 'a'], ['pen', 'a'], ['cat', 'a'], ['table', 'a'], ['hotdog', 'a'], ['truck', 'a'], ['movie', 'a'], ['bird', 'a'], ['dino', 'a']].map(([n, art]) =>
    G1(ch(`Which word goes in the gap?  ___ ${n}`, art, ['a', 'an', 'the']), ty(`Type "a" or "an":  ___ ${n}`, art), tf(`We say "${art === 'a' ? 'an' : 'a'} ${n}".`, false))),
  G1(ch('Why do we say "an apple"?', 'apple starts with a vowel sound (a, e, i, o, u)', ['apple starts with a vowel sound (a, e, i, o, u)', 'apple is red', 'apple is a big word']), tf('We use "an" before words that start with a, e, i, o, u.', true)),
  ...[['There is ___ elephant. The elephant is under a tree.', 'an'], ['There is an elephant. ___ elephant is under a tree.', 'The'], ['There is a hotdog. The hotdog is on ___ white plate.', 'a'], ['There is a truck. ___ truck is next to the street.', 'The'],
    ['He has ___ orange T-shirt. The T-shirt is in his closet.', 'an'], ['She watched a movie. ___ movie was funny.', 'The'], ['He saw ___ bird. The bird sat on a branch.', 'a'], ['He saw a bird. ___ bird sat on a branch.', 'The']].map(([q, a]) =>
    G1(ch(q, a, ['a', 'an', a === 'The' ? 'The' : 'the']), ty(q + ' (Type a, an or the.)', a, [a.toLowerCase()]))),
  G1(ch('We use "the" when…', 'we already know which one', ['we already know which one', 'it is the first time we say it', 'the word starts with a vowel']), tf('"There is a dog. The dog is brown." The second time we say "the".', true)),
  ...[['child', 'children'], ['person', 'people'], ['watch', 'watches'], ['dog', 'dogs'], ['tomato', 'tomatoes'], ['box', 'boxes']].map(([a, b]) => G1(ch(`One ${a}, two…`, b, [...new Set([b, a + 's', a + 'es', a])].slice(0, 3)), ty(`One ${a}, two ___.`, b), tl(`Spell the plural of "${a}".`, b, 'se'))),

  // ---- G2: is / are, many / much / a lot of, some / any, How much / How many
  ...[['There ___ a lot of people in the shop.', 'are'], ['There ___ a lot of juice on the table.', 'is'], ['There ___ many books in my room.', 'are'], ['There ___ many mountains in Taiwan.', 'are'], ['There ___ so much snow in England.', 'is'],
    ['There ___ not many plates in the sink.', 'are'], ['There ___ not much water in the tank.', 'is'], ['There ___ too much jam on my toast.', 'is'], ['There ___ so many birds in this tree.', 'are'], ['There ___ not much meat in this dish.', 'is']].map(([q, a]) =>
    G2(ch(q, a, ['is', 'are']), ty(q + ' (Type is or are.)', a))),
  ...[['There are ___ people in the shop.', 'many'], ['There is so ___ snow in England.', 'much'], ['There are not ___ plates in the sink.', 'many'], ['There is not ___ water in the tank.', 'much'], ['There is too ___ jam on my toast.', 'much'],
    ['There are so ___ birds in this tree.', 'many'], ['There is not ___ meat in this dish.', 'much'], ['I ate too ___ bread this morning.', 'much'], ['There are too ___ cars on the road.', 'many']].map(([q, a]) =>
    G2(ch(q, a, ['many', 'much']), ty(q + ' (Type many or much.)', a), ch(q.replace('___', '___ (count or noncount?)'), a === 'many' ? 'many, because you can count them' : 'much, because you can\'t count it', ['many, because you can count them', 'much, because you can\'t count it']))),
  G2(ch('Which can go with BOTH count and noncount nouns?', 'a lot of', ['a lot of', 'many', 'much']), tf('We can say "a lot of juice" and "a lot of books".', true), mt('Which word goes with it?', [['books', 'many'], ['juice', 'much'], ['apples', 'many '], ['rice', 'much ']])),
  ...[['There is much children in the classroom.', 'There are many children in the classroom.'], ['I ate too many bread this morning.', 'I ate too much bread this morning.'], ['There aren\'t many sugar in the jar.', 'There isn\'t much sugar in the jar.'],
    ['There isn\'t many butter.', 'There isn\'t much butter.'], ['There is many pencils on the table.', 'There are many pencils on the table.'], ['He buys so many cheese.', 'He buys so much cheese.'], ['She adds too many sugar to her coffee.', 'She adds too much sugar to her coffee.'], ['I use many milk to make pudding.', 'I use a lot of milk to make pudding.']].map(([bad, good]) =>
    G2(ch(`Fix the mistake: "${bad}"`, good, [good, bad, bad.replace(/many|much/, m => m === 'many' ? 'a many' : 'a much')]), tf(`"${bad}" is correct.`, false), or('Put the correct sentence in order.', good.replace(/\.$/, '').split(' ').map((w, i, a) => i === a.length - 1 ? w + '.' : w)))),
  ...[['___ there any students in the class?', 'Are', 'Yes, there are some.'], ['___ there any meat in the fridge?', 'Is', 'No, there isn\'t any.'], ['___ there any books on the shelf?', 'Are', 'No, there aren\'t any.'], ['___ there any salt?', 'Is', 'Yes, there is some.'], ['___ there any monkeys?', 'Are', 'Yes, there are some.']].map(([q, a, ans]) =>
    G2(ch(q, a, ['Is', 'Are']), ty(q + ' (Type Is or Are.)', a, [a.toLowerCase()]), ch(q.replace('___', a) + ' Pick the answer that fits.', ans, [ans, ans.includes('are') ? ans.replace(/are/g, 'is').replace('aren\'t', 'isn\'t') : ans.replace(/is/g, 'are').replace('isn\'t', 'aren\'t')]))),
  ...[['How ___ rice is on the plate?', 'much'], ['How ___ lions are in the zoo?', 'many'], ['How ___ flowers are on the table?', 'many'], ['How ___ jam is there?', 'much'], ['How ___ people are there?', 'many'], ['How ___ bread is there?', 'much'], ['How ___ apples are there?', 'many'], ['How ___ meat is there?', 'much']].map(([q, a]) =>
    G2(ch(q, a, ['much', 'many']), ty(q + ' (Type much or many.)', a))),
  ...[['There is some coffee.', 'There isn\'t any coffee.'], ['There are some tomatoes.', 'There aren\'t any tomatoes.'], ['There is some ice cream.', 'There isn\'t any ice cream.'], ['There are some cakes.', 'There aren\'t any cakes.']].map(([pos, neg]) =>
    G2(ch(`Make it NEGATIVE: "${pos}"`, neg, [neg, neg.replace('any', 'some'), neg.includes('isn\'t') ? neg.replace('isn\'t', 'aren\'t') : neg.replace('aren\'t', 'isn\'t')]), or(`Make it NEGATIVE: "${pos}"`, neg.replace(/\.$/, '').split(' ').map((w, i, a) => i === a.length - 1 ? w + '.' : w)))),
  G2(ch('We use "some" in…', 'positive sentences', ['positive sentences', 'negative sentences', 'every question']), ch('We use "any" in…', 'negatives and questions', ['negatives and questions', 'positive sentences only', 'names']), tf('"There aren\'t some cakes" is correct.', false)),

  // ---- G3: always / usually / often / sometimes / never, and -ing words
  G3(mt('Match each word to how often.', [['always', '100%'], ['usually', '90%'], ['often', '70%'], ['sometimes', '50%'], ['never', '0%']]), or('From 100% down to 0%.', ['always', 'usually', 'often', 'sometimes', 'never'])),
  ...[['I ___ help my mom cook dinner. (some days)', 'sometimes'], ['We ___ eat sandwiches for lunch. (every day)', 'always'], ['He ___ drinks coffee. (not at any time)', 'never'], ['They ___ play soccer after school. (many days)', 'often'], ['She ___ goes swimming after school. (most days)', 'usually']].map(([q, a]) =>
    G3(ch(q, a, ['always', 'usually', 'often', 'sometimes', 'never'].filter(x => x !== a).slice(0, 2).concat(a)), ty(q, a), tl(q + ' (Spell it.)', a, 'ek'))),
  ...[['always', '100%'], ['never', '0%'], ['sometimes', '50%'], ['usually', '90%'], ['often', '70%']].map(([w, pc]) => G3(ch(`"${w}" means about…`, pc, ['100%', '90%', '70%', '50%', '0%'].filter(x => x !== pc).slice(0, 2).concat(pc)), ch(`Which word means about ${pc} of the time?`, w, ['always', 'usually', 'often', 'sometimes', 'never'].filter(x => x !== w).slice(0, 2).concat(w)))),
  ...[['He / always / milk. / drinks', ['He', 'always', 'drinks', 'milk.']], ['She / goes / usually / swimming.', ['She', 'usually', 'goes', 'swimming.']], ['I / help / sometimes / my mom.', ['I', 'sometimes', 'help', 'my mom.']], ['They / never / late. / are', ['They', 'are', 'never', 'late.']]].map(([q, a]) =>
    G3(or('Put the words in order.', a), ch('Where does the "how often" word go?', a.join(' '), [a.join(' '), [a[0], a[2], a[1], a[3]].join(' ')]))),
  G3(ch('Pick the right one.', 'He always drinks coffee.', ['He always drinks coffee.', 'He always drink coffee.', 'He drinks always coffee.']), ch('Pick the right one.', 'She never eats meat.', ['She never eats meat.', 'She never eat meat.', 'Never she eats meat.']), tf('"He always drink milk" is correct.', false)),
  ...[['write', 'writing'], ['sing', 'singing'], ['swim', 'swimming'], ['cry', 'crying'], ['dance', 'dancing'], ['walk', 'walking'], ['have', 'having'], ['play', 'playing'], ['ride', 'riding'], ['eat', 'eating'], ['read', 'reading'], ['hit', 'hitting'], ['buy', 'buying'], ['do', 'doing'], ['sit', 'sitting'], ['go', 'going'], ['run', 'running'], ['make', 'making']].map(([v, ing]) => {
    const wrong = ing.endsWith(v + 'ing') ? (v.endsWith('e') ? v + 'ing' : v + v.slice(-1) + 'ing') : ing.includes(v.slice(-1) + v.slice(-1)) ? v + 'ing' : v + 'eing';
    return G3(ch(`Add -ing: ${v}`, ing, [ing, wrong === ing ? v + v.slice(-1) + 'ing' : wrong]), ty(`Write the -ing form of "${v}".`, ing), tl(`Spell the -ing form of "${v}".`, ing, 'e')); }),
  G3(ch('ride → riding. What happens to the "e"?', 'It goes away.', ['It goes away.', 'It stays.', 'It doubles.']), ch('swim → swimming. What happens to the "m"?', 'It doubles.', ['It doubles.', 'It goes away.', 'It stays the same.']), tf('sit → siting', false)),
];
// Grammar, using it and not only spotting it (Dec 25 playtest): every gap question also gets a build-the-sentence version
// (the cards include the wrong word), every "fix the mistake" gets a typed fix, and every item gets one line on why.
const bd = (q, a, x) => ({ k: 'build', q, a, x });
const RULE = { is: 'Use "is" for one thing or a noncount noun.', are: 'Use "are" for many things.', Is: 'Use "is" for one thing or a noncount noun.', Are: 'Use "are" for many things.',
  many: '"many" goes with things you can count.', much: '"much" goes with things you can\'t count.', a: 'Use "a" before a consonant sound.', an: 'Use "an" before a vowel sound (a, e, i, o, u).',
  The: 'Use "the" when we already know which one.', the: 'Use "the" when we already know which one.' };
const PAIR = { is: 'are', are: 'is', Is: 'Are', Are: 'Is', many: 'much', much: 'many' };
const OFTEN = 'always 100%, usually 90%, often 70%, sometimes 50%, never 0%. The "how often" word goes before the action word.';
const clean = q => q.replace(/\s*\((Type|Spell)[^)]*\)\s*$/, '').trim();
GRAMMAR.forEach(it => {
  const vs = it.vs, t = vs.find(v => v.k === 'type'), c0 = vs.find(v => v.k === 'choice');
  // a gap with is/are or many/much: build it
  if (t && PAIR[t.a] && t.q.includes('___')) { const s = clean(t.q).replace('___', t.a); vs.push(bd('Build the sentence with the right word.', s.split(' '), [PAIR[t.a]])); it.why = `${s} ${RULE[t.a]}`; }
  else if (t && RULE[t.a] && t.q.includes('___')) { const s = clean(t.q).replace(/^Type "a" or "an":\s*/, '').replace('___', t.a); it.why = `${s}. ${RULE[t.a]}`.replace('.. ', '. '); }
  // fix the mistake: type the right sentence, or build it (the cards include the wrong words)
  const fix = c0 && c0.q.startsWith('Fix the mistake: "') ? c0 : null;
  if (fix) { const bad = fix.q.slice(18, -1), good = fix.a, gw = good.split(' '), xs = [...new Set(bad.split(' ').filter(w => !gw.includes(w)))].slice(0, 2);
    vs.push({ k: 'type', q: `Fix it. Type the whole sentence the right way: "${bad}"`, a: good, alt: [good.replace('a lot of', 'much')], long: true }, bd(`Fix it: "${bad}" Build the right sentence.`, gw, xs));
    it.why = `${good} ${/many|much|a lot of/.test(good) ? 'Use "many" for things you can count, "much" for things you can\'t.' : RULE[good.split(' ')[1]] || ''}`.trim(); }
  if (!it.why && t && /^One /.test(t.q)) it.why = `${t.q.replace('___.', t.a + '.')}`;
  if (!it.why && it.tp === 'G3') { const ing = vs.find(v => v.k === 'type' && /-ing form of "/.test(v.q));
    if (ing) { const v0 = ing.q.match(/"([^"]+)"/)[1], w = ing.a; it.why = `${v0} → ${w}: ` + (w === v0.slice(0, -1) + 'ing' ? 'drop the "e", then add -ing.' : w === v0 + v0.slice(-1) + 'ing' ? 'double the last letter, then add -ing.' : 'just add -ing.'); }
    else { it.why = OFTEN; const g = vs.find(v => v.k === 'type' && v.q.includes('___') && /\(([^)]+)\)$/.test(v.q));
      if (g) { const hint = g.q.match(/\(([^)]+)\)$/)[1], s = g.q.replace(/\s*\([^)]+\)$/, '').replace('___', g.a), others = ['always', 'usually', 'often', 'sometimes', 'never'].filter(x => x !== g.a);
        vs.push(bd(`Build the sentence: it happens ${hint}.`, s.split(' '), [others[(Math.random() * 4) | 0]])); } } }
  if (!it.why && it.tp === 'G1') { const q = (c0 || vs[0]).q, m = q.match(/"([^"]+)" a count noun/);
    if (m) it.why = c0.a === 'count noun' ? `You can count "${m[1]}", so it is a count noun.` : `You can't count "${m[1]}" one by one, so it is a noncount noun.`;
    else if (vs.some(v => v.k === 'match')) it.why = 'Count nouns: you can count them (apples, pens, people). Noncount nouns: you can\'t (water, milk, rice).'; }
  if (!it.why && vs.some(v => /negative|"some"|"any"|NEGATIVE/.test(v.q || ''))) { const neg = vs.find(v => v.k === 'order'); if (neg) { vs.push(bd(neg.q, neg.a, ['some'])); }
    it.why = 'Use "some" in positive sentences, and "any" in negatives and questions.'; }
  if (!it.why && c0 && RULE[c0.a]) it.why = RULE[c0.a];
});

// ======================= NUMBER ISLAND (maths: multiplying and dividing 2-digit numbers) =======================
// these make a fresh question every time: { gen: level => version }, level 'normal' or 'hard'.
// Dec 25 playtest: carrying in the ones, keypad answers, and a column format where Lemon fills in each step. Still 2-digit × 1-digit
// and 2-digit ÷ 1-digit (what the plan and the bank name); every miss shows the worked steps.
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const mix = (ans, wrongs) => { const o = [String(ans)]; wrongs.forEach(w => { w = String(w); if (!o.includes(w) && w !== '0' && !w.startsWith('-')) o.push(w); }); return o.slice(0, 3); };
// carry: true = the ones make 10 or more, false = they don't, undefined = either (about 2 in 3 carry)
function mulPair(big, carry = Math.random() < .65) { for (;;) { const n = big ? ri(5, 9) : ri(2, 4), t = ri(1, 9), o = ri(1, 9); if ((o * n >= 10) === carry && t * 10 + o >= 12) return [t * 10 + o, n]; } }
function mulParts(a, n) { const t = Math.floor(a / 10), o = a % 10, ones = o * n, c = Math.floor(ones / 10), d = ones % 10, tens = t * n + c; return { t, o, ones, c, d, tens, p: a * n }; }
const mulWhy = (a, n) => { const m = mulParts(a, n); return `${a} × ${n}: ones ${m.o} × ${n} = ${m.ones}` + (m.c ? `, write ${m.d} and carry ${m.c}` : '') + `; tens ${m.t} × ${n}${m.c ? ' + ' + m.c : ''} = ${m.tens}. So ${m.p}.`; };
const colBoard = (top, op, n) => `  ${String(top).padStart(3)}\n${op} ${String(n).padStart(3)}\n ────`;
// Frank, 31 Dec: no step-by-step maths, just the answer (Lemon knows the steps). The worked steps still show after a miss.
function mulSteps(a, n) { const m = mulParts(a, n); return { ...nm(`${a} × ${n} = ?`, m.p), why: mulWhy(a, n) }; }
function mulStepsOld(a, n) { const m = mulParts(a, n);
  return { k: 'steps', q: `Work it out in columns: ${a} × ${n}`, board: colBoard(a, '×', n), answer: `${m.p}`, why: mulWhy(a, n), steps: [
    { q: `Ones: ${m.o} × ${n} = ?`, a: String(m.ones), done: `${m.o} × ${n} = ${m.ones}` },
    { q: `Write ${m.d} in the ones. How many tens do you carry?`, a: String(m.c), done: `write ${m.d}, carry ${m.c}` },
    { q: `Tens: ${m.t} × ${n} + ${m.c} = ?`, a: String(m.tens), done: `${m.t} × ${n} + ${m.c} = ${m.tens}` },
    { q: `So ${a} × ${n} = ?`, a: String(m.p), done: `${a} × ${n} = ${m.p}` }] }; }
function mulQ(level, big) { const [a, n] = mulPair(big || level === 'hard' && Math.random() < .6), m = mulParts(a, n), r = Math.random(), why = mulWhy(a, n);
  if (level !== 'hard' && r < .3) return { ...ch(`${a} × ${n} = ?`, String(m.p), mix(m.p, [m.c ? m.t * n * 10 + m.d : m.p + 10, (m.tens + 1) * 10 + m.d, m.p - 10])), why };
  if (r < (level === 'hard' ? .45 : .65)) return { ...nm(`${a} × ${n} = ?`, m.p), why };
  return mulSteps(a, n); }
const NAMES = ['Dash', 'Brick', 'Tops', 'Grandpa Bronto', 'the baby raptors'];
const THINGS = [['nest', 'nests', 'eggs'], ['basket', 'baskets', 'apples'], ['box', 'boxes', 'crayons'], ['bag', 'bags', 'leaves'], ['row', 'rows', 'chairs'], ['shelf', 'shelves', 'books']];
function mulWord(level) { const [a, n] = mulPair(Math.random() < .5), [one, ones, many] = THINGS[ri(0, THINGS.length - 1)], m = mulParts(a, n);
  const q = `There are ${n} ${ones}. Each ${one} has ${a} ${many}. How many ${many} are there?`, why = `${n} ${ones} of ${a}: ` + mulWhy(a, n);
  return level !== 'hard' && Math.random() < .3 ? { ...ch(q, String(m.p), mix(m.p, [a + n, m.c ? m.t * n * 10 + m.d : m.p + 10, m.p - n])), why } : { ...nm(q, m.p), why }; }
function divPair(rem) { for (;;) { const d = ri(2, 9), q = ri(10, 49), r = rem ? ri(1, d - 1) : 0, x = q * d + r; if (x >= 20 && x <= 99) return [x, d, q, r]; } }
const qr = (q, r) => r ? q + 'R' + r : String(q);
function divParts(x, d) { const T = Math.floor(x / 10), O = x % 10, q1 = Math.floor(T / d), r1 = T - q1 * d, m = r1 * 10 + O, q2 = Math.floor(m / d), r = m - q2 * d; return { T, O, q1, r1, m, q2, r, q: q1 * 10 + q2 }; }
const divWhy = (x, d) => { const p = divParts(x, d); return `${x} ÷ ${d}: tens ${p.T} ÷ ${d} = ${p.q1}` + (p.r1 ? ` with ${p.r1} left, so bring down to make ${p.m}` : `, bring down the ${p.O}`) + `; ${p.m} ÷ ${d} = ${p.q2}` + (p.r ? ` with ${p.r} left over` : '') + `. So ${qr(p.q, p.r)}.`; };
function divSteps(x, d) { const p = divParts(x, d); return { ...nm(`${x} ÷ ${d} = ?${p.r ? ' (Use R for the remainder.)' : ''}`, qr(p.q, p.r)), rem: !!p.r, why: divWhy(x, d) }; }
function divStepsOld(x, d) { const p = divParts(x, d), st = [
    { q: `Tens: ${p.T} ÷ ${d} = ?`, a: String(p.q1), done: `${p.T} ÷ ${d} = ${p.q1}` },
    { q: `Tens left over: ${p.T} − ${p.q1 * d} = ?`, a: String(p.r1), done: `${p.r1} ten${p.r1 === 1 ? '' : 's'} left` },
    { q: `Bring down the ${p.O} to make ${p.m}. ${p.m} ÷ ${d} = ?`, a: String(p.q2), done: `${p.m} ÷ ${d} = ${p.q2}` }];
  if (p.r) st.push({ q: `Left over: ${p.m} − ${p.q2 * d} = ?`, a: String(p.r), done: `remainder ${p.r}` });
  st.push({ q: `So ${x} ÷ ${d} = ?${p.r ? ' (Use R.)' : ''}`, a: qr(p.q, p.r), done: `${x} ÷ ${d} = ${qr(p.q, p.r)}` });
  return { k: 'steps', q: `Work it out: ${x} ÷ ${d}`, board: `${d} ) ${x}`, answer: qr(p.q, p.r), why: divWhy(x, d), steps: st }; }
function divQ(level, rem) { const [x, d, q, r] = divPair(rem), ans = qr(q, r), R0 = Math.random(), why = divWhy(x, d);
  if (level !== 'hard' && R0 < .3) return { ...ch(`${x} ÷ ${d} = ?`, ans, mix(ans, [qr(q + 1, r), qr(q, r ? (r + 1) % d || 1 : 1), qr(q - 1, r)])), why };
  if (rem && R0 < .4) return { ...nm(`Check it: ${q} × ${d} + ${r} = ?`, x), why: `${q} × ${d} = ${q * d}, and ${q * d} + ${r} = ${x}.` };
  if (R0 < (level === 'hard' ? .6 : .7)) return { ...nm(`${x} ÷ ${d} = ?${rem ? ' (Use R for the remainder.)' : ''}`, ans), rem, why };
  return divSteps(x, d); }
function divWord(level) { const rem = Math.random() < .6, [x, d, q, r] = divPair(rem), [one, ones, many] = THINGS[ri(0, THINGS.length - 1)], why = divWhy(x, d);
  const base = `${x} ${many} are shared equally into ${d} ${ones}.`;
  if (level !== 'hard' && Math.random() < .3) return { ...ch(base + ' How many go in each ' + one + (rem ? ', and how many are left over?' : '?'), rem ? `${q} each, ${r} left over` : String(q), rem ? [`${q} each, ${r} left over`, `${q + 1} each, ${r} left over`, `${q} each, ${r + 1 < d ? r + 1 : r - 1} left over`] : mix(q, [q + 1, q - 1, x - d])), why };
  return Math.random() < .5 || !rem ? { ...nm(base + ' How many go in each ' + one + '?', q), why } : { ...nm(base + ' How many are left over?', r), why }; }

// hard maths, still inside Lemon's finals (Ch 3, 4 and 6: tables to 10, × and ÷ by one digit with regrouping and remainders, bar models):
// two-step stories, missing numbers, rounding up a share, the biggest regrouping, and checking a division (Frank, 31 Dec)
function hardMaths() { const [one, ones, many] = THINGS[ri(0, THINGS.length - 1)], who = NAMES[ri(0, NAMES.length - 1)], r = ri(0, 6);
  if (r === 0) { const [a, n] = mulPair(true, true), lost = ri(5, 19), p = a * n; return { ...nm(`${who} has ${n} ${ones} with ${a} ${many} in each. ${lost} ${many} get lost. How many ${many} are left?`, p - lost), why: `${a} × ${n} = ${p}, then ${p} − ${lost} = ${p - lost}.` }; }
  if (r === 1) { const a = ri(3, 10), b = ri(3, 10); return Math.random() < .5 ? { ...nm(`? × ${b} = ${a * b}. What is the missing number?`, a), why: `${a * b} ÷ ${b} = ${a}, because ${a} × ${b} = ${a * b}.` } : { ...nm(`${a * b} ÷ ? = ${a}. What is the missing number?`, b), why: `${a} × ${b} = ${a * b}, so ${a * b} ÷ ${b} = ${a}.` }; }
  if (r === 2) { const d = ri(3, 9), q = ri(5, 12), x = q * d + ri(1, d - 1); return { ...nm(`${x} children go on a trip. Each car takes ${d} children. How many cars do they need so nobody is left behind?`, q + 1), why: `${x} ÷ ${d} = ${q} R${x - q * d}. The ${x - q * d} left over need one more car, so ${q + 1}.` }; }
  if (r === 3) { const n = ri(6, 9), a = ri(6, 9) * 10 + ri(6, 9); return { ...nm(`${a} × ${n} = ?`, a * n), why: mulWhy(a, n) }; }
  if (r === 4) { const [x, d, q, rr] = divPair(true); return { ...nm(`${x} ${many} are shared equally by ${d} friends. How many does each friend get, and how many are left over? (Use R.)`, qr(q, rr)), rem: true, why: divWhy(x, d) }; }
  if (r === 5) { const n = ri(3, 6), each = ri(12, 24), total = n * each; return { ...nm(`Bar model: a ribbon ${total} cm long is cut into ${n} equal pieces. How long is each piece, in cm?`, each), why: `${total} ÷ ${n} = ${each}, because ${each} × ${n} = ${total}.` }; }
  const a = ri(3, 8), b = a + ri(1, 9 - a), c = ri(2, 5); return { ...nm(`${who} buys ${c} packs of ${a} stickers and ${c} packs of ${b} stickers. How many stickers is that?`, c * (a + b)), why: `${c} × ${a} = ${c * a} and ${c} × ${b} = ${c * b}; ${c * a} + ${c * b} = ${c * (a + b)}.` }; }
const N = (tp, name, gen) => ({ s: 'Maths', tp, name, gen: l => l === 'hard' && Math.random() < .65 ? hardMaths() : gen(l) });
const MATHS = [
  N('N1', 'mul', l => mulQ(l, false)), N('N1', 'mul2', l => mulQ(l, false)), N('N1', 'mulsteps', l => { const [a, n] = mulPair(false, true); return mulSteps(a, n); }),
  N('N2', 'mulbig', l => mulQ(l, true)), N('N2', 'mulbig2', l => mulQ(l, true)), N('N2', 'mulfact', l => { const a = ri(3, 9), b = ri(3, 9), why = `${a} × ${b} = ${a * b}.`; return l !== 'hard' && Math.random() < .3 ? { ...ch(`${a} × ${b} = ?`, String(a * b), mix(a * b, [a * b + a, a * b - b, a * (b + 1) - 1])), why } : { ...nm(`${a} × ${b} = ?`, a * b), why }; }),
  N('N3', 'mulword', mulWord), N('N3', 'mulword2', mulWord), N('N3', 'mulmix', l => mulQ(l, Math.random() < .5)),
  N('N4', 'div', l => divQ(l, false)), N('N4', 'divsteps', l => { const [x, d] = divPair(Math.random() < .5); return divSteps(x, d); }), N('N4', 'divfact', l => { const d = ri(3, 9), q = ri(3, 9), why = `${d} × ${q} = ${d * q}, so ${d * q} ÷ ${d} = ${q}.`; return l !== 'hard' && Math.random() < .3 ? { ...ch(`${d * q} ÷ ${d} = ?`, String(q), mix(q, [q + 1, q - 1, d + 1])), why } : { ...nm(`${d * q} ÷ ${d} = ?`, q), why }; }),
  N('N5', 'divrem', l => divQ(l, true)), N('N5', 'divrem2', l => divQ(l, true)), N('N5', 'remrule', l => { const d = ri(3, 9), why = `When you divide by ${d}, the remainder is always less than ${d}, so the biggest is ${d - 1}.`; return Math.random() < .4 && l !== 'hard' ? { ...ch(`When you divide by ${d}, the remainder must be…`, `less than ${d}`, [`less than ${d}`, `more than ${d}`, `exactly ${d}`]), why } : { ...nm(`Dividing by ${d}: what is the biggest remainder you can have?`, d - 1), why }; }),
  N('N6', 'divword', divWord), N('N6', 'divword2', divWord), N('N6', 'mixed', l => Math.random() < .5 ? mulWord(l) : divWord(l)),
];

// an item with no typed version of its own gets one: type the short answer to its own question (with the first letter as a clue)
const PRODK = ['type', 'tiles', 'num', 'order', 'build', 'steps'];
[...STORY, ...SCIENCE].forEach(it => { if (it.vs.some(v => typeof v !== 'function' && PRODK.includes(v.k))) return;
  const c = it.vs.find(v => v.k === 'choice' && /^[a-zA-Z ]{3,16}$/.test(v.a) && v.a.split(' ').length <= 2 && !/^(Yes|No)$/i.test(v.a));
  if (c) it.vs.push(ty(`${c.q.replace(/…$/, ' ___.')} (${c.a[0]}…)`, c.a.replace(/^(a|an|the) /i, ''), [c.a])); });
// a typed answer with nothing else to go on gets its first letter (Frank, 26 Dec: hard to answer without context)
[...STORY, ...SCIENCE].forEach(it => it.vs.forEach(v => { if (typeof v !== 'function' && v.k === 'type' && !v.passage && !/\(/.test(v.q) && !/\w___/.test(v.q) && v.a.length > 2) v.q += ` (${v.a[0]}…)`; }));
// which lesson each home is, shown on every question so Lemon knows which story or chapter it is about
export const TOPIC = { L9: 'Puppets Around the World', L10: 'Aleck\'s Big Ideas', L11: 'Sports, Exactly', L12: 'Anansi\'s Bad Hair Day', L13: 'Little Mud-Face', L14: 'Dogs That Help',
  W1: 'Lesson 9 words', W2: 'Lesson 10 words', W3: 'Lesson 11 words', W4: 'Lesson 12 words', W5: 'Lesson 13 words', W6: 'Lesson 14 words',
  sci1: 'Food and nutrients', sci2: 'Our teeth', sci3: 'Healthy teeth and water', sci4: 'Animal homes and sizes', sci5: 'Who eats what', sci6: 'How animals move',
  G1: 'a, an, the', G2: 'is or are, many or much', G3: 'How often, -ing words',
  SP8: 'Lesson 8 spelling', SP9: 'Lesson 9 spelling', SP10: 'Lesson 10 spelling', SP11: 'Lesson 11 spelling', SP12: 'Lesson 12 spelling', SP13: 'Lesson 13 spelling', SP14: 'Lesson 14 spelling' };
export const FINALS = [...STORY, ...WORD, ...SPELLING, ...GRAMMAR, ...SCIENCE, ...MATHS];
export const byTp = tp => FINALS.filter(it => it.tp === tp);
export const bySubject = s => FINALS.filter(it => it.s === s);
