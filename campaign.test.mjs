import assert from 'node:assert/strict';
import {chapters} from './dist/chapters.js';
import {cases,playMechanism,footprint} from './dist/mechanisms.js';
import {newCampaign,chooseChapter,dial,move,takeKey,keyTurn,readCampaign} from './dist/campaign.js';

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
  }
  assert.ok(puzzle.mechanism.open,recipe.title);
  Object.assign(puzzle,{key:true,seal:3,open:true});
  assert.deepEqual(readCampaign({getItem:()=>JSON.stringify(campaign)}),campaign);
}
assert.equal(campaign.levels.length,10);
console.log('10 boxes solved and saved');

// Cast through the rendered fittings instead of invoking a separate action bar.
const T=await import('./dist/vendor/three.module.min.js');
const {buildAlternate,mechanismIndex}=await import('./dist/alternate-box.js');
// Skip texture painting in Node while retaining the real mesh geometry.
const paint=new Proxy({},{get:()=>()=>paint});
globalThis.document={createElement:()=>({getContext:()=>paint})};
const {mechanismState}=await import('./dist/mechanisms.js');
for(const recipe of cases.slice(1)){
  const device=buildAlternate(new T.Scene(),null,recipe);
  device.root.updateMatrixWorld(true);
  const cast=(x,y)=>{
    const face=device.face;
    const {width,height}=face.geometry.parameters;
    const point=face.localToWorld(new T.Vector3((x-.5)*width,(.5-y)*height,0));
    const camera=recipe.layout==='top'?new T.Vector3(0,10,1.7):new T.Vector3(0,2,10);
    const ray=new T.Raycaster(camera,point.sub(camera).normalize());
    const hit=ray.intersectObject(device.root,true).find(h=>h.object.visible);
    assert.equal(hit.object===face,true,recipe.title);
    return mechanismIndex(recipe,hit.uv);
  };
  assert.equal(cast(.5,.05),-1);
  recipe.controls.forEach(({x,y},i)=>assert.equal(cast(x,y),i,recipe.type));
  const state=mechanismState();
  for(const i of recipe.solution){
    const {x,y}=recipe.controls[i];
    playMechanism(recipe,state,cast(x,y));
  }
  assert.ok(state.open);
  device.remove();
}
console.log('All 9 mechanism panels respond to direct 3D hits');
