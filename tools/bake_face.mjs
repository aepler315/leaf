// Her face, sculpted as a height field z=F(x,y) in face units (1 unit = 1000 world units), then baked to assets/face.bin.gz.
// node tools/bake_face.mjs           bake
// import {F,paint,...} from here     to look at the sculpture without the GPU
// Anatomy that other code depends on: eye centres (+-8.4,0), iris r 2, eyeball r 5.2, lid shell .35, chin y=-34, lips y=-22.
import fs from 'fs';import path from 'path';import zlib from 'zlib';import {fileURLToPath,pathToFileURL} from 'url';
export const ZE=-3.1,RE=5.2,RL=5.55,EX=8.4;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,ga=(x,s)=>Math.exp(-(x*x)/(s*s));
const smax=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25},smin=(a,b,k)=>-smax(-a,-b,k);
// natural cubic spline through points, straight beyond the ends
export const spl=P=>{const n=P.length,x=P.map(p=>p[0]),y=P.map(p=>p[1]),h=[],a=[],l=[1],m=[0],z=[0],c=Array(n).fill(0),b=[],d=[];
 for(let i=0;i<n-1;i++)h[i]=x[i+1]-x[i];for(let i=1;i<n-1;i++)a[i]=3*((y[i+1]-y[i])/h[i]-(y[i]-y[i-1])/h[i-1]);
 for(let i=1;i<n-1;i++){l[i]=2*(x[i+1]-x[i-1])-h[i-1]*m[i-1];m[i]=h[i]/l[i];z[i]=(a[i]-h[i-1]*z[i-1])/l[i]}
 for(let j=n-2;j>=0;j--){c[j]=j?z[j]-m[j]*c[j+1]:0;b[j]=(y[j+1]-y[j])/h[j]-h[j]*(c[j+1]+2*c[j])/3;d[j]=(c[j+1]-c[j])/(3*h[j])}
 const e=n-2,se=b[e]+2*c[e]*h[e]+3*d[e]*h[e]*h[e];
 return t=>{if(t<=x[0])return y[0]+b[0]*(t-x[0]);if(t>=x[n-1])return y[n-1]+se*(t-x[n-1]);let i=0;while(t>x[i+1])i++;const u=t-x[i];return y[i]+u*(b[i]+u*(c[i]+u*d[i]))}};
// a drawn curve as a dense polyline; dist() returns [signed distance (+ on the left of its direction), arc parameter 0..1]
const curve=(P,n=160)=>{const q=[];const T=P.map((_,i)=>i),X=spl(P.map((p,i)=>[i,p[0]])),Y=spl(P.map((p,i)=>[i,p[1]]));for(let i=0;i<=n;i++){const t=i/n*(P.length-1);q.push([X(t),Y(t)])}
 return(x,y)=>{let b=1e9,s=1,u=0;for(let i=0;i<n;i++){const A=q[i],B=q[i+1],ex=B[0]-A[0],ey=B[1]-A[1],px=x-A[0],py=y-A[1],t=cl((px*ex+py*ey)/(ex*ex+ey*ey)),dx=px-ex*t,dy=py-ey*t,d=dx*dx+dy*dy;if(d<b){b=d;s=ex*py-ey*px>0?1:-1;u=(i+t)/n}}return[Math.sqrt(b)*s,u]}};

// ---------------------------------------------------------------- the lid seam (same formula in src/12_face.js)
// o = offset from the eye centre toward the OUTER corner. Closed: one curved seam in the lower third.
export const seam=o=>{const t=cl((o+5.2)/10.6);return mix(-.55,.5,t)-7.2*t*(1-t)*(1-.12*(t-.5))};

