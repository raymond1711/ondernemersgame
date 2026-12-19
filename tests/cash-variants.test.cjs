const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const ctx=vm.createContext({Intl,Math,Date,console});
vm.runInContext(['final-workdays.js','planning-games.js','cash-variants.js','extra-games.js'].map(read).join(';')+';globalThis.cash=cashVariants;globalThis.extra=extraGames;',ctx);
const {cash,extra}=ctx, denominations=[2000,1000,500,200,100,50,20,10,5];
assert.equal(cash.choices.length,9);
assert.equal(cash.forAssignment('flowers'), 'flowerstall');
assert.equal(cash.forAssignment('coffee'), 'coffee');
assert.equal(cash.forAssignment(null,2), 'bike');
for(const {id,name} of cash.choices){
 const sequences=new Set();
 for(let variant=0;variant<10;variant++){
  const job={id:'cash',cashShop:id,variant,n:0,player:'vrouw'};
  extra.start(job);
  assert.equal(job.work.name,name);
  assert.equal(job.work.sales.length,6);
  assert.equal(new Set(job.work.sales.map(s=>s[2])).size,6);
  sequences.add(JSON.stringify(job.work.sales));
  for(let n=0;n<6;n++){
   const [total,paid,label]=job.work.sales[n],difference=paid-total;
   assert(difference>0&&difference%5===0&&difference<=2000);
   assert(extra.render(job).includes(label));
   assert(extra.render(job).includes(cash.art(id,'vrouw')));
   job.player='man';assert(extra.render(job).includes(cash.art(id,'man')));job.player='vrouw';
   assert(extra.action(job,'cash-ok').note.includes('te weinig'));
   extra.action(job,'money',5);extra.action(job,'cash-undo');assert.equal(job.work.coins.length,0);
   let remaining=difference;
   for(const d of denominations)while(remaining>=d){extra.action(job,'money',d);remaining-=d;}
   assert.equal(remaining,0);
   extra.action(job,'money',5);assert(extra.action(job,'cash-ok').note.includes('te veel'));
   extra.action(job,'cash-undo');
   const result=extra.action(job,'cash-ok');
   assert.equal(job.n,n+1);
   assert.equal(Boolean(result?.done),n===5);
   if(n<5)assert.equal(job.work.coins.length,0);
  }
 }
 assert.equal(sequences.size,10);
 console.log('PASS',name,'10 levels, 60 customer transactions, both avatars, incorrect/correct change, undo and completion');
}
const html=read('index.html'),sw=read('sw.js');
for(const a of cash.assets){
 const bytes=fs.readFileSync(path.join(root,a));assert.equal(bytes.toString('ascii',8,12),'WEBP');
 assert(sw.includes("'./"+a+"'"));
}
assert(html.includes("const testingGames=new Set(['cash']);"));
assert(html.includes('id="cash-choice"'));
console.log('PASS 18 assets, test folder, business selector and PWA cache');
