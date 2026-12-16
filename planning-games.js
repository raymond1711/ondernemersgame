const planningGames = (() => {
 const games={
  ...finalWorkdays.games,
  reservations:['Tafelreserveringen plannen','Geef elke groep een tafel die groot genoeg en vrij is.','cafe-seated.webp',45],
  salon:['Kappersafspraken indelen','Plan de behandelingen en gebruik de inwerktijd slim.','work-gifts.webp',48],
  display:['Etalage inrichten','Onthoud de etalage en plaats de artikelen terug.','planning-display.webp',32],
  stockcheck:['Verse voorraad controleren','Haal verlopen voorraad weg en leg de oudste vooraan.','planning-stock.webp',35],
  opening:['Winkel openen','Maak de winkel klaar om klanten te ontvangen.','planning-opening.webp',30]
 };
 const products=['Appel','Druiven','Brood','Melk','Sap','Kaas'];
 const pictures=['Appel','Druiven','Baguette','Melk','Sap','Kaas'];
 const tables=[2,4,6], times=['12:00','12:30','13:00','13:30','14:00','14:30'];
 const operations=['Licht aan','Kassa starten','Werkplek controleren','Stoepbord buiten zetten','Rolluik openen','Brood aanvullen','Plant water geven','Prijskaartje klaarzetten'];
 const openingRounds=[[0,1,2,4,3],[0,6,5,1,4],[0,5,7,4,3],[0,2,6,4,3],[0,1,7,6,4],[0,5,2,1,4],[0,6,7,5,4],[0,7,2,4,3],[0,2,5,7,4,3],[0,6,2,1,7,4]];
 const guestNames=['De Vries','Jansen','Bakker','Visser','Smit','Meijer','De Boer','Mulder','Bos','Van Dijk'];
 const win=note=>({done:true,note});
 const feedback=note=>({note});
 const has=id=>Object.hasOwn(games,id);
 function start(job){
  if(finalWorkdays.shows(job.id))return finalWorkdays.start(job);
  const v=job.variant, stage=job.stage||0;
  switch(job.id){
   case 'reservations':job.work={groups:[[2,v%2,2],[4,v%2,2],[6,(v>>1)%2,2],[2,3,2],[4,3,2],[6,4,2],[2,5,1]],names:Array.from({length:7},(_,i)=>guestNames[(v+i)%guestNames.length]),assigned:new Map(),selected:0};break;
   case 'salon':
    job.work={tasks:[
     {label:'Noor · Kleur aanbrengen',duration:1},{label:'Noor · Uitspoelen en föhnen',duration:1+v%2},
     {label:'Sam · Knippen',duration:2},{label:v%3?'Jules · Föhnen':'Jules · Knippen',duration:v%3?1:2},{label:'Robin · Knippen',duration:2},
     {label:'Alex · Föhnen',duration:1,staff:stage?1:0}
    ],assigned:new Map(),selected:0};break;
   case 'display':job.work={pattern:Array.from({length:6},(_,i)=>(v+i*(v<5?1:5))%6),placed:Array(6).fill(null),selected:null,previewDone:false};break;
   case 'stockcheck':{
    const offsets=stage?[-2,-1,0,0,1,2]:[-3,-1,0,2,4,6],today=new Date();
    const dates=offsets.map((_,i)=>offsets[(v+i*(v%2?5:1))%6]);
    job.work={today,dates,discarded:new Set(),ordered:[],phase:'check'};
    break;
   }
   case 'opening':job.work={order:[...new Set([...openingRounds[v],1,2,4,3])],completed:[]};break;
  }
 }
 const months=new Intl.DateTimeFormat('nl-NL',{month:'long'});
 const days=new Intl.DateTimeFormat('nl-NL',{weekday:'long'});
 const dateLabel=new Intl.DateTimeFormat('nl-NL',{day:'numeric',month:'short'});
 const labelDate=(today,offset)=>dateLabel.format(new Date(today.getFullYear(),today.getMonth(),today.getDate()+offset));
 function render(j,button,art){
  if(finalWorkdays.shows(j.id))return finalWorkdays.render(j,button,art);
  const w=j.work;
  const btn=(cmd,visual,label,pressed=false,disabled=false)=>button(cmd,visual,label,'work-secondary planning-button','aria-pressed="'+pressed+'" '+(disabled?'disabled':''));
  const ink=(text,isLatest)=>'<span class="book-ink '+(isLatest&&Date.now()-w.lastWriteAt<750?'writing':'')+'"><span>'+text+'</span><i aria-hidden="true"></i></span>';
  const check=(cmd,label)=>button(cmd,label,label,'primary');
  const book=(caption,inbox,schedule)=>'<div class="appointment-book"><div class="book-inbox"><h2>'+caption+'</h2>'+inbox+'</div><div class="book-page"><h2>'+(j.id==='reservations'?'Reserveringsboek':'Afsprakenboek')+'</h2>'+schedule+'</div></div>';
  const grid=(content,cols)=>'<div class="planning-grid" style="--planning-cols:'+cols+'">'+content+'</div>';
  switch(j.id){
   case 'reservations':{
    const groups=w.groups.map(([size,start,duration],i)=>btn('plan-select:'+i,w.names[i]+' · '+size+' pers. · '+times[start]+' · '+duration*30+' min',w.names[i]+' om '+times[start],w.selected===i)).join('');
    const schedule=times.map((label,slot)=>'<strong>'+label+'</strong>'+tables.map((size,table)=>{
     const entry=[...w.assigned].find(([party,where])=>where===table&&slot>=w.groups[party][1]&&slot<w.groups[party][1]+w.groups[party][2]);
     const atStart=entry&&slot===w.groups[entry[0]][1];
     const note=entry?(atStart?ink(w.names[entry[0]]+' · '+w.groups[entry[0]][0]+'p',entry[0]===w.lastWritten):'↳'):'—';
     return btn('assign-table:'+table,note,'Tafel voor '+size+' personen om '+label,false,(Boolean(entry)&&entry[0]!==w.selected)||slot!==w.groups[w.selected]?.[1]);
    }).join('')).join('');
    return '<p>Kies een reservering en tik op een passende tafel op de begintijd.</p>'+book('Binnengekomen reserveringen',grid(groups,2),grid('<strong>Tijd</strong>'+tables.map(size=>'<strong>Tafel · '+size+' p</strong>').join('')+schedule,4));
   }
   case 'salon':{
    const tasks=w.tasks.map(({label,duration},i)=>btn('plan-select:'+i,label+' · '+duration*15+' min'+(w.tasks[i].staff===undefined?'':' · '+(w.tasks[i].staff===0?'Alex':'Bo')),label,w.selected===i,w.assigned.has(i))).join('');
    const staff=['Alex','Bo'];
    const schedule=['09:00','09:15','09:30','09:45','10:00'].map((label,t)=>'<strong>'+label+'</strong>'+staff.map((employee,s)=>{
     const entry=[...w.assigned].find(([task,where])=>where.staff===s&&t>=where.time&&t<where.time+w.tasks[task].duration);
     const note=entry?(t===entry[1].time?ink(w.tasks[entry[0]].label,entry[0]===w.lastWritten):'↳'):'—';
     return btn('assign-salon:'+(s*5+t),note,employee+' om '+label,false,Boolean(entry));
    }).join('')).join('');
    return '<p>Plan Noors uitspoelbeurt pas nadat de kleur 30 minuten heeft ingewerkt. In die tijd kunnen medewerkers anderen helpen.</p>'+book('Binnengekomen kappersafspraken',grid(tasks,2),grid('<strong>Tijd</strong><strong>Alex</strong><strong>Bo</strong>'+schedule,3));
   }
   case 'display':{
    const values=w.previewDone?w.placed:w.pattern;
    const shelf=values.map((p,i)=>'<button data-job="work:display-place:'+i+'" data-display-drop="'+i+'" aria-label="Etalagevak '+(i+1)+(p===null?' leeg':', '+products[p])+'" '+(w.previewDone?'':'disabled')+'>'+(p===null?'':art(pictures[p]))+'</button>').join('');
    const tray=products.map((p,i)=>'<button data-job="work:display-pick:'+i+'" data-display-product="'+i+'" aria-pressed="'+(w.selected===i)+'" aria-label="'+p+'">'+art(pictures[i])+'<span>'+p+'</span></button>').join('');
    return '<p>'+(w.previewDone?'Sleep de producten naar hun plek in de etalage.':'Onthoud deze etalage.')+'</p><div class="display-window">'+shelf+'</div>'+
     (w.previewDone?'<div class="display-tray">'+tray+'</div>'+check('display-check','Controleer de etalage'):'');
   }
   case 'stockcheck':{
    const calendar='<div class="stock-calendar" aria-label="Vandaag: '+labelDate(w.today,0)+'"><span>'+months.format(w.today)+'</span><strong>'+w.today.getDate()+'</strong><small>'+days.format(w.today)+'</small></div>';
    const items=w.dates.map((day,i)=>{
     if(w.phase==='sort'&&(w.discarded.has(i)||w.ordered.includes(i)))return '<span class="stock-gap"></span>';
     return btn('stock-item:'+i,art(pictures[i])+'<span>'+labelDate(w.today,day)+'</span>',products[i]+' · '+labelDate(w.today,day),w.discarded.has(i));
    }).join('');
    return calendar+'<p>'+(w.phase==='check'?'Tik op alle producten met een datum vóór vandaag.':'Tik op de overgebleven producten van oudste naar nieuwste datum.')+'</p><div class="date-shelf">'+items+'</div>'+
     (w.phase==='check'?check('stock-sort','Controleer afvoer'):'<div class="stock-front" aria-label="Vooraan in het schap">'+w.ordered.map(i=>'<span>'+art(pictures[i])+'<small>'+labelDate(w.today,w.dates[i])+'</small></span>').join('')+'</div>'+check('stock-undo','Laatste terug')+check('stock-check','Controleer de volgorde'));
   }
   case 'opening':{
    const effects=['<i class="shop-light"></i>','<i class="shop-till">0,00</i>','<i class="shop-clean-surface"></i><i class="shop-cloth"></i>','<i class="shop-sign">OPEN</i>','<i class="shop-door"></i>','','<i class="shop-water"><b></b><b></b><b></b></i>','<i class="shop-tag">€ 2,50</i>'];
    const pending=(w.order.includes(5)&&!w.completed.includes(5)?'<i class="shop-empty-bread" aria-hidden="true"></i>':'')+
     (w.order.includes(2)&&!w.completed.includes(2)?'<i class="shop-dust" aria-hidden="true"></i>':'')+
     (w.order.includes(7)&&!w.completed.includes(7)?'<i class="shop-tag empty" aria-hidden="true"></i>':'');
    return '<p>Bekijk wat klaar moet staan en tik op de voorwerpen. Begin met licht.</p>'+
     '<div class="opening-scene">'+pending+(w.completed.includes(0)?'':'<i class="shop-dim" aria-hidden="true"></i>')+
     '<div class="shop-effects" data-last="'+(w.completed.at(-1)??'')+'" aria-hidden="true">'+w.completed.map(i=>effects[i]).join('')+'</div>'+
     operations.map((label,i)=>button('opening-step:'+i,
      '',label,'opening-spot opening-spot-'+i,w.completed.includes(i)?'disabled':'')).join('')+'</div>'+
     '<ol class="opening-list">'+w.order.map(n=>'<li class="'+(w.completed.includes(n)?'opening-done':'')+'">'+operations[n]+'</li>').join('')+'</ol>';
   }
  }
 }
 const overlaps=(a,len,b,other)=>a<b+other&&b<a+len;
 const next=w=>{w.selected=[...Array(w.groups?.length??w.tasks.length).keys()].find(i=>!w.assigned.has(i));};
 function action(j,command,i){
  if(finalWorkdays.shows(j.id))return finalWorkdays.action(j,command,i);
  const w=j.work;
  switch(command){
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
    const staff=Math.floor(i/5),time=i%5;
    if(task.staff!==undefined&&task.staff!==staff)return feedback('Deze klant heeft een specifieke medewerker gevraagd.');
    if(time+task.duration>5)return feedback('Die behandeling past hier niet meer.');
    if(w.selected===1&&(!w.assigned.has(0)||time<w.assigned.get(0).time+3))return feedback('Plan eerst de kleuring en houd 30 minuten inwerktijd vrij.');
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
    return w.ordered.length===w.dates.length-w.discarded.size&&w.ordered.every((n,k)=>!k||w.dates[n]>=w.dates[w.ordered[k-1]])?win('De voorraad staat op datum.'):feedback('Leg alle houdbare voorraad van oud naar nieuw.');
   case 'opening-step':
    if(!w.order.includes(i)||w.completed.includes(i))return feedback('Deze handeling is nu niet nodig.');
    if(i!==0&&!w.completed.includes(0))return feedback('Doe eerst het licht aan.');
    if(i===3&&!w.completed.includes(4))return feedback('Open eerst het rolluik.');
    w.completed.push(i);
    if(w.completed.length===w.order.length)return win('De winkel is open.');
    break;
  }
  return {};
 }
 return {games,has,start,render,action};
})();
