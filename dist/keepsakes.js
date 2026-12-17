import * as T from './vendor/three.module.min.js';
import {fittingBlock} from './joinery.js';
import {instrument,print} from './inlay.js';

const tau=2*Math.PI;
// Build in the plane of the object. Its local +Z points out of the felt.
export function setKeepsake(seat,kind,portrait,papers,door){
  const old=new Set();
  seat.traverse(o=>{
    if(o.isMesh){
      old.add(o.geometry);
      old.add(o.material);
      if(o.material.map)old.add(o.material.map);
    }
  });
  seat.clear();
  old.forEach(resource=>resource.dispose());
  const plane=new T.Group();
  plane.rotation.set(-Math.PI/2,0,.108);
  seat.add(plane);
  const surface=(color,metalness=.1,roughness=.45,map=null)=>
    new T.MeshStandardMaterial({color,metalness,roughness,map});
  const gold=surface(0xf1ba6b,.62,.31),rim=surface(0xc1894b,.68,.39);
  const ink=surface(0x191925),ivory=surface(0xb79c75,0,.88);
  function add(geometry,material,x,y,z,parent=plane){
    const m=new T.Mesh(geometry,material);
    m.userData.hit={type:'artifact'};
    m.position.set(x,y,z);
    m.castShadow=m.receiveShadow=true;
    parent.add(m);return m;
  }
  function disk(r,h,z,mat,x=0,y=0){
    const m=add(new T.CylinderGeometry(r,r,h,72),mat,x,y,z);
    m.rotation.x=Math.PI/2;return m;
  }
  const ring=(r,t,z,mat,x=0,y=0)=>add(new T.TorusGeometry(r,t,12,80),mat,x,y,z);
  function sheet(type,width,height,z,x=0,y=0,angle=0,stamp=false){
    const page=new T.Group();
    plane.add(page);page.position.set(x,y,z);page.rotation.z=angle;
    const texture=print(1080,720,(c,w,h)=>{
      c.fillStyle='#efe0c4';c.fillRect(0,0,w,h);
      if(type==='door'&&door){
        c.drawImage(door,30,30,w-60,h-76);
      }else if(type==='photo'&&portrait){
        c.drawImage(portrait,32,28,w-64,h-78);
        c.strokeStyle='#866d49';c.lineWidth=3;c.strokeRect(24,20,w-48,h-62);
      }else if(type==='address'){
        c.font='italic 73px cursive';c.fillStyle='#3d3c4d';c.fillText('Harbour Lane',95,138);
      }else if(papers){
        const index=['receipt','letter','ticket','postcard'].indexOf(type);
        const a=papers.width/2,b=papers.height/2;
        c.drawImage(papers,(index%2)*a+5,Math.floor(index/2)*b+5,a-10,b-10,0,0,w,h);
      }
      if(stamp){
        c.translate(826,370);c.rotate(-.27);
        c.strokeStyle=c.fillStyle='#852b23c9';c.lineWidth=12;
        for(const r of [144,124]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
        c.font='bold 59px Georgia';c.textAlign='center';c.fillText('PIER',0,17);
      }
    });
    add(new T.BoxGeometry(width,height,.015),ivory,0,0,.008,page);
    const top=add(new T.PlaneGeometry(width,height),surface(0xffffff,0,.84,texture),0,0,.0165,page);
    top.castShadow=false;
  }
  switch(kind){
    case 'stone':{
      const jade=print(512,256,(c,w,h)=>{
        c.fillStyle='#267656';c.fillRect(0,0,w,h);
        for(let i=0;i<245;i++){
          const y=i*1.5-46;
          c.strokeStyle=i%13?'#032f2470':'#bde1988c';
          c.lineWidth=.6+1.6*Math.cos(i*.13)**2;
          c.beginPath();c.moveTo(0,y);
          c.bezierCurveTo(110,y+66*Math.cos(i*.07),370,y-44*Math.sin(i*.15),w,y);
          c.stroke();
        }
      });
      const mineral=surface(0xffffff,.07,.17,jade);
      const stone=add(new T.SphereGeometry(.39,64,40),mineral,0,0,.215);
      stone.scale.set(1.05,.81,.56);
      ring(.396,.022,.097,gold).scale.y=.78;
      disk(.42,.055,.012,rim).scale.z=.8;
      break;
    }
    case 'mirror':{
      const silver=surface(0xc9d2d3,.68,.31);
      const glass=print(512,512,c=>{
        const g=c.createLinearGradient(46,45,380,492);
        ['#444940','#b5c5ce','#fffbec','#adb8bb','#72756e','#333630'].forEach((v,i)=>g.addColorStop(i/5,v));
        c.fillStyle=g;c.fillRect(0,0,512,512);
        for(let i=0;i<1300;i++){
          const a=i*2.4,r=255-46*Math.pow((i*71%347)/347,3);
          c.fillStyle=i%2?'#55341f66':'#e4d8ac99';
          c.fillRect(256+Math.cos(a)*r,256+Math.sin(a)*r,2+i%4,2);
        }
      });
      disk(.53,.065,.037,silver);
      disk(.456,.015,.075,surface(0xffffff,.18,.18,glass));
      ring(.465,.023,.081,gold);ring(.52,.018,.069,silver);
      for(let i=0;i<48;i++){
        const a=i*tau/48;
        add(new T.SphereGeometry(.021,8,6),gold,.493*Math.cos(a),.493*Math.sin(a),.079);
      }
      add(new T.CylinderGeometry(.065,.093,.65,24),rim,0,-.8,.072);
      for(const y of [-.54,-.605,-1.07])disk(.099,.083,.073,gold,0,y);
      ring(.106,.021,.073,gold,0,-1.21);
      plane.rotation.z=1.17;plane.position.x=-.36;
      break;
    }
    case 'gear':{
      ring(.532,.053,.056,rim);ring(.497,.013,.095,gold);
      ring(.135,.047,.054,gold);
      ring(.441,.014,.073,rim);
      ring(.203,.018,.079,rim);
      disk(.097,.107,.068,rim);disk(.046,.025,.134,ink);
      for(let i=0;i<6;i++){
        const a=i*tau/6;
        add(fittingBlock(.061,.34,.059),gold,-Math.sin(a)*.326,Math.cos(a)*.326,.054).rotation.z=a;
      }
      for(let i=1;i<30;i++){
        const a=i*tau/30;
        add(fittingBlock(.067,.098,.075),gold,-Math.sin(a)*.608,Math.cos(a)*.608,.055).rotation.z=a;
      }
      add(new T.BoxGeometry(.059,.026,.067),rim,0,.585,.055).rotation.z=.21;
      break;
    }
    case 'watch':{
      sheet('address',1.43,1.08,.002,-.29,.21,-.19);
      disk(.523,.106,.08,rim);
      ring(.49,.035,.15,gold);
      ring(.512,.014,.123,gold);
      ring(.442,.009,.156,rim);
      for(let j=0;j<9;j++)add(new T.CylinderGeometry(.08,.08,.008,24),rim,0,.504+j*.013,.092);
      disk(.459,.01,.14,surface(0xffffff,.04,.48,instrument('clock')));
      for(const [angle,length,width,h] of [[6+1/3,.225,.036,.16],[4,.365,.019,.181]]){
        const a=angle*tau/12;
        add(new T.BoxGeometry(width,length,.016),ink,Math.sin(a)*length/2,Math.cos(a)*length/2,h).rotation.z=-a;
      }
      disk(.033,.035,.198,gold);
      ring(.121,.024,.092,rim,0,.642);
      add(new T.CylinderGeometry(.073,.073,.131,24),gold,0,.552,.092);
      break;
    }
    case 'whistle':{
      const tube=(r,length,x,mat)=>{add(new T.CylinderGeometry(r,r,length,48),mat,x,0,.166).rotation.z=Math.PI/2};
      tube(.153,1.08,0,rim);
      for(const x of [-.517,-.29,-.252,.438,.478])tube(.166,.024,x,gold);
      tube(.115,.16,-.618,gold);tube(.083,.012,-.705,ink);
      add(fittingBlock(.198,.128,.027),ink,-.113,0,.312);
      add(fittingBlock(.037,.135,.023),gold,-.019,0,.326).rotation.y=.34;
      for(let j=0;j<4;j++)tube(.158,.008,.247+j*.023,gold);
      ring(.124,.024,.165,gold,.63,0);
      break;
    }
    case 'photo':sheet(kind,2.16,1.44,.002);break;
    case 'ticket':
      sheet(kind,1.26,.75,.002,-.33,0,.095);
      sheet(kind,1.26,.75,.025,.32,-.06,-.22,true);break;
    case 'letter':sheet(kind,1.98,1.23,.002);break;
    case 'receipt':sheet(kind,1.63,1.06,.002);break;
    case 'postcard':
      if(door)sheet('door',1.72,1.14,.002,-.57,.14,.13);
      sheet(kind,1.9,1.23,.024,.48,-.10,-.21);break;
  }
}
