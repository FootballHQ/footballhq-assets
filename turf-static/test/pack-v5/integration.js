/* TURF pack V5 – presentation only: uses pre-existing, already-persisted pulls. */
(function(root){
'use strict';
const D=960,H=540,PREMIUM=new Set(['legendary','obsidian','signature']);
function mount({overlay,pack,pulls,coins,ready,load,statsFor,sfx,muted,setMuted,unlock,summary,report,native}){
 if(!overlay||!Array.isArray(pulls)||!pulls.length||!native||!root.TurfPackCarousel||!root.TurfPackOpen||!root.TurfPackRow||!root.TurfPackPolish)throw Error('V5 not ready');
 const {raf,caf,timeout,clear}=native,P=root.TurfPackPolish,ROW=root.TurfPackRow,OPEN=root.TurfPackOpen;
 let closed=false,seq,unbind=()=>{},currentAudio=null,arena=null,packArt=null;
 const reduced=!!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const assets={},cards=pulls.map(x=>({...x.card,image:x.card.art,collectionStatus:x.isNew===true?'new':x.isNew===false?'duplicate':undefined,duplicateCount:x.count}));
 const rarities=cards.map(c=>PREMIUM.has(String(c.rarity).toLowerCase()));
 const theme=OPEN.THEMES[pack.id]?pack.id:pack.id==='protraining'?'gridiron':'rookie';
 const standard=!!OPEN.THEMES[pack.id];
 const themeArt=standard?'pack-art/pack-'+theme+'.webp':null;
 overlay.innerHTML='<section class="tpr-card tpr-v5-card" role="dialog" aria-modal="true" aria-label="Pack reveal"><h2></h2><p class="tpr-sub" role="status" aria-live="polite"></p><canvas class="tpr-v5-canvas" width="960" height="540" tabindex="0" aria-label="Pack cards" aria-describedby="tpr-v5-hint"></canvas><p id="tpr-v5-hint" class="tpr-v5-hint" hidden></p><div class="tpr-actions tpr-v5-actions"><button type="button" data-v5="skip">SKIP ANIMATION</button><button type="button" data-v5="all" class="secondary">REVEAL ALL</button><button type="button" data-v5="finish" hidden>FINISH PACK</button><button type="button" data-v5="sound" class="secondary"></button></div></section>';
 const q=s=>overlay.querySelector(s),canvas=q('canvas'),ctx=canvas.getContext('2d',{alpha:false}),status=q('.tpr-sub'),hint=q('.tpr-v5-hint'),skip=q('[data-v5="skip"]'),finishButton=q('[data-v5="finish"]'),sound=q('[data-v5="sound"]');
 q('h2').textContent=pack.name;overlay.dataset.v5Active='1';overlay.classList.add('open');
 document.body.classList.add('turf-cinematic-on');
 const quality=P.quality(canvas,{required:4,threshold:27});
 const touch=()=>root.matchMedia?.('(pointer:coarse)').matches;
 function updateSound(){sound.textContent=muted()?'SOUND OFF':'SOUND ON';sound.setAttribute('aria-pressed',String(muted()))}
 function paint(s){ROW.draw(ctx,{cards,images:assets,arena,seen:s.seen,position:s.index})}
 function update(s){if(closed)return;let isReady=s.phase==='ready',busy=['opening','sliding','revealing'].includes(s.phase);
   status.textContent=(busy&&s.phase==='opening'?'Opening pack…':'Card '+(s.index+1)+' of '+cards.length)+' · Balance: '+Number(coins).toLocaleString()+' TURF Coins';
   hint.hidden=!isReady;hint.textContent=cards.length===1?(touch()?'Finish pack to view results.':'Press B to go back.'):(touch()?'Swipe left or right to move through cards.':'Use ← and → to browse · Hold → to fast-forward · B to go back.');
   skip.disabled=!busy;finishButton.hidden=!s.canFinish;updateSound();
   if(isReady){paint(s);try{canvas.focus({preventScroll:true})}catch{}}
   report({revealIndex:s.index,revealWaiting:isReady,revealMode:'v5-canvas-carousel',revealStarted:Date.now()});
 }
 function cleanup(){if(closed)return;closed=true;delete overlay.dataset.v5Active;unbind();root.removeEventListener('pagehide',cancel);try{currentAudio?.stop()}catch{}currentAudio=null;}
 function complete(back=false){if(closed)return;cleanup();const close=summary();if(back===true&&typeof close==='function')close()}
 function cancel(){if(closed)return;seq?.cancel();cleanup();document.body.classList.remove('turf-cinematic-on')}
 function job({duration,draw,audioSrc,rate=1,done,skipInitial=false,finalFrame=false}){
   let active=true,id=null,timer=null,hidden,frames=0,maxGap=0,maxDraw=0,last=0,started=performance.now(),audio=null,elapsed;
   quality.resetSample();
   function stop(reason){if(!active)return;active=false;if(id!==null)caf(id);if(timer!==null)clear(timer);document.removeEventListener('visibilitychange',hidden);
     if(audio){try{audio.stop()}catch{}if(currentAudio===audio)currentAudio=null;}
     report({cinematicFrames:frames,cinematicFps:Math.round(frames/Math.max(.001,(performance.now()-started)/1000)),cinematicMaxGap:Math.round(maxGap),cinematicMaxDraw:Math.round(maxDraw),adaptiveQuality:quality.low?'720x405':'960x540'});
     done(reason);
   }
   hidden=()=>{if(document.hidden)stop('hidden')};document.addEventListener('visibilitychange',hidden);
   if(reduced||document.hidden){stop('reduced-motion');return{skip:()=>{},cancel:()=>{}}}
   // Prewarm cached layers before the SFX clock begins; avoid redundant final draw before row.
   if(!skipInitial){try{draw(0)}catch(e){console.warn('TURF V5 prewarm',e);stop('error');return{skip:()=>{},cancel:()=>{}}}}
   if(audioSrc&&!muted()){try{audio=sfx(audioSrc,rate);currentAudio=audio}catch{}}
   elapsed=audio?.elapsed||P.elapsedClock();started=performance.now();
   function tick(now){if(!active)return;if(!overlay.classList.contains('open')){cancel();return}const t=elapsed()/1000;if(last)maxGap=Math.max(maxGap,now-last);last=now;quality.sample();
     if(t>=duration){if(finalFrame)try{draw(duration)}catch{}stop('complete');return} // final ready row is painted once by controller
     let before=performance.now();try{draw(t)}catch(e){console.warn('TURF V5 draw',e);stop('error');return}
     frames++;maxDraw=Math.max(maxDraw,performance.now()-before);id=raf(tick);
   }
   timer=timeout(()=>stop('watchdog'),(duration+1.25)*1000);id=raf(tick);
   return{skip:()=>stop('skip'),cancel:()=>stop('cancel')};
 }
 const get=src=>src?Promise.resolve(load(src)).catch(()=>null):Promise.resolve(null);
 const preload=Promise.resolve(ready).catch(()=>{}).then(()=>Promise.all([get('promo-rarity/art/arena.jpg').then(im=>arena=im),get(themeArt).then(im=>packArt=im),get('promo-rarity/art/turf-t.png').then(im=>assets.logo=im),get('promo-ice/art/arena.webp').then(im=>assets.iceArena=im),get('promo-ice/art/turf-t.png').then(im=>assets.iceLogo=im),get('promo-ice/art/signature.png').then(im=>assets.iceSignature=im),...cards.map(c=>get(c.art).then(im=>{if(im)assets[c.art]=im}))]));
 function open(n,done){
   let active=true,inner=null,timer=null;
   const start=()=>{if(!active||inner)return;clear(timer);inner=job({duration:OPEN.DURATION,done,audioSrc:'pack-v5/opening.mp3',draw:t=>OPEN.render(ctx,t,{theme,pack:packArt,arena,count:n,premiumSlots:rarities,lowQuality:quality.low})})};
   timer=timeout(start,3000);preload.then(start,start);
   return{skip(){if(!active)return;if(inner)inner.skip();else{active=false;clear(timer);done('skip')}},cancel(){if(!active)return;active=false;clear(timer);inner?.cancel()}};
 }
 function slide(from,to,seen,awards,done){
   return job({duration:from===to?.42:.36,done,finalFrame:true,draw:t=>{let p=1-Math.pow(1-Math.min(1,t/(from===to?.42:.36)),3);ROW.draw(ctx,{cards,images:assets,arena,seen,position:from+(to-from)*p,overview:from===to?1-p:0})}});
 }
 function reveal(c,index,total,done){
   let rarity=String(c.rarity).toLowerCase(),isIce=c.set==='ICE',engine=isIce?root.TurfIceReveal:root.TurfRarityReveal;
   const art=assets[c.art];if(!engine||!art||(!isIce&&!engine.themes?.[rarity])){done('fallback');return{}}
   const card=statsFor(c),cap=rarity[0].toUpperCase()+rarity.slice(1);if(isIce)card.rarity=cap;
   let scene;
   try{
     scene=engine.createScene({card,image:art,logo:isIce?assets.iceLogo:assets.logo,background:isIce?assets.iceArena:arena,signature:assets.iceSignature});
     // The existing v169 engines cache static panels/backgrounds; warm hero and burst layers offscreen before playback.
     // Avoid a separate RAF monitor and avoid building/copying stats panels in the visible reveal frame.
     if(!reduced&&!document.hidden){const warm=document.createElement('canvas');warm.width=480;warm.height=270;
       const wctx=warm.getContext('2d');engine.draw(wctx,scene,Math.min(scene.duration,Number(scene.burst||3.85)+2.2),warm.width,warm.height);}
   }catch(e){console.warn('TURF V5 scene',e);done('fallback');return{}}
   const time=isIce?(engine.timing?.[cap]||engine.timing?.Rare||[3.85,9.2]):null;
   report({revealRarity:rarity,revealType:isIce?'ice':rarity});
   return job({duration:scene.duration,done,audioSrc:isIce?'promo-ice/ice-sfx.mp3':'promo-rarity/sfx/'+rarity+'.mp3',rate:isIce?3.85/time[0]:1,
     draw(t){if(quality.low&&scene.dust?.length>65)scene.dust.length=65;
       if(quality.low&&scene.snow?.length>80)scene.snow.length=80;
       engine.draw(ctx,scene,t,canvas.width,canvas.height)}});
 }
 seq=root.TurfPackCarousel.create({open,slide,reveal,onState:update,onDone:complete,onError:e=>console.warn('TURF V5',e)});
 unbind=P.bindNavigation({surface:canvas,keyTarget:root,controller:seq,hold:true,onBack:()=>{if(closed||!overlay.classList.contains('open'))return false;seq.cancel();complete(true);return true}});
 root.addEventListener('pagehide',cancel,{once:true});
 skip.onclick=()=>{seq.skip();canvas.focus({preventScroll:true})};finishButton.onclick=()=>seq.finish();
 q('[data-v5="all"]').onclick=()=>{seq.cancel();complete()};
 sound.onclick=()=>{let m=!muted();setMuted(m);if(m){try{currentAudio?.stop()}catch{}}else unlock();updateSound();canvas.focus({preventScroll:true})};
 updateSound();canvas.focus({preventScroll:true});seq.start(cards);
 return{cancel,get active(){return !closed}};
}
root.TurfPackV5={mount};
})(window);
