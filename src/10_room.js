// ---------- THE ROOM: an ordinary sitting room at night. Light is baked (tools/bake_room.mjs) in separate channels and combined here.
// Units are metres in room space; o.M takes room space to camera-relative space. See AGENTS.md for the world it belongs to.
// room.init() once, after loadAssets(). room.draw({M,...}) with the Frame block already pushed; everything but M may be left out:
//  M room -> camera-relative, may mirror | flat 0..1 slides everything along its line of sight from ROOM_EYE into the page at ROOM_D | crop 0/1 trims to the page (follows flat by itself), or how many times as far
//  stripe wallpaper offset in periods | paper, body 0..1 room, sitter turn to wallpaper | clock seconds | sway metres | lamp gain | day 0..1
//  turn 0..1 one page of the book | bookShut 0..1 | blink 0..1 the picture | chair 0..1 faces the sitter .. faces the wall
//  variant {body, chairCol:[r,g,b], hide:['chair','table','lamp','plant','picture','clock','rug','window','door','book'], tableRight}
const ROOM_EYE=[0,1.36,-.35],ROOM_PITCH=.15,ROOM_D=1.4493;
const ROOM_COM=`
uniform mat4 M;uniform vec3 uEy;uniform float uF,uCrop,uSt,uPa,uBo,uSw,uLa,uDa,uCh,uTR,uW;uniform vec4 uMX;uniform vec3 uLp;
uniform vec3 uCut;uniform vec4 uSe;                              // the crease through the room (32_two): how far a pixel is on this side of it; how far paper reaches in from there, its line, how dark this side is, how far it goes on beyond
const vec3 RE=vec3(0.,1.36,-.35),RF=vec3(0.,-.1494381,-.9887711),RU=vec3(0.,.9887711,-.1494381);
const float RD=1.4493,RP=.45,PP=.1172; // page distance; stripe period on the wall and on the page
`;
// THE KEY EFFECT: every vertex slides along its own line of sight from the sitter's eye toward the page plane, so from that eye the picture never moves.
// At flat=1 every point lies exactly on the page, and what covers what is written straight into clip space as 1/distance from the sitter's eye. On the page
// that is linear, so it interpolates exactly, and times the page's own w it separates the layers equally well from any distance and with any near plane.
// "near" (metres) only settles which of two touching things is printed on top. Varyings are carried times k and divided per pixel, which keeps patterns exact.
const ROOM_V=ROOM_COM+`
vec4 place(vec3 p,float near,out float k){float d=max(dot(p-RE,RF),.12);k=mix(d,RD,uF)/d;vec4 c=PV*M*vec4(RE+(p-RE)*k,1.);c.z-=uF*uF*uF*uW*.006/max(d-near,.1);return c;}
`;
const ROOM_F=ROOM_COM+`
uniform sampler2DArray tx;
const vec3 LC=vec3(1.62,1.21,.72),LB=vec3(1.72,1.12,.68),MO=vec3(.30,.50,.56),DY=vec3(.695,.775,.835),NS=vec3(.10,.16,.20),AM=vec3(.050,.026,.040),DA=vec3(.124,.166,.188);
// where this point falls on the page (tangents from the sitter's eye); also trims the room to the page as it flattens
float side(){return dot(uCut,vec3(gl_FragCoord.xy,1.));}
vec2 page(vec3 P){if(side()<-uSe.w)discard;vec3 v=P-RE;float d=dot(v,RF);vec2 g=vec2(v.x,dot(v,RU))/max(d,.02);if(uCrop<30.&&(d<.02||abs(g.x)>1.104*uCrop||abs(g.y)>.69*uCrop))discard;return g;}
// things turn to wallpaper one after another; the stripes run down them at slightly different speeds
float papered(float ord,float pa,vec2 g,float s){if(uSe.x>0.)pa=max(pa,.42*(1.-side()/uSe.x));float e=ord*.76+.13*(.5-.5*clamp(g.y/.69,-1.,1.))+.09*h1(vec2(floor(s*2.+.4),7.));return smoothstep(e,e+.008,pa);}
// ink() with a chosen softness: shallow gradients and skin get wide steps, so no edge shows the grid the light was baked on
float inkw(float l,float w){float k=l*5.,f=floor(k),q=k-f;w=max(w,max(fwidth(k),.04));return mix(l,mix(l,(f+smoothstep(.5-w,.5+w,q))/5.,.72),amb.w);}
vec3 light(vec4 q,float ao,float soft){q=q*q*uMX;vec3 L=uLa*(LC*q.x+LB*q.y)+mix(MO*1.15,vec3(1.15,1.12,.98),uDa)*q.z+mix(NS,DY*14.5,uDa)*q.w+mix(AM*(.35+.65*ao),DA*(.25+.75*ao),uDa);
 float l=max(dot(L,vec3(.45,.40,.15)),1e-4);L/=1.+.30*l;l/=1.+.30*l;float k=sqrt(l),i=inkw(k,max(soft,.34*uDa));return L*i*i/l;}
// very bright things ease toward cream instead of clipping channel by channel to yellow
vec3 tone(vec3 c){float m=max(c.r,max(c.g,c.b)),t=m>.74?.74+.26*(1.-exp((.74-m)/.26)):m;return mix(c*t/max(m,1e-4),vec3(1.,.90,.70)*t,.80*smoothstep(.80,2.1,m));}
float glow(vec3 P,vec3 N,float g,vec3 at){vec3 V=normalize(uEy-P),H=normalize(V+normalize(at-P));return pow(max(dot(N,H),0.),mix(9.,120.,g*g));}
// by day the low sun comes in between the curtains and lays the window on the back wall, slanting, its bars going soft with distance
float sun(vec3 P){float t=(P.x+3.)/1.1,y=P.y+.36*t,k=pow(smoothstep(1.12,2.45,y),.8),e=.012+.014*t;vec2 w=vec2(P.z+t+4.1,y-1.56),b=smoothstep(vec2(.020-e*.3),vec2(.020+e),abs(w));
 return .50*uDa*smoothstep(-e,e,w.x-max(-.63,mix(-.845,-.315,k)))*smoothstep(-e,e,min(.63,mix(1.1,.585,k))-w.x)*smoothstep(e,-e,abs(w.y)-.63)*b.x*b.y;}
vec4 done(vec3 c,vec3 P){vec3 v=P-RE;float d=max(dot(v,RF),.35);c*=uSe.z;c=mix(c,vec3(.42,.31,.22)*(.35+.65*uSe.z),uSe.y*(1.-smoothstep(.0016,.0034,abs(side()))));return vec4(fogged(tone(c),(M*vec4(RE+v*RD/d,1.)).xyz),1.);}
`;
const ROOM_SHELL_V=ROOM_V+`
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aT;layout(location=3) in vec4 aI;layout(location=4) in vec4 aC;
uniform vec4 uRc[6];uniform vec2 uAt;uniform vec4 uHd; // atlas rectangles; atlas size; rug, window, door hidden
out vec4 vP,vL;out vec3 vC;flat out ivec3 vI;out float vS;
vec2 atl(int s,vec2 t){vec4 r=uRc[s];return(r.xy+.5+clamp(t,0.,1.)*(r.zw-1.))/uAt;}
void main(){int id=int(aI.x+.5),s=id>5?(id==12?1:id==13?2:4):id;vec3 p=aP;float near=id==10?.014:id==11?.010:0.;
 if((id==10||id==11)&&uHd.x>.5)p=vec3(0.,-3.,3.);if(id==12&&uHd.y<.5||id==13&&uHd.z<.5)p=vec3(0.,-3.,3.);
 // wallpaper coordinate, in periods, running round the corners without a seam
 float w=s==0?aP.x:s==1?-aP.z-9.:s==2?aP.z+9.:-13.5-aP.x;vS=w/RP;
 vec2 t=aT,q=t;int m=s;if(uTR>.5){q.x=1.-q.x;m=s==1?2:s==2?1:s;}
 float g=s==0?1.7:s==4?1.3:s==5?-1.7:0.;q.x-=(uTR>.5?-1.:1.)*uSw*g/6.;
 float k;gl_Position=place(p,near,k);vP=vec4(aP*k,k);vL=vec4(atl(s,t),atl(m,q))*k;vC=aC.rgb*aC.rgb*4.*k;vS*=k;vI=ivec3(id,int(aI.y+.5),s);gOrd=aI.z/255.;gGl=aC.a;}
`.replace('out float vS;','out float vS;flat out float gOrd,gGl;');
const ROOM_SHELL_F=ROOM_F+`
in vec4 vP,vL;in vec3 vC;flat in ivec3 vI;in float vS;flat in float gOrd,gGl;uniform sampler2DArray lm;uniform vec4 uHd,uHb;out vec4 o;
// contact shadow of a moulding: strongest at its edge, gone in 5 cm, thrown a little up and away from the lamp
float shd(vec2 p,vec2 h){vec2 d=abs(p)-h;return .75*exp(-max(length(max(d,0.))+min(max(d.x,d.y),0.),0.)*55.);}
float bx(vec2 p,vec2 a,vec2 b){vec2 e=smoothstep(vec2(0.),vec2(.12),min(p-a,b-p));return e.x*e.y;}
void main(){float ik=1./vP.w;vec3 P=vP.xyz*ik;vec4 u=vL*ik;vec2 g=page(P);
 vec4 q=mix(texture(lm,vec3(u.xy,0.)),texture(lm,vec3(u.xy,1.)),uCh);q.xy=mix(texture(lm,vec3(u.zw,0.)).xy,texture(lm,vec3(u.zw,1.)).xy,uCh);vec2 a=texture(lm,vec3(u.xy,2.)).xy;float ao=mix(a.x,a.y,uCh);
 // things taken out of the room take their shadows with them: a second set of light, baked without them, is let in where each one's shadow fell
 if(uTR>.5&&vI.z==4){q.zw=texture(lm,vec3(u.xy,3.)).zw;a=texture(lm,vec3(u.zw,2.)).xy;ao=mix(a.x,a.y,uCh);}
 if(uHb.x+uHb.y+uHb.z+uHb.w+uTR>0.){float X=uTR>.5?-P.x:P.x,e=0.,f=smoothstep(.1,.5,X);
  if(vI.z==0)e=max(uHb.x*f*smoothstep(1.5,1.3,P.y),max(uHb.y*(1.-f)*smoothstep(1.2,1.,P.y),max(uHb.z*bx(P.xy,vec2(-.75,1.25),vec2(.75,2.5)),max(uHb.w,uTR)*bx(vec2(X,P.y),vec2(1.2,1.7),vec2(2.3,2.6)))));
  else if(vI.z==4)e=mix(uHb.y,uHb.x,f);else if(vI.z==(uTR>.5?1:2))e=uHb.x*smoothstep(1.7,1.5,P.y);else if(vI.z==(uTR>.5?2:1))e=uHb.y*smoothstep(1.1,.9,P.y);
  vec4 b=texture(lm,vec3(u.xy,3.));b.xy=texture(lm,vec3(u.zw,3.)).xy;q=mix(q,b,e);ao=mix(ao,texture(lm,vec3(u.xy,2.)).z,e);}
 // the wall that held the window, papered over: lit as if there had never been a curtain. The mirrored room's door wall borrows it, and gets its own thin shadows
 if(vI.z==1&&uHd.y>.5||vI.z==2&&uTR>.5){vec3 w=texture(lm,vec3(vI.z==1?u.xy:u.zw,4.)).xyz;q.xy=w.xy;ao=vI.z==1?w.z:min(ao,w.z);if(vI.z==2){vec2 c=vec2(P.z+4.16,P.y);if(uHd.z<.5)ao*=1.-shd(c-vec2(-.013,1.04),vec2(.56,1.137));ao*=1.-shd(c-vec2(.747,1.183),vec2(.043,.066));q.xy*=sqrt(.35+.65*clamp(ao/max(w.z,.05),0.,1.));}}
 float sp=g.x*RD/PP+uSt,sw=vS*ik+uSt;vec3 c;vec3 N=vec3(0.,1.,0.);float sh=0.;int id=vI.x,s=vI.z;
 if(s<4){sw=mix(sw,sp,smoothstep(.0,.9,uPa));float w=fwidth(sw);c=wallp(sw,w);
  // a tone-on-tone sprig in the broad stripe and hairlines in the cream, only seen close to
  c*=1.-.10*band(sw,.03,.055,w)-.10*band(sw,.395,.42,w)-.05*band(sw,.50,.515,w);c*=.93+.07*texture(tx,vec3(P.xy*1.3+P.zz*1.3,0.)).r;}
 else{vec2 tc=id==10?vec2(abs(P.x)/1.32,abs(P.z+3.05)/1.43):vI.y==1?vec2(P.x/1.4,P.z/2.8):P.xz*.8;vec3 tq=texture(tx,vec3(tc,float(vI.y))).rgb;c=vC*ik*tq;
  if(id==4){sh=gGl*(.5+tq.r);}
  float pa=papered(gOrd,uPa,g,sp);c=mix(c,wallp(sp,fwidth(sp)),pa);sh*=1.-pa;}
 if(s==0&&uDa>0.)q.z=sqrt(q.z*q.z+sun(P)*ao);
 vec3 L=light(q,ao,0.);
 // lamplight leaking under the door
 if(id==4){vec2 e=vec2(3.02-P.x,max(abs(P.z+4.16)-.44,0.));L+=vec3(1.,.55,.22)*.5*exp(-e.x*7.)*exp(-e.y*9.)*(1.-uHd.z);}// another room's light: it does not care about this lamp
 c*=L;
 if(sh>0.){vec3 V=normalize(uEy-P);float f=.04+.55*pow(max(0.,1.-max(V.y,0.)),4.);float A=q.x*q.x*uMX.x;c+=LC*uLa*(glow(P,N,.38,vec3(uLp.x,uLp.y-.09,uLp.z))*.55*smoothstep(.0,.25,A)+f*q.y*q.y*uMX.y*.8)*sh;
  vec3 R=reflect(-V,N);float tz=(-3.-P.x)/min(R.x,-1e-3);vec3 h=P+R*tz;c+=mix(MO*.35,DY*1.6,uDa)*(1.-uHd.y)*f*sh*smoothstep(.12,.0,abs(h.z+4.1)-.62)*smoothstep(.12,.0,abs(h.y-1.56)-.60)*step(R.x,-1e-3);}
 o=done(c,P);}
`;
const ROOM_OBJ_V=ROOM_V+`
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aH;layout(location=3) in vec2 aT;layout(location=4) in vec4 aI;layout(location=5) in vec4 aC;layout(location=6) in vec4 aL;layout(location=7) in float aO;
uniform float uV[32],uHu,uTu,uShu,uBl;uniform vec4 uTip;uniform vec3 uHa,uBO,uCC;uniform mat3 uBB;uniform ivec3 uC0;uniform highp sampler2D cl,ca;
out vec4 vP,vN,vT,vC,vL;flat out ivec3 vI;
const vec4 BK_=vec4(.165,.235,.016,.0045); // book half width, length, thickness, board
float btop(float x){return BK_.z*(1.-exp(-x*85.))+.0095*exp(-(x-.040)*(x-.040)/.001296);}
float bslope(float x){float e=(x-.040)/.036;return 1.36*exp(-x*85.)-.5278*e*exp(-e*e);}
float bh(float x){return mix(btop(x),BK_.z,uShu);}// the paper block's profile; it flattens as the book shuts
vec2 over(vec2 q,float a){q.y-=BK_.z;float c=cos(a),s=sin(a);return vec2(q.x*c-q.y*s,q.x*s+q.y*c+BK_.z);}
// the loose page, spine to fore-edge: its slope at every point goes from the right block's own slope round to the left block's, the fore-edge leading. It lies
// down exactly on the paper at both ends, and a shutting cover pushes it along in front of itself
vec2 leaf(float s,float v,out float th){float tt=clamp(uTu+.13*v*sin(uTu*PI),0.,1.),A=PI*uShu,g0=PI*smoothstep(.16,1.,tt),g1=PI*smoothstep(0.,.80,tt);vec2 o=vec2(0.,BK_.z*uShu),p=mix(over(o,A),o,tt);th=A;
 for(int i=0;i<=12;i++){float x=min(float(i)+.5,12.)/12.*s,a=mix(g0,g1,x/.161);th=A+a*(1.-uShu)+atan(bslope(x)*(1.-uShu))*cos(a);if(i<12)p+=s/12.*vec2(cos(th),sin(th));}
 if(p.x<0.)p.y=max(p.y,bh(-p.x)+.0008);vec2 r=over(p,-A);if(r.x>0.){r.y=max(r.y,bh(r.x)+.0008);p=over(r,A);}return p;}
const vec3 PC=vec3(-.02,1.86,-5.985);const vec2 PW=vec2(.43,.345);
// the two lids that wait behind the picture's mount
vec3 lid(vec2 t,float s){float x=t.x,e=1.-x*x,b=smoothstep(0.,1.,uBl*(1.+.75*x*x));float yc=-.045*e+.012,ye=mix(s*(PW.y+.012),yc-s*.004,b);ye=clamp(ye,-PW.y-.012,PW.y+.012);
 float y=mix(s*(PW.y+.012),ye,t.y),r=y/PW.y;return PC+vec3(x*(PW.x+.002),y,.0065+.075*e*(1.-r*r)*smoothstep(0.,.25,b)+.004*t.y+.002*s);}
void main(){int id=int(aI.x+.5);vec3 p=aP,n=aN,h=aH;vec4 l=aL,col=vec4(aC.rgb*aC.rgb*4.,aC.a);float ao=aO,near=.0;
 if(uV[id]<.5){gl_Position=vec4(0.,0.,-2.,1.);vP=vec4(0.,0.,0.,1.);vN=vT=vC=vL=vP;vI=ivec3(0);return;}
 if(id==20){float a=-uCh*2.8415927,c=cos(a),s=sin(a);vec3 o=vec3(1.42,0.,-4.22);p-=o;p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+o;n=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);h=vec3(h.x*c+h.z*s,h.y,-h.x*s+h.z*c);
  int i=gl_VertexID-uC0.x;float f=clamp(uCh,0.,1.)*4.;int k=min(int(f),3);f-=float(k);ivec2 a0=ivec2(i%256,i/256+k*uC0.y),a1=a0+ivec2(0,uC0.y);l=mix(texelFetch(cl,a0,0),texelFetch(cl,a1,0),f);ao=mix(texelFetch(ca,a0,0).r,texelFetch(ca,a1,0).r,f);if(aI.w<3.5)col.rgb*=uCC;
  // the rug's glow, low from the lamp's side: enough to read the seam, cord and nails on the back once it has turned
  float kd=max(0.,dot(n,vec3(-.62,-.10,.78))*.62+.38);l.y=sqrt(l.y*l.y+mix(.115,.170,clamp(uCh,0.,1.))*kd*kd*mix(.35,1.,ao));}
 else if(id==9){float d=(p.y-.72);p.x+=uSw*.05*d;}
 else if(id==8||id==7&&p.y>.862){float a=uSw/.25,c=cos(a),s=sin(a);vec2 o=vec2(-abs(uLp.x),.862),q=p.xy-o;p.xy=o+vec2(q.x*c+q.y*s,-q.x*s+q.y*c);n.xy=vec2(n.x*c+n.y*s,-n.x*s+n.y*c);h.xy=vec2(h.x*c+h.y*s,-h.x*s+h.y*c);}
 else if(id>=14&&id<=16){float a=id==14?uHa.x:id==15?uHa.y:uHa.z,c=cos(a),s=sin(a);vec2 o=vec2(1.62,2.10),q=p.xy-o;p.xy=o+vec2(q.x*c+q.y*s,-q.x*s+q.y*c);}
 else if(id==11||id==12){float s=id==11?1.:-1.;vec2 t=aT;p=lid(t,s);vec3 px=lid(t+vec2(.02,0.),s)-lid(t-vec2(.02,0.),s),py=(lid(t+vec2(0.,.02),s)-lid(t-vec2(0.,.02),s))*-s;n=cross(px,py);n=length(n)>1e-9?normalize(n):vec3(0.,0.,1.);if(n.z<0.)n=-n;h=n;
  float k=max(0.,dot(n,normalize(vec3(-1.6,.0,2.1))))*1.25;l.xy*=sqrt(.25+k*.75);ao*=.6+.4*t.y;}
 else if(id>=17&&id<=21){vec3 q=(p-uBO)*uBB;vec2 t=aT;
  if(id==19){float th,x=t.x*.161;vec3 r=vec3(x,btop(x),q.z),l0=(vec3(-abs(uLp.x),uLp.yz)-uBO)*uBB;q.xy=leaf(x,t.y-.5,th);vec3 nl=vec3(-sin(th),cos(th),0.),d=l0-q,e=l0-r,ey=(uEy*vec3(uTR>.5?-1.:1.,1.,1.)-uBO)*uBB-q;
   // the side that is seen: lit by the lamp, or by lamplight coming through the paper; everything relative to the light baked at rest
   float w=smoothstep(0.,.12,uTu)*(1.-smoothstep(.9,1.,uTu))+uShu,f=dot(nl,ey)<0.?-1.:1.;f=mix(uTu<.5?1.:-1.,f,smoothstep(0.,.1,w));nl*=f;float a=dot(nl,d)/length(d),b=dot(normalize(vec3(-bslope(x),1.,0.)),e)/length(e);
   l.x*=sqrt(clamp((max(a,-a*.6)+.10)/dot(d,d)/((max(b,0.)+.10)/dot(e,e)),.15,2.2));near=.004;n=normalize(uBB*nl);h=n;}
  else if(q.y>0.)q.y*=mix(1.,BK_.z/max(btop(abs(q.x)),.004),uShu);
  // the page standing up throws its shadow on the paper under it
  if((id==17||id==18)&&n.y>.5){vec3 L=(vec3(-abs(uLp.x),uLp.yz)-uBO)*uBB-q;vec2 S=vec2(0.,.012),T=uTip.xy-S,r=S-q.xy;float D=L.x*T.y-L.y*T.x,la=(r.x*T.y-r.y*T.x)/D,mu=(r.x*L.y-r.y*L.x)/D,z=abs(q.z+la*L.z);l.x*=1.-uTip.z*step(0.,la)*smoothstep(-.02,.05,mu)*smoothstep(1.06,.90,mu)*smoothstep(.135,.10,z);}
  if(id==18){q.xy=over(q.xy,PI*uShu);vec3 nl=n*uBB;vec2 e=over(nl.xy+vec2(0.,BK_.z),PI*uShu)-vec2(0.,BK_.z);n=uBB*vec3(e,nl.z);l=mix(l,vec4(.62,.42,.1,.12),uShu);ao=mix(ao,.8,uShu);}
  if(id==21){float a=(t.x-.5)*PI;vec2 c=vec2(.013*cos(a),BK_.z+(BK_.z+BK_.w)*sin(a));q.xy=mix(q.xy,c,uShu);l=mix(l,vec4(.55,.42,.1,.12),uShu);ao=mix(ao,.8,uShu);}
  p=uBO+uBB*q;}
 vec3 lp=vec3(-abs(uLp.x),uLp.yz),r=p-lp;
 // the little shut book that props the open one: lamplight reaches it once the cover over it has lifted, or when the open book is taken away
 if(aI.w>4.5){float u=max(smoothstep(.12,.5,uShu)*smoothstep(-.06,.09,p.x-uBO.x),1.-uV[17]),q=dot(r,r);l=mix(l,vec4(sqrt(clamp(max(-dot(n,r),0.)/(sqrt(q)*(q+.05))/uMX.x*.9,0.,1.)),max(l.y,.42),l.z,max(l.w,.12)),u);ao=mix(ao,.85,u);}
l.x*=sqrt(clamp(1.+2.*uSw*r.x/max(dot(r,r),.12),.3,1.8));
 float fl=1.;if(uTR>.5&&(id<=4||id>=10&&id<=16||id==22||id==23)){vec3 d=uLp-p;float r2=dot(d,d),r=sqrt(r2),c=dot(n,d)/r,e=-d.y/length(d.xz),v=smoothstep(.48,.62,e)+smoothstep(-.58,-.74,e),E=max(c*.94+.06,0.)/r2*(2.1*v+1.15)*mix(.3,1.,ao);l.x=sqrt(clamp(E/(1.+E/2.6)/uMX.x,0.,1.));l.y=min(l.y,.42);}
 if(uTR>.5&&(id>=6&&id<=9||id>=17&&id<=21||id==24||id==27)){p.x=-p.x;n.x=-n.x;h.x=-h.x;fl=-1.;}
 near+=id==10||id==13?.012:id>=14&&id<=16?.024+.004*float(id-14):(id==11||id==12)?.020:id==25?-.03:(id==22||id==23||id==26)?0.:.006;
 if(uHu>.5){vec3 v=p-RE;float d=dot(v,RF);vec3 e=normalize(v),t=h-e*dot(h,e);t/=max(length(t),.08);p+=t*uHu*.001*d+v*.004;if(id==6||id==20||id==24)p.y=max(p.y,.014);near-=.004+.0015*d;}
 float k;gl_Position=place(p,near,k);vP=vec4(p*k,k);vN=vec4(n*k,ao*k);vT=vec4(aT*k,aI.z/255.,fl);vC=col*k;vL=l*k;vI=ivec3(id,int(aI.y+.5),int(aI.w+.5));}
`;
const ROOM_OBJ_F=ROOM_F+`
in vec4 vP,vN,vT,vC,vL;flat in ivec3 vI;uniform float uHu,uFs,uWn;out vec4 o;
void main(){float ik=1./vP.w;vec3 P=vP.xyz*ik;vec2 g=page(P);int id=vI.x,ly=vI.y,em=vI.z;
 if(uHu>.5){if((gl_FrontFacing?1.:-1.)*uFs*vT.w>0.)discard;o=done(vec3(.016,.007,.011),P);return;}
 vec3 N=normalize(vN.xyz);float ao=clamp(vN.w*ik,0.,1.);vec2 uv=vT.xy*ik;if(id==19){bool a=(gl_FrontFacing?1.:-1.)*uFs*vT.w>0.;uv=vec2(a?.5+.5*uv.x:.5-.5*uv.x,.5-.5*uv.y);}vec4 q=clamp(vL*ik,0.,id==19?2.:1.2),cg=clamp(vC*ik,0.,4.);vec3 c=cg.rgb;float gl=cg.a;bool body=id==22||id==23;
 float sp=g.x*RD/PP+uSt,pa=papered(body?.12:vT.z,body?uBo:uPa,g,sp);
 if(ly==10){// the night beyond the glass, infinitely far away
  vec3 d=normalize(P-uEy);vec2 e=vec2(d.z/max(-d.x,.05)*.55+1.05,d.y*1.5+.42);vec3 t=texture(tx,vec3(e,10.)).rgb;vec3 nt=mix(vec3(.030,.062,.080)+vec3(.05,.095,.105)*t.g+vec3(.74,.70,.56)*t.b,vec3(.010,.013,.017),t.r),dy=mix(vec3(.60,.66,.64)+.18*t.g,vec3(.16,.19,.18),t.r);
  c=mix(nt,dy,uDa);float f=pow(max(0.,1.-abs(d.x)),3.);c+=LB*uLa*f*.05;o=done(mix(c,wallp(sp,fwidth(sp))*(.24+.5*uDa),pa),P);return;}
 vec3 t=texture(tx,vec3(uv,float(ly))).rgb;c*=t;
 vec3 W=wallp(sp,fwidth(sp));if(pa>.5)gl=0.;c=mix(c,W,pa);
 if(id==23&&ly==0){// skin: light from the pool on the ceiling models the backs of the hands, the lamp itself runs along the near side of every finger
  float s=sign(uLp.x),a=dot(N,normalize(vec3(.7*s,2.9,-2.6)-P)),b=dot(N,normalize(uLp-P));q.y=sqrt(q.y*q.y+ao*.24*smoothstep(.30,1.,a));q.x=sqrt(q.x*q.x+mix(.4,1.,ao)*.085*smoothstep(.12,.70,b));}
 else if(body){float w=max(0.,dot(N,normalize(uLp+vec3(0.,.5,0.)-P))*.75+.25);q.y=sqrt(q.y*q.y+.17*w*w*ao/uMX.y);}
 if(uDa>0.&&P.z<-5.9)q.z=sqrt(q.z*q.z+sun(P)*ao*max(N.z,.3));
 vec3 L=light(q,ao,id==23?.30:0.);if(em>3)em=0;
 if(em==1){float v=clamp((P.y-.965)/.24,0.,1.);L+=vec3(1.12,1.04,.94)*uLa*mix(1.,.86,pa)*(.78+.4*exp(-(v-.6)*(v-.6)/.1296))*(.90+.10*max(dot(N,normalize(uEy-P)),0.));}
 else if(em==2)L+=vec3(1.25,1.2,1.1)*uLa;else if(em==3)L+=vec3(1.3,1.1,.8)*uLa;
 if(id==26)L=vec3(1.05-.5*uDa)*(1.-.75*pa);
 c*=L;
 vec3 V=normalize(uEy-P);float fr=pow(max(0.,1.-max(dot(N,V),0.)),3.),A=smoothstep(0.,.10,q.x*q.x*uMX.x);
 if(em==0){vec3 lp=uLp;c+=LC*uLa*A*glow(P,N,gl,lp)*gl*gl*.8;c+=mix(MO*.5,DY*2.,uDa)*uWn*glow(P,N,gl,vec3(-3.,1.6,-4.1))*gl*gl*(.10+q.w)*(id==2?.15:1.);
  float cloth=(ly==7||ly==8||ly==9)?1.:.25;c+=(LC*uLa*(q.x*q.x*uMX.x*.55+q.y*q.y*uMX.y)+MO*q.w*.3)*fr*cloth*(1.-pa)*.20*(.3+c/(max(c.r,max(c.g,c.b))+.02));}
 o=done(c,P);}
`;
// ---------- the printed surfaces, drawn once with canvas 2D into a texture array
const roomArt=()=>{const S=1024,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d',{willReadFrequently:true}),LAY=[];let sd=1;const R=()=>H(sd++*.731),rr=(a,b)=>a+(b-a)*R();
 const col=(r,q,b,a=1)=>`rgba(${r*255|0},${q*255|0},${b*255|0},${a})`,fill=(c,x=0,y=0,w=S,h=S)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const grain=(amt,sx=1,sy=1)=>{const d=g.getImageData(0,0,S,S),a=d.data;let s=12345;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const xx=(x/sx|0),yy=(y/sy|0);s=Math.imul(xx*374761393+yy*668265263^0x5bd1e995,1274126177);s^=s>>>15;const n=((s>>>8&255)/255-.5)*amt*255,i=(y*S+x)*4;a[i]+=n;a[i+1]+=n;a[i+2]+=n}g.putImageData(d,0,0)};
 const line=(c,w,pts)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()};
 // wood grain: long wavering strokes down v, wrapped at the edges
 const wood=(x0,w,y0,h,dark,n)=>{g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();const kx=rr(.2,.8)*w,ky=y0+rr(.1,.9)*h,ph=rr(0,6);for(let i=0;i<n;i++){const u=x0+w*i/n+rr(-2,2),p=[];for(let y=-20;y<=h+20;y+=14){const d=(y0+y-ky)/70,b=(u-x0-kx);p.push([u+Math.sign(b||1)*9*Math.exp(-d*d-b*b/900)+3.2*Math.sin(y*.006+ph+i*.13)+1.2*Math.sin(y*.021+i),y0+y])}line(`rgba(${dark},${rr(.05,.32)})`,rr(.7,2.6),p)}g.restore()};
 const put=()=>{LAY.push(g.getImageData(0,0,S,S).data.slice())};// kept as bytes so nothing depends on premultiplied canvases
 fill('#f3f1ec');grain(.10);grain(.06,4,4);put();                                         // 0 plain
 {const n=9,w=S/n;fill('#000');for(let i=0;i<n;i++){let y=-rr(0,S);const cuts=[rr(.05,.45)*S,rr(.55,.95)*S];const seg=[[cuts[0],cuts[1]-cuts[0]],[cuts[1],S-cuts[1]+cuts[0]]];for(const[a,h]of seg)for(const o of[0,-S]){const q=H(i*7+a*.01);sd=i*97+(a|0);const b=.74+.5*q;fill(col(.30*b,.128*b+.012*q,.062*b),i*w,a+o,w,h);wood(i*w,w,a+o,h,'28,8,4',26);fill('rgba(8,2,2,.9)',i*w,a+o,w,3)}fill('rgba(8,2,2,.92)',i*w-1.5,0,3.4,S);fill('rgba(255,190,120,.10)',i*w+2,0,2,S)}fill('rgba(8,2,2,.92)',S-1.5,0,2,S);grain(.035)}put(); // 1 floor
 {const mx=S/1.32,my=S/1.43,rect=(d,c)=>{fill(c,0,0,(1.32-d)*mx,(1.43-d)*my)};const OXc=col(.33,.040,.062),CRm=col(.72,.62,.44),GOl=col(.43,.245,.078),TEa=col(.035,.20,.195),DK=col(.13,.02,.03);
  const orn=(d,step,f)=>{const X=1.32-d,Y=1.43-d,n=Math.round(X/step),m=Math.round(Y/step);for(let i=0;i<=n;i++)f((i*X/n)*mx,Y*my,0);for(let i=0;i<m;i++)f(X*mx,(i*Y/m)*my,1)};
  rect(0,DK);rect(.012,OXc);rect(.075,CRm);orn(.123,.074,(x,y)=>{g.fillStyle=OXc;g.beginPath();g.moveTo(x-.024*mx,y);g.lineTo(x,y-.026*my);g.lineTo(x+.024*mx,y);g.lineTo(x,y+.026*my);g.fill();g.fillStyle=CRm;g.beginPath();g.ellipse(x,y,.007*mx,.007*my,0,0,TAU);g.fill()});
  let d=.172;for(const[w,c]of[[.030,OXc],[.012,GOl],[.030,TEa],[.105,GOl],[.028,TEa],[.013,CRm],[.028,OXc],[.095,GOl],[.026,TEa],[.10,GOl],[.026,TEa],[.012,CRm],[.026,OXc],[.10,GOl],[.026,TEa],[.105,GOl],[.026,OXc],[.050,CRm],[.026,TEa],[.09,GOl],[.024,TEa]]){rect(d,c);if(c==GOl&&w>.08)orn(d+w/2,.066,(x,y)=>{g.fillStyle='rgba(60,18,8,.40)';g.beginPath();g.ellipse(x,y,.009*mx,.009*my,0,0,TAU);g.fill()});d+=w}rect(d,OXc);
  for(let i=2;i<S;i+=4){fill('rgba(0,0,0,.13)',0,i,S,1.6);if(i%8==0)fill('rgba(255,220,170,.035)',i,0,3,S)}grain(.09,2,3)}put();                                    // 2 rug (one quarter, mirrored)
 {fill(col(.70,.60,.42));const v=g.createRadialGradient(S/2,S/2,S*.2,S/2,S/2,S*.62);v.addColorStop(0,'rgba(255,236,190,.16)');v.addColorStop(1,'rgba(70,34,14,.42)');fill(v);for(let i=0;i<60;i++){g.fillStyle=`rgba(110,58,24,${rr(.03,.13)})`;g.beginPath();g.arc(rr(0,S),rr(0,S),rr(2,13),0,TAU);g.fill()}
  const c=S/2,cy=S*.485;g.lineCap='round';// a pressed wheel-flower: 26 thin petals round a dark hub, on a stem with two leaves
  line(col(.13,.10,.05),7,[[c,cy+250],[c+3,cy+320],[c-6,cy+400],[c-4,cy+460]]);for(const s of[-1,1]){g.fillStyle=col(.15,.16,.09);g.beginPath();g.moveTo(c-3,cy+390);g.quadraticCurveTo(c+s*70,cy+330,c+s*150,cy+352);g.quadraticCurveTo(c+s*80,cy+392,c-3,cy+390);g.fill()}
  const N=26;for(let i=0;i<N;i++){const a=i/N*TAU+.06;g.save();g.translate(c,cy);g.rotate(a+(H(i*3.1)-.5)*.035);const L=276+14*(H(i*1.7)-.5),w=17+3*H(i);g.beginPath();g.moveTo(-5,-86);g.quadraticCurveTo(-w-3,-L*.72,-w*.55,-L+8);g.quadraticCurveTo(0,-L-7,w*.55,-L+8);g.quadraticCurveTo(w+3,-L*.72,5,-86);g.closePath();const q=g.createLinearGradient(0,-86,0,-L);const e=.85+.3*H(i*5.3);q.addColorStop(0,col(.16*e,.03,.035));q.addColorStop(.45,col(.36*e,.07,.065));q.addColorStop(1,col(.47*e,.17*e,.11));g.fillStyle=q;g.fill();g.strokeStyle='rgba(30,8,8,.85)';g.lineWidth=2.6;g.stroke();for(const o of[-.5,0,.5])line('rgba(24,6,8,.55)',1.7,[[o*6,-100],[o*w*1.1,-L*.7],[o*w*.6,-L+18]]);g.restore()}
  g.fillStyle=col(.045,.022,.024);g.beginPath();g.arc(c,cy,84,0,TAU);g.fill();for(let i=0;i<78;i++){const a=i/78*TAU;line(i%3?'rgba(120,64,28,.5)':'rgba(160,96,40,.65)',3,[[c+Math.cos(a)*68,cy+Math.sin(a)*68],[c+Math.cos(a)*80,cy+Math.sin(a)*80]])}for(let i=0;i<150;i++){const a=i*2.39996,r=4.9*Math.sqrt(i);g.fillStyle=`rgba(96,46,24,${.20+.2*H(i)})`;g.beginPath();g.arc(c+Math.cos(a)*r,cy+Math.sin(a)*r,1.9,0,TAU);g.fill()}
  g.fillStyle=col(.86,.78,.60,.95);g.beginPath();g.ellipse(c-27,cy-30,12,8.5,-.7,0,TAU);g.fill();grain(.045);grain(.03,4,4)}put();                                       // 3 the print
 {fill(col(.80,.71,.53));const v=g.createRadialGradient(S/2,S/2,S*.25,S/2,S/2,S*.5);v.addColorStop(0,'rgba(255,245,215,.14)');v.addColorStop(1,'rgba(70,30,10,.45)');fill(v);g.strokeStyle=col(.10,.04,.04);g.lineWidth=5;g.beginPath();g.arc(S/2,S/2,S*.455,0,TAU);g.stroke();g.lineWidth=3;g.beginPath();g.arc(S/2,S/2,S*.425,0,TAU);g.stroke();
  for(let i=0;i<60;i++){const a=i/60*TAU,b=i%5==0,r0=S*(b?.335:.425),r1=S*(b?.42:.455);line(col(.10,.04,.04),b?(i%15?20:30):5,[[S/2+Math.cos(a)*r0,S/2+Math.sin(a)*r0],[S/2+Math.cos(a)*r1,S/2+Math.sin(a)*r1]])}g.strokeStyle='rgba(90,30,20,.6)';g.lineWidth=3;g.beginPath();g.arc(S/2,S/2,S*.16,0,TAU);g.stroke();grain(.04)}put(); // 4 clock
 {const Q=S/2;fill(col(.86,.78,.60));// four pages: the left block, the right block, and below them the back and the front of the loose page
  const text=(x0,y0,r,skip,sd)=>{const n=21;for(let i=0;i<n;i++){const y=y0+52+i*20;if(skip&&i>=skip[0]&&i<skip[1])continue;const ind=H(sd+i*7.3)<.16?30:0,end=H(sd+i*7.3+7.3)<.16?.35+.4*H(sd+i):1;let x=x0+44+ind;const xe=x0+44+(Q-88)*end;while(x<xe-14){const w=Math.min(10+38*H(sd+x*.37+i),xe-x);fill('rgba(38,18,16,.80)',x,y,w,8);x+=w+8}}fill(`rgba(38,18,16,.7)`,x0+Q/2-12,y0+Q-34,24,6)};
  text(0,0,0,[4,14],3);text(Q,0,1,null,11);text(0,Q,0,[0,7],23);text(Q,Q,1,[11,18],31);
  // plates: a tall striped somebody at a window; a row of leaves; a small wheel
  fill('rgba(34,10,14,.90)',96,130,320,200);for(let i=0;i<17;i++)fill('rgba(214,188,136,.88)',102+i*18.6,136,8.5,188);g.fillStyle='rgba(24,7,10,1)';g.beginPath();g.moveTo(222,330);g.quadraticCurveTo(226,214,250,204);g.lineTo(262,204);g.quadraticCurveTo(286,214,290,330);g.fill();g.beginPath();g.ellipse(256,184,13,22,0,0,TAU);g.fill();
  for(let i=0;i<5;i++){g.fillStyle='rgba(44,14,14,.85)';g.beginPath();g.ellipse(100+i*78,Q+116,18,56,.35*(i-2),0,TAU);g.fill();line('rgba(214,188,136,.8)',3,[[100+i*78-Math.sin(.35*(i-2))*-46,Q+116-46],[100+i*78+Math.sin(.35*(i-2))*-46,Q+116+46]])}
  for(let i=0;i<18;i++){const a=i/18*TAU;line('rgba(44,14,14,.9)',6,[[Q+Q/2+Math.cos(a)*18,Q+342+Math.sin(a)*13],[Q+Q/2+Math.cos(a)*72,Q+342+Math.sin(a)*52]])}
  for(const y of[0,Q])fill('rgba(140,20,26,.85)',S-30,y,5,Q);
  // the paper darkens into the gutter and yellows at its edges
  for(const[x,y,p]of[[0,0,0],[Q,0,1],[0,Q,0],[Q,Q,1]]){const v=g.createLinearGradient(x,0,x+Q,0);v.addColorStop(p?0:1,'rgba(60,25,10,.55)');v.addColorStop(p?.2:.8,'rgba(60,25,10,0)');v.addColorStop(p?1:0,'rgba(96,48,14,.16)');fill(v,x,y,Q,Q)}grain(.05)}put(); // 5 book
 fill('#d8d4d0');wood(0,S,0,S,'40,14,8',170);wood(0,S,0,S,'20,6,4',60);grain(.05,1,5);put();       // 6 furniture wood, light/dark only
 fill('#dcdcdc');for(let i=0;i<S;i+=8){fill('rgba(0,0,0,.10)',0,i,S,3);fill('rgba(0,0,0,.07)',i,0,3,S)}grain(.16,2,2);grain(.12,8,8);grain(.10,32,32);put();   // 7 cloth
 {fill('#6b6b74');for(let i=-S;i<S;i+=8)line('rgba(0,0,10,.26)',2.2,[[i,0],[i+S,S]]);const px=S/26;for(let i=0;i<26;i++)for(let y=0;y<S;y+=8)fill('rgba(255,240,205,.92)',(i+.5)*px-1.3,y,2.7,5.4);
  // folds painted the way an engraver would: a tapering dark stroke with a lit edge. u=.5 is the top of the thigh, v runs hip to knee in metres
  const fold=(u,v,du,dv,b,w)=>{for(const[o,c]of[[1.25,'rgba(190,190,215,.20)'],[0,'rgba(0,0,6,.62)']]){g.fillStyle=c;const x=u*S,y=v*S+o*w*.9,X=(u+du)*S,Y=(v+dv)*S+o*w*.3,mx=(x+X)/2,my=(y+Y)/2+b*S;g.beginPath();g.moveTo(x,y-w*.5);g.quadraticCurveTo(mx,my-w,X,Y);g.quadraticCurveTo(mx,my+w,x,y+w*.5);g.fill()}};
  for(const[u,v,du,dv,b,w]of[[.30,.98,.17,-.05,.03,15],[.28,.91,.20,-.07,.035,20],[.31,.82,.15,-.03,.03,13],[.29,.70,.21,-.12,.03,19],[.33,.60,.12,-.09,.02,12],[.70,.95,-.16,-.07,.03,17],[.72,.86,-.21,-.05,.035,21],[.69,.76,-.14,-.09,.02,13],[.71,.64,-.20,-.10,.03,17],[.42,.50,.14,-.14,.02,18],[.60,.44,-.15,-.10,.02,18],[.38,.36,.18,-.08,.03,22],[.36,.22,.2,-.06,.03,22],[.64,.28,-.2,-.05,.03,22]])fold(u,v,du,dv,b,w);
  fill('rgba(0,0,6,.38)',S*.5+2,0,5,S);fill('rgba(200,200,225,.22)',S*.5-4,0,5,S);grain(.08,2,2)}put(); // 8 trousers: pinstripe, folds, a pressed crease
 fill('#cdc9c9');for(let i=0;i<S;i+=32){fill('rgba(0,0,0,.34)',i,0,7,S);for(let y=0;y<S;y+=14)line('rgba(0,0,0,.20)',2.4,[[i+9,y],[i+19,y+8],[i+30,y]])}grain(.08,2,2);put(); // 9 ribbed knit
 {fill('#000');const G=(r,q,b,a)=>`rgba(${r},${q},${b},${a})`;for(let i=0;i<26;i++){const y=rr(.04,.62)*S;const v=g.createLinearGradient(0,y-30,0,y+34);v.addColorStop(0,G(0,150,0,0));v.addColorStop(.75,G(0,190,0,rr(.12,.42)));v.addColorStop(1,G(0,160,0,0));fill(v,0,y-30,S,64)}
  g.globalCompositeOperation='lighter';g.fillStyle=G(0,60,255,1);g.beginPath();g.arc(S*.91,S*.15,30,0,TAU);g.fill();g.globalCompositeOperation='source-over';
  const tree=(x,y,a,l,w)=>{const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;line('rgb(255,0,0)',w,[[x,y],[X,Y]]);if(w>.9)for(const s of[-1,1])if(R()<.94)tree(X,Y,a+s*rr(.18,.62),l*rr(.66,.86),w*.66)};for(const x of[.10,.38,.84])tree(S*x,S*.98,-Math.PI/2+rr(-.08,.08),rr(120,170),22);g.fillStyle='rgb(255,0,0)';g.beginPath();g.moveTo(0,S);for(let x=0;x<=S;x+=16)g.lineTo(x,S*(.83+.03*Math.sin(x*.012)+.012*Math.sin(x*.05)));g.lineTo(S,S);g.fill()}put(); // 10 outside: r silhouettes, g cloud, b moon
 {fill('#c9c9b4');g.lineCap='butt';for(let i=0;i<26;i++)for(const s of[-1,1])line('rgba(0,20,0,.34)',5,[[S/2,i*42],[S/2+s*S*.3,i*42+90],[S/2+s*S*.5,i*42+210]]);const v=g.createLinearGradient(0,0,S,0);v.addColorStop(0,'rgba(0,0,0,.75)');v.addColorStop(.10,'rgba(0,0,0,.05)');v.addColorStop(.5,'rgba(255,255,200,.10)');v.addColorStop(.90,'rgba(0,0,0,.18)');v.addColorStop(1,'rgba(0,0,0,.75)');fill(v);fill('#fffbe0',S/2-16,0,32,S);fill('rgba(0,0,0,.5)',S/2+16,0,14,S);grain(.06)}put(); // 11 leaf
 {fill(col(.97,.93,.88));for(let i=0;i<=26;i++){const x=i/26*S,k=i/26;line('rgba(70,24,16,.42)',3.2,[[x,0],[x+k*8,S*.30]]);line('rgba(60,18,14,.70)',i%2?3.4:5,[[x+k*4,S*(.66+.12*k*k+(i%2?.10:0))],[x+k*16,S]])}const v=g.createLinearGradient(0,0,0,S);v.addColorStop(0,'rgba(50,16,8,.30)');v.addColorStop(.30,'rgba(50,16,8,.05)');v.addColorStop(.37,'rgba(40,10,8,.55)');v.addColorStop(.42,'rgba(255,240,210,.18)');v.addColorStop(.72,'rgba(255,240,210,.05)');v.addColorStop(1,'rgba(50,14,8,.50)');fill(v);
  for(const[y,w,q]of[[.355,11,.85],[.43,5,.45],[.255,4,.35]])line(`rgba(44,12,10,${q})`,w,[[0,S*y],[S*.5,S*(y+.01)],[S,S*(y+.05)]]);fill('rgba(18,4,6,1)',0,S*.95,S,S*.05);grain(.05)}put();       // 12 lid
 const t=gl.createTexture(),M=LAY.length;gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,11,gl.RGBA8,S,S,M);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);const flip=new Uint8Array(S*S*4);
 LAY.forEach((a,i)=>{for(let y=0;y<S;y++)flip.set(a.subarray(y*S*4,(y+1)*S*4),(S-1-y)*S*4);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,S,S,1,gl.RGBA,gl.UNSIGNED_BYTE,i==2||i==12||i==8?a:flip)});gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
 gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);
 const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D_ARRAY,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t};
