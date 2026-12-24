// ---------- the first sighting (bars 49-68): a lamp-lit city at night. Own coordinates: V, the one place where she comes together, is the origin,
// y up; the picture plane there is u=x/-z, v=y/-z. Every window, tile, step and cog sector asks once, for its own centre, how bright it should be:
// if V can see it, the answer is one point of FIELD; otherwise it is an ordinary window with an ordinary habit. Two places far off take no light
// whatever: she is those, and what stops round them. The lightning at bar 56 shows it (STRIKES in 20_world). Nothing else in the city knows about her.
const CITY=(()=>{
const FLOOR=-620;                                             // where its towers stand: the press floor of 23_fabric
// ----- the way through it. s runs through V at 0, slowest there; [bar, s]
const WAY=curve([[52.1,-4],[53,-2.6],[54,-1.5],[55,-.6],[55.8,0],[57.4,.10],[58.2,.5],[59.2,1.9],[60.2,3.6]]);
// before that, over the roofs from the rim of the plain: [bar, how far back along the line of flight, height]. The first point is in 29_where
const OVER=[[50.3,1150,92],[50.8,800,140],[51.3,500,96],[51.7,340,42]].map(([b,l,y])=>[b,-.787*l,y,.617*l]);
const LA={UR:1.25,VR:.72,FW:700,FH:404};
// ---------- the grain: floors that run across the whole picture, high at the sides, and come down together to two small places on the horizon where there
// is nothing at all. MID is the line they follow; UP and LO are where they stop, above and below. The two are not alike.
const HOLES=[{a:[-.038,-.010],b:[-.240,.066],h:.057,k:.84},{a:[.036,-.004],b:[.212,.066],h:.049,k:.74}];
const MID=curve([[-1.5,.33],[-1,.265],[-.5,.150],[-.240,.066],[-.038,-.010],[0,-.020],[.036,-.004],[.212,.066],[.5,.170],[1,.280],[1.5,.34]]);
// the lower edge is a skyline: roofs of several widths, none level with the next
const ROOFS=(()=>{const r=[];let u=-1.3;for(let i=0;u<1.3;i++){const w=.005+.013*H(i*2.31+.7);r.push([u,u+w,(H(i*4.7+.3)-.35)*.013,H(i*1.9)]);u+=w}return r})(),roof=u=>ROOFS.find(r=>u<r[1])||ROOFS[ROOFS.length-1];
const inHole=(u,f)=>{for(const q of HOLES){const x=(u-q.a[0])/(q.b[0]-q.a[0]);if(x>0&&x<1)return f(q,x)}return MID(u)};
const up0=(q,x)=>mix(q.a[1],q.b[1],x)+.002*Math.sin(x*Math.PI),lo0=(q,x)=>mix(q.a[1],q.b[1],x)-q.h*Math.pow(Math.sin(Math.pow(x,q.k)*Math.PI),.8);
const UP=u=>inHole(u,(q,x)=>up0(q,x)+(roof(u)[3]-.5)*.005*ss(0,.15,x)*ss(1,.85,x));
const LO=u=>inHole(u,(q,x)=>{const r=roof(u),y=cl(((r[0]+r[1])/2-q.a[0])/(q.b[0]-q.a[0]),.02,.98);return Math.min(up0(q,x),lo0(q,y)+r[2])});
const LO0=u=>inHole(u,lo0);                                    // the same without roofs, for the floors to follow
const RIM=(()=>{const r=[];for(const q of HOLES)for(let x=.01;x<1;x+=.02){const u=mix(q.a[0],q.b[0],x);r.push([u,up0(q,x)],[u,lo0(q,x)])}return r})();
// the last of the city: a range of towers standing on the horizon. Only it knows where the two places are; whatever is nearer stands lower or in front
const LAST=1450;
// how light a floor is here. The floors lie closer together toward the two places, as everything does toward the horizon
const FIELD=(u,v)=>{const g=(x,s)=>Math.exp(-x*x/(s*s)),up=UP(u),lo=LO0(u),below=v<(up+lo)/2,o=Math.abs(v-(below?lo:up));let d=9;for(const p of RIM)d=Math.min(d,(p[0]-u)*(p[0]-u)+(p[1]-v)*(p[1]-v));d=Math.sqrt(d);
 const w=below?v-LO0(u)*Math.exp(-o/.045-d/.06):v-up*Math.exp(-o/.60),near=Math.exp(-Math.pow(d/.10,1.3));
 let L=.22+.30*g(u,.60)*g(v,.34)+.44*near-.14*ss(.55,1.1,Math.abs(u));L=cl(L);
 const b=.5+.5*Math.cos((Math.sign(w)*Math.log(1+.17*Math.abs(w)/.013)/.17+.12)*TAU),k=.24+.60*L,s=ss(1-k-.2,1-k+.2,b);return cl(mix(.40+.20*L,mix(.13,.44+.56*L,s),below?.10+.55*Math.exp(-o/.16):mix(.55,.95,near)))};
const LA_VS=`layout(location=0) in vec3 g;layout(location=1) in vec3 n;layout(location=2) in vec4 i0;layout(location=3) in vec4 i1;layout(location=4) in vec4 i2;layout(location=5) in vec4 i3;
uniform vec3 E;uniform float rot;out vec3 W;out vec3 P;flat out vec3 aU;flat out vec3 aV;flat out vec2 dim;out vec2 st;out vec3 N;flat out vec4 f;out vec3 l;flat out vec3 hub;flat out vec3 hx;flat out vec3 hy;
void main(){vec3 G=g,M=n;f=vec4(i0.w,i1.w,i2.w,i3.w);l=g;hub=i0.xyz;hx=i1.xyz;hy=i2.xyz;
 if(i0.w>3.5&&i0.w<4.5){float a=i3.w*rot,c=cos(a),s=sin(a);G.xy=mat2(c,s,-s,c)*G.xy;M.xy=mat2(c,s,-s,c)*M.xy;}
 W=i0.xyz+i1.xyz*G.x+i2.xyz*G.y+i3.xyz*G.z;P=W-E;vec3 s=vec3(length(i1.xyz),length(i2.xyz),length(i3.xyz)),x=i1.xyz/s.x,y=i2.xyz/s.y,z=i3.xyz/s.z;N=x*M.x+y*M.y+z*M.z;
 vec3 q=(g+1.)*s;vec3 a=abs(n);if(a.y>.5){aU=x;aV=z;st=q.xz;dim=2.*s.xz;}else if(a.x>.5){aU=z;aV=y;st=q.zy;dim=2.*s.zy;}else{aU=x;aV=y;st=q.xy;dim=2.*s.xy;}
 gl_Position=PV*vec4(P,1.);}`;
// kinds: 0 windows, 1 painted bands along the longer side, 2 plain dark, 3 tiles, 4 cog. f = kind, cell size, seed, style
const LA_FS=`in vec3 W;in vec3 P;flat in vec3 aU;flat in vec3 aV;flat in vec2 dim;in vec2 st;in vec3 N;flat in vec4 f;in vec3 l;flat in vec3 hub;flat in vec3 hx;flat in vec3 hy;out vec4 o;
uniform sampler2D field;${VOIDG}uniform sampler2D seen;uniform sampler2D shade;uniform mat4 LPV;uniform vec3 LE;uniform vec3 E;uniform vec2 strike; // strike: the lightning now; how much of the grain is lit
float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float own=1.,T=.30,hole=0.,edge=0.;
// is this point of the last towers, seen from V, inside one of the two holes
void holes(vec3 c,float w){float d=-c.z;if(d<${LAST}.||w<=0.)return;float g=gap(c.xy/d);hole=step(0.,g)*w;edge=smoothstep(-.036,-.004,g)*w;}
float tone_(vec3 c,vec3 n,vec2 id){float a=hh(vec3(id+3.,f.z*917.)),b=hh(vec3(id*1.7+9.,f.z*313.+5.)),z=hh(vec3(floor(id/vec2(3.,4.))+2.,f.z*77.));
 // a house has a habit: most are dark with a few lit windows, some wear stripes of lit windows, level, upright or raked, in their own measure
 float fb=fract(f.z*7.3),k3=fract(f.z*13.7),pr=5.+floor(fract(f.z*23.1)*5.),mt=(k3<.60?id.y:k3<.84?id.x:k3<.92?id.x+id.y:id.y-id.x)+floor(f.z*60.);
 float lv=.10+.70*fb*fb,du=.20+.36*fract(f.z*31.3),qq=fract(mt/pr),r=mix(.05,(.28+.55*lv)*(.72+.4*z),step(qq,du))*(.84+.28*a);if(fb<.50)r=mix(.05+.05*a,.34+.12*a,step(qq,.13)*step(.35,z));if(b>.992-.02*z)r=.60+.36*a;
 if(f.x>.5)r=(f.x<1.5?.24:.17)+.16*fb+.05*a; // stone and copper have one colour each
 holes(c,1.-smoothstep(34.,92.,length(E)));if(n.y<-.5)return .10;float d=-c.z;if(d<2.||dot(n,c)>0.)return r;
 vec2 p=c.xy/d;float w=smoothstep(1.250,1.02,abs(p.x))*smoothstep(.720,.60,abs(p.y));if(w<=0.)return r;
 float far=length(E),h=16.+20.*fract(f.z*91.7)+14.*hh(vec3(id.y+1.,f.z*83.,4.));w*=1.-smoothstep(h,h+26.,far);if(w<=0.)return r;
 vec2 t=p/vec2(2.5,1.44)+.5;float k=textureLod(seen,t,0.).r*2.-1.,D=2.*4000.*5./(4005.-k*3995.);own=1.-w;if(d>D*1.02+.6)return mix(r,min(r,.24),w);
 return mix(r,mix(r*.85,(.80+.20*smoothstep(.02,.45,r))*clamp(textureLod(field,t,0.).r*(1.+(a-.5)*.20)+(b-.5)*.03,0.,1.),strike.y),w);}
float tone(vec3 c,vec3 n,vec2 id){T=tone_(c,n,id);return T*(1.-hole);}
// the lightning: one hard light from behind us on the left. What stands in its way is found in a depth picture taken once from there
const vec3 SL=vec3(-.5503,.5503,.6289);
float open(vec3 w,vec3 n){vec4 s=LPV*vec4(w+n*(1.4+max(0.,-w.z-700.)*.0022)-LE,1.);vec3 q=s.xyz/s.w*.5+.5;if(s.w<=0.||any(greaterThan(abs(q.xy-.5),vec2(.499))))return 1.;float k=0.;for(int i=0;i<4;i++)k+=step(q.z-.00006,textureLod(shade,q.xy+(vec2(float(i&1),float(i>>1))-.5)*.00036,0.).r);return k*.25;}
vec3 flash(vec3 n,vec3 wc,float dt){float k=max(0.,dot(n,SL));float o=k>0.?open(W,n):0.;o=max(o,edge*.8);vec3 al=mix(wc*.55+vec3(.030,.012,.012),mix(vec3(1.02,.86,.62),vec3(.74,.17,.13),smoothstep(.66,.80,fract(f.z*5.9))*(1.-edge)*.8),smoothstep(.10,.80,T))*dt;return al*(.10+1.35*ink(k)*o)*strike.x;}
float bx(float x,float a,float b,float w){w=max(w,.004)*.7;return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
vec3 ramp(float t,float h){vec3 top=h<.50?vec3(1.10,.94,.66):h<.82?vec3(1.18,.78,.34):vec3(1.10,.86,.58);
 vec3 c=mix(BK*.45,CR*1.0,smoothstep(.06,.27,t));c=mix(c,OX*1.0,smoothstep(.24,.44,t));c=mix(c,mix(OX*1.7,top,.34),smoothstep(.40,.62,t));if(h>.88)c=mix(c,TE*.80,smoothstep(.08,.25,t)*smoothstep(.36,.27,t));return mix(c,top*1.38,smoothstep(.62,.98,t));}
void main(){vec3 v=normalize(P),n=normalize(N),c;float s=fract(f.z*3.71),K=f.x;float dt=1.;vec3 wc=s<.45?CR*1.1:s<.76?BK*2.4:s<.88?TE*.26:OX*.55;float ew=max(0.,(1.-exp(-length(W)*fog.w))),bo=1./(1.-.75*ew);
 if(dot(n,v)>0.)n=-n;T=.30;if(K>=1.5&&K<2.5||K>3.5){holes(W,1.-smoothstep(34.,92.,length(E)));}
 if(K<.5){vec2 m=max(vec2(1.),floor(dim/(f.y*vec2(1.,1.3))+.5)),cs=dim/m,q=st/cs,id=floor(q),w=fwidth(q);q=fract(q);vec3 cen=W+aU*((id.x+.5)*cs.x-st.x)+aV*((id.y+.5)*cs.y-st.y);
  float t=tone(cen,N,id),W2=max(w.x,w.y);
  vec2 sl=vec2(dot(v,aU),dot(v,aV))/max(.12,-dot(v,n))*.20*cs.x/cs,lo=vec2(.12,.13),hi=vec2(.88,.90),r=q+clamp(sl,-1.,1.);
  float in0=bx(q.x,lo.x,hi.x,w.x)*bx(q.y,lo.y,hi.y,w.y),in1=bx(r.x,lo.x,hi.x,w.x)*bx(r.y,lo.y,hi.y,w.y);vec2 p=(r-lo)/(hi-lo),pw=w/(hi-lo);
  vec3 a=ramp(t,s),d=ramp(t*.45,s),pane;float sy=f.w;
  if(sy<.5){float k=band(p.y*5.,.0,mix(.45,.86,t),pw.y*5.);pane=mix(d*.7,a*1.12,k);pane=mix(pane,d*.6,band(p.x+.5,.46,.54,pw.x));}
  else if(sy<1.5){float k=strp(p.x*3.,pw.x*3.);pane=mix(a*1.18,mix(a*.30,OX*.9*t,.5),k*.75);pane=mix(pane,BK,bx(p.x,.48,.52,pw.x));}
  else if(sy<2.5){pane=a*(1.06-.25*p.y);pane=mix(pane,wc*.6,max(band(p.x*2.+.5,.44,.56,pw.x*2.),band(p.y*3.+.5,.44,.56,pw.y*3.)));}
  else{float e=abs(p.x-.5)*2.;pane=mix(a*1.15,ramp(t*.6,s),strp(e*2.2,pw.x*4.4)*.55);pane=mix(pane,d*.5,bx(p.y,.62,.67,pw.y));}
  vec3 wl=mix(wc,wc*2.1,strp((st.x/cs.x)*1.,w.x)*.55);wl=mix(wl,CU*.30,bx(q.y,.055,.10,w.y)*bx(q.x,.06,.94,w.x)*.8);wl=lit(wl,n,P,.8)*(.30+.75*own+1.7*t)+a*.42*t*t;
  vec3 jm=lit(wc*.8,n,P,.5)*.5+a*.16;c=mix(wl,mix(jm,pane*bo,in1),in0);dt=mix(1.,.62,in1)*mix(1.,.8,strp((st.x/cs.x)*1.,w.x)*(1.-in0));c=mix(c,(a*.62+wl*.3)*bo,smoothstep(.30,.8,W2));}
 else if(K<1.5||K>2.5&&K<3.5){vec2 m;if(K<2.){m=dim.x>dim.y?vec2(max(1.,floor(dim.x/f.y+.5)),1.):vec2(1.,max(1.,floor(dim.y/f.y+.5)));}else m=max(vec2(1.),floor(dim/f.y+.5));
  vec2 cs=dim/m,q=st/cs,id=floor(q),w=fwidth(q);q=fract(q);vec3 cen=W+aU*((id.x+.5)*cs.x-st.x)+aV*((id.y+.5)*cs.y-st.y);float t=tone(cen,N,id);
  float e=bx(q.x,.05,.95,w.x)*bx(q.y,.05,.95,w.y),k=strp((dim.x>dim.y?q.x:q.y)*2.,(dim.x>dim.y?w.x:w.y)*2.);vec3 a=ramp(t*.95,fract(f.z*5.3)*.87);a=mix(a,a*.45+OX*.10,k*.55);
  dt=mix(.55,1.,e)*(1.-.45*k);c=mix(BK*1.4,a,mix(1.,e,smoothstep(.5,.2,max(w.x,w.y))));vec3 L=lit(c,n,P,.9);c=(L*.55+c*.62)*bo;}
 else if(K<3.5){float x=(dim.x>dim.y?st.x:st.y)/f.y,w=fwidth(x);dt=1.-.6*strp(x,w);c=lit(mix(BK*2.,f.w>.5?vec3(.30,.17,.10):CR*1.1,strp(x,w)*.8),n,P,.9);}
 else if(K>4.5){float an=atan(l.z,l.x)/TAU*20.,id=floor(an),A=(id+.5)/20.*TAU,ln=floor(min(l.y,.999)*3.),y=(ln+.5)/3.,q=sqrt(max(0.,1.-y*y));vec3 cen=hub+hx*cos(A)*q+hy*y+normalize(cross(hx,hy))*length(hx)*sin(A)*q;
  float t=tone(cen,normalize(cen-hub),vec2(id,ln)),x=an,w=fwidth(x);vec3 a=ramp(.16+t*.80,fract(f.z*5.3)*.9);c=mix(a,mix(a*.22,OX*.45,.4*min(1.,own+t*2.)),strp(x*.5,w*.5));c=mix(c,a*.25,bx(l.y,.0,.05,fwidth(l.y)));c=(lit(c,n,P,.9)*1.1+c*.30)*bo;}
 else{float R=length(hx),r=length(l.xy),an=atan(l.y,l.x)/TAU*24.,id=floor(an);float A=(id+.5)/24.*TAU,ring=r>.7?.86:r>.3?.43:0.;vec3 cen=hub+(hx*cos(A)+hy*sin(A))*ring;float t=tone(cen,-normalize(cen),vec2(id,ring*9.));t=mix(t,.30+.35*t,own);T=.55;
  float x=r*11.,w=fwidth(x);vec3 a=ramp(.24+t*.74,.40+.46*fract(f.z*5.3));c=mix(a,a*.35+OX*.12,strp(x,w)*.7);c=(lit(c,n,P,.9)*.75+c*.45)*bo;}
 if(strike.x>0.)c+=flash(n,wc,dt);
 c=fogged(c,P)*(1.-hole);if(-W.z>${LAST}.)c*=mix(.45,1.,strike.y);o=vec4(c,1.);}`;
// the haze behind everything when lightning lights it. It is far away, and it has the same two holes
const HZ_VS=`uniform vec4 ray0,rayx,rayy;out vec3 d;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;d=ray0.xyz+rayx.xyz*p.x+rayy.xyz*p.y;gl_Position=vec4(p,1.,1.);}`,
HZ_FS=`in vec3 d;out vec4 o;${VOIDG}uniform float amt;void main(){vec3 v=normalize(d);float x=atan(v.x,-v.z)*5.5,w=fwidth(x),k=1.;if(v.z<0.)k=1.-smoothstep(-.002,.0,gap(v.xy/-v.z));
 o=vec4(vec3(.31,.225,.16)*amt*k*(1.-.24*strp(x,w))*mix(1.,.35,smoothstep(-.05,.8,v.y))*mix(1.,.55,smoothstep(-.6,1.,v.x)),1.);}`;

// one bay of a viaduct: a wall x,y,z in [-1,1] with a round-headed opening
const LA_arch=()=>{const W=solid(),S=18,h=x=>{const k=x/.80;return Math.abs(k)>=1?-1:.10+.70*Math.sqrt(1-k*k)};const xs=[-1,-.8];for(let i=1;i<S;i++)xs.push(-.8*Math.cos(i/S*Math.PI));xs.push(.8,1);
 for(let i=0;i+1<xs.length;i++){const a=xs[i],b=xs[i+1],side=i==0||i==xs.length-2,ya=side?-1:Math.abs(a)>=.8?.10:h(a),yb=side?-1:Math.abs(b)>=.8?.10:h(b);for(const s of[-1,1])W.quad([a,ya,s],[b,yb,s],[b,1,s],[a,1,s],[0,0,s]);if(!side)W.quad([a,ya,-1],[b,yb,-1],[b,yb,1],[a,ya,1],[0,-1,0])}
 for(const s of[-.8,.8])W.quad([s,-1,-1],[s,.1,-1],[s,.1,1],[s,-1,1],[-Math.sign(s),0,0]);for(const s of[-1,1])W.quad([s,-1,-1],[s,1,-1],[s,1,1],[s,-1,1],[s,0,0]);W.quad([-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1],[0,1,0]);return W};
const LA_dome=()=>{const{p,n,ix}=solid(),S=40,M=10;for(let j=0;j<=M;j++)for(let i=0;i<=S;i++){const a=i/S*TAU,h=j/M*Math.PI/2,q=[Math.cos(a)*Math.cos(h),Math.sin(h),Math.sin(a)*Math.cos(h)];p.push(...q);n.push(...q);if(i<S&&j<M){const k=j*(S+1)+i;ix.push(k,k+1,k+S+2,k,k+S+2,k+S+1)}}return{p,n,ix}};
const LA_wheel=()=>wheelS([[.80,toothed,.10,192],[.40,()=>.46,.07,64],[.06,()=>.17,.16,32]],[12,.16,.81,.018,.04]);
// ----- the flight: one arc past V, slowest there
const LA_ease=s=>s*(.72+.28*s*s/(s*s+2));
const LA_cam=s=>{const e=LA_ease(s);return{p:[46*e,-3*e+7*Math.sin(s*.5)*Math.abs(s)/3,-36*e],yaw:-.62*Math.tanh(s/2.6),pit:-.085-.018*s*Math.abs(s)/3,roll:.022*Math.tanh(s)}};
const DOWN=LA_cam(3.6).p;                                     // here it drops to the floor
// ---------- the city
const LA_build=()=>{let sd=7;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},rr=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
 const B=[],A=[],C=[],Q=[],push=(L,p,x,y,z,k,c,st)=>{const r=[...p,k,...x,c,...y,R(),...z,st];r.g=gid;L.push(r)};
 const path=[];for(let b=9.5;b<=16.6;b+=.1)path.push(LA_cam(b-13).p);
 let gid=0;                                                    // which structure a piece belongs to
 const clear=(x,z,r)=>path.every(p=>Math.hypot(p[0]-x,p[2]-z)>r+13);
 const box=(p,x,y,z,k,c,st=0)=>push(B,p,x,y,z,k,c,st);
 const ax=yaw=>[[Math.cos(yaw),0,-Math.sin(yaw)],[Math.sin(yaw),0,Math.cos(yaw)]];
 const yb=(x,y,z,hx,hy,hz,yaw,k,c,st=0)=>{const[X,Z]=ax(yaw);box([x,y,z],mul(X,hx),[0,hy,0],mul(Z,hz),k,c,st)};
 const beam=(a,b,w,k,c,st=0)=>{const d=sub(b,a),n=nrm(d),x=nrm(cross(Math.abs(n[1])>.9?[1,0,0]:[0,1,0],n)),y=cross(n,x);box(mul(add(a,b),.5),mul(x,w),mul(y,w),mul(d,.5),k,c,st)};
 // a tower: tiers, corner piers, belts, cornice, roof clutter. yaw 0 faces +z
 const tower=(x,z,hw,hd,top,bot,yaw,c,st)=>{gid++;bot=Math.min(bot,FLOOR-2);const[X,Z]=ax(yaw),tiers=R()<.55?1:2+(R()<.4);let y0=bot,w=hw,d=hd;const H_=top-bot;
  for(let t=0;t<tiers;t++){const y1=t==tiers-1?top:top-hw*rr(.9,2.6)*(tiers-1-t),h=(y1-y0)/2,s2=t?pick([st,1,2]):st;if(h<=0)continue;yb(x,y0+h,z,w,h,d,yaw,0,c,s2);
   for(const a of[-1,1])for(const b of[-1,1]){const q=add(add([x,y0+h,z],X,a*w),Z,b*d);yb(q[0],q[1],q[2],c*.22,h+c*.3,c*.22,yaw,2,c*.7)}
   const nb=Math.min(3,Math.floor(h*2/(c*14)));for(let i=1;i<=nb;i++)yb(x,y1-i*c*1.3*Math.round(rr(7,12)),z,w+c*.35,c*.16,d+c*.35,yaw,1,c*.5);
   for(const[F,G,wf,df]of[[X,Z,w,d],[Z,X,d,w]])for(const sg of[-1,1])if(R()<.6&&wf>c*3.4){const m=wf>c*8?2:1;for(let i=0;i<m;i++){const o=m==1?rr(-.4,.4):(i?.5:-.5),a=c*(R()<.5?1:1.5),hh=h*rr(.55,.96),q=add(add([x,y1-hh,z],F,o*(wf-a)),G,sg*(df+c*.45));box(q,mul(F,a),[0,hh,0],mul(G,c*.45),0,c,s2);box(add(q,[0,hh+c*.2,0]),mul(F,a+c*.15),[0,c*.2,0],mul(G,c*.62),1,c*.6)}}
   yb(x,y1+c*.25,z,w+c*.5,c*.28,d+c*.5,yaw,1,c*.8);yb(x,y1+c*.75,z,w+c*.2,c*.25,d+c*.2,yaw,2,c*.5);y0=y1;w*=rr(.62,.84);d*=rr(.62,.84)}
  w/=.73;d/=.73;const r=z<-600&&z>-LAST&&Math.abs(x/z)<.28?9:R(),q=(a,b)=>add(add([x,top,z],X,a*w*.7),Z,b*d*.7);
  if(r<.42){const m=Math.min(w,d)*.86,hh=m*pick([.8,1,1.45]);push(Q,[x,top+c*1.4,z],mul(X,m),[0,hh,0],mul(Z,m),5,0,0);yb(x,top+c*.9,z,m*1.04,c*.6,m*1.04,yaw,1,c*.8);yb(x,top+c*1.4+hh+c*.8,z,c*.5,c*1.1,c*.5,yaw,3,c*.4);beam([x,top+hh,z],[x,top+hh+c*7,z],c*.12,2,c,1)}
  else if(r<.52){for(let i=0;i<3;i++){const p=q(rr(-.8,.8),rr(-.8,.8)),h=c*rr(1.5,5);yb(p[0],p[1]+h,p[2],c*rr(.4,1.1),h,c*rr(.4,1.1),yaw,3,c*.7)}}
  else if(r<.72){let ww=w*.8,y=top;for(let i=0;i<5;i++){yb(x,y+c*.8,z,ww,c*.8,ww*d/w,yaw,1,c*.8);y+=c*1.5;ww*=.72}beam([x,y,z],[x,y+c*9,z],c*.13,2,c,1)}
  else if(r<.86){const h=c*rr(5,9);for(const a of[-1,1])for(const b of[-1,1]){const p=q(a*.5,b*.5);beam(p,[p[0],top+h,p[2]],c*.12,2,c)}yb(x,top+h+c*1.6,z,w*.5,c*1.6,d*.5,yaw,3,c*.6)}
  else if(r<1)beam([x,top,z],[x,top+c*rr(6,14),z],c*.14,2,c,1)}; // (nothing sharp on the roofs just under the two places)
 const uvAt=(u,v,d)=>[u*d,v*d,-d];
 // an arched viaduct through a, heading yaw, n bays; r = half bay
 const viaduct=(x,y,z,yaw,n,r,lv,k)=>{gid++;const[X,Z]=ax(yaw);for(let i=0;i<n;i++)for(let j=0;j<lv;j++){const o=(i-(n-1)/2)*2*r,p=add([x,y-r*1.25*(1+2*j),z],X,o);push(A,p,mul(X,r),[0,r*1.25,0],mul(Z,r*.42),3,r*k,0)}
  for(let i=0;i<=n;i++){const p=add([x,0,z],X,(i-n/2)*2*r),h=(y-r*2.5*lv-FLOOR)/2;yb(p[0],FLOOR+h,p[2],r*.2,h,r*.42,yaw,3,r*k)}
  const L=n*r;yb(x,y+r*.10,z,L,r*.10,r*.5,yaw,1,r*.33);for(const s of[-1,1]){const p=add([x,y+r*.42,z],Z,s*r*.46);yb(p[0],p[1],p[2],L,r*.03,r*.03,yaw,2,r*.4,1)}
  for(let i=0;i<=n*2;i++)for(const s of[-1,1]){const p=add(add([x,y+r*.3,z],Z,s*r*.46),X,-L+i*r);yb(p[0],p[1],p[2],r*.025,r*.13,r*.025,yaw,2,r)}};
 // a stair tower: flights folding back on each other between four posts
 const stairs=(x,y,z,yaw,w,fl)=>{gid++;const[X,Z]=ax(yaw),N=11,rise=w*.9;for(let f=0;f<fl;f++)for(let i=0;i<N;i++){const t=(i+.5)/N*2-1,p=add(add([x,y-f*rise-(i+.5)/N*rise,z],X,(f&1?-t:t)*w*.8),Z,(f&1?-1:1)*w*.16);yb(p[0],p[1],p[2],w*.8/N*1.05,rise/N*.55,w*.15,yaw,1,w)}
  for(let f=0;f<fl;f++)for(const e of[-1,1]){const q=(t,h)=>add(add([x,y-f*rise-h*rise-w*.05,z],X,(f&1?-t:t)*w*.8),Z,(f&1?-1:1)*w*.16+e*w*.15);beam(q(-1,0),q(1,1),w*.03,2,w)}
  for(const a of[-1,1])for(const b of[-1,1]){const p=add(add([x,y,z],X,a*w),Z,b*w*.36);beam([p[0],y+w*.5,p[2]],[p[0],FLOOR,p[2]],w*.035,2,w*.3)}
  for(let f=0;f<=fl;f++){const p=add([x,y-f*rise,z],X,(f&1?1:-1)*w*.92);yb(p[0],p[1],p[2],w*.13,w*.03,w*.38,yaw,1,w)}};
 // a gantry: mast, jib, lattice, hanging load
 const gantry=(x,y,z,yaw,L,bot)=>{gid++;const[X]=ax(yaw),w=L*.02;bot=Math.min(bot,FLOOR);beam([x,bot,z],[x,y+L*.16,z],w*1.6,1,w*2.4);const a=add([x,y,z],X,-L*.35),b=add([x,y,z],X,L);beam(a,b,w,1,w*4);const up=[0,L*.07,0],a2=add(add([x,y,z],X,-L*.05),up),b2=add(add([x,y,z],X,L*.8),up);beam(a2,b2,w*.6,2,w*3,1);
  for(let i=0;i<16;i++){const p=add([x,y,z],X,L*(-.05+i*.053)),q=add(add(p,X,L*.0265),up),r=add(p,X,L*.053);beam(p,q,w*.35,2,w*3);beam(q,r,w*.35,2,w*3)}beam([x,y+L*.16,z],b2,w*.25,2,w*4);beam([x,y+L*.16,z],a,w*.25,2,w*4);
  for(const t of[.45,.78]){const p=add([x,y,z],X,L*t),h=L*rr(.12,.5);beam(p,[p[0],y-h,p[2]],w*.2,2,w*6);yb(p[0],y-h-w*2.5,p[2],w*3,w*2.5,w*2.4,yaw,3,w*1.6)}};
 const cable=(a,b,sag,w,n)=>{gid++;for(const q of[a,b])beam([q[0],FLOOR,q[2]],add(q,[0,w*n*3,0]),w*6,1,w*30);for(let j=0;j<n;j++){let p=null;const o=[(R()-.5)*w*9,(j-(n-1)/2)*w*4,(R()-.5)*w*9],sg=sag*(1+j*.07);for(let i=0;i<=14;i++){const t=i/14,q=add(mixv(a,b,t),o);q[1]-=sg*4*t*(1-t);if(p)beam(p,q,w,2,w*14,j%3==0?1:0);p=q}}};
 const cog=(p,nn,r,ph,rate)=>{gid++;const n=nrm(nn),x=nrm(cross([0,1,0],n)),y=cross(n,x),X=add(mul(x,Math.cos(ph)),y,Math.sin(ph)),Y=cross(n,X);push(C,p,mul(X,r),mul(Y,r),mul(n,r*.9),4,rate,rate);C[C.length-1][7]=r*.1;for(const e of[-.2,.2])beam([p[0]+n[0]*r*e,Math.min(FLOOR,p[1]-r*8),p[2]+n[2]*r*e],add(add(p,n,r*e),[0,r*.1,0]),r*.05,1,r*.5);beam(add(p,n,-r*.27),add(p,n,r*.27),r*.045,2,r*.1)};
 // what V sees: a city of towers all of a size, from the near ones to the last range on the horizon, so that everything falls away in scale.
 // Roofs lie below the eye along the middle and climb at the sides, and so the whole street of them leads to the horizon
 const side=u=>Math.max(0,Math.abs(u-.01)-.40),cap=(u,w)=>{let m=9;for(let k=-1.2;k<=1.21;k+=.2){const x=u+k*w;if(UP(x)-LO(x)>.001)m=Math.min(m,LO(x)-.006)}return m};
 const row=(d0,d1,h0,h1,gap_,y0,y1,s0,s1,c)=>{for(let u=-1.32+R()*.05;u<1.32;){const d=rr(d0,d1),w=rr(h0,h1)/d,m=u+w;u+=2*w*rr(1.0,gap_);const x=m*d,z=-d,hd=w*d*rr(.6,1.1);if(!clear(x,z,Math.max(w*d,hd)*1.35))continue;
  const last=d>LAST,S=side(m),t=last?Math.max(UP(m)+.018,rr(.052,.125)+Math.abs(m)*.10*R())+(R()<.10?.045:0):Math.min(cap(m,w),-rr(y0,y1)/d+S*rr(s0,s1));tower(x,z,w*d,hd,t*d,-Math.max(260,d*.95),Math.atan2(-x,d)*.9+rr(-.5,.5)*(last?.5:1),c*rr(.85,1.2),pick([0,0,1,1,2,3]))}};
 row(1900,2100,15,30,1.05,0,0,0,0,6.4);row(1690,1840,12,26,1.12,0,0,0,0,5.8);row(1480,1640,10,22,1.7,0,0,0,0,5.2);
 row(1180,1400,14,26,1.5,42,95,.02,.22,4.6);row(900,1120,13,27,1.7,40,110,.05,.35,3.8);row(660,840,13,26,1.8,40,120,.05,.55,3.0);row(470,610,12,25,1.9,42,130,.10,.80,2.4);row(320,430,11,23,2.1,46,130,.10,1.0,1.9);row(210,290,10,20,2.3,50,120,.2,1.15,1.5);row(130,185,8,15,2.6,48,95,.3,1.2,1.25);row(66,104,5,9,3.4,34,60,.3,1.0,1.05);
 // a few that cross the horizon, or stand up against the two places, for no reason of theirs: [u, distance, half width, top, yaw, cell, style]
 for(const[u,d,w,top,yw,cc,sty]of[[-.186,640,5.5,.105,.5,1.7,1],[-.088,1010,10,-.037,.3,3.2,2],[.166,860,5.5,.075,-.4,2.2,2],[.075,1160,12,-.030,.6,3.6,0],[-.330,520,11,.085,-.5,2,3],[.318,410,8,.125,.4,1.7,1],[.006,1300,10,.034,.2,3.6,1]])tower(u*d,-d,w,w*.9,top*d,-d,Math.atan2(-u,1)*.8+yw,cc,sty);
 viaduct(-70,-44,-190,.5,9,10,2,.16);viaduct(210,-52,-430,-.30,12,17,2,.15);viaduct(-230,-58,-640,.13,16,20,3,.13);viaduct(30,-37,-92,-.7,8,5,2,.18);viaduct(60,-62,-980,-.06,34,21,2,.14);viaduct(-80,-66,-1330,.04,40,24,2,.13);
 stairs(...uvAt(-.80,.30,70),.4,4.5,7);stairs(...uvAt(.72,.30,230),-.5,13,7);stairs(...uvAt(-.20,-.30,130),.8,7,4);stairs(...uvAt(.60,.22,560),.2,26,6);
 gantry(...uvAt(-.66,.30,300),.35,90,-400);gantry(...uvAt(.86,.33,270),2.75,100,-400);gantry(...uvAt(-.30,.050,1050),2.9,120,-900);gantry(...uvAt(.40,.075,820),.25,110,-900);
 for(const[u,v,d,r,q]of[[-.93,-.28,64,8,1],[.78,-.44,85,11,-.7],[-.56,-.50,150,17,.5],[.46,-.66,48,5.5,-1],[1.02,.26,260,30,.4],[-1.0,.30,420,46,-.3],[.56,.13,470,24,.6],[-.47,-.02,560,22,-.5]]){const p=uvAt(u,v,d);cog(p,add(mul(p,-1),[rr(-.5,.5)*d,rr(-.1,.1)*d,0]),r,R()*6,q);cog(add(p,[r*1.55,r*.62,-r*.5]),add(mul(p,-1),[rr(-.4,.4)*d,0,0]),r*.62,R()*6,-q*1.6)}
 // slack lines come down from the high sides toward the horizon
 cable(uvAt(-1.2,.44,75),uvAt(-.52,.17,620),12,.16,5);cable(uvAt(1.25,.62,240),uvAt(.50,.15,900),22,.26,4);cable(uvAt(-.52,.17,620),uvAt(-.29,.075,1240),14,.34,3);cable(uvAt(.50,.15,900),uvAt(.27,.075,1330),12,.36,3);
 // the rest of the city: everything V does not see
 const hidden=(x,z,r)=>z>r*.5+4||Math.abs(x)-r*1.2>-z*1.12;let k=0;
 for(let i=0;i<9000&&k<300;i++){const near=k<150,x=near?rr(-330,480):rr(-1500,1700),z=near?rr(-420,150):rr(-1500,300),r=near?rr(6,20):rr(24,75);if(!hidden(x,z,r*1.5)||!clear(x,z,r*1.4+(near?9:0)))continue;if(near&&path.every(p=>Math.hypot(p[0]-x,p[2]-z)>330))continue;k++;const D=Math.max(30,Math.min(...path.map(p=>Math.hypot(p[0]-x,p[2]-z))));
  tower(x,z,r,r*rr(.7,1.2),near?rr(-.35,.75)*Math.min(D,130):rr(.10,.50)*D*.9,-Math.max(260,D),rr(0,6),near?rr(1.0,1.9):Math.max(3,D*.010),pick([0,0,1,1,2,3]))}
 for(const[x,y,z,w,n,r]of[[190,-22,-60,1.1,12,11],[330,-46,-210,-.6,10,16],[-260,-20,-120,.9,10,14]])viaduct(x,y,z,w,n,r,2,.17);
 for(const[x,y,z,r]of[[120,-14,10,13],[210,20,-90,22],[-120,6,-60,14],[300,-30,-200,40]]){cog([x,y,z],[path[0][0]-x,0,path[0][2]-z],r,1,.6);cog([x+r*1.4,y+r*.8,z-r*.4],[path[0][0]-x,0,path[0][2]-z+60],r*.6,1,-1)}
 const nearer=(a,b)=>Math.hypot(a[0],a[1]*.3,a[2])-Math.hypot(b[0],b[1]*.3,b[2]),pack=L=>new Float32Array(L.sort(nearer).flat());
 // whatever stands in the camera's way over the roofs or down to the floor, or on the plain, was never built
 const way=[],gone=new Set(),all=[B,A,C,Q],mid=inP(CITYF,irisC(-1));for(let b=50.3;b<52.1;b+=.01)way.push(CITYIN(b));for(let y=8;y>FLOOR;y-=2)way.push([DOWN[0],y,DOWN[2]]);
 for(const L of all)for(const r of L)if(!gone.has(r.g)&&(Math.hypot(r[0]-mid[0],r[2]-mid[2])<2330+Math.hypot(r[4],r[6],r[12],r[14])||way.some(q=>hits(r,q,9))))gone.add(r.g);
 const keep=L=>pack(L.filter(r=>!gone.has(r.g)));return[keep(B),keep(A),keep(C),keep(Q)]};
// (beside the first city a few stand further out, so that it does not end in one straight edge)
// ----- what stands round the rest of the plain: far towers and great wheels, seen only as a skyline. Coordinates of the plain, y out of it
const skyline=()=>{const B=[],C=[],put=(L,p,x,y,z,k,c,s,st)=>L.push([...p,k,...x,c,...y,s,...z,st]),dirC=inP(PLAINF,CITYF.o),ac=Math.atan2(dirC[2],dirC[0]);
 for(let i=0;i<330;i++){const a=i/330*TAU+H(i*1.3)*.02,h0=H(i*2.7);let far=2560+h0*h0*2600,da=a-ac,g=900;da-=TAU*Math.floor(da/TAU+.5);if(Math.abs(da)<.42){if(da<.10||i%2)continue;far=4700+h0*1500;g=3600}const x=[-Math.sin(a),0,Math.cos(a)],z=[Math.cos(a),0,Math.sin(a)],w=far*(.012+.026*H(i*3.1)),top=far*(.03+.17*Math.pow(H(i*4.9),2.2)),c=far*.0045,p=[z[0]*far,(top-g)/2,z[2]*far];
  put(B,p,mul(x,w),[0,(top+g)/2,0],mul(z,w*.7),0,c,H(i*5.3),i%4);put(B,[p[0],top+c,p[2]],mul(x,w*1.1),[0,c,0],mul(z,w*.8),1,c*2,H(i*6.1),0);if(i%3==0)put(B,[p[0],top+w,p[2]],mul(x,w*.55),[0,w,0],mul(z,w*.4),0,c,H(i*7.7),i%3)}
 for(let i=0;i<26;i++){const a=(i+.5*H(i*3.3))/26*TAU,far=2480+900*H(i*1.9),r=far*(.035+.075*H(i*2.3)),z=[Math.cos(a),0,Math.sin(a)],x=[-z[2],0,z[0]];let da=a-ac;da-=TAU*Math.floor(da/TAU+.5);if(Math.abs(da)<.42)continue;put(C,[z[0]*far,r*(.25+.7*H(i*4.1)),z[2]*far],mul(x,r),[0,r,0],mul(z,r*.7),4,r*.1,H(i*5.9),i%2?-1:1)}
 return[flat16(B),flat16(C)]};
// ----- what stands on the second plain itself: the town in its hub, and great wheels lying flat over the paving on posts, turning against each other.
// Coordinates of the plain. home: where the last room is; nothing stands near it
const yard=()=>{const B=[],C=[],put=(L,p,x,y,z,k,c,s,st)=>L.push([...p,k,...x,c,...y,s,...z,st]),home=inP(PLAINF,homeC()),bx=(x,z,y0,y1,w,d,a,k,c,s,st=0)=>put(B,[x,(y0+y1)/2,z],[Math.cos(a)*w,0,-Math.sin(a)*w],[0,(y1-y0)/2,0],[Math.sin(a)*d,0,Math.cos(a)*d],k,c,s,st);
 for(let i=0;i<150;i++){const r=590*Math.sqrt((i+.5)/150),a=i*2.39996+H(i)*.3,x=Math.cos(a)*r,z=Math.sin(a)*r,w=26+34*H(i*2.1),h=60+(620-r*.75)*Math.pow(H(i*3.7+2),1.3),t=H(i*5.1)*1.6;bx(x,z,-900,h,w,w*(.7+.5*H(i*1.3)),t,0,9+7*H(i*4.3),H(i*7.9),i%4);bx(x,z,h,h+7,w*1.08,w*1.08,t,1,14,H(i*6.1));if(i%3==0)bx(x,z,h,h+w*1.5,w*.55,w*.5,t,0,8,H(i*8.3),i%3)}
 const set=[];for(let i=0;i<2600&&set.length<64;i++){const big=i<500,r=big?230+190*H(i*1.7):i<1300?120+90*H(i*1.7):60+50*H(i*1.7),q=640+1420*H(i*2.9+1),a=H(i*4.3+3)*TAU,x=Math.cos(a)*q,z=Math.sin(a)*q;if(Math.hypot(x-home[0],z-home[2])<r+300||q+r>2060||q-r<600||set.some(s=>{const d=Math.hypot(s[0]-x,s[1]-z);return d<s[2]+r+4}))continue;set.push([x,z,r])}
 set.forEach(([x,z,r],i)=>{const y=34+r*.16;put(C,[x,y,z],[r,0,0],[0,0,-r],[0,r*.55,0],4,r*.1,H(i*5.9),(i%2?-1:1)*(r>200?.5:1));bx(x,z,-30,y+r*.30,r*.10,r*.10,0,0,7,H(i*3.3),1);bx(x,z,y+r*.30,y+r*.36,r*.14,r*.14,0,1,9,H(i*2.3));
  for(let k=0;k<6;k++){const a=k/6*TAU+i;bx(x+Math.cos(a)*r*.88,z+Math.sin(a)*r*.88,-30,y-4,4+r*.012,4+r*.012,a,2,8,H(i+k))}});
 return[flat16(B),flat16(C)]};
let D=null,G=null;
const init=()=>{D=D||{c:LA_build(),s:skyline(),y:yard()};const[b,a,c,q]=D.c,K=cubeS(),W=LA_wheel();
 G={P:prog('city',LA_VS,LA_FS),H:prog('city haze',HZ_VS,HZ_FS),m:[crowdOf(K,b),crowdOf(LA_arch(),a),crowdOf(W,c),crowdOf(LA_dome(),q)],s:[crowdOf(K,D.s[0]),crowdOf(W,D.s[1])],y:[crowdOf(K,D.y[0]),crowdOf(W,D.y[1])]};const DP=prog('city depth',LA_VS,`in vec3 P;out vec4 o;void main(){o=vec4(1.);}`);
 if(!D.f){const f=D.f=new Uint8Array(LA.FW*LA.FH);for(let j=0;j<LA.FH;j++)for(let i=0;i<LA.FW;i++)f[j*LA.FW+i]=255*FIELD(((i+.5)/LA.FW*2-1)*LA.UR,((j+.5)/LA.FH*2-1)*LA.VR);D.v=voidData(UP,LO)}
 G.f=tex2D(LA.FW,LA.FH,gl.R8,gl.RED,gl.UNSIGNED_BYTE,D.f);G.v=voidTex(D.v);
 // what V can see: one depth picture, taken once
 const w=2500,h=1440;G.z=tex2D(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,{filter:gl.NEAREST});const prev=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,G.z,0);gl.drawBuffers([gl.NONE]);
 gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.CULL_FACE);mPV(frame.PV,[0,0,0,1],LA.VR,LA.UR/LA.VR,5,4000);frame.push();DP.use().v3('E',[0,0,0]).f('rot',0);for(const k of[0,1,3])G.m[k].draw();
 // and what the lightning can reach: another, from where it stands
 const S=2560;G.l=tex2D(S,S,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,{filter:gl.NEAREST});gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,G.l,0);gl.viewport(0,0,S,S);gl.clear(gl.DEPTH_BUFFER_BIT);
 G.le=[-561,561,641];mPV(frame.PV,qLook(nrm(sub([40,-40,-420],G.le)),[0,1,0]),.95,1,900,7000);G.lm=frame.PV.slice();frame.push();DP.v3('E',G.le);for(const k of[0,1,3])G.m[k].draw();
 gl.bindFramebuffer(gl.FRAMEBUFFER,prev);gl.viewport(...vp);gl.deleteFramebuffer(fb);gl.deleteProgram(DP.p)};
