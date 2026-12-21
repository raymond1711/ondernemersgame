/* One floor-cleaning mechanic; business-specific rooms, furniture and debris. */
const cleanVariants=(()=>{
 const businesses=[
  {id:'restaurant',name:'Restaurant',room:'clean-restaurant-room.webp',furniture:'clean-table.webp',obstacle:'Tafel met stoelen',tool:'mop',debris:'Vlek'},
  {id:'salon',name:'Kapsalon',room:'clean-salon-room.webp',furniture:'clean-salon-chair.webp',obstacle:'Kappersstoel',tool:'broom',debris:'Haren'},
  {id:'gym',name:'Sportschool',room:'clean-gym-room.webp',furniture:'clean-gym-treadmill.webp',obstacle:'Fitnessapparaat',tool:'mop',debris:'Vlek'},
  {id:'fastfood',name:'Fastfoodrestaurant',room:'clean-fastfood-room.webp',furniture:'clean-fastfood-booth.webp',obstacle:'Tafel met bank',tool:'mop',debris:'Vlek'}
 ];
 const choices=businesses.map(({id,name})=>({id,name}));
 const get=id=>businesses.find(b=>b.id===id)||businesses[0];
 const pick=()=>choices[Math.floor(Math.random()*choices.length)].id;
 const forAssignment=(business,place)=>choices.some(b=>b.id===business)?business:({4:'restaurant',8:'salon',9:'gym'}[place]||'restaurant');
 const assets=[...new Set(businesses.flatMap(b=>[b.room,b.furniture,...['man','vrouw'].map(p=>b.tool+'-'+p+'.webp'),...(b.tool==='broom'?['clean-hair.webp']:[])]))];
 const preload=(id,player)=>{const b=get(id);return [b.room,b.furniture,b.tool+'-'+player+'.webp',...(b.tool==='broom'?['clean-hair.webp']:[])].map(p=>'./'+p)};
 const count=(id,n)=>n+(get(id).tool==='broom'?(n===1?' plukje haar over':' plukjes haar over'):(n===1?' vlek over':' vlekken over'));
 const free=(blocked)=>Array.from({length:25},(_,i)=>i).filter(i=>!blocked.has(i));
 function reachable(blocked,start){
  const seen=new Set([start]),queue=[start];
  for(let i=0;i<queue.length;i++){
   const p=queue[i];for(const [dy,dx] of [[0,1],[0,-1],[1,0],[-1,0]]){
    const y=Math.floor(p/5)+dy,x=p%5+dx,n=y*5+x;
    if(y>=0&&y<5&&x>=0&&x<5&&!blocked.has(n)&&!seen.has(n)){seen.add(n);queue.push(n)}
   }
  }return seen;
 }
 function prepare(id,variant,stage,levels){
  const b=get(id),base=levels[variant%10],seed=businesses.indexOf(b);
  // Salon chairs border a central aisle, gym equipment is arranged in rows,
  // fastfood booths alternate along the perimeter; the restaurant retains its original layouts.
  const pools={salon:[0,5,10,15,20,4,9,14,19,24],gym:[1,3,6,8,11,13,16,18,21,23],fastfood:[0,2,4,5,9,15,19,20,22,24]};
  let blocked,stains;
  if(b.id==='restaurant'){blocked=new Set(base.tables);stains=base.stains.slice()}
  else{
   const pool=pools[b.id];
   blocked=new Set([0,2,5,7].map(i=>pool[(i+variant)%pool.length]));
   stains=[];
  }
  let start=Array.from({length:25},(_,i)=>(i+12)%25).find(i=>!blocked.has(i));
  if(reachable(blocked,start).size!==25-blocked.size){
   // Deterministic repair for edge layouts which would trap a walkable tile.
   blocked=new Set([6,8,16,18]);start=12;
  }
  const available=free(blocked);
  let state=(variant+1)*131+seed*743+stage*331;
  const shuffled=available.slice();
  for(let i=shuffled.length-1;i>0;i--){state=(Math.imul(state,1664525)+1013904223)>>>0;const j=state%(i+1);[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}
  stains=[...new Set([...stains.filter(i=>!blocked.has(i)),...shuffled])].slice(0,8);
  return {cleanShop:b.id,cleanObstacles:blocked,cleanTile:start,cleanMoving:false,cleanGoal:start,dirt:new Map(stains.map((cell,i)=>[cell,i%(stage?2:3)===0?2:1]))}
 }
 return {choices,get,pick,forAssignment,assets,preload,count,prepare,reachable};
})();
