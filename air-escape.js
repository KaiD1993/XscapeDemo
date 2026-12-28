/* XSCAPE: rooftop, third-person helicopter flight and airfield landing.
   Self-contained WebGL2 exterior renderer, original supplied GLB geometry. */
(function(g){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1));
const ROOF=52,HELI=[0,ROOF,-12],PAD=[0,3.09116268,-1670],PORT_SCALE=.018;
const PAD_RADIUS=12.6,TOUCH_RADIUS=8,APPROACH_RADIUS=24,SAFE_SPEED=4.2;
const L=g.XSCAPE_LEVELS,first=L.length;
const common={type:'air3d',theme:'roof',costume:'prison',need:0,cdGoal:0,solids:[],pickups:[],fighters:[]};
L.push(
 {...common,title:'ROOFTOP ESCAPE',setting:'CHICAGO STATE PRISON / ROOF',airPhase:'roof',goal:'Reach the waiting helicopter without standing in the searchlights.',tip:'WASD: walk. SHIFT: run. Click or drag: look. E: board the helicopter.'},
 {...common,title:'FLIGHT TO FREEDOM',setting:'CHICAGO / NIGHT FLIGHT',airPhase:'flight',goal:'Escape the city, receive the airfield coordinates and shake off security pursuit.',tip:'W/S: accelerate / reverse. A/D: strafe. Mouse or LEFT/RIGHT: turn. SPACE: climb. C: descend. Hold E to brake and receive the radio signal. Follow the mission markers.'},
 {...common,title:'THE AIRFIELD',setting:'PRIVATE AIRFIELD / FINAL APPROACH',airPhase:'landing',goal:'Slow down, align with the illuminated helipad and land safely.',tip:'WASD and mouse: steer. SPACE / C: altitude. Hold E to brake. Hold E + C near the helipad for assisted centering and descent.'}
);
const route=[[0,110,-320],[50,145,-720],[0,100,-1170],[0,48,-1460]];
const flightTasks=['LEAVE THE PRISON','RECEIVE THE RADIO SIGNAL','BREAK THE PURSUIT','APPROACH THE AIRFIELD'];
const flightRules={scanRange:65,scanHeight:26,scanSpeed:12,scanTime:3.2,evadeRange:240,evadeTime:3.5,evadeMinSpeed:32,evadeMinHeight:74,evadeMaxHeight:135};
const roofCover=[{x:-18,z:4,w:9,d:8,h:3.0},{x:9,z:7,w:8,d:6,h:2.5},{x:-21,z:-15,w:5,d:7,h:2},{x:19,z:-9,w:5,d:9,h:2}];
const buildingList=[],rng=(()=>{let s=294831;return()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})();
function building(x,z,w,d,h,kind=0){
 if(kind>=4&&kind<=6)for(let i=buildingList.length-1;i>=0;i--){const b=buildingList[i];if(Math.abs(x-b.x)<(w+b.w)/2+1&&Math.abs(z-b.z)<(d+b.d)/2+1)buildingList.splice(i,1);}
 buildingList.push({x,z,w,d,h,kind});
}
for(let row=0;row<12;row++)for(let col=-8;col<=8;col++){
 const z=-104-row*59,x=col*57+12;
 if(Math.abs(x)<53||Math.abs(z+460)<51||x>340)continue;
 const downtown=row>=2&&row<=8&&Math.abs(col)<5;
 const w=25+rng()*17,d=27+rng()*16,h=downtown?24+rng()*103:8+rng()*31;
 building(x+(rng()-.5)*8,z+(rng()-.5)*8,w,d,h,Math.floor(rng()*4));
}
// Stylized recognizable Chicago silhouettes (not a geographic reconstruction).
building(-125,-370,45,43,173,4);building(129,-590,39,42,144,5);building(-209,-595,44,44,116,6);
for(let row=0;row<7;row++)for(let col=-8;col<=8;col++){
 const z=-850-row*73,x=col*55+14;if(Math.abs(x)<65||x>340||rng()<.22)continue;
 building(x,z,20+rng()*15,20+rng()*12,5+rng()*11,7);
}
// Low-rise frontage on either side of the prison (not inside its fence).
for(const side of [-1,1])for(const x of [142,192,242,292,342,392,442]){
 if(side>0&&x>330)continue;
 for(const z of [-38,45,119])building(side*x,z,28+rng()*8,22+rng()*6,7+rng()*9,7);
}
// Keep the playable central roof exactly as before; attach a larger prison
// campus around it, with collision geometry for the lower wings and towers.
const prisonBounds={x:93,front:65,back:-69};
const prisonWings=[{x:-56,z:-4,w:49,d:42,h:26},{x:56,z:-4,w:49,d:42,h:26},{x:0,z:-49,w:102,d:22,h:21},{x:0,z:40,w:39,d:18,h:12}];
const prisonTowers=[-1,1].flatMap(side=>[-61,57].map(z=>({x:side*84,z,w:7.8,d:7.8,h:16})));
const prisonLinks=[{x:-29,z:-4,w:9,d:13,h:16},{x:29,z:-4,w:9,d:13,h:16},{x:0,z:-33,w:17,d:14,h:14}];
const prisonObstacles=[...prisonWings,...prisonTowers,...prisonLinks];
function prisonSolid(p){return prisonObstacles.some(b=>nearBox(p,b,2)&&p.y<b.h+2)||(p.y<8&&(Math.abs(Math.abs(p.x)-prisonBounds.x)<2.5&&p.z>=prisonBounds.back-2&&p.z<=prisonBounds.front+2||Math.abs(p.z-prisonBounds.back)<2.5&&Math.abs(p.x)<prisonBounds.x+2||Math.abs(p.z-prisonBounds.front)<2.5&&Math.abs(p.x)>8&&Math.abs(p.x)<prisonBounds.x+2));}
function surface(x,z){if(Math.hypot(x-PAD[0],z-PAD[2])<PAD_RADIUS)return PAD[1];return 0}
function nearBox(p,b,pad=.5){return Math.abs(p.x-b.x)<b.w/2+pad&&Math.abs(p.z-b.z)<b.d/2+pad}
const ang=(a)=>Math.atan2(Math.sin(a),Math.cos(a));
class AirEscape extends g.Xscape{
 constructor(i,opts={}){super(i,opts);this.air=true;this.phase=this.level.airPhase;this.health=100;this.prev={};this.yaw=0;this.pitch=0;this.bank=0;this.tilt=0;this.rotor=0;this.speed=0;this.fuel=100;this.nav=0;this.signal=0;this.evasion=0;this.lockOn=0;this.pursuer=null;this.pursuitAt=0;this.exposure=0;this.boarding=0;this.landed=false;this.settle=0;this.approachCheckpoint=false;this.prompt=this.level.goal;this.p=this.phase==='roof'?{x:0,y:ROOF,z:21,vx:0,vy:0,vz:0,ground:true}:this.phase==='flight'?{x:HELI[0],y:ROOF+.2,z:HELI[2],vx:0,vy:0,vz:0,ground:false}:{x:0,y:48,z:-1460,vx:0,vy:0,vz:-10,ground:false};if(opts.arrival&&this.phase==='landing'){Object.assign(this.p,opts.arrival.p);this.yaw=opts.arrival.yaw;this.fuel=opts.arrival.fuel}this.rotor=this.phase==='roof'?0:1;this.check={p:{...this.p},yaw:this.yaw,nav:0,fuel:this.fuel};}
 objective(){return this.prompt}
 target(){return this.phase==='roof'?HELI:this.phase==='flight'?route[Math.min(this.nav,route.length-1)]:PAD}
 forward(){return [Math.sin(this.yaw)*Math.cos(this.pitch),Math.sin(this.pitch),-Math.cos(this.yaw)*Math.cos(this.pitch)]}
 lights(){return [-1,1].map((s,i)=>[s*(9+14*Math.sin(this.time*.40+i*1.7)),ROOF+.1,4+19*Math.sin(this.time*.28+i*2.1)])}
 blocked(x,z){return Math.abs(x)>25.9||Math.abs(z)>25.9||roofCover.some(b=>nearBox({x,z},b,.42))||(Math.hypot(x-HELI[0],z-HELI[2])<1.6)}
 resetFlight(why){if(!this.assist)this.lives--;this.emit('hurt:'+why);if(this.lives<=0){this.reason=why;this.result='lost';return}this.p={...this.check.p};this.yaw=this.check.yaw;this.nav=this.check.nav;this.signal=0;this.evasion=0;this.lockOn=0;this.pursuer=null;this.pursuitAt=this.time;this.fuel=Math.max(40,this.check.fuel);this.health=100;this.exposure=0;this.speed=0;this.bank=this.tilt=0;this.notify(why+' · CHECKPOINT');}
 advanceFlight(){
  this.nav++;this.signal=this.evasion=this.lockOn=0;this.pursuer=null;this.pursuitAt=this.time;
  this.emit('checkpoint');this.check={p:{...this.p},yaw:this.yaw,nav:this.nav,fuel:this.fuel};
  const messages=['','RADIO CONTACT · HOLD E INSIDE THE BLUE ZONE','SIGNAL RECEIVED · SECURITY AIRCRAFT IN PURSUIT','PURSUIT LOST · AIRFIELD COORDINATES CONFIRMED',''];
  if(this.nav===route.length){this.complete();return}if(this.nav===2)this.emit('alarm');this.notify(messages[this.nav]);
 }
 previewFlight(stage){
  if(this.phase!=='flight'||![1,2].includes(stage))return;
  const q=route[stage];this.nav=stage;this.p={x:q[0],y:q[1],z:q[2]+(stage===1?38:200),vx:0,vy:0,vz:0,ground:false};
  this.yaw=0;this.signal=this.evasion=this.lockOn=0;this.pursuer=null;this.pursuitAt=this.time;this.fuel=92;this.check={p:{...this.p},yaw:0,nav:stage,fuel:this.fuel};
  this.prompt=flightTasks[stage];
 }
 updateFlightMission(k,dt,onRoof){
  const p=this.p,q=route[this.nav],d=Math.hypot(p.x-q[0],p.z-q[2]),height=p.y-q[1],R=flightRules;
  if(this.nav===1){
   const inZone=d<R.scanRange&&Math.abs(height)<R.scanHeight,locked=inZone&&k.use&&this.speed<R.scanSpeed;
   this.signal=clamp(this.signal+dt*(locked?1/R.scanTime:-.42),0,1);
   if(this.signal>=1){this.advanceFlight();return;}
   this.prompt=height<-R.scanHeight?'SPACE · CLIMB TO 145 M':height>R.scanHeight?'C · DESCEND TO 145 M':d>105?'REACH THE BLUE RADIO ZONE':!inZone?'HOLD E TO BRAKE · ENTER THE RADIO ZONE':!locked?'HOLD E · STABILIZE FOR RADIO CONTACT':'RECEIVING COORDINATES · '+Math.round(this.signal*100)+'%';return;
  }
  if(this.nav===2){
   if(!this.pursuer)this.pursuer={x:p.x+37,y:p.y+16,z:p.z-65};
   const a=this.pursuer,age=this.time-this.pursuitAt,side=40*Math.cos(age*.72),ahead=-68+12*Math.sin(age*.65);
   // Arcade pursuer follows at a limited rate; its red beacon and the lock meter
   // are the warning, not a realistic aircraft simulation.
   const goal={x:p.x+side,y:p.y+14+7*Math.sin(age),z:p.z+ahead},vx=goal.x-a.x,vy=goal.y-a.y,vz=goal.z-a.z,dist=Math.hypot(vx,vy,vz)||1,move=Math.min(dist,55*dt);
   a.x+=vx/dist*move;a.y+=vy/dist*move;a.z+=vz/dist*move;a.yaw=Math.atan2(p.x-a.x,a.z-p.z);
   const fast=this.speed>=R.evadeMinSpeed,alt=p.y>=R.evadeMinHeight&&p.y<=R.evadeMaxHeight,close=Math.hypot(a.x-p.x,a.y-p.y,a.z-p.z)<95;
   this.lockOn=clamp(this.lockOn+dt*(age<6?-.2:close&&(!fast||!alt)?.18:-.24),0,1);
   if(this.lockOn>=1){this.resetFlight('SECURITY LOCK ON');return}
   const through=d<R.evadeRange&&fast&&alt;
   this.evasion=clamp(this.evasion+dt*(through?1/R.evadeTime:-.16),0,1);
   if(this.evasion>=1&&d<105){this.advanceFlight();return}
   this.prompt=!alt?(p.y<R.evadeMinHeight?'SPACE · RETURN TO THE GREEN ALTITUDE BAND':'C · DESCEND TO THE GREEN ALTITUDE BAND'):!fast?'W · KEEP MOVING TO BREAK THE LOCK':d>=R.evadeRange?'OUTRUN SECURITY · FOLLOW THE GREEN BEACON':'BREAKING THE LOCK · '+Math.round(this.evasion*100)+'%';return;
  }
  if(d<(this.nav===3?45:85)&&height>=-30&&height<=100){this.advanceFlight();return}
  this.prompt=p.y<ROOF+8&&onRoof?'SPACE · CLIMB ABOVE THE ROOF':height<-25?'SPACE · CLIMB TO '+q[1]+' M':height>85?'C · DESCEND TOWARD '+q[1]+' M':flightTasks[this.nav]+' · FOLLOW THE BEACON';
 }
 step(k={},dt=1/120){if(this.result||dt<=0)return;this.time+=dt;this.noticeTime=Math.max(0,this.noticeTime-dt);this.input=k;
  if(this.phase==='roof'){
   if(this.boarding){this.boarding+=dt;this.rotor=Math.min(1,this.boarding*.48);this.prompt='ENGINE START · PREPARE FOR TAKEOFF';if(this.boarding>=3.2)this.complete();return}
   this.yaw+=k.lookX||0;this.yaw+=((k.right?1:0)-(k.left?1:0))*dt*1.6;this.pitch=clamp(this.pitch+(k.lookY||0),-.9,.85);
   const f=(k.up?1:0)-(k.down?1:0),s=(k.strafeRight?1:0)-(k.strafeLeft?1:0),speed=k.sprint?6:3.5,n=Math.max(1,Math.hypot(f,s));
   const vx=(Math.sin(this.yaw)*f+Math.cos(this.yaw)*s)*speed/n,vz=(-Math.cos(this.yaw)*f+Math.sin(this.yaw)*s)*speed/n;
   if(!this.blocked(this.p.x+vx*dt,this.p.z))this.p.x+=vx*dt;if(!this.blocked(this.p.x,this.p.z+vz*dt))this.p.z+=vz*dt;this.p.vx=vx;this.p.vz=vz;
   const near=Math.hypot(this.p.x-HELI[0],this.p.z-HELI[2])<5.2;
   const covered=roofCover.some(b=>nearBox(this.p,b,1.8));
   const lit=!covered&&this.lights().some(q=>Math.hypot(this.p.x-q[0],this.p.z-q[2])<3.7);
   this.exposure=clamp(this.exposure+dt*(lit?.43:-.27),0,1);
   if(this.exposure>=1){this.p.x=0;this.p.z=21;this.resetFlight('SEARCHLIGHT DETECTED');return}
   this.prompt=near?'E / USE · BOARD HELICOPTER':this.exposure>.25?'MOVE OUT OF THE SEARCHLIGHT':'REACH THE WAITING HELICOPTER';
   if(near&&k.use&&!this.prev.use){this.boarding=.01;this.emit('gate');this.p.vx=this.p.vz=0;}
  }else if(this.landed){
   this.settle+=dt;this.rotor=Math.max(0,this.rotor-dt*.24);this.prompt='LANDED · PRIVATE AIRFIELD';if(this.settle>=4)this.complete();
  }else{
   const p=this.p,turn=((k.right?1:0)-(k.left?1:0))*1.15;this.yaw=ang(this.yaw+(k.lookX||0)*.43+turn*dt);this.pitch=clamp(this.pitch+(k.lookY||0)*.35,-.3,.35);
   const f=(k.up?1:0)-(k.down?1:0),s=(k.strafeRight?1:0)-(k.strafeLeft?1:0),vert=(k.jump?1:0)-(k.crouch?1:0);
   const landing=this.phase==='landing',maxSpeed=landing?25:68;
   const speed=f>=0?f*maxSpeed:f*12,side=s*(landing?14:23);
   const vx=Math.sin(this.yaw)*speed+Math.cos(this.yaw)*side,vz=-Math.cos(this.yaw)*speed+Math.sin(this.yaw)*side;
   const padDistance=Math.hypot(p.x-PAD[0],p.z-PAD[2]),padHeight=p.y-PAD[1];
   // A nearby missed approach no longer costs the entire flight from the airfield entry.
   if(landing&&!this.approachCheckpoint&&padDistance<50&&padHeight>=8&&padHeight<65){
    this.approachCheckpoint=true;this.check={p:{...p,y:Math.max(p.y,PAD[1]+19),vx:0,vy:0,vz:0},yaw:this.yaw,nav:this.nav,fuel:this.fuel};this.emit('checkpoint');
   }
   // Holding BRAKE + DESCEND without directional input engages a gentle final approach.
   // Releasing either button or steering manually immediately disengages centering.
   const assistLanding=landing&&k.use&&k.crouch&&!k.jump&&!f&&!s&&padDistance<APPROACH_RADIUS&&padHeight<24&&padHeight>=0;
   const centering=assistLanding&&padDistance>2.0,guideSpeed=centering?Math.min(3.2,padDistance*.7):0;
   const targetVX=centering?(PAD[0]-p.x)/padDistance*guideSpeed:k.use?0:vx,targetVZ=centering?(PAD[2]-p.z)/padDistance*guideSpeed:k.use?0:vz;
   const response=1-Math.exp(-dt*(k.use?3.5:f||s?1.5:.85));
   p.vx=mix(p.vx,targetVX,response);p.vz=mix(p.vz,targetVZ,response);
   const horizontalSpeed=Math.hypot(p.vx,p.vz),finalDescent=landing&&padDistance<PAD_RADIUS+1&&padHeight<18&&horizontalSpeed<SAFE_SPEED;
   const alignFirst=assistLanding&&(padDistance>TOUCH_RADIUS-2||horizontalSpeed>=SAFE_SPEED);
   const desiredVY=alignFirst?Math.max(0,Math.min(2,(2-padHeight)*2)):vert*(landing?(vert<0&&finalDescent?2:6):13);
   p.vy=mix(p.vy,desiredVY,1-Math.exp(-dt*(assistLanding?5:2.4)));
   this.landingAssist=assistLanding;
   const next={x:p.x+p.vx*dt,y:p.y+p.vy*dt,z:p.z+p.vz*dt};
   this.bank=mix(this.bank,-s*.18-turn*.06,dt*3);this.tilt=mix(this.tilt,f*.10,dt*3);
   this.speed=Math.hypot(p.vx,p.vz);this.fuel=Math.max(0,this.fuel-dt*(.10+this.speed*.004));
   if(Math.abs(next.x)>650||next.z>210||next.z<-1930||next.y>330){this.notify('RETURN TO THE FLIGHT AREA');next.x=clamp(next.x,-650,650);next.z=clamp(next.z,-1930,210);next.y=Math.min(330,next.y);}
   const onRoof=Math.abs(next.x)<27&&Math.abs(next.z)<27,ground=onRoof?ROOF:surface(next.x,next.z);
   if(prisonSolid(next)||([{x:12-7.7,z:-490,w:2.1,d:3.8,h:43},{x:12+7.7,z:-490,w:2.1,d:3.8,h:43},{x:12-7.7,z:-428,w:2.1,d:3.8,h:43},{x:12+7.7,z:-428,w:2.1,d:3.8,h:43},{x:12,z:-459,w:15,d:108,h:5}].some(b=>nearBox(next,b,2)&&next.y<b.h+2))||buildingList.some(b=>nearBox(next,b,3)&&next.y<b.h+(b.kind>=4&&b.kind<=6?46:4))||([ {x:-49,z:-1740,w:49,d:35,h:11},{x:57,z:-1603,w:9,d:9,h:19},{x:48,z:-1602,w:19,d:12,h:5}].some(b=>nearBox(next,b,3)&&next.y<b.h+3))){this.resetFlight('BUILDING COLLISION');return}
   if(next.y<=ground+.08){
    const touchdownDistance=Math.hypot(next.x-PAD[0],next.z-PAD[2]);
    const safe=landing&&touchdownDistance<=TOUCH_RADIUS&&this.speed<=SAFE_SPEED&&Math.abs(p.vy)<=3.8;
    if(safe){Object.assign(p,{x:next.x,y:PAD[1],z:next.z,vx:0,vy:0,vz:0,ground:true});this.landed=true;this.speed=0;this.bank=this.tilt=0;this.emit('land');return;}
    if(landing&&touchdownDistance<PAD_RADIUS&&this.speed<=SAFE_SPEED&&Math.abs(p.vy)<=3.8){
     // Slow contact on the outer rim is a recoverable hover, not a crash.
     next.y=PAD[1]+.65;p.vy=0;this.notify('MOVE TOWARD THE CENTER · E + C');
    }else if(onRoof&&this.phase==='flight'&&this.nav===0){next.y=ROOF+.08;p.vy=Math.max(0,p.vy);p.vx=p.vz=0;this.notify('SPACE · LIFT OFF BEFORE FLYING');}
    else{this.resetFlight('UNSAFE TOUCHDOWN');return}
   }
   Object.assign(p,next);if(this.fuel<=0){this.resetFlight('FUEL EMPTY');return}
   if(!landing){
    this.updateFlightMission(k,dt,onRoof);if(this.result)return;
   }else{const d=Math.hypot(p.x-PAD[0],p.z-PAD[2]);this.prompt=this.landingAssist?(d>TOUCH_RADIUS-2?'LANDING ASSIST · CENTERING':'LANDING ASSIST · DESCENDING'):d>APPROACH_RADIUS?'ALIGN WITH THE HELIPAD · '+Math.round(d)+' M':this.speed>SAFE_SPEED?'HOLD E · REDUCE SPEED':'HOLD E + C · ASSISTED LANDING';}
  }
  this.prev={...k};
 }
}
g.XscapeAir=AirEscape;g.XscapeAirRoute={first,roof:first,flight:first+1,landing:first+2,route,PAD,HELI,buildingList,flightTasks,flightRules};
/* Exterior mesh creation. World geometry is batched and cached; the supplied
   model textures are uploaded once, not rebuilt during flight. */
