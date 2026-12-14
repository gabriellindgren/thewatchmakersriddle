import {slotDisplay,tokenOrder} from './mechanisms.js';
const W=960,H=420,tau=Math.PI*2;
const brass='#ceb58b';
const at=(recipe,index)=>[recipe.controls[index].x*W,recipe.controls[index].y*H];
function line(ctx,x,y,u,v,color,width=2){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
}
function circle(ctx,x,y,r,fill,stroke,width=2){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function text(ctx,value,x,y,size=25,color='#ead5ae'){
  ctx.font=size+'px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(value,x,y);
}
function pad(ctx,x,y,w,h,top='#76634a'){
  const gradient=ctx.createLinearGradient(x,y-h/2,x,y+h/2);
  gradient.addColorStop(0,top);gradient.addColorStop(.14,'#5d482e');gradient.addColorStop(.86,'#30281e');gradient.addColorStop(1,'#635139');
  ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,13);ctx.fillStyle=gradient;ctx.fill();
  ctx.strokeStyle=brass;ctx.lineWidth=3;ctx.stroke();
}
function hand(ctx,x,y,length,angle,color,width){
  line(ctx,x,y,x+Math.sin(angle)*length,y-Math.cos(angle)*length,color,width);
}
function cog(ctx,x,y,r,teeth,angle,color){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.beginPath();
  for(let n=0;n<teeth*4;n++){
    const a=n/(teeth*4)*tau,d=n%4===0||n%4===3?r*.83:r;
    ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d);
  }
  ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#a98252';ctx.lineWidth=3;ctx.stroke();
  circle(ctx,0,0,r*.58,'#292118','#776040',3);
  for(let i=0;i<5;i++){
    const a=i/5*tau;
    line(ctx,0,0,Math.sin(a)*r*.60,Math.cos(a)*r*.60,color,10);
  }
  circle(ctx,0,0,r*.19,'#9b7955',brass,3);ctx.restore();
}
export function drawMechanism(ctx,recipe,state){
  ctx.clearRect(0,0,W,H);
  const surface=ctx.createLinearGradient(0,0,W,H);
  surface.addColorStop(0,recipe.wood);
  surface.addColorStop(.44,'#191a16');surface.addColorStop(1,recipe.wood);
  ctx.beginPath();ctx.roundRect(3,3,W-6,H-6,25);ctx.fillStyle=surface;ctx.fill();
  ctx.strokeStyle=recipe.metal;ctx.lineWidth=6;ctx.stroke();
  for(let i=0;i<260;i++){
    const x=(i*89)%900+30,y=(i*137)%360+30;
    line(ctx,x,y,x+4+i%26,y+(i%3)*.51,'#ad987428',.85);
  }
  for(const x of [30,W-30])for(const y of [28,H-28]){
    circle(ctx,x,y,8,'#a9875c','#2b2116',2);
    line(ctx,x-4,y+2,x+4,y-2,'#271a12',2);
  }
  text(ctx,recipe.title.toUpperCase(),W/2,36,26,brass);
  const n=state.values;
  const block=(i,w=134,h=80,caption=recipe.controls[i].mark)=>{
    const [x,y]=at(recipe,i);pad(ctx,x,y,w,h);text(ctx,caption,x,y,28);
  };
  switch(recipe.type){
    case 'route':
      ctx.beginPath();ctx.moveTo(...at(recipe,0));
      for(let i=1;i<4;i++)ctx.lineTo(...at(recipe,i));
      ctx.strokeStyle='#130e09';ctx.lineWidth=25;ctx.stroke();
      ctx.strokeStyle='#8c6b43';ctx.lineWidth=10;ctx.stroke();
      recipe.controls.forEach(({mark},i)=>{
        const [x,y]=at(recipe,i),here=state.entered.at(-1)===i;
        circle(ctx,x,y,52,'#27211a','#96754c',4);
        circle(ctx,x,y,here?22:12,here?'#d9b77d':'#765934','#e0ba85',2);
        text(ctx,mark,x,y+76,24);
      });break;
    case 'mirror':
      for(let i=0;i<2;i++){
        const [x,y]=at(recipe,i);
        line(ctx,i?W*.92:W*.08,H*.49,x,y,'#b2d8d27b',4);
        if(n[i]===[1,3][i])line(ctx,x,y,W*.5,H*.77,'#c7fcde',6);
        circle(ctx,x,y,92,'#18262c','#a0acaa',3);
        ctx.save();ctx.translate(x,y);ctx.rotate(n[i]*Math.PI/2+.24);
        const sheen=ctx.createLinearGradient(-55,-35,55,35);
        sheen.addColorStop(0,'#527279');sheen.addColorStop(.52,'#d7e4dc');sheen.addColorStop(1,'#57787e');
        ctx.fillStyle=sheen;ctx.fillRect(-57,-35,114,70);ctx.strokeStyle='#c3c4b8';ctx.lineWidth=3;ctx.strokeRect(-57,-35,114,70);
        ctx.restore();
        text(ctx,slotDisplay(recipe,state,i),x,y+123);
      }break;
    case 'crank': {
      cog(ctx,W*.36,H*.38,87,12,n[1]*.61,'#8e653e');
      cog(ctx,W*.56,H*.42,100,14,-n[1]*.52,'#674d2e');
      for(let i=0;i<3;i++){
        const [x,y]=at(recipe,i);pad(ctx,x,y,86,75,n[0]===i+1?'#e7c994':'#746345');text(ctx,recipe.controls[i].mark,x,y);
      }
      text(ctx,'▲',recipe.controls[2].x*W,373,32);
      for(let j=0;j<3;j++)circle(ctx,W*.75+(j-1)*35,365,9,j<n[1]?'#ffde88':'#281b11',brass);
      const [x,y]=at(recipe,3),angle=n[1]*tau*.335+.74;
      circle(ctx,x,y,78,'#58452b',brass,5);
      hand(ctx,x,y,56,angle,'#c6a674',19);
      circle(ctx,x+Math.sin(angle)*56,y-Math.cos(angle)*56,15,'#312114',brass,3);
      text(ctx,'CRANK',x,y+110,24);
      break;
    }
    case 'whistle':
      recipe.controls.forEach(({mark},i)=>{
        const [x,y]=at(recipe,i);
        pad(ctx,x,y,i?258:183,112,i?'#88663c':'#a78954');
        for(let l=-3;l<=3;l++)line(ctx,x+l*17,y-39,x+l*17,y+8,'#292218',5);
        text(ctx,mark,x,y+32,23);
      });
      state.entered.forEach((v,i)=>line(ctx,W*.39+i*74,H*.25,W*.39+i*74+(v?46:20),H*.25,'#dfba80',6));
      break;
    case 'cipher': {
      const [x,y]=at(recipe,0);
      circle(ctx,x,y,114,'#53472e',brass,4);
      for(let i=0;i<16;i++){
        const a=i/16*tau;line(ctx,x+Math.cos(a)*91,y+Math.sin(a)*91,x+Math.cos(a)*102,y+Math.sin(a)*102,brass,2);
      }
      hand(ctx,x,y,84,n[0]*Math.PI/2,'#d4b87b',11);
      circle(ctx,x,y,32,'#30261b',brass,2);text(ctx,'+'+n[0],x,y,29);
      for(let i=1;i<5;i++)block(i,151,87);
      text(ctx,state.entered.map(v=>recipe.controls[v].mark).join('   '),570,375,30);
      break;
    }
    case 'pins':
      for(let i=0;i<4;i++){
        const x=W*(.21+i*.18),y=H*.30;
        circle(ctx,x,y,39,'#25201a',brass,3);
        circle(ctx,x,y-(n[i]?12:0),n[i]?27:19,n[i]?'#d2a975':'#5e4932','#c9a779',2);
      }
      for(let i=0;i<4;i++)block(i);
      break;
    case 'ticket':
      recipe.controls.forEach(({mark},i)=>{
        const [x,y]=at(recipe,i);
        if(i<2){block(i,223,105,slotDisplay(recipe,state,i));text(ctx,mark,x,y-79,23)}
        else block(i,161,101);
      });
      line(ctx,W*.17,H*.78,W*.72,H*.78,'#130f0a',15);
      line(ctx,W*.17,H*.82,W*.72,H*.82,'#a7865b',3);
      break;
    case 'clock': {
      const x=W*.48,y=H*.54;
      // Compensate for the square watch case when mapping the wide canvas.
      ctx.save();ctx.translate(x,y);ctx.scale(1.48,.84);ctx.translate(-x,-y);
      circle(ctx,x,y,144,'#bca77d','#513b22',9);
      circle(ctx,x,y,125,'#baa67e','#836a42',3);
      for(let i=1;i<=12;i++){
        const a=i/12*tau;text(ctx,i,x+Math.sin(a)*103,y-Math.cos(a)*103,22,'#312a20');
      }
      hand(ctx,x,y,65,(n[0]+n[1]/12)/12*tau,'#2f2418',11);
      hand(ctx,x,y,94,n[1]/12*tau,'#453019',7);
      circle(ctx,x,y,10,'#694f32','#2c2319',2);
      ctx.restore();
      for(let i=0;i<3;i++)block(i,136,68);
      break;
    }
    case 'tokens':
      recipe.controls.forEach((_,i)=>{
        const [x,y]=at(recipe,i),token=tokenOrder(state)[i];
        pad(ctx,x,y,164,179,state.selected===i?'#c2af70':'#746242');
        circle(ctx,x,y-24,42,['#51765a','#98aaa9','#d0b790','#806543'][token],brass,3);
        text(ctx,['●','◇','✉','◷'][token],x,y-24,49,'#282920');
        text(ctx,slotDisplay(recipe,state,i),x,y+59,24);
      });break;
  }
}
