// ---------- the journey: one camera, no cuts. Each region gives a raw pose in its own local terms; the whole thing is then
// sampled 120 times a second of the film's own clock and smoothed there, so joins, ratchets and hand-offs come out as momentum rather than corners.
// pose: {p: world position, f: forward, u: rough up, tn: tan(half fov)}
const bump_=(b,c,w)=>Math.exp(-Math.pow((b-c)/w,2));
const V3=(...k)=>curve(k,true);                               // flowing path through [bar,x,y,z] keys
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
const LAP=()=>[-18200,-200750,128000];                         // the crest of a pleat in her lap, where lost pages land. garPt gives the cloth's height
const BX=nrm([52,0,-16]),BZ=cross(BX,[0,1,0]);                 // the belt runs this way, toward her hand
const LW_=(x,y,z)=>{const l=LAP();return[l[0]+BX[0]*x+BZ[0]*z,l[1]+y,l[2]+BX[2]*x+BZ[2]*z]};
const beltW=s=>{const p=BELT(s);return LW_(p[0],p[1],p[2])};
const beltT=s=>{const h=Math.max(.5,s*.004);return toDir(beltW(s),beltW(s+h))};
// ----- the figure that finds us: walks its aisle, carries us to the mesh
const CARRY=curve([[24,37],[32.2,37],[33.2,40],[36,62.5],[37,63],[40,63]]);
const CTURN=curve([[24,Math.PI],[31.8,Math.PI],[33,0.0],[36,0],[36.8,Math.PI/2],[44,Math.PI/2]]);
const carrier=b=>{const x=CARRY(b),a=CTURN(b);return{x,fwd:HD(Math.cos(a),Math.sin(a),0),base:IRP(R0+x,AISLE/R0,-1.2),up:HN}};
// ----- the ride through four meshing books, half a turn each
const RIDE_X=63,rideSc=(R0+RIDE_X)/R0;
const ride=b=>{const u=cl(b-40,0,3.5),i=Math.min(3,Math.floor(u)),v=u-i,row=i+1,s=row%2?-1:1,A=-Math.PI/2+s*v*Math.PI,rho=mix(3.72,3.5,Math.sin(v*Math.PI))*rideSc;
 const off=row*PITCH*rideSc;return HW(RIDE_X,off+rho*Math.sin(A),rho*Math.cos(A))};
const rideT=b=>toDir(ride(b-.03),ride(b+.03));
let LASH0=null,OUT=null,FACEP=null;                             // filled once the face is loaded
const pathInit=()=>{const L=lashList(-1,1,true),want=FU([-11.75,1.05,1.2]);LASH0=L[0];for(const l of L)if(len(sub(l.p,want))<len(sub(LASH0.p,want)))LASH0=l;
 const u=LASH0.up,side=nrm(cross(u,[0,0,1])),nn_=nrm(cross(side,u)),at=k=>add(add(add(LASH0.p,u,LASH0.h*k),side,-60),nn_,mix(640,600,ss(.1,.5,k))),I=(x,d,z)=>IRP(R0+x,d,z);
 // low across the turning rows to the rim, over the teeth, up a lash, out
 OUT=V3([44,...I(64,.0262,6.6)],[44.6,...I(68,.0315,7.4)],[45.2,...I(80,.047,6.3)],[46,...I(118,.092,6.1)],[46.6,...I(165,.140,7.6)],[47.2,...I(250,.215,7.4)],[48,...I(430,.38,19)],[49,...I(660,.60,56)],[49.7,...I(850,.735,120)],[50.2,...I(1150,.80,190)],[50.8,...at(.10)],[51.75,...at(.55)],[52.6,...at(1.08)],[53.2,-13100,2700,4700],[53.75,-12000,4000,6200],[54.3,-9000,4600,6900],[54.8,-5400,3300,7700],[55.25,-4300,900,10400],[55.7,-6800,-3200,17800],[56.1,-11600,-7800,28500],[56.6,-15800,-11800,39500],[57.2,-17700,-13600,45000],[57.9,-18300,-14600,47200],[59,-18600,-17500,49500]);
 // up her: throat, chin, lips, nose, the closed eye. Clearances in face units above the surface
 const F=(x,y,c)=>{const n=face.normal(x,y),z=face.height(x,y);return FU([x+n[0]*c*.6,y+n[1]*c*.6,z+c])};
 FACEP=V3([86.9,...FU([20,-78,66])],[87.8,...FU([14,-60,47])],[88.5,...FU([9,-47,33])],[89.1,...FU([5,-38.5,Math.max(14,face.height(4,-34)+3.2)])],[89.6,...F(4.6,-31,3.6)],[90.1,...F(4.9,-24.6,3.1)],[90.6,...F(4.9,-18.2,3.0)],[91.05,...F(3.9,-11,3.0)],[91.45,...F(.4,-5,2.6)],[91.85,...F(-4.2,-2.2,2.2)],[92.25,...F(-6.9,-1.6,1.6)],[92.9,...F(-7.7,-1.45,1.25)],[94,...F(-7.95,-1.35,1.45)],[95.2,...F(-8.1,-.9,1.95)],[96.2,...F(-8.3,-.3,2.6)])};
