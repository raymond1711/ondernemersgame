const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const ctx=vm.createContext({console,Intl,Math,Date,performance,foodArt:()=>""});
vm.runInContext(['haircut-game.js','final-workdays.js','planning-games.js','extra-games.js'].map(read).join(';')+';globalThis.game=haircutGame;globalThis.planning=planningGames;globalThis.extra=extraGames;',ctx);
const {game,planning,extra}=ctx;
assert(planning.has('haircut'));assert(extra.titles.some(([id])=>id==='haircut'));assert.equal(extra.limits.haircut,90);
const patterns=new Set(),faces=new Set(),counts=new Set();
for(let v=0;v<10;v++)for(let stage=0;stage<3;stage++){
 const j={id:'haircut',variant:(v+stage*3)%10,stage,player:'man'};
 extra.start(j);
 const w=j.work;if(!stage)patterns.add(w.portrait+':'+w.target);faces.add(w.portrait);
 assert(w.target>=1&&w.target<=3);assert.equal(w.lengths.length,3);assert(w.lengths.every(n=>n>=0&&n<=w.target));assert(new Set(w.lengths).size>=2);assert(!game.matches(w));
 const initial=extra.render(j);
 assert(initial.includes('haircut-reference'));assert(initial.includes('haircut-customer'));
 assert.equal((initial.match(/data-job="work:haircut-snip:/g)||[]).length,3);
 assert(!extra.action(j,'haircut-check').done);
 // A player may cut any long section, in any order, including repeatedly.
 for(const i of [2,0,1])while(w.lengths[i]<w.target){
  const before=Array.from(w.lengths);
  assert(!extra.action(j,'haircut-snip',i).lost);
  assert.equal(w.lengths[i],before[i]+1);
  assert(w.lengths.every((n,k)=>i===k||n===before[k]));
 }
 assert(game.matches(w));
 assert(!extra.render(j).includes('haircut-side'));
 assert(extra.action(j,'haircut-check').done);assert(w.done);assert(extra.render(j).includes('Kapsel klaar'));
 assert(!extra.action(j,'haircut-snip',0).lost);assert(!extra.action(j,'haircut-check').done);
}
// Exhaustively test all independent length configurations and legal/illegal cuts, all targets.
for(let v of [0,1,2]){
 const j={id:'haircut',variant:v,stage:0,player:'man'};extra.start(j);
 const w=j.work,t=w.target;
 for(let l=0;l<=t;l++)for(let c=0;c<=t;c++)for(let r=0;r<=t;r++){
  const initial=[l,c,r];w.lengths=initial.slice();w.done=false;
  const count=initial.filter(n=>n<t).length;counts.add(count);
  assert.equal(game.matches(w),count===0);
  const html=extra.render(j);
  assert.equal((html.match(/class="haircut-marker" aria-hidden="true">✂<\/span>/g)||[]).length,3);
  assert(!html.includes('trimmed'));assert(!html.includes('✓'));assert(!html.includes('knippen —'));
  assert(html.includes('Vergelijk het kapsel met de foto en knip waar nodig.'));
  assert.equal((html.match(/haircut-face haircut-side/g)||[]).length,Number(l!==c)+Number(r!==c));
  for(let i=0;i<3;i++){
   w.lengths=initial.slice();
   const result=extra.action(j,'haircut-snip',i);
   assert.equal(Boolean(result.lost),initial[i]===t,'Only an already-correct section may fail');
   assert.equal(w.lengths[i],Math.min(t,initial[i]+1));
   assert(w.lengths.every((n,k)=>k===i||n===initial[k]));
  }
  w.lengths=initial.slice();
  assert.equal(Boolean(extra.action(j,'haircut-check').done),count===0);
 }
}
assert.deepEqual([...counts].sort(),[0,1,2,3]);
assert.equal(patterns.size,10);assert.equal(faces.size,4);
// A mixed haircut must not alpha-blend different hair lengths. Its side
// regions are opaque and reach the lower hair ends along the neck contour.
const css=read('extra-games.css');
for(const side of ['0','2']){
 const rule=css.match(new RegExp('\\.haircut-side\\.side-'+side+'\\{([^}]+)\\}'))[1];
 assert(rule.includes('clip-path:polygon('));assert(!rule.includes('mask-image'));assert(!rule.includes('gradient'));
}
const html=read('index.html'),sw=read('sw.js'),campaign=read('campaign.js');
for(const asset of ['haircut-game.js','haircut-styles.webp'])assert(sw.includes("'./"+asset+"'"));
assert(fs.statSync(path.join(root,'haircut-styles.webp')).size>10000);
assert(html.includes('haircut:3'));assert(html.includes("haircut:['./haircut-styles.webp']"));assert(campaign.includes("['Kapper',['salon','clean','haircut','hairdye']"));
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
