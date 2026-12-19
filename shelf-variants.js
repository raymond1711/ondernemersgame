/* Business-specific stocking: one stable catalogue per business, ten order patterns. */
const shelfVariants=(()=>{
 const food=[
  {name:'Dranken',products:['Sap','Cola','Water','IJsthee']},
  {name:'Brood',products:['Baguette','Croissant','Broodje','Volkorenbrood']},
  {name:'Fruit',products:['Appel','Druiven','Banaan','Peer']},
  {name:'Groente',products:['Wortels','Broccoli','Paprika','Aubergine']},
  {name:'Zuivel',products:['Melk','Yoghurt','Kaas','Boter']},
  {name:'Voorraadkast',products:['Tomatensaus','Pasta pak','Bonen','Bloem']}
 ];
 const make=(names,products)=>names.map((name,i)=>({name,products:products.slice(i*4,i*4+4)}));
 const stores=[
  {id:'kiosk',name:'Kiosk',groups:make(['Hartige snacks','Dranken','Krant en tijdschrift','Snoep'],['Chips','Pretzels','Popcorn','Pinda’s','Colafles','Sinaasappelsap','Waterfles','Fles ijsthee','Dubbele krant','Rolkrant','Tijdschrift','Puzzelboekje','Chocoladereep','Gummisnoep','Kauwgom','Pepermunt'])},
  {id:'bakery',name:'Bakkerij',groups:make(['Grote broden','Broodjes','Gebak','Koekjes'],['Stokbrood','Zuurdesembrood','Casino brood','Roggebrood','Roombotercroissant','Sesambol','Wit bolletje','Maanzaadbol','Appelgebak','Chocolademuffin','Custardtaartje','Slagroomsoes','Chocolate chip koek','Boterkoekje','Stroopwafel','Speculaasje'])},
  {id:'clothing',name:'Kledingwinkel',groups:make(['Shirts','Broeken','Truien','Accessoires'],['Rood T-shirt','Groen T-shirt','Gestreept T-shirt','Polo','Spijkerbroek','Zwarte pantalon','Chino','Spijker-short','Gebreide trui','Hoodie','Vest','Sweater','Riem','Sokken','Sjaal','Pet'])},
  {id:'grocery',name:'Buurtwinkel',groups:[food[0],food[1],food[2],food[4]],food:true},
  {id:'toys',name:'Speelgoedwinkel',groups:make(['Voertuigen','Knuffels','Bouw- en bordspellen','Buitenspeelgoed'],['Raceauto','Vrachtwagen','Locomotief','Tractor','Teddybeer','Konijnknuffel','Olifantknuffel','Pinguïnknuffel','Houten blokken','Bouwsteentjes','Legpuzzel','Bordspel','Voetbal','Springtouw','Tol','Frisbee'])},
  {id:'hardware',name:'IJzerwarenwinkel',groups:make(['Schroeven','Bevestigingsmateriaal','Handgereedschap','Tape en lijm'],['Messing houtschroeven','Machineschroeven','Gipsplaatschroeven','Verzonken schroeven','Stalen spijkers','Messing spijkers','Sluitringen','Moeren','Hamer','Schroevendraaier','Tang','Moersleutel','Afplaktape','Ducttape','Montagekit','Houtlijm'])},
  {id:'supermarket',name:'Supermarkt',groups:food},
  {id:'electronics',name:'Elektronicawinkel',groups:make(['Mobiele apparatuur','Audio','Computeraccessoires','Kabels en laders'],['Smartphone','Tablet','Smartwatch','Camera','Koptelefoon','Oordopjes','Bluetoothspeaker','Gamingheadset','Muis','Toetsenbord','Gamecontroller','USB-stick','USB-kabel','Oplader','Powerbank','HDMI-kabel'])}
 ];
 const pictures={};
 for(const store of stores)if(store.groups!==food&&!store.food)store.groups.flatMap(g=>g.products).forEach((name,index)=>pictures[name]={file:'shelf-products-'+store.id+'.webp',index});
 const choices=stores.map(({id,name})=>({id,name}));
 const byId=id=>stores.find(s=>s.id===id)||stores[0];
 const assets=['shelf-cubbies.webp',...stores.filter(s=>s.groups!==food&&!s.food).map(s=>'shelf-products-'+s.id+'.webp')];
 function prepare(id,variant,level){
  const store=byId(id),original=store.id==='supermarket',four=store.groups.length===4;
  const groups=original?store.groups:store.groups.map((_,i)=>store.groups[(i+variant)%store.groups.length]);
  const active=four?[0,1,2,3]:level;
  const items=active.flatMap((group,position)=>groups[group].products.filter((_,index)=>index!==(variant+position+(original?0:Math.floor(variant/4)))%4).map(product=>[product,group]));
  return {store,groups,items,original};
 }
 function art(name,foodArt){
  const p=pictures[name];
  return p?'<span class="stock-product-art stock-atlas-item" aria-hidden="true" style="--sprite:url(./'+p.file+');--sprite-x:'+((p.index%4)*100/3)+'%;--sprite-y:'+(Math.floor(p.index/4)*100/3)+'%"></span>':foodArt(name,true);
 }
 function shelfStyle(store){
  const i=stores.indexOf(store);
  return '--cubby-x:'+((i%4)*100/3)+'%;--cubby-y:'+Math.floor(i/4)*100+'%';
 }
 return {choices,byId,assets,prepare,art,shelfStyle};
})();
