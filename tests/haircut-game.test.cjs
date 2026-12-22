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
 const w=j.work;if(!stage)patterns.add(w.portrait+':'+w.target);faces.add(w.portrait);
 assert(w.target>=1&&w.target<=3);assert.equal(w.length,0);assert(!game.matches(w));
 const initial=extra.render(j);
 assert(initial.includes('haircut-reference'));assert(initial.includes('haircut-customer'));
 assert.equal((initial.match(/data-job="work:haircut-snip:/g)||[]).length,3);
 assert(!extra.action(j,'haircut-check').done);
 assert.equal(w.passes.length,w.target);assert.equal(new Set(w.passes).size,w.target);
 for(let pass=0;pass<w.target;pass++){
  const old=w.length,mask=w.passes[pass];
  assert(mask>=1&&mask<=7);
  const selected=[2,0,1].filter(i=>mask&(1<<i));
  const other=[0,1,2].find(i=>!(mask&(1<<i)));
  if(other!==undefined){const bad=extra.action(j,'haircut-snip',other);assert(bad.lost);assert.equal(w.length,old);assert(!w.trimmed.some(Boolean));}
  assert(extra.render(j).includes('Nu knippen: '+[0,1,2].filter(i=>mask&(1<<i)).map(i=>['links','boven','rechts'][i]).join(' · ')));
  for(let n=0;n<selected.length;n++){
   const i=selected[n];assert(!extra.action(j,'haircut-snip',i).lost);
   if(n<selected.length-1){assert(w.trimmed[i]);assert.equal(w.length,old);assert(!extra.action(j,'haircut-snip',i).lost);}
  }
  assert.equal(w.length,old+1);assert(!w.trimmed.some(Boolean));
 }

 assert(game.matches(w));assert(extra.action(j,'haircut-check').done);assert(w.done);assert(extra.render(j).includes('Kapsel klaar'));
 assert(!extra.action(j,'haircut-snip',0).lost);assert(!extra.action(j,'haircut-check').done);
 const bad={id:'haircut',variant:v,stage,player:'vrouw'};extra.start(bad);
 for(let i=0;i<bad.work.target;i++)for(let part=0;part<3;part++)if(bad.work.passes[i]&(1<<part))assert(!extra.action(bad,'haircut-snip',part).lost);
 assert(extra.action(bad,'haircut-snip',0).lost);
}
for(let mask=1;mask<=7;mask++){
 const j={id:'haircut',variant:0,stage:0,player:'man'};extra.start(j);j.work.passes=[mask];
 const chosen=[0,1,2].filter(i=>mask&(1<<i));
 for(const i of [0,1,2].filter(i=>!(mask&(1<<i))))assert(extra.action(j,'haircut-snip',i).lost);
 for(const i of chosen)assert(!extra.action(j,'haircut-snip',i).lost);
 assert(game.matches(j.work));assert(extra.action(j,'haircut-check').done);
}
assert.equal(patterns.size,10);assert.equal(faces.size,4);
const html=read('index.html'),sw=read('sw.js'),campaign=read('campaign.js');
for(const asset of ['haircut-game.js','haircut-styles.webp'])assert(sw.includes("'./"+asset+"'"));
assert(fs.statSync(path.join(root,'haircut-styles.webp')).size>10000);
assert(html.includes('haircut:3'));assert(html.includes("haircut:['./haircut-styles.webp']"));assert(campaign.includes("['Kapper',['salon','clean','haircut']"));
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
