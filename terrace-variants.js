/* Business-specific outdoor terraces using the shared awning/parasol/cushion mechanic. */
const terraceVariants=(()=>{
 const businesses=[
  {id:'cafe',name:'Café',room:'work-terrace-floor.webp',table:'clean-table.webp',spots:[[18,34],[50,34],[82,34],[18,53],[50,53],[82,53],[18,71],[50,71],[82,71]],store:[82,90],awning:[17,48],stripes:['#3b7863','#f2d6a1'],cushion:['#dd8a58','#f6c995'],offset:0},
  {id:'restaurant',name:'Restaurant',room:'terrace-restaurant.webp',table:'terrace-restaurant-table.webp',spots:[[19,34],[48,34],[77,34],[25,53],[54,53],[83,53],[19,71],[48,71],[77,71]],store:[18,90],awning:[24,52],stripes:['#963e3b','#f4e3bf'],cushion:['#597770','#b8c5a5'],offset:3}
 ];
 const choices=businesses.map(({id,name})=>({id,name}));
 const get=id=>businesses.find(b=>b.id===id)||businesses[0];
 const pick=()=>choices[Math.floor(Math.random()*choices.length)].id;
 const forAssignment=(business,place)=>business==='restaurant'||place===4?'restaurant':'cafe';
 const art=id=>'./'+get(id).room;
 const assets=[...new Set(businesses.flatMap(b=>[b.room,b.table]))];
 const preload=(id,player)=>[art(id),'./'+get(id).table,'./walkers'+(player==='vrouw'?'-vrouw':'')+'.webp'];
 function prepare(id,variant,stage,patios){
  const b=get(id),v=(variant+b.offset)%10;
  const tiles=[...new Set([...patios[v],...patios[(v+3)%10].slice(0,stage?4:2)])];
  return {shop:b.id,name:b.name,tables:tiles,items:new Map(tiles.map((slot,i)=>[slot,(i+(b.id==='restaurant'?1:0))%2?'cushion':'parasol'])),awningRetracted:false,carried:null,position:[50,91],from:[50,91]};
 }
 return {choices,get,pick,forAssignment,art,assets,preload,prepare};
})();
