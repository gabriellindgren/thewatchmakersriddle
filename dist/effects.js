// Linear gain per recording. Keep the clock and room below the chapter score.
const room={'clock-ticking':.055,'workshop-ambience':.46,candle:.32};
const actions={
  'dial-turn':.56,'dial-unlock':.28,slider:.26,'drawer-open':1,
  'key-pickup':1.65,'key-insert':.8,'key-turn':.82,'lid-open':.51,
  'letter-open':.8,'letter-close':.58,'mechanism-fail':.43,discovery:.32,button:.14
};

export function createEffects(context,output){
  const clips=new Map(), active=new Set();
  let enabled=false, generation=0;
  async function load(name){
    const response=await fetch(new URL('sounds/'+name+'.mp3',import.meta.url));
    if(!response.ok)throw Error(name);
    return context.decodeAudioData(await response.arrayBuffer());
  }
  function clip(name){
    if(!clips.has(name))clips.set(name,load(name).catch(error=>{
      clips.delete(name);
      console.warn('Sound unavailable',name,error);
    }));
    return clips.get(name);
  }
  // A late click feels broken, so have this one ready.
  clip('button');
  function play(name,delay=0,volume=1){
    if(!enabled)return;
    const token=generation, start=context.currentTime+delay;
    clip(name).then(buffer=>{
      if(!buffer||token!==generation)return;
      const source=context.createBufferSource(), gain=context.createGain();
      source.buffer=buffer;
      source.loop=Object.hasOwn(room,name);
      const at=Math.max(start,context.currentTime);
      if(source.loop){
        gain.gain.setValueAtTime(0,at);
        gain.gain.linearRampToValueAtTime(room[name],at+.45);
      }else gain.gain.value=actions[name]*volume;
      source.connect(gain).connect(output);
      const voice={source,gain};
      active.add(voice);
      source.onended=()=>{active.delete(voice);source.disconnect();gain.disconnect()};
      source.start(at);
    });
  }
  function setEnabled(value){
    if(enabled===value)return;
    enabled=value;
    generation++;
    const now=context.currentTime;
    for(const {source,gain} of active){
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0,now,.012);
      source.stop(now+.07);
    }
    active.clear();
    if(enabled)Object.keys(room).forEach(name=>play(name));
  }
  return {play,setEnabled};
}
