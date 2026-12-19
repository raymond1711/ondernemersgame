const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const events={},windowEvents={};let target=-1,completion=0,rendered=0;
const shelf={dataset:{shelf:'0'},classList:{add(){},remove(){}}};
const feedback={textContent:''};
const app={addEventListener:(name,fn)=>events[name]=fn,append(){},querySelector:()=>feedback};
const c=vm.createContext({app,window:{addEventListener:(name,fn)=>windowEvents[name]=fn},document:{createElement:()=>({classList:{add(){}},style:{},remove(){}}),elementFromPoint:()=>target<0?null:{closest:()=>{shelf.dataset.shelf=String(target);return shelf;}}},jobExpired:()=>false,renderJobs:()=>rendered++,finishJob:(won)=>{assert(won);completion++},requestAnimationFrame:fn=>fn(),setTimeout:()=>0,foodArt:(label)=>'FOOD:'+label,playerBadge:()=>'',imageButton:(action,label,art)=>'<button data-job="'+action+'" aria-label="'+label+'">'+art+'</button>',console});
const get=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)));
vm.runInContext(read('shelf-variants.js')+';globalThis.variants=shelfVariants;'+get('let shelfDrag=null;','const directionLabels=')+get('function stockContents(shelf){','function gameContent(){')+';globalThis.content=()=>{switch(job.id){'+get("  case 'shelves':{","  case 'clothes':{")+'}};',c);
const variants=c.variants;
assert.equal(variants.choices.length,8);
const patterns=[[0,1,2,3],[0,1,2,4],[0,1,3,5],[0,2,4,5],[1,2,3,4],[1,2,4,5],[0,3,4,5],[2,3,4,5],[0,1,4,5],[1,3,4,5]];
const realFood=JSON.parse(html.match(/const foodPictures=(.*);/)[1]);
function drop(index,destination){
 const item={dataset:{job:'product:'+index},setPointerCapture(){},getBoundingClientRect:()=>({left:0,top:0,width:20,height:20})};
 events.pointerdown({target:{closest:()=>item},pointerId:1,clientX:0,clientY:0});
 events.pointermove({pointerId:1,clientX:25,clientY:25});
 target=destination;
 windowEvents.pointerup({pointerId:1,clientX:50,clientY:50});
}
for(const {id,name} of variants.choices){
 const configurations=new Set();
 for(let v=0;v<10;v++){
  const stock=variants.prepare(id,v,patterns[v]);
  assert.equal(stock.items.length,12);
  assert.equal(new Set(stock.items.map(i=>i[0])).size,12);
  configurations.add(JSON.stringify([stock.groups.map(g=>g.name),stock.items]));
  for(const [label,group] of stock.items){assert(stock.groups[group].products.includes(label));const art=variants.art(label,n=>{assert(realFood[n],'Missing product '+n);return '<img src="'+realFood[n]+'">';});
   assert(art.startsWith('<img '),'Every item must use a real image, not a CSS sprite');
   const src=art.match(/src="data:image\/webp;base64,([^"]+)"/);
   assert(src,'Missing image data for '+label);
   const img=Buffer.from(src[1],'base64');
   assert.equal(img.toString('ascii',0,4),'RIFF');assert.equal(img.toString('ascii',8,12),'WEBP');}
  c.job={id:'shelves',stockStore:stock.store,stockGroups:stock.groups,stockOriginal:stock.original,groups:stock.groups.map(g=>g.name),items:stock.items,done:new Set(),stockPreview:false};
  const before=c.content();assert(before.includes(name));assert.equal((before.match(/data-job="product:/g)||[]).length,12);assert(!before.includes('class="stock-item"'));
  completion=0;drop(0,(stock.items[0][1]+1)%stock.groups.length);assert.equal(c.job.done.size,0);assert(feedback.textContent.includes('Verkeerde plek'));
  for(let i=0;i<12;i++){
   drop(i,stock.items[i][1]);assert.equal(c.job.done.size,i+1);
   const html=c.content();assert.equal((html.match(/data-job="product:/g)||[]).length,11-i);assert.equal((html.match(/class="stock-item"/g)||[]).length,i+1);
   assert.equal(completion,i===11?1:0);
  }
  c.job.stockPreview=true;drop(0,stock.items[0][1]);assert.equal(completion,1);
 }
 assert.equal(configurations.size,10,'Ten distinct configurations '+id);
 console.log('PASS',name,'10 levels: empty shelves, correct/incorrect drops, box empties, filled shelf, completion');
}
assert(html.includes("const testingGames=new Set(['shelves','opening']);"));
assert(html.includes('filter(id=>!testingGames.has(id))'));
const sw=read('sw.js');
for(const asset of variants.assets){assert(fs.existsSync(path.join(root,asset)),asset);assert(sw.includes("'./"+asset+"'"),asset);}
for(const match of sw.matchAll(/'\.\/([^']+)'/g))assert(fs.existsSync(path.join(root,match[1])),'Missing offline asset '+match[1]);
console.log('PASS all cache assets');
