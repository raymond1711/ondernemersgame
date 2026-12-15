const finalWorkdays=(()=>{
 const games={
  buying:['Spoedinkoop','Vergelijk leveranciers en koop op tijd genoeg voorraad in.','menu-buying.webp',38],
  gym:['Abonnementen verkopen','Kies een passend sportschoolabonnement.','menu-gym.webp',35],
  roster:['Personeelsrooster maken','Vul de diensten met beschikbare medewerkers.','menu-roster.webp',40],
  returns:['Retouren afhandelen','Bekijk de bon en kies wat de winkel kan aanbieden.','menu-returns.webp',40],
  closing:['Kassa afsluiten','Tel het geld en vergelijk het met het kassasaldo.','menu-closing.webp',38]
 };
 const win=note=>({done:true,note}),hint=note=>({note});
 const names=['Sam','Jules','Robin','Noor','Alex','Bo','Kim','Dani','Tess','Charlie'];
 const units=[2000,1000,500,200,100,50,20,10];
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
    const counts=units.map((_,i)=>1+(v+i*3)%4);
    const total=counts.reduce((sum,n,i)=>sum+n*units[i],0),diff=[-200,-100,-50,0,50,100,200,500,-500,0][v];
    j.work={counts,total,expected:total-diff,typed:'',checked:false};
    break;
   }
  }
 }
 function render(j,button){
  const w=j.work,[,,image]=games[j.id];
  const btn=(cmd,visual,label,pressed=false)=>button(cmd,visual,label,'work-secondary planning-button','aria-pressed="'+pressed+'"');
  const grid=(content,cols)=>'<div class="planning-grid" style="--planning-cols:'+cols+'">'+content+'</div>';
  const main=(cmd,label)=>button(cmd,label,label,'primary');
  const scene='<div class="last-work-scene" style="--last-art:url(./'+image+')" aria-hidden="true"></div>';
  switch(j.id){
   case 'buying':{
    const selected=[...w.picked].reduce((sum,i)=>sum+w.offers[i].cost,0);
    return scene+'<p>Voor morgen: '+w.goal.map((n,i)=>n+' × '+w.names[i]).join(' en ')+'. Budget '+euro(w.budget)+'.</p>'+
     grid(w.offers.map(({i,n,cost,days},k)=>btn('supply:'+k,w.names[i]+' · '+n+' stuks<br>'+euro(cost)+' · '+days+' dag'+(days===1?'':'en'),w.names[i]+' aanbieding '+(k+1),w.picked.has(k))).join(''),2)+
     '<p>Gekozen: '+euro(selected)+'</p>'+main('buy-now','Plaats bestelling');
   }
   case 'gym':{
    const [label]=wishes[w.cases[Math.min(w.done,2)]];
    return scene+'<p>Klant '+Math.min(w.done+1,3)+' van 3</p><p class="last-quote">“'+label+'”</p>'+
     grid(plans.map(([name,price,terms],i)=>btn('plan-gym:'+i,name+' · € '+price+'/mnd<br>'+terms,name)).join(''),2);
   }
   case 'roster':
    return scene+'<p>Kies een medewerker en tik op een dienst. Iedereen kan maximaal één dienst werken.</p>'+
     grid(w.team.map(({name,available},i)=>btn('worker:'+i,name+' · '+['Ochtend','Middag','Beide','Afwezig'][available<0?3:available]+(w.assigned.has(i)?'<br>Ingepland':''),name,w.selected===i)).join(''),2)+
     grid(['Ochtend','Middag'].map((name,i)=>{
      const people=[...w.assigned].filter(([,slot])=>slot===i).map(([id])=>w.team[id].name);
      return btn('shift:'+i,name+' · '+people.length+'/'+w.need[i]+(people.length?'<br>'+people.join(', '):''),name);
     }).join(''),2)+main('roster-check','Controleer rooster');
   case 'returns':{
    const [label]=returnCases[w.cases[Math.min(w.done,2)]];
    return scene+'<p>Klant '+Math.min(w.done+1,3)+' van 3</p><p class="last-quote">'+label+'</p>'+
     '<p class="work-hint">Bon nodig. Ongeopend binnen 30 dagen: geld terug of omruilen. Defect met bon: reparatie als die mogelijk is.</p>'+
     grid(returnOptions.map((option,i)=>btn('return-answer:'+i,option,option)).join(''),2);
   }
   case 'closing':
    return scene+'<p>Kassasaldo volgens het dagoverzicht: <strong>'+euro(w.expected)+'</strong>.</p>'+
     grid(w.counts.map((n,i)=>'<strong>'+n+' × '+euro(units[i])+'</strong>').join(''),4)+
     (w.checked?'<p>Geteld: '+euro(w.total)+'. Wat klopt voor deze kassa?</p>'+
       grid(['Tekort','Klopt','Overschot'].map((label,i)=>btn('balance:'+i,label,label)).join(''),3):
       '<p>Geteld: <strong>'+euro(Number(w.typed||0))+'</strong></p>'+
       grid([...Array.from({length:10},(_,i)=>btn('digit:'+i,String(i),'Cijfer '+i)),btn('erase','⌫','Wis laatste cijfer'),main('count','Bevestig telling')].join(''),4)+
       '<small class="work-hint">Tik het bedrag in centen. Voor € 12,50 tik je 1250.</small>');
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
   case 'digit':if(w.typed.length<6)w.typed+=i;break;
   case 'erase':w.typed=w.typed.slice(0,-1);break;
   case 'count':
    if(Number(w.typed)!==w.total)return hint('Het getelde bedrag klopt nog niet.');
    w.checked=true;break;
   case 'balance':
    if(i!==Math.sign(w.total-w.expected)+1)return hint('Vergelijk het getelde bedrag met het kassasaldo.');
    return win('De kassa is afgesloten en het verschil is genoteerd.');
  }
  return {};
 }
 return {games,shows,start,render,action};
})();
