// ---------- cloth, ribbons, the press: what the books are part of. Static meshes in face units (x1000 world) unless noted
let clothP,garM,ruffM,hairM,ribP,ribM,rolP,rolM,gndP,gndM,skyP,haloM,lapM,armP,armM;
// the garment's profile from collar to lap to the drop beyond her knees: [s, y, z, half width, pleat depth]
const GAR=curve([[0,-45,-2,20,1.2],[.09,-58,16,62,2.2],[.2,-82,27,88,3.2],[.34,-118,22,94,4.2],[.48,-158,20,104,5.2],[.58,-186,36,126,6.2],[.68,-203,78,150,6.6],[.80,-209,140,170,6.6],[.90,-222,196,180,6.2],[1,-330,236,184,5]],true);
const PL=46;                                                   // pleats across
const garPt=(u,s)=>{const[y,z,w,d]=GAR(s),x=u*w,k=Math.pow(Math.abs(Math.sin(u*PL*Math.PI/2)),.72),lap=ss(.5,.68,s);const back=Math.pow(Math.abs(u),2.6)*mix(46,20,lap);
 // folds stand out along the surface normal: forward on the torso, upward on the lap
 return[x,y+k*d*lap-back*.4*lap,z+k*d*(1-lap)-back*(1-lap)]};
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
 // aux: x stripe coordinate (in stripes), y length along the sheets (face units), z tone, w occlusion
 clothP=prog('cloth',`layout(location=0) in vec3 g;layout(location=1) in vec3 n;layout(location=2) in vec4 a;uniform mat4 M;uniform vec4 sway;out vec3 P;out vec3 N;out vec4 q;
 void main(){vec3 p=g;p+=vec3(sin(g.y*.021+sway.x+a.x*.7),0.,cos(g.y*.017+sway.x*.8+a.x*1.3))*sway.y*smoothstep(sway.z,sway.w,-g.y);P=(M*vec4(p,1.)).xyz;N=mat3(M)*n*.001;q=a;gl_Position=PV*vec4(P,1.);}`,
 CLOTH_FS);
 const q=low?.45:1;
 garM=surfMesh(surf(PL*(low?8:20),low?90:200,(u,v)=>garPt(u*2-1,v),(u,v)=>{const k=Math.pow(Math.abs(Math.sin((u*2-1)*PL*Math.PI/2)),.72);return[(u*2-1)*PL*2,v*420,.8,.22+.78*k]}));
 // the collar: a ruff of pages standing round her neck; a book open all the way round, 34 units across
 const ruff=(r0,r1,y0,dr,nf,sd)=>surf(low?nf*8:nf*20,10,(u,v)=>{const a=u*TAU,r=mix(r0,r1,Math.pow(v,.9)),f=Math.asin(Math.sin(a*nf))/(Math.PI/2),g=Math.sign(f)*Math.pow(Math.abs(f),.8),w=g*mix(.4,r1*.075,v)*(1+.25*Math.sin(a*5+sd));return[Math.cos(a)*r*1.04,y0-v*v*dr+w-Math.max(0,Math.sin(a))*2,Math.sin(a)*r*.92-10]},(u,v)=>{const f=Math.abs(Math.asin(Math.sin(u*TAU*nf))/(Math.PI/2));return[u*nf*2,v*26,sd,mix(.25,1,v)*(.35+.65*f)]});
 ruffM=surfMesh(joinS([ruff(13.5,35,-43.5,6.5,64,1),ruff(12.5,27,-40.2,3.2,56,2)]));
 // hair: locks of ribbon laid side by side over the crown, past the collar, down to the lap. shell(u 0 front..1 back, v 0 crown..1 tip)
 const SH=curve([[0,1.2,34.6,-3],[.07,13,32.6,-2.5],[.15,22.5,25,-3],[.24,27.2,12,-4],[.33,28.4,-4,-4],[.42,29.5,-20,-1],[.50,34,-38,7],[.58,40,-56,20],[.68,42,-82,33],[.80,39,-112,33],[1,34,-168,31]],true);
 const shell=(sd,u,v,h)=>{const p=SH(v),w=ss(.18,.5,v),a=v*30+u*5+h*2.2,am=ss(.12,.4,v)*(1.1+.5*h);return[sd*(p[0]+u*mix(5,30,w)+Math.sin(a)*am*2.2),p[1]+u*mix(5.5,2,w),p[2]-u*mix(15,11,w)+Math.sin(a+1.3)*am*1.5]};
 const H_=[],lock=(sd,uc,dw,h,end,dz)=>H_.push(surf(low?4:7,low?60:150,(s,v0)=>{const v=v0*end,x=s-.5,tp=1-Math.pow(v0,5),c=shell(sd,uc,v,h),e=shell(sd,uc+dw*.5,v,h),d=sub(e,c),T=nrm(sub(shell(sd,uc,v+.004,h),c));let n=nrm(cross(d,T));if(n[2]<0)n=mul(n,-1);const L=len(d);
   return add(add(add(c,d,x*2*tp*1.12),n,Math.cos(x*Math.PI)*L*.62*tp),[0,0,1],x*L*.55-dz)},(s,v0)=>[s*4+Math.floor(h*90)*4,v0*end*260,h,mix(.30,1,Math.pow(Math.sin(cl(s,.02,.98)*Math.PI),.7))*mix(1,.55,uc)*(dz?.5:1)]));
 const NH=low?9:15;for(const sd of[-1,1]){for(let i=0;i<NH;i++)lock(sd,(i+.5)/NH,1/NH,H(i*2.7+(sd>0?50:0)),.72+.28*H(i*5.1+sd),0);for(let i=0;i<(NH>>1);i++)lock(sd,(i+.7)/(NH>>1),2.2/NH,H(i*3.9+(sd>0?70:20)),.9,2.6)}
 hairM=surfMesh(joinS(H_));
 // behind her head: another book, open all the way round. Its far edges are out of the light
 const NF=70;haloM=surfMesh(joinS([[37,104,-24,NF,0],[33,66,-17,NF,.5]].map(([r0,r1,z0,nf,ph],t)=>surf(low?nf*6:nf*16,12,(u,v)=>{const a=u*TAU,f=Math.asin(Math.sin((a+ph/nf*TAU)*nf))/(Math.PI/2),r=mix(r0,r1,v)*(1+.03*Math.sin(a*nf*.5+t));return[Math.cos(a)*r,3+Math.sin(a)*r*1.04,z0-v*v*14+f*mix(.5,r1*.036,v)]},(u,v)=>{const f=Math.abs(Math.asin(Math.sin((u*TAU+ph/nf*TAU)*nf))/(Math.PI/2));return[u*nf*2,v*(r1-r0),t+4,(.25+.75*f)*mix(1,t?.35:.10,ss(.3,1,v))]}))));
 // the book open in her lap (local: x across, y up out of the pages, z down the spine)
 lapM=surfMesh(surf(140,low?20:50,(u,v)=>{const x=u*2-1,a=Math.abs(x),r=Math.min(1,a/.9),top=6.4*Math.pow(Math.sin(Math.min(1,r*1.08+.015)*Math.PI*.60),.62)*(1-.32*r);return a<.9?[Math.sign(x)*r*37,top,(v-.5)*30]:[Math.sign(x)*(37+.6*Math.sin((a-.9)*10*Math.PI)),mix(4.05,-1,(a-.9)*10),(v-.5)*30]},(u,v)=>{const a=Math.abs(u*2-1);return[a<.9?.5:a*9,a<.9?v*30:(a-.9)*52,1,a<.9?.9:.8]}));
 // the belt slit into ribbons: one printed road that parts, spreads into a fan and is gathered between her fingers (see RIB below)
 ribP=prog('ribbon',RIB_VS,RIB_FS);
 {const NR=low?150:320,NT=low?2:4,p=[],n=[],a=[];for(let j=0;j<=NR;j++){const s=RIB.s0*Math.pow(RIB.s1/RIB.s0,j/NR),d=s*.004,c=RIB.at(s),e=RIB.at(s+d),k=1/Math.hypot(e[0]-c[0],e[1]-c[1],e[2]-c[2]);for(let i=0;i<=NT;i++){p.push(...c);n.push((e[0]-c[0])*k,(e[1]-c[1])*k,(e[2]-c[2])*k);a.push(i/NT-.5,s,RIB.row(s),RIB.wav(s))}}
 ribM=mesh({attrs:[{data:new Float32Array(p),size:3},{data:new Float32Array(n),size:3},{data:new Float32Array(a),size:4}],idx:grid(NT,NR).idx,inst:{vecs:3,max:RIB.N,data:RIB.inst()}});ribM.n=RIB.N}
 // printing rollers: rooms engraved round a drum. i0 centre, radius | i1 axis, half length | i2 rotation, print, -, -
 rolP=prog('roller',`layout(location=0) in vec2 g;layout(location=1) in vec4 i0;layout(location=2) in vec4 i1;layout(location=3) in vec4 i2;out vec3 P;out vec3 N;out vec3 q;flat out vec2 f;
 void main(){float a=g.x*TAU;vec3 x=i1.xyz,y=normalize(cross(abs(x.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.),x)),z=cross(x,y);float cap=step(.94,abs(g.y*2.-1.));float R=i0.w*mix(1.,.0,cap*step(.97,abs(g.y*2.-1.)));N=mix(y*cos(a)+z*sin(a),x*sign(g.y-.5),cap*.9);P=i0.xyz+(y*cos(a)+z*sin(a))*R+x*(clamp(g.y*2.-1.,-.95,.95)/.95)*i1.w;q=vec3(g.x+i2.x,(clamp(g.y*2.-1.,-.95,.95)/.95)*i1.w,cap);f=vec2(i2.y,TAU*i0.w/2.35);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 N;in vec3 q;flat in vec2 f;out vec4 o;uniform sampler2DArray prints;void main(){float v=q.x*floor(f.y+.5),lu=q.y/3.75+.5,u=(fract(lu)-.5)*1.172+.5;vec3 c=wallp(q.y*2.1,fwidth(q.y*2.1))*.75;if(abs(u-.5)<.5&&abs(lu-.5)<4.5){float k=fract(v);float e=min(min(u,1.-u)*3.2,min(k,1.-k)*2.);c=textureGrad(prints,vec3(1.-u,k,f.x),vec2(dFdx(u),dFdx(v)),vec2(dFdy(u),dFdy(v))).rgb*1.05;c=mix(BK,c,smoothstep(.02,.05,e));}c=mix(c,OX,q.z);o=vec4(fogged(lit(c,normalize(N),P,1.)+c*.12,P),1.);}`);
 const RG=grid(low?40:72,16);rolM=mesh({attrs:[{data:RG.uv,size:2}],idx:RG.idx,inst:{vecs:3,max:12}});
 // the floor of a fold in her lap: drifts of paper
 gndP=prog('ground',`layout(location=0) in vec2 g;uniform mat4 M;out vec3 P;out vec3 q;float hh(vec2 p){return sin(p.x*.021)*cos(p.y*.017+1.)*2.2+sin(p.x*.07+p.y*.05)*.5;}
 void main(){float r=pow(g.y,2.6)*2600.,a=g.x*TAU;vec2 p=vec2(cos(a),sin(a))*r;float k=smoothstep(14.,90.,r);q=vec3(p.x,hh(p)*k+pow(max(0.,abs(p.y)-120.)*.02,2.)*.5,p.y);P=(M*vec4(q,1.)).xyz;gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 q;out vec4 o;uniform vec3 show;${SHEETS}void main(){float al=smoothstep(2500.,700.,length(q.xz));if(al*max(show.x,show.y)<.004)discard;vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,P)>0.)n=-n;vec2 p=mat2(.8,.6,-.6,.8)*q.xz;vec3 a=sheets(q.z+sin(q.x*.05)*3.,fwidth(q.z)),b=sheets(p.x*.9,fwidth(p.x));float ln=max(a.x*a.z,b.x*b.z);vec3 c=mix(BK*1.3,OX*.7,a.y*b.y)*show.z;c=mix(c,CU*.42,ln*.5);
  // first only the threads stand out of the cloth, then the cloth is nothing but threads
  al*=mix(show.y*smoothstep(.12,.6,max(ln,.75-a.y*b.y*1.6)),1.,show.x);o=vec4(fogged(lit(c,n,P,.9),P),al);}`);
 const GG=grid(90,46);gndM=mesh({attrs:[{data:GG.uv,size:2}],idx:GG.idx});
 // the dark itself carries the wallpaper, almost too faint to see. From bar 99 a giant book stands in it, open behind her:
 // both its pages are the room, and the next one has her in it already
 const SKYV=`uniform vec4 ray0,rayx,rayy;out vec3 d;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;d=ray0.xyz+rayx.xyz*p.x+rayy.xyz*p.y;gl_Position=vec4(p,1.,1.);}`,
 // sk: stripe strength, stripes per radian, phase, glow
  DARK=`in vec3 d;out vec4 o;uniform vec4 sk;
 vec3 dark(vec3 v){float az=atan(v.x,-v.z),x=az*sk.y+sk.z,w=fwidth(x);w=w>2.?.01:w;float s=strp(x,w)*smoothstep(1.,.75,abs(v.y));
  float g=pow(max(0.,dot(v,normalize(vec3(-.5,-.35,-.6)))*.5+.5),3.);vec3 c=mix(BK*.55,fog.rgb*1.5,g)+sk.w*mix(vec3(.10,.018,.028),vec3(.05,.007,.013),s)*(.35+.65*g);return c*(1.-.35*s*sk.x);}`;
 skyP=prog('sky',SKYV,DARK+`void main(){o=vec4(dark(normalize(d))+(h1(gl_FragCoord.xy)-.5)/255.,1.);}`);
 skyP.book=prog('giant book',SKYV,DARK+`uniform vec4 ey,tu;uniform sampler2DArray prints;
 // ey: the eye over the giant book, in page units (x from the spine, y up, z off the page); w how much of the book is there
 // tu: how far its page has turned 0..1; the print on that page, on the next one, on the left one
 const float WD=1.72,YB=-.72,YT=.50,ZQ=.30;          // page width, foot, head; how low the turning sheet stays
 const vec3 WC=vec3(.385,.255,.150);                 // cream by lamplight
 float cr(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
 vec2 arc(float a0,float a1,float K){return(vec2(sin(a1),-cos(a1))-vec2(sin(a0),-cos(a0)))/K;}
 // the Lady as a small engraving: q.y 0 floor .. 1 crown. Same ruff, same halo, same book; the lamp stands on her left hand
 vec4 lady(vec2 q){float w=max(fwidth(q.x),1e-4);vec2 h=q-vec2(0.,.83),f=h/vec2(.068,.098);float r=length(h),a=atan(h.x,h.y)/TAU*34.,aw=34.*w/(TAU*max(r,.02)),z=abs(fract(a)-.5)*2.;
  float hw=.105+.16*smoothstep(.70,.44,q.y)+.36*pow(clamp(1.-q.y/.42,0.,1.),1.6);
  float ha=smoothstep(w,-w,r-.325-.026*z),go=smoothstep(w,-w,abs(q.x)-hw)*smoothstep(w,-w,q.y-.70+.9*q.x*q.x)*smoothstep(-w,w,q.y),fa=smoothstep(1.+w*12.,1.-w*12.,length(f));
  float hx=.112+.10*smoothstep(.86,.40,q.y),hr=max(smoothstep(1.+w*8.,1.-w*8.,length((h+vec2(0.,.01))/vec2(.108,.142))),smoothstep(w,-w,abs(q.x)-hx)*smoothstep(-w,w,abs(q.x)-hx+.085)*smoothstep(.36,.42,q.y+.12*abs(q.x))*step(q.y,.84));
  float ln=mix(smoothstep(.34-aw,.34+aw,z),.6,smoothstep(.5,1.,aw)),gx=q.x/hw*8.,gw=fwidth(gx),id=h1(vec2(floor(a),3.)),ig=h1(vec2(floor(gx),7.));
  vec3 c=mix(mix(OX*.55,WC*.92,step(.62,id)),BK*.8,ln)*mix(.35,1.,smoothstep(.12,.32,r));
  c=mix(c,mix(mix(OX*.62,WC*.85,step(.66,ig)),BK,mix(smoothstep(.42-gw,.42+gw,abs(fract(gx)-.5)*2.),.6,smoothstep(.5,1.,gw)))*(.55+.45*smoothstep(-.6,.5,q.x/hw)),go);
  float gh=q.x*70.;c=mix(c,mix(CR*.9,BK,smoothstep(.2,.6,abs(fract(gh+2.*q.y)-.5)*2.)),hr);
  // the ruff, then her face: half of it in the lamp's light, looking down at the page
  vec2 u=(q-vec2(0.,.705))/vec2(.150,.040);float ru=smoothstep(1.+w*14.,1.-w*14.,length(u)),rx=atan(u.x,u.y+1.9)*9.,rw=fwidth(rx);c=mix(c,mix(WC*.95,CR*.8,mix(smoothstep(.5-rw,.5+rw,abs(fract(rx)-.5)*2.),.5,smoothstep(.5,1.,rw)))*(.6+.4*smoothstep(-.9,.6,u.x)),ru);
  float nx=.012*smoothstep(.02,-.022,h.y)*step(-.024,h.y),lt=smoothstep(-w,w,h.x-nx+.004);vec3 fc=mix(vec3(.185,.052,.034),vec3(.345,.135,.072),lt);
  vec2 e=vec2(abs(h.x)-.031,h.y-.004);float ey_=smoothstep(w,-w,abs(e.y-13.*e.x*e.x+.003)-.0035)*smoothstep(w,-w,abs(e.x)-.017),br=smoothstep(w,-w,abs(e.y+7.*e.x*e.x-.027)-.003)*smoothstep(w,-w,abs(e.x)-.021),li=smoothstep(w,-w,length(vec2(h.x/2.6,h.y+.052))-.0065);
  fc=mix(fc,BK,max(ey_,br*.8));fc=mix(fc,vec3(.22,.02,.025),li);c=mix(c,fc,fa);
  vec2 k=q-vec2(.01,.285);float bo=smoothstep(w,-w,max(abs(k.x)-.150,abs(k.y-.22*abs(k.x)+.9*k.x*k.x)-.040));c=mix(c,WC*mix(.95,1.12,step(0.,k.x))*(1.-.6*smoothstep(.014,.0,abs(k.x)))*(1.-.62*step(max(abs(abs(k.x)-.078)-.048,abs(k.y-.22*abs(k.x)+.9*k.x*k.x)-.022),0.)),bo);
  return vec4(c,max(max(ha,go),max(hr,ru)));}
 // a giant page: p = distance from the spine, height. L its print, fl 1 the mirrored room she is in, bk 1 the bare back of the sheet, l light
 vec3 plate(vec2 p,float L,float fl,float bk,float l){
  vec2 a=vec2(.05,YB+.08),b=vec2(WD-.085,YT-.065),u=(p-a)/(b-a),w=max(fwidth(p),vec2(1e-5)),e=min(p-a,b-p)/w;
  float in_=smoothstep(-.5,.5,e.x)*smoothstep(-.5,.5,e.y);
  vec3 t=texture(prints,vec3(mix(mix(.057,.807,u.x),mix(.770,.020,u.x),fl),mix(.2,1.,u.y),L)).rgb;float g=dot(t,vec3(.42,.46,.12)),k=pow(smoothstep(.0,.42,g),.85);
  // two inks; cream only where the lamp is, a little teal where the night comes in
  vec3 c=mix(BK*.8,vec3(.150,.019,.028),k)+CU*vec3(.26,.20,.14)*smoothstep(.40,.85,g)+TE*(.06+.9*g)*smoothstep(.01,.06,t.b-t.r);
  float lk=0.;if(fl>.5){vec4 y=lady((p-vec2(.625,-.47))/.50);c=mix(c,y.rgb*.72,y.a);k=mix(k,clamp(dot(y.rgb,vec3(1.6))+.25,0.,1.),y.a);lk=y.a;}
  // paper: the margin, and the whole back, where the print shows through
  vec3 pa=vec3(.188,.113,.068);float gh=mix(.8,k,in_);c=mix(mix(pa*.62,c,in_),pa*(.54+.54*gh),bk);
  // engraved: a line for every small step up the page, solid in the darks, a hair in the lights. They bend with the sheet
  float y=p.y*92.,wy=fwidth(y),tk=mix(1.1,.12,clamp(mix(mix(.72,k,in_),.55+.3*gh,bk)*l,0.,1.)),h=abs(fract(y)-.5)*2.,ik=mix(smoothstep(tk+wy,tk-wy,h),min(tk,1.),smoothstep(.32,.62,wy));
  c*=mix(1.12,mix(mix(.84,mix(.55,.80,lk),in_),.80,bk),ik);
  float ed=min(WD-p.x,min(YT-p.y,p.y-YB)),ew=max(w.x,w.y);c=mix(c,CU*.26,smoothstep(1.9*ew,.9*ew,ed)*.8);
  return c*l*mix(.26,1.,smoothstep(0.,.36,p.x));}
 void main(){vec3 v=normalize(d),c=dark(v);
  vec2 p=ey.xy+v.xy*(ey.z/max(-v.z,.02)),wp=max(fwidth(p),vec2(1e-5));float k=tu.x,rt=step(0.,p.x),ax=abs(p.x),dn=step(.9999,k),on=step(1e-4,k)*(1.-dn);
   // the sheet: an arc hinged on the spine, leaving it at a0 and ending at a1, in a space where height is stretched by 1/ZQ. Its head runs ahead of its foot
   float kk=clamp(k+.07*sin(PI*k)*v.y/max(.05,length(v.xz)),0.,1.),a0=PI*smoothstep(.12,1.,kk),K=max(min(1.9*smoothstep(0.,.45,kk),1.1*(PI-a0)),1e-3)/WD,a1=a0+K*WD;
   vec2 E2=vec2(ey.x,ey.z/ZQ),D2=vec2(v.x,v.z/ZQ),n0=vec2(-sin(a0),cos(a0)),EP=arc(a0,a1,K),RP=arc(a0,a0+K*min(WD,max(0.,(PI*.5-a0)/K)),K);
   // the light changes while it passes, and it throws a soft shadow ahead of itself
   float eh=EP.y*ZQ,rh=RP.y*ZQ,xe=ey.x+(EP.x-ey.x)*ey.z/(ey.z-eh),xr=ey.x+(RP.x-ey.x)*ey.z/(ey.z-rh);
   float sR=exp(-max(0.,p.x-xr)/(.06+.9*rh))*smoothstep(0.,.03,rh),sL=exp(-max(0.,xe-p.x)/(.06+.9*eh))*smoothstep(0.,.03,eh)*smoothstep(PI*.5,PI*.7,a1);
   float lt=mix(1.,mix((1.-.32*smoothstep(.12,.5,k))*(1.-.62*sL),mix(.55,1.,smoothstep(.2,.55,k))*(1.-.78*sR),rt),on);
   vec3 b=c*.8,pg=plate(vec2(ax,p.y),mix(mix(tu.w,tu.y,dn),mix(tu.y,tu.z,step(1e-4,k)),rt),rt*step(1e-4,k),dn*(1.-rt),lt);
   // the leaves under it, each a little further out than the last, and the board
   float bx=max(max(ax-WD-.105,p.y-YT-.022),YB-.022-p.y),bw=fwidth(bx),hd=smoothstep(.5,-.5,(p.y-YT)/wp.y)*smoothstep(-.5,.5,(p.y-YB)/wp.y),fe=(ax-WD)/.016,fw=fwidth(fe),fq=fract(fe);
   vec3 lf=vec3(.150,.090,.055)*(1.-.62*clamp((ax-WD)/.08,0.,1.))*mix(mix(.42,.95,smoothstep(0.,.8,fq))+1.1*smoothstep(1.-.16-fw,1.-.16,fq)*smoothstep(1.,1.-fw,fq),.85,smoothstep(.35,.8,fw));
   b=mix(b,mix(vec3(.060,.008,.013),lf,smoothstep(.5,-.5,(ax-WD-.080)/wp.x)*hd),smoothstep(bw*.5,-bw*.5,bx));
   b=mix(b,pg,smoothstep(.5,-.5,(ax-WD)/wp.x)*hd);
   if(on>0.){float A=K*dot(D2,D2)*.5,Q=K*dot(E2,D2)-dot(D2,n0),C=K*dot(E2,E2)*.5-dot(E2,n0),ds=Q*Q-4.*A*C,cv=clamp(ds/max(fwidth(ds),1e-6),0.,1.),r=sqrt(max(ds,0.));Q=-.5*(Q+(Q<0.?-r:r));
    float t1=Q/A,t2=C/(abs(Q)<1e-6?1e-6:Q);
    for(int i=0;i<2;i++){float th=i==0?max(t1,t2):min(t1,t2);vec2 h=E2+D2*th;float ph=atan(h.y,h.x)-a0;ph-=TAU*floor(ph/TAU+.5);float S=min(9.,length(h)*(abs(ph)<1e-3?1.:ph/sin(ph))),yy=ey.y+v.y*th,aa=a0+K*S;
     vec2 n=vec2(-sin(aa),cos(aa)),wq=max(fwidth(vec2(S,yy)),vec2(1e-5));float bk=step(0.,dot(n,D2)),lm=dot(n,vec2(-.6,.8))*(1.-2.*bk);
     // lit from the left; paper lets some of it through
     lm=.26+.74*max(lm,-mix(.62,.85,bk)*lm)/.8;
     b=mix(b,plate(vec2(S,yy),tu.y,0.,bk,lm),cv*step(0.,th)*step(0.,S)*smoothstep(.5,-.5,(S-WD)/wq.x)*smoothstep(.5,-.5,(yy-YT)/wq.y)*smoothstep(-.5,.5,(yy-YB)/wq.y));}
    // its cut edge, with the thickness of the paper
    vec2 n1=vec2(-sin(a1),cos(a1))*.007,FA=EP+n1-E2,FB=EP-n1-E2;float fa=cr(D2,FA)/length(FA),fb=cr(D2,FB)/length(FB),m=(fa+fb)*.5,mw=max(fwidth(m),1e-6),hw=max(abs(fa-fb)*.5,mw),yy=ey.y+v.y*length(EP-E2)/length(D2),wy=max(fwidth(yy),1e-5);
    b=mix(b,CU*mix(.36,.54,smoothstep(-.3,.6,yy)),smoothstep(hw+mw*.6,hw-mw*.6,abs(m))*step(0.,dot(D2,FA))*smoothstep(-.5,.5,(YT-yy)/wy)*smoothstep(-.5,.5,(yy-YB)/wy));}
  o=vec4(mix(c,b,ey.w)+(h1(gl_FragCoord.xy)-.5)/255.,1.);}`);
 // sleeves: pleated tubes hung on three points. Same cloth as the rest of her
 armP=prog('sleeve',`layout(location=0) in vec2 g;uniform mat4 M;uniform vec3 a0,a1,a2;out vec3 P;out vec3 N;out vec4 q;
 vec3 bz(float t){return mix(mix(a0,a1,t),mix(a1,a2,t),t);}
 vec3 at(float u,float t){vec3 T=normalize(bz(t+.01)-bz(t-.01)),n=normalize(cross(T,vec3(.31,.2,.93))),b=cross(T,n);float k=abs(sin(u*PI*17.)),r=mix(23.,10.5,smoothstep(.15,1.,t))*smoothstep(-.12,.16,t)*(1.+.05*sin(t*19.+u*6.))+2.4*pow(k,.7);return bz(t)+(n*cos(u*TAU)+b*sin(u*TAU))*r;}
 void main(){vec3 p=at(g.x,g.y),du=at(g.x+.0015,g.y)-p,dv=at(g.x,g.y+.004)-p;P=(M*vec4(p,1.)).xyz;N=mat3(M)*normalize(cross(du,dv))*.001;q=vec4(g.x*34.,g.y*150.,.8,.25+.75*abs(sin(g.x*PI*17.)));gl_Position=PV*vec4(P,1.);}`,CLOTH_FS);
 const AG=grid(low?136:340,28);armM=mesh({attrs:[{data:AG.uv,size:2}],idx:AG.idx})}
