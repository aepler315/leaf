// ---------- the ride: the line, the great wheel we become a tooth of (bars 31-44) and the wall we become a brick of (68-76).
// The riders are whoever is in our own place, a little ahead of us or behind: yellow blocks, waiting their turn. The attendant (figure colour 3, with the cap)
// loads whoever is at the front. Whoever is loaded stays what they were: every tooth and every brick was somebody in the line.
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
// ----- blocks: cubes with a printed skin. i0 centre, seed | i1 half x, kind | i2 half y, taper | i3 half z, faces (1 on +z, 2 on -z), lids closed .5
let P=null,M=null;const VS=`layout(location=0) in vec3 g;layout(location=1) in vec3 n;layout(location=2) in vec4 i0;layout(location=3) in vec4 i1;layout(location=4) in vec4 i2;layout(location=5) in vec4 i3;
out vec3 P;out vec3 N;out vec2 q;flat out vec2 dim;flat out vec4 f;flat out vec3 ax;
void main(){vec3 G=g;G.xz*=1.-i2.w*(g.y*.5+.5)*vec2(.18,1.);vec3 s=vec3(length(i1.xyz),length(i2.xyz),length(i3.xyz)),a=abs(n),m=n;m.y+=i2.w*.45*a.z;P=i0.xyz+i1.xyz*G.x+i2.xyz*G.y+i3.xyz*G.z;N=i1.xyz/s.x*m.x+i2.xyz/s.y*m.y+i3.xyz/s.z*m.z;
 if(a.z>.5){q=g.xy*s.xy;dim=s.xy;}else if(a.y>.5){q=g.xz*s.xz;dim=s.xz;}else{q=g.zy*s.zy;dim=s.zy;}ax=n;f=vec4(i0.w,i1.w,i3.w,0.);gl_Position=PV*vec4(P,1.);}`,
FS=`in vec3 P;in vec3 N;in vec2 q;flat in vec2 dim;flat in vec4 f;flat in vec3 ax;out vec4 o;${FACE_GLSL}
void main(){vec3 n=normalize(N);float w=max(fwidth(q.x),fwidth(q.y));vec2 d=dim-abs(q);float e=min(d.x,d.y),h=h1(vec2(f.x*71.,3.)),ao=mix(.45,1.,smoothstep(0.,.22,e));vec3 c;
 if(f.y<.5){float x=q.x*2.2+f.x*3.;c=mix(OX*1.25,CR*1.2,strp(x,fwidth(x)));}
 else if(f.y<1.5){c=YE*mix(.82,1.08,h);
  c*=.93+.14*h1(floor(q*34.));
  float k=mod(f.z,4.);bool on=ax.z>.5&&(k==1.||k==3.)||ax.z<-.5&&k>=2.;if(on){float u=min(dim.y,dim.x*.62);vec2 p=q/u;if(ax.z<0.)p.x=-p.x;vec4 fc=face(p,w/u,f.x,f.z>=4.?1.:0.);c=mix(c,fc.rgb,fc.a);}}
 else if(f.y<2.5)c=mix(CU*.72,OX,strp(q.x*1.6+f.x,fwidth(q.x)*1.6));
 else if(f.y<3.5)c=CU*.33*(.8+.4*h);
 else c=TE*1.5;
 // rounded edges catch the light
 float b=1.-smoothstep(.03,.03+max(w,.02),e);vec3 l=lit(c,n,P,ao)+c*(f.y>.5&&f.y<1.5?.20:.05)*ao;l=mix(l,l*1.5+c*.10,b*.8);o=vec4(fogged(l,P),1.);}`;
