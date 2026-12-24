// ---------- what is where at bar b. Everything below is a function of the song's position and nothing else
const bump=(b,c,w)=>Math.exp(-Math.pow((b-c)/w,2));
// a great dark passes over the plain while they all look up: 1 full light
const PASSING=curve([[33.1,1],[34.0,.12],[34.4,.10],[35.4,1]]);
const KEYS=curve([[6,0],[7.2,.20],[8.6,.45],[10,.72],[12,.95],[24,1.05],[33.3,1.05],[34,.8],[35.8,1.0],[40,1.1],[50,1.1],[60,.9],[62.6,1.05],[66.6,1.0],[67.5,.80],[67.95,.05],[68.3,.10],[69.4,1.05],[84,1.05],[88,1.1],[106,1.1],[110,1.0],[114.6,.95],[115.7,.20],[116,.20]]);
const GLNT=curve([[6,.7],[24,1],[64,1.5],[68,1],[100,1.1],[107,1.25],[112,1],[116,.8]]);     // how brightly the home rooms burn
const RIMS=curve([[6,.4],[12,1],[61.5,1],[69,.95],[70,.42],[75.2,.42],[76.6,1],[114.6,1],[115.7,.45],[120,.45]]);
// fog density per unit on the plain, over the press and the belt; in the far pass; near plane when one pass covers everything
const FOGN=lcurve([[6,.05],[8,.035],[12,.03],[16,.018],[20,.011],[24,.0058],[27.4,.0042],[30.5,.0065],[34,.0050],[37,.008],[40,.020],[43.4,.014],[45,.0036],[47,.0017],[49,.00075],[51,.00050],[62,.0010],[64.05,.0030],[65,.0085],[69,.0085],[76,.0070],[77.3,.0006],[78.4,.00010],[80,2.2e-5],[82,8e-6],[88,5e-6],[104,7e-4],[106.3,5e-4],[107.6,1.6e-4],[109,9e-5],[111,1.2e-4],[111.3,3.5e-4],[112.4,.0028],[113.3,.012],[115,.02]]);
const FOGH=lcurve([[68,.0011],[75.5,.0011],[77.2,.0022]]);                                    // the hangings of the press hall
const NEARN=lcurve([[59.6,1.5],[62.4,1.5],[63.6,.7],[64.3,.25],[64.6,.05],[77.3,1.2],[78.4,14],[80,60],[84,110],[86,300],[87.4,300]]);
const NIGHT=curve([[9,0],[14,.16],[45,.16],[51,.42],[63,.42],[68,.16],[85,.16],[88,.05],[106,.05],[108,.16]]); // how much wallpaper there is in the dark
const HFOG=lcurve([[86,.0015],[88.5,.0018],[92,.0027]]);                                    // the hall of props clears as we come to it
const EXPO=curve([[0,1],[6,1],[9,1.12],[12,1.22],[106,1.22],[108,1.28],[113,1.15],[115.6,1],[120,1]]);
const PRNT=curve([[0,0],[3.8,0],[7,.30],[8.5,.6],[12,1],[113,1],[115.8,.7],[118.5,.18],[131,.18]]);       // how much the image itself is a print
// the viewer's own page: height below the eye, near edge, tilt
const SELF=curve([[11.3,-3.2,-.1,0],[12.3,-1.02,.45,-.16],[14,-.98,.45,-.15],[16.6,-1.22,.45,-.10],[24,-1.30,.45,-.08],[31,-1.22,.45,-.10],[32.4,-.92,.45,-.16],[36,-.95,.45,-.16],[39,-1.10,.45,-.12],[40.4,-.98,.45,-.16],[44,-1.0,.45,-.15],[46,-1.2,.45,-.1],[50.5,-1.3,.45,-.08],[52.6,-3.2,.3,0],[60.6,-3.2,.3,0],[61.8,-1.0,.45,-.16],[63.2,-.95,.45,-.18],[64.4,-1.8,.45,0],[65,-3.2,.3,0],[68.3,-3.2,.3,0],[69.2,-.96,.45,-.13],[76,-.96,.45,-.13],[79,-.94,.45,-.13],[84,-.90,.45,-.13],[85.6,-1.0,.45,-.12],[88.4,-3.2,.3,0],[108.8,-3.2,.3,0],[110.4,-1.25,.45,-.1],[112.6,-1.02,.45,-.14],[114,-1.25,.4,-.06],[114.9,-3.2,.3,0]]);
// ----- shared frame state
const CAM=new Float64Array(8),CB=new Float64Array(8),CC_=new Float64Array(8),R3=new Float32Array(9);let E=[0,0,0],EL=[0,0,0],MIR=false,B_=0,AX=null;
const M1=m4(),M2=m4(),M4=m4(),M6=m4();
const rel=p=>MIR?[-p[0]-E[0],p[1]-E[1],p[2]-E[2]]:[p[0]-E[0],p[1]-E[1],p[2]-E[2]];
const dirw=d=>MIR?[-d[0],d[1],d[2]]:d;
// ----- which place we are drawing in. Every world is drawn in its own coordinates: E and AX become the camera's position and axes there
let EW=[0,0,0],AXW=null,TN=.6,ASP=1.78,ZN=1,ZF=10;             // the camera in space; tan of half its angle, picture shape, near and far plane
// F: a place, or null for space itself. flip: that place seen in the mirror
const enter=(F,flip)=>{if(!F){E=EW;AX=AXW}else{const m=flip?mirW:v=>v;E=inP(F,m(EW));AX={r:inD(F,m(AXW.r)),u:inD(F,m(AXW.u)),b:inD(F,m(AXW.b))}}const s=F?F.s:1;pvAxes(frame.PV,AX,TN,ASP,ZN/s,ZF/s)};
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
// ----- places
const plainM=(o,side)=>mBasis(o,[side<0?1:-1,0,0],[0,1,0],[0,0,1],sub(irisC(side),E));      // the coordinates of either plain; the second is the mirror image
function plainFar(side,b){const M=plainM(M1,side);rowP.use().m4('M',M).v4('turn',steps(b),0,0,0).v2('near',0,.001);rowM.draw(rowM.count);aisP.use().m4('M',M);aisM.draw(aisM.count);
 discP.use().m4('M',M).v2('rr',615,2010).f('z',-3).f('show',1);discM.draw();boxP.use().m4('M',M);boxM.draw(boxM.max);shaftP.use().m4('M',M);shaftM.draw()}
