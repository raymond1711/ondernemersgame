/* A haircut is five independently cuttable sections; each click removes one length. */
const haircutGame=(()=>{
 const title='Haren knippen';
 const sections=['Linker zijkant','Linksboven','Bovenop','Rechtsboven','Rechter zijkant'];
 const customers=[
  {name:'Milan',color:'#53351e',light:'#91643c',dark:'#392515'},
  {name:'Nora',color:'#38271d',light:'#65432d',dark:'#251911'},
  {name:'Jesse',color:'#30221b',light:'#614737',dark:'#1d1511'},
  {name:'Sofie',color:'#9b5428',light:'#d28c4c',dark:'#6d371a'}
 ];
 const cuts=[
  [1,2,3,2,1],[2,3,2,1,1],[1,1,2,3,2],[2,2,1,2,2],[1,3,3,2,1],
  [2,1,2,1,2],[1,2,2,3,1],[2,3,1,3,2],[1,1,1,2,2],[2,2,3,1,1]
 ];
 const matches=w=>w.lengths.every((n,i)=>n===w.target[i]);
 function start(j){
  const v=(j.variant||0)%cuts.length,stage=j.stage||0;
  const target=cuts[v].slice(),lengths=target.map((n,i)=>Math.min(4,n+1+((v+stage+i)%2)));
  // A few sections may already match, so the player must judge each section.
  if(v%3===1)lengths[(v+stage)%5]=target[(v+stage)%5];
  j.work={customer:customers[(v+stage*2)%customers.length],portrait:(v+stage*2)%customers.length,target,lengths,lastCut:-1,done:false};
 }
 const cssVars=w=>'--portrait-x:'+(w.portrait%2*100)+'%;--portrait-y:'+(Math.floor(w.portrait/2)*100)+'%;--hair:'+w.customer.color+';--hair-light:'+w.customer.light+';--hair-dark:'+w.customer.dark;
 function head(w,reference,button){
  const hair=reference?w.target:w.lengths;
  return '<div class="haircut-head '+(reference?'haircut-reference':'haircut-customer')+'" style="'+cssVars(w)+'" role="group" aria-label="'+(reference?'Voorbeeldkapsel':'Haar van '+w.customer.name)+'"><div class="haircut-face" aria-hidden="true"></div>'+
   hair.map((length,i)=>{
    const part='<span class="haircut-lock" style="--length:'+length+'"></span>'+(reference||w.lastCut!==i?'':'<i class="haircut-clippings" aria-hidden="true"></i>');
    return reference?'<span class="haircut-part part-'+i+'" aria-hidden="true">'+part+'</span>':button('haircut-snip:'+i,part,sections[i]+' knippen, lengte '+length,'haircut-part part-'+i+(w.lastCut===i?' snipped':''),' '+(w.done||length===0?'disabled':''));
   }).join('')+'</div>';
 }
 function render(j,button){
  const w=j.work;
  return '<div class="haircut-play"><div class="haircut-ticket"><div><strong>'+w.customer.name+'</strong><p>'+(w.done?'Mijn kapsel is precies goed!':'Knip mijn haar zoals op de voorbeeldfoto.')+'</p><small>Tik op een haarlok om één stukje af te knippen.</small></div><div class="haircut-example"><strong>Voorbeeld</strong>'+head(w,true,button)+'</div></div>'+
   '<div class="haircut-stage">'+head(w,false,button)+'</div>'+
   '<div class="haircut-actions">'+button('haircut-check',w.done?'Kapsel klaar ✓':'Kapsel controleren','Kapsel controleren','primary',w.done?'disabled':'')+'</div></div>';
 }
 function action(j,command,i){
  const w=j.work;
  if(w.done)return {};
  if(command==='haircut-snip'&&Number.isInteger(i)&&i>=0&&i<sections.length&&w.lengths[i]>0){
   w.lengths[i]--;w.lastCut=i;
   if(w.lengths[i]<w.target[i])return {lost:true,note:'Je hebt een haarlok te kort geknipt. De klant is niet tevreden.'};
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