const S=cubeS(),put=(o,x,y,z,kind,seed=0,taper=0,face=0)=>{if(M.n>=M.max)return;const d=M.data,k=M.n++*16;const p=rel(o),a=dirw(x),b=dirw(y),c=dirw(z);d[k]=p[0];d[k+1]=p[1];d[k+2]=p[2];d[k+3]=seed;d[k+4]=a[0];d[k+5]=a[1];d[k+6]=a[2];d[k+7]=kind;d[k+8]=b[0];d[k+9]=b[1];d[k+10]=b[2];d[k+11]=taper;d[k+12]=c[0];d[k+13]=c[1];d[k+14]=c[2];d[k+15]=face};
const init=()=>{P=prog('ride',VS,FS);M=mesh({attrs:[{data:new Float32Array(S.p),size:3},{data:new Float32Array(S.n),size:3}],idx:new Uint16Array(S.ix),inst:{vecs:4,max:1400}})};
const draw=()=>{P.use();M.draw()};
// ----- the wheels
const wheel=(cx,A,own,W=1)=>{const at=(a,r,x=0)=>HW(cx+r*Math.sin(a),CY+x,CZ+r*Math.cos(a));
 for(let i=0;i<N;i++){const a=A+i*DA,k=own?own(i):1;if(k<=0)continue;const h=(RT-RR+.2)/2*k,s=H(i*3.1+cx),fc=own?(i%3==1?2:1):3;
  put(at(a,RR-.2+h),HD(0,W,0),mul(eA(a),h),mul(tA(a),.70),1,s,.34,fc+(s>.86?4:0))}
 for(let i=0;i<N*2;i++){const a=A+(i+.5)*DA/2;put(at(a,7.45),HD(0,W+.10,0),mul(eA(a),.55),mul(tA(a),.56),0,i%2*.17);if(i%2)for(const e of[-1,1])put(at(a,7.45,e*(W+.13)),HD(0,.05,0),mul(eA(a),.16),mul(tA(a),.16),3,.5)}
 for(let i=0;i<6;i++){const a=A+i*TAU/6+DA/2;put(at(a,4.3),HD(0,.42,0),mul(eA(a),2.9),mul(tA(a),.42),2,i*.2)}
 for(let i=0;i<8;i++){const a=A+i*TAU/8;put(at(a,1.0),HD(0,1.75,0),mul(eA(a),.62),mul(tA(a),.62),i%2?2:0,.1)}};
const back_=b=>CALM?0:sss(41.95,42.25,b)*(1-sss(42.62,42.95,b));
// ----- the line, and the one who works it. Everybody in it is a rider like us
const head=HD(1,0,0);
function line(b){if(b<22||b>52)return;const up=HN,mv=moved(b),t=tOf(b),see=(x,y)=>rel(HW(x,y,4.4));
 const rider=(k,i)=>{ // k: place in the line counted from the front, i: who
  const s=H(i*5.3+2.7),h=5.75+.55*s,y=CY-.55+.24*(H(i*2.1)-.5),x=FRONT-GAPL*k,ph=mv%1,w=Math.sin(ph*Math.PI);if(x<-60)return;
  let p=HW(x,y,-1.2+.10*w),look=nrm(add(head,HB,.5*Math.sin(t*.45+i*2.2)*Math.max(0,Math.sin(t*.21+i))));
  // the one in front of us looks round, more than once; the one behind us looks past us
  const V=rel(add(p,HN,5.3)),toV=nrm(mul(V,-1)),n=i==AHEAD-1?ss(31.6,32.1,b)*(1-ss(33.0,33.4,b))+ss(35.7,36,b)*(1-ss(36.8,37.1,b)):b>42.4&&b<44.4&&k<5?1:0;look=nrm(mixv(look,toV,n));if(UPW)look=nrm(mixv(look,[.12*Math.sin(i),.2,1],UPW));
  figs.push({p:rel(p),up,fwd:n>.4&&b<40?nrm(add(head,HB,-.55*n)):head,h,lean:mul(head,.35*w),look,tilt:.10*Math.sin(t*.8+i*1.9),col:i%3,armL:null,armR:null,grip:0})};
 for(let i=0;i<AHEAD;i++){const k=i-mv;if(k>-.02)rider(Math.max(0,k),i)
  else{ // loaded: lifted off the feet, folded into the empty place on the rim
   const a=snap(STEPB[i])+.02,u=ss(a,a+.36,b);if(u<1){const A=angle(b)+2*DA*(AHEAD-i),q=onW(A,mix(RT-1,RR,u)),p0=HW(FRONT,CY-.55,-1.2),p=add(mixv(p0,q,u),HN,.9*Math.sin(u*Math.PI)),U=nrm(mixv(HN,eA(A),u));figs.push({p:rel(p),up:U,fwd:nrm(mixv(head,tA(A),u)),h:mix(6,1.9,u*u),lean:[0,0,0],look:nrm(mixv(head,tA(A),u)),tilt:0,col:i%3,armL:null,armR:null,grip:0})}}}
 const beh=Math.max(0,mv-AHEAD);for(let i=1;i<18;i++)rider(AHEAD+i-Math.min(AHEAD,mv)-beh,AHEAD+i);
 // the attendant: one hand on the lever, the other waving the next one through
 {let pull=0,wv=0;for(const s of[...STEPB,39.95,41,42,43]){const a=snap(s);pull=Math.max(pull,ss(a-.14,a,b)*(1-ss(a+.12,a+.40,b)));wv=Math.max(wv,ss(a-.40,a-.22,b)*(1-ss(a-.08,a+.06,b)))}
  const x=FRONT-1.7,y=CY+1.55,B=HW(x,y,-1.2),lv=mix(-.55,.75,pull),L0=HW(x+1.15,y-.1,.7),L1=add(L0,nrm(HD(Math.sin(lv),0,Math.cos(lv))),2.3),us=nrm(mul(rel(add(B,HN,5.4)),-1)),w2=HW(x-.9-.7*wv,y-.6,3.1+1.2*wv),atU=ss(37.6,38.0,b)*(1-ss(40.3,40.6,b));
  put(mixv(L0,L1,.5),HD(.07,0,0),mul(nrm(sub(L1,L0)),1.15),HD(0,.07,0),3,.4);put(L1,HD(.17,0,0),HD(0,.17,0),HD(0,0,.17),0,.1);{const S0=HW(x+.55,y-.55,3.6),S1=mixv(S0,L1,.86),d=sub(S1,S0),z=nrm(cross(d,HN));put(mixv(S0,S1,.54),mul(z,.17),mul(d,.42),mul(nrm(cross(d,z)),.15),4,.3)}
  put(HW(x+1.15,y-.1,-.2),HD(.45,0,0),HD(0,0,.95),HD(0,.35,0),2,.3);
  figs.push({p:rel(B),up,fwd:nrm(HD(.35,-.95,0)),h:6.7,lean:mul(head,.5*pull),look:nrm(mixv(nrm(HD(-.5,-.85,-.12)),us,Math.max(atU,b>42.7&&b<43.6?1:0))),tilt:.16*Math.sin(t*1.1),col:3,glow:.7,armL:[...rel(L1),1],armR:[...rel(w2),.35+.65*wv],grip:1,gripR:.1,lod:0})}}