// ---------- unpacking (mirrors put() in tools/bake_room.mjs)
const roomUnpack=buf=>{const n=new DataView(buf).getUint32(0,true),B=new Uint8Array(buf),h=JSON.parse(new TextDecoder().decode(B.subarray(4,4+n))),S={};let o=4+n;
 for(const{name,n:c,comp,kind}of h.sec){if(kind=='u16'){const a=new Uint16Array(c),m=c/comp;for(let i=0;i<c;i++){const r=(i/comp|0)+(i%comp)*m,z=B[o+r]|B[o+c+r]<<8,d=z&1?-((z+1)>>1):z>>1;a[i]=(i>=comp?a[i-comp]:0)+d}S[name]=a;o+=c*2}
  else if(kind=='img'){const[w,ch]=comp,a=new Uint8Array(c),row=w*ch,px=c/ch;for(let i=0;i<c;i++){const x=(i/ch|0)%w,y=i/row|0,l=x?a[i-ch]:0,u=y?a[i-row]:0,ul=x&&y?a[i-row-ch]:0,p=x?(y?cl(l+u-ul,Math.min(l,u),Math.max(l,u)):l):u;a[i]=p+B[o+(i/ch|0)+(i%ch)*px]}S[name]=a;o+=c}
  else{const a=new Uint8Array(c),m=c/comp;for(let i=0;i<c;i++)a[i]=(i>=comp?a[i-comp]:0)+B[o+(i/comp|0)+(i%comp)*m];S[name]=a;o+=c}}return{h,S}};
