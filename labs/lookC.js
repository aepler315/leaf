// Look C, "held absence". One fixed world of level gangways, plumb posts, rafters, wheels and lit towers.
// V is the origin; a direction from V is (u,v) = (x/-z, y/-z). Nothing here is curved and nothing is drawn: every member is an ordinary
// straight one, but its yaw and its distance were chosen so that, from V only, it carries on the line of a stranger 3 to 10 times further off.
// From V all those lines part round one long dark that nothing enters. The camera flies through V once (bar 13).
const LC={T:null};
let lcR=1;const lr=()=>{lcR=(lcR*16807)%2147483647;return lcR/2147483647},lrr=(a,b)=>a+(b-a)*lr();
// ---- what holds from V, and nowhere else
const LCE=[{x:-.40,y:-.030,r:.100},{x:.37,y:.083,r:.090}];                          // the two places where a wheel stands in the dark
const bmp=(q,p=1.6)=>{q=1-q*q;return q>0?Math.pow(q,p):0};
const lcYc=x=>.012+.155*x+.018*Math.sin(x*4.2);                                       // the dark's own middle line
const lcHu=x=>.060*bmp((x+.41)/.33)+.046*bmp((x-.37)/.32)+.016*bmp(x/.92,1);           // how far it opens up
const lcHd=x=>.080*bmp((x+.38)/.31)+.066*bmp((x-.36)/.30)+.012*bmp(x/.92,1);           // and down
const lcTop=x=>lcYc(x)+lcHu(x),lcBot=x=>lcYc(x)-lcHd(x);
// > 0 inside the dark
const lcDark=(u,v)=>Math.abs(u)>.92?-.05:Math.min(lcTop(u)-v,v-lcBot(u));
const lcD1=(f,x)=>(f(x+.004)-f(x-.004))/.008;
// slope of the lines at (u,v)
const lcSlope=(u,v)=>{const m=lcYc(u);if(v>=m){const t=Math.max(0,v-lcTop(u)),k=Math.exp(-t/.17),x=u+.04;return lcD1(lcTop,u)*k+(1-k)*(-1.55*x-.9*x*x*x+.10)}
 const t=Math.max(0,lcBot(u)-v),k=Math.exp(-t/.15),x=u-.02;return lcD1(lcBot,u)*k+(1-k)*(.75*x*Math.exp(-x*x/.16)-.95*x*Math.abs(x)+.09)};
// how much light falls there: bright to the right of centre, sinking left; a dim fold a little above the dark
const lcL=(u,v)=>{if(lcDark(u,v)>0)return 0;const a=Math.exp(-Math.pow((u-.42)/.62,2)-Math.pow((v-.02)/.50,2)),b=.55*Math.exp(-Math.pow((u+.42)/.40,2)-Math.pow((v+.20)/.26,2)),t=v-lcTop(u);
 const f=t>0&&Math.abs(u)<.9?1-.85*Math.exp(-Math.pow((t-.052-.02*u)/.017,2)):1;return cl((.24+.95*a+b)*f)};
const lcTone=(u,v)=>{const d=lcDark(u,v);return d>-.004?0:cl(lcL(u,v)*.75)};
// ---- the world
const lcPath=k=>[17*k+1.0*k*k*k,-4.5*k-.35*k*k*k,-7*k-.45*k*k*k];   // k = bar-13
const LCP=[];for(let k=-4;k<=4;k+=.1)LCP.push(lcPath(k));
const lcClear=(p,r)=>{for(const q of LCP){const x=p[0]-q[0],y=p[1]-q[1],z=p[2]-q[2];if(x*x+y*y+z*z<r*r)return false}return true};
const lcAt=(u,v,d)=>[u*d,v*d,-d];
const lcIn=(p,m=0)=>p[2]<-3&&lcDark(p[0]/-p[2],p[1]/-p[2])>m;
const lcB={c:[],w:[],f:[]};
const lcPut=(L,p,x,y,z,kind,sw,ex)=>L.push([...p,kind,...x,sw,...y,lr(),...z,ex]);
const lcBox=(p,x,y,z,k,sw,ex=0)=>lcPut(lcB.c,p,x,y,z,k,sw,ex);
const lcFr=n=>{const x=nrm(cross(Math.abs(n[1])>.9?[1,0,0]:[0,1,0],n));return[x,cross(n,x)]};
const lcBeam=(a,b,w,k,h=w,sw=0)=>{const d=sub(b,a),n=nrm(d),[x,y]=lcFr(n);lcBox(mul(add(a,b),.5),mul(x,w),mul(y,h),mul(d,.5),k,sw||Math.max(.12,w*.62))};
const lcPad=(p,n,w,k)=>{const[x,y]=lcFr(n);lcBox(add(p,n,-w*.35),mul(x,w*1.28),mul(y,w*1.28),mul(n,w*.25),k,w*.7)};
// a member from a to b, cut wherever it would enter the dark or the flight path
const lcSeg=(a,b,w,k,h=w,pad=1,mg=.004,cr=9)=>{const L=len(sub(b,a)),N=Math.max(12,Math.min(500,Math.ceil(L/1.2)));let st=null,pr=null;const free=p=>!lcIn(p,-mg)&&lcClear(p,cr+w);
 for(let i=0;i<=N;i++){const p=mixv(a,b,i/N),f=free(p);if(f&&!st)st=p;if(st&&(!f||i==N)){const e=f?p:pr;if(len(sub(e,st))>w*2){lcBeam(st,e,w,k,h);if(pad){const n=nrm(sub(b,a));if(!f)lcPad(e,n,w,1);if(st!==a&&len(sub(st,a))>1e-6)lcPad(st,mul(n,-1),w,1)}}st=null}pr=p}};
