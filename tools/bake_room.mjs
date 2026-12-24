// Bakes THE ROOM: models every object, ray-casts its light, writes assets/room.bin.gz.   node tools/bake_room.mjs [--fast]
// Channels per point: lamp direct (bulb + glowing shade), lamp bounce, moonbeam + its bounce, window sky + bounce, ambient occlusion.
// Objects carry them per vertex; walls, floor and ceiling in a small lightmap atlas. The chair is baked at 5 angles; the shell for chair 0 and 1.
import fs from 'fs';import path from 'path';import zlib from 'zlib';import {Worker,isMainThread,parentPort,workerData} from 'worker_threads';import {fileURLToPath} from 'url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const FAST=process.argv.includes('--fast')||(workerData&&workerData.fast);
// ---------------------------------------------------------------- vectors
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]);
const nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mixv=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const rot=(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a),d=dot(k,v)*(1-c),x=cross(k,v);return[v[0]*c+x[0]*s+k[0]*d,v[1]*c+x[1]*s+k[1]*d,v[2]*c+x[2]*s+k[2]*d]};
const H=(x,y=0,z=0)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7+3.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),a=f(x-X),b=f(y-Y),c=f(z-Z),h=(i,j,k)=>H(X+i,Y+j,Z+k);
 return mix(mix(mix(h(0,0,0),h(1,0,0),a),mix(h(0,1,0),h(1,1,0),a),b),mix(mix(h(0,0,1),h(1,0,1),a),mix(h(0,1,1),h(1,1,1),a),b),c)};
const ridge=(x,y,z)=>1-Math.abs(vn(x,y,z)*2-1);
const lin=(n,a=0,b=1)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n));
const EYE=[0,1.36,-.35],PITCH=.15;
// ---------------------------------------------------------------- the room's fixed numbers (shared with the runtime through the header)
export const G={
 win:{z0:-4.85,z1:-3.35,y0:.86,y1:2.26},door:{z0:-4.62,z1:-3.70,y1:2.06},
 lamp:[-1.17,1.115,-3.84],shade:{y0:.965,y1:1.205,r0:.225,r1:.158},
 chair:[1.42,0,-4.22],chairA:-.30,clock:[1.62,2.10,-5.965],pic:[-.02,1.86,-5.985],picW:.43,picH:.345,
 book:{o:[-1.43,.640,-3.545],yaw:.10,tilt:.26,W:.165,L:.235,T:.016},
 moon:nrm([-1,.56,-.25]),stripe:.45};
// part ids; the runtime uses the same list
export const PART=Object.fromEntries('trim window curtain door rug table lampbase shade plant picture lidU lidL clock hourH minH secH bookL bookR page chair spine legs arms extras pane gap symm'.split(' ').map((k,i)=>[k,i+1]));
// texture layers, drawn by the runtime
const T={plain:0,floor:1,rug:2,print:3,clock:4,book:5,wood:6,cloth:7,twill:8,knit:9,out:10,leaf:11,lid:12};
// order in which things become wallpaper
const ORD={rug:.10,ceil:.02,floor:.2,curtain:.30,trim:.25,window:.36,door:.40,table:.50,plant:.58,chair:.66,clock:.75,picture:.82,book:.88,lamp:.94,extras:.55,body:0};
// ---------------------------------------------------------------- mesh building
class Mesh{constructor(){this.p=[];this.n=[];this.h=[];this.t=[];this.c=[];this.i=[];this.x=[];this.hx=[];this.sheet=[];this.nv=0}}
const OBJ=new Mesh,SHELL=new Mesh;
const key=p=>Math.round(p[0]*2e4)+','+Math.round(p[1]*2e4)+','+Math.round(p[2]*2e4);
// emit(raw,mat,xf): orient, split normals at creases, append. raw:{p,t,x,n?}
function emit(raw,m,xf){const M=m.mesh||OBJ;let P=xf?raw.p.map(xf):raw.p,X=raw.x.slice();
 const fn=(a,b,c)=>cross(sub(P[b],P[a]),sub(P[c],P[a]));
 let s=0;const o=m.o||'vol';
 if(o=='vol'){let c=[0,0,0];for(const p of P)c=add(c,p,1/P.length);for(let i=0;i<X.length;i+=3){const n=fn(X[i],X[i+1],X[i+2]);s+=dot(n,sub(P[X[i]],c))}}
 else if(o=='eye'||Array.isArray(o)){const e=o=='eye'?EYE:o;for(let i=0;i<X.length;i+=3)s+=dot(fn(X[i],X[i+1],X[i+2]),sub(e,P[X[i]]))}else s=o=='flip'?-1:1;
 if(s<0){for(let i=0;i<X.length;i+=3){const q=X[i+1];X[i+1]=X[i+2];X[i+2]=q}}
 const at=new Map,F=[],K=P.map(key);for(let i=0;i<X.length;i+=3){const n=fn(X[i],X[i+1],X[i+2]);if(len(n)<1e-12){F.push(null);continue}F.push(n);for(let k=0;k<3;k++){const q=K[X[i+k]];if(!at.has(q))at.set(q,[]);at.get(q).push(i/3)}}
 const cc=Math.cos(m.crease??.8),seen=new Map,smooth=new Map;
 const hn=q=>{let r=smooth.get(q);if(!r){r=[0,0,0];const u=[];for(const f of at.get(q)){const n=nrm(F[f]);if(!u.some(v=>dot(v,n)>.98)){u.push(n);r=add(r,n)}}r=nrm(r);smooth.set(q,r)}return r};
 for(let i=0;i<X.length;i+=3){if(!F[i/3])continue;const f=nrm(F[i/3]),id=[];
  for(let k=0;k<3;k++){const v=X[i+k],q=K[v];let n;if(raw.n){n=xf&&m.nx?m.nx(raw.n[v]):raw.n[v]}else{n=[0,0,0];for(const g of at.get(q))if(dot(nrm(F[g]),f)>cc)n=add(n,F[g]);n=nrm(n)}
   if(m.sheet&&dot(n,sub(EYE,P[v]))<0)n=mul(n,-1);
   const t=raw.t?raw.t[v]:[0,0],h=q+'|'+n.map(a=>Math.round(a*50))+'|'+t.map(a=>Math.round(a*2000));let w=seen.get(h);
   if(w===undefined){w=M.nv++;seen.set(h,w);const p=P[v],c=typeof m.col=='function'?m.col(p,t,raw.p[v]):m.col;M.p.push(...p);M.n.push(...n);M.h.push(...hn(q));M.t.push(...t);M.c.push(c[0],c[1],c[2],m.gloss||0);M.i.push(m.part||0,m.layer||0,m.ord||0,m.emit||0);M.sheet.push(m.sheet?1:0)}
   id.push(w)}
  M.x.push(...id);
  if(m.hull!==false){const c=mul(add(add(P[X[i]],P[X[i+1]]),P[X[i+2]]),1/3),v=sub(EYE,c),d=dot(f,nrm(v));if(m.part==PART.chair||d<.02+.28/len(v))M.hx.push(...id)}}}
const grid=(us,vs,f,uv)=>{const p=[],t=[],x=[],a=us.length;for(const v of vs)for(const u of us){p.push(f(u,v));t.push(uv?uv(u,v):[u,v])}
 for(let j=0;j<vs.length-1;j++)for(let i=0;i<a-1;i++){const q=j*a+i;x.push(q,q+1,q+a+1,q,q+a+1,q+a)}return{p,t,x}};
const lathe=(prof,seg,uvs=[1,1])=>{const L=[0];for(let i=1;i<prof.length;i++)L.push(L[i-1]+Math.hypot(prof[i][0]-prof[i-1][0],prof[i][1]-prof[i-1][1]));
 return grid(lin(seg),prof.map((_,i)=>i),(u,i)=>{const a=u*TAU,[r,y]=prof[i];return[Math.cos(a)*r,y,Math.sin(a)*r]},(u,i)=>[u*uvs[0],L[i]*uvs[1]])};
// rounded box: full sizes s, radius r, n = interior cells per axis; def(p,c) deforms
const rbox=(s,r,n=[1,1,1],rs=2,def)=>{const h=s.map(x=>x/2),L=h.map((x,a)=>{const q=x-r,e=rs==2?[x-r,x-r+.414*r,x]:[x-r,x];const o=[...e.slice().reverse().map(v=>-v)];for(let i=1;i<n[a];i++)o.push(mix(-q,q,i/n[a]));o.push(...e);return o});
 const raw={p:[],t:[],x:[]};for(let a=0;a<3;a++)for(const g of[-1,1]){const b=(a+1)%3,c=(a+2)%3;const G=grid(L[b],L[c],(u,v)=>{const q=[0,0,0];q[a]=g*h[a];q[b]=u;q[c]=v;const k=q.map((x,i)=>cl(x,-(h[i]-r),h[i]-r)),d=nrm(sub(q,k));const p=add(k,d,r);return def?def(p):p},(u,v)=>{const q=[0,0,0];q[a]=g*h[a];q[b]=u;q[c]=v;return a==1?[q[2],q[0]]:a==0?[q[1],q[2]]:[q[1],q[0]]});
  const o=raw.p.length;raw.p.push(...G.p);raw.t.push(...G.t);for(let i=0;i<G.x.length;i+=3)g>0?raw.x.push(G.x[i]+o,G.x[i+1]+o,G.x[i+2]+o):raw.x.push(G.x[i]+o,G.x[i+2]+o,G.x[i+1]+o)}return raw};
const at=(x,y,z,ry=0)=>p=>{const c=Math.cos(ry),s=Math.sin(ry);return[p[0]*c+p[2]*s+x,p[1]+y,-p[0]*s+p[2]*c+z]};
const ball=(r,a=10,b=7,sq=[1,1,1])=>grid(lin(a),lin(b),(u,v)=>{const A=u*TAU,B=v*Math.PI;return[Math.cos(A)*Math.sin(B)*r*sq[0],Math.cos(B)*r*sq[1],Math.sin(A)*Math.sin(B)*r*sq[2]]});
// a moulding: profile [[in,out]...] swept round a rectangle in a plane. o centre, ax,ay plane axes, az out of the wall; W,Hh half sizes of the inner edge; in>0 grows outward
const frameSweep=(prof,W,Hh,o,ax,ay,az,open=false,nseg=1)=>{const raw={p:[],t:[],x:[]},cor=[[-1,-1],[-1,1],[1,1],[1,-1]];const sides=open?[[0,1],[1,2],[2,3]]:[[0,1],[1,2],[2,3],[3,0]];
 for(const[a,b]of sides){const G=grid(lin(nseg),prof.map((_,i)=>i),(u,i)=>{const[e,z]=prof[i],A=cor[a],B=cor[b];const x=mix(A[0]*(W+e),B[0]*(W+e),u);let yA=A[1]*(Hh+e),yB=B[1]*(Hh+e);if(open){if(a==0)yA=-Hh;if(b==3)yB=-Hh}const y=mix(yA,yB,u);return add(add(add(o,ax,x),ay,y),az,z)},(u,i)=>[i*.02,u]);
  const k=raw.p.length;raw.p.push(...G.p);raw.t.push(...G.t);raw.x.push(...G.x.map(q=>q+k))}return raw};
const quad=(a,b,c,d,nu=1,nv=1,uv)=>grid(lin(nu),lin(nv),(u,v)=>mixv(mixv(a,b,u),mixv(d,c,u),v),uv);
// ---------------------------------------------------------------- signed-distance modelling (hands): surface nets, then pushed onto the exact surface
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const cone=(p,a,b,ra,rb)=>{const pa=sub(p,a),ba=sub(b,a),h=cl(dot(pa,ba)/dot(ba,ba));return len(add(pa,ba,-h))-mix(ra,rb,h)};
function nets(f,lo,hi,h){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[a,b,c]=n,g=new Float32Array(a*b*c),I=(i,j,k)=>i+a*(j+b*k),pt=(i,j,k)=>[lo[0]+i*h,lo[1]+j*h,lo[2]+k*h];
 for(let k=0;k<c;k++)for(let j=0;j<b;j++)for(let i=0;i<a;i++)g[I(i,j,k)]=f(pt(i,j,k));
 const id=new Int32Array(a*b*c).fill(-1),P=[],X=[];
 for(let k=0;k<c-1;k++)for(let j=0;j<b-1;j++)for(let i=0;i<a-1;i++){let s=[0,0,0],m=0;const C=[0,1].flatMap(z=>[0,1].flatMap(y=>[0,1].map(x=>[x,y,z])));const V=C.map(q=>g[I(i+q[0],j+q[1],k+q[2])]);
  for(let e=0;e<8;e++)for(const d of[1,2,4])if(!(e&d)&&(V[e]<0)!=(V[e|d]<0)){const t=V[e]/(V[e]-V[e|d]);s=add(s,mixv(C[e],C[e|d],t));m++}
  if(m){id[I(i,j,k)]=P.length;P.push(add([lo[0]+i*h,lo[1]+j*h,lo[2]+k*h],s,h/m))}}
 for(let k=1;k<c-1;k++)for(let j=1;j<b-1;j++)for(let i=1;i<a-1;i++){const v=g[I(i,j,k)]<0;
  for(let ax=0;ax<3;ax++){const d=[0,0,0];d[ax]=1;const w=g[I(i+d[0],j+d[1],k+d[2])]<0;if(v==w)continue;const u=[0,0,0],q=[0,0,0];u[(ax+1)%3]=1;q[(ax+2)%3]=1;
   const A=id[I(i,j,k)],B=id[I(i-u[0],j-u[1],k-u[2])],D=id[I(i-u[0]-q[0],j-u[1]-q[1],k-u[2]-q[2])],E=id[I(i-q[0],j-q[1],k-q[2])];if(A<0||B<0||D<0||E<0)continue;v?X.push(A,B,D,A,D,E):X.push(A,D,B,A,E,D)}}
 const gr=p=>{const e=6e-4;return nrm([f([p[0]+e,p[1],p[2]])-f([p[0]-e,p[1],p[2]]),f([p[0],p[1]+e,p[2]])-f([p[0],p[1]-e,p[2]]),f([p[0],p[1],p[2]+e])-f([p[0],p[1],p[2]-e])])};
 for(let i=0;i<P.length;i++)for(let k=0;k<3;k++)P[i]=add(P[i],gr(P[i]),-f(P[i])*.9);
 return{p:P,x:X,n:P.map(gr),t:P.map(p=>[p[0]*6,p[2]*6]),gr}}
