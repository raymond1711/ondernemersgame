// Wholesale shopping assortments and room geometry for the five businesses.
const buyingVariants=(()=>{
 const shops=[
  {id:'bakery',name:'Bakkerij',menu:['Bloem','Boter','Melk','Gist','Eieren','Suiker','Chocolade','Jam','Rozijnen','Slagroom','Zaden','Bakpoeder']},
  {id:'restaurant',name:'Restaurant',menu:['Zalmfilet','Rauwe biefstuk','Olijfolie','Rijst','Tomaten','Paprika','Broccoli','Wortels','Aubergine','Pasta pak','Tomatensaus','Eieren']},
  {id:'grocery',name:'Buurtwinkel',menu:['Baguette','Melk','Appel','Banaan','Yoghurt','Sap','Kaas','Honing','Druiven','Peer','Tomatensaus','Bonen']},
  {id:'fastfood',name:'Fastfoodrestaurant',menu:['Hamburgerbroodjes','Hamburgerschijven','Diepvriesfriet','Kipnuggets','Sla','Ketchup','Mayonaise','Augurken','Tortillawraps','Kaas','Cola','Water']},
  {id:'supermarket',name:'Supermarkt',menu:['Pasta pak','Bloem','Melk','Kaas','Yoghurt','Boter','Appel','Paprika','Broccoli','Bonen','Suiker','Water']}
 ];
 const pictures={
  'Gist':'yeast','Eieren':'eggs','Suiker':'sugar','Chocolade':'chocolate','Jam':'jam','Rozijnen':'raisins',
  'Slagroom':'cream','Zaden':'seeds','Honing':'honey','Zalmfilet':'salmon','Rauwe biefstuk':'steak','Olijfolie':'oil',
  'Rijst':'rice','Tomaten':'tomatoes','Hamburgerschijven':'patties','Diepvriesfriet':'fries','Kipnuggets':'nuggets','Sla':'lettuce',
  'Ketchup':'ketchup','Mayonaise':'mayonnaise','Augurken':'pickles','Tortillawraps':'tortillas','Hamburgerbroodjes':'buns','Bakpoeder':'baking-powder'
 };
 const grid=(xs,ys,w,h)=>ys.flatMap(y=>xs.map(x=>[x,y,w,h]));
 // Coordinates in percentages of the artwork, measured at the shelf surfaces.
 const layouts={
  bakery:grid([17,39,61,83],[38,58,79],20,19),
  restaurant:grid([25,50,75],[30,46,63,82],23,16),
  grocery:grid([17,39,61,83],[36,55,75],20,19),
  fastfood:grid([26,51,76],[26,43,60,80],23,16),
  supermarket:grid([19,40,61,82],[27,48,74],20,21)
 };
 const choices=shops.map(({id,name})=>({id,name}));
 const get=id=>shops.find(s=>s.id===id)||shops[0];
 const pick=()=>choices[Math.floor(Math.random()*choices.length)].id;
 const forAssignment=(business,place)=>choices.some(s=>s.id===business)?business:({0:'bakery',4:'restaurant',7:'grocery'})[place]||pick();
 const art=id=>'./buying-'+get(id).id+'-room.webp';
 const image=name=>pictures[name]?'./buying-food-'+pictures[name]+'.webp':null;
 const item=(name,oldArt)=>image(name)?'<img class="item-art" src="'+image(name)+'" alt="" draggable="false">':oldArt(name);
 const layout=id=>layouts[get(id).id];
 const assets=[...shops.map(s=>art(s.id).slice(2)),...Object.values(pictures).map(s=>'buying-food-'+s+'.webp')];
 function prepare(id,v,stage=0){
  const shop=get(id),menu=shop.menu;
  const shelf=Array.from({length:12},(_,i)=>menu[(v+i*(v%2?5:7))%12]);
  const goal=new Map([0,2,5,9].map((i,n)=>[shelf[i],2+(v+n*3)%4]));
  return {shop:shop.id,name:shop.name,shelf,goal,basket:new Map(),stage};
 }
 return {choices,get,pick,forAssignment,art,image,item,layout,assets,prepare};
})();
