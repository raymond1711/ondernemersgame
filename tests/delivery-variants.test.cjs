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
  assert.equal(variants.cameraEnabled(run),shop.id==='pizza');
  if(shop.id==='pizza'){
   assert(initial.includes('delivery-world '));
   assert(initial.includes('data-job="delivery-camera"'));
   assert(initial.includes('Hele wijk'));
   assert.equal(variants.camera(run).current.zoom,1.7);
   const before=run.budget,position=run.pos,done=run.done;
   assert(variants.toggleCamera(run));
   assert.equal(variants.camera(run).current.zoom,1);
   assert.equal(variants.camera(run).from.zoom,1.7);
   assert.equal(variants.camera(run).motion,'zooming');
   const overview=render();
   assert(overview.includes('Inzoomen'));
   assert(overview.includes('--camera-zoom:1;'));
   assert(variants.toggleCamera(run));
   assert.equal(variants.camera(run).current.zoom,1.7);
   assert.equal(run.budget,before);assert.equal(run.pos,position);assert.equal(run.done,done);
   run.cameraFrom=null;
  }else{
   assert(!initial.includes('delivery-world '));
   assert(!initial.includes('data-job="delivery-camera"'));
   assert.equal(variants.toggleCamera(run),false);
  }
  const solution=shortest(run),budget=run.budget;
  assert.equal(budget,solution.length+[7,5,3][difficulty]);
  assert.equal(routes.move(run,'invalid'),null);assert.equal(run.budget,budget);
  let move;
  for(const direction of solution){
   const old=run.pos;
   move=routes.move(run,direction);assert(move);assert(!move.lost);
   if(shop.id==='pizza'){
    const c=variants.camera(run);
    assert.equal(c.motion,'following');
    assert.equal(c.from.x,old.x/100);assert.equal(c.from.y,old.y/100);
    assert.equal(c.current.x,run.pos.x/100);assert.equal(c.current.y,run.pos.y/100);
    for(const [w,h] of [[320,340],[350,480],[390,525],[420,300],[280,200]]){
     const size=Math.min(w,h)*c.current.zoom;
     // Same clamping formula as CSS, including letterboxing when the plane is smaller.
     const translate=(view,fraction)=>Math.max(0,(view-size)/2)+Math.min(0,Math.max(Math.min(0,view-size),view/2-size*fraction));
     for(const [view,fraction] of [[w,c.current.x],[h,c.current.y]]){
      const offset=translate(view,fraction),screen=offset+size*fraction;
      assert(screen>0&&screen<view,'scooter remains on-screen');
      if(size>=view){assert(offset<=0.0001);assert(offset+size>=view-.0001);}
      else assert(Math.abs(offset-(view-size)/2)<.0001);
     }
    }
   }
  }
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
assert(html.includes("if(type==='delivery-camera'&&job.id==='deliver')"));
const css=read('extra-games.css');
assert(css.includes('.delivery-camera .delivery-stage .delivery-bus{width:9%;height:9%}'));
assert(css.includes('container-type:size;background:#bdc2a0'));
assert(css.includes('@keyframes delivery-camera-move'));
assert(css.includes('prefers-reduced-motion:reduce'));
console.log(rounds+' solvable business deliveries; 60 pizzeria camera rounds, 5 viewport sizes at each move, free overview toggle, original variants preserved.');
