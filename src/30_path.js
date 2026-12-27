// ---------- the journey: one camera, no cuts. Each region gives a raw pose in its own local terms; the whole thing is then
// sampled 120 times a second of the film's own clock and smoothed there, so joins, ratchets and hand-offs come out as momentum rather than corners.
// pose: {p: world position, f: forward, u: rough up, tn: tan(half fov)}
const bump_=(b,c,w)=>Math.exp(-Math.pow((b-c)/w,2));
const V3=(...k)=>curve(k,true);                               // flowing path through [bar,x,y,z] keys
const mirW=p=>[-p[0],p[1],p[2]],mirD=mirW;                     // the second plain is the first one's mirror image
const toDir=(p,q)=>nrm(sub(q,p));
// ----- the home book, turned by hand at first and then by the machine
const HN_=48,HD_=TAU/HN_;
const TURNS0=[[8,.72],[9,.5],[9.5,.45],[10,.24],[10.25,.24],[10.5,.24],[10.75,.24],[11,.24],[11.25,.24],[11.5,.24],[11.75,.3]];
let TURNS=TURNS0;                                              // on this song's beats, or its half-beats where the film runs fast. Calm: once a beat, two sheets as one if it must
const setTurns=()=>{if(!MAP)return void(TURNS=TURNS0);const n=TURNS0.length,Z=Math.round(Q4(12)),g=!CALM&&Z-Q4(8)<12?.5:1,q=TURNS0.map(([a])=>Math.round(Q4(a)/g)*g);
 if(CALM)for(let k=0;k<n;k++)q[k]=Math.min(q[k],k<n-1?Z-2:Z-1);else{for(let k=1;k<n;k++)q[k]=Math.max(q[k],q[k-1]+g);for(let k=n-1,z=Z;k>=0;k--)z=q[k]=Math.min(q[k],z-g)}
 TURNS=q.map((x,k)=>{const a=barAtQ(x),e=barAtQ(q.find(y=>y>x)??Z);return[a,Math.max(.02,Math.min(TURNS0[k][1],(e-a)*.96))]})};