// distances of the great fall, the retreat and the plunge, all in equal multiplications
const FALL=lcurve([[57.7,2.01e5],[58.4,1.96e5],[59.25,1.74e5],[60.2,1.33e5],[61.2,79000],[61.9,34000],[62.5,11500],[63.05,2900],[63.55,520],[64.05,84],[64.45,16],[64.9,4.4],[65.4,1.25],[68.4,1.0]]);
const BACK=lcurve([[95.4,2150],[96,2750],[97,7000],[98,24000],[99,68000],[99.8,112000],[100.6,122000],[102,104000]]);
const DIVE=lcurve([[107.6,1.55e5],[108.2,1.42e5],[109,66000],[109.8,21000],[110.5,6600],[111.2,1900],[111.9,430],[112.5,95],[113.1,26],[113.7,9]]);
const BELTS=curve([[68,3],[68.6,4],[70,45.4],[72,100.6],[73.5,142],[75,183.4],[76,222],[76.8,360],[77.6,820],[78.4,1900],[79.2,4300],[80,8200],[81,15500],[82,23500],[83,30500],[83.8,33600],[84.5,34400],[86,34700]],true);
const BELTH=lcurve([[68,.62],[76,.8],[76.8,3.2],[77.6,26],[78.6,190],[80,1300],[82,2900],[83.6,2000],[84.6,1150],[86,1150]]);
const handAt=curve([[60,0,0,0],[84.6,0,0,0],[85.4,-1.5,9,3],[86.3,-7,62,-8],[87.2,-14,122,-30],[88.2,-20,150,-46],[90,-22,154,-50]]); // how far her hand has risen, face units
const HAND0=()=>beltW(41600);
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
 [31.2,b=>{ // held
   const c=carrier(b),r=ss(36.2,37.6,b),insp=Math.sin(ss(30.8,32.2,b)*Math.PI*2)*.16;const head=add(c.base,HN,6.35);const d=mix(1.95,3.1,r),h=mix(4.55,6.9,r);
   const bob=Math.sin(paced(b,32,37)*TAU/4)*.05*ss(32.6,33.2,b)*(1-ss(35.8,36.2,b));const p=add(add(c.base,c.fwd,d-.35*ss(30.6,31.4,b)*(1-ss(31.6,32.2,b))),HN,h+bob);
   const upw=ss(33.0,33.8,b)*(1-ss(34.7,35.5,b));let f=toDir(p,add(add(head,HN,upw*1.25),cross(HN,c.fwd),upw*.45));
   // swung round by its hands to face the wheels
   const sw=sss(35.9,37.15,b);f=rotv(f,HN,-Math.PI*sw);f=nrm([f[0],f[1],mix(f[2],-.75,sw)]);return{p,f:nrm(f),u:rotv(HN,f,insp),tn:mix(.70,.80,upw)}}],
 [37.4,b=>{const p=NIPP(b),w=ss(38.6,40,b);return{p,f:nrm(mixv(nrm([HA[0]*.35-HN[0],HA[1]*.35,-1+.0]),add(mul(HN,-1),HB,.25),w)),u:nrm(mixv(HA,HA,w)),tn:mix(.74,.86,w)}}],
 [40,b=>{const f=rideT(b),bb=nrm(add(f,HB,.35)),d=dot(bb,HA),h=nrm(add(bb,HA,-d));   // first lap facing the way we go, second lap looking along the axle
   const a=1.22*sss(41.7,42.35,b)*(1-sss(42.95,43.5,b));return{p:ride(b),f:add(mul(h,Math.cos(a)),HA,Math.sin(a)),u:add(mul(HA,Math.cos(a)),h,-Math.sin(a)),tn:.88}}],
 [43.5,b=>{ // thrown down the length of the spindles, over the rim, up a lash, out
   const p=OUT(b),t=toDir(p,OUT(b+.12)),lash=ss(48.7,50.3,b);let f=t,u=nrm(mixv(HA,HN,ss(43.4,44.8,b)));
   // up a robe that is a lash: face it, keep it upright, look a little way ahead up the cloth
   const kc=dot(sub(p,LASH0.p),LASH0.up)/LASH0.h;u=nrm(mixv(u,LASH0.up,lash));f=nrm(mixv(t,toDir(p,add(LASH0.p,LASH0.up,LASH0.h*(cl(kc,-.2,1.1)+mix(.55,.22,ss(51,52.2,b))))),lash));
   const bank=(.34*bump_(b,45.35,.42)-.40*bump_(b,46.55,.45)+.22*bump_(b,47.6,.4));u=rotv(u,f,bank);const back=sss(51.8,53.3,b);const tgt=mixv(mixv(add(LASH0.p,LASH0.up,LASH0.h*.8),[8400,-500,2400],ss(53.3,54.5,b)),[2200,-2600,3000],ss(54.9,56.2,b));f=nrm(mixv(f,toDir(p,tgt),back));u=nrm(mixv(u,[.10,1,0],ss(51.9,53.5,b)));
   return{p,f,u,tn:mix(.86,mix(.9,.52,ss(54.9,56.6,b)),ss(44,46,b))}}],
 [57.8,b=>{ // the fall. like a leaf: it swings, tips, and lands on its back
   const d=FALL(b),k=ss(64.35,65.3,b),q=1-ss(62.4,63.5,b);const sw=Math.sin((b-59)*2.35)*ss(59,60.4,b)*q;const L=LW_(0,0,0),E0=nrm(sub([-18600,-17500,49500],L));const dir=nrm(add(add(E0,[1,0,0],sw*.16),[0,0,1],Math.cos((b-59)*1.9)*.10*ss(59.4,60.6,b)*q));
   const p=add(add(L,dir,d),[0,1,0],.35);const th=mix(-1.45+.32*Math.sin((b-59)*2.9)*q,1.02,sss(64.05,65.15,b));const h=nrm([.12*sw,0,-1]),f=add(mul(h,Math.cos(th)),[0,1,0],Math.sin(th)),u=add(mul(h,-Math.sin(th)),[0,1,0],Math.cos(th));
   const early=1-sss(58.35,60.25,b);return{p,f:nrm(mixv(f,toDir(p,[2200,-2600,3000]),early)),u:rotv(nrm(mixv(u,[.1,1,0],early)),nrm(f),sw*.42*(1-early)*(1-k)),tn:mix(.58,.80,ss(60,63,b))}}],
 [67.6,b=>{ // one page among thousands
   const s=BELTS(b),T=beltT(s),q=beltW(s),h=BELTH(b);let sq=0;for(const r of PRESS)sq=Math.max(sq,Math.exp(-Math.pow((s-r)/2.2,2)));const p=add(q,[0,1,0],h-sq*.30);const lie=1-ss(67.8,69.2,b);
   const far=ss(76.6,79,b);let f=nrm(add(T,[0,1,0],mix(-.13,.02,far)+.10*Math.exp(-Math.pow((b-70)*1.6,2))));
   // four rollers, four ways to meet one: head on; past the keeper who turns it; on our back as the plate comes down; flat, then looking back
   f=rotv(f,[0,1,0],-.82*bump_(b,71.15,.45));const lk=.42*bump_(b,72.02,.24)+1.12*bump_(b,73.44,.40);f=nrm(add(mul(f,Math.cos(lk)),[0,1,0],Math.sin(lk)));f=nrm(mixv(f,nrm([0,.86,-.5]),lie));
   const bk=ss(74.9,75.4,b)*(1-ss(76.1,76.9,b));f=rotv(f,[0,1,0],bk*2.5);const tw=ss(80.6,82.6,b);f=nrm(mixv(f,toDir(p,add(HAND0(),HR_([0,mix(0,5,ss(82.5,84.4,b)),-12]))),tw));return{p,f,u:nrm(mixv(nrm(add([0,1,0],T,-.9*Math.sin(lk))),nrm([0,.5,.86]),lie)),tn:mix(.80,.70,far)}}],
 [84.4,b=>{ // lifted
   const o=FU(handAt(b)),q=add(add(HAND0(),o),handEye());const dn=ss(84.8,85.6,b)*(1-ss(86.2,87.3,b));let f=mixv(toDir(q,add(add(HAND0(),o),handLook())),nrm([.25,-.86,-.42]),dn);f=mixv(f,toDir(q,FU([2,AIMY(b),8])),ss(86.1,86.9,b));return{p:q,f:nrm(f),u:nrm([.12,1,-.15]),tn:.74}}],
 [87.3,b=>{const p=FACEP(b),t=toDir(p,FACEP(Math.min(96,b+.28)));const y=p[1]/1000,x=p[0]/1000;const land=ss(91.2,92.1,b);let f=nrm(add(nrm(mixv(t,[0,.55,-.2],.35)),[0,0,-1],.42));f=nrm(mixv(toDir(p,FU([mix(2,6,ss(87.5,88.8,b)),AIMY(b),8])),f,ss(88.75,89.65,b)));f=nrm(mixv(f,toDir(p,FU([-6.5,1,3])),.62*ss(89.4,90.3,b)));f=nrm(mixv(f,toDir(p,FU([-8.3,mix(-1.7,-.2,ss(94.2,96,b)),1.7])),land));return{p,f,u:nrm(mixv([.0,.55,.85],[0,1,.05],land)),tn:mix(.78,.66,land)}}],
 [95.5,b=>{ // the retreat that shows what it was
   const d=BACK(b),c=mixv(FU([-8.3,-.3,0]),[0,-9000,0],ss(96.6,99.2,b));const az=mix(0,.16,ss(97,100,b))-.62*ss(100.2,103,b),el=mix(0,.03,ss(97,100,b))-.12*ss(100.5,103,b);c[2]=IZ;const dir=nrm([Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)]);const p=add(c,dir,d);return{p,f:mul(dir,-1),u:nrm([-.10*ss(97,99,b)*(1-ss(100,102,b)),1,0]),tn:mix(.66,.55,ss(97,99.5,b))}}],
 [102,b=>{const p=HUGEP(b),t=HUGEL(b);return{p,f:toDir(p,t),u:nrm([.12*Math.sin((b-102)*.9),1,0]),tn:mix(.55,.66,ss(102,104,b))}}],
 [107.6,b=>{ // into the other eye
   const T=mirW(homeC()),d=DIVE(b);const n=nrm(mixv([.10,-.18,1],[HA[0]*-1*-.35,-.30,1],ss(110.6,112.2,b)));const p=add(add(T,n,d),[0,0,0]);const up=nrm(mixv([0,1,0],mirD(HA),ss(110.8,112.4,b)));return{p,f:toDir(p,add(T,[0,0,1],d*.0)),u:up,tn:mix(.62,.80,ss(108,109.4,b))}}],
 [113.2,b=>{const s=SEAT();const d=lcurveSeat(b);const p=add(add(s.p,s.N,d),HA,-.3*d),off=1-ss(113.4,115,b);const f=toDir(p,add(s.c,HA,-d*.1));return{p:mirW(p),f:mirD(f),u:mirD(HA),tn:mix(.76,.62,ss(113.6,115.2,b))}}],
 [115.6,b=>{const s=SEAT(),h=HOMEHEAD(b),br=Math.sin((tOf(b)-PH)*1.1)*.005;const f=add(add(mul(s.N,-Math.cos(h[3])*Math.cos(h[4])),s.e,Math.sin(h[3])*Math.cos(h[4])),HA,Math.sin(h[4]));return{p:mirW(add(add(add(s.p,s.e,h[0]),HA,h[1]+br),s.N,h[2])),f:mirD(nrm(f)),u:mirD(HA),tn:.62}}],
];
const WID=[0,.8,1.6,1.3,1.2,.5,.6,1.4,1.2,1.3,1.4,1.0,1.5,.9,1.1,.8];           // width in bars of each hand-over
const AIMY=curve([[86.2,-125],[86.9,-96],[87.5,-68],[88,-57],[88.5,-47.5],[89,-38],[89.6,-30]]);   // keeps her face above the top of the frame while we climb her front
const mirW=p=>[-p[0],p[1],p[2]],mirD=mirW;                     // the other eye is this one's mirror image
const curveAX=curve([[11.5,0],[13.4,-.25],[15.2,.3],[16.2,1.42],[20.4,1.5],[24,1.6]]);
const curveRho=curve([[11.5,2.7],[12.4,3.25],[13.6,2.55],[15.4,3.0],[16.6,2.5],[18.4,1.75],[20.2,1.9],[21.4,3.6],[22.6,7.2],[24,13]]);
const L3=(...k)=>{const f=V3(...k);return b=>{const v=f(b);return IRP(R0+v[0],v[1]/R0,v[2])}};
const FIELDP=L3([22.6,1.6,0,7],[24,1.9,-1.2,14],[25.6,2,-5,27],[27.4,8,-13,37],[29,20,-15,23],[30.2,30,-10,9.5],[31,34.2,-7.2,5.0],[32,35.0,-6.6,4.6]);
const FIELDL=L3([22.6,9,-3,13],[24,16,-6,10],[25.6,3,1.5,2],[27.4,9,0,0],[29,36,-7,2],[30.2,37,-6.6,4.6],[31,37,-6.55,5.15],[32,37,-6.55,5.2]);
const NIPP=b=>{const v=curve([[37,63,-4.2,7.3],[38,63,1.6,8.3],[38.9,63,3.8,6.8],[39.6,63,3.88,4.4],[40,63,3.88,.9]],true)(b);return HW(v[0],v[1],v[2])};
const PRESS=[45.4,100.6,142,183.4];
// her hand stands with its palm to us; the viewer ends up in the gap between thumb and forefinger
const HZ_=nrm([-BX[0],.10,-BX[2]]),HX_=nrm(cross([0,1,0],HZ_)),HY_=cross(HZ_,HX_),HR_=v=>add(add(mul(HX_,v[0]*1000),HY_,v[1]*1000),HZ_,v[2]*1000);
let handEye=()=>HR_([-1.2,3.2,7.5]),handLook=()=>HR_([-1,4,-9]);
const HUGEP=V3([101,-52000,-20000,98000],[102.4,-78000,-36000,104000],[103.8,-40000,-108000,200000],[105.2,16000,-150000,240000],[106.4,34000,-108000,250000],[107.6,24000,-40000,176000],[108.4,20000,-26000,140000]);
const HUGEL=V3([101,0,-9000,4000],[102.4,0,-18000,0],[103.8,26000,-140000,70000],[105.2,50000,-160000,95000],[106.3,14000,-90000,20000],[107.3,2000,-14000,4000],[108.4,8200,-1500,4800]);
const lcurveSeat=lcurve([[112.8,14],[113.4,6.5],[114,2.2],[114.6,.55],[115.3,.06],[115.9,.004]]);
const HOMEHEAD=curve([[115,0,0,0,0,0],[117.6,0,0,0,0,0],[118.6,.10,.0,0,-.06,0],[119.8,-.02,0,0,.14,0],[121.4,0,0,0,.10,.05],[123.0,.02,0,-.08,-.06,.02],[124.3,.06,.02,-.62,-.02,.10],[125.2,.06,.02,-.66,-.02,.10],[126.4,.02,0,-.10,.10,-.02],[127.2,.05,0,-.22,.20,-.07],[128.2,.05,0,-.24,.20,-.07],[131,0,0,-.10,.05,0]],true);
const rawPose=b=>{let i=REG.length-1;while(i>0&&b<REG[i][0]-WID[i]/2)i--;let P=REG[i][1](b);
 if(i>0&&b<REG[i][0]+WID[i]/2){const w=sss(REG[i][0]-WID[i]/2,REG[i][0]+WID[i]/2,b),Q=REG[i-1][1](b);P={p:mixv(Q.p,P.p,w),q:qMix(qLook(Q.f,Q.u),qLook(P.f,P.u),w),tn:mix(Q.tn,P.tn,w)}}
 return{p:P.p,q:P.q||qLook(P.f,P.u),tn:P.tn}};
