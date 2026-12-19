const finalWorkdays=(()=>{
 const games={
  buying:['Spoedinkoop','Vul je mand met de aantallen op het boodschappenlijstje.','menu-buying.webp',38],
  gym:['Abonnementen verkopen','Stel een abonnement samen dat aansluit op de klantwensen.','menu-gym.webp',35],
  roster:['Personeelsrooster maken','Vul de diensten met beschikbare medewerkers.','menu-roster.webp',40],
  returns:['Retouren afhandelen','Bekijk de bon en kies wat de winkel kan aanbieden.','menu-returns.webp',40],
  closing:['Kassa afsluiten','Sorteer munten en biljetten in de kassalade.','menu-closing.webp',38]
 };
 const win=note=>({done:true,note}),hint=note=>({note});
 const names=['Sam','Jules','Robin','Noor','Alex','Bo','Kim','Dani','Tess','Charlie'];
 const units=[50,100,200,500,1000,2000];
 const euro=cents=>new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'}).format(cents/100);
 const gymOptions=[
  {label:'Sporttijden',choices:['Daluren (ma–vr tot 16.00)','Doordeweeks alle uren','Alle dagen alle uren']},
  {label:'Looptijd',choices:['Maandelijks opzegbaar','Jaarcontract']},
  {label:'Groepslessen',choices:['Geen groepslessen','Inclusief groepslessen']}
 ];
 const gymWishes=[
  ['Ik sport alleen op werkdagen vóór 16.00 uur.','Op werkdagen wil ik ook in de avond kunnen sporten. In het weekend hoeft het niet.','Ik wil op alle dagen kunnen sporten, ook in het weekend.'],
  ['Ik wil elke maand kunnen opzeggen.','Ik vind een contract voor een heel jaar prima.'],
  ['Ik train zelfstandig, zonder groepslessen.','Ik wil daarnaast groepslessen kunnen volgen.']
 ];
 const gymCase=n=>[n%3,Math.floor(n/3)%2,Math.floor(n/6)%2];
 const shifts=['Ochtend','Middag','Sluiting'];
 const staffDetails=person=>person.available.length?person.available.map(i=>shifts[i]).join(' · ')+' · '+(person.key?'Met sleutel':'Geen sleutel'):'Afwezig';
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
 const groceries=['Melk','Baguette','Kaas','Paprika','Appel','Druiven','Croissant','Sap','Banaan','Yoghurt','Broccoli','Broodje'];
 const dayLabel=new Intl.DateTimeFormat('nl-NL',{day:'numeric',month:'short',year:'numeric'});
 const returnProducts=['Trui','Koffiezetter','Koptelefoon','Jas','Broek','Lamp'];
 const shows=id=>Object.hasOwn(games,id);
 function start(j){
  const v=j.variant;
  switch(j.id){
   case 'buying':{
    j.work=buyingVariants.prepare(j.buyingShop||'bakery',v,j.stage);
    break;
   }
   case 'gym':j.work={cases:Array.from({length:7},(_,i)=>(v+i*5)%12),done:0,choices:[null,null,null]};break;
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
    const item=name=>buyingVariants.item(name,art);
    const list=[...w.goal].map(([name,n])=>'<span class="'+((w.basket.get(name)||0)===n?'list-ticked':'')+'">'+item(name)+'<strong>'+name+' '+(w.basket.get(name)||0)+'/'+n+'</strong></span>').join('');
    const basket=[...w.basket].filter(([,n])=>n>0).map(([name,n])=>btn('basket-remove:'+w.shelf.indexOf(name),item(name)+'<b>'+n+'×</b>',name+' uit mand')).join('');
    const shelves=w.shelf.map((name,i)=>{
     const [x,y,width,height]=buyingVariants.layout(w.shop)[i];
     return button('supply:'+i,item(name),name+' in mand','buying-product','style="--buy-x:'+x+'%;--buy-y:'+y+'%;--buy-w:'+width+'%;--buy-h:'+height+'%"');
    }).join('');
    return '<p><strong>'+w.name+'</strong> · Verzamel de benodigde voorraad.</p><div class="shopping-list" aria-label="Boodschappenlijst">'+list+'</div><div class="buying-room" aria-label="Voorraad '+w.name+'" style="--buy-room:url('+buyingVariants.art(w.shop)+')">'+shelves+'</div>'+
     '<div class="shopping-basket" aria-label="Boodschappenmand">'+(basket||'Mand is leeg')+'</div><small>Tik in de mand om één product terug te leggen.</small>'+main('buy-now','Controleer de mand');
   }
   case 'gym':{
    const complete=w.done===w.cases.length;
    const goal=gymCase(w.cases[Math.min(w.done,w.cases.length-1)]);
    const brief=gymWishes.map((texts,k)=>texts[goal[k]]).join(' ');
    return '<div class="customer-brief gym-brief gym-request">'+portrait(j.variant+w.done)+'<div><strong>Klant '+Math.min(w.done+1,w.cases.length)+'/'+w.cases.length+'</strong><p>'+brief+'</p></div></div>'+
     '<div class="gym-builder">'+gymOptions.map(({label,choices},group)=>'<fieldset><legend>'+label+'</legend><div class="gym-options">'+choices.map((choice,i)=>btn('gym-option:'+(group*10+i),'<span>'+choice+'</span>',choice,w.choices[group]===i)).join('')+'</div></fieldset>').join('')+'</div>'+
     (complete?'':main('gym-confirm','Abonnement afsluiten'));
   }
   case 'roster':{
    const head=i=>'<span class="roster-head"><img class="roster-head-source" src="./wardrobe-'+names.indexOf(w.team[i].name)+'-0.webp" alt=""></span>';
    const card=i=>head(i)+'<strong>'+w.team[i].name+'</strong><small>'+staffDetails(w.team[i])+'</small>';
    const free=w.team.map((p,i)=>!w.assigned.has(i)&&p.available.length?btn('worker:'+i,card(i),p.name+', '+staffDetails(p),w.selected===i):'').join('');
    return '<p>Plan twee medewerkers per dienst, minstens één met een sleutel. Tik op een ingeplande medewerker om die terug te zetten. '+(w.absence?'Een medewerker is uitgevallen. Pas het rooster aan.':'')+'</p>'+
      '<div class="roster-layout"><div class="roster-picks" data-roster-return-zone><h3>Beschikbaar</h3>'+(free||'<small>Iedereen is ingepland.</small>')+'</div>'+
      '<div class="roster-board">'+shifts.map((name,i)=>{
       const people=[...w.assigned].filter(([,slot])=>slot===i).map(([id])=>id);
       const slots=Array.from({length:w.need[i]},(_,n)=>people[n]===undefined?'<i class="roster-slot"></i>':button('worker-return:'+people[n],card(people[n]),w.team[people[n]].name+' terugzetten · '+staffDetails(w.team[people[n]]),'roster-person','data-roster-person="'+people[n]+'"')).join('');
       return '<div class="roster-shift shift-'+i+'" data-job="work:shift:'+i+'">'+btn('shift:'+i,'<strong>'+name+' · '+people.length+'/'+w.need[i]+'</strong>',name)+'<div class="roster-staff">'+slots+'</div></div>';
      }).join('')+'</div></div>'+main('roster-check','Controleer rooster');
   }
   case 'returns':{
    const [product,days,receipt,condition,wish,canRepair]=returnCases[w.cases[Math.min(w.done,w.cases.length-1)]];
    const icons=['€','↔','⚒','×'];
    const bought=new Date();bought.setDate(bought.getDate()-days);
    const productTile=returnProducts.indexOf(product);
    const item='<span class="return-product '+(condition==='defect'?'is-defect':'')+'" role="img" aria-label="'+product+', '+condition+'" style="--product-x:'+(productTile%3*50)+'%;--product-y:'+(productTile>=3?100:0)+'%"></span>';
    return '<div class="return-counter"><div class="return-customer">'+portrait(j.variant+w.done)+item+
     '<p class="return-speech">Ik wil graag '+({'Geld terug':'mijn geld terug','Andere maat':'een andere maat','Reparatie':'een reparatie'}[wish])+'.</p></div>'+
     '<div class="return-receipt"><strong>'+(receipt?'Kassabon':'Geen bon')+'</strong><div>'+item+' '+product+'</div>'+
     (receipt?'<div>'+dayLabel.format(bought)+'<br>'+days+' dagen geleden</div>':'<div>Aankoop volgens klant: '+days+' dagen geleden</div>')+
     '<div>'+condition+(condition==='defect'?(canRepair?' · reparatie mogelijk':' · reparatie onmogelijk'):'')+'</div></div></div>'+
     '<div class="return-rules"><span>Bon vereist. Ongeopend binnen 30 dagen: terugbetalen of ruilen volgens de klantwens.</span><span>Defect met bon: repareren als het kan, anders omruilen.</span></div>'+
     '<div class="return-choices">'+grid(returnOptions.map((option,i)=>btn('return-answer:'+i,'<b class="return-symbol" aria-hidden="true">'+icons[i]+'</b>'+option,option)).join(''),2)+'</div>';
   }
   case 'closing':{
    const total=[...w.sorted].reduce((sum,i)=>sum+w.pieces[i],0);
    const ready=w.sorted.size===w.pieces.length;
    return '<div class="closing-cash-scene">'+scene+'<div class="closing-display"><span>Geteld <b>'+euro(total)+'</b></span><span>Volgens kassa <b>'+euro(w.expected)+'</b></span></div></div>'+
     (ready?'<p class="closing-balance">'+(total===w.expected?'Kassa klopt':total>w.expected?'Overschot '+euro(total-w.expected):'Tekort '+euro(w.expected-total))+'</p>'+main('seal','Sluit de kassa'):
      '<p>Sleep het geld van de toonbank naar het juiste vak.</p><div class="closing-counter">'+w.pieces.map((value,i)=>w.sorted.has(i)||w.misplaced===i?'<span></span>':btn('cash-piece:'+i,moneyPicture(value),euro(value),w.selected===i)).join('')+'</div>'+
      (w.misplaced!==null?'<div class="cash-found">'+btn('cash-return','Terugleggen', 'Geld uit verkeerd vak terugleggen')+'</div>':'')+
      '<div class="cash-drawer closing-tray">'+units.map((value,i)=>{
       const count=[...w.sorted].filter(k=>w.pieces[k]===value).length;
       const wrong=w.misplaced!==null&&i===(units.indexOf(w.pieces[w.misplaced])+1)%units.length;
       return '<div>'+btn('cash-slot:'+i,moneyPicture(value)+(count?'<small>'+count+'×</small>':''),'Vak '+euro(value))+
        (wrong?'<span class="wrong-cash" aria-label="Geld in verkeerd vak">!</span>':'')+'</div>';
      }).join('')+'</div>');
   }
  }
 }
 function action(j,command,i){
  const w=j.work;
  switch(command){
   case 'supply':{
    const name=w.shelf[i];if(name)w.basket.set(name,(w.basket.get(name)||0)+1);break;
   }
   case 'basket-remove':{
    const name=w.shelf[i],count=w.basket.get(name)||0;
    if(count>1)w.basket.set(name,count-1);else w.basket.delete(name);break;
   }
   case 'buy-now':
    if(w.goal.size!==w.basket.size||[...w.goal].some(([name,n])=>w.basket.get(name)!==n))return hint('De mand klopt nog niet. Controleer het lijstje.');
    return win('Je hebt precies de juiste boodschappen.');
   case 'gym-option':{
    const group=Math.floor(i/10),choice=i%10;
    if(gymOptions[group]?.choices[choice]!==undefined&&w.done<w.cases.length)w.choices[group]=w.choices[group]===choice?null:choice;
    break;
   }
   case 'gym-confirm':{
    if(w.done>=w.cases.length)return {};
    if(w.choices.some(c=>c===null))return hint('Kies voor elk onderdeel een optie.');
    if(!gymCase(w.cases[w.done]).every((c,k)=>w.choices[k]===c)){j.deadline-=3000;return hint('Het abonnement sluit nog niet aan op alle wensen. −3 s');}
    if(++w.done===w.cases.length)return win('Alle klanten hebben een passend abonnement.');
    w.choices=[null,null,null];break;
   }
   case 'worker':
    if(w.team[i]?.available.length)w.selected=i;
    break;
   case 'worker-return':
    if(w.assigned.has(i)){w.assigned.delete(i);w.selected=null;}
    break;
   case 'shift':
    if(w.selected===null)return hint('Kies eerst een medewerker.');
    if(!w.team[w.selected].available.includes(i))return hint('Die medewerker is dan niet beschikbaar.');
    if([...w.assigned].filter(([person,slot])=>slot===i&&person!==w.selected).length>=w.need[i])return hint('Deze dienst is vol. Zet eerst een medewerker terug.');
    w.assigned.set(w.selected,i);w.selected=null;break;
   case 'roster-check':
    if(!w.need.every((n,slot)=>{
     const people=[...w.assigned].filter(([,shift])=>shift===slot);
     return people.length===n&&people.some(([person])=>w.team[person].key);
    }))return hint('Elke dienst heeft twee mensen nodig, met minstens één sleutel.');
    if(w.absence)return win('Alle diensten zijn bezet.');
    w.absence=true;
    const absent=w.assigned.has(1)?1:0; // both alternatives leave a solvable roster
    w.team[absent].available=[];
    w.assigned.delete(absent);
    w.selected=null;
    return hint(w.team[absent].name+' is uitgevallen. Pas het rooster aan.');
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
