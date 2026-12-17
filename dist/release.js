import * as T from './vendor/three.module.min.js';
import {fittingBlock} from './joinery.js';

// All distances are in the plane of the lock. Only the working part travels.
export function makeRelease(tray,kind,x,materials){
  const {brass,edge,steel,dark,wood,jewel}=materials;
  const seat=new T.Group();
  seat.rotation.set(-Math.PI/2,0,Math.PI);
  seat.position.set(x,.11,.44);
  tray.add(seat);
  const lever=new T.Group();
  lever.position.z=.072;
  seat.add(lever);
  function piece(parent,g,m,x,y,z){
    const part=new T.Mesh(g,m);
    part.position.set(x,y,z);
    part.castShadow=part.receiveShadow=true;
    part.userData.hit={type:'catch',index:undefined};
    parent.add(part);
    return part;
  }
  const bar=(p,m,x,y,z,w,h,d)=>piece(p,fittingBlock(w,h,d),m,x,y,z);
  function disc(p,m,r,z,h,x=0,y=0,sides=48){
    const cap=piece(p,new T.CylinderGeometry(r*.96,r,h,sides),m,x,y,z);
    cap.rotation.x=Math.PI/2;
    return cap;
  }
  const bead=(p,m,r,z,t=.009,x=0,y=0)=>piece(p,new T.TorusGeometry(r,t,10,48),m,x,y,z);
  function cabochon(p,m,x,y,z,r){
    const stone=piece(p,new T.SphereGeometry(r,32,16),m,x,y,z);
    stone.scale.z=.53;
    bead(p,edge,r,z,.009,x,y);
  }
  function screw(p,x,y,z){
    disc(p,steel,.025,z,.013,x,y,20);
    bar(p,dark,x,y,z+.008,.036,.006,.005).rotation.z=8*y+5*x;
  }
  function spindle(p,m,y,z,w,r){
    const roller=piece(p,new T.CylinderGeometry(r,r,w,36),m,0,y,z);
    roller.rotation.z=Math.PI/2;
    return roller;
  }
  const round=['mirror','cipher','clock','tokens'].includes(kind);
  if(round){
    disc(seat,brass,.222,.021,.048);
    disc(seat,dark,.195,.047,.015);
    bead(seat,edge,.205,.048);
    bead(seat,brass,.164,.063);
    for(const sign of [-1,1])screw(seat,0,sign*.18,.06);
  }else{
    bar(seat,brass,0,.03,.017,.353,.552,.043);
    bar(seat,dark,0,.03,.043,.309,.512,.018);
    for(const sign of [-1,1]){
      bar(seat,edge,sign*.158,.03,.054,.009,.455,.01);
      for(const row of [-1,1])screw(seat,sign*.113,.03+row*.207,.063);
    }
  }
  switch(kind){
    case 'route': { // sprung drop ring on a traveller's chest
      disc(lever,brass,.10,.032,.075,0,.127);
      spindle(lever,edge,.128,.088,.234,.036);
      bead(lever,edge,.139,.109,.024,0,-.013).scale.y=1.08;
      cabochon(lever,wood,0,.127,.121,.043);
      break;
    }
    case 'mirror':
      disc(lever,steel,.138,.038,.105,0,0,8);
      bead(lever,edge,.115,.09);
      cabochon(lever,jewel,0,0,.094,.093);
      break;
    case 'crank':
      disc(lever,brass,.117,.034,.075,0,-.058,6);
      bar(lever,steel,0,.04,.092,.057,.27,.046);
      spindle(lever,wood,.164,.113,.243,.059);
      for(const sign of [-1,1])spindle(lever,edge,.164,.113,.024,.064).position.x=sign*.115;
      screw(lever,0,-.058,.12);
      break;
    case 'whistle':
      bar(lever,brass,0,.024,.044,.229,.36,.078);
      for(let j=-2;j<=2;j++)spindle(lever,edge,.024+j*.058,.083,.194,.016);
      spindle(lever,steel,-.156,.027,.265,.032);
      break;
    case 'cipher':
      disc(lever,brass,.145,.041,.092,0,0,12);
      bead(lever,edge,.126,.092);
      bar(lever,edge,0,0,.128,.058,.222,.089).rotation.z=-.61;
      for(const sign of [-1,1])disc(lever,steel,.023,.096, .022,.082*sign,0);
      break;
    case 'pins':
      disc(lever,brass,.127,.04,.079,0,.018);
      bead(lever,edge,.134,.078,.016,0,.018);
      cabochon(lever,jewel,0,.018,.081,.109);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        disc(lever,edge,.012,.135,.009,.061*Math.sin(a),.018+.061*Math.cos(a));
      }
      break;
    case 'ticket':
      bar(lever,steel,0,.02,.025,.225,.331,.056);
      bar(lever,brass,0,.076,.087,.078,.21,.084);
      spindle(lever,wood,.156,.148,.277,.051);
      for(let i=-2;i<=2;i++)spindle(lever,edge,.156,.148,.012,.054).position.x=i*.054;
      spindle(lever,edge,-.097,.065,.253,.039);
      break;
    case 'clock':
      disc(lever,brass,.084,.047,.104);
      bead(lever,edge,.112,.129,.025);
      for(const sign of [-1,1])bar(lever,edge,sign*.055,0,.102,.107,.041,.039);
      screw(lever,0,0,.129);
      break;
    case 'tokens':
      disc(lever,brass,.14,.037,.091);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        const petal=piece(lever,new T.SphereGeometry(.032,16,10),edge,.091*Math.sin(a),.091*Math.cos(a),.094);
        petal.scale.y=1.61;petal.rotation.z=-a;
      }
      cabochon(lever,jewel,0,0,.122,.057);
      break;
  }
  return {seat,move(amount){
    if(kind==='cipher'||kind==='clock')lever.rotation.z=amount*1.1;
    else if(kind==='crank'||kind==='ticket'||kind==='whistle')lever.rotation.x=-amount*.39;
    else if(kind==='route')lever.rotation.x=-amount*.56;
    else lever.position.z=.072-amount*.044;
  }};
}
