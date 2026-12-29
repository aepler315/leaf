// ---------- what is where at bar b. Everything below is a function of the song's position and nothing else
const bump=(b,c,w)=>Math.exp(-Math.pow((b-c)/w,2));
// with the act switched off (WITH.again) a great dark passes over the plain as the queue parts: 1 full light.
// With it the light and the fog (KEYS, FOGN) keep one value from 30.9 to 37.5, see RIDE.alike
const PASSING=curve([[33.1,1],[34.0,.12],[34.4,.10],[35.4,1]]);
const KEYS=curve([[6,0],[7.2,.20],[8.6,.45],[10,.72],[12,.95],[24,1.05],[33.3,1.05],[34,.8],[35.8,1.0],[40,1.1],[50,1.1],[60,.9],[62.6,1.05],[66.6,1.0],[67.5,.80],[67.95,.05],[68.3,.10],[69.4,1.15],[84,1.05],[88,1.1],[106,1.1],[110,1.0],[114.6,.95],[115.7,.20],[116,.20]]);
// the same for the land beside the road, and where the two leaves lie on which it is lifted from the hills (see LEAF.lid)
const LFOG=lcurve([[60,.0009],[64,.0014],[75,.0014],[77.3,.0004],[78.4,.00009],[80,1.8e-5],[82,7e-6],[88,4.5e-6]]),LID_=(()=>{const p=inP(LAND.FACE,outP(CITYF,[130,0,230])),l=inD(LAND.FACE,outD(CITYF,nrm([-.42,0,-.9])));return[[p[0],0,p[2]],nrm([l[0],0,l[2]])]})();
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
// Where our book lies alone a page sets off, moves evenly and comes to rest (evenly: from 1 to 0). Swung like the others, and seen by itself, it filled half the picture from one frame to the next
const evenly=y=>y<.25?2.5*y*y:y<.85?1.25*(y-.125):1-(1-y)*(1-y)/.24;
const finalTurn=b=>{if(b<112)return 18;const x=MAP?Math.min(18,(Math.round(Q4(115.02))+.08-Q4(b))*Math.min(1,gear(112,115,1))):(115.02-b)*4,f=Math.floor(x);return Math.max(0,WHEEL.alone(b)?f+evenly(Math.min(1,(x-f)/.98)):click(x,.92))};
// the small book in the room does the same, every two bars: its page is lifted by the corner, held, and laid down again. Once at each end it goes over
const again=(b,L)=>WITH.again?L.reduce((v,a)=>v+.40*sss(a,a+.28,b)*(1-sss(a+.44,a+.78,b)),0):0;
function homeBook(b,from){const ex=MIR?mix(.30,.25,ss(113,114.6,b)):homeExp(b),T=MIR?finalTurn:homeTurn,t=T(b),t0=T(b-.03),C=homeC(),Y=dirw(HA),alone=MIR&&WHEEL.alone(b);let shd=0,sl=0;rollM.n=0;
 for(let k=from;k<HN_;k++){const ru=MIR?(b>113&&t>k&&t<k+1&&T(113)>=k+1?t-k:-1):rollU(k,b);if(ru>=0){const Ar=homeA(-.5,ex),e=HD(0,Math.sin(Ar),Math.cos(Ar)),s0=alone?mix(1.06,-ROLLW-.07,ru):mix(1,-ROLLW-.02,ru),F=mix(Math.PI*(alone?1:1.04),-2*Ar,ss(.45,1,ru));shd=-Math.max(.001,s0+ROLLW*.5+(alone?.34*(1-ss(0,.15,ru)):0));if((MAP||alone)&&s0+ROLLW*.5<0)shd=-8-(s0+ROLLW*.5)*3; // on a slow song the shadow is seen leaving
   // where our book lies alone one sees every page by itself. There its bound edge goes round the axle with it, or it sprang by half its width as it set off, and it lies still for a moment (calm_) before and after. The roll begins and ends just beside it, or a corner stayed curled.
   // Nor does it fold back by more than half a turn, or its lower corner dipped into the binding.
   // Every fifth page is blank behind, lying and turning, but not the last: right before our eyes its bare stripes were a flash
   // The edge goes most of the way at once, or we would see the page only when it is half over. The rest it goes when what is folded back over the axle has got so short that it does not run into it
   const Ao=alone?mix(Ar,-Ar,.78*ss(.65,1,ru)+.22*ss(.38,.75,ru)):Ar;
   sl=MIR||k?0:LEAF.corner(ru);
   PG(rel(add(C,HD(0,Math.sin(Ao),Math.cos(Ao)),RS)),dirw(e),PW,Y,PHh,F,MIR&&!k?12:LAY[k],alone&&k&&k%5==0?-1:LAY[(k*7+3)%48],MIR?mix(.75,.88,ss(114.6,115.7,b)):mix(.88,.42,ss(7.2,13,b)),1,10+s0,sl,1,0,rollM);continue}
  const A=homeA(t-k-.5,ex),A1=homeA(t0-k-.5,ex);let v=A-A1;if(Math.abs(v)>2)v=0;v/=tOf(b)-tOf(b-.03);const calm_=alone?ss(0,1,k<t?t-k-1:k-t):1,bend=calm_*(cl(-v*.17,-1.25,1.25)+(k?Math.sin(k*2.4)*.07*ss(8,12,b)*(MAP?ss(0,1,Math.abs(k-t)):1):0)),e=HD(0,Math.sin(A),Math.cos(A));
  const g=MIR?mix(mix(.75,.88,ss(114.6,115.7,b)),.35,ss(1,8,Math.abs(k-t))):mix(.88,.42,ss(7.2,13,b));PG(rel(add(C,e,RS)),dirw(e),PW,Y,PHh,bend,MIR&&!k?12:LAY[k],k%5==0&&(k||!alone)?-1:LAY[(k*7+3)%48],g,1,bend*.35,sl?-sl:H(k)*.6*ss(8,10,b)*calm_,1,shd);shd=sl=0}}
