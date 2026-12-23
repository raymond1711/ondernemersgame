const campaign=(()=>{
 const key='ondernemersgame-campagne-v1';
 const pay=[[75,25],[120,35],[180,50]],difficulty=['Makkelijk','Normaal','Moeilijk'];
 const bonusChances=[[50,20],[30,10],[10,5]];
 const places=[
  ['Bakkerij',['bread','pizza','buying','drive','shelves','stockcheck','display'],73,48],['Café',['coffee','terrace','serve','reservations'],86,57],
  ['Fietsenmaker',['bike','keys','warehouse','returns','display'],94,43],['Winkel',['shelves','clothes','returns','display'],83,43],
  ['Restaurant',['serve','orders','reservations','clean','buying','stockcheck','terrace'],26,60],['Bloemist',['flowers','press','deliver','display'],28,49],
  ['Kiosk',['cash','closing','drive','shelves','stockcheck'],53,50],['Buurtwinkel',['opening','stockcheck','roster','shelves','warehouse','buying','returns','display'],17,53],
  ['Kapper',['salon','clean','haircut','hairdye'],43,46],['Sportschool',['gym','clean'],65,34]
 ];
 const businesses={
  kiosk:{name:'Kiosk',purchase:5050,stock:200,buffer:250,art:'world-kiosk.webp',jobs:['shelves','cash','closing','stockcheck'],cost:155,base:95,capacity:180},
  coffee:{name:'Koffiestand',purchase:5250,stock:200,buffer:250,art:'work-coffee.webp',jobs:['opening','coffee','clean'],cost:165,base:100,capacity:188},
  flowers:{name:'Bloemenkraam',purchase:5150,stock:225,buffer:250,art:'work-flowers.webp',jobs:['opening','flowers','deliver','display'],cost:160,base:90,capacity:185}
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
   let multiplier=1;
   if(won&&!state.business){
    const [double,triple]=bonusChances[level];
    const roll=random()*100;
    multiplier=roll<triple?3:roll<triple+double?2:1;
   }
   const amount=state.business?0:pay[level][won?0:1]*multiplier;
   state.log.push({id,won,level,amount,multiplier,quality:won?Math.max(.7,Math.min(1,quality)):0});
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
  function setName(value){
   const name=String(value).trim().replace(/\s+/g,' ').slice(0,40);
   if(!name)return false;
   state.name=name;
   persist();
   return true;
  }
  return {state,offers,start,finish,nextDay,goal,buy,employee,dismissLetter,setName};
 }
 const safeName=name=>String(name||'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 function render(run,page,button,titles){
  const s=run.state,b=businesses[s.business],goal=businesses[s.goal];
  const btn=(action,label,cls='')=>button('campaign-'+action,label,cls);
  const title=id=>titles.find(g=>g[0]===id)?.[1]||id;
  const stats='<div class="campaign-stats"><strong>Dag '+s.day+'</strong><b>'+money(s.bank)+'</b><span>'+s.log.length+'/3 klussen</span></div>';
  const map=markers=>'<div class="city-panel"><div class="city-controls"><button data-city-control="west">← Woonwijk in aanleg</button><button data-city-control="station">Stationsplein</button></div>'+
   '<div class="city-viewport" tabindex="0" aria-label="Wijkkaart. Veeg naar links of rechts om de wijk te bekijken."><div class="city-world"><img draggable="false" src="./stations-district.webp" alt="">'+markers+'<span class="city-boundary">Woonwijk in aanleg</span></div></div></div>';
  if(page==='letter-preview'||s.letter){
   const preview=page==='letter-preview';
   return '<div class="inheritance-envelope"><article class="inheritance-paper">'+
    (preview?'<small class="inheritance-preview">Voorbeeld</small>':'')+
    '<p class="inheritance-date">Stationswijk</p><h1>Lieve '+safeName(s.name)+',</h1>'+
    '<p>Weet je nog hoe we vroeger samen langs de winkeltjes bij het station liepen? Jij wees altijd aan welke zaak je zelf zou willen hebben. Ik vond het mooi dat je daar toen al zo over nadacht.</p>'+
    '<p>Ik heb € 900 voor je apart gehouden. Gebruik het voor die eerste zaak waar je zo hard voor werkt. Misschien helpt het je om net wat eerder de sleutel in handen te krijgen.</p>'+
    '<p>Loop op je openingsdag nog even naar buiten. Kijk naar je eigen etalage en neem de tijd om ervan te genieten.</p>'+
    '<p class="inheritance-signature">Veel liefs,<br>Opa</p></article>'+
    (preview?button('close-letter-preview','Terug','primary'):btn('letter','Vouw de brief dicht','primary'))+'</div>';
  }
  if(page==='catalog'&&!b&&s.day>=3)return stats+'<h1>Bedrijfscatalogus</h1>'+Object.entries(businesses).map(([id,item])=>'<article class="campaign-card"><img src="./'+item.art+'" alt=""><div><h2>'+item.name+'</h2><strong>'+money(startup(item))+' startbedrag</strong><small>Aankoop '+money(item.purchase)+' · voorraad '+money(item.stock)+' · buffer '+money(item.buffer)+'</small></div><div class="campaign-actions">'+btn('goal:'+id,s.goal===id?'Gekozen spaardoel':'Kies als spaardoel')+(s.goal===id&&s.bank>=startup(item)?btn('confirm:'+id,'Bedrijf kopen','primary'):'')+'</div></article>').join('')+btn('home','Terug');
  if(page==='districts'&&b)return stats+'<h1>Wijken</h1><p>Je eerste vestiging staat in de startwijk. Dit zijn de opties voor een volgend filiaal.</p>'+districts.map(([name,detail])=>'<article class="campaign-district"><h2>'+name+'</h2><p>'+detail+'</p></article>').join('')+btn('home','Terug');
  if(s.summary){
   const r=s.summary;
   return stats+'<h1>Dagoverzicht</h1><ul class="campaign-log">'+s.log.map(x=>'<li>'+title(x.id)+' <strong>'+(x.won?'Gelukt':'Mislukt')+(b?'':' · '+money(x.amount)+(x.multiplier>1?' ('+x.multiplier+'×)':''))+'</strong></li>').join('')+'</ul>'+
    (b?'<dl class="campaign-ledger"><dt>Omzet</dt><dd>'+money(r.revenue)+'</dd><dt>Extra opbrengst personeel</dt><dd>'+money(r.boost)+'</dd><dt>Voorraad en standplaats</dt><dd>−'+money(r.cost)+'</dd><dt>Loon</dt><dd>−'+money(r.wages)+'</dd></dl>':'')+
    '<p><strong>'+money(r.net)+' vandaag</strong></p>'+(!b&&s.day>=3?(goal?'<p>'+goal.name+' · nog '+money(Math.max(0,startup(goal)-s.bank))+'</p>':'')+btn('catalog','Catalogus'):'')+btn('next','Nieuwe dag starten','primary');
  }
  if(b)return stats+'<h1>'+b.name+'</h1><p>Voorraad en standplaats '+money(b.cost)+' per dag'+(s.employee?' · loon € 40':'')+'</p>'+
   '<div class="campaign-actions">'+(!s.log.length?btn('employee',s.employee?'Medewerker uit dienst':'Medewerker aannemen · € 40/dag'):'')+btn('districts','Bekijk wijken')+'</div>'+
   map('<button class="city-pin" data-job="campaign-peek:0" aria-label="Mijn zaak: '+b.name+'" style="left:'+({kiosk:53,coffee:86,flowers:28}[s.business])+'%;top:'+({kiosk:50,coffee:57,flowers:49}[s.business])+'%"><span>Mijn zaak</span></button>');
  return stats+'<h1>Klussen in de wijk</h1>'+
   (goal?'<p><strong>'+goal.name+'</strong> · '+money(s.bank)+' / '+money(startup(goal))+'</p>':'')+
   (s.day>=3?'<div class="campaign-actions">'+btn('catalog','Bedrijfscatalogus')+'</div>':'')+
   map(run.offers().map((o,i)=>'<button class="city-pin" data-job="campaign-peek:'+i+'" aria-label="'+title(o.id)+' bij '+places[o.place][0]+'" style="left:'+places[o.place][2]+'%;top:'+places[o.place][3]+'%"><span>'+places[o.place][0]+'</span></button>').join(''));
 }
 return {create,render,businesses,startup,money,pay,difficulty,bonusChances};
})();
