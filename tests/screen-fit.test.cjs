const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const fit=vm.runInNewContext(read('screen-fit.js')+'\nscreenFit');
const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
function mock(w,h,contentW,contentH,timed=true){
 const top=69,bottom=timed?68:10,style={};
 const sheet={style,scrollTop:99,scrollLeft:10,
  get offsetWidth(){return Math.round(parseFloat(style.width)||w-20)},
  get offsetHeight(){return Math.round(parseFloat(style.height)||h-top-bottom)},
  get clientWidth(){return this.offsetWidth},
  get clientHeight(){return this.offsetHeight},
  get scrollWidth(){return Math.max(this.clientWidth,contentW)},
  get scrollHeight(){return Math.max(this.clientHeight,contentH)},
  getBoundingClientRect(){const scale=style.transform?+style.transform.slice(6,-1):1,originalLeft=style.left?parseFloat(style.left):10,originalTop=style.top?parseFloat(style.top):top;
   return rect(originalLeft+this.offsetWidth*(1-scale)/2,originalTop,this.offsetWidth*scale,this.offsetHeight*scale)},
  children:[]};
 sheet.children.push({getBoundingClientRect(){const b=sheet.getBoundingClientRect();return rect(b.left,b.top,contentW,contentH)}});
 const app={classList:{contains:x=>x==='job-active'},getBoundingClientRect:()=>rect(0,0,w,h),querySelector:q=>q.includes('job-sheet')?sheet:q.includes('job-header')?{getBoundingClientRect:()=>rect(0,0,w,64)}:timed?{getBoundingClientRect:()=>rect(10,h-55,w-20,44)}:null};
 return {app,sheet,top,bottom};
}
const sizes=[[320,568],[375,667],[390,844],[430,932],[844,390],[570,1000]];
for(const [w,h] of sizes)for(const timed of [false,true])for(const extraH of [0,50,180,400])for(const extraW of [0,20,90]){
 const {app,sheet,top,bottom}=mock(w,h,w-20+extraW,h-topFor(h,timed)+extraH,timed);
 const result=fit.fit(app),b=sheet.getBoundingClientRect();
 assert(b.top>=top&&b.bottom<=h-bottom+.001);assert(b.left>=9.999&&b.right<=w-9.999);
 assert(sheet.scrollTop===0&&sheet.scrollLeft===0);
 assert(result.scale<=1&&result.scale>0);
 assert.equal(fit.fit(app).scale,result.scale,'refit must not accumulate scaling');
}
function topFor(h,timed){return 69+(timed?68:10)}
const unscaled=mock(390,844,325,400);
assert.equal(fit.fit(unscaled.app).scale,1);
assert.equal(fit.fit({classList:{contains:()=>false}}),null);
const html=read('index.html'),css=read('extra-games.css'),sw=read('sw.js');
assert(html.includes('<script src="./screen-fit.js"></script>'));
assert(html.includes('screenFit.fit(app);'));
assert(sw.includes("'./screen-fit.js'"));
assert(css.includes('.job-active > .job-sheet{overflow:hidden'));
assert(css.includes('#app.job-active,#app:has(> .ride){min-height:0}'));
assert(html.includes('data-job="delivery-camera"')||html.includes('delivery-camera'));
console.log('PASS 144 simulated viewport configurations; resizing is idempotent, menus untouched, timer reserved and delivery camera retained.');
