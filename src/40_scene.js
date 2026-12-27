// ---------- what is where at bar b. Everything below is a function of the song's position and nothing else
const bump=(b,c,w)=>Math.exp(-Math.pow((b-c)/w,2));
// with the act switched off (WITH.again) a great dark passes over the plain as the queue parts: 1 full light.
// With it the light and the fog (KEYS, FOGN) keep one value from 30.9 to 37.5, see RIDE.alike
const PASSING=curve([[33.1,1],[34.0,.12],[34.4,.10],[35.4,1]]);
const KEYS=curve([[6,0],[7.2,.20],[8.6,.45],[10,.72],[12,.95],[24,1.05],[33.3,1.05],[34,.8],[35.8,1.0],[40,1.1],[50,1.1],[60,.9],[62.6,1.05],[66.6,1.0],[67.5,.80],[67.95,.05],[68.3,.10],[69.4,1.15],[84,1.05],[88,1.1],[106,1.1],[110,1.0],[114.6,.95],[115.7,.20],[116,.20]]);
const GLNT=curve([[6,.7],[24,1],[64,1.5],[68,1],[100,1.1],[107,1.25],[112,1],[116,.8]]);     // how brightly the home rooms burn
const RIMS=curve([[6,.4],[12,1],[61.5,1],[69,.95],[70,.42],[75.2,.42],[76.6,1],[114.6,1],[115.7,.45],[120,.45]]);
// fog density per unit on the plain, over the press and the belt; in the far pass; near plane when one pass covers everything
const FOGN=lcurve([[6,.05],[8,.035],[12,.03],[16,.018],[20,.011],[24,.0058],[27.4,.0042],[30.5,.0065],[34,.0050],[37,.0060],[40,.0070],[43.4,.0065],[45,.0036],[47,.0017],[49,.00075],[51,.00050],[62,.0010],[64.05,.0030],[65,.0085],[69,.0085],[76,.0070],[77.3,.0006],[78.4,.00010],[80,2.2e-5],[82,8e-6],[88,5e-6],[104,7e-4],[106.3,5e-4],[107.6,1.6e-4],[109,9e-5],[111,1.2e-4],[111.3,3.5e-4],[112.4,.0028],[113.3,.012],[115,.02]]);
const FOGH=lcurve([[68,.0011],[75.5,.0011],[77.2,.0022]]);                                    // the hangings of the press hall
const NEARN=lcurve([[59.6,1.5],[62.4,1.5],[63.6,.7],[64.3,.25],[64.6,.05],[77.3,1.2],[78.4,14],[80,60],[84,110],[86,300],[87.4,300]]);
const NIGHT=curve([[9,0],[14,.16],[45,.16],[51,.42],[63,.42],[68,.16],[85,.16],[88,.05],[106,.05],[108,.16]]); // how much wallpaper there is in the dark
const HFOG=lcurve([[86,.0015],[88.5,.0016],[92,.0015]]);                                    // the hall of props clears as we come to it
const EXPO=curve([[0,1],[6,1],[9,1.12],[12,1.22],[106,1.22],[108,1.28],[113,1.15],[115.6,1],[120,1]]);
const PRNT=curve([[0,0],[3.8,0],[7,.30],[8.5,.6],[12,1],[113,1],[115.8,.7],[118.5,.18],[131,.18]]);       // how much the image itself is a print
// the viewer's own page: height below the eye, near edge, tilt
const SELF=curve([[11.3,-3.2,-.1,0],[12.3,-1.02,.45,-.16],[14,-.98,.45,-.15],[16.6,-1.22,.45,-.10],[24,-1.30,.45,-.08],[29.6,-1.35,.45,-.10],[31,-3.2,.3,0],[44.0,-3.2,.3,0],[45.2,-1.15,.45,-.1],[47.5,-1.02,.45,-.12],[50.2,-1.25,.45,-.08],[52.2,-3.2,.3,0],[60.6,-3.2,.3,0],[61.8,-1.0,.45,-.16],[63.2,-.95,.45,-.18],[64.4,-1.8,.45,0],[65,-3.2,.3,0],[77.4,-3.2,.3,0],[79,-.94,.45,-.13],[84,-.90,.45,-.13],[85.6,-1.0,.45,-.12],[88.4,-3.2,.3,0],[107.6,-3.2,.3,0],[108.7,-1.25,.45,-.1],[112.6,-1.02,.45,-.14],[114,-1.25,.4,-.06],[114.9,-3.2,.3,0]]);
// ----- shared frame state
const CAM=new Float64Array(8),CB=new Float64Array(8),CC_=new Float64Array(8),R3=new Float32Array(9);let E=[0,0,0],EL=[0,0,0],MIR=false,B_=0,AX=null;
const M1=m4(),M2=m4(),M4=m4(),M5=m4(),M6=m4();
const rel=p=>MIR?[-p[0]-E[0],p[1]-E[1],p[2]-E[2]]:[p[0]-E[0],p[1]-E[1],p[2]-E[2]];
const dirw=d=>MIR?[-d[0],d[1],d[2]]:d;
// ----- which place we are drawing in. Every world is drawn in its own coordinates: E and AX become the camera's position and axes there
let EW=[0,0,0],AXW=null,TN=.6,ASP=1.78,ZN=1,ZF=10;             // the camera in space; tan of half its angle, picture shape, near and far plane
// F: a place, or null for space itself. flip: that place seen in the mirror
const enter=(F,flip)=>{if(!F){E=EW;AX=AXW}else{const m=flip?mirW:v=>v;E=inP(F,m(EW));AX={r:inD(F,m(AXW.r)),u:inD(F,m(AXW.u)),b:inD(F,m(AXW.b))}}flatAgain();const s=F?F.s:1;pvAxes(frame.PV,AX,TN,ASP,ZN/s,ZF/s)};
// ----- the home book
// Start inside the centre print, then pass through successive viewpoints.
const LAY=Array.from({length:48},(_,k)=>k%12===9?9:SHOTS[Math.abs((k+3)%12-6)]);
const finalTurn=b=>b<112?18:Math.max(0,click(MAP?Math.min(18,(Math.round(Q4(115.02))+.08-Q4(b))*Math.min(1,gear(112,115,1))):(115.02-b)*4,.92));
// the small book in the room does the same, every two bars: its page is lifted by the corner, held, and laid down again. Once at each end it goes over
const again=(b,L)=>WITH.again?L.reduce((v,a)=>v+.40*sss(a,a+.28,b)*(1-sss(a+.44,a+.78,b)),0):0;
function homeBook(b,from){const ex=MIR?mix(.30,.25,ss(113,114.6,b)):homeExp(b),T=MIR?finalTurn:homeTurn,t=T(b),t0=T(b-.03),C=homeC(),Y=dirw(HA);let shd=0,sl=0;rollM.n=0;
 for(let k=from;k<HN_;k++){const ru=MIR?(b>113&&t>k&&t<k+1?t-k:-1):rollU(k,b);if(ru>=0){const Ar=homeA(-.5,ex),e=HD(0,Math.sin(Ar),Math.cos(Ar)),s0=mix(1,-ROLLW-.02,ru),F=mix(Math.PI*1.04,-2*Ar,ss(.45,1,ru));shd=-Math.max(.001,s0+ROLLW*.5);if(MAP&&s0+ROLLW*.5<0)shd=-8-(s0+ROLLW*.5)*3; // on a slow song the shadow is seen leaving
   sl=MIR||k?0:LEAF.corner(ru);
   PG(rel(add(C,e,RS)),dirw(e),PW,Y,PHh,F,MIR&&!k?12:LAY[k],LAY[(k*7+3)%48],MIR?mix(.75,.88,ss(114.6,115.7,b)):mix(.88,.42,ss(7.2,13,b)),1,10+s0,sl,1,0,rollM);continue}
  const A=homeA(t-k-.5,ex),A1=homeA(t0-k-.5,ex);let v=A-A1;if(Math.abs(v)>2)v=0;v/=tOf(b)-tOf(b-.03);const bend=cl(-v*.17,-1.25,1.25)+(k?Math.sin(k*2.4)*.07*ss(8,12,b)*(MAP?ss(0,1,Math.abs(k-t)):1):0),e=HD(0,Math.sin(A),Math.cos(A));
  const g=MIR?mix(mix(.75,.88,ss(114.6,115.7,b)),.35,ss(1,8,Math.abs(k-t))):mix(.88,.42,ss(7.2,13,b));PG(rel(add(C,e,RS)),dirw(e),PW,Y,PHh,bend,MIR&&!k?12:LAY[k],k%5==0?-1:LAY[(k*7+3)%48],g,1,bend*.35,sl?-sl:H(k)*.6*ss(8,10,b),1,shd);shd=sl=0}}
