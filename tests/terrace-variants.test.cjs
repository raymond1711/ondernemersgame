const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'),sw=read('sw.js'),campaign=read('campaign.js');
const launchCode=html.slice(html.indexOf('async function requestJob('),html.indexOf('function finishJob('));
const ctx=vm.createContext({Intl,Math,Date,console,performance});
vm.runInContext(['final-workdays.js','planning-games.js','terrace-variants.js','extra-games.js'].map(read).join(';')+`
 let job,introOffer=null,loadTicket=0,playerChoice='man',selection='',place=1,rendered='',loaded=[];
 const gameLevels={terrace:Array(10).fill(null)};
 const app={querySelector(q){return q==='#terrace-choice'?{value:selection}:null}};
 const career={state:{business:null},offers(){return [{id:'terrace',place}]},start(){return this.offers()[0]}};
 function prepareSceneImage(url){loaded.push(url);return Promise.resolve()}
 function resetTimer(){job.deadline=100000}function animateClock(){}
 function renderJobs(){rendered=extraGames.render(job)}
 `+launchCode+`
 globalThis.v=terraceVariants;globalThis.extra=extraGames;
 globalThis.launch=async (shop,assignment=null,player='man')=>{
  job=null;rendered='';loaded=[];selection=shop;introOffer=assignment===null?null:0;place=assignment;playerChoice=player;
  await requestJob('terrace',{setAttribute(){}});
  return {shop:job.terraceShop,rendered,loaded,deadline:job.deadline,count:job.work.items.size};
 }
 `,ctx);
const {v,extra}=ctx;
assert.equal(v.choices.length,2);
assert.equal(v.forAssignment(null,1),'cafe');assert.equal(v.forAssignment(null,4),'restaurant');
for(const shop of v.choices){
 const b=v.get(shop.id);
 for(const avatar of ['man','vrouw'])for(const asset of v.preload(b.id,avatar)){assert(fs.statSync(path.join(root,asset)).size>500);assert(sw.includes("'"+asset+"'"))}
 const signatures=new Set();
 for(let variant=0;variant<10;variant++)for(let stage=0;stage<2;stage++){
  const j={id:'terrace',terraceShop:shop.id,variant,stage,n:0,player:'man'};
  extra.start(j);assert.equal(j.work.name,shop.name);assert(j.work.items.size>=4);
  if(!stage)signatures.add(JSON.stringify([...j.work.items]));
  const initial=j.work.items.size,rendered=extra.render(j);
  assert(rendered.includes(v.art(b.id)));assert(rendered.includes(b.table));
  assert.equal((rendered.match(/class="patio-table"/g)||[]).length,initial);
  j.player='vrouw';assert(extra.render(j).includes('player-vrouw'));
  assert(extra.action(j,'terrace-store').note.includes('eerst'));
  const cushions=[...j.work.items].filter(([i,t])=>t==='cushion').map(([i])=>i);
  if(cushions.length>1){
   extra.action(j,'terrace',cushions[0]);assert(extra.action(j,'terrace',cushions[1]).note.includes('eerst'));
   extra.action(j,'terrace-store');
  }
  for(const [i,t] of [...j.work.items]){
   const result=extra.action(j,'terrace',i);assert(!result.done);
   if(t==='cushion'){assert.equal(j.work.carried,i);extra.action(j,'terrace-store');assert.equal(j.work.carried,null)}
  }
  assert.equal(j.work.items.size,0);
  assert.equal((extra.render(j).match(/class="patio-table"/g)||[]).length,initial,'tables should remain visible after clearing');
  assert(extra.action(j,'awning').done);assert(j.work.awningRetracted);
 }
 assert.equal(signatures.size,10);
 console.log('PASS',shop.name,'10 levels, 20 rounds, cushion storage, awning, parasols, both avatars and persistent furniture');
}
assert(html.includes('id="terrace-choice"'));assert(html.includes("const testingGames=new Set(['flowers','gifts','reservations']);"));
assert(campaign.includes("'clean','buying','stockcheck','terrace'"));
(async()=>{
 for(const [id,assignment] of [['cafe',null],['restaurant',null],['cafe',1],['restaurant',4]]){
  for(const avatar of ['man','vrouw']){
   const r=await ctx.launch(id,assignment,avatar);assert.equal(r.shop,id);assert(r.count>=4);assert(r.deadline>0);assert(r.loaded.includes(v.art(id)));assert(r.rendered.includes(v.art(id)));assert(r.rendered.includes('player-'+avatar));
  }
 }
 console.log('PASS actual start flow for both businesses and avatars, career assignments and preload');
})().catch(err=>{console.error(err);process.exitCode=1});
