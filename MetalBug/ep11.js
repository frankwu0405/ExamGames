/* The Gate 11: Vex Goes First — four touch-first incident reconstructions. */
var E11ON=false;
let e11PageStart=12,e11VoiceToken=0,e11VoiceTimer=null,e11Speaking=false;
function e11State(){return S.e11||(S.e11={ch:0,step:0,bank:0,run:0,earned:[],receipts:{},tasks:{},intros:{},words:{},correct:0,misses:0});}
function e11Save(){save();renderTray();}
function ep11Install(pages=false){
 CARDS11.forEach(w=>CARD[w]=`assets/ep11-${w}.webp`);
 if(pages&&!pgs.some(p=>p.dataset.ep11)){
  ep10Install(true);e11PageStart=pgs.length;
  for(let i=0;i<4;i++){const im=el('img','pg');im.dataset.ep11='yes';im.src=`assets/ep11-p${i+1}.webp`;im.alt='Gate 11, paragraph '+(i+1);world.append(im);pgs.push(im);}
 }else if(pages)e11PageStart=pgs.findIndex(p=>p.dataset.ep11);
}
function e11Shot(ch,beat){const r=E11_RECTS[ch][beat];const key='e11_'+ch+'_'+beat;SHOT[key]=[e11PageStart+ch,r[0]*IW,r[1]*IH,r[2]*IW,r[3]*IH];return key;}
function e11Stop(){E11ON=false;if(typeof E11FX!=='undefined')E11FX.clear();e11AudioStop();stage.classList.remove('e11active');delete stage.dataset.e11;}
function e11AudioStop(){e11Speaking=false;if(typeof E11FX!=='undefined')E11FX.silence();e11VoiceToken++;clearTimeout(e11VoiceTimer);window.speechSynthesis?.cancel();}
function e11Speak(text,done=()=>{},fail=()=>{}){
 e11AudioStop();const token=e11VoiceToken;Snd.music(false);
 if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined'){fail('Audio unavailable.');return;}
 e11Speaking=true;const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.87;
 const voices=window.speechSynthesis.getVoices();u.voice=voices.find(v=>v.lang==='en-US'&&/samantha|aria|jenny|google us/i.test(v.name))||voices.find(v=>v.lang==='en-US')||null;
 const current=()=>token===e11VoiceToken&&E11ON;
 u.onend=()=>{if(current()){clearTimeout(e11VoiceTimer);e11Speaking=false;done();}};
 u.onerror=()=>{if(current()){clearTimeout(e11VoiceTimer);e11Speaking=false;fail('Tap to retry sound.');}};
 e11VoiceTimer=setTimeout(()=>{if(current()){e11Speaking=false;fail('Tap to retry sound.');}},Math.max(12000,text.split(/\s+/).length*1100));
 try{window.speechSynthesis.speak(u);}catch{e11Speaking=false;fail('Tap to retry sound.');}
}
function e11Button(text,fn,cls='go'){const b=el('button',cls,text);b.type='button';b.onclick=()=>{if(E11ON){if(typeof E11FX!=='undefined')E11FX.unlock();fn(b);}};return b;}
function startEp11(){
 e10Stop();E9ON=false;E11ON=true;document.title='The Gate 11: Vex Goes First';ep11Install(true);e11State();trayEpisode=11;RUN++;Mic.off();Snd.theme(false);Snd.music(true);
 $('#title')?.remove();world.style.visibility='';bez.style.visibility='';stage.style.touchAction='';panelView=null;$('#ret').style.display='none';setStatic(0);$('#curtain').classList.add('up');
 document.querySelectorAll('.pin').forEach(p=>p.remove());micBtn.classList.add('hide');e11Render();
}
function e11Pay(key,amount){const E=e11State();if(E.receipts[key])return;E.receipts[key]=amount;S.parts=(S.parts||0)+amount;e11Save();partsEl.lastChild.textContent=S.parts;sfx('coin');pop('+'+amount+' parts','#b2ff8a');}
function e11Next(){e11AudioStop();e11State().step++;e11Save();e11Render();}
function gateReadingFrame(episode, part, label, cue, look){
 play.replaceChildren();
 const root=el('section','e11ui');root.dataset.part=part-1;
 const head=el('div','e11head');head.append(el('b','',episode+' / '+part),el('span','',label));
 if(look)head.append(look);
 root.append(head);
 if(cue)root.append(el('p','e11cue',cue));
 play.append(root);
 return root;
}
function gateReadingPassage(root,{text,index,total,button,speak,previous,next}){
 root.append(el('p','e11story',text));
 const nav=el('div','e11nav');
 if(index){
  const back=button('‹',previous,'e11icon');
  back.setAttribute('aria-label','Previous story pan');
  nav.append(back);
 }
 nav.append(button('◖ Listen',()=>speak(text),'e11icon'),el('span','',`${index+1} / ${total}`),button(index===total-1?'Explore ▸':'Next ▸',next));
 root.append(nav);
}
function e11Frame(label,cue){
 const E=e11State();
 const look=E.step>=4&&E.ch<4?e11Button('↶',e11Look,'e11icon'):null;
 return gateReadingFrame(11,Math.min(4,E.ch+1),label,cue,look);
}
function e11Look(){const E=e11State(),o=el('div','save-overlay'),d=el('section','save-dialog');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.append(el('h2','','The story'),el('p','e11story',E11_TEXT[E.ch].join(' ')));const b=e11Button('Back ▸',()=>{e11AudioStop();o.remove();});d.append(b);o.append(d);document.body.append(o);b.focus();}
function e11Scene(root,ch,beat,cls=''){
 const r=E11_RECTS[ch][beat],scene=el('div','e11scene '+cls);scene.style.aspectRatio=`${1360*r[2]}/${765*r[3]}`;
 scene.style.backgroundImage=`url(assets/ep11-p${ch+1}.webp)`;scene.style.backgroundSize=`${100/r[2]}% ${100/r[3]}%`;scene.style.backgroundPosition=`${r[0]/(1-r[2])*100}% ${r[1]/(1-r[3])*100}%`;root.append(scene);return scene;
}
function e11Read(){
 const E=e11State();
 stageH(43);cam(e11Shot(E.ch,E.step),{dur:1100});cap(E11_NAMES[E.ch]);
 const root=e11Frame('READ THE STORY');
 gateReadingPassage(root,{text:E11_TEXT[E.ch][E.step],index:E.step,total:4,button:e11Button,speak:e11Speak,
  previous:()=>{E.step--;e11Save();e11Render();},next:e11Next});
}
function e11Task(id,make){const E=e11State();return E.tasks[id]||(E.tasks[id]=make());}
function e11Result(ok,word,type){const E=e11State();if(ok)E.correct++;else E.misses++;const s=E.words[word]||(E.words[word]={a:0,c:0,t:[],last:false});s.a++;s.last=ok;if(ok){s.c++;if(!s.t.includes(type))s.t.push(type);}sfx(ok?'tick':'bad');e11Save();}
function e11Notice(root,text){let n=root.querySelector('.e11status');if(!n){n=el('p','e11status');n.setAttribute('role','status');root.append(n);}n.textContent=text;}
function e11Success(root,fn){root.querySelectorAll('button').forEach(b=>b.disabled=true);root.classList.add('success');burst(8,'#b1ff98');const run=e11State().run;setTimeout(()=>{if(E11ON&&root.isConnected&&e11State().run===run)fn();},850);}
function e11FinishMission(t,root){if(t.done)return;e11Result(true,CARDS11[e11State().ch],'reconstruct');t.done=true;e11Save();e11Success(root,()=>{e11Pay('mission:'+e11State().ch,4);if(e11State().run)e11Pay('practice:mission:'+e11State().run+':'+e11State().ch,1);e11Next();});}
function e11Sequence(root,t,ch,finish){
 const parts=E11_CHAINS[ch];t.order ||= [];t.pool ||= shuffle(parts.map((text,id)=>({text,id})));e11Save();
 const track=el('div','e11timeline');parts.forEach((text,i)=>{const slot=el('div','e11event'+(i<t.order.length?' linked':''));slot.append(el('b','',String(i+1)));if(i<t.order.length)slot.append(el('span','',text),e11Button('◖',()=>e11Speak(text),'e11icon'));else slot.append(el('span','','···'));track.append(slot);});root.append(track);
 if(t.order.length===parts.length){finish();return;}
 t.pool.filter(p=>!t.order.includes(p.id)).forEach(p=>{const row=el('div','e11optionrow');row.append(e11Button(p.text,()=>{const ok=p.id===t.order.length;e11Result(ok,CARDS11[ch],'sequence');if(ok){t.order.push(p.id);e11Save();e11Render();}else{t.mistakes=(t.mistakes||0)+1;e11Save();e11Notice(root,'Look for the cause. What happens next?');}},'e11tile'),e11Button('◖',()=>e11Speak(p.text),'e11icon'));root.append(row);});
}
function e11Mission(){
 const E=e11State(),ch=E.ch,t=e11Task('mission:'+ch,()=>({phase:0,order:[],found:[],mistakes:0}));
 if(t.done){e11Pay('mission:'+ch,4);if(E.run)e11Pay('practice:mission:'+E.run+':'+ch,1);e11Next();return;}
 const cues=['Rebuild the fleet’s signal.','Inspect the escape.','What made this world?','Replay what happened.'];const root=e11Frame(E11_NAMES[ch],cues[ch]);
 if(ch===0){
  const fleet=el('div','e11fleet');for(let i=0;i<7;i++){const ship=el('i','e11ship'+(i<t.order.length*2?' online':''));ship.style.setProperty('--i',i);fleet.append(ship);}root.append(fleet);e11Sequence(root,t,ch,()=>{fleet.classList.add('fire');e11FinishMission(t,root);});
 }else if(ch===1&&t.phase===0){
  const scene=e11Scene(root,1,1,'inspect');const clues=[['Silver pass',49,63,'Nara taps her silver pass on the bars.'],['Cage bars',88,48,'The red light fades.'],['Older Finn',69,49,'The older Finn steps out and stretches.']];
  clues.forEach(([label,x,y,line],i)=>{const b=e11Button(t.found.includes(i)?'✓':'+',()=>{if(!t.found.includes(i))t.found.push(i);e11Save();e11Speak(line);e11Notice(root,line);b.textContent='✓';if(t.found.length===3){t.phase=1;e11Save();root.append(e11Button('Rebuild escape ▸',e11Render));}},'e11hotspot');b.style.left=x+'%';b.style.top=y+'%';b.setAttribute('aria-label',label);scene.append(b);});
  if(t.found.length===3)root.append(e11Button('Rebuild escape ▸',()=>{t.phase=1;e11Save();e11Render();}));
 }else if(ch===2&&t.phase===0){
  const portal=e11Scene(root,2,0,'portal');const scan=el('input','e11scan');scan.type='range';scan.min=0;scan.max=100;scan.value=t.scan||0;scan.setAttribute('aria-label','Scan the world beyond the gate');portal.style.setProperty('--reveal',scan.value+'%');scan.oninput=()=>{t.scan=+scan.value;portal.style.setProperty('--reveal',t.scan+'%');e11Save();};root.append(scan,el('p','e11cue','Find BOTH memories in Finn’s explanation.'));
  const memories=[['Home','Finn thought of the woods near his house.',true],['Dinosaur book','Finn also thought of his dinosaur book.',true],['Vex’s city','Vex wanted a city to rule.',false],['Green ships','The ships freed Nara.',false]];
  const grid=el('div','e11memories');memories.forEach(([label,line,ok],i)=>grid.append(e11Button(label,b=>{if(t.found.includes(i))return;e11Result(ok,'found','evidence');if(ok){t.found.push(i);b.classList.add('chosen');e11Speak(line);e11Save();if(t.found.length===2){t.phase=1;e11Save();e11Success(root,e11Render);}}else{t.mistakes++;e11Save();e11Notice(root,'That is in the story, but is it one of Finn’s thoughts?');}},'e11memory'+(t.found.includes(i)?' chosen':''))));root.append(grid);
 }else if(ch===3&&t.phase===0){
  const sides=el('div','e11sides');['FOREST','TOWER'].forEach((label,i)=>sides.append(e11Button(label,()=>{t.side=i;if(!t.found.includes(i))t.found.push(i);e11Save();e11Render();},'e11tab'+((t.side||0)===i?' chosen':''))));root.append(sides);e11Scene(root,3,(t.side||0)===0?1:2);root.append(el('p','e11cue',(t.side||0)===0?'Vex almost touches the bright door.':'Toby bites the thick cable in half.'));t.found.includes(0)||t.found.push(0);e11Save();if(t.found.length===2)root.append(e11Button('Connect the events ▸',()=>{t.phase=1;e11Save();e11Render();}));
 }else{
  e11Sequence(root,t,ch,()=>{
   if(ch===3){t.done=true;e11Save();e11ReplayEnding(root,()=>{e11Pay('mission:3',4);if(E.run)e11Pay('practice:mission:'+E.run+':3',1);e11Next();});}
   else e11FinishMission(t,root);
  });
 }
}
function e11ReplayEnding(root,next){
 root.replaceChildren(el('div','e11head','CONNECTION LOST'));const scene=e11Scene(root,3,1);const captions=['Vex almost reaches it…','Crunch! Toby bites the cable.','Click. The doorway disappears.'];let i=0;const caption=el('p','e11cue',captions[0]);root.append(caption);
 const advance=e11Button('Next ▸',()=>{i++;if(i>=3){next();return;}caption.textContent=captions[i];const beat=i===1?2:3,r=E11_RECTS[3][beat];scene.style.aspectRatio=`${1360*r[2]}/${765*r[3]}`;scene.style.backgroundSize=`${100/r[2]}% ${100/r[3]}%`;scene.style.backgroundPosition=`${r[0]/(1-r[2])*100}% ${r[1]/(1-r[3])*100}%`;cam(e11Shot(3,beat));if(typeof E11FX!=='undefined')E11FX.attach(3,beat,scene,true);if(i===2)advance.textContent='Continue ▸';});root.append(advance);
}
function e11Mark(word,pattern){const span=el('span');const re=pattern.endsWith('_e')?new RegExp(pattern[0]+'|e$','g'):new RegExp(pattern,'g');let pos=0;for(const m of word.matchAll(re)){span.append(document.createTextNode(word.slice(pos,m.index)),el('mark','',m[0]));pos=m.index+m[0].length;}span.append(document.createTextNode(word.slice(pos)));return span;}
function e11IntroLegacy(){
 const E=e11State(),r=E11_RULES[E.ch],t=E.intros[E.ch]||(E.intros[E.ch]={heard:[],guide:0});const root=e11Frame(r.label,'Touch a word. Hear its sound.');root.append(el('div','e11pattern',r.pattern));if(E.ch<3)root.append(e11Button('◖ Sound',()=>e11Speak(['eye. night. shine.','A. cage. aim.','ow! house. ground.'][E.ch]),'e11icon'));const grid=el('div','e11models');
 r.models.forEach(([word,pattern],i)=>{const b=e11Button('',()=>{e11Speak(word,()=>{if(!t.heard.includes(i))t.heard.push(i);e11Save();e11Render();},msg=>e11Notice(root,msg));},'e11model'+(t.heard.includes(i)?' charged':''));b.append(e11Mark(word,pattern));grid.append(b);});root.append(grid);
 // Exploration is ungraded. A printed fallback keeps unsupported audio from blocking a lesson.
 if(!window.speechSynthesis)root.append(e11Button('Explore without sound',()=>{t.heard=[0,1,2,3];e11Save();e11Render();},'e11icon'));
 if(t.heard.length<4)return;
 if(t.guide<2){root.append(el('p','e11cue','Hear it. Find its spelling.'));const target=r.guide[t.guide];root.append(e11Button('◖ Hear word',()=>e11Speak(target),'e11listen'));const choices=shuffle([target,r.decoys[t.guide]]);const row=el('div','e11pool');choices.forEach(w=>row.append(e11Button(w,()=>{if(w===target){t.guide++;e11Save();e11Render();}else e11Notice(root,'Listen again. Look at the sound team.');},'e11tile')));root.append(row);
 }else root.append(e11Button('Use the signal ▸',e11Next));
}
function e11MakeQueue(ch,bank){const modes=['gap','sound','build','reverse','build'];return E11_BANKS[bank][ch].map(([a,b,no],i)=>({id:i,a,b,no,mode:modes[i]}));}
function e11RoundLegacy(){
 const E=e11State(),ch=E.ch,t=e11Task('phon:'+ch,()=>({queue:shuffle(e11MakeQueue(ch,E.bank)),index:0,selected:[],mistakes:0,reviewAdded:false}));
 if(t.done){e11Next();return;}
 const item=t.queue[t.index],mode=item.mode,root=e11Frame(E11_RULES[ch].label,{gap:'Repair the missing phrase.',sound:'Read it. Tune the matching signal.',build:'Hear it. Rebuild the transmission.',reverse:'Read it. Rebuild it with sounds.'}[mode]);
 const meter=el('div','e11meter');for(let i=0;i<t.queue.length;i++)meter.append(el('i',i<t.index?'done':i===t.index?'now':''));root.append(meter);
 // Each successful answer changes a device; no reading timer or moving targets.
 const device=el('div','e11device device'+ch);for(let i=0;i<5;i++)device.append(el('i',i<Math.min(t.index,5)?'lit':''));root.append(device);
 if(t.ready){e11Advance(t,item);return;}
 const line=item.a+' '+item.b;
 if(mode==='gap')root.append(el('p','e11transmission',item.a+' _____'));
 if(mode==='sound'||mode==='reverse')root.append(el('p','e11transmission',line));
 const audioStatus=el('p','e11status');audioStatus.setAttribute('role','status');
 if(mode==='gap'||mode==='build')root.append(e11Button('◖ Hear transmission',b=>{b.textContent='◖ Playing…';e11Speak(line,()=>{t.heard=true;e11Save();b.textContent='◖ Hear again';e11Render();},msg=>{b.textContent='◖ Retry sound';audioStatus.textContent=msg;const fallback=e11Button('Show transmission',()=>{t.assisted=true;t.dirty=true;t.mistakes++;t.heard=true;e11Save();root.append(el('p','e11transmission',line));fallback.remove();e11Enable(root);},'e11icon');root.append(fallback);});},'e11listen'));
 if(!t.options){t.options=shuffle(mode==='reverse'?[item.a,item.b,item.no]:mode==='build'?[...e11Chunks(item.a),...e11Chunks(item.b),item.no]:[item.b,item.no]);e11Save();}
 const selected=el('div','e11assembly');if(mode==='build'||mode==='reverse'){(t.selected||[]).forEach((idx,i)=>{const b=e11Button(mode==='reverse'?'◖ '+(i+1):t.options[idx],()=>{e11Speak(t.options[idx]);},'e11placed');selected.append(b);});root.append(selected);}
 const pool=el('div','e11pool');
 t.options.forEach((text,idx)=>{
  if(t.selected.includes(idx))return;
  const choose=()=>{
   if((mode==='gap'||mode==='build')&&!t.heard)return;
   const expected=mode==='build'?[...e11Chunks(item.a),...e11Chunks(item.b)][t.selected.length]:mode==='reverse'?[item.a,item.b][t.selected.length]:item.b;
   const ok=text===expected;e11Result(ok,E11_RULES[ch].models[t.index%4][0],mode);
   if(!ok){t.mistakes++;t.dirty=true;e11Save();e11Notice(root,'Compare the sounds. Try again.');const b=pool.querySelector(`[data-index="${idx}"]`);b?.classList.add('wrong');setTimeout(()=>b?.classList.remove('wrong'),300);return;}
   if(mode==='build'||mode==='reverse'){t.selected.push(idx);e11Save();const n=mode==='reverse'?2:[...e11Chunks(item.a),...e11Chunks(item.b)].length;if(t.selected.length<n){e11Render();return;}}
   t.ready=true;e11Save();e11Success(root,()=>e11Advance(t,item));
  };
  if(mode==='sound'||mode==='reverse'){
   const signal=el('div','e11signal');const listen=e11Button('◖ '+(idx+1),b=>{e11Speak(mode==='sound'?item.a+' '+text:text,()=>{t.listened ||= [];if(!t.listened.includes(idx))t.listened.push(idx);e11Save();use.disabled=false;b.classList.add('heard');},msg=>e11Notice(root,msg));},'e11signalListen');const use=e11Button('Use ▸',choose,'e11signalUse');use.disabled=!(t.listened||[]).includes(idx);signal.append(listen,use);pool.append(signal);
  }else{const b=e11Button(text,choose,'e11tile');b.dataset.index=idx;b.disabled=!t.heard;b.dataset.requiresAudio='1';pool.append(b);}
 });root.append(pool,audioStatus);
}
function e11Enable(root){root.querySelectorAll('[data-requires-audio]').forEach(b=>b.disabled=false);}
function e11Chunks(text){const words=text.split(' ');if(words.length<4)return [text];const n=Math.ceil(words.length/2);return [words.slice(0,n).join(' '),words.slice(n).join(' ')];}
function e11Advance(t,item){
 const E=e11State();e11Pay('phon:'+E.ch+':'+item.id,1);
 if(t.dirty&&!t.reviewAdded){t.reviewAdded=true;t.queue.push({...item,mode:item.mode==='build'?'sound':'build',review:true});}
 t.index++;t.selected=[];delete t.options;delete t.heard;delete t.listened;delete t.ready;delete t.dirty;delete t.assisted;e11Save();
 if(t.index>=t.queue.length){t.done=true;e11Save();if(t.mistakes===0)e11Pay('clean:'+E.ch,2);if(E.run)e11Pay('practice:phon:'+E.run+':'+E.ch,1);e11Next();}else e11Render();
}
function e11Award(){const E=e11State(),w=CARDS11[E.ch],root=e11Frame('INCIDENT RECOVERED');stageH(35);cam(e11Shot(E.ch,3));const reveal=el('div','e11cardReveal');reveal.append(cardEl(w,{spin:true}));root.append(reveal,e11Button(E.earned.includes(w)?'Continue ▸':'Keep card ▸',()=>{if(!E.earned.includes(w))E.earned.push(w);e11Pay('card:'+w,4);E.ch++;E.step=0;e11Save();e11Render();}));sfx('card');}
function e11Finish(){const E=e11State();E.complete=true;e11Pay('episode',4);e11Save();stageH(42);cam(e11Shot(3,3));cap('VEX GOES FIRST');const root=e11Frame('THE CONNECTION IS GONE');const cards=el('div','e11collection');CARDS11.forEach(w=>{const b=e11Button('',()=>zoomCard(w),'e11card');const im=el('img');im.src=CARD[w];im.alt=w;b.append(im);cards.append(b);});root.append(cards,el('p','e11cue','Vex is on the other side. What happens next?'),e11Button('Replay ↻',()=>{S.e11={...E,ch:0,step:0,bank:1-E.bank,run:E.run+1,tasks:{},intros:{},effects:{},complete:false};e11Save();e11Render();},'go alt'),e11Button('Home ▸',()=>{e11Stop();title();}));}
function e11Render(){if(!E11ON)return;if(typeof E11FX!=='undefined')E11FX.clear();const E=e11State();stage.classList.add('e11active');stage.dataset.e11=E.ch;trayEpisode=11;renderTray();if(E.ch>=4){e11Finish();return;}if(E.step<4){e11Read();if(typeof E11FX!=='undefined'){const replay=E11FX.attach(E.ch,E.step);if(replay){const b=e11Button('↻',replay,'e11icon fx11replay');b.setAttribute('aria-label','Replay scene effect');play.querySelector('.e11head')?.append(b);}}return;}stageH(36);cap(E11_NAMES[E.ch]);cam(e11Shot(E.ch,E.ch===3?1:0),{dur:700});[e11Mission,e11Intro,e11Round,e11Award][E.step-4]?.();}
