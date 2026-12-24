// ---------- what is where at bar b. Everything below is a function of the song's position and nothing else
const bump=(b,c,w)=>Math.exp(-Math.pow((b-c)/w,2));
const LIDO=curve([[0,1],[33.1,1],[34.0,.05],[34.4,.04],[35.4,1],[57.22,1],[57.5,.04],[57.62,.04],[58.05,1],[65.6,1],[65.92,.02],[66.24,.02],[66.66,1],[68,1],[69,0],[92.95,0],[93.08,.030],[93.24,.004],[93.52,.045],[93.72,.012],[94.1,.10],[94.55,.27],[95.05,.56],[95.55,.90],[96,1],[99.0,1],[99.25,.04],[99.35,.04],[99.85,1],[103,.95],[104,.55],[106.4,.55],[107.2,1],[120,1]]);
const KEYS=curve([[6,0],[7.2,.20],[8.6,.45],[10,.72],[12,.95],[24,1.05],[33.3,1.05],[34,.8],[35.8,1.0],[40,1.1],[50,1.1],[53.5,1],[54.9,.95],[55.5,.70],[55.95,.38],[56.06,.05],[57.7,.05],[58.7,.42],[60.0,.80],[62.6,1.05],[66.6,1.0],[67.5,.80],[67.95,.05],[68.3,.10],[69.4,1.05],[84,1.05],[88,1.1],[91,1.0],[92.4,.42],[94.2,.40],[96,.75],[99,1.1],[104,1.1],[105.4,.62],[106.8,1.1],[110,1.0],[114.6,.95],[115.7,.20],[116,.20]]);
// the voice in the song: phrases measured on the vocal track, 100.21-101.37, 103.25-103.92, then unbroken from 104.12
const LIPS=curve([[100.12,0],[100.34,.62],[100.8,.40],[101.05,.50],[101.45,0],[103.2,0],[103.4,.40],[104.0,.15],[104.2,.60],[104.9,.25],[105.2,.55],[105.95,.12],[106.2,.50],[106.75,.12],[107.05,.42],[107.55,.14],[108.05,.60],[108.6,.35],[109.2,.5],[110,0]]);
const GLNT=curve([[6,.7],[24,1],[52,1],[56,1.25],[60,1.25],[64,1.5],[68,1],[95,.9],[100,1.1],[107,1.25],[112,1],[116,.8]]);     // how brightly the home rooms burn
const RIMS=curve([[6,.4],[12,1],[52,1],[55.95,.9],[56.06,.30],[57.7,.34],[58.9,1.2],[61.5,1],[69,.95],[70,.42],[75.2,.42],[76.6,1],[92.6,.5],[95,.7],[99,1.1],[114.6,1],[115.7,.45],[120,.45]]);
// fog density per unit, near pass and far pass; near plane when one pass covers everything
const FOGN=lcurve([[6,.05],[8,.035],[12,.03],[16,.018],[20,.011],[24,.0058],[27.4,.0042],[30.5,.0065],[34,.0050],[37,.008],[40,.020],[43.4,.014],[45,.0036],[47,.0017],[49,.00075],[51,.00022],[53,4e-5],[56,1.2e-6],[60,1.6e-6],[62,2.4e-6],[62.4,3.2e-6],[63.1,4e-5],[63.6,.00045],[64.05,.0030],[65,.0085],[69,.0085],[76,.0070],[77.3,.0006],[78.4,.00010],[80,2.2e-5],[82,8e-6],[84,5e-6],[86.5,3e-6],[88.5,9e-6],[90,2.6e-5],[92,5e-5],[95,4.5e-5],[97,5e-6],[99,2.0e-6],[101,2.6e-6],[107,2.6e-6],[108.2,1.1e-6],[109.4,2.5e-6],[111,1.2e-4],[111.3,3.5e-4],[112.4,.0028],[113.3,.012],[115,.02]]);
const FOGF=lcurve([[6,.00030],[24,.00026],[49,.00026],[62.4,3e-6],[75.7,3e-6],[77.3,6e-4],[111.2,9e-5],[116,2e-4]]);
const NEARN=lcurve([[49,1.0],[50,3],[51,5],[52.5,14],[53.3,60],[54,200],[56,2500],[59,3000],[60.4,2000],[61.4,700],[62.4,120],[77.3,1.2],[78.4,14],[80,60],[84,110],[85.6,90],[87,400],[89,260],[90,160],[94,130],[96.5,500],[99,5000],[104,5000],[107.6,4000],[109,1200],[110.2,300],[111.3,30]]);
const EXPO=curve([[0,1],[6,1],[9,1.12],[12,1.22],[52,1.22],[56,1.15],[62,1.2],[90,1.2],[97,1.3],[107,1.3],[113,1.15],[115.6,1],[120,1]]);
const PRNT=curve([[0,0],[3.8,0],[7,.30],[8.5,.6],[12,1],[113,1],[115.8,.7],[118.5,.18],[131,.18]]);       // how much the image itself is a print
// the viewer's own page: height below the eye, near edge, tilt
const SELF=curve([[11.3,-3.2,-.1,0],[12.3,-1.02,.45,-.16],[14,-.98,.45,-.15],[16.6,-1.22,.45,-.10],[24,-1.30,.45,-.08],[31,-1.22,.45,-.10],[32.4,-.92,.45,-.16],[36,-.95,.45,-.16],[39,-1.10,.45,-.12],[40.4,-.98,.45,-.16],[44,-1.0,.45,-.15],[46,-1.2,.45,-.1],[52,-1.3,.45,-.08],[59,-1.35,.45,-.06],[60.6,-1.0,.45,-.16],[63.2,-.95,.45,-.18],[64.4,-1.8,.45,0],[65,-3.2,.3,0],[68.3,-3.2,.3,0],[69.2,-.96,.45,-.13],[76,-.96,.45,-.13],[79,-.94,.45,-.13],[84,-.90,.45,-.13],[87.5,-1.0,.45,-.12],[90,-1.35,.45,-.05],[92,-1.8,.4,0],[93,-3.2,.3,0],[100.6,-3.2,.3,0],[102.4,-.74,.45,-.14],[107.2,-.80,.45,-.12],[108.8,-3.2,.3,0],[110.4,-1.25,.45,-.1],[112.6,-1.02,.45,-.14],[114,-1.25,.4,-.06],[114.9,-3.2,.3,0]]);
// ----- shared frame state
const CAM=new Float64Array(8),CB=new Float64Array(8),CC_=new Float64Array(8),R3=new Float32Array(9);let E=[0,0,0],EL=[0,0,0],MIR=false,B_=0,AX=null;
const M1=m4(),M2=m4(),M3=m4(),M4=m4(),M5=m4(),M6=m4();
const rel=p=>MIR?[-p[0]-E[0],p[1]-E[1],p[2]-E[2]]:[p[0]-E[0],p[1]-E[1],p[2]-E[2]];
const dirw=d=>MIR?[-d[0],d[1],d[2]]:d;
// her head: turns a little, only while she is seen whole
const HPIV=[0,-40000,-9000],HD_K=curve([[59.9,0,0,0],[61.4,.09,.74,.05],[69,.09,.74,.05],[70,0,0,0],[99.6,0,0,0],[101.4,-.05,.03,.02],[103.4,.10,.20,.05],[104.6,.20,.30,.07],[106.2,.10,.24,-.03],[107.2,0,.04,-.02],[108.2,0,0,0]]);let HX=[1,0,0],HY=[0,1,0],HZr=[0,0,1];
const headSet=b=>{const[y,p,r]=HD_K(b),f=[Math.sin(y)*Math.cos(p),-Math.sin(p),Math.cos(y)*Math.cos(p)],x=nrm(cross([Math.sin(r),Math.cos(r),0],f));HX=x;HZr=f;HY=cross(f,x)};
const HV=d=>add(add(mul(HX,d[0]),HY,d[1]),HZr,d[2]),HP=p=>add(HPIV,HV(sub(p,HPIV)));
const headM=(o,k,org,sx=1)=>mBasis(o,mul(HX,k*sx),mul(HY,k),mul(HZr,k),sub(HP(org),E));
// ----- the home book
const LAY=[0,1,2,3,4,5,9,2,4,10,11,7,2,5,3,9,4,1,10,8,2,9,11,5,3,7,1,4,10,9,2,5,8,1,3,11,4,9,10,2,7,5,1,9,3,8,4,10];
const finalTurn=b=>b<112?18:Math.max(0,click(MAP?Math.min(18,(Math.round(Q4(115.02))+.08-Q4(b))*Math.min(1,gear(112,115,1))):(115.02-b)*4,.92));
function homeBook(b,from){const ex=MIR?mix(.30,.25,ss(113,114.6,b)):homeExp(b),T=MIR?finalTurn:homeTurn,t=T(b),t0=T(b-.03),C=homeC(),Y=dirw(HA);let shd=0;rollM.n=0;
 for(let k=from;k<HN_;k++){const ru=MIR?(b>113&&t>k&&t<k+1?t-k:-1):rollU(k,b);if(ru>=0){const Ar=homeA(-.5,ex),e=HD(0,Math.sin(Ar),Math.cos(Ar)),s0=mix(1,-ROLLW-.02,ru),F=mix(Math.PI*1.04,-2*Ar,ss(.45,1,ru));shd=-Math.max(.001,s0+ROLLW*.5);if(MAP&&s0+ROLLW*.5<0)shd=-8-(s0+ROLLW*.5)*3; // on a slow song the shadow is seen leaving
   PG(rel(add(C,e,RS)),dirw(e),PW,Y,PHh,F,MIR&&!k?12:LAY[k],LAY[(k*7+3)%48],MIR?mix(.75,.88,ss(114.6,115.7,b)):mix(.88,.42,ss(7.2,13,b)),1,10+s0,0,1,0,rollM);continue}
  const A=homeA(t-k-.5,ex),A1=homeA(t0-k-.5,ex);let v=A-A1;if(Math.abs(v)>2)v=0;v/=tOf(b)-tOf(b-.03);const bend=cl(-v*.17,-1.25,1.25)+(k?Math.sin(k*2.4)*.07*ss(8,12,b)*(MAP?ss(0,1,Math.abs(k-t)):1):0),e=HD(0,Math.sin(A),Math.cos(A));
  const g=MIR?mix(mix(.75,.88,ss(114.6,115.7,b)),.35,ss(1,8,Math.abs(k-t))):mix(.88,.42,ss(7.2,13,b));PG(rel(add(C,e,RS)),dirw(e),PW,Y,PHh,bend,MIR&&!k?12:LAY[k],k%5==0?-1:LAY[(k*7+3)%48],g,1,bend*.35,H(k)*.6*ss(8,10,b),1,shd);shd=0}}