function decimate(raw,target){const P=raw.p.map(p=>p.slice()),T=[];for(let i=0;i<raw.x.length;i+=3)T.push([raw.x[i],raw.x[i+1],raw.x[i+2]]);const n=P.length,Q=Array.from({length:n},()=>new Float64Array(10)),VT=Array.from({length:n},()=>new Set),live=T.map(()=>true),ver=new Int32Array(n),dead=new Uint8Array(n);
 const plane=(q,m,d,w)=>{const[a,b,c]=m;const v=[a*a,a*b,a*c,a*d,b*b,b*c,b*d,c*c,c*d,d*d];for(let i=0;i<10;i++)q[i]+=v[i]*w};const N=t=>cross(sub(P[t[1]],P[t[0]]),sub(P[t[2]],P[t[0]]));
 const E=new Map;T.forEach((t,i)=>{const c=N(t),a=len(c),m=nrm(c);for(const v of t){plane(Q[v],m,-dot(m,P[v]),a);VT[v].add(i)}for(let k=0;k<3;k++){const a=t[k],b=t[(k+1)%3],q=a<b?a+','+b:b+','+a;E.set(q,E.has(q)?null:[a,b,m])}});
 for(const e of E.values())if(e){const[a,b,m]=e,d=sub(P[b],P[a]),k=nrm(cross(d,m)),w=dot(d,d)*20;for(const v of[a,b])plane(Q[v],k,-dot(k,P[a]),w)}
 const err=(q,p)=>{const[x,y,z]=p;return q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9]};
 const h=[],push=e=>{h.push(e);let i=h.length-1;while(i){const p=i-1>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},pop=()=>{const r=h[0],e=h.pop();if(h.length){h[0]=e;let i=0;for(;;){let c=2*i+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1][0]<h[c][0])c++;if(h[i][0]<=h[c][0])break;[h[c],h[i]]=[h[i],h[c]];i=c}}return r};
 const cand=(a,b)=>{const q=Q[a].map((x,i)=>x+Q[b][i]);let best=null;for(const t of[.5,0,1,.25,.75]){const p=mixv(P[a],P[b],t),e=err(q,p);if(!best||e<best[0]-1e-15)best=[e,p]}push([best[0]+1e-9*len(sub(P[a],P[b])),a,b,ver[a],ver[b],best[1]])};
 for(const k of E.keys()){const[a,b]=k.split(',').map(Number);cand(a,b)}let c=T.length;
 while(c>target&&h.length){const[,a,b,va,vb,p]=pop();if(dead[a]||dead[b]||ver[a]!=va||ver[b]!=vb)continue;let ok=true;for(const v of[a,b])for(const i of VT[v]){const t=T[i];if(t.includes(a)&&t.includes(b))continue;const o=nrm(N(t)),s=t.map(w=>w==a||w==b?p:P[w]),m=cross(sub(s[1],s[0]),sub(s[2],s[0]));if(dot(o,nrm(m))<.25){ok=false;break}}if(!ok)continue;
  P[a]=p;dead[b]=1;ver[a]++;for(let i=0;i<10;i++)Q[a][i]+=Q[b][i];for(const i of[...VT[b]]){const t=T[i];if(t.includes(a)){live[i]=false;c--;for(const v of t)VT[v].delete(i)}else{T[i]=t.map(w=>w==b?a:w);VT[a].add(i)}}
  const nb=new Set;for(const i of VT[a])for(const v of T[i])if(v!=a)nb.add(v);for(const v of nb)cand(a,v)}
 const m=new Map,o={p:[],x:[],t:[]};T.forEach((t,i)=>{if(live[i])for(const v of t){if(!m.has(v)){m.set(v,o.p.length);o.p.push(P[v]);o.t.push([0,0])}o.x.push(m.get(v))}});return o}
const cull=(r,keep)=>{const m=new Map,o={p:[],x:[],n:r.n?[]:undefined,t:[]};for(let i=0;i<r.x.length;i+=3){const v=[r.x[i],r.x[i+1],r.x[i+2]];if(!v.some(q=>keep(r.p[q],r.n&&r.n[q])))continue;for(const q of v){if(!m.has(q)){m.set(q,o.p.length);o.p.push(r.p[q]);r.n&&o.n.push(r.n[q]);o.t.push(r.t[q])}o.x.push(m.get(q))}}return o};
// ---------------------------------------------------------------- palette (display colours before light)
const C={cream:[.80,.70,.52],paint:[.70,.62,.47],gold:[.56,.35,.12],brass:[.62,.42,.17],mahog:[.30,.105,.055],teal:[.045,.23,.235],crim:[.34,.03,.05],door:[.060,.215,.205],terra:[.34,.12,.07],leaf:[.07,.17,.085],
 trouser:[.330,.325,.500],sleeve:[.30,.235,.235],skin:[.66,.41,.30],cuff:[.80,.72,.60],page:[.88,.80,.63],ox:[.36,.045,.07],ink:[.03,.015,.02]};
// ================================================================ SHELL
const SURF=[ // o, u axis, v axis, sizes, normal; w,h lightmap texels; geometry lines
 {name:'back',o:[-3,0,-6],u:[1,0,0],v:[0,1,0],U:6,V:2.9,w:150,h:73,gu:lin(28,0,6),gv:lin(16,0,2.9)},
 {name:'left',o:[-3,0,1.5],u:[0,0,-1],v:[0,1,0],U:7.5,V:2.9,w:188,h:73},
 {name:'right',o:[3,0,-6],u:[0,0,1],v:[0,1,0],U:7.5,V:2.9,w:188,h:73},
 {name:'front',o:[3,0,1.5],u:[-1,0,0],v:[0,1,0],U:6,V:2.9,w:50,h:25,gu:lin(24,0,6),gv:lin(16,0,2.9)},
 {name:'floor',o:[-3,0,1.5],u:[1,0,0],v:[0,0,-1],U:6,V:7.5,w:200,h:250,gu:lin(26,0,6),gv:lin(32,0,7.5)},
 {name:'ceil',o:[-3,2.9,-6],u:[1,0,0],v:[0,0,1],U:6,V:7.5,w:100,h:125,gu:lin(24,0,6),gv:lin(24,0,7.5)}];
const lines=(n,a,b,cuts)=>{const q=[a,...cuts,b],o=[];for(let i=0;i<q.length-1;i++){const m=Math.max(1,Math.round(n*(q[i+1]-q[i])/(b-a)));for(let k=0;k<m;k++)o.push(mix(q[i],q[i+1],k/m))}o.push(b);return o};
{const w=G.win,d=G.door;SURF[1].gu=lines(27,0,7.5,[1.5-w.z1,1.5-w.z0]);SURF[1].gv=lines(16,0,2.9,[w.y0,w.y1]);SURF[1].hole=[1.5-w.z1,1.5-w.z0,w.y0,w.y1];
 SURF[2].gu=lines(27,0,7.5,[d.z0+6,d.z1+6]);SURF[2].gv=lines(16,0,2.9,[d.y1]);SURF[2].hole=[d.z0+6,d.z1+6,0,d.y1]}
let AW=0,AH=0;{const put=(k,x,y)=>{SURF[k].x=x;SURF[k].y=y;AW=Math.max(AW,x+SURF[k].w+1);AH=Math.max(AH,y+SURF[k].h+1)};put(4,0,0);put(5,202,0);put(3,202,127);put(0,0,252);put(1,152,252);put(2,152,327)}
AW=(AW+3)&~3;AH=(AH+3)&~3;
function shell(){SURF.forEach((s,k)=>{const n=cross(s.u,s.v);const R=grid(s.gu,s.gv,(u,v)=>add(add(s.o,s.u,u),s.v,v));
  if(s.hole){const[a,b,c,d]=s.hole,X=[];for(let i=0;i<R.x.length;i+=3){let q=[0,0,0];for(let j=0;j<3;j++)q=add(q,R.p[R.x[i+j]],1/3);const r=sub(q,s.o),u=dot(r,s.u),v=dot(r,s.v);if(!(u>a&&u<b&&v>c&&v<d))X.push(R.x[i],R.x[i+1],R.x[i+2])}R.x=X}
  R.t=R.p.map(p=>{const r=sub(p,s.o);return[dot(r,s.u)/s.U,dot(r,s.v)/s.V]});
  emit(R,{mesh:SHELL,part:k,layer:k==4?T.floor:T.plain,ord:k==4?ORD.floor:k==5?ORD.ceil:0,col:k==4?[1,1,1]:k==5?[.60,.54,.44]:[1,1,1],gloss:k==4?.55:0,o:'as',hull:false})});
 for(const[k,id]of[[1,12],[2,13]]){const s=SURF[k],[a,b,c,d]=s.hole,R=grid(lin(6,a,b),lin(8,c,d),(u,v)=>add(add(s.o,s.u,u),s.v,v));R.t=R.p.map(p=>{const r=sub(p,s.o);return[dot(r,s.u)/s.U,dot(r,s.v)/s.V]});emit(R,{mesh:SHELL,part:id,layer:0,ord:0,col:[1,1,1],o:'as',hull:false})}
 // the boards run on under the door to the glow behind it, so nothing outside the room can be seen there
 {const s=SURF[4],d=G.door,R=grid([3,3.035,3.075],lin(4,d.z1+.03,d.z0-.03),(x,z)=>[x,0,z]);R.t=R.p.map(p=>[1,(s.o[2]-p[2])/s.V]);emit(R,{mesh:SHELL,part:4,layer:T.floor,ord:ORD.floor,col:[1,1,1],gloss:.55,o:[3,2,-4],hull:false})}
 // the rug: a wavy sheet on the floor that reads the floor's lightmap
 const S=SURF[4],x0=-1.32,x1=1.32,z0=-4.48,z1=-1.62;
 const R=grid(lin(16,x0,x1),lin(18,z1,z0),(x,z)=>[x,.012+.004*vn(x*3,z*3,1)*0,z]);R.t=R.p.map(p=>[(p[0]-S.o[0])/S.U,(S.o[2]-p[2])/S.V]);emit(R,{mesh:SHELL,part:10,layer:T.rug,ord:ORD.rug,col:[1,1,1],o:'as',hull:false});
 for(const[z,g]of[[z0,-1],[z1,1]])for(let i=0;i<60;i++){const x=mix(x0+.015,x1-.015,i/59),a=(H(i,z)-.5)*.022,l=.05+.02*H(i,z,2);const F={p:[[x-.008,.011,z],[x+.008,.011,z],[x+a+.0035,.006,z+g*l],[x+a-.0035,.006,z+g*l]],x:g>0?[0,2,1,0,3,2]:[0,1,2,0,2,3]};F.t=F.p.map(p=>[(p[0]-S.o[0])/S.U,(S.o[2]-p[2])/S.V]);emit(F,{mesh:SHELL,part:11,layer:T.plain,ord:ORD.rug,col:[.70,.60,.42],o:'as',hull:false})}}
// ================================================================ OBJECTS
function trims(){const m={part:PART.trim,ord:ORD.trim,col:C.paint,o:'eye',crease:.5};const w=G.win,d=G.door;
 const run=(a,b,n,prof,N,part=PART.symm)=>emit(grid(lin(N),prof.map((_,i)=>i),(u,i)=>{const d=nrm(sub(b,a)),e=prof[i][0]*.98;return add(add(mixv(add(a,d,e),add(b,d,-e),u),[0,1,0],prof[i][1]),n,prof[i][0])}),{...m,part,hull:false,o:add(mixv(a,b,.5),n,1.5)});
 const sk=[[.004,0],[.02,.004],[.02,.118],[.015,.132],[.007,.142],[0,.147]],co=[[0,2.735],[.012,2.742],[.016,2.762],[.05,2.80],[.082,2.858],[.10,2.872],[.10,2.899]];
 run([-3,0,-6],[3,0,-6],[0,0,1],sk,14);run([-3,0,1.5],[-3,0,-6],[1,0,0],sk,16,PART.trim);run([3,0,-6],[3,0,d.z0-.10],[-1,0,0],sk,6,PART.trim);run([3,0,d.z1+.10],[3,0,1.5],[-1,0,0],sk,10,PART.trim);
 run([-3,0,-6],[3,0,-6],[0,0,1],co,18);run([-3,0,1.5],[-3,0,-6],[1,0,0],co,18);run([3,0,-6],[3,0,1.5],[-1,0,0],co,14);run([-3,0,1.5],[3,0,1.5],[0,0,-1],co,6);run([-3,0,1.5],[3,0,1.5],[0,0,-1],sk,6);
 // light switch beside the door
 emit(rbox([.012,.13,.085],.005,[1,1,1],1),{...m,o:'vol',col:C.cream,gloss:.4},at(2.994,1.18,-3.40));emit(rbox([.016,.034,.016],.004,[1,1,1],1),{...m,o:'vol',col:C.brass,gloss:.8},p=>add(rot(p,[0,0,1],.5),[2.982,1.182,-3.40]))}
