// ---------- her right hand. Hand space: origin at the wrist crease, +y wrist -> fingertips, +z out of the palm, +x toward the thumb.
// 1 hand unit = 1 face unit = 1000 world units. Wrist to middle fingertip = 48. The palm never moves with a pose: the wrist angles bend the forearm.
// A pose is 23 joint angles in radians:
//  0 wrist flex (+ = hand folds palmward)  1 wrist deviation (+ = toward the thumb)
//  thumb: 2 flex across the palm  3 spread away from the index  4 roll  5 middle joint  6 tip joint
//  index 7..10, middle 11..14, ring 15..18, little 19..22: flex at the knuckle (+ = toward the palm), spread (+ = toward the thumb), 2nd joint, 3rd joint
// Everything returned by point / pinchPoint / frame is in hand units for the RIGHT hand; for a mirrored (left) hand negate x, then apply M.
// draw: M = hand units -> camera-relative world units (uniform scale, normally 1000; the hand is mirrored inside, before M).
//  tint 0 = black and oxblood stone with hairline edges, 1 = as pale as she gets. reveal 0 = not drawn, 0..0.5 the finger shafts come out of the dark, 0.4..1 the palm, nails and arm.
//  sleeve 'none' (default): the bare forearm runs to y=-13 and comes apart into loose sheets by y=-20, ready to go into a sleeve drawn by someone else.
//         'cuff': a short pleated cuff, y -6..-14. 'full': a long bell of pleats that thin out into ribbons by y=-34.
// Mesh and skin weights come from tools/bake_hand.mjs; the nails, the loose sheets and the sleeves are built here. Needs CULL_FACE off.
// Two copies of the mesh: seen whole (tris) and close (trisNear, with the ledges of the folds cut into it); draw picks one by distance.
// The folds of the joints are quarried: the groove of the bake is cut into four ledges a side that run with the sheets. r: place across a fold in half widths, A: its depth in hand units.
const HAND_FOLD=`
const vec4 fB=vec4(.24,.54,.84,1.14),fM=vec4(.16,.25,.27,.32);const float fE=.035; // where the steps are, their share of the depth, half their width
float fStep(float r){vec4 x=clamp((abs(r)-fB)/(2.*fE)+.5,0.,1.);return dot(fM,1.-x);}
float fOut(float r){r=abs(r);return r<1.175?exp(-r*r)-fStep(r):.2514*clamp((1.34-r)/.165,0.,1.);}`; // from the smooth groove out to the ledges
const HAND_VS=HAND_FOLD+`
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aG;layout(location=3) in vec4 aB;layout(location=4) in vec4 aS;layout(location=5) in vec4 aU;
uniform vec4 uQ[15],uJ[15],uY[5],uZ[5],uW,uC[42];uniform mat4 uM;uniform vec3 uL;uniform float uMir,uCuf,uTer;
out vec3 vP,vN,vG,vR;out vec4 vS,vU;out vec3 vO;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 qp(vec4 q,float w){return normalize(mix(vec4(0.,0.,0.,1.),q,w));}
// the share of the 2nd or 3rd joint's turn at height u along a finger, z toward the pad
float jw(float u,float z,float k){float zn=2.*k*mix(.78,1.12,clamp(z/(4.*k)+.5,0.,1.)),q=clamp((u+zn)/(2.*zn),0.,1.);return .35*q*q*q*(q*(q*6.-15.)+10.)+.65*q*q*(3.-2.*q);}
// each joint turns the skin by its own smooth share, the last joint first
void chain(int c,float W,out vec3 p,out vec3 n,out vec3 g){p=aP;n=aN;g=aG;int j=c*3;vec3 d=aP-uJ[j].xyz;float u=dot(d,uY[c].xyz),z=dot(d,uZ[c].xyz);
 for(int i=2;i>=0;i--){float w=i==0?W:W*W*jw(u-uJ[j+i].w,z,uY[c].w);if(w>0.){vec4 q=qp(uQ[j+i],w);vec3 o=uJ[j+i].xyz;p=o+qr(q,p-o);n=qr(q,n);g=qr(q,g);}}}
void main(){int a=int(aB.x+.5),b=int(aB.y+.5);vec3 p,n,g;chain(a,aB.z,p,n,g);
 if(aB.w>.001){vec3 r,m,h;chain(b,aB.z,r,m,h);p=mix(p,r,aB.w);n=mix(n,m,aB.w);g=mix(g,h,aB.w);}
 if(aU.w>0.){vec4 q=qp(uW,aU.w);p+=qr(q,aP)-aP;n=qr(q,n);g=qr(q,g);}
 n=normalize(n);if(aS.w<.5&&aU.z>0.)p+=n*uTer*aU.z*fOut(aU.y);
 // fingers shade and shadow each other: every bone is a capsule, tested once per vertex
 float sh=1.,oc=1.;if(aS.w<2.5){vec3 o=p+n*.12;for(int i=0;i<21;i++){vec3 A=uC[i*2].xyz,B=uC[i*2+1].xyz-A;float r=uC[i*2].w,bb=dot(B,B);vec3 w=o-A;float h=clamp(dot(w,B)/bb,0.,1.);vec3 d=B*h-w;float l=length(d),cl=l-r,near=smoothstep(.25,1.6,cl);
   oc*=1.-.62*near*max(0.,dot(n,d)/l+.15)*r*r/(l*l);
   // closest approach of the light ray to the bone
   float e=dot(uL,B),f=dot(uL,w),k=dot(B,w),dn=bb-e*e,s=dn>1e-4?clamp((k-e*f)/dn,0.,1.):0.;float t=max(0.,e*s-f);s=clamp((k+t*e)/bb,0.,1.);t=max(0.,e*s-f);
   float m=length(o+uL*t-A-B*s),pen=.35+t*.085;sh*=1.-near*smoothstep(0.,1.,t)*(1.-smoothstep(r-pen,r+pen,m))*uC[i*2+1].w;}}
 vO=vec3(sh,oc,a==4?smoothstep(-3.5,2.5,dot(aP-uJ[13].xyz,uY[4].xyz))*aB.z:smoothstep(.55,1.,aB.z*(1.-aB.w)));vR=aP;vS=aS;vU=aU;p.x*=uMir;n.x*=uMir;g.x*=uMir;
 vec4 w=uM*vec4(p,1.);vP=w.xyz;vN=mat3(uM)*n;vG=mat3(uM)*g;gl_Position=PV*vec4(w.xyz,1.);if(uCuf>.5&&(aS.w==2.||aU.x>5.))gl_Position=vec4(0.,0.,0.,-1.);}`; // inside a sleeve the loose signatures are not drawn
