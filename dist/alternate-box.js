import {fittingBlock} from './joinery.js';
import {fittings} from './fittings.js';
import {caseWood,print} from './inlay.js';
import * as T from './vendor/three.module.min.js';
import {footprint} from './mechanisms.js';

function group(parent,x=0,y=0,z=0){
  const g=new T.Group();
  g.position.set(x,y,z);parent.add(g);return g;
}
function mesh(parent,geo,mat,x=0,y=0,z=0){
  const m=new T.Mesh(geo,mat);
  m.position.set(x,y,z);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m;
}
function block(parent,mat,x,y,z,w,h,d){
  return mesh(parent,fittingBlock(w,h,d),mat,x,y,z);
}
function slab(parent,points,material,y,z,height){
  const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
  const geo=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:true,bevelThickness:.013,bevelSize:.018,bevelSegments:2});
  const positions=geo.attributes.position,uv=geo.attributes.uv;
  const w=Math.max(...points.map(([x])=>Math.abs(x)))*2,d=Math.max(...points.map(([,z])=>Math.abs(z)))*2;
  // Use the height of the cut for the vertical grain on the lid edge.
  const normals=geo.attributes.normal;
  for(let i=0;i<uv.count;i++){
    const x=positions.getX(i),v=positions.getY(i),z=positions.getZ(i);
    if(Math.abs(normals.getZ(i))>.65)uv.setXY(i,x/w+.5,v/d+.5);
    else uv.setXY(i,.5+(Math.abs(normals.getX(i))>.7?v/d:x/w),.46+z*.44);
  }
  const piece=mesh(parent,geo,material,0,y,z);piece.rotation.x=-Math.PI/2;return piece;
}
function hit(mesh,type){mesh.userData.hit={type};return mesh}
// Join the rails at their bisectors. Arc length keeps the veneer continuous
// around a curved edge and the grain at the same scale on every facet.
function perimeter(parent,points,material,y,height,thickness,zOffset=0,drawer=false){
  const n=points.length,positions=[],uv=[],indices=[];
  let length=0;
  const edges=points.map(([x,z],i)=>{
    const [u,v]=points[(i+1)%n],l=Math.hypot(u-x,v-z);
    length+=l;
    return {nx:(v-z)/l,nz:(x-u)/l,l};
  });
  const corners=points.map(([x,z],i)=>{
    const a=edges[(i+n-1)%n],b=edges[i],k=.5*thickness/(1+a.nx*b.nx+a.nz*b.nz);
    return sign=>[x+sign*k*(a.nx+b.nx),z+sign*k*(a.nz+b.nz)];
  });
  let start=0;
  for(let i=0;i<n;i++){
    const edge=edges[i],end=start+edge.l;
    const bottom=drawer==='clock'
      ? (edge.nz<-.70?(.70-y)/height:-.5)
      : (drawer&&edge.nz>.99?.11:-.5);
    const ring=(j)=>[[-1,bottom],[-1,.5],[1,.5],[1,bottom]].map(([side,t])=>{
      const [x,z]=corners[j](side);return [x,t*height,z];
    });
    const a=ring(i),b=ring((i+1)%n);
    for(let k=0;k<4;k++){
      const m=(k+1)%4,v=positions.length/3;
      positions.push(...a[k],...b[k],...b[m],...a[m]);
      const u=start/length*4,t=end/length*4;
      uv.push(u,1,t,1,t,0,u,0);
      indices.push(v,v+1,v+2,v,v+2,v+3);
    }
    start=end;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  hit(mesh(parent,geo,material,0,y,zOffset),'casing');
}
export function buildAlternate(parent,wood,recipe,metal=null,veneer=null){
  const root=group(parent,0,.112,0),[w,h,d]=recipe.size,points=footprint(recipe);
  const inset=points.map(([x,z])=>[x*.95,z*.94]);
  const grain=caseWood(recipe,veneer);
  grain.wrapS=T.RepeatWrapping;
  const body=new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.018,roughness:.43});
  const trim=new T.MeshStandardMaterial({color:new T.Color(recipe.metal).lerp(new T.Color(0xffedcd),.66),map:metal,bumpMap:metal,bumpScale:.022,roughness:.38,metalness:.57});
  const velvet=print(768,512,(c,w,h)=>{
    const shade=c.createRadialGradient(w/2,h/2,36,w/2,h/2,w*.54);
    const tint={route:'#425445',mirror:'#254758',crank:'#713a31',whistle:'#395647',cipher:'#25524a',pins:'#67303d',ticket:'#29594d',clock:'#303b5a',tokens:'#693731'};
    shade.addColorStop(0,tint[recipe.type]);shade.addColorStop(1,'#0b0908');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    let seed=378;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<36000;i++){
      c.fillStyle=i%2?'#eeddb421':'#11090948';
      c.fillRect(rand()*w,rand()*h,1.3,1.8);
    }
  });
  const lining=new T.MeshStandardMaterial({map:velvet,bumpMap:velvet,bumpScale:.006,roughness:.94});
  const fixture=new T.MeshStandardMaterial({color:0x30271b,roughness:.56,metalness:.38});
  const clock=recipe.type==='clock';
  const drawerStyle=recipe.opening==='drawer';
  hit(slab(root,points,body,.02,0,.135),'casing');
  slab(root,inset,lining,.175,0,.04);
  perimeter(root,points,trim,.17,.04,.05);
  // Keep the side walls in contact with both the floor and the top lip.
  perimeter(root,points,body,h*.5-.014,h-.33,.16,0,clock?'clock':drawerStyle);
  perimeter(root,points,fixture,h-.144,.034,.153);
  perimeter(root,points,trim,h-.186,.053,.18);
  if(!drawerStyle){
    const seam=points.map(([x,z])=>[x*.913,z*.892]);
    perimeter(root,seam,trim,.229,.012,.014);
  }
  const cover=group(root,0,h-.12,-d/2);
  hit(slab(cover,points,body,0,d/2,.22),'casing');
  perimeter(cover,points,trim,.095,.075,.05,d/2);


  // The travelling chest has twin straps. The bellows have concertina ribs.
  if(recipe.type==='route'||recipe.type==='crank'){
    for(const side of [-1,1]){
      const x=side*w*.414;
      block(cover,trim,x,.243,d/2,.12,.038,d-.07);
      for(const depth of [.15,d-.15]){
        mesh(cover,new T.CylinderGeometry(.036,.039,.019,20),trim,x,.268,depth);
        block(cover,fixture,x,.279,depth,.052,.006,.009).rotation.y=side*.53;
      }
      for(const z of [-1,1])block(root,trim,x,h*.48,z*(d/2+.083),.12,h-.36,.048);
    }
  }
  if(recipe.type==='whistle'){
    for(const height of [.24,.35,.46,.57,.68,.79])
      perimeter(root,points,fixture,h*height,.06,.21);
  }
  perimeter(root,points,trim,.21,.03,.184);
  perimeter(root,points,trim,h-.257,.02,.184);
  perimeter(cover,inset,trim,.238,.027,.039,d/2);
  const contour=(u,v=u)=>points.map(([x,z])=>[x*u,z*v]);
  perimeter(cover,contour(.93,.91),trim,.235,.009,.012,d/2);
  if(recipe.opening==='hinge'){
    // The lining sits in a shallow rebate on the underside of the lid.
    slab(cover,contour(.89,.84),lining,-.035,d/2,.016);
    perimeter(cover,contour(.895,.85),trim,-.033,.036,.035,d/2);
    perimeter(cover,contour(.86,.81),trim,-.05,.009,.013,d/2);
  }
  if(clock){
    // A recessed tunnel behind the sliding escapement.
    block(root,fixture,0,.45,-1.19,2.88,.5,.08);
    for(const sign of [-1,1]){
      block(root,body,sign*1.36,.45,-1.68,.19,.50,.92);
      block(root,trim,sign*1.36,.45,-2.14,.137,.50,.028);
    }
    block(root,body,0,.744,-1.78,2.906,.117,.72);
    block(root,trim,0,.69,-2.14,2.90,.031,.036);
    for(const [y,mat] of [[.82,trim],[.90,fixture],[1.68,fixture],[1.76,trim]])
      perimeter(root,points,mat,y,.028,.19);
    // A fluted brass collar around the watch movement.
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24;
      const x=Math.sin(a),z=Math.cos(a);
      const radius=w*.48;
      const rx=x*(radius+.083)+Math.sign(x)*(w/2-radius);
      const rz=z*(radius+.083)+Math.sign(z)*(d/2-radius);
      const rib=block(root,trim,rx,1.29,rz,.032,.738,.052);
      rib.rotation.y=a;
    }
  }
  // Turned brass feet, inset from the curved corners.
  for(const x of [-1,1])for(const z of [-1,1]){
    const radius=recipe.type==='clock'?.265:.19;
    const ox=x*w*(recipe.type==='clock'?.27:.34),oz=z*d*.275;
    for(const [scale,y] of [[1,.043],[.77,-.026],[.9,-.076]])
      mesh(root,new T.CylinderGeometry(radius*scale,radius*scale*.94,.072,40),trim,ox,y,oz);
  }
  for(const side of [-1,1]){
    if(recipe.opening!=='hinge')continue;
    const x=side*(clock?.30:Math.min(w*.272,w/2-recipe.bevel[0]-.30));
    const spindle=group(root,x,h-.12,-d/2-.076);
    // Three knuckles sharing a pin, with one leaf on each side of the joint.
    for(const k of [-1,0,1]){
      const barrel=mesh(spindle,new T.CylinderGeometry(.065,.065,.149,28),k?trim:fixture,k*.157,0,0);
      barrel.rotation.z=Math.PI/2;
    }
    for(const k of [-1,1]){
      mesh(spindle,new T.SphereGeometry(.041,16,10),trim,k*.231,0,0);
      const leaf=group(k===1?cover:root,x,k===1?.036:h-.24,k===1?-.036:-d/2-.076);
      block(leaf,trim,0,0,0,.365,k===1?.17:.225,clock?.25:.098);
      for(const pin of [-.115,.115]){
        const face=clock?-.13:-.054;
        mesh(leaf,new T.CylinderGeometry(.028,.028,.015,18),trim,pin,0,face).rotation.x=Math.PI/2;
        block(leaf,fixture,pin,0,face-.009,.037,.008,.004).rotation.z=pin*6;
      }
    }
  }
  const drawer=group(root,0,h*.24,-d*.08);
  if(drawerStyle){
    // The solid rail fills the space between the ticket drawer and station drums.
    block(root,body,0,.883,d/2,w-.22,.248,.16);
    block(root,trim,0,.791,d/2+.084,w-.22,.027,.016);
    const platform=group(drawer,0,0,d*.25);
    block(platform,body,0,-.015,0,w*.82,.12,d*.65);
    block(platform,lining,0,.065,0,w*.77,.035,d*.62);
    block(platform,body,0,.0,d*.33,w-.21,.65,.182);
    const front=d*.33+.10;
    for(const sign of [-1,1]){
      block(platform,trim,0,sign*.246,front,w-.39,.022,.021);
      const ox=sign*.52;
      mesh(platform,new T.CylinderGeometry(.125,.138,.047,32),trim,ox,0,front+.029).rotation.x=Math.PI/2;
      block(platform,trim,ox,0,front+.096,.097,.097,.16);
    }
    mesh(platform,new T.CylinderGeometry(.055,.055,1.17,40),trim,0,0,front+.17).rotation.z=Math.PI/2;
    for(const x of [-w*.40,w*.40])block(platform,trim,x,.13,0,.08,.28,d*.62);
  }

  // The deep movement chest has a raised, velvet-lined parts shelf.
  if(recipe.type==='crank'||clock){
    const y=clock?.80:.89;
    slab(root,inset,body,.18,0,y-.20);
    slab(root,inset,lining,y,0,.042);
    perimeter(root,contour(.89,.88),trim,y+.058,.014,.025);
  }
  const hardware=fittings(root,cover,recipe,trim,fixture,body,lining,veneer);
  const relicSeat=drawerStyle?group(drawer,0,.086,d*.26):group(root,0,recipe.type==='crank'?.948:clock?.858:.232,0);
  let amount=0,target=0;
  return {
    root,relicSeat,hardware,
    update(state){
      hardware.update(state);
      target=Number(state.open);

    },
    tick(step){
      hardware.tick(step);
      amount=T.MathUtils.lerp(amount,target,step);
      if(recipe.opening==='hinge')cover.rotation.x=-1.38*amount;
      if(recipe.opening==='slide'){
        cover.position.x=-w*.89*amount;cover.position.y=h-.12+.08*amount;
      }
      if(recipe.opening==='lift'){
        cover.position.y=h-.12+.27*Math.sin(Math.PI*amount)-(h-.18)*T.MathUtils.smoothstep(amount,.74,1);
        cover.position.z=-d/2-d*1.04*T.MathUtils.smoothstep(amount,0,.74);
      }
      if(drawerStyle)drawer.position.z=-d*.08+d*.71*amount;
    },
    remove(){
      hardware.dispose();
      root.removeFromParent();root.traverse(item=>item.geometry?.dispose());
      [body,trim,lining,fixture,grain,velvet].forEach(value=>value.dispose());
    }
  };
}
