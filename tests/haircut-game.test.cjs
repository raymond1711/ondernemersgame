const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const ctx=vm.createContext({console,Intl,Math,Date,performance,foodArt:()=>""});
vm.runInContext(['haircut-game.js','final-workdays.js','planning-games.js','extra-games.js'].map(read).join(';')+';globalThis.game=haircutGame;globalThis.planning=planningGames;globalThis.extra=extraGames;',ctx);
const {game,planning,extra}=ctx;
assert(planning.has('haircut'));assert(extra.titles.some(([id])=>id==='haircut'));assert.equal(extra.limits.haircut,90);
const patterns=new Set(),faces=new Set();
for(let v=0;v<10;v++)for(let stage=0;stage<3;stage++){
 const j={id:'haircut',variant:(v+stage*3)%10,stage,player:'man'};
 extra.start(j);
 const w=j.work;if(!stage)patterns.add(w.target.join());faces.add(w.portrait);
 assert.equal(w.target.length,5);assert(w.target.every(n=>n>=1&&n<=3));
 assert(w.lengths.every((n,i)=>n>=w.target[i]&&n<=4));assert(!game.matches(w));
 const initial=extra.render(j);
 assert(initial.includes('haircut-reference'));assert(initial.includes('haircut-customer'));
 assert.equal((initial.match(/data-job="work:haircut-snip:/g)||[]).length,5);
 assert(!extra.action(j,'haircut-check').done);
 for(let i=0;i<5;i++)while(w.lengths[i]>w.target[i]){
  const old=w.lengths.slice();const r=extra.action(j,'haircut-snip',i);
  assert(!r.lost);assert.equal(w.lengths[i],old[i]-1);
  assert(w.lengths.every((n,k)=>k===i||n===old[k]));
 }
 assert(game.matches(w));assert(extra.action(j,'haircut-check').done);assert(w.done);assert(extra.render(j).includes('Kapsel klaar'));
 // A completed haircut cannot be cut or scored again.
 assert(!extra.action(j,'haircut-snip',0).lost);assert(!extra.action(j,'haircut-check').done);
 const bad={id:'haircut',variant:v,stage,player:'vrouw'};extra.start(bad);
 while(bad.work.lengths[0]>bad.work.target[0])assert(!extra.action(bad,'haircut-snip',0).lost);
 assert(extra.action(bad,'haircut-snip',0).lost);
}
assert.equal(patterns.size,10);assert.equal(faces.size,4);
const html=read('index.html'),sw=read('sw.js'),campaign=read('campaign.js');
for(const asset of ['haircut-game.js','haircut-customers.webp'])assert(sw.includes("'./"+asset+"'"));
assert(fs.statSync(path.join(root,'haircut-customers.webp')).size>10000);
assert(html.includes('haircut:3'));assert(html.includes("haircut:['./haircut-customers.webp']"));assert(campaign.includes("['Kapper',['salon','clean','haircut']"));
const source=html.slice(html.indexOf('function finishJob('),html.indexOf('function completeJob('));
const finishCtx=vm.createContext({console});
vm.runInContext(`
 let job={id:'haircut',work:{done:true},stage:0,baseVariant:0,variant:0,deadline:5000},callback,delay,rendered=0,stages=0;
 const roundStages={haircut:3};
 function setTimeout(fn,ms){callback=fn;delay=ms}function renderJobs(){rendered++}
 function setupStage(){stages++;job.work={}}function completeJob(){job.ended=true}
 `+source+`
 globalThis.check=()=>{finishJob(true,'Geknipt');const before={stage:job.stage,shown:job.work.haircutPreview,delay,rendered};callback();return {before,stage:job.stage,deadline:job.deadline,stages}}
 `,finishCtx);
const finish=finishCtx.check();assert.equal(finish.before.stage,0);assert(finish.before.shown);assert.equal(finish.before.delay,1300);assert.equal(finish.stage,1);assert.equal(finish.deadline,6300);
console.log('PASS 10 haircut patterns x 3 stages, all four customers, correct/incorrect cutting, preview and career integration');
