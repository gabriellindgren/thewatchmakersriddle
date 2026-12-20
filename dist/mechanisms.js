const controls=(...rows)=>rows.map(([label,mark,x,y])=>({label,mark,x,y}));
export const cases=[
 null,
 {type:'route',title:'Crossing rail',size:[5.35,1.66,3.05],bevel:[.43,.40],wood:'#b37e48',metal:'#ad9063',layout:'top',opening:'hinge',
 tip:'The mill, gate and pump are the three stops. The lines show how we got between them.',note:'I grind without teeth. I guard without eyes. I drink from the earth and pour from my mouth. Those were our three stops, in that order. Twice between them we walked on water without wetting our boots. A scrap stayed on the far bank. Ida left the bottom right corner of her picture bare.',
 hint:'Mill, Bridge, Gate, Bridge, Pump.',
 controls:controls(['Pump','PUMP',.19,.66],['Bridge','BRIDGE',.46,.32],['Mill','MILL',.65,.66],['Gate','GATE',.83,.32]),solution:[2, 1, 3, 1, 0]},
 {type:'mirror',title:'Twin mirrors',size:[4.14,1.38,3.55],bevel:[.81,.81],wood:'#406680',metal:'#adb5b1',enamel:true,layout:'top',opening:'lift',
 tip:'Two different readings between I and VIII multiply to sixteen.',note:'Ida drew a rectangle in the mud. The two gauges gave its sides in feet. Sixteen square tiles, a foot across, covered it exactly. The left bank was shorter. Her little wheels always took their neighbour on the right along for the ride.',
 hint:'Left II, right VIII.',
 controls:controls(['Turn left mirror','LEFT',.32,.49],['Turn right mirror','RIGHT',.68,.49]),solution:[0, 1, 1, 1, 1, 1, 1, 1]},
 {type:'crank',title:'Missing-tooth crank',size:[4.14,2.77,3.42],bevel:[.20,.20],wood:'#79422a',metal:'#a47d4f',layout:'front',opening:'hinge',
 tip:'Count the sides. The first impression repeats in fourth place, the second in fifth.',note:'Five impressions in the wax. I counted twenty-two corners. All three teeth had their turn. Between a shape and its twin lay two others. The bees made the first. On the lid, a silver visitor called at every cup just once, keeping the numbered appointments in order.',
 hint:'II, III, I, II, III. Turn the crank once after each fitting.',
 controls:controls(['Fit tooth in slot I','I',.20,.73],['Fit tooth in slot II','II',.34,.73],['Fit tooth in slot III','III',.48,.73],['Turn crank','CRANK',.75,.48]),solution:[1, 3, 2, 3, 0, 3, 1, 3, 2, 3]},
 {type:'whistle',title:'Signal bellows',size:[5.83,1.63,2.42],bevel:[1.14,.66],wood:'#aa4434',metal:'#be935d',layout:'top',opening:'hinge',
 tip:'A run ends when the length of the breath changes. The runs alternate long and short.',note:'Eight breaths in four runs. I began long. My second run was a single breath, my first three times as many. The last two runs were twins in length. Across the river, the pipes counted each run and sent the counts home in reverse.',
 hint:'Long, long, long, short, long, long, short, short.',
 controls:controls(['Short puff','SHORT',.32,.57],['Long puff','LONG',.68,.57]),solution:[1,1,1,0,1,1,0,0]},
 {type:'cipher',title:'Ferry cipher wheel',size:[4.35,1.63,3.92],bevel:[.87,.91],wood:'#1d524b',metal:'#aeb5a4',enamel:true,layout:'top',opening:'slide',
 tip:'How many forward steps separate Sun and Diamond? Apply that same distance to each symbol, starting at the end of the stub.',note:'The ferryman turned Sun to Diamond in one forward shift. His round was Sun, Moon, Star, Diamond. He read the return stub from the tail before shifting it. Mine said Moon, Star, Diamond, Moon. His four numbered seals went in this order — a wish at night, the maker of day, the cutter of glass, the borrower of light.',
 hint:'Ring +3, then Sun, Star, Moon, Sun.',
 controls:controls(['Turn cipher ring','RING',.23,.52],['Enter Sun','☉',.49,.34],['Enter Moon','☾',.70,.34],['Enter Star','✦',.49,.69],['Enter Diamond','◇',.70,.69]),solution:[0, 0, 0, 1, 3, 2, 1]},
 {type:'pins',title:'Linked envelope seals',size:[5.27,1.12,3.57],bevel:[.44,.32],wood:'#944151',metal:'#b58177',layout:'top',opening:'lift',
 tip:'Each tower can hold zero through three. Try the possible heights of the twins. Each fork raises both of its neighbours.',note:'Four wax towers held eight measures between them. The even towers were twins. The first fell one measure short of the second, and the third was the shortest of all. At the fourth measure the wax melted to nothing. The letter slipped away when every window went dark. Each wick stirred its neighbours by the edges alone.',
 hint:'The heights are 2, 3, 0, 3. Press I twice, II once and III three times, then lift.',
 controls:controls(['Press linked pad I','I',.26,.66],['Press linked pad II','II',.44,.66],['Press linked pad III','III',.62,.66],['Lift clasp','LIFT',.85,.66]),solution:[0, 0, 1, 2, 2, 2, 3]},
 {type:'ticket',title:'Tram ticket punch',size:[5.62,1.90,2.61],bevel:[.12,.12],wood:'#287465',metal:'#93b0a7',enamel:true,layout:'front',opening:'drawer',
 tip:'One penny per gap. Split eight pennies between the two journeys with a difference of two. Count backwards from the pier.',note:'Depot · Oak · Market · Mill · Hill · Park · Quay · Pier. She turned back at the last bell, where the street walked out over the sea. A penny for each gap between stops. Both tickets together cost as many pennies as there are names on the line. The journey home cost two pennies less. Each hole was worth its mark.',
 hint:'Market to Pier. Punch once.',
 controls:controls(['Change departure','FROM',.24,.52],['Change destination','TO',.52,.52],['Punch ticket','PUNCH',.81,.52]),solution:[0, 0, 1, 1, 1, 1, 1, 1, 1, 2]},
 {type:'clock',title:'Clock escapement',size:[3.98,2.25,4.07],bevel:[.92,.98],wood:'#252f49',metal:'#bc975e',layout:'top',opening:'hinge',
 tip:'Divide forty-five minutes into three equal shares. The watch showed an earlier time than the town clock.',note:'The six strokes of the town clock divided our forty-five minutes together. Twice as much lay after the hour as before. My watch stopped when we parted. It was slow by a third of the time we spent after six. In the drawer, each tooth remembers five minutes.',
 hint:'Set 6:20 and wind.',
 controls:controls(['Advance hour hand','HOUR',.16,.50],['Advance minute hand','MIN',.84,.32],['Wind the clock','WIND',.84,.74]),solution:[0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2]},
 {type:'tokens',title:'Keepsake mosaic',size:[5.75,1.42,3.73],bevel:[1.12,.94],wood:'#bd8a4c',metal:'#bdab7f',layout:'top',opening:'slide',
 tip:'The letter is speaking. The mirror has two neighbours. The stone has to touch the watch.',note:'I carry your voice in your own hand. One keepsake stood between me and the one with hands but no arms. The one that gives your face back touched us both. The pebble lay beyond me to the right, touching the timekeeper. Behind us two families exchanged shores. Gold went east, silver west, a step at a time or a leap over a stranger.',
 hint:'Letter, Mirror, Watch, Stone.',
 controls:controls(['Keepsake slot 1','1',.18,.52],['Keepsake slot 2','2',.39,.52],['Keepsake slot 3','3',.61,.52],['Keepsake slot 4','4',.82,.52]),solution:[0, 3, 1, 2, 2, 3]}
];
const notches=['I','II','III','IV','V','VI','VII','VIII'];
const stops=['Depot','Oak','Market','Mill','Hill','Park','Quay','Pier'];
const tokens=['Stone','Mirror','Letter','Watch'];
export function mechanismState(){return {revision:2,echo:[],values:[0,0,0,0],entered:[],selected:-1,open:false,latches:[0,0,0]}}
const correct=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
const matches=(state,result)=>correct(state.values.slice(0,result.length),result);
// A pin records a stroke, never whether it was correct.
function addMark(state,index,answer,aligned=true){
  state.entered.push(index);
  if(state.entered.length<answer.length)return 'A pin rises.';
  state.open=aligned&&correct(state.entered,answer);
  if(!state.open)state.entered=[];
  return 'The lock clears.';
}
export function playMechanism(recipe,state,index,direction=1){
  if(![1,-1].includes(direction)||state.open||!Number.isInteger(index)||!recipe.controls[index])return '';
  const n=state.values;
  let message='';
  switch(recipe.type){
    case 'route': message=addMark(state,index,recipe.solution);break;
    case 'mirror':
      n[index]=(n[index]+8+direction)%8;state.open=matches(state,[1,7]);
      message='The mirror settles into notch '+notches[n[index]]+'.';break;
    case 'crank':
      if(index<3){
        n[0]=index+1;message='Tooth fitted in '+notches[index]+'.';
      }else if(n[0]){
        message=addMark(state,n[0]-1,[1,2,0,1,2]);
      }else message='The crank slips.';
      break;
    case 'whistle': message=addMark(state,index,recipe.solution);break;
    case 'cipher':
      if(index===0){
        n[0]=(n[0]+4+direction)%4;state.entered=[];message='The ring reads +'+n[0]+'.';
      }else message=addMark(state,index,[1,3,2,1],n[0]===3);
      break;
    case 'pins':
      if(index<3){for(const j of [index,index+1])n[j]=(n[j]+1)%4;message=n.join(' · ');}
      else{state.open=matches(state,[2,3,0,3]);message='The clasp sticks.'}
      break;
    case 'ticket':
      if(index<2){n[index]=(n[index]+8+direction)%8;message=(index===0?'From ':'To ')+stops[n[index]]+'.'}
      else{state.open=matches(state,[2,7]);message='The punch rejects that journey.'}
      break;
    case 'clock':
      if(index<2){
        n[index]=(n[index]+12+direction)%12;
        message='The clock reads '+(n[0]||12)+':'+String(n[1]*5).padStart(2,'0')+'.';
      }else{state.open=matches(state,[6,4]);message='The winding stem springs back.'}
      break;
    case 'tokens': {
      const current=tokenOrder(state);
      if(state.selected<0){state.selected=index;message='You lift the '+tokens[current[index]].toLowerCase()+' tile.'}
      else{
        const from=state.selected;
        [current[from],current[index]]=[current[index],current[from]];
        state.entered=current;
        state.selected=-1;
        state.open=correct(current,[2,1,3,0]);
        message='The tile clicks into its recess.';
      }
      break;
    }
  }
  if(state.open){
    state.latches=initialLock(recipe);
    if(recipe.type==='route')state.tileSeated=false;
  }
  return state.open?'A catch releases.':message;
}
export function tokenOrder(state){return state.entered.length?[...state.entered]:[3,0,1,2]}
export function slotDisplay(recipe,state,index){
  const n=state.values;
  if(recipe.type==='mirror')return notches[n[index]];
  if(recipe.type==='cipher'&&index===0)return '+'+n[0];
  if(recipe.type==='ticket'&&index<2)return recipe.controls[index].mark+' · '+stops[n[index]];
  if(recipe.type==='clock'&&index<2)return index===0?String(n[0]||12):String(n[1]*5).padStart(2,'0');
  if(recipe.type==='tokens')return tokens[tokenOrder(state)[index]];
  return recipe.controls[index].mark;
}
export function solvedMechanism(recipe){
  const state=mechanismState();
  for(const index of recipe.solution)playMechanism(recipe,state,index);
  return state;
}
// The first mechanism releases a second, independent movement.
export const fares=[['✦',7],['☉',2],['◇',8],['☾',4]];
const registers={
  route:[9,[0,1,2,3,4,5,6,7,8],'Only a tile beside the empty square can slide. The miniature shows the complete print. Leave its lower right corner empty.','front'],
  mirror:[['GAP','MEAN','LOW'],[5,4,1],'Compare the gauges, average them, then take the lower reading.','right'],
  crank:[16,[],'Follow the grooves on the lid. Visit every cup once, taking the corners in numeral order. The preceding cup undoes a move.','top'],
  whistle:[['I','II','III'],[1,1,0,2],'Group identical breaths. Read the lengths of those groups from the end.','front'],
  cipher:[10,fares.map(([,digit])=>digit),'Match the four symbols in the ledger with the stamped digits around the case.','left'],
  pins:[10,Array(10).fill(0),'Each lamp switches a cross. All ten must go dark.','back'],
  ticket:[6,[1,0,1,0,1,1],'Add the punched values on each ticket to make the distance travelled on that leg.','top'],
  clock:[['TO VI','PAST VI','LOST'],[3,6,2],'In five-minute divisions, count real time before six, real time after six and time lost by the watch.','drawer'],
  tokens:[8,[2,2,2,0,1,1,1],'Exchange the two trios. A peg may only jump a peg of the other colour. The circular arrow returns everyone home.','back']
};
export const corners=[0,12,3,15];
export function initialLock(recipe){
  switch(recipe.type){
    case 'route':return [1,4,3,7,8,2,0,6,5];
    case 'crank':return [0];
    case 'cipher':return [];
    case 'pins':return [1,1,0,0,0,1,1,1,1,1];
    case 'tokens':return [1,1,1,0,2,2,2];
    case 'ticket':return Array(6).fill(0);
    default:return [0,0,0];
  }
}
export function rearLock(recipe){
  const [keys,targets,tip,mount]=registers[recipe.type];
  const labels=Array.isArray(keys)?keys:Array.from({length:keys},(_,i)=>String(i));
  const alphabet={clock:Array.from({length:12},(_,i)=>String(i)),mirror:notches}[recipe.type];
  return {labels,targets,tip,mount,alphabet,linked:recipe.type==='mirror'};
}
const distance=(a,b,w)=>Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w));
export function validLock(recipe,a){
  if(!Array.isArray(a)||!a.every(n=>Number.isInteger(n)&&n>=0))return false;
  const initial=initialLock(recipe);
  switch(recipe.type){
    case 'crank':return a[0]===0&&new Set(a).size===a.length&&a.every((n,i)=>n<16&&(!i||distance(n,a[i-1],4)===1));
    case 'cipher':return a.length<=4&&a.every(n=>n<10);
    case 'route':{
      const tiles=a.filter(n=>n!==8);
      const inversions=tiles.reduce((total,n,i)=>total+tiles.slice(i+1).filter(x=>x<n).length,0);
      return a.length===9&&new Set(a).size===9&&a.every(n=>n<9)&&inversions%2===0;
    }
    case 'tokens':return correct([...a].sort(),initial.sort());
    default:return a.length===initial.length&&a.every(n=>n<(rearLock(recipe).alphabet?.length??2));
  }
}
export function needsTile(recipe,state){
  return recipe.type==='route'&&state.open&&state.tileSeated!==true;
}
export function collectTile(recipe,state){
  if(!needsTile(recipe,state))return false;
  state.tileSeated=true;
  return true;
}
export function secondaryReady(recipe,state){
  return state.open&&!needsTile(recipe,state);
}
export function rearUnlocked(recipe,state){
  if(!secondaryReady(recipe,state))return false;
  if(recipe.type==='crank')return state.latches.length===16&&correct(state.latches.filter(n=>corners.includes(n)),corners);
  return correct(recipe.type==='whistle'?state.echo:state.latches,rearLock(recipe).targets);
}
export function turnPawl(recipe,state,index,direction=1){
  if(![1,-1].includes(direction)||!secondaryReady(recipe,state)||!Number.isInteger(index)||index<0||index>=rearLock(recipe).labels.length)return false;
  const a=state.latches;
  switch(recipe.type){
    case 'route':{
      const gap=a.indexOf(8);
      if(distance(index,gap,3)!==1)return false;
      [a[index],a[gap]]=[8,a[index]];
      break;
    }
    case 'crank':
      if(index===a.at(-2))a.pop();
      else if(index===0)a.splice(1);
      else if(distance(index,a.at(-1),4)!==1||a.includes(index))return false;
      else a.push(index);
      break;
    case 'cipher':
      if(a.length===4)a.length=0;
      a.push(index);
      break;
    case 'pins':
      a.forEach((v,i)=>{if(distance(i,index,5)<=1)a[i]^=1});
      break;
    case 'ticket':a[index]^=1;break;
    case 'tokens':{
      if(index===7){state.latches=initialLock(recipe);break}
      const gap=a.indexOf(0),delta=gap-index;
      if(!a[index]||Math.abs(delta)>2||Math.sign(delta)!==(a[index]===1?1:-1))return false;
      if(Math.abs(delta)===2&&a[(gap+index)/2]===a[index])return false;
      [a[gap],a[index]]=[a[index],0];
      break;
    }
    case 'whistle':
      if(state.echo.length===4)state.echo=[];
      state.echo.push(index);
      break;
    default:{
      const {alphabet,linked}=rearLock(recipe);
      for(let i=index;i<=Math.min(2,index+Number(linked));i++)a[i]=(a[i]+alphabet.length+direction)%alphabet.length;
    }
  }
  return true;
}
const marblePath=[4,8,12,13,9,5,1,2,3,7,6,10,11,15,14];
const pegMoves=[2,4,5,3,1,0,2,4,6,5,3,1,2,4,3];
const shortest=(from,to,size)=>{
  const ahead=(to-from+size)%size;
  return ahead<=size/2?Array(ahead).fill(1):Array(size-ahead).fill(-1);
};
// Search from both ends so even a thoroughly mixed print resolves at once.
function slidePrint(from,to){
  const key=a=>a.join('');
  if(key(from)===key(to))return [];
  const sides=[from,to].map(a=>({seen:new Map([[key(a),null]]),edge:[a]}));
  const trail=(side,k)=>{
    const steps=[];
    for(let link=side.seen.get(k);link;link=side.seen.get(link.back))steps.push(link);
    return steps;
  };
  while(sides.every(side=>side.edge.length)){
    const turn=sides[0].edge.length<=sides[1].edge.length?0:1;
    const side=sides[turn],other=sides[1-turn],next=[];
    for(const a of side.edge){
      const gap=a.indexOf(8);
      for(let i=0;i<9;i++){
        if(distance(i,gap,3)!==1)continue;
        const b=[...a];[b[i],b[gap]]=[8,a[i]];
        const k=key(b);
        if(side.seen.has(k))continue;
        side.seen.set(k,{back:key(a),index:i,gap});
        next.push(b);
        if(other.seen.has(k)){
          return [...trail(sides[0],k).reverse().map(step=>step.index),...trail(sides[1],k).map(step=>step.gap)];
        }
      }
    }
    side.edge=next;
  }
  return [];
}
// The moves that finish the second lock from wherever the player left it.
export function solveLock(recipe,state){
  if(!secondaryReady(recipe,state)||rearUnlocked(recipe,state))return [];
  const a=state.latches,{targets,alphabet,linked}=rearLock(recipe);
  const steps=list=>list.map(index=>[index,1]);
  // Four entries fill a register. The next one clears it.
  const enter=current=>steps(current.length<4&&current.every((n,i)=>n===targets[i])?targets.slice(current.length):
    [...Array((4-current.length)%4).fill(targets[0]),...targets]);
  switch(recipe.type){
    case 'route':return steps(slidePrint(a,targets));
    case 'crank':{
      const path=[0,...marblePath];
      return steps(a.every((n,i)=>n===path[i])?path.slice(a.length):path);
    }
    case 'whistle':return enter(state.echo);
    case 'cipher':return enter(a);
    case 'pins':
      for(let set=0;set<1024;set++){
        const left=a.map((value,i)=>targets.reduce((sum,_,j)=>sum^(set>>j&1&Number(distance(i,j,5)<=1)),value));
        if(left.every((value,i)=>value===targets[i]))return steps(targets.flatMap((_,j)=>set>>j&1?[j]:[]));
      }
      return [];
    case 'ticket':return steps(a.flatMap((value,i)=>value===targets[i]?[]:[i]));
    case 'tokens':return steps(correct(a,initialLock(recipe))?pegMoves:[7,...pegMoves]);
    default:{
      const moves=[],size=alphabet.length;
      let carried=0;
      a.forEach((value,i)=>{
        const turns=shortest((value+carried+size)%size,targets[i],size);
        moves.push(...turns.map(direction=>[i,direction]));
        carried=linked?turns.reduce((sum,n)=>sum+n,0):0;
      });
      return moves;
    }
  }
}
export function footprint(recipe){
  const [w,,d]=recipe.size,a=w/2,b=d/2,[x,z]=recipe.bevel;
  if(['clock','whistle','mirror'].includes(recipe.type)){
    const radius=recipe.type==='clock'?Math.min(a,b)*.96:recipe.type==='whistle'?b*.96:.54;
    const points=[];
    for(let i=0;i<4;i++){
      const cx=(i===0||i===3?-1:1)*(a-radius),cz=(i<2?-1:1)*(b-radius);
      for(let j=0;j<=20;j++){
        const angle=Math.PI+(i+j/20)*Math.PI/2;
        points.push([cx+radius*Math.cos(angle),cz+radius*Math.sin(angle)]);
      }
    }
    return points;
  }
  if(recipe.type==='tokens')return [[-a+.88,-b],[a-.88,-b],[a,-b+.46],[a,b-.46],[a-.88,b],[-a+.88,b],[-a,b-.46],[-a,-b+.46]];
  return [[-a+x,-b],[a-x,-b],[a,-b+z],[a,b-z],[a-x,b],[-a+x,b],[-a,b-z],[-a,-b+z]];
}
