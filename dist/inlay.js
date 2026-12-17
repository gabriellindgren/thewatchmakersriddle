import * as T from './vendor/three.module.min.js';

const tau=Math.PI*2;
const finishes={
  route:[0,'#97602f','MILL CROSSING'],mirror:[1,'#183740','HIGH WATER'],
  crank:[2,'#562b19','VALE   •   No. 7'],whistle:[1,'#6a2419','SIGNAL'],
  cipher:[2,'#104139','FERRY TARIFF'],pins:[0,'#65272c','FOR IDA'],
  ticket:[1,'#16453b','COAST LINE'],clock:[2,'#16263a','ESCAPEMENT'],tokens:[0,'#43241d','E. VALE']
};
export function print(width,height,draw){
  const sheet=document.createElement('canvas');
  sheet.width=width;sheet.height=height;
  draw(sheet.getContext('2d'),width,height);
  const texture=new T.CanvasTexture(sheet);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=8;
  return texture;
}
function veneer(c,w,h,image,row){
  if(image)c.drawImage(image,0,image.height*(row+.022)/3,image.width,image.height*.318,0,0,w,h);
}
function ring(c,x,y,r){
  c.beginPath();c.arc(x,y,r,0,tau);c.stroke();
}
export function caseWood(recipe,image){
  return print(1536,512,(c,w,h)=>{
    c.fillStyle='#88572f';c.fillRect(0,0,w,h);
    veneer(c,w,h,image,finishes[recipe.type][0]);
    // Tone the figured veneer before fitting real metal stringing to the outline.
    const [stain,amount]={
      route:['#b48144',.38],mirror:['#612f20',.55],crank:['#9c6030',.29],
      whistle:['#59201c',.48],cipher:['#245248',.58],pins:['#733e38',.54],
      ticket:['#154d44',.78],clock:['#243450',.68],tokens:['#80512f',.42]
    }[recipe.type];
    c.globalCompositeOperation='saturation';
    c.globalAlpha=.52;c.fillStyle='#777';c.fillRect(0,0,w,h);
    c.globalCompositeOperation='source-over';
    c.globalAlpha=amount;c.fillStyle=stain;c.fillRect(0,0,w,h);
    c.globalAlpha=1;
  });
}
export function engraving(recipe,width,height,image,lid=false,back=false){
  return print(1536,Math.round(1536*height/width),(c,w,h)=>{
    const [row,tint,name]=finishes[recipe.type];
    c.fillStyle=tint;c.fillRect(0,0,w,h);
    c.globalAlpha=lid?.58:recipe.enamel?.12:.23;
    veneer(c,w,h,image,row);
    c.globalAlpha=1;
    const shade=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.58);
    shade.addColorStop(0,'#ffd68016');shade.addColorStop(1,'#100500bc');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    c.strokeStyle='#edbf79';c.lineWidth=2;
    for(const inset of [20,27,42])c.strokeRect(inset,inset,w-2*inset,h-2*inset);
    for(const sx of [-1,1])for(const sy of [-1,1]){
      c.save();c.translate(sx<0?w:0,sy<0?h:0);c.scale(sx,sy);
      c.translate(46,46);c.scale(Math.min(1,h/650),Math.min(1,h/650));
      for(let j=0;j<2;j++){
        c.beginPath();c.moveTo(0,140);c.bezierCurveTo(8,78,105,90,94,29);
        c.bezierCurveTo(84,-9,24,39,66,54);c.stroke();
        for(let i=0;i<9;i++){
          c.beginPath();c.ellipse(17+i*8,114-i*6,14,4,-1.23,0,tau);c.stroke();
        }
        c.transform(0,1,1,0,0,0);
      }
      c.restore();
    }
    if(back)return;
    if(!lid){
      c.strokeStyle='#e7c28894';
      if(recipe.type==='route'){
        c.lineWidth=33;c.strokeStyle='#133839cd';
        c.beginPath();c.moveTo(w*.37,0);c.bezierCurveTo(w*.65,h*.5,w*.29,h*.52,w*.51,h);c.stroke();
        c.lineWidth=3;c.strokeStyle='#b9dbcb';c.stroke();
      }
      for(const {x,y} of recipe.controls){
        const r=Math.min(w*.104,h*.23,recipe.type==='clock'?78:525);
        if(recipe.type==='tokens'||recipe.type==='cipher'&&x>.4){
          const side=w*(recipe.type==='tokens'?.168:.173);
          c.save();c.translate(w*x,h*y);c.rotate(Math.PI/4);
          for(const k of [.66,.72])c.strokeRect(-side*k/2,-side*k/2,side*k,side*k);
          c.restore();continue;
        }
        if(['pins','crank','ticket'].includes(recipe.type))continue;
        for(const k of [1.12,1.19,1.38])ring(c,w*x,h*y,r*k);
        c.save();c.translate(w*x,h*y);
        for(let i=0;i<64;i++){
          c.rotate(tau/64);c.fillStyle='#f3c681ae';
          c.fillRect(-1.6,r*1.21,3.2,r*(i%4?.065:.15));
        }
        c.restore();
      }
    }else{
      c.translate(w/2,h/2);
      if(recipe.type==='ticket'){
        for(const y of [-1,1]){
          c.strokeRect(-480,y*134,960,12);
          for(let x=-455;x<=455;x+=35)c.fillRect(x,y*134-10,6,36);
        }
      }else{
      for(const k of [.26,.28,.34,.35])ring(c,0,0,h*k);
      for(let i=0;i<48;i++){
        c.rotate(tau/48);c.beginPath();c.ellipse(0,h*.30,11,h*.07,.45,0,tau);c.stroke();
      }
      }
      c.fillStyle='#27190f';c.fillRect(-390,-68,780,136);
      c.strokeRect(-384,-62,768,124);
      c.fillStyle='#f9d999';c.font='bold 69px Georgia';c.textAlign='center';c.fillText(name,0,23);
    }
  });
}
export function instrument(kind){
  return print(768,768,c=>{
    c.translate(384,384);
    const clock=kind==='clock',glass=kind==='mirror';
    const g=c.createLinearGradient(-230,-330,240,340);
    const colours=glass?['#647478','#dee7e2','#95a9ab','#faffee','#6d7773']:clock?['#bd995e','#f5e1bb','#ffecca','#e6c691','#ac7b44']:['#180e06','#674229','#29170e','#46301c','#100904'];
    colours.forEach((v,i)=>g.addColorStop(i/4,v));
    c.fillStyle=g;c.fillRect(-384,-384,768,768);
    c.strokeStyle=c.fillStyle=clock?'#302118':glass?'#404844':'#ffe19b';c.lineWidth=4;
    for(const r of [360,342,clock?218:249,66,53])ring(c,0,0,r);
    if(!clock&&!glass&&kind!=='cipher'){
      const [teeth,monogram]={route:[16,'N'],crank:[12,'VII'],ticket:[8,'C L'],whistle:[7,'♪'],pins:[5,'I'],tokens:[4,'E V'],crown:[24,'✧']}[kind];
      for(let i=0;i<teeth;i++){
        c.rotate(tau/teeth);
        c.beginPath();c.moveTo(-25,280);c.lineTo(0,332);c.lineTo(25,280);c.closePath();c.stroke();
        c.beginPath();c.ellipse(0,165,Math.min(49,363/teeth),79,0,0,tau);c.stroke();
      }
      c.fillStyle='#25120c';c.beginPath();c.arc(0,0,130,0,tau);c.fill();c.stroke();
      c.fillStyle='#ffdd96';c.textAlign='center';c.font='bold 92px Georgia';c.fillText(monogram,0,33);
      return;
    }
    for(let i=0;i<60;i++){
      c.fillRect(-2,-341,i%5?4:8,i%5?16:31);c.rotate(tau/60);
    }
    const marks=clock?'XII I II III IV V VI VII VIII IX X XI'.split(' '):kind==='cipher'?['☉','☾','✦','◇']:['✦','✦','✦','✦','✦','✦','✦','✦'];
    c.font=clock?'bold 57px Georgia':'bold 84px serif';c.textAlign='center';c.textBaseline='middle';
    marks.forEach((v,i)=>{
      const a=i*tau/marks.length;
      c.fillText(v,Math.sin(a)*278,-Math.cos(a)*278);
    });
    if(kind==='cipher')for(let i=0;i<36;i++){
      c.rotate(tau/36);c.beginPath();c.ellipse(0,143,23,85,.3,0,tau);c.stroke();
    }
  });
}