// where the turning page's free edge is, in the book's own frame (the same sum as leaf() in ROOM_OBJ_V), and how strong its shadow is
const roomTip=(o,tt,sh)=>{const g0=Math.PI*ss(.16,1,tt),g1=Math.PI*ss(0,.8,tt);let x=0,y=.004;for(let i=0;i<12;i++){const a=mix(g0,g1,(i+.5)/12),t=Math.PI*sh+a*(1-sh);x+=.161/12*Math.cos(t);y+=.161/12*Math.sin(t)}o[0]=x;o[1]=y;o[2]=.42*ss(.04,.2,tt)*(1-ss(.8,.97,tt))*(1-ss(0,.3,sh));o[3]=0};
const room=(()=>{let P,Q,shell,obj,hull,art,lm,cl_,ca_,hd,rows,sorted=false;let wn=1;const V=new Float32Array(32),TIP=[0,0,0,0],RC=new Float32Array(24),BB=new Float32Array(9),ey=[0,0,0],CC=[.085,.43,.41],hide4=[0,0,0],hb=[0,0,0,0],LP=[0,0,0],NOCUT=[0,0,9],NOSEAM=[0,0,1,0];
 const SETS={chair:[20],table:[6,24],lamp:[7,8],plant:[9],picture:[10,11,12],clock:[13,14,15,16],window:[2,3,25],door:[4,26],book:[17,18,19,21],rug:[]};
 const api={count:0,calls:3,
  init(){const{h,S}=roomUnpack(ASSET.room);hd=h;
   const pos=a=>{const o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=h.BB[i%3]+a[i]/65535*h.BS[i%3];return o};
   const oct=a=>{const o=new Float32Array(a.length/2*3);for(let i=0;i<a.length/2;i++){let x=a[i*2]/127-1,y=a[i*2+1]/127-1,z=1-Math.abs(x)-Math.abs(y);if(z<0){const u=(1-Math.abs(y))*(x<0?-1:1),v=(1-Math.abs(x))*(y<0?-1:1);x=u;y=v}const l=Math.hypot(x,y,z);o[i*3]=x/l;o[i*3+1]=y/l;o[i*3+2]=z/l}return o};
   const uv=a=>{const o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=a[i]/4000-8;return o},UB=gl.UNSIGNED_BYTE;
   shell=mesh({attrs:[{data:pos(S.sP),size:3},{data:oct(S.sN),size:3},{data:uv(S.sT),size:2},{data:S.sI,size:4,type:UB},{data:S.sC,size:4,type:UB,norm:true}],idx:S.sX});
   const oP=pos(S.oP),oN=oct(S.oN),oH=new Float32Array(oN.length),by=new Map;// outline normals: the mean of all distinct normals meeting at a point
   for(let i=0;i<oP.length/3;i++){const k=S.oI[i*4]+','+S.oP[i*3]+','+S.oP[i*3+1]+','+S.oP[i*3+2];let a=by.get(k);if(!a)by.set(k,a=[]);a.push(i)}
   for(const a of by.values()){let x=0,y=0,z=0;for(let q=0;q<a.length;q++){const i=a[q]*3;let dup=false;for(let e=0;e<q;e++){const j=a[e]*3;if(oN[i]*oN[j]+oN[i+1]*oN[j+1]+oN[i+2]*oN[j+2]>.97){dup=true;break}}if(!dup){x+=oN[i];y+=oN[i+1];z+=oN[i+2]}}const l=Math.hypot(x,y,z)||1;for(const i of a){oH[i*3]=x/l;oH[i*3+1]=y/l;oH[i*3+2]=z/l}}
   const at=[{data:oP,size:3},{data:oN,size:3},{data:oH,size:3},{data:uv(S.oT),size:2},{data:S.oI,size:4,type:UB},{data:S.oC,size:4,type:UB,norm:true},{data:S.oL,size:4,type:UB,norm:true},{data:S.oA,size:1,type:UB,norm:true}];
   obj=mesh({attrs:at,idx:S.oX});hull=mesh({attrs:at,idx:S.oY});api.count=(S.sX.length+S.oX.length+S.oY.length)/3;
   // light atlas: chair facing the viewer, chair facing the wall, ambient occlusion of all, room with its movable things gone, window wall without its window
   const{AW,AH}=h,n=AW*AH,m1=new Uint8Array(n*4),ao=new Uint8Array(n*4);for(let i=0;i<n*4;i++)m1[i]=S.m0[i]+S.m1[i];for(let i=0;i<n;i++){ao[i*4]=S.a0[i];ao[i*4+1]=S.a0[i]+S.a1[i]}
   const m2=new Uint8Array(n*4),hw=AW/2;for(const[X0,Y0,w,hh]of h.rect){const W=w+1>>1,Q=hh+1>>1,X=X0+1>>1,Y=Y0+1>>1;for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const fx=x/(w-1)*(W-1),fy=y/(hh-1)*(Q-1),x0=Math.min(W-2,fx|0),y0=Math.min(Q-2,fy|0),a=fx-x0,b=fy-y0,i=(Y+y0)*hw+X+x0,j=((Y0+y)*AW+X0+x)*4;for(let c=0;c<5;c++){const g=k=>c<4?S.m2[k*4+c]:S.a2[k],v=mix(mix(g(i),g(i+1),a),mix(g(i+hw),g(i+hw+1),a),b);if(c<4)m2[j+c]=v+.5;else ao[j+2]=v+.5}}}
   lm=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,lm);const m3=new Uint8Array(n*4);{const[X,Y,w,hh]=h.rect[1];for(let y=0;y<hh;y++)for(let x=0;x<w;x++)for(let c=0;c<3;c++)m3[((Y+y)*AW+X+x)*4+c]=S.m3[(y*w+x)*3+c]}
   gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,AW,AH,5,0,gl.RGBA,UB,null);[S.m0,m1,ao,m2,m3].forEach((a,i)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,AW,AH,1,gl.RGBA,UB,a));for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,v);
   // the chair's light at five angles, fetched by vertex number
   const nc=h.nC;rows=Math.ceil(nc/256);const L=new Uint8Array(256*rows*5*4),A=new Uint8Array(256*rows*5);for(let k=0;k<5;k++)for(let i=0;i<nc;i++){const o=k*rows*256+i;for(let c=0;c<4;c++)L[o*4+c]=k?S.cL[((k-1)*nc+i)*4+c]:S.oL[(h.c0+i)*4+c];A[o]=k?S.cA[(k-1)*nc+i]:S.oA[h.c0+i]}
   cl_=tex2D(256,rows*5,gl.RGBA8,gl.RGBA,UB,L,{filter:gl.NEAREST});ca_=tex2D(256,rows*5,gl.R8,gl.RED,UB,A,{filter:gl.NEAREST});
   art=roomArt();h.rect.forEach((r,i)=>RC.set(r,i*4));const f=h.bookF;BB.set([...f.X,...f.Y,...f.Z]);
   P=prog('room.shell',ROOM_SHELL_V,ROOM_SHELL_F);Q=prog('room.obj',ROOM_OBJ_V,ROOM_OBJ_F)},
  draw(o){const M=o.M,f=cl(o.flat||0),v=o.variant||0,hid=v.hide||0,sw=o.sway||0;
   // the viewer's eye in room space: inverse of M applied to the origin; its determinant says whether the room is mirrored
   const a=M[0],b=M[4],c=M[8],d=M[1],e=M[5],g=M[9],h=M[2],i=M[6],j=M[10],x=-M[12],y=-M[13],z=-M[14],A=e*j-g*i,B=c*i-b*j,C=b*g-c*e,D=a*A+d*B+h*C,k=ss(0,.3,f);
   const E0=(A*x+B*y+C*z)/D,E1=((g*h-d*j)*x+(a*j-c*h)*y+(c*d-a*g)*z)/D,E2=((d*i-e*h)*x+(b*h-a*i)*y+(a*e-b*d)*z)/D;ey[0]=mix(E0,0,k);ey[1]=mix(E1,1.36,k);ey[2]=mix(E2,-.35,k);
   V.fill(1);if(hid)for(const n of hid)if(SETS[n])for(const p of SETS[n])V[p]=0;if(v.body===false)V[22]=V[23]=0;wn=hid&&hid.includes('window')?0:1;hide4[0]=hid&&hid.includes('rug')?1:0;hide4[1]=hid&&hid.includes('window')?1:0;hide4[2]=hid&&hid.includes('door')?1:0;hb[0]=hid&&hid.includes('chair')?1:0;hb[1]=hid&&hid.includes('table')?1:0;hb[2]=hid&&hid.includes('picture')?1:0;hb[3]=hid&&hid.includes('clock')?1:0;
   LP[0]=hd.G.lamp[0]*(v.tableRight?-1:1);LP[1]=hd.G.lamp[1];LP[2]=hd.G.lamp[2];const crop=o.crop===undefined?Math.exp(mix(3.7,0,ss(0,.35,f))):o.crop===true?1:o.crop||40,sec=o.clock||0,cc=v.chairCol||CC;
   // how far the page's middle is from the camera, along its view: the scale of the printed order (see place())
  const F=frame.PV,q0=ROOM_EYE[0],q1=ROOM_EYE[1]-ROOM_D*Math.sin(ROOM_PITCH),q2=ROOM_EYE[2]-ROOM_D*Math.cos(ROOM_PITCH),W=Math.max(.3,F[3]*(M[0]*q0+M[4]*q1+M[8]*q2+M[12])+F[7]*(M[1]*q0+M[5]*q1+M[9]*q2+M[13])+F[11]*(M[2]*q0+M[6]*q1+M[10]*q2+M[14]));
  roomTip(TIP,cl(o.turn||0),cl(o.bookShut||0));
  for(const p of[P,Q]){p.use().m4('M',M).v3('uEy',ey).f('uF',f).f('uCrop',crop).f('uSt',o.stripe||0).f('uPa',o.paper||0).f('uBo',o.body||0).f('uSw',sw).f('uLa',o.lamp===undefined?1:o.lamp).f('uDa',o.day||0).f('uCh',cl(o.chair||0)).f('uTR',v.tableRight?1:0).v3('uLp',LP).f('uW',W).v3('uCut',o.cut||NOCUT).v4('uSe',...(o.seam||NOSEAM)).v4('uMX',hd.MX[0],hd.MX[1],hd.MX[2]*wn,(p===P?hd.MXS:hd.MX[3])*wn).tex('tx',art);
    if(p===P){p.v4a('uRc',RC).v2('uAt',hd.AW,hd.AH).v4('uHd',hide4[0],hide4[1],hide4[2],0).v4('uHb',hb[0],hb[1],hb[2],hb[3]).tex('lm',lm);shell.draw()}
    else{gl.uniform1fv(p.u.uV,V);gl.uniformMatrix3fv(p.u.uBB,false,BB);gl.uniform3i(p.u.uC0,hd.c0,rows,0);p.v3('uBO',hd.bookF.o).v3('uCC',cc).f('uTu',cl(o.turn||0)).f('uShu',cl(o.bookShut||0)).f('uBl',cl(o.blink||0)).f('uWn',wn).v4a('uTip',TIP).f('uFs',D<0?-1:1).tex('cl',cl_).tex('ca',ca_);
     gl.uniform3f(p.u.uHa,(10+10/60)/12*TAU,10/60*TAU,sec/60*TAU);p.f('uHu',0);obj.draw();p.f('uHu',1.0+.7*Math.max(o.paper||0,o.body||0));hull.draw()}}}};
 return api})();