function mesh(){
 const v=[];
 function tri(a,b,c,color,mat=0,uv=[[0,0],[1,0],[1,1]]){const n=unit(cross(sub(b,a),sub(c,a)));[a,b,c].forEach((p,i)=>v.push(...p,...n,...color,...uv[i],mat))}
 function quad(a,b,c,d,col,mat=0){tri(a,b,c,col,mat);tri(a,c,d,col,mat,[[0,0],[1,1],[0,1]])}
 function box(x,y,z,w,h,d,col,mat=0){
  const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y+h,z-d/2],e=[x-w/2,y+h,z-d/2],f=add(a,[0,0,d]),j=add(b,[0,0,d]),k=add(c,[0,0,d]),l=add(e,[0,0,d]);
  quad(b,a,e,c,col,mat);quad(f,j,k,l,col,mat);quad(a,f,l,e,col,mat);quad(j,b,c,k,col,mat);quad(e,l,k,c,col,mat===1?2:mat);quad(a,b,j,f,col,mat);
 }
 function disc(x,y,z,r,col,mat=0,n=48){for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n;tri([x,y,z],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[x+r*Math.cos(a),y,z+r*Math.sin(a)],col,mat)}}
 function ring(x,y,z,r,w,col,mat=0){for(let i=0;i<64;i++){const a=i*TAU/64,b=(i+1)*TAU/64,pt=(a,r)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)];quad(pt(a,r),pt(a,r-w),pt(b,r-w),pt(b,r),col,mat)}}
 function segment(a,b,r0,r1,col,mat=0,n=10){let z=unit(sub(b,a)),x=unit(cross(Math.abs(z[1])>.9?[1,0,0]:[0,1,0],z)),y=cross(z,x);for(let i=0;i<n;i++){let p=i*TAU/n,q=(i+1)*TAU/n,dir=t=>add(mul(x,Math.cos(t)),mul(y,Math.sin(t)));quad(add(a,mul(dir(p),r0)),add(a,mul(dir(q),r0)),add(b,mul(dir(q),r1)),add(b,mul(dir(p),r1)),col,mat)}}
 return {v,tri,quad,box,disc,ring,segment};
}
// Original stylized city: a shared layout for the title flight and playable air route.
const cityPalette=[[.68,.46,.34],[.78,.65,.49],[.47,.65,.68],[.74,.72,.60],[.45,.52,.62],[.73,.54,.42],[.61,.71,.64],[.83,.72,.55],[.55,.61,.72],[.64,.42,.35]];
const cityRandom=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function terrainHeight(x,z){const edge=Math.max(Math.abs(x)-665,-z-1950,z-235,0);return Math.min(115,edge*.075)*(0.43+.32*Math.sin(x*.006+z*.003)+.22*Math.cos(z*.009-x*.004));}
function cityTree(m,x,z,h,rand,y=0){
 const trunk=[.32,.23,.14],leaf=[[.20,.43,.20],[.34,.53,.19],[.16,.37,.22],[.45,.57,.23]][Math.floor(rand()*4)];
 m.segment([x,y,z],[x,y+h*.68,z],h*.052,h*.025,trunk,0,5);
 // Overlapping convex crowns instead of cones-only silhouettes.
 for(let i=0;i<3;i++){let a=i*2.094+rand()*.45,r=h*(.22+rand()*.075),cx=x+Math.sin(a)*h*.12,cz=z+Math.cos(a)*h*.12,cy=y+h*(.58+i*.10);
  m.segment([cx,cy-r*.60,cz],[cx,cy,cz],r*.42,r,leaf,0,7);
  m.segment([cx,cy,cz],[cx,cy+r*.8,cz],r,r*.13,leaf.map(v=>v*1.08),0,7);
 }
}
function bridge(m,x,z){
 const red=[.76,.19,.09],rail=[.62,.22,.11],road=[.19,.20,.22],span=108,deck=4.2;
 m.box(x,deck-.8,z,15,.8,span,red);m.box(x,deck,z,13,.15,span,road,9);
 for(const side of [-1,1]){
  const X=x+side*7.7;m.box(X,deck,z,.34,1.05,span,rail);
  for(const dz of [-31,31]){m.box(X-.05,0,z+dz,2.1,43,3.8,red);m.box(X-.05,40.5,z+dz,2.75,2.4,4.35,rail);}
  const cableY=d=>Math.abs(d)<=31?15+27*(d/31)**2:42-(Math.abs(d)-31)*36/23;
  for(let d=-54;d<54;d+=3){m.segment([X,cableY(d),z+d],[X,cableY(d+3),z+d+3],.24,.24,red,0,6);if(d%6===0)m.segment([X,deck+.2,z+d],[X,cableY(d),z+d],.075,.075,rail,0,4);}
 }
 for(const dz of [-31,31])for(const Y of [20,32,41])m.box(x,Y,z+dz,16.3,1.3,3.4,red);
 for(let d=-50;d<54;d+=8)m.box(x,deck+.17,z+d,.16,.025,3.8,[.93,.77,.32],3);
 // Sloping approach ramps, keeping the deck physically connected to the street.
 for(const side of [-1,1]){let a=z+side*54,b=z+side*84;m.quad([x-6.5,deck+.15,a],[x+6.5,deck+.15,a],[x+6.5,.20,b],[x-6.5,.20,b],road,9);}
}
function world(){
 const m=mesh(),con=[.40,.43,.45],asphalt=[.19,.21,.23],gold=[.92,.76,.34],white=[.87,.88,.79],green=[.29,.43,.20],glass=[.23,.31,.39];
 const rand=cityRandom(8721),grass=[[.34,.52,.21],[.43,.57,.25],[.25,.44,.20],[.52,.62,.31]];
 m.box(0,-.85,-850,4200,.80,4300,green,5);
 // Distant green hills extend past the play area and disappear in atmospheric haze.
 for(let z=-3000;z<950;z+=48)for(let x=-2040;x<2040;x+=48){
  if(Math.abs(x)<670&&z>-1950&&z<240)continue;
  const h=terrainHeight,c=grass[Math.floor(rand()*grass.length)].map(v=>v*.92);
  m.quad([x,h(x,z),z],[x,h(x,z+48),z+48],[x+48,h(x+48,z+48),z+48],[x+48,h(x+48,z),z],c,5);
 }
 m.box(745,.025,-460,760,.045,1100,[.13,.37,.48],4);
 // A real, connected street grid: physical roads rather than a giant
 // asphalt rectangle. The wider ring joins each street at both ends.
 // Separate, ordered road/marking heights prevent coplanar overlap.
 const roadH=.145,roadV=.105,lineH=.178;
 function roadX(z,x0,x1,w=10,y=roadH){m.box((x0+x1)/2,y-.045,z,x1-x0,.045,w,asphalt,9);}
 function roadZ(x,z0,z1,w=10,y=roadV){m.box(x,y-.045,(z0+z1)/2,w,.045,z1-z0,asphalt,9);}
 const left=-478,right=350,north=-805,south=-74.5;
 for(let c=-8;c<=5;c++)for(let r=0;r<12;r++){
  const x=c*57+12,z=-104-r*59;if(Math.abs(z+459)<52)continue;
  m.box(x,.12,z,48,.15,48,[.60,.60,.53],2);
  m.box(x,.28,z,43,.035,43,grass[Math.floor(rand()*4)],5);
  // Sidewalk corners are shared by the horizontal strips, not doubled.
  for(const side of [-1,1]){m.box(x+side*22.2,.32,z,2.4,.035,41.6,[.72,.69,.60],2);m.box(x,.32,z+side*22.2,46,.035,2.4,[.72,.69,.60],2);}
  if(rand()<.68){cityTree(m,x-19,z-20,4+rand()*3,rand,.36);cityTree(m,x+19,z+20,4+rand()*3,rand,.36);}
 }
 roadZ(left,north,97,13);roadZ(right,north,97,13);
 for(let c=-8;c<=5;c++){const x=c*57+40.5;roadZ(x,-419.5,south);roadZ(x,north,-498.5);}
 // Outlying loop joins the downtown and suburban streets. East lake shore
 // uses a boulevard instead of leaving roads suspended at their ends.
 roadX(north,left,right,13);roadX(south,left,right,12);
 roadX(97,left,right,13);for(const x of [-418,-367,-317,-267,-217,-167,167,217,267,317])roadZ(x,-74.5,145,8);roadX(0,left,-110,9);roadX(0,110,right,9);roadZ(left,97,145,13);roadX(145,left,right,12);roadZ(right,97,145,13);
 // Connected forecourt bypass goes around the perimeter and to city.
 for(const x of [-110,110]){roadZ(x,south,97,12);roadZ(x,-400,south,9);}
 // The river is continuous beneath its bridges and meets the eastern lake;
 // the western end is beyond the developed blocks and disappears in haze.
 m.box(-345,.34,-459,1420,.04,79,[.10,.35,.46],4);
 for(const side of [-1,1]){m.box(-60,.39,-459+side*41,785,.18,2.5,[.60,.55,.44],2);m.box(-60,.40,-459+side*45,785,.12,5,[.74,.68,.54],2);}
 // Every continuous north/south lane has a crossing (some are scenic
 // smaller spans), or turns into the riverside roads at the bank.
 for(const x of [left,right,...[-7,-4,-1,2,5].map(c=>c*57+40.5)]){
  if(Math.abs(x-12)<35)continue;
  m.box(x,.41,-459,12,.9,93,[.31,.34,.34],2);
  for(let side of [-1,1])m.box(x+side*5.9,1.31,-459,.25,.8,93,[.56,.57,.53]);
  for(const side of [-1,1]){const a=-459+side*46.5,b=-459+side*58;m.quad([x-5.8,1.31,a],[x+5.8,1.31,a],[x+5.8,roadV,b],[x-5.8,roadV,b],asphalt,9);}
 }
 roadX(-401,left,right,10);roadX(-517,left,right,10);bridge(m,12,-459);
 roadZ(12,-401,-375,12);roadZ(12,-543,-517,12);
 for(let r=0;r<12;r++){let z=-104-r*59+29.5;if(Math.abs(z+459)<57||Math.abs(z-south)<1)continue;roadX(z,left,right,9);
  for(let x=left+13;x<right-8;x+=18){if(Math.abs(((x-40.5+57*20)%57+57)%57-0)<7)continue;m.box(x,lineH,z,5,.015,.15,gold,3);}
 }
 // Riverfront connector and perimeter lane markings, slightly above asphalt.
 for(const z of [-401,-517,north,south,97,145])for(let x=left+9;x<right-6;x+=17)m.box(x,lineH,z,5,.015,.15,gold,3);
 for(let c=-8;c<=5;c++){let x=c*57+40.5;for(let z=-85;z>north+7;z-=25){if(Math.abs(z+459)>68)m.box(x,.164,z,.15,.02,6,gold,3);}
  for(let r=0;r<12;r++){const z=-104-r*59+29.5;if(Math.abs(z+459)<57)continue;for(let j=-3;j<=3;j++)m.box(x+j*.85,.187,z-5.0,.48,.015,2.1,white,3);
   m.segment([x-5.7,.35,z-6],[x-5.7,5.5,z-6],.11,.07,[.26,.29,.28],0,5);m.box(x-5.7,5.43,z-6,.95,.16,.5,[.96,.79,.43],3);
  }
 }
 // The central parks are separate blocks; ring road and east/west
 // intersections cut between them instead of running underneath them.
 for(let z=-104;z>-390;z-=59)for(const x of [-45,12]){
  m.box(x,.323,z,2.7,.035,37,[.76,.68,.48],2);
  for(let dx of [-13,-7,7,13])cityTree(m,x+dx,z+(rand()-.5)*16,5+rand()*5,rand,.32);
  m.box(x+5,.37,z,1.8,.4,.55,[.43,.25,.13]);}
 // Suburban grid connects to all four district boundary roads and the airfield.
 for(let c=-8;c<=5;c++){const x=c*55+41.5;roadZ(x,-1340,north,8);for(let z=-833;z>-1333;z-=23)m.box(x,.164,z,.13,.015,5,gold,3);}
 for(let r=1;r<=7;r++){const z=-850-r*73+36.5;roadX(z,left,right,9);}
 roadX(-1340,left,right,12);roadZ(left,-1340,north,12);roadZ(right,-1340,north,12);
 for(const x of [-185,185]){roadZ(x,-1855,-1340,10);roadX(-1855,-185,185,10);}
 roadX(-1510,-185,185,10);roadZ(0,-1590,-1340,12);
 // Central suburban greenway occupies the deliberately obstacle-free air
 // corridor: a connected chain of recreation blocks rather than blank grass.
 for(let r=0;r<7;r++)for(const x of [-41,14]){const z=-850-r*73;
  m.box(x,.035,z,43,.07,59,grass[(r+2)%grass.length],5);
  m.box(x,.11,z,2.4,.05,53,[.70,.65,.52],2);m.box(x,.11,z+19,40,.05,2.4,[.70,.65,.52],2);
  for(const a of [-1,1])for(const d of [-1,1])cityTree(m,x+a*16,z+d*22,4.2+rand()*2.5,rand,.12);
  if(r%3===0){m.box(x,.13,z-8,20,.06,22,[.32,.42,.39],9);for(let sz of [-1,1]){m.box(x+sz*9.5,.20,z-8,.12,.02,21,white,3);m.box(x,.20,z-8+sz*10.4,19,.02,.12,white,3);}m.ring(x,.22,z-8,2.8,.12,white,3);}
  else if(r%3===1){m.disc(x,.14,z-8,9,[.57,.59,.53],2,28);m.disc(x,.19,z-8,7.7,[.18,.40,.48],4,28);}
  else for(let j=0;j<4;j++)m.box(x-13+j*8,.15,z-8,3,.43,.65,[.39,.31,.22],2);
 }
 // Residential streets have actual individual yards, paths, sidewalk edges
 // and denser pockets of greenery, instead of grass surrounding bare boxes.
 for(const b of buildingList){if(b.kind!==7||b.z>-810)continue;
  const lotW=45,lotD=59,lotColor=grass[Math.floor(rand()*grass.length)];
  m.box(b.x,.035,b.z,lotW,.055,lotD,lotColor,5);
  m.box(b.x,.11,b.z+lotD*.5-1.6,lotW,.08,2.4,[.66,.65,.59],2);
  m.box(b.x+lotW*.5-1.6,.105,b.z,2.4,.08,lotD-4.8,[.66,.65,.59],2);
  const front=b.z+b.d*.5,driveEnd=b.z+lotD*.5-2.8;
  m.box(b.x+b.w*.22,.19,(front+driveEnd)/2,4.0,.045,Math.max(1,driveEnd-front),[.48,.48,.45],2);
  for(const side of [-1,1]){const x=b.x+side*(lotW*.5-5);cityTree(m,x,b.z+lotD*.5-8,3.8+rand()*2.2,rand,.10);}
  // Small sheds and garden walls add scale without obstructing the air route.
  if(rand()<.50){m.box(b.x-lotW*.30,.10,b.z-lotD*.34,5.4,2.8,4.6,[.66,.62,.48],8);m.box(b.x-lotW*.30,2.82,b.z-lotD*.34,5.8,.26,5,[.39,.31,.25],2);}
  m.box(b.x,.11,b.z-lotD*.5+2,lotW-4,.44,.28,[.55,.59,.48],2);
 }
 for(const b of buildingList){
  const col=cityPalette[(Math.floor(rand()*cityPalette.length)+b.kind)%cityPalette.length],base=b.kind===7?.22:.42,step=b.h>57&&(b.kind===1||b.kind===3),topW=step?b.w*.76:b.w,topD=step?b.d*.80:b.d,facade=b.kind===7?8:b.kind===1||b.kind===3?7:1;
  m.box(b.x,base,b.z,b.w,step?b.h*.76:b.h,b.d,col,facade);
  if(step){m.box(b.x,base+b.h*.76,b.z,b.w+.45,.52,b.d+.45,col.map(v=>v*.8),2);m.box(b.x,base+b.h*.76+.50,b.z,topW,b.h*.24-.50,topD,col.map(v=>v*1.04),facade);}
  m.box(b.x,b.h+base,b.z,topW+.7,.7,topD+.7,col.map(x=>x*.72),2);
  if(b.kind===7){
   // Pitched tile roofs and home gardens in the suburbs.
   const y=b.h+base+.7,W=b.w*.54,D=b.d*.54,H=2.2+rand()*2.2,roof=[[.56,.25,.15],[.28,.35,.40],[.63,.37,.22]][Math.floor(rand()*3)];
   m.quad([b.x-W,y,b.z-D],[b.x-W,y,b.z+D],[b.x,y+H,b.z+D],[b.x,y+H,b.z-D],roof,2);m.quad([b.x,y+H,b.z-D],[b.x,y+H,b.z+D],[b.x+W,y,b.z+D],[b.x+W,y,b.z-D],roof,2);
   for(const z of [b.z-D,b.z+D])m.tri([b.x-W,y,z],[b.x+W,y,z],[b.x,y+H,z],col);
   m.box(b.x+b.w*.28,y,b.z,1.2,H+1,1.2,[.57,.36,.25],2);
  }else{
   // Lobbies, shops, awnings, roof plant and varied facade divisions.
   m.box(b.x,base,b.z,b.w+.20,3.2,b.d+.20,[.26,.35,.39],7);
   for(const side of [-1,1]){m.box(b.x,base+3.1,b.z+side*(b.d*.5+.65),b.w*.91,.38,1.3,col.map(v=>v*.72));}
   if(b.h<57&&b.h>14&&b.kind===0){for(let y=7;y<b.h-2;y+=7.2)for(let side of [-1,1])for(let j of [-1,0,1]){const x=b.x+j*b.w*.27,z=b.z+side*(b.d*.5+.52);m.box(x,y,z,b.w*.16,.18,1.05,[.67,.66,.58],2);m.box(x,y+.22,z+side*.47,b.w*.16,.62,.08,[.41,.48,.46]);}}
   if(b.h>18&&b.kind!==7){
    for(const side of [-1,1])for(let j of [-1,0,1]){const x=b.x+j*b.w*.30,z=b.z+side*(b.d*.5+.07);m.box(x,base+3.3,z,.18,Math.min(b.h*.63,b.h-5),.22,col.map(v=>v*.68),2);}
    for(const side of [-1,1]){m.box(b.x+side*(topW*.5-.3),b.h+base+.6,b.z,.48,.8,topD,[.39,.42,.43],2);m.box(b.x,b.h+base+.6,b.z+side*(topD*.5-.3),topW,.8,.48,[.39,.42,.43],2);}
   }
   if(b.h>35){m.box(b.x+3,b.h+base+.7,b.z-2,b.w*.46,3,b.d*.45,con,2);for(let j=0;j<3;j++)m.box(b.x-topW*.3+j*topW*.19,b.h+base+.7,b.z+topD*.27,2.5,1.1,2.6,[.66,.68,.67],2);
    if(b.kind===2){m.segment([b.x-topW*.2,b.h+1,b.z],[b.x-topW*.2,b.h+10,b.z],.23,.09,con,0,5);m.box(b.x-topW*.2,b.h+9.4,b.z,.55,.44,.55,[.91,.24,.13],3);}
    if(b.kind%2===0)for(let y of [b.h*.22,b.h*.65])m.box(b.x,y,b.z,b.w+.6,.55,b.d+.6,col.map(v=>v*.81));
   }
  }
  if(b.kind>=4&&b.kind<=6){m.box(b.x,b.h+1.4,b.z,b.w*.72,12,b.d*.72,col,7);m.box(b.x,b.h+13.4,b.z,b.w*.44,9,b.d*.45,col,7);for(let side of [-1,1]){m.segment([b.x+side*5,b.h+22,b.z],[b.x+side*5,b.h+43,b.z],.38,.16,con);m.disc(b.x+side*5,b.h+43,b.z,.65,[.95,.18,.13],3,12);}}
 }
 // Suburban gardens, fields, woodlands and rolling forested horizon.
 for(let i=0;i<640;i++){let x=(rand()-.5)*1450,z=-810-rand()*710;if(Math.abs(x)<80||x>365&&z>-1010||Math.abs(((x-41.5+5500+27.5)%55)-27.5)<6||Math.abs(((z+813.5+7300+36.5)%73)-36.5)<6||buildingList.some(b=>nearBox({x,z},b,5)))continue;cityTree(m,x,z,4+rand()*8,rand);}
 for(let i=0;i<380;i++){let x=(rand()-.5)*2900,z=-2370+rand()*2640;if(Math.abs(x)<680&&z>-1950&&z<240)continue;cityTree(m,x,z,8+rand()*11,rand,terrainHeight(x,z));}
 for(let i=0;i<24;i++){let x=i%2?460:-460,z=-900-Math.floor(i/2)*83;m.box(x,-.025,z,180,.055,69,grass[i%4],5);for(let j=0;j<7;j++)m.box(x-77+j*25,.042,z,.65,.015,65,[.31,.42,.19],5);}
 for(let side of [-1,1])for(let z=-1840;z<-1370;z+=23)cityTree(m,side*(197+rand()*16),z,5+rand()*6,rand);
 // The prison frontage is a connected, landscaped visitor/car park rather
 // than two isolated road fragments: the central drive links both boulevards
 // to the vehicle gate, with a turning loop and properly marked parking bays.
 roadX(83,-110,110,12);roadZ(0,65,145,13);roadX(117,-80,80,10);
 for(const x of [-80,80])roadZ(x,97,145,10);
 m.box(0,.15,74,20,.075,14,asphalt,9);
 for(const z of [76.5,89.5])for(const side of [-1,1])m.box(side*58,.16,z,104,.19,2.4,[.70,.67,.59],2);
 for(let x=-100;x<100;x+=12)if(Math.abs(x)>8)m.box(x,.178,83,5,.022,.16,gold,3);
 for(let z=70;z<145;z+=9)if(Math.abs(z-83)>7&&Math.abs(z-97)>7&&Math.abs(z-117)>6)m.box(0,.192,z,.14,.02,3.8,gold,3);
 for(let side of [-1,1])for(let x=38;x<90;x+=11)cityTree(m,side*x,77,5+rand()*3,rand);
 for(const side of [-1,1]){
  const cx=side*43;m.box(cx,.14,121,67,.12,40,asphalt,9);
  for(const z of [104,138]){m.box(cx,.265,z,67,.05,1.3,[.66,.65,.59],2);m.box(cx,.31,z,64,.04,.75,green,5);}
  // Two rows of 3 m bays face a wide central maneuvering aisle.
  for(let dx=-30;dx<=30;dx+=3.8){for(const zz of [109.3,131.7])m.box(cx+dx,.278,zz,.11,.015,8.0,white,3);}
  for(const zz of [113.3,127.7])m.box(cx,.279,zz,60,.014,.12,white,3);
  for(const x of [cx-28,cx+28])for(const z of [104,138]){m.box(x,.34,z,4.0,.22,2.3,con,2);cityTree(m,x,z,4.7,rand,.56);}
  for(const x of [cx-18,cx+18]){m.segment([x,.27,121],[x,7.2,121],.13,.08,con,0,6);for(const d of [-1,1]){m.segment([x,7.1,121],[x,7.1,121+d*1.6],.075,.075,con,0,5);m.box(x,7.03,121+d*1.6,.7,.15,.45,[.95,.85,.58],3);}}
  // Sidewalk links and crossing stripes at the pedestrian route to the gate.
  m.box(side*9,.29,121,2.1,.12,44,[.70,.68,.58],2);for(let n=0;n<6;n++)m.box(side*(4+n*.66),.29,97,.36,.025,5.4,white,3);
  for(const z of [-50,48,119])for(let x=125;x<460;x+=26){if(side>0&&x>335)continue;const X=side*x;if(buildingList.some(b=>nearBox({x:X,z:z+14},b,5)))continue;cityTree(m,X,z+14,4+rand()*4,rand);}
 }
 for(let x=-440;x<=345;x+=20)cityTree(m,x,163+rand()*13,5+rand()*5,rand);
 for(let i=0;i<135;i++){const x=(rand()-.5)*1400,z=186+rand()*340;if(terrainHeight(x,z)>6||Math.abs(x)>100)cityTree(m,x,z,5+rand()*6,rand,terrainHeight(x,z));}


 // Larger enclosed prison campus; all parts share the exterior scene.
 const wall=[.52,.49,.43],trim=[.31,.34,.34],yard=[.52,.51,.43],steel=[.40,.44,.44];
 m.box(0,.01,-2,185,.07,131,yard,2);
 for(const b of prisonWings){
  m.box(b.x,.09,b.z,b.w,b.h-.50,b.d,wall,11);
  m.box(b.x,b.h-.40,b.z,b.w+.4,.40,b.d+.4,trim,2);
  // Strong horizontal bands, recessed entrances and exterior security bars.
  for(let y=5;y<b.h-2;y+=5)m.box(b.x,y,b.z,b.w+.22,.22,b.d+.22,trim);
  for(let x=b.x-b.w*.43;x<b.x+b.w*.45;x+=5.2){m.box(x,.18,b.z+b.d/2+.06,1.25,2.55,.14,[.19,.25,.27],2);}
 }
 for(const b of prisonLinks){m.box(b.x,.09,b.z,b.w,b.h-.18,b.d,wall,11);m.box(b.x,b.h-.09,b.z,b.w+.3,.18,b.d+.3,trim,2);}
 for(const s of [-1,1]){
  // Yard paths, exercise courts, benches and covered watch posts.
  const X=s*57,z=34;m.box(X,.12,z,42,.06,37,[.40,.48,.33],5);m.box(X,.195,z,30,.05,19,[.38,.43,.39],9);
  for(const dz of [-9,9])m.box(X,.259,z+dz,29,.018,.14,white,3);
  for(const dx of [-14.5,14.5])m.box(X+dx,.262,z,.14,.018,18,white,3);
  m.box(X,.266,z,.12,.02,18,white,3);m.ring(X,.285,z,2.7,.08,white,3);
  for(const dz of [-13,13])m.box(X,.30,z+dz,6,.45,.6,[.36,.27,.15],2);
  m.box(s*34,.11,43,4,.07,39,[.65,.63,.54],2);
 }
 // Outer perimeter: concrete base, chain mesh, heavy posts, top rail
 // and angled barbed-wire silhouette. Gate aperture remains centered.
 function fence(x0,z0,x1,z1){
  const A=[x0,.24,z0],B=[x1,.24,z1],D=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/D,dz=(z1-z0)/D,runX=Math.abs(dx)>.5;
  m.box((x0+x1)/2,.01,(z0+z1)/2,runX?D:.46,.23,runX?.46:D,con,2);
  m.quad(A,B,[x1,5.3,z1],[x0,5.3,z0],steel,10);
  m.segment([x0,5.3,z0],[x1,5.3,z1],.09,.09,trim,0,5);
  m.segment([x0,5.85,z0],[x1,5.85,z1],.045,.045,trim,0,5);
  for(let d=0;d<=D+.001;d+=D/Math.ceil(D/4.5)){const x=x0+dx*d,z=z0+dz*d;m.segment([x,.11,z],[x,5.85,z],.085,.074,trim,0,6);}
 }
 fence(-93,-69,93,-69);fence(-93,-69,-93,65);fence(93,-69,93,65);
 fence(-93,65,-8,65);fence(8,65,93,65);
 // Closed barred vehicle gate modeled independently from the fence.
 for(let x=-8;x<=8;x+=.6)m.box(x,.21,65,.11,4.6,.14,trim);
 m.box(0,4.8,65,16.3,.28,.24,trim);m.box(0,2.35,65,16.3,.12,.18,trim);
 for(const x of [-9,9])m.box(x,.09,65,2.3,6.8,2.3,wall,2);
 for(const b of prisonTowers){
  m.box(b.x,.08,b.z,4.5,11,4.5,wall,11);
  m.box(b.x,11,b.z,b.w,1,b.d,trim,2);m.box(b.x,12,b.z,6.2,2.6,6.2,[.23,.35,.39],7);
  m.box(b.x,14.6,b.z,8.4,.65,8.4,trim,2);
  for(const s of [-1,1]){m.box(b.x+s*3.65,12,b.z,.18,1,b.d,steel);m.box(b.x,12,b.z+s*3.65,b.w,.90,.18,steel);}
  for(const s of [-1,1])m.box(b.x+s*2.7,14.1,b.z+3.2,.55,.32,.22,[.95,.87,.62],3);
 }
 // Large separate signboard by the vehicle entrance, and main wall lettering.
 m.box(0,6.0,65,18,2.1,.55,[.18,.24,.25],2);
 m.box(0,27.0,27.14,36,3.8,.46,[.19,.25,.26],2);
 // Prison exterior and its roof: windowed walls, curb, stair exit and equipment.
 m.box(0,0,0,54,ROOF-.20,54,[.45,.43,.38],11);m.box(0,ROOF-.20,0,54,.20,54,con,2);for(let y of [5,10,15,20,25,34,39,44,49])m.box(0,y,0,54.24,.22,54.24,[.32,.34,.33],2);
 for(const s of [-1,1]){m.box(s*26.55,ROOF,0,.7,1.25,54,con,2);m.box(0,ROOF,s*26.55,52.4,1.25,.7,con,2);m.box(s*26.55,ROOF+1.25,0,.9,.13,54,[.24,.28,.31]);m.box(0,ROOF+1.25,s*26.55,52.2,.13,.9,[.24,.28,.31])}
 m.box(0,ROOF,24,7,3.2,3.8,con,2);m.box(0,ROOF+.02,22.07,1.9,2.38,.1,[.19,.25,.29],2);m.box(0,ROOF+2.55,22,1.7,.22,.15,[.30,.72,.48],3);
 for(const b of roofCover){m.box(b.x,ROOF,b.z,b.w,b.h,b.d,con,2);m.box(b.x,ROOF+b.h,b.z,b.w+.18,.15,b.d+.18,[.27,.31,.34],2);for(let i=0;i<7;i++)m.box(b.x-b.w*.38+i*b.w*.12,ROOF+.42,b.z+b.d/2+.03,b.w*.07,b.h*.55,.08,[.18,.24,.27],2)}
 m.disc(0,ROOF+.025,-12,9.5,[.20,.24,.26],2);m.ring(0,ROOF+.05,-12,9.1,.37,gold,3);m.box(-2.3,ROOF+.05,-12,.65,.025,5.4,white,3);m.box(2.3,ROOF+.05,-12,.65,.025,5.4,white,3);m.box(0,ROOF+.084,-12,4.6,.021,.65,white,3);
 for(let i=0;i<12;i++){const a=i*TAU/12;m.box(Math.cos(a)*9.1,ROOF+.06,-12+Math.sin(a)*9.1,.22,.13,.22,[.85,.69,.32],3)}
 for(const s of [-1,1]){m.segment([s*24,ROOF,18],[s*24,ROOF+4,18],.17,.13,con);m.box(s*24,ROOF+3.8,18,1.0,.48,.66,[.30,.35,.35]);m.box(s*24,ROOF+3.84,17.65,.65,.31,.03,[.9,.86,.61],3)}
 // Airfield: lit asphalt apron, runway, taxiways, hangar with open bay and
 // an original small aircraft silhouette for the next story chapter.
 m.box(0,.1,-1670,155,.12,175,asphalt,9);m.box(90,.12,-1670,35,.14,450,[.12,.14,.16],2);
 m.box(45,.28,-1670,76,.035,12,asphalt);for(let z=-1885;z<-1455;z+=24){m.box(90,.30,z,.5,.035,11,white,3);for(let s of [-1,1])m.box(90+s*18,.35,z,.29,.12,.29,[.35,.66,.94],3)}
 for(let s of [-1,1])m.box(47+s*30,.33,-1670,.5,.025,8,gold,3);
 for(let i=0;i<6;i++)m.box(-65+i*24,.35,-1584,.6,.35,.6,[.85,.72,.32],3);
 // Taxiway centreline, runway threshold bars, service vehicles and ramp lamps.
 for(let x=14;x<89;x+=6)m.box(x,.38,-1670,3.8,.028,.20,gold,3);
 for(let i=0;i<8;i++){const x=77+i*3.6;m.box(x,.33,-1452,1.3,.035,9,white,3);m.box(x,.33,-1886,1.3,.035,9,white,3);}
 for(let i=0;i<3;i++){const x=-57+i*6,z=-1711;
  m.box(x,.18,z,3.4,.9,6.1,[.34,.40,.42],2);m.box(x,1.08,z-1.6,3.4,1.85,2.4,[.38,.43,.45],2);
  m.box(x,2.36,z-2.85,2.75,.48,.07,[.12,.20,.27]);m.box(x,1.12,z+1.55,3.2,1.6,3.2,[.57,.58,.49],2);
  for(let a of [-1,1])for(let b of [-1,1])m.segment([x+a*1.65-.18,.66,z+b*1.85],[x+a*1.65+.18,.66,z+b*1.85],.50,.50,[.075,.09,.11],0,12);
 }
 for(const x of [-70,63])for(const z of [-1597,-1697,-1758]){m.segment([x,.1,z],[x,13,z],.21,.13,con,2);m.box(x,12.7,z,.95,.18,.52,[.85,.85,.67],3);m.segment([x,12.7,z],[x+(x<0?2:-2),13.1,z],.10,.10,con,2);m.box(x+(x<0?2:-2),13,z,1.35,.20,.65,[.92,.88,.66],3);}
 const hx=-49,hz=-1740;
 m.box(hx,0,hz-17,47,10,1.0,[.37,.42,.45],2);m.box(hx-23,0,hz,1,10,34,[.37,.42,.45],2);m.box(hx+23,0,hz,1,10,34,[.37,.42,.45],2);
 m.box(hx,9.8,hz,49,.7,35,[.31,.37,.40],2);m.box(hx,8,hz+17,47,2,.8,[.30,.36,.41],2);
 for(let i=0;i<9;i++){let x=hx-20+i*5;m.box(x,8.35,hz+17.45,3.6,.68,.06,[.18,.27,.34],1);m.box(x,9.08,hz+17.51,3.9,.17,.12,con,2);}
 for(let z=hz-15;z<hz+17;z+=4)for(let side of [-1,1])m.box(hx+side*23.6,.2,z,.24,9.4,.28,[.28,.34,.39],2);

 for(const x of [hx-16,hx+16])m.box(x,0,hz+17,12,8,.5,[.28,.33,.37],2);
 for(let i=0;i<5;i++){m.box(hx-19+i*9,8.1,hz+17.5,2,.4,.14,[.94,.83,.57],3);m.box(hx-19+i*9,9.7,hz,.65,.08,18,[.86,.89,.82],3)}
 // Private jet: tapered fuselage, wings, engines, tail and landing wheels.
 const px=hx,pz=hz+5,jet=[.77,.80,.79];
 m.segment([px,2,pz+11],[px,2,pz+7],.07,1.05,jet,0,18);m.segment([px,2,pz+7],[px,2,pz-6],1.05,.86,jet,0,18);m.segment([px,2,pz-6],[px,2.35,pz-11],.86,.18,jet,0,18);
 for(let s of [-1,1]){m.quad([px+s*.7,1.7,pz+2],[px+s*9,1.8,pz-3],[px+s*9,1.84,pz-5],[px+s*.7,1.7,pz-5],jet);m.segment([px+s*1.6,2.5,pz-3],[px+s*1.6,2.5,pz-7],.64,.52,jet,0,14);m.segment([px+s*1.2,.3,pz-1],[px+s*1.2,1.5,pz-1],.13,.12,con);m.segment([px+s*1.2-.22,.35,pz-1],[px+s*1.2+.22,.35,pz-1],.35,.35,asphalt,0,12);for(let i=0;i<6;i++)m.box(px+s*.91,2.16,pz+4-i*1.2,.04,.43,.45,glass);}
 m.quad([px,2.6,pz-6],[px,6,pz-10],[px,6,pz-12],[px,2.4,pz-11],jet);m.quad([px-4,5.9,pz-10],[px+4,5.9,pz-10],[px+3,5.9,pz-12],[px-3,5.9,pz-12],jet);
 // Control building and tower.
 m.box(48,0,-1602,19,4.7,12,con,1);m.box(57,0,-1603,4,15,4,con,2);m.box(57,15,-1603,8,2.8,8,glass,1);m.box(57,17.8,-1603,9,.5,9,con,2);
 return new Float32Array(m.v);
}
// Lightweight moving street life. Paths stay on marked lanes or sidewalks;
 // they are visual-only and are distance-culled from the airborne camera.
