import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {chapters,artifacts} from './dist/chapters.js';
import {cases,mechanismState,collectTile,playMechanism,footprint,rearLock,rearUnlocked,solveLock,turnPawl} from './dist/mechanisms.js';
import {clearSpace,roomToStepBack,workshopGeometry} from './dist/workshop.js';
import {availableControls} from './dist/controls.js';
import {newCampaign,chooseChapter,dial,move,takeKey,keyTurn,readCampaign,releaseRear} from './dist/campaign.js';

const lockTurns={
  route:[1, 2, 5, 4, 3, 6, 7, 4, 1, 0, 3, 4, 5, 8],
  mirror:[0,0,0,0,0,1,1,1,1,1,1,1,2,2],
  crank:[4, 8, 12, 13, 9, 5, 1, 2, 3, 7, 6, 10, 11, 15, 14],
  whistle:[1,1,0,2],
  cipher:[7, 2, 8, 4],
  pins:[0, 1, 3, 4, 5, 6],
  ticket:[0,2,4,5],
  clock:[0,0,0,1,1,1,1,1,1,2,2],
  tokens:[2, 4, 5, 3, 1, 0, 2, 4, 6, 5, 3, 1, 2, 4, 3]
};
// Solve the numerical and ordering clues independently of the interaction scripts.
// A second possible answer is a writing error even if the lock rejects it.
function unique(values,count,rule){
  let rows=[[]];
  for(let i=0;i<count;i++)rows=rows.flatMap(row=>values.map(v=>[...row,v]));
  const matches=rows.filter(row=>rule(...row));
  assert.equal(matches.length,1,JSON.stringify(matches));
  return matches[0];
}
function verifyClue(type,sequence){
  const recipe=cases.find(c=>c?.type===type);
  const state=mechanismState();
  for(const i of sequence)playMechanism(recipe,state,i);
  assert.ok(state.open,type);
  return state;
}
const range=n=>Array.from({length:n},(_,i)=>i);
const repeat=(n,i)=>Array(n).fill(i);
const [low,high]=unique(range(8).map(n=>n+1),2,(a,b)=>a<b&&a*b===16);
verifyClue('mirror',[...repeat(low-1,0),...repeat(high-1,1)]);
const teeth=unique([3,4,6],5,(...sides)=>
  sides[0]===6&&new Set(sides).size===3&&sides.reduce((a,b)=>a+b)===22&&
  sides.every((n,i)=>sides.every((m,j)=>n!==m||i===j||Math.abs(i-j)===3)));
verifyClue('crank',teeth.flatMap(n=>[[4,6,3].indexOf(n),3]));
const runs=unique([1,2,3],4,(a,b,c,d)=>a+b+c+d===8&&a===3*b&&b===1&&c===d);
verifyClue('whistle',runs.flatMap((n,i)=>repeat(n,1-i%2)));
assert.deepEqual(lockTurns.whistle,runs.reverse().map(n=>n-1));
const shift=3;
verifyClue('cipher',[...repeat(shift,0),...[1,2,3,1].reverse().map(n=>(n+shift)%4+1)]);
const heights=unique(range(4),4,(a,b,c,d)=>a+b+c+d===8&&b===d&&a===b-1&&c<Math.min(a,b,d));
const strokes=unique(range(4),3,(a,b,c)=>[a,(a+b)%4,(b+c)%4,c].every((v,i)=>v===heights[i]));
verifyClue('pins',[...strokes.flatMap(repeat),3]);
const [out,back]=unique(range(8),2,(a,b)=>a+b===8&&a-b===2);
verifyClue('ticket',[...repeat(7-out,0),...repeat(7,1),2]);
assert.deepEqual(rearLock(cases[7]).targets,[out,back].flatMap(n=>[4,2,1].map(bit=>Number(Boolean(n&bit)))));
const [before,after,lost]=unique(range(12),3,(a,b,c)=>a+b===9&&b===2*a&&b===3*c);
verifyClue('clock',[...repeat(6,0),...repeat(after-lost,1),2]);
assert.deepEqual(rearLock(cases[8]).targets,[before,after,lost]);
const positions=unique(range(4),4,(stone,mirror,letter,watch)=>
  new Set([stone,mirror,letter,watch]).size===4&&Math.abs(letter-watch)===2&&
  mirror*2===letter+watch&&stone>letter&&Math.abs(stone-watch)===1);