// meshing books round the viewer
function nearBooks(b,R){const c=sub(EL,irisC(-1)),alt=c[2],r=Math.hypot(c[0],c[1]),ph=Math.atan2(c[1],c[0]);book0.n=book1.n=0;if(alt>R||alt<-20||r>RL+R||r<RP-R)return;const hx=HA[0]*R0,hy=HA[1]*R0,j0=Math.round(Math.log(r/R0)/Math.log(QJ)),nj=Math.ceil(R/3)+1;let gc=(ph-PHI0)/GP;gc-=GROUPS*Math.floor(gc/GROUPS+.5);
 for(let g=-2;g<=2;g++)for(let i=0;i<ROWS;i++){const g0=Math.round(gc)+g,gm=((g0%GROUPS)+GROUPS)%GROUPS,p=rowPhi(g0,i);let dp=p-ph;dp-=TAU*Math.floor(dp/TAU+.5);if(Math.abs(dp*r)>R)continue;
  for(let j=j0-nj;j<=j0+nj;j++){if(!gm&&!i&&!j)continue;const rr=R0*Math.pow(QJ,j);if(rr>RL-6||rr<RP+6)continue;const x=rr*Math.cos(p),y=rr*Math.sin(p),d=Math.hypot(x-c[0],y-c[1],alt);if(d>R)continue;const m=d<15?book0:book1;if(m.n>=m.max)continue;const o=m.n++*12,D=m.data,q=H(j*7+i*3+gm*31);
   const sd=RIDE.aside(b,x-hx,y-hy);D[o]=x-hx+HB[0]*sd;D[o+1]=y-hy+HB[1]*sd;D[o+2]=0;D[o+3]=rr/R0;D[o+4]=p;D[o+5]=Math.floor(q*40);D[o+6]=i%2?-1:1;D[o+7]=H(j*3.3+i+gm*17);D[o+8]=.50+.12*q;D[o+9]=.55;D[o+10]=ss(R*(alt>40?.55:.86),R,d);D[o+11]=0}}}
