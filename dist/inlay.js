// Wrap each case in a frieze related to its mechanism.
export function frieze(recipe){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=256;
  const c=canvas.getContext('2d');
  const g=c.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'#1c120f');g.addColorStop(.48,recipe.wood);g.addColorStop(1,'#130f0a');
  c.fillStyle=g;c.fillRect(0,0,1024,256);
  c.fillStyle=c.strokeStyle=recipe.metal;c.lineWidth=5;
  for(const y of [12,26,226,240])c.fillRect(0,y,1024,3);
  const line=(...points)=>{c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.stroke()};
  const disc=(x,y,r,fill=false)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);fill?c.fill():c.stroke()};
  switch(recipe.type){
    case 'route':
      for(let x=0;x<1024;x+=256){
        c.beginPath();c.arc(x+128,192,112,Math.PI,2*Math.PI);c.stroke();
        c.fillRect(x+4,65,21,130);
      }
      c.fillRect(0,62,1024,8);break;
    case 'mirror':
      for(let i=0;i<4;i++)line(...Array.from({length:257},(_,j)=>[j*4,78+i*33+Math.sin(j*.14+i*.6)*22]));
      break;
    case 'crank':
      for(let x=64;x<1024;x+=128){disc(x,128,55);disc(x,128,14,true)}
      break;
    case 'whistle':
      for(let x=32;x<1024;x+=48){
        const h=32+Math.abs(Math.sin(x*.014))*124;
        c.fillRect(x,128-h/2,13,h);
      }break;
    case 'cipher':
      for(let x=0;x<1024;x+=128){line([x,128],[x+64,51],[x+128,128],[x+64,205],[x,128]);disc(x+64,128,15,true)}
      break;
    case 'pins':
      line([0,44],[512,189],[1024,44]);disc(512,166,45,true);
      c.fillStyle='#871f20';disc(512,166,38,true);break;
    case 'ticket':
      for(let x=36;x<1024;x+=68)c.fillRect(x,49,32,28),c.fillRect(x,179,32,28);
      c.font='bold 76px Georgia';c.textAlign='center';c.fillText('COAST   •   TRAM',512,154);break;
    case 'clock':
      for(let x=0;x<=1024;x+=32)c.fillRect(x,48,8,x%128?62:154);
      break;
    case 'tokens':
      for(let x=0;x<1024;x+=128){
        c.fillStyle=['#7bafa0','#d3c897','#b05c40','#60889e'][x/128%4];
        c.beginPath();c.moveTo(x,205);c.lineTo(x+64,49);c.lineTo(x+128,205);c.fill();c.stroke();
      }
  }
  return canvas;
}
