import {createEffects} from './effects.js';
import {createScore} from './music.js';
import {createVoice} from './voice.js';
import {createPinchTracker} from './pinch.js';
import {availableControls} from './controls.js';
import {cases,collectTile,needsTile,secondaryReady,playMechanism,rearLock,rearUnlocked,solveLock,turnPawl} from './mechanisms.js';
import {boardCenters, interactionSurface, orbit, pick, pressFitting, previewSlider, resetZoom, setChapterAppearance, sliderPositions, showView, syncBox, strikeLock, tugCatch, wheelGesture, zoom} from './box.js';
import {caseDetails, chapters, epilogue, markNames as names, marks, notches} from './chapters.js';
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
const volumeKey='watchmaker-volume';
const readAloudKey='watchmaker-read-aloud';
const gameKeys=[campaignRules.storageKey,'hollow-lock-campaign-v2','hollow-lock-save-v1'];
const saveKeys=[...gameKeys,notesKey,volumeKey,readAloudKey];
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
let voice;
let master;
let musicBus;
let sounded=false;
const sound=(...args)=>{
  sounded=true;
  effects?.play(...args);
};
let updateScore;
function syncAudio(){
  const enabled=!muted&&!document.hidden;
  effects?.setEnabled(enabled);
  updateScore?.(campaign.current,enabled);
  if(!enabled)voice?.pause();
}
document.addEventListener('visibilitychange',syncAudio);
let muted=false;
let volume=1;
let readAloud=true;
let letterVoice=null;
let keyBusy=false;
let demonstrating=false;
let introPending=false;
let autoPin=true;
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
  $('#workshop').classList.remove('loading');
  playfield.setAttribute('aria-label',recipe?'Interactive 3D puzzle box with '+recipe.title.toLowerCase():'Interactive 3D walnut puzzle box');
  cameraKeys.textContent=recipe?'Use the arrow keys to look around. Press Enter to inspect the mechanism or Home for the workbench. Use plus and minus to zoom. Press Tab for the controls on the box.':originalCameraKeys;
  $('#chapter-count').textContent='Box '+['I','II','III','IV','V','VI','VII','VIII','IX','X'][campaign.current];
  $('#chapter-title').textContent=chapter.title;
  $('#arrival').textContent=chapter.arrival;
  $('#note-label').textContent=caseDetails[campaign.current].note;
  $('.inventory').hidden=Boolean(recipe)||!state.key;
  $('#bench-key span').textContent=state.inserted?'Key in lock':'Brass key';
  $('.inventory-label').textContent=state.inserted?'ON THE LID':'ON THE BENCH';
  $('#hint').hidden=state.open;
  $('#discover').hidden=!state.open;
  renderControls();
  // Announce physical changes without giving away the next move.
  status.textContent=state.open?'The box opens.':feedback;
}
// The same fittings as buttons, shown while the keyboard is on them.
const controlBar=$('#controls');
const controlList=$('#control-list');
let controls=[];
const controlKey=({type,index})=>type+(index??'');
function renderControls(){
  const next=availableControls(campaign.current,state);
  const focused=controlList.contains(document.activeElement);
  const same=next.length===controls.length&&next.every((control,i)=>controlKey(control)===controlKey(controls[i]));
  controls=next;
  controlBar.hidden=!next.length;
  if(same){
    next.forEach(({label},i)=>{controlList.children[i].textContent=label});
    return;
  }
  controlList.replaceChildren(...next.map((_,i)=>{
    const element=document.createElement('button');
    element.type='button';
    element.textContent=next[i].label;
    element.onfocus=()=>faceControl(controls[i]);
    element.onclick=()=>useControl(i);
    return element;
  }));
  if(focused)(controlList.firstElementChild??$('#discover')).focus();
}
function faceControl({type}){
  const side=recipe?workingView():{dial:'front',notch:'right',tray:'left',plaque:'back',key:'right',lock:'top'}[type];
  if(side===view)return;
  view=side;
  showView(side);
}
function useControl(i,direction=1){
  const control=controls[i];
  if(!control||demonstrating)return;
  if(control.says)feedback=control.says;
  else{
    feedback='';
    actOn(control,direction);
    if(!feedback&&controls[i]&&controlKey(controls[i])===controlKey(control))feedback=controls[i].label;
  }
  render();
}
controlBar.addEventListener('keydown',event=>{
  const i=[...controlList.children].indexOf(document.activeElement);
  if(i<0)return;
  const step={ArrowDown:1,ArrowUp:-1}[event.key],turn={ArrowRight:1,ArrowLeft:-1}[event.key];
  if(!step&&!turn)return;
  event.preventDefault();
  if(step)controlList.children[(i+step+controls.length)%controls.length].focus();
  else useControl(i,turn);
});
// Where the next fitting to use sits on the case.
function workingView(){
  if(state.open)return 'open';
  if(!state.mechanism.open)return recipe.layout;
  const {mount}=rearLock(recipe);
  return needsTile(recipe,state.mechanism)||mount==='drawer'?'back':mount;
}
// Let the lid lift, then bring the camera round to what was inside.
function revealKeepsake(){
  const puzzle=state;
  setTimeout(()=>{if(state===puzzle&&state.open)switchView('open')},650);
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
  revealKeepsake();
}
function bellowsSound(long,pitch=630){
  sounded=true;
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
  source.buffer=buffer;source.connect(filter).connect(master);source.start();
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
function openBox(){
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
    setTimeout(()=>{keyBusy=false;if(state===puzzle)openBox()},remaining+1);
    return;
  }
  const turning={...state,turning:true};
  sound('key-turn');
  syncBox(turning);
  setTimeout(()=>{
    keyBusy=false;

    if(state===puzzle)finishTurn();
  },520);
}
function finishTurn(){
  if(!campaignRules.keyTurn(state))return;
  const next=campaign.current+1;
  if(next===campaign.levels.length&&next<chapters.length)campaign.levels.push(campaignRules.newPuzzle());
  feedback='';
  sound('lid-open');
  sound('discovery',1.65);
  save();
  revealKeepsake();
}
function displayPanel(kicker,title,paragraphs,controls=[],kind='paper'){
  offerVoice(null);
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
  if(!dialog.open)offerVoice(null);
  if(dialog.dataset.kind==='letter'){
    sound('letter-close');
    if(shouldPin())pinNote(true);
  }
  if(introPending&&!dialog.open){
    introPending=false;
    if(untouched())chapterIntro();
  }
});
function untouched(){
  return campaign.levels.length===1&&JSON.stringify(state)===JSON.stringify(campaignRules.newPuzzle());
}
const noteText=()=>recipe?.note??chapter.note;
function pinNote(pinned){
  const text=$('#pinned-note');
  text.hidden=!pinned;
  $('#pinned-text').textContent=pinned?noteText():'';
  $('#case-notes').classList.toggle('has-pin',pinned);
}
// A letter already read stays beside the box. Phones have no room to spare for it.
const shouldPin=()=>autoPin&&Boolean(state.read)&&!state.open&&matchMedia('(min-width:771px)').matches;
const notePinned=()=>!$('#pinned-note').hidden;
function letter(){
  sound('letter-open');
  if(!state.read){
    state.read=true;
    persist();
  }
  displayPanel('',caseDetails[campaign.current].note,[
    ['My dear,','salutation'],
    [noteText(),'hand'],
    ['With love,','signoff'],
    ['Father','signature']
  ],[button(notePinned()?'Unpin':'Pin by the box',()=>{
    const pinned=!notePinned();
    autoPin=pinned;
    pinNote(pinned);
    if(pinned&&sidebar.inert)sidebarToggle.click();
  })],'letter');
  offerVoice('note-'+(campaign.current+1));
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
  displayPanel(hasNext?'BOX UNLOCKED':'THE LAST BOX',chapter.object,[
    [chapter.discovery],
    [chapter.letter,'verse']
  ],[
    hasNext?button('Continue to chapter '+chapterNumber(campaign.current+1),()=>loadChapter(campaign.current+1,true),{glyph:'note'}):button('Write the postcard',lastPage,{glyph:'note'}),
    button('Back to the box',()=>dialog.close(),{secondary:true})
  ],'paper');
  offerVoice('letter-'+(campaign.current+1));
}
function lastPage(){
  sound('letter-open');
  displayPanel('EPILOGUE',epilogue.title,epilogue.paragraphs.map(text=>[text]),[
    button('Open the journal',journal),
    button('Back to the workshop',()=>dialog.close(),{secondary:true})
  ]);
}
function reread(index){
  const entry=chapters[index];
  sound('letter-open');
  displayPanel('BOX '+chapterNumber(index),entry.object,[[entry.discovery],[entry.letter,'verse']],[
    button('Back to the journal',journal)
  ]);
  offerVoice('letter-'+(index+1));
}
function loadChapter(index,showStory=false){
  if(!campaignRules.chooseChapter(campaign,index))return;
  if(dialog.open)dialog.close();
  syncAudio();
  state=campaign.levels[index];
  chapter=chapters[index];
  recipe=cases[index];
  hintCounts=[0,0,0];
  demonstrating=false;
  pinNote(shouldPin());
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
  ],[
    ...(completed===chapters.length?[button('Read the last page',lastPage)]:[]),
    button('Read current note',letter,{glyph:'note',secondary:true})
  ]);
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
    if(visited?.open){
      const again=document.createElement('button');
      again.type='button';
      again.className='journal-letter';
      again.textContent='Letter';
      again.setAttribute('aria-label','Letter from '+entry.title);
      again.onclick=()=>reread(index);
      row.append(again);
    }
    list.append(row);
  });
  $('#panel-text').append(list);
}
function hint(){
  if(state.open||demonstrating)return;
  if(recipe&&state.mechanism.open){
    const missing=needsTile(recipe,state.mechanism),ready=rearUnlocked(recipe,state.mechanism);
    const message=missing?'The far bank is on the other side of the case. A piece of the river print is resting there.':
      ready?'Everything is in place. Pull the catch beside the lock.':rearLock(recipe).tip;
    displayPanel(chapterLabel()+' · HINT','The second lock',[[message]],[
      button('Back to the box',()=>dialog.close()),
      ...(missing||ready?[]:[button('Show solution',demonstrate,{secondary:true})])
    ]);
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
    [['The heart lock',state.key?'Inspect the circular plate on top. Turn the brass key in its center.':'Take the brass key from the open drawer, then inspect the lid.']]
  ];
  const group=hints[state.seal];
  const index=Math.min(hintCounts[state.seal]++,group.length-1);
  const [title,message]=group[index];
  displayPanel(chapterLabel()+' · HINT',title,[[message]],[button('Back to the box',()=>dialog.close()),...(index<group.length-1?[button('Another hint',hint,{secondary:true})]:[])]);
}
// Work the second lock in front of the player, then leave the catch to them.
function demonstrate(){
  const puzzle=state,moves=solveLock(recipe,state.mechanism);
  dialog.close();
  demonstrating=true;
  switchView(workingView());
  const pace=Math.max(260,Math.min(520,9000/moves.length));
  const step=()=>{
    if(state!==puzzle||!demonstrating)return;
    const move=moves.shift();
    if(move){
      usePawl(...move);
      setTimeout(step,pace);
      return;
    }
    demonstrating=false;
    feedback='The lock is set. Pull the catch.';
    render();
  };
  setTimeout(step,1100);
}
function restart(){
  displayPanel(chapterLabel(),'Reset this puzzle?',[
    ['This returns the current box to its starting position.']
  ],[button('Reset puzzle',closeAnd(()=>{
    const {read,heard}=state;
    state=campaignRules.newPuzzle();
    if(read)state.read=true;
    if(heard)state.heard=heard;
    campaign.levels[campaign.current]=state;
    hintCounts=[0,0,0];
    demonstrating=false;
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
    master=audio.createGain();
    master.gain.value=volume**2;
    master.connect(audio.destination);
    musicBus=audio.createGain();
    musicBus.connect(master);
    updateScore=createScore(audio,musicBus);
    effects=createEffects(audio,master);
    voice=createVoice(audio,master,renderVoice,markHeard);
  }
  if(audio.state!=='running')audio.resume().catch(()=>{});
  syncAudio();
}
function unlockSound(event){
  if(event.target.closest?.('#mute')||muted)return;
  if(event.type==='pointerdown'&&event.pointerType!=='mouse')return;
  startSound();
  if(audio?.state==='running'){
    for(const type of soundGestures)document.removeEventListener(type,unlockSound,true);
  }
}
function setMuted(value){
  muted=value;
  if(!muted&&!volume)setVolume(.5);
  if(muted)syncAudio();
  else startSound();
  renderVolume();
}
function setVolume(value){
  volume=value;
  master?.gain.setTargetAtTime(volume**2,audio.currentTime,.02);
  keepSetting(volumeKey,volume);
}
function renderVolume(){
  const shown=muted?0:Math.round(volume*100);
  $('#audio use').setAttribute('href',muted?'#muted':'#sound');
  $('#mute use').setAttribute('href',muted?'#muted':'#sound');
  $('#mute').title=muted?'Unmute sound':'Mute sound';
  $('#mute').setAttribute('aria-label',$('#mute').title);
  $('#volume').value=shown;
  $('#volume').style.setProperty('--level',shown+'%');
}
function showVolume(visible){
  $('#volume-panel').hidden=!visible;
  $('#audio').setAttribute('aria-expanded',String(visible));
}
// Each level keeps which of its letters, the note and the one inside, have been heard.
function heardIn(name){
  const [kind,number]=name.split('-'),level=campaign.levels[number-1];
  return {kind,level,heard:Array.isArray(level?.heard)?level.heard:[]};
}
function markHeard(name){
  const {kind,level,heard}=heardIn(name);
  if(!level||heard.includes(kind))return;
  level.heard=[...heard,kind];
  persist();
}
function unheard(name){
  const {kind,heard}=heardIn(name);
  return !heard.includes(kind);
}
// The watchmaker reads each letter by himself once. Autoplay stays quiet while the game is muted.
function offerVoice(name){
  letterVoice=name;
  voice?.select(name);
  if(name&&readAloud&&!muted&&unheard(name))speak(.6);
  renderVoice();
}
function speak(delay=0){
  if(muted)setMuted(false);
  else startSound();
  voice?.select(letterVoice);
  voice?.play(delay);
}
function renderVoice(){
  const playing=Boolean(voice?.playing);
  musicBus?.gain.setTargetAtTime(playing?.4:1,audio.currentTime,.3);
  $('#voice').hidden=!letterVoice||$('#audio').disabled;
  $('#voice-play use').setAttribute('href',playing?'#pause':'#play');
  $('#voice-play').title=playing?'Pause reading':'Read aloud';
  $('#voice-play').setAttribute('aria-label',$('#voice-play').title);
  $('#voice-auto').textContent='Autoplay '+(readAloud?'on':'off');
}
function canUse(hit){
  if(!hit||demonstrating)return false;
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
    switchView(workingView());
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
function keepSetting(key,value){
  if(saving!=='on')return;
  try{localStorage.setItem(key,String(value))}catch{storageError()}
}
function restoreSound(){
  try{
    const level=parseFloat(localStorage.getItem(volumeKey));
    if(level>=0&&level<=1)setVolume(level);
    readAloud=localStorage.getItem(readAloudKey)!=='false';
  }catch{}
  if(!volume)setMuted(true);
  renderVolume();
}
function restoreNotes(){
  try{showSidebar(localStorage.getItem(notesKey)!=='false')}catch{showSidebar(true)}
}
if(saving==='on'){
  restoreNotes();
  restoreSound();
}
else showSidebar(true);
sidebarToggle.onclick=()=>{
  workbenchLayout.classList.add('notes-motion');
  const visible=sidebar.inert;
  showSidebar(visible);
  keepSetting(notesKey,visible);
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
      restoreSound();
      loadChapter(campaign.current);
    }else{
      localStorage.setItem(notesKey,String(!sidebar.inert));
      localStorage.setItem(volumeKey,String(volume));
      localStorage.setItem(readAloudKey,String(readAloud));
      persist();
    }
  }catch{storageError()}
}
function enableSaving(){
  if(!unsaved)return chooseSaving(true,true);
  try{
    if(!gameKeys.some(key=>localStorage.getItem(key)!==null))return chooseSaving(true);
  }catch{return storageError()}
  displayPanel('PRIVACY','Which game should you keep?',[
    ['This browser already has a saved game. Replacing it erases the old progress. Resuming it leaves your current game behind.']
  ],[button('Resume saved game',()=>chooseSaving(true,true)),button('Replace saved game',()=>chooseSaving(true))]);
}
function confirmErase(){
  displayPanel('PRIVACY','Erase saved game?',[
    ['This removes the saved game and your notes and sound settings from this browser. You can keep playing in this tab with saving off.']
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
    ['Return to the workshop where you left off. This browser can remember your progress, which letters you have read or heard, whether your notes are open, the volume and whether letters autoplay.'],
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
// Buttons click, unless what they did already made a sound of its own.
document.addEventListener('click',()=>{sounded=false},true);
document.addEventListener('click',event=>{
  const pressed=event.target.closest('button');
  const closesLetter=dialog.dataset.kind==='letter'&&pressed?.matches('.close');
  if(pressed&&!sounded&&!closesLetter)sound('button');
});
$('#privacy').onclick=privacy;
$('#letter').onclick=letter;
$('#audio').onclick=()=>{
  const visible=$('#volume-panel').hidden;
  showVolume(visible);
  if(visible)$('#volume').focus();
};
$('#mute').onclick=()=>setMuted(!muted);
$('#volume').oninput=event=>{
  setVolume(event.target.value/100);
  if(muted!==!volume)setMuted(!volume);
  else renderVolume();
};
document.addEventListener('pointerdown',event=>{
  if(!event.target.closest?.('.sound'))showVolume(false);
},true);
$('.sound').addEventListener('keydown',event=>{
  if(event.key!=='Escape'||$('#volume-panel').hidden)return;
  showVolume(false);
  $('#audio').focus();
});
$('#voice-play').onclick=()=>voice?.playing?voice.pause():speak();
$('#voice-replay').onclick=()=>{
  speak();
  voice?.replay();
};
$('#voice-auto').onclick=()=>{
  readAloud=!readAloud;
  keepSetting(readAloudKey,readAloud);
  renderVoice();
};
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
$('#discover').onclick=ending;
$('#unpin').onclick=()=>{
  autoPin=false;
  pinNote(false);
  $('#letter').focus();
};
$('#restart').onclick=restart;
dialog.addEventListener('click',event=>{
  // The button that opened this letter is already gone. Its click must not close the page.
  if(!event.target.isConnected||event.target.closest('#voice'))return;
  if(event.target===dialog||dialog.dataset.kind==='letter')dialog.close();
});
pinNote(shouldPin());
render();
if(saving===null){
  introPending=true;
  privacy();
}else if(untouched())chapterIntro();
