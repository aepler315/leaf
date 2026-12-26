// ---------- the ride: the line, the roll we become one of (bars 31-44) and the wall we become one of (68-76).
// Nobody rides anything and nobody works it. There is a row of them, all alike, and we stand in it; the row goes round, over the top and down, and another comes to meet it and
// closes into it like a zip. The line is the same people one behind the other, so close that from the side it is one pleated thing. What moves us never comes in front of us:
// it is somebody at the edge of the view, always the same edge, leaning in when we are moved (`beside`)
const RIDE=(()=>{
const D=Math.PI/180,N=24,DA=TAU/N,RP_=10,RT=10.9,RR=8.0;          // teeth, angle of one, pitch radius, tips, roots
const CX=76,CY=AISLE,CZ=10.9,LOAD=-120*D,EYE_=RT+.70,SIDE=1.72;            // the wheel stands in the aisle; A: 0 is up, + turns away from the line. LOAD: where we get on
const GAPL=2.8,AHEAD=9,FRONT=65.6;                              // spacing of the line, people in front of us when we join it, where the first one stands
const snap=b=>MAP?barAtQ(Math.round(Q4(b))):b;
const STEPB=[32.75,33.25,35.5,36,36.5,37,37.5,38,38.75],LOADB=40,BEATS=()=>CALM?4:16; // when the line moves up; when the lever falls for us
// one move of the line: a quick shuffle
const moved=b=>{let n=0;for(const s of STEPB){const a=snap(s);n+=sss(a,a+.30,b)}return n+sss(snap(39.95),snap(39.95)+.3,b)*1};
const mine=b=>FRONT-GAPL*(AHEAD-Math.min(AHEAD,moved(b)));     // where we stand
// the wheel: two teeth for everybody loaded, then two teeth a beat, all the way round and off at the top
const turned=b=>{let n=-AHEAD-1;for(const s of STEPB){const a=snap(s);n+=sss(a+.10,a+.42,b)}n+=sss(39.2,39.5,b);if(b<=LOADB)return n;
 const q0=Q4(LOADB),q=(Q4(b)-q0)/(Q4(44)-q0)*BEATS();return Math.min(BEATS(),click(q,CALM?1:.80))+Math.max(0,b-44)*2};
const angle=b=>LOAD+turned(b)*2*DA;                             // of our own tooth
const onW=(A,r,x=0)=>HW(CX+r*Math.sin(A),CY+x,CZ+r*Math.cos(A)),eA=A=>HD(Math.sin(A),0,Math.cos(A)),tA=A=>HD(Math.cos(A),0,-Math.sin(A));
// ----- the roll. Row by row round a level axle that has no ends; in a row they stand shoulder to shoulder, facing the way it turns. Column 0 is ours, the line fills column -1
const PW_=1.9,HT=PW_*FOLK.RAT,RC=EYE_+.076*HT-HT/2,COLX=j=>SIDE+j*PW_,FEET=RC-HT/2;
let DT_=null,G=null,W=null,S_=null;const MR=m4(),STR=[0,1,.22,0];
const rollBuild=own=>{const L=FOLK.list();for(let i=0;i<N;i++)for(let j=-34;j<=34;j++)for(const h of[0,1]){const c=j*.5*2+h*.5;if(own&&!h&&(j==-1&&i%2==0&&i/2<=AHEAD&&i>0||j==0&&i==0))continue;const a=i*DA,e=[0,Math.cos(a),Math.sin(a)],t=[0,-Math.sin(a),Math.cos(a)],s=H(i*7.7+j*3.1+h*.7),r=RC-(h?HT/2:0),q=Math.abs(j),near=own?q<3&&(i<4||i>N-4):q<3;
  FOLK.put(L,add([COLX(c),0,0],e,r),[h?PW_:-PW_,0,0],mul(e,HT/2),mul(t,PW_),h?(own?1:2):s<.05?3:s<.12?4:own?(i%3==1?2:0):(i%2?1:0),s,0,0,near?0:q<5?1:q<14?2:3)}
 for(let i=0;i<16;i++){const a=i/16*TAU,e=[0,Math.cos(a),Math.sin(a)];FOLK.sheet(L,add([SIDE,0,0],e,3.6),[66,0,0],mul([0,-e[2],e[1]],.8),mul(e,.15),2,PW_)}return FOLK.pack(L)};
const init=()=>{DT_=DT_||[rollBuild(true),rollBuild(false)];G=DT_.map(d=>[0,1,2].map(k=>FOLK.gpu(d,k)));W=FOLK.live(700,0);S_=FOLK.live(24,0)};
const roll=(g,cx,A,b)=>{const p=rel(HW(cx,CY,CZ));mBasis(MR,HB,eA(A),tA(A),p);const d=len(p);FOLK.draw(g[d>45?2:d>24?1:0],[0,0,0],0,{M:MR,near:1,st:STR,room:1.2})};
const back_=b=>CALM?0:sss(41.95,42.25,b)*(1-sss(42.62,42.95,b));
// ----- who moves us: the outline of somebody at the left edge of what we see, too close to be seen whole. Wherever we look it is there, and it is never more than an edge
const beside=(b,on,at,side=1)=>{if(on<=0)return;let pull=0;for(const s of at){const a=snap(s);pull=Math.max(pull,ss(a-.20,a,b)*(1-ss(a+.14,a+.5,b)))}const up=nrm(b<60?HN:[0,1,0]),r=AX.r,f=nrm(sub(mul(AX.b,-1),mul(up,dot(mul(AX.b,-1),up)))),d=2.3,x=d*TN*ASP+2.0-.85*on-.34*pull,p=add(add(mul(r,-x*side),f,d),up,-5.15);
 figs.push({p,up,fwd:nrm(add(mul(r,side),f,-.35)),h:6.3,lean:mul(r,side*(.25+.75*pull)),look:nrm(add(mul(r,side),f,-.7)),tilt:-.16*pull*side,col:2,glow:.35})};
// ----- the line
const head=HD(1,0,0);
function line(b){if(b<22||b>52)return;const up=HN,mv=moved(b);
 const rider=(k,i,echo)=>{ // k: place in the line counted from the front, i: who
  const x=FRONT-GAPL*k,ph=mv%1;if(x<-60)return;
  // a step goes down the line like a push down a row of hanging coats
  const w=Math.sin(ph*Math.PI),l=.30*w+.10*Math.sin(ph*TAU+k*.55)*w;let p=HW(x,CY-.55,-1.2+.06*w),look=head;
  // the one in front of us looks round, more than once; when we are over them, all of them have looked up
  const V=rel(add(p,HN,5.3)),toV=nrm(mul(V,-1)),n=i==AHEAD-1&&!echo?ss(31.6,32.1,b)*(1-ss(33.0,33.4,b))+ss(35.7,36,b)*(1-ss(36.8,37.1,b)):b>42.4&&b<44.4&&k<7?1:0;look=nrm(mixv(look,toV,n));if(UPW)look=nrm(mixv(look,[0,.2,1],UPW));
  figs.push({p:rel(p),up,fwd:n>.4&&b<40?nrm(add(head,HB,-.55*n)):head,h:6,lean:mul(head,l),look,tilt:0,col:echo?2:i%4==3?1:0})};
 for(let i=0;i<AHEAD;i++){const k=i-mv;if(k>-.02){rider(Math.max(0,k),i);if(i<AHEAD-1)for(const e of[1,2])rider(Math.max(0,k)+e/3,i,e)}
  else{ // let into the empty place in the row: up off the feet, and round with it
   const a=snap(STEPB[i])+.02,u=ss(a,a+.36,b);if(u<1){const A=angle(b)+2*DA*(AHEAD-i),q=onW(A,FEET,COLX(-1)),p0=HW(FRONT,CY-.55,-1.2),U=nrm(mixv(HN,eA(A),u));let p=add(mixv(p0,q,u),HN,.9*Math.sin(u*Math.PI));
    // past us, never through us
    {const r=rel(p),c=add(r,U,-cl(dot(r,U),-6,0)),s=dot(c,HB),h2=dot(c,c)-s*s,w=2.1;if(h2<w*w)p=add(p,HB,Math.min(0,-Math.sqrt(w*w-h2)-s))}
    figs.push({p:rel(p),up:U,fwd:nrm(mixv(head,tA(A),u)),h:6,lean:[0,0,0],look:nrm(mixv(head,tA(A),u)),tilt:0,col:i%4==3?1:0})}}}
 const beh=Math.max(0,mv-AHEAD);for(let i=1;i<18;i++){const k=AHEAD+i-Math.min(AHEAD,mv)-beh;rider(k,AHEAD+i);for(const e of[1,2])rider(k+e/3,AHEAD+i,e)}
 beside(b,ss(33.6,34.6,b)*(1-ss(38.7,39.2,b)),[...STEPB,39.95])}
// the camera's way is smoothed, so while we ride the wheel goes by where we are, not the other way round: nothing on it may move against us
const shiftT=b=>mix(-.38,.38,back_(b)),turnedTo=b=>{const A=angle(b),w=ss(39.9,40.2,b)*(1-ss(43.62,43.8,b));if(w<=0)return A;const c=sub(E,homeC()),x=dot(c,HA)-CX,z=c[2]-CZ;let a=Math.atan2(x,z)-shiftT(b)/EYE_;a-=TAU*Math.round((a-A)/TAU);return mix(A,a,w)};
// all of it, in the plain's space
function plain(b){if(b<22||b>52)return;const A=turnedTo(b);
 // the places of those still in the line are empty
 S_.n=0;for(let k=1;k<=AHEAD;k++){const a=snap(STEPB[AHEAD-k]),o=ss(a+.28,a+.42,b);if(o<=0)continue;const q=A+2*k*DA;S_.put(rel(onW(q,RC,COLX(-1))),mul(HB,-PW_),mul(eA(q),HT/2),mul(tA(q),PW_),(AHEAD-k)%4==3?3:1,H(k*3.3))}
 roll(G[0],CX,A,b);roll(G[1],CX+2*RP_,-A+DA/2,b);FOLK.use([0,0,0],0,{near:1,st:STR});S_.draw();line(b)}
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
// each stands on two courses, so every second one is half a height lower: the heads of a course come up between the waists of the one above it
function wall(b){W.n=0;
 for(let r=0;r<ROWSW;r++){const la=lands(r,1),tq=la?snap(la):0;for(let c=-COLS/2;c<=COLS/2;c++){if(Math.abs((c+(r%2?.5:0))*dA_)>2.02||r==MYC&&c==0)continue;
   const u=la?ss(tq-.34,tq,b):1;if(u<=0)continue;const oi=OPEN.findIndex(([x,y])=>x==c&&y==r);if(oi>=0&&b<snap(PUTB[oi])+.33)continue;
   const{o,n,t}=brickAt(c,r),s=H(c*7.3+r*13.1+.7);W.put(rel(add(o,[0,1,0],(1-u*u)*7)),mul(t,r%2?BW:-BW),[0,BH,0],mul(n,BW),oi>=0?1:r%2?(s<.08?3:1):s<.10?4:s<.35?2:0,s)}}
 // the second line. It is brought to the wall on the belt, facing us
 const st=PUTB.map(snap),n_=1/3;let mv=0;for(const a of st)mv+=sss(a,a+.32,b);const t0=tOf(b),FS_=14.5,at=(x,z,y=0)=>sub(wp(x,1.05+y,z),E),MB=mul(BX,-1);
 for(let i=0;i<26;i++){const k=i-mv,h=5.8;if(k>-.02)for(let e=0;e<3;e++){const q=mv%1,K=Math.max(0,k)+e*n_,p=at(FS_+3.1*K,1.9*Math.sin(K*.62)),V=nrm(mul(add(p,[0,1,0],h*.9),-1)),w=Math.sin(q*Math.PI);figs.push({p,up:[0,1,0],fwd:MB,h,lean:mul(MB,.3*w+.1*w*Math.sin(q*TAU+K*.55)),look:nrm(mixv(MB,V,e?.2:k<5?1:.4)),tilt:0,col:e?2:i%4==3?1:0})}
  else if(i<st.length){const u=ss(st[i],st[i]+.35,b);if(u<1){const{o,n}=brickAt(...OPEN[i]),p=add(mixv(at(FS_,0),sub(sub(o,[0,BH,0]),E),u),[0,1,0],4.2*Math.sin(u*Math.PI)*(1-.35*u));figs.push({p,up:nrm([.8*Math.sin(u*Math.PI),1,.5*Math.sin(u*5)]),fwd:nrm(mixv(MB,n,u)),h:mix(h,2*BH,u*u),look:nrm(mixv(MB,n,u)),lean:[0,0,0],tilt:0,col:i%4==3?1:0})}}}
 beside(b,ss(69.3,70,b)*(1-ss(75.3,75.6,b)),[...PUTB,75.5]);
 FOLK.use([0,0,0],0,{near:1});W.draw()}
// we are knocked in, sit there while it closes over us, look at the ones next to us, and are pushed out again
const jolt=b=>{let v=0;for(let r=MYC+1;r<ROWSW;r++){const x=tOf(b)-tOf(snap(lands(r,1)));if(x>0&&x<.6)v+=Math.exp(-x*9)*Math.sin(x*38)*(r==MYC+1?.055:.022)}return v};
const glance=curve([[69.6,0,0],[70.2,0,.04],[70.75,-.98,.02],[71.45,-.98,.05],[72.0,0,-.03],[72.7,0,-.05],[73.3,1.0,.03],[73.85,1.0,.10],[74.4,.15,.42],[75.0,0,-.02],[75.5,0,0],[76.5,0,0]]);
return{init,plain,wall,pose,queue,angle,EYEY,jolt,glance,mine,TOP:[CX,CY+SIDE,CZ+EYE_]}})();