// ----- places
const plainM=(o,side)=>mBasis(o,[side<0?1:-1,0,0],[0,1,0],[0,0,1],sub(irisC(side),E));      // the coordinates of either plain; the second is the mirror image
// the drawing of the rollers under them, at height z; k: how light
const ground=(M,z,k)=>{discP.use().m4('M',M).v2('rr',615,2010).f('z',z).f('show',k);discM.draw()};
// what goes over with the plain when it is turned, near: how close to us whole books stand instead; low: how high the piles round the rim still are
const leafOf=(M,T,up,low,near=[0,.001])=>{const R=up?rowF:rowM;rowP.use().m4('M',M).v4('turn',T,0,0,0).v2('near',...near);R.draw(R.count);aisP.use().m4('M',M);aisM.draw(aisM.count);M5.set(M);for(let c=8;c<11;c++)M5[c]*=low;boxP.use().m4('M',M5);boxM.draw(boxM.max);shaftP.use().m4('M',M);shaftM.draw()};
function plainFar(side,b){const M=plainM(M1,side),up=LEAF.plain(b,side>0);if(up)frame.push();leafOf(M,steps(b),up,LEAF.rim(b,side>0));ground(M,-3,1);
 if(up){flatAgain();frame.push();ground(M,-40,.3)}} // the next leaf lies under it