let NEARR=100;                                              // how far whole books are drawn before they become rollers
const CRR=lcurve([[24,95],[33,170],[44,150],[46,300],[48.2,430],[49.3,330],[50,120],[50.4,40]]);
function inner(b){ // standing in it
 const s=MIR?1:-1,M=plainM(M1,s),hc=homeC();mBasis(M2,[MIR?-1:1,0,0],[0,1,0],[0,0,1],rel(hc));const c=sub(EL,irisC(-1)),alt=c[2],R=NEARR,T=steps(b);
 pageM.n=0;figs.begin();homeBook(b,b<7.25||b>115.9?1:0);nearBooks(b,R);if(b>20&&b<52.5)crowd(b,CRR(b));if(MIR&&b>111.4&&b<115.6)crowd(b,130);if(MIR)guides(b);else keeper(b);
 bookP.use().m4('M',M2).v4('turn',T,b>40&&b<44?.55:.35,.16,0).tex('prints',prints).f('gut',1);if(book0.n)book0.draw();if(book1.n)book1.draw();
 pageP.use().tex('prints',prints).f('mir',MIR?-1:1).f('gut',ss(7.25,8.4,b)*(1-ss(114.6,115.8,b)));pageM.draw();rollM.draw();
 axM.n=0;const ar=Math.hypot(c[0],c[1]);if(alt<60&&alt>-20&&ar<RL-70&&ar>RP+70){const r=ar;let gc=(Math.atan2(c[1],c[0])-PHI0)/GP;gc-=GROUPS*Math.floor(gc/GROUPS+.5);gc=Math.round(gc);for(let g=-1;g<=1;g++)for(let i=0;i<ROWS;i++){const D=axM.data,o=axM.n++*4;D[o]=rowPhi(gc+g,i);D[o+1]=r;D[o+2]=70;D[o+3]=i}axP.use().m4('M',M);axM.draw()}
 rowP.use().m4('M',M).v4('turn',T,0,0,0).v2('near',alt<R?R*(alt>40?.55:.86):0,alt<R?R:.001);rowM.draw(rowM.count);
 // under every spindle another, turning against it, and another under that
 if(alt<220)for(let k=1;k<3;k++){M6.set(M);for(let c=0;c<3;c++)M6[12+c]-=M[8+c]*10.8*k;rowP.m4('M',M6).v4('turn',k%2?-T:T,k>1?.86:.62,0,0).v2('near',0,.001);rowM.draw(rowM.count)}
 aisP.use().m4('M',M);aisM.draw(aisM.count);discP.use().m4('M',M).v2('rr',615,2010).f('z',mix(-24,-3,ss(120,400,alt))).f('show',mix(.05,1,ss(60,900,alt)));discM.draw();
 boxP.use().m4('M',M);boxM.draw(boxM.max);shaftP.use().m4('M',M);shaftM.draw();figs.draw()}