const homeTurn=b=>{let n=0;for(const[a,d]of TURNS)n+=sss(a,a+d,b);return n+Math.max(0,steps(b)-SEG[2][3])};
// by hand, a page is turned from its free edge: it lifts, rolls back over itself and wipes the next one into view. turn progress 0..1 of page k, or -1
const rollU=(k,b)=>{if(k>9||b<8)return -1;const[a,d]=TURNS[k],u=(b-a)/d;return u>0&&u<1?.85*u+.15*sss(0,1,u):-1};
const homeExp=curve([[8,.25],[12,.27],[16,.36],[24,.55]]);
const homeA=(x,p)=>{const m=v=>Math.PI*Math.pow(Math.min(1,Math.abs(v)*2/HN_),p);if(Math.abs(x)<.5)return m(.5)*Math.sin(x*Math.PI);x-=HN_*Math.floor(x/HN_+.5);return Math.sign(x)*m(x)}; // x: pages past the top
const pageA=(k,b)=>{const x=homeTurn(b)-k-.5;return TAU*Math.floor(x/HN_+.5)+homeA(x,homeExp(b))};   // unwrapped: keeps counting past the bottom
const A0=homeA(-.5,.25);                                       // the room's page lies here, on the right
// ----- the viewer's seat in front of that page
const SEAT=()=>{const e=HD(0,Math.sin(A0),Math.cos(A0)),N=HD(0,Math.cos(A0),-Math.sin(A0));return{e,N,c:add(homeC(),e,RS+PW/2),p:add(add(homeC(),e,RS+PW/2),N,ROOM_D)}};
const roomM=(o,s,cam,mirror)=>{const X=s.e,Y=add(mul(HA,P0U[1]),s.N,-P0F[1]),Z=add(mul(HA,P0U[2]),s.N,-P0F[2]);const q=v=>{const w=add(add(mul(X,v[0]),Y,v[1]),Z,v[2]);return w};const O=sub(s.p,q(ROOM_EYE));const m=v=>mirror?[-v[0],v[1],v[2]]:v;return mBasis(o,m(X),m(Y),m(Z),sub(m(O),cam))};
// head movement in the room: right, up, back (metres), yaw, pitch
const HEAD=curve([[-1,0,0,0,0,0],[.9,0,0,0,0,.01],[2.1,-.03,0,0,.17,.02],[3.1,.02,-.03,-.10,.13,-.07],[4.1,.05,0,-.04,-.12,.02],[5,0,0,0,-.03,0],[5.7,.02,-.02,-.02,.0,-.16],[6.3,.02,0,0,0,-.02],[6.95,.52,.05,.02,.17,0],[7.35,.60,.05,.0,.20,0],[8,.30,.02,0,.10,0],[8.7,.05,0,0,0,0],[10,0,0,-.05,0,0]],true);
const beltW=s=>{const p=BELT(s);return[BX[0]*p[0]+BZ[0]*p[2],p[1],BX[2]*p[0]+BZ[2]*p[2]]};   // press coordinates
const beltT=s=>{const h=Math.max(.5,s*.004);return toDir(beltW(s),beltW(s+h))};
// over the second roll (through it we would be looking down a ribbed tunnel), low across the turning rows to the rim, over the stacks of paper, over the roofs and
// down into the city. H: off the top of our own roll
const OUT=(()=>{const I=(x,d,z)=>IRP(R0+x,d,z),T=RIDE.TOP,H=(x,y,z)=>HW(T[0]+x,T[1]+y,T[2]+z);return V3([43.6,...H(-5.5,0,-.6)],[44,...H(0,0,0)],[44.35,...H(11,1,1.9)],[44.7,...H(24,11,1.2)],[45.1,...H(35,34,-6.5)],[45.5,...H(42,66,8.6-T[2])],[46,...I(124,.092,6.1)],[46.6,...I(165,.140,7.6)],[47.2,...I(250,.215,7.4)],[48,...I(430,.38,19)],[49,...I(660,.60,56)],[49.7,...I(850,.735,120)],...CITY.OVER.map(([b,...p])=>[b,...outP(CITYF,p)]),...[52.1,52.5,53].map(b=>[b,...outP(CITYF,CITY.way(b).p)]))})();
const CITYIN=b=>inP(CITYF,OUT(b));                             // the same, in the city's coordinates
// height of the fall down to the floor, distance of the plunge
const FALL=lcurve([[59.4,CITY.DOWN[1]-CITY.FLOOR],[60.3,CITY.DOWN[1]-CITY.FLOOR],[61,588],[61.8,480],[62.5,338],[63.05,210],[63.55,112],[64.05,46],[64.45,15],[64.9,4.4],[65.4,1.25],[68.4,1.0]]);
// onto the mirrored plain: low and from one side, across its middle, so that it is a place with things standing in it and never a disc seen from above
function diveP(b){return add(mirW(homeC()),nrm(mixv(mixv(AWAY_,nrm([.42,-1.35,.80]),sss(108.7,110.6,b)),[HA[0]*.35,-.30,1],sss(110.5,112.2,b))),DIVE(b))}
const DIVE=lcurve([[108.3,5250],[109.2,4050],[110.1,3000],[110.7,2250],[111.2,1450],[111.9,430],[112.5,95],[113.1,26],[113.7,9]]);
const BELTS=curve([[67,1],[68.1,1],[69.0,4.4],[69.7,4.4],[70,3.1],[70.3,3.0],[74,3.0],[75.45,3.0],[75.6,3.5],[75.75,5.6],[75.92,14],[76.3,95],[76.8,330],[77.6,820],[78.4,1900],[79.2,4300],[80,8200],[81,15500],[82,23500],[83,31600],[84,39800],[85,48400],[86.4,61000],[87.4,69500]],true);
const BELTH=lcurve([[67.6,.62],[68.6,1.6],[69.4,RIDE.EYEY-1.2],[75.7,RIDE.EYEY-1.1],[75.88,8.6],[76.4,10.5],[76.8,13],[77.6,28],[78.6,190],[80,1300],[82,2900],[83.6,2500],[85,2300],[87,2600]]);
const beltE=b=>add(beltW(BELTS(b)),[0,1,0],BELTH(b));          // the camera over the belt
// through the gate and up through the hall, in the hall's coordinates. V, where the props close round the dark, is held from 93.7 to 95.5
const HALLIN=V3(...[84.4,85,85.6,86.1].map(b=>[b,...inP(HALL1,outP(PRESSF,beltE(b)))]),[87.2,-322,-176,140],[88.2,-250,-124,108],[89.2,-186,-80,79],[90.2,-128,-46,54],[91.2,-74,-22,31],[92.1,-32,-8,13],[92.9,-9,-2,3.6],[93.7,0,0,0],[94.9,.35,.06,-.2],[95.5,.25,.05,0],[96,.2,.3,5],[96.5,0,1,19]);
// backwards out of the hall, through the city of arches and over it, in the coordinates of that city
const HA2=p=>inP(ARCHF,outP(HALL2,p)),PLAZA=inP(ARCHF,mirW(homeC())),RETREAT=V3(...[[94.9,.35,.06,-.2],[95.5,.25,.05,0],[96,.2,.3,5],[96.5,0,1,19],[97,0,2,41],[97.5,...HALL.DOOR],[97.9,0,5,84]].map(([b,...p])=>[b,...HA2(p)]),...ARCH.AWAY,...[109.1,109.6].map(b=>[b,...inP(ARCHF,diveP(b))]));
const GATEI=add(GATEH,[0,70,0]);                               // what we steer by: the middle of the gate
// a pose given in the coordinates of a place. The hall is wherever it stands at bar b
const from=(F,o,b)=>{if(b>=SHIFT)F=HALL2;return{p:outP(F,o.p),f:outD(F,o.f),u:outD(F,o.u),tn:o.tn}};
// ----- raw regions
const REG=[
 [-99,b=>{const s=SEAT(),h=HEAD(b),br=Math.sin((tOf(b)-PH)*1.35)*.006;const yaw=h[3],pt=h[4];const f=add(add(mul(s.N,-Math.cos(yaw)*Math.cos(pt)),s.e,Math.sin(yaw)*Math.cos(pt)),HA,Math.sin(pt));
   const pull=ss(10.2,12,b);return{p:add(add(add(s.p,s.e,h[0]-pull*.55),HA,h[1]+br),s.N,h[2]-pull*.42),f:nrm(add(f,s.e,-pull*.35)),u:HA,tn:.62}}],
 [11.7,b=>{ // caught in the wedge between two pages, carried round, then out along the axle into the gap between books
   const c=ss(11.55,11.88,b),ka=(pageA(10,b)+pageA(9,b))/2+.0,x=curveAX(b),rho=curveRho(b),orb=ss(15.6,21.4,b);const A=mix(mix(-.70,ka,c),TAU,sss(15.4,21.2,b));const p=POL(A,rho,x);
   const inn=mul(HD(0,Math.sin(A),Math.cos(A)),-1),tan=HD(0,Math.cos(A),-Math.sin(A));const w1=ss(13.6,15.6,b),w2=ss(16,17.4,b),w3=ss(20.2,22.4,b);
   let f=nrm(add(inn,HA,.12)),u=HA;f=mixv(f,nrm(add(add(HA,inn,.55),tan,.1)),w1);u=mixv(u,mul(inn,-1),w1);f=mixv(f,nrm(add(add(mul(tan,1),inn,.62),HA,.18)),w2);u=mixv(u,HA,w2);
   f=mixv(f,nrm(add(add(mul(HN,mix(.10,-.42,ss(21.4,22.8,b))),HA,.8),HB,-.8)),w3);u=mixv(u,HN,ss(21.1,22.7,b));return{p,f:nrm(f),u:nrm(u),tn:mix(.62,.74,ss(12,13,b))}}],
 [23.2,b=>{const p=FIELDP(b),t=FIELDL(b);return{p,f:toDir(p,t),u:HN,tn:.70}}],
 [31.2,b=>RIDE.queue(b)],                                       // in the line. Its start and width (WID[3]) are set in buildPath: 30.8 and 1 with the act
 [39.75,b=>RIDE.pose(b)],                                       // a tooth of the wheel
 [43.95,b=>{ // let go at the top, across the plain, over the rim, toward the lights
   const p=OUT(b),t=toDir(p,OUT(b+.12)),see=ss(48.3,50.6,b);let u=nrm(mixv(HA,HN,ss(43.4,44.8,b))),f=nrm(mixv(t,toDir(p,outP(CITYF,[60,30,-160])),see));
   return{p,f,u,tn:mix(mix(.86,.90,ss(44,46,b)),.56,ss(48.8,51.8,b))}}],
 [51.9,b=>from(CITYF,CITY.way(b))],
 [60.2,b=>{ // the fall. like a leaf: it swings, tips, and lands on its back
   const d=FALL(b),k=ss(64.35,65.3,b),q=1-ss(62.4,63.5,b),on=ss(60.3,61.7,b),sw=Math.sin((b-59)*2.35)*on*q,th=mix(-1.45+.32*Math.sin((b-59)*2.9)*q,1.02,sss(64.05,65.15,b)),h=nrm([.12*sw,0,-1]),f=add(mul(h,Math.cos(th)),[0,1,0],Math.sin(th)),u=add(mul(h,-Math.sin(th)),[0,1,0],Math.cos(th)),early=1-sss(60,61.7,b);
   return from(PRESSF,{p:[sw*5,d+.35,3*(1-Math.cos((b-59)*1.9))*on*q],f:nrm(mixv(f,[0,-.08,-1],early)),u:rotv(nrm(mixv(u,[0,1,0],early)),nrm(f),sw*.42*(1-early)*(1-k)),tn:mix(.56,.80,ss(60.4,63,b))})}],
 [67.6,b=>{ // one page among thousands
   const s=BELTS(b),T=beltT(s),q=beltW(s),h=BELTH(b);const p=add(q,[0,1,0],h+RIDE.jolt(b));const lie=1-ss(67.8,69.2,b);
   const far=ss(76.6,79,b);let f=nrm(add(T,[0,1,0],mix(mix(-.02,-.13,ss(75.5,76.3,b)),.02,far)));
   // a brick: we look along the course at the ones beside us
   const[gy,lk]=RIDE.glance(b);f=rotv(f,[0,1,0],-gy-LEAF.haul(b));f=nrm(add(mul(f,Math.cos(lk)),[0,1,0],Math.sin(lk)));f=nrm(mixv(f,nrm([0,.86,-.5]),lie));
   const tw=WITH.hold?ss(81.5,83.5,b):ss(80.6,82.6,b);f=nrm(mixv(f,toDir(p,inP(PRESSF,outP(HALL1,GATEI))),tw));return from(PRESSF,{p,f,u:nrm(mixv(nrm(add([0,1,0],T,-.9*Math.sin(lk))),nrm([0,.5,.86]),lie)),tn:mix(.80,.70,far)})}],
 [85.4,b=>{ // between the towers, and up among the props to the place where nothing stands
   const p=HALLIN(b),f=nrm(mixv(toDir(p,GATEI),toDir(p,[0,0,-170]),sss(84.6,86,b)));return from(HALL1,{p,f,u:[0,1,0],tn:mix(.70,.62,ss(86,88.5,b))},b)}],
 [95.4,b=>{ // the retreat that shows what it was; the arches twice; over the roofs and through the wheel
   const p=RETREAT(b),y=ARCH.TURN(b),h=sss(98.4,99.9,b),lk=[Math.sin(y),mix(-.03,.045,h),-Math.cos(y)];let f=nrm(mixv(toDir(p,HA2([0,0,-170])),lk,sss(98.4,99.7,b)));f=nrm(mixv(f,toDir(p,PLAZA),sss(107.1,108.2,b)));
   return from(ARCHF,{p,f,u:[0,1,0],tn:mix(mix(.62,ARCH.TN,ss(97.6,100,b)),.62,ss(107.1,108.7,b))})}],
 [109,b=>{const p=diveP(b);return{p,f:toDir(p,mirW(homeC())),u:nrm(mixv(HN,mirD(HA),ss(109.6,112.2,b))),tn:mix(.62,.80,ss(108.4,109.8,b))}}],
 [113.2,b=>{const s=SEAT();const d=lcurveSeat(b);const p=add(add(s.p,s.N,d),HA,-.3*d),off=1-ss(113.4,115,b);const f=toDir(p,add(s.c,HA,-d*.1));return{p:mirW(p),f:mirD(f),u:mirD(HA),tn:mix(.76,.62,ss(113.6,115.2,b))}}],
 [115.6,b=>{const s=SEAT(),h=HOMEHEAD(b),br=Math.sin((tOf(b)-PH)*1.1)*.005;const f=add(add(mul(s.N,-Math.cos(h[3])*Math.cos(h[4])),s.e,Math.sin(h[3])*Math.cos(h[4])),HA,Math.sin(h[4]));return{p:mirW(add(add(add(s.p,s.e,h[0]),HA,h[1]+br),s.N,h[2])),f:mirD(nrm(f)),u:mirD(HA),tn:.62}}],
];
const WID=[0,.8,1.6,1.3,.8,.5,.9,.9,1.4,.9,.5,.8,.9,.8];              // width in bars of each hand-over
const curveAX=curve([[11.5,0],[13.4,-.25],[15.2,.3],[16.2,1.42],[20.4,1.5],[24,1.6]]);
const curveRho=curve([[11.5,2.7],[12.4,3.25],[13.6,2.55],[15.4,3.0],[16.6,2.5],[18.4,1.75],[20.2,1.9],[21.4,3.6],[22.6,7.2],[24,13]]);
const L3=(...k)=>{const f=V3(...k);return b=>{const v=f(b);return IRP(R0+v[0],v[1]/R0,v[2])}};
const FIELDP=L3([22.6,1.6,0,7],[24,1.9,-1.2,14],[25.6,2,-5,27],[27.4,8,-13,37],[29,22,-14,22],[30.2,34,-9.6,10],[31,39.2,-7.5,5.5],[32,40.2,-7.1,4.8]);
const FIELDL=L3([22.6,9,-3,13],[24,16,-6,10],[25.6,3,1.5,2],[27.4,9,0,0],[29,46,-7,3],[30.2,54,-6.8,5],[31,60,-6.8,5.2],[32,66,-6.8,5.0]);
const PRESS=[45.4,100.6,142,183.4];
const lcurveSeat=lcurve([[112.8,14],[113.4,6.5],[114,2.2],[114.6,.55],[115.3,.06],[115.9,.004]]);
const HOMEHEAD=curve([[115,0,0,0,0,0],[117.6,0,0,0,0,0],[118.6,.10,.0,0,-.06,0],[119.8,-.02,0,0,.14,0],[121.4,0,0,0,.10,.05],[123.0,.02,0,-.08,-.06,.02],[124.3,.06,.02,-.62,-.02,.10],[125.2,.06,.02,-.66,-.02,.10],[126.4,.02,0,-.10,.10,-.02],[127.2,.05,0,-.22,.20,-.07],[128.2,.05,0,-.24,.20,-.07],[131,0,0,-.10,.05,0]],true);
const rawPose=b=>{let i=REG.length-1;while(i>0&&b<REG[i][0]-WID[i]/2)i--;let P=REG[i][1](b);
 if(i>0&&b<REG[i][0]+WID[i]/2){const w=sss(REG[i][0]-WID[i]/2,REG[i][0]+WID[i]/2,b),Q=REG[i-1][1](b);P={p:mixv(Q.p,P.p,w),q:qMix(qLook(Q.f,Q.u),qLook(P.f,P.u),w),tn:mix(Q.tn,P.tn,w)}}
 return{p:P.p,q:P.q||qLook(P.f,P.u),tn:P.tn}};
