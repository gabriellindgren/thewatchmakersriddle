import {makeCandle} from './candle.js';
import {drawDial} from './regulator.js';
import {buildAlternate,mechanismIndex} from './alternate-box.js';
import {cases} from './mechanisms.js';
import * as T from './vendor/three.module.min.js';
import {createFallback} from './fallback.js';
import {artifacts,caseDetails} from './chapters.js';
import {makeWorkshopArt,roomPalette,workshopGeometry} from './workshop.js';

export const symbols = ['☉', '☾', '✦', '◇'];
const tau = Math.PI * 2;
const canvas = document.querySelector('#scene');
const stage=document.querySelector('#stage');
let renderer;
let fallback;
let alternate=null,activeRecipe=null;
try {
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'default',preserveDrawingBuffer:true});
  if(context)renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
} catch {
  canvas.hidden = true;
}

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(33, 1, .075, 90);
const root = new T.Group();
scene.add(root);
const parts = {};
const viewPositions = {
  overview:[.49,.34,12.5,1.30],
  front:[0,.16,10.85,1.40],
  right:[1.46,.42,11.3,1.26],
  back:[Math.PI,.17,10.85,1.43],
  top:[.13,1.13,10.85,1.23],
  open:[.43,.61,14.4,1.73]
};
let goal = [...viewPositions.overview], cameraState = [...goal];
let sliderPreview=null;
let inspectionDistance=viewPositions.overview[2];
const dialTurns = [0,0,0];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lamp = new T.PointLight(0xffb069, 25, 16, 2);
lamp.position.set(-4.2,3.8,3.25);
scene.add(lamp,new T.HemisphereLight(0x9ca5b0,0x2d1c14,.62));
const spot = new T.DirectionalLight(0xffd0a1,.87);
spot.position.set(-4,7,5);
spot.castShadow=true;
spot.shadow.mapSize.set(1024,1024);
Object.assign(spot.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.5,far:23});
spot.shadow.camera.updateProjectionMatrix();
spot.shadow.normalBias=.023;
spot.shadow.bias=-.0002;
const rim = new T.DirectionalLight(0x8cacc3,.48);
rim.position.set(3.2,3,-4);
const fillLight=new T.DirectionalLight(0xffebcc,1.05);
fillLight.position.set(6,5,4);
const wallLight=new T.PointLight(0xffdfad,32,8,2);
wallLight.position.set(-14,7,3);
scene.add(spot,rim,fillLight,wallLight);

