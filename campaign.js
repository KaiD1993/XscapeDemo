/* The playable route is separate from the complete level registry.
   Preserve the original indices for saves, power-ups, audio and constructors. */
(function(g){
 'use strict';
 const levels=g.XSCAPE_LEVELS;
 const supported=new Set(['stealth','stairs3d','air3d']);
 const demo=!!g.XSCAPE_DEMO;
 const fullOrder=levels.map((l,i)=>({l,i})).filter(({l})=>supported.has(l.type)).map(({i})=>i);
 const order=Object.freeze(demo?fullOrder.slice(0,3):fullOrder);
 const isActive=i=>order.includes(i);
 const number=i=>order.indexOf(i)+1;
 const next=i=>{const n=number(i);return n>0&&n<order.length?order[n]:null};
 // Save files use registry indices, even after the visible chapter numbers change.
 const resume=i=>order.find(index=>index>=i)??order.at(-1);
 const legacyEntry=n=>!demo&&Number.isSafeInteger(n)&&isActive(n-1)?n-1:null;
 function resolve(raw){
  if(demo||typeof raw!=='string'||!/^\d+$/.test(raw))return null;
  const n=Number(raw);
  if(!Number.isSafeInteger(n)||n<1)return null;
  // New URLs use consecutive chapter numbers. Older links to the staircase
  // or flight chapters (9, 16, 17, 18) remain valid.
  return order[n-1]??legacyEntry(n);
 }
 g.XscapeCampaign=Object.freeze({order,isActive,number,next,resume,resolve,legacyEntry,demo});
})(globalThis);
