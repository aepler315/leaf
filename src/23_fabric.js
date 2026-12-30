// ---------- cloth, ribbons, the press, the night. Coordinates of the press: the lost page lands at the origin, x (BX) along the belt, y up
let clothP,curtM,ribP,ribM,rolP,rolM,gndP,gndM,skyP;
const BX=nrm([52,0,-16]),BZ=cross(BX,[0,1,0]);                 // the belt runs along BX
const surf=(nu,nv,f,aux)=>{const g=grid(nu,nv),n=g.uv.length/2,p=new Float32Array(n*3),nn=new Float32Array(n*3),a=new Float32Array(n*4);
 for(let i=0;i<n;i++){const q=f(g.uv[i*2],g.uv[i*2+1]);p.set(q,i*3);a.set(aux(g.uv[i*2],g.uv[i*2+1],q),i*4)}
 const W=nu+1;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const c=j*W+i,l=(i?c-1:c)*3,r=(i<nu?c+1:c)*3,d=(j?c-W:c)*3,u=(j<nv?c+W:c)*3;const ax=p[r]-p[l],ay=p[r+1]-p[l+1],az=p[r+2]-p[l+2],bx=p[u]-p[d],by=p[u+1]-p[d+1],bz=p[u+2]-p[d+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const L=Math.hypot(x,y,z)||1;nn[c*3]=x/L;nn[c*3+1]=y/L;nn[c*3+2]=z/L}
 return{p,nn,a,idx:g.idx}};
const surfMesh=s=>mesh({attrs:[{data:s.p,size:3},{data:s.nn,size:3},{data:s.a,size:4}],idx:s.idx});
const joinS=L=>{let nv=0,ni=0;for(const s of L){nv+=s.p.length/3;ni+=s.idx.length}const p=new Float32Array(nv*3),nn=new Float32Array(nv*3),a=new Float32Array(nv*4),idx=new Uint32Array(ni);let v=0,k=0;for(const s of L){p.set(s.p,v*3);nn.set(s.nn,v*3);a.set(s.a,v*4);for(let i=0;i<s.idx.length;i++)idx[k++]=s.idx[i]+v;v+=s.p.length/3}return{p,nn,a,idx}};
const CLOTH_FS=`in vec3 P;in vec3 N;in vec4 q;out vec4 o;uniform vec4 look;${SHEETS}
 // look: share of cream stripes, brightness, share of black, sheet-edge strength
 void main(){vec3 n=normalize(N);if(dot(n,P)>0.)n=-n;float w=fwidth(q.x),id=floor(q.x),hh=h1(vec2(id,floor(q.z*64.+.5))),st=mix(strp(q.x,w),.45,smoothstep(.3,.9,w));float y=q.y*1000.;vec3 k=sheets(y,fwidth(y));
  vec3 pale=mix(OX*mix(.75,1.45,fract(hh*7.)),CU*.66,mix(step(1.-look.x,hh),look.x,smoothstep(.4,1.2,w)));vec3 c=mix(pale,mix(CR,BK,look.z)*1.4,st);c*=.62+.76*mix(k.z,k.y,.4);c=mix(c,mix(OX*1.5,CU*.7,look.x+.25),k.x*look.w*(.25+.75*k.z)*(1.-.6*st));
  o=vec4(fogged(lit(c,n,P,q.w)*look.y,P),1.);}`;
