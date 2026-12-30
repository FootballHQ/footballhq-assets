/* TURF regular rarity cinematics — visual-only; ICE remains independent. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TurfRarityReveal=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=960,H=540,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>(t=clamp(t),t*t*(3-2*t)),out=t=>1-Math.pow(1-clamp(t),3);
function random(seed){return()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)}
function path(ctx,pts,fill,stroke,lw=1){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function line(ctx,pts,color,w=1){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}
function rect(ctx,x,y,w,h,r,fill,stroke,lw=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function glow(ctx,x,y,r,c,alpha=1){ctx.save();ctx.globalAlpha=alpha;let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
function txt(ctx,s,x,y,size,fill,weight='700',align='center',font='Bebas Neue, sans-serif'){ctx.font=weight+' '+size+'px '+font;ctx.fillStyle=fill;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)}
function track(ctx,s,x,y,size,fill,spacing=3,align='center'){ctx.font='600 '+size+'px Barlow Condensed, sans-serif';ctx.textBaseline='middle';let widths=[...s].map(c=>ctx.measureText(c).width),total=widths.reduce((a,b)=>a+b,0)+spacing*(s.length-1);let p=align==='center'?x-total/2:x;ctx.fillStyle=fill;ctx.textAlign='left';[...s].forEach((c,i)=>{ctx.fillText(c,p,y);p+=widths[i]+spacing})}
function star(ctx,x,y,r,alpha=1){ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle='#eaffff';ctx.lineWidth=1.2;ctx.shadowColor='#53dbff';ctx.shadowBlur=10;line(ctx,[[x-r,y],[x+r,y]],'#eaffff',1.3);line(ctx,[[x,y-r],[x,y+r]],'#eaffff',1.3);ctx.restore()}
const themes={
 common:{name:'Common',light:'#efeff4',accent:'#9ca9b9',dark:'#202a38',effect:'steel',intro:'METALLIC REVEAL',burst:.95,duration:3.8,power:1},
 uncommon:{name:'Uncommon',light:'#b9ff9b',accent:'#38dc75',dark:'#093a2c',effect:'surge',intro:'EMERALD SURGE',burst:1.4,duration:4.5,power:2},
 rare:{name:'Rare',light:'#afe9ff',accent:'#25a8ff',dark:'#092b60',effect:'lightning',intro:'VOLTAGE RISING',burst:1.8,duration:5.1,power:3},
 epic:{name:'Epic',light:'#e7caff',accent:'#a253f8',dark:'#35165e',effect:'portal',intro:'DIMENSIONAL GATE',burst:3.0,duration:6.8,power:4},
 legendary:{name:'Legendary',light:'#fff1b8',accent:'#ffba3f',dark:'#603717',effect:'gold',intro:'LEGENDARY ENTRANCE',burst:4.0,duration:8.2,power:5},
 obsidian:{name:'Obsidian',light:'#e9c7ff',accent:'#9745dc',dark:'#170e28',effect:'obsidian',intro:'OBSIDIAN ANOMALY',burst:5.0,duration:10.1,power:6},
 signature:{name:'Signature',light:'#fff9df',accent:'#f8d27a',dark:'#4a291b',effect:'signature',intro:'SIGNATURE EVENT',burst:5.6,duration:12.2,power:7}
};
function createScene({card,image,logo,background,autograph}){
 if(!card||!image)throw Error('Selected card and decoded image required');const theme=themes[String(card.rarity).toLowerCase()];if(!theme)throw Error('Unknown rarity');
 const r=random(9891+(Number(card.number)||1)*17+theme.power*113);
 return {card,image,logo,background,autograph,theme,duration:theme.duration,burst:theme.burst,
  dust:Array.from({length:65+theme.power*12},()=>({x:r()*W,y:r()*H,r:r(),s:8+r()*37,a:r()*TAU})),
  shards:Array.from({length:20+theme.power*13},()=>({angle:r()*TAU,speed:75+r()*330,size:3+r()*18,spin:(r()-.5)*4,delay:r()*.35,col:r()})),
  arcs:Array.from({length:14},(_,i)=>({angle:r()*TAU,r:105+r()*125,w:18+r()*120,phase:r()*TAU})),
  bolts:Array.from({length:12},()=>{let a=r()*TAU,len=180+r()*280,x=Math.cos(a)*len,y=Math.sin(a)*len;return Array.from({length:8},(_,i)=>[i/7*x+(i&&i<7?(r()-.5)*55:0),i/7*y+(i&&i<7?(r()-.5)*55:0)])})};
}
function arena(ctx,s,t){
 const p=s.theme;
 if(s.background){let z=Math.max(W/s.background.width,H/s.background.height);ctx.drawImage(s.background,(W-s.background.width*z)/2,(H-s.background.height*z)/2,s.background.width*z,s.background.height*z)}
 else {let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#010712');g.addColorStop(.7,'#1b2b43');g.addColorStop(1,'#050912');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(let i=-9;i<10;i++)line(ctx,[[480,300],[480+i*110,540]],'#537fa138',1)}
 ctx.fillStyle='#02081666';ctx.fillRect(0,0,W,H);ctx.save();ctx.globalCompositeOperation='screen';glow(ctx,480,230,450,p.accent,p.power<3?.17:.29);glow(ctx,288,410,250,p.dark,.35);ctx.restore();
 let shade=ctx.createRadialGradient(480,266,130,480,266,570);shade.addColorStop(0,'#06112400');shade.addColorStop(1,'#020612d8');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
 // Side spotlights sweep upward as the rarity climbs.
 for(let k=0;k<2;k++){let x=k?920:40,y=35,mid=480+Math.sin(t*.75+k)*70;ctx.save();ctx.globalAlpha=.09+p.power*.016;const beam=ctx.createLinearGradient(x,y,mid,490);beam.addColorStop(0,p.light);beam.addColorStop(1,'#ffffff00');path(ctx,[[x-22,y],[x+22,y],[mid+(k?-170:170),500],[mid+(k?50:-50),500]],beam);ctx.restore()}
 for(const q of s.dust){let x=(q.x+q.s*t*.6)%W,y=(q.y-q.s*t+H*3)%H;ctx.save();ctx.globalAlpha=.15+q.r*.34;ctx.fillStyle=q.r>.8?p.light:p.accent;ctx.beginPath();ctx.arc(x,y,.5+q.r*(p.power*.2+.5),0,TAU);ctx.fill();ctx.restore()}
}
function ring(ctx,x,y,r,color,alpha=1,width=2,aspect=1){ctx.save();ctx.translate(x,y);ctx.scale(1,aspect);ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();ctx.restore()}
function streak(ctx,x,y,a,len,color,alpha,w=2){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=alpha;let g=ctx.createLinearGradient(0,0,len,0);g.addColorStop(0,color);g.addColorStop(1,'#ffffff00');line(ctx,[[0,0],[len,0]],g,w);ctx.restore()}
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
function gem(ctx,x,y,size,rot,opacity=1,hot=.5){
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=opacity;
 const w=size*.49,h=size,top=[0,-h],b=[w*.85,-h*.28],c=[w*.73,h*.53],bottom=[0,h],d=[-w*.83,h*.35],e=[-w,-h*.4],mid=[w*.11,-h*.04];
 const g=ctx.createLinearGradient(-w,-h,w,h);g.addColorStop(0,'#251049');g.addColorStop(.48,'#7e24d6');g.addColorStop(1,'#10091c');
 path(ctx,[top,b,c,bottom,d,e],g,'#d7a1ff',1.1);
 path(ctx,[top,e,mid], '#d99aff', '#7c37af',.65);path(ctx,[top,mid,b],'#6b28b7','#c486ff',.7);
 path(ctx,[e,d,bottom,mid],'#23103d','#a25bda',.8);
 path(ctx,[mid,b,c,bottom], '#5d1593','#cd8aff',.8);
 path(ctx,[mid,c,bottom],'#a34fea','#e6b3ff',.65);
 path(ctx,[top,mid,bottom],null,'#f1d5ff',.8);
 if(hot>0){glow(ctx,0,-h*.45,size*.8,'#a54dff',hot*.24);star(ctx,top[0],top[1],3+size*.06,hot*.75)}
 ctx.restore();
}
function comet(ctx,u,cy){
 if(u<=0||u>=1.12)return;
 // A blazing comet enters at top left, curls over the card and dives into it.
 const point=v=>{v=clamp(v);return [lerp(-125,480,v),lerp(94,cy,v)-Math.sin(v*Math.PI)*117]};
 const [x,y]=point(u),amp=smooth(u/.13);ctx.save();ctx.globalCompositeOperation='screen';
 for(let j=32;j>=1;j--){let f=j/32,v=u-f*.37;if(v<0)continue;let [px,py]=point(v),k=(1-f)*amp;glow(ctx,px,py,13+24*k,['#8d66ff','#ffab38','#fff4aa'][j%3],k*.7);let [nx,ny]=point(v+.016);line(ctx,[[px,py],[nx,ny]],'#ffd76e',Math.max(.7,10*k));}
 for(let j=0;j<18;j++){let v=u-j*.014;if(v<0)continue;let [px,py]=point(v),dy=Math.sin(j*4.23+u*29)*j*1.5;star(ctx,px,py+dy,Math.max(1,3-j*.13),amp*(1-j/18))}
 glow(ctx,x,y,72,'#f3c76b',.83*amp);glow(ctx,x,y,26,'#fff5bc',amp);ctx.fillStyle='#fff9dc';ctx.beginPath();ctx.arc(x,y,6+8*amp,0,TAU);ctx.fill();star(ctx,x,y,22,amp);ctx.restore();
}
function relicRift(ctx,s,t,cy){
 const q=smooth(t/s.burst),a=out((t-.42)/.75),hold=smooth((t-s.burst+.85)/.65);
 if(a<=0)return;ctx.save();ctx.translate(480,cy);ctx.globalCompositeOperation='screen';
 for(let i=0;i<3;i++){let r=125+i*35+hold*45;ctx.save();ctx.rotate(t*(i%2?-.6:.82)+i);ctx.globalAlpha=a*(.26+hold*.32);ctx.shadowColor='#873cff';ctx.shadowBlur=16;ctx.strokeStyle=['#d6a8fc','#7844df','#a94afd'][i];ctx.lineWidth=2+i*2;ctx.beginPath();ctx.ellipse(0,0,r,r*1.14,0,.18,Math.PI*1.82);ctx.stroke();ctx.restore()}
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
  for(let i=0;i<5;i++){let phase=(t*2.7+i*.24)%1;if(phase>.58){ctx.save();ctx.translate(480,cy);ctx.globalAlpha=q*(1-phase)*1.6;ctx.shadowColor=p.accent;ctx.shadowBlur=12;line(ctx,s.bolts[i],p.light,2.5);ctx.restore()}}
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
  ctx.save();ctx.translate(480,cy);ctx.strokeStyle=p.light;ctx.globalAlpha=q*.75;ctx.lineWidth=2.3;ctx.shadowColor=p.accent;ctx.shadowBlur=13;ctx.beginPath();let theta=-1.1+q*4.3;ctx.ellipse(0,0,185,113,-.25,-1.1,theta);ctx.stroke();ctx.restore()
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
function hero(ctx,s,dt,t){
 const p=s.theme,card=s.card,enter=out(dt/.8),slide=smooth((dt-.8)/.85),cx=lerp(480,683,slide),cy=lerp(265,278,slide),h=386*lerp(.12,1,enter),w=h*s.image.width/s.image.height,turn=Math.max(.12,Math.abs(Math.cos((1-enter)*Math.PI*.47)));
 glow(ctx,cx,cy,205,p.accent,.18+.28*enter);ctx.save();ctx.translate(cx,cy);ctx.rotate((1-enter)*-.12);ctx.scale(turn,1);ctx.globalAlpha=enter;ctx.shadowColor=p.accent;ctx.shadowBlur=16+p.power*3;rect(ctx,-w/2-3,-h/2-3,w+6,h+6,12,'#020916',p.light,1.8);ctx.shadowBlur=0;ctx.drawImage(s.image,-w/2,-h/2,w,h);
 ctx.save();ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,9);ctx.clip();let xx=-w+((dt%2.7)/2.7)*w*3,g=ctx.createLinearGradient(xx-80,-h/2,xx+95,h/2);g.addColorStop(0,'#ffffff00');g.addColorStop(.44,'#ffffff00');g.addColorStop(.52,p.light+'4d');g.addColorStop(.62,'#ffffff00');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(-w/2,-h/2,w,h);ctx.restore();ctx.restore();
 const show=smooth((dt-1.04)/.65);if(show<=0)return;
 ctx.save();ctx.globalAlpha=show;let shadow=ctx.createRadialGradient(205,277,115,205,277,395);shadow.addColorStop(0,'#010713f2');shadow.addColorStop(.6,'#010713d0');shadow.addColorStop(1,'#01071300');ctx.fillStyle=shadow;ctx.fillRect(0,0,W,H);
 let x=62-(1-show)*24;track(ctx,String(card.set||'TURF COLLECTION').toUpperCase(),x,105,16,p.light,2.7,'left');
 const titleGradient=ctx.createLinearGradient(x,121,x+330,175);titleGradient.addColorStop(0,p.light);titleGradient.addColorStop(.6,'#ffffff');titleGradient.addColorStop(1,p.accent);
 txt(ctx,p.name.toUpperCase(),x,145,57,titleGradient,'700','left');
 line(ctx,[[x,182],[x+376,182]],p.accent+'aa',1.5);
 let label=String(card.name).toUpperCase();txt(ctx,label,x,207,label.length>18?32:39,'#edf7ff','700','left');
 const hasRating=Number.isFinite(card.overall);if(hasRating){let rating=Math.round(card.overall*out((dt-1.3)/.65));txt(ctx,String(rating),x,261,88,p.light,'700','left');track(ctx,'TR',x+112,264,24,p.light,3,'left');track(ctx,'TRIALS RATING',x+112,286,13,'#9eb6ca',1.3,'left')}
 let statList=Object.entries(card.stats||{}).filter(([k,v])=>Number.isFinite(v)&&v>=0&&v<=100).slice(0,8);
 const y0=hasRating?324:256,cols=2,rowH=39,colW=184;for(let i=0;i<statList.length;i++){let [k,v]=statList[i],sx=x+(i%cols)*(colW+13),sy=y0+Math.floor(i/cols)*rowH,progress=out((dt-1.45-i*.065)/.73);ctx.save();ctx.globalAlpha*=progress;track(ctx,k.toUpperCase(),sx,sy,16,'#b3c8d8',1.1,'left');txt(ctx,String(Math.round(v*progress)),sx+colW,sy,23,p.light,'700','right');rect(ctx,sx,sy+13,colW,4,2,'#22334a');rect(ctx,sx,sy+13,Math.max(1,colW*clamp(v/100)*progress),4,2,p.accent);ctx.restore()}
 if(card.rarity.toLowerCase()==='signature'){let u=out((dt-2.35)/1.3);ctx.save();ctx.globalAlpha*=u;ctx.beginPath();ctx.rect(x,477,375*u,46);ctx.clip();if(s.autograph)ctx.drawImage(s.autograph,x,478,329,44);else txt(ctx,'SIGNATURE EDITION',x,495,27,p.light,'700','left');ctx.restore()}
 ctx.restore();
}
// Premium V3 only. Lower four tiers still run their exact approved V2 path.
function haze(ctx,s,t,x,y,amount,colour){
 for(let i=0;i<25;i++){let q=s.dust[i],px=x+(q.x/W-.5)*570+Math.sin(t*.65+i)*38,py=y+(q.y/H-.5)*115-t*8,r=35+q.r*68;glow(ctx,px,py,r,colour,amount*(.09+q.r*.13))}
}
function floorCracks(ctx,s,t,x,y,amount,color){
 ctx.save();ctx.translate(x,y);ctx.scale(1,.30);for(let i=0;i<10;i++){let a=i*TAU/10+.11,dist=65+s.arcs[i].r*.75;ctx.save();ctx.rotate(a);ctx.globalAlpha=amount;let points=[[0,0],[dist*.35,6],[dist*.5,-13],[dist*.71,18],[dist,-9]];ctx.shadowBlur=15;ctx.shadowColor=color;line(ctx,points,color,2.8);ctx.shadowBlur=0;line(ctx,points,'#f1d9ff',.7);ctx.restore()}ctx.restore()
}
function crystal3d(ctx,x,y,sz,spin,tilt,alpha,heat){
 // Six-sided quartz geometry, foreshortened 3D face projection, layered reflections.
 const verts=[],n=6,wa=.36,levels=[[-.88,0],[-.58,wa],[.57,wa*.87],[.90,0]];
 for(let j=0;j<4;j++)for(let i=0;i<n;i++){let a=i*TAU/n;verts.push([Math.cos(a)*levels[j][1],levels[j][0],Math.sin(a)*levels[j][1]])}
 let cr=Math.cos(spin),sr=Math.sin(spin),ct=Math.cos(tilt),st=Math.sin(tilt);
 const rotated=verts.map(([xx,yy,zz])=>{let X=xx*cr-zz*sr,Z=xx*sr+zz*cr,Y=yy*ct-Z*st;Z=yy*st+Z*ct;let f=1/(1-Z*.24);return [X*sz*f,Y*sz*f,Z]});
 const faces=[];for(let j=0;j<3;j++)for(let i=0;i<n;i++){let k=(i+1)%n,ids=[j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i];faces.push({ids,depth:ids.reduce((a,b)=>a+rotated[b][2],0)/4,i,j})}
 faces.sort((a,b)=>a.depth-b.depth);ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha;glow(ctx,0,0,sz*.73,'#8e32fa',heat*.22);
 for(let f of faces){let ps=f.ids.map(i=>rotated[i].slice(0,2));let lit=clamp(.5+.5*Math.cos(f.i*TAU/n+spin-.8));let g=ctx.createLinearGradient(ps[0][0]-5,ps[0][1],ps[2][0]+5,ps[2][1]+1);let c0=lit>.6?'#e6beff':lit>.25?'#8654b6':'#2b123e',c1=lit>.6?'#8546c2':lit>.25?'#351551':'#110b1d';g.addColorStop(0,c0);g.addColorStop(.25,c1);g.addColorStop(.64,lit>.6?'#b873f3':'#271335');g.addColorStop(1,lit>.65?'#51307a':'#080511');path(ctx,ps,g,'#9b6ed0',.65);
 if(lit>.72){ctx.save();ctx.globalAlpha=alpha*(.4+heat*.35);line(ctx,[ps[0],ps[1],ps[2]],'#f6deff',1.45);ctx.restore()} }
 ctx.restore()
}
function obsidianV3(ctx,s,t,dt,cy){
 let rise=out((t-.45)/1.3),late=smooth((t-2.4)/1.65),pre=t>s.burst-.56&&dt<0;
 const dim=dt<0? .32+smooth(t/.5)*.19+(pre?.14:0):Math.max(0,.38-dt*.19);
 ctx.fillStyle='rgba(0,0,10,'+dim+')';ctx.fillRect(0,0,W,H);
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
  for(let i=0;i<28;i++){let q=s.shards[i],u=dt-q.delay*.4;if(u<0||u>1.55)continue;let f=1-u/1.55,x=480+Math.cos(q.angle)*(83+q.speed*u),y=cy+Math.sin(q.angle)*(50+q.speed*u*.72)+u*u*115;crystal3d(ctx,x,y,Math.max(6,(22+q.size*1.9)*f),q.spin*u+i,q.angle*.4,f,.65)}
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
 let [x,y]=curve(u),a=out(u/.09);ctx.save();ctx.globalCompositeOperation='screen';
 for(let i=58;i>=1;i--){let f=i/58,v=u-f*.44;if(v<0)continue;let [px,py]=curve(v),[nx,ny]=curve(Math.min(1,v+.014)),op=(1-f)*a;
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
  for(let i=0;i<55;i++){let q=s.shards[i],u=dt-q.delay*.22;if(u<0||u>1.85)continue;let x=480+Math.cos(q.angle)*q.speed*u,y=418-Math.abs(Math.sin(q.angle))*q.speed*u+u*u*90;streak(ctx,x,y,q.angle,10+q.size,'#ffe099',Math.max(0,1-u/1.85),1.6)}
 }
}
function autographSweep(ctx,s,dt){
 const u=out((dt-.4)/1.28),fade=1-smooth((dt-1.7)/.58);if(u<=0||fade<=0)return;
 ctx.save();ctx.globalAlpha=fade*.92;ctx.fillStyle='#040712b5';ctx.fillRect(0,0,W,H);ctx.restore();
 ctx.save();ctx.globalAlpha=fade;ctx.beginPath();ctx.rect(45,150,870*u,245);ctx.clip();
 let name=String(s.card.name||'Signature'),size=155;ctx.font='italic '+size+'px Z003, cursive';while(ctx.measureText(name).width>825&&size>66){size-=3;ctx.font='italic '+size+'px Z003, cursive'}
 ctx.textAlign='center';ctx.textBaseline='middle';const g=ctx.createLinearGradient(0,180,960,365);g.addColorStop(0,'#ffdfa1');g.addColorStop(.48,'#fffcee');g.addColorStop(1,'#efbd65');ctx.fillStyle=g;ctx.shadowColor='#f9ce7d';ctx.shadowBlur=22;ctx.fillText(name,480,268);ctx.shadowBlur=0;
 ctx.beginPath();ctx.moveTo(122,350);ctx.bezierCurveTo(320,390,680,313,848,352);ctx.strokeStyle='#e9bf77';ctx.lineWidth=2.5;ctx.stroke();ctx.restore();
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
 ctx.save();ctx.scale(width/W,height/H);ctx.clearRect(0,0,W,H);arena(ctx,s,t);
 if(s.logo)ctx.drawImage(s.logo,26,19,42,42);track(ctx,'TURF  /  CARD REVEAL',81,40,16,'#c7d8e6',2.7,'left');line(ctx,[[25,71],[935,71]],p.accent+'55',1);
 if(p.power>=5){drawPremium(ctx,s,t);if(s.logo)ctx.drawImage(s.logo,26,19,42,42);track(ctx,'TURF  /  CARD REVEAL',81,40,16,'#c7d8e6',2.7,'left');line(ctx,[[25,71],[935,71]],p.accent+'55',1);ctx.restore();return}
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