// meshing books round the viewer
function nearBooks(b,R){const c=sub(EL,irisC(-1)),alt=c[2],r=Math.hypot(c[0],c[1]),ph=Math.atan2(c[1],c[0]);book0.n=book1.n=0;if(alt>R||alt<-20||r>RL+R||r<RP-R)return;const alone=MIR&&WHEEL.alone(b),hx=HA[0]*R0,hy=HA[1]*R0,j0=alone?0:Math.round(Math.log(r/R0)/Math.log(QJ)),nj=alone?1:Math.ceil(R/3)+1;let gc=alone?0:(ph-PHI0)/GP;gc-=GROUPS*Math.floor(gc/GROUPS+.5);
 for(let g=-2;g<=2;g++)for(let i=0;i<ROWS;i++){const g0=Math.round(gc)+g,gm=((g0%GROUPS)+GROUPS)%GROUPS,p=rowPhi(g0,i);let dp=p-ph;dp-=TAU*Math.floor(dp/TAU+.5);if(Math.abs(dp*r)>R)continue;
  for(let j=j0-nj;j<=j0+nj;j++){if(!gm&&!i&&!j||alone&&(gm||i))continue;const rr=R0*Math.pow(QJ,j);if(rr>RL-6||rr<RP+6||LAND.taken(gm>GROUPS/2?(gm-GROUPS)*ROWS+i:gm*ROWS+i,rr-R0))continue;const x=rr*Math.cos(p),y=rr*Math.sin(p),d=Math.hypot(x-c[0],y-c[1],alt);if(d>R)continue;const m=d<15?book0:book1;if(m.n>=m.max)continue;const o=m.n++*12,D=m.data,q=H(j*7+i*3+gm*31);
   const sd=RIDE.aside(b,x-hx,y-hy);D[o]=x-hx+HB[0]*sd;D[o+1]=y-hy+HB[1]*sd;D[o+2]=MIR?0:-LEAF.sink(b,(x-c[0])*LEAF.OUTW[0]+(y-c[1])*LEAF.OUTW[1]);D[o+3]=rr/R0;D[o+4]=p;D[o+5]=Math.floor(q*40);D[o+6]=i%2?-1:1;D[o+7]=H(j*3.3+i+gm*17);D[o+8]=.50+.12*q;D[o+9]=.55;D[o+10]=ss(R*NEARA(alt),R,d);D[o+11]=0}}}
// ----- places
const plainM=(o,side)=>mBasis(o,[side<0?1:-1,0,0],[0,1,0],[0,0,1],sub(irisC(side),E));      // the coordinates of either plain; the second is the mirror image
// the drawing of the rollers under them, at height z; k: how light
const ground=(M,z,k,over=0,book=0)=>{discP.use().m4('M',M).v2('rr',over>0?20:615,over>0?2560:2010).f('z',z).f('show',k).f('wide',M[0]<0?1:0).f('over',over).f('book',book).tex('prints',prints);(over+book>0?discF:discM).draw()};
// what goes over with the plain when it is turned, near: how close to us whole books stand instead; low: how high the piles round the rim still are
const leafOf=(M,T,up,low,near=[0,.001])=>{const R=up?rowF:rowM;rowP.use().m4('M',M).v4('turn',T,0,0,0).v2('near',...near);R.draw(R.count);aisP.use().m4('M',M);aisM.draw(aisM.count);if(low>.01){M5.set(M);for(let c=8;c<11;c++)M5[c]*=low;boxP.use().m4('M',M5);boxM.draw(boxM.max)}shaftP.use().m4('M',M);shaftM.draw()};
const ROOM_=500;
function plainFar(side,b){const M=plainM(M1,side),up=LEAF.plain(b,side>0);if(up)frame.push();leafOf(M,steps(b),up,LEAF.rim(b,side>0));ground(M,-3,1);
 if(up){flatAgain();frame.push();ground(M,-40,.3)}} // the next leaf lies under it