function fabricInit(low){
 // aux: x stripe coordinate (in stripes), y length along the sheets (thousands of units), z tone, w occlusion
 clothP=prog('cloth',`layout(location=0) in vec3 g;layout(location=1) in vec3 n;layout(location=2) in vec4 a;uniform mat4 M;out vec3 P;out vec3 N;out vec4 q;
 void main(){P=(M*vec4(g,1.)).xyz;N=mat3(M)*n;q=a;gl_Position=PV*vec4(P,1.);}`,
 CLOTH_FS);
 // the press hall is hung with two great curtains, one along each side of the belt. x along, y up, z across
 const drop=(sd,z0,n,h)=>surf(low?n*6:n*14,low?10:24,(u,v)=>{const k=Math.pow(Math.abs(Math.sin(u*n*Math.PI)),.72),x=mix(-420,2300,u);return[x,(1-v)*h,sd*(z0+x*.07+70*Math.sin(u*9+sd)-k*mix(26,46,v))]},(u,v)=>[u*n*2,v*h*.001,.8,.22+.78*Math.pow(Math.abs(Math.sin(u*n*Math.PI)),.72)]);
 curtM=surfMesh(joinS([drop(-1,250,46,1100),drop(1,300,44,1100)]));
 // the belt slit into ribbons: one printed road that parts, spreads into a fan and is gathered between the towers of a gate (see RIB below)
 ribP=prog('ribbon',RIB_VS,RIB_FS);
 {const NR=low?150:320,NT=low?2:4,p=[],n=[],a=[];for(let j=0;j<=NR;j++){const s=RIB.s0*Math.pow(RIB.s1/RIB.s0,j/NR),d=s*.004,c=RIB.at(s),e=RIB.at(s+d),k=1/Math.hypot(e[0]-c[0],e[1]-c[1],e[2]-c[2]);for(let i=0;i<=NT;i++){p.push(...c);n.push((e[0]-c[0])*k,(e[1]-c[1])*k,(e[2]-c[2])*k);a.push(i/NT-.5,s,RIB.row(s),RIB.wav(s))}}
 ribM=mesh({attrs:[{data:new Float32Array(p),size:3},{data:new Float32Array(n),size:3},{data:new Float32Array(a),size:4}],idx:grid(NT,NR).idx,inst:{vecs:3,max:RIB.N,data:RIB.inst()}});ribM.n=RIB.inst().length/12}
 // printing rollers: rooms engraved round a drum. i0 centre, radius | i1 axis, half length | i2 rotation, print, -, -
 rolP=prog('roller',`layout(location=0) in vec2 g;layout(location=1) in vec4 i0;layout(location=2) in vec4 i1;layout(location=3) in vec4 i2;out vec3 P;out vec3 N;out vec3 q;flat out vec2 f;
 void main(){float a=g.x*TAU;vec3 x=i1.xyz,y=normalize(cross(abs(x.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.),x)),z=cross(x,y);float cap=step(.94,abs(g.y*2.-1.));float R=i0.w*mix(1.,.0,cap*step(.97,abs(g.y*2.-1.)));N=mix(y*cos(a)+z*sin(a),x*sign(g.y-.5),cap*.9);P=i0.xyz+(y*cos(a)+z*sin(a))*R+x*(clamp(g.y*2.-1.,-.95,.95)/.95)*i1.w;q=vec3(g.x+i2.x,(clamp(g.y*2.-1.,-.95,.95)/.95)*i1.w,cap);f=vec2(i2.y,TAU*i0.w/2.35);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 N;in vec3 q;flat in vec2 f;out vec4 o;uniform sampler2DArray prints;void main(){float v=q.x*floor(f.y+.5),lu=q.y/3.75+.5,u=(fract(lu)-.5)*1.172+.5;vec3 c=wallp(q.y*2.1,fwidth(q.y*2.1))*.75;if(abs(u-.5)<.5&&abs(lu-.5)<4.5){float k=fract(v);float e=min(min(u,1.-u)*3.2,min(k,1.-k)*2.);c=textureGrad(prints,vec3(1.-u,k,f.x),vec2(dFdx(u),dFdx(v)),vec2(dFdy(u),dFdy(v))).rgb*1.05;c=mix(BK,c,smoothstep(.02,.05,e));}c=mix(c,OX,q.z);o=vec4(fogged(lit(c,normalize(N),P,1.)+c*.12,P),1.);}`);
 const RG=grid(low?40:72,16);rolM=mesh({attrs:[{data:RG.uv,size:2}],idx:RG.idx,inst:{vecs:3,max:12}});
 // the floor: drifts of paper
 gndP=prog('ground',`layout(location=0) in vec2 g;uniform mat4 M;out vec3 P;out vec3 q;float hh(vec2 p){return sin(p.x*.021)*cos(p.y*.017+1.)*2.2+sin(p.x*.07+p.y*.05)*.5;}
 void main(){float r=pow(g.y,2.6)*2600.,a=g.x*TAU;vec2 p=vec2(cos(a),sin(a))*r;float k=smoothstep(14.,90.,r)*mix(1.,smoothstep(22.,60.,abs(p.y)),smoothstep(-20.,30.,p.x));q=vec3(p.x,hh(p)*k+pow(max(0.,abs(p.y)-120.)*.02,2.)*.5,p.y);P=(M*vec4(q,1.)).xyz;gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 q;out vec4 o;uniform vec3 show;${SHEETS}void main(){float al=smoothstep(2500.,700.,length(q.xz));if(al*max(show.x,show.y)<.004)discard;vec3 n=facet(P);vec2 p=mat2(.8,.6,-.6,.8)*q.xz;vec3 a=sheets(q.z+sin(q.x*.05)*3.,fwidth(q.z)),b=sheets(p.x*.9,fwidth(p.x));float ln=max(a.x*a.z,b.x*b.z);vec3 c=mix(BK*1.3,OX*.7,a.y*b.y)*show.z;c=mix(c,CU*.42,ln*.5);
  // first only the threads stand out of the cloth, then the cloth is nothing but threads
  al*=mix(show.y*smoothstep(.12,.6,max(ln,.75-a.y*b.y*1.6)),1.,show.x);o=vec4(fogged(lit(c,n,P,.9),P),al);}`);
 const GG=grid(90,46);gndM=mesh({attrs:[{data:GG.uv,size:2}],idx:GG.idx});
 // the dark itself carries the wallpaper, almost too faint to see
 const SKYV=`uniform vec4 ray0,rayx,rayy;out vec3 d;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;d=ray0.xyz+rayx.xyz*p.x+rayy.xyz*p.y;gl_Position=vec4(p,1.,1.);}`,
 // sk: stripe strength, stripes per radian, phase, glow
  DARK=`in vec3 d;out vec4 o;uniform vec4 sk,haze;
 vec3 dark(vec3 v){float az=atan(v.x,-v.z),x=az*sk.y+sk.z,w=fwidth(x);w=w>2.?.01:w;float s=strp(x,w)*smoothstep(1.,.75,abs(v.y));
  float g=pow(max(0.,dot(v,normalize(vec3(-.5,-.35,-.6)))*.5+.5),3.);vec3 c=mix(BK*.55,fog.rgb*1.5,g)+sk.w*mix(vec3(.10,.018,.028),vec3(.05,.007,.013),s)*(.35+.65*g);return mix(c*(1.-.35*s*sk.x),haze.rgb*(1.-.22*s*sk.x),haze.w);}`;
 skyP=prog('sky',SKYV,DARK+`void main(){o=vec4(dark(normalize(d))+(h1(gl_FragCoord.xy)-.5)/255.,1.);}`)}
