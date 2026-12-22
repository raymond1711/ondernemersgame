/* Final three business-specific game families; each retains the existing controls. */
const finalVariants=(()=>{
 const businesses={
  flowers:[
   {id:'flowerstall',name:'Bloemenkraam',man:'flowers-stall-man.webp',vrouw:'flowers-stall-vrouw.webp',offset:0},
   {id:'florist',name:'Bloemenwinkel',man:'work-flowers-man.webp',vrouw:'work-flowers.webp',offset:2}
  ],
  gifts:[
   {id:'toys',name:'Speelgoedwinkel',man:'gifts-toys-man.webp',vrouw:'gifts-toys-vrouw.webp',items:['Speelgoedauto','Prentenboek','Speelgoedtrein','Knuffelbeer','Kinderboeken','Hobbelpaard'],offset:0},
   {id:'electronics',name:'Elektronicawinkel',man:'gifts-electronics-man.webp',vrouw:'gifts-electronics-vrouw.webp',items:['Draadloze oordopjes','Geheugenkaart','Gamecontroller','Koptelefoon','Bluetoothspeaker','Toetsenbord'],offset:3}
  ],
  reservations:[
   {id:'cafe',name:'Café',room:'cafe-seated.webp',tables:[2,4,6],times:['12:00','12:30','13:00','13:30','14:00','14:30'],end:'15:00',offset:0},
   {id:'restaurant',name:'Restaurant',room:'serve-restaurant-room.webp',tables:[2,4,4,8],times:['17:00','17:30','18:00','18:30','19:00','19:30','20:00','20:30'],end:'21:00',offset:3}
  ]
 };
 const has=id=>Object.hasOwn(businesses,id);
 const choices=id=>businesses[id].map(({id,name})=>({id,name}));
 const get=(id,shop)=>businesses[id].find(b=>b.id===shop)||businesses[id][0];
 const pick=id=>choices(id)[Math.floor(Math.random()*choices(id).length)].id;
 const forAssignment=(id,business,place)=>{
  if(id==='flowers')return business==='flowers'||business==='flowerstall'?'flowerstall':'florist';
  if(id==='reservations')return business==='restaurant'||place===4?'restaurant':'cafe';
  return business==='electronics'?'electronics':'toys';
 };
 const art=(id,shop,player)=>{const b=get(id,shop);return './'+(b.room||b[player==='vrouw'?'vrouw':'man'])};
 const product=i=>'./gifts-electronics-item-'+i+'.webp';
 const preload=(id,shop,player)=>{
  const files=[art(id,shop,player)];
  if(id==='flowers')files.push('./trial-props.webp','./wrapped-bouquets.webp');
  if(id==='gifts'){files.push('./trial-props.webp','./trial-details.webp');if(shop==='electronics')files.push(...Array.from({length:6},(_,i)=>product(i)))}
  if(id==='reservations')files.push('./avatar-'+player+'.webp');
  return files;
 };
 // The original ten tied bouquets match these photographed flower compositions.
 const bouquetRecipes=[[0,2,2,3],[1,3,3,4],[0,2,4,4],[0,0,1,3],[1,1,2,4],[0,2,2,4],[0,1,3,3],[1,2,4,4],[0,0,2,3],[1,1,3,4]];
 function flower(shop,v,stage){
  const b=get('flowers',shop),portrait=(v+b.offset)%10;
  return {shop:b.id,name:b.name,portrait,order:bouquetRecipes[portrait].slice(),picked:[],previewDone:false,bound:false};
 }
 const shuffle=(items,random=Math.random)=>{
  const result=items.slice();
  for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]]}
  return result;
 };
 const permutations=[];
 for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++)for(let d=0;d<4;d++){
  const order=[a,b,c,d];if(new Set(order).size!==4)continue;
  const steps=order.slice(1).map((value,i)=>(value-order[i]+4)%4);
  if(!steps.every(n=>n===1)&&!steps.every(n=>n===3))permutations.push(order);
 }
 function gift(shop,v,previous=null,random=Math.random){
  const b=get('gifts',shop),n=(v+b.offset)%10;
  const item=[0,1,2,3,4,5,1,3,0,4][n],choices=permutations.filter(p=>!previous||p.join()!==previous.join());
  const order=choices[Math.floor(random()*choices.length)].slice();
  return {shop:b.id,name:b.name,item,size:[0,0,1,1,2,2][item],box:-1,folds:[],order};
 }
 function reservations(shop,v,stage,guestNames,random=Math.random){
  const b=get('reservations',shop),slots=b.times.length,large=Math.max(...b.tables),restaurant=b.id==='restaurant';
  const rand=(n)=>Math.floor(random()*n);
  const days=['Maandag','Dinsdag'];
  const queues=days.map((_,day)=>{
   const anchor=(v+day+rand(slots-2))%(slots-2);
   // Two overlapping large parties compete for the single largest table;
   // every other call varies in party size, duration and requested time.
   const calls=[[large,anchor,2,day],[large,anchor,2,day]];
   for(let i=0;i<6;i++){
    const sizes=restaurant?[2,3,4,5,6,7,8]:[1,2,3,4,5,6];
    const duration=restaurant?2+rand(3):1+rand(3);
    const start=rand(slots-duration+1);
    calls.push([sizes[rand(sizes.length)],start,duration,day]);
   }
   return shuffle(calls,random);
  });
  const groups=[];
  while(queues.some(q=>q.length)){
   const last=groups.slice(-2).map(g=>g[3]);
   let day=rand(2);
   if(last.length===2&&last.every(d=>d===day)&&queues[1-day].length)day=1-day;
   if(!queues[day].length)day=1-day;
   groups.push(queues[day].shift());
  }
  const names=shuffle([...guestNames,'Van Leeuwen','Vos','Peters','Hendriks','Dekker','Brouwer','Van der Meer','De Groot'],random).slice(0,groups.length);
  return {shop:b.id,name:b.name,tables:b.tables.slice(),times:b.times.slice(),end:b.end,days,day:0,groups,names,assigned:new Map(),refused:new Set(),selected:0,pageTurn:null};
 }
 return {has,choices,get,pick,forAssignment,art,preload,product,flower,gift,reservations};
})();
