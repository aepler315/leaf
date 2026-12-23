// ---------- the striped figures. All lengths in the mesh are fractions of the figure's height.
// Local axes: x = the figure's LEFT, y = up, z = the way it faces. One mesh per LOD, one program, posed in the vertex shader from 12 vec4.
//   figs.init(); each frame: set frame.PV and lights, figs.begin(); figs.push({...}) ...; figs.draw()   (at most 3 draw calls)
//   push({p,up,fwd,h,lean,look,tilt,col,armL,armR,grip,lod,glow}) as in the brief, and three optional extras:
//     armL/armR may be [x,y,z,w]: w 0..1 carries the hand from its folded place (0) to the target (1), for smooth starts and stops
//     gripL/gripR override grip for one hand;  roll turns the palms about the forearm: 0 they face each other, +PI/2 up, -PI/2 down
//   The target is the point BETWEEN thumb and fingers, so give it the point on the sheet's edge. Reach from the shoulder (.74 h up,
//   .06 h out) is .41 h; past that the arm points at the target and stops short. The sheet should lie roughly across the forearm.
const FIG_VECS=12,FIG_N=12*4,FIG_MAX=2600,FIG_CAP=[48,640,2048];
const FIG_SA=.16,FIG_SB=.80;                       // the spine is straight below SA, an arc between, straight above SB
const FIG_L1=.168,FIG_L2=.160;                     // upper arm, forearm
const FIG_GF=.165,FIG_C0=.865;                     // half width of the pale front stripe and its centre, in wallpaper periods
const figVS=`
layout(location=0) in vec4 a0; // position, part: 0 body 1 neck 2 head 3/4 sleeve L/R 5/6 hand L/R 7/8 thumb L/R
layout(location=1) in vec4 a1; // normal, baked occlusion
layout(location=2) in vec4 a2; // stripe coordinate, height on the paper stack, neck blend or (mantle) clearance from the arm, paper amount
layout(location=3) in vec4 i0; // base, height
layout(location=4) in vec4 i1; // up, bend angle
layout(location=5) in vec4 i2; // facing, twist
layout(location=6) in vec4 i3; // bend direction, colour
layout(location=7) in vec4 i4; // head facing, wrist bend of a resting hand (+ left, - right)
layout(location=8) in vec4 i5; // head up, glow
layout(location=9) in vec4 l0;layout(location=10) in vec4 l1;layout(location=11) in vec4 l2; // left shoulder,unfolded 0..1; elbow,grip; wrist,palm angle
layout(location=12) in vec4 r0;layout(location=13) in vec4 r1;layout(location=14) in vec4 r2;
out vec3 vP;centroid out vec3 vN;out vec4 vS;flat out vec4 vC;out vec3 vU;
const float SA=${FIG_SA},SB=${FIG_SB};
vec3 spine(float s,out float f){float sc=clamp(s,SA,SB)-SA,k=max(i1.w,1e-3)/(SB-SA),r=s-SA-sc;f=sc*k;float sf=sin(f),h=sin(f*.5);return i3.xyz*(2.*h*h/k+r*sf)+i1.xyz*(SA+sf/k+r*cos(f));}
vec3 bend(vec3 v,float f){float d=dot(v,i3.xyz),u=dot(v,i1.xyz),c=cos(f)-1.,s=sin(f);return v+i3.xyz*(d*c+u*s)+i1.xyz*(u*c-d*s);}
// body axes at height s after the shoulders' twist: its left and its front
void axes(float s,out vec3 X,out vec3 Z){float t=i2.w*smoothstep(.12,.78,s),c=cos(t),n=sin(t);vec3 x=cross(i1.xyz,i2.xyz);X=x*c-i2.xyz*n;Z=x*n+i2.xyz*c;}
vec3 rot(vec3 v,vec3 k,float a){float c=cos(a);return v*c+cross(k,v)*sin(a)+k*(dot(k,v)*(1.-c));}
// the mantle is cloth lying over the arms: as an arm rises its side of the mantle lifts outwards about the shoulder, less and less towards
// the front, back and neck; a high arm gathers it in round the sleeve; and it is pushed clear of the sleeve. q: rest position; R: clearance. Relative to the base, world units
vec3 cape(vec3 q,float R){float f,fs,h=i0.w,sd=q.x>0.?1.:-1.;vec3 X,Z,U=i1.xyz,v=spine(q.y,f)*h;axes(q.y,X,Z);v+=bend(X*q.x+Z*q.z,f)*h;
 vec3 S=(q.x>0.?l0.xyz:r0.xyz)-i0.xyz,e=normalize((q.x>0.?l1.xyz:r1.xyz)-i0.xyz-S),Xs,Zs,S0=spine(.742,fs)*h;axes(.742,Xs,Zs);S0+=bend(Xs*.056*sd+Zs*.002,fs)*h;
 float w=smoothstep(0.,.95,abs(q.x)/(length(vec2(q.x,q.z*1.15))+1e-5))*(1.-smoothstep(.716,.806,q.y));
 vec3 e0=normalize(bend(Xs*(.27*sd)-U*.95+Zs*.08,fs)),k=cross(e0,e);float a=atan(length(k),dot(e0,e)),m=w*smoothstep(1.0,2.2,a);k=normalize(k*.35/max(length(k),.02)+bend(Zs,fs)*sd);
 vec3 u=rot(bend(X*q.x+Z*q.z+U*(q.y-.70),f),k,min(a*.95,2.7));a=min(a*.74,1.9)*w;v=S0+(S-S0)*w+rot(v-S0,k,a);
 vec3 r=v-S;float l=dot(r,e);r-=e*l;R*=h;float c=length(r);r*=mix(1.,min(1.,R*(l<0.?1.30:1.)/max(c,1e-4*h)),m);l=mix(l,max(l,.026*h*smoothstep(.55,.95,w)-.004*h),m*mix(.45,.85,smoothstep(.55,.95,w)));v=S+e*l+r;r+=e*(l-clamp(l,0.,.12*h));u=normalize(u-e*(dot(u,e)*.97));float b=dot(r,u),g=max(0.,R*R-dot(r,r));return v+u*((-b+sqrt(b*b+g))*smoothstep(0.,.35,g/(R*R)));}
// soft shadow (towards the key light) and contact shade of a capsule
float occ(vec3 p,vec3 a,vec3 b,float r){vec3 d=b-a,w=p-a;float dl=dot(d,key.xyz),dd=dot(d,d),wl=dot(w,key.xyz),wd=dot(w,d);
 float s=clamp((wd-wl*dl)/max(dd-dl*dl,1e-6*dd),0.,1.),t=max(0.,s*dl-wl);s=clamp((wd+t*dl)/dd,0.,1.);
 return smoothstep(r*.45,r*1.35+t*.12,length(w+key.xyz*t-d*s));}
void main(){float h=i0.w,part=a0.w,ao=a1.w;vec3 U=i1.xyz,F=i2.xyz,p,n;vU=U;
 if(part<2.5){
  float f;vec3 Hx=cross(i5.xyz,i4.xyz),q=a0.xyz-vec3(0.,.868,0.);vec3 hp=spine(.868,f);
  vec3 ph=hp+Hx*q.x+i5.xyz*q.y+i4.xyz*q.z,nh=Hx*a1.x+i5.xyz*a1.y+i4.xyz*a1.z,X,Z,sp=spine(a0.y,f);axes(a0.y,X,Z);
  float w=part>1.5?1.:part>.5?a2.z:0.;vU=mix(bend(U,f),i5.xyz,w);
  if(part<.5&&a2.z>0.){const float E=.0035;vec3 t=normalize(cross(a1.xyz,vec3(0.,1.,0.))+vec3(1e-5,0.,0.)),b=cross(a1.xyz,t);p=cape(a0.xyz,a2.z);n=cross(cape(a0.xyz+t*E,a2.z)-p,cape(a0.xyz+b*E,a2.z)-p);p+=i0.xyz;}
  else{p=mix(sp+bend(X*a0.x+Z*a0.z,f),ph,w)*h+i0.xyz;n=mix(bend(X*a1.x+Z*a1.z+U*a1.y,f),nh,w);}
  if(part<.5){
   float k=occ(p,l0.xyz,l1.xyz,.036*h)*occ(p,l1.xyz,l2.xyz+(l2.xyz-l1.xyz)*(.22*l0.w),.046*h)*occ(p,r0.xyz,r1.xyz,.036*h)*occ(p,r1.xyz,r2.xyz+(r2.xyz-r1.xyz)*(.22*r0.w),.046*h);
   if(a2.z>0.)k=mix(k,1.,.85);
   vec3 hc=i0.xyz+(hp+i5.xyz*.03)*h;k*=occ(p,hc,hc+i5.xyz*.05*h,.05*h);ao*=mix(.34,1.,k);}
 }else{bool L=mod(part,2.)>.5;vec4 S=L?l0:r0,E=L?l1:r1,W=L?l2:r2;vec3 A=E.xyz-S.xyz,B=W.xyz-E.xyz,N=normalize(cross(A,B));float sg=L?1.:-1.;
  if(part<4.5){float t=a0.z,fo=1.-S.w,w=mix(.22,.42,fo),q=clamp((t-.5+w)/(2.*w),0.,1.);vec3 T=mix(A,B,q);
   vec3 c=E.xyz+(B*q*q-A*(1.-q)*(1.-q))*2.*w+T*2.*(t-clamp(t,.5-w,.5+w));
   T=normalize(T);float y=(t-.5)/.20;y=a0.y*(a0.y<0.?1.+(.12+.25*fo)*exp(-y*y):1.);vec3 b=cross(T,N),o=(N*a0.x+b*y)*(1.+fo*(L?-.30*smoothstep(.45,.85,t)-.35*smoothstep(.87,.95,t):.08*smoothstep(.45,.85,t)));n=N*a1.x+b*a1.y+T*a1.z;vU=T;
   if(a2.z>0.){float l=length(a0.xy),k=(1.-dot(normalize(A),normalize(B)))*mix(.35,1.,S.w)*exp(-pow((t-.5)/.12,2.))*max(0.,.25-a0.y/l)*.050,u=t*46.+1.1*sin(a0.x*55.);o*=1.+k*sin(u);n-=T*(l*k*46./.33*cos(u));} // where the elbow bends, the cloth inside it creases
   // cloth hangs: whatever is under the arm drops straight down, a gusset at the armhole and a bell towards the cuff
   float hz=length(cross(T,U)),x=clamp((t-.28)/.62,0.,1.),y0=clamp(t/.5,0.,1.),K=hz*((L?.052-.020*fo:.052)*x*x*(3.-2.*x)+.050*(1.-y0*y0*(3.-2.*y0))),dn=-dot(o,U),g=clamp(dn/.030,0.,1.);
   o-=U*(K*g*(1.7-.7*g));float nd=max(0.,-dot(n,U));n+=U*nd*(1.-1./(1.+K*33.*(1.7-1.4*g)))-T*(nd*hz*g*(1.7-.7*g)*(x*(1.-x)-1.8*y0*(1.-y0)));
   p=c+o*h;
   if(fo>0.){ // folded: both forearms run along one curve across the belly, the left cuff inside the right one
    float f;vec3 X,Z,k=i0.xyz+spine(.55,f)*h,B1=normalize(B);axes(.55,X,Z);vec3 m=bend(X,f)*sg;float s=dot(p-k,m),e=.022*h,r=sqrt(s*s+e*e),g=fo*smoothstep(.35,.7,t),bm=-dot(B1,m);vec3 V=(B1+m*bm)/max(bm,.4);
    p-=V*((r-s)*g);n-=m*((1.-s/r)*g*dot(V,n));}
  }else{vec3 Z=normalize(B),b=cross(Z,N),Y=N*cos(W.w)+b*sin(W.w),V=cross(Y,Z),q=a0.xyz,m=a1.xyz;float g=E.w;vU=Z;
   if(part>6.5){ // thumb: a finger of its own that swings across to meet the others
    vec3 d=normalize(mix(vec3(.40*sg,.28,.86),vec3(.02*sg,.93,.36),g)),x=normalize(cross(vec3(0.,1.,.3),d)),y=cross(d,x);q=vec3(.0125*sg,.003,.010)+x*q.x+y*q.y+d*q.z;m=x*m.x+y*m.y+d*m.z;
   }else{float z0=.037-14.*q.x*q.x,d=q.z-z0; // fingers fan a little when open, and curl along an arc towards the palm
    if(d>0.){q.x*=1.+d*9.*(1.-g);float k=mix(9.,43.,g)*(1.+6.*q.x*sg),f=min(d*k,2.3),r=d-f/k,sf=sin(f),cf=cos(f);q=vec3(q.x,(1.-cf)/k+r*sf+q.y*cf,z0+sf/k+r*cf-q.y*sf);m=vec3(m.x,m.y*cf+m.z*sf,m.z*cf-m.y*sf);}}
   float a=max(i4.w*sg,0.);if(a>0.){float c=cos(a),s=sin(a);q=vec3(q.x,q.y*c+q.z*s,q.z*c-q.y*s);m=vec3(m.x,m.y*c+m.z*s,m.z*c-m.y*s);} // a resting hand bends at the wrist to lie on the robe
   q=q*S.w-vec3(0.,0.,(1.-S.w)*.03);p=W.xyz+(V*q.x+Y*q.y+Z*q.z)*h;n=V*m.x+Y*m.y+Z*m.z;}}
 vP=p;vN=n;vS=vec4(a2.x,a2.y*h,ao,a2.w);vC=vec4(i3.w,i5.w,h,part);gl_Position=PV*vec4(p,1.);}`;
