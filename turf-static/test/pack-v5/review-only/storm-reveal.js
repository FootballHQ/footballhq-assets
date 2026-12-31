/* TURF STORM: branching electric storm reveal, visual-only. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TurfStormReveal=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=960,H=540,TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>(x=clamp(x),x*x*(3-2*x)),out=x=>1-Math.pow(1-clamp(x),3);
const themes={Rare:{burst:3.35,duration:7.7,power:.53,tint:'#95d3ff'},Epic:{burst:4.1,duration:8.45,power:.67,tint:'#bca6ff'},Legendary:{burst:4.8,duration:9.3,power:.8,tint:'#e0edff'},Obsidian:{burst:5.35,duration:10,power:.92,tint:'#aa79ff'},Signature:{burst:6.1,duration:11.5,power:1,tint:'#c9eeff'}};
function rnd(seed){return()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)}
function line(c,a,col,w=1){c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function rect(c,x,y,w,h,r,fill,stroke,lw=1){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
const glowCache=new Map();
function glow(c,x,y,r,color,a=1){if(r<=0||a<=.005)return;let sp=glowCache.get(color);if(!sp){sp=document.createElement('canvas');sp.width=sp.height=192;const g=sp.getContext('2d'),gr=g.createRadialGradient(96,96,0,96,96,96);gr.addColorStop(0,color);gr.addColorStop(1,'#00000000');g.fillStyle=gr;g.fillRect(0,0,192,192);glowCache.set(color,sp)}c.save();c.globalAlpha=clamp(a);c.drawImage(sp,x-r,y-r,2*r,2*r);c.restore()}
function text(c,s,x,y,size,color,align='center',font='Bebas Neue, sans-serif'){c.font='700 '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(String(s),x,y)}
const trackWidths=new Map();
function track(c,s,x,y,size,color,spacing=3,align='center'){c.font='700 '+size+'px Barlow Condensed, sans-serif';let a=[...s],w=trackWidths.get(size+"|"+s)||a.map(v=>c.measureText(v).width),tot=w.reduce((a,b)=>a+b,0)+spacing*(a.length-1);trackWidths.set(size+"|"+s,w);if(trackWidths.size>200)trackWidths.delete(trackWidths.keys().next().value);let px=align==='left'?x:x-tot/2;c.fillStyle=color;c.textBaseline='middle';c.textAlign='left';a.forEach((v,i)=>{c.fillText(v,px,y);px+=w[i]+spacing})}

function arena(c){let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#070b1c');g.addColorStop(.63,'#25304e');g.addColorStop(1,'#070718');c.fillStyle=g;c.fillRect(0,0,W,H)}
function createScene({card,image,logo,background}){
 if(!card||!image)throw Error('Selected STORM card and decoded front required');
 let theme=themes[card.rarity]||themes.Rare,r=rnd(612+Number(card.number||1)*89);
 const rain=Array.from({length:71},()=>({x:r()*W,y:r()*H,z:r(),v:195+r()*220}));
 const sparks=Array.from({length:64},()=>({a:r()*TAU,v:75+r()*220,z:r(),d:r()*.35}));
 return {card,image,logo,background,theme,burst:theme.burst,duration:theme.duration,rain,sparks}
}
function bolt(c,x0,y0,x1,y1,seed,alpha=1,power=1,branches=2){
 if(alpha<=.001)return;let r=rnd(seed),pts=[[x0,y0]],n=12,dx=x1-x0,dy=y1-y0,ln=Math.hypot(dx,dy)||1;
 for(let i=1;i<n;i++){let q=i/n,per=(r()-.5)*57*power*Math.sin(Math.PI*q);pts.push([lerp(x0,x1,q)-dy/ln*per,lerp(y0,y1,q)+dx/ln*per])}pts.push([x1,y1]);
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=alpha*.32;c.shadowColor='#8856ff';c.shadowBlur=15;line(c,pts,'#416cff',9*power);
 c.shadowBlur=0;c.globalAlpha=alpha*.78;line(c,pts,'#80aaff',3.4*power);
 c.globalAlpha=alpha;line(c,pts,'#e9fbff',1.15*power);
 if(branches){for(let j=0;j<branches;j++){let i=2+Math.floor(r()*7),a=pts[i],offset=(r()-.5)*110*power,b=[a[0]+dx*.16+offset,a[1]+dy*.22+20],mid=[(a[0]+b[0])/2+(r()-.5)*24,(a[1]+b[1])/2+(r()-.5)*22];c.globalAlpha=alpha*.5;line(c,[a,mid,b],'#8eaaff',1.25*power)}}
 c.restore()
}
function ring(c,x,y,rx,ry,col,a,w){if(rx<=0||a<=0)return;c.save();c.globalAlpha=clamp(a);c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.stroke();c.restore()}
function rain(c,s,t,alpha){c.save();c.globalAlpha=alpha;for(let r of s.rain){let y=(r.y+t*r.v)%H,x=(r.x+(y*.20)+W)%W;c.strokeStyle='rgba(177,208,255,'+(.12+r.z*.20)+')';c.lineWidth=.65+r.z*.7;c.beginPath();c.moveTo(x,y);c.lineTo(x-3-r.z*8,y-12-r.z*22);c.stroke()}c.restore()}
function orb(c,s,t,q){
 let p=s.theme.power,k=ease((q-.14)/.81),x=480,y=280,rr=lerp(17,81,k)*(.7+.3*p);
 glow(c,x,y,rr*2.15,'#6357ff',.38+.12*k);glow(c,x,y,rr*1.08,'#81c7ff',.59);
 ring(c,x,430,rr*1.9,rr*.36,'#5c75b8',.45,1.5);ring(c,x,430,rr*1.42,rr*.24,'#bedbff',.61,1);
 // A compact plasma core, electric arcs crawl along the perimeter.
 let g=c.createRadialGradient(x-rr*.23,y-rr*.24,1,x,y,rr);g.addColorStop(0,'#ecfdff');g.addColorStop(.25,'#a7d7ff');g.addColorStop(.57,'#345cbd');g.addColorStop(.80,'#1a236e');g.addColorStop(1,'#060c2133');c.fillStyle=g;c.beginPath();c.arc(x,y,rr,0,TAU);c.fill();
 for(let j=0;j<4;j++){let a=t*2.8+j*TAU/4,b=a+1.35,xx=x+Math.cos(a)*rr*1.02,yy=y+Math.sin(a)*rr*.98,xe=x+Math.cos(b)*rr*.93,ye=y+Math.sin(b)*rr*.93;
  bolt(c,xx,yy,xe,ye,Math.floor(t*8)*61+j*79,.38+.35*k,.38+.34*k,1)}
 let charge=ease((q-.24)/.65);
 // Electrical arcs reach from the stadium sides into the core. Leave the frame readable.
 if(charge>0){for(let side of [-1,1]){let phase=(t*1.4+side*.26)%1,alpha=charge*(.27+.39*Math.sin(Math.PI*phase)**2);let x0=480+side*(340-100*k),y0=96+Math.sin(t*1.3+side)*26;
  bolt(c,x0,y0,x+side*rr*.65,y-rr*.15,Math.floor(t*5)*37+(side+1)*29,alpha,.65+charge*.25,2)}}
 if(q>.78){let strength=ease((q-.78)/.22)*p;bolt(c,480+Math.sin(t*3)*30,-10,480,280-rr*.6,Math.floor(t*7)*19+93,strength*.78,.85,2)}
}
function statPanel(c,s,dt){
 let pa=ease((dt-1.8)/.8);if(pa<=0)return;c.save();c.globalAlpha=pa;c.translate(-35*(1-pa),0);
 let g=c.createLinearGradient(32,91,464,454);g.addColorStop(0,'#10152bef');g.addColorStop(1,'#08090aee');
 rect(c,32,91,432,363,16,g,'#5f80cd',1.5);line(c,[[50,102],[442,102]],'#9acfff',2);
 track(c,'STORM  /  LIMITED PROMO',55,126,15,'#abd9ff',2.5,'left');text(c,s.card.name.toUpperCase(),55,159,Math.min(42,680/s.card.name.length),'#eefaff','left');track(c,s.card.rarity.toUpperCase(),55,190,19,s.theme.tint,3,'left');line(c,[[55,208],[443,208]],'#495b9b',1.3);text(c,'TRIALS RATING',55,237,21,'#c4d8ed','left');text(c,s.card.overall||0,438,238,40,'#d8edff','right');
 Object.entries(s.card.stats||{}).slice(0,8).forEach(([name,value],i)=>{let x=55+i%2*196,y=273+Math.floor(i/2)*42,progress=out((dt-2.1-i*.075)/.8);text(c,name,x,y,18,'#bdd5ff','left');text(c,Math.round(progress*value),x+172,y,22,'#eefaff','right');rect(c,x,y+14,172,5,2,'#252e50');if(progress>0)rect(c,x,y+14,172*value/100*progress,5,2,s.theme.tint)});
 c.restore()
}

function draw(c,s,t,width=W,height=H){
 t=clamp(t,0,s.duration);let dt=t-s.burst,q=clamp(t/s.burst),p=s.theme.power;
 c.save();c.scale(width/W,height/H);
 let z=1+.045*ease(q)*(dt<0?1:1-ease(dt/1.3)),sh=dt>=0?Math.exp(-dt*6)*3.5*p:0;
 c.save();c.translate(480+Math.sin(t*38)*sh,270+Math.sin(t*43)*sh);c.scale(z,z);c.translate(-480,-270);if(s.background)c.drawImage(s.background,-10,-10,W+20,H+20);else arena(c);c.fillStyle='rgba(4,7,20,.19)';c.fillRect(-30,-30,W+60,H+60);c.restore();
 rain(c,s,t,dt<0?.81:.47);
 if(dt<0){glow(c,480,425,220,'#4c58ce',.10+.15*ease(q));orb(c,s,t,q)}
 else{
  let tail=1-ease(dt/1.30),impact=1-ease(dt/.68);
  if(tail>0){glow(c,480,267,250,'#9caeff',impact*.46*p);bolt(c,480+Math.sin(t*3)*40,-30,480,440,Math.floor(t*7)*23+17,impact,p*1.65,4);
   let qq=out(dt/1.2);ring(c,480,430,35+435*qq,7+85*qq,'#97caff',tail*.83,1.7);ring(c,480,430,35+435*qq,7+85*qq,'#7364ef',tail*.26,6);
   for(let sp of s.sparks){let d=dt-sp.d;if(d<0||d>1.1)continue;let a=(1-d/1.1)*sp.z,xx=480+Math.cos(sp.a)*sp.v*d,yy=392+Math.sin(sp.a)*sp.v*d*.57;c.save();c.globalAlpha=a;c.strokeStyle='#d4f5ff';c.lineWidth=.8+sp.z;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx-Math.cos(sp.a)*12,yy-Math.sin(sp.a)*8);c.stroke();c.restore()}
  }
  let rise=out((dt-.10)/.97),move=ease((dt-1.17)/1.05),cx=lerp(480,720,move),cy=lerp(335,270,rise),ww=lerp(90,250,rise),hh=ww*1040/720;
  if(rise>0){c.save();c.globalAlpha=ease((dt-.10)/.40);c.translate(cx,cy);glow(c,0,0,165,s.theme.tint,.16+.11*tail);c.shadowColor=s.theme.tint;c.shadowBlur=16;rect(c,-ww/2-4,-hh/2-4,ww+8,hh+8,12,'#0d1530',s.theme.tint,2);c.shadowBlur=0;c.drawImage(s.image,-ww/2,-hh/2,ww,hh);c.restore();}
  if(dt>.28&&dt<1.35){let a=1-ease((dt-.28)/1.07);bolt(c,cx-ww*.53,cy-hh*.42,cx-ww*.53,cy+hh*.43,Math.floor(t*8)*31,a*.80,.57,1);bolt(c,cx+ww*.53,cy-hh*.30,cx+ww*.53,cy+hh*.50,Math.floor(t*8)*33+77,a*.65,.58,1);}
  statPanel(c,s,dt);
  if(dt>2.3){c.save();c.globalAlpha=ease((dt-2.3)/.6);track(c,s.card.rarity.toUpperCase()+'  •  STORM',720,483,18,s.theme.tint,3.8);c.restore()}
 }
 if(s.logo)c.drawImage(s.logo,24,20,42,42);track(c,'TURF  /  STORM PROMO',79,41,16,'#c9deff',2.6,'left');line(c,[[24,72],[936,72]],'#526e9b58',1);globalThis.TurfPackPolish?.promoTitle(c,"STORM",t);c.restore()
}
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

