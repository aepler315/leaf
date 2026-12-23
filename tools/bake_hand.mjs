// Bakes assets/hand.bin.gz : her right hand, modelled as a signed distance field, meshed once at rest pose.
//   node tools/bake_hand.mjs            full quality (about a minute)
//   QUICK=1 node tools/bake_hand.mjs    coarse, for looking at proportions
// Hand space: +y wrist -> fingertips, +z out of the palm, +x toward the thumb. 1 unit = 1000 world units. Wrist crease at the origin.
import fs from 'fs';import path from 'path';import zlib from 'zlib';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),QUICK=!!process.env.QUICK,T0=Date.now();
const log=(...a)=>console.log(((Date.now()-T0)/1000).toFixed(1)+'s',...a);
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const mul3=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);

// ================= the skeleton =================
// chains: index middle ring little thumb. o: first joint, d: rest direction, pad: rough pad direction, L: phalanx lengths, k: thickness
const D2=Math.PI/180,dir=(spread,tilt=0)=>nrm([Math.sin(spread*D2)*Math.cos(tilt*D2),Math.cos(spread*D2)*Math.cos(tilt*D2),Math.sin(tilt*D2)]);
const CH=[
 {name:'index', o:[6.2,20.2,.1],  d:dir(8.2), pad:[-.16,0,1],L:[11.8,7.7,6.3],k:.96},
 {name:'middle',o:[1.95,21.2,-.5], d:dir(1),   pad:[-.03,0,1],L:[12.8,8.6,6.7],k:.99},
 {name:'ring',  o:[-2.3,20.3,-.3],d:dir(-6.4),pad:[.10,0,1], L:[12.0,8.1,6.5],k:.94},
 {name:'little',o:[-6.0,18.0,.4], d:dir(-14.5), pad:[.22,0,1], L:[9.3,6.0,5.6],k:.80},
 {name:'thumb', o:[4.6,3.4,1.6],  d:nrm([.60,.75,.28]),pad:[-.86,0,.50],L:[12.0,9.3,7.4],k:1.0}];
// cross-section profiles over joint coordinate v: 0 first joint, 1, 2 the other joints, 3 the tip.  [v, half width, dorsal half depth, palmar half depth]
const PF=[[-.3,2.2,2.0,2.1],[0,2.36,2.14,2.25],[.35,2.18,1.86,2.26],[.65,1.96,1.70,2.08],[.9,1.99,1.83,1.80],[1,2.01,1.87,1.76],[1.12,1.94,1.76,1.80],[1.5,1.70,1.48,1.86],[1.88,1.68,1.44,1.56],[2,1.68,1.42,1.53],[2.15,1.64,1.36,1.60],[2.4,1.52,1.22,1.74],[2.6,1.36,1.08,1.58],[3,1.2,.9,1.3]];
const PT=[[-.3,2.3,2.0,2.5],[0,2.6,2.1,2.9],[.5,2.55,2.1,3.1],[.88,2.4,2.1,2.45],[1,2.36,2.12,2.2],[1.15,2.2,1.95,2.12],[1.5,1.95,1.7,2.05],[1.86,2.07,1.76,1.72],[2,2.1,1.74,1.68],[2.2,2.1,1.6,1.8],[2.45,1.98,1.42,2.02],[2.65,1.75,1.22,1.8],[3,1.4,1.0,1.5]];
const CAP=2.75,NP=512;
const crom=(P,x,c)=>{let i=1;while(i<P.length-1&&P[i][0]<x)i++;const a=P[Math.max(i-2,0)],b=P[i-1],q=P[i],d=P[Math.min(i+1,P.length-1)],h=q[0]-b[0],t=cl((x-b[0])/h),m0=(q[c]-a[c])/((q[0]-a[0])||1)*h,m1=(d[c]-b[c])/((d[0]-b[0])||1)*h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[c]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*q[c]+(t3-t2)*m1};
for(const c of CH){c.th=c.name=='thumb';c.Y=nrm(c.d);const z=c.pad;c.Z=nrm(add(z,c.Y,-dot(z,c.Y)));c.X=cross(c.Y,c.Z);c.J=[0,c.L[0],c.L[0]+c.L[1]];c.T=c.L[0]+c.L[1]+c.L[2];c.cap=CAP*(c.th?1.05:c.k);c.uc=c.T-c.cap;
 const P=c.th?PT:PF,v2u=v=>v<1?v*c.L[0]:v<2?c.J[1]+(v-1)*c.L[1]:c.J[2]+(v-2)*c.L[2],u2v=u=>u<c.J[1]?u/c.L[0]:u<c.J[2]?1+(u-c.J[1])/c.L[1]:2+(u-c.J[2])/c.L[2];c.v2u=v2u;
 c.u0=-.3*c.L[0];c.tab=[1,2,3].map(k=>{const t=new Float64Array(NP+1);for(let i=0;i<=NP;i++)t[i]=crom(P,u2v(mix(c.u0,c.T,i/NP)),k)*c.k;return t});
 // the nail: a curved sheet. u from uR (root) to uF (free tip); height above the axis h(u); radius across rc; half width w0
 const n=c.nail={uR:c.J[2]+c.L[2]*(c.th?.30:.27),w0:(c.th?1.42:1.20)*c.k,rc:(c.th?1.78:1.38)*c.k};n.uF=c.T+(c.th?.55:.62)*c.k;const hd=c.prof=(k,u)=>{const x=cl((u-c.u0)/(c.T-c.u0))*NP,i=Math.min(x|0,NP-1);return mix(c.tab[k][i],c.tab[k][i+1],x-i)};
 n.h0=hd(1,n.uR)-.13*c.k;n.h1=.86*c.k*(c.th?1.12:1);n.h2=.60*c.k*(c.th?1.12:1);} // heights at the root, at the fingertip and at the free edge
