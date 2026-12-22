const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'),sw=read('sw.js'),campaign=read('campaign.js');
const launchCode=html.slice(html.indexOf('async function requestJob('),html.indexOf('function finishJob('));
const ctx=vm.createContext({Intl,Math,Date,console,performance});
vm.runInContext(['final-workdays.js','final-variants.js','planning-games.js','extra-games.js'].map(read).join(';')+`
 let job,introOffer=null,loadTicket=0,playerChoice='man',selection='',place=1,selectedBusiness=null,rendered='',loaded=[];
 const gameLevels={flowers:Array(10).fill(null),gifts:Array(10).fill(null),reservations:Array(10).fill(null)};
 const app={querySelector(q){return /-choice$/.test(q)?{value:selection}:null}};
 const career={state:{business:null},offers(){return [{id:'reservations',place}]},start(){return this.offers()[0]}};
 function prepareSceneImage(url){loaded.push(url);return Promise.resolve()}
 function resetTimer(){job.deadline=100000}function animateClock(){}
 function renderJobs(){rendered=extraGames.render(job)}
 function setTimeout(){}
 function foodArt(){return ""}
 `+launchCode+`
 globalThis.v=finalVariants;globalThis.extra=extraGames;
 globalThis.launch=async (id,shop,assignment=null,player='man',business=null)=>{
  job=null;rendered='';loaded=[];selection=shop;introOffer=assignment===null?null:0;place=assignment;playerChoice=player;career.state.business=business;
  await requestJob(id,{setAttribute(){}});
  return {shop:job.finalShop,rendered,loaded,deadline:job.deadline};
 }
 `,ctx);
