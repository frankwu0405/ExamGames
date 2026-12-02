/* Gate 10: shared sound patterns, sentence decoding and cumulative transfer. */
const E10_PHONICS=[
 {name:'POWER THE CIRCUITS',rule:'oa · o_e · ow → long o',sound:'oh',theme:'circuit',models:[['coat','oa'],['home','o_e'],['glow','ow']],tryWord:'smoke',tryGroup:'o_e',groups:['oa','o_e','ow'],cue:'Tap each circuit. Hear the same sound.',story:'One sound powers three different circuits.'},
 {name:'TUNE THE WARNING',rule:'th · two sounds',theme:'transmitter',models:[['thick','air'],['through','air'],['they','buzz'],['them','buzz']],tryWord:'those',tryGroup:'buzz',groups:['air','buzz'],cue:'Tap the channels. Airy th or buzzy th?',story:'Keep th together when you blend.'},
 {name:'FOCUS THE MEMORY',rule:'ar → one sound team',sound:'are',theme:'memory',models:[['arms','ar'],['scarf','ar'],['bars','ar'],['start','ar']],tryWord:'spark',tryGroup:'ar',groups:['ar','or','er'],cue:'Touch ar to bring the fragments into focus.',story:'Blend the sound team into the whole word.'},
 {name:'CALIBRATE THE BUG',rule:'sh · ch',theme:'scanner',models:[['ship','sh'],['chip','ch'],['shining','sh'],['chews','ch']],tryWord:'machine',tryGroup:'sh',groups:['sh','ch'],cue:'Switch the scanner between sh and ch.',story:'Special case: the ch in machine sounds like sh.'}
];
const E10_MODELS={
 air:{file:'th',word:'thick'},buzz:{file:'dh',word:'they'},sh:{file:'sh',word:'ship'},ch:{file:'ch',word:'chip'}
};
let e10AudioNode=null,e10AudioToken=0,e10AudioTimer=null;
function e10AudioStop(){clearTimeout(e10AudioTimer);e10AudioToken++;if(e10AudioNode){e10AudioNode.pause();e10AudioNode=null;}window.speechSynthesis?.cancel();}
function e10Voice(text,onDone=()=>{},onFail=()=>{}){
 e10AudioStop();const token=e10AudioToken;Snd.music(false);
 if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined'){onFail('Audio unavailable.');return;}
 if(S.muted){S.muted=false;Snd.setMuted?.(false);if(typeof paintMute==='function')paintMute();}
 const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.86;
 const voices=window.speechSynthesis.getVoices?.()||[];u.voice=voices.find(v=>v.lang==='en-US'&&/samantha|aria|jenny|google us/i.test(v.name))||voices.find(v=>v.lang==='en-US')||null;
 const fail=()=>{if(token===e10AudioToken&&E10ON){clearTimeout(e10AudioTimer);onFail('Tap to retry the audio.');}};
 u.onend=()=>{if(token===e10AudioToken&&E10ON){clearTimeout(e10AudioTimer);onDone();}};u.onerror=fail;
 e10AudioTimer=setTimeout(fail,Math.max(10000,text.split(/\s+/).length*900+4000));
 try{window.speechSynthesis.speak(u);}catch{fail();}
}
function e10Sound(group,word,onDone,onFail){
 const sample=E10_MODELS[group];if(!sample){e10Voice(group==='ar'?'are':'oh',onDone,onFail);return;}
 e10AudioStop();Snd.music(false);const token=e10AudioToken;
 const audio=new Audio(`https://raw.githubusercontent.com/Nico-Sanchez/schwa/720907443ddd1811756dc4a73b686c774fc277d7/site/audio/${sample.file}.mp3`);e10AudioNode=audio;
 // Recordings model the consonant with an /a/ context, followed here by the English example.
 audio.onended=()=>{if(token===e10AudioToken&&E10ON){clearTimeout(e10AudioTimer);onDone();}};
 audio.onerror=()=>{if(token===e10AudioToken&&E10ON)onFail('Sound clip unavailable. Tap the word to hear its English example.');};
 e10AudioTimer=setTimeout(()=>audio.onerror(),10000);
 const started=audio.play();started?.catch(()=>audio.onerror());
}
function e10Highlight(word,group){
 const out=el('span','p10word');let start=group==='o_e'?word.indexOf('o'):group==='air'||group==='buzz'?word.indexOf('th'):word.indexOf(group);
 if(word==='machine')start=2;
 const len=group==='o_e'?1:(group==='air'||group==='buzz'?2:group.length);
 if(start<0){out.textContent=word;return out;}
 out.append(word.slice(0,start),el('mark','',word.slice(start,start+len)),word.slice(start+len));
 if(group==='o_e'&&out.lastChild?.nodeType===3){const tail=out.lastChild.textContent;if(tail.endsWith('e')){out.lastChild.textContent=tail.slice(0,-1);out.append(el('mark','','e'));}}
 return out;
}
function e10Intro(){
 const E=e10State(),ch=E.ch,cfg=E10_PHONICS[ch];E.intros ||= {};const st=E.intros[ch]||(E.intros[ch]={phase:0,heard:[],practice:0,finished:false});
 if(st.finished){e10Next();return;}
 const box=e10Frame(cfg.name,cfg.cue);box.classList.add('p10',cfg.theme);
 const core=el('div','p10core');core.append(el('b','',cfg.rule));box.append(core);const credit=el('a','p10credits','Sound credits');credit.href='PHONICS-AUDIO.md';credit.target='_blank';credit.rel='noopener';box.append(credit);const status=el('p','p10status',cfg.story);status.setAttribute('role','status');
 if(st.phase===0){
  const models=el('div','p10models');cfg.models.forEach(([word,group],i)=>{
   const card=el('div','p10model'+(st.heard.includes(i)?' charged':''));
   const sound=e10Button('',()=>{status.textContent='Listen…';e10Sound(group,word,()=>{if(!box.isConnected)return;if(!st.heard.includes(i))st.heard.push(i);e10Save();e10Intro();},msg=>{if(box.isConnected)status.textContent=msg;});},'p10modelSound');sound.append(e10Highlight(word,group),el('small','','◖ Sound'));
   const wordOnly=e10Button('◖ Word',()=>e10Voice(word,()=>{if(!box.isConnected)return;if(!st.heard.includes(i))st.heard.push(i);e10Save();e10Intro();},msg=>status.textContent=msg),'p10small');
   card.append(sound,wordOnly);models.append(card);
  });box.append(models,status);
  const next=e10Button('Connect ▸',()=>{st.phase=1;e10Save();e10Intro();});next.disabled=st.heard.length<cfg.models.length;box.append(next);
 }else{
  const guided=st.practice<2,example=guided?cfg.models[st.practice]:[cfg.tryWord,cfg.tryGroup];
  box.append(el('div','p10instruction',guided?'Follow the lit connection.':'Your turn: choose the sound team.'));
  const word=el('div','p10target');word.append(guided?e10Highlight(example[0],example[1]):el('span','',example[0]));box.append(word,e10Button('◖ Hear word',()=>e10Voice(example[0],()=>{},m=>status.textContent=m),'e10icon'));
  const row=el('div','p10groupButtons');shuffle(cfg.groups).forEach(group=>{const b=e10Button(group==='air'?'th · airy':group==='buzz'?'th · buzzy':group,()=>{
   if(group!==example[1]){status.textContent='Try the other connection. No penalty.';sfx('tick');return;}
   sfx('good');st.practice++;if(st.practice>=3)st.finished=true;e10Save();e10Intro();
  },'p10group'+(guided&&group===example[1]?' guide':''));row.append(b);});box.append(row,status);
 }
}
/* Actual story sentences plus clearly framed transfer/practice sentences. */
const E10_SENTENCES=[
 [
  {s:'His long black coat sweeps the floor.',gap:'coat',no:['cot','cut'],word:'coat'},
  {s:'He speaks in a low and cold voice.',gap:'low',no:['loud','slow'],word:'low'},
  {s:'The smoke blows out of the giant gate.',gap:'blows',no:['grows','flows'],word:'blows'},
  {s:'Finn must show a clear view of home.',gap:'home',no:['hope','hose'],word:'home'},
  {s:'The metal vines glow beside the door.',gap:'glow',no:['grow','glue'],word:'glow'},
  {s:'Vex stands beside Finn in his long black coat.',gap:'long black coat',no:['long black cot','long blue coat'],word:'coat'},
  {s:'The boat floats slowly beside the old stone wall.',gap:'boat floats',no:['bat floats','boat falls'],word:'boat',transfer:true},
  {s:'The lonely robot goes home through the smoke.',gap:'goes home',no:['goes hot','goes back'],word:'home',transfer:true}
 ],
 [
  {s:'The thick cables run from the wall to the machine.',gap:'thick cables',no:['thin cables','thick tables'],word:'thick'},
  {s:'They hold her tight beside the metal gate.',gap:'They',no:['Then','There'],word:'they'},
  {s:'The older Finn tells them not to think of home.',gap:'think',no:['sink','thank'],word:'think'},
  {s:'Every guard turns to look at the man in the cage.',gap:'the man in the cage',no:['the man by the cage','the man in the cave'],word:'the'},
  {s:'Vex wants every world and not just one.',gap:'every world',no:['every word','only one world'],word:'world'},
  {s:'The older Finn holds the bars with both hands.',gap:'both hands',no:['both bands','two hands'],word:'both'},
  {s:'Those three robots think they can get through.',gap:'Those three robots',no:['Those free robots','These three robots'],word:'through',transfer:true},
  {s:'Their mother puts three things beside the door.',gap:'three things',no:['free things','three rings'],word:'their',transfer:true}
 ],
 [
  {s:'Two guards hold Nara tightly by the arms.',gap:'arms',no:['ants','ears'],word:'arms'},
  {s:'The older Finn pulls a green chip from his scarf.',gap:'scarf',no:['scar','shelf'],word:'scarf'},
  {s:'He grabs the glowing bars with both hands.',gap:'bars',no:['bags','bears'],word:'bars'},
  {s:'The metal vines start to hum behind Finn.',gap:'start',no:['stare','stop'],word:'start'},
  {s:'Mom is in the kitchen and Toby is asleep on the rug.',gap:'asleep on the rug',no:['asleep on the bed','awake on the rug'],word:'asleep'},
  {s:'A big book about dinosaurs lies open on his bed.',gap:'dinosaurs',no:['dinner','danger'],word:'dinosaurs'},
  {s:'The warm sparks dance in the dark garden.',gap:'dark garden',no:['dark corner','damp garden'],word:'garden',transfer:true},
  {s:'The farmer parks his cart beside the barn.',gap:'parks his cart',no:['packs his cart','parks his car'],word:'cart',transfer:true}
 ],
 [
  {s:'Kip holds the little bug beside the shining bars.',gap:'shining bars',no:['shining cars','shiny bags'],word:'shining'},
  {s:'The tiny green chip clicks into the bug’s back.',gap:'chip',no:['ship','shop'],word:'chip'},
  {s:'The red lines on the ships turn green.',gap:'ships',no:['chips','sheep'],word:'ships'},
  {s:'The older Finn shouted so the guards would look at him.',gap:'shouted',no:['started','showed'],word:'shouted'},
  {s:'Toby chews on a loose wire behind the pipes.',gap:'chews',no:['chooses','shows'],word:'chews'},
  {s:'The machine shines as the little bug flies away.',gap:'machine shines',no:['machine chimes','machine shakes'],word:'machine'},
  {s:'The children share a chair beside the ship.',gap:'share a chair',no:['share a pair','shake a chair'],word:'chair',transfer:true},
  {s:'She checks the shiny chip before the journey.',gap:'shiny chip',no:['shiny ship','tiny chip'],word:'chip',transfer:true}
 ]
];
// Alternate complete sentence banks. The selected bank belongs to the saved run,
// rather than the page load, so refresh never rerolls an unfinished question.
const E10_SENTENCES_B=[
 [
  {
   "s": "Vex’s coat trails across the cold stone floor.",
   "gap": "coat",
   "no": [
    "goat",
    "boat"
   ],
   "word": "coat"
  },
  {
   "s": "Finn hears Vex speak slowly in a low voice.",
   "gap": "low voice",
   "no": [
    "loud voice",
    "low noise"
   ],
   "word": "low"
  },
  {
   "s": "Smoke rises while the metal vines begin to glow.",
   "gap": "Smoke",
   "no": [
    "Smock",
    "Snake"
   ],
   "word": "smoke"
  },
  {
   "s": "The boy must show the machine a view of home.",
   "gap": "show",
   "no": [
    "slow",
    "snow"
   ],
   "word": "show"
  },
  {
   "s": "Golden light begins to glow around the metal gate.",
   "gap": "glow",
   "no": [
    "flow",
    "blow"
   ],
   "word": "glow"
  },
  {
   "s": "Vex tells Finn to show him the way home.",
   "gap": "home",
   "no": [
    "dome",
    "foam"
   ],
   "word": "home"
  },
  {
   "s": "A yellow boat floats near the snowy coast.",
   "gap": "snowy coast",
   "no": [
    "snowy coat",
    "snowy post"
   ],
   "word": "coast",
   "transfer": true
  },
  {
   "s": "The robot closes the window before going home.",
   "gap": "closes",
   "no": [
    "chooses",
    "loses"
   ],
   "word": "closes",
   "transfer": true
  }
 ],
 [
  {
   "s": "Three thick cables stretch from the wall to the gate.",
   "gap": "Three",
   "no": [
    "Free",
    "These"
   ],
   "word": "three"
  },
  {
   "s": "They hold Nara tight while Vex orders Finn forward.",
   "gap": "They",
   "no": [
    "The",
    "Though"
   ],
   "word": "they"
  },
  {
   "s": "The older Finn warns them not to think about home.",
   "gap": "think",
   "no": [
    "thin",
    "thing"
   ],
   "word": "think"
  },
  {
   "s": "The guards keep their hands tightly around Nara’s arms.",
   "gap": "their hands",
   "no": [
    "their bands",
    "three hands"
   ],
   "word": "their"
  },
  {
   "s": "Both of the guards turn when the older Finn shouts.",
   "gap": "Both",
   "no": [
    "Boat",
    "Bows"
   ],
   "word": "both"
  },
  {
   "s": "The light shines through the spaces between the bars.",
   "gap": "through",
   "no": [
    "true",
    "three"
   ],
   "word": "through"
  },
  {
   "s": "Their brother carries three feathers through the garden.",
   "gap": "three feathers",
   "no": [
    "free feathers",
    "three leathers"
   ],
   "word": "feathers",
   "transfer": true
  },
  {
   "s": "Those thirsty children thank their mother for the water.",
   "gap": "thank",
   "no": [
    "tank",
    "think"
   ],
   "word": "thank",
   "transfer": true
  }
 ],
 [
  {
   "s": "Nara tries to pull her arms away from the guards.",
   "gap": "arms",
   "no": [
    "arts",
    "arm"
   ],
   "word": "arms"
  },
  {
   "s": "The older Finn presses his hands against the bars.",
   "gap": "bars",
   "no": [
    "barns",
    "stars"
   ],
   "word": "bars"
  },
  {
   "s": "A little green chip is hidden inside his scarf.",
   "gap": "scarf",
   "no": [
    "scars",
    "scarves"
   ],
   "word": "scarf"
  },
  {
   "s": "The golden bubbles start to float out of Finn’s head.",
   "gap": "start",
   "no": [
    "smart",
    "stark"
   ],
   "word": "start"
  },
  {
   "s": "The gate starts humming as Finn pictures his home.",
   "gap": "starts",
   "no": [
    "stares",
    "stops"
   ],
   "word": "starts"
  },
  {
   "s": "Finn cannot stop the memories as the golden bubbles escape.",
   "gap": "memories",
   "no": [
    "melodies",
    "mysteries"
   ],
   "word": "memories"
  },
  {
   "s": "A bright star shines above the farmer’s dark barn.",
   "gap": "star",
   "no": [
    "scar",
    "start"
   ],
   "word": "star",
   "transfer": true
  },
  {
   "s": "The artist starts a picture of a large garden.",
   "gap": "artist",
   "no": [
    "actress",
    "oldest"
   ],
   "word": "artist",
   "transfer": true
  }
 ],
 [
  {
   "s": "The green chip makes the metal bug’s eyes flash.",
   "gap": "chip",
   "no": [
    "chin",
    "chop"
   ],
   "word": "chip"
  },
  {
   "s": "The little bug shoots through a narrow crack in the window.",
   "gap": "shoots",
   "no": [
    "chews",
    "shouts"
   ],
   "word": "shoots"
  },
  {
   "s": "Finn hears the older man shout across the room.",
   "gap": "shout",
   "no": [
    "shoot",
    "show"
   ],
   "word": "shout"
  },
  {
   "s": "Green light is shining across Nara’s armor.",
   "gap": "shining",
   "no": [
    "signing",
    "shaking"
   ],
   "word": "shining"
  },
  {
   "s": "The city ships shine green after the bug leaves.",
   "gap": "ships",
   "no": [
    "shops",
    "shapes"
   ],
   "word": "ships"
  },
  {
   "s": "Kip carries the bug past Vex and the glowing machine.",
   "gap": "machine",
   "no": [
    "magician",
    "machinery"
   ],
   "word": "machine"
  },
  {
   "s": "The cheerful children search for a shiny shell.",
   "gap": "shiny shell",
   "no": [
    "tiny shell",
    "shiny bell"
   ],
   "word": "shell",
   "transfer": true
  },
  {
   "s": "She checks a fresh peach beside the kitchen chair.",
   "gap": "fresh peach",
   "no": [
    "fresh beach",
    "fresh piece"
   ],
   "word": "peach",
   "transfer": true
  }
 ]
];
const E10_SENTENCE_SETS=[E10_SENTENCES,E10_SENTENCES_B];
function e10EnsurePhonicsSet(){const E=e10State();if(E.phonicsSet!==0&&E.phonicsSet!==1){E.phonicsSet=0;e10Save();}return E.phonicsSet;}
function e10SentenceShape(item,format=item.format){
 const words=item.s.replace(/[.!?]$/,'').split(' '),gap=item.gap.split(' ');
 const norm=w=>w.toLowerCase().replace(/[.,!?]/g,'');
 const start=words.findIndex((_,i)=>gap.every((w,j)=>norm(words[i+j]||'')===norm(w)));
 const chunks=[];for(let k=0;k<words.length;k+=3)chunks.push(words.slice(k,k+3).join(' '));
 const wordExtras=[],phraseExtras=[];
 for(const alternative of item.no){
  const other=alternative.split(' ');if(other.length!==gap.length||start<0)continue;
  const edits=[];gap.forEach((w,i)=>{if(norm(w)!==norm(other[i]))edits.push(i);});
  if(!edits.length||edits.length>2)continue;
  for(const offset of edits){const replacement=other[offset];if(!words.some(w=>norm(w)===norm(replacement))&&!wordExtras.includes(replacement))wordExtras.push(replacement);}
  // Change only the one or two misread words inside an otherwise identical phrase.
  const changed=new Set(edits.map(i=>Math.floor((start+i)/3)));
  for(const group of changed){const phrase=words.slice(group*3,group*3+3);for(const offset of edits){const at=start+offset-group*3;if(at>=0&&at<phrase.length)phrase[at]=other[offset];}
   const text=phrase.join(' ');if(!chunks.includes(text)&&!phraseExtras.includes(text))phraseExtras.push(text);}
 }
 item.parts=format==='soundBuild'?chunks:words;
 item.extras=(format==='soundBuild'?phraseExtras:wordExtras).slice(0,2);
 item.bankVersion=2;return item;
}
function e10SentenceItems(ch,mode,final=false){
 const tagged=(p,items)=>items.map(x=>({...x,pattern:p}));
 const setId=e10EnsurePhonicsSet(),bank=E10_SENTENCE_SETS[setId];
 const E=e10State(),used=new Set(Object.entries(E.tasks).filter(([id])=>id.startsWith('phon.'+ch+'.')).flatMap(([,t])=>t.queue.map(x=>x.s)));
 const pick=(items,n)=>shuffle(items).sort((a,b)=>Number(used.has(a.s))-Number(used.has(b.s))||Number(E.words[b.word]?.last===false)-Number(E.words[a.word]?.last===false)).slice(0,n);
 let chosen=[];
 if(final){const all=bank.flatMap((xs,p)=>tagged(p,xs));for(let p=0;p<4;p++)chosen.push(...pick(all.filter(x=>x.pattern===p),1));chosen.push(...pick(all.filter(x=>!chosen.some(c=>c.s===x.s)),1));}
 else{
  const core=tagged(ch,bank[ch].filter(x=>!x.transfer));chosen=pick(core,3);
  chosen.push(...pick(tagged(ch,bank[ch].filter(x=>x.transfer)),1));
  chosen.push(...pick(ch?tagged(ch-1,bank[ch-1]):core.filter(x=>!chosen.some(c=>c.s===x.s)),1));
 }
 return chosen.map((x,i)=>e10SentenceShape({...x,setId,format:mode==='mixed'?['gap','sound','build','soundBuild'][i%4]:mode}));
}
function e10UpgradeSentenceOptions(task,item){
 e10SentenceShape(item);
 if(task.options&&task.optionBankVersion!==2){
  const needed=item.parts.slice(),keep=task.options.filter(o=>{const at=needed.indexOf(o.text);if(at<0)return false;needed.splice(at,1);return true;});
  // Preserve accepted/selected genuine words and their identities on an old save.
  const good=new Set(keep.map(o=>o.id));task.selection=task.selection.filter(id=>good.has(id));
  let id=Math.max(-1,...task.options.map(o=>o.id))+1;
  task.options=shuffle([...keep,...item.extras.map(text=>({text,id:id++}))]);task.optionBankVersion=2;e10Save();
 }
}
function e10ListeningControl(box,text,onHeard){
 const status=el('p','p10status','');status.setAttribute('role','status');const b=e10Button('◖ Listen',()=>{
  status.textContent='Listening…';b.disabled=true;
  e10Voice(text,()=>{if(!box.isConnected)return;b.disabled=false;status.textContent='';onHeard?.();},msg=>{if(box.isConnected){b.disabled=false;status.textContent=msg;}});
 },'p10listen');box.append(b,status);return b;
}
function e10Decoding(mode='mixed',final=false){
 const ch=Math.min(e10State().ch,3),id=final?'phon.final':`phon.${ch}.${mode}`;
 const titles={gap:'COMPLETE THE TRANSMISSION',sound:'FIND ITS VOICE',build:'REBUILD THE MEMORY',soundBuild:'SEQUENCE THE SIGNAL',mixed:'SIGNAL CHALLENGE'};
 const m=e10Mission(id,titles[mode],null,e10SentenceItems(ch,mode,final),'decoding');if(!m)return;
 const {task,item,box}=m;box.classList.add('p10',E10_PHONICS[ch].theme);
 box.append(el('div','p10pattern',item.transfer?'New signal · '+E10_PHONICS[item.pattern??ch].rule:E10_PHONICS[item.pattern??ch].rule));
 // Stable shuffled identities survive every listen, edit and refresh.
 if(item.format==='build'||item.format==='soundBuild')e10UpgradeSentenceOptions(task,item);
 if(!task.options){task.options=shuffle((item.format==='gap'||item.format==='sound'?[item.gap,...item.no]:[...item.parts,...item.extras]).map((text,id)=>({text,id})));task.optionBankVersion=2;e10Save();}
 task.heard ||= [];const message=el('div','p10message');
 if(item.format==='gap')message.textContent=item.s.replace(item.gap,'_____');
 else if(item.format==='sound'){const pos=item.s.indexOf(item.gap);message.append(item.s.slice(0,pos),el('u','',item.gap),item.s.slice(pos+item.gap.length));}
 else if(item.format==='soundBuild')message.textContent=item.s;
 else message.textContent='◖ Rebuild the message you hear.';
 box.append(message);
 const isAssembly=item.format==='build'||item.format==='soundBuild',isAudio=item.format==='sound'||item.format==='soundBuild';
 if(!isAudio)e10ListeningControl(box,item.s,()=>{task.promptHeard=true;e10Save();e10Decoding(mode,final);});
 let selected=task.selection.map(id=>task.options.find(o=>o.id===id));
 if(isAssembly){const tray=el('div','p10assembly');selected.forEach((o,i)=>tray.append(e10Button(isAudio?'◖ '+(i+1):o.text,()=>{
   if(isAudio)e10Voice(o.text);else{task.selection.splice(i,1);e10Save();e10Decoding(mode,final);}
  },'p10placed')));if(!selected.length)tray.append(el('span','','···'));box.append(tray);}
 const options=el('div',isAudio?'p10audioGrid':'p10tiles');
 task.options.forEach((o,i)=>{
  if(isAudio){const tile=el('div','p10audioTile'+(task.heard.includes(o.id)?' heard':'')+(task.selection.includes(o.id)?' chosen':''));
   const listen=e10Button('◖ '+(i+1),()=>{e10Voice(o.text,()=>{if(!box.isConnected)return;if(!task.heard.includes(o.id))task.heard.push(o.id);e10Save();e10Decoding(mode,final);},msg=>{const note=el('p','p10status',msg);box.append(note);});},'p10audioListen');listen.setAttribute('aria-label','Listen to sound box '+(i+1));
   const choose=e10Button(isAssembly?'＋':'Choose',()=>{if(isAssembly)task.selection.push(o.id);else task.selection=[o.id];e10Save();e10Decoding(mode,final);},'p10choose');choose.disabled=!task.heard.includes(o.id)||(isAssembly&&task.selection.includes(o.id));
   tile.append(listen,choose);options.append(tile);
  }else{const b=e10Button(o.text,()=>{if(isAssembly)task.selection.push(o.id);else task.selection=[o.id];e10Save();e10Decoding(mode,final);},'p10tile'+(task.selection.includes(o.id)?' chosen':''));b.disabled=(isAssembly&&task.selection.includes(o.id))||!task.promptHeard;options.append(b);}
 });box.append(options);
 const row=el('div','e10nav');row.append(e10Button('↶',()=>{task.selection.pop();e10Save();e10Decoding(mode,final);},'e10icon'));
 const count=isAssembly?item.parts.length:1;
 const check=e10Button('Connect ▸',()=>{
  const parts=task.selection.map(id=>task.options.find(o=>o.id===id).text),answer=isAssembly?item.parts:[item.gap];
  const ok=parts.length===answer.length&&parts.every((x,i)=>x===answer[i]);
  e10Respond(task,item,ok,'phonics-'+item.format,item.word);
  if(!ok){task.selection=[];e10Save();}
  e10Feedback(box,ok,ok?'Signal connected.':isAssembly?'Listen again. Check each part of the message.':'Listen again. Look closely at the sound team.',()=>ok?e10PhonAdvance(task,item,mode,final):e10Decoding(mode,final));
 });check.disabled=task.selection.length!==count;row.append(check);box.append(row);
}
function e10PhonAdvance(task,item,mode,final){
 // One delayed review slot; the round can never grow beyond six questions.
 if(task.dirty&&(task.reviewCount||0)<1&&task.queue.length<(task.shortLimit||6)){
  const next=e10SentenceShape({...item,format:{gap:'sound',sound:'build',build:'soundBuild',soundBuild:'gap'}[item.format]});
  task.retry[item.id]=(task.retry[item.id]||0)+1;task.reviewCount=(task.reviewCount||0)+1;task.queue.splice(Math.min(task.queue.length,task.index+3),0,next);
 }
 task.dirty=false;delete task.options;delete task.heard;delete task.promptHeard;e10AdvanceTask(task,item);
}