function surface(w,h,draw){
  const element = document.createElement('canvas');
  element.width=w;
  element.height=h;
  const ctx=element.getContext('2d');
  draw(ctx,w,h);
  const texture=new T.CanvasTexture(element);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=renderer ? Math.min(8,renderer.capabilities.getMaxAnisotropy()) : 1;
  return texture;
}
function seeded(seed){
  return () => {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return seed / 4294967296;
  };
}
const wood = surface(1024,512,(c,w,h)=>{
  const random=seeded(109);
  const picture=c.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const offset=(y*w+x)*4;
    const wave=10*Math.sin(x*.006+y*.026)+4*Math.cos(x*.023+y*.017)+17*Math.cos(x*.003);
    const knot=Math.atan2((y-335)*.8,(x-405)*.13)*6;
    const g=y+wave+knot;
    const grain=(Math.sin(g*.23)+Math.sin(g*.70)*.45+Math.sin(g*1.52)*.25)*8;
    const veins=Math.pow(Math.max(Math.sin(g*.41+Math.sin(x*.012)),0),12)*16;
    const n=grain-veins+random()*11-5+10*Math.sin(y*.018);
    picture.data[offset]=93+n;picture.data[offset+1]=52+n*.7;picture.data[offset+2]=31+n*.53;picture.data[offset+3]=255;
  }
  c.putImageData(picture,0,0);
  for(let i=0;i<1900;i++){
    const x=random()*w,y=random()*h,s=1+random()*85;
    c.strokeStyle=random()<.5?'#e79c5525':'#1c0c0755';
    c.lineWidth=.25+random()*.8;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+s*.5,y+Math.sin(x)*2,x+s,y+Math.sin(x)*4);c.stroke();
  }
  for(let i=0;i<60;i++){
    const x=random()*w,y=random()*h;
    c.strokeStyle='#e7ae6b39';c.lineWidth=.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+random()*54,y-4+random()*8);c.stroke();
  }
});
const workshopArt=await makeWorkshopArt(wood.image);
if(workshopArt.surfaceWood){
  const c=wood.image.getContext('2d');
  c.globalAlpha=.72;
  c.drawImage(workshopArt.surfaceWood,0,0,wood.image.width,wood.image.height);
  c.globalAlpha=1;
  wood.needsUpdate=true;
}
const metal = surface(512,512,(c,w,h)=>{
  const random=seeded(17);
  const pic=c.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    const stain=Math.sin(x*.045+Math.cos(y*.025)*3)*Math.sin(y*.042+Math.cos(x*.028)*4);
    const n=(random()-.5)*35+19*stain+7*Math.sin(y*.4);
    pic.data[i]=173+n;pic.data[i+1]=124+n;pic.data[i+2]=67+n*.76;pic.data[i+3]=255;
  }
  c.putImageData(pic,0,0);
  for(let i=0;i<1700;i++){
    c.fillStyle=i%2?'#fff5b625':'#2c190d39';
    c.fillRect(random()*w,random()*h,random()*42,.35+random()*.5);
  }
});
const woodMaterial=(tint,roughness=.65)=>new T.MeshStandardMaterial({color:tint,map:wood,bumpMap:wood,bumpScale:.042,roughness});
const walnut=woodMaterial(0xe4c4a4);
const frame=woodMaterial(0x9f7756,.56);
const burl=woodMaterial(0xc39b75,.58);
const darkwood=woodMaterial(0x613d29,.79);
const bronze = new T.MeshStandardMaterial({map:metal,bumpMap:metal,bumpScale:.024,color:0xdfa76d,metalness:.64,roughness:.43});
const gilt = new T.MeshStandardMaterial({color:0xb58044,map:metal,metalness:.53,roughness:.36});
const lightGold = new T.MeshStandardMaterial({color:0xe6b674,metalness:.53,roughness:.38});
const black = new T.MeshStandardMaterial({color:0x1e130d,roughness:.77});
const felt = new T.MeshStandardMaterial({color:0x15312b,roughness:1});
const glow = new T.MeshStandardMaterial({color:0xb98d43,emissive:0xf9a849,emissiveIntensity:1.75,metalness:.25,roughness:.3});
const cylinders=new Map();
const boxes=new Map();
function rounded(x,y,z,bevel){
  const id=[x,y,z,bevel].join('/');
  if (boxes.has(id)) return boxes.get(id);
  const shape = new T.Shape();
  const a=x*.5-bevel,b=y*.5-bevel;
  shape.moveTo(-a,-b);shape.lineTo(a,-b);shape.lineTo(a,b);shape.lineTo(-a,b);shape.closePath();
  const geometry=new T.ExtrudeGeometry(shape,{depth:z-bevel*2,steps:1,bevelEnabled:true,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel,curveSegments:2});
  geometry.translate(0,0,-z/2+bevel);
  const pos=geometry.attributes.position,uv=geometry.attributes.uv,n=geometry.attributes.normal;
  for(let i=0;i<uv.count;i++){
    if(Math.abs(n.getZ(i))>.45)uv.setXY(i,pos.getX(i)/x+.5,pos.getY(i)/y+.5);
    else if(Math.abs(n.getY(i))>.45)uv.setXY(i,pos.getX(i)/x+.5,pos.getZ(i)/z+.5);
    else uv.setXY(i,pos.getZ(i)/z+.5,pos.getY(i)/y+.5);
  }
  boxes.set(id,geometry);
  return geometry;
}
function mesh(geometry,material,parent,x,y,z){
  const m=new T.Mesh(geometry,material);
  m.position.set(x,y,z);parent.add(m);return m;
}
function block(parent,x,y,z,w,h,d,m=walnut,r=.032){
  return mesh(rounded(w,h,d,Math.min(r,w*.24,h*.24,d*.24)),m,parent,x,y,z);
}
function face(parent,x,y,z,w,h,texture){
  return mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:texture,transparent:true,roughness:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),parent,x,y,z);
}
function cylinder(parent,x,y,z,r,h,m=bronze,detail=48){
  const id=[r,h,detail].join('/');
  if(!cylinders.has(id))cylinders.set(id,new T.CylinderGeometry(r,r,h,detail));
  const result=mesh(cylinders.get(id),m,parent,x,y,z);result.rotation.x=Math.PI/2;return result;
}
function torus(parent,x,y,z,r,t,m=gilt){
  return mesh(new T.TorusGeometry(r,t,8,56),m,parent,x,y,z);
}
function plate(parent,x,y,z,w,h,d,m=bronze){
  return block(parent,x,y,z,w,h,d,m,.038);
}
function group(parent,x,y,z,angle=0){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;parent.add(g);return g;
}
function target(o,type,index){o.userData.hit={type,index};return o}
function screw(parent,x,y,z,r=.051){
  const head=cylinder(parent,x,y,z,r,.026,bronze,16);
  const slot=block(parent,x,y,z+.016,r*1.18,.012,.008,black,.003);
  slot.rotation.z=(x*17+y*48)%Math.PI;
  return head;
}
function border(parent,y,front,w,h,m=gilt){
  const at=[[-w/2,y,h,.025],[w/2,y,h,.025]];
  at.forEach(([x,cy,ht,th])=>block(parent,x,cy,front,th,ht,.021,m,.004));
  for (const sign of [-1,1])block(parent,0,y+sign*h/2,front,w,.026,.021,m,.004);
}
function displayTexture(w,h,callback){return surface(w,h,(c,W,H)=>{c.clearRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';callback(c,W,H)})}
function engraving(c,word,x,y,size,color='#c4a36f',font='Georgia'){
  c.font=size+'px '+font;c.fillStyle='#160c06';c.fillText(word,x+1,y+2);c.fillStyle=color;c.fillText(word,x,y);
}
function ornaments(w,h){
  return displayTexture(w,h,(c,W,H)=>{
    c.strokeStyle='#c89c5dbb';c.lineWidth=1.5;
    for(const sx of [-1,1])for(const sy of [-1,1]){
      c.save();c.translate(W/2,H/2);c.scale(sx,sy);
      const x=W/2-18,y=H/2-18;
      c.beginPath();c.moveTo(x-7,y-H*.26);c.bezierCurveTo(x-54,y-H*.29,x-17,y-15,x-41,y-10);c.bezierCurveTo(x-70,y+2,x-92,y-40,x-109,y-20);c.bezierCurveTo(x-119,y-9,x-99,y-7,x-98,y-18);c.stroke();
      c.beginPath();c.moveTo(x,y-H*.3);c.lineTo(x,y-18);c.quadraticCurveTo(x-10,y,x-30,y);c.lineTo(x-W*.2,y);c.stroke();
      for(let i=0;i<5;i++){c.beginPath();c.ellipse(x-14-i*10,y-9-i%2*4,7,2.4,-.36,0,tau);c.stroke();}
      c.restore();
    }
  });
}
function makeKey(parent,x,y,z,s=1){
  const g=group(parent,x,y,z);
  g.scale.setScalar(s);
  torus(g,-.23,0,0,.115,.035,lightGold);
  // Let a tap through the hollow bow grab the key from either side.
  mesh(new T.SphereGeometry(.112,16,12),new T.MeshBasicMaterial({visible:false}),g,-.23,0,0);
  torus(g,-.23,0,.013,.067,.012,bronze);
  const shaft=cylinder(g,.062,0,0,.031,.45,lightGold,18);shaft.rotation.set(0,0,Math.PI/2);
  block(g,.257,-.06,0,.092,.127,.057,gilt,.012);
  block(g,.153,-.046,0,.054,.096,.053,lightGold,.01);
  cylinder(g,.285,0,0,.045,.066,bronze,20).rotation.set(0,0,Math.PI/2);
  return g;
}

function buildWorkshop(){
  const materials=new Map();
  for(const [name,style] of Object.entries(roomPalette)){
    let map;
    if(style.texture){
      map=new T.CanvasTexture(workshopArt[style.texture]);
      map.colorSpace=T.SRGBColorSpace;
      map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
      if(name==='boards'||name==='plaster'){
        map.wrapS=T.RepeatWrapping;
        map.repeat.set(name==='boards'?3:4,1);
      }
    }
    const color=new T.Color(style.color);
    if(map)color.lerp(new T.Color('#ffffff'),.70);
    const options={color,map:map??null,alphaTest:name==='pendulum'?.5:0};
    const material=style.unlit?new T.MeshBasicMaterial(options):new T.MeshStandardMaterial({
      ...options,roughness:.82,bumpMap:map??null,bumpScale:name==='floor'?.031:.014
    });
    materials.set(name,material);
  }
  for(const {material,position,size,shape,rotation=[0,0]} of workshopGeometry()){
    if(shape==='round'||shape==='flame')continue;
    const [w,h,d]=size;
    const geometry=material==='clock'?new T.CircleGeometry(w/2,80):
      d?new T.BoxGeometry(w,h,d):new T.PlaneGeometry(w,h);
    const prop=mesh(geometry,materials.get(material),scene,...position);
    prop.rotation.set(rotation[0],rotation[1],rotation[2]??0,'YXZ');
    if(material==='pendulum'){
      prop.geometry.translate(0,-h/2,0);
      prop.position.y+=h/2;
      parts.pendulum=prop;
    }
    if(material==='clock')parts.dialMap=prop.material.map;
    prop.receiveShadow=material!=='glass';
    prop.castShadow=Boolean(d);
  }
  parts.flicker=makeCandle(scene);
  const moonlight=new T.DirectionalLight(0x7394a1,.27);
  moonlight.position.set(1.6,6,-13);
  scene.add(moonlight);
}

function build(){
  block(root,0,.19,0,4.76,.27,3.05,darkwood,.067);
  block(root,0,.32,0,4.67,.11,2.98,bronze,.023);
  block(root,0,.40,0,4.58,.13,2.90,frame,.026);
  block(root,0,.52,0,4.37,.17,2.72,darkwood,.035);
  block(root,0,1.25,1.345,4.42,1.63,.24,walnut);
  block(root,0,1.25,-1.345,4.42,1.63,.24,walnut);
  for(const sign of [-1,1]){
    block(root,sign*2.114,1.24,0,.22,1.61,2.58,walnut);
    for(const depth of [-1,1]){
      block(root,sign*2.05,.08,depth*1.25,.44,.17,.43,bronze,.023);
      block(root,sign*2.12,1.25,depth*1.333,.25,1.64,.27,frame,.024);
    }
  }
  block(root,0,.59,0,4.19,.065,2.62,felt);
  const lining=block(root,0,.64,0,3.92,.025,2.43,felt);
  lining.visible=true;
  const inside=group(root,0,1.28,0);
  const relicBase=cylinder(inside,0,-.12,0,.68,.12,darkwood);relicBase.rotation.x=0;
  const holder=torus(inside,0,-.038,0,.53,.032,lightGold);holder.rotation.x=Math.PI/2;
  parts.relic=group(inside,0,.08,0);
  parts.originalInterior=inside;
  const innerLight=new T.PointLight(0x8cdfc1,0,6,2);innerLight.position.set(0,1.66,0);root.add(innerLight);
  parts.innerLight=innerLight;

  const front=group(root,0,0,1.477);
  const right=group(root,2.237,0,0,Math.PI/2);
  const back=group(root,0,0,-1.477,Math.PI);
  const left=group(root,-2.237,0,0,-Math.PI/2);
  parts.cornerFittings=[];
  for (const [side,w] of [[front,4.4],[right,2.8],[back,4.4],[left,2.8]]){
    block(side,0,1.245,-.009,w-.39,1.33,.047,frame);
    block(side,0,1.25,.017,w-.54,1.19,.041,burl);
    border(side,1.25,.047,w-.64,1.105);
    border(side,1.25,.051,w-.73,1.02,frame);
    face(side,0,1.25,.056,w-.65,1.09,ornaments(900,270));
    for (const x of [-(w/2-.15),w/2-.15]){
      const fitting=group(side,x,0,0);
      parts.cornerFittings.push(fitting);
      plate(fitting,0,1.56,.024,.20,.63,.074);
      plate(fitting,0,.77,.024,.20,.32,.073);
      [1.84,1.56,1.29,.88,.67].forEach(y=>screw(fitting,0,y,.069,.042));
    }
  }
  const frontPlate=plate(front,0,1.285,.094,2.84,.93,.125,black);
  target(frontPlate,'front');
  const brass=plate(front,0,1.29,.148,2.74,.81,.079);
  target(brass,'front');
  plate(front,0,1.29,.191,2.54,.675,.029,frame);
  border(front,1.29,.215,2.56,.693,lightGold);
  for (const x of [-1.22,1.22])for(const y of [1.01,1.57])screw(front,x,y,.215,.039);
  parts.dials=[];
  for(let i=0;i<3;i++){
    const x=(i-1)*.84;
    target(cylinder(front,x,1.29,.210,.325,.075,black),'dial',i);
    torus(front,x,1.29,.258,.298,.019,lightGold);
    const wheel=group(front,x,1.29,.258);
    const click=target(cylinder(wheel,0,0,.048,.267,.096,bronze),'dial',i);
    for(let n=0;n<28;n++){
      const a=n*tau/28;
      const notch=block(wheel,.262*Math.sin(a),.262*Math.cos(a),.046,.023,.042,.081,gilt,.007);
      notch.rotation.z=-a;
    }
    const center=target(cylinder(wheel,0,0,.105,.214,.024,black),'dial',i);
    torus(wheel,0,0,.125,.211,.011,gilt);
    torus(wheel,0,0,.128,.177,.006,lightGold);
    for(let p=0;p<4;p++){
      const a=p*Math.PI/2;
      const stamp=displayTexture(128,128,(c)=>engraving(c,symbols[p],64,64,100,'#e1ba7d','serif'));
      const label=face(wheel,Math.sin(a)*.123,Math.cos(a)*.123,.145,.16,.16,stamp);
      label.rotation.z=-a;
    }
    cylinder(wheel,0,0,.141,.032,.024,lightGold,16);
    const arrow=mesh(new T.ConeGeometry(.041,.062,3),lightGold,front,x,1.645,.245);arrow.rotation.z=Math.PI;
    wheel.children.forEach(piece=>target(piece,'dial',i));
    parts.dials.push(wheel);
  }
  // Print the inscription on one opaque plate clear of both mouldings.
  parts.stamp=mesh(new T.PlaneGeometry(2.23,.186),new T.MeshStandardMaterial({roughness:.66}),front,0,.704,.086);
  parts.seal = cylinder(front,0,1.845,.075,.043,.039,gilt,18);
  torus(front,0,1.845,.098,.053,.012,bronze);

  target(plate(back,0,1.28,.092,2.65,.91,.103),'plaque');
  border(back,1.28,.154,2.47,.74,lightGold);
  for(const x of [-1.23,1.23])for (const y of [.96,1.60])screw(back,x,y,.155,.043);
  parts.plaque=face(back,0,1.29,.157,2.27,.68,null);
  face(left,0,1.25,.058,1.55,.85,displayTexture(410,225,(c)=>{
    c.strokeStyle='#c9925fa2';c.lineWidth=3;c.beginPath();c.arc(205,109,66,0,tau);c.stroke();
    engraving(c,'✧',205,111,118,'#bb8d58');
  }));

  const drawer=group(root,0,0,0);
  parts.drawer=drawer;
  const sideCover=group(drawer,2.292,0,0,Math.PI/2);
  target(plate(sideCover,0,1.22,.037,2.19,.85,.11,frame),'side');
  border(sideCover,1.22,.10,2.03,.69,bronze);
  const slideTrack=plate(sideCover,0,1.22,.118,1.69,.325,.058,black);
  target(slideTrack,'side');
  plate(sideCover,0,1.22,.153,1.49,.098,.027,bronze);
  const slider=group(sideCover,-.61,1.22,.192);
  target(plate(slider,0,0,.05,.255,.287,.126),'slider');
  border(slider,0,.119,.18,.213,lightGold);
  screw(slider,0,0,.135,.048);
  slider.children.forEach(piece=>target(piece,'slider'));
  parts.slider=slider;
  parts.latch=group(sideCover,.93,1.22,.13);
  target(cylinder(parts.latch,0,0,.02,.079,.05,bronze,24),'latch');
  target(cylinder(parts.latch,0,0,.06,.053,.05,lightGold,24),'latch');
  parts.notches=[];
  for (let i=0;i<4;i++){
    const x=-.61+i*.404;
    target(screw(sideCover,x,1.435,.104,.035),'notch',i);
    const stop=mesh(new T.PlaneGeometry(.39,.55),new T.MeshBasicMaterial({visible:false}),sideCover,x,1.22,.174);
    target(stop,'notch',i);
    const mark=face(sideCover,x,1.003,.103,.27,.15,displayTexture(128,64,c=>engraving(c,['I','II','III','IV'][i],64,32,49)));
    parts.notches.push(target(mark,'notch',i));
  }
  block(drawer,1.57,1.00,0,1.61,.105,1.93,darkwood);
  block(drawer,1.57,1.061,0,1.48,.02,1.78,felt);
  for(const z of [-.934,.934])block(drawer,1.58,1.17,z,1.58,.32,.09,walnut);
  parts.key=makeKey(drawer,1.43,1.12,0,1.36);
  parts.key.rotation.set(-Math.PI/2,0,1.43);
  parts.key.children.forEach(child=>target(child,'key'));

  const lid=group(root,0,2.035,-1.43);
  parts.lid=lid;
  block(lid,0,.04,1.43,4.56,.12,2.91,frame,.026);
  block(lid,0,.107,1.43,4.70,.049,3.02,bronze,.012);
  block(lid,0,.19,1.43,4.64,.153,2.98,walnut,.036);
  block(lid,0,.285,1.43,4.38,.096,2.75,frame,.024);
  block(lid,0,.325,1.43,4.02,.08,2.40,burl,.023);
  const top = new T.Group();top.position.set(0,.375,1.43);top.rotation.x=-Math.PI/2;lid.add(top);
  border(top,0,0,4.13,2.49,bronze);
  border(top,0,0,3.90,2.28,gilt);
  face(top,0,0,.006,3.9,2.28,ornaments(1024,580));
  face(top,0,0,.009,3.8,2.20,displayTexture(1024,596,(c,W,H)=>{
    c.strokeStyle='#d5a66688';c.lineWidth=2;
    const x=W/2,y=H/2;
    for(const r of [206,191,167]){c.beginPath();c.arc(x,y,r,0,tau);c.stroke();}
    for (let i=0;i<48;i++){
      const a=i*tau/48;
      const low=i%4?192:182;
      c.beginPath();c.moveTo(x+low*Math.cos(a),y+low*Math.sin(a));c.lineTo(x+205*Math.cos(a),y+205*Math.sin(a));c.stroke();
    }
    for(const [text,px,py] of [['✦',x,y-183],['☉',x+182,y],['✧',x,y+185],['☾',x-181,y]])engraving(c,text,px,py,36);
  }));
  parts.teaRing=face(top,-1.03,-.52,.012,.67,.67,displayTexture(260,260,(c)=>{
    for(let i=0;i<6;i++){
      c.strokeStyle=['#42261535','#5b381d45','#d49b643b'][i%3];
      c.lineWidth=1+i*.7;
      c.beginPath();c.ellipse(130+i*.58,129-i*.35,112-i*1.1,97+i*.3,.1,i*.41,tau-i*.16);c.stroke();
    }
  }));
  parts.teaRing.visible=false;
  for (const x of [-1.94,1.94])for(const y of [-1.105,1.105])screw(top,x,y,.027,.059);
  target(cylinder(top,0,0,.045,.59,.071,bronze),'lock');
  target(cylinder(top,0,0,.090,.47,.035,frame),'lock');
  torus(top,0,0,.09,.545,.021,lightGold);
  torus(top,0,0,.113,.425,.014,lightGold);
  target(cylinder(top,0,0,.115,.24,.055,gilt),'lock');
  torus(top,0,0,.143,.198,.014,lightGold);
  target(cylinder(top,0,.055,.150,.049,.015,black,20),'lock');
  target(block(top,0,-.015,.15,.057,.12,.022,black,.007),'lock');
  parts.lockKey=group(top,0,.052,.15);
  const fitted=makeKey(parts.lockKey,0,0,.156,1.36);
  fitted.rotation.y=Math.PI/2;
  fitted.children.forEach(child=>target(child,'lock'));
  parts.lockKey.visible=false;
  for (const x of [-1.47,1.47]){
    const hinge=cylinder(root,x,2.06,-1.51,.075,.38,bronze,20);
    hinge.rotation.set(0,0,Math.PI/2);
    plate(back,x,1.94,.051,.37,.31,.095);
    screw(back,x-.105,1.874,.111,.038);
    screw(back,x+.105,1.874,.111,.038);
  }

  const shadow=surface(256,256,(c,w,h)=>{
    const g=c.createRadialGradient(w/2,h/2,22,w/2,h/2,124);
    g.addColorStop(0,'#000');g.addColorStop(.55,'rgba(0,0,0,.72)');g.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  });
  const mat=new T.MeshBasicMaterial({map:shadow,opacity:.93,transparent:true,depthWrite:false});
  const ground=mesh(new T.PlaneGeometry(7.5,4.9),mat,scene,-.15,-.002,.05);
  ground.rotation.x=-Math.PI/2;

  const env = surface(512,256,(c,w,h)=>{
    c.fillStyle='#24262b';c.fillRect(0,0,w,h);
    const bounce = c.createLinearGradient(0,0,0,h);
    bounce.addColorStop(0,'#9b9088');bounce.addColorStop(.65,'#302825');bounce.addColorStop(1,'#0d0705');
    c.fillStyle=bounce;c.fillRect(0,0,w,h);
    for(const [x,y,a,b,color] of [[78,93,26,92,'#ffce98'],[365,67,47,83,'#a8bdca'],[172,31,97,32,'#f7d5ad']]){
      c.fillStyle=color;c.fillRect(x,y,a,b);
    }
  });
  env.mapping=T.EquirectangularReflectionMapping;
  scene.environment=env;
  scene.environmentIntensity=.47;
}

const visual={dials:[0,0,0],seal:0,slide:0,key:false,open:false,turn:0};
let ready=false;
let currentAppearance=null;
let stopWebGL=null;

function useFallback(){
  if(fallback)return;
  ready=false;
  stopWebGL?.();
  fallback=createFallback(canvas,wood,metal,ornaments,workshopArt);
  if(currentAppearance)fallback.theme(...currentAppearance);
  fallback.update(visual,dialTurns);
  stage.classList.add('orbit-room','fallback-room');
  let lastWidth=0;
  function paintFallback(){
    requestAnimationFrame(paintFallback);
    const width=fallback.scene.clientWidth;
    const moved=cameraState.some((value,i)=>Math.abs(value-goal[i])>.0003);
    if(!moved&&width===lastWidth)return;
    lastWidth=width;
    cameraState=moved?cameraState.map((n,i)=>T.MathUtils.lerp(n,goal[i],reduce?1:.14)):[...goal];
    const [phi,elev,dist]=cameraState;
    fallback.paint(phi,-elev,dist+(width<600?.70:.15));
  }
  requestAnimationFrame(paintFallback);
}

function startWebGL(){
  renderer.setClearColor(0,0);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.09;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.45));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  buildWorkshop();
  build();
  root.traverse(item=>{
    if(item.isMesh&&item.material.visible&&!item.material.transparent){
      item.castShadow=true;
      item.receiveShadow=true;
    }
  });
  ready=true;
  let last=0;
  let then=0;
  let frame=0;
  let visible=false;
  let blankFrames=0;
  function tick(now){
    if(!ready)return;
    frame=requestAnimationFrame(tick);
    if(canvas.clientWidth<2||canvas.clientHeight<2)return;
    if(now-last<25)return;
    const dt=Math.min(.1,(now-then)/1000);
    last=then=now;
    const a=reduce?1:1-Math.exp(-7*dt);
    cameraState=cameraState.map((n,i)=>T.MathUtils.lerp(n,goal[i],a));
    const [phi,elev,dist,height]=cameraState;
    const mobile=canvas.clientWidth<600;
    const portrait=mobile && innerHeight>innerWidth;
    const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
    const short=innerHeight<600 && !portrait;
    const controlSpace=short?64:92;
    const viewportHeight=canvas.clientHeight;
    const adjust=viewportHeight/Math.max(111,viewportHeight-controlSpace)*(portrait?Math.max(1,.83/(canvas.clientWidth/Math.max(1,viewportHeight-controlSpace))):1);
    camera.aspect=aspect;
    camera.setViewOffset(canvas.clientWidth,canvas.clientHeight,0,canvas.clientHeight*(short?.09:.075),canvas.clientWidth,canvas.clientHeight);
    camera.updateProjectionMatrix();
    const d=dist*adjust;
    camera.position.set(Math.sin(phi)*Math.cos(elev)*d,height+Math.sin(elev)*d,Math.cos(phi)*Math.cos(elev)*d);
    camera.lookAt(0,height,0);
    if(!reduce)parts.pendulum.rotation.z=.14*Math.sin(now*Math.PI/995);
    const minute=Math.floor(Date.now()/60000);
    if(parts.minute!==minute){
      parts.minute=minute;
      drawDial(workshopArt.clock.getContext('2d'));
      parts.dialMap.needsUpdate=true;
    }
    alternate?.tick(a*.78);
    parts.dials.forEach((wheel,i)=>wheel.rotation.z=T.MathUtils.lerp(wheel.rotation.z,dialTurns[i]*Math.PI/2,a));
    parts.slider.position.x=T.MathUtils.lerp(parts.slider.position.x,-.61+(sliderPreview??visual.slide)*.404,a);
    parts.drawer.position.x=T.MathUtils.lerp(parts.drawer.position.x,visual.seal>=2?1.45:0,a*.73);
    parts.lid.rotation.x=T.MathUtils.lerp(parts.lid.rotation.x,visual.open?-1.31:0,a*.62);
    parts.key.visible=visual.seal>=2&&!visual.key;
    parts.lockKey.visible=visual.inserted;
    parts.lockKey.position.z=T.MathUtils.lerp(parts.lockKey.position.z,visual.inserted?.15:1.04,a);
    const keyAngle=visual.turning||visual.open?-Math.PI/2:0;
    parts.lockKey.rotation.z=T.MathUtils.lerp(parts.lockKey.rotation.z,keyAngle,a);
    parts.relic.rotation.y=reduce?.25:.24+Math.sin(now*.001)*.13;
    parts.innerLight.intensity=T.MathUtils.lerp(parts.innerLight.intensity,visual.open?5.8:0,a);
    parts.seal.material=visual.seal>0?glow:gilt;
    parts.flicker(reduce?0:now);
    lamp.intensity=reduce?24:24+Math.sin(now*.002)*.75+Math.sin(now*.0063)*.65;
    try{
      const gl=renderer.getContext();
      if(gl.isContextLost()){useFallback();return}
      renderer.render(scene,camera);
      if(!visible){
        const color=new Uint8Array(4);
        gl.readPixels(Math.floor(gl.drawingBufferWidth/2),Math.floor(gl.drawingBufferHeight/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,color);
        if(color[3]>0){
          visible=true;
          stage.classList.add('orbit-room');
        }else if(++blankFrames>=2){
          useFallback();
        }
      }
    }catch{
      useFallback();
    }
  }
  const size=()=>renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
  const observer=new ResizeObserver(size);
  const lost=(event)=>{event.preventDefault();useFallback()};
  stopWebGL=()=>{
    cancelAnimationFrame(frame);
    observer.disconnect();
    canvas.removeEventListener('webglcontextlost',lost);
    renderer.dispose();
  };
  canvas.addEventListener('webglcontextlost',lost);
  observer.observe(canvas);
  size();
  frame=requestAnimationFrame(tick);
}
if(renderer){
  try{startWebGL()}catch{useFallback()}
}else useFallback();
export const has3D=true;
export const interactionSurface=canvas.parentElement;
export function showView(name){
  let chosen=viewPositions[name];
  if(name==='right'&&visual.seal>=2)chosen=[1.36,.70,11.8,.85];
  if(name==='top'&&!activeRecipe)chosen=[.67,.76,9.3,2.38];
  if(name==='open'&&activeRecipe)chosen=[.28,.97,13.2,1.04];
  if(activeRecipe&&name===activeRecipe.layout){
    const [w,h,d]=activeRecipe.size;
    chosen=name==='top'?[0,1.39,Math.max(8.7,w*1.72),h]:[0,.12,Math.max(8.8,w*1.76),h*.55];
  }
  if (!chosen)return;
  goal=[...chosen];
  inspectionDistance=chosen[2];
  goal[0]+=tau*Math.round((cameraState[0]-goal[0])/tau);
}
export function orbit(dx,dy){
  goal[0]-=dx*.008;
  goal[1]=T.MathUtils.clamp(goal[1]+dy*.006,.06,1.43);
}
export function zoom(factor){
  if(Number.isFinite(factor)&&factor>0)goal[2]=T.MathUtils.clamp(goal[2]/factor,3.8,18);
}
export function resetZoom(){
  goal[2]=inspectionDistance;
}
function makeArtifact(chapter,index){
  const piece=parts.relic;
  piece.traverse(item=>{
    if(item===piece||!item.userData.owned)return;
    item.geometry?.dispose();
    item.material?.map?.dispose();
    item.material?.dispose();
  });
  piece.clear();
  const kind=artifacts[index];
  const tint=new T.Color(chapter.stone);
  const finish=new T.MeshStandardMaterial({color:tint,metalness:.63,roughness:.36});
  const owned=(item)=>{item.userData.owned=true;return item};
  if(kind==='stone'||kind==='mirror'){
    const stone=owned(mesh(new T.IcosahedronGeometry(.39,kind==='stone'?1:0),finish,piece,0,.13,0));
    stone.scale.set(1.05,kind==='stone'?.74:.20,.73);
  }else if(kind==='gear'||kind==='watch'){
    const body=owned(mesh(new T.CylinderGeometry(.37,.37,.09,48),finish,piece,0,.08,0));
    if(kind==='gear'){
      for(let tooth=1;tooth<14;tooth++){
        const angle=tooth/14*tau;
        block(piece,Math.cos(angle)*.385,.08,Math.sin(angle)*.385,.11,.08,.105,lightGold,.012).rotation.y=-angle;
      }
    }
    const dial=face(piece,0,.133,0,.63,.63,displayTexture(240,240,(c)=>{
      c.fillStyle=kind==='watch'?'#d8bd90':'#24221c';
      c.beginPath();c.arc(120,120,112,0,tau);c.fill();
      if(kind==='watch'){
        c.strokeStyle='#403225';c.lineWidth=7;
        c.beginPath();c.moveTo(98,143);c.lineTo(120,120);c.lineTo(172,144);c.stroke();
        for(let i=0;i<12;i++){
          const a=i/12*tau;
          c.fillStyle='#594329';c.fillRect(117+93*Math.cos(a),116+93*Math.sin(a),6,7);
        }
      }
    }));
    owned(dial).rotation.x=-Math.PI/2;
  }else if(kind==='whistle'){
    const brassTube=owned(mesh(new T.CylinderGeometry(.125,.14,.67,32),finish,piece,0,.09,0));
    brassTube.rotation.z=Math.PI/2;
    block(piece,-.23,.17,0,.19,.04,.12,black);
    torus(piece,.37,.09,0,.08,.018,lightGold);
  }else{
    finish.dispose();
    const paper=displayTexture(486,300,(c,w,h)=>{
      c.fillStyle=kind==='photo'?'#c9b99b':'#d7ba84';c.fillRect(0,0,w,h);
      c.fillStyle='#8c654943';c.fillRect(5,5,w-10,h-10);
      c.strokeStyle='#71573d';c.lineWidth=2;c.strokeRect(17,17,w-34,h-34);
      if(kind==='photo'){
        const bg=c.createLinearGradient(0,32,0,h-50);
        bg.addColorStop(0,'#5e6462');bg.addColorStop(1,'#2c302b');
        c.fillStyle=bg;c.fillRect(28,27,w-56,h-76);
        for(const [x,y,size] of [[204,155,40],[278,174,29]]){
          c.fillStyle='#232620';c.beginPath();c.arc(x,y-size*.9,size*.44,0,tau);c.fill();c.fillRect(x-size*.32,y-size*.44,size*.64,size*1.65);
        }
      }else{
        engraving(c,chapter.object.replace(/^An? /,''),243,74,31,'#4e3422');
        for(let y=118;y<248;y+=24){c.fillStyle='#674a34';c.fillRect(92,y,252+(y%3)*16,2);}
      }
    });
    const card=owned(face(piece,0,.08,0,kind==='receipt'?.78:1.04,kind==='ticket'?.39:.67,paper));
    card.rotation.x=-Math.PI/2;
  }
  piece.traverse(item=>{if(item.isMesh)target(item,'artifact')});

}

export function setChapterAppearance(chapter,index){
  const model=caseDetails[index];
  const plain=index===artifacts.length-1;
  activeRecipe=cases[index];
  currentAppearance=[chapter,artifacts[index],model,plain,activeRecipe];
  fallback?.theme(...currentAppearance);
  if(!ready)return;
  if(alternate){
    parts.originalInterior.add(parts.relic);
    alternate.remove();
    alternate=null;
  }
  root.visible=!activeRecipe;
  if(activeRecipe){
    alternate=buildAlternate(scene,wood,activeRecipe);
    alternate.relicSeat.add(parts.relic);
    parts.relic.position.set(0,.08,0);
    makeArtifact(chapter,index);
    return;
  }
  parts.relic.position.set(0,.08,0);
  parts.cornerFittings.forEach(fitting=>fitting.visible=!plain);
  parts.teaRing.visible=plain;
  walnut.color.set(model.stain).lerp(new T.Color('#f6dcb9'),.57);
  frame.color.set(model.stain).lerp(new T.Color('#9f7756'),.62);
  burl.color.set(model.stain).lerp(new T.Color('#dabb8e'),.50);
  const stamp=parts.stamp.material;
  stamp.map?.dispose();
  stamp.map=displayTexture(1200,100,(c,w,h)=>{
    c.fillStyle='#29190f';c.fillRect(0,0,w,h);
    c.strokeStyle='#ab7744';c.lineWidth=5;c.strokeRect(4,4,w-8,h-8);
    engraving(c,model.engraving,w/2,52,64,'#efd298');
  });
  stamp.map.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());
  stamp.castShadow=false;stamp.receiveShadow=false;
  stamp.needsUpdate=true;
  bronze.color.set(chapter.finish).lerp(new T.Color('#f5c69b'),.48);
  gilt.color.set(chapter.finish).lerp(new T.Color('#b58044'),.48);
  parts.innerLight.color.set(chapter.stone);
  parts.latch.visible=!chapter.simple;
  const mat=parts.plaque.material;
  mat.map?.dispose();
  mat.map=displayTexture(700,216,(c)=>{
    engraving(c,model.engraving,350,44,31,'#f3d9a1');
    const words=chapter.stamp.map(n=>symbols[n]).join('      ');
    engraving(c,words||'✧',350,122,89,'#ffdea4','serif');
    engraving(c,'·   I   ·   II   ·   III   ·',350,186,27,'#f3d9a1');
  });
  mat.needsUpdate=true;
  makeArtifact(chapter,index);
}
export function previewSlider(value){
  sliderPreview=value;
  fallback?.slideTo(value??visual.slide);
}
export function sliderPositions(){
  if(fallback)return fallback.sliderPositions();
  if(!ready)return null;
  const rectangle=canvas.getBoundingClientRect();
  return parts.notches.map(notch=>{
    const point=notch.getWorldPosition(new T.Vector3()).project(camera);
    return {x:rectangle.left+(point.x+1)*rectangle.width/2,y:rectangle.top+(1-point.y)*rectangle.height/2};
  });
}
export function syncBox(state,reset=false){
  state.dials.forEach((value,i)=>{
    const current=(dialTurns[i]%4+4)%4;
    dialTurns[i]=reset?value:dialTurns[i]+(value-current+4)%4;
  });
  Object.assign(visual,{inserted:false,turning:false},state);
  alternate?.update(state.mechanism);
  fallback?.update(state,dialTurns);
}
const ray = new T.Raycaster();
const cursor=new T.Vector2();
export function pick(x,y){
  if(fallback)return fallback.hit(x,y);
  if(!ready)return null;
  const rectangle=canvas.getBoundingClientRect();
  cursor.set((x-rectangle.left)/rectangle.width*2-1,-((y-rectangle.top)/rectangle.height)*2+1);
  ray.setFromCamera(cursor,camera);
  const visible=(item)=>item.visible&&(!item.parent||visible(item.parent));
  const hits=ray.intersectObject(alternate?.root??root,true).filter(hit=>visible(hit.object));
  const hit=hits.find(item=>item.object.userData.hit);
  if(!hit)return null;
  if(hit.distance-(hits[0]?.distance??hit.distance)>=.17)return null;
  if(hit.object===alternate?.face)return {type:'mechanism',index:mechanismIndex(activeRecipe,hit.uv)};
  return hit.object.userData.hit;
}
