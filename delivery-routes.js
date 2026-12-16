const deliveryRoutes=(()=>{
 // Coordinates are percentages traced over the centre of each painted road.
 const maps=[
  ['Stationswijk',[
   [[8,25],[8,52],[6,56.8],[8,61],[8,80],[9.5,82.5],[13,83.5],[32,83.5],[66.3,83.5],[87,83.5],[90,81.5],[90,57],[90,25],[89,22],[86,21.3],[66.3,21.3],[32,21.3],[12,21.3],[9,22.5],[8,25]],
   [[6,56.8],[32,56.8],[66.3,56.8],[90,57]],
   [[32,21.3],[32,56.8],[32,83.5]],[[66.3,21.3],[66.3,56.8],[66.3,83.5]]
  ],[[[19,21.3],[32,40],[52,56.8],[66.3,72],[80,83.5],[90,40]],[[8,46],[18,56.8],[42,83.5],[66.3,36],[79,21.3],[90,70]]]],
  ['Parkwijk',[
   [[30.5,22],[30.5,42.8],[30.5,79],[32,81],[35,81.5],[62,81.5],[64.5,80],[64.8,77],[64.8,57],[64.8,23],[63.2,21],[59.8,20.5],[35,20.5],[32,21],[30.5,22]],
   [[30.5,42.8],[24.4,42.8]],[[24.4,42.8],[24.4,28],[23,25],[20,24],[9,24],[6.4,25.5],[5,29],[5,44],[6,47],[9,48],[20,48],[23.5,46],[24.4,42.8]],
   [[64.8,57],[72.3,57]],[[72.3,57],[72.3,52],[74,50],[77,49],[89,49],[92,51],[92.5,55],[92.5,73],[91,76],[88,77],[77,77],[74,75],[72.3,72],[72.3,57]]
  ],[[[15,24],[30.5,34],[49,20.5],[64.8,69],[82,77],[92.5,60]],[[5,35],[14,48],[30.5,63],[49,81.5],[64.8,35],[84,49]]]],
  ['Grachtenwijk',[
   [[26,15.3],[73,15.3],[81,15.3],[85,16],[88,19],[89,23],[89,34],[87,37],[83,38.7],[73,38.7],[26,38.7],[15,38.7],[10,37],[8,34],[8,23],[10,19],[13,16.3],[17,15.3],[26,15.3]],
   [[26,15.3],[26,38.7],[26,61.7]],[[73,15.3],[73,38.7],[73,61.7]],
   [[26,61.7],[73,61.7],[81,61.7],[85,63],[88,66],[89,71],[89,78],[87,83],[83,86.5],[78,87],[17,87],[13,86],[9,83],[7.7,79],[7.7,71],[9,67],[13,64],[18,61.7],[26,61.7]]
  ],[[[17,15.3],[26,29],[54,38.7],[73,53],[88.8,74],[51,87]],[[8,28],[46,15.3],[89,29],[26,51],[15,62.9],[29,87]]]],
  ['Marktwijk',[
   [[48,49],[49.2,44],[50,41],[50,26],[51,19],[53,15.5],[58,15.5],[92,15.5]],
   [[48,49],[47,55],[47,68],[47,75],[47,87],[46,93],[44,96]],
   [[48,49],[56,50],[67,51.5],[75,55.8],[81,56.4],[93,56.4]],
   [[48,49],[38,49],[21.5,49],[13,49],[8.5,46.2],[7,42],[7,26],[9,21],[14,17],[24,16],[34,16],[39,19],[40,24],[40,39],[41,42],[45,44],[49.2,44]],
   [[21.5,49],[21.5,59.5]],
   [[21.5,59.5],[14,60],[9,63.5],[6,68],[6,78],[8,83],[13,84.5],[25,84.5],[29,83],[32,79],[33,75],[32,68],[30,64],[26,61],[21.5,59.5]],
   [[33,75],[39,75],[47,75],[70,74],[75,74],[77,72],[81,71],[86,72],[88,75],[88,79],[85,82],[81,83],[78,82],[76,80]]
  ],[[[14,17],[7,35],[21.5,55],[28,83.3],[66,74.2],[89,56.4]],[[50,27],[80,15.5],[65,51],[47,63],[87,79],[12,61.4]]]],
  ['Tuinenwijk',[
   [[11.3,12],[11.3,32],[11.3,57],[12.5,61],[17,63.4],[32.5,63.4],[65.4,63.4],[88,63.4],[92.5,65],[95,69],[95,84],[93,88],[89,91.4],[85,91.7],[42,91.7],[37,90],[34,87],[32.5,82],[32.5,63.4]],
   [[11.3,32],[23,32],[27,32]],[[65.4,63.4],[65.4,49]],
   [[65.4,49],[48,49],[45,48],[43.5,45],[43.5,20],[45,16],[48,15.6],[84,15.6],[87,17],[88.5,20],[88.5,44],[87,48],[83,49],[65.4,49]]
  ],[[[11.3,22],[24,32],[30,63.4],[32.5,77],[71,91.7],[88.5,29]],[[11.3,49],[49,63.4],[95,76],[52,91.7],[43.5,35],[72,15.6]]]]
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
 function route(variant,stage,difficulty){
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
  const targets=stops.slice(0,4);
  return {name,map,routeIndex,stops,targets,pos:start,heading:routeIndex?180:90,done:new Set(),budget:shortest(start,targets)+[7,5,3][difficulty]};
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
