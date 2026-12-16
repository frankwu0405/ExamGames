const CARDS12 = ['rescue','argue','paw','pause'];
const E12_CHAPTERS = [
  {
    title:'ONE MORE OPENING', asset:'ep12-p1.webp',
    beats:[
      ['The room is quiet now. Vex is gone, and the gate is dark. Toby drops the cut cable, and tiny sparks jump over it.',
        [.026,.028,.49,.46],[.60,.78],'spark',[980,1750]],
      ['“That was a brave rescue, Toby,” Kip says, “but you broke our door.”',
        [.51,.028,.46,.42],[.45,.56],'quiet',null],
      ['The older Finn kneels beside the gate. “We can fix it,” he says. “Kip, hand me that red wire.” Together, they fix it.',
        [.026,.48,.385,.49],[.58,.37],'contact',[160,740]],
      ['The gate hums, and its lines begin to glow. But the glow is weak, and it gets dimmer. “It will not last,” says the older Finn. “We have to hurry.”',
        [.41,.45,.56,.52],[.68,.44],'dim',[270,72]]
    ],
    model:['ue',[['rescue','ue'],['cue','ue'],['blue','ue']],'Rescue and cue end with “yoo.” Blue ends with “oo.” All three end in ue.']
  },
  {
    title:'THE GATE’S LAST OPENING', asset:'ep12-loop.webp',
    beats:[
      ['A small door of light blinks on. “It can open one more time,” says the older Finn. “Kip, call the bug.”',
        [.025,.033,.525,.44],[.80,.51],'portal',[180,425]],
      ['Kip whistles, and the little bug zooms in through the cracked window and lands in Finn’s hand.',
        [.57,.032,.405,.395],[.52,.49],'arrival',[880,610]],
      ['“Now send it back to the woods.” “But it already brought us here!” Finn says. He starts to argue, but the older Finn holds up a hand.',
        [.025,.51,.36,.45],[.65,.77],'hesitation',[310,195]],
      ['“It must go back and wait for you to find it. If not, you will never come here.” Finn frowns. “So it brought me here, and now I send it back?” “Yes!” says Kip. “It goes in a circle!”',
        [.405,.483,.57,.48],[.36,.28],'loop',[370,495]]
    ],
    model:['ue',[['argue','ue'],['rescue','ue'],['clue','ue']],'The ending sounds like “yoo” in argue and rescue. In clue, it sounds like “oo.”']
  },
  {
    title:'THINK OF HOME', asset:'ep12-p3.webp',
    beats:[
      ['The older Finn turns a big dial on the wall panel. “Now, Finn,” he says. “Think of home. Think of the woods by your house.”',
        [.025,.03,.53,.47],[.53,.62],'dial',[540,390]],
      ['Finn closes his eyes and holds his breath. Toby puts a paw on his shoe.',
        [.56,.03,.415,.425],[.42,.86],'paw',[155,105]],
      ['In the door, the woods appear, with the big rock and its metal vines in the sun, as he left it.',
        [.025,.49,.43,.48],[.70,.52],'woods',[290,440]],
      ['Finn throws the little bug into the door. Zap! The gate gives a loud buzz, and every light flickers. The door of light is getting smaller and smaller. Then Kip jumps up. “Look! There are two of them!”',
        [.455,.45,.52,.52],[.66,.47],'split',[600,205]]
    ],
    model:['aw',[['paw','aw'],['claw','aw'],['draw','aw']],'Read through the whole word. Paw and claw share aw, but they start with different sounds.']
  },
  {
    title:'TWO ROADS', asset:'ep12-p4.webp',
    beats:[
      ['The little bug has split in two!', [.025,.03,.309,.46],[.54,.52],'woods',[315,435]],
      ['Both of them fly into the door. One goes to the sunny woods,',
        [.345,.03,.312,.44],[.65,.47],'arrival',[770,505]],
      ['and the other goes somewhere else.', [.67,.03,.303,.407],[.44,.47],'trace',[530,795]],
      ['The older Finn stares and does not blink. “Two roads,” he whispers. Kip’s map shows a line that splits in two, like a river.',
        [.025,.49,.44,.48],[.56,.52],'quiet',null],
      ['“Where is the other bug going?” Kip asks. Nobody answers him. The older Finn takes a long pause. Then he goes pale. “I know where that one goes,” he says. “It is for a boy who comes alone.”',
        [.455,.46,.52,.51],[.53,.38],'fork',[245,350]]
    ],
    model:['aw · au',[['paw','aw'],['pause','au'],['cause','au']],'Aw in paw and au in pause can sound alike. Pause ends with a /z/ sound.']
  }
];

