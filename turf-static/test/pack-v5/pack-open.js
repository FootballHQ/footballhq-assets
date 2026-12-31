/* TURF Pack Opening — presentation only. No awards, purchases, RNG or balance writes. */
(function(root){
'use strict';
const W=960,H=540,DURATION=3.8;
const THEMES={
 rookie:{name:'Rookie',rgb:'43,180,255',accent:'#76dbff',count:2,motif:'pulse'},
 gridiron:{name:'Gridiron',rgb:'83,162,255',accent:'#a4dcff',count:3,motif:'pulse'},
 sideline:{name:'Sideline',rgb:'52,246,157',accent:'#b2ffd3',count:3,motif:'pulse'},
 touchdown:{name:'Touchdown',rgb:'255,172,40',accent:'#ffe4a0',count:4,motif:'sparks'},
 hailmary:{name:'Hail Mary',rgb:'149,105,255',accent:'#d4c3ff',count:4,motif:'lightning'},
 primetime:{name:'Primetime',rgb:'255,195,67',accent:'#fff0c4',count:5,motif:'spotlights'}
};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,t)=>a+(b-a)*t,ease=t=>1-Math.pow(1-clamp(t),3),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const rng=(n)=>{let a=Math.sin(n*127.1+311.7)*43758.5453123;return a-Math.floor(a)};
const rgba=(rgb,a)=>'rgba('+rgb+','+clamp(a)+')';
const nativeRAF=root.requestAnimationFrame?.bind(root),nativeCAF=root.cancelAnimationFrame?.bind(root);
const round=(ctx,x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)};
const glows=new Map();
function glow(ctx,x,y,r,rgb,a){if(r<=0||a<=.005)return;let sp=glows.get(rgb);if(!sp){sp=document.createElement("canvas");sp.width=sp.height=256;let c=sp.getContext("2d"),g=c.createRadialGradient(128,128,0,128,128,128); /*v177 smaller glow sprite*/g.addColorStop(0,rgba(rgb,1));g.addColorStop(.34,rgba(rgb,.38));g.addColorStop(1,rgba(rgb,0));c.fillStyle=g;c.fillRect(0,0,256,256);glows.set(rgb,sp)}ctx.save();ctx.globalAlpha*=clamp(a);ctx.drawImage(sp,x-r,y-r,r*2,r*2);ctx.restore()}
function seam(ctx,w,h){ctx.moveTo(-w/2,-h/2+h*.115);for(let i=1;i<=16;i++)ctx.lineTo(-w/2+w*i/16,-h/2+h*(.115+(rng(i+10)-.5)*.035));}
function foil(ctx,img,x,y,w,h,rotation,part,alpha,sheen,accent){
 if(alpha<=.005)return;ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.globalAlpha=clamp(alpha);
 ctx.beginPath();
 if(part==='top'){ctx.moveTo(-w/2,-h/2);ctx.lineTo(w/2,-h/2);ctx.lineTo(w/2,-h/2+h*(.115+(rng(26)-.5)*.035));for(let i=15;i>=0;i--)ctx.lineTo(-w/2+w*i/16,-h/2+h*(.115+(i===0?0:(rng(i+10)-.5)*.035)));ctx.closePath()}
 else if(part==='bottom'){seam(ctx,w,h);ctx.lineTo(w/2,h/2);ctx.lineTo(-w/2,h/2);ctx.closePath()}
 else{ctx.rect(-w/2,-h/2,w,h)}
 ctx.clip();
 if(img)ctx.drawImage(img,-w/2,-h/2,w,h);else{ctx.fillStyle='#162d43';ctx.fillRect(-w/2,-h/2,w,h)}
 if(sheen>0){let g=ctx.createLinearGradient(-w/2,-h/2,w/2,h/2);g.addColorStop(0,'transparent');g.addColorStop(clamp(.43+sheen*.15), 'rgba(255,255,255,0)');g.addColorStop(clamp(.51+sheen*.15),'rgba(255,255,255,.25)');g.addColorStop(clamp(.6+sheen*.15),'transparent');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(-w/2,-h/2,w,h)}
 ctx.restore();
}
function cardRaw(ctx,x,y,w,h,r,alpha,premium=false){
 ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.globalAlpha=clamp(alpha);
 if(premium){glow(ctx,0,0,Math.max(w,h)*.77,'255,198,100',.16);ctx.shadowColor='#f6cc76';ctx.shadowBlur=15}
 let g=ctx.createLinearGradient(-w/2,-h/2,w/2,h/2);g.addColorStop(0,'#466477');g.addColorStop(.18,'#0b2032');g.addColorStop(.50,'#213e51');g.addColorStop(.75,'#091622');g.addColorStop(1,'#64869b');
 round(ctx,-w/2,-h/2,w,h,7);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=premium?'#e7c986':'#8bb7ca';ctx.lineWidth=premium?1.8:1.4;ctx.stroke();ctx.shadowBlur=0;
 round(ctx,-w/2+6,-h/2+6,w-12,h-12,4);ctx.strokeStyle='#213c51';ctx.lineWidth=2;ctx.stroke();
 ctx.clip();ctx.strokeStyle='rgba(95,154,185,.17)';ctx.lineWidth=1;for(let k=-4;k<5;k++){ctx.beginPath();ctx.moveTo(k*w/4,-h/2);ctx.lineTo(k*w/4+w,h/2);ctx.stroke()}
 ctx.restore();
}
const backs=new Map();
function card(ctx,x,y,w,h,r,alpha,premium=false){if(alpha<=.005)return;let sp=backs.get(premium);if(!sp){sp=document.createElement("canvas");sp.width=sp.height=896;cardRaw(sp.getContext("2d"),448,448,368,532,0,1,premium); /*v176 2x back sprite*/backs.set(premium,sp)}ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.globalAlpha=clamp(alpha);let sx=w/368,sy=h/532;ctx.drawImage(sp,-448*sx,-448*sy,896*sx,896*sy);ctx.restore()}
function bolt(ctx,x1,y1,x2,y2,seed,accent,a){
 ctx.save();ctx.globalAlpha=clamp(a);ctx.strokeStyle=accent;ctx.lineWidth=2;let x=x1,y=y1;ctx.beginPath();ctx.moveTo(x,y);for(let k=1;k<8;k++){x=lerp(x1,x2,k/8)+(rng(seed+k)-.5)*38;y=lerp(y1,y2,k/8)+(rng(seed+k+90)-.5)*30;ctx.lineTo(x,y)}ctx.lineTo(x2,y2);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=.7;ctx.stroke();ctx.restore()
}
/*v178 opening background composite cached once (arena+dark+vignette was
  3 full-screen 2048px blends every frame -- halfway tear freeze)*/
