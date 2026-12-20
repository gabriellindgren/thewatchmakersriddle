import {cases,fares,needsTile,rearLock,slotDisplay} from './mechanisms.js';
import {markNames,notches} from './chapters.js';

// Name every fitting that can move right now, for the keyboard and screen readers.
const teeth=['square','hexagon','triangle'];
const pegs=['empty','gold peg','silver peg'];

function firstLock(recipe,mechanism){
  return recipe.controls.map(({label,mark},index)=>{
    const value=slotDisplay(recipe,mechanism,index);
    let detail=value===mark?'':value;
    if(recipe.type==='crank'&&index<3)detail=teeth[index]+(mechanism.values[0]===index+1?', fitted':'');
    if(recipe.type==='tokens'&&mechanism.selected===index)detail+=', lifted';
    if(recipe.type==='pins'&&index===3)detail='towers at '+mechanism.values.join(', ');
    return {type:'mechanism',index,label:label+(detail?' · '+detail:'')};
  });
}
function secondLock(recipe,mechanism){
  const {labels,alphabet}=rearLock(recipe),a=mechanism.latches;
  const name={
    route:i=>'Cell '+(i+1)+' · '+(a[i]===8?'empty':'piece '+(a[i]+1)),
    crank:i=>'Cup '+(Math.floor(i/4)+1)+'-'+(i%4+1)+({0:' (I)',12:' (II)',3:' (III)',15:' (IV)'}[i]??'')+
      (i===a.at(-1)?' · ball':a.includes(i)?' · visited':''),
    whistle:i=>'Pipe '+labels[i],
    cipher:i=>'Digit '+i,
    pins:i=>'Lamp '+(i+1)+' · '+(a[i]?'lit':'dark'),
    ticket:i=>(i<3?'Outward ':'Return ')+[4,2,1][i%3]+(a[i]?' · punched':''),
    tokens:i=>i===7?'Return every peg':'Hole '+(i+1)+' · '+pegs[a[i]]
  }[recipe.type]??(i=>labels[i]+' dial · '+alphabet[a[i]]);
  return [
    ...labels.map((_,index)=>({type:'pawl',index,label:name(index)})),
    ...(recipe.type==='cipher'?[{type:'stamps',label:'Read the stamps on the case',
      says:fares.map(([mark,digit])=>markNames[['☉','☾','✦','◇'].indexOf(mark)]+' '+digit).join(', ')+'.'}]:[]),
    {type:'catch',label:'Pull the catch'}
  ];
}
export function availableControls(index,state){
  if(state.open)return [];
  const recipe=cases[index];
  if(recipe){
    if(!state.mechanism.open)return firstLock(recipe,state.mechanism);
    if(needsTile(recipe,state.mechanism))return [{type:'tile',label:'Take the loose piece of the print'}];
    return secondLock(recipe,state.mechanism);
  }
  const plaque={type:'plaque',label:'Read the plate on the back'};
  if(state.seal===0)return [...state.dials.map((mark,i)=>({type:'dial',index:i,label:'Dial '+(i+1)+' · '+markNames[mark]})),plaque];
  if(state.seal===1)return [...notches.map((mark,i)=>({type:'notch',index:i,label:'Slide the catch to '+mark+(state.slide===i?' · here':'')})),
    {type:'tray',label:'Look at the counting tray',says:'The tray holds four suns, four moons and four stars.'},plaque];
  if(!state.key)return [{type:'key',label:'Take the brass key'}];
  return [{type:'lock',label:state.inserted?'Turn the key':'Put the key in the lid'}];
}
