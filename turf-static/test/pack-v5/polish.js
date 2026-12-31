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
 let slow=0,last=null,level=0,pending=false;const sizes=[[fullW,fullH],[slowW,slowH],[576,324],[480,270]];
 function observe(ms){slow=ms>threshold?slow+1:Math.max(0,slow-1);if(ms>85||slow>=required)pending=true}
 function sample(){let t=now();if(last!==null)observe(t-last);if(pending&&level<sizes.length-1){level++;[canvas.width,canvas.height]=sizes[level];slow=0;pending=false}last=t;return level>0}
 return{sample,observe,resetSample(){last=null;slow=0;pending=false},restore(){level=0;last=null;slow=0;pending=false;[canvas.width,canvas.height]=sizes[0]},get low(){return level>0},get level(){return level}};
}
// One restrained title sweep, rendered once per promo; no strobe.
const titles=new Map();
function promoTitle(c,name,t){
 if(t<.10||t>1.32)return;const shades={ICE:['#efffff','#53d6ff','#126299'],FIRE:['#fff4c7','#ff9a35','#a32b12'],STORM:['#f3f7ff','#a3baff','#4234a7']},p=shades[name];if(!p)return;
 let sp=titles.get(name);if(!sp){sp=document.createElement('canvas');sp.width=900;sp.height=260;let x=sp.getContext('2d'),size=208;x.font='900 italic '+size+'px Arial, sans-serif';while(x.measureText(name).width>810){size-=4;x.font='900 italic '+size+'px Arial, sans-serif'}x.textAlign='center';x.textBaseline='middle';let g=x.createLinearGradient(0,25,0,235);g.addColorStop(0,p[0]);g.addColorStop(.48,p[1]);g.addColorStop(.55,p[0]);g.addColorStop(1,p[2]);x.lineWidth=3;x.strokeStyle=p[0];x.shadowColor=p[1];x.shadowBlur=16;x.strokeText(name,450,135);x.fillStyle=g;x.fillText(name,450,135);titles.set(name,sp)}
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},a=ease((t-.10)/.24)*(1-ease((t-.84)/.48)),z=.91+.09*ease((t-.10)/.5);c.save();c.globalAlpha=a*.7;c.fillStyle='#050912';c.fillRect(0,88,960,364);c.globalAlpha=a;c.drawImage(sp,480-450*z,270-130*z,900*z,260*z);c.restore()
}
const artCache=new WeakMap();
function displayArt(im){if(!im||typeof im!=="object")return im;let c=artCache.get(im);if(c)return c;const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!w||!h||w<=384)return im;c=document.createElement("canvas");c.width=384;c.height=Math.round(h*384/w);c.getContext("2d").drawImage(im,0,0,c.width,c.height);artCache.set(im,c);return c}
const api={bindNavigation,elapsedClock,quality,promoTitle,displayArt};root.TurfPackPolish=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
