/* Shared first-person capsule movement, stepping, jumping and landing. Metres. */
(function(g){
'use strict';
g.XscapeFPMove=function(e,k,dt,world){
 const p=e.p,r=.24,height=e.duck?1.03:1.70;
 p.verticalSpeed=p.verticalSpeed||0;
 if(p.ground===undefined)p.ground=true;
 const overlap=(b,x,y,z)=>x+r>b.x&&x-r<b.x+b.w&&z+r>b.z&&z-r<b.z+b.d&&y+height>b.y+.035&&y<b.y+b.h-.025;
 const collides=(x,y,z)=>!world.bounds(x,z)||world.solids(e).some(b=>overlap(b,x,y,z))||world.rail?.(x,y,z,height);
 const support=(x,z,maxY)=>world.support(x,z,maxY,e);
 if(k.jump&&!e.prev?.jump&&p.ground&&!e.duck&&!collides(p.x,p.y+.13,p.z)){
  p.verticalSpeed=6.55;p.ground=false;e.emit('jump');
 }
 const f=+!!k.up-!!k.down,s=+!!k.strafeRight-!!k.strafeLeft,n=Math.max(1,Math.hypot(f,s));
 const speed=(e.duck?1.48:k.sprint?5.4:3.3)/n,ox=p.x,oz=p.z;
 const delta=[(Math.sin(e.yaw)*f+Math.cos(e.yaw)*s)*speed*dt,(-Math.cos(e.yaw)*f+Math.sin(e.yaw)*s)*speed*dt];
 for(let axis=0;axis<2;axis++){
  const x=p.x+(axis?0:delta[0]),z=p.z+(axis?delta[1]:0);
  let y=p.y;
  if(p.ground){const h=support(x,z,p.y+.2);if(h!==null&&h>=p.y-.23)y=h;}
  if(!collides(x,y,z)){p.x=x;p.z=z;p.y=y;}
 }
 const ground=support(p.x,p.z,p.y+.035);
 if(p.ground&&(ground===null||p.y-ground>.24))p.ground=false;
 if(!p.ground){
  const before=p.y;p.verticalSpeed-=17*dt;const next=p.y+p.verticalSpeed*dt;
  const h=support(p.x,p.z,before+.035);
  if(p.verticalSpeed<=0&&h!==null&&next<=h){
   const impact=-p.verticalSpeed;p.y=h;p.verticalSpeed=0;p.ground=true;
   if(impact>3){e.emit('land');e.noise?.({...p},impact>9?9:4);}
  }else if(!collides(p.x,next,p.z))p.y=next;
  else if(p.verticalSpeed>0)p.verticalSpeed=0;
  else{p.y=before;p.verticalSpeed=0;p.ground=true;}
 }else p.verticalSpeed=0;
 p.vx=(p.x-ox)/dt;p.vy=(p.z-oz)/dt;
 return Math.hypot(p.x-ox,p.z-oz);
};
})(globalThis);

/* A visible reach shared by pickups, handles and buttons. A pickup proxy stays
   at the item until contact, then moves into the closing hand. */
(function(g){
 g.XscapeFPReach=function(e,o,kind='press',item=null){
  if(!o)return;
  e.reach={start:e.time,duration:kind==='pickup'?.82:.68,kind,item,target:[o.x,o.y,o.z]};
 };
})(globalThis);
