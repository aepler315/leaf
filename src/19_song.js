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
// ---------- what goes on in the song, step by step (a step is a beat; in very long songs two or more)
// The notes that sound: peaks of a half-second spectrum, some five to a step, folded into 12 pitch classes, the bass apart from the rest. Not every song is tuned
// to 440, so notes are counted in tenths of a semitone first and the song's own tuning is read off them
function notes(x,sr,T){let y=x,r=sr;while(r>=12000){const n=y.length>>1,o=new Float32Array(n);for(let i=6;i<n-6;i++){const c=2*i;o[i]=.5*y[c]+.3150*(y[c-1]+y[c+1])-.0980*(y[c-3]+y[c+3])+.0502*(y[c-5]+y[c+5])-.0270*(y[c-7]+y[c+7])+.0136*(y[c-9]+y[c+9])-.0059*(y[c-11]+y[c+11])}y=o;r/=2}
 const S=T.length-1,N=4096,hop=Math.round(r*cl((T[S]-T[0])/S/5,.1,.3)),n=Math.max(1,Math.floor(y.length/hop)),F=fft2(N),win=new Float32Array(N),re=new Float32Array(N),im=new Float32Array(N),lo=Math.ceil(55*N/r),top=Math.min(N/2-2,Math.floor(2100*N/r)),P=new Float64Array(N/2+1),mg=[new Float32Array(N/2),new Float32Array(N/2)],G=new Float32Array(S*240);
 const A=new Int32Array(top+1),B=new Int32Array(top+1);for(let k=lo;k<=top;k++){A[k]=Math.floor(k/1.26)-2;B[k]=Math.min(N/2-1,Math.ceil(k*1.26)+3)}const K1=B[top]+1;
 for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(2*Math.PI*(i+.5)/N);let tx=0,ty=0,st=0;
 for(let f=0;f<n;f+=2){for(let i=0;i<N;i++){const a=f*hop+i-(N>>1)+(hop>>1),b=a+hop;re[i]=(y[a]||0)*win[i];im[i]=(y[b]||0)*win[i]}F(re,im);
  for(let k=1;k<K1;k++){const m=N-k,a=re[k]+re[m],b=im[k]-im[m],c=im[k]+im[m],d=re[m]-re[k];mg[0][k]=Math.sqrt(a*a+b*b);mg[1][k]=Math.sqrt(c*c+d*d)}
  for(let h=0;h<2&&f+h<n;h++){const m=mg[h],t=(f+h+.5)*hop/r;while(st<S-1&&T[st+1]<=t)st++;if(t<T[0]||t>=T[S])continue;for(let k=0;k<K1;k++)P[k+1]=P[k]+m[k];
   for(let k=lo;k<=top;k++){const v=m[k];if(!(v>m[k-1]&&v>=m[k+1]))continue;const a=A[k],b=B[k]+1,e=v*(b-a)/(P[b]-P[a]+1e-9);if(e<1.6)continue;
    const l0=ln(m[k-1]+1e-12),l1=ln(v+1e-12),l2=ln(m[k+1]+1e-12),q=l0-2*l1+l2,p=69+12*Math.log2((k+(q<0?cl(.5*(l0-l2)/q,-.5,.5):0))*r/N/440),w=Math.min(6,e-1)*(p<45?.7:p>84?.6:1);
    if(p>50&&p<88){tx+=w*Math.cos(2*Math.PI*p);ty+=w*Math.sin(2*Math.PI*p)}G[st*240+(p<51.5?0:120)+Math.floor(p*10+.5)%120]+=w}}}
 const tune=Math.atan2(ty,tx)/(2*Math.PI),C=new Float32Array(S*24);for(let i=0;i<S;i++)for(let j=0;j<240;j++){const v=G[i*240+j];if(!v)continue;const p=j%120/10-tune,q=Math.round(p);C[i*24+(j<120?0:12)+(q+12)%12]+=v*Math.max(0,1-1.6*Math.abs(p-q))}
 return C}