const lcWh=(L,p,n,r,k,ph,th=1,spin=0)=>{n=nrm(n);const[x,y]=lcFr(n),X=add(mul(x,Math.cos(ph)),y,Math.sin(ph)),Y=cross(n,X);lcPut(L,p,mul(X,r),mul(Y,r),mul(n,r*th),k,r*.09,1+spin)};
// 1. lit towers, shoulder to shoulder, 260 to 900 away
function lcTowers(){for(let z=260;z<900;z*=1.2){const W=z*.055+4;for(let x=-z*1.9-120;x<z*1.9+120;x+=W*lrr(2.1,3.4)){const w=W*lrr(.7,1.25),top=lrr(-.15,1.1)*z*.8,bot=-z*1.1-60;lcBox([x,(top+bot)/2,-z-lr()*z*.1],[w,0,0],[0,(top-bot)/2,0],[0,0,w*lrr(.6,1.1)],lr()<.25?5:4,W*.19,2)}}}
// 2. the members. Lines are followed as V sees them, and each short length of a line is given to a different structure
const LCG={n:560,m:300,g:null},gi=(u,v)=>{const i=((u/5.0+.5)*LCG.n)|0,j=((v/2.6+.5)*LCG.m)|0;return i<0||j<0||i>=LCG.n||j>=LCG.m?-1:j*LCG.n+i};
function lcLines(){const g=LCG.g=new Float32Array(LCG.n*LCG.m).fill(9),cu=5/LCG.n,cv=2.6/LCG.m;                                 // distance to the nearest line so far
 const mark=(u,v,r)=>{const a=Math.ceil(.06/cu);for(let j=-a;j<=a;j++)for(let i=-a;i<=a;i++){const k=gi(u+i*cu,v+j*cv);if(k>=0){const d=Math.hypot(i*cu,j*cv)-r;if(d<g[k])g[k]=d}}};
 const at=(u,v)=>{const k=gi(u,v);return k<0?-1:g[k]};
 for(const w of LC.rooms)for(let a=0;a<TAU;a+=.05)for(let r=0;r<w[2];r+=.01)mark(w[0]+Math.cos(a)*r,w[1]+Math.sin(a)*r,.004);
 LC.lines=0;
 for(let s=0;s<9000;s++){const pass=s<500?0:s<2500?1:2,hw=s<2?.0115:s<4?.008:pass==0?lrr(.008,.017):pass==1?lrr(.0035,.008):lrr(.0016,.0035),gap=hw*1.0+(pass==2?.0022:.004);let u=lrr(-2.3,2.0),v=lrr(-1.2,1.2);
  if(s<4){u=s%2?.37:-.40;v=s<2?lcTop(u)+.016:lcBot(u)-.012}else if(s<240){u=lrr(-.9,.9);const up=s%2;v=up?lcTop(u)+.012+lr()*.16:lcBot(u)-.012-lr()*.16}
  if(at(u,v)<gap||lcDark(u,v)>-hw-.003)continue;
  const pts=[[u,v]];LC.edge=s<4;for(const dir of[1,-1]){let x=u,y=v;for(let n=0;n<700;n++){const m=lcSlope(x,y),q=1/Math.hypot(1,m),e=.008*dir;const m2=lcSlope(x+e*q*.5,y+m*e*q*.5),q2=1/Math.hypot(1,m2);x+=e*q2;y+=m2*e*q2;if(Math.abs(x)>2.35||Math.abs(y)>1.25||at(x,y)<gap||lcDark(x,y)>-hw-.002)break;dir>0?pts.push([x,y]):pts.unshift([x,y])}}
  if(pts.length<(pass==2?6:12))continue;for(const p of pts)mark(p[0],p[1],hw);LC.lines++;
  const tint=lr(),lk=tint<.36?1:tint<.80?0:tint<.92?2:5;
  // hand out the lengths
  let i=0;while(i<pts.length-2){const want=lrr(9,pass==2?26:46)|0;let j=i+1;const a0=Math.atan2(pts[i+1][1]-pts[i][1],pts[i+1][0]-pts[i][0]);while(j<pts.length-1&&j-i<want){const a=Math.atan2(pts[j+1][1]-pts[j][1],pts[j+1][0]-pts[j][0]);if(Math.abs(a-a0)>.16)break;j++}
   lcMember(pts[i],pts[j],hw,lk,pass);i=j}}}
