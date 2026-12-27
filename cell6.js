/* Cell 6: deterministic investigation, SD artwork and opening sequence. */
(function(g){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const level={title:'CELL 6',setting:'PRISON / AFTER LIGHTS OUT',type:'cell',theme:'prison',costume:'prison',music:'lockedup',goal:'Find a way out of your locked cell.',tip:'Walk in four directions. UP takes you to the back wall. E / USE examines nearby objects. Look carefully before trying to move anything.',length:912,spawn:[188,226],exit:[68,204],need:0,cdGoal:0,solids:[],pickups:[],fighters:[],canFight:false};
g.XSCAPE_LEVELS[0]=level;
const bedX=e=>50+e.bedProgress*162;
// drawRoom uses a -28px translation; all player coordinates are WORLD space.
// Derive the aperture from the actual vent artwork, not the unshifted wall.
const VENT={x:68,bottom:203,width:64,height:44,roomOffset:28};
VENT.left=VENT.x-VENT.width/2;VENT.top=VENT.bottom-VENT.height;
VENT.mouth={left:VENT.left+VENT.width*36/324,right:VENT.left+VENT.width*286/324,top:VENT.top+VENT.height*86/222,bottom:VENT.top+VENT.height*190/222};
const CRAWL_END=2.2,CRAWL_ALIGN=.32,CRAWL_KNEEL=.56,CRAWL_SILL=1.60;
function crawlPose(e,t=e.crawl){
 const m=VENT.mouth,approach=VENT.bottom+27,entry=m.bottom;
 const lerp=(a,b,q)=>a+(b-a)*ease(q);
 if(t<CRAWL_ALIGN)return {x:lerp(e.crawlFrom,VENT.x,t/CRAWL_ALIGN),y:lerp(e.crawlY,approach,t/CRAWL_ALIGN),h:64,phase:'align'};
 if(t<CRAWL_KNEEL)return {x:VENT.x,y:approach,h:48,phase:'kneel'};
 if(t<CRAWL_SILL){const q=(t-CRAWL_KNEEL)/(CRAWL_SILL-CRAWL_KNEEL);return {x:VENT.x,y:lerp(approach,entry,q),h:lerp(36,18.5,clamp((q-.13)/.87,0,1)),phase:'entry',alpha:1,dark:lerp(1,.75,q)};}
 const q=clamp((t-CRAWL_SILL)/(CRAWL_END-CRAWL_SILL),0,1);
 return {x:VENT.x,y:lerp(entry,(m.top+m.bottom)/2+3,q),h:lerp(18.5,7,q),phase:'inside',alpha:1-ease(q),dark:lerp(.75,.35,q)};
}

const ease=n=>{const t=clamp(n,0,1);return t*t*(3-2*t)};
class Cell6 extends g.Xscape {
 constructor(opts={}){super(0,opts);this.p={x:188,y:226,vx:0,vy:0,h:32,ground:true,face:-1,ride:null};this.facing=0;this.camera=0;this.distance=0;this.wire=false;this.released=false;this.checkedBed=false;this.bedProgress=0;this.bedMoved=false;this.spoon=false;this.bolts=2;this.ventOpen=false;this.loosen=0;this.crawl=0;this.action=null;this.actionUntil=0;this.usedObjects=new Set();this.holdStarted=false;this.prompt='';this.message='';this.messageUntil=0;this.messageCooldown=0;this.poseUntil=0;this.spokenClues=new Set();}
 tell(text,duration=4){this.message=text;this.messageUntil=this.time+duration;
  const cues=[[/^Locked from the outside/,'celllocked'],[/^(Just an empty tray|Nothing loose here|No way through the drain)/,'cellempty'],[/^(The wheel by the pillow|A pin locks the left wheel)/,'cellwheel'],[/^I need something hooked/,'cellneedtool'],[/^The pin came out/,'cellmovebed'],[/^A grille/,'cellgrille'],[/^One screw loose/,'cellscrew'],[/^The grille is free/,'cellgrillefree']];
  const cue=cues.find(([pattern])=>pattern.test(text))?.[1];
  if(cue&&!this.spokenClues.has(cue)){this.spokenClues.add(cue);this.emit('cellvoice:'+cue)}
 }
 // Furniture occupies shallow footprints along the rear wall.
 limit(x){
  const bx=bedX(this);
  if(x>bx-13&&x<bx+129)return 222;
  if(Math.abs(x-630)<29)return 216;
  if(Math.abs(x-836)<25)return 215;
  return 204;
 }
 move(dx,dy,dt){
  const p=this.p,oldX=p.x,oldY=p.y;
  const x=clamp(oldX+dx*dt,30,882);
  if(oldY>=this.limit(x))p.x=x;
  p.y=clamp(oldY+dy*dt,this.limit(p.x),265);
  p.vx=(p.x-oldX)/dt;p.vy=(p.y-oldY)/dt;
  if(p.vx||p.vy){
   this.action=null;this.facing=p.vy?Math.sign(p.vy):0;
   if(p.vx)p.face=Math.sign(p.vx);
   this.distance+=Math.hypot(p.vx,p.vy*1.6)*dt;
  }
 }
 target(){
  const x=this.p.x,bx=bedX(this);
  if(this.bedMoved&&this.p.y<=244&&Math.abs(x-68)<24)return 'vent';
  if(this.p.y>236)return null;
  if(this.p.y<=229&&Math.abs(x-640)<48)return this.spoon?'desk':'spoon';
  if(x>=bx-36&&x<=bx+143)return 'bed';
  if(this.p.y>218)return null;
  if(Math.abs(x-836)<24)return 'toilet';
  if(Math.abs(x-756)<24)return 'basin';
  if(Math.abs(x-456)<40)return 'door';
  return null;
 }
 objective(){return this.ventOpen?'Hold UP at the open vent to crawl through.':this.bedMoved&&this.spoon?'The spoon can loosen the vent screws. Hold USE at the vent.':this.bedMoved?'Check the dinner tray beyond the door for a metal tool.':this.released?'Hold USE beside the bed to push it.':this.checkedBed?(this.wire?'Use the wire at the wheel beside the pillow.':'Look for a piece of wire under the washbasin.'):this.wire?'Check the wheels of the bed.':'Examine the cell. Something here may help.';}
 step(k={},dt=g.XSCAPE_STEP){
  if(this.result||dt<=0)return;this.time+=dt;this.noticeTime=Math.max(0,this.noticeTime-dt);
  const p=this.p;
  this.camera+=(clamp(p.x-256,0,level.length-512)-this.camera)*(1-Math.exp(-11*dt));
  let dx=Number(!!k.right)-Number(!!k.left);p.vx=0;
  if(this.actionUntil<=this.time)this.action=null;
  p.vy=0;
  if(this.crawl>0){
   this.action='crawl';this.crawl+=dt;
   const pose=crawlPose(this);p.x=pose.x;p.y=pose.y;
   if(this.crawl>=CRAWL_END)this.complete();
   return;
  }
  const dy=Number(!!k.down)-Number(!!k.up),speed=dx&&dy?Math.SQRT1_2:1;
  if(!k.use)this.move(dx*105*speed,dy*49*speed,dt);
  p.h=32;
  const target=this.target(),pressed=!!k.use&&!this.prevUse;
  this.prompt=target==='bed'&&this.released&&!this.bedMoved?'HOLD E / USE · MOVE BED':target==='vent'?(this.ventOpen?'UP · CRAWL':this.spoon?'HOLD USE · LOOSEN SCREWS':'E / USE · EXAMINE'):target==='spoon'?'E / USE · CHECK TRAY':target?'E / USE · EXAMINE':'';
  if(pressed){
   if(target==='bed'){
    if(!this.checkedBed){this.checkedBed=true;this.action='inspect';this.actionUntil=this.time+.8;this.tell(this.wire?'A pin locks the left wheel. The wire might hook it.':'The wheel by the pillow is pinned. Scratches lead toward the pipes.');}
    else if(this.bedMoved)this.tell('The bed is clear of the wall now.');
    else if(!this.wire&&!this.released)this.tell('I need something hooked to pull the pin out.');
    else if(!this.released){
     if(p.x>86)this.tell('I need to reach the wheel at the pillow end.');
     else {
      this.wire=false;this.released=true;this.emit('cellbolt');
      this.action='unpin';this.actionUntil=this.time+.8;
      this.tell('The pin came out. Now I can move the bed.');
     }
    }else this.holdStarted=true;
   }else if(target==='basin'&&!this.wire&&!this.released){
    this.wire=true;this.action='inspect';this.actionUntil=this.time+.65;this.emit('key');
    this.tell('A bent wire around the drainpipe. One end forms a hook.');
   }else if(target==='spoon'){
    this.spoon=true;this.emit('key');this.action='inspect';this.actionUntil=this.time+.7;this.tell('A metal spoon on the dinner tray. The handle is thin and flat.');
   }else if(target==='vent'){
    if(this.ventOpen)this.tell('An opening into the service duct. Hold UP here.');
    else if(!this.spoon)this.tell('Two screws hold the grille shut. I need something thin and metal.');
    else this.tell('Keep holding USE to turn both screws.');
   }else if(target){
    const messages={desk:'Just an empty tray and a tin cup.',door:'Locked from the outside. The guard has taken the key.',toilet:'Nothing loose here. This pipe goes straight into concrete.',basin:'No way through the drain. The tap is firmly fixed to the wall.'};
    this.tell(messages[target]);this.action='inspect';this.actionUntil=this.time+.7;
    if(!this.usedObjects.has(target)){this.usedObjects.add(target);if(target==='door')this.emit('celltrydoor');}
   }else this.tell('Move closer. Press UP to walk toward the back wall.',2.5);
  }
  if(k.use&&this.holdStarted&&!this.bedMoved&&this.checkedBed){
   const grip=bedX(this)-19;
   if(Math.abs(p.x-grip)>1.2&&p.y<222){this.move(0,55,dt);this.action=null;this.prevUse=true;return;}
   if(Math.abs(p.x-grip)>1.2){
    this.move(Math.sign(grip-p.x)*128,0,dt);
    this.action=null;this.prevUse=true;return;
   }
   if(p.y>212){this.move(0,-55,dt);this.prevUse=true;return;}
   this.facing=0;this.action='push';this.actionUntil=this.time+.1;p.face=1;p.vx=0;
   this.bedProgress=Math.min(1,this.bedProgress+dt/2.5);p.x=bedX(this)-19;
   if(this.bedProgress>=1){this.bedMoved=true;this.holdStarted=false;this.emit('cellbed');this.tell(this.spoon?'A grille! The spoon handle might fit those screws.':'A grille with two screws. I need a thin metal tool.');}
  }
  if(!k.use)this.holdStarted=false;
  if(target==='vent'&&this.spoon&&!this.ventOpen&&k.use){
   p.h=19;this.loosen+=dt;this.action='pry';this.actionUntil=this.time+.1;p.face=-1;
   if(this.loosen>=1.15){this.loosen=0;this.bolts--;this.emit('cellbolt');if(this.bolts===0){this.ventOpen=true;this.emit('cellvent');this.tell('The grille is free. Hold UP to slip into the duct.');}else this.tell('One screw loose. Keep turning the other.',2);}
  }else if(!k.use)this.loosen=0;
  if(this.ventOpen&&target==='vent'&&k.up&&!k.use){this.messageUntil=0;this.prompt='';this.crawlY=p.y;this.crawlFrom=p.x;this.crawl=.001;this.action='crawl';this.emit('crawl');}
  this.prevUse=!!k.use;
 }
}
const assets={},spriteNames=['guard-speak','guard-turn','guard-walk','guard-walk-away','guard-reach','guard-close-door','guard-lock-door','guard-key-lowered','mj-sleep','mj-sit-up','mj-rise','mj-stand','mj-inspect','mj-kneel','mj-push-bed-1','mj-push-bed-2','mj-spoon','mj-pry-vent','mj-crawl-1','mj-crawl-2','mj-back','mj-back-look-right','mj-back-look-left','mj-back-breathe','bed','toilet','washbasin','spoon','door-closed','door-half-open','vent-closed','vent-open','intro-door-leaf'];
const load=()=>Promise.all([...spriteNames.map(n=>[n,'sprites/'+n+'.png']),['depth','depth.png'],['steps','steps.png'],['room','cell-room.png'],['intro','intro-room.png'],['exterior','exterior.png']].map(([n,file])=>new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>{assets[n]=im;resolve()};im.onerror=()=>reject(Error('Cell 6 art unavailable: '+n));im.src='assets/cell6/'+file;})));
function sprite(view,name,x,y,height,face=1,width=null){const im=assets[name];if(!im)return;const w=width??height*im.width/im.height,c=view.c;c.save();c.translate(x,y);if(face<0)c.scale(-1,1);c.drawImage(im,-w/2,-height,w,height);c.restore();}
function plate(view,name,x=0,y=0,w=512,h=288){view.c.drawImage(assets[name],x,y,w,h);}
function textLines(view,lines,y,color='#e7e7e6',size=14){for(const [i,s] of lines.entries())view.text(s,256,y+i*(size+2),size,color,'center');}
function wrap(text,limit=68){const out=[];let line='';for(const word of text.split(' ')){if((line+' '+word).trim().length>limit){out.push(line);line=word}else line+=(line?' ':'')+word;}if(line)out.push(line);return out;}
function shadow(c,x,y,w,h){
 c.fillStyle='#080b19a6';c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
}
function drawRoom(v,e){
 const c=v.c,im=assets.room;
 c.save();c.translate(0,-28);
 // Extend the concrete shell, keeping the side walls and a continuous floor.
 c.drawImage(im,0,0,912,576,0,24,456,250);
 c.save();c.translate(912,0);c.scale(-1,1);
 c.drawImage(im,0,0,912,576,0,24,456,250);c.restore();
 // Cover the baked-in vents, including the mirrored copy.
 for(const x of [49,828])c.drawImage(im,205,430,72,45,x,210,36,20);
 v.rect(32,146,848,84,'#12203755');
 v.rect(32,146,848,2,'#19223275');
 for(const x of [32,370,542,880]){
  v.rect(x-5,54,10,177,'#303342');
  v.rect(x-4,54,6,175,'#5b5c63');v.rect(x-4,54,1,175,'#898a8d');
 }
 v.rect(0,24,912,250,'#03091e82');
 for(const x of [252,660]){
  v.poly('#a5c9f217',x-37,105,x+37,105,x+84,244,x-109,244);
  for(let i=0;i<5;i++)v.poly('#b7e0ff16',x-31+i*14,105,x-22+i*14,105,x-46+i*25,249,x-62+i*25,249);
 }
 // The apron continues toward the camera. Align the seam with the wall base.
 for(const x of [0,456])c.drawImage(im,70,481,846,44,x,231,456,72);
 v.rect(0,231,912,72,'#03091e82');
 for(const y of [236,251,272,299])v.rect(0,y,912,1,'#0e122250');
 for(let x=-30;x<980;x+=85)v.line('#10162655',x,231,x+(x-456)*.15,302);
 v.poly('#e7c88c24',425,231,487,231,546,300,366,300);
 // Recessed entrance in the centre of the back wall. Use the same corridor as the close-up.
 v.rect(413,125,86,106,'#101523');v.rect(416,128,80,102,'#434956');
 v.rect(419,131,74,99,'#141926');
 c.drawImage(assets.intro,425,136,174,278,425,138,62,92);
 v.poly('#e7c88c28',425,230,487,230,523,253,389,253);
 sprite(v,'door-closed',456,231,96,1,69);
 v.rect(443,109,26,15,'#151921');v.rect(444,110,24,13,'#b4ac95');
 v.text('6',456,121,13,'#fff2c9','center');
 // Wall-mounted writing shelf, tin cup, dinner tray and stool.
 for(const x of [601,675])v.poly('#121825',x,200,x+10,200,x,217);
 v.rect(590,196,98,6,'#171c29');v.rect(590,195,98,2,'#8793a5');
 v.rect(602,183,10,12,'#657487');v.rect(603,184,2,10,'#b9c3cf');v.rect(601,182,12,2,'#27313e');
 v.rect(627,191,47,4,'#58677b');v.rect(626,190,49,1,'#bcc8cc');
 if(!e.spoon)sprite(v,'spoon',649,190,6,1,21);
 shadow(c,629,235,20,3);
 for(const x of [617,637])v.rect(x,213,4,22,'#1b2233');
 v.rect(612,210,34,6,'#303549');v.rect(612,210,34,2,'#9b9088');
 // Plumbing terminates at the fixtures.
 for(const x of [756,836]){
  v.rect(x-3,55,6,147,'#161c2b');v.rect(x-2,55,3,146,'#5e6a7b');
  for(const y of [83,139,170])v.rect(x-5,y,10,4,'#343c49');
 }
 shadow(c,836,233,22,4);sprite(v,'toilet',836,234,41);
 v.rect(754,211,4,19,'#252e3d');sprite(v,'washbasin',756,219,38);
 if(!e.wire&&!e.released){
  v.line('#b8b2a1',761,211,763,220);v.line('#b8b2a1',763,220,767,218);
 }
 for(let i=0;i<16;i++){
  const x=75+i*44,y=248+Math.sin(i*2)*4;
  v.line('#b1b8c348',x,y,x+12+i%4,y-1);
  v.line('#090a1766',x,y+1,x+13,y);
 }
 const bx=bedX(e);
 if(e.bedProgress>.04){c.save();c.beginPath();c.rect(VENT.left,VENT.top+VENT.roomOffset,Math.max(0,bx-VENT.left),VENT.height);c.clip();
  sprite(v,e.ventOpen?'vent-open':'vent-closed',VENT.x,VENT.bottom+VENT.roomOffset,VENT.height,1,VENT.width);c.restore();}
 shadow(c,bx+58,240,64,4);sprite(v,'bed',bx+58,240,56,1,116);
 for(const x of [bx+7,bx+109]){
  shadow(c,x,240,4,4);v.rect(x-1,239,2,2,'#8090a1');
 }
 if(!e.released)v.rect(bx+4,235,8,2,'#c7a364');
 c.restore();
}
const depthRects=[[28,144,269,96],[340,104,270,137],[670,92,240,151],[986,57,225,185],[85,358,156,245],[405,368,139,234],[715,351,148,250],[1037,332,104,270],[98,661,118,262],[406,661,121,262],[722,661,117,262],[1037,661,117,262],[70,1016,177,204],[381,1006,174,212],[702,993,162,225],[1032,993,135,227]];
const stepsRects=[[52,25,181,198],[347,34,123,198],[596,25,122,209],[812,25,171,204],[1078,34,152,200],[1363,34,117,198],[52,279,181,198],[347,288,123,198],[596,280,122,208],[812,279,171,204],[1079,288,151,200],[1363,288,117,198],[52,535,182,199],[340,546,130,198],[596,538,122,207],[813,535,170,205],[1079,546,151,199],[1363,546,117,197],[85,786,94,214],[340,786,93,214],[593,786,95,214],[847,786,94,214],[1099,786,99,214],[1356,786,99,213]];
function frame(v,sheet,index,x,y,h,face=1){
 const [sx,sy,sw,sh]=(sheet==='steps'?stepsRects:depthRects)[index];
 const c=v.c,w=sw*h/sh;c.save();c.translate(x,y);c.scale(face,1);
 c.drawImage(assets[sheet],sx,sy,sw,sh,-w/2,-h,w,h);c.restore();
}
function runCycle(v,costume,phase,x,y,h,face){
 const row=['prison','blue','stage'].indexOf(costume);
 if(row<0||!assets.steps)return false;
 const k=Math.floor(phase)%6;
 frame(v,'steps',row*6+k,x,y-[0,0,1,2,0,0][k]*h/36,h*[.97,.94,1,.98,.97,.94][k],face);
 return true;
}
function drawPrisoner(v,e){
 const p=e.p,c=v.c,x=p.x,y=p.y,scale=.94+(y-204)*.0035;
 const walking=p.vx||p.vy,step=Math.floor(e.distance/6);
 if(e.crawl&&g.XscapeSD?.images['vent-entry-1']){
  g.XscapeSD.crawl(v,e,crawlPose(e));return;
 }
 if(e.crawl){
  const t=e.crawl,f=crawlPose(e),m=VENT.mouth;
  // The outside body is drawn in front of the metal; once the leading
  // part enters the duct only pixels inside the opening remain visible.
  if(f.phase==='align'){
   frame(v,'depth',8+[0,1,2,3][Math.floor(t*13)%4],f.x,f.y,f.h);return;
  }
  if(f.phase==='kneel'){
   frame(v,'depth',6,f.x,f.y,f.h,1);return;
  }
  const k=Math.floor((t-CRAWL_KNEEL)*10)%4;
  c.save();
  c.beginPath();c.rect(m.left,m.top,m.right-m.left,m.bottom-m.top);
  if(f.phase==='entry')c.rect(0,m.bottom,912,302-m.bottom);
  c.clip();c.globalAlpha=f.alpha;c.filter='brightness('+f.dark+')';
  frame(v,'depth',12+k,f.x,f.y,f.h,1);c.restore();
  return;
 }
 shadow(c,x,y,15*scale,2.6);
 if(e.action==='unpin')sprite(v,'mj-kneel',x,y,43,x<58?1:-1);
 else if(e.action==='push')sprite(v,'mj-push-bed-'+(1+Math.floor(e.time*7)%2),x-1,y,49*scale,1);
 else if(e.action==='pry')sprite(v,'mj-pry-vent',x,y,36*scale+Math.sin(e.time*14),x<68?1:-1);
 else if(e.action==='inspect'&&e.target()!=='door')sprite(v,'mj-inspect',x,y,61*scale,p.face);
 else if(e.facing<0||e.action==='inspect'){
  const k=walking?step%6:0;
  frame(v,'depth',8+[0,1,2,0,3,2][k],x,y,64*scale,k>=3?-1:1);
 }else if(e.facing>0)frame(v,'steps',18+(walking?step%6:0),x,y,64*scale);
 else if(walking)runCycle(v,'prison',e.distance/7,x,y,64*scale,p.face);
 else frame(v,'depth',7,x,y,64*scale,p.face);
}
function drawCell(view,e){
 const c=view.c,p=e.p;
 c.save();c.beginPath();c.rect(0,24,512,250);c.clip();
 c.translate(-Math.round(e.camera*2)/2,0);drawRoom(view,e);
 drawPrisoner(view,e);
 c.restore();
 view.rect(0,0,512,24,'#0c1024');view.rect(0,23,512,1,'#7089a8');view.text('01  CELL 6',8,16,15,'#82d6e0');view.text('LIVES 5',503,16,13,'#ecf0f3','right');
 if(e.wire)view.text('WIRE',335,16,12,'#d0dfed');
 if(e.spoon){sprite(view,'spoon',391,16,5,1,16);view.text('TOOL',405,16,11,'#ded6b1');}
 if(e.action==='push'||e.action==='pry'){const value=e.action==='push'?e.bedProgress:e.loosen/1.15;view.rect(192,28,128,5,'#182130');view.rect(192,28,128*value,5,'#c7b986');}
 const message=e.messageUntil>e.time?e.message:e.prompt;
 if(message){const lines=wrap(message,66);view.rect(28,38,456,lines.length*14+8,'#080e20e8');textLines(view,lines,52,'#e3e7ed',14);}
 view.rect(0,274,512,14,'#0c1024');view.text('CELL 6 / AFTER LIGHTS OUT',8,284,11,'#9bafc7');view.text('E: USE   ARROWS: WALK   ?: HELP',504,284,11,'#c8d0d5','right');
}
// All timings advance from the game's animation clock, never wall-clock timers.
// The rear torso stays facing down the corridor. Alternating foot contacts
// drive the knees, weight shift and height, independently of display refresh.
function stride(v,x,y,h,steps){
 const c=v.c,im=assets['guard-walk-away'],phase=steps*Math.PI;
 c.save();c.translate(x,y);c.scale(h/100,h/100);
 const swing=Math.sin(phase),lift=Math.abs(swing),hip=2*Math.cos(phase);
 for(const side of [-1,1]){
  const foot=side*9,up=Math.max(0,side*swing),heel=-up*8-side*3*Math.cos(phase)-3;
  const knee=foot+hip+side*2*up;
  for(const [width,col] of [[17,'#100f19'],[14,side===1?'#34334b':'#24243b'],[7,'#393951']]){
   c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.beginPath();
   c.moveTo(hip+side*7,-41-lift*2);c.lineTo(knee,-22-up*5);c.lineTo(foot,heel-5);c.stroke();
  }
  c.fillStyle='#11101b';c.beginPath();c.ellipse(foot+1,heel,8,4+up*2,0,0,Math.PI*2);c.fill();
  c.fillStyle='#494350';c.fillRect(foot-5,heel-2,10,1.4);
 }
 c.translate(hip,-lift*2);c.rotate(.028*swing);
 c.drawImage(im,0,0,im.width,im.height*.65,-28,-100,56,65);c.restore();
}
function guardShot(v,q){
 const c=v.c,walk=clamp((q-2)/2.85,0,1),progress=.5*walk+.5*ease(walk);
 const x=210+43*progress,y=239-38*progress,h=135-17*progress;
 const shut=ease((q-4.9)/.95);
 c.save();c.translate(256,145);c.scale(1+.005*q,1+.005*q);c.translate(-256,-145);
 plate(v,'intro');
 shadow(c,x,y,29-13*progress,4);
 if(q<1.78)sprite(v,'guard-speak',x+8,y,h+Math.sin(q*5));
 else if(q<2)sprite(v,'guard-turn',x,y,h);
 else if(q<4.85)stride(v,x,y,h,walk*6);
 else {
  const name=q<5.12?'guard-reach':q<6.12?'guard-close-door':q<7?'guard-lock-door':'guard-key-lowered';
  sprite(v,name,x+2*shut,y,h+Math.sin(q*4));
 }
 // Left hinge swings from inside the hallway to the threshold.
 const leaf=assets['intro-door-leaf'],angle=shut*Math.PI/2;
 const width=90*Math.sin(angle),depth=21*Math.cos(angle);
 if(shut===1)c.drawImage(leaf,211,66,90,142);
 else if(width>0){
  for(let i=0;i<32;i++){
   const f=i/32;
   c.drawImage(leaf,i*leaf.width/32,0,leaf.width/32,leaf.height,211+width*f,66+depth*f,width/32+.45,142-2*depth*f);
  }
 }
 // The foreground always occludes both the guard and the moving gate.
 const look=ease((q-1.6)/1.8);
 shadow(c,318,284,34,5);
 sprite(v,q<1.86?'mj-back-look-left':'mj-back',318-5*look,286,161+1.25*Math.sin(q*2.7));
 c.restore();
 if(q>.65&&q<3.1){v.rect(128,18,256,25,'#080d1dda');v.text('GUARD: "Time to sleep!"',256,36,17,'#e8e6d9','center');}
}
function wakeShot(v,q){
 const c=v.c,zoom=1+.8*(1-ease((q-2)/5.5));
 c.save();c.translate(92,185);c.scale(zoom,zoom);c.translate(-92,-185);
 drawRoom(v,{bedProgress:0,spoon:false});
 // Place each drawing by its contact with mattress, seat or floor.
 const keys=[
  [0,104,181,27],[1.16,107,181,37],[1.48,119,181,40],[1.72,129,181,46],
  [2.03,151,202,60],[2.43,157,205,58],[2.68,165,208,61],[2.94,174,211,65]
 ];
 let k=0;while(k<7&&q>=keys[k+1][0])k++;
 const [,x,y,h]=keys[k];
 if(k<7)frame(v,'depth',k,x,y,h);
 else if(q<3.08)frame(v,'depth',7,174,211,65);
 else if(q<3.48){
  const u=(q-3.08)/.4;
  frame(v,'steps',18+Math.floor(u*6),174+14*u,211+15*u,65);
 }else frame(v,'depth',7,188,226,65,-1);
 c.restore();
 if(q>3.1&&q<7.6){v.rect(90,31,332,39,'#070d1de8');textLines(v,['MICHAEL','"Okay, time to get out of here!"'],47,'#e7e8e0',16);}
}
class Intro {
 constructor(audio){this.time=0;this.audio=audio;this.done=false;this.cues=new Set();}
 update(dt){this.time+=dt;for(const [time,key,fn] of [[11.3,'sleep',()=>this.audio.play('timetosleep',{voice:'guard',silent:true})],[12.475,'step1',()=>this.audio.play('guardstep',{volume:.4})],[13.425,'step2',()=>this.audio.play('guardstep',{volume:.33})],[14.375,'step3',()=>this.audio.play('guardstep',{volume:.25})],[15.2,'door',()=>this.audio.play('celldoor',{volume:.7})],[16.4,'lock',()=>this.audio.play('gate',{volume:.4})],[27.2,'mj',()=>this.audio.story('timetogetouttahere')]]){if(this.time>=time&&!this.cues.has(key)){this.cues.add(key);fn();}}this.done=this.time>=32;}
 draw(view){const t=this.time,c=view.c;
 if(t<10){
  const zoom=1.42+.2*clamp(t/9,0,1),im=assets.exterior,sw=im.width/zoom,sh=im.height/zoom;
  const pan=clamp(t/8,0,1),sx=(im.width-sw)*pan;
  c.drawImage(im,sx,im.height-sh,sw,sh,0,0,512,288);view.rect(0,0,512,288,'#10132730');
  if(t>2){c.save();c.globalAlpha=clamp(t-2,0,1);view.text('MICHAEL JACKSON',256,86,23,'#e8e9e9','center','Inv');c.restore();}
  if(t>4){c.save();c.globalAlpha=clamp(t-4,0,1);view.text('Xscape',256,129,54,'#f3d16e','center','VT');c.restore();}
  if(t>5.6){c.save();c.globalAlpha=clamp(t-5.6,0,1);view.text('THE GAME',256,156,20,'#d7e5e9','center','Inv');c.restore();}
 }else if(t<18){
  guardShot(view,t-10);
 }else if(t<24){
  const q=(t-18)/6;plate(view,'exterior',-14*q,-8*q,512+28*q,288+16*q);view.rect(0,0,512,288,'rgba(2,7,30,'+(q*.77)+')');
  for(let i=0;i<38;i++)if(q>.3+i*.012)view.rect(12+(i*79)%492,8+(i*31)%82,1,1,'#dce4ef');
  c.save();c.globalAlpha=clamp(q*4,0,1);view.text('by',256,207,18,'#dfded6','center');
  const brand=[['KAI','#d01762'],['MAKES','#f5c64c'],['MUSIC','#43afbb']];
  c.font='21px Inv,monospace';
  let pen=256-(brand.reduce((w,[s])=>w+c.measureText(s).width,0)+12)/2;
  for(const [word,color] of brand){
   view.text(word,pen,233,21,color,'left','Inv');pen+=c.measureText(word).width+6;
  }c.restore();
 }else{
  wakeShot(view,t-24);
 }
 // Short fades between shots, not freezes; skips never fire missed audio cues.
 let fade=0;for(const edge of [10,18,24,32])fade=Math.max(fade,Math.max(0,1-Math.abs(t-edge)/.32));if(t<.6)fade=Math.max(fade,1-t/.6);if(fade)view.rect(0,0,512,288,'rgba(0,0,0,'+fade+')');
 view.rect(0,0,512,8,'#03060a');view.rect(0,280,512,8,'#03060a');
 }
}
g.XscapeCell6=Cell6;g.XscapeIntro=Intro;g.XscapeCellArt={load,draw:drawCell,runCycle,frame};g.XscapeCellVentGeometry={vent:VENT,crawlPose,duration:CRAWL_END};
})(typeof globalThis!=='undefined'?globalThis:window);