// meshing books round the viewer
function nearBooks(b,R){const c=sub(EL,irisC(-1)),alt=c[2],r=Math.hypot(c[0],c[1]),ph=Math.atan2(c[1],c[0]);book0.n=book1.n=0;if(alt>R||alt<-20||r>RL+R||r<RP-R)return;const hx=HA[0]*R0,hy=HA[1]*R0,j0=Math.round(Math.log(r/R0)/Math.log(QJ)),nj=Math.ceil(R/3)+1;let gc=(ph-PHI0)/GP;gc-=GROUPS*Math.floor(gc/GROUPS+.5);
 for(let g=-2;g<=2;g++)for(let i=0;i<ROWS;i++){const g0=Math.round(gc)+g,gm=((g0%GROUPS)+GROUPS)%GROUPS,p=rowPhi(g0,i);let dp=p-ph;dp-=TAU*Math.floor(dp/TAU+.5);if(Math.abs(dp*r)>R)continue;
  for(let j=j0-nj;j<=j0+nj;j++){if(!gm&&!i&&!j)continue;const rr=R0*Math.pow(QJ,j);if(rr>RL-6||rr<RP+6)continue;const x=rr*Math.cos(p),y=rr*Math.sin(p),d=Math.hypot(x-c[0],y-c[1],alt);if(d>R)continue;const m=d<15?book0:book1;if(m.n>=m.max)continue;const o=m.n++*12,D=m.data,q=H(j*7+i*3+gm*31);
   D[o]=x-hx;D[o+1]=y-hy;D[o+2]=0;D[o+3]=rr/R0;D[o+4]=p;D[o+5]=Math.floor(q*40);D[o+6]=i%2?-1:1;D[o+7]=H(j*3.3+i+gm*17);D[o+8]=.50+.12*q;D[o+9]=.55;D[o+10]=ss(R*(alt>40?.55:.86),R,d);D[o+11]=0}}}
