// Fictional store policies and business-specific return cases.
const returnsVariants=(()=>{
 const shops=[
  {id:'bike',name:'Fietsenmaker',limit:30,products:[['Fietshelm',false],['Fietslamp',true],['Fietspomp',true]],counter:[76,93]},
  {id:'clothing',name:'Kledingwinkel',limit:30,products:[['Trui',true],['Jas',true],['Broek',true]],counter:[76,94]},
  {id:'grocery',name:'Buurtwinkel',limit:2,products:[['Melk',false],['Jam',false],['Eieren',false]],counter:[77,94]},
  {id:'toys',name:'Speelgoedwinkel',limit:30,products:[['Knuffelbeer',true],['Speelgoedauto',true],['Bouwset',false]],counter:[77,93]},
  {id:'electronics',name:'Elektronicawinkel',limit:30,products:[['Koffiezetter',true],['Koptelefoon',true],['Bureaulamp',true]],counter:[76,92]}
 ];
 const choices=shops.map(({id,name})=>({id,name}));
 const get=id=>shops.find(s=>s.id===id)||shops[0];
 const pick=()=>choices[Math.floor(Math.random()*choices.length)].id;
 const forAssignment=(business,place)=>choices.some(s=>s.id===business)?business:({2:'bike',3:'clothing',7:'grocery'})[place]||pick();
 const art=id=>'./returns-'+get(id).id+'-room.webp';
 const sprites=id=>'./returns-'+get(id).id+'-products.webp';
 const assets=choices.flatMap(s=>[art(s.id).slice(2),sprites(s.id).slice(2)]);
 // Each level contains seven distinct customer situations, including both sides
 // of the shop's return window, missed receipts, damaged and used products.
 const templates=[
  [0,'early',true,'ongeopend','refund',false],
  [1,'early',true,'ongeopend','exchange',false],
  [1,'late',true,'defect','refund',true],
  [2,'late',false,'defect','repair',true],
  [0,'middle',true,'gebruikt','refund',false],
  [0,'middle',true,'defect','refund',false],
  [1,'limit',true,'ongeopend','refund',false],
  [2,'late',true,'ongeopend','refund',false],
  [2,'middle',true,'ongeopend','exchange',false],
  [0,'middle',false,'ongeopend','exchange',false],
  [2,'late',true,'defect','exchange',false],
  [2,'early',true,'defect','refund',true]
 ];
 function prepare(id,v){
  const shop=get(id),days={early:shop.limit===2?1:7,middle:shop.limit===2?2:16,limit:shop.limit,late:shop.limit+1};
  const cases=Array.from({length:7},(_,i)=>{
   const [slot,age,receipt,condition,wish,canRepair]=templates[(v+i*5)%templates.length];
   const productIndex=(slot+v)%shop.products.length,[product,repairable]=shop.products[productIndex];
   const repair=condition==='defect'&&canRepair&&repairable;
   return {product,productIndex,days:days[age],receipt,condition,wish:wish==='repair'&&!repair?'exchange':wish,canRepair:repair};
  });
  return {shop:shop.id,name:shop.name,limit:shop.limit,cases,done:0};
 }
 function answer(c,limit){
  if(!c||!c.receipt)return 3;
  if(c.condition==='defect')return c.canRepair?2:1;
  if(c.condition==='ongeopend'&&c.days<=limit)return c.wish==='exchange'?1:0;
  return 3;
 }
 function item(id,c){
  const [x,y]=get(id).counter;
  return '<span class="return-counter-item" role="img" aria-label="'+c.product+', '+c.condition+'" style="--return-atlas:url('+sprites(id)+');--return-ix:'+(c.productIndex*50)+'%;--return-iy:'+(c.condition==='defect'?100:0)+'%;--return-x:'+x+'%;--return-y:'+y+'%"></span>';
 }
 function wishText(id,wish){
  return wish==='refund'?'mijn geld terug':wish==='repair'?'een reparatie':id==='clothing'?'een andere maat':'een ander exemplaar';
 }
 return {choices,get,pick,forAssignment,art,sprites,assets,prepare,answer,item,wishText};
})();
