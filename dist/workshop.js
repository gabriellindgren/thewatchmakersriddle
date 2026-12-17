import {drawDial} from './regulator.js';
export const roomPalette={
  plaster:{color:'#39322a',texture:'plaster'},
  boards:{color:'#6c5039',texture:'boards'},
  oak:{color:'#775637',texture:'oak'},
  frame:{color:'#4c3525',texture:'frame'},
  floor:{color:'#876146',texture:'floor'},
  bench:{color:'#a07854',texture:'bench'},
  shadow:{color:'#19120e'},
  glass:{color:'#395256',texture:'forest',unlit:true},
  brass:{color:'#94703e'},
  wax:{color:'#d2a46e'},
  flame:{color:'#ffc36c',unlit:true},
  wire:{color:'#2d1d16'},
  red:{color:'#623934'},
  green:{color:'#414f43'},
  blue:{color:'#384850'},
  ochre:{color:'#6a5036'},
  linen:{color:'#ac9a7d'},
  pendulum:{color:'#ffffff',texture:'pendulum'},
  clock:{color:'#b8a783',texture:'clock'},
  page:{color:'#9b896d',texture:'pages'},
  ...Object.fromEntries(Array.from({length:8},(_,i)=>['spine'+i,{color:'#9d8b72',texture:'spine'+i}]))

};

const floorY=-8.55;
const roomHalf=19;
const ceiling=20;

