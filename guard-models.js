/* Shared, indexed, GPU-skinned glTF guards. The supplied GLBs remain unmodified. */
(function(g){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),identity=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function mul(a,b){const r=new Float32Array(16);for(let c=0;c<4;c++)for(let row=0;row<4;row++)r[c*4+row]=a[row]*b[c*4]+a[4+row]*b[c*4+1]+a[8+row]*b[c*4+2]+a[12+row]*b[c*4+3];return r}
function trs(t=[0,0,0],q=[0,0,0,1],s=[1,1,1]){const [x,y,z,w]=q,xx=x*x,yy=y*y,zz=z*z;
 return new Float32Array([(1-2*(yy+zz))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,2*(x*y-z*w)*s[1],(1-2*(xx+zz))*s[1],2*(y*z+x*w)*s[1],0,2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(xx+yy))*s[2],0,...t,1]);
}
const qaxis=(a,k)=>{let q=[0,0,0,Math.cos(a/2)];q[k]=Math.sin(a/2);return q};
function qmul(a,b){const [x,y,z,w]=a,[X,Y,Z,W]=b;return [w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z]}
function point(m,v){return [m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]]}
function interp(a,b,t,quat){const sign=quat&&a.reduce((s,v,i)=>s+v*b[i],0)<0?-1:1;const r=a.map((v,i)=>v+(b[i]*sign-v)*t);if(quat){const n=Math.hypot(...r)||1;return r.map(v=>v/n)}return r}
function parse(buffer){
 const dv=new DataView(buffer);if(dv.getUint32(0,true)!==0x46546c67)throw Error('Invalid character GLB');
 const size=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,size))),start=20+size+8,cache=new Map();
 function access(i){if(cache.has(i))return cache.get(i);const a=j.accessors[i],b=j.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],bytes={5126:4,5125:4,5123:2,5122:2,5121:1,5120:1}[a.componentType],read={5126:'getFloat32',5125:'getUint32',5123:'getUint16',5122:'getInt16',5121:'getUint8',5120:'getInt8'}[a.componentType];
  if(!b||!n||!read||a.sparse)throw Error('Unsupported character accessor');
  const off=start+(b.byteOffset||0)+(a.byteOffset||0),stride=b.byteStride||n*bytes,values=new Float32Array(a.count*n);
  for(let k=0;k<a.count;k++)for(let l=0;l<n;l++){let x=dv[read](off+k*stride+l*bytes,true);if(a.normalized)x=a.componentType===5121?x/255:a.componentType===5123?x/65535:a.componentType===5120?Math.max(-1,x/127):a.componentType===5122?Math.max(-1,x/32767):x;values[k*n+l]=x}
  const out={values,n,count:a.count};cache.set(i,out);return out;
 }
 const nodes=j.nodes,parents=nodes.map(()=>-1);nodes.forEach((v,i)=>(v.children||[]).forEach(c=>parents[c]=i));
 const skins=(j.skins||[]).map(s=>({joints:s.joints,bind:s.inverseBindMatrices===undefined?s.joints.map(identity):s.joints.map((_,i)=>access(s.inverseBindMatrices).values.slice(i*16,i*16+16))}));
 const parts=[];nodes.forEach((node,ni)=>{if(node.mesh===undefined)return;for(const p of j.meshes[node.mesh].primitives){
  if(p.mode!==undefined&&p.mode!==4)continue;const a=p.attributes,positions=access(a.POSITION),normals=access(a.NORMAL),uv=access(a.TEXCOORD_0),joints=a.JOINTS_0===undefined?null:access(a.JOINTS_0),weights=a.WEIGHTS_0===undefined?null:access(a.WEIGHTS_0),v=new Float32Array(positions.count*16);
  for(let i=0;i<positions.count;i++){let o=i*16;v.set(positions.values.subarray(i*3,i*3+3),o);v.set(normals.values.subarray(i*3,i*3+3),o+3);v.set(uv.values.subarray(i*2,i*2+2),o+6);if(joints&&weights){v.set(joints.values.subarray(i*4,i*4+4),o+8);v.set(weights.values.subarray(i*4,i*4+4),o+12)}}
  const mat=j.materials?.[p.material]||{},pbr=mat.pbrMetallicRoughness||{},spec=mat.extensions?.KHR_materials_pbrSpecularGlossiness||{},tex=pbr.baseColorTexture??spec.diffuseTexture;
  parts.push({node:ni,skin:node.skin??-1,vertices:v,indices:p.indices===undefined?Uint32Array.from({length:positions.count},(_,i)=>i):Uint32Array.from(access(p.indices).values),image:tex===undefined?-1:j.textures[tex.index].source,color:pbr.baseColorFactor||spec.diffuseFactor||[1,1,1,1],alpha:mat.alphaMode||'OPAQUE',name:j.meshes[node.mesh].name||''});
 }});
 const anims={};for(const a of j.animations||[]){const channels=a.channels.filter(c=>['translation','rotation','scale'].includes(c.target.path)).map(c=>{const s=a.samplers[c.sampler],input=access(s.input),out=access(s.output);return {node:c.target.node,path:c.target.path,times:input.values,values:out.values,n:out.n,mode:s.interpolation||'LINEAR'}});const duration=Math.max(.001,...channels.map(c=>c.times[c.times.length-1]));anims[a.name]={channels,duration}}
 const images=(j.images||[]).map(im=>{const b=j.bufferViews[im.bufferView];return new Blob([new Uint8Array(buffer,start+(b.byteOffset||0),b.byteLength)],{type:im.mimeType})});
 return {nodes,parents,skins,parts,anims,images};
}
function sample(c,t){const ts=c.times,n=c.n;let lo=0,hi=ts.length-1;if(t>=ts[hi])lo=hi;else while(hi-lo>1){let mid=(lo+hi)>>1;if(ts[mid]<=t)lo=mid;else hi=mid}const end=lo===hi?lo:hi,frac=lo===end||c.mode==='STEP'?0:clamp((t-ts[lo])/(ts[end]-ts[lo]||1),0,1);return interp(Array.from(c.values.subarray(lo*n,lo*n+n)),Array.from(c.values.subarray(end*n,end*n+n)),frac,c.path==='rotation')}
function pose(m,name,t=0,extra=null){
 const anim=m.anims[name],states=m.nodes.map(n=>({translation:n.translation||[0,0,0],rotation:n.rotation||[0,0,0,1],scale:n.scale||[1,1,1]}));
 if(anim)for(const c of anim.channels)states[c.node][c.path]=sample(c,clamp(t,0,anim.duration));
 if(extra)extra(states,m.nodes);
 const globals=[];function visit(i){if(globals[i])return globals[i];const n=m.nodes[i],s=states[i],local=n.matrix?new Float32Array(n.matrix):trs(s.translation,s.rotation,s.scale);return globals[i]=m.parents[i]<0?local:mul(visit(m.parents[i]),local)}
 m.nodes.forEach((_,i)=>visit(i));const bones=m.skins.map(s=>{const a=new Float32Array(s.joints.length*16);s.joints.forEach((n,i)=>a.set(mul(globals[n],s.bind[i]),i*16));return a});return {globals,bones};
}
function posedPoint(part,frame,i){const v=part.vertices,o=i*16,p=v.subarray(o,o+3);if(part.skin<0)return point(frame.globals[part.node],p);let result=[0,0,0],sum=0;for(let k=0;k<4;k++){const w=v[o+12+k];if(w<=0)continue;const j=v[o+8+k]*16,b=point(frame.bones[part.skin].subarray(j,j+16),p);for(let l=0;l<3;l++)result[l]+=w*b[l];sum+=w}return sum?result.map(x=>x/sum):p}
function bounds(m,frame,include=p=>p.skin>=0){let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const p of m.parts.filter(include))for(let i=0;i<p.vertices.length/16;i++){const a=posedPoint(p,frame,i);for(let k=0;k<3;k++){min[k]=Math.min(min[k],a[k]);max[k]=Math.max(max[k],a[k])}}return {min,max}}
const filenames=['scpcb__legacy_mobile_task_force.glb','ww2_prison_guard.glb','police-intro.glb','michael-intro.glb'];
let models=null,promise=null;
function load(){if(!promise)promise=Promise.all(filenames.map(async(name,i)=>{const res=await fetch('assets/models/'+name+(i===3?'?v=9':i===2?'?v=8':''));if(!res.ok)throw Error('Missing '+name);const m=parse(await res.arrayBuffer());m.variant=i;return m}).map(p=>p.catch(err=>{console.warn('Character unavailable:',err);return null}))).then(ms=>models=ms).catch(err=>{console.warn('3D guards unavailable; keeping legacy fallback',err);return null});return promise}
function variant(e,f){if(f.modelVariant!==undefined)return f.modelVariant;if(f.kind==='baton')return 1;return 0}
// Exact source animation clips for the main guard. The baton has one continuous
// authored Scene; use its idle/swing portions and additive leg motion for patrol.
// Two-bone reach in chest space. The left palm follows the very same world
// position as the sliding door grip, including when the officer side-steps.
const vvadd=(a,b)=>a.map((v,i)=>v+b[i]),vvsub=(a,b)=>a.map((v,i)=>v-b[i]),vvmul=(a,k)=>a.map(v=>v*k),vvdot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),vvnorm=a=>vvmul(a,1/(Math.hypot(...a)||1)),vvcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const inversePoint=(m,p)=>{const a=vvsub(p,[m[12],m[13],m[14]]);return [vvdot(a,[m[0],m[1],m[2]]),vvdot(a,[m[4],m[5],m[6]]),vvdot(a,[m[8],m[9],m[10]])]};
function aimQuat(a,b){a=vvnorm(a);b=vvnorm(b);const d=vvdot(a,b);if(d<-.9999)return qaxis(Math.PI,1);const q=[...vvcross(a,b),1+d],n=Math.hypot(...q)||1;return q.map(v=>v/n);}
// Orient a complete palm frame. A single aim vector leaves the roll
// undetermined and can turn the fingers away from the receiver.
function frameRotation(from,across,to,width){
 const swing=aimQuat(from,to),v=point(trs([0,0,0],swing),across),u=vvnorm(to);
 const half=.5*Math.atan2(vvdot(u,vvcross(v,width)),vvdot(v,width));
 return qmul([...vvmul(u,Math.sin(half)),Math.cos(half)],swing);
}
function curlFingers(states,nodes,side,amount,dial,weight){
 const sign=side==='L'?1:-1;
 for(let i=0;i<nodes.length;i++){
  const name=nodes[i].name;
  if(name.startsWith('digit'+side)){
   const finger=+name.at(-2),segment=+name.at(-1),curl=dial&&finger===3?0:amount;
   states[i].rotation=interp(states[i].rotation,qaxis(sign*curl*((dial?[.87,1.26,.78]:[1.16,1.31,.80])[segment]+(2-finger)*.045),2),weight,true);
  }else if(name.startsWith('thumb'+side)){
   const tip=name.endsWith('1');
   states[i].rotation=interp(states[i].rotation,qmul(qaxis(sign*amount*(tip?.28:.47),1),qaxis(amount*(tip?.48:.23),0)),weight,true);
  }
 }
}
function cinematicExtra(m,f){
 return (states,nodes)=>{
  if(m.variant===3){
   const {gaze=0,up=0,brow=0,furrow=0,asym=0,mouth=0,squint=0}=f.expression||{};
   const blink=clamp(f.blink||0,0,1);
   if(f.handTension)curlFingers(states,nodes,'R',.93,false,clamp(f.handTension,0,1));
   for(let i=0;i<nodes.length;i++){
    const name=nodes[i].name,state=states[i],side=name.endsWith('L')?-1:1;
    if(/^lid[LR]$/.test(name))state.scale=[1,(1-.96*blink)*(1-.19*squint),1];
    if(/^lidCover[LR]$/.test(name)){
     state.scale=[1,Math.max(.0001,blink),1];
     state.translation=vvadd(state.translation,[0,(1-blink)*.006,0]);
    }
    if(/^eye[LR]$/.test(name))state.rotation=qmul(qaxis(gaze,1),qaxis(-up,0));
    if(/^brow[LR]$/.test(name)){
     state.translation=vvadd(state.translation,[-side*.0025*furrow,.005*brow-.002*furrow+side*.002*asym,0]);
     state.rotation=qaxis(side*(.21*furrow-.055*brow),2);
    }
    if(/^lipCorner[LR]$/.test(name))state.translation=vvadd(state.translation,[side*.0015*mouth,.0034*mouth,0]);
    if(f.speech>0&&name==='jaw')state.rotation=qaxis(clamp(f.speech,0,1)*.067,0);
   }
  }
  if(m.variant<2)return;
  if(f.blendFrom){
   const {clip,time,weight}=f.blendFrom;
   for(const c of m.anims[clip].channels){
    const value=states[c.node][c.path];
    states[c.node][c.path]=interp(value,sample(c,time),weight,c.path==='rotation');
   }
  }
  if(f.shoulderLift){
   const upper=states[nodes.findIndex(n=>n.name==='upperarmL')];
   upper.translation=vvadd(upper.translation,[-.26*f.shoulderLift,f.shoulderLift,-.49*f.shoulderLift]);
  }
  if(f.turn)for(const [name,angles] of Object.entries(f.turn)){
   const j=nodes.findIndex(n=>n.name===name);
   if(j>=0)for(let k=0;k<3;k++)if(angles[k])states[j].rotation=qmul(states[j].rotation,qaxis(angles[k],k));
  }
  const grips=f.grips||(f.grip&&f.gripWeight>0?{L:{point:f.grip,weight:f.gripWeight}}:null);if(!grips)return;
  const byName=n=>nodes.findIndex(a=>a.name===n),ch=byName('chest');
  const world=i=>{const t=states[i],local=trs(t.translation,t.rotation,t.scale);return m.parents[i]<0?local:mul(world(m.parents[i]),local)};
  const yaw=Math.PI-(f.face||0),actor=trs([f.x,f.y+.018,f.z],qaxis(yaw,1));
  for(const [side,grip] of Object.entries(grips)){
   if(!(grip.weight>0)||!grip.point||ch<0)continue;
   const upper=byName('upperarm'+side),fore=byName('forearm'+side),hand=byName('hand'+side);if([upper,fore,hand].some(i=>i<0))continue;
   const chest=mul(actor,world(ch)),goal=inversePoint(chest,grip.point);
   const S=states[upper].translation,A=states[fore].translation,B=states[hand].translation,L1=Math.hypot(...A),L2=Math.hypot(...B),dir=vvnorm(vvsub(goal,S)),palm=m.variant===2?.078:.073;
   let wrist=vvsub(goal,vvmul(dir,palm)),u,v;
   const relative=(mat,vec)=>vvnorm(inversePoint(mat,vvadd(vec,Array.from(mat.slice(12,15)))));
   if(grip.along){
    u=relative(chest,grip.along);v=relative(chest,grip.across);
    const normal=vvmul(vvcross(v,u),side==='L'?1:-1),[length,width,depth]=grip.offset;
    wrist=vvsub(goal,vvadd(vvmul(u,length),vvadd(vvmul(v,width),vvmul(normal,depth))));
    curlFingers(states,nodes,side,grip.curl||0,grip.dial,clamp(grip.weight,0,1));
    if(grip.squeeze)states[hand].scale=[1,1,1-.115*grip.squeeze];
   }
   const d=clamp(Math.hypot(...vvsub(wrist,S)),.04,L1+L2-.002),axis=vvnorm(vvsub(wrist,S)),along=(L1*L1-L2*L2+d*d)/(2*d),height=Math.sqrt(Math.max(0,L1*L1-along*along));
   const down=grip.pole||[0,-1,0],pole=vvnorm(vvsub(down,vvmul(axis,vvdot(down,axis)))),el=vvadd(S,vvadd(vvmul(axis,along),vvmul(pole,height))),end=vvadd(S,vvmul(axis,d));
   const uq=aimQuat(A,vvsub(el,S)),um=trs(S,uq),fq=aimQuat(B,inversePoint(um,end).map((v,i)=>v-A[i])),fm=mul(um,trs(A,fq)),axisOfHand=m.variant===2?[side==='L'?-1:1,0,0]:vvnorm(B),w=clamp(grip.weight,0,1);
   const hq=u?frameRotation([side==='L'?-.35:.35,-.937,0],[0,0,1],relative(fm,u),relative(fm,v)):aimQuat(axisOfHand,vvsub(inversePoint(fm,goal),B));
   states[upper].rotation=interp(states[upper].rotation,uq,w,true);states[fore].rotation=interp(states[fore].rotation,fq,w,true);states[hand].rotation=interp(states[hand].rotation,hq,w,true);
  }
 };
}
// The baton asset uses centimetres and rotated local bone axes. Plant
// each boot in model space instead of swinging the legs around local Z.
function batonPatrol(m,cycle){
 return (states,nodes)=>{
  const id=name=>nodes.findIndex(n=>n.name.startsWith(name));
  const world=i=>{const s=states[i],mat=nodes[i].matrix||trs(s.translation,s.rotation,s.scale);return m.parents[i]<0?mat:mul(world(m.parents[i]),mat)};
  const pos=i=>Array.from(world(i).slice(12,15));
  const local=(i,dir)=>{const a=world(m.parents[i]);return [0,4,8].map(j=>vvdot(dir,a.slice(j,j+3))/vvdot(a.slice(j,j+3),a.slice(j,j+3)))};
  function aim(i,j,dir){
   const q=aimQuat(local(i,vvsub(pos(j),pos(i))),local(i,dir));
   states[i].rotation=qmul(q,states[i].rotation);
  }
  const phase=cycle*Math.PI*2,p=id('pelvis_'),sp=id('spine_01_');
  states[p].translation=vvadd(states[p].translation,local(p,[.032*Math.sin(phase)-.026,.018-.024*Math.cos(2*phase),0]));
  const axis=vvnorm(local(sp,[0,1,0])),twist=.067*Math.cos(phase);
  states[sp].rotation=qmul([...vvmul(axis,Math.sin(twist)),Math.cos(twist)],states[sp].rotation);
  for(const [side,sign] of [['l',1],['r',-1]]){
   const thigh=id('thigh_'+side+'_0'),knee=id('calf_'+side+'_0'),foot=id('foot_'+side+'_0');
   const u=(cycle+(sign<0?.5:0))%1,v=clamp(2*u-1,0,1),lift=Math.sin(Math.PI*v);
   const ankle=[.024+sign*.118,.109+.126*lift,1.14*(.25-u+v*v*(3-2*v))];
   const hip=pos(thigh),to=vvsub(ankle,hip),line=vvnorm(to);
   const a=Math.hypot(...vvsub(pos(knee),hip)),b=Math.hypot(...vvsub(pos(foot),pos(knee))),d=clamp(Math.hypot(...to),.1,a+b-.001);
   const along=(a*a-b*b+d*d)/(2*d),pole=[sign*.13,0,1],bend=vvnorm(vvsub(pole,vvmul(line,vvdot(line,pole))));
   const shin=vvadd(vvmul(line,along),vvmul(bend,Math.sqrt(Math.max(0,a*a-along*along))));
   const original=world(foot),basis=k=>Array.from(original.slice(k,k+3));
   aim(thigh,knee,shin);aim(knee,foot,vvsub(to,shin));
   const pitch=trs([0,0,0],qaxis(.38*lift-.09*Math.cos(2*Math.PI*u),0));
   states[foot].rotation=frameRotation([1,0,0],[0,1,0],local(foot,point(pitch,basis(0))),local(foot,point(pitch,basis(4))));
  }
  // The baton stays up on his right shoulder. Free arm counters the stride.
  const arm=id('upperarm_l_0'),el=id('lowerarm_l_0'),hand=id('hand_l_0');
  aim(arm,el,[.16,-1,-.38*Math.cos(phase)]);
  aim(el,hand,[-.17,-1,.32-.51*Math.cos(phase)]);
 };
}
function rifleCapture(m,e,f){
 const progress=f.wind?1-clamp((f.wind-e.time)/.48,0,1):clamp((f.recover-e.time)/.40,0,1);
 const wind=!!f.wind,blend=progress<.65?progress/.65:(progress-.65)/.35;
 const twist=wind?(progress<.65?-.58*blend:-.58+1.10*blend):.52*progress,lean=wind?(progress<.65?-.16*blend:-.16+.54*blend):.38*progress;
 return (states,nodes)=>{
  const j=nodes.findIndex(n=>n.name==='Bone_001_09');if(j<0)return;
  const world=i=>{const t=states[i],local=nodes[i].matrix||trs(t.translation,t.rotation,t.scale);return m.parents[i]<0?local:mul(world(m.parents[i]),local);};
  const par=world(m.parents[j]),origin=Array.from(par.slice(12,15));
  const localAxis=v=>vvnorm(inversePoint(par,vvadd(origin,v)));
  const rot=(v,a)=>{const u=localAxis(v);return [...vvmul(u,Math.sin(a/2)),Math.cos(a/2)]};
  states[j].rotation=qmul(qmul(rot([0,1,0],twist),rot([1,0,0],lean)),states[j].rotation);
 };
}
function motion(m,e,f){
 const v=m.variant??0,age=e.time-(f.hitAt??-10),dead=f.hp<=0,walk=!dead&&(f.moving||f.entering),attack=!dead&&(!!f.wind||f.recover>e.time),phase=f.phase||0;
 let clip,time,extra=null;
 // Different legacy sprite sheets used different frames per metre.
 const rate=e.lockdown?4.8:e.service?(e.serviceGuard===f?5:6):e.level?.type==='stairs3d'?7.9:5;
 const stride=(v===1?1.14:f.kind==='ranged'?1.03:1.13)*(f.scale||1)*(f.row===1?1.063:1);
 const cycle=((phase/(rate*stride))%1+1)%1;
 if(v===0){
  clip=f.kind==='ranged'?(attack?'Fire Idle':walk?(f.aiming?'Fire Walk':'Walk'):f.aiming?'Fire Idle':'Idle'):(attack?'Idle':walk?(f.speed>1.8||e.level?.type==='stairs3d'?'Walk':'Calm Walk'):'Calm Idle');
  const duration=m.anims[clip]?.duration||1;time=walk&&!attack?cycle*duration:attack?.16:((e.time+(f.uniform||0)*.37)%duration+duration)%duration;if(attack&&f.kind==='ranged'&&!e.fireAuthorized)extra=rifleCapture(m,e,f);if(e.fireAuthorized&&f.kind==='ranged'&&e.time-f.firedAt<.27){time=clamp((e.time-f.firedAt)*2,0,duration);}
 }else if(v===1){
  clip='Scene';time=attack?(f.wind?2.45+(1-clamp((f.wind-e.time)/.55,0,1))*.65:3.1+(1-clamp((f.recover-e.time)/.35,0,1))*.75):((e.time%1.85+1.85)%1.85);
  if(walk&&!attack){time=.18;extra=batonPatrol(m,cycle);}
 }else{
  clip=f.clip||(walk?'Walk':'Idle');const length=m.anims[clip]?.duration||1;time=f.clipTime!==undefined?clamp(f.clipTime,0,length):walk?(phase/6%1+1)%1*length:(e.time%length+length)%length;
  if(f.blink>0||f.gripWeight>0||f.speech>0||f.grips||f.turn||f.expression||f.blendFrom)extra=cinematicExtra(m,f);
 }
 return {clip,time:dead?0:time,extra,dead,age,attack};
}
function actorMatrix(m,e,f,move){
 const v=m.variant??0,sourceHeight=[2.81,1.74,1.85,1.78][v]||1.8,height=v>=2?sourceHeight:(f.row===1?1.86:1.75),scale=height/sourceHeight*(f.scale||1);
 const age=move.age,fall=move.dead?clamp((e.time-(f.downAt??e.time))/.48,0,1):0,hit=!move.dead&&age>=0&&age<.36?Math.sin(age/.36*Math.PI)*.18:0;
 const strike=v===0&&move.attack?(f.wind?-.07*(1-clamp((f.wind-e.time)/.55,0,1)):.23*Math.sin(clamp((f.recover-e.time)/.4,0,1)*Math.PI)):0;
 const swing=0;
 const yaw=Math.PI-(f.face||0)+swing,tilt=-fall*Math.PI/2+hit-strike;
 const center=[f.x,f.y+.018+Math.sin(fall*Math.PI/2)*.13,f.z];
 return trs(center,qmul(qaxis(yaw,1),qaxis(tilt,0)),[scale,scale,scale]);
}
// The supplied baton is a separate, unskinned mesh. Once thrown/dropped,
// the world pickup owns the weapon; do not draw that mesh on the actor.
function visiblePart(m,f,p){return !(m.variant===1&&f.batonDropped&&p.name==='Mace_Baton_0');}
function renderer(gl,only=null){
 const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const prog=gl.createProgram();
 gl.attachShader(prog,compile(gl.VERTEX_SHADER,`#version 300 es
 precision highp float;layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 uv;layout(location=3) in vec4 j;layout(location=4) in vec4 w;
 uniform mat4 vp,actor,node;uniform highp sampler2D bones;uniform bool skinned;
 out vec2 texcoord;out vec3 world,normal;
 mat4 bone(int i){return mat4(texelFetch(bones,ivec2(0,i),0),texelFetch(bones,ivec2(1,i),0),texelFetch(bones,ivec2(2,i),0),texelFetch(bones,ivec2(3,i),0));}
 void main(){mat4 b=node;if(skinned){float weightSum=dot(w,vec4(1.));if(weightSum>.0001)b=(bone(int(j.x))*w.x+bone(int(j.y))*w.y+bone(int(j.z))*w.z+bone(int(j.w))*w.w)/weightSum;}
 mat4 model=actor*b;vec4 q=model*vec4(p,1.);world=q.xyz;normal=normalize(mat3(model)*n);texcoord=uv;gl_Position=vp*q;}`));
 gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;in vec2 texcoord;in vec3 world,normal;uniform sampler2D colorTex;uniform vec4 color,mode;uniform vec3 eye,aim;uniform vec3 uniformTint;uniform float hurt,alphaCut;out vec4 frag;
 void main(){vec4 c=texture(colorTex,texcoord)*color;if(c.a<alphaCut)discard;
 vec3 n=normalize(normal);float diff=.63+.42*max(0.,dot(n,normalize(vec3(-.4,.85,-.37))))+.1*abs(n.z);
 vec3 delta=world-eye;float d=length(delta);vec3 tint=mode.x>.5?vec3(.29,.40,.56):vec3(.96,.99,1.0);float beam=smoothstep(.86,.97,dot(normalize(delta),aim))/(1.+.037*d*d);
 tint+=mode.y*vec3(1.45,1.35,1.16)*beam;if(mode.x>.5&&d<1.6)tint=max(tint,vec3(.57,.60,.68));tint+=mode.z*vec3(.22,.015,.01);
 vec3 base=c.rgb; if(base.b>base.r*1.08&&base.b>base.g*.91)base*=uniformTint;
 vec3 rgb=mix(base*diff*tint,vec3(.10,.14,.19),min(.32,d*.012)*mode.w);rgb=mix(rgb,rgb*vec3(1.35,.8,.62)+vec3(.08,.02,0.),hurt);
 frag=vec4(rgb,1.);}`));
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 const u=Object.fromEntries(['vp','actor','node','bones','skinned','colorTex','color','mode','eye','aim','uniformTint','hurt','alphaCut'].map(n=>[n,gl.getUniformLocation(prog,n)]));
 gl.useProgram(prog);gl.uniform1i(u.bones,9);gl.uniform1i(u.colorTex,10);
 const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,4,64,0,gl.RGBA,gl.FLOAT,null);
 const white=gl.createTexture();gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,white);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 let gpu=[],loading=false,boneRows=64;
 async function upload(m){
  if(!m)return null;const images=new Map();const needed=[...new Set(m.parts.map(p=>p.image).filter(i=>i>=0))];
  for(const i of needed){let bitmap;if(typeof createImageBitmap==='function')bitmap=await createImageBitmap(m.images[i]);else bitmap=await new Promise((ok,no)=>{const im=new Image(),url=URL.createObjectURL(m.images[i]);im.onload=()=>{URL.revokeObjectURL(url);ok(im)};im.onerror=no;im.src=url});
   const max=Math.min(1536,gl.getParameter(gl.MAX_TEXTURE_SIZE)),ratio=Math.min(1,max/Math.max(bitmap.width,bitmap.height));let source=bitmap;if(ratio<1){source=document.createElement('canvas');source.width=Math.round(bitmap.width*ratio);source.height=Math.round(bitmap.height*ratio);source.getContext('2d').drawImage(bitmap,0,0,source.width,source.height)}
   const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);images.set(i,tex);bitmap.close?.();
  }
  const parts=m.parts.map(p=>{const vao=gl.createVertexArray();gl.bindVertexArray(vao);const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,p.vertices,gl.STATIC_DRAW);for(const [i,n,offset] of [[0,3,0],[1,3,12],[2,2,24],[3,4,32],[4,4,48]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,64,offset)}const ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,p.indices,gl.STATIC_DRAW);return {...p,vao,tex:images.get(p.image)||white,count:p.indices.length}});
  gl.bindVertexArray(null);return {m,parts};
 }
 function prepare(){if(loading)return;loading=true;load().then(ms=>{if(!ms)return;ms.forEach((m,i)=>{if(only!==null&&i!==only)return;upload(m).then(a=>{gpu[i]=a}).catch(err=>console.warn('Character upload failed',err))})})}
 prepare();
 function ready(e,f){return !!gpu[variant(e,f)]}
 const patrols=new WeakMap();
 function patrolFrame(m,e,f,move){
  const walk=!!(f.moving||f.entering),last=patrols.get(f);
  const old=last&&last.walk!==walk?{move:last.move,start:e.time}:last?.old;
  const blend=old?clamp((e.time-old.start)/.16,0,1):1;
  patrols.set(f,{move,walk,old:blend<1?old:null});
  if(!old||blend>=1)return null;
  let previous;
  pose(m,old.move.clip,old.move.time,(states,nodes)=>{old.move.extra?.(states,nodes);previous=states});
  return pose(m,move.clip,move.time,(states,nodes)=>{
   move.extra?.(states,nodes);
   for(let i=0;i<states.length;i++)for(const key of ['translation','rotation'])
    states[i][key]=interp(previous[i][key],states[i][key],blend*blend*(3-2*blend),key==='rotation');
  });
 }
 function draw(e,f,vp,eye,aim){
  const res=gpu[variant(e,f)];if(!res)return false;const m=res.m,move=motion(m,e,f),a=actorMatrix(m,e,f,move);
  let frame;
  if(m.variant<2&&!move.attack&&!move.dead)frame=patrolFrame(m,e,f,move);
  else patrols.delete(f);
  if(!frame&&move.extra)frame=pose(m,move.clip,move.time,move.extra);else if(!frame){const cache=m.poseCache||(m.poseCache=new Map()),time=Math.round(move.time*30)/30,key=move.clip+':'+time;frame=cache.get(key);if(!frame){frame=pose(m,move.clip,time);if(cache.size>240)cache.delete(cache.keys().next().value);cache.set(key,frame)}}
  gl.useProgram(prog);gl.uniformMatrix4fv(u.vp,false,vp);gl.uniformMatrix4fv(u.actor,false,a);gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.aim,aim);gl.uniform4f(u.mode,e.dark?1:0,e.on?1:0,e.blackoutFlash>e.time?1:0,1);gl.uniform3fv(u.uniformTint,[[1,1,1],[.89,1.09,.92],[1.12,1.03,.86],[.87,.94,1.14]][(f.uniform||0)%4]);gl.uniform1f(u.hurt,!move.dead&&move.age>=0&&move.age<.2?1-move.age/.2:0);
  let skin=-2;for(const p of res.parts){
   if(!visiblePart(m,f,p))continue;
   if(/^eyelid (cover|crease) /.test(p.name)&&!(f.blink>.06))continue;
   if(p.skin!==skin){skin=p.skin;gl.uniform1i(u.skinned,skin>=0?1:0);if(skin>=0){const data=frame.bones[skin],rows=data.length/16;gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,texture);if(rows>boneRows){boneRows=rows;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,4,boneRows,0,gl.RGBA,gl.FLOAT,null)}gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,4,rows,gl.RGBA,gl.FLOAT,data)}}
   gl.uniformMatrix4fv(u.node,false,frame.globals[p.node]);gl.uniform4fv(u.color,p.color);gl.uniform1f(u.alphaCut,p.alpha==='OPAQUE'?0.0:.32);gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,p.tex);gl.bindVertexArray(p.vao);gl.drawElements(gl.TRIANGLES,p.count,gl.UNSIGNED_INT,0)
  }
  gl.bindVertexArray(null);return true;
 }
 return {draw,ready};
}
let card=null;
function officeCard(v,e,x,y,h,moving=false,face=Math.PI){
 if(!models?.[0])return false;
 if(!card){const c=document.createElement('canvas');c.width=256;c.height=384;const gl=c.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl)return false;card={c,gl,r:renderer(gl,0)}}
 const f={x:0,y:0,z:0,face,row:0,hp:1,scale:1,phase:e.sceneTime*5,moving,hitAt:-10,entered:true};if(!card.r.ready(e,f))return false;
 const {gl,c,r}=card;gl.viewport(0,0,c.width,c.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const vp=new Float32Array([1.54,0,0,0,0,1.03,0,0,0,0,-.2,0,0,-.90,0,1]);
 r.draw({...e,dark:false,on:false},f,vp,[0,1.2,5],[0,0,-1]);v.c.drawImage(c,x-h*.37,y-h*1.055,h*.74,h*1.11);return true;
}
g.XscapeGuardModels={parse,pose,bounds,point,mul,trs,qaxis,qmul,posedPoint,load,variant,motion,actorMatrix,visiblePart,renderer,officeCard,get models(){return models}};
})(typeof globalThis!=='undefined'?globalThis:window);
