const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'),sw=read('sw.js'),foodPictures=JSON.parse(html.match(/const foodPictures=(.*);/)[1]);
const ctx=vm.createContext({Intl,console});
vm.runInContext(read('buying-variants.js')+';globalThis.v=buyingVariants;'+read('final-workdays.js')+';globalThis.work=finalWorkdays;',ctx);
const v=ctx.v,work=ctx.work;
const button=(id,visual,label,cls,attrs='')=>'<button data-job="'+id+'" class="'+cls+'" '+attrs+' aria-label="'+label+'">'+visual+'</button>';
const art=name=>{assert(foodPictures[name],name+' missing image');return '<img src="'+foodPictures[name]+'">';};
assert.equal(v.choices.length,5);
for(const [id,p] of [['bakery',0],['restaurant',4],['grocery',7]])assert.equal(v.forAssignment(null,p),id);
for(const {id,name} of v.choices){
 assert.equal(v.forAssignment(id,null),id);
 const signatures=new Set();
 const slots=v.layout(id);
 // Every slot is anchored to the measured surface in the 512px room art.
 const expectedFeet={bakery:[236,337,445],restaurant:[180,263,347,432],grocery:[222,319,423],fastfood:[154,239,326,415],supermarket:[177,292,419]}[id];
 const columns=12/expectedFeet.length;
 for(const [i,[x,y,w,h]] of slots.entries()){
  assert(Math.abs((y+h/2)*5.12-expectedFeet[Math.floor(i/columns)])<0.001);
  for(const name of v.get(id).menu){
   const style=v.placement(id,i,name);
   const widths=style.match(/--buy-art-w:([\d.]+)%;--buy-art-h:([\d.]+)%;--buy-drop:([\d.]+)%/);
   assert(widths);
   assert(Math.abs(Number(widths[1])/100*w*5.12-54)<0.001);
   assert(Math.abs(Number(widths[2])/100*h*5.12-54)<0.001);
   assert(Number(widths[3])<=20);
  }
 }
 for(const [x,y,w,h] of slots)assert(x-w/2>=0&&x+w/2<=100&&y-h/2>=0&&y+h/2<=100);
 for(let i=0;i<slots.length;i++)for(let k=i+1;k<slots.length;k++){
  const [x,y,w,h]=slots[i],[xx,yy,ww,hh]=slots[k];
  assert(Math.abs(x-xx)>=(w+ww)/2||Math.abs(y-yy)>=(h+hh)/2,'overlap: '+id);
 }
 for(let stage=0;stage<2;stage++)for(let level=0;level<10;level++){
  const job={id:'buying',buyingShop:id,variant:(level+3*stage)%10,stage};
  work.start(job);const w=job.work;
  assert.equal(w.shelf.length,12);assert.equal(new Set(w.shelf).size,12);
  assert.equal(w.goal.size,4);assert([...w.goal.values()].every(n=>n>=2&&n<=5));
  signatures.add(JSON.stringify(w.shelf));
  const rendered=work.render(job,button,art);
  assert(rendered.includes(name)&&rendered.includes(v.art(id)));
  assert.equal((rendered.match(/data-job="supply:/g)||[]).length,12);
  assert(!work.action(job,'buy-now').done);
  const wrong=w.shelf.findIndex(n=>!w.goal.has(n));
  work.action(job,'supply',wrong);assert.equal(w.basket.get(w.shelf[wrong]),1);
  for(const [n,count] of w.goal)for(let i=0;i<count;i++)work.action(job,'supply',w.shelf.indexOf(n));
  assert(!work.action(job,'buy-now').done);
  work.action(job,'basket-remove',wrong);
  assert.equal(work.action(job,'buy-now').done,true);
  const correct=w.shelf.indexOf([...w.goal.keys()][0]);
  work.action(job,'supply',correct);assert(!work.action(job,'buy-now').done);
  work.action(job,'basket-remove',correct);assert.equal(work.action(job,'buy-now').done,true);
 }
 assert.equal(signatures.size,10);
 console.log('PASS',name,'10 levels, two rounds; correct and invalid baskets, visuals and geometry');
}
assert.equal(v.assets.length,29);
for(const a of v.assets){assert.equal(fs.readFileSync(path.join(root,a)).toString('ascii',8,12),'WEBP');assert(sw.includes("'./"+a+"'"));}
assert(sw.includes("'./buying-variants.js'"));assert(html.includes('id="buying-choice"'));assert(html.includes("const testingGames=new Set(['flowers','gifts','reservations']);"));
console.log('PASS all 100 rounds, 29 assets, selector and offline cache');
