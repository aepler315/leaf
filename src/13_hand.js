// ---------- her right hand. Hand space: origin at the wrist crease, +y wrist -> fingertips, +z out of the palm, +x toward the thumb.
// 1 hand unit = 1 face unit = 1000 world units. Wrist to middle fingertip = 48. The palm never moves with a pose: the wrist angles bend the forearm.
// A pose is 23 joint angles in radians:
//  0 wrist flex (+ = hand folds palmward)  1 wrist deviation (+ = toward the thumb)
//  thumb: 2 flex across the palm  3 spread away from the index  4 roll  5 middle joint  6 tip joint
//  index 7..10, middle 11..14, ring 15..18, little 19..22: flex at the knuckle (+ = toward the palm), spread (+ = toward the thumb), 2nd joint, 3rd joint
// Everything returned by point / pinchPoint / frame is in hand units for the RIGHT hand; for a mirrored (left) hand negate x, then apply M.
// draw: M = hand units -> camera-relative world units (uniform scale, normally 1000; the hand is mirrored inside, before M).
//  tint 0 = black and oxblood stone with hairline edges, 1 = as pale as she gets. reveal 0 = not drawn, 0..0.5 the finger shafts come out of the dark, 0.4..1 the palm, nails and sleeve.
// Mesh and skin weights come from tools/bake_hand.mjs; nails, their folds and the sleeve are built here. Needs CULL_FACE off.
const HAND_VS=`
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aG;layout(location=3) in vec4 aB;layout(location=4) in vec4 aS;layout(location=5) in vec4 aU;
uniform vec4 uQ[17],uJ[17],uA[17],uC[42];uniform mat4 uM;uniform vec3 uL;uniform float uMir;
out vec3 vP,vN,vG,vR;out vec4 vS,vU;out vec3 vO;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 qb(int c,float w){int p=(c==16||(c-1)%3==0)?0:c-1;return normalize(mix(uQ[p],uQ[c],w));}
void main(){int a=int(aB.x+.5),b=int(aB.y+.5);vec4 q=qb(a,aB.z);vec3 p=uA[a].xyz+qr(q,aP-uJ[a].xyz),n=qr(q,aN),g=qr(q,aG);
 if(aB.w>.001){vec4 r=qb(b,aB.z);p=mix(p,uA[b].xyz+qr(r,aP-uJ[b].xyz),aB.w);n=mix(n,qr(r,aN),aB.w);g=mix(g,qr(r,aG),aB.w);}
 n=normalize(n);
 // fingers shade and shadow each other: every bone is a capsule, tested once per vertex
 float sh=1.,oc=1.;if(aS.w<1.5){vec3 o=p+n*.12;for(int i=0;i<21;i++){vec3 A=uC[i*2].xyz,B=uC[i*2+1].xyz-A;float r=uC[i*2].w,bb=dot(B,B);vec3 w=o-A;float h=clamp(dot(w,B)/bb,0.,1.);vec3 d=B*h-w;float l=length(d),cl=l-r,near=smoothstep(.25,1.6,cl);
   oc*=1.-.62*near*max(0.,dot(n,d)/l+.15)*r*r/(l*l);
   // closest approach of the light ray to the bone
   float e=dot(uL,B),f=dot(uL,w),k=dot(B,w),dn=bb-e*e,s=dn>1e-4?clamp((k-e*f)/dn,0.,1.):0.;float t=max(0.,e*s-f);s=clamp((k+t*e)/bb,0.,1.);t=max(0.,e*s-f);
   float m=length(o+uL*t-A-B*s),pen=.35+t*.085;sh*=1.-near*smoothstep(0.,1.,t)*(1.-smoothstep(r-pen,r+pen,m))*uC[i*2+1].w;}}
 vO=vec3(sh,oc,a==16||a==0?0.:a>12?smoothstep(-3.5,2.5,dot(aP-uJ[14].xyz,normalize(uJ[15].xyz-uJ[14].xyz))):(a-1)%3>0?1.:smoothstep(.55,1.,aB.z*(1.-aB.w)));vR=aP;vS=aS;vU=aU;p.x*=uMir;n.x*=uMir;g.x*=uMir;
 vec4 w=uM*vec4(p,1.);vP=w.xyz;vN=mat3(uM)*n;vG=mat3(uM)*g;gl_Position=PV*vec4(w.xyz,1.);}`;
