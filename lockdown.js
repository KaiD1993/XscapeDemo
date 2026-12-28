/* Chicago State Prison • Block C. Coordinates in metres, north = -Z. */
(function(g){
'use strict';
g.XSCAPE_LEVELS.splice(2,0,{title:'LOCKDOWN',setting:'CHICAGO STATE PRISON / BLOCK C',theme:'prison',type:'stairs3d',lockdown:true,music:'stairwell',costume:'prison',solids:[],fighters:[],pickups:[],cdGoal:0,need:0,canFight:true,
 goal:'Find a way out of Block C without being caught.',
 tip:'WASD  Move    ·    Click or drag  Look around\nE  Use    ·    C  Sneak    ·    F1  Controls'});
for(const m of g.XSCAPE_MASTERS)if(m.level>=2)m.level++;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const steel=[.28,.37,.43],edge=[.55,.65,.67],black=[.077,.109,.14],wall=[.52,.56,.58],blue=[.15,.32,.38],gold=[.92,.62,.18],red=[.78,.17,.1],mint=[.25,1,.69],paper=[.83,.82,.7];
const boxes=[],blocks=[],overhead=[],labels=[],pipes=[],items=[];
const north=-14,south=22,mid=4,depth=south-north,exitZ=south-.57;
function box(x,y,z,w,h,d,color,mat=2){return {x:x-w/2,y,z:z-d/2,w,h,d,color,mat}}
function build(...args){const b=box(...args);boxes.push(b);return b}
function solid(...args){blocks.push(build(...args))}
function pipe(a,b,r,c=edge){pipes.push([a,b,r,c])}
function sign(x,y,z,w,i,side=1){labels.push({origin:[x,y,z],right:[side,0,0],type:i,w,h:w/7})}
function item(name,x,y,z){items.push({name,x,y,z})}
function desk(x,y,z){
 solid(x,y,z,2.7,.87,1.04,steel);
 build(x,y+.87,z,2.8,.075,1.12,edge);
 for(const s of [-1,1])for(let i=0;i<3;i++){
  build(x+s*.95,y+.05+i*.27,z+.53,.63,.24,.035,blue);
  build(x+s*.95,y+.19+i*.27,z+.566,.22,.035,.05,edge)
 }
 build(x+.78,y+.95,z-.22,.74,.58,.48,black);
 build(x+.78,y+1.03,z+.03,.61,.43,.024,blue,0);
 for(let i=0;i<6;i++)build(x+.69,y+1.08+i*.055,z+.046,.18+.18*Math.sin(i)**2,.012,.008,mint,3);
 build(x+.79,y+.95,z+.3,.56,.034,.18,black);
 for(let i=0;i<5;i++)build(x-.73,y+.95+i*.012,z-.1+i*.012,.39,.01,.46,paper,4);
 pipe([x-1.1,y+.95,z-.39],[x-1.1,y+1.6,z-.39],.035);
 build(x-1,y+1.58,z-.39,.5,.13,.28,blue);build(x-1,y+1.55,z-.39,.46,.03,.24,[1,.86,.54],3)
}
function cart(x,z){
 solid(x,.16,z,1.22,.93,.84,blue,4);
 for(const y of [.15,.98,1.1])build(x,y,z,1.32,.055,.92,edge);
 for(const s of [-1,1])for(const t of [-1,1]){
  const a=x+s*.55,b=z+t*.39;pipe([a,0,b],[a,1.15,b],.025);
  pipe([a-.055,.09,b],[a+.055,.09,b],.093,black)
 }
 for(let i=0;i<3;i++)build(x+.27,1.15+i*.067,z,.53,.065,.63,i===1?edge:paper,4)
}
build(0,-.2,mid,18,.2,depth,wall,1);build(0,9.52,mid,18,.16,depth,steel,1);
for(const s of [-1,1]){
 build(s*9,0,mid,.2,9.6,depth,wall,1);
 if(s<0)build(0,0,north,18,9.6,.18,wall,1);
 else{build(-5.3,0,south,7.4,9.6,.18,wall,1);build(5.3,0,south,7.4,9.6,.18,wall,1);build(0,3,south,3.2,6.6,.18,wall,1);}
 for(let j=0;j<3;j++){
  const y=3.2*j;
  if(j)overhead.push(build(s*6.55,y-.18,mid,4.9,.18,depth,steel,1));
  for(let z=-12;z<=20;z+=4){
   const open=!j&&(z===8||z===0||z===-8||z===16);
   solid(7.5*s,y,z-2,3,3.2,.14,wall,1);
   for(let i=-9;i<=9;i++)if(!open||Math.abs(i)>3)build(6*s,y,z+i*.204,.055,2.63,.055,steel);
   for(const t of [-1,1]){
    for(const h of [.12,1.04,2.46])build(6*s,y+h,z+t*1.29,.103,.08,1.22,edge);
    if(!j)blocks.push(box(6*s,0,z+t*(open?1.32:1),.14,3,open?1.32:2,steel))
   }
   if(!open)build(6*s,y+1,z,.1,.19,1.5,steel);
   build(6*s,y+2.6,z,.19,.56,4,blue);
   build(7.45*s,y+.42,z-1.32,2.18,.15,.86,steel);
   build(7.45*s,y+.57,z-1.32,2.15,.16,.84,edge,4);
   build(8.15*s,y+.73,z-1.32,.53,.13,.78,paper,4);
   if(!j)blocks.push(box(7.45*s,0,z-1.32,2.2,.75,.9,steel));
   build(8.86*s,y+1.71,z,.1,.72,1.16,black);
   build(8.79*s,y+1.76,z,.06,.6,1.06,[.23,.4,.59],3);
   for(let i=-2;i<=2;i++)build(8.73*s,y+1.72,z+i*.19,.07,.68,.045,steel);
   build(5.89*s,y+2.72,z,.07,.23,.54,black);
   build(5.84*s,y+2.8,z,.04,.055,.32,gold,3);
   if(j&&(j!==1||z>=-4)){
    build(s*4.12,y,z-2,.09,1.04,.09,edge);
    for(const h of [.48,1])build(s*4.12,y+h,z,.075,.075,4,edge)
   }
  }
 }
 for(const x of [2.4,2.73,3.05])pipe([x*s,9.16,-14],[x*s,9.16,south],.105,x===2.4?red:steel);
 for(let z=-12;z<=20;z+=4){
  build(5.88*s,0,z-2,.27,9.5,.28,steel);
  build(s*4.14,2.94,z,.08,.08,3.99,gold);
  build(s*4.14,.005,z,.075,.009,3.95,gold);
  build(5.72*s,2.27,z-2,.22,.24,.25,[1,.12,.04],3);
  build(5.75*s,2.73,z,.32,.09,1.52,black);
  build(5.74*s,2.69,z,.33,.06,1.39,[.73,.86,.96],3)
 }
}
for(let z=-12;z<=20;z+=4){
 build(0,8.85,z,12,.28,.22,steel);build(0,8.72,z,3,.14,.56,black);build(0,8.69,z,2.86,.04,.46,[.74,.86,1],3)
}
for(let i=0;i<20;i++){
 const h=(i+1)*.16,z=1.8-i*.4;
 overhead.push(build(0,h-.13,z,2.8,.13,.4,steel,1));build(0,h,z+.17,2.8,.014,.052,gold)
}
overhead.push(build(0,3,-10,8.21,.2,8,steel,1));
// Open risers with side stringers; the space below the upper flight is usable cover.
for(const side of [-1,1])pipe([side*1.31,.06,2],[side*1.31,3.05,-6],.085,steel);
for(const s of [-1,1]){
 pipe([1.37*s,1.06,2],[1.37*s,4.26,-6],.048);
 for(let i=0;i<=10;i++)build(1.37*s,i*.32,2-i*.8,.065,1.06,.065,edge);
 build(2.76*s,3.2,-6,2.71,1,.1,blue);
 build(2.76*s,4.2,-6,2.71,.075,.12,edge);
 solid(2.35*s,3.2,-8,2.7,1,.12,blue);
 build(2.35*s,5.72,-8,2.7,.62,.14,blue);
 for(let i=0;i<4;i++)build(s*(1+i*.9),4.2,-8,.055,1.55,.06,edge);
 solid(3.71*s,3.2,-11,.14,3.15,6,blue);
 build(s*1.02,3.2,-8,.13,2.55,.22,edge)
}
build(0,6.32,-11,7.6,.13,6,steel);build(0,5.72,-8,2,.61,.15,blue);
sign(0,6,-7.9,2,4);sign(0,7.63,-13.87,6,13);
desk(0,3.2,-11.6);desk(-4,0,7);cart(-4,3);cart(3.3,6);cart(3,-3);cart(-3,-8);
item('KEYCARD',-4,.96,7.26);item('KEYCARD',-7.45,.74,-1.32);item('KEYCARD',3.3,1.39,18.12);item('COIN',-4.9,.96,7.23);item('FLASHLIGHT',-4.25,1.19,3);
item('BATTERY',3.6,1.37,6);item('CAN',3,1.16,6);item('BOTTLE',2.7,1.16,-3);item('CUP',-3.28,1.16,-8);
item('BOTTLE',-.86,4.22,-11.35);item('GENERATOR',0,4.18,-11.25);
for(const s of [-1,1]){
 if(s<0)build(0,0,-13.84,3.2,2.94,.18,black);
 for(const t of [-1,1]){
  build(t*1.54,0,(s<0?-13.68:21.68),.17,3,.26,steel);
  if(s<0){
   build(t*.73,0,s*13.7,1.41,2.74,.1,blue);
   build(t*.73,1.54,s*13.61,.91,.66,.08,black);
   for(let i=-2;i<=2;i++)build(t*.73+i*.16,1.54,s*13.55,.04,.66,.05,edge);
   build(t*.73,1.05,s*13.56,1.19,.1,.1,edge)
  }
 }
 sign(0,3.12,(s<0?-13.54:21.54),3.6,s>0?3:2,-s)
}
item('MAINTENANCE',0,1.3,exitZ);
// An actual lit access corridor remains visible beyond the lifted shutter.
build(0,-.16,25,3.2,.16,6.3,steel,1);build(0,3.1,25,3.2,.16,6.3,steel,1);
for(const side of [-1,1])build(side*1.6,0,25,.15,3.1,6.3,wall,1);
build(0,0,28.1,3.2,3.1,.15,blue,1);build(0,2.88,24.4,1.2,.05,.35,[.7,.93,.69],3);
for(let i=0;i<2;i++){build(-.9,0,24.5+i*1.6,.7,1.3,.8,paper,4);build(-.9,.46,24.94+i*1.6,.4,.45,.03,black);}

// Extra search area: equipment and tall storage cabinets break up sight lines.
cart(3.3,18);cart(-4,16);
for(const [x,z] of [[-2.7,13.9],[2.6,11.9],[3.6,-10.6],[-3.8,-12.1]]){
 solid(x,0,z,1.6,1.96,.82,blue,4);
 for(const a of [-.4,.4]){build(x+a,.1,z+.43,.76,1.77,.035,steel);build(x+a,.95,z+.47,.09,.16,.04,edge);for(let n=0;n<3;n++)build(x+a,1.53+n*.075,z+.455,.47,.02,.025,black)}
}
// Double return pipes, stanchions and ceiling hangers on the walkways.
for(const side of [-1,1]){
 for(const z of [-10,-6,-2,2,6,10,14,18]){
  const x=side*5.73;
  build(x,0,z,.33,.32,.49,black);build(x,.32,z,.29,.12,.43,edge);
  for(const h of [2.91,6.11]){
   pipe([x,h-.94,z],[side*4.18,h,z],.068,steel);
   build(side*4.12,h,z,.19,.26,.23,black)
  }
  for(const h of [3.2,6.4]){
   build(side*5.91,h+1.06,z+.69,.21,.23,.32,black);
   build(side*5.79,h+1.11,z+.7,.04,.055,.15,gold)
  }
 }
 for(const z of [-12,-8,-4,0,4,8,12,16,20]){
  for(const h of [3.2,6.4])if(h!==3.2||z>=-4)for(let i=-3;i<=3;i++)
   build(4.12*side,h,z+i*.49,.04,1,.04,steel);
  build(5.89*side,.91,z+.81,.15,.25,.24,black);
  build(5.8*side,1.04,z+.81,.04,.04,.11,gold);
  for(const dx of [-.9,.9])pipe([dx,8.85,z],[dx,9.52,z],.033)
 }
}
// Insulated generator, heat vents, gauges and conduit inside Control.
for(const side of [-1,1]){
 const x=side*2.52;
 solid(x,3.2,-13.25,1.62,2.38,1.12,steel);
 build(x,3.39,-12.67,1.4,1.98,.05,blue);
 for(let i=0;i<9;i++)build(x,3.6+i*.074,-12.63,1.16,.042,.04,black);
 for(const d of [-.36,0,.36]){
  pipe([x+d,4.91,-12.63],[x+d,4.91,-12.55],.15,black);
  pipe([x+d,4.91,-12.55],[x+d,4.91,-12.54],.116,paper);
  pipe([x+d,4.91,-12.53],[x+d+.05,4.99,-12.53],.013,red);
  pipe([x+d,5.57,-13.1],[x+d,6.34,-13.1],.075,edge)
 }
 build(x,4.49,-12.63,1.14,.075,.05,gold);
}
sign(0,5.1,-13.84,2.42,3);
// Card reader and sliding security panels share the doorway collision below.
build(1.19,4.24,-7.87,.26,.38,.14,black);
build(1.19,4.29,-7.78,.19,.05,.04,edge);
const up=[0,1,0],front=[0,0,1];
function prop(m,name,o,a=up){
 const pos=h=>o.map((v,i)=>v+h*a[i]);
 const tube=(lo,hi,r,c,d=r,mat=2)=>m.limb(pos(lo),pos(hi),r,d,c,mat,12);
 if(name==='WIRE'||name==='SPOON'||name==='SPANNER'){
  const end=pos(.18);m.limb(pos(-.08),end,name==='WIRE'?.009:.016,name==='WIRE'?.009:.016,edge,2,8);
  if(name==='SPOON')m.oval(pos(.21),[[1,0,0],[0,1,0],[0,0,1]],[.035,.055,.01],edge);
  else m.limb(end,[end[0]+.065,end[1]+.025,end[2]],.012,.012,edge,2,8);
 }else if(name==='BATTERY'){
tube(0,.1,.036,black);tube(.08,.13,.036,gold)}
 else if(name==='FLASHLIGHT'){
  tube(-.1,.12,.038,black);for(let i=0;i<6;i++)tube(-.09+i*.022,-.084+i*.022,.04,steel);
  tube(.1,.16,.04,steel,.069);tube(.16,.21,.069,black);tube(.2,.21,.071,gold);tube(.21,.214,.06,paper,.06,3)
 }else if(name==='BOTTLE'){
  tube(0,.19,.05,[.08,.44,.28]);tube(.19,.235,.05,blue,.022);tube(.235,.32,.022,blue);tube(.31,.33,.026,gold);tube(.05,.14,.051,paper)
 }else if(name==='CAN'||name==='CUP'){
  tube(0,.15,.054,name==='CAN'?red:edge);tube(.14,.155,.056,edge);tube(.04,.062,.056,gold);
  if(name==='CUP')tube(.155,.157,.046,black)
 }else if(name==='COIN')tube(0,.013,.047,gold);
 else if(name==='KEYCARD'){
  m.cub(box(...o,.32,.021,.2,paper));m.cub(box(...pos(.022),.32,.004,.055,blue));m.cub(box(o[0]-.1,o[1]+.022,o[2]+.06,.062,.006,.04,gold))
 }
}
function fixed(m){
 for(const b of boxes)m.cub(b);
 for(const l of labels)m.label(l);
 for(const [a,b,r,c] of pipes)m.limb(a,b,r,r,c,2,8)
}

const inside=(b,x,y,z,r=0)=>x>b.x-r&&x<b.x+b.w+r&&z>b.z-r&&z<b.z+b.d+r&&y>=b.y&&y<b.y+b.h;
// Separate ground and upper surfaces so the deck is not an invisible wall below.
const stairHeight=z=>clamp((2-z)*.4,0,3.2);
function floor(x,z,previous=0){
 const stairs=Math.abs(x)<1.4&&z>=-6&&z<2,upper=z<-6&&Math.abs(x)<4.1||Math.abs(x)>=4.1;
 if(previous>2.95&&upper)return 3.2;
 if(stairs&&Math.abs(stairHeight(z)-previous)<.18)return stairHeight(z);
 if(previous>0.12&&previous<3.19&&stairs)return stairHeight(z);
 return 0
}
function free(x,z,y,r=.29,height=1.72){
 if(Math.abs(x)>8.55||z<north+.66||z>south-.66)return false;
 const next=floor(x,z,y);
 if(Math.abs(next-y)>.12)return false;
 if(y>.01&&y<2.95&&Math.abs(x)>1.07)return false;
 if(y>3&&z>=-6&&Math.abs(x)>1.07&&Math.abs(x)<4.38)return false;
 if(y>3&&Math.abs(x)>5.65)return false;
 // Ground access underneath the open stairs, limited by actual headroom.
 if(next<.12&&Math.abs(x)<1.4+r&&z<2&&z>-6&&stairHeight(z)>.2){
  if(stairHeight(z+r)-.17<height)return false
 }
 if(next<.12&&Math.abs(x)>1.04&&Math.abs(x)<1.4+r&&z<2&&z>-6&&stairHeight(z+r)-.17<height)return false;
 return !blocks.some(b=>inside(b,x,next+.36,z,r))
}
function sight(a,b){
 const n=Math.ceil(Math.hypot(dist(a,b),a.y-b.y)*6);
 for(let i=1;i<n;i++){
  const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t;
  if(y<0||blocks.some(o=>inside(o,x,y,z))||overhead.some(o=>inside(o,x,y,z)))return false
 }
 return true
}
const motionWorld={
 bounds:(x,z)=>z>south-.66?Math.abs(x)<1.25&&z<27.7:Math.abs(x)<8.55&&z>north+.66,
 solids:e=>[...blocks,...overhead,...(!e.hasCard?[box(0,3.2,-8,2,2.52,.12,blue)]:[])],
 support(x,z,maxY){
  let h=0;
  for(const b of [...blocks,...overhead])if(x>b.x-.255&&x<b.x+b.w+.255&&z>b.z-.255&&z<b.z+b.d+.255&&b.y+b.h<=maxY+.01)h=Math.max(h,b.y+b.h);
  if(Math.abs(x)<1.36&&z>=-6&&z<2&&stairHeight(z)<=maxY+.01)h=Math.max(h,stairHeight(z));
  return h<=maxY+.01?h:null;
 },
 rail(x,y,z,height){
  if(y+height>3.2&&y<4.27&&z>-5.9&&Math.abs(Math.abs(x)-4.12)<.26)return true;
  if(z>-6&&z<2&&Math.abs(Math.abs(x)-1.37)<.25){const h=stairHeight(z);if(y<h+1.08&&y+height>h)return true}
  return false
 }
};
// Navigation grid used only when the target changes or cover blocks a direct walk.
function path(a,b){
 const base={x:Math.round(a.x*2)/2,z:Math.round(a.z*2)/2},root={x:a.x,z:a.z},cells=[],seen=new Set();
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  const c={x:base.x+i*.5,z:base.z+j*.5,from:root},n=Math.max(1,Math.ceil(dist(a,c)*70));
  if(!free(c.x,c.z,a.y,.36))continue;
  let ok=true;for(let k=1;k<=n;k++)if(!free(a.x+(c.x-a.x)*k/n,a.z+(c.z-a.z)*k/n,a.y,.32)){ok=false;break}
  if(ok){cells.push(c);seen.add(c.x*100+c.z)}
 }
 cells.sort((u,v)=>dist(a,u)-dist(a,v));if(!cells.length)return [];
 let best=cells[0];
 for(const c of cells){
  if(dist(c,b)<dist(best,b))best=c;
  if(dist(c,b)<.39)break;
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=c.x+u*.5,z=c.z+v*.5,id=x*100+z;
   if(seen.has(id))continue;seen.add(id);
   if(Math.abs(x)>5.5||(!a.y&&Math.abs(x)<1.76&&z<2.5&&z>-3.3)||!free(x,z,a.y,.38))continue;
   cells.push({x,z,from:c})
  }
 }
 const route=[];
 while(best.from){route.unshift(best);best=best.from}
 return route
}
const routes=[[[2,1],[2,8],[5,9],[5,19],[-5,19],[-5,10],[-2,5],[-5,-2],[-5,-11],[-1,-12],[2,-9],[2,1]],[[2.3,-7],[4.9,-7],[4.9,19],[4.9,-7],[-4.9,-7],[-4.9,19],[-4.9,-7]],
 ...[-1,1].map(s=>[[5*s,-13.22],[5*s,-6],[2*s,2.6],[2*s,8]])];
