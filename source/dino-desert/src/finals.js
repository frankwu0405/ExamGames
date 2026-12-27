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
const STORY = [
  // ---- Lesson 9 · Puppets Around the World
  L9(ch('Where might the very first puppets have come from?', 'Egypt', ['China', 'Egypt', 'Japan']),
    ch('The first puppets may have been made in…', 'Egypt', ['England', 'Egypt', 'Scotland']),
    tf('The first puppets may have come from Egypt.', true), tf('The first puppets came from Japan.', false),
    tl('Spell the country where the first puppets may have come from.', 'Egypt', 'ai'), ty('The first puppets may have come from ___. (a country)', 'Egypt')),
  L9(ch('What were the first puppets made of?', 'wood', ['wood', 'paper', 'cloth']),
    ch('What made the parts of the first puppets move?', 'strings', ['strings', 'sticks', 'wires']),
    tf('The first puppets had strings that made their parts move.', true), tf('The first puppets were made of paper.', false),
    ty('The first puppets were made of wood, and ___ made their parts move.', 'strings', ['string']), tl('Spell what the first puppets were made of.', 'wood', 'ae')),
  L9(ch('What were shadow puppets made from?', 'paper', ['paper', 'wood', 'cloth']),
    ch('Where did shadow puppets come from?', 'Southeast Asia', ['Southeast Asia', 'Egypt', 'Scotland']),
    tf('Shadow puppets are flat.', true), tf('Shadow puppets are fat and round, like dolls.', false),
    ty('Shadow puppets are made of ___. (p…)', 'paper'), tl('Spell what shadow puppets are made of.', 'paper', 'oe')),
  L9(ch('How do you move a shadow puppet?', 'with the stick it is attached to', ['with the stick it is attached to', 'by pulling strings', 'by putting your hand inside']),
    tf('A shadow puppet is moved with a stick.', true), tf('You put your hand inside a shadow puppet to move it.', false),
    ty('A shadow puppet is moved by the ___ it is attached to.', 'stick'), tl('Spell it: a shadow puppet is held on a ___.', 'stick', 'ae')),
  L9(ch('What does the audience see at a shadow puppet show?', 'shadows on a silk screen', ['shadows on a silk screen', 'the people holding the puppets', 'puppets on strings']),
    ch('Shadow puppets are held up behind a screen made of…', 'silk', ['silk', 'wood', 'glass']),
    tf('At a shadow show, you can see the people holding the puppets.', false), tf('Shadow puppets make big shadows on a screen.', true),
    ty('The shadow puppets are behind a ___ screen.', 'silk'), tl('Spell what the screen is made of.', 'silk', 'ae')),
  L9(ch('Where are Bunraku puppets from?', 'Japan', ['Japan', 'China', 'Egypt']),
    ch('Which puppets come from Japan?', 'Bunraku puppets', ['Bunraku puppets', 'shadow puppets', 'sock puppets']),
    tf('Bunraku puppets come from Japan.', true), tf('Bunraku puppets come from Egypt.', false),
    tl('Spell the country Bunraku puppets come from.', 'Japan', 'eo'), ty('Bunraku puppets come from ___. (a country)', 'Japan')),
  L9(ch('How many people does it take to move one Bunraku puppet?', '3', ['1', '2', '3']),
    ch('How big can a Bunraku puppet be?', 'as big as a person', ['as big as a person', 'as small as a finger', 'as big as a house']),
    tf('One person can move a Bunraku puppet alone.', false), tf('A Bunraku puppet can be as big as a person.', true),
    nm('How many people move one Bunraku puppet?', 3), ty('A Bunraku puppet can be as big as a ___. (p…)', 'person')),
  L9(ch('How do Bunraku puppets move?', 'smoothly, never jerky', ['smoothly, never jerky', 'in jerky jumps', 'they cannot move']),
    tf('The movements of Bunraku puppets are never jerky.', true), tf('Bunraku puppets move in jerky jumps.', false),
    ty('Bunraku puppets never make ___ moves. (j…)', 'jerky')),
  L9(ch('Long ago in China, hand puppets were made of…', 'hollow wood', ['hollow wood', 'paper', 'clay']),
    ch('Where were hand puppets made of hollow wood?', 'China', ['China', 'Japan', 'Southeast Asia']),
    tf('A sock puppet is a kind of hand puppet.', true), tf('Long ago in China, hand puppets were made of paper.', false),
    ty('Long ago in ___, hand puppets were made of hollow wood.', 'China'), tl('Spell it: hand puppets in China were made of hollow ___.', 'wood', 'ae')),
  L9(ch('At a puppet show, the fans clap when the hero fights the…', 'dragon', ['dragon', 'giant', 'tiger']),
    ch('What do fans do when the dragon is on stage?', 'They boo.', ['They boo.', 'They clap.', 'They cheer.']),
    tf('Puppet theaters often have small stages.', true), tf('Fans clap for the dragon and boo the hero.', false),
    ty('When the hero fights the dragon, the fans give ___. (clapping)', 'applause')),
  L9(ch('Long ago, how did many people learn the news?', 'from puppet shows', ['from puppet shows', 'from TV', 'from newspapers']),
    ch('Why did people learn the news from puppet shows?', 'There was no TV or newspaper.', ['There was no TV or newspaper.', 'Puppets could talk.', 'It was free.']),
    tf('Puppet shows can teach lessons and history.', true), tf('Long ago, people watched the news on TV.', false),
    ty('Long ago, people learned the ___ from puppet shows.', 'news')),
  L9(or('Put the steps in order: make a sock puppet.', ['Get an old sock.', 'Draw a face on it.', 'Put your hand in.', 'Make it talk!']),
    or('Put all the steps in order: make a sock puppet.', ['Ask a grown-up for an old sock.', 'Draw a face on the foot part.', 'Stick your hand in the sock.', 'Use your fingers to make a mouth.', 'Move the mouth up and down.']),
    ch('Where do you draw the face on a sock puppet?', 'on the foot part', ['on the foot part', 'on the top part', 'on your hand']),
    ch('What makes the sock puppet\'s mouth?', 'your fingers', ['your fingers', 'a button', 'a stick']),
    ty('To make a sock puppet, put your ___ inside the sock.', 'hand')),

  // ---- Lesson 10 · Aleck's Big Ideas
  L10(ch('Where was Aleck born?', 'Scotland', ['Scotland', 'England', 'the United States']),
    ch('In what year was Aleck born?', '1847', ['1847', '1869', '1960']),
    tf('Aleck was born in Scotland.', true), tf('Aleck was born in the United States.', false),
    tl('Spell the country where Aleck was born.', 'Scotland', 'ie'), nm('What year was Aleck born?', 1847)),
  L10(ch('What was Aleck most interested in?', 'sound', ['sound', 'light', 'music']),
    ch('Why did Aleck start wondering how sound travels?', 'He got lost and heard his father calling.', ['He got lost and heard his father calling.', 'His dog barked very loudly.', 'He heard a telephone ring.']),
    tf('Aleck got lost and heard his father calling from far away.', true), tf('Aleck was not interested in sound.', false),
    ty('Aleck wanted to know how ___ travels. (s…)', 'sound')),
  L10(ch('Aleck and his brothers made a machine that sounded like…', 'a baby crying', ['a baby crying', 'a dog barking', 'a train']),
    ch('What did the neighbors think when they heard the machine?', 'that a real baby was crying', ['that a real baby was crying', 'that a dog was lost', 'that a train was coming']),
    tf('Aleck\'s machine sounded like a crying baby.', true), tf('Aleck\'s first machine sounded like a train.', false),
    ty('The machine sounded like a crying ___.', 'baby')),
  L10(ch('What did Aleck teach his dog to say?', '"How are you, grandmamma?"', ['"How are you, grandmamma?"', '"Mr. Watson, come here."', '"Hello, Scotland!"']),
    ch('How did Aleck help his dog "talk"?', 'He moved the dog\'s jaws and voice box.', ['He moved the dog\'s jaws and voice box.', 'He gave it a telephone.', 'He played it music.']),
    tf('Aleck taught his dog to say "How are you, grandmamma?"', true), tf('Aleck\'s dog learned to say "Mr. Watson, come here."', false),
    or('Put the dog\'s words in order.', ['How', 'are', 'you,', 'grandmamma?'])),
  L10(ch('When Aleck was 14, he made a machine that…', 'took the shell off wheat', ['took the shell off wheat', 'sent voices through wires', 'cooled the air']),
    nm('How old was Aleck when he made the wheat machine?', 14), tf('At 14, Aleck made a machine to take the shell off wheat.', true),
    tf('At 14, Aleck invented the telephone.', false), ty('Aleck\'s machine took the shell off ___. (w…)', 'wheat')),
  L10(ch('Why did Aleck want to help people who could not hear?', 'His mother was deaf.', ['His mother was deaf.', 'His dog was deaf.', 'His teacher was deaf.']),
    ch('Aleck\'s mother could not…', 'hear', ['hear', 'see', 'walk']),
    tf('Aleck\'s mother was deaf.', true), tf('Aleck\'s father was deaf.', false),
    ty('Aleck\'s mother was deaf. She could not ___. (h…)', 'hear')),
  L10(ch('What did Aleck learn about in England?', 'electricity', ['electricity', 'puppets', 'wheat']),
    ch('Where did Aleck move and become a teacher?', 'the United States', ['the United States', 'Japan', 'Egypt']),
    tf('Aleck learned about electricity in England.', true), tf('Aleck became a teacher in Scotland and never moved.', false),
    ty('In England, Aleck learned about e___.', 'electricity')),
  L10(ch('Who did Aleck marry?', 'Mabel Hubbard', ['Mabel Hubbard', 'Bright Eyes', 'Tom Watson']),
    ch('Mabel Hubbard could not…', 'hear', ['hear', 'see', 'read']),
    tf('Aleck married Mabel Hubbard, who could not hear.', true), tf('Aleck married Tom Watson\'s sister.', false),
    ty('Aleck married Mabel ___.', 'Hubbard')),
  L10(ch('What was Aleck\'s biggest invention?', 'the telephone', ['the telephone', 'the radio', 'the light bulb']),
    ch('Who helped Aleck make the telephone?', 'Tom Watson', ['Tom Watson', 'Mabel Hubbard', 'his dog']),
    tf('Aleck and Tom Watson made the telephone.', true), tf('Aleck invented the television.', false),
    tl('Spell Aleck\'s biggest invention.', 'telephone', 'f'), ty('Aleck\'s helper was Tom ___.', 'Watson')),
  L10(ch('What were the first words sent by telephone?', '"Mr. Watson, come here."', ['"Mr. Watson, come here."', '"How are you, grandmamma?"', '"Hello, Mabel!"']),
    or('Put the first telephone words in order.', ['Mr.', 'Watson,', 'come', 'here.']),
    tf('The first telephone message was "Mr. Watson, come here."', true),
    ty('The first telephone words: "Mr. Watson, come ___."', 'here')),
  L10(ch('What else did Aleck invent?', 'an air conditioner and a metal detector', ['an air conditioner and a metal detector', 'a stopwatch and a camera', 'a radio and a TV']),
    tf('Aleck also made an early air conditioner and a metal detector.', true), tf('The telephone was the only thing Aleck ever made.', false),
    ch('What was Aleck\'s full name?', 'Alexander Graham Bell', ['Alexander Graham Bell', 'Tom Watson', 'Aleck Hubbard']),
    ty('Aleck\'s full name was Alexander Graham ___.', 'Bell')),
  L10(or('Put Aleck\'s life in order.', ['Born in Scotland', 'Made a wheat machine', 'Studied in England', 'Invented the telephone']),
    or('Put Aleck\'s life in order.', ['Born in Scotland in 1847', 'Taught his dog to "talk"', 'Learned about electricity in England', 'Moved to the United States', 'Sent the first telephone message']),
    ch('Aleck said: "All really big discoveries are the results of…"', 'thought', ['thought', 'luck', 'money']),
    ty('"All really big discoveries are the results of ___." (t…)', 'thought')),

  // ---- Lesson 11 · Sports, Exactly
  L11(ch('When was the first stopwatch for sports invented?', '1869', ['1869', '1847', '1960']),
    ch('The first sports stopwatch could measure a ___ of a second.', 'fraction', ['fraction', 'hundred', 'minute']),
    tf('The first stopwatch for sports was invented in 1869.', true), tf('Stopwatches were invented after computers.', false),
    nm('What year was the first stopwatch for sports invented?', 1869)),
  L11(ch('By the 1960s, watches could time a race to one ___ of a second.', 'hundredth', ['tenth', 'hundredth', 'thousandth']),
    ch('Today, computers can time a race to one ___ of a second.', 'thousandth', ['tenth', 'hundredth', 'thousandth']),
    tf('Today\'s computers can measure a thousandth of a second.', true), tf('In the 1960s, watches could only measure whole minutes.', false),
    or('From the oldest to the newest timing.', ['a fraction of a second (1869)', 'a hundredth of a second (1960s)', 'a thousandth of a second (today)'])),
  L11(ch('Why did people start using cameras at races?', 'to see who crossed the finish line first', ['to see who crossed the finish line first', 'to make the race longer', 'to take pictures of the fans']),
    ch('How many photos a second can the new digital cameras take?', '3,000', ['30', '300', '3,000']),
    tf('Long ago, it took minutes to develop the film.', true), tf('Cameras show who started the race last.', false),
    nm('How many photos a second can new digital cameras take?', 3000)),
  L11(ch('What does instant replay show?', 'an important play again, up close and in slow motion', ['an important play again, up close and in slow motion', 'the next game', 'the fans cheering']),
    ch('Before the 1960s, football on TV was…', 'not very popular', ['not very popular', 'on every day', 'in slow motion']),
    tf('Instant replay shows a play again in slow motion.', true), tf('Instant replay makes the game go faster.', false),
    ty('Instant ___ lets you watch a play again right away.', 'replay'), tl('Spell it: instant ___.', 'replay', 'o')),
  L11(ch('In baseball, instant replay can show if a hit is a home run or a…', 'foul', ['foul', 'goal', 'false start']),
    ch('In tennis, cameras and a computer show…', 'exactly where the ball lands', ['exactly where the ball lands', 'how fast a player runs', 'who has the best racket']),
    tf('In tennis, a computer can show where the ball hit the ground.', true), tf('Instant replay is only used in tennis.', false),
    ty('In baseball, replay shows a home run or a ___. (f…)', 'foul')),
  L11(ch('A runner leaves the blocks before the gun. That is a…', 'false start', ['false start', 'home run', 'foul']),
    ch('A start is "false" if the runner leaves less than eleven ___ of a second after the gun.', 'hundredths', ['hundredths', 'minutes', 'thousands']),
    tf('Leaving the blocks too fast after the gun is a false start.', true), tf('A false start is a home run in baseball.', false),
    ty('Leaving the blocks too early is a ___ start.', 'false')),
  L11(ch('What did the soccer rule makers decide?', 'Do not use replay on the field.', ['Do not use replay on the field.', 'Use replay for every play.', 'Use replay only at the end of the game.']),
    ch('In soccer, who makes the call?', 'a person', ['a person', 'a machine', 'a camera']),
    tf('The soccer rule makers want a person, not a machine, to make the call.', true), tf('In soccer, a computer always makes the call.', false),
    ty('In soccer, a ___ makes the call, not a machine. (p…)', 'person')),
  L11(mt('Match each sport to how technology helps.', [['baseball', 'home run or foul'], ['tennis', 'where the ball lands'], ['running', 'who finished first']]),
    mt('Match each one.', [['stopwatch', 'measures time'], ['camera', 'photo finish'], ['instant replay', 'see a play again'], ['computer', 'a thousandth of a second']]),
    ch('Which sport decided NOT to use replay on the field?', 'soccer', ['soccer', 'tennis', 'baseball'])),

  // ---- Lesson 12 · Anansi's Bad Hair Day
  L12(ch('At the start of the story, Anansi had…', 'thick, glossy hair', ['thick, glossy hair', 'no hair', 'a big green hat']),
    ch('What was Anansi like?', 'handsome but very lazy', ['handsome but very lazy', 'hard-working and kind', 'bald and grumpy']),
    tf('Anansi was very lazy.', true), tf('At first, Anansi was bald.', false),
    ty('Anansi was handsome but very ___. (l…)', 'lazy'), tl('Spell what Anansi was: not hard-working.', 'lazy', 'oe')),
  L12(ch('What did Anansi\'s wife ask him to do?', 'pick corn', ['pick corn', 'cook stew', 'fix the roof']),
    ch('Who picked the corn while Anansi rested?', 'his wife', ['his wife', 'his friend', 'nobody']),
    tf('Anansi\'s wife wanted him to pick corn.', true), tf('Anansi loved to pick corn.', false),
    ty('Anansi\'s wife wanted him to pick ___.', 'corn'), tl('Spell what Anansi was sent to pick.', 'corn', 'ae')),
  L12(ch('What was Anansi\'s wife cooking?', 'bean stew', ['bean stew', 'corn soup', 'fish']),
    ch('What did Anansi do when he smelled the stew?', 'He ran home, hungry.', ['He ran home, hungry.', 'He went to sleep.', 'He picked more corn.']),
    tf('Anansi smelled the bean stew and ran home.', true), tf('Anansi\'s wife was cooking rice.', false),
    ty('Anansi\'s wife cooked bean ___.', 'stew'), tl('Spell it: bean ___.', 'stew', 'ao')),
  L12(ch('What was in the bowl Anansi\'s wife brought to the field?', 'just water', ['just water', 'bean stew', 'corn']),
    tf('The bowl in the field was full of stew.', false), tf('Anansi\'s wife brought him a bowl of water.', true),
    ty('In the field, the bowl had only ___ in it.', 'water')),
  L12(ch('Where did Anansi hide the hot stew?', 'in his hat', ['in his hat', 'in his shoe', 'under the bed']),
    ch('Why did Anansi put the hat full of stew on his head?', 'His wife walked in and he wanted to hide it.', ['His wife walked in and he wanted to hide it.', 'He wanted to keep warm.', 'It was raining.']),
    tf('Anansi tugged the hat full of stew onto his head.', true), tf('Anansi hid the stew in a pot.', false),
    ty('Anansi filled his ___ with hot stew.', 'hat'), tl('Spell where Anansi hid the stew.', 'hat', 'eo')),
  L12(ch('Anansi said he was shaking because it was…', 'Hat-Shaking Day', ['Hat-Shaking Day', 'his birthday', 'very cold']),
    tf('Anansi said, "Today is Hat-Shaking Day!"', true), tf('Anansi shook his head because he was cold.', false),
    ty('Anansi said, "Today is Hat-___ Day!"', 'Shaking')),
  L12(ch('What happened to Anansi\'s hair?', 'The hot stew burned it off.', ['The hot stew burned it off.', 'It grew longer.', 'His wife cut it.']),
    ch('Why does Anansi hide in the tall grass?', 'He is bald and ashamed.', ['He is bald and ashamed.', 'He likes the shade.', 'He is playing a game.']),
    tf('After the stew, Anansi was bald.', true), tf('Anansi\'s hair grew back the next day.', false),
    ty('Anansi hides in the tall ___.', 'grass'), ch('Anansi was as bald as a…', 'kernel of corn', ['kernel of corn', 'bean', 'rock'])),
  L12(or('Put the story in order.', ['Anansi is lazy.', 'He fills his hat with stew.', 'His wife walks in.', 'The stew burns his head.', 'He hides in the tall grass.']),
    or('Put the story in order.', ['His wife asks him to pick corn.', 'He gulps a bowl of water.', 'He sneaks home.', 'He hides the stew in his hat.', 'He rips off his hat.']),
    or('Put the story in order.', ['Anansi smells the stew.', 'He runs home to eat.', 'His wife sends him back.', 'His hair burns off.'])),

  // ---- Lesson 13 · Little Mud-Face
  L13(ch('Why was the little sister called Little Mud-Face?', 'Her face and arms were always dirty.', ['Her face and arms were always dirty.', 'She liked to play in mud.', 'She lived in a mud house.']),
    ch('How did the two older sisters treat her?', 'They were mean and made her work.', ['They were mean and made her work.', 'They helped her cook.', 'They gave her new clothes.']),
    tf('The older sisters were kind to Little Mud-Face.', false), tf('Little Mud-Face had two older sisters.', true),
    nm('How many daughters did the hunter have?', 3)),
  L13(ch('Who was Bright Eyes?', 'Strong Wind\'s sister', ['Strong Wind\'s sister', 'the oldest sister', 'the hunter']),
    ch('Who could see Strong Wind?', 'Bright Eyes', ['Bright Eyes', 'everyone', 'the oldest sister']),
    tf('Strong Wind and Bright Eyes were looking for someone who tells the truth.', true), tf('Everyone in the village could see Strong Wind.', false),
    ty('Strong Wind\'s sister was called Bright ___.', 'Eyes')),
  L13(ch('Only someone who ___ could live with Strong Wind and Bright Eyes.', 'tells the truth', ['tells the truth', 'is the prettiest', 'can fish']),
    tf('Strong Wind wanted someone who tells the truth.', true), tf('Strong Wind wanted the richest girl in the village.', false),
    ty('Only someone who tells the ___ may live with us.', 'truth'), tl('Spell what Strong Wind wanted: someone who tells the ___.', 'truth', 'e')),
  L13(mt('What did each sister say the bowstring was made of?', [['Oldest Sister', 'the hide of a deer'], ['Middle Sister', 'braided grass'], ['Little Mud-Face', 'a rainbow']]),
    ch('What did Oldest Sister say the bowstring was made of?', 'the hide of a deer', ['the hide of a deer', 'braided grass', 'a rainbow']),
    ch('What did Middle Sister say the bowstring was made of?', 'braided grass', ['the hide of a deer', 'braided grass', 'a rainbow']),
    tf('Oldest Sister really could see Strong Wind.', false), tf('The older sisters did not tell the truth.', true)),
  L13(ch('What was Strong Wind\'s bowstring really made of?', 'a rainbow', ['a rainbow', 'braided grass', 'the hide of a deer']),
    ch('How did Bright Eyes know Little Mud-Face told the truth?', 'She said the bowstring was a rainbow.', ['She said the bowstring was a rainbow.', 'She had the nicest clothes.', 'She came first.']),
    tf('Little Mud-Face said the bowstring was made from a rainbow.', true),
    ty('Little Mud-Face said the bowstring was made from a ___.', 'rainbow'), tl('Spell what the bowstring was made of.', 'rainbow', 'e')),
  L13(ch('What was Little Mud-Face\'s new name?', 'Rainbow Star', ['Rainbow Star', 'Bright Eyes', 'Strong Wind']),
    tf('Little Mud-Face got the new name Rainbow Star.', true), tf('Little Mud-Face\'s new name was Bright Eyes.', false),
    ty('Her new name was Rainbow ___.', 'Star'), tl('Spell her new name: Rainbow ___.', 'Star', 'eo')),
  L13(ch('What did Little Mud-Face walk over to reach the lake?', 'rugged land and steep hills', ['rugged land and steep hills', 'a busy road', 'a bridge of gold']),
    ch('What covered the lake?', 'mist', ['mist', 'ice', 'flowers']),
    tf('The lake was covered in mist.', true), ty('The lake was covered in ___. (m…)', 'mist')),
  L13(ch('What is the lesson of the story?', 'Tell the truth.', ['Tell the truth.', 'Wear your best clothes.', 'Always be the first one there.']),
    ch('"Someone who tells the truth will always be able to…"', 'see the truth', ['see the truth', 'win a prize', 'find gold']),
    or('Put the story in order.', ['The sisters are mean to Little Mud-Face.', 'Oldest Sister gives a wrong answer.', 'Middle Sister gives a wrong answer.', 'Little Mud-Face sees the rainbow bowstring.', 'She becomes Rainbow Star.'])),

  // ---- Lesson 14 · Dogs That Help
  L14(mt('Match each person to how a helper dog helps.', [['someone who can\'t see', 'guides them'], ['someone who can\'t hear', 'nudges them'], ['someone who can\'t walk', 'brings them things']]),
    ch('A helper dog can guide a person who…', 'can\'t see', ['can\'t see', 'is hungry', 'is sleeping']),
    ch('A helper dog nudges a person who…', 'can\'t hear', ['can\'t hear', 'can\'t see', 'is happy']),
    tf('Some dogs bring things to people who can\'t walk.', true)),
  L14(ch('Where do puppies learn to be helper dogs?', 'at special schools', ['at special schools', 'at the vet', 'at the park']),
    ch('Who teaches the dogs?', 'dog trainers', ['dog trainers', 'doctors', 'police officers']),
    tf('Helper dogs go to special schools.', true), tf('Helper dogs learn everything by themselves.', false),
    ty('Dogs learn at schools from dog ___. (t…)', 'trainers', ['trainer'])),
  L14(ch('What do the dogs learn at school?', 'red light from green light, and how to act on a bus', ['red light from green light, and how to act on a bus', 'how to chase cats', 'how to do tricks for a show']),
    tf('Dogs learn to obey their owner.', true), tf('Dogs learn to chase other animals.', false),
    ch('Helper dogs learn to obey their…', 'owner', ['owner', 'friends', 'neighbors'])),
  L14(ch('When does a seeing-eye dog cross the street?', 'when the light is green', ['when the light is green', 'when the light is red', 'whenever it wants']),
    ch('How does a seeing-eye dog walk?', 'not too fast and not too slow', ['not too fast and not too slow', 'very fast', 'very slowly']),
    tf('A seeing-eye dog stops at a red light.', true), tf('A seeing-eye dog runs as fast as it can.', false),
    ty('A seeing-eye dog crosses at a ___ light.', 'green')),
  L14(ch('What does a hearing dog do when there is a sound?', 'It alerts its owner.', ['It alerts its owner.', 'It barks at the sound.', 'It hides under the bed.']),
    tf('A hearing dog lets its owner know about sounds.', true), tf('A hearing dog cannot hear.', false),
    ty('A hearing dog ___ its owner to a sound. (al…)', 'alerts', ['alert'])),
  L14(ch('What can a dog do for someone in a wheelchair?', 'turn lights on and off', ['turn lights on and off', 'cook dinner', 'pay at the shop']),
    ch('Which is a job helper dogs can do?', 'push a wheelchair', ['push a wheelchair', 'read a letter', 'cook soup']),
    tf('Helper dogs can pick things up for their owners.', true), tf('Helper dogs can read letters for their owners.', false)),
  L14(ch('The dog and its owner live as…', 'partners', ['partners', 'strangers', 'enemies']),
    ch('Helper dogs are called heroes and…', 'loyal friends', ['loyal friends', 'lazy pets', 'wild animals']),
    tf('Helper dogs are heroes and loyal friends.', true), ty('Helper dogs are heroes and ___ friends. (l…)', 'loyal')),
  L14(ch('How many times a day should you take a dog outside?', 'at least two', ['at least two', 'one', 'never']),
    mt('Caring for a dog: match each one.', [['run', 'outside two times a day'], ['doctor', 'shots to stay healthy'], ['clean', 'brush and bath'], ['food', 'healthy food and water']]),
    tf('A dog needs healthy food and plenty of water.', true), tf('A dog never needs to see a doctor.', false),
    nm('Take your dog outside at least how many times a day?', 2)),

  // ---- from the S1E2 review's comprehension answers
  L9(ch('What can people learn from puppet shows?', 'history, news and lessons', ['history, news and lessons', 'how to make a TV show', 'how to sew socks']), ch('How do people make Bunraku puppets move smoothly?', 'Three people work together.', ['Three people work together.', 'They use long strings.', 'One person pulls strings.']),
    ty('Puppet shows can teach you history, news and a ___. (l…)', 'lesson', ['lessons'])),
  L11(ch('Why did people start to use cameras at races?', 'It can be very hard to see who wins a close race.', ['It can be very hard to see who wins a close race.', 'The runners wanted pictures.', 'The fans were bored.']),
    ch('Which came first: the stopwatch or instant replay?', 'the stopwatch', ['the stopwatch', 'instant replay']), tf('Instant replay came before the stopwatch.', false)),
  L11(ch('What happens after a false start?', 'The athletes go back to the starting line and start over.', ['The athletes go back to the starting line and start over.', 'The fastest runner wins.', 'The race ends.']),
    tf('After a false start, the runners start the race again.', true), ty('After a false start, the athletes go back to the starting ___.', 'line')),
  L10(ch('Why was Aleck curious about sound?', 'He wanted to help deaf people, like his mom, hear.', ['He wanted to help deaf people, like his mom, hear.', 'He wanted to be a singer.', 'He liked loud music.']),
    ch('What do you call the machine that sends messages through a wire?', 'a telephone', ['a telephone', 'a stopwatch', 'a metal detector']), ch('What job did Aleck do in the United States?', 'teacher', ['teacher', 'puppet maker', 'farmer']),
    ty('In the United States, Aleck was a ___.', 'teacher')),
  L12(ch('What is Anansi like?', 'lazy and full of excuses', ['lazy and full of excuses', 'kind and hard-working', 'brave and honest']), ch('Why did Anansi say it was "Hat-Shaking Day"?', 'He didn\'t want his wife to know the hot stew was in his hat.', ['He didn\'t want his wife to know the hot stew was in his hat.', 'It was a real holiday.', 'He wanted to dance.']),
    ty('Anansi was lazy and full of ___. (e…)', 'excuses')),
  L13(ch('How is Little Mud-Face different from her sisters?', 'She is honest, and they are not.', ['She is honest, and they are not.', 'She is older.', 'She is meaner.']), ch('How is Strong Wind different from the others?', 'Most people cannot see him.', ['Most people cannot see him.', 'He is a giant.', 'He cannot talk.']),
    ty('Little Mud-Face was ___, and her sisters were not. (h…)', 'honest')),
  L14(ch('Why must a dog go to school before it can be a helper dog?', 'There is a lot to learn.', ['There is a lot to learn.', 'It needs to make friends.', 'It must learn tricks for shows.']), ch('How are a helper dog and its owner partners?', 'They take care of and help each other.', ['They take care of and help each other.', 'They race each other.', 'They live in different houses.']),
    tf('A helper dog and its owner take care of each other.', true)),
];

