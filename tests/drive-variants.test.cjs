const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'),sw=read('sw.js'),manifest=JSON.parse(read('manifest.webmanifest'));
const ctx=vm.createContext({console,Set,Math,performance});
const fragment=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)));
const launchCode=fragment('async function requestJob(','function finishJob(');
const levels=fragment('const driveLevels=','const gameLevels=');
const obstacles=fragment('const shipObstacles=','const foodArt');
const show=fragment('function show(){','app.addEventListener(\'click\'');
const bind=fragment('function bindDrive(){','const games =');
vm.runInContext(read('drive-variants.js')+';'+levels+obstacles+`
 let job,introOffer=null,loadTicket=0,playerChoice='man',selection='',rendered='',loaded=[],drawn=[],raf,drive,view,frame,finish=null;
 const extraGames={limits:{}},gameLevels={drive:driveLevels};
 const noop=()=>{}, ctx=new Proxy({createRadialGradient:()=>({addColorStop:noop}),drawImage:(img)=>{drawn.push(img.src)},fillText:(sign)=>{drawn.push(sign)}},{get:(target,key)=>target[key]||noop});
 const canvas={clientWidth:390,clientHeight:844,getContext:()=>ctx};
 const meter={value:0},info={textContent:'',setAttribute:noop};
 const app={classList:{remove:noop},style:{},set innerHTML(val){rendered=val},querySelector(q){return q==='#drive-choice'?{value:selection}:q==='canvas'?canvas:q==='#distance'?meter:q==='#drive-info'?info:null},querySelectorAll(){return []}};
 const career={state:{business:null},offers(){return [{id:'drive',place:6}]},start(){return this.offers()[0]}};
 const devicePixelRatio=1;
 class Image{constructor(){this.complete=true;this.naturalWidth=250;this.naturalHeight=250;}}
 function prepareSceneImage(url){loaded.push(url);return Promise.resolve()}
 function resetTimer(){job.deadline=100000}
 function animateClock(){}
 function playerBadge(){return '<span>avatar</span>'}function jobBtn(){return '<button>Terug</button>'}function clockMarkup(){return '<span>timer</span>'}function icon(){return ''}
 function requestAnimationFrame(fn){raf=fn;return 1}
 function jobExpired(){return false}
 function finishJob(won,note){finish={won,note}}
 `+show+bind+launchCode+`
 globalThis.v=driveVariants;
 globalThis.levels=driveLevels;globalThis.templates=shipObstacles;
 globalThis.launch=async (shop,assignment=null)=>{
  job=null;finish=null;rendered='';loaded=[];drawn=[];selection=shop;career.state.business=assignment;introOffer=assignment===null?null:0;
  await requestJob('drive',{setAttribute(){}});
  const result={shop:job.driveShop,rendered,loaded,obstacles:job.obstacles.length};
  // Render the actual canvas at the beginning and the finish, using a mocked canvas API.
  raf(0);drive.z=driveVariants.length(job.driveShop);raf(0);
  result.drawn=drawn;result.finish=finish;result.progress=meter.value;
  return result;
 };

`,ctx);
const v=ctx.v;
assert.equal(v.choices.length,4);assert.equal(new Set(v.assets).size,8);
for(const shop of v.choices){
 const b=v.get(shop.id);
 assert.equal(v.forAssignment(shop.id,null),shop.id);
 for(const asset of [b.vehicle,b.facade]){assert(fs.statSync(path.join(root,asset)).size>1000);assert(sw.includes("'./"+asset+"'"))}
 const signatures=new Set();
 for(const level of ctx.levels){
  const traffic=v.obstacles(shop.id,level,ctx.templates);assert.equal(traffic.length,18);
  assert(traffic.every((o,i)=>o.z>0&&o.z<b.length&&(!i||o.z>traffic[i-1].z)));
  assert(traffic.every(o=>Math.abs(o.x)<=0.93));
  signatures.add(JSON.stringify(traffic));
 }
 assert.equal(signatures.size,10);
}
assert(html.includes('id="drive-choice"'));
assert(html.includes("const testingGames=new Set(['flowers','gifts','reservations']);"));
for(const icon of manifest.icons){assert(fs.existsSync(path.join(root,icon.src)));assert(sw.includes("'"+icon.src+"'"))}
assert(html.includes('href="./icon-180-v2.png"'));assert(fs.existsSync(path.join(root,'icon-180-v2.png')));
(async()=>{
 for(const b of v.choices){
  for(const assignment of [null,b.id]){
   const r=await ctx.launch(b.id,assignment);assert.equal(r.shop,b.id);
   assert.equal(r.obstacles,18);assert(r.rendered.includes(b.name));assert(r.loaded.includes('./'+v.get(b.id).vehicle));
   assert(r.drawn.includes('./'+v.get(b.id).vehicle));assert(r.drawn.includes('./'+v.get(b.id).facade));assert.equal(r.finish.won,true);
   assert(r.finish.note.includes(b.name));assert.equal(r.progress,1);
  }
  console.log('PASS',b.name,'10 levels, actual startup, rendering and arrival, vehicle and destination');
 }
 console.log('PASS four supply businesses, 40 traffic layouts, both business selection paths and PWA assets.');
})().catch(err=>{console.error(err);process.exitCode=1});
