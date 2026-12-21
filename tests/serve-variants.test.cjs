const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'),sw=read('sw.js'),campaign=read('campaign.js');
const ctx=vm.createContext({console,Set,Math});
const foodLine=html.split('\n').find(l=>l.startsWith('const foodPictures='));
vm.runInContext(read('order-variants.js')+';'+read('serve-variants.js')+';'+foodLine+';globalThis.v=serveVariants;globalThis.food=foodPictures;',ctx);
const {v,food}=ctx;
assert.equal(v.choices.length,3);assert.equal(v.forAssignment(null,1),'cafe');assert.equal(v.forAssignment(null,4),'restaurant');
for(const id of ['cafe','restaurant','pizza']){
 const signatures=new Set(),products=new Set();
 assert(fs.statSync(path.join(root,v.art(id))).size>1000);
 assert(sw.includes("'"+v.art(id)+"'"));
 for(let level=0;level<10;level++)for(let stage=0;stage<2;stage++){
  const w=v.prepare(id,level,stage);
  assert.equal(w.tables.length,6);assert(w.tables.every(p=>w.tray.includes(p)));
  for(const p of w.tray){const pic=v.picture(p,food);assert(pic);if(pic.startsWith('./'))assert(fs.existsSync(path.join(root,pic)));products.add(p);}
  assert.equal(w.done.size,0);assert.equal(w.servePriority,stage?level%6:null);
  for(let i=0;i<6;i++){const steps=v.path(id,i);assert.equal(steps.length,4);assert.deepEqual([...steps.at(-1)],[...v.get(id).home]);assert.equal(steps[0][1],v.get(id).tables[i][1]);}
  signatures.add(w.tables.join(','));
 }
 assert(signatures.size>=10);assert(products.size>=6);
 if(id==='cafe'){
  const dishes=['Soep','Pasta','Salade','Tosti','Pannenkoek','Appeltaart','Burger','Wrap','Croissant','Nuggets'];
  const levels=[[0,2,1,4],[3,0,5,2],[1,4,3,0],[5,2,4,1],[2,5,0,3],[4,3,0,2],[1,5,3,4],[2,0,4,5],[3,1,5,0],[4,5,2,1]];
  for(let i=0;i<10;i++)for(let stage=0;stage<2;stage++){const menu=dishes.filter((_,k)=>k<4||((k-4+i+stage)%6)<3);const tables=[...levels[i],(i+4)%menu.length,(i+6)%menu.length].map((dish,k)=>menu[(dish+k*stage)%menu.length]);assert.deepEqual([...v.prepare(id,i,stage).tables],tables)}
 }
 console.log('PASS',id,'20 rounds,',products.size,'dishes, existing table paths');
}
const animate=html.slice(html.indexOf('function animateServer('),html.indexOf('\n}',html.indexOf('function animateServer('))+2);
vm.runInContext('let job;let finished=false;let renders=0;let carried;const actor={classList:{add(){},remove(){}},style:{setProperty(){}},querySelector(){return {set src(v){carried=v}}}};const app={querySelector(q){return q.includes(".worker")?actor:{setAttribute(){}}}};function jobExpired(){return false}function setTimeout(f){f()}function renderJobs(){renders++}function finishJob(won){finished=won};'+animate+';globalThis.run=(id,level,stage)=>{finished=false;renders=0;job={...serveVariants.prepare(id,level,stage),deadline:100000};let first=job.servePriority??0;const wrong=job.tray.find(x=>x!==job.tables[first]);animateServer(first,wrong);if(job.done.size!==0||job.served!==0)throw Error("wrong food accepted");const correct=[first,...[0,1,2,3,4,5].filter(i=>i!==first)];for(const i of correct)animateServer(i,job.tables[i]);return {finished,served:job.served,done:job.done.size,carried,deadline:job.deadline}};',ctx);
for(const {id} of v.choices)for(let level=0;level<10;level++)for(let stage=0;stage<2;stage++){const r=ctx.run(id,level,stage);assert(r.finished);assert.equal(r.served,6);assert.equal(r.done,6);assert(r.carried);assert.equal(r.deadline,100000);}
assert(html.includes('id="serve-choice"'));assert(html.includes("const testingGames=new Set(['flowers','gifts','reservations']);"));assert(campaign.includes("['Café',['coffee','terrace','serve','reservations']"));
assert(sw.includes("'./serve-variants.js'"));assert(read('extra-games.css').includes('width:min(100%,420px,100cqh)'));
console.log('PASS 60 rounds simulated: wrong dish rejected, correct six tables completed, original food and paths retained, selector and assets.');

// Exercise the actual production launch chain, not just the prepared game state.
const launchCtx=vm.createContext({console,Set,Math,performance});
const launchCode=html.slice(html.indexOf('async function requestJob('),html.indexOf('function finishJob('));
const serveCase=html.split('\n').find(line=>line.startsWith("  case 'serve':{const room=serveVariants"));
vm.runInContext(read('order-variants.js')+';'+read('serve-variants.js')+';'+foodLine+`
 let job,introOffer=null,loadTicket=0,playerChoice='man',selection='',place=1,rendered='',loaded=[];
 const extraGames={limits:{}},gameLevels={serve:Array(10).fill(null)};
 const app={querySelector(q){return q==='#serve-choice'?{value:selection}:null}};
 const career={state:{business:null},offers(){return [{id:'serve',place}]},start(){return this.offers()[0]}};
 function prepareSceneImage(url){loaded.push(url);return Promise.resolve()}
 function resetTimer(){job.deadline=100000}
 function animateClock(){}
 function imageButton(action,label,image){return '<button data-job="'+action+'">'+image+'</button>'}
 function renderJobs(){rendered=gameContent()}
 function gameContent(){switch(job.id){`+serveCase+`}}
 `+launchCode+`
 globalThis.launch=async (shop,assignment=null)=>{
  job=null;rendered='';loaded=[];selection=shop;introOffer=assignment===null?null:0;place=assignment;
  await requestJob('serve',{setAttribute(){}});
  return {shop:job.serveShop,stage:job.stage,deadline:job.deadline,tables:job.tables.length,rendered,loaded};
 };
`,launchCtx);
(async()=>{
 for(const [selection,assignment,expected] of [
  ['cafe',null,'cafe'],['restaurant',null,'restaurant'],['pizza',null,'pizza'],
  ['',1,'cafe'],['',4,'restaurant'],['',null,null]
 ]){
  const r=await launchCtx.launch(selection,assignment);
  if(expected)assert.equal(r.shop,expected);else assert(v.choices.some(c=>c.id===r.shop));
  assert.equal(r.stage,0);assert.equal(r.tables,6);assert(r.deadline>0);
  assert.equal((r.rendered.match(/data-job="table:/g)||[]).length,6);
  assert(r.rendered.includes(v.art(r.shop)));assert(r.loaded.includes(v.art(r.shop)));
 }
 console.log('PASS actual start flow: cafe, restaurant, pizzeria, career assignments and random choice');
})().catch(err=>{console.error(err);process.exitCode=1});
