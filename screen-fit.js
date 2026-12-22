/* Keep every active game in its own viewport. Menus and dialogs remain scrollable. */
const screenFit=(()=>{
 const px=n=>Math.max(0,Math.ceil(n))+'px';
 const fitScale=(width,height,availableWidth,availableHeight)=>Math.min(1,availableWidth/Math.max(1,width),availableHeight/Math.max(1,height));
 function reset(sheet){
  for(const name of ['top','bottom','left','right','width','height','transform','transformOrigin'])sheet.style[name]='';
  sheet.scrollTop=0;sheet.scrollLeft=0;
 }
 function fit(app){
  if(!app.classList.contains('job-active'))return null;
  const sheet=app.querySelector(':scope > .job-sheet');
  if(!sheet)return null;
  reset(sheet);
  const a=app.getBoundingClientRect(),original=sheet.getBoundingClientRect();
  const header=app.querySelector(':scope > .job-header'),clock=app.querySelector(':scope > .clock-dock');
  const top=Math.max(original.top-a.top,header?header.getBoundingClientRect().bottom-a.top+4:0);
  const bottom=Math.min(original.bottom-a.top,clock?clock.getBoundingClientRect().top-a.top-5:a.height-5);
  const availableHeight=Math.max(1,Math.floor(bottom-top));
  const availableWidth=Math.max(1,Math.floor(original.width));
  // Preserve the established flex layouts for games which already fit naturally.
  sheet.style.top=px(top);sheet.style.bottom='auto';
  sheet.style.height=px(availableHeight);
  sheet.style.width=px(availableWidth);sheet.style.left=px((a.width-availableWidth)/2);sheet.style.right='auto';
  let width=availableWidth,height=availableHeight;
  // Grow the logical play surface before scaling; never simply clip hidden buttons.
  // Some flex layouts need another layout pass when their minimum content grows.
  for(let n=0;n<6;n++){
   const box=sheet.getBoundingClientRect();
   const borderY=sheet.offsetHeight-sheet.clientHeight,borderX=sheet.offsetWidth-sheet.clientWidth;
   let neededH=Math.max(height,sheet.scrollHeight+borderY),neededW=Math.max(width,sheet.scrollWidth+borderX);
   for(const node of sheet.children){
    const r=node.getBoundingClientRect();
    neededH=Math.max(neededH,Math.ceil(r.bottom-box.top)+borderY);
    neededW=Math.max(neededW,Math.ceil(r.right-box.left)+borderX);
   }
   if(neededH<=height+1&&neededW<=width+1)break;
   height=Math.ceil(neededH);width=Math.ceil(neededW);
   sheet.style.height=px(height);sheet.style.width=px(width);
  }
  const scale=fitScale(width,height,availableWidth,availableHeight);
  sheet.style.left=((a.width-width)/2)+'px';
  sheet.style.transformOrigin='top center';
  sheet.style.transform=scale<1?'scale('+scale+')':'';
  sheet.scrollTop=0;sheet.scrollLeft=0;
  return {scale,width,height,availableWidth,availableHeight};
 }
 function install(app){
  if(!app)return;
  let queued=false;
  const update=()=>{queued=false;fit(app)};
  const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
  // Every render replaces the sheet. No timer/progress-bar subtree mutations are observed.
  new MutationObserver(schedule).observe(app,{childList:true});
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(schedule).observe(app);
  window.addEventListener('resize',schedule,{passive:true});
  window.visualViewport?.addEventListener('resize',schedule,{passive:true});
  app.addEventListener('load',event=>{if(event.target.tagName==='IMG')schedule()},true);
  document.fonts?.ready?.then(schedule);
  schedule();
 }
 return {fit,fitScale,install};
})();
if(typeof document!=='undefined')screenFit.install(document.querySelector('#app'));