// ---------------------------------------------------------------- outline, profile
const CY=-5,OV=[[0,34],[8,32.2],[14,27.2],[18,19.5],[19.6,10],[19.7,1],[19.3,-6],[17.5,-13],[14.9,-19.5],[11.2,-25.5],[7.8,-30.2],[4.3,-33.4],[0,-34.7]].map(([x,y])=>[Math.atan2(x,y-CY),Math.hypot(x,y-CY)]);
const oval=spl([...[2,1].map(i=>[-OV[i][0],OV[i][1]]),...OV,...[11,10].map(i=>[2*Math.PI-OV[i][0],OV[i][1]])]); // mirrored at both ends, so no crease on the midline
const prof=spl([[-36,1],[-34,3.2],[-31,4.4],[-27,4.2],[-22,4.3],[-16,3.9],[-8,3.4],[-2,3.9],[3,5.0],[7,6.1],[12,6.6],[17,6.3],[22,4.6],[27,1.6],[31,-2.5],[35,-9]]);
// one line: down the side of the nose, up round the socket, along the brow, out to the temple
const brow=curve([[2.3,-8],[1.95,-4],[1.9,-.5],[2.5,2.6],[4.3,5.5],[7.6,7.6],[11.4,8.3],[15,7.1],[17.8,4.2]]);
const orbit=curve([[-1.5,1.2],[2.7,-2.4],[5.6,-4.4],[9.3,-5.0],[13,-3.7],[16,-.8],[18,3]]);
// nose
const ridge=spl([[-15.2,4.4],[-14.5,6.0],[-13.8,7.9],[-12.9,9.6],[-11.8,10.1],[-10.4,9.85],[-8,8.85],[-5,7.35],[-2,5.95],[.5,5.15],[3,5.2],[6,5.9],[9,6.5]]);
const rw=spl([[-13,1.5],[-11,1.25],[-8,.95],[-4,.8],[0,.95],[4,1.8],[8,3]]),rs=spl([[-14,2.1],[-11,2.0],[-8,1.75],[-4,1.45],[0,1.2],[4,.8],[8,.3]]);
// lips: top edge, parting (same formula in src/12_face.js), bottom edge
export const part=x=>{const t=Math.abs(x)/6.8;return -21.15+.55*t*t+.33*Math.exp(-(((t-.36)/.17)**2))};
const LW=6.8,even=P=>spl([...P.slice(1).reverse().map(([x,y])=>[-x,y]),...P]),lipT=even([[0,-18.25],[.7,-17.9],[1.6,-17.45],[3,-17.9],[5,-19.35],[LW,-20.6]]),lipP=part,lipB=even([[0,-25.15],[1.6,-25.05],[3.2,-24.35],[5,-22.85],[LW,-20.75]]);
const upF=spl([[0,-.25],[.08,.42],[.25,.86],[.5,.86],[.8,.52],[1,.36],[1.4,.2]]),loF=spl([[0,-.25],[.08,.45],[.25,.95],[.45,1.05],[.7,.8],[.9,.36],[1,.1],[1.3,-.12]]);
// hair
const hairl=curve([[0,26.4],[4.5,24.2],[9,20.9],[13,16],[15.8,10],[17.4,3.5],[18.3,-3],[18.7,-10],[17.9,-18],[17.6,-26],[19.6,-36],[23,-50]]);