function lcMember(A,B,hw,lk,pass){const mu=(A[0]+B[0])/2,mv=(A[1]+B[1])/2,L=lcL(mu,mv);
 let d,k=0,a,b;for(let t=0;t<9;t++){d=(pass==0?58:36)*Math.pow(pass==0?5.5:8,lr());for(const[i,E]of LCE.entries())if(Math.abs(mu-E.x)<.17&&mv>E.y-.02&&mv<E.y+.13)d=i?lrr(37,50):40*Math.pow(2.9,lr());
  // level if it can be (a gangway going off at some yaw), else plumb in x (a rafter), else a raking prop
  let q=A[1]/(B[1]||1e-6);if(!(q>.62&&q<1.6)){q=A[0]/(B[0]||1e-6);if(!(q>.62&&q<1.6))q=Math.exp(lrr(-.35,.35))}
  const s=Math.sqrt(q);a=lcAt(A[0],A[1],d/s);b=lcAt(B[0],B[1],d*s);const R=Math.abs(mu)>1.14?46:13;if(lcClear(a,R)&&lcClear(b,R)&&lcClear(mixv(a,b,.5),R))break;d=0}if(!d)return;
 k=LC.edge?1:lk;if(LC.edge)k=lr()<.72?1:0;else{if(k==1&&lr()>L*1.5)k=0;if(k==0&&lr()>.25+L*2)k=2}if(k==5&&L<.3)k=0;
 const w=hw*d,n=nrm(sub(b,a));a=add(a,n,-w*.3);b=add(b,n,w*.3);
 if(pass==0&&Math.abs(n[1])<.02){lcBeam(a,b,w,k,w*.55);const D=len(sub(b,a)),sd=nrm(cross(n,[0,1,0]));for(const s of[-1,1]){const o=add(mul(sd,s*w*.9),[0,w*1.25,0]);lcBeam(add(a,o),add(b,o),w*.06,1);for(let x=0;x<D;x+=w*1.6)lcBeam(add(add(a,n,x),add(mul(sd,s*w*.9),[0,w*.5,0])),add(add(a,n,x),o),w*.045,1)}}
 else lcBeam(a,b,w,k);
 if(pass<2&&lr()<(pass?.10:.42)*(mv>lcYc(mu)&&Math.abs(mu)<1.05?.22:Math.abs(mu)<1?.6:1.2)){const m=mixv(a,b,lr());lcSeg(add(m,[0,-w*.5,0]),[m[0],-d*1.3-30,m[2]],w*(pass?.3:.16),Math.abs(mu)<1.05||lr()<.6?2:0,undefined,0)}
 if(pass==0&&lr()<.5){const e=lr()<.5?a:b;lcPad(e,mul(n,e===a?-1:1),w,1)}}
