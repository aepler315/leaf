// The same crease travels through the queue, around the turning roll and into the wall.
const RIDE=(()=>{
const D=Math.PI/180,N=24,DA=TAU/N,RP_=10,RT=10.9; // pleat count, angle, pitch radius and rim
const CX=76,CY=AISLE,CZ=10.9,LOAD=-120*D,EYE_=RT+.70,SIDE=1.72;            // the wheel stands in the aisle; A: 0 is up, + turns away from the line. LOAD: where we get on
const GAPL=2.8,AHEAD=9,FRONT=65.6;                              // spacing of the line, prints ahead of us, front position
const snap=b=>MAP?barAtQ(Math.round(Q4(b))):b,near=(b,k)=>{const s=barAtQ(Math.round(Q4(b)*k)/k);return Math.abs(tOf(s)-tOf(b))<.5?s:b}; // near: the nearest part of a beat, if there is one
const STEPB=[32.75,33.25,35.5,36,36.5,37,37.5,38,38.75],LOADB=40,BEATS=()=>CALM?4:16; // when the line moves up with the act switched off (with it: RUSH, EVEN); when our place opens
// ----- it was always like this. Something goes through the line the way one goes through a card file: a gap opens at its front and runs down it, a print every half beat.
// What it is about to reach leans back, what it has left drops forward over one corner, shows its room and is stood up again. Nothing has come of it. Every two bars, always the same,
// and it was going on before we came. It goes past us at 31.5, 33.5 and 35.5, and we go over with the others. At 37.5 those before us have their turn as always, only we are pulled back
// and not put down again. We hang there until the line is taken, from 38 on. ONCE: how far a print has gone over, forward; US: the same for us. x: places since the gap passed,
// sixteen from one round to the next
const ONCE=curve([[-3.6,0],[-1.7,-.20],[-.6,-.46],[-.35,-.44],[.75,.80],[1.7,.84],[2.9,.70],[4.0,.38],[5.2,.06],[6.0,0]]);
const US=curve([[-3.4,0],[-1.7,-.17],[-.6,-.50],[-.2,-.48],[1.35,.33],[2.1,.42],[3.7,.10],[5.0,0]]);
// RUSH: when each of the nine before us is taken by the roll, faster and faster. EVEN: the same at one pace, for calm mode, and the faster the film runs the nearer we go to it: it is what we are moved by.
// STUCK: how many places before the gap reaches us it stops with us; KEPT: how far back we are kept
const RUSH=[38,38.25,38.5,38.625,38.75,38.8125,38.875,38.9375,39],EVEN=RUSH.map((_,i)=>38+i/8),STUCK=-.35,KEPT=-.30;
// kept until the song, calm mode or the switch changes
// q: the beat on which it is to pass us for the last time, a second before the line is taken: 37.5
// q2: the same for the rounds after we are gone, so that when we look back the gap is where we look
// n: beats in a round, a power of two. Aimed at 3 to 5 s (up to 8 on a long song, or there would be too many), it comes out at 2 to 6 s on most songs, and at least two go past us
// r: how long a round is, 1 is two bars. g: how far we go over, less in the short rounds of a film that is not fast; on a fast one the smoothing of the camera's way holds the view back already. So it never turns much faster than on the original. halt: when it stops with us, just after we are furthest back. moves: when the line moves up
const DUE=(()=>{let m,c,w,d;return()=>{if(!d||m!==MAP||c!==CALM||w!==WITH.again){m=MAP;c=CALM;w=WITH.again;
 const T=tOf(37.5)-tOf(35.5),q=Q4(near(barOf(tOf(38)-1),1));let n=Math.pow(2,Math.floor(Math.log2(cl(T,3,cl(T*.4,4.6,8))*(Q4(37.5)-Q4(35.5))/T)+.5));while(n>1&&barAtQ(q-n*2.07)<31)n/=2;
 d={q,n,q2:Math.round((Q4(43.2)-.6*n)*4)/4,r:cl((barAtQ(q)-barAtQ(q-n))/2,.08,1),g:cl((tOf(barAtQ(q))-tOf(barAtQ(q-n)))*Math.pow(Math.max(1,speedAt(35)),1.4)/3.4,.6,1),halt:barAtQ(q+n*STUCK/16),moves:w?RUSH.map((b,i)=>c?EVEN[i]:mix(Math.max(near(b,4),b-.045),EVEN[i],ss(1,1.3,speedAt(38.5)))):STEPB.map(snap)}}return d}})();
// x for place k. The last round is not followed by another, or only once we are gone (on)
const since=(k,b,on)=>{const{q,n,q2}=DUE(),x=16*(Q4(b)-(on?q2:q))/n+AHEAD-k,r=Math.floor((x+6)/16);return x-16*(on?r:Math.min(0,r))};
// once we are gone it goes on as before, through those that were behind us (q2: so that we see it when we look back). The last time they wait as we do: it has not come past us.
// The front ones have the roll before them and cannot fall far, and each may go a little further than the one ahead of it (stiff)
const stiff=(a,k)=>a>0?a*(k<1?.12:k<2?.34:k<3?.56:k<4?.76:k<5?.92:1):a;
const over=(i,b)=>{if(!WITH.again)return 0;const k=i-AHEAD-1;
 if(i>AHEAD&&b>39)return stiff(ONCE(since(k,b,1)),k)*ss(39.95,40.25,b);return i>AHEAD?ONCE(since(i,Math.min(b,DUE().halt)))*(1-ss(38,39,b)):stiff(ONCE(since(i,b)),i)};
// the sides close up on it, the right one late. Outward they would run into the pages of the next books
const passing=(i,b)=>{if(!WITH.again)return 0;const x=b>39?since(i-AHEAD-1,b,1):since(i,i<AHEAD?b:Math.min(b,DUE().halt));return ss(-2.4,-.3,x)*(1-ss(1.2,3.8,x))*(1-ss(38,39,b)+ss(39.95,40.25,b))};
// how far we have gone over: like the others, until it stops with us
const lean=b=>{const{q,n,halt:h}=DUE();return mix(US(since(AHEAD,Math.min(b,h))),KEPT,ss(STUCK-1.6,STUCK+.8,16*(Q4(b)-q)/n))};
const swayed=b=>WITH.again?lean(b)*(1-ss(37.95,39,b))*(CALM?.35:DUE().g):0;
// we go back over one shoulder, always the same one: 1 when we are furthest back, .35 in calm mode
const shoulder=b=>WITH.again?ss(.02,.44,-lean(b))*(CALM?.35:1):0;
// the main light, the fog and the camera's smoothing keep one value from the first round we stand in to the last, so that each is like the one before
const alike=(b,v,k)=>{if(!WITH.again)return v;const e=Math.max(37.5,DUE().halt);return mix(v,k,ss(30.2,30.9,b)*(1-ss(e,Math.max(38.2,e+.5),b)))};
// one move of the line: a quick shuffle
const moved=b=>{let n=0;for(const a of DUE().moves)n+=sss(a,a+.30,b);return n+sss(snap(39.95),snap(39.95)+.3,b)*1};
const mine=b=>FRONT-GAPL*(AHEAD-Math.min(AHEAD,moved(b)));     // where we stand
// the roll advances two pleats per print, then two per beat, all the way round and off at the top
const turned=b=>{let n=-AHEAD-1;for(const a of DUE().moves)n+=sss(a+.10,a+.42,b);n+=sss(39.2,39.5,b);if(b<=LOADB)return n;
 const q0=Q4(LOADB),q=(Q4(b)-q0)/(Q4(44)-q0)*BEATS();return Math.min(BEATS(),click(q,CALM?1:.80))+Math.max(0,b-44)*2};
const angle=b=>LOAD+turned(b)*2*DA;                             // of our own pleat
const onW=(A,r,x=0)=>HW(CX+r*Math.sin(A),CY+x,CZ+r*Math.cos(A)),eA=A=>HD(Math.sin(A),0,Math.cos(A)),tA=A=>HD(Math.cos(A),0,-Math.sin(A));
// Each pleat is a bent page, set radially. One socket is our own.
const PW_=1.9,HT=PW_*STOCK.RAT,RC=EYE_+.076*HT-HT/2,COLX=j=>SIDE+j*PW_,FEET=RC-HT/2;
let DT_=null,G=null,W=null,S_=null;const MR=m4(),STR=[0,1,.22,0];
const rollBuild=own=>{
 const L=STOCK.list();
 for(let i=0;i<N;i++)for(let j=-17;j<=17;j++){
  if(own&&(j===-1&&i%2===0&&i/2<=AHEAD&&i>0||j===0&&i===0))continue;
  const a=i*DA,e=[0,Math.cos(a),Math.sin(a)],t=[0,-Math.sin(a),Math.cos(a)];
  const q=Math.abs(j),d=Math.min(i,N-i);
  if(WITH.one&&q>2+4*SPREAD(i,j+40))continue;                    // a wheel as long as a street would be a wall of scales. Its ends are open, and the land shows on both sides
  // The crease on either side stays with us. The next few dip below
  // our line of sight, leaving a window onto the turning surroundings.
  const gap=own?(1-ss(1,5,d))*(1-ss(0,2,q)):0;
  let h=HT-4.2*gap,X=[-2*PW_,0,0],Z=mul(t,PW_*2),kind=i%3===1?2:0,film=own?.78:.44;
  // Away from our place no scale is like the next: some are cut low, some turned aside, some are only paper (25_stock)
  if(WITH.one&&(!own||d>4||q>2)){
   const v=SPREAD(i,j),r=v<.20?.95:v>.86?-.95:0;
   h*=v<.20?.80:v<.36?.46:v<.52?.70:v<.70?.92:1;
   if(r){const c=Math.cos(r),s=Math.sin(r);X=add(mul(X,c),t,2*PW_*s);Z=add(mul(t,PW_*2*c),[2*PW_*s,0,0])}
   if(v>.20&&v<.86){film=0;kind=v<.30?1:v<.36?3:v<.62?0:2}
  }else if(WITH.one&&(d>1||q>1)){const v=SPREAD(i+3,j+9);if(v<.5){film=0;kind=v<.3?0:2;h*=.86}}  // and near it too, except for those next to us
  STOCK.put(L,add([COLX(2*j),0,0],e,FEET+h/2),X,mul(e,h/2),Z,
   kind,i+j,0,film,q<3&&(!own||d<4)?0:q<5||!own&&j>0?1:q<14?2:3)
 }
 for(let i=0;i<16;i++){const a=i/16*TAU,e=[0,Math.cos(a),Math.sin(a)];STOCK.sheet(L,add([SIDE,0,0],e,3.6),[WITH.one?17:66,0,0],mul([0,-e[2],e[1]],.8),mul(e,.15),2,PW_)}
 return STOCK.pack(L)
};
const init=()=>{DT_=DT_||[rollBuild(true),rollBuild(false)];G=DT_.map(d=>[0,1,2].map(k=>STOCK.gpu(d,k)));W=STOCK.live(700,0);S_=STOCK.live(24,0)};
const roll=(g,cx,A)=>{const p=rel(HW(cx,CY,CZ));mBasis(MR,HB,eA(A),tA(A),p);const d=len(add(p,HB,cl(-dot(p,HB),-62,62)));STOCK.draw(g[d>45?2:d>24?1:0],[0,0,0],0,{M:MR,st:STR,room:2.18})};
const back_=b=>CALM?0:sss(41.95,42.25,b)*(1-sss(42.62,42.95,b));
// As a closure approaches, one bank starts to bend early. The opposite bank
// yields late. The impulse comes back down the queue after we have moved.
function pressure(b,events,k,most=9){
 let v=0;
 for(const beat of events){
  const t=b-beat-.064*k;
  if(t>-.46&&t<.58)v+=ss(-.46,-.04,t)*(1-ss(.02,.58,t));
 }
 return Math.min(v,most)*(CALM?.5:1)
}
// which way a sheet stands that has gone over: a print over one corner (SLANT), a side sheet along the lane
const forward=HD(1,0,0),SLANT=.24,leant=a=>add(mul(HN,Math.cos(a)),forward,Math.sin(a)),tipped=a=>add(add(mul(HN,Math.cos(a)),forward,Math.sin(a)*Math.cos(SLANT)),HB,Math.sin(a)*Math.sin(SLANT));
// not every one in the line is a print: many are the plain side of the same paper, like the land (31_land). Those next to us are prints
const cloth=i=>WITH.one&&i!==AHEAD-1&&i!==AHEAD+1&&SPREAD(i,2)<.5,ROLL=[0,2,1,2,0],dyed=i=>ROLL[((i*3)%5+5)%5];
function line(b){
 const mv=moved(b),{moves}=DUE(),a_=WITH.again,lift=a_?0:ss(33.1,33.9,b)*(1-ss(35.4,36.1,b));
 for(let i=0;i<AHEAD+18;i++){
  if(i===AHEAD)continue;
  // With the act several are in the air at once: each leaves at its own moment, from where it stands
  const k=i-mv,gone=over(i,b),taken=a_&&i<AHEAD?b>=moves[i]:k<0,x=FRONT-GAPL*Math.max(0,k),z=5.45+.54*Math.sin(Math.max(0,k)*.7);
  const pull=pressure(b,moves,k,a_?.8:9),bend=.07+.14*pull-.12*lift,twist=.16*Math.sin(k*.9)*(1-Math.min(1,1.2*Math.abs(gone)))+.22*pull;
  // A central run of prints with two long returns, like a concertina opened
  // below eye level. The folds just ahead begin to part before the step.
  if(!taken)folds.push(rel(HW(x,CY-.55-.5*z*Math.sin(gone)*Math.sin(SLANT),-1.2)),gone?tipped(gone):HN,forward,z,5.5,cloth(i)?dyed(i):0,i-AHEAD,bend,twist,cloth(i)?0:.94);
  // with the act many go at once, so the last of the sides are still beside us as they leave: they are drawn down over one place
  const down=a_?ss(0,1,-k):0;
  if(k>=0||a_&&k>-1&&i<AHEAD)for(const side of [-1,1]){
   const late=side<0?b-.09:b,wait=side===1?pull:pressure(b-.17,moves,k,a_?.8:9);
   const op=passing(i,late),check=side<0?(a_?0:ss(36.84,37.32,b)*(1-ss(37.45,37.91,b)))*(1-ss(1,5,k)):0;
   const q=rel(HW(k<0?FRONT-GAPL*k:x,CY-.55+side*(3.65+.65*lift-.28*op),-1.2));
   folds.push(q,a_?leant(.38*over(i,late)):HN,mul(HB,-side),(6.85+.45*Math.sin(.61*k+side))*(1-down),3.06,WITH.one?dyed(i+side):side===1?0:2,i-AHEAD+side,.12+.47*wait+.52*check-.30*op,.08*side+.43*check,WITH.one&&SPREAD(i,side+4)<.7?0:.59);
  }
  if(taken&&i<AHEAD){
   const a=moves[i],u=ss(a,a+.36,b);
   if(u>=1)continue;
   const A=angle(b)+2*DA*(AHEAD-i),q=onW(A,FEET,COLX(-2)),p0=HW(x,CY-.55,-1.2);
   // the roll turns under those that are still in the air: they go over by the angle, always back toward us, or the last ones would flip to the other side half way.
   // Each makes room for the next before it goes over: on along the line first, and over in half the time. Otherwise they cut through each other right in front of us
   const w_=mix(gone,A,ss(a,a+.175,b)),U=a_?eA(w_):nrm(mixv(HN,eA(A),u)),V=a_?tA(w_):nrm(mixv(forward,tA(A),u));
   const arc=Math.sin(Math.PI*(a_?Math.pow(u,.75):u));let p=add(add(mixv(p0,q,u),HN,(a_?1.5:.9)*arc),forward,a_?4.5*arc:0);
   // it keeps clear of us, more and more as it leaves: at once, the one before us hopped aside
   const r=rel(p),c=add(r,U,-cl(dot(r,U),-6,0)),s=dot(c,HB),h2=dot(c,c)-s*s,w=a_?3.05*ss(0,.3,u):3.05;
   if(h2<w*w)p=add(p,HB,Math.min(0,-Math.sqrt(w*w-h2)-s));
   folds.push(rel(p),U,V,mix(z,HT,u),mix(5.5,2*PW_,u),cloth(i)?dyed(i):0,i-AHEAD,(a_?bend:.21)*(1-u),(a_?twist:.22)*(1-u),cloth(i)?0:mix(.94,.9,u));
  }
 }
}
// the camera's way is smoothed, so while we ride the wheel goes by where we are, not the other way round: nothing on it may move against us
const shiftT=b=>mix(-.38,.38,back_(b)),turnedTo=b=>{const A=angle(b),w=ss(39.9,40.2,b)*(1-ss(43.62,43.8,b));if(w<=0)return A;const c=sub(E,homeC()),x=dot(c,HA)-CX,z=c[2]-CZ;let a=Math.atan2(x,z)-shiftT(b)/EYE_;a-=TAU*Math.round((a-A)/TAU);return mix(A,a,w)};
// all of it, in the plain's space. It is there from 19.6 on, while none of it is in the picture: from 22 on, as before, it sprang up over a third of the view in one frame
function plain(b){if(b<19.6||b>52)return;const A=turnedTo(b);
 // the places of those still in the line are empty. With the act a print keeps its picture the way round it had in the line; it used to flip as it landed
 S_.n=0;for(let k=1;k<=AHEAD;k++){if(b<DUE().moves[AHEAD-k]+.36)continue;const q=A+2*k*DA;S_.put(rel(onW(q,RC,COLX(-2))),mul(HB,(WITH.again?2:-2)*PW_),mul(eA(q),HT/2),mul(tA(q),2*PW_),cloth(AHEAD-k)?dyed(AHEAD-k):0,-k,0,cloth(AHEAD-k)?0:.9)}
 roll(G[0],CX,A);roll(G[1],CX+2*RP_,-A+DA/2);STOCK.use([0,0,0],0,{st:STR});S_.draw();line(b)}
// ----- our own pose. In the line, then on the rim: there what is next to us stays put and everything else turns
const pose=b=>{const A=angle(b),e=eA(A),T=tA(A),back=back_(b),out=sss(42.72,43.0,b)*(1-sss(43.2,43.6,b)),p=add(onW(A,EYE_,SIDE),T,shiftT(b));
 const dn=ss(41.3,41.6,b)*(1-ss(41.9,42.1,b));let f=nrm(add(add(T,e,mix(-.62,-.30,dn)),HB,mix(-.34,-.20,dn)));f=rotv(f,e,-Math.PI*.86*back);f=nrm(mixv(f,toDir_(p,HW(FRONT-3.2,CY+.9,4.4)),out));return{p,f,u:e,tn:.88}};
const queue=b=>{const x=mine(b)-.15,o=WITH.again,up=o?0:ss(33.3,34.0,b)*(1-ss(34.9,35.5,b)),sd=o?0:ss(36.6,37.1,b)*(1-ss(38.3,38.8,b)),st=o?0:ss(37.8,38.2,b)*(1-ss(38.7,39.1,b)),sl=o?1.3*ss(38.5,39.2,b):0,sh=shoulder(b),ro=o?mix(.17*sh,CALM?.12:.22,ss(38.3,39.1,b)):0,ph=moved(b)%1;
 const p=HW(x,CY-.55-1.45*sd+sl,4.75+.10*Math.sin(ph*Math.PI)+.25*sd);let f=nrm(add(HD(1,mix(0,.10,sd),mix(-.02,.16,o?ss(37.8,39.2,b):ss(37,39,b))),HN,up*1.35));f=nrm(mixv(f,toDir_(p,HW(FRONT-.4,CY+1.45,4.7)),st));
 // we go over as they do, from the foot, and look down three quarters further than we lean, into the room that lies open. As we are taken we go left, to our
 // place in the roll, and lean right (sl, ro): straight on, two rows of arches stand mirrored there, a face
 const a=swayed(b);f=rotv(f,HN,-.20*sh*(1-ss(38.1,39,b)));const u=ro?rotv(HN,f,ro):HN;if(!a)return{p,f,u,tn:.74};const h=dot(sub(p,homeC()),HN)+1.2;return{p:add(add(p,forward,h*Math.sin(a)),HN,h*(Math.cos(a)-1)),f:rotv(f,HB,a+.75*Math.max(0,a)),u:rotv(u,HB,a+.75*Math.max(0,a)),tn:.74}};
const toDir_=(p,q)=>nrm(sub(q,p));
// ----- the wall. In press coordinates: x' along the belt, y up, z' across. It bends round toward us on both sides, so we see what we are part of
const RW=13,WS=2.75,BW=1.25,BH=2.0,BD=.45,Y0=.35,MYC=2,COLS=44,ROWSW=11;        // radius, where its middle stands along the belt, a pitch, half a height, our course
const dA_=BW/RW,EYEY=Y0+(MYC+.5)*BH+.42*2*BH;
const OPEN=[[1,3],[-1,1],[2,1],[-2,3],[0,4],[1,0],[-1,4]],PUTB=[70.5,71,71.5,72.5,73,74,74.5];          // the places that are filled while we watch: [column, course], and when
const lands=(r,c)=>r<=MYC?0:69.5+(r-MYC-1)*.25+(r==MYC+1&&c?-.25:0);                                   // each course comes down on a beat, the first one on our head
const wp=(x,y,z)=>add(add(add(beltW(0),[0,1,0],y-beltW(0)[1]),BX,x),BZ,z);
const brickAt=(c,r,k=0)=>{const a=(c+(r%2?.5:0))*dA_,n=add(mul(BX,Math.cos(a)),BZ,Math.sin(a)),t=add(mul(BZ,Math.cos(a)),BX,-Math.sin(a)),R=RW+BD+k;return{o:wp(WS+RW-R*Math.cos(a),Y0+(r+.5)*BH,-R*Math.sin(a)),n,t}};
// A whole course tightens around its missing section before the print arrives. How far it does at one place; st: when the prints arrive
const tight=(c,r,b,st)=>{let v=0;for(let i=0;i<OPEN.length;i++){const d=Math.abs(c-OPEN[i][0])+Math.abs(r-OPEN[i][1]),t=b-st[i]+.05*d;if(d<7&&t>-.45&&t<.5)v+=ss(-.45,.02,t)*(1-ss(.07,.5,t))*(1-d/7)}return v*(CALM?.25:.64)};
// Adjacent leaves see the room from adjacent instants. The central vacancy is ours.
function wall(b){
 W.n=0;
 const st=PUTB.map(snap);let mv=0;for(const a of st)mv+=sss(a,a+.32,b);
 // they draw themselves straight as we are pulled out, and what was a slope of loose strips is one picture
 const loose_=1-sss(75.0,75.62,b);
 for(let r=0;r<ROWSW;r++){
  const la=lands(r,1),tq=la?snap(la):0,u_=la?ss(tq-.34,tq,b):1;
  if(u_<=0)continue;
  for(let c=-COLS/2;c<=COLS/2;c++){
   if(Math.abs((c+(r%2?.5:0))*dA_)>2.02||r===MYC&&c===0)continue;
   // beside us there is only the land until just before we are pulled out. Then the rest of the wall comes down round us, from our place to its ends, out of a height where nothing of it is in the picture yet
   const u=WITH.one&&Math.abs(c)>3?Math.min(u_,ss(-.34,0,b-74.62-.034*(Math.abs(c)-4)-.03*SPREAD(c,r+3))):u_;if(u<=0)continue;
   const came=OPEN.findIndex(p=>p[0]===c&&p[1]===r);if(came>=0&&b<st[came]+.35)continue;
   const B=brickAt(c,r),{t}=B,x=c+(r%2?.5:0);let{o,n}=B,up=UP,wide=1;
   // coming down it stays one sheet: it lies further out than it stood, so every strip gets as much wider
   const fl=LEAF.fall(b,.5+x/COLS);if(fl>0){const y=(r+.5)*BH,s=Math.sin(fl),k=Math.cos(fl);wide+=y*s/(RW+BD);o=add(add(o,UP,y*(k-1)+.4*s),n,-y*s);up=add(mul(UP,k),n,-s);n=add(mul(n,k),UP,s)}
   const pull=tight(c,r,b,st);
   // no course is like the next either: some prints are bent open, some are only paper (they still carry their part of the large picture), some are cut low and let the land behind through
   const v=WITH.one&&came<0&&Math.abs(c)+Math.abs(r-MYC)>1?SPREAD(c,r):.99,far_=WITH.one&&Math.abs(c)>3,low_=v<.17?mix(1,.62,loose_):1,bare_=v>.30&&v<.52||far_&&v<.80;
   // further from us not even the courses run on: each strip hangs a little higher or lower than the next, and is longer or shorter
   if(far_&&loose_>0){const v2=SPREAD(c,r+7),v3=SPREAD(c+5,r);o=add(add(o,UP,loose_*(v2-.5)*BH*1.1),n,-.5*loose_*(v3-.5));up=mul(up,1+.65*loose_*v3)}
   W.put(rel(add(o,UP,(1-u*u)*7+(far_?30*Math.pow(1-cl(u*4),3):0)-BH*.52*(1-low_))),mul(t,-BW*1.07*wide),mul(up,BH*.52*low_),mul(n,BW),bare_?(v<.35&&(v<.10||!far_)?7:6):r%3===2?7:6,121+c+48*r,pull+(v<.10?-.16:v>.52&&v<.66?.30:0),bare_||v>.28&&v<.52?.002:.90);
  }
 }
 // The same sheet leaves the line, turns and folds down to its final width.
 // At u=1 its axes, UVs, print, thickness and bend match the seated strip above.
 for(let i=0;i<26;i++){
  const k=Math.max(0,i-mv),u=i<st.length?ss(st[i],st[i]+.35,b):0;
  if(u>=1)continue;
  const [c,r]=OPEN[i]||[i,MYC],q=pressure(b,st,k);
  const w=mix(7.2,BW*1.07,u),h=mix(4.5,BH*1.04,u);
  const start=wp(14.5+3.1*k,1.05+h/2,1.9*Math.sin(k*.62));
  const p=u?add(mixv(start,brickAt(c,r).o,u),UP,3.6*Math.sin(u*Math.PI)):start;
  const a=mix(Math.PI-.14*Math.sin(k*.55)+.32*q,(c+(r%2?.5:0))*dA_,u);
  const sn=Math.sin(a),cs=Math.cos(a);
  const X=add(mul(BX,sn),BZ,-cs),Z=add(mul(BX,cs),BZ,sn);
  W.put(rel(p),mul(X,w),[0,h/2,0],mul(Z,mix(w,BW,u)),r%3===2?7:6,
        121+c+48*r+.5*(1-u),mix(.11+.22*q,tight(c,r,b,st),u),.90);
 }
 STOCK.use([0,0,0],0);W.draw()
}
// we are knocked in, sit there while it closes over us, look at the ones next to us, and are pushed out again
const jolt=b=>{let v=0;for(let r=MYC+1;r<ROWSW;r++){const x=tOf(b)-tOf(snap(lands(r,1)));if(x>0&&x<.6)v+=Math.exp(-x*9)*Math.sin(x*38)*(r==MYC+1?.055:.022)}return v};
const glance=curve([[69.6,0,0],[70.2,0,.04],[70.75,-.98,.02],[71.45,-.98,.05],[72.0,0,-.03],[72.7,0,-.05],[73.3,1.0,.03],[73.85,1.0,.10],[74.4,.15,.42],[75.0,0,-.02],[75.5,0,0],[76.5,0,0]]);
// the books of the next rows stand back a little beside our place, or the tips of their pages come through the sheets next to us
const aside=(b,x,y)=>{if(!WITH.again||b<30||b>39.2)return 0;const u=x*HA[0]+y*HA[1]-mine(b),v=x*HB[0]+y*HB[1]-CY;return Math.abs(v)>8?0:1.55*Math.sign(v)*ss(30.1,30.9,b)*(1-ss(38.3,39.1,b))*ss(-9,-6,u)*(1-ss(27,31,u))};
// The land stands still meanwhile: the beats of that time do not count for it. Whole beats, so that afterwards it goes on clicking with the song. q: its beats at a bar
const rest=(b,q)=>{if(!WITH.again||b<30)return q(b);const x=q(b),h=Math.max(q(30),Math.floor(q(30.9)));return Math.min(x,h)+Math.max(0,x-h-Math.ceil(q(Math.max(37.5,DUE().halt))-h))};
return{init,plain,aside,wall,pose,queue,alike,rest,due:DUE,angle,EYEY,jolt,glance,mine,TOP:[CX,CY+SIDE,CZ+EYE_]}})();
