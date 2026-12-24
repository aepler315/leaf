// ---------- the third sighting (bars 98-108.9): one city, seen from two places. From V1 (held 99.9-101.4) rope bridges slung between masts sag into
// one another and rows of vaulted halls and aqueducts stand under them; from V2 (105.6-107), looking a right angle further round, it is other
// things: shafts let down from great arches, and stepped towers. Each half has its own coordinates with its V at the origin, looking along -z; a direction
// from V is (u,v)=(x/-z,y/-z). Two places in each take no light whatever: nothing is ever put there and nothing outlines them; they exist because
// everything stops at them. The lightning at bars 100 and 106 shows it. The surface and its light are those of the hall (`skin` in 27_props).
const ARCH=(()=>{
let sd=1;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
const GROUND=-620,sq=(x,s)=>Math.sqrt(x*x+s*s)-s;
// ---- what holds from V, and nowhere else. T: the upper edge as one line; holes: inner end, outer end, depth, where it is deepest;
// low, up: the lower and upper edge as pieces of several widths, none level with the next; vault: the lower pieces are round-headed
const cuts=(u0,u1,w0,w1,a,o)=>{const r=[];let u=u0;for(let i=0;u<u1;i++){const w=w0+w1*H(i*2.31+o);r.push([u,u+w,(H(i*4.7+o*.3)-.5)*a]);u+=w}return r};
const sight=({T,holes,low,up,vault})=>{
 const hem=u=>{const r=up.find(r=>u<r[1])||up[up.length-1];return T((r[0]+r[1])/2)+r[2]};                          // level ends, each at its own height
 const in_=(u,f,e)=>{for(const q of holes){const x=(u-q.a)/(q.b-q.a);if(x>0&&x<1)return f(q,x)}return e},lo0=(q,x)=>T(mix(q.a,q.b,x))-q.h*Math.pow(Math.sin(Math.pow(x,q.k)*Math.PI),.8);
 const top=u=>in_(u,(q,x)=>up?hem(u):T(u),T(u)),botS=u=>in_(u,lo0,T(u));
 const cell=u=>low.find(r=>u<r[1])||low[low.length-1],crown=r=>{const m=(r[0]+r[1])/2;return in_(m,(q,x)=>lo0(q,cl(x,.03,.97))+r[2],T(m)-.004)};
 const bot=u=>in_(u,()=>{const r=cell(u),h=(r[1]-r[0])/2,x=(u-r[0])/h-1;return Math.min(top(u),crown(r)-(vault?h*.9*(1-Math.sqrt(Math.max(0,1-x*x))):0))},T(u));
 const dark=(u,v)=>{let d=9;const i=v<top(u)&&v>bot(u);for(const du of[-.05,-.03,-.015,-.006,0,.006,.015,.03,.05]){const U=u+du,t=top(U),b=bot(U);if(i)d=Math.min(d,Math.hypot(du,Math.max(0,Math.min(t-v,v-b))));else if(t-b>.004)d=Math.min(d,Math.hypot(du,Math.max(0,v-t,b-v)))}return i?d:-d};
 const tone=(u,v)=>{const d=Math.max(0,-dark(u,v)),L=cl(.22+.78*Math.exp(-Math.pow(d/.24,1.4))),e=v>=(top(u)+botS(u))/2?T(u):botS(u),b=.5+.5*Math.cos((v-e*Math.exp(-Math.abs(v-e)/.3))*TAU/.07);return cl(L*(.35+.65*ss(.25,.75,b)))};
 const clear=(u,w)=>{let m=9;for(let k=-1;k<=1.01;k+=.125){const x=u+k*w;if(top(x)-bot(x)>.002)m=Math.min(m,bot(x)-.008)}return m};   // how high a thing w wide may stand there
 return{T,hem,clear,up,top,bot,botS,dark,tone,low,crown}};
const C1=-.20,C2=.17;                                         // where the two places come nearest to each other: never the middle of the picture
const S1=sight({T:u=>-.100+(u<C1?.46:.40)*sq(u-C1,.035),holes:[{a:C1-.075,b:-.88,h:.168,k:.78},{a:C1+.085,b:.80,h:.215,k:.68}],low:cuts(-2.4,1.5,.045,.075,.034,.7),vault:true});
const S2=sight({T:u=>-.085+(u<C2?.40:.50)*sq(u-C2,.02),holes:[{a:C2-.085,b:-.74,h:.205,k:.70},{a:C2+.075,b:.86,h:.165,k:.76}],low:cuts(-1.5,2.3,.018,.036,.034,1.9),up:cuts(-1.5,2.3,.010,.011,.007,4.1)});
// ---- building. L: lists of instances (cubes, wheels, bays, vaults, shafts), each piece marked with the structure it belongs to
let L=null,gid=0,hue=-1;                                    // hue: one number for all pieces of one long thing, so its stripes run through
const SW=1.6,put=(k,p,x,y,z,kind,sw,ex=0)=>{const r=[...p,kind,...x,sw,...y,hue<0?R():hue,...z,ex];r.g=gid;L[k].push(r)};
const box=(p,x,y,z,k,sw,ex)=>put('c',p,x,y,z,k,sw,ex);
const at=(u,v,d)=>[u*d,v*d,-d],yawed=t=>[[Math.cos(t),0,-Math.sin(t)],[Math.sin(t),0,Math.cos(t)]];
const post=(x,z,y0,y1,w,k,sw=w*.9)=>box([x,(y0+y1)/2,z],[w,0,0],[0,(y1-y0)/2,0],[0,0,w],k,sw);
const beam=(a,b,w,h,k,sw)=>{const d=sub(b,a),n=nrm(d),x=nrm(cross(Math.abs(n[1])>.95?[1,0,0]:[0,1,0],n));box(mixv(a,b,.5),mul(x,w),mul(cross(n,x),h),mul(d,.5),k,sw)};
// a mast: a shaft with bands and a cap
const mast=(x,z,y1,w,k=0)=>{post(x,z,GROUND,y1,w,k,w*.8);for(let j=0;j<5;j++)post(x,z,y1-w*(1+j*7),y1-w*(.4+j*7),w*1.35,1,w*.5);post(x,z,y1,y1+w*1.6,w*.6,1,w*.5)};
// a tower with windows, belts and a stepped or vaulted head
const tower=(x,z,y0,y1,w,yaw,c,head=0)=>{const[X,Z]=yawed(yaw),h=(y1-y0)/2;box([x,y0+h,z],mul(X,w),[0,h,0],mul(Z,w),8,c,h);const lv=(y,g,t,k)=>box([x,y,z],mul(X,w*g),[0,t,0],mul(Z,w*g),k,c*.5);
 lv(y1-w*.05,1.10,w*.08,1);for(let j=1;j<4;j++)lv(y1-j*w*2.6,1.06,w*.07,j%2?0:1);if(head==1)put('v',[x,y1,z],mul(X,w*1.04),[0,w*.9,0],mul(Z,w*1.04),1,w*.2,2);else if(head==2){lv(y1+w*.16,.84,w*.14,0);lv(y1+w*.42,.62,w*.12,1);lv(y1+w*.66,.38,w*.12,0)}};
// an aqueduct from a to b: a deck with parapets, rows of round-headed bays under it, piers down to the ground
const aqueduct=(a,b,w,r,tiers,k)=>{gid++;const d=sub(b,a),n=nrm([d[0],0,d[2]]),s=[-n[2],0,n[0]],N=Math.max(2,Math.round(len(d)/(2*r))),X=mul(d,.5/N);
 beam(add(a,[0,-w*.5,0]),add(b,[0,-w*.5,0]),w*1.5,w*.5,1,w*.5);for(const e of[-1,1])beam(add(add(a,s,e*w*1.4),[0,w*.7,0]),add(add(b,s,e*w*1.4),[0,w*.7,0]),w*.10,w*.12,1,w);
 let y=-w;for(let t=0;t<tiers;t++){const h=r*(t?1.5:1.15);for(let i=0;i<N;i++){const p=mixv(a,b,(i+.5)/N);put('a',[p[0],p[1]+y-h,p[2]],X,[0,h,0],mul(s,w*1.1),t?(k?0:2):k,r*.16)}y-=h*2;beam(add(a,[0,y,0]),add(b,[0,y,0]),w*1.35,w*.16,1,w*.4);y-=w*.16}
 for(let i=0;i<=N;i++){const p=mixv(a,b,i/N),h=(p[1]+y-GROUND)/2;if(h>0)box([p[0],GROUND+h,p[2]],mul(n,r*.20),[0,h,0],mul(s,w*1.0),i%3?2:0,r*.12);if(i%2==0){box([p[0],p[1]+w*.5,p[2]],mul(n,w*.10),[0,w*.6,0],mul(s,w*1.45),0,w*.4)}}};
// a straight thing seen from V as the line A-B, level if it can be; d is about how far off it is
const level=(A,B,d)=>{let q=A[1]/(B[1]||1e-6);if(!(q>.6&&q<1.7))q=Math.exp(rr(-.3,.3));const s=Math.sqrt(q);return[at(A[0],A[1],d/s),at(B[0],B[1],d*s)]};
// a wheel on an axle between two posts, turned by the beat
const gear_=(u,v,d,r,yaw,k,way)=>{gid++;const p=at(u,v,d),[X,Z]=yawed(yaw),R_=r*d,Y=[0,1,0];put('w',p,mul(X,R_),mul(Y,R_),mul(Z,R_),k,R_*.10,way);beam(add(p,Z,-R_*.24),add(p,Z,R_*.24),R_*.06,R_*.06,1,R_*.1);for(const e of[-1,1]){const q=add(p,Z,R_*.2*e);post(q[0],q[2],GROUND,q[1]+R_*.1,R_*.055,e>0?0:2)}};
// far towers: the end of the street. Their windows know how light it should be there
const farTowers=(u0,u1,y)=>{for(let z=560;z<1150;z*=1.24){const W=z*.034;for(let u=u0;u<u1;){const w=W*rr(.7,1.3),x=u*z,t=y(u,w*1.1/z)*z,h=(t-GROUND)/2;gid++;if(h>0){box([x,GROUND+h,-z-R()*z*.1],[w,0,0],[0,h,0],[0,0,w],R()<.3?5:4,W*.24,2);box([x,t+W*.06,-z-z*.05],[w*1.08,0,0],[0,W*.07,0],[0,0,w+z*.055],1,W*.12)}u+=2*w/z*rr(1.0,1.5)}}};
// ---- V1: what is slung
const SAG=(u,t)=>-.100+t+(u<C1?.46:.40)*(1+.35*t)*sq(u-C1,.035+.95*t);
function slung(){let t=.004;for(let i=0;t<1.25;i++){const near=t<.09,kind=near?[0,2,1,0][i%4]:pick([0,0,1,1,2]),hw=kind==1?.0045:near?.0085:rr(.006,.012),dm=near?rr(270,430):90*Math.pow(6.5,R());t+=hw;
  const u0=-rr(1.10,1.75),u1=rr(1.10,1.42),q=rr(.72,1.4),d0=dm*Math.sqrt(q),d1=dm/Math.sqrt(q),D=u=>1/mix(1/d0,1/d1,(u-u0)/(u1-u0)),P=(u,k=0)=>at(u,SAG(u,t+k),D(u)),N=44,w=hw*dm,U=j=>{const x=j/N*2-1;return mix(u0,u1,.5+.5*(x*.55+x*x*x*.45))};gid++;
  const line=(k,w,h,c,sw)=>{hue=R();for(let j=0;j<N;j++)beam(P(U(j),k),P(U(j+1),k),w,h,c,sw);hue=-1};let hi=t;
  if(kind==1){for(const k of[-.0035,0,.0035])line(k,.0011*dm,.0011*dm,k?1:0,dm*.01);hi=t+.004}
  else{line(0,w*1.3,w*.62,pick([1,1,0,5]),w*.5);line(hw*.75,w*1.5,w*.12,1,w);line(-hw*.75,w*1.4,w*.12,0,w);
   if(kind==0){line(hw*2.3,w*.10,w*.10,1,w);for(let j=0;j<=N*2;j++){const u=mix(U(j>>1),U(Math.min(N,(j>>1)+1)),(j&1)*.5);beam(P(u,hw*.7),P(u,hw*2.3),w*.07,w*.07,1,w)}hi=t+hw*2.5}
   else{const g=rr(.05,.085);line(g,w*.22,w*.22,1,w*.5);for(let j=0;j<=N*2;j++){const u=mix(U(j>>1),U(Math.min(N,(j>>1)+1)),(j&1)*.5);beam(P(u,hw*.7),P(u,g),w*.045,w*.045,j%4?0:1,w)}hi=t+g}}
  for(const u of[u0,u1]){const p=P(u,hi-t);mast(p[0],p[2],p[1]+w*2,Math.max(1.2,w*1.1),i%3?0:2)}
  t=(kind==2&&!near?hi:t)+hw+(near?.004:rr(.012,.040))*(1+t)}}
// and what stands
const under=(u,s)=>S1.botS(u)*Math.exp(-s/.45)-s;
function stands(){const door=(u,v,w)=>Math.abs(u+.01)<.25+w&&v<-.20;
 S1.low.forEach((r,i)=>{gid++;const m=(r[0]+r[1])/2,h=(r[1]-r[0])/2,d=rr(275,470),w=h*d*.985,y=(S1.crown(r)-h*.9)*d-(S1.botS(m)-.01<=S1.T(m)-.02?0:rr(0,.02)*d);if(Math.abs(m)>1.1&&i%2)return;tower(m*d,-d-w,GROUND,y,w,0,w*.24,0);put('v',[m*d,y,-d-w],[w,0,0],[0,w*.9,0],[0,0,w*1.12],i%3==1?0:1,w*.22,2)});
 {const[X,Y,Z]=DOORB;gid++;box([X,(Y+22+GROUND)/2,Z-9],[33,0,0],[0,(Y+22-GROUND)/2,0],[0,0,7],8,3.2,(Y+22-GROUND)/2);box([X,Y+23.5,Z],[34.5,0,0],[0,1.4,0],[0,0,3],1,1.4);for(const e of[-1,1])tower(X+e*41,Z-7,GROUND,Y+26,8,0,2.2,1)}
 [[.105,330,.0075,.020,1],[.185,235,.009,.026,2],[.29,165,.011,.034,1],[.41,112,.013,.044,2],[.56,78,.014,.055,1]].forEach(([s,d,hw,r,n],k)=>{let u=-1.75+R()*.3;while(u<1.35){const l=rr(.42,.85),a=u,b=Math.min(1.45,u+l),D=d*rr(.82,1.2),y=rr(-.02,.02);u=b+rr(-.10,.09);const A=[a,under(a,s+y)],B=[b,under(b,s+y)];if(D<200&&(door(a,A[1],0)||door(b,B[1],0)||a<-.2&&b>.2))continue;const[p,q]=level(A,B,D);aqueduct(p,q,hw*D,r*D,n,R()<.45?1:0)}});
 for(const[u,v,d,w,c]of[[-.755,.195,200,.018,.0060],[.560,.225,232,.016,.0062],[.300,-.075,185,.022,.0060],[-.43,-.150,150,.026,.0070],[.92,.02,128,.026,.0068],[.095,-.23,190,.024,.0060],[-.93,.20,120,.030,.0075],[1.06,.24,150,.030,.0075]]){gid++;tower(u*d,-d,GROUND,v*d,w*d,rr(-.7,.7),c*d*1.2,1+(d&1))}
 for(const[u,v,d,r,y,k,w]of[[-.83,-.30,72,.105,.5,1,1.25],[-.44,-.36,104,.060,.2,0,1.5],[.62,-.33,92,.085,-.5,1,1.5],[.90,-.20,120,.060,-.3,0,1.25],[-1.12,.02,150,.07,.6,1,1.5],[.30,-.33,140,.045,-.2,0,1.25]])gear_(u,v,d,r,y,k,w);
 farTowers(-1.9,1.3,(u,w)=>Math.min(S1.clear(u,w),Math.abs(u)<1.25?Math.min(S1.T(u)+.02,.4):rr(.1,.6)))}
// ---- V2: what is let down. A shaft ends at height v and hangs from the roof, which great arches and piers carry
const ROOF=560;
function shaft(u,v,d,w,y1,k){gid++;const x=u*d,y=v*d,n=k==8?'c':'s',h=(y1-y)/2,c=w*.42;if(k==8)box([x,y+h,-d],[w,0,0],[0,h,0],[0,0,w],8,c,h);else put('s',[x,y+h,-d],[w,0,0],[0,h,0],[0,0,w],k,w*.5);
 // its collars are level like any others, but their heights are chosen so that from V2 the collars of all the shafts, near and far, run together in long lines
 LINES.forEach(([s,t,kk])=>{const q=step2(u,s)*d;if(q>y+t*d)box([x,q,-d],[w*1.06,0,0],[0,t*d,0],[0,0,w*1.06],kk,w*.4)});box([x,y+.0035*d,-d],[w*1.05,0,0],[0,.0035*d,0],[0,0,w*1.05],1,w*.4)}
const step2=(u,s)=>S2.T(u)*(1+.25*s)+s,LINES=[[.022,.0025,1],[.040,.0055,1],[.068,.003,1],[.098,.0065,1],[.135,.003,1],[.175,.008,1],[.225,.0035,1],[.28,.009,1],[.35,.004,1],[.43,.010,1],[.53,.005,1],[.65,.011,1]];
function letDown(){
 // the edge: far shafts shoulder to shoulder
 for(const r of S2.up){const m=(r[0]+r[1])/2,w=(r[1]-r[0])/2,d=rr(275,520);shaft(m,S2.hem(m)+.001,d,w*d*.985,ROOF,pick([0,0,2,8,0,2]))}
 // nearer ones, each row ending higher: the steps
 [[.085,300,.017],[.17,230,.020],[.27,165,.024],[.39,115,.028],[.53,80,.032]].forEach(([s,d,w0],k)=>{for(let u=-1.6;u<2.2;){const w=w0*rr(.7,1.25),m=u+w,D=d*rr(.8,1.25);if(R()<.62)shaft(m,step2(m,s+rr(-.03,.03)),D,w*D,ROOF,pick([0,0,8,2,0,2]));u+=2*w*rr(1.15,1.9)}});
 // the arches that carry them
 for(const[d,v,k]of[[430,.66,1],[260,.60,0],[150,.62,1]]){gid++;hue=R();const N=40,X=1.7,p=(a,o)=>at(Math.cos(a)*X*(1+o*.4)+.15,-.55+(v+.55+o)*Math.sin(a),d);for(let i=0;i<N;i++){const a=i/N*Math.PI,b=(i+1.05)/N*Math.PI;beam(p(a,0),p(b,0),d*.035,d*.016,k,d*.012);beam(p(a,-.03),p(b,-.03),d*.028,d*.006,k?0:1,d*.01)}hue=-1}
 for(let i=0;i<9;i++){gid=-1;put('r',[150,ROOF+6,-70-i*62],[900,0,0],[0,6,0],[0,0,5],i%2?0:1,5)}for(let i=0;i<22;i++)put('r',[-640+i*76,ROOF+15,-300],[5,0,0],[0,4,0],[0,0,260],i%2?1:0,5);put('r',[150,ROOF+22,-300],[900,0,0],[0,3,0],[0,0,260],2,8);gid=1e5;
 for(const[x,z]of[[-400,-130],[-560,-300],[470,-110],[640,-260],[760,-430]]){gid++;mast(x,z,ROOF,11,x<0?0:2)}}
// and what rises to meet it
function rises(){S2.low.forEach((r,i)=>{gid++;const m=(r[0]+r[1])/2,h=(r[1]-r[0])/2,d=rr(275,500),w=h*d*.98;tower(m*d,-d-w,GROUND,S2.crown(r)*d-w*.12,w,0,w*.26,0);if(i%4==0){box([m*d,S2.crown(r)*d,-d-w],[w*.7,0,0],[0,w*.1,0],[0,0,w*.7],0,w*.2)}});
 const lo=(u,s)=>S2.botS(u)*Math.exp(-s/.5)-s;
 [[.07,250,.026],[.15,190,.030],[.25,140,.036],[.37,100,.042],[.50,70,.05]].forEach(([s,d,w0])=>{for(let u=-1.6;u<2.1;){const w=w0*rr(.7,1.3),m=u+w,D=d*rr(.8,1.2);gid++;if(R()<.60)tower(m*D,-D,GROUND,lo(m,s+rr(-.03,.03))*D,w*D,rr(-.3,.3),w*D*.26,pick([1,1,2,0]));u+=2*w*rr(1.1,1.8)}});
 for(const[s,d,r,n]of[[.20,210,.030,1],[.33,150,.036,2]])for(let u=-1.5;u<1.7;u+=.8){const A=[u,lo(u,s)],B=[u+.7,lo(u+.7,s)],[p,q]=level(A,B,d*rr(.9,1.1));aqueduct(p,q,.009*d,r*d,n,1)}
 for(const[u,v,d,w]of[[-.66,.23,140,.020],[.760,.20,190,.016],[-.17,-.17,205,.020]]){gid++;tower(u*d,-d,GROUND,v*d,w*d,rr(-.6,.6),w*d*.28,2)}
 for(const[u,v,d,r,y,k,w]of[[.80,-.17,118,.080,-.6,1,1.25],[-.82,-.26,95,.095,.5,1,1.5],[.05,-.40,88,.060,.1,0,1.25],[-.40,-.30,120,.05,.4,0,1.5]])gear_(u,v,d,r,y,k,w);
 farTowers(-1.3,2.1,(u,w)=>Math.min(S2.clear(u,w),u<1.0?S2.T(u)+.02:rr(.1,.7)))}
// ---- where V2 is in the coordinates of V1, which are the city's own; and the way through: [bar, x, y, z]
const YAW=1.66,V2=[190,30,60],HB2=place(V2,[Math.cos(YAW),0,Math.sin(YAW)],[0,1,0],[-Math.sin(YAW),0,Math.cos(YAW)]);
const WHEEL=[1250,350,-1124],WR=1600,PASS=[86.5,857,-1127];             // the great wheel, and where we go between two of its spokes
const DOORB=[4.5,-118,-158];                                   // where the door out of the hall stands
const out=(b,k)=>[b,DOORB[0]*(1-k),DOORB[1]*(1-Math.pow(k,1.5)),DOORB[2]*(1-k)];   // backwards from the door: level at first, then up
const AWAY=[out(98.3,.205),out(98.7,.42),out(99.1,.65),out(99.45,.84),out(99.75,.955),[100,0,0,0],[101.4,.6,.2,.3],[101.9,8,2,4],[102.6,42,0,20],[103.4,92,-16,48],[104.2,142,-26,63],[104.9,176,-12,64],[105.5,189,26,60.5],[105.95,...V2],[106.45,...V2],[106.95,190.3,30.4,59.4],[107.3,178,60,30],[107.7,118,240,-230],[108.1,86,575,-650],[108.55,...PASS]];
// which way we look, as an angle to the right of -z
const TURN=curve([[101.5,0],[102.3,.16],[103.6,.86],[104.8,1.52],[105.5,YAW],[106.95,YAW],[107.35,1.30],[107.95,.10],[108.3,0]]);
const wayPts=[];{const f=curve(AWAY,true);for(let b=98.3;b<=108.55;b+=.01)wayPts.push(f(b))}
// ---- the picture the shader asks how light it should be, and where nothing is
const TW=900,TH=540,toneOf=S=>{const d=new Uint8Array(TW*TH*2);for(let j=0;j<TH;j++)for(let i=0;i<TW;i++){const u=((i+.5)/TW-.5)*3,v=((j+.5)/TH-.5)*1.8,k=(j*TW+i)*2;d[k]=255*S.tone(u,v);d[k+1]=255*cl(.5+S.dark(u,v)*2.5)}return d};
let D=null,G=null,HZ=null;
function build(seed,fns,F,S,extra){sd=seed;L={c:[],w:[],a:[],v:[],s:[],r:[],W:[]};gid=0;for(const f of fns)f();if(extra)extra();
 const way=wayPts.map(p=>F?inP(F,p):p),gone=new Set();for(const k in L)for(const r of L[k])if(r[3]<98&&!gone.has(r.g)&&r.g>=0&&way.some((q,i)=>hits(r,q,wayPts[i][1]>70?30:7)))gone.add(r.g);
 const o={t:toneOf(S)};for(const k in L)o[k]=flat16(L[k].filter(r=>!gone.has(r.g)).sort((a,b)=>a[0]*a[0]+a[1]*a[1]+a[2]*a[2]-b[0]*b[0]-b[1]*b[1]-b[2]*b[2]));o.gone=gone.size;return o}
const vaultS=()=>{const S=solid(),N=20;for(let i=0;i<N;i++){const a=i/N*Math.PI,b=(i+1)/N*Math.PI,A=[Math.cos(a),Math.sin(a)],B=[Math.cos(b),Math.sin(b)],m=[Math.cos((a+b)/2),Math.sin((a+b)/2),0];S.quad([...A,1],[...B,1],[...B,-1],[...A,-1],m);for(const s of[-1,1])S.quad([0,0,s],[...A,s],[...B,s],[0,0,s],[0,0,s])}return S};
const shaftS=()=>{const S=solid(),N=10;for(let i=0;i<N;i++){const a=(i-.5)/N*TAU,b=(i+.5)/N*TAU,A=[Math.sin(a),Math.cos(a)],B=[Math.sin(b),Math.cos(b)],m=[Math.sin((a+b)/2),0,Math.cos((a+b)/2)];S.quad([A[0],-1,A[1]],[B[0],-1,B[1]],[B[0],1,B[1]],[A[0],1,A[1]],m);S.quad([0,-1,0],[A[0],-1,A[1]],[B[0],-1,B[1]],[0,-1,0],[0,-1,0])}return S};
function init(){if(!D)D=[build(222,[slung,stands],null,S1,()=>{gid=-1;const c=Math.cos(TAU/32)*WR,s=Math.sin(TAU/32)*WR;put('W',WHEEL,[c,s,0],[-s,c,0],[0,0,WR*.10],0,110,2)}),build(977,[letDown,rises],HB2,S2)];
 const m={c:cubeS(),w:wheelS([[.88,toothed,.08,96],[.50,()=>.55,.05,48],[.08,()=>.17,.12,24]],[16,.16,.89,.022,.03]),a:CITY.bay(),v:vaultS(),s:shaftS()};
 G=D.map(d=>({T:tex2D(TW,TH,gl.RG8,gl.RG,gl.UNSIGNED_BYTE,d.t),m:Object.keys(m).filter(k=>d[k].length).map(k=>crowdOf(m[k],d[k])),r:d.r.length?crowdOf(m.c,d.r):null,W:d.W.length?crowdOf(m.w,d.W):null}));for(const g of G)HALL.reach(g,g.m,[-620,620,709],[0,0,-370],.66,400,2900);
 HZ=prog('arch haze',`uniform vec4 ray0,rayx,rayy;out vec3 d;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;d=ray0.xyz+rayx.xyz*p.x+rayy.xyz*p.y;gl_Position=vec4(p,1.,1.);}`,
`in vec3 d;out vec4 o;uniform sampler2D tone;uniform vec2 amt;void main(){vec3 v=normalize(d);float x=atan(v.x,-v.z)*5.5,w=fwidth(x),k=1.;if(v.z<0.){vec2 p=v.xy/-v.z;if(abs(p.x)<1.5&&abs(p.y)<.9)k=1.-amt.y*smoothstep(-.004,.0,(textureLod(tone,p/vec2(3.,1.8)+.5,0.).g-.5)*.4);}
 o=vec4(vec3(.25,.165,.115)*amt.x*(1.-.30*strp(x,w))*mix(1.,.45,smoothstep(.0,.9,v.y))*k,k);}`)}
// ---- one frame. EV: the eye in the city's coordinates; z: the lightning; dim: how light the place is without it; which: bit 1 the first half, 2 the second
const ST=[0,1,0,0],near=e=>1-ss(12,42,len(e));
function draw(k,e,q,z,dim,far){ST[0]=z;ST[1]=dim;ST[2]=near(e);HALL.skin(e,q,ST,G[k]);for(const m of G[k].m)m.draw();if(G[k].r)G[k].r.draw();if(far&&G[k].W)G[k].W.draw()}
// the sky when lightning lights it, and the two places in it that stay dark: whatever was drawn there further off goes too
const haze=(k,e,z,{r,u,b},tn,asp)=>{const n=near(e);if(z<=0&&n<=0)return;gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.SRC_ALPHA);HZ.use().tex('tone',G[k].T).v2('amt',z,n).v4('ray0',-b[0],-b[1],-b[2],0).v4('rayx',r[0]*tn*asp,r[1]*tn*asp,r[2]*tn*asp,0).v4('rayy',u[0]*tn,u[1]*tn,u[2]*tn,0);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST)};
return{init,draw,haze,PASS,AWAY,TURN,HB2,DOORB,TN:.55,info:()=>D.map(d=>['c','w','a','v','s'].map(k=>d[k].length/16).concat(d.gone))}})();