const nailH=(n,T,u)=>{const L=n.uF-n.uR,b=(u-n.uR)/L,m=(T-n.uR)/L;return n.h0*(b-m)*(b-1)/m+n.h1*b*(b-1)/(m*(m-1))+n.h2*b*(b-m)/(1-m)};
const nailW=(n,u)=>{const b=(u-n.uR)/(n.uF-n.uR);if(b<=0||b>=1)return 0;const r=Math.min(b/.20,1),e=Math.max(0,(b-.60)/.40);return n.w0*(.42+.58*Math.sqrt(1-(1-r)*(1-r)))*(1+.05*ss(0,.5,b))*Math.sqrt(Math.max(0,1-Math.pow(e,2.15)))};
const nailZ=(n,T,x,u)=>-nailH(n,T,u)+n.rc-Math.sqrt(Math.max(.02,n.rc*n.rc-x*x));

// ================= the distance field =================
// ellipse-section tube with an ellipsoid cap, in the finger's frame
function tube(c,x,u,z){const uc=c.uc,uu=u<c.u0?c.u0:u>uc?uc:u,t=(uu-c.u0)/(c.T-c.u0)*NP,i=t|0,f=t-i,A=c.tab,a=A[0][i]+(A[0][i+1]-A[0][i])*f,B=A[z>0?2:1],b=B[i]+(B[i+1]-B[i])*f;
 const w=u>uc?(u-uc):u<c.u0?u-c.u0:0,cc=u>uc?c.cap:a,X=x/a,Z=z/b,W=w/cc,k0=Math.sqrt(X*X+Z*Z+W*W),k1=Math.sqrt(X*X/(a*a)+Z*Z/(b*b)+W*W/(cc*cc));return k1<1e-6?-Math.min(a,b):k0*(k0-1)/k1}
const groove=(x,w)=>{x/=w;return x*x>9?0:Math.exp(-x*x)};
function finger(c,p0,p1,p2){const x0=p0-c.o[0],y0=p1-c.o[1],z0=p2-c.o[2],u=x0*c.Y[0]+y0*c.Y[1]+z0*c.Y[2],x=x0*c.X[0]+y0*c.X[1]+z0*c.X[2],z=x0*c.Z[0]+y0*c.Z[1]+z0*c.Z[2];
 const w=u<0?u:u>c.T?u-c.T:0,far=Math.sqrt(x*x+z*z+w*w)-3.6;if(far>2.5)return far; // well outside: a safe bound
 let d=tube(c,x,u,z);const pal=ss(-.6,.6,z);
 // flexion creases on the pad side
 if(pal>0){const s=c.k;let g=0;if(c.th){g+=.17*groove(u-c.J[2]-.25+.05*x*x,.30)+.09*groove(u-c.J[2]+.55+.04*x*x,.26)+.12*groove(u-c.J[1]-.1+.06*x*x,.34)}
  else g+=.17*groove(u-c.J[1]-.32+.05*x*x,.27)+.15*groove(u-c.J[1]+.36+.04*x*x,.27)+.17*groove(u-c.J[2]-.05+.05*x*x,.27)+.14*groove(u-c.L[0]*.47+.03*x*x,.30);
  d+=g*s*pal}
 // the bed of the nail: everything above the plate is removed, leaving a crisp fold of skin round it
 const n=c.nail;if(z<0&&u>n.uR-.6&&u<n.uF){const e=.05,uu=u+e,wn=nailW(n,Math.min(uu,n.uF-1e-3))+e;if(wn>e+.01||u>n.uR-.3){const zn=nailZ(n,c.T,cl(x,-n.rc*.97,n.rc*.97),u),up=zn-.015-z,ins=Math.min(up,(wn-Math.abs(x))*.75,(uu-n.uR)*.75);d=smax(d,ins,.20)}}
 return d}
