const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'),sw=read('sw.js'),foodPictures=JSON.parse(html.match(/const foodPictures=(.*);/)[1]);
const orders=JSON.parse(html.match(/orders:(\[\s*\[\[0,1,2\][\s\S]*?\n \]),\n serve:/)[1]);
const extract=(a,b)=>{const start=html.indexOf(a);assert(start>=0,a);return html.slice(start,html.indexOf(b,start));};
let outcome=null;
const ctx=vm.createContext({foodPictures,console,job:null,
 imageButton:(action,label,image)=>'<button data-job="'+action+'" aria-label="'+label+'">'+image+'</button>',
 jobBtn:(action,label,cls,disabled)=>'<button data-job="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>',
 finishJob:(won,message)=>{outcome={won,message};}
});
vm.runInContext(read('order-variants.js')+';globalThis.variants=orderVariants;'+extract('function counterProduct','function garmentPreview')+';globalThis.render=orderScene;globalThis.act=(type,i)=>{switch(type){'+extract("  case 'order':if(job.selected", "  case 'tray':")+'}};',ctx);
const v=ctx.variants;
assert.equal(v.choices.length,5);
assert.equal(v.forAssignment('coffee',null),'coffee');
assert.equal(v.forAssignment(null,1),'cafe');
assert.equal(v.forAssignment(null,4),'restaurant');
assert.deepEqual(Array.from(v.get('fastfood').menu),['Burger','Friet','Cola','Water','Wrap','Nuggets']);
for(const {id,name} of v.choices){
 const sequences=new Set();
 for(let level=0;level<10;level++){
  const order=v.prepare(id,level,orders);
  sequences.add(JSON.stringify(order.rounds));
  assert.equal(order.rounds.length,7);
  assert.equal(order.menu.length,6);
  assert.equal(new Set(order.menu).size,6);
  const job=ctx.job={orderShop:id,orderName:name,orderMenu:order.menu,rounds:order.rounds,n:0,selected:[],player:'vrouw',deadline:100000,feedback:''};
  outcome=null;
  for(let n=0;n<7;n++){
   const target=job.rounds[n];
   assert(target.every(i=>i>=0&&i<6));
   assert.equal(job.n,n);
   for(const player of ['man','vrouw']){
    job.player=player;
    const rendered=ctx.render();
    assert(rendered.includes(name));
    assert.equal((rendered.match(/data-job="order:/g)||[]).length,6);
    assert.equal((rendered.match(/role="img" aria-label=/g)||[]).length,target.length);
    assert.equal((rendered.match(/data-job="remove-order:/g)||[]).length,0);
    if(id!=='fastfood')assert(rendered.includes(v.art(id,player)));
    const slots=v.layout(id,player).slots;assert.equal(slots.length,6);
    for(const [x,y,w,h] of slots){assert(x-w/2>=0&&x+w/2<=100&&y-h/2>=0&&y+h/2<=100);}
    for(const p of order.menu){
     const picture=v.picture(p,foodPictures);assert(picture,p);
     assert(rendered.includes(picture));
     if(picture.startsWith('./')){
      const bytes=fs.readFileSync(path.join(root,picture));assert.equal(bytes.toString('ascii',8,12),'WEBP');
     }else assert(picture.startsWith('data:image/webp;base64,'));
    }
   }
   const before=job.deadline;
   // Incorrect orders fail, selected items are removable, ordering does not matter.
   ctx.act('order',(target[0]+1)%6);
   ctx.act('confirm');assert.equal(outcome.won,false);outcome=null;
   ctx.act('remove-order',0);assert.equal(job.selected.length,0);
   for(const i of [...target].reverse())ctx.act('order',i);
   assert.equal((ctx.render().match(/data-job="remove-order:/g)||[]).length,target.length);
   ctx.act('confirm');assert.equal(job.deadline,before+5000);
   if(n<6){assert.equal(job.n,n+1);assert.equal(job.selected.length,0);assert.equal(outcome,null);}
   else{assert.equal(outcome.won,true);}
  }
 }
 assert.equal(sequences.size,10);
 console.log('PASS',name,'10 levels, 70 orders, correct/wrong orders, remove item, timer bonus, both avatars');
}
for(const a of v.assets){
 assert.equal(fs.readFileSync(path.join(root,a)).toString('ascii',8,12),'WEBP');
 assert(sw.includes("'./"+a+"'"));
}
assert.equal(v.assets.length,22);
for(const player of ['man','vrouw']){
 const cafe=v.layout('cafe',player).slots,restaurant=v.layout('restaurant',player).slots,coffee=v.layout('coffee',player).slots,pizza=v.layout('pizza',player).slots;
 assert.equal(cafe.filter(slot=>slot[4]==='glass-pastry').length,4);
 assert.equal(restaurant.filter(slot=>slot[4]==='kitchen-pass').length,5);
 assert.equal(coffee.filter(slot=>slot[4]==='cup').length,4);
 assert.equal(pizza.filter(slot=>slot[4]==='pizza-board').length,5);
 assert.equal(new Set([JSON.stringify(cafe),JSON.stringify(restaurant),JSON.stringify(coffee),JSON.stringify(pizza)]).size,4);
}
assert(html.includes('target.animate('));
assert(html.includes('Gerechten aan de keukenuitgifte'));

assert(html.includes("const testingGames=new Set(['flowers','gifts','reservations']);"));
assert(html.includes('id="orders-choice"'));
assert(read('extra-games.css').includes('aspect-ratio:1.15;max-width:440px'));
console.log('PASS original fastfood retained, 22 images, selector, test folder, cache and cash image framing');