export function workshopGeometry(){
  const pieces=[];
  const solid=(material,x,y,z,w,h,d)=>pieces.push({material,position:[x,y,z],size:[w,h,d]});
  const plane=(material,x,y,z,w,h,rx=0,ry=0)=>pieces.push({material,position:[x,y,z],size:[w,h],rotation:[rx,ry]});
  plane('floor',0,floorY,0,roomHalf*2+.1,roomHalf*2+.1,-Math.PI/2);
  for(let side=0;side<4;side++){
    const angle=side*Math.PI/2;
    const c=Math.cos(angle),s=Math.sin(angle);
    const wallBox=(material,x,y,z,w,h,d)=>{
      pieces.push({material,position:[x*c+z*s,y,z*c-x*s],size:[w,h,d],rotation:[0,angle]});
    };
    plane('plaster',-roomHalf*s,(ceiling+floorY)/2,-roomHalf*c,roomHalf*2+.1,ceiling-floorY,0,angle);
    wallBox('boards',0,-4.58,-18.80,38,7.86,.24);
    for(const y of [-8.13,-.65,14.18])wallBox('frame',0,y,-18.56,38,.44,.49);
    for(let i=-4;i<=4;i++)wallBox('frame',i*3.94,-4.64,-18.47,.16,7.3,.19);
    for(const x of [-14.45,-4.85,4.85,14.45])wallBox('frame',x,6.63,-18.70,.30,14.01,.26);
  }

  // The work surface is exactly level with the underside of the puzzle box.
  solid('oak',0,-.294,0,14.4,.575,9);
  plane('bench',0,-.005,0,14.4,9,-Math.PI/2);
  for(const z of [-3.96,3.96])solid('frame',0,-1.02,z,13.2,1.02,.37);
  for(const x of [-6.65,6.65]){
    solid('frame',x,-1.02,0,.37,1.02,7.7);
    for(const z of [-3.68,3.68])solid('oak',x,-4.51,z,.73,8.08,.76);
  }

  // Inset glazing and separate jambs, sill and mullions on the back wall.
  const windowX=1.6, windowY=4.05;
  solid('shadow',windowX,windowY,-18.80,7.06,9.21,.26);
  plane('glass',windowX,windowY,-18.62,6.48,8.54);
  for(const sign of [-1,1]){
    const x=windowX+sign*3.42,y=windowY+sign*4.48;
    solid('frame',x,windowY,-18.21,.42,9.36,1.31);
    solid('oak',x,windowY,-17.53,.50,9.36,.14);
    solid('frame',x+sign*.24,windowY,-17.44,.095,9.36,.11);
    solid('oak',x-sign*.25,windowY,-18.34,.14,8.66,.47);
    solid('oak',windowX,y,-18.15,6.43,.44,1.24);
    solid('frame',windowX,y-sign*.22,-18.33,6.22,.13,.45);
    solid('oak',windowX+sign*.102,windowY,-18.42,.06,8.50,.24);
    solid('oak',windowX,windowY-.63+sign*.12,-18.41,6.26,.05,.22);
  }
  solid('oak',windowX,windowY-4.66,-17.63,7.84,.27,1.70);
  solid('frame',windowX,windowY-4.86,-17.48,7.57,.14,1.15);
  solid('frame',windowX,windowY,-18.24,.17,8.50,.72);
  solid('oak',windowX,windowY,-17.86,.098,8.50,.07);
  solid('frame',windowX,windowY-.63,-18.19,6.29,.21,.78);
  solid('oak',windowX,windowY-.63,-17.76,6.29,.12,.08);
  // A tarnished sash catch on the meeting rail.
  solid('brass',windowX,windowY-.60,-17.68,.46,.12,.10);

  // The shelves, books and door have thickness and reveal different edges during the orbit.
  const palette=['red','green','ochre','blue','frame'];
  const shelfX=-8.8;
  solid('shadow',shelfX,.03,-18.04,7.53,16.75,.39);
  for(const x of [shelfX-3.63,shelfX+3.63]){
    solid('oak',x,.04,-17.06,.40,16.83,1.98);
    solid('frame',x,.04,-16.03,.22,16.84,.13);
    solid('oak',x,.04,-15.955,.068,16.73,.035);
  }
  solid('oak',shelfX,8.52,-17,7.76,.36,2.4);
  solid('frame',shelfX,8.73,-17,7.95,.11,2.56);
  solid('frame',shelfX,-8.12,-17,7.73,.72,2.28);
  function book(x,y,z,w,h,d,index,lean=0){
    const c=Math.cos(lean),s=Math.sin(lean);
    const piece=(material,u,v,k,a,b,t)=>pieces.push({
      material,position:[x+c*u-s*v,y+s*u+c*v,z+k],size:t?[a,b,t]:[a,b],rotation:[0,0,lean]
    });
    const binding=palette[index%palette.length];
    piece('page',0,0,0,w*.82,h*.92,d*.86);
    for(const side of [-1,1])piece(binding,w*.464*side,0,0,w*.071,h,d);
    piece(binding,0,0,d*.462,w,h,d*.079);
    piece('spine'+index%8,0,0,d*.505,w*.98,h*.994);
  }
  for(let row=0;row<4;row++){
    const y=-7.65+row*4.06;
    solid('oak',shelfX,y,-17.01,7.47,.28,2.20);
    solid('frame',shelfX,y-.03,-15.91,7.41,.18,.11);
    const lower=y+.14;
    let x=shelfX-3.13+(row%2)*.13;
    for(let n=0;n<6;n++){
      if(row===1&&n===4)break;
      const width=.52+(n*11+row*4)%6*.107;
      const height=1.69+(n*5+row*7)%7*.234;
      const depth=.78+(n+row*3)%4*.18;
      const lean=n===5?.10:0;
      book(x+width/2,lower+height*.5,-16.04-depth/2-(n*7%5)*.11,width,height,depth,n+row*3,lean);
      x+=width+(n===2?.18:.105);
    }
    if(row===1){
      for(let i=0;i<3;i++){
        const w=.43+i*.09,h=1.55+i*.23,d=.96+i*.11;
        book(shelfX+2.18-i*.11,lower+.25+i*.49,-16.77+i*.09,w,h,d,i+2,Math.PI/2);
      }
    }
  }
  solid('frame',17.8,-1.36,-4.9,1.18,13.76,7.05);
  solid('oak',17.14,-1.36,-4.9,.26,12.58,5.91);
  for(const z of [-7.57,-2.32])solid('frame',16.98,-1.36,z,.16,12.2,.20);
  for(const y of [-7.3,-1.0,4.53])solid('frame',16.98,y,-4.9,.16,.23,5.13);
  solid('brass',16.76,-1.09,-2.94,.31,.52,.33);

  // Stepped cornice, recessed pendulum well and turned side pillars.
  const X=-18.55,Y=5.45,Z=1.84;
  const casing=(mat,x,y,z,depth,height,width)=>solid(mat,X+x,Y+y,Z+z,depth,height,width);
  casing('frame',0,0,0,.89,6.12,3.54);
  casing('oak',.44,1.27,0,.23,3.48,3.44);
  casing('shadow',.46,-1.69,0,.13,2.38,2.76);
  for(const side of [-1,1]){
    casing('oak',.5,-1.68,side*1.53,.39,2.56,.36);
    casing('brass',.70,-1.68,side*1.43,.04,2.44,.044);
    for(const y of [-2.84,-.59])casing('frame',.54,y,side*1.53,.45,.17,.48);
    for(const y of [.04,2.54])casing('brass',.58,y,side*1.39,.06,.10,.10);
  }
  for(const [y,h,w,mat] of [[3.3,.16,4.14,'frame'],[3.14,.17,3.89,'oak'],[3.04,.05,3.82,'brass'],[-.44,.15,3.71,'frame'],[-2.99,.16,3.78,'oak'],[-3.13,.14,3.98,'frame'],[-3.26,.14,3.46,'oak']])
    casing(mat,.13,y,0,1.30,h,w);
  plane('clock',X+.60,Y+1.29,Z,3.18,3.18,0,Math.PI/2);
  plane('pendulum',X+.62,Y-1.65,Z,1.44,2.24,0,Math.PI/2);

  const candleX=-5.43,candleZ=.95;
  const round=(material,y,width,height,shape='round')=>pieces.push({
    material,position:[candleX,y,candleZ],size:[width,height,width],shape
  });
  // Turned brass rings for the CSS renderer.
  for(const [y,width,height] of [[.032,.74,.064],[.078,.65,.034],[.11,.48,.042],[.145,.32,.05],[.20,.2,.08],[.28,.25,.085],[.37,.16,.12],[.45,.29,.05],[.495,.48,.05],[.535,.61,.038],[.595,.38,.088]])
    round('brass',y,width,height);
  round('wax',1.0,.31,.76);
  round('wire',1.41,.016,.096);
  round('flame',1.56,.116,.34,'flame');
  return pieces;
}

