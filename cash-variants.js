// The nine businesses from the agreed minigame matrix. All monetary values in cents.
const cashVariants=(()=>{
 const shops=[
  ['kiosk','Kiosk',[['Flesje water',185],['Kranten en tijdschrift',745],['Broodje kaas',395],['Chips en cola',425],['Tijdschrift',595],['Twee energiedrankjes',530],['Kauwgom en snoep',285],['Sandwich en sap',695],['Drie flesjes water',555],['Chocoladereep',175],['Pakket lunch',875],['Tijdschrift en koffie',835]]],
  ['coffee','Koffiestand',[['Espresso',245],['Cappuccino',335],['Latte',385],['Koffie en croissant',545],['Twee cappuccino’s',670],['Flat white',375],['Thee en muffin',595],['Twee latte’s',770],['IJskoffie',455],['Drie espresso’s',735],['Koffiebonen',1245],['Cappuccino en taart',645]]],
  ['flowerstall','Bloemenkraam',[['Bos tulpen',695],['Bos rozen',1295],['Zonnebloemen',845],['Bos anjers',565],['Gemengd boeket',1495],['Twee bossen tulpen',1390],['Bos gerbera’s',795],['Chrysanten',575],['Lenteboeket',1195],['Een roos',275],['Pioenrozen',1675],['Drie zonnebloemen',525]]],
  ['bike','Fietsenmaker',[['Binnenband',795],['Band plakken',1250],['Fietsbel',595],['Fietslamp',1295],['Remblokjes',945],['Kettingolie',685],['Fietspomp',1795],['Fietsstandaard',1695],['Bandenlichters',375],['Spatbord',1525],['Fietsreflectoren',495],['Batterijen fietslamp',345]]],
  ['toys','Speelgoedwinkel',[['Knuffelbeer',1495],['Speelgoedauto',545],['Legpuzzel',995],['Bouwblokjes',1895],['Kaartspel',695],['Springtouw',475],['Kleurboek',395],['Pop',1695],['Dobbelspel',795],['Speelgoeddino',895],['Waterpistool',625],['Bellenblaas',245]]],
  ['hardware','IJzerwarenwinkel',[['Doos schroeven',545],['Hamer',1295],['Rolmaat',795],['Zak spijkers',375],['Schroevendraaier',695],['Tang',1495],['Pluggen en schroeven',485],['Verfkwast',625],['Moeren en bouten',435],['Werkhandschoenen',895],['Inbussleutelset',1145],['Scharnieren',965]]],
  ['fastfood','Fastfoodrestaurant',[['Hamburger',495],['Friet en saus',345],['Cheeseburgermenu',1195],['Kipnuggets',595],['Milkshake',425],['Friet en burger',795],['Dubbele burger',725],['Kindermenu',695],['Wrapmenu',1045],['Twee milkshakes',850],['Vegetarische burger',645],['Frisdrank en friet',525]]],
  ['grocery','Supermarkt',[['Brood, melk en eieren',745],['Pasta en tomatensaus',465],['Appels en bananen',535],['Kaas en crackers',825],['Groente en rijst',695],['Ontbijtboodschappen',1245],['Yoghurt en muesli',575],['Brood en beleg',945],['Aardappelen en groente',765],['Was- en afwasmiddel',1395],['Avondmaaltijd',1685],['Fruit en sap',625]]],
  ['electronics','Elektronicawinkel',[['USB-kabel',795],['Telefoonhoesje',1495],['Oplader',1795],['AA-batterijen',645],['Geheugenkaart',1895],['Bedrade oordopjes',1295],['Schermbeschermer',995],['USB-adapter',945],['Computermuis',1995],['HDMI-kabel',1195],['USB-stick',1595],['Kabel organizer',475]]]
 ].map(([id,name,products])=>({id,name,products}));
 const choices=shops.map(({id,name})=>({id,name}));
 const get=id=>shops.find(s=>s.id===id)||shops[0];
 const pick=()=>choices[Math.floor(Math.random()*choices.length)].id;
 const own={kiosk:'kiosk',coffee:'coffee',flowers:'flowerstall'};
 const places={2:'bike',4:'fastfood',6:'kiosk',7:'grocery'};
 const forAssignment=(business,place)=>own[business]||places[place]||'kiosk';
 const art=(id,player)=>'./cash-'+get(id).id+'-'+(player==='man'?'man':'vrouw')+'.webp';
 const assets=choices.flatMap(({id})=>['man','vrouw'].map(player=>art(id,player).slice(2)));
 function prepare(id,variant){
  const shop=get(id),v=((variant||0)%10+10)%10;
  // Six distinct customers. Each of the ten levels gives a different sequence.
  const sales=Array.from({length:6},(_,i)=>{
   const [label,total]=shop.products[(v+5*i)%shop.products.length];
   const notes=[500,1000,2000,5000].filter(n=>n>total&&n-total<=2000);
   const paid=notes[(v+i)%3===0&&notes.length>1?1:0];
   return [total,paid,label];
  });
  return {shop:shop.id,name:shop.name,sales,coins:[]};
 }
 return {choices,art,assets,prepare,pick,forAssignment};
})();
