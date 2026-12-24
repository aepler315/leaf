// ---------- her face, as a landscape. A height field z=F(x,y) (tools/bake_face.mjs) drawn as one warped grid of stacked sheets.
// Face units: 1 = 1000 world units, origin midway between the eyes, +x viewer's right, +y up, +z out of the face.
const FACE_GLSL=`
uniform sampler2D uH;uniform vec4 uHD; // heights; (columns-1)/2, y of row 0, texel size, rows-1
// cubic B-spline of the height map: z, dz/dx, dz/dy. Smooth however close the camera comes
vec3 faceH(vec2 p){vec2 q=vec2(p.x/uHD.z+uHD.x,(p.y-uHD.y)/uHD.z);q=clamp(q,vec2(1.),vec2(uHD.x*2.-2.,uHD.w-2.));vec2 i=floor(q),f=q-i,e=1.-f;ivec2 I=ivec2(i);
 vec4 wx=vec4(e.x*e.x*e.x,3.*f.x*f.x*f.x-6.*f.x*f.x+4.,-3.*f.x*f.x*f.x+3.*f.x*f.x+3.*f.x+1.,f.x*f.x*f.x)/6.,dx=vec4(-e.x*e.x,3.*f.x*f.x-4.*f.x,-3.*f.x*f.x+2.*f.x+1.,f.x*f.x)*.5;
 vec4 wy=vec4(e.y*e.y*e.y,3.*f.y*f.y*f.y-6.*f.y*f.y+4.,-3.*f.y*f.y*f.y+3.*f.y*f.y+3.*f.y+1.,f.y*f.y*f.y)/6.,dy=vec4(-e.y*e.y,3.*f.y*f.y-4.*f.y,-3.*f.y*f.y+2.*f.y+1.,f.y*f.y)*.5;
#define FR(j) vec4(texelFetch(uH,I+ivec2(-1,j),0).r,texelFetch(uH,I+ivec2(0,j),0).r,texelFetch(uH,I+ivec2(1,j),0).r,texelFetch(uH,I+ivec2(2,j),0).r)
 mat4 m=mat4(FR(-1),FR(0),FR(1),FR(2));vec4 rx=wx*m,rd=dx*m;return vec3(dot(rx,wy),dot(rd,wy)/uHD.z,dot(rx,dy)/uHD.z);}
float fvn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y)-.5;}
// sheets are stacked along a tilted axis that bends back over the forehead, so their edges sweep across the forms instead of ringing them
const vec2 SAX=vec2(.70,.714); // y, z
float lipP(float x){float t=abs(x)/7.1,g=(t-.36)/.19;return -21.2+.80*t*t+.30*exp(-g*g);}
float faceX(vec2 p){float b=max(p.y-11.,0.),u=p.y-lipP(p.x);return .024*b*b+(1.05*smoothstep(.2,4.8,p.y)+.65*smoothstep(-6.8,-2.6,p.y))*(1.-smoothstep(4.5,19.,p.y))*(1.-smoothstep(2.5,8.,abs(abs(p.x)-8.4)))+1.7*smoothstep(-1.15,.0,u)*(1.-smoothstep(1.,12.,u))*(1.-smoothstep(4.6,8.6,abs(p.x)))+.9*smoothstep(-10.9,-7.6,p.y)*(1.-smoothstep(-7.,4.,p.y))*exp(-p.x*p.x*.16);}
float faceS(vec2 p,float z){return 1000.*(SAX.y*z+SAX.x*p.y+faceX(p))+150.*fvn(p*.45)+34.*fvn(p*1.9+7.);}
// direction in which the level rises: x and y of the stacking axis at p (its z is SAX.y)
vec2 faceA(vec2 p){float c=faceX(p);return vec2(faceX(p+vec2(.1,0.))-c,faceX(p+vec2(0.,.1))-c)*10.+vec2(0.,SAX.x);}
// one staircase octave: x = (level, slope multiplier), s = step, r = share of the step that is riser, w = strength.
// The tread is nearly flat, the riser steep. Never rises above the original
void stair(inout vec2 x,float s,float r,float w){float u=x.x/s,n=floor(u),f=u-n;const float a=.16;float q=clamp((f-1.+r)/r,0.,1.);
 x.y*=mix(1.,a+(1.-a)*6.*q*(1.-q)/r,w);x.x=mix(x.x,(n+a*f+(1.-a)*q*q*(3.-2.*q))*s,w);}
// the great cliffs: straight walls and flats that meet in creases. With a vertex on every crease the mesh is exact, also along the skyline
void cliff(inout vec2 x,vec2 c){float u=x.x/1280.,n=floor(u),f=u-n,r=c.x;const float a=.16;float q=clamp((f-1.+r)/r,0.,1.);
 x.y*=mix(1.,a+(1.-a)/r*smoothstep(0.,.14,q)*smoothstep(1.,.93,q),c.y);x.x=mix(x.x,(n+a*f+(1.-a)*q)*1280.,c.y);}
float lod(float s,float px){return smoothstep(2.6,6.2,log2(s/px));}
// the 1280 octave is real geometry while the mesh can carry it (walls that are already steep are left alone); smaller steps are only light and shadow.
// q = level climbed between two neighbouring vertices: a riser always spans at least two of them, or the step fades out.
// av = room between the skin and the eyeball under it: no terrace may cut deeper, whether the eye is open or shut.
// Returns the riser's share of the step and the strength
vec2 cliffW(float px,vec2 G,float q,float av){float m=max(1.,length(G)*.0009),l=log2(px*m*m),n=2.3*q/1280.;return vec2(min(max(clamp(.13*exp2(l*.5),.2,.5),n),.62),min(.78*smoothstep(5.2,3.8,l)*smoothstep(.85,.5,n),.75*av));}
float room(vec2 p,float z){float r=length(vec2(abs(p.x)-8.4,p.y));return max(0.,min(.45+2.*max(0.,r-5.9),z+3.1-(r<5.2?sqrt(27.04-r*r):(5.2-r)*4.)-.08));}
// near the camera the throat and the underside of the jaw are quarried away in great uneven bays (only ever downward), so nothing there is symmetrical
float bayF(vec2 p){float n=fvn(p*vec2(.115,.17)+vec2(3.7,1.3))+.5+.35*fvn(p*vec2(.31,.40)+9.);return -3.4*smoothstep(.34,.86,n)*smoothstep(-22.,-30.,p.y);}
vec3 skin(vec2 p,float k){vec3 g=faceH(p);if(k>0.&&p.y<-22.){float c=bayF(p);g+=k*vec3(c,(bayF(p+vec2(.05,0.))-c)*20.,(bayF(p+vec2(0.,.05))-c)*20.);}return g;}
float bayK(float d){return 1.-smoothstep(9000.,20000.,d);}
`;
const FACE_LID=`
// lid edges, x = offset from the eye centre toward the outer corner (same formulas in JS below)
float lidS(float x){float t=clamp((x+5.2)/10.6,0.,1.);return mix(-.55,.5,t)-7.2*t*(1.-t)*(1.-.12*(t-.5));}
float lidU(float x,float o){float t=clamp((x+5.2)/10.6,0.,1.),s=lidS(x);return mix(s,mix(-.55,.5,t)+1.2*pow(4.*t*(1.-t),.72)*(1.+.22*(.5-t)),o);}
float lidL(float x,float o){float t=clamp((x+5.2)/10.6,0.,1.);return lidS(x)-.5*t*(1.-t)*o;}
`;
const FACE_VS=`layout(location=0) in vec2 aG;uniform mat4 uM;uniform vec4 uF,uA,uE,uO;out vec3 vf;out vec3 p;out vec3 vs;
// rings round the camera's foot point, radius a*sinh(b*s); denser in angle toward where the camera looks
void main(){float t=(aG.x*2.-1.)*PI,c=cos(t),r=uF.z*sinh(uF.w*aG.y);vs=vec3(uF.w*uA.w*sqrt(r*r+uF.z*uF.z),TAU*uA.z*r*(1.-uA.y*c),0.);t+=uA.x-uA.y*sin(t);vec2 d=vec2(cos(t),sin(t)),lo=vec2(-uHD.x*uHD.z,uHD.y),hi=vec2(uHD.x*uHD.z,uHD.y+uHD.w*uHD.z),f=clamp(uF.xy+r*d,lo,hi);
 vec3 g=faceH(f);p=(uM*vec4(f,g.x,1.)).xyz;vs.z=bayK(length(p));g=skin(f,vs.z);
 vec2 G=1000.*(SAX.y*g.yz+faceA(f)),x=vec2(faceS(f,g.x),1.);float h=x.x,gl=max(length(G),1.);vec2 qq=vec2(dot(G,d)*vs.x,(G.x*d.y-G.y*d.x)*vs.y);float q=length(qq);
 vec2 cw=cliffW(length(p)*uE.x/360.,G,q,room(f,g.x));
 // pull the vertex onto the nearest lip or foot of a cliff, along the slope, so that its edges are edges of the mesh and never teeth.
 // Half the summed climb of both grid directions is the reach at which the chosen vertices always form one unbroken chain, whichever way the diagonals run
 if(cw.y>.003){float u=h/1280.,n=floor(u),v=1.-cw.x,e=u-n,T=(e<v*.5?n:e<(1.+v)*.5?n+v:n+1.)*1280.-h;if(abs(T)<.62*(abs(qq.x)+abs(qq.y))){f=clamp(f+G/(gl*gl)*T,lo,hi);g=skin(f,vs.z);h=faceS(f,g.x);x=vec2(h,1.);}}
 cliff(x,cw);float z=g.x+(x.x-h)/(1000.*SAX.y);vf=vec3(f,z);p=(uM*vec4(f,z,1.)).xyz;gl_Position=PV*vec4(p,1.);}`;