// ----- figures
let CLR=null;const CLEAR=(g,J)=>{if(!CLR){CLR=new Set();for(let b=43.6;b<49;b+=.002){const p=OUT(b),c=irisC(-1),x=p[0]-c[0],y=p[1]-c[1],r=Math.hypot(x,y),q=r/R0;if(p[2]-c[2]>8*q)continue;let v=(Math.atan2(y,x)-PHI0-AISLE/R0)/GP;v-=GROUPS*Math.floor(v/GROUPS+.5);const n=Math.round(v);if(Math.abs(v-n)*GP*r>2.6*q)continue;const j=Math.round(Math.log(q)/.0088);CLR.add(((n%GROUPS)+GROUPS)%GROUPS*4096+j+2048)}}return CLR.has(g*4096+J+2048)};
let UPW=0;                                                   // all of them stop and look up
function crowd(b,R,dens=.62){const c=sub(EL,irisC(-1)),r=Math.hypot(c[0],c[1]),ph=Math.atan2(c[1],c[0]),q=r/R0,al=c[2];if(al>R*1.5)return;let gc=(ph-PHI0-AISLE/R0)/GP;gc-=GROUPS*Math.floor(gc/GROUPS+.5);const g0=Math.round(gc),ng=Math.min(16,Math.ceil(R/(GP*r)));
 const x4=Q4(b),bt=Math.floor(x4),fr=x4-bt,LJ=.0088,j0=Math.round(Math.log(q)/LJ);
 for(let g=-ng;g<=ng;g++){const G=g0+g,gm=((G%GROUPS)+GROUPS)%GROUPS,d=G*GP+AISLE/R0,A=PHI0+d;let dp=A-ph;dp-=TAU*Math.floor(dp/TAU+.5);const lat=dp*r;if(Math.abs(lat)>R)continue;const nj=Math.ceil(Math.sqrt(R*R-lat*lat)/(LJ*r));
  for(let j=-nj;j<=nj;j++){const J=j0+j,id=gm*977+J*3.1,h1_=H(id*.371+1.1),h2=H(id*.713+4.2);if(h2>dens||CLEAR(gm,J))continue;if(!gm&&J*LJ*R0>-6&&J*LJ*R0<90)continue; // the carrier has this aisle to itself here
   const h3=H(id*1.31),kind=h1_<.5?0:h1_<.72?1:h1_<.86?2:3,s=h3<.5?-1:1;let rr=R0*Math.exp(J*LJ+(h3-.5)*.004),pace=0;if(kind==2){const w=b*.55+h2*20;rr*=Math.exp(.0035*Math.sin(w));pace=Math.cos(w)}
   const a=[Math.cos(A),Math.sin(A),0],bb=[-a[1],a[0],0],p=IRP(rr,d,-1.2*q),k=rr/R0,hgt=(5.9+.8*h2)*k,P=rel(p),D=len(P);if(D>R*1.25)continue;
   const see=ss(30,13,D/k)*(h3>.35?1:0)*(1-UPW),toV=nrm(mul(add(P,HN,hgt*.88),-1));let fwd=mul(bb,s),lean=[0,0,0],look,aL=null,aR=null,grip=0;
   const w=(1-see*.8)*(1-UPW),p0=fr<.62?sss(0,.62,fr):1,sw=((bt+(h2*8|0))&1)?p0:1-p0,pt=(f,u,x)=>rel(add(add(add(p,bb,s*f*k),HN,u*k),a,x*k));
   if(kind==0){lean=mul(bb,s*(.75+.35*sw)*k*w);look=nrm(add(mul(bb,s),HN,-.75));aL=[...pt(2.1+.7*sw,4.6+.5*Math.sin(sw*Math.PI),.8),w];aR=[...pt(2.0+.7*(1-sw),4.5+.4*Math.sin(sw*Math.PI),-.8),w];grip=.8}
   else if(kind==1){look=nrm(add(mul(bb,s),HN,-.62));const u=3.9+.5*see;aL=[...pt(1.45,u,.72),1];aR=[...pt(1.45,u,-.72),1];grip=1;if(D<70)PG(rel(add(add(add(p,bb,s*1.55*k),HN,u*k),a,-.8*k)),dirw(a),1.6*k,dirw(nrm(add(mul(bb,-s*.35),HN,.9))),1.0*k,.12,LAY[(h2*47)|0],-1,.45,1)}
   else if(kind==2){fwd=nrm(add(mul(a,pace+.001),bb,.35*s));look=fwd;lean=mul(fwd,.25*k*Math.abs(pace))}
   else look=nrm(add(mul(bb,s),a,h2-.3));
   let L=nrm(mixv(dirw(look),toV,see*.98));if(UPW)L=nrm(mixv(L,[.0,.30,1],UPW));
   figs.push({p:P,up:HN,fwd:dirw(fwd),h:hgt,lean:dirw(lean),look:L,tilt:(see*.14+.05)*(h2>.3?1:-1),col:h2<.27?0:h2<.56?1:2,armL:MIR?aR:aL,armR:MIR?aL:aR,grip,glow:0})}}}
// the one that finds us
function keeper(b){if(b<22||b>50)return;const c=carrier(b),P=rel(c.base),see=ss(29.6,30.5,b)*(1-ss(33.0,33.6,b))+ss(35.0,35.4,b)*(1-ss(35.7,36.0,b)),toV=nrm(mul(add(P,HN,5.6),-1)),hold=ss(30.9,31.6,b)*(1-ss(37.6,38.4,b));let look=nrm(add(c.fwd,HN,-.45*(1-hold)));look=nrm(mixv(look,toV,cl(see)));look=nrm(mixv(look,[0,.3,1],UPW*.95));
 const r=AX.r,u=AX.u,f=mul(AX.b,-1),e=s=>add(add(mul(r,s*mix(1.16,1.0,ss(35.6,36.2,b))),u,-.58),f,.95),walk=Math.sin(paced(b,32,37)*TAU/2)*.06*ss(32.6,33.2,b)*(1-ss(35.8,36.2,b));
 figs.push({p:P,up:nrm([HB[0]*walk,HB[1]*walk,1]),fwd:c.fwd,h:6.6,lean:mul(c.fwd,mix(.15,.45,hold)),look,tilt:.20*Math.sin(ss(30.6,32.6,b)*TAU)+.05,col:0,armL:hold>.01?[...e(-1),hold]:null,armR:hold>.01?[...e(1),hold]:null,grip:1,lod:0})}