const figFS=`
in vec3 vP;centroid in vec3 vN;in vec4 vS;flat in vec4 vC;in vec3 vU;out vec4 o;
void main(){vec3 n=normalize(vN),v=normalize(-vP);float x=vS.x,w=fwidth(x),y=vS.y,fy=max(length(vec2(dFdx(y),dFdy(y))),1e-6),ao=vS.z,ln=0.,tn=0.;
 // a colossal figure is stacks of paper: sheet edges, spaced by pixel footprint in octaves that crossfade. px: a pixel, on a figure 6 tall.
 // Lines (a) go first with distance, then the sheet-to-sheet tone, tilt and print offset (b). Human-size cloth keeps only a faint line
 float px=fy*6./vC.z,gi=smoothstep(30.,300.,vC.z),pp=vS.w*smoothstep(4e-6,2e-5,px),a=pp*mix(.15*(1.-smoothstep(.0050,.0145,px)),(1.-smoothstep(.016,.045,px))*mix(1.,.30,smoothstep(.0045,.0125,px)),gi),b=pp*gi*(1.-smoothstep(.022,.060,px));
 // Every strength below is a function of (octave - level), so nothing jumps as the level moves
 if(max(a,b)>.001){float u=vC.z*7.5e-5,lv=max(log2(fy*6./u),0.),k=floor(lv),f=lv-k,s0=u*exp2(k),W=.17*u*exp2(lv);vec3 sp=s0*vec3(1.,2.,4.),q=y/sp,id=floor(q),wa=fy/sp,
   e=vec3(1.-band(q.x,W/sp.x,1.,wa.x),1.-band(q.y,W/sp.y,1.,wa.y),1.-band(q.z,W/sp.z,1.,wa.z)),g=vec3(.6*(1.-f),1.-.4*f,1.),hs=vec3(h1(vec2(id.x,3.)),h1(vec2(id.y,3.)),h1(vec2(id.z,3.)))-.5,wt=vec3(1.-f,2.-abs(f-.5),f)*.62;
  e*=g;ln=max(max(e.x,e.y),e.z);tn=dot(hs,wt);
  x+=b*clamp(w*5.,0.,.035)*tn*smoothstep(.92,.98,vS.w);
  n=normalize(n+vU*b*(mix(fract(q.x),fract(q.y),smoothstep(0.,1.,f))-.45)*.5);}
 float s=strp(x,w),nv=max(0.,dot(n,v)),rd=smoothstep(.40,1.,ao);vec3 c=vC.x<.5?mix(CU,OX,s):vC.x<1.5?mix(CU,TE,s):mix(mix(vec3(.215,.022,.034),vec3(.50,.110,.105),rd),mix(BK,vec3(.048,.017,.024),rd),s);
 c*=1.+(b*mix(.35,.11,smoothstep(.0045,.0125,px))+a*.10)*tn;ao*=1.-a*ln*.65;
 vec3 l=lit(c,n,vP,ao);
 // black and crimson is satin: a sheen on the ridges that the black stripes catch too
 if(vC.x>1.5){float k=max(0.,dot(n,normalize(key.xyz+v)));k*=k;k*=k;l+=(vec3(.34,.050,.060)*(k*k*key.w*.55)+rim.rgb*(rim.w*.30*(1.-nv)*(1.-nv)))*mix(.35,1.,rd)*mix(1.,.62,s);}
 // glow: more of the light that is there, and some from the viewer's side, so the form stays
 l+=vC.y*ao*(l*.45+c*(.05+.32*nv*nv)*ao+rim.rgb*(.30*pow(1.-nv,3.)))*(1.-.6*min(l,1.));
 if(vC.x>1.5)l/=1.+.75*max(l.r-.38,0.); // crimson never burns out to signal red
 o=vec4(fogged(l,vP),1.);}`;
