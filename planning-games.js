const planningGames = (() => {
 const games={
  ...finalWorkdays.games,
  reservations:['Tafelreserveringen plannen','Neem telefonische reserveringen aan of weiger als er geen tafel vrij is.','cafe-seated.webp',45],
  salon:['Kappersafspraken indelen','Plan alle behandelingen van een klant als één aaneengesloten afspraak.','work-gifts.webp',48],
  display:['Etalage inrichten','Onthoud de etalage en plaats de artikelen terug.','planning-display.webp',32],
  stockcheck:['Verse voorraad controleren','Haal verlopen voorraad weg en leg de oudste vooraan.','planning-stock.webp',35],
  opening:['Bedrijf openen','Maak het bedrijf klaar om klanten te ontvangen.','planning-opening.webp',30]
 };
 const categories=[
  ['Fruit',['Appel','Druiven','Banaan','Peer','Sap','Aubergine','Melk','Bloem']],
  ['Bakkerij',['Baguette','Croissant','Broodje','Volkorenbrood','Bloem','Boter','Kaas','Melk']],
  ['Zuivel',['Melk','Yoghurt','Kaas','Boter','Sap','Broodje','Peer','Bloem']],
  ['Groente',['Paprika','Broccoli','Wortels','Aubergine','Bonen','Tomatensaus','Appel','Banaan']]
 ];
 // Hotspots remain invisible; the illustrations and their state changes are the controls.
 const shops=[
  {id:'bakery',name:'Bakkerij',art:'planning-opening.webp',spots:[[0,51,17],[1,21,49],[2,31,66],[4,84,46],[3,66,79],[5,30,34]]},
  {id:'grocery',name:'Buurtwinkel',art:'opening-grocery-v2.webp',spots:[[0,90,20,19,17],[1,91,50,16,15],[2,90,60,18,12],[11,55,56,19,13],[4,15,43,21,40],[3,38,76,23,26]]},
  {id:'coffee',name:'Koffiestand',art:'opening-coffee-v2.webp',spots:[[0,26,21,17,14],[1,7,50,13,15],[2,18,57,19,12],[9,22,31,32,13],[12,29,48,17,15],[4,54,42,22,40],[3,88,73,20,25]]},
  {id:'flowers',name:'Bloemenwinkel',art:'opening-flowers-v2.webp',spots:[[0,89,24,16,16],[1,89,46,16,16],[2,89,60,18,14],[13,54,53,24,19],[6,38,19,17,20],[4,16,38,24,38],[3,10,73,18,24]]},
  {id:'pizza',name:'Pizzeria',art:'opening-pizza-v2.webp',spots:[[0,22,20,20,20],[1,63,46,16,14],[2,40,67,33,8],[8,22,44,28,21],[14,37,59,32,12],[4,83,42,23,39],[3,10,76,19,24]]},
  {id:'gifts',name:'Speelgoedwinkel (oude cadeauwinkel)',art:'opening-gifts-v2.webp',spots:[[0,88,22,17,17],[1,94,49,12,17],[2,20,55,26,12],[15,72,55,25,12],[16,19,42,23,17],[4,44,45,22,42],[3,9,73,18,24]]}
 ];
 const legacyGift=shops.pop();
 shops.push(...[{"id":"toys","name":"Speelgoedwinkel","art":"opening-toys-v3.webp","door":[39.56,24.44,22.22,45.11],"spots":[[0,31.11,13.33,17.33,12.44],[1,14.67,51.33,17.78,12.67],[17,16.67,37.11,26.44,16.0],[18,79.33,40.44,26.89,20.89],[4,50.44,45.11,20.44,40.22],[3,86.44,78.89,16.44,25.33]],"labels":{"17":"Knuffels controleren","18":"Speelgoedrekken controleren"},"color":"#537767","mask":"inset(0)"},{"id":"kiosk","name":"Kiosk","art":"opening-kiosk-v3.webp","door":[75.56,26.89,19.56,50.0],"spots":[[0,48.89,18.89,17.78,14.44],[1,57.78,53.33,16.44,14.22],[17,56.44,38.89,18.67,14.67],[18,20.89,76.89,21.56,22.22],[4,85.56,51.11,16.67,45.56],[3,90.22,76.67,18.22,26.67]],"labels":{"17":"Snacks controleren","18":"Kranten klaarzetten"},"color":"#844b40","mask":"polygon(0 0,100% 0,100% 72%,65% 72%,45% 100%,0 100%)"},{"id":"flowerstall","name":"Bloemenkraam","art":"opening-flowerstall-v3.webp","door":[7.56,25.11,24.22,45.33],"spots":[[0,57.78,17.33,17.78,14.44],[17,66.44,37.33,25.56,20.22],[1,92.0,48.44,12.89,14.67],[18,60.67,59.56,31.11,14.22],[4,19.78,44.67,22.44,39.11],[3,10.67,76.0,17.78,25.56]],"labels":{"17":"Bloemen controleren","18":"Boeketten klaarleggen"},"color":"#567259","mask":"polygon(0 0,100% 0,100% 100%,57% 100%,48% 72%,0 72%)"},{"id":"cafe","name":"Café","art":"opening-cafe-v3.webp","door":[37.33,27.33,20.0,44.67],"spots":[[0,46.0,12.89,24.0,14.67],[1,67.56,42.89,15.11,13.56],[17,83.56,46.22,24.0,17.56],[18,19.56,67.78,27.56,17.78],[4,47.33,50.0,18.22,40.44],[3,89.56,78.89,18.0,26.67]],"labels":{"17":"Koffiemachine opwarmen","18":"Tafels controleren"},"color":"#4e694b","mask":"inset(0)"},{"id":"bike","name":"Fietsenmaker","art":"opening-bike-v3.webp","door":[72.89,23.33,20.0,48.22],"spots":[[0,38.89,10.67,18.44,13.33],[17,21.33,29.78,26.44,16.0],[18,38.89,54.44,27.33,23.33],[1,64.67,45.78,14.22,12.89],[4,82.89,45.78,18.22,42.22],[3,90.0,79.11,17.78,26.89]],"labels":{"17":"Gereedschap controleren","18":"Reparatiestandaard klaarzetten"},"color":"#536779","mask":"polygon(0 0,100% 0,100% 76%,72% 76%,58% 100%,0 100%)"},{"id":"clothing","name":"Kledingwinkel","art":"opening-clothing-v3.webp","door":[11.11,21.11,22.44,47.78],"spots":[[0,58.89,12.0,16.67,16.0],[1,78.89,51.56,19.56,13.33],[17,43.56,48.67,12.67,25.11],[18,83.33,30.0,20.0,14.22],[4,22.22,42.44,22.22,44.44],[3,85.56,78.44,20.67,26.44]],"labels":{"17":"Mannequin controleren","18":"Kledingrekken controleren"},"color":"#607264","mask":"inset(0)"},{"id":"restaurant","name":"Restaurant","art":"opening-restaurant-v3.webp","door":[68.67,24.89,23.56,44.22],"spots":[[0,48.0,12.67,28.67,16.67],[17,43.56,36.67,32.0,16.67],[18,22.0,62.89,33.33,18.44],[4,80.0,44.0,22.22,36.22],[3,90.89,69.33,15.33,23.33]],"labels":{"17":"Keuken voorbereiden","18":"Tafels controleren"},"color":"#795345","mask":"polygon(0 0,100% 0,100% 72%,76% 72%,65% 100%,0 100%)"},{"id":"salon","name":"Kapsalon","art":"opening-salon-v3.webp","door":[34.22,22.44,20.67,42.22],"spots":[[0,55.11,11.78,26.0,14.44],[17,19.11,41.78,17.11,17.78],[18,65.11,71.78,14.22,22.22],[1,86.44,48.0,14.89,12.22],[4,44.67,42.22,19.56,38.89],[3,86.67,81.56,16.89,24.0]],"labels":{"17":"Föhns controleren","18":"Handdoeken klaarzetten"},"color":"#70596c","mask":"inset(0)"},{"id":"gym","name":"Sportschool","art":"opening-gym-v3.webp","door":[4.22,21.56,12.0,43.56],"spots":[[0,39.56,8.44,18.0,13.78],[17,36.44,41.78,19.56,16.67],[18,81.33,44.22,26.44,18.22],[1,82.0,59.56,14.89,14.44],[4,10.0,42.22,10.67,38.89],[3,9.33,76.0,17.78,23.33]],"labels":{"17":"Gewichten controleren","18":"Fitnessapparaten starten"},"color":"#475c67","mask":"polygon(0 0,100% 11%,100% 92%,0 100%)"},{"id":"hardware","name":"IJzerwarenwinkel","art":"opening-hardware-v3.webp","door":[70.89,23.11,22.44,48.89],"spots":[[0,19.33,16.89,17.78,14.67],[1,16.44,54.89,20.22,13.56],[17,12.44,39.33,20.67,16.89],[18,57.11,52.67,17.56,12.44],[4,80.0,44.89,20.44,42.22],[3,90.67,75.56,16.44,24.0]],"labels":{"17":"Schroevenbakken controleren","18":"Werkbank klaarzetten"},"color":"#616c50","mask":"polygon(0 0,100% 0,100% 78%,70% 78%,55% 100%,0 100%)"},{"id":"press","name":"Drukkerij","art":"opening-press-v3.webp","door":[5.56,23.11,23.56,46.67],"spots":[[0,49.56,16.0,16.89,14.22],[17,90.67,50.44,16.89,15.11],[18,50.89,47.11,29.56,28.0],[19,36.89,64.44,21.11,11.56],[4,16.67,42.67,19.33,38.22],[3,9.56,76.0,17.78,24.67]],"labels":{"17":"Computer starten","18":"Drukpers controleren","19":"Papier klaarzetten"},"color":"#6a6878","mask":"polygon(0 0,100% 0,100% 100%,62% 100%,51% 80%,0 80%)"},{"id":"fastfood","name":"Fastfoodrestaurant","art":"opening-fastfood-v3.webp","door":[66.44,23.11,22.0,46.44],"spots":[[0,16.22,15.78,18.0,13.78],[1,11.56,48.67,18.44,13.11],[17,29.33,40.0,26.44,14.0],[18,18.0,70.67,32.22,18.22],[4,77.11,43.78,19.78,39.11],[3,89.56,71.11,18.22,24.67]],"labels":{"17":"Keukenapparatuur starten","18":"Ingrediënten controleren"},"color":"#805547","mask":"polygon(0 0,100% 0,100% 72%,81% 72%,64% 100%,0 100%)"},{"id":"supermarket","name":"Supermarkt","art":"opening-supermarket-v3.webp","door":[18.89,24.22,17.56,38.67],"spots":[[0,39.78,14.44,17.78,12.89],[1,87.11,50.22,17.56,14.22],[17,7.56,45.56,14.22,28.89],[18,51.78,46.22,19.33,18.22],[4,27.33,43.33,15.56,36.0],[3,53.11,69.11,17.56,23.11]],"labels":{"17":"Koelvitrine controleren","18":"Groente en fruit controleren"},"color":"#54694d","mask":"inset(0)"},{"id":"delivery","name":"Bezorgbedrijf","art":"opening-delivery-v3.webp","door":[51.11,26.44,31.11,40.67],"spots":[[0,32.44,15.33,19.56,12.89],[17,14.0,52.89,16.89,14.44],[18,18.0,78.0,25.11,19.11],[19,38.0,54.44,14.44,12.44],[4,66.67,45.11,29.11,35.56]],"labels":{"17":"Planningcomputer starten","18":"Pakketten klaarzetten","19":"Labelprinter starten"},"color":"#65727a","mask":"inset(0)"},{"id":"electronics","name":"Elektronicawinkel","art":"opening-electronics-v3.webp","door":[74.22,27.78,19.78,41.56],"spots":[[0,52.67,17.78,30.89,11.56],[1,12.67,52.22,17.11,13.78],[17,39.11,30.89,36.22,14.67],[18,47.56,61.78,32.22,13.33],[4,83.78,46.89,17.56,37.33],[3,89.33,76.67,18.22,23.56]],"labels":{"17":"Schermen aanzetten","18":"Demoapparaten controleren"},"color":"#5c5966","mask":"polygon(0 0,100% 0,100% 86%,70% 86%,57% 100%,0 100%)"}]);
 const allShops=[...shops,legacyGift];
 const openingChoices=shops.map(({id,name,art})=>({id,name,art}));
 if(typeof Image!=='undefined')for(const {art} of allShops){const preload=new Image();preload.src='./'+art;}
 const stockStep={grocery:11,coffee:9,flowers:13,pizza:14,gifts:15};
 const stockContents={
  grocery:art=>['Appel','Peer','Paprika','Appel'].map(name=>art(name)).join(''),
  coffee:()=>'<i class="opening-cup"></i>'.repeat(3),
  flowers:()=>[0,1,2].map(n=>'<i class="opening-flower" style="--sprite-x:'+n*100/3+'%"></i>').join(''),
  pizza:art=>['Bloem','Paprika','Tomatensaus','Kaas'].map(name=>art(name)).join(''),
  gifts:()=>'<i class="opening-gift"></i>'.repeat(3)
 };
 const tables=[2,4,6], times=['12:00','12:30','13:00','13:30','14:00','14:30'];
 const operations=['Licht aan','Kassa starten','Werkplek controleren','Stoepbord buiten zetten','Rolluik openen','Brood aanvullen','Plant water geven','Prijskaartje klaarzetten','Oven opwarmen','Kopjes klaarzetten','Koeling aanzetten','Schap aanvullen','Machine opwarmen','Vazen vullen','Ingrediënten klaarzetten','Cadeaus uitstallen','Inpakpapier klaarleggen'];
 const guestNames=['De Vries','Jansen','Bakker','Visser','Smit','Meijer','De Boer','Mulder','Bos','Van Dijk'];
 const firstNames=['Lotte','Milan','Sofie','Daan','Emma','Lucas','Nora','Finn','Yara','Jesse'];
 const salonStaff=['Alex','Bo'];
 const win=note=>({done:true,note});
 const feedback=note=>({note});
 const has=id=>Object.hasOwn(games,id);
 function start(job){
  if(finalWorkdays.shows(job.id))return finalWorkdays.start(job);
  const v=job.variant, stage=job.stage||0;
  switch(job.id){
   case 'reservations':{
    // At least two requests compete for the same six-seat table; calls must be handled in arrival order.
    const start=v%2, late=3+(v%2);
    const groups=[[6,start,2+(v%3===0?1:0)],[6,start+1,2],[4,start,2],[2,start,2],[2,start+1,1],[4,late,2],[6,late,2],[2,5,1]];
    if(v%2)[groups[2],groups[3]]=[groups[3],groups[2]];
    if(v%3===1)[groups[5],groups[6]]=[groups[6],groups[5]];
    job.work={groups,names:groups.map((_,i)=>guestNames[(v+i)%guestNames.length]),assigned:new Map(),refused:new Set(),selected:0};break;
   }
   case 'salon':{
    const customer=i=>firstNames[(v+i*3)%firstNames.length];
    const treatment=(i,parts,staff)=>({name:customer(i),parts,duration:parts.reduce((n,[,d])=>n+d,0),staff});
    const tasks=shuffle([
     treatment(0,[['Kleur aanbrengen',1],['Inwerken',2],['Uitspoelen',1]]),
     treatment(1,[['Wassen',1],['Knippen',1]]),
     treatment(2,v%2?[['Knippen',1],['Föhnen',1]]:[['Föhnen',1]]),
     treatment(3,v%3?[['Wassen',1],['Föhnen',1]]:[['Knippen',2]]),
     treatment(4,[['Knippen',1],['Föhnen',1]],stage?1:0)
    ]);
    job.work={tasks,slots:8,assigned:new Map(),selected:0};break;
   }
   case 'display':{
    const [category,products]=categories[v%categories.length];
    const main=products.slice(0,4),extra=products.slice(4);
    const pattern=shuffle([...main,main[(v+1)%4],main[(v+3)%4]]).map(name=>products.indexOf(name));
    job.work={category,products,pattern,options:shuffle([...main,...extra]).map(name=>products.indexOf(name)),placed:Array(6).fill(null),selected:null,previewDone:false};
    break;
   }
   case 'stockcheck':{
    job.work=stockcheckVariants.prepare(job.stockcheckShop||'kiosk',v,stage);
    break;
   }
   case 'opening':{
    const shop=allShops.find(s=>s.id===job.openingShop)||allShops[(job.baseVariant===shops.length?shops.length:(job.baseVariant+stage*5)%shops.length)];
    const spots=shop.spots;
    job.work={shop:shop.name,shopId:shop.id,art:shop.art,spots,door:shop.door,doorMask:shop.mask,shutterColor:shop.color,labels:shop.labels||{},order:spots.map(([i])=>i),completed:[]};break;
   }
  }
 }
 const openingLabel=(w,i)=>w.labels?.[i]||operations[i];
 const salonTime=t=>String(9+Math.floor(t/4)).padStart(2,'0')+':'+String(t%4*15).padStart(2,'0');
 const months=new Intl.DateTimeFormat('nl-NL',{month:'long'});
 const days=new Intl.DateTimeFormat('nl-NL',{weekday:'long'});
 const dateLabel=new Intl.DateTimeFormat('nl-NL',{day:'numeric',month:'short'});
 const labelDate=(today,offset)=>dateLabel.format(new Date(today.getFullYear(),today.getMonth(),today.getDate()+offset));
 function render(j,button,art){
  if(finalWorkdays.shows(j.id))return finalWorkdays.render(j,button,art);
  const w=j.work,{products}=w;
  const btn=(cmd,visual,label,pressed=false,disabled=false)=>button(cmd,visual,label,'work-secondary planning-button','aria-pressed="'+pressed+'" '+(disabled?'disabled':''));
  const ink=(text,isLatest)=>'<span class="book-ink '+(isLatest&&Date.now()-w.lastWriteAt<750?'writing':'')+'"><span>'+text+'</span><i aria-hidden="true"></i></span>';
  const check=(cmd,label)=>button(cmd,label,label,'primary');
  const book=(caption,inbox,schedule)=>'<div class="appointment-book"><div class="book-inbox"><h2>'+caption+'</h2>'+inbox+'</div><div class="book-page"><h2>'+(j.id==='reservations'?'Reserveringsboek':'Afsprakenboek')+'</h2>'+schedule+(j.id==='salon'&&w.assigned.size&&!j.ended?check('plan-undo','Laatste afspraak terug'):'')+'</div></div>';
  const grid=(content,cols)=>'<div class="planning-grid" style="--planning-cols:'+cols+'">'+content+'</div>';
  switch(j.id){
   case 'reservations':{
    const current=w.groups[w.selected];
    const endTime=n=>times[n]||'15:00';
    const groups=current?'<div class="reservation-call"><strong>☎ '+w.names[w.selected]+' belt</strong><p>Goedemiddag, kan ik voor '+current[0]+' personen reserveren van '+times[current[1]]+' tot '+endTime(current[1]+current[2])+'?</p><small>Gesprek '+(w.selected+1)+'/'+w.groups.length+' · '+w.assigned.size+' aangenomen · '+w.refused.size+' geweigerd</small></div>':'Alle telefoongesprekken afgehandeld';
    const schedule=times.map((label,slot)=>'<strong>'+label+'</strong>'+tables.map((size,table)=>{
     const entry=[...w.assigned].find(([party,where])=>where===table&&slot>=w.groups[party][1]&&slot<w.groups[party][1]+w.groups[party][2]);
     const atStart=entry&&slot===w.groups[entry[0]][1];
     const note=entry?(atStart?ink(w.names[entry[0]]+' · '+w.groups[entry[0]][0]+'p',entry[0]===w.lastWritten):'<span class="book-continuation" aria-label="Bezet door vorige afspraak"></span>'):'—';
     return btn('assign-table:'+table,note,'Tafel voor '+size+' personen om '+label,false,Boolean(entry)||slot!==current?.[1]);
    }).join('')).join('');
    return book('Telefonische reserveringen',groups,grid('<strong>Tijd</strong>'+tables.map(size=>'<strong>Tafel · '+size+' p</strong>').join('')+schedule,4))+(current?'<div class="reservation-actions">'+check('refuse-table','Reservering weigeren')+'</div>':'');
   }
   case 'salon':{
    const task=w.tasks[w.selected];
    const tasks=task?'<strong>'+task.name+'</strong><ul class="salon-treatments">'+task.parts.map(([label,d])=>'<li>'+label+' · '+d*15+' min</li>').join('')+'</ul><small>Totaal '+task.duration*15+' min'+(task.staff===undefined?'':' · Bij '+salonStaff[task.staff])+'</small>':'Alle afspraken staan in het boek';
    const schedule=Array.from({length:w.slots},(_,t)=>'<strong>'+salonTime(t)+'</strong>'+salonStaff.map((employee,s)=>{
     const entry=[...w.assigned].find(([n,where])=>where.staff===s&&t>=where.time&&t<where.time+w.tasks[n].duration);
     let note='—';
     if(entry){
      const offset=t-entry[1].time,appt=w.tasks[entry[0]];
      let cursor=0;
      const part=appt.parts.find(([,d])=>{const match=offset>=cursor&&offset<cursor+d;cursor+=d;return match;});
      note='<span class="salon-booked"><strong>'+appt.name+'</strong><small>'+part[0]+'</small></span>';
     }
     return '<div class="salon-column salon-'+s+'">'+btn('assign-salon:'+(s*w.slots+t),note,employee+' om '+salonTime(t),false,Boolean(entry))+'</div>';
    }).join('')).join('');
    return '<p>Plan de hele afspraak in één keer bij dezelfde kapper. De behandelingen volgen elkaar op, inclusief eventuele inwerktijd.</p>'+book('Binnengekomen kappersafspraken',tasks,grid('<strong>Tijd</strong><strong>Alex</strong><strong>Bo</strong>'+schedule,3));
   }
   case 'display':{
    const values=w.previewDone?w.placed:w.pattern;
    const shelf=values.map((p,i)=>'<button data-job="work:display-place:'+i+'" data-display-drop="'+i+'" aria-label="Etalagevak '+(i+1)+(p===null?' leeg':', '+products[p])+'" '+(w.previewDone?'':'disabled')+'>'+(p===null?'':art(products[p]))+'</button>').join('');
    const tray=w.options.map(i=>{const p=products[i];return '<button data-job="work:display-pick:'+i+'" data-display-product="'+i+'" aria-pressed="'+(w.selected===i)+'" aria-label="'+p+'">'+art(p)+'<span>'+p+'</span></button>';}).join('');
    return '<p><strong>'+w.category+'</strong> · '+(w.previewDone?'Sleep de producten naar hun plek in de etalage.':'Onthoud deze etalage.')+'</p><div class="display-window">'+shelf+'</div>'+
     (w.previewDone?'<div class="display-tray">'+tray+'</div>'+check('display-check','Controleer de etalage'):'');
   }
   case 'stockcheck':{
    const calendar='<div class="stock-calendar stockcheck-today" aria-label="Vandaag: '+labelDate(w.today,0)+'"><span>Vandaag</span><strong>'+labelDate(w.today,0)+'</strong></div>';
    const item=name=>stockcheckVariants.item(name,art);
    const items=w.dates.map((day,i)=>{
     if(w.phase==='sort'&&(w.discarded.has(i)||w.ordered.includes(i)))return '';
     return button('stock-item:'+i,item(products[i])+'<span class="stock-date">'+labelDate(w.today,day)+'</span>',products[i]+' · '+labelDate(w.today,day),'stockcheck-product',
      'aria-pressed="'+w.discarded.has(i)+'" style="'+stockcheckVariants.placement(w.shop,i,products[i])+'"');
    });
    const sorting=w.phase==='sort';
    return '<div class="stockcheck-play" data-phase="'+w.phase+'"><div class="stockcheck-heading"><strong>'+w.category+'</strong>'+calendar+'</div>'+
     '<p class="stockcheck-instruction">'+(sorting?'Tik per productsoort van oud naar nieuw.':'Tik op producten met een datum vóór vandaag.')+'</p>'+
     '<div class="stockcheck-stage"><div class="stockcheck-room" aria-label="Voorraad '+w.category+'" style="--stock-room:url('+stockcheckVariants.art(w.shop)+')">'+items.join('')+'</div></div>'+
     (sorting?'<div class="stock-front" aria-label="Vooraan in het schap">'+(w.ordered.length?w.ordered.map(i=>'<span>'+item(products[i])+'<small>'+labelDate(w.today,w.dates[i])+'</small></span>').join(''):'<small class="stock-front-empty">Vooraan in het schap</small>')+'</div>':'')+
     '<div class="stockcheck-actions">'+(sorting?button('stock-undo','Laatste terug','Laatste terug','work-secondary')+check('stock-check','Controleer de volgorde'):check('stock-sort','Controleer afvoer'))+'</div></div>';
   }
   case 'opening':{
    const complete=w.completed.length===w.order.length;
    const isBakery=w.shopId==='bakery', opened=w.completed.includes(4);
    const openingNow=opened&&w.lastStep===4&&Date.now()-w.lastStepAt<750;
    const stocked=w.completed.includes(stockStep[w.shopId]);
    const restockNow=stocked&&w.lastStep===stockStep[w.shopId]&&Date.now()-w.lastStepAt<750;
    return '<p><strong>'+w.shop+'</strong> · '+(complete?'Klaar voor de eerste klant!':w.completed.length+'/'+w.order.length+' klaar · Tik op de voorwerpen in de winkel.')+'</p>'+
     '<div class="opening-new-scene interactive-shop shop-'+w.shopId+'" style="--shop-photo:url(./'+w.art+');'+(w.door?['--door-x','--door-y','--door-w','--door-h'].map((key,i)=>key+':'+w.door[i]+'%').join(';')+';--door-mask:'+(w.doorMask||'inset(0)')+';--shutter-color:'+w.shutterColor:'')+'">'+
     (isBakery?(opened?'<i class="shop-door'+(openingNow?' rolling-open':'')+'" aria-hidden="true"></i>':'')+
       (w.completed.includes(5)?'':'<i class="shop-empty-bread" aria-hidden="true"></i>'):
       '<div class="shop-shutter-mask '+(opened?'shutter-open ':'')+(openingNow?'rolling-open':'')+'" aria-hidden="true"><i class="shop-shutter"></i><i class="shop-shutter-box"></i></div>'+
       (stocked?'<div class="shop-restock'+(restockNow?' restock-now':'')+'" aria-hidden="true">'+stockContents[w.shopId](art)+'</div>':''))+
     (w.completed.includes(0)?'':'<i class="shop-dim" aria-hidden="true"></i>')+
     w.spots.map(([i,x,y,width=22,height=18])=>{
      const done=w.completed.includes(i);
      return button('opening-step:'+i,'',openingLabel(w,i),'shop-object',
       'style="--spot-x:'+x+'%;--spot-y:'+y+'%;--spot-w:'+width+'%;--spot-h:'+height+'%" '+(done?'disabled':''));
     }).join('')+'</div><ol class="opening-list ordered-opening-steps" aria-label="Stappen in volgorde">'+w.order.map((i,n)=>
      '<li class="'+(n<w.completed.length?'opening-done':n===w.completed.length?'opening-current':'')+'"'+(n===w.completed.length?' aria-current="step"':'')+'>'+openingLabel(w,i)+'</li>').join('')+'</ol>';


   }
  }
 }
 const overlaps=(a,len,b,other)=>a<b+other&&b<a+len;
 const tableFits=(w,table)=>{
  const group=w.groups[w.selected];if(!group||tables[table]===undefined)return false;
  const [size,from,duration]=group;
  return tables[table]>=size&&from+duration<=times.length&&![...w.assigned].some(([n,where])=>where===table&&overlaps(from,duration,w.groups[n][1],w.groups[n][2]));
 };
 const nextCall=w=>++w.selected===w.groups.length?win('Alle reserveringen correct afgehandeld. '+w.assigned.size+' aangenomen, '+w.refused.size+' geweigerd.'):null;
 const next=w=>{w.selected=[...Array(w.groups?.length??w.tasks.length).keys()].find(i=>!w.assigned.has(i));};
 function action(j,command,i){
  if(finalWorkdays.shows(j.id))return finalWorkdays.action(j,command,i);
  const w=j.work;
  switch(command){
   case 'plan-undo':{
    const last=[...w.assigned.keys()].at(-1);if(last!==undefined){w.assigned.delete(last);w.selected=last;}break;
   }
   case 'plan-select':if(j.id==='reservations'||!w.assigned.has(i))w.selected=i;break;
   case 'assign-table':{
    if(!w.groups[w.selected])break;
    if(!tableFits(w,i))return feedback('Deze tafel is te klein of gedurende de reservering bezet.');
    w.lastWritten=w.selected;w.lastWriteAt=Date.now();
    w.assigned.set(w.selected,i);
    return nextCall(w)||feedback('Reservering genoteerd. Volgende klant belt.');
   }
   case 'refuse-table':
    if(!w.groups[w.selected])break;
    if(tables.some((_,table)=>tableFits(w,table)))return feedback('Er is nog een passende tafel vrij. Kijk nog eens.');
    w.refused.add(w.selected);
    return nextCall(w)||feedback('Terecht geweigerd: er is geen passende tafel vrij.');
   case 'assign-salon':{
    const task=w.tasks[w.selected];if(!task)break;
    const staff=Math.floor(i/w.slots),time=i%w.slots;
    if(task.staff!==undefined&&task.staff!==staff)return feedback('Deze klant heeft een specifieke medewerker gevraagd.');
    if(!salonStaff[staff]||time<0||time+task.duration>w.slots)return feedback('Die behandeling past hier niet meer.');
    if([...w.assigned].some(([n,when])=>when.staff===staff&&overlaps(time,task.duration,when.time,w.tasks[n].duration)))return feedback('Deze medewerker is dan bezet.');
    w.lastWritten=w.selected;w.lastWriteAt=Date.now();
    w.assigned.set(w.selected,{staff,time});
    if(w.assigned.size===w.tasks.length)return win('Alle kappersafspraken staan in de agenda.');
    next(w);break;
   }
   case 'display-pick':if(w.previewDone)w.selected=i;break;
   case 'display-place':if(w.previewDone&&w.selected!==null)w.placed[i]=w.selected;break;
   case 'display-check':return w.placed.every((n,k)=>n===w.pattern[k])?win('De etalage is klaar.'):feedback('De etalage klopt nog niet helemaal.');
   case 'stock-item':
    if(w.phase==='check'){if(w.discarded.has(i))w.discarded.delete(i);else w.discarded.add(i);}
    else if(!w.discarded.has(i)&&!w.ordered.includes(i))w.ordered.push(i);
    break;
   case 'stock-sort':
    if(!w.dates.every((day,k)=>w.discarded.has(k)===(day<0)))return feedback('Vergelijk de datums met vandaag op de kalender.');
    w.phase='sort';break;
   case 'stock-undo':w.ordered.pop();break;
   case 'stock-check':
    return w.ordered.length===w.dates.length-w.discarded.size&&w.ordered.every((n,k)=>{if(!k)return true;const prior=w.ordered[k-1];return w.products[n]===w.products[prior]?w.dates[n]>=w.dates[prior]:!w.ordered.slice(0,k).some(i=>w.products[i]===w.products[n]);})?win('De voorraad staat op datum.'):feedback('Houd dezelfde producten bij elkaar en sorteer per soort van oud naar nieuw.');
   case 'opening-step':
    if(!w.order.includes(i)||w.completed.includes(i))return feedback('Deze handeling is nu niet nodig.');
    if(i!==w.order[w.completed.length])return feedback('Volgende stap: '+openingLabel(w,w.order[w.completed.length])+'.');
    w.completed.push(i);w.lastStep=i;w.lastStepAt=Date.now();
    if(w.completed.length===w.order.length)return win('Het bedrijf is open.');
    break;
  }
  return {};
 }
 return {games,has,start,render,action,openingChoices,openingCount:shops.length};
})();
