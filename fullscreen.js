(()=>{
'use strict';
const button=document.getElementById('fullscreen');
let expanded=false,nativeActive=false;
const current=()=>document.fullscreenElement||document.webkitFullscreenElement;
function render(value){
 expanded=value;document.body.classList.toggle('game-expanded',value);
 button.setAttribute('aria-pressed',String(value));
 button.setAttribute('aria-label',value?'Exit fullscreen':'Enter fullscreen');
 button.textContent=value?'EXIT FULL':'FULLSCREEN';
}
async function toggle(){
 if(expanded){
  render(false);
  if(current())try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{}
  nativeActive=false;return;
 }
 render(true);
 const target=document.documentElement,request=target.requestFullscreen||target.webkitRequestFullscreen;
 if(request)try{await request.call(target);nativeActive=!!current()}catch{nativeActive=false}
}
button.addEventListener('click',toggle);
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,()=>{
 if(current()){nativeActive=true;render(true)}else if(nativeActive){nativeActive=false;render(false)}
});
document.addEventListener('keydown',event=>{
 if(event.repeat||/INPUT|TEXTAREA|SELECT/.test(event.target.tagName)||event.target.isContentEditable)return;
 if(event.key==='Escape'&&expanded&&!current()){event.preventDefault();render(false)}
 if(!event.defaultPrevented&&event.key.toLowerCase()==='f'&&!event.ctrlKey&&!event.metaKey&&!event.altKey){event.preventDefault();toggle()}
});
})();
