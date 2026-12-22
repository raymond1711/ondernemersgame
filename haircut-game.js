/* Variable cutting passes reveal the existing fully illustrated haircut progression. */
const haircutGame=(()=>{
 const title='Haren knippen';
 const sections=['Links','Boven','Rechts'];
 const customers=[
  {name:'Nora',color:'#70442b',styles:['Lang haar','Lange bob','Bob op kinlengte','Korte bob']},
  {name:'Milan',color:'#39291e',styles:['Uitgegroeid','Halflange coupe','Korte zijscheiding','Korte coupe']},
  {name:'Sofie',color:'#7a3826',styles:['Lange krullen','Halflange krullen','Krullende bob','Korte krullen']},
  {name:'Jesse',color:'#9b723f',styles:['Lang haar','Halflange coupe','Korte kuif','Korte coupe']}
 ];
 const cuts=[[0,1],[1,2],[2,3],[3,2],[0,3],[1,1],[2,2],[3,3],[0,2],[2,1]];
 // Each section tracks its own actual length (higher sprite stage = shorter hair).
 // Ensure a genuinely uneven starting haircut rather than randomly declaring cuts invalid.
 function makeLengths(target){
  const lengths=sections.map(()=>Math.floor(Math.random()*(target+1)));
  if(lengths.every(n=>n===lengths[0])){
   const i=Math.floor(Math.random()*sections.length);
   lengths[i]=(lengths[i]+1)%(target+1);
  }
  return lengths;
 }
 const matches=w=>w.lengths.every(n=>n===w.target);
 const instruction=w=>w.done?'':matches(w)?'Vergelijk het resultaat met de foto.':'Knip de delen die nog te lang zijn, in je eigen volgorde.';
 function start(j){
  const v=(j.variant||0)%cuts.length,stage=j.stage||0;
  const [portrait,target]=cuts[v];
  j.work={customer:customers[portrait],portrait,target,lengths:makeLengths(target),lastCut:-1,done:false,stage};
 }
 const faceStyle=(w,length)=>'--portrait-x:'+(length*100/3)+'%;--portrait-y:'+(w.portrait*100/3)+'%;--hair:'+w.customer.color;
 function head(w,reference,button){
  const lengths=reference?[w.target,w.target,w.target]:w.lengths;
  const length=lengths[1];
  const label=reference?'Voorbeeldkapsel: '+w.customer.styles[w.target]:'Haar van '+w.customer.name;
  // The middle portrait is the base; feathered side layers come from the same
  // exact illustrated customer at that side's independent haircut stage.
  const sides=[0,2].filter(i=>lengths[i]!==length).map(i=>'<div class="haircut-face haircut-side side-'+i+'" style="'+faceStyle(w,lengths[i])+'" aria-hidden="true"></div>').join('');
  return '<div class="haircut-head '+(reference?'haircut-reference':'haircut-customer')+' portrait-'+w.portrait+' length-'+length+'" style="'+faceStyle(w,length)+'" role="group" aria-label="'+label+'"><div class="haircut-face" aria-hidden="true"></div>'+sides+
   (reference?'':sections.map((name,i)=>{
    const correct=lengths[i]===w.target;
    const part='<span class="haircut-marker" aria-hidden="true">'+(correct?'✓':'✂')+'</span>'+(w.lastCut===i?'<i class="haircut-clippings" aria-hidden="true"></i>':'');
    return button('haircut-snip:'+i,part,name+' knippen — '+(correct?'op lengte':'nog te lang'),'haircut-part part-'+i+' section-length-'+lengths[i]+(correct?' trimmed':'')+(w.lastCut===i?' snipped':''),' '+(w.done?'disabled':''));
   }).join(''))+'</div>';
 }
 function render(j,button){
  const w=j.work;
  return '<div class="haircut-play"><div class="haircut-ticket"><div><strong>'+w.customer.name+'</strong><p>'+(w.done?'Precies wat ik wilde!':'Ik wil graag: '+w.customer.styles[w.target].toLowerCase()+'.')+'</p><small>'+instruction(w)+'</small></div><div class="haircut-example"><strong>Gewenst</strong>'+head(w,true,button)+'</div></div>'+
   '<div class="haircut-stage">'+head(w,false,button)+'</div>'+
   '<div class="haircut-actions">'+button('haircut-check',w.done?'Kapsel klaar ✓':'Kapsel controleren','Kapsel controleren','primary',w.done?'disabled':'')+'</div></div>';
 }
 function action(j,command,i){
  const w=j.work;
  if(w.done)return {};
  if(command==='haircut-snip'&&Number.isInteger(i)&&i>=0&&i<sections.length){
   if(w.lengths[i]>=w.target)return {lost:true,note:'Je hebt een deel dat al op lengte was te kort geknipt.'};
   w.lengths[i]++;w.lastCut=i;
   return {};
  }
  if(command==='haircut-check'){
   if(!matches(w))return {note:'Vergelijk het kapsel nog eens met de voorbeeldfoto.'};
   w.done=true;w.lastCut=-1;return {done:true,note:'Het kapsel klopt precies! De klant is tevreden.'};
  }
  return {};
 }
 return {title,start,render,action,matches};
})();