const {v,extra}=ctx;
for(const id of ['flowers','gifts','reservations']){
 assert.equal(v.choices(id).length,2);
 for(const shop of v.choices(id)){
  const b=v.get(id,shop.id);
  for(const avatar of ['man','vrouw'])for(const asset of v.preload(id,b.id,avatar)){assert(fs.statSync(path.join(root,asset)).size>500,asset);assert(sw.includes("'"+asset+"'"),asset)}
  const signatures=new Set();
  for(let n=0;n<10;n++)for(let stage=0;stage<(id==='reservations'?1:3);stage++){
   const j={id,finalShop:b.id,variant:n,stage,n:0,player:'man'};
   extra.start(j);
   assert.equal(j.work.name,b.name);
   for(const avatar of ['man','vrouw']){j.player=avatar;const markup=extra.render(j);assert(markup.includes(v.art(id,b.id,avatar)));assert(markup.includes(b.name))}
   if(id==='flowers'){
    const order=[...j.work.order];if(!stage)signatures.add(JSON.stringify(order));
    assert.equal(order.length,4);assert(extra.render(j).includes('Onthoud het voorbeeldboeket'));assert(extra.render(j).includes('bouquet-portrait'));assert(!extra.render(j).includes('bouquet-sample'));
    extra.action(j,'stem',order[0]);assert.equal(j.work.picked.length,0);
    j.work.previewDone=true;
    extra.action(j,'stem',(order[0]+1)%5);assert(!extra.action(j,'bind-flowers').done);
    extra.action(j,'undo-trial');for(const stem of order)extra.action(j,'stem',stem);
    assert(extra.action(j,'bind-flowers').done);assert(j.work.bound);assert(extra.render(j).includes('bouquet-portrait'));assert(extra.render(j).includes('Je boeket is gebonden!'));
   }else if(id==='gifts'){
    if(!stage)signatures.add(JSON.stringify([n,j.work.item]));
    assert.equal(new Set(j.work.order).size,4);const steps=j.work.order.slice(1).map((value,k)=>(value-j.work.order[k]+4)%4);assert(!steps.every(x=>x===1)&&!steps.every(x=>x===3));
    assert(extra.render(j).includes(b.items[j.work.item].toLowerCase()));
    if(b.id==='electronics')assert(extra.render(j).includes(v.product(j.work.item)));
    extra.action(j,'box',(j.work.size+1)%3);assert(!extra.action(j,'fold',j.work.order[0]).done);assert.equal(j.work.folds.length,0);
    extra.action(j,'box',j.work.size);extra.action(j,'fold',(j.work.order[0]+1)%4);assert.equal(j.work.folds.length,0);
    for(const fold of j.work.order)extra.action(j,'fold',fold);assert(extra.action(j,'tape').done);
   }else{
    if(!stage)signatures.add(JSON.stringify([j.work.groups,j.work.names]));
    assert.equal(Math.max(...j.work.tables),b.id==='restaurant'?8:6);assert.equal(j.work.tables.length,b.id==='restaurant'?4:3);
    assert.equal(j.work.times[0],b.id==='restaurant'?'17:00':'12:00');
    assert.equal(j.work.groups.filter(g=>g[3]===0).length,8);assert.equal(j.work.groups.filter(g=>g[3]===1).length,8);
    assert(j.work.groups.some((g,i)=>i>0&&g[3]!==j.work.groups[i-1][3]));
    const other=1-j.work.day;extra.action(j,'reservation-day',other);assert.equal(j.work.day,other);
    assert(extra.render(j).includes('page-turn-forward'));
    extra.action(j,'reservation-day',0);assert(extra.render(j).includes('page-turn-backward'));
    let result;
    for(let i=0;i<j.work.groups.length;i++){
     const [size,start,duration,day]=j.work.groups[i];
     const wrong=1-day;extra.action(j,'reservation-day',wrong);
     assert(extra.action(j,'assign-table',0).note.includes('juiste dag'));assert.equal(j.work.selected,i);
     const refuseButton=extra.render(j).match(/<button[^>]*data-job="work:refuse-table"[^>]*>/)?.[0];assert(refuseButton&&!refuseButton.includes('disabled'));
     const fitting=j.work.tables.map((capacity,table)=>({capacity,table})).filter(({capacity,table})=>capacity>=size&&start+duration<=j.work.times.length&&![...j.work.assigned].some(([n,t])=>t===table&&j.work.groups[n][3]===day&&start<j.work.groups[n][1]+j.work.groups[n][2]&&j.work.groups[n][1]<start+duration));
     if(fitting.length){const rejection=extra.action(j,'refuse-table');assert(!rejection.done);assert(rejection.note.includes(j.work.days[day]));assert.equal(j.work.selected,i);extra.action(j,'reservation-day',day);result=extra.action(j,'assign-table',fitting[0].table)}
     else{result=extra.action(j,'refuse-table')}
     assert.equal(j.work.selected,i+1);
    }
    assert(result.done);assert.equal(j.work.assigned.size+j.work.refused.size,16);assert(j.work.refused.size>=2);
   }
  }
  assert.equal(signatures.size,10);
  console.log('PASS',id,b.name,'10 levels, all stages, both avatars, incorrect/correct actions');
 }
}
// Identical table and time on separate days are allowed; same-day overlaps are rejected.
const sample={id:'reservations',finalShop:'cafe',variant:0,stage:0,player:'man'};
extra.start(sample);
sample.work.groups=[[2,0,2,0],[2,0,2,1],[2,0,2,0]];
sample.work.names=['A','B','C'];sample.work.day=0;
extra.action(sample,'assign-table',0);extra.action(sample,'reservation-day',1);extra.action(sample,'assign-table',0);
assert.equal(sample.work.assigned.size,2);
assert(extra.render(sample).includes('B · 2p'));assert(!extra.render(sample).includes('A · 2p'));
extra.action(sample,'reservation-day',0);
assert(extra.render(sample).includes('A · 2p'));assert(!extra.render(sample).includes('B · 2p'));
assert(extra.action(sample,'assign-table',0).note.includes('bezet'));assert.equal(sample.work.selected,2);
// Simulate full games on both pages, rejecting from either page and accepting at random fitting tables.
for(const shop of ['cafe','restaurant']){
 let refused=0;
 for(let run=0;run<500;run++){
  const j={id:'reservations',finalShop:shop,variant:run%10,stage:0,player:'man'};
  extra.start(j);
  const w=j.work;let result;
  for(let i=0;i<16;i++){
   const [size,from,duration,day]=w.groups[i];
   const available=w.tables.map((capacity,table)=>({capacity,table})).filter(({capacity,table})=>capacity>=size&&![...w.assigned].some(([n,t])=>t===table&&w.groups[n][3]===day&&from<w.groups[n][1]+w.groups[n][2]&&w.groups[n][1]<from+duration));
   extra.action(j,'reservation-day',run%2===0?day:1-day);
   const button=extra.render(j).match(/<button[^>]*data-job="work:refuse-table"[^>]*>/)?.[0];
   assert(button&&!button.includes('disabled'));
   if(!available.length){result=extra.action(j,'refuse-table');refused++}
   else{assert(!extra.action(j,'refuse-table').done);assert.equal(w.selected,i);extra.action(j,'reservation-day',day);result=extra.action(j,'assign-table',available[Math.floor(Math.random()*available.length)].table)}
   assert.equal(w.selected,i+1);
  }
  assert(result.done);assert.equal(w.assigned.size+w.refused.size,16);
 }
 assert(refused>=1000);
 console.log('PASS',shop,'500 randomized games; no blocked refusal on either page');
}
for(const shop of ['toys','electronics']){
 let previous=null;const orders=new Set();
 for(let i=0;i<100;i++){const gift=v.gift(shop,i%10,previous);assert(!previous||gift.order.join()!==previous.join());orders.add(gift.order.join());previous=gift.order;}
 assert(orders.size>=10);
}
// Exercise the real finish transition, keeping the finished bouquet visible before the next stage.
const finishSource=html.slice(html.indexOf('function finishJob('),html.indexOf('function completeJob('));
const finishCtx=vm.createContext({console});
vm.runInContext(`
 let job={id:'flowers',work:{bound:true},stage:0,baseVariant:0,variant:0,deadline:5000},callback,delay,rendered=0,stages=0;
 const roundStages={flowers:3};
 function setTimeout(fn,ms){callback=fn;delay=ms}function renderJobs(){rendered++}
 function setupStage(){stages++;job.work={}}function completeJob(){job.ended=true}
 `+finishSource+`
 globalThis.check=()=>{finishJob(true,'Gebonden');const before={stage:job.stage,shown:job.work.bouquetPreview,delay,rendered};callback();return {before,stage:job.stage,deadline:job.deadline,stages}}
 `,finishCtx);
