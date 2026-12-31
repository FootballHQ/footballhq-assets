/* TURF pack V5 – presentation only: uses pre-existing, already-persisted pulls. */
(function(root){
'use strict';
const D=960,H=540,PREMIUM=new Set(['legendary','obsidian','signature']);
function mount({overlay,pack,pulls,coins,ready,load,statsFor,sfx,muted,setMuted,unlock,summary,report,native}){
 if(!overlay||!Array.isArray(pulls)||!pulls.length||!native||!root.TurfPackCarousel||!root.TurfPackOpen||!root.TurfPackRow||!root.TurfPackPolish)throw Error('V5 not ready');
 const {raf,caf,timeout,clear}=native,P=root.TurfPackPolish,ROW=root.TurfPackRow,OPEN=root.TurfPackOpen;
 let closed=false,seq,unbind=()=>{},currentAudio=null,arena=null,packArt=null,scratch=null,scratchCtx=null; /*v178*/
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
 const fit=P.fitCanvas?P.fitCanvas(canvas):null; /*v176 retina backing*/
 const quality=P.quality(canvas,{threshold:14,required:3}); /*v177 shed particles sooner*/
 ctx.imageSmoothingEnabled=true;try{ctx.imageSmoothingQuality='high'}catch(e){} /*v177 sharp downscale, was browser-default low*/
 const touch=()=>root.matchMedia?.('(pointer:coarse)').matches;
 function updateSound(){sound.textContent=muted()?'SOUND OFF':'SOUND ON';sound.setAttribute('aria-pressed',String(muted()))}
 function paint(s){ROW.draw(ctx,{cards,images:assets,arena,seen:s.seen,position:s.index})}
 function update(s){if(closed)return;let isReady=s.phase==='ready',busy=['opening','sliding','revealing'].includes(s.phase);
   status.textContent=(busy&&s.phase==='opening'?'Opening pack…':'Card '+(s.index+1)+' of '+cards.length)+' · Balance: '+Number(coins).toLocaleString()+' TURF Coins';
   hint.hidden=!(busy||isReady);hint.textContent=touch()?(busy?'Tap Skip Animation to advance.':cards.length===1?'Finish pack to view results.':'Swipe left or right to browse cards.'):(busy?'Hold ← or → to skip animations · B to exit':s.canFinish&&!s.canNext?'→ to view results · ← to browse · B to exit':'Use ← and → to browse · Hold either to skip · B to exit');
   skip.disabled=!busy;finishButton.hidden=!s.canFinish;updateSound();
   if(isReady){paint(s);try{canvas.focus({preventScroll:true})}catch{}}
   report({revealIndex:s.index,revealWaiting:isReady,revealMode:'v5-canvas-carousel',revealStarted:Date.now()});
 }
 function cleanup(){if(closed)return;closed=true;delete overlay.dataset.v5Active;unbind();root.removeEventListener('pagehide',cancel);try{currentAudio?.stop()}catch{}currentAudio=null;}
 function complete(back=false){if(closed)return;cleanup();const close=summary();if(back===true&&typeof close==='function')close()}
 function cancel(){if(closed)return;seq?.cancel();cleanup();document.body.classList.remove('turf-cinematic-on')}
 function job({duration,draw,audioSrc,rate=1,done,skipInitial=false,finalFrame=false,prewarm=null}){
   let active=true,id=null,timer=null,hidden,frames=0,maxGap=0,maxDraw=0,last=0,started=performance.now(),audio=null;
   quality.resetSample();
   function stop(reason){if(!active)return;active=false;if(id!==null)caf(id);if(timer!==null)clear(timer);document.removeEventListener('visibilitychange',hidden);
     if(audio){try{audio.stop()}catch{}if(currentAudio===audio)currentAudio=null;}
     report({cinematicFrames:frames,cinematicFps:Math.round(frames/Math.max(.001,(performance.now()-started)/1000)),cinematicMaxGap:Math.round(maxGap),cinematicMaxDraw:Math.round(maxDraw),adaptiveQuality:canvas.width+'x'+canvas.height});
     done(reason);
   }
   hidden=()=>{if(document.hidden)stop('hidden')};document.addEventListener('visibilitychange',hidden);
   if(reduced||document.hidden){stop('reduced-motion');return{skip:()=>{},cancel:()=>{}}}
   // Prewarm cached layers before the SFX clock begins; avoid redundant final draw before row.
   /*v178 prewarm key phases on a scratch canvas (tear/burst/stats caches,
     sprites, panel layers) so first use mid-animation cannot freeze it;
     main canvas never flashes a future frame*/
   if(!skipInitial){try{draw(0);
     if(prewarm&&prewarm.length){if(!scratch){scratch=document.createElement('canvas');scratch.width=canvas.width;scratch.height=canvas.height;
       scratchCtx=scratch.getContext('2d',{alpha:false});scratchCtx.imageSmoothingEnabled=true;try{scratchCtx.imageSmoothingQuality='high'}catch(e){}}
      for(const pt of prewarm)draw(pt,scratchCtx)}
    }catch(e){console.warn('TURF V5 prewarm',e);stop('error');return{skip:()=>{},cancel:()=>{}}}}
   if(audioSrc&&!muted()){try{audio=sfx(audioSrc,rate);currentAudio=audio}catch{}}
   started=performance.now();let acc=0,lastT=0,prevT=0,lastFrame=started; /*v178*/
   function tick(now){if(!active)return;if(!overlay.classList.contains('open')){cancel();return}
     if(last)quality.observeGap?.(now-last);lastFrame=now; /*v178 gap sheds particles*/
     /*v177 ROOT CAUSE of stuck pack: v176 clamped frame dt to 50ms, so on a
       busy Safari main thread (raf gaps 100-500ms from legacy observers)
       animation time crawled at a fraction of wall time -- pack hung
       floating behind the cards, nothing moved -- and the watchdog was
       re-armed every frame so it never rescued. Now: smooth clamped clock
       when frames flow, but never fall more than 300ms behind wall time,
       and the watchdog below is absolute, never re-armed.*/
     if(lastT)acc+=Math.min(now-lastT,50);lastT=now;
     /*v178 smooth catch-up: after a freeze, advance at most half the
       frozen gap (min 120ms) per frame toward wall time instead of
       jumping the whole gap at once (freeze -> glitch away)*/
     const want=Math.min(duration,Math.max(acc,now-started-600)/1000);
     const cap=Math.max(0.12,(now-(tick.lastNow||now))/2000);tick.lastNow=now;
     const t=Math.max(prevT,Math.min(want,prevT+cap));prevT=t;
     if(last)maxGap=Math.max(maxGap,now-last);last=now;
     if(t>=duration){if(finalFrame)try{draw(duration)}catch{}stop('complete');return}
     let before=performance.now();try{draw(t)}catch(e){console.warn('TURF V5 draw',e);stop('error');return}
     frames++;const cost=performance.now()-before;quality.observe(cost);maxDraw=Math.max(maxDraw,cost);id=raf(tick);
   }
   /*v178 frameless watchdog: only rescue a truly hung stage (no frame
     2.5s), never cut a slow-but-moving animation; hard cap duration+5s*/
   const wd=()=>{if(!active)return;
     if(performance.now()-lastFrame<2500&&performance.now()-started<(duration+5)*1000)timer=timeout(wd,500);
     else stop('watchdog')};
   timer=timeout(wd,(duration+1.0)*1000);id=raf(tick);
   return{skip:()=>stop('skip'),cancel:()=>stop('cancel')};
 }
 const get=src=>src?Promise.resolve(load(src)).catch(()=>null):Promise.resolve(null);
 const promoSets=new Set(cards.map(c=>c.set));
 /*v176: stage art + card art load in parallel from mount; nothing gates the
   rip on card art (it loads during the 3.8s opening). Original-res art. */
 const stagePreload=Promise.all([get('promo-rarity/art/arena.jpg').then(im=>arena=im),
  get(themeArt).then(im=>packArt=im),get('promo-rarity/art/turf-t.png').then(im=>assets.logo=im)]);
 const artReady={};cards.forEach(c=>{artReady[c.art]=get(c.art).then(im=>{if(im)assets[c.art]=im;return assets[c.art]})});
 const promoJobs=[];
 if(promoSets.has('ICE'))promoJobs.push(get('promo-ice/art/arena.webp').then(im=>assets.iceArena=im),get('promo-ice/art/turf-t.png').then(im=>assets.iceLogo=im),get('promo-ice/art/signature.png').then(im=>assets.iceSignature=im));
 if(promoSets.has('FIRE'))promoJobs.push(get('promo-fire/arena.webp').then(im=>assets.fireArena=im),get('promo-fire/turf-t.png').then(im=>assets.fireLogo=im));
 if(promoSets.has('STORM'))promoJobs.push(get('promo-storm/arena.webp').then(im=>assets.stormArena=im),get('promo-storm/turf-t.png').then(im=>assets.stormLogo=im));
 const preload=Promise.all([stagePreload,...Object.values(artReady),...promoJobs]);
 function open(n,done){
   let active=true,inner=null,timer=null;
   try{OPEN.render(ctx,0.01,{theme,pack:packArt,arena,count:n,premiumSlots:rarities,lowQuality:false})}catch(e){} /*v176 pack visible instantly, never blank*/
   const start=()=>{if(!active||inner)return;clear(timer);inner=job({duration:OPEN.DURATION,done,audioSrc:'pack-v5/opening.mp3',prewarm:[1.8,2.6],draw:(t,c)=>OPEN.render(c||ctx,t,{theme,pack:packArt,arena,count:n,premiumSlots:rarities,lowQuality:quality.low})})}; /*v178*/
   timer=timeout(start,400);stagePreload.then(start,start); /*v176 rip starts <=400ms; cards load during it*/
   return{skip(){if(!active)return;if(inner)inner.skip();else{active=false;clear(timer);done('skip')}},cancel(){if(!active)return;active=false;clear(timer);inner?.cancel()}};
 }
 function slide(from,to,seen,awards,done){
   return job({duration:from===to?.42:.36,done,finalFrame:true,draw:(t,c)=>{let p=1-Math.pow(1-Math.min(1,t/(from===to?.42:.36)),3);ROW.draw(c||ctx,{cards,images:assets,arena,seen,position:from+(to-from)*p,overview:from===to?1-p:0})}}); /*v178*/
 }
 function reveal(c,index,total,done,waited){ /*v179 waited guard*/
   let rarity=String(c.rarity).toLowerCase(),isIce=c.set==='ICE',isFire=c.set==='FIRE',isStorm=c.set==='STORM',isPromo=isIce||isFire||isStorm,engine=isIce?(root.TurfIceRevealPerf||root.TurfIceReveal):isFire?root.TurfFireReveal:isStorm?root.TurfStormReveal:(root.TurfRarityRevealPerf||root.TurfRarityReveal);
   if(!engine||(!isPromo&&!engine.themes?.[rarity])){done('fallback');return{}}
   if(!assets[c.art]){ /*v176 art still loading: wait, don't skip the animation*/
     /*v179 wait ONCE: if art failed, artReady/stagePreload are already
       settled, so re-entering reveal() resolved the race in the same
       microtask forever -- infinite recursion, frozen pack*/
     if(waited){done('fallback');return{}}
     let alive=true,inner=null;
     const go=()=>{if(alive&&!inner)inner=reveal(c,index,total,done,true)};
     Promise.race([artReady[c.art],stagePreload,new Promise(r=>timeout(r,2500))]).then(go,go);
     return{skip(){if(inner)inner.skip?.();else if(alive){alive=false;done('skip')}},
      cancel(){alive=false;inner?.cancel?.()}};
   }
   const art=assets[c.art];
   const card=statsFor(c),cap=rarity[0].toUpperCase()+rarity.slice(1);if(isPromo)card.rarity=cap;
   let scene;
   try{
     scene=preparedScenes[index]||engine.createScene({card,image:art,logo:isIce?assets.iceLogo:isFire?assets.fireLogo:isStorm?assets.stormLogo:assets.logo,background:isIce?assets.iceArena:isFire?assets.fireArena:isStorm?assets.stormArena:arena,signature:assets.iceSignature}); /*v178*/
     /*v176 no synchronous warm draws: they blocked the main thread before playback*/
   }catch(e){console.warn('TURF V5 scene',e);done('fallback');return{}}
   const time=isIce?(engine.timing?.[cap]||engine.timing?.Rare||[3.85,9.2]):null;
   report({revealRarity:rarity,revealType:isPromo?c.set.toLowerCase():rarity});
   return job({duration:scene.duration,done,audioSrc:isIce?'promo-ice/ice-sfx.mp3':isFire?'promo-fire/sfx/'+rarity+'.mp3':isStorm?'promo-storm/sfx/'+rarity+'.mp3':'promo-rarity/sfx/'+rarity+'.mp3',rate:isIce?3.85/time[0]:1,
     prewarm:[Math.min(scene.duration-0.01,(scene.burst||1)+0.3),scene.duration-0.01], /*v178 burst+stats caches before clock*/
     draw(t,c){if(quality.low){if(scene.dust?.length>40)scene.dust.length=40;
       if(scene.snow?.length>50)scene.snow.length=50;
       /*v181 shards never truncated: obsidian/signature loops index fixed counts*/} /*v177*/
       engine.draw(c||ctx,scene,t,canvas.width,canvas.height)}});
 }
 /*v178 pre-prepare scenes during the 3.8s opening (one per idle chunk):
   panel/arena/header layers + hero thumb built before the reveal clock*/
 const preparedScenes={};
 function prepareScene(c,index){if(preparedScenes[index]||!assets[c.art])return;
   let rarity=String(c.rarity).toLowerCase(),isIce=c.set==='ICE',isFire=c.set==='FIRE',isStorm=c.set==='STORM',isPromo=isIce||isFire||isStorm,
   engine=isIce?(root.TurfIceRevealPerf||root.TurfIceReveal):isFire?root.TurfFireReveal:isStorm?root.TurfStormReveal:(root.TurfRarityRevealPerf||root.TurfRarityReveal);
   if(!engine||(!isPromo&&!engine.themes?.[rarity]))return;
   try{const card=statsFor(c),cap=rarity[0].toUpperCase()+rarity.slice(1);if(isPromo)card.rarity=cap;
     const scene=engine.createScene({card,image:assets[c.art],logo:isIce?assets.iceLogo:isFire?assets.fireLogo:isStorm?assets.stormLogo:assets.logo,background:isIce?assets.iceArena:isFire?assets.fireArena:isStorm?assets.stormArena:arena,signature:assets.iceSignature});
     preparedScenes[index]=scene;
     if(!scratch){scratch=document.createElement('canvas');scratch.width=canvas.width;scratch.height=canvas.height;
       scratchCtx=scratch.getContext('2d',{alpha:false});scratchCtx.imageSmoothingEnabled=true;try{scratchCtx.imageSmoothingQuality='high'}catch(e){}}
     engine.draw(scratchCtx,scene,Math.min(scene.duration-0.01,(scene.burst||1)+1.6),canvas.width,canvas.height);
     engine.draw(scratchCtx,scene,scene.duration-0.01,canvas.width,canvas.height);
   }catch(e){}}
 cards.forEach((c,i)=>{const go=()=>timeout(()=>{if(!closed)prepareScene(c,i)},60+i*90);
   if(assets[c.art])go();else artReady[c.art]?.then(go,go)});
 seq=root.TurfPackCarousel.create({open,slide,reveal,onState:update,onDone:complete,onError:e=>console.warn('TURF V5',e)});
 unbind=P.bindNavigation({surface:canvas,keyTarget:root,controller:seq,hold:true,onBack:()=>{if(closed||!overlay.classList.contains('open'))return false;seq.cancel();complete(true);return true}});
 root.addEventListener('pagehide',cancel,{once:true});
 skip.onclick=()=>{seq.skip();canvas.focus({preventScroll:true})};finishButton.onclick=()=>seq.finish();
 q('[data-v5="all"]').onclick=()=>{seq.cancel();complete()};
 sound.onclick=()=>{let m=!muted();setMuted(m);if(m){try{currentAudio?.stop()}catch{}}else unlock();updateSound();canvas.focus({preventScroll:true})};
 updateSound();canvas.focus({preventScroll:true});seq.start(cards);
 preload.then(()=>{if(!closed&&seq.state.phase==='ready')paint(seq.state)});
 return{cancel,get active(){return !closed}};
}
root.TurfPackV5={mount};
})(window);

