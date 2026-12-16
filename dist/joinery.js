import * as T from './vendor/three.module.min.js';

// Keep a flat centre and give the edges a small, smoothly lit radius.
export function fittingBlock(w,h,d){
  const radius=Math.min(.026,w*.18,h*.18,d*.18);
  if(radius<.005)return new T.BoxGeometry(w,h,d);
  const g=new T.BoxGeometry(w,h,d,5,5,5);
  const {position,normal,uv}=g.attributes;
  const half=new T.Vector3(w/2,h/2,d/2);
  const p=new T.Vector3(),n=new T.Vector3();
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i);
    // Each face uses the same six samples along each local axis.
    for(const axis of ['x','y','z']){
      const t=p[axis]/half[axis];
      const edge=Math.round((1-Math.abs(t))*2.5);
      n[axis]=Math.sign(t)*[1,.5,0][edge];
      p[axis]=Math.sign(t)*(half[axis]-radius);
    }
    n.normalize();p.addScaledVector(n,radius);
    position.setXYZ(i,p.x,p.y,p.z);
    const u=normal.getX(i)?p.z/d:p.x/w;
    const v=normal.getY(i)?p.z/d:p.y/h;
    uv.setXY(i,u+.5,v+.5);
    normal.setXYZ(i,n.x,n.y,n.z);
  }
  return g;
}
