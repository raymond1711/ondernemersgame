const campaign=(()=>{
 const key='ondernemersgame-campagne-v1';
 const pay=[[75,25],[120,35],[180,50]],difficulty=['Makkelijk','Normaal','Moeilijk'];
 const places=[
  ['Bakkerij',['bread','pizza','buying','drive'],26,19],['Café',['coffee','terrace'],71,20],
  ['Fietsenmaker',['bike','keys','warehouse'],17,42],['Winkel',['shelves','clothes','returns','display'],73,45],
  ['Restaurant',['serve','orders','reservations','clean'],51,38],['Bloemist',['flowers','gifts','press'],21,67],
  ['Kiosk',['cash','closing','deliver'],76,70],['Buurtwinkel',['opening','stockcheck','roster'],47,77],
  ['Kapper',['salon'],43,17],['Sportschool',['gym'],51,64]
 ];
 const businesses={
  kiosk:{name:'Kiosk',purchase:3050,stock:200,buffer:250,art:'world-kiosk.webp',jobs:['shelves','cash','closing'],cost:155,base:95,capacity:180},
  coffee:{name:'Koffiestand',purchase:3150,stock:200,buffer:250,art:'work-coffee.webp',jobs:['opening','coffee','clean'],cost:165,base:100,capacity:188},
  flowers:{name:'Bloemenkraam',purchase:3100,stock:225,buffer:250,art:'work-flowers.webp',jobs:['stockcheck','flowers','deliver'],cost:160,base:90,capacity:185}
 };
 const districts=[
  ['Stationswijk','Drukke ochtendspits en hogere standplaatskosten. Vooral interessant voor koffie.'],
  ['Woonwijk','Vaste klanten en lagere kosten. Een kiosk kan hier rustig groeien.'],
  ['Winkelcentrum','Drukke middagen en zaterdagen. Interessant voor bloemen en cadeaus.']
 ];
 const euros=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR',maximumFractionDigits:0});
 const money=n=>euros.format(n);
 const startup=business=>business.purchase+business.stock+business.buffer;
 const fresh=(random)=>({day:1,bank:0,log:[],business:null,goal:null,employee:false,inheritanceDay:7+Math.floor(random()*4),inherited:false,letter:false,active:null,offers:[],summary:null});
 function create(storage,random=Math.random){
  try{storage??=globalThis.localStorage;}catch{}
  let state;
  try{state=JSON.parse(storage.getItem(key));}catch{}
  if(!state||!Number.isInteger(state.day))state=fresh(random);
  const persist=()=>{try{storage.setItem(key,JSON.stringify(state));}catch{}};
  function refresh(previous){
   const pool=places.map((_,i)=>i).filter(i=>places[i][1].some(id=>id!==previous));
   state.offers=Array.from({length:4},(_,i)=>{
    const place=pool.splice(Math.floor(random()*pool.length),1)[0];
    const jobs=places[place][1].filter(id=>id!==previous);
    return {place,id:jobs[Math.floor(random()*jobs.length)],level:i===0?0:i===1?1:i===2?2:Math.floor(random()*3)};
   });
  }
  function offers(){
   if(state.summary||state.active)return [];
   if(state.business){
    const id=businesses[state.business].jobs[state.log.length];
    return id?[{id,level:1}]:[];
   }
   return state.offers;
  }
  function start(index){
   const offer=offers()[index];
   if(!offer)return null;
   state.active={...offer,day:state.day};
   persist();
   return state.active;
  }
  function finish(won,quality=0){
   if(!state.active)return false;
   const {id,level}=state.active;
   const amount=state.business?0:pay[level][won?0:1];
   state.log.push({id,won,level,amount,quality:won?Math.max(.7,Math.min(1,quality)):0});
   state.bank+=amount;
   state.active=null;
   if(state.log.length===3){
    if(state.business){
     const b=businesses[state.business],performance=state.log.reduce((n,x)=>n+x.quality,0)/3;
     const revenue=Math.round(b.base+b.capacity*performance);
     const boost=state.employee?Math.round(75*performance):0;
     const wages=state.employee?40:0;
     const net=revenue+boost-b.cost-wages;
     state.bank+=net;
     state.summary={net,revenue,boost,wages,cost:b.cost};
    }else state.summary={net:state.log.reduce((n,x)=>n+x.amount,0)};
   }else if(!state.business)refresh(id);
   persist();
   return true;
  }
  function nextDay(){
   if(!state.summary)return false;
   state.day++;state.log=[];state.summary=null;
   if(!state.business)refresh();
   if(!state.inherited&&state.day>=state.inheritanceDay){
    state.inherited=true;state.letter=true;state.bank+=900;
   }
   persist();return true;
  }
  function goal(id){
   if(state.day<3||state.business||!Object.hasOwn(businesses,id))return false;
   state.goal=id;persist();return true;
  }
  function buy(id){
   if(state.day<3||state.business||state.active||id!==state.goal||!Object.hasOwn(businesses,id))return false;
   const b=businesses[id];
   if(state.bank<startup(b))return false;
   state.bank-=b.purchase+b.stock;
   state.business=id;
   if(!state.summary)state.summary={purchase:true};
   nextDay();return true;
  }
  function employee(){
   if(!state.business||state.log.length||state.summary||state.active||(!state.employee&&state.bank<40))return false;
   state.employee=!state.employee;persist();return true;
  }
  if(state.active)finish(false);
  if(!state.offers.length&&!state.business){refresh();persist();}
  const dismissLetter=()=>{state.letter=false;persist();};
  return {state,offers,start,finish,nextDay,goal,buy,employee,dismissLetter};
 }
 function render(run,page,button,titles){
  const s=run.state,b=businesses[s.business],goal=businesses[s.goal];
  const btn=(action,label,cls='')=>button('campaign-'+action,label,cls);
  const title=id=>titles.find(g=>g[0]===id)?.[1]||id;
  const stats='<div class="campaign-stats"><strong>Dag '+s.day+'</strong><b>'+money(s.bank)+'</b><span>'+s.log.length+'/3 klussen</span></div>';
  if(s.letter)return stats+'<article class="campaign-letter"><h1>Een brief over opa</h1><p>Je krijgt € 900 uit de erfenis van je opa. Het staat nu bij je spaargeld.</p>'+btn('letter','Ga verder','primary')+'</article>';
  if(page==='catalog'&&!b&&s.day>=3)return stats+'<h1>Bedrijfscatalogus</h1>'+Object.entries(businesses).map(([id,item])=>'<article class="campaign-card"><img src="./'+item.art+'" alt=""><div><h2>'+item.name+'</h2><strong>'+money(startup(item))+' startbedrag</strong><small>Aankoop '+money(item.purchase)+' · voorraad '+money(item.stock)+' · buffer '+money(item.buffer)+'</small></div><div class="campaign-actions">'+btn('goal:'+id,s.goal===id?'Gekozen spaardoel':'Kies als spaardoel')+(s.goal===id&&s.bank>=startup(item)?btn('confirm:'+id,'Bedrijf kopen','primary'):'')+'</div></article>').join('')+btn('home','Terug');
  if(page==='districts'&&b)return stats+'<h1>Wijken</h1><p>Je eerste vestiging staat in de startwijk. Dit zijn de opties voor een volgend filiaal.</p>'+districts.map(([name,detail])=>'<article class="campaign-district"><h2>'+name+'</h2><p>'+detail+'</p></article>').join('')+btn('home','Terug');
  if(s.summary){
   const r=s.summary;
   return stats+'<h1>Dagoverzicht</h1><ul class="campaign-log">'+s.log.map(x=>'<li>'+title(x.id)+' <strong>'+(x.won?'Gelukt':'Mislukt')+(b?'':' · '+money(x.amount))+'</strong></li>').join('')+'</ul>'+
    (b?'<dl class="campaign-ledger"><dt>Omzet</dt><dd>'+money(r.revenue)+'</dd><dt>Extra opbrengst personeel</dt><dd>'+money(r.boost)+'</dd><dt>Voorraad en standplaats</dt><dd>−'+money(r.cost)+'</dd><dt>Loon</dt><dd>−'+money(r.wages)+'</dd></dl>':'')+
    '<p><strong>'+money(r.net)+' vandaag</strong></p>'+(!b&&s.day>=3?(goal?'<p>'+goal.name+' · nog '+money(Math.max(0,startup(goal)-s.bank))+'</p>':'')+btn('catalog','Catalogus'):'')+btn('next','Nieuwe dag starten','primary');
  }
  if(b)return stats+'<h1>'+b.name+'</h1><img class="campaign-business" src="./'+b.art+'" alt=""><p>Voorraad en standplaats '+money(b.cost)+' per dag'+(s.employee?' · loon € 40':'')+'</p>'+
   '<div class="campaign-actions">'+(!s.log.length?btn('employee',s.employee?'Medewerker uit dienst':'Medewerker aannemen · € 40/dag'):'')+btn('districts','Bekijk wijken')+'</div>'+
   '<h2>Volgende klus</h2>'+run.offers().map((o,i)=>btn('offer:'+i,title(o.id),'primary')).join('');
  return stats+'<h1>Klussen in de wijk</h1>'+
   (goal?'<p><strong>'+goal.name+'</strong> · '+money(s.bank)+' / '+money(startup(goal))+'</p>':'')+
   (s.day>=3?btn('catalog','Bedrijfscatalogus'): '<p class="campaign-note">Bedrijfscatalogus beschikbaar vanaf dag 3.</p>')+
   '<div class="campaign-map" aria-label="Wijkkaart">'+run.offers().map((o,i)=>'<button data-job="campaign-offer:'+i+'" aria-label="'+title(o.id)+' bij '+places[o.place][0]+'" style="left:'+places[o.place][2]+'%;top:'+places[o.place][3]+'%">'+(i+1)+'</button>').join('')+'</div>'+
   '<div class="campaign-offers">'+run.offers().map((o,i)=>btn('offer:'+i,'<strong>'+(i+1)+'. '+title(o.id)+'</strong><small>'+places[o.place][0]+' · '+difficulty[o.level]+' · '+money(pay[o.level][0])+'</small>')).join('')+'</div>';
 }
 return {create,render,businesses,startup,money,pay,difficulty};
})();
