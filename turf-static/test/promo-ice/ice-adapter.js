/* Optional integration surface for the existing reward carousel.
   Takes an already-earned server reward; never opens packs or writes ownership. */
(function(root){
'use strict';
const base=new URL('./',document.currentScript.src).href;
let manifestPromise;
function manifest(){return manifestPromise||=(fetch(new URL('manifest.json',base)).then(r=>{if(!r.ok)throw Error('ICE manifest unavailable');return r.json()}).catch(e=>{manifestPromise=null;throw e}))}
function img(path){return new Promise((resolve,reject)=>{let i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=new URL(path,base).href})}
function isIce(reward){return reward?.type==='card'&&reward?.set==='ICE'&&reward?.promo==='ICE'&&/^ice-00[1-9]$|^ice-010$/.test(String(reward?.value))}
async function playReward({reward,canvas,onComplete=()=>{},muted=true,signal}){
 if(!isIce(reward))return null;
 let finished=false,animation=null,audio=null;
 function finish(){if(finished)return;finished=true;audio?.pause();signal?.removeEventListener('abort',cancel);onComplete(reward)}
 function cancel(){animation?.cancel();finish()}
 if(signal?.aborted){finish();return {skip:finish,cancel}}
 signal?.addEventListener('abort',cancel,{once:true});
 try{
  let data=await manifest();if(finished)return {skip:finish,cancel};
  let card=data.cards.find(c=>c.id===reward.value);
  if(!card||String(card.rarity).toLowerCase()!==String(reward.rarity).toLowerCase())throw Error('ICE reward mismatch');
  const [image,logo,background,signature]=await Promise.all([card.front,'art/turf-t.png','art/arena.webp','art/signature.png'].map(img));
  if(finished)return {skip:finish,cancel};
  if(!root.TurfIceReveal||!canvas)throw Error('Missing ICE renderer');
  const reduce=root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false;
  if(!muted&&!reduce){audio=new Audio(new URL('ice-sfx.mp3',base));audio.playbackRate=3.85/(root.TurfIceReveal.timing[card.rarity]||root.TurfIceReveal.timing.Rare)[0];audio.play().catch(()=>{})}
  animation=root.TurfIceReveal.play({canvas,card,image,logo,background,signature,onComplete:finish,reducedMotion:reduce});
  return {skip:()=>{audio?.pause();animation?.skip();finish()},cancel};
 }catch(e){console.warn('ICE reveal fallback',e);finish();return {skip:finish,cancel}}
}
root.TurfIcePromo={isIce,playReward,manifest};
})(window);