export function F(x,y){const ax=Math.abs(x),dy=y-CY,r=Math.hypot(ax,dy),th=Math.atan2(ax,dy);
 // the mass of the head: a profile swept inside an oval
 const t=r/oval(th),tc=Math.min(t,.965),p=2.25,g=1-Math.sqrt(1-Math.pow(tc,p)),g1=.5*p*Math.pow(tc,p-1)/Math.sqrt(1-Math.pow(tc,p));
 let z=prof(y)-20*(g+(t>tc?(t-tc)*g1*1.2:0));
 // muzzle, chin, cheekbones, the hollow under them
 z+=1.15*Math.exp(-(ax*ax/64+(y+20.5)**2/40));
 z+=1.35*Math.exp(-(ax*ax/22+(y+30.9)**2/9));
 z-=.35*Math.exp(-(ax*ax/16+(y+26.6)**2/3));
 {const cx=ax-12.8,c=y+6.6,a=cx*.88+c*.47,b=-cx*.47+c*.88;z+=1.75*Math.exp(-(a*a/38+b*b/11))}
 z+=.7*Math.exp(-((ax-8.5)**2/24+(y+10.5)**2/26));
 z-=1.3*Math.exp(-((ax-13.4)**2/20+(y+16.5)**2/34));
 // forehead with a soft central plane, brow ridge
 const B=brow(ax,y),d=-B[0],u=B[1];// d>0 inside the socket
 z+=.5*ga(d+1.1,1.6)*ss(.28,.55,u)*ss(1,.75,u);
 // nose, as a ridge with a rounded edge and planar sides
 {const R=rw(cl(y,-14,8)),n=ridge(cl(y,-15.6,9))-rs(cl(y,-14,5))*(Math.sqrt(ax*ax+R*R)-R)-(y<-14.8?(-14.8-y)*3:0)-(y>3?(y-3)**2*.09:0)-Math.max(0,ax-6)**2*.4;z=smax(z,n,1.3)}
 // socket: falls from the brow line, climbs softly back to the cheek
 {const O=orbit(ax,y)[0];const e=Math.max(d,0),up=.42*(1-Math.exp(-e/.8))+.58*ss(0,4.6,e),dn=ss(-1.2,3.6,O),side=ss(17.5,10.5,ax);z-=3.35*up*dn*side}
 // the ball under its lid; the upper lid lies over the lower one
 {const ox=ax-EX,q=ox*ox+y*y,s=seam(ox),up=ss(-.07,.07,y-s),inx=ss(-5.5,-4.6,ox)*ss(5.9,4.8,ox),R=mix(RL,mix(RL,RE+.05,inx),1-up),R2=R*R,cap=.86*R2;
  const e=q<cap?ZE+Math.sqrt(R2-q):ZE+Math.sqrt(R2-cap)-(Math.sqrt(q)-Math.sqrt(cap))*2.4;
  z=smax(z,e,mix(2.6,.5,ss(-1,3.2,y))+1.0*ss(3,5.2,Math.abs(ox)));
  z-=.32*ga(y-s+.1,.16)*inx;
  // the skin always clears the eyeball by about .15, so a closed eye never lets it through
  const Rc=RE+.15;if(q<Rc*Rc*.97)z=smax(z,ZE+Math.sqrt(Rc*Rc-q),.08)}
 // tip and wings of the nose
 {const el=(cx,cy,cz,a,b,c)=>{const q=((ax-cx)/a)**2+((y-cy)/b)**2;return q<.93?cz+c*Math.sqrt(1-q):cz+c*(.2646-(Math.sqrt(q)-.9644)*4)};
  z=smax(z,el(0,-11.7,6.8,2.1,2.1,3.2),2.2);z=smax(z,el(2.55,-12.75,3.2,1.75,1.75,3.3),1.7);z-=.42*ga(Math.hypot((ax-2.5)/1.95,(y+12.7)/2.2)-1,.13)*ss(-14.2,-12.4,y)*ss(2.2,3.6,ax);
  const n=((ax-1.65-(y+14.2)*.5)/.95)**2+((y+14.2)/.5)**2;z-=1.5*Math.exp(-n*1.2)}
 // philtrum
 z+=(-.3*ga(ax,mix(.95,.5,ss(-17.6,-14.4,y)))+.13*ga(ax-mix(1.6,1.0,ss(-17.6,-14.4,y)),.75))*ss(-18.2,-17,y)*ss(-14.6,-15.8,y);
 // lips
 {const k=Math.pow(cl(1-(ax/(LW+.15))**2),.55),P=lipP(Math.min(ax,LW)),T=lipT(Math.min(ax,LW)),Bm=lipB(Math.min(ax,LW));
  if(ax<LW+.15){let f=y>P?upF(Math.min((y-P)/Math.max(T-P,.05),1.4)):loF(Math.min((P-y)/Math.max(P-Bm,.05),1.3));
   const o=y>P?(y-T):(Bm-y);if(o>0)f=(y>P?.36:.1)*Math.exp(-o*1.6);z+=f*k*(y>P?1.3:1.75)}
  z-=.42*ga(ax-7.3,1.3)*ga(y+20.7-(ax-7)*.35,1.0)}
 // neck behind the jaw
 {const w=10.2+.03*(y+38)**2*(y<-38?1:0),q=ax/w,nz=-8.4+.1*(-40-y)-10*(q<.94?1-Math.sqrt(1-q*q):.659+(q-.94)*2.75+Math.max(0,q-1.02)*9)+.45*ga(Math.sqrt(ax*ax+1.2)-4.0-(-34-y)*-.3,1.7);z=smax(z,nz,1.6)}
 // hair: parted in the middle, combed down over the temples in locks that follow the hairline
 {const H=hairl(ax,y),h=H[0],a=H[1];if(h>-.6){const m=ss(-.5,.9,h),R=Math.hypot(ax/26.5,(y-2)/37),hz=6.4-26*(1-Math.sqrt(Math.max(.02,1-Math.min(R,.985)**2.3)))-(R>.985?(R-.985)*90:0);
   const f=h+.55*Math.sin(a*15-h*.5)*ss(0,3,h),lock=q=>{const v=q-Math.floor(q);return Math.pow(Math.sin(Math.PI*Math.pow(v,.7)),.8)};
   const wv=.62*lock(f/2.5)+.13*lock(f/.62+.3)+.25*Math.sin(a*15-h*.5);z=mix(z,z+.12+Math.max(0,smax(z,hz,3)-z)*ss(-.5,5,h)+wv*ss(-.3,1.6,h),m)}}
 return Math.max(z,-60)}

