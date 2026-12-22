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
 // Random combinations of one, two or three sections, without repeated passes per customer.
 function makePasses(target){
  const pool=[1,2,4,3,5,6,7],passes=[];
  for(let n=0;n<target;n++){
   const choices=pool.filter(mask=>!passes.includes(mask));
   passes.push(choices[Math.floor(Math.random()*choices.length)]);
  }
  return passes;
 }
 const required=(w,i)=>Boolean((w.passes[w.pass]||0)&(1<<i));
 const instruction=w=>w.done?'':w.length===w.target?'Vergelijk het resultaat met de foto.':('Nu knippen: '+sections.filter((_,i)=>required(w,i)).map(s=>s.toLowerCase()).join(' · ')+'.');
 const matches=w=>w.length===w.target&&!w.trimmed.some(Boolean);
 function start(j){
  const v=(j.variant||0)%cuts.length,stage=j.stage||0;
  const [portrait,target]=cuts[v];
  j.work={customer:customers[portrait],portrait,target,length:0,trimmed:[false,false,false],lastCut:-1,done:false,pass:0,passes:makePasses(target),stage};
 }
 function head(w,reference,button){
  const length=reference?w.target:w.length;
  const style='--portrait-x:'+(length*100/3)+'%;--portrait-y:'+(w.portrait*100/3)+'%;--hair:'+w.customer.color;
  const label=reference?'Voorbeeldkapsel: '+w.customer.styles[w.target]:'Haar van '+w.customer.name;
  return '<div class="haircut-head '+(reference?'haircut-reference':'haircut-customer')+' portrait-'+w.portrait+' length-'+length+'" style="'+style+'" role="group" aria-label="'+label+'"><div class="haircut-face" aria-hidden="true"></div>'+
   (reference?'':sections.map((name,i)=>{
    const cut=w.trimmed[i];
    const part='<span class="haircut-marker" aria-hidden="true">'+(cut?'✓':'✂')+'</span>'+(w.lastCut===i?'<i class="haircut-clippings" aria-hidden="true"></i>':'');
    return button('haircut-snip:'+i,part,name+' knippen','haircut-part part-'+i+(cut?' trimmed':'')+(w.lastCut===i?' snipped':''),' '+(w.done||cut?'disabled':''));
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
  if(command==='haircut-snip'&&Number.isInteger(i)&&i>=0&&i<sections.length&&!w.trimmed[i]){
   if(w.length>=w.target)return {lost:true,note:'Je hebt meer haar afgeknipt dan de klant wilde.'};
   if(!required(w,i))return {lost:true,note:'Dit deel was al op lengte. Je hebt te veel haar afgeknipt.'};
   w.trimmed[i]=true;w.lastCut=i;
   if(w.trimmed.every((cut,n)=>!required(w,n)||cut)){w.length++;w.pass++;w.trimmed.fill(false);}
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
