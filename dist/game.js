import {createScore} from './music.js';
import {createPinchTracker} from './pinch.js';
import {cases,playMechanism} from './mechanisms.js';
import {interactionSurface, orbit, pick, previewSlider, resetZoom, setChapterAppearance, sliderPositions, showView, syncBox, zoom} from './box.js';
import {caseDetails, chapters, markNames as names, marks, notches, turns} from './chapters.js';
import * as campaignRules from './campaign.js';

const $=(selector)=>document.querySelector(selector);
const canvas=interactionSurface;
const playfield=$('.playfield');
const cameraKeys=$('#camera-keys');
const originalCameraKeys=cameraKeys.textContent;
const dialog=$('#panel');
const status=$('#status');

let campaign;
try{campaign=campaignRules.readCampaign(window.localStorage)}catch{campaign=campaignRules.newCampaign()}
let state=campaign.levels[campaign.current];
let chapter=chapters[campaign.current];
let recipe=cases[campaign.current];
let view=state.open?'open':'overview';
let feedback='';
let hintCounts=[0,0,0];
let audio=null;
let ambient=null;
let updateScore;
const syncMusic=()=>updateScore?.(campaign.current,!muted&&!document.hidden);
document.addEventListener('visibilitychange',syncMusic);
let muted=true;
let keyBusy=false;
let insertedAt=0;
setChapterAppearance(chapter,campaign.current);
syncBox(state,true);
showView(view);

const chapterNumber=(index)=>String(index+1).padStart(2,'0');
const chapterLabel=()=> 'BOX '+chapterNumber(campaign.current)+' OF '+chapters.length;

