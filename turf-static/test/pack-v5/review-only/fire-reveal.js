/* TURF FIRE v3: procedural furnace, visual-only cinematic. No reward logic. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TurfFireReveal=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=960,H=540,TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>(x=clamp(x),x*x*(3-2*x)),out=x=>1-Math.pow(1-clamp(x),3);
const themes={Rare:{burst:3.65,duration:7.9,power:.55,tint:'#ff7139',label:'EMBER IGNITION'},Epic:{burst:4.3,duration:8.7,power:.68,tint:'#ff9b3c',label:'WILDFIRE'},Legendary:{burst:5.1,duration:9.85,power:.82,tint:'#ffc44c',label:'VOLCANIC ERUPTION'},Obsidian:{burst:5.75,duration:10.7,power:.92,tint:'#ff4f38',label:'BLACK FURNACE'},Signature:{burst:6.65,duration:12.5,power:1,tint:'#ffe4a0',label:'FIRE'}};
function rnd(seed){return()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)}
function line(c,a,col,w=1){c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function rect(c,x,y,w,h,r,fill,stroke,lw=1){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
const glowCache=new Map();
function glow(c,x,y,r,color,a=1){if(r<=0||a<=.005)return;let sp=glowCache.get(color);if(!sp){sp=document.createElement('canvas');sp.width=sp.height=192;const g=sp.getContext('2d'),gr=g.createRadialGradient(96,96,0,96,96,96);gr.addColorStop(0,color);gr.addColorStop(1,'#00000000');g.fillStyle=gr;g.fillRect(0,0,192,192);glowCache.set(color,sp)}c.save();c.globalAlpha=clamp(a);c.drawImage(sp,x-r,y-r,2*r,2*r);c.restore()}
function text(c,s,x,y,size,color,align='center',font='Bebas Neue, sans-serif'){c.font='700 '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(String(s),x,y)}
const trackWidths=new Map();
function track(c,s,x,y,size,color,spacing=3,align='center'){c.font='700 '+size+'px Barlow Condensed, sans-serif';let a=[...s],w=trackWidths.get(size+"|"+s)||a.map(v=>c.measureText(v).width),tot=w.reduce((a,b)=>a+b,0)+spacing*(a.length-1);trackWidths.set(size+"|"+s,w);if(trackWidths.size>200)trackWidths.delete(trackWidths.keys().next().value);let px=align==='left'?x:x-tot/2;c.fillStyle=color;c.textBaseline='middle';c.textAlign='left';a.forEach((v,i)=>{c.fillText(v,px,y);px+=w[i]+spacing})}
function arena(c){let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#090509');g.addColorStop(.56,'#37130c');g.addColorStop(1,'#080608');c.fillStyle=g;c.fillRect(0,0,W,H)}
function createScene({card,image,logo,background,effects={}}){
 if(!card||!image)throw Error('Selected FIRE card and decoded front required');
 let theme=themes[card.rarity]||themes.Rare,r=rnd(18244+Number(card.number||1)*91);
 const embers=Array.from({length:52},()=>({x:r()*W,y:r()*H,z:r(),speed:38+r()*160,phase:r()*TAU}));
 const sparks=Array.from({length:74},()=>({x:(r()-.5)*870,a:r()*TAU,v:95+r()*440,size:.7+r()*2.9,delay:r()*.75,life:.7+r()*1.3}));
 const cracks=Array.from({length:7},(_,i)=>{let x=480+(r()-.5)*100,y=432+r()*30,ang=(i/19-.5)*Math.PI*1.05,pts=[[x,y]];for(let j=0;j<6;j++){let d=(j+1)*14+r()*34;x+=Math.sin(ang+(r()-.5)*.8)*d;y+=Math.cos(ang+(r()-.5)*.6)*(d*.38);pts.push([x,y])}return pts});
 return {card,image,logo,background,effects,theme,burst:theme.burst,duration:theme.duration,embers,sparks,cracks,fire:makeFire(731+Number(card.number||1))}
}
/* Procedural tapered flame ribbons. Fire moves in 3-D around the ignition core.
   No bitmap plume, particle atlas, meteor, or shell. */