let NEARR=100;                                              // how far whole books are drawn before they become rollers
const NEARA=alt=>MIR?mix(.86,.55,ss(38,60,alt)):.86;                 // from which part of that on they dissolve, by how high we are
function inner(b,mid){ // standing in it. mid: what stands before the rows and the ground, and hides most of them. Afterwards everything has to be as it was
 const s=MIR?1:-1,M=plainM(M1,s),hc=homeC(),alone=MIR&&WHEEL.alone(b);mBasis(M2,[MIR?-1:1,0,0],[0,1,0],[0,0,1],rel(hc));const c=sub(EL,irisC(-1)),alt=c[2],R=NEARR,T=steps(b);
 pageM.n=0;folds.begin();homeBook(b,b<7.25||b>115.9?1:0);nearBooks(b,alone?1e5:R);if(!MIR)RIDE.plain(b);else if(!alone)guides(b);
 bookP.use().m4('M',M2).v4('turn',T,b>40&&b<44?.55:.35,.16,0).tex('prints',prints).f('gut',1);if(book0.n)book0.draw();if(book1.n)book1.draw();
 pageP.use().tex('prints',prints).f('mir',MIR?-1:1).f('gut',ss(7.25,8.4,b)*(1-ss(114.6,115.8,b)));pageM.draw();rollM.draw();
 axM.n=0;const ar=Math.hypot(c[0],c[1]);if(alone||alt<R&&alt>-20&&ar<RL-70&&ar>RP+70){const r=alone?R0:ar;let gc=alone?0:(Math.atan2(c[1],c[0])-PHI0)/GP;gc-=GROUPS*Math.floor(gc/GROUPS+.5);gc=Math.round(gc);for(let g=-1;g<=1;g++)for(let i=0;i<ROWS;i++){const row=(gc+g)*ROWS+i;if(alone&&row)continue;const D=axM.data,o=axM.n++*4;const p=D[o]=rowPhi(gc+g,i);D[o+1]=r;D[o+2]=MIR?0:-LEAF.sink(b,(Math.cos(p)*r-c[0])*LEAF.OUTW[0]+(Math.sin(p)*r-c[1])*LEAF.OUTW[1]);D[o+3]=i+8*(row+(alone?11000:1000))}axP.use().m4('M',M);axM.draw()}
 // in the fold of the wheel lies our own book and nothing else, bedded in the ground. As we go in the ground gives way, just so far that its pages turn clear of it: further down, the book hung in the air
 if(alone){const up=LEAF.plain(b,true),k=WHEEL.sunk(b);for(let i=0;i<3;i++)M[12+i]-=M[8+i]*k;if(up)frame.push();ground(M,mix(-6,-3,ss(30,110,alt)),mix(.05,1,ss(60,900,alt)),0,.8);if(up){flatAgain();frame.push()}return}
 if(mid){folds.draw();mid()}const up=LEAF.plain(b,MIR),z=mix(-24,-3,ss(120,400,alt)),k_=mix(.05,1,ss(60,900,alt)),whole=up&&!MIR&&WITH.one&&LEAF.loose(b)>0;if(up)frame.push();leafOf(M,T,up,LEAF.rim(b,MIR),alt<R?[R*NEARA(alt),R]:[0,.001]);
 // what is turned takes its ground along and leaves a darker one. Without the one land only the rollers go from under the first plain
 if(up){if(whole){frame.foldT[0]=0;frame.push()}if(MIR||whole)ground(M,z,k_,whole?Math.max(1e-3,ss(44.2,46.4,b)):0);flatAgain();frame.push()}up&&(MIR||whole)?ground(M,z-37,k_*.3):ground(M,z,k_);
 // under every spindle another, turning against it, and another under that
 if(alt<220&&!(WITH.one&&LEAF.loose(b)>.5)){rowP.use();for(let k=1;k<3;k++){M6.set(M);for(let c=0;c<3;c++)M6[12+c]-=M[8+c]*10.8*k;rowP.m4('M',M6).v4('turn',k%2?-T:T,k>1?.86:.62,0,0).v2('near',0,.001);rowM.draw(rowM.count)}}
 if(!mid)folds.draw()}