// 3. wheels on level axles that happen to point at V
function lcWheels(){LC.rooms=[];for(let i=0;i<900&&LC.rooms.length<30;i++){const u=lrr(-2.1,1.9),v=lrr(-1.0,1.0),R=lrr(.03,.07)+lr()*lr()*.10;let ok=true;for(let a=0;a<TAU;a+=.4)if(lcDark(u+Math.cos(a)*R,v+Math.sin(a)*R)>-.03)ok=false;for(const q of LC.rooms)if(Math.hypot(q[0]-u,q[1]-v)<q[2]+R+.05)ok=false;if(Math.abs(u)<.75&&Math.abs(v)<.40)ok=false;if(!ok)continue;
  const d=48*Math.pow(6,lr()),p=lcAt(u,v,d),r=R*d;if(!lcClear(p,r+10))continue;LC.rooms.push([u,v,R*1.03]);lcWh(i%3==0?lcB.f:lcB.w,p,mul(p,-1),r,i%4==0?1:i%4==1?2:0,lr()*6,1,i%2?.5:.25);lcBeam(p,add(p,nrm(p),r*.8),r*.07,0);if(i%7==0){const e=lcAt(u,v,d*1.15);lcBox(e,[r*.14,0,0],[0,r*.14,0],[0,0,.1],3,r*.1)}}}
// 4. the two that stand in the dark: different makes, different distances
function lcGaze(){for(const[i,E]of LCE.entries()){const D=i?[62,80]:[150,190],p=lcAt(E.x,E.y,D[0]);lcWh(i?lcB.f:lcB.w,p,mul(p,-1),E.r*D[0],i?1:0,.3,.6,.25);{const e=add(p,nrm(p),E.r*D[0]*.12);lcBeam(add(e,[0,-E.r*D[0]*.9,0]),[e[0],-D[0]*1.4-30,e[2]],E.r*D[0]*.07,0)}for(const[a,b,c,h]of[[-.03,.02,.085,.18]]){const e=D[1]*(1+a),q=lcAt(E.x+a*E.r,E.y+b*E.r,e);lcBox(q,[E.r*e*c,0,0],[0,E.r*e*h,0],[0,0,.5],3,2)}}}
// 5. what stands under the dark and holds it up, and a few posts that cross everything
function lcProps(){for(let i=0;i<20;i++){const u=-.86+1.72*((i*.618+.13)%1),v=lcBot(u)-.006,d=44*Math.pow(6,lr()),p=lcAt(u,v,d),w=d*lrr(.003,.008),q=[p[0]+d*lrr(-.12,.12),p[1]-d*1.2,p[2]-d*lrr(-.1,.3)];if(!lcClear(p,14))continue;lcSeg(p,q,w,i%3?0:1,w,0,.004,12);lcPad(p,[0,1,0],w,1)}}
// 6. great walls full of lit windows, each standing exactly along a line of sight from V: from V a hair, from anywhere else a building
const lcWall=(u,d0,d1,y0,y1,k,sw)=>{const n=nrm([u,0,-1]),a=mul(n,d0),b=mul(n,d1),c=mixv(a,b,.5),nx=[-n[2],0,n[0]];lcBox([c[0],(y0+y1)/2,c[2]],mul(nx,.10+d0*.0009),[0,(y1-y0)/2,0],mul(n,(d1-d0)/2),k,sw,(y1-y0)/2)};
function lcWalls(){let n=0;for(let i=0;i<400&&n<74;i++){const u=lrr(-2.2,1.12),d0=62*Math.pow(3.4,lr()),d1=d0*lrr(1.25,1.7),y1=d0*lrr(-.55,.62),y0=-d0*1.5-30;const a=lcAt(u,0,d0);let ok=true;for(let q=0;q<=6;q++){const p=mul(nrm([u,0,-1]),mix(d0,d1,q/6));for(const c of LCP)if(Math.hypot(c[0]-p[0],c[2]-p[2])<30)ok=false}if(!ok)continue;n++;lcWall(u,d0,d1,y0,y1,8,lrr(1.6,3.4)*(1+d0*.004))}
 // the two that the flight slides past, just outside what V can see
 lcWall(-1.2,30,150,-90,8,8,2.6);lcWall(-1.32,34,120,-90,30,8,3.4);lcWall(1.2,66,150,-160,22,8,3.4);lcWall(1.24,160,330,-200,66,8,4.4);lcWall(1.36,112,210,-200,-14,8,3.8);
 for(const[p,r,k,f]of[[[-62,-6,-20],10,1,0],[[-88,12,-26],7,0,1],[[126,-34,-76],12,1,1],[[142,-6,-104],9,0,0],[[86,-16,-58],7,1,0]]){lcWh(f?lcB.f:lcB.w,p,mul(p,-1),r,k,1,1,f?.25:.5);const e=add(p,nrm(p),r*.14);lcBeam(e,[e[0],-200,e[2]],r*.07,0);lcBeam(p,add(p,nrm(p),r*.8),r*.07,2)}}