// ----- sample, smooth, play back
const HZ=120,TB0=-.5;let TBL=null,NS=0;
const SMOOTH=curve([[-1,.16],[7.2,.16],[8,.10],[11,.12],[13,.10],[24,.30],[38,.22],[40,.13],[44,.20],[50,.26],[58,.42],[63,.16],[65,.14],[68,.16],[77,.26],[84,.34],[89,.26],[92,.30],[96,.34],[100,.40],[108,.34],[112,.18],[115,.10],[116,.14],[131,.16]]);
// where the film runs fast the view turns over a wider window, so a glance stays a glance; the position keeps its line, it has things to miss
function buildPath(){NS=Math.ceil((246+1.5)*HZ);const R=new Float64Array(NS*8),O=new Float64Array(NS*8);let last=null;
 for(let i=0;i<NS;i++){const s=rawPose((TB0+i/HZ-PH)/BAR);let q=s.q;if(last&&q[0]*last[0]+q[1]*last[1]+q[2]*last[2]+q[3]*last[3]<0)q=q.map(x=>-x);last=q;R.set([s.p[0],s.p[1],s.p[2],q[0],q[1],q[2],q[3],s.tn],i*8)}
 for(let i=0;i<NS;i++){const bi=(TB0+i/HZ-PH)/BAR,sg=SMOOTH(bi)*HZ,sq=sg*Math.max(1,speedAt(bi)),K=Math.ceil(sq*2.6);let W=0,Wq=0;const a=[0,0,0,0,0,0,0,0],i8=i*8;for(let k=-K;k<=K;k++){const j=cl(i+k,0,NS-1)*8,w=Math.exp(-.5*k*k/(sg*sg)),v=sq>sg?Math.exp(-.5*k*k/(sq*sq)):w;W+=w;Wq+=v;for(let c=0;c<3;c++)a[c]+=w*(R[j+c]-R[i8+c]);for(let c=3;c<8;c++)a[c]+=v*R[j+c]}
  for(let c=0;c<3;c++)O[i8+c]=R[i8+c]+a[c]/W;const l=Math.hypot(a[3],a[4],a[5],a[6])||1;for(let c=3;c<7;c++)O[i8+c]=a[c]/l;O[i8+7]=a[7]/Wq}TBL=O}
const camAt=(t,o)=>{const x=cl((filmT(t)-TB0)*HZ,1,NS-3),i=x|0,u=x-i,T=TBL,u2=u*u,u3=u2*u;const w0=-.5*u3+u2-.5*u,w1=1.5*u3-2.5*u2+1,w2=-1.5*u3+2*u2+.5*u,w3=.5*u3-.5*u2;
 for(let c=0;c<8;c++)o[c]=w0*T[(i-1)*8+c]+w1*T[i*8+c]+w2*T[(i+1)*8+c]+w3*T[(i+2)*8+c];const l=Math.hypot(o[3],o[4],o[5],o[6]);for(let c=3;c<7;c++)o[c]/=l;return o};