function paint(width,height,draw){
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  draw(canvas.getContext('2d'),width,height);
  return canvas;
}

function randomSequence(seed){
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}

function fill(ctx,color,x,y,w,h){
  ctx.fillStyle=color;
  ctx.fillRect(x,y,w,h);
}

async function loadMaterial(path){
  const image=new Image();
  image.src=new URL(path,import.meta.url).href;
  try{
    await image.decode();
    return image;
  }catch{return null}
}

export async function makeWorkshopArt(wood){
  const [photo,atlas,nightForest,spines]=await Promise.all([
    loadMaterial('./workshop.webp'),
    loadMaterial('./materials/workshop-materials.webp'),
    loadMaterial('./materials/forest.webp'),
    loadMaterial('./materials/book-spines.webp')
  ]);
  const tile=(column,row)=>paint(614,614,(ctx,w,h)=>{
    const cell=atlas.naturalWidth/2;
    ctx.drawImage(atlas,column*cell+5,row*cell+5,cell-10,cell-10,0,0,w,h);
  });
  const surfaceWood=atlas?tile(1,1):null;
  const boards=paint(1200,480,(ctx,w,h)=>{
    ctx.drawImage(wood,0,0,w,h);
    for(let x=0;x<w;x+=120){
      fill(ctx,'#24190eaa',x,0,3,h);
      fill(ctx,'#b8936335',x+3,0,2,h);
      if(x%240===0)fill(ctx,'#2d1c1135',x+5,0,115,h);
    }
  });
  const floor=paint(1368,1368,(ctx,w,h)=>{
    const random=randomSequence(462);
    fill(ctx,'#1b140f',0,0,w,h);
    const boardWidth=w/19;
    for(let row=0;row<19;row++){
      const x=row*boardWidth;
      let y=-(row*123%367);
      while(y<h){
        const length=260+random()*260;
        ctx.save();
        ctx.translate(x+boardWidth,y);
        ctx.rotate(Math.PI/2);
        ctx.drawImage(wood,random()*200,90,600,281,0,0,length-2,boardWidth-2);
        fill(ctx,['#6246321e','#221c1955','#2a1c0c39','#987c5029'][Math.floor(random()*4)],0,0,length-2,boardWidth-2);
        fill(ctx,'#c38d6038',0,0,length-2,1);
        ctx.restore();
        y+=length;
      }
    }
  });
  const plaster=paint(900,690,(ctx,w,h)=>{
    const random=randomSequence(183);
    fill(ctx,'#746354',0,0,w,h);
    for(let i=0;i<14000;i++){
      const x=random()*w,y=random()*h;
      fill(ctx,i%2?'#36241c21':'#c3ab8b20',x,y,i%6+1,i%4+1);
    }
    const shade=ctx.createRadialGradient(w*.38,h*.61,18,w*.5,h*.49,w*.72);
    shade.addColorStop(0,'#2d211810');shade.addColorStop(1,'#221b19b7');
    fill(ctx,shade,0,0,w,h);
  });
  const bench=paint(1120,830,(ctx,w,h)=>{
    if(photo){
      for(let y=0;y<h;y+=2){
        const depth=y/h;
        const t=depth/(1.7-.7*depth);
        const width=photo.naturalWidth*(.72+.26*t);
        ctx.drawImage(photo,(photo.naturalWidth-width)*.47,photo.naturalHeight*(.62+.30*t),width,1.6,0,y,w,2);
      }
    }else ctx.drawImage(wood,0,0,w,h);
    fill(ctx,'#92624821',0,0,w,h);
  });
  const forest=paint(640,844,(ctx,w,h)=>{
    fill(ctx,'#263738',0,0,w,h);
    if(nightForest){
      const cover=Math.max(w/nightForest.naturalWidth,h/nightForest.naturalHeight);
      const width=nightForest.naturalWidth*cover,height=nightForest.naturalHeight*cover;
      ctx.drawImage(nightForest,(w-width)/2,(h-height)/2,width,height);
    }else if(photo){
      ctx.drawImage(photo,photo.naturalWidth*.762,0,photo.naturalWidth*.094,photo.naturalHeight*.34,0,0,w,h);
    }
    const tint=ctx.createLinearGradient(0,0,0,h);
    tint.addColorStop(0,'#527c8a39');tint.addColorStop(1,'#121a2499');
    fill(ctx,tint,0,0,w,h);
  });
  const clock=paint(768,768,drawDial);
  const pendulum=paint(288,448,c=>{
    const gold=c.createRadialGradient(113,287,8,144,318,107);
    ['#fbe7a9','#c89743','#634122','#d3ac69','#573317'].forEach((v,i)=>gold.addColorStop(i/4,v));
    c.fillStyle='#c09655';c.fillRect(135,0,18,441);
    c.fillStyle='#694022';c.fillRect(138,0,4,270);
    c.fillStyle=gold;c.beginPath();c.arc(144,318,107,0,2*Math.PI);c.fill();
  });
  const bindings=Object.fromEntries(Array.from({length:8},(_,index)=>['spine'+index,paint(148,512,(ctx,w,h)=>{
    if(spines){
      const size=spines.naturalWidth/8;
      ctx.drawImage(spines,index*size+1,0,size-2,spines.naturalHeight,0,0,w,h);
    }else ctx.drawImage(wood,0,0,w,h);
  })]));
  const pages=paint(320,256,(ctx,w,h)=>{
    fill(ctx,'#b4a083',0,0,w,h);
    const random=randomSequence(51);
    for(let y=0;y<h;y+=2)fill(ctx,random()>.55?'#473c2b54':'#f6deb161',0,y,w,1);
  });
  if(!atlas)return {oak:wood,frame:wood,boards,floor,plaster,bench,forest,clock,pendulum,pages,...bindings};
  const floorSample=tile(1,0);
  const oldOak=paint(1482,1482,(ctx,w,h)=>{
    const tiles=3;
    const step=w/tiles;
    for(let row=0;row<tiles;row++)for(let column=0;column<tiles;column++){
      ctx.save();
      ctx.translate((column+(column%2))*step,(row+(row%2))*step);
      ctx.scale(column%2?-1:1,row%2?-1:1);
      ctx.drawImage(floorSample,0,0,step,step);
      ctx.restore();
    }
  });
  return {oak:surfaceWood,frame:surfaceWood,boards:tile(0,0),floor:oldOak,plaster:tile(0,1),bench,forest,clock,pendulum,surfaceWood,pages,...bindings};

}

