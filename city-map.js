const cityMap=(()=>{
 const camera={x:.5,y:.48,zoom:1.16};
 const imageRatio=1536/840;
 const waypoints={station:[.5,.48],west:[.19,.47]};
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const pointers=new Map();
 let suppress=false,resizeObserver;
 function attach(view){
  resizeObserver?.disconnect();
  const world=view.querySelector('.city-world');
  let activeCenter=null,frame=0;
  pointers.clear();suppress=false;
  const geometry=()=>{
   const w=view.clientWidth,h=view.clientHeight;
   const base=Math.max(w,h*imageRatio);
   return {w,h,width:base*camera.zoom,height:base*camera.zoom/imageRatio,min:1};
  };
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
   camera.zoom=Math.max(1,camera.zoom);
   const {w,h,width,height}=geometry();
   camera.x=width>w?clamp(camera.x,w/(2*width),1-w/(2*width)):.5;
   camera.y=height>h?clamp(camera.y,h/(2*height),1-h/(2*height)):.5;
   world.style.width=width+'px';
   world.style.height=height+'px';
   world.style.transform='translate3d('+(w/2-camera.x*width)+'px,'+(h/2-camera.y*height)+'px,0)';
   placeLabels(width,height);
  }
  function zoom(next,x,y){
   const from=geometry();
   const anchorX=camera.x+(x-from.w/2)/from.width;
   const anchorY=camera.y+(y-from.h/2)/from.height;
   camera.zoom=clamp(next,from.min,2.4);
   const to=geometry();
   camera.x=anchorX-(x-to.w/2)/to.width;
   camera.y=anchorY-(y-to.h/2)/to.height;
   draw();
  }
  function cancel(){
   if(frame)cancelAnimationFrame(frame);
   frame=0;activeCenter=null;
  }
  function focus(name){
   cancel();
   const [x,y]=waypoints[name];
   const start={...camera},zoomValue=Math.max(camera.zoom,1.05);
   const started=performance.now();
   const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:380;
   activeCenter=name;
   function step(now){
    if(!view.isConnected||activeCenter!==name)return;
    const t=duration?clamp((now-started)/duration,0,1):1,ease=1-(1-t)**3;
    camera.x=start.x+(x-start.x)*ease;
    camera.y=start.y+(y-start.y)*ease;
    camera.zoom=start.zoom+(zoomValue-start.zoom)*ease;
    draw();
    if(t<1)frame=requestAnimationFrame(step);
    else cancel();
   }
   frame=requestAnimationFrame(step);
  }
  view.addEventListener('pointerdown',event=>{
   if(event.button!==0)return;
   cancel();
   if(!pointers.size)suppress=false;
   pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
   if(pointers.size>1)suppress=true;
  });
  view.addEventListener('pointermove',event=>{
   const previous=pointers.get(event.pointerId);
   if(!previous)return;
   const current={x:event.clientX,y:event.clientY},dx=current.x-previous.x,dy=current.y-previous.y;
   if(pointers.size===1&&!suppress&&Math.hypot(dx,dy)<5)return;
   suppress=true;
   if(!view.hasPointerCapture(event.pointerId))view.setPointerCapture(event.pointerId);
   const g=geometry();
   const other=[...pointers].find(([id])=>id!==event.pointerId)?.[1];
   if(other){
    const from=Math.hypot(previous.x-other.x,previous.y-other.y);
    const to=Math.hypot(current.x-other.x,current.y-other.y);
    const rect=view.getBoundingClientRect();
    if(from>1)zoom(camera.zoom*to/from,(current.x+other.x)/2-rect.left,(current.y+other.y)/2-rect.top);
   }
   camera.x-=dx/g.width/(other?2:1);
   camera.y-=dy/g.height/(other?2:1);
   pointers.set(event.pointerId,current);
   draw();
  });
  const release=event=>pointers.delete(event.pointerId);
  for(const name of ['pointerup','pointercancel'])view.addEventListener(name,release);
  view.addEventListener('lostpointercapture',event=>{if(event.target===view)release(event);});
  view.addEventListener('pointerleave',event=>{if(!view.hasPointerCapture(event.pointerId))release(event);});
  view.addEventListener('click',event=>{
   if(suppress&&event.detail>0){event.preventDefault();event.stopPropagation();}
  },true);
  view.addEventListener('wheel',event=>{
   event.preventDefault();cancel();
   const rect=view.getBoundingClientRect();
   zoom(camera.zoom*Math.exp(-event.deltaY*.002),event.clientX-rect.left,event.clientY-rect.top);
  },{passive:false});
  view.addEventListener('keydown',event=>{
   const move={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[event.key];
   if(!move)return;
   event.preventDefault();cancel();
   camera.x+=move[0];camera.y+=move[1];draw();
  });
  const controls=view.parentElement.querySelector('.city-controls');
  controls.addEventListener('click',event=>{
   const key=event.target.closest('[data-city-control]')?.dataset.cityControl;
   if(key==='west'||key==='station')return focus(key);
   if(!key)return;
   cancel();
   const {w,h}=geometry();
   zoom(camera.zoom*(key==='plus'?1.24:1/1.24),w/2,h/2);
  });
  if(typeof ResizeObserver==='function'){resizeObserver=new ResizeObserver(()=>{if(view.isConnected)draw();});resizeObserver.observe(view);}
  draw();
 }
 return {attach};
})();