function lcMake(){lcR=555;lcTowers();lcWheels();lcGaze();lcLines();lcProps();lcWalls();console.log('lines',LC.lines,'wheels',LC.rooms.length)}
// ---- drawing
const LCV=`layout(location=0) in vec3 g;layout(location=1) in vec3 n;layout(location=2) in vec4 i0;layout(location=3) in vec4 i1;layout(location=4) in vec4 i2;layout(location=5) in vec4 i3;uniform vec3 eye;uniform float turn;
out vec3 P;out vec3 N;out vec3 q;flat out vec3 l;out vec3 X;flat out vec4 f;void main(){vec3 G=g,M=n;float sp=i3.w-1.;if(i3.w>1.&&i3.w<1.9){float a=turn*sp*(i2.w<.5?-1.:1.),c=cos(a),s=sin(a);G.xy=mat2(c,s,-s,c)*G.xy;M.xy=mat2(c,s,-s,c)*M.xy;}
 X=i0.xyz+i1.xyz*G.x+i2.xyz*G.y+i3.xyz*G.z;P=X-eye;vec3 s=vec3(length(i1.xyz),length(i2.xyz),length(i3.xyz));N=i1.xyz*M.x/(s.x*s.x)+i2.xyz*M.y/(s.y*s.y)+i3.xyz*M.z/(s.z*s.z);q=g*s;l=n;f=vec4(i0.w,i1.w,i2.w,i3.w);gl_Position=PV*vec4(P,1.);}`;