const FACE_FS=`uniform sampler2D uQ;uniform mat4 uM;uniform vec4 uF,uE,uO;uniform vec3 uK;in vec3 vf;in vec3 p;in vec3 vs;out vec4 o;
// sheet edges at step s: a band of width th at the top of each step
float edge(float h,float s,float w,float th){return band(h/s,1.-th,1.,w/s);}
// how dark a step is: at the back of its flat, under the cliff above, and at the foot of that cliff
float shade(float h,float s,float r,float k){float q=fract(h/s),v=1.-r,up=smoothstep(v-.02,v+.02,q);return k*mix(smoothstep(0.,v,q)*.75,.65*(1.-smoothstep(v,v+.5*r,q)),up);}
// the lit lip of a cliff, drawn from the smooth level so that the triangles cannot break it up
float lipL(float h,float s,float w,float q){float d=abs(fract(h/s+.5)-.5)*s,m=max(max(16.,1.1*w),.22*q);return (1.-smoothstep(m*.55,m,d))*(1.-smoothstep(s*.10,s*.25,m));}
float sheet(float h,float s,float k){return h1(vec2(floor(h/s),k*7.+3.));}
// a block of sheets keeps its size and colour however near the camera is: x = 1 cream page edges, y = tone. Blocks of size s, soft over one pixel
vec2 kind(float i,float s){return vec2(step(.73,h1(vec2(i,s))),h1(vec2(i*1.7+3.,s+11.)));}
vec2 block(float h,float s,float d,float w){float u=h/s,i=floor(u),f=u-i,e=clamp(w/s,.002,1.)*.5;return mix(kind(i-1.,d),mix(kind(i,d),kind(i+1.,d),smoothstep(1.-e,1.+e,f)),smoothstep(-e,e,f));}
// a dark slit between two blocks; it opens and closes along the shelf like a mouth
float gap(float h,float s,float d,vec2 f,float w,float n){float u=h/s,i=floor(u),q=abs(u-i-.5),t=.44*smoothstep(.38,.72,fvn(f*n+i*7.3)+.5);return step(h1(vec2(i,d)),.16)*smoothstep(-w/s*.5-.02,w/s*.5+.02,t-q)*step(.01,t);}
// a shelf of books: spines, joints, gold bands. c.a = how much of it is there: as on falls to 0 the books go in groups of about eight
vec4 shelf(float h,float s,vec2 f,vec2 G,vec2 df,float w,float on){float b=floor(h/s),q=h/s-b,m=mod(b,2560./s),hb=h1(vec2(b,17.+s))*.25;if(hb>.2||on<.01||(s>300.?m!=1.:m!=12.&&m!=14.))return vec4(0.);bool a=abs(G.y)>abs(G.x);float wb=s*(.21+.56*hb),u=(a?f.x:f.y)*1000./wb+hb*57.,i=floor(u),v=u-i,wu=(a?df.x:df.y)/wb,hc=h1(vec2(i+b*37.,b*3.+i*5.)),wq=w/s,tp=mix(.68,.97,sqrt(fract(hc*7.3)));
 vec3 c=mix(OX*mix(.5,1.5,hc),hc>.95?TE:BK*1.5,step(.72,hc));c=mix(c,GO*1.1,(band(q,.12,.16,wq)+band(q,tp-.16,tp-.12,wq))*step(.45,hc));
 return vec4(c*smoothstep(0.,.12+wu,v)*smoothstep(1.,.88-wu,v)*smoothstep(0.,.05,q)*smoothstep(tp+.01+wq*.5,tp-.01-wq*.5,q),smoothstep(-.04,.04,on*1.08-.04-.86*h1(vec2(floor(i/8.),b+s))-.14*fract(hc*13.7))*(1.-smoothstep(.3,.7,min(wu,1.))));}
void main(){vec2 f=vf.xy;
 // the eye opening
 float ax=abs(f.x),ex=ax-8.4,op=f.x<0.?uO.x:uO.y,lu=lidU(ex,op),ll=lidL(ex,op),in_=step(-5.2,ex)*step(ex,5.4);
 if(in_>.5&&op>.001&&f.y<lu&&f.y>ll)discard;
 vec4 Q=texture(uQ,vec2(f.x/(2.*uHD.x*uHD.z)+.5,(f.y-uHD.y)/(uHD.w*uHD.z)));
 float hd=Q.g*10.-1.,hair=smoothstep(-.35,.25,hd),mask=(1.-smoothstep(.5,8.2,hd))*smoothstep(-44.,-35.,f.y)*smoothstep(26.,22.5,ax)*smoothstep(36.,31.,f.y)*mix(1.,smoothstep(-22.,2.,f.y),hair);if(mask<.004)discard;
 // px = world units per pixel of a 720-line picture: decides what is shown, the same at every resolution. pt = the true pixel, for soft edges and fine lines
 vec3 g=skin(f,vs.z);float px=length(p)*uE.x/360.,pt=px*720./res.y,far=smoothstep(12.,44.,px*mix(.6,1.,uO.w));mask*=smoothstep(-25.,-13.,g.x+6.*vs.z)*(1.-.6*far*smoothstep(-30.,-35.,f.y)*smoothstep(-1.,-7.,g.x));
 // terraces: level and slope of every octave big enough to see
 vec2 as=faceA(f),G=1000.*(SAX.y*g.yz+as),x=vec2(faceS(f,g.x),1.),rd=normalize(f-uF.xy+1e-5);
 float h0=x.x,qv=length(vec2(dot(G,rd)*vs.x,(G.x*rd.y-G.y*rd.x)*vs.y));vec2 cw=cliffW(px,G,qv,room(f,g.x));cliff(x,cw);float ks=lod(320.,pt),foot=(1.-shade(h0,1280.,cw.x,cw.y))*(1.-.7*shade(x.x,320.,.78,ks));
 // near, the sheets are read off the drawn surface itself, so every page edge lies in its own true plane whatever the mesh does
 float H=mix(faceS(f,vf.z),x.x,smoothstep(12.,26.,px));
 float steep=x.y;if(px<4.)H+=7.*fvn(f*2.7)*smoothstep(4.,2.,px)*clamp(steep,.15,1.);x.x=H;
 // height covered by one pixel, from the terraced normal and not from the triangles, so the mesh never shows
 mat3 R=mat3(normalize(uM[0].xyz),normalize(uM[1].xyz),normalize(uM[2].xyz));vec3 vd=normalize(p),nt=normalize(R*vec3(-g.yz-(x.y-1.)*G*.001/SAX.y,1.)),A=R*vec3(as,SAX.y),e1=normalize(cross(vd,abs(vd.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),e2=cross(vd,e1);
 float vn=min(dot(vd,nt),-.07),av=dot(A,vd)/vn;float w=max(1.15*pt*length(vec2(dot(A,e1)-av*dot(nt,e1),dot(A,e2)-av*dot(nt,e2))),.01),wd=w,near=1.-far;vec3 Gv=R*vec3(G*.001,0.);float gv=dot(Gv,vd)/vn,hw=1.15*pt*length(vec2(dot(Gv,e1)-gv*dot(nt,e1),dot(Gv,e2)-gv*dot(nt,e2))),riser=smoothstep(.35,.9,steep),lip=lipL(h0,1280.,hw,qv)*cw.y*1.3;
 // the flat of a step is laid with pages side by side, each its own paper; one in four is printed with stripes and carries no other line
 float flat_=(1.-smoothstep(.3,.55,steep))*near*(1.-hair),id=floor(h0/320.+.02),an=(h1(vec2(id,3.))-.5)*1.1,pf=1.-smoothstep(6.,12.,px),pw=mix(1200.,3400.,h1(vec2(id,5.))),pu=dot(f,vec2(cos(an),sin(an)))*1000.,cu=pu/pw+id*.37,ci=floor(cu),cf=(cu-ci)*pw,ch=h1(vec2(ci+.5,id)),ct=mix(.45,h1(vec2(ci+4.5,id+9.)),pf),pl=step(ch,.26)*step(.05,flat_)*pf,pr=step(ch,.26)*flat_*pf;
 stair(x,320.,.78,ks*(1.-pl));stair(x,80.,.6,lod(80.,pt)*(1.-pl));stair(x,20.,.5,lod(20.,pt)*(1.-pl));
 vec2 gd=(x.y-1.)*G*.001/SAX.y;
 vec3 nb=normalize(vec3(-g.yz,1.)),n=normalize(R*vec3(-g.yz-gd,1.)),n0=normalize(R*vec3(-gd,1.));
 // light first: it decides how thick the cream lines are
 float ao=Q.r,k=max(0.,(dot(R*nb,key.xyz)+keyC.w)/(1.+keyC.w))*mix(.3,1.,ao),lum=mix(.3,k,uO.w*far);
 // sheet edges, in octaves chosen from how much height one pixel covers. In the hair the sheets run with the locks
 if(hair>.5){H=900.*hd+260.*sin(f.y*.33+hd*.5);w=wd=fwidth(H);}
 H+=step(.5,flat_)*ct*160.;
 float L=min(8.,log2(max(max(w,pt*.12)*mix(uE.y,uE.z,far),3.)/3.)),kf=floor(L),t=smoothstep(.1,.9,L-kf),sa=3.*exp2(kf),sb=sa*2.;
 float th=clamp(.08+.42*lum,.08,.48),ln=max(edge(H,sb,wd,th*mix(.5,1.,t)),edge(H,sa,wd,th)*(1.-t)),one=mix(sheet(H,sa,kf),sheet(H,sb,kf+1.),t);
 // blocks of sheets at three sizes; the small ones give way with distance to the great ones
 float v1=1.-smoothstep(5.,14.,px),v2=1.-smoothstep(16.,42.,px);vec2 b1=mix(vec2(0.,.5),block(H,96.,31.,wd),v1*(1.-smoothstep(30.,80.,wd))),b2=block(H,430.,5.,wd),b3=block(H,1720.,13.,wd);
 b2=mix(vec2(b3.x,.5),b2,v2*(1.-smoothstep(140.,360.,wd)));float tone=.45*b1.y+.3*b2.y+.25*b3.y,page=max(b1.x,b2.x*step(.42,b2.y));
 // near: blocks of cream page edges, crimson covers, dark gaps. Far: one even engraving
 vec3 c=mix(BK*1.6,OX*1.25,mix(clamp(.02+.55*one+1.5*(tone-.3),0.,1.),.7,far));c=mix(c,vec3(.50,.145,.095),far*k*k*.8);
 c=mix(c,mix(mix(BK*2.2,CR*1.8,smoothstep(.35,.45,one)),OX*1.1,smoothstep(.72,.8,one))*mix(.9,1.9,ct),flat_);c=mix(c,CU*.20*(.8+.4*one),flat_*step(.9,ct));
 {float u=pu/mix(60.,170.,ct);c=mix(c,mix(mix(OX*.95,CU*.22,step(ch,.05)),BK*1.6,clamp(strp(u,fwidth(u)),0.,1.)),pr);}
 {float e=pt*1.5+5.;c*=1.-.9*pf*flat_*(1.-smoothstep(e,e*2.5,cf));c=mix(c,CU*.42,pf*flat_*smoothstep(pw-e*2.,pw-e,cf)*.8);}
 float cream=mix((.35+.65*one)*(.35+.65*smoothstep(.3,.6,mix(b2.y,b1.y,v1)))*mix(.5,1.,riser),mix(.40,.98,k),far);
 page*=near*riser*uE.w*(1.-hair);c=mix(c,CU*(.26+.40*one)*mix(.75,1.,b2.y),page*.88);
 c=mix(c,mix(CU,GO,step(.9,b1.y)*near*.8),ln*uE.w*cream*(1.-.5*hair)*(1.-page)*(1.-pl)*mix(1.,.45,smoothstep(350.,1000.,px)));c*=1.-.25*hair;
 // some shelves in the cliffs hold books, small ones near by, colossal ones far off
 vec2 df=(abs(dFdx(f))+abs(dFdy(f)))*1000.;float on=smoothstep(.45,.9,steep)*near*(1.-hair);vec4 s2=shelf(H,640.,f,G,df,wd,on*smoothstep(5.,9.,px)),s1=shelf(H,160.,f,G,df,wd,on*(1.-smoothstep(5.,10.,px)));s2.a*=1.-smoothstep(9.,12.,px);c=mix(c,s2.rgb,s2.a);c=mix(c,s1.rgb,s1.a);float bk=max(s1.a,s2.a);
 // each sheet throws a thin shadow on the one behind it
 c*=foot;c=mix(c,CU*(.34+.3*one),lip*near*uE.w*.95);
 c*=1.-.7*(1.-.92*bk)*(1.-pl)*near*(1.-lip)*max(band(H/sb,0.,.16,wd/sb)*t,band(H/sa,0.,.22,wd/sa)*(1.-t));
 c*=1.-.92*riser*(1.-hair)*(1.-bk)*max(gap(H,96.,43.,f,wd,1.3)*(1.-smoothstep(4.,9.,px)),gap(H,430.,47.,f,wd,.5)*(1.-smoothstep(10.,24.,px)));
 // paint: brow and lash line, lips
 float shown=mix(1.,smoothstep(.1,.7,uO.w),far);c=mix(c,BK,Q.b*.8*shown);c=mix(c,mix(vec3(.42,.03,.06),c*vec3(1.,.45,.45),.35),Q.a*mix(.3,.75,far)*shown);
 // unrevealed: a low light rakes the sheet edges and says nothing about the form. Revealed: the key light models it
 float rake=.44+1.5*max(0.,dot(normalize(vec3(-gd,1.)),vec3(-.33,-.66,.675)));rake=mix(rake,.05+.3*pow(1.-max(0.,-dot(normalize(R*nb),vd)),4.),smoothstep(24.,80.,px));vec3 c0=c*(keyC.rgb*key.w*ink(rake)*mix(.6,1.,ao)+amb.rgb*ao)+rim.rgb*rim.w*pow(1.-max(0.,dot(n0,normalize(-p))),3.)*ao*.6;
 vec3 col=mix(c0,lit(c,n,p,ao),uO.w);
 // the lid as it opens: a dark fold above it, a lash line and a lit edge where the sheet is cut
 float up=f.y-lu,dn=ll-f.y,cut=op*in_;
 col*=1.-.75*cut*smoothstep(-5.2,-3.2,ex)*smoothstep(5.4,3.8,ex)*exp(-pow((f.y-(3.75-.082*ex*ex+.05*ex))/.34,2.));
 col=mix(col,BK,cut*(1.-smoothstep(.25,.75,up))*step(0.,up)*.9);col=mix(col,CU*.40*(.3+k),cut*step(0.,up)*(1.-smoothstep(.012,.030+px*.0011,up/mix(.06,1.,smoothstep(1.5,6.,px)))));
 col=mix(col,CU*.5*(.25+k),cut*step(0.,dn)*(1.-smoothstep(.016,.036+px*.0011,dn/mix(.06,1.,smoothstep(1.5,6.,px))))*.8);
 // parted lips
 float lx=abs(f.x)/6.9,lw=uO.z*.5*sqrt(max(0.,1.-lx*lx));col=mix(col,BK*.4,smoothstep(lw+.06,lw,abs(f.y-lipP(f.x)))*step(.002,uO.z)*step(lx,1.));
 col=mix(uK,col,mask);o=vec4(fogged(col,p),1.);}`;