function guard(route,i){
 return {x:route[0][0],z:route[0][1],y:i===1?3.2:0,row:i%2,variant:i%2,uniform:i%4,modelVariant:i===3?1:0,scale:i%2?1.06:1,face:i===1?-Math.PI/2:Math.PI,hp:1,hitAt:-10,entered:true,phase:0,route,nextPoint:1,speed:0,wait:0,alert:0,heard:0,investigate:null,steps:0}
}
function guards(){return routes.slice(0,2).map(guard)}
const initialEntrances=[{id:0,x:5,y:0,delay:5},{id:1,x:-5,y:3.2,delay:11}];
const radius={CAN:9,BOTTLE:16,CUP:11,COIN:6};
const pa=['CONTROL  /  Cell six is empty! Repeat, cell six is empty!',
 'PA  /  By direct order of State’s Attorney Dom Sheldon,',
 'PA  /  this facility is now under immediate lockdown.',
 'PA  /  Locate Michael Jackson. Seal all exits.',
 'PA  /  Under no circumstances is he to leave this building.'];
const recordedPA=()=>!!g.XSCAPE_AUDIO_FILES?.some(f=>/(^|\/)cell6isemptylockdown(?:[_-]\d+)?\.mp3$/i.test(f));
const paCuts=[0,5.78,9.05,12.27,15.85];
function paIndex(age,full){return full?paCuts.reduce((line,start,i)=>age>=start?i:line,0):Math.floor(age/3.3)}
class Lockdown extends g.Xscape{
 constructor(opts){
  super(2,opts);this.lockdown=true;this.floor=0;this.blaster=false;this.attackAt=-10;this.walkPhase=this.sprintBlend=this.throwAt=0;this.prev={};this.items=items.map(o=>({...o}));this.bag=[];this.battery=100;this.reset(0)
 }
 reset(stage){
  this.stage=stage;this.fullPA=recordedPA();this.paDuration=this.fullPA?22:16.5;this.alarmAt=this.time+30;this.paAt=stage?this.time-this.paDuration-.5:Infinity;this.hasCard=false;this.p={x:stage===2?0:stage===1?-4:-1,y:stage===2?3.2:0,z:stage===2?-10:stage===1?8.55:12,vx:0,vy:0,ground:true};
  this.pitch=stage===2?-.18:-.14;this.yaw=stage?0:-.53;this.eyeY=this.p.y+1.6;
  this.fighters=stage?guards():[];this.entryStart=this.time;this.entryDoors=stage?[]:initialEntrances.map(d=>({...d,at:this.time+d.delay,started:false,finished:false}));this.caught=0;this.danger=0;this.remaining=45;this.ball=null;this.dark=stage>0;
  this.inmateAt=0;this.inmateUntil=0;this.inmateSpoken=new Set();this.inmateSpeaker=-1;this.hintUntil=this.time+10;this.safeUntil=this.time+(stage?5:9);this.lightLift=this.itemLift=0;this.nextFlash=this.time+10;this.flash=0;this.noticeTime=0;this.aim=false;this.throwAt=0;
  this.tipUntil=0;this.guardCallAt=this.time+10;this.guardLineUntil=0;this.guardCallIndex=0;this.guardSpeaker=0;
  if(!this.saved){this.items=items.map(o=>({...o}));this.bag=[];this.torch=this.on=false;this.battery=100}
  if(this.saved){Object.assign(this,JSON.parse(this.saved));this.on=false}
  this.prompt=''
 }
 previewEnding(){
  this.reset(2);this.endingPreview=true;this.hasCard=true;this.torch=this.on=true;this.lightLift=1;
  this.items.find(o=>o.name==='KEYCARD').taken=true;this.items.find(o=>o.name==='FLASHLIGHT').taken=true;
  const q=this.items.find(o=>o.name==='GENERATOR');this.yaw=Math.atan2(q.x-this.p.x,this.p.z-q.z);this.pitch=Math.atan2(q.y-this.eyeY,Math.hypot(q.x-this.p.x,q.z-this.p.z));
 }
 savePoint(){const {items,bag,torch,on,battery,hasCard}=this;this.saved=JSON.stringify({items,bag,torch,on,battery,hasCard});this.emit('checkpoint')}
 objective(){return !this.hasCard?'Find an access card':this.stage===3?'Return downstairs to MAINTENANCE':!this.torch?'Find the flashlight on the blue laundry cart beyond the desk':'Reach CONTROL upstairs and start emergency power'}
 eye(){return [this.p.x,this.eyeY,this.p.z]}
 forward(){return [Math.sin(this.yaw)*Math.cos(this.pitch),Math.sin(this.pitch),-Math.cos(this.yaw)*Math.cos(this.pitch)]}
 target(){
  const f=this.forward(),a=this.eye();
  return this.items.filter(o=>!o.taken).map(o=>{
   const d=[o.x-a[0],o.y-a[1],o.z-a[2]],r=Math.hypot(...d);
   return {o,r,s:d.reduce((sum,n,i)=>sum+n*f[i],0)/r}
  }).filter(t=>t.r<2.48&&t.s>(t.o.name==='MAINTENANCE'?.78:.956)).sort((a,b)=>b.s-a.s)[0]?.o
 }
 use(o){
  if(!o)return;
  const n=o.name;g.XscapeFPReach(this,o,['MAINTENANCE','GENERATOR'].includes(n)?'press':'pickup',['MAINTENANCE','GENERATOR'].includes(n)?null:n);
  if(n==='MAINTENANCE'){if(this.stage===3&&this.remaining<44.4)this.notify('MAINTENANCE ACCESS OPEN');else{this.notify('LOCKED · Emergency power required');this.emit('mjreject');}return}
  if(n==='GENERATOR'){
   if(this.stage===1&&!this.dark)return this.notify('Wait for the lockdown announcement');
   if(!this.hasCard||!this.dark||!this.torch){this.emit('mjreject');return this.notify(!this.hasCard?'Keycard required':!this.dark?'Emergency power not needed':'Flashlight required');}
   if(this.stage===3)return;
   this.stage=2;this.savePoint();this.stage=3;for(const guard of this.fighters)guard.alert=0;this.emit('gate');this.emit('alarm');this.noise({x:3,z:-7,y:3.2},30);this.notify('EMERGENCY POWER ON · 45 SECONDS');return
  }
  if(n==='KEYCARD'){this.hasCard=true;this.notify('Access card collected')}
  else if(n==='FLASHLIGHT'){this.torch=this.on=true;this.notify('Flashlight collected')}
  else if(n==='BATTERY'){this.battery=100;this.notify('BATTERY FULL')}
  else if(this.bag.length<3){this.bag.push(n);this.tipUntil=this.time+9}
  else return this.notify('Hands full · Throw or cycle with TAB');
  o.taken=true;this.emit('click')
 }
 arc(dt=.035){
  const [x,y,z]=this.eye(),f=this.forward(),points=[];
  for(let t=0;t<3;t+=dt){
   const q={x:x+f[0]*9*t,y:y-.14+(f[1]*9+2.6)*t-5*t*t,z:z+f[2]*9*t};
   points.push(q);
   if(Math.abs(q.x)>5.94||q.z<north+.55||q.z>south-.55||q.y<=.06||blocks.some(b=>inside(b,q.x,q.y,q.z))||overhead.some(b=>inside(b,q.x,q.y,q.z)))break
  }
  return points
 }
 noise(q,r){
  for(const a of this.fighters)if(!a.entering&&Math.hypot(dist(q,a),a.y-q.y)<r&&a.alert<1){
   if(radius[this.ball?.name]&&++a.heard>=3&&a.row===1){this.guardShout(5,"He's trying to distract us.",a.row);continue}
   a.investigate=q;a.routeTo=null;a.wait=0;a.until=this.time+7;
   if(this.stage!==3&&this.ball)this.guardShout(4,'What was that?',a.row)
  }
 }
 updateEntrances(dt){
  for(const d of this.entryDoors){
   const age=this.time-d.at;if(age<0||d.finished)continue;
   if(!d.started){d.started=true;this.emit('gate')}
   if(age>=.95&&!d.actor){
    const a=guard(routes[d.id],d.id);
    Object.assign(a,{x:d.x,y:d.y,z:-13.85,face:Math.PI,nextPoint:0,entered:false,entering:true,moving:true});
    d.actor=a;this.fighters.push(a);
   }
   if(d.actor&&d.actor.entering){
    const a=d.actor,advance=Math.min(1.38*dt,-12.22-a.z);
    a.z+=advance;a.phase+=advance*4.8;a.moving=advance>0;
    a.steps+=advance;if(a.steps>.76){a.steps=0;if(dist(this.p,a)<7)this.emit('guardstep')}
    if(a.z>=-12.221){a.entering=false;a.entered=true;a.speed=0;a.moving=false;}
   }
   if(age>=3.9){d.finished=true;this.emit('gate')}
  }
 }
 patrol(a,dt){
  if(a.entering)return;
  const p=this.p,d=dist(p,a),yaw=Math.atan2(p.x-a.x,a.z-p.z),diff=Math.abs(angle(yaw-a.face));
  const levelClose=Math.abs(a.y-p.y)<.8,visible=d<13&&Math.abs(a.y-p.y)<2.35&&sight({...a,y:a.y+1.54},{...p,y:p.y+(this.duck?.54:1.32)});
  const close=levelClose&&d<=2.05, running=levelClose&&d<4.6&&!!this.input?.sprint&&!this.duck&&Math.hypot(p.vx,p.vy)>3;
  const lit=this.on&&Math.abs(angle(yaw+Math.PI-this.yaw))<.43&&Math.abs(this.pitch-Math.atan2(a.y+1.35-this.eyeY,d))<.48;
  const range=!this.stage?(lit?5:this.duck?1.8:3.3):this.dark?(lit?8.2:this.duck?2.8:this.on?6.2:4.7):this.duck?3.8:7;
  const protectedEntry=this.time<this.safeUntil&&d>1.0;
  const sees=visible&&!protectedEntry&&(close||running||diff<(lit?.72:.58)&&d<range);
  const rate=close?(this.duck?.82:diff>1.2?1.1:1.65):running?1.45:lit?1.6:(this.duck?.27:!this.stage?.43:this.dark?.57:.8)*(d>range*.66?.72:1);
  a.alert=clamp(a.alert+dt*(sees?rate:-1.05),0,1.08);
  if(!sees||d>1.5)a.wind=0;a.aiming=sees&&a.alert>=.85;
  if(sees&&a.alert>=1){
   a.investigate={...p};a.until=this.time+5;
   a.kind='ranged';a.aiming=true;
   if(d<1.32&&Math.abs(p.y-a.y)<.65){a.face=yaw;a.moving=false;if(!a.wind){a.wind=this.time+.32;this.emit('guardattack');}if(this.time>=a.wind){a.wind=0;a.recover=this.time+.40;if(!this.assist)this.fail('CAPTURED');}return;}else a.wind=0;
  }else if(running&&!protectedEntry&&a.alert<1&&!a.investigate){a.investigate={...p};a.routeTo=null;a.until=this.time+4}
  if(a.until<this.time)a.investigate=null;
  const [x,z]=a.route[a.nextPoint],goal=a.investigate||{x,z};
  if(!a.routeTo||dist(a.routeTo,goal)>.55){
   a.routeTo={...goal};a.path=path(a,goal);
   // Remove intermediate nodes wherever the whole body clears the corner.
   for(let i=a.path.length-1;i>0;i--){
    const b=a.path[i],n=Math.ceil(dist(a,b)*30);let ok=true;
    for(let j=1;j<=n;j++)if(!free(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n,a.y,.36)){ok=false;break}
    if(ok){a.path.splice(0,i);break}
   }
  }
  while(a.path.length&&dist(a,a.path[0])<.17)a.path.shift();
  const b=a.path[0],stop=!b||sees&&a.alert<1;
  if(!b&&!a.investigate&&(a.wait+=dt)>.28){a.wait=0;a.nextPoint=(a.nextPoint+1)%a.route.length}
  if(b||!Number.isFinite(a.restFace))a.restFace=a.face;
  const look=sees?yaw:b?Math.atan2(b.x-a.x,a.z-b.z):(a.investigate?Math.atan2(goal.x-a.x,a.z-goal.z):a.restFace??a.face)+Math.sin(this.time*1.65)*.54;
  const turn=angle(look-a.face);a.face+=clamp(turn,-dt*3.1,dt*3.1);
  const desired=stop||Math.abs(turn)>.85?0:a.alert>=1?2.78:a.investigate?1.92:1.6;
  a.speed+=clamp(desired-a.speed,-dt*7,dt*4);
  const gap=b?dist(a,b):0,step=Math.min(gap&&Math.abs(turn)<.7?gap:0,a.speed*dt),nx=a.x+(gap?(b.x-a.x)*step/gap:0),nz=a.z+(gap?(b.z-a.z)*step/gap:0);
  let mx=nx,mz=nz;
  if(step&&!free(mx,mz,a.y,.32)){if(free(mx,a.z,a.y,.32)){mz=a.z}else if(free(a.x,mz,a.y,.32)){mx=a.x}else{mx=a.x;mz=a.z}}
  a.moving=step>0&&Math.hypot(mx-a.x,mz-a.z)>1e-5;
  if(a.moving){
   a.x=mx;a.z=mz;a.phase+=step*4.8;a.steps+=step;
   if(a.steps>.76){a.steps=0;if(d<7)this.emit('guardstep')}
  }else if(step&&this.time>(a.retry||0)){a.routeTo=null;a.retry=this.time+.45}
 }
 guardShout(index,line,who){
  if(this.time<this.guardLineUntil+.4||this.time<this.inmateUntil||this.stage===1&&!this.dark)return;
  this.guardVoiceIndex=index;this.guardSpeaker=who;this.guardLine=line;this.guardLineUntil=this.time+3.4;this.emit('blockGuard');this.guardCallAt=Math.max(this.guardCallAt,this.time+8)
 }
 speakInmate(i,line){
  this.inmateSpeaker=i;this.inmateSpoken.add(i);this.inmateLine=line;
  this.inmateUntil=this.time+Math.max(3.2,line.length/12);this.emit('blockInmate')
 }
 fail(msg){if(!this.caught){this.caught=this.time+1.45;this.notify(msg);this.emit('hurt')}}
 step(k,dt){
  this.time+=dt;this.noticeTime-=dt;
  if(this.caught){if(this.time>=this.caught){if(--this.lives<=0)this.result='lost';else this.reset(this.saved?(this.stage>=2?2:1):0)}return}
  g.XscapePrisonPA?.(this,!!(this.stage&&this.dark));
  this.updateEntrances(dt);
  if(!this.stage&&this.time>=this.alarmAt){
   this.stage=1;this.paAt=this.time;this.paLine=-1;this.inmateUntil=0;this.emit('alarm')
  }
  if(this.fighters.length&&this.stage&&this.dark&&this.time>=this.guardCallAt&&this.time>this.inmateUntil+.6){
   const a=this.fighters.filter(a=>dist(a,this.p)<14).sort((a,b)=>a.row-b.row)[this.guardCallIndex%2]||this.fighters.slice().sort((a,b)=>dist(a,this.p)-dist(b,this.p))[0];
   if(dist(a,this.p)<14){
    const lines=['Look out for him!','Just a matter of time till we find him.','We know you\'re here!','We have you surrounded, wacko.'];
    this.guardShout(this.guardCallIndex%lines.length,lines[this.guardCallIndex%lines.length],a.row);this.guardCallIndex++;this.guardCallAt=this.time+12+Math.random()*7
   }else{this.guardCallAt=this.time+2}
  }
  if(!this.stage&&this.inmateAt&&this.time>=this.inmateAt){
   this.inmateAt=0;this.speakInmate(2,"Psst… Jackson! The guard left his keycard on that desk. Keep your head down.");
  }
  if(this.time>this.guardLineUntil+.5&&this.time>this.inmateUntil+.6&&!(this.stage===1&&!this.dark)&&!this.caught){
   const lines=['Wait… are you Michael Jackson?','Keep it down, man. They’re watching.','Psst… Jackson! The guard left his keycard on that desk. Keep your head down.','What are you doing out here?','Go, Michael. Get out of this place.','The control room is upstairs. Be careful.','Good luck, Jackson!','Don’t let them catch you.','Stay low.','Watch your back.'];
   for(let i=0;i<residents.length;i++){
    const [side,z,floorNo]=residents[i];
    if(!this.inmateSpoken.has(i)&&Math.abs(this.p.y-floorNo*3.2)<.8&&Math.hypot(this.p.x-side*6.05,this.p.z-z)<2.05){
     this.speakInmate(i,lines[i]);break
    }
   }
  }
  const pressed=n=>k[n]&&!this.prev[n];this.input=k;
  this.yaw+=(k.lookX||0)+((+!!k.right)-(+!!k.left))*dt*2.6;
  this.pitch=clamp(this.pitch+(k.lookY||0)+(+!!k.lookUp-!!k.lookDown)*dt*1.6,-1.31,1.2);
  const p=this.p,s=+!!k.strafeRight-!!k.strafeLeft,f=+!!k.up-!!k.down;
  this.duck=!!k.crouch||(!free(p.x,p.z,p.y,.29,1.72)&&free(p.x,p.z,p.y,.29,1.04));
  const delta=g.XscapeFPMove(this,k,dt,motionWorld);
  this.walkPhase+=delta*4.1;this.sprintBlend+=(Number(k.sprint&&!this.duck&&delta>0)-this.sprintBlend)*dt*8;
  this.eyeY+=(p.y+(this.duck?.91:1.6)+.025*Math.sin(this.walkPhase*2)-this.eyeY)*dt*16;
  if(this.walkPhase>3.25){this.walkPhase-=Math.PI*2;if(!this.duck)this.emit('step');if(k.sprint&&!this.duck&&this.time>this.safeUntil)this.noise({...p},5)}
  if(pressed('kick')&&this.torch){this.on=!this.on;this.emit('click')}
  if(this.on)this.battery=Math.max(0,this.battery-dt*.72);
  if(pressed('cycle')&&this.bag.length)this.bag.push(this.bag.shift());
  this.aim=!!(k.pose&&this.bag.length);
  const raise=(v,active)=>clamp(v+dt*(active?6:-5),0,1);
  this.lightLift=raise(this.lightLift,this.on);
  this.itemLift=raise(this.itemLift,this.aim||(this.throwAt>0&&this.time-this.throwAt<.25));
  if(pressed('punch')&&this.bag.length&&!this.ball){
   this.itemLift=1;this.throwItem=this.bag[0];this.throwAt=this.time;this.ball={name:this.bag.shift(),points:this.arc(),start:this.time}
  }
  if(this.ball){
   const b=this.ball;b.pos=b.points[Math.floor((this.time-b.start)/.035)];
   if(!b.pos){this.noise(b.points.at(-1),radius[b.name]);this.emit('ld'+b.name);this.ball=null}
  }
  const o=this.target();
  if(pressed('use'))this.use(o);
  this.prev={...k};
  if(this.stage===1&&!this.dark){
   const age=this.time-this.paAt;
   const line=paIndex(age,this.fullPA);
   if(pa[line]&&line!==this.paLine){this.paLine=line;this.announcement=pa[line].split('/  ')[1];this.emit('blockPA')}
   if(age>4&&age<=4+dt)this.emit('gate');
   if(age>this.paDuration){this.dark=true;this.safeUntil=this.time+4;this.emit('crash');this.savePoint();this.notify('BLACKOUT')}
  }
  if(this.time>this.nextFlash){
   this.nextFlash=this.time+15+Math.random()*9;this.flash=this.time+.45;this.emit('thunder')
  }
  if(this.stage===3&&this.remaining<44.4&&Math.abs(this.p.x)<1.3&&this.p.z>23.1){this.complete();return;}
  if(this.stage===3&&(this.remaining-=dt)<=0)this.fail('GATE CLOSED');
  if(this.stage===3&&this.remaining<43.45&&this.fighters.length===2){
   this.fighters.push(guard(routes[2],2),guard(routes[3],3));this.emit('gate')
  }
  for(const a of this.fighters)this.patrol(a,dt);
  this.danger=Math.max(0,...this.fighters.map(a=>a.alert));
  this.prompt=o?.taken?'':this.aim?'Release aim to cancel · Left mouse / X to throw':o?.name==='MAINTENANCE'&&this.stage===3?'MAINTENANCE OPEN · GO THROUGH THE DOOR':o?'Press E to '+(o.name==='GENERATOR'?'start emergency power':o.name==='MAINTENANCE'?'exit to Maintenance':'pick up '+o.name.toLowerCase()):''
 }
}


