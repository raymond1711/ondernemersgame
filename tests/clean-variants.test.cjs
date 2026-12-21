const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'),sw=read('sw.js');
const levels=JSON.parse(html.match(/ clean:(\[\s*\{"tables".*?\n \])/s)[1]);
const launchCode=html.slice(html.indexOf('async function requestJob('),html.indexOf('function finishJob('));
const finishCode=html.slice(html.indexOf('function finishJob('),html.indexOf('function completeJob('));
const cleanCode=html.slice(html.indexOf('function cleanRoute('),html.indexOf('let scrubPointer='));
const moveCode=html.slice(html.indexOf('function moveCleaner('),html.indexOf('let shelfDrag='));
const cleanCase=html.split('\n').find(l=>l.startsWith("  case 'clean':{const b=cleanVariants"));
const ctx=vm.createContext({console,Set,Map,Math,performance,levels});
vm.runInContext(read('clean-variants.js')+`
 let job,introOffer=null,loadTicket=0,playerChoice='man',selection='',place=4,rendered='',loaded=[],finished=false;
 const directions={up:[-1,0],down:[1,0],left:[0,-1],right:[0,1]};
 const extraGames={limits:{}},gameLevels={clean:levels},roundStages={clean:3};
 const tiles={replaceChildren(){},setAttribute(){},firstElementChild:{classList:{add(){}}}};
 const counter={textContent:''};
 const app={querySelector(q){return q==='#clean-choice'?{value:selection}:q==='#dirt-count'?counter:q.startsWith('[data-clean=')?tiles:null}};
 const career={state:{business:null},offers(){return [{id:'clean',place}]},start(){return this.offers()[0]}};
 function prepareSceneImage(url){loaded.push(url);return Promise.resolve()}
 function resetTimer(){job.deadline=100000}function animateClock(){}function jobExpired(){return false}
 function renderJobs(){rendered=gameContent()}function gameContent(){switch(job.id){`+cleanCase+`}}
 function setTimeout(fn){fn()}function completeJob(won){finished=won;job.ended=true}
 `+launchCode+finishCode+moveCode+cleanCode+`
 globalThis.v=cleanVariants;
 globalThis.launch=async (shop,assignment=null,player='man')=>{
  job=null;rendered='';loaded=[];selection=shop;introOffer=assignment===null?null:0;place=assignment;playerChoice=player;finished=false;
  await requestJob('clean',{setAttribute(){}});
  return {shop:job.cleanShop,rendered,loaded,stage:job.stage,deadline:job.deadline};
 };
 globalThis.play=(shop,variant,player)=>{
  finished=false;job={id:'clean',cleanShop:shop,variant,baseVariant:variant,stage:0,player,deadline:100000,ended:false};setupStage();
  let actions=0;
  while(!finished&&actions++<100){
   const target=job.dirt.keys().next().value;
   if(target!==job.cleanTile&&!cleanRoute(job.cleanTile,target).length)throw Error('Unreachable debris');
   scrub(target);
  }
  return {finished,stage:job.stage,actions};
 };
`,ctx);
const v=ctx.v;
assert.equal(v.choices.length,4);
for(const shop of v.choices){
 const b=v.get(shop.id);
 for(const asset of v.preload(b.id,'man').concat(v.preload(b.id,'vrouw'))){assert(fs.statSync(path.join(root,asset)).size>500);assert(sw.includes("'"+asset+"'"))}
 const signatures=new Set();
 for(let i=0;i<10;i++)for(let stage=0;stage<3;stage++){
  const w=v.prepare(b.id,i,stage,levels);
  assert.equal(w.cleanObstacles.size,4);assert.equal(w.dirt.size,8);
  const reach=v.reachable(w.cleanObstacles,w.cleanTile);
  assert.equal(reach.size,21);
  for(const [cell,layers] of w.dirt){assert(reach.has(cell));assert(!w.cleanObstacles.has(cell));assert([1,2].includes(layers))}
  if(!stage)signatures.add(JSON.stringify([...w.dirt.keys()]));
 }
 assert.equal(signatures.size,10);
 for(let i=0;i<10;i++){const r=ctx.play(b.id,i,'vrouw');assert(r.finished);assert.equal(r.stage,2)}
 console.log('PASS',b.name,'10 levels, 30 rounds, all 21 floor tiles reachable; all 3 rounds completed');
}
assert(html.includes('id="clean-choice"'));
// CSS confines each illustrated chair and hair to its own square grid cell.
assert(html.includes('.world-clean.clean-hair-room .clean-board .tile{position:relative;min-width:0;min-height:0;overflow:hidden}'));
assert(html.includes('width:68%;height:68%;max-width:68%;max-height:68%'));
assert(html.includes('width:60%;height:50%;border-radius:0;transform:none'));
assert(html.includes("const testingGames=new Set(['flowers','gifts','reservations']);"));
(async()=>{
 for(const [id,place] of [['restaurant',4],['salon',8],['gym',9],['fastfood',null]]){
  for(const player of ['man','vrouw'])for(const assignment of new Set([null,place])){
   const r=await ctx.launch(id,assignment,player);const b=v.get(id);
   assert.equal(r.shop,id);assert(r.rendered.includes(b.room));assert(r.rendered.includes(b.furniture));assert(r.rendered.includes(b.tool+'-'+player+'.webp'));
   assert(r.loaded.includes('./'+b.room));assert(r.loaded.includes('./'+b.tool+'-'+player+'.webp'));
   assert.equal((r.rendered.match(/data-clean=/g)||[]).length,21);assert.equal(r.stage,0);assert(r.deadline>0)
  }
 }
 console.log('PASS real start flow: business selector, career, both avatars, assets and floor rendering');
})().catch(err=>{console.error(err);process.exitCode=1});