const face=(()=>{const NA=640,NR=560;let P,m,tH,tQ,Z,nx,ny,D,Y0,ze=-3.1;
 const seam=x=>{const t=cl((x+5.2)/10.6);return mix(-.55,.5,t)-7.2*t*(1-t)*(1-.12*(t-.5))},E={ix:0,iy:0,wx:new Float64Array(4),wy:new Float64Array(4),dx:new Float64Array(4),dy:new Float64Array(4)};
 const wts=(f,w,d)=>{const e=1-f;w[0]=e*e*e/6;w[1]=(3*f*f*f-6*f*f+4)/6;w[2]=(-3*f*f*f+3*f*f+3*f+1)/6;w[3]=f*f*f/6;d[0]=-e*e/2;d[1]=(3*f*f-4*f)/2;d[2]=(-3*f*f+2*f+1)/2;d[3]=f*f/2};
 const at=(x,y)=>{const h=(nx-1)/2,u=cl(x/D+h,1,nx-3),v=cl((y-Y0)/D,1,ny-3);E.ix=Math.floor(u);E.iy=Math.floor(v);wts(u-E.ix,E.wx,E.dx);wts(v-E.iy,E.wy,E.dy)};
 const sum=(a,b)=>{let s=0;for(let j=0;j<4;j++){let r=0;const o=(E.iy+j-1)*nx+E.ix-1;for(let i=0;i<4;i++)r+=a[i]*Z[o+i];s+=r*b[j]}return s};
 const self={ze,get mapSize(){return[nx,ny]},
 // the smooth surface (upper envelope of the terraces, which only ever cut below it: by up to about 1200 world units close to the camera, not at all far away)
 height(x,y){at(x,y);return sum(E.wx,E.wy)},
 normal(x,y){at(x,y);return nrm([-sum(E.dx,E.wy)/D,-sum(E.wx,E.dy)/D,1])},
 lidUpper(x,o){const t=cl((x+5.2)/10.6);return mix(seam(x),mix(-.55,.5,t)+1.2*Math.pow(4*t*(1-t),.72)*(1+.22*(.5-t)),o)},
 lidLower(x,o){const t=cl((x+5.2)/10.6);return seam(x)-.5*t*(1-t)*o},
 // the line where the lips meet, y at x
 lipLine(x){const t=Math.abs(x)/7.1;return -21.2+.80*t*t+.30*Math.exp(-(((t-.36)/.19)**2))},
 init(){const B=ASSET.face,dv=new DataView(B),hx=dv.getUint32(0,true),hy=dv.getUint32(4,true),mx=dv.getUint32(8,true),my=dv.getUint32(12,true),f=i=>dv.getFloat32(16+i*4,true),Z0=f(2),ZS=f(3);D=f(0);Y0=f(1);nx=hx*2-1;ny=hy;Z=new Float32Array(nx*ny);
  const n=hx*hy,lo=new Uint8Array(B,32,n),hi=new Uint8Array(B,32+n,n),U=new Uint16Array(n);
  for(let j=0;j<hy;j++)for(let i=0;i<hx;i++){const o=j*hx+i,a=i?U[o-1]:0,b=j?U[o-hx]:0,c=i&&j?U[o-hx-1]:0,d=lo[o]|hi[o]<<8;U[o]=(i&&j?a+b-c:a||b)+((d>>>1)^-(d&1));const z=Z0+U[o]/65535*ZS;Z[j*nx+hx-1+i]=z;Z[j*nx+hx-1-i]=z}
  // undo the 16-bit rounding: smooth, but never further than half a step from the stored value
  {const S=Z.slice(),e=ZS/65535*.5;for(let r=0;r<4;r++)for(let j=1;j<ny-1;j++)for(let i=1,o=j*nx+1;i<nx-1;i++,o++){const v=(Z[o-1]+Z[o+1]+Z[o-nx]+Z[o+nx])*.25,s=S[o];Z[o]=v<s-e?s-e:v>s+e?s+e:v}}
  const k=mx*my,q=new Uint8Array(B,32+2*n,4*k),w=mx*2-1,R=new Uint8Array(w*my*4);
  for(let c=0;c<4;c++){const d=q.subarray(c*k,c*k+k),u=new Uint8Array(k);for(let j=0;j<my;j++)for(let i=0;i<mx;i++){const o=j*mx+i,a=i?u[o-1]:0,b=j?u[o-mx]:0,e=i&&j?u[o-mx-1]:0;u[o]=(i&&j?a+b-e:a||b)+d[o];R[(j*w+mx-1+i)*4+c]=R[(j*w+mx-1-i)*4+c]=u[o]*(c==1?1:3)}}
  tH=tex2D(nx,ny,gl.R32F,gl.RED,gl.FLOAT,Z,{filter:gl.NEAREST});tQ=tex2D(w,my,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,R,{mip:true});
  const g=grid(NA,NR);m=mesh({attrs:[{data:g.uv,size:2}],idx:g.idx});P=prog('face',FACE_GLSL+FACE_VS,FACE_GLSL+FACE_LID+FACE_FS)},
 // M: face units -> camera-relative world units; foot: where the camera stands over the face
 draw({M,foot=[0,0],open=[0,0],lips=0,tint=1,reveal=1,dark=null,lines=[7.5,4.4]}){
  // camera height above the skin: the origin of camera space, brought back into face units
  const sx=M[0]*M[0]+M[1]*M[1]+M[2]*M[2],cz=-(M[8]*M[12]+M[9]*M[13]+M[10]*M[14])/sx,cx=-(M[0]*M[12]+M[1]*M[13]+M[2]*M[14])/sx,cy=-(M[4]*M[12]+M[5]*M[13]+M[6]*M[14])/sx,X=(nx-1)/2*D,Y1=Y0+(ny-1)*D,fx=cl(foot[0],-X+.5,X-.5),fy=cl(foot[1],Y0+.5,Y1-.5);
  const h=Math.max(.05,Math.hypot(cx-fx,cy-fy,cz-self.height(fx,fy))),a=cl(h*.35,.03,40),b=Math.asinh(Math.hypot(X+Math.abs(fx),Math.max(fy-Y0,Y1-fy))/a);
  // where the camera looks, along the skin: the mesh is finer on that side
  const V=frame.PV,k=1/Math.sqrt(sx),vx=(V[3]*M[0]+V[7]*M[1]+V[11]*M[2])*k,vy=(V[3]*M[4]+V[7]*M[5]+V[11]*M[6])*k,gz=Math.min(1,vx*vx+vy*vy);
  P.use().tex('uH',tH).tex('uQ',tQ).m4('uM',M).v4('uHD',(nx-1)/2,Y0,D,ny-1).v4('uF',fx,fy,a,b).v4('uA',Math.atan2(vy,vx),.72*gz*gz,1/NA,1/NR).v4('uE',1/Math.hypot(V[1],V[5],V[9]),lines[0],lines[1],tint).v4('uO',open[0],open[1],lips,reveal).v3('uK',dark||frame.fog);m.draw()}};
 return self})();
