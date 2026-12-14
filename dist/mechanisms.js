const controls=(...rows)=>rows.map(([label,mark,x,y])=>({label,mark,x,y}));
export const cases=[
 null,
 {type:'route',title:'Crossing rail',size:[5.35,1.66,3.05],bevel:[.43,.40],wood:'#b37e48',metal:'#ad9063',layout:'top',opening:'slide',
 tip:'Start where you can fill a bottle.',note:'We filled our bottles at the Pump before crossing the Bridge. The Gate was shut, so our walk ended at the Mill.',
 hint:'Move the pin to Pump, then Bridge, then Mill.',
 controls:controls(['Pump','PUMP',.19,.66],['Bridge','BRIDGE',.40,.32],['Mill','MILL',.65,.66],['Gate','GATE',.83,.32]),solution:[0,1,2]},
 {type:'mirror',title:'Twin mirrors',size:[4.14,1.38,3.55],bevel:[.81,.81],wood:'#406680',metal:'#adb5b1',enamel:true,layout:'top',opening:'lift',
 tip:'Half of four is two. Count I as the first notch.',note:'The gauge had four notches. The left bank was halfway under. On the right, the water stood twice as high.',
 hint:'Turn the left mirror to II and the right mirror to IV.',
 controls:controls(['Turn left mirror','LEFT',.32,.49],['Turn right mirror','RIGHT',.68,.49]),solution:[0,1,1,1]},
 {type:'crank',title:'Missing-tooth crank',size:[4.14,2.77,3.42],bevel:[.20,.20],wood:'#79422a',metal:'#a47d4f',layout:'front',opening:'hinge',
 tip:'Look below the numbered slots. The bright slot holds the tooth.',note:'The triangle was my mark for a missing tooth. One dot for every full turn of the handle.',
 hint:'Fit the tooth in slot III, then turn the crank three times.',
 controls:controls(['Fit tooth in slot I','I',.20,.73],['Fit tooth in slot II','II',.34,.73],['Fit tooth in slot III','III',.48,.73],['Turn crank','CRANK',.75,.48]),solution:[2,3,3,3]},
 {type:'whistle',title:'Signal bellows',size:[5.83,1.63,2.42],bevel:[1.14,.66],wood:'#aa4434',metal:'#be935d',layout:'top',opening:'hinge',
 tip:'There are four puffs. Only the third is long.',note:'Ida’s signal, in the margin of my drawing. A dot for a short breath, a dash for a long one.   •  •  —  •',
 hint:'Press Short, Short, Long, Short. You can play with the sound off.',
 controls:controls(['Short puff','SHORT',.32,.57],['Long puff','LONG',.68,.57]),solution:[0,0,1,0]},
 {type:'cipher',title:'Ferry cipher wheel',size:[4.35,1.63,3.92],bevel:[.87,.91],wood:'#1d524b',metal:'#aeb5a4',enamel:true,layout:'top',opening:'slide',
 tip:'Advance each mark separately. The one after Diamond is Sun.',note:'Fare paid in three marks. Moon, Diamond, Star. The ferryman reckoned each one a place ahead on his wheel. Sun, Moon, Star, Diamond, then Sun again.',
 hint:'Set the ring to +1, then press Star, Sun, Diamond.',
 controls:controls(['Turn cipher ring','RING',.23,.52],['Enter Sun','☉',.49,.34],['Enter Moon','☾',.70,.34],['Enter Star','✦',.49,.69],['Enter Diamond','◇',.70,.69]),solution:[0,3,1,4]},
 {type:'pins',title:'Linked envelope seals',size:[5.27,1.12,3.57],bevel:[.44,.32],wood:'#944151',metal:'#b58177',layout:'top',opening:'lift',
 tip:'Raise both ends first. The middle pad can correct the two inside seals.',note:'The clasp came loose when only the outer seals stood proud. Each pair of neighbours shared a spring.',
 hint:'Press the three numbered pads once each and then lift the clasp.',
 controls:controls(['Press linked pad I','I',.24,.66],['Press linked pad II','II',.44,.66],['Press linked pad III','III',.64,.66],['Lift clasp','LIFT',.83,.66]),solution:[0,1,2,3]},
 {type:'ticket',title:'Tram ticket punch',size:[5.62,1.90,2.61],bevel:[.12,.12],wood:'#287465',metal:'#93b0a7',enamel:true,layout:'front',opening:'drawer',
 tip:'Count two stops from Market, without counting Market itself.',note:'The tram ran from Depot to Market to Hill to Pier. We boarded one stop after Depot and rode two stops towards the sea.',
 hint:'Set From to Market and To to Pier, then press Punch.',
 controls:controls(['Change departure','FROM',.24,.52],['Change destination','TO',.52,.52],['Punch ticket','PUNCH',.81,.52]),solution:[0,1,1,1,2]},
 {type:'clock',title:'Clock escapement',size:[3.98,2.25,4.07],bevel:[.92,.98],wood:'#252f49',metal:'#bc975e',layout:'top',opening:'hinge',
 tip:'It takes 15 minutes to reach six. How many minutes are left?',note:'We sat down at a quarter to six. Thirty-five minutes later the watch stopped.',
 hint:'Set the hours to 6 and the minutes to 20, then Wind.',
 controls:controls(['Advance hour hand','HOUR',.16,.52],['Advance minute hand','MIN',.82,.38],['Wind the clock','WIND',.82,.72]),solution:[0,0,0,0,0,0,1,1,1,1,2]},
 {type:'tokens',title:'Keepsake mosaic',size:[5.75,1.42,3.73],bevel:[1.12,.94],wood:'#bd8a4c',metal:'#bdab7f',layout:'top',opening:'slide',
 tip:'With Watch last, the other three must fit in the first three spaces.',note:'My watch came last. The mirror came immediately after the stone. The letter came later than the mirror.',
 hint:'The finished row reads Stone, Mirror, Letter, Watch from left to right.',
 controls:controls(['Keepsake slot 1','1',.18,.52],['Keepsake slot 2','2',.39,.52],['Keepsake slot 3','3',.61,.52],['Keepsake slot 4','4',.82,.52]),solution:[0,1,1,2,2,3]}
];
const notches=['I','II','III','IV'];
const stops=['Depot','Market','Hill','Pier'];
const tokens=['Stone','Mirror','Letter','Watch'];
export function mechanismState(){return {values:[0,0,0,0],entered:[],selected:-1,open:false}}
const correct=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
const matches=(state,result)=>correct(state.values.slice(0,result.length),result);
function addMark(state,index,answer){
  if(index!==answer[state.entered.length]){
    state.entered=[];
    return 'The lock clears.';
  }
  state.entered.push(index);
  state.open=state.entered.length===answer.length;
  return state.entered.length+' of '+answer.length+' correct.';
}
export function playMechanism(recipe,state,index){
  if(state.open||!Number.isInteger(index)||!recipe.controls[index])return '';
  const n=state.values;
  let message='';
  switch(recipe.type){
    case 'route': message=addMark(state,index,[0,1,2]);break;
    case 'mirror':
      n[index]=(n[index]+1)%4;state.open=matches(state,[1,3]);
      message='The mirror settles into notch '+notches[n[index]]+'.';break;
    case 'crank':
      if(index<3){
        n[0]=index+1;n[1]=0;message='Tooth fitted in '+notches[index]+'. Crank reset.';
      }else if(n[0]===3){
        n[1]++;state.open=n[1]===3;message='The crank catches. '+n[1]+' of 3 turns.';
      }else message='The crank slips.';
      break;
    case 'whistle': message=addMark(state,index,[0,0,1,0]);break;
    case 'cipher':
      if(index===0){
        n[0]=(n[0]+1)%4;state.entered=[];message='The ring reads +'+n[0]+'.';
      }else if(n[0]!==1){
        state.entered=[];message='The ring sticks.';
      }else message=addMark(state,index,[3,1,4]);
      break;
    case 'pins':
      if(index<3){n[index]^=1;n[index+1]^=1;message=n.map(v=>v?'Up':'Down').join(' · ');}
      else{state.open=matches(state,[1,0,0,1]);message='The clasp sticks.'}
      break;
    case 'ticket':
      if(index<2){n[index]=(n[index]+1)%4;message=(index===0?'From ':'To ')+stops[n[index]]+'.'}
      else{state.open=matches(state,[1,3]);message='The punch rejects that journey.'}
      break;
    case 'clock':
      if(index<2){
        n[index]=(n[index]+1)%12;
        message='The clock reads '+(n[0]||12)+':'+String(n[1]*5).padStart(2,'0')+'.';
      }else{state.open=matches(state,[6,4]);message='The spring unwinds.'}
      break;
    case 'tokens': {
      const current=tokenOrder(state);
      if(state.selected<0){state.selected=index;message='You lift the '+tokens[current[index]].toLowerCase()+' tile.'}
      else{
        const from=state.selected;
        [current[from],current[index]]=[current[index],current[from]];
        state.entered=current;
        state.selected=-1;
        state.open=correct(current,[0,1,2,3]);
        message='The tile clicks into its recess.';
      }
      break;
    }
  }
  return state.open?'The '+recipe.title.toLowerCase()+' releases.':message;
}
export function tokenOrder(state){return state.entered.length?[...state.entered]:[3,0,1,2]}
export function slotDisplay(recipe,state,index){
  const n=state.values;
  if(recipe.type==='mirror')return notches[n[index]];
  if(recipe.type==='cipher'&&index===0)return '+'+n[0];
  if(recipe.type==='ticket'&&index<2)return stops[n[index]];
  if(recipe.type==='clock'&&index<2)return index===0?String(n[0]||12):String(n[1]*5).padStart(2,'0');
  if(recipe.type==='tokens')return tokens[tokenOrder(state)[index]];
  return recipe.controls[index].mark;
}
export function solvedMechanism(recipe){
  const state=mechanismState();
  for(const index of recipe.solution)playMechanism(recipe,state,index);
  return state;
}
export function footprint(recipe){
  const [w,,d]=recipe.size,a=w/2,b=d/2,[x,z]=recipe.bevel;
  if(['clock','whistle','mirror'].includes(recipe.type)){
    const radius=recipe.type==='clock'?Math.min(a,b)*.96:recipe.type==='whistle'?b*.96:.54;
    const points=[];
    for(let i=0;i<4;i++){
      const cx=(i===0||i===3?-1:1)*(a-radius),cz=(i<2?-1:1)*(b-radius);
      for(let j=0;j<=8;j++){
        const angle=Math.PI+(i+j/8)*Math.PI/2;
        points.push([cx+radius*Math.cos(angle),cz+radius*Math.sin(angle)]);
      }
    }
    return points;
  }
  if(recipe.type==='tokens')return [[-a+.88,-b],[a-.88,-b],[a,-b+.46],[a,b-.46],[a-.88,b],[-a+.88,b],[-a,b-.46],[-a,-b+.46]];
  return [[-a+x,-b],[a-x,-b],[a,-b+z],[a,b-z],[a-x,b],[-a+x,b],[-a,b-z],[-a,-b+z]];
}