// flattened round cone between two points: ra, rb radii in the wide direction, f = thickness ratio along axis n
function cone(p,a,b,ra,rb,n,f){const pa=sub(p,a),ba=sub(b,a),h=cl(dot(pa,ba)/dot(ba,ba)),q=add(pa,ba,-h),r=mix(ra,rb,h),z=dot(q,n);const k=Math.sqrt(Math.max(1e-9,dot(q,q)-z*z+z*z/(f*f))),g=Math.sqrt(Math.max(1e-9,dot(q,q)-z*z+z*z/(f*f*f*f)));return k*(k-r)/g}
function ell(p,c,r,R){const d=sub(p,c),q=[dot(d,R[0]),dot(d,R[1]),dot(d,R[2])],k0=Math.hypot(q[0]/r[0],q[1]/r[1],q[2]/r[2]),k1=Math.hypot(q[0]/(r[0]*r[0]),q[1]/(r[1]*r[1]),q[2]/(r[2]*r[2]));return k1<1e-6?-Math.min(...r):k0*(k0-1)/k1}
const frameOf=(y,z)=>{y=nrm(y);z=nrm(add(z,y,-dot(z,y)));return[cross(y,z),y,z]};
const TH=CH[4],tpt=u=>add(TH.o,TH.Y,u);
const R_th=frameOf([.42,.86,.18],[-.25,0,1]),R_hy=frameOf([.02,1,.04],[-.25,0,1]),R_id=[[1,0,0],[0,1,0],[0,0,1]];
const spl=(P,n=14)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(i-1,0)],b=P[i],c=P[i+1],d=P[Math.min(i+2,P.length-1)];for(let k=0;k<n;k++){const t=k/n,q=[];for(let j=0;j<2;j++)q[j]=.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(-a[j]+3*b[j]-3*c[j]+d[j])*t*t*t);o.push(q)}}o.push(P[P.length-1]);return o};
// palm lines (x,y): life, head, heart, and the wrist
const LINES=[{p:spl([[9.4,16.4],[6.0,15.0],[3.1,12.2],[1.5,8.6],[1.5,5.0],[2.6,2.0]]),d:.30,w:.36},{p:spl([[8.8,16.0],[4.6,14.0],[.2,12.5],[-3.2,10.7],[-5.0,9.0]]),d:.20,w:.32},{p:spl([[-9.4,13.6],[-6.2,14.3],[-2.0,15.3],[1.8,17.0],[3.7,19.2]]),d:.25,w:.34},{p:spl([[-7,.35],[-2,-.15],[3,-.1],[7,.5]]),d:.12,w:.34},{p:spl([[-6,-.85],[-1.5,-1.25],[3,-1.2],[6.5,-.7]]),d:.08,w:.30}];
const lineD=(L,x,y)=>{let m=1e9;const P=L.p;for(let i=0;i<P.length-1;i++){const ax=P[i][0],ay=P[i][1],bx=P[i+1][0]-ax,by=P[i+1][1]-ay,h=cl(((x-ax)*bx+(y-ay)*by)/(bx*bx+by*by)),dx=x-ax-bx*h,dy=y-ay-by*h,q=dx*dx+dy*dy;if(q<m)m=q}return Math.sqrt(m)};
const creaseAt=(x,y)=>{let g=0;for(const L of LINES){const d=lineD(L,x,y);if(d<3*L.w)g+=L.d*Math.exp(-(d/L.w)*(d/L.w))*L.fade(x,y)}return g};
for(const L of LINES)L.fade=(x,y)=>y<2?1:ss(9.2,6.6,x)*ss(-9.0,-7.2,x);
const Zv=[0,0,1];
function palm(p){const[x,y,z]=p;
 // the back and body of the hand: four metacarpals, flattened and melted together
 let d=cone(p,[2.7,3.2,-.3],[6.0,19.4,.0],2.6,2.45,Zv,.98);
 d=smin(d,cone(p,[1.0,3.2,-.7],[1.95,20.2,-.55],2.6,2.45,Zv,.98),2.0);
 d=smin(d,cone(p,[-1.0,3.2,-.7],[-2.25,19.4,-.35],2.6,2.4,Zv,.98),2.0);
 d=smin(d,cone(p,[-2.9,3.2,-.2],[-5.8,17.3,.35],2.5,2.2,Zv,.98),2.0);
 // heel of the hand, the mount of the little finger side, and the pads under the fingers
 d=smin(d,ell(p,[-4.6,8.0,1.8],[2.9,8.0,2.6],R_hy),3.4);
 d=smin(d,ell(p,[4.1,18.6,1.4],[2.6,2.9,1.55],R_id),1.8);d=smin(d,ell(p,[-.15,19.2,1.1],[2.4,2.6,1.55],R_id),1.8);d=smin(d,ell(p,[-4.3,17.4,1.4],[2.5,2.8,1.5],R_id),1.8);
 // wrist and forearm
 d=smin(d,cone(p,[-.1,3.8,.1],[0,-3.0,.1],5.1,4.55,Zv,.74),3.4);d=smin(d,cone(p,[0,-3.0,.1],[.2,-24,-.3],4.55,6.0,Zv,.80),3.0);
 return d}
function thenar(p){let d=ell(p,[6.35,9.3,2.7],[3.5,7.4,2.9],R_th);
 // skin of the thumb web: a thin rounded triangle between the thumb and the index knuckle
 const a=tpt(3),b=tpt(10.6),c=[5.6,16.6,.2],q=triD(p,a,b,c)-1.2;return smin(d,q,2.4)}
function triD(p,a,b,c){const ab=sub(b,a),bc=sub(c,b),ca=sub(a,c),n=cross(ab,ca),pa=sub(p,a),pb=sub(p,b),pc=sub(p,c),sg=x=>x>0?1:-1;
 if(sg(dot(cross(ab,n),pa))+sg(dot(cross(bc,n),pb))+sg(dot(cross(ca,n),pc))<2){const e=(v,w)=>{const h=cl(dot(v,w)/dot(v,v)),q=add(w,v,-h);return dot(q,q)};return Math.sqrt(Math.min(e(ab,pa),e(bc,pb),e(ca,pc)))}return Math.abs(dot(n,pa))/len(n)}
const WEBS=[[0,1],[1,2],[2,3]].map(([i,j])=>{const a=CH[i],b=CH[j],u=3.7,A=add(add(a.o,a.Y,u*a.k),a.Z,.2),B=add(add(b.o,b.Y,u*b.k),b.Z,.2);const m=[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2];return[A,B,[m[0],m[1]-.3,m[2]],[m[0]*.93,m[1]-5,m[2]-.2]]});
const tmp=[0,0,0];
function sdf(x,y,z){tmp[0]=x;tmp[1]=y;tmp[2]=z;const p=tmp;
 let f=1e9;for(let i=0;i<4;i++)f=smin(f,finger(CH[i],x,y,z),.55);
 let d=1e9;if(y<30){d=palm(p);if(x>-2&&y>-6)d=smin(d,thenar(p),3.0);
  for(const w of WEBS){d=smin(d,cone(p,w[0],w[1],1.15,1.15,Zv,1),1.5);d=smin(d,cone(p,w[2],w[3],1.35,1.9,Zv,1),1.4)}
  if(z>-1&&y<23&&y>-3){const g=creaseAt(x,y);if(g>0)d+=g*ss(-.2,1.4,z)}
  // tendon furrows on the back of the hand, very slight
  if(z<0&&y>8)d+=.10*ss(8,17,y)*ss(24,19,y)*(.5-.5*Math.cos((x*(19/(y+1.5))+.1)*TAUk))*ss(0,-1.5,z)}
 d=smin(d,finger(CH[4],x,y,z),1.7);
 return smin(d,f,1.15)}
const TAUk=2*Math.PI/4.45;
const grad=(p,e=.012)=>{const g=[sdf(p[0]+e,p[1],p[2])-sdf(p[0]-e,p[1],p[2]),sdf(p[0],p[1]+e,p[2])-sdf(p[0],p[1]-e,p[2]),sdf(p[0],p[1],p[2]+e)-sdf(p[0],p[1],p[2]-e)];return[g[0]/(2*e),g[1]/(2*e),g[2]/(2*e)]};
const project=(p,n=2)=>{for(let i=0;i<n;i++){const d=sdf(p[0],p[1],p[2]),g=grad(p),q=dot(g,g)||1;let k=d/q;k=cl(k,-.3,.3);p=[p[0]-g[0]*k,p[1]-g[1]*k,p[2]-g[2]*k]}return p};

