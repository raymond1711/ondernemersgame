/* Business-specific dining rooms share the original six-table service mechanic. */
const serveVariants=(()=>{
 const cafeDishes=['Soep','Pasta','Salade','Tosti','Pannenkoek','Appeltaart','Burger','Wrap','Croissant','Nuggets'];
 const rooms=[
  {id:'cafe',name:'Café',art:'cafe-six-tables.webp',tables:[[28,40],[72,40],[28,62],[72,62],[28,85],[72,85]],home:[50,34],aisle:50,approach:[40,60]},
  {id:'restaurant',name:'Restaurant',art:'serve-restaurant-room.webp',tables:[[27.5,40.5],[71.5,40.5],[27.5,62.5],[71.5,62.5],[27.5,84.5],[71.5,84.5]],home:[50,32],aisle:50,approach:[40,60]},
  {id:'pizza',name:'Pizzeria',art:'serve-pizza-room.webp',tables:[[27.5,40.5],[71.5,40.5],[27.5,62.5],[71.5,62.5],[27.5,84.5],[71.5,84.5]],home:[50,32],aisle:50,approach:[40,60]}
 ];
 const choices=rooms.map(({id,name})=>({id,name}));
 const get=id=>rooms.find(r=>r.id===id)||rooms[0];
 const art=id=>'./'+get(id).art;
 const pick=()=>choices[Math.floor(Math.random()*choices.length)].id;
 const forAssignment=(business,place)=>choices.some(r=>r.id===business)?business:place===4?'restaurant':place===1?'cafe':'cafe';
 const assets=rooms.map(r=>r.art);
 const levels=[[0,2,1,4],[3,0,5,2],[1,4,3,0],[5,2,4,1],[2,5,0,3],[4,3,0,2],[1,5,3,4],[2,0,4,5],[3,1,5,0],[4,5,2,1]];
 function prepare(id,variant,stage){
  const room=get(id),v=variant%levels.length;
  const menu=room.id==='cafe'?cafeDishes.filter((_,i)=>i<4||((i-4+v+stage)%6)<3):orderVariants.get(room.id).menu;
  const tables=[...levels[v],(v+4)%menu.length,(v+6)%menu.length].map((dish,i)=>menu[(dish+i*stage)%menu.length]);
  return {serveShop:room.id,tables,tray:[...menu],served:0,done:new Set(),selected:null,workerXY:[...room.home],walking:false,servePriority:stage?v%tables.length:null};
 }
 function path(id,index){
  const r=get(id),[x,y]=r.tables[index];
  return [[r.aisle,y],[r.approach[x<r.aisle?0:1],y],[r.aisle,y],[...r.home]];
 }
 const picture=(name,foodPictures)=>orderVariants.picture(name,foodPictures);
 const item=(name,foodPictures)=>'<img class="item-art" src="'+picture(name,foodPictures)+'" alt="" draggable="false">';
 return {choices,get,pick,forAssignment,art,assets,prepare,path,picture,item};
})();