// the belt, from the floor up to the gate: x along the belt, y up, z across
const BELT=curve([[0,0,1.2,0],[120,120,1.2,0],[235,235,1.2,0],[520,516,30,3],[1500,1480,250,60],[5000,4800,1500,500],[14000,13000,3600,1300],[28000,25600,7200,1100],[42000,38000,12600,0],[62000,56500,18000,-3500],[90000,84000,24000,-16000]],true);
const beltPt=s=>BELT(s);
// ---------- the ribbons (bars 76.4-90). The belt is one printed road, cut lengthwise into 33 strips: strip 0 is the middle, +-16 the edges.
// Once a beat from bar 76.75 a cut runs ahead of us on both sides and the outermost strip left on the road comes away. The free strips lie side by side
// in a fan that curls over on the left like a wave; far ahead they are drawn together into the four gaps between the towers of the gate.
// Everything is laid out in the belt's own frame, in units of the road's half width, so the picture is the same at every height we fly at.
const RIB=(()=>{const N=33,HN=16.5,s0=400,s1=84000,PX=3.75,PY=2.35,WE=330;
 // half width of the road; how far the strips have been gathered (0 fan .. 1 in the gate); width of one strip on the road. The shader has the same three
 const B=s=>{const x=Math.max(0,s-700),g=.42*x*x/(x+900);return 17.4+g/Math.sqrt(1+g*g/8.1e7)},E=s=>ss(25000,60500,s),slot=s=>mix(B(s)/HN,WE,E(s));
 // rows: printed rows from the start of the belt to s (rooms keep their shape while the strips widen). wav: the same for the long waves
 const n=1200,T=new Float64Array(n+1),U=new Float64Array(n+1),L=Math.log(s1*1.05/s0);{let v=s0/PY,u=0;T[0]=v;for(let i=1;i<=n;i++){const a=s0*Math.exp(L*(i-1)/n),b=s0*Math.exp(L*i/n),m=(a+b)/2;v+=(b-a)/(PY*Math.max(1,slot(m)*1.3/PX));u+=(b-a)/Math.max(B(m),.35*m);T[i]=v;U[i]=u}}
 const look=(T,s)=>{const x=cl(Math.log(s/s0)/L*n,0,n-1e-6),i=x|0;return T[i]+(T[i+1]-T[i])*(x-i)},row=s=>s<=s0?s/PY:look(T,s),V0=row(720);
 return{N,s0,s1,B,row,wav:s=>look(U,s),
  // the belt itself, except that behind the gate it runs over a wheel and hangs down
  at(s){if(s<61000)return beltPt(s);const p=beltPt(61000),R=9000,a=Math.min(Math.PI/2,(s-61000)/R),m=Math.max(0,s-61000-R*Math.PI/2);return[p[0]+R*Math.sin(a),p[1]+R*.3*Math.sin(a)-R*(1-Math.cos(a))-m,p[2]]},
  // the print rides with us, then slips slowly backwards under us once we are in the air
  run(b){const s=BELTS(Math.min(b,86)),v=row(s);return(v<V0?v:V0+(v-V0)*.90)+.35/PY},
  fog:b=>Math.min(FOGN(b)*mix(1,.6,ss(77.8,79.4,b)),.0011),
  taut:b=>ss(83.1,84.4,b),
  // with the land everywhere only every third of them is there, in long and short steps: ribbons are one of its forms and no place of their own
  kept:k=>!WITH.one||Math.floor((k+1)*.381966+.3)>Math.floor(k*.381966+.3),
  inst(){const d=new Float32Array(N*12),D=Math.PI/180;
   // the section of the fan: walk outward from the middle, turning upward. Left it breaks over like a wave, right it is a bank
   const sec=(k,sg)=>{let z=0,y=0,a=0;const m=k*20;for(let j=0;j<m;j++){const q=(j+.5)/320;a=sg<0?172*D*Math.pow(ss(.16,1.15,q),.9):82*D*ss(.25,1.1,q);const st=(sg<0?mix(1.7,2.7,ss(.2,.7,q)):1.95)/320;z+=Math.cos(a)*st;y+=Math.sin(a)*st}return[z*sg,y,a*sg]};
   for(let k=0;k<N;k++){const i=k-16,m=Math.abs(i),sg=i<0?-1:1,bar=76.75+(16-m)*.25,[z,y,a]=sec(m,sg),h=H(i*3.7+40.3),h2=H(i*9.1+7.7);
    // the gap it ends in, and its place in the stack there: [first, last, z, y] relative to the belt
    const G=[[-16,-12,-10800,900],[-11,-6,-5600,1000],[-5,5,-600,700],[6,16,5000,-5600]].find(g=>i<=g[1]),t=(i-(G[0]+G[1])/2);
    d.set([i,bar,Math.log(BELTS(bar)),h, z,y,a,h2, G[2]+t*190,G[3]+Math.abs(t)*60,(i<-11?.3+.9*h2:i<-5?.1+.75*h2:i%5==2||i==-3?.55:0),0],k*12)}
   const r=[];for(let k=0;k<N;k++)if(this.kept(k))r.push(...d.subarray(k*12,k*12+12));return new Float32Array(r)}}})();
