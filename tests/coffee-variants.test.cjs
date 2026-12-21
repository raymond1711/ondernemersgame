const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'),sw=read('sw.js');
const launchCode=html.slice(html.indexOf('async function requestJob('),html.indexOf('function finishJob('));
let now=0;
class Clock extends Date{static now(){return now}}
const ctx=vm.createContext({Intl,Math,Date:Clock,console,performance});
vm.runInContext(['final-workdays.js','planning-games.js','coffee-variants.js','extra-games.js'].map(read).join(';')+`
 let job,introOffer=null,loadTicket=0,playerChoice='man',selection='',place=1,rendered='',loaded=[];
 const gameLevels={coffee:Array(10).fill(null)};
 const app={querySelector(q){return q==='#coffee-choice'?{value:selection}:null}};
 const career={state:{business:null},offers(){return [{id:'coffee',place}]},start(){return this.offers()[0]}};
 function prepareSceneImage(url){loaded.push(url);return Promise.resolve()}
 function resetTimer(){job.deadline=100000}function animateClock(){}
 function renderJobs(){rendered=extraGames.render(job)}
 `+launchCode+`
 globalThis.v=coffeeVariants;globalThis.extra=extraGames;
 globalThis.launch=async (shop,assignment=null,player='man')=>{
  job=null;rendered='';loaded=[];selection=shop;introOffer=assignment===null?null:0;place=assignment;playerChoice=player;career.state.business=assignment==='coffee'?'coffee':null;
  await requestJob('coffee',{setAttribute(){}});
  return {shop:job.coffeeShop,rendered,loaded,deadline:job.deadline,count:job.work.orders.length};
 }
 `,ctx);
const {v,extra}=ctx;
const recipes=[[0,30,0,0],[1,60,0,0],[1,60,85,1],[1,30,100,2],[2,30,165,2]];
assert.equal(v.choices.length,2);
assert.equal(v.forAssignment(null,1),'cafe');assert.equal(v.forAssignment('coffee',1),'coffee');
for(const shop of v.choices){
 const signatures=new Set();
 for(const avatar of ['man','vrouw']){
  const asset=v.art(shop.id,avatar);assert(fs.statSync(path.join(root,asset)).size>500);assert(sw.includes("'"+asset+"'"));
 }
 for(let variant=0;variant<10;variant++){
  const j={id:'coffee',coffeeShop:shop.id,variant,n:0,player:'man'};
  extra.start(j);assert.equal(j.work.name,shop.name);assert.equal(j.work.orders.length,5);signatures.add(JSON.stringify(j.work.orders));
  for(let n=0;n<5;n++){
   const [cup,espresso,milk,finish]=recipes[j.work.orders[j.work.active]];
   for(const avatar of ['man','vrouw']){j.player=avatar;assert(extra.render(j).includes(v.art(shop.id,avatar)))}
   assert(extra.action(j,'coffee-ok').note.includes('kopje'));
   extra.action(j,'cup',cup);extra.action(j,'extract');now+=100;assert(extra.action(j,'extract').note.includes('gouden vak'));
   extra.action(j,'extract');now+=espresso===30?2100:3500;extra.action(j,'extract');
   for(let m=0;m<Math.round(milk/15);m++)extra.action(j,'pour','milk');
   extra.action(j,'coffee-finish',finish);
   const result=extra.action(j,'coffee-ok');assert.equal(j.n,n+1);assert.equal(Boolean(result?.done),n===4);
  }
  assert.equal(j.work.served.size,5);
 }
 assert.equal(signatures.size,10);
 console.log('PASS',shop.name,'10 levels, 50 coffee orders, timing, doses, correct/incorrect cups and both avatars');
}
assert(html.includes('id="coffee-choice"'));assert(html.includes("const testingGames=new Set(['flowers','gifts','reservations']);"));
(async()=>{
 for(const [id,assignment] of [['coffee',null],['cafe',null],['cafe',1],['coffee','coffee']]){
  for(const avatar of ['man','vrouw']){
   const r=await ctx.launch(id,assignment,avatar);assert.equal(r.shop,id);assert.equal(r.count,5);assert(r.deadline>0);assert(r.loaded.includes(v.art(id,avatar)));assert(r.rendered.includes(v.art(id,avatar)));
  }
 }
 console.log('PASS actual start flow for both businesses and avatars, career assignments and preload');
})().catch(err=>{console.error(err);process.exitCode=1});
