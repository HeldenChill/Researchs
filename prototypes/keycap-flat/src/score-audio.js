// All cues use the playback clock so seeking and pausing never queue notes.
const scale=[0,3,5,7,10,12,15,17,19,22,24,27,29];
export function scoreAudio(thock){
  let bus;
  function quiet(){
    if(!bus)return;
    const t=bus.context.currentTime;
    bus.gain.setTargetAtTime(0,t,.012);
    bus=null;
  }
  function hit(kind,rank,force){
    const ac=thock(kind==='cash'?0:Math.min(16,rank+1));
    if(!ac)return;
    if(!bus){
      bus=ac.createGain();bus.gain.value=.7;
      bus.connect(ac.destination);
    }
    const t=ac.currentTime;
    function tone(f,end,length,gain,type='sine'){
      const osc=ac.createOscillator(),amp=ac.createGain();
      osc.type=type;
      osc.frequency.setValueAtTime(f,t);
      osc.frequency.exponentialRampToValueAtTime(end,t+length*.55);
      amp.gain.setValueAtTime(.0001,t);
      amp.gain.exponentialRampToValueAtTime(gain,t+.006);
      amp.gain.exponentialRampToValueAtTime(.0001,t+length);
      osc.connect(amp).connect(bus);
      osc.start(t);osc.stop(t+length+.015);
    }
    const f=220*2**(scale[Math.min(rank,scale.length-1)]/12);
    if(kind==='death'){tone(270,63,.24,.16,'triangle');return}
    if(kind==='snap'){tone(128,68,.14,.2);return}
    if(kind==='attach'){tone(1350,830,.065,.09,'triangle');return}
    if(kind==='cash'||kind==='final'){
      const base=kind==='cash'?440:330;
      for(const interval of [1,1.25,1.5,2])tone(base*interval,base*interval,.38+.23*force,.068,'triangle');
      tone(146,48,.34,.25);
      tone(base*3,base*3,.52,.045);
      return;
    }
    tone(f*1.035,f,.22,.12,'triangle');
    tone(f*2,f*2,.175,.045);
    if(kind==='boost'||kind==='return'){
      tone(f*1.5,f*1.5,.26,.09);
      tone(148,60,.22,.18);
    }
  }
  return {quiet,hit};
}
// The key sound of the keycap board. on() = may it play now. grid.js still has its own copy, bound to its own switch.
export function keySound(on){
  let audio,noise;
  return (step,loud=1)=>{
    if(!on()||!window.AudioContext)return;
    if(!audio){
      audio=new AudioContext();noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.045),audio.sampleRate);
      const samples=noise.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    if(audio.state==='suspended')audio.resume();
    const t=audio.currentTime,osc=audio.createOscillator(),click=audio.createBufferSource(),filter=audio.createBiquadFilter(),vol=audio.createGain(),f=185*2**(step/12);
    click.buffer=noise;filter.frequency.value=1350;click.connect(filter).connect(vol);
    osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(f*.6,t+.08);
    vol.gain.setValueAtTime(.001,t);vol.gain.exponentialRampToValueAtTime(.18*loud,t+.003);vol.gain.exponentialRampToValueAtTime(.001,t+.095);
    osc.connect(vol).connect(audio.destination);click.start(t);osc.start(t);osc.stop(t+.1);
    return audio;
  };
}