// Does a voice lead? How sharp the partials are and how the middle and upper registers move, over two seconds, weighed as learnt from 38 songs with every sung note
// marked. Given a sung and an unsung stretch by an artist it had not heard, it tells which is which nine times out of ten. It is only used to compare passages of one song.
// [feature, usual, spread, weight]
const VOICE=[[10,.911,.0297,-.143],[5,-2.286,.763,-.442],[1,-2.094,.63,.322],[20,.759,.62,-.278],[35,.0688,.0339,.197],[24,.89,.627,.105],[14,.903,.0259,-.0987],[32,.892,.742,-.178],[31,.0991,.0397,.109],[19,1.332,.0824,.0617],[18,.9,.0238,-.0665],[28,.887,.671,.0718]];
function voice(x,sr,T){const N=sr>12000?2048:1024,hop=Math.round(sr/10),n=Math.max(1,Math.floor(x.length/hop)),fps=sr/hop,F=fft2(N),win=new Float32Array(N),re=new Float32Array(N),im=new Float32Array(N),o=new Float32Array(n*20),mg=[new Float32Array(N/2+1),new Float32Array(N/2+1)];for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(2*Math.PI*(i+.5)/N);
 const R=[150,400,900,1800,3500].map((f,j)=>[Math.round(f*N/sr),Math.min(N/2-1,Math.round([400,900,1800,3500,7000][j]*N/sr))]);
 for(let f=0;f<n;f+=2){for(let i=0;i<N;i++){const a=f*hop+i-(N>>1),b=a+hop;re[i]=(x[a]||0)*win[i];im[i]=(x[b]||0)*win[i]}F(re,im);
  for(let k=1;k<N/2;k++){const m=N-k,a=re[k]+re[m],b=im[k]-im[m],c=im[k]+im[m],d=re[m]-re[k];mg[0][k]=a*a+b*b;mg[1][k]=c*c+d*d}
  for(let h=0;h<2&&f+h<n;h++)for(let j=0;j<5;j++){const m=mg[h],[a,b]=R[j],q=(f+h)*20+j*4;if(b-a<8)continue;let s=0,l=0,p=0,c=0;for(let k=a;k<b;k++){s+=m[k];l+=ln(m[k]+1e-12);if(m[k]>m[k-1]&&m[k]>=m[k+1])p+=m[k]+m[k-1]+m[k+1];c+=k*m[k]}const g=ln(s/(b-a)+1e-12);o[q]=g;o[q+1]=l/(b-a)-g;o[q+2]=p/(s+1e-12);o[q+3]=c/(s+1e-12)/a}} // level, flatness, share in peaks, centre
 const V=new Float32Array(T.length-1);for(let i=0;i<V.length;i++){const c=(T[i]+T[i+1])/2,a=cl(Math.round((c-1)*fps),0,n-1),b=cl(Math.round((c+1)*fps),a+1,n),m=new Float64Array(20),s=new Float64Array(20);for(let f=a;f<b;f++)for(let j=0;j<20;j++){const v=o[f*20+j]/(b-a);m[j]+=v;s[j]+=v*o[f*20+j]}
  const e=(m[0]+m[4]+m[8]+m[12]+m[16])/5;let v=-.0904;for(const[j,u,d,w]of VOICE)v+=w*cl(((j<20?m[j]-(j%4?0:e):Math.sqrt(Math.max(0,s[j-20]-m[j-20]**2)))-u)/d,-3,3);V[i]=v}return V}
