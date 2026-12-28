(()=>{'use strict';
const $=s=>document.querySelector(s),view=new XscapeView($('#screen')),overlay=$('#overlay'),primary=$('#primary'),secondary=$('#secondary'),status=$('#status'),pause=$('#pause'),sound=$('#sound');
const levels=XSCAPE_LEVELS,route=XscapeCampaign,active=route.order,chapter=route.number, held=new Set(), pointers=new Map(), DEMO=route.demo, STORAGE=DEMO?'kmm-xscape-demo-v1':'kmm-xscape-campaign-v6';
// Direct starts keep their progress in memory, separate from the campaign.
const requestedLevel=new URLSearchParams(window.location?.search || '').get('level');
const legacyStart=document.documentElement?.dataset.startLevel;
const directLevel=DEMO?null:requestedLevel!==null?route.resolve(requestedLevel):legacyStart?route.legacyEntry(Number(legacyStart)):null;
const officePreview=directLevel===1&&new URLSearchParams(window.location?.search||'').get('scene')==='office';
const phonePreview=directLevel===1&&new URLSearchParams(window.location?.search||'').get('scene')==='phone';
let save={next:directLevel??0,extended:directLevel!==null,stealthAdded:directLevel!==null,blockAdded:directLevel!==null,stairsAdded:directLevel!==null,total:0,cds:0,best:0,bestScore:0,masterDiscs:[],catalogUnlocked:false,catalogBonus:0,complete:false},run=null,state='loading',index=0,elapsed=0,cds=0,t=0,acc=0,last=null,action=()=>{},altAction=()=>{};
if(directLevel===null)try{let s=JSON.parse(localStorage.getItem(STORAGE));if(s&&Number.isInteger(s.next)&&s.next>=0&&s.next<levels.length)save={...save,...s}}catch{}
if(!save.extended){
 if(save.next>=3)save.next+=2;else if(save.next===2)save.next++;
 save.masterDiscs=Array.isArray(save.masterDiscs)?save.masterDiscs.map(n=>n+2):[];
 save.extended=true
}
if(!save.stealthAdded){if(save.next>=1)save.next++;save.stealthAdded=true;}
if(!save.stairsAdded){if(save.next>=XscapeStairGeometry.index-1)save.next++;save.stairsAdded=true;}
if(!save.blockAdded){if(save.next>=2)save.next++;save.blockAdded=true;}
if(directLevel===null&&!save.airRouteAdded){if(save.next===XscapeStairGeometry.index+1&&!save.complete)save.next=XscapeAirRoute.roof;save.airRouteAdded=true;}
if(directLevel===null&&!route.isActive(save.next))save.next=DEMO?0:route.resume(save.next);
if(!Array.isArray(save.masterDiscs))save.masterDiscs=[];save.masterDiscs=[...new Set(save.masterDiscs.filter(n=>Number.isInteger(n)&&n>=1&&n<=7))];
save.unlocked=!DEMO&&!!(save.complete||save.unlocked);
let replay=false,campaign=null,winStart=0,winHatCue=false,intro=null,introSeen=false,introPaused=false;
const select=$('#level-select');
if(select){select.replaceChildren(...[-1,...active].map(i=>{
 const option=document.createElement('option');option.value=String(i);option.textContent=i<0?'LEVEL SELECT':chapter(i)+' · '+levels[i].title;option.disabled=i<0;return option
}));
select.value='-1';
select.addEventListener('change',()=>{
 const i=Number(select.value);
 if(DEMO||!save.unlocked||!route.isActive(i))return;
 select.value='-1';
 if(!replay)campaign=save;
 replay=true;save={...campaign};resetCampaign();save.next=i;brief(i)
});}
function makeRun(i,arrival){if(!route.isActive(i))throw Error('Inactive campaign level '+i);if(i===0)return new XscapeCellFP({assist:!!save.assist,masterDiscs:save.masterDiscs});const opts={assist:!!save.assist,masterDiscs:save.masterDiscs,score:100*(save.cds||0)+1000*save.masterDiscs.length+(save.catalogBonus||0),catalogUnlocked:save.catalogUnlocked,blaster:i===4||!!save.blaster&&i<XscapeStairGeometry.index};return levels[i].type==='air3d'?new XscapeAir(i,{...opts,arrival}):i===3?new XscapeService(opts):i===2?new XscapeLockdown(opts):i===1?new XscapeSilentEscape(opts):levels[i].type==='stairs3d'?new XscapeStairwell({...opts,stairIntro:true,baton:!!save.baton}):new Xscape(i,opts)}
function resetCampaign(){introSeen=false;save.assist=false;save.next=0;save.total=save.cds=save.catalogBonus=0;save.masterDiscs=[];save.blaster=false;save.baton=false;save.complete=false;elapsed=cds=0;persist()}
function persist(){if(replay||directLevel!==null)return;try{localStorage.setItem(STORAGE,JSON.stringify(save))}catch{}}
const mixer=new XscapeAudio(DEMO?'kmm-xscape-demo-v1':'kmm-xscape-campaign-v3');
const settings=$('#audio-settings'),audioMenu=$('#audio-menu'),audioBack=$('#audio-back');
let settingsFocus=null;
const help=$('#level-help'),helpClose=$('#help-close'),helpButtons=[...document.querySelectorAll('[data-level-help]')],cabinet=$('.cabinet');
let helpReturnState=null,helpFocus=null;
const instructions=[
 ['Stand next to the call-light terminal and press E / USE. Wait for the guard to open the cell.',
  'Face the guard and press X / PUNCH or K / KICK. Duck with DOWN or jump when the guard flashes.',
  'Pick up the dropped key, jump over the crate, then beat the heavy guard. Jump onto his head for 3 HP damage. Alternate punches and kicks when blocked. Collect 4 silver CDs and reach the exit.'],
 ['Fight the guards to unlock the security doors. X / PUNCH is quick; K / KICK has longer reach.',
  'Duck or jump when a guard flashes. Alternate punches and kicks against the security chief.',
  'Jump onto the chief’s head while falling to deal 3 HP of damage and bounce off. Collect the required silver CDs and reach the exit.'],
 ['Find both keys. Press E / USE at the CODE BOARD to read the security sequence.',
  'Activate the three numbered terminals in the indicated order. A wrong order resets the sequence.',
  'Hold DOWN to crawl under ducts. Jump over powered cables. Red shield guards cannot be defeated. Jump over them.'],
 ['Avoid moving searchlights. Crouch with DOWN or wait in the marked shadow zones.',
  'Jump over red shield guards; other guards can be fought. Jump over energized cables.',
  'Press E / USE at the AIRLOCK SWITCH. You have 5 seconds to pass through the gate before it closes.'],
 ['Jump between rooftops. Wait for moving platforms to come close, then jump on.',
  'Pick up the helicopter fuel can and collect the required silver CDs.',
  'Jump over red shield guards and reach the getaway car.'],
 ['Use the direction buttons or arrow keys to steer and move up or down.',
  'Avoid traffic and police cars. Hold E / USE to brake, but remember that the chase takes longer.',
  'Collect the required silver CDs. Keep driving until the helicopter pickup point is reached automatically.'],
 ['UP / DOWN to fly through the gaps. RIGHT flies faster and LEFT slows down.',
  'Avoid lightning and storm clouds. The storm gets faster as you progress.',
  'Collect the required silver CDs. If you miss too many, collect the remaining CDs before the next level.'],
 ['Fly through Berlin and collect 13 silver CDs. The helicopter then crosses a gold jump zone.',
  'Press E / USE once inside the gold zone. Steer LEFT / RIGHT through at least five rings. Wind pushes you sideways.',
  'Center on the stadium target and hold E / USE to slow down before touchdown.'],
 ['Jump over cracked floors before they collapse. Walk up the stairs to the dressing room.',
  'Jump over fans and avoid flashlight beams. Hold DOWN in front of a locker to hide until they pass.',
  'Collect the stage outfit, press E / USE at the DRESSING ROOM EXIT switch and collect the backstage pass. Reach the exit.'],
 ['You have 45 seconds to reach center stage. Keep moving and jump over equipment and live cables.',
  'Hold DOWN to crawl under low rigging. Avoid rolling equipment.',
  'Collect the required silver CDs before reaching center stage.']
];
instructions[0]=['Move in four directions. UP walks toward the wall, DOWN toward the camera. Press E / USE to examine nearby objects.','Check the room for clues. Hold USE for longer actions. Michael kneels automatically.','If you get stuck: '+(run?.objective?.()||'Inspect the furnishings before looking for a way out.')];
instructions.splice(2,0,[
 'WASD moves. Click the scene for mouse look or drag to turn. Arrow keys turn, Q looks up and R looks down.',
 'Point at an item and press E. F switches the flashlight on or off. Hold C to sneak. SHIFT runs and makes noise.',
 'TAB cycles items. Hold right mouse or V to aim, then left click or press X to throw. Release aim to cancel.',
 'If the suspicion bar rises, switch off your light and move behind cover. Find the card, take the flashlight, then climb the middle stairs to Control.'
]);
instructions.splice(4,0,['Move with the four arrows. Collect four CDs and visit the three terminals. Dodge patrol beams behind corners or step into a cyan locker.','Solve each equation in terminal order. At EXIT press E / USE.','Select a digit with LEFT or RIGHT and change it with UP or DOWN. Press E / USE to confirm.']);
instructions.splice(1,0,['In the ducts: UP/DOWN crawl forward/backward. LEFT/RIGHT turn. Hold C (or X) / SNEAK to crawl quietly. Three separate noise warnings cost a life and return you to your latest checkpoint. Stop or sneak to keep noise down.','M / MAP shows only explored passages. E / USE examines an office grate or service panel. Look for a way to draw the guard out.','After the guard leaves, enter the office. WASD moves in 3D; click or drag to look. Arrow keys turn. Walk around the desk and press E near the telephone, then leave through the unlocked door.']);
instructions.splice(2,0,['WASD moves. Click to look around or drag. C sneaks. SHIFT runs and can alert nearby guards. E interacts.','Hold right mouse or V for a throwing arc. Click left or press X to throw. TAB cycles items. Stay at least two metres from guards and use cover.','Look for access cards and a flashlight. F toggles the flashlight. Reach Control via the middle stairs. After starting power, run back downstairs to Maintenance.']);
instructions.splice(XscapeStairGeometry.index,0,['WASD moves and SHIFT runs. Click the scene for free mouse look (or drag if unsupported); touch players drag to aim. LEFT/RIGHT also turn; Q/R look up/down.','X / mouse attacks with the selected weapon. 1: fists, 2: baton (once collected), 3: blaster. TAB cycles owned weapons. V toggles aim assist; SPACE punches; K kicks. Armed guards now fire; use cover.','Defeat each landing’s guards; on floor four follow the green doorway to Sheldon’s office, find the file, answer the phone and escape. On floor 5 hold E at the roof door. Your checkpoint is floor 3.']);
instructions[0]=['WASD moves; mouse looks around. SPACE jumps; C crouches.','Point at objects and press E. Hold E to move the bed and loosen screws.','The bed conceals the duct. Search the washbasin pipes and dinner tray.'];
instructions[2].push('SPACE jumps. You can vault the upper gallery railing and drop to the floor. C crouches.');
instructions[3]=['Search the laundry shelves for a spanner, release the cart brake and hold E to roll the cart aside.','Read the maintenance plan and restore the service door power using the five switches.','Use side cover to avoid the patrol in the technical passage. Turn off the emergency isolation switch at the far end to open the dark corridor. F toggles your flashlight.','Find the fuse, relay, pressure valve and security pass in the service rooms, then use the exit terminal.','X / CLICK attacks with the selected weapon. E takes a dropped baton. 1 fists, 2 baton, 3 blaster; TAB cycles owned weapons. Armed guards approach and capture instead of firing.'];
instructions[XscapeAirRoute.flight]=['W/S accelerate or reverse; A/D strafe. Mouse or LEFT/RIGHT turn. SPACE climbs; C descends; E brakes.','Reach the gold escape beacon. At the blue radio zone, hold E to hover for three seconds until the signal is received.','When the red security drone appears, maintain speed in the green altitude band and fly toward the green beacon. Watch SECURITY LOCK and ESCAPE PROGRESS.','Follow the last gold beacon to the airfield. Checkpoints save after each mission.'];
function syncHelpButton(){const available=!!run&&['playing','paused','brief'].includes(state);for(let b of helpButtons){if(b.disabled===available)b.disabled=!available;let expanded=String(!help.hidden);if(b.getAttribute('aria-expanded')!==expanded)b.setAttribute('aria-expanded',expanded)}}
function openHelp(trigger){
 if(!help.hidden||!settings.hidden||!run||!['playing','paused','brief'].includes(state))return;
 helpReturnState=state;helpFocus=trigger||document.activeElement;
 if(state==='playing'){state='paused';status.textContent='PAUSED';pause.textContent='RESUME'}
 resetInputs();acc=0;syncAudio(true);
 $('#help-overline').textContent='LEVEL '+String(chapter(index)).padStart(2,'0')+' / INSTRUCTIONS';
 $('#help-title').textContent=run.level.title;
 $('#help-goal').textContent=run.level.goal;
 $('#help-steps').replaceChildren(...[...(index===0?[...instructions[0].slice(0,2),'Hint: '+run.objective()]:run.air?[...(instructions[index]&&index===XscapeAirRoute.flight?instructions[index]:[run.level.tip]),'Hint: '+run.objective()]:instructions[index]),...(run.fighters.some(f=>f.armored)?['The shield blocks frontal attacks. Jump behind an armored guard and punch or kick before he turns. A rear hit stuns him briefly.']:[])].map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
 $('#help-progress').textContent=['stealth','stairs3d','air3d'].includes(run.level.type)?run.objective():'SILVER CDs: '+run.cds+' / '+run.level.cdGoal+(run.glide!==undefined?'  •  RINGS '+run.ringCount+'/5':'');
 $('#help-status').textContent=helpReturnState==='playing'||helpReturnState==='paused'?'GAME PAUSED':'LEVEL INSTRUCTIONS';
 helpClose.textContent=helpReturnState==='playing'?'RESUME GAME':'BACK';
 help.hidden=false;cabinet.inert=true;syncHelpButton();$('#help-body').scrollTop=0;helpClose.focus({preventScroll:true});
}
function closeHelp(){
 if(help.hidden)return;let prior=helpReturnState;helpReturnState=null;help.hidden=true;cabinet.inert=false;
 resetInputs();acc=0;
 if(prior==='playing'){state='playing';pause.textContent='PAUSE';status.textContent=levels[index].goal.toUpperCase()}
 syncAudio(true);syncHelpButton();
 if(helpFocus?.isConnected&&!helpFocus.disabled&&helpFocus.getClientRects().length)helpFocus.focus({preventScroll:true});
 else helpButtons.find(b=>!b.disabled&&b.getClientRects().length)?.focus({preventScroll:true});
 helpFocus=null;
}
helpButtons.forEach(b=>b.addEventListener('click',()=>openHelp(b)));
helpClose.addEventListener('click',closeHelp);
function unlock(){mixer.unlock();mixer.sync(state,run,index,true)}
function syncAudio(force=false){mixer.sync(state==='intro'&&!introPaused?'intro':state==='intro'?'paused':state,run,index,force)}
function effects(events){if(run?.service&&run.baton&&!save.baton){save.baton=true;persist();}if(events.includes('weaponSwitch'))controls();if(events.includes('blaster')){save.blaster=true;persist();controls()}if(events.includes("assist")){save.assist=true;persist()}if(events.includes('catalog')&&!save.catalogUnlocked){save.catalogUnlocked=true;save.catalogBonus=10000;persist()}mixer.events(events,run)}
function soundClick(){mixer.play('click',{volume:.5})}
let pendingStealthUse=false;
function resetInputs(){clearLook();pendingStealthUse=false;held.clear();pointers.clear();document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'))}
function syncSound(){const master=mixer.prefs.master,effective=master&&(mixer.prefs.music||mixer.prefs.effects);sound.textContent='SETTINGS';sound.title=effective?'Audio & mouse settings':'Audio muted · settings';sound.setAttribute('aria-expanded',String(!settings.hidden));document.querySelectorAll('[data-audio]').forEach(b=>{let k=b.dataset.audio,on=k==='master'?master:k==='room'?master&&mixer.prefs.effects&&mixer.prefs.room:master&&mixer.prefs[k];b.disabled=k!=='master'&&!master;b.setAttribute('aria-pressed',String(on));b.querySelector('span').textContent=on?'ON':'OFF'});document.querySelectorAll('[data-volume]').forEach(r=>{const k=r.dataset.volume,v=Math.round(mixer.volumes[k]*100);r.value=String(v);r.disabled=k!=='master'&&(!master||!mixer.prefs[k==='music'?'music':'effects']);$(`[data-volume-value=${k}]`).textContent=v+'%'})}
function openSettings(){if(!settings.hidden||!help.hidden)return;unlock();settingsFocus=document.activeElement;if(state==='playing'||state==='intro'&&!introPaused)togglePause();resetInputs();settings.hidden=false;overlay.inert=true;cabinet.inert=true;syncSound();syncAudio();soundClick();settings.querySelector('[data-audio="master"]').focus({preventScroll:true})}
function closeSettings(){if(settings.hidden)return;settings.hidden=true;overlay.inert=false;cabinet.inert=false;resetInputs();syncSound();soundClick();if(settingsFocus?.isConnected&&!settingsFocus.hidden&&settingsFocus.getClientRects().length)settingsFocus.focus({preventScroll:true});else sound.focus({preventScroll:true});settingsFocus=null}
function dots(n,won=false){if(DEMO||!$('#progress-dots'))return;$('#progress-dots').replaceChildren(...active.map(i=>{let s=document.createElement('span');s.textContent=''+chapter(i);s.className=won||chapter(i)<chapter(n)?'done':i===n?'current':'';return s}))}
function controls(){const combat=!!run?.level.canFight,shoot=(run?.service||run?.level.type==='stairs3d')?XscapeEquippedWeapon(run)==='blaster':!!run?.blaster,maze=run?.level.type==='maze',cell=run?.level.type==='cell',stealth=run?.level.type==='stealth';
 $('[data-key=pose]').hidden=cell||stealth||state==='intro';$('[data-key=pose]').textContent='POSE';$('[data-key=pose]').setAttribute('aria-label','Pose');cabinet.classList.toggle('cell-mode',cell);cabinet.classList.toggle('stealth-mode',stealth);$('[data-key=up]').hidden=false;
 $('[data-key="punch"]').textContent=shoot?'FIRE':'PUNCH';
 $('[data-key="jump"]').hidden=maze||cell||stealth;$('[data-key="punch"]').setAttribute('aria-label',shoot?'Fire':'Punch');$('.cabinet').classList.toggle('combat-mode',combat);document.querySelectorAll('[data-key="punch"],[data-key="kick"]').forEach(b=>b.hidden=!combat);$('.keyboard').textContent=maze?'ARROWS / WASD · E: USE · P: PAUSE':shoot?'ARROWS / WASD · SPACE: JUMP · X: FIRE · K: KICK · P: PAUSE':combat?'ARROWS / WASD · SPACE: JUMP · C: DUCK · X: PUNCH · K: KICK · E: USE · P: PAUSE':run?.level.type==='drive'?'ARROWS / WASD · E: BRAKE · P: PAUSE':run?.level.type==='flight'?run.level.drop?'ARROWS: FLY / STEER · E: JUMP, THEN HOLD TO BRAKE':'RIGHT: SPEED UP · LEFT: SLOW DOWN · UP / DOWN: STEER':'ARROWS / WASD · SPACE: JUMP · C: CROUCH · E: USE · P: PAUSE';$('[data-key="use"]').textContent=run?.level.type==='drive'?'BRAKE':'USE';if(stealth){$('[data-key=punch]').hidden=false;$('[data-key=punch]').textContent='SNEAK';$('[data-key=punch]').setAttribute('aria-label','Sneak');$('[data-key=kick]').hidden=false;$('[data-key=kick]').textContent='MAP';$('[data-key=kick]').setAttribute('aria-label','Map or cancel');$('.keyboard').textContent='DUCT: W/S · A/D TURN · C: SNEAK · M: MAP · OFFICE: WASD · E: USE · ?: HELP'}else{$('[data-key=kick]').textContent='KICK';$('[data-key=kick]').setAttribute('aria-label','Kick')}if(cell)$('.keyboard').textContent='ARROWS / WASD: WALK · E: USE / HOLD · ?: HELP';
 const stairs=run?.level.type==='stairs3d';cabinet.classList.toggle('stairs-mode',stairs);$('[data-key=jump]').textContent=stairs?'PUNCH':'JUMP';$('[data-key=jump]').setAttribute('aria-label',stairs?'Punch':'Jump or fly up');
 if(stairs){$('[data-key=pose]').hidden=false;$('[data-key=pose]').textContent='AIM';$('[data-key=pose]').setAttribute('aria-label','Toggle aim assist');$('[data-key=jump]').hidden=false;$('.keyboard').textContent='WASD: MOVE · SHIFT: RUN · CLICK / DRAG: LOOK · X / MOUSE: ATTACK · 1/2/3: WEAPON · TAB: SWITCH · V: AIM · K: KICK';}
 $('[data-key=crouch]').hidden=!run?.lockdown;
 if(run?.lockdown){
  for(const [key,name] of Object.entries({jump:'JUMP',kick:'LIGHT',punch:'THROW',pose:'AIM',crouch:'SNEAK'})){
   const el=$('[data-key='+key+']');el.textContent=name;el.setAttribute('aria-label',name)
  }
  $('.keyboard').textContent='WASD: MOVE · SPACE: JUMP · C: SNEAK · SHIFT: RUN · E: USE · F: LIGHT · TAB: CYCLE · RMB: AIM · LMB / X: THROW'
  if(run.service||run.cell3d){$('.keyboard').textContent='WASD: MOVE · SPACE: JUMP · C: CROUCH · SHIFT: RUN · E: EXAMINE / USE · CLICK / DRAG: LOOK · ?: HELP'+(run.service?' · F: FLASHLIGHT':'');$('[data-key=punch]').hidden=true;$('[data-key=pose]').hidden=true;$('[data-key=kick]').hidden=!!run.cell3d;if(run.service){$('[data-key=punch]').hidden=false;$('[data-key=punch]').textContent=shoot?'FIRE':'ATTACK';$('[data-key=punch]').setAttribute('aria-label',shoot?'Fire pulse blaster':'Attack');$('.keyboard').textContent+=' · X / CLICK: ATTACK · K: MELEE · 1/2/3: WEAPON · TAB: SWITCH';}}
 }
 const switchButton=$('[data-key=weaponCycle]');switchButton.hidden=!(run?.service||stairs);if(run?.air){const fly=run.phase!=='roof';cabinet.classList.toggle('stairs-mode',true);$('[data-key=pose]').hidden=true;$('[data-key=kick]').hidden=true;$('[data-key=punch]').hidden=true;$('[data-key=jump]').hidden=!fly;$('[data-key=jump]').textContent='UP';$('[data-key=crouch]').hidden=!fly;$('[data-key=crouch]').textContent='DOWN';$('[data-key=use]').textContent=fly?'BRAKE':'USE';$('.keyboard').textContent=fly?'WASD: FLY · MOUSE: TURN · SPACE: CLIMB · C: DESCEND · E: BRAKE · ?: HELP':'WASD: MOVE · SHIFT: RUN · CLICK / DRAG: LOOK · E: BOARD · ?: HELP';}

}
function show({top,title,desc,button,handler,other,otherHandler,n=index,won=false}){resetInputs();controls();cabinet.classList.toggle('catalog-mode',state==='catalog');overlay.hidden=false;$('#overline').textContent=top;$('#heading').textContent=title;$('#description').textContent=desc;primary.textContent=button;primary.hidden=false;secondary.hidden=!other;secondary.textContent=other||'';action=handler;altAction=otherHandler||(()=>{});dots(n,won);if(select)select.hidden=DEMO||!save.unlocked||!['menu','win','paused'].includes(state);audioMenu.hidden=!(state==='menu'||state==='paused');if($('#catalog-menu'))$('#catalog-menu').hidden=DEMO||!(save.catalogUnlocked&&(state==='menu'||state==='win'||state==='clear'));syncAudio()}
function home(){view.demoEnding=false;intro=null;introPaused=false;$('#skip-intro').hidden=true;if(replay){save=campaign;replay=false;campaign=null}state='menu';run=null;resetInputs();let resume=save.next>0&&!save.complete;index=resume?save.next:0;status.textContent='SYSTEM READY';pause.textContent='PAUSE';let desc='Escape, uncover the truth and prove your innocence.';if(!resume&&save.bestScore)desc+='\nBEST SCORE: '+save.bestScore;
 show({top:DEMO?'CHICAGO / 2002 · DEMO':'CHICAGO / 2002',title:'XSCAPE',desc,button:resume?(DEMO?'CONTINUE DEMO':'CONTINUE LEVEL '+chapter(save.next)):(DEMO?'START DEMO':'START GAME'),handler:()=>{if(!resume)resetCampaign();elapsed=resume?save.total:0;cds=resume?save.cds:0;brief(index)},other:resume?'NEW GAME':null,otherHandler:()=>{resetCampaign();brief(0)},n:index})}
function showCatalog(){if(!save.catalogUnlocked)return;const returnTo=state==='clear'?()=>brief(save.next):home;state='catalog';run=null;status.textContent='SECRET UNLOCKED';show({top:'ONE OF A KIND / SECRET REWARD',title:'BEATLES CATALOG',desc:'CATALOG ACQUIRED!\nA legendary collection is now yours.\n+10,000 POINTS',button:'BACK',handler:returnTo,n:active.at(-1),won:true});mixer.play('catalog',{alternative:'win'})}
if($('#catalog-menu'))$('#catalog-menu').onclick=()=>invoke(showCatalog);
function brief(i){
 if(!route.isActive(i))i=route.resume(i);
 if(i===1||i===XscapeStairGeometry.index)globalThis.XscapeStairArt?.prewarm?.(view);
 index=i;run=makeRun(i);view.demoEnding=false;if(run.air&&run.phase==='flight'&&directLevel===i){const scene=new URLSearchParams(location.search).get('scene');if(scene==='radio'||scene==='pursuit')run.previewFlight(scene==='radio'?1:2);}if(i===2&&directLevel===2&&new URLSearchParams(location.search).get('scene')==='ending'){run.previewEnding();state='brief';status.textContent='LOCKDOWN / ENDING';show({top:'LEVEL 03 / ENDING',title:'EMERGENCY POWER',desc:'Start at the final switch. Escape through the Maintenance door before time runs out.',button:'PLAY ENDING',handler:()=>begin(),n:i});return;}if(run.air&&run.phase==='landing'&&new URLSearchParams(location.search).get('scene')==='final'){Object.assign(run.p,{x:0,y:14,z:XscapeAirRoute.PAD[2]+26,vx:0,vy:0,vz:0});run.check.p={...run.p};}if(i===3){const scene=new URLSearchParams(location.search).get('scene');if(scene==='corridor'){run.corridorCheckpoint=true;run.restart(true);}else if(scene==='combat'){run.previewCombat();}else if(scene==='baton'){run.previewBaton();}else if(scene==='weapons'){run.previewWeapons();}else if(scene==='machinery'){run.restart(true);run.p.x=3.8;run.p.z=-17.5;}}state='brief';status.textContent='LEVEL '+chapter(i)+' / '+active.length;pause.textContent='PAUSE';if(directLevel===XscapeStairGeometry.index&&i===XscapeStairGeometry.index&&new URLSearchParams(location.search).get('scene')==='order'){show({top:'LEVEL 05 / CUTSCENE',title:'NEW ORDERS',desc:'Watch the security announcement and enter the stairwell.',button:'PLAY SEQUENCE',handler:()=>begin(),n:i});return;}if(directLevel===8&&i===8&&['sheldon','sheldon-call'].includes(new URLSearchParams(location.search).get('scene'))){run.previewOffice();if(new URLSearchParams(location.search).get('scene')==='sheldon-call'){Object.assign(run.p,{x:1,z:13.16});Object.assign(run,{entry:0,officePhase:'call',sceneTime:0})}show({top:'LEVEL 05 / FLOOR 04',title:'PRIVATE OFFICE',desc:'Search the desk for evidence. E / USE to interact.',button:'ENTER OFFICE',handler:()=>begin(),n:i});return;}if(i===1&&directLevel===1&&['observe','alarm','drop'].includes(new URLSearchParams(location.search).get('scene'))){const scene=new URLSearchParams(location.search).get('scene');run.preview(scene);show({top:'LEVEL 02 / GUARD OFFICE',title:scene==='drop'?'SHAFT ENTRY':scene==='alarm'?'ALARM':'GUARD OBSERVATION',desc:'Preview the office sequence.',button:'PLAY SEQUENCE',handler:()=>begin(),n:i});return;}if(officePreview&&i===1){run.preview('office');show({top:'LEVEL 02 / GUARD OFFICE',title:'GUARD OFFICE',desc:'Make the telephone call, then leave through the office door.',button:'ENTER OFFICE',handler:()=>begin(),n:i});return;}if(phonePreview&&i===1){run.preview('phone');show({top:'LEVEL 02 / CUTSCENE',title:'TELEPHONE CALL',desc:'Watch the telephone sequence directly.',button:'PLAY SEQUENCE',handler:()=>begin(),n:i});return;}show({top:'LEVEL '+String(chapter(i)).padStart(2,'0')+' / '+levels[i].setting,title:levels[i].title,desc:levels[i].goal+'\n'+levels[i].tip+(!levels[i].cdGoal?'':'\nCOLLECT '+levels[i].cdGoal+' SILVER CDs.'),button:directLevel!==null?'START LEVEL '+chapter(i):levels[i].timer?'START '+levels[i].timer+' SEC':'PLAY LEVEL',handler:()=>begin(),n:i})}
function begin(){if(index===0&&!introSeen){startIntro();return;}startPlaying();if(run.endingPreview&&run.stage===2){run.use(run.items.find(o=>o.name==='GENERATOR'));effects(run.popEvents());}if(phonePreview&&index===1&&run.mode==='office'&&!run.called){run.step({use:true},XSCAPE_STEP);effects(run.popEvents());}}
function startPlaying(){controls();unlock();mixer.newRun(run);state='playing';overlay.hidden=true;resetInputs();pause.textContent='PAUSE';acc=0;status.textContent=levels[index].goal.toUpperCase();syncAudio(true);if(!run.stairIntro)mixer.play(run.level.theme==='dark'?'alarm':'start',{alternative:'start'});const speech=index===0?null:run.level.theme==='drive'?'wontstop':run.level.theme==='show'?'perfectthatsjustenoughtime':run.level.theme==='backstage'?'theshowmustgoon':null;if(speech)mixer.story(speech);}
function startIntro(){
 introSeen=true;intro=new XscapeIntro(mixer);introPaused=false;state='intro';overlay.hidden=true;resetInputs();controls();
 $('#skip-intro').hidden=false;status.textContent='OPENING SEQUENCE';pause.textContent='PAUSE';
 mixer.newRun(run);syncAudio(true);
 for(const name of ['timetogetouttahere','timetosleep','celldoor','gate']){const f=mixer.choose(name);if(f)mixer.load(f);}
}
function finishIntro(skipped=false){
 if(!intro)return;intro=null;introPaused=false;$('#skip-intro').hidden=true;mixer.stopEffects();startPlaying();
 run.notify('The door is locked.');
 if(skipped)mixer.story('timetogetouttahere');
}
$('#skip-intro').onclick=()=>finishIntro(true);
function lose(){state='lost';syncAudio(true);status.textContent='TRY AGAIN';show({top:'LEVEL '+chapter(index)+' / '+(run.reason||'OUT OF LIVES'),title:'TRY AGAIN',desc:levels[index].timer?'You ran out of time or lives. Retry the '+levels[index].timer+'-second sprint.':'Five new lives. Retry this level; completed levels stay saved.',button:'RETRY LEVEL',handler:()=>{if(run.endingPreview){brief(index);begin();}else{run=makeRun(index);begin()}},other:'MENU',otherHandler:home,n:index});mixer.play(run.level.theme==='backstage'&&run.lives<=0&&run.reason==='SPOTTED BY FANS'?'fansdetected':'gameover',{alternative:'gameover'});if(run.reason==='MISSED THE JUMP')mixer.story('mjfall')}
function clear(){
 if((route.demo&&route.next(index)===null)||run.endingPreview){
  const preview=!!run.endingPreview;if(preview)view.demoEnding=true;
  elapsed+=run.time;state='demo-end';run=null;save.next=0;save.complete=true;save.unlocked=false;save.total=0;save.cds=0;save.masterDiscs=[];save.catalogUnlocked=false;persist();status.textContent='DEMO COMPLETE';pause.textContent='PAUSE';
  show({top:'XSCAPE / DEMO',title:'TO BE CONTINUED',desc:'You made it through Block C.\nMichael’s escape continues…\nThank you for playing the demo.',button:'PLAY AGAIN',handler:()=>{resetCampaign();brief(preview?2:0)},other:'MAIN MENU',otherHandler:home,n:index});return;
 }
 if(run.air&&run.phase==='landing'){state='clear';status.textContent='SAFE LANDING';save.next=index;save.complete=false;if(directLevel===null)save.unlocked=true;persist();show({top:'CHICAGO / PRIVATE AIRFIELD',title:'TO BE CONTINUED',desc:'Michael has escaped the prison. His fight to prove his innocence has only just begun.',button:'REPLAY LANDING',handler:()=>{run=makeRun(index);begin()},other:'MENU',otherHandler:home,n:index});return;}
 if(route.next(index)!==null){
  elapsed+=run.time;cds+=run.cds;save.total=elapsed;save.cds=cds;save.masterDiscs=[...new Set([...save.masterDiscs,...run.masterDiscs])];
  if(run.catalogFound){save.catalogUnlocked=true;save.catalogBonus=10000}
  const arrival=run.air&&run.phase==='flight'?{p:{...run.p},yaw:run.yaw,fuel:run.fuel}:null;const next=route.next(index);if(run.service)save.baton=!!run.baton;save.next=next;save.complete=false;persist();index=next;run=makeRun(index,arrival);begin();run.entryFade=.55;return;
 }

 elapsed+=run.time;cds+=run.cds;const score=run.score(),masterCount=run.masterCount();if(run.catalogFound){save.catalogUnlocked=true;save.catalogBonus=10000}save.masterDiscs=[...new Set([...save.masterDiscs,...run.masterDiscs])];
 {state='win';winStart=t;winHatCue=false;syncAudio(true);if(!save.assist&&(!save.best||elapsed<save.best))save.best=elapsed;if(!save.assist)save.bestScore=Math.max(save.bestScore||0,score);save.next=0;save.total=save.cds=save.catalogBonus=0;save.masterDiscs=[];save.complete=true;if(directLevel===null)save.unlocked=true;persist();status.textContent='MISSION COMPLETE';show({top:'INVINCIBLE WORLD TOUR / BERLIN 2002',title:'YOU XSCAPED!',desc:'The show begins!\nTIME '+format(elapsed)+'  •  CDs '+cds+'\nSCORE '+score+(masterCount?'  •  MASTER '+masterCount+'/7':'')+(save.assist?'\nASSISTED RUN':'\nBEST SCORE '+save.bestScore),button:replay?'LEVEL SELECT':'PLAY AGAIN',handler:()=>{if(replay)home();else{resetCampaign();brief(0)}},other:'MENU',otherHandler:home,n:active.at(-1),won:true});overlay.hidden=true;if(!mixer.story('missionaccomplished'))mixer.play('win')}}
function format(s){let m=Math.floor(s/60),sec=Math.floor(s%60);return String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0')}
function togglePause(){if(state==='intro'){introPaused=!introPaused;resetInputs();pause.textContent=introPaused?'RESUME':'PAUSE';status.textContent=introPaused?'SEQUENCE PAUSED':'OPENING SEQUENCE';syncAudio(true);return;}if(!settings.hidden||!help.hidden)return;unlock();if(state==='playing'){state='paused';status.textContent='PAUSED';pause.textContent='RESUME';show({top:'LEVEL '+chapter(index),title:'PAUSED',desc:'Your timer is stopped.',button:'RESUME',handler:()=>{state='playing';overlay.hidden=true;resetInputs();pause.textContent='PAUSE';status.textContent=levels[index].goal.toUpperCase();acc=0},other:'RESTART LEVEL',otherHandler:()=>{run=makeRun(index);begin()},n:index})}else if(state==='paused'){action();syncAudio(true)}}
function invoke(fn){if(!settings.hidden||!help.hidden)return;unlock();soundClick();fn();syncAudio(true)}
primary.addEventListener('click',()=>invoke(action));secondary.addEventListener('click',()=>invoke(altAction));pause.onclick=togglePause;$('#quickpause').onclick=togglePause;$('#menu').onclick=()=>{if(!settings.hidden||!help.hidden)return;unlock();soundClick();if(state==='intro'){intro=null;$('#skip-intro').hidden=true;home();return;}if(state==='playing'||state==='paused'){state='paused';show({top:'XSCAPE',title:'MAIN MENU?',desc:'Your current level will restart; completed levels stay saved.',button:'RESUME',handler:()=>{state='playing';overlay.hidden=true;resetInputs();status.textContent=levels[index].goal.toUpperCase()},other:'EXIT TO MENU',otherHandler:home,n:index})}else home()};
sound.onclick=()=>settings.hidden?openSettings():closeSettings();
audioMenu.onclick=openSettings;audioBack.onclick=closeSettings;
document.querySelectorAll('[data-audio]').forEach(b=>{b.onclick=()=>{unlock();mixer.toggle(b.dataset.audio);syncSound();syncAudio(true);soundClick()}});
document.querySelectorAll('[data-volume]').forEach(r=>{r.addEventListener('input',()=>{mixer.setVolume(r.dataset.volume,Number(r.value)/100);$(`[data-volume-value=${r.dataset.volume}]`).textContent=r.value+'%'})});
const fpKeys={KeyA:'strafeLeft',KeyD:'strafeRight',KeyQ:'lookUp',KeyR:'lookDown',ShiftLeft:'sprint',ShiftRight:'sprint'};
function keyFor(code){
 if(code==='ControlLeft'||code==='ControlRight'||code==='MetaLeft'||code==='MetaRight'||code==='AltLeft'||code==='AltRight')return undefined;
 if(code==='KeyC')return 'crouch';
 if(run?.service||run?.level.type==='stairs3d'){const weapon={Digit1:'weapon1',Digit2:'weapon2',Digit3:'weapon3',Tab:'weaponCycle'}[code];if(weapon)return weapon;}
 if(run?.level.type==='stealth'){if(code==='KeyM')return 'kick';if(fpKeys[code])return fpKeys[code];}
 if(run?.air&&fpKeys[code])return fpKeys[code];
 if(run?.lockdown){const key={...(run.service?{KeyK:'melee'}:{}),Space:'jump',KeyF:'kick',Tab:'cycle'}[code];if(key)return key;}
 return run?.level.type==='stairs3d'&&fpKeys[code]||mapping[code];
}
let lookX=0,lookY=0,lookPointer=null;
function mouseLookActive(){return run?.air||run?.level.type==='stairs3d'||run?.level.type==='stealth'&&(run.mode==='office'||run.mode==='duct'&&!run.mapOpen);}
const screen=$('#screen');
const sensitivity=$('#mouse-sensitivity'),mouseKey=DEMO?'xscape-demo-mouse-speed-v1':'xscape-mouse-speed-v1';
let mouseScale=.00952;
function setMouseSpeed(percent){
 mouseScale=.0068*percent/100;
 sensitivity.value=String(percent);
 $('#mouse-value').textContent=percent+'%';
}
let savedSpeed=0;
try{savedSpeed=Number(localStorage.getItem(mouseKey))}catch{}
setMouseSpeed(savedSpeed>=25&&savedSpeed<=300?savedSpeed:140);
sensitivity.addEventListener('input',()=>{
 setMouseSpeed(Number(sensitivity.value));
 try{localStorage.setItem(mouseKey,sensitivity.value)}catch{}
});
const brightness=$('#game-brightness'),brightnessKey=DEMO?'xscape-demo-brightness-v1':'xscape-brightness-v1';
 function setBrightness(value){
  const n=Math.max(65,Math.min(160,Number(value)||100));
  brightness.value=String(n);$('#brightness-value').textContent=n+'%';
  screen.style.filter=n===100?'none':'brightness('+n+'%)'
 }
 let savedBrightness=100;try{savedBrightness=Number(localStorage.getItem(brightnessKey))||100}catch{}
 setBrightness(savedBrightness);
 brightness.addEventListener('input',()=>{setBrightness(brightness.value);try{localStorage.setItem(brightnessKey,brightness.value)}catch{}});
let firePointer=null,fireTap=false;
function stopMouseFire(){firePointer=null;fireTap=false}
function clearLook(){stopMouseFire();lookX=lookY=0;lookPointer=null;if(document.pointerLockElement===screen)document.exitPointerLock?.();}
screen.addEventListener('contextmenu',e=>{if(run?.lockdown)e.preventDefault()});
window.addEventListener('mouseup',e=>{if(e.button===2&&run?.lockdown)held.delete('pose')});
screen.addEventListener('pointerdown',e=>{
 if(state!=='playing'||!mouseLookActive())return;e.preventDefault();
 if(run.lockdown&&e.button===2){held.add('pose');if(document.pointerLockElement===screen)return}
 if(run.lockdown&&held.has('pose')&&e.button===0){fireTap=true;return}
 if(document.pointerLockElement===screen){if(e.button===0&&run.level.type==='stairs3d'){firePointer=e.pointerId;fireTap=true;}return;}
 lookPointer={id:e.pointerId,x:e.clientX,y:e.clientY};try{screen.setPointerCapture(e.pointerId)}catch{}
 if(e.pointerType==='mouse'&&e.button===0&&screen.requestPointerLock){try{const request=screen.requestPointerLock();request?.catch?.(()=>{});}catch{}}
});
screen.addEventListener('pointermove',e=>{
 if(state!=='playing'||!mouseLookActive()||document.pointerLockElement===screen||lookPointer?.id!==e.pointerId)return;
 const scale=e.pointerType==='mouse'?mouseScale:2.4/Math.max(340,screen.getBoundingClientRect().width);
 lookX+=(e.clientX-lookPointer.x)*scale;lookY-=(e.clientY-lookPointer.y)*scale;lookPointer.x=e.clientX;lookPointer.y=e.clientY;
});
// A release can arrive outside the canvas, or without a compatibility mouseup.
for(const type of ['pointerup','pointercancel','lostpointercapture']){
 window.addEventListener(type,e=>{
  if(e.pointerId!==firePointer)return;
  firePointer=null;
  if(type!=='pointerup')fireTap=false;
 },true);
}
window.addEventListener('mouseup',e=>{if(e.button===0)firePointer=null},true);
document.addEventListener('mousemove',e=>{
 if(e.buttons!==undefined&&!(e.buttons&1))firePointer=null;
 if(state==='playing'&&mouseLookActive()&&document.pointerLockElement===screen){lookX+=e.movementX*mouseScale;lookY-=e.movementY*mouseScale;}});

document.addEventListener('pointerlockchange',()=>{stopMouseFire();if(document.pointerLockElement===screen){lookPointer=null;screen.classList.add('mouse-look');}else{screen.classList.remove('mouse-look');lookX=lookY=0;}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(event,e=>{if(e.pointerId===lookPointer?.id)lookPointer=null});
const mapping={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',Space:'jump',KeyE:'use',KeyX:'punch',KeyK:'kick',KeyV:'pose'};
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(state==='intro'){if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)togglePause();}return;}if(e.target===select)return;if(!help.hidden){if(e.code==='Escape'||e.key==='?'||e.code==='F1'){e.preventDefault();closeHelp()}else if(e.code==='Tab'){e.preventDefault();(document.activeElement===helpClose?$('#help-body'):helpClose).focus({preventScroll:true})}return}if(!settings.hidden){if(e.code==='Escape'){e.preventDefault();closeSettings()}else if(e.code==='Tab'){const buttons=[...settings.querySelectorAll('button:not(:disabled), input:not(:disabled)')];const current=buttons.indexOf(document.activeElement);if((e.shiftKey&&current===0)||(!e.shiftKey&&current===buttons.length-1)){e.preventDefault();buttons[e.shiftKey?buttons.length-1:0].focus()}}return}if(!e.repeat&&(e.key==='?'||e.code==='F1')){e.preventDefault();openHelp();return}if(e.target?.tagName==='BUTTON'&&e.code==='Enter')return;if(e.code==='KeyD'&&state==='playing'&&run?.hasPower(1)&&run.level.solids.some(b=>b.requires==='combat'&&!run.gateOpen(b)&&Math.abs(b.x-run.p.x)<85&&b.guards.some(id=>run.fighters.some(f=>f.id===id&&f.hp>0&&Math.abs(f.x-run.p.x)<115)))){e.preventDefault();held.add('talk');return}let k=keyFor(e.code);if(k){e.preventDefault();if(state==='playing'){held.add(k);if(k==='use'&&!e.repeat&&run?.level.type==='stealth')pendingStealthUse=true;}else if(e.code==='Space'&&!e.repeat&&state!=='loading')invoke(action)}else if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat){e.preventDefault();togglePause()}else if(e.code==='Enter'&&state!=='playing'&&state!=='loading'&&!e.repeat){e.preventDefault();invoke(action)}});
document.addEventListener('keyup',e=>{held.delete(keyFor(e.code));if(e.code==='KeyD')held.delete('talk')});
function release(e){let key=pointers.get(e.pointerId);pointers.delete(e.pointerId);if(key&&!Array.from(pointers.values()).includes(key)){held.delete(key);document.querySelector('[data-key="'+(key==='strafeLeft'?'left':key==='strafeRight'?'right':key)+'"]')?.classList.remove('pressed')}}
document.querySelectorAll('[data-key]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();if(state!=='playing'||!settings.hidden||!help.hidden)return;let k=b.dataset.key;if(run?.level.type==='stairs3d'||run?.air){if(k==='left')k='strafeLeft';else if(k==='right')k='strafeRight'}unlock();pointers.set(e.pointerId,k);held.add(k);if(k==='use'&&run?.level.type==='stealth')pendingStealthUse=true;b.classList.add('pressed');try{b.setPointerCapture(e.pointerId)}catch{}});for(let name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,release)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(state==='playing'||state==='intro'&&!introPaused))togglePause();resetInputs()});window.addEventListener('blur',()=>{if(state==='playing'||state==='intro'&&!introPaused)togglePause();resetInputs()});document.addEventListener('contextmenu',e=>e.preventDefault());
function input(){const mouseFire=fireTap||firePointer!==null;fireTap=false;const use=held.has('use')||pendingStealthUse;pendingStealthUse=false;const dx=lookX,dy=lookY;lookX=lookY=0;return {weapon1:held.has('weapon1'),weapon2:held.has('weapon2'),weapon3:held.has('weapon3'),weaponCycle:held.has('weaponCycle'),melee:held.has('melee'),crouch:held.has("crouch"),cycle:held.has("cycle"),sprint:held.has('sprint'),lookX:dx,lookY:dy,strafeLeft:held.has('strafeLeft'),strafeRight:held.has('strafeRight'),lookUp:held.has('lookUp'),lookDown:held.has('lookDown'),left:held.has('left'),right:held.has('right'),up:held.has('up'),down:held.has('down'),jump:held.has('jump'),use,punch:mouseFire||held.has('punch'),kick:held.has('kick'),talk:held.has('talk'),pose:held.has('pose')}}
function frame(ms){let dt=last===null?0:Math.min(.08,(ms-last)/1000);last=ms;t+=dt;
 if(state==='playing'&&run){const talkButton=$('[data-key="talk"]');talkButton.hidden=!run.hasPower(1);acc+=dt;while(acc>=XSCAPE_STEP&&!run.result){run.step(input(),XSCAPE_STEP);mixer.advance(run,XSCAPE_STEP);acc-=XSCAPE_STEP}effects(run.popEvents());if(phonePreview&&index===1&&run.called&&run.mode==='office'){state='brief';status.textContent='SEQUENCE COMPLETE';show({top:'LEVEL 02 / CUTSCENE',title:'CALL COMPLETE',desc:'The telephone sequence has ended.',button:'REPLAY SEQUENCE',handler:()=>{brief(1);begin()},n:1});}else if(run.result==='lost')lose();else if(run.result==='clear')clear();if(state==='playing'){if(run.level.type==='cell'){status.textContent=run.prompt||'EXAMINE THE CELL · E / USE';}else if(run.level.type==='stealth'){status.textContent=run.mode==='call'?'CALL IN PROGRESS':run.mode==='drop'?'ENTERING THE OFFICE':run.mode==='approach'?'APPROACHING THE TELEPHONE':run.mode==='observe'?'LOOK THROUGH THE GRATE':run.mode==='buzzer'?'SIGNAL SENT · GUARD DISTRACTED':run.prompt;}else if(run.level.type==='stairs3d'||run.air){status.textContent=run.prompt;}else if(run.dropAt!==undefined){
 const gliding=run.glide!==undefined;
 status.textContent=gliding?'LEFT / RIGHT TO STEER • HOLD USE TO BRAKE':run.dropPhase()<2?'WAIT FOR THE GOLD ZONE':run.dropPhase()<=3.7?'E / USE • JUMP NOW':'WAIT FOR THE NEXT PASS';
 $('[data-key="use"]').textContent=gliding?'BRAKE':'JUMP'
 }else if(run.level.type==='maze')status.textContent=run.pad?'LEFT / RIGHT SELECT • UP / DOWN CHANGE • E CONFIRM':run.level.map[run.cell[1]][run.cell[0]]==='E'?'E / USE • KEYPAD':run.clues.size===3?'FIND THE SERVICE LIFT':'FIND THE THREE TERMINALS';else if(run.level.relays)status.textContent='X / FIRE • LOCKS '+run.openLocks.size+'/5';else if(run.cdRecovery)status.textContent='COLLECT '+(run.level.cdGoal-run.cds)+' MORE CDs';else if(run.level.type==='drive')status.textContent=run.braking?'BRAKING • PURSUIT GETTING CLOSER':run.travel>run.level.duration-4?'HELICOPTER PICKUP AHEAD':'DODGE TRAFFIC • '+Math.round(run.travel/run.level.duration*100)+'%';else if(run.hasPower(1))status.textContent=run.doorRequest?'WAIT FOR GUARD':'NEAR GUARD + DOOR: D / TALK';else if(run.level.combat)status.textContent=run.ready()?'EXIT UNLOCKED • REACH EXIT':run.level.fighters[0].lure&&!run.lureOpen?(run.lure?'WAIT FOR CELL DOOR':'E / USE • CALL LIGHT'):run.combatRemaining()?'X PUNCH • K KICK • DOWN DUCK':run.keys<run.level.need?'COLLECT THE KEY':'COLLECT CDs';else if(run.fanDanger>.04)status.textContent='FANS SPOTTING YOU • HIDE!';else if(run.hidden())status.textContent='HIDDEN • WAIT FOR THE FANS';else if(run.nearSwitch())status.textContent='E / USE • '+run.nearSwitch().label;else if(run.level.gateSeconds&&run.gateUntil>run.time&&!run.passedGates.size)status.textContent='AIRLOCK '+Math.max(0,run.gateUntil-run.time).toFixed(1)+' SEC';else if(run.level.theme==='storm')status.textContent='STORM INTENSITY '+Math.min(5,1+Math.floor(run.travel/(run.level.duration/5)))+' / 5';else if(run.level.type==='platform'&&!run.cdReady()&&run.p.x>run.level.exit[0]-140)status.textContent='COLLECT '+(run.level.cdGoal-run.cds)+' MORE CDs';else if(levels[index].type==='platform'&&levels[index].need>0&&run.ready())status.textContent='EXIT UNLOCKED • REACH THE EXIT';else if(levels[index].timer&&!run.assist)status.textContent='SHOW STARTS IN '+Math.max(0,Math.ceil(levels[index].timer-run.time))+' SEC';else if(run.level.requiresCode&&!run.codeSolved)status.textContent=run.clueRead?'SECURITY CODE '+run.codeProgress+'/3':'FIND KEY & CODE BOARD';else if(run.level.gateSeconds)status.textContent=run.passedGates.size?'AIRLOCK CLEARED':'FIND AIRLOCK SWITCH';else status.textContent=levels[index].goal.toUpperCase()}}
 if(state==='win'){const age=t-winStart;if(age>=.1&&!winHatCue){winHatCue=true;mixer.play('wooshhat',{silent:true})}overlay.hidden=age<5.2;const crowd=mixer.loops.get('ambient:crowd');if(crowd){crowd.level=.45+1.55*Math.max(0,Math.min(1,(age-.4)/3));mixer.loopGain(crowd)}}
 syncAudio();syncHelpButton();if(state==='intro'){if(!introPaused)intro.update(dt);intro.draw(view);if(intro.done)finishIntro();requestAnimationFrame(frame);return;}view.draw(run,state==='win'?t-winStart:t,state==='win',state==='catalog');if(run?.entryFade>0){view.rect(0,24,512,244,'rgba(0,0,0,'+Math.min(1,run.entryFade/.55)+')');run.entryFade=Math.max(0,run.entryFade-dt);}requestAnimationFrame(frame)}
 syncSound();primary.disabled=true;status.textContent='LOADING GRAPHICS';$('#description').textContent='Loading character sprites…';view.loadSprites().then(()=>{primary.disabled=false;if(directLevel!==null)brief(directLevel);else home()}).catch(error=>{console.error(error);status.textContent='GRAPHICS LOAD FAILED';$('#description').textContent='The sprite atlas could not be loaded. Please use the complete new game version.';primary.textContent='RELOAD GAME';primary.disabled=false;primary.onclick=()=>location.reload()});requestAnimationFrame(frame);
})();