// lashes: hers
function lashes(side,o,from){for(let u=0;u<2;u++)for(let i=0;i<(u?NLO:NU);i++){const l=lash(side,o,i,!u),p=sub(HP(l.p),E),d=len(add(p,l.up,l.h*.8)),near=from?ss(4200,1500,d):0,up=HV(l.up),fw=HV(l.fwd);let look=nrm(add(fw,up,-.55));if(near)look=nrm(mixv(look,nrm(mul(add(p,up,l.h*.88),-1)),near));
 figs.push({p,up,fwd:fw,h:l.h,lean:mul(fw,l.h*(.10+.05*Math.sin(B_*.7+i))),look,tilt:.05*Math.sin(i*5),col:i%6==2&&!u?0:1})}}
// people on her: a file of them going down one pleat of her lap, others along the edge of her book. This is how big she is
function pilgrims(b){const at=(u,s)=>{const p=garPt(u,s);return[p[0]*1000,p[1]*1000,p[2]*1000]};
 for(let r=0;r<3;r++){const u=(2*[-5,3,14][r]+1)/PL,n=[46,34,30][r];for(let i=0;i<n;i++){const x=(i+H(i*3+r)*.5)/n+(b-100)*.0045,s=mix(.60,.94,x-Math.floor(x)),p=at(u,s),q=at(u,s+.006),h=2300+700*H(i*7+r*31);figs.push({glow:.22,p:sub(p,E),up:[0,1,0],fwd:nrm(sub(q,p)),h,look:nrm(sub(q,p)),tilt:.06*Math.sin(paced(b,97,110)*TAU/4+i),col:0})}}
 for(let i=0;i<30;i++){const x=(i/29-.5)*74,p=LB(x,2.2,15.6);figs.push({p:sub(p,E),up:LBY,fwd:mul(LBZ,-1),h:2200+400*H(i*9),glow:.22,look:nrm([0,-.5,-1]),tilt:.1*Math.sin(i*4+b),col:i%5?1:2})}}
// ----- places
const eyeM=(o,side)=>headM(o,1,irisC(side),side<0?1:-1);      // iris space of either eye; the other eye is the mirror image
const lidWall=(s,o)=>lidDraw(s,o,headM(M5,1000,[0,0,0]));
function irisFar(side,b,show){const M=eyeM(M1,side),d=len(sub(HP(irisC(side)),E));if(d<60000){rowP.use().m4('M',M).v4('turn',steps(b)*(side<0?1:1),0,0,0).v2('near',0,.001);rowM.draw(rowM.count);aisP.use().m4('M',M);aisM.draw(aisM.count)}
 discP.use().m4('M',M).v2('rr',615,2010).f('z',-3).f('show',show);discM.draw();boxP.use().m4('M',M);boxM.draw(boxM.max);shaftP.use().m4('M',M);shaftM.draw();ballP.use().m4('M',M).f('bone',.5);ballM.draw()}
let NEARR=100;                                              // how far whole books are drawn before they become rollers
const CRR=lcurve([[24,95],[33,170],[44,150],[46,300],[48.2,430],[49.3,330],[50,120],[50.4,40]]);
function inner(b){ // standing in it
 const s=MIR?1:-1,M=eyeM(M1,s),hc=homeC();mBasis(M2,[MIR?-1:1,0,0],[0,1,0],[0,0,1],rel(hc));const c=sub(EL,irisC(-1)),alt=c[2],R=NEARR,T=steps(b);
 pageM.n=0;figs.begin();homeBook(b,b<7.25||b>115.9?1:0);nearBooks(b,R);if(b>20&&b<52.5)crowd(b,CRR(b));if(MIR&&b>111.4&&b<115.6)crowd(b,130);if(MIR)guides(b);else keeper(b);
 bookP.use().m4('M',M2).v4('turn',T,b>40&&b<44?.55:.35,.16,0).tex('prints',prints).f('gut',1);if(book0.n)book0.draw();if(book1.n)book1.draw();
 pageP.use().tex('prints',prints).f('mir',MIR?-1:1).f('gut',ss(7.25,8.4,b)*(1-ss(114.6,115.8,b)));pageM.draw();rollM.draw();
 axM.n=0;const ar=Math.hypot(c[0],c[1]);if(alt<60&&alt>-20&&ar<RL-70&&ar>RP+70){const r=ar;let gc=(Math.atan2(c[1],c[0])-PHI0)/GP;gc-=GROUPS*Math.floor(gc/GROUPS+.5);gc=Math.round(gc);for(let g=-1;g<=1;g++)for(let i=0;i<ROWS;i++){const D=axM.data,o=axM.n++*4;D[o]=rowPhi(gc+g,i);D[o+1]=r;D[o+2]=70;D[o+3]=i}axP.use().m4('M',M);axM.draw()}
 rowP.use().m4('M',M).v4('turn',T,0,0,0).v2('near',alt<R?R*(alt>40?.55:.86):0,alt<R?R:.001);rowM.draw(rowM.count);
 // under every spindle another, turning against it, and another under that
 if(alt<220)for(let k=1;k<3;k++){M6.set(M);for(let c=0;c<3;c++)M6[12+c]-=M[8+c]*10.8*k;rowP.m4('M',M6).v4('turn',k%2?-T:T,k>1?.86:.62,0,0).v2('near',0,.001);rowM.draw(rowM.count)}
 aisP.use().m4('M',M);aisM.draw(aisM.count);discP.use().m4('M',M).v2('rr',615,2010).f('z',mix(-24,-3,ss(120,400,alt))).f('show',mix(.05,1,ss(60,900,alt)));discM.draw();
 boxP.use().m4('M',M);boxM.draw(boxM.max);ballP.use().m4('M',M).f('bone',.5);ballM.draw();shaftP.use().m4('M',M);shaftM.draw();figs.draw()}
// they see us back to our place
function guides(b){const s=SEAT(),on=ss(112.6,114,b)*(1-ss(115.0,115.6,b));for(let i=0;i<4;i++){const sd=i%2?1:-1,hi=i>>1,base=add(add(add(s.c,s.e,sd*(2.5+hi*.9)),HA,hi?1.6:-1.4),s.N,-1.4),up=nrm(add(s.N,HA,hi?.25:-.2)),P=rel(base),toV=nrm(mul(add(P,dirw(up),4.4),-1)),tg=add(add(add(s.c,s.e,sd*1.5),HA,hi?.45:-.45),s.N,mix(1.6,.10,ss(113.6,115.1,b))),T=[...rel(tg),on],T2=[T[0],T[1],T[2],on*.6];
  figs.push({p:P,up:dirw(up),fwd:dirw(mul(s.e,-sd)),h:5.2,lean:dirw(mul(s.e,-sd*1.2*on)),look:nrm(mixv(dirw(nrm(sub(tg,add(base,up,4.6)))),toV,ss(114.2,114.9,b))),tilt:.1*sd,col:i==1?2:i==2?1:0,armL:(sd>0)!=MIR?T:T2,armR:(sd>0)!=MIR?T2:T,grip:.7})}}
