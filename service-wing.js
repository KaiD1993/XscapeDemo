/* Hand-built service rooms share the prison's materials, sprites and first-person body. */
(function(g){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),steel=[.29,.37,.4],edge=[.62,.68,.67],blue=[.12,.29,.34],ink=[.065,.09,.11],paper=[.82,.81,.68],gold=[.85,.64,.27],orange=[.8,.34,.12];
const box=(x,y,z,w,h,d,c,mat=2)=>({x:x-w/2,y,z:z-d/2,w,h,d,color:c,mat});
const fixed=[],walls=[],cover=[],pipes=[],artwork=[];
function art(tile,x,y,z,w,h,right=[1,0,0]){artwork.push({tile,origin:[x,y,z],w,h,right})}
function put(x,y,z,w,h,d,c=steel,mat=2,solid=false){const b=box(x,y,z,w,h,d,c,mat);fixed.push(b);if(solid)cover.push(b);return b}
function wall(x,z,w,d){const b=put(x,0,z,w,3.8,d,[.43,.49,.48],1);walls.push(b)}
function pipe(a,b,r=.035,c=edge){pipes.push([a,b,r,c])}
put(0,-.18,-10,14,.18,44,[.35,.4,.4],1);put(0,3.8,-10,14,.14,44,[.23,.29,.3],1);
wall(-7,-10,.18,44);wall(7,-18.45,.18,27.1);wall(7,4.55,.18,14.9);put(7,2.7,-4,.2,1.1,2.2,blue,1);wall(0,12,14,.18);wall(-2.2,-32,9.6,.18);wall(6,-32,2,.18);
for(const [z,gap]of [[0,0],[-14,3.8]]){
 const lo=-7,hi=7,a=gap-1.1,b=gap+1.1;
 wall((lo+a)/2,z,a-lo,.2);wall((b+hi)/2,z,hi-b,.2);
 put(gap,2.65,z,2.2,1.15,.22,blue,1);
 for(const x of [a,b])put(x,0,z,.12,2.68,.3,edge);
}
function cabinet(x,z,w=1.5){
 art(5,x,1.04,z+.43,w-.07,1.95);
 put(x,0,z,w,2.05,.72,blue,4,true);
 for(const s of [-1,1]){
  put(x+s*w/4,.08,z+.38,w*.46,1.88,.035,steel);
  put(x+s*w/4+.13,.93,z+.405,.045,.18,.04,gold);
  for(let i=0;i<4;i++)put(x+s*w/4,1.55+i*.075,z+.405,w*.32,.02,.025,ink);
 }
}
function shelf(x,z){
 art([0,1,7][Math.abs(Math.floor(z/3))%3],x,1.08,z+.39,1.72,2.1);
 for(const y of [.15,.78,1.4,2.02])put(x,y,z,1.75,.065,.75,steel);
 for(const a of [-.82,.82])for(const b of [-.32,.32])put(x+a,0,z+b,.06,2.12,.06,edge);
 for(let i=0;i<6;i++)put(x-.6+i%3*.55,.84+Math.floor(i/3)*.63,z,.47,.38,.56,i%2?paper:blue,4);
}
for(const z of [3.1,6.1,9.1]){
 for(const x of [-5.8,-4.05]){
  put(x,.15,z,1.52,1.34,1.6,paper,4,true);art(3,x,.83,z+.955,1.45,1.32);
  put(x,1.49,z,1.55,.09,1.63,edge);
  put(x,.81,z+.82,.91,.96,.08,steel);
  pipe([x,.84,z+.88],[x,.84,z+.92],.36,ink);
  pipe([x,.84,z+.925],[x,.84,z+.94],.29,blue);
  put(x+.38,1.24,z+.88,.07,.07,.03,gold,3);
  for(let i=0;i<4;i++)put(x-.39+i*.18,1.3,z+.86,.1,.035,.02,ink);
 }
}
for(const z of [4,8])shelf(5.5,z);
put(3.1,.38,8,.95,.12,.95,steel);
for(let i=0;i<4;i++)put(3.1,.5+i*.09,8,.85,.085,.8,i%2?paper:[.63,.66,.58],4);
for(const z of [-2,-11.8])cabinet(-3.5,z);
put(0,.84,-11.8,2.4,.08,1.1,edge,2,true);
for(const x of [-1,1])put(x,0,-11.8,.1,.84,.9,steel,2,true);
for(let i=0;i<6;i++)put(-6.65,1.25+i*.12,-6.8,.05,.06,.36,gold);
put(5.7,.79,-8,1.7,.09,4,steel,2,true);
for(const z of [-6.7,-8,-9.3]){put(5.7,.88,z,1.4,.1,.8,blue);put(5.4,.98,z,.55,.18,.35,edge)}
put(-5.9,1.35,-4.1,.85,.07,.59,paper,4);art(2,5.65,1.95,-10,2.0,1.65,[0,0,-1]);
// Solid partition replaces the unused western annex. The new route has
// wall-mounted machinery and a single power isolation panel, not jump hazards.
wall(.95,-23,1.0,18);
for(const z of [-18,-22,-26,-29]){put(1.65,0,z,.62,2.1,1.65,blue,2,true);pipe([2.0,.22,z],[2.0,2.75,z],.085,edge);}
for(const z of [-21.2,-25.5]){
 put(4.65,0,z,1.10,1.64,.85,blue,2,true);
 pipe([4.65,.18,z],[4.65,1.72,z],.17,edge);
}
for(const z of [-18.1,-22.2,-26.2]){
 put(6.6,0,z,.5,2.95,1.5,blue,2,true);
 for(let i=0;i<7;i++)put(6.31,1.3+i*.14,z,.07,.055,1.1,ink);
 pipe([6.12,2.6,z],[6.12,.2,z],.085,gold);
}
for(let z=-30;z<=10;z+=4){
 put(0,3.64,z,3.4,.11,.43,ink);put(0,3.6,z,3.1,.025,.3,[.9,.91,.8],3);
 for(const s of [-1,1]){
  pipe([s*6.7,.15,z],[s*6.7,3.4,z],.045);
  put(s*6.87,0,z,.08,.2,3.9,blue);
 }
}
for(const x of [-2,1,6.55])pipe([x,3.4,11.8],[x,3.4,-31.8],.075,x<0?blue:edge);
for(const x of [2.65,4.95])put(x,0,-31.72,.14,2.62,.24,edge);
put(3.8,2.55,-31.72,2.44,.14,.24,edge);
// A connected 100-metre service network. Floors, walls and navigation use the
// same tiles, so side passages and cover are actual physical rooms.
const cellSize=3.2,network=new Set(),tileKey=(c,r)=>c+','+r;
const point=(c,r)=>({x:3.8+(c-4)*cellSize,z:-33.6-r*cellSize});
function open(c,r){network.add(tileKey(c,r))}
function room(c0,c1,r0,r1){for(let c=c0;c<=c1;c++)for(let r=r0;r<=r1;r++)open(c,r)}
room(4,4,0,31);room(0,2,3,7);room(3,3,5,5);
room(6,8,6,12);room(5,5,7,7);room(5,5,12,12);
room(1,1,12,18);room(2,3,12,12);room(2,3,18,18);room(0,2,15,17);
room(6,9,17,21);room(5,5,19,19);room(5,5,21,21);
room(3,5,26,29);
function tileAt(x,z){return [Math.floor((x-3.8)/cellSize+4.5),Math.floor((-z-32)/cellSize)]}
function inside(x,z){const [c,r]=tileAt(x,z);return network.has(tileKey(c,r))}
for(const key of network){
 const [c,r]=key.split(',').map(Number),q=point(c,r),half=cellSize/2;
 put(q.x,-.16,q.z,cellSize,.16,cellSize,[.25,.29,.31],1);
 put(q.x,3.15,q.z,cellSize,.12,cellSize,ink,1);
 for(const [dc,dr]of [[1,0],[-1,0],[0,1],[0,-1]]){
  if(network.has(tileKey(c+dc,r+dr))||(c===4&&r===0&&dr===-1))continue;
  wall(q.x+dc*half,q.z-dr*half,dc?.16:cellSize,dr?.16:cellSize);
 }
 if(r%3===0){put(q.x+.9,2.7,q.z,.12,.16,.3,[.3,.04,.025],3);pipe([q.x+1.25,2.8,q.z+half],[q.x+1.25,2.8,q.z-half],.055);}
 if(c===4&&r%4===0)art(6,q.x-1.49,1.58,q.z,1.9,2.5,[0,0,-1]);
}
// Distinct storage, electrical, records and pump rooms; their centres stay open.
for(const [c,r]of [[0,3],[2,3],[0,7],[6,6],[8,6],[0,15],[2,15],[6,17],[9,17],[6,21]]){const q=point(c,r);shelf(q.x,q.z-1);}
for(const [c,r]of [[8,12],[0,17],[9,21]]){const q=point(c,r);cabinet(q.x,q.z-1,1.5);}
for(const [c,r]of [[1,4],[7,10],[1,16],[8,19]]){const q=point(c,r);put(q.x+(c===1&&r===16?.9:0),0,q.z,.9,1.2,.9,steel,2,true);}
// Waist-high equipment islands provide genuine line-of-sight cover.
for(const [c,r]of [[2,6],[7,7],[7,11],[2,16],[7,18],[8,21]]){const q=point(c,r);put(q.x,0,q.z,1.55,1.25,.8,blue,2,true);art(4,q.x,.65,q.z+.42,1.48,1.2);}
const fusePoint={...point(0,5),y:1.04,id:'fuse',name:'SPARE FUSE'};
const relayPoint={...point(8,10),y:1.4,id:'relay',name:'DOOR POWER RELAY'};
const passPoint={...point(0,16),y:1.03,id:'pass',name:'SECURITY PASS'};
const valvePoint={...point(9,19),y:1.25,id:'valve',name:'PRESSURE RELIEF VALVE'};
const armoryPoint={...point(8,20),y:1.2,id:'armory',name:'LOCKED BLASTER CABINET'};
const releasePoint={...point(3,28),y:1.4,id:'release',name:'EXIT SECURITY TERMINAL'};
const exitZ=point(4,30).z+1.6,gateZ=point(4,23).z+1.6;
for(const o of [relayPoint,armoryPoint,releasePoint]){put(o.x-.5,.8,o.z-.28,1,.75,.22,ink);put(o.x-.5,1.42,o.z-.15,.6,.1,.05,gold,3);}
for(const o of [fusePoint,passPoint])put(o.x,.89,o.z,.85,.08,.75,steel,2,true);
const vp=valvePoint;pipe([vp.x,.15,vp.z-.25],[vp.x,2.6,vp.z-.25],.14,blue);
for(let r=17;r<=21;r++){const q=point(9,r);pipe([q.x+1.15,.3,q.z+1.6],[q.x+1.15,.3,q.z-1.6],.16,blue);}
for(const z of [gateZ,exitZ]){for(const x of [2.65,4.95])put(x,0,z,.15,2.7,.25,edge);put(3.8,2.62,z,2.44,.15,.25,edge);}
const landing=point(4,31);put(landing.x,2.8,landing.z,2.2,.06,.45,[.84,.93,.8],3);
for(let i=0;i<4;i++)put(landing.x,.1*i,landing.z-.3-i*.2,2.5,.1,.24,steel,1);
// Recessed rooms give every operable service door visible depth.
put(9.1,-.12,-4,4,.12,2.4,steel,1);wall(11.1,-4,.15,2.4);wall(9.1,-5.2,4,.15);wall(9.1,-2.8,4,.15);
const spanner={id:'spanner',x:5.52,y:1.54,z:8.42,name:'WORKSHOP SPANNER'};
const isolator={id:'isolator',x:6.25,y:1.35,z:-28.5,name:'EMERGENCY ISOLATION SWITCH'};
const objects=[isolator,spanner,{id:'cart',x:0,y:.8,z:1.05,name:'LAUNDRY CART'},{id:'plan',x:-5.9,y:1.45,z:-4.1,name:'MAINTENANCE PLAN'},
 ...Array.from({length:5},(_,i)=>({id:'circuit'+i,x:-6.53,y:1.48,z:-5.3-i*.9,name:['WASHERS','EXTRACTOR','LIGHTS','DOOR LATCH','DRYERS'][i]})),
 {id:'power',x:3.8,y:1.4,z:-13.65,name:'SERVICE DOOR'},fusePoint,relayPoint,passPoint,valvePoint,armoryPoint,releasePoint,{id:'exit',x:3.8,y:1.4,z:exitZ+.3,name:'STAIRWELL'}];
function cartBox(e){return box(-3.3*e.cartTravel,0,1.05,2,2.52,1.02,blue)}
function finalDoorOpen(e){return e.releaseOpen?clamp((e.time-e.escapeAt)*1.5,0,1):0}
function sectorDoorOpen(e){return e.relayPowered&&e.pressureOff?1:0}
function gateOpen(e){return e.powered?clamp((e.time-e.powerAt)*.7,0,1):0}
function hazards(){return []}
function solids(e){
 return [...walls,...cover,cartBox(e),box(3.8+gateOpen(e)*2.5,0,-14,2.15,2.62,.15,blue),...(e.dark?[box(3.8,0,-32,2.65,2.7,.15,blue)]:[]),box(3.8+finalDoorOpen(e)*2.5,0,exitZ,2.2,2.65,.14,blue),box(3.8+sectorDoorOpen(e)*2.5,0,gateZ,2.2,2.65,.14,blue),...(e.isolated?[]:[box(3.8,0,-32,2.65,2.7,.15,blue)])];
}
const world={bounds:(x,z)=>z>=-32?Math.abs(x)<6.72&&z<11.7&&(z>=-14||x>1.45):inside(x,z),solids,
 support(x,z,maxY,e){let y=0;for(const b of solids(e))if(x>b.x&&x<b.x+b.w&&z>b.z&&z<b.z+b.d&&b.y+b.h<=maxY+.01)y=Math.max(y,b.y+b.h);return y<=maxY+.01?y:null;}};
const old=g.XSCAPE_LEVELS[3];
g.XSCAPE_LEVELS[3]={...old,title:'SERVICE WING',setting:'CHICAGO STATE PRISON / MAINTENANCE',type:'stairs3d',service:true,theme:'prison',music:'silentescape',canFight:true,cdGoal:0,need:0,solids:[],fighters:[],pickups:old.pickups?.filter(o=>o.kind==='master')||[],goal:'Find a route through the service wing to the stairwell.',tip:'WASD move · SPACE jump · CTRL crouch · E use · X / CLICK attack · C punch · F flashlight · ? hints'};
function clearRay(e,o){
 const a=e.eye(),dx=o.x-a[0],dy=o.y-a[1],dz=o.z-a[2],d=Math.hypot(dx,dy,dz);
 const all=solids(e).filter(b=>!(o.id==='cart'&&b.x===cartBox(e).x)&&!(o.id==='power'&&b.z<-13.8&&b.z>-14.2)&&!(o.id==='exit'&&Math.abs(b.z-exitZ)<.2));
 for(let n=.12;n<d-.18;n+=.1){const t=n/d,x=a[0]+dx*t,y=a[1]+dy*t,z=a[2]+dz*t;if(all.some(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h&&z>b.z&&z<b.z+b.d))return false}
 return true;
}
// Consistent perception for all three maintenance patrol groups. Emergency
// lighting still permits vision, while crouching and real solid cover matter.
function guardVision(e,a){
 const dx=e.p.x-a.x,dz=e.p.z-a.z,d=Math.hypot(dx,dz),yaw=Math.atan2(dx,-dz);
 const angle=Math.abs(Math.atan2(Math.sin(yaw-a.face),Math.cos(yaw-a.face)));
 const dark=!!(e.dark||e.isolated),range=e.on?20:e.duck?(dark?8.5:10):(dark?13.5:17);
 const near=d<(e.duck?1.9:3.0),inCone=angle<(e.duck?.92:1.04);
 const clear=(near||inCone&&d<range||e.input?.sprint&&d<10)&&Math.abs(e.p.y-a.y)<1.9&&clearRay(e,{x:a.x,y:a.y+1.50,z:a.z,id:'guard'});
 const visible=!!(clear&&(near||inCone&&d<range));
 const heard=!!(clear&&e.input?.sprint&&d<10);
 const rate=near?5.8:e.on?4.7:e.duck?2.1:3.5;
 return {visible,heard,rate,d,yaw};
}
class Service extends g.XscapeLockdown{
 constructor(opts={}){
  super(opts);this.index=3;this.level=g.XSCAPE_LEVELS[3];this.service=true;this.geometry=g.ServiceWing;this.restart(false);
 }
 restart(checkpoint){
  this.p={x:checkpoint?(this.corridorCheckpoint?3.8:3):1.7,y:0,z:checkpoint?(this.corridorCheckpoint?-35.5:-15.5):10,vx:0,vy:0,ground:true};this.eyeY=1.6;this.yaw=0;this.pitch=-.1;this.prev={};this.reach=null;this.health=100;this.lastHazard=-10;this.releaseOpen=false;this.escapeAt=0;this.corridorGuard=null;this.patrolsReady=false;this.blaster=false;this.fuse=false;this.relayPowered=false;this.pressureOff=false;this.securityPass=false;this.charge=100;this.nextAttack=0;this.attackAt=-10;this.attackKind='';this.beams3=[];this.lastDamage=-10;this.duck=false;this.caught=0;this.danger=0;this.stage=0;this.dark=!!(checkpoint&&this.corridorCheckpoint);this.corridorAt=this.dark?this.time:0;this.fighters=[];
  this.torch=true;this.on=false;this.battery=100;this.lightLift=this.itemLift=0;this.walkPhase=0;this.sprintBlend=0;this.bag=[];this.entryDoors=[];this.noticeTime=0;this.prompt='';this.planOpen=false;
  this.techGuard=null;this.isolated=!!(checkpoint&&this.corridorCheckpoint);this.baton=false;this.equippedWeapon='fists';this.combo=0;this.captureAt=null;this.nextPrisonPA=this.time+10;this.spanner=checkpoint;this.cartUnlocked=checkpoint;this.cartTravel=checkpoint?1:0;this.cartMoved=checkpoint;this.circuits=checkpoint?[false,true,true,true,false]:[true,false,true,false,true];this.powered=checkpoint;this.checkpoint=checkpoint;this.powerAt=checkpoint?this.time:-1;this.readPlan=checkpoint;this.guardLineUntil=0;this.guardCallAt=this.time+10;
  if(checkpoint&&this.corridorCheckpoint&&this.corridorProgress)Object.assign(this,this.corridorProgress);
 }
 previewCombat(){
  this.combatPreview=true;this.corridorCheckpoint=true;this.restart(true);this.corridorAt=this.time-7;this.spawnCorridorPatrols();
  const q=point(4,4);Object.assign(this.p,{x:q.x,z:q.z+3.1});this.yaw=0;this.pitch=-.10;this.on=true;
  const batonGuard=this.fighters[3];Object.assign(batonGuard,{...q,face:Math.PI,alert:1,lastSeen:this.time,seen:{x:this.p.x,z:this.p.z},next:this.time+3.0});
  this.fighters=[batonGuard,...this.fighters.slice(0,3)];this.nextPrisonPA=this.time+1;
 }
 // Inspection-only direct start, no patrol pressure while inspecting pickup.
 previewBaton(){
  this.previewCombat();this.combatPreview=false;this.baton=false;
  const guard=this.fighters.find(f=>f.kind==='baton'),q=point(4,4);
  Object.assign(this.p,{x:q.x,z:q.z+1.10});this.pitch=-.42;
  guard.hp=0;guard.downAt=this.time-1;guard.moving=false;guard.wind=0;
  g.XscapeDropBaton(this,guard);this.fighters=[guard];this.nextPrisonPA=this.time+90;
  this.notify('E · PICK UP BATON');
 }
 previewWeapons(){this.previewBaton();this.blaster=true;this.equippedWeapon='blaster';this.charge=100;this.notify('E · PICK UP BATON · 1/2/3 SWITCH');}

 noise(q,r){if(this.serviceGuard&&Math.hypot(q.x-this.serviceGuard.x,q.z-this.serviceGuard.z)<r)this.serviceGuard.lookUntil=this.time+2;}
 objective(){if(this.dark)return this.releaseOpen?'Reach the lit stairwell vestibule.':!this.fuse&&!this.relayPowered?'Search the west stores for a spare fuse.':!this.relayPowered?'Install the fuse at the electrical-room relay.':!this.pressureOff?'Relieve the pressure in the pump room.':!this.securityPass?'Search the records room for an exit security pass.':!this.blaster?'Find the blaster cabinet in the pump room.':'Use the security terminal in the final lobby.';return !this.spanner?'Search the laundry shelves for a workshop spanner.':!this.cartMoved?'Release the cart brake, then hold E to roll the cart aside.':!this.readPlan?'Read the maintenance plan in the workshop.':!this.powered?'Isolate washers and dryers; supply extractor, lights and door latch.':!this.isolated?'Avoid the patrol and reach the emergency isolation switch.':'Enter the dark service corridor.'}
 candidates(){return objects.filter(o=>(o.id!=='spanner'||!this.spanner)&&(o.id!=='fuse'||!this.fuse&&!this.relayPowered)&&(o.id!=='pass'||!this.securityPass)).map(o=>o.id==='cart'?{...o,x:-3.3*this.cartTravel}:o);}
 target(){
  const a=this.eye(),f=this.forward();return this.candidates().map(o=>{const d=[o.x-a[0],o.y-a[1],o.z-a[2]],r=Math.hypot(...d);return {o,r,s:d.reduce((sum,n,i)=>sum+n*f[i],0)/r}}).filter(a=>a.r<2.6&&a.s>.93&&clearRay(this,a.o)).sort((a,b)=>a.r-b.r)[0]?.o;
 }
 use(o){
  if(!o)return;

  if(o.id==='isolator'&&this.powered&&!this.isolated){this.isolated=true;this.darkenedAt=this.time;this.emit('crash');this.emit('gate');this.notify('EMERGENCY POWER CUT · USE FLASHLIGHT');}
  if(o.id==='spanner'){this.spanner=true;this.emit('key');this.notify('WORKSHOP SPANNER')}
  if(o.id==='cart'){this.cartPushing=true;if(!this.spanner){this.notify('The wheel brake is jammed.');this.emit('mjreject');}else if(!this.cartUnlocked){this.cartUnlocked=true;this.emit('cellbolt');this.notify('Brake released.')} }
  if(o.id==='plan'){this.planOpen=true;this.readPlan=true;this.emit('sheldon-file')}
  if(o.id.startsWith('circuit')){
   if(this.powered)return;
   const i=+o.id.at(-1);this.circuits[i]=!this.circuits[i];this.emit('click');
   if(this.circuits.every((v,n)=>v===[false,true,true,true,false][n])){
    this.powered=true;this.powerAt=this.time;this.checkpoint=true;this.emit('codecorrect');this.emit('gate');this.emit('checkpoint');this.notify('SERVICE POWER RESTORED');
   }
  }
  if(o.id==='power'&&!this.powered){this.notify('No power to the door latch.');this.emit('mjreject');}
  if(o.id==='fuse'){this.fuse=true;this.emit('key');this.notify('SPARE FUSE');this.rememberCorridor();}
  if(o.id==='relay'){
   if(!this.fuse&&!this.relayPowered){this.notify('The relay needs a replacement fuse.');this.emit('mjreject');}
   else if(!this.relayPowered){this.fuse=false;this.relayPowered=true;this.emit('codecorrect');this.notify('EXIT CIRCUIT RESTORED');this.rememberCorridor();}
  }
  if(o.id==='pass'){this.securityPass=true;this.emit('key');this.notify('SECURITY PASS');this.rememberCorridor();}
  if(o.id==='valve'&&!this.pressureOff){this.pressureOff=true;this.emit('gate');this.notify('PRESSURE RELEASED');this.rememberCorridor();}
  if(o.id==='armory'){
   if(!this.securityPass){this.notify('Security pass required.');this.emit('mjreject');}
   else if(!this.blaster){this.blaster=true;this.equippedWeapon='blaster';this.attackKind='';this.attackAt=-10;this.charge=100;this.on=false;this.emit('blaster');this.notify('PULSE BLASTER · 1 FISTS · 2 BATON · 3 BLASTER');this.rememberCorridor();}
  }
  if(o.id==='release'&&this.dark){
   if(!this.relayPowered||!this.pressureOff||!this.securityPass){this.notify(!this.relayPowered?'EXIT CIRCUIT OFFLINE':!this.pressureOff?'PRESSURE LOCK ACTIVE':'SECURITY PASS REQUIRED');this.emit('mjreject');}
   else if(!this.releaseOpen){this.releaseOpen=true;this.escapeAt=this.time;this.emit('gate');this.emit('alarm');this.notify('FIRE DOOR RELEASED');this.guardShout(2,"We know you're here!",0);}
  }
  if(o.id==='exit'&&!this.releaseOpen){this.notify('Use the security terminal in the lobby.');this.emit('mjreject');}


 }
 updateGuard(dt){
  if(this.dark){this.updateCorridorGuard(dt);return;}
  if(this.powered&&(this.p.z<-15.5||this.techGuard))this.updateTechGuard(dt);
  if(!this.powered||this.time-this.powerAt<4)return;
  if(!this.serviceGuard){this.serviceGuard={x:7.6,y:0,z:-4,row:0,scale:1,face:0,hp:1,hitAt:-10,entered:true,phase:0,alert:0,moving:false,point:1,steps:0,entering:true};this.emit('gate');this.guardShout(6,"What's going on?",0);this.serviceGuard.kind='ranged';this.fighters=[this.serviceGuard,...(this.techGuard?[this.techGuard]:[])]}
  const a=this.serviceGuard;
  if(a.hp<=0)return;
  if(a.entering){a.face=-Math.PI/2;a.x=Math.max(4,a.x-dt*1.35);a.phase+=dt*6.5;a.moving=true;if(a.x<=4){a.entering=false;this.emit('gate')}return;}
  const route=[[4,-4],[4,-10],[-2,-10],[-2,-4]],goal=route[a.point],dx=goal[0]-a.x,dz=goal[1]-a.z,d=Math.hypot(dx,dz);
  if(d<.13)a.point=(a.point+1)%route.length;
  const target=Math.atan2(dx,-dz),turn=Math.atan2(Math.sin(target-a.face),Math.cos(target-a.face));a.face+=clamp(turn,-dt*2.7,dt*2.7);
  const move=Math.min(d,dt*1.25);a.moving=Math.abs(turn)<.6;if(a.moving){a.x+=dx/d*move;a.z+=dz/d*move;a.phase+=move*5;a.steps+=move;}
  const px=this.p.x-a.x,pz=this.p.z-a.z,range=Math.hypot(px,pz),angle=Math.abs(Math.atan2(Math.sin(Math.atan2(px,-pz)-a.face),Math.cos(Math.atan2(px,-pz)-a.face)));
  const vision=guardVision(this,a),seen=vision.visible&&this.p.z> -13.6&&this.p.z<-.4;
  a.alert=clamp(a.alert+dt*(seen?vision.rate:-.55),0,1.08);this.danger=Math.max(this.techGuard?.alert||0,a.alert);
  if(a.alert>=.85&&seen){a.aiming=true;a.face=Math.atan2(px,-pz);a.moving=true;if(range>1.05){const speed=dt*2.8,nx=a.x+px/range*speed,nz=a.z+pz/range*speed;if(!solids(this).some(b=>b.y<1.5&&b.y+b.h>0&&nx>b.x-.20&&nx<b.x+b.w+.20&&nz>b.z-.20&&nz<b.z+b.d+.20)){a.x=nx;a.z=nz;}}else if(!a.wind){a.wind=this.time+.32;this.emit('guardattack');}if(a.wind&&this.time>=a.wind){a.wind=0;a.recover=this.time+.4;if(range<1.4&&!this.assist)this.fail('CAPTURED');}}
  if(a.alert<.60||!seen){a.aiming=false;a.wind=0;}
  if(a.steps>.8){a.steps=0;if(range<7)this.emit('guardstep')}
 }
 updateTechGuard(dt){
  if(!this.techGuard){
   const route=[[5.8,-18.3],[5.8,-28.3],[3.0,-28.3],[3.0,-18.3]];
   this.techGuard={x:5.8,y:0,z:-25.8,row:0,kind:'ranged',modelVariant:0,scale:1,face:Math.PI,hp:54,maxHP:54,hitAt:-10,entered:true,phase:0,alert:0,moving:false,point:0,steps:0,route,wind:0,stun:0,next:0};this.fighters.push(this.techGuard);
  }
  const a=this.techGuard;if(a.hp<=0||this.time<a.stun){a.moving=false;return;}
  const dx=this.p.x-a.x,dz=this.p.z-a.z,d=Math.hypot(dx,dz),yaw=Math.atan2(dx,-dz),delta=t=>Math.atan2(Math.sin(t-a.face),Math.cos(t-a.face));
  const vision=guardVision(this,a),visible=this.p.z<-14&&this.p.z>-32&&vision.visible;
  a.alert=clamp(a.alert+dt*(visible?vision.rate:-.38),0,1);a.aiming=visible&&a.alert>.7;this.danger=Math.max(this.danger,a.alert);
  if(a.wind){a.face=yaw;a.moving=false;if(this.time>=a.wind){a.wind=0;a.recover=this.time+.35;a.next=this.time+1.15;if(d<1.42&&visible&&!this.assist)this.fail('CAPTURED');}return;}
  if(a.recover>this.time){a.moving=false;return;}
  const chase=a.alert>.85&&visible;
  if(chase&&d<1.25&&this.time>=a.next){a.face=yaw;a.wind=this.time+.38;a.moving=false;this.emit('guardattack');return;}
  const [tx,tz]=chase?[this.p.x,this.p.z]:a.route[a.point],vx=tx-a.x,vz=tz-a.z,len=Math.hypot(vx,vz);
  if(!chase&&len<.15){a.point=(a.point+1)%a.route.length;return;}
  const angle=delta(Math.atan2(vx,-vz));a.face+=clamp(angle,-dt*4,dt*4);a.moving=false;
  if(len>.12&&Math.abs(angle)<.65&&!(chase&&d<1.06)){
   const speed=Math.min(len,dt*(chase?2.45:1.25)),valid=(x,z)=>x>2.05&&x<6.2&&z<-15&&z>-31&&!solids(this).some(b=>b.y<1.65&&b.y+b.h>0&&x>b.x-.23&&x<b.x+b.w+.23&&z>b.z-.23&&z<b.z+b.d+.23);
   for(const rot of [0,.62,-.62,1.2,-1.2]){
    const nx=a.x+(vx*Math.cos(rot)-vz*Math.sin(rot))/len*speed,nz=a.z+(vz*Math.cos(rot)+vx*Math.sin(rot))/len*speed;
    if(valid(nx,nz)&&Math.hypot(nx-this.p.x,nz-this.p.z)>.68){a.x=nx;a.z=nz;a.moving=true;a.phase+=speed*6;a.steps+=speed;break;}
   }
   if(a.steps>.85){a.steps=0;if(d<8)this.emit('guardstep');}
  }
 }
 rememberCorridor(){this.corridorProgress={fuse:this.fuse,relayPowered:this.relayPowered,pressureOff:this.pressureOff,securityPass:this.securityPass,blaster:this.blaster,baton:this.baton,equippedWeapon:g.XscapeEquippedWeapon(this)};this.emit('checkpoint');}
 guardPath(a,b){
  let start=tileAt(a.x,a.z);let startDetour=null;const centre=point(...start);if(!this.canGuard(centre.x,centre.z)){const near=[[1,0],[-1,0],[0,1],[0,-1]].map(([c,r])=>[start[0]+c,start[1]+r]).filter(v=>{const q=point(...v);return network.has(tileKey(...v))&&this.canGuard(q.x,q.z)}).sort((b,c)=>Math.hypot(point(...b).x-a.x,point(...b).z-a.z)-Math.hypot(point(...c).x-a.x,point(...c).z-a.z));if(near[0]){start=near[0];startDetour=point(...start);}}
  let end=tileAt(b.x,b.z);const mid=point(...end);if(!this.canGuard(mid.x,mid.z)){const near=[[1,0],[-1,0],[0,1],[0,-1]].map(([c,r])=>[end[0]+c,end[1]+r]).filter(v=>{const q=point(...v);return network.has(tileKey(...v))&&this.canGuard(q.x,q.z)}).sort((a,c)=>Math.hypot(point(...a).x-b.x,point(...a).z-b.z)-Math.hypot(point(...c).x-b.x,point(...c).z-b.z));if(near[0])end=near[0];}
  const goal=tileKey(...end),queue=[start],came=new Map([[tileKey(...start),null]]);
  for(let n=0;n<queue.length;n++){const q=queue[n],key=tileKey(...q);if(key===goal)break;
   for(const [dc,dr]of [[1,0],[-1,0],[0,1],[0,-1]]){const v=[q[0]+dc,q[1]+dr],k=tileKey(...v);const pos=point(...v);if(network.has(k)&&this.canGuard(pos.x,pos.z)&&!came.has(k)){came.set(k,key);queue.push(v);}}
  }
  if(!came.has(goal))return [];
  const route=[];for(let key=goal;key&&key!==tileKey(...start);key=came.get(key)){const [c,r]=key.split(',').map(Number);route.unshift(point(c,r));}if(startDetour)route.unshift(startDetour);route.push({x:b.x,z:b.z});return route;
 }
 canGuard(x,z){return inside(x,z)&&!solids(this).some(b=>b.y<1.6&&b.y+b.h>.15&&x>b.x-.23&&x<b.x+b.w+.23&&z>b.z-.23&&z<b.z+b.d+.23);}
 spawnCorridorPatrols(){
  const routes=[[[1,6],[1,5],[4,5],[4,2],[4,5],[1,5]],[[7,8],[6,7],[4,7],[4,12],[6,12],[8,11]],[[1,17],[1,12],[4,12],[4,18],[1,18]],[[8,20],[7,19],[4,19],[4,21],[6,21]]];
  this.fighters=routes.map((route,i)=>{const q=point(...route[0]);return {...q,y:0,variant:i%2,row:i%2,uniform:i,kind:i===3?'baton':'ranged',modelVariant:i===3?1:0,scale:[.97,1.08,1.02,1.12][i],face:0,hp:i%2?72:48,maxHP:i%2?72:48,hitAt:-10,entered:true,phase:i,alert:0,moving:false,point:1,steps:0,route:route.map(v=>point(...v)),path:[],pathAt:0,lastSeen:-20,next:0,stun:0,wind:0};});
  this.patrolsReady=true;this.corridorGuard=this.fighters[0];
 }
 corridorHit(n){if(this.assist||this.time-this.lastDamage<.8)return;this.lastDamage=this.time;this.health-=n;this.emit('hurt');if(this.health<=0)this.fail('OUT OF ENERGY · CHECKPOINT');}
 combatStrike(kind){
  if((!this.dark&&!(this.powered&&this.p.z<-14))||this.time<this.nextAttack)return;
  const fire=kind==='fire'&&this.blaster&&g.XscapeEquippedWeapon(this)==='blaster';if(fire&&this.charge<20){this.notify('BLASTER RECHARGING');return;}
  kind=fire?'fire':g.XscapeMeleeKind(this,kind);this.nextAttack=this.time+(fire?.46:kind==='kick'?.36:.26);this.attackAt=this.time;this.attackKind=kind;if(fire)this.charge-=20;this.emit(fire?'pulse':kind==='kick'?'kick':'punch');
  const eye=this.eye(),f=this.forward(),range=fire?22:kind==='kick'||kind==='baton'?2.05:1.65;
  const candidates=this.fighters.filter(a=>a.hp>0).map(a=>{const d=[a.x-eye[0],a.y+1.25-eye[1],a.z-eye[2]],r=Math.hypot(...d);return {a,r,score:d.reduce((s,v,i)=>s+v*f[i],0)/r};}).filter(v=>v.r<range&&v.score>(fire?.965:.62)&&clearRay(this,{x:v.a.x,y:1.25,z:v.a.z,id:'guard'})).sort((a,b)=>a.r-b.r);
  const target=candidates[0]?.a;if(fire)this.beams3.push({a:[eye[0]+f[0]*.8,eye[1]-.17,eye[2]+f[2]*.8],b:target?[target.x,1.2,target.z]:eye.map((v,i)=>v+f[i]*range),until:this.time+.13});
  if(!target)return;target.hp=Math.max(0,target.hp-(fire?26:kind==='baton'?34:kind==='kick'?24:19));target.hitAt=this.time;target.stun=this.time+.48;target.wind=0;target.alert=1;target.lastSeen=this.time;target.seen={x:this.p.x,z:this.p.z};target.next=this.time+.8;this.emit('guardhit:punch');
  if(!target.hp){target.downAt=this.time;target.moving=false;g.XscapeDropBaton(this,target);this.emit('guarddown');}
 }
 updateCorridorGuard(dt){
  if(!this.patrolsReady){if(this.time-this.corridorAt<.8)return;this.spawnCorridorPatrols();}
  this.danger=0;
  for(const a of this.fighters){
   if(a.hp<=0){a.moving=false;continue;}
   const dx=this.p.x-a.x,dz=this.p.z-a.z,d=Math.hypot(dx,dz),angle=Math.abs(Math.atan2(Math.sin(Math.atan2(dx,-dz)-a.face),Math.cos(Math.atan2(dx,-dz)-a.face)));
   const vision=guardVision(this,a),visible=vision.visible,heard=vision.heard;
   const previousAlert=a.alert;a.alert=clamp(a.alert+dt*(visible?vision.rate:heard?2.5:-.22),0,1);if(previousAlert<=.70&&a.alert>.70)a.pathAt=0;if(visible||heard){a.lastSeen=this.time;a.seen={x:this.p.x,z:this.p.z};}this.danger=Math.max(this.danger,a.alert);
   const chasing=a.alert>.70&&this.time-a.lastSeen<6;a.aiming=chasing&&visible;
   if(this.time<a.stun){a.moving=false;continue;}
   if(a.wind){a.moving=false;if(this.time>=a.wind){a.wind=0;a.recover=this.time+.35;a.next=this.time+1.35;if(d<1.42&&clearRay(this,{x:a.x,y:1.35,z:a.z,id:'guard'}))(this.assist?null:this.fail('CAPTURED'));}continue;}
   if(chasing&&d<1.25&&visible&&this.time>=a.next){a.face=Math.atan2(dx,-dz);a.wind=this.time+.55;a.moving=false;this.emit('guardattack');continue;}
   const goal=chasing?a.seen:a.route[a.point];
   if(!chasing&&Math.hypot(a.x-goal.x,a.z-goal.z)<.35){a.point=(a.point+1)%a.route.length;a.pathAt=0;}
   if(this.time>=a.pathAt||!a.path?.length){a.path=this.guardPath(a,goal);a.pathAt=this.time+(chasing?.28:2);}
   while(a.path.length&&Math.hypot(a.path[0].x-a.x,a.path[0].z-a.z)<.22)a.path.shift();
   const q=a.path[0];if(!q){a.moving=false;continue;}
   const vx=q.x-a.x,vz=q.z-a.z,len=Math.hypot(vx,vz)||1,face=Math.atan2(vx,-vz),turn=Math.atan2(Math.sin(face-a.face),Math.cos(face-a.face));a.face+=clamp(turn,-dt*(chasing?6:3),dt*(chasing?6:3));a.moving=Math.abs(turn)<(chasing?.75:.5)&&!(chasing&&d<1.08);
   if(a.moving){const speed=dt*(chasing?2.45:1.2),mx=vx/len*speed,mz=vz/len*speed,ox=a.x,oz=a.z;const spaced=(x,z)=>Math.hypot(x-this.p.x,z-this.p.z)>.66&&!this.fighters.some(b=>b!==a&&b.hp>0&&Math.hypot(b.x-x,b.z-z)<.6);
    if(this.canGuard(a.x+mx,a.z)&&spaced(a.x+mx,a.z))a.x+=mx;if(this.canGuard(a.x,a.z+mz)&&spaced(a.x,a.z+mz))a.z+=mz;
    const moved=Math.hypot(a.x-ox,a.z-oz);a.phase+=moved*6;a.steps+=moved;a.moving=moved>.001;if(a.steps>.85){a.steps=0;if(d<8)this.emit('guardstep');}
   }
  }
 }
 machineryStep(){}
 step(k={},dt=g.XSCAPE_STEP){
  if(this.result)return;this.time+=dt;this.noticeTime=Math.max(0,this.noticeTime-dt);
  if(this.caught){if(this.time>=this.caught){this.lives--;if(this.lives<=0)this.result='lost';else{this.serviceGuard=null;if(this.combatPreview)this.previewCombat();else this.restart(this.checkpoint);}}return;}
  if(this.planOpen){if(k.use&&!this.prev.use){this.planOpen=false;this.emit('click')}this.prev={...k};return;}
  this.input=k;this.yaw+=(k.lookX||0)+(+!!k.right-!!k.left)*dt*2.6;this.pitch=clamp(this.pitch+(k.lookY||0)+(+!!k.lookUp-!!k.lookDown)*dt*1.6,-1.31,1.2);
  this.duck=!!k.crouch;
  const moved=g.XscapeFPMove(this,k,dt,this.motionWorld||world);
  this.walkPhase+=moved*5;this.sprintBlend+=(Number(k.sprint&&moved>0)-this.sprintBlend)*dt*8;
  this.eyeY+=(this.p.y+(this.duck?.92:1.6)+Math.sin(this.walkPhase)*.018-this.eyeY)*Math.min(1,dt*18);
  if(this.walkPhase>Math.PI*2){this.walkPhase%=Math.PI*2;this.emit('step')}
  if(k.kick&&!this.prev.kick&&this.torch){this.on=!this.on;this.emit('click')}
  this.lightLift=clamp(this.lightLift+dt*(this.on?6:-5),0,1);
  if(this.on)this.battery=Math.max(0,this.battery-dt*.3);
  const o=this.target(),nearBaton=g.XscapeNearbyBaton(this);if(k.use&&!this.prev.use){if(nearBaton)g.XscapeTakeBaton(this,nearBaton);else if(o)this.use(o);else this.emit('mjreject');}
  if((o?.id==='cart'||this.cartPushing)&&k.use&&this.cartUnlocked&&!this.cartMoved){
   this.cartTravel=Math.min(1,this.cartTravel+dt*.45);if(this.cartTravel>=1){this.cartMoved=true;this.emit('cellbed');}
  }
  if(!k.use)this.cartPushing=false;
  g.XscapeSwitchWeapon(this,k);this.beams3=this.beams3.filter(b=>b.until>this.time);this.charge=Math.min(100,this.charge+dt*12);if(k.melee||k.punch)this.combatStrike(k.melee?'punch':g.XscapeEquippedWeapon(this)==='blaster'?'fire':'punch');
  g.XscapePrisonPA(this,!!(this.dark||this.powered));
  if(this.service&&this.isolated&&this.p.z<-34&&!this.dark){this.dark=true;this.on=false;this.corridorAt=this.time;this.corridorCheckpoint=true;this.corridorProgress=null;this.patrolsReady=false;this.fighters=[];this.emit('crash');this.emit('gate');this.emit('checkpoint');this.notify('POWER FAILURE');}
  this.updateGuard(dt);
  if(this.service&&Math.hypot(this.p.x-2.45,this.p.z+29)<1.5&&this.pitch>.12){const master=g.XSCAPE_MASTERS.find(m=>m.level===3);if(master)this.collectMaster(master.id)}
  this.prompt=nearBaton?'E · PICK UP BATON':o?(o.id==='cart'&&this.cartUnlocked&&!this.cartMoved?'Hold E to move cart':o.id.startsWith('circuit')?'Press E to switch '+o.name+' '+(this.circuits[+o.id.at(-1)]?'OFF':'ON'):'Press E to examine '+o.name.toLowerCase()):'';
  if(this.service&&this.releaseOpen&&this.p.z<exitZ-1.2)this.complete();
  this.prev={...k};
 }
}
function label(m,textType,x,y,z,w=2){m.label({origin:[x,y,z],right:[1,0,0],type:textType,w,h:.3});}
function fixedArt(m){
 for(const b of fixed)m.cub(b);
 for(const a of artwork)m.artwork(a);
 for(const [a,b,r,c]of pipes)m.limb(a,b,r,r,c,2,10);
 label(m,16,0,2.91,.16,2.8);label(m,17,3.8,2.91,-13.8,2.4);label(m,18,3.8,2.9,exitZ+.15,2.3);label(m,25,3.8,2.9,-31.6,2.3);label(m,13,0,3.2,11.87,3.5);
 for(const [r,type]of [[5,27],[7,28],[12,29],[19,30],[26,31]]){const q=point(4,r);m.cub(box(q.x,2.85,q.z,3.2,.17,.1,ink));label(m,type,q.x,2.94,q.z+.06,2.8);}
}
function dynamicArt(m,e){
 const doorProgress=e.powered?e.time-e.powerAt:0,guardDoor=doorProgress>4&&doorProgress<8;
 if(!guardDoor)m.cub(box(6.96,0,-4,.12,2.68,2.12,blue));
 for(const z of [-5.1,-2.9])m.cub(box(6.89,0,z,.23,2.7,.12,edge));
 const cart=cartBox(e);m.cub({...cart,h:.24});
 const cx=-3.3*e.cartTravel;
 for(const a of [-.95,.95])for(const z of [.57,1.53])m.limb([cx+a,.18,z],[cx+a,2.52,z],.035,.035,edge,2,9);
 for(const y of [.35,1.35,2.5]){for(const z of [.57,1.53])m.limb([cx-.95,y,z],[cx+.95,y,z],.027,.027,edge,2,8);for(const a of [-.95,.95])m.limb([cx+a,y,.57],[cx+a,y,1.53],.027,.027,edge,2,8);}
 for(let x=-.8;x<=.81;x+=.2)for(const z of [.57,1.53])m.limb([cx+x,.35,z],[cx+x,2.5,z],.012,.012,steel,2,6);
 for(let y=.55;y<2.5;y+=.2)for(const z of [.57,1.53])m.limb([cx-.95,y,z],[cx+.95,y,z],.012,.012,steel,2,6);
 for(let i=0;i<8;i++)m.cub(box(cx+(i%2?.43:-.43),.3+Math.floor(i/2)*.49,1.05,.82,.46,.82,i%3?paper:edge,4));for(const s of [-1,1])for(const t of [-1,1])m.limb([cart.x+.14+(s+1)*.84,.12,.64+(t+1)*.4],[cart.x+.14+(s+1)*.84,.12,.64+(t+1)*.4+.12],.11,.11,ink,2,10);
 m.cub(box(cx,.21,1.6,.18,.1,.13,e.cartUnlocked?[.25,.8,.5]:orange,3));
 if(!e.spanner){m.limb([5.5,1.54,8.28],[5.5,1.54,8.57],.025,.025,edge,2,8);for(const s of [-1,1])m.limb([5.5,1.54,8.3],[5.5+s*.055,1.54,8.21],.023,.023,edge,2,8);}
 for(let i=0;i<5;i++){
  const z=-5.3-i*.9,on=e.circuits[i];
  m.cub(box(-6.7,1.1,z,.17,.7,.72,ink));m.cub(box(-6.58,1.32,z,.13,.36,.15,edge));
  m.cub(box(-6.49,on?1.56:1.31,z,.14,.1,.22,on?[.3,.8,.54]:orange,3));
  m.label({origin:[-6.44,1.94,z],right:[0,0,-1],type:19+i,w:.72,h:.16}); // labels on the panel via front text; plan gives exact assignment
 }
 m.cub(box(3.8+gateOpen(e)*2.5,0,-14,2.1,2.59,.1,blue));
 const entry=e.isolated&&!e.dark?1:0;
 m.cub(box(3.8+entry*2.6,0,-32,2.55,2.65,.11,blue));
 m.cub(box(3.8+finalDoorOpen(e)*2.5,0,exitZ,2.18,2.55,.11,blue));
 m.cub(box(3.8+sectorDoorOpen(e)*2.5,0,gateZ,2.18,2.55,.11,blue));
 m.cub(box(6.45,1.04,-28.5,.20,.63,.48,ink));
 m.cub(box(6.32,1.30,-28.5,.13,.14,.25,e.isolated?[.1,.8,.45]:orange,3));
 for(const [o,done]of [[relayPoint,e.relayPowered],[releasePoint,e.releaseOpen]]){m.cub(box(o.x-.5,1.43,o.z-.13,.15,.14,.07,done?[.1,.8,.45]:orange,3));}
 if(!e.fuse&&!e.relayPowered){m.limb([fusePoint.x-.12,1.04,fusePoint.z],[fusePoint.x+.12,1.04,fusePoint.z],.045,.045,edge,2,10);}
 if(!e.securityPass)m.cub(box(passPoint.x,1.03,passPoint.z,.25,.015,.16,gold,3));
 const v=valvePoint,a=e.pressureOff?Math.PI/2:Math.sin(e.time)*.03;
 for(let i=0;i<12;i++){const t=i*Math.PI/6+a,u=t+Math.PI/6;m.limb([v.x+Math.cos(t)*.24,v.y+Math.sin(t)*.24,v.z],[v.x+Math.cos(u)*.24,v.y+Math.sin(u)*.24,v.z],.035,.035,orange,2,7);}
 for(let i=0;i<3;i++){const t=i*Math.PI*2/3+a;m.limb([v.x,v.y,v.z],[v.x+Math.cos(t)*.24,v.y+Math.sin(t)*.24,v.z],.022,.022,edge,2,7);}
 if(!e.blaster){const b=armoryPoint;m.cub(box(b.x,1.2,b.z,.65,.14,.15,edge));m.cub(box(b.x-.12,1.01,b.z,.1,.21,.11,ink));m.cub(box(b.x+.26,1.22,b.z,.09,.07,.07,[.15,.8,1],3));if(!e.securityPass)m.cub(box(b.x,1,b.z+.18,.9,.6,.04,blue));}
 for(const b of e.beams3)m.limb(b.a,b.b,.035,.012,[.4,.95,1],3,6);
 for(const guard of e.fighters)if(guard.hp>0&&guard.wind){m.cub(box(guard.x,2.1,guard.z,.13,.18,.04,[1,.3,.1],3));}

 if(e.dark&&e.time-e.corridorAt<.45)m.cub(box(3.8,2.7,-35,1.2,.03,.3,[1,.7,.2],3));
 const master=g.XSCAPE_MASTERS.find(m=>m.level===3);if(master&&!e.masterDiscs.has(master.id)&&!e.previousMasters.has(master.id))m.limb([2.45,2.1,-29],[2.45,2.13,-29],.14,.14,gold,2,16);
 const c=e.powered?[.28,.9,.57]:orange;m.cub(box(4.93,1.21,-13.78,.18,.36,.12,ink));m.cub(box(4.93,1.36,-13.69,.13,.08,.035,c,3));
 for(const z of [-18.1,-22.2,-26.2]){const a=e.powered?e.time*4:0;for(let i=0;i<4;i++){const t=a+i*Math.PI/2;m.limb([6.3,1.9,z],[6.3,1.9+Math.sin(t)*.43,z+Math.cos(t)*.43],.04,.12,steel,2,7)}}
}
function hud(v,e){
 const t=(s,y,c='#e6e9df',size=14)=>v.text(s,256,y,size,c,'center');
 v.rect(0,0,512,24,'#0c1024');v.text('04  SERVICE WING',9,16,14,'#e8c77d');v.text('LIVES '+e.lives,503,16,13,'#fff','right');v.text('HEALTH '+e.health+(g.XscapeEquippedWeapon(e)==='baton'?' · BATON':g.XscapeEquippedWeapon(e)==='blaster'?' · PULSE '+Math.floor(e.charge):''),256,16,12,e.health<40?'#ff8b67':'#e5e9dd','center');
 if(e.baton||e.blaster)g.XscapeWeaponHUD(v,e);v.rect(255,144,2,2,'#fff');v.rect(0,268,512,20,'#08101de8');t(e.prompt,282);
 if(e.dark&&e.time-e.corridorAt<4)v.text('F · FLASHLIGHT',256,45,13,'#e8c77d','center');
 if(e.time-Math.max(e.lastHazard,e.lastDamage)<.35)v.rect(0,24,512,244,'#b5482344');
 if(e.noticeTime>0){v.rect(25,223,462,22,'#060915df');t(e.notice,238,'#ffdc9b',13)}
 if(e.danger>.02){v.rect(195,34,122,16,'#080e18de');t(e.danger>=1?'SPOTTED':'SUSPICIOUS',46,'#ffb48c',12);v.rect(196,51,120*e.danger,2,'#ff8466')}
 if(e.planOpen){
  v.rect(83,46,346,208,'#c7c5aa');t('MAINTENANCE · NIGHT SHIFT',70,'#253234',18);
  t('POWER ROUTING / SERVICE DOOR',94,'#253234');
  ['1   WASHERS          ISOLATE','2   EXTRACTOR        SUPPLY','3   LIGHTS           SUPPLY','4   DOOR LATCH       SUPPLY','5   DRYERS           ISOLATE'].forEach((s,i)=>t(s,121+i*20,'#273639',15));
  t('Isolate = OFF    Supply = ON',227,'#273639',13);t('E · CLOSE',247,'#273639',12);
 }
 if(e.caught){v.rect(0,24,512,244,'rgba(0,0,0,'+clamp(1-(e.caught-e.time)/1.45,0,1)+')');t(e.notice||'CAPTURED',145,'#ffc4a0',24)}
}
g.ServiceWing={fixed:fixedArt,dynamic:dynamicArt,hud,world,hazards,guardVision,network,point,tileAt,exitZ,gateZ,objects};g.XscapeService=Service;
})(globalThis);
