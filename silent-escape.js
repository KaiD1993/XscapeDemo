/* SILENT ESCAPE: continuous first-person duct maze and office puzzle. */
(function(g){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), TAU=Math.PI*2;
const level={title:'SILENT ESCAPE',setting:'PRISON / SERVICE DUCTS',type:'stealth',theme:'prison',costume:'prison',goal:'Find the guard office through the ventilation ducts.',tip:'W / S crawl; click for mouse look or drag to turn. Arrow keys also turn. Hold C (or X) to move quietly. M shows your explored route. E examines objects.',cdGoal:0,need:0,solids:[],pickups:[],fighters:[],canFight:false,music:'silentescape'};
g.XSCAPE_LEVELS.splice(1,0,level);for(const m of g.XSCAPE_MASTERS)m.level++;
// Fictional maze, not a reconstruction of any actual facility.
const map=[
 '###############',
 '#S....#...#.BO#',
 '###.#.#.#.#.#.#',
 '#...#...#...#.#',
 '#.#####.#####.#',
 '#.....#.......#',
 '#.###.###.###.#',
 '#...#.....#...#',
 '###.#######.###',
 '#...#.....#...#',
 '#.#.#.###.###.#',
 '#.#...#.......#',
 '###############'
];
const start={x:1.5,y:1.5,a:0},office={x:13.5,y:1.5,a:-Math.PI/2},buzzer={x:12.5,y:1.5};
const noisy=new Set(['3,1','5,2','7,3','9,1','11,3','13,4','11,7','3,9','8,9']);
const tile=(x,y)=>map[Math.floor(y)]?.[Math.floor(x)]||'#';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// Use the visible wall face, not just the centre of its floor tile.
function visibleControl(d,x,y,range=3.1){
 const dx=x-d.x,dy=y-d.y,len=Math.hypot(dx,dy);
 if(len>range)return false;
 if(len>.9&&(dx*Math.cos(d.a)+dy*Math.sin(d.a))/len<.65)return false;
 const steps=Math.max(1,Math.ceil(len/.08));
 for(let i=1;i<=steps;i++)if(tile(d.x+dx*i/steps,d.y+dy*i/steps)==='#')return false;
 return true;
}
const dialogue=[
 ['MICHAEL',"Hey, it's me. I need you to do me a favor.",3.1],['VOICE',"Michael?! Where the hell are you?",2.7],['MICHAEL',"There's no time to explain. I need a helicopter.",3.5],['VOICE',"Where?",1.1],['MICHAEL',"The old airfield. In twenty minutes.",2.7],['VOICE',"You got it.",1.5],['MICHAEL',"And bring my blue suit!",2.3]
];
const guardWarnings=[
 "Did you hear that?",
 "There it is again. Check upstairs.",
 "Someone's in the vents!"
];
const recordedWarnings=[['whatwasthat','What was that?'],['whatsgoingon',"What's going on?"],['weknowyoure',"We know you're here!"]];
function warningLine(i){
 const files=g.XSCAPE_AUDIO_FILES||[],names=files.map(f=>f.split('/').pop().toLowerCase().replace(/\.[^.]+$/,'').replace(/-\d+$/,'').replace(/[ _-]/g,''));
 if(names.includes('guardductwarning'+(i+1))||names.includes(['diduhearthat','','someonesinthevents'][i]))return guardWarnings[i];
 const [stem,line]=recordedWarnings[i];return names.some(n=>new RegExp('^'+stem+'[0-9]*$').test(n))?line:guardWarnings[i]
}
const callLead=4.4,callTalk=dialogue.reduce((a,b)=>a+b[2],0),callLength=callLead+callTalk+1.6;
const OfficeWorld={
 bounds:{x:4.30,z:3.34},vent:{x:-2.82,z:3.37},drop:{x:-2.82,z:2.16},phone:{x:2.82,z:.72},exit:{x:3.10,z:-3.30},
 // Footprints match the actual meshes in office-3d.js.
 furniture:[{x:-1.22,z:-.68,w:2.48,d:1.04},{x:-1.22,z:-2.36,w:.83,d:.80},{x:3.62,z:.72,w:1.06,d:1.48},{x:-3.76,z:-1.08,w:.76,d:2.5},{x:1.01,z:-2.93,w:1.32,d:.66}]
};
function officeBlocked(x,z,called=false){
 const r=.21,W=OfficeWorld.bounds;
 if(Math.abs(x)>W.x-r||z>W.z-r)return true;
 if(z<-W.z+r&&!(called&&Math.abs(x-OfficeWorld.exit.x)<.65&&z>-4.7))return true;
 return OfficeWorld.furniture.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);
}
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
class SilentEscape extends g.Xscape {
 constructor(opts={}){super(1,opts);this.p={x:76,y:251,vx:0,vy:0,h:32,ground:true,face:1};this.duct={...start};this.mode='duct';this.room=0;this.noise=0;this.visited=new Set(['1,1']);this.mapOpen=false;this.prev={};this.noticeTime=0;this.observed=false;this.distracted=false;this.called=false;this.sceneTime=0;this.walk=0;this.crawl=0;this.soundDistance=0;this.suspicious=false;this.prompt='FIND THE OFFICE · KEEP QUIET';this.grace=0;this.warnings=0;this.warningCooldown=0;this.guardLine='';this.guardLineUntil=0;this.checkpointDuct={...start};this.checkpointStage=0;this.caughtAt=0;this.ductIntroVoice=false;this.ductDistractVoice=false;this.office3d=true;this.yaw=0;this.pitch=0;this.officeWalk=0;this.approach=null;}
 objective(){return this.called?'Leave through the office door.':['office','drop','approach','call'].includes(this.mode)?'Use the telephone.':this.distracted?'Return to the office grate.':this.observed?'Find the service panel next to the office grate.':'Explore the ducts. Look for the office.'}
 hidden(){return this.mode==='duct'||this.mode==='observe'||this.mode==='buzzer'}
 near(){if(this.mode==='duct'){
  const d=this.duct,options=[['office',office],['buzzer',buzzer]].filter(([name,p])=>dist(d,p)<.64||visibleControl(d,p.x,1.015,1.35));
  options.sort((a,b)=>dist(d,a[1])-dist(d,b[1]));return options[0]?.[0]||null;
 }if(this.mode==='office'){const p=this.p;if(p.x<=2.90&&Math.hypot(p.x-OfficeWorld.phone.x,p.z-OfficeWorld.phone.z)<1.32)return 'phone';if(Math.hypot(p.x-OfficeWorld.exit.x,p.z-OfficeWorld.exit.z)<1.36)return 'door';}return null;}