const E12_REPAIR = [
  'Kip hands older Finn the red wire.',
  'They fix the gate together.',
  'The gate glows, then grows dim.'
];
const E12_LOOP = [
  'The bug waits in the woods.',
  'Finn finds the bug and comes here.',
  'Finn sends the bug back to the woods.'
];
const E12_RECAP = [
  'Toby stops the gate, and the team fixes it.',
  'Finn learns why the bug must go back.',
  'Finn remembers the woods and sends the bug through.',
  'The two bugs take different roads.'
];

// Each round keeps the same reading progression, with a fresh set on replay.
function e12RoundData([word,start,team,wrongTeams], [line,...otherLines], [chunks,extra], reviewChunks) {
  return [
    {mode:'change',cue:'Repair the missing spelling.',before:start,after:word.slice(start.length+team.length),word,answer:team,options:[team,...wrongTeams],
      review:{mode:'spell',cue:'Rebuild the word you missed.',word,chunks:reviewChunks,extra:wrongTeams[0]}},
    {mode:'sentence',cue:'Read it. Find the matching sound.',line,options:[line,...otherLines],
      review:{mode:'transfer',cue:'Build the line you heard.',line,chunks:line.match(/^(\S+(?: \S+){1,2}) (.+)$/).slice(1),extra:otherLines[0]}},
    {mode:'transfer',cue:'New signal. Build what you hear.',line:chunks.join(' '),chunks,extra,
      review:{mode:'sentence',cue:'Read it. Find the matching sound.',line:chunks.join(' '),
        options:[chunks.join(' '),chunks.map((chunk,index)=>index===(chunks.length===4?2:1)?extra:chunk).join(' ')]}}
  ];
}

const E12_BANKS = [
  [
    e12RoundData(['rescue','resc','ue',['ew','oo']],
      ['Toby helped rescue his friends.','Toby helped reach his friends.','Toby helped race his friends.'],
      [['The crew used a rope','to rescue','the puppy.'],'to reach'],['res','c','ue']),
    e12RoundData(['argue','arg','ue',['ew','oo']],
      ['Finn uses a clue to find the bug.','Finn uses glue to find the bug.','Finn uses a cue to find the bug.'],
      [['The ranger ran','into the woods','to rescue','the lost puppy.'],'to argue with'],['ar','g','ue']),
    e12RoundData(['paw','p','aw',['au','ow']],
      ['Toby puts a paw on Finn’s shoe.','Toby puts a claw on Finn’s shoe.','Toby puts a toy on Finn’s shoe.'],
      [['The wet dog','left a paw print','by the door.'],'left a claw mark'],['p','aw']),
    e12RoundData(['pause','p','au',['aw','oa']],
      ['Kip waited through a long pause.','Kip waited through a loud buzz.','Kip waited through a short pause.'],
      [['We had to stop','and pause','before we crossed.'],'and draw'],['p','au','se'])
  ],
  [
    e12RoundData(['cue','c','ue',['ew','oo']],
      ['The whistle is Kip’s cue.','The whistle is Kip’s clue.','The whistle is Kip’s call.'],
      [['The lifeguard ran','to rescue','the swimmer.'],'to reach'],['c','ue']),
    e12RoundData(['clue','cl','ue',['ew','oo']],
      ['The glowing vines give Finn a clue.','The glowing vines give Finn a cue.','The glowing vines give Finn a view.'],
      [['The two friends','begin to argue','about the map.'],'begin to agree'],['cl','ue']),
    e12RoundData(['claw','cl','aw',['au','ow']],
      ['The bird has a sharp claw.','The bird has a sharp call.','The bird has a small claw.'],
      [['The kitten stretched','one soft paw','toward the ball.'],'one sharp claw'],['cl','aw']),
    e12RoundData(['cause','c','au',['aw','oa']],
      ['Kip looks for the cause of the buzz.','Kip looks for the source of the buzz.','Kip looks for the cause of the flash.'],
      [['The class took','a short pause','before the next page.'],'a short walk'],['c','au','se'])
  ]
];
