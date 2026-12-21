const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'),sw=read('sw.js'),campaign=read('campaign.js');
const foodPictures=JSON.parse(html.match(/const foodPictures=(.*);/)[1]);
const ctx=vm.createContext({Intl,console});
vm.runInContext(['final-workdays.js','buying-variants.js','order-variants.js','stockcheck-variants.js','planning-games.js'].map(read).join('\n')+';globalThis.v=stockcheckVariants;globalThis.work=planningGames;',ctx);
const v=ctx.v,work=ctx.work;
const button=(id,visual,label,cls,attrs='')=>'<button data-job="work:'+id+'" class="'+cls+'" '+attrs+' aria-label="'+label+'">'+visual+'</button>';
const art=name=>{assert(foodPictures[name],name+' missing image');return '<img src="'+foodPictures[name]+'" class="item-art">';};
assert.equal(v.choices.length,5);
const fixtures={kiosk:[181,279,382],bakery:[176,277,385],restaurant:[180,275,382],grocery:[159,261,374],supermarket:[159,262,377]};
for(const [id,p] of [['bakery',0],['restaurant',4],['kiosk',6],['grocery',7]])assert.equal(v.forAssignment(null,p),id);
for(const {id,name} of v.choices){
 assert.equal(v.forAssignment(id,null),id);
 const s=v.get(id),layout=v.layout(id),seen=new Set();
 assert.equal(layout.length,9);assert.equal(new Set(s.menu).size,s.menu.length);
 for(const p of s.menu){
  const pic=v.picture(p,foodPictures);assert(pic,p+' missing art');
  if(pic.startsWith('./'))assert(fs.existsSync(path.join(root,pic)));
 }
 for(const [i,[x,foot]] of layout.entries()){
  assert.equal(foot,fixtures[id][Math.floor(i/3)]);
  assert(x-46>=0&&x+46<=512&&foot-70>=0&&foot+20<512);
  for(let k=i+1;k<layout.length;k++)assert(Math.abs(x-layout[k][0])>=92||Math.abs(foot-layout[k][1])>=90);
 }
 for(let stage=0;stage<3;stage++)for(let level=0;level<10;level++){
  const job={id:'stockcheck',stockcheckShop:id,variant:(level+3*stage)%10,stage};
  work.start(job);const w=job.work;
  seen.add(JSON.stringify([w.products,w.dates]));
  assert.equal(w.products.length,9);assert.equal(w.dates.length,9);
  assert.equal(new Set(w.products).size,3);
  assert(w.products.every(p=>s.menu.includes(p)));
  for(let i=0;i<9;i+=3)assert(w.products.slice(i,i+3).every(n=>n===w.products[i]));
  const expired=w.dates.map((day,i)=>day<0?i:-1).filter(i=>i>=0);
  const remaining=w.dates.map((day,i)=>day>=0?i:-1).filter(i=>i>=0);
  assert(expired.length>0&&remaining.length>0);
  const rendered=work.render(job,button,art);
  assert(rendered.includes(name)&&rendered.includes(v.art(id)));
  assert(rendered.includes('class="stockcheck-stage"')&&rendered.includes('class="stockcheck-actions"')&&rendered.includes('data-phase="check"'));
  assert.equal((rendered.match(/data-job="work:stock-item:/g)||[]).length,9);
  assert.equal((rendered.match(/class="stock-date"/g)||[]).length,9);
  assert.equal((rendered.match(/--stock-foot:/g)||[]).length,9);
  work.action(job,'stock-sort');assert.equal(w.phase,'check');
  expired.forEach(i=>work.action(job,'stock-item',i));
  work.action(job,'stock-item',remaining[0]);work.action(job,'stock-sort');assert.equal(w.phase,'check');
  work.action(job,'stock-item',remaining[0]);work.action(job,'stock-sort');assert.equal(w.phase,'sort');
  assert.equal((work.render(job,button,art).match(/data-job="work:stock-item:/g)||[]).length,remaining.length);
  const sorting=work.render(job,button,art);assert(sorting.includes('data-phase="sort"')&&sorting.includes('class="stock-front"')&&sorting.includes('class="stockcheck-actions"'));
  work.action(job,'stock-check');assert.notEqual(work.action(job,'stock-check').done,true);
  work.action(job,'stock-item',remaining[0]);work.action(job,'stock-item',remaining[0]);assert.equal(w.ordered.length,1);
  work.action(job,'stock-undo');assert.equal(w.ordered.length,0);
  const correct=[...remaining].sort((a,b)=>w.products[a].localeCompare(w.products[b])||w.dates[a]-w.dates[b]);
  const wrong=[...correct].reverse();
  if(wrong.some((n,k)=>k&&w.products[n]===w.products[wrong[k-1]]&&w.dates[n]<w.dates[wrong[k-1]])){
   wrong.forEach(i=>work.action(job,'stock-item',i));assert.notEqual(work.action(job,'stock-check').done,true);
   while(w.ordered.length)work.action(job,'stock-undo');
  }
  correct.forEach(i=>work.action(job,'stock-item',i));assert.equal(work.action(job,'stock-check').done,true);
  assert.equal((work.render(job,button,art).match(/data-job="work:stock-item:/g)||[]).length,0);
 }
 assert(seen.size>=10);console.log('PASS',name,'30 rounds, dates, incorrect/correct removal, sorting, undo and shelf rendering');
}
for(const a of v.assets){assert.equal(fs.readFileSync(path.join(root,a)).toString('ascii',8,12),'WEBP');assert(sw.includes("'./"+a+"'"));}
assert.equal(v.assets.length,5);assert(sw.includes("'./stockcheck-variants.js'"));assert(html.includes('id="stockcheck-choice"'));assert(html.includes("const testingGames=new Set(['flowers','gifts','reservations']);"));
assert(campaign.includes("jobs:['shelves','cash','closing','stockcheck']"));
assert(read('extra-games.css').includes('width:min(100%,410px,100cqh)'));
console.log('PASS all 150 rounds and five room assets, selector, campaign, responsive layout and PWA cache');