// The lips of the last page yield to us, then return to the plane of the book. Where our book lies alone there are none: they hung in the air beside it, and its pages went through them.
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
const ribbons=b=>{mBasis(M4,BX,[0,1,0],BZ,mul(E,-1));ribP.use().tex('prints',prints).v4('haze',...LEAF.haze(b)).m4('M',M4).v4('tm',b,RIB.run(b),RIB.taut(b),RIB.fog(b)).f('at',BELTS(b));ribM.draw()};
// ----- the press: pages on a belt, one roller for each thing you thought was yours
const PLAY=[6,7,8,9,0],LAID=[2,7,8,9,0],ROLR=[7,8,9.4,12],plate=s=>{let i=0;for(const p of PRESS)if(s>p)i++;return i};
const roll_=(p,r,hl,ro,pr)=>{const D=rolM.data,o=rolM.n++*12;D[o]=p[0]-E[0];D[o+1]=p[1]-E[1];D[o+2]=p[2]-E[2];D[o+3]=r;D[o+4]=BZ[0];D[o+5]=BZ[1];D[o+6]=BZ[2];D[o+7]=hl;D[o+8]=ro;D[o+9]=pr;D[o+10]=0;D[o+11]=0},UP=[0,1,0];
const FLAP=(b,sd)=>{const c=sd>0?2.08:2.2;return b<68?c*(sd>0?sss(66.7,67.32,b):sss(67.05,67.78,b)):mix(c,-1.55,sss(68.3,69.05,b))}; // angle of a flap, hinged beside us
function press(b){const s0=BELTS(b),look=Math.abs(LEAF.haul(b)),far=look>2.4?20:78;pageM.n=0;folds.begin();rolM.n=0;
 mBasis(M4,BX,UP,BZ,mul(E,-1));gndP.use().m4('M',M4).v3('show',[1-ss(77.8,78.5,b),1,mix(2.1,1,ss(63.6,65,b))]);if(!WITH.one){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gndM.draw();gl.disable(gl.BLEND)}
 // laid like the rest of the land (25_stock): in long and short steps, each lane at another place in the order, so that no seam runs across the road and no stretch of it comes again.
 // A short step is a print upright, a long one two lying ones or one blank sheet. Some have an edge up. l: lane, m: which, counted from us.
 // The three in the middle go with us and follow the bends of the road (LAND.lane); where it is narrow they lie over each other. The outer ones lie at the foot of the wall and stay there when we are dragged off.
 // Which prints there are, how each is bent and how far from the middle it lies goes by l and m alone. Asked of the ground that runs through under them, they went on and off, flapped and swung
 const stop=mix(12,3.1,ss(70,72,b)),wall=b>70?Math.min(s0,stop)-.3*Math.log(1+Math.exp(-Math.abs(s0-stop)/.3)):s0;
 const laid=(l,m)=>{const q=(l*.381966+4.17)%1,at=m=>Math.floor(m*GOLD+q),beside=Math.abs(l)>1,o_=.35+(m?2.35*m+.72*(at(m)-at(0))+(m<0?-.36:.36):0)+(l?SPREAD(l,3)*1.6-.8:0),s=(beside?wall:s0)+o_,long=at(m+1)>at(m);
  if(!l&&!m||s<-30||s>1400||beside&&o_>11||l&&SPREAD(m+9,l+20)<(beside?.34:.2))return;           // a few are missing, more of them on the outside
  const[lm]=LAND.lane(s),z=beside?l*3.75:lm+l*mix(3.75,2.95,ss(70,130,s)),bend=beside?0:Math.atan((LAND.lane(s+1.2)[0]-LAND.lane(s-1.2)[0])/2.4);
  const v=SPREAD(m,l*3+1),y=bend+(l?(SPREAD(m+3,l*2+1)-.5)*1.1:(v-.5)*.34),c=Math.cos(y),n=Math.sin(y),T0=beltT(s),T=add(mul(T0,c),BZ,n),Z=add(mul(BZ,c),T0,-n),o=add(add(beltW(s),BZ,z),UP,.03+.20*SPREAD(l*5+2,m)),
   f=LAID[Math.floor(((m*(1+GOLD)+l*2.3606)%5+5)%5)],up=(l?.16:.05)*Math.sin(o_*3.1+l)+(Math.abs(l)>1&&v>.72?.35+1.6*(v-.72):0),w=v>.5?1:-1;
  PG(sub(add(o,Z,-1.6*w),E),mul(Z,w),3.2,mul(T,w),long?2.72:2,up,v<.17?-1:v<.44?-2:v<.70?-3:f,-1,v<.70?.06:.12,mix(1,.3,ss(30,320,Math.abs(s-s0))),0,0)}; // far off it is no lighter than the land beside it
 if(WITH.one)for(let l=-4;l<=4;l++)for(let m=-12;m<far*.85;m++)laid(l,m);
 else for(let l=-4;l<=4;l++)for(let i=-14;i<far;i++){const s=s0+.35+i*2.35+(l?H(l*3)*.4:0);if(l==0&&i==0||s<-30||s>1400)continue;PG(sub(add(beltW(s),BZ,l*3.75-1.6),E),BZ,3.2,beltT(s),2.0,Math.sin(s*3.1+l)*.05,PLAY[(i*3+l*5+70)%5],-1,.16,1,0,0)}
 // the bed under the prints, so nothing shows between them. Up to 14 it is as wide as the ground in front of the wall, where no land grows. Its pieces lie like tiles, each over the end of the last:
 // at one height it flickered wherever they overlap
 const bed=(w,s,T)=>{let m=0,l=16.2;if(WITH.one&&s>14){const[a,c]=LAND.lane(s),u=ss(14,22,s);m=a*u;l=mix(l,c,u)}PG(add(add(w,BZ,m-l-1.2),UP,-.11),BZ,2*l+2.4,WITH.one?nrm(add(T,UP,-.02)):T,2.6,0,11,11,0,.3,0,0,0)};
 if(b>67.7)for(let i=-14;i<far;i++){const s=s0+.35+i*2.35;if(s<-30||s>1400)continue;bed(sub(beltW(s),E),s,beltT(s))}
 // looking back, the road reaches all the way to the wall we were taken out of. What is beside the picture is left out, and by 78 all of it is
 if(look>1.2&&b<78)for(let i=-Math.ceil((s0+30)/2.35);i<-14;i++){const s=s0+.35+i*2.35;if(s<-30)continue;const w=sub(beltW(s),E),T=beltT(s),z=20-dot(w,AX.b);if(z<0||Math.abs(dot(w,AX.r))-20>z*TN*ASP)continue;bed(w,s,T);
  if(!WITH.one)for(let l=-4;l<=4;l++)PG(add(add(w,BZ,l*3.75-1.6),T,l?H(l*3)*.4:0),BZ,3.2,T,2.0,Math.sin(s*3.1+l)*.05,PLAY[((i*3+l*5)%5+5)%5],-1,.16,1,0,0)}
 if(WITH.one&&look>1.2&&b<78)for(let m=-Math.ceil((s0+30)/2.7);m<-12;m++){const s=s0+m*2.795,w=sub(beltW(Math.max(-30,s)),E),z=20-dot(w,AX.b);if(z<0||Math.abs(dot(w,AX.r))-34>z*TN*ASP)continue;for(let l=-1;l<=1;l++)laid(l,m)}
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
 if(b>66.5&&b<70.4)for(const sd of[1,-1]){const an=FLAP(b,sd);PG([sd*1.3,-1.02-3.6*sss(69.1,70.4,b),-.5],[sd*Math.cos(an),Math.sin(an),0],3.0,[0,0,sd>0?1:-1],4.6,-.3,0,0,.16,1,0,0)}
 pageP.use().tex('prints',prints).f('mir',1).f('gut',0);pageM.draw();rolP.use().tex('prints',prints);rolM.draw();folds.draw()}
