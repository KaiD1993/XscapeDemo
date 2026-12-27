/* A fictional five-floor action chapter. Simulation and actual 3D geometry share the same dimensions. */
(function(g){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),H=3.2,HALF=1.6,STEP=.16,TAU=Math.PI*2;
const idx=g.XSCAPE_LEVELS.findIndex(l=>l.theme==='roof');
const level={title:'STAIRWELL',setting:'PRISON / ROOF ACCESS',type:'stairs3d',theme:'prison',costume:'prison',music:'stairwell',need:0,cdGoal:0,canFight:true,solids:[],pickups:[],fighters:[],goal:'Fight your way through five floors and open the roof access.',tip:'WASD: move. SHIFT: run. Click for mouse look or drag to look. X / mouse: attack. 1 fists, 2 baton, 3 blaster; TAB switches. V: toggle aim assist. C: kick. E: unlock. Floor 2: collect the rapid blaster and pulse cells by walking over them.'};
g.XSCAPE_LEVELS.splice(idx,0,level);
for(const m of g.XSCAPE_MASTERS)if(m.level>=idx)m.level++;
const surfaces=[],covers=[],staticBoxes=[],rails=[],signs=[],walls=[],portals=[];
const box=(x,y,z,w,h,d,color,mat=0)=>({x,y,z,w,h,d,color,mat});
function slab(x0,x1,z0,z1,y){surfaces.push({x0,x1,z0,z1,y});staticBoxes.push(box(x0,y-.20,z0,x1-x0,.20,z1-z0,[.48,.49,.50],1));}
function cover(x,y,z,w,d){const b=box(x,y,z,w,1.12,d,[.43,.46,.49],1);staticBoxes.push(b);covers.push(b);}
function wall(x,y,z,w,h,d,col=[.52,.55,.55]){const b=box(x,y,z,w,h,d,col,1);staticBoxes.push(b);walls.push(b);return b}
function detail(x,y,z,w,h,d,c,mat=2){staticBoxes.push(box(x,y,z,w,h,d,c,mat));}
function rail(a,b){
 rails.push([a,b]);
 const count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.92));
 for(let i=0;i<=count;i++){const t=i/count,p=a.map((v,j)=>v+(b[j]-v)*t);detail(p[0]-.035,p[1],p[2]-.035,.07,1.02,.07,[.26,.34,.39]);}
}
const themes=[[.35,.54,.56],[.28,.49,.40],[.55,.48,.32],[.36,.45,.60],[.52,.35,.34]];
const labels=[];
for(let f=0;f<5;f++){
 const y=f*H,tone=themes[f];
 slab(-5.0,5.0,2.4,8.85,y);
 // Room-sized landings with two genuine side rooms: full-height walls, lintels,
 // openable leaves and actual traversable floors behind each door.
 wall(-3.82,y,-5.35,.17,H,7.77);wall(3.65,y,-5.35,.17,H,7.77);
 wall(-3.82,y,-5.35,7.64,H,.17);
 wall(-5.18,y,2.22,1.53,H,.18);wall(3.65,y,2.22,1.53,H,.18);
 for(const side of [-1,1]){
  const x=side<0?-5.18:5.0,z=side<0?4.12:6.25,lo=z-.84,hi=z+.84;
  for(const [start,end] of [[2.4,lo],[hi,8.85]]){
   wall(x,y,start,.18,1.12,end-start,tone);wall(x,y+1.12,start,.18,H-1.12,end-start,[.70,.69,.64]);
   detail(side<0?x+.185:x-.025,y+1.075,start,.025,.075,end-start,[.19,.25,.26]);
  }
  wall(x,y+2.35,lo,.18,H-2.35,1.68,[.70,.69,.64]);
  const a=side<0?-7.65:5.0,b=side<0?-5.0:7.65;
  slab(a,b,lo-.74,hi+.74,y);
  wall(a,y,lo-.91,b-a,H,.17);wall(a,y,hi+.74,b-a,H,.17);
  wall(side<0?a-.17:b,y,lo-.91,.17,H,3.50);
  detail(x-.04,y,lo-.08,.26,2.42,.09,[.25,.31,.34]);detail(x-.04,y,hi,.26,2.42,.09,[.25,.31,.34]);
  detail(x-.04,y+2.35,lo-.08,.26,.09,1.85,[.25,.31,.34]);
  detail(x-.04,y+2.54,z-.34,.26,.12,.68,[.74,.81,.82],3);
  detail(a+.25,y+2.87,lo-.25,b-a-.50,.08,.28,[.78,.85,.8],3);
  portals.push({f,side,x,z,lo,hi,spawnX:side*6.92});
  labels.push({type:1+(f+side+1)%5,origin:[side<0?x+.205:x-.025,y+2.67,z],right:[0,0,side],w:1.55,h:.29});
  // Equipment is placed around the edges so the doorway and walking route stay open.
  const lx=side<0?a+.15:b-.65;
  detail(lx,y,hi+.09,.49,1.95,.49,[.34,.40,.42]);
  detail(lx+.02,y+1.02,hi+.075,.45,.045,.02,[.60,.63,.61]);
  for(let i=0;i<5;i++)detail(lx+.10,y+1.65+i*.044,hi+.065,.27,.018,.025,[.14,.20,.22]);
  // Pipework and recessed ventilation grilles distinguish the service rooms.
  detail(side<0?a+.06:b-.13,y+1.6,lo-.59,.07,.45,.77,[.20,.26,.28]);
  for(let i=0;i<5;i++)detail(side<0?a+.135:b-.20,y+1.65+i*.075,lo-.53,.035,.025,.66,[.54,.6,.6]);
 }
 if(f===4){wall(-5.18,y,8.85,4.08,H,.18,tone);wall(1.1,y,8.85,4.08,H,.18,tone);wall(-1.1,y+2.44,8.85,2.20,H-2.44,.18,tone);}
 else if(f!==3){wall(-5.18,y,8.85,10.36,1.12,.18,tone);wall(-5.18,y+1.12,8.85,10.36,H-1.12,.18,[.70,.69,.64]);}
 // Painted wall rails, physical signage and safety plates along the entrance.
 labels.push({type:13,origin:[-4.977,y+2.03,7.23],right:[0,0,-1],w:2.55,h:.48});
 labels.push({type:6+f,origin:[f===4?3.12:0,y+2.15,8.815],right:[-1,0,0],w:2.45,h:.66});
 if(f<4)labels.push({type:11,origin:[-2.2,y+2.22,2.44],right:[1,0,0],w:1.8,h:.38});
 else labels.push({type:12,origin:[0,y+2.72,8.71],right:[-1,0,0],w:1.78,h:.34});
 if(f===0){detail(-3.65,y-.20,-5.18,7.3,.20,7.58,[.46,.48,.48],1);
  // Wall-mounted PA speaker, with visible grille, only on the entry landing.
  detail(-1.92,2.38,8.67,.68,.39,.175,[.22,.25,.27],2);detail(-1.87,2.415,8.645,.58,.32,.035,[.075,.09,.10],2);
  for(let i=0;i<7;i++)detail(-1.844,2.43+i*.043,8.618,.52,.014,.025,[.31,.34,.36],2);
  detail(-1.33,2.705,8.62,.032,.025,.02,[.8,.22,.11],3);
 }
 detail(-5.0,y+H-.14,2.40,10,.14,6.45,[.38,.42,.43],1);
 // Low painted cover is offset from the stair entrance and leaves two routes.
 if(f>0){cover(-.6,y,5.0,1.20,.62);detail(-.65,y+1.12,4.95,1.30,.075,.72,[.28,.34,.36]);}
 // Surface-mounted utility cabinet, red emergency beacon and cable boxes.
 const cx=f%2===0?-3.97:3.47;
 if(f<4){
  detail(cx,y+.72,8.48,.57,1.08,.29,[.24,.32,.34]);
  detail(cx+.04,y+1.43,8.43,.49,.28,.05,[.13,.20,.22],0);
  for(let i=0;i<4;i++)detail(cx+.09+i*.11,y+1.52,8.395,.044,.049,.035,i===0?[.25,.78,.50]:[.70,.31,.16],3);
  detail(cx+.14,y+1.07,8.41,.27,.12,.04,[.73,.65,.31]);
 }
 detail(-4.65,y+2.65,8.53,.24,.14,.24,[.19,.25,.27]);
 detail(-4.60,y+2.79,8.58,.14,.09,.15,[.72,.22,.13],3);
 if(f>=2)cover(2.90,y,7.38,.70,.65);
 // Architectural dado, conduit, lamps, floor strips and stair-edge protection.
 for(const side of [-1,1]){
  const sx=side<0?-3.65:3.60;
  detail(sx,y+.12,-5.17,.055,.16,7.58,[.22,.29,.30]);
  detail(sx,y+1.18,-5.17,.055,.18,7.58,tone,0);
  detail(sx,y+2.76,-5.07,.063,.07,7.48,[.27,.31,.33]);
  detail(side<0?-4.94:4.89,y+2.75,2.65,.055,.08,5.93,[.30,.34,.36]);
 }
 for(const zz of [3.65,7.48]){
  detail(-1.72,y+2.91,zz,3.44,.11,.29,[.24,.29,.31]);
  detail(-1.53,y+2.885,zz+.05,3.06,.035,.19,[.98,.93,.79],3);
 }
 detail(-4.96,y+.07,3.0,.07,1.04,.55,[.26,.32,.34]);detail(4.89,y+.07,8.13,.08,1.04,.52,[.22,.30,.34]);
 for(let j=0;j<4;j++)detail(-4.87,y+.23+j*.17,3.09,.025,.05,.35,[.53,.61,.62]);
 // Safety strip and floor numbers are attached to the real walls.
 if(f===3){for(const [x,w] of [[-4.97,1.58],[-1.60,3.2],[3.39,1.58]])detail(x,y+1.07,8.80,w,.08,.045,[.22,.29,.30],0)}
 else if(f<4)detail(-4.97,y+1.07,8.80,9.94,.08,.045,[.22,.29,.30],0);
 signs.push({f,y:y+1.92,z:8.69,x:f===3?-4.54:2.45});
 rail([-.62,y,2.4],[.62,y,2.4]);
 if(f===4){
  // The final incoming flight remains an open stairwell. A full slab here
  // used to cut through the player's head and hide the stairs underneath.
  wall(-3.65,y,2.22,4.27,H,.18,tone);
  detail(-3.65,y+H-.15,-5.18,7.3,.15,7.58,[.32,.36,.4],1);break;
 }
 slab(-3.65,3.65,-5.18,-2.4,y+HALF);
 for(let i=0;i<10;i++){
  slab(-3.65,-.62,2.4-(i+1)*.48,2.4-i*.48,y+(i+1)*STEP);
  slab(.62,3.65,-2.4+i*.48,-2.4+(i+1)*.48,y+HALF+(i+1)*STEP);
 }
 rail([-.62,y,2.4],[-.62,y+HALF,-2.4]);rail([.62,y+HALF,-2.4],[.62,y+H,2.4]);rail([-.62,y+HALF,-2.4],[.62,y+HALF,-2.4]);
}
const inRect=(x,z,b,r=0)=>x>=b.x-r&&x<=b.x+b.w+r&&z>=b.z-r&&z<=b.z+b.d+r;
// Fourth-floor annex. +Z leads away from the landing; both doors share its collision plane.
const Y=3*H,walnut=[.34,.15,.075],brass=[.91,.65,.29],ink=[.065,.077,.089],paper=[.94,.86,.68];
// Centre of the front glass, relative to the office floor.
const surveillanceLens=[4.12,2.42,13.03];
function annex(){
 slab(-5,5,8.85,17,Y);
 for(const [x,w] of [[-5.18,1.88],[-1.7,3.4],[3.3,1.88]])wall(x,Y,8.85,w,H,.18,walnut);
 for(const x of [-2.5,2.5]){
  wall(x-.8,Y+2.35,8.85,1.6,.85,.18,walnut);
  for(const a of [-.84,.76])detail(x+a,Y,8.78,.08,2.4,.32,brass);
  for(const dir of [-1,1])labels.push({type:x<0?14:15,origin:[x,Y+2.64,dir<0?8.78:9.1],right:[dir,0,0],w:2.16,h:.44});
 }
 const put=(x,y,z,w,h,d,c,m=0)=>detail(x,Y+y,z,w,h,d,c,m);
 const solid=(x,y,z,w,h,d,c)=>{put(x,y,z,w,h,d,c);covers.push(box(x,Y+y,z,w,h,d,c))};
 wall(-5.18,Y,9,.18,H,8,walnut);wall(5,Y,9,.18,H,8,walnut);wall(-5,Y,17,10,H,.18,ink);
 put(-5,3.09,9,10,.11,8,[.83,.72,.56]);put(-5,0,9,10,.012,8,walnut);
 for(let i=0;i<20;i++)put(-5+i*.5,.012,9,.49,.005,8,[.30+i%3*.033,.15,.08]);
 put(-3.7,.023,9.7,7.4,.007,6.35,paper,8);
 for(const x of [-4.99,4.92]){
  put(x,0,9,.07,3,8,paper,10);
  for(const y of [.11,2.93])put(x-.01,y,9,.09,.045,8,brass);
 }
 put(-5,.61,16.96,10,2.35,.03,paper,7);
 put(-5,.55,16.61,10,.07,.39,walnut);
 put(-5,0,16.91,10,.55,.09,walnut);
 for(let x=-4.95;x<5;x+=1.65)put(x,.6,16.8,.075,2.4,.09,brass);
 for(const y of [.61,2.24,2.91])put(-5,y,16.8,10,.065,.09,brass);
 for(const x of [-4.96,-1.77,1.53,4.62])for(let i=0;i<5;i++)put(x+i*.067,.04,16.57+i%2*.06,.075,3,.17,[.31+i%2*.12,.046,.069],4);
 // Shelves, leather bindings, framed certificates
 for(const x of [-4.96,4.54]){
  solid(x,0,10.4,.42,2.83,3,walnut);
  put(x-.012,.1,10.4,.444,2.68,3,paper,9);
  for(const y of [.05,2.78])put(x-.05,y,10.35,.52,.085,3.10,walnut);
  for(const z of [10.39,13.34])put(x-.04,.08,z,.5,2.73,.071,walnut);
 }
 // Gilded mouldings, recessed portrait and picture light
 const frame=(x,w,h,c)=>{
  for(const a of [-1,1]){
   put(x,1.76-h/2,14.95+a*w/2-.021,.043,h,.042,c);
   put(x,1.76+a*h/2-.021,14.95-w/2,.043,.042,w,c);
  }
 };
 put(-4.91,.79,14.18,.083,1.94,1.54,walnut);
 put(-4.82,.91,14.3,.014,1.7,1.30,paper,11);
 for(let i=0;i<5;i++)frame(-4.806+[0,.026,.008,.03,0][i],1.3+i*.062,1.7+i*.062,[brass,[.53,.29,.07],[.97,.69,.23],[1,.87,.49],[.59,.34,.09]][i]);
 put(-4.91,2.84,14.92,.34,.042,.06,brass);
 put(-4.62,2.78,14.51,.115,.1,.88,brass);put(-4.61,2.765,14.53,.096,.018,.84,[1,.91,.69],3);
 for(const x of [-2.5,0,2.5])for(const z of [11,14.7]){
  put(x-.34,3,z-.34,.68,.09,.68,brass);put(x-.27,2.98,z-.27,.54,.025,.54,[1,.87,.61],3);
 }
 // Desk, drawer, telephone, computer, banker's lamp
 solid(-1.65,0,13.4,3.3,.81,1.23,walnut);
 put(-1.72,.81,13.34,3.44,.034,1.36,brass);put(-1.74,.844,13.32,3.48,.065,1.4,walnut);
 for(const x of [-1.53,-.42,.69]){
  put(x,.18,13.36,.84,.52,.04,[.23,.085,.04]);put(x+.32,.53,13.32,.2,.04,.05,brass);
 }
 put(-.42,.91,13.41,.84,.01,.58,[.063,.15,.13]);
 // CRT with bevelled housing, vents, inset glass and keyboard
 put(.87,.91,14.14,.49,.09,.36,[.42,.39,.33]);
 put(.86,1,14.05,.48,.39,.37,[.55,.52,.41]);
 put(.79,.98,14.39,.63,.49,.17,paper);
 put(.835,1.053,14.56,.54,.38,.018,ink);
 put(.849,1.07,14.58,.51,.345,.015,[.042,.19,.19],3);
 for(let i=0;i<15;i++)put(.89+i*.029,1.26,14.047,.012,.09,.007,ink);
 for(let i=0;i<9;i++)put(.88,1.36-i*.023,14.596,.12+(i%4)*.078,.006,.003,[.46,.86,.61],3);
 put(.77,.91,14.615,.71,.03,.17,paper);
 for(let i=0;i<56;i++)put(.79+i%14*.048,.94,14.626+Math.floor(i/14)*.04,.042,.012,.031,[.47,.45,.4]);
 covers.push(box(-.44,Y,15,.88,1.54,.78,ink));
 for(const x of [-3.88,2.93]){
  solid(x,.58,11.38,.96,.14,1.45,walnut);put(x-.04,.72,11.34,1.04,.05,1.53,brass);
  for(let i=0;i<2;i++){
   put(x+.11,.77,11.44+i*.69,.75,.015,.61,paper,12);
  }
 }
 // Standing flag
 put(3.21,0,15.9,.055,2.86,.055,brass);
 for(let i=0;i<13;i++)put(3.25,1.58+i*.09,15.9,1.23,.09,.032,i%2?paper:[.72,.06,.09]);
 put(3.25,2.12,15.87,.6,.63,.03,[.05,.11,.29]);
 for(let i=0;i<30;i++)put(3.29+i%6*.095,2.18+Math.floor(i/6)*.12,15.86,.027,.027,.01,paper,3);
}
annex();
// Traversable roof landing beyond the final open doorway.
slab(-2,2,8.85,12.85,4*H);
function officeDetails(m){
 const axes=[[1,0,0],[0,1,0],[0,0,1]],leather=[.18,.076,.045];
 const round=(x,y,z,a,b,d,c)=>m.oval([x,Y+y,z],axes,[a,b,d],c);
 const rod=(x,y,z,u,v,w,r,c,t=r,mat=0)=>m.limb([x,Y+y,z],[u,Y+v,w],r,t,c,mat,18);
 // Ceiling bracket over the right bookshelf. Pitch the housing toward the phone.
 const [sx,sy,sz]=surveillanceLens,lens=[sx,Y+sy,sz];
 const axis=unit([-1,-.25,.034]),right=unit(cross([0,1,0],axis)),up=cross(axis,right);
 const at=(x,y,z)=>add(lens,add(mul(right,x),add(mul(up,y),mul(axis,z))));
 const body=(x,y,z,w,h,d,c,mat=2)=>m.oriented(at(x,y,z),right,up,axis,w,h,d,c,mat);
 const barrel=(a,b,r,s,color)=>m.limb(at(0,0,a),at(0,0,b),r,s,color,2,32);
 const pivot=at(0,.15,-.39);
 m.limb(pivot,[pivot[0],Y+3.09,pivot[2]],.036,.036,ink,2,16);
 m.limb([pivot[0],Y+3.06,pivot[2]],[pivot[0],Y+3.09,pivot[2]],.115,.115,ink,2,16);
 body(0,0,-.335,.49,.30,.46,[.36,.41,.42]);
 body(0,0,-.11,.47,.28,.036,ink);
 body(0,.16,-.295,.52,.028,.59,[.54,.59,.58]);
 for(let i=0;i<5;i++)body(.158,.008+i*.019,-.088,.096,.008,.01,[.20,.24,.25]);
 barrel(-.11,-.071,.11,.105,ink);
 barrel(-.071,-.056,.106,.106,[.42,.46,.47]);
 barrel(-.056,-.030,.10,.098,[.022,.028,.04]);
 barrel(-.030,-.016,.083,.080,[.10,.15,.19]);
 m.oval(at(0,0,-.016),[right,up,axis],[.072,.072,.016],[.018,.039,.065]);
 m.oval(at(-.022,.028,-.001),[right,up,axis],[.018,.010,.003],[.62,.79,.87]);
 m.limb(at(.163,-.073,-.098),at(.163,-.073,-.08),.026,.026,[.35,.04,.025],2,16);
 m.limb(at(.163,-.073,-.08),at(.163,-.073,-.076),.019,.018,[1,.055,.022],3,16);
 // Turned brass lamp and emerald glass hood
 round(-1.32,.933,14.12,.185,.032,.17,brass);
 rod(-1.32,.95,14.12,-1.32,1.36,14.12,.045,brass,.019);
 for(const y of [.99,1.05,1.29])round(-1.32,y,14.12,.058,.033,.058,brass);
 rod(-1.58,1.355,14.12,-1.06,1.355,14.12,.061,[1,.91,.62],.061,3);
 for(let i=0;i<20;i++){
  const a=i*Math.PI/20,pt=(x,t)=>[x,Y+1.33+.143*Math.sin(t),14.12+.135*Math.cos(t)];
  m.quad(pt(-1.59,a),pt(-1.05,a),pt(-1.05,a+.158),pt(-1.59,a+.158),[.019,.28+.36*Math.sin(a),.22],3);
 }
 rod(-1.11,1.34,14.1,-1.11,1.16,14.1,.005,brass);
 round(-1.11,1.15,14.1,.014,.021,.014,brass);
 // Button-tufted leather swivel chair
 rod(0,.04,15.4,0,.49,15.4,.06,brass);
 for(let i=0;i<5;i++){
  const x=.41*Math.cos(i*TAU/5),z=15.4+.41*Math.sin(i*TAU/5);
  rod(0,.14,15.4,x,.075,z,.033,brass);round(x,.05,z,.05,.05,.05,ink);
 }
 round(0,.52,15.36,.5,.13,.43,leather);
 round(0,1.07,15.66,.48,.65,.16,leather);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)round(i*.21,1.1+j*.21,15.5+.018*(i*i+j*j),.018,.018,.018,brass);
 for(const x of [-.42,.42]){
  rod(x,.49,15.14,x,.77,15.14,.026,brass);
  round(x,.78,15.34,.075,.062,.36,leather);
 }
 for(const x of [-1.57,-.52,.52,1.57])rod(x,.09,13.37,x,.79,13.37,.052,walnut);
 for(const x of [-1.11,0,1.11])round(x,.535,13.306,.071,.032,.035,brass);
 for(const x of [-3.88,2.93])for(const a of [.07,.89])for(const z of [11.46,12.74])rod(x+a,.02,z,x+a,.71,z,.044,walnut,.078);
}
function furniture(m,e,cinema=null){
 const b=(x,y,z,w,h,d,c,mat=0)=>m.cub(box(x,Y+y,z,w,h,d,c,mat));
 for(const x of [-2.5,2.5]){
  const offset=x<0?-1.6*(e.entry||0):1.6*(e.exit||0);
  if(Math.abs(offset)>=1.6)continue;
  const a=x+offset-.8;b(a,0,8.87,1.6,2.35,.14,walnut);
  for(const z of [8.84,9.01]){
   for(const y of [.17,1.22])b(a+.12,y,z,1.36,.92,.026,[.22,.075,.038]);
   b(a+1.23,1,z-.035,.27,.055,.1,brass);
  }
 }
 if(e.floor===3&&e.ready()&&!e.officePhase&&e.p.z<9.36){
  const light=[.25,.84+.15*Math.sin(e.time*4),.66];
  for(const x of [-3.34,-1.74])b(x,0,8.755,.065,2.38,.03,light,3);
  b(-3.34,2.34,8.755,1.66,.06,.03,light,3);

 }
 if(!e.officePhase){
  b(-.29,.92,13.44,.56,.035,.43,[.88,.59,.22]);b(-.24,.956,13.46,.46,.005,.38,paper);
  for(let i=0;i<6;i++)b(-.19,.963,13.52+i*.04,.36,.006,.02,i?ink:[.79,.05,.05]);
 }
 if(g.XscapeOfficeCinema)g.XscapeOfficeCinema.phoneArt(m,g.XscapeOfficeCinema.sheldonPhone(Y),cinema,e.officePhase==='ring'&&Math.sin(e.time*14)>0);
 else{b(.8,.91,13.46,.45,.084,.33,ink);for(let i=0;i<12;i++)b(.94+i%3*.065,1,13.49+Math.floor(i/3)*.045,.05,.016,.034,paper);if(e.officePhase!=='call'){b(.78,1.04,13.71,.49,.062,.084,ink);for(const x of [.78,1.16])b(x,.995,13.68,.11,.088,.12,ink);}}

}
function floorAt(x,z,y){
 const options=surfaces.filter(s=>x>=s.x0+.0&&x<=s.x1&&z>=s.z0&&z<=s.z1&&Math.abs(s.y-y)<=.245);
 return options.sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y))[0]?.y;
}
function segmentHits(a,b,o){
 let lo=0,hi=1;
 for(const [j,key,size] of [[0,'x','w'],[1,'y','h'],[2,'z','d']]){
  const d=b[j]-a[j],min=o[key],max=min+o[size];
  if(Math.abs(d)<1e-8){if(a[j]<min||a[j]>max)return false;continue}
  let l=(min-a[j])/d,r=(max-a[j])/d;if(l>r)[l,r]=[r,l];lo=Math.max(lo,l);hi=Math.min(hi,r);if(lo>hi)return false;
 }return hi>.02&&lo<.98;
}
const clearLine=(a,b,doors=[])=>![...covers,...walls,...doors].some(o=>segmentHits(a,b,o))&&!staticBoxes.some(o=>o.mat===1&&o.h<=.21&&segmentHits(a,b,o));
const unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)},dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,n)=>a.map(x=>x*n),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const waves=[
 [[-2.2,5.5,'ranged']],
 [[-2.45,3.7,'melee'],[2.65,5.8,'ranged']],
 [[-2.65,5.5,'ranged'],[-1.85,3.0,'melee'],[2.6,6.0,'ranged']],
 [[-2.5,3.3,'shield'],[2.55,5.9,'ranged'],[-2.8,6.1,'melee'],[1.9,4.0,'melee']],
 [[-2.75,3.4,'ranged'],[-2.55,6.0,'shield'],[2.8,6.05,'ranged'],[1.75,4.9,'melee'],[-1.75,5.7,'melee']]
];
const supplyLayout=[{id:'rapid',kind:'weapon',floor:1,x:2.15,z:3.5,amount:18},
 ...[1,2,3,4].flatMap(f=>[
  {id:'ammo-'+f+'-a',kind:'ammo',floor:f,x:-2.6,z:6.75,amount:12},
  {id:'ammo-'+f+'-b',kind:'ammo',floor:f,x:3.95,z:4.35,amount:12}
 ])];
