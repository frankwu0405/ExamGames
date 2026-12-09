/* Gate 11: model → contrast → transform → discriminate → sentence → transfer. */
function e11PracticeState(){
 const E=e11State(),key='phon:'+E.ch;
 if(E.tasks[key]&&!E.tasks[key].version)return E.tasks[key];
 return E.tasks[key]||(E.tasks[key]={version:3,queue:JSON.parse(JSON.stringify(E11_PRACTICE[E.bank][E.ch])),index:0,selected:[],mistakes:0,reviewAdded:false});
}
function e11Diff(from,to){
 const span=el('span');let a=0,b=0;while(a<from.length&&a<to.length&&from[a]===to[a])a++;
 while(b<from.length-a&&b<to.length-a&&from[from.length-1-b]===to[to.length-1-b])b++;
 span.append(document.createTextNode(to.slice(0,a)),el('mark','',to.slice(a,to.length-b)||'_'),document.createTextNode(b?to.slice(-b):''));return span;
}
function e11Intro(){
 const E=e11State(),lesson=E11_LESSONS[E.ch];let t=E.intros[E.ch];
 if(!t||t.version!==3){t=E.intros[E.ch]={version:3,pair:0,side:0,explored:[],guide:t?.guide>=2?2:0,practice:false};e11Save();}
 const root=e11Frame(lesson.title,t.practice?'Hear it. Read every sound.':'Change it. Hear what changes.');root.append(el('div','e11pattern',lesson.rule));
 if(!t.practice){
  const [from,to,pattern]=lesson.pairs[t.pair],word=t.side?to:from;
  const machine=el('div','e11morph machine'+E.ch);const display=el('div','e11morphWord');display.append(t.side?e11Diff(from,to):e11Mark(from,pattern));machine.append(display);
  machine.append(e11Button('◖ '+word,()=>e11Speak(word),'e11icon'));
  const toggle=e11Button(t.side?'↶ '+from:from+' → '+to,()=>{t.side=1-t.side;const tag=t.pair+':'+t.side;if(!t.explored.includes(tag))t.explored.push(tag);e11Save();e11Speak(t.side?to:from);e11Intro();},'e11lever');machine.append(toggle);root.append(machine);
  const switches=el('div','e11sides');lesson.pairs.forEach(([a,b],i)=>switches.append(e11Button(a+' / '+b,()=>{t.pair=i;t.side=0;e11Save();e11Intro();},'e11tab'+(t.pair===i?' chosen':''))));root.append(switches);
  const note=el('details','e11ruleNote');note.append(el('summary','','Sound clue'),el('p','e11cue',lesson.note));root.append(note);
  if([0,1].every(i=>t.explored.includes(i+':1'))||t.guide>=2)root.append(e11Button('Try it ▸',()=>{t.practice=true;e11Save();e11Intro();}));
  return;
 }
 if(t.guide>=2){root.append(el('p','e11cue','Now use it in the signal.'),e11Button('Use the signal ▸',e11Next));return;}
 const [target,...choices]=lesson.guide[t.guide];t.choices ||= shuffle(choices);e11Save();
 root.append(e11Button('◖ Hear word',()=>e11Speak(target),'e11listen'));const row=el('div','e11pool');
 t.choices.forEach(w=>row.append(e11Button(w,()=>{if(w===target){t.guide++;delete t.choices;e11Save();e11Intro();}else{const help=el('div','e11contrastHelp');help.append(e11Diff(w,target));e11Notice(root,'Listen for the changed sound.');root.append(help);e11Speak(w+'. '+target);}},'e11tile')));root.append(row);
}
function e11Skill(item,ok,t){
 const E=e11State();E.skills ||= {};const s=E.skills[item.rule]||(E.skills[item.rule]={attempts:0,correct:0,independent:0,transfer:0,words:{}});s.attempts++;if(ok)s.correct++;
 const w=s.words[item.word]||(s.words[item.word]={attempts:0,correct:0});w.attempts++;if(ok)w.correct++;
 e11Result(ok,item.word,item.mode);if(!ok){t.mistakes++;t.dirty=true;}
}
function e11PracticeHelp(root,t,item,selected){
 const correct=item.mode==='change'?item.word:item.mode==='sentence'?item.line:item.mode==='transfer'?item.chunks[t.selected.length]:item.word;
 const from=item.mode==='change'?item.left+selected+item.right:selected;
 t.feedback={from,to:correct};e11Save();e11ShowCorrection(root,t,item);
}
function e11ShowCorrection(root,t,item){
 root.querySelector('.e11contrastHelp')?.remove();const h=el('div','e11contrastHelp');
 const text=item.mode==='change'?'Keep the sound team. Check the changed part.':item.mode==='transfer'?'Listen for the next phrase.':item.mode==='sentence'?'Read the words that changed.':'Blend through the highlighted spelling.';
 h.append(el('p','e11cue',text));const pair=el('div','e11compare');const a=el('span');a.append(e11Diff(t.feedback.to,t.feedback.from));const b=el('span');b.append(e11Diff(t.feedback.from,t.feedback.to));pair.append(a,el('span','','→'),b);h.append(pair,e11Button('◖ Compare',()=>e11Speak(t.feedback.from+'. '+t.feedback.to),'e11icon'));root.append(h);
}
function e11ListenChoice(root,t,text,index,onReady){
 const signal=el('div','e11signal');const listen=e11Button('◖ '+(index+1),b=>e11Speak(text,()=>{t.listened ||= [];if(!t.listened.includes(index))t.listened.push(index);e11Save();b.classList.add('heard');use.disabled=false;},msg=>{
  e11Notice(root,msg);if(!signal.querySelector('.e11audioFallback'))signal.append(e11Button('Read instead',()=>{t.assisted=true;t.dirty=true;if(!t.fallbackCounted){t.mistakes++;t.fallbackCounted=true;}t.listened ||= [];if(!t.listened.includes(index))t.listened.push(index);e11Save();signal.append(el('p','e11cue',text));use.disabled=false;},'e11icon e11audioFallback'));
 }),'e11signalListen');
 const use=e11Button('Use ▸',onReady,'e11signalUse');use.disabled=!(t.listened||[]).includes(index);signal.append(listen,use);return signal;
}
function e11Round(){
 const E=e11State(),t=e11PracticeState();if(!t.version){e11RoundLegacy();return;}if(t.done){e11Next();return;}
 const item=t.queue[t.index];if(t.ready){e11PracticeAdvance(t,item);return;}
 const lesson=E11_LESSONS[E.ch];const labels={contrast:'Hear it. Read the whole word.',change:'Change one part. Keep the rest.',sentence:'Read it. Find the matching sound.',transfer:'New signal. Build what you hear.',spell:'Rebuild the word you missed.'};
 const root=e11Frame(lesson.title,labels[item.mode]);const meter=el('div','e11meter');t.queue.forEach((_,i)=>meter.append(el('i',i<t.index?'done':i===t.index?'now':'')));root.append(meter);
 const device=el('div','e11device device'+E.ch);for(let i=0;i<5;i++)device.append(el('i',i<Math.min(t.index,5)?'lit':''));root.append(device);
 root.append(el('div','e11learningStep',item.review?'↶ RETURN SIGNAL':['1 · HEAR THE DIFFERENCE','2 · CHANGE ONE PART','3 · READ EVERY SOUND','4 · READ THE MESSAGE','5 · TRY A NEW SIGNAL'][t.index]));
 if(item.mode==='change'){
  const transform=el('div','e11transform');transform.append(el('span','e11from',item.before),el('span','','→'),el('strong','',item.left+'▢'+item.right));root.append(transform);
 }else if(item.mode==='sentence')root.append(el('p','e11transmission',item.line));
 if(item.mode==='contrast'||item.mode==='change'||item.mode==='transfer'||item.mode==='spell'){
  const target=item.mode==='transfer'?item.line:item.word;
  root.append(e11Button(item.mode==='transfer'?'◖ Hear transmission':'◖ Hear target',b=>{b.textContent='◖ Playing…';e11Speak(target,()=>{t.heard=true;e11Save();e11Round();},msg=>{
   b.textContent='◖ Retry sound';e11Notice(root,msg);if(!root.querySelector('.e11audioFallback'))root.append(e11Button('Read instead',()=>{t.assisted=true;t.dirty=true;if(!t.fallbackCounted){t.mistakes++;t.fallbackCounted=true;}t.heard=true;e11Save();e11Round();},'e11icon e11audioFallback'));
  });},'e11listen'));
  if(t.assisted)root.append(el('p','e11transmission',target));
 }
 if(!t.options){t.options=shuffle(item.mode==='transfer'?[...item.chunks,item.extra]:item.mode==='spell'?[...item.units,item.extra]:item.options);e11Save();}
 const assembly=item.mode==='transfer'||item.mode==='spell';if(assembly){const built=el('div','e11assembly');t.selected.forEach(i=>built.append(e11Button(t.options[i],()=>e11Speak(t.options[i]),'e11placed')));root.append(built);}
 const pool=el('div','e11pool');t.options.forEach((text,idx)=>{
  if(assembly&&t.selected.includes(idx))return;
  const choose=()=>{
   if(item.mode!=='sentence'&&!t.heard)return;
   if(item.mode==='sentence'&&!(t.listened||[]).includes(idx))return;
   const answer=assembly?(item.mode==='spell'?item.units:item.chunks)[t.selected.length]:item.answer;
   const ok=text===answer;e11Skill(item,ok,t);
   if(!ok){e11PracticeHelp(root,t,item,text);const b=pool.querySelector(`[data-index="${idx}"]`);b?.classList.add('wrong');setTimeout(()=>b?.classList.remove('wrong'),300);return;}
   delete t.feedback;
   if(assembly){t.selected.push(idx);e11Save();if(t.selected.length<(item.mode==='spell'?item.units:item.chunks).length){e11Round();return;}}
   const skill=E.skills[item.rule];if(!t.dirty&&!t.assisted&&!item.review){skill.independent++;if(item.mode==='transfer')skill.transfer++;}
   t.ready=true;e11Save();const msg=el('div','e11wordPayoff');msg.append(item.mode==='change'?e11Diff(item.before,item.word):document.createTextNode(item.mode==='contrast'||item.mode==='spell'?item.word:'Signal connected.'));root.append(msg);e11Success(root,()=>e11PracticeAdvance(t,item));
  };
  if(item.mode==='sentence')pool.append(e11ListenChoice(root,t,text,idx,choose));
  else{const b=e11Button(text,choose,'e11tile');b.disabled=!t.heard;b.dataset.index=idx;pool.append(b);}
 });root.append(pool);if(t.feedback)e11ShowCorrection(root,t,item);
}
function e11ReviewItem(item){
 if(item.mode==='transfer')return {...item,mode:'sentence',answer:item.line,options:[item.line,item.line.replace(item.chunks[item.extraAt],item.extra)],review:true};
 // Different response direction: rebuild spelling rather than choose a complete word/sentence.
 const word=item.word;let units;
 const team=word.match(/igh|tch|ou|ow|ai|ch/);if(team){const i=team.index;units=[word.slice(0,i),team[0],word.slice(i+team[0].length)].filter(Boolean);}
 else units=word.length>3?[word.slice(0,1),word.slice(1,-1),word.slice(-1)]:word.split('');
 return {id:item.id,mode:'spell',word,rule:item.rule,units,extra:item.rule.includes('igh')?'i':item.rule.includes('a_e')?'a':item.rule.includes('ou')?'oa':'sh',review:true};
}
function e11PracticeAdvance(t,item){
 const E=e11State();e11Pay('phon:'+E.ch+':'+item.id,1);
 if(t.dirty&&!t.reviewAdded){t.reviewAdded=true;t.queue.push(e11ReviewItem(item));}
 t.index++;t.selected=[];for(const key of ['options','heard','listened','ready','dirty','assisted','feedback','fallbackCounted'])delete t[key];
 if(t.index>=t.queue.length){t.done=true;e11Save();if(t.mistakes===0)e11Pay('clean:'+E.ch,2);if(E.run)e11Pay('practice:phon:'+E.run+':'+E.ch,1);e11Next();}else{e11Save();e11Round();}
}
