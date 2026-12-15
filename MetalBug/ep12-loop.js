/* Episode 12 prototype. Loaded only in the isolated preview. */
function startEp12Loop() {
  const beats = [
    ['The gate can open once more. Older Finn asks Kip to call the bug.', [.025,.033,.525,.44], [.80,.51], 'portal'],
    ['Kip whistles. The bug flies through the cracked window and lands in Finn’s hand.', [.57,.032,.405,.395], [.52,.49], 'arrival'],
    ['Older Finn tells Finn to send it back. Finn starts to argue. The bug already brought them here!', [.025,.51,.36,.45], [.65,.77], 'hesitation'],
    ['The bug must wait in the woods for Finn to find it. “It goes in a circle!” says Kip.', [.405,.483,.57,.48], [.36,.28], 'loop']
  ];
  let beat = 0, timer, overlay, cueAudio, voice = 0, audioContext;
  const page = el('img','pg');
  page.src = 'assets/ep12-loop.webp';
  page.alt = 'Kip calls the metal bug while Finn and older Finn stand beside the gate';
  const pageNumber = pgs.length;
  pgs.push(page);
  world.append(page);
  beats.forEach(([,rect], index) => {
    SHOT['ep12loop'+index] = [pageNumber, ...rect.map((n,i)=>n*(i%2 ? IH : IW))];
  });
  $('#title')?.remove();
  $('#curtain').classList.add('up');
  Snd.theme(false);
  Snd.music(false);
  stageH(43,false);
  cap('BEFORE IT CLOSES');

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
    utterance.onend = () => { if (token === voice) done(); };
    utterance.onerror = () => { if (token === voice) failed(); };
    try { speechSynthesis.speak(utterance); } catch { failed(); }
  }

  function button(label, action, style = 'hear') {
    const control = el('button',style,label);
    control.type = 'button';
    control.onclick = () => { unlock(); action(control); };
    return control;
  }

  function screen(title) {
    stopCue();
    stopVoice();
    play.scrollTop = 0;
    const panel = el('section','g12panel');
    panel.append(el('h2','g12title',title));
    play.replaceChildren(panel);
    return panel;
  }

  function status(panel) {
    const message = el('p','g12status');
    message.setAttribute('role','status');
    panel.append(message);
    return message;
  }

  function story(index) {
    beat = index;
    const panel = screen('The gate’s last opening');
    cam('ep12loop'+beat);
    const line = beats[beat][0];
    panel.append(el('p','g12line',line));
    const tools = el('div','g12row');
    tools.append(button('◖ Listen',()=>speak(line)),button('↻ Replay effect',()=>{stopVoice();playCue(beat);}));
    panel.append(tools);
    const nav = el('div','g12row');
    if (beat > 0) nav.append(button('‹ Previous',()=>story(beat-1)));
    nav.append(button(beat < 3 ? 'Next ▸' : 'Build the loop ▸',()=>beat < 3 ? story(beat+1) : loop(),'go'));
    panel.append(nav);
    playCue(beat);
  }

  const events = ['The bug waits in the woods.', 'Finn finds the bug and comes here.', 'Finn sends the bug back to the woods.'];
  function loop() {
    const panel = screen('Close the loop');
    panel.append(el('p','g12line','Start with the bug in the woods. Tap what happens next.'));
    const track = el('ol','g12track');
    const slots = events.map(() => el('li','','…'));
    track.append(...slots);
    const returnArrow = el('p','g12status','');
    panel.append(track,returnArrow);
    const pool = el('div','g12pool');
    panel.append(pool);
    const message = status(panel);
    let position = 0;
    for (const index of shuffle([0,1,2])) {
      pool.append(button(events[index], control => {
        if (index !== position) {
          message.textContent = ['Where does the bug wait before Finn finds it?', 'Finn has to find the bug before he can send it back.', 'What sends the bug back to the start?'][position];
          return;
        }
        slots[position++].textContent = events[index];
        slots[index].classList.add('filled');
        control.disabled = true;
        message.textContent = '';
        if (position === events.length) {
          returnArrow.textContent = '↻ Back to the woods. The loop is closed.';
          pool.replaceChildren(button('Test the loop ▸', why,'go'));
          pool.firstChild.focus();
        }
      },'g12tile'));
    }
    panel.append(button('‹ Read the scene again',()=>story(3)));
  }

  function why() {
    const panel = screen('What if Finn keeps it?');
    const track = el('ol','g12track');
    track.append(el('li','filled',events[0]),el('li','filled',events[1]),el('li','broken','Finn keeps the bug here.'));
    panel.append(track,el('p','g12line','What breaks when the bug can’t return to the woods?'));
    pick(panel,[
      ['Finn won’t find the bug in the woods.',true,'Right. The bug needs to be there for Finn to find.'],
      ['Kip can’t whistle for the bug.',false,'Kip already whistled. Think about what happens back in the woods.'],
      ['Toby can’t reach the gate.',false,'Toby is already here. Who needs to find the bug in the woods?']
    ],()=>practice(0));
  }

  function pick(panel, choices, next, {locked=false, onError=()=>{}}={}) {
    const pool = el('div','g12pool');
    const message = status(panel);
    panel.insertBefore(pool,message);
    let finished = false;
    for (const [label,correct,feedback] of shuffle(choices)) {
      const choice = button(label, () => {
        if (finished) return;
        message.textContent = feedback;
        if (!correct) { onError(); return; }
        finished = true;
        pool.querySelectorAll('button').forEach(control=>control.disabled=true);
        const advance = button('Continue ▸',next,'go');
        panel.append(advance);
        advance.focus();
      },'g12tile');
      choice.disabled = locked;
      pool.append(choice);
    }
    return () => { if (!finished) pool.querySelectorAll('button').forEach(control=>control.disabled=false); };
  }

  const rounds = [
    {title:'Finish the word', prompt:'Finn starts to arg__ with older Finn.', line:'Finn starts to argue with older Finn.', choices:[
      ['ue',true,'arg + ue makes argue. The ending sounds like “yoo” here.'],
      ['ew',false,'“ew” can sound similar. Argue uses “ue,” like rescue.'],
      ['oo',false,'“oo” can make the sound in “too.” The word here is argue, spelled with “ue.”']]},
    {title:'Which line did you hear?', prompt:'Listen for the word after “uses.”', line:'Finn uses a clue to find the bug.', listen:true, choices:[
      ['Finn uses a clue to find the bug.',true,'Clue ends with “ue.” In this word, the ending sounds like “oo.”'],
      ['Finn uses glue to find the bug.',false,'Compare the start of the word. “Clue” starts with /kl/.'],
      ['Finn uses a cue to find the bug.',false,'Cue has no “l.” Listen for the /l/ in “clue.”']]},
    {title:'Try it in a new sentence', prompt:'The ranger ran into the woods to _____ the lost puppy.', line:'The ranger ran into the woods to rescue the lost puppy.', choices:[
      ['rescue',true,'Rescue means to save. The ranger goes to help the puppy.'],
      ['argue',false,'Argue is what Finn starts to do when he disagrees. Which word means “save”?'],
      ['search',false,'You search for something. Here the ranger goes to save the puppy.']]}
  ];
  const review = {title:'Check the spelling again',prompt:'Which word has the same ending letters as argue?',line:'Argue. Rescue.',choices:[
    ['rescue',true,'Argue and rescue both end in “ue.”'],
    ['few',false,'Few ends in “ew.” Look for the word with “ue.”'],
    ['too',false,'Too ends in “oo.” Look for the ending letters in argue.']]};
  let needsReview = false;
  function practice(index) {
    const task = rounds[index] || review;
    const panel = screen(task.title);
    panel.append(el('p','g12line',task.prompt));
    const tools = el('div','g12row');
    panel.append(tools);
    const next = () => index < rounds.length-1 || (index === rounds.length-1 && needsReview) ? practice(index+1) : finish();
    const allow = pick(panel, task.choices, next,{locked:task.listen,onError:()=>{needsReview=true;}});
    if (task.listen) {
      tools.append(button('◖ Hear the line',()=>speak(task.line,allow,()=>panel.querySelector('.g12status').textContent='Use “Show the line” to continue.')));
      tools.append(button('Show the line', control=>{
        control.disabled = true;
        needsReview = true;
        tools.after(el('p','g12line',task.line));
        allow();
      }));
    } else if (index === 2) {
      tools.remove();
    } else {
      tools.append(button('◖ Hear the target word',()=>speak('argue')));
    }
  }

  function finish() {
    const panel = screen('Loop restored');
    panel.append(el('p','g12line','You worked out why Finn sends the bug back. You also read argue, clue, and rescue in different sentences.'));
    panel.append(button('Replay the prototype ▸',()=>{needsReview=false;story(0);},'go'));
  }

  $('#mute').addEventListener('click', () => {
    if (S.muted) { stopCue(); stopVoice(); }
  });
  $('#home').onclick = () => location.assign('./');
  page.addEventListener('load',()=>{ if (play.querySelector('.g12panel')) cam('ep12loop'+beat,{dur:0}); },{once:true});
  story(0);
}