// ================= grid + surface nets =================
const h=+(process.env.VOX||(QUICK?.42:.27)),lo=[-15,-19.5,-8.5],hi=[26,52.5,14.5],N=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),G=new Float32Array(N[0]*N[1]*N[2]),gi=(i,j,k)=>i+N[0]*(j+N[1]*k);
{const B=4,R=B*h*.87*1.5+.5;let ev=0;for(let k=0;k<N[2];k+=B)for(let j=0;j<N[1];j+=B)for(let i=0;i<N[0];i+=B){const c=sdf(lo[0]+(i+1.5)*h,lo[1]+(j+1.5)*h,lo[2]+(k+1.5)*h),far=Math.abs(c)>R;
 for(let c2=k;c2<Math.min(k+B,N[2]);c2++)for(let b=j;b<Math.min(j+B,N[1]);b++)for(let a=i;a<Math.min(i+B,N[0]);a++){if(far)G[gi(a,b,c2)]=c;else{G[gi(a,b,c2)]=sdf(lo[0]+a*h,lo[1]+b*h,lo[2]+c2*h);ev++}}}
 // close the forearm at the bottom of the box
 for(let k=0;k<N[2];k++)for(let i=0;i<N[0];i++)for(let j=0;j<3;j++){const q=gi(i,j,k);G[q]=Math.max(G[q],(1.5-j)*h)}
 log('grid',N.join('x'),'evaluated',ev)}
const gridS=p=>{const x=(p[0]-lo[0])/h,y=(p[1]-lo[1])/h,z=(p[2]-lo[2])/h;if(x<0||y<0||z<0||x>=N[0]-1||y>=N[1]-1||z>=N[2]-1)return 5;const i=x|0,j=y|0,k=z|0,a=x-i,b=y-j,c=z-k,o=gi(i,j,k),X=1,Y=N[0],Z=N[0]*N[1];
 return(1-c)*((1-b)*((1-a)*G[o]+a*G[o+X])+b*((1-a)*G[o+Y]+a*G[o+X+Y]))+c*((1-b)*((1-a)*G[o+Z]+a*G[o+X+Z])+b*((1-a)*G[o+Y+Z]+a*G[o+X+Y+Z]))};
let P=[],T=[];
{const id=new Int32Array(G.length).fill(-1),C=[];for(let c=0;c<8;c++)C.push([c&1,c>>1&1,c>>2&1]);const E=[];for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b))E.push([a,a|b]);
 for(let k=0;k<N[2]-1;k++)for(let j=0;j<N[1]-1;j++)for(let i=0;i<N[0]-1;i++){const v=C.map(c=>G[gi(i+c[0],j+c[1],k+c[2])]);let m=0;for(let c=0;c<8;c++)if(v[c]<0)m|=1<<c;if(m==0||m==255)continue;let s=[0,0,0],n=0;for(const[a,b]of E)if((v[a]<0)!=(v[b]<0)){const t=v[a]/(v[a]-v[b]);for(let q=0;q<3;q++)s[q]+=mix(C[a][q],C[b][q],t);n++}id[gi(i,j,k)]=P.length;P.push([lo[0]+(i+s[0]/n)*h,lo[1]+(j+s[1]/n)*h,lo[2]+(k+s[2]/n)*h])}
 const st=[1,N[0],N[0]*N[1]];for(let k=1;k<N[2]-1;k++)for(let j=1;j<N[1]-1;j++)for(let i=1;i<N[0]-1;i++){const o=gi(i,j,k);for(let a=0;a<3;a++){const x=G[o]<0,y=G[o+st[a]]<0;if(x==y)continue;const b=st[(a+1)%3],c=st[(a+2)%3],q=[id[o],id[o-b],id[o-b-c],id[o-c]];if(q.some(e=>e<0))continue;if(!x)q.reverse();T.push([q[0],q[1],q[2]],[q[0],q[2],q[3]])}}
 log('nets',P.length,T.length)}
const triN=t=>{const a=P[t[0]];return cross(sub(P[t[1]],a),sub(P[t[2]],a))};
{let vol=0;for(const t of T)vol+=dot(P[t[0]],cross(P[t[1]],P[t[2]]));if(vol<0)for(const t of T)t.reverse();log('volume',vol/6)}

// ================= local coordinates used by sizing, weights and strata =================
const local=(c,p)=>{const d=sub(p,c.o);return[dot(d,c.X),dot(d,c.Y),dot(d,c.Z)]};
// wanted edge length
const SZ=+(process.env.SZ||1);
function size(p){let L=.62;if(p[1]<-6)L=1.1;else if(p[1]<0)L=.8;
 for(const c of CH){const[x,u,z]=local(c,p);if(u<-2||u>c.T+1||x*x+z*z>16)continue;const r=Math.hypot(x,z);if(c.th&&u<9)continue;if(r>3.4*c.k)continue;let q=.46;
  if(z>-.5&&!c.th)for(const j of[c.J[1]-.02,c.J[2]+.05,c.L[0]*.47])q=Math.min(q,mix(.21,.46,ss(.7,2.0,Math.abs(u-j))));if(z>-.5&&c.th)for(const j of[c.J[2]-.1,c.J[1]+.1])q=Math.min(q,mix(.22,.46,ss(.7,2,Math.abs(u-j))));
  if(u>c.uc-.5)q=Math.min(q,.32);
  const n=c.nail;if(z<.3&&u>n.uR-1){const w=nailW(n,cl(u,n.uR+.02,n.uF-.02)),e=Math.max(Math.abs(Math.abs(x)-w)-.0,0),r2=u<n.uR+.5?Math.abs(u-n.uR):e;q=Math.min(q,mix(.115,.32,ss(.16,1.0,Math.min(e+(u<n.uR?n.uR-u:0),r2+(Math.abs(x)>w?1:0)))))}
  L=Math.min(L,q)}
 if(p[2]>.5&&p[1]<23&&p[1]>-3)for(const l of LINES){const d=lineD(l,p[0],p[1]);if(d<1.6)L=Math.min(L,mix(.27,.62,ss(.45,1.6,d)))}
 return L*SZ}