// ----- her
const HANDP=curve([[60,0,0,0],[84.6,0,0,0],[85.4,-1.5,9,3],[86.3,-7,62,-8],[87.2,-14,122,-30],[88.2,-20,150,-46],[90,-26,140,-44],[92,-56,96,-10],[95,-70,20,6],[98,-34,-2,4],[110,-34,-2,4]]);
let PP=null;const pose_=[],posL=[];
const LBK=[66000,-198000,122000],LBY=[0,.976,.217],LBZ=[0,-.217,.976],LB=(x,y,z)=>[LBK[0]+x*1000,LBK[1]+(LBY[1]*y+LBZ[1]*z)*1000,LBK[2]+(LBY[2]*y+LBZ[2]*z)*1000],LD=(x,y)=>nrm([x,LBY[1]*y,LBY[2]*y]);
const lapTurn=b=>Math.PI*sss(104.5,106.9,b);
const sleeve=(a,c,d)=>{armP.use().m4('M',M3).v3('a0',a).v3('a1',c).v3('a2',d).v4('look',.30,1.1,1,.5);armM.draw()};
const lapPg=(th,bend,f,k,cu)=>PG(sub(LB(0,1.9,0),E),LD(Math.cos(th),Math.sin(th)),37000,mul(LBZ,-1),29000,bend,f,k,.30,1,cu,0);
const HANDO=(ed,x,y,z,q)=>sub(ed,add(add(mul(x,q[0]*1000),y,q[1]*1000),z,q[2]*1000));
function body(b,o){mBasis(M3,[1000,0,0],[0,1000,0],[0,0,1000],mul(E,-1));const P=hand.POSES;
 clothP.use().m4('M',M3).v4('sway',0,0,0,1).v4('look',.30,1.15,1,.5);garM.draw();
 if(o.head||o.ruff){clothP.v4('look',.55,1.1,.6,.7);ruffM.draw()}
 if(o.head){headM(M5,1000,[0,0,0]);clothP.m4('M',M5).v4('look',.10,1.2,1,.5).v4('sway',b*.5,.7,34,130);hairM.draw();clothP.v4('look',.25,1.25,1,.6).v4('sway',0,0,0,1);haloM.draw()}
 mBasis(M4,[1000,0,0],mul(LBY,1000),mul(LBZ,1000),sub(LBK,E));clothP.m4('M',M4).v4('look',1,1,.3,.7).v4('sway',0,0,0,1);lapM.draw();
 // its pages carry rooms too
 pageM.n=0;const th=lapTurn(b),v=(lapTurn(b+.04)-lapTurn(b-.04))/.08,k=th/Math.PI;lapPg(.52,-.95,b<104.5?1:0,1,0);lapPg(Math.PI-.52,.95,2,b>106.9?9:4,0);if(th>.01&&th<3.13)lapPg(mix(.54,Math.PI-.54,k),mix(-.95,.95,k)-cl(v*.42,-1.2,1.2),1,9,-.1);
 pageP.use().tex('prints',prints).f('mir',1).f('gut',1);pageM.draw();
 // right hand: five towers, then what lifts us
 if(!PP)PP=hand.pinchPoint(P.pinch);if((b>77.6&&b<89.5)||b>96.5){const h0=add(HAND0(),FU(HANDP(b))),lay=ss(90,97,b);if(lay)hand.mixPose(P.pinch,P.rest,lay,pose_);else hand.mixPose(P.towers,P.pinch,ss(84.15,85.15,b),pose_);
  let x=HX_,y=HY_,z=HZ_;if(lay){y=nrm(mixv(HY_,[.55,-.18,.80],lay));z=nrm(mixv(HZ_,[.05,-1,-.12],lay));x=nrm(cross(y,z));z=cross(x,y)}const org=HANDO(h0,x,y,z,PP);
  mBasis(M4,mul(x,1000),mul(y,1000),mul(z,1000),sub(org,E));const kk=frame.key[3],dk=mix(mix(.34,1,ss(84.1,84.9,b)),1,ss(90,97,b));if(dk<1){frame.key[3]=kk*dk;frame.push()}hand.draw({M:M4,pose:pose_,tint:0,reveal:ss(77.8,79.8,b),mirror:false});if(dk<1){frame.key[3]=kk;frame.push()}if(o.head){const e=mul(add(org,y,-13000),.001);sleeve([-44,-66,2],[Math.min(-60,e[0]-20),(e[1]-190)*.5,40],e)}}
 // left hand: turns the page
 if(b>98.5){const g=ss(104.0,104.6,b)*(1-ss(106.9,107.6,b)),a=mix(.36,Math.PI-.36,k),ed=LB(Math.cos(a)*36.2,1.3+Math.sin(a)*33+4*(1-g),2-10*(1-g));ed[1]+=9000*ss(106.9,107.6,b);const y=nrm([mix(.10,-.42,k),-.66,.70]),x=nrm(cross(y,[-1,mix(-.35,.25,k),-.1])),z=cross(x,y);
  hand.mixPose(P.reach,P.turnpage,g,posL);const q=hand.pinchPoint(posL),org=HANDO(ed,x,y,z,[-q[0],q[1],q[2]]);mBasis(M4,mul(x,1000),mul(y,1000),mul(z,1000),sub(org,E));hand.draw({M:M4,pose:posL,tint:0,reveal:1,mirror:true});const e=mul(add(org,y,-13000),.001);sleeve([44,-66,2],[(96+e[0]+26)*.5,(e[1]-170)*.5,34],e)}
 // threads
 if(o.rib){mBasis(M4,BX,[0,1,0],BZ,sub(LAP(),E));ribP.use().tex('prints',prints).m4('M',M4).v4('tm',b,RIB.run(b),RIB.taut(b),RIB.fog(b)).v4a('lift',RIB.lift(b));ribM.draw()}}