function persist(){
  try{localStorage.setItem(campaignRules.storageKey,JSON.stringify(campaign))}catch{}
}
function save(){
  syncBox(state);
  persist();
  render();
}
function icon(name){return '<svg aria-hidden="true"><use href="#'+name+'"/></svg>'}
function button(label,callback,{secondary=false,glyph='',title=''}={}){
  const element=document.createElement('button');
  element.type='button';
  element.className='action'+(secondary?' secondary':'');
  if (title)element.setAttribute('aria-label',title);
  if(glyph)element.innerHTML=icon(glyph);
  element.append(document.createTextNode(label));
  element.onclick=callback;
  return element;
}
function render(){
  playfield.setAttribute('aria-label',recipe?'Interactive 3D puzzle box with '+recipe.title.toLowerCase():'Interactive 3D walnut puzzle box');
  cameraKeys.textContent=recipe?'Use the arrow keys to look around. Press Enter to inspect the mechanism or Home for the workbench. Use plus and minus to zoom.':originalCameraKeys;
  $('#chapter-count').textContent='Box '+['I','II','III','IV','V','VI','VII','VIII','IX','X'][campaign.current];
  $('#chapter-title').textContent=chapter.title;
  $('#arrival').textContent=chapter.arrival;
  $('#note-label').textContent=caseDetails[campaign.current].note;
  $('.inventory').hidden=Boolean(recipe)||!state.key;
  $('#bench-key span').textContent=state.inserted?'Key in lock':'Brass key';
  $('.inventory-label').textContent=state.inserted?'ON THE LID':'ON THE BENCH';
  $('#hint').hidden=state.open;
  // Announce physical changes without giving away the next move.
  status.textContent=state.open?'The box opens.':feedback;
}
function useMechanism(index){
  if(!recipe||state.open)return;
  const message=playMechanism(recipe,state.mechanism,index);
  if(!message)return;
  feedback=message;
  if(recipe.type==='whistle')bellowsSound(index===1);
  else clickSound(115+index*43);
  if(state.mechanism.open){
    state.open=true;state.key=true;state.seal=3;
    const next=campaign.current+1;
    if(next===campaign.levels.length&&next<chapters.length)campaign.levels.push(campaignRules.newPuzzle());
    feedback='';
    chime(true);
  }
  save();
}
function bellowsSound(long){
  if(!audio||muted)return;
  const duration=long?.38:.12;
  const rate=audio.sampleRate;
  const buffer=audio.createBuffer(1,Math.ceil(rate*duration),rate);
  const samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++){
    const t=i/rate,fade=Math.sin(Math.PI*t/duration);
    samples[i]=(Math.sin(t*630*Math.PI*2)*.08+(Math.random()-.5)*.11)*fade;
  }
  const source=audio.createBufferSource();
  const filter=audio.createBiquadFilter();
  filter.type='lowpass';filter.frequency.value=1800;
  source.buffer=buffer;source.connect(filter).connect(audio.destination);source.start();
}
function switchView(next){
  feedback='';
  view=next;
  showView(next);
  render();
}
function turnDial(i){
  if(!campaignRules.dial(state,chapter,i))return;
  feedback='Dial '+(i+1)+' · '+names[state.dials[i]];
  clickSound(155+i*29);
  if(state.seal===1){
    feedback='The dials click into place.';
    chime();
  }
  save();
}
function drawerReleased(){
  feedback='The drawer opens.';
  chime();
}
function moveSlider(index){
  if(index===state.slide||!campaignRules.move(state,chapter,index))return;
  clickSound(108+state.slide*32);
  feedback='Catch at '+notches[index]+'.';
  if(state.seal===2)drawerReleased();
  save();
}
function takeKey(){
  if(!campaignRules.takeKey(state))return;
  feedback='Brass key collected.';
  clickSound(410);
  save();
}
function openBox(direction){
  if(keyBusy||!state.key||state.open)return;
  if(!state.inserted){
    state.inserted=true;
    feedback='Key inserted.';
    insertedAt=performance.now();
    clickSound(420);
    save();
    return;
  }
  keyBusy=true;
  const puzzle=state;
  const remaining=420-(performance.now()-insertedAt);
  if(remaining>0){
    setTimeout(()=>{keyBusy=false;if(state===puzzle)openBox(direction)},remaining+1);
    return;
  }
  const turning={...state,turning:true};
  clickSound(180);
  syncBox(turning);
  setTimeout(()=>{
    keyBusy=false;

    if(state===puzzle)finishTurn(direction);
  },520);
}
function finishTurn(direction){
  const result=campaignRules.keyTurn(state,chapter,direction);
  if(!result)return;
  if(result==='open'){
    const next=campaign.current+1;
    if(next===campaign.levels.length&&next<chapters.length)campaign.levels.push(campaignRules.newPuzzle());
    feedback='';
    chime(true);
  }else{
    clickSound(result==='miss'?79:275);
    feedback=result==='miss'?'The key springs back to its starting position.':'The key catches.';
  }
  save();
}
function displayPanel(kicker,title,paragraphs,controls=[],kind='paper'){
  dialog.dataset.kind=kind;
  dialog.scrollTop=0;
  $('#panel-kicker').textContent=kicker;
  $('#panel-title').textContent=title;
  $('#panel-text').replaceChildren(...paragraphs.map(([content,cls])=>{
    const p=document.createElement('p');
    p.textContent=content;
    if(cls)p.className=cls;
    return p;
  }));
  $('#panel-actions').replaceChildren(...controls);
  if(!dialog.open)dialog.showModal();
  else $('.close').focus({preventScroll:true});
}
function closeAnd(next){
  return ()=>{dialog.close();next()};
}
function chapterIntro(){
  displayPanel(chapterLabel(),chapter.title,[[chapter.arrival]],[
    button('Read the note',letter,{glyph:'note'}),
    button('Back to the box',()=>dialog.close(),{secondary:true})
  ],'paper');
}
function letter(){
  displayPanel('',caseDetails[campaign.current].note,[
    ['My dear,','salutation'],
    [recipe?.note??chapter.note,'hand'],
    ['With love,','signoff'],
    ['Father','signature']
  ],[],'letter');
}
function engraving(){
  feedback='';state.rubbing=true;persist();render();
  const rubbing=chapter.stamp.length?[[chapter.stamp.map(n=>marks[n]).join('    '),'mark-stamp'],[chapter.stamp.map(n=>names[n]).join(' · '),'mark-reading']]:[];
  displayPanel('BRASS RUBBING',caseDetails[campaign.current].engraving,[...rubbing,[chapter.plate]],[
    button('Back to the box',()=>dialog.close()),
    button('Read the note',letter,{secondary:true})
  ],'rubbing');
}
function ending(){
  const hasNext=campaign.current<chapters.length-1;
  displayPanel(hasNext?'BOX UNLOCKED':'FINAL CHAPTER COMPLETE',chapter.object,[
    [chapter.discovery],
    [chapter.letter,'verse']
  ],[
    hasNext?button('Continue to chapter '+chapterNumber(campaign.current+1),()=>loadChapter(campaign.current+1,true),{glyph:'note'}):button('Open the journal',journal,{glyph:'note'}),
    button('Back to the box',()=>dialog.close(),{secondary:true})
  ],'paper');
}
function loadChapter(index,showStory=false){
  if(!campaignRules.chooseChapter(campaign,index))return;
  if(dialog.open)dialog.close();
  syncMusic();
  state=campaign.levels[index];
  chapter=chapters[index];
  recipe=cases[index];
  hintCounts=[0,0,0];
  setChapterAppearance(chapter,index);
  syncBox(state,true);
  switchView(state.open?'open':'overview');
  persist();
  if(showStory)chapterIntro();
}
function journal(){
  const completed=campaign.levels.filter(level=>level.open).length;
  displayPanel('WORKSHOP JOURNAL','A cabinet of ten boxes',[
    [completed+' of '+chapters.length+' chapters solved.']
  ],[button('Read current note',letter,{glyph:'note',secondary:true})]);
  const list=document.createElement('ol');
  list.className='journal-list';
  const unlockNext=campaign.levels.at(-1)?.open;
  chapters.forEach((entry,index)=>{
    const row=document.createElement('li');
    const visited=campaign.levels[index];
    const available=Boolean(visited)||(unlockNext&&index===campaign.levels.length);
    const title=document.createElement('span');
    title.textContent=available?entry.title:'Sealed chapter';
    const number=document.createElement('span');
    number.className='journal-number';
    number.textContent=chapterNumber(index);
    const detail=document.createElement('span');
    detail.className='journal-state';
    detail.textContent=visited?.open?'Solved':index===campaign.current?'Current':available?'Ready':'Locked';
    const item=document.createElement(available?'button':'div');
    if(available){
      item.type='button';
      item.onclick=()=>loadChapter(index,!visited);
      if(index===campaign.current)item.setAttribute('aria-current','step');
    }
    item.append(number,title,detail);
    row.append(item);
    list.append(row);
  });
  $('#panel-text').append(list);
}
function hint(){
  if(state.open)return;
  if(recipe){
    const first=hintCounts[0]++===0;
    displayPanel(chapterLabel()+' · HINT',recipe.title,[[first?recipe.tip:recipe.hint]],[
      button('Back to the box',()=>dialog.close()),
      ...(first?[button('Show solution',hint,{secondary:true})]:[])
    ]);
    return;
  }
  const hints=[
    [['The signature',chapter.nudge],['The celestial dials','From left to right, set the upper marks to '+chapter.dials.map(n=>names[n]).join(', ')+'.']],
    [['The brass tongue','The last line of the note refers to the notches. '+(chapter.simple?'Slide the tongue to its destination.':'Press the latch once at each stop, including each repeated stop.')],
     ['The drawer route',chapter.simple?'Set the slider to IV.':'Register these notches in order. '+chapter.path.map(n=>notches[n]).join(' · ')+'.']],
    state.key&&chapter.heart?
      [['The heart lock','The watchmaker’s note tells you which ways to turn the key.'],['The key turns','Turn the key in this order. '+chapter.heart.map(direction=>turns[direction]).join(' · ')+'.']]:
      [['The heart lock',state.key?'Inspect the circular plate on top. Turn the brass key in its center.':'Take the brass key from the open drawer, then inspect the lid.']]
  ];
  const group=hints[state.seal];
  const index=Math.min(hintCounts[state.seal]++,group.length-1);
  const [title,message]=group[index];
  displayPanel(chapterLabel()+' · HINT',title,[[message]],[button('Back to the box',()=>dialog.close()),...(index<group.length-1?[button('Another hint',hint,{secondary:true})]:[])]);
}
function restart(){
  displayPanel(chapterLabel(),'Reset this puzzle?',[
    ['This returns the current box to its starting position.']
  ],[button('Reset puzzle',closeAnd(()=>{
    state=campaignRules.newPuzzle();
    campaign.levels[campaign.current]=state;
    hintCounts=[0,0,0];
    syncBox(state,true);
    switchView('overview');
    save();
  })),button('Keep playing',()=>dialog.close(),{secondary:true})]);
}
let clickImpulse=null;
let clock=null;
function clickSound(frequency=240,volume=1){
  if(muted||!audio||!clickImpulse)return;
  const t=audio.currentTime;
  const strike=audio.createBufferSource(), tone=audio.createOscillator();
  const resonator=audio.createBiquadFilter(), level=audio.createGain(), ring=audio.createGain();
  strike.buffer=clickImpulse;
  resonator.type='bandpass';resonator.frequency.value=frequency*7;resonator.Q.value=.75;
  tone.type='sine';tone.frequency.value=frequency*4.8;
  level.gain.setValueAtTime(.32*volume,t);
  level.gain.exponentialRampToValueAtTime(.0008,t+.10);
  ring.gain.setValueAtTime(.045*volume,t);
  ring.gain.exponentialRampToValueAtTime(.0008,t+.125);
  strike.connect(resonator).connect(level).connect(audio.destination);
  tone.connect(ring).connect(audio.destination);
  strike.start(t);tone.start(t);tone.stop(t+.13);
}
function chime(done=false){
  if(muted)return;
  const catchSounds=done?[[0,84],[100,156],[205,69]]:[[0,124],[74,87]];
  catchSounds.forEach(([delay,pitch])=>setTimeout(()=>clickSound(pitch,.85),delay));
}
async function toggleSound(){
  if(!audio){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio){
      $('#audio').disabled=true;
      return;
    }
    audio=new Audio();
    updateScore=createScore(audio);
    clickImpulse=audio.createBuffer(1,Math.floor(audio.sampleRate*.12),audio.sampleRate);
    const impulse=clickImpulse.getChannelData(0);
    for(let i=0;i<impulse.length;i++){
      const time=i/audio.sampleRate;
      const response=Math.exp(-time*140)+.21*Math.exp(-Math.abs(time-.014)*360);
      impulse[i]=(Math.random()*2-1)*response;
    }
    const length=audio.sampleRate*3;
    const buffer=audio.createBuffer(1,length,audio.sampleRate);
    const channel=buffer.getChannelData(0);
    let sample=0;
    for(let i=0;i<length;i++){
      sample=(sample+(Math.random()*2-1)*.025)/1.025;
      channel[i]=sample*2.7;
    }
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter();
    ambient=audio.createGain();
    filter.type='lowpass';filter.frequency.value=310;ambient.gain.value=0;
    source.buffer=buffer;source.loop=true;
    source.connect(filter).connect(ambient).connect(audio.destination);source.start();
  }
  muted=!muted;
  const resume=audio.resume();
  syncMusic();
  try{await resume}catch{muted=true;syncMusic()}
  ambient.gain.setTargetAtTime(muted?0:.035,audio.currentTime,.12);
  $('#audio').innerHTML=icon(muted?'muted':'sound');
  $('#audio').title=muted?'Unmute sound':'Mute sound';
  $('#audio').setAttribute('aria-label',$('#audio').title);
  clearInterval(clock);
  if(!muted){
    clickSound(220,.65);
    let beats=0;
    clock=setInterval(()=>clickSound(beats++%2?175:205,.21),995);
  }
}
function canUse(hit){
  if(!hit)return false;
  if(state.open)return hit.type==='artifact';
  if(recipe)return hit.type==='mechanism'&&hit.index>=0;
  switch(hit.type){
    case 'plaque':return true;
    case 'dial':return state.seal===0;
    case 'slider':case 'notch':return state.seal===1;
    case 'key':return state.seal===2&&!state.key;
    case 'lock':return state.key;
    default:return false;
  }
}
function actOn(hit){
  if(!canUse(hit))return;
  switch(hit.type){
    case 'artifact':return ending();
    case 'mechanism':return useMechanism(hit.index);
    case 'plaque':return engraving();
    case 'dial':return turnDial(hit.index);
    case 'notch':return moveSlider(hit.index);
    case 'key':return takeKey();
    case 'lock':return openBox();
  }
}

