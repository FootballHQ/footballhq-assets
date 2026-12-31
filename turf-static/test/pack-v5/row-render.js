/* TURF horizontal card row, unclipped within the central viewport. */
(function(root){
'use strict';
const W=960,H=540,STEP=232;
function rect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
let base,baseArena;
/*v178 row thumbs pre-scaled once to max displayed backing size
  (336 logical tall x ~2.13 = 716 backing px; thumb 720 = same pixels,
  no per-slide-frame high-quality downscale of original art)*/
const thumbs=new WeakMap();
function thumb(img){if(!img||!img.height)return img;let hit=thumbs.get(img);if(hit)return hit;
 if(img.height<=720){thumbs.set(img,img);return img}
 const c=document.createElement('canvas');c.height=720;c.width=Math.round(720*img.width/img.height);
 const g=c.getContext('2d');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high'}catch(e){}
 g.drawImage(img,0,0,c.width,c.height);thumbs.set(img,c);return c}
let haloSp=null,backSp=null;
function halo(){if(!haloSp){haloSp=document.createElement('canvas');haloSp.width=haloSp.height=512;
 const g=haloSp.getContext('2d'),gr=g.createRadialGradient(256,256,40,256,256,256);
 gr.addColorStop(0,'rgba(49,186,250,.23)');gr.addColorStop(1,'rgba(49,186,250,0)');
 g.fillStyle=gr;g.fillRect(0,0,512,512)}return haloSp}
function backFace(){if(!backSp){backSp=document.createElement('canvas');backSp.width=368;backSp.height=532;
 const g=backSp.getContext('2d'),w=368,h=532;
 let gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#42657b');gr.addColorStop(.2,'#10293e');gr.addColorStop(.7,'#091827');gr.addColorStop(1,'#446479');
 g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='#7bb1c32a';g.lineWidth=2;
 for(let j=-4;j<6;j++){g.beginPath();g.moveTo(j*w/4,0);g.lineTo(j*w/4+w,h);g.stroke()}}return backSp}
function draw(c,{cards,images,arena,seen=[],position=0,overview=0,summary=false}){
 c.save();c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0);
 if(!base||baseArena!==arena||base.width!==c.canvas.width){baseArena=arena;base=document.createElement('canvas');base.width=c.canvas.width;base.height=c.canvas.height;let b=base.getContext('2d');b.scale(base.width/W,base.height/H); /*v176 base at backing res*/b.fillStyle='#030912';b.fillRect(0,0,W,H);if(arena)b.drawImage(arena,0,0,W,H);b.fillStyle='rgba(2,8,16,.66)';b.fillRect(0,0,W,H);let g=b.createRadialGradient(480,260,50,480,260,540);g.addColorStop(0,'rgba(30,111,155,.25)');g.addColorStop(1,'rgba(0,0,0,.64)');b.fillStyle=g;b.fillRect(0,0,W,H)}c.drawImage(base,0,0,W,H);
 c.save();c.beginPath();c.rect(0,50,W,449);c.clip();
 const ov=Math.max(0,Math.min(1,overview)),fitW=Math.min(184,(840-16*(cards.length-1))/Math.max(1,cards.length)),fitH=fitW*1040/720,fitStep=fitW+16;
 cards.forEach((card,i)=>{
  const tx=480+(i-position)*STEP,fx=480+(i-(cards.length-1)/2)*fitStep;let x=tx+(fx-tx)*ov;if(x<-135||x>W+135)return;let active=Math.max(0,1-Math.abs(i-position))*(1-ov),th=292+active*44,h=th+(fitH-th)*ov,w=h*(720/1040),y=255-h/2;
  const premium=!seen[i]&&['legendary','obsidian','signature'].includes(String(card.rarity).toLowerCase());
  c.save();c.globalAlpha=.65+.35*Math.max(active,ov);
  if(active>.1){c.save();c.globalAlpha=active;c.drawImage(halo(),x-230,30,460,460);c.restore()} /*v178 cached halo*/
  if(premium){let halo=c.createRadialGradient(x,255,35,x,255,Math.max(w,h)*.78);halo.addColorStop(0,'rgba(255,199,105,.19)');halo.addColorStop(1,'rgba(255,199,105,0)');c.fillStyle=halo;c.fillRect(x-h,255-h,2*h,2*h);/* glow is already supplied by the halo; avoid repeated shadow convolution */}
  rect(c,x-w/2-3,y-3,w+6,h+6,9);c.fillStyle='#07131f';c.fill();c.strokeStyle=premium?'#e6cb8c':active>.5?'#75dfff':'#456479';c.lineWidth=premium?1.8:active>.5?2:1;c.stroke();c.shadowBlur=0;
  if(seen[i]&&images[card.image]){c.save();rect(c,x-w/2,y,w,h,7);c.clip();c.drawImage(thumb(images[card.image]),x-w/2,y,w,h);c.restore()}
  else{c.save();rect(c,x-w/2,y,w,h,7);c.clip();c.drawImage(backFace(),x-w/2,y,w,h);c.restore();rect(c,x-w/2+7,y+7,w-14,h-14,4);c.strokeStyle=premium?'#d1b879':'#698eaa';c.lineWidth=.8;c.stroke()} /*v178 cached back*/
  c.textAlign='center';c.textBaseline='middle';c.font='700 13px sans-serif';c.fillStyle=seen[i]?'#d7eaf7':'#a2b6c6';c.fillText(seen[i]?String(card.name).toUpperCase():'CARD '+(i+1),x,y+h+23);
  if(summary&&seen[i]){const r=String(card.rarity||'').toUpperCase(),colors={COMMON:'#aab8c4',UNCOMMON:'#88d66e',RARE:'#70caff',EPIC:'#bd91ff',LEGENDARY:'#ffd47e',OBSIDIAN:'#b69af3',SIGNATURE:'#ffeac0',ICE:'#94eaff',FIRE:'#ff9961',STORM:'#9daeff'};c.font='600 11px sans-serif';c.fillStyle=colors[r]||'#aab8c4';c.fillText(r,x,y+h+39);
  if(card.collectionStatus==='new'||card.collectionStatus==='duplicate'){c.fillStyle=card.collectionStatus==='new'?'#8ce9b8':'#c8d3dc';c.fillText(card.collectionStatus==='new'?'NEW':('DUPLICATE'+(Number.isInteger(card.duplicateCount)&&card.duplicateCount>1?' ×'+card.duplicateCount:'')),x,y+h+54)}}
  c.restore()
 });
 c.restore();c.restore();
}
root.TurfPackRow={draw,STEP};if(typeof module==='object'&&module.exports)module.exports={draw,STEP};
})(typeof window!=='undefined'?window:globalThis);
