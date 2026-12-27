/* Higher-detail art shared by all campaign renderers. Coordinates stay 512x288. */
(function(g){
'use strict';
const names=['service','security','lockdown','lightsout','rooftop','backstage','storm','berlin','audience','road','cellKey','securityKey','fuel','outfit','pass','catalog','ghost','silver',...Array.from({length:8},(_,i)=>'vent-entry-'+(i+1))];
const images={};
async function load(){const required=g.XSCAPE_DEMO?names.filter(n=>n.startsWith('vent-entry-')):names;await Promise.all(required.map(n=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{images[n]=im;resolve()};im.onerror=()=>reject(Error('Missing SD art: '+n));im.src='assets/sd/'+n+'.webp'})))}
function sprite(v,name,x,y,h,face=1,w=null){const im=images[name];if(!im)return false;const c=v.c,width=w??h*im.width/im.height;c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.translate(x,y);c.scale(face,1);c.drawImage(im,-width/2,-h,width,h);c.restore();return true}
function background(v,name,scroll=0,y=24,h=236,width=512,shade=0){const im=images[name];if(!im)return false;const c=v.c,offset=((scroll%width)+width)%width;c.save();c.beginPath();c.rect(0,y,512,h);c.clip();c.imageSmoothingEnabled=true;for(let i=-1;i<3;i++){const x=i*width-offset;c.save();if(i%2!==0){c.translate(x+width,y);c.scale(-1,1);c.drawImage(im,0,0,width,h)}else c.drawImage(im,x,y,width,h);c.restore()}if(shade){c.fillStyle='rgba(2,7,18,'+shade+')';c.fillRect(0,y,512,h)}c.restore();return true}
function road(v,e){const im=images.road;if(!im)return;const c=v.c,s=e.roadScroll;c.save();c.imageSmoothingEnabled=true;for(let y=24;y<288;y+=1){const centre=e.roadCenter(y),sy=((y+s)%240+240)%240/240*im.height;c.drawImage(im,0,sy,im.width,Math.max(1,im.height/240),centre-111,y,222,1.05)}c.restore()}
function crawl(v,e,pose){const m=g.XscapeCellVentGeometry.vent.mouth,t=e.crawl,c=v.c;let index,h;
 if(t<.32){g.XscapeCellArt.frame(v,'depth',8,pose.x,pose.y,64);return}
 // Actual new rear-view kneel, reach, brace, torso and leg poses.
 if(t<.56){index=Math.min(3,Math.floor((t-.32)/.24*4));h=[62,55,50,45][index]}
 else{const q=Math.min(1,(t-.56)/1.04);index=q<.2?4:q<.45?5:6+Math.floor((t-.56)*9)%2;h=pose.h;}
 c.save();if(t>=.56){c.beginPath();c.rect(m.left,m.top,m.right-m.left,m.bottom-m.top);if(pose.phase==='entry')c.rect(0,m.bottom,912,302-m.bottom);c.clip();c.globalAlpha=pose.alpha;c.filter='brightness('+pose.dark+')'}
 sprite(v,'vent-entry-'+(index+1),pose.x,pose.y,h);c.restore()
}
g.XscapeSD={load,sprite,background,road,crawl,images,renderWidth:1280,renderHeight:720};
})(globalThis);