// Occupied cells only. Residents never participate in patrol or detection.
const residents=[
 [-1,4,0,'rail'],[1,4,0,'seat'],[-1,12,0,'seat'],[1,12,0,'rail'],
 [-1,-4,0,'pace'],[1,-4,0,'rail'],[-1,8,1,'rail'],[1,0,1,'pace'],[-1,20,0,'rail'],[1,20,0,'rail']
];
function residentPoses(e){
 return residents.map(([side,z,floorNo,action],i)=>{
  const talking=i===e.inmateSpeaker&&e.inmateUntil>e.time;
  const alarm=e.stage?clamp((e.time-e.paAt-3.3-i*.31)/1.2,0,1):0;
  const cycle=e.time*1.72+i*2.37,walk=action==='pace'&&!talking&&alarm<.5;
  return {x:side*(6.55+(action==='seat'&&!talking?.55:0)+(walk?.24:0)),y:floorNo*3.2,z:z+.54*Math.sin(cycle)*Number(walk),col:i%4,walk,flip:walk?Math.cos(cycle)<0:side>0,height:1.75+(i%4)*.025};
 })
}
function securityDoors(m,e){
 for(const [x,y] of [[-5,0],[5,0],[-5,3.2]]){
  const entry=e.entryDoors.find(d=>d.x===x&&d.y===y),age=entry?e.time-entry.at:-1;
  const entryOpen=age>=0?Math.min(clamp(age/.85,0,1),clamp((3.9-age)/.85,0,1)):0;
  const open=Math.max(entryOpen,y===0&&e.stage===3?clamp((45-e.remaining-.7)*1.3,0,1):0);
  m.cub(box(x,y,-13.84,1.58,2.52,.1,black));
  for(const k of [-1,1]){
   m.cub(box(x+k*.78,y,-13.65,.11,2.54,.22,edge));
   if(open<1)m.cub(box(x+k*(.36+.36*open),y,-13.52,.72*(1-open),2.42,.09,blue))
  }
  m.cub(box(x,y+2.45,-13.58,1.66,.14,.18,steel));
  m.cub(box(x,y+2.66,-13.59,.52,.1,.1,open?red:mint,3));
  m.label({origin:[x,y+2.99,-13.61],right:[1,0,0],type:2,w:1.75,h:.26})
 }
}