function windowObj(){const w=G.win,m={part:PART.window,ord:ORD.window,col:C.paint,crease:.5},cy=(w.y0+w.y1)/2,cz=(w.z0+w.z1)/2,W=(w.z1-w.z0)/2,Hh=(w.y1-w.y0)/2;
 emit(frameSweep([[-.02,.0],[-.02,.028],[.0,.034],[.03,.024],[.06,.034],[.092,.030],[.10,.018],[.10,0]],W,Hh,[-3,cy,cz],[0,0,1],[0,1,0],[1,0,0],false,4),{...m,o:'eye'});
 emit(frameSweep([[-.02,.0],[-.02,-.15],[-.075,-.15]],W,Hh,[-3,cy,cz],[0,0,1],[0,1,0],[1,0,0],false,4),{...m,o:'eye'});
 const bar=(y,z,sy,sz,sx=.045)=>emit(rbox([sx,sy,sz],.008,[1,Math.ceil(sy/.4),Math.ceil(sz/.4)],1),{...m},at(-3.125,y,z));
 bar(cy,w.z0+.045,Hh*2,.05);bar(cy,w.z1-.045,Hh*2,.05);bar(w.y1-.045,cz,.05,W*2);bar(w.y0+.05,cz,.07,W*2);bar(cy,cz,.055,W*2,.06);bar(cy,cz,Hh*2,.034);
 emit(rbox([.215,.035,W*2+.26],.012,[2,1,8],1),{...m},at(-2.935,w.y0-.03,cz));
 emit(quad([-3.185,w.y0-.08,w.z1+.08],[-3.185,w.y0-.08,w.z0-.08],[-3.185,w.y1+.08,w.z0-.08],[-3.185,w.y1+.08,w.z1+.08],6,6),{part:PART.pane,layer:T.out,ord:.995,col:[1,1,1],o:'eye',hull:false,sheet:true});
 // rail, rings, finials
 const rail=[-2.885,2.47];emit(grid(lin(8),lin(10,-5.42,-2.72),(u,z)=>[rail[0]+Math.cos(u*TAU)*.016,rail[1]+Math.sin(u*TAU)*.016,z]),{part:PART.curtain,ord:ORD.curtain,col:C.brass,gloss:.9});
 for(const z of[-5.44,-2.70])emit(ball(.034,10,7),{part:PART.curtain,ord:ORD.curtain,col:C.brass,gloss:.9},at(rail[0],rail[1],z));
 for(const z of[-5.40,-2.74])emit(rbox([.13,.03,.018],.005,[1,1,1],1),{part:PART.curtain,ord:ORD.curtain,col:C.brass,gloss:.9},at(-2.94,2.47,z));
 // curtains: hung folds, gathered by a tie-back
 const cur=(zo,zt,zk,zb,N,sd)=>{const nu=N*4,ytop=2.45,yk=1.12,yb=.03;const f=(u,v)=>{const y=mix(ytop,yb,v);let zi;if(y>yk){const k=ss(yk,ytop,y);zi=mix(zk,zt,Math.pow(k,.8))+.0*k}else zi=mix(zk,zb,ss(0,1,(yk-y)/(yk-yb)));
   const nip=Math.exp(-Math.pow((y-yk)/.12,2)),a=mix(.046,.030,nip)*(1-.25*ss(2.2,2.45,y)),ph=(vn(u*3+sd,v*2.2,sd)-.5)*2.2*ss(0,.35,v),uu=u+.018*Math.sin(v*5+sd);
   const w=Math.sin(uu*TAU*N+ph),x=-2.885+a*(w+.28*Math.sin(uu*TAU*N*2+ph+1))+.06*nip*Math.sin(u*Math.PI);return[x,y+.012*Math.sin(uu*TAU*N)*v,mix(zo,zi,u)]};
  const vs=[0,.03,.09,.17,.26,.35,.43,.49,.52,.55,.58,.63,.71,.82,.92,1];
  const raw=grid(lin(nu),vs,f,(u,v)=>[u*N*.5,v*2.4]);
  emit(raw,{part:PART.curtain,layer:T.cloth,ord:ORD.curtain,sheet:true,o:'eye',crease:3,gloss:.12,col:(p,t)=>{const y=p[1];const hem=y<.09?.75:1;const k=cl((p[0]+2.93)/.09);return mul(C.crim,mix(.55,1.12,k)*hem)}});
  // tie-back band
  const zc=(zo+zk)/2,hw=Math.abs(zk-zo)/2+.02;emit(grid(lin(12),lin(2),(u,v)=>{const a=mix(-Math.PI*.55,Math.PI*.55,u);return[-2.90+.105*Math.cos(a),yk+.028*(v*2-1)+.05*Math.sin(a)*Math.sign(zk-zo)*-1*.6,zc+Math.sin(a)*hw]}),{part:PART.curtain,ord:ORD.curtain,col:C.gold,gloss:.5,sheet:true,o:'eye'})};
 cur(-5.34,-4.52,-5.05,-4.86,7,1.3);cur(-2.82,-3.62,-3.10,-3.28,7,5.1)}
function door(){const d=G.door,m={part:PART.door,ord:ORD.door,crease:.4},W=(d.z1-d.z0)/2,cz=(d.z0+d.z1)/2,x=3.028,ax=[0,0,1],ay=[0,1,0],az=[-1,0,0],Hh=d.y1/2;
 emit(frameSweep([[-.012,-.045],[-.012,.012],[-.004,.02],[.02,.016],[.05,.026],[.082,.030],[.10,.022],[.10,0]],W,Hh,[3,Hh,cz],ax,ay,az,true,10),{...m,col:C.paint,o:'eye'});
 // slab: stiles and rails around six raised panels
 const zs=[d.z0+.012,d.z0+.125,cz-.05,cz+.05,d.z1-.125,d.z1-.012],ys=[.020,.24,.86,1.0,1.62,1.72,1.93,d.y1-.012];
 const P=(z,y,o)=>[x-o,y,z],sq=(a,b,c,e,o,nu,nv)=>emit(quad(P(a,c,o),P(b,c,o),P(b,e,o),P(a,e,o),nu,nv,(u,v)=>[mix(c,e,v),mix(a,b,u)]),{...m,layer:T.wood,col:C.door,gloss:.5,o:'eye',hull:false});
 for(let j=0;j<7;j++)for(let i=0;i<5;i++){const a=zs[i],b=zs[i+1],c=ys[j],e=ys[j+1];if((i==1||i==3)&&(j==1||j==3||j==5)){let I=[0,0];const st=[[0,0],[.010,-.011],[.024,-.011],[.058,.001]];
   for(let k=0;k<3;k++){const[p,q]=st[k],[r,s]=st[k+1];const A=[[a+p,c+p],[b-p,c+p],[b-p,e-p],[a+p,e-p]],B=[[a+r,c+r],[b-r,c+r],[b-r,e-r],[a+r,e-r]];for(let n=0;n<4;n++){const o=(n+1)%4;emit(quad(P(...A[n],q),P(...A[o],q),P(...B[o],s),P(...B[n],s),4,1,(u,v)=>[u*.5,v*.03]),{...m,layer:T.wood,col:C.door,gloss:.5,o:'eye',hull:false})}}
   sq(a+.058,b-.058,c+.058,e-.058,.001,2,3)}else sq(a,b,c,e,0,2,Math.max(1,Math.round((e-c)/.16)))}
 const k=[2.985,1.0,d.z0+.072];// brass knob (far side, hinges near the viewer) and plate
 emit(rbox([.008,.21,.05],.004,[1,1,1],1),{...m,col:C.brass,gloss:1},at(3.026,.985,k[2]));
 emit(lathe([[.0,.0],[.012,.0],[.011,.022],[.012,.030],[.026,.040],[.031,.054],[.026,.068],[.012,.074],[0,.075]],12),{...m,col:C.brass,gloss:1},p=>[3.024-p[1],k[1]+p[0],k[2]+p[2]]);
 emit(quad(P(d.z0+.012,-.012,-.006),P(d.z1-.012,-.012,-.006),P(d.z1-.012,.0215,-.006),P(d.z0+.012,.0215,-.006),14,1),{part:PART.gap,ord:.99,col:[1,.62,.26],o:'eye',hull:false})}
function table(){const m={part:PART.table,layer:T.wood,ord:ORD.table,col:C.mahog,gloss:.75},c=[-1.42,0,-3.72],W=1.08,D=.62,y=.585;
 emit(grid(lines(16,-W/2+.012,W/2-.012,[]),lines(10,-D/2+.012,D/2-.012,[]),(x,z)=>[x,y,z],(x,z)=>[z*2,x*1.4]),{...m,o:[0,9,0]},at(...c));
 const e=[[-.012,0],[-.004,-.002],[0,-.009],[-.003,-.018],[-.012,-.024],[-.02,-.027],[-.05,-.028]];
 emit(frameSweep(e,W/2,D/2,add(c,[0,y,0]),[1,0,0],[0,0,1],[0,1,0],false,5),{...m,o:'vol',crease:1.1});
 const ap=(sx,sz,x,z)=>emit(rbox([sx,.105,sz],.006,[Math.ceil(sx/.2),1,Math.ceil(sz/.2)],1),m,at(c[0]+x,y-.08,c[2]+z));ap(W-.16,.02,0,D/2-.06);ap(W-.16,.02,0,-D/2+.06);ap(.02,D-.16,W/2-.06,0);ap(.02,D-.16,-W/2+.06,0);
 emit(rbox([.36,.068,.012],.005,[4,1,1],1),{...m,col:mul(C.mahog,1.15)},at(c[0],y-.082,c[2]+D/2-.048));emit(ball(.014,8,6),{...m,layer:0,col:C.brass,gloss:1},at(c[0],y-.082,c[2]+D/2-.030));
 // turned legs
 const L=[[.0,0],[.017,.002],[.021,.016],[.019,.036],[.012,.046],[.0135,.06],[.0165,.12],[.0225,.25],[.0245,.33],[.020,.372],[.014,.385],[.024,.397],[.024,.409],[.014,.42],[.026,.434],[.027,.447]];
 for(const i of[-1,1])for(const j of[-1,1]){emit(lathe(L,8,[.3,1]),{...m,crease:.9},at(c[0]+i*(W/2-.06),0,c[2]+j*(D/2-.06)));emit(rbox([.055,.115,.055],.005,[1,1,1],1),m,at(c[0]+i*(W/2-.06),y-.085,c[2]+j*(D/2-.06)))}}
function lamp(){const c=[G.lamp[0],.585,G.lamp[2]],S=G.shade,m={part:PART.lampbase,ord:ORD.lamp};
 // a glazed gourd on a brass foot
 emit(lathe([[0,0],[.078,0],[.080,.007],[.074,.013],[.056,.018],[.050,.022]],20),{...m,col:C.brass,gloss:1},at(...c));
 emit(lathe([[.050,.022],[.075,.040],[.099,.070],[.108,.105],[.102,.140],[.080,.172],[.052,.198],[.034,.222],[.030,.246],[.036,.262]],22),{...m,col:(p)=>mixv([.52,.30,.07],[.62,.42,.14],ss(.60,.80,p[1])),gloss:1,crease:3},at(...c));
 emit(lathe([[.036,.262],[.040,.268],[.030,.276],[.013,.280],[.011,.35],[.018,.356],[.018,.395],[.011,.400],[.0,.402]],12),{...m,col:C.brass,gloss:1},at(...c));
 emit(lathe([[0,-.035],[.018,-.030],[.030,-.010],[.032,.006],[.022,.028],[.012,.045],[.012,.06]],12),{part:PART.shade,ord:ORD.lamp,col:[1,.95,.8],emit:3,hull:false},at(...G.lamp));
 // the shade: pleated cloth, inside brighter than outside, bound edges
 const pl=(u,k)=>1+.012*k*Math.cos(u*TAU*32),sh=(o,rows,e)=>grid(lin(96),lin(rows),(u,v)=>{const r=(mix(S.r0,S.r1,v)+.010*Math.sin(v*Math.PI)*-1+o)*pl(u,1);return[Math.cos(u*TAU)*r,mix(S.y0,S.y1,v),Math.sin(u*TAU)*r]});
 const at2=p=>[p[0]+c[0],p[1],p[2]+c[2]];
 emit(sh(0,5),{part:PART.shade,ord:ORD.lamp,col:(p,t)=>{const v=t[1];return mul([.80,.545,.27],.84+.34*Math.exp(-Math.pow((v-.55)/.38,2)))},emit:1,o:'vol',crease:3},at2);
 {const r=sh(-.004,2);const R=grid(lin(36),lin(2),(u,v)=>{const r=mix(S.r0,S.r1,v)-.010*Math.sin(v*Math.PI)-.0065;return[Math.cos(u*TAU)*r,mix(S.y0,S.y1,v),Math.sin(u*TAU)*r]});emit(R,{part:PART.shade,ord:ORD.lamp,col:[.98,.80,.52],emit:2,o:[c[0],1.08,c[2]],hull:false},at2)}
 for(const[y,r]of[[S.y0,S.r0],[S.y1,S.r1]])emit(grid(lin(24),lin(3),(u,v)=>{const a=v*TAU,R=r+.004+Math.cos(a)*.0045;return[Math.cos(u*TAU)*R,y+Math.sin(a)*.007,Math.sin(u*TAU)*R]}),{part:PART.shade,ord:ORD.lamp,col:[.46,.16,.06],emit:1,crease:3,hull:false},at2)}
function plant(){const c=[-1.70,.585,-3.84],m={part:PART.plant,ord:ORD.plant};
 emit(lathe([[.0,.0],[.072,0],[.078,.004],[.080,.012],[.066,.014],[.064,.012],[.058,.012],[.076,.125],[.086,.127],[.089,.134],[.089,.158],[.085,.163],[.078,.160],[.074,.146],[0,.143]],20),{...m,col:p=>p[1]>.585+.142&&p[1]<.585+.147?[.05,.03,.025]:C.terra,gloss:.35,crease:.7},at(...c));
 // aspidistra: long leaves arcing out of the pot
 for(let i=0;i<15;i++){const a=i*2.399+.4,q=H(i,3),L=mix(.30,.54,H(i,1)),lean=mix(.16,.92,(i+.5)/15),W=mix(.034,.050,H(i,2)),tw=(H(i,5)-.5)*.9,d=[Math.cos(a)*(Math.cos(a)>0?.72:1),0,Math.sin(a)*.72],sd=nrm(cross([0,1,0],d));
  const P=v=>{const s=v*L,b=lean*(.35+1.05*v*v);return[d[0]*(.022+s*Math.sin(b)),.13+s*Math.cos(b)*(1-.12*v*v*lean),d[2]*(.022+s*Math.sin(b))]};
  const f=(u,v)=>{const p=P(v),T=nrm(sub(P(v+.01),P(v-.01))),n0=nrm(cross(T,sd)),s=rot(sd,T,tw*v),n=nrm(cross(T,s));const st=.0045,w=Math.max(st*(1-v),W*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(cl((v-.16)/.84),.72))),.8));return add(add(p,s,u*w),n,Math.abs(u)*w*.32*(n[1]>0?1:-1)+.006*Math.sin(v*17+i)*Math.abs(u))};
  emit(grid([-1,-.5,0,.5,1],[0,.12,.2,.28,.38,.5,.62,.74,.85,.94,1],f,(u,v)=>[u*.5+.5,v]),{...m,layer:T.leaf,sheet:true,o:'eye',crease:3,gloss:.35,col:mul(C.leaf,.75+.7*q),hull:false},at(...c))}}