const last=verifyClue('tokens',cases[9].solution);
assert.deepEqual(last.entered.map(id=>positions[id]),range(4));
console.log('Riddle constraints and lock answers agree');
chapters.forEach((_,i)=>{
  for(const kind of ['note','letter'])assert(statSync(new URL('./dist/voice/'+kind+'-'+(i+1)+'.mp3',import.meta.url)).size>1e4);
});
console.log('Every letter has a recording');

const campaign=newCampaign();
const first=campaign.levels[0];
assert.equal(takeKey(first),false);
assert.equal(move(first,chapters[0],3),false);
for(const i of [0,1,1])dial(first,chapters[0],i);
assert.equal(first.seal,1);
move(first,chapters[0],3);
assert.ok(takeKey(first));
assert.equal(keyTurn(first),false);
first.inserted=true;
assert.equal(keyTurn(first),true);

for(const [i,recipe] of cases.entries()){
  if(!i)continue;
  assert.ok(chooseChapter(campaign,i));
  const puzzle=campaign.levels[i];
  assert.ok(footprint(recipe).every(p=>p.every(Number.isFinite)));
  assert.ok(recipe.note&&recipe.tip&&recipe.hint);
  for(const control of recipe.solution){
    assert.ok(!puzzle.mechanism.open);
    assert.equal(collectTile(recipe,puzzle.mechanism),false);
    assert.equal(turnPawl(recipe,puzzle.mechanism,0),false);
    assert.equal(releaseRear(campaign),false);
    playMechanism(recipe,puzzle.mechanism,control);
    assert.deepEqual(readCampaign({getItem:()=>JSON.stringify(campaign)}),campaign);
  }
  assert.ok(puzzle.mechanism.open,recipe.title);
  assert.equal(puzzle.open,false);
  assert.equal(rearUnlocked(recipe,puzzle.mechanism),false);
  assert.equal(releaseRear(campaign),false);
  if(recipe.type==='route'){
    const locked=structuredClone(puzzle.mechanism);
    for(const n of lockTurns.route)assert.equal(turnPawl(recipe,puzzle.mechanism,n),false);
    assert.deepEqual(puzzle.mechanism,locked);
    assert.equal(releaseRear(campaign),false);
    assert.equal(collectTile(recipe,puzzle.mechanism),true);
    assert.equal(collectTile(recipe,puzzle.mechanism),false);
    assert.deepEqual(readCampaign({getItem:()=>JSON.stringify(campaign)}),campaign);
  }
  const partial=structuredClone(puzzle.mechanism);
  if(recipe.type==='route'){
    assert.equal(turnPawl(recipe,partial,0),false);
    assert.ok(turnPawl(recipe,partial,1));
    assert.ok(turnPawl(recipe,partial,4));
  }
  if(recipe.type==='tokens'){
    assert.equal(turnPawl(recipe,partial,0),false);
    assert.ok(turnPawl(recipe,partial,2));
    assert.ok(turnPawl(recipe,partial,7));
  }
  if(recipe.type==='crank'){
    assert.equal(turnPawl(recipe,partial,5),false);
    for(const i of [1,2,1,0])assert.ok(turnPawl(recipe,partial,i));
  }
  if(recipe.type==='cipher'){
    for(const i of [1,2,3,4,...lockTurns.cipher])turnPawl(recipe,partial,i);
    assert.ok(rearUnlocked(recipe,partial));
    partial.latches=[];
  }
  assert.deepEqual(partial,puzzle.mechanism);
  assert.equal(turnPawl(recipe,partial,rearLock(recipe).labels.length),false);
  assert.ok(turnPawl(recipe,partial,lockTurns[recipe.type][0]));
  assert.equal(rearUnlocked(recipe,partial),false);
  assert.deepEqual(readCampaign({getItem:()=>JSON.stringify(campaign)}),campaign);
  for(const index of lockTurns[recipe.type]){
    turnPawl(recipe,puzzle.mechanism,index);
    assert.deepEqual(readCampaign({getItem:()=>JSON.stringify(campaign)}),campaign);
  }
  assert.equal(rearUnlocked(recipe,puzzle.mechanism),true,recipe.type);
  assert.equal(releaseRear(campaign),true);
  assert.equal(releaseRear(campaign),false);
  assert.ok(puzzle.open);
  assert.deepEqual(readCampaign({getItem:()=>JSON.stringify(campaign)}),campaign);
}
assert.equal(campaign.levels.length,10);
console.log('10 boxes solved and saved');