/* Chat Frozen Awakening, promo-ice/ice-reveal.js verbatim */
/* TURF ICE reveal. Visual-only. Never chooses rewards or changes ownership. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TurfIceRevealPerf=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=960,H=540,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>(t=clamp(t),t*t*(3-2*t)),out=t=>1-Math.pow(1-clamp(t),3);
const colors={Rare:['#8be4ff','#08aaff'],Epic:['#d3bcff','#916fff'],Legendary:['#ffedb6','#f6b145'],Obsidian:['#d6bcff','#6d59e9'],Signature:['#e8fbff','#5be7ff']};
const timing={Rare:[2.35,6.0],Epic:[2.7,6.5],Legendary:[3.0,7.0],Obsidian:[3.45,7.6],Signature:[3.85,9.2]};
function random(seed){return()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)}
function path(ctx,pts,fill,stroke,lw=1){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function line(ctx,pts,color,w=1){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}
function rect(ctx,x,y,w,h,r,fill,stroke,lw=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
const __glowSprites={}; /*v169 cached glow sprite, same gradient*/
function glow(ctx,x,y,r,c,alpha=1){if(alpha<=.005||r<=0)return;let sp=__glowSprites[c];if(!sp){if(typeof document==='undefined')return;sp=document.createElement('canvas');sp.width=sp.height=256;let g=sp.getContext('2d'),gr=g.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);__glowSprites[c]=sp}ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(sp,x-r,y-r,r*2,r*2);ctx.restore()}
function __layer(w,h,fn,sc=2){if(typeof document==='undefined')return null;let c=document.createElement('canvas');c.width=w*sc;c.height=h*sc;let g=c.getContext('2d');g.scale(sc,sc);fn(g);return c} /*v176 2x static layers*/ /*v169 pre-rendered static layer*/
function txt(ctx,s,x,y,size,fill,weight='700',align='center',font='Bebas Neue, sans-serif'){ctx.font=weight+' '+size+'px '+font;ctx.fillStyle=fill;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)}
const __trackW={}; /*v169 measureText cache: stats phase was ~77/frame*/
function track(ctx,s,x,y,size,fill,spacing=3,align='center'){ctx.font='600 '+size+'px Barlow Condensed, sans-serif';ctx.textBaseline='middle';let __k=size+'|'+s,widths=__trackW[__k];if(!widths){widths=[...s].map(c=>ctx.measureText(c).width);__trackW[__k]=widths}let total=widths.reduce((a,b)=>a+b,0)+spacing*(s.length-1);let p=align==='center'?x-total/2:x;ctx.fillStyle=fill;ctx.textAlign='left';[...s].forEach((c,i)=>{ctx.fillText(c,p,y);p+=widths[i]+spacing})}
const starCache=new Map();
function star(ctx,x,y,r,alpha=1){if(alpha<=.005||r<=0)return;let k=Math.max(.5,Math.round(r*2)/2),sp=starCache.get(k);if(!sp){let m=Math.ceil(k+18);sp=__layer(m*2,m*2,c=>{c.shadowColor='#53dbff';c.shadowBlur=10;line(c,[[m-k,m],[m+k,m]],'#eaffff',1.3);line(c,[[m,m-k],[m,m+k]],'#eaffff',1.3)});if(!sp)return;if(starCache.size>=96)starCache.delete(starCache.keys().next().value);starCache.set(k,sp)}ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(sp,x-sp.width/2,y-sp.height/2);ctx.restore()}
function stratum(ctx){
 const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#010613');sky.addColorStop(.48,'#052b4a');sky.addColorStop(.72,'#0c4261');sky.addColorStop(1,'#010b1c');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 glow(ctx,480,260,440,'#1683c2',.22);glow(ctx,720,150,310,'#103493',.26);
 // Stadium terraces, rows of distant blue LEDs.
 for(let j=0;j<7;j++){let y=173+j*21;path(ctx,[[0,y-44],[480,y+50],[960,y-44],[960,y-32],[480,y+60],[0,y-32]],j%2?'#04132a':'#081c31');for(let x=10;x<960;x+=18){let off=Math.abs(x-480)/480;let yy=y+49-off*94;ctx.fillStyle=(x+j*13)%5===0?'#48b9ed':'#153f60';ctx.fillRect(x,yy,3.5,1.8)}}
 // Diagonal floodlight banks and long, diffused cones.
 for(let side of [-1,1]){let cx=side===-1?85:875,cy=70;ctx.save();ctx.globalAlpha=.24;let g=ctx.createLinearGradient(cx,cy,480,399);g.addColorStop(0,'#60cbffb0');g.addColorStop(1,'#0060b000');path(ctx,[[cx-55,cy],[cx+55,cy],[480+side*250,435],[480-side*125,435]],g);ctx.restore();
 ctx.save();ctx.translate(cx,cy);ctx.rotate(side*.15);rect(ctx,-62,-17,124,34,3,'#041a2d','#2987b5',1.2);for(let i=0;i<9;i++){for(let j=0;j<2;j++){const x=-51+i*12.7,y=-8+j*12;glow(ctx,x,y,15,'#8de7ff',.45);rect(ctx,x-3,y-3,6,6,1,'#d8faff')}}ctx.restore()}
 // Frozen ground plane.
 const floor=ctx.createLinearGradient(0,330,0,540);floor.addColorStop(0,'#075073');floor.addColorStop(.33,'#0a3855');floor.addColorStop(1,'#010a1b');path(ctx,[[0,334],[960,334],[960,540],[0,540]],floor);
 const r=random(958);
 for(let j=0;j<85;j++){let y=340+r()*200,x=r()*W,w=20+r()*120;path(ctx,[[x,y],[x+w,y+3+r()*12],[x-w*.3,y+7+r()*18]],`rgba(${20+Math.floor(r()*50)},${95+Math.floor(r()*85)},220,${.04+r()*.13})`)}
 for(let i=-12;i<=12;i++)line(ctx,[[480,324],[480+i*103,540]],'#1875a24d',1);
 for(let j=0;j<8;j++){let y=336+Math.pow(j/7,1.8)*204;line(ctx,[[0,y],[960,y]],'#4ec5eb35',1)}
 // Frozen perimeter facets.
 for(let side of [-1,1]){let cx=side<0?0:W;for(let j=0;j<13;j++){let x=cx-side*(r()*118),y=330+r()*170,hh=40+r()*145,ww=20+r()*70;path(ctx,[[x-ww,y],[x-side*ww*.5,y-hh],[x+ww,y-10]],'#0a3d6490','#35b8e778',1);path(ctx,[[x-side*ww*.5,y-hh],[x,y-2],[x+ww,y-10]],'#6cd6f744')}}
}
function createScene({card,image,logo,background,signature}){
 if(!card||!image)throw new Error('An already-selected card and decoded front image are required');
 let seed=12487+card.number*89,r=random(seed);const [burst,duration]=timing[card.rarity]||timing.Rare;
 const snow=Array.from({length:170},()=>({x:r()*W,y:r()*H,z:r(),speed:10+r()*65,phase:r()*TAU}));
 const shards=Array.from({length:100},()=>({a:r()*TAU,speed:110+r()*405,len:5+r()*39,ratio:.25+r()*.7,spin:(r()-.5)*7,delay:r()*.30,blue:r(),depth:.6+r()*.8}));
 const facets=[];for(let j=0;j<13;j++)for(let i=0;i<8;i++){let x=-131+i*33+(r()-.5)*22,y=-184+j*30+(r()-.5)*19;facets.push({pts:[[x,y],[x+25+r()*31,y+4+r()*25],[x-18+r()*30,y+15+r()*32]],color:['#35b3f2','#92eafa','#1c75b9','#c1f4ff','#325b9e','#8a9cf6'][Math.floor(r()*6)],a:.12+r()*.4})}
 const cracks=[];for(let i=0;i<16;i++){let a=(i/16)*TAU+r()*.24,rad=0,pts=[[0,0]];for(let j=0;j<7;j++){rad+=20+r()*33;pts.push([Math.cos(a+(r()-.5)*.45)*rad,Math.sin(a+(r()-.5)*.41)*rad]);}cracks.push(pts)}
 snow.forEach(p=>p.fill=`rgba(191,240,255,${.18+p.z*.62})`); /*v169*/
 const scene={card,image,logo,background,signature,burst,duration,snow,shards,facets,cracks,tint:colors[card.rarity]||colors.Rare};
 /*v169 static ICE panel + shadow, rendered once before intro*/
 scene.__shadow=__layer(W,H,c=>{const sh=c.createRadialGradient(178,292,95,180,292,373);
  sh.addColorStop(0,'#010c1cef');sh.addColorStop(.55,'#010c1cc2');
  sh.addColorStop(1,'#00000000');c.fillStyle=sh;c.fillRect(0,0,W,H)});
 scene.__panel=__layer(W,H,c=>{let x=70;
  track(c,'ICE  /  LIMITED PROMO',x,144,17,'#8cdaff',3.2,'left');
  let grd=c.createLinearGradient(x,170,x+350,240);
  grd.addColorStop(0,scene.tint[0]);grd.addColorStop(.5,'#ffffff');
  grd.addColorStop(1,scene.tint[1]);
  txt(c,card.rarity.toUpperCase(),x,198,card.rarity==='Legendary'?57:64,grd,'700','left');
  line(c,[[x,241],[x+367,241]],'#5ccafa99',1.4);
  let name=card.name.toUpperCase(),sz=name.length>17?32:39;
  txt(c,name,x,267,sz,'#f0faff','700','left');
  track(c,'TR',x+142,370,21,'#b3e6ff',3,'left');
  track(c,String(card.number).padStart(3,'0')+' / 010',x,407,15,'#9bbdd3',2,'left')});
 return scene;
}
function pack(ctx,s,t,x,y){
 const appear=out(t/.7),strength=smooth((t-.55)/(s.burst-.7));
 let rot=Math.sin(t*2)*(.025+.025*strength),scale=.7+.24*appear;
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(scale,scale);ctx.globalAlpha=appear;
 glow(ctx,0,0,233,'#0ba2ff',.35+.18*strength);
 // crystal shell with faceted blue holographic highlights
 const shell=[[-122,-169],[-89,-199],[96,-194],[133,-154],[121,166],[94,199],[-97,193],[-136,152]];
 let g=ctx.createLinearGradient(-124,-180,130,180);g.addColorStop(0,'#daf9ff');g.addColorStop(.20,'#1677c2');g.addColorStop(.43,'#092943');g.addColorStop(.58,'#56e2ff');g.addColorStop(.76,'#0d4f91');g.addColorStop(1,'#bfefff');
 path(ctx,shell,g,'#b8f6ff',2.4);
 ctx.save();ctx.beginPath();shell.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();ctx.clip();for(const f of s.facets){ctx.globalAlpha=f.a*appear;path(ctx,f.pts,f.color,'#caffff50',.6)}ctx.globalAlpha=appear;
 // Pure cracked ice back: no logo or label.
 // Frost crawling inwards from edges.
 const fade=smooth((t-.4)/(s.burst-.7));for(let i=0;i<s.facets.length;i++){let f=s.facets[i],cx=f.pts[0][0],cy=f.pts[0][1],dist=Math.max(Math.abs(cx)/130,Math.abs(cy)/180);if(dist>1-fade*.83){ctx.globalAlpha=fade*.18;path(ctx,f.pts,'#c8f8ff','#e6ffff',1);}}ctx.globalAlpha=appear;
 // Branches of glowing fracture lines.
 for(let i=0;i<s.cracks.length;i++){let prog=clamp((t-(s.burst*.18+i*.068))/(s.burst*.7));let p=s.cracks[i];if(prog<=0)continue;let k=prog*(p.length-1),pts=p.slice(0,1+Math.floor(k));let j=Math.floor(k);if(j<p.length-1){let a=p[j],b=p[j+1];pts.push([lerp(a[0],b[0],k-j),lerp(a[1],b[1],k-j)])}ctx.save();/*v178 no shadowBlur*/line(ctx,pts,'#082c54',4);line(ctx,pts,'#b5f9ff',1.4);ctx.restore()}
 ctx.restore();
 // Small charges drifting along the shell.
 for(let i=0;i<11;i++){let a=t*1.8+i*TAU/11;let rx=153+Math.sin(t+i)*13;star(ctx,Math.cos(a)*rx,Math.sin(a)*198,2.2+strength*2.1,.35+strength*.5)}
 ctx.restore();
}
function draw(ctx,scene,t,width=W,height=H){
 const s=scene,{card,burst,duration}=s;t=clamp(t,0,duration);const dt=t-burst;
 ctx.save();ctx.scale(width/W,height/H);ctx.clearRect(0,0,W,H);
 if(!s.__bgBase){ /*v169 static ICE background+vignette / stratum, once*/
  s.__bgBase=__layer(W,H,c=>{
   if(s.background){
    let z=Math.max(W/s.background.width,H/s.background.height);
    c.drawImage(s.background,(W-s.background.width*z)/2,(H-s.background.height*z)/2,s.background.width*z,s.background.height*z);
    c.fillStyle='rgba(0,11,26,.18)';c.fillRect(0,0,W,H);
    let vignette=c.createRadialGradient(480,275,120,480,275,575);vignette.addColorStop(0,'#06142805');vignette.addColorStop(1,'#01061199');c.fillStyle=vignette;c.fillRect(0,0,W,H);
   }else stratum(c)})}
 if(s.__bgBase)ctx.drawImage(s.__bgBase,0,0,W,H);
 // A slowly coiling aurora carries the premium pull's tint.
 ctx.save();/*v178 source-over*/for(let k=0;k<5;k++){ctx.beginPath();let g=ctx.createLinearGradient(70,0,930,290);g.addColorStop(0,'#02a1ff00');g.addColorStop(.45,k%2?'#2cf0dd19':'#4d9dff29');g.addColorStop(.77,'#31bdff0c');g.addColorStop(1,'#00000000');ctx.strokeStyle=g;ctx.lineWidth=20+k*7;ctx.moveTo(-120,170+k*11);ctx.bezierCurveTo(210,20+Math.sin(t*.8+k*.5)*55,520,260+k*10,1100,30+Math.cos(t*.7+k)*40);ctx.stroke()}ctx.restore();
 // Snow at three depth layers.
 for(const p of s.snow){let x=(p.x+t*p.speed*(.7+p.z)+Math.sin(t*1.3+p.phase)*20)%W,y=(p.y+t*(10+p.z*35))%H;ctx.fillStyle=p.fill;ctx.beginPath();ctx.arc(x,y,.55+p.z*1.9,0,TAU);ctx.fill()} /*v169*/
 const intro=smooth(t/.75);
 // Thin top header and logo (subdued throughout).
 if(!s.__header)s.__header=__layer(W,80,c=>{if(s.logo)c.drawImage(s.logo,27,19,42,42);track(c,'TURF  /  ICE',82,38,16,'#c0eaff',3,'left');line(c,[[25,70],[935,70]],'#44bcea44',1)}); /*v169*/
 ctx.save();ctx.globalAlpha=intro;if(s.__header)ctx.drawImage(s.__header,0,0,W,80);ctx.restore();
 if(dt<0){
 const y=270+(1-out(t/.9))*93-8*Math.sin(t*2);let charge=smooth((t-.5)/(burst-.5));
 ctx.save();ctx.globalAlpha=intro;txt(ctx,'ICE',480,250,300,'#72c9ff11','700');ctx.restore();
 glow(ctx,480,398,216,'#3dc7ff',.23+.25*charge);
 for(let k=0;k<4;k++){ctx.save();ctx.translate(480,410);ctx.scale(1,.24);ctx.strokeStyle=`rgba(120,238,255,${.14+.30*charge})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,80+k*32+Math.sin(t*2.5+k)*5,0,TAU);ctx.stroke();ctx.restore()}
 ctx.save();let shake=Math.max(0,(charge-.52))*4;ctx.translate(Math.sin(t*57)*shake,Math.cos(t*43)*shake);pack(ctx,s,t,480,y);ctx.restore();
 // Swirling ice fragments compress into the center.
 for(let i=0;i<34;i++){let a=t*(1.1+charge*3)+i*TAU/34,rad=(170+34*Math.sin(i*4))*(1-.15*charge),x=480+Math.cos(a)*rad,y=270+Math.sin(a)*rad*.75;ctx.save();ctx.translate(x,y);ctx.rotate(a+1);path(ctx,[[0,-5],[4,7],[-4,4]],'#7de3ff96','#d2fcff88',.5);ctx.restore()}
 track(ctx,charge>.68?'ICE DETECTED':'DEEP FREEZE',480,490,21,'#c1f7ff',5);
 // growing central light before blast, no repeated strobe
 if(charge>.65)glow(ctx,480,y,163,'#d1f8ff',.32*smooth((charge-.65)/.35));
 } else {
 // Explosion. One controlled blue-white bloom, rings, and depth-sorted ice shards.
 const e=out(dt/.75);
 glow(ctx,480,267,360,'#2ba8fb',Math.max(0,.63-dt*.18));
 let pulse=Math.exp(-dt*5);glow(ctx,480,267,400,'#e6fbff',pulse*.85);
 if(card.rarity==='Signature'||card.rarity==='Obsidian'){
   let p=clamp(1-dt/1.8);ctx.save();ctx.translate(480,267);ctx.rotate(dt*.14);ctx.globalAlpha=p*.55;
   for(let i=0;i<14;i++){let a=i*TAU/14;ctx.save();ctx.rotate(a);let g=ctx.createLinearGradient(0,0,425,0);g.addColorStop(0,'#f1ffff');g.addColorStop(.26,s.tint[1]+'99');g.addColorStop(1,'#79eaff00');path(ctx,[[0,0],[435,(-2-i%4)*2],[360,3+i%3]],g);ctx.restore()}
   ctx.restore();
 }
 for(let k=0;k<3;k++){let q=dt-k*.12;if(q<0||q>1.6)continue;ctx.save();ctx.translate(480,270);ctx.scale(1,.62);ctx.beginPath();ctx.arc(0,0,40+q*(400+40*k),0,TAU);ctx.lineWidth=8*(1-q/1.6)+1;ctx.strokeStyle=`rgba(121,234,255,${(1-q/1.6)*.62})`;ctx.stroke();ctx.restore()}
 for(const p of s.shards){let q=dt-p.delay;if(q<0||q>3)continue;let d=p.speed*q,px=480+Math.cos(p.a)*d,py=267+Math.sin(p.a)*d*.77+q*q*32,sz=p.len*(1+.12*q)*p.depth;ctx.save();ctx.translate(px,py);ctx.rotate(p.a+p.spin*q);ctx.globalAlpha=clamp(1-q/3);let g=ctx.createLinearGradient(0,-sz,sz*.6,sz*.7);g.addColorStop(0,'#e9ffff');g.addColorStop(.35,p.blue>.7?'#85a1ff':'#50d3ff');g.addColorStop(1,'#126bad');path(ctx,[[0,-sz],[sz*p.ratio,sz*.55],[-sz*.48,sz*.33]],g,'#c6f6ffbb',.7);ctx.restore()}
 // Hero-card emerges in a pseudo-3D Y turn, then docks on the right.
 let enter=out(dt/1.0),move=smooth((dt-1.05)/.91),cx=lerp(480,665,move),cy=lerp(266,277,move),sc=lerp(.14,1,enter);
 let h=386*sc,w=h*720/1040,turn=Math.max(.08,Math.abs(Math.cos((1-enter)*Math.PI*.48))),tilt=(1-enter)*-.15+Math.sin(dt*2.2)*.014*(1-move);
 glow(ctx,cx,cy,210,s.tint[1],.25+.24*enter);
 ctx.save();ctx.translate(cx,cy);ctx.rotate(tilt);ctx.scale(turn,1);ctx.globalAlpha=enter;
 /*v164 no card outline*/
 if(!s.__heroImg){const im=s.image;if(!im||!im.height||im.height<=850)s.__heroImg=im;else{const c=document.createElement('canvas');c.height=850;c.width=Math.round(850*im.width/im.height);const g=c.getContext('2d');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high'}catch(e){}g.drawImage(im,0,0,c.width,c.height);s.__heroImg=c}} /*v178*/
 ctx.drawImage(s.__heroImg,-w/2,-h/2,w,h);
 ctx.save();ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,10);ctx.clip();let q=((dt-.6)%2.7)/2.7,xx=-w+q*(w*3);let sheen=ctx.createLinearGradient(xx-60,-h/2,xx+115,h/2);sheen.addColorStop(0,'#ffffff00');sheen.addColorStop(.40,'#ffffff00');sheen.addColorStop(.52,'#d7fbff66');sheen.addColorStop(.63,'#ffffff00');sheen.addColorStop(1,'#ffffff00');ctx.fillStyle=sheen;ctx.fillRect(-w/2,-h/2,w,h);ctx.restore();
 ctx.restore();
 let show=smooth((dt-1.4)/.75);
 if(show>0){ctx.save();ctx.globalAlpha=show;let x=70-(1-show)*28; /*v169 panel layer*/
 if(s.__shadow)ctx.drawImage(s.__shadow,0,0,W,H);
 if(s.__panel)ctx.drawImage(s.__panel,x-70,0,W,H);
 let rating=Math.round(lerp(Math.max(65,card.overall-24),card.overall,out((dt-1.7)/.9)));txt(ctx,String(rating),x,351,118,s.tint[0],'700','left');
 if(card.rarity==='Signature'){let sign=out((dt-2.3)/1.55);ctx.save();ctx.beginPath();ctx.rect(x-7,428,Math.max(0,366*sign),60);ctx.clip();/*v178*/if(s.signature){ctx.drawImage(s.signature,x-4,430,360,63)}else{ctx.font='italic 44px cursive';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#e8feff';ctx.fillText('The Icebreaker',x,456);}ctx.restore();if(sign>0&&sign<1)star(ctx,x+366*sign,457,5,1)}
 ctx.restore();}
 // Slow hero shimmer, with stronger chase-tier details.
 if(dt>1){for(let i=0;i<10;i++){let a=i*2.399+t*.25;let rad=142+18*Math.sin(i*3);let px=cx+Math.cos(a)*rad,py=cy+Math.sin(a)*rad*1.22;star(ctx,px,py,2+3*Math.pow(Math.sin(t*1.8+i)*.5+.5,4),.28+.45*Math.pow(Math.sin(t*2+i)*.5+.5,3))}}
 // A single fast fade away from burst followed by the readable hero hold.
 if(dt<.5){ctx.save();ctx.fillStyle=`rgba(152,232,255,${Math.max(0,.19*(1-dt/.5))})`;ctx.fillRect(0,0,W,H);ctx.restore();}
 }
 globalThis.TurfPackPolish?.promoTitle(ctx,"ICE",t);
 ctx.restore();
}
function play({canvas,card,image,logo,background,signature,onComplete=()=>{},reducedMotion=false}){
 const ctx=canvas.getContext('2d'),scene=createScene({card,image,logo,background,signature});let raf=0,finished=false,start=performance.now();
 function end(){if(finished)return;finished=true;cancelAnimationFrame(raf);draw(ctx,scene,scene.duration,canvas.width,canvas.height);onComplete(card)}
 if(reducedMotion){end();return {skip:end,cancel:()=>{}}}
 function tick(now){let t=(now-start)/1000;draw(ctx,scene,t,canvas.width,canvas.height);if(t>=scene.duration)end();else raf=requestAnimationFrame(tick)}raf=requestAnimationFrame(tick);
 return {skip:end,cancel:()=>{if(!finished){finished=true;cancelAnimationFrame(raf)}}};
}
return {createScene,draw,play,timing,W,H};
});



/* Chat 7 rarity cinematics, promo-rarity/rarity-reveal.js verbatim */
/* TURF regular rarity cinematics — visual-only; ICE remains independent. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TurfRarityRevealPerf=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=960,H=540,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>(t=clamp(t),t*t*(3-2*t)),out=t=>1-Math.pow(1-clamp(t),3);
function random(seed){return()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)}
function path(ctx,pts,fill,stroke,lw=1){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function line(ctx,pts,color,w=1){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}
function rect(ctx,x,y,w,h,r,fill,stroke,lw=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
const __glowSprites={}; /*v169 cached glow sprite, same gradient*/
function glow(ctx,x,y,r,c,alpha=1){if(alpha<=.005||r<=0)return;let sp=__glowSprites[c];if(!sp){if(typeof document==='undefined')return;sp=document.createElement('canvas');sp.width=sp.height=256;let g=sp.getContext('2d'),gr=g.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);__glowSprites[c]=sp}ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(sp,x-r,y-r,r*2,r*2);ctx.restore()}
function __layer(w,h,fn,sc=2){if(typeof document==='undefined')return null;let c=document.createElement('canvas');c.width=w*sc;c.height=h*sc;let g=c.getContext('2d');g.scale(sc,sc);fn(g);return c} /*v176 2x static layers*/ /*v169 pre-rendered static layer*/
function txt(ctx,s,x,y,size,fill,weight='700',align='center',font='Bebas Neue, sans-serif'){ctx.font=weight+' '+size+'px '+font;ctx.fillStyle=fill;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)}
const __trackW={}; /*v169 measureText cache: stats phase was ~77/frame*/
function track(ctx,s,x,y,size,fill,spacing=3,align='center'){ctx.font='600 '+size+'px Barlow Condensed, sans-serif';ctx.textBaseline='middle';let __k=size+'|'+s,widths=__trackW[__k];if(!widths){widths=[...s].map(c=>ctx.measureText(c).width);__trackW[__k]=widths}let total=widths.reduce((a,b)=>a+b,0)+spacing*(s.length-1);let p=align==='center'?x-total/2:x;ctx.fillStyle=fill;ctx.textAlign='left';[...s].forEach((c,i)=>{ctx.fillText(c,p,y);p+=widths[i]+spacing})}
const starCache=new Map();
function star(ctx,x,y,r,alpha=1){if(alpha<=.005||r<=0)return;let k=Math.max(.5,Math.round(r*2)/2),sp=starCache.get(k);if(!sp){let m=Math.ceil(k+18);sp=__layer(m*2,m*2,c=>{c.shadowColor='#53dbff';c.shadowBlur=10;line(c,[[m-k,m],[m+k,m]],'#eaffff',1.3);line(c,[[m,m-k],[m,m+k]],'#eaffff',1.3)});if(!sp)return;if(starCache.size>=96)starCache.delete(starCache.keys().next().value);starCache.set(k,sp)}ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(sp,x-sp.width/2,y-sp.height/2);ctx.restore()}
const themes={
 common:{name:'Common',light:'#efeff4',accent:'#9ca9b9',dark:'#202a38',effect:'steel',intro:'METALLIC REVEAL',burst:.95,duration:3.8,power:1},
 uncommon:{name:'Uncommon',light:'#b9ff9b',accent:'#38dc75',dark:'#093a2c',effect:'surge',intro:'EMERALD SURGE',burst:1.4,duration:4.5,power:2},
 rare:{name:'Rare',light:'#afe9ff',accent:'#25a8ff',dark:'#092b60',effect:'lightning',intro:'VOLTAGE RISING',burst:1.8,duration:5.1,power:3},
 epic:{name:'Epic',light:'#e7caff',accent:'#a253f8',dark:'#35165e',effect:'portal',intro:'DIMENSIONAL GATE',burst:3.0,duration:6.8,power:4},
 legendary:{name:'Legendary',light:'#fff1b8',accent:'#ffba3f',dark:'#603717',effect:'gold',intro:'LEGENDARY ENTRANCE',burst:4.0,duration:8.2,power:5},
 obsidian:{name:'Obsidian',light:'#e9c7ff',accent:'#9745dc',dark:'#170e28',effect:'obsidian',intro:'OBSIDIAN ANOMALY',burst:5.0,duration:10.1,power:6},
 signature:{name:'Signature',light:'#fff9df',accent:'#f8d27a',dark:'#4a291b',effect:'signature',intro:'SIGNATURE EVENT',burst:5.6,duration:12.2,power:7}
};
function buildPanel(s){ /*v169 static stats-panel text, rendered once*/
 const p=s.theme,card=s.card,x=62;
 s.__shadow=__layer(W,H,c=>{let sh=c.createRadialGradient(205,277,115,205,277,395);
  sh.addColorStop(0,'#010713f2');sh.addColorStop(.6,'#010713d0');
  sh.addColorStop(1,'#01071300');c.fillStyle=sh;c.fillRect(0,0,W,H)});
 s.__panel=__layer(W,H,c=>{
  track(c,String(card.set||'TURF COLLECTION').toUpperCase(),x,105,16,p.light,2.7,'left');
  const tg=c.createLinearGradient(x,121,x+330,175);
  tg.addColorStop(0,p.light);tg.addColorStop(.6,'#ffffff');tg.addColorStop(1,p.accent);
  txt(c,p.name.toUpperCase(),x,145,57,tg,'700','left');
  line(c,[[x,182],[x+376,182]],p.accent+'aa',1.5);
  let label=String(card.name).toUpperCase();
  txt(c,label,x,207,label.length>18?32:39,'#edf7ff','700','left');
  if(s.hasRating){track(c,'TR',x+112,264,24,p.light,3,'left');
   track(c,'TRIALS RATING',x+112,286,13,'#9eb6ca',1.3,'left')}});
 const y0=s.hasRating?324:256,colW=184;
 s.__statLabels=s.statList.map(([k],i)=>__layer(colW,26,c=>{
  track(c,k.toUpperCase(),0,9,16,'#b3c8d8',1.1,'left');
  rect(c,0,22,colW,4,2,'#22334a')}));
 s.__statY0=y0;
}
function createScene({card,image,logo,background,autograph}){
 if(!card||!image)throw Error('Selected card and decoded image required');const theme=themes[String(card.rarity).toLowerCase()];if(!theme)throw Error('Unknown rarity');
 const r=random(9891+(Number(card.number)||1)*17+theme.power*113);
 const scene={card,image,logo,background,autograph,theme,duration:theme.duration,burst:theme.burst,
  hasRating:Number.isFinite(card.overall),
  statList:Object.entries(card.stats||{}).filter(([k,v])=>Number.isFinite(v)&&v>=0&&v<=100).slice(0,8),
  dust:Array.from({length:65+theme.power*12},()=>({x:r()*W,y:r()*H,r:r(),s:8+r()*37,a:r()*TAU})),
  shards:Array.from({length:20+theme.power*13},()=>({angle:r()*TAU,speed:75+r()*330,size:3+r()*18,spin:(r()-.5)*4,delay:r()*.35,col:r()})),
  arcs:Array.from({length:14},(_,i)=>({angle:r()*TAU,r:105+r()*125,w:18+r()*120,phase:r()*TAU})),
  bolts:Array.from({length:12},()=>{let a=r()*TAU,len=180+r()*280,x=Math.cos(a)*len,y=Math.sin(a)*len;return Array.from({length:8},(_,i)=>[i/7*x+(i&&i<7?(r()-.5)*55:0),i/7*y+(i&&i<7?(r()-.5)*55:0)])})};
 buildPanel(scene); /*v169 before intro: no hitch when stats pull up*/
 return scene;
}
function arena(ctx,s,t){
 const p=s.theme;
 if(!s.__arenaBase){ /*v169 static arena base + shade, once per scene*/
  s.__arenaBase=__layer(W,H,c=>{
   if(s.background){let z=Math.max(W/s.background.width,H/s.background.height);c.drawImage(s.background,(W-s.background.width*z)/2,(H-s.background.height*z)/2,s.background.width*z,s.background.height*z)}
   else {let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#010712');g.addColorStop(.7,'#1b2b43');g.addColorStop(1,'#050912');c.fillStyle=g;c.fillRect(0,0,W,H);for(let i=-9;i<10;i++)line(c,[[480,300],[480+i*110,540]],'#537fa138',1)}
   c.fillStyle='#02081666';c.fillRect(0,0,W,H)});
  /*v178 glow+shade baked into base: one full-screen blend, was three*/
  const bc=s.__arenaBase.getContext('2d');bc.scale(2,2);
  glow(bc,480,230,450,p.accent,p.power<3?.17:.29);glow(bc,288,410,250,p.dark,.35);
  let sh=bc.createRadialGradient(480,266,130,480,266,570);
  sh.addColorStop(0,'#06112400');sh.addColorStop(1,'#020612d8');
  bc.fillStyle=sh;bc.fillRect(0,0,W,H)}
 if(s.__arenaBase)ctx.drawImage(s.__arenaBase,0,0,W,H);
 // Side spotlights sweep upward as the rarity climbs.
 for(let k=0;k<2;k++){let x=k?920:40,y=35,mid=480+Math.sin(t*.75+k)*70;ctx.save();ctx.globalAlpha=.09+p.power*.016;const beam=ctx.createLinearGradient(x,y,mid,490);beam.addColorStop(0,p.light);beam.addColorStop(1,'#ffffff00');path(ctx,[[x-22,y],[x+22,y],[mid+(k?-170:170),500],[mid+(k?50:-50),500]],beam);ctx.restore()}
 for(const q of s.dust){let x=(q.x+q.s*t*.6)%W,y=(q.y-q.s*t+H*3)%H;ctx.globalAlpha=.15+q.r*.34;ctx.fillStyle=q.r>.8?p.light:p.accent;ctx.beginPath();ctx.arc(x,y,.5+q.r*(p.power*.2+.5),0,TAU);ctx.fill()}ctx.globalAlpha=1; /*v169 no save/restore per dust*/
}
function ring(ctx,x,y,r,color,alpha=1,width=2,aspect=1){ctx.save();ctx.translate(x,y);ctx.scale(1,aspect);ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();ctx.restore()}
const __streakGrads=new Map(); /*v181 gradient cache (was per call: surge/epic/signature/legendary)*/
function streak(ctx,x,y,a,len,color,alpha,w=2){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=alpha;
 const key=color+'|'+Math.round(len/16);let g=__streakGrads.get(key);
 if(!g){g=ctx.createLinearGradient(0,0,Math.round(len/16)*16,0);g.addColorStop(0,color);g.addColorStop(1,'#ffffff00');
  if(__streakGrads.size>256)__streakGrads.clear();__streakGrads.set(key,g)}
 line(ctx,[[0,0],[len,0]],g,w);ctx.restore()}
function shell(ctx,s,t,x,y){
 const p=s.theme,q=smooth(t/s.burst),appear=out(t/.38),w=211,h=304;
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*2.9)*.032*(.25+q));ctx.scale(.86+.14*appear,.86+.14*appear);
 ctx.globalAlpha=appear;glow(ctx,0,0,217,p.accent,.2+q*.45);
 let grad=ctx.createLinearGradient(-w/2,-h/2,w/2,h/2);grad.addColorStop(0,p.light);grad.addColorStop(.11,p.dark);grad.addColorStop(.38,'#050b18');grad.addColorStop(.62,p.dark);grad.addColorStop(.87,p.accent);grad.addColorStop(1,p.light);
 rect(ctx,-w/2,-h/2,w,h,15,grad,p.light,2);rect(ctx,-w/2+8,-h/2+8,w-16,h-16,10,'#07111f',p.accent,1.2);
 // Clean unbranded concealed card: no symbol or logo in the center.
 ctx.save();ctx.beginPath();ctx.roundRect(-w/2+12,-h/2+12,w-24,h-24,8);ctx.clip();
 for(let j=0;j<9;j++){let y=-h/2+16+j*41;path(ctx,[[-112,y],[-60,y-15],[112,y-50],[112,y-42],[-60,y-5]],p.dark+'99')}
 let stripe=ctx.createLinearGradient(-w/2,-h/2,w/2,h/2);stripe.addColorStop(0,'#ffffff00');stripe.addColorStop(.5,p.accent+'51');stripe.addColorStop(1,'#ffffff00');ctx.fillStyle=stripe;ctx.fillRect(-w/2,-h/2,w,h);

 // Animated edge sheen only; no emblem, name, or text on the concealed face.

 let a=(t*1.2)%1;ctx.fillStyle=p.light;ctx.globalAlpha=.6;ctx.fillRect(-w/2+18,-h/2+13,Math.max(1,(w-36)*a),2);ctx.restore();
 ctx.restore();
}
// Faceted, rotating purple crystal: independently lit faces, dark core and edges.
/*v181 gem prerendered once (static shape; rot/size/alpha vary).
   Was: 98 fresh gradients + 588 paths + 98 glow/star per frame in
   obsidian post-burst. Sprite at 4x unit size, same facets/glow/star.*/
let __gemSprite=null;
function gem(ctx,x,y,size,rot,opacity=1,hot=.5){
 if(!__gemSprite){const U=64,S=2; /*v181 384px source: 768px downscale x98/frame cost more than it saved*/__gemSprite=__layer(U*3*S,U*3*S,c=>{
  c.translate(U*1.5*S,U*1.5*S);c.scale(S,S);
  const w=U*.49,h=U,top=[0,-h],b=[w*.85,-h*.28],cc=[w*.73,h*.53],bottom=[0,h],d=[-w*.83,h*.35],e=[-w,-h*.4],mid=[w*.11,-h*.04];
  const g=c.createLinearGradient(-w,-h,w,h);g.addColorStop(0,'#251049');g.addColorStop(.48,'#7e24d6');g.addColorStop(1,'#10091c');
  path(c,[top,b,cc,bottom,d,e],g,'#d7a1ff',1.1);
  path(c,[top,e,mid],'#d99aff','#7c37af',.65);path(c,[top,mid,b],'#6b28b7','#c486ff',.7);
  path(c,[e,d,bottom,mid],'#23103d','#a25bda',.8);
  path(c,[mid,b,cc,bottom],'#5d1593','#cd8aff',.8);
  path(c,[mid,cc,bottom],'#a34fea','#e6b3ff',.65);
  path(c,[top,mid,bottom],null,'#f1d5ff',.8);
  glow(c,0,-h*.45,U*.8,'#a54dff',.6*.24);star(c,top[0],top[1],3+U*.06,.6*.75);});}
 if(!__gemSprite)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=opacity;
 const k=size/64;try{ctx.imageSmoothingQuality='low'}catch(e){}ctx.drawImage(__gemSprite,-96*k,-96*k,192*k,192*k);ctx.restore();
}
function comet(ctx,u,cy){
 if(u<=0||u>=1.12)return;
 // A blazing comet enters at top left, curls over the card and dives into it.
 const point=v=>{v=clamp(v);return [lerp(-125,480,v),lerp(94,cy,v)-Math.sin(v*Math.PI)*117]};
 const [x,y]=point(u),amp=smooth(u/.13);ctx.save();/*v178 source-over*/
 for(let j=16;j>=1;j--){let f=j/16, /*v178*/v=u-f*.37;if(v<0)continue;let [px,py]=point(v),k=(1-f)*amp;glow(ctx,px,py,13+24*k,['#8d66ff','#ffab38','#fff4aa'][j%3],k*.7);let [nx,ny]=point(v+.016);line(ctx,[[px,py],[nx,ny]],'#ffd76e',Math.max(.7,10*k));}
 for(let j=0;j<18;j++){let v=u-j*.014;if(v<0)continue;let [px,py]=point(v),dy=Math.sin(j*4.23+u*29)*j*1.5;star(ctx,px,py+dy,Math.max(1,3-j*.13),amp*(1-j/18))}
 glow(ctx,x,y,72,'#f3c76b',.83*amp);glow(ctx,x,y,26,'#fff5bc',amp);ctx.fillStyle='#fff9dc';ctx.beginPath();ctx.arc(x,y,6+8*amp,0,TAU);ctx.fill();star(ctx,x,y,22,amp);ctx.restore();
}
function relicRift(ctx,s,t,cy){
 const q=smooth(t/s.burst),a=out((t-.42)/.75),hold=smooth((t-s.burst+.85)/.65);
 if(a<=0)return;ctx.save();ctx.translate(480,cy);/*v178 source-over*/
 for(let i=0;i<3;i++){let r=125+i*35+hold*45;ctx.save();ctx.rotate(t*(i%2?-.6:.82)+i);ctx.globalAlpha=a*(.26+hold*.32);/*v178*/ctx.strokeStyle=['#d6a8fc','#7844df','#a94afd'][i];ctx.lineWidth=2+i*2;ctx.beginPath();ctx.ellipse(0,0,r,r*1.14,0,.18,Math.PI*1.82);ctx.stroke();ctx.restore()}
 for(let i=0;i<28;i++){let angle=i*TAU/28+t*.33,rr=179+Math.sin(i*2.3+t*2.7)*30,px=Math.cos(angle)*rr,py=Math.sin(angle)*rr*.88;streak(ctx,px,py,angle+Math.PI*.5,12+hold*42,'#e7baff',a*(.31+hold*.4),1.3)}
 // the dimensional tear fractures outwards as it opens.
 for(let i=0;i<7;i++){let phase=clamp((t-.9-i*.12)/.42);if(!phase)continue;ctx.save();ctx.rotate(i*TAU/7+.3);ctx.globalAlpha=phase*(.26+hold*.62);line(ctx,[[109,0],[142,-9],[155,10],[190,-18],[222,3]],'#d8b7ff',2.3);ctx.restore()}
 ctx.restore();
}
function gildedGate(ctx,s,t,cy){
 const a=out((t-.25)/.9),open=smooth((t-1.15)/1.25),final=out((t-s.burst+.9)/.7);
 for(const side of [-1,1]){let x=480+side*(82+open*214),y=cy;ctx.save();ctx.translate(x,y);ctx.scale(side,1);ctx.globalAlpha=a*(1-.22*final);let g=ctx.createLinearGradient(-30,0,22,0);g.addColorStop(0,'#301a0b');g.addColorStop(.3,'#aa6b21');g.addColorStop(.55,'#fff2a3');g.addColorStop(.61,'#a76b26');g.addColorStop(1,'#37200e');
 path(ctx,[[-22,-190],[20,-165],[18,155],[-22,190],[-38,143],[-38,-142]],g,'#ffdb87',1.4);line(ctx,[[-18,-146],[-18,146]],'#fff0b5',2);
 for(let j=0;j<7;j++)path(ctx,[[-27,-128+j*42],[9,-116+j*42],[9,-105+j*42],[-27,-117+j*42]],'#6a3d18','#f6ca6c',.8);
 ctx.restore()}
 for(let i=0;i<7;i++){let px=155+i*108,yy=460,alpha=clamp((t-.55-i*.12)/.35)*(.24+.38*final);ctx.save();ctx.globalAlpha=alpha;let g=ctx.createLinearGradient(px,yy,480,30);g.addColorStop(0,'#ffcf76');g.addColorStop(1,'#ffffff00');path(ctx,[[px-9,yy],[px+9,yy],[480+(px-480)*.35+53,52],[480+(px-480)*.35-53,52]],g);ctx.restore()}
}
function crystalOrbit(ctx,s,t,cy,front){
 const hold=smooth((t-s.burst+1.2)/1.1);
 for(let i=0;i<13;i++){let appear=out((t-.3-i*.085)/.6);if(!appear)continue;let a=i*TAU/13-t*.72,depth=Math.sin(a),isFront=depth>0;if(isFront!==front)continue;
 let rx=190+hold*28, x=480+Math.cos(a)*rx, y=cy+depth*103+(1-appear)*165,sz=(32+((i*13)%26))*(.85+depth*.2)*appear;
 gem(ctx,x,y,sz,a*.38+i*.75,appear*(.82+depth*.15),.45+hold*.5);
 }
 // massive foreground crystal clusters frame the scene.
 if(front){for(let i=0;i<4;i++){let a=out((t-.64-i*.22)/.75);if(!a)continue;gem(ctx,90+i*55,454+(1-a)*110,56-i*6,-.48+i*.16,a*.9,hold);gem(ctx,870-i*55,454+(1-a)*110,56-i*6,.48-i*.16,a*.9,hold)}}
}
function introEffects(ctx,s,t,cy){
 const p=s.theme,q=smooth(t/s.burst);
 glow(ctx,480,414,225,p.accent,.15+.42*q);ring(ctx,480,414,75+58*q,p.accent,.42+.4*q,2,.27);
 if(p.effect==='steel'){
  for(let i=0;i<5;i++){let y=140+i*61,x=480+(i%2?-1:1)*(160+q*27);streak(ctx,x,y,i%2?Math.PI:0,180,p.light,.3+.4*q,3)}
 }else if(p.effect==='surge'){
  for(let i=0;i<5;i++){ring(ctx,480,410,77+i*33+Math.sin(t*3+i)*10,p.accent,.18+q*.15,2,.25)}
  for(let i=0;i<22;i++){let a=t*2+i*TAU/22,x=480+Math.cos(a)*(150+20*Math.sin(i)),y=330+Math.sin(a)*105;streak(ctx,x,y,-Math.PI/2,25+q*42,p.light,.65*q,2)}
 }else if(p.effect==='lightning'){
  for(let i=0;i<5;i++){let phase=(t*2.7+i*.24)%1;if(phase>.58){ctx.save();ctx.translate(480,cy);ctx.globalAlpha=q*(1-phase)*1.6;/*v178*/line(ctx,s.bolts[i],p.light,2.5);ctx.restore()}}
  ring(ctx,480,cy,160+15*Math.sin(t*4),p.accent,q*.48,3);
 }else if(p.effect==='portal'){
  for(let j=0;j<4;j++){ctx.save();ctx.translate(480,cy);ctx.rotate(t*(j%2?-.85:1.1)+j);ctx.strokeStyle=j%2?p.accent:p.light;ctx.globalAlpha=.3+.44*q;ctx.lineWidth=2+j;ctx.beginPath();ctx.ellipse(0,0,134+j*17,146+j*13,0,j*.5,j*.5+Math.PI*1.58);ctx.stroke();ctx.restore()}
  glow(ctx,480,cy,205,p.accent,.35*q);relicRift(ctx,s,t,cy);
 }else if(p.effect==='gold'){
  gildedGate(ctx,s,t,cy);
  for(let i=0;i<7;i++){let x=80+i*132,yy=475-20*Math.sin(t*2+i);ctx.save();ctx.globalAlpha=.14+.18*q;let g=ctx.createLinearGradient(x,yy,x,0);g.addColorStop(0,p.accent);g.addColorStop(1,'#ffffff00');path(ctx,[[x-11,yy],[x+11,yy],[x+42,0],[x-42,0]],g);ctx.restore()}
  for(let i=0;i<16;i++){let a=i*TAU/16+t*.12,x=480+Math.cos(a)*182,y=cy+Math.sin(a)*182;star(ctx,x,y,2+q*2,.4+.5*q)}
 }else if(p.effect==='obsidian'){
  crystalOrbit(ctx,s,t,cy,false);
  for(let i=0;i<3;i++)ring(ctx,480,cy,155+i*30,p.accent,q*.27,1.5);
 }else {
  for(let i=0;i<18;i++){let a=i*TAU/18+t*.28;streak(ctx,480+Math.cos(a)*136,cy+Math.sin(a)*136,a,100+q*94,['#ffe9ad','#fff9ec','#a8d4ff','#f7c4ff'][i%4],.12+q*.42,2+q*2)}
  for(let i=0;i<3;i++)ring(ctx,480,cy,162+i*25,['#efd39c','#d9ebff','#eac6ff'][i],.17+q*.24,1.7);
  // A single sweeping pen stroke arcs through the light, distinct from the ICE event.
  ctx.save();ctx.translate(480,cy);ctx.strokeStyle=p.light;ctx.globalAlpha=q*.75;ctx.lineWidth=2.3;/*v178*/ctx.beginPath();let theta=-1.1+q*4.3;ctx.ellipse(0,0,185,113,-.25,-1.1,theta);ctx.stroke();ctx.restore()
 }
}
function burstEffects(ctx,s,dt){
 const p=s.theme;const pulse=Math.exp(-dt*(4.5+p.power*.12));glow(ctx,480,268,350,p.light,pulse*(.42+p.power*.055));glow(ctx,480,268,325,p.accent,Math.max(0,.56-dt*.22));
 for(let k=0;k<(p.power<3?1:3);k++){let q=dt-k*.13;if(q>=0&&q<1.35)ring(ctx,480,270,42+q*(320+k*35),p.accent,(1-q/1.35)*.54,1+4*(1-q/1.35),.74)}
 for(const a of s.shards){let u=dt-a.delay;if(u<0||u>2.2)continue;let x=480+Math.cos(a.angle)*a.speed*u,y=267+Math.sin(a.angle)*a.speed*u*.8+u*u*24;ctx.save();ctx.translate(x,y);ctx.rotate(a.angle+a.spin*u);ctx.globalAlpha=clamp(1-u/2.2);const c=p.effect==='signature'?['#f9df91','#eaf5ff','#b7caff','#f9cafe'][Math.floor(a.col*4)]:a.col>.7?p.light:p.accent;
 if(p.effect==='obsidian')gem(ctx,0,0,a.size*1.62,a.spin*u,1,.6);
 else if(p.effect==='steel'||p.effect==='lightning')line(ctx,[[0,0],[a.size*2.6,0]],c,2);
 else if(p.effect==='gold'||p.effect==='signature')star(ctx,0,0,a.size*.28,.8);
 else path(ctx,[[0,-a.size],[a.size*.55,a.size],[-a.size*.55,a.size*.75]],c);
 ctx.restore()}
}
/*v178 hero art pre-scaled once: displayed 386 logical tall = ~823 backing
  px; 850px thumb is pixel-identical at final size, no per-frame
  high-quality downscale of the original while it slides/pulls up*/
function heroImg(s){if(s.__heroImg)return s.__heroImg;const im=s.image;
 if(!im||!im.height||im.height<=850){s.__heroImg=im;return im}
 const c=document.createElement('canvas');c.height=850;c.width=Math.round(850*im.width/im.height);
 const g=c.getContext('2d');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high'}catch(e){}
 g.drawImage(im,0,0,c.width,c.height);s.__heroImg=c;return c}
function hero(ctx,s,dt,t){
 const p=s.theme,card=s.card,enter=out(dt/.8),slide=smooth((dt-.8)/.85),cx=lerp(480,683,slide),cy=lerp(265,278,slide),h=386*lerp(.12,1,enter),w=h*s.image.width/s.image.height,turn=Math.max(.12,Math.abs(Math.cos((1-enter)*Math.PI*.47)));
 glow(ctx,cx,cy,205,p.accent,.18+.28*enter);ctx.save();ctx.translate(cx,cy);ctx.rotate((1-enter)*-.12);ctx.scale(turn,1);ctx.globalAlpha=enter;ctx.drawImage(heroImg(s),-w/2,-h/2,w,h); /*v178 exact-size hero, same pixels*/
 ctx.save();ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,9);ctx.clip();let xx=-w+((dt%2.7)/2.7)*w*3,g=ctx.createLinearGradient(xx-80,-h/2,xx+95,h/2);g.addColorStop(0,'#ffffff00');g.addColorStop(.44,'#ffffff00');g.addColorStop(.52,p.light+'4d');g.addColorStop(.62,'#ffffff00');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(-w/2,-h/2,w,h);ctx.restore();ctx.restore();
 const show=smooth((dt-1.04)/.65);if(show<=0)return;
 if(!s.__panel)buildPanel(s); /*v169*/
 ctx.save();ctx.globalAlpha=show;
 if(s.__shadow)ctx.drawImage(s.__shadow,0,0,W,H);
 let x=62-(1-show)*24;
 if(s.__panel)ctx.drawImage(s.__panel,x-62,0,W,H);
 const hasRating=s.hasRating;if(hasRating){let rating=Math.round(card.overall*out((dt-1.3)/.65));txt(ctx,String(rating),x,261,88,p.light,'700','left')}
 let statList=s.statList;
 const y0=s.__statY0,cols=2,rowH=39,colW=184;for(let i=0;i<statList.length;i++){let [k,v]=statList[i],sx=x+(i%cols)*(colW+13),sy=y0+Math.floor(i/cols)*rowH,progress=out((dt-1.45-i*.065)/.73);ctx.save();ctx.globalAlpha*=progress;if(s.__statLabels&&s.__statLabels[i])ctx.drawImage(s.__statLabels[i],sx,sy-9,colW,26);txt(ctx,String(Math.round(v*progress)),sx+colW,sy,23,p.light,'700','right');rect(ctx,sx,sy+13,Math.max(1,colW*clamp(v/100)*progress),4,2,p.accent);ctx.restore()}
 if(card.rarity.toLowerCase()==='signature'){let u=out((dt-2.35)/1.3);ctx.save();ctx.globalAlpha*=u;ctx.beginPath();ctx.rect(x,477,375*u,46);ctx.clip();if(s.autograph)ctx.drawImage(s.autograph,x,478,329,44);else txt(ctx,'SIGNATURE EDITION',x,495,27,p.light,'700','left');ctx.restore()}
 ctx.restore();
}
// Premium V3 only. Lower four tiers still run their exact approved V2 path.
function haze(ctx,s,t,x,y,amount,colour){if(amount<=.015)return;
 /*v178 haze pre-rendered once (25 huge glow blends/frame -> 1)*/
 /*v181 cache per colour: obsidian alternates 2 colours per frame and
   rebuilt a 1520x520 layer twice per frame (p95 spike + GC churn)*/
 const hc=s.__hazeByColour||(s.__hazeByColour={});
 if(!hc[colour])hc[colour]=__layer(760,260,c=>{for(let i=0;i<25;i++){let q=s.dust[i],px=380+(q.x/W-.5)*570,py=130+(q.y/H-.5)*115,r=35+q.r*68;glow(c,px,py,r,colour,.09+q.r*.13)}});
 if(hc[colour]){ctx.save();ctx.globalAlpha=Math.min(1,amount);ctx.drawImage(hc[colour],x-380+Math.sin(t*.65)*14,y-130-(t*8%24),760,260);ctx.restore()}}
function floorCracks(ctx,s,t,x,y,amount,color){if(amount<=.005)return; /*v181*/
 ctx.save();ctx.translate(x,y);ctx.scale(1,.30);for(let i=0;i<10;i++){let a=i*TAU/10+.11,dist=65+s.arcs[i].r*.75;ctx.save();ctx.rotate(a);ctx.globalAlpha=amount;let points=[[0,0],[dist*.35,6],[dist*.5,-13],[dist*.71,18],[dist,-9]];/*v178*/line(ctx,points,color,2.8);line(ctx,points,'#f1d9ff',.7);ctx.restore()}ctx.restore()
}
const CRYSTAL_VERTS=(()=>{const v=[],wa=.36,levels=[[-.88,0],[-.58,wa],[.57,wa*.87],[.90,0]];
 for(let j=0;j<4;j++)for(let i=0;i<6;i++){let a=i*TAU/6;v.push([Math.cos(a)*levels[j][1],levels[j][0],Math.sin(a)*levels[j][1]])}return v})();
function crystal3d(ctx,x,y,sz,spin,tilt,alpha,heat){
 // Six-sided quartz geometry, foreshortened 3D face projection, layered reflections.
 const verts=CRYSTAL_VERTS,n=6; /*v181 unit geometry precomputed once*/
 let cr=Math.cos(spin),sr=Math.sin(spin),ct=Math.cos(tilt),st=Math.sin(tilt);
 const rotated=verts.map(([xx,yy,zz])=>{let X=xx*cr-zz*sr,Z=xx*sr+zz*cr,Y=yy*ct-Z*st;Z=yy*st+Z*ct;let f=1/(1-Z*.24);return [X*sz*f,Y*sz*f,Z]});
 const faces=[];for(let j=0;j<3;j++)for(let i=0;i<n;i++){let k=(i+1)%n,ids=[j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i];faces.push({ids,depth:ids.reduce((a,b)=>a+rotated[b][2],0)/4,i,j})}
 faces.sort((a,b)=>a.depth-b.depth);ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha;
 if(sz>=20)glow(ctx,0,0,sz*.73,'#8e32fa',heat*.22); /*v181 tiny chunks: glow invisible, skip blend*/
 /*v181 bucket faces by the 4 lit colours: 4 fills + combined edge
   stroke x2 (shared edges had alpha twice) vs 18 fill+stroke pairs.
   Depth order within a colour bucket is preserved; fills are opaque
   at full alpha so bucket order does not change the picture.*/
 const buckets={'#c99af5':[],'#8a4fc0':[],'#4a2378':[],'#1d0d33':[]},edges=[],hi=[];
 for(let f of faces){let ps=f.ids.map(i=>rotated[i]);let lit=clamp(.5+.5*Math.cos(f.i*TAU/n+spin-.8));
  buckets[lit>.72?'#c99af5':lit>.5?'#8a4fc0':lit>.28?'#4a2378':'#1d0d33'].push(ps);edges.push(ps);
  if(lit>.72)hi.push(ps)}
 for(const col in buckets){const list=buckets[col];if(!list.length)continue;
  ctx.beginPath();for(const ps of list){ctx.moveTo(ps[0][0],ps[0][1]);for(let k=1;k<4;k++)ctx.lineTo(ps[k][0],ps[k][1]);ctx.closePath()}
  ctx.fillStyle=col;ctx.fill()}
 ctx.strokeStyle='#9b6ed0';ctx.lineWidth=.65;
 for(let pass=0;pass<2;pass++){ctx.beginPath();
  for(const ps of edges){ctx.moveTo(ps[0][0],ps[0][1]);for(let k=1;k<4;k++)ctx.lineTo(ps[k][0],ps[k][1]);ctx.closePath()}
  ctx.stroke()}
 if(hi.length){ctx.save();ctx.globalAlpha=alpha*(.4+heat*.35);ctx.strokeStyle='#f6deff';ctx.lineWidth=1.45;ctx.beginPath();
  for(const ps of hi){ctx.moveTo(ps[0][0],ps[0][1]);ctx.lineTo(ps[1][0],ps[1][1]);ctx.lineTo(ps[2][0],ps[2][1])}ctx.stroke();ctx.restore()}
 ctx.restore()
}
function obsidianV3(ctx,s,t,dt,cy){
 let rise=out((t-.45)/1.3),late=smooth((t-2.4)/1.65),pre=t>s.burst-.56&&dt<0;
 const dim=dt<0? .32+smooth(t/.5)*.19+(pre?.14:0):Math.max(0,.38-dt*.19);
 if(dim>.005){ctx.fillStyle='rgba(0,0,10,'+dim+')';ctx.fillRect(0,0,W,H)} /*v181*/
 const glowLevel=dt<0?rise*(.52+.32*late):Math.max(0,.65-dt*.24);
 glow(ctx,480,420,285,'#8c28e3',glowLevel);floorCracks(ctx,s,t,480,425,glowLevel,'#a448f4');haze(ctx,s,t,480,444,glowLevel,'#552384');
 if(dt<0){
  // Tall crystals push through cracked ground in asymmetric clusters; depth-sorted orbit.
  for(let i=0;i<8;i++){let side=i<4?-1:1,j=i%4,a=out((t-.4-j*.25)/1.1),sz=(155-j*17)*a;let x=480+side*(210+j*57),yy=435-sz*.43;
   if(a>0)crystal3d(ctx,x,yy,sz,t*.22+i*.7,side*(.12+j*.14),a,.7+late*.3)}
  let pieces=[];for(let i=0;i<9;i++){let a=out((t-1.2-i*.12)/.7),ang=i*TAU/9-t*(.55+late*.4),z=Math.sin(ang);if(a>0)pieces.push({a,ang,z,i,x:480+Math.cos(ang)*(155+late*22),y:cy+z*94,sz:(66+(i%3)*17)*a*(1+z*.17)})}
  pieces.sort((a,b)=>a.z-b.z);for(let c of pieces.filter(v=>v.z<=0))crystal3d(ctx,c.x,c.y,c.sz,t*1.05+c.i,c.ang*.25,c.a*.87,.6+late*.3);
  ring(ctx,480,422,145+late*45,'#c790ff',rise*.75,2.6,.29);shell(ctx,s,t,480,cy);
  for(let c of pieces.filter(v=>v.z>0))crystal3d(ctx,c.x,c.y,c.sz,t*1.05+c.i,c.ang*.25,c.a,.6+late*.3);
  if(pre){const a=out((t-s.burst+.56)/.22);glow(ctx,480,cy,120,'#e7cdff',a*.52);for(let i=0;i<6;i++){let ang=i*TAU/6;streak(ctx,480+Math.cos(ang)*170,cy+Math.sin(ang)*170,ang+Math.PI,120,'#e8baff',a*.6,1.5)}}
 }else{
  // Individual crystal chunks carry momentum away from the impact with layered dust.
  for(let i=0;i<Math.min(28,s.shards.length);i++){let q=s.shards[i],u=dt-q.delay*.4;if(u<0||u>1.55)continue;let f=1-u/1.55,x=480+Math.cos(q.angle)*(83+q.speed*u),y=cy+Math.sin(q.angle)*(50+q.speed*u*.72)+u*u*115;crystal3d(ctx,x,y,Math.max(6,(22+q.size*1.9)*f),q.spin*u+i,q.angle*.4,f,.65)}
  haze(ctx,s,t,480,410,Math.max(0,.82-dt*.62),'#b46dff');
 }
}
function goldV3(ctx,s,t,dt,cy){
 if(dt<0){
  let phase=out((t-.35)/1.15),open=smooth((t-1.45)/1.65),charge=smooth((t-2.5)/1.35);
  glow(ctx,480,cy,290,'#ca8123',phase*.55);haze(ctx,s,t,480,450,phase*.6,'#ab6b28');
  // Giant bronze-gold vault segments separate to expose a brilliant vertical light.
  const slit=12+open*292;
  for(let side of [-1,1]){let xx=480+side*(slit+67),y=cy;ctx.save();ctx.translate(xx,y);ctx.scale(side,1);ctx.globalAlpha=phase;
   let g=ctx.createLinearGradient(-71,0,90,0);g.addColorStop(0,'#5a2c0d');g.addColorStop(.15,'#f5cc72');g.addColorStop(.24,'#553414');g.addColorStop(.49,'#b77a2d');g.addColorStop(.64,'#ffe0a2');g.addColorStop(.74,'#774419');g.addColorStop(1,'#2f1609');
   path(ctx,[[-76,-193],[46,-211],[100,-162],[100,162],[46,211],[-76,193]],g,'#ffe8ab',1.8);
   rect(ctx,-58,-158,92,316,8,'#4d2c16','#e5b759',2);
   for(let i=0;i<5;i++){let yy=-118+i*59;path(ctx,[[-49,yy],[21,yy-12],[28,yy+3],[-42,yy+15]],'#e1b065','#fff0b8',.7)}
   line(ctx,[[-76,-181],[-76,181]],'#fff5c7',4);ctx.restore()}
  glow(ctx,480,cy,80+open*150,'#ffdf89',phase*.65);gildedGate(ctx,s,t,cy);
  for(let i=0;i<15;i++){let a=i*TAU/15+t*.12;streak(ctx,480+Math.cos(a)*120,cy+Math.sin(a)*120,a,110+charge*110,'#fff0bc',charge*.45,2.2)}
  ctx.save();ctx.globalAlpha=out((t-.65)/.7);shell(ctx,s,t,480,cy);ctx.restore();
  ring(ctx,480,420,95+charge*58,'#ffe29a',phase*.8,3,.26);
 }else{haze(ctx,s,t,480,425,Math.max(0,.8-dt*.45),'#c38c3f');if(dt<1.5)ring(ctx,480,420,40+dt*440,'#ffdd80',Math.max(0,.8-dt*.55),3.2,.29)}
}
function signatureMeteor(ctx,s,u){
 if(u<=0||u>1)return;const curve=v=>{v=clamp(v);return [lerp(1100,480,v)+Math.sin(v*Math.PI)*145,lerp(75,417,v)-Math.sin(v*Math.PI)*156]};
 let [x,y]=curve(u),a=out(u/.09);ctx.save();/*v178 source-over*/
 for(let i=29;i>=1;i--){let f=i/29, /*v178*/v=u-f*.44;if(v<0)continue;let [px,py]=curve(v),[nx,ny]=curve(Math.min(1,v+.014)),op=(1-f)*a;
  glow(ctx,px,py,17+op*33,i%3===0?'#ee8348':'#ffd58a',op*.42);line(ctx,[[px,py],[nx,ny]],'#ffb957',2+op*13);line(ctx,[[px,py],[nx,ny]],'#fff6da',1+op*4);
  if(i%4===0)star(ctx,px+(i%2?-1:1)*Math.sin(i)*8,py+Math.sin(i*6+u*22)*i*.9,1+op*3,op)
 }
 glow(ctx,x,y,102,'#efae4c',a*.8);glow(ctx,x,y,45,'#fff2bf',a*.95);
 let rock=Array.from({length:9},(_,i)=>{let th=i*TAU/9+u*3,r=13+Math.sin(i*2.71)*4;return[x+Math.cos(th)*r,y+Math.sin(th)*r]});
 let g=ctx.createRadialGradient(x-5,y-3,0,x,y,18);g.addColorStop(0,'#fffdf1');g.addColorStop(.5,'#ffe198');g.addColorStop(1,'#df5d16');path(ctx,rock,g,'#fff5b9',1.8);ctx.restore();
}
function signatureV3(ctx,s,t,dt,cy){
 if(dt<0){
  // Stadium lights dim in sequence; a lone gold trace announces the rare event.
  let dim=out(t/.72),pulse=out((t-1.3)/.9),u=(t-(s.burst-2.6))/2.6;
  ctx.fillStyle='rgba(0,0,6,'+(.86*dim)+')';ctx.fillRect(0,0,W,H);
  for(let i=0;i<7;i++){let a=out((t-i*.21)/.35)*(1-out((t-1.75)/.5));glow(ctx,65+i*138,79,55,'#e3cc94',a*.32)}
  glow(ctx,480,420,220,'#81521f',pulse*.32);haze(ctx,s,t,480,446,pulse*.36,'#6f4a29');
  if(t<2.8){let a=out((t-.75)/.65)*(1-out((t-2.25)/.5));ctx.save();ctx.globalAlpha=a;shell(ctx,s,t,480,cy);ctx.restore()}
  if(u>0)signatureMeteor(ctx,s,u);
  if(u>.78)glow(ctx,480,418,160,'#ffad50',smooth((u-.78)/.22)*.62);
 }else{
  let f=Math.max(0,1-dt/2.05);
  glow(ctx,480,417,340,'#ffcc6a',Math.exp(-dt*3.8)*.87);
  if(dt<1.7){floorCracks(ctx,s,t,480,420,f,'#ffc45d');for(let i=0;i<3;i++)ring(ctx,480,418,25+dt*(330+i*37),'#fff1c1',f*.6,4-i,.28)}
  haze(ctx,s,t,480,420,f*.82,'#bd8443');
  for(let i=0;i<Math.min(55,s.shards.length);i++){let q=s.shards[i],u=dt-q.delay*.22;if(u<0||u>1.85)continue;let x=480+Math.cos(q.angle)*q.speed*u,y=418-Math.abs(Math.sin(q.angle))*q.speed*u+u*u*90;streak(ctx,x,y,q.angle,10+q.size,'#ffe099',Math.max(0,1-u/1.85),1.6)}
 }
}
function autographSweep(ctx,s,dt){
 const u=out((dt-.4)/1.28),fade=1-smooth((dt-1.7)/.58);if(u<=0||fade<=0)return;
 ctx.save();ctx.globalAlpha=fade*.92;ctx.fillStyle='#040712b5';ctx.fillRect(0,0,W,H);ctx.restore();
 ctx.save();ctx.globalAlpha=fade;ctx.beginPath();ctx.rect(45,150,870*u,245);ctx.clip();
 if(!s.__autoLayer)s.__autoLayer=__layer(W,H,c=>{ let name=String(s.card.name||'Signature'),size=s.__autoSize||155;c.font='italic '+size+'px Z003, cursive';if(!s.__autoSize){while(c.measureText(name).width>825&&size>66){size-=3;c.font='italic '+size+'px Z003, cursive'}s.__autoSize=size} /*v169*/
 c.textAlign='center';c.textBaseline='middle';const g=c.createLinearGradient(0,180,960,365);g.addColorStop(0,'#ffdfa1');g.addColorStop(.48,'#fffcee');g.addColorStop(1,'#efbd65');c.fillStyle=g;c.shadowColor='#f9ce7d';c.shadowBlur=22;c.fillText(name,480,268);c.shadowBlur=0;
 c.beginPath();c.moveTo(122,350);c.bezierCurveTo(320,390,680,313,848,352);c.strokeStyle='#e9bf77';c.lineWidth=2.5;c.stroke();});if(s.__autoLayer)ctx.drawImage(s.__autoLayer,0,0,W,H);ctx.restore();
 star(ctx,45+870*u,268,8,fade*(1-u));
}
function drawPremium(ctx,s,t){
 const p=s.theme,dt=t-s.burst,cy=267-3*Math.sin(t*2);
 if(p.effect==='gold')goldV3(ctx,s,t,dt,cy);
 else if(p.effect==='obsidian')obsidianV3(ctx,s,t,dt,cy);
 else signatureV3(ctx,s,t,dt,cy);
 if(dt<0){
  // The title is intentionally delayed past the build-up; no premature character reveal.
  const a=out((t-1.0)/.75);ctx.save();ctx.globalAlpha=a;track(ctx,p.intro,480,493,21,p.light,4.5);ctx.restore()
 }else{
  if(p.effect==='signature'){
   if(dt<2.0){let a=1-smooth(dt/2);glow(ctx,480,270,230,p.light,a*.28);autographSweep(ctx,s,dt)}
   if(dt>1.9){burstEffects(ctx,s,dt-1.9);hero(ctx,s,dt-1.9,t)}
  }else{burstEffects(ctx,s,dt);hero(ctx,s,dt,t)}
 }
}
function draw(ctx,s,t,width=W,height=H){
 t=clamp(t,0,s.duration);let dt=t-s.burst,p=s.theme;
 ctx.save();ctx.scale(width/W,height/H);arena(ctx,s,t); /*v181 no clearRect: opaque arena paints over*/
 if(!s.__header)s.__header=__layer(W,80,c=>{if(s.logo)c.drawImage(s.logo,26,19,42,42);track(c,'TURF  /  CARD REVEAL',81,40,16,'#c7d8e6',2.7,'left');line(c,[[25,71],[935,71]],p.accent+'55',1)}); /*v169*/
 if(p.power<5&&s.__header)ctx.drawImage(s.__header,0,0,W,80); /*v181 premium header once, after dim*/
 if(p.power>=5){drawPremium(ctx,s,t);if(s.__header)ctx.drawImage(s.__header,0,0,W,80);ctx.restore();return}
 if(dt<0){let y=268+(1-out(t/.7))*64-4*Math.sin(t*2.3);introEffects(ctx,s,t,y);shell(ctx,s,t,480,y);if(p.effect==='obsidian')crystalOrbit(ctx,s,t,y,true);if(p.effect==='signature'){comet(ctx,(t-(s.burst-1.8))/1.8,y);let a=out((t-.7)/1.6);for(let i=0;i<7;i++){let x=78+i*132;ctx.save();ctx.globalAlpha=a*.22;let g=ctx.createLinearGradient(x,78,480,440);g.addColorStop(0,'#fff7cc');g.addColorStop(1,'#ffffff00');path(ctx,[[x-12,78],[x+12,78],[480+100+i*3,440],[480-100+i*3,440]],g);ctx.restore()}}track(ctx,p.intro,480,493,21,p.light,4.5)}
 else{burstEffects(ctx,s,dt);if(p.power>=4){let u=dt-.06;if(u>=0&&u<1.4){for(let i=0;i<3;i++)ring(ctx,480,269,65+u*(250+i*55),p.light,Math.max(0,.38-u*.27),3,.5)}if(p.effect==='signature'&&dt<.65){glow(ctx,480,270,300,'#fff0a7',Math.exp(-dt*6)*.7);star(ctx,480,270,160*Math.exp(-dt*4),Math.exp(-dt*3))}}hero(ctx,s,dt,t)}
 ctx.restore();
}
function play({canvas,card,image,logo,background,autograph,onComplete=()=>{},reducedMotion=false}){
 const scene=createScene({card,image,logo,background,autograph}),ctx=canvas.getContext('2d');let raf=0,ended=false,start=performance.now();
 function finish(){if(ended)return;ended=true;cancelAnimationFrame(raf);draw(ctx,scene,scene.duration,canvas.width,canvas.height);onComplete(card)}
 if(reducedMotion){finish();return{skip:finish,cancel:()=>{}}}
 function tick(now){const t=(now-start)/1000;draw(ctx,scene,t,canvas.width,canvas.height);if(t>=scene.duration)finish();else raf=requestAnimationFrame(tick)}raf=requestAnimationFrame(tick);
 return{skip:finish,cancel:()=>{if(!ended){ended=true;cancelAnimationFrame(raf)}}}
}
return{themes,createScene,draw,play,W,H};
});

window.__TURF_RARITY_CINEMATIC__=window.TurfRarityRevealPerf?'perf':'missing'; /*v181*/