// what the ranking below works on. H: notes, two unit vectors per step. Z: colour, each band against the level of the moment, in units of the song's own spread. L: level in dB
function hear(x,sr,A,sp){const{E,NB,fps}=sp,N=sp.n,b=Array.from(A.beats).filter(t=>t<=A.dur+.01),g=1<<Math.max(0,Math.ceil(Math.log2(b.length/1600))),o=g>1?Math.max(0,A.pos.indexOf(0)):0,T=[],one=[];for(let i=o;i<b.length;i+=g){T.push(b[i]);one.push(A.pos[i]==0?1:A.pos[i]==2?.5:0)}
 const n=T.length-1;if(n<24)return null;const C=notes(x,sr,T),v=voice(x,sr,T),H=new Float32Array(n*24),K=new Float32Array(n*12),Z=new Float32Array(n*NB),L=new Float32Array(n);
 for(let i=0;i<n;i++){for(let h=0;h<2;h++){const q=i*24+h*12;let m=0,s=0;for(let k=0;k<12;k++){K[i*12+k]+=C[q+k];m+=(H[q+k]=Math.pow(C[q+k],.6))/12}for(let k=0;k<12;k++)s+=(H[q+k]-=m)**2;s=(h?.835:.55)/Math.sqrt(s+1e-9);for(let k=0;k<12;k++)H[q+k]*=s}
  const p=Math.min(N-1,Math.max(0,Math.floor(T[i]*fps))),q=Math.max(p+1,Math.min(N,Math.floor(T[i+1]*fps)));let e=0,m=0;for(let k=0;k<NB;k++){let s=0;for(let f=p;f<q;f++){s+=Math.log10(E[f*NB+k]+1e-9);e+=E[f*NB+k]}m+=(Z[i*NB+k]=10*s/(q-p))/NB}L[i]=10*Math.log10(e/(q-p)+1e-9);for(let k=0;k<NB;k++)Z[i*NB+k]-=m}
 for(let k=0;k<NB;k++){const y=new Float32Array(n);let m=0,s=0;for(let i=0;i<n;i++)m+=(y[i]=Z[i*NB+k])/n;for(const v of y)s+=(v-m)**2/n;s=Math.max(4,Math.sqrt(s));m=med(y);for(let i=0;i<n;i++)Z[i*NB+k]=cl((y[i]-m)/s,-3,3)}
 const top=pct(L,.95);let a=0,z=n;for(let i=0;i<n;i++)L[i]-=top;while(a<n-16&&(T[a+1]<A.start||L[a]<-34))a++;while(z>a+16&&(T[z-1]>A.end||L[z-1]<-34))z--;return{n,g,t:T,one,H,K,Z,dz:NB,L,v,a,b:z}}
