/* The station coffee stand and café share recipes and espresso timing. */
const coffeeVariants=(()=>{
 const businesses=[
  {id:'coffee',name:'Koffiestand',art:'coffee-stand',orderOffset:0},
  {id:'cafe',name:'Café',art:'coffee-cafe',orderOffset:4}
 ];
 const choices=businesses.map(({id,name})=>({id,name}));
 const get=id=>businesses.find(b=>b.id===id)||businesses[0];
 const pick=()=>choices[Math.floor(Math.random()*choices.length)].id;
 const forAssignment=(business,place)=>business==='coffee'?'coffee':business==='cafe'||place===1?'cafe':'coffee';
 const art=(id,player)=>'./'+get(id).art+'-'+(player==='vrouw'?'vrouw':'man')+'.webp';
 const assets=businesses.flatMap(b=>['man','vrouw'].map(p=>art(b.id,p).slice(2)));
 function prepare(id,variant,orders){
  const b=get(id),v=(variant+b.orderOffset)%10;
  const sequence=[...orders[v],...orders[(v+5)%10],orders[(v+7)%10][0]];
  return {shop:b.id,name:b.name,orders:sequence,active:0,served:new Set(),cups:Array.from({length:5},()=>({cup:-1,espresso:0,milk:0}))};
 }
 return {choices,get,pick,forAssignment,art,assets,prepare};
})();
