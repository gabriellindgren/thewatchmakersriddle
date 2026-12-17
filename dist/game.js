import {createEffects} from './effects.js';
import {createScore} from './music.js';
import {createPinchTracker} from './pinch.js';
import {cases,collectTile,needsTile,secondaryReady,playMechanism,rearLock,turnPawl} from './mechanisms.js';
import {boardCenters, interactionSurface, orbit, pick, pressFitting, previewSlider, resetZoom, setChapterAppearance, sliderPositions, showView, syncBox, strikeLock, tugCatch, wheelGesture, zoom} from './box.js';
import {caseDetails, chapters, markNames as names, marks, notches, turns} from './chapters.js';
import * as campaignRules from './campaign.js';

const $=(selector)=>document.querySelector(selector);
const canvas=interactionSurface;
const playfield=$('.playfield');
const cameraKeys=$('#camera-keys');
const originalCameraKeys=cameraKeys.textContent;
const dialog=$('#panel');
const status=$('#status');

const choiceKey='watchmaker-saving';
const notesKey='watchmaker-show-notes';
const saveKeys=[campaignRules.storageKey,'hollow-lock-campaign-v2','hollow-lock-save-v1',notesKey];
let saving=null;
try{saving=localStorage.getItem(choiceKey)}catch{}
let campaign=campaignRules.newCampaign();
if(saving==='on')campaign=campaignRules.readCampaign(localStorage);
let unsaved=false;
let state=campaign.levels[campaign.current];
let chapter=chapters[campaign.current];
let recipe=cases[campaign.current];
let view=state.open?'open':'overview';
let feedback='';
let hintCounts=[0,0,0];
let audio=null;
let effects;
const sound=(...args)=>effects?.play(...args);
let updateScore;
function syncAudio(){
  const enabled=!muted&&!document.hidden;
  effects?.setEnabled(enabled);
  updateScore?.(campaign.current,enabled);
}
document.addEventListener('visibilitychange',syncAudio);
let muted=false;
let keyBusy=false;
let insertedAt=0;
setChapterAppearance(chapter,campaign.current);
syncBox(state,true);
showView(view);

const chapterNumber=(index)=>String(index+1).padStart(2,'0');
const chapterLabel=()=> 'BOX '+chapterNumber(campaign.current)+' OF '+chapters.length;

