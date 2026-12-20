const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'),sw=read('sw.js'),campaign=read('campaign.js');
const ctx=vm.createContext({console,colors:{R:['Rood','#ab2836'],B:['Blauw','#225b9b'],G:['Groen','#25674d'],Y:['Geel','#7c5118'],P:['Paars','#724585']},arrowPad:()=>'<div class="dpad"></div>'});
vm.runInContext(read('delivery-routes.js')+';globalThis.routes=deliveryRoutes;'+read('delivery-variants.js')+';globalThis.variants=deliveryVariants;'+html.slice(html.indexOf('function deliveryGame(){'),html.indexOf('function gridGame(){'))+';globalThis.render=deliveryGame;',ctx);
const {routes,variants,render}=ctx;
function shortest(run){
 const full=(1<<run.targets.length)-1,queue=[[run.pos,0,[]]],seen=new Set();
 for(let i=0;i<queue.length;i++){
  const [node,mask,steps]=queue[i],key=node.id+':'+mask;
  if(seen.has(key))continue;seen.add(key);
  if(mask===full)return steps;
  for(const [direction,next] of Object.entries(node.edges)){
   const bit=run.targets.findIndex(t=>t.node===next);
   queue.push([next,bit<0?mask:mask|1<<bit,[...steps,direction]]);
  }
 }
 throw Error('Could not solve route');
}
assert.equal(variants.choices.length,5);
assert.equal(variants.forAssignment('flowers',null),'flowerstall');
assert.equal(variants.forAssignment(null,5),'florist');
for(let v=0;v<10;v++)for(let stage=0;stage<2;stage++)assert.equal([...routes.route(v,stage,1).targets].map(s=>s.code).join(''),'RBGY');
let rounds=0;
for(const shop of variants.choices){
 assert.equal(variants.forAssignment(shop.id,null),shop.id);
 const products=new Set(),decoys=new Set(),layouts=new Set();
 for(const asset of [variants.vehicle(shop.id),variants.cargoArt(shop.id)]){
  assert(fs.statSync(path.join(root,asset)).size>1000);
  assert(sw.includes("'"+asset+"'"));
 }
 for(let v=0;v<10;v++)for(let stage=0;stage<2;stage++)for(let difficulty=0;difficulty<3;difficulty++){
  const run=variants.prepare(shop.id,v,stage,difficulty);
  assert.equal(run.businessName,shop.name);
  assert.equal(run.stops.length,5);assert.equal(run.targets.length,4);
  assert.equal(new Set(run.targets.map(s=>run.cargo[s.code].name)).size,4);
  run.targets.forEach(s=>products.add(run.cargo[s.code].name));
  const decoy=run.stops.find(s=>!run.targets.includes(s));decoys.add(decoy.code);layouts.add(run.map+':'+run.routeIndex);
  ctx.job={delivery:run};
  const initial=render();
  assert.equal((initial.match(/class="package-mark"/g)||[]).length,4);
  assert.equal((initial.match(/class="delivery-address /g)||[]).length,5);
  assert(initial.includes(variants.vehicle(shop.id)));assert(initial.includes(variants.cargoArt(shop.id)));
  const solution=shortest(run),budget=run.budget;
  assert.equal(budget,solution.length+[7,5,3][difficulty]);
  assert.equal(routes.move(run,'invalid'),null);assert.equal(run.budget,budget);
  let move;
  for(const direction of solution){move=routes.move(run,direction);assert(move);assert(!move.lost);}
  assert(move.won);assert.equal(run.done.size,4);assert(!run.done.has(decoy.code));
  assert.equal(run.budget,[7,5,3][difficulty]);
  const final=render();
  assert(!final.includes('class="package-mark"'));assert.equal((final.match(/ delivered"/g)||[]).length,4);
  rounds++;
 }
 assert.equal(products.size,5);assert.equal(decoys.size,5);assert.equal(layouts.size,10);
}
assert(html.includes('id="delivery-choice"'));
assert(html.includes("const testingGames=new Set(['deliver']);"));
assert(html.includes('deliveryVariants.prepare(job.deliveryShop,job.baseVariant,stage,job.career?.level??1)'));
assert(sw.includes("'./delivery-variants.js'"));
assert(campaign.includes("['Bloemist',['flowers','gifts','press','deliver']"));
assert(read('extra-games.css').includes('width:min(100%,420px,100cqh)'));
console.log(rounds+' solvable business deliveries across all levels, stages and difficulties; cargo, controls, rendering, campaign and offline cache verified.');