export function mountWorkshop(make,parent,art){
  const world=make('workshop-world',parent);
  for(const [name,image] of Object.entries(art)){
    if(name==='surfaceWood')continue;
    world.style.setProperty('--room-'+name,'url('+image.toDataURL('image/webp',.87)+')');
  }
  const pixels=100;
  const place=(x,y,z)=>'translate3d('+x*pixels+'px,'+(115-y*pixels)+'px,'+z*pixels+'px)';
  const face=(material,parent,width,height,transform,tone,centered=false)=>{
    const panel=make('workshop-surface',parent);
    panel.style.width=width*pixels+'px';
    panel.style.height=height*pixels+'px';
    panel.style.left=-width*pixels/2+'px';
    panel.style.top=-height*pixels/2+'px';
    panel.style.transform=transform;
    panel.style.backgroundColor=roomPalette[material].color;
    if(material==='glass')panel.classList.add('window-glass');
    const image=roomPalette[material].texture;
    const shade='linear-gradient(rgba(12,9,7,'+tone+'),rgba(12,9,7,'+tone+'))';
    if(image){
      panel.style.backgroundImage=shade+', var(--room-'+image+')';
      if(material==='boards'||material==='plaster')panel.style.backgroundSize='100% 100%, 840px auto';
    }else if(['red','green','blue','ochre'].includes(material)){
      panel.style.backgroundImage=shade+', linear-gradient(180deg,transparent 11%,#c3996b66 12% 13%,transparent 14% 85%,#c3996b55 86% 87%,transparent 88%)';
      panel.style.boxShadow='inset 0 0 6px #19120e70';
    }else panel.style.backgroundImage=shade;
    if(material==='clock'&&centered){
      panel.style.borderRadius='50%';
      setInterval(()=>{drawDial(art.clock.getContext('2d'));world.style.setProperty('--room-clock','url('+art.clock.toDataURL()+')')},60000);
    }
    if(material==='pendulum'){
      panel.style.background='center / contain no-repeat var(--room-pendulum)';
      panel.style.transformOrigin='50% 0';
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
        panel.animate([-8,8].map(a=>({transform:transform+' rotateZ('+a+'deg)'})),{duration:995,iterations:Infinity,direction:'alternate',easing:'ease-in-out'});
    }
  };
  for(const {material,position,size,shape:profile,rotation=[0,0]} of workshopGeometry()){
    const [x,y,z]=position,[w,h,d]=size,[rx,ry,rz=0]=rotation;
    const rotationCSS=' rotateY('+ry+'rad) rotateX('+(-rx)+'rad) rotateZ('+(-rz)+'rad)';
    const transform=place(x,y,z)+rotationCSS;
    if(!d){
      const tone={bench:.07,floor:.20,glass:.16,clock:.17,plaster:.40}[material]??.22;
      face(material,world,w,h,transform,tone,true);
      continue;
    }
    const shape=make('workshop-volume',world);
    shape.style.transform=transform;
    if(profile==='round'||profile==='flame'){
      const segments=18;
      const strip=w*Math.tan(Math.PI/segments);
      if(profile==='round'){
        face(material,shape,w,w,'rotateX(90deg) translateZ('+h*pixels/2+'px)',.19);
        shape.lastElementChild.style.borderRadius='50%';
      }
      for(let index=0;index<segments;index++){
        const angle=index*360/segments;
        face(material,shape,strip,h,'rotateY('+angle+'deg) translateZ('+w*pixels/2+'px)',profile==='flame'?0:.20+.24*(1+Math.cos(angle*Math.PI/180))/2);
        const panel=shape.lastElementChild;
        const light=.5+.5*Math.cos((angle+50)*Math.PI/180);
        if(material==='wax'){
          panel.style.background='linear-gradient(#ffde93,#edcd96 15%,#bd995f 92%,#a17a4c)';
          panel.style.filter='brightness('+(.62+.42*light)+')';
          if(index%5===1)panel.classList.add('wax-drop');
        }
        if(material==='brass'){
          panel.style.background='linear-gradient(#dda85d,#966237 24%,#62371c 82%,#c99749)';
          panel.style.filter='brightness('+(.52+light**3)+')';
        }
      }
      if(profile==='flame')shape.classList.add('candle-flame');
      continue;
    }
    for(const [width,height,offset,turn,tone] of [
      [w,h,d/2,'rotateY(0deg)',.23],[w,h,d/2,'rotateY(180deg)',.50],
      [d,h,w/2,'rotateY(90deg)',.36],[d,h,w/2,'rotateY(-90deg)',.18],
      [w,d,h/2,'rotateX(90deg)',.08],[w,d,h/2,'rotateX(-90deg)',.55]
    ]){
      face(material,shape,width,height,turn+' translateZ('+offset*pixels+'px)',material==='flame'?0:tone);
    }
  }
}
