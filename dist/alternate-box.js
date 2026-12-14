import {frieze} from './inlay.js';
import * as T from './vendor/three.module.min.js';
import {footprint} from './mechanisms.js';
import {drawMechanism} from './mechanism-art.js';

function deviceCanvas(){
  const c=document.createElement('canvas');
  c.width=960;c.height=420;
  return c;
}
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();
  g.position.set(x,y,z);parent.add(g);return g;
}
function mesh(parent,geo,mat,x=0,y=0,z=0){
  const m=new T.Mesh(geo,mat);
  m.position.set(x,y,z);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m;
}
function block(parent,mat,x,y,z,w,h,d){
  return mesh(parent,new T.BoxGeometry(w,h,d),mat,x,y,z);
}
function slab(parent,points,material,y,z,height){
  const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
  const geo=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:true,bevelThickness:.013,bevelSize:.018,bevelSegments:2});
  const positions=geo.attributes.position,uv=geo.attributes.uv;
  const w=Math.max(...points.map(([x])=>Math.abs(x)))*2,d=Math.max(...points.map(([,z])=>Math.abs(z)))*2;
  for(let i=0;i<uv.count;i++)uv.setXY(i,positions.getX(i)/w+.5,positions.getY(i)/d+.5);
  const piece=mesh(parent,geo,material,0,y,z);piece.rotation.x=-Math.PI/2;return piece;
}
function hit(mesh,type){mesh.userData.hit={type};return mesh}
function segments(points,callback){
  points.forEach(([x,z],i)=>{
    const [u,v]=points[(i+1)%points.length];
    callback((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z)+.025,Math.atan2(v-z,u-x));
  });
}
function perimeter(parent,points,material,y,height,thickness,zOffset=0,drawer=false){
  segments(points,(x,z,length,angle)=>{
    const hasOpening=drawer&&angle===Math.PI;
    const edge=hit(block(parent,material,x,hasOpening?y+height*.31:y,z+zOffset,length,hasOpening?height*.4:height,thickness),'casing');
    edge.rotation.y=-angle;
  });
}
export function buildAlternate(parent,wood,recipe){
  const root=group(parent),[w,h,d]=recipe.size,points=footprint(recipe);
  const inset=points.map(([x,z])=>[x*.95,z*.94]);
  const body=new T.MeshStandardMaterial({color:recipe.wood,map:recipe.enamel?null:wood,roughness:recipe.enamel?.42:.65,metalness:recipe.enamel?.22:.07});
  const trim=new T.MeshStandardMaterial({color:recipe.metal,roughness:.43,metalness:.59});
  const lining=new T.MeshStandardMaterial({color:0x313a31,roughness:.92});
  const art=deviceCanvas();
  const faceTexture=new T.CanvasTexture(art);
  faceTexture.colorSpace=T.SRGBColorSpace;
  const panel=new T.MeshStandardMaterial({map:faceTexture,bumpMap:faceTexture,bumpScale:.011,roughness:.59});
  const fixture=new T.MeshStandardMaterial({color:0x30271b,roughness:.56,metalness:.38});
  const drawerStyle=recipe.opening==='drawer';
  hit(slab(root,points,body,.02,0,.135),'casing');
  slab(root,inset,lining,.175,0,.04);
  perimeter(root,points,trim,.17,.04,.05);
  perimeter(root,points,body,h*.47,h-.31,.16,0,drawerStyle);
  perimeter(root,points,trim,h-.186,.053,.18);
  const cover=group(root,0,h-.12,-d/2);
  hit(slab(cover,points,body,0,d/2,.22),'casing');
  perimeter(cover,points,trim,.095,.075,.05,d/2);
  if(['tokens','route'].includes(recipe.type))perimeter(cover,inset,trim,.223,.015,.025,d/2);

  // The travelling chest has twin straps. The bellows have concertina ribs.
  if(recipe.type==='route'||recipe.type==='crank'){
    for(const side of [-1,1]){
      const x=side*w*.414;
      block(cover,trim,x,.243,d/2,.12,.038,d-.07);
      for(const z of [-1,1])block(root,trim,x,h*.48,z*(d/2+.083),.12,h-.36,.048);
    }
  }
  if(recipe.type==='whistle'){
    for(const height of [.24,.35,.46,.57,.68,.79])
      perimeter(root,points,fixture,h*height,.06,.21);
  }
  if(recipe.type==='clock'||recipe.type==='cipher'){
    const ring=mesh(cover,new T.TorusGeometry(Math.min(w,d)*.465,.038,8,72),trim,0,.245,d/2);
    ring.rotation.x=Math.PI/2;
  }
  const band=new T.CanvasTexture(frieze(recipe));
  band.colorSpace=T.SRGBColorSpace;
  const marquetry=new T.MeshStandardMaterial({map:band,roughness:.48,metalness:.18});
  segments(points,(x,z,length,angle)=>{
    if((!drawerStyle&&recipe.layout==='top')||Math.abs(Math.sin(angle))>.8){
      const offset=.087;
      const strip=hit(mesh(root,new T.PlaneGeometry(length,h*.54),marquetry,
        x+Math.sin(angle)*offset,h*.49,z-Math.cos(angle)*offset),'casing');
      strip.rotation.y=Math.PI-angle;
      strip.castShadow=false;
    }
  });
  const drawer=group(root,0,h*.24,-d*.08);
  if(drawerStyle){
    const platform=group(drawer,0,0,d*.25);
    block(platform,body,0,-.015,0,w*.82,.12,d*.65);
    block(platform,lining,0,.065,0,w*.77,.035,d*.62);
    block(platform,body,0,.0,d*.33,w*.87,.62,.11);
    block(platform,trim,0,.01,d*.33+.088,1.24,.105,.113);
    for(const x of [-w*.40,w*.40])block(platform,trim,x,.13,0,.08,.28,d*.62);
  }

  const top=recipe.layout==='top';
  const faceWidth=w*(top?(recipe.type==='clock'?.69:.76):.79),faceHeight=top?d*(recipe.type==='clock'?.53:.63):h*.50;
  const boardParent=top?cover:root;
  const panelY=top?.277:h*(drawerStyle?.67:.56),panelZ=top?d/2:d*.50+.145;
  block(boardParent,fixture,0,panelY-(top?.035:0),panelZ-(top?0:.036),faceWidth+.08,top?.06:faceHeight+.045,top?faceHeight+.05:.065);
  const face=hit(mesh(boardParent,new T.PlaneGeometry(faceWidth,faceHeight),panel,0,panelY,panelZ),'mechanism');
  if(top)face.rotation.x=-Math.PI/2;
  face.castShadow=false;
  const relicSeat=drawerStyle?group(drawer,0,.19,d*.32):group(root,0,.29,0);
  const relicHit=hit(block(relicSeat,lining,0,-.022,0,1.52,.04,1.06),'artifact');
  relicHit.visible=false;
  let amount=0,target=0;
  return {
    root,relicSeat,face,
    update(state){
      drawMechanism(art.getContext('2d'),recipe,state);
      faceTexture.needsUpdate=true;
      target=Number(state.open);
      relicHit.visible=state.open;
    },
    tick(step){
      amount=T.MathUtils.lerp(amount,target,step);
      if(recipe.opening==='hinge')cover.rotation.x=-1.38*amount;
      if(recipe.opening==='slide'){
        cover.position.x=-w*.79*amount;cover.position.y=h-.12+.08*amount;
      }
      if(recipe.opening==='lift'){
        cover.position.y=h-.12-h*amount+.32*Math.sin(Math.PI*amount)+.16*amount;
        cover.position.z=-d/2-d*.78*amount;
      }
      if(drawerStyle)drawer.position.z=-d*.08+d*.71*amount;
    },
    remove(){
      root.removeFromParent();root.traverse(item=>item.geometry?.dispose());
      [body,trim,lining,panel,fixture,faceTexture,marquetry,band].forEach(value=>value.dispose());
    }
  };
}