// the camera's way is smoothed, so while we ride the wheel goes by where we are, not the other way round: nothing on it may move against us
const shiftT=b=>mix(-.38,.38,back_(b)),turnedTo=b=>{const A=angle(b),w=ss(39.9,40.2,b)*(1-ss(43.62,43.8,b));if(w<=0)return A;const c=sub(E,homeC()),x=dot(c,HA)-CX,z=c[2]-CZ;let a=Math.atan2(x,z)-shiftT(b)/EYE_;a-=TAU*Math.round((a-A)/TAU);return mix(A,a,w)};
// all of it, in the plain's space
function plain(b){if(b<22||b>52)return;M.n=0;const A=turnedTo(b);
 // the places of those still in the line are empty
 const own=i=>{if(i==0)return ss(39.55,40,b);if(i%2)return 1;const k=i/2;if(k>AHEAD)return 1;const a=snap(STEPB[AHEAD-k]);return ss(a+.28,a+.42,b)};
 wheel(CX,A,own);wheel(CX+2*RP_,-A+DA/2,null,1.55);
 for(const x of[CX,CX+2*RP_])for(const e of[-1]){put(HW(x,CY+e*2.05,(CZ-1.2)/2),HD(.38,0,0),HD(0,0,(CZ+1.2)/2+.6),HD(0,.14,0),2,.2)}
 line(b);draw()}
// ----- our own pose. In the line, then on the rim: what is next to us stays put and everything else turns
const pose=b=>{const A=angle(b),e=eA(A),T=tA(A),back=back_(b),out=sss(42.72,43.0,b)*(1-sss(43.2,43.6,b)),p=add(onW(A,EYE_,SIDE),T,shiftT(b));
 const dn=ss(41.3,41.6,b)*(1-ss(41.9,42.1,b));let f=nrm(add(add(T,e,mix(-.62,-.30,dn)),HB,mix(-.34,-.20,dn)));f=rotv(f,e,-Math.PI*.86*back);f=nrm(mixv(f,toDir_(p,HW(FRONT-3.2,CY+.9,4.4)),out));return{p,f,u:e,tn:.88}};