const HAND_FS=`
in vec3 vP,vN,vG,vR;in vec4 vS,vU;in vec3 vO;out vec4 o;uniform float uSc,uPix,uTint,uRev;
// The strata. s: height in the stack; fw: change of s per pixel; P: finest spacing in pixels; sn: how far the step faces are turned to us;
// lt, ln: light along the stack and along the surface normal; de: step height as a share of P; C: share of the surface that is cut edge.
// Lines are nested in octaves. The finest octave is the one whose lines are P..2P pixels apart and its lines grow from nothing, so nothing pops and nothing is finer than the screen.
// Returns: cut sheet edges, shading of the treads, tone of each sheet
vec3 strata(float s,float fw,float P,float sn,float lt,float ln,float de,float C){float lv=log2(P*fw),c=ceil(lv),f=c-lv,la=exp2(c),E=0.,S=1.,T=0.;
 for(int j=0;j<4;j++){float i=floor(s/la+.5),x=(s-i*la)/fw,r=float(j)+f,h=h1(vec2(i*la*.37+1.7,3.1)),am=min(r,1.),m=min(r,3.),st=de*P*exp2(m*.62);
  float hw=C*P*am*(.75+.22*max(0.,m-1.))*(.75+.5*h)+.5*st*am*max(0.,sn);
  E=max(E,clamp(min(x+hw,.5)-max(x-hw,-.5),0.,1.));
  float y=x-hw,len=st*(.9+2.2*max(0.,-lt)/max(ln,.3));S*=1.-am*smoothstep(-.6,.4,y)*exp(-max(y,0.)/len)*(.40+.09*m);
  T+=(h1(vec2(floor(s/la)*la*.37+5.3,1.9))-.5)*(j==0?f:j==3?1.-f:1.);la*=2.;}
 return vec3(E,S,T);}
// a cornice: a step of real size h (px) every la of the stack. It shrinks with distance like any other thing, which is what makes a finger read as a cliff
vec2 ledge(float s,float fw,float la,float h,float sn,float lt,float ln){float x=(s-floor(s/la+.5)*la)/fw,hw=.5*h*max(0.,sn)+min(.45,h*.3),y=x-hw,len=h*(.55+1.8*max(0.,-lt)/max(ln,.3))+.01,vis=smoothstep(3.,8.,la/fw);
 return vec2(clamp(min(x+hw,.5)-max(x-hw,-.5),0.,1.)*vis,1.-vis*smoothstep(-.6,.4,y)*exp(-max(y,0.)/len)*min(.8,h*.35));}
// lit() with a shadow on the key light only
vec3 lits(vec3 c,vec3 n,vec3 p,float ao,float sh){vec3 v=normalize(-p),m=n-key.xyz*(dot(n,key.xyz)+keyC.w)*(1.-sh);float a=pow(1.-max(0.,dot(n,v)),3.),b=pow(1.-max(0.,dot(m,v)),3.);return lit(c,m,p,ao)+rim.rgb*rim.w*ao*(a-b);}
void main(){float D=length(vP),part=vS.w;vec3 v=-vP/D,n=normalize(vN),c;float ao=vS.y*vO.y,sh=vO.x;
 if(part<.5||part>1.5){if(part>1.5&&dot(n,v)<0.)n=-n;
  // sheets are lapped so that their cut edges face the wrist: seen from the palm, looking up, they are ledges
  float s=-vS.x,U=uSc/(D*uPix),far=smoothstep(3.8,1.0,log2(U)),near=smoothstep(4.5,8.5,log2(U)),R=max(res.y/720.,.7); // U: pixels per hand unit
  vec3 g=-vG/(uSc*uSc);g-=n*dot(n,g);float gl=max(length(g),2e-4/uSc),tv;vec3 t=g/gl;tv=dot(t,v)/max(dot(n,v),.03);float fw=gl*D*uPix*sqrt(1.+tv*tv),fa=length(vec2(dFdx(s),dFdy(s)));fw=clamp(fw,fa*.75,fa*1.5+1e-9);float sn=tv/sqrt(1.+tv*tv);
  float ln=dot(n,key.xyz),k=clamp((ln+keyC.w)/(1.+keyC.w),0.,1.)*sh*mix(.4,1.,ao),lt=dot(t,key.xyz);
  float P=mix(mix(3.7,6.2,near),3.0,far)*R,C=mix(mix(.10,.30,uTint),mix(.20,.58,uTint),k)*mix(1.,.42,near),de=mix(.16,.36,vS.z);
  float slv=step(1.5,part);P*=1.+.6*slv;C*=1.-.72*slv;
  vec3 q=strata(s,fw,P,sn,lt,ln,de,C);
  if(part>3.5)q=vec3(0.,1.,0.);
  // big fixed strata carry the perspective: bands of tone in three sizes and cornices in two
  float tone=(.2-.08*far+.40*near)*strp(s*.5,fw*.5)+(.34+.1*near)*strp(s*4.,fw*4.)+.2*strp(s*32.,fw*32.);
  if(part<.5){float d=1.+1.4*vS.z;vec2 l1=ledge(s,fw,2.,U*.07*(1.+.3*vS.z),sn,lt,ln),l2=ledge(s,fw,.25,U*.016*d,sn,lt,ln);float lx=max(l1.x,l2.x);q.x=max(q.x*(1.-.5*near),lx*mix(1.,.42+.58*smoothstep(.2,.8,q.x)+.25*q.z,near));q.y*=l1.y*l2.y;}
  vec3 tr=mix(OX*mix(1.1,1.5,uTint),BK*1.4,clamp(tone*1.2,0.,1.)*mix(1.,.6,uTint))*(1.+.42*q.z);
  if(part>1.5){tr=mix(CR*1.1,BK,clamp(tone*1.3,0.,1.));ao*=mix(.25,1.,vU.w)*smoothstep(-30.,-12.,vU.y);if(part>2.5)ao*=.25;}
  vec3 nt=normalize(n-t*de*.8),ne=normalize(t*.8+n*.6);
  c=lits(tr,nt,vP,ao,sh)*q.y+CR*(.25+.35*far)*ao;
  vec3 ec=mix(OX*1.5,CU,smoothstep(.0,.5,k)),e=mix(lits(ec,n,vP,ao,sh),lits(ec,ne,vP,ao,sh),.5*(1.-far))+OX*.55*ao*(1.-k);
  c=mix(c,e,mix(q.x,min(1.,C*1.25),far*.6)*mix(.6,1.,k));
 }else{ // a nail
  float side=vU.z;c=CU;c=side<.5?mix(c,CU*1.14,smoothstep(.02,-.02,vU.y-.17+.10*vU.x*vU.x)):side<1.5?OX*.7:CU;
  float g=vU.x*5.,w=fwidth(g)+1e-6,lv=log2(5.*w),la=exp2(ceil(lv));c*=1.-.07*(ceil(lv)-lv)*(1.-smoothstep(.10,.22,abs(fract(g/la)-.5)))-.05*(1.-smoothstep(.06,.14,abs(fract(g/la*.5)-.5)));c=lits(c*mix(.68,1.06,uTint),n,vP,ao,sh);}
 if(part>1.5)c=mix(fog.rgb,c,smoothstep(-31.,-13.,vU.y)*mix(.35,1.,ao));else c=mix(fog.rgb,c,smoothstep(-17.,-7.,vR.y));
 // reveal: the finger shafts come out of the dark first (0..0.5), then the palm, the nails and the arm (0.4..1)
 float col=part>.5?0.:vO.z;c=mix(fog.rgb,c,mix(smoothstep(.4,1.,uRev),smoothstep(0.,.5,uRev),col));
 o=vec4(fogged(c,vP),1.);}`;