// f: kind (0 oxblood, 1 cream, 2 black, 3 lamplit, 4 5 tower with windows), stripe width, seed, extra
const LCF=`in vec3 P;in vec3 N;in vec3 q;flat in vec3 l;in vec3 X;flat in vec4 f;out vec4 o;uniform sampler2D tone;
float tn(vec3 w){vec2 u=w.xy/max(1.,-w.z);return textureLod(tone,u*vec2(.25,.25)+.5,0.).r;}
void main(){vec3 a=abs(l),nn=normalize(N);vec3 k;
 if(f.x>8.5){k=BK*.35;}else if(f.x>7.5){
  if(a.x<.5)k=BK*.5;else{vec2 cs=vec2(f.y,f.y*1.7),h=vec2(q.z,q.y-f.w),c=h/cs,w=fwidth(c);vec2 id=floor(c),r=c-id-.5;float r2=h1(id+floor(f.z*53.)),r3=h1(id.yx+floor(f.z*31.)+5.);
   vec2 e=vec2(r.x*cs.x,r.y*cs.y);float W2=cs.x*.31,ty=cs.y*.12;float dd=e.y<ty?max(abs(e.x)-W2,-e.y-cs.y*.36):length(e-vec2(0.,ty))-W2;float px=max(fwidth(h.x),fwidth(h.y)),row=1.-step(4.5,mod(id.y,6.));float win=mix(smoothstep(px*.6,-px*.6,dd),.42,smoothstep(.4,1.1,max(w.x,w.y)));float fr=smoothstep(px*.6,-px*.6,abs(dd-cs.x*.05)-cs.x*.045)*(1.-smoothstep(.2,.6,w.x));
   win*=row;fr*=row;float bay=floor(c.y/6.),lit_=step(.60,r2)*step(.25,h1(vec2(bay,floor(c.x/4.))+f.z*17.));
   vec3 wall=mix(OX*1.15,CR*1.3,strp(c.x*2.,w.x*2.));if(f.z>.78)wall=mix(CU*.55,OX,strp(c.x*2.,w.x*2.));else if(f.z<.34)wall=mix(BK*2.,TE*.35,strp(c.x*2.,w.x*2.));float co=band(c.y/6.,.90,.997,w.y/6.);wall=mix(wall,wallp(c.x*3.,w.x*3.)*.9,co);
   vec3 pane=mix(BK*.8,mix(GO*1.25,CU*1.05,r3*r3)*(.55+.6*r3),lit_);if(r3>.90)pane=mix(pane,TE*2.,lit_);pane*=1.-.55*band(e.y/cs.y*6.,.4,.5,w.y*6.);pane*=.45+.55*smoothstep(-.0,-cs.x*.09,dd+max(0.,e.y*.12));pane*=1.-.8*band(r.x+.5,.485,.515,w.x);
   vec3 m=dot(nn,key.xyz)<0.?-nn:nn;k=lit(wall,m,P,.9);k=mix(k,lit(CU*.8,m,P,.9),fr*(1.-co)*.8);k=mix(k,pane,win*(1.-co));}}else if(f.x>5.5){float x=q.z/f.y+f.z,w=fwidth(x);bool ed=a.z>.5;vec3 c=f.x>6.5?wallp(x,w):mix(OX*1.5,CR*1.4,strp(x,w));if(ed)c=BK*.4;k=lit(c,dot(nn,key.xyz)<0.?-nn:nn,P,.95);
 }else if(f.x>3.5){vec2 h=a.x>.5?q.zy:q.xy;float cw=f.y;vec2 cs=vec2(cw,cw*1.55),c=h/cs,w=fwidth(c);vec2 id=floor(c),r=c-id-.5;vec2 dl=-r*cs;vec3 cc=X+(a.x>.5?vec3(0.,dl.y,dl.x):vec3(dl.x,dl.y,0.));
  float T=a.y>.5?.1:tn(cc);float rn=h1(id+floor(f.z*91.)),r2=h1(id.yx+floor(f.z*37.)+9.);
  vec2 e=vec2(.30,.33);vec2 m=smoothstep(e+w*.5+.001,e-w*.5-.001,abs(r));float win=mix(m.x*m.y,.40,smoothstep(.45,1.2,max(w.x,w.y)));
  float lamp=smoothstep(1.02,.90,rn+T*.42)<.5?1.:0.;lamp*=step(.40,T);
  vec3 wall=mix(OX,CR,strp(c.x,w.x));if(f.x>4.5)wall=mix(CU*.42,OX,strp(c.x,w.x));wall*=mix(.08,1.35,T);
  vec3 pane=mix(BK*.6,mix(GO*1.05,CU*.9,r2*r2)*(.45+.75*r2),lamp);if(r2>.93)pane=mix(pane,TE*1.6,lamp);
  float bl=band(r.x*2.+.5,.45,.55,w.x*2.);pane*=1.-bl*.6;
  k=lit(wall,nn,P,.8);k=mix(k,pane*mix(.7,1.,T),win);
 }else{float s=f.w>=1.?(a.z>.5?length(q.xy):q.z*2.):(a.x>.5?q.z:a.z>.5?q.x:q.x);if(f.w<1.&&a.x>.5)s=q.y;if(f.w<1.&&a.y>.5)s=q.x;float x=s/f.y+f.z*7.,w=fwidth(x);
 vec3 c=mix(OX*1.25,CR*1.3,strp(x,w));if(f.x>.5)c=mix(CU*.85,OX,strp(x,w));if(f.x>4.5)c=mix(CU*.62,TE*.85,strp(x,w));if(f.x>1.5&&f.x<2.5)c=mix(BK*1.6,CR*.8,strp(x,w)*.7);
 k=lit(c,nn,P,.9);if(f.x>2.5&&f.x<3.5)k=mix(GO*2.2,CU*1.3,strp(x,w)*.5);}
 o=vec4(fogged(k,P),1.);}`;