const finish=finishCtx.check();assert.equal(finish.before.stage,0);assert(finish.before.shown);assert.equal(finish.before.delay,1800);assert.equal(finish.stage,1);assert.equal(finish.deadline,6800);
assert(html.includes('reservations:1,salon:2'));
assert(html.includes("const testingGames=new Set(['flowers','gifts','reservations']);"));
assert(campaign.includes("['Bloemist',['flowers','press','deliver','display']"));
(async()=>{
 for(const id of ['flowers','gifts','reservations'])for(const {id:shop} of v.choices(id))for(const avatar of ['man','vrouw']){
  const r=await ctx.launch(id,shop,null,avatar);
  assert.equal(r.shop,shop);assert(r.deadline>0);assert(r.rendered.includes(v.art(id,shop,avatar)));assert(r.loaded.includes(v.art(id,shop,avatar)));
 }
 for(const [id,place,business,shop] of [['flowers',5,'flowers','flowerstall'],['flowers',5,null,'florist'],['reservations',1,null,'cafe'],['reservations',4,null,'restaurant'],['gifts',3,'electronics','electronics']]){
  const r=await ctx.launch(id,'',place,'man',business);assert.equal(r.shop,shop)
 }
 console.log('PASS actual start flow for all six businesses and avatars, career selection and preload');
})().catch(err=>{console.error(err);process.exitCode=1});