let NEARR=100;                                              // how far whole books are drawn before they become rollers
function inner(b){ // standing in it
 const s=MIR?1:-1,M=plainM(M1,s),hc=homeC();mBasis(M2,[MIR?-1:1,0,0],[0,1,0],[0,0,1],rel(hc));const c=sub(EL,irisC(-1)),alt=c[2],R=NEARR,T=steps(b);
 pageM.n=0;folds.begin();homeBook(b,b<7.25||b>115.9?1:0);nearBooks(b,R);if(MIR)guides(b);else RIDE.plain(b);
 bookP.use().m4('M',M2).v4('turn',T,b>40&&b<44?.55:.35,.16,0).tex('prints',prints).f('gut',1);if(book0.n)book0.draw();if(book1.n)book1.draw();
 pageP.use().tex('prints',prints).f('mir',MIR?-1:1).f('gut',ss(7.25,8.4,b)*(1-ss(114.6,115.8,b)));pageM.draw();rollM.draw();
 axM.n=0;const ar=Math.hypot(c[0],c[1]);if(alt<60&&alt>-20&&ar<RL-70&&ar>RP+70){const r=ar;let gc=(Math.atan2(c[1],c[0])-PHI0)/GP;gc-=GROUPS*Math.floor(gc/GROUPS+.5);gc=Math.round(gc);for(let g=-1;g<=1;g++)for(let i=0;i<ROWS;i++){const D=axM.data,o=axM.n++*4;D[o]=rowPhi(gc+g,i);D[o+1]=r;D[o+2]=70;D[o+3]=i}axP.use().m4('M',M);axM.draw()}
 const up=LEAF.plain(b,MIR),z=mix(-24,-3,ss(120,400,alt)),k_=mix(.05,1,ss(60,900,alt));if(up)frame.push();leafOf(M,T,up,LEAF.rim(b,MIR),alt<R?[R*(alt>40?.55:.86),R]:[0,.001]);
 // the second plain takes its ground along and leaves a darker one; from under the first only the rollers go
 if(up){if(MIR)ground(M,z,k_);flatAgain();frame.push()}up&&MIR?ground(M,z-37,k_*.3):ground(M,z,k_);
 // under every spindle another, turning against it, and another under that
 if(alt<220){rowP.use();for(let k=1;k<3;k++){M6.set(M);for(let c=0;c<3;c++)M6[12+c]-=M[8+c]*10.8*k;rowP.m4('M',M6).v4('turn',k%2?-T:T,k>1?.86:.62,0,0).v2('near',0,.001);rowM.draw(rowM.count)}}
 folds.draw()}
