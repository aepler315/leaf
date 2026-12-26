// The same crease travels through the queue, around the turning roll and into the wall.
const RIDE=(()=>{
const D=Math.PI/180,N=24,DA=TAU/N,RP_=10,RT=10.9; // pleat count, angle, pitch radius and rim
const CX=76,CY=AISLE,CZ=10.9,LOAD=-120*D,EYE_=RT+.70,SIDE=1.72;            // the wheel stands in the aisle; A: 0 is up, + turns away from the line. LOAD: where we get on
const GAPL=2.8,AHEAD=9,FRONT=65.6;                              // spacing of the line, prints ahead of us, front position
const snap=b=>MAP?barAtQ(Math.round(Q4(b))):b;
const STEPB=[32.75,33.25,35.5,36,36.5,37,37.5,38,38.75],LOADB=40,BEATS=()=>CALM?4:16; // when the line moves up; when our place opens
// one move of the line: a quick shuffle
const moved=b=>{let n=0;for(const s of STEPB){const a=snap(s);n+=sss(a,a+.30,b)}return n+sss(snap(39.95),snap(39.95)+.3,b)*1};
const mine=b=>FRONT-GAPL*(AHEAD-Math.min(AHEAD,moved(b)));     // where we stand
// the roll advances two pleats per print, then two per beat, all the way round and off at the top
const turned=b=>{let n=-AHEAD-1;for(const s of STEPB){const a=snap(s);n+=sss(a+.10,a+.42,b)}n+=sss(39.2,39.5,b);if(b<=LOADB)return n;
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
  // The crease on either side stays with us. The next few dip below
  // our line of sight, leaving a window onto the turning surroundings.
  const gap=own?(1-ss(1,5,d))*(1-ss(0,2,q)):0;
  const h=HT-4.2*gap;
  STOCK.put(L,add([COLX(2*j),0,0],e,FEET+h/2),[-2*PW_,0,0],mul(e,h/2),mul(t,PW_*2),
   i%3===1?2:0,i+j,0,own?.78:.44,q<3&&(!own||d<4)?0:q<5||!own&&j>0?1:q<14?2:3)
 }
 for(let i=0;i<16;i++){const a=i/16*TAU,e=[0,Math.cos(a),Math.sin(a)];STOCK.sheet(L,add([SIDE,0,0],e,3.6),[66,0,0],mul([0,-e[2],e[1]],.8),mul(e,.15),2,PW_)}
 return STOCK.pack(L)
};
const init=()=>{DT_=DT_||[rollBuild(true),rollBuild(false)];G=DT_.map(d=>[0,1,2].map(k=>STOCK.gpu(d,k)));W=STOCK.live(700,0);S_=STOCK.live(24,0)};
const roll=(g,cx,A)=>{const p=rel(HW(cx,CY,CZ));mBasis(MR,HB,eA(A),tA(A),p);const d=len(add(p,HB,cl(-dot(p,HB),-62,62)));STOCK.draw(g[d>45?2:d>24?1:0],[0,0,0],0,{M:MR,st:STR,room:2.18})};
const back_=b=>CALM?0:sss(41.95,42.25,b)*(1-sss(42.62,42.95,b));
// As a closure approaches, one bank starts to bend early. The opposite bank
// yields late. The impulse comes back down the queue after we have moved.
function pressure(b,events,k){
 let v=0;
 for(const beat of events){
  const t=b-snap(beat)-.064*k;
  if(t>-.46&&t<.58)v+=ss(-.46,-.04,t)*(1-ss(.02,.58,t));
 }
 return v*(CALM?.5:1)
}
const forward=HD(1,0,0);
function line(b){
 const mv=moved(b),lift=ss(33.1,33.9,b)*(1-ss(35.4,36.1,b));
 for(let i=0;i<AHEAD+18;i++){
  if(i===AHEAD)continue;
  const k=i-mv;
  if(k>=0){
   const pull=pressure(b,STEPB,k);
   const x=FRONT-GAPL*k,z=5.45+.54*Math.sin(k*.7);
   // A central run of prints with two long returns, like a concertina opened
   // below eye level. The folds just ahead begin to part before the step.
   const base=rel(HW(x,CY-.55,-1.2));
   folds.push(base,HN,forward,z,5.5,0,i-AHEAD,.07+.14*pull-.12*lift,.16*Math.sin(k*.9)+.22*pull,.94);
   for(const side of [-1,1]){
    const wait=side===1?pull:pressure(b-.17,STEPB,k);
    const check=side<0?ss(36.84,37.32,b)*(1-ss(37.45,37.91,b))*(1-ss(1,5,k)):0;
    const q=rel(HW(x,CY-.55+side*(3.65+.65*lift),-1.2));
    folds.push(q,HN,mul(HB,-side),6.85+.45*Math.sin(.61*k+side),3.06,side===1?0:2,i-AHEAD+side,.12+.47*wait+.52*check,.08*side+.43*check,.59);
   }
  }else if(i<AHEAD){
   const a=snap(STEPB[i]),u=ss(a,a+.36,b);
   if(u>=1)continue;
   const A=angle(b)+2*DA*(AHEAD-i),q=onW(A,FEET,COLX(-2)),p0=HW(FRONT,CY-.55,-1.2);
   const U=nrm(mixv(HN,eA(A),u));
   let p=add(mixv(p0,q,u),HN,.9*Math.sin(u*Math.PI));
   const r=rel(p),c=add(r,U,-cl(dot(r,U),-6,0)),s=dot(c,HB),h2=dot(c,c)-s*s,w=3.05;
   if(h2<w*w)p=add(p,HB,Math.min(0,-Math.sqrt(w*w-h2)-s));
   folds.push(rel(p),U,nrm(mixv(forward,tA(A),u)),mix(5.45,HT,u),mix(5.5,2*PW_,u),0,i-AHEAD,.21*(1-u),.22*(1-u),.88);
  }
 }
}
// the camera's way is smoothed, so while we ride the wheel goes by where we are, not the other way round: nothing on it may move against us
const shiftT=b=>mix(-.38,.38,back_(b)),turnedTo=b=>{const A=angle(b),w=ss(39.9,40.2,b)*(1-ss(43.62,43.8,b));if(w<=0)return A;const c=sub(E,homeC()),x=dot(c,HA)-CX,z=c[2]-CZ;let a=Math.atan2(x,z)-shiftT(b)/EYE_;a-=TAU*Math.round((a-A)/TAU);return mix(A,a,w)};
// all of it, in the plain's space
function plain(b){if(b<22||b>52)return;const A=turnedTo(b);
 // the places of those still in the line are empty
 S_.n=0;for(let k=1;k<=AHEAD;k++){if(b<snap(STEPB[AHEAD-k])+.36)continue;const q=A+2*k*DA;S_.put(rel(onW(q,RC,COLX(-2))),mul(HB,-2*PW_),mul(eA(q),HT/2),mul(tA(q),2*PW_),0,-k,0,.9)}
 roll(G[0],CX,A);roll(G[1],CX+2*RP_,-A+DA/2);STOCK.use([0,0,0],0,{st:STR});S_.draw();line(b)}
// ----- our own pose. In the line, then on the rim: what is next to us stays put and everything else turns
const pose=b=>{const A=angle(b),e=eA(A),T=tA(A),back=back_(b),out=sss(42.72,43.0,b)*(1-sss(43.2,43.6,b)),p=add(onW(A,EYE_,SIDE),T,shiftT(b));
 const dn=ss(41.3,41.6,b)*(1-ss(41.9,42.1,b));let f=nrm(add(add(T,e,mix(-.62,-.30,dn)),HB,mix(-.34,-.20,dn)));f=rotv(f,e,-Math.PI*.86*back);f=nrm(mixv(f,toDir_(p,HW(FRONT-3.2,CY+.9,4.4)),out));return{p,f,u:e,tn:.88}};
const queue=b=>{const x=mine(b)-.15,up=ss(33.3,34.0,b)*(1-ss(34.9,35.5,b)),sd=ss(36.6,37.1,b)*(1-ss(38.3,38.8,b)),st=ss(37.8,38.2,b)*(1-ss(38.7,39.1,b)),ph=moved(b)%1;
 const p=HW(x,CY-.55-1.45*sd,4.75+.10*Math.sin(ph*Math.PI)+.25*sd);let f=nrm(add(HD(1,mix(0,.10,sd),mix(-.02,.16,ss(37,39,b))),HN,up*1.35));f=nrm(mixv(f,toDir_(p,HW(FRONT-.4,CY+1.45,4.7)),st));return{p,f,u:HN,tn:.74}};
const toDir_=(p,q)=>nrm(sub(q,p));
// ----- the wall. In press coordinates: x' along the belt, y up, z' across. It bends round toward us on both sides, so we see what we are part of
const RW=13,WS=2.75,BW=1.25,BH=2.0,BD=.45,Y0=.35,MYC=2,COLS=44,ROWSW=11;        // radius, where its middle stands along the belt, a pitch, half a height, our course
const dA_=BW/RW,EYEY=Y0+(MYC+.5)*BH+.42*2*BH;
const OPEN=[[1,3],[-1,1],[2,1],[-2,3],[0,4],[1,0],[-1,4]],PUTB=[70.5,71,71.5,72.5,73,74,74.5];          // the places that are filled while we watch: [column, course], and when
const lands=(r,c)=>r<=MYC?0:69.5+(r-MYC-1)*.25+(r==MYC+1&&c?-.25:0);                                   // each course comes down on a beat, the first one on our head
const wp=(x,y,z)=>add(add(add(beltW(0),[0,1,0],y-beltW(0)[1]),BX,x),BZ,z);
const brickAt=(c,r,k=0)=>{const a=(c+(r%2?.5:0))*dA_,n=add(mul(BX,Math.cos(a)),BZ,Math.sin(a)),t=add(mul(BZ,Math.cos(a)),BX,-Math.sin(a)),R=RW+BD+k;return{o:wp(WS+RW-R*Math.cos(a),Y0+(r+.5)*BH,-R*Math.sin(a)),n,t}};
// A whole course tightens around its missing section before the print arrives.
// Adjacent leaves see the room from adjacent instants. The central vacancy is ours.
function wall(b){
 W.n=0;
 const st=PUTB.map(snap);let mv=0;for(const a of st)mv+=sss(a,a+.32,b);
 for(let r=0;r<ROWSW;r++){
  const la=lands(r,1),tq=la?snap(la):0,u=la?ss(tq-.34,tq,b):1;
  if(u<=0)continue;
  for(let c=-COLS/2;c<=COLS/2;c++){
   if(Math.abs((c+(r%2?.5:0))*dA_)>2.02||r===MYC&&c===0)continue;
   let curl=0,missing=false;
   for(let i=0;i<OPEN.length;i++){
    const d=Math.abs(c-OPEN[i][0])+Math.abs(r-OPEN[i][1]);
    if(!d&&b<st[i]+.35){missing=true;break}
    const t=b-st[i]+.05*d;
    if(d<7&&t>-.45&&t<.5)curl+=ss(-.45,.02,t)*(1-ss(.07,.5,t))*(1-d/7);
   }
   if(missing)continue;
   const B=brickAt(c,r),{t}=B,x=c+(r%2?.5:0);let{o,n}=B,up=UP,wide=1;
   // coming down it stays one sheet: it lies further out than it stood, so every strip gets as much wider
   const fl=LEAF.fall(b,.5+x/COLS);if(fl>0){const y=(r+.5)*BH,s=Math.sin(fl),k=Math.cos(fl);wide+=y*s/(RW+BD);o=add(add(o,UP,y*(k-1)+.4*s),n,-y*s);up=add(mul(UP,k),n,-s);n=add(mul(n,k),UP,s)}
   const pull=curl*(CALM?.25:.64);
   W.put(rel(add(o,UP,(1-u*u)*7)),mul(t,-BW*1.07*wide),mul(up,BH*.52),mul(n,BW),r%3===2?7:6,121+c+48*r,pull,.90);
  }
 }
 // The same sheet leaves the line, turns and folds down to its final width.
 // At u=1 its axes, UVs, print and thickness match the seated strip above.
 for(let i=0;i<26;i++){
  const k=Math.max(0,i-mv),u=i<st.length?ss(st[i],st[i]+.35,b):0;
  if(u>=1)continue;
  const [c,r]=OPEN[i]||[i,MYC],q=pressure(b,PUTB,k);
  const w=mix(7.2,BW*1.07,u),h=mix(4.5,BH*1.04,u);
  const start=wp(14.5+3.1*k,1.05+h/2,1.9*Math.sin(k*.62));
  const p=u?add(mixv(start,brickAt(c,r).o,u),UP,3.6*Math.sin(u*Math.PI)):start;
  const a=mix(Math.PI-.14*Math.sin(k*.55)+.32*q,(c+(r%2?.5:0))*dA_,u);
  const sn=Math.sin(a),cs=Math.cos(a);
  const X=add(mul(BX,sn),BZ,-cs),Z=add(mul(BX,cs),BZ,sn);
  W.put(rel(p),mul(X,w),[0,h/2,0],mul(Z,mix(w,BW,u)),r%3===2?7:6,
        121+c+48*r+.5*(1-u),(.11+.22*q)*(1-u),.90);
 }
 STOCK.use([0,0,0],0);W.draw()
}
// we are knocked in, sit there while it closes over us, look at the ones next to us, and are pushed out again
const jolt=b=>{let v=0;for(let r=MYC+1;r<ROWSW;r++){const x=tOf(b)-tOf(snap(lands(r,1)));if(x>0&&x<.6)v+=Math.exp(-x*9)*Math.sin(x*38)*(r==MYC+1?.055:.022)}return v};
const glance=curve([[69.6,0,0],[70.2,0,.04],[70.75,-.98,.02],[71.45,-.98,.05],[72.0,0,-.03],[72.7,0,-.05],[73.3,1.0,.03],[73.85,1.0,.10],[74.4,.15,.42],[75.0,0,-.02],[75.5,0,0],[76.5,0,0]]);
return{init,plain,wall,pose,queue,angle,EYEY,jolt,glance,mine,TOP:[CX,CY+SIDE,CZ+EYE_]}})();