// Shared first-person close combat and prison PA.
const equipped=e=>e.equippedWeapon|| (e.baton?'baton':e.blaster?'blaster':'fists');
g.XscapeEquippedWeapon=equipped;
g.XscapeSwitchWeapon=(e,k)=>{
 const available=['fists',...(e.baton?['baton']:[]),...(e.blaster?['blaster']:[])],current=equipped(e);
 const choice=k.weapon1&&!e.prev.weapon1?'fists':k.weapon2&&!e.prev.weapon2?'baton':k.weapon3&&!e.prev.weapon3?'blaster':k.weaponCycle&&!e.prev.weaponCycle?available[(available.indexOf(current)+1)%available.length]:null;
 if(!choice||choice===current||!available.includes(choice))return false;
 e.equippedWeapon=choice;e.attackKind='';e.attackAt=-10;e.nextAttack=e.time+.12;e.notify(choice.toUpperCase()+' EQUIPPED');e.emit('weaponSwitch');return true;
};
function weaponHUD(v,e){
 const current=equipped(e),names=[['1','FISTS','fists',true],['2','BATON','baton',e.baton],['3','BLASTER','blaster',e.blaster]];
 for(let i=0;i<3;i++){const [key,label,kind,available]=names[i],x=173+i*56,selected=kind===current;v.rect(x,25,54,13,selected?'#c2974d':'#08121ddc');v.text(key+' '+label,x+27,35,9,selected?'#10131c':available?'#e4e6eb':'#64717e','center');}
}
g.XscapeWeaponHUD=weaponHUD;
g.XscapeMeleeKind=(e,kind)=>{
 if(kind==='kick'){e.attackSide=1;return kind;}
 if(e.baton&&equipped(e)==='baton'){e.attackSide=1;return 'baton';}
 const n=e.combo=(e.combo||0)+1;e.attackSide=n%2?1:-1;return n%5===0?'kick':'punch';
};
const batonLocation=f=>f.batonDrop||f;
g.XscapeDropBaton=(e,f)=>{
 if((f.kind!=='baton'&&f.modelVariant!==1)||f.batonDropped)return;
 f.batonDropped=true;
 const angle=f.face||0,dx=Math.cos(angle),dz=Math.sin(angle);
 // Keep the pickup beside the body, fixed on the floor even during fall/
 // knockback. Choose the free side when the guard is next to a wall.
 const legal=(x,z)=>{
  if(e.service){const w=e.geometry.world;return w.bounds(x,z)&&!w.solids(e).some(b=>b.y<=f.y+.09&&b.y+b.h>f.y+.03&&x>b.x-.08&&x<b.x+b.w+.08&&z>b.z-.08&&z<b.z+b.d+.08);}
  return !e.canMove||e.canMove(x,z,f.y,true)!==null;
 };
 const side=[.55,-.55,.28,-.28,0].find(n=>legal(f.x+dx*n,f.z+dz*n))||0;
 f.batonDrop={x:f.x+dx*side,y:f.y,z:f.z+dz*side,angle};
};
const batonReach=(e,f)=>{const q=batonLocation(f);return Math.abs(q.y-e.p.y)<.55&&Math.hypot(q.x-e.p.x,q.z-e.p.z)<1.55};
g.XscapeNearbyBaton=e=>!e.baton&&e.fighters.find(f=>f.batonDropped&&!f.batonTaken&&batonReach(e,f));
g.XscapeTakeBaton=(e,f)=>{if(!f||e.baton||!f.batonDropped||f.batonTaken||!batonReach(e,f))return false;f.batonTaken=true;e.baton=true;e.equippedWeapon='baton';e.attackKind='';e.attackAt=-10;e.emit('key');e.notify('BATON EQUIPPED · MELEE');e.rememberCorridor?.();return true;};
g.XscapePrisonPA=(e,active)=>{
 if(!active||e.fireAuthorized||e.stairIntro||e.caught||e.captureUntil||e.officePhase==='call'||e.officePhase==='file'||e.news)return;
 if(e.nextPrisonPA==null)e.nextPrisonPA=e.time+6;
 if(e.time<e.nextPrisonPA||e.guardLineUntil>e.time||e.inmateUntil>e.time)return;
 e.nextPrisonPA=e.time+37;e.prisonPAAt=e.time;e.emit('prisonOrder');
};
function prisonOverlay(v,e){
 if(e.prisonPAAt!=null&&e.time-e.prisonPAAt<10.25&&!e.caught&&!e.captureUntil){
  const age=e.time-e.prisonPAAt;v.rect(35,222,442,41,'#080e18de');
  v.text('SECURITY PA',256,234,10,'#edce7e','center');
  v.text(age<5.7?'Attention all units. Do not shoot Scofield.':'Dom Sheldon wants him alive. That’s a direct order.',256,248,13,'#fff','center');
  if(age<5.7)v.text('I repeat, do not shoot.',256,259,11,'#e5e9ef','center');
 }
}
// One shared baton shape for the ground pickup and the hand. The same
// shaft is transformed around its actual handle instead of around the wrist.
function batonMesh(m,grip,axis){
 const at=u=>add(grip,mul(axis,u)),black=[.10,.115,.12],rubber=[.175,.185,.19],steel=[.25,.27,.29];
 m.limb(at(-.105),at(.465),.023,.022,black,2,14);
 m.limb(at(-.105),at(.090),.027,.026,rubber,2,14);
 for(let i=0;i<9;i++){const t=-.093+i*.022;m.limb(at(t),at(t+.006),.028,.028,black,2,12);}
 m.limb(at(-.113),at(-.098),.031,.031,steel,2,14);
 m.limb(at(.085),at(.100),.031,.027,steel,2,14);
 m.limb(at(.445),at(.465),.024,.020,black,2,14);
}
function drawDroppedBatons(m,e){
 for(const f of e.fighters||[])if(f.batonDropped&&!f.batonTaken){
  const q=batonLocation(f),y=q.y+.07,c=[q.x,y,q.z],angle=q.angle??f.face??0,d=[Math.cos(angle),0,Math.sin(angle)];
  batonMesh(m,add(c,mul(d,-.176)),d);
 }
}
// Exact shared hand/weapon frame. The shaft lies along the knuckle row,
// centered inside the curled fingers; it follows the fist in every pose.
function batonHand(q,right,up,f,amount){
 const b=clamp(amount,0,1),shoulder=q(.20-.025*b,-.34+.035*b,-.11+.10*b),
 elbow=q(.28-.09*b,-.49+.21*b,.18+.13*b),wrist=q(.24-.18*b,-.36+.19*b,.40+.27*b);
 const axis=unit(add(mul(up,.97-.67*b),add(mul(f,.20+.54*b),mul(right,.08-.70*b))));
 const fore=unit(sub(wrist,elbow)),handAxis=unit(sub(fore,mul(axis,dot(fore,axis)))),across=mul(axis,-1),normal=unit(cross(across,handAxis));
 const point=(x,y,z)=>add(wrist,add(mul(handAxis,x),add(mul(normal,y),mul(across,z))));
 return {shoulder,elbow,wrist,axis,across,handAxis,normal,point,grip:point(.090,-.032,0)};
}
g.XscapeBatonHand=batonHand;
class Stairwell extends g.Xscape{
 constructor(opts={}){super(idx,opts);this.blaster=true;this.p={x:1.7,y:0,z:7.75,ground:true,vx:0,vy:0,h:32};this.yaw=-.82;this.pitch=0;this.eyeY=1.60;this.floor=0;this.room=0;this.health=100;this.charge=100;this.rapidBlaster=false;this.ammo=0;this.ammoMax=72;this.supplies=supplyLayout.map(q=>({...q,taken:false}));this.checkSupplies=null;this.stageOpen=false;this.baton=!!opts.baton;this.equippedWeapon='blaster';this.combo=0;this.captureUntil=0;this.attackKind='';this.attackAt=-2;this.nextAttack=0;this.walkPhase=0;this.stride=0;this.lastDamage=-10;this.beams3=[];this.prev={};this.noticeTime=0;this.doorCharge=0;this.aimAssist=true;this.aimTarget=null;this.sprintBlend=0;this.checkFloor=0;this.waveStart=0;this.doors=portals.map(p=>({...p,open:0,target:0,hold:0}));this.fireAuthorized=!opts.stairIntro;this.stairIntro=!!opts.stairIntro;this.sceneTime=0;this.spawnWave(0);if(this.stairIntro){this.fighters=[];this.prompt='SECURITY ANNOUNCEMENT';}}
 makeGuard(kind,i,delay=0){
  const floor=this.floor,side=i%2===0?-1:1,door=this.doors.find(d=>d.f===floor&&d.side===side);
  const hp=kind==='shield'?108:kind==='ranged'?54+floor*6:44+floor*5;
  return {id:floor+'-'+i+'-'+this.time,x:door.spawnX,z:door.z,y:floor*H,door,kind,armored:kind==='shield',hp,maxHP:hp,readyAt:this.time+delay,entered:false,entering:false,next:this.time+delay+1.9,wind:0,stun:0,weakUntil:0,face:side<0?Math.PI/2:-Math.PI/2,phase:0,scale:[1,.94,1.05][i%3],skin:i%3,row:kind==='shield'?2:kind==='melee'&&i%3===1?1:0,modelVariant:kind==='baton'||kind==='melee'?1:0,hitAt:-9,moving:false,heading:null,steer:null,knock:[0,0]};
 }
 spawnWave(f){
  if(f!==0){this.stairIntro=false;this.fireAuthorized=true;}
  if(f<4)this.evidence=false;this.entry=this.exit=this.news=0;this.officePhase=null;this.floor=f;this.room=f+1;this.waveStart=this.time;this.fighters=waves[f].map((w,i)=>this.makeGuard(w[2],i,(f===0?.85:.45)+i*1.35));
  this.stageOpen=false;this.doorCharge=0;this.finalReinforced=false;
  for(const d of this.doors){if(d.f===f){d.target=0;d.open=0;d.hold=0}}
  if(f===2){this.checkFloor=2;if(!this.checkSupplies)this.checkSupplies={baton:this.baton,equippedWeapon:equipped(this),rapid:this.rapidBlaster,ammo:this.ammo,taken:this.supplies.map(q=>q.taken)};this.emit('checkpoint')}
  if(f>0){this.health=Math.min(100,this.health+44);this.charge=100;this.emit(f===1?'alarm':f===3?'bossintro':'gate')}
  this.prompt='FLOOR '+(f+1)+' · CLEAR THE LANDING';
 }
 collectSupplies(){
  for(const q of this.supplies){
   if(q.taken||q.floor!==this.floor||Math.abs(this.p.y-q.floor*H)>.24||Math.hypot(this.p.x-q.x,this.p.z-q.z)>.62)continue;
   if(q.kind==='ammo'&&this.ammo>=this.ammoMax)continue;
   q.taken=true;
   g.XscapeFPReach?.(this,{x:q.x,y:q.floor*H+.45,z:q.z},'pickup');
   if(q.kind==='weapon'){this.rapidBlaster=true;this.ammo=Math.min(this.ammoMax,this.ammo+q.amount);this.notify('RAPID PULSE BLASTER · '+q.amount+' ROUNDS');this.emit('blaster');}
   else{const added=Math.min(q.amount,this.ammoMax-this.ammo);this.ammo+=added;this.notify('PULSE CELLS +'+added);this.emit('collect');}
  }
 }
 doorBoxes(){const roof=box(-.97+clamp(this.doorCharge/2.6,0,1)*2.35,4*H,8.59,1.94,2.29,.1,[.28,.38,.42],2);const office=[-2.5,2.5].map(x=>box(x-.8+1.6*(x<0?-this.entry:this.exit),Y,8.87,1.6,2.35,.14,walnut));return [roof,...office,...this.doors.map(d=>box(d.x,d.f*H,d.lo+1.85*d.open,.18,2.35,1.68,[.25,.34,.38],2))]}
 line(a,b){return clearLine(a,b,this.doorBoxes())}
 updateDoors(dt){
  for(const d of this.doors){const old=d.open;d.open=clamp(d.open+Math.sign(d.target-d.open)*dt*1.65,0,1);if(d.target===0&&d.open<dt*1.65)d.open=0;if(d.target===1&&d.open>1-dt*1.65)d.open=1;}
 }
 look(dx,dy){this.yaw=(this.yaw+dx+TAU)%TAU;this.pitch=clamp(this.pitch+dy,-1.30,1.20);}
 forward(){return [Math.sin(this.yaw)*Math.cos(this.pitch),Math.sin(this.pitch),-Math.cos(this.yaw)*Math.cos(this.pitch)]}
 objective(){
  if(this.news)return 'E / USE · CLOSE';
  if(this.officePhase==='call')return 'DOM SHELDON · PRIVATE LINE';
  if(this.officePhase==='file')return 'CONFIDENTIAL · EXHIBIT 06';
  return this.prompt
 }
 live(){return this.fighters.filter(f=>f.hp>0)}
 ready(){return this.live().length===0}
 eye(){return [this.p.x,this.eyeY,this.p.z]}
 canMove(x,z,y,enemy=false){
  const h=floorAt(x,z,y);if(h===undefined||h<Math.max(0,(this.floor-1)*H)-.01)return null;
  if(!enemy&&h>this.floor*H+.01&&!this.stageOpen&&this.floor<4)return null;
  if(enemy&&Math.abs(h-y)>.01)return null;
  // Reserve shoulder clearance on both sides of the two recessed door frames.
  if(enemy&&Math.abs(h-Y)<.01&&Math.abs(z-8.94)<.68){
   if(Math.abs(Math.abs(x)-2.5)>.24||(x<0?this.entry:this.exit)<.98)return null;
  }
  if([...covers,...walls,...this.doorBoxes()].some(b=>h+.12<b.y+b.h&&h+1.45>b.y&&inRect(x,z,b,enemy?.21:.16)))return null;
  if(!enemy&&rails.some(([a,b])=>{
   const dx=b[0]-a[0],dz=b[2]-a[2],len=dx*dx+dz*dz,t=clamp(((x-a[0])*dx+(z-a[2])*dz)/(len||1),0,1),base=a[1]+(b[1]-a[1])*t;
   return Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t)<.185&&h<base+1.06&&h+1.5>base;
  }))return null;
  if(z>-2.37&&z<2.37&&Math.abs(x)<.84&&h<4*H-.01)return null;
  return h;
 }
 move(k,dt){
  this.look((Number(!!k.right)-Number(!!k.left))*2.65*dt+(k.lookX||0), (Number(!!k.lookUp)-Number(!!k.lookDown))*1.40*dt+(k.lookY||0));
  const f=Number(!!k.up)-Number(!!k.down),s=Number(!!k.strafeRight)-Number(!!k.strafeLeft),norm=Math.max(1,Math.hypot(f,s)),speed=(k.sprint?5.9:4.25)*dt/norm,p=this.p,ox=p.x,oz=p.z;
  const dx=(Math.sin(this.yaw)*f+Math.cos(this.yaw)*s)*speed,dz=(-Math.cos(this.yaw)*f+Math.sin(this.yaw)*s)*speed;
  let y=this.canMove(p.x+dx,p.z,p.y);if(y!==null){p.x+=dx;p.y=y}y=this.canMove(p.x,p.z+dz,p.y);if(y!==null){p.z+=dz;p.y=y}
  const moved=Math.hypot(p.x-ox,p.z-oz);this.sprintBlend+=(Number(!!k.sprint&&moved>.001)-this.sprintBlend)*Math.min(1,dt*11);this.walkPhase+=moved*7.7;this.stride+=moved;if(this.stride>=.48){this.stride%=.48;this.emit('step')}
  p.vx=(p.x-ox)/dt;p.vy=(p.z-oz)/dt;this.eyeY+=(p.y+1.60+(moved>.0001?Math.sin(this.walkPhase)*.024:0)-this.eyeY)*Math.min(1,dt*17);
  // The collision body climbs a tread instantly; the camera eases upward.
  // Never let that easing put the near plane into the orange upper torso.
  this.eyeY=clamp(this.eyeY,p.y+1.56,p.y+1.65);
  if(this.floor<4&&p.y>=(this.floor+1)*H-.001&&p.z>=2.40)this.spawnWave(this.floor+1);
 }
 hit(n){if(this.assist||this.time-this.lastDamage<.70)return;this.lastDamage=this.time;this.health-=n;this.totalHits++;this.emit('hurt:STAIRWELL');if(this.health>0)return;this.lives--;if(this.lives<=0){this.result='lost';this.reason='OUT OF ENERGY';return}
  this.health=100;this.charge=100;this.baton=!!this.checkSupplies?.baton;this.equippedWeapon=this.checkSupplies?.equippedWeapon||'blaster';this.captureUntil=0;this.attackKind='';if(this.checkSupplies){this.rapidBlaster=this.checkSupplies.rapid;this.ammo=this.checkSupplies.ammo;this.supplies.forEach((q,i)=>q.taken=this.checkSupplies.taken[i]);}else{this.rapidBlaster=false;this.ammo=0;this.supplies.forEach(q=>q.taken=false);}this.p.x=1.65;this.p.z=7.75;this.p.y=this.checkFloor*H;this.eyeY=this.p.y+1.60;this.yaw=-.82;this.pitch=0;this.beams3=[];this.spawnWave(this.checkFloor);this.lastDamage=this.time;this.notify('CHECKPOINT · TRY AGAIN');
 }
 targetFor(kind='fire',assist=this.aimAssist){
  const a=this.eye(),dir=this.forward(),range=kind==='fire'?18:kind==='kick'||kind==='baton'?2.20:1.85;
  const cone=kind==='fire'?(assist?.925:.985):.67;
  return this.live().filter(f=>f.entering||f.entered).flatMap(f=>[1.17,1.52].map(h=>{const b=[f.x,f.y+h*f.scale,f.z],v=sub(b,a),d=Math.hypot(...v);return {f,b,d,aim:dot(unit(v),dir)}})).filter(q=>q.d<range&&q.aim>cone&&this.line(a,q.b)).sort((a,b)=>(b.aim-a.aim)*6+(a.d-b.d)*.013)[0]||null;
 }
 assistLook(k,dt){
  this.aimTarget=equipped(this)==='blaster'?this.targetFor('fire',this.aimAssist):null;
  if(!this.aimAssist||!this.aimTarget||!k.punch||k.sprint)return;
  // Small, damped magnetic pull only during firing; manual camera input takes precedence.
  if(Math.abs(k.lookX||0)+Math.abs(k.lookY||0)>.035||k.left||k.right||k.lookUp||k.lookDown)return;
  const d=sub(this.aimTarget.b,this.eye()),yaw=Math.atan2(d[0],-d[2]),pitch=Math.atan2(d[1],Math.hypot(d[0],d[2])),delta=Math.atan2(Math.sin(yaw-this.yaw),Math.cos(yaw-this.yaw));
  this.look(clamp(delta*dt*8,-dt*2.2,dt*2.2),clamp((pitch-this.pitch)*dt*7,-dt*1.9,dt*1.9));
 }
 strike(kind){
  if(this.time<this.nextAttack)return;
  if(kind==='fire'&&equipped(this)!=='blaster')kind='punch';
  if(kind!=='fire')kind=g.XscapeMeleeKind(this,kind);
  const rapid=kind==='fire'&&this.rapidBlaster&&this.ammo>0;
  if(kind==='fire'&&!rapid&&this.charge<20){if(this.noticeTime<=0)this.notify('BLASTER RECHARGING');return}
  if(rapid)this.ammo--;else if(kind==='fire')this.charge-=20;
  this.attackAt=this.time;this.attackKind=kind;this.lastShotRapid=rapid;this.nextAttack=this.time+(kind==='fire'?(rapid?.17:.46):kind==='kick'?.36:.26);this.emit(kind==='fire'?'pulse':kind==='baton'?'punch':kind);
  const a=this.eye(),dir=this.forward(),target=this.targetFor(kind);if(kind==='fire')this.beams3.push({a:add(a,add(mul(dir,.95),add(mul([Math.cos(this.yaw),0,Math.sin(this.yaw)],.15),mul(unit(cross([Math.cos(this.yaw),0,Math.sin(this.yaw)],dir)),-.27)))),b:target?.b||add(a,mul(dir,15)),until:this.time+.13,enemy:false,rapid});
  if(!target)return;const f=target.f,block=f.armored&&this.time>f.weakUntil;if(block&&kind!=='kick'){f.hitAt=this.time;f.knock=[dir[0]*.9,dir[2]*.9];this.emit('armorblock');this.notify('SHIELD UP · WAIT FOR HIS ATTACK');return}
  if(block){f.weakUntil=this.time+1.15;this.emit('armorblock');this.notify('SHIELD OPEN');}
  const damage=kind==='fire'?(rapid?40:24):kind==='kick'?23:kind==='baton'?34:16;f.hp=Math.max(0,f.hp-damage);f.stun=this.time+(kind==='kick'?.60:.38);f.hitAt=this.time;f.knock=[dir[0]*(kind==='kick'?3.4:kind==='fire'?2.2:1.6),dir[2]*(kind==='kick'?3.4:kind==='fire'?2.2:1.6)];f.wind=0;f.next=Math.max(f.next,this.time+.62);this.emit('guardhit:'+(kind==='fire'?'punch':kind));
  if(!f.hp){this.emit('guarddown');f.downAt=this.time;g.XscapeDropBaton(this,f);this.health=Math.min(100,this.health+5)}
 }
 guardMove(f,dx,dz,dt){
  const p=this.p,valid=(x,z)=>this.canMove(x,z,f.y,true)!==null&&Math.hypot(x-p.x,z-p.z)>.51&&!this.live().some(o=>o!==f&&o.entered&&Math.hypot(o.x-x,o.z-z)<.48);
  const ox=f.x,oz=f.z;
  if(valid(f.x+dx,f.z))f.x+=dx;
  if(valid(f.x,f.z+dz))f.z+=dz;
  const moved=Math.hypot(f.x-ox,f.z-oz);f.moving=moved>.0001;f.phase+=moved*7.9;
  if(f.moving){const heading=Math.atan2(f.x-ox,-(f.z-oz));f.heading=heading;const d=Math.atan2(Math.sin(heading-f.face),Math.cos(heading-f.face));f.face+=clamp(d,-dt*5,dt*5);}
  return moved;
 }
 updateGuards(dt){
  const p=this.p;
  for(const f of this.fighters){
   if(Math.hypot(...f.knock)>.05){this.guardMove(f,f.knock[0]*dt,f.knock[1]*dt,dt);f.knock=f.knock.map(q=>q*Math.exp(-dt*7));}
   if(f.hp<=0)continue;
   if(!f.entered){
    f.moving=false;if(this.time<f.readyAt)continue;
    const d=f.door;
    // Open the door first; only then does the enemy walk out of the side room.
    if(d.target!==1){d.target=1;this.emit('gate')}
    if(d.open<.94)continue;f.entering=true;if(this.time<f.stun){f.moving=false;continue}f.moving=true;
    const targetX=d.side*4.25,dx=targetX-f.x,s=Math.sign(dx)*Math.min(Math.abs(dx),dt*1.65);
    const moved=this.guardMove(f,s,0,dt);
    if(Math.abs(targetX-f.x)<.09||(!moved&&Math.hypot(f.x-p.x,f.z-p.z)<.8)){f.entered=true;f.entering=false;f.next=Math.max(f.next,this.time+.48)}
    continue;
   }
   if(this.time<f.stun){f.moving=false;continue}
   const dx=p.x-f.x,dz=p.z-f.z,d=Math.hypot(dx,dz),vertical=Math.abs(p.y-f.y);
   if(vertical>.65){f.wind=0;f.moving=false;continue;}
   const facePlayer=()=>{const target=Math.atan2(dx,-dz),d=Math.atan2(Math.sin(target-f.face),Math.cos(target-f.face));f.face+=clamp(d,-dt*6,dt*6);};const ranged=f.kind==='ranged',a=[f.x,f.y+1.27*f.scale,f.z],b=[p.x,p.y+1.16,p.z];
   const visible=this.line(a,b),baton=f.kind==='baton',reach=baton||ranged?1.32:1.10;f.aiming=ranged&&visible;
   const enteringOffice=f.breach&&p.z>9.6&&f.z<9.55;
   const canSwing=vertical<.32&&d<=reach,canShoot=this.fireAuthorized&&ranged&&vertical<.65&&visible&&d<13;
   const rangedAttack=canShoot&&!enteringOffice;

   if(f.wind&&this.time>=f.wind){
    f.wind=0;f.moving=false;facePlayer();f.recover=this.time+.40;f.next=this.time+1.25;
    if(f.armored)f.weakUntil=this.time+1.55;
    const drift=Math.hypot(p.x-f.aim[0],p.z-f.aim[2]);
    if(f.shotWind){
     f.shotWind=false;f.next=this.time+1.40;f.recover=this.time+.27;f.firedAt=this.time;
     const muzzle=add(a,mul(unit(sub(f.aim,a)),.48));this.beams3.push({a:muzzle,b:f.aim,until:this.time+.105,enemy:true});this.emit('guardShot');
     if(visible&&drift<.92)this.hit(12+this.floor*2);
    }else if(visible&&canSwing&&drift<.7&&!this.assist){this.hit(baton?20:14);}


    if(this.result||this.captureUntil)return;continue;
   }
   if(f.recover>this.time){f.moving=false;facePlayer();continue;}
   if(!f.wind&&this.time>=f.next&&visible&&!enteringOffice&&(canSwing||rangedAttack)){f.shotWind=rangedAttack;f.wind=this.time+(rangedAttack?.67:.48);f.aim=b;f.moving=false;this.emit(rangedAttack?'guardAim':'guardattack');continue}
   if(f.wind){f.moving=false;facePlayer();continue}
   if(enteringOffice||(!rangedAttack&&d>reach-.14)||!visible){
    // Try several steering angles around concrete cover instead of getting pinned.
    let tx=p.x,tz=p.z;
    // Route to the center of the actual doorway when changing rooms.
    if(Math.abs(f.x)>4.95){const d=this.doors.find(d=>d.f===this.floor&&d.side===Math.sign(f.x));if(d){tx=d.side*4.50;tz=d.z}}
    else if(Math.abs(p.x)>4.95){const d=this.doors.find(d=>d.f===this.floor&&d.side===Math.sign(p.x));if(d&&Math.abs(f.z-d.z)>.30){tx=d.side*4.52;tz=d.z}}
    if(f.breach){
     // Approach squarely and keep walking through before turning toward the player.
     const out=p.z<8.94,side=out?-1:1;
     if((f.z-8.94)*side<.72){
      if(!f.passage||f.passage.side!==side){
       const x=out&&this.exit>.98&&Math.abs(f.z-8.94)>.68?
        (Math.abs(f.x-2.5)+Math.abs(p.x-2.5)<Math.abs(f.x+2.5)+Math.abs(p.x+2.5)?2.5:-2.5):
        (Math.abs(f.z-8.94)<=.68?Math.sign(f.x)*2.5:-2.5);
       f.passage={x,side};
      }
      tx=f.passage.x;
      tz=8.94+side*(Math.abs(tx-f.x)>.17?-.85:.88);
     }else f.passage=null;
    }
    const s=(f.breach?(ranged?1.85:2.28):ranged?1.12:1.55+this.floor*.10)*dt,angle=Math.atan2(tz-f.z,tx-f.x);
    // Keep a detour for a short interval instead of alternating left/right
    // every simulation tick when the direct approach is blocked by cover.
    const direct=this.guardMove(f,Math.cos(angle)*s,Math.sin(angle)*s,dt);
    if(direct>.0001){f.steer=null;}
    else{
     const previous=f.steer&&f.steer.until>this.time?f.steer.turn:null;
     const turns=previous===null?[.58,-.58,1.08,-1.08,1.57,-1.57]:[previous,previous>0?1.57:-1.57,previous>0?-1.08:1.08];
     for(const turn of turns){if(this.guardMove(f,Math.cos(angle+turn)*s,Math.sin(angle+turn)*s,dt)>.0001){f.steer={turn,until:this.time+.55};break;}}
    }
   }else{f.moving=false;facePlayer();}
  }
 }
 previewOffice(){
  this.spawnWave(3);this.fighters=[];this.entry=1;this.p.x=-2.5;this.p.z=9.7;this.p.y=Y;this.eyeY=Y+1.6;this.yaw=2.82;this.pitch=-.15;
 }
 officeStep(k,dt){
  const p=this.p,use=k.use&&!this.prev.use,near=(x,z,r)=>Math.hypot(p.x-x,p.z-z)<r;
  const phase=this.officePhase;
  if(phase==='raid'){
   this.entry=Math.min(1,this.entry+dt*4);this.exit=Math.min(1,this.exit+dt*1.6);
   this.prompt='ESCAPE WITH THE EVIDENCE · SIDE EXIT';
   if(p.z<8.5){this.officePhase='escaped';this.stageOpen=true;this.emit('gate');this.notify('EVIDENCE SECURED · GO UPSTAIRS');}
   return;
  }
  if(phase==='escaped'){this.prompt='TAKE THE STAIRS TO FLOOR 5';return}
  if(!this.ready()){this.prompt='FLOOR 4 · '+this.live().length+' GUARDS REMAIN';return}
  if(p.z<9.36){
   if(use&&near(-2.5,8.9,1.65)){this.entry=1;this.emit('gate')}
   this.prompt=this.entry?'ENTER THE OFFICE':near(-2.5,8.9,1.65)?'E / USE · OPEN PRIVATE OFFICE':'FOLLOW THE GREEN LIGHTS · SHELDON’S OFFICE';
   return;
  }
  if(this.entry){this.entry=0;this.emit('gate')}
  if(this.news){if(use)this.news=0;return}
  if(phase==='file'||phase==='call'){
   this.sceneTime+=dt;
   if(phase==='call'&&this.sceneTime>=21.4&&this.sceneTime-dt<21.4)this.emit('sheldon-steps');
   if(phase==='file'&&this.sceneTime>=3.3){this.officePhase='ring';this.nextBell=this.time}
   if(phase==='call'&&this.sceneTime>=22.75){
    this.officePhase='raid';this.evidence=true;this.yaw=-.64;this.pitch=-.09;this.exit=0;
    this.emit('sheldon-breach');this.emit('alarm');this.health=Math.max(this.health,65);
    this.fighters=['baton','ranged','ranged'].map((kind,i)=>Object.assign(this.makeGuard(kind,i),{
     hp:i?90:84,maxHP:i?90:84,x:-2.5,z:8.2-i*.94,entered:true,face:Math.PI,breach:true,next:this.time+1.6+i*.35
    }));
   }
   return;
  }
  if(phase==='ring'){
   if(this.time>=this.nextBell){this.emit('sheldon-ring');this.nextBell=this.time+2.35}
   const close=near(1,13.61,1.18);
   this.prompt=close?'E / USE · ANSWER THE DESK PHONE':'RINGING · PHONE ON THE DESK';
   if(close&&use){this.officePhase='call';this.sceneTime=0;this.p.x=1;this.p.z=13.16;this.yaw=Math.PI;this.pitch=0;this.emit('stealth-phonepickup')}
   return;
  }
  const news=near(-3.4,12,1.6)?1:near(3.4,12,1.6)?2:0;
  if(news){this.prompt='E / USE · READ NEWSPAPER';if(use){this.news=news;this.emit('stealth-book')}}
  else if(near(0,13.63,1.27)){
   this.prompt='E / USE · EXAMINE JACKSON FILE';
   if(use){this.officePhase='file';this.sceneTime=0;this.emit('sheldon-file')}
  }else this.prompt='PRIVATE OFFICE · SEARCH FOR EVIDENCE';
 }
 step(k={},dt=g.XSCAPE_STEP){
  this.input=k;
  if(this.result||dt<=0)return;this.time+=dt;
  if(this.stairIntro){this.sceneTime+=dt;this.prompt='SECURITY ANNOUNCEMENT';if(this.sceneTime>=17.25){this.stairIntro=false;this.fireAuthorized=true;this.spawnWave(0);this.entryFade=.22;this.notify('LETHAL FORCE AUTHORIZED · GET TO THE ROOF');}this.prev={...k};return;}
  g.XscapeSwitchWeapon(this,k);
  if(this.captureUntil){if(this.time>=this.captureUntil){this.captureUntil=0;this.lastDamage=-100;this.hit(100);}return;}
  g.XscapePrisonPA(this,!!this.live().length);this.noticeTime=Math.max(0,this.noticeTime-dt);this.beams3=this.beams3.filter(b=>b.until>this.time);
  if(this.floor===3&&(this.news||['file','call'].includes(this.officePhase))){this.officeStep(k,dt);this.prev={...k};return}
  this.move(k,dt);this.collectSupplies();const nearBaton=g.XscapeNearbyBaton(this);if(k.use&&!this.prev.use&&nearBaton)g.XscapeTakeBaton(this,nearBaton);
  if(k.use&&!this.prev.use&&/E \/ USE|HOLD E/.test(this.prompt)){const f=this.forward();g.XscapeFPReach?.(this,{x:this.p.x+f[0]*.8,y:this.p.y+1.3,z:this.p.z+f[2]*.8},'press');}
  if(k.pose&&!this.prev.pose){this.aimAssist=!this.aimAssist;this.notify('AIM ASSIST '+(this.aimAssist?'ON':'OFF'));}
  this.assistLook(k,dt);
  if(this.time-this.attackAt>.46)this.charge=Math.min(100,this.charge+dt*30);
  if(k.kick)this.strike('kick');else if(k.jump)this.strike('punch');else if(k.punch)this.strike(equipped(this)==='blaster'?'fire':'punch');
  this.updateDoors(dt);this.updateGuards(dt);if(this.result)return;
  const p=this.p,remain=this.live().length;
  if(this.floor===3&&!this.stageOpen)this.officeStep(k,dt);
  else if(this.officePhase==='escaped'){this.prompt='ESCAPE · TAKE THE STAIRS TO FLOOR 5'}
  else if(remain){this.prompt='FLOOR '+(this.floor+1)+' · '+remain+' GUARD'+(remain===1?'':'S')+' REMAIN';}
  else if(this.floor===4){
   if(!this.finalReinforced){this.finalReinforced=true;this.health=Math.min(100,this.health+24);this.charge=Math.min(100,this.charge+35);this.emit('alarm');this.notify('LAST PATROL · ROOF ACCESS');for(let i=0;i<2;i++)this.fighters.push(this.makeGuard(i?'melee':'ranged',i,.85+i*.8));this.prompt='FINAL PATROL · HOLD THE LANDING';return;}
   const near=Math.abs(p.x)<1.9&&p.z>7.25;
   if(near&&k.use){this.doorCharge=Math.min(2.6,this.doorCharge+dt);if(this.doorCharge>=2.6&&!this.roofOpened){this.roofOpened=true;this.emit('gate');}}
   if(this.doorCharge>=2.6&&Math.abs(p.x)<.85&&p.z>9.35){this.complete();return;}
   this.prompt=this.doorCharge>=2.6?'GO THROUGH THE OPEN ROOF DOOR':near?'HOLD E / USE · OPEN ROOF DOOR':'ROOF ACCESS · FOLLOW EXIT SIGN';
  }else{if(!this.stageOpen){this.stageOpen=true;this.health=Math.min(100,this.health+12);this.emit('gate')}this.prompt='LANDING CLEAR · TAKE THE STAIRS UP';}
  if(nearBaton&&!this.baton)this.prompt='E / USE · PICK UP BATON';
  this.prev={...k};
 }
}
g.XscapeStairwell=Stairwell;g.XscapeStairGeometry={surveillanceLens,surfaces,covers,staticBoxes,rail:rails,floorAt,index:idx,waves,portals,walls};
/* WebGL renderer: real vertical perspective, depth-tested treads, lit geometry and moving limbs. */
let serviceImage,inmateImage,armedImage,skyline,interior,portrait,renderer=null,materialImage=null,characterImage=null,characterMesh=null,guardFrontImage=null;
async function load(){
 const image=name=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Missing stairwell '+name));im.src='assets/stairwell/'+name});
 [materialImage,characterImage,characterMesh,guardFrontImage,skyline,interior,portrait,armedImage,inmateImage,serviceImage]=await Promise.all([image('materials.webp'),image('character.webp'),Promise.resolve(g.XSCAPE_STAIRS_CHARACTER),image('guards-front.webp'),image('chicago.webp'),image('chambers.webp'),image('sheldon.webp'),image('armed.webp'),image('inmates-v1.png'),image('service-details-v1.webp')]);
 await g.XscapeGuardModels?.load();
}
function mesh(){
 const v=[];
 function tri(a,b,c,col,mat=0){const n=unit(cross(sub(b,a),sub(c,a)));for(const p of [a,b,c])v.push(...p,...n,...col,mat,0,0);}
 function quad(a,b,c,d,col,mat){tri(a,b,c,col,mat);tri(a,c,d,col,mat);}
 function oriented(center,right,up,forward,w,h,d,col,mat=0){
  const pt=(x,y,z)=>add(center,add(mul(right,x*w/2),add(mul(up,y*h/2),mul(forward,z*d/2))));
  const p=[pt(-1,-1,-1),pt(1,-1,-1),pt(1,1,-1),pt(-1,1,-1),pt(-1,-1,1),pt(1,-1,1),pt(1,1,1),pt(-1,1,1)];
  for(const [a,b,c,d]of [[3,2,1,0],[4,5,6,7],[0,4,7,3],[1,2,6,5],[2,3,7,6],[0,1,5,4]])quad(p[a],p[b],p[c],p[d],col,mat);
 }
 function cub(b){oriented([b.x+b.w/2,b.y+b.h/2,b.z+b.d/2],[1,0,0],[0,1,0],[0,0,1],b.w,b.h,b.d,b.color,b.mat);}
 function limb(a,b,r0,r1,col,mat=0,n=9){
  const axis=unit(sub(b,a)),u=unit(cross(axis,Math.abs(axis[1])>.85?[1,0,0]:[0,1,0])),w=cross(axis,u);
  const c0=[],c1=[];for(let i=0;i<n;i++){const ang=i*TAU/n,dir=add(mul(u,Math.cos(ang)),mul(w,Math.sin(ang)));c0.push(add(a,mul(dir,r0)));c1.push(add(b,mul(dir,r1)))}
  for(let i=0;i<n;i++){let j=(i+1)%n;quad(c0[i],c0[j],c1[j],c1[i],col,mat);tri(a,c0[j],c0[i],col,mat);tri(b,c1[i],c1[j],col,mat);}
 }
 // Rounded hand anatomy for the first-person camera. The source model is
 // retained for shoes; articulated palms and fingers avoid the flat hand crop.
 function oval(center,axes,radii,col){
  const N=14,R=8,pt=(theta,phi)=>{const d=[Math.sin(theta)*Math.cos(phi),Math.cos(theta),Math.sin(theta)*Math.sin(phi)],p=add(center,add(mul(axes[0],d[0]*radii[0]),add(mul(axes[1],d[1]*radii[1]),mul(axes[2],d[2]*radii[2])))),n=unit(add(mul(axes[0],d[0]/radii[0]),add(mul(axes[1],d[1]/radii[1]),mul(axes[2],d[2]/radii[2]))));return [...p,...n,...col,0,0,0];};
  for(let i=0;i<R;i++)for(let j=0;j<N;j++){const a=pt(i*Math.PI/R,j*TAU/N),b=pt((i+1)*Math.PI/R,j*TAU/N),c=pt((i+1)*Math.PI/R,(j+1)*TAU/N),d=pt(i*Math.PI/R,(j+1)*TAU/N);if(i===0)v.push(...a,...b,...c);else if(i===R-1)v.push(...a,...b,...d);else v.push(...a,...b,...c,...a,...c,...d);}
 }
 function model(data,origin,basis,scale=1,curl=0){
  if(!data)return;
  for(let i=0;i<data.length;i+=8){
   let [x,y,z,nx,ny,nz,u,w]=data.slice(i,i+8);
   // Curl the fingers around a loose fist. The thumb remains on the grip.
   if(curl&&x>.074){const xx=x-.074,angle=Math.min(1.82,xx*17)*curl,R=1/(17*curl);const ox=x,oy=y;x=.074+(R+oy)*Math.sin(angle);y=(R+oy)*Math.cos(angle)-R;if(xx>1.82/17)x+=(xx-1.82/17)*Math.cos(angle);const nnx=nx*Math.cos(angle)+ny*Math.sin(angle);ny=-nx*Math.sin(angle)+ny*Math.cos(angle);nx=nnx;}
   const point=add(origin,add(mul(basis[0],x*scale),add(mul(basis[1],y*scale),mul(basis[2],z*scale))));
   const norm=unit(add(mul(basis[0],nx),add(mul(basis[1],ny),mul(basis[2],nz))));
   v.push(...point,...norm,1,1,1,5,u,w);
  }
 }
 function label(l){
  const half=mul(l.right,l.w/2),u=[0,l.h/2,0],a=add(sub(l.origin,half),u),b=add(add(l.origin,half),u),c=sub(add(l.origin,half),u),d=sub(sub(l.origin,half),u),normal=unit(cross(sub(b,a),sub(c,a)));
  const top=l.type/32,bot=(l.type+1)/32;
  for(const [p,xx,yy]of [[a,0,top],[b,1,top],[c,1,bot],[a,0,top],[c,1,bot],[d,0,bot]])v.push(...p,...normal,1,1,1,6,xx,yy);
 }
 function artwork(l){
  const half=mul(l.right,l.w/2),up=[0,l.h/2,0],a=add(sub(l.origin,half),up),b=add(add(l.origin,half),up),c=sub(add(l.origin,half),up),d=sub(sub(l.origin,half),up),n=unit(cross(sub(b,a),sub(c,a)));
  const u=(l.tile%4)/4+.002,v0=Math.floor(l.tile/4)/2+.002,du=.246,dv=.496;
  for(const [p,x,y]of [[a,u,v0],[b,u+du,v0],[c,u+du,v0+dv],[a,u,v0],[c,u+du,v0+dv],[d,u,v0+dv]])v.push(...p,...n,1,1,1,20,x,y);
 }
 return {v,cub,oriented,limb,quad,model,label,oval,artwork};
}
function camera(eye,forward,aspect,fov=.60){
 const z=mul(forward,-1),x=unit(cross([0,1,0],z)),y=cross(z,x);
 const view=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1];
 const f=1/Math.tan(fov),n=.045,far=50,p=[f/aspect,0,0,0,0,f,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0],out=new Float32Array(16);
 for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let i=0;i<4;i++)out[c*4+r]+=p[i*4+r]*view[c*4+i];return out;
}
const digitSegments=[[0,1,2,3,4,5],[1,2],[0,1,6,4,3],[0,1,6,2,3],[5,6,1,2],[0,5,6,2,3]];
function digit(m,num,x,y,z,scale,color){
 const seg=[[0,.88,.58,.10],[.55,.47,.10,.41],[.55,0,.10,.41],[0,-.08,.58,.10],[-.07,0,.10,.41],[-.07,.47,.10,.41],[0,.4,.58,.10]];
 for(const i of digitSegments[num]){let [a,b,w,h]=seg[i];m.cub(box(x+a*scale,y+b*scale,z,w*scale,h*scale,.035,color,3));}
}
function door(m,f,active,open=false){
 const y=f*H,z=8.74,slide=Number(open)||0;
 // Roof hatch is mounted in a real wall opening. The wall is behind the leaf.

 for(const x of [-1.10,1.02])m.cub(box(x,y,z-.12,.10,2.44,.15,[.63,.65,.65],2));
 m.cub(box(-1.10,y+2.35,z-.13,2.24,.11,.15,[.63,.65,.65],2));
 {m.cub(box(-.97+slide*2.35,y+.04,z-.15,1.94,2.29,.1,[.28,.38,.42],2));m.cub(box(-.66+slide*2.35,y+1.00,z-.21,1.32,.08,.08,[.80,.70,.34],2));m.cub(box(-.25+slide*2.35,y+1.72,z-.21,.50,.29,.07,[.10,.17,.19],0));}
 m.cub(box(-2,y-.12,8.85,4,.12,4,[.24,.3,.34],1));m.cub(box(-2,y,12.85,4,1.1,.12,[.24,.3,.34],1));m.cub(box(-2,y,8.85,.1,1.1,4,[.24,.3,.34],1));m.cub(box(1.9,y,8.85,.1,1.1,4,[.24,.3,.34],1));
 m.cub(box(-.47,y+2.55,z-.15,.94,.18,.12,active?[.36,.95,.62]:[.89,.27,.15],3));
 // Exit pictogram: arrow toward the doorway.
 m.cub(box(-.32,y+2.605,z-.29,.64,.04,.03,[.9,.95,.90],3));
 m.cub(box(-.04,y+2.57,z-.29,.09,.11,.03,[.9,.95,.90],3));
}
function makeRenderer(view){
 const canvas=document.createElement('canvas');canvas.width=g.XscapeSD.renderWidth;canvas.height=canvas.width*244/512;
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true});
 if(!gl)return null;
 const vs=`#version 300 es
 precision highp float;in vec3 pos;in vec3 normal;in vec3 col;in float mat;in vec2 uv0;uniform mat4 vp;out vec3 p;out vec3 n;out vec3 c;out float material;out vec2 uvCharacter;void main(){p=pos;n=normal;c=col;material=mat;uvCharacter=uv0;gl_Position=vp*vec4(pos,1.);}`;
 const fs=`#version 300 es
 precision highp float;in vec3 p;in vec3 n;in vec3 c;in float material;uniform vec3 eye;uniform float alarm;uniform sampler2D materials;uniform sampler2D characterTex;uniform sampler2D signTex,cityTex,roomTex,oilTex,pressTex,serviceTex;in vec2 uvCharacter;out vec4 frag;
 uniform vec4 blockMode,officeShadow;
 uniform vec3 beamDir;
 uniform vec4 patrol[4];
 float beam(vec3 delta,vec3 aim){
  float d=length(delta);
  return smoothstep(.895,.969,dot(normalize(delta),aim))/(1.+.037*d*d);
 }
 float hash(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
 float detail(vec2 uv,vec2 cell,float mid){vec2 tile=fract(uv)*.47+cell*.5+.015;vec3 tex=textureGrad(materials,tile,dFdx(uv)*.47,dFdy(uv)*.47).rgb;return clamp(dot(tex,vec3(.299,.587,.114))/mid,.56,1.5);}
 void main(){vec3 nn=normalize(n);vec2 uv=abs(nn.y)>.52?p.xz:abs(nn.x)>.52?p.zy:p.xy;float diffuse=.67+.35*max(0.,dot(nn,normalize(vec3(-.4,.85,-.37))))+.12*abs(nn.z);float h=mod(p.y,3.2);float shade=.86+.14*cos((h-2.6)*.9);vec3 base=c;
 if(material>19.5){
  vec3 color=texture(serviceTex,vec2(gl_FrontFacing?1.-uvCharacter.x:uvCharacter.x,uvCharacter.y)).rgb;
  float dist=length(eye-p);vec3 tint=blockMode.y>.5?vec3(.11,.17,.26):vec3(.83,.9,.95);
  tint+=vec3(1.7,1.56,1.25)*blockMode.z*beam(p-eye,beamDir);
  frag=vec4(mix(color*tint*diffuse,vec3(.025,.045,.07),min(.68,dist*.018)),1.);return;
 }
 if(material>.5&&material<1.5){float grit=hash(floor(p*95.));float cloud=sin(p.x*11.+sin(p.z*7.))*sin(p.y*8.+p.z*6.);float joint=1.;if(abs(nn.y)<.5){float u=abs(nn.x)>.5?p.z:p.x;float row=fract(p.y/1.60);float seam=fract((u+floor(p.y/1.60)*.65)/2.30);if(row<.009||seam<.006)joint=.70;}else{vec2 tile=fract(p.xz*1.9);if(tile.x<.025||tile.y<.025)joint=.78;}
 base*=joint*(.91+.07*grit+.02*cloud)*detail(uv*.72,abs(nn.y)>.52?vec2(1.,0.):vec2(0.,0.),abs(nn.y)>.52?.30:.47);}
 if(material>1.5&&material<2.5){base*=detail(uv*1.1,vec2(0.,1.),.43);diffuse+=.16*pow(abs(dot(nn,normalize(eye-p))),8.);}
 if(material>6.5){
  float y=p.y-9.6;
  if(material<7.5){
   vec3 dir=normalize(p-eye);
   vec2 st=vec2(.5-.047*p.x-.257*dir.x,.49-.238*(y-1.785)-.202*dir.y);
   frag=vec4(texture(cityTex,st).rgb*1.14+vec3(.014,.019,.032),1.);return;
  }
  vec3 tex;
  if(material>11.5){
   float offset=p.x<0.?-3.77:3.04;
   vec2 page=vec2(1.-(p.x-offset)/.75,1.-mod(p.z-11.44,.69)/.61);
   tex=texture(pressTex,vec2(clamp(page.x,.001,.999),.5*clamp(page.y,.004,.996)+(p.x<0.?0.:.5))).rgb;
  }else if(material>10.5){
   tex=texture(oilTex,vec2((15.60-p.z)/1.30,(2.61-y)/1.7)).rgb;
   tex*=.92+.34*smoothstep(.8,2.6,y);
  }else if(material>9.5){
   tex=texture(roomTex,vec2(.506+.487*fract((p.z-9.)/4.),.409+.583*(1.-y/3.))).rgb;
  }else if(material>8.5){
   tex=texture(roomTex,vec2(.005+.49*(p.z-10.4)/3.,.407+.586*(1.-(y-.1)/2.68))).rgb;
  }else{
   tex=texture(roomTex,vec2(.506+.49*(p.x+3.7)/7.4,.005+.392*(p.z-9.7)/6.35)).rgb;
   vec2 dist=max(abs(p.xz-vec2(0.,14.))-vec2(1.63,.65),0.);
   tex*=.94-.69*exp(-3.7*length(dist))-.26*exp(-3.*length(p.xz-vec2(0.,15.4)));
  }
  frag=vec4(tex,1.);return;
 }
 if(material>5.5){frag=texture(signTex,vec2(gl_FrontFacing?1.-uvCharacter.x:uvCharacter.x,uvCharacter.y));return;}else if(material>4.5){base=texture(characterTex,uvCharacter).rgb;diffuse=max(.76,diffuse);}else if(material>3.5){base*=detail(uv*3.0,vec2(1.,1.),.49);}else if(material>2.5){if(blockMode.x>.5 && blockMode.y>.5 && base.b>.85 && base.r>.65)base*=.056;
 frag=vec4(base,1.);return;}
 if(p.z>9.03 && p.y>9.59 && p.y<12.8){
 float lamp=1.0/(1.0+2.0*distance(p,vec3(-1.35,10.94,14.12)));
 base*=vec3(1.13,1.01,.92)+vec3(1.5,.87,.23)*lamp;
 if(material<.5 && c.r>c.g*1.6&&c.r>.2&&c.r<.52){
 vec2 grain=fract(uv*vec2(.31,.53));
 base=mix(base,texture(roomTex,vec2(.006,.01)+grain*vec2(.485,.38)).rgb*vec3(1.,1.5,1.3),.65);
 }
 if(material<.5 && c.r>.86 && c.b<.35)base+=vec3(.69,.45,.16)*pow(abs(dot(nn,normalize(eye-p))),12.);
 if(p.y>10.49&&p.y<10.53)base*=1.-.53*exp(-5.*length(p.xz-vec2(1.,13.62)));
 }
 if(officeShadow.w>.5&&abs(p.y)<.005){
  vec2 delta=(p.xz-officeShadow.xy)*vec2(1.,1.38);
  float h=officeShadow.z;
  base*=1.-.49*exp(-dot(delta,delta)/(.14+.21*h))/(1.+1.45*h);
 }
 vec3 light=mix(vec3(.95,.98,1.),vec3(1.13,.53,.45),alarm*.48);
 float fog=clamp(length(eye-p)/34.,0.,.50);vec3 rgb=mix(base*diffuse*shade*light,vec3(.11,.15,.19),fog);
 if(blockMode.x>.5){
   float d=length(eye-p);
   vec3 tint=vec3(.85,.96,1.07)*(.78+.18*cos(p.z*1.57));
   if(blockMode.y>.5)tint=vec3(.135,.22,.37)+vec3(.09,.13,.22)*max(0.,1.-d*.15);
   float beacon=length(vec3(abs(p.x)-5.65,p.y-2.37,mod(p.z,4.)-2.));
   tint+=vec3(1.7,.08,.02)*blockMode.w/(1.+beacon*beacon);
   tint+=vec3(1.6,1.51,1.23)*blockMode.z*beam(p-eye,beamDir);
   for(int i=0;i<4;i++){
    if(patrol[i].y<0.)continue;
    vec3 delta=p-patrol[i].xyz;
    float a=patrol[i].w;
    tint+=vec3(1.33,1.16,.83)*beam(delta,normalize(vec3(sin(a),-.25,-cos(a))));
   }
   if(d<1.1)tint=max(tint,vec3(.63,.67,.73));
   rgb=mix(base*diffuse*shade*tint,vec3(.048,.084,.144),min(.68,d*.023));
  }
 frag=vec4(rgb,1.);}
 `;
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
 const materialTex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,materialTex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,materialImage);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
 gl.uniform1i(gl.getUniformLocation(prog,'materials'),0);
 const characterTex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,characterTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,characterImage);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(gl.getUniformLocation(prog,'characterTex'),1);
 // Depth-tested guard artwork, exactly the same atlas and individual animation
 // frames as the rest of XSCAPE. Transparent pixels do not occlude the scene.
 const spriteProg=gl.createProgram();
 gl.attachShader(spriteProg,shader(gl.VERTEX_SHADER,`#version 300 es
 precision highp float;in vec3 pos;in vec2 uv;uniform mat4 vp;out vec2 texcoord;void main(){texcoord=uv;gl_Position=vp*vec4(pos,1.);}`));
 gl.attachShader(spriteProg,shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;in vec2 texcoord;uniform sampler2D atlas;uniform vec3 tint;uniform vec3 garment;out vec4 frag;void main(){vec4 t=texture(atlas,texcoord);if(t.a<.32)discard;vec3 c=t.rgb;if(c.b>c.r*1.12&&c.b>c.g*.98)c*=garment;frag=vec4(c*tint,1.);}`));
 gl.linkProgram(spriteProg);if(!gl.getProgramParameter(spriteProg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(spriteProg));
 const atlasTex=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,atlasTex);const maxTex=gl.getParameter(gl.MAX_TEXTURE_SIZE);let atlasSource=view.atlas;if(Math.max(view.atlas.width,view.atlas.height)>maxTex){const small=document.createElement('canvas'),s=Math.min(maxTex/view.atlas.width,maxTex/view.atlas.height);small.width=Math.floor(view.atlas.width*s);small.height=Math.floor(view.atlas.height*s);small.getContext('2d').drawImage(view.atlas,0,0,small.width,small.height);atlasSource=small;}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlasSource);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const frontTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,frontTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,guardFrontImage);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const armedTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,armedTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,armedImage);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const spriteBuffer=gl.createBuffer(),sp=gl.getAttribLocation(spriteProg,'pos'),su=gl.getAttribLocation(spriteProg,'uv'),sv=gl.getUniformLocation(spriteProg,'vp'),st=gl.getUniformLocation(spriteProg,'tint');
 gl.useProgram(spriteProg);gl.uniform1i(gl.getUniformLocation(spriteProg,'atlas'),2);gl.useProgram(prog);
 let patrolAtlas,patrolTex;
 function preparePatrol(){
  if(patrolAtlas)return;
  patrolAtlas=g.BlockC.patrolArt(view,guardFrontImage);
  patrolTex=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,patrolTex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,patrolAtlas.sheet);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 }
 let inmateTex,inmateFrames;
 function prepareInmates(){
  if(inmateTex)return;
  const c=document.createElement('canvas');c.width=inmateImage.width;c.height=inmateImage.height;
  const ctx=c.getContext('2d');ctx.drawImage(inmateImage,0,0);
  const a=ctx.getImageData(0,0,c.width,c.height).data,w=c.width,h=c.height;
  inmateFrames=[];
  for(let row=0;row<2;row++)for(let col=0;col<4;col++){
   let l=w,r=0,t=h,b=0;
   for(let y=row*h/2;y<(row+1)*h/2;y++)for(let x=col*w/4;x<(col+1)*w/4;x++)if(a[(y*w+x)*4+3]>100){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
   inmateFrames.push({u:l/w,v:t/h,du:(r-l+1)/w,dv:(b-t+1)/h,ratio:(r-l+1)/(b-t+1)})
  }
  inmateTex=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,inmateTex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,inmateImage);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 }
 function drawInmates(e,vp){
  prepareInmates();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,inmateTex);
  gl.useProgram(spriteProg);gl.uniformMatrix4fv(sv,false,vp);
  gl.uniform3fv(gl.getUniformLocation(spriteProg,'garment'),[1,1,1]);
  for(const f of g.BlockC.residentPoses(e)){
   const a=inmateFrames[f.col+(f.walk?4:0)],H=f.height,W=H*a.ratio,r=unit([e.p.z-f.z,0,f.x-e.p.x]),base=[f.x,f.y+.018,f.z];
   const L=add(base,mul(r,-W/2)),R=add(base,mul(r,W/2)),T=[0,H,0];
   const u0=a.u+(f.flip?a.du:0),u1=a.u+(f.flip?0:a.du),v0=a.v,v1=a.v+a.dv;
   const lit=e.dark&&e.flash<=e.time?(e.on&&dot(unit(sub(base,e.eye())),e.forward())>.87?[.87,.88,.92]:[.32,.42,.59]):[.82,.85,.9];
   gl.uniform3fv(st,lit);
   const verts=[...L,u0,v1,...R,u1,v1,...add(R,T),u1,v0,...L,u0,v1,...add(R,T),u1,v0,...add(L,T),u0,v0];
   gl.bindBuffer(gl.ARRAY_BUFFER,spriteBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STREAM_DRAW);gl.enableVertexAttribArray(sp);gl.vertexAttribPointer(sp,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(su);gl.vertexAttribPointer(su,2,gl.FLOAT,false,20,12);gl.drawArrays(gl.TRIANGLES,0,6);
  }
 }
 let modelRenderer=null,modelEye=[0,1.6,0],modelAim=[0,0,-1];
 try{modelRenderer=g.XscapeGuardModels?.renderer(gl)}catch(err){console.warn('3D guard renderer unavailable',err)}
 gl.useProgram(prog);
 function billboard(e,f,vp,grip){
  if(e.time<f.readyAt&&!f.entered&&!f.entering)return;
  if(modelRenderer?.draw(e,f,vp,modelEye,modelAim))return;
  if(f.modelVariant>=2)return;
  const row=f.row,art=view.art,dead=f.hp<=0,age=e.time-f.hitAt;
  let name='guards',frame=row*4,ref=art.guards[row*4],scale=(row===1?1.86:1.75)*f.scale/ref.height;
  if(dead){name='falls';frame=row*4+Math.min(3,Math.floor(Math.max(0,e.time-f.downAt)*11));scale*=.87*ref.height/art.falls[row*4].height}
  else if(age<.36){frame=row*4+3}
  else if(f.wind){name='actions';frame=row*6+Math.min(2,Math.floor((1-clamp((f.wind-e.time)/.54,0,1))*3));}
  else if(f.recover>e.time){name='actions';frame=row*6+3;}
  else if(f.moving||f.entering){name='walk';frame=row*6+Math.floor(f.phase)%6}
  const a=art[name][frame];if(!a)return;
  const r=unit([e.p.z-f.z,0,f.x-e.p.x]),toViewer=unit([e.p.x-f.x,0,e.p.z-f.z]);
  const armed=!dead&&(f.kind==="ranged"||f.kind==="baton");
  const facing=dot(toViewer,[Math.sin(f.face),0,-Math.cos(f.face)]),front=!dead&&(armed||facing>.52||(!f.moving&&!e.lockdown)||f.wind||f.recover>e.time);
  const lateral=dot(r,[Math.sin(f.face),0,-Math.cos(f.face)]);
  if(Math.abs(lateral)>.24)f.artFlip=lateral<0;
  const flipped=front?false:!!f.artFlip;
  const col=age<.36?5:f.wind||f.recover>e.time?4:f.moving||f.entering?Math.floor(f.phase)%4:0;
  const W=grip?grip.w:front?256/282*(row===1?1.86:1.75)*f.scale:a.width*scale,H=grip?grip.h:front?320/282*(row===1?1.86:1.75)*f.scale:a.height*scale;
  // Clip billboard edges to the jambs while crossing, even at grazing view angles.
  const half=W/2,atDoor=f.breach&&Math.abs(f.z-8.94)<.68;
  const edge=t=>atDoor&&Math.abs(r[0])>.001?clamp((Math.sign(f.x)*2.5+t-f.x)/r[0],-half,half):Math.sign(t)*half;
  const left=Math.min(edge(-.75),edge(.75)),right=Math.max(edge(-.75),edge(.75));
  const base=[f.x,f.y+.012,f.z],L=add(base,mul(r,left)),R=add(base,mul(r,right)),T=[0,H,0];
  const spriteRow=armed?Number(f.kind==='baton'):row,rows=armed?2:3;
  let u0=front?col/6:(a.x+(flipped?a.w:0))/view.atlas.width,u1=front?(col+1)/6:(a.x+(flipped?0:a.w))/view.atlas.width,v0=front?spriteRow/rows:a.y/view.atlas.height,v1=front?(spriteRow+1)/rows:(a.y+a.h)/view.atlas.height;
  if(grip){
   const {pose,mirror}=grip;
   u0=pose.u+(mirror?pose.du:0);u1=pose.u+(mirror?0:pose.du);v0=pose.v;v1=v0+pose.dv
  }
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,grip?patrolTex:armed?armedTex:front?frontTex:atlasTex);
  const uL=u0+(u1-u0)*(.5+left/W),uR=u0+(u1-u0)*(.5+right/W);
  const verts=[...L,uL,v1,...R,uR,v1,...add(R,T),uR,v0,...L,uL,v1,...add(R,T),uR,v0,...add(L,T),uL,v0];
  gl.useProgram(spriteProg);gl.uniformMatrix4fv(sv,false,vp);gl.uniform3fv(gl.getUniformLocation(spriteProg,'garment'),[[1,1,1],[.86,1.2,.77],[1.16,1.08,.90],[.83,.92,1.24]][f.uniform??0]);gl.uniform3fv(st,e.dark&&!e.on?[.49,.6,.77]:age<.13?[1.32,1.13,1.08]:[.93,.97,1]);gl.bindBuffer(gl.ARRAY_BUFFER,spriteBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STREAM_DRAW);gl.enableVertexAttribArray(sp);gl.vertexAttribPointer(sp,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(su);gl.vertexAttribPointer(su,2,gl.FLOAT,false,20,12);gl.drawArrays(gl.TRIANGLES,0,6);
 }

 // Small label atlas in the same 2002-era visual language; these are real wall surfaces.
 const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=2048;
 const sc=signCanvas.getContext('2d');const captions=['','SERVICE','SECURITY','MAINTENANCE','CONTROL','LOCKERS','LEVEL 01|ADMINISTRATION','LEVEL 02|CELL BLOCK A','LEVEL 03|MEDICAL & SERVICES','LEVEL 04|SECURITY CONTROL','LEVEL 05|ROOF ACCESS','↑  STAIRS UP','ROOF ACCESS  →','CHICAGO STATE PRISON|AUTHORIZED PERSONNEL ONLY',"DOM SHELDON | STATE’S ATTORNEY · PRIVATE OFFICE",'SIDE EXIT','WORKSHOP / SERVICE','MACHINERY / STORAGE','STAIRWELL','1  WASHERS','2  EXTRACTOR','3  LIGHTS','4  DOOR LATCH','5  DRYERS','CELL 6','SERVICE CORRIDOR','MAINTENANCE / EXIT','← STORES','ELECTRICAL →','← RECORDS','PUMPS / EQUIPMENT →','EXIT SECURITY'];
 for(let i=0;i<captions.length;i++){
  const y=i*64,lines=captions[i].split('|');
  sc.fillStyle=i===12?'#184c3a':i===13?'#263137':'#202f36';sc.fillRect(0,y,512,64);
  sc.strokeStyle='#9eadad';sc.lineWidth=2;sc.strokeRect(4,y+4,504,56);
  sc.fillStyle=i===12?'#caf6d9':'#e5e9d8';sc.textAlign='center';sc.textBaseline='middle';
  if(lines.length===2){
   sc.font=i===13?'bold 30px monospace':'bold 22px monospace';sc.fillText(lines[0],256,y+22,478);
   sc.font=i===13?'17px monospace':'bold 25px monospace';sc.fillStyle='#b8c5c6';sc.fillText(lines[1],256,y+46,478);
  }else{sc.font='bold 34px monospace';sc.fillText(lines[0],256,y+34,485);}
  // Four physical fixing screws on the same plain metal sign.
  sc.fillStyle='#b4bdba';for(const x of [12,500])for(const yy of [y+12,y+52]){sc.beginPath();sc.arc(x,yy,2.1,0,TAU);sc.fill();}
 }

 const signTex=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,signTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,signCanvas);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(prog,'signTex'),3);
 const loc=Object.fromEntries(['pos','normal','col','mat','uv0'].map(n=>[n,gl.getAttribLocation(prog,n)]));const uniforms=Object.fromEntries(['vp','eye','alarm','officeShadow'].map(n=>[n,gl.getUniformLocation(prog,n)]));
 const press=document.createElement('canvas');press.width=768;press.height=1248;
 const pc=press.getContext('2d');
 for(let i=0;i<2;i++){
  pc.fillStyle='#efe2c6';pc.fillRect(0,0,768,624);pc.fillStyle='#241f1a';pc.textAlign='center';
  pc.font='bold 64px Georgia';pc.fillText(i?'The Chicago Herald':'Chicago Daily News',384,77,710);
  for(const y of [92,99,181])pc.fillRect(24,y,720,3);
  pc.font='bold 52px Georgia';pc.fillText(i?'JUSTICE OR REVENGE?':'JACKSON VS. SHELDON',384,160,700);
  pc.save();pc.filter='grayscale(1) sepia(.35)';pc.drawImage(i?skyline:portrait,0,0,i?skyline.width:portrait.width,i?skyline.height:portrait.height*.7,24,202,350,253);pc.restore();
  for(let col=0;col<4;col++)for(let row=col<2?24:0;row<36;row++){
   pc.fillRect(25+col*181,203+row*11,160-(row%7===5?46:row*13%16),4);
  }
  pc.translate(0,624);
 }
 for(const [i,name,im] of [[4,'cityTex',skyline],[5,'roomTex',interior],[6,'oilTex',portrait],[7,'pressTex',press]]){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(prog,name),i);
 }
 gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,serviceImage);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.uniform1i(gl.getUniformLocation(prog,'serviceTex'),8);
 const fixed=mesh();officeDetails(fixed);for(const b of staticBoxes)fixed.cub(b);for(const l of labels)fixed.label(l);
 for(const [a,b]of rails){
  for(const [h,r]of [[1.03,.047],[.54,.025]])fixed.limb(add(a,[0,h,0]),add(b,[0,h,0]),r,r,[.39,.48,.53],2,6);
 }
 for(const s of signs){fixed.cub(box(s.x-.11,s.y-.15,s.z+.05,.92,1.17,.04,[.11,.16,.19],2));digit(fixed,s.f+1,s.x,s.y,s.z,.85,[.78,.87,.87]);}
 // Paint upward-wayfinding bands on every stair flight and tread nosings.
 for(const s of surfaces){if(s.z1-s.z0<.50){fixed.cub(box(s.x0+.09,s.y+.004,s.z0+.012,s.x1-s.x0-.18,.012,.045,[.70,.62,.34],2));}}
 // Signs on the front and back faces of the stairs can be read from either entry direction.
 for(let f=0;f<5;f++){
  const y=f*H;fixed.cub(box(-3.63,y+1.88,2.52,.04,.34,.92,[.12,.21,.25],2));
  fixed.cub(box(-3.58,y+2.01,2.63,.025,.055,.68,[.65,.91,.92],3));
  if(f<4){fixed.cub(box(-3.63,y+2.12,-.75,.035,.28,1.1,[.12,.21,.25],2));}
 }
 const stat=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,stat);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(fixed.v),gl.STATIC_DRAW);
 let blockBuffer,blockCount;const adventureBuffers=new Map();
 const blockMode=gl.getUniformLocation(prog,'blockMode'),beamDir=gl.getUniformLocation(prog,'beamDir'),patrol=gl.getUniformLocation(prog,'patrol[0]');
 const dynamic=gl.createBuffer();
 function drawBuffer(buf,count){gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(const [n,size,offset]of [['pos',3,0],['normal',3,12],['col',3,24],['mat',1,36],['uv0',2,40]]){gl.enableVertexAttribArray(loc[n]);gl.vertexAttribPointer(loc[n],size,gl.FLOAT,false,48,offset)}gl.drawArrays(gl.TRIANGLES,0,count);}
 function drawDynamic(m){if(!m.v.length)return;gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STREAM_DRAW);drawBuffer(dynamic,m.v.length/12);}
 const steel=[.27,.36,.43],navy=[.13,.21,.31],black=[.10,.115,.135];
 function guardFX(m,f,e){
  if(!f.entered&&!f.entering)return;
  const r=unit([e.p.z-f.z,0,f.x-e.p.x]),o=[f.x,f.y+1.94*f.scale,f.z],up=[0,1,0],n=unit(cross(r,up));
  if(f.hp>0){
   if(f.armored&&modelRenderer?.ready(e,f)){const forward=[Math.sin(f.face),0,-Math.cos(f.face)],right=[Math.cos(f.face),0,Math.sin(f.face)],up=[0,1,0],center=add([f.x,f.y+1.04*f.scale,f.z],mul(forward,.58*f.scale));
    m.oriented(center,right,up,forward,.64*f.scale,1.03*f.scale,.072,[.12,.19,.23],2);
    m.oriented(add(center,mul(forward,.046)),right,up,forward,.53*f.scale,.23*f.scale,.022,[.27,.39,.45],2);
   }
   const ratio=f.hp/f.maxHP;m.oriented(o,r,up,n,.52,.057,.024,[.11,.15,.17],3);m.oriented(add(o,mul(r,(ratio-1)*.245)),r,up,n,.49*ratio,.025,.032,f.armored?[.72,.8,.90]:[.92,.67,.23],3);
   if(e.time-f.firedAt<.095){const forward=[Math.sin(f.face),0,-Math.cos(f.face)],q=add([f.x,f.y+1.27*f.scale,f.z],mul(forward,.48));m.limb(q,add(q,mul(forward,.29)),.095,.015,[1,.72,.28],3,7);}
   if(f.wind)m.oriented(add(o,[0,.13,0]),r,up,n,.085,.14,.025,[1,.37,.15],3);
  }
  const age=e.time-f.hitAt;if(age<.22){const pt=[f.x,f.y+1.15,f.z],fade=1-age/.22;for(let i=0;i<7;i++){const a=i*TAU/7;const q=add(pt,add(mul(r,Math.cos(a)*(.18+age*1.5)),[0,Math.sin(a)*(.18+age*1.5),0]));m.limb(q,add(q,add(mul(r,Math.cos(a)*.11),[0,Math.sin(a)*.11,0])),.021*fade,.005,[1,.79,.43],3,5);}}
 }
 // Local axes follow the grip, so the fingers and the held model move together.
 function carry(m,e,q,right,up,f,side,toss){
  const lamp=side<0,item=lamp?'FLASHLIGHT':e.throwItem&&toss?e.throwItem:e.bag[0];
  const lift=lamp?e.lightLift:e.itemLift;
  if(!item||lift<=.001)return;
  const skin=[.76,.51,.39],lit=[.88,.65,.49],shade=[.61,.38,.29];
  const origin=q(side*((lamp?.34:.295)-.10*toss),-.326-(1-lift)*.24+(lamp?0:.076)+toss*.105,.58+.28*toss);
  const inward=mul(right,-side);
  const axis=lamp?unit(add(f,mul(inward,.47))):unit(add(up,mul(f,.14)));
  const inner=unit(sub(inward,mul(axis,dot(axis,inward))));
  const top=lamp?up:unit(cross(inner,axis));
  const pos=(x,y,z)=>add(origin,add(mul(inner,x),add(mul(top,y),mul(axis,z))));
  const palm=pos(-.048,-.008,-.012),wrist=add(palm,add(mul(f,-.072),mul(up,-.037)));
  const elbow=q(side*.405,-.53,.20);
  m.limb(elbow,wrist,.081,.043,[.89,.37,.09],4,14);
  m.limb(wrist,add(wrist,mul(unit(sub(elbow,wrist)),.038)),.046,.049,[.59,.23,.055],4,14);
  m.limb(wrist,palm,.036,.035,skin,0,12);
  m.oval(palm,[inner,top,axis],[.03,.043,.058],skin);
  const coin=item==='COIN',r=lamp?.038:coin?.013:.052;
  if(!toss)g.BlockC.prop(m,item,coin?pos(.001,.012,.057):lamp?origin:pos(0,0,-.076),coin?inner:axis);
  const joint=(a,b,c,rad)=>{m.limb(a,b,rad,rad*.96,c,0,9);m.oval(b,[inner,top,axis],[rad,rad,rad],c)};
  for(let i=0;i<4;i++){
   const z=.032-i*.021,h=i===3?.86:1;
   const root=pos(-.049,-.021,z),knuckle=pos(-r*.64,-r-.005,z),mid=pos(r*.64,-r-.005,z),end=pos(r+.006,-.006*h,z);
   joint(root,knuckle,skin,.012);joint(knuckle,mid,lit,.011);joint(mid,end,skin,.010);
   joint(end,pos(r+.004,.014*h,z),shade,.009)
  }
  const base=pos(-.05,.015,-.029),mid=pos(-.024,r+.007,-.008),tip=pos(.006,r+.008,coin?.052:.026);
  joint(base,mid,skin,.019);joint(mid,tip,lit,.015);
  m.oval(add(tip,mul(top,.012)),[inner,top,axis],[.009,.003,.011],[.95,.73,.60])
 }

 function body(m,e){
  const p=e.p,eye=e.eye(),f=e.forward(),right=[Math.cos(e.yaw),0,Math.sin(e.yaw)],up=unit(cross(right,f)), flat=[Math.sin(e.yaw),0,-Math.cos(e.yaw)],y=[0,1,0];
  const orange=[.89,.37,.09],seam=[.59,.23,.055],skin=[.81,.65,.54],shoe=[.14,.135,.13],age=e.time-e.attackAt,duration=e.attackKind==='kick'?.36:.26,a=age>=0&&age<duration?(age<.055?age/.055:Math.pow(1-(age-.055)/(duration-.055),1.6)):0,walk=Math.hypot(p.vx,p.vy)>.10?Math.sin(e.walkPhase):0;
  // Empty-body first person: no shoes, torso or idle legs.
  const q=(x,yy,z)=>add(eye,add(mul(right,x+walk*.009+e.sprintBlend*.045),add(mul(up,yy+.055+Math.abs(walk)*.012-e.sprintBlend*.12),mul(f,z-e.sprintBlend*.08))));
  // Independently animated shoulders, elbows and wrists keep the sleeves attached during melee.
  const club=e.attackKind==='baton'&&a>.02,punching=(e.attackKind==='punch'||club)&&a>.02,kicking=e.attackKind==='kick'&&a>.02,recoil=e.attackKind==='fire'&&age<.22?Math.sin(age/.22*Math.PI)*.11:0;
  const reaching=false;
  const gun=(!e.lockdown||e.service)&&equipped(e)==='blaster'&&!punching&&!kicking,rapid=e.rapidBlaster&&e.ammo>0;
  for(const side of [-1,1]){
   const punchOut=side===(e.attackSide||1)&&punching?a:0;
   const heldBaton=side===1&&e.baton&&equipped(e)==='baton'?batonHand(q,right,up,f,club?a:0):null;
   const shoulder=heldBaton?.shoulder||q(side*.20-punchOut*side*.035,-.34,-.11+.10*punchOut),elbow=heldBaton?.elbow||q(side*(.29-.14*punchOut),-.49+.23*punchOut,.21+.18*punchOut);
   const toss=e.throwAt&&e.time-e.throwAt<.4?Math.sin((e.time-e.throwAt)*Math.PI/.4):0;
   if(e.lockdown&&!(e.service&&(gun||punching||kicking||equipped(e)==='baton'))){carry(m,e,q,right,up,f,side,side>0?toss:0);continue;}
   const wrist=heldBaton?.wrist||(gun?(side===1?q(.24,-.40,.57-recoil):q(.005,-.405,.68-recoil)):q(side*(.19-.11*punchOut),-.32+.15*punchOut,.36+.34*punchOut));
   m.limb(shoulder,elbow,.075,.066,orange,4,12);m.limb(elbow,wrist,.065,.043,orange,4,12);
   m.limb(add(wrist,mul(unit(sub(elbow,wrist)),.050)),add(wrist,mul(unit(sub(wrist,elbow)),.018)),.047,.042,seam,0,12);
   const handAxis=heldBaton?.handAxis||(gun?unit(add(mul(f,side===1?.66:.35),add(mul(up,side===1?.20:.47),mul(right,side===1?-.55:.69)))):unit(sub(wrist,elbow)));
   const palmNormal=gun?unit(add(mul(right,side===1?.85:-.8),mul(up,.30))):up;
   const across=heldBaton?.across||unit(cross(handAxis,palmNormal)),normal=heldBaton?.normal||unit(cross(across,handAxis));
   const handColor=[.75,.57,.46],fingerColor=[.79,.61,.50],thumbColor=[.76,.59,.49],sideAxis=mul(across,side<0?-1:1);
   const hand=(x,y,z)=>add(wrist,add(mul(handAxis,x),add(mul(normal,y),mul(sideAxis,z))));
   m.oval(hand(.047,0,0),[handAxis,normal,sideAxis],[.059,.022,.042],handColor);
   // Four knuckles, finger segments and a separate opposed thumb.
   for(let i=0;i<4;i++){
    const z=(i-1.5)*.021,length=[.058,.069,.064,.049][i],p0=hand(.093,0,z),p1=heldBaton?hand(.119,-.011,z):hand(.113,-.012,z),p2=heldBaton?hand(.125,-.036,z):hand(.114+length*.22,-length*.48,z),p3=heldBaton?hand(.099,-.063,z):hand(.092,-length*.58,z);
    m.limb(p0,p1,.012,.011,fingerColor,0,8);m.limb(p1,p2,.011,.0105,fingerColor,0,8);m.limb(p2,p3,.0105,.0095,handColor,0,8);m.oval(p1,[handAxis,normal,sideAxis],[.013,.012,.011],fingerColor);m.oval(p3,[handAxis,normal,sideAxis],[.011,.010,.010],handColor);
   }
   const thumbBase=hand(.032,-.004,-.036),thumbJoint=hand(.061,-.022,-.055),thumbEnd=heldBaton?hand(.089,-.053,-.035):hand(.099,-.031,-.042);
   m.limb(thumbBase,thumbJoint,.017,.014,thumbColor,0,10);m.limb(thumbJoint,thumbEnd,.014,.012,thumbColor,0,9);m.oval(thumbJoint,[handAxis,normal,sideAxis],[.016,.015,.014],thumbColor);m.oval(thumbEnd,[handAxis,normal,sideAxis],[.013,.012,.012],thumbColor);
   if(heldBaton)batonMesh(m,heldBaton.grip,heldBaton.axis);
  }
  if(kicking){
   const hip=q(.18,-.78,-.14),knee=q(.15,-.75+.32*a,.08+.29*a),ankle=q(.12,-.78+.59*a,.22+.65*a);
   m.limb(hip,knee,.11,.086,orange,4,12);m.limb(knee,ankle,.083,.05,orange,4,12);
   m.oval(add(ankle,mul(f,.085)),[right,up,f],[.077,.065,.16],shoe);
  }
  if(gun){
   const o=q(.15,-.30,.74-recoil);
   // Upgraded fictional pulse device has twin rails and a warm energy core.
   if(rapid){for(const side of [-1,1]){m.oriented(q(.15+side*.10,-.29,.84-recoil),right,up,f,.055,.09,.43,[.44,.29,.12],2);m.oriented(q(.15+side*.10,-.245,.87-recoil),right,up,f,.027,.018,.28,[1,.69,.22],3);}m.oriented(q(.15,-.34,.77-recoil),right,up,f,.21,.055,.21,[.46,.36,.19],2);}
   m.oriented(o,right,up,f,.135,.105,.27,[.12,.20,.25],2);
   m.oriented(q(.15,-.282,.74-recoil),right,up,f,.118,.074,.29,[.29,.40,.46],2);
   m.oriented(q(.15,-.30,.92-recoil),right,up,f,.096,.092,.17,[.15,.22,.28],2);
   m.limb(q(.15,-.30,.98-recoil),q(.15,-.30,1.035-recoil),.052,.041,[.22,.31,.36],2,10);
   m.oriented(q(.15,-.30,1.04-recoil),right,up,f,.049,.043,.012,[.12,.90,1],3);
   m.oriented(q(.15,-.243,.73-recoil),right,up,f,.057,.014,.19,[.10,.77,.94],3);
   for(const side of [-1,1]){m.oriented(q(.15+side*.07,-.30,.76-recoil),right,up,f,.011,.033,.15,[.10,.65,.82],3);m.oriented(q(.15+side*.069,-.332,.69-recoil),right,up,f,.016,.018,.21,[.42,.50,.55],2);}
   m.oriented(q(.15,-.405,.66-recoil),right,up,f,.065,.16,.075,[.075,.09,.10],2);
   if(e.attackKind==='fire'&&age<.10)m.limb(q(.15,-.30,1.04),q(.15,-.30,1.24),.103,.012,[.49,.95,1],3);
  }
 }
 function modelLight(e,a,grip){
  if(!modelRenderer?.ready(e,a))return grip?.light||[0,-1,0,0];
  const face=a.face||0,scale=a.scale||1;return [a.x+Math.sin(face)*.38*scale+Math.cos(face)*.12,a.y+1.23*scale,a.z-Math.cos(face)*.38*scale+Math.sin(face)*.12,face];
 }
 return {canvas,render(e){
  const width=canvas.width,height=canvas.height;
  gl.viewport(0,0,width,height);gl.clearColor(.085,.11,.14,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(prog);
  const introShot=e.stairIntro?stairCinema(e):null,movie=e.officePhase==="call";
  const phone3d=movie&&g.XscapeOfficeCinema&&modelRenderer?.ready(e,{modelVariant:3})?g.XscapeOfficeCinema.sheldonCall(e.sceneTime,Y):null;
  e.cinematicPhone3D=!!phone3d;
  const cinematic=introShot?.camera||e.cinematicCamera||phone3d?.camera||(movie&&g.XscapeOfficeCinema?.surveillanceShot(e.sceneTime,Y)),eye=cinematic?.eye||(movie?[1.32,Y+1.47,14.83]:e.eye()),aim=cinematic?.forward||(movie?unit([.24,0,1]):e.forward()),vp=camera(eye,aim,width/height,cinematic?.fov??.60);modelEye=eye;modelAim=aim;gl.uniformMatrix4fv(uniforms.vp,false,vp);gl.uniform3fv(uniforms.eye,eye);gl.uniform1f(uniforms.alarm,e.floor<1?0:e.floor<3?.12:e.floor===3?.30:.55+.45*Math.sin(e.time*5)**2);
  const subject=e.office3d&&e.cinematicActors?.[0];
  if(subject)gl.uniform4f(uniforms.officeShadow,subject.x,subject.z,subject.y,1);
  else gl.uniform4f(uniforms.officeShadow,0,0,0,0);
  if(e.service||e.cell3d){
   const art=e.geometry;
   if(!adventureBuffers.has(art)){const scene=mesh();art.fixed(scene);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(scene.v),gl.STATIC_DRAW);adventureBuffers.set(art,{buffer,count:scene.v.length/12})}
   const scene=adventureBuffers.get(art);
   gl.uniform4f(blockMode,1,e.dark||e.isolated?1:0,e.on?.9:0,e.blackoutFlash>e.time?1:0);gl.uniform3fv(beamDir,e.forward());
   preparePatrol();const grips=e.fighters.map(a=>a.hp>0&&!(e.service&&(a.wind||e.time-a.hitAt<.36))?g.BlockC.patrolPose(e,a,patrolAtlas.poses):null),lights=grips.flatMap((p,i)=>p?modelLight(e,e.fighters[i],p):[0,-1,0,0]);while(lights.length<16)lights.push(0,-1,0,0);gl.uniform4fv(patrol,lights);
   drawBuffer(scene.buffer,scene.count);const props=mesh();art.dynamic(props,e);drawDroppedBatons(props,e);drawDynamic(props);
   e.fighters.forEach((a,i)=>billboard(e,a,vp,grips[i]));
   if(e.cinematicActors){for(const a of e.cinematicActors)billboard(e,a,vp);return;}
   gl.useProgram(prog);gl.clear(gl.DEPTH_BUFFER_BIT);const hands=mesh();body(hands,e);drawDynamic(hands);return;
  }
  if(e.lockdown){
   if(!blockBuffer){
    const map=mesh();g.BlockC.fixed(map);blockCount=map.v.length/12;
    blockBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,blockBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(map.v),gl.STATIC_DRAW)
   }
   gl.uniform4f(blockMode,1,e.flash>e.time?0:+e.dark,e.on?.36+.86*Math.min(1,e.battery/15):0,e.stage?.62+.38*Math.sin(e.time*4):0);
   gl.uniform3fv(beamDir,e.forward());
   preparePatrol();
   const grips=e.fighters.map(a=>g.BlockC.patrolPose(e,a,patrolAtlas.poses));
   const lights=grips.flatMap((p,i)=>modelLight(e,e.fighters[i],p));
   while(lights.length<16)lights.push(0,-1,0,0);
   gl.uniform4fv(patrol,lights);
   drawBuffer(blockBuffer,blockCount);
   const props=mesh();g.BlockC.dynamic(props,e);drawDynamic(props);drawInmates(e,vp);
   e.fighters.forEach((a,i)=>billboard(e,a,vp,grips[i]));
   gl.useProgram(prog);gl.clear(gl.DEPTH_BUFFER_BIT);
   const hands=mesh();body(hands,e);drawDynamic(hands);return
  }
  gl.uniform4f(blockMode,0,0,0,0);
  drawBuffer(stat,fixed.v.length/12);
  const m=mesh();furniture(m,e,phone3d);door(m,4,e.ready()&&e.floor===4,clamp((e.doorCharge||0)/2.6,0,1));
  // Visible gate attached between the stair rails (not a floating screen overlay).
  if(e.floor<4&&!e.stageOpen){const y=e.floor*H;for(let x=-3.56;x<-.62;x+=.29)m.cub(box(x,y,2.34,.045,2.20,.09,[.33,.42,.49],2));m.cub(box(-3.65,y+1.86,2.33,3.03,.09,.13,[.71,.66,.48],2));m.cub(box(-3.65,y+.09,2.33,3.03,.08,.13,[.57,.62,.65],2));}
  for(const d of e.doors){
   const y=d.f*H,len=1.68,lo=d.lo+1.85*d.open;
   if(len>.01){m.cub(box(d.x,y,lo,.18,2.34,len,[.26,.39,.42],2));
   if(len>.50){m.cub(box(d.x-.018,y+1.58,lo+.18,.216,.40,Math.min(.70,len-.23),[.095,.15,.18],0));m.cub(box(d.x-.025,y+1.57,lo+.15,.23,.035,Math.min(.76,len-.17),[.68,.74,.72],2));}
   m.cub(box(d.x-.035,y+1.06,lo+Math.max(0,len-.22),.25,.085,.14,[.73,.65,.38],2));}
   m.cub(box(d.x-.045,y+2.50,d.z-.12,.27,.11,.24,d.target?[.29,.94,.55]:[.88,.27,.17],3));
  }
  for(const q of e.supplies){
   if(q.taken||Math.abs(q.floor-e.floor)>1)continue;
   const y=q.floor*H+.23+Math.sin(e.time*2.7)*.035,weapon=q.kind==='weapon',col=weapon?[1,.68,.21]:[.29,.90,.88];
   m.cub(box(q.x-.29,q.floor*H+.012,q.z-.23,.58,.028,.46,[.18,.25,.27],2));
   for(const side of [-1,1]){m.cub(box(q.x+side*.28-.015,q.floor*H+.044,q.z-.23,.03,.016,.46,col,3));m.cub(box(q.x-.29,q.floor*H+.044,q.z+side*.22-.015,.58,.016,.03,col,3));}
   if(weapon){
    m.cub(box(q.x-.26,y,q.z-.09,.52,.12,.18,[.32,.37,.38],2));m.cub(box(q.x-.21,y+.12,q.z-.064,.43,.04,.13,col,3));m.cub(box(q.x-.15,y-.15,q.z-.06,.10,.17,.12,[.15,.20,.22],2));
    for(const side of [-1,1])m.cub(box(q.x+.22,y+.02,q.z+side*.07-.035,.13,.07,.07,[.68,.47,.21],2));
   }else{
    m.cub(box(q.x-.15,y-.12,q.z-.11,.30,.22,.22,[.17,.27,.29],2));
    for(let i=0;i<3;i++)m.cub(box(q.x-.11+i*.085,y-.08,q.z-.123,.05,.14,.025,col,3));
   }
  }
  drawDroppedBatons(m,e);for(const f of e.fighters)guardFX(m,f,e);
  for(const b of e.beams3)if(!b.melee)m.limb(b.a,b.b,.036,.014,b.enemy?[1,.30,.12]:b.rapid?[1,.76,.26]:[.35,.96,1],3,6);
  drawDynamic(m);
  for(const f of e.fighters)billboard(e,f,vp);
  if(introShot){if(e.sceneTime<16.1)billboard(e,introShot.actor,vp);return;}if(movie){if(phone3d)billboard(e,phone3d.actor,vp);return;}gl.useProgram(prog);const player=mesh();body(player,e);drawDynamic(player);
 },guardReady:(e,f)=>modelRenderer?.ready(e,f)};
}
const stairLines=[[1,5.25,'Attention all units. The fugitive has entered the main stairwell.'],[5.3,10.25,'By direct order of Dom Sheldon,','the capture-alive directive is revoked.'],[10.3,15.2,'You are authorized to open fire.','I repeat, weapons free.']];
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
function stairCinema(e){
 const t=e.sceneTime,x=e.p.x,z=e.p.z,y=e.p.y,face=e.yaw,beat=(a,b)=>smooth((t-a)/b),notice=beat(.6,.5),worry=beat(5.5,1.3),shock=beat(10.3,.46),resolve=beat(15.1,.9),scan=beat(12.1,.7)-beat(14.1,.8);
 const actor={modelVariant:3,x,y,z,face,clip:'Idle',clipTime:0,row:0,scale:1,hp:1,hitAt:-10,entered:true,phase:0,blink:Math.max(...[2.2,6.1,10.8,14.4,16.3].map(n=>Math.max(0,1-Math.abs(t-n)/.115))),handTension:.35*worry+.5*shock,expression:{brow:.64*notice+.42*shock,furrow:.28*notice+.75*worry+.37*resolve,asym:.48*worry+.35*shock,squint:.27*worry+.46*resolve,mouth:-.48*worry-.55*shock,up:.19*notice-.14*resolve,gaze:.20*scan-.10*resolve},turn:{head:[-.10*notice-.16*shock+.17*resolve,.20*notice+.65*scan-.19*resolve,.045*worry],chest:[.035*worry,.13*scan,0],spine:[.03*worry,0,0],upperarmR:[-.10*shock,0,.13*shock],upperarmL:[-.08*shock,0,-.06*shock]}};
 const f=[Math.sin(face),0,-Math.cos(face)],r=[Math.cos(face),0,Math.sin(face)],pt=(a,b,c)=>[x+r[0]*a+f[0]*c,y+b,z+r[2]*a+f[2]*c];
 let eye,target,fov;if(t<2.8){eye=pt(-2.2+.22*beat(0,2.8),1.76,2.7);target=pt(0,1.14,0);fov=.54;}else if(t<4.7){eye=[-2.0+.12*beat(2.8,1.9),2.1,7.4+.12*beat(2.8,1.9)];target=[-1.58,2.57,8.65];fov=.40;}else if(t<10.25){eye=pt(-.63+.11*beat(4.7,5.5),1.72,1.64-.19*beat(4.7,5.5));target=pt(0,1.53,0);fov=.42;}else if(t<15.2){eye=pt(.65-.13*beat(10.25,4.95),1.67,1.46-.18*beat(10.25,4.95));target=pt(0,1.56,0);fov=.38;}else{eye=pt(.72*(1-resolve),1.6+.1*(1-resolve),-1.10*(1-resolve));target=pt(0,1.60,5);fov=.60;}
 return {actor,camera:{eye,forward:unit(sub(target,eye)),fov}};
}
g.XscapeStairCinema={scene:stairCinema,lines:stairLines,duration:17.25};
const conversation=[
 [1.1,2.4,'Hello?'],[2.4,5.6,"You shouldn't be in my office, Jackson."],
 [5.55,7.2,'Sheldon…'],[7.2,9.3,'Put the file down.'],
 [10.96,13,'You knew I was innocent.'],[13,15.95,"You have no idea what you're dealing with."],
 [16.1,18.35,"Everybody’s gonna know the truth."],[18.7,21.4,"You won't leave this building."]
];
// Seconds from the start of sheldontelephoneseq.mp3. Frame 4 closes the lips.
const speechCues=[
 [1.35,1.87,[5,6,5,7,7]],
 [5.60,6.33,[5,6,5,4,7,5]],
 [10.98,12.58,[7,5,4,7,7,5,6,4,5,6,5,4,5,6,5,4,5]],
 [16.12,17.85,[6,5,4,5,6,5,4,6,5,7,7,4,5,4,7,7,5]]
];
function mouthAt(t){
 for(const [start,end,frames] of speechCues)
  if(t>=start&&t<end)return frames[Math.floor((t-start)*frames.length/(end-start))];
 return 4;
}
function cut(v,e){
 const c=v.c,t=e.sceneTime;
 if(e.news||e.officePhase==='file'){
  v.cinematic?.(t||e.time,24,268);
  const lines=e.news===1?['Chicago Daily News','JACKSON VS. SHELDON','Prosecutor Dom Sheldon presented no credible','evidence in court, defense lawyers say.','Was an innocent man sent to prison?']:
   e.news===2?['The Chicago Herald','JUSTICE OR REVENGE?','A missing letter has raised new questions about','Sheldon’s relentless pursuit of Jackson.','Who ordered the mail to be withheld?']:
   ['CONFIDENTIAL','MICHAEL JACKSON','Exhibit 06   /   Original surveillance tape','Time stamp confirms the defendant’s alibi.','WITHHOLD FROM DEFENSE  —  D. SHELDON'];
  v.rect(0,0,512,288,'#050813bf');c.save();c.translate(256,126);c.rotate(-.021);
  v.rect(-183,-92,366,184,'#eadcbb');c.textAlign='center';
  lines.forEach((s,i)=>{c.fillStyle=i===4&&!e.news?'#94291f':'#251f1e';c.font=['bold 27px Georgia','bold 23px Georgia','14px Georgia','14px Georgia','bold 14px Georgia'][i];c.fillText(s,0,[-56,-14,16,36,68][i],350)});
  for(const y of [-47,-44,-3])v.rect(-173,y,346,1,'#3b3027');c.restore();
  v.text(e.news?'E / USE · CLOSE':'“He knew… He knew I was innocent.”',256,259,17,'#ffeaca','center');return;
 }
 if(e.officePhase!=='call')return;
 if(!e.cinematicPhone3D&&g.XscapeOfficeCinema?.surveillanceShot(t,Y)){
  v.cinematic?.(t,24,250);
  v.rect(0,0,512,24,'#060811');v.rect(0,250,512,38,'#060811');return;
 }
 const i=conversation.findIndex(([a,b])=>t>=a&&t<b),talk=i>=0&&i%2===0;
 if(e.cinematicPhone3D){
  v.cinematic?.(t,24,250);
  v.rect(0,0,512,24,'#060811');v.rect(0,250,512,38,'#060811');
  if(i>=0){v.text(talk?'MICHAEL':'SHELDON',256,263,11,'#ebc07a','center');v.text(conversation[i][2],256,280,15,'#fff','center')}
  if(t<.2||t>22.5)v.rect(0,0,512,288,'rgba(0,0,0,'+clamp(t<.2?1-t*5:(t-22.5)*4,0,1)+')');return;
 }
 const frame=t<1.1?Math.floor(t/.275):t>=21.4?Math.min(15,12+Math.floor((t-21.4)*4)):talk?mouthAt(t):t>9.2&&t<10.6?11:t%3.1<.14?9:t%4<1?10:8;
 v.rect(0,0,512,288,'#12101c33');
 g.XscapeSilentArt.phoneFrame(v,frame,219,263,259);
 // Foreground desktop and cradle stay on the same plane throughout the call.
 c.drawImage(interior,10,60,interior.width*.47,interior.height*.12,0,219,512,31);
 v.rect(0,243,512,2,'#d39b51');v.rect(0,245,512,6,'#361c17');
 c.save();c.translate(324,232);c.transform(1,0,-.17,.54,0,0);
 v.rect(-43,-45,86,50,'#12151c');v.rect(-42,-51,84,48,'#323742');
 v.rect(-42,-51,84,2,'#69717e');v.rect(-41,-5,82,2,'#484e5a');
 v.rect(-35,-36,10,5,'#70a181');v.rect(25,-35,9,24,'#1a1e2a');
 for(let k=0;k<4;k++)v.rect(26,-34+k*6,7,3,'#9396a1');
 for(let n=0;n<12;n++)v.rect(-15+n%3*11,-35+Math.floor(n/3)*8,9,6,'#cbc2ad');
 for(const x of [-39,24])v.rect(x,-60,14,18,'#11141a');
 if(frame===0||frame===15){v.rect(-42,-64,83,12,'#191d26');for(const x of [-43,22])v.rect(x,-69,20,20,'#13161d')}
 c.restore();
 if(frame>0&&frame<15){
  const x0=({1:254,2:239,13:229,14:268})[frame]||224;
  const loops=Math.max(6,Math.round((286-x0)/3.3));
  c.save();c.lineCap='round';
  for(let i=0;i<=loops;i++){
   const u=i/loops,x=x0+(286-x0)*u,y=219+9*u+10*Math.sin(Math.PI*u);
   c.beginPath();c.ellipse(x,y,1.9,3.4,Math.atan2(9+31*Math.cos(Math.PI*u),286-x0),0,TAU);
   c.lineWidth=2.3;c.strokeStyle='#090911';c.stroke();c.lineWidth=1.25;c.strokeStyle='#32313d';c.stroke();
   c.beginPath();c.arc(x-.45,y-1.7,.76,0,TAU);c.fillStyle='#8c8a9a';c.fill();
  }
  c.restore();
 }
 v.cinematic?.(t,24,250);
 v.rect(0,0,512,24,'#060811');v.rect(0,250,512,38,'#060811');
 if(i>=0){v.text(talk?'MICHAEL':'SHELDON',256,263,11,'#ebc07a','center');v.text(conversation[i][2],256,280,15,'#fff','center')}
 if(t<.2||t>22.5)v.rect(0,0,512,288,'rgba(0,0,0,'+clamp(t<.2?1-t*5:(t-22.5)*4,0,1)+')');
}
function draw(v,e){
 const c=v.c;
 if(renderer===null){try{renderer=makeRenderer(v)||false}catch(err){console.error(err);renderer=false;}}
 if(renderer){
  renderer.render(e);c.drawImage(renderer.canvas,0,24,512,244);
 }else{
  v.rect(0,24,512,244,'#111a25');v.text('WEBGL 2 IS REQUIRED FOR THIS LEVEL',256,130,16,'#e5e9ef','center');
  v.text('Open in a browser with hardware acceleration.',256,155,13,'#c7d7e3','center');return;
 }
 if(e.service||e.cell3d){e.geometry.hud(v,e);prisonOverlay(v,e);return;}
 if(e.lockdown){g.BlockC.hud(v,e);prisonOverlay(v,e);return;}
 if(e.stairIntro){const t=e.sceneTime,line=stairLines.find(([a,b])=>t>=a&&t<b);v.cinematic?.(t,24,250);v.rect(0,0,512,24,'#060811');v.rect(0,250,512,38,'#060811');if(line){v.text('SECURITY PA',256,260,10,'#edc77a','center');v.text(line[2],256,line[3]?272:280,12,'#fff','center');if(line[3])v.text(line[3],256,284,12,'#fff','center');}return;}
 if(e.news||e.officePhase==="file"||e.officePhase==="call"){cut(v,e);return}
 if(e.time-e.lastDamage<.27){c.fillStyle='rgba(185,31,37,'+(.22*(1-(e.time-e.lastDamage)/.27))+')';c.fillRect(0,24,512,244)}
 v.rect(0,0,512,24,'#0c1320');v.text(String(g.XscapeCampaign?.number(e.index)||e.index+1).padStart(2,'0')+' · STAIRWELL',8,16,14,'#b7d9e3');v.text('FLOOR '+(e.floor+1)+' / 5',256,16,14,'#edce7e','center');v.text('LIVES '+e.lives,503,16,13,'#f3f5f6','right');
 const bar=(x,y,w,val,title,col)=>{v.rect(x,y,w,24,'#0c1421de');v.text(title,x+5,y+10,11,'#cbdbe2');v.rect(x+5,y+15,w-10,5,'#39434d');v.rect(x+5,y+15,(w-10)*clamp(val,0,1),5,col)};
 bar(8,31,102,e.health/100,'ENERGY '+Math.max(0,Math.ceil(e.health))+'%',e.health<30?'#e56555':'#83d2b2');if(e.rapidBlaster){bar(402,31,102,e.ammo/e.ammoMax,'AMMO '+e.ammo+' / '+e.ammoMax,'#f5c268');v.text(e.ammo?'RAPID PULSE':'STANDARD · RECHARGING',503,66,10,e.ammo?'#f5c268':'#76dfff','right');}else bar(402,31,102,e.charge/100,'BLASTER '+Math.floor(e.charge)+'%','#76dfff');
 const target=e.aimTarget,locked=e.aimAssist&&target&&target.f.hp>0,col=locked?'#78efcb':'#dce9e8c9';
 v.line(col,246,146,253,146);v.line(col,259,146,266,146);v.line(col,256,136,256,143);v.line(col,256,149,256,156);v.rect(255,145,2,2,col);
 if(locked){
  const d=sub(target.b,e.eye()),fd=e.forward(),r=[Math.cos(e.yaw),0,Math.sin(e.yaw)],u=unit(cross(r,fd)),z=dot(d,fd);
  if(z>.1){const x=256+dot(d,r)/z*122/Math.tan(.60),y=146-dot(d,u)/z*122/Math.tan(.60),sz=clamp(30/z,6,20);if(x>18&&x<494&&y>32&&y<259){for(const a of [-1,1])for(const b of [-1,1]){v.line(col,x+a*sz,y+b*sz,x+a*(sz-4),y+b*sz);v.line(col,x+a*sz,y+b*sz,x+a*sz,y+b*(sz-4));}}}
 }
 if(equipped(e)==='blaster')v.text(e.aimAssist?'AIM ASSIST · ON':'AIM ASSIST · OFF',256,56,10,locked?'#78efcb':'#b5c4cb','center');
 if(e.doorCharge>0){v.rect(173,60,166,19,'#101a23e8');v.text('ROOF LOCK',256,70,10,'#b7d9e3','center');v.rect(180,73,152*e.doorCharge/2.6,3,'#83d2b2')}
 if(e.floor===3&&e.ready()&&!e.officePhase&&e.p.z<9.36){
  const dx=-2.5-e.p.x,dz=8.9-e.p.z,dist=Math.hypot(dx,dz),a=Math.atan2(dx,-dz)-e.yaw;
  const dir=Math.cos(a)>.96?'↑ ':Math.sin(a)>0?'▶ ':'◀ ';
  v.rect(164,29,184,19,'#092523ee');
  v.text(dist<1.65?(e.entry?'ENTER OFFICE':'E / USE · OPEN OFFICE'):dir+'SHELDON’S OFFICE · '+Math.ceil(dist)+' M',256,42,13,'#83ffce','center');
 }
 if(e.floor===3&&!e.stageOpen&&e.officePhase==='raid'){
  const a=Math.atan2(2.5-e.p.x,e.p.z-8.8)-e.yaw;
  v.text(Math.cos(a)>.94?'↑ EXIT':Math.sin(a)>0?'EXIT ▶':'◀ EXIT',256,39,14,'#ffe19b','center');
 }
 if((e.ready()||e.evidence)&&e.floor<4&&e.stageOpen){
  // A small directional hint helps orient players on the open landing.
  const p=e.p,target=p.z>2.4&&p.y<e.floor*H+.2?[-2.15,2.3]:p.z<-2.35&&Math.abs(p.y-(e.floor*H+1.6))<.2?[2.1,-2.3]:p.x<0?[-2.1,-3.3]:[2.1,3.3];
  const diff=Math.atan2(target[0]-p.x,-(target[1]-p.z))-e.yaw,angle=Math.atan2(Math.sin(diff),Math.cos(diff));
  v.text(angle<-.40?'◀ STAIRS UP':angle>.40?'STAIRS UP ▶':'↑ STAIRS UP',256,39,12,'#f3d48b','center');
 }
 v.rect(0,268,512,20,'#08101de8');v.text(e.noticeTime>0?e.notice:e.prompt,256,282,13,'#e1ebee','center');weaponHUD(v,e);prisonOverlay(v,e);if(e.captureUntil){v.rect(0,24,512,244,'rgba(0,0,0,'+clamp((e.time-e.captureStart)/.65,0,1)+')');v.text('CAPTURED',256,145,24,'#fff','center');}
}
g.XscapeStairArt={load,draw,mouthAt,prewarm(v){if(renderer===null){try{renderer=makeRenderer(v)||false}catch(err){console.error(err);renderer=false;}}},characterReady(e,i){return renderer?.guardReady?.(e,{modelVariant:i})||false}};
})(globalThis);
