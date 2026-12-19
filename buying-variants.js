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
 // The artwork is 512 x 512. Each row has its own measured shelf-foot line
 // (slightly behind the front lip) and centers of the actual compartments.
 const px=n=>n/512*100;
 const shelfRows={
  bakery:[[[103,206,310,413],236],[[100,205,310,415],337],[[93,204,312,424],445]],
  restaurant:[[[136,256,376],180],[[135,256,378],263],[[134,256,379],347],[[134,256,380],432]],
  grocery:[[[93,203,309,419],222],[[91,203,309,422],319],[[88,203,309,426],423]],
  fastfood:[[[137,264,390],154],[[136,264,390],239],[[135,264,391],326],[[133,264,392],415]],
  supermarket:[[[105,205,305,405],177],[[103,205,306,408],292],[[100,204,307,411],419]]
 };
 const hitHeight=72,artSize=54;
 const layouts=Object.fromEntries(Object.entries(shelfRows).map(([id,rows])=>[id,rows.flatMap(([xs,foot])=>{
  const hitWidth=xs.length===4?94:112;
  return xs.map(x=>[px(x),px(foot-hitHeight/2),px(hitWidth),px(hitHeight)]);
 })]));
 // Transparent padding below the visible product, as a percentage of the
 // square artwork box. Correct this so the actual product meets the shelf.
 const drops={"Gist":14.6,"Eieren":8.3,"Suiker":2.6,"Chocolade":2.6,"Jam":2.6,"Rozijnen":2.6,"Slagroom":2.6,"Zaden":2.6,"Bakpoeder":2.6,"Zalmfilet":18.2,"Rauwe biefstuk":17.7,"Olijfolie":2.6,"Rijst":2.6,"Tomaten":9.9,"Pasta pak":3.6,"Honing":2.6,"Hamburgerbroodjes":2.6,"Hamburgerschijven":15.6,"Diepvriesfriet":4.2,"Kipnuggets":3.6,"Sla":8.3,"Ketchup":2.6,"Mayonaise":2.6,"Augurken":2.6,"Tortillawraps":3.1};
 const placement=(id,i,name)=>{
  const [x,y,w,h]=layouts[id][i],size=px(artSize);
  return '--buy-x:'+x+'%;--buy-y:'+y+'%;--buy-w:'+w+'%;--buy-h:'+h+
   '%;--buy-art-w:'+(size/w*100)+'%;--buy-art-h:'+(size/h*100)+'%;--buy-drop:'+(drops[name]||0)+'%';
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
 return {choices,get,pick,forAssignment,art,image,item,layout,placement,assets,prepare};
})();
