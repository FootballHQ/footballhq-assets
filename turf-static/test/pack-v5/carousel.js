/* TURF carousel owner, no awards, transactions or rarity inference. */
(function(root){
'use strict';
function create({open,slide,reveal,onState=()=>{},onDone=()=>{},onError=()=>{}}){
 let phase='idle',cards=[],index=0,seen=[],serial=0,job=null;
 const snapshot=()=>({phase,index,total:cards.length,seen:[...seen],canPrev:phase==='ready'&&index>0,canNext:phase==='ready'&&index<cards.length-1,canFinish:phase==='ready'&&seen.every(Boolean)});
 function publish(){onState(snapshot())}
 function stop(){serial++;const old=job;job=null;try{old?.cancel?.()}catch(e){onError(e)}}
 function run(stage,adapter,complete){
  stop();phase=stage;const token=serial;publish();let settled=false;
  function finish(reason='complete'){if(settled||token!==serial||phase!==stage)return;settled=true;job=null;if(reason==='cancel'){phase='idle';publish()}else complete(reason)}
  try{const h=adapter(finish);if(token===serial&&!settled&&phase===stage)job=h;else h?.cancel?.()}catch(e){onError(e);finish('error')}
 }
 function focus(from,to){index=to;run('sliding',done=>slide(from,to,[...seen],cards,done),()=>{if(seen[index]){phase='ready';publish();return}run('revealing',done=>reveal(cards[index],index,cards.length,done),()=>{seen[index]=true;phase='ready';publish()})})}
 function start(awards){if(!['idle','done'].includes(phase)||!Array.isArray(awards)||!awards.length)return false;cards=awards.slice();seen=cards.map(()=>false);index=0;run('opening',done=>open(cards.length,done,cards.slice()),()=>focus(0,0));return true}
 function move(delta){if(phase!=='ready'||Math.abs(delta)!==1)return false;const to=index+delta;if(to<0||to>=cards.length)return false;focus(index,to);return true}
 function finish(){if(!snapshot().canFinish)return false;stop();phase='done';publish();onDone(cards.slice());return true}
 function skip(){if(!['opening','sliding','revealing'].includes(phase))return false;job?.skip?.();return true}
 function cancel(){stop();phase='idle';cards=[];seen=[];index=0;publish()}
 return{start,move,finish,skip,cancel,get state(){return snapshot()}};
}
root.TurfPackCarousel={create};if(typeof module==='object'&&module.exports)module.exports={create};
})(typeof window!=='undefined'?window:globalThis);
