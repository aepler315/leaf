// ---------- the iris: a plain of page-spindles from inside, an eye from outside. Local space: centre of the iris, z out of it
const IRIS_GLSL=`
float vn(float x,float per){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(vec2(mod(i,per),per*.13)),h1(vec2(mod(i+1.,per),per*.13)),f);}
// rooms with the lamp on: a page-shaped patch round home. This is the glint
float warm(float ph,float r){float d=ph-${PHI0.toFixed(6)};d-=TAU*floor(d/TAU+.5);vec2 q=abs(vec2(d*r,r-${R0}.));return smoothstep(330.,215.,q.x)*smoothstep(215.,140.,q.y);}
vec3 irisCol(float ph,float r){float u=ph/TAU,t=(r-620.)/1380.;float s=.5*vn(u*184.+.9*sin(t*5.+ph*3.),184.)+.3*vn(u*460.+t*2.,460.)+.2*vn(u*61.,61.);
 float ring=exp(-pow((t-.20+.05*vn(u*46.,46.))*9.,2.));vec3 c=mix(BK*1.2,OX*.9,smoothstep(.25,.72,s));c=mix(c,CU*.62,smoothstep(.50,.80,s)*(.22+.78*ring));c=mix(c,TE*.95,smoothstep(.60,.85,vn(u*92.+7.,92.))*.55*smoothstep(.25,.5,t));
 c*=smoothstep(-.01,.05,t)*(1.-.8*smoothstep(.80,1.,t));return c;}
`;
let rowP,rowM,discP,discM,aisP,aisM,boxP,boxM,ballP,ballM,shaftP,shaftM,axP,axM;
function irisInit(low){
 // far spindles: one ribbed cone per row
 rowP=prog('rows',`layout(location=0) in vec2 g;layout(location=1) in vec4 i0;uniform mat4 M;out vec3 P;out vec3 N;out vec3 q;flat out vec4 f;
 void main(){float r=620.*pow(3.2258,g.y),sc=r/1250.,A=g.x*TAU,c=cos(i0.x),s=sin(i0.x);vec3 a=vec3(c,s,0.),b=vec3(-s,c,0.),e=vec3(0.,0.,cos(A))+b*sin(A);P=(M*vec4(a*r+e*4.15*sc,1.)).xyz;N=mat3(M)*e;q=vec3(g.x,log(r/1250.)/${Math.log(QJ).toFixed(8)},r);f=i0;gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 N;in vec3 q;flat in vec4 f;out vec4 o;uniform vec4 turn;uniform vec2 near;${IRIS_GLSL}
 void main(){float d=length(P);if(d<near.x+(near.y-near.x)*h1(gl_FragCoord.xy*.37))discard;
  float px=8.3*q.z/1250./d*mode.y,k=smoothstep(1.5,6.,px);vec3 far=irisCol(f.x,q.z);float wm=warm(f.x,q.z);
  float x=q.x*40.+f.z*turn.x,w=fwidth(q.x*40.);w=w>20.?.01:w;float ed=band(x,.0,.30,w);float jw=fwidth(q.y),gap=band(q.y+.5,.10,.90,jw);float bk=floor(q.y+.5),h=h1(vec2(bk,f.y*77.)),up=smoothstep(.17,.02,min(q.x,1.-q.x));
  // open tops: you can see that rooms are lit inside
  float on=step(.66-.36*wm,h);vec3 room=mix(mix(vec3(.30,.05,.06),vec3(.05,.17,.19),step(.86,h)),vec3(.80,.42,.15)*(.35+.9*h1(vec2(bk,f.y*31.))),max(wm*step(.40,h),step(.965,h)));
  float jf=fract(q.y+.5);float pane=band(q.y+.5,.22,.78,jw);
  vec3 c=mix(mix(CR,BK,h)*.9,mix(CU*.40,OX,.35+.4*h1(vec2(floor(x),bk))),ed);vec3 l=lit(c,normalize(N),P,mix(.25,1.,gap)*mix(1.,.55,up));
  l+=room*on*up*pane*mix(.55,1.,ed)*mix(.35,.85,wm)*rim.w;l*=1.-turn.y;vec3 avg=far*(.35+key.w*.9)+vec3(.95,.55,.19)*wm*.62*rim.w;
  o=vec4(fogged(mix(avg,l,k),P),1.);}`);
 const G=grid(low?8:12,low?6:10),ph=new Float32Array(GROUPS*ROWS*4);for(let g=0;g<GROUPS;g++)for(let i=0;i<ROWS;i++)ph.set([rowPhi(g,i),H(g*5+i),i%2?-1:1,0],(g*ROWS+i)*4);
 rowM=mesh({attrs:[{data:G.uv,size:2}],idx:G.idx,inst:{vecs:1,max:GROUPS*ROWS,data:ph}});rowM.count=GROUPS*ROWS;
 // the whole iris as one disc, for when a spindle is thinner than a pixel; also the darkness under the rows
 discP=prog('disc',`layout(location=0) in vec2 g;uniform mat4 M;uniform vec2 rr;uniform float z;out vec3 P;out vec2 q;void main(){float r=mix(rr.x,rr.y,g.y),a=g.x*TAU;q=vec2(a,r);P=(M*vec4(cos(a)*r,sin(a)*r,z,1.)).xyz;gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec2 q;out vec4 o;uniform float show;${IRIS_GLSL}void main(){vec3 c=irisCol(q.x,q.y)*(.35+key.w*.9)*show+vec3(.95,.55,.19)*warm(q.x,q.y)*.62*rim.w*show;o=vec4(fogged(c,P),1.);}`);
 const D=grid(160,8);discM=mesh({attrs:[{data:D.uv,size:2}],idx:D.idx});
 // aisles: the catwalks the figures use
 aisP=prog('aisle',`layout(location=0) in vec2 g;layout(location=1) in vec4 i0;uniform mat4 M;out vec3 P;out vec3 q;void main(){float r=620.*pow(3.2258,g.y),w=(g.x-.5)*4.6*r/1250.;vec3 a=vec3(cos(i0.x),sin(i0.x),0.),b=vec3(-a.y,a.x,0.);q=vec3((g.x-.5)*4.6,r,i0.y);P=(M*vec4(a*r+b*w+vec3(0.,0.,-1.2),1.)).xyz;gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 q;out vec4 o;${IRIS_GLSL}void main(){float y=q.y/1.15,w=fwidth(y);float ln=band(y,.0,.10,w);float h=h1(vec2(floor(y),q.z*50.));float e=smoothstep(2.3,2.1,abs(q.x));vec3 c=mix(mix(CR,OX,h*.8),BK,ln);c=mix(CU*.45,c,e);vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,P)>0.)n=-n;o=vec4(fogged(lit(c,n,P,.8),P),1.);}`);
 const A=grid(1,14),ai=new Float32Array(GROUPS*4);for(let g=0;g<GROUPS;g++)ai.set([PHI0+g*GP+AISLE/R0,H(g+.3),0,0],g*4);aisM=mesh({attrs:[{data:A.uv,size:2}],idx:A.idx,inst:{vecs:1,max:GROUPS,data:ai}});aisM.count=GROUPS;
 // blocks of stacked paper: gear teeth and pillars. i0 centre, seed | i1 half-size along x,y,z in its own frame, tone | i2 x axis | i3 y axis
 boxP=prog('box',`layout(location=0) in vec3 g;layout(location=1) in vec3 n;layout(location=2) in vec4 i0;layout(location=3) in vec4 i1;layout(location=4) in vec4 i2;layout(location=5) in vec4 i3;uniform mat4 M;out vec3 P;out vec3 N;out vec3 q;flat out vec4 f;
 void main(){vec3 x=i2.xyz,y=i3.xyz,z=cross(x,y);vec3 s=g*i1.xyz;P=(M*vec4(i0.xyz+x*s.x+y*s.y+z*s.z,1.)).xyz;N=mat3(M)*(x*n.x+y*n.y+z*n.z);q=s;f=vec4(i0.w,i1.w,i2.w,i3.w);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 N;in vec3 q;flat in vec4 f;out vec4 o;${SHEETS}void main(){vec3 k=sheets(q.z+f.x*37.,fwidth(q.z));vec3 c=mix(BK*1.4,OX,k.y*.55+k.z*.45);c=mix(c,CU*mix(.30,.62,f.y),k.x*(.35+.65*k.z));o=vec4(fogged(lit(c,normalize(N),P,1.),P),1.);}`);
 const bv=[],bn=[],bi=[];for(let ax=0;ax<3;ax++)for(const s of[-1,1]){const u=(ax+1)%3,w=(ax+2)%3,b=bv.length/3;for(const[a,c]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0],n=[0,0,0];p[ax]=s;p[u]=a;p[w]=c;n[ax]=s;bv.push(...p);bn.push(...n)}bi.push(b,b+1,b+2,b,b+2,b+3)}
 const NT=220,T=new Float32Array(NT*2*16);for(let k=0;k<2;k++)for(let i=0;i<NT;i++){const a=(i+.5*k)/NT*TAU,x=[Math.cos(a),Math.sin(a),0],y=[-x[1],x[0],0],r=k?2205:2075,h=k?52:38+14*H(i);T.set([x[0]*r,x[1]*r,k?-30:-8+h*.2,H(i+k*300),k?62:56,k?17:15.5,h,k?.2:.75,...x,0,...y,0],(k*NT+i)*16)}
 boxM=mesh({attrs:[{data:new Float32Array(bv),size:3},{data:new Float32Array(bn),size:3}],idx:new Uint16Array(bi),inst:{vecs:4,max:NT*2,data:T}});boxM.half=NT;
 // the white of the eye: not white
 ballP=prog('ball',`layout(location=0) in vec2 g;uniform mat4 M;out vec3 P;out vec3 N;out vec3 q;void main(){float a=g.x*TAU,b=mix(.405,1.45,g.y);vec3 e=vec3(sin(b)*cos(a),sin(b)*sin(a),cos(b));N=mat3(M)*e;P=(M*vec4(e*5200.-vec3(0.,0.,4800.),1.)).xyz;q=vec3(a,b,e.y*5200.);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 N;in vec3 q;out vec4 o;uniform float bone;${SHEETS}${IRIS_GLSL}void main(){float m=q.y*5200.;vec3 k=sheets(m,fwidth(m));float v=smoothstep(.55,.9,vn(q.x/TAU*37.+sin(q.y*9.)*.6,37.))*smoothstep(.5,1.1,q.y);vec3 c=mix(BK*1.6,mix(CR,CU*.50,bone),.55+.2*k.y);c=mix(c,OX*.6,v*.6);c=mix(c,c*1.7+.01,k.x*.5);float sh=mix(.35,1.,smoothstep(1500.,-900.,q.z));o=vec4(fogged(lit(c,normalize(N),P,1.)*sh,P),1.);}`);
 const B=grid(96,20);ballM=mesh({attrs:[{data:B.uv,size:2}],idx:B.idx});
 // the pupil: the binding every spindle runs into
 shaftP=prog('shaft',`layout(location=0) in vec2 g;uniform mat4 M;out vec3 P;out vec3 q;void main(){float a=g.x*TAU,r=mix(626.,380.,g.y)*step(g.y,.97);P=(M*vec4(cos(a)*r,sin(a)*r,14.-g.y*g.y*1700.,1.)).xyz;q=vec3(a,g.y*1700.*g.y,g.y);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 q;out vec4 o;${SHEETS}void main(){vec3 k=sheets(q.y,fwidth(q.y));float x=q.x/TAU*184.;vec3 c=mix(BK,OX*.8,strp(x,fwidth(x)));c=mix(c,CU*.35,k.x*.6);o=vec4(fogged(c*exp(-q.z*6.)*(.25+key.w*.7),P),1.);}`);
 const Sg=grid(120,10);shaftM=mesh({attrs:[{data:Sg.uv,size:2}],idx:Sg.idx})
 // the binding itself, seen from between the pages: folded gatherings sewn onto cords. i0 row angle, centre radius, half length, seed
 axP=prog('axle',`layout(location=0) in vec2 g;layout(location=1) in vec4 i0;uniform mat4 M;out vec3 P;out vec3 N;out vec2 q;void main(){vec3 a=vec3(cos(i0.x),sin(i0.x),0.),b=vec3(-a.y,a.x,0.);float A=g.x*TAU,r=i0.y+(g.y*2.-1.)*i0.z;vec3 e=vec3(0.,0.,cos(A))+b*sin(A);P=(M*vec4(a*r+e*1.12*i0.y/1250.,1.)).xyz;N=mat3(M)*e;q=vec2(g.x*48.,(g.y*2.-1.)*i0.z+i0.y);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 N;in vec2 q;out vec4 o;void main(){vec2 w=fwidth(q);float f=fract(q.x),fold=band(q.x,.0,.16,w.x),y=q.y*1.6,cord=band(y,.30,.70,w.y*1.6);float th=band(q.y*4.+floor(q.x)*.5,.1,.62,w.y*4.)*band(q.x,.44,.60,w.x);
  vec3 c=mix(mix(CU*.36,OX,h1(vec2(floor(q.x),3.))*.7),BK,fold);c=mix(c,OX*1.2*(.6+.4*sin(q.x*9.+q.y*40.)),cord*.85);c=mix(c,CU*.85,th);vec3 n=normalize(N);o=vec4(fogged(lit(c,n,P,mix(1.,.35,fold)),P),1.);}`);
 const X=grid(low?24:48,1);axM=mesh({attrs:[{data:X.uv,size:2}],idx:X.idx,inst:{vecs:1,max:24}})}
