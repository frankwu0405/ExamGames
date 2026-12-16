/* The Gate 12: Before It Closes. */
let stopEp12 = () => {};
function installEp12Cards() {
  CARDS12.forEach(word=>{CARD[word]='assets/ep12-'+word+'.webp';});
}

function startEp12(previewPart = 0) {
  stopEp12();
  e11Stop();
  e10Stop();
  const state = S.e12 ||= {
    part:previewPart,beat:0,phase:'read',bank:0,earned:[],receipts:{},mission:{},practice:0
  };
  let timer, overlay, cueAudio, voice = 0, voiceTimer, audioContext;
  E12_CHAPTERS.forEach((chapter,index)=>{
    let page = pgs.find(img=>img.dataset.ep12===String(index));
    if(!page){
      page=el('img','pg');
      page.dataset.ep12=index;
      page.alt=chapter.title;
      page.src='assets/'+chapter.asset;
      world.append(page);
      pgs.push(page);
    }
    const pageNumber=pgs.indexOf(page);
    chapter.beats.forEach(([,rect],beat)=>{
      SHOT['ep12_'+index+'_'+beat] = [pageNumber,...rect.map((n,i)=>n*(i%2?IH:IW))];
    });
  });
  const chapter=()=>E12_CHAPTERS[Math.min(3,state.part)];
  const shot=(beat=state.beat)=>'ep12_'+Math.min(3,state.part)+'_'+beat;
  trayEpisode=12;
  renderTray();
  E8ON=false;
  E9ON=false;
  RUN++;
  Mic.off();
  panelView=null;
  stage.style.touchAction='';
  stage.classList.add('g12stage');
  world.style.visibility='';
  bez.style.visibility='';
  $('#ret').style.display='none';
  setStatic(0);
  document.querySelectorAll('.pin').forEach(pin=>pin.remove());
  micBtn.classList.add('hide');
  document.title = 'The Gate 12: Before It Closes';
  $('#title')?.remove();
  $('#curtain').classList.add('up');
  Snd.theme(false);
  Snd.music(false);
  stageH(43,false);
  unlock();

  function stopCue() {
    clearTimeout(timer);
    overlay?.remove();
    for (const node of cueAudio || []) {
      try { node.stop(); } catch {}
      node.disconnect();
    }
    cueAudio = [];
  }

  function unlock() {
    if (S.muted) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      audioContext.resume().catch(()=>{});
    } catch {}
  }

  function playCue(index) {
    stopCue();
    timer = setTimeout(() => {
      const [,rect,point,kind,notes] = chapter().beats[index];
      overlay = el('div','g12effect '+kind);
      overlay.setAttribute('aria-hidden','true');
      overlay.style.left = (rect[0]+rect[2]*point[0])*IW+'px';
      overlay.style.top = (rect[1]+rect[3]*point[1])*IH+'px';
      world.append(overlay);
      overlay.onanimationend = event => event.currentTarget.remove();
      if (!notes || !audioContext || S.muted || audioContext.state !== 'running') return;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;
      oscillator.frequency.setValueAtTime(notes[0],now);
      oscillator.frequency.exponentialRampToValueAtTime(notes[1],now+.36);
      gain.gain.setValueAtTime(.001,now);
      gain.gain.exponentialRampToValueAtTime(.08,now+.05);
      gain.gain.exponentialRampToValueAtTime(.001,now+.42);
      oscillator.connect(gain).connect(audioContext.destination);
      cueAudio = [oscillator];
      oscillator.onended = () => {oscillator.disconnect();gain.disconnect();};
      oscillator.start(now);
      oscillator.stop(now+.43);
    },1150);
  }

  function stopVoice() {
    voice++;
    clearTimeout(voiceTimer);
    window.speechSynthesis?.cancel();
  }

  function speak(line, done = ()=>{}, failed = ()=>{}) {
    stopCue();
    stopVoice();
    const token = voice;
    if (S.muted || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
      failed();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(line);
    utterance.lang = 'en-US';
    utterance.rate = .86;
    const complete = callback => {
      if (token !== voice) return;
      voice++;
      clearTimeout(voiceTimer);
      callback();
    };
    utterance.onend = () => complete(done);
    utterance.onerror = () => complete(failed);
    voiceTimer = setTimeout(() => complete(failed), Math.max(8000, line.split(' ').length * 850));
    try { speechSynthesis.speak(utterance); } catch { complete(failed); }
  }

  function button(label, action, style = 'go') {
    const control = el('button',style,label);
    control.type = 'button';
    control.onclick = () => { unlock(); action(control); };
    return control;
  }

  function readAgain() {
    stopCue();
    stopVoice();
    const dialog = el('dialog','save-dialog g12storyDialog');
    const close = button('Back ▸',()=>dialog.close());
    dialog.append(el('h2','','The story'),el('p','e11story',chapter().beats.map(([line])=>line).join(' ')),close);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    document.body.append(dialog);
    dialog.showModal();
    close.focus();
  }

  function screen(title, cue, reading = false) {
    stopCue();
    stopVoice();
    stageH(reading ? 43 : 36);
    const look = reading ? null : button('↶',readAgain,'e11icon');
    look?.setAttribute('aria-label','Read the story again');
    cap(chapter().title);
    const panel = gateReadingFrame(12,Math.min(4,state.part+1),title,cue,look);
    if(!reading)cam(shot(chapter().beats.length-1),{dur:700});
    play.scrollTop = 0;
    return panel;
  }

  function story(index) {
    state.beat = index;
    save();
    const panel = screen('READ THE STORY',null,true);
    cam(shot(),{dur:1100});
    const replay = button('↻',()=>{stopVoice();playCue(state.beat);},'e11icon fx11replay');
    replay.setAttribute('aria-label','Replay scene effect');
    panel.firstChild.append(replay);
    gateReadingPassage(panel,{
      text:chapter().beats[index][0],index,total:chapter().beats.length,button,speak,
      previous:()=>story(index-1),next:()=>index<chapter().beats.length-1 ? story(index+1) : setPhase('mission')
    });
    playCue(index);
  }

  function setPhase(phase) {
    state.phase=phase;
    save();
    render();
  }

  function render() {
    if(state.phase==='read')story(state.beat);
    else if(state.phase==='mission')mission();
    else if(state.phase==='intro')intro();
    else if(state.phase==='practice')practice(state.practice);
    else if(state.phase==='award')award();
    else if(state.phase==='recap')recap();
    else finish();
  }

  function pay(key,amount) {
    if(state.receipts[key])return;
    state.receipts[key]=amount;
    earn(amount);
  }

  function timeline(events,count) {
    const track = el('div','e11timeline');
    events.forEach((line,index)=>{
      const linked = index<count;
      const slot = el('div','e11event'+(linked?' linked':''));
      slot.append(el('b','',String(index+1)),el('span','',linked?line:'···'));
      if(linked)slot.append(listenIcon(line));
      track.append(slot);
    });
    return track;
  }

  function listenIcon(line) {
    const icon = button('◖',()=>speak(line),'e11icon');
    icon.setAttribute('aria-label','Hear: '+line);
    return icon;
  }

  function option(panel,line,action) {
    const row = el('div','e11optionrow');
    row.append(button(line,action,'e11tile'),listenIcon(line));
    panel.append(row);
  }

  function choices(panel,answers,complete) {
    shuffle(answers).forEach(([line,correct,feedback])=>option(panel,line,tile=>{
      if(!correct){mistake(panel,tile,feedback);return;}
      success(panel,'Clue connected.',complete);
    }));
  }

  function missionComplete() {
    pay('mission:'+state.part,4);
    setPhase('intro');
  }

  function mission() {
    const titles=['REPAIR THE GATE','CLOSE THE LOOP','FIND THE WOODS','FOLLOW THE TWO ROADS'];
    if(state.part===2){findWoods();return;}
    if(state.part===3){twoRoads();return;}
    const repair=state.part===0;
    const events=repair?E12_REPAIR:E12_LOOP;
    if(state.mission.question){
      if(repair){
        const panel=screen('CHECK THE GATE','What tells the team they have to hurry?');
        choices(panel,[
          ['The glow is getting dimmer.',true],
          ['The gate is humming.',false,'The hum tells us it works. Which clue tells us it will stop?'],
          ['Kip handed over the red wire.',false,'That helped fix it. Look at what the gate does after the repair.']
        ],missionComplete);
      }else{
        const panel=screen('TEST THE LOOP','If Finn keeps the bug here, what breaks?');
        panel.append(timeline([...events.slice(0,2),'Finn keeps the bug here.'],3));
        choices(panel,[
          ['Finn won’t find the bug in the woods.',true],
          ['Kip won’t know how to call the bug.',false,'Kip already called the bug. What happens back in the woods?'],
          ['Finn will find the bug in the woods anyway.',false,'The bug needs to be in the woods before Finn can find it.']
        ],missionComplete);
      }
      return;
    }
    const connected=state.mission.connected||0;
    const panel=screen(titles[state.part],repair?'Put the repair in order.':'Start in the woods. What happens next?');
    panel.append(timeline(events,connected));
    if(connected===events.length){
      if(!repair)panel.append(el('p','e11cue','↻ The bug is back where the loop began.'));
      panel.append(button(repair?'Check the gate ▸':'Test the loop ▸',()=>{
        state.mission.question=true;
        save();
        mission();
      }));
      return;
    }
    const order=state.mission.order ||= shuffle([...events]);
    order.filter(line=>events.indexOf(line)>=connected).forEach(line=>option(panel,line,tile=>{
      if(line!==events[connected]){
        mistake(panel,tile,'Look for the cause. What happens next?');
        return;
      }
      state.mission.connected=connected+1;
      save();
      sfx('tick');
      mission();
    }));
  }

  function scene(asset,rect,description) {
    const [x,y,w,h]=rect;
    const image=el('div','e11scene');
    image.setAttribute('role','img');
    image.setAttribute('aria-label',description);
    const ratio=IW*w/(IH*h);
    image.classList.add('g12scene');
    image.style.setProperty('--g12-aspect',ratio);
    image.style.aspectRatio=ratio;
    image.style.backgroundImage='url(assets/'+asset+')';
    image.style.backgroundSize=(100/w)+'% '+(100/h)+'%';
    image.style.backgroundPosition=(100*x/(1-w))+'% '+(100*y/(1-h))+'%';
    return image;
  }

  const woods=[
    ['ep12-p4.webp',[.045,.052,.09,.26],'Trees in the sunny woods'],
    ['ep12-p4.webp',[.03,.036,.30,.435],'A big rock wrapped in metal vines'],
    ['ep12-p3.webp',[.292,.58,.113,.31],'The trees through the lighted doorway']
  ];
  function findWoods() {
    const clue='Find the big rock with metal vines.';
    const panel=screen('FIND THE WOODS',clue);
    const order=state.mission.woodsOrder ||= shuffle([0,1,2]);
    const current=state.mission.memory||0;
    const selected=order[current];
    const tabs=el('div','e11sides');
    order.forEach((_,index)=>{
      const tab=button('Memory '+(index+1),()=>{
        state.mission.memory=index;
        save();
        sfx('tick');
        findWoods();
      },'e11tab'+(current===index?' chosen':''));
      tab.setAttribute('aria-pressed',String(current===index));
      tabs.append(tab);
    });
    panel.append(tabs,scene(...woods[selected]),button('◖ Hear clue',()=>speak(clue),'e11icon'),button('Use this memory ▸',tile=>{
      if(selected!==1){
        mistake(panel,tile,'Look for the rock and the metal vines together.');
        return;
      }
      success(panel,'Memory connected.',missionComplete);
    }));
  }

  function twoRoads() {
    const panel=screen('FOLLOW THE TWO ROADS','Trace both branches on Kip’s map.');
    const active=state.mission.road??0;
    const visited=state.mission.visited ||= [];
    const tabs=el('div','e11sides');
    const clues=['We see one bug fly to the sunny woods.','The other bug goes somewhere else. Older Finn says it is for a boy who comes alone.'];
    ['Sunny woods','Other road'].forEach((name,index)=>{
      const tab=button(name,()=>{
        state.mission.road=index;
        if(!visited.includes(index))visited.push(index);
        save();
        twoRoads();
      },'e11tab'+(active===index?' chosen':''));
      tab.setAttribute('aria-pressed',String(active===index));
      tabs.append(tab);
    });
    const map=scene('ep12-p4.webp',[.495,.49,.465,.33],'Kip’s map shows two branches');
    map.classList.add('g12map');
    map.dataset.road=active;
    const clue=el('div','g12clue');
    clue.append(el('p','e11cue',clues[active]),listenIcon(clues[active]));
    panel.append(tabs,map,clue);
    if(visited.length<2)return;
    panel.append(el('p','e11cue','What does older Finn tell us about the other road?'));
    choices(panel,[
      ['It is for a boy who comes alone.',true],
      ['It leads to the same sunny woods.',false,'The sunny woods are on the first branch. Check what older Finn says.'],
      ['It is for Kip and Toby.',false,'Older Finn says one boy comes alone.']
    ],missionComplete);
  }

  function mistake(panel,tile,message) {
    sfx('bad');
    tile.classList.remove('wrong');void tile.offsetWidth;tile.classList.add('wrong');
    e11Notice(panel,message);
  }

  let advanceTimer;
  function success(panel,message,next) {
    panel.querySelectorAll('button').forEach(control=>control.disabled=true);
    panel.classList.add('success');
    panel.append(el('div','e11wordPayoff',message));
    sfx('tick');
    burst(8,'#b1ff98');
    advanceTimer = setTimeout(()=>{if(panel.isConnected)next();},850);
  }

  function intro() {
    const panel = screen('TUNE THE SIGNAL','Tap a word. Hear its ending.');
    const [pattern,models,note]=chapter().model;
    panel.append(el('div','e11pattern',pattern));
    const grid = el('div','e11models');
    models.forEach(([word,team],index)=>{
      const tile = button('',()=>{
        grid.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('charged',i===index));
        speak(word);
      },'e11model');
      tile.append(e11Mark(word,team));
      grid.append(tile);
    });
    panel.append(grid,el('p','e11cue',note),button('Try it ▸',()=>setPhase('practice')));
  }

  function practice(index) {
    const rounds=E12_BANKS[state.bank][state.part];
    const reviewTask=rounds[state.review]?.review;
    const task=index===rounds.length?reviewTask:rounds[index];
    if(!task){setPhase('award');return;}
    const panel = screen('TUNE THE SIGNAL',task.cue);
    const meter = el('div','e11meter');
    const count = rounds.length+Number(Boolean(reviewTask));
    for(let i=0;i<count;i++)meter.append(el('i',i<index?'done':i===index?'now':''));
    panel.append(meter);
    if(index>=rounds.length)panel.append(el('div','e11learningStep','↶ RETURN SIGNAL'));
    function review() {
      if(state.review===undefined && index<rounds.length){
        state.review=index;
        save();
      }
    }
    function advance() {
      if(index<rounds.length)pay('practice:'+state.part+':'+index,1);
      success(panel,'Signal connected.',()=>{
        state.practice=index+1;
        delete state.placed;
        save();
        practice(state.practice);
      });
    }

    function fallback(container,text,enable) {
      review();
      if(container.querySelector('.e11audioFallback'))return;
      container.append(button('Read instead',control=>{
        control.replaceWith(el('p','e11cue',text));
        enable();
      },'e11icon e11audioFallback'));
    }

    const pool = el('div','e11pool');
    if(task.mode==='sentence'){
      panel.append(el('p','e11transmission',task.line),pool);
      shuffle(task.options).forEach((line,i)=>{
        const signal = el('div','e11signal');
        const use = button('Use ▸',()=>{
          if(line===task.line)advance();
          else{review();showDifference(panel,line,task.line);}
        },'e11signalUse');
        use.disabled=true;
        const heard=()=>{use.disabled=false;listen.classList.add('heard');};
        const listen=button('◖ '+(i+1),()=>speak(line,heard,()=>fallback(signal,line,heard)),'e11signalListen');
        signal.append(listen,use);
        pool.append(signal);
      });
      return;
    }

    if(task.mode==='change'){
      const pattern=el('div','e11transform');
      pattern.append(el('strong','',task.before+'▢'+task.after));
      panel.append(pattern);
    }
    const target = task.word || task.line;
    const audio = el('div','g12audio');
    panel.append(audio);
    const built = task.chunks && el('div','e11assembly');
    if(built)panel.append(built);
    panel.append(pool);
    const placed = state.placed ||= [];
    let position=placed.length;
    if(built)placed.forEach(piece=>built.append(button(piece,()=>speak(piece),'e11placed')));
    const choices = shuffle(task.options || [...task.chunks,task.extra]);
    choices.filter(choice=>!placed.includes(choice)).forEach(choice=>{
      const tile = button(choice,control=>{
        const expected=task.chunks?.[position] || task.answer;
        if(choice!==expected){
          review();
          mistake(panel,control,'Read the part that changes.');
          showDifference(panel,task.mode==='change'?task.before+choice+task.after:choice,task.mode==='change'?task.word:expected);
          return;
        }
        if(!built){advance();return;}
        placed.push(choice);
        save();
        built.append(button(choice,()=>speak(choice),'e11placed'));
        control.remove();
        if(++position===task.chunks.length)advance();
      },'e11tile');
      tile.disabled=true;
      pool.append(tile);
    });
    if(task.chunks && position===task.chunks.length){advance();return;}
    const enable=()=>pool.querySelectorAll('button').forEach(tile=>tile.disabled=false);
    audio.append(button(task.line?'◖ Hear transmission':'◖ Hear target',()=>speak(target,enable,()=>fallback(audio,target,enable)),'e11listen'));
  }

  function showDifference(panel,wrong,right) {
    panel.querySelector('.e11contrastHelp')?.remove();
    const help=el('div','e11contrastHelp');
    const pair=el('div','e11compare');
    pair.append(e11Diff(right,wrong),el('span','','→'),e11Diff(wrong,right));
    help.append(pair,button('◖ Compare',()=>speak(wrong+'. '+right),'e11icon'));
    panel.append(help);
  }

  function award() {
    const word=CARDS12[state.part];
    const panel=screen('INCIDENT RECOVERED');
    const reveal=el('div','e11cardReveal');
    reveal.append(cardEl(word,{spin:true}));
    panel.append(reveal,button(state.earned.includes(word)?'Continue ▸':'Keep card ▸',()=>{
      if(!state.earned.includes(word))state.earned.push(word);
      pay('card:'+word,4);
      state.part++;
      state.beat=0;
      state.mission={};
      state.practice=0;
      delete state.review;
      delete state.placed;
      renderTray();
      setPhase(state.part<4?'read':'recap');
    }));
    sfx('card');
  }

  function recap() {
    cam(shot(4),{dur:700});
    const panel=screen('RECONSTRUCT THE STORY','Tap the cards in story order.');
    const count=state.recap||0;
    panel.append(timeline(E12_RECAP,count));
    if(count===CARDS12.length){
      panel.append(button('Follow the fork ▸',()=>{
        pay('episode',4);
        setPhase('complete');
      }));
      return;
    }
    const tray=el('div','e11collection');
    const order=state.recapOrder ||= shuffle([0,1,2,3]);
    order.filter(index=>index>=count).forEach(index=>{
      const word=CARDS12[index];
      const card=button('',tile=>{
        if(index!==count){
          mistake(panel,tile,'Think about which event happened first.');
          return;
        }
        state.recap=count+1;
        save();
        sfx('tick');
        recap();
      },'e11card');
      const image=el('img');
      image.src=CARD[word];
      image.alt=word;
      card.append(image);
      tray.append(card);
    });
    panel.append(tray);
  }

  function finish() {
    const panel=screen('TWO ROADS',null,true);
    cam(shot(4),{dur:700});
    const line='“It is for a boy who comes alone.”';
    panel.append(el('p','e11story',line),listenIcon(line),el('p','e11cue','To be continued…'));
    panel.append(button('Replay ↻',replay,'go alt'),button('Home ▸',()=>title()));
  }

  function replay() {
    Object.assign(state,{part:0,beat:0,phase:'read',bank:1-state.bank,mission:{},practice:0,recap:0});
    delete state.recapOrder;
    delete state.review;
    delete state.placed;
    save();
    render();
  }

  function onMute() {
    if(S.muted){stopCue();stopVoice();}
  }

  const previewNote=EP12_PREVIEW?el('div','e11preview','PREVIEW · Progress is not saved'):null;
  if(previewNote)document.body.append(previewNote);
  $('#mute').addEventListener('click',onMute);
  stopEp12=()=>{
    stopCue();
    stopVoice();
    clearTimeout(advanceTimer);
    $('#mute').removeEventListener('click',onMute);
    stage.classList.remove('g12stage');
    $('.g12storyDialog')?.remove();
    previewNote?.remove();
    audioContext?.close().catch(()=>{});
    stopEp12=()=>{};
  };
  if(!EP12_PREVIEW&&state.phase==='complete')replay();
  else render();
}
