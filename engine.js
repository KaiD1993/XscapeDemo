(function(g){
'use strict';
const W=512,H=288,STEP=1/120,HALF=7,EPS=.01,GRAV=800,SPEED=146,JUMP=330;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),triangle=(t)=>1-Math.abs((t%1+1)%1*2-1);
const intersects=(a,b)=>a.x+a.w>b.x+EPS&&a.x<b.x+b.w-EPS&&a.y+a.h>b.y+EPS&&a.y<b.y+b.h-EPS;
class Xscape{
 constructor(level,opts={}){
  this.cracks=new Map();this.blaster=!!opts.blaster||!!g.XSCAPE_LEVELS[level].relays;this.openDisguiseGates=new Set();this.doorRequest=null;this.prevTalk=false;this.assist=!!opts.assist;this.secretHold=0;this.index=level;this.level=g.XSCAPE_LEVELS[level];this.time=0;this.lives=5;this.invincible=this.assist?Infinity:.8;this.result=null;this.keys=0;this.cds=0;this.events=[];this.checkpoint=false;this.danger=0;this.collected=new Set();this.input={};this.prevJump=false;this.buffer=0;this.coyote=.1;this.notice='';this.noticeTime=0;this.camera=0;this.travel=0;this.flightRings=new Set();this.costume=this.level.costume;this.totalHits=0;this.codeProgress=0;this.codeSolved=false;this.clueRead=false;this.switchOn=false;this.gateUntil=0;this.passedGates=new Set();this.prevUse=false;this.fanDanger=0;this.braking=false;this.guardContacts=new Set();this.stompFlash=0;this.slow=0;this.shots=[];this.fireAt=0;this.openLocks=new Set();
  if(this.level.type==='maze'){this.cell=[1,1];this.safeCell=[1,1];this.alert=0;this.cameraY=0;this.visited=new Set();this.clues=new Set();this.digits=[0,0,0];this.cursor=0;this.pad=false;this.moveAt=0;this.direction=''}
  this.previousMasters=new Set((opts.masterDiscs||[]).filter(n=>Number.isInteger(n)&&n>=1&&n<=7));this.masterDiscs=new Set();this.baseScore=Math.max(0,Number(opts.score)||0);this.power=null;this.catalogFound=false;this.previousCatalog=!!opts.catalogUnlocked;
  const patrols=(this.level.enemies||[]).filter(e=>e.kind==='guard').map((e,i)=>({...e,id:'patrol-'+i,x:(e.a+e.b)/2,hp:3,optional:true,style:e.armored?'armored':'rookie',patrolFace:i%2?1:-1}));
  this.fighters=[...(this.level.fighters||[]),...patrols].map(f=>({...f,maxHP:f.hp,mode:'idle',face:-1,timer:0,cooldown:.3,stun:0,flash:0,vx:0,awake:false,keyTaken:false}));
  if(this.level.relays)this.fighters.forEach(f=>{f.patrolFace=-1;f.hidden=true;f.openAt=Infinity});
  this.flightRate=1;this.cdRecovery=false;this.recoveryRing=null;this.recoveryDistance=0;this.recoveryIndex=0;this.roadCDs=[];this.roadCDAt=2;this.roadCDIndex=0;
  this.pushUntil=0;this.energy=3;this.attack=null;this.attackCooldown=0;this.lure=false;this.lureOpen=false;this.traffic=[];this.trafficAt=1.5;this.pursuitAt=7;this.trafficIndex=0;this.roadScroll=0;this.driveSpeed=98;

  if(this.level.type==='maze')this.p={x:1,y:1};else if(this.level.type==='platform'){this.p={x:this.level.spawn[0],y:this.level.spawn[1],vx:0,vy:0,h:32,ground:true,face:1,ride:null};}
  else if(this.level.type==='drive')this.p={x:256,y:222,face:1,vx:0,vy:0,ground:false,h:26};
  else this.p={x:96,y:145,face:1,vx:0,vy:0,ground:false,h:22};
 }
 emit(name){this.events.push(name)}
 popEvents(){return this.events.splice(0)}
 notify(s){this.notice=s;this.noticeTime=2.4}
 movers(t=this.time){return (this.level.moving||[]).map((m,i)=>{let f=triangle(t/m.period);return {...m,x:m.x+m.dx*f,y:m.y+m.dy*f,id:'m'+i}})}
 gateOpen(b){if(this.keys<b.needs)return false;if(b.requires==='relay')return this.openLocks.has(b.slot);if(b.requires==='lure')return this.lureOpen;if(b.requires==='combat')return this.openDisguiseGates.has(b.x)||b.guards.every(id=>this.fighters.find(f=>f.id===id)?.hp<=0);if(b.requires==='code')return this.codeSolved;if(b.requires==='switch')return this.switchOn;if(b.requires==='timer')return this.time<this.gateUntil||this.passedGates.has(b.x)||(this.gateUntil>0&&this.p.x+HALF>b.x&&this.p.x-HALF<b.x+b.w);return true}
 solids(t=this.time){return this.level.solids.filter(b=>b.fragile?!this.broken(b.x):b.kind!=='gate'||!this.gateOpen(b)).concat(this.movers(t))}
 score(){return this.baseScore+100*this.cds+1000*this.masterDiscs.size+(this.catalogFound?10000:0)}
 masterCount(){return new Set([...this.previousMasters,...this.masterDiscs]).size}
 powerTime(){return this.power?Math.max(0,this.power.until-this.time):0}
 hasPower(name){return this.powerTime()>0&&this.power.effect===name}
 guardIgnored(){return this.hasPower(1)||this.hasPower(2)}
 collectMaster(id){if(this.masterDiscs.has(id)||this.previousMasters.has(id))return;const m=g.XSCAPE_MASTERS.find(d=>d.id===id);if(!m)return;this.masterDiscs.add(id);this.power={...m,until:this.time+m.duration};this.notice=m.name+'  +'+m.points+' PTS';this.noticeTime=3.0;this.emit('master');if(m.effect===1){this.emit('disguise');this.notify('FIND A GUARD AT A DOOR - PRESS D / TALK')}}
 cdReady(){return this.assist||this.cds>=(this.level.cdGoal||0)}
 ready(){return (!this.level.relays||this.openLocks.size===this.level.relays.length)&&(!this.level.requiresBlaster||this.blaster)&&this.cdReady()&&this.keys>=this.level.need&&this.fighters.every(f=>f.optional||f.hp<=0||(this.level.solids||[]).some(b=>b.requires==='combat'&&this.openDisguiseGates.has(b.x)&&b.guards.includes(f.id)))&&(!this.level.requiresCode||this.codeSolved)&&(!this.level.switches?.some(s=>s.kind==='toggle')||this.switchOn)&&(!this.level.switches?.some(s=>s.kind==='timer')||this.passedGates.size>0)}
 nearSwitch(){return (this.level.switches||[]).filter(s=>Math.abs(s.x-this.p.x)<=28&&Math.abs(s.y-this.p.y)<36).sort((a,b)=>Math.abs(a.x-this.p.x)-Math.abs(b.x-this.p.x))[0]}
 activate(s){if(!s)return;if(s.kind==='lure'){if(!this.lure){this.lure=true;this.notify('CALL LIGHT ON - WAIT');this.emit('lure')}}else if(s.kind==='clue'){this.clueRead=true;this.notify('SECURITY CODE: '+this.level.code.join(' - '))}
 else if(s.kind==='code'&&!this.codeSolved){if(s.id===this.level.code[this.codeProgress]){this.codeProgress++;this.codeSolved=this.codeProgress===this.level.code.length;this.notify(this.codeSolved?'SECURITY GATE UNLOCKED':'CODE ACCEPTED '+this.codeProgress+'/3');this.emit('codecorrect');if(this.codeSolved)this.emit('gate')}else{this.codeProgress=0;this.notify('WRONG ORDER - CODE RESET');this.emit('codewrong')}}
 else if(s.kind==='timer'){this.gateUntil=this.time+this.level.gateSeconds;this.notify('AIRLOCK OPEN - MOVE!');this.emit('gate')}
 else if(s.kind==='toggle'){this.switchOn=true;this.notify('EQUIPMENT GATE OPEN');this.emit('gate')}}
 arcs(){return (this.level.hazards||[]).map(b=>({...b,active:(this.time/b.period+b.phase)%1<.48,warning:(this.time/b.period+b.phase)%1>.84}))}
 scroll(){const l=this.level,t=this.travel,late=l.lateStart===undefined?0:Math.max(0,t-l.lateStart);return l.speed*t+.5*(l.accel||0)*t*t+.5*((l.lateAccel??l.accel??0)-(l.accel||0))*late*late}
 flightObstacles(minX=-Infinity,maxX=Infinity){let scroll=this.scroll();return this.level.obstacles.filter(b=>b.x-scroll+b.w/2>=minX&&b.x-scroll-b.w/2<=maxX).map(b=>{if(b.side===undefined)return b;let offset=Math.sin(this.travel*1.65+b.wave*1.7)*b.sway,center=b.center+offset;if(b.side==='top'){let bottom=center-b.gap/2,top=26;if(b.city){top=Math.max(26,bottom-62)}return {...b,y:(top+bottom)/2,h:bottom-top}}let top=center+b.gap/2,bottom=274;return {...b,y:(top+bottom)/2,h:bottom-top}}).filter(b=>b.h>4)}
 surfaceY(x){return (this.level.solids||[]).filter(b=>['floor','stairs'].includes(b.kind)&&x>=b.x&&x<b.x+b.w).reduce((y,b)=>Math.min(y,b.y),288)}
 fans(){return (this.level.fans||[]).map(b=>{let ph=this.time*b.speed/(2*(b.b-b.a))+b.phase,x=b.a+(b.b-b.a)*triangle(ph),face=(ph%1)<.5?1:-1;return {...b,x,y:this.surfaceY(x),face,kind:'fan'}})}
 hidden(){let p=this.p;return p.h<32&&p.ground&&(this.level.hides||[]).some(([a,b])=>p.x>=a&&p.x<=b)}
 fanSees(f){const p=this.p;if(this.hasPower(2)||this.hasPower(4)||this.hidden())return false;let d=p.x-f.x,range=this.level.fanRange||114,ratio=Math.abs(d)/range,y1=f.y-23,y2=p.y-p.h*.62;if(d*f.face<0||ratio>1||y2<y1-28*ratio-5||y2>y1+32*ratio+5)return false;for(let i=1;i<8;i++){let x=f.x+d*i/8,y=y1+(y2-y1)*i/8;if(this.level.solids.some(b=>b.kind!=='gate'&&x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h))return false}return true}
 fanAlert(){return this.fans().some(f=>this.fanSees(f))}

 currentSpeed(){const l=this.level,t=this.travel,late=l.lateStart===undefined?0:Math.max(0,t-l.lateStart);return l.speed+(l.accel||0)*t+((l.lateAccel??l.accel??0)-(l.accel||0))*late}
 bounds(){let p=this.p;return {x:p.x-HALF,y:p.y-p.h,w:HALF*2,h:p.h}}
 enemies(){return (this.level.enemies||[]).filter(e=>e.kind!=='guard').map(e=>({...e,x:e.a+(e.b-e.a)*triangle(this.time*e.speed/(2*(e.b-e.a))),face:((this.time*e.speed/(2*(e.b-e.a)))%1)<.5?1:-1}))}
 beams(){return (this.level.beams||[]).map(b=>({...b,target:b.x+Math.sin(this.time*2*Math.PI/b.period+b.phase*6.28)*b.range}))}
 respawn(){this.poseUntil=0;let p=this.p;this.slow=0;this.shots=[];this.pushUntil=0;this.energy=3;this.attack=null;this.attackCooldown=0;if(this.level.type==='platform'){let s=this.checkpoint?this.level.checkpoint:this.level.spawn;p.x=s[0];p.y=s[1];p.h=32;p.ground=true;p.face=1;p.ride=null;this.camera=clamp(p.x-170,0,this.level.length-W)}else if(this.level.type==='maze'){
   this.cell=[...this.safeCell];this.direction='';this.alert=0;
  }else if(this.level.type==='drive'){p.x=256;p.y=232;this.traffic=this.traffic.filter(a=>a.y<100||a.y>270)}else{p.x=96;p.y=145}
 p.vx=p.vy=0;this.buffer=0;this.coyote=.1;this.danger=0;this.fanDanger=0;this.guardContacts.clear();this.invincible=this.level.type==='flight'?.95:1.55}
 damage(why){if(this.invincible>0||this.result||this.hasPower(4))return;this.lives--;this.totalHits++;this.emit('hurt:'+why);if(this.lives<=0){this.result='lost';this.reason=why;return}this.notify(why);this.respawn()}
 fall(){if(this.result)return;if(this.assist){this.emit('mjfall');this.respawn();this.invincible=Infinity;return}this.lives--;this.totalHits++;this.emit('hurt:'+(this.level.theme==='backstage'?'BROKEN FLOOR':'MISSED THE JUMP'));this.emit('mjfall');if(this.lives<=0){this.result='lost';this.reason='MISSED THE JUMP';return}this.notify('MISSED THE JUMP');this.respawn()}
 complete(){if(this.result)return;this.result='clear';this.emit('clear')}
 step(input={},dt=STEP){if(this.result||dt<=0)return;const oldT=this.time;this.time+=dt;
 if(this.level.type==='platform'){
  const cancel=input.left||input.right||input.up||input.jump||input.down||input.punch||input.kick||input.use||input.talk||!this.p.ground||this.hasPower(1);
  if(cancel)this.poseUntil=0;
  if(input.pose&&!this.prevPose&&!cancel){this.poseIndex=((this.poseIndex??-1)+1)%3;this.poseUntil=this.time+1.1}
 }this.prevPose=!!input.pose;if(this.power&&this.powerTime()<=0){this.power=null;this.emit('powerend')}this.invincible=Math.max(0,this.invincible-dt);this.stompFlash=Math.max(0,this.stompFlash-dt);this.noticeTime=Math.max(0,this.noticeTime-dt);if(!this.assist&&this.level.timer&&this.time>=this.level.timer){this.result='lost';this.reason='SHOW HAS STARTED';this.emit('hurt');return}
 this.slow=Math.max(0,this.slow-dt);if(this.level.type==='maze')this.mazeMove(input,dt);else if(this.level.type==='flight')this.fly(input,dt);else if(this.level.type==='drive')this.drive(input,dt);else this.walk(input,dt,oldT);this.prevJump=!!input.jump||!!input.up;this.prevUse=!!input.use}
 broken(x){return this.time>=this.cracks.get(x)}
 walk(k,dt,oldT){const p=this.p,l=this.level;
  for(const [a,b] of l.breaks||[]){
   if(p.ground&&p.y===260&&p.x>=a-4&&p.x<=b+4&&!this.cracks.has(a))this.cracks.set(a,this.time+.23);
   if(this.broken(a)&&this.time-dt<this.cracks.get(a))this.emit('floorbreak')
  }
  if(this.doorRequest&&this.time>=this.doorRequest.at){
   this.openDisguiseGates.add(this.doorRequest.gate.x);this.emit('gate');this.notify('GUARD OPENS THE DOOR');this.doorRequest=null;
  }
  if(this.hasPower(1)&&!this.doorRequest){
   const gate=this.level.solids.find(b=>b.kind==='gate'&&b.requires==='combat'&&!this.gateOpen(b)&&Math.abs(b.x-p.x)<145);
   const guard=gate&&this.fighters.find(f=>gate.guards.includes(f.id)&&f.hp>0);
   if(guard&&Math.abs(guard.x-gate.x)>30){guard.face=Math.sign(gate.x-guard.x);guard.vx=guard.face*58;guard.x+=guard.vx*dt}
  }
  if(k.talk&&!this.prevTalk&&this.hasPower(1)&&!this.doorRequest){
   const gate=this.level.solids.find(b=>b.kind==='gate'&&b.requires==='combat'&&!this.gateOpen(b)&&Math.abs(b.x-p.x)<85&&b.guards.some(id=>{const f=this.fighters.find(f=>f.id===id);return f&&f.hp>0&&Math.abs(f.x-p.x)<115}));
   if(gate){const guard=this.fighters.find(f=>gate.guards.includes(f.id)&&f.hp>0);this.doorRequest={gate,guard,at:this.time+2.6};this.emit('heyopen');this.notify('WAIT FOR THE GUARD')}
   else this.notify('MOVE NEAR A GUARD AND DOOR');
  }
  this.prevTalk=!!k.talk;
  if(k.use&&!this.prevUse){const sw=this.nearSwitch();if(sw){this.emit('opening');this.activate(sw)}}
  let solids=this.solids();const moving=this.movers();
  if(p.ride!==null){const before=this.movers(oldT).find(m=>m.id===p.ride),after=moving.find(m=>m.id===p.ride);if(before&&after){p.x+=after.x-before.x;p.y+=after.y-before.y}}
  const crouch=!!k.down&&p.ground;let nextH=crouch?19:32;
  if(nextH>p.h&&solids.some(b=>intersects({x:p.x-HALF,y:p.y-nextH,w:HALF*2,h:nextH},b)))nextH=p.h;p.h=nextH;
  let dx=Number(!!k.right)-Number(!!k.left),jump=!!k.jump||!!k.up;
  if(dx)p.face=dx;p.vx=dx*(this.slow>0?.48:1)*(p.h<32?SPEED*.48:this.attack?SPEED*.42:SPEED)*(this.hasPower(5)&&p.h===32&&!this.attack?1.42:1);
  if(jump&&!this.prevJump)this.buffer=.12;else this.buffer=Math.max(0,this.buffer-dt);
  this.coyote=p.ground?.10:Math.max(0,this.coyote-dt);
  if(this.buffer>0&&this.coyote>0&&p.h===32){p.vy=-JUMP*(this.hasPower(3)?1.20:1);p.ground=false;p.ride=null;this.buffer=this.coyote=0;this.emit('jump')}
  if(this.time<this.pushUntil)p.vx=this.pushDir*126;const wasX=p.x;p.x=clamp(p.x+p.vx*dt,HALF,l.length-HALF);
  for(const b of solids){if(p.y<=b.y+EPS||p.y-p.h>=b.y+b.h-EPS)continue;
   if(p.vx>0&&wasX+HALF<=b.x+2&&p.x+HALF>b.x){if(b.kind==='stairs'&&p.ground&&p.y-b.y<=12.1){p.y=b.y}else{p.x=b.x-HALF;p.vx=0}}
   else if(p.vx<0&&wasX-HALF>=b.x+b.w-2&&p.x-HALF<b.x+b.w){if(b.kind==='stairs'&&p.ground&&p.y-b.y<=12.1){p.y=b.y}else{p.x=b.x+b.w+HALF;p.vx=0}}
  }
  const oldY=p.y;p.vy+=GRAV*dt;let newY=p.y+p.vy*dt;p.ground=false;p.ride=null;
  for(const b of solids){if(p.x+HALF<=b.x+EPS||p.x-HALF>=b.x+b.w-EPS)continue;
   if(p.vy>=0&&oldY<=b.y+EPS&&newY>=b.y){newY=b.y;p.ground=true;p.ride=b.id??null}
   else if(p.vy<0&&oldY-p.h>=b.y+b.h-EPS&&newY-p.h<=b.y+b.h){newY=b.y+b.h+p.h;p.vy=0}
  }
  // A descending jump can stomp a heavy guard or boss, bouncing away from its head.
  if(p.vy>0&&!p.ground&&l.canFight&&!this.guardIgnored()){
   const target=this.fighters.find(f=>f.hp>0&&!f.armored&&['heavy','boss'].includes(f.style)&&(!f.lure||this.lureOpen)&&Math.abs(p.x-f.x)<15&&oldY<=f.y-(f.style==='boss'?37:30)+EPS&&newY>=f.y-(f.style==='boss'?37:30));
   if(target){newY=target.y-(target.style==='boss'?37:30);p.vy=-245;this.stompFlash=.35;target.lastMove='stomp';target.repeat=0;this.hitGuard(target,{type:'stomp',damage:3,face:p.face});this.notify('JUMP ATTACK! -3 HP');this.emit('stomp')}
  }
  p.y=Math.max(p.h+24,newY);if(p.y!==newY&&p.vy<0)p.vy=0;if(p.ground)p.vy=0;if(p.y>H+36){this.fall();return}
  const body=this.bounds();
  l.pickups.forEach((i,n)=>{if(this.collected.has(n)||(i.kind==='master'&&this.previousMasters.has(i.id))||(i.kind==='catalog'&&this.previousCatalog))return;if(i.platformY!==undefined&&(!p.ground||Math.abs(p.y-i.platformY)>.1))return;if((i.kind==='cd'&&this.hasPower(7)&&Math.hypot(i.x-p.x,i.y-p.y+16)<90)||intersects(body,{x:i.x-10,y:i.y-10,w:20,h:20})){this.collected.add(n);if(i.kind==='master'){this.collectMaster(i.id)}else if(i.kind==='catalog'){this.catalogFound=true;this.notify('BEATLES CATALOG UNLOCKED! +10000');this.noticeTime=5;this.emit('catalog')}else if(i.kind==='blaster'){this.blaster=true;this.emit('blaster');this.notify('PULSE BLASTER FOUND - X TO FIRE')}else if(['key','outfit','pass','fuel'].includes(i.kind)){this.keys++;if(i.kind==='outfit'){this.costume='stage';this.notify('STAGE OUTFIT EQUIPPED')}else this.notify(i.kind==='fuel'?'HELICOPTER FUEL FOUND':i.kind==='pass'?'BACKSTAGE PASS FOUND':'KEY '+this.keys+' / '+l.need);this.emit(i.kind)}else{this.cds++;this.emit('collect')}}});
  if(l.relays||this.blaster)this.corridor(k,dt);if(l.canFight){this.updateCombat(this.blaster?{...k,punch:false}:k,dt);if(this.doorRequest){const q=this.doorRequest,f=q.guard;f.face=Math.sign(q.gate.x-f.x)||f.face;f.vx=f.face*32;f.x+=f.vx*dt;if(Math.abs(f.x-q.gate.x)<18)f.vx=0}this.guardContact();if(this.result)return}
  if(l.checkpoint&&!this.checkpoint&&p.x>=l.checkpoint[0]&&p.ground){this.checkpoint=true;this.notify('CHECKPOINT');this.emit('checkpoint')}
  for(let b of this.enemies()){let h=b.kind==='cart'?22:32; if(intersects(body,{x:b.x-9,y:b.y-h,w:18,h})){this.damage(b.kind==='cart'?'EQUIPMENT COLLISION':'CAUGHT BY SECURITY');break}}
  if(l.fans){
   const wasHidden=this.fanHidden||false,wasDanger=this.fanDanger;
   this.fanHidden=this.hidden();
   if(this.fanHidden&&!wasHidden&&wasDanger>(l.fanGrace||.42)*.35)this.emit('closecall');
   // Lockers protect crouching players. In the open, jumping
   // over the 32-pixel body and the actual flashlight beam remains possible.
   const touch=!this.hasPower(4)&&!this.hidden()&&this.fans().some(f=>intersects(this.bounds(),{x:f.x-7,y:f.y-32,w:14,h:32}));
   if(touch){this.damage('SPOTTED BY FANS');this.fanDanger=0;if(this.result)return}
   else{let caught=this.fanAlert(),limit=l.fanGrace||.42;this.fanDanger=clamp(this.fanDanger+(caught?dt:-dt*2.8),0,limit);if(wasDanger<limit*.24&&this.fanDanger>=limit*.24)this.emit('hidewarning');if(this.hidden())this.fanDanger=Math.max(0,this.fanDanger-dt*3);if(this.fanDanger>=limit-EPS){this.damage('SPOTTED BY FANS');this.fanDanger=0;if(this.result)return}}
  }
  if(l.beams){let safe=this.hasPower(2)||p.h<32||(l.shadows||[]).some(([a,b])=>p.x>=a&&p.x<=b),caught=!safe&&this.beams().some(b=>Math.abs(p.x-b.target)<24);
   this.danger=clamp(this.danger+(caught?dt:-dt*2.4),0,.31);if(this.danger>=.30){this.damage('SPOTTED BY SEARCHLIGHT');this.danger=0}}
  for(let b of l.solids)if(b.kind==='gate'&&b.requires==='timer'&&!solids.includes(b)&&p.x-HALF>=b.x+b.w)this.passedGates.add(b.x);
  for(let b of this.arcs())if(b.active&&p.y>=b.y-7&&p.y-p.h<b.y&&p.x+HALF>b.x&&p.x-HALF<b.x+b.w){this.damage('LIVE CABLE - JUMP!');break}
  if(p.x>=l.exit[0]-8&&Math.abs(p.y-l.exit[1])<48){if(this.ready())this.complete();else if(!this.cdReady()&&this.noticeTime<=0)this.notify('COLLECT '+(l.cdGoal-this.cds)+' MORE CDs')}
  this.camera=clamp(p.x-W*.36,0,l.length-W)
 }
 patrols(){
  return this.level.patrols.map(([a,b,y,v])=>{
   const t=(this.time*v/(b-a))%2,x=a+(b-a)*triangle(t/2),dir=t<1?1:-1;
   let end=x;
   while(Math.abs(end-x)<4&&this.level.map[y][Math.round(end+dir*.25)]!=='#')end+=dir*.25;
   return {x,y,dir,end}
  })
 }
 mazeMove(k,dt){
  const [x,y]=this.cell,l=this.level,use=(k.use&&!this.prevUse)||(k.jump&&!this.prevJump);
  if(!this.assist&&x===9&&y===9&&k.use&&k.left){
   this.secretHold+=dt;
   if(this.secretHold>=2){this.assist=true;this.invincible=Infinity;this.emit('assist');this.notify('GHOST MODE ONLINE')}
  }else this.secretHold=0;
  const dir=['left','right','up','down'].find(d=>k[d])||'';
  if(!dir)this.direction='';
  if(dir&&(this.direction!==dir||this.time>=this.moveAt)){
   this.direction=dir;this.facing=dir;this.moveAt=this.time+(this.pad?.20:.13);
   const dx=Number(dir==='right')-Number(dir==='left'),dy=Number(dir==='down')-Number(dir==='up');
   if(this.pad){this.cursor=(this.cursor+dx+3)%3;this.digits[this.cursor]=(this.digits[this.cursor]-dy+10)%10;this.emit('click')}
   else if(l.map[y+dy][x+dx]!=='#'){
    this.cell=[x+dx,y+dy];this.emit('step');
    // Only a genuine wrong turn at a dead end, not every wall collision.
    const nx=x+dx,ny=y+dy,open=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>l.map[ny+b]?.[nx+a]&&l.map[ny+b][nx+a]!=='#').length;
    if(open===1&&l.map[ny][nx]==='.'&&!l.discs.some(([a,b])=>a===nx&&b===ny)&&!this.visited.has(nx+','+ny))this.emit('wrongway')
   }
  }
  this.visited.add(this.cell.join(','));const [cx,cy]=this.cell,tile=l.map[cy][cx];
  this.camera+=(clamp(cx*28+14-256,0,l.map[0].length*28-512)-this.camera)*Math.min(1,dt*11);
  this.cameraY+=(clamp(cy*28+14-108,0,l.map.length*28-216)-this.cameraY)*Math.min(1,dt*11);
  if(tile==='L'||'123'.includes(tile))this.safeCell=[cx,cy];
  const spotted=tile!=='L'&&!this.pad&&this.patrols().some(f=>cy===f.y&&(Math.abs(f.x-cx)<.65||(cx-f.x)*f.dir>0&&(cx-f.end)*f.dir<=0));
  this.alert=clamp(this.alert+(spotted?dt:-dt*3),0,.62);
  if(this.alert>=.62&&!this.assist){this.damage('PATROL ALERT');return}
  const n=l.discs.findIndex(([a,b])=>a===cx&&b===cy);
  if(n>=0&&!this.collected.has(n)){this.collected.add(n);this.cds++;this.emit('collect')}
  if('123'.includes(tile)&&!this.clues.has(+tile)){this.clues.add(+tile);this.emit('key')}
  if(tile==='E'&&use){
   if(this.assist){this.complete();return}if(this.clues.size<3||!this.cdReady()){this.notify('NEED 3 CLUES AND 4 CDs');return}
   if(!this.pad){this.pad=true;this.noticeTime=0;this.emit('opening');this.emit('click')}
   else if(this.digits.join('')==='777'){this.emit('codecorrect');this.complete()}
   else{this.emit('codewrong');this.notify('ACCESS DENIED - TRY AGAIN')}
  }
 }
 corridor(k,dt){
  const p=this.p;
  for(const f of this.fighters)if(f.hidden){
   if(f.openAt===Infinity&&p.x>=f.x-194){f.openAt=this.time+.55+(f.doorDelay||0);this.emit('alarm')}
   if(this.time>=f.openAt){f.hidden=false;f.entryAt=this.time;f.cooldown=.5;this.emit('celldoor')}
  }
  if(this.blaster&&k.punch&&this.time>=this.fireAt){
   this.fireAt=this.time+(this.hasPower(6)?.11:.34);
   this.shots.push({x:p.x,y:p.y-18,v:p.face*380});this.emit('pulse')
  }
  this.shots=this.shots.filter(q=>{
   q.x+=q.v*dt;
   if(Math.abs(q.x-p.x)>350||q.x<0||q.x>this.level.length)return false;
   for(const b of this.solids())if(q.x>=b.x&&q.x<=b.x+b.w&&q.y>=b.y&&q.y<=b.y+b.h){
    if(b.requires==='relay'&&Math.abs(q.y-this.lockY(b.slot))<=12){this.openLocks.add(b.slot);this.emit('gate');this.notify('LOCK '+(b.slot+1)+' OPEN')}
    return false
   }
   const f=this.fighters.find(f=>!f.hidden&&f.hp>0&&Math.abs(q.x-f.x)<10&&q.y>=f.y-30&&q.y<=f.y);
   if(!f)return true;
   if(f.armored){this.emit('armorblock');return false}
   this.hitGuard(f,{type:'pulse',damage:1,face:Math.sign(q.v)});return false
  })
 }
 lockY(i){return [241,188,216,179,196][i]}
 guardContact(){
  const touching=new Set();
  for(const f of this.fighters){
   if(this.assist||!f.armored||f.hp<=0||f.armorStun>0||this.guardIgnored()||this.hasPower(4)||this.combatWall(f.x,this.p.x))continue;
   if(intersects(this.bounds(),{x:f.x-10,y:f.y-35,w:20,h:35})){
    touching.add(f.id);
    if(!this.guardContacts.has(f.id)&&this.slow<=0){this.pushDir=Math.sign(this.p.x-f.x)||-this.p.face;this.pushUntil=this.time+.16;this.slow=.9;this.emit('armorblock');this.noticeTime=0}
   }
  }
  this.guardContacts=touching;
 }
 hitGuard(target,a){
  target.hp=this.assist?0:Math.max(0,target.hp-a.damage);target.flash=.18;target.stun=a.type==='stomp'?.62:target.style==='boss'?.17:target.style==='heavy'?.27:.34;
  target.x=clamp(target.x+a.face*(a.type==='stomp'?4:a.damage===2?10:5),target.a,target.b);target.mode=target.hp?'recover':'stunned';target.timer=target.stun;target.cooldown=.25;this.emit('guardhit:'+a.type);
  if(!target.hp){target.downAt=this.time;target.vx=0;this.emit(target.style==='boss'?'bossdefeated':'guarddown');if(target.key)this.notify('KEY DROPPED - COLLECT IT');else if(target.optional)this.notify('SECURITY DOWN');else if(this.combatRemaining()===0)this.notify('EXIT UNLOCKED');else this.notify('GUARD STUNNED')}
 }
 combatRemaining(){return this.fighters.filter(f=>f.hp>0).length}
 combatWall(a,b){return this.solids().some(s=>s.kind==='gate'&&s.x>Math.min(a,b)&&s.x<Math.max(a,b))}
 updateCombat(k,dt){
  const p=this.p;this.attackCooldown=Math.max(0,this.attackCooldown-dt);
  if(!this.attack&&this.attackCooldown<=0&&p.ground&&p.h===32&&(k.punch||k.kick)){
   if(this.hasPower(1)){this.power=null;this.emit('powerend');this.notify('DISGUISE LOST')}const kick=!!k.kick;this.attack={type:kick?'kick':'punch',t:0,face:p.face,at:kick?.19:.10,duration:kick?.48:.29,range:kick?37:26,damage:kick?2:1,hit:false};this.emit(this.attack.type)
  }
  if(this.attack){let a=this.attack;a.t+=dt;
   if(!a.hit&&a.t>=a.at){a.hit=true;let target=this.fighters.filter(f=>!f.hidden&&f.hp>0&&(!f.lure||this.lureOpen)&&Math.abs(p.y-f.y)<23&&(f.x-p.x)*a.face>=-3&&Math.abs(f.x-p.x)<=a.range&&!this.combatWall(f.x,p.x)).sort((u,v)=>Math.abs(u.x-p.x)-Math.abs(v.x-p.x))[0];
    if(target?.armored){
     const behind=(p.x-target.x)*target.face < -6;
     if(behind&&!(target.armorCooldown>0)){
      target.armorStun=3;target.armorCooldown=4.5;target.mode='recover';target.timer=3;target.flash=.4;target.vx=0;
      this.emit('armorstun');this.notify('ARMOR STUNNED - GO!');
     }else{target.flash=.14;this.emit('armorblock');this.notify(behind?'ARMOR RECOVERING':'SHIELD BLOCKS - ATTACK FROM BEHIND')}
    }
    else if(target&&(target.style==='boss'||target.alternate)&&target.lastMove===a.type&&target.repeat>=1){target.flash=.14;target.mode='windup';target.face=Math.sign(p.x-target.x)||target.face;target.timer=.25;this.emit('guardblock');this.notify('BLOCKED - SWITCH ATTACKS')}
    else if(target){target.repeat=target.lastMove===a.type?(target.repeat||0)+1:0;target.lastMove=a.type;this.hitGuard(target,a)}}
   if(a.t>=a.duration){this.attack=null;this.attackCooldown=a.type==='kick'?.20:.12}
  }
  for(const f of this.fighters){if(f.hidden)continue;f.flash=Math.max(0,f.flash-dt);f.vx=0;
   if(f.armored){f.armorCooldown=Math.max(0,(f.armorCooldown||0)-dt);f.armorStun=Math.max(0,(f.armorStun||0)-dt);if(f.armorStun>0){f.mode='recover';f.timer=f.armorStun;continue}}if(!f.hp){if(f.key&&!f.keyTaken&&Math.abs(p.x-f.x)<18&&Math.abs(p.y-f.y)<30){f.keyTaken=true;this.keys++;this.emit('key');this.notify('CELL KEY RECOVERED')}continue}
   if(f.lure&&!this.lureOpen){if(this.lure){f.vx=43;f.x=Math.min(248,f.x+f.vx*dt);f.face=1;if(f.x>=248){this.lureOpen=true;this.emit('celldoor');this.notify('CELL DOOR OPEN')}}continue}
   let delta=p.x-f.x,d=Math.abs(delta),facing=Math.sign(delta)||f.face,reach=f.style==='boss'?40:30;
   f.cooldown=Math.max(0,f.cooldown-dt);f.timer=Math.max(0,f.timer-dt);
   if(this.guardIgnored()&&f.mode==='windup'){f.mode='idle';f.timer=0}if(f.mode==='windup'){if(f.timer<=0){if(d<=reach+3&&Math.abs(p.y-f.y)<23&&!this.guardIgnored()&&!this.hasPower(4)&&delta*f.face>=-6&&p.ground&&p.h>=32&&!this.combatWall(f.x,p.x)&&this.invincible<=0){this.energy--;this.attack=null;this.attackCooldown=.18;if(this.energy<=0)this.damage('CAUGHT BY SECURITY');else{this.invincible=.70;this.emit('hurt:GUARD HIT');this.notify('ENERGY LOST')}}f.mode='recover';f.timer=f.style==='boss'?.48:.67;f.cooldown=.32}continue}
   if(f.mode==='recover'&&f.timer>0)continue;
   f.mode='idle';const far=p.x<f.a-35||p.x>f.b+35||d>(f.optional?92:138)||Math.abs(p.y-f.y)>32||this.guardIgnored()||this.combatWall(f.x,p.x);
   if(far){if(f.optional){if(f.x<=f.a+.1)f.patrolFace=1;if(f.x>=f.b-.1)f.patrolFace=-1;let old=f.x;f.x=clamp(f.x+f.patrolFace*f.speed*dt,f.a,f.b);f.vx=(f.x-old)/dt;f.face=f.patrolFace;f.mode='walk'}continue;}
   if(!f.awake){f.awake=true;if(f.style==='boss'){this.emit('bossintro');this.notify('SECURITY CHIEF')}}
   if(f.armored&&facing!==f.face){
    f.turnWait=(f.turnWait??.75)-dt;
    if(f.turnWait>0){f.mode='recover';f.timer=0;continue}
    f.turnWait=null
   }else f.turnWait=null;
   f.face=facing;if(d>reach-7){let old=f.x;f.x=clamp(f.x+facing*f.speed*dt,f.a,f.b);f.vx=(f.x-old)/dt;f.mode='walk'}
   else if(f.cooldown<=0){f.mode='windup';f.timer=f.optional?.58:f.style==='boss'?.38:f.style==='heavy'?.62:.49;this.emit('guardattack')}
  }
 }
 roadCenter(y){return 256+Math.sin((this.roadScroll+(260-y))*.0022)*36+Math.sin((this.roadScroll+(260-y))*.0041)*10}
 drive(k,dt){let p=this.p;this.braking=!!k.use;this.travel=Math.min(this.level.duration,this.travel+dt*(this.braking?.61:1));let intensity=this.travel/this.level.duration;this.driveSpeed=(98+intensity*105)*(this.braking?.61:1);this.roadScroll+=this.driveSpeed*dt;
  const dx=Number(!!k.right)-Number(!!k.left),dy=Number(!!k.down)-Number(!!k.up||!!k.jump);
  p.vx+=(dx*(this.braking?146:188)-p.vx)*Math.min(1,dt*9);p.vy+=(dy*110-p.vy)*Math.min(1,dt*9);p.y=clamp(p.y+p.vy*dt,115,249);let center=this.roadCenter(p.y);p.x=clamp(p.x+p.vx*dt,center-93,center+93);
  if(this.travel>=this.trafficAt&&this.travel<this.level.duration-3.5){let i=this.trafficIndex++,lane=(i*7+Math.floor(i/3))%5;this.traffic.push({id:i,lane,y:-35,police:i%5===3,speed:45+(i*17)%39});if(i>5&&i%3===0){this.traffic.push({id:i+.5,lane:(lane+2)%5,y:-46,police:false,speed:55})}this.trafficAt=this.travel+Math.max(.92,2.1-intensity*.96)}
  if(this.time>=this.pursuitAt&&this.travel<this.level.duration-5){let lane=clamp(Math.round((p.x-this.roadCenter(p.y))/43)+2,0,4);this.traffic.push({id:'p'+Math.floor(this.time),lane,y:322,police:true,pursuer:true,x:this.roadCenter(322)+(lane-2)*43});this.pursuitAt=this.time+Math.max(4.5,8-intensity*3);this.emit('siren')}
  let hit=false;for(const car of this.traffic){car.y+=(car.pursuer?-(78+intensity*35+(this.braking?45:0)):this.driveSpeed-car.speed)*dt;car.x=this.roadCenter(car.y)+(car.lane-2)*43+(car.police?Math.sin(this.time*2.7+Number(car.lane))*13:0);if(Math.abs(car.x-p.x)<19&&Math.abs(car.y-p.y)<29)hit=true}
  if(hit&&this.invincible<=0){this.emit('crash');this.damage('TRAFFIC COLLISION')}this.traffic=this.traffic.filter(a=>a.y<330&&a.y>-90);
  if(!this.cdRecovery&&this.travel>=this.roadCDAt&&this.travel<this.level.duration-3.5){let lane=(this.roadCDIndex++*3+1)%5;this.roadCDs.push({lane,y:-15});this.roadCDAt+=2.25}
  if(this.travel>=this.level.duration&&!this.cdReady()){this.cdRecovery=true;if(!this.roadCDs.length)this.roadCDs.push({lane:(this.roadCDIndex++*2+1)%5,y:0})}
  for(let cd of this.roadCDs){cd.y+=(this.driveSpeed*.75)*dt;cd.x=this.roadCenter(cd.y)+(cd.lane-2)*43;if(Math.abs(cd.x-p.x)<23&&Math.abs(cd.y-p.y)<29){cd.collected=true;this.cds++;this.emit('collect')}}
  this.roadCDs=this.roadCDs.filter(cd=>!cd.collected&&cd.y<320);
  if(this.travel>=this.level.duration&&this.cdReady()&&!this.result){this.emit('getawayclear');this.complete()}
 }
 finishFlight(){this.cdRecovery=false;this.recoveryRing=null;if(this.level.drop){this.dropAt=this.time;this.emit('landingready');this.notify('GET READY TO JUMP');return}this.complete()}
 collectRecovery(dt){let p=this.p;if(!this.recoveryRing)this.recoveryRing={x:410,y:[120,172,140,96,185][this.recoveryIndex++%5]};
  let cd=this.recoveryRing;cd.x-=70*dt;if(Math.hypot(cd.x-p.x,cd.y-p.y)<28){this.cds++;this.emit('collect');this.recoveryRing=null;if(this.cdReady())this.finishFlight()}else if(cd.x<-32)this.recoveryRing=null
 }
 dropPhase(){
  return (this.time-this.dropAt)%6
 }
 startGlide(){
  this.glide=0;this.ringCount=0;this.wind=0;this.p.x=120;this.p.vx=0;this.p.y=102;
  this.emit('checkpoint');this.noticeTime=0;
 }
 parachute(k,dt){
  const p=this.p;
  if(this.glide===undefined){
   const t=this.dropPhase();p.x=80+t*58;p.y=96;
   if((k.use&&!this.prevUse)||(k.jump&&!this.prevJump)||this.assist){
    if(t>=2&&t<=3.7)this.startGlide();
    else if(!this.assist&&this.noticeTime<=0)this.notify('WAIT FOR THE GOLD ZONE')
   }
   if(t>4.5&&!this.dropMiss){this.dropMiss=true;this.damage('MISSED DROP ZONE')}
   if(t<1)this.dropMiss=false;
   return
  }
  const old=this.glide;this.glide+=dt;
  const dx=Number(!!k.right)-Number(!!k.left);
  this.wind=32*Math.sin(this.glide*1.35)+18*Math.cos(this.glide*.7);
  this.braking=!!k.use;
  p.vx+=(dx*(this.braking?74:142)+this.wind*(this.braking?.2:1)-p.vx)*dt*6;
  p.x=clamp(p.x+dt*p.vx,23,489);
  if(this.assist)p.x+=(256-p.x)*dt*4;
  this.level.hoops.forEach((x,i)=>{
   const at=(i+1)*2.1;
   if(old<at&&this.glide>=at){
    if(Math.abs(x-p.x)<=36||this.assist){this.ringCount++;this.emit('collect')}else this.emit('error')
   }
  });
  if(this.glide>=21){
   if(this.assist||(this.ringCount>=5&&Math.abs(p.x-256)<=26&&this.braking&&Math.abs(p.vx)<44)){this.complete();return}
   const error=this.ringCount<5?'NEED 5 RINGS':Math.abs(p.x-256)>26?'MISSED THE TARGET':'HOLD USE TO BRAKE';
   this.damage(error);this.startGlide();this.notify(error)
  }
 }
 fly(k,dt){const p=this.p,l=this.level;
  if(this.dropAt!==undefined){this.parachute(k,dt);return}let dx=Number(!!k.right)-Number(!!k.left),dy=Number(!!k.down)-Number(!!k.up||!!k.jump);
  const cruise=!this.cdRecovery,rateTarget=cruise?(dx>0?1.27:dx<0?.77:1):1;
  this.flightRate+=(rateTarget-this.flightRate)*Math.min(1,dt*4);
  let windX=0,windY=0;
  if(l.theme==='storm'){let force=clamp((this.travel-2)*1.50,0,l.windCap??46);windY=force*(Math.sin(this.travel*3.1)+.33*Math.sin(this.travel*5.7));windX=force*.35*Math.sin(this.travel*2.15)}
  else{let force=Math.min(30,15+this.travel*.55);windX=force*Math.sin(this.time*1.95);windY=.55*force*Math.sin(this.time*2.7)}
  const factor=Math.min(1,dt*10);
  const wantedX=cruise?clamp((108+dx*41-p.x)*4,-84,84):clamp((108+dx*65-p.x)*4,-100,100);
  p.vx+=(wantedX+windX-p.vx)*factor;p.vy+=(dy*124+windY-p.vy)*factor;
  p.x=clamp(p.x+p.vx*dt,30,460);p.y=clamp(p.y+p.vy*dt,45,249);
  if(this.cdRecovery){this.recoveryDistance+=70*dt;this.collectRecovery(dt);return}
  this.travel=Math.min(l.duration,this.travel+dt*this.flightRate);let scroll=this.scroll();let hitbox={x:p.x-18,y:p.y-9,w:36,h:21};
   for(const b of this.flightObstacles(p.x-22,p.x+22)){let cx=b.x-scroll;let obstacle={x:cx-b.w*.43,y:b.y-b.h*.47,w:b.w*.86,h:b.h*.94};if(intersects(hitbox,obstacle)){this.damage(b.kind==='bolt'?'STRUCK BY LIGHTNING':'FLIGHT COLLISION');break}}
   for(let i=0;i<l.rings.length;i++){let [x,y]=l.rings[i];if(!this.flightRings.has(i)&&Math.hypot(x-scroll-p.x,y-p.y)<26){this.flightRings.add(i);this.cds++;this.emit('collect')}}
   if(this.travel>=l.duration){if(!this.cdReady()){this.cdRecovery=true;this.recoveryRing=null;this.notify('COLLECT '+(l.cdGoal-this.cds)+' MORE CDs')}else this.finishFlight()}

 }
}
g.Xscape=Xscape;g.XSCAPE_STEP=STEP;g.XSCAPE_CONST={W,H,SPEED,JUMP,GRAV};
})(typeof globalThis!=='undefined'?globalThis:window);