// the belt, from the press in her lap up to her hand. Local frame at the lap: x along the belt, y up, z across
const BELT=curve([[0,0,1.2,0],[120,120,1.2,0],[235,235,1.2,0],[520,516,30,3],[1500,1480,250,60],[5000,4800,1500,500],[14000,13000,3600,1300],[28000,25600,7200,1100],[42000,38000,12600,0],[62000,56500,18000,-3500],[90000,84000,24000,-16000]],true);
const beltPt=s=>BELT(s);
// ---------- the ribbons (bars 76.4-90). The belt is one printed road, cut lengthwise into 33 strips: strip 0 is the middle, +-16 the edges.
// Once a beat from bar 76.75 a cut runs ahead of us on both sides and the outermost strip left on the road comes away. The free strips lie side by side
// in a fan that curls over on the left like a wave; far ahead they are drawn together into the four gaps between her fingers.
// Everything is laid out in the belt's own frame, in units of the road's half width, so the picture is the same at every height we fly at.
const RIB=(()=>{const N=33,HN=16.5,s0=400,s1=84000,PX=3.75,PY=2.35,WE=330;
 // half width of the road; how far the strips have been gathered (0 fan .. 1 between the fingers); width of one strip on the road. The shader has the same three
 const B=s=>{const x=Math.max(0,s-700),g=.42*x*x/(x+900);return 17.4+g/Math.sqrt(1+g*g/8.1e7)},E=s=>ss(25000,60500,s),slot=s=>mix(B(s)/HN,WE,E(s));
 // rows: printed rows from the start of the belt to s (rooms keep their shape while the strips widen). wav: the same for the long waves
 const n=1200,T=new Float64Array(n+1),U=new Float64Array(n+1),L=Math.log(s1*1.05/s0);{let v=s0/PY,u=0;T[0]=v;for(let i=1;i<=n;i++){const a=s0*Math.exp(L*(i-1)/n),b=s0*Math.exp(L*i/n),m=(a+b)/2;v+=(b-a)/(PY*Math.max(1,slot(m)*1.3/PX));u+=(b-a)/Math.max(B(m),.35*m);T[i]=v;U[i]=u}}
 const look=(T,s)=>{const x=cl(Math.log(s/s0)/L*n,0,n-1e-6),i=x|0;return T[i]+(T[i+1]-T[i])*(x-i)},row=s=>s<=s0?s/PY:look(T,s),V0=row(720);
 return{N:N+1,s0,s1,B,row,wav:s=>look(U,s),
  // the belt itself, except that behind her fingers it hangs down
  at(s){if(s<61000)return beltPt(s);const p=beltPt(61000),R=9000,a=Math.min(Math.PI/2,(s-61000)/R),m=Math.max(0,s-61000-R*Math.PI/2);return[p[0]+R*Math.sin(a),p[1]+R*.3*Math.sin(a)-R*(1-Math.cos(a))-m,p[2]]},
  // the print rides with us, then slips slowly backwards under us once we are in the air
  run(b){const s=BELTS(Math.min(b,86)),v=row(s);return(v<V0?v:V0+(v-V0)*.90)+.35/PY},
  fog:b=>Math.min(FOGN(b)*mix(1,.6,ss(77.8,79.4,b)),.0011),
  taut:b=>ss(83.1,84.4,b),
  lift(b){const h=HANDP(b);return[(h[0]*BX[0]+h[2]*BX[2])*1000,h[1]*1000,(h[0]*BZ[0]+h[2]*BZ[2])*1000,BELTS(b)]},
  inst(){const d=new Float32Array(N*12+12),D=Math.PI/180;
   // the section of the fan: walk outward from the middle, turning upward. Left it breaks over like a wave, right it is a bank
   const sec=(k,sg)=>{let z=0,y=0,a=0;const m=k*20;for(let j=0;j<m;j++){const q=(j+.5)/320;a=sg<0?172*D*Math.pow(ss(.16,1.15,q),.9):82*D*ss(.25,1.1,q);const st=(sg<0?mix(1.7,2.7,ss(.2,.7,q)):1.95)/320;z+=Math.cos(a)*st;y+=Math.sin(a)*st}return[z*sg,y,a*sg]};
   for(let k=0;k<N;k++){const i=k-16,m=Math.abs(i),sg=i<0?-1:1,bar=76.75+(16-m)*.25,[z,y,a]=sec(m,sg),h=H(i*3.7+40.3),h2=H(i*9.1+7.7);
    // the gap it ends in, and its place in the stack there: [first, last, z, y] relative to the belt between fore and middle finger
    const G=[[-16,-12,-10800,900],[-11,-6,-5600,1000],[-5,5,-600,700],[6,16,5000,-5600]].find(g=>i<=g[1]),t=(i-(G[0]+G[1])/2);
    d.set([i,bar,Math.log(BELTS(bar)),h, z,y,a,h2, G[2]+t*190,G[3]+Math.abs(t)*60,(i<-11?.3+.9*h2:i<-5?.1+.75*h2:i%5==2||i==-3?.55:0),0],k*12)}
   d[N*12]=17;return d}}})();