// ----- sample, smooth, play back
const HZ=120,TB0=-.5,NSH=(PH+SHIFT*BAR-TB0)*HZ;let TBL=null,NS=0;   // NSH: the sample at which the coordinates pass from one place of the hall to the other
const SMOOTH=curve([[-1,.16],[7.2,.16],[8,.10],[11,.12],[13,.10],[24,.30],[38,.22],[40,.13],[44,.20],[50,.26],[58,.42],[63,.16],[65,.14],[68,.16],[77,.26],[84,.34],[89,.26],[92,.30],[96,.34],[100,.40],[108,.34],[112,.18],[115,.10],[116,.14],[131,.16]]);
const SH_=new Float64Array(8),shifted=(T,j,late,o)=>{o.set(shiftP([T[j],T[j+1],T[j+2]],late),0);o.set(shiftQ([T[j+3],T[j+4],T[j+5],T[j+6]],late),3);o[7]=T[j+7]};
// with the act (WITH.again) the hand-over to the line (REG[3], WID[3]) is earlier and shorter, so that we stand in it before the first round goes past us
// where the film runs fast the view turns over a wider window, so a glance stays a glance; the position keeps its line, it has things to miss
function buildPath(){[REG[3][0],WID[3]]=WITH.again?[30.8,1]:[31.2,1.3];NS=Math.ceil((246+1.5)*HZ);const R=new Float64Array(NS*8),O=new Float64Array(NS*8);let last=null;
 for(let i=0;i<NS;i++){const s=rawPose((TB0+i/HZ-PH)/BAR);let q=s.q;if(last&&i-1<NSH&&i>=NSH)last=shiftQ(last,true);if(last&&q[0]*last[0]+q[1]*last[1]+q[2]*last[2]+q[3]*last[3]<0)q=q.map(x=>-x);last=q;R.set([s.p[0],s.p[1],s.p[2],q[0],q[1],q[2],q[3],s.tn],i*8)}
 for(let i=0;i<NS;i++){const bi=(TB0+i/HZ-PH)/BAR,sg=RIDE.alike(bi,SMOOTH(bi),.24*RIDE.due().r)*HZ,sq=sg*Math.max(1,speedAt(bi)),K=Math.ceil(sq*2.6);let W=0,Wq=0;const a=[0,0,0,0,0,0,0,0],i8=i*8;for(let k=-K;k<=K;k++){const n=cl(i+k,0,NS-1),j=n*8,w=Math.exp(-.5*k*k/(sg*sg)),v=sq>sg?Math.exp(-.5*k*k/(sq*sq)):w;W+=w;Wq+=v;if((n>=NSH)!=(i>=NSH)){shifted(R,j,i>=NSH,SH_);for(let c=0;c<3;c++)a[c]+=w*(SH_[c]-R[i8+c]);const g=SH_[3]*R[i8+3]+SH_[4]*R[i8+4]+SH_[5]*R[i8+5]+SH_[6]*R[i8+6]<0?-v:v;for(let c=3;c<7;c++)a[c]+=g*SH_[c];a[7]+=v*R[j+7];continue}
  for(let c=0;c<3;c++)a[c]+=w*(R[j+c]-R[i8+c]);for(let c=3;c<8;c++)a[c]+=v*R[j+c]}
  for(let c=0;c<3;c++)O[i8+c]=R[i8+c]+a[c]/W;const l=Math.hypot(a[3],a[4],a[5],a[6])||1;
  O.set(LEAF.lean([a[3]/l,a[4]/l,a[5]/l,a[6]/l],bi),i8+3);O[i8+7]=a[7]/Wq}TBL=O}    // the lean comes last: smoothed, it would reach into a sighting on a fast song
