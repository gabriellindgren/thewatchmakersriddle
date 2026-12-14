import * as T from './vendor/three.module.min.js';

function luminousTexture(flame){
  const c=document.createElement('canvas');
  c.width=c.height=256;
  const ctx=c.getContext('2d');
  if(flame){
    const layer=(path,colors,blur)=>{
      const g=ctx.createLinearGradient(0,8,0,247);
      colors.forEach(([stop,tint])=>g.addColorStop(stop,tint));
      ctx.fillStyle=g;ctx.filter='blur('+blur+'px)';
      ctx.fill(new Path2D(path));
    };
    const outline='M137 5 C129 81 193 111 169 206 C158 249 98 251 85 208 C63 134 121 106 137 5Z';
    layer(outline,[[0,'#ff760044'],[.47,'#ffa72a'],[1,'#ff4a0011']],13);
    layer(outline,[[0,'#ff910035'],[.24,'#ffb73b'],[.57,'#fff093'],[.83,'#ffda63'],[.96,'#839cffae'],[1,'#4457ed00']],2.4);
    layer('M134 63 C126 124 179 158 145 222 Q130 181 110 221 C83 156 125 136 134 63Z',[[0,'#fff6bb33'],[.4,'#ffffee'],[.83,'#fffbd9'],[1,'#ffd64300']],3);
  }else{
    const g=ctx.createRadialGradient(128,128,0,128,128,127);
    for(const [t,col] of [[0,'#fff4bf'],[.1,'#ffb442b0'],[.34,'#ff852533'],[.65,'#fe6c0010'],[1,'#ff510000']])g.addColorStop(t,col);
    ctx.fillStyle=g;ctx.fillRect(0,0,256,256);
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map;
}

export function makeCandle(scene){
  const base=new T.Group();
  base.position.set(-5.43,0,.95);
  scene.add(base);
  const brass=new T.MeshStandardMaterial({color:0x9b622c,metalness:.82,roughness:.36});
  const gold=new T.MeshStandardMaterial({color:0xd9a85b,metalness:.78,roughness:.29});
  const mesh=(geometry,material)=>{
    const part=new T.Mesh(geometry,material);base.add(part);return part;
  };
  const lathe=profile=>new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),64);
  // One continuous turned profile, from the rolled foot to the drip tray.
  mesh(lathe([[0,0],[.32,0],[.36,.018],[.37,.038],[.365,.053],[.34,.068],[.32,.074],[.30,.094],[.23,.108],[.16,.135],[.13,.164],[.13,.185],[.09,.20],[.085,.235],[.12,.27],[.128,.31],[.118,.34],[.08,.385],[.078,.44],[.12,.465],[.217,.48],[.285,.515],[.307,.541],[.304,.553],[.29,.555],[.254,.532],[.20,.518],[.182,.528],[.182,.61],[.196,.635],[.193,.654],[.15,.654],[.15,.55],[0,.55]]),brass);
  for(const [r,y,t] of [[.348,.062,.007],[.132,.18,.009],[.096,.222,.008],[.088,.405,.009],[.298,.55,.009],[.19,.644,.008]]){
    const ring=mesh(new T.TorusGeometry(r,t,8,64),gold);
    ring.rotation.x=Math.PI/2;ring.position.y=y;
  }
  const loop=mesh(new T.TorusGeometry(.137,.024,12,48),brass);
  loop.position.set(-.244,.265,.045);loop.rotation.y=.18;
  const wax=lathe([[.001,.60],[.149,.60],[.155,.73],[.154,1.15],[.157,1.29],[.154,1.345],[.142,1.365],[.123,1.354],[.107,1.33],[.081,1.312],[0,1.31]]);
  const pos=wax.attributes.position,colors=[];
  const rim=a=>.017*Math.sin(a+.27)+.013*Math.cos(a*3)+.006*Math.sin(a*8)+.003*Math.cos(13*a);
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),a=Math.atan2(x,z),y=pos.getY(i);
    const depth=Math.hypot(x,z);
    pos.setY(i,y+rim(a)*Math.min(1,depth/.134)*T.MathUtils.clamp((y-1.24)*10,0,1));
    const col=new T.Color(0x9d754a).lerp(new T.Color(0xffe6b7),Math.min(1,(y-.60)*1.8));
    col.multiplyScalar(.72+.16*Math.cos(a+.7)+.035*Math.cos(9*a));
    if(y>1.15)col.lerp(new T.Color(0xffbe56),Math.min(1,(y-1.15)*4.7));
    if(depth<.121&&y>1)col.lerp(new T.Color(0xffedb5),.69);
    colors.push(col.r,col.g,col.b);
  }
  wax.setAttribute('color',new T.Float32BufferAttribute(colors,3));wax.computeVertexNormals();
  // Local wax scattering replaces the harsh point-light highlight near the wick.
  const waxMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,emissive:0x371c08});
  mesh(wax,waxMat);
  const dripMat=new T.MeshStandardMaterial({color:0xedd4a7,emissive:0x442109,roughness:.72});
  for(const [a,len,w] of [[.1,.19,.021],[.34,.31,.027],[.63,.085,.017],[1.24,.15,.022],[1.55,.47,.02],[1.88,.18,.017],[2.65,.24,.036],[3.6,.38,.023],[4.25,.126,.024],[5.16,.51,.025],[5.52,.23,.015]]){
    const top=1.338+rim(a);
    const point=(angle,y)=>new T.Vector3(.148*Math.sin(angle),y,.148*Math.cos(angle));
    const end=point(a+.033,top-len);
    const path=new T.CatmullRomCurve3([point(a,top),point(a-.04,top-len*.38),end]);
    const trail=new T.TubeGeometry(path,18,w,10);
    const v=trail.attributes.position;
    for(let i=0;i<v.count;i++){
      const t=Math.floor(i/11)/18,center=path.getPointAt(t);
      const radius=(.81+.53*Math.exp(-t*8)+.27*Math.pow(t,6))*Math.min(1,t*10);
      const point=new T.Vector3().fromBufferAttribute(v,i).sub(center).multiplyScalar(radius).add(center);
      v.setXYZ(i,point.x,point.y,point.z);
    }
    trail.computeVertexNormals();
    mesh(trail,dripMat);
    const bead=mesh(new T.SphereGeometry(w*1.12,12,10),dripMat);bead.position.copy(end);bead.scale.y=1.17;
  }
  const wick=new T.CatmullRomCurve3([new T.Vector3(0,1.30,0),new T.Vector3(.004,1.375,0),new T.Vector3(-.018,1.435,.01)]);
  mesh(new T.TubeGeometry(wick,10,.008,8),new T.MeshBasicMaterial({color:0x24100a}));
  const sprite=(flame,size)=>{
    const s=new T.Sprite(new T.SpriteMaterial({map:luminousTexture(flame),transparent:true,depthWrite:false,toneMapped:false,blending:flame?T.NormalBlending:T.AdditiveBlending}));
    s.position.y=1.53;s.scale.setScalar(size);s.renderOrder=flame?3:2;base.add(s);return s;
  };
  const fire=sprite(true,.35),halo=sprite(false,1.32);
  fire.center.set(.5,.04);fire.position.y=1.357;
  // Limit near-field light on the wax by placing the light above the fire.
  const light=new T.PointLight(0xffab5d,5.3,7,2);light.position.y=2.16;base.add(light);
  return t=>{
    const f=.054*Math.sin(t*.012)+.037*Math.sin(t*.019)+.017*Math.sin(t*.042);
    fire.scale.y=.35*(1+f);
    fire.material.rotation=.06*Math.sin(t*.009)+.045*Math.sin(t*.023);
    halo.material.opacity=.52+f;
    light.intensity=5.3*(1+f);
  };
}