// ---------------------------------------------------------------- paint: what is dark or red whatever the light does
// [distance from the hairline into the hair (-1..9 units), dark (brow, lash line), lips] each 0..1
export function paint(x,y){const ax=Math.abs(x),H=hairl(ax,y)[0],ox=ax-EX;
 const B=brow(ax,y),u=B[1];// the brow is drawn just above the ridge, thick near the nose and thinning to the temple
 const bw=mix(.62,.24,ss(.45,1,u)),br=ga(B[0]-.25-bw*.75,bw)*ss(.36,.52,u)*ss(1.0,.93,u);
 const s=seam(cl(ox,-5.2,5.4)),la=ga(y-s+.02,mix(.2,.42,ss(-4,3,ox)))*ss(-5.6,-4.6,ox)*ss(6.6,5.2,ox);
 const no=Math.exp(-(((ax-1.6)/.95)**2+((y+14.15)/.42)**2)*1.3);// nostrils
 const T=lipT(Math.min(ax,LW)),Bm=lipB(Math.min(ax,LW)),e=.14,lp=ss(-e,e,T-y)*ss(-e,e,y-Bm)*ss(LW+.2,LW-.2,ax);
 return[cl((H+1)/10),cl(Math.max(br*.85,la,no)),lp]}

// ---------------------------------------------------------------- bake: the right half only, she is symmetrical
export const G={X:28,Y0:-46,Y1:37,D:.0875,Z0:-44,ZS:60};// z = Z0 + u16/65535*ZS
function bake(){const{X,Y0,Y1,D,Z0,ZS}=G,nx=Math.round(X/D)+1,ny=Math.round((Y1-Y0)/D)+1,Z=new Float32Array(nx*ny),t0=Date.now();
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)Z[j*nx+i]=Math.max(Z0+.01,F(i*D,Y0+j*D));
 const U=new Uint16Array(nx*ny);for(let i=0;i<U.length;i++)U[i]=Math.round((Z[i]-Z0)/ZS*65535);
 // second-order prediction (left+up-upleft), zigzag, low bytes then high bytes
 const lo=Buffer.alloc(U.length),hi=Buffer.alloc(U.length);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const o=j*nx+i,a=i?U[o-1]:0,b=j?U[o-nx]:0,c=i&&j?U[o-nx-1]:0,p=i&&j?a+b-c:a||b;let d=(U[o]-p)<<16>>16;d=((d<<1)^(d>>31))&65535;lo[o]=d&255;hi[o]=d>>8}
 // half-size paint: occlusion, mask, dark, lips
 const mx=(nx+1)>>1,my=(ny+1)>>1,Q=[0,1,2,3].map(()=>Buffer.alloc(mx*my)),QN=[85,255,85,85],at=(i,j)=>Z[Math.min(Math.max(j,0),ny-1)*nx+Math.min(Math.abs(i),nx-1)];
 for(let j=0;j<my;j++)for(let i=0;i<mx;i++){const I=i*2,J=j*2,z=at(I,J);let s=0;const N=20;for(let d=0;d<N;d++){const c=Math.cos(d*2*Math.PI/N),q=Math.sin(d*2*Math.PI/N);let m=0;for(const r of[.2,.4,.75,1.4,2.4,4,6.5,10,14]){m=Math.max(m,(at(Math.round(I+c*r/D),Math.round(J+q*r/D))-z)/r)}s+=m/Math.sqrt(1+m*m)}
  const P=paint(i*2*D,Y0+j*2*D),o=j*mx+i,q=(c,x)=>Q[c][o]=Math.round(cl(x)*QN[c]);q(0,1-s/N*1.2);q(1,P[0]);q(2,P[1]);q(3,P[2])}
 const pl=Q.map(b=>{const d=Buffer.alloc(b.length);for(let j=0;j<my;j++)for(let i=0;i<mx;i++){const o=j*mx+i,a=i?b[o-1]:0,u=j?b[o-mx]:0,c=i&&j?b[o-mx-1]:0;d[o]=(b[o]-(i&&j?a+u-c:a||u))&255}return d});
 const head=Buffer.alloc(32);[nx,ny,mx,my].forEach((v,i)=>head.writeUInt32LE(v,i*4));[D,Y0,Z0,ZS].forEach((v,i)=>head.writeFloatLE(v,16+i*4));
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),f=path.join(root,'assets','face.bin.gz'),gz=zlib.gzipSync(Buffer.concat([head,lo,hi,...pl]),{level:9});fs.writeFileSync(f,gz);
 console.log(nx,ny,mx,my,'gz KB',(gz.length/1024).toFixed(1),'heights',(zlib.gzipSync(Buffer.concat([lo,hi]),{level:9}).length/1024).toFixed(1),'ms',Date.now()-t0)}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)bake();
