// Launch the untouched original in hardware Chrome and watch what the driver says.
import {chromium} from 'playwright-core';import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu','--enable-logging=stderr','--v=0']});
const p=await b.newPage({viewport:{width:1920,height:1080}});
p.on('console',m=>console.log('['+m.type()+']',m.text().slice(0,400)));p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.addInitScript(()=>{addEventListener('webglcontextlost',e=>console.log('LOST at',performance.now()|0),true);addEventListener('webglcontextrestored',e=>console.log('RESTORED at',performance.now()|0),true)});
const t=Date.now();await p.goto(pathToFileURL(path.resolve('../original/Leaf_1.html')).href);
console.log('loaded',Date.now()-t);
console.log(await p.evaluate(()=>{const g=document.createElement('canvas').getContext('webgl2'),x=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(x.UNMASKED_RENDERER_WEBGL)}));
for(let i=0;i<12;i++){await p.waitForTimeout(5000);console.log((Date.now()-t)/1000|0,'s lost=',await p.evaluate(()=>document.getElementById('c').getContext('webgl2').isContextLost()));}
await p.screenshot({path:'../shots/orig0.png'});await b.close();
