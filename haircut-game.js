/* Each cutting pass trims the left, right and crown before revealing a new, fully illustrated haircut. */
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
 const matches=w=>w.length===w.target&&!w.trimmed.some(Boolean);
 function start(j){
  const v=(j.variant||0)%cuts.length,stage=j.stage||0;
  const [portrait,target]=cuts[v];
  j.work={customer:customers[portrait],portrait,target,length:0,trimmed:[false,false,false],lastCut:-1,done:false,pass:0,stage};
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
  return '<div class="haircut-play"><div class="haircut-ticket"><div><strong>'+w.customer.name+'</strong><p>'+(w.done?'Precies wat ik wilde!':'Ik wil graag: '+w.customer.styles[w.target].toLowerCase()+'.')+'</p><small>Knip links, boven en rechts. Vergelijk na elke knipronde het resultaat met de foto.</small></div><div class="haircut-example"><strong>Gewenst</strong>'+head(w,true,button)+'</div></div>'+
   '<div class="haircut-stage">'+head(w,false,button)+'</div>'+
   '<div class="haircut-actions">'+button('haircut-check',w.done?'Kapsel klaar ✓':'Kapsel controleren','Kapsel controleren','primary',w.done?'disabled':'')+'</div></div>';
 }
 function action(j,command,i){
  const w=j.work;
  if(w.done)return {};
  if(command==='haircut-snip'&&Number.isInteger(i)&&i>=0&&i<sections.length&&!w.trimmed[i]){
   if(w.length>=w.target)return {lost:true,note:'Je hebt meer haar afgeknipt dan de klant wilde.'};
   w.trimmed[i]=true;w.lastCut=i;
   if(w.trimmed.every(Boolean)){w.length++;w.pass++;w.trimmed.fill(false);}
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
