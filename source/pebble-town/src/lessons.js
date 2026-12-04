// ======================================================================= THE WEEKLY KIT
// One block below = one school week. From it the game makes, automatically:
//   • the resident's LETTER (📬 Mail) and the Detective's "letter case" questions (quiz)
//   • Word Island practice (spell + phonics + fill + grammar) and the Sign Shop / Library / Bridge / Workshop menus
// To add a week: copy a block, fill it from the lesson sheet, then (only part that needs drawing) add the
// neighbourhood + building parts in wordisle.js (HOODS + PARTS/DECOR). Pictures (pics) are only for words a picture
// can show honestly — leave abstract words out and they are practised in sentences only.
// Weekly lessons from Ms. Cray's class, as Word Island neighbourhoods.
// Each one arrives as a LETTER from a new resident (in the 📬 Mail), written with that week's sentences.
// Spelling words are the building parts, vocab words are the decorations, and the practice rounds add the week's
// phonics pattern and grammar. To add a week: copy a block, fill in the words, and draw its parts in wordisle.js.

export const LESSONS = {
  12: {
    news: ['Have you met Kay? She paints pictures all day!', 'I went to Sunny Shore. We play at the beach there!', 'Jay drives the gray train. Please wait for it!', 'My family goes to the park on Sundays. Does yours?'],
    from: 'Kay', sign: 'Love, Kay 🎨', title: 'A letter from Kay',
    letter: [
      'Dear {name},',
      'My name is Kay. I paint pictures all day.',
      'Today is a sunny **day**.',
      'We play at the **beach**.',
      'My **family** goes to the park on Sundays.',
      'We **laugh** at the funny joke.',
      'We had a **special** surprise today: Pebble Town has room for us!',
      'Can you help Builder Bob build our new home by the sea?',
    ],
    quiz: [['Who wrote this letter?', 'Kay', ['Coach Dee', 'Jay']], ['What does Kay do all day?', 'She paints pictures.', ['She plays baseball.', 'She drives a train.']],
      ['Where do they play?', 'at the beach', ['in the mountains', 'at school']], ['Where does Kay’s family go on Sundays?', 'to the park', ['to the beach', 'to the zoo']],
      ['What do they laugh at?', 'a funny joke', ['a gray train', 'a sheep']], ['What does Kay want?', 'a new home by the sea', ['a ball field', 'a new train']]],
    phonics: { name: 'ai or ay?', opts: ['ai', 'ay'], hint: 'ai is in the middle of a word. ay is at the end.' },
    spell: [
      { w: 'away', pic: '👋', ctx: 'The bird flew ___.' }, { w: 'paint', pic: '🎨', ctx: 'I ___ a picture.' },
      { w: 'clay', pic: '🏺', ctx: 'We make pots with ___.' }, { w: 'stain', pic: '👕', ctx: 'Juice can ___ my shirt.' },
      { w: 'hay', pic: '🐴', ctx: 'The horse eats ___.' }, { w: 'train', pic: '🚂', ctx: 'We ride the ___.' },
      { w: 'gray', pic: '🐘', ctx: 'An elephant is ___.' }, { w: 'tray', pic: '🍽️', ctx: 'Put the cups on the ___.' },
      { w: 'pail', pic: '🪣', ctx: 'Fill the ___ with sand.' }, { w: 'wait', pic: '⏳', ctx: 'Please ___ for me.' },
    ],
    vocab: ['beach', 'day', 'family', 'laugh', 'special'],
    pics: { beach: '🏖️', day: '🌞', family: '👨‍👩‍👧', laugh: '😂' }, sound: 'ai and ay',
    fill: [['We play at the ___.', 'beach'], ['Today is a sunny ___.', 'day'], ['My ___ goes to the park on Sundays.', 'family'],
      ['We ___ at the funny joke.', 'laugh'], ['We had a ___ surprise today.', 'special']],
    grammar: { machine: 'The -s Machine', blurb: 'he plays, they play', pic: '🔤', name: 'The Simple Present', hint: 'He, she, it or one name? Add s!',
      items: [['Kay ___ pictures.', ['paint', 'paints'], 'paints'], ['We ___ at the beach.', ['play', 'plays'], 'play'],
        ['My family ___ to the park.', ['go', 'goes'], 'goes'], ['The train ___ for us.', ['wait', 'waits'], 'waits'],
        ['I ___ the hay.', ['carry', 'carries'], 'carry'], ['She ___ a sunny day.', ['like', 'likes'], 'likes'],
        ['They ___ at the joke.', ['laugh', 'laughs'], 'laugh'], ['Ray ___ the gray train.', ['drive', 'drives'], 'drives']] },
  },
  13: {
    rumor: 'I heard a coach is looking for a baseball field…',
    news: ['Coach Dee’s team plays baseball after school!', 'Dr. Lee says: brush your teeth, please!', 'Jean’s sheep eat by the beach. So cute!', 'We hike in the mountains. Then we eat a quick lunch!'],
    from: 'Coach Dee', sign: 'Your friend, Coach Dee ⚾', title: 'A letter from Coach Dee',
    letter: [
      'Dear {name},',
      'I am Coach Dee. My team needs your help!',
      'We play **baseball** after school, but we have no field.',
      'The toy car **crashes** into the wall. Our ball does too!',
      'We **hike** in the mountains to look for space.',
      'We had a **quick** lunch on a rock.',
      'A bird built a nest in the **tree**. It has a home. We do not!',
      'Can you build a ballpark for us, please?',
    ],
    quiz: [['Who wrote this letter?', 'Coach Dee', ['Kay', 'Dr. Lee']], ['What does the team play after school?', 'baseball', ['soccer', 'tennis']],
      ['What crashes into the wall?', 'the toy car', ['the train', 'a bird']], ['Where do they hike?', 'in the mountains', ['at the beach', 'in the park']],
      ['What kind of lunch did they have?', 'a quick lunch', ['a big lunch', 'no lunch']], ['Where did the bird build a nest?', 'in the tree', ['on a rock', 'in the wall']],
      ['What does Coach Dee need?', 'a ballpark', ['a paint studio', 'a new train']]],
    phonics: { name: 'ee or ea?', opts: ['ee', 'ea'], hint: 'Both say “ee”. Picture the word: which one does it use?' },
    spell: [
      { w: 'beach', pic: '🏖️', ctx: 'We play on the ___.' }, { w: 'teeth', pic: '🦷', ctx: 'I brush my ___.' },
      { w: 'please', pic: '🙏', ctx: 'May I have one, ___?' }, { w: 'team', pic: '⚽', ctx: 'Our ___ won the game.' },
      { w: 'sheep', pic: '🐑', ctx: 'The ___ says baa.' }, { w: 'teach', pic: '👩‍🏫', ctx: 'I can ___ you to read.' },
      { w: 'sneeze', pic: '🤧', ctx: 'Dust makes me ___.' }, { w: 'weave', pic: '🧺', ctx: 'We ___ a basket.' },
      { w: 'speak', pic: '🗣️', ctx: 'Please ___ up!' }, { w: 'wheel', pic: '🛞', ctx: 'A bike has a front ___.' },
    ],
    vocab: ['baseball', 'crash', 'hike', 'quick', 'tree'],
    pics: { baseball: '⚾', crashes: '💥', hike: '🥾', tree: '🌳' }, sound: 'ee and ea',
    fill: [['We play ___ after school.', 'baseball'], ['The toy car ___ into the wall.', 'crashes'], ['We ___ in the mountains.', 'hike'],
      ['We had a ___ lunch.', 'quick'], ['A bird built a nest in the ___.', 'tree']],
    fillKey: { crashes: 'crash' },
    grammar: { machine: 'Spelling-rule Machine', blurb: 'es, ies, has, does', pic: '🛠️', name: 'Simple Present: spelling and irregular verbs', hint: 'Words ending in ch, sh, s, x or o add es. Consonant + y → ies. have → has.',
      items: [['Coach Dee ___ the team.', ['teachs', 'teaches'], 'teaches'], ['The bird ___ high.', ['flys', 'flies'], 'flies'],
        ['She ___ a bat.', ['haves', 'has'], 'has'], ['He ___ his homework.', ['dos', 'does'], 'does'],
        ['The dog ___ to the beach.', ['gos', 'goes'], 'goes'], ['Jean ___ wool.', ['weave', 'weaves'], 'weaves'],
        ['The baby ___.', ['crys', 'cries'], 'cries'], ['Dee ___ the ball.', ['catchs', 'catches'], 'catches'],
        ['Mom ___ the dishes.', ['washs', 'washes'], 'washes']] },
  },
};
// fill in each letter's player name and turn **word** into bold
export const letterHTML = (L, name) => L.letter.map(t => t.replace('{name}', name || 'friend').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'));
export const letterText = (L, name) => L.letter.map(t => t.replace('{name}', name || 'friend').replace(/\*\*/g, ''));
// phonics question from a spelling word: hide the ai/ay (ee/ea) part
export function soundItem(L, s) {
  const o = L.phonics.opts.find(p => s.w.includes(p)); if (!o) return null; const i = s.w.indexOf(o);
  return { word: s.w, pre: s.w.slice(0, i), post: s.w.slice(i + o.length), ans: o, opts: L.phonics.opts, pic: s.pic };
}