const RIB_VS=`layout(location=0) in vec3 g;layout(location=1) in vec3 n;layout(location=2) in vec4 a;layout(location=3) in vec4 i0;layout(location=4) in vec4 i1;layout(location=5) in vec4 i2;
 uniform mat4 M;uniform vec4 tm;uniform vec4 lift;out vec3 P;out vec3 N;out vec4 q;out vec4 e;flat out vec4 k;
 // tm: bar, printed rows gone by, tightness, fog | a: place across the strip, s, printed rows, long waves | i0: strip, bar of its cut, ln s of the cut, seed | i1: place in the fan z y, bank, seed | i2: place between the fingers z y, height of the arch
 float B0(float s){float x=max(0.,s-700.),u=.42*x*x/(x+900.);return 17.4+u/sqrt(1.+u*u/8.1e7);}
 // seen from the ground the road must narrow with distance: early on its width ahead of us is held under a straight wedge
 float Bs(float s){float r=B0(s),x=max(0.,s-lift.w),l=B0(max(lift.w,300.))+x*mix(.10,.5,smoothstep(77.2,79.8,tm.x));return r*l/pow(r*r*r+l*l*l,1./3.)*mix(1.26,1.,smoothstep(0.,1.,x/(.3*lift.w+1.)));}
 float Es(float s){return smoothstep(25000.,60500.,s);}
 // strip 17: a piece of the night, hung in front of the hand while it stands in the open behind the press, before the haze and the fan can cover it
 void dark(){N=vec3(0.,1.,0.);q=e=vec4(0.);k=vec4(9.);P=(M*vec4(50000.,mix(-2000.,40000.,clamp(log(a.y/400.)*.4,0.,1.)),mix(-19800.,14000.,a.x+.5),1.)).xyz;gl_Position=tm.x<78.9?PV*vec4(P,1.):vec4(0.,0.,2.,1.);}
 float cut(float s,float bar,float l0,float m){return smoothstep(0.,3.1+1.7*m,l0+(tm.x-bar)*8.-log(s))*smoothstep(730.,1700.,s);}
 vec3 off(float s,float ph,float t,out float bk,out float W){float B=Bs(s),E=Es(s),m=abs(i0.x)/16.,D=cut(s,i0.y,i0.z,m),tt=res.w*.35,un=tm.z,lo=1.-.85*un;
  vec2 f=mix(i1.xy,vec2(i0.x*.112,.34*m*m*(1.-.3*E)),un);float b=mix(i1.z,sign(i0.x)*.42*m,un);
  float w1=sin(ph*1.75+m*1.0-tt+(i0.x<0.?1.3:0.)),w2=sin(ph*2.9+m*1.7-tt*1.4+1.2*i1.w);
  f+=D*lo*vec2(.045*w2,.085*w1+.018*w2)*(.35+.65*m);b+=D*lo*(.22*cos(ph*1.75+m*1.0-tt+.5)+.14*(i0.w-.5)+.08*w2);
  float sl=B/16.5;vec2 p=mix(vec2(i0.x*sl,0.),f*B,D);W=sl*mix(1.,1.62,D);
  float ar=smoothstep(33000.,46000.,s)*smoothstep(61000.,47000.,s)*(1.-un);
  p=mix(p,i2.xy,E);p.y+=ar*(.72+i2.z*D)*6500.;W=mix(W,330.,E)*(1.+.25*ar);bk=mix(D*b,.35*sign(i0.x),E);
  return vec3(0.,p.y+t*W*sin(bk)+D*W*.24*(t*t-.08),p.x+t*W*cos(bk));}
 void main(){if(i0.x>16.5){dark();return;}float s=a.y,t=a.x,b,W,b2,W2,ds=s*.02,B=Bs(s),sl=mix(B/16.5,330.,Es(s)),m=abs(i0.x)/16.;vec3 o=off(s,a.w,t,b,W),o2=off(s+ds,a.w+ds/max(B,.35*s),t,b2,W2);
  vec3 p=g+o;p.y+=mix(-.6,.8,smoothstep(715.,740.,s));p+=lift.xyz*smoothstep(36000.,60000.,s);P=(M*vec4(p,1.)).xyz;
  float me=cut(s,i0.y,i0.z,m),nx=m>.99?1.:cut(s,i0.y-.25,i0.z,m+.0625);
  N=mat3(M)*cross(vec3(0.,sin(b)+me*.5*t,cos(b)),n*ds+o2-o)/ds;
  q=vec4(t,(i0.x+t*mix(1.,1.06,smoothstep(1000.,1500.,s)))*min(1.,sl/3.75),a.z-tm.y,s);
  e=i0.x>.5?vec4(me,nx,me,W):i0.x<-.5?vec4(nx,me,me,W):vec4(cut(s,80.5,i0.z-.1,.0625),cut(s,80.5,i0.z-.1,.0625),0.,W);
  k=vec4(i0.w,i1.w,i0.x,0.);gl_Position=PV*vec4(P,1.);}`;
