/* TURF V5 presentation adapters. No wallet, RNG or inventory writes. */
(function(root){
'use strict';
function bindNavigation({surface,keyTarget,controller,hold=false,onBack,now=()=>performance.now()}){
 let gesture=null,held=null;
 const ready=()=>controller.state.phase==='ready';
 function key(e){
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target?.isContentEditable||['INPUT','TEXTAREA','SELECT','BUTTON'].includes(e.target?.tagName))return;
  if((e.key==='b'||e.key==='B')&&!e.repeat&&onBack?.()){e.preventDefault();return}
  if(e.key==='Escape'&&!e.repeat){if(controller.skip())e.preventDefault();return}
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const dir=e.key==='ArrowRight'?1:-1,t=now();
  if(!e.repeat){held={key:e.key,since:t,last:t};if(ready()){e.preventDefault();controller.move(dir)}return}
  if(!hold||held?.key!==e.key||t-held.since<360||t-held.last<180)return;
  // A held key deliberately fast-forwards one stage, with no queue, no purchases.
  // Left only traverses cards that are already revealed.
  const s=controller.state;if(s.phase==='ready'){held.last=t;e.preventDefault();controller.move(dir)}
  else if(dir===1&&(s.phase==='opening'||s.phase==='revealing')){held.last=t;e.preventDefault();controller.skip()}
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
function quality(canvas,{fullW=960,fullH=540,slowW=720,slowH=405,threshold=26,required=8,now=()=>performance.now()}={}){
 let slow=0,last=null,low=false;
 function sample(){let t=now();if(last!==null){let gap=t-last;slow=gap>threshold?slow+1:Math.max(0,slow-2);if(!low&&slow>=required){low=true;canvas.width=slowW;canvas.height=slowH}}last=t;return low}
 return{sample,resetSample(){last=null;slow=0},restore(){low=false;last=null;slow=0;canvas.width=fullW;canvas.height=fullH},get low(){return low}};
}
const api={bindNavigation,elapsedClock,quality};root.TurfPackPolish=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