 empty(x,y){const r=.18;return [[x-r,y-r],[x+r,y-r],[x-r,y+r],[x+r,y+r]].every(([a,b])=>tile(a,b)!=='#')}
 resetDuct(at=start){this.duct={...at};this.mode='duct';this.room=0;this.noise=0;this.grace=2;this.sceneTime=0;this.suspicious=false;this.p.vx=this.p.vy=0;this.mapOpen=false;this.warningCooldown=0;this.warnings=0;this.guardLine='';this.guardLineUntil=0;}
 caught(){if(this.assist){this.noise=.25;return}this.lives--;this.emit('stealth-detected');if(this.lives<=0){this.reason='DISCOVERED';this.result='lost';return}this.resetDuct(this.checkpointDuct);this.notify('CHECKPOINT · KEEP QUIET · 3 WARNINGS RESET');}
 tickDuct(k,dt,pressed){
  const d=this.duct,turn=Number(!!(k.right||k.strafeRight))-Number(!!(k.left||k.strafeLeft)),move=Number(!!k.up)-Number(!!k.down);
  if(pressed('kick'))this.mapOpen=!this.mapOpen;
  d.a=(d.a+turn*1.95*dt+(k.lookX||0)+TAU)%TAU;
  const quiet=k.crouch||k.punch,speed=quiet?.64:1.42,dx=Math.cos(d.a)*move*speed*dt,dy=Math.sin(d.a)*move*speed*dt,ox=d.x,oy=d.y;
  if(this.empty(d.x+dx,d.y))d.x+=dx;if(this.empty(d.x,d.y+dy))d.y+=dy;
  const amount=Math.hypot(d.x-ox,d.y-oy),moving=amount>1e-5;this.crawl+=amount*8;
  const key=Math.floor(d.x)+','+Math.floor(d.y);this.visited.add(key);
  if(key==='7,3'&&this.checkpointStage===0&&Math.hypot(d.x-7.5,d.y-3.5)<.34){this.checkpointDuct={x:7.5,y:3.5,a:d.a};this.checkpointStage=1;this.notify('CHECKPOINT REACHED');this.emit('stealth-checkpoint');}this.soundDistance+=amount;
  if(this.soundDistance>.43){this.soundDistance%=.43;this.emit(quiet?'stealth-crawlquiet':'stealth-crawl');}
  const loose=noisy.has(key);
  this.noise=clamp(this.noise+(moving&&!quiet?(loose?.39:.205):moving?-.11:-.36)*dt,0,1);
  if(this.grace>0){this.grace-=dt;this.noise=Math.min(.35,this.noise)}
  this.warningCooldown=Math.max(0,this.warningCooldown-dt);
  // A warning is a distinct noise incident: a new buildup is required.
  if(this.noise>=.78&&this.warningCooldown===0&&this.grace<=0){
   this.noise=.23;this.warningCooldown=3.25;this.warnings++;
   this.guardLine=guardWarnings[Math.min(2,this.warnings-1)];this.guardLineUntil=this.time+(this.warnings===2&&g.XSCAPE_AUDIO_FILES?.some(f=>/guardductwarning2\.mp3$/i.test(f))?3.3:2.8);
   this.emit('stealth-warning'+Math.min(3,this.warnings));
   if(this.warnings>=3){if(this.assist){this.warnings=0;this.noise=0;}else{this.mode='caught';this.sceneTime=0;this.mapOpen=false;this.prompt='DISCOVERED · RETURNING TO CHECKPOINT';return;}}
   else this.notify('GUARDS ALERTED · '+this.warnings+' / 3 · KEEP QUIET');
  }
  const near=this.near();
  if(pressed('use')){
   if(near==='office'){this.mode='observe';this.observed=true;this.checkpointDuct={...office};this.checkpointStage=2;this.sceneTime=0;this.mapOpen=false;this.emit('stealth-peek');if(!this.distracted&&!this.ductDistractVoice){this.ductDistractVoice=true;this.emit('ductvoice:ductdistract')}}
   else if(near==='buzzer'){if(!this.observed){this.notify('CHECK THE OFFICE GRATE FIRST.');return}this.mode='buzzer';this.sceneTime=0;this.mapOpen=false;this.noise=0;if(!this.distracted){this.distracted=true;this.emit('stealth-buzzer');}this.notify('SIGNAL SENT · RETURN TO THE OFFICE GRATE');}
   else{this.notify('NOTHING TO USE HERE.');this.emit('mjreject');}
  }
  this.prompt=near==='office'?'E / USE · LOOK THROUGH THE GRATE':near==='buzzer'?'E / USE · ACTIVATE SERVICE PANEL':this.noise>.72?'STOP · WAIT FOR NOISE TO DROP':loose?'LOOSE METAL · HOLD C TO CRAWL QUIETLY':this.objective().toUpperCase();
 }
 enterOffice(preview=false,phone=false){
  this.room=1;this.sceneTime=0;this.mode=preview?'office':'drop';this.p={x:preview?(phone?OfficeWorld.phone.x:1.60):OfficeWorld.drop.x,y:0,z:preview?(phone?OfficeWorld.phone.z:1.95):OfficeWorld.drop.z,vx:0,vy:0,vz:0,h:32,ground:true,face:1};this.yaw=preview?Math.PI/2:0;this.pitch=0;this.approach=null;this.officeStepSound=0;
  if(preview){this.observed=this.distracted=true;this.prompt='FIND THE TELEPHONE';}
  else {this.emit('stealth-door');this.prompt='ENTERING THE OFFICE';}
 }
 preview(which){if(which==='office'||which==='phone'){this.enterOffice(true,which==='phone');return;}this.observed=true;this.distracted=which!=='observe';this.mode=which==='drop'?'drop':'observe';this.sceneTime=0;if(which==='drop')this.enterOffice();}
 beginCall(){
  this.mode='call';this.sceneTime=0;this.p.x=OfficeWorld.phone.x;this.p.z=OfficeWorld.phone.z;this.yaw=Math.PI/2;this.pitch=0;this.p.vx=this.p.vy=this.p.vz=0;this.emit('stealth-phonepickup');this.callDial=false;this.dialKeys=0;this.callSound=false;this.callHangup=false;
 }
 beginApproach(){
  this.approach={x:this.p.x,z:this.p.z,yaw:this.yaw};const d=Math.hypot(this.p.x-OfficeWorld.phone.x,this.p.z-OfficeWorld.phone.z);
  if(d<.12){this.beginCall();return;}this.mode='approach';this.sceneTime=0;this.prompt='APPROACHING THE TELEPHONE';this.approach.duration=clamp(d/1.1,.60,1.35);
 }
 tickOffice(k,dt,pressed){
  const p=this.p,ox=p.x,oz=p.z;
  this.yaw=wrapAngle(this.yaw+((k.right?1:0)-(k.left?1:0))*1.92*dt+(k.lookX||0));
  this.pitch=clamp(this.pitch+(k.lookY||0)+((k.lookUp?1:0)-(k.lookDown?1:0))*1.2*dt,-.83,.72);
  const f=(k.up?1:0)-(k.down?1:0),s=(k.strafeRight?1:0)-(k.strafeLeft?1:0),n=Math.max(1,Math.hypot(f,s)),speed=k.sprint?4.1:k.crouch||k.punch?1.35:2.45;
  const dx=(Math.sin(this.yaw)*f+Math.cos(this.yaw)*s)*speed*dt/n,dz=(-Math.cos(this.yaw)*f+Math.sin(this.yaw)*s)*speed*dt/n;
  if(!officeBlocked(p.x+dx,p.z,this.called))p.x+=dx;if(!officeBlocked(p.x,p.z+dz,this.called))p.z+=dz;
  p.vx=(p.x-ox)/dt;p.vz=(p.z-oz)/dt;p.vy=0;this.officeWalk+=Math.hypot(p.x-ox,p.z-oz);this.officeStepSound=(this.officeStepSound||0)+Math.hypot(p.x-ox,p.z-oz);
  if(this.officeStepSound>.62){this.officeStepSound%=.62;this.emit('stealth-walk');}
  if(this.called&&p.z<-3.62){this.emit('stealth-door');this.complete();return;}
  const near=this.near();
  this.prompt=near==='phone'?'E / USE · '+(this.called?'CALL COMPLETE':'MAKE THE CALL'):near==='door'?'E / USE · '+(this.called?'LEAVE OFFICE':'MAKE THE CALL FIRST'):this.objective().toUpperCase();
  if(pressed('use')){
   if(near==='phone'&&!this.called)this.beginApproach();
   else if(near==='door'){if(this.called){this.emit('stealth-door');this.complete()}else this.notify('I NEED TO MAKE THAT CALL FIRST.')}
   else if(near==='phone')this.notify('THE HELICOPTER IS ON ITS WAY.');
  }
 }
 step(k={},dt=g.XSCAPE_STEP){
  if(this.result)return;this.time+=dt;this.noticeTime=Math.max(0,this.noticeTime-dt);
  const pressed=name=>!!k[name]&&!this.prev[name],use=pressed('use');
  this.p.vx=this.p.vy=this.p.vz=0;
  if(this.mode==='duct'){if(!this.ductIntroVoice&&this.time>=.8){this.ductIntroVoice=true;this.emit('ductvoice:ductquiet')}this.tickDuct(k,dt,pressed);}
  else if(this.mode==='caught'){this.sceneTime+=dt;if(this.sceneTime>=2.7)this.caught();}
  else if(this.mode==='buzzer'){
   this.sceneTime+=dt;
   if(this.sceneTime>=1.8||(use&&this.sceneTime>.12)){this.mode='duct';this.noise=0;}
   else if(pressed('kick'))this.mode='duct';
  }else if(this.mode==='observe'){
   this.sceneTime+=dt;
   if(this.distracted&&this.sceneTime>=4){this.prompt='E / USE · ENTER OFFICE';if(use)this.enterOffice();}
   else if(!this.distracted&&use&&this.sceneTime>.2){this.mode='duct';this.notify('I NEED TO GET HIM OUT OF THE ROOM.')}
   if(this.mode==='observe'&&pressed('kick'))this.mode='duct';
   if(this.distracted&&this.sceneTime>=.5&&!this.guardCue){this.guardCue=true;this.emit('stealth-guardleave')}
  }else if(this.mode==='drop'){
   const old=this.sceneTime;this.sceneTime+=dt;if(old<1.38&&this.sceneTime>=1.38)this.emit('stealth-land');
   if(this.sceneTime>=2.10){this.mode='office';this.sceneTime=0;this.notify('THE OFFICE IS EMPTY. FIND THE TELEPHONE.');}
  }else if(this.mode==='approach'){
   this.sceneTime+=dt;const q=smooth(this.sceneTime/this.approach.duration);this.p.x=mix(this.approach.x,OfficeWorld.phone.x,q);this.p.z=mix(this.approach.z,OfficeWorld.phone.z,q);
   if(this.sceneTime>=this.approach.duration)this.beginCall();
  }else if(this.mode==='office')this.tickOffice(k,dt,pressed);
  else if(this.mode==='call'){this.sceneTime+=dt;while((this.dialKeys||0)<4&&this.sceneTime>=1.10+(this.dialKeys||0)*.46){const n=this.dialKeys||0;this.dialKeys=n+1;this.callDial=true;this.emit(n===0?'stealth-dial':'stealth-dialkey');}if(this.sceneTime>=callLead&&!this.callSound){this.callSound=true;this.emit('stealth-call')}if(this.sceneTime>=callLead+callTalk&&!this.callHangup){this.callHangup=true;this.emit('stealth-hangup')}if(this.sceneTime>=callLength){this.called=true;this.mode='office';this.prompt='GO TO THE OFFICE DOOR';this.notify('PICKUP ARRANGED. TIME TO LEAVE.');}}
  this.prev={...k};
 }
}
const images={};let buffer,bc,pixels,texture;
function genTexture(){
 const size=256,out=new Uint8Array(size*size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x%64,v=y%64,grain=(((x*937+y*719+x*y*113)^((x+y)*1597))&15)-7;
  let shade=106+grain+Math.sin(y*.2)*2+Math.cos(x*.17)*2;
  if(u<2||v<2)shade-=48;else if(u===2||v===2)shade+=25;
  if((u===6||u===57)&&(v===6||v===57))shade=174;
  out[y*size+x]=shade;
 }
 return out;
}
async function load(){const names=[['rooms','guard-office'],['animation','phone-frames-v2'],['animation','phone-dial-v3'],['sprites','phone-empty-v2'],['sprites','office-door-v2'],...['desk','crt','phone','mug','address-book','alarm','guard-idle','guard-coffee-1','guard-coffee-2','guard-patrol-1','guard-patrol-2','guard-patrol-3','guard-patrol-4','guard-alert','mj-phone-pickup','mj-phone-talk','mj-phone-surprised','mj-phone-hangup'].map(n=>['sprites',n])];await Promise.all(names.map(([f,n])=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>{images[n]=im;res()};im.onerror=()=>rej(Error('Missing duct art '+n));im.src='assets/silent-escape/'+f+'/'+(['phone-frames-v2','phone-dial-v3','phone-empty-v2','office-door-v2'].includes(n)?n+'.webp':n+'.png')})));buffer=document.createElement('canvas');buffer.width=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches?640:1024;buffer.height=Math.round(buffer.width*488/1024);bc=buffer.getContext('2d',{alpha:false});pixels=bc.createImageData(buffer.width,buffer.height);texture=genTexture()}
function sprite(v,n,x,y,h,face=1){const im=images[n];if(!im)return;const w=h*im.width/im.height,c=v.c;c.save();c.translate(x,y);c.scale(face,1);c.drawImage(im,-w/2,-h,w,h);c.restore()}
function ray(d,rx,ry){let mx=Math.floor(d.x),my=Math.floor(d.y),sx=rx<0?-1:1,sy=ry<0?-1:1,ix=Math.abs(1/(rx||1e-9)),iy=Math.abs(1/(ry||1e-9)),tx=(rx<0?d.x-mx:mx+1-d.x)*ix,ty=(ry<0?d.y-my:my+1-d.y)*iy,side=0,z=.01;
 for(let i=0;i<50;i++){if(tx<ty){z=tx;tx+=ix;mx+=sx;side=0}else{z=ty;ty+=iy;my+=sy;side=1}if(tile(mx,my)==='#')break}
 return {z:Math.max(.05,z),u:side===0?d.y+z*ry:d.x+z*rx,side,mx,my};
}
function scene(v,e){
 const d=e.duct,W=buffer.width,H=buffer.height,arr=pixels.data,horizon=H*.49+Math.sin(e.crawl)*1.6,fx=Math.cos(d.a),fy=Math.sin(d.a),px=-fy*.69,py=fx*.69;
 for(let x=0;x<W;x++){
  const t=2*x/W-1,rx=fx+px*t,ry=fy+py*t,r=ray(d,rx,ry),z=r.z,scale=H*.68/z,top=horizon-scale*.57,bottom=horizon+scale*.43,wallU=Math.floor((r.u-Math.floor(r.u))*256)&255;
  for(let y=0;y<H;y++){
   let sample,dep,side,tint=null;
   if(y>=top&&y<=bottom){const vy=clamp(Math.floor((y-top)/scale*256),0,255);
    sample=texture[vy*256+wallU];dep=z;side=r.side?.73:.97;
    if(r.mx===13&&r.my===0&&wallU>24&&wallU<232&&vy>36&&vy<216){
     const bar=wallU%36<9||vy%40<9;
     sample=bar?113:149;tint=bar?[.83,.92,1.08]:[1.21,1.03,.65];
    }else if(r.mx===12&&r.my===0&&wallU>56&&wallU<200&&vy>64&&vy<192){
     const edge=wallU<68||wallU>188||vy<76||vy>180;
     const lamp=(wallU-128)**2+(vy-124)**2<720;
     sample=edge?49:lamp?224:128;if(lamp)tint=e.distracted?[.4,1.25,.65]:[1.55,.36,.25];
    }}
   else{const delta=Math.abs(y-horizon);dep=(H*.68*(y>horizon?.43:.57))/Math.max(.5,delta);const wx=d.x+rx*dep,wy=d.y+ry*dep,tx=Math.floor(wx*256)&255,ty=Math.floor(wy*256)&255;sample=texture[ty*256+tx];side=y>horizon?.84:.68;if(y>horizon&&noisy.has(Math.floor(wx)+','+Math.floor(wy))&&ty%9<2)sample*=.58;}
   const light=(.23+.82/(1+dep*dep*.27))*side*(1-.35*Math.abs(t)**2),n=sample*light,idx=(y*W+x)*4;arr[idx]=n*(tint?.[0]??.89);arr[idx+1]=n*(tint?.[1]??1);arr[idx+2]=n*(tint?.[2]??1.14);arr[idx+3]=255;
  }
 }
 bc.putImageData(pixels,0,0);const c=v.c;c.save();c.imageSmoothingEnabled=true;c.drawImage(buffer,0,24,512,244);c.restore();
 const glow=c.createRadialGradient(256,145,35,256,145,260);glow.addColorStop(0,'#00000000');glow.addColorStop(1,'#000000ae');c.fillStyle=glow;c.fillRect(0,24,512,244);
 // Labels are only revealed near a junction, not a route through unexplored ducts.
 const n=e.near();if(n){v.rect(144,95,224,43,'#0b1420d9');v.rect(144,95,224,1,'#597281');v.text(n==='office'?'OFFICE GRATE':e.distracted?'SERVICE PANEL · ACTIVE':'SERVICE PANEL',256,114,17,'#d7e6ea','center');v.text(n==='buzzer'&&e.distracted?'SIGNAL SENT':'E / USE',256,131,12,'#e4b969','center')}
 if(e.mapOpen){v.rect(393,158,113,106,'#07101bea');v.text('DUCT MAP',449,169,11,'#c8d6dd','center');const z=6,ox=403,oy=179;for(const k of e.visited){const [x,y]=k.split(',').map(Number);v.rect(ox+x*z,oy+y*z,z-1,z-1,'#627480');if(tile(x,y)==='O'||tile(x,y)==='B')v.rect(ox+x*z+2,oy+y*z+2,5,5,'#e8c66d')}const x=ox+d.x*z,y=oy+d.y*z;v.rect(x-2,y-2,5,5,'#80e5f5');v.line('#80e5f5',x,y,x+Math.cos(d.a)*7,y+Math.sin(d.a)*7,2)}
}
function drawOffice(v,e,observe=false,backdropOnly=false){
 const c=v.c;v.rect(0,24,512,244,'#16202a');c.drawImage(images['guard-office'],0,24,512,244);
 // The same physical doorway is visible before inspection, while the
 // guard leaves, after the telephone call and in the call's background.
 const opened=e.distracted&&(!observe||e.sceneTime>2.65),door=images['office-door-v2'];
 const cellW=door.width/2,cellH=door.height,scale=.15;
 c.drawImage(door,opened?cellW:0,0,cellW,cellH,416,221-695*scale,cellW*scale,cellH*scale);
 v.rect(428,103,34,11,'#1c493d');v.rect(428,103,34,1,'#a4b9ad');v.text('EXIT',445,112,10,'#d7f0db','center');
 // The tabletop is at y=194–204; each item's contact point is on that surface.
 sprite(v,'desk',251,251,57);sprite(v,'crt',225,198,32);sprite(v,'mug',280,199,11);sprite(v,'address-book',260,200,12);
 if(e.mode!=='call')sprite(v,'phone',387,205,30);
 if(observe){
  if(!e.distracted){if(!g.XscapeGuardModels?.officeCard(v,e,142,248,61,false,Math.PI))sprite(v,'guard-coffee-'+(1+Math.floor(e.sceneTime*1.3)%2),142,248,61)}
  else if(e.sceneTime<3.8){let q=clamp((e.sceneTime-.55)/3.2,0,1);if(!g.XscapeGuardModels?.officeCard(v,e,142+303*q,248-18*q,64,q>0,Math.PI/2))sprite(v,q===0?'guard-idle':'guard-patrol-'+(1+Math.floor(q*24)%4),142+303*q,248-18*q,64,1)}
  // Grate opening foreground. The guard can be seen leaving through it.
  v.rect(0,24,512,18,'#111923');v.rect(0,240,512,28,'#111923');for(let x=16;x<512;x+=85){v.rect(x,24,8,244,'#26343f');v.rect(x+1,24,2,244,'#55636e')}
 }else if(e.mode==='call'&&!backdropOnly){const t=e.sceneTime;let time=t-callLead,row=dialogue.find(a=>{time-=a[2];return time<0})||dialogue.at(-1);const pose=t<callLead?'pickup':t>=callLead+callTalk?'hangup':row[0]==='VOICE'?'surprised':'talk';sprite(v,'mj-phone-'+pose,367,247,66,1);}
 else if(e.mode!=='call'){const p={x:clamp(256+e.p.x*48,35,485),y:clamp(250+e.p.z*4,235,267),face:1,vx:e.p.vx,vy:e.p.vz},h=65+(p.y-237)*.2,moving=!!(p.vx||p.vy),a=g.XscapeCellArt,k=moving?Math.floor(e.walk)%4:0;
  if(e.direction==='back')a.frame(v,'depth',8+k,p.x,p.y,h);
  else if(e.direction==='front')a.frame(v,'steps',18+(moving?Math.floor(e.walk)%6:0),p.x,p.y,h,p.face);
  else if(moving)a.runCycle(v,'prison',e.walk,p.x,p.y,h,p.face);
  else a.frame(v,'depth',7,p.x,p.y,h,p.face);
 }
}
// Drawn frame animation, using the same sprite playback approach as the
// Cell 6 intro. No texture mesh deformation or painted-over mouth shapes.
function callMoment(t){
 let elapsed=t-callLead;
 if(elapsed<0){
  if(t<.94)return {stage:'pickup',frame:Math.min(3,Math.floor(t/.23)),line:null,local:t};
  if(t<3.15){
   const u=t-1.10,cycle=Math.max(0,Math.floor(u/.46)),phase=((u%.46)+.46)%.46;
   const frame=u<0||t>=2.94?0:phase<.22?1:2;
   return {stage:'dial',sheet:'dial',frame,line:null,local:t-.94};
  }
  return {stage:'connect',frame:8,line:null,local:t-3.15};
 }
 for(const row of dialogue){
  if(elapsed<row[2]){
   if(row[0]==='VOICE'){
    const beat=elapsed%2.1,frame=beat<.16?9:beat>1.3&&beat<1.65?10:beat>1.8?11:8;
    return {stage:'listen',frame,line:row,local:elapsed};
   }
   const time=Math.floor(elapsed*9)/9,text=row[1].toLowerCase(),q=clamp(time/row[2],0,.999)*text.length,ch=text[Math.floor(q)];
   const frame=ch===' '||'mbp.,!?'.includes(ch)?4:'ouqw'.includes(ch)?7:'aeiy'.includes(ch)?6:5;
   return {stage:'speak',frame,line:row,local:elapsed};
  }
  elapsed-=row[2];
 }
 return {stage:'hangup',frame:12+Math.min(3,Math.floor(elapsed/.29)),line:null,local:elapsed};
}
function phoneFrame(v,index,x,y,h,sheet='main'){
 const im=images[sheet==='dial'?'phone-dial-v3':'phone-frames-v2'];if(!im)return;
 const sw=im.width/4,sh=sheet==='dial'?im.height:im.height/4,w=h*sw/sh;
 v.c.drawImage(im,(index%4)*sw,Math.floor(index/4)*sh,sw,sh,x-w/2,y-h,w,h);
}
function phoneBase(v,x,y,h,receiverOnHook,pressed=false){
 const c=v.c,im=images.phone,w=h*im.width/im.height;
 // A complete, independently drawn empty cradle replaces the old patchwork
 // made from stretched slices of the receiver and keypad.
 if(receiverOnHook)c.drawImage(im,x-w/2,y-h,w,h);
 else{c.drawImage(images['phone-empty-v2'],x-w/2,y-h,w,h*.77);if(pressed)v.rect(x-w/2+w*.57,y-h+h*.77*.50,w*.09,h*.77*.065,'#f3d9a25c');}
}
function drawCall(v,e){
 const c=v.c,t=e.sceneTime,moment=callMoment(t),hang=moment.stage==='hangup';
 const smooth=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};
 if(g.XscapeOffice3D?.draw(v,e)){
  v.cinematic?.(t,24,249);
  v.rect(0,0,512,24,'#05080d');v.rect(0,249,512,39,'#05080d');
  if(moment.line){v.text(moment.line[0]==='VOICE'?'VOICE ON THE PHONE':'MICHAEL',256,263,11,'#e4bf70','center');v.text(moment.line[1],256,280,15,'#f1f3f5','center');}
  else if(t>=.94&&t<callLead)v.text(t<3.15?'Dialing…':'Ringing…',256,273,13,'#c7d0d5','center');
  const fade=t<.18?1-t/.18:hang?smooth((moment.local-1.22)/.38):0;if(fade>0)v.rect(0,0,512,288,'rgba(0,0,0,'+fade+')');return;
 }
 v.rect(0,0,512,288,'#05080d');
 c.save();c.beginPath();c.rect(0,16,512,233);c.clip();
 // The office and wall-mounted phone are separate from the character frames.
 c.save();c.translate(-500,-135);c.scale(2.15,2.15);drawOffice(v,e,false,true);c.restore();
 const shade=c.createLinearGradient(0,20,512,240);shade.addColorStop(0,'#06101b44');shade.addColorStop(1,'#06101b11');c.fillStyle=shade;c.fillRect(0,16,512,233);
 phoneBase(v,323,242,157,(moment.stage==='pickup'&&moment.frame===0)||(hang&&moment.frame===15),moment.stage==='dial'&&moment.frame===1);
 // Keep camera scale and sprite anchor steady. Every change of mouth, arm,
 // eyelid or head angle comes from a distinct drawing in the sprite atlas.
 phoneFrame(v,moment.frame,238,259,257,moment.sheet);
 c.restore();v.cinematic?.(t,17,249);
 v.rect(0,0,512,17,'#05080d');v.rect(0,249,512,39,'#05080d');
 if(moment.line){v.text(moment.line[0]==='VOICE'?'VOICE ON THE PHONE':'MICHAEL',256,263,11,'#e4bf70','center');v.text(moment.line[1],256,280,15,'#f1f3f5','center');}
 else if(t<callLead)v.text(t<.94?'':t<3.15?'Dialing…':'Ringing…',256,273,13,'#c7d0d5','center');
 const fade=t<.18?1-t/.18:hang?smooth((moment.local-1.22)/.38):0;
 if(fade>0){c.fillStyle='rgba(0,0,0,'+fade+')';c.fillRect(0,0,512,288);}
}
g.XscapePhoneAnimation={moment:callMoment,lead:callLead,length:callLength};
function draw(v,e){
 const mode=e.mode;if(mode==='call'){drawCall(v,e);return;}
 if(mode==='duct'||mode==='buzzer'||mode==='caught')scene(v,e);else if(!g.XscapeOffice3D?.draw(v,e))drawOffice(v,e,mode==='observe');
 if(['observe','drop','approach'].includes(mode))v.cinematic?.(e.sceneTime,24,268);
 v.rect(0,0,512,24,'#0c1320');v.text('02 · '+(mode==='duct'||mode==='buzzer'||mode==='caught'?'VENTILATION DUCTS':'GUARD OFFICE'),9,16,14,'#b7d9e3');v.text('LIVES '+e.lives,503,16,13,'#e8ca78','right');
 if(mode==='duct'||mode==='caught'){v.rect(9,31,150,39,'#101925e8');v.text('NOISE',15,43,12,e.noise>.72?'#f09282':'#c3d4dc');v.rect(16,47,135,5,'#34434e');v.rect(16,47,135*e.noise,5,e.noise>.72?'#ed694b':e.noise>.4?'#eec66d':'#83c8c0');v.text('WARNINGS '+e.warnings+' / 3',15,63,11,e.warnings?'#f3bf83':'#b9c9d1');for(let i=0;i<3;i++){v.rect(111+i*12,56,9,8,i<e.warnings?'#ed7158':'#364451');}}
 if(mode==='caught'){v.rect(0,24,512,244,'rgba(98,15,19,.42)');v.text('DISCOVERED',256,132,24,'#ffd0ac','center');v.text('RETURNING TO CHECKPOINT',256,151,12,'#e5d0c3','center');}
 if((mode==='duct'||mode==='caught')&&e.guardLineUntil>e.time){v.rect(95,211,322,41,'#09121cde');v.text('GUARD · BELOW',256,225,11,'#ecc076','center');v.text(e.guardLine,256,242,15,'#f1eee8','center');}
 if(mode==='buzzer'){v.rect(135,64,242,135,'#27353e');v.rect(140,69,232,125,'#101b25');v.text('SERVICE BUZZER',256,91,19,'#dbe5e8','center');sprite(v,'alarm',256,152,52);v.text('TEST SIGNAL SENT',256,177,14,'#e8c66d','center');v.text('RETURN TO THE OFFICE GRATE',256,190,10,'#a5b8c2','center')}
 const prompt=mode==='caught'?'DISCOVERED · CHECKPOINT':mode==='observe'?(e.distracted?(e.sceneTime<4?'WAIT FOR THE GUARD TO LEAVE':'E / USE · ENTER THE ROOM'):'CHECK THE SERVICE PANEL BESIDE THE GRATE · E / BACK'):mode==='buzzer'?'SIGNAL SENT · GUARD DISTRACTED':mode==='call'?'TELEPHONE CALL IN PROGRESS':e.noticeTime>0?e.notice:e.prompt;
 if(mode==='office')v.rect(255,145,2,2,'#d7e9ef');v.rect(0,268,512,20,'#08101de8');v.text(prompt,256,282,13,'#e1ebee','center')
}
g.XscapeSilentEscape=SilentEscape;g.XscapeSilentArt={load,draw,phoneFrame};g.XscapeDuctMap=map;g.XscapeOfficeWorld={...OfficeWorld,blocked:officeBlocked};
})(globalThis);