// ---------- where the song turns. Not every new section: a prechorus into a chorus comes round again and again and is the song's ordinary round. What counts is
// what it does once: a passage that never comes back (a bridge), an instrument taking over from the voice (a solo), another key that stays, or everything sounding
// different from here on. Nothing is named verse or chorus; repeats are found by comparing every passage with every other. -> [{t, kind, s}], s: about 0-1.8
const sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},FIFTHS=[0,5,2,3,4,1,6,1,4,3,2,5]; // FIFTHS: how foreign a key k semitones away is
function turns(F){if(!F)return[];const{n,g,t,one,H,K,Z,dz,L,v,a,b}=F,dh=H.length/n,W=x=>Math.max(2,Math.round(x/g)),avg_=(M,i)=>(M[0][cl(i,0,n)]+M[1][cl(i,0,n)])/2;
 // ----- does it come back? best match elsewhere of the passage round a step (r), after it (A), before it (B), of the change itself (X), and after it but only among earlier ones (Q)
 const w0=W(24),wl=[W(16),W(32)],neg=()=>new Float32Array(n+1).fill(-1),r=neg(),A=[neg(),neg()],B=[neg(),neg()],X=[neg(),neg()],Q=neg(),P=new Float64Array(n+1),up=(M,i,l,x)=>{if(x>M[i])M[i]=x;if(x>M[i+l])M[i+l]=x};let mu=0,mc=0;
 for(let l=W(12);l<n-W(6);l++){const m=n-l;let s=0;for(let i=0;i<m;i++){let p=0,q=0;for(let k=0,x=i*dh,y=x+l*dh;k<dh;k++)p+=H[x+k]*H[y+k];for(let k=0,x=i*dz,y=x+l*dz;k<dz;k++){const d=Z[x+k]-Z[y+k];q+=d*d}s+=.5*p+.5*Math.exp(-q/dz);P[i+1]=s}mu+=s;mc+=m;
  if(l>=w0)for(let i=0;i+w0<=m;i++)up(r,i+(w0>>1),l,(P[i+w0]-P[i])/w0);
  for(let k=0;k<2;k++){const w=wl[k];if(l>=w*.75)for(let i=0;i<=m;i++){const e=Math.min(w,m-i),f=Math.min(w,i),c=Math.min(w>>1,e,f);if(e>=w*.6){const x=(P[i+e]-P[i])/e;up(A[k],i,l,x);if(!k&&x>Q[i+l])Q[i+l]=x}if(f>=w*.6)up(B[k],i,l,(P[i]-P[i-f])/f);if(c>=w*.3){const x=P[i+c]-P[i],y=P[i]-P[i-c];up(X[k],i,l,(x+y+2*Math.min(x,y))/(4*c))}}}}
 mu/=Math.max(1,mc);for(const M of[r,...A,...B,...X]){let i=0,q;while(i<n&&M[i]<=-1)i++;q=M[i];for(i=0;i<=n;i++)if(M[i]>-1)q=M[i];else M[i]=q} // near the ends: the nearest that has a full window
 const top=pct(r.subarray(a,b),.9),mid=pct(r.subarray(a,b),.5),sc=Math.max(.3,top-mu),once=r.map(x=>cl((mid-x)/sc,-1,1)),gone=i=>(avg_(B,i)-avg_(A,i))/sc,again=i=>cl((avg_(X,i)-mu)/sc,0,1.2),fresh=i=>cl((top-Math.max(mu,Q[i]))/sc,0,1);
 // ----- how the two sides of step i differ, w steps each way: colour, notes, level
 const cum=(M,d)=>{const o=new Float64Array((n+1)*d);for(let i=0;i<n;i++)for(let k=0;k<d;k++)o[(i+1)*d+k]=o[i*d+k]+M[i*d+k];return o},cZ=cum(Z,dz),cH=cum(H,dh),cL=cum(L,1),mean=(c,d,p,q,k)=>(c[q*d+k]-c[p*d+k])/Math.max(1,q-p);
 const sides=(i,w)=>{const p=Math.max(a,i-w),q=Math.min(b,i+w);if(i-p<w*.4||q-i<w*.4)return null;let z=0,x=0,y=0,c=0;for(let k=0;k<dz;k++)z+=(mean(cZ,dz,i,q,k)-mean(cZ,dz,p,i,k))**2;for(let k=0;k<dh;k++){const u=mean(cH,dh,i,q,k),o=mean(cH,dh,p,i,k);x+=u*u;y+=o*o;c+=u*o}return{z:Math.sqrt(z/dz),h:1-c/Math.sqrt(x*y+1e-12),l:Math.abs(mean(cL,1,i,q,0)-mean(cL,1,p,i,0))}};
 const near=new Float32Array(n+1),jump=new Float32Array(n+1);for(let i=a+W(4);i<b-W(4);i++){const s=sides(i,W(8));if(s){near[i]=s.z+.8*s.h+.05*s.l;jump[i]=s.l}}{const m=Math.max(.8,pct(near.subarray(a,b),.95));for(let i=0;i<n;i++)near[i]=near[i]/m+.22*one[i]}
 // the exact step: within w of i, where the sound itself turns over, first beats of bars first. f: what else speaks for a step
 const seat=(i,w,f)=>{let q=i,m=-1e9;for(let k=Math.max(a+1,i-w);k<=Math.min(b-1,i+w);k++){const s=near[k]+(f?f(k):0)-.15*Math.abs(k-i)/w;if(s>m){m=s;q=k}}return q};
 const E=[],add=(i,kind,s,x)=>{s*=sm(2.5,5,t[i]-t[a])*sm(7,16,t[b]-t[i]);if(s>.02&&i>a&&i<b)E.push({i,kind,s,...x})}; // neither the first breath of a song nor its last
 // ----- a passage that never comes back: where it starts and where it ends
 for(let i=a;i<b;){if(once[i]<.30){i++;continue}let p=i,q=i,s=0;while(p>a&&once[p-1]>.15)p--;while(q<b-1&&once[q+1]>.15)q++;i=q+2;for(let k=p;k<=q;k++)s+=once[k]/(q-p+1);const head=p<=a+W(8),tail=q>=b-W(8)-1,x=head?p:seat(p,W(12),k=>1.1*gone(k)),y=tail?q+1:seat(q+1,W(12),k=>-1.1*gone(k));
  s=cl(s/.55,0,1.15)*sm(4,14,t[y]-t[x]);if(!head)add(x,'bridge',s*(tail?.75:1));if(!tail)add(y,'bridge',s*(head?.55:.9),{back:true})}
 // ----- the voice stands aside for a while with the music still up, and comes back. Worth more where the passage is not one that keeps returning
 {const u=[];for(let i=a;i<b;i++)if(L[i]>-14)u.push(v[i]);if(u.length>W(40)){let m0=pct(u,.12),m1=pct(u,.75);for(let k=0;k<12;k++){const c=(m0+m1)/2,x=u.filter(q=>q<c),y=u.filter(q=>q>=c),f=(q,d)=>q.length?q.reduce((s,z)=>s+z,0)/q.length:d;m0=f(x,m0);m1=f(y,m1)}
   const gap=m1-m0,cost=W(7),bk=new Uint8Array(n*2),st=new Uint8Array(n);let c0=0,c1=0;for(let i=a;i<b;i++){const e=cl((v[i]-(m0+m1)/2)/(gap/2||1),-1.3,1.3),f0=c0,f1=c1;if(f1-cost>f0){c0=f1-cost;bk[i*2]=1}if(f0-cost>f1)c1=f0-cost;else bk[i*2+1]=1;c0-=e;c1+=e}for(let i=b-1,s=c1>=c0?1:0;i>=a;i--){st[i]=s;s=bk[i*2+s]}
   for(let i=a;i<b;){if(st[i]){i++;continue}let q=i,l=0,o=0;while(q<b&&!st[q]){l+=L[q];o+=once[q];q++}const m=q-i,d=t[q]-t[i];if(i>a+W(6)&&q<b-W(6)&&d>5.5){const s=sm(.35,.9,gap)*sm(5.5,15,d)*sm(-13,-6,l/m)*(.35+.65*sm(-.05,.3,o/m));add(seat(i,W(6)),'solo',s);add(seat(q,W(6)),'solo',.85*s,{back:true})}i=q}}}
 // ----- the key: which transposition of the song's own mix of notes each step is in, along the path with the fewest changes. No scale is assumed
 {const D=new Float32Array(n*12),w=W(4),c=cum(K,12);for(let i=0;i<n;i++){let s=0,q=0;for(let k=0;k<12;k++)s+=(D[i*12+k]=mean(c,12,Math.max(0,i-(w>>1)),Math.min(n,i+w-(w>>1)),k))/12;for(let k=0;k<12;k++)q+=(D[i*12+k]-=s)**2;q=L[i]<-30?0:1/Math.sqrt(q+1e-12);for(let k=0;k<12;k++)D[i*12+k]*=q}
  const V=new Float64Array(12),bk=new Uint8Array(n*12),unit=T=>{const s=1/Math.sqrt(T.reduce((q,x)=>q+x*x,1e-12));return T.map(x=>x*s)},c3=Math.max(W(24),(b-a)/3|0);let best=null;
  for(const[p,q]of[[a,b],[a,Math.min(b,a+c3)],[Math.max(a,b-c3),b]]){let T=new Float64Array(12),path=null,val=0;for(let i=p;i<q;i++)for(let k=0;k<12;k++)T[k]+=D[i*12+k];
   for(let it=0;it<7;it++){T=unit(T);V.fill(0);for(let i=a;i<b;i++){let m=0;for(let k=1;k<12;k++)if(V[k]>V[m])m=k;const u=V[m]-9/g;for(let k=0;k<12;k++){let e=0;for(let j=0;j<12;j++)e+=D[i*12+j]*T[(j-k+12)%12];if(V[k]>=u)bk[i*12+k]=k;else{V[k]=u;bk[i*12+k]=m}V[k]+=e}}
    let k=0;for(let j=1;j<12;j++)if(V[j]>V[k])k=j;val=V[k];const y=new Uint8Array(n);for(let i=b-1;i>=a;i--){y[i]=k;k=bk[i*12+k]}T=new Float64Array(12);for(let i=a;i<b;i++)for(let j=0;j<12;j++)T[j]+=D[i*12+(j+y[i])%12];const same=path&&y.every((x,i)=>x==path[i]);path=y;if(same)break}
   if(!best||val>best.val+1e-6)best={val,path,T:unit(T)}}
  const{path,T}=best,S=[],seen={},fit=(p,q,k,j)=>{let s=0;for(let i=p;i<q;i++)for(let m=0;m<12;m++)s+=D[i*12+m]*(T[(m-k+12)%12]-T[(m-j+12)%12]);return s*g};for(let i=a;i<b;){let q=i;while(q<b&&path[q]==path[i])q++;S.push({p:i,q,k:path[i]});i=q}
  for(let j=1;j<S.length;j++){const c=S[j-1].k+'>'+S[j].k;seen[c]=(seen[c]||0)+1}
  for(let j=1;j<S.length;j++){const x=S[j-1],y=S[j],d=(y.k-x.k+12)%12,s=Math.min(fit(Math.max(x.p,y.p-W(48)),y.p,x.k,y.k),fit(y.p,Math.min(y.q,y.p+W(48)),y.k,x.k)),c=seen[x.k+'>'+y.k]; // a key visited again and again belongs to the song's ordinary round
   add(seat(y.p,W(8),i=>.12*(fit(Math.max(a,i-W(8)),i,x.k,y.k)+fit(i,Math.min(b,i+W(8)),y.k,x.k))),'key',[0,.35,.9,.95,1,1,1][FIFTHS[d]]*sm(7,17,s)*sm(5,14,Math.min(t[y.q]-t[y.p],t[x.q]-t[x.p]))*(c>2?.3:c>1?.55:1),{shift:d>6?d-12:d})}}
 // ----- everything sounds different from here on: colour and weight, against the last bars and against the last half minute. Less if the same step is taken elsewhere, unless it
 // is as big as a drop: nine in ten of the steps that come round again are below .85, a drop or a breakdown is above 1.7
 {const V=new Float32Array(n);for(let i=a+W(8);i<b-W(8);i++){const s=sides(i,W(16)),q=sides(i,W(40));if(s&&q)V[i]=Math.min(Math.hypot(s.z,s.l/7),1.25*Math.hypot(q.z,q.l/7))}
  const peak=(M,i,w)=>{for(let k=Math.max(0,i-w);k<=Math.min(n-1,i+w);k++)if(M[k]>M[i]||M[k]==M[i]&&k<i)return false;return M[i]>0};
  for(let i=a+W(8);i<b-W(8);i++){if(peak(V,i,W(12))){const z=seat(i,W(6));add(z,'vibe',sm(.55,1.5,V[i])*(1-.75*sm(.55,.95,again(z))*(1-sm(1.25,1.75,V[i]))))}
   // none of these, but music not heard before: better than what comes round again. And last of all any seam between two passages, a loud arrival rather than a quiet one. Both only fill gaps
   if(peak(near,i,W(8))){add(i,'new',.42*sm(.25,.75,fresh(i))*sm(.35,.9,near[i])*(1-.5*sm(.5,.95,again(i))));add(i,'seam',.2*sm(.3,.9,near[i])+.18*sm(1.5,5,jump[i]))}}}
 // ----- what falls together is one turn, and counts for more
 E.sort((x,y)=>y.s-x.s||x.i-y.i);const O=[];for(const e of E){const o=O.find(o=>Math.abs(o.i-e.i)<=W(8)&&Math.abs(t[o.i]-t[e.i])<6);if(!o)O.push({...e,p:{[e.kind]:e}});else if(!o.p[e.kind]){o.p[e.kind]=e;o.s+=.35*e.s}}
 return O.map(o=>{const{key:k,solo:s,bridge:q,vibe:c}=o.p,kind=k&&k.s>.5&&(!q||k.s>.8*q.s)?'key':s&&(!q||s.s>.25)?'solo':q?'bridge':k&&k.s>(c?.s||0)?'key':c?'vibe':o.p.new?'new':'seam';return{t:t[o.i],kind,s:Math.round(Math.min(1.8,o.s)*1e3)/1e3,...(k?{shift:k.shift}:{}),...(o.p[kind].back?{back:true}:{})}}).sort((x,y)=>x.t-y.t)}
