// Where a point lands on screen.  node tools/where.mjs <bar> x y z [place]   -> ndc x,y (|.|<1 is in frame) and distance in that place's units
// place: PLAINF CITYF PRESSF BELTF HALL1 HALL2 ARCHF, whose coordinates x y z are in; without it they are the camera's own. Also prints the camera there.
import {load,files} from './nodeenv.mjs';
const X=load(files(),'buildPath,camAt,tOf,qAxes,inP,inD,place,P:{PLAINF,CITYF,PRESSF,BELTF,HALL1,HALL2,ARCHF}');X.buildPath();
const [b,...p]=process.argv.slice(2,6).map(Number),F=X.P[process.argv[6]]||X.place([0,0,0]),o=new Float64Array(8);X.camAt(X.tOf(b),o);const A=X.qAxes([o[3],o[4],o[5],o[6]]),e=X.inP(F,[o[0],o[1],o[2]]),D=(a,c)=>a[0]*c[0]+a[1]*c[1]+a[2]*c[2];
console.log('camera',e.map(x=>x.toFixed(2)).join(' '),'looking',X.inD(F,A.b).map(x=>(-x).toFixed(3)).join(' '));
if(p.length==3){const d=p.map((x,i)=>x-e[i]),z=-D(d,X.inD(F,A.b));console.log('ndc',(D(d,X.inD(F,A.r))/z/o[7]/1.7778).toFixed(3),(D(d,X.inD(F,A.u))/z/o[7]).toFixed(3),'dist',Math.hypot(...d).toFixed(1),z<0?'BEHIND':'')}
