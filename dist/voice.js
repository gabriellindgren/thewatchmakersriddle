// One letter is read at a time. Its recording loads when the letter is first played.
export function createVoice(context,output,onChange,onSpeak){
  let name=null,clip=null,request=null,current=null,offset=0;
  async function load(file){
    const response=await fetch(new URL('voice/'+file+'.mp3',import.meta.url));
    if(!response.ok)throw Error(file);
    return context.decodeAudioData(await response.arrayBuffer());
  }
  function halt(){
    request=null;
    if(!current)return;
    const {source,gain,startedAt}=current,now=context.currentTime;
    current=null;
    offset+=Math.max(0,now-startedAt);
    source.onended=()=>gain.disconnect();
    gain.gain.setTargetAtTime(0,now,.012);
    source.stop(now+.07);
  }
  function begin(buffer,delay){
    const source=context.createBufferSource(),gain=context.createGain();
    const startedAt=context.currentTime+delay;
    source.buffer=buffer;
    source.connect(gain).connect(output);
    source.onended=()=>{
      gain.disconnect();
      current=request=null;
      offset=0;
      onChange();
    };
    source.start(startedAt,offset);
    const reading=current={source,gain,startedAt};
    // A letter closed before he speaks has not been heard.
    setTimeout(()=>{
      if(current===reading&&context.state==='running')onSpeak(name);
    },delay*1000+50);
  }
  return {
    get playing(){return Boolean(request)},
    select(next){
      if(next===name)return;
      halt();
      name=next;
      clip=null;
      offset=0;
    },
    async play(delay=0){
      if(!name||request)return;
      const mine=request={};
      onChange();
      try{
        clip??=load(name);
        const buffer=await clip;
        if(request===mine)begin(buffer,delay);
      }catch(error){
        console.warn('Voice unavailable',error);
        if(request!==mine)return;
        request=clip=null;
        onChange();
      }
    },
    pause(){
      if(!request)return;
      halt();
      onChange();
    },
    replay(){
      halt();
      offset=0;
      return this.play();
    }
  };
}