// ================= isotropic remeshing on the field =================
function remesh(iter){const key=(a,b)=>a<b?a*4194304+b:b*4194304+a;let S=P.map(size);
 const edges=()=>{const M=new Map();for(let i=0;i<T.length;i++){const t=T[i];for(let e=0;e<3;e++){const k=key(t[e],t[(e+1)%3]),v=M.get(k);if(v===undefined)M.set(k,[i,-1]);else v[1]=i}}return M};
 const dk=k=>[Math.floor(k/4194304),k%4194304],el=(a,b)=>{const p=P[a],q=P[b];return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};
 for(let it=0;it<iter;it++){let ns=0,nc=0,nf=0;
  for(let pass=0;pass<4;pass++){const M=edges(),todo=[];for(const[k,v]of M){const[a,b]=dk(k),l=el(a,b)/((S[a]+S[b])*.5);if(l>1.36)todo.push([l,a,b,v])}if(todo.length<20&&pass)break;todo.sort((a,b)=>b[0]-a[0]);const used=new Uint8Array(T.length);
   for(const[,a,b,v]of todo){if(used[v[0]]||used[v[1]])continue;used[v[0]]=used[v[1]]=1;const m=P.length,p=project([(P[a][0]+P[b][0])/2,(P[a][1]+P[b][1])/2,(P[a][2]+P[b][2])/2],1);P.push(p);S.push(size(p));for(const ti of v){const t=T[ti],e=t.indexOf(a),f=t.indexOf(b),n=t.slice();t[f]=m;n[e]=m;T.push(n)}ns++}}
  for(let pass=0;pass<4;pass++){const R=P.map(()=>[]);T.forEach((t,i)=>{R[t[0]].push(i);R[t[1]].push(i);R[t[2]].push(i)});const M=edges(),todo=[];for(const[k]of M){const[a,b]=dk(k),l=el(a,b)/((S[a]+S[b])*.5);if(l<.76)todo.push([l,a,b])}if(todo.length<20&&pass)break;todo.sort((a,b)=>a[0]-b[0]);const tv=new Uint8Array(P.length),dead=new Uint8Array(T.length);let did=0;
   for(const[,a,b]of todo){if(tv[a]||tv[b])continue;const na=new Set,nb=new Set;let bad=0;for(const t of R[a])for(const v of T[t]){na.add(v);if(tv[v])bad=1}for(const t of R[b])for(const v of T[t]){nb.add(v);if(tv[v])bad=1}if(bad)continue;let com=0;for(const v of na)if(v!=a&&v!=b&&nb.has(v))com++;if(com!=2)continue;
    const m=project([(P[a][0]+P[b][0])/2,(P[a][1]+P[b][1])/2,(P[a][2]+P[b][2])/2],1);for(const v of[...na,...nb])if(v!=a&&v!=b){const q=P[v];if(Math.hypot(q[0]-m[0],q[1]-m[1],q[2]-m[2])>1.36*(S[a]+S[v])*.5){bad=1;break}}if(bad)continue;
    for(const o of[a,b]){for(const ti of R[o]){const t=T[ti];if(t.includes(a)&&t.includes(b))continue;const n0=triN(t),q=t.map(v=>v==o?m:P[v]),n1=cross(sub(q[1],q[0]),sub(q[2],q[0]));if(dot(n0,n1)<.35*len(n0)*len(n1)){bad=1;break}}if(bad)break}if(bad)continue;
    P[a]=m;for(const ti of R[b]){const t=T[ti];if(t.includes(a))dead[ti]=1;else t[t.indexOf(b)]=a}for(const v of na)tv[v]=1;for(const v of nb)tv[v]=1;did++;nc++}
   T=T.filter((_,i)=>!dead[i]);const map=new Int32Array(P.length).fill(-1);let n=0;const P2=[],S2=[];for(const t of T)for(let e=0;e<3;e++){const v=t[e];if(map[v]<0){map[v]=n++;P2.push(P[v]);S2.push(S[v])}t[e]=map[v]}P=P2;S=S2;if(!did)break}
  for(let pass=0;pass<2;pass++){const M=edges(),val=new Int32Array(P.length);for(const[k]of M){const[a,b]=dk(k);val[a]++;val[b]++}const used=new Uint8Array(T.length);
   for(const[k,v]of M){if(v[1]<0||used[v[0]]||used[v[1]])continue;const[a,b]=dk(k),t=T[v[0]],s=T[v[1]],c=t.find(x=>x!=a&&x!=b),d=s.find(x=>x!=a&&x!=b),q=x=>(x-6)*(x-6);if(M.has(key(c,d)))continue;const gain=q(val[a])+q(val[b])+q(val[c])+q(val[d])-q(val[a]-1)-q(val[b]-1)-q(val[c]+1)-q(val[d]+1);if(gain<=0)continue;
    const fwd=t[(t.indexOf(a)+1)%3]==b,A=fwd?a:b,B=fwd?b:a,n0=nrm(add(nrm(triN(t)),nrm(triN(s)))),t1=[c,A,d],t2=[d,B,c],n1=triN(t1),n2=triN(t2);if(dot(n1,n0)<.8*len(n1)||dot(n2,n0)<.8*len(n2))continue;
    if(el(c,d)>1.5*el(a,b))continue;T[v[0]]=t1;T[v[1]]=t2;used[v[0]]=used[v[1]]=1;val[a]--;val[b]--;val[c]++;val[d]++;nf++}}
  for(let pass=0;pass<2;pass++){const C=P.map(()=>[0,0,0,0]);for(const t of T){const a=P[t[0]],b=P[t[1]],c=P[t[2]],w=len(triN(t))/((S[t[0]]+S[t[1]]+S[t[2]])**2),g=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3];for(const v of t){const q=C[v];q[0]+=g[0]*w;q[1]+=g[1]*w;q[2]+=g[2]*w;q[3]+=w}}
   for(let i=0;i<P.length;i++){const q=C[i];if(!q[3])continue;const p=P[i];if(p[1]<lo[1]+3*h)continue;const n=nrm(grad(p)),d=[q[0]/q[3]-p[0],q[1]/q[3]-p[1],q[2]/q[3]-p[2]],k=dot(n,d);P[i]=project([p[0]+.7*(d[0]-n[0]*k),p[1]+.7*(d[1]-n[1]*k),p[2]+.7*(d[2]-n[2]*k)],1);S[i]=size(P[i])}}
  log('remesh',it,'split',ns,'collapse',nc,'flip',nf,'->',P.length,T.length)}
 for(let i=0;i<P.length;i++)if(P[i][1]>lo[1]+3*h)P[i]=project(P[i],2)}
