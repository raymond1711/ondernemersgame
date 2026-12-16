const finalWorkdays=(()=>{
 const games={
  buying:['Spoedinkoop','Vergelijk leveranciers en koop op tijd genoeg voorraad in.','menu-buying.webp',38],
  gym:['Abonnementen verkopen','Kies een passend sportschoolabonnement.','menu-gym.webp',35],
  roster:['Personeelsrooster maken','Vul de diensten met beschikbare medewerkers.','menu-roster.webp',40],
  returns:['Retouren afhandelen','Bekijk de bon en kies wat de winkel kan aanbieden.','menu-returns.webp',40],
  closing:['Kassa afsluiten','Sorteer munten en biljetten in de kassalade.','menu-closing.webp',38]
 };
 const win=note=>({done:true,note}),hint=note=>({note});
 const names=['Sam','Jules','Robin','Noor','Alex','Bo','Kim','Dani','Tess','Charlie'];
 const units=[50,100,200,500,1000,2000];
 const euro=cents=>new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'}).format(cents/100);
 const plans=[
  ['Daluren',19,'Doordeweeks vóór 16.00 uur'],
  ['Flex',27,'Alle uren, maandelijks opzegbaar'],
  ['Jaar',23,'Alle uren, jaarcontract'],
  ['Groepsles',32,'Alle uren en groepslessen, maandelijks opzegbaar']
 ];
 // The budget is one constraint alongside opening hours, contract and lessons.
 const wishes=[
  [19,['Overdag'],0],[22,['Overdag'],0],[23,['Weekend','Jaarcontract'],2],
  [26,['Avond','Jaarcontract'],2],[27,['Weekend','Per maand'],1],
  [29,['Avond','Per maand'],1],[31,['Weekend','Per maand'],1],
  [32,['Groepsles','Per maand'],3],[38,['Avond','Groepsles'],3],
  [40,['Weekend','Groepsles','Per maand'],3],[25,['Avond'],2],
  [36,['Overdag','Jaarcontract'],2]
 ];
 const features=[['Overdag'],['Alle uren','Per maand'],['Alle uren','Jaarcontract'],['Alle uren','Groepsles','Per maand']];
 const fitsPlan=(budget,needs,i)=>plans[i][1]<=budget&&needs.every(need=>
  features[i].includes(need)||(['Overdag','Avond','Weekend'].includes(need)&&features[i].includes('Alle uren'))
 );
 const returnOptions=['Terugbetalen','Omruilen','Reparatie aanbieden','Retour weigeren'];
 const returnCases=[
  ['Trui',7,true,'ongeopend','Geld terug',false],
  ['Trui',7,true,'ongeopend','Andere maat',false],
  ['Koffiezetter',35,true,'defect','Geld terug',true],
  ['Koffiezetter',35,false,'defect','Reparatie',true],
  ['Koptelefoon',12,true,'gebruikt','Geld terug',false],
  ['Koptelefoon',12,true,'defect','Geld terug',false],
  ['Jas',30,true,'ongeopend','Geld terug',false],
  ['Jas',31,true,'ongeopend','Geld terug',false],
  ['Broek',16,true,'ongeopend','Andere maat',false],
  ['Broek',16,false,'ongeopend','Andere maat',false],
  ['Koffiezetter',35,true,'defect','Andere maat',false],
  ['Lamp',3,true,'defect','Geld terug',true]
 ];
 function returnAnswer([,days,receipt,condition,wish,canRepair]){
  if(!receipt)return 3;
  if(condition==='defect')return canRepair?2:1;
  if(condition==='ongeopend'&&days<=30)return wish==='Andere maat'?1:0;
  return 3;
 }
 const shows=id=>Object.hasOwn(games,id);
 function start(j){
  const v=j.variant;
  switch(j.id){
   case 'buying':{
    const goal=[8+v%3,6+v%4];
    const goods=['Brood','Melk','Fruit','Sap','Kaas'];
    j.work={goal,names:[goods[v%5],goods[(v+1+Math.floor(v/5))%5]],budget:6000+v*80,picked:new Set(),
     offers:goal.flatMap((n,i)=>[
      {i,n:j.stage&&i===0?n-3:n,cost:j.stage&&i===0?1620:2800+i*100,days:1},
      {i,n:j.stage&&i===0?3:n+2,cost:j.stage&&i===0?1280:3900,days:1},
      {i,n:n+5,cost:2400,days:2}
     ])};
    break;
   }
   case 'gym':j.work={cases:Array.from({length:7},(_,i)=>(v+i*5)%wishes.length),done:0};break;
   case 'roster':{
    const availability=[[0],[0,2],[0,1],[1],[1,2],[2],[1,2]];
    j.work={need:[2,2,2],team:availability.map((available,i)=>({
     name:names[(v+i)%10],available,key:[1,2,3,5,6].includes(i)
    })),assigned:new Map(),selected:null,absence:false};
    break;
   }
   case 'returns':j.work={cases:Array.from({length:7},(_,i)=>(v+i*5)%returnCases.length),done:0};break;
   case 'closing':{
    const pieces=Array.from({length:12},(_,i)=>units[(i*(v%2?5:1)+v+Math.floor(i/6))%units.length]);
    const total=pieces.reduce((sum,n)=>sum+n,0),diff=[-200,-100,-50,0,50,100,200,500,-500,0][v];
    const misplaced=j.stage?0:null;
    j.work={pieces,total,expected:total-diff,sorted:new Set(),selected:null,misplaced};
    break;
   }
  }
 }
 function render(j,button,art){
  const w=j.work,[,,image]=games[j.id];
  const btn=(cmd,visual,label,pressed=false)=>button(cmd,visual,label,'work-secondary planning-button','aria-pressed="'+pressed+'"');
  const grid=(content,cols)=>'<div class="planning-grid" style="--planning-cols:'+cols+'">'+content+'</div>';
  const main=(cmd,label)=>button(cmd,label,label,'primary');
  const scene='<div class="last-work-scene" style="--last-art:url(./'+image+')" aria-hidden="true"></div>';
  const badge=(glyph,label)=>'<span class="game-stat"><i aria-hidden="true">'+glyph+'</i>'+label+'</span>';
  const portrait=i=>'<img class="game-portrait" src="./wardrobe-'+i%10+'-0.webp" alt="">';
  const productName=name=>({Brood:'Baguette',Fruit:'Appel'})[name]||name;
  const moneyPicture=c=>'<span class="currency '+(c>=500?'note':'coin')+' cash-'+c+'">'+(c<100?c+' ct':c/100+' €')+'</span>';
  switch(j.id){
   case 'buying':{
    const selected=[...w.picked].reduce((sum,i)=>sum+w.offers[i].cost,0);
    const goals=w.names.map((name,i)=>{
     const qty=[...w.picked].reduce((sum,k)=>sum+(w.offers[k].i===i&&w.offers[k].days===1?w.offers[k].n:0),0);
     return '<span>'+art(productName(name))+'<strong>'+qty+' / '+w.goal[i]+'</strong></span>';
    }).join('');
    return scene+(j.stage?'<p>Een leverancier kan minder leveren. Vul de bestelling aan bij een tweede leverancier.</p>':'')+'<div class="supplier-board">'+goals+badge('€',euro(selected)+' / '+euro(w.budget))+'</div>'+
     grid(w.offers.map(({i,n,cost,days},k)=>btn('supply:'+k,
      '<span class="supplier-product">'+art(productName(w.names[i]))+' × '+n+'</span><span class="game-stats">'+badge('€',euro(cost))+badge('◷',days+' d')+'</span>',
      w.names[i]+' · '+n+' stuks · '+euro(cost)+' · '+days+' dag(en)',w.picked.has(k))).join(''),2)+main('buy-now','Bestel voor morgen');
   }
   case 'gym':{
    const [budget,needs]=wishes[w.cases[Math.min(w.done,w.cases.length-1)]];
    const brief=['≤ € '+budget,...needs];
    const planOrder=plans.map((_,i)=>(i+j.variant+w.done)%plans.length);
    return scene+'<div class="customer-brief">'+portrait(j.variant+w.done)+'<div>'+brief.map((label,i)=>badge(i===0?'€':'✓',label)).join('')+'</div><small>'+Math.min(w.done+1,w.cases.length)+'/'+w.cases.length+'</small></div>'+
     grid(planOrder.map(i=>{const [name,price]=plans[i];return btn('plan-gym:'+i,'<strong>'+name+'</strong>'+badge('€','€ '+price+'/mnd')+
      '<span class="game-stats">'+features[i].map(label=>badge('•',label)).join('')+'</span>',name);}).join(''),2);
   }
   case 'roster':
    return '<p>Sleep twee medewerkers naar elke dienst, minstens één met een sleutel. '+(w.absence?'Een medewerker is uitgevallen. Pas het rooster aan.':'')+'</p><div class="roster-picks">'+w.team.map(({name,available,key},i)=>btn('worker:'+i,portrait(names.indexOf(name))+'<strong>'+name+'</strong>'+
     '<small>'+(available.map(slot=>['Ochtend','Middag','Sluiting'][slot]).join(' · ')||'Afwezig')+(key?' · Sleutel':'')+'</small>',name,w.selected===i)).join('')+'</div>'+
     grid(['Ochtend','Middag','Sluiting'].map((name,i)=>{
      const people=[...w.assigned].filter(([,slot])=>slot===i).map(([id])=>id);
      const slots=Array.from({length:Math.max(w.need[i],people.length)},(_,n)=>people[n]===undefined?'<i class="roster-slot"></i>':'<span data-roster-person="'+people[n]+'" title="'+w.team[people[n]].name+'">'+portrait(names.indexOf(w.team[people[n]].name))+'</span>').join('');
      return btn('shift:'+i,'<strong>'+name+' · '+people.length+'/'+w.need[i]+'</strong><span class="roster-staff">'+slots+'</span>',name);
     }).join(''),2)+main('roster-check','Controleer rooster');
   case 'returns':{
    const [product,days,receipt,condition,wish,canRepair]=returnCases[w.cases[Math.min(w.done,w.cases.length-1)]];
    const icons=['€','↔','⚒','×'];
    return scene+'<div class="customer-brief">'+portrait(j.variant+w.done)+'<div class="return-receipt">'+
     '<strong>'+product+'</strong>'+badge('▤',receipt?'Bon aanwezig':'Geen bon')+badge('◷',days+' dagen geleden')+badge('□',condition)+
     badge('→',wish)+(condition==='defect'?badge('⚒',canRepair?'Reparatie mogelijk':'Reparatie onmogelijk'):'')+
     '</div><small>'+Math.min(w.done+1,w.cases.length)+'/'+w.cases.length+'</small></div>'+
     '<div class="return-rules"><span>Bon vereist. Ongeopend binnen 30 dagen: terugbetalen of ruilen volgens de klantwens.</span><span>Defect met bon: repareren als het kan, anders omruilen.</span></div>'+
     grid(returnOptions.map((option,i)=>btn('return-answer:'+i,'<b class="return-symbol" aria-hidden="true">'+icons[i]+'</b>'+option,option)).join(''),2);
   }
   case 'closing':{
    const total=[...w.sorted].reduce((sum,i)=>sum+w.pieces[i],0);
    const ready=w.sorted.size===w.pieces.length;
    return '<div class="closing-cash-scene">'+scene+'<div class="closing-display"><span>Geteld <b>'+euro(total)+'</b></span><span>Volgens kassa <b>'+euro(w.expected)+'</b></span></div></div>'+
     (ready?'<p class="closing-balance">'+(total===w.expected?'Kassa klopt':total>w.expected?'Overschot '+euro(total-w.expected):'Tekort '+euro(w.expected-total))+'</p>'+main('seal','Sluit de kassa'):
      '<p>Sleep het geld van de toonbank naar het juiste vak.</p><div class="closing-counter">'+w.pieces.map((value,i)=>w.sorted.has(i)||w.misplaced===i?'<span></span>':btn('cash-piece:'+i,moneyPicture(value),euro(value),w.selected===i)).join('')+'</div>'+
      '<div class="cash-drawer closing-tray">'+units.map((value,i)=>{
       const count=[...w.sorted].filter(k=>w.pieces[k]===value).length;
       const wrong=w.misplaced!==null&&i===(units.indexOf(w.pieces[w.misplaced])+1)%units.length;
       return '<div>'+btn('cash-slot:'+i,moneyPicture(value)+(count?'<small>'+count+'×</small>':''),'Vak '+euro(value))+
        (wrong?btn('cash-return',moneyPicture(w.pieces[w.misplaced]),'Haal '+euro(w.pieces[w.misplaced])+' uit het verkeerde vak'):'')+'</div>';
      }).join('')+'</div>');
   }
  }
 }
 function action(j,command,i){
  const w=j.work;
  switch(command){
   case 'supply':if(w.picked.has(i))w.picked.delete(i);else w.picked.add(i);break;
   case 'buy-now':{
    const orders=[...w.picked].map(k=>w.offers[k]);
    if(orders.some(o=>o.days>1))return hint('Een leverancier levert te laat.');
    if(orders.reduce((sum,o)=>sum+o.cost,0)>w.budget)return hint('Dit is boven je budget.');
    if(!w.goal.every((n,i)=>orders.filter(o=>o.i===i).reduce((sum,o)=>sum+o.n,0)>=n))return hint('Je hebt nog niet genoeg voorraad.');
    return win('De juiste voorraad komt morgen binnen.');
   }
   case 'plan-gym':
    if(!fitsPlan(...wishes[w.cases[w.done]].slice(0,2),i)){j.deadline-=3000;return hint('Vergelijk de tijden, voorwaarden en het budget. −3 s');}
    if(++w.done===w.cases.length)return win('Alle klanten hebben een passend abonnement.');
    break;
   case 'worker':w.selected=i;break;
   case 'shift':
    if(w.selected===null)return hint('Kies eerst een medewerker.');
    if(!w.team[w.selected].available.includes(i))return hint('Die medewerker is dan niet beschikbaar.');
    w.assigned.set(w.selected,i);w.selected=null;break;
   case 'roster-check':
    if(!w.need.every((n,slot)=>{
     const people=[...w.assigned].filter(([,shift])=>shift===slot);
     return people.length===n&&people.some(([person])=>w.team[person].key);
    }))return hint('Elke dienst heeft twee mensen nodig, met minstens één sleutel.');
    if(w.absence)return win('Alle diensten zijn bezet.');
    w.absence=true;
    w.team[1].available=[];
    w.assigned.delete(1);
    return hint(w.team[1].name+' is uitgevallen. Pas het rooster aan.');
   case 'return-answer':
    if(i!==returnAnswer(returnCases[w.cases[w.done]])){j.deadline-=3000;return hint('Kijk nog eens naar de bon, de staat en de retourregels. −3 s');}
    if(++w.done===w.cases.length)return win('Alle retouren zijn afgehandeld.');
    break;
   case 'cash-return':w.misplaced=null;break;
   case 'cash-piece':if(w.misplaced!==i&&!w.sorted.has(i)&&w.pieces[i]!==undefined)w.selected=i;break;
   case 'cash-slot':
    if(w.selected===null)return hint('Kies eerst een munt of biljet.');
    if(units[i]!==w.pieces[w.selected])return hint('Dat is een ander vak.');
    w.sorted.add(w.selected);w.selected=null;break;
   case 'seal':
    if(w.sorted.size!==w.pieces.length)return hint('Sorteer eerst al het geld.');
    return win('De kassa is geteld en afgesloten.');
  }
  return {};
 }
 return {games,shows,start,render,action};
})();
