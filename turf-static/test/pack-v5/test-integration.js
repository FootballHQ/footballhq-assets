const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),{createCanvas}=require('@napi-rs/canvas');
const target=()=>({listeners:{},addEventListener(k,f){(this.listeners[k]??=[]).push(f)},removeEventListener(k,f){this.listeners[k]=(this.listeners[k]||[]).filter(n=>n!==f)},dispatch(k,v){for(let f of this.listeners[k]||[])f(v)}});
(async()=>{
 const events=[],r=target(),d=target(),classes=new Set(),overlay={dataset:{},classList:{add:k=>classes.add(k),contains:k=>classes.has(k)},querySelector:s=>elems[s]},canvas=createCanvas(960,540);
 Object.assign(canvas,target(),{focus(){},setPointerCapture(){}});
 const elem=()=>({textContent:'',hidden:false,disabled:false,setAttribute(){},onclick:null});const elems={'canvas':canvas,'h2':elem(),'.tpr-sub':elem(),'.tpr-v5-hint':elem(),'[data-v5="skip"]':elem(),'[data-v5="all"]':elem(),'[data-v5="finish"]':elem(),'[data-v5="sound"]':elem()};
 d.body={classList:{add(){},remove(){}}};d.hidden=false;d.createElement=()=>createCanvas(960,540);r.matchMedia=()=>({matches:false});
 let now=0,id=0,timers=new Map(),frames=new Map(),audio=0,maxAudio=0,done=0;
 const native={raf:f=>{let k=++id;frames.set(k,f);return k},caf:k=>frames.delete(k),timeout:(f,ms)=>{let k=++id;timers.set(k,{f,at:now+ms});return k},clear:k=>timers.delete(k)};
 const fake={window:r,document:d,performance:{now:()=>now},console,globalThis:r,setTimeout:native.timeout,clearTimeout:native.clear};
 vm.createContext(fake);for(let file of ['pack-open.js','carousel.js','row-render.js','polish.js','integration.js'].map(f=>fs.existsSync(f)?f:'../v5/'+f))vm.runInContext(fs.readFileSync(file,'utf8'),fake);
 r.TurfRarityReveal={themes:{common:{},rare:{}},createScene:({card})=>{events.push(card.name);return {duration:.1,burst:.03,dust:Array(100).fill(1)}},draw(){}};
 r.TurfIceReveal={timing:{Rare:[3.85,9.2]},createScene:({card})=>{events.push(card.name);return{duration:.1,burst:.03,snow:Array(170).fill(1)}},draw(){}};
 r.TurfRarityRevealPerf=r.TurfRarityReveal;r.TurfIceRevealPerf=r.TurfIceReveal;
 const pulls=[{card:{id:1,name:'A',rarity:'common',art:'a'},isNew:true},{card:{id:2,name:'ICE',rarity:'rare',set:'ICE',art:'b'},isNew:false,count:2},{card:{id:3,name:'C',rarity:'rare',art:'c'}}];
 const im=createCanvas(40,60);let state;
 const mount=r.TurfPackV5.mount({overlay,pack:{id:'rookie',name:'Rookie'},pulls,coins:1,ready:Promise.resolve(),load:()=>im,statsFor:c=>({...c}),sfx:()=>{audio++;maxAudio=Math.max(audio,maxAudio);let start=now,stopped=false;return{elapsed:()=>now-start,stop(){if(!stopped){stopped=true;audio--}}}},muted:()=>false,setMuted(){},unlock(){},summary(){done++},report:s=>state=s,native});
 const flush=()=>new Promise(r=>setImmediate(r));await flush();
 async function step(ms){for(let i=0;i<ms/20;i++){now+=20;for(let [k,v] of [...timers])if(v.at<=now){timers.delete(k);v.f()}let batch=[...frames];frames.clear();for(let [k,f] of batch)f(now);await Promise.resolve()}}
 await step(4500);assert.equal(events[0],'A');assert.equal(state.revealWaiting,true);
 function key(key,repeat=false){r.dispatch('keydown',{key,repeat,preventDefault(){},target:canvas})}
 key('ArrowRight');key('ArrowRight',true);key('ArrowRight');await step(600);assert.deepEqual(events,['A','ICE']);assert.equal(state.revealWaiting,true);
 key('ArrowLeft');await step(420);assert.deepEqual(events,['A','ICE']);key('ArrowRight');await step(420);assert.deepEqual(events,['A','ICE']);key('ArrowRight');await step(600);assert.deepEqual(events,['A','ICE','C']);assert.equal(elems['[data-v5="finish"]'].hidden,false);elems['[data-v5="finish"]'].onclick();assert.equal(done,1);assert.equal(mount.active,false);assert.equal(audio,0);assert.equal(maxAudio,1);assert.equal(frames.size,0);
 // Hold deliberately fast-forwards; B can exit before every reveal finishes.
 let backs=0,summary2=0;const m2=r.TurfPackV5.mount({overlay,pack:{id:'rookie',name:'Rookie'},pulls,coins:1,ready:Promise.resolve(),load:()=>im,statsFor:c=>({...c}),sfx:()=>({stop(){}}),muted:()=>true,setMuted(){},unlock(){},summary(){summary2++;return()=>backs++},report:s=>state=s,native});
 await flush();key('ArrowRight');await step(400);key('ArrowRight',true);await step(500);key('ArrowRight',true);await step(600);key('B');assert.equal(summary2,1);assert.equal(backs,1);assert.equal(m2.active,false);assert.equal(frames.size,0);
 // Direct hold and release guard with controllable clock.
 let clock=0,steps=[],skips=0,phase='revealing',k=target(),surface=target();const dispose=r.TurfPackPolish.bindNavigation({surface,keyTarget:k,controller:{get state(){return{phase}},move:v=>steps.push(v),skip:()=>{skips++;return true}},hold:true,now:()=>clock});
 const evt=(key,repeat=false)=>k.dispatch('keydown',{key,repeat,preventDefault(){}});
 evt('ArrowRight');clock=200;evt('ArrowRight',true);assert.equal(skips,0);clock=400;evt('ArrowRight',true);assert.equal(skips,1);clock=450;evt('ArrowRight',true);assert.equal(skips,1);phase='ready';clock=600;evt('ArrowRight',true);assert.deepEqual(steps,[1]);k.dispatch('keyup',{key:'ArrowRight'});clock=900;evt('ArrowRight',true);assert.deepEqual(steps,[1]);phase='revealing';evt('ArrowLeft');clock=1400;evt('ArrowLeft',true);assert.equal(skips,2);phase='sliding';clock=1600;evt('ArrowLeft',true);assert.equal(skips,3);phase='ready';clock=1800;evt('ArrowLeft',true);assert.deepEqual(steps,[1,-1]);k.dispatch('keyup',{key:'ArrowLeft'});clock=2000;evt('ArrowLeft',true);assert.deepEqual(steps,[1,-1]);dispose();
 // Single-card pack: B works from a focused button even during opening; exact one summary/exit.
 let singleSummary=0,singleBack=0;
 const cfg={overlay,pack:{id:'rookie',name:'Rookie'},pulls:pulls.slice(0,1),coins:1,ready:Promise.resolve(),load:()=>im,statsFor:c=>({...c}),sfx:()=>({stop(){}}),muted:()=>true,setMuted(){},unlock(){},summary(){singleSummary++;return()=>singleBack++},report:s=>state=s,native};
 const m3=r.TurfPackV5.mount(cfg);await flush();
 r.dispatch('keydown',{key:'B',shiftKey:true,repeat:false,preventDefault(){},target:{tagName:'BUTTON'}});
 assert.equal(singleSummary,1);assert.equal(singleBack,1);assert.equal(m3.active,false);assert.equal(frames.size,0);
 const m4=r.TurfPackV5.mount(cfg);await flush();await step(4500);assert.equal(state.revealWaiting,true);
 key('ArrowRight');assert.equal(singleSummary,2);assert.equal(m4.active,false);assert.equal(frames.size,0);
 // Original elemental title has no opaque screen cover and disappears on time.
 for(const name of ['ICE','FIRE','STORM']){const cn=createCanvas(960,540),cx=cn.getContext('2d');r.TurfPackPolish.promoTitle(cx,name,.46);const sample=cx.getImageData(0,0,960,540).data;let visible=0;for(let i=3;i<sample.length;i+=4)if(sample[i])visible++;assert(visible>1000&&visible<120000);assert.equal(cx.getImageData(480,90,1,1).data[3],0);cx.clearRect(0,0,960,540);r.TurfPackPolish.promoTitle(cx,name,1.05);assert.equal(cx.getImageData(480,262,1,1).data[3],0)}
 console.log('PASS: real adapter, three awards incl ICE, full wrapper, keyboard navigation, repeated keys, browse without replay, exact final summary, one audio source, deliberate holds, B exit with saved rewards.');
})().catch(e=>{console.error(e);process.exit(1)})
