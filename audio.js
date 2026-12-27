(function(g){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const baseName=s=>s.split('/').pop().replace(/\.[^.]+$/,'').replace(/-\d+$/,'').toLowerCase().replace(/[ _-]/g,'');
const aliases={
 // User recordings keep their original filenames; numbered export suffixes are accepted.
 blockpafull:['cell6isemptylockdown'],
 blockguard1:['lookouforhim','lookoutforhim'],blockguard2:['justamatteroftime','justamatter'],blockguard3:['weknowyourehere','weknowyoure'],blockguard4:['wehaveyousurrunded','wehaveyousurrounded'],blockguard5:['whatwasthat'],blockguard6:['hestryingtodistractus','distract'],blockguard7:['whatsgoingon'],
 inmatehint:['psstjacksintheguard','pstjackson'],inmate1:['waitareu','wait'],inmate2:['keepitdownman','keepit'],inmate4:['whatareyoudoingouthere','whatrudoing'],inmate5:['gomj'],inmate6:['thecontrolroomis','thecontrolroom'],inmate7:['goodluck'],inmate9:['staylow'],
 celllocked:['lockedfromtheoutside'],cellempty:['notingusefulhere','nothingusefulhere'],cellwheel:['thewheelbythe'],cellneedtool:['ineedsomething'],cellmovebed:['nowicanmovethebed'],cellgrille:['agril'],cellscrew:['onescrewlose'],cellgrillefree:['thegrilisfree'],
 cellnohelp:['thatdoesnthelpme'],cellneedelse:['noineedtofindsomethingelse'],
 mjno:['no'],mjneedelse:['noineedtofindsomethingelse'],mjdoesntwork:['nothatdoesntwork'],mjnothing:['notingusefulhere','nothingusefulhere'],mjnohelp:['thatdoesnthelpme'],mjcantgo:['icantgothisway'],mjwrongway:['thisisnottherightway'],
 ductquiet:['ineedtokeepquiet','keepquiet'],ductdistract:['ineedtogethimoutoftheroom','ineedtogetthemoutof'],guardwhosthere:['whosthere'],guardductwarning1:['diduhearthat','whatwasthat'],guardductwarning2:['thereitisagain'],guardductwarning3:['someonesinthevents','weknowyoure'],
 step:['footstep','footsteps'],guardstep:['guardfootstep','guardfootsteps'],
 jumpvoice:['voicejump','whoo','voice'],hurtvoice:['voicehurt'],
 voice:['whoo','yeahhhhh'],guardhurt:['guarthurt'],guarddownvoice:['guardhurt','guarthurt'],
 punch:['woosh'],kick:['woosh'],guardattack:['woosh'],guardblock:['woosh'],armorblock:['guardblock','woosh'],armorstun:['guardhit','punch'],
 punchhit:['punch'],kickhit:['punch','bonebreak'],stomphit:['bonebreak','punch'],guardhit:['punch'],
 guarddown:['bodyfall'],bossdefeated:['bodyfall'],floorbreak:['bodyfall','bonebreak'],
 celldoor:['prisondoor'],gate:['prisondoor'],hurt:['punch','bodyfall'],
 land:['step'],crawl:['step'],
 celltrydoor:['prisondoor'],cellbed:['bodyfall'],cellbolt:['menubuttons'],cellvent:['prisondoor'],click:['menubuttons'],fans:['fan'],crash:['autocrashmetal','autocrash','carcrash'],
 carskid:['autoskid','carskid','carbrake','autobrake','brake','braking'],
 carhorn:['motorcyclehorn','carhorn','autohorn','horn'],
 helicopter:['helicopterloop'],storm:['stormloop'],rain:['rainloop'],crowd:['crowdloop'],
 traffic:['trafficloop','carengine'],policesiren:['sirenloop'],clock:['clockloopfinallevel'],
 countdown:['clocktick']
};
const match=(file,name)=>new RegExp('^'+name+'(?:[0-9]+)?$').test(baseName(file));
// The moved numbered punch recordings are impacts. A future unnumbered punch.mp3
// can still supply an explicit swing independently of the old Foley folder.
const isFoley=file=>/(^|\/)fooley\//i.test(file)||/^punch\d+$/.test(baseName(file));
const loopNames=new Set(['musiclevel1','showstart','helicopter','helicopterloop','storm','stormloop','rain','rainloop','crowd','crowdloop','lockedup','prisonbreak','getaway','carengine','traffic','trafficloop','sirenloop','clockloopfinallevel']);
const loopVolumes={traffic:.78,policesiren:.42,helicopter:.88,storm:.85,rain:.62,crowd:.65,clock:.65};
const reactionLines={mjno:'No.',mjneedelse:'No… I need to find something else.',mjdoesntwork:"No, that doesn't work.",mjnothing:'Nothing useful here.',mjnohelp:"That doesn't help me.",mjcantgo:"I can't go this way.",mjwrongway:'This is not the right way.',ithinkthatsnottherightway:"I think that's not the right way.",noineedtofindanotherway:'No, I need to find another way.'};
const impactGroup=group=>['punchhit','kickhit','stomphit','guardhit','hurt'].includes(group);
const fallback={bell:[970,.48,'sine'],bell2:[1240,.46,'sine'],
 pulse:[890,.085,'triangle'],assist:[1046,.4,'sine'],punch:[145,.08,'triangle'],kick:[110,.14,'triangle'],guardhit:[86,.09,'square'],guardblock:[250,.09,'square'],guardattack:[265,.08,'square'],guarddown:[130,.22,'triangle'],guardstep:[75,.045,'triangle'],lure:[650,.25,'square'],celldoor:[205,.28,'triangle'],bossintro:[135,.3,'square'],bossdefeated:[440,.24,'triangle'],siren:[420,.25,'triangle'],crash:[80,.25,'sawtooth'],getawayclear:[635,.25,'triangle'],start:[480,.12,'triangle'],click:[650,.06,'triangle'],jump:[340,.075,'triangle'],step:[95,.035,'triangle'],land:[110,.065,'triangle'],collect:[630,.1,'square'],key:[950,.12,'triangle'],outfit:[630,.13,'square'],pass:[650,.12,'square'],fuel:[630,.12,'square'],gate:[520,.16,'triangle'],codecorrect:[730,.13,'triangle'],codewrong:[165,.16,'triangle'],hurt:[120,.22,'sawtooth'],checkpoint:[520,.18,'triangle'],levelcomplete:[784,.22,'triangle'],win:[784,.32,'triangle'],gameover:[110,.3,'triangle'],countdown:[440,.1,'square'],touchdown:[520,.18,'triangle']
};
class XscapeAudio {
 constructor(key,files=g.XSCAPE_AUDIO_FILES||[]){
  this.key=key;this.files=files;this.phoneSource=null;this.phoneGain=null;this.phoneRun=null;this.phoneStarted=0;this.phoneOffset=0;this.prefs={master:true,music:true,effects:true,room:true};this.volumes={master:1,music:.26,effects:1,ambient:.3,voice:1};this.ctx=null;this.sfxGain=null;this.voiceGain=null;this.musicGain=null;this.ambientGain=null;this.cache=new Map();this.pending=new Map();this.loading=new Set();this.active=new Set();this.loops=new Map();this.lastPick=new Map();this.lastSync='';this.epoch=0;this.voiceUntil=0;this.guardVoiceUntil=0;this.voiceSources=new Map();this.storyToken=0;this.storyPending=false;this.lastLevel=-1;this.motion=0;this.airTime=0;this.onGround=null;this.voiceAt=13;this.thunderAt=7;this.countdownDone=false;this.lastRun=null;this.contextUntil=0;this.contextHistory=new Map();this.contextPending=null;
  try{const saved=JSON.parse(localStorage.getItem(key+'-audio'));if(saved){for(let k of Object.keys(this.prefs))if(typeof saved[k]==='boolean')this.prefs[k]=saved[k];for(let k of Object.keys(this.volumes))if(typeof saved.volumes?.[k]==='number'&&Number.isFinite(saved.volumes[k]))this.volumes[k]=clamp(saved.volumes[k],0,1)}else this.prefs.master=(localStorage.getItem(key+'-mute')??(!g.XSCAPE_DEMO?localStorage.getItem('kmm-xscape-campaign-v2-mute'):null))!=='1'}catch{}
 }
 enabled(channel){return this.prefs.master&&this.prefs[channel==='music'?'music':'effects']}
 channelGain(channel){return (this.enabled(channel)?1:0)*this.volumes.master*this.volumes[channel]*({effects:.75,voice:.75,ambient:.26,music:.58}[channel]??1)}
 setVolume(channel,value){if(!(channel in this.volumes)||!Number.isFinite(value))return;this.volumes[channel]=clamp(value,0,1);this.persist();this.applyGains()}
 persist(){try{localStorage.setItem(this.key+'-audio',JSON.stringify({...this.prefs,volumes:this.volumes}))}catch{}}
 toggle(k){if(!(k in this.prefs))return;this.prefs[k]=!this.prefs[k];this.persist();this.applyGains();if(!this.enabled('effects')){this.epoch++;this.stopEffects()}this.lastSync=''}
 applyGains(){if(this.phoneGain)this.phoneGain.gain.value=this.channelGain('voice')*.95;if(this.ctx){this.sfxGain.gain.value=this.channelGain('effects');this.ambientGain.gain.value=this.channelGain('ambient');this.musicGain.gain.value=this.channelGain('music');if(this.voiceGain)this.voiceGain.gain.value=this.channelGain('voice');if(this.roomGain)this.roomGain.gain.value=this.prefs.room?(this.roomAmount||0):0}for(const track of this.loops.values())this.loopGain(track)}
 unlock(){
  try{const A=g.AudioContext||g.webkitAudioContext;if(!this.ctx&&A){this.ctx=new A();this.sfxGain=this.ctx.createGain();this.voiceGain=this.ctx.createGain();this.musicGain=this.ctx.createGain();this.ambientGain=this.ctx.createGain();for(const n of [this.sfxGain,this.voiceGain,this.musicGain,this.ambientGain])n.connect(this.ctx.destination);this.applyGains()}
   if(this.ctx&&!this.roomGain&&this.ctx.createConvolver){
    try{this.roomGain=this.ctx.createGain();this.reverb=this.ctx.createConvolver();this.sfxGain.connect(this.reverb);this.voiceGain.connect(this.reverb);this.reverb.connect(this.roomGain);this.roomGain.connect(this.ctx.destination);this.setRoom(this.roomTheme||'roof')}catch{this.roomGain=null;this.reverb=null}
   }
   if(this.ctx?.state==='suspended')this.ctx.resume().catch(()=>{});
   if(this.ctx&&!this.preloaded){this.preloaded=true;this.preload()}
  }catch{}
 }
 setRoom(theme,index){
  const key=theme+':'+index;if(this.roomKey===key&&this.reverb?.buffer)return;
  this.roomTheme=theme;this.roomKey=key;
  const settings=theme==='prison'?[index===4||g.XSCAPE_LEVELS?.[index]?.type==='stairs3d'?1.55:.8,.22]:theme==='dark'?[1.9,.26]:theme==='backstage'?[.65,.13]:theme==='show'?[1.5,.20]:[.25,.025];
  this.roomAmount=settings[1];
  if(this.ctx&&this.reverb){try{const rate=this.ctx.sampleRate,n=Math.ceil(rate*settings[0]),b=this.ctx.createBuffer(2,n,rate);for(let c=0;c<2;c++){let a=b.getChannelData(c),seed=12345+c*333;for(let i=0;i<n;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;a[i]=((seed>>>0)/2147483648-1)*Math.pow(1-i/n,3)*.55}}this.reverb.buffer=b}catch{}}
  this.applyGains()
 }
 variants(group){
  const exact=this.files.filter(f=>(/^(?:inmate|blockguard|blockpa)\d+$/.test(group)?baseName(f)===group:match(f,group))&&!(group==='punch'&&isFoley(f)));
  // Foley punch recordings are impacts, never swings. Keep real custom effects first.
  if(exact.length&&!['voice','guardhurt'].includes(group))return exact;
  if(/^(?:blockguard|inmate|cell|duct|guardductwarning|guardwhosthere|mjno|mjneedelse|mjdoesntwork|mjnothing|mjcantgo|mjwrongway)/.test(group)){
   for(const name of aliases[group]||[]){const chosen=this.files.filter(f=>match(f,name));if(chosen.length)return chosen;}
  }
  const extra=this.files.filter(f=>(aliases[group]||[]).some(a=>match(f,a)&&!(a==='punch'&&impactGroup(group)&&!isFoley(f)&&this.files.some(isFoley))));
  return [...new Set([...exact,...extra])];
 }
 choose(group){let choices=this.variants(group);if(!choices.length)return null;let prev=this.lastPick.get(group),pool=choices.length>1?choices.filter(x=>x!==prev):choices;let pick=pool[Math.floor(Math.random()*pool.length)];this.lastPick.set(group,pick);return pick}
 url(file){return 'assets/sounds/'+file.split('/').map(encodeURIComponent).join('/')}
 async load(file){if(!this.ctx||!file)return null;if(this.cache.has(file))return this.cache.get(file);if(this.pending.has(file))return this.pending.get(file);let task=(async()=>{try{let r=await fetch(this.url(file));if(!r.ok)throw Error('audio not found');const buf=await this.ctx.decodeAudioData(await r.arrayBuffer());this.cache.set(file,buf);return buf}catch{return null}finally{this.pending.delete(file)}})();this.pending.set(file,task);return task}
 preload(){const files=this.files.filter(f=>!/^level\d+$/.test(baseName(f))&&!loopNames.has(baseName(f)));let n=0;const worker=async()=>{while(n<files.length){const file=files[n++];await this.load(file)}};for(let i=0;i<Math.min(4,files.length);i++)worker()}
 stopEffects(){this.stopPhone();for(let source of this.active)try{source.stop()}catch{}this.active.clear();this.voiceSources.clear();this.voiceUntil=0;this.guardVoiceUntil=0;this.storyPending=false;this.storyToken++;this.contextPending=null}
 tone(group,volume=1){let spec=fallback[group];if(!spec||!this.enabled('effects')||!this.ctx||this.ctx.state!=='running')return;try{let [f,d,w]=spec,a=this.ctx,n=a.createOscillator(),gain=a.createGain(),now=a.currentTime;n.type=w;n.frequency.value=f;gain.gain.setValueAtTime((['step','guardstep'].includes(group)?.009:.027)*volume,now);gain.gain.exponentialRampToValueAtTime(.0001,now+d);n.connect(gain);gain.connect(this.sfxGain);this.active.add(n);n.onended=()=>this.active.delete(n);n.start(now);n.stop(now+d)}catch{}}
 voiceBusy(voice){if(!voice)return false;if(this.phoneSource)return true;if(voice==='story')return false;if(voice==='guard'||voice==='guardhurt')return this.ctx.currentTime<this.guardVoiceUntil;return this.storyPending||this.ctx.currentTime<this.voiceUntil}
 startBuffer(buf,volume,voice,muffled=false){
  if(!buf||!this.enabled('effects')||!this.ctx||this.ctx.state!=='running'||this.voiceBusy(voice))return false;
  try{const a=this.ctx,n=a.createBufferSource(),gain=a.createGain(),actor=voice==='guard'||voice==='guardhurt'?'guard':voice?'mj':null;
   if(actor){const old=this.voiceSources.get(actor);if(old)try{old.stop()}catch{}this.voiceSources.set(actor,n);const until=a.currentTime+buf.duration+.2;if(actor==='guard')this.guardVoiceUntil=until;else this.voiceUntil=until}
   n.buffer=buf;gain.gain.value=clamp(volume,0,1);if(muffled){const filter=a.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1150;filter.Q.value=.55;n.connect(filter);filter.connect(gain);}else n.connect(gain);gain.connect(voice?(this.voiceGain||this.sfxGain):this.sfxGain);this.active.add(n);n.onended=()=>{this.active.delete(n);if(actor&&this.voiceSources.get(actor)===n)this.voiceSources.delete(actor)};n.start();return true
  }catch{return false}
 }
 play(group,{volume=.8,voice=false,alternative=null,silent=false,muffled=false}={}){if(!this.enabled('effects')||!this.ctx||this.voiceBusy(voice))return false;let file=this.choose(group);if(!file&&alternative)file=this.choose(alternative);if(file){let buf=this.cache.get(file);if(buf&&this.ctx.state==='running')return this.startBuffer(buf,volume,voice,muffled);let epoch=this.epoch,stamp=performance.now();this.load(file).then(b=>{if(epoch===this.epoch&&performance.now()-stamp<420)this.startBuffer(b,volume,voice,muffled)});return true}if(!silent&&!voice)this.tone(alternative||group,volume);return false}
 say(group='voice',chance=1,actor=true){if(actor===true&&(this.contextPending||this.lastRun&&this.lastRun.time<this.contextUntil-5))return;if(Math.random()<chance)this.play(group,{voice:actor,silent:true,volume:actor==='guard'||actor==='guardhurt'?.65:.88})}
 // Context lines are sparse, never interrupt each other, and expire if
 // the action is no longer relevant. Per-line cooldown persists across levels.
 context(groups,run,{chance=1,priority=1,skipCooldown=false,delay=0}={}){
  if(!run||!this.enabled('effects')||Math.random()>=chance)return false;
  const now=run.time;
  if(this.contextPending&&this.contextPending.priority>=priority)return false;
  if(!skipCooldown&&now<this.contextUntil)return false;
  const choices=(Array.isArray(groups)?groups:[groups]).filter(g=>this.variants(g).length&&
   (!this.contextHistory.has(g)||performance.now()-this.contextHistory.get(g)>45000));
  if(!choices.length)return false;
  const group=choices[Math.floor(Math.random()*choices.length)];
  this.contextPending={group,priority,ready:now+delay,expires:now+delay+3};
  return true;
 }
 reaction(kind,run){
  if(!run||run.caught||run.planOpen||run.news||run.guardLineUntil>run.time||run.inmateUntil>run.time||run.lockdown&&run.stage===1&&!run.dark||g.speechSynthesis?.speaking)return false;
  const groups=kind==='path'?['mjcantgo','mjwrongway','ithinkthatsnottherightway','noineedtofindanotherway']:['mjno','mjneedelse','mjdoesntwork','mjnothing','mjnohelp'];
  if(!this.context(groups,run,{priority:1,delay:.08}))return false;
  this.contextPending.reaction=true;return true;
 }
 flushContext(run){
  let pending=this.contextPending;if(!pending||!this.ctx)return;
  if(run.time>pending.expires||run.result){this.contextPending=null;return}
  if(run.time<pending.ready||this.storyPending||this.voiceBusy(true))return;
  this.contextPending=null;
  if(this.play(pending.group,{voice:true,silent:true,volume:.95})){
   if(pending.reaction&&reactionLines[pending.group]&&(!run.noticeTime||/^(No|Nothing|I can't|This is|That)/i.test(run.notice||''))){run.notify?.(reactionLines[pending.group]);}
   this.contextHistory.set(pending.group,performance.now());
   this.contextUntil=run.time+10+Math.random()*5;
  }
 }
 story(group){
  if(!this.enabled('effects')||!this.ctx)return false;
  let file=this.choose(group);if(!file)return false;
  const epoch=this.epoch,token=++this.storyToken;this.storyPending=true;
  const start=buf=>{if(this.epoch!==epoch||this.storyToken!==token)return;this.storyPending=false;this.startBuffer(buf,.95,'story')};
  if(this.cache.has(file)&&this.ctx.state==='running')start(this.cache.get(file));
  else (async()=>{try{if(this.ctx.state==='suspended')await this.ctx.resume();start(await this.load(file))}catch{if(this.storyToken===token)this.storyPending=false}})();
  return true;
 }
 // Native playback loops continuously. Only the first 1.35 seconds of each
 // newly started track fade in, measured in actual media playback time.
 loopGain(track){
  if(!track.fadeDone){
   const duration=Number.isFinite(track.el.duration)?Math.min(1.35,track.el.duration*.5):1.35;
   const progress=clamp((track.el.currentTime||0)/Math.max(.05,duration),0,1);
   track.fade=Math.max(track.fade,progress);
   if(track.fade>=1)track.fadeDone=true
  }
  const elapsed=track.el.currentTime||0;
  const envelope=track.group==='showstart'?clamp(elapsed/5,0,1)*clamp((105-elapsed)/15,0,1):track.fade;
  if(track.group==='showstart'&&elapsed>=105){track.el.pause();track.playing=false;track.finished=true}
  const value=envelope*track.level;
  if(track.gain)track.gain.gain.value=value;
  else track.el.volume=clamp(value*this.channelGain(track.channel),0,1)
 }
 loopTrack(group,channel,playing,force=false){let file=this.variants(group)[0]||(channel==='music'?this.variants('musiclevel1')[0]:group==='rain'?this.variants('storm')[0]:null),key=channel+':'+group;if(!file)return null;let track=this.loops.get(key);
  if(!track&&playing){try{let el=new Audio();el.src=this.url(file);el.loop=group!=='showstart';el.preload='metadata';el.playsInline=true;track={el,group,channel,playing:false,fade:0,fadeDone:false,level:group==='showstart'?1.5:(loopVolumes[group]??1)};if(this.ctx){try{let source=this.ctx.createMediaElementSource(el),gain=this.ctx.createGain();gain.gain.value=0;source.connect(gain);gain.connect(channel==='music'?this.musicGain:this.ambientGain);track.source=source;track.gain=gain}catch{}}
   this.loopGain(track);el.addEventListener?.('timeupdate',()=>this.loopGain(track));this.loops.set(key,track)}catch{return null}}
  if(!track)return key;
  if(playing&&!track.finished){if(!track.playing||force&&track.el.paused){track.playing=true;this.loopGain(track);try{let result=track.el.play();result?.catch(()=>{track.playing=false})}catch{track.playing=false}}}else{track.el.pause();track.playing=false}return key
 }
 // The supplied MP3 is a complete mix aligned to scene time zero, including
 // pickup/dialing and both voices. A dedicated source permits sample-offset
 // resume and avoids applying the room reverb a second time to this mix.
 stopPhone(){
  const source=this.phoneSource;this.phoneSource=null;
  if(source){try{source.stop()}catch{}try{source.disconnect()}catch{}}
  if(this.phoneGain){try{this.phoneGain.disconnect()}catch{}this.phoneGain=null;}
 }
 officeTrack(phase){
  const names=phase==='file'?['heknewiwasinnocent','mjevidence']:['sheldontelephoneseq','sheldondialogue'];
  return this.variants(names[0])[0]||this.variants(names[1])[0];
 }
 syncPhone(state,run){
  const stairIntro=run?.stairIntro,pa=run?.lockdown&&run.stage===1&&!run.dark&&!run.caught,sheldon=['file','call'].includes(run?.officePhase),file=stairIntro?this.variants('stairorder')[0]:pa?this.variants('blockpafull')[0]:sheldon?this.officeTrack(run.officePhase):this.variants('telephonedialogue')[0],inCall=stairIntro||pa||sheldon||run?.level?.type==='stealth'&&run.mode==='call';
  if(!file||!inCall){this.stopPhone();this.phoneRun=null;return;}
  if(this.phoneRun!==run||this.phoneTrack!==file){
   this.phoneTrack=file;
   this.stopPhone();this.phoneRun=run;this.storyToken++;this.storyPending=false;this.contextPending=null;
   for(const source of this.voiceSources.values())try{source.stop()}catch{}
   this.voiceSources.clear();this.voiceUntil=this.guardVoiceUntil=0;
  }
  if(state!=='playing'||!this.enabled('voice')||!this.ctx||this.ctx.state!=='running'){this.stopPhone();return;}
  const buf=this.cache.get(file);
  if(!buf){this.load(file);return;}
  const position=Math.max(0,pa?run.time-run.paAt:run.sceneTime||0);
  if(position>=buf.duration){this.stopPhone();return;}
  if(this.phoneSource){
   this.phoneGain.gain.value=this.channelGain('voice')*.95;
   const drift=this.ctx.currentTime-this.phoneStarted+this.phoneOffset-position;
   if(Math.abs(drift)<.20)return;
   this.stopPhone();
  }
  const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();
  source.buffer=buf;gain.gain.value=this.channelGain('voice')*.95;source.connect(gain);gain.connect(this.ctx.destination);
  this.phoneSource=source;this.phoneGain=gain;this.phoneStarted=this.ctx.currentTime;this.phoneOffset=position;
  source.onended=()=>{if(this.phoneSource===source){this.phoneSource=null;gain.disconnect();if(this.phoneGain===gain)this.phoneGain=null;}};
  source.start(0,position);
 }
 sync(state,run,index,force=false){
  if(this.blockSpeech&&(state!=='playing'||!(run?.lockdown||run?.level?.type==='stairs3d')||run.caught||!this.channelGain('voice'))){g.speechSynthesis.cancel();this.blockSpeech=null}
  this.syncPhone(state,run);this.setRoom(run?.level?.theme||'roof',index);let allowed=(state==='playing'||state==='intro')&&!!run,desired=new Set();let signature=[state,index,!!run?.glide,run?.room,run?.mode,run?.officePhase,!!run?.stairIntro,!!run?.boarding,!!run?.landed,this.prefs.master,this.prefs.music,this.prefs.effects].join('/');
  if(signature===this.lastSync&&!force)return;if(this.lastSync.startsWith('playing/')&&!allowed){this.epoch++;this.stopEffects()}this.lastSync=signature;
  let groups=state==='win'?[['showstart','music']]:[[run?.level.music||g.XSCAPE_LEVELS?.[index]?.music||'level'+(index+1),'music']];if(run?.level.type==='stealth')groups=run.mode==='call'&&this.variants('telephonedialogue').length?[]:[['prisonambient2','ambient']];if(run?.lockdown)groups=[['prisonambient2','ambient'],['rain','ambient']];if(run?.level.type==='stairs3d'&&run.floor>=1)groups.push(['policesiren','ambient']);if(run?.level.type==='drive')groups.push(['traffic','ambient'],['policesiren','ambient']);if(run?.level.type==='flight'){if(!run.glide)groups.push(['helicopter','ambient']);if(run.level.theme==='storm'){groups.push(['storm','ambient']);if(this.variants('rain').length)groups.push(['rain','ambient'])}else groups.push(['rain','ambient'])}if(run?.level.theme==='show'){groups.push(['crowd','ambient']);if(state!=='win')groups.push(['clock','ambient'])}
  if(['call','file','ring'].includes(run?.officePhase)||run?.stairIntro)groups=[];
  if(run?.air){groups=[['rain','ambient']];if(run.phase!=='roof'||run.boarding)groups.push(['helicopter','ambient']);}
  if(state==='intro')groups=[['musiclevel1','music'],['rain','ambient']];
  for(let [group,channel] of groups){let on=(allowed||state==='win'&&['showstart','crowd'].includes(group))&&this.enabled(channel==='music'?'music':'effects');let key=this.loopTrack(group,channel,on,force);if(key){desired.add(key);const track=this.loops.get(key);if(track&&group==='rain'){track.level=run?.air?.23:run?.cell3d?.14:(loopVolumes.rain??.62);this.loopGain(track);}}}
  for(let [key,track] of this.loops){if(!desired.has(key)||(!allowed&&state!=='paused'&&state!=='win')){track.el.pause();track.source?.disconnect();track.gain?.disconnect();track.el.removeAttribute('src');track.el.load();this.loops.delete(key)}}
 }
 newRun(run){this.blockedFor=0;this.blockedAnchor=null;this.taunted=false;this.contextUntil=0;this.contextPending=null;this.closeVoice=false;this.hideVoice=false;this.reactionCount=0;this.epoch++;this.stopEffects();for(let tr of this.loops.values()){tr.el.pause();tr.playing=false;tr.fade=0;tr.fadeDone=false;try{tr.el.currentTime=0}catch{}this.loopGain(tr)}this.lastRun=run;this.motion=0;this.airTime=0;this.onGround=run?.p.ground??null;this.voiceAt=12+Math.random()*9;this.thunderAt=6+Math.random()*4;this.countdownDone=false;this.fanAlertAt=0;this.guardLaughAt=7+Math.random()*7;this.roadFxAt=2.5+Math.random()*3;this.skidAt=0;this.wasBraking=false;this.powerKey=null;this.powerWarnings=new Set();this.guardStepDistance=0;this.guardStepId=null;this.phoneRun=null;{const order=this.variants('prisonorder')[0];if(order)this.load(order)}if(run?.lockdown){const pa=this.variants('blockpafull')[0];if(pa)this.load(pa)}if(run?.level.type==='stairs3d'){{const clip=this.variants('stairorder')[0];if(clip)this.load(clip)}for(const phase of ['file','call']){const clip=this.officeTrack(phase);if(clip)this.load(clip)}}if(run?.level.type==='stealth'){const phone=this.variants('telephonedialogue')[0];if(phone)this.load(phone);}this.applyGains();this.lastSync=''}
 advance(run,dt){if(!run)return;if(run!==this.lastRun)this.newRun(run);const p=run.p,l=run.level;if(run.stairIntro||['file','ring','call'].includes(run.officePhase)||l.type==='stealth'&&run.mode==='call'){this.contextPending=null;return;}this.flushContext(run);
  if(l.type==='stairs3d'){
   const k=run.input||{},trying=(!!k.up!==!!k.down)||(!!k.strafeLeft!==!!k.strafeRight),still=Math.hypot(p.vx||0,p.vy||0)<.1;
   if(trying&&still&&p.ground&&!run.caught&&!run.crawl&&!run.planOpen){
    if(!this.blockedAnchor||Math.hypot(p.x-this.blockedAnchor.x,p.z-this.blockedAnchor.z)>.6){this.blockedAnchor={x:p.x,z:p.z};this.blockedFor=0;}
    this.blockedFor+=dt;
    if(this.blockedFor>1.3){this.reaction('path',run);this.blockedFor=-5;}
   }else this.blockedFor=0;
  }
  // Power warnings follow gameplay time, so pauses never consume a warning.
  if(run.power){const key=run.power.id+':'+run.power.until;if(key!==this.powerKey){this.powerKey=key;this.powerWarnings.clear()}
   const remaining=run.powerTime();for(const second of [3,2,1])if(remaining>0&&remaining<=second&&!this.powerWarnings.has(second)){this.powerWarnings.add(second);this.play('powerending',{volume:.9})}
  }else this.powerKey=null;
  if(l.type==='drive'){
   if(run.braking&&!this.wasBraking&&run.time>=this.skidAt){this.play('carskid',{volume:.72,silent:true});this.skidAt=run.time+1.6;this.roadFxAt=Math.max(this.roadFxAt,run.time+2.5)}
   this.wasBraking=run.braking;
   if(run.time>=this.roadFxAt){this.roadFxAt=run.time+3+Math.random()*5;this.play(Math.random()<.54?'carhorn':'carskid',{volume:.42+Math.random()*.18,silent:true})}
  }
  if(l.type==='cell'||l.type==='stealth'){if(Math.hypot(p.vx,p.vy)>6){this.motion+=Math.hypot(p.vx,p.vy)*dt;if(this.motion>=29){this.motion%=29;this.play(p.h<32?'crawl':'step',{volume:.38})}}else this.motion=0;}
  if(l.type==='platform'){
   if(p.ground){if(this.onGround===false&&this.airTime>.17&&!run.invincible)this.play('land',{volume:.4});this.airTime=0;
    if(Math.abs(p.vx)>6){this.motion+=Math.abs(p.vx)*dt;let crouching=p.h<32,stride=crouching?44:29;if(this.motion>=stride){this.motion%=stride;this.play(crouching?'crawl':'step',{volume:crouching?.34:.48})}}
    else this.motion=0
   }else{this.airTime+=dt;this.motion=0}
   this.onGround=p.ground;
   const near=[...(run.fighters||[]).filter(f=>f.hp>0&&Math.abs(f.vx)>1).map(f=>({...f,stepSpeed:Math.abs(f.vx)})),...(run.enemies?.()||[]).filter(f=>f.kind==='guard').map(f=>({...f,id:'patrol'+f.a,stepSpeed:f.speed}))].filter(f=>Math.abs(f.x-p.x)<118&&Math.abs(f.y-p.y)<35).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
   if(near){if(this.guardStepId!==near.id){this.guardStepId=near.id;this.guardStepDistance=0}this.guardStepDistance+=near.stepSpeed*dt;if(this.guardStepDistance>=21){this.guardStepDistance%=21;this.play('guardstep',{volume:.33*(1-Math.abs(near.x-p.x)/140)})}}else{this.guardStepId=null;this.guardStepDistance=0}

   if(run.time>=this.guardLaughAt){
    const nearbyGuard=(run.fighters||[]).some(f=>!f.hidden&&f.hp>0&&Math.abs(f.x-p.x)<145&&Math.abs(f.y-p.y)<52&&f.mode!=='stunned');
    if(nearbyGuard){this.say('malelaugh',.8,'guard');this.guardLaughAt=run.time+8+Math.random()*9}
    else this.guardLaughAt=run.time+1.5
   }
   if(run.time>=this.voiceAt){this.voiceAt=run.time+25+Math.random()*18;if(Math.abs(p.vx)>10||!p.ground)this.say('voice',.78)}
  }
  if(l.theme==='backstage'&&run.fanDanger>.04&&run.time>=(this.fanAlertAt||0)){this.fanAlertAt=run.time+4;this.play('fans',{volume:.55,silent:true})}
  const crowd=this.loops.get('ambient:crowd');if(crowd&&l.theme==='show')crowd.level=.50+.5*clamp(p.x/l.exit[0],0,1);
  if(l.type==='stairs3d'){
   const alarm=this.loops.get('ambient:policesiren'),music=this.loops.get('music:stairwell');
   if(alarm)alarm.level=.17+run.floor*.09;if(music)music.level=.70+run.floor*.075;
  }
  if(run.air){const rotor=this.loops.get('ambient:helicopter');if(rotor)rotor.level=.18+.55*run.rotor;if(run.phase==='roof'&&!run.boarding){this.motion+=Math.hypot(p.vx||0,p.vz||0)*dt;if(this.motion>.85){this.motion=0;this.play('step',{volume:.28,silent:true})}}}
  for(const track of this.loops.values())if(track.playing)this.loopGain(track);
  if((l.theme==='storm'||run.air)&&run.time>=this.thunderAt){this.thunderAt=run.time+7+Math.random()*6;this.play('thunder',{volume:.5,silent:true})}
  if(!run.assist&&l.timer&&l.timer-run.time<=10&&!this.countdownDone){this.countdownDone=true;this.play('countdown',{volume:.55})}
 }
 events(events,run){for(let ev of events){
   if(ev==='guardShot'){this.play('guardshot',{alternative:'pulse',volume:.8});continue;}
   if(ev==='weaponSwitch'){this.play('click',{volume:.4,silent:true});continue;}
   if(ev==='prisonOrder'){
    if(this.variants('prisonorder').length){this.play('prisonorder',{voice:'story',volume:.96,silent:true});}
    else if(g.speechSynthesis&&g.SpeechSynthesisUtterance&&this.channelGain('voice')>0){
     this.tone('bell',.5);g.speechSynthesis.cancel();const u=new g.SpeechSynthesisUtterance("Attention all units. Do not shoot Scofield. I repeat, do not shoot. Dom Sheldon wants him alive. That's a direct order.");u.lang='en-US';u.rate=.96;u.pitch=.79;u.volume=this.channelGain('voice');this.blockSpeech=u;g.speechSynthesis.speak(u);
    }continue;
   }

   if(ev==='mjreject'||ev==='mjblocked'){this.reaction(ev==='mjblocked'?'path':'action',run);continue;}
   if(ev.startsWith('cellvoice:')||ev.startsWith('ductvoice:')){const group=ev.split(':')[1];if(['cellnohelp','cellneedelse','cellempty'].includes(group)&&run?.cell3d){this.reaction('action',run);continue;}if(!this.story(group)&&['cellnohelp','cellneedelse'].includes(group)&&g.speechSynthesis&&g.SpeechSynthesisUtterance&&this.channelGain('voice')>0){g.speechSynthesis.cancel();const u=new g.SpeechSynthesisUtterance(group==='cellnohelp'?"No… that won't help me.":'No… I need something else.');u.lang='en-US';u.rate=.9;u.volume=this.channelGain('voice');this.blockSpeech=u;g.speechSynthesis.speak(u);}continue;}
   if(ev==='blockPA'||ev==='blockInmate'||ev==='blockGuard'){
    if(ev==='blockPA'&&this.variants('blockpafull').length){if(this.blockSpeech){g.speechSynthesis.cancel();this.blockSpeech=null}continue;}
    const group=ev==='blockPA'?'blockpa'+(run.paLine+1):ev==='blockGuard'?'blockguard'+(run.guardVoiceIndex+1):run.inmateSpeaker===2?'inmatehint':'inmate'+(run.inmateSpeaker+1);
    if(this.blockSpeech){g.speechSynthesis.cancel();this.blockSpeech=null}
    if(this.variants(group).length){this.play(group,{voice:'story',volume:ev==='blockPA'?.95:.8,silent:true});continue}
    if(g.speechSynthesis&&g.SpeechSynthesisUtterance&&this.channelGain('voice')>0){
     if(this.blockSpeech)g.speechSynthesis.cancel();
     const u=new g.SpeechSynthesisUtterance(ev==='blockInmate'?run.inmateLine:ev==='blockGuard'?run.guardLine:run.announcement);
     u.lang='en-US';u.rate=ev==='blockInmate'?.94:1.07;u.pitch=ev==='blockInmate'?.72:ev==='blockGuard'?(run.guardSpeaker?.86:.67):.81;u.volume=this.channelGain('voice')*(ev==='blockInmate'?.62:1);
     this.blockSpeech=u;g.speechSynthesis.speak(u)
    }
   }else if(ev.startsWith('ld')){
    const group='throw'+ev.slice(2).toLowerCase();if(this.variants(group).length){this.play(group);continue}
    const [freq,count]=({ldCOIN:[1690,2],ldCAN:[690,4],ldCUP:[440,5],ldBOTTLE:[2260,11]})[ev]||[700,2];
    if(this.ctx&&this.enabled('effects'))for(let i=0;i<count;i++){
     const a=this.ctx,o=a.createOscillator(),gain=a.createGain(),t=a.currentTime+i*.053;
     o.type=i%2?'triangle':'sine';o.frequency.value=freq*(.7+Math.random()*.7);
     gain.gain.setValueAtTime(.089*(1-i/count),t);gain.gain.exponentialRampToValueAtTime(.0001,t+.23);
     o.connect(gain);gain.connect(this.sfxGain);o.start(t);o.stop(t+.25)
    }
   }else if(ev==='sheldon-ring'){
    if(this.variants('sheldonphonering').length)this.play('sheldonphonering');
    else{this.tone('bell',2);this.tone('bell2',1.5)}
   }
   else if(ev==='sheldon-file'){this.play('bookpage',{alternative:'click'})}
   else if((ev==='sheldon-steps'||ev==='stealth-phonepickup'&&run?.officePhase==='call')&&this.officeTrack('call'))continue;
   else if(ev==='sheldon-steps')this.play('sheldonfootsteps',{alternative:'guardstep'});
   else if(ev==='sheldon-breach'){this.play('sheldonalarm',{silent:true});this.play('sheldondoorburst',{alternative:'crash'});this.play('sheldonbreach',{voice:'guard',silent:true})}
   else if(/^stealth-warning[123]$/.test(ev)){this.play('guardductwarning'+ev.at(-1),{voice:'guard',volume:.68,silent:true,muffled:true});}
   else if(ev==='stealth-guardleave'){this.play('guardwhosthere',{voice:'guard',volume:.75,silent:true});}
   else if(ev==='stealth-checkpoint'){this.play('checkpoint',{volume:.45,silent:true});}
   else if(/^stealth-(phonepickup|dial|dialkey|call|hangup)$/.test(ev)&&this.variants('telephonedialogue').length){continue;}
   else if(ev.startsWith('stealth-')){const groups={door:['doorhandle','gate'],walk:['step'],land:['bodyfall1','step'],crawl:['crawl','step'],crawlquiet:['crawl','step'],heard:['guardheardsomething'],peek:['click'],buzzer:['servicebuzzer','alarm'],guardleave:['guardwhosthere'],detected:['cameradetected','alarm'],denied:['keycarddenied','codewrong'],accepted:['keycardaccepted','gate'],card:['keycardpickup','key'],lockeropen:['lockeropen','click'],lockerclose:['lockerclose','click'],hide:['crawl'],book:['bookpage','click'],phonepickup:['phonepickup','click'],hangup:['phonehangup','click'],dial:['phonebutton','click'],dialkey:['phonebutton','click'],call:['helicopterphonecall'],discovered:['guardheywhat']};let [name,alternative]=groups[ev.slice(8)]||[];if(name)this.play(name,{alternative,volume:ev==='stealth-crawlquiet'?.16:ev==='stealth-crawl'?.4:.55,silent:true});}
   else if(ev==='jump'){this.play('jump');this.say('jumpvoice',.13)}
   else if(ev==='punch'||ev==='kick'){this.play(ev);if(run?.fighters?.some(f=>!f.hidden&&f.hp>0&&Math.abs(f.x-run.p.x)<75))this.context('mjscream',run,{chance:.12,priority:1});else this.say(ev+'voice',.18)}
   else if(ev.startsWith('guardhit:')){this.play(ev.split(':')[1]+'hit',{alternative:'guardhit',volume:ev.endsWith(':stomp')?1:.8});this.say('guardhurt',1,'guardhurt')}
   else if(ev==='stomp'){this.play('stomp',{silent:true});this.say('kickvoice',.18)}
   else if(ev==='guarddown'||ev==='bossdefeated'){this.play(ev);this.say('guarddownvoice',.8,'guardhurt');this.context(['didyoureallythinkyoucouldbeatmj','ohthatwastooeasy','bye','dontuknowwhoiam','gotohell',...(ev==='bossdefeated'?['mjlaugh']:[])],run,{chance:ev==='bossdefeated'?1:.45,priority:3,delay:.35})}
   else if(ev==='guardattack'){this.play(ev,{volume:.45});if(!this.taunted){this.taunted=true;this.say('guardvoice',1,'guard')}}
   else if(ev==='hurt'||ev.startsWith('hurt:')){let why=ev.split(':')[1]||'',specific=why.includes('FANS')?'hurt':why.includes('TRAFFIC')?'crash':why.includes('FLOOR')?'hurt':why.includes('SEARCHLIGHT')?'detected':/FLIGHT|LIGHTNING|LANDING|HELIPAD|APPROACH/.test(why)?'collision':'hurt';if(!(specific==='crash'&&events.includes('crash'))&&!(why.includes('FANS')&&run?.lives<=0))this.play(specific,{alternative:'hurt'});if(!(why.includes('FANS')&&run?.lives<=0)&&!events.includes('mjfall'))this.say('hurtvoice',.45)}
   else if(ev==='bossintro'){this.play(ev);this.say('malelaugh',1,'guard');this.context('dontuknowwhoiam',run,{priority:3})}
   else if(ev==='clear'){} // result screens select their own completion sound
   else if(ev==='master'){this.play('master',{alternative:'levelcomplete'})}
   else if(ev==='catalog'){this.play('catalog',{alternative:'win'});this.say('voice',1)}
   else if(ev==='disguise'){}
   else if(ev==='powerend'){} // the three preceding warnings are the full countdown
   else if(ev==='heyopen')this.story('youopenthedoor');
   else if(ev==='opening')this.context('comeonopen',run,{chance:.8,priority:2});
   else if(ev==='wrongway')this.reaction('path',run);
   else if(ev==='codewrong'){this.play('codewrong');this.reaction('action',run)}
   else if(ev==='hidewarning'&&run?.level?.theme==='backstage'){if(!this.hideVoice&&this.context('igottahidesomewhere',run,{priority:2,chance:.8}))this.hideVoice=true}
   else if(ev==='closecall'&&run?.level?.theme==='backstage'){if(!this.closeVoice&&this.context('wowthatwasclose',run,{priority:3,chance:.9}))this.closeVoice=true}
   else if(ev==='landingready')this.context('okayigottalandthisthingnow',run,{priority:5,skipCooldown:true});
   else if(ev==='mjfall'&&run?.result!=='lost')this.play('mjfall',{voice:'story',silent:true});
   else if(ev==='error')this.play('codewrong');
   else if(ev==='collect'){this.play('collect',{volume:.65})}
   else {this.play(ev);if(['checkpoint','outfit','pass'].includes(ev))this.say('voice',.35)}
  }}
}
g.XscapeAudio=XscapeAudio;
})(typeof globalThis!=='undefined'?globalThis:window);