// The lips of the last page yield to us, then return to the plane of the book.
function guides(b){
 const s=SEAT(),open=ss(112.6,113.9,b)*(1-ss(114.8,115.55,b));
 for(const side of [-1,1]){
  const base=add(add(add(s.c,s.e,side*(2.4+.6*open)),HA,-1.4),s.N,-1.4);
  folds.push(rel(base),dirw(s.N),dirw(mul(s.e,-side)),4.9,3.5,side<0?0:2,side,.26*open,.16,0);
 }
}
// the hangings of the press hall. They go up like a theatre curtain when the belt leaves
const curtains=b=>{mBasis(M4,[1,0,0],[0,1,0],[0,0,1],add(mul(E,-1),[0,1150*sss(75.7,77.2,b),0]));for(let c=0;c<3;c++){M4[c]=BX[c];M4[8+c]=BZ[c]}clothP.use().m4('M',M4).v4('look',.22,1.05,.7,.45);curtM.draw()};
// the belt as ribbons
const ribbons=b=>{mBasis(M4,BX,[0,1,0],BZ,mul(E,-1));ribP.use().tex('prints',prints).m4('M',M4).v4('tm',b,RIB.run(b),RIB.taut(b),RIB.fog(b)).f('at',BELTS(b));ribM.draw()};
// ----- the press: pages on a belt, one roller for each thing you thought was yours
const PLAY=[6,7,8,9,0],ROLR=[7,8,9.4,12],plate=s=>{let i=0;for(const p of PRESS)if(s>p)i++;return i};
const roll_=(p,r,hl,ro,pr)=>{const D=rolM.data,o=rolM.n++*12;D[o]=p[0]-E[0];D[o+1]=p[1]-E[1];D[o+2]=p[2]-E[2];D[o+3]=r;D[o+4]=BZ[0];D[o+5]=BZ[1];D[o+6]=BZ[2];D[o+7]=hl;D[o+8]=ro;D[o+9]=pr;D[o+10]=0;D[o+11]=0},UP=[0,1,0];
const FLAP=(b,sd)=>{const c=sd>0?2.08:2.2;return b<68?c*(sd>0?sss(66.7,67.32,b):sss(67.05,67.78,b)):mix(c,-1.55,sss(68.3,69.05,b))}; // angle of a flap, hinged beside us
function press(b){const s0=BELTS(b),look=Math.abs(LEAF.haul(b)),far=look>2.4?20:78;pageM.n=0;folds.begin();rolM.n=0;
 mBasis(M4,BX,UP,BZ,mul(E,-1));gndP.use().m4('M',M4).v3('show',[1-ss(77.8,78.5,b),1,mix(2.1,1,ss(63.6,65,b))]);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gndM.draw();gl.disable(gl.BLEND);
 for(let l=-4;l<=4;l++)for(let i=-14;i<far;i++){const s=s0+.35+i*2.35+(l?H(l*3)*.4:0);if(l==0&&i==0||s<-30||s>1400)continue;PG(sub(add(beltW(s),BZ,l*3.75-1.6),E),BZ,3.2,beltT(s),2.0,Math.sin(s*3.1+l)*.05,PLAY[(i*3+l*5+70)%5],-1,.16,1,0,0)}
 // the bed under the prints, so nothing shows between them
 if(b>67.7)for(let i=-14;i<far;i++){const s=s0+.35+i*2.35;if(s<-30||s>1400)continue;PG(sub(add(add(beltW(s),BZ,-17.4),UP,-.11),E),BZ,34.8,beltT(s),2.6,0,11,11,0,.3,0,0,0)}
 // looking back, the road reaches all the way to the wall we were taken out of. What is beside the picture is left out, and by 78 all of it is
 if(look>1.2&&b<78)for(let i=-Math.ceil((s0+30)/2.35);i<-14;i++){const s=s0+.35+i*2.35;if(s<-30)continue;const w=sub(beltW(s),E),T=beltT(s),z=20-dot(w,AX.b);if(z<0||Math.abs(dot(w,AX.r))-20>z*TN*ASP)continue;PG(add(add(w,BZ,-17.4),UP,-.11),BZ,34.8,T,2.6,0,11,11,0,.3,0,0,0);
  for(let l=-4;l<=4;l++)PG(add(add(w,BZ,l*3.75-1.6),T,l?H(l*3)*.4:0),BZ,3.2,T,2.0,Math.sin(s*3.1+l)*.05,PLAY[((i*3+l*5)%5+5)%5],-1,.16,1,0,0)}
 if(b>67.9&&b<78){LEAF.whole(b);frame.push();RIDE.wall(b);frame.paper[0]=0;frame.push()}
 // pages that fell here before us
 if(b<78)for(let i=0;i<170;i++){const a=H(i*1.7)*TAU,r=4.5+Math.pow(H(i*2.9),1.6)*(i<90?34:230),x=Math.cos(a)*r,z=Math.sin(a)*r;if(b>67&&x>-2&&Math.abs(z)<17.5&&x<560)continue;const y=.10+.5*H(i*4.1),t=H(i*5.3)*TAU,X=nrm([Math.cos(t),(H(i*7.7)-.5)*.5,Math.sin(t)]),Y=nrm(cross([.12*(H(i*3.3)-.5),1,.1],X)),k=r>40?2.2:1,m=add(add(mul(BX,x),BZ,z),UP,y+(Math.sin(x*.021)*Math.cos(z*.017+1)*2.2+Math.sin(x*.07+z*.05)*.5)*ss(14,90,r)*mix(1,ss(22,60,Math.abs(z)),ss(-20,30,x)));PG(sub(m,E),X,3.2*k,Y,2*k,(H(i*6.1)-.5)*1.3,LAY[i%48],i%4?-1:6,.10,.9,(H(i*8.3)-.3)*.6,0)}
 // The bed wrinkles inward before either flap has moved. The far edge follows last.
 if(b<68.08)for(let i=0;i<7;i++){
  const a=(i+.5)/7*TAU+.1,out=[Math.cos(a),0,Math.sin(a)],j=Math.abs(i-2);
  const pull=ss(63.1+j*.14,64.7+j*.14,b),bow=ss(64.7+j*.095,65.6+j*.095,b),release=ss(66.55+j*.08,67.6,b);
  const P=sub(add(mul(out,9-5.05*pull+release*3),UP,-.4),E);
  folds.push(P,UP,mul(out,-1),5.7-.8*release,4.4,i%3===1?1:0,i-3,.08+.31*bow-.52*release,.34*bow,.72);
 }
 // folded like a shirt: two flaps carrying our own room are pushed up and over, and it is dark
 if(b>66.5&&b<69.3)for(const sd of[1,-1]){const an=FLAP(b,sd);PG([sd*1.3,-1.02,-.5],[sd*Math.cos(an),Math.sin(an),0],3.0,[0,0,sd>0?1:-1],4.6,-.3,0,0,.16,1,0,0)}
 pageP.use().tex('prints',prints).f('mir',1).f('gut',0);pageM.draw();rolP.use().tex('prints',prints);rolM.draw();folds.draw()}
