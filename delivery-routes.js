const deliveryRoutes=(()=>{
 // Coordinates are percentages traced over the centre of each painted road.
 const maps=[
  ["Stationswijk", [
   [[10.0, 10.71], [36.07, 10.71]], [[10.0, 10.71], [10.0, 35.71]], [[36.07, 10.71], [62.86, 10.71]], [[10.0, 35.71], [10.0, 62.5]],
   [[62.86, 10.71], [89.64, 10.71]], [[10.0, 62.5], [10.0, 87.86]], [[10.0, 35.71], [36.07, 35.71]], [[36.07, 10.71], [36.07, 35.71]],
   [[36.07, 35.71], [62.86, 35.71]], [[36.07, 35.71], [36.07, 62.5]], [[62.86, 35.71], [89.64, 35.71]], [[36.07, 62.5], [36.07, 87.86]],
   [[10.0, 62.5], [36.07, 62.5]], [[62.86, 10.71], [62.86, 35.71]], [[36.07, 62.5], [62.86, 62.5]], [[62.86, 35.71], [62.86, 62.5]],
   [[62.86, 62.5], [89.64, 62.5]], [[62.86, 62.5], [62.86, 87.86]], [[10.0, 87.86], [36.07, 87.86]], [[89.64, 10.71], [89.64, 35.71]],
   [[36.07, 87.86], [62.86, 87.86]], [[89.64, 35.71], [89.64, 62.5]], [[62.86, 87.86], [89.64, 87.86]], [[89.64, 62.5], [89.64, 87.86]]
  ], [[[10.0, 23.21], [23.04, 10.71], [89.64, 23.21], [62.86, 75.18], [23.04, 87.86], [10.0, 49.11]], [[76.25, 10.71], [10.0, 23.21], [49.46, 87.86], [36.07, 49.11], [89.64, 75.18], [49.46, 35.71]]]],
  ["Parkwijk", [
   [[10.0, 10.71], [36.07, 10.71]], [[10.0, 10.71], [10.0, 35.71]], [[36.07, 10.71], [62.86, 10.71]], [[10.0, 35.71], [10.0, 61.07]],
   [[62.86, 10.71], [89.64, 10.71]], [[10.0, 61.07], [10.0, 86.07]], [[10.0, 35.71], [36.07, 35.71]], [[36.07, 10.71], [36.07, 35.71]],
   [[36.07, 35.71], [36.07, 61.07]], [[62.86, 35.71], [89.64, 35.71]], [[36.07, 61.07], [36.07, 86.07]], [[10.0, 61.07], [36.07, 61.07]],
   [[62.86, 10.71], [62.86, 35.71]], [[62.86, 35.71], [62.86, 61.07]], [[62.86, 61.07], [89.64, 61.07]], [[62.86, 61.07], [62.86, 86.07]],
   [[10.0, 86.07], [36.07, 86.07]], [[89.64, 10.71], [89.64, 35.71]], [[36.07, 86.07], [62.86, 86.07]], [[89.64, 35.71], [89.64, 61.07]],
   [[62.86, 86.07], [89.64, 86.07]], [[89.64, 61.07], [89.64, 86.07]]
  ], [[[10.0, 23.21], [23.04, 10.71], [89.64, 23.21], [62.86, 73.57], [23.04, 86.07], [10.0, 48.39]], [[76.25, 10.71], [10.0, 23.21], [49.46, 86.07], [36.07, 48.39], [89.64, 73.57], [49.46, 35.71]]]],
  ["Grachtenwijk", [
   [[9.64, 10.36], [35.71, 10.36]], [[9.64, 10.36], [9.64, 35.71]], [[35.71, 10.36], [62.14, 10.36]], [[9.64, 35.71], [9.64, 61.07]],
   [[62.14, 10.36], [90.36, 10.36]], [[9.64, 61.07], [9.64, 87.5]], [[9.64, 35.71], [35.71, 35.71]], [[35.71, 10.36], [35.71, 35.71]],
   [[35.71, 35.71], [62.14, 35.71]], [[35.71, 35.71], [35.71, 61.07]], [[62.14, 35.71], [90.36, 35.71]], [[35.71, 61.07], [35.71, 87.5]],
   [[9.64, 61.07], [35.71, 61.07]], [[62.14, 10.36], [62.14, 35.71]], [[35.71, 61.07], [62.14, 61.07]], [[62.14, 35.71], [62.14, 61.07]],
   [[62.14, 61.07], [90.36, 61.07]], [[9.64, 87.5], [35.71, 87.5]], [[90.36, 10.36], [90.36, 35.71]], [[35.71, 87.5], [62.14, 87.5]],
   [[90.36, 35.71], [90.36, 61.07]], [[62.14, 87.5], [90.36, 87.5]], [[90.36, 61.07], [90.36, 87.5]]
  ], [[[9.64, 23.04], [22.68, 10.36], [90.36, 23.04], [62.14, 74.29], [22.68, 87.5], [9.64, 48.39]], [[76.25, 10.36], [9.64, 23.04], [48.93, 87.5], [35.71, 48.39], [90.36, 74.29], [48.93, 35.71]]]],
  ["Marktwijk", [
   [[10.36, 10.36], [35.71, 10.36]], [[10.36, 10.36], [10.36, 33.93]], [[35.71, 10.36], [61.79, 10.36]], [[10.36, 33.93], [10.36, 59.29]],
   [[61.79, 10.36], [89.29, 10.36]], [[10.36, 59.29], [10.36, 86.07]], [[10.36, 33.93], [35.71, 33.93]], [[35.71, 33.93], [61.79, 33.93]],
   [[35.71, 33.93], [35.71, 59.29]], [[61.79, 33.93], [89.29, 33.93]], [[35.71, 59.29], [35.71, 86.07]], [[61.79, 10.36], [61.79, 33.93]],
   [[35.71, 59.29], [61.79, 59.29]], [[61.79, 59.29], [89.29, 59.29]], [[61.79, 59.29], [61.79, 86.07]], [[10.36, 86.07], [35.71, 86.07]],
   [[89.29, 10.36], [89.29, 33.93]], [[35.71, 86.07], [61.79, 86.07]], [[89.29, 33.93], [89.29, 59.29]], [[61.79, 86.07], [89.29, 86.07]],
   [[89.29, 59.29], [89.29, 86.07]]
  ], [[[10.36, 22.14], [23.04, 10.36], [89.29, 22.14], [61.79, 72.68], [23.04, 86.07], [10.36, 46.61]], [[75.54, 10.36], [10.36, 22.14], [48.75, 86.07], [35.71, 46.61], [89.29, 72.68], [48.75, 33.93]]]],
  ["Tuinenwijk", [
   [[10.36, 10.36], [36.07, 10.36]], [[10.36, 10.36], [10.36, 32.86]], [[36.07, 10.36], [62.14, 10.36]], [[10.36, 32.86], [10.36, 62.14]],
   [[62.14, 10.36], [89.29, 10.36]], [[10.36, 62.14], [10.36, 86.07]], [[10.36, 32.86], [36.07, 32.86]], [[36.07, 10.36], [36.07, 32.86]],
   [[36.07, 32.86], [62.14, 32.86]], [[36.07, 32.86], [36.07, 62.14]], [[62.14, 32.86], [89.29, 32.86]], [[36.07, 62.14], [36.07, 86.07]],
   [[10.36, 62.14], [36.07, 62.14]], [[36.07, 62.14], [62.14, 62.14]], [[62.14, 32.86], [62.14, 62.14]], [[62.14, 62.14], [89.29, 62.14]],
   [[62.14, 62.14], [62.14, 86.07]], [[10.36, 86.07], [36.07, 86.07]], [[89.29, 10.36], [89.29, 32.86]], [[36.07, 86.07], [62.14, 86.07]],
   [[89.29, 32.86], [89.29, 62.14]], [[62.14, 86.07], [89.29, 86.07]], [[89.29, 62.14], [89.29, 86.07]]
  ], [[[10.36, 21.61], [23.21, 10.36], [89.29, 21.61], [62.14, 74.11], [23.21, 86.07], [10.36, 47.5]], [[75.71, 10.36], [10.36, 21.61], [49.11, 86.07], [36.07, 47.5], [89.29, 74.11], [49.11, 32.86]]]]
 ];
 const key=(x,y)=>x.toFixed(2)+':'+y.toFixed(2);
 const image=map=>'./delivery-neighborhood-'+(map+1)+'.webp';
 const stepDirection=(a,b)=>{
  const x=b.x-a.x,y=b.y-a.y;
  return Math.abs(x)>=Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');
 };
 const heading={up:0,right:90,down:180,left:270};
 function graph(lines,stops){
  const nodes=new Map();
  const point=([x,y])=>{
   const id=key(x,y);
   if(!nodes.has(id))nodes.set(id,{x,y,id,edges:{}});
   return nodes.get(id);
  };
  function link(a,b){
   if(a===b)return;
   for(const [from,to] of [[a,b],[b,a]]){
    const direction=stepDirection(from,to);
    if(from.edges[direction]&&from.edges[direction]!==to)throw Error('Ambiguous direction at '+from.id);
    from.edges[direction]=to;
   }
  }
  for(const line of lines)for(let i=1;i<line.length;i++){
   const [x,y]=line[i-1],[u,v]=line[i];
   const vx=u-x,vy=v-y,d=vx*vx+vy*vy;
   const cuts=[0,1];
   for(const [sx,sy] of stops){
    const t=((sx-x)*vx+(sy-y)*vy)/d;
    if(t>0.015&&t<.985&&Math.hypot(sx-x-t*vx,sy-y-t*vy)<1.5)cuts.push(t);
   }
   cuts.sort((a,b)=>a-b);
   let from=point([x,y]);
   for(let j=1;j<cuts.length;j++){
    const parts=Math.max(1,Math.ceil(Math.sqrt(d)*(cuts[j]-cuts[j-1])/12));
    for(let n=1;n<=parts;n++){
     const t=n===parts?cuts[j]:cuts[j-1]+(cuts[j]-cuts[j-1])*n/parts;
     const to=point([x+t*vx,y+t*vy]);link(from,to);from=to;
    }
   }
  }
  return [...nodes.values()];
 }
 // Merge straight road points where the player has no turn or delivery choice.
 function consolidate(nodes,keep){
  for(const node of nodes){
   if(keep.has(node))continue;
   const ends=Object.values(node.edges);
   if(ends.length!==2)continue;
   const [a,b]=ends;
   const dx=b.x-a.x,dy=b.y-a.y,distance=Math.hypot(dx,dy);
   if(distance===0||distance>16)continue;
   const deviation=Math.abs(dx*(node.y-a.y)-dy*(node.x-a.x))/distance;
   if(deviation>.22)continue;
   const forward=stepDirection(a,b),back=stepDirection(b,a);
   if(a.edges[forward]!==node||b.edges[back]!==node)continue;
   a.edges[forward]=b;
   b.edges[back]=a;
  }
 }
 function shortest(start,stops){
  let queue=[[start,0,0]],seen=new Set();
  const all=(1<<stops.length)-1;
  for(let i=0;i<queue.length;i++){
   const [node,mask,steps]=queue[i],state=node.id+':'+mask;
   if(seen.has(state))continue;
   seen.add(state);
   if(mask===all)return steps;
   for(const next of Object.values(node.edges)){
    const bit=stops.findIndex(stop=>stop.node===next);
    queue.push([next,bit<0?mask:mask|(1<<bit),steps+1]);
   }
  }
  throw Error('Unreachable delivery addresses');
 }
 function route(variant,stage,difficulty,decoy=4){
  const map=Math.floor(variant/2),routeIndex=(variant+stage)%2,[name,lines,layouts]=maps[map];
  const layout=layouts[routeIndex],nodes=graph(lines,layout);
  const nearest=([x,y],excluding=[])=>nodes.filter(n=>!excluding.includes(n)).reduce((best,n)=>
   !best||Math.hypot(n.x-x,n.y-y)<Math.hypot(best.x-x,best.y-y)?n:best,null);
  const stops=layout.slice(1).map((position,i)=>{
   const node=nearest(position);
   const horizontal=Boolean(node.edges.left||node.edges.right);
   const offset=(i%2?1:-1)*3;
   return {code:['R','B','G','Y','P'][i],node,x:node.x+(horizontal?0:offset),y:node.y+(horizontal?offset:0)};
  });
  const start=nearest(layout[0],stops.map(s=>s.node));
  consolidate(nodes,new Set([start,...stops.map(stop=>stop.node)]));
  const targets=stops.filter((_,i)=>i!==decoy);
  return {name,map,routeIndex,stops,targets,pos:start,heading:heading[(routeIndex?['down','up','right','left']:['right','left','down','up']).find(direction=>start.edges[direction])],done:new Set(),budget:shortest(start,targets)+[7,5,3][difficulty]};
 }
 function move(run,direction){
  const next=run.pos.edges[direction];
  if(!next)return null;
  run.previous=run.pos;
  run.pos=next;
  run.previousHeading=run.heading;
  run.heading=heading[direction];
  const delta=(run.heading-run.previousHeading+540)%360-180;
  run.previousHeading=run.heading-delta;
  run.budget--;
  const stop=run.targets.find(s=>s.node===next&&!run.done.has(s.code));
  if(stop)run.done.add(stop.code);
  return {stop,won:run.done.size===run.targets.length,lost:run.budget===0};
 }
 return {image,route,move};
})();