const px=v=>v*100+'px';
export function mountAlternate(make,parent,wood,recipe){
  const [w,h,d]=recipe.size,points=footprint(recipe);
  const band='url('+frieze(recipe).toDataURL()+')';
  const outer=make('alternate-case',parent),art=deviceCanvas();
  art.className='alternate-mechanism-art';
  const bodyTexture='url('+wood.image.toDataURL('image/webp',.84)+')';
  const tint=recipe.enamel?'linear-gradient(135deg,#ffffff22,#0f191856),'+recipe.wood:
    'linear-gradient(115deg,'+recipe.wood+'35,#3827187a),'+bodyTexture;
  const transform=(x,y,z,extra='')=>'translate3d('+px(x)+','+px(-y)+','+px(z)+') '+extra;
  const sitting=make('alternate-world',outer);
  sitting.style.transform='translateY(115px)';
  function surface(parent,width,height,where,background,klass='alternate-face',id){
    const el=make(klass,parent,id);
    Object.assign(el.style,{width:px(width),height:px(height),left:px(-width/2),top:px(-height/2),transform:where,background});
    return el;
  }
  const silhouette='polygon('+points.map(([x,z])=>(50+x/w*100)+'% '+(50+z/d*100)+'%').join(',')+')';
  function horizontal(parent,y,z,bg){
    const el=surface(parent,w,d,transform(0,y,z,'rotateX(90deg)'),bg);
    el.style.clipPath=silhouette;
    return el;
  }
  const drawerStyle=recipe.opening==='drawer';
  function walls(parent,y,height,zOffset=0,cap=false){
    segments(points,(x,z,length,angle)=>{
      const decorated=!cap&&(recipe.layout==='top'||Math.abs(Math.sin(angle))>.8);
      const decoration=decorated?band:cap?'linear-gradient('+recipe.metal+',#30261d 82%,#a28b64)':
        'linear-gradient(0deg,#20150b 0%,#624729 10%,'+recipe.metal+' 11%,transparent 14%,transparent 87%,'+recipe.metal+' 90%,#362c1e 96%),'+tint;
      const opening=drawerStyle&&!cap&&angle===Math.PI;
      surface(parent,length,opening?height*.42:height,transform(x,opening?y+height*.30:y,z+zOffset,
        'rotateY('+(Math.PI-angle)+'rad)'),decoration,'alternate-face','casing');
    });
  }
  horizontal(sitting,.18,0,'radial-gradient(ellipse at 38% 30%,#aca78b32,transparent),#343b32');
  walls(sitting,h*.46,h-.13);
  const cover=make('alternate-cover',sitting);
  const coverOrigin=transform(0,h-.12,-d/2);
  cover.style.transform=coverOrigin;
  horizontal(cover,.22,d/2,'radial-gradient(ellipse at 24% 17%,#f5cb973c,transparent 76%),'+tint);
  walls(cover,.12,.24,d/2,true);

  const drawer=make('alternate-cover',sitting);
  if(drawerStyle){
    drawer.style.transform='translateZ('+px(-d*.34)+')';
    surface(drawer,w*.81,d*.68,transform(0,h*.37,d*.53,'rotateX(90deg)'),'#343b32');
    surface(drawer,w*.87,.62,transform(0,h*.31,d*.86),tint);
  }
  const relic=surface(drawerStyle?drawer:sitting,1,.77,
    transform(0,drawerStyle?h*.40:.24,drawerStyle?d*.52:0,'rotateX(90deg)'),'#343b32','alternate-face alternate-relic','artifact');
  relic.dataset.kind=recipe.type;
  const top=recipe.layout==='top';
  const plate=surface(top?cover:sitting,w*(top?(recipe.type==='clock'?.69:.76):.79),top?d*(recipe.type==='clock'?.53:.63):h*.50,
    top?transform(0,.248,d/2,'rotateX(90deg)'):transform(0,h*(drawerStyle?.67:.56),d*.50+.024),recipe.wood,'alternate-face alternate-device','mechanism');
  plate.append(art);
  recipe.controls.forEach((entry,index)=>{
    const target=make('alternate-target',plate,'mechanism:'+index);
    const [width,height]=controlSize(recipe.type,index);
    target.style.width=width/960*100+'%';
    target.style.height=height/420*100+'%';
    target.style.left=entry.x*100+'%';target.style.top=entry.y*100+'%';
  });
  return {
    update(state){
      drawMechanism(art.getContext('2d'),recipe,state);
      relic.hidden=!state.open;
      cover.style.transform=state.open?({
        hinge:coverOrigin+' rotateX(79deg)',
        slide:transform(-w*.79,h-.04,-d/2),
        lift:transform(0,.16,-d*1.28),
        drawer:coverOrigin
      })[recipe.opening]:coverOrigin;
      if(drawerStyle)drawer.style.transform='translateZ('+px(d*(state.open?.37:-.34))+')';
    },
    remove(){outer.remove()}
  };
}
// Hit areas follow the fittings in the 960 × 420 mechanism artwork.
function controlSize(type,i){
  switch(type){
    case 'route':return [148,172];
    case 'mirror':return [212,278];
    case 'crank':return i===3?[182,222]:[120,112];
    case 'whistle':return [i?286:212,146];
    case 'cipher':return i?[176,116]:[248,248];
    case 'pins':return [166,116];
    case 'ticket':return [i===2?194:244,154];
    case 'clock':return [178,106];
    case 'tokens':return [192,208];
  }
}
export function mechanismIndex(recipe,uv){
  if(!uv)return -1;
  return recipe.controls.findIndex(({x,y},i)=>{
    const [width,height]=controlSize(recipe.type,i);
    return Math.abs(x-uv.x)*960<=width/2&&Math.abs(y-(1-uv.y))*420<=height/2;
  });
}
