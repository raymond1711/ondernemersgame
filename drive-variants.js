/* Business-specific stock supply runs share the original traffic and steering mechanics. */
const driveVariants=(()=>{
 const businesses=[
  {id:'kiosk',name:'Kiosk',vehicle:'ride-van.webp',facade:'facade-kiosk.webp',sign:'KIOSK',cargo:'Winkelvoorraad',length:3100,scenery:[0,1,2,3],street:['Winkelstraat','Doorgaande straat','Richting kiosk'],color:'#286a61'},
  {id:'coffee',name:'Koffiestand',vehicle:'supply-coffee-van.webp',facade:'supply-coffee-facade.webp',sign:'KOFFIE',cargo:'Koffiebonen en bekers',length:2900,scenery:[2,0,3,1],street:['Stationsstraat','Winkelstraat','Richting koffiestand'],color:'#bca17c'},
  {id:'press',name:'Drukkerij',vehicle:'supply-press-van.webp',facade:'supply-press-facade.webp',sign:'DRUKKERIJ',cargo:'Papier en inkt',length:3300,scenery:[3,2,0,1],street:['Bedrijfsstraat','Doorgaande straat','Richting drukkerij'],color:'#354d70'},
  {id:'delivery',name:'Bezorgbedrijf',vehicle:'supply-delivery-van.webp',facade:'supply-delivery-facade.webp',sign:'DEPOT',cargo:'Pakketten en verpakkingen',length:3200,scenery:[1,3,0,2],street:['Woonwijk','Hoofdstraat','Richting bezorgdepot'],color:'#ae5b32'}
 ];
 const choices=businesses.map(({id,name})=>({id,name}));
 const get=id=>businesses.find(b=>b.id===id)||businesses[0];
 const pick=()=>choices[Math.floor(Math.random()*choices.length)].id;
 const forAssignment=(business,place)=>choices.some(b=>b.id===business)?business:place===6?'kiosk':'kiosk';
 const assets=businesses.flatMap(b=>[b.vehicle,b.facade]);
 const length=id=>get(id).length;
 function obstacles(id,level,templates){
  const scale=length(id)/3100;
  return Array.from({length:3},(_,segment)=>templates.map((obstacle,i)=>({
   ...obstacle,x:(i===0?0:obstacle.x)*level.side*(segment%2?-1:1),
   z:scale*(segment*980+level.distances[i]),speed:obstacle.kind==='bike'?4:9
  }))).flat();
 }
 return {choices,get,pick,forAssignment,assets,length,obstacles};
})();
