/* Business-specific vehicles and cargo share the five hand-painted neighbourhoods. */
const deliveryVariants=(()=>{
 const definitions=[
  ['flowerstall','Bloemenkraam','Bakfiets',['Roze tulpen','Narcissen','Margrieten','Rode tulpen','Lavendel']],
  ['florist','Bloemenwinkel','Bloemenbus',['Rozenboeket','Gemengd boeket','Witte lelies','Orchidee','Bloemenmand']],
  ['pizza','Pizzeria','Bezorgscooter',['Margherita','Pepperoni','Funghi','Groentepizza','Knoflookbrood']],
  ['press','Drukkerij','Drukkerijbus',['Brochures','Posters','Visitekaartjes','Trouwkaarten','Kranten']],
  ['delivery','Bezorgbedrijf','Bestelbus',['Doos','Posterkoker','Gele envelop','Blauw pakket','Wit pakket']]
 ];
 const choices=definitions.map(([id,name,vehicleName,products],offset)=>({id,name,vehicleName,products,offset}));
 const get=id=>choices.find(s=>s.id===id)||choices[0];
 const pick=()=>choices[Math.floor(Math.random()*choices.length)].id;
 const vehicle=id=>'./delivery-'+get(id).id+'-vehicle.webp';
 const cargoArt=id=>'./delivery-'+get(id).id+'-cargo.webp';
 const routeIndex=(id,variant)=>(variant+get(id).offset*2)%10;
 function forAssignment(business,place){
  if(business==='flowers')return 'flowerstall';
  if(choices.some(s=>s.id===business))return business;
  return place===5?'florist':pick();
 }
 function prepare(id,variant,stage,difficulty){
  const shop=get(id),offset=shop.offset;
  const run=deliveryRoutes.route(routeIndex(shop.id,variant),stage,difficulty,(variant+stage+offset)%5);
  run.shop=shop.id;
  run.businessName=shop.name;
  run.cargo=Object.fromEntries(run.stops.map((stop,i)=>{
   const index=(i+variant+stage+offset*2)%5;
   return [stop.code,{index,name:shop.products[index]}];
  }));
  return run;
 }
 function item(id,index){
  return '<span class="delivery-cargo-art" aria-hidden="true" style="--cargo-sheet:url('+cargoArt(id)+');--cargo-x:'+(index*25)+'%"></span>';
 }
 // The following camera is available for every delivery business.
 const cameraEnabled=run=>choices.some(shop=>shop.id===run.shop);
 const cameraPosition=(pos,overview)=>({x:pos.x/100,y:pos.y/100,zoom:overview?1:1.7});
 function camera(run){
  const current=cameraPosition(run.pos,run.overview);
  const from=run.cameraFrom||(run.previous?cameraPosition(run.previous,run.overview):current);
  const motion=run.cameraFrom?'zooming':run.previous?'following':'';
  return {current,from,motion};
 }
 function toggleCamera(run){
  if(!cameraEnabled(run))return false;
  run.cameraFrom=cameraPosition(run.pos,run.overview);
  run.overview=!run.overview;
  // A camera-only change must not replay the preceding vehicle movement.
  run.previous=null;
  run.previousHeading=run.heading;
  return true;
 }
 function cameraStyle(run){
  const {current,from}=camera(run);
  return '--camera-x:'+current.x+';--camera-y:'+current.y+';--camera-zoom:'+current.zoom+
   ';--camera-from-x:'+from.x+';--camera-from-y:'+from.y+';--camera-from-zoom:'+from.zoom;
 }
 return {choices,get,pick,vehicle,cargoArt,routeIndex,forAssignment,prepare,item,cameraEnabled,camera,toggleCamera,cameraStyle};
})();