function tapered(c,points,width,col,alpha,blur=0){
 if(alpha<=.002)return;c.save();c.globalAlpha=clamp(alpha);c.fillStyle=col;if(blur){c.shadowColor=col;c.shadowBlur=blur}
 let l=[],r=[];for(let i=0;i<points.length;i++){
  let a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,ww=points[i].w*width;
  l.push([points[i].x-dy/len*ww,points[i].y+dx/len*ww]);r.push([points[i].x+dy/len*ww,points[i].y-dx/len*ww])
 }
 c.beginPath();c.moveTo(...l[0]);for(let i=1;i<l.length;i++)c.lineTo(...l[i]);for(let i=r.length-1;i>=0;i--)c.lineTo(...r[i]);c.closePath();c.fill();c.restore()
}
function ellipse(c,x,y,rx,ry,col,alpha=1,width=1){
 if(rx<=0||ry<=0||alpha<=0)return;c.save();c.globalAlpha=clamp(alpha);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.stroke();c.restore()
}
function ribbon(c,t,x,y,h,radius,phase,opacity){
 let pts=[];for(let i=0;i<=48;i++){let v=i/48,ang=phase+t*2.7-v*TAU*1.07,rad=radius*(.40+.6*Math.sin(Math.PI*(.13+.78*v)))*(1-.55*v);
  let xx=x+Math.cos(ang)*rad+Math.sin(t*3.8+v*9+phase)*9*v,yy=y-h*v+Math.sin(ang)*rad*.15;
  let w=(Math.sin(Math.PI*v)**.72)*(.80+.20*Math.sin(t*6-v*17+phase))*(1-.43*v);
  pts.push({x:xx,y:yy,w})
 }
 c.save();c.globalCompositeOperation='screen';
 let grd=c.createLinearGradient(x,y,x,y-h);grd.addColorStop(0,'#ffdd6a');grd.addColorStop(.23,'#ff9b25');grd.addColorStop(.63,'#ff4c0b');grd.addColorStop(1,'#6e0900');
 tapered(c,pts,25, '#b21b05',opacity*.42,16);tapered(c,pts,15,grd,opacity*.88);tapered(c,pts,5.5,'#ffc773',opacity*.81);tapered(c,pts,1.5,'#fff0c8',opacity*.70);c.restore()
}
function flameTongue(c,t,x,y,h,w,phase,opacity){
 if(h<8||opacity<=0)return;c.save();c.translate(x,y);c.globalCompositeOperation='screen';let d=Math.sin(t*4.2+phase)*w*.65,twist=Math.cos(t*3.7+phase)*w*.48;
 let g=c.createLinearGradient(0,0,0,-h);g.addColorStop(0,'#fff0a0');g.addColorStop(.24,'#ff9d27');g.addColorStop(.63,'#ff3f05');g.addColorStop(1,'#7b100000');
 c.globalAlpha=opacity;c.fillStyle=g;c.shadowColor='#eb460b';c.shadowBlur=15;
 c.beginPath();c.moveTo(-w*.45,0);c.bezierCurveTo(-w*.9,-h*.29,d-w*.45,-h*.47,d+twist,-h);
 c.bezierCurveTo(d+w*.08,-h*.54,w*.55,-h*.38,w*.42,0);c.bezierCurveTo(w*.15,12,-w*.15,12,-w*.45,0);c.fill();
 c.shadowBlur=0;c.globalAlpha=opacity*.8;let gg=c.createLinearGradient(0,0,0,-h*.65);gg.addColorStop(0,'#fff4bc');gg.addColorStop(.25,'#ffc759');gg.addColorStop(1,'#ff700000');c.fillStyle=gg;
 c.beginPath();c.moveTo(-w*.18,0);c.bezierCurveTo(-w*.33,-h*.20,d*.4-w*.08,-h*.38,d*.62,-h*.68);c.bezierCurveTo(d*.31+w*.14,-h*.32,w*.24,-h*.17,w*.18,0);c.closePath();c.fill();c.restore()
}
/* Real-time flame field. A tiny procedural fluid-like density/temperature buffer
   is recomputed only when its animation tick changes. No flame image or atlas. */