// ---- the meshes, built once
const figTh=(g,G,tf)=>g<FIG_GF?g/FIG_GF*tf:tf+(g-FIG_GF)/(G-FIG_GF)*(Math.PI-tf);  // distance from the front in periods -> angle
const figPleat=g=>{const x=g<.36?g/.72:g+.14;return Math.pow(Math.abs(Math.cos(Math.PI*x)),.62)}; // 1 on a ridge, a crease in the middle of each broad stripe
const figTab=(T,y)=>{let i=0;while(i<T.length-2&&y>T[i+1][0])i++;const a=T[Math.max(i-1,0)],b=T[i],c=T[i+1],d=T[Math.min(i+2,T.length-1)],h=c[0]-b[0],t=cl((y-b[0])/h);return b.map((v,k)=>{const m0=(c[k]-a[k])/((c[0]-a[0])||1)*h,m1=(d[k]-b[k])/((d[0]-b[0])||1)*h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*v+(t3-2*t2+t)*m0+(3*t2-2*t3)*c[k]+(t3-t2)*m1})};
// columns: a dense front panel, then n to a flute (near: for the first two flutes)
const figCols=(G,n,front,near)=>{const g=[...front];let x=.36;while(x<G-1e-6){g.push(x);x+=1/(near&&x<2.36-1e-6?near:n)}g.push(G);return[...g,...g.slice(1,-1).reverse().map(x=>-x)]};
const figRows=(...seg)=>{const r=[];for(const[a,b,n,e=1]of seg)for(let i=r.length?1:0;i<=n;i++)r.push(a+(b-a)*Math.pow(i/n,e));return r};
//      y     rx    rz   pleat depth
const FIG_ROBE=[[0,.160,.156,.120],[.02,.153,.148,.118],[.07,.139,.133,.112],[.18,.119,.111,.105],[.34,.099,.090,.095],[.50,.083,.074,.085],[.62,.074,.063,.075],[.70,.070,.056,.06],[.76,.058,.046,.05],[.788,.045,.037,.03],[.806,.026,.025,0]];
//      k    r     y       the mantle, from the collar over the shoulders to its rolled edge and back under
const FIG_MANT=[[0,.025,.824],[.16,.033,.809],[.32,.050,.794],[.5,.0695,.774],[.68,.0835,.748],[.80,.0895,.726],[.86,.0895,.717],[.92,.084,.715],[1,.062,.733]];
//      k    r     y      pleat   the collar: two small ruffs of folded page, one on the other
const FIG_RUFF=[[0,.029,.8055,0],[.09,.0385,.8080,.5],[.18,.0462,.8125,1],[.25,.0482,.8162,1],[.32,.0462,.8194,1],[.43,.0365,.8194,.5],[.51,.0310,.8204,.2],[.59,.0350,.8226,.7],[.67,.0392,.8258,1],[.74,.0404,.8290,1],[.81,.0384,.8318,1],[.91,.0285,.8328,.4],[1,.0185,.8338,0]];
const figBuild=q=>{const P=[],N=[],S=[],I=[];
 // a closed ring of columns swept along rows. f(a,b)->xyz, s(a,b)->[stripe,height,extra,paper,ao]; rows run "up" (sg=1) or "down" (-1)
 const surf=(part,cols,rows,f,s,sg=1,ea=.02,eb=.003)=>{const o=P.length/4,n=cols.length,b0=rows[0],b1=rows[rows.length-1],lo=Math.min(b0,b1),hi=Math.max(b0,b1);
  for(const b of rows)for(const a of cols){const p=f(a,b),k=cl(b,lo+eb,hi-eb),m=nrm(cross(sub(f(a+ea,k),f(a-ea,k)),sub(f(a,k+eb),f(a,k-eb)))),t=s(a,b);P.push(...p,part);N.push(m[0]*sg,m[1]*sg,m[2]*sg,t[4]);S.push(t[0],t[1],t[2],t[3])}
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const u=o+j*n+i,v=o+j*n+(i+1)%n;sg>0?I.push(u,v,v+n,u,v+n,u+n):I.push(u,v+n,v,u,u+n,v+n)}};
 const fold=(a,G)=>{let g=Math.abs(a),s=a<0?-1:1;if(g>G){g=2*G-g;s=-s}return[g,s]};
 // robe
 const G=7.86,tf=.17,pl=q.pleat,cols=figCols(G,q.n,q.front,q.near);
 const robe=(a,y)=>{const[g,s]=fold(a,G),t=s*figTh(g,G,tf),T=figTab(FIG_ROBE,Math.max(y,0)),k=1+T[3]*(pl?figPleat(g)-.62:.12)+.035*Math.sin(3*t+.6)*ss(.30,0,y)+.02*Math.sin(5*t+2)*ss(.2,0,y);return[Math.sin(t)*T[1]*k,y,Math.cos(t)*T[2]*k]};
 surf(0,cols,q.robe,robe,(a,y)=>{const[g]=fold(a,G);return[FIG_C0+g,y,0,1,(pl?mix(.42,1,ss(0,.75,figPleat(g))):.96)*mix(.62,1,ss(0,.10,y))*mix(1,.45,ss(.665,.705,y))]});
 surf(0,cols,[0,.5,1],(a,b)=>{const p=robe(a,0);return[p[0]*(1-b*.9),b*.012,p[2]*(1-b*.9)]},a=>[FIG_C0+fold(a,G)[0],0,0,0,.12],-1);
 // mantle: its edge dips front and back and lifts with the arms (extra = lift weight)
 const mant=(a,b)=>{const[g,s]=fold(a,G),t=s*figTh(g,G,tf),T=figTab(FIG_MANT,b),e=ss(.25,.86,b),k=1+(pl?.085*e*(figPleat(g)-.62):0),sw=mix(1,1.06,e),c=Math.cos(t);return[Math.sin(t)*T[1]*sw*k,T[2]-.022*e*c*c,c*T[1]*mix(1,.80,e)*k+.004*e]};
 surf(0,cols,q.mant,mant,(a,b)=>{const[g]=fold(a,G);return[FIG_C0+g,mant(a,b)[1],b>.88?.0265:.0318,1,(pl?mix(.5,1,ss(0,.7,figPleat(g))):.9)*mix(.55,1,ss(0,.16,b))*(b>.88?.25:1)]},-1);
 // collar, pleated like the robe; its sheets are counted along the fold
 {let len=[0];for(let k=1;k<=60;k++){const a=figTab(FIG_RUFF,(k-1)/60),b=figTab(FIG_RUFF,k/60);len.push(len[k-1]+Math.hypot(a[1]-b[1],a[2]-b[2]))}
 surf(0,cols,q.ruff,(a,b)=>{const[g,s]=fold(a,G),t=s*figTh(g,G,tf),T=figTab(FIG_RUFF,b),z=(pl?figPleat(g):.7)-.6,k=1+.04*T[3]*z;return[Math.sin(t)*T[1]*k*1.04,T[2]+.0022*T[3]*z-.0035*Math.cos(t),Math.cos(t)*T[1]*k+.001]},
  (a,b)=>{const[g]=fold(a,G);return[FIG_C0+g,.80+len[Math.round(b*60)],0,1,(pl?mix(.72,1,ss(0,.7,figPleat(g))):.9)*mix(.25,1,ss(.02,.2,b))*(1-.6*Math.exp(-(((b-.5)/.07)**2)))*mix(1,.45,ss(.84,1,b))]},1,.02,.012)}
 // neck and head
 const Gh=5.86,hc=figCols(Gh,q.hn,q.front),hth=g=>figTh(g,Gh,.30);
 surf(1,hc,q.neck,(a,y)=>{const[g,s]=fold(a,Gh),t=s*hth(g),r=.0195+.009*ss(.835,.80,y)+.004*ss(.85,.88,y);return[Math.sin(t)*r,y,Math.cos(t)*r-.002]},(a,y)=>[FIG_C0+fold(a,Gh)[0],y,ss(.815,.868,y),1,mix(.70,.30,ss(.838,.862,y))]);
 const smin=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1-h)};
 surf(2,hc,q.head,(a,f)=>{const[g,s]=fold(a,Gh),t=s*hth(g),c=-Math.cos(f),r=Math.sin(f)*(1+.13*c);let x=.0495*r*Math.sin(t),z=.0555*r*Math.cos(t);z=smin(z,.0475+.004*c,.034);return[x,.9235+.0765*c,z+.002+.004*(1-c)*.5]},(a,f)=>[FIG_C0+fold(a,Gh)[0],.9235-.0765*Math.cos(f),0,1,mix(.45,1,ss(.15,1.2,f))],1,.02,.02);
 // sleeves: sections in the frame (N, b) of the arm; b points to the elbow's side, where the cloth hangs. a = angle, t = along
 const Gs=2.86,sc=figCols(Gs,q.sn,q.sfront),sth=g=>g/Gs*Math.PI;
 const SL=[[0,.018,.019,.019],[.12,.0225,.023,.023],[.28,.0290,.0275,.029],[.5,.0305,.0265,.032],[.7,.0290,.0230,.031],[.88,.0300,.0205,.033],[1,.0320,.0195,.035]];
 const slv=(a,t,k=1,gr=0)=>{const[g,s]=fold(a,Gs),h=s*sth(g),T=figTab(SL,cl(t)),c=Math.cos(h),e=(t<0?Math.sqrt(Math.max(0,1-(t/.09)**2)):1)*(1+(pl?.10*(figPleat(g)-.62)*ss(.08,.4,t):0));return[Math.sin(h)*(T[1]*k*e+gr),(c>0?c*T[3]:c*T[2])*k*e+c*gr,t]};
 // in the arm frame the third axis is t; one unit of t is about .33 of the height, so normals are taken with that scale
 for(const[sd,part]of[[1,3],[-1,4]]){
  const fr=(f)=>(a,t)=>{const p=f(a,t);return[p[0]*sd,p[1],p[2]]};
  const sf=(rows,f,s,sg)=>{const o=P.length/4,n=sc.length,z=.33;
   for(const b of rows)for(const a of sc){const p=f(a,b),d=(u,v)=>{const x=f(u,v);return[x[0],x[1],x[2]*z]},m=nrm(cross(sub(d(a+.03,b),d(a-.03,b)),sub(d(a,b+.01),d(a,b-.01)))),t=s(a,b),k=sg*sd;P.push(...p,part);N.push(-m[0]*k,-m[1]*k,-m[2]*k,t[4]);S.push(t[0],t[1],t[2],t[3])}
   for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const u=o+j*n+i,v=o+j*n+(i+1)%n;sg*sd<0?I.push(u,v,v+n,u,v+n,u+n):I.push(u,v+n,v,u,u+n,v+n)}};
  sf(q.slv,fr((a,t)=>slv(a,t)),(a,t)=>[FIG_C0+fold(a,Gs)[0],t*.33,q.crump||0,1,(pl?mix(.55,1,ss(0,.7,figPleat(fold(a,Gs)[0]))):.9)*mix(.35,1,ss(.0,.22,t))*mix(1,.6,ss(.84,.88,t))],1);
  // the turned-back cuff, its lip, and the dark inside
  const cu=b=>b<1?[.868+b*.132,1,.0055*Math.sqrt(cl(b*9))-(b<.02?.004:0)]:b<2?[1+.006*Math.sin((b-1)*Math.PI),1,.0055-.0085*(b-1)]:[1-.16*(b-2),1-.62*Math.pow(b-2,.45)-.38*ss(.6,1,b-2),-.003*Math.max(0,1-(b-2)*1.2)];
  sf(q.cuff,fr((a,b)=>{const c=cu(b),p=slv(a,Math.min(c[0],1),c[1],c[2]);return[p[0],p[1],c[0]+.006*Math.max(0,Math.cos(sth(fold(a,Gs)[0])))*ss(0,1,b)*(b>2?3-b:1)]}),(a,b)=>[b<1?.50+.37*b:b<1.6?.87:.225,(.868+.132*Math.min(b,1))*.33+.012*cl(b-1),0,b<1.8?.9:0,b<1.2?1:b<2?.6:mix(.35,.03,b-2)],1);
  // hand: palm, four fingers, thumb. x to the thumb, y out of the palm, z along
  const tube=(p,n,rows,at,ao)=>{const o=P.length/4;for(const b of rows)for(let i=0;i<n;i++){const h=i/n*TAU,F=(h,b)=>{const c=at(b);return[(c[0]+Math.cos(h)*c[3])*sd,c[1]+Math.sin(h)*c[4],c[2]]},x=F(h,b),e=.02,bb=cl(b,.03,.97),m=nrm(cross(sub(F(h+.05,bb),F(h-.05,bb)),sub(F(h,bb+e),F(h,bb-e))));P.push(...x,p);N.push(m[0]*sd,m[1]*sd,m[2]*sd,ao(b,h));S.push(FIG_C0,x[2]+.2,0,.8)}
   for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const u=o+j*n+i,v=o+j*n+(i+1)%n;sd>0?I.push(u,v,v+n,u,v+n,u+n):I.push(u,v+n,v,u,u+n,v+n)}};
  const cap=(b,s=.82)=>b<s?1:Math.sqrt(Math.max(0,1-((b-s)/(1-s))**2));
  const side=(b,h)=>mix(.42,1,Math.pow(Math.abs(Math.sin(h)),.7));
  if(q.fing){tube(part+2,q.fs+3,q.pr,b=>{const z=mix(-.034,.0400,b),w=mix(.0108,.0157,ss(.4,.85,b)),e=ss(-.02,.12,b);return[0,0,z,w*cap(b,.90)*e,mix(.0088,.0050,ss(.35,.95,b))*cap(b,.94)*e]},b=>mix(.3,1,ss(.25,.6,b)));
   for(let k=0;k<4;k++){const x=.0116-k*.0077,L=[.040,.045,.042,.034][k],r=[.0043,.0044,.0043,.0038][k];tube(part+2,q.fs,q.fr,b=>[x*(1-.06*b),0,.029+b*(L+.007),r*mix(1,.82,b)*cap(b,.88)*ss(-.1,.12,b),r*mix(1.18,.80,b)*cap(b,.88)*ss(-.1,.12,b)],side)}
   tube(part+4,q.fs,q.fr,b=>[0,-.0015*Math.sin(b*3),-.004+b*.041,.0049*mix(1.35,.80,ss(0,.7,b))*cap(b,.86),.0048*mix(1.25,.76,ss(0,.7,b))*cap(b,.86)],b=>mix(.55,1,ss(0,.3,b)))}
  else tube(part+2,5,[0,.45,.8,1],b=>[0,0,mix(-.02,.080,b),mix(.009,.014,ss(0,.5,b))*cap(b,.75),.006*cap(b,.75)],b=>.9)}
 const nv=P.length/4;figs.tris.push(I.length/3);return mesh({attrs:[{data:new Float32Array(P),size:4},{data:new Float32Array(N),size:4},{data:new Float32Array(S),size:4}],idx:nv>65535?new Uint32Array(I):new Uint16Array(I),inst:{vecs:FIG_VECS,max:q.max}})};
