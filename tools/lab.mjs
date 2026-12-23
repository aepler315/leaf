// Asset lab. node tools/lab.mjs <lab.js> [out-prefix]
// Concatenates src/00..02 plus the files named in the lab's first line  "// uses: 11_figures.js ..."  and runs the lab body in hardware Chrome.
// The lab body runs in the same scope as the sources, after gl and frame are ready. It must define  async function lab(shoot){...}
// shoot(name) saves shots/<prefix>_<name>.png of the canvas. A lab fails if any GL error, shader error or context loss happens.
import fs from 'fs';import path from 'path';import {chromium} from 'playwright-core';import {fileURLToPath} from 'url';import {lintGLSL} from './lint.mjs';import {embedAssets} from './assets.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),file=process.argv[2],prefix=process.argv[3]||path.basename(file,'.js');
const body=fs.readFileSync(file,'utf8'),uses=(body.match(/^\/\/ uses:(.*)$/m)||[,''])[1].trim().split(/\s+/).filter(Boolean);
const files=['00_math.js','01_gl.js','02_glsl.js',...uses].map(f=>path.join(root,'src',f));
const src=files.map(f=>fs.readFileSync(f,'utf8')).join('\n');const bad=lintGLSL('src',src+body);if(bad.length){console.error('INTEGER LITERALS:\n'+bad.join('\n'));process.exit(2)}
const W=+(process.env.W||1280),Hh=+(process.env.H||720);
const html=`<!DOCTYPE html><body style="margin:0;background:#000"><canvas id="c" width="${W}" height="${Hh}"></canvas><script>${src}
${embedAssets(root)}
${body}
window.__go=async()=>{gl=document.getElementById('c').getContext('webgl2',{antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});await loadAssets();frame.init();
 frame.res.set([${W},${Hh},${W/Hh},0]);frame.fog.set([.03,.006,.010,.0]);frame.key.set([...nrm([-.5,.6,.6]),1]);frame.keyC.set([1,.86,.68,.2]);frame.amb.set([.10,.05,.06,1]);frame.rim.set([.5,.06,.08,.6]);frame.lamp.set([0,0,0,0]);frame.lampC.set([1,.7,.35,4]);frame.mode.set([1,0,0,0]);
 gl.enable(gl.DEPTH_TEST);gl.viewport(0,0,${W},${Hh});gl.clearColor(.022,.011,.015,1);await lab(n=>window.__shoot(n));const e=gl.getError();if(e)console.error('GL error',e)};</script>`;
const tmp=path.join(root,'tools','.lab_'+prefix+'.html');fs.writeFileSync(tmp,html);
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:W,height:Hh}});let fail=0;p.on('console',m=>{const t=m.text();if(m.type()=='error'||/GL_INVALID|HRESULT|CONTEXT_LOST/.test(t)){fail=1;console.log('!!',t.slice(0,900))}else console.log(t)});p.on('pageerror',e=>{fail=1;console.log('PAGEERR',e.stack.slice(0,900))});
await p.exposeFunction('__shoot',async n=>{const f=path.join(root,'shots',`${prefix}_${n}.png`);const d=await p.evaluate(()=>document.getElementById('c').toDataURL('image/png'));fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));console.log('saved',f)});
await p.goto('file:///'+tmp.replace(/\\/g,'/'));await p.evaluate(()=>window.__go()).catch(e=>{fail=1;console.log('LAB FAILED',e.message.slice(0,900))});
console.log(await p.evaluate(()=>gl&&gl.isContextLost()?'CONTEXT LOST':'context ok'));await b.close();process.exit(fail);
