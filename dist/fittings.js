import {makeRelease} from './release.js';
import {fittingBlock} from './joinery.js';
import {engraving,instrument} from './inlay.js';
import * as T from './vendor/three.module.min.js';
import {rearLock,slotDisplay,tokenOrder} from './mechanisms.js';

const quarter=Math.PI/2;
function add(parent,object,x=0,y=0,z=0){
  object.position.set(x,y,z);
  parent.add(object);
  return object;
}
function mesh(parent,geometry,material,x,y,z){
  const piece=add(parent,new T.Mesh(geometry,material),x,y,z);
  piece.castShadow=piece.receiveShadow=true;
  return piece;
}
const block=(parent,material,x,y,z,w,h,d)=>mesh(parent,fittingBlock(w,h,d),material,x,y,z);
const group=(parent,x,y,z)=>add(parent,new T.Group(),x,y,z);
function cylinder(parent,material,r,depth,x=0,y=0,z=0,sides=32){
  const piece=mesh(parent,new T.CylinderGeometry(r,r,depth,sides),material,x,y,z);
  piece.rotation.x=quarter;
  return piece;
}
function hit(piece,type,index){piece.userData.hit={type,index};return piece}

export function fittings(root,cover,recipe,trim,fixture,body,lining,veneer){
  const resources=[];
  function decoration(map){
    const material=new T.MeshStandardMaterial({map,roughness:.48,bumpMap:map,bumpScale:.009});
    resources.push(map,material);return material;
  }
  const rings=(parent,r,z,material,tube=.016)=>mesh(parent,new T.TorusGeometry(r,tube,10,72),material,0,0,z);

  const bright=new T.MeshStandardMaterial({color:0xe9c782,metalness:.68,roughness:.31,bumpMap:trim.map,bumpScale:.006,roughnessMap:trim.map});
  const silver=new T.MeshStandardMaterial({color:0xbacdc9,metalness:.75,roughness:.26});
  const jewel=new T.MeshStandardMaterial({
    color:recipe.type==='pins'?0xb32019:recipe.type==='mirror'?0x257a93:0x159061,
    roughness:.19,metalness:.18
  });
  resources.push(bright,silver,jewel);
  const [w,h,d]=recipe.size;
  const top=recipe.layout==='top';
  const face=group(top?cover:root,0,top?.255:h*(recipe.opening==='drawer'?.68:.55),top?d/2:d/2+.116);
  if(top)face.rotation.x=-quarter;
  const width=w*(recipe.type==='clock'?.715:.76),height=top?d*(recipe.type==='clock'?.622:.66):h*.52;
  block(face,trim,0,0,-.046,width+.085,height+.085,.073);
  block(face,fixture,0,0,-.018,width,height,.088);
  const panel=decoration(engraving(recipe,width,height,veneer));
  mesh(face,new T.PlaneGeometry(width,height),panel,0,0,.027).castShadow=false;
  if(!top){
    const lid=decoration(engraving(recipe,w*.77,d*.77,veneer,true));
    mesh(cover,new T.PlaneGeometry(w*.77,d*.77),lid,0,.241,d/2).rotation.x=-quarter;
  }
  for(const side of [-1,1]){
    block(face,trim,side*width*.487,0,.022,.018,height*.956,.018);
    block(face,trim,0,side*height*.48,.022,width*.982,.018,.018);
  }
  for(const x of [-width*.47,width*.47])for(const y of [-height*.43,height*.43]){
    cylinder(face,bright,.048,.025,x,y,.033,32);
    block(face,fixture,x,y,.051,.056,.01,.007);
  }
  const controlShape=recipe.type;
  if(controlShape==='route'){
    for(let i=1;i<recipe.controls.length;i++){
      const from=recipe.controls[i===3?1:i-1],to=recipe.controls[i];
      const dx=(to.x-from.x)*width,dy=(from.y-to.y)*height;
      const rail=block(face,trim,((from.x+to.x)/2-.5)*width,(.5-(from.y+to.y)/2)*height,.045,Math.hypot(dx,dy),.067,.053);
      rail.rotation.z=Math.atan2(dy,dx);
    }
  }
  function inscription(parent,y,z,width,height,controlIndex){
    const canvas=document.createElement('canvas');
    canvas.height=192;canvas.width=Math.round(192*width/height);
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
    const material=new T.MeshStandardMaterial({map:texture,roughness:.58,metalness:.12,emissiveMap:texture,emissive:0xaaaaaa});
    resources.push(texture,material);
    const bezel=block(parent,trim,0,y,z-.012,width+.019,height+.018,.021);
    bezel.castShadow=false;
    const plate=mesh(parent,new T.PlaneGeometry(width,height),material,0,y,z+.0015);
    plate.castShadow=plate.receiveShadow=false;
    if(controlIndex!==undefined){hit(plate,'mechanism',controlIndex);hit(bezel,'mechanism',controlIndex)}
    let previous='';
    return words=>{
      if(previous===words)return;
      previous=words;
      const ctx=canvas.getContext('2d');
      const W=canvas.width;
      const glaze=ctx.createLinearGradient(0,0,0,192);
      glaze.addColorStop(0,'#160d08');glaze.addColorStop(.42,'#422a1b');glaze.addColorStop(1,'#21160f');
      ctx.fillStyle=glaze;ctx.fillRect(0,0,W,192);
      ctx.strokeStyle='#bf975b';ctx.lineWidth=4;ctx.strokeRect(4,4,W-8,184);
      for(let i=0;i<270;i++){
        ctx.fillStyle=i%2?'#f2cfa612':'#190e0860';
        ctx.fillRect((i*177.19)%W,(i*43.49)%192,1+i%19,.9);
      }
      ctx.fillStyle='#ffe2a5';ctx.font='bold 137px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(words,W/2,104,W-31);
      texture.needsUpdate=true;
    };
  }
  const dialArt=decoration(instrument(controlShape==='clock'?'crown':controlShape));
  const controls=recipe.controls.map(({x,y,mark},i)=>{
    const at=group(face,(x-.5)*width,(.5-y)*height,.045);
    const dial=['mirror','clock','ticket'].includes(recipe.type)&&(i<2)||recipe.type==='cipher'&&i===0||recipe.type==='crank'&&i===3;
    const r=Math.min(width*.104,height*.23,controlShape==='clock'?.22:.34);
    const spindle=group(at,0,0,.07);
    let puck;
    if(controlShape==='ticket'&&i<2){
      // A horizontal station drum indexed by a pair of fluted brass collars.
      block(at,bright,0,0,-.006,.982,.551,.076);
      block(at,fixture,0,0,.011,.938,.504,.088);
      puck=cylinder(spindle,fixture,.216,.68,0,0,0,8);
      puck.rotation.set(0,0,quarter);
      for(const sign of [-1,1]){
        cylinder(spindle,bright,.237,.088,.364*sign,0,0,32).rotation.set(0,0,quarter);
        for(let j=0;j<24;j++){
          const a=j*Math.PI/12;
          block(spindle,trim,.364*sign,.237*Math.cos(a),.237*Math.sin(a),.081,.017,.024).rotation.x=a;
        }
        const collar=rings(spindle,.229,0,trim,.023);
        collar.position.x=sign*.33;
        collar.rotation.y=quarter;
      }
      for(let tooth=0;tooth<8;tooth++){
        const a=tooth*quarter/2;
        block(spindle,trim,0,.212*Math.cos(a),0+.212*Math.sin(a),.685,.024,.032).rotation.x=a;
      }
    }else if(dial){
      rings(at,r*1.13,.052,bright);
      rings(at,r*1.08,.063,trim);
      hit(cylinder(at,fixture,r*1.14,.11),'mechanism',i);
      puck=hit(cylinder(spindle,recipe.type==='mirror'?silver:trim,r,.14,0,0,.04,64),'mechanism',i);
      const inset=controlShape==='mirror'?.154:.111;
      mesh(spindle,new T.CircleGeometry(r*.80,64),dialArt,0,0,inset);
      rings(spindle,r*.82,inset,bright);
      rings(spindle,r*.95,.106,trim,.012);
      cylinder(spindle,bright,r*.12,.036,0,0,inset+.015);
      if(recipe.type==='mirror'){
        hit(cylinder(spindle,silver,r*.78,.045,0,0,.13),'mechanism',i);
        hit(block(spindle,bright,0,r*.68,.17,.034,r*.44,.05),'mechanism',i);
      }else{
        hit(block(spindle,bright,0,r*.65,.13,.044,r*.45,.075),'mechanism',i);
      }
      if(recipe.type==='crank'){
        block(spindle,bright,0,r*.42,.196,.093,r*1.10,.049);
        cylinder(spindle,trim,.082,.118,0,r*.89,.263);
        cylinder(spindle,bright,.062,.084,0,0,.235);
        hit(cylinder(spindle,body,r*.27,.21,0,r*.89,.37),'mechanism',i);
      }
      const milling={crank:16,mirror:48,cipher:32,clock:24,ticket:12}[controlShape];
      for(let tooth=0;tooth<milling;tooth++){
        const angle=tooth*Math.PI*2/milling;
        const edge=hit(block(spindle,trim,Math.sin(angle)*r,Math.cos(angle)*r,.04,r*2.35/milling,controlShape==='crank'?.075:.026,.103),'mechanism',i);
        edge.rotation.z=-angle;
      }
    }else if(controlShape==='route'||controlShape==='whistle'){
      cylinder(at,fixture,r*1.03,.095);
      cylinder(spindle,trim,r*.38,.15,0,0,.03);
      puck=hit(cylinder(spindle,i%2?bright:trim,r*.85,.105,0,0,.131,controlShape==='route'?8:28),'mechanism',i);
      rings(spindle,r*.69,.185,bright);
      if(controlShape==='route'){
        cylinder(spindle,fixture,r*.647,.018,0,0,.187);
        // Pump, arched crossing, mill wheel and barred gate in raised metal.
        const line=(x,y,w,h,angle=0)=>{block(spindle,bright,x,y,.208,w,h,.023).rotation.z=angle};
        if(i===0){
          line(0,-.016,.057,.206);line(0,-.126,.14,.026);
          line(-.047,.043,.10,.029);line(-.089,.024,.021,.051);
          line(.046,.10,.145,.024,-.36);
        }else if(i===1){
          mesh(spindle,new T.TorusGeometry(.117,.017,8,36,Math.PI),bright,0,-.064,.21);
          line(0,.069,.29,.029);
          for(const x of [-.126,.126])line(x,0,.03,.15);
        }else if(i===2){
          rings(spindle,.127,.21,bright,.014);
          for(let j=0;j<4;j++)line(0,0,.022,.265,j*Math.PI/4);
          cylinder(spindle,trim,.035,.025,0,0,.228);
        }else{
          for(let j=-2;j<=2;j++)line(j*.055,0,.018,.213);
          for(const y of [-.058,.064])line(0,y,.27,.024);
        }
      }
      if(controlShape==='whistle'){
        cylinder(spindle,fixture,r*.62,.018,0,0,.184);
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4;
          cylinder(spindle,bright,.011,.013,r*.756*Math.cos(a),r*.756*Math.sin(a),.19,12);
        }
      }
      if(controlShape==='whistle')for(let groove=-1;groove<=1;groove++){
        hit(block(spindle,bright,groove*r*.35,0,.202,.028,r*(groove?.96:1.16),.024),'mechanism',i);
      }
    }else{
      const breadth=controlShape==='crank'?1.04:1.55;
      block(at,trim,0,0,0,breadth*r+.07,r*1.60,.075);
      puck=hit(block(spindle,body,0,0,.047,breadth*r,r*1.35,.17),'mechanism',i);
      const cap=hit(block(spindle,trim,0,0,.137,breadth*r-.055,r*1.21,.025),'mechanism',i);
      cap.castShadow=false;
      if(controlShape==='pins'){
        cylinder(spindle,i===3?bright:fixture,r*.43,.045,0,0,.172,48);
        rings(spindle,r*.45,.195,bright,.011);
        inscription(spindle,0,.198,r*.59,r*.53,i)(i===3?'✧':mark);
      }
      if(controlShape==='ticket'){
        for(const y of [-.079,0,.079])block(spindle,bright,0,y,.163,r*1.22,.024,.021);
      }
      if(controlShape==='clock'){
        cylinder(spindle,bright,.085,.20,0,0,.21);
        rings(spindle,.134,.31,trim,.028);
      }
    }
    const labelWidth=controlShape==='crank'&&i<3?width*.125:
      controlShape==='ticket'&&i<2?width*.255:Math.max(r*1.9,.51);
    const isCipherKey=controlShape==='cipher'&&i>0;
    const label=isCipherKey?inscription(spindle,0,.154,r*1.12,r*.75,i):
      inscription(at,controlShape==='crank'&&i<3?r*1.32:-r*1.52,.043,labelWidth,Math.max(.164,r*.54),controlShape==='tokens'?undefined:i);
    label(mark);
    if(controlShape==='crank'&&i<3){
      cylinder(spindle,fixture,.143,.026,0,0,.16,40);
      const shape=cylinder(spindle,bright,.117,.037,0,0,.187,[4,6,3][i]);
      shape.rotation.y=i===0?Math.PI/4:Math.PI;
    }
    spindle.traverse(item=>{if(item.isMesh)hit(item,'mechanism',i)});
    return {at,spindle,puck,label,dial,i,press:0};
  });
  const tileHomes=controls.map(({at})=>at.position.x);
  const initialTiles=[3,0,1,2];
  let order=initialTiles;
  let exchange=1;
  if(controlShape==='tokens'){
    controls.forEach(({label},i)=>label(slotDisplay(recipe,{entered:[],values:[]},i)));
    controls.forEach(({spindle},i)=>{
      const material=[bright,silver,bright,body][initialTiles[i]];
      const gem=hit(cylinder(spindle,material,.126,.055,0,0,.167,[14,32,4,24][initialTiles[i]]),'mechanism',i);
      gem.rotation.y=Math.PI/4;
      const kind=initialTiles[i];
      if(kind===3||kind===1){
        mesh(spindle,new T.CircleGeometry(.116,48),decoration(instrument(kind===3?'clock':'mirror')),0,0,.198);
        rings(spindle,.12,.20,bright,.009);
        if(kind===3){
          for(const [length,angle] of [[.06,-.48],[.092,2.1]])
            block(spindle,fixture,Math.sin(angle)*length/2,Math.cos(angle)*length/2,.207,.012,length,.01).rotation.z=-angle;
          rings(spindle,.03,.204,bright,.008).position.y=.147;
          cylinder(spindle,bright,.014,.017,0,0,.211);
        }else{
          block(spindle,bright,.052,-.142,.19,.038,.113,.039).rotation.z=.34;
          mesh(spindle,new T.SphereGeometry(.027,16,10),bright,.071,-.194,.19);
        }
      }else if(kind===2){
        block(spindle,bright,0,0,.203,.303,.191,.022);
        block(spindle,silver,0,0,.217,.289,.173,.013);
        for(const sign of [-1,1])block(spindle,fixture,sign*.066,.04,.228,.159,.012,.008).rotation.z=sign*.54;
        cylinder(spindle,trim,.038,.023,0,0,.236);
      }else{
        rings(spindle,.123,.209,bright,.014);
        mesh(spindle,new T.IcosahedronGeometry(.121,1),jewel,0,0,.203).scale.set(.93,.8,.55);
      }
      spindle.traverse(item=>{if(item.isMesh)hit(item,'mechanism',i)});
    });
  }

  // Flush pins give visible mechanical feedback even with the audio muted.
  const sequenceLength={route:5,whistle:8,cipher:4,crank:5}[controlShape]??0;
  const indicators=Array.from({length:sequenceLength},(_,i)=>{
    const x=(i-(sequenceLength-1)/2)*.19+(controlShape==='crank'?width*.21:controlShape==='route'?-width*.08:0);
    const y=height*(controlShape==='route'?-.39:.39);
    cylinder(face,fixture,.071,.038,x,y,.048);
    rings(face,.063,.071,bright,.008).position.set(x,y,.071);
    const pin=cylinder(face,bright,.047,.09,x,y,.010);
    pin.visible=false;
    return pin;
  });
  let crankTurns=0,slip=0;


  // On the clock case the knobs move the hands on their own inset dial.
  let hands;
  if(recipe.type==='clock'){
    const dial=group(face,0,0,.052);
    const radius=Math.min(width*.215,height*.392);
    cylinder(dial,trim,radius+.06,.096);
    cylinder(dial,lining,radius,.04,0,0,.058);
    mesh(dial,new T.CircleGeometry(radius,96),decoration(instrument('clock')),0,0,.081);
    rings(dial,radius,.077,bright,.03);
    hands=[.49,.74].map((length,i)=>{
      const hand=group(dial,0,0,.107+i*.022);
      const span=radius*length;
      block(hand,fixture,0,span*.36,0,i?.021:.033,span*.96,.016);
      rings(hand,i?.033:.047,.003,fixture,.012).position.y=span*.71;
      const tip=mesh(hand,new T.ConeGeometry(i?.029:.041,.107,8),fixture,0,span-.032,.003);
      tip.scale.z=.28;
      return hand;
    });
    cylinder(dial,trim,.052,.072,0,0,.132);
    cylinder(dial,bright,.029,.017,0,0,.174);
    rings(dial,radius+.049,.071,trim,.014);
  }
  const pins=[],levels=[];
  if(recipe.type==='pins'){
    const wax=new T.MeshStandardMaterial({color:0x9a403b,roughness:.66});
    resources.push(wax);
    const sealX=[.17,.35,.53,.71].map(x=>(x-.5)*width);
    const sealY=height*.29;
    const forkY=height*.055;
    sealX.forEach(x=>{
      cylinder(face,trim,.144,.049,x,sealY,.05);
      cylinder(face,fixture,.113,.029,x,sealY,.082);
      const stem=group(face,x,sealY,.06);
      cylinder(stem,wax,.129,.15,0,0,0,40);
      mesh(stem,new T.TorusGeometry(.114,.012,8,36),wax,0,0,.073);
      levels.push(inscription(stem,0,.081,.13,.145));
      pins.push(stem);
    });
    controls.slice(0,3).forEach(({at},i)=>{
      const x=at.position.x;
      // Each visible fork ends beneath the two seals driven by its pad.
      block(face,trim,x,(forkY+at.position.y)/2,.041,.028,forkY-at.position.y,.034);
      for(const pin of [i,i+1]){
        const end=sealX[pin];
        const dy=sealY-forkY-.10,dx=end-x;
        const arm=block(face,trim,(x+end)/2,forkY+dy/2,.045,Math.hypot(dx,dy),.026,.038);
        arm.rotation.z=Math.atan2(dy,dx);
      }
    });
  }

  const {labels,mount,alphabet,linked}=rearLock(recipe);
  const idlers=[];
  const drawer=mount==='drawer',side=mount==='left'||mount==='right';
  const rearWidth=3.28;
  const registerY=n=>-.144+n*.058;
  const housing=group(root,0,drawer?.285:h*.48,0);
  housing.rotation.y={front:0,right:quarter,left:-quarter,back:Math.PI,drawer:Math.PI}[mount];
  const edge=(side?w:d)/2;
  const span=side?d-2*recipe.bevel[1]:w-2*recipe.bevel[0];
  const scale=drawer?.75:Math.min(1,(h-.36)/1.14,(controlShape==='mirror'?d-1:span)/rearWidth);
  const mountPoint=group(housing,0,0,edge+.09);
  mountPoint.scale.setScalar(scale);
  const tray=group(mountPoint,0,drawer?0:-.49,drawer?0:-.33);
  tray.visible=drawer;
  tray.rotation.set(drawer?0:-quarter,Math.PI,0,'YXZ');
  // The faceplate folds down on its bottom hinge before the movement advances.
  const hinge=group(mountPoint,0,-.55,.123);
  if(!drawer){
    const shutter=group(hinge,0,.55,0);
    block(shutter,trim,0,0,0,rearWidth+.09,1.14,.074);
    block(shutter,body,0,0,.034,rearWidth,1.08,.044);
    block(shutter,fixture,0,0,-.037,rearWidth-.11,.96,.012);
    const seal=group(shutter,0,0,.062);
    cylinder(seal,trim,.32,.034);
    rings(seal,.302,.024,bright);
    rings(seal,.278,.026,fixture);
    mesh(seal,new T.CircleGeometry(.262,64),dialArt,0,0,.025);
    for(const sign of [-1,1]){
      block(shutter,trim,sign*.91,0,.060,1.12,.024,.021);
      cylinder(shutter,bright,.047,.034,sign*1.49,0,.068);
      cylinder(hinge,trim,.052,.44,sign*1.08,0,0).rotation.z=quarter;
    }
  }
  block(tray,body,0,0,.49,rearWidth,.115,1.10);
  block(tray,trim,0,.062,.49,rearWidth-.09,.033,.98);
  block(tray,lining,0,.082,.49,rearWidth-.17,.04,.91);
  if(drawer){
    block(tray,body,0,.19,-.014,rearWidth+.05,.54,.145);
    block(tray,trim,0,.19,-.09,rearWidth-.09,.398,.018);
    block(tray,fixture,0,.19,-.104,rearWidth-.15,.34,.018);
    for(const sign of [-1,1]){
      cylinder(tray,trim,.06,.044,sign*1.35,.19,-.122);
      block(tray,fixture,sign*1.35,.19,-.146,.079,.014,.006).rotation.z=sign*.47;
    }
  }
  if(drawer)block(tray,trim,0,.19,-.16,rearWidth*.41,.091,.096);
  for(const side of [-1,1])block(tray,trim,side*(rearWidth/2-.05),.10,.49,.085,.11,1.04);
  const readouts=[],followers=[],echoPins=[];
  const base=decoration(engraving(recipe,3.1,.94,veneer,false,true));
  mesh(tray,new T.PlaneGeometry(3.08,.90),base,0,.104,.49).rotation.set(-quarter,0,Math.PI);
  if(controlShape==='tokens'){
    for(let i=0;i<4;i++){
      const tag=group(tray,(1.5-i)*.64-.245,.12,.765);
      tag.rotation.set(-quarter,0,Math.PI);
      readouts.push(inscription(tag,0,.027,.61,.173));
    }
  }
  if(controlShape==='whistle'){
    for(let i=0;i<4;i++){
      const pin=group(tray,(1.5-i)*.27-.245,.14,.863);
      pin.rotation.set(-quarter,0,Math.PI);
      echoPins.push(inscription(pin,0,.02,.22,.141));
    }
  }
  const porcelain=controlShape==='clock'?decoration(instrument('clock')):null;
  const ratchets=labels.map((label,i)=>{
    if(linked&&i<2){
      const idler=group(tray,(.5-i)*rearWidth*.235-.245,.195,.385);
      idler.rotation.x=quarter;idlers.push(idler);
      cylinder(idler,trim,.125,.12);
      cylinder(idler,bright,.063,.14);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        block(idler,trim,.129*Math.sin(a),.129*Math.cos(a),0,.032,.039,.095).rotation.z=-a;
      }
    }
    const ticket=controlShape==='ticket';
    const x=(ticket?(2.5-i)*.401:(1-i)*(controlShape==='tokens'?.64:.77))-.245;
    const station=group(tray,x,.12,.385);
    station.rotation.set(-quarter,0,Math.PI);
    const wheel=group(station,0,0,.087);
    const labelPlate=(text=label)=>inscription(station,.386,.035,.666,.153)(text);
    const follow=fn=>followers.push(step=>fn(step,mechanism.latches[i]));
    if(ticket){
      if(i===1||i===4)labelPlate(i===1?'OUT':'BACK');
      block(station,trim,0,.067,0,.386,.524,.033);
      block(station,fixture,0,.067,.017,.335,.476,.017);
      rings(station,.134,.043,bright,.012);
      for(const sign of [-1,1])cylinder(station,bright,.018,.009,sign*.124,.258,.031,16);
      cylinder(station,fixture,.127,.068);
      cylinder(wheel,bright,.119,.079);
      inscription(wheel,0,.044,.18,.16)(String([4,2,1][i%3]));
      follow((step,n)=>{wheel.position.z=T.MathUtils.lerp(wheel.position.z,n?-.05:.087,step)});
    }else if(controlShape==='whistle'){
      const length=.32+i*.105;
      cylinder(wheel,trim,.115,length,0,.05,0).rotation.x=0;
      for(const sign of [-1,1])cylinder(wheel,bright,.14,.045,0,.05+sign*length/2,0).rotation.x=0;
      for(const sign of [-1,1]){
        cylinder(wheel,bright,.122,.016,0,.05+sign*length*.32,0).rotation.x=0;
        cylinder(wheel,fixture,.092,.012,0,.05+sign*(length/2+.024),0).rotation.x=0;
      }
      inscription(wheel,.05,.123,.20,.16)(label);
      follow(step=>{wheel.position.z=T.MathUtils.lerp(wheel.position.z,.106,step)});
    }else if(controlShape==='tokens'){
      block(station,trim,0,.055,0,.258,.48,.054);
      block(station,fixture,0,.055,.022,.205,.44,.037);
      rings(station,.11,.056,bright,.012);
      cylinder(wheel,trim,.096,.092);
      block(wheel,bright,0,.071,.036,.069,.327,.055);
      cylinder(wheel,body,.094,.106,0,.199,.073);
      rings(wheel,.081,.128,bright,.009).position.y=.199;
      cylinder(wheel,bright,.028,.021,0,.199,.131);
      block(wheel,fixture,0,.199,.144,.036,.009,.005).rotation.z=.62;
      follow(step=>{wheel.rotation.z=T.MathUtils.lerp(wheel.rotation.z,0,step)});
    }else if(controlShape==='crank'){
      // Escutcheon, engraved scale, guide rods and a fluted thumb roller.
      inscription(station,.409,.048,.603,.131)(label);
      block(station,trim,0,.029,.012,.535,.576,.043);
      block(station,fixture,0,.029,.031,.491,.547,.016);
      block(station,trim,-.164,.029,.044,.127,.517,.014);
      for(let j=0;j<7;j++){
        const long=j%3===0;
        block(station,fixture,-.135-(long?.014:0),registerY(j),.052,long?.096:.068,.011,.004);
      }
      for(const sign of [-1,1]){
        const rod=cylinder(station,silver,.017,.508,.067+sign*.118,.029,.068);
        rod.rotation.x=0;
        for(const y of [-.209,.267]){
          const x=sign*.207;
          cylinder(station,bright,.024,.016,x,y,.058,20);
          block(station,fixture,x,y,.068,.035,.007,.005).rotation.z=sign*(i+1)*.52;
        }
      }
      block(wheel,bright,.036,0,.011,.329,.173,.068);
      block(wheel,fixture,.04,0,.047,.298,.147,.024);
      readouts.push(inscription(wheel,0,.073,.207,.113));
      const pointer=mesh(wheel,new T.ConeGeometry(.032,.074,3),bright,-.144,0,.025);
      pointer.rotation.z=quarter;
      cylinder(wheel,trim,.04,.173,.153,0,.076).rotation.x=0;
      for(let j=-4;j<=4;j++)cylinder(wheel,bright,.043,.008,.153,j*.018,.076).rotation.x=0;
      follow((step,n)=>{wheel.position.y=T.MathUtils.lerp(wheel.position.y,registerY(n),step)});
    }else if(controlShape==='mirror'||controlShape==='clock'){
      labelPlate();
      cylinder(station,trim,.273,.098);
      mesh(station,new T.CircleGeometry(.246,64),porcelain||dialArt,0,0,.052);
      rings(station,.254,.055,bright);
      block(wheel,fixture,0,.095,0,.025,.246,.024);
      cylinder(wheel,bright,.041,.046);
      readouts.push(inscription(station,-.136,.119,.228,.126));
      follow((step,n)=>{
        const a=-n*Math.PI*2/(porcelain?12:8)-wheel.rotation.z;
        wheel.rotation.z+=step*Math.atan2(Math.sin(a),Math.cos(a));
      });
    }else if(controlShape==='pins'){
      labelPlate();
      cylinder(station,fixture,.237,.07);
      cylinder(wheel,body,.212,.12,0,0,0,12);
      rings(wheel,.19,.068,bright);
      readouts.push(inscription(wheel,0,.072,.264,.17));
      follow((step,n)=>{wheel.position.z=T.MathUtils.lerp(wheel.position.z,.06+.029*n,step)});
    }else{
      labelPlate();
      const cipher=controlShape==='cipher';
      cylinder(wheel,trim,.256,.152,0,0,0,48);
      cylinder(wheel,fixture,.204,.023,0,0,.081);
      rings(wheel,.212,.087,bright,.019);
      if(cipher){
        mesh(wheel,new T.CircleGeometry(.203,48),dialArt,0,0,.095).rotation.z=-quarter;
        block(station,bright,0,.218,.204,.029,.103,.015);
      }else for(let j=0;j<20;j++){
        const angle=Math.PI*j/10;
        block(wheel,bright,.25*Math.sin(angle),.25*Math.cos(angle),0,.026,.032,.115).rotation.z=-angle;
      }
      readouts.push(inscription(station,0,.193,cipher?.203:.23,cipher?.20:.262));
      follow((step,n)=>{
        const a=n*Math.PI*2/(alphabet?.length??10)-wheel.rotation.z;
        wheel.rotation.z+=step*Math.atan2(Math.sin(a),Math.cos(a));
      });
    }
    station.traverse(item=>{if(item.isMesh)hit(item,'pawl',i)});
    return wheel;
  });
  const release=makeRelease(tray,controlShape,rearWidth*.5-.338,{
    brass:trim,edge:bright,steel:silver,dark:fixture,wood:body,jewel
  });
  const clasp=release.seat;
  let mechanism,open,catchPress=0;
  return {
    controls,ratchets,clasp,tray,
    registerStops(index){
      if(controlShape!=='crank'||!ratchets[index])return null;
      const station=ratchets[index].parent;
      return Array.from({length:7},(_,n)=>station.localToWorld(new T.Vector3(0,registerY(n),.16)));
    },
    controlAt(index){return controls[controlShape==='tokens'?initialTiles.indexOf(order[index]):index]},
    press(index){
      this.controlAt(index).press=1;
      if(controlShape==='crank'&&index===3){
        if(mechanism.values[0])crankTurns-=Math.PI*2;
        else slip=.52;
      }
    },
    tug(){catchPress=1},
    strike(i){
      if(controlShape==='whistle')ratchets[i].position.z=.017;
      if(controlShape==='tokens')ratchets[i].rotation.z=-1.05;
    },
    update(state){
      mechanism=state.mechanism;open=state.open;
      levels.forEach((write,i)=>write(String(mechanism.values[i])));
      echoPins.forEach((write,i)=>write(labels[mechanism.echo[i]]??'·'));
      if(mechanism.open)readouts.forEach((write,i)=>write(alphabet?.[mechanism.latches[i]]??String(mechanism.latches[i])));
      if(controlShape==='tokens'){
        const next=tokenOrder(mechanism);
        if(next.some((value,i)=>value!==order[i])){
          exchange=0;
          controls.forEach(control=>{
            const tile=initialTiles[control.i];
            control.departure=control.at.position.x;
            control.distance=next.indexOf(tile)-order.indexOf(tile);
          });
        }
        order=next;
        controls.forEach(({at,i})=>{
          const slot=order.indexOf(initialTiles[i]);
          at.traverse(piece=>{if(piece.isMesh)hit(piece,'mechanism',slot)});
        });
        return;
      }
      controls.forEach(({label,i})=>{
        const text=recipe.type==='clock'?recipe.controls[i].mark:slotDisplay(recipe,mechanism,i);
        label(text);
      });
    },
    tick(step){
      if(!mechanism)return;
      const lerp=(value,target)=>T.MathUtils.lerp(value,target,step);
      exchange=Math.min(1,exchange+step*.48);
      if(step===1)exchange=1;
      controls.forEach(control=>{
        const {at,spindle,dial,i}=control;
        const slot=controlShape==='tokens'?order.indexOf(initialTiles[i]):i;
        if(controlShape==='tokens'){
          const u=T.MathUtils.smoothstep(exchange,.13,.87);
          at.position.x=T.MathUtils.lerp(control.departure??tileHomes[slot],tileHomes[slot],u);
          // Lift both tiles over the stationary fittings, at different heights.
          const lift=Math.min(1,exchange*5,(1-exchange)*5);
          at.position.z=.045+(control.distance?lift*(control.distance>0?.94:.47):0);
        }
        control.press=Math.max(0,control.press-step*.58);
        const current=mechanism.values[i]??0;
        const steps=recipe.type==='clock'?12:['mirror','ticket'].includes(controlShape)?8:4;
        const angle=-current*Math.PI*2/steps;
        const crank=controlShape==='crank'&&i===3;
        if(controlShape==='ticket'&&i<2){
          const a=angle-spindle.rotation.x;
          spindle.rotation.x+=step*Math.atan2(Math.sin(a),Math.cos(a));
        }else if(dial){
          const delta=angle-spindle.rotation.z;
          if(crank){
            slip=lerp(slip,0);
            spindle.rotation.z+=step*(crankTurns-slip-spindle.rotation.z);
          }else spindle.rotation.z+=step*Math.atan2(Math.sin(delta),Math.cos(delta));
        }
        const held=recipe.type==='route'&&mechanism.entered.includes(i);
        const raised=recipe.type==='tokens'&&mechanism.selected===slot;
        const depth=raised?.20:.07-Math.max(held?.045:0,.076*control.press);
        const seated=controlShape==='crank'&&i<3&&mechanism.values[0]===i+1;
        spindle.position.z=lerp(spindle.position.z,seated?.135:depth);
      });
      if(hands)hands.forEach((hand,i)=>{
        const delta=-(mechanism.values[i]+(i===0?mechanism.values[1]/12:0))*Math.PI/6-hand.rotation.z;
        hand.rotation.z+=step*Math.atan2(Math.sin(delta),Math.cos(delta));
      });
      pins.forEach((pin,i)=>{
        pin.position.z=lerp(pin.position.z,.068+mechanism.values[i]*.057);
      });
      const revealed=mechanism.open&&!open;
      hinge.rotation.x=lerp(hinge.rotation.x,revealed?1.48:0);
      tray.position.z=drawer?lerp(tray.position.z,revealed?1.71:0):
        -.33+.41*T.MathUtils.smoothstep(hinge.rotation.x,.52,1.47);
      tray.visible=drawer?(!open||tray.position.z>.02):tray.position.z>-.31;
      const count=mechanism.entered.length;
      indicators.forEach((pin,i)=>{
        pin.position.z=lerp(pin.position.z,i<count?.139:.010);
        pin.visible=pin.position.z>.054;
      });
      if(mechanism.open){
        followers.forEach(animate=>animate(step));
        idlers.forEach((gear,i)=>gear.rotation.z=ratchets[i].rotation.z*2);
      }
      catchPress=Math.max(0,catchPress-step*.45);
      release.move(open?1:catchPress);
    },
    dispose(){resources.forEach(resource=>resource.dispose())}
  };
}
