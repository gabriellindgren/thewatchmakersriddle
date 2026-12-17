import {chapters} from './chapters.js';
import {cases,initialLock,validLock,mechanismState,rearUnlocked,solvedMechanism} from './mechanisms.js';

export const storageKey='hollow-lock-campaign-v3';
export const newPuzzle=()=>({dials:[0,0,0],seal:0,slide:0,inserted:false,rubbing:false,key:false,open:false,trail:0,turn:0,mechanism:mechanismState()});
export const newCampaign=()=>({current:0,levels:[newPuzzle()]});

function puzzleData(puzzle,chapter){
  return puzzle && [0,1,2,3].includes(puzzle.seal) &&
    [0,1,2,3].includes(puzzle.slide) &&
    Array.isArray(puzzle.dials) && puzzle.dials.length===3 && puzzle.dials.every(n=>[0,1,2,3].includes(n)) &&
    typeof puzzle.key==='boolean' && typeof puzzle.open==='boolean' && puzzle.open===(puzzle.seal===3) &&
    (!puzzle.key||puzzle.seal>=2) && (!puzzle.open||puzzle.key) &&
    Number.isInteger(puzzle.trail) && puzzle.trail>=0 && puzzle.trail<=chapter.path.length &&
    Number.isInteger(puzzle.turn) && puzzle.turn>=0 && puzzle.turn<=(chapter.heart?.length??0);
}

function validMechanism(value){
  return value&&Array.isArray(value.values)&&value.values.length===4&&value.values.every(n=>Number.isInteger(n)&&n>=0&&n<=12)&&
    Array.isArray(value.entered)&&value.entered.length<=8&&value.entered.every(n=>Number.isInteger(n)&&n>=0&&n<=4)&&
    [-1,0,1,2,3].includes(value.selected)&&typeof value.open==='boolean';
}
function validCampaign(campaign){
  return campaign&&Array.isArray(campaign.levels)&&campaign.levels.length>0&&campaign.levels.length<=chapters.length&&
    Number.isInteger(campaign.current)&&campaign.current>=0&&campaign.current<campaign.levels.length&&
    campaign.levels.every((puzzle,i)=>puzzleData(puzzle,chapters[i]));
}
export function readCampaign(storage){
  try{
    const saved=JSON.parse(storage.getItem(storageKey));
    if(validCampaign(saved)){
      saved.levels.forEach((value,i)=>{
        if(!validMechanism(value.mechanism)||value.mechanism.revision!==2||(cases[i]&&value.open&&!value.mechanism.open)){
          value.mechanism=(value.open||value.mechanism?.open)&&cases[i]?solvedMechanism(cases[i]):mechanismState();
        }
        // An older print already in motion must retain the player's tile arrangement.
        if(cases[i]?.type==='route'&&value.mechanism.open){
          const m=value.mechanism;
          if(value.open)m.tileSeated=true;
          else if(typeof m.tileSeated!=='boolean'){
            m.tileSeated=validLock(cases[i],m.latches)&&initialLock(cases[i]).some((n,j)=>n!==m.latches[j]);
          }
        }
        if(!Array.isArray(value.mechanism.echo)||value.mechanism.echo.length>4)value.mechanism.echo=[];
        if(i&&value.mechanism.open&&!validLock(cases[i],value.mechanism.latches)){
          value.mechanism.latches=initialLock(cases[i]);
        }
      });
      return saved;
    }
  }catch{}
  try{
    const previous=JSON.parse(storage.getItem('hollow-lock-campaign-v2'));
    if(validCampaign(previous)){
      return {current:previous.current,levels:previous.levels.map((puzzle,i)=>{
        if(i===0)return {...puzzle,mechanism:mechanismState()};
        return puzzle.open?{...newPuzzle(),seal:3,key:true,open:true,mechanism:solvedMechanism(cases[i])}:newPuzzle();
      })};
    }
  }catch{}
  try{
    const old=JSON.parse(storage.getItem('hollow-lock-save-v1'));
    if(old){
      const imported={...newPuzzle(),dials:old.dials,seal:old.seal,slide:old.slide,key:old.key,open:old.open,trail:old.seal>=2?1:0};
      if(puzzleData(imported,chapters[0]))return {current:0,levels:[imported]};
    }
  }catch{}
  return newCampaign();
}

export function chooseChapter(campaign,index){
  if(!Number.isInteger(index)||index<0||index>=chapters.length)return false;
  if(index===campaign.levels.length && campaign.levels[index-1]?.open)campaign.levels.push(newPuzzle());
  if(!campaign.levels[index])return false;
  campaign.current=index;
  return true;
}

export function releaseRear(campaign){
  const puzzle=campaign.levels[campaign.current];
  const recipe=cases[campaign.current];
  if(!recipe||puzzle.open||!rearUnlocked(recipe,puzzle.mechanism))return false;
  Object.assign(puzzle,{open:true,key:true,seal:3});
  const next=campaign.current+1;
  if(next===campaign.levels.length&&next<chapters.length)campaign.levels.push(newPuzzle());
  return true;
}

export function dial(state,chapter,index,direction=1){
  if(![1,-1].includes(direction)||state.seal!==0||![0,1,2].includes(index))return false;
  for(const wheel of [index,...(chapter.links?.[index]??[])])state.dials[wheel]=(state.dials[wheel]+4+direction)%4;
  if(state.dials.every((value,i)=>value===chapter.dials[i]))state.seal=1;
  return true;
}

export function move(state,chapter,value){
  if(state.seal!==1||![0,1,2,3].includes(value))return false;
  state.slide=value;
  if(chapter.simple && value===chapter.path[0]){
    state.trail=1;
    state.seal=2;
  }
  return true;
}

export function latch(state,chapter){
  if(state.seal!==1||chapter.simple)return '';
  if(state.slide!==chapter.path[state.trail]){
    state.trail=0;
    return 'miss';
  }
  state.trail++;
  if(state.trail===chapter.path.length){
    state.seal=2;
    return 'release';
  }
  return 'click';
}

export function takeKey(state){
  if(state.seal!==2||state.key)return false;
  state.key=true;
  return true;
}

export function keyTurn(state,chapter,direction){
  if(!state.key||!state.inserted||state.open)return '';
  if(chapter.heart){
    if(!['L','R'].includes(direction))return '';
    if(direction!==chapter.heart[state.turn]){
      state.turn=0;
      return 'miss';
    }
    state.turn++;
    if(state.turn<chapter.heart.length)return 'click';
  }
  state.seal=3;
  state.open=true;
  return 'open';
}
