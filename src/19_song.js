// ---------- any song. Listens to samples and lays the film's 0-130 bars over them.
// Everything is inside one function that uses nothing from outside, so the player can run the same text in a Worker and node can run it in tests.
// analyzeSong(mono, rate) -> what is in the song. makeMap(analysis) -> plain data: which second is which film bar, where the beats are.
// mapFns(map) -> the functions the film calls. Same samples in, same film out.
function songEngine(){
const BAR0=240/127,CODA=246-(.05+116*BAR0);                 // a film bar at normal pace; the silent coda, in seconds
const cl=(x,a,b)=>x<a?a:x>b?b:x,ln=Math.log,med=a=>{const s=Float64Array.from(a).sort();return s.length?s[s.length>>1]:0};
const pct=(a,p)=>{const s=Float32Array.from(a).sort();return s.length?s[Math.min(s.length-1,Math.floor(p*s.length))]:0};
const pre=a=>{const o=new Float64Array(a.length+1);for(let i=0;i<a.length;i++)o[i+1]=o[i]+a[i];return o};
const avg=(P,a,b)=>{const n=P.length-1;a=cl(Math.round(a),0,n);b=cl(Math.round(b),0,n);return b>a?(P[b]-P[a])/(b-a):0};
const CHZ=20;                                                // the slow curves are sampled this often
// two real frames per complex transform
function fft2(N){const L=Math.log2(N),rev=new Uint16Array(N),c=new Float32Array(N/2),s=new Float32Array(N/2);for(let i=0;i<N;i++){let r=0;for(let k=0;k<L;k++)r|=(i>>k&1)<<(L-1-k);rev[i]=r}for(let i=0;i<N/2;i++){c[i]=Math.cos(2*Math.PI*i/N);s[i]=-Math.sin(2*Math.PI*i/N)}
 return(re,im)=>{for(let i=0;i<N;i++){const j=rev[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  for(let h=1;h<N;h*=2){const st=N/(2*h);for(let i=0;i<N;i+=2*h)for(let k=0,w=0;k<h;k++,w+=st){const a=i+k,b=a+h,x=re[b]*c[w]-im[b]*s[w],y=re[b]*s[w]+im[b]*c[w];re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}}}
function spectra(x,sr){const hop=Math.round(sr/100),N=sr>12000?512:256,n=Math.max(1,Math.floor(x.length/hop)),NB=20,E=new Float32Array(n*NB),pw=new Float32Array(n),F=fft2(N),win=new Float32Array(N),re=new Float32Array(N),im=new Float32Array(N);
 for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(2*Math.PI*(i+.5)/N);
 const top=sr*.47,edge=[];for(let i=0;i<=NB;i++)edge.push(40*Math.pow(top/40,i/NB)*N/sr);const lo=[],hi=[];for(let i=0,p=1;i<NB;i++){lo[i]=p;hi[i]=Math.max(p+1,Math.round(edge[i+1]));p=hi[i]}hi[NB-1]=Math.min(hi[NB-1],N/2);
 for(let f=0;f<n;f+=2){for(let i=0;i<N;i++){const a=f*hop+i-(N>>1)+(hop>>1),b=a+hop;re[i]=(x[a]||0)*win[i];im[i]=(x[b]||0)*win[i]}F(re,im);
  for(let k=0;k<NB;k++){let p=0,q=0;for(let j=lo[k];j<hi[k];j++){const m=N-j,a=re[j]+re[m],b=im[j]-im[m],c=im[j]+im[m],d=re[m]-re[j];p+=a*a+b*b;q+=c*c+d*d}E[f*NB+k]=p;if(f+1<n)E[(f+1)*NB+k]=q}}
 for(let f=0;f<n;f++){let s=0;for(let i=f*hop,e=Math.min(x.length,i+hop);i<e;i++)s+=x[i]*x[i];pw[f]=s/hop}
 const fc=lo.map((a,i)=>(a+hi[i])*.5*sr/N);return{E,pw,n,NB,fps:sr/hop,fc}}
const smooth=(a,r)=>{const P=pre(a),o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=avg(P,Math.max(0,i-r),Math.min(a.length,i+r+1));return o};
function analyzeSong(x,sr){
 for(let i=0;i<x.length;i++)if(!(Math.abs(x[i])<16)){x=Float32Array.from(x,v=>v>-16&&v<16?v:0);break} // damaged float files
 const dur=x.length/sr,{E,pw,n,NB,fps,fc}=spectra(x,sr);
 // ----- what can be heard at all
 const P=pre(pw),ref=Math.max(1e-10,pct(pw,.9),.1*pct(Array.from({length:Math.ceil(n/50)},(_,i)=>avg(P,i*50,i*50+50)),.98)),floor=Math.max(ref*10**-4.2,10**-6.4);let a0=0,a1=n;const heard=i=>avg(P,i,i+10)>floor;while(a0<n-10&&!heard(a0))a0++;while(a1>a0+10&&!heard(a1-10))a1--;
 const quiet=ref<=1e-9||a1-a0<30,start=quiet?0:a0/fps,end=quiet?dur:Math.min(dur,a1/fps);
 // ----- onsets: how much louder each band is than it was 20 ms ago, in log terms, against its neighbourhood
 const O=new Float32Array(n),OL=new Float32Array(n),bm=new Float32Array(NB);for(let k=0;k<NB;k++){let s=0;for(let f=0;f<n;f++)s+=E[f*NB+k];bm[k]=s/n+1e-9}
 let lg=new Float32Array(NB*3);for(let f=0;f<n;f++){const c=(f%3)*NB,p=((f+1)%3)*NB;let s=0,l=0;for(let k=0;k<NB;k++){const v=ln(1+E[f*NB+k]/bm[k]*12);const d=f>1?v-lg[p+k]:0;lg[c+k]=v;if(d>0){s+=d;if(fc[k]<170)l+=d}}O[f]=s/NB;OL[f]=l}
 const norm=a=>{const m=smooth(a,Math.round(fps*.6)),o=new Float32Array(n);let s=0;for(let i=0;i<n;i++){o[i]=Math.max(0,a[i]-m[i]);s+=o[i]*o[i]}s=Math.sqrt(s/n)||1;for(let i=0;i<n;i++)o[i]=Math.min(o[i]/s,6);return o};
 const on=norm(O),ol=norm(OL),oo=new Float32Array(n);for(let i=0;i<n;i++)oo[i]=on[i]+.6*ol[i];
 // ----- tempo: autocorrelation in 14 s windows, scored for 85-170 BPM with its multiples, then one smooth line through the song
 const NT=121,T0=82,T1=176,bpmAt=i=>T0*Math.pow(T1/T0,i/(NT-1)),HW=Math.round(7*fps),ST=Math.round(fps),W=Math.max(1,Math.ceil(n/ST)),ML=Math.ceil(8*60/T0*fps)+2,G=new Float32Array(W*NT),clar=new Float32Array(W),gl_=new Float64Array(NT),ac=new Float32Array(ML+1);
 for(let w=0;w<W;w++){const c=w*ST,p=Math.max(0,c-HW),q=Math.min(n,c+HW);let z=0,mu=0;for(let i=p;i<q;i++)mu+=oo[i];mu/=Math.max(1,q-p);for(let i=p;i<q;i++)z+=(oo[i]-mu)**2;z=Math.max(z,.12*(q-p));
  for(let l=8;l<=ML;l++){let s=0;for(let i=p+l;i<q;i++)s+=(oo[i]-mu)*(oo[i-l]-mu);ac[l]=s/z*Math.min(1.6,(q-p)/Math.max(1,q-p-l))}
  let m=0,mx=-9;for(let i=0;i<NT;i++){const L=60/bpmAt(i)*fps;let s=0;for(const[k,g]of[[.5,.25],[1,1],[2,1],[3,.3],[4,1],[6,.3],[8,1]]){const u=L*k,j=u|0,f=u-j;s+=g*Math.max(ac[j]*(1-f)+ac[j+1]*f,j>8?Math.max(ac[j-1],ac[j+1])*.6:0)}const b=bpmAt(i);s*=Math.exp(-.5*(ln(b/122)/.62)**2);G[w*NT+i]=s;m+=s/NT;mx=Math.max(mx,s)}
  clar[w]=Math.max(0,mx-m);for(let i=0;i<NT;i++){const v=Math.max(0,G[w*NT+i]-m);G[w*NT+i]=v;gl_[i]+=v}}
 let gm=0;for(const v of gl_)gm=Math.max(gm,v);const C=new Float32Array(W*NT),B=new Int16Array(W*NT);
 for(let w=0;w<W;w++){let best=-1e9,bi=0;if(w)for(let i=0;i<NT;i++)if(C[(w-1)*NT+i]>best){best=C[(w-1)*NT+i];bi=i}
  for(let i=0;i<NT;i++){const e=G[w*NT+i]+.35*gl_[i]/(gm||1);if(!w){C[i]=e;continue}let v=best-2.2,b=bi;for(let d=-3;d<=3;d++){const j=i+d;if(j<0||j>=NT)continue;const u=C[(w-1)*NT+j]-Math.abs(d)*.12;if(u>v){v=u;b=j}}C[w*NT+i]=v+e;B[w*NT+i]=b}}
 const tp=new Float32Array(W);{let i=0,m=-1e9;for(let k=0;k<NT;k++)if(C[(W-1)*NT+k]>m){m=C[(W-1)*NT+k];i=k}for(let w=W-1;w>=0;w--){tp[w]=bpmAt(i);i=B[w*NT+i]}}
 const w0=Math.floor(start),w1=Math.max(w0+1,Math.ceil(end)),clarity=med(clar.subarray(w0,w1)),mt=med(tp.subarray(w0,w1))||110;
 // one passage counted twice as fast as the rest is the same tempo
 for(let w=0;w<W;w++){const r=Math.log2(tp[w]/mt);if(Math.abs(Math.abs(r)-1)<.1)tp[w]*=r>0?.5:2}
 // ----- beats: the chain of onsets that keeps the best time
 let beats=[],beatless=quiet||clarity<.42;let bpm=med(tp.subarray(w0,w1))||110;
 if(!beatless){const lnT=new Float64Array(512);for(let i=1;i<512;i++)lnT[i]=ln(i);const S=new Float32Array(n),K=new Int32Array(n);const oi=new Float32Array(n);for(let i=0;i<n;i++)oi[i]=.25*(oo[i-1]||0)+.5*oo[i]+.25*(oo[i+1]||0);
  for(let i=0;i<n;i++){const w=i/ST,wi=Math.min(W-1,w|0),p=60/(tp[wi]+(tp[Math.min(W-1,wi+1)]-tp[wi])*(w-wi))*fps,lp=ln(p),lo=Math.ceil(p*.6),hi=Math.floor(p*1.6);let v=0,b=-1;for(let d=lo;d<=hi&&d<=i;d++){const q=lnT[d]-lp,u=S[i-d]-90*q*q;if(u>v){v=u;b=i-d}}S[i]=v+oi[i];K[i]=b}
  let i=Math.min(n-1,Math.round(end*fps)),m=-1;for(let k=i;k>i-80&&k>=0;k--)if(S[k]>m){m=S[k];i=k}for(;i>=0;i=K[i])beats.push(i);beats.reverse();
  // the grid must sit where the weight is: if the half-beats carry clearly more low end and more onset, move there
  const pk=(a,c)=>{let v=0;const j=Math.round(c);for(let k=-2;k<=2;k++)v=Math.max(v,a[j+k]||0);return v};let A=0,H=0;for(let k=0;k+1<beats.length;k++){const h=(beats[k]+beats[k+1])/2;A+=pk(on,beats[k])+1.5*pk(ol,beats[k]);H+=pk(on,h)+1.5*pk(ol,h)}
  if(H>A*1.18)beats=beats.slice(0,-1).map((b,k)=>(b+beats[k+1])/2);
  // each beat is put on a straight line through its neighbours, trusted by how clearly it was struck. Where time bends too much for a line it is left alone
  const fine=b=>{const j=Math.round(b);const a=oi[j-1]||0,c=oi[j]||0,d=oi[j+1]||0,q=a-2*c+d;return b+(q<0?cl(.5*(a-d)/q,-.5,.5):0)};const pr=steady(beats.map(fine),b=>pk(on,b)+1.5*pk(ol,b)),M=pr.length,wt=pr.map(b=>.03+pk(oo,b));
  beats=pr.map((b,k)=>{for(const R of[12,5,2]){let sw=0,sx=0,sy=0,xx=0,xy=0;for(let j=Math.max(0,k-R);j<=Math.min(M-1,k+R);j++){const g=wt[j],u=j-k;sw+=g;sx+=g*u;sy+=g*pr[j];xx+=g*u*u;xy+=g*u*pr[j]}const D=sw*xx-sx*sx;if(!(D>0))break;const s=(sw*xy-sx*sy)/D,c=(sy-s*sx)/sw;let r=0;for(let j=Math.max(0,k-R);j<=Math.min(M-1,k+R);j++)r+=wt[j]*Math.abs(pr[j]-c-s*(j-k));if(r/sw<1.4)return c}return b});
  beats=beats.map(b=>(b+1.7)/fps);                          // a window hears a hit about 12 ms before it lands
  beats=beats.filter((b,k)=>!k||b-beats[k-1]>.2);if(beats.length<8)beatless=true;else{const d=[];for(let k=1;k<beats.length;k++)d.push(beats[k]-beats[k-1]);bpm=60/med(d)}}
 if(beatless){bpm=cl(bpm||110,90,120);beats=[];for(let t=start;t<=dur+1e-6;t+=60/bpm)beats.push(t);while(beats.length<4)beats.push(beats[beats.length-1]+60/bpm)}
 // carry the pulse out to both ends of the file
 {const e=k=>med(Array.from({length:Math.min(12,beats.length-1)},(_,i)=>k?beats[beats.length-1-i]-beats[beats.length-2-i]:beats[i+1]-beats[i]));const a=e(0),z=e(1),h=[];for(let t=beats[0]-a;t>-a;t-=a)h.push(t);beats=[...h.reverse(),...beats];while(beats[beats.length-1]<dur)beats.push(beats[beats.length-1]+z)}
 // ----- slow curves, each from 0 (the song's own quiet) to 1 (its own full)
 const m=Math.max(2,Math.ceil(dur*CHZ)),raw=[0,1,2,3].map(()=>new Float32Array(m)),bw=fc.map(f=>f<170?1:f<2000?2:3);
 for(let i=0;i<m;i++){const p=Math.floor(i/CHZ*fps),q=Math.min(n,Math.max(p+1,Math.floor((i+1)/CHZ*fps)));for(let f=p;f<q;f++){raw[0][i]+=pw[f]/(q-p);for(let k=0;k<NB;k++)raw[bw[k]][i]+=E[f*NB+k]/(q-p)}}
 const curve=(a,span)=>{const p=smooth(a,Math.round(CHZ*.1)),top=Math.max(1e-12,pct(p,.95)),d=new Float32Array(m);for(let i=0;i<m;i++)d[i]=Math.max(-60,10*Math.log10(p[i]/top+1e-9));const lo_=Math.min(-span,pct(smooth(d,CHZ).subarray(Math.floor(start*CHZ),Math.max(Math.floor(start*CHZ)+4,Math.ceil(end*CHZ))),.06));const b=Math.max(-26,lo_);for(let i=0;i<m;i++)d[i]=cl(1-d[i]/b,0,1.15);return d};
 const loud=curve(raw[0],7),low=curve(raw[1],10),mid=curve(raw[2],9),high=curve(raw[3],11),db=new Float32Array(m);{const p=smooth(raw[0],Math.round(CHZ*.15)),top=Math.max(1e-10,pct(p,.95));for(let i=0;i<m;i++)db[i]=Math.max(-80,10*Math.log10(p[i]/top+1e-9))}
 // ----- which beat is the one: low end, change of sound, and big steps fall there. The count may slip, at a price
 const Nb=beats.length,ev=new Float32Array(Nb),en=new Float32Array(m);for(let i=0;i<m;i++)en[i]=.5*loud[i]+.35*low[i]+.15*high[i];const EP=pre(en),fv=beats.map((b,k)=>{const p=cl(Math.round(b*fps),0,n-1),q=cl(Math.round((beats[k+1]??b+.5)*fps),p+1,n),v=[];for(let j=0;j<NB;j++){let s=0;for(let f=p;f<q;f++)s+=E[f*NB+j];v.push(ln(1+s/(q-p)/bm[j]*8))}return v});
 for(let k=1;k<Nb;k++){let d=0;for(let j=0;j<NB;j++)d+=Math.abs(fv[k][j]-fv[k-1][j]);let o=0;const c=Math.round(beats[k]*fps);for(let j=-2;j<=2;j++)o=Math.max(o,ol[c+j]||0);const t=beats[k]*CHZ;ev[k]=.8*d/NB+.12*o+2.2*Math.abs(avg(EP,t,t+3*CHZ)-avg(EP,t-3*CHZ,t))}
 {const em=smooth(ev,8);for(let k=0;k<Nb;k++)ev[k]-=em[k]}const D=new Float32Array(Nb*4),Q=new Uint8Array(Nb*4),pos=new Uint8Array(Nb);for(let k=0;k<Nb;k++)for(let s=0;s<4;s++){let v=0,b=0;if(k){v=-1e9;for(let r=0;r<4;r++){const u=D[(k-1)*4+r]-(((r+1)&3)==s?0:3.5);if(u>v){v=u;b=r}}}D[k*4+s]=v+(s==0?ev[k]:s==2?ev[k]*.25:0);Q[k*4+s]=b}
 {let s=0;for(let r=1;r<4;r++)if(D[(Nb-1)*4+r]>D[(Nb-1)*4+s])s=r;for(let k=Nb-1;k>=0;k--){pos[k]=s;s=Q[k*4+s]}}
 // ----- where the song changes
 const A={dur,start,end,bpm,beatless,clarity,beats:Float64Array.from(beats),pos,hz:CHZ,loud,low,mid,high,db,silent:quiet};A.bounds=bounds(A);A.drift=beatless?0:drift(beats,start,end);return A}
const drift=(b,s,e)=>{const p=[];for(let k=8;k<b.length;k+=8)if(b[k-8]>=s&&b[k]<=e)p.push((b[k]-b[k-8])/8);return p.length?pct(p,.95)/Math.max(.01,pct(p,.05))-1:0};
// The chain sometimes slips onto the half-beat for a few bars, or loses the pulse in a break and finds it again. Stretches that keep time are compared with
// the next one: when both have the same tempo, whole beats must fit between them, and the few that sit half a beat off are moved over.
// A slow drift has no slips in it and is left as it was played; so is a passage that really keeps another time
function steady(b,hit){const M=b.length;if(M<24)return b;const d=[];for(let k=1;k<M;k++)d.push(b[k]-b[k-1]);const S=[];
 for(let k=0;k<M-1;){let j=k;while(j<M-1&&Math.abs(d[j]/med(d.slice(Math.max(k,j-8),j+9))-1)<.09&&Math.abs(d[j]/d[Math.max(k,j-1)]-1)<.15)j++;if(j-k>=8)S.push({a:k,z:j,h:0,c:0});k=Math.max(j,k+1)}
 if(S.length<2)return b;
 const line=(u,v)=>{let n=0,x=0,y=0,xx=0,xy=0;for(let k=u;k<=v;k++){const q=k-u;n++;x+=q;y+=b[k];xx+=q*q;xy+=q*b[k]}const s=(n*xy-x*y)/(n*xx-x*x),c=(y-s*x)/n;return[s,c,c+s*(v-u)]};
 const mean=a=>a.reduce((s,x)=>s+hit(x),0)/Math.max(1,a.length);
 // a stretch counted in threes against the fours round it: the same pulse stands on both sides, a whole number of beats apart, and is struck in between
 for(let i=0;i+2<S.length;i++)for(let j=Math.min(S.length-1,i+12);j>i+1;j--){const A=S[i],B=S[j],[p,,e]=line(Math.max(A.a,A.z-16),A.z),[q,g]=line(B.a,Math.min(B.z,B.a+16)),n=(g-e)/(p+q)*2,N=Math.round(n);if(A.z-A.a<16||B.z-B.a<16||Math.abs(p/q-1)>.004||N<8||N>110||Math.abs(n-N)>.1||!S.slice(i+1,j).every(X=>Math.abs(med(d.slice(X.a,X.z))/p-1)>.05))continue;
  const t=[];for(let k=1;k<N;k++)t.push(e+(g-e)*k/N);if(mean(t)>.6*mean(b.slice(A.z+1,B.a))){S.splice(i+1,j-i-1);break}}
 const G=[];for(let i=0;i+1<S.length;i++){const A=S[i],B=S[i+1],[p,,e]=line(Math.max(A.a,A.z-16),A.z),[q,g]=line(B.a,Math.min(B.z,B.a+16)),m=(p+q)/2,n=(g-e)/m,r=n-Math.floor(n),tol=Math.min(.2,.1+n*.004);
  const link=Math.abs(p/q-1)<.012&&n>-.2&&n<90,half=link&&Math.abs(r-.5)<=tol,on=link&&Math.min(r,1-r)<=tol;G.push({ok:half||on,p:m});B.c=A.c+(half||on?0:1);B.h=half?1-A.h:A.h}
 // within each chain of like stretches the larger part is right
 for(let c=0;c<=S[S.length-1].c;c++){const X=S.filter(s=>s.c==c);let w=[0,0];for(const s of X)w[s.h]+=s.z-s.a;const m=w[1]>w[0]?1:0,odd=w[1-m]<.35*(w[0]+w[1]);for(const s of X)s.f=s.h==m?9:odd?.6:.95}
 for(const s of S){let r=b.slice(s.a,s.z+1);if(s.f<9){const g=r.slice(0,-1).map((t,k)=>(t+r[k+1])/2);if(mean(g)>s.f*mean(r))r=g}s.b=r}
 const o=b.slice(0,S[0].a);for(let i=0;i<S.length;i++){for(const t of S[i].b)if(!o.length||t>o[o.length-1]+.4*d[S[i].a])o.push(t);if(i+1==S.length){o.push(...b.slice(S[i].z+1));break}
  const u=o[o.length-1],B=S[i+1].b,v=B[0],own=b.slice(S[i].z+1,S[i+1].a).filter(t=>t>u&&t<v),n=(v-u)/G[i].p,N=Math.round(n),g=[];for(let k=1;k<N;k++)g.push(u+(v-u)*k/N);
  if(G[i].ok&&N>0&&Math.abs(n-N)<.3&&(N<12||mean(g)>.6*mean(own)))o.push(...g);else o.push(...own)}
 return o}
// how the song steps at time t: before and after, near and far
function feel(A){const m=A.loud.length,en=new Float32Array(m);for(let i=0;i<m;i++)en[i]=.5*A.loud[i]+.35*A.low[i]+.15*A.high[i];const P=pre(en),PL=pre(A.low),PQ=pre(A.loud),s=A.start*CHZ,e=A.end*CHZ,g=(p,a,b)=>{a=Math.max(a,0);b=Math.min(b,m);return b-a>=1?avg(p,a,b):0};
 const total=avg(P,s,e);return{total,mean:(a,b)=>g(P,a*CHZ,b*CHZ),at:t=>{const c=t*CHZ,a1=g(P,c+1,c+31),b1=g(P,c-31,c-1),a2=t+1>A.end?0:g(P,c+1,Math.min(c+161,Math.max(c+20,e))),b2=t-1<A.start?0:g(P,Math.max(s,c-161),c-1);
  return{near:a1-b1,far:a2-b2,step:.5*(a1-b1)+.5*(a2-b2),after:a2,after1:a1,before:b2,before1:b1,low:.5*(g(PL,c+1,c+31)-g(PL,c-31,c-1))+.5*(g(PL,c+1,c+121)-g(PL,c-121,c-1)),loud1:g(PQ,c+1,c+31)}}}}
function bounds(A){const F=feel(A),o=[],b=A.beats,s=[];for(let k=0;k<b.length;k++){if(b[k]<A.start+1.5||b[k]>A.end-1){s.push(0);continue}s.push(F.at(b[k]).step)}
 for(let k=1;k<b.length-1;k++){const v=Math.abs(s[k]);if(v<.10)continue;let pk=true;for(let j=k-1;j>=0&&b[k]-b[j]<4;j--)if(Math.sign(s[j])==Math.sign(s[k])&&Math.abs(s[j])>v)pk=false;for(let j=k+1;j<b.length&&b[j]-b[k]<4;j++)if(Math.sign(s[j])==Math.sign(s[k])&&Math.abs(s[j])>=v)pk=false;if(!pk)continue;
  const f=F.at(b[k]);o.push({t:b[k],beat:k,pos:A.pos[k],score:v,up:s[k]>0,after:f.after,before:f.before,low:f.low,kind:s[k]>0?(f.low>.25&&f.after>.75?'drop':f.before1<.3?'return':'arrival'):(f.after1<.3?'hush':'fall')})}
 o.push({t:A.end,beat:-1,pos:0,score:1,up:false,after:0,before:F.mean(A.end-8,A.end),low:0,kind:'end'});return o}
// ---------- the film's own shape: what each landmark wants from the music, how loud each stretch expects it, how much it can be stretched
const LM=[0,8,24,38,40,56,60,68,84,92,96,100,116];
const WANT=[.35,.55,.42,.62,.95,.10,.42,.60,.66,.12,.45,1.0];  // energy of the stretch that starts at each landmark
const STIFF=[1,1.1,.45,1.2,1.3,1.5,1.1,.4,1,1.2,1.2,1.4];
const KIND=['start','arrival','fall','build','drop','hush','return','steady','lift','deep hush','rise','climax','end'];
const pull=(i,f)=>{const u=Math.max(0,f.step),d=Math.max(0,-f.step),n=Math.max(0,-f.near);switch(i){
 case 1:return 1.3*u;case 2:return .9*d;case 3:return .35*u;case 4:return 2.4*u*(.4+.6*f.after)+.5*Math.max(0,f.low);
 case 5:return 2.2*d+.9*n*(1-f.after1)+.35*Math.max(0,.6-f.after1);case 6:return 1.1*u;case 7:return .4*u;case 8:return .6*u;
 case 9:return 1.5*d+.4*n+.3*Math.max(0,.6-f.after1);case 10:return .5*u;case 11:return 3*u*(.4+.6*f.after)+.5*f.after+.5*Math.max(0,f.low);}return 0};
function makeMap(A){
 const len=Math.max(.5,A.end-A.start),flags=[];const F=feel(A),beats=A.beats,NB=beats.length;
 // ----- short songs: the music ends at one of the film's own silences, and the film goes on without it
 let E=116;if(len<116*BAR0/1.88)E=len>=92*BAR0/1.75?92:len>=56*BAR0/1.9?56:len>=24*BAR0/1.8?24:len>=8*BAR0/1.7?8:0;const short=E<116;if(short)flags.push('short');
 const N=LM.indexOf(E),tm=new Float64Array(LM.length).fill(NaN),found=new Float64Array(LM.length);tm[0]=A.start;
 const base=E*BAR0/len,rlo=Math.min(.35,base*.62),rhi=base>1.7?2.1:1.9;if(base<.35)flags.push('long');if(A.beatless)flags.push('beatless');if(A.drift>.12)flags.push('tempo moves');if(A.silent)flags.push('silent');
 if(N>0){tm[N]=A.end;
  // where a landmark may stand: the first beat of a bar, or any beat where the song itself steps
  const c=[];{const ok=new Float32Array(NB).fill(9);for(let k=0;k<NB;k++){if(A.pos[k]==0)ok[k]=0;else if(A.pos[k]==2)ok[k]=.22}for(const q of A.bounds)if(q.beat>=0&&q.score>.14)ok[q.beat]=Math.min(ok[q.beat],Math.max(0,.16-.3*q.score));for(let k=0;k<NB;k++)if(ok[k]<.2&&beats[k]>A.start+1&&beats[k]<A.end-1)c.push({t:beats[k],p:ok[k],f:F.at(beats[k])})}
  const M=c.length,pay=(i,t0,t1)=>{const L=t1-t0,B=LM[i+1]-LM[i],r=B*BAR0/L;if(L<=.2||r>rhi*1.0001||r<rlo)return 1e9;const m0=Math.pow(base,STIFF[i]>1?.75:1.1),q=ln(r/m0),e=F.mean(t0,t1)-(WANT[i]+(F.total-.62)*.6);const h=Math.max(0,r-1.4);return STIFF[i]*q*q*(B+5)/116*3.6+e*e*(B+4)/116*9+(i==1||i==4||i==8?12:4)*h*h*B/116};
  // best chain of landmarks from the start to the end
  let cur=null;const back=[];for(let i=1;i<N;i++){const nx=new Float64Array(M).fill(1e9),bk=new Int32Array(M).fill(-1),B=LM[i]-LM[i-1],near=B*BAR0/rhi*.999,far=B*BAR0/rlo*1.001;let j0=0;
   for(let k=0;k<M;k++){const own=c[k].p-pull(i,c[k].f);if(i==1){const v=pay(0,A.start,c[k].t);if(v<1e8)nx[k]=v+own;continue}while(j0<k&&c[k].t-c[j0].t>far)j0++;for(let j=j0;j<k&&c[k].t-c[j].t>=near;j++){if(cur[j]>1e8)continue;const v=cur[j]+pay(i-1,c[j].t,c[k].t);if(v<nx[k]){nx[k]=v;bk[k]=j}}if(nx[k]<1e8)nx[k]+=own}
   back[i]=bk;cur=nx}
  let b=-1,v=1e8;if(N>1)for(let k=0;k<M;k++){const u=cur[k]+pay(N-1,c[k].t,A.end);if(u<v){v=u;b=k}}
  if(N>1&&b<0){flags.push('even');for(let i=1;i<N;i++){const t=A.start+LM[i]/base*BAR0;let q=t,d=1e9;for(let k=0;k<NB;k++){const e=Math.abs(beats[k]-t)+(A.pos[k]?.0:-.4);if(e<d&&Math.abs(beats[k]-t)<2/base*.9){d=e;q=beats[k]}}tm[i]=q>tm[i-1]+.2?q:t}}
  else for(let i=N-1;i>0;i--){tm[i]=c[b].t;found[i]=pull(i,c[b].f);b=back[i][b]}}
 // ----- the rate: steady between landmarks, with short ramps so the speed never jumps. Bars are the integral of it
 const kt=[],kb=[],kr=[],K=N>0?N:0,mean=[];for(let i=0;i<K;i++)mean.push((LM[i+1]-LM[i])/(tm[i+1]-tm[i]));const nr=1/BAR0;
 const at=i=>i==0?mean[0]:i==K?Math.min(nr,mean[K-1]*2.4):Math.min(Math.sqrt(mean[i-1]*mean[i]),2.4*Math.min(mean[i-1],mean[i]));const put=(t,b,r)=>{kt.push(t);kb.push(b);kr.push(r)};
 if(!K)put(A.start,0,nr);else{put(tm[0],0,at(0));for(let i=0;i<K;i++){const L=tm[i+1]-tm[i],w=Math.min(3,L*.2),a=at(i),z=at(i+1),p=(LM[i+1]-LM[i]-w/2*(a+z))/(L-w);put(tm[i]+w,LM[i]+w*(a+p)/2,p);put(tm[i+1]-w,LM[i+1]-w*(p+z)/2,p);put(tm[i+1],LM[i+1],z)}
  // settle to the normal pace after the last note
  const z=at(K);if(Math.abs(z-nr)>1e-9){const t=tm[K],w=2.5;put(t+w,LM[K]+w*(z+nr)/2,nr)}}
 const map={v:1,name:'song',dur:A.dur,start:A.start,end:A.end,bpm:A.bpm,beatless:A.beatless,short,endBar:E,kt,kb,kr,beats:Array.from(beats),pos:Array.from(A.pos),hz:CHZ,flags};
 const f=mapFns(map);map.END=f.tOf(116)+CODA;map.marks=[];for(let i=0;i<=K;i++)map.marks.push({bar:LM[i],t:tm[i],kind:KIND[i],found:+found[i].toFixed(3),rate:+(BAR0*(mean[i]??mean[K-1]??nr)).toFixed(3)});
 if(K>=11&&found[4]<.55&&found[11]<.8)flags.push('no big moments');
 // which beat is counted as zero: bar 0, on a "one"
 let q=0;for(let k=0;k<NB;k++)if(Math.abs(beats[k]-A.start)<Math.abs(beats[q]-A.start))q=k;let ref=q;const t8=tm[1];if(t8>=0)for(let k=0;k<NB;k++)if(Math.abs(beats[k]-t8)<Math.abs(beats[ref]-t8))ref=k;map.q0=q-(((q-ref)%4)+4)%4;
 // loudness for the lights: two seconds wide. And how close to silence it is
 const n=Math.ceil(A.dur*CHZ/2)+1,L=new Float32Array(n),H=new Float32Array(n),P=pre(A.loud),D=pre(A.db);for(let i=0;i<n;i++){const t=i*2;{const u=cl((t/CHZ-A.end)/4,0,1);L[i]=cl(avg(P,t-CHZ,t+CHZ),0,1)*(1-u)+.5*u}const d=avg(D,t-CHZ/2,t+CHZ/2);H[i]=t+1>=A.loud.length?1:cl((-24-d)/16,0,1)}
 const r3=a=>Array.from(a,x=>Math.round(x*1e3)/1e3);map.loud=r3(L);map.hush=r3(H);map.lhz=CHZ/2;return map}
// ---------- the functions the film calls
function mapFns(m){const{kt,kb,kr,beats}=m,n=kt.length,seg=(a,x)=>{let l=0,h=n-1;while(l<h){const c=(l+h+1)>>1;if(a[c]<=x)l=c;else h=c-1}return l};
 const rateAt=t=>{if(t<=kt[0])return kr[0];const i=seg(kt,t);return i>=n-1?kr[n-1]:kr[i]+(kr[i+1]-kr[i])*(t-kt[i])/(kt[i+1]-kt[i])};
 const barOf=t=>{if(t<=kt[0])return kb[0]+(t-kt[0])*kr[0];const i=seg(kt,t),u=t-kt[i];return i>=n-1?kb[n-1]+u*kr[n-1]:kb[i]+u*(kr[i]+.5*(kr[i+1]-kr[i])*u/(kt[i+1]-kt[i]))};
 const tOf=b=>{if(b<=kb[0])return kt[0]+(b-kb[0])/kr[0];const i=seg(kb,b),x=b-kb[i];if(i>=n-1)return kt[n-1]+x/kr[n-1];const a=(kr[i+1]-kr[i])/(kt[i+1]-kt[i]);return kt[i]+2*x/(kr[i]+Math.sqrt(Math.max(0,kr[i]*kr[i]+2*a*x)))};
 const N=beats.length,end=(p,q)=>(beats[q]-beats[p])/(q-p),p0=end(0,Math.min(8,N-1)),p1=end(Math.max(0,N-9),N-1);
 const beatOf=t=>{if(t<=beats[0])return(t-beats[0])/p0;if(t>=beats[N-1])return N-1+(t-beats[N-1])/p1;let l=0,h=N-1;while(l<h){const c=(l+h+1)>>1;if(beats[c]<=t)l=c;else h=c-1}return l+(t-beats[l])/(beats[l+1]-beats[l])};
 const timeOf=q=>q<=0?beats[0]+q*p0:q>=N-1?beats[N-1]+(q-N+1)*p1:beats[q|0]+(beats[(q|0)+1]-beats[q|0])*(q-(q|0));
 const look=a=>t=>{const x=cl(t*m.lhz,0,a.length-1.001),i=x|0;return a[i]+((a[i+1]??a[i])-a[i])*(x-i)};
 return{barOf,tOf,rateAt,q4:b=>beatOf(tOf(b))-m.q0,barAt:q=>barOf(timeOf(q+m.q0)),loud:look(m.loud||[.5,.5]),hush:look(m.hush||[0,0])}}
// a file that can be played but not read: only its length is known
const blankSong=dur=>{const m=Math.max(2,Math.ceil(dur*CHZ)),f=v=>new Float32Array(m).fill(v),b=[];for(let t=0;t<=dur+.6;t+=.6)b.push(t);while(b.length<4)b.push(b.length*.6);return{dur,start:0,end:dur,bpm:100,beatless:true,clarity:0,drift:0,beats:Float64Array.from(b),pos:Uint8Array.from(b,(_,i)=>i&3),hz:CHZ,loud:f(.6),low:f(.6),mid:f(.6),high:f(.6),db:f(0),bounds:[],silent:false}};
return{analyzeSong,makeMap,mapFns,blankSong}}
const{analyzeSong,makeMap,mapFns,blankSong}=songEngine();
