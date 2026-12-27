/* Shared 3D guard office, shaft entry and physical telephone cinematics.
   The original audio clock/dialogue remain authoritative. */
(function(g){
'use strict';
const W=g.XscapeOfficeWorld,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),unit=a=>mul(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],vMix=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const ink=[.10,.14,.17],metal=[.35,.42,.42],wall=[.45,.49,.45],olive=[.22,.31,.29],wood=[.34,.23,.14],paper=[.83,.80,.63],screen=[.07,.23,.22],light=[.85,.88,.72],brass=[.64,.52,.28],axes=[[1,0,0],[0,1,0],[0,0,1]];
const cub=(m,x,y,z,w,h,d,c,mat=2)=>m.cub({x:x-w/2,y,z:z-d/2,w,h,d,color:c,mat});
const shot=(eye,target,fov=.60)=>({eye,forward:unit(sub(target,eye)),fov});
const actor=(modelVariant,x,y,z,face,clip='Idle',clipTime=0)=>({modelVariant,x,y,z,face,clip,clipTime,row:0,scale:1,hp:1,hitAt:-10,entered:true,phase:0});
const right=face=>[-Math.cos(face),0,-Math.sin(face)],forward=face=>[Math.sin(face),0,-Math.cos(face)],up=[0,1,0];
const local=(origin,face,x,y,z)=>add(origin,add(mul(right(face),x),add([0,y,0],mul(forward(face),z))));
const guardPhone={base:[3.23,.91,.72],stand:[2.82,0,.72],face:Math.PI/2};
const sheldonPhone=Y=>({base:[1.01,Y+.91,13.58],stand:[1.0,Y,13.16],face:Math.PI});
const cradle=s=>local(s.base,s.face,-.105,.137,.005);
const keyPoint=(s,i)=>local(s.base,s.face,.031+(i%3)*.048,.108,-.075+Math.floor(i/3)*.050);
function handset(m,center,axis,pad,color=ink){
 axis=unit(axis);const side=unit(cross(pad||up,axis)),top=unit(cross(axis,side));
 m.limb(add(center,mul(axis,-.082)),add(center,mul(axis,.082)),.019,.019,color,2,14);
 for(const d of [-1,1]){const p=add(center,mul(axis,d*.085));m.oval(p,[side,top,axis],[.042,.031,.034],[.10,.13,.16]);
  m.limb(add(p,mul(top,.009)),add(p,mul(top,.03)),.04,.037,ink,2,18);
  m.oval(add(p,mul(top,.03)),[side,top,axis],[.032,.008,.032],[.045,.06,.073]);}
}
// Telephone housing, separate cradle and keypad, receiver follows a shared
// world position used by actor hand IK. Coil is attached to base and handset.
function phoneArt(m,s,scene=null,ring=false){
 const r=right(s.face),f=forward(s.face),P=(x,y,z)=>local(s.base,s.face,x,y,z);
 const ob=(x,y,z,w,h,d,c,mat=2)=>m.oriented(P(x,y,z),r,up,f,w,h,d,c,mat);
 ob(0,.042,0,.43,.084,.34,[.19,.23,.25]);ob(0,.089,0,.40,.038,.31,[.28,.31,.31]);ob(-.105,.108,.005,.107,.026,.26,[.10,.14,.16]);
 for(const z of [-.095,.095])ob(-.105,.128,z,.101,.038,.052,ink);
 ob(.075,.111,-.133,.135,.015,.035,[.18,.37,.31],3);
 for(let i=0;i<12;i++){const pressed=scene?.key===i;ob(.031+(i%3)*.048,pressed?.110:.119,-.075+Math.floor(i/3)*.050,.036,pressed?.008:.020,.039,paper,2);}
 ob(.165,.113,.115,.029,.018,.022,ring?[.95,.15,.06]:[.15,.62,.29],3);
 const recv=scene?.receiver||{center:cradle(s),axis:f};handset(m,recv.center,recv.axis,recv.pad);
 if(scene?.carrying){
  const A=P(-.19,.055,.12),B=add(recv.center,mul(recv.axis,-.099)),vec=sub(B,A),len=Math.hypot(...vec),axis=unit(vec),u=unit(cross(axis,Math.abs(axis[1])>.90?[1,0,0]:up)),w=cross(axis,u);
  let prev=A;for(let i=1;i<=38;i++){const t=i/38,ang=t*Math.PI*22,sag=.11*Math.sin(t*Math.PI),p=add(vMix(A,B,t),add([0,-sag,0],add(mul(u,.014*Math.sin(ang)),mul(w,.014*Math.cos(ang)))));m.limb(prev,p,.006,.006,ink,2,5);prev=p;}
 }
}
// Used by both phone cutscenes. Receiver contact, keypad and the active
// spoken jaw motion are defined in the same scene time coordinates.
// Independent performance tracks: syllables affect the jaw only. Keep the
// eyes slightly ahead of each turn, then let the shoulders follow the head.
function performance(t,keys,lift,dial,hangAt){
 const beat=(start,inTime,release,outTime)=>ease((t-start)/inTime)*(1-ease((t-release)/outTime));
 const notice=keys?0:beat(8.68,.22,10.94,.39);
 const glance=keys?0:beat(8.84,.61,10.86,.68);
 const twist=keys?0:beat(8.99,.61,10.94,.61);
 const threat=keys?0:beat(18.9,.61,21.32,.36);
 const shock=keys?beat(7.67,.33,8.48,.78):beat(2.81,.32,4.2,.9);
 const resolve=keys?beat(10.03,.45,13.38,.67)+beat(14.55,.52,16.79,.42)
                   :beat(11.04,.55,12.83,.56)+beat(15.85,.56,18.19,.55);
 const urgency=keys?0:beat(hangAt-.10,.20,hangAt+.22,.36);
 const exit=keys?0:ease((t-hangAt-.34)/.42);
 const nod=keys?beat(17.91,.24,18.21,.32):beat(5.43,.30,5.87,.39);
 const check=keys?beat(8.68,.4,9.34,.59):0;
 const blinkTimes=keys?[.84,3.55,7.53,10.08,14.24,17.92,20.96]:[.91,2.52,5.51,8.61,11.27,15.87,18.56,21.42];
 const blink=Math.max(...blinkTimes.map(at=>beat(at,.064,at+.08,.097)));
 const expression={
  gaze:.178*notice+.132*check-.068*shock-.14*exit,up:.095*notice-.118*dial-.127*(1-lift)-.078*nod,
  brow:.85*shock+.97*notice+.38*urgency,furrow:.94*resolve+.78*threat+.45*dial,
  asym:.78*shock+.63*notice,squint:.74*resolve+.52*threat,
  mouth:-.62*resolve-.88*threat-.32*notice+(keys?.6*beat(18.99,.47,20.84,.43):0)
 };
 const turn={
  spine:[.34*(1-lift)+.24*dial+.045*resolve+.075*urgency-.15*exit,.11*dial+.18*twist-.25*exit,0],
  chest:[0,.35*twist-.39*exit,0],
  head:[.065+.20*(1-lift)+.32*dial-.386*glance-.096*shock+.092*nod+.054*threat-.19*exit,
        -.065+1.01*glance+.17*check-.12*shock-.51*exit,.043*shock-.034*resolve],
  upperarmR:[-.16*urgency+.23*exit,0,.09*exit],
  forearmR:[-.12*shock-.18*threat-.26*urgency,0,0],
  handR:[-.075*resolve,0,.09*shock-.12*threat]
 };
 return {turn,expression,blink,handTension:.38*shock+.54*resolve+.88*threat+.54*urgency};
}
function phoneScene(s,t,{hangAt,end,speech=0,keys=false,insert=false}){
 // Keep a fixed support pose. Only the performance cues move his head.
 const a=actor(3,...s.stand,s.face,'Phone',0);
 const pickup=keys?.94:1.10,grab=keys?.34:.39,len=end-hangAt;
 const down=keys?len*.71:.315,release=keys?len*.29:.24;
 const grip=ease(t/grab)*(1-ease((t-hangAt-down)/release));
 // A sharp landing on the cradle in Sheldon's office. Retain the original
 // audio clock and leave time for Michael to look back towards the door.
 const descent=clamp((t-hangAt)/down,0,1);
 const lift=ease((t-grab)/(pickup-grab))*(1-(keys?ease(descent):descent*descent));
 const curl=ease((t-grab+.06)/.13)*(1-ease((t-hangAt-down+.046)/.12));
 const dial=keys?ease((t-.57)/.5)*(1-ease((t-2.85)/.46)):0;
 const front=forward(s.face),side=right(s.face),o=s.stand,P=(x,y,z)=>local(o,s.face,x,y,z);
 Object.assign(a,performance(t,keys,lift,dial,hangAt),{shoulderLift:.043*lift,speech});
 // Attach the upper pad to the animated head, then solve the arm to the handle.
 const G=g.XscapeGuardModels,m=G?.models?.[3];
 let ear=P(-.112,1.64,.046),axis=unit(add(up,mul(front,-.40)));
 if(m){
  const move=G.motion(m,{time:t},a),pose=G.pose(m,move.clip,move.time,move.extra);
  const head=G.mul(G.actorMatrix(m,{time:t},a,move),pose.globals[m.nodes.findIndex(n=>n.name==='head')]);
  ear=G.point(head,[-.118,.099,.029]);axis=unit(sub(ear,G.point(head,[-.045,-.013,.152])));
 }
 const receiverCenter=add(vMix(cradle(s),add(add(ear,mul(axis,-.085)),mul(side,-.021)),lift),mul(side,-.081*Math.sin(Math.PI*lift)));
 const receiverAxis=unit(vMix(mul(front,-1),axis,lift));
 const outer=unit(vMix(up,mul(side,-1),lift)),along=unit(cross(receiverAxis,outer));
 const pad=unit(cross(receiverAxis,along));
 const twist=mix(-.65,.12,lift),gripAxis=add(mul(along,Math.cos(twist)),mul(receiverAxis,Math.sin(twist)));
 const width=add(mul(receiverAxis,Math.cos(twist)),mul(along,-Math.sin(twist)));
 // Come over the near lip of the telephone before closing the hand.
 const arc=Math.sin(Math.PI*grip);
 const reach=add(receiverCenter,add(mul(up,.143*arc),mul(front,-.123*arc)));
 a.grips={L:{point:reach,along:gripAxis,across:width,offset:[.076,.007*lift,.024],weight:1-(1-grip)**2,curl:.86*curl,squeeze:.65*curl,pole:[-.24,-1,.11]}};
 let key=-1;
 if(dial>0){
  const k=clamp((t-1.1)/.46,0,3),idx=Math.round(k),p=keyPoint(s,1+3*idx);
  const delta=t-(1.1+idx*.46),contact=ease((delta+.11)/.11)*(1-ease((delta-.09)/.12));
  if(contact>.85)key=1+3*idx;
  const target=add(p,add(mul(front,.05*(ease((delta-.11)/.24)-1+ease((delta+.35)/.24))),[0,.070-.053*contact,0]));
  a.grips.R={point:add(target,mul(up,.12*Math.sin(Math.PI*dial))),along:unit(add(front,[0,-.76,0])),across:mul(side,-1),offset:[.158,.032,-.006],weight:dial,curl:1.04*dial,dial:true,pole:[.58,-1,-.35]};
 }
 // Match cuts on the hand, then vary coverage with the pace of the call.
 let camera;
 if(t<pickup)camera=shot(P(-.59,1.49,.89),P(-.072,1.25+.13*lift,.215),.496);
 else if(keys&&t<3.16)camera=shot(P(.38,1.41,.63),P(.044,1.068,.40),.329);
 else if(!keys&&t>=hangAt+.49)camera=shot(P(-.65,1.57,.82),P(-.072,1.49,.14),.30);
 else if(!keys&&t>=hangAt)camera=shot(P(-.44,1.34,.86),P(-.064,1.125+.10*lift,.36),.35);
 else if(t>=hangAt)camera=shot(P(-.75,1.52,.88),P(-.05,1.23+.16*lift,.21),.396);
 else if(!keys&&t>=7.2&&t<12.88){
  const turn=ease((t-8.8)/.57)*(1-ease((t-10.9)/.65));
  camera=shot(P(.74,1.65,.72),P(.067*turn,1.596,.066),.209);
 }
 else if(keys&&t>=7.5&&t<10.2)camera=shot(P(.27,1.65,.91),P(.012,1.585,.067),.219);
 else if(t<7.9||t>=16.7)camera=shot(P(-.49,1.62,1.03-.13*ease((t-3)/5)),P(-.034,1.51,.054),.292);
 else if(t<11.85)camera=shot(P(-1.06,1.48,.21),P(-.03,1.398,.12),.396);
 else if(keys&&t<14.1)camera=shot(P(-.58,1.77,-.74),P(-.035,1.36,.26),.367);
 else camera=shot(P(.28,1.67,.88),P(-.035,1.60,.064),.205);
 if(insert)camera=insert;
 return {actor:a,camera,receiver:{center:receiverCenter,axis:receiverAxis,pad},carrying:lift>.001,key,grip,rightGrip:dial};
}
// Continuous jaw motion from the existing dialogue cues. Sample the opening
// on a fixed grid, independent of render rate, pose and head orientation.
function speechAt(t,frameAt){
 const f=t*30,i=Math.floor(f),value=j=>({5:.41,6:.82,7:.56})[frameAt(j/30)]||0;
 const a=value(i-1),b=value(i),c=value(i+1),d=value(i+2);
 return mix((a+2*b+c)/4,(b+2*c+d)/4,f-i);
}
function guardCall(t){
 const speech=speechAt(t,time=>{const m=g.XscapePhoneAnimation.moment(time);return m.stage==='speak'?m.frame:4});
 const end=g.XscapePhoneAnimation.length;
 return phoneScene(guardPhone,t,{hangAt:end-1.6,end,speech,keys:true});
}
function surveillanceShot(t,Y){
 if(t<9.3||t>=10.28)return null;
 const [x,y,z]=g.XscapeStairGeometry.surveillanceLens,push=ease((t-9.3)/.98);
 return shot([x-1.08+.22*push,Y+y-.37+.07*push,z+.38-.1*push],[x,Y+y,z],.254);
}
function sheldonCall(t,Y){
 const speech=speechAt(t,g.XscapeStairArt.mouthAt);
 return phoneScene(sheldonPhone(Y),t,{hangAt:21.4,end:22.75,speech,insert:surveillanceShot(t,Y)});
}
function guardShot(t,alarm){
 const base=[-1.22,0,-1.81],deskTop=.92;
 if(!alarm||t<1.32){
  const rise=alarm?ease((t-.42)/.90):0,look=alarm?ease(t/.36):0;
  const a=actor(2,...base,Math.PI-.94*ease((t-1.0)/.32),rise?'GuardRise':'Seated',rise?t-.42:t%2);
  a.z+=.14*rise;
  a.turn={head:[-.066-.042*look,.12*Math.sin(t*1.6)+.71*look-.39*rise,0],chest:[.05,.35*look*(1-rise),0]};
  const weight=alarm?1-ease((t-.43)/.48):1;
  a.grips={L:{point:[-1.43,deskTop+.024,-1.15],weight},R:{point:[-1.03+.048*Math.sin(t*2),deskTop+.024,-1.14],weight}};
  return a;
 }
 // A continuous distance clock through the turn avoids restarting the walk
 // at every waypoint. Arc from the chair toward the doorway.
 if(t<3.99){
  const u=t-1.32,d=(u<.21?u*u/.42:u-.105)*2.52;
  const path=d=>{
   if(d<3.48)return [-1.22+.991*d,-1.67-.135*d];
   const k=Math.min(1.43,(d-3.48)/.88),angle=.135+k;
   return [2.229+.88*(Math.sin(angle)-.135),-2.14+.88*(Math.cos(angle)-.991)-Math.max(0,d-3.48-.88*1.43)];
  };
  const [x,z]=path(d),[nx,nz]=path(d+.1),yaw=Math.atan2(nx-x,z-nz);
  const a=actor(2,x,0,z,mix(Math.PI-.94,yaw,ease(u/.23)),'Walk',(d/1.38+.25)%1);
  if(u<.23){
   const weight=1-ease(u/.23);
   a.blendFrom={clip:'GuardRise',time:.90,weight};
   a.turn={head:[-.108*weight,.42*weight,0],chest:[.05*weight,0,0]};
  }
  return a;
 }
 return null;
}
function fixed(m){
 const b=(...a)=>cub(m,...a);
 // Floor, ceiling, four walls, doorway opening and connected visible corridor.
 b(0,-.12,0,8.8,.12,6.8,[.34,.39,.39],1);b(0,3.34,0,8.8,.13,6.8,[.41,.45,.43],1);
 for(const x of [-4.43,4.43])b(x,0,0,.18,3.34,6.90,wall,1);
 b(-1.04,0,-3.44,6.72,3.34,.18,wall,1);b(4.09,0,-3.44,.68,3.34,.18,wall,1);
 b(3.10,2.42,-3.44,1.40,.92,.18,wall,1);
 b(3.10,-.12,-4.55,2.0,.12,2.5,[.36,.40,.39],1);b(3.10,3.32,-4.55,2,.15,2.5,wall,1);for(const x of [2.05,4.15])b(x,0,-4.55,.18,3.34,2.5,wall,1);b(3.1,0,-5.83,2.15,3.34,.16,[.32,.37,.37],1);
 // The real high wall aperture lines up with the duct, not a painted hole.
 const vx=W.vent.x; b(-3.92,0,3.44,1.02,3.34,.18,wall,1);b(1.09,0,3.44,6.62,3.34,.18,wall,1);
 b(vx,0,3.44,1.21,2.10,.18,wall,1);b(vx,2.97,3.44,1.21,.37,.18,wall,1);
 b(vx,2.06,3.86,1.32,.09,.78,metal);b(vx,2.97,3.86,1.32,.10,.78,metal);
 for(const x of [vx-.66,vx+.66])b(x,2.10,3.86,.10,.87,.78,metal);
 b(vx,2.08,3.39,1.40,.085,.12,metal);b(vx,2.92,3.39,1.40,.09,.12,metal);for(const x of [vx-.66,vx+.66])b(x,2.10,3.39,.09,.88,.12,metal);
 // Wall panels and fluorescent fixtures, window with translucent-looking blinds.
 for(const x of [-4.32,4.32]){b(x,0,0,.05,.85,6.68,olive,1);b(x,.85,0,.055,.055,6.68,metal);}
 b(-.95,0,-3.33,6.55,.85,.06,olive,1);b(-.95,.85,-3.32,6.55,.055,.065,metal);
 for(const x of [-2.7,.76]){b(x,3.23,-.55,1.65,.095,.34,ink);b(x,3.206,-.55,1.45,.024,.20,light,3);}
 b(1.0,1.49,-3.32,1.35,1.0,.065,[.12,.24,.31],0);
 for(let i=0;i<13;i++)b(1.0,1.51+i*.073,-3.255,1.37,.033,.055,[.57,.61,.59],2);
 for(const x of [.30,1.70])b(x,1.45,-3.26,.055,1.09,.075,metal);
 // Desk is modeled at the collision footprint with an open knee recess.
 b(-1.22,.80,-.68,2.48,.10,1.04,wood,4);
 for(const x of [-2.19,-.25]){b(x,0,-.68,.46,.80,.91,wood,4);for(let y of [.18,.43,.68])b(x,y,-.185,.29,.04,.05,brass);}
 b(-1.22,.16,-1.145,1.5,.57,.07,wood,4);
 b(-1.22,.90,-.68,.64,.018,.48,[.15,.22,.21],0);
 // CRT monitor, keyboard, paperwork and mug.
 b(-2.075,.90,-.83,.48,.08,.42,metal);b(-2.075,.98,-.88,.45,.45,.46,[.58,.60,.53],2);
 b(-2.075,1.02,-.625,.39,.34,.038,ink);b(-2.075,1.039,-.599,.35,.30,.015,screen,3);
 for(let i=0;i<7;i++)b(-2.115,1.08+i*.033,-.586,.12+(i%3)*.046,.009,.009,[.52,.83,.62],3);
 b(-2.035,.90,-.38,.50,.042,.17,[.59,.61,.55]);for(let i=0;i<30;i++)b(-2.235+(i%10)*.043,.942,-.43+Math.floor(i/10)*.045,.034,.01,.035,ink);
 b(-.65,.90,-.52,.44,.03,.35,paper);for(let i=0;i<5;i++)b(-.65,.931,-.64+i*.045,.34,.003,.012,[.23,.25,.23]);
 m.limb([-.32,.91,-.97],[-.32,1.05,-.97],.061,.067,[.78,.78,.70],2,14);m.oval([-.32,1.054,-.97],axes,[.054,.006,.054],[.18,.12,.08]);
 // Chairs and storage.
 b(-3.76,0,-1.08,.76,1.80,2.50,metal,2);
 for(let z of [-1.90,-1.08,-.26])for(let y of [.18,.70,1.22]){b(-3.34,y,z,.055,.42,.72,[.28,.35,.35]);b(-3.30,y+.24,z,.038,.045,.24,brass);}
 b(1.01,0,-2.93,1.32,1.64,.66,olive,2);for(let y of [.3,.84,1.38])b(1.01,y,-2.58,1.20,.06,.042,metal);
 // Separate telephone cabinet at right wall, door trim, alarm beacon.
 b(3.62,0,.72,1.06,.87,1.48,olive,2);b(3.62,.87,.72,1.09,.04,1.51,wood,4);
 for(let z of [.32,1.10])b(3.07,.28,z,.055,.46,.60,[.30,.37,.36]);for(let z of [.35,1.07])b(3.035,.52,z,.043,.05,.24,brass);
 for(const x of [2.39,3.81])b(x,0,-3.33,.12,2.44,.18,metal);b(3.10,2.40,-3.33,1.54,.12,.18,metal);
 m.label({origin:[3.10,2.71,-3.315],right:[1,0,0],w:1.32,h:.23,type:15});
 b(2.02,2.58,-3.30,.22,.25,.12,ink);b(2.02,2.69,-3.22,.15,.10,.07,[.42,.09,.05]);
 m.label({origin:[-1.55,2.70,-3.315],right:[1,0,0],w:2.0,h:.26,type:13});
 // Clock and pinned documents on rear/side walls.
 m.oval([-3.0,2.42,-3.31],axes,[.22,.22,.035],ink);m.oval([-3.0,2.42,-3.269],axes,[.195,.195,.012],paper);
 m.limb([-3.0,2.42,-3.25],[-3.0,2.55,-3.25],.009,.008,ink,0,5);m.limb([-3.0,2.42,-3.25],[-2.90,2.37,-3.25],.009,.008,ink,0,5);
 b(-4.31,1.32,1.05,.07,.87,1.24,wood,4);for(let z of [.74,1.29])b(-4.265,1.47,z,.011,.44,.40,paper,0);
}
function dynamic(m,e){
 const b=(...a)=>cub(m,...a),opened=e.mode!=='observe'?1:e.distracted?ease((e.sceneTime-2.25)/.72):0;
 const slide=e.mode==='observe'?(e.distracted?ease((e.sceneTime-.69)/.73):0):1;
 const seatZ=mix(-1.81,W.furniture[1].z,slide);
 const chair=[-1.22,0,seatZ];m.limb([-1.22,.06,seatZ],[-1.22,.46,seatZ],.045,.045,metal,2,8);
 for(let i=0;i<5;i++){const q=i*Math.PI*2/5,x=-1.22+Math.cos(q)*.36,z=seatZ+Math.sin(q)*.36;m.limb([-1.22,.13,seatZ],[x,.07,z],.025,.025,metal,2,6);m.oval([x,.065,z],axes,[.052,.06,.052],ink);}
 b(chair[0],.46,chair[2],.80,.11,.73,[.18,.24,.23],4);b(chair[0],.56,seatZ-.36,.77,.71,.12,[.18,.24,.23],4);
 for(const x of [-1.62,-.82]){b(x,.55,seatZ,.055,.25,.065,metal);b(x,.79,seatZ,.075,.05,.46,ink);}
 if(opened<.999){const x=3.10+opened*1.43;b(x,0,-3.43,1.40,2.38,.13,olive);b(x,1.57,-3.35,.32,.50,.025,[.10,.24,.28]);b(x-.49,1.04,-3.30,.14,.075,.11,brass);}
 const grateOpen=e.mode!=='observe';
 if(!grateOpen){for(let i=0;i<6;i++)b(W.vent.x-.53+i*.212,2.17,3.36,.031,.74,.05,metal);for(const y of [2.39,2.67])b(W.vent.x,y,3.36,1.20,.03,.05,metal);}
 else {for(let i=0;i<6;i++)b(W.vent.x-1.82+i*.208,2.17,3.31,.028,.74,.03,metal);}
 const blink=e.distracted&&e.mode==='observe'&&Math.sin(e.sceneTime*12)>0;b(2.02,2.68,-3.17,.14,.11,.035,blink?[1,.19,.04]:[.34,.07,.05],blink?3:2);
 phoneArt(m,guardPhone,e.phoneScene);
}
const geometry={fixed,dynamic,hud(){}};
function roomScene(e){
 let camera,actors=[],phone=null;
 if(e.mode==='observe'){
  const a=guardShot(e.sceneTime,e.distracted);if(a)actors.push(a);
  const t=e.sceneTime;
  // Lens just past the vent grille. Keep the CRT outside the face silhouette.
  if(!e.distracted)camera=shot([-2.53,2.52,3.21],[-1.21,1.14,-1.60],.165-.021*ease(t/4));
  else if(t<1.32)camera=shot([-.12,1.42,-.19],[-1.22,1.24+.32*ease((t-.42)/.9),-1.74],.298);
  else if(t<2.77)camera=shot([.32,1.34,.93],[a.x,1.16,a.z],.38);
  else camera=shot([1.66,1.75,-.38],[3.07,1.21,-3.22],.44);
 }else if(e.mode==='drop'){
  const t=e.sceneTime,push=ease((t-.41)/.41),fall=clamp((t-.82)/.56,0,1);
  const y=1.31+.23*push-1.54*fall*fall;
  const release=clamp((t-.41)/.41,0,1),settle=ease((t-1.38)/.16);
  const z=3.16-.29*release*release-.61*fall-.10*settle;
  const a=actor(3,W.drop.x,y,z,0,'VentDrop',t);
  const impact=ease((t-1.25)/.15)*(1-ease((t-1.58)/.45));
  a.expression={furrow:.32+.62*impact,squint:.82*impact,mouth:-.68*impact,up:-.16*(1-fall)};
  a.blink=ease((t-1.337)/.064)*(1-ease((t-1.436)/.109));actors.push(a);
  const weight=1-ease((t-.45)/.24);
  if(weight>0){
   const brace=sign=>({point:[a.x+sign*.30,2.18,3.32],along:[0,0,-1],across:[-sign,0,0],offset:[.057,0,.019],weight,pole:[-.7*sign,-.22,-1],curl:.34});
   a.grips={L:brace(1),R:brace(-1)};
  }
  if(t<.68)camera=shot([-1.89,2.62,1.87],[a.x,2.62,3.08],.462);
  else if(t<1.38)camera=shot([-.24,1.52,1.44],[a.x,1.01+1.32*(1-fall*fall),z],.464);
  else {
   // Keep both hands in silhouette during compression. Ease wider on recovery.
   const rise=ease((t-1.65)/.45);
   camera=shot([-3.34-.28*rise,.73,.96-.18*rise],[a.x,1.23-.23*settle+.10*rise,1.98],.52+.063*rise);
  }
 }else if(e.mode==='approach'){
  const t=e.sceneTime,q=ease(t/e.approach.duration),A=e.approach,B=W.phone,dx=B.x-A.x,dz=B.z-A.z,face=Math.atan2(dx,-dz),turn=ease((q-.64)/.36),yaw=face+Math.atan2(Math.sin(Math.PI/2-face),Math.cos(Math.PI/2-face))*turn;
  actors.push(actor(3,mix(A.x,B.x,q),0,mix(A.z,B.z,q),yaw,'Walk',(.25+q*Math.hypot(dx,dz)/1.13)%1));
  camera=shot([.68+.26*q,1.64,2.79],[mix(A.x,B.x,q),1.27,mix(A.z,B.z,q)],.49);
 }else if(e.mode==='call'){phone=guardCall(e.sceneTime);actors.push(phone.actor);camera=phone.camera;}
 else{
  const p=e.p,eye=[p.x,1.66+.017*Math.sin(e.officeWalk*10)*(Math.abs(p.vx)+Math.abs(p.vz)>.01?1:0),p.z],f=[Math.sin(e.yaw)*Math.cos(e.pitch),Math.sin(e.pitch),-Math.cos(e.yaw)*Math.cos(e.pitch)];
  camera={eye,forward:f,fov:.62};
 }
 return {camera,actors,phone};
}
function draw(v,e){
 const art=g.XscapeStairArt;if(!art)return false;
 art.prewarm?.(v);const scene=roomScene(e);
 if(scene.actors.some(a=>!art.characterReady?.(e,a.modelVariant)))return false;
 const a={...e,level:e.level,geometry,cell3d:true,floor:0,dark:false,on:false,blackoutFlash:-1,fighters:[],cinematicActors:scene.actors,cinematicCamera:scene.camera,phoneScene:scene.phone,eye:()=>scene.camera.eye,forward:()=>scene.camera.forward,walkPhase:0,sprintBlend:0};
 return art.draw(v,a)!==false;
}
g.XscapeOfficeCinema={surveillanceShot,phoneArt,phoneScene,guardCall,sheldonCall,guardShot,roomScene,guardPhone,sheldonPhone,actor,cradle,keyPoint};
g.XscapeOffice3D={draw,geometry};
})(globalThis);