const trafficColors=[[.79,.21,.16],[.24,.47,.74],[.88,.84,.72],[.27,.30,.34],[.94,.72,.24],[.32,.62,.48]];
function carMesh(color){
 const m=mesh(),rubber=[.10,.12,.13],glass=[.16,.27,.34];
 m.box(0,.35,0,1.9,.63,4.4,color);m.box(0,.98,-.25,1.62,.65,2.1,glass);m.box(0,1.63,-.25,1.57,.10,1.95,color);
 for(const side of [-1,1]){m.box(side*.86,1.0,-.25,.04,.68,.095,color);for(const z of [-1.34,1.34])m.segment([side*.90-.16,.40,z],[side*.90+.16,.40,z],.41,.41,rubber,0,8);}
 for(const x of [-.67,.67]){m.box(x,.66,2.21,.38,.19,.04,[.99,.91,.65],3);m.box(x,.65,-2.21,.38,.19,.04,[.92,.17,.13],3);}
 return new Float32Array(m.v);
}
function personMesh(color,phase){
 const m=mesh(),skin=[.65,.43,.30],pants=[.24,.30,.37],shoe=[.12,.13,.14];
 m.segment([0,.89,0],[0,1.40,0],.16,.22,color,0,7);m.segment([0,1.39,0],[0,1.73,0],.107,.10,skin,0,7);
 for(const side of [-1,1]){const a=Math.sin(phase)*side*.24;let hip=[side*.095,.91,0],knee=[side*.10,.47,a*.56],foot=[side*.11,.115,a];m.segment(hip,knee,.085,.066,pants,0,5);m.segment(knee,foot,.066,.052,pants,0,5);m.box(foot[0],.035,foot[2]+.065,.13,.11,.26,shoe);m.segment([side*.21,1.35,0],[side*.25,.99,-a*.5],.059,.045,color,0,5);m.segment([side*.25,.99,-a*.5],[side*.23,.81,-a],.045,.04,skin,0,5);}
 return new Float32Array(m.v);
}
function streetLife(t,eye){
 const list=[],rnd=cityRandom(166),wrap=(a,b)=>((a%b)+b)%b;
 function path(type,i,x,z,yaw,speed,span,axis){const phase=rnd()*span,d=wrap(phase+t*speed,span)-span/2;if(axis==='x')x+=d;else z+=d;if(Math.hypot(x-eye[0],z-eye[2])< (type==='car'?460:175))list.push({type,x,z,y:type==='car'?(axis==='x'?.15:.11):.36,yaw,style:i%6,frame:Math.floor((t*8+i*1.7)%4)});}
 // Paired opposite lanes; the river crossings use the bridge deck separately.
 for(let c=-8;c<=5;c++)for(let r=0;r<3;r++)for(let dir of [-1,1]){let x=c*57+40.5+dir*2.15,z=r===0?-244:r===1?-650:-103;path('car',c+8+r,x,z,dir>0?0:Math.PI,dir*(7+rnd()*4),r===0?270:r===1?260:55,'z');}
 for(let r=0;r<12;r++){let z=-104-r*59+29.5;if(Math.abs(z+459)<55)continue;for(let i=0;i<5;i++){let dir=i%2?1:-1;path('car',r+i,-60,z-dir*2,dir*Math.PI/2,dir*(8+rnd()*4),745,'x');}}
 for(let i=0;i<12;i++){const dir=i%2?1:-1;path('car',i,0,83-dir*2.1,dir*Math.PI/2,dir*(6+rnd()*2),208,'x');}
 for(let i=0;i<8;i++){const dir=i%2?1:-1,z=-459+wrap(i*8+dir*t*5.2,96)-48,x=12+dir*2.6;if(Math.hypot(x-eye[0],z-eye[2])<450)list.push({type:'car',x,z,y:4.37,yaw:dir>0?0:Math.PI,style:i%6,frame:0});}
 for(let r=0;r<12;r++){const z=-104-r*59;if(Math.abs(z+459)<55)continue;for(let c=-8;c<=5;c++){let x=c*57+12;for(let i=0;i<2;i++){let dir=i?1:-1;path('person',c+8+r+i,x,z+dir*22.2,dir*Math.PI/2,dir*(.8+rnd()*.6),38,'x');}}}
 for(let i=0;i<20;i++){const dir=i%2?1:-1;path('person',i,0,dir>0?76.5:89.5,dir*Math.PI/2,dir*(.8+rnd()*.6),204,'x');}
 for(const side of [-1,1])for(let i=0;i<24;i++){if((i*7+side+24)%5===0)continue;const x=side*43-28.1+(i%12)*3.8,z=i<12?109.3:131.7;if(Math.hypot(x-eye[0],z-eye[2])<380)list.push({type:'car',x,z,y:.265,yaw:i<12?0:Math.PI,style:(i+6+side)%6,frame:0});}
 return list.sort((a,b)=>Math.hypot(a.x-eye[0],a.z-eye[2])-Math.hypot(b.x-eye[0],b.z-eye[2])).slice(0,132);
}
const identity=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function multiply(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let i=0;i<4;i++)o[c*4+r]+=a[i*4+r]*b[c*4+i];return o}
function translate(x,y,z){const m=identity();m[12]=x;m[13]=y;m[14]=z;return m}
function rotate(a,axis){const c=Math.cos(a),s=Math.sin(a),m=identity();if(axis==='y'){m[0]=c;m[2]=-s;m[8]=s;m[10]=c}else if(axis==='x'){m[5]=c;m[6]=s;m[9]=-s;m[10]=c}else{m[0]=c;m[1]=s;m[4]=-s;m[5]=c}return m}
function pivot(a,axis,p){return multiply(translate(...p),multiply(rotate(a,axis),translate(...mul(p,-1))))}
function camera(eye,forward,aspect){const z=mul(unit(forward),-1),x=unit(cross([0,1,0],z)),y=cross(z,x),v=new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);const f=1/Math.tan(.63),n=.16,far=4300;return multiply(new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]),v)}
function glb(buffer,heli){
 const dv=new DataView(buffer);if(dv.getUint32(0,true)!==0x46546c67)throw Error('Invalid GLB');
 const n=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,n))),start=20+n+8;
 const access=i=>{const a=j.accessors[i],b=j.bufferViews[a.bufferView],count={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],bytes={5126:4,5125:4,5123:2,5121:1}[a.componentType],read={5126:'getFloat32',5125:'getUint32',5123:'getUint16',5121:'getUint8'}[a.componentType],off=start+(b.byteOffset||0)+(a.byteOffset||0),stride=b.byteStride||count*bytes;return Array.from({length:a.count},(_,i)=>Array.from({length:count},(_,k)=>dv[read](off+i*stride+k*bytes,true)))};
 const parts=[];
 for(let mi=0;mi<j.meshes.length;mi++){
  if(!heli&&mi===0)continue; // original ground disc is replaced by the physical airport apron
  for(const p of j.meshes[mi].primitives){
   const ps=access(p.attributes.POSITION),ns=access(p.attributes.NORMAL),uv=access(p.attributes.TEXCOORD_0),ids=access(p.indices).map(a=>a[0]),groups=[[],[],[]],material=j.materials[p.material].pbrMetallicRoughness||{},col=material.baseColorFactor?.slice(0,3)||[1,1,1];
   const image=material.baseColorTexture===undefined?-1:j.textures[material.baseColorTexture.index].source;
   for(let i=0;i<ids.length;i+=3){
    const q=ids.slice(i,i+3),pts=q.map(k=>ps[k]),main=heli&&pts.every(a=>a[2]>175&&a[0]<330),tail=heli&&pts.every(a=>a[0]>425&&a[1]>10&&a[1]<20&&a[2]>85),part=groups[main?1:tail?2:0];
    for(const k of q){let [x,y,z]=ps[k],n=ns[k];const scale=heli?.023:PORT_SCALE;let pos=heli?[y*scale,(z+50.344)*scale,(x-45)*scale]:[x*scale,z*scale,-y*scale];const normal=heli?[n[1],n[2],n[0]]:[n[0],n[2],-n[1]];part.push(...pos,...normal,...col,...uv[k],image>=0?6:0)}
   }
   groups.forEach((v,rotor)=>{if(v.length)parts.push({data:new Float32Array(v),image,rotor})});
  }
 }
 const images=(j.images||[]).map(im=>{const b=j.bufferViews[im.bufferView];return new Blob([new Uint8Array(buffer,start+(b.byteOffset||0),b.byteLength)],{type:im.mimeType})});
 return {parts,images};
}
g.XscapeAirGLB=glb;
let renderer=null,modelPromise=null,modelError=null;
function assets(){if(!modelPromise)modelPromise=Promise.all(['helicopter.glb','heliport_helipad_air_base_helicopter.glb'].map(async(name,i)=>{const r=await fetch('assets/models/'+name);if(!r.ok)throw Error('Missing '+name);return glb(await r.arrayBuffer(),i===0)}));return modelPromise}
function makeRenderer(){
 const canvas=document.createElement('canvas');canvas.width=g.XscapeSD.renderWidth;canvas.height=canvas.width*244/512;const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL 2 unavailable');
 function program(vs,fs){const p=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
 const sky=program(`#version 300 es
 out vec2 uv;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`,`#version 300 es
 precision highp float;in vec2 uv;uniform float flash;uniform float t;uniform float heading;uniform float daylight;out vec4 frag;
 float h(vec2 p){return fract(sin(dot(p,vec2(125.1,317.7)))*43758.5);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){vec2 p=vec2(uv.x*4.+heading*1.1+t*.012,uv.y*3.);float n=noise(p)*.57+noise(p*2.7)*.30+noise(p*6.)*.13;vec3 color=mix(vec3(.23,.29,.37),vec3(.047,.077,.13),smoothstep(.0,1.,uv.y));color+=vec3(.055,.067,.095)*smoothstep(.40,.73,n);color+=flash*vec3(.20,.24,.31);vec3 day=mix(vec3(.68,.76,.78),vec3(.24,.51,.73),smoothstep(0.,1.,uv.y));day=mix(day,vec3(.92,.93,.91),smoothstep(.48,.74,n)*.72);color=mix(color,day,daylight);frag=vec4(color,1.);}
 `);
 const prog=program(`#version 300 es
 in vec3 pos;in vec3 norm;in vec3 color;in vec2 uv;in float mat;uniform mat4 vp,model;out vec3 p,n,c;out vec2 st;out float m;void main(){vec4 q=model*vec4(pos,1.);p=q.xyz;n=mat3(model)*norm;c=color;st=uv;m=mat;gl_Position=vp*q;}`,`#version 300 es
 precision highp float;in vec3 p,n,c;in vec2 st;in float m;uniform vec3 eye;uniform sampler2D tex,detailTex;uniform float flash,t,daylight;uniform vec3 spot1,spot2;out vec4 frag;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 // Soft periodic band, converging to the average when smaller than a pixel.
 float band(float q,float lo,float hi){
  float w=max(.0005,fwidth(q));float f=fract(q);float mask=smoothstep(lo-w,lo+w,f)*(1.-smoothstep(hi-w,hi+w,f));
  return mix(mask,hi-lo,smoothstep(.12,.75,w));
 }
 float gridLine(float q,float width){
  float d=abs(fract(q+.5)-.5),w=max(.0005,fwidth(q));
  return mix(1.-smoothstep(width-w,width+w,d),width*2.,smoothstep(.10,.60,w));
 }
 void main(){
 // A logarithmic depth value keeps closely separated surfaces stable even
 // when viewed from the helicopter or across the city (far plane 4300).
 gl_FragDepth=clamp(log2(1.+1./gl_FragCoord.w)/log2(4301.),0.,1.);
 vec3 normal=normalize(n),col=c;float coverage=1.;float dist=length(p-eye);float light=.52+.32*max(0.,dot(normal,normalize(vec3(-.4,.8,.36))))+.12*abs(normal.z);vec2 xy=abs(normal.x)>.5?p.zy:p.xy;
 bool facade=(m>.5&&m<1.5)||(m>6.5&&m<8.5)||(m>10.5&&m<11.5);
 if(facade&&abs(normal.y)<.6){
  bool prison=m>10.5;vec2 spacing=prison?vec2(3.9,4.7):m>7.5?vec2(3.8,3.1):m>6.5?vec2(1.7,3.4):vec2(2.7,3.6);
  vec2 q=xy/spacing;float window=band(q.x,prison?.32:.16,prison?.68:.82)*band(q.y,prison?.36:.23,prison?.73:.82);if(m>7.5&&!prison)window*=band(q.x,.28,.72);
  float aa=max(fwidth(q.x),fwidth(q.y));float rnd=mix(hash(floor(q)),.35,smoothstep(.13,.75,aa));float warm=mix(step(.79,rnd),.20,smoothstep(.15,.80,aa));vec3 win=mix(vec3(.075,.12,.19),vec3(.99,.74,.36),warm);
  win=mix(win,vec3(.25,.46,.57)+vec3(.07,.08,.08)*sin(p.y*.058),daylight*.78);
  if(prison){win*=.83;float bars=gridLine(q.x*8.,.065);win=mix(win,vec3(.32,.33,.31),bars*.72);}
  col=mix(col*(.88+.08*rnd),win,window);light=mix(light,1.,window*warm);
  float mortar=max(gridLine(q.y,.013),gridLine(q.x,.009));col*=1.-.18*mortar;
 }else if(m>1.5&&m<2.5){
  vec2 surfaceUV=abs(normal.y)>.5?p.xz:abs(normal.x)>.5?p.zy:p.xy;
  vec2 uv=fract(surfaceUV*.51)*.47+(abs(normal.y)>.5?vec2(.5,0.):vec2(0.))+.015;
  vec3 detail=textureGrad(detailTex,uv,dFdx(surfaceUV)*.2397,dFdy(surfaceUV)*.2397).rgb;
  float detailWeight=1.-smoothstep(.25,1.2,max(fwidth(surfaceUV.x),fwidth(surfaceUV.y)));
  col*=mix(1.,clamp(dot(detail,vec3(.299,.587,.114))/(abs(normal.y)>.5?.30:.47),.76,1.24),detailWeight);
  if(abs(normal.y)>.6){float grout=max(gridLine(p.x*.37,.010),gridLine(p.z*.37,.010));col*=1.-.14*grout;}
 }else if(m>2.5&&m<3.5){light=1.1;}
 else if(m>3.5&&m<4.5){
  float fade=1.-smoothstep(.2,1.4,max(fwidth(p.x),fwidth(p.z)));
  float a=sin(p.x*.8+p.z*.26+t)*sin(p.z*.41-t*.34);col*=.91+.09*a*fade;
  float shine=pow(max(0.,sin(p.z*1.7+p.x*.18+t*.8)),8.);col+=vec3(.07,.12,.14)*shine*daylight*fade;light=.94;
 }else if(m>4.5&&m<5.5){
  float fine=1.-smoothstep(.25,2.,max(fwidth(p.x),fwidth(p.z)));
  col*=.94+.07*sin(p.x*.04)*cos(p.z*.035)+.035*sin(p.x*.52)*sin(p.z*.43)*fine;
 }else if(m>8.5&&m<9.5){
  col*=.96+.025*sin(p.x*3.1)*sin(p.z*2.7)*(1.-smoothstep(.1,.55,max(fwidth(p.x),fwidth(p.z))));
 }else if(m>9.5&&m<10.5){
  // Chain-link silhouette. At a distance blend into a uniform darker mesh
  // instead of resolving individual one-pixel wires (no moire).
  vec2 q=xy/.55;float w=max(fwidth(q.x),fwidth(q.y));float wires=max(gridLine(q.x+q.y,.075),gridLine(q.x-q.y,.075));
  coverage=clamp(wires*.93,0.,1.);if(coverage<.012)discard;
  col=mix(col,vec3(.25,.29,.28),smoothstep(.1,.8,w));
 }else if(m>5.5&&m<6.5){vec4 image=texture(tex,st);if(image.a<.32)discard;col*=image.rgb;light=.73+.24*max(0.,dot(normal,normalize(vec3(-.4,.8,.36))));}
 float ramp=0.;for(int i=0;i<3;i++){float z=-1597.-float(i)*81.;ramp+=.32*exp(-length(p.xz-vec2(-62.,z))*.045)+.27*exp(-length(p.xz-vec2(55.,z))*.045);}ramp+=.52*exp(-length(p.xz-vec2(0.,-1670.))*.052);ramp*=1.-smoothstep(8.,22.,p.y);
 float roof=step(51.9,p.y)*step(p.y,55.8)*step(abs(p.x),27.)*step(abs(p.z),27.);
 float spot=roof*(1.-smoothstep(2.5,4.0,length(p.xz-spot1.xz)))+roof*(1.-smoothstep(2.5,4.0,length(p.xz-spot2.xz)));
 vec3 lit=col*(light+spot*.85+flash*.42+.10+ramp+daylight*.48)*mix(vec3(.87,.96,1.12),vec3(1.03,1.01,.97),daylight);float fog=1.-exp(-dist*.00075-dist*dist*.00000115);float bank=smoothstep(650.,1550.,dist)*(.68+.32*sin(p.x*.009+p.z*.005+t*.012));fog=max(fog,bank*.84);vec3 haze=mix(vec3(.23,.31,.40),vec3(.68,.76,.78),daylight);frag=vec4(mix(lit,haze+flash*.10,clamp(fog,0.,1.)),coverage);
 }`);
 const loc=Object.fromEntries(['pos','norm','color','uv','mat'].map(n=>[n,gl.getAttribLocation(prog,n)]));const u=Object.fromEntries(['vp','model','eye','tex','detailTex','flash','t','spot1','spot2','daylight'].map(n=>[n,gl.getUniformLocation(prog,n)]));
 function upload(data){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return {b,count:data.length/12}}
 function draw(part,model,texture){gl.uniformMatrix4fv(u.model,false,model);gl.bindTexture(gl.TEXTURE_2D,texture||whiteTexture);gl.bindBuffer(gl.ARRAY_BUFFER,part.b);for(const [n,size,offset] of [['pos',3,0],['norm',3,12],['color',3,24],['uv',2,36],['mat',1,44]]){gl.enableVertexAttribArray(loc[n]);gl.vertexAttribPointer(loc[n],size,gl.FLOAT,false,48,offset)}gl.drawArrays(gl.TRIANGLES,0,part.count)}
 function tex(img){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(img)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);return t}
 function splitWorld(data){let count=0;for(let i=0;i<data.length;i+=36)if(data[i+11]===10)count+=36;const opaque=new Float32Array(data.length-count),fences=new Float32Array(count);let o=0,f=0;for(let i=0;i<data.length;i+=36){const part=data.subarray(i,i+36);if(data[i+11]===10){fences.set(part,f);f+=36;}else{opaque.set(part,o);o+=36;}}return [upload(opaque),upload(fences)];}
 const whiteTexture=tex(null),[land,fenceMesh]=splitWorld(world()),I=identity(),cars=trafficColors.map(c=>upload(carMesh(c))),people=trafficColors.map(c=>Array.from({length:4},(_,i)=>upload(personMesh(c,i*TAU/4))));
 let detailTexture=whiteTexture;const detailImage=new Image();detailImage.onload=()=>{detailTexture=tex(detailImage)};detailImage.src='assets/stairwell/materials.webp';
 function sign(label,width,height){const c=document.createElement('canvas');c.width=1024;c.height=160;const x=c.getContext('2d');x.fillStyle='#192832';x.fillRect(0,0,c.width,c.height);x.strokeStyle='#a5b5b6';x.lineWidth=7;x.strokeRect(5,5,1014,150);x.fillStyle='#e2e4d6';x.font='bold 64px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(label,512,80,970);const m=mesh();m.quad([-width/2,height/2,0],[width/2,height/2,0],[width/2,-height/2,0],[-width/2,-height/2,0],[1,1,1],6);return {...upload(new Float32Array(m.v)),texture:tex(c)}}
 // The mission beacons and security drone are small world-space meshes.
 const missionMeshes=route.map((q,i)=>{const m=mesh(),col=i===1?[.20,.75,1]:i===2?[.35,.95,.56]:[.97,.78,.28],size=i===1?flightRules.scanRange:i===2?72:38;
  m.ring(0,0,0,size,1.9,col,3);for(let n=0;n<8;n++){const a=n*TAU/8,x=Math.cos(a)*size,z=Math.sin(a)*size;m.box(x,-2,z,1.6,4,1.6,col,3);}return upload(new Float32Array(m.v));});
 const drone=(()=>{const m=mesh(),body=[.22,.29,.34],edge=[.35,.42,.49],red=[1,.14,.08];
  m.box(0,-.8,0,6.8,1.7,5.5,body,2);m.box(0,.84,-1,4.0,1.15,3.8,[.12,.25,.35],7);m.box(0,-.2,3.6,1.6,1.0,2.1,body,2);m.box(0,.1,4.7,5.1,.20,.8,edge,2);
  for(const a of [-1,1]){m.box(a*4.6,.1,0,4,.65,1.2,body,2);m.ring(a*6.2,.56,0,2.8,.34,edge,2);m.box(a*6.2,.64,0,5.0,.13,.35,edge,2);m.box(a*6.2,.6,0,.35,.13,5.0,edge,2);m.box(a*3.1,-.54,-2.75,.65,.27,.12,red,3);}
  m.box(0,-1.0,0,1.85,.30,1.85,red,3);return upload(new Float32Array(m.v));})();
 const prisonSign=sign('CHICAGO STATE PRISON',5.2,.65),prisonWallSign=sign('CHICAGO STATE PRISON',35,3.25),prisonGateSign=sign('CHICAGO STATE PRISON',17,1.7),hangarSign=sign('PRIVATE AIR TERMINAL',18,1.35);

 let models=null,modelsStarted=false;
 // Load only referenced base-color maps; large normal/metalness textures are
 // intentionally not uploaded, keeping the illustrated exterior lightweight.
 function ensureModels(){if(modelsStarted)return;modelsStarted=true;assets().then(async list=>{
  const result=[];
  for(const a of list){
   const imageMap=new Map();
   for(const i of new Set(a.parts.map(p=>p.image).filter(i=>i>=0))){
    const url=URL.createObjectURL(a.images[i]);try{const img=await new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=url});let source=img;if(Math.max(img.width,img.height)>2048){const c=document.createElement('canvas'),s=2048/Math.max(img.width,img.height);c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);source=c}imageMap.set(i,tex(source));}finally{URL.revokeObjectURL(url)}
   }
   result.push(a.parts.map(p=>({...upload(p.data),texture:imageMap.get(p.image),rotor:p.rotor})));
  }
  models=result;
 }).catch(err=>{modelError=err;console.error(err)});}
 function view(e){
  if(e.cinematicExterior)return {...e.cinematicExterior,h:HELI};
  const p=e.p,roof=e.phase==='roof',h=roof?HELI:[p.x,p.y,p.z];let eye,forward;
  if(roof&&!e.boarding){eye=[p.x,p.y+1.65,p.z];forward=e.forward();}
  else if(roof){const t=clamp(e.boarding/2.5,0,1),from=[p.x,p.y+1.65,p.z];eye=from.map((x,i)=>mix(x,add(HELI,[10,7,17])[i],t*t*(3-2*t)));forward=unit(sub(add(HELI,[0,2.1,0]),eye))}
  else{const f=[Math.sin(e.yaw),0,-Math.cos(e.yaw)],back=e.landed?18:16;eye=add(h,add(mul(f,-back),[Math.cos(e.yaw)*3,8.5+e.pitch*9,Math.sin(e.yaw)*3]));eye[1]=Math.max(eye[1],(Math.abs(eye[0])<27&&Math.abs(eye[2])<27?ROOF:0)+2);forward=unit(sub(add(h,[0,1.9,0]),eye))}
  return {eye,forward,h}
 }
 function render(e){
  if(!e.cinematicExterior)ensureModels();
  const height=e.cinematicExterior?g.XscapeSD.renderHeight:canvas.width*244/512;
  if(canvas.height!==height)canvas.height=height;
  const {eye,forward,h}=view(e),daylight=e.daylight??(e.phase==='roof'?.27:e.phase==='landing'?.48:.40),flash=Math.max(0,Math.sin(e.time*.44-1.6))**90*.9*(1-daylight);gl.viewport(0,0,canvas.width,canvas.height);gl.disable(gl.DEPTH_TEST);gl.useProgram(sky);gl.uniform1f(gl.getUniformLocation(sky,'flash'),flash);gl.uniform1f(gl.getUniformLocation(sky,'t'),e.time);gl.uniform1f(gl.getUniformLocation(sky,'heading'),e.yaw);gl.uniform1f(gl.getUniformLocation(sky,'daylight'),daylight);gl.drawArrays(gl.TRIANGLES,0,3);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.useProgram(prog);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(u.tex,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,detailTexture);gl.uniform1i(u.detailTex,1);gl.activeTexture(gl.TEXTURE0);gl.uniformMatrix4fv(u.vp,false,camera(eye,forward,canvas.width/canvas.height));gl.uniform3fv(u.eye,eye);gl.uniform1f(u.flash,flash);gl.uniform1f(u.t,e.time);gl.uniform1f(u.daylight,daylight);let lights=e.lights();gl.uniform3fv(u.spot1,lights[0]);gl.uniform3fv(u.spot2,lights[1]);draw(land,I);for(const a of streetLife(e.time,eye))draw(a.type==='car'?cars[a.style]:people[a.style][a.frame],multiply(translate(a.x,a.y,a.z),rotate(a.yaw,'y')));draw(prisonSign,multiply(translate(0,ROOF+2.94,22.03),rotate(Math.PI,'y')),prisonSign.texture);draw(prisonWallSign,translate(0,28.90,27.42),prisonWallSign.texture);draw(prisonGateSign,translate(0,7.05,65.32),prisonGateSign.texture);draw(hangarSign,translate(-49,9.05,-1722.42),hangarSign.texture);
  if(e.phase==='flight'&&!e.cinematicExterior){
   const q=route[e.nav];if(q)draw(missionMeshes[e.nav],translate(...q));
   const a=e.pursuer;if(a)draw(drone,multiply(translate(a.x,a.y,a.z),rotate(-a.yaw,'y')));
  }
  if(models&&!e.cinematicExterior){
   for(const part of models[1])draw(part,translate(PAD[0],0,PAD[2]),part.texture);
   const yaw=e.phase==='roof'?0:e.yaw,craft=multiply(translate(...h),multiply(rotate(-yaw,'y'),multiply(rotate(e.bank,'z'),rotate(e.tilt,'x'))));
   for(const part of models[0]){
    const rot=part.rotor===1?pivot(e.time*27*e.rotor,'y',[0,(183+50.344)*.023,0]):part.rotor===2?pivot(e.time*44*e.rotor,'x',[13.4*.023,(154.4+50.344)*.023,(465.7-45)*.023]):I;
    draw(part,multiply(craft,rot),part.texture);
   }
  }
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);draw(fenceMesh,I);gl.depthMask(true);gl.disable(gl.BLEND);
  return {eye,forward,ready:!!models}
 }
 return {canvas,render};
}
function draw(v,e){
 if(!renderer&&!modelError){try{renderer=makeRenderer()}catch(err){modelError=err;console.error(err)}}
 v.rect(0,0,512,288,'#101722');
 if(!renderer||modelError){v.text('3D EXTERIOR COULD NOT LOAD',256,130,16,'#e5e9ef','center');v.text('Check WebGL and the two GLB files.',256,151,12,'#b5c3cb','center');return}
 const {eye,forward,ready}=renderer.render(e);v.c.drawImage(renderer.canvas,0,24,512,244);
 if(!e.landed){const c=v.c;c.save();c.strokeStyle='rgba(180,208,235,.25)';c.lineWidth=.6;for(let i=0;i<80;i++){const x=((i*71.37+e.time*170)%562)-25,y=24+(i*49.7+e.time*340)%244;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+10);c.stroke()}c.restore();if(e.phase==='roof'&&!e.boarding){v.line('#dce6f1',252,146,260,146);v.line('#dce6f1',256,142,256,150);}}
 if(e.boarding||e.landed)v.cinematic?.(e.time,24,268);
 v.rect(0,0,512,24,'#0b1420');v.text(String(g.XscapeCampaign?.number(e.index)||e.index+1).padStart(2,'0')+' · '+e.level.title,8,16,14,'#b7d9e3');v.text('LIVES '+e.lives,504,16,13,'#e1e9ed','right');
 if(e.phase!=='roof'){v.text(e.phase==='landing'?'ABOVE PAD '+Math.max(0,e.p.y-PAD[1]).toFixed(1)+' M':'ALT '+Math.round(e.p.y)+' M',8,40,13,'#e2efe9');v.text('SPD '+Math.round(e.speed*3.6)+' KM/H',8,53,13,'#e2efe9');v.text('FUEL '+Math.floor(e.fuel)+'%',504,40,13,'#f3d48b','right');v.rect(427,46,76,4,'#3b454d');v.rect(427,46,76*e.fuel/100,4,'#e7c56e');}
 if(e.phase==='flight'){
  const task=flightTasks[Math.min(e.nav,3)],accent=e.nav===1?'#77dcff':e.nav===2?'#8cecac':'#f0ce7e';
  v.rect(8,63,224,29,'#08101ddd');v.text('MISSION '+(e.nav+1)+'/4 · '+task,13,75,12,accent);
  for(let i=0;i<4;i++)v.rect(13+i*29,81,25,4,i<e.nav?'#8cecac':i===e.nav?accent:'#344253');
  if(e.nav===1||e.nav===2){const n=e.nav===1?e.signal:e.evasion;v.rect(8,95,224,25,'#08101ddd');v.text(e.nav===1?'RADIO LINK':'ESCAPE PROGRESS',13,105,11,accent);v.rect(13,111,205,4,'#344253');v.rect(13,111,205*n,4,accent);}
  if(e.nav===2){const danger=e.lockOn>.55?'#ff665c':'#f3c891';v.rect(395,58,109,33,'#08101ddd');v.text('SECURITY LOCK',499,70,11,danger,'right');v.rect(402,76,97,5,'#3b454d');v.rect(402,76,97*e.lockOn,5,danger);}
 }
 else if(e.exposure>.02){v.text('EXPOSURE',8,40,12,'#f3c891');v.rect(8,45,75,4,'#3b454d');v.rect(8,45,75*e.exposure,4,'#ee7659')}
 if(!e.boarding&&!e.landed){const q=e.target(),d=sub(q,[e.p.x,e.p.y,e.p.z]),dist=Math.hypot(d[0],d[2]),delta=sub(add(q,[0,e.phase==='roof'?2:0,0]),eye),right=unit(cross(forward,[0,1,0])),up=cross(right,forward),depth=dot(delta,forward),f=122/Math.tan(.63);let x=256,y=146;
  if(depth>0){x+=dot(delta,right)/depth*f;y-=dot(delta,up)/depth*f}else{x+=Math.sin(Math.atan2(d[0],-d[2])-e.yaw)>0?270:-270;}
  x=clamp(x,35,477);y=clamp(y,70,230);const col=e.phase==='flight'&&(e.nav===1||e.nav===2)?(e.nav===1?'#77dcff':'#8cecac'):'#f0ce7e';v.line(col,x,y-5,x+5,y);v.line(col,x+5,y,x,y+5);v.line(col,x,y+5,x-5,y);v.line(col,x-5,y,x,y-5);v.text((e.phase==='roof'?'HELICOPTER':e.phase==='flight'?['ESCAPE','RADIO','EVADE','AIRFIELD'][Math.min(e.nav,3)]:'HELIPAD')+' · '+Math.round(dist)+' M',clamp(x,90,422),y-9,11,col,'center');
 }
 if(!ready){v.rect(138,128,236,30,'#0a1422e8');v.text('LOADING EXTERIOR MODELS…',256,147,14,'#dae9ec','center')}
 if(e.landed){v.rect(166,99,180,48,'#0a1a22e8');v.text('TOUCHDOWN',256,119,19,'#95e0bd','center');v.text('SAFE LANDING',256,136,12,'#d7e5df','center')}
 v.rect(0,268,512,20,'#08101de8');v.text(e.noticeTime>0?e.notice:e.prompt,256,282,13,'#e1ebee','center')
}
function introExterior(t){
 const timelapse=t>=18,u=clamp(timelapse?(t-18)/6:t/10,0,1),q=u*u*(3-2*u);
 const eye=timelapse?[mix(145,101,q),mix(83,48,q),mix(160,131,q)]:[mix(240,151,q),mix(205,86,q),mix(-630,175,q)],target=timelapse?[0,18,28]:[mix(12,0,q),mix(35,20,q),mix(-445,28,q)],forward=unit(sub(target,eye));
 return {time:t,daylight:timelapse?.90*(1-q):.90,cinematicExterior:{eye,forward},yaw:Math.atan2(forward[0],-forward[2]),lights:()=>[[999,0,999],[-999,0,999]]};
}
function drawIntro(v,t){
 if(modelError)return false;if(!renderer){try{renderer=makeRenderer()}catch(err){modelError=err;console.warn('Exterior intro unavailable',err);return false}}
 try{renderer.render(introExterior(t));const c=v.c,im=renderer.canvas,sw=im.height*512/288;c.drawImage(im,(im.width-sw)/2,0,sw,im.height,0,0,512,288);return true}catch(err){console.warn('Exterior intro unavailable',err);return false}
}
g.XscapeAirArt={draw,assets,drawIntro,introExterior,world,terrainHeight,streetLife,prisonBounds,prisonWings,prisonTowers};
})(typeof globalThis!=='undefined'?globalThis:window);