function headDraw(b,o){headM(M5,1000,[0,0,0]);const l=LIDO(b);face.draw({M:M5,foot:[E[0]*.001,E[1]*.001],open:[l,o.o2==null?l:o.o2],lips:o.lips||0,tint:1,reveal:o.reveal==null?1:o.reveal})}
// ----- the press: pages on a belt, one roller for each thing you thought was yours
const PLAY=[6,7,8,9,0],ROLR=[7,8,9.4,12],plate=s=>{let i=0;for(const p of PRESS)if(s>p)i++;return i};
const roll_=(p,r,hl,ro,pr)=>{const D=rolM.data,o=rolM.n++*12;D[o]=p[0]-E[0];D[o+1]=p[1]-E[1];D[o+2]=p[2]-E[2];D[o+3]=r;D[o+4]=BZ[0];D[o+5]=BZ[1];D[o+6]=BZ[2];D[o+7]=hl;D[o+8]=ro;D[o+9]=pr;D[o+10]=0;D[o+11]=0},UP=[0,1,0];
const FLAP=(b,sd)=>{const c=sd>0?2.08:2.2;return b<68?c*(sd>0?sss(66.7,67.32,b):sss(67.05,67.78,b)):mix(c,-1.55,sss(68.3,69.05,b))}; // angle of a flap, hinged beside us
function press(b){const s0=BELTS(b);pageM.n=0;figs.begin();rolM.n=0;
 mBasis(M4,BX,UP,BZ,sub(LAP(),E));gndP.use().m4('M',M4).v3('show',[ss(63.15,63.95,b)*(1-ss(77.8,78.5,b)),ss(62.45,63.2,b),mix(2.1,1,ss(63.6,65,b))]);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gndM.draw();gl.disable(gl.BLEND);
 if(b>64.6)for(let l=-4;l<=4;l++)for(let i=-14;i<78;i++){const s=s0+.35+i*2.35+(l?H(l*3)*.4:0);if(l==0&&i==0||s<-30||s>1400)continue;PG(sub(add(beltW(s),BZ,l*3.75-1.6),E),BZ,3.2,beltT(s),2.0,Math.sin(s*3.1+l)*.05,PLAY[plate(s)],-1,.16,1,0,0)}
 // the bed under the prints, so nothing shows between them
 if(b>67.7)for(let i=-14;i<78;i++){const s=s0+.35+i*2.35;if(s<-30||s>1400)continue;PG(sub(add(add(beltW(s),BZ,-17.4),UP,-.11),E),BZ,34.8,beltT(s),2.6,0,11,11,0,.3,0,0,0)}
 PRESS.forEach((s,i)=>{const p=beltW(s),r=ROLR[i];roll_(add(p,UP,r+.62),r,19,s0/(TAU*r),PLAY[i+1]);roll_(add(p,UP,-r-.4),r,19,-s0/(TAU*r),7);
  for(const sd of[-1,1]){const P=sub(add(add(p,BZ,sd*22.5),UP,-1.6),E),ax=sub(add(add(p,BZ,sd*20),UP,r+.6),E),cr=s0/r*.5+i,ha=add(add(ax,BX,Math.cos(cr)*1.6),UP,Math.sin(cr)*1.6),hb=add(add(ax,BX,-Math.cos(cr)*1.6),UP,-Math.sin(cr)*1.6),see=ss(26,12,Math.abs(s-s0-4)),hgt=r*1.25+3.4;
   figs.push({p:P,up:UP,fwd:mul(BZ,-sd),h:hgt,lean:mul(BX,Math.sin(cr)*.5),look:nrm(mixv(nrm(add(mul(BZ,-sd),UP,-.35)),nrm(mul(add(P,UP,hgt*.88),-1)),see)),tilt:.12*sd*see,col:(i+(sd>0?1:0))%3,armL:[...ha,1],armR:[...hb,1],grip:1})}});
 // sorters along the belt
 for(let i=0;i<34;i++){const s=8+i*13.5+H(i)*5,sd=i%2?1:-1;if(PRESS.some(x=>Math.abs(x-s)<9))continue;const P=sub(add(add(beltW(s),BZ,sd*19),UP,-1.7),E),h=6.2+H(i*3)*.9,see=ss(24,10,len(P))*(H(i*7)>.3?1:0),w=click(Q4(b)+i*.5,.6)%1,t=sub(add(add(add(beltW(s),BZ,sd*(16.4-w)),UP,1.7+.8*Math.sin(w*Math.PI)),BX,.6),E),t2=add(t,BX,-1.3);
  figs.push({p:P,up:UP,fwd:mul(BZ,-sd),h,lean:mul(BZ,-sd*1.5),look:nrm(mixv(nrm(add(mul(BZ,-sd),UP,-.9)),nrm(mul(add(P,UP,h*.88),-1)),see)),tilt:.1*sd,col:(i*5)%3,armL:[...t,1],armR:[...t2,1],grip:.7})}
 // pages that fell here before us
 if(b<78)for(let i=0;i<170;i++){const a=H(i*1.7)*TAU,r=4.5+Math.pow(H(i*2.9),1.6)*(i<90?34:230),x=Math.cos(a)*r,z=Math.sin(a)*r;if(b>67&&x>-2&&Math.abs(z)<17.5&&x<560)continue;const y=.10+.5*H(i*4.1),t=H(i*5.3)*TAU,X=nrm([Math.cos(t),(H(i*7.7)-.5)*.5,Math.sin(t)]),Y=nrm(cross([.12*(H(i*3.3)-.5),1,.1],X)),k=r>40?2.2:1,m=add(add(add(LAP(),BX,x),BZ,z),UP,y+(Math.sin(x*.021)*Math.cos(z*.017+1)*2.2+Math.sin(x*.07+z*.05)*.5)*ss(14,90,r));PG(sub(m,E),X,3.2*k,Y,2*k,(H(i*6.1)-.5)*1.3,LAY[i%48],i%4?-1:6,.10,.9,(H(i*8.3)-.3)*.6,0)}
 // the ring that finds the fallen page
 const L=LAP();if(b<69.2)for(let i=0;i<9;i++){const a=(i+.5)/9*TAU+.1,out=[Math.cos(a),0,Math.sin(a)],arr=ss(63.2+i*.10,64.7+i*.10,b),go=ss(67.7,69,b),P=sub(add(add(add(L,out,mix(9,3.7,arr)+go*5),UP,-.4),cross(UP,out),i==8?4.6*ss(67.2,68.1,b):0),E),h=5.7+H(i*3.3)*.8,bow=ss(64.6+i*.05,65.5+i*.05,b)*(1-go),re=ss(66.5+i*.03,67.3,b)*(1-go),upE=bump(b,66.3,.42);
   const t=sub(add(add(L,out,mix(2.2,1.95,re)),UP,mix(1.4,.30,re)),E),sde=cross(UP,out),fs=i==0?1:i==4?-1:0,fh=fs?ss(66.55,66.95,b)*(1-ss(67.8,68.1,b)):0,hd=k=>{const q=add(t,sde,.4*k);if(!fh)return q;const an=FLAP(b,fs);return mixv(q,[fs*(1.35+Math.cos(an)*2.5),Math.sin(an)*2.5-1.02,-.5+.7*k],fh)};figs.push({p:P,up:UP,fwd:mul(out,-1),h,lean:mul(out,-(1.0+.9*bow+.7*re)),look:nrm(mixv(nrm(mul(add(P,UP,h*.8),-1)),nrm(add([0,.9,-.55],out,-.2)),upE*.95)),tilt:.12*Math.sin(i*4),col:i%3,armL:i%2==0||re>0?[...hd(-1),Math.max(re,i%4==0?bow*.6:0)]:null,armR:re>0?[...hd(1),re]:null,grip:.6})}
 // folded like a shirt: two flaps carrying our own room are pushed up and over, and it is dark
 if(b>66.5&&b<69.3)for(const sd of[1,-1]){const an=FLAP(b,sd);PG([sd*1.3,-1.02,-.5],[sd*Math.cos(an),Math.sin(an),0],3.0,[0,0,sd>0?1:-1],4.6,-.3,0,0,.16,1,0,0)}
 pageP.use().tex('prints',prints).f('mir',1).f('gut',0);pageM.draw();rolP.use().tex('prints',prints);rolM.draw();figs.draw()}