// the night. Its wallpaper hangs upright for whoever is looking: along the plain's axes at first, then, from inside the roll, along the press's
// among: only where nothing stands yet
function skyDraw(b,among){if(among)gl.depthFunc(gl.LEQUAL);else gl.disable(gl.DEPTH_TEST);const{r,u,b:bk}=AX;skyP.use().v4('ray0',-bk[0],-bk[1],-bk[2],0).v4('rayx',r[0]*TN*ASP,r[1]*TN*ASP,r[2]*TN*ASP,0).v4('rayy',u[0]*TN,u[1]*TN,u[2]*TN,0).v4('sk',WHEEL.sky(b),5.5,0,NIGHT(b)).v4('haze',...LEAF.haze(b));gl.drawArrays(gl.TRIANGLES,0,3);if(among)gl.depthFunc(gl.LESS);else gl.enable(gl.DEPTH_TEST)}
// ----- the room, first and last
const ROOMF=curve([[0,0],[4.6,0],[5.6,.35],[6.6,.985],[7,1],[8,1]]),PAPR=curve([[0,0],[3.6,0],[4.6,.12],[6.4,.42],[8,.42]]),BODP=curve([[0,0],[4.8,0],[6.6,1],[8,1]]);
const TICK=()=>MAP?tOf(6.3233):12;                            // the second hand stops at 34 here, on the way out, and starts from there on the way back
// left: of the last room, the half that is still paper and has fallen back (32_two)
function roomDraw(b,t,left){roomM(M1,SEAT(),E,MIR);
 if(!MIR)room.draw({M:M1,flat:ROOMF(b),stripe:b<1.9?0:Math.min(9,click(MAP?(Q4(b)-Math.round(Q4(1.9)))*gear(1.9,4.2,1):(b-1.9)*4,.5)),paper:PAPR(b),body:BODP(b),clock:((34-Math.max(0,Math.ceil(TICK()-t)))%60+60)%60,sway:Math.sin(t*.9)*.010,lamp:LEVEL(t)*(1-.05*bump(b,2.0,.05)),day:0,turn:Math.max(sss(2.95,3.7,b),again(b,[.95])),blink:0,chair:0});
 else{const u=t-tOf(116),how={M:M1,flat:1-ss(115.95,118.2,b),stripe:9,paper:.42*(1-ss(116.2,119.2,b)),body:mix(1,.34,ss(117,120.8,b)),clock:((34-Math.floor(Math.max(0,u)))%60+60)%60,sway:Math.sin(t*.9)*.010,lamp:LEVEL(t),day:0,turn:1-Math.max(sss(127.15,127.95,b),again(b,[119.15,121.15,123.15,125.15])),blink:sss(124.42,124.58,b)*(1-sss(124.80,125.02,b)),chair:1};
  if(TWO.on(b))TWO.side(b,left,how,M1,M5);room.draw(how)}}
// From now on nothing more is drawn where something stands. Marked in one go, afterwards: writing the stencil along with every sheet costs more than it saves
const filled=()=>{gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.ALWAYS,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);gl.depthFunc(gl.GREATER);gl.depthMask(false);gl.colorMask(false,false,false,false);gl.bindVertexArray(null);fullP.use();gl.drawArrays(gl.TRIANGLES,0,3);
 gl.colorMask(true,true,true,true);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);gl.stencilFunc(gl.EQUAL,0,255)};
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
 SHUT=98.02,                                                   // the seam has just closed and fills the picture, on very wide screens too
 PASSED=108.9;                                                 // over the last folds
