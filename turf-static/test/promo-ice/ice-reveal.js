/* TURF ICE reveal. Visual-only. Never chooses rewards or changes ownership. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TurfIceReveal=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=960,H=540,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>(t=clamp(t),t*t*(3-2*t)),out=t=>1-Math.pow(1-clamp(t),3);
const colors={Rare:['#8be4ff','#08aaff'],Epic:['#d3bcff','#916fff'],Legendary:['#ffedb6','#f6b145'],Obsidian:['#d6bcff','#6d59e9'],Signature:['#e8fbff','#5be7ff']};
const timing={Rare:[2.35,6.0],Epic:[2.7,6.5],Legendary:[3.0,7.0],Obsidian:[3.45,7.6],Signature:[3.85,9.2]};
function random(seed){return()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)}
function path(ctx,pts,fill,stroke,lw=1){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function line(ctx,pts,color,w=1){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}
function rect(ctx,x,y,w,h,r,fill,stroke,lw=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function glow(ctx,x,y,r,c,alpha=1){ctx.save();ctx.globalAlpha=alpha;let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
function txt(ctx,s,x,y,size,fill,weight='700',align='center',font='Bebas Neue, sans-serif'){ctx.font=weight+' '+size+'px '+font;ctx.fillStyle=fill;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)}
function track(ctx,s,x,y,size,fill,spacing=3,align='center'){ctx.font='600 '+size+'px Barlow Condensed, sans-serif';ctx.textBaseline='middle';let widths=[...s].map(c=>ctx.measureText(c).width),total=widths.reduce((a,b)=>a+b,0)+spacing*(s.length-1);let p=align==='center'?x-total/2:x;ctx.fillStyle=fill;ctx.textAlign='left';[...s].forEach((c,i)=>{ctx.fillText(c,p,y);p+=widths[i]+spacing})}
function star(ctx,x,y,r,alpha=1){ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle='#eaffff';ctx.lineWidth=1.2;ctx.shadowColor='#53dbff';ctx.shadowBlur=10;line(ctx,[[x-r,y],[x+r,y]],'#eaffff',1.3);line(ctx,[[x,y-r],[x,y+r]],'#eaffff',1.3);ctx.restore()}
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
 return{card,image,logo,background,signature,burst,duration,snow,shards,facets,cracks,tint:colors[card.rarity]||colors.Rare};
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
 for(let i=0;i<s.cracks.length;i++){let prog=clamp((t-(s.burst*.18+i*.068))/(s.burst*.7));let p=s.cracks[i];if(prog<=0)continue;let k=prog*(p.length-1),pts=p.slice(0,1+Math.floor(k));let j=Math.floor(k);if(j<p.length-1){let a=p[j],b=p[j+1];pts.push([lerp(a[0],b[0],k-j),lerp(a[1],b[1],k-j)])}ctx.save();ctx.shadowColor='#79efff';ctx.shadowBlur=12;line(ctx,pts,'#082c54',4);line(ctx,pts,'#b5f9ff',1.4);ctx.restore()}
 ctx.restore();
 // Small charges drifting along the shell.
 for(let i=0;i<11;i++){let a=t*1.8+i*TAU/11;let rx=153+Math.sin(t+i)*13;star(ctx,Math.cos(a)*rx,Math.sin(a)*198,2.2+strength*2.1,.35+strength*.5)}
 ctx.restore();
}
function draw(ctx,scene,t,width=W,height=H){
 const s=scene,{card,burst,duration}=s;t=clamp(t,0,duration);const dt=t-burst;
 ctx.save();ctx.scale(width/W,height/H);ctx.clearRect(0,0,W,H);
 if(s.background){
  let z=Math.max(W/s.background.width,H/s.background.height);
  ctx.drawImage(s.background,(W-s.background.width*z)/2,(H-s.background.height*z)/2,s.background.width*z,s.background.height*z);
  ctx.fillStyle='rgba(0,11,26,.18)';ctx.fillRect(0,0,W,H);
  let vignette=ctx.createRadialGradient(480,275,120,480,275,575);vignette.addColorStop(0,'#06142805');vignette.addColorStop(1,'#01061199');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);
 }else stratum(ctx);
 // A slowly coiling aurora carries the premium pull's tint.
 ctx.save();ctx.globalCompositeOperation='screen';for(let k=0;k<5;k++){ctx.beginPath();let g=ctx.createLinearGradient(70,0,930,290);g.addColorStop(0,'#02a1ff00');g.addColorStop(.45,k%2?'#2cf0dd19':'#4d9dff29');g.addColorStop(.77,'#31bdff0c');g.addColorStop(1,'#00000000');ctx.strokeStyle=g;ctx.lineWidth=20+k*7;ctx.moveTo(-120,170+k*11);ctx.bezierCurveTo(210,20+Math.sin(t*.8+k*.5)*55,520,260+k*10,1100,30+Math.cos(t*.7+k)*40);ctx.stroke()}ctx.restore();
 // Snow at three depth layers.
 for(const p of s.snow){let x=(p.x+t*p.speed*(.7+p.z)+Math.sin(t*1.3+p.phase)*20)%W,y=(p.y+t*(10+p.z*35))%H;ctx.fillStyle=`rgba(191,240,255,${.18+p.z*.62})`;ctx.beginPath();ctx.arc(x,y,.55+p.z*1.9,0,TAU);ctx.fill()}
 const intro=smooth(t/.75);
 // Thin top header and logo (subdued throughout).
 ctx.save();ctx.globalAlpha=intro; if(s.logo)ctx.drawImage(s.logo,27,19,42,42);track(ctx,'TURF  /  ICE',82,38,16,'#c0eaff',3,'left');line(ctx,[[25,70],[935,70]],'#44bcea44',1);ctx.restore();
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
 ctx.shadowColor=s.tint[1];ctx.shadowBlur=28+Math.cos(t*1.5)*6;rect(ctx,-w/2-4,-h/2-4,w+8,h+8,13,'#020c1a',s.tint[0],2);ctx.shadowBlur=0;
 ctx.drawImage(s.image,-w/2,-h/2,w,h);
 ctx.save();ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,10);ctx.clip();let q=((dt-.6)%2.7)/2.7,xx=-w+q*(w*3);let sheen=ctx.createLinearGradient(xx-60,-h/2,xx+115,h/2);sheen.addColorStop(0,'#ffffff00');sheen.addColorStop(.40,'#ffffff00');sheen.addColorStop(.52,'#d7fbff66');sheen.addColorStop(.63,'#ffffff00');sheen.addColorStop(1,'#ffffff00');ctx.fillStyle=sheen;ctx.fillRect(-w/2,-h/2,w,h);ctx.restore();
 ctx.restore();
 let show=smooth((dt-1.4)/.75);
 if(show>0){ctx.save();ctx.globalAlpha=show;const shadow=ctx.createRadialGradient(178,292,95,180,292,373);shadow.addColorStop(0,'#010c1cef');shadow.addColorStop(.55,'#010c1cc2');shadow.addColorStop(1,'#00000000');ctx.fillStyle=shadow;ctx.fillRect(0,0,960,540);let x=70-(1-show)*28;
 track(ctx,'ICE  /  LIMITED PROMO',x,144,17,'#8cdaff',3.2,'left');
 let grd=ctx.createLinearGradient(x,170,x+350,240);grd.addColorStop(0,s.tint[0]);grd.addColorStop(.5,'#ffffff');grd.addColorStop(1,s.tint[1]);
 txt(ctx,card.rarity.toUpperCase(),x,198,card.rarity==='Legendary'?57:64,grd,'700','left');
 line(ctx,[[x,241],[x+367,241]],'#5ccafa99',1.4);
 let name=card.name.toUpperCase(),sz=name.length>17?32:39;txt(ctx,name,x,267,sz,'#f0faff','700','left');
 let rating=Math.round(lerp(Math.max(65,card.overall-24),card.overall,out((dt-1.7)/.9)));txt(ctx,String(rating),x,351,118,s.tint[0],'700','left');track(ctx,'TR',x+142,370,21,'#b3e6ff',3,'left');
 track(ctx,String(card.number).padStart(3,'0')+' / 010',x,407,15,'#9bbdd3',2,'left');
 if(card.rarity==='Signature'){let sign=out((dt-2.3)/1.55);ctx.save();ctx.beginPath();ctx.rect(x-7,428,Math.max(0,366*sign),60);ctx.clip();ctx.shadowColor='#5be7ff';ctx.shadowBlur=11;if(s.signature){ctx.drawImage(s.signature,x-4,430,360,63)}else{ctx.font='italic 44px cursive';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#e8feff';ctx.fillText('The Icebreaker',x,456);}ctx.restore();if(sign>0&&sign<1)star(ctx,x+366*sign,457,5,1)}
 ctx.restore();}
 // Slow hero shimmer, with stronger chase-tier details.
 if(dt>1){for(let i=0;i<10;i++){let a=i*2.399+t*.25;let rad=142+18*Math.sin(i*3);let px=cx+Math.cos(a)*rad,py=cy+Math.sin(a)*rad*1.22;star(ctx,px,py,2+3*Math.pow(Math.sin(t*1.8+i)*.5+.5,4),.28+.45*Math.pow(Math.sin(t*2+i)*.5+.5,3))}}
 // A single fast fade away from burst followed by the readable hero hold.
 if(dt<.5){ctx.save();ctx.fillStyle=`rgba(152,232,255,${Math.max(0,.19*(1-dt/.5))})`;ctx.fillRect(0,0,W,H);ctx.restore();}
 }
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
