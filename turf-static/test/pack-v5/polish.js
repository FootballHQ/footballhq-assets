/* TURF V5 presentation adapters. No wallet, RNG or inventory writes. */
(function(root){
'use strict';
function bindNavigation({surface,keyTarget,controller,hold=false,onBack,now=()=>performance.now()}){
 let gesture=null,held=null;
 const ready=()=>controller.state.phase==='ready';
 function key(e){
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target?.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName))return;
  if((e.key==='b'||e.key==='B')&&!e.repeat&&onBack?.()){e.preventDefault();return}
  if(e.key==='Escape'&&!e.repeat){if(controller.skip())e.preventDefault();return}
  if(e.shiftKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const dir=e.key==='ArrowRight'?1:-1,t=now();
  const step=()=>{const s=controller.state;if(dir===1&&s.canFinish===true&&s.canNext===false)return controller.finish();return controller.move(dir)};
  if(!e.repeat){held={key:e.key,since:t,last:t};e.preventDefault();if(ready())step();return}
  if(!hold||held?.key!==e.key||t-held.since<360||t-held.last<180)return;
  // A held key deliberately fast-forwards one stage, with no queue, no purchases.
  // Both directions can skip a busy stage; then move in the held direction, one step at a time.
  const s=controller.state;if(s.phase==='ready'){held.last=t;e.preventDefault();step()}
  else if(['opening','sliding','revealing'].includes(s.phase)){held.last=t;e.preventDefault();controller.skip()}
 }
 function keyup(e){if(held?.key===e.key)held=null}
 function reset(){held=null;gesture=null}
 function down(e){gesture=null;if(!ready()||!['touch','pen'].includes(e.pointerType)||e.isPrimary===false)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY};try{surface.setPointerCapture(e.pointerId)}catch{}}
 function up(e){if(!gesture||e.pointerId!==gesture.id)return;let {x,y}=gesture;gesture=null;if(!ready())return;let dx=e.clientX-x,dy=e.clientY-y;if(Math.abs(dx)>=48&&Math.abs(dx)>Math.abs(dy)*1.35)controller.move(dx<0?1:-1)}
 function cancel(){gesture=null}
 keyTarget.addEventListener('keydown',key);keyTarget.addEventListener('keyup',keyup);keyTarget.addEventListener('blur',reset);surface.addEventListener('pointerdown',down);surface.addEventListener('pointerup',up);surface.addEventListener('pointercancel',cancel);surface.addEventListener('lostpointercapture',cancel);
 return()=>{reset();keyTarget.removeEventListener('keydown',key);keyTarget.removeEventListener('keyup',keyup);keyTarget.removeEventListener('blur',reset);surface.removeEventListener('pointerdown',down);surface.removeEventListener('pointerup',up);surface.removeEventListener('pointercancel',cancel);surface.removeEventListener('lostpointercapture',cancel)};
}
// Audio and visuals share a start timestamp; once audio is suspended use monotonic time from then on.
function elapsedClock({audioContext,audioStarted=false,now=()=>performance.now()}={}){
 let wall=now(),audio=audioContext?.currentTime??0,last=0,useAudio=audioStarted&&audioContext?.state==='running';
 return()=>{let t;if(useAudio&&audioContext.state==='running'){t=(audioContext.currentTime-audio)*1000}else{if(useAudio){wall=now()-last;useAudio=false}t=now()-wall}last=Math.max(last,t);return last};
}
// Scale raster cost only after sustained slow frames; preserve timing and all core effects.
function quality(canvas,{fullW=960,fullH=540,slowW=720,slowH=405,threshold=24,required=3,now=()=>performance.now()}={}){
 let slow=0,fast=0,last=null,level=0,pending=false,pendingUp=false;const sizes=[[fullW,fullH],[slowW,slowH],[640,360]]; /*v173 floor 640x360, never 480x270*/
 function observe(ms){slow=ms>threshold?slow+1:Math.max(0,slow-1);fast=ms<17?fast+1:0;if(ms>85||slow>=required)pending=true;if(level>0&&fast>=30)pendingUp=true} /*v173 sustained-fast recovery*/
 function sample(){let t=now();if(last!==null)observe(t-last);if(pending&&level<sizes.length-1){level++;[canvas.width,canvas.height]=sizes[level];slow=0;fast=0;pending=false;pendingUp=false}else if(pendingUp&&level>0){level=0;[canvas.width,canvas.height]=sizes[level];fast=0;pendingUp=false;pending=false}last=t;return level>0}
 return{sample,observe,resetSample(){last=null;slow=0;fast=0;pending=false;pendingUp=false},restore(){level=0;last=null;slow=0;fast=0;pending=false;pendingUp=false;[canvas.width,canvas.height]=sizes[0]},get low(){return level>0},get level(){return level}};
}
// Elemental wordmarks use cached, textured glyphs; no full-frame panel or flash.
// Original TURF motion: ice crystallizes then fractures, fire rises then burns away,
// storm is traced by a single arc. A few bounded sprite draws; no runtime blur/filters.
const titles=new Map();
const titleStyles={
 ICE:{top:'#f4ffff',mid:'#9ce9ff',bottom:'#277bb6',edge:'#c5f6ff',dark:'#112b48',accent:'#83eaff'},
 FIRE:{top:'#fff1c3',mid:'#ffab41',bottom:'#c83213',edge:'#ffd397',dark:'#49170c',accent:'#ff9a38'},
 STORM:{top:'#f5f8ff',mid:'#b9c8ed',bottom:'#514898',edge:'#e3eaff',dark:'#202849',accent:'#b9caff'}
};
const easeTitle=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const titleRand=i=>{let v=Math.sin(i*127.1+78.233)*43758.5453;return v-Math.floor(v)};
function titleArt(name){
 let hit=titles.get(name);if(hit)return hit;const p=titleStyles[name];if(!p)return null;
 const sp=document.createElement('canvas');sp.width=760;sp.height=224;const c=sp.getContext('2d');
 const face=document.createElement('canvas');face.width=760;face.height=224;const x=face.getContext('2d');
 // Hand-built angular sports lettering: consistent in every browser, no font load.
 const alphabet={
 I:[54,[[[0,0],[54,0],[54,23],[40,23],[40,97],[54,97],[54,120],[0,120],[0,97],[14,97],[14,23],[0,23]]]],
 C:[92,[[[15,0],[77,0],[92,15],[92,32],[66,32],[66,24],[26,24],[26,96],[66,96],[66,88],[92,88],[92,105],[77,120],[15,120],[0,105],[0,15]]]],
 E:[84,[[[0,0],[84,0],[84,24],[26,24],[26,49],[70,49],[70,72],[26,72],[26,96],[84,96],[84,120],[0,120]]]],
 F:[84,[[[0,0],[84,0],[84,24],[26,24],[26,49],[70,49],[70,73],[26,73],[26,120],[0,120]]]],
 R:[96,[[[0,0],[78,0],[94,16],[94,55],[78,71],[96,120],[67,120],[48,74],[26,74],[26,120],[0,120]],[[26,24],[26,50],[68,50],[68,24]]]],
 S:[92,[[[15,0],[77,0],[92,15],[92,31],[66,31],[66,24],[26,24],[26,48],[77,48],[92,62],[92,105],[77,120],[15,120],[0,105],[0,89],[26,89],[26,96],[66,96],[66,72],[15,72],[0,57],[0,15]]]],
 T:[92,[[[0,0],[92,0],[92,25],[59,25],[59,120],[33,120],[33,25],[0,25]]]],
 O:[96,[[[15,0],[81,0],[96,15],[96,105],[81,120],[15,120],[0,105],[0,15]],[[26,25],[26,95],[70,95],[70,25]]]],
 M:[112,[[[0,0],[27,0],[56,45],[85,0],[112,0],[112,120],[86,120],[86,45],[56,87],[26,45],[26,120],[0,120]]]]
 };
 const letters=[...name],target={ICE:470,FIRE:550,STORM:660}[name],gap=12,sum=letters.reduce((a,v)=>a+alphabet[v][0],0),scale=(target-gap*(letters.length-1))/sum;
 function glyph(ctx,method){ctx.save();ctx.translate((760-target)/2+6,52);ctx.scale(scale,1);ctx.transform(1,0,-.10,1,6,0);let pos=0;ctx.beginPath();for(let v of letters){const [w,loops]=alphabet[v];for(let poly of loops){ctx.moveTo(pos+poly[0][0],poly[0][1]);for(let i=1;i<poly.length;i++)ctx.lineTo(pos+poly[i][0],poly[i][1]);ctx.closePath()}pos+=w+gap/scale}if(method==='strokeText')ctx.stroke();else ctx.fill('evenodd');ctx.restore()}
 // One outside edge, then a faceted metallic face. All expensive strokes cached.
 c.strokeStyle=p.dark;c.lineWidth=8;glyph(c,'strokeText');c.strokeStyle=p.edge;c.lineWidth=2.7;glyph(c,'strokeText');
 const g=x.createLinearGradient(0,43,0,179);g.addColorStop(0,p.top);g.addColorStop(.25,p.mid);g.addColorStop(.49,p.top);g.addColorStop(.51,p.mid);g.addColorStop(1,p.bottom);x.fillStyle=g;glyph(x,'fillText');
 x.globalCompositeOperation='source-atop';
 if(name==='ICE'){
  for(let i=0;i<23;i++){let px=65+titleRand(i+1)*630,py=35+titleRand(i+82)*153,dx=30+titleRand(i+99)*90;x.beginPath();x.moveTo(px,py);x.lineTo(px+dx,py-28);x.lineTo(px+dx*.2,py+35);x.closePath();x.fillStyle=i%3===0?'#f4ffff75':'#075aaf38';x.fill();x.strokeStyle='#eaffff55';x.lineWidth=1;x.stroke()}
 }else if(name==='FIRE'){
  for(let i=0;i<13;i++){let px=55+titleRand(i+19)*650,py=60+titleRand(i+61)*115;x.beginPath();x.moveTo(px-30,py+38);x.lineTo(px,py);x.lineTo(px+11,py+9);x.lineTo(px+40,py-15);x.strokeStyle=i%3===0?'#fff1a78a':'#9a260d52';x.lineWidth=i%3===0?2:4;x.stroke()}
 }else{
  for(let i=0;i<18;i++){x.fillStyle=i%3===0?'#ffffff30':'#2628561f';x.fillRect(48,45+i*8,664,i%3===0?1:2)}
  x.beginPath();x.moveTo(48,151);x.lineTo(712,58);x.strokeStyle='#fafcff66';x.lineWidth=2;x.stroke()
 }
 x.globalCompositeOperation='source-over';c.drawImage(face,0,0);hit={sp,target};titles.set(name,hit);return hit
}
function promoTitle(c,name,t){
 if(t<.06||t>1.04)return;const p=titleStyles[name],art=titleArt(name);if(!art)return;
 const {sp,target}=art,build=easeTitle((t-.06)/.25),end=easeTitle((t-.68)/.36),fade=1-end;
 c.save();c.translate(480,262);
 if(name==='ICE'){
  // Jagged slabs assemble in place, briefly read as a single word, then disperse.
  if(t>=.32&&t<=.68){c.globalAlpha=1;c.drawImage(sp,-380,-112)}else{const n=4,crop=target+24,w=crop/n,origin=(760-crop)/2;
  for(let i=0;i<n;i++){const offset=(titleRand(i+40)-.5)*2,delay=(i%3)*.025,q=easeTitle((t-.06-delay)/.21);
   if(q<=0)continue;c.globalAlpha=q*fade;
   c.drawImage(sp,origin+i*w,0,w,224,origin+i*w-380+offset*(12*(1-q)+28*end),-112-offset*(26*(1-q)+35*end),w,224)
  }}
  const a=(1-easeTitle((t-.78)/.26))*easeTitle((t-.65)/.12);c.globalAlpha=a*.73;
  for(let i=0;i<13;i++){const px=(titleRand(i+101)-.5)*target,py=(titleRand(i+138)-.5)*104,dx=(titleRand(i+155)-.5)*125,dy=(titleRand(i+177)-.5)*90,r=2+titleRand(i+199)*5;const u=end;let x=px+dx*u,y=py+dy*u;c.fillStyle=i%2?p.edge:p.accent;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y+r);c.lineTo(x-r*.7,y+r*.5);c.closePath();c.fill()}
 }else if(name==='FIRE'){
  // Hot metal rises from the ignition core; a narrow rising edge burns the word away.
  const u=1-easeTitle((t-.68)/.36),height=Math.max(0,Math.min(224,224*build*u));if(height>1){
   const y=224-height;c.globalAlpha=build*fade;c.drawImage(sp,0,y,760,height,-380,y-112+15*(1-build)-10*end,760,height)
  }
  c.globalAlpha=build*fade*.85;
  for(let i=0;i<17;i++){let q=titleRand(i+24),x=(titleRand(i+51)-.5)*target,y=67-(60+q*90)*(t/.98)+titleRand(i+81)*35;c.fillStyle=i%3?p.accent:p.top;c.fillRect(x+Math.sin(t*6+i)*8,y,1.5+q*2,2+q*6)}
 }else{
  // A single travelling arc electrically traces the letter face, then dissipates.
  const edge=760*build;c.globalAlpha=fade;if(edge>1)c.drawImage(sp,0,0,edge,224,-380,-112,edge,224);
  const a=build*fade*(1-easeTitle((t-.34)/.34));if(a>.005){let x=-target/2+target*build;c.globalAlpha=a*.85;c.beginPath();c.moveTo(Math.max(-380,x-120),-50);c.lineTo(x-40,-18);c.lineTo(x-56,3);c.lineTo(x,-16);c.lineTo(x+28,12);c.lineTo(x+66,3);c.strokeStyle='#8cafff';c.lineWidth=3;c.stroke();c.strokeStyle='#f4f7ff';c.lineWidth=1.15;c.stroke()}
 }
 c.restore()
}
const artCache=new WeakMap();
function displayArt(im){if(!im||typeof im!=="object")return im;let c=artCache.get(im);if(c)return c;const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;const target=Math.min(768,Math.max(512,Math.round(384*(root.devicePixelRatio||1))));if(!w||!h||w<=target)return im;c=document.createElement("canvas");c.width=target;c.height=Math.round(h*target/w);const g=c.getContext("2d");g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(im,0,0,c.width,c.height); /*v173 retina-crisp, was 384*/artCache.set(im,c);return c}
const api={bindNavigation,elapsedClock,quality,promoTitle,displayArt};root.TurfPackPolish=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