const hand=(()=>{const deg=(...a)=>a.map(x=>x*Math.PI/180);
 const NB=17,Q=new Float32Array(NB*4),JR=new Float32Array(NB*4),JP=new Float32Array(NB*4),CP=new Float32Array(21*8),L=[0,0,0];
 let H=null,P=null,m=null,m2=null,ch=null; // header, program, mesh, chains
 // quaternions as plain arrays, preallocated: q[bone]
 const q=Array.from({length:NB},()=>[0,0,0,1]),t0=[0,0,0,1],t1=[0,0,0,1],jr=Array.from({length:NB},()=>[0,0,0]),jp=Array.from({length:NB},()=>[0,0,0]);
 const qAx=(o,k,a)=>{const s=Math.sin(a/2);o[0]=k[0]*s;o[1]=k[1]*s;o[2]=k[2]*s;o[3]=Math.cos(a/2);return o};
 const qMul=(o,a,b)=>{const x=a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],y=a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],z=a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],w=a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2];o[0]=x;o[1]=y;o[2]=z;o[3]=w;return o};
 const qRot=(o,k,x,y,z)=>{const[a,b,c,w]=k,u=b*z-c*y+w*x,v=c*x-a*z+w*y,t=a*y-b*x+w*z;o[0]=x+2*(b*t-c*v);o[1]=y+2*(c*u-a*t);o[2]=z+2*(a*v-b*u);return o};
 const par=i=>i==16||(i-1)%3==0?0:i-1;
 const BASE=[7,11,15,19,2]; // pose offset of each chain
 // pose -> bone rotations and posed joints
 const solve=p=>{for(let f=0;f<5;f++){const c=ch[f],o=BASE[f],th=f==4,b=1+f*3;
   qAx(q[b],c.X,p[o]);qMul(q[b],q[b],qAx(t0,c.Z,-p[o+1]*(th?1:1)));if(th)qMul(q[b],q[b],qAx(t0,c.Y,p[o+2]));
   qMul(q[b+1],q[b],qAx(t0,c.X,p[o+(th?3:2)]));qMul(q[b+2],q[b+1],qAx(t0,c.X,p[o+(th?4:3)]));
   for(let k=1;k<3;k++){const a=jr[b+k-1],d=jr[b+k];qRot(jp[b+k],q[b+k-1],d[0]-a[0],d[1]-a[1],d[2]-a[2]);jp[b+k][0]+=jp[b+k-1][0];jp[b+k][1]+=jp[b+k-1][1];jp[b+k][2]+=jp[b+k-1][2]}}
  qAx(q[16],[1,0,0],-p[0]);qMul(q[16],q[16],qAx(t0,[0,0,1],p[1]))};
 // a rest-space point near finger f at distance u along it -> posed
 const skin=(o,f,u,x,y,z,pal)=>{const c=ch[f],k=u>(c.J[1]+c.J[2])*.5?2:1,R=2*c.k,zn=R*mix(.78,1.12,pal),e=cl((u-c.J[k]+zn)/(2*zn)),w=e*e*e*(e*(e*6-15)+10)*.35+.65*e*e*(3-2*e),b=1+f*3+k,a=par(b);
  let s=0;for(let i=0;i<4;i++){t1[i]=mix(q[a][i],q[b][i],w);s+=t1[i]*t1[i]}s=1/Math.sqrt(s);for(let i=0;i<4;i++)t1[i]*=s;qRot(o,t1,x-jr[b][0],y-jr[b][1],z-jr[b][2]);o[0]+=jp[b][0];o[1]+=jp[b][1];o[2]+=jp[b][2];return o};
 const NAME={index:0,middle:1,ring:2,little:3,thumb:4};
 const tabv=(t,x)=>{x=cl(x)*32;const i=Math.min(x|0,31);return mix(t[i],t[i+1],x-i)};
 // the nails and the sleeve are drawn from a few numbers. V: vertex list, I: index list
 const nailH=(n,T,u)=>{const L=n.uF-n.uR,b=(u-n.uR)/L,m=(T-n.uR)/L;return n.h0*(b-m)*(b-1)/m+n.h1*b*(b-1)/(m*(m-1))+n.h2*b*(b-m)/(1-m)};
 const nailW=(n,u)=>{const b=(u-n.uR)/(n.uF-n.uR);if(b<=0||b>=1)return 0;const r=Math.min(b/.20,1),e=Math.max(0,(b-.60)/.40);return n.w0*(.42+.58*Math.sqrt(1-(1-r)*(1-r)))*(1+.05*ss(0,.5,b))*Math.sqrt(Math.max(0,1-Math.pow(e,2.15)))};
 const extras=()=>{const V=[],I=[];let base=0;
  const sheet=(nu,nv,fn,flip)=>{const b=base;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)V.push(fn(i/nu,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const p=b+j*(nu+1)+i,q=p+nu+1;flip?I.push(p,q,p+1,p+1,q,q+1):I.push(p,p+1,q,p+1,q+1,q)}base+=(nu+1)*(nv+1)};
  for(let f=0;f<5;f++){const c=ch[f],n=c.nail,B=[3+f*3,0,1,0],th=.10*c.k;
   const at=(a,t,o)=>{const b=.002+.996*(.5-.5*Math.cos(Math.PI*t)),u=mix(n.uR,n.uF,b),x=a*nailW(n,u),z=-nailH(n,c.T,u)+n.rc-Math.sqrt(Math.max(.02,n.rc*n.rc-x*x))+o;return add(add(add(c.o,c.X,x),c.Y,u),c.Z,z)};
   const v=(a,t,o,side)=>({p:at(a,t,o),b:B,s:[mix(n.uR,n.uF,.5-.5*Math.cos(Math.PI*t)),mix(.45,1,ss(0,.35,t)),0,1],u:[a,.5-.5*Math.cos(Math.PI*t),side,f]});
   sheet(14,34,(i,j)=>v(i*2-1,j,0,0),true);sheet(14,34,(i,j)=>v(i*2-1,j,th,1)); // face and underside
   sheet(1,48,(i,j)=>{const w=j<.5;return v(w?1:-1,w?j*2:2-j*2,i*th,2)},true); // the cut edge
   const Ln=n.uF-n.uR,w0=nailW(n,n.uR+.002*Ln),path=t=>{const q=Math.abs(t)*1.25,sg=t<0?-1:1;if(q<.25)return[sg*q/.25*w0,n.uR-.02+0*q];const b=Math.pow((q-.25),1.5)*.64,u=n.uR+b*Ln;return[sg*(nailW(n,u+.002*Ln)+.03*c.k),u-.02]};
   // a ribbon that starts on the nail, swells, and dives into the skin outside it
   const nz=(x,u)=>-nailH(n,c.T,Math.max(u,n.uR))+n.rc-Math.sqrt(Math.max(.02,n.rc*n.rc-x*x)),sz=(x,u)=>{const uc=c.T-c.cap,v=Math.min(u,uc)/c.T,e=Math.max(0,(u-uc)/c.cap),a=tabv(c.wid,v);return-tabv(c.dor,v)*Math.sqrt(Math.max(.01,1-e*e-x*x/(a*a)))};
   sheet(64,8,(i,j)=>{const t=i*2-1,p=path(t),e=.006,a=path(Math.max(-1,t-e)),b=path(Math.min(1,t+e)),tx=b[0]-a[0],tu=b[1]-a[1],l=Math.hypot(tx,tu)||1,ox=tu/l,ou=-tx/l,q=Math.pow(1-Math.pow(Math.abs(t),6),.5),w=mix(mix(-.40,-.16,ss(.12,.45,Math.abs(t))),mix(.28,.13,ss(.15,.4,Math.abs(t))),j)*c.k*mix(.3,1,q),x=p[0]+ox*w,u=p[1]+ou*w,
      z=mix(nz(x,u)+.05,Math.max(sz(x,u),nz(p[0],p[1])-.35*c.k)+.09,ss(0,.9,j))+.05*(1-j)+.16*ss(.7,1,j)-Math.pow(Math.sin(Math.PI*j),.6)*.14*c.k*q+(1-q)*.10;
     return{p:add(add(add(c.o,c.X,x),c.Y,u),c.Z,z),b:B,s:[j*.62+f,.85,.2,0],u:[0,0,0,f]}},false)}
  // sleeve: a pleated bell round the forearm
  const NP=26,rx=y=>5.7+ss(-7,-40,y)*10+.5*Math.exp(-(y+7)*(y+7)*1.2),rz=y=>rx(y)*.88;
  for(const inn of[0,1])for(let k=0;k<NP*2;k++)sheet(2,inn?6:18,(i,j)=>{const y=-7-(inn?6:33)*Math.pow(j,1.4),tri=(k+i)%2==0?(k%2==0?i:1-i):(k%2==0?i:1-i),am=(.05+.10*ss(-7,-20,y))*rx(y),a=(k+i)/(NP*2)*TAU,r=1+(inn?-.045:0),q=(tri-.5)*am;
    return{p:[Math.cos(a)*(rx(y)*r+q),y,Math.sin(a)*(rz(y)*r+q)-.1],b:[16,0,1,0],s:[(k+i)*2.0,inn?.15:1,0,inn?3:2],u:[i,y,k,tri]}},!!inn);
  sheet(NP*4,1,(i,j)=>{const x=i*NP*2,k=Math.floor(x),fr=x-k,tri=k%2==0?fr:1-fr,am=.05*rx(-7),a=x/(NP*2)*TAU,r=1-.045*j,q=(tri-.5)*am;return{p:[Math.cos(a)*(rx(-7)*r+q),-7,Math.sin(a)*(rz(-7)*r+q)-.1],b:[16,0,1,0],s:[x*2,1,0,4],u:[i,-7,j,tri]}});
  return{V,I}};
 const padZ=(c,a)=>{const u=a*c.T,uc=c.T-c.cap,e=Math.max(0,(u-uc)/c.cap);return tabv(c.pad,Math.min(u,uc)/c.T)*Math.sqrt(Math.max(.0,1-e*e))};
 // split long edges once more, bending the new points onto the curve given by the normals (cubic Hermite), so close views have no facets
 const refine=(d,want)=>{const{pos:P,N,G,B4,S4,U4,idx}=d,V=P.length/3,M=new Map(),p=[],n=[],g=[],b=[],s=[],u=[],at=(a,i,k)=>a[i*k];let nv=V;
  const mid=(i,j)=>{const key=i<j?i*1048576+j:j*1048576+i,h=M.get(key);if(h!==undefined)return h;const I=i*3,J=j*3,dx=P[J]-P[I],dy=P[J+1]-P[I+1],dz=P[J+2]-P[I+2],l=Math.hypot(dx,dy,dz),y=(P[I+1]+P[J+1])/2;let id=-1;
   if(l>want(S4[i*4+3],B4[i*4],y)){id=nv++;const na=dx*N[I]+dy*N[I+1]+dz*N[I+2],nb=dx*N[J]+dy*N[J+1]+dz*N[J+2],c=N[I]*N[J]+N[I+1]*N[J+1]+N[I+2]*N[J+2]>.55?.125:0;for(let k=0;k<3;k++){p.push((P[I+k]+P[J+k])/2+c*(nb*N[J+k]-na*N[I+k]));n.push(N[I+k]+N[J+k]);g.push((G[I+k]+G[J+k])/2)}
    const m=n.length-3,q=Math.hypot(n[m],n[m+1],n[m+2])||1;for(let k=0;k<3;k++)n[m+k]/=q;const ga=dx*G[I]+dy*G[I+1]+dz*G[I+2],gb=dx*G[J]+dy*G[J+1]+dz*G[J+2],I4=i*4,J4=j*4;
    s.push((S4[I4]+S4[J4])/2+(c?(ga-gb)/8:0),(S4[I4+1]+S4[J4+1])/2,(S4[I4+2]+S4[J4+2])/2,S4[I4+3]);for(let k=0;k<4;k++)u.push((U4[I4+k]+U4[J4+k])/2);
    // bones. weight 0 on a child bone means weight 1 on its parent, so the two ends are first put in the same terms
    let a=B4[I4],A=B4[J4],W=B4[I4+2],X=B4[J4+2],e=B4[I4+3],E=B4[J4+3],f=B4[I4+1],F=B4[J4+1];
    if(a==A&&(f==F||e==0||E==0))b.push(a,e?f:F,(W+X)/2,(e+E)/2);
    else if(a!=A&&a!=16&&A!=16&&(a-1)/3>>0==(A-1)/3>>0){a<A?(W=0,a=A):(X=0);b.push(a,0,(W+X)/2,0)}
    else{const w=new Map(),up=(a,W,b,e)=>{if(a!=16&&(a-1)%3){a-=(a-1)%3;W=1;e=0}if(W>0){w.set(a,(w.get(a)||0)+W*(1-e)/2);if(e>0)w.set(b,(w.get(b)||0)+W*e/2)}};up(a,W,f,e);up(A,X,F,E);const o=[...w].sort((x,y)=>y[1]-x[1]);if(!o.length)b.push(a,0,0,0);else{const T=o[0][1]+(o[1]?o[1][1]:0);b.push(o[0][0],o[1]?o[1][0]:0,T,o[1]?o[1][1]/T:0)}}}
   M.set(key,id);return id};
  const I2=[];for(let t=0;t<idx.length;t+=3){const a=idx[t],b0=idx[t+1],c=idx[t+2],x=mid(a,b0),y=mid(b0,c),z=mid(c,a),k=(x>=0)+(y>=0)+(z>=0);
   if(k==0)I2.push(a,b0,c);else if(k==3)I2.push(a,x,z,x,b0,y,z,y,c,x,y,z);else{const v=[a,b0,c],m=[x,y,z];let r=0;if(k==1){while(m[r]<0)r++;const A=v[r],B=v[(r+1)%3],C=v[(r+2)%3],D=m[r];I2.push(A,D,C,D,B,C)}else{while(m[r]>=0)r++;const A=v[r],B=v[(r+1)%3],C=v[(r+2)%3],D=m[(r+1)%3],E=m[(r+2)%3];I2.push(A,B,D,A,D,E,E,D,C)}}}
  const cat=(a,x)=>{const o=new Float32Array(a.length+x.length);o.set(a);o.set(x,a.length);return o};return{pos:cat(P,p),N:cat(N,n),G:cat(G,g),B4:cat(B4,b),S4:cat(S4,s),U4:cat(U4,u),idx:new Uint32Array(I2)}};
 const build=d=>mesh({attrs:[{data:d.pos,size:3},{data:d.N,size:3},{data:d.G,size:3},{data:d.B4,size:4},{data:d.S4,size:4},{data:d.U4,size:4}],idx:d.idx});
 const decode=B=>{const n=new DataView(B).getUint32(0,true);H=JSON.parse(new TextDecoder().decode(new Uint8Array(B,4,n)));ch=H.chains;let at=4+n;const st={};for(const[k,l]of H.streams){st[k]=new Uint8Array(B,at,l);at+=l}
  const V=H.V,u16=a=>{const o=new Float32Array(V);let p=0;for(let i=0;i<V;i++){const z=a[i]|a[V+i]<<8;p=(p+(z>>1^-(z&1)))&65535;o[i]=p/65535}return o},u8=a=>{const o=new Float32Array(V);let p=0;for(let i=0;i<V;i++){p=(p+a[i])&255;o[i]=p/255}return o};
  const x=u16(st.px),y=u16(st.py),z=u16(st.pz),s=u16(st.s),w=u16(st.w),be=u16(st.be),ao=u8(st.ao),fo=u8(st.fo),pos=new Float32Array(V*3);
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
  for(let i=0;i<V;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let j=0;j<3;j++){N[i*3+j]/=l;G[i*3+j]/=A[i]||1}B4.set([st.ba[i],st.bb[i],w[i],be[i]],i*4);S4.set([s[i],ao[i],fo[i],0],i*4)}
  const X=extras(),n2=X.V.length,cat=(a,n)=>{const o=new Float32Array(a.length+n2*n);o.set(a);return o},P2=cat(pos,3),N2=cat(N,3),G2=cat(G,3),B2=cat(B4,4),S2=cat(S4,4),U2=cat(U4,4),I2=new Uint32Array(idx.length+X.I.length);I2.set(idx);
  X.V.forEach((v,i)=>{P2.set(v.p,(V+i)*3);B2.set(v.b,(V+i)*4);S2.set(v.s,(V+i)*4);U2.set(v.u,(V+i)*4)});
  X.I.forEach((v,i)=>{I2[idx.length+i]=v+V});for(let i=idx.length;i<I2.length;i+=3){const a=I2[i]*3,b=I2[i+1]*3,d=I2[i+2]*3,u=[P2[b]-P2[a],P2[b+1]-P2[a+1],P2[b+2]-P2[a+2]],w=[P2[d]-P2[a],P2[d+1]-P2[a+1],P2[d+2]-P2[a+2]],n=cross(u,w),l2=dot(n,n)||1e-9,o=z=>S2[z/3*4],gr=add(mul(cross(w,n),(o(b)-o(a))/l2),cross(n,u),(o(d)-o(a))/l2);for(const v of[a,b,d])for(let j=0;j<3;j++){N2[v+j]+=n[j];if(l2>1e-7)G2[v+j]=gr[j]}}
  for(let i=V;i<V+n2;i++){const l=Math.hypot(N2[i*3],N2[i*3+1],N2[i*3+2])||1;for(let j=0;j<3;j++)N2[i*3+j]/=l}
  return{pos:P2,N:N2,G:G2,B4:B2,S4:S2,U4:U2,idx:I2}};
 const api={
  init(){const d=decode(ASSET.hand);for(let f=0;f<5;f++){const c=ch[f];for(let k=0;k<3;k++)jr[1+f*3+k]=add(c.o,c.Y,c.J[k]);jp[1+f*3]=jr[1+f*3].slice()}
   for(let i=0;i<NB;i++)JR.set(jr[i],i*4);
   m=build(d);api.tris=d.idx.length/3;
   const w=(part,b,y)=>part>1.5?9:part>.5?.2:b>0&&b<16&&y>9?.21:.40,e=refine(refine(d,w),w);m2=build(e);api.trisNear=e.idx.length/3;P=prog('hand',HAND_VS,HAND_FS)},
  POSES:{
   //      wrist    thumb: flex spread roll mid tip   index: flex spread 2nd 3rd   middle          ring            little
   flat:   deg(0,0,     0,0,0,0,0,           0,0,0,0,      0,0,0,0,       0,0,0,0,       0,0,0,0),
   towers: deg(0,0,     -6,-15,-8,4,2,       1,2,4,3,      -1,0,4,3,      1,-2,5,3,      3,-4,7,4),
   rest:   deg(24,-4,   10,-14,12,12,16,     16,2,26,14,   24,0,32,18,    30,-1,36,20,   34,-5,34,18),
   pinch:  deg(-14,0,   42.7,8.7,-63.9,-5.6,-13.1, 64.9,10.1,31.7,18.2, 28,0,26,12,  14,-3,20,8,    2,-9,16,6),
   reach:  deg(-16,4,   8,-16,10,10,12,      -4,2,8,5,     8,0,16,10,     18,-1,26,14,   16,-6,22,12),
   turnpage:deg(-20,0,  4,6,6,8,4,           18,4,16,-10,  34,0,34,16,    42,-2,40,20,   40,-6,38,18),
   hold:   deg(-22,0,   -4,9,0,12,10,        22,6,24,12,   26,0,26,14,    28,-5,26,14,   28,-10,26,12)},
  mixPose(a,b,t,out){out=out||[];for(let i=0;i<23;i++)out[i]=a[i]+(b[i]-a[i])*t;return out},
  point(pose,name,along=1){solve(pose);const f=NAME[name],c=ch[f],u=along*c.T,a=add(add(c.o,c.Y,u),c.Z,padZ(c,along));return skin([0,0,0],f,u,a[0],a[1],a[2],1)},
  // pad surface at a point along a finger: p position, n outward normal of the pad, t direction toward the tip, x across the pad
  frame(pose,name,along=1){solve(pose);const f=NAME[name],c=ch[f],u=along*c.T,z=padZ(c,along),a=add(c.o,c.Y,u),p=add(a,c.Z,z),s=x=>skin([0,0,0],f,u,x[0],x[1],x[2],1),o=s(p),k=v=>qRot([0,0,0],t1,v[0],v[1],v[2]);const n=k(c.Z),t=k(c.Y),x=k(c.X);
   const dz=(padZ(c,along+.01)-padZ(c,along-.01))/(.02*c.T),nn=nrm(add(n,t,-dz));return{p:o,n:nn,t:nrm(add(t,nn,-dot(t,nn))),x}},
  pinchPoint(pose){return mixv(api.frame(pose,'index',api.PINCH[0]).p,api.frame(pose,'thumb',api.PINCH[1]).p,.5)},PINCH:[.95,.94],
  draw({M,pose,tint=0,reveal=1,mirror=false}){if(reveal<=0)return;solve(pose);const sc=Math.hypot(M[0],M[1],M[2]);
   for(let i=0;i<NB;i++){Q[i*4]=q[i][0];Q[i*4+1]=q[i][1];Q[i*4+2]=q[i][2];Q[i*4+3]=q[i][3];JP[i*4]=jp[i][0];JP[i*4+1]=jp[i][1];JP[i*4+2]=jp[i][2]}
   // occluder capsules: 15 finger bones, 4 palm bones, the thumb's root is a finger bone, 1 forearm, 1 heel
   let k=0;const cap=(a,b,r,s)=>{CP[k++]=a[0];CP[k++]=a[1];CP[k++]=a[2];CP[k++]=r;CP[k++]=b[0];CP[k++]=b[1];CP[k++]=b[2];CP[k++]=s},e=[0,0,0];
   for(let f=0;f<5;f++){const c=ch[f],b=1+f*3;for(let i=0;i<3;i++){let to=jp[b+i+1];if(i==2){const l=c.T-c.J[2]-1.3*c.k,y=c.Y;qRot(e,q[b+2],y[0]*l,y[1]*l,y[2]*l);e[0]+=jp[b+2][0];e[1]+=jp[b+2][1];e[2]+=jp[b+2][2];to=e}cap(jp[b+i],to,(f==4&&i==0?2.6:[2,1.8,1.45][i])*c.k,1)}}
   for(let f=0;f<4;f++)cap([(1.5-f)*2,4,-.3],jr[1+f*3],2.3,1);cap([0,2,0],[0,6,0],3,1);cap([5,6,2],[7.5,12,3.4],2.6,1);
   const K=frame.key,s2=sc*sc;L[0]=(M[0]*K[0]+M[1]*K[1]+M[2]*K[2])/sc*(mirror?-1:1);L[1]=(M[4]*K[0]+M[5]*K[1]+M[6]*K[2])/sc;L[2]=(M[8]*K[0]+M[9]*K[1]+M[10]*K[2])/sc;
   const V=frame.PV,pix=2/(Math.hypot(V[1],V[5],V[9])*frame.res[1]);
   P.use().v4a('uQ',Q).v4a('uJ',JR).v4a('uA',JP).v4a('uC',CP).m4('uM',M).v3('uL',L).f('uMir',mirror?-1:1).f('uSc',sc).f('uPix',pix).f('uTint',tint).f('uRev',reveal);
   // distance from the eye to the middle of the hand decides which copy is drawn; at the switch an edge is under a pixel off
   const cx=M[4]*22+M[12],cy=M[5]*22+M[13],cz=M[6]*22+M[14];(Math.hypot(cx,cy,cz)/sc-30<.04/pix?m2:m).draw()},
  _dbg:()=>({H,ch,q,jp,jr,solve})
 };
 return api})();
