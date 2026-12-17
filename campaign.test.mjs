import assert from 'node:assert/strict';
import {chapters,artifacts} from './dist/chapters.js';
import {cases,playMechanism,footprint,rearLock,rearUnlocked,turnPawl} from './dist/mechanisms.js';
import {newCampaign,chooseChapter,dial,move,takeKey,keyTurn,readCampaign,releaseRear} from './dist/campaign.js';

const lockTurns={
  route:[1, 2, 5, 4, 3, 6, 7, 4, 1, 0, 3, 4, 5, 8],
  mirror:[0,0,0,1,2],
  crank:[4, 8, 12, 13, 9, 5, 1, 2, 3, 7, 6, 10, 11, 15, 14],
  whistle:[1,1,2,0],
  cipher:[7, 2, 8, 4],
  pins:[0, 1, 3, 4, 5, 6],
  ticket:[0,2,4,5],
  clock:[0,0,0,1,1,1,1,1,1,2,2],
  tokens:[2, 4, 5, 3, 1, 0, 2, 4, 6, 5, 3, 1, 2, 4, 3]
};
const campaign=newCampaign();
const first=campaign.levels[0];
assert.equal(takeKey(first),false);
assert.equal(move(first,chapters[0],3),false);
for(const i of [0,1,1])dial(first,chapters[0],i);
assert.equal(first.seal,1);
move(first,chapters[0],3);
assert.ok(takeKey(first));
assert.equal(keyTurn(first,chapters[0]),'');
first.inserted=true;
assert.equal(keyTurn(first,chapters[0]),'open');

for(const [i,recipe] of cases.entries()){
  if(!i)continue;
  assert.ok(chooseChapter(campaign,i));
  const puzzle=campaign.levels[i];
  assert.ok(footprint(recipe).every(p=>p.every(Number.isFinite)));
  assert.ok(recipe.note&&recipe.tip&&recipe.hint);
  for(const control of recipe.solution){
    assert.ok(!puzzle.mechanism.open);
    playMechanism(recipe,puzzle.mechanism,control);
    assert.deepEqual(readCampaign({getItem:()=>JSON.stringify(campaign)}),campaign);
  }
  assert.ok(puzzle.mechanism.open,recipe.title);
  assert.equal(puzzle.open,false);
  assert.equal(rearUnlocked(recipe,puzzle.mechanism),false);
  assert.equal(releaseRear(campaign),false);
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
const {mechanismState}=await import('./dist/mechanisms.js');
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
    const hit=cast(device.hardware.controlAt(i).puck,faceDirection);
    assert.deepEqual(hit,{type:'mechanism',index:i},recipe.type);
    playMechanism(recipe,state.mechanism,hit.index);
    device.update(state);
    device.tick(1);
  }
  assert.ok(state.mechanism.open);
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