const RIB_VS=`layout(location=0) in vec3 g;layout(location=1) in vec3 n;layout(location=2) in vec4 a;layout(location=3) in vec4 i0;layout(location=4) in vec4 i1;layout(location=5) in vec4 i2;
 uniform mat4 M;uniform vec4 tm;uniform float at;out vec3 P;out vec3 N;out vec4 q;out vec4 e;flat out vec4 k;
 // tm: bar, printed rows gone by, tightness, fog | at: where the camera is along it | a: place across the strip, s, printed rows, long waves | i0: strip, bar of its cut, ln s of the cut, seed | i1: place in the fan z y, bank, seed | i2: place in the gate z y, height of the arch
 float B0(float s){float x=max(0.,s-700.),u=.42*x*x/(x+900.);return 17.4+u/sqrt(1.+u*u/8.1e7);}
 // seen from the ground the road must narrow with distance: early on its width ahead of us is held under a straight wedge
 float Bs(float s){float r=B0(s),x=max(0.,s-at),l=B0(max(at,300.))+x*mix(.10,.5,smoothstep(77.2,79.8,tm.x));return r*l/pow(r*r*r+l*l*l,1./3.)*mix(1.26,1.,smoothstep(0.,1.,x/(.3*at+1.)));}
 float Es(float s){return smoothstep(25000.,60500.,s);}
 float cut(float s,float bar,float l0,float m){return smoothstep(0.,3.1+1.7*m,l0+(tm.x-bar)*8.-log(s))*smoothstep(730.,1700.,s);}
 vec3 off(float s,float ph,float t,out float bk,out float W){float B=Bs(s),E=Es(s),m=abs(i0.x)/16.,D=cut(s,i0.y,i0.z,m),tt=res.w*.35,un=tm.z,lo=1.-.85*un;
  vec2 f=mix(i1.xy,vec2(i0.x*.112,.34*m*m*(1.-.3*E)),un);float b=mix(i1.z,sign(i0.x)*.42*m,un);
  float w1=sin(ph*1.75+m*1.0-tt+(i0.x<0.?1.3:0.)),w2=sin(ph*2.9+m*1.7-tt*1.4+1.2*i1.w);
  f+=D*lo*vec2(.045*w2,.085*w1+.018*w2)*(.35+.65*m);b+=D*lo*(.22*cos(ph*1.75+m*1.0-tt+.5)+.14*(i0.w-.5)+.08*w2);
  float sl=B/16.5;vec2 p=mix(vec2(i0.x*sl,0.),f*B,D);W=sl*mix(1.,1.62,D);
  float ar=smoothstep(33000.,46000.,s)*smoothstep(61000.,47000.,s)*(1.-un);
  p=mix(p,i2.xy,E);p.y+=ar*(.72+i2.z*D)*6500.;W=mix(W,330.,E)*(1.+.25*ar);bk=mix(D*b,.35*sign(i0.x),E);
  return vec3(0.,p.y+t*W*sin(bk)+D*W*.24*(t*t-.08),p.x+t*W*cos(bk));}
 void main(){float s=a.y,t=a.x,b,W,b2,W2,ds=s*.02,B=Bs(s),sl=mix(B/16.5,330.,Es(s)),m=abs(i0.x)/16.;vec3 o=off(s,a.w,t,b,W),o2=off(s+ds,a.w+ds/max(B,.35*s),t,b2,W2);
  vec3 p=g+o;p.y+=mix(-.6,.8,smoothstep(715.,740.,s))-(60.+.2*s)*mode.z*(1.-smoothstep(77.3,77.9,tm.x));P=(M*vec4(p,1.)).xyz;           // they come up out of the land
  float me=cut(s,i0.y,i0.z,m),nx=m>.99?1.:cut(s,i0.y-.25,i0.z,m+.0625);
  N=mat3(M)*cross(vec3(0.,sin(b)+me*.5*t,cos(b)),n*ds+o2-o)/ds;
  q=vec4(t,(i0.x+t*mix(1.,1.06,smoothstep(1000.,1500.,s)))*min(1.,sl/3.75),a.z-tm.y,s);
  e=i0.x>.5?vec4(me,nx,me,W):i0.x<-.5?vec4(nx,me,me,W):vec4(cut(s,80.5,i0.z-.1,.0625),cut(s,80.5,i0.z-.1,.0625),0.,W);
  k=vec4(i0.w,i1.w,i0.x,0.);gl_Position=PV*vec4(P,1.);}`;