function lcInit(){LC.p=prog('lookC',LCV,LCF);const t0=performance.now();lcMake();
 const C=()=>{const p=[],n=[],ix=[];return{p,n,ix,quad(A,B,C,D,m){const k=p.length/3;p.push(...A,...B,...C,...D);for(let i=0;i<4;i++)n.push(...m);ix.push(k,k+1,k+2,k,k+2,k+3)}}};
 const mk=(c,L)=>{L.sort((a,b)=>a[0]*a[0]+a[1]*a[1]+a[2]*a[2]-b[0]*b[0]-b[1]*b[1]-b[2]*b[2]);const d=new Float32Array(L.length*16);L.forEach((r,i)=>d.set(r,i*16));const m=mesh({attrs:[{data:new Float32Array(c.p),size:3},{data:new Float32Array(c.n),size:3}],idx:new Uint16Array(c.ix),inst:{vecs:4,max:L.length,data:d}});m.k=L.length;m.t=c.ix.length/3;return m};
 const cb=C();for(let a=0;a<3;a++)for(const s of[-1,1]){const b=(a+1)%3,c=(a+2)%3,V=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{const q=[0,0,0];q[a]=s;q[b]=u;q[c]=v;return q}),m=[0,0,0];m[a]=s;cb.quad(...V,m)}
 const whl=(rings,sp)=>{const w=C(),P=(d,r,h)=>[d[0]*r,d[1]*r,h];for(const[r0,R,z,S]of rings)for(let i=0;i<S;i++){const a=i/S*TAU,b=(i+1)/S*TAU,r1=R(i),r2=R((i+1)%S),A=[Math.cos(a),Math.sin(a)],B=[Math.cos(b),Math.sin(b)],m=[(A[0]+B[0])/2,(A[1]+B[1])/2,0];
   for(const s of[-1,1])w.quad(P(A,r0,z*s),P(B,r0,z*s),P(B,r1,z*s),P(A,r1,z*s),[0,0,s]);w.quad(P(A,r1,-z),P(B,r1,-z),P(B,r1,z),P(A,r1,z),m);w.quad(P(A,r0,-z),P(B,r0,-z),P(B,r0,z),P(A,r0,z),mul(m,-1));if(r1!=r2)w.quad(P(B,r1,-z),P(B,r2,-z),P(B,r2,z),P(B,r1,z),[-B[1],B[0],0])}
  const[n,r0,r1,h,z]=sp;for(let i=0;i<n;i++){const a=i/n*TAU,A=[Math.cos(a),Math.sin(a)],Q=(r,s,z)=>[A[0]*r-A[1]*h*s,A[1]*r+A[0]*h*s,z];for(const s of[-1,1]){w.quad(Q(r0,-1,z*s),Q(r1,-1,z*s),Q(r1,1,z*s),Q(r0,1,z*s),[0,0,s]);w.quad(Q(r0,s,-z),Q(r1,s,-z),Q(r1,s,z),Q(r0,s,z),[-A[1]*s,A[0]*s,0])}}return w};
 LC.cube=mk(cb,lcB.c);LC.wheel=mk(whl([[.80,i=>i%4<2?1:.92,.10,192],[.40,()=>.46,.07,48],[.10,()=>.17,.16,24]],[12,.16,.81,.018,.04]),lcB.w);LC.fan=mk(whl([[.90,()=>1,.10,72],[.38,()=>.45,.12,48]],[40,.44,.91,.014,.05]),lcB.f);
 const tw=1024,td=new Uint8Array(tw*tw);for(let j=0;j<tw;j++)for(let i=0;i<tw;i++)td[j*tw+i]=255*lcTone(((i+.5)/tw-.5)*4,((j+.5)/tw-.5)*4);LC.T=tex2D(tw,tw,gl.R8,gl.RED,gl.UNSIGNED_BYTE,td);
 console.log('lookC cubes',LC.cube.k,'wheels',LC.wheel.k,'fans',LC.fan.k,'Mtris',((LC.cube.k*12+LC.wheel.k*LC.wheel.t+LC.fan.k*LC.fan.t)/1e6).toFixed(2),'make ms',(performance.now()-t0|0))}
const lcCam=b=>{const k=b-13,p=lcPath(k),yw=-.115*k,pt=.035*k;return{p,f:[Math.sin(-yw*-1)*Math.cos(pt),Math.sin(pt),-Math.cos(yw)*Math.cos(pt)],roll:.0}};
function lcDraw(b,t,W,Hh){if(!LC.p)lcInit();const{p,f}=lcCam(b),q=qLook(nrm(f),[0,1,0]),tn=.62;AX=qAxes(q);XEYE=p;
 frame.fog.set([.020,.004,.007,.0027]);frame.key.set([...nrm([-.45,.55,.70]),1.75]);frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.15,.055,.062,1]);frame.rim.set([.22,.022,.03,0]);frame.lamp.set([0,0,0,0]);frame.lampC.set([1,.62,.28,7]);frame.mode.set([1,Hh/(2*tn),0,0]);frame.res.set([W,Hh,W/Hh,30]);
 mPV(frame.PV,q,tn,W/Hh,.5,1800);frame.push();gl.disable(gl.CULL_FACE);
 const bt=b*4,s=Math.floor(bt),turn=(s+ss(0,.35,bt-s))*.13;LC.p.use().v3('eye',p).f('turn',turn).tex('tone',LC.T);LC.cube.draw(LC.cube.k);LC.wheel.draw(LC.wheel.k);LC.fan.draw(LC.fan.k);}
let XEYE;scene=lcDraw;
