// Real playback on the real GPU in a fresh browser profile: frame times second by second.  node tools/smooth.mjs <film.html> <song> <from s> <to s>   W,H from the environment
// The first use of a shader shows up here as a long frame. The graphics driver keeps its own cache, so only the first run after a shader changed is a cold one.
import path from 'path';import {chromium} from 'playwright-core';
const [film,song,a,z]=process.argv.slice(2),from=+a,to=+z,W=+(process.env.W||1920),H=+(process.env.H||1080);
const br=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']}),p=await br.newPage({viewport:{width:W,height:H}}),errs=[];
p.on('console',m=>{if(m.type()=='error'||/GL_INVALID|HRESULT|CONTEXT_LOST/.test(m.text()))errs.push(m.text().slice(0,300))});p.on('pageerror',e=>errs.push(e.message));
const t0=Date.now();await p.goto('file:///'+path.resolve(film).replace(/\\/g,'/'));await p.waitForFunction(()=>window.leaf&&leaf.ready,null,{timeout:60000});const ready=Date.now()-t0;
await p.setInputFiles('#file',song);await p.waitForFunction(()=>leaf.playing,null,{timeout:60000});
const r=await p.evaluate(async([from,to])=>{leaf.seek(from);const x=leaf.gl.getExtension('WEBGL_debug_renderer_info'),f=[];let l=0;await new Promise(done=>{const go=n=>{if(l)f.push([leaf.time,n-l,leaf.stats.gpu,leaf.stats.step]);l=n;leaf.time<to&&leaf.playing?requestAnimationFrame(go):done()};requestAnimationFrame(go)});return{gpu:leaf.gl.getParameter(x.UNMASKED_RENDERER_WEBGL),f}},[from,to]);await br.close();
const f=r.f.slice(1),d=f.map(x=>x[1]).sort((a,b)=>a-b),q=k=>d[Math.floor((d.length-1)*k)].toFixed(1),mm=t=>(t/60|0)+':'+(t%60).toFixed(2).padStart(5,'0');
console.log(path.basename(film),W+'x'+H,r.gpu,'ready after',ready,'ms');console.log('frames',f.length,'median',q(.5),'p95',q(.95),'p99',q(.99),'max',q(1),'ms; over 25 ms:',d.filter(x=>x>25).length);
const sec={};for(const x of f){const s=Math.floor(x[0]);(sec[s]??=[]).push(x)}for(const s in sec){const v=sec[s];console.log(mm(+s).slice(0,4),'fps',(1000*v.length/v.reduce((a,x)=>a+x[1],0)).toFixed(0).padStart(3),'worst',Math.max(...v.map(x=>x[1])).toFixed(0).padStart(4),'ms  gpu',v.at(-1)[2],'quality step',v.at(-1)[3])}
console.log('long frames:',f.filter(x=>x[1]>25).slice(0,30).map(x=>mm(x[0])+' '+x[1].toFixed(0)+'ms').join(', ')||'none');console.log(errs.length?'ERRORS '+errs.slice(0,4).join('\n'):'no errors');process.exit(errs.length?1:0);
