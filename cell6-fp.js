/* Cell 6, integrated first-person room. Keeps the existing intro and puzzle sequence. */
(function(g){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),steel=[.3,.39,.42],edge=[.65,.69,.67],blue=[.12,.28,.32],ink=[.06,.09,.11],paper=[.82,.81,.68],linen=[.74,.76,.66],wood=[.32,.24,.15];
const box=(x,y,z,w,h,d,c,mat=2)=>({x:x-w/2,y,z:z-d/2,w,h,d,color:c,mat});
const fixed=[],walls=[],pipes=[];
function put(x,y,z,w,h,d,c=steel,mat=2,solid=false){const b=box(x,y,z,w,h,d,c,mat);fixed.push(b);if(solid)walls.push(b)}
function pipe(a,b,r=.025,c=edge){pipes.push([a,b,r,c])}
put(0,-.16,0,6,.16,7,[.35,.4,.4],1);put(0,3.2,0,6,.15,7,steel,1,true);
put(-3,0,0,.18,3.2,7,[.47,.53,.52],1,true);put(3,0,0,.18,3.2,7,[.47,.53,.52],1,true);
put(0,0,3.5,6,1.76,.18,[.47,.53,.52],1,true);put(0,2.7,3.5,6,.5,.18,[.47,.53,.52],1,true);
for(const s of [-1,1])put(s*2,1.76,3.5,2,.94,.18,[.47,.53,.52],1,true);
put(0,1.78,3.6,2,.9,.03,[.075,.18,.27],3);
for(let x=-.94;x<1;x+=.31)pipe([x,1.77,3.4],[x,2.7,3.4],.023);
put(0,1.73,3.35,2.15,.07,.29,edge);
put(-1.65,0,-3.5,2.7,3.2,.18,[.47,.53,.52],1,true);put(2.32,0,-3.5,1.36,3.2,.18,[.47,.53,.52],1,true);
put(.67,2.72,-3.5,2,.48,.2,steel,1,true);
walls.push(box(.67,0,-3.45,1.94,2.7,.1,blue));


put(1.38,1.1,-3.35,.17,.25,.12,edge);pipe([1.37,1.24,-3.26],[1.53,1.24,-3.26]);
put(0,-.14,-5,12,.14,3.2,[.35,.4,.4],1);put(0,0,-6.5,12,3.4,.15,steel,1);
for(const x of [-4,0,4]){put(x,0,-6.35,1,2.3,.08,blue);put(x,1.6,-6.3,.65,.38,.04,ink)}
for(let x=-.82;x<=.82;x+=.16)put(x,.2,3.22,.1,.76,.14,edge);
for(const y of [.25,.89])pipe([-.92,y,3.22],[.92,y,3.22],.03);
put(2.4,.75,-2.14,.72,.12,.55,linen,2,true);put(2.4,.88,-2.14,.48,.015,.32,blue);
pipe([2.53,.88,-2.34],[2.53,1.11,-2.34]);pipe([2.53,1.11,-2.34],[2.53,1.11,-2.17]);
pipe([2.4,.75,-2.14],[2.4,.31,-2.14],.042);pipe([2.4,.31,-2.14],[2.8,.31,-2.14],.042);
put(2.88,1.35,-2.15,.025,.64,.54,edge);put(2.85,1.4,-2.15,.02,.52,.45,[.28,.39,.43]);
walls.push(box(2.4,0,-.8,.64,.52,.74,linen));
put(2.79,.65,-.8,.2,.55,.42,linen);
put(2.2,.79,1.7,1.3,.075,.7,wood,4,true);
for(const x of [1.67,2.73])for(const z of [1.45,1.95])put(x,0,z,.075,.79,.075,wood,4);
put(2.2,.87,1.7,.64,.025,.44,edge);pipe([2.4,.89,1.77],[2.4,1.02,1.77],.065,steel);
for(let i=0;i<5;i++)pipe([2.84,.12+i*.72,-3.15],[2.84,.12+i*.72,3.1],.017,steel);
put(.5,3.05,.2,1.2,.07,.25,ink);put(.5,3.02,.2,1,.025,.17,[.56,.64,.61],3);
const objects=[{id:'door',x:.67,y:1.3,z:-3.34,name:'CELL DOOR'},{id:'bed',x:-2.2,y:.6,z:-1.5,name:'BED'},
 {id:'wire',x:2.43,y:.4,z:-2.05,name:'BENT WIRE'},{id:'basin',x:2.4,y:.85,z:-2.14,name:'WASHBASIN'},
 {id:'spoon',x:2.06,y:.9,z:1.63,name:'METAL SPOON'},{id:'desk',x:2.2,y:.87,z:1.7,name:'DINNER TRAY'},
 {id:'toilet',x:2.4,y:.5,z:-.8,name:'TOILET'},{id:'vent',x:-2.87,y:.52,z:-1.48,name:'VENTILATION GRILLE'}];
const bedBox=e=>box(-2.2,0,-1.53+e.bedTravel*2.35,1.25,.84,2.1,steel);
const world={bounds:(x,z)=>Math.abs(x)<2.7&&z>-3.22&&z<3.19,solids:e=>[...walls,bedBox(e)],support(x,z,maxY,e){let y=0;for(const b of [...walls,bedBox(e)])if(x>b.x&&x<b.x+b.w&&z>b.z&&z<b.z+b.d&&b.y+b.h<=maxY+.01)y=Math.max(y,b.y+b.h);return y<=maxY+.01?y:null;}};
// Small personal belongings create believable dead ends without highlighting solutions.
put(-2.78,1.08,1.8,.4,.075,1.3,wood,4);
put(-2.64,1.16,1.54,.21,.025,.32,[.27,.18,.12],4);
for(let i=0;i<5;i++)put(-2.64,1.17+i*.007,1.54,.18,.006,.29,[.75,.71,.6],4);
put(-2.64,1.15,2.14,.2,.04,.32,paper,4);
put(1.7,.03,2.7,.22,.07,.45,ink);put(2,.03,2.7,.22,.07,.45,ink);
put(-2.86,1.45,.77,.025,.33,.23,wood);
put(-2.84,1.47,.77,.012,.27,.18,[.55,.59,.56],4);
for(const [x,z]of [[2.74,2.65],[-2.8,2.7]])pipe([x,1.7,z],[x,1.7,z+.12],.02);
put(2.8,1.29,2.7,.12,.43,.37,[.55,.57,.48],4);
objects.push(
 {id:'letters',x:-2.62,y:1.2,z:2.14,name:'LETTERS'},
 {id:'journal',x:-2.62,y:1.2,z:1.54,name:'NOTEBOOK'},
 {id:'photo',x:-2.8,y:1.6,z:.77,name:'SMALL PHOTOGRAPH'},
 {id:'shoes',x:1.85,y:.1,z:2.7,name:'SPARE SHOES'},
 {id:'towel',x:2.7,y:1.5,z:2.7,name:'TOWEL'}
);
const old=g.XSCAPE_LEVELS[0];g.XSCAPE_LEVELS[0]={...old,type:'stairs3d',cell3d:true,canFight:false,goal:'Find a way out of your locked cell.',tip:'WASD move · Mouse look · SPACE jump · CTRL crouch · E examine or hold to use · ? hints'};
class Cell extends g.XscapeService{
 constructor(opts={}){
  super(opts);this.index=0;this.level=g.XSCAPE_LEVELS[0];this.service=false;this.cell3d=true;this.geometry=g.CellRoomFP;this.motionWorld=world;this.p={x:.05,y:0,z:1.05,vx:0,vy:0,ground:true};this.yaw=.35;this.pitch=-.1;this.eyeY=1.6;this.torch=false;
  this.wire=false;this.spoon=false;this.pin=false;this.checked=false;this.bedTravel=0;this.bedMoved=false;this.bolts=2;this.ventOpen=false;this.hold=0;this.crawl=0;this.cluesSpoken=new Set();this.deadEndAt=-10;
 }
 objective(){return !this.checked?'Examine the bed and its wheels.':!this.wire&&!this.pin?'Search the pipe under the washbasin.':!this.pin?'Use the bent wire at the bed.':!this.bedMoved?'Hold E at the bed to roll it clear of the wall.':!this.spoon?'Check the dinner tray for a thin metal tool.':!this.ventOpen?'Hold E at the grille to loosen both screws.':'Press E at the open grille to crawl into the duct.'}
 say(group,text){this.notify(text);if(!this.cluesSpoken.has(group)){this.cluesSpoken.add(group);this.emit('cellvoice:'+group)}}
 candidates(){return objects.filter(o=>!(o.id==='wire'&&(this.wire||this.pin))&&!(o.id==='spoon'&&this.spoon)&&!(o.id==='vent'&&!this.bedMoved)).map(o=>o.id==='bed'?{...o,z:-1.53+this.bedTravel*2.35}:o)}
 target(){
  const eye=this.eye(),f=this.forward();return this.candidates().map(o=>{
   const dx=o.x-eye[0],dy=o.y-eye[1],dz=o.z-eye[2],d=Math.hypot(dx,dy,dz);return {o,d,s:(dx*f[0]+dy*f[1]+dz*f[2])/d};
  }).filter(a=>a.d<2.6&&a.s>.92&&this.clearRay(a.o)).sort((a,b)=>a.d-b.d)[0]?.o;
 }
 clearRay(o){
  const a=this.eye(),d=Math.hypot(o.x-a[0],o.y-a[1],o.z-a[2]);
  const solid=[...walls,...(o.id==='bed'?[]:[bedBox(this)])];
  for(let n=.12;n<d-.15;n+=.08){const t=n/d,x=a[0]+(o.x-a[0])*t,y=a[1]+(o.y-a[1])*t,z=a[2]+(o.z-a[2])*t;if(solid.some(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h&&z>b.z&&z<b.z+b.d))return false}
  return true;
 }
 use(o){
  if(!o)return;
  g.XscapeFPReach(this,o,['wire','spoon'].includes(o.id)?'pickup':'press',o.id==='wire'?'WIRE':o.id==='spoon'?'SPOON':null);
  switch(o.id){
   case 'letters':this.deadEnd('No… that won’t help me.');break;
   case 'journal':this.deadEnd('No… I need something else.');break;
   case 'photo':this.notify('I need to get out of here.');break;
   case 'shoes':this.deadEnd('Nothing useful here.');break;
   case 'towel':this.deadEnd('No… that won’t help me.');break;
   case 'door':this.say('celllocked','Locked from the outside.');this.emit('celltrydoor');break;
   case 'bed':
    this.holdingBed=true;
    if(!this.checked){this.checked=true;this.say('cellwheel','The wheel by the pillow is pinned.');}
    else if(!this.pin){if(this.wire){this.pin=true;this.wire=false;this.say('cellmovebed','Now I can move the bed.');this.emit('cellbolt')}else this.say('cellneedtool','I need something hooked to pull the pin out.');}
    break;
   case 'wire':this.wire=true;this.notify('BENT WIRE');this.emit('key');break;
   case 'spoon':this.spoon=true;this.notify('METAL SPOON');this.emit('key');break;
   case 'vent':
    if(this.ventOpen){this.crawl=.001;this.emit('crawl');}
    else if(!this.spoon)this.notify('Two screws. I need something thin and metal.');
    break;
   default:this.say('cellempty','Nothing useful here.');
  }
 }
 deadEnd(text){
  this.notify(text);if(this.time-this.deadEndAt<5)return;
  this.deadEndAt=this.time;this.emit('mjreject');
 }
 updateGuard(){}
 step(k={},dt=g.XSCAPE_STEP){
  if(this.crawl){
   this.time+=dt;this.crawl+=dt;
   const t=Math.min(1,this.crawl/2.5);
   this.p.x+=(-2.65-this.p.x)*dt*3;this.p.z+=(-1.48-this.p.z)*dt*3;
   this.eyeY+=(.53-this.eyeY)*dt*5;this.yaw+=(-Math.PI/2-this.yaw)*dt*4;this.pitch+=(0-this.pitch)*dt*4;this.prompt='';
   if(t>=1)this.complete();return;
  }
  super.step(k,dt);const o=this.target();
  if(k.use&&(o?.id==='bed'||this.holdingBed)&&this.pin&&!this.bedMoved){this.bedTravel=Math.min(1,this.bedTravel+dt*.5);if(this.bedTravel>=1){this.bedMoved=true;this.say('cellgrille','A grille!');this.emit('cellbed');}}
  if(k.use&&o?.id==='vent'&&this.spoon&&!this.ventOpen){if(!this.reach||this.time-this.reach.start>this.reach.duration)g.XscapeFPReach(this,o,'press');this.hold+=dt;if(this.hold>=1.15){this.hold=0;this.bolts--;this.emit('cellbolt');if(!this.bolts){this.ventOpen=true;this.say('cellgrillefree','The grille is free.');this.emit('cellvent')}else this.say('cellscrew','One screw loose.');}}
  else this.hold=0;
  if(!k.use)this.holdingBed=false;
  this.prompt=o?(o.id==='bed'&&this.pin&&!this.bedMoved?'Hold E to move bed':o.id==='vent'&&this.ventOpen?'Press E to enter duct':o.id==='vent'&&this.spoon?'Hold E to loosen screw':'Press E to examine '+o.name.toLowerCase()):'';
 }
}
function fixedArt(m){
 for(const b of fixed)m.cub(b);
 for(const [a,b,r,c]of pipes)m.limb(a,b,r,r,c,2,10);
 const axes=[[1,0,0],[0,1,0],[0,0,1]];
 m.oval([2.4,.2,-.8],axes,[.19,.24,.22],linen);m.oval([2.4,.4,-.8],axes,[.32,.1,.38],linen);m.oval([2.4,.48,-.8],axes,[.23,.012,.29],ink);
 for(let n=0;n<28;n++){const a=n*Math.PI/14,b=(n+1)*Math.PI/14;m.limb([2.4+Math.cos(a)*.265,.49,-.8+Math.sin(a)*.325],[2.4+Math.cos(b)*.265,.49,-.8+Math.sin(b)*.325],.024,.024,edge,2,7);}
 m.oval([2.4,.88,-2.14],axes,[.22,.012,.15],ink);
 m.oval([-2.815,1.66,.745],axes,[.008,.034,.027],[.65,.5,.38]);m.oval([-2.815,1.585,.745],axes,[.008,.05,.04],blue);
 m.label({origin:[.67,2.84,-3.32],right:[1,0,0],type:24,w:.4,h:.24});
}
function dynamicArt(m,e){
 const b=bedBox(e),z=-1.53+e.bedTravel*2.35;
 const doorOpen=e.introCell?1-ease((e.time-14.4)/1.35):0;
 if(doorOpen<1){const x=.67-1.94*doorOpen;m.cub(box(x,0,-3.4,1.94,.72,.11,blue));for(let n=-.9;n<.95;n+=.22)m.limb([x+n,.72,-3.4],[x+n,2.6,-3.4],.022,.022,edge,2,8);for(const y of [1.12,2.08,2.6])m.cub(box(x,y,-3.4,1.96,.06,.09,edge));m.cub(box(x+.76,1.25,-3.34,.14,.12,.12,steel));m.limb([x+.69,1.35,-3.30],[x+.84,1.35,-3.30],.026,.026,edge,2,8);m.limb([x+.69,1.35,-3.52],[x+.84,1.35,-3.52],.026,.026,edge,2,8);}
 m.cub(box(-2.2,.46,z,1.25,.1,2.12,steel));m.cub(box(-2.2,.56,z,1.21,.17,2.03,linen,4));
 m.cub(box(-2.2,.73,z+.23,1.21,.06,1.43,[.28,.4,.37],4));m.oval([-2.2,.76,z-.72],[[1,0,0],[0,1,0],[0,0,1]],[.44,.11,.24],linen);
 for(const x of [-2.77,-1.63])for(const a of [-1,1]){m.limb([x,.12,z+a],[x,.98,z+a],.028,.028,edge,2,8);m.oval([x,.11,z+a],[[1,0,0],[0,1,0],[0,0,1]],[.067,.067,.035],ink);}
 for(const a of [-1,1])m.limb([-2.77,.98,z+a],[-1.63,.98,z+a],.028,.028,edge,2,8);
 m.cub(box(-2.878,.16,-1.48,.04,.74,.94,ink));
 if(!e.ventOpen){
  for(let a=-.39;a<=.4;a+=.075)m.cub(box(-2.83,.24,-1.48+a,.025,.57,.027,edge));
  for(let i=0;i<e.bolts;i++)m.oval([-2.81,.52,-1.9+i*.84],[[1,0,0],[0,1,0],[0,0,1]],[.016,.025,.025],edge);
 }
 if(!e.spoon){m.limb([2.06,.9,1.5],[2.06,.9,1.71],.012,.012,edge,2,8);m.oval([2.06,.9,1.74],[[1,0,0],[0,1,0],[0,0,1]],[.03,.008,.05],edge);}
 if(!e.wire&&!e.pin){m.limb([2.35,.4,-2.05],[2.57,.43,-2.04],.009,.009,edge,2,6);m.limb([2.57,.43,-2.04],[2.55,.51,-2.04],.009,.009,edge,2,6);}
}
function hud(v,e){
 if(e.introCell)return;
 v.rect(0,0,512,24,'#0c1024');v.text('01  CELL 6',9,16,14,'#e8c77d');v.text('LIVES '+e.lives,503,16,13,'#fff','right');v.rect(255,144,2,2,'#fff');
 v.rect(0,268,512,20,'#08101de8');v.text(e.prompt,256,282,13,'#e5e9dd','center');
 if(e.noticeTime>0){v.rect(25,41,462,22,'#060915df');v.text(e.notice,256,56,13,'#ffdc9b','center')}
 if(e.hold){v.rect(199,166,114,3,'#222e39');v.rect(199,166,114*e.hold/1.15,3,'#e8c77d');}
 if(e.wire||e.spoon)v.text([e.wire?'WIRE':'',e.spoon?'SPOON':''].filter(Boolean).join(' · '),12,260,12,'#e8c77d');
 if(e.crawl)v.rect(0,24,512,244,'rgba(0,0,0,'+Math.max(0,(e.crawl-1.6)/.9)+')');
}
const LegacyIntro=g.XscapeIntro;
const mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const norm=v=>{const d=Math.hypot(...v)||1;return v.map(a=>a/d)};
const shot=(eye,target,fov)=>({eye,forward:norm(target.map((v,i)=>v-eye[i])),...(fov?{fov}:{})});
const actor=(modelVariant,x,y,z,face,clip='Idle',clipTime=0)=>({modelVariant,x,y,z,face,clip,clipTime,row:0,scale:1,hp:1,hitAt:-10,entered:true,phase:0});
function introBlink(t,events){return events.reduce((n,at)=>Math.max(n,Math.max(0,1-Math.abs(t-at)/.115)),0);}
// A short jaw envelope for the original supplied spoken line only.
const mouthEnvelope=[0.29, 0.21, 0.96, 0.82, 0.75, 0.88, 0.93, 0.89, 0.98, 0.81, 0.35, 0.76, 0.35, 0.05, 0.07, 0.74, 0.96, 1.0, 0.47, 0.7, 0.79, 0.73, 0.79, 0.82, 0.86, 1.0, 0.95, 0.88, 0.61, 0.81, 0.88, 0.74, 0.39, 0.0, 0.05, 0.68, 0.84, 0.73, 0.7, 0.8, 0.73, 0.64, 0.46, 0.36, 0.21, 0.19, 0.0, 0.0, 0.0, 0.0, 0.0];
function mouthCue(t){const u=(t-27.2)*40;if(u<0||u>=mouthEnvelope.length-1)return 0;const i=Math.floor(u);return mix(mouthEnvelope[i],mouthEnvelope[i+1],u-i);}
function introShot(t){
 const actors=[];let camera;
 if(t<18){
  const turn=ease((t-11.95)/.55),walk=ease((t-12.42)/1.36),close=ease((t-14.4)/1.35);
  const michael=actor(3,-.93,0,.54,0,'Look',Math.max(0,t-10)%2);michael.blink=introBlink(t,[10.52,12.88,16.3]);
  const listen=ease((t-10.65)/.36);
  michael.expression={gaze:-.14*listen,brow:.54*listen,asym:.55*listen,mouth:-.28*listen};
  actors.push(michael);
  const openGrip=.67-1.94+.765,walkEnd=openGrip+.30,heading=Math.atan2(walkEnd-.58,2.34),walkDistance=Math.hypot(walkEnd-.58,2.34);
  let officer=actor(2,mix(.58,walkEnd,walk),0,mix(-1.65,-3.99,walk),mix(Math.PI,heading,turn),walk>0&&walk<1?'Walk':'Idle',walk>0&&walk<1?(walkDistance*walk/1.38)%1:Math.max(0,t-10)%2);
  if(t>=13.78){
   const gripX=openGrip+1.94*close,approach=ease((t-13.78)/.62),release=ease((t-16.2)/.4);
   const depart=ease((t-16.95)/1.0),turnOut=ease((t-16.45)/.50),lockTurn=ease((t-15.74)/.38);
   // Approach directly to the open gate. Pivot while stationary, take normal
   // forward steps with the moving handle, then face the lock before leaving.
   const x=gripX+.30+depart*1.1;
   const face=mix(mix(heading,Math.PI/2,approach),Math.PI,lockTurn)-(Math.PI-Math.atan2(1.1,.52))*turnOut;
   const walking=(close>0&&close<1)||depart>0;
   officer=actor(2,x,0,-3.99-depart*.52,face,walking?'Walk':'Close',walking?((1.94*close+depart*Math.hypot(1.1,.52))/1.38)%1:0);
   if(t>=15.59&&t<15.82){
    const phase=(1.94*close/1.38)%1;officer.clip='Close';officer.clipTime=0;
    officer.blendFrom={clip:'Walk',time:phase,weight:1-ease((t-15.59)/.23)};
   }else if(t>16.95&&t<17.15)officer.blendFrom={clip:'Close',time:0,weight:1-ease((t-16.95)/.2)};
   officer.grip=[gripX,1.35,-3.52];officer.gripWeight=approach*(1-release);
   if(t>15.75&&t<16.2)officer.grip=[gripX,1.35-.13*ease((t-15.75)/.22),-3.52];
  }
  actors.push(officer);
  if(t<11.38){const zoom=ease((t-10)/1.38);camera=shot([mix(-.76,-.81,zoom),1.60,mix(-.29,-.13,zoom)],[-.93,1.59,.54]);}
  else if(t<13.82)camera=shot([1.32,1.63,2.18],[.12,1.32,-1.7]);
  else camera=shot([1.20,1.49,-1.30],[.57,1.31,-3.62]);
 }else{
  const q=t-24;
  // Cut directly from a tightly framed overhead eye shot to Michael
  // already sitting at the edge and pushing himself up. No full-body
  // transitional "rolling" shot, which looked awkward with this source rig.
  if(q<1.70){
   const a=actor(3,-2.20,.005,-1.53,Math.PI,'Sleep',q);a.blink=1-ease((q-.64)/.63);
   const awake=ease((q-1.10)/.32);
   a.expression={gaze:.135*awake,brow:.44*awake,asym:.24*awake};actors.push(a);
   const zoom=ease(q/1.7);camera=shot([-2.20,mix(1.40,1.35,zoom),-2.17],[-2.189,1.055,-2.282],.17);
  }
  else if(q<2.90){const w=ease((q-1.70)/1.2);actors.push(actor(3,mix(-1.69,-.88,w),.005,-1.53,Math.PI/2,'Stand',q-1.70));camera=shot([.65,1.47,-.92],[-1.10,1.28,-1.53]);}
  else if(q<6.25){const zoom=ease((q-2.90)/3.35),a=actor(3,-.88,0,-1.53,Math.PI/2,'Look',(q-2.90)%2);a.blink=introBlink(t,[28.16,29.63]);a.speech=mouthCue(t);
   const focus=ease((t-27.12)/.41),look=ease((t-28.68)/.34);
   a.expression={gaze:.16*look,furrow:.64*focus,squint:.52*focus,mouth:-.32*focus+.58*look};
   actors.push(a);camera=shot([mix(-.05,-.28,zoom),1.60,-1.48],[-.88,1.575,-1.53]);}
  else {const eye=[.05,1.6,1.05];camera=shot(eye,[eye[0]+Math.sin(.35),eye[1]-.1,eye[2]-Math.cos(.35)]);}
 }
 return {actors,camera};
}
class CellIntro extends LegacyIntro{
 constructor(audio){super(audio);this.room=new Cell({assist:true});this.room.introCell=true;}
 draw(v){
  const t=this.time,e=this.room;g.XscapeStairArt.prewarm?.(v);
  if(t<10||t>=18&&t<24){
   if(!g.XscapeAirArt?.drawIntro(v,t)){super.draw(v);v.cinematic?.(t);return}
   v.cinematic?.(t,24,268);
   const c=v.c;if(t<10){v.rect(0,0,512,288,'#10132730');for(const [start,title,y,size,col,font] of [[2,'MICHAEL JACKSON',86,23,'#e8e9e9','Inv'],[4,'Xscape',129,54,'#f3d16e','VT'],[5.6,'THE GAME',156,20,'#d7e5e9','Inv']])if(t>start){c.save();c.globalAlpha=clamp(t-start,0,1);v.text(title,256,y,size,col,'center',font);c.restore()}}
   else{const q=(t-18)/6;c.save();c.globalAlpha=clamp(q*4,0,1);v.text('by',256,207,18,'#dfded6','center');const brand=[['KAI','#d01762'],['MAKES','#f5c64c'],['MUSIC','#43afbb']];c.font='21px Inv,monospace';let pen=256-(brand.reduce((w,[s])=>w+c.measureText(s).width,0)+12)/2;for(const [word,color] of brand){v.text(word,pen,233,21,color,'left','Inv');pen+=c.measureText(word).width+6}c.restore()}
   let fade=0;for(const edge of [0,10,18,24])fade=Math.max(fade,Math.max(0,1-Math.abs(t-edge)/.32));if(fade)v.rect(0,0,512,288,'rgba(0,0,0,'+fade+')');v.rect(0,0,512,24,'#050910');v.rect(0,268,512,20,'#050910');return;
  }
  // Preserve the established sequence if a device cannot upload either new model.
  if(!g.XscapeStairArt.characterReady?.(e,2)||!g.XscapeStairArt.characterReady?.(e,3)){super.draw(v);v.cinematic?.(t);return}
  const scene=introShot(t);e.time=t;e.cinematicActors=scene.actors;e.cinematicCamera=scene.camera;e.fighters=[];e.p={x:.05,y:0,z:1.05,vx:0,vy:0};e.eyeY=1.6;
  g.XscapeStairArt.draw(v,e);
  v.cinematic?.(t,24,268);
  v.rect(0,0,512,24,'#050910');v.rect(0,268,512,20,'#050910');
  if(t>10.65&&t<13.1){v.rect(127,225,258,23,'#060915df');v.text('GUARD: “Time to sleep!”',256,241,16,'#e5e9dd','center')}
  if(t>27.1&&t<31.6){v.rect(65,225,382,23,'#060915df');v.text('MICHAEL: “Time to get out of here!”',256,241,16,'#e5e9dd','center')}
  let fade=0;for(const edge of [10,18,24,30.25,32])fade=Math.max(fade,Math.max(0,1-Math.abs(t-edge)/.32));if(fade)v.rect(0,0,512,288,'rgba(0,0,0,'+fade+')');
 }
}
g.XscapeCellIntroShot=introShot;
g.XscapeIntro=CellIntro;
g.CellRoomFP={fixed:fixedArt,dynamic:dynamicArt,hud,world};g.XscapeCellFP=Cell;
})(globalThis);
