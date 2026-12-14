const extraGames = (() => {
 const titles = [
  ['cash','Kassa draaien','Geef klanten precies genoeg wisselgeld.'],
  ['coffee','Koffie zetten','Vul het juiste kopje volgens het recept.'],
  ['bike','Fietsband plakken','Draai het wiel en plak de lekken.'],
  ['press','Drukpers instellen','Lijn de drukplaten uit en druk de poster.'],
  ['terrace','Terras redden','Ruim het terras op voordat het regent.']
 ];
 const limits = {cash:35,coffee:42,bike:25,press:36,terrace:18};
 const change = [5,10,20,50,100,200,500,1000,2000];
 const sales = [
  [[365,500],[740,1000],[1435,2000]], [[455,500],[685,1000],[1270,2000]],
  [[370,500],[925,1000],[1665,2000]], [[915,1000],[1285,2000],[205,500]],
  [[815,1000],[1460,2000],[220,500]], [[1355,2000],[395,500],[760,1000]],
  [[325,500],[730,1000],[1535,2000]], [[345,500],[610,1000],[1565,2000]],
  [[845,1000],[1320,2000],[305,500]], [[195,500],[725,1000],[1835,2000]]
 ];
 const recipes = [
  {name:'Espresso', cup:0, espresso:30, milk:0},
  {name:'Dubbele espresso', cup:1, espresso:60, milk:0},
  {name:'Flat white', cup:1, espresso:60, milk:85},
  {name:'Cappuccino', cup:1, espresso:30, milk:100},
  {name:'Latte', cup:2, espresso:30, milk:165}
 ];
 const coffeeOrders = [[0,3],[2,4],[1,2],[4,0],[3,1],[2,0],[3,4],[1,4],[0,2],[4,2]];
 const cups = ['Espressokopje','Cappuccinokop','Latteglas'];
 const capacity = [65,170,235];
 const punctures = [[2,9],[3,10],[4,8],[1,7],[5,11],[2,8],[4,10],[1,6],[3,9],[5,9]];
 const printShifts = [
  [[-2,1],[1,-2],[2,2]], [[-1,-3],[2,1],[-2,1]], [[2,-1],[-2,2],[1,1]],
  [[1,2],[-1,-1],[-3,1]], [[-3,-1],[1,3],[2,-1]], [[2,1],[-1,2],[1,-2]],
  [[-1,-2],[3,1],[-2,1]], [[1,1],[-2,-1],[2,2]], [[-2,-2],[1,2],[2,-1]],
  [[3,-1],[-2,-1],[1,2]]
 ];
 const inks = ['Cyaan','Magenta','Geel'];
 const inkColors = ['#0089a1','#b02265','#9b6d00'];
 const patios = [[0,3,5,8],[1,2,6,7],[0,1,7,8],[2,3,4,6],[1,4,5,6],[0,2,5,7],[1,3,6,8],[0,4,6,7],[2,4,5,8],[0,3,4,8]];
 const sceneArt = id => './work-'+id+'.webp';
 const money = new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'});
 const price = cents => money.format(cents/100);
 const iconButton = (action,visual,label,classes='',attrs='') =>
  '<button type="button" class="'+classes+'" data-job="work:'+action+'" aria-label="'+label+'" '+attrs+'>'+visual+'</button>';
 const scene = (id,content='') => '<div class="visual-scene work-scene work-'+id+'" style="--work-picture:url('+sceneArt(id)+')">'+content+'</div>';
 const done = note => ({done:true,note});
 const retry = note => ({note});
 function start(job){
  switch(job.id){
   case 'cash': job.work={sales:sales[job.variant],coins:[]}; break;
   case 'coffee': job.work={orders:coffeeOrders[job.variant],cup:-1,espresso:0,milk:0}; break;
   case 'bike': job.work={holes:new Set(punctures[job.variant]),rotation:0}; break;
   case 'press': job.work={plates:printShifts[job.variant].map(offset=>[...offset]),selected:0}; break;
   case 'terrace':{
    const tiles=patios[job.variant];
    job.work={items:new Map(tiles.map((slot,i)=>[slot,i%2?'cushion':'parasol'])),awning:false,carried:null};
    break;
   }
  }
 }
 function render(job){
  const w=job.work;
  switch(job.id){
   case 'cash':{
    const [total,paid]=w.sales[Math.min(job.n,w.sales.length-1)];
    const tray=w.coins.reduce((sum,c)=>sum+c,0);
    const drawer=change.map(c=>iconButton('money:'+c,'<span class="currency '+(c>=500?'note':'coin')+' cash-'+c+'">'+(c>=100?c/100+' €':c+' ct')+'</span>','Leg '+price(c)+' neer','money-piece')).join('');
    return '<p>Klant '+Math.min(job.n+1,w.sales.length)+' van '+w.sales.length+' · Leg het wisselgeld klaar.</p>'+
     scene('cash','<div class="work-ticket"><span>Te betalen <b>'+price(total)+'</b></span><span>Ontvangen <b>'+price(paid)+'</b></span></div>')+
     '<div class="cash-drawer" aria-label="Kassalade">'+drawer+'</div><div class="work-bar"><strong>Op de toonbank '+price(tray)+'</strong>'+iconButton('cash-undo','↶','Laatste munt of biljet terug','work-secondary',w.coins.length?'':'disabled')+iconButton('cash-ok','Geef terug','Geef wisselgeld terug','primary')+'</div>';
   }
   case 'coffee':{
    const r=recipes[w.orders[Math.min(job.n,w.orders.length-1)]];
    const visible=w.cup>=0;
    const max=visible?capacity[w.cup]:235;
    return '<p>Bestelling '+Math.min(job.n+1,w.orders.length)+' van '+w.orders.length+' · '+r.name+'</p>'+
     scene('coffee','<div class="work-ticket recipe"><span>Espresso <b>'+r.espresso+' ml</b></span><span>Melk <b>'+r.milk+' ml</b></span></div>'+
     (visible?'<div class="coffee-vessel vessel-'+w.cup+'"><div class="coffee-liquid" id="coffee-fill" style="--espresso:'+w.espresso/max*100+'%;--milk:'+w.milk/max*100+'%"></div></div>':''))+
     '<div class="work-picks" aria-label="Kopjes">'+cups.map((label,i)=>iconButton('cup:'+i,label,label,'work-secondary',w.cup===i?'aria-pressed="true"':'aria-pressed="false"')).join('')+'</div>'+
     '<div class="work-bar coffee-controls">'+['espresso','milk'].map((fluid,i)=>'<div class="pour-control"><button type="button" data-pour="'+fluid+'" aria-label="'+(i?'Melk':'Espresso')+' schenken" '+(!visible?'disabled':'')+'><i aria-hidden="true"></i></button><span>'+(i?'Melk':'Espresso')+' <output id="measure-'+fluid+'">'+Math.round(w[fluid])+' ml</output></span></div>').join('')+iconButton('coffee-ok','Serveer','Serveer koffie','primary',visible?'':'disabled')+'</div>'+
     '<small class="work-hint">Houd ingedrukt om te schenken, of tik voor 5 ml. Kies het kopje opnieuw om het te legen.</small>';
   }
   case 'bike':{
    const bubbling=w.holes.has(bikeSector(w));
    return '<p>Draai de band door het water. Plak zodra je luchtbellen ziet.</p>'+
     scene('bike','<div class="bike-wheel" style="--rotation:'+(-w.rotation*30)+'deg" aria-hidden="true"><div class="bike-spokes"></div></div><div class="bike-water" aria-hidden="true">'+(bubbling?'<span class="bike-bubbles"><i></i><i></i><i></i></span>':'')+'</div>')+
     '<div class="work-bar bike-controls">'+iconButton('bike-turn:-1','↶','Draai links','work-secondary')+
     '<strong aria-live="polite">'+(bubbling?'Luchtbellen!':w.holes.size+' lek'+(w.holes.size===1?'':'ken')+' over')+'</strong>'+
     iconButton('bike-turn:1','↷','Draai rechts','work-secondary')+iconButton('bike-patch','Plak','Plak de band','primary')+'</div>';
   }
   case 'press':{
    const [x,y]=w.plates[w.selected];
    return '<p>Leg de drie gekleurde lijnen precies op het middenkruis.</p>'+
     scene('press','<div class="press-paper'+(job.won?' printed':'')+'" aria-label="'+(job.won?'Afgedrukte poster':'Drukproef')+'"><div class="register target" aria-hidden="true"></div>'+
     w.plates.map(([a,b],i)=>'<div class="register ink" id="ink-'+i+'" aria-hidden="true" style="--ink:'+inkColors[i]+';--dx:'+a+';--dy:'+b+'"></div>').join('')+
     '<span class="press-caption">'+(job.won?'ATELIER':'DRUKPROEF')+'</span></div>')+
     '<div class="work-picks" aria-label="Drukplaten">'+inks.map((ink,i)=>iconButton('ink:'+i,'<span style="--ink:'+inkColors[i]+'" class="ink-dot"></span>'+ink,ink,'work-secondary','aria-pressed="'+(i===w.selected)+'"')).join('')+'</div>'+
     '<div class="press-sliders"><label>Horizontaal<input type="range" min="-3" max="3" step="1" value="'+x+'" data-plate-axis="0"></label><label>Verticaal<input type="range" min="-3" max="3" step="1" value="'+y+'" data-plate-axis="1"></label></div>'+
     '<div class="work-bar"><strong id="press-status">'+aligned(w)+' van 3 uitgelijnd</strong>'+iconButton('print','Druk poster','Druk de poster','primary')+'</div>';
   }
   case 'terrace':{
    const deck=Array.from({length:9},(_,i)=>{
     const item=w.items.get(i);
     if(!item)return '<span class="terrace-tile"></span>';
     const label=item==='parasol'?'Klap parasol in':'Pak kussen op';
     return iconButton('terrace:'+i,'<i class="'+item+'" aria-hidden="true"></i>',label,'terrace-tile fixture '+(i===w.carried?'carried':''),'aria-pressed="'+(i===w.carried)+'"');
    }).join('');
    return '<p>Trek de luifel uit, klap de parasols in en leg de kussens in de kist.</p>'+
     scene('terrace','<div class="terrace-deck '+(w.awning?'sheltered':'')+'">'+deck+'</div>')+
     '<div class="work-bar">'+iconButton('awning',w.awning?'Luifel uit ✓':'Luifel uittrekken','Trek de luifel uit','work-secondary',w.awning?'disabled':'')+
     iconButton('terrace-store','<i class="cushion-box" aria-hidden="true"></i> Kist','Leg het gekozen kussen in de kist','primary',w.carried===null?'disabled':'')+'</div>'+
     '<small class="work-hint">'+(w.carried===null?'Tik op een kussen om het op te pakken.':'Kussen opgepakt. Tik op de kist.')+'</small>';
   }
  }
 }
 const bikeSector=w=>((w.rotation%12)+12)%12;
 const aligned=w=>w.plates.filter(([x,y])=>x===0&&y===0).length;
 function action(job,type,value){
  const w=job.work,i=Number(value);
  switch(type){
   case 'money': if(change.includes(i)&&w.coins.length<40)w.coins.push(i);break;
   case 'cash-undo':w.coins.pop();break;
   case 'cash-ok':{
    const [total,paid]=w.sales[job.n],sum=w.coins.reduce((a,b)=>a+b,0);
    if(sum!==paid-total)return retry(sum<paid-total?'Dat is te weinig wisselgeld.':'Dat is te veel wisselgeld.');
    job.n++;
    if(job.n===w.sales.length)return done('Alle klanten hebben het juiste wisselgeld.');
    w.coins=[];break;
   }
   case 'cup':
    if(i>=0&&i<cups.length){w.cup=i;w.espresso=0;w.milk=0;}
    break;
   case 'coffee-ok':{
    const r=recipes[w.orders[job.n]];
    if(w.cup!==r.cup)return retry('Kies het kopje dat bij '+r.name.toLowerCase()+' past.');
    if(Math.abs(w.espresso-r.espresso)>5||(r.milk===0?w.milk>0:Math.abs(w.milk-r.milk)>5))return retry('De hoeveelheden kloppen nog niet.');
    job.n++;
    if(job.n===w.orders.length)return done('Beide koffies zijn geserveerd.');
    Object.assign(w,{cup:-1,espresso:0,milk:0});
    break;
   }
   case 'bike-turn':w.rotation+=i;break;
   case 'bike-patch':
    if(!w.holes.delete(bikeSector(w)))return retry('Draai verder tot je luchtbellen ziet.');
    if(!w.holes.size)return done('De fietsband is weer luchtdicht.');
    break;
   case 'ink':if(w.plates[i])w.selected=i;break;
   case 'print':
    if(aligned(w)!==3)return retry('Lijn eerst alle drie de drukplaten uit.');
    return done('De poster is scherp gedrukt.');
   case 'awning':w.awning=true;break;
   case 'terrace':
    if(w.items.get(i)==='parasol')w.items.delete(i);
    else if(w.items.get(i)==='cushion')w.carried=i;
    break;
   case 'terrace-store':
    if(w.carried!==null){w.items.delete(w.carried);w.carried=null;}
    break;
  }
  if(job.id==='terrace'&&!w.items.size&&w.awning)return done('Het terras is droog en opgeruimd.');
  return {};
 }
 function bind(app,getJob,expired){
  let hold=null;
  function pour(active,fluid,amount){
   const w=active.work,max=capacity[w.cup];
   w[fluid]=Math.min(max+10,w[fluid]+amount);
   const target=app.querySelector('#measure-'+fluid);
   if(target)target.textContent=Math.round(w[fluid])+' ml';
   const fill=app.querySelector('#coffee-fill');
   if(fill)for(const kind of ['espresso','milk'])fill.style.setProperty('--'+kind,w[kind]/max*100+'%');
  }
  app.addEventListener('pointerdown',event=>{
   const button=event.target.closest('button[data-pour]'),job=getJob();
   if(!button||button.disabled||job?.id!=='coffee'||job.ended||hold||expired())return;
   button.setPointerCapture(event.pointerId);
   event.preventDefault();
   const active={pointer:event.pointerId,job,fluid:button.dataset.pour,started:performance.now(),last:null};
   hold=active;
   const tick=now=>{
    if(hold!==active||getJob()!==job||job.ended){if(hold===active)hold=null;return;}
    if(now-active.started>=180){
     if(active.last!==null)pour(job,active.fluid,Math.min(50,now-active.last)*(active.fluid==='milk'?.085:.055));
     active.last=now;
    }
    requestAnimationFrame(tick);
   };
   requestAnimationFrame(tick);
  });
  const stop=(event,tap)=>{
   if(!hold||hold.pointer!==event.pointerId)return;
   const active=hold;
   hold=null;
   if(tap&&active.last===null&&getJob()===active.job&&!active.job.ended&&!expired())pour(active.job,active.fluid,5);
  };
  window.addEventListener('pointerup',e=>stop(e,true));
  for(const name of ['pointercancel','lostpointercapture'])window.addEventListener(name,e=>stop(e,false));
  window.addEventListener('blur',()=>{hold=null;});
  app.addEventListener('click',event=>{
   const button=event.target.closest('button[data-pour]'),job=getJob();
   if(event.detail===0&&button&&!button.disabled&&job?.id==='coffee'&&!job.ended&&!expired())pour(job,button.dataset.pour,5);
  });
  app.addEventListener('input',event=>{
   const slider=event.target.closest('[data-plate-axis]'),job=getJob();
   if(!slider||job?.id!=='press'||job.ended||expired())return;
   const w=job.work,axis=Number(slider.dataset.plateAxis),v=Number(slider.value);
   w.plates[w.selected][axis]=v;
   app.querySelector('#ink-'+w.selected).style.setProperty(axis===0?'--dx':'--dy',v);
   app.querySelector('#press-status').textContent=aligned(w)+' van 3 uitgelijnd';
  });
 }
 return {titles,limits,sceneArt,start,render,action,bind};
})();
