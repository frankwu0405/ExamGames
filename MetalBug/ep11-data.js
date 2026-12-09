/* Episode 11 source text and two alternate decoding banks. */
const CARDS11=['switch','stretch','edge','catch'];
const E11_NAMES=['THE GREEN FLEET','THE SILVER PASS','THE WRONG WORLD','THE BROKEN CONNECTION'];
const E11_TEXT=[[
'A green spaceship rises into the night sky. Then another one. Soon, hundreds of ships fill every window with bright light.',
'“Guards, stop!” Nara shouts. “Vex is not your boss now. Give up!” But the guards shake their heads and aim their glowing sticks.',
'Then the ships switch on their lasers. Green lasers zoom across the room. Boom! The tower shakes, and the guards fly back across the floor.',
'Their sticks slide away, and the room goes quiet for a second. Nara’s armor shines bright green, and she pulls free.'
],[
'Vex looks at his guards on the floor. For the first time, he looks scared. “No,” he says, and steps back.',
'Nara runs to the cage and taps her silver pass on the bars. The red light fades, and the older Finn steps out and gives a big stretch.',
'Then the red lock on the gate pops open. A blue doorway of light appears, with the green woods near Finn’s house inside.',
'Vex smiles again. “Thank you for the door, little Finn,” he says. “Now I have a whole new world!” He steps in.'
],[
'Vex lands on soft green moss. He wants to see houses and a big city with people to rule. But he stands at the edge of a wild forest, with only tall trees and grey rocks.',
'“Where is everyone?” he shouts. Then the ground starts to shake. Boom! Boom! A giant head rises behind him, with big sharp teeth.',
'“That is a T. rex!” says Finn. The older Finn turns to him. “Didn’t you think of our home?”',
'“I did,” says Finn. “But I also thought of my book. Scientists found dinosaur bones near our house.”'
],[
'Vex screams and runs for the door. The T. rex roars and stomps after him, close enough to catch him.',
'Vex dives, and his hand almost touches the bright door! But back in the tower, Toby finds the thick cable. Crunch! He bites it in half.',
'With a loud click, the door goes dark, and the woods are gone. Vex is stuck on the other side, with the T. rex.',
'The whole room goes quiet. Smoke curls up from the cable. “Toby!” Kip whispers. “What did you do?”'
]];
// Per-panel rectangles: x/y/width/height as fractions of each original sheet.
const E11_RECTS=[[[.025,.03,.53,.46],[.55,.03,.42,.46],[.025,.48,.95,.49],[.025,.48,.95,.49]],[[.025,.03,.53,.46],[.55,.03,.42,.43],[.025,.48,.95,.49],[.025,.48,.95,.49]],[[.025,.03,.49,.46],[.50,.03,.47,.43],[.025,.49,.53,.48],[.55,.45,.42,.52]],[[.025,.03,.49,.46],[.50,.03,.47,.43],[.025,.50,.40,.47],[.42,.45,.55,.52]]];
const E11_RULES=[
 {label:'LIGHT THE NIGHT',pattern:'igh · i_e',sound:'eye',models:[['night','igh'],['bright','igh'],['shine','i_e'],['slide','i_e']],guide:['light','shine'],decoys:['lit','shin']},
 {label:'FADE THE BARS',pattern:'a_e · ai',sound:'ay',models:[['cage','a_e'],['fades','a_e'],['gate','a_e'],['aim','ai']],guide:['gate','aim'],decoys:['get','am']},
 {label:'SOUND THE FOREST',pattern:'ou · ow',sound:'ow',models:[['house','ou'],['ground','ou'],['found','ou'],['growl','ow']],guide:['shout','loud'],decoys:['shoot','load']},
 {label:'CATCH THE CONNECTION',pattern:'tch · ch',sound:'ch',models:[['switch','tch'],['stretch','tch'],['catch','tch'],['much','ch']],guide:['match','fetch'],decoys:['mash','fresh']}
];
// Each entry has natural phrase boundaries and close, pronounceable distractors.
const E11_BANKS=[[
[['The ships rise','into the night sky.','into the neat sky.'],['Bright green light','fills every window.','fills every winter.'],['Their sticks','slide across the floor.','slip across the floor.'],['Nara’s armor','shines bright green.','shins bright green.'],['The guards fly back','as the tower shakes.','as the towel shakes.']],
[['Nara taps her pass','on the cage bars.','on the cap bars.'],['The red light fades','as Finn steps out.','as Finn stops out.'],['A blue doorway appears','inside the gate.','inside the gap.'],['The guards aim','their glowing sticks.','their growing sticks.'],['Vex steps back','when he sees the guards.','when he sees the gates.']],
[['Scientists found bones','near Finn’s house.','near Finn’s horse.'],['The ground shakes','behind Vex.','beside Vex.'],['Vex shouts loudly','at the forest edge.','at the forest hedge.'],['Finn thought of home','and his dinosaur book.','and his dinosaur boat.'],['The dinosaur’s head rises','above the grey rocks.','above the green locks.']],
[['The T. rex is close enough','to catch Vex.','to cash Vex.'],['Toby bites through','the thick cable.','the thin cable.'],['Vex almost touches','the bright doorway.','the right doorway.'],['A loud click sounds','and the gate goes dark.','and the cage goes dark.'],['Vex is stuck','with the dinosaur.','with the diving board.']]
],[
[['Hundreds of ships','fill the night sky.','fill the neat sky.'],['Their bright lights','shine through the windows.','shine through the winters.'],['The fallen guards watch','their sticks slide away.','their ships slide away.'],['Nara pulls free','in shining green armor.','in shining green arrows.'],['The room goes quiet','after the bright lasers.','after the bright ladders.']],
[['The older Finn stretches','outside the cage.','outside the cave.'],['Nara’s silver pass','makes the bars fade.','makes the bars fold.'],['The red lock opens','on the great gate.','on the green gap.'],['The frightened guards','drop their glowing sticks.','drop their glowing stones.'],['Vex smiles again','at the open gate.','at the open gap.']],
[['Vex looks around','but finds no houses.','but finds no horses.'],['A giant dinosaur','shakes the forest ground.','shakes the forest crown.'],['Finn remembers the bones','found near his house.','found near his horse.'],['Vex wants a city','but finds a wild forest.','but finds a wide fortress.'],['The loud stomping','comes from behind Vex.','comes from beside Vex.']],
[['The ships switch on','their green lasers.','their green ladders.'],['The older Finn gives','a big stretch.','a big scratch.'],['The dinosaur tries','to catch the running Vex.','to cash the running Vex.'],['Toby’s sharp teeth','snap the thick cable.','snap the thin cable.'],['The doorway goes dark','before Vex can escape.','before Vex can explain.']]
]];
const E11_CHAINS=[
 ['The ships switch on their lasers.','The guards fall across the floor.','Nara pulls free.'],
 ['Nara taps her silver pass on the bars.','The red light fades.','The older Finn steps out.'],
 ['Finn thinks of home and his dinosaur book.','The doorway shows a prehistoric forest.','Vex finds a T. rex instead of a city.'],
 ['Vex almost reaches the doorway.','Toby bites the cable in half.','The doorway goes dark.','Vex is stuck with the T. rex.']
];
