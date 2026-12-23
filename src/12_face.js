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
float faceX(vec2 p){float b=max(p.y-11.,0.);return .024*b*b+(1.05*smoothstep(.2,4.8,p.y)+.65*smoothstep(-6.8,-2.6,p.y))*(1.-smoothstep(4.5,19.,p.y))*(1.-smoothstep(2.5,8.,abs(abs(p.x)-8.4)));}
float faceS(vec2 p,float z){return 1000.*(SAX.y*z+SAX.x*p.y+faceX(p))+150.*fvn(p*.45)+34.*fvn(p*1.9+7.);}
// direction in which the level rises: x and y of the stacking axis at p (its z is SAX.y)
vec2 faceA(vec2 p){float c=faceX(p);return vec2(faceX(p+vec2(.1,0.))-c,faceX(p+vec2(0.,.1))-c)*10.+vec2(0.,SAX.x);}
// one staircase octave: x = (level, slope multiplier), s = step, r = share of the step that is riser, w = strength.
// The tread is nearly flat, the riser steep. Never rises above the original
void stair(inout vec2 x,float s,float r,float w){float u=x.x/s,n=floor(u),f=u-n;const float a=.16;float q=clamp((f-1.+r)/r,0.,1.);
 x.y*=mix(1.,a+(1.-a)*6.*q*(1.-q)/r,w);x.x=mix(x.x,(n+a*f+(1.-a)*q*q*(3.-2.*q))*s,w);}
float lod(float s,float px){return smoothstep(2.6,6.2,log2(s/px));}
// the two big octaves are real geometry while the mesh can carry them
// (walls that are already steep are left alone). Returns riser share and strength of the 1280 and the 320 octave
vec4 cliffW(float px,vec2 G){float m=max(1.,length(G)*.0009),l=log2(px*m*m),e=exp2(l*.5);return vec4(clamp(.13*e,.2,.5),.74*smoothstep(4.6,3.1,l),clamp(.27*e,.25,.5),.88*smoothstep(2.1,.9,l));}
// no deep terraces round an open eye, or the eyeball would stand out through them
float calm(vec2 p,vec4 o){return 1.-smoothstep(0.,.1,p.x<0.?o.x:o.y)*(1.-smoothstep(5.4,8.,length(vec2(abs(p.x)-8.4,p.y))));}
void cliffs(inout vec2 x,vec4 c){stair(x,1280.,c.x,c.y);stair(x,320.,c.z,c.w);}
`;
const FACE_LID=`
// lid edges, x = offset from the eye centre toward the outer corner (same formulas in JS below)
float lidS(float x){float t=clamp((x+5.2)/10.6,0.,1.);return mix(-.55,.5,t)-7.2*t*(1.-t)*(1.-.12*(t-.5));}
float lidU(float x,float o){float t=clamp((x+5.2)/10.6,0.,1.),s=lidS(x);return mix(s,mix(-.55,.5,t)+1.2*pow(4.*t*(1.-t),.72)*(1.+.22*(.5-t)),o);}
float lidL(float x,float o){float t=clamp((x+5.2)/10.6,0.,1.);return lidS(x)-.5*t*(1.-t)*o;}
float lipP(float x){float t=abs(x)/6.8,g=(t-.36)/.17;return -21.15+.55*t*t+.33*exp(-g*g);}
`;
const FACE_VS=`layout(location=0) in vec2 aG;uniform mat4 uM;uniform vec4 uF,uA,uE,uO;out vec3 vf;out vec3 p;
// rings round the camera's foot point, radius a*sinh(b*s); denser in angle toward where the camera looks
void main(){float t=(aG.x*2.-1.)*PI;t+=uA.x-uA.y*sin(t);vec2 f=uF.xy+uF.z*sinh(uF.w*aG.y)*vec2(cos(t),sin(t));f=clamp(f,vec2(-uHD.x*uHD.z,uHD.y),vec2(uHD.x*uHD.z,uHD.y+uHD.w*uHD.z));
 vec3 g=faceH(f);float z=g.x;p=(uM*vec4(f,z,1.)).xyz;vec2 x=vec2(faceS(f,z),1.);float h=x.x;vec4 cw=cliffW(length(p)*uE.x*2./res.y,1000.*(SAX.y*g.yz+faceA(f)));cw.yw*=calm(f,uO);cliffs(x,cw);
 z+=(x.x-h)/(1000.*SAX.y);vf=vec3(f,z);p=(uM*vec4(f,z,1.)).xyz;gl_Position=PV*vec4(p,1.);}`;
const FACE_FS=`uniform sampler2D uQ;uniform mat4 uM;uniform vec4 uE,uO;uniform vec3 uK;in vec3 vf;in vec3 p;out vec4 o;
// sheet edges at step s: a band of width th at the top of each step
float edge(float h,float s,float w,float th){return band(h/s,1.-th,1.,w/s);}
// the same staircase read back from a finished height h: x = slope multiplier, y = 1 on the riser, z = darkness at the foot of the cliff, w = its lit lip
vec4 tread(float h,float s,float r,float k){float q=fract(h/s),v=mix(1.,.16,k)*(1.-r),up=smoothstep(v-.025,v+.025,q)*(1.-smoothstep(.985,1.,q));
 return vec4(mix(1.,mix(.16,.16+.84/r,up),k),up*k,k*mix(smoothstep(0.,v,q)*.75,.65*(1.-smoothstep(v,v+.35,q)),up),k*smoothstep(1.-30./s,1.-20./s,q)*(1.-smoothstep(.99,1.,q)));}