const RIB_FS=`in vec3 P;in vec3 N;in vec4 q;in vec4 e;flat in vec4 k;out vec4 o;uniform sampler2DArray prints;uniform vec4 tm;
 // the night behind everything, exactly as the sky shader paints it: far strips sink into it, and strip 17 is made of it
 vec3 night(vec3 v){float x=atan(v.x,-v.z)*5.5,w=fwidth(x),s=strp(x,w>2.?.01:w)*smoothstep(1.,.75,abs(v.y)),g=pow(max(0.,dot(v,normalize(vec3(-.5,-.35,-.6)))*.5+.5),3.);
  return(mix(BK*.55,fog.rgb*1.5,g)+.16*mix(vec3(.10,.018,.028),vec3(.05,.007,.013),s)*(.35+.65*g))*(1.-.35*s);}
 void main(){vec3 nt=night(normalize(P));if(k.x>8.){if(h1(gl_FragCoord.xy)<smoothstep(77.9,78.9,tm.x))discard;o=vec4(nt+(h1(gl_FragCoord.xy)-.5)/255.,1.);return;}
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
  vec2 in2=smoothstep(-w*.5,w*.5+1e-5,min(f,1.-f));float in_=mix(in2.x*in2.y,.726,smoothstep(.30,.75,max(w.x,w.y)));
  vec3 col=mix(pa,im,in_);
  // sprocket marks down both margins
  float sp=q.z*5.,sw=fwidth(sp),sx=abs(x-.5);col=mix(col,k.x>.94?BK:CU*.34,band(sp,.28,.72,sw)*smoothstep(.438-ew*.5,.438+ew*.5,sx)*(1.-smoothstep(.468-ew*.5,.468+ew*.5,sx))*far*(1.-smoothstep(.008,.02,ew)));
  // some strips are wallpaper
  float ty=step(.62,k.y)*far;
  if(ty>0.){float x4=x*(k.y>.8?4.:3.),st=strp(x4,fwidth(x4));vec3 A=k.y>.93?CU*.40:k.y>.8?OX*.85:BK*1.8,Bc=k.y>.93?OX*.5:k.y>.8?BK*1.2:OX*.5;col=mix(col,mix(A,Bc,st),ty);im*=1.-ty;}
  // cut edges
  float lw=max(.012,ew*1.2),ed=max((1.-smoothstep(lw-ew*.5,lw+ew*.5,x))*e.x,(1.-smoothstep(lw-ew*.5,lw+ew*.5,1.-x))*e.y)*mix(1.,.22,smoothstep(.02,.12,ew))*mix(smoothstep(77.3,77.7,tm.x),1.,smoothstep(700.,1000.,q.w));
  float ao=mix(1.,mix(.45,1.,smoothstep(0.,.35,k.z<0.?1.-x:x)),e.z*.8);
  col=mix(col,BK*1.5+OX*.12,un);
  float kd=max(0.,(dot(n,key.xyz)+keyC.w)/(1.+keyC.w));vec3 Li=keyC.rgb*key.w*ink(kd)*mix(.35,1.,ao)+(amb.rgb+vec3(.26,.105,.075)*ink(max(0.,.35-.65*n.y)))*ao;float rf=pow(1.-max(0.,dot(n,normalize(-P))),3.);
  vec3 r=col*1.4*Li+im*in_*.44*(1.-un)+rim.rgb*rim.w*rf*.10*ao;r=max(r,0.);
  r=mix(r,CU*(.16+.42*key.w*mix(.35,1.,kd)),ed);
  o=vec4(mix(r,nt,1.-exp(-length(P)*tm.w)),1.);}`;