function picture(){const o=G.pic,W=G.picW,Hh=G.picH,m={part:PART.picture,ord:ORD.picture},ax=[1,0,0],ay=[0,1,0],az=[0,0,1];
 // gilt moulding, mount with a bevelled opening, the print, two lids waiting behind the mount
 emit(frameSweep([[0,.012],[.004,.020],[.012,.022],[.016,.030],[.030,.040],[.050,.044],[.066,.038],[.074,.044],[.084,.043],[.092,.030],[.094,0]],W+.085,Hh+.085,o,ax,ay,az,false,6),{...m,col:(p,t)=>{const i=Math.round(t[0]/.02);return i<=2?mul(C.gold,1.25):i==6?mul(C.gold,.45):C.gold},gloss:.8,o:'eye',crease:.75});
 emit(frameSweep([[0,.006],[.006,.012],[.09,.012]],W,Hh,o,ax,ay,az,false,8),{...m,col:(p,t)=>t[0]<.01?[1.25,1.16,.94]:[1.0,.87,.66],o:'eye',hull:false,crease:.3});
 emit(quad(add(o,[-W,-Hh,.004]),add(o,[W,-Hh,.004]),add(o,[W,Hh,.004]),add(o,[-W,Hh,.004]),8,6,(u,v)=>[.5+(u-.5)*1,.5+(v-.5)*Hh/W]),{...m,layer:T.print,col:[1.42,1.38,1.30],o:'eye',hull:false});
 for(const s of[1,-1])emit(grid(lin(22,-1,1),lin(6),(u,v)=>add(o,[u*W,s*(Hh-v*.02),.006+v*.004])),{part:s>0?PART.lidU:PART.lidL,layer:T.lid,ord:ORD.picture,col:[1.05,.85,.60],o:'eye',hull:false});
 // two brass hanging nails' worth of cord
 emit(grid(lin(6),lin(10),(a,v)=>{const x=(v*2-1)*.30,y=Hh+.19+.10*(1-Math.abs(v*2-1));return[o[0]+x,o[1]+y+Math.sin(a*TAU)*.004,o[2]+.008+Math.cos(a*TAU)*.004]}),{...m,col:C.brass,hull:false});emit(ball(.012,8,6),{...m,col:C.brass,gloss:1},at(o[0],o[1]+Hh+.292,o[2]+.012))}
function clock(){const o=G.clock,m={part:PART.clock,ord:ORD.clock},R=p=>[o[0]+p[0],o[1]+p[2],o[2]+p[1]];
 emit(lathe([[.202,-.03],[.205,.0],[.203,.014],[.192,.026],[.180,.024],[.174,.014],[.170,.006]],40),{...m,col:[.21,.075,.045],gloss:.9,crease:.9},R);
 emit(lathe([[.174,.012],[.171,.017],[.166,.013],[.165,.004]],40),{...m,col:C.brass,gloss:1,hull:false,o:'eye'},R);
 emit(grid(lin(24),[0,.45,.8,1],(u,v)=>[o[0]+Math.cos(u*TAU)*v*.168,o[1]+Math.sin(u*TAU)*v*.168,o[2]+.005],(u,v)=>[.5+Math.cos(u*TAU)*v*.5,.5+Math.sin(u*TAU)*v*.5]),{...m,layer:T.clock,col:[1.4,1.34,1.2],o:'eye',hull:false});
 const hand=(part,pts,z,col)=>{const n=pts.length;const p=[...pts.map(q=>[o[0]+q[0],o[1]+q[1],o[2]+z])],x=[];for(let i=1;i<n-1;i++)x.push(0,i,i+1);emit({p,x,t:p.map(()=>[0,0])},{part,ord:ORD.clock,col,o:'eye',hull:false})};
 hand(PART.hourH,[[-.009,-.022],[.009,-.022],[.0085,.05],[.013,.072],[0,.098],[-.013,.072],[-.0085,.05]],.0085,[.05,.02,.03]);
 hand(PART.minH,[[-.007,-.028],[.007,-.028],[.0065,.09],[.009,.112],[0,.146],[-.009,.112],[-.0065,.09]],.0105,[.05,.02,.03]);
 hand(PART.secH,[[-.0022,-.045],[.0022,-.045],[.0012,.150],[-.0012,.150]],.0125,[.50,.03,.05]);emit(ball(.010,8,5,[1,1,.6]),{...m,col:C.brass,gloss:1,hull:false},at(o[0],o[1],o[2]+.0125))}
// the open book. Local frame: x across (0 = spine), y up out of the page, z down the page toward the reader
const bookX=()=>{const b=G.book,cy=Math.cos(b.yaw),sy=Math.sin(b.yaw);const X=[cy,0,-sy],Z0=[sy,0,cy];const Z=nrm(add(mul(Z0,Math.cos(b.tilt)),[0,-Math.sin(b.tilt),0])),Y=cross(Z,X);return{o:b.o,X,Y,Z}};
const bookTop=x=>{const T=G.book.T;return T*(1-Math.exp(-x*85))+.0095*Math.exp(-Math.pow((x-.040)/.036,2))};
function book(){const b=G.book,F=bookX(),m={ord:ORD.book},to=p=>add(add(add(F.o,F.X,p[0]),F.Y,p[1]),F.Z,p[2]),W=b.W,L=b.L,xs=[.0006,.004,.010,.018,.030,.045,.065,.09,.12,W-.006];
 for(const s of[-1,1]){const part=s<0?PART.bookL:PART.bookR,q=W-.006,hz=L/2-.005;
  emit(grid(xs,lin(4,-hz,hz),(x,z)=>[s*x,bookTop(x),z],(x,z)=>[s<0?.5-x/q*.5:.5+x/q*.5,.75-z/hz*.25]),{...m,part,layer:T.book,col:C.page,o:to([0,1,0]),hull:false},to);
  // page edges
  emit(grid(lin(4,-hz,hz),[0,1],(z,v)=>[s*q,v*bookTop(q),z]),{...m,part,col:mul(C.page,.72),o:to([s*1,.05,0]),hull:false},to);
  for(const e of[-1,1])emit(grid(xs,[0,1],(x,v)=>[s*x,v*bookTop(x),e*hz]),{...m,part,col:mul(C.page,.72),o:to([0,.0,e]),hull:false},to);
  emit(rbox([W,.004,L],.0015,[2,1,3],1),{...m,part,layer:T.cloth,col:C.ox,gloss:.2},p=>to([p[0]+s*W/2,p[1]-.002,p[2]]))}
 emit(grid(lin(6),lin(1,-L/2,L/2),(u,z)=>[mix(-.012,.012,u),-.0045,z]),{...m,part:PART.spine,col:C.ox,o:to([0,-1,0]),hull:false},to);
 emit(grid(lin(16),lin(6),(u,v)=>[u*(W-.008),bookTop(u*(W-.008))+.0006,(v-.5)*(L-.012)],(u,v)=>[u,v]),{...m,part:PART.page,layer:T.book,col:C.page,o:to([0,1,0]),hull:false,sheet:true},to);
 // it leans on a shut book, so the reader's side is lower
 const B=(c,s,col,ry)=>{emit(rbox(s,.004,[2,1,2],1),{part:PART.extras,ord:ORD.extras,layer:T.cloth,col,gloss:.25,emit:5},at(c[0],c[1],c[2],ry));};
 B([b.o[0]-.01,.585+.021,b.o[2]-.070],[.20,.042,.145],[.045,.12,.125],.02)}
function extras(){const m={part:PART.extras,ord:ORD.extras};// a cup gone cold, on its saucer
 const c=[-1.005,.585,-3.53];emit(lathe([[0,.004],[.032,.004],[.036,.0],[.040,.003],[.066,.012],[.071,.016],[.066,.0165],[.034,.009],[0,.0085]],16),{...m,col:C.cream,gloss:.8},at(...c));
 emit(lathe([[0,.010],[.020,.010],[.022,.016],[.034,.032],[.040,.052],[.0425,.070],[.0405,.070],[.038,.055],[.037,.0535],[0,.0535]],16),{...m,col:p=>p[1]<.585+.054&&p[1]>.585+.0530?[.14,.045,.02]:C.cream,gloss:.8,crease:.7},at(...c));
 emit(grid(lin(8),lin(5),(u,v)=>{const a=mix(-1.9,1.9,u),r=.0165,q=v*TAU;return[.040+Math.cos(a)*(r+Math.cos(q)*.0035),.042+Math.sin(a)*(r*1.1+Math.cos(q)*.0035),Math.sin(q)*.0035]}),{...m,col:C.cream,gloss:.8,hull:false},at(...c,-.6));
 // backless slippers, stepped out of, toes toward the sitter
 for(const s of[-1,1]){const X=at(.60+s*.066,.012,-3.42,2.62+s*.07),hl=.132,w=z=>(z>0?.047:.041)*Math.pow(Math.max(0,1-Math.pow(Math.abs(z)/hl,z>0?2.6:2.2)),.5)*(1+.05*Math.sin(z*20)),zz=n=>lin(n).map(t=>-hl*Math.cos(t*Math.PI));
  emit(grid([-1,-.6,0,.6,1],zz(10),(u,z)=>[u*w(z)-s*.004*(1-z*z*50),.016+.003*u*u,z]),{...m,layer:T.cloth,col:[.30,.10,.07],o:[.6,3,-3.4],hull:false},X);
  emit(grid([-1,1],lin(16),(v,t)=>{const a=t*TAU,z=-hl*Math.cos(a),q=w(z)*(Math.sin(a)<0?-1:1);return[q-s*.004*(1-z*z*50),v>0?.019:0,z]}),{...m,col:[.16,.06,.04],crease:1.2},X);
  const vz=[-.012,.0,.03,.06,.085,.105,.119,.128,.1318],h=z=>.017+.040*Math.pow(cl((hl-z)/.115),.55);
  emit(grid(lin(10),vz,(u,z)=>{const a=u*Math.PI;return[Math.cos(a)*(w(z)+.002)-s*.004*(1-z*z*50),.010+Math.sin(a)*(h(z)-.010)*1.0,z-.018*Math.sin(a)*(z<.01?1:0)]}),{...m,layer:T.cloth,col:(p,t)=>t[1]<.005?[.62,.46,.26]:[.52,.33,.16],crease:3,gloss:.12,o:'vol'},X);
  emit(grid(lin(10),[0,1],(u,v)=>{const a=u*Math.PI;return[Math.cos(a)*(w(0)+.001)*v-s*.004,.012+Math.sin(a)*(h(0)-.016)*v,-.004]}),{...m,col:[.05,.018,.018],o:X([0,.2,-4]),hull:false},X)}}
