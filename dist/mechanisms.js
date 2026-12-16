const controls=(...rows)=>rows.map(([label,mark,x,y])=>({label,mark,x,y}));
export const cases=[
 null,
 {type:'route',title:'Crossing rail',size:[5.35,1.66,3.05],bevel:[.43,.40],wood:'#b37e48',metal:'#ad9063',layout:'top',opening:'hinge',
 tip:'There is only one junction on the map.',note:'We came in through the iron bars and left by the waterwheel. Halfway through our walk Ida filled her flask. She put a pin at every stop, even the ones we passed twice.',
 hint:'Gate, Bridge, Pump, Bridge, Mill.',
 controls:controls(['Pump','PUMP',.19,.66],['Bridge','BRIDGE',.46,.32],['Mill','MILL',.65,.66],['Gate','GATE',.83,.32]),solution:[3, 1, 0, 1, 2]},
 {type:'mirror',title:'Twin mirrors',size:[4.14,1.38,3.55],bevel:[.81,.81],wood:'#406680',metal:'#adb5b1',enamel:true,layout:'top',opening:'lift',
 tip:'The two readings add up to ten.',note:'Eight divisions on each gauge. Together the banks measured ten feet. The right bank stood four feet higher than the left. The little cogs on the side each carried their right-hand neighbour.',
 hint:'Left III, right VII.',
 controls:controls(['Turn left mirror','LEFT',.32,.49],['Turn right mirror','RIGHT',.68,.49]),solution:[0, 0, 1, 1, 1, 1, 1, 1]},
 {type:'crank',title:'Missing-tooth crank',size:[4.14,2.77,3.42],bevel:[.20,.20],wood:'#79422a',metal:'#a47d4f',layout:'front',opening:'hinge',
 tip:'Each full turn records the shape of the fitted tooth.',note:'My side register counted the edges of each impression. Five turns left their impressions in the wax. Twice the shape of a honeycomb cell, once the face of a die, then twice the shape with the fewest sides.',
 hint:'Slot II for two turns, I for one, III for two.',
 controls:controls(['Fit tooth in slot I','I',.20,.73],['Fit tooth in slot II','II',.34,.73],['Fit tooth in slot III','III',.48,.73],['Turn crank','CRANK',.75,.48]),solution:[1, 3, 3, 0, 3, 2, 3, 3]},
 {type:'whistle',title:'Signal bellows',size:[5.83,1.63,2.42],bevel:[1.14,.66],wood:'#aa4434',metal:'#be935d',layout:'top',opening:'hinge',
 tip:'The return call exchanges each dot and dash.',note:'A dot was a short breath and a dash a long one. Ida called — • • • — — • • from the opposite bank. I kept her order, but every long breath of hers took a short one of mine, and every short one a long. The pipes remembered the length of each run of equal breaths, last run first.',
 hint:'Short, long, long, long, short, short, long, long.',
 controls:controls(['Short puff','SHORT',.32,.57],['Long puff','LONG',.68,.57]),solution:[0,1,1,1,0,0,1,1]},
 {type:'cipher',title:'Ferry cipher wheel',size:[4.35,1.63,3.92],bevel:[.87,.91],wood:'#1d524b',metal:'#aeb5a4',enamel:true,layout:'top',opening:'slide',
 tip:'The two fares determine the collar setting.',note:'Two passengers, one step forward apiece on the collar. His wheel ran Sun, Moon, Star, Diamond and round again. The return stub read Moon, Star, Star, Sun. Return fares were read backwards before the shift.',
 hint:'Ring +2, then Star, Sun, Sun, Diamond.',
 controls:controls(['Turn cipher ring','RING',.23,.52],['Enter Sun','☉',.49,.34],['Enter Moon','☾',.70,.34],['Enter Star','✦',.49,.69],['Enter Diamond','◇',.70,.69]),solution:[0, 0, 3, 1, 1, 4]},
 {type:'pins',title:'Linked envelope seals',size:[5.27,1.12,3.57],bevel:[.44,.32],wood:'#944151',metal:'#b58177',layout:'top',opening:'lift',
 tip:'Each fork advances both seals one step. Four steps bring a seal home.',note:'I kept tally of the strokes of each fork from rest. On the back each stamp borrowed one unit from its neighbour to the right, the last from the first. The stamps counted from zero to five and round again. The wax rose in four stages, zero to three, before dropping back. The third seal was flush. The two beside it were at full height. The first stood one step below them.',
 hint:'Press I twice, II once and III three times, then lift.',
 controls:controls(['Press linked pad I','I',.26,.66],['Press linked pad II','II',.44,.66],['Press linked pad III','III',.62,.66],['Lift clasp','LIFT',.85,.66]),solution:[0, 0, 1, 2, 2, 2, 3]},
 {type:'ticket',title:'Tram ticket punch',size:[5.62,1.90,2.61],bevel:[.12,.12],wood:'#287465',metal:'#93b0a7',enamel:true,layout:'front',opening:'drawer',
 tip:'The pier is the end of the line.',note:'Depot · Oak · Market · Mill · Hill · Park · Quay · Pier. She boarded two stops before Hill and rode to the end. On the way back she got off at the first stop after Park. Her outward ticket bore both distances in punched holes. The value of each hole was stamped beside it.',
 hint:'From Market to Pier, then punch.',
 controls:controls(['Change departure','FROM',.24,.52],['Change destination','TO',.52,.52],['Punch ticket','PUNCH',.81,.52]),solution:[0, 0, 1, 1, 1, 1, 1, 1, 1, 2]},
 {type:'clock',title:'Clock escapement',size:[3.98,2.25,4.07],bevel:[.92,.98],wood:'#252f49',metal:'#bc975e',layout:'top',opening:'hinge',
 tip:'The clock was slow. Its hands showed an earlier time.',note:'My three small clocks counted real time before six, real time after six and time lost, each in five-minute divisions. We sat down at a quarter to six. Forty-five minutes later my watch stopped. It had been running ten minutes slow ever since the flood. I copied its hands before winding it.',
 hint:'Set 6:20 and wind.',
 controls:controls(['Advance hour hand','HOUR',.16,.50],['Advance minute hand','MIN',.84,.32],['Wind the clock','WIND',.84,.74]),solution:[0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2]},
 {type:'tokens',title:'Keepsake mosaic',size:[5.75,1.42,3.73],bevel:[1.12,.94],wood:'#bd8a4c',metal:'#bdab7f',layout:'top',opening:'slide',
 tip:'There is a single space between the letter and the watch.',note:'I numbered them from the left, starting at one. The names underneath were a reflection of the row above. Each brass lever traded its two neighbours. One keepsake lay between the letter and the watch. The stone rested immediately to the right of the letter. Nothing lay between the watch and the mirror, and the mirror lay farther right than the stone.',
 hint:'Letter, Stone, Watch, Mirror.',
 controls:controls(['Keepsake slot 1','1',.18,.52],['Keepsake slot 2','2',.39,.52],['Keepsake slot 3','3',.61,.52],['Keepsake slot 4','4',.82,.52]),solution:[0, 3, 2, 3]}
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
      n[index]=(n[index]+8+direction)%8;state.open=matches(state,[2,6]);
      message='The mirror settles into notch '+notches[n[index]]+'.';break;
    case 'crank':
      if(index<3){
        n[0]=index+1;message='Tooth fitted in '+notches[index]+'.';
      }else if(n[0]){
        message=addMark(state,n[0]-1,[1,1,0,2,2]);
      }else message='The crank slips.';
      break;
    case 'whistle': message=addMark(state,index,recipe.solution);break;
    case 'cipher':
      if(index===0){
        n[0]=(n[0]+4+direction)%4;state.entered=[];message='The ring reads +'+n[0]+'.';
      }else message=addMark(state,index,[3,1,1,4],n[0]===2);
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
        state.open=correct(current,[2,0,3,1]);
        message='The tile clicks into its recess.';
      }
      break;
    }
  }
  if(state.open)state.latches=initialLock(recipe);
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
// The back asks a second question about the evidence on the first face.
// Labels read left to right with the player behind the box.
const registers={
  route:[['BRIDGE','PUMP','STOPS'],[2,1,5],'Count visits on the walk, including both ends and every return.'],
  mirror:[['GAP','MEAN','LOW'],[3,4,2],'Compare the gauges, average them, then take the lower reading.'],
  crank:[['FIRST','MIDDLE','LAST'],[6,4,3],'Count the sides of the shapes impressed on turns one, three and five.'],
  whistle:[['I','II','III'],[1,1,2,0],'Group consecutive identical breaths. Read the lengths of those groups from the end.'],
  cipher:[['MOON','SUN','STAR'],[0,3,1],'Where does each named mark land after the shift?'],
  pins:[['LEFT','CENTRE','RIGHT'],[2,1,3],'Count the strokes each fork needed from rest. The back stamps wrap between zero and five.'],
  ticket:[['OUT  4','2','1','BACK  4','2','1'],[1,0,1,0,1,1],'Add the punched values in each group to make the distance travelled on that leg.'],
  clock:[['TO VI','PAST VI','LOST'],[3,6,2],'In five-minute divisions, count real time before six, real time after six and time lost by the watch.'],
  tokens:[['I','II','III'],[1,3,0,2],'The names below are in reverse order. A lever swaps the names either side of it.']
};
export function initialLock(recipe){
  if(recipe.type==='tokens')return [0,3,1,2];
  return Array(registers[recipe.type][0].length).fill(0);
}
export function rearLock(recipe){
  const [labels,targets,tip]=registers[recipe.type];
  const mount={route:'front',mirror:'right',crank:'left',whistle:'front',cipher:'left',pins:'back',ticket:'back',clock:'drawer',tokens:'front'}[recipe.type];
  const alphabet={clock:Array.from({length:12},(_,i)=>String(i)),cipher:['◇','☉','☾','✦'],tokens:tokens,mirror:notches,
    pins:['0','I','II','III','IV','V'],crank:['–','I','II','III','IV','V','VI']}[recipe.type];
  return {labels,targets,tip,mount,alphabet,linked:recipe.type==='mirror'};
}
export function rearUnlocked(recipe,state){
  return state.open&&correct(recipe.type==='whistle'?state.echo:state.latches,rearLock(recipe).targets);
}
export function turnPawl(recipe,state,index,direction=1){
  if(![1,-1].includes(direction)||!state.open||!Number.isInteger(index)||index<0||index>=rearLock(recipe).labels.length)return false;
  if(recipe.type==='ticket'){
    state.latches[index]^=1;
    return true;
  }
  if(recipe.type==='tokens'){
    const a=state.latches;
    [a[index],a[index+1]]=[a[index+1],a[index]];
    return true;
  }
  if(recipe.type==='whistle'){
    if(state.echo.length===4)state.echo=[];
    state.echo.push(index);
    return true;
  }
  if(recipe.type==='pins'){
    const next=(index+1)%3;
    state.latches[next]=(state.latches[next]+6-direction)%6;
  }
  const {alphabet,linked}=rearLock(recipe);
  const modulus=alphabet?.length??10;
  for(let i=index;i<=Math.min(2,index+Number(linked));i++)
    state.latches[i]=(state.latches[i]+modulus+direction)%modulus;
  return true;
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
