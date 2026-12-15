const extraGames = (() => {
 const titles = [
  ['cash','Kassa draaien','Geef klanten precies genoeg wisselgeld.'],
  ['coffee','Koffie zetten','Vul het juiste kopje volgens het recept.'],
  ['bike','Fietsband plakken','Draai het wiel en plak de lekken.'],
  ['press','Drukpers instellen','Zet de drie beeldstroken op hun plek en druk de poster.'],
  ['terrace','Terras redden','Ruim het terras op voordat het regent.']
 ];
 const limits = {cash:35,coffee:42,bike:30,press:48,terrace:18};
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
 const punctures = [[2,6,9],[3,7,10],[1,4,8],[1,7,11],[2,5,11],[2,5,8],[4,7,10],[1,6,9],[3,6,9],[2,5,9]];
 const posterArt = ['world-neighborhood.webp','cafe-seated.webp','world-street.webp'];
 const printOrders = [[4,7,2,0,5,8,1,3,6],[6,2,4,7,5,0,1,8,3],[2,5,8,1,6,7,4,3,0],[5,1,7,8,0,4,3,6,2],[8,5,1,2,6,3,7,0,4]];
 const patios = [[0,3,5,8],[1,2,6,7],[0,1,7,8],[2,3,4,6],[1,4,5,6],[0,2,5,7],[1,3,6,8],[0,4,6,7],[2,4,5,8],[0,3,4,8]];
 const sceneArt = (id,player) => './work-'+id+(player==='man'&&id==='cash'?'-man':id==='terrace'?'-floor':'')+'.webp';
 const printArt = job => './'+posterArt[job.variant%posterArt.length];
 const floorSpots = [[18,32],[50,32],[82,32],[18,55],[50,55],[82,55],[18,78],[50,78],[82,78]];
 const storeSpot = [83,12];

 const money = new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'});
 const price = cents => money.format(cents/100);
 const iconButton = (action,visual,label,classes='',attrs='') =>
  '<button type="button" class="'+classes+'" data-job="work:'+action+'" aria-label="'+label+'" '+attrs+'>'+visual+'</button>';
 const scene = (id,content='',player) => '<div class="visual-scene work-scene work-'+id+(player?' player-'+player:'')+'" style="--work-picture:url('+sceneArt(id,player)+')">'+content+'</div>';
 const done = note => ({done:true,note});
 const retry = note => ({note});
 function start(job){
  switch(job.id){
   case 'cash': job.work={sales:sales[job.variant],coins:[]}; break;
   case 'coffee': job.work={orders:coffeeOrders[job.variant],cup:-1,espresso:0,milk:0}; break;
   case 'bike': job.work={holes:new Map(punctures[job.variant].map((sector,i)=>[sector,(i+job.variant)%2?'large':'small'])),rotation:0}; break;
   case 'press': job.work={pieces:[...printOrders[job.variant%printOrders.length]],selected:null}; break;
   case 'terrace':{
    const tiles=patios[job.variant];
    job.work={items:new Map(tiles.map((slot,i)=>[slot,i%2?'cushion':'parasol'])),awningRetracted:false,carried:null,position:[50,91],from:[50,91]};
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
     scene('cash','<div class="work-ticket"><span>Te betalen <b>'+price(total)+'</b></span><span>Ontvangen <b>'+price(paid)+'</b></span></div>',job.player)+
     '<div class="cash-drawer" aria-label="Kassalade">'+drawer+'</div><div class="work-bar"><strong>Op de toonbank '+price(tray)+'</strong>'+iconButton('cash-undo','↶','Laatste munt of biljet terug','work-secondary',w.coins.length?'':'disabled')+iconButton('cash-ok','Geef terug','Geef wisselgeld terug','primary')+'</div>';
   }
   case 'coffee':{
    const r=recipes[w.orders[Math.min(job.n,w.orders.length-1)]],visible=w.cup>=0;
    const max=visible?capacity[w.cup]:235;
    const correctCup=w.cup===r.cup;
    const complete=correctCup&&doseMatches(w.espresso,r.espresso)&&doseMatches(w.milk,r.milk);
    return '<p>Bestelling '+Math.min(job.n+1,w.orders.length)+' van '+w.orders.length+' · '+r.name+'</p>'+
     scene('coffee','<div class="work-ticket recipe"><span>Espresso <b>'+r.espresso+' ml</b></span><span>Melk <b>'+r.milk+' ml</b></span></div>'+
     (visible?'<div class="coffee-vessel vessel-'+w.cup+'"><div class="coffee-liquid" style="--espresso:'+w.espresso/max*100+'%;--milk:'+w.milk/max*100+'%"></div></div>':''))+
     '<p class="coffee-cup-guide">Gebruik: <strong>'+cups[r.cup]+'</strong></p>'+
     '<div class="work-picks" aria-label="Kopjes">'+cups.map((label,i)=>iconButton('cup:'+i,label,label,'work-secondary','aria-pressed="'+(w.cup===i)+'"')).join('')+'</div>'+
     '<div class="work-bar coffee-controls">'+[['espresso','Espresso'],['milk','Melk']].map(([fluid,label])=>{
      const filled=r[fluid]>0&&doseMatches(w[fluid],r[fluid]);
      return iconButton('pour:'+fluid,'<i aria-hidden="true"></i><span>'+label+'<small>'+(r[fluid]?w[fluid]+' / '+r[fluid]+' ml'+(filled?' ✓':''):'Geen nodig')+'</small></span>',label+' doseren',
       'coffee-dose work-secondary '+fluid,(!correctCup||r[fluid]===0||w[fluid]>r[fluid]+5)?'disabled':'');
     }).join('')+iconButton('coffee-ok','Serveer','Serveer koffie','primary',complete?'':'disabled')+'</div>'+
     '<small class="work-hint">Elke tik schenkt 15 ml. Je mag 5 ml afwijken. Kies je kopje opnieuw als je te veel hebt geschonken.</small>';
   }
   case 'bike':{
    const leak=w.holes.get(bikeSector(w));
    return '<p>Draai de band door het water. Twee luchtbellen vragen om een kleine plakker, drie om een grote.</p>'+
     scene('bike','<div class="bike-wheel" style="--rotation:'+(-w.rotation*30)+'deg" aria-hidden="true"><div class="bike-spokes"></div></div><div class="bike-water" aria-hidden="true">'+(leak?'<span class="bike-bubbles '+leak+'">'+'<i></i>'.repeat(leak==='large'?3:2)+'</span>':'')+'</div>')+
     '<div class="work-bar bike-controls">'+iconButton('bike-turn:-1','↶','Draai links','work-secondary bike-turn')+
     '<strong aria-live="polite">'+(leak?(leak==='large'?'Grote':'Kleine')+' luchtbellen':w.holes.size+' lek'+(w.holes.size===1?'':'ken')+' over')+'</strong>'+
     iconButton('bike-turn:1','↷','Draai rechts','work-secondary bike-turn')+'</div><div class="work-bar bike-patches">'+iconButton('bike-patch:small','Kleine plakker','Kleine plakker','primary')+iconButton('bike-patch:large','Grote plakker','Grote plakker','primary')+'</div>';
   }
   case 'press':{
    const image=printArt(job);
    const pieces=w.pieces.map((piece,i)=>iconButton('piece:'+i,'','Selecteer beeldstuk '+(i+1),'poster-piece',
     'aria-pressed="'+(w.selected===i)+'" style="--piece:'+(piece%3*50)+'%;--piece-row:'+Math.floor(piece/3)*50+'%"')).join('');
    return '<p>Tik op twee stukken om ze om te wisselen. Leg de negen stukken zoals op het voorbeeld.</p>'+
     scene('press','<div class="press-paper picture-poster" aria-label="Poster in negen stukken" style="--poster:url('+image+')">'+pieces+'</div>')+
     '<div class="work-bar"><img class="poster-example" src="'+image+'" alt="Voorbeeldposter"><span class="work-hint">Voorbeeld</span>'+iconButton('print','Druk poster','Druk de poster','primary')+'</div>';
   }
   case 'terrace':{
    const props=floorSpots.map(([x,y],i)=>{
     const item=w.items.get(i);
     if(!item)return '';
     const label=item==='parasol'?'Klap parasol in':'Pak kussen op';
     return iconButton('terrace:'+i,'<i class="'+item+'" aria-hidden="true"></i>',label,'patio-prop '+item+'-spot '+(i===w.carried?'carried':''),
      'style="--px:'+x+'%;--py:'+y+'%" aria-pressed="'+(i===w.carried)+'"');
    }).join('');
    const [x,y]=w.position,[fromX,fromY]=w.from;
    const actor='<span class="patio-worker '+(w.carried===null?'':'has-cushion')+'" aria-hidden="true" style="--px:'+x+'%;--py:'+y+'%;--from-x:'+fromX+'%;--from-y:'+fromY+'%"></span>';
    return '<p>Trek de luifel in, klap de parasols in en berg de kussens op in de kist.</p>'+
     scene('terrace',iconButton('awning','<i aria-hidden="true"></i>',w.awningRetracted?'Luifel ingetrokken':'Trek de luifel in','patio-awning '+(w.awningRetracted?'':'extended'),w.awningRetracted?'disabled':'')+
      iconButton('terrace-store','<i class="cushion-box" aria-hidden="true"></i><span>Kist</span>','Leg het gekozen kussen in de kist','patio-store '+(w.carried===null?'':'ready'),'style="--px:'+storeSpot[0]+'%;--py:'+storeSpot[1]+'%"')+
      props+actor,job.player)+
     '<small class="work-hint">'+(w.carried===null?'Tik op een kussen en daarna op de kist rechtsboven.':'Kussen opgepakt. Tik op de kist.')+'</small>';
   }
  }
 }
 const doseMatches=(amount,target)=>Math.abs(amount-target)<=5;
 const bikeSector=w=>((w.rotation%12)+12)%12;
 function walk(w,point){
  w.from=w.position;w.position=point;
 }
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
   case 'pour':{
    const r=recipes[w.orders[job.n]];
    if(w.cup===r.cup&&(value==='espresso'||value==='milk')&&r[value]>0&&w[value]<=r[value]+5)w[value]+=15;
    break;
   }
   case 'coffee-ok':{
    const r=recipes[w.orders[job.n]];
    if(w.cup!==r.cup)return retry('Kies het kopje dat bij '+r.name.toLowerCase()+' past.');
    if(!doseMatches(w.espresso,r.espresso)||!doseMatches(w.milk,r.milk))return retry('De hoeveelheden kloppen nog niet.');
    job.n++;
    if(job.n===w.orders.length)return done('Beide koffies zijn geserveerd.');
    Object.assign(w,{cup:-1,espresso:0,milk:0});
    break;
   }
   case 'bike-turn':w.rotation+=i;break;
   case 'bike-patch':
    if(!w.holes.has(bikeSector(w)))return retry('Draai verder tot je luchtbellen ziet.');
    if(w.holes.get(bikeSector(w))!==value){
     job.deadline-=2000;
     return retry('Die plakker past niet. 2 seconden kwijt.');
    }
    w.holes.delete(bikeSector(w));
    if(!w.holes.size)return done('De fietsband is weer luchtdicht.');
    break;
   case 'piece':
    if(!Number.isInteger(i)||i<0||i>=w.pieces.length)return {};
    if(w.selected===null)w.selected=i;
    else{
     [w.pieces[i],w.pieces[w.selected]]=[w.pieces[w.selected],w.pieces[i]];
     w.selected=null;
    }
    break;
   case 'print':
    if(!w.pieces.every((piece,index)=>piece===index))return retry('De poster sluit nog niet aan.');
    return done('De poster is scherp gedrukt.');
   case 'awning':walk(w,[50,19]);w.awningRetracted=true;break;
   case 'terrace':
    if(!w.items.has(i))return {};
    walk(w,floorSpots[i]);
    if(w.items.get(i)==='parasol')w.items.delete(i);
    else w.carried=i;
    break;
   case 'terrace-store':
    if(w.carried===null)return retry('Pak eerst een kussen op.');
    walk(w,[storeSpot[0],storeSpot[1]+13]);
    w.items.delete(w.carried);w.carried=null;
    break;
  }
  if(job.id==='terrace'&&!w.items.size&&w.awningRetracted)return done('Het terras is droog en opgeruimd.');
  return {};
 }
 return {titles,limits,sceneArt,start,render,action};
})();