const _bgs=new WeakMap();let _bgNone=null;
function bgLayer(arena){const key=arena||null;let hit=key?_bgs.get(key):_bgNone;if(hit)return hit;
 const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('2d');g.scale(2,2);
 g.fillStyle='#03080f';g.fillRect(0,0,W,H);
 if(arena)g.drawImage(arena,0,0,W,H);
 g.fillStyle='rgba(0,4,12,.37)';g.fillRect(0,0,W,H);
 const v=g.createRadialGradient(480,260,155,480,260,565);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.77)');
 g.fillStyle=v;g.fillRect(0,0,W,H);
 if(key)_bgs.set(key,c);else _bgNone=c;return c}
/*v178 pack art pre-scaled once to displayed backing size (244 logical =
  ~520 backing px; source 720) with high smoothing: same displayed pixels,
  no per-frame high-quality downscale of the original inside a clip*/
const _packScaled=new WeakMap();
function packImg(img){if(!img||!img.width)return img;let hit=_packScaled.get(img);if(hit)return hit;
 if(img.width<=560){_packScaled.set(img,img);return img}
 const c=document.createElement('canvas');c.width=560;c.height=Math.round(560*img.height/img.width);
 const g=c.getContext('2d');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high'}catch(e){}
 g.drawImage(img,0,0,c.width,c.height);_packScaled.set(img,c);return c}