// Cast through the rendered fittings instead of invoking a separate action bar.
const T=await import('./dist/vendor/three.module.min.js');
const {buildAlternate}=await import('./dist/alternate-box.js');
const paint=new Proxy({},{get:()=>()=>paint});
globalThis.document={createElement:()=>({getContext:()=>paint})};
const {setKeepsake}=await import('./dist/keepsakes.js');

for(const recipe of cases.slice(1)){
  const device=buildAlternate(new T.Scene(),null,recipe);
  const state={mechanism:mechanismState(),open:false};
  device.update(state);
  device.tick(1);
  function cast(piece,direction){
    device.root.updateMatrixWorld(true);
    const point=piece.getWorldPosition(new T.Vector3());
    const camera=point.clone().addScaledVector(direction,6);
    const ray=new T.Raycaster(camera,direction.clone().negate());
    const visible=ray.intersectObject(device.root,true).filter(hit=>{
      for(let node=hit.object;node;node=node.parent)if(!node.visible)return false;
      return true;
    });
    const first=visible.find(hit=>hit.object.userData.hit);
    if(first&&first.distance-visible[0].distance<.17)return first.object.userData.hit;
  }
  function checkAngles(piece,axis,hit){
    const tangent=new T.Vector3(axis.y||axis.z,0,axis.x).normalize();
    for(const angle of [-.32,0,.32]){
      const direction=axis.clone().addScaledVector(tangent,angle).normalize();
      assert.deepEqual(cast(piece,direction),hit,recipe.type+' '+hit.type+' '+hit.index+' @ '+angle);
    }
  }
  const faceDirection=recipe.layout==='top'?new T.Vector3(0,1,0):new T.Vector3(0,0,1);
  for(let i=0;i<recipe.controls.length;i++){
    checkAngles(device.hardware.controlAt(i).puck,faceDirection,{type:'mechanism',index:i});
  }
  for(const i of recipe.solution){
    for(const type of ['tile','pawl','catch'])assert.equal(device.hardware.accepts(type),false);
    const hit=cast(device.hardware.controlAt(i).puck,faceDirection);
    assert.deepEqual(hit,{type:'mechanism',index:i},recipe.type);
    playMechanism(recipe,state.mechanism,hit.index);
    device.update(state);
    device.tick(.08);
    assert.equal(device.hardware.accepts('pawl'),false);
    device.tick(1);
  }
  assert.ok(state.mechanism.open);
  if(recipe.type==='route'){
    assert.equal(device.hardware.accepts('tile'),true);
    assert.equal(device.hardware.accepts('pawl'),false);
    assert.equal(device.hardware.accepts('catch'),false);
    collectTile(recipe,state.mechanism);
    device.update(state);
    assert.equal(device.hardware.accepts('pawl'),false);
    device.tick(.1);
    assert.equal(device.hardware.accepts('pawl'),false);
    device.tick(1);
  }
  assert.equal(device.hardware.accepts('tile'),false);
  assert.equal(device.hardware.accepts('pawl'),true);
  assert.equal(device.hardware.accepts('catch'),true);
  const aboveRear=new T.Vector3(0,1,0).applyQuaternion(device.hardware.tray.getWorldQuaternion(new T.Quaternion()));
  device.hardware.ratchets.forEach((wheel,index)=>checkAngles(wheel,aboveRear,{type:'pawl',index}));
  checkAngles(device.hardware.clasp,aboveRear,{type:'catch',index:undefined});
  for(const index of lockTurns[recipe.type]){
    const pawl=device.hardware.ratchets[index];
    const hit=cast(pawl,aboveRear);
    assert.deepEqual(hit,{type:'pawl',index},recipe.type);
    turnPawl(recipe,state.mechanism,hit.index);
    device.update(state);device.tick(1);
  }
  assert.ok(rearUnlocked(recipe,state.mechanism));
  assert.equal(cast(device.hardware.clasp,aboveRear)?.type,'catch',recipe.type);
  state.open=true;
  const kind=artifacts[cases.indexOf(recipe)];
  setKeepsake(device.relicSeat,kind);
  device.update(state);device.tick(1);
  const target=device.relicSeat.children[0].children[0];
  const hit=cast(target,new T.Vector3(0,1,0));
  assert.equal(hit?.type,'artifact',kind);
  device.root.traverse(node=>{
    if(!node.geometry)return;
    const pos=node.geometry.attributes.position;
    assert.ok(pos.array.every(Number.isFinite),recipe.type+' geometry');
  });
  device.remove();
}
console.log('All 9 sets of fittings and secondary locks respond to direct 3D hits');

