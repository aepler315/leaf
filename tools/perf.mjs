// Frame cost on the real GPU.  node tools/perf.mjs [from to step]   W,H,Q,MS,LOW from the environment
// MAP=<json> or SONGFILE=<path> lays the film over that song.
// Every sample draws the same moment 6 times and forces the GPU to finish, so the figure is CPU + GPU for one frame.
import fs from 'fs';import path from 'path';import {chromium} from 'playwright-core';import {root} from './nodeenv.mjs';import {embedAssets} from './assets.mjs';import {mapScript,songMap,engine} from './song.mjs';
const [a=0,z=131,st=1]=process.argv.slice(2).map(Number),W=+(process.env.W||1920),H=+(process.env.H||1080),Q=+(process.env.Q||1),MS=+(process.env.MS||4),LOW=!!process.env.LOW;
const src=fs.readdirSync(path.join(root,'src')).filter(f=>/^\d+_.*\.js$/.test(f)&&!f.startsWith('50_')).sort().map(f=>fs.readFileSync(path.join(root,'src',f),'utf8')).join('\n');
const tmp=path.join(root,'tools','.lab_perf.html');fs.writeFileSync(tmp,`<!DOCTYPE html><body style="margin:0;background:#000"><canvas id="c" width="${W}" height="${H}"></canvas><script>${src}\n${embedAssets(root)}
window.__go=async()=>{gl=document.getElementById('c').getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});await loadAssets();${mapScript()}buildGPU(${LOW});gl.finish();const x=gl.getExtension('WEBGL_debug_renderer_info');return gl.getParameter(x.UNMASKED_RENDERER_WEBGL)};
const px=new Uint8Array(4),sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
window.__at=b=>{const t=tOf(b);renderAt(t,${W},${H},${Q},${MS});sync();const n=6,t0=performance.now();let js=0;for(let i=0;i<n;i++){const s=performance.now();renderAt(t+i*.0167,${W},${H},${Q},${MS});js+=performance.now()-s;sync()}return[(performance.now()-t0)/n,js/n,figs.drawn.slice?figs.drawn.slice():figs.drawn,pageM.n,book0.n,book1.n]};</script>`);
const br=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist']}),p=await br.newPage({viewport:{width:W,height:H}});await p.goto('file:///'+tmp.replace(/\\/g,'/'));console.log(await p.evaluate(()=>window.__go()),W+'x'+H,'scale',Q,'msaa',MS);
const r=[];for(let b=a;b<=z;b+=st)r.push([b,...await p.evaluate(b=>window.__at(b),b)]);await br.close();
const ms=r.map(x=>x[1]).sort((a,b)=>a-b),q=f=>ms[Math.min(ms.length-1,Math.floor(ms.length*f))].toFixed(1);console.log('median',q(.5),'p90',q(.9),'p99',q(.99),'max',q(1),'ms');
for(const x of r.slice().sort((a,b)=>b[1]-a[1]).slice(0,14))console.log('bar',x[0].toFixed(1),x[1].toFixed(1)+' ms','js',x[2].toFixed(1),'figs',JSON.stringify(x[3]),'pages',x[4],'books',x[5],x[6]);