let _vig=null;function vignette(ctx){if(!_vig){_vig=ctx.createRadialGradient(480,260,155,480,260,565);_vig.addColorStop(0,'rgba(0,0,0,0)');_vig.addColorStop(1,'rgba(0,0,0,.77)')}return _vig}
function render(ctx,time,{theme='rookie',pack,arena,count,premiumSlots=[],lowQuality=false}={}){
 const t=clamp(time,0,DURATION),m=THEMES[theme]||THEMES.rookie,n=clamp(Math.floor(count??m.count),1,7),rgb=m.rgb;
 ctx.save();ctx.setTransform(ctx.canvas.width/W,0,0,ctx.canvas.height/H,0,0);
 const entry=ease(t/.65),charge=smooth((t-.55)/1.12),tear=clamp((t-1.65)/.42),burst=clamp((t-2.07)/.48),out=ease((t-2.2)/1.2),settle=smooth((t-2.5)/1.15);
 ctx.fillStyle='#03080f';ctx.fillRect(0,0,W,H);
 ctx.globalAlpha=.30+.70*entry;ctx.drawImage(bgLayer(arena),0,0,W,H);ctx.globalAlpha=1; /*v178 one cached blend*/
 // Diffuse stadium lighting, floor halo and controlled beams.
 glow(ctx,480,280,270,rgb,.13+.22*charge);if(!lowQuality)glow(ctx,480,425,240,rgb,.12+.22*burst); /*v178 shed big glow when slow*/
 if(m.motif==='spotlights'||m.motif==='sparks'){ctx.save();/*v178 source-over: screen blends force slow raster path*/for(let i=0;i<4;i++){const ox=i<2?110+i*80:850-(i-2)*80,tx=480+Math.sin(t*.7+i*1.8)*140;const g=ctx.createLinearGradient(ox,55,tx,430);g.addColorStop(0,rgba(rgb,.13*entry));g.addColorStop(1,rgba(rgb,0));ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(ox,55);ctx.lineTo(tx-85,450);ctx.lineTo(tx+85,450);ctx.closePath();ctx.fill()}ctx.restore()}
 // floor vignette is in bgLayer (v178)
 ctx.save();/*v178 source-over: screen blends force slow raster path*/
 for(let i=0;i<(lowQuality?14:30);i++){const ph=(rng(i+8)+t*(.065+rng(i+80)*.07))%1,x=100+rng(i+33)*760+Math.sin(t+i)*10,y=470-ph*390,sz=.5+rng(i)*1.8;ctx.fillStyle=rgba(rgb,(.2+.5*charge)*(1-ph)*entry);ctx.fillRect(x,y,sz,sz)}
 ctx.restore();
 const w=244*(.83+.17*entry+.022*Math.sin(t*8)*charge),h=w*1040/720;
 const bob=Math.sin(t*3.1)*4,rot=(1-entry)*-.12+Math.sin(t*3.6)*.016*charge+Math.sin(t*100)*.009*tear*(1-burst),px=480+Math.sin(t*62)*2.6*tear*(1-burst),py=270+(1-entry)*75+bob+out*112;
 const seamY=py-h/2+h*.115;
 if(t<2.34){
  ctx.save();/*v178 source-over: screen blends force slow raster path*/
  const a=charge*(1-burst);glow(ctx,px,py,190,rgb,.33*a);
  ctx.strokeStyle=rgba(rgb,.6*a);ctx.lineWidth=1.4;for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(480,410,100+k*33+Math.sin(t*4+k)*10,16+k*7,0,0,Math.PI*2);ctx.stroke()}
  ctx.restore();
  if(m.motif==='lightning'&&charge>.12){for(let k=0;k<3;k++){const phase=(t*6+k*.41)%1;bolt(ctx,480+(k-1)*158,72+k*13,px+(k-1)*85,seamY+55,Math.floor(t*14)*31+k*66,m.accent,Math.pow(1-phase,4)*charge*.8)}}
 }
 // Opened body behind emerging cards. Top strips drift away after the tear travels.
 let ba=t>=2.65?0:entry*(1-smooth((t-2.18)/.42)); /*v177 pack fully gone by 2.6s, never floats behind settled cards*/
 if(t<1.65)foil(ctx,packImg(pack),px,py,w,h,rot,'full',entry,charge,m.accent);
 else{
  foil(ctx,packImg(pack),px,py,w,h,rot,'bottom',ba,charge,m.accent);
  const peel=ease((t-1.78)/.44);foil(ctx,packImg(pack),px+peel*154,py-peel*132,w,h,rot+peel*.76,'top',ba*(1-smooth((t-2.06)/.42)),0,m.accent);
  if(t<2.32){ctx.save();ctx.translate(px,py);ctx.rotate(rot);ctx.strokeStyle=rgba(rgb,1-burst);ctx.lineWidth=5;ctx.beginPath();seam(ctx,w,h);ctx.stroke();ctx.strokeStyle=rgba('255,255,255',1-burst);ctx.lineWidth=1.4;ctx.stroke();ctx.restore();glow(ctx,px-w/2+w*tear,seamY,47,rgb,.65*(1-burst))}
 }
 // A fast ripping seam before separation. No strobing.
 if(t>=1.43&&t<1.65){let sw=smooth((t-1.43)/.22);ctx.save();ctx.strokeStyle=rgba(rgb,.85);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px-w/2,seamY);ctx.lineTo(px-w/2+w*sw,seamY);ctx.stroke();glow(ctx,px-w/2+w*sw,seamY,44,rgb,.65);ctx.restore()}
 // Real foil flecks burst outward and then disappear.
 if(t>=1.69&&t<3.22){const age=t-1.69;ctx.save();/*v178 source-over: screen blends force slow raster path*/for(let i=0;i<(lowQuality?20:44);i++){let a=clamp(1-age/(.55+rng(i+4)*1.05)),ang=rng(i+100)*Math.PI*2,sp=80+rng(i+55)*300,xx=480+Math.cos(ang)*sp*age,yy=seamY+Math.sin(ang)*sp*age+75*age*age;ctx.save();ctx.translate(xx,yy);ctx.rotate(ang+age*(rng(i)*9-4));ctx.fillStyle=rgba(i%4===0?'255,255,255':rgb,a*.9);ctx.fillRect(-2,-1,3+rng(i+6)*9,1+rng(i+42)*3);ctx.restore()}ctx.restore()}
 if(t>=2.02){const q=clamp((t-2.02)/.67);ctx.save();/*v178 source-over: screen blends force slow raster path*/glow(ctx,480,229,150+q*210,rgb,(1-q)*.47);ctx.strokeStyle=rgba(rgb,(1-q)*.8);ctx.lineWidth=3*(1-q)+.6;ctx.beginPath();ctx.ellipse(480,260,35+q*420,16+q*220,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
 // Show the entire award array in a non-overlapping overview row, no rarity identity.
 if(t>2.06){const gap=16,cw=Math.min(184,(840-gap*(n-1))/n),ch=cw*1040/720,step=cw+gap;for(let i=0;i<n;i++){
  const p=ease((t-2.06-i*.052)/.93),x=480+(i-(n-1)/2)*step,y=lerp(350,255,p)-Math.sin(p*Math.PI)*68;
  const scale=.7+.3*p;card(ctx,x,y,cw*scale,ch*scale,0,smooth(p*2.8),premiumSlots[i]===true)
 }}
 // Cinematic mask
 ctx.fillStyle='#02050a';ctx.fillRect(0,0,W,20);ctx.fillRect(0,H-20,W,20);
 ctx.restore();
}
function create({canvas,raf=nativeRAF,caf=nativeCAF,clock=()=>performance.now(),audioContext,buffer,arena,quality,elapsedClock}){
 if(!canvas||!raf||!caf)throw Error('Canvas and a matched native RAF/cancel pair required');
 let active=null;
 const ctx=canvas.getContext('2d',{alpha:false});
 function end(s,reason){if(active!==s||s.ended)return;s.ended=true;active=null;if(s.id!=null)caf(s.id);if(s.watchdog!=null)clearTimeout(s.watchdog);if(s.visibility)document.removeEventListener('visibilitychange',s.visibility);if(s.audio){try{s.audio.stop()}catch{}try{s.audio.disconnect()}catch{}}try{if(reason!=='cancel'&&reason!=='render-error')render(ctx,DURATION,s.opts)}finally{s.done(reason)}}
 function play(opts,onComplete=()=>{}){if(active)end(active,'cancel');const s={opts,id:null,started:clock(),done:onComplete,ended:false,audio:null};active=s;
  // Resume audio on the initiating user gesture; do not delay frame clock on a blocked context.
  if(audioContext&&buffer&&!opts.muted&&!opts.reducedMotion){try{if(audioContext.state==='running'){s.audio=audioContext.createBufferSource();s.audio.buffer=buffer;s.audio.connect(audioContext.destination);s.audio.start()} }catch{}}
  const elapsed=elapsedClock?elapsedClock({audioContext,audioStarted:!!s.audio,now:clock}):()=>clock()-s.started;
  if(opts.reducedMotion){end(s,'reduced-motion');return}
  function tick(){if(active!==s)return;quality?.sample();let t=elapsed()/1000;try{render(ctx,t,{...opts,lowQuality:quality?.low===true})}catch{end(s,'render-error');return}if(t>=DURATION)end(s,'complete');else s.id=raf(tick)}
  s.watchdog=setTimeout(()=>end(s,'watchdog'),(DURATION+.75)*1000);if(typeof document!=='undefined'){s.visibility=()=>{if(document.hidden)end(s,'hidden')};document.addEventListener('visibilitychange',s.visibility)}tick();
 }
 return {play,skip(){if(active)end(active,'skip')},cancel(){if(active)end(active,'cancel')},get running(){return !!active}};
}
root.TurfPackOpen={THEMES,DURATION,render,create};
})(typeof window!=='undefined'?window:globalThis);
