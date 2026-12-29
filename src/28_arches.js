// Two views of one stretch of paper. Hanging strips cross above the first
// horizon. The second opens between descending and rising folds. Keep both
// stretches of sky clear for the lightning at bars 100 and 106.
const ARCH=(()=>{
let sd=1;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+(b-a)*R(),RT_=STOCK.RAT;
const SKY=[{a:[-.262,.338,.072,.027],b:[-.052,.331,.064,.030],l:[-.07,1,.06,-1],s:[52.3,17.6]},{a:[.022,.236,.064,.016],b:[.206,.243,.055,.014],l:[-.085,-1,.055,1],s:[71.9,28.4]}];
const sq=(x,s)=>Math.sqrt(x*x+s*s)-s,at=(u,v,d)=>[u*d,v*d,-d];
// ---- where V2 is in the coordinates of V1, which are the city's own; and the way through: [bar, x, y, z]
const YAW=1.66,V2=[190,30,60],HB2=place(V2,[Math.cos(YAW),0,Math.sin(YAW)],[0,1,0],[-Math.sin(YAW),0,Math.cos(YAW)]);
const PASS=[86.5,857,-1127];                                  // gap between the two largest folds
const DOORB=[4.5,-118,-158];                                   // where the door out of the hall stands
const out=(b,k)=>[b,DOORB[0]*(1-k),DOORB[1]*(1-Math.pow(k,1.5)),DOORB[2]*(1-k)];   // backwards from the door: level at first, then up
const AWAY=[out(98.3,.205),out(98.7,.42),out(99.1,.65),out(99.45,.84),out(99.75,.955),[100,0,0,0],[101.4,.6,.2,.3],[101.9,8,2,4],[102.6,42,0,20],[103.4,92,-16,48],[104.2,142,-26,63],[104.9,176,-12,64],[105.5,189,26,60.5],[105.95,...V2],[106.45,...V2],[106.95,190.3,30.4,59.4],[107.3,178,60,30],[107.7,118,240,-230],[108.1,86,575,-650],[108.55,...PASS]];
// which way we look, as an angle to the right of -z
const TURN=curve([[101.5,0],[102.3,.16],[103.6,.86],[104.8,1.52],[105.5,YAW],[106.95,YAW],[107.35,1.30],[107.95,.10],[108.3,0]]);
const wayPts=[];{const f=curve(AWAY,true);for(let b=98.3;b<=108.55;b+=.01)wayPts.push(f(b))}
// ---- as seen from V: the line where the far crest meets the sky, and the rows before it, each lower the nearer it is
const T1=u=>-.030+.22*sq(u+.010,.30),T2=u=>-.030+.20*sq(u-.012,.30);
let Q=null;                                                   // the camera's way, in the coordinates of the half that is being built
const clear=(p,r)=>{for(const q of Q)if(Math.abs(q[0]-p[0])<r&&Math.abs(q[1]-p[1])<r&&Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])<r)return false;return true};
const low=(x,z,t,p)=>{for(const q of Q){const d=Math.hypot(q[0]-x,q[2]-z);if(d<p*2+50)t=Math.min(t,q[1]-9-p*.4+Math.max(0,d-p-12)*.7)}return t};
const stand=(L,T,u0,u1,k0)=>[[0,1000,.030],[.016,840,.034],[.034,650,.036],[.062,470,.040],[.11,320,.044],[.19,215,.048],[.30,140,.052],[.44,92,.058]].forEach(([s,d,w],k)=>{const p=w*d,f=d*.03;
 STOCK.rank(L,Math.floor(u0*d/p),Math.ceil(u1*d/p),p,k>4?9:3,i=>{const x=i*p,u=x/d,a=u*5+k*1.7,z=-d+f*Math.sin(a),y=Math.atan(f/d*5*Math.cos(a));if(z>-60)return null;return{o:[x,0,z],top:low(x,z,(T(u)*Math.exp(-s/.06)-s+.006*Math.sin(u*8+k*2.6))*d,p),Z:[-Math.sin(y),0,Math.cos(y)],d}},[[2,0],[0,1],[0,2],[2,1]][(k+k0)%4])});
// ---- V1: the chains. The lower, the further off. t: how high one hangs. None hangs below LOW: under the two dark places a slack line would be a smile
const SAG=(u,t)=>t+.16*u+(.30+.10*t)*sq(u+.010,.55),LOW=.455;
function chains(L){let t=LOW;for(let i=0;t<1.3;i++){const sc=cl(.20+t*1.9,0,1),hv=rr(.055,.085)*sc+.012,d0=Math.min(960,95/(t+.06)*rr(.8,1.25)),q=rr(.75,1.3),u0=-rr(1.7,2.1),u1=rr(1.7,2.1),D=u=>d0/mix(1/Math.sqrt(q),Math.sqrt(q),(u-u0)/(u1-u0)),p=hv*d0/RT_,k=i%3==1?1:i%3?2:0;
  for(let u=u0;u<u1;){const d=D(u),o=at(u,SAG(u,t),d),e=at(u+.004,SAG(u+.004,t),D(u+.004)),X=nrm(sub(e,o)),n=nrm(cross(X,[0,1,0])),U=cross(n,X),Z=n[2]<0?mul(n,-1):n,s=H(u*91+i);if(clear(o,34))STOCK.put(L,o,mul(X,p),mul(U,Math.sign(U[1]||1)*p*RT_/2),mul(Z,p*.5),s<.04?3:s<.08?4:k,s,d);u+=p*.73/len(sub(e,o))*.004}
  t+=hv+rr(.018,.050)*(1+t)*sc}}
