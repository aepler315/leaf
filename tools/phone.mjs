// The phone path in an emulated phone: node tools/phone.mjs    (a real phone's GPU is not tested by this)
import path from 'path';import {chromium,devices} from 'playwright-core';import {root} from './nodeenv.mjs';
const url='file:///'+path.join(root,'Leaf_2.html').replace(/\\/g,'/'),br=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist']});let bad=0;const ok=(n,c,x='')=>{console.log(c?'ok  ':'FAIL',n,x);bad+=!c};
for(const [name,d] of [['landscape',devices['Pixel 7 landscape']],['portrait',devices['Pixel 7']]]){const c=await br.newContext({...d}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));
 await p.goto(url);await p.waitForFunction(()=>window.leaf&&leaf.ready,null,{timeout:60000});await p.screenshot({path:path.join(root,'shots',`phone_${name}_start.png`)});
 const b=p.getByRole('button',{name:/without sound/i});await b.tap();await p.waitForTimeout(1500);ok(name+' plays',await p.evaluate(()=>leaf.playing));ok(name+' uses the light version',await p.evaluate(()=>leaf.stats.low));
 for(const bar of [9.3,28,57,66.5,100.4]){await p.evaluate(b=>leaf.seekBar(b),bar);await p.waitForTimeout(900);await p.screenshot({path:path.join(root,'shots',`phone_${name}_${bar}.png`)})}
 console.log('    ',name,JSON.stringify(await p.evaluate(()=>leaf.stats)));ok(name+' no errors',!errs.length,errs.join('|'));await c.close()}
// calm mode: from the system setting, and that it plays
{const c=await br.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'}),p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.leaf&&leaf.ready,null,{timeout:60000});ok('calm follows the system setting',await p.evaluate(()=>!!leaf.calm));await p.getByRole('button',{name:/without sound/i}).click();for(const b of [10.6,11.1,36.5]){await p.evaluate(b=>leaf.seekBar(b),b);await p.waitForTimeout(500);await p.screenshot({path:path.join(root,'shots',`calm_${b}.png`)})}await c.close()}
await br.close();console.log(bad?bad+' failed':'all passed');