// they see us back to our place
function guides(b){const s=SEAT(),on=ss(112.6,114,b)*(1-ss(115.0,115.6,b));for(let i=0;i<4;i++){const sd=i%2?1:-1,hi=i>>1,base=add(add(add(s.c,s.e,sd*(2.5+hi*.9)),HA,hi?1.6:-1.4),s.N,-1.4),up=nrm(add(s.N,HA,hi?.25:-.2)),P=rel(base),toV=nrm(mul(add(P,dirw(up),4.4),-1)),tg=add(add(add(s.c,s.e,sd*1.5),HA,hi?.45:-.45),s.N,mix(1.6,.10,ss(113.6,115.1,b))),T=[...rel(tg),on],T2=[T[0],T[1],T[2],on*.6];
  figs.push({p:P,up:dirw(up),fwd:dirw(mul(s.e,-sd)),h:5.2,lean:dirw(mul(s.e,-sd*1.2*on)),look:nrm(mixv(dirw(nrm(sub(tg,add(base,up,4.6)))),toV,ss(114.2,114.9,b))),tilt:.1*sd,col:i==1?2:i==2?1:0,armL:(sd>0)!=MIR?T:T2,armR:(sd>0)!=MIR?T2:T,grip:.7})}}
// the hangings of the press hall. They go up like a theatre curtain when the belt leaves
const curtains=b=>{mBasis(M4,[1,0,0],[0,1,0],[0,0,1],add(mul(E,-1),[0,1150*sss(75.7,77.2,b),0]));for(let c=0;c<3;c++){M4[c]=BX[c];M4[8+c]=BZ[c]}clothP.use().m4('M',M4).v4('look',.22,1.05,.7,.45);curtM.draw()};
// the belt as ribbons
const ribbons=b=>{mBasis(M4,BX,[0,1,0],BZ,mul(E,-1));ribP.use().tex('prints',prints).m4('M',M4).v4('tm',b,RIB.run(b),RIB.taut(b),RIB.fog(b)).f('at',BELTS(b));ribM.draw()};
// ----- the press: pages on a belt, one roller for each thing you thought was yours
const PLAY=[6,7,8,9,0],ROLR=[7,8,9.4,12],plate=s=>{let i=0;for(const p of PRESS)if(s>p)i++;return i};
const roll_=(p,r,hl,ro,pr)=>{const D=rolM.data,o=rolM.n++*12;D[o]=p[0]-E[0];D[o+1]=p[1]-E[1];D[o+2]=p[2]-E[2];D[o+3]=r;D[o+4]=BZ[0];D[o+5]=BZ[1];D[o+6]=BZ[2];D[o+7]=hl;D[o+8]=ro;D[o+9]=pr;D[o+10]=0;D[o+11]=0},UP=[0,1,0];
const FLAP=(b,sd)=>{const c=sd>0?2.08:2.2;return b<68?c*(sd>0?sss(66.7,67.32,b):sss(67.05,67.78,b)):mix(c,-1.55,sss(68.3,69.05,b))}; // angle of a flap, hinged beside us
function press(b){const s0=BELTS(b);pageM.n=0;figs.begin();rolM.n=0;
 mBasis(M4,BX,UP,BZ,mul(E,-1));gndP.use().m4('M',M4).v3('show',[1-ss(77.8,78.5,b),1,mix(2.1,1,ss(63.6,65,b))]);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gndM.draw();gl.disable(gl.BLEND);
 for(let l=-4;l<=4;l++)for(let i=-14;i<78;i++){const s=s0+.35+i*2.35+(l?H(l*3)*.4:0);if(l==0&&i==0||s<-30||s>1400)continue;PG(sub(add(beltW(s),BZ,l*3.75-1.6),E),BZ,3.2,beltT(s),2.0,Math.sin(s*3.1+l)*.05,PLAY[plate(s)],-1,.16,1,0,0)}
 // the bed under the prints, so nothing shows between them
 if(b>67.7)for(let i=-14;i<78;i++){const s=s0+.35+i*2.35;if(s<-30||s>1400)continue;PG(sub(add(add(beltW(s),BZ,-17.4),UP,-.11),E),BZ,34.8,beltT(s),2.6,0,11,11,0,.3,0,0,0)}
 PRESS.forEach((s,i)=>{const p=beltW(s),r=ROLR[i];roll_(add(p,UP,r+.62),r,19,s0/(TAU*r),PLAY[i+1]);roll_(add(p,UP,-r-.4),r,19,-s0/(TAU*r),7);
  for(const sd of[-1,1]){const P=sub(add(add(p,BZ,sd*22.5),UP,-1.6),E),ax=sub(add(add(p,BZ,sd*20),UP,r+.6),E),cr=s0/r*.5+i,ha=add(add(ax,BX,Math.cos(cr)*1.6),UP,Math.sin(cr)*1.6),hb=add(add(ax,BX,-Math.cos(cr)*1.6),UP,-Math.sin(cr)*1.6),see=ss(26,12,Math.abs(s-s0-4)),hgt=r*1.25+3.4;
   figs.push({p:P,up:UP,fwd:mul(BZ,-sd),h:hgt,lean:mul(BX,Math.sin(cr)*.5),look:nrm(mixv(nrm(add(mul(BZ,-sd),UP,-.35)),nrm(mul(add(P,UP,hgt*.88),-1)),see)),tilt:.12*sd*see,col:(i+(sd>0?1:0))%3,armL:[...ha,1],armR:[...hb,1],grip:1})}});
 // sorters along the belt
 for(let i=0;i<34;i++){const s=8+i*13.5+H(i)*5,sd=i%2?1:-1;if(PRESS.some(x=>Math.abs(x-s)<9))continue;const P=sub(add(add(beltW(s),BZ,sd*19),UP,-1.7),E),h=6.2+H(i*3)*.9,see=ss(24,10,len(P))*(H(i*7)>.3?1:0),w=click(Q4(b)+i*.5,.6)%1,t=sub(add(add(add(beltW(s),BZ,sd*(16.4-w)),UP,1.7+.8*Math.sin(w*Math.PI)),BX,.6),E),t2=add(t,BX,-1.3);
  figs.push({p:P,up:UP,fwd:mul(BZ,-sd),h,lean:mul(BZ,-sd*1.5),look:nrm(mixv(nrm(add(mul(BZ,-sd),UP,-.9)),nrm(mul(add(P,UP,h*.88),-1)),see)),tilt:.1*sd,col:(i*5)%3,armL:[...t,1],armR:[...t2,1],grip:.7})}
 // pages that fell here before us
 if(b<78)for(let i=0;i<170;i++){const a=H(i*1.7)*TAU,r=4.5+Math.pow(H(i*2.9),1.6)*(i<90?34:230),x=Math.cos(a)*r,z=Math.sin(a)*r;if(b>67&&x>-2&&Math.abs(z)<17.5&&x<560)continue;const y=.10+.5*H(i*4.1),t=H(i*5.3)*TAU,X=nrm([Math.cos(t),(H(i*7.7)-.5)*.5,Math.sin(t)]),Y=nrm(cross([.12*(H(i*3.3)-.5),1,.1],X)),k=r>40?2.2:1,m=add(add(mul(BX,x),BZ,z),UP,y+(Math.sin(x*.021)*Math.cos(z*.017+1)*2.2+Math.sin(x*.07+z*.05)*.5)*ss(14,90,r));PG(sub(m,E),X,3.2*k,Y,2*k,(H(i*6.1)-.5)*1.3,LAY[i%48],i%4?-1:6,.10,.9,(H(i*8.3)-.3)*.6,0)}
 // the ring that finds the fallen page
 const L=[0,0,0];if(b<69.2)for(let i=0;i<9;i++){const a=(i+.5)/9*TAU+.1,out=[Math.cos(a),0,Math.sin(a)],arr=ss(63.2+i*.10,64.7+i*.10,b),go=ss(67.7,69,b),P=sub(add(add(add(L,out,mix(9,3.7,arr)+go*5),UP,-.4),cross(UP,out),i==8?4.6*ss(67.2,68.1,b):0),E),h=5.7+H(i*3.3)*.8,bow=ss(64.6+i*.05,65.5+i*.05,b)*(1-go),re=ss(66.5+i*.03,67.3,b)*(1-go),upE=bump(b,66.3,.42);
   const t=sub(add(add(L,out,mix(2.2,1.95,re)),UP,mix(1.4,.30,re)),E),sde=cross(UP,out),fs=i==0?1:i==4?-1:0,fh=fs?ss(66.55,66.95,b)*(1-ss(67.8,68.1,b)):0,hd=k=>{const q=add(t,sde,.4*k);if(!fh)return q;const an=FLAP(b,fs);return mixv(q,[fs*(1.35+Math.cos(an)*2.5),Math.sin(an)*2.5-1.02,-.5+.7*k],fh)};figs.push({p:P,up:UP,fwd:mul(out,-1),h,lean:mul(out,-(1.0+.9*bow+.7*re)),look:nrm(mixv(nrm(mul(add(P,UP,h*.8),-1)),nrm(add([0,.9,-.55],out,-.2)),upE*.95)),tilt:.12*Math.sin(i*4),col:i%3,armL:i%2==0||re>0?[...hd(-1),Math.max(re,i%4==0?bow*.6:0)]:null,armR:re>0?[...hd(1),re]:null,grip:.6})}
 // folded like a shirt: two flaps carrying our own room are pushed up and over, and it is dark
 if(b>66.5&&b<69.3)for(const sd of[1,-1]){const an=FLAP(b,sd);PG([sd*1.3,-1.02,-.5],[sd*Math.cos(an),Math.sin(an),0],3.0,[0,0,sd>0?1:-1],4.6,-.3,0,0,.16,1,0,0)}
 pageP.use().tex('prints',prints).f('mir',1).f('gut',0);pageM.draw();rolP.use().tex('prints',prints);rolM.draw();figs.draw()}