function analyzeSong(x,sr){
 for(let i=0;i<x.length;i++)if(!(Math.abs(x[i])<16)){x=Float32Array.from(x,v=>v>-16&&v<16?v:0);break} // damaged float files
 const dur=x.length/sr,sp=spectra(x,sr),{E,pw,n,NB,fps,fc}=sp;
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
 const A={dur,start,end,bpm,beatless,clarity,beats:Float64Array.from(beats),pos,hz:CHZ,loud,low,mid,high,db,silent:quiet};A.drift=beatless?0:drift(beats,start,end);A.turns=quiet?[]:turns(hear(x,sr,A,sp));return A}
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
// how full the song is over a stretch, against its own quiet and its own full
function feel(A){const m=A.loud.length,en=new Float32Array(m);for(let i=0;i<m;i++)en[i]=.5*A.loud[i]+.35*A.low[i]+.15*A.high[i];const P=pre(en),g=(a,b)=>{a=Math.max(a*CHZ,0);b=Math.min(b*CHZ,m);return b-a>=1?avg(P,a,b):0};return{total:g(A.start,A.end),mean:g}}
// ---------- the trip: the bars where the picture turns over, and what each wants from the music.
// [bar, how much of a turn it is, how full the stretch after it likes the song to be, how little that stretch likes to be stretched, what begins there].
// The stages follow the drift of a breakthrough: the room and the body, then nowhere, then a place, then what we are in it, then who else is there, then the way back
const LM=[[0,0,.35,1,'the room'],[8,1,.55,1.1,'crossing'],[21.5,1,.45,.6,'the place'],[40,.55,.9,1.2,'gears'],[56,1.3,.2,1.4,'it looks back'],[60.5,.35,.42,1.1,'fall'],[68,1,.6,.8,'what we are'],[86,.6,.55,1,'hall'],[94,1,.4,1.2,'who is there'],[100,1.2,.85,1.3,'again'],[106,.75,.95,1.2,'once more'],[116,0,0,1,'the way back']];
const GAIN=2.4,MISS=1.4,worth=s=>s<.7?s*s/.7:s;                // what a turn of the song is worth under a turn of the picture, and what it costs to let one pass by. Weak ones only break ties
function makeMap(A){
 const len=Math.max(.5,A.end-A.start),flags=[];const F=feel(A),beats=A.beats,NB=beats.length;
 // ----- short songs: the music ends at one of the film's own silences, and the film goes on without it
 let E=116;if(len<116*BAR0/1.88)E=len>=92*BAR0/1.75?92:len>=56*BAR0/1.9?56:len>=24*BAR0/1.8?24:len>=8*BAR0/1.7?8:0;const short=E<116;if(short)flags.push('short');
 const lm=LM.filter(l=>l[0]<E-4||l[0]==0);lm.push(LM.find(l=>l[0]==E)||[E,0,0,1,'silence']);const N=E>0?lm.length-1:0,tm=new Float64Array(lm.length).fill(NaN),on=[];tm[0]=A.start;
 const base=E*BAR0/len,rlo=Math.min(.35,base*.62),rhi=base>1.7?2.1:1.9;if(base<.35)flags.push('long');if(A.beatless)flags.push('beatless');if(A.drift>.12)flags.push('tempo moves');if(A.silent)flags.push('silent');
 if(N>0){tm[N]=A.end;
  // where the picture may turn over: where the song does (that is what counts), or failing that on the first beat of a bar
  const T=A.turns.filter(e=>e.t>A.start+1&&e.t<A.end-1),c=T.map(e=>({t:e.t,e}));for(let k=0;k<NB;k++)if(A.pos[k]==0&&beats[k]>A.start+1&&beats[k]<A.end-1&&!T.some(e=>Math.abs(e.t-beats[k])<.05))c.push({t:beats[k],e:null});c.sort((x,y)=>x.t-y.t);
  // turns of the song that would pass while the picture does nothing
  const S=[0];{let q=0;for(const x of c){x.a=S.length-1;if(x.e)S.push(q+=x.e.kind=='new'||x.e.kind=='seam'?0:MISS*Math.max(0,x.e.s-.3));x.b=S.length-1}}
  const M=c.length,pay=(i,t0,t1)=>{const L=t1-t0,[b0,,want,stiff]=lm[i],B=lm[i+1][0]-b0,r=B*BAR0/L;if(L<=.2||r>(b0?rhi:2.1)*1.0001||r<rlo)return 1e9;const m0=Math.pow(base,stiff>1?.75:1.1),q=ln(r/m0),e=F.mean(t0,t1)-(want+(F.total-.62)*.6);const h=Math.max(0,r-1.4);const late=b0?0:Math.max(0,L-24)/14; // the room is over soon
   return stiff*q*q*(B+5)/116*4.4+e*e*(B+4)/116*14+20*h*h*B/116+late*late*.5},own=(i,x)=>x.e?-GAIN*lm[i][1]*worth(x.e.s)-.1:0;
  // best chain from the start to the end
  let cur=null;const back=[];for(let i=1;i<N;i++){const nx=new Float64Array(M).fill(1e9),bk=new Int32Array(M).fill(-1),B=lm[i][0]-lm[i-1][0],near=B*BAR0/rhi*.999,far=B*BAR0/rlo*1.001;let j0=0;
   for(let k=0;k<M;k++){if(i==1){const v=pay(0,A.start,c[k].t);if(v<1e8)nx[k]=v+own(1,c[k])+S[c[k].a];continue}while(j0<k&&c[k].t-c[j0].t>far)j0++;for(let j=j0;j<k&&c[k].t-c[j].t>=near;j++){if(cur[j]>1e8)continue;const v=cur[j]+pay(i-1,c[j].t,c[k].t)+S[c[k].a]-S[c[j].b];if(v<nx[k]){nx[k]=v;bk[k]=j}}if(nx[k]<1e8)nx[k]+=own(i,c[k])}
   back[i]=bk;cur=nx}
  let b=-1,v=1e8;if(N>1)for(let k=0;k<M;k++){const u=cur[k]+pay(N-1,c[k].t,A.end)+S[S.length-1]-S[c[k].b];if(u<v){v=u;b=k}}
  if(N>1&&b<0){flags.push('even');for(let i=1;i<N;i++){const t=A.start+lm[i][0]/base*BAR0;let q=t,d=1e9;for(let k=0;k<NB;k++){const e=Math.abs(beats[k]-t)+(A.pos[k]?.0:-.4);if(e<d&&Math.abs(beats[k]-t)<2/base*.9){d=e;q=beats[k]}}tm[i]=q>tm[i-1]+.2?q:t}}
  else for(let i=N-1;i>0;i--){tm[i]=c[b].t;on[i]=c[b].e;b=back[i][b]}}
 // ----- the rate: steady between landmarks, with short ramps so the speed never jumps. Bars are the integral of it
 const kt=[],kb=[],kr=[],K=N,mean=[];for(let i=0;i<K;i++)mean.push((lm[i+1][0]-lm[i][0])/(tm[i+1]-tm[i]));const nr=1/BAR0;
 const at=i=>i==0?mean[0]:i==K?Math.min(nr,mean[K-1]*2.4):Math.min(Math.sqrt(mean[i-1]*mean[i]),2.4*Math.min(mean[i-1],mean[i]));const put=(t,b,r)=>{kt.push(t);kb.push(b);kr.push(r)};
 if(!K)put(A.start,0,nr);else{put(tm[0],0,at(0));for(let i=0;i<K;i++){const L=tm[i+1]-tm[i],w=Math.min(3,L*.2),a=at(i),z=at(i+1),b0=lm[i][0],b1=lm[i+1][0],p=(b1-b0-w/2*(a+z))/(L-w);put(tm[i]+w,b0+w*(a+p)/2,p);put(tm[i+1]-w,b1-w*(p+z)/2,p);put(tm[i+1],b1,z)}
  // settle to the normal pace after the last note
  const z=at(K);if(Math.abs(z-nr)>1e-9){const t=tm[K],w=2.5;put(t+w,lm[K][0]+w*(z+nr)/2,nr)}}
 const map={v:2,name:'song',dur:A.dur,start:A.start,end:A.end,bpm:A.bpm,beatless:A.beatless,short,endBar:E,kt,kb,kr,beats:Array.from(beats),pos:Array.from(A.pos),hz:CHZ,flags};
 const f=mapFns(map);map.END=f.tOf(116)+CODA;map.marks=[];for(let i=0;i<=K;i++)map.marks.push({bar:lm[i][0],t:tm[i],kind:lm[i][4],on:on[i]?on[i].kind:null,found:on[i]?on[i].s:0,rate:+(BAR0*(mean[i]??mean[K-1]??nr)).toFixed(3)});
 map.turns=A.turns.map(e=>({...e,bar:+f.barOf(e.t).toFixed(2)}));if(K>4&&A.turns.filter(e=>e.s>.5).length<2)flags.push('few turns');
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
const blankSong=dur=>{const m=Math.max(2,Math.ceil(dur*CHZ)),f=v=>new Float32Array(m).fill(v),b=[];for(let t=0;t<=dur+.6;t+=.6)b.push(t);while(b.length<4)b.push(b.length*.6);return{dur,start:0,end:dur,bpm:100,beatless:true,clarity:0,drift:0,beats:Float64Array.from(b),pos:Uint8Array.from(b,(_,i)=>i&3),hz:CHZ,loud:f(.6),low:f(.6),mid:f(.6),high:f(.6),db:f(0),turns:[],silent:false}};
return{analyzeSong,makeMap,mapFns,blankSong,turns}}
const{analyzeSong,makeMap,mapFns,blankSong}=songEngine();
