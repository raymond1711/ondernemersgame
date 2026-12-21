const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'),sw=read('sw.js');
const extract=(a,b)=>{const start=html.indexOf(a);assert(start>=0,a);return html.slice(start,html.indexOf(b,start));};
let outcome=null;
const ctx=vm.createContext({job:null,renderJobs:()=>{},finishJob:(won,message)=>{outcome={won,message}},setTimeout:fn=>fn(),arrowPad:()=>'',jobBtn:()=>'',warehouseActor:()=>'<span class="walker-art"></span>'});
vm.runInContext(read('warehouse-variants.js')+';globalThis.v=warehouseVariants;'+extract('function makeBoard(lines)','let loadTicket')+extract('function gridGame(){','function choices(')+extract('function neighbor(pos,dr,dc)','function cleanRoute(')+';globalThis.prepare=makeBoard;globalThis.render=gridGame;globalThis.move=move;',ctx);
const v=ctx.v,dirs=[[-1,0],[1,0],[0,-1],[0,1]];
const neighbor=(p,[dr,dc])=>p+dr*7+dc;
function shortest(board,initial,player){
 const free=p=>p>=0&&p<49&&board[p]!=='#',goals=new Set(board.map((x,i)=>x==='x'?i:-1).filter(i=>i>=0));
 function reach(pos,boxes){const paths=new Map([[pos,[]]]),q=[pos];for(let i=0;i<q.length;i++)for(const d of dirs){const n=neighbor(q[i],d);if(!free(n)||boxes.includes(n)||paths.has(n))continue;paths.set(n,[...paths.get(q[i]),d]);q.push(n);}return paths;}
 const queue=[{pos:player,boxes:initial,steps:[],pushes:0}],seen=new Set();
 for(let i=0;i<queue.length;i++){
  const {pos,boxes,steps,pushes}=queue[i];
  if(boxes.every(b=>goals.has(b)))return {steps,pushes};
  const reachability=reach(pos,boxes),key=Math.min(...reachability.keys())+':'+boxes.slice().sort((a,b)=>a-b).join(',');
  if(seen.has(key)||pushes>=20)continue;seen.add(key);
  for(const box of boxes)for(const d of dirs){
   const behind=neighbor(box,[-d[0],-d[1]]),next=neighbor(box,d);
   if(!reachability.has(behind)||!free(next)||boxes.includes(next))continue;
   if(!goals.has(next)&&((!free(next-7)||!free(next+7))&&(!free(next-1)||!free(next+1))))continue;
   queue.push({pos:box,boxes:boxes.map(b=>b===box?next:b),steps:[...steps,...reachability.get(behind),d],pushes:pushes+1});
  }
 }
 return null;
}
assert.equal(v.choices.length,6);
assert.equal(v.forAssignment(null,2),'bike');assert.equal(v.forAssignment(null,7),'grocery');
assert.equal(v.forAssignment('hardware',null),'hardware');
const footprints=new Set();
for(const {id,name} of v.choices){
 const sequences=new Set();
 for(let stage=0;stage<3;stage++)for(let level=0;level<10;level++){
  const rows=v.board(id,level,stage);assert.equal(rows.length,7);
  const serialized=rows.join('');assert.equal(serialized.length,49);assert(!sequences.has(serialized));sequences.add(serialized);
  const prepared=ctx.prepare(rows),board=Array.from(prepared.board);
  const boxes=board.map((x,i)=>x==='o'?i:-1).filter(i=>i>=0),goals=board.filter(x=>x==='x');
  assert.equal(boxes.length,stage===0?2:3);assert.equal(boxes.length,goals.length);
  const walls=board.map((x,i)=>x==='#'?i:-1).filter(i=>i>=0);
  assert.equal(walls.length,26);footprints.add(walls.join(','));
  assert(board.every((x,i)=>i<7||i>=42||i%7===0||i%7===6?x==='#':true));
  const solution=shortest(board,boxes,prepared.start);assert(solution,name+' level '+level+' stage '+stage+' unsolvable');
  assert(solution.pushes>=(stage===0?4:stage===1?6:8));
  ctx.job={id:'warehouse',warehouseShop:id,board,width:7,pos:prepared.start,crates:new Set(boxes),history:[],motion:null,walking:false,player:'vrouw'};
  const rendered=ctx.render();assert(rendered.includes(name));assert(rendered.includes(v.art(id)));assert(rendered.includes(v.crate(id)));assert(rendered.includes(v.rack(id)));
  assert.equal((rendered.match(/class="wall warehouse-obstacle"/g)||[]).length,2);
  assert.equal((rendered.match(/data-job="tile:/g)||[]).length,23);
  outcome=null;
  // Replay every actual movement; verify the undo snapshot restores the start.
  const [first,...rest]=solution.steps;ctx.move(...first);assert.equal(ctx.job.history.length,1);const snapshot=ctx.job.history.pop();assert.equal(snapshot.pos,prepared.start);assert.deepEqual([...snapshot.crates],boxes);
  Object.assign(ctx.job,snapshot);ctx.job.motion=null;
  for(const dir of [first,...rest])ctx.move(...dir);
  assert(outcome?.won,'Actual game movement did not finish '+name+' '+level+' '+stage);
  assert([...ctx.job.crates].every(p=>board[p]==='x'));
 }
 assert.equal(sequences.size,30);
 console.log('PASS',name,'30 unique solvable layouts, real movement and rendering');
}
assert.equal(footprints.size,6);
for(const a of v.assets){const buf=fs.readFileSync(path.join(root,a));assert.equal(buf.toString('ascii',8,12),'WEBP');assert(sw.includes("'./"+a+"'"));}
assert.equal(v.assets.length,18);
assert(html.includes('id="warehouse-choice"'));assert(html.includes("const testingGames=new Set(['flowers','gifts','reservations']);"));assert(html.includes('warehouseVariants.board(job.warehouseShop,variant,stage)'));
console.log('PASS all 180 layouts, six room footprints, 18 assets, test folder, cache and selector');
