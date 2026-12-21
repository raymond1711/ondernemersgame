const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'),sw=read('sw.js'),campaign=read('campaign.js');
const ctx=vm.createContext({Intl,console});
vm.runInContext(read('returns-variants.js')+';globalThis.v=returnsVariants;'+read('final-workdays.js')+';globalThis.work=finalWorkdays;',ctx);
const v=ctx.v,work=ctx.work;
const button=(id,visual,label,cls,attrs='')=>'<button data-job="work:'+id+'" class="'+cls+'" '+attrs+' aria-label="'+label+'">'+visual+'</button>';
const art=()=>{throw Error('returns must use own art')};
assert.equal(v.choices.length,5);
for(const [id,p] of [['bike',2],['clothing',3],['grocery',7]])assert.equal(v.forAssignment(null,p),id);
for(const {id,name} of v.choices){
 assert.equal(v.forAssignment(id,null),id);
 const shop=v.get(id),sequences=new Set(),answers=new Set(),products=new Set(),customers=new Set();
 for(let level=0;level<10;level++){
  const j={id:'returns',returnsShop:id,variant:level,deadline:999999};work.start(j);
  const w=j.work;assert.equal(w.name,name);assert.equal(w.cases.length,7);
  assert.equal(new Set(w.cases.map(c=>c.product)).size,7);assert.equal(new Set(w.cases.map(c=>c.customerIndex)).size,7);
  assert.equal(w.limit,id==='grocery'?2:30);
  sequences.add(JSON.stringify(w.cases));
  for(let n=0;n<7;n++){
   const c=w.cases[n],rendered=work.render(j,button,art);assert.equal(w.done,n);
   products.add(c.product);customers.add(c.customerIndex);
   assert.equal(c.product,shop.products[c.productIndex][0]);
   assert(rendered.includes(name)&&rendered.includes(v.art(id))&&rendered.includes(v.sprites(id))&&rendered.includes(c.product));
   assert(rendered.includes('Klant '+(n+1)+'/7')&&rendered.includes(w.limit+' dagen'));
   assert.equal((rendered.match(/data-job="work:return-answer:/g)||[]).length,4);
   assert(rendered.includes('class="returns-stage"')&&rendered.includes('class="returns-actions"'));
   assert(rendered.includes('class="return-customer-sprite"')&&rendered.includes('--return-customer-ix:'+(c.customerIndex%5*25)+'%')&&rendered.includes('--return-customer-iy:'+(c.customerIndex<5?0:100)+'%'));
   assert(rendered.includes('--return-iy:'+(c.condition==='defect'?100:0)+'%'));
   assert(!c.canRepair||shop.products[c.productIndex][1]);
   const expected=!c.receipt?3:c.condition==='defect'?(c.canRepair?2:1):c.condition==='ongeopend'&&c.days<=w.limit?(c.wish==='exchange'?1:0):3;
   assert.equal(v.answer(c,w.limit),expected);answers.add(expected);
   const deadline=j.deadline;const wrong=work.action(j,'return-answer',(expected+1)%4);
   assert(!wrong.done&&wrong.note.includes('−3 s')&&j.deadline===deadline-3000&&w.done===n);
   const correct=work.action(j,'return-answer',expected);
   assert.equal(w.done,n+1);
   assert.equal(!!correct.done,n===6);
  }
  assert.equal(work.action(j,'return-answer',0).done,undefined);
 }
 assert.equal(sequences.size,10);assert.equal(products.size,7);assert.equal(customers.size,10);
 assert(answers.has(0)&&answers.has(1)&&answers.has(3));
 assert.equal(answers.has(2),id!=='grocery');
 console.log('PASS',name,'10 levels, 70 returns, damaged art, rules, penalties and correct completion');
}
for(const a of v.assets){assert.equal(fs.readFileSync(path.join(root,a)).toString('ascii',8,12),'WEBP');assert(sw.includes("'./"+a+"'"));}
assert.equal(v.assets.length,11);assert(sw.includes("'./returns-variants.js'"));assert(html.includes('id="returns-choice"'));assert(html.includes("const testingGames=new Set(['flowers','gifts','reservations']);"));assert(campaign.includes("'bike','keys','warehouse','returns'"));assert(read('extra-games.css').includes('calc(100cqh * 1.295918)'));
console.log('PASS all 350 cases, 35 products and 10 interchangeable customers, 11 assets, selector, cache, campaign and screen fit markup');