const RIB_FS=`in vec3 P;in vec3 N;in vec4 q;in vec4 e;flat in vec4 k;out vec4 o;uniform sampler2DArray prints;uniform vec4 tm,haze;
 // the night behind everything, exactly as the sky shader paints it: far strips sink into it
 vec3 night(vec3 v){float x=atan(v.x,-v.z)*5.5,w=fwidth(x),s=strp(x,w>2.?.01:w)*smoothstep(1.,.75,abs(v.y)),g=pow(max(0.,dot(v,normalize(vec3(-.5,-.35,-.6)))*.5+.5),3.);
  return mix((mix(BK*.55,fog.rgb*1.5,g)+.16*mix(vec3(.10,.018,.028),vec3(.05,.007,.013),s)*(.35+.65*g))*(1.-.35*s),haze.rgb*(1.-.22*s),haze.w);}
 void main(){if(q.w<712.)discard;vec3 nt=night(normalize(P));
  vec3 n=N/max(length(N),1e-3);float un=step(0.,dot(n,P));if(un>.5)n=-n;
  float far=smoothstep(900.,1500.,q.w),x=q.x+.5,ew=max(fwidth(q.x),1e-5);         // on the road under the press every lane is the same room
  // paper: what the strip is made of
  vec3 pa=k.x<.36?BK*1.8:k.x<.66?CR*1.1:k.x<.88?OX*.55:k.x<.94?TE*.32:CU*.30;pa=mix(CR*.8,pa,far);
  // the rooms: one to a frame, or nine small ones
  float sub=k.y>.40&&k.y<.62&&far>.5?3.:1.;vec2 c=vec2(q.y,q.z)*sub+.5,fr=vec2(.8533,.851),id=floor(c),f=(fract(c)-.5)/fr+.5,gx=dFdx(c)/fr,gy=dFdy(c)/fr,w=abs(gx)+abs(gy);
  float hh=h1(id*.37+k.xy*17.),L=far<.5?0.:hh<.46?0.:hh<.60?9.:hh<.70?4.:hh<.80?5.:hh<.88?1.:hh<.97?10.:8.;
  vec3 im=textureGrad(prints,vec3(f,L),gx,gy).rgb;
  // not every strip gets all the inks: some are printed in one, cream or teal or oxblood
  float md=fract(k.x*7.31+k.y*3.7);vec3 lu=vec3(dot(im,vec3(.42,.48,.10)));im=mix(im,md<.17?lu*vec3(1.30,1.08,.76):md<.30?lu*vec3(.34,.80,.76):md<.46?lu*vec3(1.35,.30,.30):im,.85*far);
  vec2 in2=smoothstep(-w*.5,w*.5+1e-5,min(f,1.-f));float in_=mix(in2.x*in2.y,.726,smoothstep(.30,.75,max(w.x,w.y)));im=mix(im,inked(im,.40),mode.w);
  vec3 col=mix(pa,im,in_);
  // sprocket marks down both margins
  float sp=q.z*5.,sw=fwidth(sp),sx=abs(x-.5);col=mix(col,k.x>.94?BK:CU*.34,band(sp,.28,.72,sw)*smoothstep(.438-ew*.5,.438+ew*.5,sx)*(1.-smoothstep(.468-ew*.5,.468+ew*.5,sx))*far*(1.-smoothstep(.008,.02,ew)));
  // some strips are wallpaper
  float ty=max(step(.62,k.y),step(.5,mode.z))*far;                 // and all of them where they are cut from the same paper as the land
  if(ty>0.){float x4=x*(k.y>.8?4.:3.)+mode.z*(.16*sin(q.z*.9+k.x*6.)+.07*sin(q.z*2.3)),st=strp(x4,fwidth(x4));vec3 A=k.y>.93?CU*.40:k.y>.8?OX*.85:BK*1.8,Bc=k.y>.93?OX*.5:k.y>.8?BK*1.2:OX*.5;col=mix(col,mix(A,Bc,st),ty);im*=1.-ty;}
  // cut edges
  float lw=max(.012,ew*1.2),ed=max((1.-smoothstep(lw-ew*.5,lw+ew*.5,x))*e.x,(1.-smoothstep(lw-ew*.5,lw+ew*.5,1.-x))*e.y)*mix(1.,.22,smoothstep(.02,.12,ew))*mix(smoothstep(77.3,77.7,tm.x),1.,smoothstep(700.,1000.,q.w));
  float ao=mix(1.,mix(.45,1.,smoothstep(0.,.35,k.z<0.?1.-x:x)),e.z*.8);
  col=mix(col,BK*1.5+OX*.12,un);
  float kd=max(0.,(dot(n,key.xyz)+keyC.w)/(1.+keyC.w));vec3 Li=keyC.rgb*key.w*ink(kd)*mix(.35,1.,ao)+(amb.rgb+vec3(.26,.105,.075)*ink(max(0.,.35-.65*n.y)))*ao;float rf=pow(max(0.,1.-max(0.,dot(n,normalize(-P)))),3.);
  vec3 r=col*1.4*Li+im*in_*.44*(1.-.5*mode.w)*(1.-un)+rim.rgb*rim.w*rf*.10*ao;r=max(r,0.);
  r=mix(r,CU*(.16+.42*key.w*mix(.35,1.,kd)),ed);
  // where it takes over from the belt it has the belt's colour, and the road ahead comes up out of the night by degrees after bar 77.3
  r*=mix(vec3(.82,.62,.74),vec3(1.),smoothstep(760.,1500.,q.w));float D=length(P),re=320.*exp(4.9*smoothstep(77.3,78.2,tm.x));
  o=vec4(mix(r,nt,max(1.-exp(-D*tm.w),smoothstep(re*.5,re,D)*(1.-smoothstep(78.1,78.4,tm.x)))),1.);}`;