const figLods=()=>[
 {max:FIG_CAP[0],pleat:1,crump:1,n:12,near:22,front:[0,.0275,.055,.0825,.11,.1375,.165,.197,.23,.262,.295,.327],robe:figRows([0,.03,3],[.03,.76,30],[.76,.806,3]),mant:figRows([0,.8,16],[.8,1,8]),ruff:figRows([0,.18,3],[.18,.32,5],[.32,.59,4],[.59,.81,5],[.81,1,2]),hn:12,neck:figRows([.80,.885,6]),head:figRows([0,Math.PI,34]),sn:11,sfront:[0,.12,.24],slv:figRows([-.09,0,4,.6],[0,.28,6],[.28,.72,28],[.72,.9,5]),cuff:[0,.03,.12,.33,.66,1,1.2,1.4,1.6,1.8,2,2.08,2.3,2.65,3],fing:1,fs:10,fr:[0,.08,.2,.35,.5,.65,.78,.88,.93,.965,.99,1],pr:[0,.06,.16,.3,.45,.6,.72,.82,.90,.94,.97,.99,1]},
 {max:FIG_CAP[1],pleat:1,n:4,front:[0,.165],robe:[0,.08,.18,.30,.42,.52,.59,.645,.70,.76,.806],mant:[0,.2,.5,.8,.9,1],ruff:[0,.18,.29,.51,.67,.78,1],hn:4,neck:[.81,.84,.88],head:figRows([0,Math.PI,11]),sn:4,sfront:[0,.18],slv:figRows([-.09,0,2,.6],[0,.28,2],[.28,.72,8],[.72,.9,2]),cuff:[0,.1,1,1.5,2,2.15,3],fing:1,fs:4,fr:[0,.4,.75,.93,1],pr:[0,.12,.45,.75,.93,1]},
 {max:FIG_CAP[2],pleat:0,n:1,front:[0,.165],robe:[0,.07,.2,.42,.55,.645,.70,.76,.806],mant:[0,.5,.86,1],ruff:[0,.25,.74,1],hn:1,neck:[.81,.88],head:figRows([0,Math.PI,6]),sn:1,sfront:[0],slv:[-.09,0,.33,.5,.67,.9],cuff:[0,.1,1,3],fing:0}];