// the night. Its wallpaper hangs upright for whoever is looking: along the plain's axes at first, then, from inside the gears, along the press's
function skyDraw(b){gl.disable(gl.DEPTH_TEST);const{r,u,b:bk}=AX;skyP.use().v4('ray0',-bk[0],-bk[1],-bk[2],0).v4('rayx',r[0]*TN*ASP,r[1]*TN*ASP,r[2]*TN*ASP,0).v4('rayy',u[0]*TN,u[1]*TN,u[2]*TN,0).v4('sk',1,5.5,0,NIGHT(b));gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)}
// ----- the room, first and last
const ROOMF=curve([[0,0],[4.6,0],[5.6,.35],[6.6,.985],[7,1],[8,1]]),PAPR=curve([[0,0],[3.6,0],[4.6,.12],[6.4,.42],[8,.42]]),BODP=curve([[0,0],[4.8,0],[6.6,1],[8,1]]);
const TICK=()=>MAP?tOf(6.3233):12;                            // the second hand stops at 34 here, on the way out, and starts from there on the way back
function roomDraw(b,t){roomM(M1,SEAT(),E,MIR);
 if(!MIR)room.draw({M:M1,flat:ROOMF(b),stripe:b<1.9?0:Math.min(9,click(MAP?(Q4(b)-Math.round(Q4(1.9)))*gear(1.9,4.2,1):(b-1.9)*4,.5)),paper:PAPR(b),body:BODP(b),clock:((34-Math.max(0,Math.ceil(TICK()-t)))%60+60)%60,sway:Math.sin(t*.9)*.010,lamp:LEVEL(t)*(1-.05*bump(b,2.0,.05)),day:0,turn:sss(2.95,3.7,b),blink:0,chair:0});
 else{const u=t-tOf(116);room.draw({M:M1,flat:1-ss(115.95,118.2,b),stripe:9,paper:.42*(1-ss(116.2,119.2,b)),body:mix(1,.34,ss(117,120.8,b)),clock:((34-Math.floor(Math.max(0,u)))%60+60)%60,sway:Math.sin(t*.9)*.010,lamp:LEVEL(t),day:0,turn:1-sss(127.15,127.95,b),blink:sss(124.42,124.58,b)*(1-sss(124.80,125.02,b)),chair:1})}}