float sheet(float h,float s,float k){return h1(vec2(floor(h/s),k*7.+3.));}
void main(){vec2 f=vf.xy;
 // the eye opening
 float ax=abs(f.x),ex=ax-8.4,op=f.x<0.?uO.x:uO.y,lu=lidU(ex,op),ll=lidL(ex,op),in_=step(-5.2,ex)*step(ex,5.4);
 if(in_>.5&&op>.001&&f.y<lu&&f.y>ll)discard;
 vec4 Q=texture(uQ,vec2(f.x/(2.*uHD.x*uHD.z)+.5,(f.y-uHD.y)/(uHD.w*uHD.z)));
 float hd=Q.g*10.-1.,mask=(1.-smoothstep(.5,8.2,hd))*smoothstep(-44.,-35.,f.y)*smoothstep(26.,22.,ax)*smoothstep(36.,31.,f.y),hair=smoothstep(-.35,.25,hd);if(mask<.004)discard;
 vec3 g=faceH(f);float px=length(p)*uE.x*2./res.y,far=smoothstep(7.,32.,px);mask*=smoothstep(-25.,-13.,g.x)*(1.-.6*far*smoothstep(-30.,-35.,f.y)*smoothstep(-1.,-7.,g.x));
 // terraces: level and slope of every octave big enough to see
 vec2 as=faceA(f),G=1000.*(SAX.y*g.yz+as),x=vec2(faceS(f,g.x),1.);
 vec4 cw=cliffW(px,G);cw.yw*=calm(f,uO);cliffs(x,cw);
 // near, the sheets are read off the drawn surface itself, so every page edge lies in its own true plane whatever the mesh does
 float H=mix(faceS(f,vf.z),x.x,smoothstep(7.,14.,px));
 vec4 t1=tread(H,1280.,cw.x,cw.y),t3=tread(H,320.,cw.z,cw.w);x.y=t1.x*t3.x;if(px<4.)H+=(6.*fvn(f*11.)+2.*fvn(f*47.))*smoothstep(4.,2.,px)*clamp(x.y,.15,1.);x.x=H;
 // height covered by one pixel, from the terraced normal and not from the triangles, so the mesh never shows
 mat3 R=mat3(normalize(uM[0].xyz),normalize(uM[1].xyz),normalize(uM[2].xyz));vec3 vd=normalize(p),nt=normalize(R*vec3(-g.yz-(x.y-1.)*G*.001/SAX.y,1.)),A=R*vec3(as,SAX.y),e1=normalize(cross(vd,abs(vd.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),e2=cross(vd,e1);
 float vn=min(dot(vd,nt),-.07),av=dot(A,vd)/vn;float w=max(1.15*px*length(vec2(dot(A,e1)-av*dot(nt,e1),dot(A,e2)-av*dot(nt,e2))),.01),wd=w,riser=smoothstep(.5,1.3,x.y)*(1.-far),foot=(1.-t1.z)*(1.-.8*t3.z),lip=max(t1.w,t3.w*.7);stair(x,80.,.3,lod(80.,px));stair(x,20.,.3,lod(20.,px));
 vec2 gd=(x.y-1.)*G*.001/SAX.y;
 vec3 nb=normalize(vec3(-g.yz,1.)),n=normalize(R*vec3(-g.yz-gd,1.)),n0=normalize(R*vec3(-gd,1.));
 // light first: it decides how thick the cream lines are
 float ao=Q.r,k=max(0.,(dot(R*nb,key.xyz)+keyC.w)/(1.+keyC.w))*mix(.3,1.,ao),lum=mix(.3,k,uO.w*far);
 // sheet edges, in octaves chosen from how much height one pixel covers. In the hair the sheets run with the locks
 if(hair>.5){H=900.*hd+260.*sin(f.y*.33+hd*.5);w=wd=fwidth(H);}
 float L=min(8.,log2(max(max(w,px*.12)*mix(uE.y,uE.z,far),3.)/3.)),kf=floor(L),t=smoothstep(.1,.9,L-kf),sa=3.*exp2(kf),sb=sa*2.;
 float th=clamp(.08+.42*lum,.08,.48),ln=max(edge(H,sb,wd,th*mix(.5,1.,t)),edge(H,sa,wd,th)*(1.-t));
 float one=mix(sheet(H,sa,kf),sheet(H,sb,kf+1.),t),
  // blocks of sheets keep one size and colour however near the camera is
  bv=smoothstep(3.,8.,96./wd),four=mix(.5,h1(vec2(floor(H/96.),31.)),bv),many=h1(vec2(floor(H/430.),5.)),big=smoothstep(3.,8.,430./wd)*(1.-bv);
 // near: blocks of cream page edges, crimson covers, dark gaps. Far: one even engraving
 vec3 c=mix(BK*1.6,OX*1.25,mix(.1+.6*one+.5*many*four,.7,far));c=mix(c,vec3(.50,.145,.095),far*k*k*.8);
 // the flat of a sheet is a printed page: broad stripes running back from its edge, each sheet shifted
 {float wu=fwidth(f.x)*1000.+fwidth(f.y)*90.,l=log2(max(px*46.,wu*20.))*.5,q=floor(l),e=smoothstep(.2,.8,l-q),P=exp2(2.*q),u=f.x*1000.+2600.*mix(many,four,riser)+f.y*90.;float st=mix(strp(u/P,wu/P),strp(u/(4.*P),wu/(4.*P)),e);
  c=mix(c,mix(OX*1.15,BK*1.5,clamp(st,0.,1.)),(1.-riser)*(1.-far)*(1.-hair)*.8);}
 float cream=mix((.35+.65*one)*(.35+.65*smoothstep(.3,.6,four))*mix(.55,1.,riser),mix(.40,.98,k),far);
 float page=(1.-far)*riser*max(smoothstep(.70,.72,four),smoothstep(.76,.78,many)*big)*uE.w*(1.-hair);c=mix(c,CU*(.28+.42*one),page*.88);
 c=mix(c,mix(CU,GO,step(.9,four)*(1.-far)*.8),ln*uE.w*cream*(1.-.5*hair)*(1.-page)*mix(1.,.45,smoothstep(350.,1000.,px)));c*=1.-.25*hair;
 // some shelves in the cliffs hold books: spines, joints, gold bands
 float bk=0.;
 {float b=floor(H/160.),q=fract(H/160.),hb=h1(vec2(b,17.));bool ax_=abs(G.y)>abs(G.x);vec2 df=(abs(dFdx(f))+abs(dFdy(f)))*1000.;if(hb<.2&&px<9.){float wb=34.+90.*hb,u=(ax_?f.x:f.y)*1000./wb+hb*57.,i=floor(u),v=u-i,wu=(ax_?df.x:df.y)/wb,hc=h1(vec2(i+b*37.,b*3.+i*5.));
  vec3 s=mix(OX*mix(.5,1.5,hc),hc>.95?TE:BK*1.5,step(.72,hc));s=mix(s,GO*1.1,(band(q,.16,.20,wd/160.)+band(q,.80,.84,wd/160.))*step(.3,hc));
  s*=smoothstep(0.,.12+wu,v)*smoothstep(1.,.88-wu,v)*smoothstep(0.,.05,q)*smoothstep(1.,.9+.09*fract(hc*7.),q);bk=smoothstep(.25,.5,max(t1.y,t3.y))*(1.-far)*smoothstep(9.,4.,px)*(1.-hair)*(1.-smoothstep(.3,.7,min(wu,1.)));c=mix(c,s,bk);}}
 // each sheet throws a thin shadow on the one behind it
 c*=foot;c=mix(c,CU*(.45+.4*one),lip*(1.-far)*uE.w*.95);
 c*=1.-.7*(1.-.6*bk)*(1.-far)*(1.-lip)*max(band(H/sb,0.,.16,wd/sb)*t,band(H/sa,0.,.22,wd/sa)*(1.-t));c*=mix(1.,.12,(1.-far)*max(step(four,.07),step(many,.10)*big));
 // paint: brow and lash line, lips
 float shown=mix(1.,smoothstep(.1,.7,uO.w),far);c=mix(c,BK,Q.b*.8*shown);c=mix(c,mix(vec3(.42,.03,.06),c*vec3(1.,.45,.45),.35),Q.a*.75*shown);
 // unrevealed: a low light rakes the sheet edges and says nothing about the form. Revealed: the key light models it
 float rake=.36+1.4*max(0.,dot(normalize(vec3(-gd,1.)),vec3(-.33,-.66,.675)));rake=mix(rake,.05+.3*pow(1.-max(0.,-dot(normalize(R*nb),vd)),4.),smoothstep(16.,70.,px));vec3 c0=c*(keyC.rgb*key.w*ink(rake)*mix(.6,1.,ao)+amb.rgb*ao)+rim.rgb*rim.w*pow(1.-max(0.,dot(n0,normalize(-p))),3.)*ao*.6;
 vec3 col=mix(c0,lit(c,n,p,ao),uO.w);
 // the lid as it opens: a dark fold above it, a lash line and a lit edge where the sheet is cut
 float up=f.y-lu,dn=ll-f.y,cut=op*in_;
 col*=1.-.75*cut*exp(-pow((f.y-(3.9-.085*ex*ex))/.42,2.));
 col=mix(col,BK,cut*(1.-smoothstep(.25,.75,up))*step(0.,up)*.9);col=mix(col,CU*.55*(.3+k),cut*step(0.,up)*(1.-smoothstep(.08,.16+px*.0007,up)));
 col=mix(col,CU*.5*(.25+k),cut*step(0.,dn)*(1.-smoothstep(.1,.2+px*.0007,dn))*.8);
 // parted lips
 float lx=abs(f.x)/6.6,lw=uO.z*.5*sqrt(max(0.,1.-lx*lx));col=mix(col,BK*.4,smoothstep(lw+.06,lw,abs(f.y-lipP(f.x)))*step(.002,uO.z)*step(lx,1.));
 col=mix(uK,col,mask);o=vec4(fogged(col,p),1.);}`;
const face=(()=>{const NA=512,NR=560;let P,m,tH,tQ,Z,nx,ny,D,Y0,ze=-3.1;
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
 lipLine(x){const t=Math.abs(x)/6.8;return -21.15+.55*t*t+.33*Math.exp(-(((t-.36)/.17)**2))},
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
  P.use().tex('uH',tH).tex('uQ',tQ).m4('uM',M).v4('uHD',(nx-1)/2,Y0,D,ny-1).v4('uF',fx,fy,a,b).v4('uA',Math.atan2(vy,vx),.62*gz*gz,0,0).v4('uE',1/Math.hypot(V[1],V[5],V[9]),lines[0],lines[1],tint).v4('uO',open[0],open[1],lips,reveal).v3('uK',dark||frame.fog);m.draw()}};
 return self})();
