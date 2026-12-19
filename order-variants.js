// The five order-taking businesses in the agreed business matrix.
const orderVariants=(()=>{
 const shops=[
  {id:'fastfood',name:'Fastfoodrestaurant',menu:['Burger','Friet','Cola','Water','Wrap','Nuggets']},
  {id:'coffee',name:'Koffiestand',menu:['Espresso','Cappuccino','Latte','Thee','Croissant','Muffin']},
  {id:'cafe',name:'Café',menu:['Appeltaart','Aardbeientaart','Muffin','Tosti','Cappuccino','Thee']},
  {id:'restaurant',name:'Restaurant',menu:['Soep','Pasta','Salade','Zalm','Biefstuk','Chocolademousse']},
  {id:'pizza',name:'Pizzeria',menu:['Pizza margherita','Pizza pepperoni','Pizza funghi','Pizza hawaï','Pizza vegetarisch','Cola']}
 ];
 const newPictures={
  'Espresso':'espresso','Cappuccino':'cappuccino','Latte':'latte','Thee':'tea','Muffin':'muffin','Zalm':'salmon','Biefstuk':'steak','Chocolademousse':'mousse',
  'Aardbeientaart':'strawberry-cake','Pizza margherita':'margherita','Pizza pepperoni':'pepperoni','Pizza funghi':'funghi','Pizza hawaï':'hawaii','Pizza vegetarisch':'vegetable'
 };
 // Percentages are measured against the actual background art for each business and avatar.
 const station=(slots,ticketX,counterX,counterY,counterW,ratio=1.5)=>({ratio,slots,ticketX,counterX,counterY,counterW});
 const pizzaSlots=[[16.4,47.8,15.2,12.5,'pizza-board'],[36.9,47.8,15.2,12.5,'pizza-board'],[56,47.8,15.2,12.5,'pizza-board'],[24,58.4,18,14,'pizza-board'],[49.5,58.4,18,14,'pizza-board'],[88.7,57,12,16,'drink-tray']];
 const layouts={
  fastfood:{slots:[[10,38,15,14,''],[28,51,43,15,'fry-slot'],[81,45,11,22,'drink-slot'],[93,45,11,22,'drink-slot'],[28,38,15,14,''],[45,38,15,14,'']]},
  coffee:{vrouw:station([[8,60,10.5,17,'cup'],[18,60,10.5,17,'cup'],[28,59,10.5,18,'cup'],[38,60,10.5,17,'cup'],[79,56.5,12,13,'cloche'],[92,58.4,11,13,'pastry-plate']],50,4,79,92),man:station([[8,61,10.5,17,'cup'],[18,61,10.5,17,'cup'],[28,60,10.5,18,'cup'],[38,61,10.5,17,'cup'],[79,58.2,12,13,'cloche'],[92,60,11,13,'pastry-plate']],50,4,80,92)},
  cafe:{vrouw:station([[27,44.5,17,14.4,'glass-pastry'],[42,44.5,17,14.4,'glass-pastry'],[26,58.2,16,14,'glass-pastry'],[42.5,58.2,16,14,'glass-pastry'],[80,61.5,11,15,'cup'],[92,61.5,11,15,'cup']],65,4,91,92),man:station([[27,44.5,17,14.4,'glass-pastry'],[42,44.5,17,14.4,'glass-pastry'],[26,58.2,16,14,'glass-pastry'],[42.5,58.2,16,14,'glass-pastry'],[80,61.5,11,15,'cup'],[92,61.5,11,15,'cup']],65,4,91,92)},
  restaurant:{vrouw:station([[35,51.7,10.8,17,'kitchen-pass'],[46,51.7,10.8,17,'kitchen-pass'],[57,51.7,10.8,17,'kitchen-pass'],[68,51.7,10.8,17,'kitchen-pass'],[79,51.7,10.8,17,'kitchen-pass'],[92,47,10.4,16,'dessert-stand']],53,11,77,85),man:station([[35,51.7,10.8,17,'kitchen-pass'],[46,51.7,10.8,17,'kitchen-pass'],[57,51.7,10.8,17,'kitchen-pass'],[68,51.7,10.8,17,'kitchen-pass'],[79,51.7,10.8,17,'kitchen-pass'],[92,47,10.4,16,'dessert-stand']],53,11,77,85)},
  pizza:{vrouw:station(pizzaSlots,50,5,74,78),man:station([[16.4,47.8,15.2,12.5,'pizza-board'],[36.9,47.8,15.2,12.5,'pizza-board'],[56,47.8,15.2,12.5,'pizza-board'],[24,58.4,18,14,'pizza-board'],[49.5,58.4,18,14,'pizza-board'],[88.7,57,12,16,'drink-tray']],50,5,74,78)}
 };
 const choices=shops.map(({id,name})=>({id,name}));
 const get=id=>shops.find(s=>s.id===id)||shops[0];
 const pick=()=>choices[Math.floor(Math.random()*choices.length)].id;
 const forAssignment=(business,place)=>business==='coffee'?'coffee':place===1?'cafe':place===4?'restaurant':'fastfood';
 const art=(id,player)=>get(id).id==='fastfood'?(player==='man'?'./counter-man.webp':'./cohesive-counter.webp'):'./orders-'+get(id).id+'-'+(player==='man'?'man':'vrouw')+'.webp';
 const picture=(name,foodPictures)=>newPictures[name]?'./order-food-'+newPictures[name]+'.webp':foodPictures[name];
 const item=(name,foodPictures)=>'<img class="item-art" src="'+picture(name,foodPictures)+'" alt="" draggable="false">';
 const layout=(id,player)=>id==='fastfood'?layouts.fastfood:layouts[get(id).id]?.[player==='man'?'man':'vrouw']||layouts.fastfood;
 const assets=[...choices.filter(s=>s.id!=='fastfood').flatMap(s=>['man','vrouw'].map(player=>art(s.id,player).slice(2))),...Object.values(newPictures).map(name=>'order-food-'+name+'.webp')];
 function prepare(id,variant,levels){
  const shop=get(id),v=variant%levels.length;
  const rounds=[...levels[v],...levels[(v+3)%levels.length],levels[(v+6)%levels.length][0]]
   .map((order,i)=>i<3?[...order]:i===6?[...order,order[0],(order[0]+1)%shop.menu.length]:[...order,i%shop.menu.length]);
  return {shop:shop.id,name:shop.name,menu:[...shop.menu],rounds};
 }
 function matches(order,selected){const sorted=[...selected].sort((a,b)=>a-b);return order.length===sorted.length&&[...order].sort((a,b)=>a-b).every((n,i)=>n===sorted[i]);}
 return {choices,get,pick,forAssignment,art,picture,item,layout,assets,prepare,matches};
})();
