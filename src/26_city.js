// ---------- the first sighting (bars 49-68): ranks of them under an open sky, one behind the other to the horizon, low along the middle and high at the sides. Own
// coordinates: V, the place where we stop to look, is the origin, y up; a direction from V is u=x/-z, v=y/-z. She is in the sky over it, twice nothing, for as long as the
// lightning at bar 56 lasts (STORM in 24_places); the ranks know nothing of her. Then we drop between two walls of them that have no top and no foot
const CITY=(()=>{
const FLOOR=-620;                                             // the press floor of 23_fabric
// ----- the way through it. s runs through V at 0, slowest there; [bar, s]
const WAY=curve([[52.1,-4],[53,-2.6],[54,-1.5],[55,-.6],[55.8,0],[57.4,.10],[58.2,.5],[59.2,1.9],[60.2,3.6]]);
// before that, over their heads from the rim of the plain: [bar, how far back along the line of flight, height]. The first point is in 29_where
const OVER=[[50.3,1150,92],[50.8,800,140],[51.3,500,96],[51.7,340,42]].map(([b,l,y])=>[b,-.787*l,y,.617*l]);
const SKY={a:[-.098,.286,.060,.026],b:[.086,.293,.052,.021],l:[-.09,1,.045,-1],s:[8,4]};
// how high the last rank stands
const RIDGE=curve([[-1.5,.33],[-1,.265],[-.5,.150],[-.240,.066],[-.038,-.010],[0,-.020],[.036,-.004],[.212,.066],[.5,.170],[1,.280],[1.5,.34]]);
// ----- the flight: one arc past V, slowest there
const LA_ease=s=>s*(.72+.28*s*s/(s*s+2));
const LA_cam=s=>{const e=LA_ease(s);return{p:[46*e,-3*e+7*Math.sin(s*.5)*Math.abs(s)/3,-36*e],yaw:-.62*Math.tanh(s/2.6),pit:-.085-.018*s*Math.abs(s)/3,roll:.022*Math.tanh(s)}};
const DOWN=LA_cam(3.6).p;                                     // here it drops to the floor
// ----- what stands there
const side=u=>Math.max(0,Math.abs(u-.01)-.40),WELL=30;        // WELL: half the way between the two walls
const build=()=>{const L=FOLK.list(),LW=FOLK.list(),way_=[],mid=inP(CITYF,irisC(-1));for(let b=50.3;b<52.1;b+=.02)way_.push(CITYIN(b));for(let b=52.1;b<=60.2;b+=.05)way_.push(LA_cam(WAY(b)).p);
 const f=way(60.2).f,F=nrm([f[0],0,f[2]]),S=[-F[2],0,F[0]],inWell=(x,z)=>{const d=[x-DOWN[0],0,z-DOWN[2]];return Math.abs(dot(d,S))<WELL+6&&Math.abs(dot(d,F))<300};
 // nobody stands higher than just under our feet
 const low=(x,z,t,p)=>{for(const q of way_){const d=Math.hypot(q[0]-x,q[2]-z);if(d<p*3+60)t=Math.min(t,q[1]-11-p*.4+Math.max(0,d-p-14)*.55)}return t};
 const near=(x,z)=>way_.reduce((m,q)=>Math.min(m,Math.hypot(q[0]-x,q[2]-z)),1e9);
 const KINDS=[[0,2],[0,1],[2,0],[2,1],[0,2]];
 const row=(z0,p,x0,x1,top,m,k,fold)=>FOLK.rank(L,Math.floor(x0/p),Math.ceil(x1/p),p,m,i=>{const x=i*p,w=x/fold[1]*TAU+k*1.9,z=z0+fold[0]*Math.sin(w),a=Math.atan(fold[0]*Math.cos(w)*TAU/fold[1]);
  if(inWell(x,z)||Math.hypot(x-mid[0],z-mid[2])<2330)return null;return{o:[x,0,z],top:low(x,z,top(x,z),p),X:[Math.cos(a),0,Math.sin(a)],Z:[-Math.sin(a),0,Math.cos(a)],d:Math.max(20,near(x,z))}},KINDS[k%5]);
 // toward the horizon: everybody the same, and so everything falls away in scale
 [70,102,142,196,262,350,465,615,810,1060,1380,1760,2060].forEach((d,k,A)=>{const p=3.4+.029*d,last=k==A.length-1;
  row(-d,p,-1.36*d,1.36*d+Math.min(900,d*1.4),(x,z)=>{const u=x/d;return last?RIDGE(u)*d+d*.018:-(44+.055*d)+d*(side(u)*(.18+.52*Math.min(1,d/700))+.012*Math.sin(u*7+k*2.3))},k<3?5:4,k,[d*.035,d*(.55+.1*(k%3))])});
 // under and behind where we stop
 for(let k=0;k<9;k++){const z=95+k*118,p=19;row(z,p,-1500,520,x=>-22+16*Math.sin(x*.006+k)+k*3,2,k+1,[22,620])}
 // the two walls. One goes up the line, the other down it
 for(const s of[-1,1]){const p=8.4,O=add(DOWN,S,s*WELL);FOLK.rank(LW,-34,34,p,22,i=>{const o=add(O,F,i*p);return{o,top:-31,X:s<0?mul(F,-1):F,Z:mul(S,-s),d:90}},s<0?[0,1]:[2,1],{odd:.04,slide:1})}
 return[L,LW].map(FOLK.pack)};
// ----- what stands round the rest of the plain: more of them, shoulder to shoulder, so far off that they are hills. Coordinates of the plain, y out of it
const skyline=()=>{const L=FOLK.list(),dirC=inP(PLAINF,CITYF.o),ac=Math.atan2(dirC[2],dirC[0]);
 [[2560,150],[3300,205],[4300,280]].forEach(([R,w],k)=>{const n=Math.round(TAU*R/w),p=TAU*R/n;FOLK.rank(L,0,n-.5,p,3,i=>{const a=i/n*TAU,z=[Math.cos(a),0,Math.sin(a)];let da=a-ac;da-=TAU*Math.floor(da/TAU+.5);if(Math.abs(da)<(k==2?.12:.42))return null;
  const t=R*(.045+.05*k+.034*Math.sin(a*3+k*2)+.026*Math.sin(a*7+k*5)+.012*Math.sin(a*13+k));return{o:mul(z,R),top:t,X:[z[2],0,-z[0]],Z:mul(z,-1),d:R}},[[0,1],[2,0],[2,0]][k],{odd:.03})});return FOLK.pack(L)};
// ----- what stands on the second plain itself: rank behind rank, all facing the way we come, straight across it from rim to rim (nothing may run round it, or out from its middle:
// it must never look like an eye). Every second rank goes the other way, one place a beat. Nobody stands near the last room
const yard=()=>{const L=FOLK.list(),home=inP(PLAINF,homeC()),a=inD(PLAINF,mirW(AWAY_)),Z=nrm([a[0],0,a[2]]),X=[Z[2],0,-Z[0]],p=44;
 for(let k=-13;k<=13;k++){const z=k*150,w=Math.sqrt(Math.max(0,2020*2020-z*z));FOLK.rank(L,-Math.floor(w/p),Math.floor(w/p),p,1,i=>{const o=add(mul(X,i*p),Z,z);if(Math.hypot(o[0]-home[0],o[2]-home[2])<470)return null;return{o,top:p*FOLK.RAT*.96,X,Z,d:1200}},k%3?[2,0]:[0,1],{slide:k&1?1:-1,odd:.03})}
 return FOLK.pack(L)};
let D=null,G=null;
const init=()=>{if(!D){const[c,w]=build();D={c,w,s:skyline(),y:yard()}}G={c:FOLK.gpu(D.c),s:FOLK.gpu(D.s),y:FOLK.gpu(D.y)};G.w=FOLK.gpu(D.w).m;G.f=FOLK.gpu(D.w,2).m;const all=G.c.m;G.c.m=[...all,...G.f];FOLK.reach(G.c,[-561,561,641],[40,-40,-420],.95,900,7000);G.n={...G.c,m:[...all,...G.w]};G.q={...G.c,m:[...FOLK.gpu(D.c,2).m,...FOLK.gpu(D.w,3).m]}};
// its own light. lv: the song's level, k: the lightning
const light=(lv,k=0)=>{frame.fog.set([.066+.18*k,.011+.137*k,.018+.090*k,.00095]);frame.key.set([-.4472,.5963,.6460,1.15*lv]);frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.12,.042,.052,1]);frame.rim.set([.22,.022,.03,0]);frame.lamp.set([0,0,0,0]);frame.lampC.set([1,.62,.28,7])};
// the camera at bar b: position, forward, up
const way=b=>{const c=LA_cam(WAY(b));return{p:c.p,f:[Math.sin(c.yaw)*Math.cos(c.pit),Math.sin(c.pit),-Math.cos(c.yaw)*Math.cos(c.pit)],u:[Math.sin(c.roll),Math.cos(c.roll),0],tn:.56}};
// e: the eye in the city's coordinates (or the plain's); beats so far; k: the lightning
const ST=[0,1,.10,0];
return{init,light,way,OVER,DOWN,FLOOR,SKY,city:(e,q,k)=>{ST[0]=k;const g=len(e)>1350?G.q:len(sub(e,DOWN))<230?G.n:G.c;FOLK.draw(g,e,q,{st:ST,l:g,turn:.3,near:1})},skyline:(e,q)=>{ST[0]=0;FOLK.draw(G.s,e,q,{st:ST})},yard:(e,q)=>{ST[0]=0;FOLK.draw(G.y,e,q,{st:ST,turn:.5})},info:()=>D&&Object.values(D).map(FOLK.count)}})();