// the giant book behind her: its page turns with the small one in her lap. 0 = lying on the right, 1 = lying on the left
const SWEEP=curve([[104.4,0],[104.7,.13],[104.95,.20],[105.2,.25],[105.45,.288],[105.7,.325],[106,.375],[106.3,.43],[106.7,.50],[107.1,.60],[107.5,.77],[107.95,1]]);
function skyDraw(b,tn,asp){const{r,u,b:bk}=AX,big=ss(99,101,b)*(1-ss(108.5,110,b)),P=big>0?skyP.book:skyP;gl.disable(gl.DEPTH_TEST);
 P.use().v4('ray0',-bk[0],-bk[1],-bk[2],0).v4('rayx',r[0]*tn*asp,r[1]*tn*asp,r[2]*tn*asp,0).v4('rayy',u[0]*tn,u[1]*tn,u[2]*tn,0).v4('sk',1,5.5,0,.16*ss(9,14,b));
 // the eye over the open pages: they stand 1100 face units behind her, 1250 to the page unit. Prints: 9 the room, 4 the same with the chair turned
 if(big>0)P.tex('prints',prints).v4('ey',E[0]/1.25e6,(E[1]+60000)/1.25e6,(E[2]+1.1e6)/1.25e6,big).v4('tu',SWEEP(b),9,9,4);
 gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)}
// ----- the room, first and last
const ROOMF=curve([[0,0],[4.6,0],[5.6,.35],[6.6,.985],[7,1],[8,1]]),PAPR=curve([[0,0],[3.6,0],[4.6,.12],[6.4,.42],[8,.42]]),BODP=curve([[0,0],[4.8,0],[6.6,1],[8,1]]);
const TICK=()=>MAP?tOf(6.3233):12;                            // the second hand stops at 34 here, on the way out, and starts from there on the way back
function roomDraw(b,t){roomM(M1,SEAT(),E,MIR);
 if(!MIR)room.draw({M:M1,flat:ROOMF(b),stripe:b<1.9?0:Math.min(9,click(MAP?(Q4(b)-Math.round(Q4(1.9)))*gear(1.9,4.2,1):(b-1.9)*4,.5)),paper:PAPR(b),body:BODP(b),clock:((34-Math.max(0,Math.ceil(TICK()-t)))%60+60)%60,sway:Math.sin(t*.9)*.010,lamp:LEVEL(t)*(1-.05*bump(b,2.0,.05)),day:0,turn:sss(2.95,3.7,b),blink:0,chair:0});
 else{const u=t-tOf(116);room.draw({M:M1,flat:1-ss(115.95,118.2,b),stripe:9,paper:.42*(1-ss(116.2,119.2,b)),body:mix(1,.34,ss(117,120.8,b)),clock:((34-Math.floor(Math.max(0,u)))%60+60)%60,sway:Math.sin(t*.9)*.010,lamp:LEVEL(t),day:0,turn:1-sss(127.15,127.95,b),blink:sss(124.42,124.58,b)*(1-sss(124.80,125.02,b)),chair:1})}}