const HAND_FS=HAND_FOLD+`
in vec3 vP,vN,vG,vR;in vec4 vS,vU;in vec3 vO;out vec4 o;uniform float uSc,uPix,uTint,uRev,uCuf;
// The strata. s: height in the stack; fw: change of s per pixel; P: finest spacing in pixels; sn: how far the step faces are turned to us;
// lt, ln: light along the stack and along the surface normal; de: step height as a share of P; C: share of the surface that is cut edge; en: 0 stacked paper, 1 engraving.
// Lines are nested in octaves. The finest octave is the one whose lines are P..2P pixels apart and its lines grow from nothing, so nothing pops and nothing is finer than the screen.
// Returns: cut sheet edges, shading of the treads, tone of each sheet
vec3 strata(float s,float fw,float P,float sn,float lt,float ln,float de,float C,float en){float lv=log2(P*fw),c=ceil(lv),f=c-lv,la=exp2(c),E=0.,S=1.,T=0.;
 for(int j=0;j<4;j++){float i=floor(s/la+.5),x=(s-i*la)/fw,r=float(j)+f,h=h1(vec2(i*la*.37+1.7,3.1)),am=min(r,1.),m=min(r,3.),st=de*P*exp2(m*.62*(1.-en));
  float hw=C*P*am*mix((.75+.22*max(0.,m-1.))*(.75+.5*h),1.,en)+.5*st*am*max(0.,sn)*(1.-en);
  E=max(E,clamp(min(x+hw,.5)-max(x-hw,-.5),0.,1.));
  float y=x-hw,len=st*(.9+2.2*max(0.,-lt)/max(ln,.3));S*=1.-am*smoothstep(-.6,.4,y)*exp(-max(y,0.)/len)*(.40+.09*m)*(1.-.75*en);
  T+=(h1(vec2(floor(s/la)*la*.37+5.3,1.9))-.5)*(j==0?f:j==3?1.-f:1.);la*=2.;}
 return vec3(E,S,T);}
// a cornice: a step of real size h (px) every la of the stack. It shrinks with distance like any other thing, which is what makes a finger read as a cliff
vec2 ledge(float s,float fw,float la,float h,float sn,float lt,float ln){float x=(s-floor(s/la+.5)*la)/fw,hw=.5*h*max(0.,sn)+min(.45,h*.3),y=x-hw,len=h*(.55+1.8*max(0.,-lt)/max(ln,.3))+.01,vis=smoothstep(3.,8.,la/fw);
 return vec2(clamp(min(x+hw,.5)-max(x-hw,-.5),0.,1.)*vis,1.-vis*smoothstep(-.6,.4,y)*exp(-max(y,0.)/len)*min(.8,h*.35));}
// lit() with a shadow on the key light only
vec3 lits(vec3 c,vec3 n,vec3 p,float ao,float sh){vec3 v=normalize(-p),m=n-key.xyz*max(0.,dot(n,key.xyz)+keyC.w)*(1.-sh);m/=max(1.0001,length(m)*1.0001); // never longer than 1, or pow() below gets a negative number
 float a=pow(1.-max(0.,dot(n,v)),3.),b=pow(1.-max(0.,dot(m,v)),3.);return lit(c,m,p,ao)+rim.rgb*rim.w*ao*(a-b);}
void main(){float D=length(vP),part=vS.w;vec3 v=-vP/D,n=normalize(vN),c;float ao=vS.y*vO.y,sh=vO.x;
 if(part>1.5&&dot(n,v)<0.)n=-n;
 float ln=dot(n,key.xyz),k0=clamp((ln+keyC.w)/(1.+keyC.w),0.,1.)*sh;
 if(part<.5||part>2.5){
  // sheets are lapped so that their cut edges face the wrist: seen from the palm, looking up, they are ledges
  float s=-vS.x,U=uSc/(D*uPix),R=max(res.y/720.,.7),lu=log2(U/R),slv=step(2.5,part),near=smoothstep(4.5,8.5,lu),en=smoothstep(6.4,4.6,lu)*(1.-slv),fo=vS.z*(1.-slv); // U: pixels per hand unit
  vec3 g=-vG/(uSc*uSc);g-=n*dot(n,g);float gl=max(length(g),2e-4/uSc);vec3 t=g/gl;
  // seen whole, a deep fold would ring the finger like a doll's joint: half of it is lit away
  if(slv<.5&&vU.z>0.){float e=exp(-vU.y*vU.y)*en*step(abs(vU.y),2.5);n=normalize(n-t*(vU.y*e*vU.z*2.0));ao=mix(ao,1.,.5*e*smoothstep(0.,.15,vU.z));ln=dot(n,key.xyz);k0=clamp((ln+keyC.w)/(1.+keyC.w),0.,1.)*sh;}
  float nv=dot(n,v),tv=dot(t,v)/max(nv,.03),fw=gl*D*uPix*sqrt(1.+tv*tv),fa=length(vec2(dFdx(s),dFdy(s)));fw=clamp(fw,fa*.75,fa*1.5+1e-9);float sn=tv/sqrt(1.+tv*tv),lt=dot(t,key.xyz);
  // round a nail the last few sheets lie parallel to it and frame it: there the stack is counted outward from the groove
  float fd=vU.x,fw2=length(vec2(dFdx(fd),dFdy(fd)))+1e-5,fr=slv>.5?0.:1.-smoothstep(.36-fw2,.36+fw2,fd);if(fd<.36&&slv<.5){s=-fd*1.1;fw=fw2*1.1;sn=0.;lt=0.;gl=1./uSc;}
  if(slv<.5)ao*=1.-uCuf*.85*smoothstep(-4.2,-6.6,vR.y);
  // near: stacked paper. far: an engraving, where the light alone decides how thick each line is cut
  float k=k0*mix(mix(.4,.12,en),1.,ao)*(1.-mix(.15,.06,en)*fo),side=smoothstep(.0,.75,nv),kf=k*mix(.25,1.,side);
  float P=mix(mix(3.7,6.2,near)*(1.+.35*fo)*R,1.5*sqrt(R),en),C=mix(mix(mix(.10,.30,uTint),mix(.20,.58,uTint),k)*mix(1.,.42,near),mix(.17,mix(.38,.80,uTint),smoothstep(.08,.95,kf)),en),de=mix(.16,.36,fo);
  P*=1.+.6*slv;C*=1.-.72*slv;
  vec3 q=strata(s,fw,P,sn,lt,ln,de,C,en);
  // big fixed strata carry the perspective: bands of tone in three sizes and cornices in two. Seen whole they would be hoops, so they go
  float be=1.-en,tone=((.2+.40*near)*strp(s*.5,fw*.5)+(.34+.1*near)*strp(s*4.,fw*4.))*be+.2*strp(s*32.,fw*32.)*be;
  if(slv<.5){float d=1.+.8*fo;vec2 l1=ledge(s,fw,2.,U*.07*(1.+.3*fo),sn,lt,ln),l2=ledge(s,fw,.25,U*.016*d,sn,lt,ln);float lx=max(l1.x,l2.x)*be;q.x=max(q.x*(1.-.5*near),lx*mix(1.,.42+.58*smoothstep(.2,.8,q.x)+.25*q.z,near));q.y*=mix(l1.y*l2.y,1.,en);}
  // the ledges of a fold: bare tops of sheets with a cut lip, each in the shade of the one above
  float A=slv>.5?0.:vU.z,st=0.;vec3 nst=n;if(A>.004&&abs(vU.y)<1.34){float r=vU.y,a=abs(r),sg=sign(r),wr=fwidth(r)+1e-5,vis=smoothstep(1.2,5.,U*A*.26)*be,hi=max(0.,-sg*lt)/max(ln,.35),sd=1.,lip=0.;
   for(int i=0;i<4;i++){float x=a-fB[i],h=A*fM[i]*2.2;st=max(st,1.-smoothstep(fE-wr*.5,fE+wr*.5,abs(x)));float y=-x-fE;sd*=1.-smoothstep(-wr,wr,y)*(.72*exp(-max(y,0.)/(h*(.5+2.2*hi)))+.18*exp(-max(y,0.)/.4));
    float lw=max(.035,wr*.6);lip=max(lip,1.-smoothstep(lw*.5,lw*.5+wr,abs(x-fE-lw*.5)));}
   st*=vis;float dp=fStep(r)*smoothstep(.0,.12,A);q.x=mix(q.x*mix(1.,.55,dp*vis),1.,lip*vis*mix(.35,.95,smoothstep(.03,.14,A)))*(1.-st);q.y=mix(q.y,1.,st)*mix(1.,sd,vis*smoothstep(.02,.10,A));q.z=mix(q.z,.9,st);tone=mix(tone,.15,st);ao*=1.-.45*dp*vis;nst=normalize(sg*t+n*.3);}
  // where the stack levels out (the saddle between thumb and palm) there are no edges to draw
  if(slv<.5)q=mix(vec3(C*.5,1.,0.),q,smoothstep(.06,.30,gl*uSc));
  if(slv<.5){float gr=smoothstep(.15,.19,fd),ed=(1.-smoothstep(.006+fw2*.1,.006+fw2*.9,abs(fd-.36)))*smoothstep(5.,2.5,fw2*U*.8);q=mix(vec3(0.,mix(.35,.7,en),-.4),q,gr);q.x=max(q.x,ed*.9);tone*=1.-fr;ao*=mix(mix(.22,.55,en),1.,smoothstep(.02,.20,fd));}
  vec3 tr=mix(OX*mix(1.1,1.5,uTint),BK*1.4,clamp(tone*1.2,0.,1.)*mix(1.,.6,uTint))*(1.+.42*q.z);
  vec3 te=mix(BK*1.7,OX*1.25,smoothstep(.02,.50,k));te=mix(te,vec3(.50,.145,.095),k*k*mix(.22,1.,uTint))*(1.+.10*q.z)*mix(.45,1.,side)*mix(.84,1.,uTint);tr=mix(tr,te,en)*(1.-.30*fo*(1.-.8*en));
  if(slv>.5){tr=mix(CR*1.1,BK,clamp(tone*1.3,0.,1.));ao*=mix(.25,1.,vU.z);if(part>3.5)ao*=.3;}
  vec3 nt=normalize(mix(n-t*de*.8*be,nst,st)),ne=normalize(t*.8+n*.6);
  c=lits(tr,nt,vP,ao,sh)*q.y+CR*mix(.25,.42,en)*ao*mix(1.,smoothstep(-.1,.5,nv),en)+OX*.55*st*ao;
  vec3 ec=mix(OX*1.5,CU,smoothstep(.0,.5,k)),e=mix(lits(ec,n,vP,ao,sh),lits(ec,ne,vP,ao,sh),.5*be)+OX*mix(.55,1.15,en)*ao*(1.-k);
  c=mix(c,e,q.x*mix(mix(.6,1.,k),mix(.55,1.,smoothstep(.05,.7,k))*mix(.80,1.,uTint),en));
 }else if(part>1.5){ // the loose sheets where the arm comes apart
  float r=vU.x*7.,w=fwidth(r);c=mix(OX*.9,BK*1.6,clamp(strp(r,w),0.,1.));c=mix(c,CU*mix(.55,.85,uTint),smoothstep(.975-w*.15,.985+w*.05,vU.x));c=lits(c,n,vP,ao,sh);
 }else{ // a nail: one smooth pale sheet, lit without steps. vS.x: distance in from the groove
  float b=vU.y,gd=vS.x,cov=1.-smoothstep(.46,.74,b),k=clamp((ln+.5)/1.5,0.,1.)*mix(.25,1.,sh)*mix(.45,1.,ao);vec3 h=normalize(key.xyz+v);
  c=CU*mix(.70,1.02,uTint);float lun=smoothstep(.09,-.09,length(vec2(vU.x*.62,(b-.02)*3.4))-.66);c=mix(c,CU*vec3(1.10,1.10,1.12)*mix(.80,1.06,uTint),.55*lun);
  float tip=smoothstep(.70,.90,b+.05*vU.x*vU.x);c=mix(c,vec3(1.,.93,.78)*mix(.76,1.04,uTint),.7*tip);
  if(vU.z>.5&&vU.z<1.5)c=mix(OX*.8,c*.55,tip);
  float con=mix(1.,mix(.05,1.,smoothstep(.0,.075,gd))*mix(.70,1.,smoothstep(.03,.50,gd)),cov),sp=pow(max(0.,dot(n,h)),38.)*.34+pow(max(0.,dot(n,h)),7.)*.10,f=pow(1.-max(0.,dot(n,v)),3.);
  vec3 L=keyC.rgb*key.w*(mix(k,ink(k),.18)*(vU.z>.5&&vU.z<1.5?.6:1.)+.16*tip*sh*smoothstep(.3,-.6,ln))+amb.rgb*ao*1.5,dl=lamp.xyz-vP;float r=length(dl);L+=lampC.rgb*lamp.w*max(0.,dot(n,dl/max(r,1e-4))*.8+.2)/(1.+r*r/(lampC.w*lampC.w))*ao;
  c=(c*L+keyC.rgb*key.w*sp*sh*vec3(.92,.90,.80))*con+rim.rgb*rim.w*f*ao*con*.8;}
 // reveal: the finger shafts come out of the dark first (0..0.5), then the palm, the nails and the arm (0.4..1)
 float col=part>.5?0.:vO.z;c=mix(fog.rgb,c,mix(smoothstep(.4,1.,uRev),smoothstep(0.,.5,uRev),col));
 o=vec4(fogged(c,vP),1.);}`;
