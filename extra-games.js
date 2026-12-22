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
 const staffVariants={cash:'man',pizza:'man',flowers:'man',gifts:'vrouw'};
 const sceneArt = (id,player) => planningGames.has(id)?'./'+planningGames.games[id][2]:'./work-'+(id==='keys'?'bike':id)+
  (staffVariants[id]&&staffVariants[id]===player?'-'+player:id==='terrace'?'-floor':'')+'.webp';
 const printArt = job => './'+posterArt[(job.baseVariant+(job.stage||0))%posterArt.length];

 const money = new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'});
 const price = cents => money.format(cents/100);
 const iconButton = (action,visual,label,classes='',attrs='') =>
  '<button type="button" class="'+classes+'" data-job="work:'+action+'" aria-label="'+label+'" '+attrs+'>'+visual+'</button>';
 const scene = (id,content='',player,background=sceneArt(id,player)) => '<div class="visual-scene work-scene work-'+id+(player?' player-'+player:'')+'" style="--work-picture:url('+background+')">'+content+'</div>';
 const done = note => ({done:true,note});
 const retry = note => ({note});
 function start(job){
  if(planningGames.has(job.id))return planningGames.start(job);
  if(trials[job.id])return prototypes.start(job);
  switch(job.id){
   case 'cash': job.work=cashVariants.prepare(job.cashShop||'kiosk',job.variant); break;
   case 'coffee': job.work=coffeeVariants.prepare(job.coffeeShop,job.variant,coffeeOrders); break;
   case 'bike': job.work={holes:new Map([...new Set([...punctures[job.variant],...punctures[(job.variant+2)%10].slice(0,job.stage?3:1)])].map((sector,i)=>[sector,(i+job.variant)%2?'large':'small'])),rotation:0,checked:new Set()}; break;
   case 'press': job.work={pieces:[...printOrders[job.variant%printOrders.length]],selected:null}; break;
   case 'terrace': job.work=terraceVariants.prepare(job.terraceShop,job.variant,job.stage,patios);break;
  }
 }
 function render(job){
  if(planningGames.has(job.id))return planningGames.render(job,iconButton,foodArt);
  if(trials[job.id])return prototypes.render(job);
  const w=job.work;
  switch(job.id){
   case 'cash':{
    const [total,paid,label]=w.sales[Math.min(job.n,w.sales.length-1)];
    const tray=w.coins.reduce((sum,c)=>sum+c,0);
    const used=f=>w.coins.filter(c=>c===f).length;
    const drawer=change.map(c=>iconButton('money:'+c,'<span class="currency '+(c>=500?'note':'coin')+' cash-'+c+'">'+(c>=100?c/100+' €':c+' ct')+'</span>'+(used(c)?'<small class="cash-count">'+used(c)+'×</small>':''),'Leg '+price(c)+' neer','money-piece')).join('');
    return '<p><strong>'+w.name+'</strong> · Klant '+Math.min(job.n+1,w.sales.length)+' van '+w.sales.length+' · '+label+'</p>'+
     scene('cash','<div class="work-ticket"><span>Te betalen <b>'+price(total)+'</b></span><span>Ontvangen <b>'+price(paid)+'</b></span></div>',job.player,cashVariants.art(w.shop,job.player))+
     '<div class="cash-drawer" aria-label="Kassalade">'+drawer+'</div><div class="work-bar"><strong>Op de toonbank '+price(tray)+' · Nog '+price(paid-total-tray)+'</strong>'+iconButton('cash-undo','↶','Laatste munt of biljet terug','work-secondary',w.coins.length?'':'disabled')+iconButton('cash-ok','Geef terug','Geef wisselgeld terug','primary')+'</div>';
   }
   case 'coffee':{
    const cup=w.cups[w.active],r=recipes[w.orders[w.active]],visible=cup.cup>=0;
    const max=visible?capacity[cup.cup]:235;
    const correctCup=cup.cup===r.cup;
    const extraction=espressoTarget(r);
    const complete=correctCup&&cup.espresso===r.espresso&&doseMatches(cup.milk,r.milk)&&cup.finish===coffeeFinish(r);
    const brewing=cup.extractStarted!==undefined;
    const elapsed=brewing?Date.now()-cup.extractStarted:0;
    const meter='<span class="extract-meter" aria-hidden="true" style="--target:'+((extraction-530)/5200*100)+'%;--range:'+1060/5200*100+'%;--elapsed:'+(-elapsed)+'ms"><i class="'+(brewing?'extracting':'')+'"></i></span>';
    const extractButton=iconButton('extract',brewing?'Stop espresso':'Start espresso',brewing?'Stop espresso':'Start espresso','coffee-dose work-secondary',correctCup?'':'disabled');
    const tickets=job.n>=2?'<div class="work-picks">'+w.orders.slice(2).map((recipe,i)=>iconButton(
     'coffee-ticket:'+(i+2),recipes[recipe].name,recipes[recipe].name,'work-secondary',
     'aria-pressed="'+(w.active===i+2)+'" '+(w.served.has(i+2)?'disabled':'')
    )).join('')+'</div>':'';
    return '<p><strong>'+w.name+'</strong> · '+job.n+' van '+w.orders.length+' geserveerd · '+r.name+'</p>'+tickets+
     scene('coffee','<div class="work-ticket recipe"><span>Espresso <b>'+r.espresso+' ml</b></span><span>Melk <b>'+r.milk+' ml</b></span></div>'+
     (visible?'<div class="coffee-vessel vessel-'+cup.cup+'"><div class="coffee-liquid" style="--espresso:'+cup.espresso/max*100+'%;--milk:'+cup.milk/max*100+'%"></div></div>':''),job.player,coffeeVariants.art(w.shop,job.player))+
     '<p class="coffee-cup-guide">Gebruik: <strong>'+cups[r.cup]+'</strong> · '+coffeeFinish(r)+'</p>'+
     '<div class="work-picks" aria-label="Kopjes">'+cups.map((label,i)=>iconButton('cup:'+i,label,label,'work-secondary','aria-pressed="'+(cup.cup===i)+'"')).join('')+'</div>'+
     '<div class="work-bar coffee-controls">'+extractButton+meter+
     iconButton('pour:milk','Melk <small>'+cup.milk+' / '+r.milk+' ml</small>','Melk doseren','work-secondary',(!correctCup||!r.milk||cup.milk>=capacity[cup.cup])?'disabled':'')+'</div>'+
     '<div class="work-picks">'+['Zwart','Dun schuim','Melkschuim'].map((finish,i)=>iconButton('coffee-finish:'+i,finish,finish,'work-secondary','aria-pressed="'+(cup.finish===finish)+'"')).join('')+
     iconButton('coffee-ok','Serveer','Serveer koffie','primary',complete?'':'disabled')+'</div>'+
     '<small class="work-hint">Stop de espresso in het gouden vak. Voeg melk toe in stapjes van 15 ml en kies de afwerking uit het recept.</small>';
   }
   case 'bike':{
    const leak=w.holes.get(bikeSector(w));
    return '<p>Draai de band door het water. Twee luchtbellen vragen om een kleine plakker, drie om een grote.</p>'+
     scene('bike','<div class="bike-wheel" style="--rotation:'+(-w.rotation*30)+'deg" aria-hidden="true"><div class="bike-spokes"></div></div><div class="bike-water" aria-hidden="true">'+(leak?'<span class="bike-bubbles '+leak+'">'+'<i></i>'.repeat(leak==='large'?3:2)+'</span>':'')+'</div>')+
     '<div class="work-bar bike-controls">'+iconButton('bike-turn:-1','↶','Draai links','work-secondary bike-turn')+
     '<strong aria-live="polite">'+(leak?(leak==='large'?'Grote':'Kleine')+' luchtbellen':!w.holes.size?'Controle: '+w.checked.size+'/12':w.holes.size+' lek'+(w.holes.size===1?'':'ken')+' over')+'</strong>'+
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
    const b=terraceVariants.get(w.shop);
    const props=b.spots.map(([x,y],i)=>{
     const item=w.items.get(i);
     if(!item)return '';
     const label=item==='parasol'?'Klap parasol in':'Pak kussen op';
     return iconButton('terrace:'+i,'<i class="'+item+'" aria-hidden="true"></i>',label,'patio-prop '+item+'-spot '+(i===w.carried?'carried':''),
      'style="--px:'+x+'%;--py:'+y+'%;--stripe-a:'+b.stripes[0]+';--stripe-b:'+b.stripes[1]+';--cushion-a:'+b.cushion[0]+';--cushion-b:'+b.cushion[1]+'" aria-pressed="'+(i===w.carried)+'"');
    }).join('');
    const tables=w.tables.map(i=>'<span class="patio-table" aria-hidden="true" style="--px:'+b.spots[i][0]+'%;--py:'+b.spots[i][1]+'%;--table-art:url(./'+b.table+')"></span>').join('');
    const [x,y]=w.position,[fromX,fromY]=w.from;
    const actor='<span class="patio-worker '+(w.carried===null?'':'has-cushion')+'" aria-hidden="true" style="--px:'+x+'%;--py:'+y+'%;--from-x:'+fromX+'%;--from-y:'+fromY+'%;--cushion-a:'+b.cushion[0]+'"></span>';
    return '<p><strong>'+b.name+'</strong> · Trek de luifel in, klap de parasols in en berg de kussens op.</p>'+
     scene('terrace',iconButton('awning','<i aria-hidden="true"></i>',w.awningRetracted?'Luifel ingetrokken':'Trek de luifel in','patio-awning '+(w.awningRetracted?'':'extended'),
      'style="--awning-x:'+b.awning[0]+'%;--awning-w:'+b.awning[1]+'%;--stripe-a:'+b.stripes[0]+';--stripe-b:'+b.stripes[1]+'" '+(w.awningRetracted?'disabled':''))+
      iconButton('terrace-store','<i class="cushion-box" aria-hidden="true"></i>','Leg het gekozen kussen in de kist','patio-store '+(w.carried===null?'':'ready'),'style="--px:'+b.store[0]+'%;--py:'+b.store[1]+'%"')+
      tables+props+actor,job.player,terraceVariants.art(b.id))+
     '<small class="work-hint">'+(w.carried===null?'Tik op een kussen en daarna op de kist '+(b.store[0]<50?'linksonder':'rechtsonder')+'.':'Kussen opgepakt. Tik op de kist.')+'</small>';
   }
  }
 }
 const espressoTarget=recipe=>recipe.espresso===30?2100:3500;
 const coffeeFinish=recipe=>recipe.milk===0?'Zwart':recipe.name==='Flat white'?'Dun schuim':'Melkschuim';
 const doseMatches=(amount,target)=>Math.abs(amount-target)<=5;
 const bikeSector=w=>((w.rotation%12)+12)%12;
 function walk(w,point){
  w.from=w.position;w.position=point;
 }
 function action(job,type,value){
  const w=job.work,i=Number(value);
  if(planningGames.has(job.id))return planningGames.action(job,type,i);
  if(trials[job.id])return prototypes.action(job,type,i);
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
   case 'coffee-ticket':
    if(job.n>=2&&i>=2&&i<w.orders.length&&!w.served.has(i))w.active=i;
    break;
   case 'cup':
    if(i>=0&&i<cups.length)w.cups[w.active]={cup:i,espresso:0,milk:0};
    break;
   case 'extract':{
    const cup=w.cups[w.active],r=recipes[w.orders[w.active]];
    if(cup.cup!==r.cup)break;
    if(cup.extractStarted===undefined){
     cup.extractStarted=Date.now();cup.espresso=0;
    }else{
     const duration=Date.now()-cup.extractStarted;
     delete cup.extractStarted;
     if(Math.abs(duration-espressoTarget(r))>530)return retry('De doorloop viel buiten het gouden vak. Probeer opnieuw.');
     cup.espresso=r.espresso;
    }
    break;
   }
   case 'coffee-finish':w.cups[w.active].finish=['Zwart','Dun schuim','Melkschuim'][i];break;
   case 'pour':{
    const cup=w.cups[w.active],r=recipes[w.orders[w.active]];
    if(cup.cup===r.cup&&value==='milk'&&r.milk>0&&cup.milk<capacity[cup.cup])cup.milk+=15;
    break;
   }
   case 'coffee-ok':{
    const cup=w.cups[w.active],r=recipes[w.orders[w.active]];
    if(cup.cup!==r.cup)return retry('Kies het kopje dat bij '+r.name.toLowerCase()+' past.');
    if(!doseMatches(cup.espresso,r.espresso)||!doseMatches(cup.milk,r.milk))return retry('De hoeveelheden kloppen nog niet.');
    if(cup.finish!==coffeeFinish(r))return retry('Controleer de afwerking op het recept.');
    w.served.add(w.active);
    job.n++;
    if(job.n===w.orders.length)return done('Alle koffies zijn geserveerd.');
    w.active=w.orders.findIndex((_,index)=>!w.served.has(index));
    break;
   }
   case 'bike-turn':
    w.rotation+=i;
    if(!w.holes.size){
     const sector=bikeSector(w);
     if(job.stage===1&&job.variant%3!==0&&!w.revealed&&w.checked.size>=3&&!w.checked.has(sector)){
      w.revealed=true;
      w.holes.set(sector,job.variant%2?'small':'large');
      w.checked.clear();
      return retry('Tijdens de controle zie je nog een lek. Kijk hoeveel belletjes er zijn.');
     }
     w.checked.add(bikeSector(w));
     if(w.checked.size===12)return done('De band is rondom gecontroleerd en luchtdicht.');
    }
    break;
   case 'bike-patch':
    if(!w.holes.has(bikeSector(w)))return retry('Draai verder tot je luchtbellen ziet.');
    if(w.holes.get(bikeSector(w))!==value){
     job.deadline-=2000;
     return retry('Die plakker past niet. 2 seconden kwijt.');
    }
    w.holes.delete(bikeSector(w));
    if(!w.holes.size){w.checked.add(bikeSector(w));return retry('Draai de hele band door het water om de reparatie te testen.');}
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
   case 'awning':{const b=terraceVariants.get(w.shop);walk(w,[b.awning[0]+b.awning[1]/2,19]);}w.awningRetracted=true;break;
   case 'terrace':
    if(!w.items.has(i))return {};
    if(w.items.get(i)==='cushion'&&w.carried!==null&&w.carried!==i)return retry('Leg het kussen eerst in de kist.');
    walk(w,terraceVariants.get(w.shop).spots[i]);
    if(w.items.get(i)==='parasol')w.items.delete(i);
    else w.carried=i;
    break;
   case 'terrace-store':
    if(w.carried===null)return retry('Pak eerst een kussen op.');
    {const b=terraceVariants.get(w.shop);walk(w,[b.store[0],b.store[1]-9]);}
    w.items.delete(w.carried);w.carried=null;
    break;
  }
  if(job.id==='terrace'&&!w.items.size&&w.awningRetracted)return done('Het terras is droog en opgeruimd.');
  return {};
 }
 const trials = {
  pizza:['Pizza bakken','Bestrijk het deeg en voeg de toppings uit de bestelling toe.','coffee',35],
  bread:['Brood uit de oven','Houd zes ovens in de gaten en haal het brood er goudbruin uit.','coffee',30],
  flowers:['Boeketten binden','Maak het voorbeeldboeket na.','terrace',35],
  gifts:['Cadeaus inpakken','Kies een passende doos en vouw het papier dicht.','cash',28],
  keys:['Sleutels bijmaken','Maak een kopie van het getoonde patroon.','bike',35]
 };
 titles.push(...Object.entries(trials).map(([id,[title,hint]])=>[id,title,hint]));
 Object.entries(trials).forEach(([id,entry])=>{limits[id]=entry[3];});
 const toppings=['Tomaat','Champignon','Paprika','Olijf'];
 const pizzaSprites=[4,5,6,3];
 const stems=['Tulp','Roos','Zonnebloem','Eucalyptus','Margriet'];
 const breadNames=['Baguette','Pistolet','Volkorenbrood'];
 const drawing=(i,classes='')=>'<span aria-hidden="true" class="trial-drawing '+classes+'" style="--sprite-x:'+i%4*100/3+'%;--sprite-y:'+Math.floor(i/4)*50+'%"></span>';
 const detail=(i,classes='')=>'<span aria-hidden="true" class="trial-detail '+classes+'" style="--sprite-x:'+i%4*100/3+'%;--sprite-y:'+Math.floor(i/4)*100/3+'%"></span>';
 const sizes=['Klein','Middel','Groot'];
 const sides=['Boven','Rechts','Onder','Links'];
 const pizzaDraft=(variant,stage)=>({
  order:Array.from({length:stage===2?3:2},(_,i)=>(variant+i*(variant%2?3:1))%4),
  picked:[],sauce:new Set(),cheese:new Set()
 });
 const pizzaPrep=job=>job.work.bakeUntil?job.work.next:job.work;
 function burnPizza(w){
  delete w.bakeUntil;
  w.sauce.clear();w.cheese.clear();w.picked=[];
  return retry('De pizza is verbrand. Begin opnieuw met deze bestelling.');
 }
 const prototypes = {
  start(j){
   const v=j.variant;
   j.work=({
    pizza:()=>{const draft=j.preparedPizza??pizzaDraft(v,j.stage);delete j.preparedPizza;return draft;},
    bread:()=>{
     const breads=Array.from({length:6},(_,i)=>(i+v)%3);
     const sequence=shuffle([0,1,2,3,4,5]);
     const ready=Array(6);
     sequence.forEach((oven,i)=>{ready[oven]=1.7+i*1.35;});
     return {startedAt:Date.now(),breads,ready,windows:breads.map(type=>[2.2,2.1,2.5][type]),
      done:new Set(),reload:new Map(sequence.slice(0,3).map((oven,index)=>[oven,10+index*1.35])),count:0};

    },
    flowers:()=>finalVariants.flower(j.finalShop,v,j.stage||0),
    gifts:()=>{const gift=finalVariants.gift(j.finalShop,v,j.lastGiftOrder);j.lastGiftOrder=gift.order;return gift;},
    keys:()=>({target:Array.from({length:6},(_,i)=>((v+3)*(i+1)+Math.floor(i*i/2)+Math.floor(v/3))%3+1),cuts:[3,3,3,3,3,3],at:0})
   })[j.id]();
  },
  render(j){
   const w=j.work;
   const buttons=(action,labels)=>labels.map((label,i)=>iconButton(action+':'+i,label,label,'work-secondary')).join('');
   const control=(name,label,disabled=false)=>iconButton(name,label,label,'primary',disabled?'disabled':'');
   const row=content=>'<div class="work-bar">'+content+'</div>';
   const hint=message=>'<p>'+message+'</p>';
   const drawButtons=(action,labels,offset,disabled=false)=>labels.map((label,i)=>iconButton(action+':'+i,drawing(offset+i)+'<span>'+label+'</span>',label,'work-secondary trial-option',disabled?'disabled':'')).join('');
   const chart=(values,label,active=-1)=>{
    const top=values.flatMap((height,i)=>{
     const x=6+i*15;
     const depth=(3-height)*14;
     return [x+'% '+depth+'%',(x+10)+'% '+depth+'%'];
    }).join(',');
    return '<div class="trial-key"><strong>'+label+'</strong><div class="key-metal" role="img" aria-label="'+label+': '+values.join(', ')+'"><i class="key-head"></i><i class="key-shaft" style="--profile:polygon(0 0,3% 0,'+top+',96% 28%,100% 44%,100% 72%,94% 100%,0 100%)"></i>'+
     (active<0?'':'<span class="key-guide" style="--guide:'+(11+active*15)/100+'"></span>')+'</div></div>';
   };
   switch(j.id){
    case 'pizza':{
     const draft=pizzaPrep(j)??w, canPrep=Boolean(pizzaPrep(j));
     const phase=draft.sauce.size<4?'sauce':draft.cheese.size<4?'cheese':'';
     const quadrants=Array.from({length:4},(_,i)=>'<span class="pizza-quarter quarter-'+i+'">'+
      '<span class="pizza-layer sauce'+(draft.sauce.has(i)?' spread':'')+'">'+detail(1)+'</span><span class="pizza-layer cheese'+(draft.cheese.has(i)?' spread':'')+'">'+detail(2)+'</span>'+
      '<button data-job="work:spread:'+i+'" data-spread="'+i+'" aria-label="Bestrijk deel '+(i+1)+'" '+(canPrep&&phase?'':'disabled')+'></button></span>').join('');
     const pieces=draft.picked.map((n,k)=>{
      const points=[[24,30],[54,21],[70,48],[55,69],[25,62],[44,44]];
      return points.map(([x,y],i)=>'<span class="pizza-bit ingredient-'+n+'" style="--x:'+(x+(k%2?7:-3))+'%;--y:'+(y+(k%2?6:-4))+'%;--angle:'+(i*58+k*21)+'deg"></span>').join('');
     }).join('');
     const order='<div class="pizza-order"><span class="pizza-customer" aria-hidden="true"></span><p>Ik wil graag '+draft.order.map(n=>toppings[n].toLowerCase()).join(' en ')+' op mijn pizza.</p></div>';
     const oven=iconButton('pizza-oven',w.bakeUntil?'<span class="pizza-oven-light"></span><span class="pizza-oven-gauge"></span>':'','Haal pizza uit de oven','pizza-oven '+(w.bakeUntil?'baking':''),
      w.bakeUntil?'style="--oven-delay:'+(-Math.max(0,Date.now()-(w.bakeUntil-6500)))+'ms"':'disabled');
     const ovenHint=w.bakeUntil?hint(canPrep?'Beleg de volgende pizza. Tik op de oven zodra het lampje groen is.':'Wacht op groen en tik op de oven.'):'';
     return ovenHint+scene('pizza',order+oven+'<div class="pizza-dough" aria-label="Pizza op de toonbank">'+detail(0)+quadrants+pieces+'</div>',j.player,w.bakeUntil?sceneArt('pizza',j.player):'./work-pizza-empty'+(j.player==='man'?'-man':'')+'.webp')+
      hint(phase?(phase==='sauce'?'Verdeel de tomatensaus':'Verdeel de kaas')+' over het deeg. Veeg of tik over alle vier delen.':'Voeg de toppings van de bestelling toe.')+
      row(toppings.map((label,i)=>iconButton('topping:'+i,detail(pizzaSprites[i])+'<span>'+label+'</span>',label,'trial-option work-secondary',!canPrep||phase?'disabled':'')).join(''))+
      row(control('clear','Opnieuw beleggen',!canPrep)+control('bake','Bak pizza',Boolean(phase||w.bakeUntil)));
    }
    case 'bread':return hint('Broden klaar: '+w.count+'/9 · Haal het brood eruit in het gouden vak.')+
     scene('bread','<div class="trial-ovens">'+w.ready.map((seconds,i)=>{
      const elapsed=Math.max(0,(Date.now()-w.startedAt)/1000),bread=w.breads[i];
      return iconButton('oven:'+i,'<strong>'+breadNames[bread]+'</strong><i class="oven-meter" style="--heat:'+seconds+'s;--bake:'+w.windows[i]+'s;--elapsed:'+(-elapsed)+'s"></i>',
       'Haal '+breadNames[bread].toLowerCase()+' uit de oven','work-secondary '+(w.done.has(i)?'baked':''),'style="--oven:'+bread*50+'%" '+(w.done.has(i)?'disabled':''));
     }).join('')+'</div>');
    case 'flowers':{
     const preview=!w.previewDone;
     const bouquet=preview?w.order:w.picked;
     const bound=preview||w.bound||j.won;
     const flowers=bound?'<span class="bouquet-portrait" style="--bouquet-x:'+w.portrait%3*50+'%;--bouquet-y:'+Math.floor(w.portrait/3)*100/3+'%"></span>':bouquet.map((n,i)=>'<span style="--stem:'+i+'">'+drawing(n)+'</span>').join('');
     const sample=preview?'<div class="bouquet-sample" aria-label="Bloemen in het voorbeeld">'+w.order.map(n=>drawing(n)).join('')+'</div>':'';
     return hint('<strong>'+w.name+'</strong> · '+(preview?'Onthoud het voorbeeldboeket.':bound?'Je boeket is gebonden!':'Kies de bloemen uit je hoofd.'))+
      scene('flowers','<div class="trial-bouquet '+(bound?'bound':'')+(w.bound?' finished-bouquet':'')+'" aria-label="'+bouquet.map(n=>stems[n]).join(', ')+'">'+flowers+'</div>'+sample,j.player,finalVariants.art('flowers',w.shop,j.player))+
      row(drawButtons('stem',stems,0,preview||w.bound))+row(control('undo-trial','Haal laatste bloem weg',preview||w.bound)+control('bind-flowers','Bind boeket',preview||w.bound));
    }
    case 'gifts':{
     const boxes=sizes.map((size,i)=>iconButton('box:'+i,drawing(11)+'<span>'+size+'</span>',size+' formaat doos','trial-box size-'+i,
      'aria-pressed="'+(w.box===i)+'" '+(w.folds.length?'disabled':''))).join('');
     const item=finalVariants.get('gifts',w.shop).items[w.item];
     const product=w.shop==='electronics'?'<img class="gift-product" src="'+finalVariants.product(w.item)+'" alt="" draggable="false">':detail(8+w.item);
     return hint('<strong>'+w.name+'</strong> · Kies een passende doos voor: '+item.toLowerCase()+'.')+
      scene('gifts','<div class="trial-gifts">'+boxes+'<div class="trial-present size-'+w.size+(j.won?' wrapped':'')+'" role="img" aria-label="'+item+'">'+(j.won?'':product)+'</div></div>',j.player,finalVariants.art('gifts',w.shop,j.player))+
      (w.folds.length?hint('Gevouwen: '+w.folds.length+' van 4'):hint('Onthoud de vouwvolgorde: '+w.order.map(n=>sides[n]).join(' → ')))+
      '<div class="fold-pad">'+buttons('fold',sides)+'</div>'+row(control('tape','Plak dicht'));
    }
    case 'keys':return hint('Kies een plek op de sleutel en vijl die tot hij aansluit op het voorbeeld.')+
     chart(w.target,'Voorbeeld')+chart(w.cuts,'Kopie',w.at)+
     row(w.cuts.map((_,i)=>iconButton('notch:'+i,String(i+1),'Kies inkeping '+(i+1),'work-secondary','aria-pressed="'+(i===w.at)+'"')).join(''))+
     row(control('file','Vijl inkeping')+control('blank','Nieuwe blanco sleutel')+control('key-check','Controleer de kopie'));
   }
  },
  action(j,type,i){
   const w=j.work;
   const equal=(a,b)=>a.length===b.length&&[...a].sort().every((n,k)=>n===[...b].sort()[k]);
   switch(type){
    case 'spread':{
     const draft=pizzaPrep(j);if(!draft)break;
     const layer=draft.sauce.size<4?draft.sauce:draft.cheese;
     if(i>=0&&i<4)layer.add(i);
     break;
    }
    case 'topping':{const draft=pizzaPrep(j);if(draft?.cheese.size===4&&!draft.picked.includes(i))draft.picked.push(i);break;}
    case 'clear':{const draft=pizzaPrep(j);if(draft)draft.picked=[];break;}
    case 'bake':
     if(w.bakeUntil)return retry('De pizza zit al in de oven.');
     if(w.sauce.size!==4||w.cheese.size!==4||!equal(w.order,w.picked))return retry('Controleer saus, kaas en toppings.');
     if(j.stage<2)w.next??=pizzaDraft((j.baseVariant+(j.stage+1)*3)%10,j.stage+1);
     w.bakeUntil=Date.now()+6500;
     return {note:'De pizza zit in de oven.',watchPizza:true};
    case 'pizza-oven':
     if(!w.bakeUntil)break;
     if(Date.now()<w.bakeUntil)return retry('De pizza is nog niet gaar. Wacht tot het lampje groen is.');
     if(Date.now()>=w.bakeUntil+4500)return burnPizza(w);
     delete w.bakeUntil;
     j.preparedPizza=w.next;
     return done('De pizza is uit de oven.');
    case 'oven':{
     if(w.done.has(i))break;
     const elapsed=(Date.now()-w.startedAt)/1000;
     if(elapsed<w.ready[i])return retry('Nog te vroeg. Wacht tot het gouden vak.');
     if(elapsed>w.ready[i]+w.windows[i])return {lost:true,note:'Een plaat is aangebrand.'};
     w.count++;
     if(w.reload.has(i)){
      w.ready[i]=w.reload.get(i);
      w.breads[i]=(w.breads[i]+1)%3;
      w.reload.delete(i);
     }else w.done.add(i);
     if(w.count===9)return done('Alle broden zijn goudbruin.');
     break;
    }
    case 'stem':if(w.previewDone&&w.picked.length<6)w.picked.push(i);break;
    case 'undo-trial':w.picked.pop();break;
    case 'bind-flowers':if(!w.previewDone||w.bound)return {};if(!equal(w.picked,w.order))return retry('Vergelijk de bloemen met het voorbeeld.');w.bound=true;return done('Het boeket is gebonden.');
    case 'box':if(!w.folds.length)w.box=i;break;
    case 'fold':
     if(w.box!==w.size)return retry('Kies eerst de doos die past.');
     if(w.folds.length===4)break;
     if(w.order[w.folds.length]!==i)return retry('Volg de volgende pijl.');
     w.folds.push(i);break;
    case 'tape':return w.box===w.size&&w.folds.length===4?done('Het cadeau is ingepakt.'):retry('Vouw eerst alle vier kanten.');
    case 'notch':w.at=i;break;
    case 'file':w.cuts[w.at]=Math.max(1,w.cuts[w.at]-1);break;
    case 'blank':w.cuts.fill(3);break;
    case 'key-check':return w.cuts.every((n,k)=>w.target[k]===n)?done('De kopie past.'):retry('De inkepingen komen nog niet overeen.');
   }
   return {};
  }
 };
 for(const [id,[title,hint,picture,limit]] of Object.entries(planningGames.games)){
  titles.push([id,title,hint]);
  limits[id]=limit;
 }
 return {titles,limits,sceneArt,start,render,action,burnPizza,pizzaPrep};
})();
