// ---------- THE ROOM: an ordinary sitting room at night. Light is baked (tools/bake_room.mjs) in separate channels and combined here.
// Units are metres in room space; o.M takes room space to camera-relative space. See AGENTS.md for the world it belongs to.
// room.init() once, after loadAssets(). room.draw({M,...}) with the Frame block already pushed; everything but M may be left out:
//  M room -> camera-relative, may mirror | flat 0..1 slides everything along its line of sight from ROOM_EYE into the page at ROOM_D | crop 0/1 trims to the page (follows flat by itself)
//  stripe wallpaper offset in periods | paper, body 0..1 room, sitter turn to wallpaper | clock seconds | sway metres | lamp gain | day 0..1
//  turn 0..1 one page of the book | bookShut 0..1 | blink 0..1 the picture | chair 0..1 faces the sitter .. faces the wall
//  variant {body, chairCol:[r,g,b], hide:['chair','table','lamp','plant','picture','clock','rug','window','door','book'], tableRight}
const ROOM_EYE=[0,1.36,-.35],ROOM_PITCH=.15,ROOM_D=1.4493;
const ROOM_COM=`
uniform mat4 M;uniform vec3 uEy;uniform float uF,uCrop,uSt,uPa,uBo,uSw,uLa,uDa,uCh,uTR;uniform vec4 uMX;uniform vec3 uLp;
const vec3 RE=vec3(0.,1.36,-.35),RF=vec3(0.,-.1494381,-.9887711),RU=vec3(0.,.9887711,-.1494381);
const float RD=1.4493,RP=.45,PP=.1172; // page distance; stripe period on the wall and on the page
`;
// THE KEY EFFECT: every vertex slides along its own line of sight from the sitter's eye toward the page plane, so from that eye the picture never moves.
// "near" (metres) only settles which of two touching things is printed on top. Varyings are carried times k and divided per pixel, which keeps patterns exact.
const ROOM_V=ROOM_COM+`
float slideK(vec3 p,float near){float d=max(dot(p-RE,RF),.12);return mix(d,RD+(d-near-RD)*.004,uF)/d;}
vec4 place(vec3 p,float near,out float k){k=slideK(p,near);return PV*M*vec4(RE+(p-RE)*k,1.);}
`;
const ROOM_F=ROOM_COM+`
uniform sampler2DArray tx;
const vec3 LC=vec3(1.62,1.21,.72),LB=vec3(1.72,1.12,.68),MO=vec3(.30,.50,.56),DY=vec3(.74,.80,.78),NS=vec3(.10,.16,.20),AM=vec3(.050,.026,.040);
// where this point falls on the page (tangents from the sitter's eye); also trims the room to the page as it flattens
vec2 page(vec3 P){vec3 v=P-RE;float d=dot(v,RF);vec2 g=vec2(v.x,dot(v,RU))/max(d,.02);if(uCrop<30.&&(d<.02||abs(g.x)>1.104*uCrop||abs(g.y)>.69*uCrop))discard;return g;}
// things turn to wallpaper one after another; the stripes run down them at slightly different speeds
float papered(float ord,float pa,vec2 g,float s){float e=ord*.76+.13*(.5-.5*clamp(g.y/.69,-1.,1.))+.09*h1(vec2(floor(s*2.+.4),7.));return smoothstep(e,e+.008,pa);}
vec3 light(vec4 q,float ao){q=q*q*uMX;vec3 L=uLa*(LC*q.x+LB*q.y)+MO*q.z*(1.-uDa)*1.15+mix(NS,DY*3.5,uDa)*q.w+AM*(.35+.65*ao)*(1.+1.6*uDa);float l=max(dot(L,vec3(.45,.40,.15)),1e-4);L/=1.+.30*l;l/=1.+.30*l;float k=sqrt(l),i=ink(k);return L*i*i/l;}
float glow(vec3 P,vec3 N,float g,vec3 at){vec3 V=normalize(uEy-P),H=normalize(V+normalize(at-P));return pow(max(dot(N,H),0.),mix(9.,120.,g*g));}
vec4 done(vec3 c,vec3 P){vec3 v=P-RE;float d=max(dot(v,RF),.35);return vec4(fogged(c,(M*vec4(RE+v*RD/d,1.)).xyz),1.);}
`;
const ROOM_SHELL_V=ROOM_V+`
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aT;layout(location=3) in vec4 aI;layout(location=4) in vec4 aC;
uniform vec4 uRc[6];uniform vec2 uAt;uniform vec4 uHd; // atlas rectangles; atlas size; rug, window, door hidden
out vec4 vP,vL;out vec3 vC;flat out ivec3 vI;out float vS;
vec2 atl(int s,vec2 t){vec4 r=uRc[s];return(r.xy+.5+clamp(t,0.,1.)*(r.zw-1.))/uAt;}
void main(){int id=int(aI.x+.5),s=id>5?(id==12?1:id==13?2:4):id;vec3 p=aP;float near=id==10?.06:id==11?.05:0.;
 if((id==10||id==11)&&uHd.x>.5)p=vec3(0.,-3.,3.);if(id==12&&uHd.y<.5||id==13&&uHd.z<.5)p=vec3(0.,-3.,3.);
 // wallpaper coordinate, in periods, running round the corners without a seam
 float w=s==0?aP.x:s==1?-aP.z-9.:s==2?aP.z+9.:-13.5-aP.x;vS=w/RP;
 vec2 t=aT,q=t;int m=s;if(uTR>.5){q.x=1.-q.x;m=s==1?2:s==2?1:s;}
 float g=s==0?1.7:s==4?1.3:s==5?-1.7:0.;q.x-=(uTR>.5?-1.:1.)*uSw*g/6.;
 float k;gl_Position=place(p,near,k);vP=vec4(aP*k,k);vL=vec4(atl(s,t),atl(m,q))*k;vC=aC.rgb*aC.rgb*4.*k;vS*=k;vI=ivec3(id,int(aI.y+.5),s);gOrd=aI.z/255.;gGl=aC.a;}
`.replace('out float vS;','out float vS;flat out float gOrd,gGl;');
const ROOM_SHELL_F=ROOM_F+`
in vec4 vP,vL;in vec3 vC;flat in ivec3 vI;in float vS;flat in float gOrd,gGl;uniform sampler2DArray lm;uniform vec4 uHd,uHb;out vec4 o;
float bx(vec2 p,vec2 a,vec2 b){vec2 e=smoothstep(vec2(0.),vec2(.12),min(p-a,b-p));return e.x*e.y;}
void main(){float ik=1./vP.w;vec3 P=vP.xyz*ik;vec4 u=vL*ik;vec2 g=page(P);
 vec4 q=mix(texture(lm,vec3(u.xy,0.)),texture(lm,vec3(u.xy,1.)),uCh);q.xy=mix(texture(lm,vec3(u.zw,0.)).xy,texture(lm,vec3(u.zw,1.)).xy,uCh);vec2 a=texture(lm,vec3(u.xy,2.)).xy;float ao=mix(a.x,a.y,uCh);
 // things taken out of the room take their shadows with them: a second set of light, baked without them, is let in where each one's shadow fell
 if(uTR>.5&&vI.z==4){q.zw=texture(lm,vec3(u.xy,3.)).zw;a=texture(lm,vec3(u.zw,2.)).xy;ao=mix(a.x,a.y,uCh);}
 if(uHb.x+uHb.y+uHb.z+uHb.w+uTR>0.){float X=uTR>.5?-P.x:P.x,e=0.,f=smoothstep(.1,.5,X);
  if(vI.z==0)e=max(uHb.x*f*smoothstep(1.5,1.3,P.y),max(uHb.y*(1.-f)*smoothstep(1.2,1.,P.y),max(uHb.z*bx(P.xy,vec2(-.75,1.25),vec2(.75,2.5)),max(uHb.w,uTR)*bx(vec2(X,P.y),vec2(1.2,1.7),vec2(2.3,2.6)))));
  else if(vI.z==4)e=mix(uHb.y,uHb.x,f);else if(vI.z==(uTR>.5?1:2))e=uHb.x*smoothstep(1.7,1.5,P.y);else if(vI.z==(uTR>.5?2:1))e=uHb.y*smoothstep(1.1,.9,P.y);
  vec4 b=texture(lm,vec3(u.xy,3.));b.xy=texture(lm,vec3(u.zw,3.)).xy;q=mix(q,b,e);ao=mix(ao,texture(lm,vec3(u.xy,2.)).z,e);}
 float sp=g.x*RD/PP+uSt,sw=vS*ik+uSt;vec3 c;vec3 N=vec3(0.,1.,0.);float sh=0.;int id=vI.x,s=vI.z;
 if(s<4){sw=mix(sw,sp,smoothstep(.0,.9,uPa));float w=fwidth(sw);c=wallp(sw,w);
  // a tone-on-tone sprig in the broad stripe and hairlines in the cream, only seen close to
  c*=1.-.10*band(sw,.03,.055,w)-.10*band(sw,.395,.42,w)-.05*band(sw,.50,.515,w);c*=.93+.07*texture(tx,vec3(P.xy*1.3+P.zz*1.3,0.)).r;}
 else{vec2 tc=id==10?vec2(abs(P.x)/1.32,abs(P.z+3.05)/1.43):vI.y==1?vec2(P.x/1.4,P.z/2.8):P.xz*.8;vec3 tq=texture(tx,vec3(tc,float(vI.y))).rgb;c=vC*ik*tq;
  if(id==4){sh=gGl*(.5+tq.r);}
  float pa=papered(gOrd,uPa,g,sp);c=mix(c,wallp(sp,fwidth(sp)),pa);sh*=1.-pa;}
 vec3 L=light(q,ao);
 // lamplight leaking under the door
 if(id==4){vec2 e=vec2(3.02-P.x,max(abs(P.z+4.16)-.44,0.));L+=vec3(1.,.55,.22)*.5*exp(-e.x*7.)*exp(-e.y*9.)*(1.-uHd.z);}// another room's light: it does not care about this lamp
 c*=L;
 if(sh>0.){vec3 V=normalize(uEy-P);float f=.04+.55*pow(1.-max(V.y,0.),4.);float A=q.x*q.x*uMX.x;c+=LC*uLa*(glow(P,N,.38,vec3(uLp.x,uLp.y-.09,uLp.z))*.55*smoothstep(.0,.25,A)+f*q.y*q.y*uMX.y*.8)*sh;
  vec3 R=reflect(-V,N);float tz=(-3.-P.x)/min(R.x,-1e-3);vec3 h=P+R*tz;c+=mix(MO*.35,DY*.55,uDa)*f*sh*smoothstep(.12,.0,abs(h.z+4.1)-.62)*smoothstep(.12,.0,abs(h.y-1.56)-.60)*step(R.x,-1e-3);}
 o=done(c,P);}
`;
const ROOM_OBJ_V=ROOM_V+`
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aH;layout(location=3) in vec2 aT;layout(location=4) in vec4 aI;layout(location=5) in vec4 aC;layout(location=6) in vec4 aL;layout(location=7) in float aO;
uniform float uV[32],uHu,uTu,uShu,uBl;uniform vec3 uHa,uBO,uCC;uniform mat3 uBB;uniform ivec3 uC0;uniform highp sampler2D cl,ca;
out vec4 vP,vN,vT,vC,vL;flat out ivec3 vI;
const vec4 BK_=vec4(.165,.235,.016,.0045); // book half width, length, thickness, board
float btop(float x){return BK_.z*(1.-exp(-x*85.))+.0095*exp(-pow((x-.040)/.036,2.));}
vec2 over(vec2 q,float a){q.y-=BK_.z;float c=cos(a),s=sin(a);return vec2(q.x*c-q.y*s,q.x*s+q.y*c+BK_.z);}
const vec3 PC=vec3(-.02,1.86,-5.985);const vec2 PW=vec2(.43,.345);
// the two lids that wait behind the picture's mount
vec3 lid(vec2 t,float s){float x=t.x,e=1.-x*x,b=smoothstep(0.,1.,uBl*(1.+.75*x*x));float yc=-.045*e+.012,ye=mix(s*(PW.y+.012),yc-s*.004,b);ye=clamp(ye,-PW.y-.012,PW.y+.012);
 float y=mix(s*(PW.y+.012),ye,t.y),r=y/PW.y;return PC+vec3(x*(PW.x+.002),y,.0065+.075*e*(1.-r*r)*smoothstep(0.,.25,b)+.004*t.y+.002*s);}
void main(){int id=int(aI.x+.5);vec3 p=aP,n=aN,h=aH;vec4 l=aL,col=vec4(aC.rgb*aC.rgb*4.,aC.a);float ao=aO,near=.0;
 if(uV[id]<.5){gl_Position=vec4(0.,0.,-2.,1.);vP=vec4(0.,0.,0.,1.);vN=vT=vC=vL=vP;vI=ivec3(0);return;}
 if(id==20){float a=-uCh*2.8415927,c=cos(a),s=sin(a);vec3 o=vec3(1.42,0.,-4.22);p-=o;p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+o;n=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);h=vec3(h.x*c+h.z*s,h.y,-h.x*s+h.z*c);
  int i=gl_VertexID-uC0.x;float f=clamp(uCh,0.,1.)*4.;int k=min(int(f),3);f-=float(k);ivec2 a0=ivec2(i%256,i/256+k*uC0.y),a1=a0+ivec2(0,uC0.y);l=mix(texelFetch(cl,a0,0),texelFetch(cl,a1,0),f);ao=mix(texelFetch(ca,a0,0).r,texelFetch(ca,a1,0).r,f);col.rgb*=uCC;}
 else if(id==9){float d=(p.y-.72);p.x+=uSw*.05*d;}
 else if(id==8){p.x+=uSw*(p.y-.86)/.25;}
 else if(id>=14&&id<=16){float a=id==14?uHa.x:id==15?uHa.y:uHa.z,c=cos(a),s=sin(a);vec2 o=vec2(1.62,2.10),q=p.xy-o;p.xy=o+vec2(q.x*c+q.y*s,-q.x*s+q.y*c);}
 else if(id==11||id==12){float s=id==11?1.:-1.;vec2 t=aT;p=lid(t,s);vec3 px=lid(t+vec2(.02,0.),s)-lid(t-vec2(.02,0.),s),py=(lid(t+vec2(0.,.02),s)-lid(t-vec2(0.,.02),s))*-s;n=cross(px,py);n=length(n)>1e-9?normalize(n):vec3(0.,0.,1.);if(n.z<0.)n=-n;h=n;
  float k=max(0.,dot(n,normalize(vec3(-1.6,.0,2.1))))*1.25;l.xy*=sqrt(.25+k*.75);ao*=.6+.4*t.y;}
 else if(id>=17&&id<=21){vec3 q=(p-uBO)*uBB;vec2 t=aT;float sr=0.;
  if(id==19){float W=BK_.x-.008,v=t.y-.5,tt=clamp(uTu+.13*v*sin(uTu*PI),0.,1.),x=t.x*W,a0=PI*smoothstep(.16,1.,tt),a1=PI*smoothstep(0.,.80,tt),K=(a1-a0)/W;K+=abs(K)<.02?.02:0.;float a=a0+K*x;
   vec2 c=vec2((sin(a)-sin(a0))/K,(cos(a0)-cos(a))/K+BK_.z*.6),r=vec2((tt<.5?1.:-1.)*x,btop(x)+.0007);float w=smoothstep(0.,.16,tt)*(1.-smoothstep(.84,1.,tt));q=vec3(mix(r,c,w),q.z);
   vec3 nl=uBB*vec3(-sin(a),cos(a),0.),wp=uBO+uBB*q,d=vec3(-abs(uLp.x),uLp.yz)-wp;float r2=dot(d,d),kk=dot(nl,d)/sqrt(r2);float E=1.5*(kk>0.?kk:-kk*.55)/r2+.18;l.x=mix(l.x,sqrt(clamp(E/uMX.x,0.,1.)),w);l.y=mix(l.y,l.y*.8,w);if(kk<0.)nl=-nl;n=normalize(mix(n,nl,w));h=n;if(uTu<.5)sr=1.;near=.006;col.rgb*=mix(1.,.97,w);}
  if(q.y>0.)q.y*=mix(1.,BK_.z/max(btop(abs(q.x)),.004),uShu);
  if(id==18||sr>.5){q.xy=over(q.xy,PI*uShu);vec3 nl=n*uBB;vec2 e=over(nl.xy+vec2(0.,BK_.z),PI*uShu)-vec2(0.,BK_.z);n=uBB*vec3(e,nl.z);l=mix(l,vec4(.62,.42,.1,.12),uShu);ao=mix(ao,.8,uShu);}
  if(id==21){float a=(t.x-.5)*PI;vec2 c=vec2(.013*cos(a),BK_.z+(BK_.z+BK_.w)*sin(a));q.xy=mix(q.xy,c,uShu);l=mix(l,vec4(.55,.42,.1,.12),uShu);ao=mix(ao,.8,uShu);}
  p=uBO+uBB*q;}
 vec3 lp=vec3(-abs(uLp.x),uLp.yz),r=p-lp;l.x*=sqrt(clamp(1.+2.*uSw*r.x/max(dot(r,r),.12),.3,1.8));
 float fl=1.;if(uTR>.5&&(id>=6&&id<=9||id>=17&&id<=21||id==24)){p.x=-p.x;n.x=-n.x;h.x=-h.x;fl=-1.;}
 near+=(id==1||id==2||id==4||id==10||id==13)?.03:id>=14&&id<=16?.045:(id==11||id==12)?.033:id==3?.04:id==25?-.08:id==26?0.:.075;
 if(uHu>.5){vec3 v=p-RE;float d=dot(v,RF);vec3 e=normalize(v),t=h-e*dot(h,e);t/=max(length(t),.08);p+=t*uHu*.001*d+v*.004;if(id==6||id==20||id==24)p.y=max(p.y,.014);near-=.010+.002*d;}
 float k;gl_Position=place(p,near,k);vP=vec4(p*k,k);vN=vec4(n*k,ao*k);vT=vec4(aT*k,aI.z/255.,fl);vC=col*k;vL=l*k;vI=ivec3(id,int(aI.y+.5),int(aI.w+.5));}
`;
const ROOM_OBJ_F=ROOM_F+`
in vec4 vP,vN,vT,vC,vL;flat in ivec3 vI;uniform float uHu,uFs;out vec4 o;
void main(){float ik=1./vP.w;vec3 P=vP.xyz*ik;vec2 g=page(P);int id=vI.x,ly=vI.y,em=vI.z;
 if(uHu>.5){if((gl_FrontFacing?1.:-1.)*uFs*vT.w>0.)discard;o=done(vec3(.016,.007,.011),P);return;}
 vec3 N=normalize(vN.xyz);float ao=vN.w*ik;vec2 uv=vT.xy*ik;vec4 q=vL*ik,cg=vC*ik;vec3 c=cg.rgb;float gl=cg.a;bool body=id==22||id==23;
 float sp=g.x*RD/PP+uSt,pa=papered(body?.12:vT.z,body?uBo:uPa,g,sp);
 if(ly==10){// the night beyond the glass, infinitely far away
  vec3 d=normalize(P-uEy);vec2 e=vec2(d.z/max(-d.x,.05)*.55+1.05,d.y*1.5+.42);vec3 t=texture(tx,vec3(e,10.)).rgb;vec3 nt=mix(vec3(.030,.062,.080)+vec3(.05,.095,.105)*t.g+vec3(.74,.70,.56)*t.b,vec3(.010,.013,.017),t.r),dy=mix(vec3(.60,.66,.64)+.18*t.g,vec3(.16,.19,.18),t.r);
  c=mix(nt,dy,uDa);float f=pow(1.-abs(d.x),3.);c+=LB*uLa*f*.05;o=done(mix(c,wallp(sp,fwidth(sp))*(.24+.5*uDa),pa),P);return;}
 vec3 t=texture(tx,vec3(uv,float(ly))).rgb;c*=t;
 vec3 W=wallp(sp,fwidth(sp));if(pa>.5)gl=0.;c=mix(c,W,pa);
 if(body){float w=max(0.,dot(N,normalize(uLp+vec3(0.,.5,0.)-P))*.75+.25);q.y=sqrt(q.y*q.y+.17*w*w*ao/uMX.y);}
 vec3 L=light(q,ao);
 if(em==1){float v=clamp((P.y-.965)/.24,0.,1.);L+=vec3(1.12,1.04,.94)*uLa*mix(1.,.86,pa)*(.78+.4*exp(-pow((v-.6)/.36,2.)))*(.90+.10*max(dot(N,normalize(uEy-P)),0.));}
 else if(em==2)L+=vec3(1.25,1.2,1.1)*uLa;else if(em==3)L+=vec3(1.3,1.1,.8)*uLa;
 if(id==26)L=vec3(1.05-.5*uDa)*(1.-.75*pa);
 c*=L;
 vec3 V=normalize(uEy-P);float fr=pow(1.-max(dot(N,V),0.),3.),A=smoothstep(0.,.10,q.x*q.x*uMX.x);
 if(em==0){vec3 lp=uLp;c+=LC*uLa*A*glow(P,N,gl,lp)*gl*gl*.8;c+=mix(MO*.5,DY,uDa)*glow(P,N,gl,vec3(-3.,1.6,-4.1))*gl*gl*(.10+q.w)*(id==2?.15:1.);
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
 {fill(col(.86,.78,.60));for(const p of[0,1]){const x0=p*S/2;for(let i=0;i<27;i++){const y=110+i*30.5,ind=(i*7+p*3)%9==0?40:0,end=(i*7+p*3+1)%9==0?.62:1;if(!p&&i>7&&i<19)continue;let x=x0+62+ind;const xe=x0+62+(S/2-124)*end;while(x<xe-20){const w=Math.min(rr(16,62),xe-x);fill('rgba(38,18,16,.80)',x,y,w,11);x+=w+11}}const v=g.createLinearGradient(x0,0,x0+S/2,0);v.addColorStop(p?0:1,'rgba(60,25,10,.55)');v.addColorStop(p?.2:.8,'rgba(60,25,10,0)');fill(v,x0,0,S/2,S)}
  fill('rgba(34,10,14,.88)',110,372,292,300);for(let i=0;i<15;i++)fill('rgba(210,184,132,.85)',118+i*19,380,8,284);g.fillStyle='rgba(26,8,10,1)';g.beginPath();g.ellipse(256,540,46,110,0,0,TAU);g.fill();g.beginPath();g.arc(256,420,24,0,TAU);g.fill();fill('rgba(140,20,26,.9)',S/2+S/2-90,0,10,S);grain(.05)}put(); // 5 book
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
const room=(()=>{let P,Q,shell,obj,hull,art,lm,cl_,ca_,hd,rows,sorted=false;const V=new Float32Array(32),RC=new Float32Array(24),BB=new Float32Array(9),ey=[0,0,0],CC=[.085,.43,.41],hide4=[0,0,0],hb=[0,0,0,0],LP=[0,0,0];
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
   // light atlas: chair facing the viewer, chair facing the wall, ambient occlusion of all, room with its movable things gone
   const{AW,AH}=h,n=AW*AH,m1=new Uint8Array(n*4),ao=new Uint8Array(n*4);for(let i=0;i<n*4;i++)m1[i]=S.m0[i]+S.m1[i];for(let i=0;i<n;i++){ao[i*4]=S.a0[i];ao[i*4+1]=S.a0[i]+S.a1[i]}
   const m2=new Uint8Array(n*4),hw=AW/2;for(const[X0,Y0,w,hh]of h.rect){const W=w+1>>1,Q=hh+1>>1,X=X0+1>>1,Y=Y0+1>>1;for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const fx=x/(w-1)*(W-1),fy=y/(hh-1)*(Q-1),x0=Math.min(W-2,fx|0),y0=Math.min(Q-2,fy|0),a=fx-x0,b=fy-y0,i=(Y+y0)*hw+X+x0,j=((Y0+y)*AW+X0+x)*4;for(let c=0;c<5;c++){const g=k=>c<4?S.m2[k*4+c]:S.a2[k],v=mix(mix(g(i),g(i+1),a),mix(g(i+hw),g(i+hw+1),a),b);if(c<4)m2[j+c]=v+.5;else ao[j+2]=v+.5}}}
   lm=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,lm);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,AW,AH,4,0,gl.RGBA,UB,null);[S.m0,m1,ao,m2].forEach((a,i)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,AW,AH,1,gl.RGBA,UB,a));for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,v);
   // the chair's light at five angles, fetched by vertex number
   const nc=h.nC;rows=Math.ceil(nc/256);const L=new Uint8Array(256*rows*5*4),A=new Uint8Array(256*rows*5);for(let k=0;k<5;k++)for(let i=0;i<nc;i++){const o=k*rows*256+i;for(let c=0;c<4;c++)L[o*4+c]=k?S.cL[((k-1)*nc+i)*4+c]:S.oL[(h.c0+i)*4+c];A[o]=k?S.cA[(k-1)*nc+i]:S.oA[h.c0+i]}
   cl_=tex2D(256,rows*5,gl.RGBA8,gl.RGBA,UB,L,{filter:gl.NEAREST});ca_=tex2D(256,rows*5,gl.R8,gl.RED,UB,A,{filter:gl.NEAREST});
   art=roomArt();h.rect.forEach((r,i)=>RC.set(r,i*4));const f=h.bookF;BB.set([...f.X,...f.Y,...f.Z]);
   P=prog('room.shell',ROOM_SHELL_V,ROOM_SHELL_F);Q=prog('room.obj',ROOM_OBJ_V,ROOM_OBJ_F)},
  draw(o){const M=o.M,f=cl(o.flat||0),v=o.variant||0,hid=v.hide||0,sw=o.sway||0;
   // the viewer's eye in room space: inverse of M applied to the origin; its determinant says whether the room is mirrored
   const a=M[0],b=M[4],c=M[8],d=M[1],e=M[5],g=M[9],h=M[2],i=M[6],j=M[10],x=-M[12],y=-M[13],z=-M[14],A=e*j-g*i,B=c*i-b*j,C=b*g-c*e,D=a*A+d*B+h*C,k=ss(0,.3,f);
   const E0=(A*x+B*y+C*z)/D,E1=((g*h-d*j)*x+(a*j-c*h)*y+(c*d-a*g)*z)/D,E2=((d*i-e*h)*x+(b*h-a*i)*y+(a*e-b*d)*z)/D;ey[0]=mix(E0,0,k);ey[1]=mix(E1,1.36,k);ey[2]=mix(E2,-.35,k);
   V.fill(1);if(hid)for(const n of hid)if(SETS[n])for(const p of SETS[n])V[p]=0;if(v.body===false)V[22]=V[23]=0;hide4[0]=hid&&hid.includes('rug')?1:0;hide4[1]=hid&&hid.includes('window')?1:0;hide4[2]=hid&&hid.includes('door')?1:0;hb[0]=hid&&hid.includes('chair')?1:0;hb[1]=hid&&hid.includes('table')?1:0;hb[2]=hid&&hid.includes('picture')?1:0;hb[3]=hid&&hid.includes('clock')?1:0;
   LP[0]=hd.G.lamp[0]*(v.tableRight?-1:1);LP[1]=hd.G.lamp[1];LP[2]=hd.G.lamp[2];const crop=o.crop===undefined?Math.exp(mix(3.7,0,ss(0,.35,f))):o.crop?1:40,sec=o.clock||0,cc=v.chairCol||CC;
   for(const p of[P,Q]){p.use().m4('M',M).v3('uEy',ey).f('uF',f).f('uCrop',crop).f('uSt',o.stripe||0).f('uPa',o.paper||0).f('uBo',o.body||0).f('uSw',sw).f('uLa',o.lamp===undefined?1:o.lamp).f('uDa',o.day||0).f('uCh',cl(o.chair||0)).f('uTR',v.tableRight?1:0).v3('uLp',LP).v4('uMX',hd.MX[0],hd.MX[1],hd.MX[2],hd.MX[3]).tex('tx',art);
    if(p===P){p.v4a('uRc',RC).v2('uAt',hd.AW,hd.AH).v4('uHd',hide4[0],hide4[1],hide4[2],0).v4('uHb',hb[0],hb[1],hb[2],hb[3]).tex('lm',lm);shell.draw()}
    else{gl.uniform1fv(p.u.uV,V);gl.uniformMatrix3fv(p.u.uBB,false,BB);gl.uniform3i(p.u.uC0,hd.c0,rows,0);p.v3('uBO',hd.bookF.o).v3('uCC',cc).f('uTu',cl(o.turn||0)).f('uShu',cl(o.bookShut||0)).f('uBl',cl(o.blink||0)).f('uFs',D<0?-1:1).tex('cl',cl_).tex('ca',ca_);
     gl.uniform3f(p.u.uHa,(10+10/60)/12*TAU,10/60*TAU,sec/60*TAU);p.f('uHu',0);obj.draw();p.f('uHu',1.0+.7*Math.max(o.paper||0,o.body||0));hull.draw()}}}};
 return api})();
