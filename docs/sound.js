// Original four-voice miniature. All pitches and envelopes are synthesized locally.
const Synth=(()=>{
  let context,master,beat=0,timer=null,deadline=0;
  let enabled=false;
  function tone(note,duration,volume=0.1,type='square',when=0){
    if(!enabled || !context || !note)return;
    const osc=context.createOscillator(), amp=context.createGain();
    const start=when || context.currentTime;
    osc.type=type;
    osc.frequency.value=440*Math.pow(2,(note-69)/12);
    amp.gain.setValueAtTime(0,start);
    amp.gain.linearRampToValueAtTime(volume,start+.009);
    amp.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(amp).connect(master);
    osc.start(start);osc.stop(start+duration+.02);
  }
  const chords=[[48,55,64,71],[45,52,60,67],[41,48,57,64],[43,50,59,65],
    [40,47,55,62],[45,52,60,67],[38,45,53,60],[43,50,57,62]];
  const melody=[76,0,0,79,0,83,81,0, 0,76,0,72,0,0,0,0, 69,0,72,0,76,0,0,79, 74,0,0,0,71,0,0,0,
    67,0,71,72,0,76,0,74, 72,0,0,0,69,0,72,0, 65,0,0,69,0,72,76,0, 74,0,0,71,0,0,0,0];
  function schedule(){
    if(!enabled || context.state!=='running')return;
    const now=context.currentTime;
    if(deadline<now)deadline=now+.025;
    while(deadline<now+.18){
      const chord=chords[Math.floor(beat/8)%8];
      const i=beat%8;
      if(i===0 || i===4)tone(chord[0]-(i===0?12:0),1.15,.22,'triangle',deadline);
      tone(chord[[1,2,3,2,1,3,2,3][i]],.41,.055,'triangle',deadline);
      tone(melody[beat%64],.48,.035,beat%128<64?'square':'sine',deadline);
      if(i===2 || i===6)tone(89,.04,.018,'triangle',deadline);
      deadline+=.19;beat++;
    }
  }
  function fx(name){
    if(!enabled||!context)return;
    const notes={boot:[60,67,72,76],click:[74,79],skip:[67,55],coin:[83,88],lose:[65,61,55,44],finish:[60,64,67,74,76,79],undo:[79,72,76]};
    (notes[name]||[70]).forEach((note,i)=>tone(note,.2,.09,'square',context.currentTime+i*.075));
  }
  function set(on){
    try{
      if(on && !context){
        context=new (window.AudioContext||window.webkitAudioContext)();
        master=context.createGain();master.gain.value=.42;master.connect(context.destination);
      }
      enabled=on;
      clearInterval(timer);
      if(on){
        context.resume().catch(()=>{});
        deadline=context.currentTime+.15;
        timer=setInterval(schedule,70);fx('boot');
      } else if(context) context.suspend().catch(()=>{});
    }catch {enabled=false;}
    return enabled;
  }
  document.addEventListener('visibilitychange',()=>{
    if(context && enabled){
      if(document.hidden)context.suspend().catch(()=>{});
      else context.resume().catch(()=>{});
    }
  });
  return {set,fx};
})();