function chair(){const c=G.chair,X=at(c[0],0,c[2],G.chairA),m={part:PART.chair,layer:T.cloth,ord:ORD.chair,gloss:.18,crease:1.2,col:[1,1,1]},V=[1,1,1],hard={...m,layer:0,emit:4,gloss:.9};
 // local: +z faces the sitter. A buttoned wing chair with a dented cushion. zc: the raked middle of the back at a height; rear: its outside
 const lean=.169,zc=y=>-.265-lean*(y-.30),rear=y=>zc(y)-.085,px=.345;
 emit(rbox([.64,.17,.665],.03,[4,1,4],1),{...m},p=>X(add(p,[0,.225,.0375])));
 emit(rbox([.56,.155,.62],.05,[6,1,6],2,p=>{const x=p[0]/.28,z=p[2]/.31,top=p[1]>0?1:0,e=(1-x*x)*(1-z*z);let y=p[1]+(top?.030*Math.max(0,e):-.0);if(top)y-=.034*Math.exp(-((x-.05)**2*3.2+(z+.12)**2*2.6));return[p[0],y,p[2]+(p[2]>0?.018*(1-x*x):0)]}),{...m,col:[1.1,1.1,1.1]},p=>X(add(p,[0,.385,.065])));
 // arms: one scroll swept from the outside back to the front, closed at both ends
 const prof=[];for(let i=0;i<=14;i++){const a=mix(-.62*Math.PI,.86*Math.PI,i/14);prof.push([Math.sin(a)*.088,.555+Math.cos(a)*.078])}
 for(const s of[-1,1]){const P=[[.052,.14],[.052,.30],[.050,.44],...prof.slice().reverse().filter(q=>q[1]>.485||q[0]<0),[-.050,.44],[-.052,.30],[-.052,.14]],zs=[0,-.24,-.05,.14,.27,.345,.362,.368],sc=[1,1,1,1,1,1,.965,.90];
  const f=(i,k)=>{const q=P[i];return[s*(px+q[0]*sc[k]),.14+(q[1]-.14)*(k>5?mix(1,sc[k],.35):1),k?zs[k]+.02*Math.exp(-Math.pow((q[1]-.56)/.1,2))*(k>4?1:0):rear(q[1])+.004]};
  emit(grid(P.map((_,i)=>i),zs.map((_,k)=>k),f,(i,k)=>[i*.08,zs[k]*2]),{...m,crease:.9},X);
  const ring=(k,e)=>P.map(q=>[s*(px+mix(q[0],0,k)*.90),mix(.14+(q[1]-.14)*mix(1,.9,.35),q[1]>.47?.555:q[1],k),.368+.02*Math.exp(-Math.pow((q[1]-.56)/.1,2))+e]);const rs=[ring(0,0),ring(.10,.004),ring(.16,-.004),ring(1,.002)];
  emit(grid(P.map((_,i)=>i),[0,1,2,3],(i,k)=>rs[k][i],(i,k)=>[i*.08,k*.1]),{...m,col:[.95,.95,.95],crease:.6,hull:false,o:X([s*px,.4,6])},X);
  emit(ball(.017,8,5,[1,1,.6]),{...hard,col:C.brass,hull:false},p=>X(add(p,[s*px,.555,.392])));
  const rc=(k,e)=>P.map(q=>{const y=mix(q[1],q[1]>.47?.555:.40,k);return[s*(px+q[0]*(1-k)),y,rear(y)+.004-e]}),rr=[rc(0,0),rc(.10,.009),rc(.55,.013),rc(1,.013)];
  emit(grid(P.map((_,i)=>i),[0,1,2,3],(i,k)=>rr[k][i],(i,k)=>[i*.08,k*.1]),{...m,crease:1.2,hull:false,o:X([s*px,.5,-6])},X);
  // the wing: one skin that comes out of the padded back, round its own front edge and all the way to the outside back
  const WD=[[.49,.345],[.55,.315],[.61,.268],[.68,.240],[.76,.236],[.84,.236],[.91,.222],[.97,.190],[1.015,.150],[1.05,.105],[1.075,.062],[1.09,.030]],co=y=>y>1.015?Math.sqrt(Math.max(0,.0064-(y-1.015)**2)):.08;
  const sec=k=>{if(k==WD.length)return Array(16).fill([.285,1.094,zc(1.094)-.01]);const[y,D]=WD[k],xo=.272+co(y),xi=Math.min(.287,xo-.045),r=(xo-xi)/2,fl=z=>.040*Math.pow(cl(z/.25),1.3),zf=D-r,o=[];
   for(const q of[0,.35,.7])o.push([xi+fl(mix(.0,zf,q)),mix(.0,zf,q)]);for(let i=0;i<=5;i++){const a=Math.PI*(1-i/5);o.push([(xi+xo)/2+fl(zf)+Math.cos(a)*r,zf+Math.sin(a)*r])}for(const q of[.3,.6,.85])o.push([xo+fl(mix(zf,-.055,q)),mix(zf,-.055,q)]);
   o.push([xo,-.058],[xo-.006,-.074],[xo-.020,-.083],[xo-.05,-.080]);return o.map(p=>[p[0],y,p[1]+zc(y)])};
  const SC=Array.from({length:WD.length+1},(_,k)=>sec(k));
  emit(grid(lin(15).map((_,i)=>i),SC.map((_,k)=>k),(i,k)=>{const p=SC[k][i];return[s*p[0],p[1],p[2]]},(i,k)=>[i*.12,SC[k][0][1]*3]),{...m,o:'vol',crease:1.3},X)}
 // padded, buttoned inside back
 const top=x=>1.115+.045*Math.cos(cl(x/.32,-1,1)*Math.PI*.5),topC=x=>{x=Math.abs(x);return x<.236?top(x)-.035:Math.min(top(x)-.035,1.015+Math.sqrt(Math.max(0,.0073-(x-.236)**2)))},bx=(x,y,z)=>[x,y,z+zc(y)],tx=.105,ty=.135;
 const tuft=(x,y)=>{const a=x/tx+(y-.62)/ty,b=x/tx-(y-.62)/ty,e=ss(.30,.245,Math.abs(x))*ss(top(x)-.04,top(x)-.12,y)*ss(.50,.56,y);return .030*Math.pow(Math.abs(Math.sin(a*Math.PI)*Math.sin(b*Math.PI)),.38)*e+(1-e)*.018};
 emit(grid(lin(26,-.300,.300),lin(26,.36,1),(x,v)=>{const y=v>=.999?topC(x):mix(.42,topC(x),(v-.36)/.64);return bx(x,y,.045+tuft(x,y)*1.25)},(x,v)=>[x*3,v*3]),{...m,o:X([0,.8,5]),hull:false},X);
 for(let j=0;j<5;j++)for(let i=-3;i<=3;i++){const o=j%2?.5:0,x=(i+o)*tx,y=.62+j*ty*.5,a=x/tx+(y-.62)/ty,b=x/tx-(y-.62)/ty;if(Math.abs(x)>.245||y>top(x)-.11||Math.abs(a-Math.round(a))>.01||Math.abs(b-Math.round(b))>.01)continue;emit(lathe([[.0115,0],[.009,.005],[0,.007]],6),{...m,layer:0,col:[1.2,1.2,1.2],gloss:.5,hull:false,o:X([0,.8,5])},p=>X(bx(x+p[0],y+p[2],.050+p[1])))}
 // the roll over the top, running down behind the wings
 {const path=[[-.314,.93],[-.314,.98]];for(let i=0;i<5;i++){const a=Math.PI*(1-i/4*.42);path.push([-.236+Math.cos(a)*.078,1.015+Math.sin(a)*.082])}for(let i=0;i<=8;i++){const x=mix(-.205,.205,i/8);path.push([x,top(x)-.035])}const n0=path.length;for(let i=6;i>=0;i--)path.push([-path[i][0],path[i][1]]);
  const nrmP=i=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=nrm([b[0]-a[0],b[1]-a[1],0]);return[-t[1],t[0]]};
  emit(grid(path.map((_,i)=>i),lin(8),(i,v)=>{const n=nrmP(i),a=mix(-.15,1.0,v)*Math.PI,o=Math.sin(a)*.041,z=Math.cos(a)*.074;return bx(path[i][0]+n[0]*o,path[i][1]+n[1]*o,-.008+z)},(i,v)=>[i*.1,v*.3]),{...m,o:'vol',crease:3},X)}
 // the outside back, which is all anyone sees once the chair has turned: two padded panels sewn down the middle, corded and nailed round the edge
 const hw=y=>.390-.046*ss(.47,.53,y),yb=.146,pad=(u,v)=>(1-Math.pow(Math.abs(u),5))*(1-Math.pow(Math.abs(2*v-1),7)),rz=(x,y)=>{const h=hw(y),t=topC(Math.min(Math.abs(x),.33)),u=x/h,v=cl((y-yb)/(t-yb));return -.079-.024*pad(u,v)+.013*Math.exp(-Math.pow(x/.018,2))*pad(0,v)};
 const us=[-1,-.95,-.82,-.55,-.28,-.10,-.045,0,.045,.10,.28,.55,.82,.95,1],vs=[0,.03,.09,.2,.33,.40,.45,.56,.70,.84,.93,.975,1];
 emit(grid(us,vs,(u,v)=>{let y=mix(yb,topC(0),v);let x=u*hw(y);y=mix(yb,topC(Math.min(.33,Math.abs(u)*.344)),v);x=u*hw(y);return bx(x,y,rz(x,y))},(u,v)=>[u*1.1,v*3]),{...m,col:(p,t)=>Math.abs(t[0])<.01?[.45,.45,.45]:V,o:X([0,.6,-5]),hull:false,crease:3},X);
 const rim=(e)=>{const p=[];for(let y=yb+.012;y<.99;y+=.02)p.push([-(hw(y)-e),y]);for(let i=0;i<=8;i++){const a=Math.PI*(1-i/8*.42);p.push([-.236+Math.cos(a)*(.108-e),1.0+Math.sin(a)*(.103-e)])}for(let i=0;i<=10;i++){const x=mix(-.19,0,i/10);p.push([x,topC(x)+.012-e])}for(let i=p.length-2;i>=0;i--)p.push([-p[i][0],p[i][1]]);return p};
 const walk=(p,st)=>{const o=[p[0]];let d=0;for(let i=1;i<p.length;i++){let a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);while(d+l>=st){const t=(st-d)/l;a=[mix(a[0],b[0],t),mix(a[1],b[1],t)];o.push(a);l=Math.hypot(b[0]-a[0],b[1]-a[1]);d=0}d+=l}return o};
 {const p=walk(rim(.012),.058);emit(grid(p.map((_,i)=>i),lin(5),(i,v)=>{const a=v*TAU,q=p[i],A=p[Math.max(0,i-1)],B=p[Math.min(p.length-1,i+1)],t=nrm([B[0]-A[0],B[1]-A[1],0]),x=q[0]-t[1]*Math.cos(a)*.0075,y=q[1]+t[0]*Math.cos(a)*.0075;return bx(x,y,-.087-Math.sin(a)*.0075)},(i,v)=>[i*.2,v*.1]),{...m,col:[1.7,1.7,1.7],crease:3,hull:false,o:'vol'},X)}
 for(const q of walk(rim(.040),.047))emit(lathe([[.0088,0],[.0062,.0045],[0,.0066]],6),{...hard,col:C.brass,crease:3,hull:false,o:X([0,.6,-5])},p=>X(bx(q[0]+p[0],q[1]+p[2],rz(q[0],q[1])-.001-p[1])));
 // turned feet
 for(const i of[-1,1])for(const j of[-1,1])emit(lathe([[0,0],[.016,0],[.020,.02],[.030,.055],[.034,.085],[.024,.10],[.032,.112],[.032,.145]],8),{...hard,col:C.mahog,gloss:.8,crease:.9},p=>X(add(p,[i*.275,0,j*.285+.02])))}
// ---------------------------------------------------------------- the viewer
const spline=(P,t)=>{const n=P.length-1,k=Math.min(n-1,Math.floor(t*n)),f=t*n-k,g=i=>P[cl(i,0,n)],a=g(k-1),b=g(k),c=g(k+1),d=g(k+2);return b.map((_,i)=>.5*(2*b[i]+(c[i]-a[i])*f+(2*a[i]-5*b[i]+4*c[i]-d[i])*f*f+(3*b[i]-a[i]-3*c[i]+d[i])*f*f*f))};
const tube=(P,nu,ts,disp,up0,uvs)=>{const fr=[];let up=up0;for(const t of ts){const a=spline(P,t),T=nrm(sub(spline(P,Math.min(1,t+.004)).slice(0,3),spline(P,Math.max(0,t-.004)).slice(0,3)));up=nrm(add(up,T,-dot(up,T)));fr.push({c:a.slice(0,3),r:a[3],T,up,sd:cross(T,up)})}
 let L=[0];for(let i=1;i<fr.length;i++)L.push(L[i-1]+len(sub(fr[i].c,fr[i-1].c)));
 return grid(lin(nu),ts.map((_,i)=>i),(u,i)=>{const f=fr[i],a=u*TAU-Math.PI,d=add(mul(f.up,Math.cos(a)),f.sd,Math.sin(a));return add(f.c,d,f.r*(disp?disp(a,L[i],ts[i],f):1))},(u,i)=>[u*uvs[0],L[i]*uvs[1]])};
const THIGH=s=>[[-.095,.690,-.02,.112],[-.120,.705,-.30,.114],[-.150,.730,-.62,.108],[-.186,.768,-.96,.099],[-.214,.795,-1.20,.0905],[-.226,.775,-1.325,.0865],[-.228,.680,-1.392,.082],[-.224,.45,-1.415,.077],[-.220,.22,-1.425,.076],[-.218,.075,-1.43,.086]].map(p=>[p[0]*-s,p[1],p[2]-(s>0?.028:0),p[3]]);
function legs(){for(const s of[-1,1]){const sd=s*7.3,P=THIGH(s);const ts=[0,.10,...lin(24,.17,.60),...lin(5,.645,.98),1];
  const disp=(a,l,t)=>{const top=Math.cos(a);const kn=Math.exp(-Math.pow((t-.52)/.10,2)),hip=ss(.42,.12,t),sh=ss(.62,.8,t);
   let d=0;// long drag folds from the hip, tight wrinkles behind the knee, a soft pressed crease on top
   d+=.030*Math.pow(ridge(a*1.15+t*7+sd,t*4.5-a*.5,sd),3)*(.35+hip);d+=.045*Math.pow(ridge(t*26+Math.cos(a)*1.6+sd,a*.8,sd+3),3)*Math.exp(-Math.pow((t-.44)/.09,2))*ss(.6,-.5,top);
   d+=.055*Math.pow(ridge(t*15+a*.7*s,a*.7+9,sd+5),4)*ss(.5,.1,Math.abs(t-.33))*ss(1.05,.35,top);d+=.03*Math.exp(-Math.pow(a/.10,2))*ss(.60,.46,t);d+=.05*Math.pow(ridge(t*18,a*.9,sd+8),3)*sh;d+=.02*kn*top;
   return 1+d-.03};
  emit(tube(P,26,ts,disp,[0,1,0],[1,1]),{part:PART.legs,layer:T.twill,ord:ORD.body,col:C.trouser,gloss:.05,crease:3},null);
  emit(rbox([.098,.085,.27],.040,[1,1,2],1),{part:PART.legs,ord:ORD.body,col:[.12,.05,.04],gloss:.8},at(s*.225,.043,-1.50,-s*.10))}
 // the viewer's own seat, only ever glimpsed between the knees
 emit(rbox([.62,.20,.80],.05,[2,1,2],1),{part:PART.legs,layer:T.cloth,ord:ORD.body,col:[.16,.035,.045]},at(0,.52,-.42));
 emit(rbox([.40,.30,.34],.12,[1,1,1]),{part:PART.legs,layer:T.twill,ord:ORD.body,col:C.trouser},at(0,.74,-.08))}