// A player sweeping across the controls, in either direction, must never
// release either stage. Include every starting position and wrap-around.
function sweeps(count,play){
  for(let i=0;i<count;i++)play(Array(36).fill(i));
  for(const direction of [1,-1])for(let start=0;start<count;start++){
    play(Array.from({length:count*36},(_,i)=>(start+direction*i+count*36)%count));
  }
}
sweeps(3,actions=>{
  const puzzle=newCampaign().levels[0];
  for(const index of actions)dial(puzzle,chapters[0],index);
  assert.equal(puzzle.seal,0);
});
for(const recipe of cases.slice(1)){
  sweeps(recipe.controls.length,actions=>{
    const state=mechanismState();
    for(const i of actions)playMechanism(recipe,state,i);
    assert.ok(!state.open,recipe.type);
  });
  sweeps(rearLock(recipe).labels.length,actions=>{
    const state=mechanismState();
    for(const i of recipe.solution)playMechanism(recipe,state,i);
    if(recipe.type==='route')collectTile(recipe,state);
    for(const i of actions){
      turnPawl(recipe,state,i);
      assert.ok(!rearUnlocked(recipe,state),recipe.type);
    }
  });
}
console.log('All ten boxes resist repeated forward and reverse sweeps');

const savedClock=structuredClone(campaign);
savedClock.current=8;
savedClock.levels[8].mechanism.latches=[10,11,0];
assert.deepEqual(readCampaign({getItem:()=>JSON.stringify(savedClock)}),savedClock);
const legacy=structuredClone(campaign);
legacy.levels.forEach(puzzle=>delete puzzle.mechanism.revision);
const restored=readCampaign({getItem:()=>JSON.stringify(legacy)});
assert.equal(restored.levels.length,10);
assert.ok(restored.levels.every(puzzle=>puzzle.open));
console.log('Mid-puzzle saves, clock rollover and legacy completed chapters verified');

const older=newCampaign();
Object.assign(older.levels[0],{seal:3,key:true,open:true,inserted:true,trail:7,turn:4,read:true,heard:['note','letter']});
assert.deepEqual(readCampaign({getItem:()=>JSON.stringify(older)}),older);

// The shown solution must work from a fresh lock and from any muddle a player leaves.
let seed=41;
const random=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
for(const [i,recipe] of cases.entries()){
  if(!i)continue;
  for(let attempt=0;attempt<60;attempt++){
    const state=mechanismState();
    for(const n of recipe.solution)playMechanism(recipe,state,n);
    assert.deepEqual(solveLock(recipe,state).length>0,recipe.type!=='route');
    if(recipe.type==='route')collectTile(recipe,state);
    for(let n=0;n<attempt*3;n++)turnPawl(recipe,state,random(rearLock(recipe).labels.length),random(2)?1:-1);
    const moves=solveLock(recipe,state);
    assert.ok(moves.length<=34,recipe.type+' '+moves.length);
    for(const move of moves)assert.ok(turnPawl(recipe,state,...move),recipe.type);
    assert.ok(rearUnlocked(recipe,state),recipe.type);
    assert.deepEqual(solveLock(recipe,state),[]);
  }
}
console.log('Second locks can be solved from any position');

