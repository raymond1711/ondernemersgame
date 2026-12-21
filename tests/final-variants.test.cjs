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
  for(let n=0;n<10;n++)for(let stage=0;stage<(id==='reservations'?2:3);stage++){
   const j={id,finalShop:b.id,variant:n,stage,n:0,player:'man'};
   extra.start(j);
   assert.equal(j.work.name,b.name);
   for(const avatar of ['man','vrouw']){j.player=avatar;const markup=extra.render(j);assert(markup.includes(v.art(id,b.id,avatar)));assert(markup.includes(b.name))}
   if(id==='flowers'){
    const order=[...j.work.order];if(!stage)signatures.add(JSON.stringify(order));
    assert.equal(order.length,4);assert(extra.render(j).includes('Onthoud het voorbeeldboeket'));
    extra.action(j,'stem',order[0]);assert.equal(j.work.picked.length,0);
    j.work.previewDone=true;
    extra.action(j,'stem',(order[0]+1)%5);assert(!extra.action(j,'bind-flowers').done);
    extra.action(j,'undo-trial');for(const stem of order)extra.action(j,'stem',stem);
    assert(extra.action(j,'bind-flowers').done);
   }else if(id==='gifts'){
    if(!stage)signatures.add(JSON.stringify([j.work.item,j.work.order]));
    assert(extra.render(j).includes(b.items[j.work.item].toLowerCase()));
    if(b.id==='electronics')assert(extra.render(j).includes(v.product(j.work.item)));
    extra.action(j,'box',(j.work.size+1)%3);assert(!extra.action(j,'fold',j.work.order[0]).done);assert.equal(j.work.folds.length,0);
    extra.action(j,'box',j.work.size);extra.action(j,'fold',(j.work.order[0]+1)%4);assert.equal(j.work.folds.length,0);
    for(const fold of j.work.order)extra.action(j,'fold',fold);assert(extra.action(j,'tape').done);
   }else{
    if(!stage)signatures.add(JSON.stringify([j.work.groups,j.work.names]));
    assert.equal(j.work.tables[2],b.id==='restaurant'?8:6);
    let result;
    for(let i=0;i<j.work.groups.length;i++){
     const [size,start,duration]=j.work.groups[i];
     const fitting=j.work.tables.map((capacity,table)=>({capacity,table})).filter(({capacity,table})=>capacity>=size&&start+duration<=6&&![...j.work.assigned].some(([n,t])=>t===table&&start<j.work.groups[n][1]+j.work.groups[n][2]&&j.work.groups[n][1]<start+duration));
     if(fitting.length){assert(!extra.action(j,'refuse-table').done);assert.equal(j.work.selected,i);result=extra.action(j,'assign-table',fitting[0].table)}
     else{result=extra.action(j,'refuse-table')}
     assert.equal(j.work.selected,i+1);
    }
    assert(result.done);assert.equal(j.work.assigned.size+j.work.refused.size,8);assert(j.work.refused.size>0);
   }
  }
  assert.equal(signatures.size,10);
  console.log('PASS',id,b.name,'10 levels, all stages, both avatars, incorrect/correct actions');
 }
}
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