// ----- one frame
// how light the city of arches is without lightning: low before each stroke, and what the stroke woke stays on
const archDim=(b,t)=>b<103?mix(.42,Math.max(.30,.95*struck(t,100)),ss(99.2,99.9,b)):mix(.74,Math.max(.30,.95*struck(t,106)),ss(103.7,105.1,b));
// bars where one world is exchanged for another, and what fills the view there
const OFF_PLAIN=51.2,                                          // the plain is behind us
 FOLDED=68.05,                                                 // two printed flaps cover everything
 GATED=87.3,                                                   // we are through the gate, and it is behind us
 SHUT=98.2,                                                    // the shutter is down and the wall round it fills the picture
 PASSED=108.9;                                                 // over the last roofs
function scene(b,t,W,Hh){B_=b;MIR=b>=108.9;camAt(t,CAM);EW=[CAM[0],CAM[1],CAM[2]];EL=MIR?mirW(EW):EW;const q=[CAM[3],CAM[4],CAM[5],CAM[6]],LV=LEVEL(t),K=KEYS(b)*LV;TN=CAM[7];ASP=W/Hh;AXW=qAxes(q);enter(null);UPW=ss(33.1,33.9,b)*(1-ss(35.4,36.1,b));
 const shade=b>32&&b<37?PASSING(b):1,am=mix(.35,1,ss(0,.6,K)),rm=RIMS(b),lampOn=b<49||MIR,lpK=b>7&&b<49||b>111?.75*LV*ss(7,11,b)*(1-ss(114.8,115.7,b)):0,cw=Q4(b)*gear(48,60,1),hw=Q4(b)*gear(86,96,1);
 const lens=(n,f,clear=true)=>{ZN=n;ZF=f;frame.res.set([W,Hh,ASP,t]);frame.mode.set([1,Hh/(2*TN),0,0]);if(clear)gl.clear(gl.DEPTH_BUFFER_BIT)};
 // the film's common light, in the place we are in
 const common=fd=>{frame.fog.set([.030,.006,.010,fd]);frame.key.set([-.5571,.5064,.6583,K*shade]);frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.12*am,.042*am,.052*am,1]);frame.rim.set([.5*rm,.05*rm,.07*rm,GLNT(b)]);frame.lampC.set([1,.62,.28,7]);const p=lampOn?rel(add(homeC(),nrm(add(HN,HA,.2)),6)):[0,0,0];frame.lamp.set([p[0],p[1],p[2],lampOn?lpK:0])};
 const at=(F,n,f,fd,clear=true)=>{lens(n,f,clear);enter(F);common(fd);frame.push()};
 const cityAt=(n,f,clear=true)=>{lens(n,f,clear);enter(CITYF);const k=strike(t);CITY.light(LV,k);frame.fog[3]*=mix(.42,1,ss(57.6,61,b))*mix(1,1.25,ss(50.3,52,b)*(1-ss(57.6,60,b)));frame.push();if(k>0)CITY.haze(k,AX,TN,ASP);CITY.city(E,cw,k,struck(t,56))};
 const skylineAt=flip=>{flip?lens(40,2e4):lens(20,9000);enter(PLAINF,flip);CITY.light(LV);frame.key[3]*=shade;frame.fog[3]=flip?1.6e-4:mix(.00095,3.2e-4,ss(46.5,49,b)*(1-ss(50.2,51.1,b)));frame.push();CITY.skyline(E,cw)};
 // what stands on the second plain, in the same depth as the plain
 const yardAt=()=>{enter(PLAINF,true);CITY.light(LV);frame.fog[3]=Math.min(4e-4,FOGN(b)*1.2);frame.push();CITY.yard(E,cw)};
 const roomP=()=>{enter(null);roomLight(b<60?0:.8*ss(116,117,b)*(1-ss(117.6,120.5,b)));lens(.035,60);enter(null);frame.push();roomDraw(b,t)};
 const roomy=b<7.25||b>=115.9;if(roomy&&(b<5.6||b>118.3)){roomP();return}
 lens(1,10);enter(b<42?null:LATE?ARCHF:PRESSF);common(1e-6);frame.push();skyDraw(b);
 if(b<OFF_PLAIN){if(b<52)skylineAt(false);if(b>20)cityAt(20,12000,false);at(null,.035,9000,FOGN(b));inner(b)}
 else if(b<FOLDED){if(b<52.4)skylineAt(false);if(b<60)cityAt(1.5,6000);
  // near the floor the press needs the finest depth, so the city is laid down first
  else{const low=b>65.15;cityAt(low?3:NEARN(b),6000);at(PRESSF,low?.045:NEARN(b),6000,FOGN(b),low);press(b)}}
 else if(b<GATED&&!LATE){if(b<77.3){at(PRESSF,60,9000,FOGH(b));curtains(b);at(PRESSF,.045,7000,FOGN(b));press(b)}
  else{if(b>83){lens(300,1.4e5);enter(HALL1);HALL.light(LV,1,HFOG(b));frame.push();HALL.hall(E,hw)}
   at(PRESSF,NEARN(b),2e5,FOGN(b));if(b<78.6)press(b);ribbons(b);enter(BELTF);HALL.light(LV,1,RIB.fog(b)*1.3);frame.fog.set([.013,.006,.008]);frame.push();HALL.gate(E,hw)}}
 else if(b<SHUT){const F=LATE?HALL2:HALL1;lens(.5*F.s,1800*F.s);enter(F);const z=strike(t);HALL.light(LV,1,HFOG(b),z);frame.push();HALL.hall(E,hw,z,Math.max(mix(1,.25,ss(91.2,93.6,b)),.95*struck(t,94)*ss(93,94,b)));if(b>96)HALL.door(E,sss(97.6,98.12,b))}
 else if(b<PASSED){if(b>103){if(b>107.05)skylineAt(true);at(null,40,2e4,FOGN(b),b<=107.05);plainFar(1,b);yardAt()}
  const z=strike(t),first=b<103.4;lens(1,2600);
  const half=(k,F)=>{enter(F);HALL.light(LV,1,.0016,z);frame.push();ARCH.draw(k,E,hw,z,archDim(b,t),b>105)};
  enter(first?ARCHF:ARCH2);HALL.light(LV,1,.0016,z);frame.push();ARCH.haze(first?0:1,E,z,AX,TN,ASP);
  half(0,ARCHF);if(b>101.4)half(1,ARCH2);
  if(b<107.05){enter(HALL2);HALL.light(LV,mix(1,.32,ss(98.3,100.2,b)),mix(.0027,.0006,ss(98.2,99.5,b)));frame.push();HALL.door(E,1)}}
 else if(b<110){skylineAt(true);at(null,40,2e4,FOGN(b),false);plainFar(1,b);yardAt()}
 else{skylineAt(true);at(null,mix(2,.035,ss(111.5,112.3,b)),9000,FOGN(b));inner(b);if(b<114.8)yardAt()}
 if(roomy){roomP();return}
 // what is left of us
 const S=SELF(b);if(S[0]<-3)return;camAt(t-.06,CB);camAt(t+.06,CC_);const a=CB,c=CC_,w0=(a[6]*c[3]-a[3]*c[6]-a[4]*c[5]+a[5]*c[4])*16.7,w1=(a[6]*c[4]-a[4]*c[6]-a[5]*c[3]+a[3]*c[5])*16.7,w2=(a[6]*c[5]-a[5]*c[6]-a[3]*c[4]+a[4]*c[3])*16.7;
 camAt(t-.12,CC_);const v1=Math.hypot(CAM[0]-CC_[0],CAM[1]-CC_[1],CAM[2]-CC_[2]);camAt(t+.12,CC_);const v2=Math.hypot(CAM[0]-CC_[0],CAM[1]-CC_[1],CAM[2]-CC_[2]),ru=cl(Math.log((v2+.02)/(v1+.02))*1.2,-1,1);
 lens(.03,20);enter(null);common(0);frame.lamp[3]=0;frame.push();const s0=BELTS(b);let A=0,B=6,z=mix(1.2,-.2,ss(45,63,b));if(b>66){const k0=plate(s0+.35),k=plate(s0+2.35);A=PLAY[k0];B=PLAY[k];z=k!=k0?(PRESS[k0]-s0-.35)/2:1.2}
 R3.set(AX.r,0);R3.set(AX.u,3);R3.set(AX.b,6);selfP.use().tex('prints',prints).v4('pos',.42*ss(24,45,b)*(b<100?1:-1.4),S[0],S[1],S[2]).v4('flex',cl(w1*.16+w2*.2,-.5,.5),cl(-w0*.22+ru*.2,-.6,.6),.012+.05*Math.abs(ru)+.02*Math.min(1,Math.abs(w1)),1).v4('ink_',A,B,z,0).f('glow',.12);gl.uniformMatrix3fv(selfP.u.R,false,R3);selfM.draw()}