if(!QUICK)remesh(+(process.env.IT||9));

// ================= normals (from the field), ambient occlusion =================
const V=P.length,F=T.length,NOR=P.map(p=>nrm(grad(p,.03)));
const AO=new Float64Array(V);{const D=[];const n=QUICK?24:64;for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.399963;D.push([r*Math.cos(a),y,r*Math.sin(a)])}
 for(let i=0;i<V;i++){const n0=NOR[i],p=add(P[i],n0,.10);let s=0,w=0;for(const d of D){const c=dot(d,n0);if(c<=.05)continue;w+=c;let t=.12,o=1;for(let k=0;k<20&&t<5.5;k++){const q=gridS(add(p,d,t));o=Math.min(o,1.6*q/t+.0);if(q<.01){o=0;break}t+=Math.max(q*.8,.10)}o=cl(o);const miss=t>=5.5?1:o;s+=c*mix(miss,1,ss(1.5,5.5,t)*(o>0?1:.6))}AO[i]=cl(s/w)}log('ao')}

// ================= adjacency, smoothing =================
const NB=P.map(()=>new Set);for(const t of T)for(let e=0;e<3;e++){NB[t[e]].add(t[(e+1)%3]);NB[t[(e+1)%3]].add(t[e])}const NBA=NB.map(s=>[...s]);
const smooth=(f,n,lock)=>{let a=f;for(let k=0;k<n;k++){const b=new Float64Array(V);for(let i=0;i<V;i++){if(lock&&lock[i]){b[i]=a[i];continue}let s=0,w=0;for(const j of NBA[i]){const q=1/(1e-3+Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1],P[i][2]-P[j][2]));s+=a[j]*q;w+=q}b[i]=a[i]*.35+.65*s/w}a=b}return a};
{const a=smooth(AO,2);for(let i=0;i<V;i++)AO[i]=a[i]}

// ================= skinning: each vertex turns with bone a (and bone b in the webs) by the fraction W of the joint angle =================
// bones: 0 palm, 1..3 index, 4..6 middle, 7..9 ring, 10..12 little, 13..15 thumb, 16 forearm. parent(first joints)=0
const LOC=CH.map(c=>P.map(p=>local(c,p))),own=new Int8Array(V);
for(let i=0;i<V;i++){let b=-1,m=1e9;for(let f=0;f<4;f++){const l=LOC[f][i],r=Math.hypot(l[0],l[2])/CH[f].k+(l[1]<0?-l[1]*.5:0);if(r<m){m=r;b=f}}own[i]=b;const l=LOC[4][i];if(l[1]>7&&Math.hypot(l[0],l[2])<3.8&&P[i][0]>7.5)own[i]=4}
const WF=[];for(let f=0;f<5;f++){const c=CH[f],w=new Float64Array(V),lk=new Uint8Array(V);for(let i=0;i<V;i++){const[x,u,z]=LOC[f][i];if(f<4){w[i]=own[i]==f?ss(-3.0,3.0,u):0;if(own[i]==f&&u>c.L[0]*.5)lk[i]=1;if(P[i][1]<8)lk[i]=1}
  else{const r=Math.hypot(x,z);w[i]=ss(-2.5,6.5,u)*ss(8.5,3.2,r);if(own[i]==4&&u>10.0){w[i]=1;lk[i]=1}if(own[i]!=4&&(LOC[own[i]][i][1]>2||P[i][0]<-1)){w[i]=0;lk[i]=1}}}
 WF.push(smooth(w,QUICK?20:f<4?26:90,lk))}
// by the middle of its first bone a finger belongs wholly to itself
for(let i=0;i<V;i++){const f=own[i],c=CH[f],m=c.J[1]*.5,u=LOC[f][i][1],k=f==4?ss(m+1,m+5,u):ss(m-2.6,m-.1,u);if(k>0)for(let g=0;g<5;g++)WF[g][i]=g==f?mix(WF[g][i],1,k):WF[g][i]*(1-k)}
const BA=new Uint8Array(V),BB=new Uint8Array(V),W1=new Float64Array(V),BE=new Float64Array(V);
for(let i=0;i<V;i++){const y=P[i][1];const arm=y<2.6?ss(2.5,-3.8,y):0,o=[0,1,2,3,4].map(f=>[WF[f][i]*(1-arm),f]).sort((a,b)=>b[0]-a[0]);
 if(arm>0){const wt=o[0][1]==4?o[0][0]:0;BA[i]=wt>.002?13:16;BB[i]=wt>.002?16:0;W1[i]=Math.min(1,arm+wt);BE[i]=wt>.002?arm/(arm+wt):0;continue}
 const[wa,fa]=o[0],[wb,fb]=o[1],c=CH[fa],[x,u,z]=LOC[fa][i];
 const j=c.J,m1=c.th?j[1]*.5+5.02:(j[0]+j[1])*.5,m2=(j[1]+j[2])*.5;
 if(own[i]==fa&&u>m1){const k=u>m2?2:1,uj=j[k],R=2.0*c.k,t=cl(z/R*.5+.5),zn=R*mix(.78,1.12,t);BA[i]=1+fa*3+k;const q=cl((u-uj+zn)/(2*zn));W1[i]=q*q*q*(q*(q*6-15)+10)*.35+.65*q*q*(3-2*q)}
 else{BA[i]=1+fa*3;BB[i]=wb>.004?1+fb*3:0;W1[i]=Math.min(1,wa+(wb>.004?wb:0));BE[i]=wb>.004?wb/(wa+wb):0}}