const P4=new Float64Array(32);let LATE=false;                      // LATE: which place of the hall the last camera was given in
const camAt=(t,o)=>{const x=cl((filmT(t)-TB0)*HZ,1,NS-3),i=x|0,u=x-i,T=TBL,u2=u*u,u3=u2*u;LATE=x>=NSH;let S=T,at=(i-1)*8;
 if(i+2>=NSH&&i-1<NSH){for(let k=0;k<4;k++){const j=(i-1+k)*8;if((i-1+k>=NSH)!=LATE){shifted(T,j,LATE,SH_);let d=0;const r=(LATE?Math.ceil(NSH):Math.ceil(NSH)-1)*8;for(let c=3;c<7;c++)d+=SH_[c]*T[r+c];if(d<0)for(let c=3;c<7;c++)SH_[c]*=-1;P4.set(SH_,k*8)}else for(let c=0;c<8;c++)P4[k*8+c]=T[j+c]}S=P4;at=0}
 const w0=-.5*u3+u2-.5*u,w1=1.5*u3-2.5*u2+1,w2=-1.5*u3+2*u2+.5*u,w3=.5*u3-.5*u2;
 for(let c=0;c<8;c++)o[c]=w0*S[at+c]+w1*S[at+8+c]+w2*S[at+16+c]+w3*S[at+24+c];const l=Math.hypot(o[3],o[4],o[5],o[6]);for(let c=3;c<7;c++)o[c]/=l;return o};
