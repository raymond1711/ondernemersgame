// Fresh stock: independent assortments and accurately measured shelf rows.
const stockcheckVariants=(()=>{
 const shops=[
  {id:'kiosk',name:'Kiosk',menu:['Broodje','Wrap','Salade','Tosti','Melk','Yoghurt','Sap'],xs:[160,260,359],feet:[181,279,382]},
  {id:'bakery',name:'Bakkerij',menu:['Baguette','Croissant','Volkorenbrood','Broodje','Muffin','Aardbeientaart','Appeltaart'],xs:[132,253,379],feet:[176,277,385]},
  {id:'restaurant',name:'Restaurant',menu:['Zalmfilet','Rauwe biefstuk','Tomaten','Paprika','Broccoli','Wortels','Eieren','Sla'],xs:[144,262,377],feet:[180,275,382]},
  {id:'grocery',name:'Buurtwinkel',menu:['Melk','Yoghurt','Kaas','Appel','Peer','Banaan','Paprika','Druiven'],xs:[166,272,377],feet:[159,261,374]},
  {id:'supermarket',name:'Supermarkt',menu:['Melk','Yoghurt','Kaas','Boter','Appel','Eieren','Broccoli','Zalmfilet','Tomaten'],xs:[120,255,388],feet:[159,262,377]}
 ];
 const choices=shops.map(({id,name})=>({id,name}));
 const get=id=>shops.find(s=>s.id===id)||shops[0];
 const pick=()=>choices[Math.floor(Math.random()*choices.length)].id;
 const forAssignment=(business,place)=>choices.some(s=>s.id===business)?business:({0:'bakery',4:'restaurant',6:'kiosk',7:'grocery'})[place]||pick();
 const art=id=>'./stockcheck-'+get(id).id+'-room.webp';
 const picture=(name,oldPictures)=>buyingVariants.image(name)||orderVariants.picture(name,oldPictures);
 const item=(name,oldArt)=>{
  const src=buyingVariants.image(name)||({Muffin:'./order-food-muffin.webp',Aardbeientaart:'./order-food-strawberry-cake.webp'})[name];
  return src?'<img class="item-art" src="'+src+'" alt="" draggable="false">':oldArt(name);
 };
 // The transparent padding of wider products is corrected per sprite.
 const drops={'Zalmfilet':18.2,'Rauwe biefstuk':17.7,'Tomaten':9.9,'Eieren':8.3,'Sla':8.3,'Muffin':3.9,'Aardbeientaart':9.2};
 const px=n=>n/512*100;
 const hitW=92,hitH=90,footY=70,artSize=60;
 const layout=id=>{const s=get(id);return s.feet.flatMap(foot=>s.xs.map(x=>[x,foot]));};
 const placement=(id,i,name)=>{
  const [x,foot]=layout(id)[i];
  return '--stock-x:'+px(x)+'%;--stock-top:'+px(foot-footY)+'%;--stock-w:'+px(hitW)+'%;--stock-h:'+px(hitH)+'%;--stock-art-w:'+(artSize/hitW*100)+'%;--stock-art-h:'+(artSize/hitH*100)+'%;--stock-foot:'+(footY/hitH*100)+'%;--stock-drop:'+(drops[name]||0)+'%';
 };
 function prepare(id,v,stage=0,today=new Date()){
  const shop=get(id),menu=shop.menu;
  const offsets=stage?[-2,-1,0,0,1,2]:[-3,-1,0,2,4,6];
  const dates=Array.from({length:9},(_,i)=>offsets[(v+i*5+Math.floor(i/3)+stage*2)%6]);
  const products=dates.map((_,i)=>menu[(v+stage*2+Math.floor(i/3))%menu.length]);
  return {shop:shop.id,category:shop.name,products,today,dates,discarded:new Set(),ordered:[],phase:'check'};
 }
 const assets=choices.map(s=>art(s.id).slice(2));
 return {choices,get,pick,forAssignment,art,picture,item,layout,placement,prepare,assets};
})();