// Every fitting has a spoken name at every stage of every box.
for(const [i,recipe] of cases.entries()){
  const puzzle=newCampaign().levels[0];
  const check=()=>{
    const list=availableControls(i,puzzle);
    assert.ok(list.length);
    assert.ok(list.every(({label})=>label&&!/undefined|null|NaN/.test(label)),JSON.stringify(list));
    return list.map(({type})=>type);
  };
  check();
  if(recipe){
    for(const n of recipe.solution)playMechanism(recipe,puzzle.mechanism,n);
    if(recipe.type==='route'){
      assert.deepEqual(check(),['tile']);
      collectTile(recipe,puzzle.mechanism);
    }
    assert.ok(check().includes('catch'));
  }else{
    puzzle.seal=1;assert.ok(check().includes('notch'));
    puzzle.seal=2;assert.deepEqual(check(),['key']);
    puzzle.key=true;assert.deepEqual(check(),['lock']);
  }
  puzzle.open=true;
  assert.deepEqual(availableControls(i,puzzle),[]);
}
console.log('Every control is named for the keyboard');

const {createPinchTracker}=await import('./dist/pinch.js');
const ratios=[];
const pinch=createPinchTracker(ratio=>ratios.push(ratio));
assert.equal(pinch.add({pointerId:1,clientX:0,clientY:0}),false);
assert.ok(pinch.add({pointerId:2,clientX:50,clientY:0}));
assert.ok(pinch.move({pointerId:2,clientX:100,clientY:0}));
assert.ok(pinch.remove(1));
assert.ok(pinch.remove(2));
assert.deepEqual(ratios,[2]);
for(const recipe of cases.slice(1)){
  const state=mechanismState();
  const dial={mirror:1,clock:0,ticket:1,cipher:0}[recipe.type];
  if(dial!==undefined){
    playMechanism(recipe,state,dial,-1);playMechanism(recipe,state,dial,1);
    assert.deepEqual(state.values,[0,0,0,0]);
  }
  for(const i of recipe.solution)playMechanism(recipe,state,i);
  if(['mirror','clock'].includes(recipe.type)){
    const before=[...state.latches];
    turnPawl(recipe,state,0,-1);turnPawl(recipe,state,0,1);
    assert.deepEqual(state.latches,before);
  }
}
console.log('Angled hits, keepsakes, pinch tracking and reverse turns verified');

// The camera stays in clear space, so nothing but the bench can come between it and the box.
for(const {position:[x,y,z],size:[w,h,d=0],rotation:[rx,ry]} of workshopGeometry().map(piece=>({rotation:[0,0],...piece}))){
  if(Math.abs(x)<7.3&&Math.abs(z)<4.6&&y<0&&y>-8.55||rx)continue;
  const turned=Math.abs(Math.sin(ry))>.5;
  const centre=[x,y,z],half=[turned?d:w,h,turned?w:d].map(n=>n/2);
  assert(clearSpace.some(([low,high],i)=>centre[i]-half[i]>=high||centre[i]+half[i]<=low),'In the way: '+centre);
}
for(let turn=0;turn<72;turn++)for(const elev of [.06,.4,.8,1.43]){
  const phi=turn*Math.PI/36,away=[Math.sin(phi)*Math.cos(elev),Math.sin(elev),Math.cos(phi)*Math.cos(elev)];
  const near=Math.min(34,roomToStepBack([0,1.3,0],away));
  assert(near>14,'Too close');
  assert(away.every((n,i)=>[0,1.3,0][i]+n*near>=clearSpace[i][0]-1e-9&&[0,1.3,0][i]+n*near<=clearSpace[i][1]+1e-9));
}
console.log('The camera never leaves the room');
