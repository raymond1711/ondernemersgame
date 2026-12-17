const planningGames = (() => {
 const games={
  ...finalWorkdays.games,
  reservations:['Tafelreserveringen plannen','Geef elke groep een tafel die groot genoeg en vrij is.','cafe-seated.webp',45],
  salon:['Kappersafspraken indelen','Plan de behandelingen en gebruik de inwerktijd slim.','work-gifts.webp',48],
  display:['Etalage inrichten','Onthoud de etalage en plaats de artikelen terug.','planning-display.webp',32],
  stockcheck:['Verse voorraad controleren','Haal verlopen voorraad weg en leg de oudste vooraan.','planning-stock.webp',35],
  opening:['Winkel openen','Maak de winkel klaar om klanten te ontvangen.','planning-opening.webp',30]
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
  {id:'coffee',name:'Koffiezaak',art:'opening-coffee-v2.webp',spots:[[0,26,21,17,14],[1,7,50,13,15],[2,18,57,19,12],[9,22,31,32,13],[12,29,48,17,15],[4,54,42,22,40],[3,88,73,20,25]]},
  {id:'flowers',name:'Bloemenzaak',art:'opening-flowers-v2.webp',spots:[[0,89,24,16,16],[1,89,46,16,16],[2,89,60,18,14],[13,54,53,24,19],[6,38,19,17,20],[4,16,38,24,38],[3,10,73,18,24]]},
  {id:'pizza',name:'Pizzeria',art:'opening-pizza-v2.webp',spots:[[0,22,20,20,20],[1,63,46,16,14],[2,40,67,33,8],[8,22,44,28,21],[14,37,59,32,12],[4,83,42,23,39],[3,10,76,19,24]]},
  {id:'gifts',name:'Cadeauwinkel',art:'opening-gifts-v2.webp',spots:[[0,88,22,17,17],[1,94,49,12,17],[2,20,55,26,12],[15,72,55,25,12],[16,19,42,23,17],[4,44,45,22,42],[3,9,73,18,24]]}
 ];
 if(typeof Image!=='undefined')for(const {art} of shops){const preload=new Image();preload.src='./'+art;}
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
 const win=note=>({done:true,note});
 const feedback=note=>({note});
 const has=id=>Object.hasOwn(games,id);
 function start(job){
  if(finalWorkdays.shows(job.id))return finalWorkdays.start(job);
  const v=job.variant, stage=job.stage||0;
  switch(job.id){
   case 'reservations':job.work={groups:shuffle([[2,v%2,2],[4,v%2,2],[6,(v>>1)%2,2],[2,3,2],[4,3,2],[6,4,2],[2,5,1]]),names:Array.from({length:7},(_,i)=>guestNames[(v+i)%guestNames.length]),assigned:new Map(),selected:0};break;
   case 'salon':{
    const customer=i=>guestNames[(v+i*3)%guestNames.length];
    const treatment=(i,service,duration,staff)=>({label:customer(i)+' · '+service,duration,staff});
    const tasks=[{...treatment(0,'Kleur aanbrengen',1),kind:'colour'}];
    const other=shuffle([
     treatment(1,v%2?'Knippen':'Föhnen',v%2?2:1),
     treatment(2,v%3?'Pony bijwerken':'Wassen en föhnen',v%3?1:2),
     treatment(3,v%2?'Wassen en föhnen':'Knippen',2),
     treatment(4,v%3?'Föhnen':'Baard trimmen',1,stage?1:0)
    ]);
    const rinse={...treatment(0,'Uitspoelen',1+v%2),kind:'rinse'};
    other.splice(1+v%3,0,rinse);
    job.work={tasks:[...tasks,...other],slots:6,assigned:new Map(),selected:0};break;
   }
   case 'display':{
    const [category,products]=categories[v%categories.length];
    const main=products.slice(0,4),extra=products.slice(4);
    const pattern=shuffle([...main,main[(v+1)%4],main[(v+3)%4]]).map(name=>products.indexOf(name));
    job.work={category,products,pattern,options:shuffle([...main,...extra]).map(name=>products.indexOf(name)),placed:Array(6).fill(null),selected:null,previewDone:false};
    break;
   }
   case 'stockcheck':{
    const offsets=stage?[-2,-1,0,0,1,2]:[-3,-1,0,2,4,6],today=new Date();
    const [category,products]=categories[v%categories.length];
    const dates=Array.from({length:9},(_,i)=>offsets[(v+i*5+Math.floor(i/3))%6]);
    job.work={category,products:dates.map((_,i)=>products[(v+Math.floor(i/3))%4]),today,dates,discarded:new Set(),ordered:[],phase:'check'};
    break;
   }
   case 'opening':{
    const shop=shops[(job.baseVariant+stage*5)%shops.length];
    job.work={shop:shop.name,shopId:shop.id,art:shop.art,spots:shop.spots,order:shop.spots.map(([i])=>i),completed:[]};break;
   }
  }
 }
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
  const book=(caption,inbox,schedule)=>'<div class="appointment-book"><div class="book-inbox"><h2>'+caption+'</h2>'+inbox+'</div><div class="book-page"><h2>'+(j.id==='reservations'?'Reserveringsboek':'Afsprakenboek')+'</h2>'+schedule+(w.assigned.size&&!j.ended?check('plan-undo','Laatste terug'):'')+'</div></div>';
  const grid=(content,cols)=>'<div class="planning-grid" style="--planning-cols:'+cols+'">'+content+'</div>';
  switch(j.id){
   case 'reservations':{
    const current=w.groups[w.selected];
    const groups=current?'<strong>'+w.names[w.selected]+' · '+current[0]+' gasten</strong> · '+times[current[1]]+' · '+current[2]*30+' min':'Alle gasten staan in het boek';
    const schedule=times.map((label,slot)=>'<strong>'+label+'</strong>'+tables.map((size,table)=>{
     const entry=[...w.assigned].find(([party,where])=>where===table&&slot>=w.groups[party][1]&&slot<w.groups[party][1]+w.groups[party][2]);
     const atStart=entry&&slot===w.groups[entry[0]][1];
     const note=entry?(atStart?ink(w.names[entry[0]]+' · '+w.groups[entry[0]][0]+'p',entry[0]===w.lastWritten):'<span class="book-continuation" aria-label="Bezet door vorige afspraak"></span>'):'—';
     return btn('assign-table:'+table,note,'Tafel voor '+size+' personen om '+label,false,(Boolean(entry)&&entry[0]!==w.selected)||slot!==w.groups[w.selected]?.[1]);
    }).join('')).join('');
    return book('Binnengekomen reserveringen',groups,grid('<strong>Tijd</strong>'+tables.map(size=>'<strong>Tafel · '+size+' p</strong>').join('')+schedule,4));
   }
   case 'salon':{
    const task=w.tasks[w.selected];
    const tasks=task?'<strong>'+task.label+'</strong> · '+task.duration*15+' min'+(task.staff===undefined?'':' · '+(task.staff===0?'Alex':'Bo')):'Alle afspraken staan in het boek';
    const staff=['Alex','Bo'];
    const schedule=['09:00','09:15','09:30','09:45','10:00','10:15'].map((label,t)=>'<strong>'+label+'</strong>'+staff.map((employee,s)=>{
     const entry=[...w.assigned].find(([task,where])=>where.staff===s&&t>=where.time&&t<where.time+w.tasks[task].duration);
     const note=entry?(t===entry[1].time?ink(w.tasks[entry[0]].label,entry[0]===w.lastWritten):'<span class="book-continuation" aria-label="Bezet door vorige afspraak"></span>'):'—';
     return '<div class="salon-column salon-'+s+'">'+btn('assign-salon:'+(s*w.slots+t),note,employee+' om '+label,false,Boolean(entry))+'</div>';
    }).join('')).join('');
    return '<p>Plan de uitspoelbeurt pas nadat de kleur 30 minuten heeft ingewerkt. In die tijd kunnen medewerkers anderen helpen.</p>'+book('Binnengekomen kappersafspraken',tasks,grid('<strong>Tijd</strong><strong>Alex</strong><strong>Bo</strong>'+schedule,3));
   }
   case 'display':{
    const values=w.previewDone?w.placed:w.pattern;
    const shelf=values.map((p,i)=>'<button data-job="work:display-place:'+i+'" data-display-drop="'+i+'" aria-label="Etalagevak '+(i+1)+(p===null?' leeg':', '+products[p])+'" '+(w.previewDone?'':'disabled')+'>'+(p===null?'':art(products[p]))+'</button>').join('');
    const tray=w.options.map(i=>{const p=products[i];return '<button data-job="work:display-pick:'+i+'" data-display-product="'+i+'" aria-pressed="'+(w.selected===i)+'" aria-label="'+p+'">'+art(p)+'<span>'+p+'</span></button>';}).join('');
    return '<p><strong>'+w.category+'</strong> · '+(w.previewDone?'Sleep de producten naar hun plek in de etalage.':'Onthoud deze etalage.')+'</p><div class="display-window">'+shelf+'</div>'+
     (w.previewDone?'<div class="display-tray">'+tray+'</div>'+check('display-check','Controleer de etalage'):'');
   }
   case 'stockcheck':{
    const calendar='<div class="stock-calendar" aria-label="Vandaag: '+labelDate(w.today,0)+'"><span>'+months.format(w.today)+'</span><strong>'+w.today.getDate()+'</strong><small>'+days.format(w.today)+'</small></div>';
    const items=w.dates.map((day,i)=>{
     if(w.phase==='sort'&&(w.discarded.has(i)||w.ordered.includes(i)))return '<span class="stock-gap"></span>';
     return btn('stock-item:'+i,art(products[i])+'<span>'+labelDate(w.today,day)+'</span>',products[i]+' · '+labelDate(w.today,day),w.discarded.has(i));
    });
    return calendar+'<p><strong>'+w.category+'</strong> · '+(w.phase==='check'?'Tik op alle producten met een datum vóór vandaag.':'Groepeer dezelfde producten, van oudste naar nieuwste datum per soort.')+'</p><div class="date-shelf three-shelves">'+[0,1,2].map(n=>'<div class="physical-shelf">'+items.slice(n*3,n*3+3).join('')+'</div>').join('')+'</div>'+
     (w.phase==='check'?check('stock-sort','Controleer afvoer'):'<div class="stock-front" aria-label="Vooraan in het schap">'+w.ordered.map(i=>'<span>'+art(products[i])+'<small>'+labelDate(w.today,w.dates[i])+'</small></span>').join('')+'</div>'+check('stock-undo','Laatste terug')+check('stock-check','Controleer de volgorde'));
   }
   case 'opening':{
    const complete=w.completed.length===w.order.length;
    const isBakery=w.shopId==='bakery', opened=w.completed.includes(4);
    const openingNow=opened&&w.lastStep===4&&Date.now()-w.lastStepAt<750;
    const stocked=w.completed.includes(stockStep[w.shopId]);
    const restockNow=stocked&&w.lastStep===stockStep[w.shopId]&&Date.now()-w.lastStepAt<750;
    return '<p><strong>'+w.shop+'</strong> · '+(complete?'Klaar voor de eerste klant!':w.completed.length+'/'+w.order.length+' klaar · Tik op de voorwerpen in de winkel.')+'</p>'+
     '<div class="opening-new-scene interactive-shop shop-'+w.shopId+'" style="--shop-photo:url(./'+w.art+')">'+
     (isBakery?(opened?'<i class="shop-door'+(openingNow?' rolling-open':'')+'" aria-hidden="true"></i>':'')+
       (w.completed.includes(5)?'':'<i class="shop-empty-bread" aria-hidden="true"></i>'):
       '<div class="shop-shutter-mask '+(opened?'shutter-open ':'')+(openingNow?'rolling-open':'')+'" aria-hidden="true"><i class="shop-shutter"></i><i class="shop-shutter-box"></i></div>'+
       (stocked?'<div class="shop-restock'+(restockNow?' restock-now':'')+'" aria-hidden="true">'+stockContents[w.shopId](art)+'</div>':''))+
     (w.completed.includes(0)?'':'<i class="shop-dim" aria-hidden="true"></i>')+
     w.spots.map(([i,x,y,width=22,height=18])=>{
      const done=w.completed.includes(i);
      return button('opening-step:'+i,'',operations[i],'shop-object',
       'style="--spot-x:'+x+'%;--spot-y:'+y+'%;--spot-w:'+width+'%;--spot-h:'+height+'%" '+(done?'disabled':''));
     }).join('')+'</div><ol class="opening-list ordered-opening-steps" aria-label="Stappen in volgorde">'+w.order.map((i,n)=>
      '<li class="'+(n<w.completed.length?'opening-done':n===w.completed.length?'opening-current':'')+'"'+(n===w.completed.length?' aria-current="step"':'')+'>'+operations[i]+'</li>').join('')+'</ol>';


   }
  }
 }
 const overlaps=(a,len,b,other)=>a<b+other&&b<a+len;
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
    const group=w.groups[w.selected];if(!group)break;
    const [size,from,duration]=group;
    if(tables[i]<size)return feedback('Deze tafel heeft te weinig plaatsen.');
    if([...w.assigned].some(([n,table])=>n!==w.selected&&table===i&&overlaps(from,duration,w.groups[n][1],w.groups[n][2])))return feedback('Deze tafel is dan al bezet.');
    w.lastWritten=w.selected;w.lastWriteAt=Date.now();
    w.assigned.set(w.selected,i);
    if(w.assigned.size===w.groups.length)return win('Alle reserveringen zijn ingepland.');
    next(w);break;
   }
   case 'assign-salon':{
    const task=w.tasks[w.selected];if(!task)break;
    const staff=Math.floor(i/w.slots),time=i%w.slots;
    if(task.staff!==undefined&&task.staff!==staff)return feedback('Deze klant heeft een specifieke medewerker gevraagd.');
    if(time+task.duration>w.slots)return feedback('Die behandeling past hier niet meer.');
    if(task.kind==='rinse'&&(!w.assigned.has(0)||time<w.assigned.get(0).time+3))return feedback('Plan eerst de kleuring en houd 30 minuten inwerktijd vrij.');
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
    if(i!==w.order[w.completed.length])return feedback('Volgende stap: '+operations[w.order[w.completed.length]]+'.');
    w.completed.push(i);w.lastStep=i;w.lastStepAt=Date.now();
    if(w.completed.length===w.order.length)return win('De winkel is open.');
    break;
  }
  return {};
 }
 return {games,has,start,render,action};
})();