// the night. Its wallpaper hangs upright for whoever is looking: along the plain's axes at first, then, from inside the roll, along the press's
function skyDraw(b){gl.disable(gl.DEPTH_TEST);const{r,u,b:bk}=AX;skyP.use().v4('ray0',-bk[0],-bk[1],-bk[2],0).v4('rayx',r[0]*TN*ASP,r[1]*TN*ASP,r[2]*TN*ASP,0).v4('rayy',u[0]*TN,u[1]*TN,u[2]*TN,0).v4('sk',1,5.5,0,NIGHT(b));gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)}
// ----- the room, first and last
const ROOMF=curve([[0,0],[4.6,0],[5.6,.35],[6.6,.985],[7,1],[8,1]]),PAPR=curve([[0,0],[3.6,0],[4.6,.12],[6.4,.42],[8,.42]]),BODP=curve([[0,0],[4.8,0],[6.6,1],[8,1]]);
const TICK=()=>MAP?tOf(6.3233):12;                            // the second hand stops at 34 here, on the way out, and starts from there on the way back
function roomDraw(b,t){roomM(M1,SEAT(),E,MIR);
 if(!MIR)room.draw({M:M1,flat:ROOMF(b),stripe:b<1.9?0:Math.min(9,click(MAP?(Q4(b)-Math.round(Q4(1.9)))*gear(1.9,4.2,1):(b-1.9)*4,.5)),paper:PAPR(b),body:BODP(b),clock:((34-Math.max(0,Math.ceil(TICK()-t)))%60+60)%60,sway:Math.sin(t*.9)*.010,lamp:LEVEL(t)*(1-.05*bump(b,2.0,.05)),day:0,turn:Math.max(sss(2.95,3.7,b),again(b,[.95])),blink:0,chair:0});
 else{const u=t-tOf(116);room.draw({M:M1,flat:1-ss(115.95,118.2,b),stripe:9,paper:.42*(1-ss(116.2,119.2,b)),body:mix(1,.34,ss(117,120.8,b)),clock:((34-Math.floor(Math.max(0,u)))%60+60)%60,sway:Math.sin(t*.9)*.010,lamp:LEVEL(t),day:0,turn:1-Math.max(sss(127.15,127.95,b),again(b,[119.15,121.15,123.15,125.15])),blink:sss(124.42,124.58,b)*(1-sss(124.80,125.02,b)),chair:1})}}
// ----- one frame
// The furthest folds anticipate our arrival. The nearest ones catch up, hold
// for the sighting and release after we pass. No coupling to flash intensity.
const attention=(b,at)=>ss(at-1.48,at+.28,b)*(1-ss(at+1.22,at+2.32,b));
// how light the place is without lightning: low before each stroke, and what the stroke woke stays on
const archDim=(b,t)=>b<103?mix(.42,Math.max(.30,.95*struck(t,100)),ss(99.2,99.9,b)):mix(.74,Math.max(.30,.95*struck(t,106)),ss(103.7,105.1,b));
// bars where one world is exchanged for another, and what fills the view there
const OFF_PLAIN=51.2,                                          // the plain is behind us
 FOLDED=68.05,                                                 // two printed flaps cover everything
 GATED=87.3,                                                   // we are through the gate, and it is behind us
 SHUT=98.2,                                                    // the closed seam fills the picture
 PASSED=108.9;                                                 // over the last folds