function dynamic(m,e){
 securityDoors(m,e);
 for(const o of e.items)if(!o.taken){
  const pos=[o.x,o.y,o.z];
  if(o.name==='GENERATOR'){
   m.cub(box(0,4.15,-11.3,.46,.12,.32,black));m.cub(box(0,4.27,-11.3,.32,.045,.22,e.stage===3?mint:red,3))
  }else if(o.name!=='MAINTENANCE'){
   prop(m,o.name,pos,o.name==='FLASHLIGHT'?front:up);
   const h=o.y+(o.name==='BOTTLE'?.41:.24)+.038*Math.sin(e.time*3);
   m.limb([o.x,h,o.z],[o.x,h+.073,o.z],.001,.048,gold,3,4)
  }
 }
 const door=e.hasCard?1:0;
 m.cub(box(1.19,4.49,-7.78,.16,.063,.045,e.hasCard?mint:red,3));
 if(door<1)for(const side of [-1,1]){
  const x=side*(.48+door);
  m.cub(box(x,3.2,-8,.96,2.52,.11,blue));
  m.cub(box(x,4.55,-7.93,.64,.65,.04,black));
  m.cub(box(x,4.24,-7.92,.8,.07,.07,edge))
 }
 const shutter=e.stage?clamp((e.time-e.paAt-4)*1.3,0,1):0;
 if(shutter)for(let i=0;i<15;i++)m.cub(box(0,i*.18+(1-shutter)*2.7,-13.43,2.85,.17,.08,steel));
 const lift=e.stage===3?clamp((45-e.remaining)*1.8,0,1):0;
 for(let i=0;i<16;i++)m.cub(box(0,i*.17+lift*2.7,21.47,2.85,.158,.08,steel));
 m.cub(box(0,2.82,exitZ,1.14,.095,.08,lift?mint:red,3));
 if(lift>.95){
  m.label({origin:[0,2.95,21.32],right:[-1,0,0],type:26,w:2.6,h:.33});
  for(let i=0;i<7;i++){const z=10+i*1.9;for(const side of [-1,1])m.limb([-.32*side,.025,z],[0,.025,z+.32],.025,.025,mint,3,6);}
 }

 if(e.ball?.pos){const {x,y,z}=e.ball.pos;prop(m,e.ball.name,[x,y,z],[0,Math.sin(e.time*12),Math.cos(e.time*12)])}
 if(e.aim)for(const [i,p] of e.arc().entries())if(i%2===0)m.cub(box(p.x,p.y,p.z,.042,.042,.042,gold,3));
}
// The torch is part of each sprite, including the fingers in front of its grip.
// Coordinates are in the source frame, before horizontal mirroring.
function patrolArt(view,frontImage){
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
 sheet.width=320*4;sheet.height=336*3*3;
 const poses=[],anchors=[[73,206],[86,185],[74,201],[87,176],[39,145],
  [38,134],[22,134],[22,134],[68,110],[57,126],[33,132]];
 for(let variant=0;variant<3;variant++)anchors.forEach(([x,y],i)=>{
  const front=i<4,a=front?{x:i*256,y:variant*320,w:256,h:320}:i===4?view.art.guards[variant*4]:view.art.walk[variant*6+i-5];
  const ox=i%4*320+32,oy=(variant*3+Math.floor(i/4))*336+6,w=a.w+64;
  ctx.drawImage(front?frontImage:view.atlas,a.x,a.y,a.w,a.h,ox,oy,a.w,a.h);
  ctx.save();ctx.translate(ox+x,oy+y);ctx.rotate(front?-.23:.18);
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const ink='#0b101e',rim='#708398';
  const end=front?16:33;
  rect(-17,-8,end+20,16,ink);rect(-15,-6,end+15,10,'#273046');rect(-14,-6,end+11,3,rim);
  rect(end-6,-11,15,22,ink);rect(end-4,-9,10,17,'#3f5161');rect(end-5,-9,3,18,'#d59d40');
  rect(end+5,-10,5,20,ink);
  const glow=ctx.createRadialGradient(end+9,0,2,end+9,0,19);
  glow.addColorStop(0,'#ffec99ce');glow.addColorStop(1,'#ffdf8200');
  rect(end-10,-19,38,38,glow);
  ctx.fillStyle='#ffedaa';ctx.beginPath();ctx.ellipse(end+9,0,front?9:4,9,0,0,7);ctx.fill();
  rect(end+8,-5,2,10,'#fffde1');
  rect(-11,-9,21,19,'#432432');
  for(let j=0;j<4;j++){
   const h=[12,15,15,11][j],u=-10+j*5;
   rect(u,-6,4,h,'#b87554');rect(u,-6,4,h-4,'#e19d6b');rect(u,-6,4,3,'#f9c58f')
  }
  rect(-7,-12,16,7,'#794437');rect(-6,-11,14,5,'#efaf78');
  ctx.restore();
  poses.push({u:(ox-32)/sheet.width,v:oy/sheet.height,du:w/sheet.width,dv:a.h/sheet.height,
   dx:(32+x+end+9)/w-.5,dy:1-(y+(front?-4:7))/a.h,aspect:w/a.h})
 });
 return {sheet,poses}
}
function patrolPose(e,a,poses){
 const dx=e.p.x-a.x,dz=e.p.z-a.z,d=Math.hypot(dx,dz)||1;
 const front=(dx*Math.sin(a.face)-dz*Math.cos(a.face))/d>.52;
 const mirror=!front&&(dz*Math.sin(a.face)+dx*Math.cos(a.face))<0;
 const index=front?(a.moving?Math.floor(a.phase)%4:0):a.moving?5+Math.floor(a.phase)%6:4;
 const pose=poses[(a.variant??0)*11+index],h=(front?1.99:1.75)*(a.scale||1),w=h*pose.aspect,offset=pose.dx*w*(mirror?-1:1);
 return {pose,h,w,mirror,light:a.entering&&a.z<-13.5?[0,-1,0,0]:[a.x+offset*dz/d,a.y+.012+h*pose.dy,a.z-offset*dx/d,a.face]}
}