const queue=b=>{const x=mine(b)-.15,up=ss(33.3,34.0,b)*(1-ss(34.9,35.5,b)),sd=ss(36.6,37.1,b)*(1-ss(38.3,38.8,b)),st=ss(37.8,38.2,b)*(1-ss(38.7,39.1,b)),ph=moved(b)%1;
 const p=HW(x,CY-.55-1.45*sd,4.75+.10*Math.sin(ph*Math.PI)+.25*sd);let f=nrm(add(HD(1,mix(0,.10,sd),mix(-.02,.16,ss(37,39,b))),HN,up*1.35));f=nrm(mixv(f,toDir_(p,HW(FRONT-.4,CY+1.45,4.7)),st));return{p,f,u:HN,tn:.74}};
const toDir_=(p,q)=>nrm(sub(q,p));
// ----- the wall. In press coordinates: x' along the belt, y up, z' across. It bends round toward us on both sides, so we see what we are part of
const RW=13,WS=4,BW=2.6,BH=1.62,BD=.85,J=.10,Y0=.35,MYC=2,COLS=20,ROWSW=13;        // radius, where its middle stands along the belt, bricks, our course
const dA_=BW/RW,EYEY=Y0+(MYC+.5)*BH;
const OPEN=[[1,3],[-1,1],[2,1],[-2,3],[0,4],[1,0],[-1,4]],PUTB=[70.5,71,71.5,72.5,73,74,74.5];          // the places that are filled while we watch: [column, course], and when
const lands=(r,c)=>r<=MYC?0:69.5+(r-MYC-1)*.25+(r==MYC+1&&c?-.25:0);                                   // each course comes down on a beat, the first one on our head
const wp=(x,y,z)=>add(add(add(beltW(0),[0,1,0],y-beltW(0)[1]),BX,x),BZ,z);
const brickAt=(c,r,k=0)=>{const a=(c+(r%2?.5:0))*dA_,n=add(mul(BX,Math.cos(a)),BZ,Math.sin(a)),t=add(mul(BZ,Math.cos(a)),BX,-Math.sin(a)),R=RW+BD+k;return{o:wp(WS+RW-R*Math.cos(a),Y0+(r+.5)*BH,-R*Math.sin(a)),n,t}};
function wall(b){M.n=0;const e=sub([0,0,0],[0,0,0]);
 for(let r=0;r<ROWSW;r++){const la=lands(r,1),tq=la?snap(la):0;for(let c=-COLS/2-1;c<=COLS/2;c++){if(Math.abs((c+(r%2?.5:0))*dA_)>2.02||r==MYC&&c==0)continue;
   const u=la?ss(tq-.34,tq,b+(c?0:.0)):1;if(u<=0)continue;let k=0,dy=(1-u*u)*7,oi=OPEN.findIndex(([x,y])=>x==c&&y==r);if(oi>=0&&b<snap(PUTB[oi])+.33)continue;if(oi>=0)k=0;
   const{o,n,t}=brickAt(c,r),s=H(c*7.3+r*13.1+.7),near=r==MYC&&Math.abs(c)==1;const yl=near||oi>=0||s<.72;
   put(add(o,[0,1,0],dy),mul(t,-(BW-J)/2),[0,(BH-J)/2,0],mul(n,BD),yl?1:0,s,0,yl?1+(s>.60&&!near?4:0):0)}}
 // mortar behind them
 for(let c=-COLS;c<=COLS;c++){const a=c*dA_*.5;if(Math.abs(a)>2.0||c==0&&true)continue;const n=add(mul(BX,Math.cos(a)),BZ,Math.sin(a)),t=add(mul(BZ,Math.cos(a)),BX,-Math.sin(a)),R=RW+BD+.35,hh=(MYC+1+Math.max(0,Math.min(ROWSW-MYC-1,(b-69.25)*4)))*BH/2;if(Math.abs(c)==1)continue;put(wp(WS+RW-R*Math.cos(a),Y0+hh,-R*Math.sin(a)),mul(t,.7),[0,hh,0],mul(n,.35),0,.1)}
 // the second line. It is brought to the wall on the belt, facing us
 const st=PUTB.map(snap);let mv=0;for(const a of st)mv+=sss(a,a+.32,b);const t0=tOf(b),FS_=WS+10.5,at=(x,z,y=0)=>sub(wp(x,1.05+y,z),E),MB=mul(BX,-1);
 for(let i=0;i<26;i++){const k=i-mv,s=H(i*3.7+9.1),h=5.6+.7*s;if(k>-.02){const p=at(FS_+3.1*Math.max(0,k),1.9*Math.sin(Math.max(0,k)*.62)+.4*(H(i*1.3)-.5)),V=nrm(mul(add(p,[0,1,0],h*.9),-1)),q=mv%1;figs.push({p:add(p,[0,1,0],.12*Math.sin(q*Math.PI)),up:[0,1,0],fwd:MB,h,lean:mul(MB,.3*Math.sin(q*Math.PI)),look:nrm(mixv(nrm(add(add(MB,BZ,.6*Math.sin(t0*.4+i*2)),[0,1,0],.25*Math.sin(t0*.3+i))),V,k<4&&(i+Math.floor(b))%3==0?1:.25)),tilt:.12*Math.sin(t0*.9+i*1.7),col:i%3,armL:null,armR:null,grip:0})}
  else if(i<st.length){const u=ss(st[i],st[i]+.35,b);if(u<1){const{o,n}=brickAt(...OPEN[i]),p=add(mixv(at(FS_,0),sub(sub(o,mul([0,1,0],.8)),E),u),[0,1,0],4.2*Math.sin(u*Math.PI)*(1-.35*u));figs.push({p,up:nrm([.8*Math.sin(u*Math.PI),1,.5*Math.sin(u*5)]),fwd:nrm(mixv(MB,n,u)),h:mix(h,1.7,u*u),look:nrm(mixv(MB,n,u)),lean:[0,0,0],tilt:0,col:i%3,armL:null,armR:null,grip:0})}}}
 {let pull=0;for(const a of[...st,snap(75.5)])pull=Math.max(pull,ss(a-.16,a,b)*(1-ss(a+.12,a+.42,b)));const x=FS_-.4,z=-4.1,p=at(x,z),lv=mix(-.6,.7,pull),L0=add(at(x-.9,z+1.5),[0,1,0],1.6),L1=add(L0,nrm(add([0,Math.cos(lv),0],BZ,Math.sin(lv))),2.3),W=add(E,mixv(L0,L1,.5)),us=nrm(mul(add(p,[0,1,0],6),-1)),atU=ss(69,69.4,b)*(1-ss(70.1,70.4,b))+ss(74.9,75.2,b);
  put(W,mul(BX,.07),mul(nrm(sub(L1,L0)),1.15),mul(BZ,.07),3,.4);{const S0=add(add(p,BZ,.75),[0,1,0],4.4),S1=mixv(S0,L1,.86),d=sub(S1,S0),z=nrm(cross(d,[0,1,0]));put(add(E,mixv(S0,S1,.54)),mul(z,.17),mul(d,.42),mul(nrm(cross(d,z)),.15),4,.3)}
  put(add(E,L1),mul(BX,.17),[0,.17,0],mul(BZ,.17),0,.1);put(add(add(E,L0),[0,1,0],-.8),mul(BX,.4),[0,1,0],mul(BZ,.5),2,.2);
  figs.push({p,up:[0,1,0],fwd:nrm(add(MB,BZ,.7)),h:6.9,lean:mul(BZ,.5*pull),look:nrm(mixv(nrm(add(mul(BZ,1),MB,.3)),us,cl(atU))),tilt:.15*Math.sin(t0*1.2),col:3,glow:.35,armL:[...L1,1],armR:null,grip:1,lod:0})}
 draw()}
// we are knocked in, sit there while it closes over us, look at the ones next to us, and are pushed out again
const jolt=b=>{let v=0;for(let r=MYC+1;r<ROWSW;r++){const x=tOf(b)-tOf(snap(lands(r,1)));if(x>0&&x<.6)v+=Math.exp(-x*9)*Math.sin(x*38)*(r==MYC+1?.055:.022)}return v};
const glance=curve([[69.6,0,0],[70.2,0,.04],[70.75,-.98,.02],[71.45,-.98,.05],[72.0,0,-.03],[72.7,0,-.05],[73.3,1.0,.03],[73.85,1.0,.10],[74.4,.15,.42],[75.0,0,-.02],[75.5,0,0],[76.5,0,0]]);
return{init,plain,wall,pose,queue,angle,EYEY,jolt,glance,mine,TOP:[CX,CY+SIDE,CZ+EYE_]}})();
