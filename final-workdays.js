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
 const wishes=[
  ['Ik train alleen doordeweeks in de middag. Mijn budget is € 20.',0],
  ['Ik sport na het werk. Ik wil maandelijks kunnen stoppen en heb € 28.',1],
  ['Ik train in het weekend. Een jaarcontract is prima en ik heb € 24.',2],
  ['Ik wil groepslessen en per maand kunnen opzeggen. Mijn budget is € 33.',3]
 ];
 const returnOptions=['Terugbetalen','Omruilen','Reparatie aanbieden','Retour weigeren'];
 const returnCases=[
  ['Ongeopend · 7 dagen geleden · bon aanwezig · vraagt geld terug',0],
  ['Ongeopend · 12 dagen geleden · bon aanwezig · vraagt andere maat',1],
  ['Defect · 35 dagen geleden · bon aanwezig · reparatie mogelijk',2],
  ['Ongeopend · 42 dagen geleden · bon aanwezig · vraagt geld terug',3],
  ['Ongeopend · 3 dagen geleden · geen bon · vraagt geld terug',3],
  ['Defect · 18 dagen geleden · bon aanwezig · reparatie mogelijk',2]
 ];
 const shows=id=>Object.hasOwn(games,id);
 function start(j){
  const v=j.variant;
  switch(j.id){
   case 'buying':{
    const goal=[8+v%3,6+v%4];
    const goods=['Brood','Melk','Fruit','Sap','Kaas'];
    j.work={goal,names:[goods[v%5],goods[(v+1+Math.floor(v/5))%5]],budget:6000+v*80,picked:new Set(),
     offers:goal.flatMap((n,i)=>[{i,n,cost:2800+i*100,days:1},{i,n:n+2,cost:3900,days:1},{i,n:n+5,cost:2400,days:2}])};
    break;
   }
   case 'gym':j.work={cases:[v%4,(v+1)%4,(v+2+(v>=5?1:0))%4],done:0};break;
   case 'roster':{
    const need=v%2?[2,3]:[3,2];
    const availability=[0,0,1,1,2,-1];
    j.work={need,team:availability.map((_,i)=>({name:names[(v+i)%10],available:availability[(i+v)%6]})),assigned:new Map(),selected:null};
    break;
   }
   case 'returns':j.work={cases:[v%6,(v+2)%6,(v+3+Math.floor(v/6))%6],done:0};break;
   case 'closing':{
    const pieces=Array.from({length:10},(_,i)=>units[(i*(v%2?5:1)+v+Math.floor(i/6))%units.length]);
    const total=pieces.reduce((sum,n)=>sum+n,0),diff=[-200,-100,-50,0,50,100,200,500,-500,0][v];
    j.work={pieces,total,expected:total-diff,sorted:new Set(),selected:null};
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
    return scene+'<div class="supplier-board">'+goals+badge('€',euro(selected)+' / '+euro(w.budget))+'</div>'+
     grid(w.offers.map(({i,n,cost,days},k)=>btn('supply:'+k,
      '<span class="supplier-product">'+art(productName(w.names[i]))+' × '+n+'</span><span class="game-stats">'+badge('€',euro(cost))+badge('◷',days+' d')+'</span>',
      w.names[i]+' · '+n+' stuks · '+euro(cost)+' · '+days+' dag(en)',w.picked.has(k))).join(''),2)+main('buy-now','Bestel voor morgen');
   }
   case 'gym':{
    const n=w.cases[Math.min(w.done,2)];
    const brief=[['≤ € 20','Overdag'],['≤ € 28','Avond','Per maand'],['≤ € 24','Weekend','Jaar is prima'],['≤ € 33','Groepsles','Per maand']][n];
    const features=[['Overdag'],['Alle uren','Per maand'],['Alle uren','Per jaar'],['Alle uren','Groepsles','Per maand']];
    return scene+'<div class="customer-brief">'+portrait(j.variant+w.done)+'<div>'+brief.map((label,i)=>badge(i===0?'€':'✓',label)).join('')+'</div><small>'+Math.min(w.done+1,3)+'/3</small></div>'+
     grid(plans.map(([name,price],i)=>btn('plan-gym:'+i,'<strong>'+name+'</strong>'+badge('€','€ '+price+'/mnd')+
      '<span class="game-stats">'+features[i].map(label=>badge('•',label)).join('')+'</span>',name)).join(''),2);
   }
   case 'roster':
    return '<p>Sleep medewerkers naar een dienst.</p><div class="roster-picks">'+w.team.map(({name,available},i)=>btn('worker:'+i,portrait(names.indexOf(name))+'<strong>'+name+'</strong>'+
     '<small>'+['Ochtend','Middag','Beide','Afwezig'][available<0?3:available]+'</small>',name,w.selected===i)).join('')+'</div>'+
     grid(['Ochtend','Middag'].map((name,i)=>{
      const people=[...w.assigned].filter(([,slot])=>slot===i).map(([id])=>id);
      const slots=Array.from({length:Math.max(w.need[i],people.length)},(_,n)=>people[n]===undefined?'<i class="roster-slot"></i>':'<span data-roster-person="'+people[n]+'" title="'+w.team[people[n]].name+'">'+portrait(names.indexOf(w.team[people[n]].name))+'</span>').join('');
      return btn('shift:'+i,'<strong>'+name+' · '+people.length+'/'+w.need[i]+'</strong><span class="roster-staff">'+slots+'</span>',name);
     }).join(''),2)+main('roster-check','Controleer rooster');
   case 'returns':{
    const n=w.cases[Math.min(w.done,2)];
    const [condition,when,receipt,wish]=returnCases[n][0].split(' · ');
    const icons=['€','↔','⚒','×'];
    return scene+'<div class="customer-brief">'+portrait(j.variant+w.done)+'<div class="return-receipt">'+badge('▤',receipt)+badge('◷',when)+badge('□',condition)+
     (n===0||n===1||n===2||n===5?badge('→',wish):'')+'</div><small>'+Math.min(w.done+1,3)+'/3</small></div>'+
     '<div class="return-rules"><span>Bon + ongeopend ≤ 30 dagen: € of ↔</span><span>Bon + defect: ⚒</span></div>'+
     grid(returnOptions.map((option,i)=>btn('return-answer:'+i,'<b class="return-symbol" aria-hidden="true">'+icons[i]+'</b>'+option,option)).join(''),2);
   }
   case 'closing':{
    const total=[...w.sorted].reduce((sum,i)=>sum+w.pieces[i],0);
    const ready=w.sorted.size===w.pieces.length;
    return '<div class="closing-cash-scene">'+scene+'<div class="closing-display"><span>Geteld <b>'+euro(total)+'</b></span><span>Volgens kassa <b>'+euro(w.expected)+'</b></span></div></div>'+
     (ready?'<p class="closing-balance">'+(total===w.expected?'Kassa klopt':total>w.expected?'Overschot '+euro(total-w.expected):'Tekort '+euro(w.expected-total))+'</p>'+main('seal','Sluit de kassa'):
      '<p>Sleep het geld van de toonbank naar het juiste vak.</p><div class="closing-counter">'+w.pieces.map((value,i)=>w.sorted.has(i)?'<span></span>':btn('cash-piece:'+i,moneyPicture(value),euro(value),w.selected===i)).join('')+'</div>'+
      '<div class="cash-drawer closing-tray">'+units.map((value,i)=>{
       const count=[...w.sorted].filter(k=>w.pieces[k]===value).length;
       return btn('cash-slot:'+i,moneyPicture(value)+(count?'<small>'+count+'×</small>':''),'Vak '+euro(value));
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
    if(i!==wishes[w.cases[w.done]][1])return hint('Vergelijk de tijden, voorwaarden en het budget.');
    if(++w.done===3)return win('Alle drie klanten hebben een passend abonnement.');
    break;
   case 'worker':w.selected=i;break;
   case 'shift':
    if(w.selected===null)return hint('Kies eerst een medewerker.');
    if(![i,2].includes(w.team[w.selected].available))return hint('Die medewerker is dan niet beschikbaar.');
    w.assigned.set(w.selected,i);w.selected=null;break;
   case 'roster-check':
    return w.need.every((n,i)=>[...w.assigned.values()].filter(s=>s===i).length>=n)?win('Beide diensten zijn bezet.'):hint('Er staan nog te weinig mensen op een dienst.');
   case 'return-answer':
    if(i!==returnCases[w.cases[w.done]][1])return hint('Kijk nog eens naar de bon, de staat en de retourregels.');
    if(++w.done===3)return win('Alle drie retouren zijn afgehandeld.');
    break;
   case 'cash-piece':if(!w.sorted.has(i)&&w.pieces[i]!==undefined)w.selected=i;break;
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
