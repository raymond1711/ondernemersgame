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
   {id:'cafe',name:'Café',room:'cafe-seated.webp',tables:[2,4,6],offset:0},
   {id:'restaurant',name:'Restaurant',room:'serve-restaurant-room.webp',tables:[2,4,8],offset:3}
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
  if(id==='flowers')files.push('./trial-props.webp');
  if(id==='gifts'){files.push('./trial-props.webp','./trial-details.webp');if(shop==='electronics')files.push(...Array.from({length:6},(_,i)=>product(i)))}
  if(id==='reservations')files.push('./avatar-'+player+'.webp');
  return files;
 };
 function flower(shop,v,stage){
  const b=get('flowers',shop),n=(v+b.offset)%10;
  const order=[n%5,(n+2)%5,(n+2)%5,(n+3+Math.floor(n/5))%5];
  if(b.id==='florist')order[2]=(n+1+stage)%5;
  return {shop:b.id,name:b.name,order,picked:[],previewDone:false};
 }
 function gift(shop,v){
  const b=get('gifts',shop),n=(v+b.offset)%10;
  const item=[0,1,2,3,4,5,1,3,0,4][n];
  return {shop:b.id,name:b.name,item,size:[0,0,1,1,2,2][item],box:-1,folds:[],order:Array.from({length:4},(_,i)=>(i*(n<5?1:3)+n)%4)};
 }
 function reservations(shop,v,stage,guestNames){
  const b=get('reservations',shop),n=(v+b.offset)%10,start=n%2,late=3+(n%2),large=b.tables[2];
  const groups=[[large,start,2+(n%3===0?1:0)],[large,start+1,2],[4,start,2],[2,start,2],[2,start+1,1],[4,late,2],[large,late,2],[2,5,1]];
  if(n%2)[groups[2],groups[3]]=[groups[3],groups[2]];
  if(n%3===1)[groups[5],groups[6]]=[groups[6],groups[5]];
  if(b.id==='restaurant'&&stage)groups[4][0]=4;
  return {shop:b.id,name:b.name,tables:b.tables.slice(),groups,names:groups.map((_,i)=>guestNames[(n+i)%guestNames.length]),assigned:new Map(),refused:new Set(),selected:0};
 }
 return {has,choices,get,pick,forAssignment,art,preload,product,flower,gift,reservations};
})();