// hand frame: f forward along the fingers, r toward the thumb, u out of the back of the hand
const HAND={mcp:[[.094,.0300,.006],[.099,.0095,.009],[.094,-.0115,.007],[.083,-.0305,.002]],len:[.081,.091,.084,.066],rad:[[.0098,.0086,.0078,.0068],[.0100,.0088,.0079,.0069],[.0096,.0084,.0076,.0066],[.0084,.0073,.0066,.0058]]};
function handModel(pose){const F=[];HAND.mcp.forEach((m,i)=>{let d=pose.spread[i],b=pose.bend[i][0],p=m.slice();const J=[p];[.45,.31,.24].forEach((q,k)=>{const L=HAND.len[i]*q*1.08;b+=k?pose.bend[i][k]:0;p=add(p,[Math.cos(b)*Math.cos(d)*L,Math.cos(b)*Math.sin(d)*L,-Math.sin(b)*L]);J.push(p)});F.push(J)});
 const Th=pose.thumb,R=HAND.rad,tr=[.0150,.0122,.0112,.0088];
 const f=q=>{const p=[q[0],q[1],q[2]+q[1]*q[1]*pose.arch];let palm=1e9;for(let i=0;i<4;i++){const m=HAND.mcp[i];palm=smin(palm,cone(p,[-.005,m[1]*.52,-.001],add(m,[0,0,-.0055]),.0145,.0125),.016)}
  palm=smin(palm,cone([p[0],p[1]*.74,p[2]],[-.09,0,0],[.0,0,0],.0215,.0195),.014);palm=smin(palm,cone(p,[.012,.018,-.007],Th[1],.0165,.0135),.018);palm=smin(palm,cone(p,[.02,-.026,-.008],[.07,-.030,-.006],.0125,.0115),.014);
  let th=cone(p,Th[0],Th[1],tr[0],tr[1]);th=smin(th,cone(p,Th[1],Th[2],tr[1],tr[2]),.004);th=smin(th,cone(p,Th[2],Th[3],tr[2]*.97,tr[3]),.004);palm=smin(palm,th,.012);
  let fg=1e9;for(let i=0;i<4;i++){const J=F[i],r=R[i];let d=cone(p,J[0],J[1],r[0]*1.03,r[1]);d=smin(d,cone(p,J[1],J[2],r[1]*1.05,r[2]),.003);d=smin(d,cone(p,J[2],J[3],r[2]*1.02,r[3]),.003);d=smin(d,len(sub(p,add(J[0],[-.001,0,.0025])))-.0098,.006);fg=smin(fg,d,.0022)}
  return smin(palm,fg,.009)};return{f,F,Th}}
const legPts=[-1,1].map(s=>{const P=THIGH(s);return Array.from({length:121},(_,i)=>spline(P,i/120))}),legD=(p,s)=>{let m=9;for(const q of legPts[s<0?0:1])m=Math.min(m,Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])-q[3]*1.03);return m};
function arms(){for(const s of[-1,1]){// s=-1 left hand (thumb toward +x)
  const pose=s<0?{spread:[.10,.01,-.075,-.19],bend:[[.10,.24,.18],[.09,.27,.20],[.12,.28,.20],[.15,.26,.18]],thumb:[[.022,.024,-.006],[.052,.052,-.009],[.081,.064,-.013],[.106,.066,-.019]],arch:3.6}
   :{spread:[.055,-.01,-.06,-.15],bend:[[.16,.36,.26],[.15,.42,.30],[.17,.44,.30],[.20,.40,.26]],thumb:[[.022,.024,-.006],[.054,.050,-.010],[.084,.056,-.015],[.108,.052,-.022]],arch:3.6};
  const W=s<0?[-.236,.90,-1.055]:[.232,.90,-1.015],f=nrm(s<0?[.16,.03,-1]:[-.20,.03,-1]),up=nrm([s*.05,1,.02]),u=nrm(add(up,f,-dot(up,f))),r0=cross(f,u),r=mul(r0,s<0?1:-1);// thumb side is inward
  const to=p=>add(add(add(W,f,p[0]),r,p[1]),u,p[2]);
  for(let k=0;k<60;k++){const c=Math.min(...[[.03,0],[.07,.02],[.07,-.02],[.095,0]].map(([a,b])=>legD(to([a,b,-.0165-b*b*pose.arch]),s)));W[1]-=c*.5}W[1]+=.001;
  HAND.mcp.forEach((m,i)=>{let p=m.slice(),b=0;const d=pose.spread[i],nb=[];[.45,.31,.24].forEach((q,k)=>{const L=HAND.len[i]*q*1.08;let best=b-.35;for(let a=b-.34;a<b+(k?.34:.20);a+=.02){const e=add(p,[Math.cos(a)*Math.cos(d)*L,Math.cos(a)*Math.sin(d)*L,-Math.sin(a)*L]);if(legD(to([e[0],e[1],e[2]-e[1]*e[1]*pose.arch]),s)<HAND.rad[i][k+1]*.93)break;best=a}nb.push(best-b);b=best;p=add(p,[Math.cos(b)*Math.cos(d)*L,Math.cos(b)*Math.sin(d)*L,-Math.sin(b)*L])});pose.bend[i]=nb});
  const hm=handModel(pose),nx=n=>nrm(add(add(mul(f,n[0]),r,n[1]),u,n[2]));
  let R=nets(hm.f,[-.075,-.075,-.045],[.20,.095,.035],FAST?.0040:.0034);const knuck=[...hm.F.flatMap(J=>[J[0],J[1],J[2]]),...hm.Th.slice(1,3)];
  const skin=(pw,t,p)=>{let k=0;for(const q of knuck)k+=Math.exp(-Math.pow(len(sub(p,q))/.011,2));const tip=Math.max(0,...hm.F.map(J=>1-len(sub(p,J[3]))/.022));return mixv(C.skin,[.63,.33,.245],cl(k*.30+tip*.5))};
  const gr=R.gr;R=cull(R,(p,n)=>p[0]>-.066&&p[2]>-.034&&!(n[2]<-.6));R=decimate(R,1800);R.p=R.p.map(p=>add(p,gr(p),-hm.f(p)*.8));R.n=R.p.map(gr);R.t=R.p.map(p=>[p[0]*6,p[1]*6]);
  emit(R,{part:PART.arms,ord:ORD.body,col:skin,gloss:.28,nx,o:'vol'},to);
  // nails
  const nail=(J2,J3,w,l)=>{const T=nrm(sub(J3,J2)),sd=nrm(cross([0,0,1],T)),n=nrm(cross(T,sd));const g=(u,v)=>{const e=Math.sqrt(1-.55*Math.pow(Math.abs(v*2-1),4));let q=add(add(add(J3,T,mix(-.0085,.0058,v)*l),sd,u*w*e),n,.010);q[2]-=q[1]*q[1]*pose.arch;for(let i=0;i<5;i++){const d=hm.f(q);const G=nrm([hm.f(add(q,[1e-4,0,0]))-d,hm.f(add(q,[0,1e-4,0]))-d,hm.f(add(q,[0,0,1e-4]))-d]);q=add(q,G,-(d-.0005))}return q};
   emit(grid([-1,-.5,0,.5,1],[0,.3,.7,1],g),{part:PART.arms,ord:ORD.body,col:(p,t)=>t[1]>.9?[.86,.72,.56]:[.80,.53,.42],gloss:.8,hull:false,o:add(EYE,[0,0,0])},to)};
  hm.F.forEach((J,i)=>nail(J[2],J[3],HAND.rad[i][3]*.78,1));if(s<0)nail(hm.Th[2],hm.Th[3],.0076,1.15);
  // sleeve, turned-back cuff, a line of shirt
  const el=[s*.52,.905,-.36],w0=add(W,f,-.075),dir=nrm(sub(w0,el));const P=[[...add(el,dir,-.12),.074],[...el,.070],[...mixv(el,w0,.35),.064],[...mixv(el,w0,.7),.055],[...w0,.0475]];const sd=s*3.1;
  emit(tube(P,20,[...lin(3,0,.3),...lin(17,.36,1)],(a,l,t)=>1+.10*Math.pow(ridge(t*17+Math.cos(a+1)*1.3+sd,a*.9,sd),3)*(.35+.65*ss(.45,.95,t))+.05*Math.pow(ridge(a*1.6+t*6,t*3,sd+4),3)-.04,[0,1,0],[1,3]),{part:PART.arms,layer:T.knit,ord:ORD.body,col:C.sleeve,gloss:.04,crease:3});
  const cf=[[0,.0465],[.0,.0520],[.004,.0545],[.022,.0550],[.043,.0540],[.047,.0515],[.047,.0455],[.040,.044]],sh=[[.040,.0425],[.058,.0420],[.0605,.0405],[.0605,.0385],[.045,.037]];
  const loft=(pr,nu)=>{const sdv=cross(dir,u),U=nrm(cross(sdv,dir));return grid(lin(nu),pr.map((_,i)=>i),(q,i)=>{const a=q*TAU,[l,rr]=pr[i];return add(add(add(add(w0,dir,l-.012),U,Math.cos(a)*rr*.88),nrm(sdv),Math.sin(a)*rr),U,.002)},(q,i)=>[q,pr[i][0]*3])};
  emit(loft(cf,20),{part:PART.arms,layer:T.knit,ord:ORD.body,col:mul(C.sleeve,1.15),crease:.9});emit(loft(sh,20),{part:PART.arms,ord:ORD.body,col:C.cuff,crease:.9})}}
shell();trims();windowObj();door();table();lamp();plant();picture();clock();book();extras();const c0=OBJ.nv;chair();const c1=OBJ.nv;legs();arms();
// ---------------------------------------------------------------- triangles for the tracer
// tri: v0,e1,e2 ; meta: a,b,c point ids or surface; albedo ; two-sided flag ; emission skipped
const NO=OBJ.nv,texOff=[];let NP=NO;for(const s of SURF){texOff.push(NP);NP+=s.w*s.h}
function points(chairK){const P=new Float32Array(NP*3),N=new Float32Array(NP*3);P.set(OBJ.p);N.set(OBJ.n);if(chairK)rotChair(P,N,chairK);
 for(let i=0;i<NO;i++)if(OBJ.i[i*4]!=PART.window&&OBJ.i[i*4]!=PART.door&&OBJ.i[i*4]!=PART.gap){P[i*3]=cl(P[i*3],-2.985,2.985);P[i*3+1]=cl(P[i*3+1],.004,2.885);P[i*3+2]=cl(P[i*3+2],-5.985,1.485);const ly=OBJ.i[i*4+1],pt=OBJ.i[i*4];if((pt==PART.trim||pt==PART.symm)&&P[i*3+2]<-5.84&&Math.abs(P[i*3])>2.84){P[i*3]-=Math.sign(P[i*3])*.07;P[i*3+2]+=.07}if(ly==T.clock||ly==T.print||pt==PART.lidU||pt==PART.lidL)P[i*3+2]+=.040}
 SURF.forEach((s,k)=>{const n=cross(s.u,s.v);for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){const p=add(add(s.o,s.u,cl(i/(s.w-1),.0006,.9994)*s.U),s.v,cl(j/(s.h-1),.0012,.9988)*s.V),q=(texOff[k]+j*s.w+i)*3;P.set(p,q);N.set(n,q)}});return{P,N}}
const CHA=[0,.25,.5,.75,1];const chairTurn=k=>-(Math.PI+G.chairA)*k*-1; // facing the viewer -> square to the back wall
function rotChair(P,N,k){const a=-chairTurn(k),c=Math.cos(a),s=Math.sin(a),o=G.chair;for(let i=c0;i<c1;i++){const x=P[i*3]-o[0],z=P[i*3+2]-o[2];P[i*3]=x*c+z*s+o[0];P[i*3+2]=-x*s+z*c+o[2];const u=N[i*3],w=N[i*3+2];N[i*3]=u*c+w*s;N[i*3+2]=-u*s+w*c}}
const MOVABLE=new Set([PART.table,PART.extras,PART.plant,PART.picture,PART.clock,PART.lampbase,PART.bookL,PART.bookR,PART.chair]);
function triangles(chairK,bare,nowin){const {P}=points(chairK),T=[],D=[];const wallAlb=[.50,.40,.30].map((_,i)=>mix([.90,.80,.60][i],[.36,.045,.07][i],.46));
 const skip=new Set([...(nowin?[PART.window,PART.curtain]:[]),PART.pane,PART.gap,PART.lidU,PART.lidL,PART.hourH,PART.minH,PART.secH,PART.page,PART.spine]);
 const chairC=C.teal;for(let i=0;i<OBJ.x.length;i+=3){const a=OBJ.x[i],b=OBJ.x[i+1],c=OBJ.x[i+2],pt=OBJ.i[a*4];if(skip.has(pt)||OBJ.i[a*4+3]>=2&&OBJ.i[a*4+3]<4||bare&&MOVABLE.has(pt))continue;let q=[OBJ.c[a*4],OBJ.c[a*4+1],OBJ.c[a*4+2]];if(pt==PART.chair&&OBJ.i[a*4+3]<4)q=q.map((x,k)=>x*chairC[k]);
  const f=pt==PART.shade?3:OBJ.sheet[a]?1:0;T.push([a,b,c].map(v=>[P[v*3],P[v*3+1],P[v*3+2]]));D.push([a,b,c,f,q])}
 for(let i=0;i<SHELL.x.length;i+=3){const v=[SHELL.x[i],SHELL.x[i+1],SHELL.x[i+2]],id=SHELL.i[v[0]*4];if(id>=10&&!(nowin&&id==12))continue;const s=id==12?1:id,k=s;const q=s==4?[.22,.09,.05]:s==5?[.60,.54,.44]:wallAlb;T.push(v.map(w=>[SHELL.p[w*3],SHELL.p[w*3+1],SHELL.p[w*3+2]]));D.push([-1-k,0,0,0,q])}
 return{T,D}}