const CLOSE=b=>sss(97.6,98.12,b);                              // how far the seam behind us is shut
function scene(b,t,W,Hh){B_=b;MIR=b>=108.9;camAt(t,CAM);EW=[CAM[0],CAM[1],CAM[2]];EL=MIR?mirW(EW):EW;const q=[CAM[3],CAM[4],CAM[5],CAM[6]],LV=LEVEL(t),K=RIDE.alike(b,KEYS(b),1.05)*LV;TN=CAM[7];ASP=W/Hh;AXW=qAxes(q);enter(null);
 const shade=!WITH.again&&b>32&&b<37?PASSING(b):1,am=mix(.35,1,ss(0,.6,K)),rm=RIMS(b),lampOn=b<49||MIR,lpK=b>7&&b<49||b>111?.75*LV*ss(7,11,b)*(1-ss(114.8,115.7,b)):0,cw=Q4(b)*gear(48,60,1),hw=Q4(b)*gear(86,96,1);
 const lens=(n,f,clear=true)=>{ZN=n;ZF=f;frame.res.set([W,Hh,ASP,t]);frame.mode.set([1,Hh/(2*TN),LEAF.loose(b),LEAF.ink(b)]);frame.paper[0]=0;if(clear)gl.clear(gl.DEPTH_BUFFER_BIT)};
 // what opens and shuts to let us through is neither turned nor printed on
 const bare=()=>{flatAgain();frame.paper[0]=0;frame.push()};
 // How light the sky is after a strike. As the leaf above us comes down again what is left of it goes, and is gone before the leaf reaches the two dark places. low: how far open it is then
 const sky=(at,o0,o1,low)=>skyLit(t,b,at,o0,o1)*(WITH.one&&low?ss(low,.97,LEAF.open(b)):1);
 // the film's common light, in the place we are in
 const common=fd=>{frame.fog.set([.030,.006,.010,fd]);frame.key.set([-.5571,.5064,.6583,K*shade]);frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.12*am,.042*am,.052*am,1]);frame.rim.set([.5*rm,.05*rm,.07*rm,GLNT(b)]);frame.lampC.set([1,.62,.28,7]);const p=lampOn?rel(add(homeC(),nrm(add(HN,HA,.2)),6)):[0,0,0];frame.lamp.set([p[0],p[1],p[2],lampOn?lpK:0])};
 const at=(F,n,f,fd,clear=true)=>{lens(n,f,clear);enter(F);common(fd);frame.push()};
 const cityAt=(n,f,clear=true,before)=>{lens(n,f,clear);enter(CITYF);const k=strike(t);CITY.light(LV,k);frame.fog[3]*=mix(.42,1,ss(57.6,61,b))*mix(1,1.25,ss(50.3,52,b)*(1-ss(57.6,60,b)));LEAF.hills(b);LEAF.print(b,b<56?0:1);frame.push();STORM.draw(CITY.SKY,sky(56,58,59.6,.56),AX,TN,ASP);if(before){before();LEAF.print(b,1);frame.push()}CITY.city(E,cw,k,attention(b,56));if(b>45)LINE.draw('hills',b)};
 // coming down between the hills we lose sight of the skyline behind them before it is dropped at 52.4
 const skylineAt=(flip,n=40,clear=true)=>{flip?lens(n,2e4,clear):lens(20,9000,clear);enter(PLAINF,flip);if(!flip&&b>51.2)E=add(E,[0,1,0],600*sss(51.2,52.35,b));CITY.light(LV);frame.key[3]*=shade;frame.fog[3]=flip?1.6e-4:mix(.00095,3.2e-4,ss(46.5,49,b)*(1-ss(50.2,51.1,b)));frame.push();CITY.skyline(E,cw)};
 const lastLand=()=>{if(!one)return yardAt();land('last',PLAINF,Math.min(4e-4,FOGN(b)*1.2),{flip:true,set:()=>LEAF.yard(b)});LINE.draw('last',b)};
 // what stands on the second plain, in the same depth as the plain
 const yardAt=()=>{enter(PLAINF,true);CITY.light(LV);frame.fog[3]=Math.min(4e-4,FOGN(b)*1.2);LEAF.yard(b);frame.push();CITY.yard(E,cw)};
 // the land that goes on everywhere (31_land). k: which piece; F: where it lies; fd: fog per unit; set: what is turned
 // even: the valley is lit no more brightly than the rest, except while she can be seen
 const one=WITH.one&&LEAF.loose(b)>0,even=1-.28*LEAF.loose(b),land=(k,F,fd,{flip=false,lv=1,set=null,how,q=cw}={})=>{enter(F,flip);CITY.light(LV*lv);frame.fog[3]=fd;frame.paper[0]=0;if(set)set();frame.push();LAND.draw(k,E,q,how)};
 // Each layer has a depth of its own; L goes from the far one to the near one. Painted in that order, most of the picture is worked out two or three times over. While pages are loose the near
 // layer therefore comes first, and the others stay out of what it has filled: the same picture for less work
 const layers=(...L)=>{if(!one)return L.forEach(f=>f());for(let k=L.length-1;k>=0;k--){L[k]();if(k)filled()}gl.disable(gl.STENCIL_TEST)};
 // the same for what shares one depth
 const joint=(n,f,...L)=>{lens(n,f);for(const g of one?L.reverse():L)g()};
 // the wheel (34_wheel). What lies down between its pages comes out of the haze as we get there
 const wheelAt=()=>{enter(null);common(FOGN(b));WHEEL.draw(b)};
 const still=()=>RIDE.rest(b,x=>Q4(x)*gear(48,60,1));
 const plainLand=()=>{if(one){land('plain',PLAINF,Math.min(.0011,FOGN(b)),{q:still(),set:()=>LEAF.first(b)});if(b>43)LINE.draw('plain',b)}};
 const leafAbove=()=>{if(one)land('above',LAND.FACE,.0008,{how:{off:[0,-ROOM_*LEAF.room(b),0]},lv:.55,q:still(),set:()=>LEAF.lid(b,LID_[0],LID_[1],230)})};
 // It is let down over us as the seam comes in sight, at first out of a height where nothing of it is in the picture
 const leafValley=late=>{if(one)land('lid',late?LAND.FACE3:LAND.FACE1,.0014,{lv:.7,q:hw,how:{off:[0,-2400*(1-sss(83,84.6,b))-3e4*Math.pow(1-cl((b-83)/.4),3),0]},set:()=>LEAF.lid(b,[-90,0,140],nrm([.42,0,-.9]),130)})};
 // the last one also goes up, or its other half would stand beside the sighting
 const leafLast=()=>{if(one)land('over2',LAND.FACE2,.00019,{flip:true,lv:.6,how:{off:[0,-2200*LEAF.open(b),0]},set:()=>b<103.4?LEAF.lid(b,[453,0,5480],nrm([-.42,0,-.9]),900):LEAF.lid(b,[220,0,5230],nrm([.75,0,-.66]),900)})};
 // the land along the belt gets up out of the haze while we fall towards it, at first from so far down that nothing of it is in the picture
 const beltLand=()=>{if(!one)return;const f=LFOG(b);land('belt',BELTF,f*mix(9,1,ss(60,61.2,b)),{how:{off:[0,-800*(1-sss(60,61.4,b))-8e3*Math.pow(1-cl((b-60)/.4),3),0]}});if(b<76.2)land('across',BELTF,f,{how:{off:[0,-90*sss(74.7,75.8,b),0]}});if(b>=FOLDED)land('over',LAND.FACEB,f*.8,{lv:.6})};
 // what covers the walls we fall between
 const shaftLand=()=>{if(one){frame.paper[0]=0;frame.push();LAND.draw('shaft',E,cw)}};
 const hallAt=(F,z=0)=>{enter(F);HALL.light(LV,even,HFOG(b),z);LEAF.valley(b);LEAF.print(b,4);frame.push()};
 // the tiers on the end of the valley, what lies across it, and the leaf over it
 const valleyLand=(late,hall)=>{if(!one)return hall();LINE.draw('hall',b);LAND.draw('wall',E,hw);hall();if(b>84)LAND.draw('cross',E,hw,{off:[0,-150*Math.max(sss(91.5,93.4,b)*(1-sss(95.7,97.3,b)),0),0]});leafValley(late)};
 // the land beyond the crease in the last room, left of it: it lies on its side and has a light of its own
 const besideUs=()=>{if(!TWO.on(b)||TWO.whole(b))return;const c=TWO.crease(b),L=TWO.line(c,W,Hh),x1=Math.max(...[0,Hh].map(y=>-(L[1]*y+L[2])/L[0]));if(!(x1>0))return;
  gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,Math.min(W,Math.ceil(x1)+2),Hh);lens(.06,900);
  if(TWO.land(b)){TWO.only(L,W,Hh);enter(TWO.LIES(),true);common(1e-6);frame.lamp[3]=0;frame.mode[3]=.7;frame.push();skyDraw(b,true);CITY.light(LV*ss(115.98,116.35,b));frame.fog[3]=.0012;frame.push();LAND.draw('two',E,Q4(116)*gear(116,126,1));TWO.row(b);frame.mode[3]=0}
  enter(null);ofRoom();lens(.035,60);enter(null);frame.push();roomDraw(b,t,true);gl.disable(gl.SCISSOR_TEST)},ofRoom=()=>roomLight(b<60?0:.8*ss(116,117,b)*(1-ss(117.6,120.5,b)));
 const roomP=()=>{enter(null);besideUs();enter(null);ofRoom();lens(.035,60);enter(null);frame.push();roomDraw(b,t)};
 const roomy=b<7.25||b>=115.9;if(roomy&&(b<4.6||b>118.3)){roomP();return}
 lens(1,10);enter(b<42?null:LATE?ARCHF:PRESSF);common(1e-6);frame.push();skyDraw(b);
 // from 43.2 the city has its depth to itself, as it does once the plain is gone, so that no ridge changes places with the skyline. At 43.2 the roll hides them both
 if(b<OFF_PLAIN){const hills=clear=>{if(b>20)cityAt(20,12000,clear);leafAbove()},fd=RIDE.alike(b,FOGN(b),.0060),near=()=>at(null,.035,9000,fd,false),plain=()=>{at(null,.035,9000,fd);inner(b,one&&(()=>{plainLand();near()}))};
  if(b>43.2)layers(()=>skylineAt(false),()=>hills(true),plain);else layers(()=>one&&b>20?(hills(true),skylineAt(false,40,false)):(skylineAt(false),hills(false)),plain)}
 else if(b<60)layers(()=>{if(b<52.4)skylineAt(false)},()=>{cityAt(1.5,6000,true,b>57.4&&one&&shaftLand);leafAbove()});
 else if(b<FOLDED){const low=b>65.15,n=NEARN(b),hills=clear=>{cityAt(low?3:n,6000,clear,one&&shaftLand);if(b<62.5)leafAbove();if(low){at(PRESSF,3,6000,FOGN(b),false);beltLand()}},floor=clear=>{at(PRESSF,low?.045:n,6000,FOGN(b),clear);press(b);if(!low)beltLand()};
  // near the floor the press needs the finest depth, so the city has one of its own then, with the land that its walls hide
  if(low)layers(()=>hills(true),()=>floor(true));else{hills(true);floor(false)}}
 else if(b<77.3){if(!WITH.one){at(PRESSF,60,9000,FOGH(b));curtains(b)}at(PRESSF,.045,WITH.one?2e5:7000,FOGN(b));press(b);beltLand()}
 else if(b<GATED&&!LATE)layers(()=>{if(b>83){lens(300,1.4e5);hallAt(HALL1);valleyLand(false,()=>HALL.hall(E,hw))}},()=>{
  at(PRESSF,NEARN(b),2e5,FOGN(b));if(b<79.2)press(b);ribbons(b);beltLand();enter(BELTF);HALL.light(LV,even,RIB.fog(b)*1.3);{const h=LEAF.haze(b);frame.fog.set([.013,.006,.008].map((c,k)=>mix(c,h[k],h[3])))}bare();HALL.gate(E,b)});
 else if(b<SHUT){const F=LATE?HALL2:HALL1;lens(.5*F.s,1800*F.s);const z=strike(t);hallAt(F,z);STORM.draw(HALL.SKY,sky(94,95.7,97.2,.34),AX,TN,ASP);
  valleyLand(LATE,()=>HALL.hall(E,hw,z,Math.max(mix(1,.25,ss(91.2,93.6,b)),.95*struck(t,94)*ss(93,94,b)),attention(b,94)));if(b>96){enter(F);HALL.light(LV,even,HFOG(b),z);bare();HALL.door(E,CLOSE(b))}}
 else if(b<PASSED){const z=strike(t),first=b<103.4,lit_=first?sky(100,101.4,102.6,.44):b<105?0:sky(106,106.95,107.5)*(1-ss(107.5,108.7,b)),late=b>102.8,deep=(clear=false)=>lens(40,2e4,clear);
  const half=(k,F)=>{enter(F);HALL.light(LV,1,.0012,z);LEAF.arch(k,b);LEAF.print(b,2+k);frame.push();ARCH.draw(k,E,hw,z,archDim(b,t),b>105,attention(b,k?106:100))},
   ground_=()=>{if(b>107.05)skylineAt(true,40,false);at(null,40,2e4,FOGN(b),false);plainFar(1,b)},storm=()=>{enter(first?ARCHF:ARCH2);HALL.light(LV,1,.0012,z);frame.push();STORM.draw(ARCH.SKY[first?0:1],lit_,AX,TN,ASP)};
  // the last land and the leaf above it hide each other: they share their depth, as they do from 108.9 on without the wheel. The storm is drawn over what lies behind it. On very wide screens a piece of the leaf shows between the hangings until 107.3
  layers(()=>{if(late&&WHEEL.on(b)){deep(true);if(lit_)storm();wheelAt();if(b<107.4)leafLast()}else if(one&&late&&!lit_)joint(40,2e4,ground_,lastLand,leafLast);else{deep(true);if(late){ground_();lastLand()}storm();if(one){deep(!late);leafLast()}}},
  ()=>{lens(1,2600);if(first||!one)half(0,ARCHF);if(b>101.4)half(1,ARCH2);if(!first&&one)half(0,ARCHF);
   if(b<107.05){enter(HALL2);HALL.light(LV,mix(even,.32,ss(98.3,100.2,b)),mix(.0015,.0006,ss(98.2,99.5,b)));bare();HALL.door(E,CLOSE(b))}})}
 else if(b<WHEEL.DOWN&&WHEEL.on(b)){lens(b<110.4?40:4,2e4);wheelAt()}
 else if(b<110)joint(40,2e4,()=>{skylineAt(true,40,false);at(null,40,2e4,FOGN(b),false);plainFar(1,b)},lastLand,leafLast);
 else{const up=one&&b<112.15,n=mix(2,.035,ss(111.5,112.3,b)),near=clear=>at(null,n,up?2e4:9000,FOGN(b),clear),land_=()=>{if(b<114.8)lastLand();if(up)leafLast()}; // up: what hangs above still hides what is behind it
  if(WHEEL.alone(b)){const on=WHEEL.on(b),f=on?2e4:9000,k=1-ss(111.3,112.2,b),h=LEAF.haze(b);lens(n,f);if(on)wheelAt();at(null,n,f,FOGN(b)+WHEEL.veil(b),false);for(let i=0;i<3;i++)frame.fog[i]=mix(frame.fog[i],h[i]*WHEEL.dim(b),k);frame.push();inner(b)}
  else if(up)joint(n,2e4,()=>skylineAt(true,n,false),()=>{near(false);inner(b,()=>{land_();near(false)})});else layers(()=>skylineAt(true),()=>{near(true);inner(b,one&&(()=>{land_();near(false)}));if(!one)land_()})}
 if(roomy){roomP();return}
 // what is left of us
 const S=SELF(b);if(S[0]<-3)return;camAt(t-.06,CB);camAt(t+.06,CC_);const a=CB,c=CC_,w0=(a[6]*c[3]-a[3]*c[6]-a[4]*c[5]+a[5]*c[4])*16.7,w1=(a[6]*c[4]-a[4]*c[6]-a[5]*c[3]+a[3]*c[5])*16.7,w2=(a[6]*c[5]-a[5]*c[6]-a[3]*c[4]+a[4]*c[3])*16.7;
 camAt(t-.12,CC_);const v1=Math.hypot(CAM[0]-CC_[0],CAM[1]-CC_[1],CAM[2]-CC_[2]);camAt(t+.12,CC_);const v2=Math.hypot(CAM[0]-CC_[0],CAM[1]-CC_[1],CAM[2]-CC_[2]),ru=cl(Math.log((v2+.02)/(v1+.02))*1.2,-1,1);
 const x=.42*ss(24,45,b)*(b<100?1:-1.4);lens(.03,20);enter(null);common(0);frame.lamp[3]=0;LEAF.self(b,x,S);frame.push();const s0=BELTS(b);let A=0,B=6,z=mix(1.2,-.2,ss(45,63,b));if(b>66){A=0;B=0;z=1.2}
 R3.set(AX.r,0);R3.set(AX.u,3);R3.set(AX.b,6);selfP.use().tex('prints',prints).v4('pos',x,S[0],S[1],S[2]).v4('flex',cl(w1*.16+w2*.2,-.5,.5),cl(-w0*.22+ru*.2,-.6,.6),.012+.05*Math.abs(ru)+.02*Math.min(1,Math.abs(w1)),1).v4('ink_',A,B,z,0).f('glow',.12);gl.uniformMatrix3fv(selfP.u.R,false,R3);selfM.draw()}