const pinch=createPinchTracker(zoom);
let drag=null;

function cancelDrag(){
  drag=null;
  previewSlider(null);
  canvas.style.cursor='grab';
}
canvas.addEventListener('pointerdown',event=>{
  if(event.pointerType==='touch'){
    canvas.setPointerCapture(event.pointerId);
    if(pinch.add(event)){
      cancelDrag();
      return;
    }
  }else if(!event.isPrimary||event.button!==0){
    return;
  }
  if(drag)return;
  const hit=pick(event.clientX,event.clientY);
  const rail=hit?.type==='slider'&&canUse(hit)?sliderPositions():null;
  const wheel=hit?.type==='dial'&&canUse(hit);
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,moved:false,hit,rail,wheel,notch:state.slide,initialNotch:state.slide};
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove',event=>{
  if(event.pointerType==='touch'&&pinch.move(event))return;
  if(!drag){
    if(event.pointerType==='mouse')canvas.style.cursor=canUse(pick(event.clientX,event.clientY))?'pointer':'grab';
    return;
  }
  if(event.pointerId!==drag.id)return;
  const dx=event.clientX-drag.startX;
  if(Math.hypot(dx,event.clientY-drag.startY)>5)drag.moved=true;
  if(drag.moved){
    if(drag.rail){
      const origin=drag.rail[drag.initialNotch];
      const distance=point=>Math.hypot(point.x-origin.x-dx,point.y-origin.y-(event.clientY-drag.startY));
      const closest=drag.rail.reduce((best,value,index)=>distance(value)<distance(drag.rail[best])?index:best,0);
      if(closest!==drag.notch){
        drag.notch=closest;
        previewSlider(closest);
        clickSound(108+closest*32,.42);
      }
    }else if(!drag.wheel){
      orbitView(event.clientX-drag.x,event.clientY-drag.y);
    }
    canvas.style.cursor='grabbing';
  }
  drag.x=event.clientX;drag.y=event.clientY;
});
canvas.addEventListener('pointerup',event=>{
  const consumed=pinch.remove(event.pointerId);
  const finished=drag?.id===event.pointerId?drag:null;
  if(finished)cancelDrag();
  if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
  if(consumed||!finished)return;
  if(!finished.moved)actOn(finished.hit);
  else if(finished.rail)moveSlider(finished.notch);
  else if(finished.wheel)actOn(finished.hit);
});
function abandonPointer(event){
  pinch.remove(event.pointerId);
  if(drag?.id===event.pointerId)cancelDrag();
}
canvas.addEventListener('pointercancel',abandonPointer);
canvas.addEventListener('lostpointercapture',abandonPointer);
canvas.addEventListener('wheel',event=>{
  event.preventDefault();
  const units=event.deltaMode===1?16:event.deltaMode===2?canvas.clientHeight:1;
  zoom(Math.exp(Math.max(-.35,Math.min(.35,-event.deltaY*units*.0016))));
},{passive:false});
function orbitView(dx,dy){
  orbit(dx,dy);
  if(feedback||view!=='overview'){
    view='overview';
    feedback='';
    render();
  }
}
canvas.addEventListener('keydown',event=>{
  const moves={ArrowLeft:[20,0],ArrowRight:[-20,0],ArrowUp:[0,20],ArrowDown:[0,-20]};
  const angles={1:'front',2:'right',3:'back',4:'top',Home:'overview'};
  if(moves[event.key]){
    event.preventDefault();
    orbitView(...moves[event.key]);
  }
  if(angles[event.key]){
    event.preventDefault();
    switchView(recipe&&event.key!=='Home'?recipe.layout:angles[event.key]);
  }
  if(event.key==='+'||event.key==='='||event.key==='-'){
    event.preventDefault();
    zoom(event.key==='-'?1/1.18:1.18);
  }
  if(event.key==='0')resetZoom();
  if(recipe&&event.key==='Enter'){event.preventDefault();switchView(recipe.layout)}
});
const sidebar=$('#case-notes');
const sidebarToggle=$('#sidebar-toggle');
function showSidebar(visible){
  sidebar.hidden=!visible;
  sidebar.parentElement.classList.toggle('ledger-hidden',!visible);
  sidebarToggle.setAttribute('aria-expanded',String(visible));
  const label=visible?'Hide case notes':'Show case notes';
  sidebarToggle.setAttribute('aria-label',label);
  sidebarToggle.title=label;
}
try{showSidebar(localStorage.getItem('watchmaker-show-notes')!=='false')}catch{showSidebar(true)}
sidebarToggle.onclick=()=>{
  const visible=sidebar.hidden;
  showSidebar(visible);
  try{localStorage.setItem('watchmaker-show-notes',String(visible))}catch{}
};
$('#letter').onclick=letter;
$('#audio').onclick=toggleSound;
$('#fullscreen').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await $('#workshop').requestFullscreen();
  }catch{}
};
if(!document.fullscreenEnabled||!$('#workshop').requestFullscreen)$('#fullscreen').hidden=true;
document.addEventListener('fullscreenchange',()=>{
  const title=document.fullscreenElement?'Exit fullscreen':'Fullscreen';
  $('#fullscreen').title=title;
  $('#fullscreen').setAttribute('aria-label',title);
});
$('#hint').onclick=hint;
$('#journal').onclick=journal;
$('#restart').onclick=restart;
dialog.addEventListener('click',event=>{if(event.target===dialog||dialog.dataset.kind==='letter')dialog.close()});
render();
