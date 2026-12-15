/* Episode 12 prototype. Loaded only in the isolated preview. */
function startEp12Loop() {
  const beats = [
    ['A small door of light blinks on. “It can open one more time,” says the older Finn. “Kip, call the bug.”', [.025,.033,.525,.44], [.80,.51], 'portal'],
    ['Kip whistles, and the little bug zooms in through the cracked window and lands in Finn’s hand.', [.57,.032,.405,.395], [.52,.49], 'arrival'],
    ['“Now send it back to the woods.” “But it already brought us here!” Finn says. He starts to argue, but the older Finn holds up a hand.', [.025,.51,.36,.45], [.65,.77], 'hesitation'],
    ['“It must go back and wait for you to find it. If not, you will never come here.” Finn frowns. “So it brought me here, and now I send it back?” “Yes!” says Kip. “It goes in a circle!”', [.405,.483,.57,.48], [.36,.28], 'loop']
  ];
  let beat = 0, timer, overlay, cueAudio, voice = 0, voiceTimer, audioContext;
  const page = el('img','pg');
  page.src = 'assets/ep12-loop.webp';
  page.alt = 'Kip calls the metal bug while Finn and older Finn stand beside the gate';
  const pageNumber = pgs.length;
  pgs.push(page);
  world.append(page);
  beats.forEach(([,rect], index) => {
    SHOT['ep12loop'+index] = [pageNumber, ...rect.map((n,i)=>n*(i%2 ? IH : IW))];
  });
  document.title = 'The Gate 12: Before It Closes';
  $('#title')?.remove();
  $('#curtain').classList.add('up');
  Snd.theme(false);
  Snd.music(false);
  stageH(43,false);
  cap('THE GATE’S LAST OPENING');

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
      const [,rect,point,kind] = beats[index];
      overlay = el('div','g12effect '+kind);
      overlay.setAttribute('aria-hidden','true');
      overlay.style.left = (rect[0]+rect[2]*point[0])*IW+'px';
      overlay.style.top = (rect[1]+rect[3]*point[1])*IH+'px';
      world.append(overlay);
      overlay.onanimationend = event => event.currentTarget.remove();
      if (!audioContext || S.muted || audioContext.state !== 'running') return;
      const notes = [[180,425],[880,610],[310,195],[370,495]][index];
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
      oscillator.onended = () => gain.disconnect();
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
    dialog.append(el('h2','','The story'),el('p','e11story',beats.map(([line])=>line).join(' ')),close);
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
    const panel = gateReadingFrame(12,2,title,cue,look);
    play.scrollTop = 0;
    return panel;
  }

  function story(index) {
    beat = index;
    const panel = screen('READ THE STORY',null,true);
    cam('ep12loop'+beat,{dur:1100});
    const replay = button('↻',()=>{stopVoice();playCue(beat);},'e11icon fx11replay');
    replay.setAttribute('aria-label','Replay scene effect');
    panel.firstChild.append(replay);
    gateReadingPassage(panel,{
      text:beats[beat][0],index:beat,total:beats.length,button,speak,
      previous:()=>story(beat-1),next:()=>beat<3 ? story(beat+1) : startMission()
    });
    playCue(beat);
  }

  const events = ['The bug waits in the woods.', 'Finn finds the bug and comes here.', 'Finn sends the bug back to the woods.'];
  let connected = 0;
  let eventPool = [];
  function startMission() {
    connected = 0;
    eventPool = shuffle([0,1,2]);
    cam('ep12loop3',{dur:700});
    loop();
  }

  function timeline(count, last = events[2]) {
    const track = el('div','e11timeline');
    events.forEach((event,index)=>{
      const linked = index<count;
      const line = index===2 ? last : event;
      const slot = el('div','e11event'+(linked?' linked':''));
      slot.append(el('b','',String(index+1)),el('span','',linked?line:'···'));
      if(linked) slot.append(listenIcon(line));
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

  function loop() {
    const panel = screen('CLOSE THE LOOP','Start in the woods. What happens next?');
    panel.append(timeline(connected));
    if(connected===events.length){
      panel.append(el('p','e11cue','↻ The bug is back where the loop began.'),button('Test the loop ▸',why));
      return;
    }
    eventPool.filter(index=>index>=connected).forEach(index=>{
      option(panel,events[index],tile=>{
        if(index!==connected){
          mistake(panel,tile,'Look for the cause. What happens next?');
          return;
        }
        connected++;
        sfx('tick');
        loop();
      });
    });
  }

  function why() {
    const panel = screen('TEST THE LOOP','If Finn keeps the bug here, what breaks?');
    panel.append(timeline(3,'Finn keeps the bug here.'));
    const answers = shuffle([
      ['Finn won’t find the bug in the woods.',true],
      ['Kip won’t know how to call the bug.',false],
      ['Finn will find the bug in the woods anyway.',false]
    ]);
    answers.forEach(([line,correct])=>option(panel,line,tile=>{
      if(!correct){mistake(panel,tile,'The bug needs to be in the woods before Finn can find it.');return;}
      success(panel,'Loop connected.',intro);
    }));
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

  let wordIndex = 0;
  const models = ['argue','rescue','clue'];
  function intro() {
    const panel = screen('TUNE THE SIGNAL','Tap a word. Hear its ending.');
    panel.append(el('div','e11pattern','ue'));
    const grid = el('div','e11models');
    models.forEach((word,index)=>{
      const tile = button('',control=>{
        wordIndex=index;
        grid.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('charged',i===wordIndex));
        speak(word);
      },'e11model'+(index===wordIndex?' charged':''));
      tile.append(e11Mark(word,'ue'));
      grid.append(tile);
    });
    panel.append(grid,el('p','e11cue','The ending sounds like “yoo” in argue and rescue. In clue, it sounds like “oo.”'),button('Try it ▸',()=>practice(0)));
  }

  const rounds = [
    {mode:'change', cue:'Change one part. Keep the rest.', before:'arg', word:'argue', answer:'ue', options:['ue','ew','oo']},
    {mode:'sentence',cue:'Read it. Find the matching sound.',line:'Finn uses a clue to find the bug.', options:[
      'Finn uses a clue to find the bug.','Finn uses glue to find the bug.','Finn uses a cue to find the bug.'
    ]},
    {mode:'transfer',cue:'New signal. Build what you hear.',line:'The ranger ran into the woods to rescue the lost puppy.',
      chunks:['The ranger ran','into the woods','to rescue','the lost puppy.'],extra:'to argue with'}
  ];
  const delayedReview = {
    change:{mode:'spell',cue:'Rebuild the word you missed.',word:'argue',chunks:['ar','g','ue'],extra:'ew'},
    sentence:{mode:'spell',cue:'Rebuild the word you missed.',word:'clue',chunks:['cl','ue'],extra:'gl'},
    transfer:{mode:'sentence',cue:'Read it. Find the matching sound.',line:'The ranger went to rescue the lost puppy.',options:[
      'The ranger went to rescue the lost puppy.','The ranger went to search for the lost puppy.'
    ]}
  };
  let reviewTask;
  function practice(index) {
    const task = rounds[index] || reviewTask;
    const panel = screen('TUNE THE SIGNAL',task.cue);
    const meter = el('div','e11meter');
    const count = rounds.length+Number(Boolean(reviewTask));
    for(let i=0;i<count;i++)meter.append(el('i',i<index?'done':i===index?'now':''));
    panel.append(meter);
    if(index>=rounds.length)panel.append(el('div','e11learningStep','↶ RETURN SIGNAL'));
    function review() {
      if(!reviewTask && index<rounds.length)reviewTask=delayedReview[task.mode];
    }
    function advance() {
      success(panel,'Signal connected.',()=>index+1<rounds.length+Number(Boolean(reviewTask))?practice(index+1):finish());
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
      pattern.append(el('strong','',task.before+'▢'));
      panel.append(pattern);
    }
    const target = task.word || task.line;
    const audio = el('div','g12audio');
    panel.append(audio);
    const built = task.chunks && el('div','e11assembly');
    if(built)panel.append(built);
    panel.append(pool);
    let position=0;
    const choices = shuffle(task.options || [...task.chunks,task.extra]);
    choices.forEach(choice=>{
      const tile = button(choice,control=>{
        const expected=task.chunks?.[position] || task.answer;
        if(choice!==expected){
          review();
          mistake(panel,control,'Read the part that changes.');
          showDifference(panel,task.mode==='change'?task.before+choice:choice,task.mode==='change'?task.word:expected);
          return;
        }
        if(!built){advance();return;}
        built.append(button(choice,()=>speak(choice),'e11placed'));
        control.remove();
        if(++position===task.chunks.length)advance();
      },'e11tile');
      tile.disabled=true;
      pool.append(tile);
    });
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

  function finish() {
    const panel = screen('INCIDENT RECOVERED','Finn sends the bug back so he can find it in the woods.');
    panel.append(button('Replay ↻',()=>{
      reviewTask=undefined;
      wordIndex=0;
      story(0);
    },'go alt'));
    panel.append(button('Home ▸',goHome));
  }

  function goHome() {
    stopCue();
    stopVoice();
    clearTimeout(advanceTimer);
    location.assign('./');
  }

  $('#mute').addEventListener('click', () => {
    if(S.muted){stopCue();stopVoice();}
  });
  $('#home').onclick = goHome;
  page.addEventListener('load',()=>{
    if(play.querySelector('.e11ui'))cam('ep12loop'+beat,{dur:0});
  },{once:true});
  document.body.append(el('div','e11preview','PREVIEW · Progress is not saved'));
  story(0);
}