function persist(){
  unsaved=true;
  if(saving!=='on')return;
  try{
    if(localStorage.getItem(choiceKey)!=='on')return;
    localStorage.setItem(campaignRules.storageKey,JSON.stringify(campaign));
    unsaved=false;
  }catch{storageError()}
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
function useMechanism(index,direction=1){
  if(!recipe||state.open)return;
  const message=playMechanism(recipe,state.mechanism,index,direction);
  if(!message)return;
  pressFitting(index);
  feedback=message;
  if(recipe.type==='whistle')bellowsSound(index===1);
  const {type}=recipe, {entered,open,values}=state.mechanism;
  const rejected=!open&&(
    (['route','whistle'].includes(type)||type==='cipher'&&index>0)&&!entered.length||
    type==='crank'&&index===3&&(!values[0]||!entered.length)||
    type==='pins'&&index===3||
    ['ticket','clock'].includes(type)&&index===2
  );
  if(rejected)sound('mechanism-fail',type==='whistle'?.38:0);
  else if(type!=='whistle'){
    const turns=['ticket','clock','mirror'].includes(type)||type==='cipher'&&index===0||type==='crank'&&index===3;
    sound(turns?'dial-turn':'slider');
  }
  if(state.mechanism.open)sound(rearLock(recipe).mount==='drawer'?'drawer-open':'dial-unlock');
  save();
}
function usePawl(index,direction=1){
  if(!turnPawl(recipe,state.mechanism,index,direction))return;
  strikeLock(index);
  if(recipe.type==='whistle')bellowsSound(false,440+index*110);
  else sound(['route','pins','ticket','tokens','crank','cipher'].includes(recipe.type)?'slider':'dial-turn');
  feedback='';
  save();
}
function pullCatch(){
  if(!campaignRules.releaseRear(campaign)){
    tugCatch();
    feedback='The catch springs back.';
    render();
    sound('mechanism-fail');
    return;
  }
  feedback='';
  sound('lid-open');
  sound('discovery',1.65);
  save();
}
function bellowsSound(long,pitch=630){
  if(!audio||muted)return;
  const duration=long?.38:.12;
  const rate=audio.sampleRate;
  const buffer=audio.createBuffer(1,Math.ceil(rate*duration),rate);
  const samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++){
    const t=i/rate,fade=Math.sin(Math.PI*t/duration);
    samples[i]=(Math.sin(t*pitch*Math.PI*2)*.08+(Math.random()-.5)*.11)*fade;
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
function turnDial(i,direction=1){
  if(!campaignRules.dial(state,chapter,i,direction))return;
  feedback='Dial '+(i+1)+' · '+names[state.dials[i]];
  sound('dial-turn');
  if(state.seal===1){
    feedback='A tray slides out.';
    sound('drawer-open',.35);
    sound('dial-unlock',.12);
  }
  save();
}
function drawerReleased(){
  feedback='The drawer opens.';
  sound('drawer-open');
}
function moveSlider(index,previewed=false){
  if(index===state.slide||!campaignRules.move(state,chapter,index))return;
  if(!previewed)sound('slider');
  feedback='Catch at '+notches[index]+'.';
  if(state.seal===2)drawerReleased();
  save();
}
function takeKey(){
  if(!campaignRules.takeKey(state))return;
  feedback='Brass key collected.';
  sound('key-pickup');
  save();
}
function openBox(direction){
  if(keyBusy||!state.key||state.open)return;
  if(!state.inserted){
    state.inserted=true;
    feedback='Key inserted.';
    insertedAt=performance.now();
    sound('key-insert');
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
  sound('key-turn');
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
    sound('lid-open');
    sound('discovery',1.65);
  }else{
    if(result==='miss')sound('mechanism-fail');
    feedback=result==='miss'?'The key springs back to its starting position.':'The key catches.';
  }
  save();
}
function displayPanel(kicker,title,paragraphs,controls=[],kind='paper'){
  $('#panel-text').classList.remove('privacy-text');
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
dialog.addEventListener('close',()=>{
  if(dialog.dataset.kind==='letter')sound('letter-close');
});
function letter(){
  sound('letter-open');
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
  syncAudio();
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
  if(recipe&&state.mechanism.open){
    const message=needsTile(recipe,state.mechanism)
      ?'The far bank is on the other side of the case. A piece of the river print is resting there.'
      :rearLock(recipe).tip;
    displayPanel(chapterLabel()+' · HINT','The second lock',[[message]],[button('Back to the box',()=>dialog.close())]);
    return;
  }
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
    [['The counting tray','The dials released something on the side opposite the slider.'],
     ['The brass tongue','Count the pieces with the same mark, then compare that number with the notches.']],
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
function startSound(){
  if(muted||document.hidden)return;
  if(!audio){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio){
      $('#audio').disabled=true;
      return;
    }
    audio=new Audio();
    updateScore=createScore(audio);
    effects=createEffects(audio);
  }
  if(audio.state!=='running')audio.resume().catch(()=>{});
  syncAudio();
}
function unlockSound(event){
  if(event.target.closest?.('#audio')||muted)return;
  if(event.type==='pointerdown'&&event.pointerType!=='mouse')return;
  startSound();
  if(audio?.state==='running'){
    for(const type of soundGestures)document.removeEventListener(type,unlockSound,true);
  }
}
function toggleSound(){
  muted=!muted;
  if(muted)syncAudio();
  else startSound();
  $('#audio').innerHTML=icon(muted?'muted':'sound');
  $('#audio').title=muted?'Unmute sound':'Mute sound';
  $('#audio').setAttribute('aria-label',$('#audio').title);
}
function canUse(hit){
  if(!hit)return false;
  if(state.open)return hit.type==='artifact';
  if(recipe){
    if(hit.type==='tile')return needsTile(recipe,state.mechanism);
    if(hit.type==='mechanism')return !state.mechanism.open;
    return ['pawl','catch'].includes(hit.type)&&secondaryReady(recipe,state.mechanism);
  }
  switch(hit.type){
    case 'plaque':return true;
    case 'dial':return state.seal===0;
    case 'slider':case 'notch':return state.seal===1;
    case 'key':return state.seal===2&&!state.key;
    case 'lock':return state.key;
    default:return false;
  }
}
function actOn(hit,direction=1){
  if(!canUse(hit))return;
  switch(hit.type){
    case 'artifact':return ending();
    case 'mechanism':return useMechanism(hit.index,direction);
    case 'tile':
      if(collectTile(recipe,state.mechanism)){
        sound('key-pickup');
        sound('dial-unlock',.25);
        save();
      }
      return;
    case 'pawl':return usePawl(hit.index,direction);
    case 'catch':return pullCatch();
    case 'plaque':return engraving();
    case 'dial':return turnDial(hit.index,direction);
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
  const initialNotch=state.slide;
  const wheel=canUse(hit)?wheelGesture(hit):null;
  const tile=hit?.type==='mechanism'&&recipe?.type==='tokens'&&canUse(hit);
  const board=hit?.type==='pawl'&&canUse(hit)&&['route','crank','tokens'].includes(recipe.type)
    ?boardCenters():null;
  drag={board,id:event.pointerId,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,moved:false,hit,rail,wheel,tile,travel:0,turns:0,notch:initialNotch,initialNotch};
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
        sound('slider',0,.6);
      }
    }else if(drag.board){
      const a=state.mechanism.latches;
      const distance=p=>Math.hypot(p.x-event.clientX,p.y-event.clientY);
      const dest=drag.board.reduce((best,p,i)=>distance(p)<distance(drag.board[best])?i:best,0);
      if(recipe.type==='crank'){
        const last=a.at(-1),origin=drag.board[last];
        if(dest!==last&&distance(drag.board[dest])<distance(origin)*.65&&(!a.includes(dest)||dest===a.at(-2))){
          usePawl(dest);
        }
      }else if(!drag.turns&&dest===a.indexOf(recipe.type==='route'?8:0)&&dest!==drag.hit.index){
        actOn(drag.hit);drag.turns++;
      }
    }else if(drag.wheel){
      const {center,up,steps,sign,linear}=drag.wheel;
      const x=event.clientX-center.x,y=event.clientY-center.y;
      const a=drag.x-center.x,b=drag.y-center.y;
      const ux=up.x-center.x,uy=up.y-center.y;
      const radius=Math.max(12,Math.hypot(ux,uy));
      if(linear){
        drag.travel+=((x-a)*ux+(y-b)*uy)/radius/Math.max(12,radius*.62);
      }else if(Math.hypot(a,b)>5&&Math.hypot(x,y)>5){
        const angle=Math.atan2(a*y-b*x,a*x+b*y);
        if(Math.abs(angle)<2.8)drag.travel+=sign*angle*steps/(2*Math.PI);
      }
      while(Math.abs(drag.travel)>=.80&&canUse(drag.hit)){
        const dir=Math.sign(drag.travel);
        actOn(drag.hit,dir);
        drag.travel-=dir;drag.turns++;
      }
    }else if(!drag.tile){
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
  else if(finished.rail)moveSlider(finished.notch,true);
  else if(finished.wheel&&!finished.turns)actOn(finished.hit,finished.travel<-.08?-1:1);
  else if(finished.tile){
    const dest=pick(event.clientX,event.clientY);
    if(dest?.type==='mechanism'&&dest.index!==finished.hit.index){
      const selected=state.mechanism.selected;
      if(selected>=0&&selected!==finished.hit.index)useMechanism(selected);
      if(state.mechanism.selected<0)actOn(finished.hit);
      actOn(dest);
    }
  }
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
  const angles={1:'front',2:'right',3:'back',4:'top',5:'left',Home:'overview'};
  if(moves[event.key]){
    event.preventDefault();
    orbitView(...moves[event.key]);
  }
  if(angles[event.key]){
    event.preventDefault();
    switchView(angles[event.key]);
  }
  if(event.key==='+'||event.key==='='||event.key==='-'){
    event.preventDefault();
    zoom(event.key==='-'?1/1.18:1.18);
  }
  if(event.key==='0')resetZoom();
  if(recipe&&event.key==='Enter'){
    event.preventDefault();
    const mount=needsTile(recipe,state.mechanism)?'back':rearLock(recipe).mount;
    switchView(state.open?'open':!state.mechanism.open?recipe.layout:mount==='drawer'?'back':mount);
  }
});
const sidebar=$('#case-notes');
const sidebarToggle=$('#sidebar-toggle');
const workbenchLayout=sidebar.closest('.game');
// The phone layout puts the page above the box. Measure it only when its content changes.
new ResizeObserver(([entry])=>{
  workbenchLayout.style.setProperty('--notes-offset',entry.contentRect.height*.425+'px');
}).observe(sidebar.parentElement);
function showSidebar(visible){
  sidebar.inert=!visible;
  workbenchLayout.classList.toggle('ledger-hidden',!visible);
  sidebarToggle.setAttribute('aria-expanded',String(visible));
  const label=visible?'Hide case notes':'Show case notes';
  sidebarToggle.setAttribute('aria-label',label);
  sidebarToggle.title=label;
}
function restoreNotes(){
  try{showSidebar(localStorage.getItem(notesKey)!=='false')}catch{showSidebar(true)}
}
if(saving==='on')restoreNotes();
else showSidebar(true);
sidebarToggle.onclick=()=>{
  workbenchLayout.classList.add('notes-motion');
  const visible=sidebar.inert;
  showSidebar(visible);
  if(saving==='on'){
    try{localStorage.setItem(notesKey,String(visible))}catch{storageError()}
  }
};
function storageError(){
  saving='off';
  displayPanel('PRIVACY','Storage unavailable',[
    ['Your browser could not update site data. You can keep playing, but changes will not be saved in this tab.']
  ],[button('Keep playing',()=>dialog.close())]);
}
function chooseSaving(enabled,restore=false){
  try{
    localStorage.setItem(choiceKey,enabled?'on':'off');
    saving=enabled?'on':'off';
    dialog.close();
    if(!enabled)return;
    if(restore){
      campaign=campaignRules.readCampaign(localStorage);
      restoreNotes();
      loadChapter(campaign.current);
    }else{
      localStorage.setItem(notesKey,String(!sidebar.inert));
      persist();
    }
  }catch{storageError()}
}
function enableSaving(){
  if(!unsaved)return chooseSaving(true,true);
  try{
    if(!saveKeys.slice(0,-1).some(key=>localStorage.getItem(key)!==null))return chooseSaving(true);
  }catch{return storageError()}
  displayPanel('PRIVACY','Which game should you keep?',[
    ['This browser already has a saved game. Replacing it erases the old progress. Resuming it leaves your current game behind.']
  ],[button('Resume saved game',()=>chooseSaving(true,true)),button('Replace saved game',()=>chooseSaving(true))]);
}
function confirmErase(){
  displayPanel('PRIVACY','Erase saved game?',[
    ['This removes the saved game and notes setting from this browser. You can keep playing in this tab with saving off.']
  ],[button('Cancel',privacy),button('Erase saved game',()=>{
    try{
      localStorage.setItem(choiceKey,'off');
      saving='off';
      for(const key of saveKeys)localStorage.removeItem(key);
      unsaved=true;
      dialog.close();
    }catch{storageError()}
  })]);
}
function privacy(){
  const first=saving===null;
  const actions=saving==='on'?[button('Turn off saving',()=>chooseSaving(false))]:
    [button('Enable saving',enableSaving)];
  if(first)actions.push(button('Play without saving',()=>chooseSaving(false)));
  else actions.push(button('Erase saved game…',confirmErase));
  displayPanel(first?'WORKSHOP JOURNAL':'PRIVACY',first?'Save your place?':saving==='on'?'Saving is on':'Saving is off',[
    ['Return to the workshop where you left off. This browser can remember your progress and whether your notes are open.'],
    ['Your choice and any saves stay in this browser until cleared. You can change your choice or erase saves under Privacy.']
  ],actions);
  $('#panel-text').classList.add('privacy-text');
  const link=document.createElement('a');
  link.href='https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement';
  link.target='_blank';
  link.rel='noopener noreferrer';
  link.textContent='GitHub’s privacy policy';
  const notice=document.createElement('p');
  notice.append('Playing without saving leaves old saves untouched. The game uses local storage and has no cookies, ads or analytics. GitHub Pages logs IP addresses for security. ',link);
  if(first){
    const details=document.createElement('details');
    const summary=document.createElement('summary');
    summary.textContent='Privacy details';
    details.append(summary,notice);
    $('#panel-text').append(details);
  }else $('#panel-text').append(notice);
}
window.addEventListener('storage',event=>{
  if(event.key===null||event.key===choiceKey&&event.newValue!=='on')saving='off';
});
$('#privacy').onclick=privacy;
$('#letter').onclick=letter;
$('#audio').onclick=toggleSound;
// Some browsers require a trusted gesture before starting audible media.
const soundGestures=['pointerdown','pointerup','keydown','click'];
for(const type of soundGestures)document.addEventListener(type,unlockSound,true);
startSound();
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
if(saving===null)privacy();
