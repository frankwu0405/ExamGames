/* Episode 8: keep the investigation, replace recognition with decoding and evidence. */
var E8ON=false;
const E8=(()=>{
 let voice=0;
 const active=()=>E8ON&&!E9ON&&!E10ON&&!E11ON;
 const state=()=>S.e8Touch||(S.e8Touch={version:1,next:0,pending:null,results:{}});
 const cleanWord=w=>w.toLowerCase().replace(/[^a-z]/g,'');
 const contrasts={us:['him','them'],hand:['head','hat'],dot:['dog','spot'],lost:['little','old'],stirs:['starts','stops'],helped:['called','watched'],has:['had','sees'],dirty:['dry','third'],shed:['ship','shop'],scrap:['strap','scrub'],turn:['burn','curl'],turns:['burns','curls'],first:['third','last'],hurry:['hungry','happy'],hurries:['hides','hurts'],hurt:['hunt','hide'],hurts:['hunts','hides'],burn:['born','turn'],bright:['dim','white'],light:['night','fight'],lights:['nights','fights'],shines:['shakes','shuts'],circle:['cycle','circuit'],swirl:['swim','swell'],swirls:['swims','swells'],whirls:['whistles','whips'],round:['ground','sound'],around:['above','along'],out:['up','off'],loud:['low','long'],burst:['burn','buzz'],high:['wide','hard'],wings:['wires','rings'],wire:['fire','tire'],wires:['fires','tires'],shirt:['short','skirt'],girl:['grill','bird'],bird:['third','board'],third:['first','thin'],purple:['people','puddle'],curly:['early','curvy'],dirt:['dart','dirty'],workshop:['workbook','worktop'],roof:['room','root'],floor:['door','flower'],drawing:['driving','draining'],tower:['towel','town'],turning:['burning','curling'],firm:['form','farm'],tight:['light','right'],right:['night','light'],night:['right','light'],found:['sound','round'],ground:['round','crown'],house:['horse','mouse'],tools:['toys','towels'],smashed:['fixed','cleaned'],empty:['full','small'],machine:['message','map'],close:['closed','clear'],eyes:['ears','arms'],hello:['help','hurry'],again:['alone','away'],bug:['bag','big'],Finn:['Kip','Nara']};
 const captions={dirty:['Finn hides','in a dirty shed.','in a bright tower.'],circle:['Kip fixes the bug,','and it flies','in a circle.','in a straight line.'],purple:['Kip opens','the purple door','to the workshop.','to the tower.'],curly:['Curly wires hang','above the empty space.','below the crowded shelf.']};
 function stopAudio(){voice++;window.speechSynthesis?.cancel();}
 function button(text,fn,cls='e8tile'){const b=el('button',cls,text);b.type='button';const run=RUN;b.onclick=()=>{if(run===RUN&&active()&&b.isConnected)fn(b);};return b;}
 function audio(root,text,done=()=>{}){
  stopAudio();const token=voice,run=RUN;Snd.music(false);
  if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined'){notice(root,'Sound is unavailable. Use “Show message” to continue.');return;}
  const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.85;
  u.onend=()=>{if(token===voice&&run===RUN&&root.isConnected&&active())done();};
  u.onerror=()=>{if(token===voice&&root.isConnected)notice(root,'Sound did not finish. Try again or show the message.');};
  try{window.speechSynthesis.speak(u);}catch{notice(root,'Sound is unavailable. Show the message to continue.');}
 }
 function notice(root,text){let m=root.querySelector('.e8notice');if(!m){m=el('p','e8notice');m.setAttribute('role','status');root.append(m);}m.textContent=text;}
 function frame(title,cue){Mic.off();stopAudio();T.force=null;T.picks=null;play.replaceChildren();const r=el('section','e8touch');r.append(el('div','sm',title),el('p','e8cue',cue));play.append(r);return r;}
 function focusWord(text){const words=text.split(/\s+/).map(cleanWord);return words.find(w=>/(ir|ur|igh|ou)/.test(w)&&contrasts[w])||words.find(w=>contrasts[w])||'bug';}
 function chunks(text){
  const words=text.split(/\s+/),plain=words.map(cleanWord),out=[];
  const links=new Set(['in','into','on','out','of','across','from','over','under','near','above','behind','with','through','around','for','to','because','and','as','then','but']);
  const determiners=new Set(['a','an','the','his','her','their','its','our','your','my']);let start=0;
  for(let i=1;i<words.length;i++){
   if(out.length<3&&i-start>=2&&(links.has(plain[i])||determiners.has(plain[i]))&&!links.has(plain[i-1])){out.push(words.slice(start,i).join(' '));start=i;}
  }
  out.push(words.slice(start).join(' '));
  if(out.length===1&&words.length>2){const verbs=new Set(['is','are','was','were','has','have','says','said','knew','helped','keeps','shines','shakes','turns']);let split=plain.findIndex((word,i)=>i>0&&verbs.has(word));if(split<1)split=plain[0]==='the'||plain[0]==='a'?2:1;return [words.slice(0,split).join(' '),words.slice(split).join(' ')];}
  return out;
 }
 function alternatives(text,word){const choices=word==='bright'&&/bright blue/i.test(text)?['dark','light']:word==='bright'&&/bright and red/i.test(text)?['dark','dull']:(contrasts[word]||['map','light']);return choices.map(w=>text.replace(new RegExp('\\b'+word+'\\b','i'),m=>/^[A-Z]/.test(m)?w[0].toUpperCase()+w.slice(1):w));}
 function task(key,text,mode,card){const st=state(),id=S.ch+':'+checkpointCursor+':'+key;
  if(st.pending?.id===id)return st.pending;
  const word=focusWord(text),pair=contrasts[word]||['map','light'];mode ||= ['gap','decode','build','spell'][st.next%4];
  const team=word.match(/igh|ir|ur|ou/)?.[0];if(mode==='spell'&&!team)mode='gap';
  const parts=card?captions[card].slice(0,-1):chunks(text);
  const changed=alternatives(text,word)[0],at=parts.findIndex(p=>new RegExp('\\b'+word+'\\b','i').test(p));
  const decoy=card?captions[card].at(-1):(at>=0?alternatives(parts[at],word)[0]:changed);
  const t={id,key,text,word,mode,team,parts,pool:shuffle([...parts,decoy].map((text,id)=>({text,id}))),options:shuffle(mode==='decode'?[text,...alternatives(text,word)]:mode==='spell'?[team,...['ir','ur','igh','ou'].filter(x=>x!==team)]:[word,...pair]),selected:[],errors:0,heard:false,assisted:false,solved:false,card};
  st.next++;st.pending=t;save();return t;
 }
 function record(t,clean){const st=state(),r=st.results[t.word]||(st.results[t.word]={attempts:0,independent:0,assisted:0,misses:0,modes:[]});r.attempts++;if(clean)r.independent++;if(t.assisted)r.assisted++;r.misses+=t.errors;if(!r.modes.includes(t.mode))r.modes.push(t.mode);
  if(/ir|ur|igh|ou/.test(t.word)){const s=S.stats[t.word]||(S.stats[t.word]={h:0,m:0});if(clean)s.h++;else s.m++;}
 }
 function trial(text,key,left,card=null){
  const previous=takeStep(key);if(previous)return Promise.resolve(previous.value);
  const t=task(key,text,card?'build':null,card),run=RUN;
  return new Promise(resolve=>{
   let ended=false;
   function render(){
    const r=frame(card?'STORY CAPTION':(left>0?left+' signals after this':'LAST SIGNAL'),card?'Rebuild what happened in this card.':({gap:'Repair the missing word.',decode:'Which message came through?',build:'Rebuild the message.',spell:'Repair the spelling.'}[t.mode]));r.dataset.mode=t.mode;
    if(card){const image=cardEl(card,{idle:true,tilt:false});image.classList.add('e8captionCard');r.append(image);}
    const controls=el('div','e8controls');controls.append(button('◖ Hear message',()=>audio(r,text,()=>{t.heard=true;save();render();}),'hear'),button('Show message',()=>{t.assisted=true;save();render();},'hear'));r.append(controls);
    if(t.assisted)r.append(el('p','e8model',text));
    function solved(){if(t.solved)return;t.solved=true;save();sfx('good');render();}
    function wrong(message){t.errors++;t.feedback=message;save();sfx('bad');notice(r,message);}
    if(t.solved){r.append(el('p','e8answer',text));r.append(button(card?'Keep caption ▸':'Continue ▸',()=>{
      if(ended||run!==RUN)return;ended=true;stopAudio();const clean=!t.errors&&!t.assisted;record(t,clean);state().pending=null;
      const reward=card?0:(/ir|ur/.test(t.word)?2:1);S.parts=(S.parts||0)+reward;
      const result={clean,method:'touch',mode:t.mode,assisted:t.assisted};saveStep(key,result);partsEl.lastChild.textContent=S.parts;
      if(reward){sfx('coin');pop('+'+reward+' part'+(reward===1?'':'s'),'#b2ff8a');}else{sfx('card');burst(10);}
      resolve(result);
     },'go'));return;}
    if(t.mode==='build'){
     r.append(el('p','e8small',card?'Who → what happened → where / result':'Listen, then put the phrases in order.'));
     const track=el('div','e8track');for(let i=0;i<t.parts.length;i++){const index=t.selected[i],part=t.pool.find(p=>p.id===index);track.append(el('span',part?'filled':'',part?part.text:String(i+1)));}r.append(track);
     const pool=el('div','e8pool');t.pool.forEach(p=>{const b=button(p.text,()=>{if(t.selected.includes(p.id))return;if(p.id===t.selected.length){t.selected.push(p.id);save();if(t.selected.length===t.parts.length)solved();else render();}else wrong(p.id===t.parts.length?'That phrase changes the message. Compare it with what you heard.':'Which phrase comes next? Start with who or what the sentence is about.');});b.disabled=t.selected.includes(p.id);pool.append(b);});r.append(pool);
    }else{
     if(t.mode==='gap')r.append(el('p','e8sentence',text.replace(new RegExp('\\b'+t.word+'\\b','i'),'_____')));
     if(t.mode==='spell'){
      r.append(el('p','e8sentence',text.replace(new RegExp('\\b'+t.word+'\\b','i'),'['+t.word.replace(t.team,'___')+']')));
      r.append(el('p','e8small',t.team==='ir'||t.team==='ur'?'ir and ur can sound alike. Which spelling makes this word?':'Choose the spelling team for this word.'));
     }
     const pool=el('div','e8pool');t.options.forEach(option=>{const b=button(option,()=>{
      const answer=t.mode==='decode'?text:t.mode==='spell'?t.team:t.word;
      if(option===answer)solved();else wrong(t.mode==='spell'?'This word uses '+t.team+': '+t.word+'. Keep that spelling together.':'Look closely: the message says “'+t.word+'”. '+(t.mode==='decode'?'Compare every word in the sentence.':'Choose its spelling.'));
     });b.disabled=t.mode==='decode'&&!t.heard&&!t.assisted;pool.append(b);});r.append(pool);
     if(t.mode==='decode'&&!t.heard&&!t.assisted)notice(r,'Hear the message first, or show it for a hint.');
    }
    if(t.feedback)notice(r,t.feedback);
    if(t.errors)r.append(el('p','e8small','Keep looking. You can hear the message again.'));
   }
   render();
  });
 }
 function readOne(it,left){return trial(it.t,'line:'+it.t,left);}
 function retell(card){const text=captions[card].slice(0,-1).join(' ');return trial(text,'retell:'+card,0,card);}
 function choose(cfg){
  const run=RUN;Mic.off();stopAudio();T.force=null;T.picks=null;
  return new Promise(resolve=>{
   let got=0,wrong=0,locked=false,resolved=false,hinted=false,selected=null;
   const options=cfg.opts.map(o=>({...o,state:'live'})),need=cfg.need||1,key='choice:'+cfg.opts.map(o=>o.t).join('|');
   const root=frame('CASE EVIDENCE',cfg.ask||'Choose the clue.');if(cfg.head)root.prepend(cfg.head);
   const list=el('div','e8evidence');root.append(list);const message=el('p','e8notice');message.setAttribute('role','status');root.append(message);
   const use=button('Use this clue ▸',()=>{if(selected)commit(selected,'touch');},'go');use.disabled=true;root.append(use);
   function layout(){list.replaceChildren();options.filter(o=>o.state!=='done').forEach(o=>{
     const row=el('div','e8evidenceRow');const pick=button(o.t,()=>{if(locked||o.state!=='live')return;selected=o;use.disabled=false;layout();},'e8clue'+(selected===o?' selected':'')+(o.state==='dead'?' wrong':''));pick.setAttribute('aria-pressed',String(selected===o));pick.disabled=o.state==='dead';
     row.append(pick,button('◖',()=>audio(root,o.t),'e8hear'));row.lastChild.setAttribute('aria-label','Hear: '+o.t);list.append(row);
    });}
   async function commit(o,by){
    if(locked||resolved||run!==RUN||!root.isConnected||o.state!=='live')return;locked=true;stopAudio();use.disabled=true;selected=null;
    if(by!=='resume')saveStep(key,{text:o.t,review:false,method:'touch'});
    try{
     if(o.ok){got++;o.state='done';sfx('good');burst(8);message.textContent='Clue connected.';if(by!=='resume')earn(wrong===0?2:1);
      if(cfg.good)await cfg.good(o,got);if(run!==RUN)return;
      if(got>=need){resolved=true;resolve({wrong,assisted:hinted});return;}
     }else{wrong++;o.state='dead';sfx('bad');message.textContent=o.why||'Check the story.';if(cfg.bad)await cfg.bad(o,wrong);if(run!==RUN)return;if(wrong>=2&&!hinted&&cfg.hint){hinted=true;cam(cfg.hint);}}
    }catch(e){if(e!=='cancel')console.warn(e);return;}
    locked=false;layout();resume();
   }
   function resume(){const old=takeStep(key),text=typeof old?.value==='string'?old.value:old?.value?.text;const o=old&&options.find(o=>o.state==='live'&&o.t===text);if(o)commit(o,'resume');}
   layout();resume();
  });
 }
 return {active,readOne,choose,retell,stopAudio};
})();