log('weights');

// ================= strata: the coordinate along which she is a stack of sheets =================
// Solve grad(s) = D on the surface, D = the local stacking direction (finger axis, tilted so that rings bow round the form and the last rings centre on the pad)
const S=new Float64Array(V);{const D=new Array(V);
 for(let i=0;i<V;i++){const p=P[i];let w=0,q=[0,0,0];for(let f=0;f<5;f++){const c=CH[f],[x,u,z]=LOC[f][i],wf=f<4?WF[f][i]:Math.pow(WF[4][i],1.0);if(wf<=0)continue;const tip=ss(c.J[2]-1,c.T-.6,u),tl=(z>0?1:-1)*.30*ss(0,1.2,Math.abs(z))*(1-tip)-tip*1.5;const d=nrm(add(c.Y,c.Z,tl));q=add(q,d,wf);w+=wf}
  const pz=p[2]>0?ss(0,2,p[2])*.62:-.40*ss(0,2,-p[2]),dp=nrm([0,1,pz]);if(w<1)q=add(q,dp,1-w);
  // across the web of the thumb the stack runs from thumb to index, so no ring closes on the edge of the skin
  const e=sub(p,[8.6,13.8,2.0]),wb=Math.exp(-dot(e,e)/22);D[i]=add(mul3(nrm(q),1-wb),nrm([-.50,.80,-.40]),wb*.62)}
 // normal equations with cotangent weights
 const R=P.map(()=>new Map),b=new Float64Array(V),dg=new Float64Array(V);for(const t of T){const p=t.map(v=>P[v]),n=triN(t),A2=len(n)||1e-9,d=D[t[0]].map((x,k)=>(x+D[t[1]][k]+D[t[2]][k])/3);for(let e=0;e<3;e++){const i=t[e],j=t[(e+1)%3],o=p[(e+2)%3],ct=cl(dot(sub(p[e],o),sub(p[(e+1)%3],o))/A2,.02,8)*.5,g=ct*dot(d,sub(p[(e+1)%3],p[e]));R[i].set(j,(R[i].get(j)||0)+ct);R[j].set(i,(R[j].get(i)||0)+ct);dg[i]+=ct;dg[j]+=ct;b[j]+=g;b[i]-=g}}
 const RA=R.map(m=>[Int32Array.from(m.keys()),Float64Array.from(m.values())]),mulA=(x,o)=>{for(let i=0;i<V;i++){const[J,w]=RA[i];let s=(dg[i]+1e-7)*x[i];for(let k=0;k<J.length;k++)s-=w[k]*x[J[k]];o[i]=s}};
 for(let i=0;i<V;i++)S[i]=P[i][1];const r=new Float64Array(V),z=new Float64Array(V),d=new Float64Array(V),q=new Float64Array(V);mulA(S,q);let rz=0;for(let i=0;i<V;i++){r[i]=b[i]-q[i];z[i]=r[i]/dg[i];d[i]=z[i];rz+=r[i]*z[i]}const r0=rz;let it=0;
 for(;it<900&&rz>r0*1e-12;it++){mulA(d,q);let dq=0;for(let i=0;i<V;i++)dq+=d[i]*q[i];const a=rz/dq;let r2=0;for(let i=0;i<V;i++){S[i]+=a*d[i];r[i]-=a*q[i];z[i]=r[i]/dg[i];r2+=r[i]*z[i]}const be=r2/rz;rz=r2;for(let i=0;i<V;i++)d[i]=z[i]+be*d[i]}
 let sh=0,n=0;for(let i=0;i<V;i++)if(Math.abs(P[i][1])<1){sh+=S[i]-P[i][1];n++}for(let i=0;i<V;i++)S[i]-=sh/n;
 // rings bow round the knuckles
 for(let i=0;i<V;i++)for(let f=0;f<5;f++){if(own[i]!=f&&f==4)continue;const c=CH[f],[x,u,z]=LOC[f][i];if(own[i]!=f||z>0)continue;for(const[k,am,rr]of[[0,.75,2.6],[1,.55,1.7],[2,.32,1.2]]){if(k==0&&c.th)continue;const e=((u-c.J[k])**2+x*x)/(rr*rr*c.k);S[i]+=am*Math.exp(-e)*ss(0,-1.2,z)}}
 let a=1e9,B=-1e9;for(const x of S){a=Math.min(a,x);B=Math.max(B,x)}log('strata cg',it,'range',a.toFixed(1),B.toFixed(1))}
// folds: where the terraces get deeper (the creases of joints, palm and web), from the cavity of the field
const FO=new Float64Array(V);for(let i=0;i<V;i++){const p=P[i];let g=0;if(p[2]>0&&p[1]<23&&own[i]!=4)g=creaseAt(p[0],p[1])*3.2*ss(0,1.5,p[2]);for(let f=0;f<5;f++)if(own[i]==f){const c=CH[f],[x,u,z]=LOC[f][i];if(z>-.8){const js=c.th?[c.J[2],c.J[1]]:[c.J[1],c.J[2],c.L[0]*.47];for(const j of js)g=Math.max(g,Math.exp(-(((u-j)/.75)**2))*ss(-.8,.6,z))}else for(const j of[c.J[1],c.J[2]])g=Math.max(g,.6*Math.exp(-(((u-j)/1.1)**2))*ss(-.6,-1.4,z))}FO[i]=cl(g)}