function scene(b,t,W,Hh){B_=b;MIR=b>=108.9;camAt(t,CAM);EW=[CAM[0],CAM[1],CAM[2]];EL=MIR?mirW(EW):EW;const q=[CAM[3],CAM[4],CAM[5],CAM[6]],LV=LEVEL(t),K=RIDE.alike(b,KEYS(b),1.05)*LV;TN=CAM[7];ASP=W/Hh;AXW=qAxes(q);enter(null);
 const shade=!WITH.again&&b>32&&b<37?PASSING(b):1,am=mix(.35,1,ss(0,.6,K)),rm=RIMS(b),lampOn=b<49||MIR,lpK=b>7&&b<49||b>111?.75*LV*ss(7,11,b)*(1-ss(114.8,115.7,b)):0,cw=Q4(b)*gear(48,60,1),hw=Q4(b)*gear(86,96,1);
 const lens=(n,f,clear=true)=>{ZN=n;ZF=f;frame.res.set([W,Hh,ASP,t]);frame.mode.set([1,Hh/(2*TN),0,0]);frame.paper[0]=0;if(clear)gl.clear(gl.DEPTH_BUFFER_BIT)};
 // what opens and shuts to let us through is neither turned nor printed on
 const bare=()=>{flatAgain();frame.paper[0]=0;frame.push()};
 // the film's common light, in the place we are in
 const common=fd=>{frame.fog.set([.030,.006,.010,fd]);frame.key.set([-.5571,.5064,.6583,K*shade]);frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.12*am,.042*am,.052*am,1]);frame.rim.set([.5*rm,.05*rm,.07*rm,GLNT(b)]);frame.lampC.set([1,.62,.28,7]);const p=lampOn?rel(add(homeC(),nrm(add(HN,HA,.2)),6)):[0,0,0];frame.lamp.set([p[0],p[1],p[2],lampOn?lpK:0])};
 const at=(F,n,f,fd,clear=true)=>{lens(n,f,clear);enter(F);common(fd);frame.push()};
 const cityAt=(n,f,clear=true)=>{lens(n,f,clear);enter(CITYF);const k=strike(t);CITY.light(LV,k);frame.fog[3]*=mix(.42,1,ss(57.6,61,b))*mix(1,1.25,ss(50.3,52,b)*(1-ss(57.6,60,b)));LEAF.hills(b);LEAF.print(b,b<56?0:1);frame.push();STORM.draw(CITY.SKY,skyLit(t,b,56,58,59.6),AX,TN,ASP);CITY.city(E,cw,k,attention(b,56))};
 // coming down between the hills we lose sight of the skyline behind them before it is dropped at 52.4
 const skylineAt=flip=>{flip?lens(40,2e4):lens(20,9000);enter(PLAINF,flip);if(!flip&&b>51.2)E=add(E,[0,1,0],600*sss(51.2,52.35,b));CITY.light(LV);frame.key[3]*=shade;frame.fog[3]=flip?1.6e-4:mix(.00095,3.2e-4,ss(46.5,49,b)*(1-ss(50.2,51.1,b)));frame.push();CITY.skyline(E,cw)};
 // what stands on the second plain, in the same depth as the plain
 const yardAt=()=>{enter(PLAINF,true);CITY.light(LV);frame.fog[3]=Math.min(4e-4,FOGN(b)*1.2);LEAF.yard(b);frame.push();CITY.yard(E,cw)};
 const hallAt=(F,z=0)=>{enter(F);HALL.light(LV,1,HFOG(b),z);LEAF.valley(b);LEAF.print(b,4);frame.push()};
 const roomP=()=>{enter(null);roomLight(b<60?0:.8*ss(116,117,b)*(1-ss(117.6,120.5,b)));lens(.035,60);enter(null);frame.push();roomDraw(b,t)};
 const roomy=b<7.25||b>=115.9;if(roomy&&(b<5.6||b>118.3)){roomP();return}
 lens(1,10);enter(b<42?null:LATE?ARCHF:PRESSF);common(1e-6);frame.push();skyDraw(b);
 // from 43.2 the city has its depth to itself, as it does once the plain is gone, so that no ridge changes places with the skyline. At 43.2 the roll hides them both
 if(b<OFF_PLAIN){if(b<52)skylineAt(false);if(b>20)cityAt(20,12000,b>43.2);at(null,.035,9000,RIDE.alike(b,FOGN(b),.0060));inner(b)}
 else if(b<FOLDED){if(b<52.4)skylineAt(false);if(b<60)cityAt(1.5,6000);
  // near the floor the press needs the finest depth, so the city is laid down first
  else{const low=b>65.15;cityAt(low?3:NEARN(b),6000);at(PRESSF,low?.045:NEARN(b),6000,FOGN(b),low);press(b)}}
 else if(b<GATED&&!LATE){if(b<77.3){at(PRESSF,60,9000,FOGH(b));curtains(b);at(PRESSF,.045,7000,FOGN(b));press(b)}
  else{if(b>83){lens(300,1.4e5);hallAt(HALL1);HALL.hall(E,hw)}
   at(PRESSF,NEARN(b),2e5,FOGN(b));if(b<79.2)press(b);ribbons(b);enter(BELTF);HALL.light(LV,1,RIB.fog(b)*1.3);frame.fog.set([.013,.006,.008]);bare();HALL.gate(E,b)}}
 else if(b<SHUT){const F=LATE?HALL2:HALL1;lens(.5*F.s,1800*F.s);const z=strike(t);hallAt(F,z);STORM.draw(HALL.SKY,skyLit(t,b,94,95.7,97.2),AX,TN,ASP);HALL.hall(E,hw,z,Math.max(mix(1,.25,ss(91.2,93.6,b)),.95*struck(t,94)*ss(93,94,b)),attention(b,94));if(b>96){bare();HALL.door(E,sss(97.6,98.12,b))}}
 else if(b<PASSED){if(b>102.8){if(b>107.05)skylineAt(true);at(null,40,2e4,FOGN(b),b<=107.05);plainFar(1,b);yardAt()}
  const z=strike(t),first=b<103.4;lens(1,2600);
  const half=(k,F)=>{enter(F);HALL.light(LV,1,.0012,z);LEAF.arch(k,b);LEAF.print(b,2+k);frame.push();ARCH.draw(k,E,hw,z,archDim(b,t),b>105,attention(b,k?106:100))};
  enter(first?ARCHF:ARCH2);HALL.light(LV,1,.0012,z);frame.push();STORM.draw(ARCH.SKY[first?0:1],first?skyLit(t,b,100,101.4,102.6):skyLit(t,b,106,106.95,107.5),AX,TN,ASP);
  half(0,ARCHF);if(b>101.4)half(1,ARCH2);
  if(b<107.05){enter(HALL2);HALL.light(LV,mix(1,.32,ss(98.3,100.2,b)),mix(.0027,.0006,ss(98.2,99.5,b)));bare();HALL.door(E,1)}}
 else if(b<110){skylineAt(true);at(null,40,2e4,FOGN(b),false);plainFar(1,b);yardAt()}
 else{skylineAt(true);at(null,mix(2,.035,ss(111.5,112.3,b)),9000,FOGN(b));inner(b);if(b<114.8)yardAt()}
 if(roomy){roomP();return}
 // what is left of us
 const S=SELF(b);if(S[0]<-3)return;camAt(t-.06,CB);camAt(t+.06,CC_);const a=CB,c=CC_,w0=(a[6]*c[3]-a[3]*c[6]-a[4]*c[5]+a[5]*c[4])*16.7,w1=(a[6]*c[4]-a[4]*c[6]-a[5]*c[3]+a[3]*c[5])*16.7,w2=(a[6]*c[5]-a[5]*c[6]-a[3]*c[4]+a[4]*c[3])*16.7;
 camAt(t-.12,CC_);const v1=Math.hypot(CAM[0]-CC_[0],CAM[1]-CC_[1],CAM[2]-CC_[2]);camAt(t+.12,CC_);const v2=Math.hypot(CAM[0]-CC_[0],CAM[1]-CC_[1],CAM[2]-CC_[2]),ru=cl(Math.log((v2+.02)/(v1+.02))*1.2,-1,1);
 const x=.42*ss(24,45,b)*(b<100?1:-1.4);lens(.03,20);enter(null);common(0);frame.lamp[3]=0;LEAF.self(b,x,S);frame.push();const s0=BELTS(b);let A=0,B=6,z=mix(1.2,-.2,ss(45,63,b));if(b>66){A=0;B=0;z=1.2}
 R3.set(AX.r,0);R3.set(AX.u,3);R3.set(AX.b,6);selfP.use().tex('prints',prints).v4('pos',x,S[0],S[1],S[2]).v4('flex',cl(w1*.16+w2*.2,-.5,.5),cl(-w0*.22+ru*.2,-.6,.6),.012+.05*Math.abs(ru)+.02*Math.min(1,Math.abs(w1)),1).v4('ink_',A,B,z,0).f('glow',.12);gl.uniformMatrix3fv(selfP.u.R,false,R3);selfM.draw()}