function buildBVH(T,D){const n=T.length,c=new Float64Array(n*3),lo=new Float64Array(n*3),hi=new Float64Array(n*3);for(let i=0;i<n;i++)for(let a=0;a<3;a++){const x=T[i][0][a],y=T[i][1][a],z=T[i][2][a];lo[i*3+a]=Math.min(x,y,z);hi[i*3+a]=Math.max(x,y,z);c[i*3+a]=(lo[i*3+a]+hi[i*3+a])/2}
 const id=Array.from({length:n},(_,i)=>i),B=[],I=[],ord=[];
 const rec=(s)=>{const me=B.length/6;const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9],cb=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const i of s)for(let a=0;a<3;a++){b[a]=Math.min(b[a],lo[i*3+a]);b[a+3]=Math.max(b[a+3],hi[i*3+a]);cb[a]=Math.min(cb[a],c[i*3+a]);cb[a+3]=Math.max(cb[a+3],c[i*3+a])}
  B.push(...b);I.push(0,0);let best=1e30,ax=-1,cut=0;const K=12;if(s.length>3)for(let a=0;a<3;a++){const w=cb[a+3]-cb[a];if(w<1e-7)continue;const bn=Array.from({length:K},()=>[0,1e9,1e9,1e9,-1e9,-1e9,-1e9]);for(const i of s){const q=bn[Math.min(K-1,Math.floor((c[i*3+a]-cb[a])/w*K))];q[0]++;for(let e=0;e<3;e++){q[1+e]=Math.min(q[1+e],lo[i*3+e]);q[4+e]=Math.max(q[4+e],hi[i*3+e])}}
   const ar=q=>{const x=q[4]-q[1],y=q[5]-q[2],z=q[6]-q[3];return q[0]?x*y+y*z+z*x:0},mg=(p,q)=>[p[0]+q[0],Math.min(p[1],q[1]),Math.min(p[2],q[2]),Math.min(p[3],q[3]),Math.max(p[4],q[4]),Math.max(p[5],q[5]),Math.max(p[6],q[6])];
   for(let k=1;k<K;k++){let l=[0,1e9,1e9,1e9,-1e9,-1e9,-1e9],r=l.slice();for(let e=0;e<K;e++)e<k?l=mg(l,bn[e]):r=mg(r,bn[e]);if(!l[0]||!r[0])continue;const v=ar(l)*l[0]+ar(r)*r[0];if(v<best){best=v;ax=a;cut=cb[a]+w*k/K}}}
  if(ax<0){I[me*2]=ord.length;I[me*2+1]=s.length;ord.push(...s);return me}
  const l=[],r=[];for(const i of s)(c[i*3+ax]<cut?l:r).push(i);if(!l.length||!r.length){I[me*2]=ord.length;I[me*2+1]=s.length;ord.push(...s);return me}
  rec(l);const q=rec(r);I[me*2]=q;I[me*2+1]=-1-ax;return me};rec(id);
 const sab=(A,x)=>{const o=new A(new SharedArrayBuffer(x.length*A.BYTES_PER_ELEMENT));o.set(x);return o};const V=new Float32Array(n*9),Q=new Int32Array(n*4),A=new Float32Array(n*3);
 ord.forEach((i,k)=>{const[a,b,c]=T[i];V.set([...a,...sub(b,a),...sub(c,a)],k*9);const d=D[i];Q.set([d[0],d[1],d[2],d[3]],k*4);A.set(d[4],k*3)});
 return{box:sab(Float32Array,B),node:sab(Int32Array,I),tri:sab(Float32Array,V),meta:sab(Int32Array,Q),alb:sab(Float32Array,A)}}
