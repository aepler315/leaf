// Drives the finished file like a person would, in real Chrome on the real GPU.  node tools/play.mjs [song file]
import path from 'path';import {chromium} from 'playwright-core';import {root} from './nodeenv.mjs';
const song=process.argv[2]||path.join(root,'tools','.standin.wav'),W=1920,H=1080;let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x)};
const br=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']}),p=await br.newPage({viewport:{width:W,height:H}});const errs=[];
p.on('console',m=>{if(m.type()=='error'||/GL_INVALID|HRESULT|CONTEXT_LOST/.test(m.text()))errs.push(m.text().slice(0,300))});p.on('pageerror',e=>errs.push(e.message));const reqs=[];p.on('request',r=>{if(/^https?:/.test(r.url()))reqs.push(r.url())});
const t0=Date.now();await p.goto('file:///'+path.join(root,'Leaf_2.html').replace(/\\/g,'/'));await p.waitForFunction(()=>window.leaf&&leaf.ready,null,{timeout:60000});console.log('ready after',Date.now()-t0,'ms');
const L=f=>p.evaluate(f),sleep=ms=>new Promise(r=>setTimeout(r,ms));
await p.screenshot({path:path.join(root,'shots','play_start.png')});
await p.setInputFiles('#file',song);await p.waitForFunction(()=>leaf.playing,null,{timeout:60000});console.log('match',JSON.stringify(await L(()=>leaf.match)),'offset',await L(()=>leaf.offset));
await sleep(3000);const dr=[];for(let i=0;i<20;i++){dr.push(await L(()=>leaf.drift));await sleep(50)}ok('picture follows the song',Math.max(...dr.map(Math.abs))<.03,'worst '+(1000*Math.max(...dr.map(Math.abs))).toFixed(0)+' ms');
await sleep(2600);ok('controls hide',await L(()=>document.getElementById('bar').classList.contains('off')));
await p.mouse.move(400,400);ok('controls return',await L(()=>!document.getElementById('bar').classList.contains('off')));
await p.click('#pp');const a=await L(()=>leaf.time);await sleep(400);ok('pause holds',await L(()=>leaf.time)==a&&!await L(()=>leaf.playing));
await p.keyboard.press('ArrowRight');ok('arrow seeks +5 s',Math.abs(await L(()=>leaf.time)-a-5)<.01);
await p.click('#pp');await sleep(300);await L(()=>leaf.seekBar(64));await sleep(900);ok('seek while playing',Math.abs(await L(()=>leaf.bar)-64.5)<.35,await L(()=>leaf.bar));
await p.click('#pp');await p.click('#fs');await sleep(500);ok('full screen',await L(()=>!!document.fullscreenElement),await L(()=>document.getElementById('fs').textContent));if(await L(()=>!!document.fullscreenElement))await p.click('#fs');await sleep(300);
// lose the context while playing, and get it back
await p.click('#pp');await sleep(300);await L(()=>{window.__x=leaf.gl.getExtension('WEBGL_lose_context');__x.loseContext()});await sleep(500);const lt=await L(()=>leaf.stats.losses);await L(()=>__x.restoreContext());await p.waitForFunction(()=>!leaf.gl.isContextLost(),null,{timeout:20000});await sleep(4500);
const sh=await p.screenshot({path:path.join(root,'shots','play_restored.png')});ok('context lost and rebuilt while playing',lt==1&&await L(()=>leaf.playing),'at bar '+(await L(()=>leaf.bar)).toFixed(1)+' png '+sh.length);
// the tail, the end, and again
await L(()=>leaf.seek(221));await sleep(2600);ok('runs on past the last note',await L(()=>leaf.time)>223&&await L(()=>leaf.playing),await L(()=>leaf.time));
await L(()=>leaf.seek(245.4));await sleep(1500);ok('stops at the end',!await L(()=>leaf.playing)&&await L(()=>document.getElementById('pp').textContent)=='Watch again');await p.click('#pp');await sleep(700);ok('plays again from the top',await L(()=>leaf.playing&&leaf.time<2),await L(()=>leaf.time));
// smoothness: real playback at many points
await L(()=>leaf.quality(0));const all=[];for(const b of[1,9,13,18,28,34,38,41,46,50,55,61,64,68,74,78,82,86,90,95,98,103,106,110,112.5,114,118]){const r=await p.evaluate(async b=>{leaf.seekBar(b);await new Promise(r=>setTimeout(r,250));const d=[];let l=0;await new Promise(done=>{const t0=performance.now(),f=n=>{if(l)d.push(n-l);l=n;n-t0<1700?requestAnimationFrame(f):done()};requestAnimationFrame(f)});return{d,g:leaf.stats.gpu}},b);all.push([b,r]);}
const ds=all.flatMap(x=>x[1].d).sort((a,b)=>a-b),q=f=>ds[Math.floor((ds.length-1)*f)].toFixed(1);console.log('1920x1080 full quality, frame intervals: median',q(.5),'p95',q(.95),'p99',q(.99),'max',q(1),'ms over',ds.length,'frames; late (>25 ms)',ds.filter(x=>x>25).length);console.log('gpu ms by bar',all.map(x=>x[0]+':'+x[1].g).join(' '));
ok('no errors',!errs.length,errs.slice(0,4).join('\n'));ok('no network requests',!reqs.length,reqs.join(' '));await br.close();console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
