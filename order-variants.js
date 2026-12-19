// The five order-taking businesses in the agreed business matrix.
const orderVariants=(()=>{
 const shops=[
  {id:'fastfood',name:'Fastfoodrestaurant',menu:['Burger','Friet','Cola','Water','Wrap','Nuggets']},
  {id:'coffee',name:'Koffiestand',menu:['Espresso','Cappuccino','Latte','Thee','Croissant','Muffin']},
  {id:'cafe',name:'Café',menu:['Tosti','Appeltaart','Soep','Pannenkoek','Cappuccino','Thee']},
  {id:'restaurant',name:'Restaurant',menu:['Soep','Pasta','Salade','Zalm','Biefstuk','Chocolademousse']},
  {id:'pizza',name:'Pizzeria',menu:['Pizza margherita','Pizza pepperoni','Pizza funghi','Pizza hawaï','Pizza vegetarisch','Cola']}
 ];
 const newPictures={
  'Espresso':'espresso','Cappuccino':'cappuccino','Latte':'latte','Thee':'tea','Muffin':'muffin','Zalm':'salmon','Biefstuk':'steak','Chocolademousse':'mousse',
  'Pizza margherita':'margherita','Pizza pepperoni':'pepperoni','Pizza funghi':'funghi','Pizza hawaï':'hawaii','Pizza vegetarisch':'vegetable'
 };
 // Percentages are measured against the actual background art for each business and avatar.
 const display=(xs,ys,width,height,ticketX,counterX,counterY,counterW)=>({
  ratio:1.5,slots:ys.flatMap(y=>xs.map(x=>[x,y,width,height,''])),ticketX,counterX,counterY,counterW
 });
 const layouts={
  fastfood:{slots:[[10,38,15,14,''],[28,51,43,15,'fry-slot'],[81,45,11,22,'drink-slot'],[93,45,11,22,'drink-slot'],[28,38,15,14,''],[45,38,15,14,'']]},
  coffee:{vrouw:display([19.6,37.6,55.5],[38,56.2],17,16.3,74,3,75,77),man:display([19.6,37.6,55.5],[38.3,56.3],17,16.3,74,3,75,77)},
  cafe:{vrouw:display([46.7,66.1,85.5],[37,55.7],18,16.5,26,3,74.9,77),man:display([46.7,66.1,85.5],[37.6,56.1],18,16.5,26,3,75,77)},
  restaurant:{vrouw:display([26.5,41.2,56.2],[40.1,58.4],14.5,16.4,74,3,75.2,77),man:display([26.5,41.2,56.2],[40.5,58.6],14.5,16.4,74,3,75.2,77)},
  pizza:{vrouw:display([31.1,46.6,62.2],[40.2,58.2],15,16.4,26,3,75.2,77),man:display([31.1,46.6,62.2],[40.5,58.6],15,16.4,26,3,75.2,77)}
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
