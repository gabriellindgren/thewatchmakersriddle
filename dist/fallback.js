import {mountAlternate} from './alternate-box.js';
import {mountWorkshop} from './workshop.js';

const width=480, height=230, depth=295;

export function createFallback(canvas,wood,metal,makeOrnaments,workshopArt){
  const scene=document.createElement('div');
  scene.className='case-scene';
  scene.setAttribute('aria-hidden','true');
  canvas.before(scene);
  canvas.hidden=true;
  const make=(className,parent,hit)=>{
    const el=document.createElement('div');
    el.className=className;
    if(hit)el.dataset.hit=hit;
    parent.append(el);
    return el;
  };
  const mount=make('case-mount',scene);
  const object=make('case-object',mount);
  mountWorkshop(make,object,workshopArt);
  make('case-shadow',object);
  const original=make('case-object original-case',object);
  let alternate=null;
  object.style.setProperty('--grain','url('+wood.image.toDataURL('image/webp',.9)+')');
  object.style.setProperty('--brass','url('+metal.image.toDataURL('image/webp',.88)+')');
  function texture(w,h,side,model={engraving:'E. VALE',stain:'#b08a69'},stamp='✧',plain=false){
    const sheet=document.createElement('canvas');
    sheet.width=w*2;
    sheet.height=h*2;
    const c=sheet.getContext('2d');
    c.scale(2,2);
    c.drawImage(wood.image,0,0,w,h);
    const grad=c.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,'#c5894d29');
    grad.addColorStop(.38,'#4023133d');
    grad.addColorStop(1,'#0b0706a8');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    c.save();c.globalAlpha=.43;c.globalCompositeOperation='color';c.fillStyle=model.stain;c.fillRect(0,0,w,h);c.restore();
    const rect=(x,y,b,d,color)=>{c.fillStyle=color;c.fillRect(x,y,b,d)};
    const stroke=(x,y,b,d,color,th=1)=>{c.strokeStyle=color;c.lineWidth=th;c.strokeRect(x,y,b,d)};
    function brass(x,y,b,d){
      c.save();
      c.beginPath();c.roundRect(x,y,b,d,Math.min(3,d/6));c.clip();
      c.drawImage(metal.image,x,y,b,d);
      const grad=c.createLinearGradient(x,y,x+b,y+d);
      grad.addColorStop(0,'#ffe0a15e');grad.addColorStop(.44,'#8146223f');grad.addColorStop(.8,'#2d16094d');grad.addColorStop(1,'#c38b4c37');
      c.fillStyle=grad;c.fillRect(x,y,b,d);
      c.restore();
      stroke(x+.5,y+.5,b-1,d-1,'#f1bd793f');
      stroke(x,y+1,b,d,'#2e170bc2');
    }
    function rivet(x,y,r=3.1){
      const gr=c.createRadialGradient(x-.7,y-.9,.2,x,y,r);
      gr.addColorStop(0,'#f0c181');gr.addColorStop(.72,'#78502f');gr.addColorStop(1,'#2a170d');
      c.fillStyle=gr;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
      c.beginPath();c.moveTo(x-r*.48,y+r*.37);c.lineTo(x+r*.50,y-r*.41);c.strokeStyle='#352216';c.lineWidth=.85;c.stroke();
    }
    function print(word,x,y,size,color='#e6bb80'){
      c.font=size+'px Georgia'; c.textAlign='center';c.textBaseline='middle';
      c.fillStyle='#241409';c.fillText(word,x,y+1.4);
      c.fillStyle=color;c.fillText(word,x,y);
    }
    if(side==='top'){
      for(const inset of [7,14,24,29])stroke(inset,inset,w-inset*2,h-inset*2,inset===24?'#8f5d2f':'#e5af6a91',inset===7?4:1);
      const decoration=makeOrnaments(960,590);
      c.drawImage(decoration.image,24,24,w-48,h-48);
      const x=w/2,y=h/2;
      for(const r of [118,111,101,93,76,69,55]){
        c.strokeStyle=r%2?'#e1a25dae':'#372013';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();
      }
      for(let i=0;i<60;i++){
        const a=i/60*Math.PI*2,k=i%5?111:105;
        c.strokeStyle='#c48c52';c.beginPath();c.moveTo(x+k*Math.cos(a),y+k*Math.sin(a));c.lineTo(x+118*Math.cos(a),y+118*Math.sin(a));c.stroke();
      }
      for(const [text,px,py] of [['✦',x,y-88],['☉',x+86,y],['✧',x,y+87],['☾',x-86,y]])print(text,px,py,22);
      for(const sx of [37,w-37])for(const sy of [34,h-34])rivet(sx,sy,5);
      if(plain){
        for(let i=0;i<7;i++){
          c.strokeStyle=['#42261530','#5b381d40','#d49b643f'][i%3];c.lineWidth=1+i*.35;
          c.beginPath();c.ellipse(129+i*.65,188-i*.31,36-i*.36,30+i*.23,.09,i*.27,Math.PI*2-i*.23);c.stroke();
        }
      }
      return sheet.toDataURL('image/webp',.92);
    }
    for (const [y,d] of [[4,7],[13,13],[27,6],[193,5],[201,9],[214,12]]){
      if(y===27||y===201)brass(0,y,w,d);
      else{
        const rail=c.createLinearGradient(0,y,0,y+d);
        rail.addColorStop(0,'#dda36d67');rail.addColorStop(.38,'#572e1d62');rail.addColorStop(1,'#170d09df');
        c.fillStyle=rail;c.fillRect(0,y,w,d);
      }
    }
    rect(17,42,w-34,144,'#28130980');
    c.drawImage(wood.image,27,51,w-54,128);
    rect(27,51,w-54,128,'#48221255');
    stroke(23,47,w-46,134,'#bb835a9f',2);
    stroke(31,53,w-62,122,'#d7a36793',1);
    stroke(36,58,w-72,112,'#351c0cf0',2);
    const decoration=makeOrnaments(900,280);
    c.drawImage(decoration.image,27,51,w-54,128);
    for(const x of plain?[]:[6,w-23]){
      brass(x,38,17,93);brass(x,143,17,37);
      for(const y of [45,73,102,124,150,173])rivet(x+8.5,y,3.8);
    }
    if (side==='front'){
      const x=w/2-145;
      rect(x-5,62,300,102,'#21130cae');
      brass(x,61,290,98);
      rect(x+10,69,270,82,'#1f140e');
      c.drawImage(wood.image,x+14,73,262,74);
      rect(x+14,73,262,74,'#17100b92');
      stroke(x+8,68,274,84,'#e1ac68df',2);
      stroke(x+15,74,260,72,'#7f4e289c');
      for(const k of [x+15,x+275])for(const y of [74,146])rivet(k,y,3.6);
      print(model.engraving,w/2,179,11);
      rivet(w/2,44,5.2);
    }else if(side==='right'){
      brass(39,70,w-78,94);rect(46,76,w-92,82,'#462918');stroke(49,79,w-98,76,'#ebb07088');
      brass(63,102,w-126,28);rect(66,109,w-132,13,'#2a190d');
      for(let i=0;i<4;i++){const x=w/2+(i-1.5)*41;print(['I','II','III','IV'][i],x,144,12);rivet(x,93,3.5)}
    }else if(side==='back'){
      const x=w/2-140;
      brass(x,61,280,103);stroke(x+8,70,264,83,'#422a1b',2);
      print(model.engraving,w/2,83,13);
      print(stamp,w/2,115,34);
      print('·     I     ·     II     ·     III     ·',w/2,142,13);
      for(const k of [x+14,x+266])for(const y of [76,149])rivet(k,y);
    }else{
      c.strokeStyle='#bb895aa2';c.beginPath();c.arc(w/2,115,45,0,Math.PI*2);c.stroke();
      print('✧',w/2,115,69);
    }
    return sheet.toDataURL('image/webp',.92);
  }
  const front=make('case-face face-front',original,'front');
  const right=make('case-face face-right',original,'side');
  const back=make('case-face face-back',original,'plaque');
  const left=make('case-face face-left',original);
  const lid=make('case-lid',original);
  const lidSurface=make('case-top',lid);
  const rim=make('case-lid-edge',lid);
  make('case-lid-side case-lid-side-left',lid);
  make('case-lid-side case-lid-side-right',lid);
  make('case-lid-side case-lid-side-back',lid);
  const lock=make('case-lock',lidSurface,'lock');
  make('case-keyhole',lock);
  const inside=make('case-inside',original);
  const relic=make('case-relic',inside,'artifact');
  const drawer=make('case-drawer',original);
  make('case-drawer-edge',drawer);
  const tray=make('case-tray',drawer);
  const key=make('case-found-key',tray,'key');
  make('case-key-bow',key);make('case-key-shaft',key);
  const slider=make('case-slider',right,'slider');
  const latch=make('case-latch',right,'latch');
  const detents=Array.from({length:4},(_,i)=>{
    const pin=make('case-detent',right,'notch:'+i);
    pin.style.left=(depth/2-61.5+i*41)+'px';
    return pin;
  });
  const lidKey=make('case-found-key case-lid-key',lock);
  make('case-key-bow',lidKey);make('case-key-shaft',lidKey);
  const dials=Array.from({length:3},(_,i)=>{
    const dial=make('case-dial',front,'dial:'+i);
    dial.style.left=String(width/2+(i-1)*86)+'px';
    const wheel=make('case-wheel',dial);
    ['☉','☾','✦','◇'].forEach((letter,n)=>{
      const glyph=make('case-glyph',wheel);
      glyph.style.setProperty('--glyph-angle',String(n*90)+'deg');
      glyph.textContent=letter;
    });
    make('case-pointer',dial);
    return wheel;
  });
  let scale=1;
  const resize=()=>{
    const usableHeight=Math.max(140,scene.clientHeight-(innerHeight<560&&innerWidth>770?64:92));
    scale=Math.min(scene.clientWidth*.91,usableHeight*1.04,720)/632;
    mount.style.setProperty('--scale',String(scale));
    scene.style.perspective=1250*scale+'px';
  };
  resize();
  new ResizeObserver(resize).observe(scene);
  function paint(phi,elev,dist){
    object.style.transform='translateZ('+((12.5-dist)*100)+'px) rotateX('+elev+'rad) rotateY('+(-phi)+'rad)';
  }
  function update(state,turns){
    if(alternate){alternate.update(state.mechanism);return}
    dials.forEach((dial,i)=>dial.style.transform='rotate('+(-turns[i]*90)+'deg)');
    lidKey.hidden=!state.inserted;
    lidKey.style.transform='translateZ(5px) rotateZ('+(state.turning||state.open?129:39)+'deg) rotateY(90deg)';
    slideTo(state.slide);
    drawer.classList.toggle('is-open',state.seal>=2);
    right.classList.toggle('has-drawer',state.seal>=2);
    key.classList.toggle('is-taken',state.key);
    lid.classList.toggle('is-open',state.open);
    rim.classList.toggle('is-open',state.open);
    inside.classList.toggle('is-open',state.open);
  }
  function hit(x,y){
    const el=document.elementFromPoint(x,y)?.closest('[data-hit]');
    if(!el||!scene.contains(el))return null;
    const [type,index]=el.dataset.hit.split(':');
    return {type,index:Number(index)};
  }
  function slideTo(index){
    slider.style.left=(depth/2-61.5+index*41)+'px';
  }
  function sliderPositions(){
    return detents.map(pin=>{
      const rect=pin.getBoundingClientRect();
      return {x:rect.left+rect.width/2,y:rect.top+rect.height/2};
    });
  }
  function theme(chapter,kind,model,plain,recipe){
    alternate?.remove();
    alternate=recipe?mountAlternate(make,object,wood,recipe):null;
    original.hidden=Boolean(alternate);
    if(alternate)return;
    const stamp=chapter.stamp.map(n=>['☉','☾','✦','◇'][n]).join('      ');
    for(const [el,side,w,h] of [[front,'front',width,height],[back,'back',width,height],[right,'right',depth,height],[left,'left',depth,height],[lidSurface,'top',width,depth]]){
      el.style.backgroundImage='url('+texture(w,h,side,model,stamp||'✧',plain)+')';
    }
    scene.style.setProperty('--finish',chapter.finish);
    scene.style.setProperty('--stone',chapter.stone);
    relic.dataset.kind=kind;
    latch.hidden=chapter.simple;
  }
  return {scene,paint,update,hit,theme,slideTo,sliderPositions};
}
