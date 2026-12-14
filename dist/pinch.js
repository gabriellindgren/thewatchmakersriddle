export function createPinchTracker(zoom){
  const contacts=new Map();
  let spread=0;
  let pinching=false;

  function distance(){
    if(contacts.size<2)return 0;
    const [a,b]=contacts.values();
    return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  }

  return {
    add(event){
      contacts.set(event.pointerId,event);
      if(contacts.size>=2){
        pinching=true;
        spread=distance();
      }
      return pinching;
    },
    move(event){
      if(!contacts.has(event.pointerId))return false;
      contacts.set(event.pointerId,event);
      if(pinching){
        const measured=distance();
        if(measured>=8&&spread>=8)zoom(measured/spread);
        spread=measured;
      }
      return pinching;
    },
    remove(pointerId){
      if(!contacts.delete(pointerId))return false;
      const consumed=pinching;
      spread=distance();
      if(!contacts.size)pinching=false;
      return consumed;
    }
  };
}
