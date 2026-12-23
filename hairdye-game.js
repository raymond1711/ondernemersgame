/* Fictional pigment mixing, section application and timed rinsing, using complete portraits. */
const hairdyeGame=(()=>{
 const colors=[
  {name:'Chocoladebruin',hex:'#53301f',recipe:[2,0,0,1]},
  {name:'Honingblond',hex:'#b58b49',recipe:[1,2,0,0]},
  {name:'Koper',hex:'#a6542b',recipe:[0,1,2,0]},
  {name:'Mahonie',hex:'#753a38',recipe:[1,0,0,2]}
 ];
 const pigments=[['Bruin','#68432e'],['Goud','#c7a355'],['Koper','#bd673b'],['Rood','#9e454b']];
 const names=['Nora','Milan','Sofie','Jesse'],parts=['Links','Boven','Rechts'];
 const variants=[[0,0,2],[1,1,0],[2,2,3],[3,3,1],[0,2,1],[1,3,2],[2,0,1],[3,1,3],[0,1,3],[2,3,0]];
 function start(j){
  const [portrait,base,target]=variants[((j.variant||0)%10+10)%10];
  j.work={portrait,base,target,name:names[portrait],mix:[0,0,0,0],phase:'mix',painted:[false,false,false],wait:3600+((j.variant||0)%3)*600,window:2400,done:false};
 }
 const mixOk=w=>w.mix.every((n,i)=>n===colors[w.target].recipe[i]);
 const allPainted=w=>w.painted.every(Boolean);
 const face=(w,color)=>'--dye-x:'+color*100/3+'%;--dye-y:'+w.portrait*100/3+'%;--dye-color:'+colors[w.target].hex;
 function portrait(w,reference,button){
  const color=reference||allPainted(w)?w.target:w.base;
  return '<div class="dye-portrait '+(reference?'dye-reference':'dye-live')+'" style="'+face(w,color)+'" role="group" aria-label="'+(reference?'Gewenste haarkleur':'Haar van '+w.name)+'"><div class="dye-face"></div>'+
   (!reference&&w.phase==='paint'?parts.map((p,i)=>button('dye-paint:'+i,'<span class="dye-brush '+(w.painted[i]?'painted':'')+'" aria-hidden="true">'+(w.painted[i]?'':'▰')+'</span>',p+' verven','dye-section dye-section-'+i,'')).join(''):'')+'</div>';
 }
 function render(j,button){
  const w=j.work,c=colors[w.target],total=w.mix.reduce((a,b)=>a+b,0);
  let panel='';
  if(w.phase==='mix'){
   panel='<div class="dye-recipe"><strong>Recept</strong><span>'+c.recipe.map((n,i)=>n? n+'× '+pigments[i][0]:'').filter(Boolean).join(' · ')+'</span></div>'+
    '<div class="dye-pigments">'+pigments.map(([name,hex],i)=>button('dye-dose:'+i,'<span class="dye-tube" style="--pigment:'+hex+'"></span><span>'+name+'</span>',name+' toevoegen','dye-pigment',total>=3?'disabled':'')).join('')+'</div>'+
    '<div class="dye-mixbar"><div class="dye-bowl" aria-label="Mengkom '+total+' van 3 porties"><div class="dye-drops">'+w.mix.flatMap((n,i)=>Array.from({length:n},()=>'<i style="background:'+pigments[i][1]+'"></i>')).join('')+'</div><small>'+total+'/3</small></div>'+button('dye-reset','Leegmaken','Mengkom leegmaken','',total?'':'disabled')+button('dye-mix','Mengen','Kleur mengen','primary',total===3?'':'disabled')+'</div>';
  }else if(w.phase==='paint'){
   panel='<div class="dye-mixed" style="--dye-color:'+c.hex+'"><i></i><strong>'+c.name+'</strong><span>Tik op de drie haardelen om de kleur aan te brengen.</span></div>';
  }else if(w.phase==='wait'){
   const duration=w.wait+w.window+1000,elapsed=Math.max(0,Date.now()-w.started);
   panel='<div class="dye-timing"><strong>Inwerktijd</strong><p>Spoel uit wanneer de wijzer in het groene vak staat.</p><div class="dye-timer" style="--good:'+w.wait/duration*100+'%;--late:'+(w.wait+w.window)/duration*100+'%;--duration:'+duration+'ms;--elapsed:-'+Math.min(elapsed,duration)+'ms"><i></i></div></div>'+button('dye-rinse','Uitspoelen','Haar uitspoelen','primary','');
  }else panel='<div class="dye-done"><strong>'+c.name+'</strong><span>De kleur is klaar!</span></div>';
  return '<div class="dye-play"><div class="dye-ticket"><div><strong>'+w.name+'</strong><p>Ik wil graag '+c.name.toLowerCase()+' haar.</p></div><div class="dye-example"><strong>Gewenst</strong>'+portrait(w,true,button)+'</div></div><div class="dye-stage">'+portrait(w,false,button)+'</div><div class="dye-panel">'+panel+'</div></div>';
 }
 function action(j,command,i,now=Date.now()){
  const w=j.work;
  if(w.done)return {};
  if(w.phase==='mix'){
   if(command==='dye-dose'&&Number.isInteger(i)&&i>=0&&i<4&&w.mix.reduce((a,b)=>a+b,0)<3)w.mix[i]++;
   if(command==='dye-reset')w.mix=[0,0,0,0];
   if(command==='dye-mix'){
    if(!mixOk(w))return {note:'Deze kleur klopt niet. Maak de kom leeg en probeer opnieuw.'};
    w.phase='paint';return {note:'Breng het mengsel op het haar aan.'};
   }
  }else if(w.phase==='paint'&&command==='dye-paint'&&Number.isInteger(i)&&i>=0&&i<3){
   w.painted[i]=true;
   if(allPainted(w)){w.phase='wait';w.started=now;return {note:'Laat de kleur inwerken.'};}
  }else if(w.phase==='wait'&&command==='dye-rinse'){
   const elapsed=now-w.started;
   if(elapsed<w.wait)return {note:'Nog even wachten tot de wijzer in het groene vak staat.'};
   if(elapsed>w.wait+w.window)return {lost:true,note:'De kleur heeft te lang ingewerkt.'};
   w.phase='done';w.done=true;return {done:true,note:'De kleur is precies zoals de klant wilde!'};
  }
  return {};
 }
 return {start,render,action,colors,variants};
})();
