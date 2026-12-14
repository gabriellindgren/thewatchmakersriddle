// The dial is shared by the WebGL room and the CSS room.
export function drawDial(c){
  c.save();
  c.translate(384,384);
  const gold=c.createLinearGradient(-230,-300,265,280);
  ['#53341f','#ffdf96','#9b6b32','#492e17','#dbad59','#795026'].forEach((v,i)=>gold.addColorStop(i/5,v));
  const disk=(r,fill,x=0,y=0)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
  };
  const ivory=c.createRadialGradient(-106,-136,12,0,0,318);
  ivory.addColorStop(0,'#fff6dd');ivory.addColorStop(.85,'#dfcca6');ivory.addColorStop(1,'#928164');
  const ink='#201e1c';
  for(const [r,col] of [[384,'#27140b'],[377,gold],[358,ink],[352,gold],[331,'#362312'],[324,gold],[314,ivory]])disk(r,col);
  for(const r of [298,268,202,198]){
    c.strokeStyle='#57442b';c.lineWidth=2;c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.stroke();
  }
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;
  const numerals=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
  for(let i=0;i<60;i++){
    c.save();c.rotate(i*Math.PI/30);
    c.fillRect(i%5?-1:-3,-298,i%5?2:6,i%5?15:30);
    if(!(i%5)){c.font='bold 54px Georgia';c.fillText(numerals[i/5],0,-232,109)}
    c.restore();
  }
  c.font='24px Georgia';c.fillText('E. VALE',0,-114);
  c.font='14px Georgia';c.fillText('R E G U L A T O R',0,-85);
  for(const x of [-97,97]){disk(16,gold,x,90);disk(11,ink,x,90);disk(5,'#8b6432',x,90)}
  function hand(angle,length,width){
    c.save();c.rotate(angle);
    c.shadowColor='#38221187';c.shadowOffsetY=5;c.shadowBlur=5;
    c.beginPath();c.moveTo(-width,38);c.lineTo(-width*.55,-length*.58);
    c.lineTo(-width*1.6,-length*.72);c.lineTo(0,-length);
    c.lineTo(width*1.6,-length*.72);c.lineTo(width*.55,-length*.58);c.lineTo(width,38);
    c.closePath();c.fillStyle=ink;c.fill();c.restore();
  }
  const now=new Date(),minutes=now.getMinutes();
  hand((now.getHours()+minutes/60)*Math.PI/6,185,13);
  hand(minutes*Math.PI/30,289,8);
  disk(25,ink);disk(17,gold);disk(7,ink);
  c.fillStyle='#fffcde1e';c.beginPath();c.ellipse(-86,-142,205,76,-.44,0,Math.PI*2);c.fill();
  c.restore();
}
