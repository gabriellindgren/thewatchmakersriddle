// Integrated loudness of the supplied recordings, measured before mixing.
const score=[
  {file:'workshop',lufs:-16},
  {file:'clockwork',lufs:-15.8},
  {file:'memories',lufs:-15.1},
  {file:'reconciliation',lufs:-14.4}
];
export const trackFor=index=>score[Math.floor(index/3)];

export function createScore(context){
  const players=new Map();
  let selected=null;
  function playerFor(track){
    if(players.has(track))return players.get(track);
    const media=document.createElement('audio');
    media.loop=true;
    media.preload='none';
    media.src=new URL('music/'+track.file+'.mp3',import.meta.url).href;
    const gain=context.createGain();
    gain.gain.value=0;
    context.createMediaElementSource(media).connect(gain).connect(context.destination);
    const player={media,gain:gain.gain,level:10**((-31-track.lufs)/20)};
    players.set(track,player);
    return player;
  }
  function fade(player,level,seconds){
    const now=context.currentTime;
    const {gain,media}=player;
    clearTimeout(player.pause);
    const current=gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(current,now);
    gain.linearRampToValueAtTime(level,now+seconds);
    if(!level)player.pause=setTimeout(()=>media.pause(),seconds*1000+30);
  }
  return function update(index,enabled){
    const next=enabled?playerFor(trackFor(index)):null;
    if(next===selected)return;
    selected=next;
    if(!next){
      for(const player of players.values())fade(player,0,.08);
      return;
    }
    clearTimeout(next.pause);
    // Keep the previous chapter audible until the next stream has started.
    next.media.play().then(()=>{
      if(selected!==next){
        if(!next.gain.value)next.media.pause();
        return;
      }
      let transition=false;
      for(const player of players.values()){
        if(player!==next&&!player.media.paused){
          fade(player,0,2.4);
          transition=true;
        }
      }
      fade(next,next.level,transition?2.4:.45);
    }).catch(error=>{
      if(selected!==next)return;
      selected=null;
      for(const player of players.values())fade(player,0,.25);
      console.warn('Music unavailable',error);
    });
  };
}