// ================= pack =================
// triangle order: walk the surface so that neighbours in the file are neighbours in space; vertices numbered by first use
{const M=new Map(),key=(a,b)=>a*4194304+b;T.forEach((t,i)=>{for(let e=0;e<3;e++)M.set(key(t[e],t[(e+1)%3]),i)});const done=new Uint8Array(F),out=[];let seed=0;const st=[];
 while(out.length<F){let i=-1;while(st.length){const[a,b]=st.pop(),q=M.get(key(a,b));if(q!==undefined&&!done[q]){i=q;const t=T[q],e=t.indexOf(a);T[q]=[t[e],t[(e+1)%3],t[(e+2)%3]];break}}if(i<0){while(done[seed])seed++;i=seed}done[i]=1;const t=T[i];out.push(t);st.push([t[1],t[0]],[t[0],t[2]],[t[2],t[1]])}
 // entering edge is (t0,t1); push the two others reversed
 T.length=0;for(const t of out)T.push(t)}
const ord=new Int32Array(V).fill(-1),inv=[];for(const t of T)for(const v of t)if(ord[v]<0){ord[v]=inv.length;inv.push(v)}
// connectivity: one byte per triangle where possible. high nibble: which recent edge it continues; low nibble: new vertex / recent vertex / explicit
const code=[],extra=[];{const E=[],VF=[];let nv=0;const pe=(a,b)=>{E.unshift([a,b]);if(E.length>15)E.pop()},pv=v=>{VF.unshift(v);if(VF.length>14)VF.pop()},ex=v=>{const d=nv-v;extra.push(d&255,d>>8)};let miss=0;
 const vc=v=>{if(v==nv){nv++;pv(v);return 0}const k=VF.indexOf(v);if(k>=0)return 1+k;ex(v);pv(v);miss++;return 15};
 for(const t of T){const q=t.map(v=>ord[v]);let hit=-1,c=0;for(let e=0;e<E.length&&hit<0;e++)for(let r=0;r<3;r++)if(E[e][0]==q[r]&&E[e][1]==q[(r+1)%3]){hit=e;c=q[(r+2)%3];q.push(q[r],q[(r+1)%3]);break}
  if(hit>=0){const a=q[3],b=q[4];code.push(hit<<4|vc(c));pe(a,c);pe(c,b)}else{code.push(240);const k=q.slice(0,3).map(vc);extra.push(...[]);code.push(k[0]<<4|k[1],k[2]);pe(q[1],q[0]);pe(q[2],q[1]);pe(q[0],q[2])}}
 log('connectivity bytes',code.length,'extra',extra.length,'miss',miss)}
const NV=inv.length,bmin=[1e9,1e9,1e9],bmax=[-1e9,-1e9,-1e9];for(const p of P)for(let k=0;k<3;k++){bmin[k]=Math.min(bmin[k],p[k]);bmax[k]=Math.max(bmax[k],p[k])}const ext=Math.max(...bmax.map((x,k)=>x-bmin[k]));
let smin0=1e9,smax0=-1e9;for(const x of S){smin0=Math.min(smin0,x);smax0=Math.max(smax0,x)}
// smooth 16-bit streams are predicted from the previous vertex that shares the triangle (here simply the last), zigzagged and split into byte planes
const st16=f=>{const a=new Uint8Array(NV*2);let p=0;for(let i=0;i<NV;i++){const q=Math.round(cl(f(inv[i]))*65535),d=(q-p)<<16>>16,z=(d<<1^d>>31)&65535;a[i]=z&255;a[NV+i]=z>>8;p=q}return a},st8=f=>{const a=new Uint8Array(NV);let p=0;for(let i=0;i<NV;i++){const q=Math.round(cl(f(inv[i]))*255);a[i]=(q-p)&255;p=q}return a},raw=f=>{const a=new Uint8Array(NV);for(let i=0;i<NV;i++)a[i]=f(inv[i]);return a};
const streams=[['px',st16(i=>(P[i][0]-bmin[0])/ext)],['py',st16(i=>(P[i][1]-bmin[1])/ext)],['pz',st16(i=>(P[i][2]-bmin[2])/ext)],['s',st16(i=>(S[i]-smin0)/(smax0-smin0))],['w',st16(i=>W1[i])],['be',st16(i=>BE[i])],['ao',st8(i=>AO[i])],['fo',st8(i=>FO[i])],['ba',raw(i=>BA[i])],['bb',raw(i=>BB[i])],['code',Uint8Array.from(code)],['extra',Uint8Array.from(extra)]];
const r4=x=>Array.isArray(x)?x.map(r4):typeof x=='number'?+x.toFixed(4):x;
const head={V:NV,F,bmin:r4(bmin),ext,s:[smin0,smax0],streams:streams.map(([n,a])=>[n,a.length]),
 chains:CH.map(c=>({name:c.name,o:r4(c.o),X:r4(c.X),Y:r4(c.Y),Z:r4(c.Z),J:r4(c.J),T:r4(c.T),k:c.k,nail:Object.fromEntries(Object.entries(c.nail).map(([k,v])=>[k,r4(v)])),pad:Array.from({length:33},(_,i)=>r4(c.prof(2,c.T*i/32))),wid:Array.from({length:33},(_,i)=>r4(c.prof(0,c.T*i/32))),dor:Array.from({length:33},(_,i)=>r4(c.prof(1,c.T*i/32))),cap:r4(c.cap)}))};
let hj=Buffer.from(JSON.stringify(head));hj=Buffer.concat([hj,Buffer.alloc((4-hj.length%4)%4,32)]);const L4=Buffer.alloc(4);L4.writeUInt32LE(hj.length);
const buf=Buffer.concat([L4,hj,...streams.map(([,a])=>Buffer.from(a))]),gz=zlib.gzipSync(buf,{level:9});fs.mkdirSync(path.join(root,'assets'),{recursive:true});fs.writeFileSync(path.join(root,'assets','hand.bin.gz'),gz);
for(const[n,a]of streams)log(n.padEnd(6),a.length,'->',zlib.gzipSync(Buffer.from(a),{level:9}).length);
let el=0,mx=0;for(const t of T)for(let e=0;e<3;e++){const l=len(sub(P[t[e]],P[t[(e+1)%3]]));el+=l;mx=Math.max(mx,l)}
log('vertices',NV,'triangles',F,'mean edge',(el/F/3).toFixed(3),'max',mx.toFixed(2),'raw',buf.length,'gz',gz.length);
