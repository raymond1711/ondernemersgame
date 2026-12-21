const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'),sw=read('sw.js'),campaign=read('campaign.js'),css=read('extra-games.css');
const ctx=vm.createContext({Intl,console,finalWorkdays:{games:{},shows:()=>false}});
vm.runInContext(read('display-variants.js')+';globalThis.v=displayVariants;'+read('planning-games.js')+';globalThis.p=planningGames;',ctx);
const {v,p}=ctx;
const button=(id,visual,label,cls)=>'<button data-job="work:'+id+'" class="'+cls+'" aria-label="'+label+'">'+visual+'</button>';
assert.equal(v.choices.length,9);assert.equal(v.forAssignment(null,3),'clothing');assert.equal(v.forAssignment(null,5),'florist');assert.equal(v.forAssignment(null,0),'bakery');assert.equal(v.forAssignment(null,2),'bike');assert.equal(v.forAssignment(null,7),'grocery');assert.equal(v.forAssignment('flowers',5),'flowerstall');
let rounds=0;
for(const shop of v.choices){
 const layouts=new Set(),products=new Set();
 assert.equal(v.forAssignment(shop.id,null),shop.id);
 for(const asset of [v.art(shop.id),v.sprites(shop.id)]){
  assert(fs.statSync(path.join(root,asset)).size>1000);
  assert(sw.includes("'"+asset+"'"));
 }
 for(let level=0;level<10;level++)for(let stage=0;stage<2;stage++){
  const j={id:'display',displayShop:shop.id,variant:(level+3*stage)%10,stage};
  p.start(j);const w=j.work;
  assert.equal(w.category,shop.name);
  assert.equal(w.pattern.length,6);assert.equal(new Set(w.pattern).size,6);
  assert(w.options.length>=7);
  layouts.add(w.pattern.join(','));w.pattern.forEach(i=>products.add(i));
  assert(w.pattern.every(i=>w.options.includes(i)));assert(w.placed.every(i=>i===null));
  const preview=p.render(j,button);
  assert.equal((preview.match(/class="display-slot"/g)||[]).length,6);
  assert(preview.includes('data-phase="preview"'));assert(preview.includes('inert aria-hidden="true"'));
  assert(preview.includes(v.art(shop.id)));
  assert(!p.action(j,'display-check').done);
  p.action(j,'display-pick',w.pattern[0]);p.action(j,'display-place',0);
  assert(w.placed.every(x=>x===null));
  w.previewDone=true;
  if(shop.id==='bike'){
   assert(w.pattern.slice(0,3).every(i=>i<4));assert(w.pattern.slice(3).every(i=>i>=4));
   p.action(j,'display-pick',w.pattern[3]);
   assert(p.action(j,'display-place',0).note);
   assert(w.placed.every(i=>i===null));
   w.selected=null;
  }
  const empty=p.render(j,button);
  assert(empty.includes('data-phase="place"'));
  assert.equal((empty.match(/Etalagevak [1-6] leeg/g)||[]).length,6);
  assert.equal((empty.match(/class="display-product-art"/g)||[]).length,w.options.length);
  p.action(j,'display-pick',w.pattern[1]);p.action(j,'display-place',0);
  assert.equal(w.placed[0],w.pattern[1]);assert(!p.action(j,'display-check').done);
  p.action(j,'display-pick',w.pattern[1]);p.action(j,'display-place',1);
  assert.equal(w.placed[0],null);assert.equal(w.placed[1],w.pattern[1]);
  p.action(j,'display-place',1);assert.equal(w.placed[1],null);
  for(let i=0;i<6;i++){p.action(j,'display-pick',w.pattern[i]);p.action(j,'display-place',i);}
  assert.deepEqual([...w.placed],[...w.pattern]);
  assert(p.action(j,'display-check').done);
  const completed=p.render(j,button);
  assert.equal((completed.match(/class="display-product-art"/g)||[]).length,w.options.length+6);
  rounds++;
 }
 assert.equal(layouts.size,20);assert.equal(products.size,v.get(shop.id).products.length);
 const points=v.get(shop.id).shelves;
 assert.equal(points.length,6);
 for(let i=0;i<6;i++){const [x,y]=points[i];if(shop.id==='bike'){assert(x>=18&&x<=82);assert(i<3?y>=30&&y<=50:y>=80&&y<=94);}else assert(x>=20&&x<=80&&y>=30&&y<=85);}
}
assert.equal(v.assets.length,18);
assert(html.includes('id="display-choice"'));
assert(html.includes("const testingGames=new Set(['flowers','gifts','reservations']);"));
assert(html.includes("display:['[data-display-product]','[data-display-drop]','display-pick','display-place','.display-product-art']"));
assert(html.includes("if(id==='flowers'||id==='display')"));
assert(sw.includes("'./display-variants.js'"));
assert(campaign.includes("['Bloemist',['flowers','press','deliver','display']"));
assert(css.includes('width:min(100%,420px,100cqh)'));
assert(css.includes('.display-play[data-phase=preview] .display-business-tray'));
console.log(rounds+' unique display rounds for 9 businesses: preview, empty window, wrong placement, moving/removing, completion, drag markup and assets.');
