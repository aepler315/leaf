// ---------- the land goes on everywhere: the same sheets along the whole way, so that no part of it is a place of its own (29_turn, WITH.one)
const LAND=(()=>{
// Almost periodic, -1..1: five waves a fifth of a turn apart and five more, longer by the golden section. Every part nearly comes back and none ever does
const EX=Float64Array.from([0,1,2,3,4],j=>Math.cos(j*TAU/5+.31)),EZ=Float64Array.from([0,1,2,3,4],j=>Math.sin(j*TAU/5+.31)),PH=Float64Array.of(.7,2.9,5.1,1.3,4.2,3.3,.4,5.8,2.2,1.1);
const never=(x,z)=>{let v=0;for(let j=0;j<5;j++){const d=x*EX[j]+z*EZ[j];v+=Math.cos(d+PH[j])+.62*Math.cos(d*GOLD+PH[j+5])}return v/4.2};
// long and short steps, by the golden section: 1.27 and .82 or so, one on average
const step=(m,s=0)=>.73*m+.45*Math.floor(m*GOLD+s);
// The sheets stand across our way, tier behind tier. a, b: where they face, in degrees, the smallest and the largest. In between they turn little by little, or they would cut each other up
const facing=(a,b,K)=>k=>(a+(b-a)*ss(.12,.88,k/(K-1))+7*Math.sin(k*2.4+a))*Math.PI/180;
const KINDS=[[0,2],[0,1],[2,0],[2,1],[0,2],[2,0],[0,1]];
// Everywhere there are large quiet folds and small crowded ones side by side: how much smaller than usual they are here, from a half to twice, at three sizes at once
// v: how wide a fold is there. A change that would come within a few folds is left out: it would only cut the sheets to scraps
const ROUGH=.62,ROW=6,rough=(x,z,v)=>{const w=l=>ss(9,30,l*TAU/v),a=w(31),b=w(140),c=w(610);   // what counts for nothing is not worked out
 return Math.exp((a&&.34*a*never(x/31,z/31))+(b&&.30*b*never(z/140+3,x/140))+(c&&.24*c*never(x/610,z/610+5))+(b<1&&.26*(1-b)*never(z/2700+1,x/2700)))};
// Along the road and in the leaf over it there are a few great sheets as well, up to three times as large, one part in five: from the road one sees far, and what is alike in size there is only
// a grain. Not elsewhere: they would find no room between the books, and the other leaves above us would get holes
const great=(x,z,v)=>{const w=l=>ss(9,30,l*TAU/v),g=(l,s)=>w(l)&&w(l)*ss(.25,.62,never(x/l+s,z/l-s));return 1+2.2*Math.max(g(45,4),g(260,8),g(1500,12))};
// Sheets of K sizes, each q times the one before. A fold is as wide as it is right for where it stands: near*h+far*d, h: how high we go over the ground there, d: how far off we pass.
// So the ones beside us are large and those behind them small, at every height. Each size runs in a direction of its own (face), and its sheets follow each other
// in long and short steps, never the same run twice.
// way: [x,y,z] along the camera's way; base: the ground; rise: how high the crests climb, by how far off they are; clear: how much of h stays free under us, slope: how fast that ends beside us; keep: how near us the smallest go on though they are too large for there; cap: no higher than this
const grow=(way,{p0,K,q=1.5,near=.05,far=.03,gap=7,deep=4,seed=0,face,base=()=>0,rise=[.02,.14],clear=.3,slope=.5,keep=1e9,cap=null,ok=()=>true,large=false})=>{const L=STOCK.list(),W=way.map(w=>[...w,Math.max(1e-3,w[1]-base(w[0],w[2]))]);
 for(let k=0;k<K;k++){const p=p0*Math.pow(q,k),p1=p/Math.sqrt(q),p2=p*Math.sqrt(q),th=face(k),n=[Math.cos(th),Math.sin(th)],t=[-n[1],n[0]],wl=gap*p*1.9,amp=gap*p*.5,
   lineAt=m=>gap*p*step(m,seed),off=(u,c)=>amp*never(u/wl,c/wl+k*9),R=new Map();let last=null;
  for(const w of W){const d2=(p2/ROUGH-near*w[3])/far;if(d2<=0||last&&Math.hypot(w[0]-last[0],w[1]-last[1],w[2]-last[2])<.15*d2)continue;last=w;
   const c=w[0]*n[0]+w[2]*n[1],u=w[0]*t[0]+w[2]*t[1],m0=Math.floor((c-d2-amp)/(gap*p*1.0081))-1,m1=Math.ceil((c+d2+amp)/(gap*p*1.0081))+1,i0=Math.floor((u-d2)/p),i1=Math.ceil((u+d2)/p);
   for(let m=m0;m<=m1;m++){let r=R.get(m);const cc=lineAt(m);for(let i=i0;i<=i1;i++){let e=r&&r.get(i);if(!e){const a=i*p-u,b=cc-c;if(a*a+b*b>(d2+amp)**2)continue;const s=cc+off(i*p,cc),x=n[0]*s+t[0]*i*p,z=n[1]*s+t[1]*i*p;e=[1e9,1e9,x,z,base(x,z),cc];if(!r)R.set(m,r=new Map());r.set(i,e)}
    const a=e[2]-w[0],b=e[4]-w[1],c_=e[3]-w[2],s=(e[0]-near*w[3])/far;if(s<0||a*a+b*b+c_*c_>1.0001*s*s)continue;       // no nearer than it has been: most of them
    const d=Math.hypot(a,b,c_),v=near*w[3]+far*d;if(v<e[0]){e[0]=v;e[1]=d}}}}
  for(const[m,r]of R){let a=1e9,b=-1e9;for(const[i,e]of r){let v=e[0]*rough(e[2],e[3],e[0]);const vm=p0*Math.pow(q,K-1);if(large&&v<vm)v=Math.min(vm,v*great(e[2],e[3],e[0]));if(v<p1&&(k||e[1]<keep)||v>=p2||!ok(e[2],e[3],p,e[1])){r.delete(i);continue}a=Math.min(a,i);b=Math.max(b,i)}
   for(let i=a,n=0;i<=b+1;i++)if(r.has(i))n++;else{if(n<=ROW)for(;n;n--)r.delete(i-n);n=0}       // no scraps
   for(const[i,e]of r){const[,d,x,z,y,cc]=e,v=.5+.5*never(i/22+k*3.1,cc/(22*p));let h=y+p*STOCK.RAT*.6+d*(rise[0]+rise[1]*v);if(cap)h=Math.min(h,cap(x,z));
    for(const w of W){const g=w[1]-clear*w[3]-.4*p;if(g<h)h=Math.min(h,g+slope*Math.max(0,Math.hypot(w[0]-x,w[2]-z)-p-.5*w[3]))}e[6]=h}
   STOCK.rank(L,a,b,p,b=>b.m,i=>{const e=r.get(i);if(!e)return null;const[,d,x,z,,cc,h]=e,g=.05*p,ds=(off(i*p+g,cc)-off(i*p-g,cc))/(2*g),l=Math.hypot(1,ds);
    return{o:[x,0,z],top:h,m:deep,Z:[(n[0]-t[0]*ds)/l,0,(n[1]-t[1]*ds)/l],d}},KINDS[((k*3+m)%7+7)%7],{slide:m&1?1:-1})}
  // From one crest to the next the sheet lies flat, below everything that can come loose from it: the tread of the step. So there is paper wherever one looks, also from above and from below
  for(const[m,r]of R){const r2=R.get(m+1),N=6;if(r2)for(const[i,A]of r){if(i%N||!r.has(i+N/2)||!r2.has(i+N/2))continue;const B=r.get(i+N),C=r2.get(i),D=r2.get(i+N);if(!B||!C||!D)continue;
   const y0=Math.min(A[6],C[6]),y1=Math.min(B[6],D[6]),c=j=>(A[j]+B[j]+C[j]+D[j])/4,ax=j=>(B[j]-A[j]+D[j]-C[j])/4,az=j=>(C[j]-A[j]+D[j]-B[j])/4,lz=Math.hypot(az(2),az(3));
   STOCK.sheet(L,[c(2),(y0+y1)/2-3.3*p,c(3)],[ax(2)*1.02,(y1-y0)/2,ax(3)*1.02],[0,.05*p,0],[az(2),.12*(C[6]-A[6]),az(3)],((m*3+k)%7+7)%7<4?0:2,p,.42,lz)}}}
 return L};
const wayIn=(F,b0,b1,s,mir)=>{const w=[];for(let b=b0;b<=b1;b+=s){const p=rawPose(b).p;w.push(inP(F,mir?mirW(p):p))}return w};
// how far a point is from the way
const apart=way=>{const W=way.filter((w,i)=>i%6==0||i==way.length-1);return(x,z)=>{let d=1e18;for(let i=1;i<W.length;i++){const a=W[i-1],b=W[i],u=b[0]-a[0],v=b[2]-a[2],t=cl(((x-a[0])*u+(z-a[2])*v)/(u*u+v*v+1e-9));d=Math.min(d,(a[0]+u*t-x)**2+(a[2]+v*t-z)**2)}return Math.sqrt(d)}};
// Wherever we are, the land goes up on both sides of our way: we are always down in the fold of an open book. d: how far from the way; w: half its bottom; a: how steep; r: how round it begins
const vale=(d,w=18,a=.62,r=24)=>a*(Math.sqrt(Math.max(0,d-w)**2+r*r)-r);
// ----- the books on the plain are one of the forms the sheet can take, no more often than the others. r: the row, counted from ours; s: along it from home. True where no book stands
const PL=1.9,taken=(r,s)=>{if(!WITH.one||(r==0||r==-1)&&Math.abs(s)<(r?12:26))return false;const x=(s+4000)/(2*PL)+((r*GOLD%1)+1)%1*89,B=m=>8*m+5*Math.floor(m*GOLD);let m=Math.floor(x/11.09)-1;for(let i=0;i<3;i++)if(B(m+1)<=x)m++;
 return Math.floor(((m*(1+GOLD)+r*2.3606)%3+3)%3)>=1};
// s, c: along our row and across the rows. No sheet where a book stands, where the line runs, or where the two rolls turn
const room_=(x,z,second)=>{const d=sub(outP(PLAINF,[x,0,z]),homeC()),s=dot(d,HA),c=dot(d,HB),q=c-AISLE;if(!second&&(Math.abs(q)<5.6&&s>-26&&s<64||Math.abs(q)<24&&s>=58&&s<116))return false;
 const rr=Math.hypot(R0+s,c),v=Math.atan2(c,R0+s)*R0/PITCH,g=Math.floor((v*PITCH/R0+.001)/GP);for(let i=0;i<ROWS;i++){const r=g*ROWS+i,e=(Math.atan2(c,R0+s)-(rowPhi(g,i)-PHI0))*rr;if(Math.abs(e)<5&&!taken(r,rr-R0))return false}return true};
// ----- the leaves above us lie the other way up. Heights over the first plain, over the valley's floor (from where we stop) and over the second plain
const over=(F,h)=>within(F,place([0,h,0],[-1,0,0],[0,-1,0],[0,0,1])),HC=430,HV=235,H2=2300,FACE=over(PLAINF,HC),FACE1=over(HALL1,HV),FACE3=over(HALL2,HV),FACE2=over(PLAINF,H2),FACEB=over(BELTF,0);
// the belt under us: height and middle of the road, half its width, by how far along
const bed=(()=>{const n=600,T=[];for(let i=0;i<=n;i++){const s=200*Math.pow(420,i/n),p=beltPt(s);T.push([p[0],p[1],p[2],RIB.B(s)])}
 return x=>{if(x<=T[0][0])return[1.2,0,17.4];let a=0,b=n;while(b-a>1){const m=(a+b)>>1;T[m][0]>x?b=m:a=m}const u=cl((x-T[a][0])/(T[b][0]-T[a][0]),0,1);return[1,2,3].map(k=>mix(T[a][k],T[b][k],u))}})();
// Of the road only a lane is left, as wide as a print and a half on either side. Beyond the last print that comes to us it winds along the bottom of the fold like everything else. [middle, half width]
const lane=(()=>{const T=[];for(let x=-31;x<=1402;x+=.25){const u=ss(70,130,x);T.push([u*11*never(x/90,2.3),mix(4.5,2.9,u)*(1+.42*never(x/9.7,5.1))])}
 return x=>{const u=cl((x+31)*4,0,T.length-1.001),i=Math.floor(u);return[mix(T[i][0],T[i+1][0],u-i),mix(T[i][1],T[i+1][1],u-i)]}})();
let D=null,G=null;
const build=()=>{const O={};
 const home=inP(PLAINF,homeC()),way1=wayIn(PLAINF,22,51.4,.1),oc=inP(PLAINF,LEAF.OC),ol=inD(PLAINF,LEAF.OUTW);
 // over the rim it goes on up to the hills, except on the side that is turned over our heads: there it would reach down to us
 const d1=apart(way1),beyond=(x,z)=>(x-oc[0])*ol[0]+(z-oc[2])*ol[2],
  // what lies beyond the cut of the sheet that is turned (EDGE in 29_turn) stays, and goes on to the hills
  oa=inD(PLAINF,[-LEAF.OUTW[1],LEAF.OUTW[0],0]),stays=(x,z,p=0)=>(x-oc[0])*oa[0]+(z-oc[2])*oa[2]<p-LEAF.EDGE[0]-LEAF.EDGE[1]*beyond(x,z);
 O.plain=grow(way1,{p0:1.9,K:10,seed:.4,face:facing(62,152,10),gap:4,keep:2.5,rise:[.02,.12],slope:.8,cap:(x,z)=>beyond(x,z)>0?70:1e9,base:(x,z)=>{const u=beyond(x,z),t=vale(d1(x,z));return u>0?Math.min(t,30+Math.max(0,t-30)*Math.exp(-u/60)):t},
  ok:(x,z)=>{const r=Math.hypot(x,z);return r<(beyond(x,z)>0&&!stays(x,z)?2050:2500)&&(r<640||Math.hypot(x-home[0],z-home[2])>420||room_(x,z))}});
 // far off every leaf above comes down to the land
 O.above=(()=>{const w=wayIn(FACE,20,60,.1),d=apart(w);return grow(w,{p0:22,K:6,seed:1.9,face:facing(40,28,6),gap:6.5,rise:[.02,.06],base:(x,z)=>90*never(x/520,z/520)+260*ss(700,2500,d(x,z)),clear:.6})})();
 // ----- under the fall and beside the road, up to the gate; across the road, further on, until it is needed; and the leaf over it
 const wayB=wayIn(BELTF,60.3,86.6,.1),lie=(x,z)=>{const[y]=bed(x);return x<=235?0:y-.10*(x-235)-1.2},
  // no sheet on the lane, none where the wall stands that we are set into, or in the bend of it behind us
  road=(x,z)=>{const[,c]=bed(x);if(x>-34&&x<14&&Math.abs(z-c)<18.4)return Math.hypot(x-15.75,z-c)>9.4||Math.abs(z-c)<5.4;const[m,w]=lane(x);return x>=14&&x<700&&(Math.abs(z-c-m)<w+.6||x<26&&Math.abs(Math.hypot(x-15.75,z-c)-13.6)<1.7)},
  // no straight trough: one side rises more gently, and both go up and down
  rise_=(x,z)=>{const[,c,w]=bed(x),e=lie(x,z),d=Math.abs(z-c),s=ss(-9,9,z-c);return x<700?e+vale(d,(x<22?6:7+.03*Math.max(0,x-120))+7*s,mix(.62,.34,s),7)*(1+.45*never(x/58,z/58+4)):e+vale(Math.abs(z-c),1.1*w,.5,.5*w)};
 // along the road they stand across it; further on, where we are carried past them sideways, they stand across what we see then; in front of the gate across the way again
 const soil={p0:.9,K:16,q:1.62,seed:2.2,face:k=>(90*ss(3.4,6,k)*(1-ss(12.4,14.2,k))+7*Math.sin(k*2.4))*Math.PI/180,gap:7,near:.05,far:.032,rise:[.03,.10],base:rise_,keep:9,slope:.8,cap:(x,z)=>{const[y,c,w]=bed(x);return x<700?1e9:y-.03*x+1.2*Math.max(0,Math.abs(z-c)-2.3*w)}};
 O.belt=grow(wayB,{...soil,large:true,ok:(x,z,p)=>x<56000&&!road(x,z)});
 O.across=grow(wayB.filter(w=>w[1]<20),{...soil,K:8,cap:null,clear:-9,ok:(x,z,p)=>x>420&&x<1500&&Math.abs(z)<9+2*p});
 O.over=grow(wayIn(FACEB,68.1,86.4,.1),{p0:1.9,K:14,q:1.62,seed:.9,face:k=>(90*ss(2.4,4.6,k)*(1-ss(11.2,12.8,k))+7*Math.sin(k*2.4+1))*Math.PI/180,gap:6,near:.05,far:.032,rise:[.02,.07],clear:.45,slope:1.5,large:true,base:(x,z)=>{const s=Math.max(0,-x),[y,c]=bed(s);return-(y+44+.42*s)+.16*Math.max(0,Math.abs(z-c)-40-.5*s)},ok:(x,z)=>x>-57000});
 // ----- the walls we fall between and the end of the valley: tier under tier, in long and short steps, so that no wall is one flat thing
 {const L=O.shaft=STOCK.list(),f=CITY.way(60.2).f,F=nrm([f[0],0,f[2]]),S=[-F[2],0,F[0]];
  for(const s of[-1,1])for(let j=0;j<17;j++){const y=-31-33*(step(j+1,s<0?.3:.8)),p=[5.2,3.4,6.8][(j*5+(s<0?1:0))%3],n=Math.round(170/p),o=add(CITY.DOWN,S,s*(28.6-.45*j-[0,7,3,9.5,1.5,5][((j*5+(s<0?2:0))%6+6)%6]));
   STOCK.rank(L,-n,n,p,3,i=>{const q=add(o,F,i*p);return{o:q,top:y+p*(1.1*Math.sin(i*.31+j*2)+.8*Math.sin(i*.12+j)),Z:mul(S,-s),d:24}},KINDS[(j*3+(s<0?2:0))%7],{slide:j&1?1:-1,not:4})}}
 {const L=O.wall=STOCK.list();for(let j=0;j<19;j++){const y=118-30*step(j,.4),p=[4.4,2.9,5.6][(j*5)%3],z=-13+1.2+.5*((j*3)%5),k=Math.max(0,[...Array(14).keys()].findIndex(k=>-46+5.5*k+.72*k*k>y+9)),x1=y<-70?20:-(25+14.5*k)-4;
   STOCK.rank(L,Math.ceil(-250/p),Math.floor(x1/p),p,3,i=>({o:[i*p,0,z],top:y+p*(1.1*Math.sin(i*.29+j*2)+.8*Math.sin(i*.13+j)),Z:[0,0,1],d:60}),KINDS[(j*3)%7],{slide:j&1?1:-1})}}
 // across the valley, one behind the other. They sink into it before it is seen whole
 {const L=O.cross=STOCK.list();for(let j=0;j<15;j++){const d=38*Math.pow(1.22,1.02*step(j,.2)),p=.030*d+1.4,y0=-54+.16*d+12*Math.sin(j*2.4),k=Math.max(0,[...Array(14).keys()].findIndex(k=>-46+5.5*k+.72*k*k>y0+4)),w=25+14.5*(k+2),n=Math.ceil(w/p);
   STOCK.rank(L,-n,n,p,b=>b.m,i=>{const x=i*p,a=.20*d*Math.sin(x/d*2.1+j*1.7),top=y0+.05*d*Math.sin(x/d*5+j*2.1);return{o:[x,0,-d+.25*a],top,m:Math.max(1,Math.ceil((top+74)/(p*STOCK.RAT))),Z:[0,0,1],d}},KINDS[(j*3+1)%7],{slide:j&1?1:-1})}}
 O.lid=(()=>{const w=[];for(let b=86.4;b<=96.5;b+=.1){const p=HALLIN(b);w.push([-p[0],HV-p[1],p[2]])}const d=apart(w);return grow(w,{p0:9,K:6,seed:3.1,face:facing(90,90,6),gap:6.5,rise:[.02,.06],clear:.5,base:(x,z)=>30*never(x/210,z/210)+190*ss(260,1100,d(x,z))})})();
 // ----- the second plain, from the side we come from, and the leaf above it, which is also the one above the two last lands
 const way2=wayIn(PLAINF,102,114.2,.08,true);
 // here too we are in the fold, and it goes on beyond the rim, so that the plain has no round edge: not on the side that stands up
 const lc=inP(PLAINF,mirW(add(irisC(1),[1,0,0],330)))[0],d2=apart(way2);
 O.last=grow(way2,{p0:1.9,K:13,seed:.6,face:facing(62,90,13),gap:4.5,near:.075,far:.05,keep:2.5,rise:[.02,.09],clear:.5,slope:.5,cap:x=>x>lc-150?190:1e9,
  base:(x,z)=>{const t=vale(d2(x,z),18,.42,60),u=x-lc+150;return u>0?Math.min(t,40+Math.max(0,t-40)*Math.exp(-u/150)):t},
  // we come down on it almost upright: the nearer to home the smaller
  ok:(x,z,p)=>{const r=Math.hypot(x,z),h=Math.hypot(x-home[0],z-home[2]);return r<(x>lc-250?2050:3300)&&h>15&&(h>110?h>70+11*p:p<5&&room_(x,z,1))}});
 O.over2=(()=>{const w=wayIn(FACE2,98.2,111.4,.1,true),d=apart(w);return grow(w,{p0:62,K:5,seed:4.1,face:facing(90,90,5),gap:6.5,far:.026,rise:[.02,.06],clear:.5,base:(x,z)=>260*never(x/1900,z/1900)+1500*ss(1800,6500,d(x,z))})})();
 // ----- the land beyond the edge of the last page (32_two), in its own units. We stay where we are; the sheet is swung to and fro in front of us
 {const w=[inP(TWO.LIES(.93),SEAT().p)],aside=(x,z)=>Math.abs(x-TWO.bottom(z)),floor=(x,z)=>vale(aside(x,z),14+.03*Math.max(0,-z),.62,12);
  const L=O.two=grow(w,{p0:.8,K:14,q:1.6,seed:2.7,face:facing(90,90,14),gap:4,near:.05,far:.030,rise:[.02,.08],clear:.35,slope:.7,base:floor,
   ok:(x,z,p)=>z<24&&aside(x,z)>12.4+1.1*p&&Math.abs(x)<.95*(28-z)+10+4*p});
  // the sheet itself, under the row of pages and beside it
  for(let k=-1;k<40;k++){const l=30*Math.pow(1.09,Math.max(0,k)),z=k<0?16:-30*(Math.pow(1.09,k)-1)/.09-l/2,x=TWO.bottom(z);STOCK.sheet(L,[x,-.35-.02*k,z],[40+.2*Math.max(0,-z),0,0],[0,.05,0],[0,0,k<0?17:l*.52],k%3?2:0,3.4,.25,z)}}
 const R={};for(const k in O)R[k]=STOCK.pack(O[k]);STOCK.stay(R.plain,stays);
 // where we go over the crests beside us (48-49) no road is laid out: from below, dark, they were claws
 const at_=inP(PLAINF,rawPose(48.8).p);for(const d of R.plain.o)for(let i=0;i<d.length;i+=16)if(Math.floor(d[i+3]/32)%8==4&&d[i+14]>5&&Math.hypot(d[i]-at_[0],d[i+2]-at_[2])<320)d[i+3]%=32;return R};
// It is made once, for the film as it is: over its own grid and not in calm mode, whatever is playing. So it is the same land for everyone
const asMade=f=>{const m=MAP,c=CALM,t=TBL;if(!m&&!c)return f();TBL=null;calmRates(false);setSong(null);const r=f();calmRates(c);setSong(m);TBL=t;return r};
const init=()=>{if(!WITH.one&&!WITH.two)return;if(!D)D=asMade(build);G={};for(const k in D)G[k]=STOCK.field(D[k])};
const ST=[0,1,.10,0];
return{init,asMade,step,never,taken,lane,wayIn,lists:()=>D,FACE,FACE1,FACE2,FACE3,FACEB,draw:(k,e,q,o={})=>STOCK.draw(G[k],e,q,{st:ST,cut:LEAF.loose(B_),deep:.10,thin:.035,...o})}})();
