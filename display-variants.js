/* Each shop has its own hand-painted display and reusable, undamaged products. */
const displayVariants=(()=>{
 const shops=[
  {id:'clothing',name:'Kledingwinkel',products:['Trui','Jas','Broek','T-shirt','Overhemd','Jurk','Schoenen'],shelves:[[26,46.6],[50,46.6],[74,46.6],[26,70.2],[50,70.2],[74,70.2]]},
  {id:'florist',name:'Bloemenwinkel',products:['Rozenboeket','Gemengd boeket','Witte lelies','Orchidee','Bloemenmand','Roze tulpen','Narcissen','Margrieten'],shelves:[[26,46.7],[50,46.7],[74,46.7],[26,70.3],[50,70.3],[74,70.3]]},
  {id:'toys',name:'Speelgoedwinkel',products:['Knuffelbeer','Speelgoedauto','Bouwset','Puzzel','Pop','Voetbal','Speelgoedtrein'],shelves:[[26,47],[50,47],[74,47],[26,70.5],[50,70.5],[74,70.5]]},
  {id:'electronics',name:'Elektronicawinkel',products:['Koffiezetter','Koptelefoon','Bureaulamp','Computermuis','Toetsenbord','Smartphone','Bluetoothspeaker'],shelves:[[26,46.5],[50,46.5],[74,46.5],[26,70.4],[50,70.4],[74,70.4]]}
 ];
 const choices=shops.map(({id,name})=>({id,name}));
 const get=id=>shops.find(s=>s.id===id)||shops[0];
 const pick=()=>choices[Math.floor(Math.random()*choices.length)].id;
 const forAssignment=(business,place)=>choices.some(s=>s.id===business)?business:({3:'clothing',5:'florist'})[place]||pick();
 const art=id=>'./display-'+get(id).id+'-window.webp';
 const sprites=id=>'./display-'+get(id).id+'-products.webp';
 const assets=shops.flatMap(s=>[art(s.id),sprites(s.id)]);
 function shuffled(items,seed){
  const copy=[...items];
  for(let i=copy.length-1;i>0;i--){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const j=Math.floor(seed/4294967296*(i+1));
   [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
 }
 function prepare(id,v,stage){
  const shop=get(id),seed=1927+v*17391+stage*75617+shops.indexOf(shop)*96731;
  const ids=shop.products.map((_,i)=>i);
  return {shop:shop.id,category:shop.name,products:shop.products,pattern:shuffled(ids,seed).slice(0,6),options:shuffled(ids,seed+98761),placed:Array(6).fill(null),selected:null,previewDone:false};
 }
 function item(id,index){
  const n=get(id).products.length;
  return '<span class="display-product-art" aria-hidden="true" style="--display-atlas:url('+sprites(id)+');--display-count:'+(n*100)+'%;--display-index:'+(index*100/(n-1))+'%"></span>';
 }
 function render(w,button){
  const shop=get(w.shop),values=w.previewDone?w.placed:w.pattern;
  const slots=values.map((p,i)=>{
   const [x,y]=shop.shelves[i];
   return '<button class="display-slot" data-job="work:display-place:'+i+'" data-display-drop="'+i+'" aria-label="Etalagevak '+(i+1)+(p===null?' leeg':', '+w.products[p])+'" style="--display-x:'+x+'%;--display-y:'+y+'%" '+(w.previewDone?'':'disabled')+'>'+(p===null?'':item(w.shop,p))+'</button>';
  }).join('');
  const tray=w.options.map(i=>'<button data-job="work:display-pick:'+i+'" data-display-product="'+i+'" aria-pressed="'+(w.selected===i)+'" aria-label="'+w.products[i]+'">'+item(w.shop,i)+'</button>').join('');
  return '<div class="display-play" data-phase="'+(w.previewDone?'place':'preview')+'"><div class="display-heading"><strong>'+shop.name+'</strong><span>'+(w.previewDone?'Plaats de producten terug':'Onthoud de etalage · 4 sec')+'</span></div>'+
   '<div class="display-stage"><div class="display-business-window" style="--display-bg:url('+art(w.shop)+')" aria-label="Etalage '+shop.name+'">'+slots+'</div></div>'+
   '<div class="display-business-tray" '+(w.previewDone?'':'inert aria-hidden="true"')+'>'+tray+'</div>'+
   '<div class="display-actions" '+(w.previewDone?'':'inert aria-hidden="true"')+'>'+button('display-check','Controleer de etalage','Controleer de etalage','primary')+'</div></div>';
 }
 function action(w,command,i){
  if(!w.previewDone)return {};
  if(command==='display-pick'){
   if(w.options.includes(i))w.selected=w.selected===i?null:i;
  }else if(command==='display-place'&&Number.isInteger(i)&&i>=0&&i<w.placed.length){
   // Products can be replaced or removed without restarting the round.
   if(w.selected===null)w.placed[i]=null;
   else{
    const previous=w.placed.indexOf(w.selected);
    if(previous!==-1)w.placed[previous]=null;
    w.placed[i]=w.selected;
    w.selected=null;
   }
  }else if(command==='display-check'){
   if(w.placed.every((n,k)=>n===w.pattern[k]))return {done:true,note:'De etalage is klaar.'};
   return {note:'De etalage klopt nog niet helemaal.'};
  }
  return {};
 }
 return {choices,get,pick,forAssignment,art,sprites,assets,prepare,item,render,action};
})();