// ---- posing. push() solves the bones into a staging buffer; draw() culls, picks LODs and uploads. Nothing is allocated after init
const figs={P:null,m:null,st:null,lod:null,n:0,drawn:[0,0,0],tris:[],
 init(){this.P=prog('figures',figVS,figFS);this.m=figLods().map(figBuild);this.st=new Float32Array(FIG_MAX*FIG_N);this.lod=new Int8Array(FIG_MAX);this.cr=new Float32Array(FIG_MAX*3);this.n=0},
 begin(){this.n=0},
 push(f){if(this.n>=FIG_MAX)return;const o=this.st,i=this.n*FIG_N,h=f.h||6,px=f.p[0],py=f.p[1],pz=f.p[2],ux=f.up?f.up[0]:0,uy=f.up?f.up[1]:1,uz=f.up?f.up[2]:0;
  this.lod[this.n++]=f.lod==null?-1:f.lod;
  // facing, made square to up
  let fx=f.fwd?f.fwd[0]:0,fy=f.fwd?f.fwd[1]:0,fz=f.fwd?f.fwd[2]:1,d=fx*ux+fy*uy+fz*uz;fx-=ux*d;fy-=uy*d;fz-=uz*d;d=Math.hypot(fx,fy,fz);
  if(d<1e-4){if(Math.abs(uz)<.8){d=uz;fx=-ux*d;fy=-uy*d;fz=1-uz*d}else{d=ux;fx=1-ux*d;fy=-uy*d;fz=-uz*d}d=Math.hypot(fx,fy,fz)}d=1/d;fx*=d;fy*=d;fz*=d; // facing along up: any square direction
  const lx=uy*fz-uz*fy,ly=uz*fx-ux*fz,lz=ux*fy-uy*fx; // its left
  // lean -> bend direction and angle: solve ((1-cos a)/a*(SB-SA)+(1-SB)*sin a) = |lean|/h
  let dx=fx,dy=fy,dz=fz,a=0;if(f.lean){let x=f.lean[0],y=f.lean[1],z=f.lean[2];d=x*ux+y*uy+z*uz;x-=ux*d;y-=uy*d;z-=uz*d;const l=Math.hypot(x,y,z);if(l>1e-5*h){dx=x/l;dy=y/l;dz=z/l;const w=Math.min(l/h,.60);a=w/.52;
   for(let k=0;k<5;k++){const s=Math.sin(a),c=Math.cos(a),A=FIG_SB-FIG_SA,B=1-FIG_SB;a=cl(a-((1-c)/a*A+B*s-w)/((s*a-1+c)/(a*a)*A+B*c+1e-3),1e-3,1.95)}}}
  // head direction: kept within what a neck can do, and the shoulders follow a little
  let hx=f.look?f.look[0]:fx,hy=f.look?f.look[1]:fy,hz=f.look?f.look[2]:fz;d=Math.hypot(hx,hy,hz);if(d<1e-6){hx=fx;hy=fy;hz=fz;d=1}d=1/d;hx*=d;hy*=d;hz*=d;let yaw=Math.atan2(hx*lx+hy*ly+hz*lz,hx*fx+hy*fy+hz*fz);const v=hx*ux+hy*uy+hz*uz,fl=cl(1.25-Math.abs(v)*1.25),ay=Math.abs(yaw);
  // past 125 degrees it stops turning, and gives up (faces front) as the thing passes directly behind, so nothing ever snaps
  if(ay>2.18){const y=Math.sign(yaw)*2.18*ss(Math.PI,2.72,ay),q=Math.sqrt(Math.max(0,1-v*v)),c=Math.cos(y)*q,s=Math.sin(y)*q;hx=fx*c+lx*s+ux*v;hy=fy*c+ly*s+uy*v;hz=fz*c+lz*s+uz*v;yaw=y}
  const tw=.36*yaw*fl;
  const F=this.F;F[0]=px;F[1]=py;F[2]=pz;F[3]=h;F[4]=ux;F[5]=uy;F[6]=uz;F[7]=fx;F[8]=fy;F[9]=fz;F[10]=lx;F[11]=ly;F[12]=lz;F[13]=dx;F[14]=dy;F[15]=dz;F[16]=a;F[17]=tw;
  const tx=ux*Math.cos(a)+dx*Math.sin(a),ty=uy*Math.cos(a)+dy*Math.sin(a),tz=uz*Math.cos(a)+dz*Math.sin(a);
  d=(hx*tx+hy*ty+hz*tz)*.3;let vx=tx-fx*d,vy=ty-fy*d,vz=tz-fz*d;d=vx*hx+vy*hy+vz*hz;vx-=hx*d;vy-=hy*d;vz-=hz*d;d=1/(Math.hypot(vx,vy,vz)||1);vx*=d;vy*=d;vz*=d;
  if(f.tilt){const c=Math.cos(f.tilt),s=Math.sin(f.tilt),wx=hy*vz-hz*vy,wy=hz*vx-hx*vz,wz=hx*vy-hy*vx;vx=vx*c+wx*s;vy=vy*c+wy*s;vz=vz*c+wz*s}
  o[i]=px;o[i+1]=py;o[i+2]=pz;o[i+3]=h;o[i+4]=ux;o[i+5]=uy;o[i+6]=uz;o[i+7]=a;o[i+8]=fx;o[i+9]=fy;o[i+10]=fz;o[i+11]=tw;o[i+12]=dx;o[i+13]=dy;o[i+14]=dz;o[i+15]=f.col==null?2:f.col;
  o[i+16]=hx;o[i+17]=hy;o[i+18]=hz;o[i+20]=vx;o[i+21]=vy;o[i+22]=vz;o[i+23]=f.glow||0;
  const wl=f.armL?f.armL.length>3?cl(f.armL[3]):1:0,wr=f.armR?f.armR.length>3?cl(f.armR[3]):1:0;const bl=this.arm(o,i+24,1,f.armL,wl,wr,(f.gripL==null?f.grip:f.gripL)||0,f.roll||0);const br=this.arm(o,i+36,-1,f.armR,wr,wl,(f.gripR==null?f.grip:f.gripR)||0,f.roll||0);
  o[i+19]=(bl-br)*.8;
  this.pt(0,.9,0,this.v0);const c=this.cr,k=(this.n-1)*3;c[k]=this.v0[0];c[k+1]=this.v0[1];c[k+2]=this.v0[2]},
 // the current figure's frame, for body points
 F:new Float64Array(18),
 // world point of (x,s,z) in the bent, twisted body
 pt(x,s,z,o){const F=this.F,h=F[3],A=FIG_SA,sc=cl(s,A,FIG_SB)-A,k=Math.max(F[16],1e-3)/(FIG_SB-A),r=s-A-sc,f=sc*k,sf=Math.sin(f),cf=Math.cos(f),of=(1-cf)/k+r*sf,y=A+sf/k+r*cf,tw=F[17]*ss(.12,.78,s),c=Math.cos(tw),sn=Math.sin(tw),X=x*c+z*sn,Z=z*c-x*sn;
  const vx=F[10]*X+F[7]*Z,vy=F[11]*X+F[8]*Z,vz=F[12]*X+F[9]*Z,d=vx*F[13]+vy*F[14]+vz*F[15],p=d*(cf-1)+of,q=y-d*sf;o[0]=F[0]+(vx+F[13]*p+F[4]*q)*h;o[1]=F[1]+(vy+F[14]*p+F[5]*q)*h;o[2]=F[2]+(vz+F[15]*p+F[6]*q)*h;return o},
 // unused arms fold in front, one cuff inside the other; a lone unused hand lies on the robe
 arm(o,i,sd,t,w,wo,grip,roll){const h=this.F[3],S=this.v0,R=this.v1,un=ss(.05,.6,Math.max(w,wo));roll*=w;this.pt(sd*.056,.742,.002,S);wo=ss(0,.7,wo);const rest=(1-w)*wo;this.pt(mix(sd>0?-.050:.030,sd*.012,wo),mix(.588,.560,wo),mix(sd>0?.170:.150,.112,wo),R);
  let gx=R[0],gy=R[1],gz=R[2];if(t){gx+=(t[0]-gx)*w;gy+=(t[1]-gy)*w;gz+=(t[2]-gz)*w}
  // body axes at the chest
  this.pt(sd*.056,.70,.002,R);let ux=S[0]-R[0],uy=S[1]-R[1],uz=S[2]-R[2],d=1/Math.hypot(ux,uy,uz);ux*=d;uy*=d;uz*=d;this.pt(-sd*.03,.742,.002,R);let ox=S[0]-R[0],oy=S[1]-R[1],oz=S[2]-R[2];d=1/Math.hypot(ox,oy,oz);ox*=d;oy*=d;oz*=d; // up, outward
  this.pt(sd*.056,.742,.102,R);let bx=R[0]-S[0],by=R[1]-S[1],bz=R[2]-S[2];d=1/Math.hypot(bx,by,bz);bx*=d;by*=d;bz*=d; // forward
  // the shoulder gives a little towards the target, and rises with a raised arm
  let ax=gx-S[0],ay=gy-S[1],az=gz-S[2],D=Math.hypot(ax,ay,az)||1e-6;const rs=Math.min(D/h,.4)*.045*h/D*un,up=.034*h*un*ss(-.1,.95,(ax*ux+ay*uy+az*uz)/D);S[0]+=ax*rs+ux*up;S[1]+=ay*rs+uy*up;S[2]+=az*rs+uz*up;
  // palm looks inward, turned by roll about the arm; a resting palm looks at the robe
  ax=gx-S[0];ay=gy-S[1];az=gz-S[2];D=Math.hypot(ax,ay,az)||1e-6;ax/=D;ay/=D;az/=D;const cr=-Math.cos(roll)*(1-rest),sr=Math.sin(roll)*(1-rest);let ix=ox*cr+ux*sr-bx*rest,iy=oy*cr+uy*sr-by*rest,iz=oz*cr+uz*sr-bz*rest;d=ix*ax+iy*ay+iz*az;ix-=ax*d;iy-=ay*d;iz-=az*d;d=1/(Math.hypot(ix,iy,iz)||1);ix*=d;iy*=d;iz*=d;
  const wh=Math.max(w,wo),Gy=mix(.004,.013,grip)*h*wh,Gz=mix(.052,.047,grip)*h*wh;gx-=ix*Gy;gy-=iy*Gy;gz-=iz*Gy;ax=gx-S[0];ay=gy-S[1];az=gz-S[2];D=Math.hypot(ax,ay,az)||1e-6;ax/=D;ay/=D;az/=D;
  // two bones; near full reach they stretch up to 12 percent so the elbow never snaps straight, beyond that the hand stops short
  let l1=mix(.142,FIG_L1,un)*h,l2=mix(sd>0?.2076:.180,FIG_L2,un)*h+Gz,L=l1+l2,k=cl(D/(L*.975),1,1.12);l1*=k;l2*=k;L*=k;if(D>L*.975)D=L*.975;D=Math.max(D,Math.abs(l1-l2)*1.02+.02*h);
  // the elbow: at the side of the robe when folded, down and out when working
  const po=mix(.70,mix(.62,.22,rest),un),pu=mix(-.65,mix(-.74,-.70,rest),un),qf=mix(-.28,mix(-.16,-.45,rest),un);let qx=ox*po+ux*pu+bx*qf,qy=oy*po+uy*pu+by*qf,qz=oz*po+uz*pu+bz*qf;d=qx*ax+qy*ay+qz*az;qx-=ax*d;qy-=ay*d;qz-=az*d;d=1/(Math.hypot(qx,qy,qz)||1);qx*=d;qy*=d;qz*=d;
  const e=(l1*l1-l2*l2+D*D)/(2*D),v=Math.sqrt(Math.max(l1*l1-e*e,1e-6*h*h)),ex=S[0]+ax*e+qx*v,ey=S[1]+ay*e+qy*v,ez=S[2]+az*e+qz*v;
  let zx=S[0]+ax*D-ex,zy=S[1]+ay*D-ey,zz=S[2]+az*D-ez;d=1/Math.hypot(zx,zy,zz);zx*=d;zy*=d;zz*=d;const m=l2-Gz;
  // palm angle in the arm's own frame: N = normal of the arm plane, b = the elbow's side
  let nx=ay*qz-az*qy,ny=az*qx-ax*qz,nz=ax*qy-ay*qx;nx=-nx;ny=-ny;nz=-nz;const cx=zy*nz-zz*ny,cy=zz*nx-zx*nz,cz=zx*ny-zy*nx;
  o[i]=S[0];o[i+1]=S[1];o[i+2]=S[2];o[i+3]=un;o[i+4]=ex;o[i+5]=ey;o[i+6]=ez;o[i+7]=mix(.18,grip,w);o[i+8]=ex+zx*m;o[i+9]=ey+zy*m;o[i+10]=ez+zz*m;o[i+11]=Math.atan2(ix*cx+iy*cy+iz*cz,ix*nx+iy*ny+iz*nz);return rest},
 v0:[0,0,0],v1:[0,0,0],
 draw(){if(!this.n)return;const o=this.st,V=frame.PV,m=this.m,fl=Math.hypot(V[1],V[5],V[9]),fx=Math.hypot(V[0],V[4],V[8]),sx=Math.hypot(1,fx),sy=Math.hypot(1,fl);m[0].n=m[1].n=m[2].n=0;
  for(let j=0;j<this.n;j++){const i=j*FIG_N,h=o[i+3],cx=o[i]+o[i+4]*h*.45,cy=o[i+1]+o[i+5]*h*.45,cz=o[i+2]+o[i+6]*h*.45,X=V[0]*cx+V[4]*cy+V[8]*cz,Y=V[1]*cx+V[5]*cy+V[9]*cz,W=V[3]*cx+V[7]*cy+V[11]*cz,r=h*.80;
   if(W<-r||Math.abs(X)-W>r*sx||Math.abs(Y)-W>r*sy)continue;
   let L=this.lod[j];if(L<0){const c=this.cr,q=j*3,ex=c[q]-o[i],ey=c[q+1]-o[i+1],ez=c[q+2]-o[i+2],s=cl(-(o[i]*ex+o[i+1]*ey+o[i+2]*ez)/(ex*ex+ey*ey+ez*ez)),d=Math.hypot(o[i]+ex*s,o[i+1]+ey*s,o[i+2]+ez*s),z=h/Math.max(d-h*.1,1e-3)*fl*frame.res[1]*.5;L=z>340?0:z>86+8*Math.sin(h*9.7+o[i+15]*2.1)?1:2}
   while(L<2&&m[L].n>=m[L].max)L++;const M=m[L];if(M.n>=M.max)continue;const D=M.data,b=M.n++*FIG_N;for(let k=0;k<FIG_N;k++)D[b+k]=o[i+k]}
  this.P.use();for(let L=0;L<3;L++)if(m[L].n)m[L].draw()
  this.drawn[0]=m[0].n;this.drawn[1]=m[1].n;this.drawn[2]=m[2].n}};
