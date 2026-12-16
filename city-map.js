const cityMap=(()=>{
 const imageRatio=1536/840;
 const waypoints={station:.5,west:.19};
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 let center=.5,resizeObserver;
 function attach(view){
  resizeObserver?.disconnect();
  const world=view.querySelector('.city-world');
  let drag=null,suppress=false;
  function placeLabels(width,height){
   const occupied=[];
   for(const label of world.querySelectorAll('.city-boundary,.city-pin')){
    const x=label.offsetLeft,y=label.offsetTop;
    const w=label.offsetWidth,h=label.offsetHeight;
    if(!w||!h)continue;
    const left=clamp(x-w/2,4,Math.max(4,width-w-4));
    const top=clamp(y-h/2,4,Math.max(4,height-h-4));
    const fits=(a,b)=>occupied.every(r=>a+w+5<=r.x||r.x+r.w+5<=a||b+h+5<=r.y||r.y+r.h+5<=b);
    const candidates=[top];
    for(let delta=h+5;delta<=height+h;delta+=h+5){
     candidates.push(top-delta,top+delta);
    }
    const row=candidates.find(b=>b>=4&&b+h<=height-4&&fits(left,b));
    if(row===undefined)continue;
    occupied.push({x:left,y:row,w,h});
    label.style.setProperty('--shift-x',(left-x+w/2)+'px');
    label.style.setProperty('--shift-y',(row-y+h/2)+'px');
   }
  }

  function draw(){
   const width=Math.max(view.clientWidth,view.clientHeight*imageRatio);
   world.style.width=width+'px';
   world.style.height=width/imageRatio+'px';
   placeLabels(width,view.clientHeight);
   view.scrollLeft=center*width-view.clientWidth/2;
  }
  view.addEventListener('scroll',()=>{
   center=(view.scrollLeft+view.clientWidth/2)/world.offsetWidth;
  },{passive:true});
  view.addEventListener('pointerdown',event=>{
   suppress=false;
   if(event.pointerType==='mouse'&&event.button===0)drag={id:event.pointerId,x:event.clientX,left:view.scrollLeft};
  });
  view.addEventListener('pointermove',event=>{
   if(drag?.id!==event.pointerId)return;
   const movement=event.clientX-drag.x;
   if(!suppress&&Math.abs(movement)<5)return;
   suppress=true;
   if(!view.hasPointerCapture(event.pointerId))view.setPointerCapture(event.pointerId);
   view.scrollLeft=drag.left-movement;
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture','pointerleave']){
   view.addEventListener(name,event=>{if(drag?.id===event.pointerId&&!view.hasPointerCapture(event.pointerId))drag=null;});
  }
  view.addEventListener('click',event=>{
   if(suppress&&event.detail>0){event.preventDefault();event.stopPropagation();}
  },true);
  view.parentElement.querySelector('.city-controls').addEventListener('click',event=>{
   const key=event.target.closest('[data-city-control]')?.dataset.cityControl;
   if(!Object.hasOwn(waypoints,key))return;
   view.scrollTo({left:waypoints[key]*world.offsetWidth-view.clientWidth/2,
    behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  });
  if(typeof ResizeObserver==='function'){
   resizeObserver=new ResizeObserver(()=>{if(view.isConnected)draw();});
   resizeObserver.observe(view);
  }
  draw();
 }
 return {attach};
})();