// Reading on a card (Dec 25 playtest): the questions also come with a short card made of the lesson's own facts (from this bank,
// nothing new), and Lemon finds the answer on the card and types it. The answer word must be on the card.
{ const byLesson = {}; STORY.forEach(it => (byLesson[it.tp] = byLesson[it.tp] || []).push(it));
  const facts = it => it.vs.filter(v => v.k === 'tf' && v.a === 'True').map(v => v.q);
  Object.values(byLesson).forEach(list => list.forEach((it, i) => {
    const t = it.vs.find(v => v.k === 'type'), c = t && it.vs.find(v => v.k === 'choice' && /\?$/.test(v.q) && v.a.toLowerCase().includes(t.a.toLowerCase())), mine = facts(it);
    if (!t || !c || !mine.length || /\b(never|not)\b/.test(c.a)) return;
    // the card must hold the answer: one of its facts has the answer and most of the question's own words
    const STOP = ['what', 'where', 'which', 'when', 'were', 'does', 'that', 'with', 'from', 'have', 'they', 'their', 'there', 'this', 'into', 'many', 'much', 'made', 'make', 'could', 'the', 'and', 'was', 'did', 'his', 'her', 'who', 'how', 'are', 'for', 'you', 'can', 'its', 'him', 'she'];
    const qw = c.q.toLowerCase().match(/[a-z]{3,}/g).filter(w => !STOP.includes(w) && !c.a.toLowerCase().includes(w)).map(w => w.slice(0, 4));
    const holds = f => { const fl = f.toLowerCase(); return fl.includes(t.a.toLowerCase()) && qw.filter(w => fl.includes(w)).length >= (qw.length <= 3 ? qw.length : Math.ceil(qw.length * .75)); };
    if (!mine.some(holds)) return;
    const near = [list[i - 1], list[i + 1]].filter(Boolean).map(x => facts(x)[0]).filter(Boolean);
    it.vs.push({ k: 'type', passage: [near[0], ...mine, near[1]].filter(Boolean).join(' '), q: c.q + ' Find it on the card and type it.', a: t.a, alt: [c.a, ...(t.alt || [])], key: t.a, long: true });
  })); }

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
  set.forEach(([w, mean, sents], i) => {
    const why = `"${w}" means ${mean}.`;
    WORD.push({ s: 'Words', tp, word: w, why, vs: [
      () => ch(`What does "${w}" mean?`, mean, [mean, ...shuffled(set.filter(x => x[0] !== w)).slice(0, 2).map(x => x[1])]),
      () => ch(`Which word means "${mean}"?`, w, [w, ...others(w)]),
      () => mt('Match each word to what it means.', [[w, mean], ...shuffled(set.filter(x => x[0] !== w)).slice(0, 3).map(x => [x[0], x[1]])]),
      ty(`Type the word that means "${mean}". (${w[0]}…)`, w),
      tl(`Spell the word that means "${mean}".`, w, pickX(w)),
    ] });
    // its sentences: every sentence is asked as choose, type and spell
    sents.forEach((s0, j) => WORD.push({ s: 'Words', tp, word: w, why: s0.replace('___', w), vs: [
      () => ch(s0, w, [w, ...others(w)]),
      ty(s0 + ` (Type the missing word: it means "${mean}", ${w[0]}…)`, w),
      tl(s0 + ' (Spell the missing word.)', w, pickX(w)),
      j === 0 ? () => mt('Match each sentence to its missing word.', [[s0, w], ...shuffled(set.filter(x => x[0] !== w)).slice(0, 3).map(x => [x[2][0], x[0]])]) : () => ch(s0, w, [w, ...others(w)]),
    ] }));
  });
}

