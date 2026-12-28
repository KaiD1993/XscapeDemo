(function(g){
'use strict';
const floor=(x,w,y=260)=>({x,y,w,h:288-y,kind:'floor'});
const block=(x,y,w,h=260-y,kind='box')=>({x,y,w,h,kind});
const gate=(x,n,y=108,extra={})=>({x,y,w:14,h:260-y,kind:'gate',needs:n,...extra});
const item=(x,y,kind='cd')=>({x,y,kind});
const patrol=(a,b,y=260,speed=48,kind='guard')=>({a,b,y,speed,kind});
const move=(x,y,w,dx,dy,period)=>({x,y,w,h:14,dx,dy,period,kind:'moving'});
const duct=(x,w,y=193)=>block(x,y,w,236-y,'duct');
const arc=(x,w,period,phase=0)=>({x,w,y:260,period,phase});
const switchAt=(x,kind,id,label,y=260)=>({x,y,kind,id,label});
const stormSpeed=104,stormAccel=3.15,stormDuration=52;
// The storm escalates continuously, with harder fourth and fifth stages.
const stormLateStart=stormDuration*.6,stormLateAccel=1.85;
const scrollAt=t=>stormSpeed*t+.5*stormAccel*t*t+.5*(stormLateAccel-stormAccel)*Math.max(0,t-stormLateStart)**2;
const stormWaves=[
 [3,145,124],[5.3,96,116],[7.5,184,112],[9.6,112,106],[11.7,181,103],
 [13.7,103,98],[15.6,187,94],[17.4,109,91],[19.1,182,88],[20.8,100,86],
 [22.5,176,83],[24.1,106,82],[25.7,190,80],[27.2,113,77],[28.7,179,74],
 [30.2,99,72],[31.7,169,83],[33.1,119,82],[34.5,175,81],[35.9,121,80],
 [37.3,171,80],[38.7,117,79],[40.0,170,79],[41.3,121,78],[42.6,172,78],
 [43.9,119,77],[45.2,171,77],[46.5,116,76],[47.75,170,76],[49,120,75],[50.25,171,75],[51.3,118,74]
];
const stormObstacles=[],stormRings=[];
stormWaves.forEach(([t,center,gap],i)=>{
 // The animated corridor remains visible before reaching the helicopter.
 const x=scrollAt(t)+108,w=62+Math.min(i,23);
 center=145+(center-145)*.8;
 gap=Math.max(95,gap+17);
 for(let side of ['top','bottom'])stormObstacles.push({x,w,kind:i%4===(side==='top'?2:3)?'bolt':'cloud',wave:i,side,center,gap,sway:i<4?3:7});
 stormRings.push([x,center]);
});
const berlinDuration=25,berlinSpeed=113,berlinAccel=2.3;
const berlinScroll=t=>berlinSpeed*t+.5*berlinAccel*t*t;
const berlinWaves=[[2.7,155,99],[4.8,100,92],[6.8,188,89],[8.65,104,86],[10.45,180,83],[12.2,96,81],[13.9,184,78],[15.55,106,76],[17.15,186,74],[18.7,100,72],[20.25,178,71],[21.8,102,70],[23.25,183,68],[24.7,100,67],[26.15,186,66],[27.6,105,65],[29,179,64]];
const berlinObstacles=[],berlinRings=[];
berlinWaves.forEach(([t,center,gap],i)=>{
 if(t>21)return;
 const x=berlinScroll(t)+108,w=68+(i%3)*12;
 // Buildings rise from the skyline; balloons patrol overhead.
 berlinObstacles.push({x,w,kind:'tower',wave:i,side:'bottom',center,gap,sway:0,city:true});
 berlinObstacles.push({x,w:61+(i%2)*12,kind:'balloon',wave:i,side:'top',center,gap,sway:Math.min(15,9+i*.4),city:true});
 berlinRings.push([x-36,center],[x+36,center]);
});
const stair=(x,n,stepW,stepH,y,up=true)=>Array.from({length:n},(_,i)=>{let top=y+(up?-1:1)*stepH*(i+1);return block(x+i*stepW,top,stepW,288-top,'stairs')});
const backstageStairs=[...stair(780,12,22,12,260),...stair(1604,12,22,12,116,false)];
const fighter=(id,x,a,b,hp,speed,style='rookie',extra={})=>({id,x,a,b,hp,speed,style,y:260,...extra});
const combatGate=(x,guards)=>gate(x,0,24,{requires:'combat',guards});
g.XSCAPE_LEVELS=[
 {title:'LOCKED UP',setting:'CELL BLOCK / NIGHT',type:'platform',theme:'prison',costume:'prison',combat:true,music:'lockedup',goal:"Activate the call light, escape the cell, recover the key and defeat the second guard.",tip:'USE at the call light. X: punch, K: kick. Duck or jump when the guard flashes! Alternate attacks against the heavy guard.',length:1120,spawn:[50,260],exit:[1055,260],need:1,
 solids:[floor(0,1120),gate(160,0,24,{requires:'lure'}),gate(480,1,24,{requires:'combat',guards:['cell']}),block(526,220,48,40,'case'),combatGate(923,['warden']),block(969,224,40,36,'case')],pickups:[item(75,237),item(207,237),item(320,237),item(400,237),item(550,199),item(625,237),item(780,237),item(989,201),item(1040,237)],switches:[switchAt(99,'lure','call','CALL LIGHT')],
 fighters:[fighter('cell',190,181,450,5,60,'rookie',{key:true,lure:true}),fighter('warden',760,600,890,5,58,'heavy',{alternate:true})]},
 {title:'PRISON BREAK',setting:'SECURITY WING / NIGHT',type:'platform',theme:'prison',costume:'prison',combat:true,music:'prisonbreak',goal:'Stun the guards and defeat the security chief to reach the next cell block.',tip:'Punch quickly or use longer kicks. Duck flashing attacks. Alternate punch and kick against the chief.',length:1860,spawn:[35,260],checkpoint:[1110,260],exit:[1800,260],need:0,
 solids:[floor(0,1860),block(69,234,34),combatGate(455,['g1']),combatGate(1050,['g2','g3']),combatGate(1660,['chief']),block(1715,229,37)],
 pickups:[item(85,213),item(190,237),item(380,237),item(525,237),item(760,237),item(975,237),item(1135,237),item(1300,237),item(1560,237),item(1733,209)],
 fighters:[fighter('g1',290,125,430,4,58),fighter('g2',677,490,1016,5,50,'heavy'),fighter('g3',888,490,1016,3,72,'rookie'),fighter('chief',1410,1180,1634,9,78,'boss')]},

 {title:'MAXIMUM SECURITY',setting:'CELL BLOCK / NIGHT',type:'platform',theme:'prison',costume:'prison',goal:'Find two keys and solve the security switch sequence.',tip:'Read the code board with USE. Use the three numbered terminals in the indicated order. DOWN to crawl under ducts.',length:2550,spawn:[36,260],checkpoint:[1530,260],exit:[2470,260],need:2,requiresCode:true,code:[3,1,2],
 solids:[floor(0,2550),block(185,222,62),block(282,182,71,22),block(401,215,59),gate(552,1),block(675,224,53),duct(803,85),block(960,226,52),block(1255,217,54),gate(1470,1,108,{requires:'code'}),duct(1730,106),block(1940,214,61),block(2020,172,78,20),gate(2240,2),block(2350,224,48)],
 pickups:[item(316,162,'key'),item(2059,151,'key'),item(91,215),item(435,194),item(986,205),item(1280,196),item(1658,213),item(2380,205),item(55,237),item(350,237),item(610,237),item(748,237),item(1120,237),item(1495,237),item(1780,225),item(2175,237),item(2450,237)],
 switches:[switchAt(739,'clue','board','CODE BOARD'),switchAt(1034,'code',1,'TERMINAL 1'),switchAt(1160,'code',2,'TERMINAL 2'),switchAt(1367,'code',3,'TERMINAL 3')],
 hazards:[arc(1558,65,3.8,.30),arc(1860,49,3.3,.65),arc(2282,51,3.2,.1)],
 enemies:[patrol(83,165,260,52),patrol(460,529,260,52),patrol(590,665,260,55),patrol(905,945,260,46),patrol(1195,1245,260,49),patrol(1388,1440,260,45),patrol(1635,1710,260,51),patrol(2101,2213,260,60),patrol(2405,2460,260,53)]},
 {title:'LIGHTS OUT',setting:'SERVICE CORRIDORS / ALARM',type:'platform',theme:'dark',costume:'prison',goal:'Cross the dark corridors. Open the timed airlock at the end.',tip:'Crouch or wait in marked shadow zones. USE at the airlock switch, then hurry before the gate closes.',length:2350,spawn:[32,260],checkpoint:[1544,260],exit:[2280,260],need:0,
 solids:[floor(0,2350),block(290,225,47),block(586,214,60),block(690,190,57,18),block(934,227,62),block(1270,220,45),block(1396,230,48),duct(1570,83),block(1742,223,56),duct(1860,73),block(1995,224,42),gate(2132,0,108,{requires:'timer'}),block(2190,226,42)],
 pickups:[item(313,206),item(720,171),item(1296,199),item(1770,202),item(2210,207),item(106,237),item(360,237),item(664,237),item(805,237),item(1020,237),item(1210,237),item(1525,237),item(1810,237),item(1984,237),item(2252,237)],
 enemies:[patrol(398,490,260,43),patrol(1060,1183,260,48),patrol(1455,1513,260,44),patrol(1659,1724,260,52),patrol(2052,2115,260,54)],
 beams:[{x:242,range:94,period:3.9,phase:.2},{x:533,range:91,period:4.3,phase:.9},{x:899,range:102,period:3.6,phase:.35},{x:1330,range:120,period:4.8,phase:.1},{x:1700,range:101,period:3.9,phase:.65},{x:1940,range:114,period:4.1,phase:.35}],
 shadows:[[86,150],[338,392],[649,689],[765,837],[1007,1056],[1185,1266],[1450,1498],[1520,1565],[1800,1858],[1936,1974]],
 switches:[switchAt(1824,'timer','airlock','AIRLOCK SWITCH')],gateSeconds:5.0,hazards:[arc(2048,42,3.2,.15)]},
 {title:'THE ROOFTOP',setting:'ROOFTOPS / ESCAPE ROUTE',type:'platform',theme:'roof',costume:'prison',goal:'Cross the rooftops and collect the fuel can for the helicopter.',tip:'Ride moving platforms over long gaps. Reach the escape car with the fuel can.',length:2540,spawn:[36,260],checkpoint:[1520,241],exit:[2465,247],need:1,
 solids:[floor(0,344),floor(410,292,242),floor(829,252,242),floor(1153,278,254),floor(1500,270,241),floor(1902,260,255),floor(2244,296,247),
 block(140,222,53,38,'vent'),block(516,204,52,38,'vent'),block(927,204,65,38,'vent'),block(1230,215,54,39,'vent'),block(1588,209,49,32,'vent'),block(1680,174,64,18,'vent'),block(1970,214,58,41,'vent'),block(2340,207,54,40,'vent')],
 moving:[move(655,232,60,138,0,3.7),move(1725,224,61,163,0,4.35)],
 pickups:[item(164,202),item(685,202),item(983,183),item(1327,218),item(1715,156,'fuel'),item(2001,193),item(2370,188),item(65,236),item(275,237),item(447,221),item(890,221),item(1190,234),item(1410,234),item(1540,220),item(1625,188),item(1940,234),item(2180,234),item(2285,225),item(2440,225)],
 enemies:[patrol(217,310,260,46),patrol(1020,1060,242,40),patrol(1330,1395,254,46),patrol(2038,2140,255,52),patrol(2268,2323,247,52)]},
 {title:'GETAWAY',setting:'NIGHT HIGHWAY / PURSUIT',type:'drive',theme:'drive',costume:'prison',music:'getaway',goal:'Survive the pursuit and reach the waiting helicopter.',tip:'Steer left and right, move up or down. Hold USE to brake. Avoid traffic and patrol cars as speed increases.',duration:58,need:0},
 {title:'XSCAPE AIRLINES',setting:'STORM FRONT / IN FLIGHT',type:'flight',theme:'storm',costume:'blue',goal:'Fly through the storm front and collect the silver CDs.',tip:'Steer up/down through the gaps. RIGHT flies faster; LEFT slows down. Collect the silver CDs.',duration:stormDuration,speed:stormSpeed,accel:stormAccel,lateStart:stormLateStart,lateAccel:stormLateAccel,windCap:26,need:0,obstacles:stormObstacles,rings:stormRings,waves:stormWaves},
 {title:'BERLIN ARRIVAL',setting:'BERLIN / OLYMPIASTADION',type:'flight',theme:'berlin',costume:'blue',goal:'Collect 13 CDs and parachute into the stadium.',tip:'Press E / USE in the gold drop zone. Steer LEFT / RIGHT through 5 rings. Hold E / USE to brake over the bullseye.',duration:berlinDuration,speed:berlinSpeed,accel:berlinAccel,drop:true,hoops:[181,314,178,327,208,358,191,293],need:0,obstacles:berlinObstacles,rings:berlinRings,waves:berlinWaves},
 {title:'BACKSTAGE',setting:'OLYMPIASTADION / STAGE CREW',type:'platform',theme:'backstage',costume:'blue',goal:'Avoid the fans and reach the upstairs dressing room.',tip:'Jump cracked floors. Hold DOWN inside lockers to hide. Find outfit, open gate and collect pass.',length:2550,spawn:[32,260],checkpoint:[1190,116],exit:[2480,260],need:2,
 solids:[floor(0,344),floor(400,252),floor(710,70),...backstageStairs,floor(1044,560,116),floor(1868,190),floor(2110,440),
 block(186,226,52,34,'case'),block(550,227,54,33,'case'),block(1920,225,54,35,'case'),block(2260,220,54,40,'case'),
 {x:1530,y:30,w:14,h:86,kind:'gate',needs:1,requires:'switch'},gate(2370,2)],
 pickups:[item(211,204),item(467,232),item(936,145),item(1100,94),item(1370,93,'outfit'),item(1735,163,'pass'),item(2170,235),item(2425,230),item(80,237),item(280,237),item(435,237),item(620,237),item(750,237),item(1055,93),item(1205,93),item(1450,93),item(1810,214),item(1980,237),item(2220,237),item(2440,237)],
 switches:[switchAt(1480,'toggle','equipment','DRESSING ROOM EXIT',116)],
 hazards:[],enemies:[],
 breaks:[[344,400],[652,710],[2058,2110]],fanRange:86,fanGrace:.42,
 hides:[[88,148],[255,323],[420,478],[595,643],[1100,1160],[1200,1260],[1320,1407],[1460,1519],[1980,2040],[2150,2228],[2318,2360]],
 fans:[{a:150,b:325,speed:28,phase:.15,color:0},{a:455,b:620,speed:30,phase:.48,color:1},{a:790,b:1160,speed:34,phase:.28,color:2},{a:1250,b:1470,speed:30,phase:.2,color:0},{a:1600,b:1835,speed:32,phase:.8,color:1},{a:2150,b:2318,speed:30,phase:.1,color:0}]},
 {title:'SHOWTIME',setting:'OLYMPIASTADION / 45 SECONDS',type:'platform',theme:'show',costume:'stage',goal:'45 seconds. Sprint to the center of the stage before the show starts!',tip:'Keep moving. Jump over gear and powered cables. DOWN under low rigging.',length:3020,spawn:[32,260],checkpoint:[1518,260],exit:[2950,260],need:0,timer:45,
 solids:[floor(0,3020),block(178,226,48,34,'case'),block(338,214,58,46,'case'),block(530,232,51,28,'case'),block(714,218,65,42,'case'),duct(970,82),block(1095,218,42,42,'case'),block(1240,225,66,35,'case'),block(1450,211,50,49,'case'),block(1600,224,54,36,'case'),block(1800,222,72,38,'case'),block(1990,229,48,31,'case'),block(2185,213,59,47,'case'),block(2360,229,56,31,'case'),block(2590,216,70,44,'case'),duct(2750,80)],
 pickups:[item(207,207),item(741,198),item(915,204),item(1475,190),item(1830,202),item(2214,194),item(2625,196),item(90,237),item(272,237),item(495,237),item(650,237),item(895,237),item(1065,237),item(1360,237),item(1545,237),item(1777,237),item(1990,208),item(2290,237),item(2565,237),item(2900,237)],
 hazards:[arc(840,49,2.9,.45),arc(1668,42,3.2,.3),arc(2425,48,3.1,.2)],
 enemies:[patrol(427,494,260,55,'cart'),patrol(800,830,260,54,'cart'),patrol(1151,1201,260,52,'cart'),patrol(1715,1770,260,58,'cart'),patrol(2050,2155,260,54,'cart'),patrol(2478,2550,260,58,'cart'),patrol(2675,2735,260,51,'cart')]}
];
// One secret collectible: a precarious rooftop climb over the gap.
const secret=g.XSCAPE_LEVELS[4];
// Nine narrow steps ascend above the rooftop to the hidden collectible.
for(let i=0;i<9;i++)secret.solids.push(block(1310+i*24,238-i*21,12,8,'secret-step'));
secret.pickups.push({x:1310+8*24+6,y:49,kind:'catalog',platformY:70});
// Prison guards appear only in the prison, service corridors and rooftops.
for(const l of g.XSCAPE_LEVELS)if(l.type==='platform')l.canFight=!!(l.fighters?.length||l.enemies?.some(e=>e.kind==='guard'));
// Red riot guards are optional obstacles, not enemies you must defeat.
for(const [i,ids] of [[2,[2,5,8]],[3,[1,3]],[4,[1,3]]]){
 const guards=g.XSCAPE_LEVELS[i].enemies.filter(e=>e.kind==='guard');
 ids.forEach(n=>{if(guards[n])guards[n].armored=true});
}
let legacy=0;const cdGoals=[4,4,5,4,5,5,12,13,5,6];g.XSCAPE_LEVELS.forEach((l,i)=>{if(!l.music)l.music='level'+(++legacy);l.cdGoal=cdGoals[i]});
// The relay doors each release a patrol after a visible warning.
const relays=[420,828,1250,1670,2110];
const hall={title:'CROSS FIRE',setting:'CELL BLOCK / EAST WING',theme:'prison',type:'platform',costume:'prison',music:'crossfire',length:2310,spawn:[34,260],exit:[2250,260],checkpoint:[890,260],need:0,cdGoal:7,canFight:true,relays,
 goal:'Shoot the five glowing locks to escape the corridor.',tip:'X / FIRE shoots a pulse. Jump to hit high locks. Flashing doors release guards. K kicks.',
 solids:[floor(0,2310),...relays.map((x,i)=>gate(x,0,24,{requires:'relay',slot:i}))],
 pickups:Array.from({length:15},(_,i)=>item(88+148*i,i%3===1?188:239)),
 hazards:[arc(540,36,3.8,.4),arc(1355,44,3.3,.6),arc(1820,40,3,.12)],
 fighters:relays.flatMap((x,i)=>Array.from({length:i+1},(_,j)=>fighter('door'+i+'-'+j,x-112,x-365,x-25,3+Math.floor(i/2),52+4*i,(i+j)%3===1?'heavy':'rookie',{optional:true,door:true,doorIndex:i,doorDelay:j*.8,visualScale:[.9,1,1.08][(i+j)%3]})))};
g.XSCAPE_LEVELS.splice(2,0,hall);
const maze={title:'THE BASEMENT',setting:'SUBLEVEL B / POWER GRID',theme:'dark',type:'maze',music:'basement',costume:'prison',need:0,cdGoal:4,
 goal:'Escape four underground rooms. Find three code clues.',tip:'Break sight behind walls or step into a locker. At EXIT press USE, set digits with arrows and confirm with USE.',
 map:[],rooms:['INTAKE','BOILER ROOM','STORAGE','SERVICE LIFT'],
 patrols:[[2,10,5,1.8],[14,23,3,2],[27,36,7,2.2],[40,49,5,2.4]],
 clues:['12 - 5','21 / 3','4 + 3'],discs:[[4,1],[9,7],[15,5],[20,3],[22,9],[29,7],[35,3],[40,7],[45,3],[49,9]]};
// Each room spans 13 tiles. Wall openings alternate between upper and lower passages.
const rooms=[
 ['#############','#S...#....1.#','#.##.#.####.#','#..#...#..L.#','##.##L##.##.#','#...........#','#.####.###L.#','#....#....#..','####.####.#.#','#....#..#.#.#','######..#.#.#','#.......#...#','#############'],
 ['#############','#...#.....#..','#.#.#.###.#.#','#...........#','#L###.#L###.#','#...#.#...#.#','###.#.###.#.#','....#...#...#','#.#####.###.#','#..2..#...#.#','#.###.###.#.#','#.....#.....#','#############'],
 ['#############','..#...#.....#','#.#.#.#.###.#','#...#.#...#.#','###.#.###.#.#','#...#...#...#','#.##L##.#L#.#','#...........#','#.###.###.#.#','#.#...#3..#.#','#.#.###.###.#','#.....#......','#############'],
 ['#############','#.....#...E.#','#.###.#.###.#','#...#...#...#','###L###.#L###','#...........#','#.###.#.###.#','#...#.#...#.#','#.#.#L###.#.#','#.#.#...#...#','###.###.###.#','....#.......#','#############']
];
maze.map=rooms[0].map((_,y)=>rooms.map(r=>r[y]).join(''));
const backstage=g.XSCAPE_LEVELS.find(l=>l.theme==='backstage');
for(const [a,b] of backstage.breaks)backstage.solids.push({...floor(a,b-a),fragile:true});
g.XSCAPE_LEVELS.splice(4,0,maze);
// Weapons appear before the corridor and again at the rooftop.
g.XSCAPE_LEVELS[1].pickups.push({...item(1728,205,'blaster')});
g.XSCAPE_LEVELS[1].goal='Defeat the guards and chief, then collect the pulse blaster before leaving.';
g.XSCAPE_LEVELS[1].requiresBlaster=true;
g.XSCAPE_LEVELS[2].goal='Use the blaster to open the five locks and escape the corridor.';
g.XSCAPE_LEVELS[6].pickups.push({...item(1180,235,'blaster')});
g.XSCAPE_LEVELS[6].tip+=' Pick up the rooftop pulse blaster. X fires; K kicks.';

// Each new route narrows the ledges and increases the moving span.
g.XSCAPE_MASTERS=[
 [1,530,1,'CHIEF DISGUISE',18],[2,62,6,'RAPID FIRE',22],[3,1090,7,'CD MAGNET',22],
 [5,1086,2,'INVISIBILITY',14],[6,60,3,'SUPER JUMP',15],[10,510,4,'SHIELD',15],[11,1510,5,'SPEED RUN',18]
].map(([level,x,effect,label,duration],i)=>{
 const l=g.XSCAPE_LEVELS[level],id=i+1,w=21-i*2,span=18+i*4;
 const step=block(x,202,w,8,'master-step'),top=block(x+166+i*2,86,w,8,'master-top');
 l.solids.push(step,top);
 (l.moving||=[]).push({...move(x+70,144,w,span,0,2.55-i*.18),h:8,kind:'master-step'});
 l.pickups.push({x:top.x+w/2,y:68,kind:'master',id,platformY:86});
 return {level,x,id,effect,label,duration,name:'GYWOOM MIX_'+id,points:1000}
});
})(typeof globalThis!=='undefined'?globalThis:window);
