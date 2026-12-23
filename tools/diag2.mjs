// Prove it: write the integer literals as floats, change nothing else, draw for real.
import {chromium} from 'playwright-core';import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
let s=fs.readFileSync('../original/Leaf_1.html','utf8');
const a='gN=vec3(-sign(rd.x),0,0)',b1='gN=vec3(0,-sign(rd.y),0)',c1='gN=vec3(0,0,-sign(rd.z))';for(const q of[a,b1,c1])if(!s.includes(q))throw q;
const fixed=s.replace(a,'gN=vec3(-sign(rd.x),0.,0.)').replace(b1,'gN=vec3(0.,-sign(rd.y),0.)').replace(c1,'gN=vec3(0.,0.,-sign(rd.z))');
fs.writeFileSync('orig_literalfix.html',fixed);
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--disable-domain-blocking-for-3d-apis','--disable-gpu-process-crash-limit']});
for(const [n,f] of [['original','../original/Leaf_1.html'],['literals only','orig_literalfix.html']]){
 const c=await b.newContext({viewport:{width:1920,height:1080}}),p=await c.newPage();const L=[];p.on('console',m=>L.push(m.text()));
 await p.addInitScript(()=>{window.__manual=1;window.__lost=0;addEventListener('webglcontextlost',()=>window.__lost++,true)});
 await p.goto(pathToFileURL(path.resolve(f)).href);
 const t=Date.now();let r;try{r=await p.evaluate(async()=>{const g=document.getElementById('c').getContext('webgl2');const px=()=>{const q=new Uint8Array(4);g.readPixels(960,540,1,1,g.RGBA,g.UNSIGNED_BYTE,q);return[...q]};const o=[];let t=performance.now();leaf.size(1920,1080,1);px();o.push(['bake 8 rooms ms',performance.now()-t|0]);for(const T of[5,20,40,80,100,140,180,205,230]){leaf.render(T);px();t=performance.now();for(let i=0;i<20;i++){leaf.render(T+i/60);px()}o.push([T,+((performance.now()-t)/20).toFixed(2),px()])}return{o,lost:g.isContextLost()}})}catch(e){r=e.message.slice(0,200)}
 await p.waitForTimeout(500);console.log(n,'| lost events',await p.evaluate(()=>window.__lost),JSON.stringify(r),L.filter(x=>/HRESULT/.test(x)).length+' HRESULT errors');
 if(n!='original')for(const T of[2,30,60,90,125,150,190,215,235]){await p.evaluate(T=>leaf.render(T),T);await p.screenshot({path:`../shots/orig_${String(T).padStart(3,'0')}.jpg`,type:'jpeg',quality:80})}
 await c.close();}
await b.close();