function surface(w,h){
 if(typeof document!=='undefined'){let el=document.createElement('canvas');el.width=w;el.height=h;return el}
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);
 if(typeof require==='function')return require('@napi-rs/canvas').createCanvas(w,h);
 return null
}
function makeFire(seed){
 const w=56,h=68,cv=surface(w,h);if(!cv)return null;
 let ctx=cv.getContext('2d'),buf=ctx.createImageData(w,h),rng=rnd(seed),noise=new Float32Array(128*128);for(let i=0;i<noise.length;i++)noise[i]=rng();
 return {cv,ctx,buf,noise,w,h,last:-1}
}
function n2(n,x,y){let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);let i=(a&127),j=(b&127),k=(a+1)&127,m=(b+1)&127;return lerp(lerp(n[j*128+i],n[j*128+k],u),lerp(n[m*128+i],n[m*128+k],u),v)}
function updateFire(f,t){
 if(!f)return;let frame=Math.floor(t*24);if(frame===f.last)return;f.last=frame;t=frame/24;
 const {w,h,noise:n,buf,ctx}=f,A=buf.data;
 for(let y=0;y<h;y++){let v=1-y/(h-1),spread=.72*Math.pow(Math.max(.015,1-v),.56),curl=Math.sin(v*7.2-t*2.8)*.12*v+Math.sin(v*13+t*1.7)*.055*v;
 for(let x=0;x<w;x++){let u=2*x/(w-1)-1,xx=u-curl;
  let warp=(n2(n,xx*3.1+4,v*4.2-t*1.9)-.5)*.38*(.28+.72*v),z=xx+warp;
  let a=n2(n,z*4.2+17,v*6.2-t*3.6),b=n2(n,z*9.3-v*2.2,v*13.1-t*7.4),c=n2(n,z*20+9,v*23-t*12.8);
  let flow=a*.48+b*.33+c*.19,body=1-Math.abs(z)/(spread+.05),flicker=(flow-.50)*1.75;
  let density=clamp((body+.10-v*.74+flicker)*1.95,0,1)*clamp((1-v)*5.5,0,1)*(.52+.48*flow);
  // Heat is hottest low in the central column; thin tips remain orange-red.
  let heat=clamp((body*.64+flow*.62-v*.64)*.96,0,1);
  let k=(y*w+x)*4;A[k]=255;A[k+1]=Math.round(30+208*Math.pow(heat,1.45));A[k+2]=Math.round(3+216*Math.pow(heat,5.2));A[k+3]=Math.round(255*density*Math.min(1,v*18+.2));
 }}
 ctx.putImageData(buf,0,0)
}
function field(c,s,t,x,y,w,h,alpha){
 if(!s.fire||alpha<=0||h<8)return;updateFire(s.fire,t);c.save();c.globalAlpha=clamp(alpha);c.globalCompositeOperation='screen';c.drawImage(s.fire.cv,x-w/2,y-h,w,h);c.restore()
}
function furnace(c,s,t,q,alpha){
 if(alpha<=.002)return;let p=s.theme.power,k=ease((q-.10)/.85),x=480,y=437,hh=lerp(112,385,k)*(.67+.33*p),rad=lerp(48,142,k)*(.8+.2*p);
 c.save();
 glow(c,x,y-34,rad*1.65,'#f64308',alpha*(.25+.14*k));
 // Precise ground ignition: transparent floor ring, animated ascending fire.
 ellipse(c,x,y+3,rad*1.13,rad*.225,'#61220b',alpha*.54,5);
 ellipse(c,x,y+3,rad*1.13,rad*.225,'#ff9738',alpha*.77,1.6);
 field(c,s,t,x,y+6,rad*2.9,hh,alpha*.97);if(k>.33)field(c,s,t,x-8,y+5,rad*2.0,hh*.91,alpha*.45*ease((k-.33)/.5));
 // One slender, intermittently visible flame filament guides the vortex.
 let pts=[];for(let i=0;i<=48;i++){let v=i/48,a=t*2.3-v*6.8,rr=rad*(1-.68*v)*(.75+.13*Math.sin(v*10+t*4));pts.push({x:x+Math.cos(a)*rr,y:y-hh*v+Math.sin(a)*rr*.14,w:Math.sin(Math.PI*v)**1.4})}
 c.save();c.globalCompositeOperation='screen';tapered(c,pts,5,'#ff650b',alpha*.37,7);tapered(c,pts,1.2,'#ffce83',alpha*.69);c.restore();
 // Discrete drifting cinders stay around the column rather than blanket the frame.
 c.globalCompositeOperation='screen';for(let i=0;i<38;i++){let v=(i/38+t*.28)%1,a=i*2.399+t*2.8-v*6.4,r=rad*(.78+.38*Math.sin(v*Math.PI));let px=x+Math.cos(a)*r,py=y-hh*v+Math.sin(a)*r*.13;
 c.globalAlpha=alpha*Math.sin(v*Math.PI)*(.3+.6*(i%3)/2);c.fillStyle=i%4===0?'#fff1bd':'#ff902d';c.fillRect(px,py,1.2+(i%3)*.5,2.3+(i%3)*1.5);}
 c.restore()
}
function controlledBurst(c,s,t,dt){
 let p=s.theme.power,life=1-ease(dt/1.48);if(life<=0)return;
 c.save();c.globalCompositeOperation='screen';
 let core=1-ease(dt/.9);glow(c,480,370,170+90*ease(dt/.6),'#ff5b09',life*.42*p);
 field(c,s,t,480,440,350+220*out(dt/.45),420+90*p,core*.87*p);
 let q=out(dt/1.12);ellipse(c,480,434,64+435*q,13+90*q,'#ff6e18',life*.42*p,5);ellipse(c,480,434,64+435*q,13+90*q,'#ffc178',life*.83*p,1.8);
 c.restore()
}
function lava(c,s,t,charge,after){
 const k=ease(charge);c.save();
 glow(c,480,466,340,'#ff4a0d',.12+.20*k);
 for(let i=0;i<s.cracks.length;i++){let pts=s.cracks[i],n=Math.max(1,Math.floor((pts.length-1)*ease(charge*1.65-i*.025)));let l=pts.slice(0,n+1);
  c.globalAlpha=clamp(k*(.36+.19*Math.sin(t*5+i)));
  line(c,l,'#6d1009',10+after*5);line(c,l,'#ff3112',5);line(c,l,'#ffc453',1.7);
 }
 c.restore();
}
function particles(c,s,t,charge,dt){
 let intensity=s.theme.power;c.save();
 c.globalCompositeOperation='screen';
 for(let e of s.embers){let y=(e.y-t*e.speed*(.65+charge*1.8)+H*30)%H,wind=(1-y/H)*Math.sin(t*1.9+e.phase)*(15+charge*160),x=(e.x+wind+W)%W;
  let a=(.08+e.z*.38)*(0.35+charge*.65);c.globalAlpha=a; c.fillStyle=e.z>.6?'#ffdc7d':'#ff5b13';let w=.65+e.z*2.0;
  c.fillRect(x,y,w,2+w*(.7+2*charge));
 }
 if(dt>=0&&dt<2.5){for(let e of s.sparks){let q=dt-e.delay;if(q<0||q>e.life)continue;let x=480+e.x*.18+Math.cos(e.a)*e.v*q,y=350+Math.sin(e.a)*e.v*q-q*80+q*q*56;let a=(1-q/e.life)*intensity;c.globalAlpha=a;c.strokeStyle=e.size>2?'#ffeac0':'#ff7718';c.lineWidth=e.size;c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.cos(e.a)*(10+e.v*.065),y-Math.sin(e.a)*(10+e.v*.065)+15);c.stroke()}}
 c.restore()
}
function statPanel(c,s,dt){
 let pa=ease((dt-1.8)/.8);if(pa<=0)return;c.save();c.globalAlpha=pa;c.translate(-35*(1-pa),0);
 let g=c.createLinearGradient(32,91,464,454);g.addColorStop(0,'#1a0b0beF');g.addColorStop(1,'#08090aee');
 rect(c,32,91,432,363,16,g,'#cc552b',1.5);line(c,[[50,102],[442,102]],'#ff9f4b',2);
 track(c,'FIRE  /  LIMITED PROMO',55,126,15,'#ffa264',2.5,'left');text(c,s.card.name.toUpperCase(),55,159,Math.min(42,680/s.card.name.length),'#fff4dc','left');track(c,s.card.rarity.toUpperCase(),55,190,19,s.theme.tint,3,'left');line(c,[[55,208],[443,208]],'#a9502c',1.3);text(c,'TRIALS RATING',55,237,21,'#d5a799','left');text(c,s.card.overall||0,438,238,40,'#ffdc96','right');
 Object.entries(s.card.stats||{}).slice(0,8).forEach(([name,value],i)=>{let x=55+i%2*196,y=273+Math.floor(i/2)*42,progress=out((dt-2.1-i*.075)/.8);text(c,name,x,y,18,'#ffd1a4','left');text(c,Math.round(progress*value),x+172,y,22,'#fff4dc','right');rect(c,x,y+14,172,5,2,'#4b2a28');if(progress>0)rect(c,x,y+14,172*value/100*progress,5,2,s.theme.tint)});
 c.restore()
}
function draw(c,s,t,width=W,height=H){
 t=clamp(t,0,s.duration);let dt=t-s.burst,q=clamp(t/s.burst),p=s.theme.power,signature=s.card.rarity==='Signature',surge=ease((q-.2)/.72);
 c.save();c.scale(width/W,height/H);
 // Controlled camera push. Stadium remains visible from start to finish.
 let zoom=1+.055*surge*p*(dt<0?1:1-ease(dt/2.1));let shake=dt>=0?Math.exp(-dt*5.8)*4*p:Math.pow(surge,5)*.6*p;
 c.save();c.translate(480+Math.sin(t*35)*shake,270+Math.sin(t*43)*shake);c.scale(zoom,zoom);c.translate(-480,-270);
 if(s.background)c.drawImage(s.background,-10,-10,W+20,H+20);else arena(c);
 c.fillStyle='rgba(7,3,7,'+(.40-.14*surge)+')';c.fillRect(-30,-30,W+60,H+60);c.restore();
 glow(c,480,445,350,'#b52906',.12+.13*surge);
 
 if(dt<0){
  let bank=ease((q-.04)/.40),funnel=ease((q-.12)/.76);
  // Quiet ignition and clean central focus. One short promo title is drawn separately.
  
  furnace(c,s,t,q,ease(t/.7));
  particles(c,s,t,funnel,-1);
  // Signature gains a little extra scale and a warmer, denser core, not more clutter.
  if(signature&&q>.78){let z=ease((q-.78)/.22);glow(c,480,258,185,'#ff8b32',z*.22);}
 }else{
  let storm=1-ease(dt/1.6);
  controlledBurst(c,s,t,dt);
  particles(c,s,t,Math.max(.15,storm),dt);
  let rise=out((dt-.12)/1.12),slide=ease((dt-1.28)/1.07),cx=lerp(480,720,slide),cy=lerp(530,270,rise);
  let ww=lerp(146,250,rise),hh=ww*1040/720;
  if(rise>0){c.save();c.globalAlpha=ease((dt-.12)/.37);c.translate(cx,cy);
   glow(c,0,0,190,s.theme.tint,.16+.15*storm);
   c.shadowColor=s.theme.tint;c.shadowBlur=18;rect(c,-ww/2-4,-hh/2-4,ww+8,hh+8,12,'#230b08',s.theme.tint,2);c.shadowBlur=0;c.drawImage(s.image,-ww/2,-hh/2,ww,hh);c.restore();
   // Short remnant flames at the card's pedestal, receding from the artwork.
   field(c,s,t,cx,cy+hh/2+8,ww*1.02,(30+64*storm)*p,.16+storm*.40)
  }
  statPanel(c,s,dt);
  if(dt>2.3){c.save();c.globalAlpha=ease((dt-2.3)/.6);track(c,s.card.rarity.toUpperCase()+'  •  FIRE',720,483,18,s.theme.tint,3.8);c.restore()}
 }
 if(s.logo)c.drawImage(s.logo,24,20,42,42);track(c,'TURF  /  FIRE PROMO',79,41,16,'#f4c9ab',2.6,'left');line(c,[[24,72],[936,72]],'#d957244a',1);
 globalThis.TurfPackPolish?.promoTitle(c,"FIRE",t);c.restore()
}
/* Retain original injectable scheduler API; effects contain predecoded atlas + plume. */
function play({canvas,card,image,logo,background,effects,onComplete=()=>{},reducedMotion=false,requestFrame,cancelFrame,clock,startAt,onError=()=>{}}){
 const s=createScene({card,image,logo,background,effects}),ctx=canvas.getContext('2d');
 const raf=requestFrame||requestAnimationFrame,caf=cancelFrame||cancelAnimationFrame,now=clock||(()=>performance.now()),start=Number.isFinite(startAt)?startAt:now();let id=0,ended=false;
 const finish=()=>{if(ended)return;ended=true;caf(id);draw(ctx,s,s.duration,canvas.width,canvas.height);onComplete(card)};
 const cancel=()=>{if(ended)return;ended=true;caf(id)};
 function tick(){if(ended)return;try{let t=(now()-start)/1000;if(t>=s.duration)finish();else{draw(ctx,s,t,canvas.width,canvas.height);id=raf(tick)}}catch(e){cancel();onError(e)}}tick.__turfCinematic=true;
 if(reducedMotion){finish();return{skip:finish,cancel}};id=raf(tick);return{skip:finish,cancel}
}
return {W,H,themes,createScene,draw,play,arena}
});