WEEKLY.forEach(([tp, sent, key]) => { const words = sent.replace(/\.$/, '').split(' '); words[words.length - 1] += '.';
  const vs = [or('Put the words in order to make the sentence.', words), or('Make the sentence.', words)];
  if (key) { const gap = sent.replace(new RegExp('\\b' + key + '\\b'), '___'), pool = (WORDS[tp] || []).map(w => w[0]).filter(x => !ADV_ONLY.includes(x) && x !== key && x !== key + 's' && x + 's' !== key);
    const ent = Object.values(WORDS).flat().find(w => w[0] === key || w[0] === key + 's' || w[0] + 's' === key);
    vs.push(() => ch(gap, key, [key, ...shuffled(pool).slice(0, 2)]), ty(gap + ` (Type the missing word${ent ? `: it means "${ent[1]}"` : ''}, ${key[0]}…)`, key)); }
  WORD.push({ s: 'Words', tp, why: sent, vs }); });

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
function mulSteps(a, n) { const m = mulParts(a, n);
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
function divSteps(x, d) { const p = divParts(x, d), st = [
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
const N = (tp, name, gen) => ({ s: 'Maths', tp, name, gen });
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
  G1: 'a, an, the', G2: 'is or are, many or much', G3: 'How often, -ing words' };
export const FINALS = [...STORY, ...WORD, ...GRAMMAR, ...SCIENCE, ...MATHS];
export const byTp = tp => FINALS.filter(it => it.tp === tp);
export const bySubject = s => FINALS.filter(it => it.s === s);
