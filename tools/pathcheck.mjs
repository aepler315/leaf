// numeric look at the camera path without a GPU: jumps, speed in "screen terms", NaNs
// MAP=<json> or SONGFILE=<path>: over that song
import {load} from './nodeenv.mjs';import {songMap} from './song.mjs';
const X=load(['00_math.js','01_gl.js','02_glsl.js','10_room.js','12_face.js','19_song.js','20_world.js','21_pages.js','23_fabric.js','24_eye.js','30_path.js'],'face,pathInit,buildPath,camAt,barOf:t=>barOf(t),rateAt:t=>MAP?mapFns(MAP).rateAt(t)*BAR:1,tOf:b=>tOf(b),rawPose,REG,WID,LASH0:()=>LASH0,qAxes,add,sub,len,dot,HZ,setSong,END:()=>END');
X.face.init();X.pathInit();if(songMap())X.setSong(songMap());const t0=performance.now();X.buildPath();console.log('build ms',performance.now()-t0|0);
const o=new Float64Array(8),fw=q=>X.qAxes(q).b.map(x=>-x);let prev=null;const rows=[];
for(let t=0;t<X.END();t+=1/60){X.camAt(t,o);const c=[...o];if(c.some(x=>!isFinite(x))){console.log('NaN at bar',X.barOf(t));break}if(prev){const v=Math.hypot(c[0]-prev[0],c[1]-prev[1],c[2]-prev[2])*60,d=Math.min(1,Math.abs(c[3]*prev[3]+c[4]*prev[4]+c[5]*prev[5]+c[6]*prev[6])),w=2*Math.acos(d)*60*180/Math.PI;rows.push([X.barOf(t),v,w,c])}prev=c}
let last=-9;for(const r of rows)if(r[2]>150&&r[0]-last>.25){console.log('fast turn bar',r[0].toFixed(2),r[2]|0,'deg/s at speed',X.rateAt(X.tOf(r[0])).toFixed(2));last=r[0]}
if(process.argv[2])for(let b=+process.argv[2];b<=+process.argv[3];b+=+(process.argv[4]||.5)){const r=rows.reduce((a,x)=>Math.abs(x[0]-b)<Math.abs(a[0]-b)?x:a);const f=fw(r[3].slice(3,7));console.log(b.toFixed(2),'p',r[3].slice(0,3).map(x=>x.toFixed(1)).join(' '),'f',f.map(x=>x.toFixed(2)).join(' '),'v',r[1].toFixed(1),'w',r[2]|0)}
