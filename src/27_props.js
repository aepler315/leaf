// ---------- the second sighting (bars 86-98): a hall as deep as a street, with covered bridges at every height. The high ones hang from the roof on rods,
// the low ones stand on legs, and at the far end are lit towers and an end wall. Own coordinates: V is the origin, y up; a direction from V is
// (u,v) = (x/-z, y/-z). Every bridge is an ordinary straight one, but its yaw and its distance were chosen so that, from V only, it carries on the
// line of a stranger; the nearer the horizon, the smaller and further off (lcFar). Two small places at the far end take no light whatever: nothing is ever put there and nothing outlines them;
// they exist because everything stops at them. The lightning at bar 94 shows it. The gate of the ribbons and the wall we leave by are of the same stuff.
const HALL=(()=>{
const LC={T:null};
const ROOF=214;let lcR=1;const lr=()=>{lcR=(lcR*16807)%2147483647;return lcR/2147483647},lrr=(a,b)=>a+(b-a)*lr();
// ---- what holds from V, and nowhere else
const HOLES=[{a:[.030,-.012],b:[.248,.064],h:.054,k:.74},{a:[-.052,-.005],b:[-.228,.066],h:.043,k:.80}]; // inner end, outer end, depth, where it is deepest
const CU0=-.012;                                                                    // everything runs toward here
const lcMid=curve([[-2.4,.34],[-1.2,.27],[-.6,.170],[-.228,.066],[-.052,-.005],[-.012,-.022],[.030,-.012],[.248,.064],[.6,.175],[1.2,.29],[2.4,.36]]);
// the edges are roofs below and undersides above, of several lengths, none level with the next
const lcCuts=(w0,w1,a,o)=>{const r=[];let u=-1.5;for(let i=0;u<1.4;i++){const w=w0+w1*H(i*2.31+o);r.push([u,u+w,(H(i*4.7+o*.3)-.5)*a]);u+=w}return r},LOWS=lcCuts(.006,.014,.012,.7),UPS=lcCuts(.022,.034,.005,2.3);
const lcIn1=(u,f,e)=>{for(const q of HOLES){const x=(u-q.a[0])/(q.b[0]-q.a[0]);if(x>0&&x<1)return f(q,x)}return e};
const lcUp0=(q,x)=>mix(q.a[1],q.b[1],x)-.003*Math.sin(x*Math.PI),lcLo0=(q,x)=>lcUp0(q,x)-q.h*Math.pow(Math.sin(Math.pow(x,q.k)*Math.PI),.85);
const lcTopS=u=>lcIn1(u,lcUp0,lcMid(u)),lcBotS=u=>lcIn1(u,lcLo0,lcMid(u));                 // smooth, for the lines to follow
const lcTop0=u=>lcIn1(u,(q,x)=>lcUp0(q,x)+UPS.find(r=>u<r[1])[2]*ss(0,.1,x)*ss(1,.9,x),lcMid(u));
const lcBot0=u=>lcIn1(u,(q,x)=>{const r=LOWS.find(r=>u<r[1]),X=cl(((r[0]+r[1])/2-q.a[0])/(q.b[0]-q.a[0]),.02,.98);return Math.min(lcTop0(u),lcLo0(q,X)+r[2])},lcMid(u));
const lcTab=f=>{const n=10400,t=new Float64Array(n);for(let i=0;i<n;i++)t[i]=f((i+.5)*.0005-2.6);return u=>t[cl((u+2.6)*2000|0,0,n-1)]},lcTop=lcTab(lcTop0),lcBot=lcTab(lcBot0);
// > 0 inside one of the two places; about how far from their edge
const lcDark=(u,v)=>{let d=9;const in_=v<lcTop(u)&&v>lcBot(u);for(const du of[-.05,-.03,-.015,-.008,-.004,0,.004,.008,.015,.03,.05]){const U=u+du,t=lcTop(U),b=lcBot(U);if(in_)d=Math.min(d,Math.hypot(du,Math.max(0,Math.min(t-v,v-b))));else if(t-b>.001)d=Math.min(d,Math.hypot(du,Math.max(0,v-t,b-v)))}return in_?d:-d};
const lcD1=(f,x)=>(f(x+.002)-f(x-.002))/.004;
// the lines: close to the two places they follow the edge; further off they run to the same point on the horizon, as the sides of any long hall do
const lcUp=(u,v)=>v>=(lcTopS(u)+lcBotS(u))/2;
const lcSlope=(u,v)=>{const up=lcUp(u,v),f=up?lcTopS:lcBotS,t=Math.abs(v-f(u)),k=Math.exp(-Math.pow(t/(up?.13:.035),1.3)),x=u-CU0;return lcD1(f,u)*k+(1-k)*(v+.01)*x/(x*x+(up?.10:.05))*.9};
// how small things are there: toward the horizon everything is further off
const lcFar=(u,v)=>cl(.15+Math.hypot(u*.55,v)/.50,.15,1);
const RIM=(()=>{const r=[];for(const q of HOLES)for(let x=.01;x<1;x+=.02){const u=mix(q.a[0],q.b[0],x);r.push([u,lcUp0(q,x)],[u,lcLo0(q,x)])}return r})();
// how light it is there: most near the two places, less toward the corners
const lcL=(u,v)=>{let d=9;if(!(lcDark(u,v)>0)){for(const p of RIM)d=Math.min(d,(p[0]-u)*(p[0]-u)+(p[1]-v)*(p[1]-v));d=Math.sqrt(d)}else d=0;return cl(.22+.78*Math.exp(-Math.pow(d/.11,1.3))+.16*Math.exp(-Math.pow(u/.6,2)-v*v/.1))};
const lcTone=(u,v)=>{const L=lcL(u,v),d=Math.max(0,-lcDark(u,v)),up=lcUp(u,v),e=(up?lcTopS:lcBotS)(u),t=Math.abs(v-e),w=v-e*Math.exp(-t/(up?.4:.04)-(up?0:Math.min(d,1)/.06)),b=.5+.5*Math.cos(Math.sign(w)*Math.log(1+.17*Math.abs(w)/.014)/.17*TAU);return cl(L*(.40+.60*ss(.25,.75,b)))};
// ---- the world
const lcPath=k=>[17*k+1.0*k*k*k,-4.5*k-.35*k*k*k,-7*k-.45*k*k*k];   // the way that is kept clear past V
const LCP=[];for(let k=-4;k<=4;k+=.1)LCP.push(lcPath(k));
const lcClear=(p,r)=>{for(const q of LCP){const x=p[0]-q[0],y=p[1]-q[1],z=p[2]-q[2];if(x*x+y*y+z*z<r*r)return false}return true};
const lcAt=(u,v,d)=>[u*d,v*d,-d];
const lcB={c:[],w:[],f:[],s:[]};                                              // s: walls V sees edge on, which the lightning ignores
const lcPut=(L,p,x,y,z,kind,sw,ex)=>L.push([...p,kind,...x,sw,...y,lr(),...z,ex]);
const lcBox=(p,x,y,z,k,sw,ex=0)=>lcPut(lcB.c,p,x,y,z,k,sw,ex);
const lcFr=n=>{const x=nrm(cross(Math.abs(n[1])>.9?[1,0,0]:[0,1,0],n));return[x,cross(n,x)]};
const lcBeam=(a,b,w,k,h=w,sw=0)=>{const d=sub(b,a),n=nrm(d),[x,y]=lcFr(n);lcBox(mul(add(a,b),.5),mul(x,w),mul(y,h),mul(d,.5),k,sw||Math.max(.12,w*.62))};
const lcHold=(p,w,k)=>{const u=p[0]/-p[2],up=p[1]/-p[2]>=lcTop(u)-.004,q=[p[0],up?ROOF:p[2]*1.35-30,p[2]];const N=14;for(let i=0;i<=N;i++)if(!lcClear(mixv(p,q,i/N),9))return false;lcBeam(p,q,w,k,w,w*4);return true};
const lcWh=(L,p,n,r,k,ph,th=1,spin=0)=>{n=nrm(n);const[x,y]=lcFr(n),X=add(mul(x,Math.cos(ph)),y,Math.sin(ph)),Y=cross(n,X);lcPut(L,p,mul(X,r),mul(Y,r),mul(n,r*th),k,r*.09,1+spin)};
// 1. the far end: rows of lit towers, all of a size, so that they grow small with distance; the last of them on the horizon before the end wall. Only this
// last row and the wall know where the two places are (LASTH)
const LASTH=820;
function lcTowers(){for(const[z0,z1,gap]of[[905,945,1.05],[850,885,1.3],[690,770,1.5],[560,640,1.7],[450,520,1.9],[350,410,2.3]])for(let u=-1.5;u<1.5;){const z=lrr(z0,z1),hw=lrr(5.5,11)/z,m=u+hw,last=z>LASTH,sk=.012+lr()*.045,S=Math.max(0,Math.abs(m)-.40);u+=2*hw*lrr(1,gap);
  let t=last?Math.max(lcTop(m)+.016,lrr(.055,.120)+Math.abs(m)*.10*lr()):-lrr(16,60)/z+S*lrr(0,.75);if(!last)for(let k=-1.2;k<1.3;k+=.2)if(lcTop(m+k*hw)-lcBot(m+k*hw)>.001)t=Math.min(t,lcBot(m+k*hw)-.006-sk);
  const x=m*z,w=hw*z,top=t*z,bot=-z*1.1-60;lcBox([x,(top+bot)/2,-z],[w,0,0],[0,(top-bot)/2,0],[0,0,w*.8],lr()<.3?5:4,Math.max(1.5,z*.0036),2);lcBox([x,top+w*.08,-z],[w*1.12,0,0],[0,w*.08,0],[0,0,w*.95],1,w*.2);if(lr()<.4)lcBox([x,top+w*.5,-z],[w*.5,0,0],[0,w*.5,0],[0,0,w*.4],0,w*.2)}
 lcBox([0,-450,-960],[2400,0,0],[0,450+ROOF,0],[0,0,8],4,3.9,2)}
// 2. the members. Lines are followed as V sees them, and each short length of a line is given to a different structure
const LCG={n:1250,m:650,g:null},gi=(u,v)=>{const i=((u/5.0+.5)*LCG.n)|0,j=((v/2.6+.5)*LCG.m)|0;return i<0||j<0||i>=LCG.n||j>=LCG.m?-1:j*LCG.n+i};
function lcLines(){const g=LCG.g=new Float32Array(LCG.n*LCG.m).fill(9),cu=5/LCG.n,cv=2.6/LCG.m;                                 // distance to the nearest line so far
 const mark=(u,v,r)=>{const a=Math.ceil((r+.028)/cu);for(let j=-a;j<=a;j++)for(let i=-a;i<=a;i++){const k=gi(u+i*cu,v+j*cv);if(k>=0){const d=Math.hypot(i*cu,j*cv)-r;if(d<g[k])g[k]=d}}};
 const at=(u,v)=>{const k=gi(u,v);return k<0?-1:g[k]};
 for(const w of LC.rooms)for(let a=0;a<TAU;a+=.05)for(let r=0;r<w[2];r+=.01)mark(w[0]+Math.cos(a)*r,w[1]+Math.sin(a)*r,.004);
 // [how many tries, half width from, to, shortest]. The first few start at the edge of the two places, so that long straight things stop there
 let s=0;[[620,.0085,.0165,16],[560,.0042,.0080,18],[260,.0018,.0030,26]].forEach(([n,w0,w1,least],pass)=>{for(let e=s+n;s<e;s++){let hw=lrr(w0,w1);const far=Math.pow(lr(),.75);let u=lrr(-2.1,2.1)*far,v=lrr(-1.1,1.1)*far;
  if(!pass&&s<110){const H_=HOLES[s%2],x=lr(),up=s%4<2;u=mix(H_.a[0],H_.b[0],x);v=up?lcTop(u)+hw*.2+.004+(s<12?0:lr()*.05):lcBot(u)-hw*.2-.004-(s<12?0:lr()*.05)}
  const sc=lcFar(u,v);hw*=sc;const gap=hw+(pass?.007:.010)*sc;
  if(!pass&&!lcUp(u,v)&&v<lcBot(u)-.03&&lr()<.87||at(u,v)<gap||lcDark(u,v)>-hw-.003||pass&&!lcUp(u,v)&&(pass==2||lr()<.93))continue;                 // fewer things stand below than hang above
  const pts=[[u,v]];for(const dir of[1,-1]){let x=u,y=v;for(let n=0;n<700;n++){const m=lcSlope(x,y),q=1/Math.hypot(1,m),e=.008*Math.max(.45,sc)*dir;const m2=lcSlope(x+e*q*.5,y+m*e*q*.5),q2=1/Math.hypot(1,m2);x+=e*q2;y+=m2*e*q2;if(Math.abs(x)>2.2||Math.abs(y)>1.15||at(x,y)<gap||lcDark(x,y)>-hw-.002)break;dir>0?pts.push([x,y]):pts.unshift([x,y])}}
  if(pts.length<least)continue;for(const p of pts)mark(p[0],p[1],hw);
  let i=0;while(i<pts.length-5){const want=lrr(pass?22:34,pass?52:80)|0;let j=i+1;const a0=Math.atan2(pts[i+1][1]-pts[i][1],pts[i+1][0]-pts[i][0]);while(j<pts.length-1&&(j-i<want||pts.length-j<9)){const a=Math.atan2(pts[j+1][1]-pts[j][1],pts[j+1][0]-pts[j][0]);if(Math.abs(a-a0)>.13)break;j++}
   lcMember(pts[i],pts[j],hw,pass);i=j}}})}
function lcMember(A,B,hw,pass){const mu=(A[0]+B[0])/2,mv=(A[1]+B[1])/2,L=lcL(mu,mv),up_=mv>=lcTop(mu)-.004;
 let d,a,b;for(let t=0;t<9;t++){d=(pass==2?60:74)/lcFar(mu,mv)*Math.pow(pass?2.4:1.9,lr());d=Math.min(d,790,up_?(ROOF-12)/Math.max(.02,mv+.02):790);
  // level if it can be (a bridge going off at some yaw), else plumb in x, else a raking prop
  let q=A[1]/(B[1]||1e-6);if(!(q>.55&&q<1.8)){q=A[0]/(B[0]||1e-6);if(!(q>.62&&q<1.6))q=Math.exp(lrr(-.35,.35))}
  const s=Math.sqrt(q);a=lcAt(A[0],A[1],d/s);b=lcAt(B[0],B[1],d*s);const R=Math.abs(mu)>1.14?46:16;if(lcClear(a,R)&&lcClear(b,R)&&lcClear(mixv(a,b,.5),R))break;d=0}if(!d)return;
 const w=hw*d,n=nrm(sub(b,a)),D=len(sub(b,a)),[x,y]=lcFr(n),m=mixv(a,b,.5),r=lr();
 if(pass==0){ // a covered bridge: windows along both sides, a coping, a deck, a string course
  const rows=w>2.2?2:1,h=w*.86;lcPut(lcB.c,m,mul(x,w*.62),mul(y,h),mul(n,D/2),8,h*2/(1.7*(rows+.35)),h);
  lcBox(add(m,y,h+w*.07),mul(x,w*.80),mul(y,w*.09),mul(n,D/2+w*.2),1,w*.42);lcBox(add(m,y,-h-w*.05),mul(x,w*.80),mul(y,w*.07),mul(n,D/2+w*.2),r<.5?1:0,w*.42)}
 else if(pass==1){ // an open gangway: deck, rail, stanchions
  const k=r<.25+.5*L?1:0;lcBox(add(m,y,-w*.45),mul(x,w*.9),mul(y,w*.42),mul(n,D/2),k,w*1.1);for(const s of[-1,1]){const o=add(add(m,x,s*w*.82),y,w*.85);lcBox(o,mul(x,w*.07),mul(y,w*.08),mul(n,D/2),1,w)}
  const c=Math.max(2,Math.min(14,Math.round(D/(w*3.2))));for(let i=0;i<=c;i++)for(const s of[-1,1])lcBox(add(add(add(m,n,(i/c-.5)*D),x,s*w*.82),y,w*.4),mul(x,w*.06),mul(y,w*.46),mul(n,w*.06),1,w)}
 else lcBeam(a,b,w,r<.5?1:0);                                       // a pipe
 const c=pass==2?2:Math.max(2,Math.min(4,Math.round(D/(d*.13))+1)),up=mv>=lcTop(mu)-.004,m_=up?c:2;for(let i=0;i<m_;i++){const t=(i+.5)/m_,p=mixv(a,b,t);
  if(up)for(const s of pass?[0]:[-1,1])lcHold(add(p,x,s*w*.7),d*(pass?.0006:.0009),2);else if(pass==2)lcHold(p,d*.0008,2);else{lcHold(p,w*(pass?.16:.22),i%2&&!pass?0:2);const cap=add(p,y,-w*(pass?1.0:1.05));lcBox(cap,[w*.7,0,0],[0,w*.14,0],[0,0,w*.7],1,w*.4)}}}
// 3. wheels on level axles that happen to point at V
function lcWheels(){LC.rooms=[];for(let i=0;i<900&&LC.rooms.length<15;i++){const u=lrr(-1.9,1.9),v=lrr(-1.0,.95),R=lrr(.05,.09)+lr()*lr()*.09;let ok=true;for(let a=0;a<TAU;a+=.4)if(lcDark(u+Math.cos(a)*R,v+Math.sin(a)*R)>-.09)ok=false;for(const q of LC.rooms)if(Math.hypot(q[0]-u,q[1]-v)<q[2]+R+.16)ok=false;if(Math.abs(v)<(v<0?.34:.42))ok=false;if(!ok)continue;
  const d=60*Math.pow(3.6,lr()),p=lcAt(u,v,d),r=R*d,yaw=nrm([-p[0]+lrr(-.5,.5)*d,0,-p[2]]);if(!lcClear(p,r+12))continue;LC.rooms.push([u,v,R*1.0]);lcWh(lcB.w,p,yaw,r,i%3==1?0:1,lr()*6,1,i%2?.5:.25);
  for(const s of[-1,1])lcHold(add(p,yaw,s*r*.2),r*.055,s>0?0:2);lcBeam(add(p,yaw,-r*.3),add(p,yaw,r*.3),r*.06,1)}}
// 4. nearer things that stand in front of the two places and have nothing to do with them, the roof, and columns that go all the way up to it
const lcTower=(u,v,d,w,sw)=>{const y0=-d*1.35-30,y1=v*d,h=(y1-y0)/2,hw=w*d,t=-.75+lrr(-.2,.2),X=[Math.cos(t),0,-Math.sin(t)],Z=[Math.sin(t),0,Math.cos(t)],c=[u*d,y0+h,-d];if(!lcClear([c[0],Math.min(y1,0),c[2]],16+hw))return;
 lcPut(lcB.c,c,mul(X,hw),[0,h,0],mul(Z,hw),8,sw,h);for(const[k,g]of[[0,1.16],[1,.9],[2,.66]])lcBox([c[0],y1+hw*(.10+k*.22),c[2]],mul(X,hw*g),[0,hw*.11,0],mul(Z,hw*g),k==1?0:1,hw*.3)};
function lcStand(){for(const[u,v,d,w,sw]of[[-.190,.112,430,.0050,1.9],[.205,.088,520,.0055,2.1],[.085,-.030,600,.011,2.3],[-.105,-.036,640,.010,2.4],[-.33,.045,330,.013,1.9],[.36,.075,290,.013,1.8],[-.790,.150,128,.022,1.5],[.545,.162,175,.014,1.3],[-.900,-.010,96,.030,1.2],[.385,-.190,88,.024,1.1],[-.290,-.215,140,.034,1.8],[-.56,-.27,82,.030,1.2],[-.02,-.33,108,.036,1.5],[.70,-.10,120,.034,1.6],[1.02,.10,130,.05,1.9]])lcTower(u,v,d,w,sw);
 for(let i=0;i<24;i++)lcBox([-30,ROOF+5,-24-i*39],[560+i*34,0,0],[0,4.5,0],[0,0,2.2],i%2?0:1,3);for(let i=0;i<31;i++)lcBox([-1140+i*76,ROOF+11,-480],[2.2,0,0],[0,4,0],[0,0,468],i%2?1:0,3);
 for(const[x,z]of[[-190,-120],[-250,-230],[205,-140],[290,-250],[-330,-330],[395,-335],[-265,-560],[300,-590],[-460,-700],[500,-760],[-250,-800],[262,-810]]){const h=(ROOF+500)/2;lcPut(lcB.c,[x,-500+h,z],[7,0,0],[0,h,0],[0,0,7],8,2.2,h);for(let k=0;k<5;k++)lcBox([x,ROOF-4-k*46,z],[8.6,0,0],[0,1.3,0],[0,0,8.6],1,1.4)}}
// 6. great walls full of lit windows, each standing exactly along a line of sight from V: from V a hair, from anywhere else a building
const lcWall=(u,d0,d1,y0,y1,k,sw)=>{const n=nrm([u,0,-1]),a=mul(n,d0),b=mul(n,d1),c=mixv(a,b,.5),nx=[-n[2],0,n[0]];lcBox([c[0],(y0+y1)/2,c[2]],mul(nx,.10+d0*.0009),[0,(y1-y0)/2,0],mul(n,(d1-d0)/2),k,sw,(y1-y0)/2);lcB.s.push(lcB.c.pop())};
function lcWalls(){let n=0;for(let i=0;i<400&&n<74;i++){const u=lrr(-2.2,1.12),d0=62*Math.pow(3.4,lr()),d1=d0*lrr(1.25,1.7),y1=Math.min(d0*lrr(-.55,.62),(lcBot(u)-.02)*(lcBot(u)<.02?d1:d0)),y0=-d0*1.5-30;const a=lcAt(u,0,d0);let ok=true;for(let q=0;q<=6;q++){const p=mul(nrm([u,0,-1]),mix(d0,d1,q/6));for(const c of LCP)if(Math.hypot(c[0]-p[0],c[2]-p[2])<30)ok=false}if(!ok)continue;n++;if(u<-.3&&d0<125)continue;lcWall(u,d0,d1,y0,y1,8,lrr(1.6,3.4)*(1+d0*.004))}
 // the two that the flight slides past, just outside what V can see
 lcWall(-1.2,30,150,-90,-26,8,2.6);lcWall(-1.32,34,120,-90,-12,8,3.4);lcWall(1.2,66,150,-160,22,8,3.4);lcWall(1.24,160,330,-200,66,8,4.4);lcWall(1.36,112,210,-200,-14,8,3.8);
 for(const[p,r,k,f]of[[[-62,-6,-20],10,1,0],[[-88,12,-26],7,0,1],[[126,-34,-76],12,1,1],[[142,-6,-104],9,0,0],[[86,-16,-58],7,1,0]]){lcWh(f?lcB.f:lcB.w,p,mul(p,-1),r,k,1,1,f?.25:.5);const e=add(p,nrm(p),r*.14);lcBeam(e,[e[0],-200,e[2]],r*.07,0);lcBeam(p,add(p,nrm(p),r*.8),r*.07,2)}}
// the side of the hall that lies behind V, seen only on the way in: a long front of lit towers
function lcFront(){for(let r=0;r<3;r++)for(let z=14+r*9;z<430;){const w=lrr(9,17)*(1+r*.35),x=92+r*66+lr()*34,y1=lrr(-60,70)+r*62,y0=-620,h=(y1-y0)/2;lcPut(lcB.c,[x,y0+h,z+w],[lrr(9,16),0,0],[0,h,0],[0,0,w],8,lrr(2.2,3.6),h);
  for(let k=0;k<5;k++)lcBox([x,y1-k*lrr(24,44)*1.4,z+w],[17,0,0],[0,1.6,0],[0,0,w*1.04],k%3?2:1,1.1);z+=w*2+lrr(1,9)}}
function lcMake(){lcR=555;lcTowers();lcWheels();lcStand();lcLines();lcWalls();lcFront()}
const LCV=`layout(location=0) in vec3 g;layout(location=1) in vec3 n;layout(location=2) in vec4 i0;layout(location=3) in vec4 i1;layout(location=4) in vec4 i2;layout(location=5) in vec4 i3;uniform vec3 eye;uniform float turn;uniform vec3 up;
out vec3 P;out vec3 N;out vec3 q;flat out vec3 l;out vec3 X;flat out vec4 f;void main(){vec3 G=g,M=n;float sp=i3.w-1.;if(i3.w>1.&&i3.w<1.9&&i0.w<3.5){float a=turn*sp*(i2.w<.5?-1.:1.),c=cos(a),s=sin(a);G.xy=mat2(c,s,-s,c)*G.xy;M.xy=mat2(c,s,-s,c)*M.xy;}
 X=i0.xyz+i1.xyz*G.x+i2.xyz*G.y+i3.xyz*G.z;P=X+up-eye;vec3 s=vec3(length(i1.xyz),length(i2.xyz),length(i3.xyz));N=i1.xyz*M.x/(s.x*s.x)+i2.xyz*M.y/(s.y*s.y)+i3.xyz*M.z/(s.z*s.z);q=g*s;l=n;f=vec4(i0.w,i1.w,i2.w,i3.w);gl_Position=PV*vec4(P,1.);}`;
// f: kind (0 oxblood, 1 cream, 2 black, 3 lamplit, 4 5 tower with windows), stripe width, seed, extra
const LCF=`in vec3 P;in vec3 N;in vec3 q;flat in vec3 l;in vec3 X;flat in vec4 f;out vec4 o;${VOIDG}uniform sampler2D tone,shade;uniform mat4 LPV;uniform vec3 LE;uniform vec4 st; // st: the lightning now; how light the hall is before it; how near V we are; how whole the two places are where something does stand in them
float hole=0.,edge=0.;
float tn(vec3 w){vec2 u=w.xy/max(1.,-w.z);return textureLod(tone,u/vec2(3.,1.8)+.5,0.).r;}
// is this point of the far end, seen from V, in one of the two places that take no light
void holes(vec3 w){if(-w.z<${LASTH}.)return;float g=gap(w.xy/-w.z);hole=smoothstep(-.0006,.0006,g)*st.w;edge=smoothstep(-.036,-.004,g)*st.z;}
const vec3 SL=vec3(-.5503,.5503,.6289);
float open(vec3 w,vec3 n){vec4 s=LPV*vec4(w+n*(.5+max(0.,-w.z-300.)*.003)-LE,1.);vec3 q=s.xyz/s.w*.5+.5;if(s.w<=0.||any(greaterThan(abs(q.xy-.5),vec2(.499))))return 1.;float k=0.;for(int i=0;i<4;i++)k+=step(q.z-.0002,textureLod(shade,q.xy+(vec2(float(i&1),float(i>>1))-.5)*.0004,0.).r);return k*.25;}
void main(){vec3 a=abs(l),nn=normalize(N);vec3 k,al=vec3(0.);holes(X);
 if(f.x>8.5){k=BK*.35;}else if(f.x>7.5){
  if(a.y>.5){al=mix(OX,CR,strp(q.z/f.y,fwidth(q.z/f.y)));k=lit(al,nn,P,.8);}else{vec2 cs=vec2(f.y,f.y*1.7),h=vec2(a.x>.5?q.z:q.x,q.y-f.w),c=h/cs,w=fwidth(c);vec2 id=floor(c),r=c-id-.5;float r2=h1(id+floor(f.z*53.)),r3=h1(id.yx+floor(f.z*31.)+5.);
   vec2 e=vec2(r.x*cs.x,r.y*cs.y);float W2=cs.x*.31,ty=cs.y*.12;float dd=e.y<ty?max(abs(e.x)-W2,-e.y-cs.y*.36):length(e-vec2(0.,ty))-W2;float px=max(fwidth(h.x),fwidth(h.y)),row=1.-step(4.5,mod(id.y,6.));float win=mix(smoothstep(px*.6,-px*.6,dd),.42,smoothstep(.4,1.1,max(w.x,w.y)));float fr=smoothstep(px*.6,-px*.6,abs(dd-cs.x*.05)-cs.x*.045)*(1.-smoothstep(.2,.6,w.x));
   win*=row;fr*=row;float bay=floor(c.y/6.),lit_=step(.60,r2)*step(.25,h1(vec2(bay,floor(c.x/4.))+f.z*17.));
   vec3 wall=mix(OX*1.15,CR*1.3,strp(c.x*2.,w.x*2.));if(f.z>.78)wall=mix(CU*.55,OX,strp(c.x*2.,w.x*2.));else if(f.z<.34)wall=mix(BK*2.,TE*.35,strp(c.x*2.,w.x*2.));float co=band(c.y/6.,.90,.997,w.y/6.);wall=mix(wall,wallp(c.x*3.,w.x*3.)*.9,co);
   vec3 pane=mix(BK*.8,mix(GO*1.25,CU*1.05,r3*r3)*(.55+.6*r3),lit_);if(r3>.90)pane=mix(pane,TE*2.,lit_);pane*=1.-.55*band(e.y/cs.y*6.,.4,.5,w.y*6.);pane*=.45+.55*smoothstep(-.0,-cs.x*.09,dd+max(0.,e.y*.12));pane*=1.-.8*band(r.x+.5,.485,.515,w.x);
   vec3 m=dot(nn,key.xyz)<0.?-nn:nn;al=mix(mix(wall*1.2,CU,.52),BK*2.,win*(1.-co)*.8);k=lit(wall,m,P,.9);k=mix(k,lit(CU*.8,m,P,.9),fr*(1.-co)*.8);k=mix(k,pane,win*(1.-co));}}else if(f.x>5.5){float x=q.z/f.y+f.z,w=fwidth(x);bool ed=a.z>.5;vec3 c=f.x>6.5?wallp(x,w):mix(OX*1.5,CR*1.4,strp(x,w));if(ed)c=BK*.4;k=lit(c,dot(nn,key.xyz)<0.?-nn:nn,P,.95);
 }else if(f.x>3.5){vec2 h=a.x>.5?q.zy:q.xy;float cw=f.y;vec2 cs=vec2(cw,cw*1.55),c=h/cs,w=fwidth(c);vec2 id=floor(c),r=c-id-.5;vec2 dl=-r*cs;vec3 cc=X+(a.x>.5?vec3(0.,dl.y,dl.x):vec3(dl.x,dl.y,0.));
  float T=a.y>.5?.1:tn(cc);float rn=h1(id+floor(f.z*91.)),r2=h1(id.yx+floor(f.z*37.)+9.);
  vec2 e=vec2(.30,.33);vec2 m=smoothstep(e+w*.5+.001,e-w*.5-.001,abs(r));float win=mix(m.x*m.y,.40,smoothstep(.45,1.2,max(w.x,w.y)));
  float lamp=smoothstep(1.02,.90,rn+T*.42)<.5?1.:0.;lamp*=step(.40,T);
  vec3 wall=mix(OX,CR,strp(c.x,w.x));if(f.x>4.5)wall=mix(CU*.42,OX,strp(c.x,w.x));wall*=mix(.08,1.35,T);
  vec3 pane=mix(BK*.6,mix(GO*1.05,CU*.9,r2*r2)*(.45+.75*r2),lamp);if(r2>.93)pane=mix(pane,TE*1.6,lamp);
  float bl=band(r.x*2.+.5,.45,.55,w.x*2.);pane*=1.-bl*.6;
  al=mix(mix(wall*1.4,CU*1.1,smoothstep(.15,.75,T)),BK*3.,win*.62*(1.-.5*T));k=lit(wall,nn,P,.8);k=mix(k,pane*mix(.7,1.,T),win);
 }else{float s=f.w>=1.?(a.z>.5?length(q.xy):q.z*2.):(a.x>.5?q.z:a.z>.5?q.x:q.x);if(f.w<1.&&a.x>.5)s=q.y;if(f.w<1.&&a.y>.5)s=q.x;float x=s/f.y+f.z*7.,w=fwidth(x);
 vec3 c=mix(OX*1.25,CR*1.3,strp(x,w));if(f.x>.5)c=mix(CU*.85,OX,strp(x,w));if(f.x>4.5)c=mix(CU*.62,TE*.85,strp(x,w));if(f.x>1.5&&f.x<2.5)c=mix(BK*1.6,CR*.8,strp(x,w)*.7);
 al=c*1.15;k=lit(c,nn,P,.9);if(f.x>2.5&&f.x<3.5)k=mix(GO*2.2,CU*1.3,strp(x,w)*.5);}
 k*=st.y;if(-X.z>${LASTH}.)k*=1.+2.2*st.z*smoothstep(.45,.72,st.y); // what the stroke woke at the far end stays on
al=mix(al,vec3(dot(al,vec3(.6,.3,.1)))*vec3(1.05,.92,.78),.62);if(st.x>0.){vec3 m=f.x>7.5&&dot(nn,P)>0.?-nn:nn;float d=max(0.,dot(m,SL)),w=d>0.?max(open(X,m),max(edge,step(${LASTH}.,-X.z)*.85)):0.;float deep=smoothstep(40.,620.,-X.z);k+=al*vec3(1.05,.93,.74)*(.13+1.75*ink(d)*w)*st.x*mix(mix(1.,.42,st.z),1.25,deep*st.z);}
 o=vec4(fogged(k,P)*(1.-hole),1.);}`;
// ----- the gate at the end of the belt (press coordinates): five towers, a wheel under each bundle of ribbons, beams across. The camera goes through the middle gap
const GATE=beltPt(61000);
function gate(){lcR=77;lcB.c=[];lcB.w=[];lcB.f=[];const[x,y,z]=GATE,tw=(dz,w,top,sw,dx=0,d=2600)=>{const y0=-3000,h=(y+top-y0)/2;lcPut(lcB.c,[x+dx,y0+h,z+dz],[d,0,0],[0,h,0],[0,0,w],8,sw,h);
  for(let k=0;k<4;k++)lcBox([x+dx,y+top-k*(5200+w)-300,z+dz],[d*1.06,0,0],[0,300,0],[0,0,w*1.18],1,210)};
 for(const[dz,w,top,sw]of[[-15800,1500,13500,420],[-8200,760,17800,300],[-3100,640,21500,260],[2300,700,19200,280],[10600,1700,15200,460]])tw(dz,w,top,sw);
 for(const[dz,w,top,sw,dx]of[[-24500,2600,8200,560,3000],[-35500,3400,4200,640,7000],[20500,2400,9800,560,2600],[31500,3600,5200,640,8000]])tw(dz,w,top,sw,dx);
 for(const[h,w]of[[8600,420],[12900,360]]){lcBox([x-1500,y+h,z-2600],[w,0,0],[0,w,0],[0,0,14400],0,300);lcBox([x+1500,y+h,z-2600],[w,0,0],[0,w,0],[0,0,14400],2,300)}
 for(let i=0;i<22;i++){const a=z-16500+i*1260,u=i%2;lcBeam([x-1500,y+(u?8600:12900),a],[x-1500,y+(u?12900:8600),a+1260],130,1)}
 [[-10800,900,1800,0],[-5600,1000,1500,1],[-600,700,1500,0],[5700,-5600,2100,1]].forEach(([dz,dy,hw,k],i)=>lcWh(lcB.w,[x,y+dy-9100,z+dz],[0,0,1],8750,k,i,hw/875,i%2?.5:.25));return[flat16(lcB.c),flat16(lcB.w)]}
// ----- the way out (hall coordinates): a wall behind us with one opening, and a shutter that comes down over it when we are through
const DOOR=[0,3,64];
function door(){lcB.c=[];lcR=31;const[X,Y,Z]=DOOR,w=10,h=7.5,W=64,T=44,F=-900,b=(x0,x1,y0,y1,k,sw,z0=Z-1.5,z1=Z+1.5)=>lcBox([(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[(x1-x0)/2,0,0],[0,(y1-y0)/2,0],[0,0,(z1-z0)/2],k,sw);
 b(X-W,X-w,Y-T,Y+T,2,2.4);b(X+w,X+W,Y-T,Y+T,2,2.4);b(X-w,X+w,Y+h,Y+T,2,2.4);b(X-w,X+w,Y-T,Y-h,2,2.4);b(X-W,X+W,F,Y-T,2,6);
 for(const s of[-1,1])b(X+s*(w+.9)-.9,X+s*(w+.9)+.9,Y-h-1.8,Y+h+1.8,1,.5,Z-1.9,Z+2.1);b(X-w,X+w,Y+h,Y+h+1.8,1,.5,Z-1.9,Z+2.1);b(X-w,X+w,Y-h-1.8,Y-h,1,.5,Z-1.9,Z+2.1);
 for(let k=0;k<4;k++)b(X-W-1,X+W+1,Y+15+k*9,Y+15.8+k*9,k%2?0:1,1.6,Z,Z+2.2);for(let k=0;k<3;k++)b(X-W-1,X+W+1,Y-14.8-k*9,Y-14-k*9,k%2?1:0,1.6,Z,Z+2.2);
 const n=lcB.c.length;for(let k=0;k<12;k++){const y=Y-h+(k+.5)*h/6;lcBox([X,y,Z-.4-k*.02],[w+.4,0,0],[0,h/12,0],[0,0,.25],k%2?0:5,.8)}return[flat16(lcB.c.slice(0,n)),flat16(lcB.c.slice(n))]}
const TW=900,TH=540;let D=null,G=null;
function init(){if(!D){D={};lcMake();for(const k of['c','w','f','s']){lcB[k].sort((a,b)=>a[0]*a[0]+a[1]*a[1]+a[2]*a[2]-b[0]*b[0]-b[1]*b[1]-b[2]*b[2]);D[k]=flat16(lcB[k])}D.g=gate();D.d=door();
  D.v=voidData(lcTop,lcBot);const td=D.t=new Uint8Array(TW*TH);for(let j=0;j<TH;j++)for(let i=0;i<TW;i++){const u=((i+.5)/TW-.5)*3,v=((j+.5)/TH-.5)*1.8,k=j*TW+i;td[k]=255*lcTone(u,v)}}
 const K=cubeS(),W=wheelS([[.80,toothed,.10,192],[.40,()=>.46,.07,48],[.10,()=>.17,.16,24]],[12,.16,.81,.018,.04]);
 G={P:prog('hall',LCV,LCF),T:tex2D(TW,TH,gl.R8,gl.RED,gl.UNSIGNED_BYTE,D.t),v:voidTex(D.v),side:crowdOf(K,D.s),hall:[crowdOf(K,D.c),crowdOf(W,D.w),crowdOf(wheelS([[.90,()=>1,.10,72],[.38,()=>.45,.12,48]],[40,.44,.91,.014,.05]),D.f)],gate:[crowdOf(K,D.g[0]),crowdOf(W,D.g[1])],door:[crowdOf(K,D.d[0])],leaf:crowdOf(K,D.d[1])};
 reach(G,G.hall,[-550,550,629],[0,0,-330],.62,350,2600)}
// what the lightning can reach: one depth picture of the things m, taken once from le, where it stands, toward `to`. Kept in g
function reach(g,m,le,to,tn,n,f){
 const S=2560,DP=prog('hall depth',LCV,`in vec3 P;out vec4 o;void main(){o=vec4(1.);}`),fb=gl.createFramebuffer(),prev=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT);g.l=tex2D(S,S,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,{filter:gl.NEAREST});
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,g.l,0);gl.drawBuffers([gl.NONE]);gl.viewport(0,0,S,S);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.CULL_FACE);
 g.le=le;mPV(frame.PV,qLook(nrm(sub(to,le)),[0,1,0]),tn,1,n,f);g.lm=frame.PV.slice();frame.push();DP.use().v3('eye',le).f('turn',0).v3('up',[0,0,0]);for(const x of m)x.draw();
 gl.bindFramebuffer(gl.FRAMEBUFFER,prev);gl.viewport(...vp);gl.deleteFramebuffer(fb);gl.deleteProgram(DP.p)}
// its own light. lv: the song's level, k: how much of the light is on, z: the lightning
const light=(lv,k=1,fog=.0027,z=0)=>{frame.fog.set([.020+.27*z,.004+.175*z,.007+.105*z,fog*(1-.45*z)]);frame.key.set([-.4511,.5514,.7018,1.75*lv*k]);frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.15*k,.055*k,.062*k,1]);frame.rim.set([.22*k,.022*k,.03*k,0]);frame.lamp.set([0,0,0,0]);frame.lampC.set([1,.62,.28,7])};
const ST=[0,1,0,0],skin=(e,beats,st,g)=>G.P.use().v3('eye',e).f('turn',click(beats,.35)*.13).v3('up',[0,0,0]).v4('st',...st).v3('LE',g.le).m4('LPV',g.lm).tex('tone',g.T).tex('voids',g.v).tex('shade',g.l),use=(e,beats)=>skin(e,beats,ST,G);
const draw=(m,e,beats)=>{use(e,beats);for(const x of m)x.draw()};
// the shutter: 0 up .. 1 down
const leaf=(e,k)=>{if(k<=0)return;use(e,0).v3('up',[0,(1-k)*15.4,0]);G.leaf.draw();G.P.v3('up',[0,0,0])};
// z: the lightning; dim: how light the place is without it
const hall=(e,q,z=0,dim=1)=>{ST[0]=z;ST[1]=dim;ST[2]=ST[3]=1-ss(12,42,len(e));draw(G.hall,e,q);G.side.draw();ST[0]=0;ST[1]=1;ST[2]=ST[3]=0};
return{init,light,skin,reach,GATE,DOOR,hall,gate:(e,q)=>draw(G.gate,e,q),door:(e,k)=>{draw(G.door,e,0);leaf(e,k)}}})();