// ---------------------------------------------------------------- tracing (runs in workers)
function tracer(S){const{box,node,tri,meta}=S,st=new Int32Array(96);const hit={t:0,i:-1,u:0,v:0,back:false};
 // skipShade: rays that start on the glowing cloth ignore it
 hit.cast=(ox,oy,oz,dx,dy,dz,tmax,any,skipShade)=>{const ix=1/dx,iy=1/dy,iz=1/dz;let sp=0,n=0,T=tmax;hit.i=-1;
  for(;;){const b=n*6;let a=(box[b]-ox)*ix,c=(box[b+3]-ox)*ix,t0=a<c?a:c,t1=a<c?c:a;a=(box[b+1]-oy)*iy;c=(box[b+4]-oy)*iy;t0=Math.max(t0,a<c?a:c);t1=Math.min(t1,a<c?c:a);a=(box[b+2]-oz)*iz;c=(box[b+5]-oz)*iz;t0=Math.max(t0,a<c?a:c);t1=Math.min(t1,a<c?c:a);
   if(t1>=Math.max(t0,0)-1e-6&&t0<T){const cnt=node[n*2+1];if(cnt<0){const ax=-1-cnt,d=ax==0?dx:ax==1?dy:dz;if(d>0){st[sp++]=node[n*2];n=n+1}else{st[sp++]=n+1;n=node[n*2]}continue}
    for(let k=node[n*2],e=k+cnt;k<e;k++){if(skipShade&&meta[k*4+3]==3)continue;const q=k*9,e1x=tri[q+3],e1y=tri[q+4],e1z=tri[q+5],e2x=tri[q+6],e2y=tri[q+7],e2z=tri[q+8];const px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;if(det>-1e-12&&det<1e-12)continue;const f=1/det,sx=ox-tri[q],sy=oy-tri[q+1],sz=oz-tri[q+2],u=(sx*px+sy*py+sz*pz)*f;if(u<0||u>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=(dx*qx+dy*qy+dz*qz)*f;if(v<0||u+v>1)continue;const t=(e2x*qx+e2y*qy+e2z*qz)*f;if(t>1e-5&&t<T){if(any)return true;T=t;hit.i=k;hit.u=u;hit.v=v;hit.t=t;hit.back=det<0}}}
   if(!sp)break;n=st[--sp]}return hit.i>=0};return hit}
const R2=i=>[(.5+i*.7548776662)%1,(.5+i*.5698402910)%1];
const basis=n=>{const s=n[2]>=0?1:-1,a=-1/(s+n[2]),b=n[0]*n[1]*a;return[[1+s*n[0]*n[0]*a,s*b,-s*n[0]],[b,s+n[1]*n[1]*a,-n[1]]]};
const NB=FAST?20:56,NS=FAST?32:96,NW=FAST?24:144,NM=FAST?8:24,NG=FAST?160:900;
const RADB=.030,IB=2.1,SHL=5.2; // bulb radius, bulb intensity (light level at 1 m), cloth radiance
function surfLookup(E,ch,k,tri,meta,hit){}
if(!isMainThread){const{S,P,N,D,E,out,flags,ids}=workerData;const h=tracer(S),{meta,alb}=S,L=G.lamp,Sh=G.shade,w=G.win;
 const bulb=[],cloth=[],win=[],moon=[],hem=[];for(let i=0;i<NB;i++){const[a,b]=R2(i),z=1-2*a,r=Math.sqrt(1-z*z);bulb.push([r*Math.cos(b*TAU)*RADB,z*RADB,r*Math.sin(b*TAU)*RADB])}
 for(let i=0;i<NS;i++){const[a,b]=R2(i),v=a,r=mix(Sh.r0,Sh.r1,v)+.004,t=b*TAU,sl=(Sh.r0-Sh.r1)/(Sh.y1-Sh.y0),q=Math.hypot(1,sl);cloth.push([L[0]+Math.cos(t)*r,mix(Sh.y0,Sh.y1,v),L[2]+Math.sin(t)*r,Math.cos(t)/q,sl/q,Math.sin(t)/q,r/.19])}
 for(let i=0;i<NW;i++){const[a,b]=R2(i);win.push([mix(w.y0,w.y1,a),mix(w.z0,w.z1,b)])}for(let i=0;i<NM;i++){const[a,b]=R2(i),r=Math.sqrt(a)*.016,B=basis(G.moon);moon.push(nrm(add(add(G.moon,B[0],Math.cos(b*TAU)*r),B[1],Math.sin(b*TAU)*r)))}
 for(let i=0;i<NG;i++){const[a,b]=R2(i),r=Math.sqrt(a);hem.push([r*Math.cos(b*TAU),r*Math.sin(b*TAU),Math.sqrt(1-a)])}
 const area=TAU*(Sh.r0+Sh.r1)/2*Math.hypot(Sh.y1-Sh.y0,Sh.r0-Sh.r1),WA=(w.y1-w.y0)*(w.z1-w.z0);
 parentPort.on('message',({job,a,b})=>{for(let z=a;z<b;z++){const i=ids?ids[z]:z,q=i*3,nx=N[q],ny=N[q+1],nz=N[q+2],ox=P[q]+nx*.0025,oy=P[q+1]+ny*.0025,oz=P[q+2]+nz*.0025,isShade=flags[i]&2;
   if(job=='direct'){let d=0;for(const s of bulb){let x=L[0]+s[0]-ox,y=L[1]+s[1]-oy,z=L[2]+s[2]-oz,r2=x*x+y*y+z*z,r=Math.sqrt(r2),c=(x*nx+y*ny+z*nz)/r;if(c<=0)continue;if(!h.cast(ox,oy,oz,x/r,y/r,z/r,r-.001,true))d+=c/r2}
     d*=IB/NB;let e=0;if(!isShade)for(const s of cloth){let x=s[0]-ox,y=s[1]-oy,z=s[2]-oz,r2=x*x+y*y+z*z,r=Math.sqrt(r2),c=(x*nx+y*ny+z*nz)/r,k=-(x*s[3]+y*s[4]+z*s[5])/r;if(c<=0||k<=0)continue;if(!h.cast(ox,oy,oz,x/r,y/r,z/r,r-.004,true,true))e+=c*k*s[6]/Math.max(r2,.004)}
     D[i*4]=d+e*SHL*area/NS;
     let m=0;for(const s of moon){const c=s[0]*nx+s[1]*ny+s[2]*nz;if(c>0&&ox>-2.999&&!h.cast(ox,oy,oz,s[0],s[1],s[2],50,true))m+=c}D[i*4+1]=m/NM;
     let k=0;for(const s of win){let x=-3.0-ox,y=s[0]-oy,z=s[1]-oz,r2=x*x+y*y+z*z,r=Math.sqrt(r2),c=(x*nx+y*ny+z*nz)/r,g=-x/r;if(c<=0||g<=0)continue;if(!h.cast(ox,oy,oz,x/r,y/r,z/r,r+3,true))k+=c*g/Math.max(r2,.02)}D[i*4+2]=k*WA/NW}
   else{const[B,T]=basis([nx,ny,nz]);let l=0,m=0,k=0,ao=0,back=0;const jr=(i*.618034)%1*TAU*0,cj=Math.cos(jr),sj=Math.sin(jr);
     for(const s of hem){const u=s[0]*cj-s[1]*sj,v=s[0]*sj+s[1]*cj,w=s[2],dx=B[0]*u+T[0]*v+nx*w,dy=B[1]*u+T[1]*v+ny*w,dz=B[2]*u+T[2]*v+nz*w;if(!h.cast(ox,oy,oz,dx,dy,dz,60,false)){continue}
      const f=h.i*4,fl=meta[f+3];ao+=Math.exp(-h.t*2.4);if(h.back&&!(fl&1)){back++;continue}const a3=h.i*3,A0=alb[a3],A1=alb[a3+1],A2=alb[a3+2],Al=A0*.5+A1*.35+A2*.15,Ac=(A0+A1+A2)/3;let i0=meta[f],e0,e1,e2;
      if(i0<0){const s=SURF[-1-i0],q0=texOff[-1-i0],px=ox+dx*h.t-s.o[0],py=oy+dy*h.t-s.o[1],pz=oz+dz*h.t-s.o[2];const U=Math.round(cl((px*s.u[0]+py*s.u[1]+pz*s.u[2])/s.U)*(s.w-1)),V=Math.round(cl((px*s.v[0]+py*s.v[1]+pz*s.v[2])/s.V)*(s.h-1)),q=(q0+V*s.w+U)*4;e0=E[q];e1=E[q+1];e2=E[q+2]}
      else{const a=i0*4,b=meta[f+1]*4,c=meta[f+2]*4,g=1-h.u-h.v;e0=E[a]*g+E[b]*h.u+E[c]*h.v;e1=E[a+1]*g+E[b+1]*h.u+E[c+1]*h.v;e2=E[a+2]*g+E[b+2]*h.u+E[c+2]*h.v}
      l+=e0*Al;m+=e1*Ac;k+=e2*Ac}
     out[i*4]=l/NG;out[i*4+1]=m/NG;out[i*4+2]=k/NG;out[i*4+3]=back/NG>.22?-1:1-ao/NG}}
  parentPort.postMessage(1)});parentPort.postMessage(0)}
// ---------------------------------------------------------------- main
if(isMainThread){const t0=Date.now(),say=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(1)+'s',...a);
 const cnt={};for(let i=0;i<OBJ.x.length;i+=3){const p=OBJ.i[OBJ.x[i]*4];cnt[p]=(cnt[p]||0)+1}const hc={};for(let i=0;i<OBJ.hx.length;i+=3){const p=OBJ.i[OBJ.hx[i]*4];hc[p]=(hc[p]||0)+1}
 say('verts',NO,'shell',SHELL.nv,'tris obj',OBJ.x.length/3,'hull',OBJ.hx.length/3,'shell',SHELL.x.length/3,'total',(OBJ.x.length+OBJ.hx.length+SHELL.x.length)/3,'texels',NP-NO);
 for(const[k,v]of Object.entries(PART))if(cnt[v])process.stdout.write(`${k} ${cnt[v]}/${hc[v]||0}  `);console.log();
if(process.argv.includes('--stats'))process.exit(0);
 const NT=8,sf=(n)=>new Float32Array(new SharedArrayBuffer(n*4));
 const flags=new Uint8Array(new SharedArrayBuffer(NP));for(let i=0;i<NO;i++)flags[i]=(OBJ.sheet[i]?1:0)|(OBJ.i[i*4]==PART.shade?2:0);
 async function light(k,idList,E0,bare,nowin){const{P,N}=points(k),{T,D:DD}=triangles(k,bare,nowin),S=buildBVH(T,DD);const sP=sf(NP*3),sN=sf(NP*3);sP.set(P);sN.set(N);const D=sf(NP*4),E=sf(NP*4),out=sf(NP*4);let ids=null;if(idList){ids=new Int32Array(new SharedArrayBuffer(idList.length*4));ids.set(idList)}const n=ids?ids.length:NP;
  if(E0)for(let i=0;i<NP*4;i++)E[i]=E0[i];
  const W=[];await Promise.all(Array.from({length:NT},()=>new Promise(r=>{const w=new Worker(fileURLToPath(import.meta.url),{workerData:{fast:FAST,S,P:sP,N:sN,D,E,out,flags,ids}});W.push(w);w.once('message',r);w.on('error',e=>{throw e})})));
  const run=job=>new Promise(r=>{let next=0,live=0;const B=400,go=w=>{if(next>=n){if(!--live){W.forEach(v=>v.removeAllListeners('message'));r()}return}w.postMessage({job,a:next,b:Math.min(n,next+B)});next+=B};W.forEach(w=>{live++;w.on('message',()=>go(w));go(w)})});
  const each=f=>{if(ids)for(const i of ids)f(i);else for(let i=0;i<NP;i++)f(i)};
  await run('direct');fill(D,null,ids);each(i=>{D[i*4]=D[i*4]/(1+D[i*4]/2.6);for(let c=0;c<3;c++)E[i*4+c]=D[i*4+c]});say('chair',k,'direct');
  for(let b=0;b<(FAST?2:3);b++){await run('gather');fill(out,E,ids);each(i=>{for(let c=0;c<3;c++)E[i*4+c]=D[i*4+c]+out[i*4+c]})}say('chair',k,'bounced');
  W.forEach(w=>w.terminate());return{D,B:out,E}}
 // points buried inside other geometry borrow from their neighbours; then the gathered light is smoothed
 const adj=Array.from({length:NO},()=>[]);for(let i=0;i<OBJ.x.length;i+=3)for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(a!=b)adj[OBJ.x[i+a]].push(OBJ.x[i+b]);
 const bad=new Uint8Array(NP);
 function fill(A,E,ids){const L=ids?Array.from(ids).filter(i=>i<NO):Array.from({length:NO},(_,i)=>i);if(E){for(const i of L)bad[i]=A[i*4+3]<0?1:0;if(!ids)for(let i=NO;i<NP;i++)bad[i]=A[i*4+3]<0?1:0}
  for(const i of L)if((OBJ.i[i*4]==PART.trim||OBJ.i[i*4]==PART.symm)&&OBJ.p[i*3+2]<-5.80&&Math.abs(OBJ.p[i*3])>2.80)bad[i]=1;// mitred corners sit half inside each other
  let todo=L.filter(i=>bad[i]),done=new Set;for(let it=0;it<12&&todo.length;it++){const nx=[],set=[];for(const i of todo){let w=0,s=[0,0,0,0];for(const j of adj[i])if(!bad[j]||done.has(j)){w++;for(let c=0;c<4;c++)s[c]+=A[j*4+c]}if(w)set.push([i,s.map(x=>x/w)]);else nx.push(i)}for(const[i,s]of set){for(let c=0;c<4;c++)A[i*4+c]=s[c];done.add(i)}todo=nx}for(const i of todo)A[i*4+3]=.3;
  const HL=L.filter(i=>OBJ.i[i*4]==PART.arms);for(let it=0;it<(E?8:7);it++){const L_=it<(E?2:0)?L:HL,c2=new Float32Array(NO*4);for(const i of L_){let w=1.5,s=[0,1,2,3].map(c=>A[i*4+c]*1.5);for(const j of adj[i]){w++;for(let c=0;c<4;c++)s[c]+=A[j*4+c]}for(let c=0;c<4;c++)c2[i*4+c]=s[c]/w}for(const i of L_)for(let c=0;c<4;c++)A[i*4+c]=c2[i*4+c]}
  if(!ids)SURF.forEach((s,k)=>{const o=texOff[k],id=(x,y)=>o+cl(y,0,s.h-1)*s.w+cl(x,0,s.w-1);if(E)for(let it=0;it<16;it++){let left=0;for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const i=id(x,y);if(!bad[i])continue;let w=0,q=[0,0,0,0];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=id(x+a,y+b);if(j!=i&&!bad[j]){w++;for(let c=0;c<4;c++)q[c]+=A[j*4+c]}}if(w){for(let c=0;c<4;c++)A[i*4+c]=q[c]/w;if(A[i*4+3]<0)A[i*4+3]=.3;bad[i]=2}else left++}for(let i=o;i<o+s.w*s.h;i++)if(bad[i]==2)bad[i]=0;if(!left)break}
   const g=E?[.06,.24,.40,.24,.06]:[0,.12,.76,.12,0];for(const[dx,dy]of[[1,0],[0,1]]){const c2=new Float32Array(s.w*s.h*4);for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)for(let e=-2;e<=2;e++){const j=id(x+dx*e,y+dy*e);for(let c=0;c<4;c++)c2[(y*s.w+x)*4+c]+=A[j*4+c]*g[e+2]}A.set(c2,o*4)}
   for(let it=0;it<(E?5:3);it++)for(const[dx,dy]of[[1,0],[0,1]]){const c2=new Float32Array(s.w*s.h);for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){let w=0;for(let e=-2;e<=2;e++)w+=A[id(x+dx*e,y+dy*e)*4+2]*[.12,.24,.28,.24,.12][e+2];c2[y*s.w+x]=w}for(let i=0;i<c2.length;i++)A[(o+i)*4+2]=c2[i]}})}
 const R0=await light(0);const texIds=Array.from({length:NP-NO},(_,i)=>NO+i);
 const enc=(x,m)=>Math.round(255*Math.sqrt(cl(x/m)));const MX=[2.6,1.2,1.2,2],MXS=.24; // lamp, lamp bounce, moon, sky ranges; sky range on walls, floor and ceiling
 const knee=x=>x/(1+x/2.6);const five=(R,i,sk=MX[3])=>[enc(R.D[i*4],MX[0]),enc(R.B[i*4],MX[1]),enc(R.D[i*4+1]+R.B[i*4+1],MX[2]),enc(R.D[i*4+2]+R.B[i*4+2],sk),Math.round(255*cl(R.B[i*4+3]<0?.3:R.B[i*4+3]))];
 const vl=new Uint8Array(NO*4),va=new Uint8Array(NO);for(let i=0;i<NO;i++){const q=five(R0,i);vl.set(q.slice(0,4),i*4);va[i]=q[4]}
 const nC=c1-c0,CL=new Uint8Array(nC*4*5),CA=new Uint8Array(nC*5);
 const atlas=(R)=>{const a=new Uint8Array(AW*AH*4),b=new Uint8Array(AW*AH);SURF.forEach((s,k)=>{for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const q=five(R,texOff[k]+y*s.w+x,MXS),o=(s.y+y)*AW+s.x+x;a.set(q.slice(0,4),o*4);b[o]=q[4]}});return[a,b]};
 const A0=atlas(R0);let A1=A0;
 for(let k=0;k<5;k++){let R=R0;if(k==4){R=await light(1);A1=atlas(R)}else if(k){R=await light(CHA[k],Array.from({length:nC},(_,i)=>c0+i),R0.E)}for(let i=0;i<nC;i++){const q=five(R,c0+i);CL.set(q.slice(0,4),(k*nC+i)*4);CA[k*nC+i]=q[4]}}
 const A2=atlas(await light(0,null,null,true));const A3=atlas(await light(0,null,null,false,true)); // everything movable gone; window and curtains gone
 SURF.forEach((s,k)=>{let m=[0,0,0,0];for(let i=0;i<s.w*s.h;i++){const j=(texOff[k]+i)*4;m=[Math.max(m[0],R0.D[j]),Math.max(m[1],R0.B[j]),Math.max(m[2],R0.D[j+1]+R0.B[j+1]),Math.max(m[3],R0.D[j+2]+R0.B[j+2])]}console.log(s.name,'brightest',m.map(x=>x.toFixed(3)).join(' '))});
 const M=(R,q)=>{let s=0,n=0;for(let i=0;i<NO;i++)if(q(i)){s+=R[i];n++}return s/n};
 // ---- pack: every section is delta coded, 16-bit ones split into byte planes, so gzip sees long runs
 const sec=[],buf=[];const put=(name,arr,comp,kind)=>{const n=arr.length;let b;if(kind=='u16'){b=new Uint8Array(n*2);for(let i=0;i<n;i++){const d=(arr[i]-(i>=comp?arr[i-comp]:0))&65535,z=d<32768?d*2:(65536-d)*2-1;const c=i%comp,r=(i/comp|0)+c*(n/comp);b[r]=z&255;b[n+r]=z>>8}}
  else if(kind=='img'){const w=comp[0],ch=comp[1];b=new Uint8Array(n);const row=w*ch,px=n/ch;for(let i=0;i<n;i++){const c=i%ch,x=(i/ch|0)%w,y=i/row|0,l=x?arr[i-ch]:0,u=y?arr[i-row]:0,ul=x&&y?arr[i-row-ch]:0,p=x?(y?cl(l+u-ul,Math.min(l,u),Math.max(l,u)):l):u;b[(i/ch|0)+c*px]=(arr[i]-p)&255}}
  else{b=new Uint8Array(n);for(let i=0;i<n;i++){const c=i%comp;b[(i/comp|0)+c*(n/comp)]=(arr[i]-(i>=comp?arr[i-comp]:0))&255}}sec.push({name,n,comp:kind=='img'?comp:comp,kind});buf.push(b);console.log(name.padEnd(10),b.length,'->',zlib.gzipSync(b,{level:9}).length)};
 const BB=[-3.2,-.05,-6.1],BS=[6.4,3.05,7.7];const qp=p=>{const o=new Uint16Array(p.length);for(let i=0;i<p.length;i++)o[i]=Math.round(cl((p[i]-BB[i%3])/BS[i%3])*65535);return o};
 const oct=N=>{const o=new Uint8Array(N.length/3*2);for(let i=0;i<N.length/3;i++){let x=N[i*3],y=N[i*3+1],z=N[i*3+2];const s=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=s;y/=s;z/=s;if(z<0){const a=(1-Math.abs(y))*(x<0?-1:1),b=(1-Math.abs(x))*(y<0?-1:1);x=a;y=b}o[i*2]=Math.round((x*.5+.5)*254);o[i*2+1]=Math.round((y*.5+.5)*254)}return o};
 const uv=t=>{const o=new Uint16Array(t.length);for(let i=0;i<t.length;i++)o[i]=Math.round((t[i]+8)*4000)&65535;return o};const col=c=>{const o=new Uint8Array(c.length);for(let i=0;i<c.length;i++)o[i]=Math.round(cl(i%4==3?c[i]:c[i]/4*1.0*(1))*255);return o};
 // colours up to 4 for tinted parts: store sqrt(c/4)
 const colq=c=>{const o=new Uint8Array(c.length);for(let i=0;i<c.length;i++)o[i]=i%4==3?Math.round(cl(c[i])*255):Math.round(Math.sqrt(cl(c[i]/4))*255);return o};
 const inf=a=>{const o=new Uint8Array(a.length);for(let i=0;i<a.length;i++)o[i]=i%4==2?Math.round(a[i]*255):a[i];return o};
 for(const[k,m]of[['o',OBJ],['s',SHELL]]){put(k+'P',qp(m.p),3,'u16');put(k+'N',oct(m.n),2,'u8');put(k+'T',uv(m.t),2,'u16');put(k+'C',colq(m.c),4,'u8');put(k+'I',inf(m.i),4,'u8');put(k+'X',Uint16Array.from(m.x),1,'u16')}
 put('oY',Uint16Array.from(OBJ.hx),1,'u16');put('oL',vl,4,'u8');put('oA',va,1,'u8');
 const dl=(a,b)=>{const o=new Uint8Array(a.length);for(let i=0;i<a.length;i++)o[i]=(a[i]-b[i])&255;return o};
 const C1=CL.subarray(nC*4),CA1=CA.subarray(nC);put('cL',C1,4,'u8');put('cA',CA1,1,'u8');
 put('m0',A0[0],[AW,4],'img');put('a0',A0[1],[AW,1],'img');put('m1',dl(A1[0],A0[0]),[AW,4],'img');put('a1',dl(A1[1],A0[1]),[AW,1],'img');{// the empty room's light is smooth: half resolution
  const w=AW/2,h=AH/2,m=new Uint8Array(w*h*4),o=new Uint8Array(w*h);for(const s of SURF){const W=s.w+1>>1,Hh=s.h+1>>1,X=s.x+1>>1,Y=s.y+1>>1;for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const fx=x/(W-1)*(s.w-1),fy=y/(Hh-1)*(s.h-1),x0=Math.min(s.w-2,fx|0),y0=Math.min(s.h-2,fy|0),u=fx-x0,v=fy-y0,g=(A,c,n)=>{const t=(a,b)=>A[((s.y+y0+b)*AW+s.x+x0+a)*n+c];return Math.round(mix(mix(t(0,0),t(1,0),u),mix(t(0,1),t(1,1),u),v))};for(let c=0;c<4;c++)m[((Y+y)*w+X+x)*4+c]=g(A2[0],c,4);o[(Y+y)*w+X+x]=g(A2[1],0,1)}}
  put('m2',m,[w,4],'img');put('a2',o,[w,1],'img');const L=SURF[1],n3=new Uint8Array(L.w*L.h*3);for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++){const i=(y*L.w+x)*3,j=(L.y+y)*AW+L.x+x;n3[i]=A3[0][j*4];n3[i+1]=A3[0][j*4+1];n3[i+2]=A3[1][j]}put('m3',n3,[L.w,3],'img')}
 const F=bookX(),head={sec,BB,BS,AW,AH,MX,MXS,c0,nC,rect:SURF.map(s=>[s.x,s.y,s.w,s.h]),bookF:F,G,PART};const hj=Buffer.from(JSON.stringify(head));const h4=Buffer.alloc(4);h4.writeUInt32LE(hj.length);
 const all=Buffer.concat([h4,hj,...buf.map(b=>Buffer.from(b))]),gz=zlib.gzipSync(all,{level:9});fs.mkdirSync(path.join(ROOT,'assets'),{recursive:true});fs.writeFileSync(path.join(ROOT,'assets','room.bin.gz'),gz);say('assets/room.bin.gz',(gz.length/1024).toFixed(0)+' KB');process.exit(0)}
