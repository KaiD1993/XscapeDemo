(function(g){
'use strict';
const W=512,H=288,CYAN='#6df4ff',GOLD='#ffe06b',SILVER='#cbd5e1',WHITE='#f1f6ff',PINK='#f54b88',INK='#101323';
const palettes={
 prison:{top:'#15192a',bottom:'#303b52',brick:'#344155',line:'#262f3f',edge:'#b6c2d1',face:'#48556b',dark:'#252c3d'},
 dark:{top:'#080d1b',bottom:'#1a2537',brick:'#202a39',line:'#101623',edge:'#69849c',face:'#324155',dark:'#172131'},
 roof:{top:'#161732',bottom:'#5b3d64',brick:'#2d3044',line:'#1a2033',edge:'#a0b4c9',face:'#42475e',dark:'#242842'},
 storm:{top:'#0e1029',bottom:'#413e70'},
 berlin:{top:'#181f4c',bottom:'#ae6b60'},
 backstage:{top:'#1b152a',bottom:'#473245',brick:'#363249',line:'#242438',edge:'#b5b6c4',face:'#55536a',dark:'#28283d'},
 show:{top:'#15152e',bottom:'#403a77',brick:'#22253d',line:'#101527',edge:'#9ea6c2',face:'#494564',dark:'#282742'}
};
function rng(n){return ((Math.imul(n+19,1103515245)>>>0)%10000)/10000}
// The chase uses a mirrored half-sprite. The last two lamp rows switch on USE.
const silverPaint={
 '#':'#060b1b',d:'#172138',n:'#0c1530',b:'#284069',g:'#426293',
 s:'#687fa2',m:'#a0b5d1',l:'#d2e0f0',w:'#f7feff',c:'#37caff',i:'#baffff'
};
const getawayHalf=[
 '...#########',
 '..#ciiiiiiii',
 '..#wlmmmmmmm',
 '..#wwll#dddd',
 '..#wllm#nnnn',
 '.#lwll#nnnnn',
 '.#lwll#dddbb',
 '.#lwlmssssss',
 '.#lwmgdddddd',
 '.#llmbnnnnnn',
 '.#llgbnnnnnn',
 '##wmgbnnnnnn',
 '#slmgdbnnnnn',
 '#slmndbbnnnn',
 '#sllnndbbnnn',
 '#mlwnnndbbbb',
 '#llwsbbbbbbb',
 '#wllwlllllll',
 '#wmblmmlwwww',
 '#wgnbmlmmlll',
 '#wnnbsmmmmmm',
 '#lnnnsmsgggg',
 '#lgggsbbbbbb',
 '#wwllmsbdddd',
 '#mlwwllmsbbb',
 '#smllwwwllmm',
 '#bsmllmsgggg',
 '#bgmlwllmmms',
 '#dslwlmgbddd',
 '#nslmlwlllmm',
 '#nmlwllmgbdd',
 '#blwmmlwllll',
 '#slwllllmmgb',
 '#slmlmmmlwww',
 '#mlmmmmmmlll',
 '#lssssssssss',
 '.#dddddddddd',
 '.#rrrrrr#ggg',
 '.#aaaaaa#ddd',
 '..##########'
];
// Black-and-white patrol sedan, facing up the highway. Both cars use a 24 x 40 tile.
const patrolHalf=[
 '......##....',
 '...###ss####',
 '..#ssm##sggg',
 '.#ayyy##dddd',
 '.#sdggssgggg',
 '.#gbdddgdddd',
 '.#gbdnnndddd',
 '##gbdnnnnnnn',
 '#dsbdnnnnnnn',
 '#nsbdddddddd',
 '#nsgbggggggg',
 '.#smgsiimmlm',
 '.#sgbgsggggg',
 '##lndbggbbbb',
 '#mwnddbbbbbb',
 '.#lndgssssss',
 '.#wnbwllllll',
 '.#wnbwllllll',
 '.#wnbwllllll',
 '.#wnbwllllll',
 '.#w##wllllll',
 '.#wdbwwwwwww',
 '.#wdbwwwwwww',
 '.#wnbwwwwwww',
 '.#wnbwwwwwww',
 '.#wnbwwwwwww',
 '.#wnblllllll',
 '.#lngmssssss',
 '.#slmgdddddd',
 '#nsblgbbbbbb',
 '#nsbgsgggggg',
 '#dsbdnnnnnnn',
 '##gbdddddddd',
 '.#gbdnnnnnnn',
 '.#sgdnnggggg',
 '.#sbbddddddd',
 '.#rrrrr#dmmm',
 '.#aaaaa#dsss',
 '..#gssssgggg',
 '...#########'
];
function vehicleTile(half,paint){
 const tile=document.createElement('canvas');
 tile.width=half[0].length*2;tile.height=half.length;
 const ctx=tile.getContext('2d');
 half.forEach((row,y)=>{
  for(let x=0;x<row.length;x++){
   if(row[x]==='.')continue;
   ctx.fillStyle=paint[row[x]];
   ctx.fillRect(x,y,1,1);ctx.fillRect(tile.width-1-x,y,1,1);
  }
 });
 return tile;
}
function getawayTile(braking){
 return vehicleTile(getawayHalf,{...silverPaint,r:braking?'#fff5b4':'#c53453',a:braking?'#ff263f':'#651935'});
}
function patrolTile(blue){
 const tile=vehicleTile(patrolHalf,{...silverPaint,y:'#fff7c0',a:'#ff882f',r:'#f43a45'});
 const ctx=tile.getContext('2d');
 function bar(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 // Unit 02, a nod to the game's year.
 ['1110111','1010001','1010111','1010100','1110111'].forEach((row,y)=>{
  for(let x=0;x<row.length;x++)if(row[x]==='1')bar(8+x,21+y,1,1,INK);
 });
 bar(3,15,18,5,INK);
 bar(4,16,6,3,blue?'#a12140':'#ff203c');
 bar(14,16,6,3,blue?'#1774ff':'#234da1');
 bar(11,16,2,3,'#c7d1e2');
 bar(blue?14:4,16,6,1,blue?'#53e4ff':'#ff786a');
 bar(blue?15:5,17,4,1,WHITE);
 return tile;
}
// Native-resolution silver CD. The transparent center and cool reflections
// stay readable at pickup size against both bright and dark levels.
const silverCDPixels=[
 "......######......",
 "....##wwwwll##....",
 "...#wwllmlllsl#...",
 "..#wllimmmllssl#..",
 ".#wllmimmmmmssll#.",
 ".#wlmmiimmmsmlll#.",
 "#wllmmmsiiisslllm#",
 "#llmiiim#h#llllsm#",
 "#lmmiis#...#sslsm#",
 "#lmmmmh.....hsssm#",
 "#lmsmmm#...#iiism#",
 "#lssmlmm#h#mmiiim#",
 ".#sslllmmmsmiimw#.",
 ".#sllllwmmmiimww#.",
 "..#sllwwmmlmmw##..",
 "...#sllmmmwwwl#...",
 "....##mllllw##....",
 "......######......"
];
const silverCDPalette={
 '#':'#334257',w:'#f7fcff',l:'#d8e6ee',m:'#a4bacd',s:'#6a849d',h:'#4a6078'
};
const silverCDReflections=['#bcebf7','#f2eaff','#91d8ee'];

const propPalette={"#":"#172035","w":"#f8fbff","l":"#dbe3eb","m":"#a2b3c5","s":"#677c95","d":"#29354c","g":"#526985","c":"#8be6ef","R":"#ff9090","r":"#bd3b4e","Y":"#ffe39a","y":"#c59856","v":"#543747"};
const propPixels={
 "cellKey": [
  "...####.................",
  "..#wwll#................",
  ".#wlmmml#...............",
  "#wl#..#ml#..............",
  "#l#....#m#..............",
  "#m#....#s#..............",
  "#ml#..#sl############...",
  ".#lmmmmllwwllllllllll#..",
  "..#lmmms#mmmmmmmmmmss#..",
  "...#####ssssss##s##ss#..",
  "........######.#s#.#s#..",
  "...............###.###.."
 ],
 "securityKey": [
  "....######..............",
  "..##ssssss##............",
  ".#sggggggggs#...........",
  "#sgddccddggs#...........",
  "#sgdccccdggs#...........",
  "#sgdccccdggs#...........",
  "#sgddccddggs#...........",
  ".#ggggggggs##########...",
  "..##ssssss#wwllllllll#..",
  "....######mmmmsmmsmms#..",
  "..........####s##s#s##..",
  "..............##.###...."
 ],
 "fuel": [
  ".......######.....",
  "......#wggggs#....",
  ".....#ws####g#....",
  ".....#ws....g#....",
  "..####ws####g###..",
  ".#RrRRRRRRRRRRRr#.",
  ".#Rwwrrrrrrrrrrr#.",
  "#Rwwrrrrrrrrrrrrr#",
  "#RrRrRRrrrrrrrrRr#",
  "#RrrrrRRrrrrRRRrr#",
  "#RrrrrrRRrrRRrrrr#",
  "#RrrrrrrRRRRrrrrr#",
  "#RrrrrrrRwwRrrrrr#",
  "#RrrrrrRRRRRRrrrr#",
  "#RrrrrRRrrrrRRrrr#",
  "#RrrrRRrrrrrrRRrr#",
  "#RrrRRrrrrrrrrRRr#",
  "#Rrrrrrrrrrrrrrrr#",
  "#Rrrggggggggrrrrr#",
  "#Rrrgwwwwwwgrrrrr#",
  ".#rrggggggggrrrr#.",
  "..##############.."
 ],
 "outfit": [
  "...#####..#####...",
  "..#wwww####wwww#..",
  ".#wwwllmwwmllwww#.",
  "#wwwlll.ww.lllwww#",
  "#wwll#..ww..#llww#",
  "#wll#...ww...#llw#",
  ".###wwwwwwwwww###.",
  "...#wllllllll#....",
  "...#wllmllmll#....",
  "...#wllmllmll#....",
  "...#wllllllll#....",
  "...#llwwwwwwl#....",
  "...#lllllllll#....",
  "...###########....",
  "....#dddddd#......",
  "....#d#..#d#......",
  "....#g#..#g#......",
  "....#Y#..#Y#......",
  "....#Y#..#Y#......",
  "....#y#..#y#......",
  "....#s#..#s#......",
  "....###..###......"
 ],
 "pass": [
  "......####......",
  ".....#cccc#.....",
  "....#c#..#c#....",
  "...#c#....#c#...",
  "...#c#....#c#...",
  "....#c#..#c#....",
  ".....#cccc#.....",
  "......#w#.......",
  "..############..",
  ".#wwwwwwwwwwww#.",
  ".#gccccccccccg#.",
  ".#gccccccccccg#.",
  ".#wwwwwwwwwwww#.",
  ".#w#ss#wwddwww#.",
  ".#w#gg#wwddwww#.",
  ".#w#ss#wwwwwww#.",
  ".#wwwwwwwwwwww#.",
  ".#wddddddddddw#.",
  ".#wddddddddddw#.",
  ".#w#d#d#d#d#dw#.",
  ".#wddddddddddw#.",
  "..############.."
 ],
 "catalog": [
  "....################....",
  "...#YyyyyyyyyyyyyYY#....",
  "..#YyYYYYYYYYYYYYYy#....",
  ".#YyvvvvvvvvvvvvvvY#....",
  ".#Yv#############vY#....",
  ".#Yv#ddddddddddd#vY#....",
  ".#Yv#ddgggggdddd#vY#....",
  ".#Yv#dggsssggddd#vY#....",
  ".#Yv#dgssYssgddd#vY#....",
  ".#Yv#dggsssggddd#vY#....",
  ".#Yv#ddgggggdddd#vY#....",
  ".#Yv#ddddddddddd#vY#....",
  ".#Yv#YYYYYYYYYYY#vY#....",
  ".#Yv#YYYYYYYYYYY#vY#....",
  ".#Yv#############vY#....",
  ".#YyvvvvvvvvvvvvvvY#....",
  ".#YyyyyyyyyyyyyyyyY#....",
  ".#Y#################....",
  "..#wllllllllllllllll#...",
  "...#ssssssssssssssss#...",
  "....#################..."
 ],
 "ghost": [
  "..####..",
  ".#gggg#.",
  "#gcddcg#",
  "#gddddg#",
  "#gdcddg#",
  "#gddddg#",
  ".#gssg#.",
  "..####.."
 ]
};
class View{
 constructor(canvas){this.canvas=canvas;canvas.width=g.XscapeSD?.renderWidth||1280;canvas.height=g.XscapeSD?.renderHeight||720;this.c=canvas.getContext('2d');this.c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);this.c.imageSmoothingEnabled=true;this.c.imageSmoothingQuality='high';this.frames={};}
 // Cutscene-only film finishing in native 720p. Small deterministic grain
 // tiles are prepared once (no full-screen pixel readbacks or per-frame noise
 // allocations). A 24 Hz grain clock doesn't change simulation or shot timing.
 cinematic(time,top=24,bottom=268){
  const c=this.c,canvas=this.canvas,sy=canvas.height/H,w=canvas.width,y=top*sy,h=(bottom-top)*sy;
  if(!this.filmGrain){
   const frames=[];
   for(let frame=0;frame<8;frame++){
    const tile=document.createElement('canvas');tile.width=tile.height=192;
    const tc=tile.getContext('2d'),im=tc.createImageData(192,192),data=im.data;
    let seed=(0x51b073ab+Math.imul(frame+1,0x2141c677))>>>0;
    for(let i=0;i<data.length;i+=4){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     const a=seed>>>24;
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     // Near-neutral monochrome grain with rare darker/brighter specks.
     const value=Math.round(128+(a+(seed>>>24)-255)*.43);
     data[i]=data[i+1]=data[i+2]=value;data[i+3]=255;
    }
    tc.putImageData(im,0,0);frames.push(c.createPattern(tile,'repeat'));
   }
   this.filmGrain=frames;
  }
  c.save();c.setTransform(1,0,0,1,0,0);c.beginPath();c.rect(0,y,w,h);c.clip();
  // Cool shadows, restrained warm highlights. The moderate opacity preserves
  // face detail even in dim office shots.
  const grade=c.createLinearGradient(0,y,w*.55,y+h);
  grade.addColorStop(0,'#748598');grade.addColorStop(.55,'#8e9291');grade.addColorStop(1,'#b3a68e');
  c.globalCompositeOperation='soft-light';c.globalAlpha=.42;c.fillStyle=grade;c.fillRect(0,y,w,h);
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
  const vignette=c.createRadialGradient(w*.50,y+h*.47,Math.min(w,h)*.24,w*.50,y+h*.47,Math.hypot(w*.5,h*.5));
  vignette.addColorStop(0,'rgba(6,9,15,0)');vignette.addColorStop(.60,'rgba(6,9,15,.05)');vignette.addColorStop(1,'rgba(6,9,15,.28)');
  c.fillStyle=vignette;c.fillRect(0,y,w,h);
  const frame=Math.max(0,Math.floor((Number(time)||0)*24)),grain=this.filmGrain[frame%8];
  if(grain){
   c.globalCompositeOperation='soft-light';c.globalAlpha=.45;c.fillStyle=grain;
   const ox=(frame*47)%192,oy=(frame*83)%192;c.translate(ox,oy);c.fillRect(-ox,y-oy,w,h);
  }
  c.restore();
 }
 // The precompiled atlas avoids canvas security errors and expensive
 // transparency extraction on iPhone and when opening the offline HTML.
 async loadSprites(){
  if(!g.XSCAPE_ART_FRAMES)throw Error('Missing art manifest');
  this.atlas=await new Promise((resolve,reject)=>{
   const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Missing sprite atlas'));im.src='assets/sprites-atlas-sd.webp';
  });
  this.art=g.XSCAPE_ART_FRAMES;
  for(const name of ['prison','blue','stage','guards','walk','actions','falls','fans','disguise','mazePeople','blaster','parachute'])
   if(!this.art[name]?.length)throw Error('Missing art: '+name);
  this.poseAtlas=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Extra poses missing'));im.src='assets/extra-poses.png'});
  this.frames=Object.fromEntries(['prison','blue','stage'].map(name=>[name,this.art[name]]));
  await g.XscapeCellArt.load();
  await g.XscapeSilentArt.load();
  await g.XscapeStairArt.load();
  await g.XscapeSD.load();
 }
 artSprite(name,frame,x,y,w,h,face=1){
  const tile=this.art?.[name]?.[frame];if(!tile)return false;
  const c=this.c;c.save();c.translate(Math.round(x*4)/4,Math.round(y*4)/4);if(face<0)c.scale(-1,1);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(this.atlas,tile.x,tile.y,tile.w,tile.h,-w/2,-h/2,w,h);c.restore();return true;
 }
 // Preserve proportions and align every pose at the feet.
 actor(name,frame,x,y,height,face=1,scale=null){
  const tile=this.art?.[name]?.[frame];if(!tile)return false;
  const h=scale?Math.max(1,Math.round(tile.height*scale)):height,w=Math.max(1,Math.round(tile.width*h/tile.height));
  return this.artSprite(name,frame,x,y-h/2,w,h,face);
 }
 tile(name,frame,x,y,w,h,face=1){return this.artSprite(name,frame,x+w/2,y+h/2,w,h,face)}
 rect(x,y,w,h,col){let c=this.c;c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
 poly(col,...a){let c=this.c;c.fillStyle=col;c.beginPath();for(let i=0;i<a.length;i+=2)i?c.lineTo(Math.round(a[i]),Math.round(a[i+1])):c.moveTo(Math.round(a[i]),Math.round(a[i+1]));c.closePath();c.fill()}
 line(col,x,y,x2,y2,width=1){let c=this.c;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
 text(s,x,y,size=13,color=WHITE,align='left',font='VT'){let c=this.c;c.font=size+'px '+font+',monospace';c.textAlign=align;c.fillStyle='#080914';c.fillText(s,x+1,y+1);c.fillStyle=color;c.fillText(s,x,y)}
 gradient(top,bottom){const c=this.c;let gr=c.createLinearGradient(0,18,0,H);gr.addColorStop(0,top);gr.addColorStop(1,bottom);this.rect(0,0,W,H,gr)}
 stars(offset=0,t=0){for(let i=0;i<95;i++){let x=((rng(i*7)*W-offset*.025)%W+W)%W,y=26+rng(i*11+5)*148;this.rect(x,y,i%13===0?2:1,1,i%7===0?CYAN:'#d0d5eb')}}
 skyline(scroll,t,berlin=false){if(berlin&&g.XscapeSD.background(this,'berlin',scroll*.075,24,244,640,.05))return;if(berlin&&this.art?.berlin){this.stars(scroll,t);for(let n=-1;n<3;n++)this.artSprite('berlin',0,n*512-scroll*.16%512+256,178,512,180);return}const p=scroll*.20;this.stars(scroll,t);let mx=415-scroll*.025%90;for(let yy=-22;yy<=22;yy++){let v=Math.floor(Math.sqrt(484-yy*yy));this.rect(mx-v,57+yy,v*2,1,yy>6?'#deb882':'#ffe8ae')}
 for(let layer=0;layer<2;layer++){let shift=scroll*(layer?.38:.17),start=Math.floor(shift/28)-1;for(let k=start;k<start+22;k++){let x=k*28-shift,y=143+Math.round(rng(k*5+layer*80)*65)+(layer?24:0),w=23+rng(k*13)*5;this.rect(x,y,w,H-y,layer?'#14182c':'#2d3555');this.rect(x+4,y-4,w-8,4,layer?'#14182c':'#2d3555');for(let r=0;r<7;r++)for(let j=0;j<4;j++)if(rng(k*701+r*29+j*5+layer*200)<.44)this.rect(x+3+j*5,y+5+r*9,2,3,layer?'#a5abc7':'#e0af78')}}
 if(berlin){let x=((356-p)%650+650)%650-40;this.rect(x+7,105,5,161,'#20263c');this.rect(x+8,55,2,61,'#20263c');this.rect(x+8,53,2,3,PINK);this.rect(x,104,19,10,'#222941');this.rect(x-4,107,27,7,'#8d9bb2');this.rect(x-2,109,23,2,'#a4d9e7');this.rect(x+3,115,14,3,'#161e31');this.rect(x+10,66,1,24,'#ced5e9')}
 }
 wall(p,cam,theme,t,l){
  // Build the wall in world space from the HD tile atlas, leaving every interactive door to its own frame.
  // This avoids baked-in doors, floors and vanishing points that disagree with the level geometry.
  this.gradient(p.top,p.bottom);
  const title=l?.title||'',back=theme==='backstage',dark=theme==='dark';
  const wallColor=back?'#36333e':dark?'#222b36':title==='PRISON BREAK'?'#3e4655':title==='CROSS FIRE'?'#42464a':'#3e4e53';
  this.rect(0,24,W,264,wallColor);
  const tileSize=92;
  for(let y=24;y<288;y+=tileSize)for(let x=-tileSize-(cam%tileSize);x<W;x+=tileSize)this.tile('prisonTiles',0,x,y,tileSize,tileSize);
  this.rect(0,24,W,264,back?'#30263c8f':dark?'#0711269c':title==='PRISON BREAK'?'#30394b40':title==='CROSS FIRE'?'#49332765':'#233e4060');
  // Different architectural finishes: steel cladding, masonry and service cable runs.
  if(back){
   this.rect(0,78,W,210,'#34303bb0');for(let x=-90-cam%90;x<W;x+=90){this.rect(x,80,2,208,'#171b26');this.rect(x+2,80,1,208,'#7774845f');}
   this.rect(0,96,W,4,'#67636d');this.rect(0,100,W,2,'#242433');
  }else if(title==='CROSS FIRE'){
   this.rect(0,119,W,169,'#544b426c');this.rect(0,118,W,5,'#827763');this.rect(0,123,W,2,'#1c2028');
  }else if(title==='MAXIMUM SECURITY'){
   this.rect(0,134,W,154,'#23474a55');this.rect(0,131,W,6,'#526e72');this.rect(0,137,W,2,'#1a2831');
  }else if(dark){
   this.rect(0,67,W,8,'#111a25');this.rect(0,68,W,2,'#727a81');this.rect(0,74,W,2,'#3b454e');
  }else{
   this.rect(0,181,W,107,'#2c3546a8');this.rect(0,178,W,5,'#667180');this.rect(0,183,W,2,'#1f2c3b');
  }
  // Rear-wall skirting follows the same floor-height geometry as the level.
  for(const b of l?.solids||[])if(b.kind==='floor'||b.kind==='stairs'){let x=b.x-cam;if(x>W||x+b.w<0)continue;this.rect(x,b.y-5,b.w,5,back?'#514954':'#52606d');this.rect(x,b.y-5,b.w,1,'#aab5bd5c');}
  const spacing=back?224:196;
  for(let j=Math.floor(cam/spacing)-1;j<=Math.floor((cam+W)/spacing)+1;j++){
   const x=j*spacing-cam;
   this.rect(x,24,14,236,back?'#252734':'#242d3a');this.rect(x+3,24,1,236,'#818e9b64');this.rect(x+13,24,1,236,'#0c1421');
   this.rect(x+29,42,spacing-60,4,'#252f39');
   if(back){this.rect(x+35,47,spacing-70,2,'#777688');this.rect(x+spacing/2-22,53,44,5,'#b9b4bd');}
   else{this.rect(x+spacing/2-21,40,42,10,'#202a34');this.rect(x+spacing/2-18,43,36,4,dark?'#6a7277':'#ced7d5');}
  }
  if(dark)this.rect(0,24,W,236,'#08091732');
 }
 // A doorway belongs to a recessed wall bay. Its threshold is the actual floor line.
 doorway(x,y,w,h,open,label,back=false){
  if(x+w<-15||x-w>W+15)return;
  const left=x-w/2,top=y-h;
  this.rect(left-13,24,w+26,y-24,back?'#393441':'#2a3442');
  this.rect(left-13,24,3,y-24,'#7b869478');this.rect(left+w+10,24,3,y-24,'#151c27');
  this.rect(left-6,top-6,w+12,h+6,'#76818d');
  this.rect(left-3,top-3,w+6,h+3,'#151d29');
  if(open){this.rect(left,top,w,h,'#090f19');this.rect(left+3,top+3,w-6,h-3,'#192330');this.poly('#3c4653',left+3,y,left+w-3,y,left+w-10,y-12,left+10,y-12);this.rect(left+w-6,top+4,3,h-5,'#667687');}
  else {this.tile(back?'stageTiles':'prisonTiles',back?19:18,left,top,w,h);this.rect(left+w-9,top+h*.56,5,3,'#d1bc88');}
  this.rect(left-5,y-2,w+10,2,'#b6bbc3');this.rect(left-5,top-6,w+10,2,'#afb7c4');
  if(label){this.rect(x-24,top-20,48,11,'#17232d');this.text(label,x,top-11,12,open?'#90e4bb':'#e2cb8e','center');}
 }
 stageBackground(cam,t,show){this.rect(0,0,W,H,'#0a0f1b');if(g.XscapeSD.background(this,'audience',0,24,236,512,.08)){
 for(let i=0;i<6;i++){const x=35+i*88,col=[PINK,CYAN,GOLD][i%3];this.poly(col+'13',x,48,x-55+Math.sin(t*.8+i)*25,251,x+55+Math.sin(t*.8+i)*25,251,x+3,48)}
 return;
 }this.gradient('#11142a','#383c74');this.rect(0,83,W,3,'#636b92');for(let x=-((cam*.35)%38);x<W;x+=38){this.line('#73798d',x,25,x+37,84,2);this.line('#666c86',x+37,25,x,84,2);this.rect(x,25,3,62,'#232b43')}
 for(let i=0;i<6;i++){let x=(i*95+30-cam*.24%95),color=[PINK,CYAN,GOLD][i%3];this.rect(x-7,55,14,8,'#0b0e1e');this.rect(x-4,63,8,4,color);this.poly(color+'19',x-4,67,x+30*Math.sin(t*.6+i)-74,260,x+30*Math.sin(t*.6+i)+74,260,x+4,67)}
 for(let j=0;j<3;j++)for(let i=0;i<85;i++){let x=i*7-(cam*.30%7),y=184+j*19+rng(i+j*97)*6;this.rect(x,y,4,9,'#191d36');this.rect(x+1,y-2,3,4,['#45496b','#a7a6d0','#303a68','#7a538b'][Math.floor(rng(i*62+j)*4)]);if((i+j)%5===0)this.rect(x,y-4,2,2,[PINK,CYAN,GOLD][i%3])}
 if(this.art?.stageTiles){
  for(let x=-cam*.28%140;x<W;x+=140){this.tile('stageTiles',17,x,165,140,68);this.tile('stageTiles',15,x,29,140,57)}
  this.tile('stageTiles',18,35,88,21,29);this.tile('stageTiles',18,451,88,21,29,-1);this.tile('stageTiles',14,5,81,44,154);this.tile('stageTiles',14,463,81,44,154,-1);
 }
 if(show){this.rect(0,233,W,26,'#13192d');for(let x=-cam%18;x<W;x+=18)this.rect(x,245,10,2,'#465b9c')}
 }
 block(b,cam,p){let x=b.x-cam,y=b.y,w=b.w,h=b.h;if(x>W||x+w<0)return;
 const th=this.theme;
 // Solid tops stay precisely at the collision line.
 if(b.kind==='floor'){
  const tile=th==='roof'?['roofTiles',0]:th==='backstage'||th==='show'?['stageTiles',5]:['prisonTiles',0];
  if(this.art?.[tile[0]]){this.rect(x,y,w,h,'#252b40');this.rect(x,y,w,3,'#c2c8d6');this.c.save();this.c.beginPath();this.c.rect(x,y,w,h);this.c.clip();
   for(let k=Math.max(0,Math.floor(-x/42))*42;k<w&&x+k<W;k+=42)this.tile(...tile,x+k,y,42,Math.max(14,h));this.c.restore();this.rect(x,y,w,2,'#c2c8d6');return}
 }
 if(b.kind==='gate'&&this.tile('prisonTiles',b.requires==='timer'?18:16,x,y,w,h)){this.rect(x,y,1,h,'#8fa6bd');return}
 if(b.kind==='case'&&this.tile('stageTiles',th==='show'?[11,12,13][Math.round(b.x/80)%3]:13,x,y,w,h))return;
 if(b.kind==='vent'&&this.tile('roofTiles',1,x,y,w,h))return;
 if(b.kind==='duct'&&this.tile('prisonTiles',8,x,y,w,h)){this.text('CRAWL',x+w/2,y-5,11,GOLD,'center');return}
 if(b.kind==='moving'&&this.tile('roofTiles',2,x,y,w,h))return;
 if(['master-step','master-top','secret-step'].includes(b.kind)&&this.tile('prisonTiles',19,x,y,w,h)){this.rect(x,y,w,2,b.kind==='master-top'?GOLD:CYAN);this.rect(x,y+h-2,w,2,'#243348');return}
 if(b.kind==='box'&&this.tile('mazeTiles',18,x,y,w,h))return;

 if(b.kind==='master-step'||b.kind==='master-top'||b.kind==='secret-step'){this.rect(x,y,w,h,'#343c52');this.rect(x,y,w,2,b.kind==='master-top'?GOLD:b.kind==='secret-step'?'#9f6bba':'#b6c1d4');this.rect(x+2,y+3,w-4,2,'#8997a9');for(let i=3;i<w-3;i+=9)this.rect(x+i,y+7,4,2,'#171c2c');return}
 if(b.kind==='stairs'){this.rect(x,y,w,h,'#35364d');this.rect(x+1,y+3,w-1,h-3,'#4c5066');this.rect(x,y,w,3,'#b3b7c8');this.rect(x,y+5,3,h-5,'#272b3e');this.rect(x+3,y+1,w-5,1,GOLD);return}
 if(b.kind==='duct'){this.rect(x,y,w,h,'#233047');this.rect(x,y,w,4,'#a9b5c3');this.rect(x+2,y+7,w-4,h-12,'#586b7d');for(let i=3;i<w-3;i+=10)this.rect(x+i,y+9,4,h-16,'#304154');this.rect(x,y+h-5,w,5,'#1b2435');for(let i=0;i<w-4;i+=10)this.poly(GOLD,x+i,y+h-5,x+i+5,y+h-5,x+i+9,y+h,x+i+4,y+h);this.text('CRAWL',x+w/2,y-5,11,GOLD,'center');return}
 if(b.kind==='gate'){this.rect(x-3,y-4,w+6,h+4,'#232a3b');this.rect(x,y,w,h,'#627386');for(let j=0;j<3;j++)this.rect(x+j*5,y,2,h,'#b9c1ca');for(let j=0;j<h;j+=18)this.rect(x,y+j,w,2,'#344053');this.rect(x-6,y+64,8,13,'#191c27');this.rect(x-4,y+67,4,5,PINK);return}
 this.rect(x,y,w,h,p.dark||'#252942');this.rect(x+1,y+2,w-2,Math.max(0,h-3),p.face||'#424966');this.rect(x,y,w,3,p.edge||'#9ba9b6');this.rect(x,y+4,w,1,'#121827');
 if(b.kind==='vent'){for(let j=0;j<w-5;j+=8){this.rect(x+j+3,y+7,4,h-11,'#22263a');this.rect(x+j+4,y+7,1,h-11,'#8f97ad')}}
 else if(b.kind==='case'){this.rect(x+4,y+7,w-8,h-12,'#232438');this.rect(x+7,y+11,w-14,2,'#737489');this.rect(x+w/2-5,y+7,10,5,'#adb4c9');this.rect(x+w/2-4,y+8,8,2,INK);for(let i of [2,w-5]){this.rect(x+i,y+3,3,5,'#d3d5de');this.rect(x+i,y+h-6,3,4,'#d3d5de')}}
 else{for(let j=0;j<h-6;j+=10){for(let i=(j%20?9:2);i<w-3;i+=18){this.rect(x+i,y+j+6,Math.min(13,w-i),1,p.edge+'30');}}}
 if(b.kind==='moving'){for(let i=2;i<w-4;i+=9)this.rect(x+i,y+4,5,3,GOLD)}
 }
 drawMaster(x,y,id,t){
  if(x<-22||x>W+22)return;
  // Both faces carry the same upright pixel lettering.
  const c=this.c,angle=t*Math.PI*2/3.6,face=Math.abs(Math.cos(angle));
  const width=Math.round(36*face),side=Math.sin(angle);
  x=Math.round(x);y=Math.round(y);
  c.save();
  c.translate(x,y);
  if(width<34){
   const dir=Math.sign(side);
   for(let j=-17;j<=17;j++){
    const rim=Math.round(width*.5*Math.sqrt(1-(j/18)**2));
    this.rect(dir*rim-1,j,3,1,j<0?'#ffe591':'#b36921');
   }
  }
  if(width>1){
   c.scale(width/36,1);
   if(this.art?.master?.[0])this.artSprite('master',0,0,0,36,36);
   else{this.rect(-14,-14,28,28,GOLD);this.rect(-4,-4,8,8,INK)}
   const glyphs=[[17,27,21,17,17],[7,2,2,2,7],[5,5,2,5,5],
    [2,6,2,2,7],[7,1,7,4,7],[7,1,7,1,7],[5,5,7,1,1],
    [7,4,7,1,7],[7,4,7,5,7],[7,1,2,2,2]];
   let left=-9;
   for(const g of [0,1,2,2+id]){
    const size=g===0?5:3;
    for(let row=0;row<5;row++)for(let col=0;col<size;col++){
     if(glyphs[g][row]&(1<<(size-1-col)))this.rect(left+col,7+row,1,1,'#75091a');
    }
    left+=size+(g===2?2:1);
   }
  }
  c.restore();
  if(Math.abs(side)<.26){
   this.rect(x+9,y-12,7,1,WHITE);this.rect(x+12,y-15,1,7,WHITE);
  }
 }
 drawSilverCD(x,y,t){
 if(g.XscapeSD.images.silver){const spin=Math.max(1.4,16*Math.abs(Math.cos(t*2.7+x*.01)));g.XscapeSD.sprite(this,'silver',x,y+8,16,1,spin);return}
  if(this.art?.silver?.[0]){const spin=Math.max(3,Math.round(16*Math.abs(Math.cos(t*2.7+x*.01))));this.artSprite('silver',((Math.floor(t*5+x*.02)%3)+3)%3,x,y,spin,16);return}

  if(x<-10||x>W+10||y<-10||y>H+10)return;
  x=Math.round(x)-9;y=Math.round(y)-9;
  const phase=Math.floor((t+0.013*x)*5);
  for(let row=0;row<silverCDPixels.length;row++){
   const pixels=silverCDPixels[row];
   for(let left=0;left<pixels.length;){
    const symbol=pixels[left];let right=left+1;
    while(right<pixels.length&&pixels[right]===symbol)right++;
    if(symbol!=='.'){
     const color=symbol==='i'?silverCDReflections[((phase+Math.floor(row/4))%3+3)%3]:silverCDPalette[symbol];
     this.rect(x+left,y+row,right-left,1,color);
    }
    left=right;
   }
  }
 }
 prop(name,x,y,scale=1){
 const sizes={cellKey:[22,16],securityKey:[22,16],fuel:[18,22],outfit:[22,22],pass:[14,22],catalog:[20,21],ghost:[14,14]};
 if(sizes[name]&&g.XscapeSD.sprite(this,name,x,y+sizes[name][1]*scale/2,sizes[name][1]*scale,1,sizes[name][0]*scale))return;
  const n=['cellKey','securityKey','fuel','outfit','pass','catalog','ghost'].indexOf(name),tile=this.art?.props?.[n];
  if(tile&&this.artSprite('props',n,x,y,tile.width*scale,tile.height*scale))return;
  const rows=propPixels[name];
  if(!rows)return;
  const w=Math.max(...rows.map(r=>r.length));
  x=Math.round(x-w*scale/2);y=Math.round(y-rows.length*scale/2);
  if(x>W||y>H||x+w*scale<0||y+rows.length*scale<0)return;
  const colors=name==='cellKey'?{...propPalette,w:'#fff1b5',l:'#edcb78',m:'#c99a47',s:'#936531'}:name==='securityKey'?{...propPalette,g:'#506584',s:'#7486a0',c:'#6dffdb'}:propPalette;
  for(let row=0;row<rows.length;row++){
   const pixels=rows[row];
   for(let left=0;left<pixels.length;){
    const symbol=pixels[left];let right=left+1;
    while(right<pixels.length&&pixels[right]===symbol)right++;
    if(symbol!=='.')this.rect(x+left*scale,y+row*scale,(right-left)*scale,scale,colors[symbol]);
    left=right;
   }
  }
 }
 pickup(item,cam,t){
  const x=item.x-cam,y=item.y+Math.sin(t*5+item.x*.05)*2;
  if(item.kind==='master')this.drawMaster(x,y,item.id,t);
  else if(item.kind==='key')this.prop(item.security?'securityKey':'cellKey',x,y);
  else if(item.kind==='blaster'){this.artSprite('blaster',1,x,y,18,24);this.text('X',x,y-15,12,CYAN,'center')}
  else if(propPixels[item.kind])this.prop(item.kind,x,y);
  else this.drawSilverCD(x,y,t);
 }
 person(e,cam,t){let x=e.x-cam,y=e.y;
 if(e.kind==='fan'){
  if(e.alarmed&&this.actor('fanStairs',(e.color%3)*6+5,x,y,34,e.face))return;
  if(e.searching&&this.actor('fanStairs',(e.color%3)*6+4,x,y,34,-e.face))return;
  if(e.stairs&&this.actor('fanStairs',(e.color%3)*6+1+Math.floor(t*6)%2,x,y,34,e.face))return;
  if(this.actor('fans',(e.color%3)*6+Math.floor(t*7)%4,x,y,34,e.face))return;
 }if(e.kind==='fan'){let col=['#c97194','#6dbacc','#e2bc68'][e.color%3],stride=Math.round(Math.sin(t*12+e.phase*9)*3);this.rect(x-5,y-29,10,8,'#d7ad8b');this.rect(x-6,y-32,12,5,'#40313b');this.rect(x-6,y-21,12,12,col);this.rect(x+e.face*5,y-21,4,8,col);this.rect(x+e.face*7,y-24,4,6,'#9298bc');this.rect(x+e.face*8,y-25,2,2,WHITE);this.rect(x-5,y-9,4,7,'#30384e');this.rect(x+1,y-9,4,7,'#30384e');this.rect(x-6-stride,y-2,5,2,'#141726');this.rect(x+1+stride,y-2,5,2,'#141726');return}if(e.kind==='cart'){if(this.actor('stageTiles',13,x,y,22,e.face))return;this.rect(x-11,y-18,22,14,'#53586c');this.rect(x-11,y-19,22,3,GOLD);this.rect(x-9,y-15,18,5,'#1f263a');this.rect(x-8,y-3,6,3,'#090c14');this.rect(x+4,y-3,6,3,'#090c14');return}
 let s=Math.round(Math.sin(t*13)*2);this.rect(x-5,y-19,10,12,'#354f73');this.rect(x-5,y-26,10,7,'#b89670');this.rect(x-6,y-29,12,4,'#526f91');this.rect(x-5,y-25,12,2,'#101828');this.rect(x-2,y-17,3,5,GOLD);this.rect(x-5,y-7,4,6,'#1a263c');this.rect(x+1,y-7,4,6,'#1a263c');this.rect(x-6-s,y-2,5,2,'#090d17');this.rect(x+1+s,y-2,5,2,'#090d17')}
 sprite(p,cam,t,costume,frame){
  let x=p.x-cam,y=p.y;const sheet=this.frames[costume];
  if(frame===undefined&&p.h>=32&&p.ground&&Math.abs(p.vx)>5&&
     g.XscapeCellArt.runCycle(this,costume,t*15,x,y,36,p.face))return;
  if(frame===undefined)frame=p.h<32?7:!p.ground?(p.vy<0?5:6):Math.abs(p.vx)>5?1+Math.floor(t*11)%4:0;
  if(sheet?.[frame]&&this.actor(costume,frame,x,y,p.h<32?21:36,p.face,p.h<32?null:36/sheet[0].height))return;
  this.rect(x-5,y-32,10,10,'#ceae83');this.rect(x-5,y-33,10,5,'#202029');this.rect(x-6,y-22,12,13,costume==='prison'?'#e58d2f':costume==='stage'?'#eaeaea':'#345ddd');this.rect(x-6,y-9,5,9,INK);this.rect(x+1,y-9,5,9,INK)
 }
 combatGuard(f,cam,t){
 const row=f.armored?2:f.style==='boss'?3:f.style==='heavy'?1:0;
 const xPos=f.x-cam,actorHeight=[36,39,39,42][row]*(f.visualScale||1);
 let drawn=false;
 if(f.hp<=0){
  const fall=Math.min(3,Math.floor(Math.max(0,t-(f.downAt??t))*11));
  const ref=this.art?.falls?.[row*4];
  drawn=this.actor('falls',row*4+fall,xPos,f.y,actorHeight,f.face,ref?actorHeight*.8/ref.height:null);
 }else{
  let type='guards',frame=row*4;
  if(f.flash>0){frame+=3}
  else if(f.mode==='windup'){type='actions';frame=row*6+Math.min(2,f.timer<.12?2:f.timer<.25?1:0)}
  else if(f.mode==='recover'){type='actions';frame=row*6+3}
  else if(f.entryAt!==undefined&&t-f.entryAt<.25){type='actions';frame=row*6+5}
  else if(Math.abs(f.vx)>1){type='walk';frame=row*6+Math.floor(t*10)%6}
  const ref=this.art?.[type]?.[type==='guards'?row*4:row*6];
  drawn=this.actor(type,frame,xPos,f.y,actorHeight,f.face,ref?actorHeight/ref.height:null);
  if(drawn){
   if(f.armored)this.text(f.armorStun>0?'STUNNED':f.mode==='windup'?'!':'ARMOR',xPos,f.y-actorHeight-6,11,f.armorStun>0?GOLD:PINK,'center');
   else{const bw=f.style==='boss'?34:22;this.rect(xPos-bw/2,f.y-actorHeight-7,bw,4,INK);this.rect(xPos-bw/2+1,f.y-actorHeight-6,(bw-2)*f.hp/f.maxHP,2,f.mode==='windup'?PINK:GOLD);if(f.mode==='windup')this.text('!',xPos,f.y-actorHeight-10,15,PINK,'center')}
  }
 }
 if(drawn)return;
  const x=f.x-cam,y=f.y,wide=f.armored?8:f.style==='boss'?9:f.style==='heavy'?7:5,high=f.armored?35:f.style==='boss'?37:30,body=f.armored?'#913f52':f.style==='boss'?'#633c69':f.style==='heavy'?'#52627b':'#354f73';
  if(f.hp<=0){this.rect(x-13,y-5,24,5,body);this.rect(x+8,y-10,9,10,'#b89670');this.rect(x+7,y-12,11,4,'#526f91');for(let j=0;j<3;j++){let sx=x+8+Math.cos(t*5+j*2.1)*12,sy=y-16+Math.sin(t*5+j*2.1)*4;this.rect(sx-2,sy,5,1,GOLD);this.rect(sx,sy-2,1,5,GOLD)}return}
  const flashing=f.flash>0&&Math.floor(t*24)%2===0,wind=f.mode==='windup',stride=Math.abs(f.vx)>1?Math.round(Math.sin(t*15)*3):0;
  this.rect(x-wide,y-high+10,wide*2,high-18,flashing?WHITE:wind?'#9c586a':body);this.rect(x-5,y-high+3,10,8,'#b89670');this.rect(x-7,y-high,14,5,body);this.rect(x-6,y-high+6,12,2,INK);this.rect(x-2,y-high+14,4,5,GOLD);this.rect(x-wide,y-8,5,7,'#1a263c');this.rect(x+wide-5,y-8,5,7,'#1a263c');this.rect(x-wide-1-stride,y-2,6,2,INK);this.rect(x+wide-5+stride,y-2,6,2,INK);
  let arm=f.face*(wide+(wind?5:2));this.rect(x+arm-3,y-high+13,6,wind?7:10,body);this.rect(x+arm-2,y-high+19,5,5,'#b89670');
  if(f.armored){let sx=x+f.face*10;this.rect(x-8,y-high,16,9,'#612d42');this.rect(x-6,y-high+5,12,4,'#17192a');this.rect(sx-8,y-27,16,26,'#242a3b');this.rect(sx-7,y-26,14,24,'#c4cbd7');this.rect(sx-5,y-23,10,18,'#8a3548');this.rect(sx-4,y-22,8,2,'#e8cfd5');this.rect(sx-2,y-14,4,4,GOLD);this.text(wind?'! ARMOR':'ARMOR',x,y-high-8,11,PINK,'center');return}
  let bw=f.style==='boss'?34:22;this.rect(x-bw/2,y-high-8,bw,4,INK);this.rect(x-bw/2+1,y-high-7,(bw-2)*f.hp/f.maxHP,2,wind?PINK:GOLD);if(wind)this.text('!',x,y-high-11,15,PINK,'center');else if(f.style==='boss')this.text('CHIEF',x,y-high-11,11,GOLD,'center')
 }
 chiefPlayer(e,cam,t){
  const frame=e.p.h<32?7:!e.p.ground?5:Math.abs(e.p.vx)>5?1+Math.floor(t*9)%3:0;
  if(this.actor('disguise',frame,e.p.x-cam,e.p.y,39,e.p.face,39/(this.art?.disguise?.[0]?.height||39)))return;
  const p=e.p,x=p.x-cam,y=p.y-(p.h<32?22:34);
  this.c.save();this.c.filter='grayscale(1) brightness(.85)';this.sprite(p,cam,t,e.costume);this.c.restore();
  this.rect(x-7,y,14,4,'#423853');this.rect(x-5,y-2,10,2,'#655378');
  this.rect(x-6,y+3,12,1,GOLD);this.rect(x+(p.face>0?0:-9),y+4,10,2,INK);
 }
 rain(e,t){let strong=e.level.theme==='storm',count=strong?145:62;for(let i=0;i<count;i++){let speed=(strong?126:83)+rng(i*13+1)*95,x=((rng(i*29+12)*W-t*(strong?65:34)-e.scroll()*.028)%W+W)%W,y=27+((rng(i*17+2)*260+t*speed)%260),len=strong?5+i%6:3+i%4;this.line(i%4===0?'#dce8ff70':'#a0b6db43',x,y,x-3,y+len,1)}}
 fighterPlayer(e,cam,t){let p=e.p,a=e.attack;if(e.poseUntil>e.time&&this.poseAtlas&&g.XSCAPE_EXTRA_POSES?.[e.costume]){
 const f=g.XSCAPE_EXTRA_POSES[e.costume][e.poseIndex||0],neutral=g.XSCAPE_EXTRA_POSES[e.costume][1],scale=36/neutral.h,c=this.c;
 c.save();c.translate(Math.round(p.x-cam),Math.round(p.y));if(p.face<0)c.scale(-1,1);c.drawImage(this.poseAtlas,f.x,f.y,f.w,f.h,-f.w*scale/2,-f.h*scale,f.w*scale,f.h*scale);c.restore();return
}if(e.blaster&&!a&&this.actor('blaster',p.h<32?5:!p.ground?4:e.fireAt>e.time+.2?2:Math.abs(p.vx)>5?3:1,p.x-cam,p.y,39,p.face,39/(this.art?.blaster?.[0]?.height||39)))return;if(e.hasPower(1)){this.chiefPlayer(e,cam,t);return}if(!a){this.sprite(p,cam,t,e.costume);if(e.stompFlash>0){const x=p.x-cam,y=p.y;this.line(GOLD,x-13,y+8,x-22,y+12,2);this.line(GOLD,x+13,y+8,x+22,y+12,2);this.rect(x-8,y+11,16,2,WHITE)}return}
  this.sprite({...p,face:a.face},cam,t,e.costume,a.type==='kick'?9:8);if(Math.abs(a.t-a.at)<.12){let x=p.x-cam,y=p.y,sy=a.type==='kick'?y-13:y-22;this.line(GOLD,x+a.face*10,sy,x+a.face*(a.range-2),sy-2,2);this.rect(x+a.face*(a.range-3),sy-5,2,8,WHITE)}
 }
 getaway(x,y,braking){
  this.getawayTiles??=[getawayTile(false),getawayTile(true)];
  x=Math.round(x);y=Math.round(y);
  // Light spill on the road, clear of the car's silhouette.
  for(let i=0;i<9;i++){
   const w=10+Math.floor(i/3);
   this.rect(x-w,y-20-i,2*w,1,'#33b8ff'+(90-i*10).toString(16).padStart(2,'0'));
  }
  if(braking)for(const dx of [-10,2]){
   this.rect(x+dx,y+19,8,4,'#ff334c60');
   this.rect(x+dx-1,y+23,10,3,'#ff334c2c');
  }
  this.c.drawImage(this.getawayTiles[braking?1:0],x-12,y-20);
  this.text('YOU',x,y+33,10,CYAN,'center');
 }
 parkedGetaway(x,y){
  if(x < -60 || x > W+60)return;
  // Side elevation at the rooftop exit. Origin is the rear, at roof height.
  const X=Math.round(x)-38,Y=Math.round(y)-21;
  const strip=(a,b,h,k)=>this.rect(X+a,Y+h,b-a+1,1,silverPaint[k]);
  this.rect(X+3,Y+19,67,2,'#090d1e');
  this.rect(X+72,Y+14,16,3,'#50cfff44');
  const body=[
   [28,42],[22,46],[17,49],[11,52],[6,55],[2,58],[0,61],[0,64],
   [1,67],[1,70],[2,73],[3,76],[4,76],[6,74],[8,72],[11,70],[14,68],[17,65]
  ];
  body.forEach(([a,b],h)=>{
   strip(a,b,h,'#');
   if(h>0&&h<17)strip(a+1,b-1,h,'wwlllwwlmmlwwlmss'[h]);
  });
  for(let i=0;i<5;i++){
   strip(26-i*4,32-i*2,i+1,'l');
   strip(33-i*2,43+i*3,i+1,'n');
   strip(40+i*3,43+i*3,i+1,'b');
   strip(34-i*2,36-i*2,i+1,'g');
  }
  for(let i=0;i<4;i++){
   strip(10-i*2,19-i*2,4+i,'s');
   strip(18-i*2,29-i*2,4+i,'m');
   strip(41-i,51-i,6+i,'d');
   strip(42-i,47-i,6+i,'b');
   strip(40-i,48-i,11+i,'n');
   strip(18+i*2,35+i,9+i,'l');
   strip(49+i*3,56+i*3,7+i,'w');
  }
  strip(20,39,8,'w');strip(23,36,7,'w');
  strip(28,48,10,'m');strip(18,34,14,'m');
  strip(1,4,7,'d');this.rect(X+1,Y+7,3,2,'#ff405c');
  strip(71,76,11,'c');strip(72,76,12,'i');
  for(const cx of [15,58]){
   for(let j=-6;j<=6;j++){
    for(const [r,k] of [[6,'#'],[5,'d'],[4,'l'],[3,'m'],[1,'s']]){
     if(Math.abs(j)>r)continue;
     const w=Math.floor(Math.sqrt(r*r+.5*r-j*j));
     strip(cx-w,cx+w,14+j,k);
    }
   }
   strip(cx-2,cx+2,11,'w');strip(cx-2,cx+2,17,'s');
  }
 }
 patrolCar(x,y,t,pursuer){
  this.patrolTiles??=[patrolTile(false),patrolTile(true)];
  x=Math.round(x);y=Math.round(y);
  // Incoming patrols and cars giving chase alternate their light bars.
  const blue=(Math.floor(t*4)+(pursuer?1:0))%2;
  const light=blue?'#188aff':'#ff2348';
  const beamX=x+(blue?7:-7);
  for(const dx of [-9,5]){
   this.rect(x+dx-1,y-25,6,8,'#fff0ac24');
   this.rect(x+dx,y-21,4,4,'#ffec9566');
  }
  this.rect(beamX-11,y-6,22,7,light+'28');
  this.rect(beamX-8,y-8,16,11,light+'28');
  this.c.drawImage(this.patrolTiles[blue],x-12,y-20);
  this.rect(beamX-4,y-6,8,7,light+'29');
 }
 civilianCar(x,y,col,id=0){
  if(this.artSprite('cars',Math.abs(Math.floor(id))%8,x,y,23,40))return;
  this.rect(x-12,y-19,24,38,'#090f1c');
  for(let dx of [-13,9])for(let dy of [-13,9])this.rect(x+dx,y+dy,4,8,'#060810');
  this.rect(x-9,y-19,18,38,col);
  this.rect(x-8,y-16,16,5,'#afb9c5');
  this.rect(x-8,y-9,16,9,'#273b50');
  this.rect(x-7,y+3,14,5,'#151e35');
  this.rect(x-8,y+13,16,4,col);
  for(const dx of [-8,3]){
   this.rect(x+dx,y-18,5,2,WHITE);
   this.rect(x+dx,y+17,5,2,PINK);
  }
 }
 driveScene(e,t){this.rect(0,0,W,H,'#151a2a');let s=e.roadScroll;
  for(let y=24;y<H;y+=4){let center=e.roadCenter(y);this.rect(center-113,y,226,4,'#c7c1aa');this.rect(center-109,y,218,4,'#333a4b');this.rect(center-104,y,208,4,'#242b3d');for(let i=1;i<5;i++)if((s+y)%32<15)this.rect(center-107+i*43,y,1,4,'#8591a2')}
  g.XscapeSD.road(this,e);
  for(let y=24-(s%32);y<H;y+=32){let c=e.roadCenter(y);this.tile('roofTiles',6,c-122,y,10,32);this.tile('roofTiles',7,c+112,y,10,32)}
  for(let y=24-(s%76);y<H;y+=76){let c=e.roadCenter(y);for(let dx of [-129,129]){this.rect(c+dx-7,y-8,14,16,'#111722');this.rect(c+dx-4,y-4,9,6,'#a5a58d');this.rect(c+dx-2,y,4,6,GOLD);this.rect(c+dx-7,y-1,14,3,'#daeeff22');this.tile('roofTiles',8,c+dx-10,y-19,19,33,dx<0?1:-1)}}
  for(const f of e.traffic){
   if(!Number.isFinite(f.x))continue;
   if(f.police)this.patrolCar(f.x,f.y,t,f.pursuer);
   else this.civilianCar(f.x,f.y,['#885776','#8a9b70','#a48b56','#617aa4'][Math.floor(f.id)%4],f.id);
  }
  for(let cd of e.roadCDs)if(Number.isFinite(cd.x))this.pickup({x:cd.x,y:cd.y,kind:'cd'},0,t);
  if(e.travel>e.level.duration-4){let y=27+(e.travel-(e.level.duration-4))*15;this.rect(390,y-18,95,52,'#394052');this.rect(390,y-18,95,2,GOLD);this.text('HELICOPTER PICKUP',438,y-21,11,GOLD,'center');this.helicopter(437,y+9,t)}
  if(e.assist||e.invincible<=0||Math.floor(t*12)%2)this.getaway(e.p.x,e.p.y,e.braking);
  this.text('SPEED '+Math.round(e.driveSpeed),7,39,12,CYAN);this.text(e.braking?'BRAKING':'PURSUIT '+Math.min(5,1+Math.floor(e.travel/(e.level.duration/5)))+'/5',505,39,12,e.braking?GOLD:PINK,'right')
 }
 helicopter(X,Y,t){
 if(this.artSprite('heli',0,X-5,Y,65,25)){
  this.artSprite('rotors',0,X,Y-15,76*(.3+.7*Math.abs(Math.cos(t*42))),5);
  const c=this.c;c.save();c.translate(Math.round(X-32),Math.round(Y-4));c.rotate(t*35);this.artSprite('rotors',1,0,0,9,9);c.restore();return;
 }let c=this.c;c.save();c.translate(Math.round(X),Math.round(Y));this.rect(-32,-4,29,4,'#656d87');this.rect(-32,-12,4,14,'#747c96');this.rect(-35,-12,7,3,PINK);this.rect(-15,-8,28,16,'#9ba7b4');this.rect(-19,-5,39,9,'#bbc2cc');this.rect(15,-2,9,7,'#666c85');this.rect(-11,-5,12,8,'#234558');this.rect(3,-5,10,9,CYAN);this.rect(13,-2,6,6,'#3d7fa0');this.rect(-18,4,37,2,GOLD);this.rect(-1,-16,3,7,'#c9cfda');let rr=15+Math.abs(Math.sin(t*45))*22;this.rect(-rr,-16,rr*2,2,'#e2e8ed');this.rect(-13,8,3,5,'#707c91');this.rect(13,8,3,5,'#707c91');this.rect(-19,13,41,2,'#c6ccda');this.rect(-3,10,2,2,t%1<.5?PINK:WHITE);c.restore()}
 obstacle(o,x,t){let y=o.y,w=o.w,h=o.h; if(o.kind==='balloon'&&this.artSprite('balloons',0,x,y,w,h))return; if(x< -100||x>W+100)return;
 if(o.wave!==undefined&&!o.city){
  const sign=o.side==='top'?1:-1,edge=y+sign*h/2;
  if(this.art?.clouds){
   this.c.save();this.c.beginPath();this.c.rect(x-w/2,y-h/2,w,h);this.c.clip();
   for(let j=y-h/2;j<y+h/2;j+=35)this.tile('clouds',Math.abs(o.wave)%2,x-w/2,j,w,42);
   this.c.restore();
   if(o.kind==='bolt')this.artSprite('lightning',Math.floor(t*5+o.wave)%3,x,y,w*.78,h);
   this.line(o.kind==='bolt'?GOLD:'#fa84aa',x-w/2,edge-sign,x+w/2,edge-sign,1);return
  }
  for(let i=0;i<16;i++){
   const q=x-w/2+i*w/16,v=w/16+1;
   const inset=Math.min(h*.35,Math.round(4+3*Math.sin(i*1.25+t*.8)+Math.pow(Math.abs(i-7.5)/7.5,5)*11));
   const a=edge-sign*inset;
   this.rect(q,sign>0?a-h+inset:a,v,h-inset,'#383957');
   this.rect(q,a-(sign>0?12:0),v,12,'#666689');
   this.rect(q,a-(sign>0?4:0),v,4,'#999ac0');
   this.rect(q,edge-1,v,2,o.kind==='bolt'?GOLD:'#fa84aa');
   for(let j=25;j<h-10;j+=28)this.rect(q,a-sign*j,v,5,'#505376')
  }
  if(o.kind==='bolt'||h>48)this.poly(o.kind==='bolt'?GOLD:'#b6b9db',x+6,y-15,x-10,y+2,x,y+2,x-6,y+15,x+11,y-3,x+2,y-3);
  return
 }
 if(o.kind==='cloud'){for(let k=0;k<5;k++){let q=x-w/2+k*w/5;this.rect(q,y-h*.34-Math.sin(k+1)*5,w/4+4,h*.64+Math.sin(k)*9,'#74728e');this.rect(q+2,y-h*.23,w/4,h*.45,'#434765')}this.line(PINK,x-w*.48,y+h*.46,x+w*.48,y+h*.46,1);this.text('!',x,y+4,13,GOLD,'center')}
 else if(o.kind==='bolt'){this.rect(x-w/2,y-h/2,w,h,'#e6c75218');this.line('#c4a65e',x-w/2,y-h/2,x-w/2,y+h/2,1);this.line('#c4a65e',x+w/2,y-h/2,x+w/2,y+h/2,1);this.poly(t%0.25<.13?'#ffffd5':GOLD,x+6,y-h/2,x-12,y+2,x+1,y+2,x-8,y+h/2,x+14,y-9,x+2,y-9)}
 else if(o.kind==='tower'){if(this.tile('roofTiles',10,x-w/2,y-h/2,w,h))return;this.rect(x-w/2,y-h/2,w,h,'#242c41');this.rect(x-w/2,y-h/2,w,3,'#9f9cad');for(let u=0;u<w-8;u+=10)for(let v=0;v<h-12;v+=10)this.rect(x-w/2+5+u,y-h/2+7+v,3,4,GOLD);this.rect(x-1,y-h/2-5,2,5,PINK)}
 else{for(let yy=-h/2;yy<h/2-9;yy++){let v=Math.sqrt(Math.max(0,1-(yy/(h/2))**2))*w/2;this.rect(x-v,y+yy,v*2,1,yy<0?'#cb3d6c':'#963255')}this.rect(x-2,y+h/2-9,4,8,'#ece1bb');this.rect(x-5,y+h/2-1,10,5,'#ae8b52')}}
 terminal(s,e,cam){let x=s.x-cam,y=s.y-52;if(x<-70||x>W+70)return;let active=s.kind==='code'?e.codeSolved||e.level.code.slice(0,e.codeProgress).includes(s.id):s.kind==='timer'?e.gateUntil>e.time||e.passedGates.size:s.kind==='toggle'?e.switchOn:s.kind==='lure'?e.lure:e.clueRead;this.rect(x-15,y,30,26,'#101828');this.rect(x-13,y+2,26,22,'#64798b');this.rect(x-10,y+5,20,11,'#172436');this.text(s.kind==='code'?String(s.id):s.kind==='clue'?'?':s.kind==='lure'?(active?'ON':'OFF'):'ON',x,y+14,13,active?'#64f7ae':GOLD,'center');this.rect(x-9,y+19,18,3,active?'#64f7ae':PINK);this.rect(x-3,y+26,6,26,'#45526a');if(s.kind==='lure')this.tile('prisonTiles',active?6:5,x-14,y,28,30);
 else if(s.kind==='clue')this.tile('prisonTiles',13,x-17,y,34,28);
 else if(s.kind==='timer'||s.kind==='toggle')this.tile('roofTiles',4,x-15,y,30,30);
 else this.tile('prisonTiles',active?15:14,x-15,y,30,26);
 if(s.kind==='code')this.text(String(s.id),x,y+14,12,WHITE,'center');
 this.text(s.label,x,y-5,11,CYAN,'center');if(e.nearSwitch()===s){this.rect(x-18,y-25,36,13,'#121a2b');this.text('E / USE',x,y-15,11,GOLD,'center')}}
 cable(b,cam,t){let x=b.x-cam;if(x<-b.w||x>W)return;this.rect(x,b.y-4,b.w,4,'#3b414f');for(let i=0;i<b.w;i+=7)this.rect(x+i,b.y-3,4,2,b.active?GOLD:b.warning?PINK:'#677286');if(b.active){for(let i=4;i<b.w;i+=13){let h=5+Math.round(rng(i+Math.floor(t*8))*6);this.line('#f9ef98',x+i,b.y-4,x+i-2,b.y-4-h,1)}}}
 catalogScene(t){
  this.gradient('#121326','#383043');
  for(let i=0;i<36;i++){
   const x=rng(i*9)*213,y=rng(i*19)*H;
   this.rect(x,y,1+(i%4===0),1+(i%4===0),i%4===0?GOLD:'#746543');
  }
  // The archival binder sits in its own display case beside the reward panel.
  this.rect(19,38,190,213,'#100e1b');
  this.rect(20,39,188,211,'#8e7349');
  this.rect(22,41,184,207,'#2b2538');
  this.rect(24,43,180,203,'#1b182b');
  this.rect(30,197,168,26,'#121126');
  this.rect(30,197,168,3,'#c7a86c');
  this.prop('catalog',114,127+Math.sin(t*2)*2,6);
  this.text('BEATLES',114,214,16,GOLD,'center');
  this.text('CATALOG',114,231,15,SILVER,'center');
  for(let i=0;i<4;i++){
   const x=44+i*43,y=66+((i*37+Math.floor(t*5)*9)%111);
   this.rect(x-2,y,5,1,GOLD);this.rect(x,y-2,1,5,WHITE);
  }
 }
 locker(x,y,w,active){
  if(this.tile('stageTiles',active?2:0,x,y-49,w,49))return;
  this.rect(x,y-44,w,44,INK);this.rect(x+2,y-42,w-4,40,active?'#41566a':'#5f6c82');
  this.rect(x+3,y-41,w-6,2,SILVER);
  this.rect(x+w/2,y-39,2,37,INK);
  for(let j of [.25,.75]){
   for(let i=0;i<3;i++)this.rect(x+w*j-4,y-36+i*3,8,1,INK);
   this.rect(x+w*j-1,y-21,3,6,active?CYAN:GOLD)
  }
 }
 basement(e){
  const l=e.level,[cx,cy]=e.cell,ox=14-e.camera,oy=52-e.cameraY;
  this.rect(0,0,W,H,'#080e20');
  for(let j=0;j<l.map.length;j++)for(let i=0;i<l.map[j].length;i++){
   const x=ox+i*28,y=oy+j*28,t=l.map[j][i],room=Math.floor(i/13);
   if(x<-16||x>528||y<14||y>280)continue;
   if(t==='#'){
    this.rect(x-14,y-14,28,28,'#131d31');
    this.rect(x-14,y-14,28,21,['#364665','#61404b','#374e56','#524464'][room]);
    this.rect(x-14,y-14,28,2,'#8395ac');this.rect(x-14,y+6,28,2,'#243047');this.tile('mazeTiles',i%3===0?2:i%3===1?3:4,x-14,y-14,28,28);if(j%3===0&&i%4===0)this.tile('mazeTiles',5+(i+j)%5,x-11,y-11,22,22);
    if(i%3===0&&!this.art?.mazeTiles){this.rect(x-10,y-9,20,11,INK);for(let n=0;n<3;n++)this.rect(x-8,y-7+n*3,16,1,'#697992')}
   }else{
    this.rect(x-13,y-13,27,27,'#11192a');this.tile('mazeTiles',(i+j)%5===0?1:0,x-14,y-14,28,28);if(t==='.'&&(i+j)%17===0)this.tile('mazeTiles',9,x-8,y-8,16,16);
    if(e.visited.has(i+','+j))this.rect(x-2,y-2,4,4,'#466b7b');
    if(t==='L'){this.rect(x-11,y-12,22,25,'#506883');this.rect(x-9,y-11,18,2,CYAN);for(let n=0;n<3;n++)this.rect(x-7,y-6+n*3,14,2,INK);this.rect(x+5,y+5,3,6,GOLD)}
    if('123'.includes(t)){this.rect(x-11,y-11,22,22,e.clues.has(+t)?'#276753':'#89426b');this.text(t,x,y+6,17,WHITE,'center')}
    if(t==='E'){this.rect(x-13,y-12,26,24,'#206857');this.tile('mazeTiles',e.pad?16:15,x-13,y-14,26,28);this.text('EXIT',x,y+4,11,GOLD,'center')}
    if(t==='L')this.tile('mazeTiles',i===cx&&j===cy?12:10,x-12,y-13,24,26);
    if('123'.includes(t))this.tile('mazeTiles',e.clues.has(+t)?14:13,x-11,y-11,22,22);
   }
  }
  l.discs.forEach(([i,j],n)=>{if(!e.collected.has(n))this.pickup({kind:'cd',x:ox+i*28,y:oy+j*28},0,e.time)});
  for(const f of e.patrols()){
   const x=ox+f.x*28,y=oy+f.y*28,end=ox+f.end*28;
   this.poly('#ffcf6244',x,y-3,end,y-13,end,y+13,x,y+3);
   if(this.actor('mazePeople',(f.dir>0?1:3)*6+3+1+Math.floor(e.time*8)%2,x,y+11,24))continue;
   this.rect(x-8,y-5,16,14,'#5478a4');this.rect(x-5,y-10,10,9,'#d19f7c');
   this.rect(x-7,y-12,14,5,INK);this.rect(x+f.dir*8-2,y-2,5,5,GOLD)
  }
  const x=ox+cx*28,y=oy+cy*28,hide=l.map[cy][cx]==='L';
  if(!hide){
   const direction=e.direction||e.facing||'down',r={up:0,right:1,down:2,left:3}[direction]??2;
   if(!this.actor('mazePeople',r*6+(e.direction?1+Math.floor(e.time*8)%2:0),x,y+11,25)){
   this.rect(x-6,y-3,12,10,'#ee853b');this.rect(x-5,y-8,10,7,'#131522');this.rect(x-3,y-5,6,4,'#efc196');this.rect(x-5,y+7,4,2,WHITE);this.rect(x+1,y+7,4,2,WHITE)}
  }else this.text('▼',x,y-14,13,CYAN,'center');
  if(cx===9&&cy===9&&!e.assist&&Math.sin(e.time*4)>.75)this.prop('ghost',x-11,y-1);
  if(e.secretHold>.5&&!e.assist)this.rect(x-12,y+10,16*e.secretHold,2,CYAN);
  this.rect(0,24,512,15,INK);this.rect(0,254,512,20,INK);
  this.text(l.rooms[Math.floor(cx/13)],8,35,12,CYAN);
  this.text(hide?'HIDDEN':e.alert?'SPOTTED':'B2  /  SERVICE TUNNELS',504,35,12,e.alert?PINK:GOLD,'right');
  if(e.alert)this.rect(205,29,100*e.alert/.62,4,PINK);
  if(e.pad){this.rect(103,83,306,126,'#6b829b');this.rect(105,85,302,122,'#10172b');this.text('SECURITY OVERRIDE',256,108,18,CYAN,'center');
   e.digits.forEach((v,i)=>{let x=202+54*i;this.rect(x-20,118,40,47,i===e.cursor?GOLD:'#364463');this.text(String(v),x,152,32,i===e.cursor?INK:WHITE,'center')});
   this.text('LEFT / RIGHT SELECT   UP / DOWN SET',256,183,13,WHITE,'center');this.text('E / USE TO CONFIRM',256,198,12,CYAN,'center')}
  l.clues.forEach((v,i)=>this.text((i+1)+'   '+(e.clues.has(i+1)?v:'?'),84+i*172,268,14,e.clues.has(i+1)?GOLD:SILVER,'center'))
 }
 dropScene(e){
  const t=e.glide,x=e.p.x;
  this.gradient('#121733','#98577a');
  this.stars(0,e.time);
  if(t===undefined){
   this.skyline(10*e.time,e.time,true);
   const ready=e.dropPhase()>=2&&e.dropPhase()<=3.7;
   this.rect(196,45,99,211,'#ffc84438');
   for(let a of [196,295])this.rect(a,45,2,211,GOLD);
   this.helicopter(x,96,e.time);
   this.text(ready?'E / USE  •  JUMP NOW':'WAIT FOR THE GOLD ZONE',256,160,20,ready?GOLD:WHITE,'center');return
  }
  const y=114;
  this.c.save();this.c.translate(0,-95+Math.min(95,t*5));this.skyline(0,e.time,true);this.c.restore();
  if(t<2)this.helicopter(256+t*165,57-t*28,e.time);
  const ground=y+(21-t)*68;
  if(ground<370){
 this.artSprite('stadium',0,256,ground-20,500,180);
   for(let j=0;j<7;j++){
    const row=ground-59+j*8;
    this.rect(0,row,W,8,j%2?'#3a3f5e':'#222841');
    for(let i=0;i<80;i++)this.rect(i*7+Math.sin(j)*4,row+2,2,2,[PINK,CYAN,GOLD,WHITE][(i+j)%4])
   }
   for(const a of [42,430]){
    this.rect(a,ground-103,4,103,SILVER);
    this.rect(a-15,ground-108,34,11,WHITE);
    this.poly('#d0e8ff38',a-14,ground-97,a+17,ground-97,a+68,ground,a-55,ground)
   }
   this.rect(0,ground-4,W,4,WHITE);

   this.rect(0,ground,512,180,'#193d42');
   for(let a of [82,411]){this.rect(a,ground-20,20,24,INK);this.rect(a-6,ground-22,32,5,WHITE)}
   this.rect(230,ground,52,6,GOLD);this.rect(240,ground+6,32,5,PINK);
   this.artSprite('stadium',0,256,ground+12,500,200);
   this.rect(230,ground,52,4,GOLD);
   this.text('▼',256,ground-4,14,GOLD,'center')
  }
  e.level.hoops.forEach((hx,i)=>{
   const ry=y+((i+1)*2.1-t)*68;
   if(ry<26||ry>273)return;
   for(let a=0;a<32;a++)this.rect(hx+36*Math.cos(a*Math.PI/16)-3,ry+9*Math.sin(a*Math.PI/16),6,3,ry<y?'#797a95':GOLD)
  });
  const parachuteReady=!!this.art?.parachute;
  if(parachuteReady)this.artSprite('parachute',t<.3?1:e.braking?5:e.p.vx<-12?3:e.p.vx>12?4:2,x,y-30,65,84);
  if(!parachuteReady){
  const w=Math.min(36,9+70*t);
  for(let i=-3;i<=3;i++){
   const h=12+Math.round(Math.sqrt(9-i*i)*5),a=x+i*w/3.5;
   this.rect(a-w/7,y-45-h,w/3.5+1,h,i%2?WHITE:'#df315e');
   this.line('#dce7ff',a,y-45,x+Math.sign(i)*6,y-24,1)
  }
  this.sprite({x,y,h:32,face:1},0,t,'blue',6);
  }
  this.rect(0,24,512,17,INK);
  this.text('WIND '+(e.wind<0?'◀ ':'▶ ')+Math.round(Math.abs(e.wind)),7,37,12,CYAN);
  this.text(t<17?'STEER THROUGH RINGS':e.braking?'BRAKE ON':'CENTER + HOLD USE',256,37,13,GOLD,'center');
  this.text(Math.ceil((21-t)*68)+' M',505,37,12,WHITE,'right');
  if(t>=17){this.rect(230,253,52,5,GOLD);this.rect(x-2,246,5,12,WHITE)}
 }
 corridor(e,cam){
  for(const f of e.fighters.filter(f=>!f.doorDelay)){
   const x=f.b-87-cam,doorY=260,open=!f.hidden;
   this.doorway(x,doorY,40,70,open,'',false);
   this.rect(x-8,181,16,5,open?'#4ecc9e':f.openAt<Infinity&&Math.floor(e.time*9)%2?PINK:'#7c394f')
  }
  e.level.relays.forEach((x,i)=>{if(e.openLocks.has(i))return;let y=e.lockY(i);x-=cam;this.rect(x-5,y-12,22,24,INK);this.rect(x-3,y-10,18,20,CYAN);this.rect(x,y-7,12,14,INK);this.rect(x+3,y-4,6,8,GOLD);this.tile('prisonTiles',10,x-5,y-12,22,24)});
  for(const q of e.shots){this.rect(q.x-cam-6,q.y-2,12,4,CYAN);this.rect(q.x-cam-3,q.y-1,6,2,WHITE)}
 }
 draw(e,t=0,win=false,catalog=false){const c=this.c,p=palettes[e?.level.theme||'roof'];let l=e?.level,cam=e?.camera||0,time=e?.time||t;this.theme=l?.theme||'roof';this.levelNumber=e?.index||0;
 // The public demo never displays the archived 2D menu or stage art.
 if((g.XSCAPE_DEMO||this.demoEnding)&&!e){
  if(!this.demoMenuImage&&this.atlas&&g.XscapeAirArt?.drawIntro(this,22.2)){
   this.demoMenuImage=document.createElement('canvas');this.demoMenuImage.width=this.canvas.width;this.demoMenuImage.height=this.canvas.height;this.demoMenuImage.getContext('2d').drawImage(this.canvas,0,0);
  }
  if(this.demoMenuImage){c.drawImage(this.demoMenuImage,0,0,W,H);this.rect(0,0,W,H,'#080e1850');}
  else this.gradient('#141d2a','#080d15');
  return;
 }
 if(e?.level.type==='air3d'){g.XscapeAirArt.draw(this,e);return;}
 if(e?.level.type==='stairs3d'){g.XscapeStairArt.draw(this,e);return;}
 if(e?.level.type==='stealth'){g.XscapeSilentArt.draw(this,e);return;}
 if(e?.level.type==='cell'){g.XscapeCellArt.draw(this,e);return;}
 if(catalog){this.catalogScene(t);return}
 if(win){this.stageBackground(0,t,true);
  const opening=Math.max(0,Math.min(1,(t-.4)/3));
  const curtainWidth=256*(1-opening);
  if(curtainWidth>0){for(let x=0;x<curtainWidth;x+=24){this.rect(x,24,24,235,x%48?'#711d37':'#982a47');this.rect(512-x-24,24,24,235,x%48?'#711d37':'#982a47')}}
this.rect(0,258,W,30,'#171c31');this.rect(0,258,W,3,'#a6b0c8');const pose=t<.8?0:t<1.9?1:t<2.3?2:t<2.65?3:t<3?4:t<3.4?5:t<4.2?6:7;
 if(!this.actor('stageBack',pose,256,258,64))this.actor('victory',0,256,258,64);
 for(let i=0;i<100;i++)this.rect((i*67+t*18)%W,((i*59+t*53)%H),2,3,[CYAN,GOLD,PINK][i%3]);return}
 if(e?.dropAt!==undefined){this.dropScene(e);this.hud(e);return}if(l?.type==='maze'){this.basement(e);this.hud(e);return}if(l?.type==='drive'){this.driveScene(e,time)}else if(l?.type==='flight'){let scroll=e.scroll();this.gradient(p.top,p.bottom);if(l.theme==='berlin'){this.skyline(scroll+e.recoveryDistance,time,true)}else{g.XscapeSD.background(this,'storm',(scroll+e.recoveryDistance)*.07,24,244,640,.18);for(let n=0;n<3;n++)this.artSprite('clouds',n%2,((n*240-scroll*.32)%750+750)%750-100,75+n*20,190,85);if(Math.sin(time*1.37)>.992)this.rect(0,0,W,H,'#a4b2ff22')}
 if(!e.cdRecovery){e.flightObstacles().forEach(b=>this.obstacle(b,b.x-scroll,time));l.rings.forEach(([x,y],i)=>{if(!e.flightRings.has(i))this.pickup({x:x-scroll,y,kind:'cd'},0,time)})}
 if(e.cdRecovery){this.rect(124,29,264,17,'#0c1024');this.text('COLLECT '+(l.cdGoal-e.cds)+' MORE CDs',256,41,13,SILVER,'center')}
 if(!e.cdRecovery){this.text('SPEED '+Math.round(e.flightRate*100)+'%',7,39,11,CYAN);if(e.flightRate>1.10)this.text('ACCELERATING',505,39,11,GOLD,'right');else if(e.flightRate<.9)this.text('SLOWING',505,39,11,CYAN,'right')}
 if(e.cdRecovery&&e.recoveryRing)this.pickup({...e.recoveryRing,kind:'cd'},0,time);
 if(e.assist||e.invincible<=0||Math.floor(time*14)%2)this.helicopter(e.p.x,e.p.y,time);this.rain(e,time)
 }else{
 if(l?.theme==='prison'||l?.theme==='dark'||l?.theme==='backstage')this.wall(p,cam,l.theme,time,l);
 else if(l?.theme==='show'){
  this.gradient('#201020','#511d35');
  for(let x=0;x<W;x+=32){this.rect(x,24,32,236,x%64?'#651c34':'#7e233e');this.rect(x+3,24,3,236,'#a84b5d');this.rect(x+28,24,4,236,'#351029')}
 }
 else{this.gradient(p.top,p.bottom);if(l?.theme==='roof')g.XscapeSD.background(this,'rooftop',cam*.20,24,236,512,.08);else this.skyline(cam,time,false);
 if(l?.theme==='roof'&&this.art?.roofTiles){for(let i=-1;i<4;i++)this.tile('roofTiles',10,i*200-cam*.25%200,155,200,75);
 for(let i=0;i<5;i++){const x=i*150-cam*.65%150;this.tile('roofTiles',14,x,160,40,58)}}
 }
 if(!l){this.rect(0,259,W,29,'#29334d');this.helicopter(380+Math.sin(t)*20,87+Math.sin(t*2)*4,t);this.sprite({x:68,y:260,h:32,face:1,vx:0,ground:true},0,t,'prison',0);return}
 if(l.theme==='dark'){(l.shadows||[]).forEach(([a,b])=>{this.rect(a-cam,250,b-a,10,'#35675e50');this.rect(a-cam,257,b-a,2,'#71bdac')});e.beams().forEach(b=>{let x=b.x-cam,z=b.target-cam;this.poly('#ffee6e23',x-3,36,z-24,260,z+24,260,x+3,36);this.line('#f3d67d68',x,37,z-24,260,1);this.line('#f3d67d68',x,37,z+24,260,1);this.rect(x-7,31,14,8,'#888c9b');this.rect(x-4,38,8,3,GOLD);this.tile('roofTiles',3,x-12,27,24,22,b.target>b.x?1:-1)})}
 if(l.theme==='backstage'){

 for(let [a,b] of l.hides||[]){const y=e.surfaceY((a+b)/2);this.locker(a-cam,y,b-a,e.hidden()&&e.p.x>=a&&e.p.x<=b);if(Math.abs(e.p.x-(a+b)/2)<65)this.text('DOWN TO HIDE',(a+b)/2-cam,y-53,11,CYAN,'center')}
 for(let f of e.fans()){let x=f.x-cam,y=f.y-23,z=x+f.face*(l.fanRange||114),alarm=e.fanSees(f);this.poly(alarm?'#ff477a52':'#f4cd5a25',x,y,z,y-28,z,y+32);this.line(alarm?'#ff719a':'#d6b76680',x,y,z,y-28,1);this.line(alarm?'#ff719a':'#d6b76680',x,y,z,y+32,1)}
 let x=1370-cam;this.doorway(x,116,76,66,true,'',true);this.text('DRESSING ROOM',x,40,12,GOLD,'center')
 }
 // Track and mark the moving lift.
 for(let m of l.moving||[])this.line('#b3bacd55',m.x-cam,m.y+7,m.x+m.dx+m.w-cam,m.y+m.dy+7,2);
 if(l.combat&&l.fighters[0].lure){if(this.art?.prisonTiles){this.tile('prisonTiles',1,16-cam,66,144,191);this.tile('prisonTiles',e.lureOpen?4:2,126-cam,66,34,191);this.text('CELL 01',88-cam,58,14,WHITE,'center');this.text(e.lureOpen?'OPEN':'LOCKED',124-cam,50,12,e.lureOpen?'#73f4bb':PINK,'center')}else{this.rect(16-cam,66,144,191,'#1a20365d');for(let x=19;x<160;x+=13){this.rect(x-cam,66,3,187,'#5e687d');this.rect(x-cam+1,66,1,187,'#9babc1')}this.rect(15-cam,66,145,5,'#78879a');this.rect(15-cam,249,145,5,'#78879a');this.tile('prisonTiles',e.lureOpen?4:2,126-cam,66,34,191);this.text('CELL 01',88-cam,58,14,WHITE,'center');this.text(e.lureOpen?'OPEN':'LOCKED',124-cam,50,12,e.lureOpen?'#73f4bb':PINK,'center')}}
 // Frame every gameplay gate even after the gate rises. The lintel never overlaps its traversable opening.
 for(const b of l.solids.filter(b=>b.kind==='gate')){
  const x=b.x-cam,base=b.y+b.h;if(x<-70||x>W+70)continue;
  const top=Math.max(24,b.y-8);this.rect(x-6,24,b.w+12,Math.max(0,top-24),'#3c4755');
  this.rect(x-5,top,4,base-top,'#637180');this.rect(x+b.w+1,top,4,base-top,'#344352');
  this.rect(x-6,top-4,b.w+12,4,'#8e98a3');
  // A secure jamb and a visible status panel connect the barrier to the building.
  const panelY=Math.max(top+13,base-49);
  this.rect(x-14,panelY,9,15,'#222c35');this.rect(x-12,panelY+2,5,5,e.gateOpen(b)?'#77d8a4':'#e26d66');this.rect(x-12,panelY+10,5,2,'#85929c');

  if(e.gateOpen(b)){this.rect(x,top,b.w,Math.min(8,base-top),'#27313e');this.rect(x-4,base-1,b.w+8,1,'#adb5be');}
 }
 // Exit is a wall opening at the actual floor height. Draw it before actors and obstacles.
 if(!['roof','show'].includes(l.theme))this.doorway(l.exit[0]-cam,l.exit[1],34,57,e.ready(),e.ready()?'EXIT':'LOCKED',l.theme==='backstage');
 e.solids().forEach(b=>this.block(b,cam,p));
 if(l.relays)this.corridor(e,cam);else for(const q of e.shots){this.rect(q.x-cam-6,q.y-2,12,4,CYAN);this.rect(q.x-cam-3,q.y-1,6,2,WHITE)}
 if(l.theme==='backstage')for(let [a,b] of l.breaks||[]){const x=a-cam,z=b-cam;if(z<0||x>W)continue;
 if(!e.broken(a)){
  this.tile('stageTiles',e.cracks.has(a)?7:6,x,260,b-a,28);
  const color=e.cracks.has(a)?GOLD:'#f5cf82';
  for(const dx of [3,12,24,34,44]){this.line(color,x+dx,260,x+dx+6,265,2);this.line(color,x+dx+6,265,x+dx+2,272,2);this.line(color,x+dx+6,265,x+dx+11,264,1)}
  continue
 }
 this.rect(x,260,b-a,28,'#070a12');this.rect(x+3,274,b-a-6,14,'#11101d');this.poly('#7e7786',x-11,260,x,260,x+5,264,x-2,268,x+2,272,x-8,267);this.poly('#7e7786',z+11,260,z,260,z-5,264,z+2,268,z-2,272,z+8,267);this.line('#1b1a2a',x-8,260,x-17,255,1);this.line('#1b1a2a',z+8,260,z+15,256,1);this.poly('#3c3a4b',x+8,281,x+14,276,x+21,280,x+18,285);this.poly('#535062',z-18,278,z-8,276,z-5,283,z-15,285);this.line('#745554',x+17,275,x+27,280,2);this.line('#745554',z-15,275,z-26,282,2)}

 e.arcs().forEach(b=>this.cable(b,cam,time));(l.switches||[]).forEach(s=>this.terminal(s,e,cam));
 l.pickups.forEach((it,i)=>{if(!e.collected.has(i)&&!(it.kind==='master'&&e.previousMasters.has(it.id))&&!(it.kind==='catalog'&&e.previousCatalog))this.pickup(it.kind==='key'?{...it,security:true}:it,cam,time)});
 e.enemies().forEach(b=>this.person(b,cam,time));for(let f of e.fighters){if(f.hidden)continue;this.combatGuard(f,cam,time);if(f.key&&f.hp<=0&&!f.keyTaken)this.pickup({x:f.x,y:f.y-15,kind:'key'},cam,time)}e.fans().forEach(b=>{this.person({...b,stairs:l.solids.some(s=>s.kind==='stairs'&&b.x>=s.x&&b.x<s.x+s.w),alarmed:e.fanSees(b),searching:Math.abs(b.x-e.p.x)<50&&e.hidden()},cam,time);if(e.fanSees(b))this.text('!',b.x-cam,b.y-37,14,PINK,'center')});
 if(l.checkpoint){let x=l.checkpoint[0]-cam,y=l.checkpoint[1];this.rect(x,y-35,2,35,'#a4aebf');this.rect(x+2,y-35,16,10,e.checkpoint?'#57e6a5':'#6c7c92');this.rect(x+3,y-32,10,2,WHITE);this.rect(x-4,y-1,10,1,GOLD)}
 let ex=l.exit[0]-cam,ey=l.exit[1];if(l.theme==='roof'){this.rect(ex-38,ey-2,75,2,GOLD);this.parkedGetaway(ex,ey-2);this.text('GETAWAY CAR',ex,ey-51,13,CYAN,'center')}
 else if(l.theme==='show'){this.tile('stageTiles',16,ex-45,ey,90,28);this.rect(ex-45,ey-2,90,2,GOLD);this.poly('#f8f1cc33',ex-20,32,ex-47,ey,ex+47,ey,ex+20,32);this.text('CENTER STAGE',ex,ey-57,13,GOLD,'center')}
 
 if(!e.hidden()&&(e.assist||e.invincible<=0||Math.floor(time*14)%2||time<.4)){
   c.save();if(e.hasPower(2))c.globalAlpha=.35;
   if(e.hasPower(4)){let x=e.p.x-cam,y=e.p.y;this.line(CYAN,x-13,y-35,x-13,y-4,2);this.line(CYAN,x+13,y-35,x+13,y-4,2);this.line(CYAN,x-10,y-38,x+10,y-38,2);this.line(CYAN,x-10,y-1,x+10,y-1,2)}
   if(e.hasPower(5)&&Math.abs(e.p.vx)>10){for(let j=1;j<=3;j++)this.rect(e.p.x-cam-e.p.face*(8+j*6),e.p.y-9-j*4,4,1,CYAN)}
   this.fighterPlayer(e,cam,time);
   if(l.relays&&!e.attack&&!this.art?.blaster){
    const x=e.p.x-cam,y=e.p.y-18,d=e.p.face;
    this.line(INK,x+d*5,y,x+d*18,y,6);
    this.line('#8198ad',x+d*5,y,x+d*17,y,4);
    this.line(CYAN,x+d*10,y,x+d*18,y,2);
    if(e.fireAt>e.time+.25)this.rect(x+d*20-2,y-2,4,4,WHITE);
   }
   c.restore();
 }
 }
 if(e)this.hud(e)
 }
 hud(e){const l=e.level;this.rect(0,0,W,24,'#0c1024');this.rect(0,23,W,1,'#7089a8');this.text(String(e.index+1).padStart(2,'0')+'  '+l.title,7,15,13,CYAN);let hearts='';for(let i=0;i<e.lives;i++)hearts+='♥ ';this.text('LIVES '+e.lives,505,15,13,WHITE,'right');let info=l.timer?'00:'+String(Math.max(0,Math.ceil(l.timer-e.time))).padStart(2,'0'):l.need?'KEYS '+e.keys+'/'+l.need:l.type==='flight'?'DISTANCE '+Math.round(e.travel/l.duration*100)+'%':''; if(l.combat)info='GUARDS '+e.combatRemaining()+'/'+e.fighters.length;else if(l.theme==='prison')info='KEY '+e.keys+'/2  CODE '+e.codeProgress+'/3';if(l.relays)info='LOCKS '+e.openLocks.size+'/5';if(l.type==='maze')info='CLUES '+e.clues.size+'/3';if(l.theme==='roof')info='FUEL '+(e.keys?'OK':'--');if(l.theme==='backstage')info='GEAR '+e.keys+'/2';if(e.glide!==undefined)info='RINGS '+e.ringCount+'/5';if(l.theme==='storm')info='STORM '+Math.min(5,1+Math.floor(e.travel/(l.duration/5)))+'/5';if(l.gateSeconds&&e.gateUntil>e.time&&!e.passedGates.size)info='GATE '+Math.max(0,e.gateUntil-e.time).toFixed(1)+'s';if(e.assist&&l.timer)info='FREE RUN';this.text(info,261,15,l.timer?18:13,l.timer&&l.timer-e.time<10?PINK:GOLD,'center');
 if(l.type==='drive'){info='DISTANCE '+Math.round(e.travel/l.duration*100)+'%';this.rect(208,2,150,20,'#0c1024');this.text(info,261,15,13,GOLD,'center')}
 this.rect(370,3,69,18,'#0c1024');this.text(e.cdReady()?'CD '+e.cds+' OK':'CD '+e.cds+'/'+(l.cdGoal||0),405,15,13,e.cdReady()?'#73f4bb':SILVER,'center');
 if(l.type==='flight'||l.type==='drive'){let f=clamp(e.travel/l.duration,0,1);this.rect(0,24,W*f,2,goldColor())}
 if(l.type==='platform'&&e.fighters.length){
  this.rect(4,27,85,14,INK);this.text('MJ',8,38,12,WHITE);
  for(let j=0;j<3;j++)this.rect(26+j*20,30,18,8,j<e.energy?(e.energy===1?PINK:CYAN):'#34354a')
 }
 if(e.fanDanger>.04){this.rect(181,29,150,15,'#151326');this.rect(184,40,144*e.fanDanger/(l.fanGrace||.48),2,PINK);this.text('FANS ARE WATCHING',256,39,11,PINK,'center')}else if(l.fans&&e.hidden()){this.rect(211,29,90,13,'#152a36');this.text('HIDDEN',256,39,11,'#73f4bb','center')}
 if(e.danger>.06){this.rect(206,29,100,8,'#101323');this.rect(208,31,96*e.danger/.30,4,PINK)}
 // Second HUD strip uses the floor/sky margin, avoiding the playfield's upper ledges.
 this.rect(0,274,W,14,'#0c1024e8');this.rect(0,274,W,1,'#7089a8');
 this.text('SCORE '+String(e.score()).padStart(6,'0'),7,285,12,SILVER);
 if(e.masterCount())this.text('MASTER '+e.masterCount()+'/7',505,285,12,GOLD,'right');
 if(e.slow>0)this.text('SLOWED',256,42,14,PINK,'center');if(e.assist){this.prop('ghost',110,281);this.text('GHOST',119,285,12,CYAN);}if(e.powerTime()>0){this.text(e.power.label+' '+Math.ceil(e.powerTime())+'s',257,285,12,CYAN,'center')}
 if(e.noticeTime>0){this.rect(76,65,360,21,'#11182be0');this.text(e.notice,256,79,14,GOLD,'center')}
 }
}
function pe(v){return v}
function goldColor(){return GOLD}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
g.XscapeView=View;
})(typeof globalThis!=='undefined'?globalThis:window);
