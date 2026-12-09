/* The Gate 10 · The Memory Machine. Touch-first story and retrieval missions. */
var E10ON=false;
const CARDS10=['machine','memory','picture','danger'];
const E10_TITLE='Show Me Your World';
const E10_TEXT=[
 [
 'Two guards grab Nara by the arms. “No!” she shouts, but they hold her tight. Vex walks up to Finn. His long black coat sweeps the floor.',
 'Thick cables run from the wall into a huge frame of metal vines. “This machine reads the thoughts in your head,” he says in a low, cold voice. “Then it opens a door right there, on any day.”',
 '“But that man locked the gate with a lock. It opens only for a clear view of the place you come from. His is old and foggy. Yours is new. Show me your world.”'],
 [
 'Vex pushes Finn right in front of the gate. “Give me your memory of home,” he orders. The metal vines start to hum, and smoke blows out.',
 '“Why do you want to go there?” Finn asks. “I do not want just one world,” Vex says. “I want all of them. I will turn every one of them black and red.”',
 'The older Finn grabs the bars of light. “Finn! Stop! Do not think of home!” he shouts. Every guard turns to look at him.',
 'Behind the pipes, Toby chews on a loose wire. “Not a toy!” Kip whispers.'],
 [
 'Finn tries very hard. He thinks of the grey city. He thinks of the train and the scrap shed.',
 'But then a small, warm picture comes. Mom is in the kitchen. Toby is asleep on the rug. A big book about dinosaurs lies open on his bed.',
 'A golden bubble begins to float out of Finn’s head. Then another one, and another. The gate starts to glow blue and hum.',
 '“Yes!” Vex says. “More!” “I cannot stop,” Finn whispers, and his hands start to shake.'],
 [
 'Kip knows he is in danger, but he tiptoes up to the cage and holds up the little metal bug. The older Finn takes it through the bars.',
 'From his scarf, he pulls a tiny green chip and clicks it into the bug’s back. Its eyes flash green.',
 '“I shouted so they would all look at me,” he whispers. “Now go, little friend.” The bug zooms out through a crack in the window.',
 'Then, all over the city, the red lines on the ships turn green. Nara looks down. Her armor is shining green, too!']
];
const E10_NAMES=['THE MACHINE','THE WARNING','THE PICTURE','THE GREEN SIGNAL'];
const E10_RECTS=[[[.02,.02,.54,.48],[.54,.02,.43,.43],[.02,.47,.95,.49]],[[.02,.02,.53,.48],[.55,.02,.42,.42],[.54,.44,.22,.52],[.02,.48,.5,.48]],[[.02,.02,.5,.48],[.52,.02,.45,.45],[.02,.48,.95,.48],[.30,.48,.65,.48]],[[.02,.02,.53,.48],[.54,.02,.43,.43],[.54,.02,.43,.43],[.02,.47,.95,.49]]];
function e10State(){return S.e10||(S.e10={ch:0,step:0,earned:[],tasks:{},words:{},misses:0,correct:0,complete:false,paid:{}});}
// Each receipt stores the total already paid, so clean upgrades and legacy top-ups
// pay only their difference. Wallet and receipt are written in the same save.
function e10RewardCredit(E,key,target,legacy=0){
 E.rewardReceipts ||= {};const paid=Object.hasOwn(E.rewardReceipts,key)?E.rewardReceipts[key]:legacy;
 const due=Math.max(0,target-paid);E.rewardReceipts[key]=Math.max(paid,target);return due;
}
function e10RewardShow(amount,label){
 if(!amount)return;S.parts=(S.parts||0)+amount;partsEl.lastChild.textContent=S.parts;e10Save();
 partsEl.classList.remove('bump');void partsEl.offsetWidth;partsEl.classList.add('bump');sfx('coin');
 if(typeof pop==='function')pop('+'+amount+' parts · '+label,'#ffda63');
}
function e10PayTo(key,target,label,legacy=0){const due=e10RewardCredit(e10State(),key,target,legacy);e10RewardShow(due,label);return due;}
function e10RewardActivity(id){return ['machine.circuit','warning.chain','picture.bubbles','danger.delivery','signal.chain','final.chain'].includes(id)||/^phon\.(?:[0-3]\.(?:gap|sound|build|soundBuild|mixed)|final)$/.test(id);}
function e10ActivityCredit(E,id,task){
 if(!e10RewardActivity(id))return 0;
 const before=E.rewardReceipts?.['activity:'+id]||0;
 let due=e10RewardCredit(E,'activity:'+id,2+(task.mistakes===0?1:0));
 if(before>=2&&task.mistakes===0&&E.runSerial>0)due+=e10RewardCredit(E,'practice:'+E.runSerial+':'+id,1);
 return due;
}
function e10ActivityReward(id,task){const due=e10ActivityCredit(e10State(),id,task);e10RewardShow(due,task.mistakes===0?'Clean activity':'Activity complete');return due;}
function e10RewardCatchup(){
 const E=e10State();let due=0;
 for(const [id,t] of Object.entries(E.tasks))if(t.done&&e10RewardActivity(id))due+=e10ActivityCredit(E,id,t);
 for(const w of E.earned)due+=e10RewardCredit(E,'card:'+w,4,E.paid[w]?2:0);
 if(E.complete)due+=e10RewardCredit(E,'episode:complete',4);
 e10RewardShow(due,'Rewards updated');
}
function e10Shot(ch,beat){const r=E10_RECTS[ch][Math.min(beat,E10_RECTS[ch].length-1)];const key=`e10_${ch}_${beat}`;SHOT[key]=[8+ch,r[0]*IW,r[1]*IH,r[2]*IW,r[3]*IH];return key;}
function ep10Install(loadPages=false){
 if(loadPages&&pgs.length<12){for(let i=0;i<4;i++){const im=el('img','pg');im.src=`assets/ep10-p${i+1}.webp`;im.alt='Episode 10, story section '+(i+1);world.append(im);pgs.push(im);}}
 CARDS10.forEach(w=>CARD[w]=`assets/ep10-${w}.webp?v=2`);
}
function e10Speak(text){e10Voice(text);}
function e10Stop(){if(typeof e10AudioStop==='function')e10AudioStop();E10ON=false;stage.classList.remove('e10signal');window.speechSynthesis?.cancel();$('#tray').style.visibility='';}
function e10Button(text,fn,cls='go'){const b=el('button',cls,text);b.type='button';b.onclick=()=>{if(E10ON)fn();};return b;}
function e10Frame(titleText,sub){
 play.replaceChildren();const E=e10State();const h=el('div','e10top');h.append(el('b','',`10 / ${E.ch<4?E.ch+1:4}`),el('span','',titleText));play.append(h);
 if(sub)play.append(el('p','e10cue',sub));
 const box=el('div','e10box');play.append(box);if(titleText!=='READ THE STORY'&&E.ch<4){const look=e10Button('↶ Story',()=>e10Look(E.ch),'e10look');h.append(look);}return box;
}
function e10Save(){save();renderTray();}
function e10Next(){e10AudioStop();Snd.music(true);const E=e10State();E.step++;e10Save();e10Render();}
function startEp10(){
 e11Stop();
 e10EnsurePhonicsSet();e10Migrate();ep10Install(true);E9ON=false;E10ON=true;trayEpisode=10;RUN++;Mic.off();Snd.theme(false);Snd.music(true);
 $('#title')?.remove();world.style.visibility='';bez.style.visibility='';stage.style.touchAction='';panelView=null;$('#ret').style.display='none';setStatic(0);$('#curtain').classList.add('up');
 document.querySelectorAll('.pin').forEach(p=>p.remove());micBtn.classList.add('hide');$('#tray').style.visibility='';e10RewardCatchup();e10Render();
}
function e10Record(word,ok,type){const E=e10State();if(ok)E.correct++;else E.misses++;
 const m=E.words[word]||(E.words[word]={a:0,c:0,t:[],last:false});m.a++;if(ok){m.c++;if(!m.t.includes(type))m.t.push(type);}m.last=ok;
}
function e10TaskState(id,items){
 const E=e10State();if(!E.tasks[id]){const q=items.map((x,i)=>({...x,id:x.id??i}));E.tasks[id]={queue:(id==='danger.delivery'?q:shuffle(q)).slice(0,6),index:0,part:0,selection:[],mistakes:0,retry:{},done:false};}
 const t=E.tasks[id];if(!t.done&&t.shortVersion!==2){if(id==='danger.delivery'){const omit=t.queue[t.index]?.id===2?3:2;t.queue=t.queue.filter((x,i)=>i<=t.index||x.id!==omit);}t.shortLimit=Math.max(6,t.index+1);t.queue=t.queue.slice(0,t.shortLimit);t.shortVersion=2;e10Save();}return t;
}
function e10Respond(task,item,ok,type,word){
 e10Record(word||item.word||CARDS10[Math.min(e10State().ch,3)],ok,type);
 if(!ok){task.mistakes++;task.dirty=true;sfx('bad');}else sfx('tick');e10Save();
}
function e10AdvanceTask(task,item){
 e10AudioStop();Snd.music(true);
 if(task.dirty&&(task.reviewCount||0)<1&&task.queue.length<(task.shortLimit||6)){task.reviewCount=(task.reviewCount||0)+1;task.retry[item.id]=(task.retry[item.id]||0)+1;task.queue.splice(Math.min(task.queue.length,task.index+3),0,{...item});}
 delete task.options;delete task.optionBankVersion;delete task.heard;delete task.promptHeard;delete task.ready;task.index++;task.part=0;task.selection=[];delete task.tiles;delete task.dirty;
 if(task.index>=task.queue.length){task.done=true;e10ActivityReward(task.rewardId,task);}e10Save();e10Render();
}
function e10Mission(id,titleText,cue,items,type){
 const task=e10TaskState(id,items);task.rewardId=id;Object.values(e10State().tasks).forEach(t=>delete t._active);task._active=true;
 task._phon=id.startsWith('phon.');if(task.ready){delete task.ready;if(task._phon)e10PhonAdvance(task,task.queue[task.index]);else e10AdvanceTask(task,task.queue[task.index]);return null;}if(task.done){e10Next();return null;}
 const item=task.queue[task.index],box=e10Frame(titleText,cue);
 const meter=el('div','e10meter');meter.style.setProperty('--progress',task.index/task.queue.length*100+'%');box.append(meter,el('div','e10count',`${task.index+1} / ${task.queue.length}`));
 return {task,item,box};
}
function e10Feedback(box,good,text,fn){
 if(good){const E=e10State();const t=Object.values(E.tasks).find(t=>!t.done&&t._active);if(t){t.ready=true;e10Save();}}
 box.querySelectorAll('button').forEach(b=>b.disabled=true);const msg=el('div','e10feedback'+(good?' yes':''),text);msg.setAttribute('role','status');box.append(msg);
 if(good){burst(8,'#ffd457');setTimeout(()=>{if(E10ON&&box.isConnected)fn();},450);}
 else box.append(e10Button('Try again ↻',fn,'go alt'));
}
function e10Look(ch){const o=el('div','save-overlay'),d=el('section','save-dialog');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.style.maxHeight='85dvh';d.append(el('h2','','Look back'));const p=el('p','e10paper',E10_TEXT[ch].join(' '));p.style.fontSize='18px';d.append(p);const b=el('button','go','Back ▸');b.onclick=()=>o.remove();d.append(b);o.append(d);document.body.append(o);b.focus();}
function e10Read(){
 const E=e10State(),beat=E.step,txt=E10_TEXT[E.ch][beat];stageH(43);cam(e10Shot(E.ch,beat),{dur:1200});cap(E10_NAMES[E.ch]);
 const box=e10Frame('READ THE STORY',null),page=el('div','e10paper',txt);box.append(page);
 const nav=el('div','e10nav');if(beat>0)nav.append(e10Button('‹',()=>{E.step--;e10Save();e10Render();},'e10icon'));
 nav.append(e10Button('Listen',()=>e10Speak(txt),'e10icon'),el('span','',`${beat+1} / ${E10_TEXT[E.ch].length}`),e10Button(beat===E10_TEXT[E.ch].length-1?'Enter mission ▸':'Next ▸',()=>{window.speechSynthesis?.cancel();e10Next();}));box.append(nav);
}
const E10_WIRES=[
 {q:'The machine reads…',a:'the thoughts in your head.',no:['the words in a book.','the red marks on a ship.'],why:'Vex says it reads thoughts.'},
 {q:'The door can open…',a:'at that place, on any day.',no:['only in this tower, today.','only after the guards leave.'],why:'A thought gives the machine a place.'},
 {q:'The lock needs…',a:'a clear view of your home.',no:['a louder voice.','a red bug from Vex.'],why:'The lock opens for a clear view of where you come from.'},
 {q:'Vex needs young Finn because…',a:'his view of home is new.',no:['he knows the guards.','he built the machine.'],why:'The older Finn’s view is old and foggy.'},
 {q:'The older Finn cannot give Vex a clear view because…',a:'his memory is old and foggy.',no:['his eyes are shut.','he has no green chip.'],why:'Old and foggy is how Vex describes his view.'},
 {q:'Nara cannot help Finn right now because…',a:'two guards hold her arms.',no:['she has gone home.','she is inside the gate.'],why:'The guards hold her tight.'}
];
function e10Wires(){
 const m=e10Mission('machine.circuit','TRACE THE MACHINE','Connect the thought.',E10_WIRES,'cause');if(!m)return;
 const {task,item,box}=m;const circuit=el('div','e10circuit');circuit.append(el('span','','◉'),el('strong','',item.q));box.append(circuit);
 const opts=el('div','e10sockets');shuffle([item.a,...item.no]).forEach(text=>{opts.append(e10Button(text,()=>{const ok=text===item.a;e10Respond(task,item,ok,'cause');e10Feedback(box,ok,ok?'Circuit linked.':item.why,()=>ok?e10AdvanceTask(task,item):e10Render());},'e10socket'));});box.append(opts);
}
const E10_ORDER=[
 [{parts:['Vex wants Finn’s memory of home.','He wants a door to every world.','He plans to turn them black and red.'],hint:'First the memory, then the door, then Vex’s plan.'},
 {parts:['The older Finn shouts a warning.','Every guard turns to look at him.','Kip has a chance to move.'],hint:'The shout draws the guards’ eyes away.'},
 {parts:['Toby finds a loose wire.','Toby starts to chew it.','Kip whispers, “Not a toy!”'],hint:'Kip reacts to what Toby is doing.'}],
 [{parts:['The older Finn puts the chip in the bug.','The bug’s eyes flash green.','The bug flies through the window.','The ships and Nara shine green.'],hint:'Chip → eyes → window → city.'},
 {parts:['The older Finn shouts.','The guards turn to look.','Kip brings the bug to the cage.'],hint:'The shout is a distraction, so Kip can move.'}]
];
function e10OrderLine(text,choose,index=null){
 const row=el('div','e10orderOption');
 if(choose)row.append(e10Button(text,choose,'e10strip'));
 else row.append(el('div','e10strip done',`${index+1}  ${text}`));
 const read=e10Button('◖ Read',()=>{
  e10Voice(text,()=>{},msg=>{let status=row.querySelector('.e10orderStatus');if(!status){status=el('span','e10orderStatus');status.setAttribute('role','status');row.append(status);}status.textContent=msg;});
 },'e10orderRead');read.setAttribute('aria-label','Read aloud: '+text);row.append(read);return row;
}
function e10Order(final=false){
 const E=e10State(),late=E.ch>=3,items=E10_ORDER[late?1:0];
 const m=e10Mission(final?'final.chain':late?'signal.chain':'warning.chain',late?'SPREAD THE SIGNAL':'REBUILD THE PLAN','Tap what happens next.',items,'sequence');if(!m)return;
 const {task,item,box}=m;const built=el('div','e10built');(task.selection||[]).forEach((text,i)=>built.append(e10OrderLine(text,null,i)));box.append(built);
 shuffle(item.parts.filter(x=>!task.selection.includes(x))).forEach(text=>box.append(e10OrderLine(text,()=>{
 const ok=text===item.parts[task.selection.length];e10Respond(task,item,ok,'sequence');
 if(ok){task.selection.push(text);e10Save();if(task.selection.length===item.parts.length)e10Feedback(box,true,'Signal connected.',()=>e10AdvanceTask(task,item));else e10Render();}
 else e10Feedback(box,false,item.hint,()=>e10Render());})));
}
const E10_BUBBLES=[
 {q:'Mom is…',a:'in the kitchen.',no:['on the train.','inside the cage.']},
 {q:'Toby is…',a:'asleep on the rug.',no:['awake on the bed.','asleep in the shed.']},
 {q:'The book is about…',a:'dinosaurs.',no:['sky ships.','the red city.']},
 {q:'The book lies…',a:'open on Finn’s bed.',no:['closed on the rug.','open in the kitchen.']},
 {q:'At first, Finn tries to think of…',a:'the grey city, train and scrap shed.',no:['Mom and the kitchen.','the ships turning green.']},
 {q:'When the home memories escape…',a:'the gate glows blue and hums.',no:['the guards run home.','the cage opens at once.']},
 {q:'Finn says, “I cannot stop,” because…',a:'the memories keep coming out.',no:['he wants Vex to win.','Toby is pulling his coat.']}
];
function e10Bubbles(){
 const m=e10Mission('picture.bubbles','RECOVER THE PICTURE','Catch the memory that completes the thought.',E10_BUBBLES.filter((_,i)=>i!==4),'detail');if(!m)return;
 const {task,item,box}=m;box.append(el('div','e10thought',item.q));const bubbles=el('div','e10bubbles');
 shuffle([item.a,...item.no]).forEach(text=>bubbles.append(e10Button(text,()=>{const ok=text===item.a;e10Respond(task,item,ok,'detail');e10Feedback(box,ok,ok?item.q+' '+item.a:'Look back at the memory.',()=>ok?e10AdvanceTask(task,item):e10Render());},'e10bubble')));box.append(bubbles);
}
const E10_DELIVERY=[
 {q:'The guards are looking at the older Finn. Where can Kip go?',a:'Tiptoe up to the cage.',no:['Run up to Vex.','Go back to the gate.'],shot:0},
 {q:'Kip reaches the bars. What must he pass through?',a:'The little metal bug.',no:['Toby’s loose wire.','A memory of home.'],shot:0},
 {q:'The older Finn reaches into his scarf. Take…',a:'the tiny green chip.',no:['a red key.','a glowing card.'],shot:1},
 {q:'Fit the chip into…',a:'the bug’s back.',no:['the gate’s lock.','the bars of light.'],shot:1},
 {q:'The bug is ready. Find the way out.',a:'Through the crack in the window.',no:['Through the bars into the cage.','Through Vex’s gate.'],shot:2},
 {q:'Check the city. What changed?',a:'The ships’ red lines turned green.',no:['The ships turned black.','Every ship fell down.'],shot:3},
 {q:'Check Nara. Her green armor suggests…',a:'the change reached her too.',no:['she is back home.','she put the chip in herself.'],shot:3}
];
const E10_TARGETS=[
 [{name:'Cage',x:87,y:48,ok:true},{name:'Vex',x:27,y:46},{name:'Gate',x:9,y:28}],
 [{name:'Blue bug',x:60,y:60,ok:true},{name:'Wire',x:18,y:80},{name:'Gate',x:9,y:28}],
 [{name:'Green chip',x:66,y:73,ok:true},{name:'Red bars',x:90,y:42},{name:'Window',x:9,y:28}],
 [{name:'Bug’s back',x:24,y:53,ok:true},{name:'Scarf',x:67,y:70},{name:'Bars',x:92,y:42}],
 [{name:'Window crack',x:48,y:30,ok:true},{name:'Guard',x:66,y:72},{name:'Wall',x:15,y:50}],
 [{name:'Green ships',x:48,y:27,ok:true},{name:'Red armor',x:66,y:72},{name:'Door frame',x:24,y:45}],
 [{name:'Nara’s armor',x:51,y:76,ok:true},{name:'Guard’s armor',x:38,y:76},{name:'Wall',x:15,y:50}]
];
function e10Delivery(){
 const m=e10Mission('danger.delivery','KIP’S DELIVERY','Read the clue. Tap where the bug must go.',E10_DELIVERY.map((x,id)=>({...x,id})).filter(x=>x.id!==2),'inference');if(!m)return;
 const {task,item,box}=m;cam(e10Shot(3,item.shot),{dur:900});
 const route=el('div','e10route');['KIP','CAGE','BUG','WINDOW','CITY','NARA'].forEach((x,i)=>{const step=({0:0,1:1,2:2,3:2,4:3,5:4,6:5})[item.id];route.append(el('span',i<step?'done':i===step?'now':'',x));});box.append(route,el('div','e10thought',item.q));
 const map=el('div','e10map'),close=item.id===2||item.id===3,city=item.id>=4;
 map.style.backgroundImage='url(assets/ep10-p4.webp)';
 // Zoom the chosen panel into the interactive map, preserving its original proportions.
 const crop=city?[.02,.47,.95,.49]:close?[.54,.02,.43,.43]:[.02,.02,.53,.48];
 // The container must match this panel, not the full comic sheet.
 map.style.aspectRatio=`${1376*crop[2]} / ${768*crop[3]}`;
 map.style.backgroundSize=`${100/crop[2]}% ${100/crop[3]}%`;
 map.style.backgroundPosition=`${crop[0]/(1-crop[2])*100}% ${crop[1]/(1-crop[3])*100}%`;
 const bug=el('div','e10bug','✦');map.append(bug);
 shuffle(E10_TARGETS[item.id]).forEach((t,i)=>{const b=e10Button(String(i+1),()=>{
  e10Respond(task,item,!!t.ok,'inference');if(t.ok){bug.style.left=t.x+'%';bug.style.top=t.y+'%';map.classList.add('sent');}
  e10Feedback(box,!!t.ok,t.ok?item.a:'That does not follow the clue. Look at the scene again.',()=>t.ok?e10AdvanceTask(task,item):e10Render());
 },'e10target');b.style.left=t.x+'%';b.style.top=t.y+'%';b.setAttribute('aria-label',t.name);map.append(b);});box.append(map);
 const legend=el('div','e10legend');[...map.querySelectorAll('button')].forEach(b=>legend.append(el('span','',b.textContent+' · '+b.getAttribute('aria-label'))));box.append(legend);
}
function e10Award(){
 const E=e10State(),w=CARDS10[E.ch];stageH(32);cap('MEMORY RECOVERED');const box=e10Frame('CARD RECOVERED',null);
 const display=el('div','e10reward');display.append(cardEl(w,{spin:true}));box.append(display);const already=E.rewardReceipts?.['card:'+w]??(E.paid[w]?2:0);if(already<4)box.append(el('div','e10rewardPay','+'+(4-already)+' parts'));
 box.append(e10Button(E.earned.includes(w)?'Continue ▸':'Keep card ▸',()=>{if(!E.earned.includes(w))E.earned.push(w);
 const legacy=E.paid[w]?2:0;E.paid[w]=true;e10PayTo('card:'+w,4,'Card recovered',legacy);E.ch++;E.step=0;e10Save();e10Render();}));sfx('card');
}
function e10Finish(){
 stage.classList.add('e10signal');
 const E=e10State();if(!E.complete){E.complete=true;e10PayTo('episode:complete',4,'Episode complete');e10Save();}
 stageH(40);cam(e10Shot(3,3));cap('THE CITY TURNS GREEN');const box=e10Frame('SIGNAL DELIVERED',null);
 const cards=el('div','e10collection');CARDS10.forEach(w=>{const b=e10Button('',()=>zoomCard(w),'e10cardzoom');const im=el('img');im.src=CARD[w];im.alt=w;b.append(im);cards.append(b);});box.append(cards,el('p','e10cue','Four memories saved. The city has changed.'));const total=Object.values(E.rewardReceipts||{}).reduce((a,n)=>a+n,0);if(total)box.append(el('div','e10rewardPay',total+' parts earned'));
 box.append(e10Button('Replay mission ↻',()=>{const earned=E.earned,paid=E.paid,words=E.words,rewardReceipts=E.rewardReceipts,runSerial=(E.runSerial||0)+1,phonicsSet=1-e10EnsurePhonicsSet();S.e10={ch:0,step:0,earned,paid,words,rewardReceipts,runSerial,phonicsSet,tasks:{},intros:{},phonicsVersion:2,misses:0,correct:0,complete:false};e10Save();e10Render();},'go alt'),e10Button('Home ▸',()=>{e10Stop();title();}));
}
function e10Render(){
 if(!E10ON)return;const E=e10State();trayEpisode=10;renderTray();
 if(E.ch>=4){if(E.step===0){stageH(35);cam(e10Shot(3,3));cap('LAST SIGNAL');e10Order(true);}else if(E.step===1)e10Decoding('mixed',true);else e10Finish();return;}
 const reads=E10_TEXT[E.ch].length;
 if(E.step<reads){e10Read();return;}
 stageH(37);cam(e10Shot(E.ch,E.ch===2?1:0),{dur:700});cap(E10_NAMES[E.ch]);
 const actions=[[e10Wires,e10Intro,()=>e10Decoding('gap'),()=>e10Decoding('build'),e10Award],[e10Order,e10Intro,()=>e10Decoding('sound'),()=>e10Decoding('soundBuild'),e10Award],[e10Bubbles,e10Intro,()=>e10Decoding('build'),()=>e10Decoding('sound'),e10Award],[e10Delivery,e10Order,e10Intro,()=>e10Decoding('soundBuild'),()=>e10Decoding('mixed'),e10Award]];
 actions[E.ch][E.step-reads]?.();
}

function e10Migrate(){
 const E=e10State();if(E.phonicsVersion===2)return;
 if(E.ch<4){const intro=E10_TEXT[E.ch].length+(E.ch===3?2:1);if(E.step>=intro)E.step=intro;}
 E.intros ||= {};E.phonicsVersion=2;e10Save();
}

