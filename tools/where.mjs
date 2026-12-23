// Where a world point lands on screen.  node tools/where.mjs <bar> x y z   -> ndc x,y (|.|<1 is in frame) and distance
import {load} from './nodeenv.mjs';import fs from 'fs';
const fl=fs.readdirSync(new URL('../src/',import.meta.url)).filter(f=>/^\d+_.*\.js$/.test(f)&&f<'45').sort();
const X=load(fl,'pathInit,buildPath,camAt,tOf,qAxes,HP,headSet,face,hand,figs,room');try{X.face.init()}catch(e){}X.pathInit();X.buildPath();
const [b,...p]=process.argv.slice(2).map(Number),o=new Float64Array(8);X.camAt(X.tOf(b),o);const A=X.qAxes([o[3],o[4],o[5],o[6]]);X.headSet(b);
for(const[n,w]of[['point',p],['head-local',X.HP(p)]]){const d=[w[0]-o[0],w[1]-o[1],w[2]-o[2]],D=(a,c)=>a[0]*c[0]+a[1]*c[1]+a[2]*c[2],z=-D(d,A.b);console.log(n,w.map(Math.round).join(' '),'ndc',(D(d,A.r)/z/o[7]/1.7778).toFixed(3),(D(d,A.u)/z/o[7]).toFixed(3),'dist',Math.round(Math.hypot(...d)),z<0?'BEHIND':'')}