// its own light. lv: the song's level, k: the lightning
const light=(lv,k=0)=>{frame.fog.set([.066+.18*k,.011+.137*k,.018+.090*k,.00095]);frame.key.set([-.4472,.5963,.6460,1.15*lv]);frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.12,.042,.052,1]);frame.rim.set([.22,.022,.03,0]);frame.lamp.set([0,0,0,0]);frame.lampC.set([1,.62,.28,7])};
// e: the eye in the city's coordinates (or the plain's, for the skyline); beats: clicks of its wheels so far; k: the lightning; g: how much of the grain is lit
const draw=(m,e,beats,k,g)=>{G.P.use().v2('strike',k,g).tex('field',G.f).tex('voids',G.v).tex('seen',G.z).tex('shade',G.l).m4('LPV',G.lm).v3('LE',G.le).v3('E',e).f('rot',click(beats,.35)*TAU/48);for(const x of m)x.draw()};
const haze=(k,{r,u,b},tn,asp)=>{gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);G.H.use().tex('voids',G.v).f('amt',k).v4('ray0',-b[0],-b[1],-b[2],0).v4('rayx',r[0]*tn*asp,r[1]*tn*asp,r[2]*tn*asp,0).v4('rayy',u[0]*tn,u[1]*tn,u[2]*tn,0);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST)};
// the camera at bar b: position, forward, up
const way=b=>{const c=LA_cam(WAY(b));return{p:c.p,f:[Math.sin(c.yaw)*Math.cos(c.pit),Math.sin(c.pit),-Math.cos(c.yaw)*Math.cos(c.pit)],u:[Math.sin(c.roll),Math.cos(c.roll),0],tn:.56}};
return{init,light,way,OVER,DOWN,FLOOR,haze,bay:LA_arch,city:(e,q,k,g)=>draw(G.m,e,q,k,g),skyline:(e,q)=>draw(G.s,e,q,0,0),yard:(e,q)=>draw(G.y,e,q,0,0)}})();