// ----- one frame
function scene(b,t,W,Hh){B_=b;MIR=b>=108.9;camAt(t,CAM);E=[CAM[0],CAM[1],CAM[2]];EL=MIR?mirW(E):E;const q=[CAM[3],CAM[4],CAM[5],CAM[6]],tn=CAM[7],asp=W/Hh,o=LIDO(b),LV=LEVEL(t),K=KEYS(b)*LV;AX=qAxes(q);headSet(b);UPW=ss(33.1,33.9,b)*(1-ss(35.4,36.1,b));
 // under the falling lid the key light goes out
 const blk=b>32&&b<37,lidY=blk?face.lidUpper(-(EL[0]/1000)-8.4,o)*1000:0,shade=blk?mix(1,.16,ss(-150,260,EL[1]-lidY)):1,kd=nrm([-.55,.5,.65]),am=mix(.35,1,ss(0,.6,K)),rm=RIMS(b);
 const lp=b<60||MIR?rel(add(homeC(),nrm(add(HN,HA,.2)),6)):[0,0,0],lpK=b>7&&b<49||b>111?.75*LV*ss(7,11,b)*(1-ss(114.8,115.7,b)):0;
 const P=(n,f,fd,near=true)=>{frame.fog.set([.030,.006,.010,fd]);frame.key.set([kd[0],kd[1],kd[2],K*(near?shade:b<49?mix(.10,.40,o):1)]);frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.12*am,.042*am,.052*am,1]);const rf=near||b>49?rm:rm*mix(.12,.75,o);frame.rim.set([.5*rf,.05*rf,.07*rf,GLNT(b)]);const fl=b>87&&b<95.5?1.05*ss(87.6,89.4,b)*(1-ss(91.6,93,b)*.62)*(1-ss(94.4,95.4,b)):0;frame.lampC.set([1,fl?.55:.62,fl?.36:.28,fl?mix(7800,5200,ss(91.4,92.4,b)):7]);frame.mode.set([1,Hh/(2*tn),0,0]);frame.res.set([W,Hh,asp,t]);
  if(fl)frame.lamp.set([(AX.u[0]*.9-AX.r[0]*1.2+AX.b[0]*.5)*1000,(AX.u[1]*.9-AX.r[1]*1.2+AX.b[1]*.5)*1000,(AX.u[2]*.9-AX.r[2]*1.2+AX.b[2]*.5)*1000,fl]);else frame.lamp.set([lp[0],lp[1],lp[2],near?lpK:0]);mPV(frame.PV,q,tn,asp,n,f);frame.push();gl.clear(gl.DEPTH_BUFFER_BIT)};
 // relight without clearing: her skin can stay dark while her eyes are lit
 const relight=(k,r=1)=>{frame.key[3]=K*k;const a=mix(.35,1,ss(0,.6,K*k));frame.amb.set([.12*a*r,.042*a*r,.052*a*r,1]);frame.rim.set([.5*rm*r,.05*rm*r,.07*rm*r,GLNT(b)]);frame.push()},absKey=(k,r)=>{const s=frame.key[3];relight(1,r);frame.key[3]=k;frame.push()};
 const roomP=clear=>{roomLight(b<60?0:.8*ss(116,117,b)*(1-ss(117.6,120.5,b)));frame.res.set([W,Hh,asp,t]);frame.mode.set([1,Hh/(2*tn),0,0]);mPV(frame.PV,q,tn,asp,.035,60);frame.push();gl.clear(gl.DEPTH_BUFFER_BIT);roomDraw(b,t)};
 const roomy=b<7.25||b>=115.9;if(roomy&&(b<5.6||b>118.3)){roomP(true);return}
 P(1,10,1e-6);skyDraw(b,tn,asp);
 if(b<49){P(30,3e5,FOGF(b),false);headDraw(b,{reveal:mix(.1,.45,o),o2:1});lidWall(-1,o);figs.begin();lashes(-1,o,1);figs.draw();P(.035,9000,FOGN(b));inner(b)}
 else if(b<61){const hk=mix(1,.02,ss(55.95,56.06,b)),hr=mix(1,1.9,ss(55.95,56.06,b)),ek=Math.max(K*(1-ss(58,59,b)*.5),.78*ss(55,55.9,b)*(1-ss(59.6,60.8,b)*.6));P(NEARN(b),8e5,FOGN(b));if(b<52.4)inner(b);else{absKey(ek,1);irisFar(-1,b,1)}absKey(ek,1);irisFar(1,b,1);if(b>57.5){relight(1,1);body(b,{ruff:1})}relight(mix(hk,.10,ss(58.2,59.4,b)),hr);headDraw(b,{reveal:0,o2:o});for(const s of[-1,1]){lidWall(s,o);figs.begin();lashes(s,o,s<0);figs.draw()}}
 else if(b<62.4){P(NEARN(b),9e5,FOGN(b));body(b,{})}
 else if(b<77.3){P(60,9e5,FOGF(b),false);if(b<69){headDraw(b,{reveal:.55});irisFar(-1,b,1);irisFar(1,b,1)}body(b,{rib:b>74,head:b<69});P(.045,7000,FOGN(b));press(b)}
 else if(b<111.3){P(NEARN(b),9e5,FOGN(b));const wh=b>84.6;if(b<78.6)press(b);body(b,{rib:b<90,head:wh});if(wh){headDraw(b,{lips:LIPS(b)});if(o>.01)for(const s of[-1,1]){if(MIR&&s>0&&b>110)inner(b);else irisFar(s,b,1);lidWall(s,o)}if(b>88){figs.begin();for(const s of[-1,1])lashes(s,o,0);if(b>97.5&&b<109.5)pilgrims(b);figs.draw()}}}
 else{P(60,9e5,FOGF(b),false);if(b<115.9){headDraw(b,{});lidWall(1,o);figs.begin();lashes(1,o,0);figs.draw()}P(.035,9000,FOGN(b));inner(b)}
 if(roomy){roomP(false);return}
 // what is left of us
 const S=SELF(b);if(S[0]<-3)return;camAt(t-.06,CB);camAt(t+.06,CC_);const a=CB,c=CC_,w0=(a[6]*c[3]-a[3]*c[6]-a[4]*c[5]+a[5]*c[4])*16.7,w1=(a[6]*c[4]-a[4]*c[6]-a[5]*c[3]+a[3]*c[5])*16.7,w2=(a[6]*c[5]-a[5]*c[6]-a[3]*c[4]+a[4]*c[3])*16.7;
 camAt(t-.12,CC_);const v1=Math.hypot(CAM[0]-CC_[0],CAM[1]-CC_[1],CAM[2]-CC_[2]);camAt(t+.12,CC_);const v2=Math.hypot(CAM[0]-CC_[0],CAM[1]-CC_[1],CAM[2]-CC_[2]),ru=cl(Math.log((v2+.02)/(v1+.02))*1.2,-1,1);
 P(.03,20,0);const s0=BELTS(b);let A=0,B=6,z=mix(1.2,-.2,ss(45,63,b));if(b>66){const k0=plate(s0+.35),k=plate(s0+2.35);A=PLAY[k0];B=PLAY[k];z=k!=k0?(PRESS[k0]-s0-.35)/2:1.2}
 R3.set(AX.r,0);R3.set(AX.u,3);R3.set(AX.b,6);selfP.use().tex('prints',prints).v4('pos',.42*ss(24,45,b)*(b<100?1:-1.4),S[0],S[1],S[2]).v4('flex',cl(w1*.16+w2*.2,-.5,.5),cl(-w0*.22+ru*.2,-.6,.6),.012+.05*Math.abs(ru)+.02*Math.min(1,Math.abs(w1)),1).v4('ink_',A,B,z,0).f('glow',.12);gl.uniformMatrix3fv(selfP.u.R,false,R3);selfM.draw()}