function hud(v,e){
 const text=(s,x,y,color='#e7edf1',size=12,align='center')=>v.text(s,x,y,size,color,align);
 v.rect(0,0,512,24,'#0c1024');v.rect(0,23,512,1,'#7089a8');
 text('03  LOCKDOWN',9,16,'#f9d375',14,'left');
 text(e.stage===3?'EXIT  '+Math.ceil(e.remaining)+' s':e.dark?'BLOCK C  /  BLACKOUT':'CHICAGO STATE PRISON',256,16);
 text('LIVES  '+e.lives,500,16,'#fff',12,'right');
 v.rect(255,145,2,2,'#fff');
 const c=v.c;
 if(e.dark){
  const grad=c.createRadialGradient(256,146,52,256,146,270);grad.addColorStop(0,'transparent');grad.addColorStop(1,'#03091592');c.fillStyle=grad;c.fillRect(0,24,512,244)
 }
 if(e.danger>.02){
  v.rect(196,33,120,17,'#08101de8');v.rect(196,49,120*Math.min(1,e.danger),2,'#ff694d');
  text(e.danger>=1?'SPOTTED':'SUSPICIOUS',256,45,'#ffd7a1')
 }
 if(e.stage===3&&e.remaining>44.35)v.rect(0,24,512,244,"rgba(255,244,208,"+((e.remaining-44.35)*.8)+")");
 const inmate=e.inmateUntil>e.time?('INMATE  /  '+(e.inmateLine.length>56?(e.time<e.inmateUntil-3.5?e.inmateLine.slice(0,e.inmateLine.lastIndexOf(' ',49)):e.inmateLine.slice(e.inmateLine.lastIndexOf(' ',49)+1)):e.inmateLine)):'';

 const subtitle=inmate|| (e.stage===1&&!e.dark?pa[paIndex(e.time-e.paAt,e.fullPA)]:e.guardLineUntil>e.time?'GUARD  /  '+e.guardLine:e.noticeTime>0?e.notice:'');
 if(subtitle){const y=e.lightLift||e.itemLift?78:220;v.rect(26,y,460,20,'#060915df');text(subtitle,256,y+14,'#ffdf9a',13)}
 const touch=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
 const hint=e.danger>.05?(e.danger>=1?'Break line of sight · Get behind cover':touch?'Hold SNEAK · Move out of the beam':'Hold C · Move out of the beam'):
  e.aim?(touch?'THROW to release':'Left click or X to throw'):
  e.bag.length&&e.tipUntil>e.time?(touch?'Hold AIM · Tap THROW':'Hold right mouse or V to aim · TAB cycles items'):
  e.time<e.hintUntil&&!e.stage?(touch?'Drag to look · Arrows to move · USE to pick up':'WASD move · Click or drag to look · E pick up'):
  e.torch?(touch?'LIGHT toggles beam · Hold SNEAK':'F light · C sneak · SHIFT run'):
  touch?'Hold SNEAK to stay quiet':'C sneak · SHIFT run · F1 controls';
 const hintY=e.danger>.05?54:30;
 const hintWidth=Math.min(430,hint.length*5.8+22);
 if(e.aim||e.time<4&&!e.stage){v.rect(256-hintWidth/2,hintY,hintWidth,17,'#08101dd9');text(hint,256,hintY+12,'#d7e8f4',12)}
 if(e.caught){v.rect(0,24,512,244,'rgba(0,0,0,'+clamp(1-(e.caught-e.time)/1.45,0,1)+')');text(e.notice,256,151,'#fff',24)}
 v.rect(5,246,138,18,'#07101cdc');text((e.bag[0]||'EMPTY')+'   '+e.bag.length+'/3',12,259,'#f5d485',12,'left');
 if(e.torch){v.rect(388,246,119,18,'#07101cdc');text((e.on?e.battery?'LIGHT ON ':'RESERVE ':'LIGHT OFF ')+Math.ceil(e.battery)+'%',447,259)}
 v.rect(0,268,512,20,'#08101de8');text(touch?e.prompt.replace('Press E','Tap USE').replace('Left mouse / X','Tap THROW'):e.prompt,256,282,'#e1ebee',13)
}
g.XscapeLockdown=Lockdown;g.BlockC={patrolArt,patrolPose,fixed,dynamic,prop,hud,residentPoses,geometry:{floor,free,sight,routes,exitZ,motionWorld}};
})(globalThis);