const hand=(()=>{const deg=(...a)=>a.map(x=>x*Math.PI/180);
 const NB=16,QL=new Float32Array(60),JR=new Float32Array(60),AY=new Float32Array(20),AZ=new Float32Array(20),CP=new Float32Array(21*8),L=[0,0,0];
 let H=null,P=null,m=null,m2=null,slv={},ch=null; // header, program, meshes, chains
 // quaternions as plain arrays, preallocated. q[bone]: whole turn of a bone (1+3*chain+joint); ql[3*chain+joint]: turn of one joint alone; qw: the wrist
 const Qn=n=>Array.from({length:n},()=>[0,0,0,1]),q=Qn(NB),ql=Qn(15),qw=[0,0,0,1],t0=[0,0,0,1],t1=[0,0,0,1],jr=Array.from({length:NB},()=>[0,0,0]),jp=Array.from({length:NB},()=>[0,0,0]);
 const qAx=(o,k,a)=>{const s=Math.sin(a/2);o[0]=k[0]*s;o[1]=k[1]*s;o[2]=k[2]*s;o[3]=Math.cos(a/2);return o};
 const qMul=(o,a,b)=>{const x=a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],y=a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],z=a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],w=a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2],s=w<0?-1:1;o[0]=x*s;o[1]=y*s;o[2]=z*s;o[3]=w*s;return o};
 const qRot=(o,k,x,y,z)=>{const[a,b,c,w]=k,u=b*z-c*y+w*x,v=c*x-a*z+w*y,t=a*y-b*x+w*z;o[0]=x+2*(b*t-c*v);o[1]=y+2*(c*u-a*t);o[2]=z+2*(a*v-b*u);return o};
 const qPart=(o,k,w)=>{let s=0;for(let i=0;i<4;i++){o[i]=(i==3?1-w:0)+k[i]*w;s+=o[i]*o[i]}s=1/Math.sqrt(s);for(let i=0;i<4;i++)o[i]*=s;return o};
 const BASE=[7,11,15,19,2]; // pose offset of each chain
 // pose -> joint turns, bone turns and posed joints
 const solve=p=>{for(let f=0;f<5;f++){const c=ch[f],o=BASE[f],th=f==4,b=1+f*3,l=f*3;
   qAx(ql[l],c.X,p[o]);qMul(ql[l],ql[l],qAx(t0,c.Z,-p[o+1]));if(th)qMul(ql[l],ql[l],qAx(t0,c.Y,p[o+2]));qAx(ql[l+1],c.X,p[o+(th?3:2)]);qAx(ql[l+2],c.X,p[o+(th?4:3)]);
   for(let i=0;i<4;i++)q[b][i]=ql[l][i];qMul(q[b+1],q[b],ql[l+1]);qMul(q[b+2],q[b+1],ql[l+2]);
   for(let k=1;k<3;k++){const a=jr[b+k-1],d=jr[b+k];qRot(jp[b+k],q[b+k-1],d[0]-a[0],d[1]-a[1],d[2]-a[2]);jp[b+k][0]+=jp[b+k-1][0];jp[b+k][1]+=jp[b+k-1][1];jp[b+k][2]+=jp[b+k-1][2]}}
  qAx(qw,[1,0,0],-p[0]);qMul(qw,qw,qAx(t0,[0,0,1],p[1]))};
 // the vertex shader's skinning, for one rest point p. A direction d, if given, is turned along with it
 const jw=(u,z,k)=>{const zn=2*k*mix(.78,1.12,cl(z/(4*k)+.5)),x=cl((u+zn)/(2*zn));return .35*x*x*x*(x*(x*6-15)+10)+.65*x*x*(3-2*x)};
 const chain=(c,W,p0,d0)=>{const C=ch[c],o=[p0[0],p0[1],p0[2]],d=d0&&[d0[0],d0[1],d0[2]],e=sub(p0,C.o),u=dot(e,C.Y),z=dot(e,C.Z);for(let i=2;i>=0;i--){const w=i?W*W*jw(u-C.J[i],z,C.k):W;if(w<=0)continue;const J=jr[1+c*3+i];qPart(t1,ql[c*3+i],w);qRot(o,t1,o[0]-J[0],o[1]-J[1],o[2]-J[2]);o[0]+=J[0];o[1]+=J[1];o[2]+=J[2];if(d)qRot(d,t1,d[0],d[1],d[2])}return[o,d]};
 const pad=(f,al,dir)=>{const c=ch[f],x=cl(al)*64,i=Math.min(x|0,63),A=c.skin[i],B=c.skin[i+1],t=x-i,z=mix(A[0],B[0],t),wa=mix(A[1],B[1],t),wb=mix(A[3],B[3],t),W=Math.min(1,wa+wb),p=add(add(c.o,c.Y,Math.min(cl(al),.9995)*c.T),c.Z,z);let[o,d]=chain(f,W,p,dir);const g=A[3]>B[3]?A[2]:B[2];
  if(wb>.001&&g!=f){const[r,h]=chain(g,W,p,dir),e=wb/(wa+wb);o=mixv(o,r,e);if(d)d=mixv(d,h,e)}const ar=mix(A[4],B[4],t);if(ar>0){qPart(t1,qw,ar);const r=qRot([0,0,0],t1,p[0],p[1],p[2]);o=add(o,sub(r,p));if(d)qRot(d,t1,d[0],d[1],d[2])}return[o,d]};
 const NAME={index:0,middle:1,ring:2,little:3,thumb:4};
 // the nails: the same outline and curve as in the bake
 const nailH=(n,T,u)=>{const L=n.uF-n.uR,b=(u-n.uR)/L,m=(T-n.uR)/L;return n.h0*(b-m)*(b-1)/m+n.h1*b*(b-1)/(m*(m-1))+n.h2*b*(b-m)/(1-m)};
 const nailW=(n,u)=>{const b=(u-n.uR)/(n.uF-n.uR);if(b<=0||b>=1)return 0;const r=1-Math.min(b/.27,1),e=Math.max(0,(b-.40)/.60);return n.w0*Math.sqrt(1-Math.pow(r,2.3))*(1+.04*ss(.1,.5,b))*Math.pow(Math.max(0,1-Math.pow(e,2.3)),.53)};
 // collects small sheets of quads. V: vertices {p rest position, b bones, s strata/ao/fold/part, u extra, w}
 const sheets=()=>{const V=[],I=[];let base=0;return{V,I,add(nu,nv,fn,flip){const b=base;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)V.push(fn(i/nu,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const p=b+j*(nu+1)+i,q=p+nu+1;flip?I.push(p,q,p+1,p+1,q,q+1):I.push(p,p+1,q,p+1,q+1,q)}base+=(nu+1)*(nv+1)}}};
 const extras=arm=>{const S=sheets();
  for(let f=0;f<5;f++){const c=ch[f],n=c.nail,B=[f,f,1,0],k=c.k,th=.075*k,Ln=n.uF-n.uR,O=[];for(let i=0;i<=80;i++){const u=mix(n.uR,n.uF,.5-.5*Math.cos(Math.PI*i/80));O.push([nailW(n,u),u])}
   const at=(a,t,o)=>{const b=.5-.5*Math.cos(Math.PI*t),u=mix(n.uR,n.uF,b),x=a*nailW(n,u),z=-nailH(n,c.T,u)+n.rc-Math.sqrt(Math.max(.02,n.rc*n.rc-x*x))+o;let m=1e9;for(let i=0;i<80;i++){const ax=O[i][0],au=O[i][1],bx=O[i+1][0]-ax,bu=O[i+1][1]-au,h=cl(((Math.abs(x)-ax)*bx+(u-au)*bu)/(bx*bx+bu*bu));m=Math.min(m,Math.hypot(Math.abs(x)-ax-bx*h,u-au-bu*h))}
    return{p:add(add(add(c.o,c.X,x),c.Y,u),c.Z,z),d:m,b}},
    v=(a,t,o,side)=>{const r=at(a,t,o);return{p:r.p,b:B,s:[r.d/k,1,0,1],u:[a,r.b,side,0]}};
   S.add(30,44,(i,j)=>v(i*2-1,j,0,0),true);S.add(30,44,(i,j)=>v(i*2-1,j,th,1));S.add(1,88,(i,j)=>{const w=j<.5;return v(w?1:-1,w?j*2:2-j*2,i*th,2)},true)}
  // below the wrist the stack comes apart into loose signatures, thinner and further apart, each a little out of true
  let y=arm.y+1.15,t=1.15;for(let k=0;k<9;k++){const e=k/8,ox=(H01(k*3.1)-.5)*.7*e*e,oz=(H01(k*5.3)-.5)*.7*e*e,tx=(H01(k*7.7)-.5)*.09*e,tz=(H01(k*2.3)-.5)*.09*e,ao=mix(1,.30,e*e),y0=y,th=t,at=(a,q,h)=>{const R=arm.r[Math.round(a/TAU*64)]*1.02*q,x=Math.cos(a)*R,z=Math.sin(a)*R;return[arm.cx+ox+x,y0-h+x*tx+z*tz,arm.cz+oz+z]};
   S.add(64,k?1:3,(i,j)=>({p:at(i*TAU,1,j*th),b:[0,0,0,0],s:[y0-j*th,ao,0,0],u:[9,0,0,1]}));for(const h of k?[0,th]:[th])S.add(64,3,(i,j)=>({p:at(i*TAU,j,h),b:[0,0,0,0],s:[0,ao,0,2],u:[j,0,0,1]}),h==0);y-=th+.05+.075*k;t*=.74}
  return S};
 const H01=n=>{const s=Math.sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s)};
 // sleeves: knife pleats round the wrist, every pleat a page. y1: lower end; r1: radius there; rib: pleats thin out into ribbons below this height
 const bell=(y1,r1,rib)=>{const S=sheets(),NP=30,y0=-6.2,NR=28,R=y=>5.35+.55*Math.exp(-(y0-y)*1.1)*.8+(r1-5.35)*Math.pow(cl((y0-y)/(y0-y1)),1.55)+.35*cl((y0-y)/3);
  for(const inn of[0,1])for(let k=0;k<NP*2;k++)S.add(3,inn?8:NR,(i,j)=>{const e=Math.pow(j,1.35),tri=k%2==0?i:1-i,cr=k%2==0?1-i:i,lo=inn&&rib?mix(y0,y1,.3):y1,top=y0-.34*(1-Math.pow(1-Math.abs(cr*2-1),.8))-.0*tri,bot=rib?lo-1.6*H01((k>>1)*3.7):lo-.45*Math.sin(Math.PI*Math.min(1,tri))*(inn?0:1),y=mix(top,bot,e),r=R(y),am=(.10+.16*ss(y0-1,y1,y))*r,thin=rib?ss(rib,y1,y):0,ia=mix((k+i)/(NP*2),(2*(k>>1)+1)/(NP*2),thin*.96),a=ia*TAU,q=(tri-.45)*am-(inn?.10:0);
    return{p:[Math.cos(a)*(r+q),y,Math.sin(a)*(r*.84+q)-.1],b:[0,0,0,0],s:[(k+i)*2.0,inn?.2:1,0,inn?4:3],u:[i,y,tri*mix(1,.5,ss(y0-1.5,y0,y))+.12,1]}},!!inn);
  return S};
 // split long edges once more, bending the new points onto the curve given by the normals (cubic Hermite), so close views have no facets
 const refine=(d,want)=>{const{pos:P,N,G,B4,S4,U4,idx}=d,V=P.length/3,M=new Map(),p=[],n=[],g=[],b=[],s=[],u=[],wt=new Float64Array(5);let nv=V;
  const mid=(i,j)=>{const key=i<j?i*1048576+j:j*1048576+i,h=M.get(key);if(h!==undefined)return h;const I=i*3,J=j*3,dx=P[J]-P[I],dy=P[J+1]-P[I+1],dz=P[J+2]-P[I+2],l=Math.hypot(dx,dy,dz),y=(P[I+1]+P[J+1])/2;let id=-1;
   if(l>want(S4[i*4+3],y,S4[i*4+2])){id=nv++;const na=dx*N[I]+dy*N[I+1]+dz*N[I+2],nb=dx*N[J]+dy*N[J+1]+dz*N[J+2],c=N[I]*N[J]+N[I+1]*N[J+1]+N[I+2]*N[J+2]>.55?.125:0;for(let k=0;k<3;k++){p.push((P[I+k]+P[J+k])/2+c*(nb*N[J+k]-na*N[I+k]));n.push(N[I+k]+N[J+k]);g.push((G[I+k]+G[J+k])/2)}
    const m=n.length-3,q=Math.hypot(n[m],n[m+1],n[m+2])||1;for(let k=0;k<3;k++)n[m+k]/=q;const ga=dx*G[I]+dy*G[I+1]+dz*G[I+2],gb=dx*G[J]+dy*G[J+1]+dz*G[J+2],I4=i*4,J4=j*4;
    s.push((S4[I4]+S4[J4])/2+(c?(ga-gb)/8:0),(S4[I4+1]+S4[J4+1])/2,(S4[I4+2]+S4[J4+2])/2,S4[I4+3]);for(let k=0;k<4;k++)u.push((U4[I4+k]+U4[J4+k])/2);
    // shares of the chains: average, keep the two largest
    wt.fill(0);for(const v of[I4,J4]){const W=B4[v+2],e=B4[v+3];wt[B4[v]]+=W*(1-e)/2;wt[B4[v+1]]+=W*e/2}let a=B4[I4],f=-1;for(let k=0;k<5;k++)if(wt[k]>wt[a])a=k;for(let k=0;k<5;k++)if(k!=a&&wt[k]>0&&(f<0||wt[k]>wt[f]))f=k;const W=wt[a]+(f<0?0:wt[f]);b.push(a,f<0?a:f,W,f<0||W<=0?0:wt[f]/W)}
   M.set(key,id);return id};
  const I2=[];for(let t=0;t<idx.length;t+=3){const a=idx[t],b0=idx[t+1],c=idx[t+2],x=mid(a,b0),y=mid(b0,c),z=mid(c,a),k=(x>=0)+(y>=0)+(z>=0);
   if(k==0)I2.push(a,b0,c);else if(k==3)I2.push(a,x,z,x,b0,y,z,y,c,x,y,z);else{const v=[a,b0,c],m=[x,y,z];let r=0;if(k==1){while(m[r]<0)r++;const A=v[r],B=v[(r+1)%3],C=v[(r+2)%3],D=m[r];I2.push(A,D,C,D,B,C)}else{while(m[r]>=0)r++;const A=v[r],B=v[(r+1)%3],C=v[(r+2)%3],D=m[(r+1)%3],E=m[(r+2)%3];I2.push(A,B,D,A,D,E,E,D,C)}}}
  const cat=(a,x)=>{const o=new Float32Array(a.length+x.length);o.set(a);o.set(x,a.length);return o};return{pos:cat(P,p),N:cat(N,n),G:cat(G,g),B4:cat(B4,b),S4:cat(S4,s),U4:cat(U4,u),idx:new Uint32Array(I2)}};
 // place across the nearest fold and depth there, from the same formulas as the bake. A triangle between two folds belongs to one of them: its far corners are doubled
 const folds=d=>{let{pos:P,N,G,B4,S4,U4,idx}=d;const V=P.length/3,fi=new Int8Array(V).fill(-1),R=(i,F)=>{const c=ch[F>>2],f=c.folds[F&3],e=[P[i*3]-c.o[0],P[i*3+1]-c.o[1],P[i*3+2]-c.o[2]],z=dot(e,c.Z);return(dot(e,c.Y)+.30*(Math.sqrt(z*z+.5)-.7)-f[0])/f[2]};
  for(let i=0;i<V;i++){if(S4[i*4+3]!=0||U4[i*4]>5)continue;const a=B4[i*4],c=ch[a],e=[P[i*3]-c.o[0],P[i*3+1]-c.o[1],P[i*3+2]-c.o[2]],z=dot(e,c.Z);let r=9,A=0;for(let k=0;k<(a==4?2:4);k++){const x=R(i,a*4+k);if(Math.abs(x)<Math.abs(r)){r=x;A=c.folds[k][1];fi[i]=a*4+k}}
   U4[i*4+1]=r;U4[i*4+2]=Math.abs(r)<1.5&&B4[i*4+2]>.5?A*ss(-.9,.9,z)*ss(.45,.10,B4[i*4+3])*ss(3.4,2.7,Math.hypot(dot(e,c.X),z)/c.k):0}
  const ex=[],M=new Map();idx=idx.slice();for(let t=0;t<idx.length;t+=3){let b=-1,m=0;for(let k=0;k<3;k++){const v=idx[t+k],A=S4[v*4+3]==0?U4[v*4+2]:0;if(A>m){m=A;b=fi[v]}}if(b<0)continue;for(let k=0;k<3;k++){const v=idx[t+k];if(fi[v]==b)continue;const key=v*32+b;let n=M.get(key);if(n===undefined){n=V+ex.length;M.set(key,n);ex.push([v,R(v,b)])}idx[t+k]=n}}
  const dup=(A,n)=>{const o=new Float32Array(A.length+ex.length*n);o.set(A);ex.forEach(([v],i)=>{for(let k=0;k<n;k++)o[A.length+i*n+k]=A[v*n+k]});return o};U4=dup(U4,4);ex.forEach(([,r],i)=>{U4[(V+i)*4+1]=r});return{pos:dup(P,3),N:dup(N,3),G:dup(G,3),B4:dup(B4,4),S4:dup(S4,4),U4,idx}};
 // cut the triangles of the folds along the edges of the steps, so that the steps are straight and sharp
 const terrace=d=>{const{pos,N,G,B4,S4,U4}=d,V=pos.length/3,out=[],T=[],p=[],n=[],g=[],b=[],s=[],u=[],I=d.idx;let nv=V;const at=(A,x,sz,i,k)=>i<V?A[i*sz+k]:x[(i-V)*sz+k],R=i=>at(U4,u,4,i,1),lv=[];for(const c of[.24,.54,.84,1.14])for(const e of[-.035,.035])lv.push(c+e,-c-e);lv.push(1.34,-1.34);
  for(let i=0;i<V;i++)if(S4[i*4+3]==0&&U4[i*4+2]>0)for(const l of lv)if(Math.abs(U4[i*4+1]-l)<.008)U4[i*4+1]=l;
  let tri=[];for(let t=0;t<I.length;t+=3){const a=I[t],q=I[t+1],c=I[t+2];(S4[a*4+3]==0&&U4[a*4+2]+U4[q*4+2]+U4[c*4+2]>0&&Math.max(Math.abs(U4[a*4+1]),Math.abs(U4[q*4+1]),Math.abs(U4[c*4+1]))<2?tri:out).push(a,q,c)}
  for(const l of lv){const M=new Map(),nx=[],mid=(i,j)=>{if(i>j)[i,j]=[j,i];const key=i*4194304+j,h=M.get(key);if(h!==undefined)return h;const f=(l-R(i))/(R(j)-R(i)),L=(A,x,sz,o)=>{for(let k=0;k<sz;k++)o.push(mix(at(A,x,sz,i,k),at(A,x,sz,j,k),f))};L(pos,p,3,p);L(N,n,3,n);L(G,g,3,g);L(S4,s,4,s);L(U4,u,4,u);u[u.length-3]=l;const w=f<.5?i:j;b.push(at(B4,b,4,w,0),at(B4,b,4,w,1),mix(at(B4,b,4,i,2),at(B4,b,4,j,2),f),at(B4,b,4,w,3));M.set(key,nv);return nv++};
   for(let t=0;t<tri.length;t+=3){const i0=tri[t],i1=tri[t+1],i2=tri[t+2],e0=R(i0)-l,e1=R(i1)-l,e2=R(i2)-l;if((e0<=0&&e1<=0&&e2<=0)||(e0>=0&&e1>=0&&e2>=0)){nx.push(i0,i1,i2);continue}const v=[i0,i1,i2],e=[Math.sign(e0),Math.sign(e1),Math.sign(e2)];let k=0;
    const z=e.indexOf(0);if(z>=0){const a=v[z],q=v[(z+1)%3],c=v[(z+2)%3],m=mid(q,c);nx.push(a,q,m,a,m,c);continue}
    while(e[(k+1)%3]!=e[(k+2)%3])k++;const a=v[k],q=v[(k+1)%3],c=v[(k+2)%3],x=mid(a,q),y=mid(a,c);nx.push(a,x,y,x,q,c,x,c,y)}
   tri=nx}
  const cat=(a,x)=>{const o=new Float32Array(a.length+x.length);o.set(a);o.set(x,a.length);return o},ix=new Uint32Array(out.length+tri.length);ix.set(out);ix.set(tri,out.length);return{pos:cat(pos,p),N:cat(N,n),G:cat(G,g),B4:cat(B4,b),S4:cat(S4,s),U4:cat(U4,u),idx:ix}};
 const build=d=>mesh({attrs:[{data:d.pos,size:3},{data:d.N,size:3},{data:d.G,size:3},{data:d.B4,size:4},{data:d.S4,size:4},{data:d.U4,size:4}],idx:d.idx});
 const decode=B=>{const n=new DataView(B).getUint32(0,true);H=JSON.parse(new TextDecoder().decode(new Uint8Array(B,4,n)));ch=H.chains;let at=4+n;const st={};for(const[k,l]of H.streams){st[k]=new Uint8Array(B,at,l);at+=l}
  const V=H.V,u16=a=>{const o=new Float32Array(V);let p=0;for(let i=0;i<V;i++){const z=a[i]|a[V+i]<<8;p=(p+(z>>1^-(z&1)))&65535;o[i]=p/65535}return o},u8=a=>{const o=new Float32Array(V);let p=0;for(let i=0;i<V;i++){p=(p+a[i])&255;o[i]=p/255}return o};
  const x=u16(st.px),y=u16(st.py),z=u16(st.pz),s=u16(st.s),w=u16(st.w),be=u16(st.be),ar=u8(st.ar),ao=u8(st.ao),fo=u8(st.fo),nd=u16(st.nd),pos=new Float32Array(V*3);
  for(let i=0;i<V;i++){pos[i*3]=x[i]*H.ext+H.bmin[0];pos[i*3+1]=y[i]*H.ext+H.bmin[1];pos[i*3+2]=z[i]*H.ext+H.bmin[2];s[i]=mix(H.s[0],H.s[1],s[i])}
  // triangles: each byte names a recent edge to continue and a new, recent or explicit vertex
  const idx=new Uint32Array(H.F*3),E=[],F=[];let c=0,e=0,nv=0,k=0;const vx=a=>{let v;if(a==0)v=nv++;else if(a==15){v=nv-(st.extra[e]|st.extra[e+1]<<8);e+=2}else return F[a-1];F.unshift(v);if(F.length>14)F.pop();return v},pe=(a,b)=>{E.unshift([a,b]);if(E.length>15)E.pop()};
  while(k<H.F*3){const b=st.code[c++];let v0,v1,v2;if(b>>4<15){[v0,v1]=E[b>>4];v2=vx(b&15);pe(v0,v2);pe(v2,v1)}else{const d=st.code[c++],g=st.code[c++];v0=vx(d>>4);v1=vx(d&15);v2=vx(g);pe(v1,v0);pe(v2,v1);pe(v0,v2)}idx[k++]=v0;idx[k++]=v1;idx[k++]=v2}
  // smooth normals and the gradient of the strata coordinate
  const N=new Float32Array(V*3),G=new Float32Array(V*3),A=new Float32Array(V);
  for(let i=0;i<idx.length;i+=3){const a=idx[i],b=idx[i+1],d=idx[i+2],ux=pos[b*3]-pos[a*3],uy=pos[b*3+1]-pos[a*3+1],uz=pos[b*3+2]-pos[a*3+2],vx=pos[d*3]-pos[a*3],vy=pos[d*3+1]-pos[a*3+1],vz=pos[d*3+2]-pos[a*3+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l2=nx*nx+ny*ny+nz*nz,l=Math.sqrt(l2)||1e-9,p=s[b]-s[a],r=s[d]-s[a];
   // grad = (p * (v x n) + r * (n x u)) / |n|^2, summed with area weight
   const gx=(p*(vy*nz-vz*ny)+r*(ny*uz-nz*uy))/l,gy=(p*(vz*nx-vx*nz)+r*(nz*ux-nx*uz))/l,gz=(p*(vx*ny-vy*nx)+r*(nx*uy-ny*ux))/l;
   for(const v of[a,b,d]){N[v*3]+=nx;N[v*3+1]+=ny;N[v*3+2]+=nz;G[v*3]+=gx;G[v*3+1]+=gy;G[v*3+2]+=gz;A[v]+=l}}
  const B4=new Float32Array(V*4),S4=new Float32Array(V*4),U4=new Float32Array(V*4);
  for(let i=0;i<V;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let j=0;j<3;j++){N[i*3+j]/=l;G[i*3+j]/=A[i]||1}B4.set([st.ba[i],st.bb[i],w[i],be[i]],i*4);S4.set([s[i],ao[i],fo[i],0],i*4);U4[i*4]=nd[i];U4[i*4+3]=ar[i]}
  const arm={y:1e9,r:new Float64Array(65),cx:0,cz:0};{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<V;i++)arm.y=Math.min(arm.y,pos[i*3+1]);for(let i=0;i<V;i++)if(Math.abs(pos[i*3+1]-arm.y-1.3)<.5){a=Math.min(a,pos[i*3]);b=Math.max(b,pos[i*3]);c=Math.min(c,pos[i*3+2]);d=Math.max(d,pos[i*3+2])}arm.cx=(a+b)/2;arm.cz=(c+d)/2;const n=new Float64Array(64);for(let i=0;i<V;i++)if(Math.abs(pos[i*3+1]-arm.y-1.3)<.5){const x=pos[i*3]-arm.cx,z=pos[i*3+2]-arm.cz,q=(Math.atan2(z,x)/TAU+1)*64;for(let k=-2;k<4;k++){const m=(Math.floor(q)+k)%64,w=Math.max(0,2.2-Math.abs(q%64-m-(q%64-m>32?64:q%64-m<-32?-64:0)));arm.r[m]+=w*Math.hypot(x,z);n[m]+=w}}for(let k=0;k<64;k++)arm.r[k]/=n[k]||1;arm.r[64]=arm.r[0]}
  // the ragged end of the scan is cut away; the first signature takes over from it
  const I3=new Uint32Array(idx.length),cut=arm.y+.80;let n3=0;for(let i=0;i<idx.length;i+=3)if(pos[idx[i]*3+1]>cut||pos[idx[i+1]*3+1]>cut||pos[idx[i+2]*3+1]>cut){I3[n3++]=idx[i];I3[n3++]=idx[i+1];I3[n3++]=idx[i+2]}
  return addSheets({pos,N,G,B4,S4,U4,idx:I3.slice(0,n3)},extras(arm))};
 // sheets -> vertex arrays, after those of d if given. Normals from the faces, strata gradient from each face
 const addSheets=(d,X)=>{const V=d?d.pos.length/3:0,n0=d?d.idx.length:0,n2=X.V.length,cat=(a,n)=>{const o=new Float32Array((V+n2)*n);if(a)o.set(a);return o},P2=cat(d&&d.pos,3),N2=cat(d&&d.N,3),G2=cat(d&&d.G,3),B2=cat(d&&d.B4,4),S2=cat(d&&d.S4,4),U2=cat(d&&d.U4,4),I2=new Uint32Array(n0+X.I.length);if(d)I2.set(d.idx);
  X.V.forEach((v,i)=>{P2.set(v.p,(V+i)*3);B2.set(v.b,(V+i)*4);S2.set(v.s,(V+i)*4);U2.set(v.u,(V+i)*4)});X.I.forEach((v,i)=>{I2[n0+i]=v+V});
  for(let i=n0;i<I2.length;i+=3){const a=I2[i]*3,b=I2[i+1]*3,d=I2[i+2]*3,u=[P2[b]-P2[a],P2[b+1]-P2[a+1],P2[b+2]-P2[a+2]],w=[P2[d]-P2[a],P2[d+1]-P2[a+1],P2[d+2]-P2[a+2]],n=cross(u,w),l2=dot(n,n)||1e-9,o=z=>S2[z/3*4],gr=add(mul(cross(w,n),(o(b)-o(a))/l2),cross(n,u),(o(d)-o(a))/l2);for(const v of[a,b,d])for(let j=0;j<3;j++){N2[v+j]+=n[j];if(l2>1e-7)G2[v+j]=gr[j]}}
  for(let i=V;i<V+n2;i++){const l=Math.hypot(N2[i*3],N2[i*3+1],N2[i*3+2])||1;for(let j=0;j<3;j++)N2[i*3+j]/=l}
  return{pos:P2,N:N2,G:G2,B4:B2,S4:S2,U4:U2,idx:I2}};
 const api={
  init(){const d=decode(ASSET[typeof HAND_DEV=='string'?HAND_DEV:'hand']);for(let f=0;f<5;f++){const c=ch[f];for(let k=0;k<3;k++){jr[1+f*3+k]=add(c.o,c.Y,c.J[k]);JR.set([...jr[1+f*3+k],c.J[k]],(f*3+k)*4)}jp[1+f*3]=jr[1+f*3].slice();AY.set([...c.Y,c.k],f*4);AZ.set([...c.Z,0],f*4)}
   m=build(folds(d));api.tris=d.idx.length/3;
   const w=(part,y,fo)=>part>1.5||y<-13?9:part>.5?.2:y>9?(fo>.25?.135:.32):.52,e=terrace(folds(refine(refine(d,w),w)));m2=build(e);api.trisNear=e.idx.length/3;slv={cuff:build(addSheets(null,bell(-14.2,8.6,0))),full:build(addSheets(null,bell(-34,17,-15)))};P=prog('hand',HAND_VS,HAND_FS)},
  POSES:{
   //      wrist    thumb: flex spread roll mid tip   index: flex spread 2nd 3rd   middle          ring            little
   flat:   deg(0,0,     0,0,0,0,0,           0,0,0,0,      0,0,0,0,       0,0,0,0,       0,0,0,0),
   towers: deg(0,0,     -6,-15,-8,4,2,       1,2,4,3,      -1,0,4,3,      1,-2,5,3,      3,-4,7,4),
   rest:   deg(24,-4,   10,-14,12,12,16,     16,2,26,14,   24,0,32,18,    30,-1,36,20,   34,-5,34,18),
   pinch:  deg(-14,0,   38.1,4.4,-86.2,-12.2,-34.9, 69.3,16.9,27.1,22.6, 28,0,26,12,  14,-3,20,8,    2,-9,16,6),
   reach:  deg(-16,4,   8,-16,10,10,12,      -4,2,8,5,     8,0,16,10,     18,-1,26,14,   16,-6,22,12),
   turnpage:deg(-20,0,  4,6,6,8,4,           18,4,16,-10,  34,0,34,16,    42,-2,40,20,   40,-6,38,18),
   hold:   deg(-22,0,   -4,9,0,12,10,        22,6,24,12,   26,0,26,14,    28,-5,26,14,   28,-10,26,12)},
  mixPose(a,b,t,out){out=out||[];for(let i=0;i<23;i++)out[i]=a[i]+(b[i]-a[i])*t;return out},
  // along 0 = first joint, 1 = tip. On the drawn skin for every finger over the whole range
  point(pose,name,along=1){solve(pose);return pad(NAME[name],along)[0]},
  // pad surface at a point along a finger: p position, n outward normal of the pad, t direction toward the tip, x across the pad
  frame(pose,name,along=1){solve(pose);const f=NAME[name],c=ch[f],[p,d]=pad(f,along,c.X),h=.35/c.T,a=cl(along,h,.985),t=nrm(sub(pad(f,Math.min(a+h,1))[0],pad(f,a-h)[0])),x=nrm(add(d,t,-dot(d,t)));return{p,n:cross(x,t),t,x}},
  pinchPoint(pose){return mixv(api.frame(pose,'index',api.PINCH[0]).p,api.frame(pose,'thumb',api.PINCH[1]).p,.5)},PINCH:[.93,.92],
  draw({M,pose,tint=0,reveal=1,mirror=false,sleeve='none'}){if(reveal<=0)return;solve(pose);const sc=Math.hypot(M[0],M[1],M[2]);
   for(let i=0;i<15;i++)for(let k=0;k<4;k++)QL[i*4+k]=ql[i][k];
   // occluder capsules: 15 finger bones, 4 palm bones, the thumb's root is a finger bone, 1 forearm, 1 heel
   let k=0;const cap=(a,b,r,s)=>{CP[k++]=a[0];CP[k++]=a[1];CP[k++]=a[2];CP[k++]=r;CP[k++]=b[0];CP[k++]=b[1];CP[k++]=b[2];CP[k++]=s},e=[0,0,0];
   for(let f=0;f<5;f++){const c=ch[f],b=1+f*3;for(let i=0;i<3;i++){let to=jp[b+i+1];if(i==2){const l=c.T-c.J[2]-1.3*c.k,y=c.Y;qRot(e,q[b+2],y[0]*l,y[1]*l,y[2]*l);e[0]+=jp[b+2][0];e[1]+=jp[b+2][1];e[2]+=jp[b+2][2];to=e}cap(jp[b+i],to,(f==4&&i==0?2.6:[1.85,1.65,1.35][i])*c.k,1)}}
   for(let f=0;f<4;f++)cap([(1.5-f)*2,4,-.3],jr[1+f*3],2.3,1);cap([0,2,0],[0,6,0],3,1);cap([5,6,2],[7.5,12,3.4],2.6,1);
   const K=frame.key;L[0]=(M[0]*K[0]+M[1]*K[1]+M[2]*K[2])/sc*(mirror?-1:1);L[1]=(M[4]*K[0]+M[5]*K[1]+M[6]*K[2])/sc;L[2]=(M[8]*K[0]+M[9]*K[1]+M[10]*K[2])/sc;
   const V=frame.PV,pix=2/(Math.hypot(V[1],V[5],V[9])*frame.res[1]),S=slv[sleeve];
   P.use().v4a('uQ',QL).v4a('uJ',JR).v4a('uY',AY).v4a('uZ',AZ).v4('uW',qw[0],qw[1],qw[2],qw[3]).v4a('uC',CP).m4('uM',M).v3('uL',L).f('uMir',mirror?-1:1).f('uSc',sc).f('uPix',pix).f('uTint',tint).f('uRev',reveal).f('uCuf',S?1:0);
   // distance from the eye to the middle of the hand decides which copy is drawn; at the switch an edge is under a pixel off
   let near;const cx=M[4]*22+M[12],cy=M[5]*22+M[13],cz=M[6]*22+M[14];near=(Math.hypot(cx,cy,cz)/sc-30)*pix/.04;P.f('uTer',ss(1,.7,near));(near<1?m2:m).draw();if(S)S.draw()},
  _dbg:()=>({H,ch,q,ql,jp,jr,solve,pad})
 };
 return api})();