// ---- V2: hanging sheets. Over open sky their lower edges end at one height, and to one side only they come lower: closed on both sides the opening would be an eye, or a mask
const HANG=u=>.455-.05*ss(.4,1.2,u-.11)+.10*ss(.2,1.1,.11-u),lower=u=>.30*ss(.42,.75,u-.11)+.12*ss(1.1,1.5,.11-u);
function letDown(L){[[0,1000,.032],[.030,770,.035],[.062,580,.038],[.11,420,.042],[.18,290,.046],[.28,190,.050],[.42,120,.055]].forEach(([s,d,w],k)=>{const p=w*d,h=p*RT_;STOCK.rank(L,Math.floor(-1.5*d/p),Math.ceil(2.1*d/p),p,q=>q.m,i=>{const x=i*p,u=x/d;if(k>1&&Math.sin(u*9+k*2.1)<-.35)return null;const b=(HANG(u)+s-lower(u)*(.5+.5*Math.sin(k*1.9+u*3))+.012*Math.sin(u*11+k))*d,m=Math.min(7,Math.max(2,Math.ceil((1.25*d-b)/h)));if(!clear([x,b+h/2,-d],60)||!clear([x,b+h*1.5,-d],60))return null;return{o:[x,0,-d],top:b+m*h,m,Z:[0,0,1],d}},[[2,0],[0,1],[0,2],[2,1]][k%4])})}
// ---- last gap on the way out
function large(L){const p=640,h=p*RT_;for(let i=-4;i<1;i++)STOCK.put(L,[PASS[0]+(i+.5)*p*1.38,PASS[1]+.09*h-h/2,PASS[2]],[p,0,0],[0,h/2,0],[0,0,p],i&1?0:2,H(i+9),0,0,0)}
// tier under tier on the side from which we come to them (31_land): so large and so smooth they would be a place of their own
// Their folds are deeper than the rows are apart, so the rows go through each other. Beside the opening one saw it: scraps of one sheet lay on the next. So there row 5 hangs clear in front (front: how far) and a little nearer, so that its edge stays beside the opening, on the left row 1 before that,
// and nothing stands out of the sheets that went through them: no open book in row 7 on the right, no cards in row 5 on the left. There rows 3 to 5 hang higher too, or the two sides were each other's mirror image: two equal ends of cloth, level to the left and right of the wheel.
// The folds move on by an eighth with every beat (mv in 25_stock), so another song may come here with any of eight positions of them, and what is right in one of them is not in the next
const front=(j,s)=>s>0?(j==5?160:0):j==1?130:j==5?100:0;
function tiers(L){for(let j=0;j<12;j++){const p=[96,64,122][(j*5)%3],y=PASS[1]+150-104*LAND.step(j,.3),z=PASS[2]+150+24*((j*3)%4);for(const s of[-1,1]){const n=Math.floor((s<0?2300:760)/p),z_=z+front(j,s),y_=y+(s<0&&j>2&&j<6?90:0);
 STOCK.rank(L,0,n,p,2,i=>{const u=i*p;return{o:[PASS[0]+s*(150-(j==5?18:0)+p*.5+u),0,z_+26*Math.sin(u*.006+j)],top:y_+p*(.7*Math.sin(i*.33+j*2)+.5*Math.sin(i*.12+j)),Z:[0,0,1],d:340}},[[2,0],[0,1],[0,2],[2,1],[0,1]][(j*3+(s<0?1:0))%5],{slide:j&1?1:-1,not:j==7&&s>0?2:j==5&&s<0?1:-1})}}}
let D=null,G=null;
const build=(seed,F,fns)=>{sd=seed;const L=STOCK.list();Q=wayPts.filter((p,i)=>i%2==0).map(p=>F?inP(F,p):p);for(const f of fns)f(L);return STOCK.pack(L)};
const init=()=>{D=D||[build(222,null,[L=>stand(L,T1,-1.9,1.6,0),chains]),build(977,HB2,[L=>stand(L,T2,-2.4,2.2,1),letDown]),build(5,null,[large]),build(6,null,[tiers])];G=D.map(d=>STOCK.gpu(d));for(let k=0;k<2;k++)STOCK.reach(G[k],[-620,620,709],[0,0,-370],.66,400,2900)};
// ---- one frame. e: the eye in this half's coordinates; z: the lightning; dim: how light the place is without it; turn: how far the ridges have turned toward us; far: the large ones too
const ST=[0,1,.10,0];
const draw=(k,e,q,z,dim,far,turn=0)=>{ST[0]=z;ST[1]=dim;STOCK.draw(G[k],e,q,{st:ST,l:G[k],turn,cut:LEAF.loose(B_),deep:.10*LEAF.loose(B_),off:WITH.one?k?add([0,-130*(1-sss(101.4,102.3,B_))-1500*sss(108.02,108.46,B_),0],AX.r,700*(1-sss(101.4,102.3,B_))+2600*ss(2.4,3.1,ASP)*(1-sss(101.4,102,B_))):[0,-100*(1-sss(98.2,99,B_)),0]:undefined}); // the first one rises round us as we back away from the door, the second from behind the first, and from the right: on a short song one of its sheets was there all at once, and on a very wide screen, where it comes from further off. It has sunk again by 108.46, while the last curtains still hide it: after them a piece of it hung alone in the air, and at 108.9 it was gone in one frame
 if(far&&!k){STOCK.draw(G[2],e,q,{st:ST,l:G[0]});if(LEAF.loose(B_)>0)STOCK.draw(G[3],e,q,{st:ST,cut:LEAF.loose(B_),deep:.10,off:[0,-1500*(1-sss(107,107.7,B_)),0]})}}; // the tiers get up beside them once she has gone
return{init,draw,SKY,PASS,AWAY,TURN,HB2,DOORB,TN:.55,info:()=>D&&D.map(STOCK.count)}})();
