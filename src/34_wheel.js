// ---------- the wheel (WITH.wheel, 107.06-112.4). Once we see from outside the book we are in: a wheel larger than the whole last plain. Its pages turn past, and on each our room stands in rows of small prints, every
// print from the next seat. One page is missing. That gap is our place, and we go in. From there it is an open book. Its two pages beside us are laid down, and between them
// lies the ground of the last plain, with nothing on it but our own book: a small wheel of the same kind. The axle is that of this book (homeC, mirrored), so our way leads in there by itself. Written in a place of its own: x along the axle, y and z across it, z up
const WHEEL=(()=>{
// M places for pages, one of them empty. A page goes from R0 to R out from the axle and HW to either side along it. The axle: AX to either side. Two bands of SEG pieces, from IN to OUT of R, hold the pages. The land lies DEEP below the axle
const M=24,R0=80,R=2300,HW=850,AX=1050,IN=.865,OUT=.935,SEG=120,DEEP=1750,HEM=11,FOOT=Math.sqrt(R*R-DEEP*DEEP),FROM=107.06,DOWN=111.34,slot=TAU/M;
let P=null,G=null,TP=null,TM=null,HP=null,HM=null,AP=null,AM=null,SP=null,SM=null,FP=null,FM=null,KM=null,NT=0,N1=0,NF=0,NK=0;const MW=m4();
// at: the middle of our place, how wide it is, how far the two pages beside it (the first and the last) have opened, how much they are bent where they leave the axle
// lie: how far the axle has rolled off to one side, how thick it is, how far one sees without haze, how much more of it there is on all the other pages. hand: which way round the picture is
const UNI=`
const float R=${R}.,HW=${HW}.,LAST=${M-2}.;uniform vec4 at,lie;uniform float hand;`,
VG=`uniform mat4 M;${UNI}
// where page k stands. As our place opens the others draw together
float turn_(float k){float h=.5*LAST,o=min(k,LAST-k);return at.x+.5*at.y+k*(TAU-at.y)/LAST+(k<h?1.:-1.)*at.z*.32*step(.5,o)*(1.-o/h);}
float bend_(float side,float r){float u=1.-min(1.,r/(.62*R));return -side*at.w*u*u;}
// where what covers the two pages beside us ends: on our right under the axle that rolls away over it, on our left in a hem that is drawn away
float from_(float side){return side>0.?max(.89*lie.y,lie.x):lie.x+.89*lie.y;}`,
FG=`${UNI}
// as fine a grain as the night has, or there would be a step in the dark where it gives way to this
vec3 dust(vec3 c){return c+(h1(gl_FragCoord.xy)-.5)/255.;}
// The haze grows with the square of the way: what is near stands out from what is far, and one sees how deep the wheel is. Far down there is more of it. k: which page
vec3 haze_(vec3 P,float z,float k){float d=length(P),e=max(0.,d-lie.z);return P*(8.41e-8*e*e/(d*fog.w*mode.x)*(2.2-1.2*smoothstep(-R,400.,z))*(k<.5||k>LAST-.5?1.:lie.w));}
// the stripes of a page, as fine on all of them; and how much light gets down between two pages. In the fold beside us there is hardly any: glowing red it was a slit in a body
float fine_(float r){return 41.255-r/48.93;}
float down_(float r){return mix(mix(.40,.16,at.w*2.),1.,smoothstep(0.,.45*R,r));}`;
// A page, four times: its two sides, the edge towards us, the outer edge (ed). It is a little shorter or longer than the next
const VS=`layout(location=0) in vec2 g;layout(location=1) in vec2 i0;uniform float ed;out vec3 P,W;out vec2 q;flat out vec2 f;${VG}
void main(){float k=i0.x,side=k<.5?1.:k>LAST-.5?-1.:0.,ours=side*side*at.z,end=R*mix(i0.y,1.,ours),r=ed>2.5?end:mix(min(mix(${R0}.,from_(side),side*side),end),end,g.y),z=ed>1.5&&ed<2.5?-1.:g.x*2.-1.,a=turn_(k)+bend_(side,r),
 y=-min(34.,.05*r)*(1.-ours)*(ed>2.5?g.y:ed>1.5?g.x:ed);
 W=vec3(z*HW,cos(a)*r-sin(a)*y,sin(a)*r+cos(a)*y);P=(M*vec4(W,1.)).xyz;q=vec2(ed>2.5?g.y:g.x,r);f=vec2(k,end);gl_Position=PV*vec4(P,1.);}`,
FS=`in vec3 P,W;in vec2 q;flat in vec2 f;out vec4 o;uniform float ed;${FG}
void main(){vec3 n=facet(P),c;float ao=1.;
 if(ed>1.5){float u=q.x*13.;c=mix(BK*2.,CU*.34,band(u,.12,.60,fwidth(u)));}
 else{bool front=at.z<1.?gl_FrontFacing==(hand>0.):f.x>.5*LAST;float x=fine_(q.y),e=f.y-q.y,w=fwidth(e);ao=down_(q.y);
  c=mix(wallp(x,fwidth(x))*(front?.30*mix(.70,1.,ao):.24),CU*.75,(1.-smoothstep(12.,12.+w,e))*min(1.,24./w));}
 o=vec4(dust(fogged(lit(c,n,P,ao),haze_(P,W.z,f.x))),1.);}`;
// The prints of our room, in rows, all facing the way we come from. i0: page, along the axle, how far out, how high; i1: half its width, from which seat, a number of its own, how it leans
// Each row leans back as we come over it, as what stood ahead of us in the line did (28_ride), or we would see nothing but its edge. way: how far along the axle we are, how high above the page, how readily they lean
// Before the axle rolls over them they lie down (up), and once it is on them they are gone (on). Standing, they stuck out of it like torn bits
const TVS=`layout(location=0) in vec2 g;layout(location=1) in vec4 i0;layout(location=2) in vec4 i1;uniform vec4 way;out vec3 P,W;out vec4 q;flat out vec3 f;${VG}
void main(){float last=step(LAST-.5,i0.x),up=mix(1.,smoothstep(0.,.75*lie.y,i0.z-i1.x-lie.x-lie.y),last),on=mix(1.,step(lie.x,i0.z),last),u=g.x*2.-1.,al=mix(1.56,min(1.35,i1.w+way.z*atan(way.y,i0.y-way.x)),up),h=i0.w*g.y*on,r=i0.z+u*i1.x*on,x=i0.y+h*sin(al)+h*.14*sin(u*1.7+i1.z*19.),a=turn_(i0.x)+bend_(-last,r),
 y=1.5+h*cos(al)*(1.+.05*sin(u*2.+i1.z*31.));
 W=vec3(x,cos(a)*r-sin(a)*y,sin(a)*r+cos(a)*y);P=(M*vec4(W,1.)).xyz;q=vec4(g,r,i0.x);f=vec3(i0.w,i1.xy);gl_Position=PV*vec4(P,1.);}`,
TFS=`in vec3 P,W;in vec4 q;flat in vec3 f;out vec4 o;uniform sampler2DArray prints;${FG}
void main(){vec3 n=facet(P),c;float x=fine_(q.z),e=min(min(q.x,1.-q.x)*2.*f.y,(1.-q.y)*f.x),w=fwidth(e);
 if(gl_FrontFacing!=(hand>0.))c=inked(texture(prints,vec3(1.-q.x,q.y,f.z)).rgb*vec3(1.25,1.36,1.52),mix(.40,.55,at.z))*mix(.92,.64,at.z);else c=wallp(x,fwidth(x))*.30;
 c=mix(c,CU*mix(.55,.38,at.z),(1.-smoothstep(1.5,1.5+w,e))*min(1.,2.4/w));o=vec4(dust(fogged(lit(c,n,P,mix(.35,1.,clamp(q.y,0.,1.))),haze_(P,W.z,q.w))),1.);}`;
// The two bands (side: -1, 1). As many pieces as five to a place, each lying a little over the next, so that one can see them pass
const HVS=`layout(location=0) in vec2 g;uniform float side;out vec3 P,W;out vec2 q;${VG}
void main(){float c=floor(g.x*4.+.5),x=c==1.||c==2.?1.:0.,y=c>1.&&c<4.?1.:0.,j=floor(g.y*${SEG*4}.+.5),u=mod(j,4.)/3.,r=R*(mix(${IN},${OUT},y)+.004*(u-.5)),a=j/4.*TAU/${SEG}.+at.x;
 W=vec3(side*(HW+60.*(1.+.35*u)*(1.-x)),cos(a)*r,sin(a)*r);P=(M*vec4(W,1.)).xyz;q=vec2(g.x*4.,j/4.);gl_Position=PV*vec4(P,1.);}`,
HFS=`in vec3 P,W;in vec2 q;out vec4 o;${FG}
void main(){vec3 n=facet(P);float r=length(W.yz)/R,u=clamp((r-${IN})/${(OUT-IN).toFixed(3)},0.,1.),w=max(fwidth(u),1e-4),k=mod(floor(q.y),${SEG}.),v=fract(q.y)*4./3.,wv=max(fwidth(q.y),1e-4),x=u*11.+.10+.21*h1(vec2(k+.5,2.7));
 vec3 c=wallp(x,fwidth(x))*(.19+.13*h1(vec2(k+.5,7.1)));c=mix(c,CU*.42,1.-smoothstep(.03,.03+w,min(u,1.-u)));c=mix(c,BK*1.5,(1.-smoothstep(.030,.030+wv,abs(1.-v)))*(1.-smoothstep(.1,.4,wv)));
 float flat_=abs(normalize(cross(dFdx(W),dFdy(W))+vec3(0.,0.,1e-9)).x);o=vec4(dust(fogged(lit(mix(OX*.55,c,smoothstep(.3,.6,flat_)),n,P,1.),haze_(P,W.z,1.))),1.);}`;
// The axle: a roll of our stripes (side -1). As our place opens it rolls off over the page on our right. The page on our left ends in a thin hem (side 1) that is drawn away. Between the two one sees the ground our own book lies on
const AVS=`layout(location=0) in vec2 g;uniform float side;out vec3 P,W;out vec2 l;${VG}
void main(){float v=g.y*4.,z=clamp(v-1.,0.,2.)-1.,a=g.x*TAU,r=side>0.?from_(side):lie.x,c=turn_(side>0.?0.:LAST)+bend_(side,r);l=vec2(cos(a),sin(a))*(v<.5||v>3.5?0.:1.);
 W=vec3(z*(side>0.?HW:${AX}.),vec2(cos(c),sin(c))*r+l*(side>0.?${HEM}.:lie.y));P=(M*vec4(W,1.)).xyz;gl_Position=PV*vec4(P,1.);}`,
AFS=`in vec3 P,W;in vec2 l;out vec4 o;uniform float side;${FG}
void main(){vec3 n=facet(P);float r=length(l),t=(atan(l.y,l.x)-at.x-side*lie.x/lie.y)/TAU,end=step(${AX-.5},abs(W.x)),x=mix(t*22.,r*31.-t,end),w=mix(3.5*length(fwidth(l)),31.*fwidth(r),end)+1e-3; // 3.5: 22/TAU. Taken from l, which does not jump where t comes round
 vec3 c=mix(mix(CU*.36,OX*.62,strp(x,w)),mix(OX*.42,CU*.26,band(x,.0,.30,w)),end);if(side>0.)c=CU*.45;o=vec4(dust(fogged(lit(c,n,P,mix(1.,.55,min(1.,at.w*1.6))),haze_(P,W.z,0.))),1.);}`;
// The land it stands in, seen from so high up that nothing on it is more than a mark. It is pressed up round the wheel, whose shadow lies on it. gone: how much more haze than usual
const LAND_=`
const vec2 FOOT=vec2(${HW}.,${FOOT.toFixed(1)});
float hill(vec2 p){float d=(length(max(abs(p)-FOOT,0.))-300.)/210.;return .34*exp(-d*d)+sin(p.x/1130.+.6*sin(p.y/1710.))*sin(p.y/1370.+1.3+.5*sin(p.x/2100.))+.5*sin(p.x/530.+p.y/790.+2.);}`,
GROUND=`uniform mat4 M;${LAND_}
float ground_(vec2 p){return -${DEEP}.+240.*(hill(p)-1.)*(1.-smoothstep(1.4e4,3e4,length(p)));}`,
FAR=`uniform float gone;${LAND_}
vec3 dust(vec3 c){return c+(h1(gl_FragCoord.xy)-.5)/255.;}
vec3 far_(vec3 P){return P*(3.61e-8*length(P)/(fog.w*mode.x)*gone);}
float shade(vec2 p){return mix(.16,1.,smoothstep(0.,760.,length(max(abs(p+vec2(-250.,300.))-FOOT,0.))));}`,
SVS=`layout(location=0) in vec2 g;out vec3 P;out vec2 q;${GROUND}
void main(){vec2 p=g*2.-1.;p*=4e4*(.35+.65*dot(p,p)*.5);q=p;P=(M*vec4(p,ground_(p),1.)).xyz;gl_Position=PV*vec4(P,1.);}`,
SFS=`in vec3 P;in vec2 q;out vec4 o;${FAR}
// tier behind tier, in long and short steps
float at_(float k){return .73*k+.45*floor(k*.6180339887);}
void main(){vec2 p=q;float H_=hill(p),hx=hill(p+vec2(60.,0.))-H_,hy=hill(p+vec2(0.,60.))-H_;p+=vec2(260.*H_+60.*sin(p.y/170.),340.*sin(p.x/830.+2.)+50.*sin(p.x/190.));
 float y=p.x/52.,lo=floor(y*.99167);for(int i=0;i<3;i++)if(at_(lo+1.)<=y)lo+=1.;lo=at_(lo)<=y?lo:lo-1.;
 float a=at_(lo),d=at_(lo+1.)-a,v=(y-a)/d,wv=fwidth(y)/d,x=p.y/15.+h1(vec2(lo+.5,1.7))*40.,w=fwidth(p.y/15.),h=h1(vec2(floor(x/7.+.3*sin(x/23.)),lo+3.7));
 vec3 g=inks(h,1.),c=mix(mix(g,BK*1.2,.8*strp(x,w)),vec3(.118,.045,.046),smoothstep(.35,2.,w));c=mix(c,CU*.5,smoothstep(0.,wv,v)*(1.-smoothstep(.05,.05+wv,v))*(1.-smoothstep(.2,.7,wv)));
 float ao=mix(mix(1.,.30,smoothstep(.05,1.,v)),.5,smoothstep(.3,.9,wv))*mix(.30,1.,smoothstep(9e3,1.5e4,length(P)))*clamp(1.+2.6*(hx-hy),.35,1.7)*shade(q);o=vec4(dust(fogged(lit(c,facet(P),P,ao),far_(P))),1.);}`;
// What stands on it: folds, and rows of cards. i0: where, which way it runs, how long; i1: how high, kind, a number of its own, how far it bends over
const FVS=`layout(location=0) in vec2 g;layout(location=1) in vec4 i0;layout(location=2) in vec4 i1;out vec3 P;out vec4 q;flat out vec3 f;${GROUND}
void main(){float h=i1.x,s=(g.x-.5)*i0.w,t=s/max(h,40.),w=h*(.42*sin(t*.83+i1.z*6.3)+.15*sin(t*2.1+i1.z*11.)),top=h*(1.+.14*sin(t*.61+i1.z*9.))*mix(.25,1.,max(step(i0.w,3.*h),smoothstep(0.,.10,min(g.x,1.-g.x))));
 vec2 a=vec2(cos(i0.z),sin(i0.z)),b=vec2(-a.y,a.x),p=i0.xy+a*s+b*(w*(1.-.25*g.y)+i1.w*h*g.y*g.y);P=(M*vec4(p,ground_(p)+top*g.y-12.,1.)).xyz;q=vec4(s,top*(1.-g.y),p);f=i1.xyz;gl_Position=PV*vec4(P,1.);}`,
FFS=`in vec3 P;in vec4 q;flat in vec3 f;out vec4 o;${FAR}
void main(){float x=q.x/mix(6.,18.,smoothstep(40.,170.,f.x))+f.z*3.,v=1.-q.y/f.x,w=max(fwidth(q.y),1e-3),e=.045*f.x,k=fract(f.z*7.7);
 vec3 a=k<.09?TE*.55:k<.17?GO*.34:f.y<.5?CU*.55:f.y<1.5?CR*.85:f.y<2.5?OX:f.y<3.5?BK*2.4:CR*.6,b=f.y<.5?OX*.9:f.y<1.5?BK*1.5:f.y<2.5?CU*.38:f.y<3.5?OX*.8:BK*2.,c=mix(mix(a,b,strp(x,fwidth(x))),CU*.6,(1.-smoothstep(e,e+w,q.y))*min(1.,2.*e/w));
 o=vec4(dust(fogged(lit(c,facet(P),P,mix(.24,1.45,clamp(v,0.,1.))*shade(q.zw)),far_(P))),1.);}`;
const step_=(m,s=0)=>.73*m+.45*Math.floor(m*GOLD+s),mod1=x=>(x%1+1)%1;
const list=(n,m,L)=>{const w=L[0].length,d=new Float32Array(L.length*w);L.forEach((v,i)=>d.set(v,i*w));const g=grid(n,m);return mesh({attrs:[{data:g.uv,size:2}],idx:g.idx,inst:{vecs:w>4?2:1,max:L.length,data:d}})};
const plainMesh=(n,m)=>{const g=grid(n,m);return mesh({attrs:[{data:g.uv,size:2}],idx:g.idx})};
const init=()=>{P=prog('wheel',VS,FS);TP=prog('wheel_prints',TVS,TFS);HP=prog('wheel_bands',HVS,HFS);AP=prog('wheel_axle',AVS,AFS);SP=prog('wheel_land',SVS,SFS);FP=prog('wheel_folds',FVS,FFS);
 const last=M-2,L=[];for(let j=0;j<=last;j++){const k=j<2?j*last:j-1;L.push([k,.955+.045*((k*GOLD+.3)%1),0,0])} // the two pages beside us come first: from 111.3 on they are all there is to see
 G=list(8,64,L);
 // The rows follow each other in long and short steps, no two pages alike. From one print to the next we have moved a little to the side. The last page comes first
 const T=[];for(let k=last;k>=0;k--){for(let j=-7;j<=7;j++){const z=138*(step_(j,(k*.37)%1)+.5*((k*GOLD)%1));if(z<-HW*.96||z>HW*.98)continue;
  const w=60+30*(((k*3+j*2+30)*GOLD)%1);let r=R0*2+90*((k*2+j*5+60)*GOLD%1);for(let i=0;r+w<R*.955;i++){const e=((k*5+j*2+i*3+60)*GOLD+.2)%1;
   if((e*7.7)%1>.10)T.push([k,z,r+w/2,w/1.6,w/2,SHOTS[Math.abs((i+j*3+k*5+600)%12-6)],e,.16*Math.sin(i*.55+j*1.9+k)+.10*(e-.5)]);r+=w+9+9*((e*5.3)%1)}}if(k==last)N1=T.length}
 NT=T.length;TM=list(3,1,T);
 // The land is laid out in fields, each with a direction of its own. In half of them stand folds, low and close in most, high and wide apart in a few, in the others cards. Every row is cut off half way to the next field
 // Nothing high may stand at its foot, or it would be no larger than that
 const F=[],K=[],W=1000,dv=nrm([.86,-.51,0]),site=(i,j)=>[(i+.5+.72*(mod1((i*3+j*5)*GOLD+.2)-.5))*W,(j+.5+.72*(mod1((i*7+j*2)*GOLD+.6)-.5))*W];
 for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++){const c=site(i,j),v=c[0]*dv[0]+c[1]*dv[1],u=-c[0]*dv[1]+c[1]*dv[0];if(v<-3300||v>9000||Math.abs(u)>4300+Math.max(0,v+4600)*.8)continue; // only what can come into the picture
  const nr=i*8+j*13+900,g=nr*GOLD,q=g%1,e=(g*3+.3)%1,th=(g*2%1)*Math.PI,cards=(g*5+.1)%1<.5,h=cards?30+34*q:26+150*Math.pow(q,3.2),d=h*(1.5+.9*e)+30,A=[Math.cos(th),Math.sin(th)],N=[-A[1],A[0]],near=[];
  for(let k=-2;k<=2;k++)for(let l=-2;l<=2;l++)if(k||l){const o=site(i+k,j+l);near.push([o[0]-c[0],o[1]-c[1]])}
  for(let k=-24;k<=24;k++){const w=step_(k,q)*d;if(Math.abs(w)>1.6*W)continue;let a=-1e9,z=1e9;
   for(const o of near){const l=Math.hypot(...o),m=l/2-26-(w*(N[0]*o[0]+N[1]*o[1]))/l,s=(A[0]*o[0]+A[1]*o[1])/l;if(Math.abs(s)<1e-6){if(m<0){a=1;z=0}}else if(s>0)z=Math.min(z,m/s);else a=Math.max(a,m/s)}
   if(z-a<Math.max(90,1.5*h))continue;const x=c[0]+N[0]*w,y=c[1]+N[1]*w,under=s=>Math.abs(x+A[0]*s)<HW+(cards?120:750)&&Math.abs(y+A[1]*s)<(cards?1750:2450);
   const row=(s0,s1)=>{if(s1-s0<=Math.max(90,(cards?1.5:5)*h))return;
    if(!cards){const m=(s0+s1)/2;F.push([x+A[0]*m,y+A[1]*m,th,s1-s0,h*(.82+.36*mod1(k*GOLD+q)),Math.floor((((nr*2+(k%3==0?1:0))*GOLD)%1)*5),q+.05*k,(e-.4)*.8]);return}
    let t=s0;for(let i=0;t<s1-40;i++){const g=mod1((k*3+i)*GOLD+q),H=h*(.8+.5*g),w=1.6*H;if((g*9.7)%1>.16)K.push([x+A[0]*(t+w/2),y+A[1]*(t+w/2),th,w,H,Math.floor(mod1((nr+k*2+i)*GOLD)*5),g,(g-.5)*.5]);t+=w+H*(.12+.5*((g*5.3)%1))}};
   let s0=a;for(let s=a;s<=z+1;s+=60){const end=s+60>z+1,u=under(s);if(u||end){row(s0,end&&!u?z:s-60);s0=s+60}}}}
 NF=F.length;FM=list(30,1,F);NK=K.length;KM=list(3,1,K);HM=plainMesh(4,SEG*4);AM=plainMesh(28,4);SM=plainMesh(120,120)};
// ----- where it stands and how it turns
const C=()=>mirW(homeC());
// the way from the axle to us
const at=b=>{const v=sub(diveP(b),C());return Math.atan2(dot(v,HN),dot(v,mirD(HB)))};
// It turns by half a page a bar, in one heavy step of three beats. From 109.7 on the place that is ours comes to meet us
const beats=b=>{const q=Q4(b)*gear(107,111,1)/4;return 2*(CALM?q:mix(q,click(q,.75),.94))};
const mid=b=>mix(at(110.6)-slot/4*(beats(110.6)-beats(b)),at(b),sss(109.7,111.0,b));
// how wide our place is; how far the two pages beside it are bent near the axle; and how far to each side of its middle there is none, r from the axle
const FLAT=.42,wide=b=>2*slot+(Math.PI-2*FLAT-2*slot)*sss(110.9,112.2,b),curl=b=>Math.min(.62,.36*wide(b))*sss(110.2,111.2,b)*(1-sss(111.36,111.8,b)),room=(b,r)=>wide(b)/2-curl(b)*Math.pow(1-Math.min(1,r/(.62*R)),2);
// its light comes along with us, or the page on our left would be black
const bright=b=>mix(1.8,1,ss(110.2,111.2,b)),light=b=>{const a=mix(.94,mid(b)+.10,sss(109.6,110.9,b));frame.key.set(nrm(add(add(mul(mirD(HA),-.45),mirD(HB),.93*Math.cos(a)),HN,.93*Math.sin(a))));frame.key[3]*=bright(b)};
// ----- between the two pages beside us lies the ground of the last plain (cloth in 22_iris). It is folded up with them and laid down with them, but not all the way: it stays an open book, FLAT up on either side
// how far the axle has rolled off and the hem been drawn away, and how thick the axle is
const OUT_=curve([[111.0,0],[111.3,50],[111.45,130],[111.6,250],[111.75,400],[111.9,620],[112.05,1000],[112.2,1800],[112.3,3600],[112.35,1e4]]),THICK=b=>mix(R0*1.12,62,ss(111.0,111.9,b));
const fold=b=>{const m=mid(b),w=wide(b),r=Math.max(FLAT,m-w/2),l=Math.max(FLAT,Math.PI-m-w/2);turnOver(C(),mirD(HB),HN,[r,60],{other:l});return true};
// Until they are out of the way it lies a little deeper than they do. On it, where the axle stood, lies our own book and nothing else, from the start and to the end: a small wheel in the fold of the large one. It is three books
// long there; with seventeen it was a backbone. With all the other books on it, or coming up out of it, it was a town of tower blocks, and the cloth cut to pieces; with loose cards and strips, a small face; its ridges hung about the edges of the picture as scraps, its skyline as a grin.
// alone: from now on
const sunk=b=>37*(1-ss(111.55,112.3,b)),alone=b=>WITH.wheel&&WITH.one&&b>FROM,veil=b=>.0055*Math.pow(1-ss(DOWN,111.62,b),2);
// when these two pages have closed the view everything else goes into the haze: from then on that land is where the old one was
const gone=b=>1+60*Math.pow(ss(111.06,111.25,b),3);
// The stripes of the night would end in a line where the land far below begins. dim: as light as they are on the whole, so that what has gone into the haze is not to be told from them
const sky=b=>WITH.wheel&&WITH.one?1-.85*ss(107.5,108.3,b)*(1-ss(111.4,112.4,b)):1,dim=b=>1-.10*sky(b);
const lights=b=>{const h=LEAF.haze(b),k=dim(b);frame.fog.set([h[0]*k,h[1]*k,h[2]*k]);light(b);frame.push()};
return{FROM,DOWN,R,HW,init,sky,dim,veil,sunk,alone,fold,mid,room,on:b=>WITH.wheel&&WITH.one&&b>FROM&&b<112.4,draw(b){
 const A=mirD(HA),B=mirD(HB),w=wide(b),us=sub(EW,C()),high=Math.hypot(dot(us,B),dot(us,HN))*Math.sin(w/2),all=b<111.3,out=Math.max(0,OUT_(b));
 mBasis(MW,A,B,HN,sub(add(C(),HN,-45*ss(111.95,112.35,b)),EW));gl.disable(gl.CULL_FACE);lights(b);
 const use=p=>p.use().m4('M',MW).v4('at',mid(b),w,ss(110.9,111.3,b),curl(b)).v4('lie',out,THICK(b),1700*(1-ss(109.5,111,b)),gone(b)).f('hand',dot(cross(A,B),HN));
 for(let e=0;e<4;e++){use(P).f('ed',e);G.draw(all?M-1:2)}
 use(TP).tex('prints',prints).v4('way',dot(us,A),high,CALM?.45:.7,0);TM.draw(all?NT:N1);
 if(all)for(const s of[-1,1]){use(HP).f('side',s);HM.draw()}
 if(out<R)for(const s of out>0?[-1,1]:[-1]){use(AP).f('side',s);AM.draw()}
 // the land it stands in is hidden from 111.25 on. It gets more light than the wheel, or the haze would swallow it
 if(b<111.25){frame.key[3]*=bright(b);frame.push();SP.use().m4('M',MW).f('gone',gone(b));SM.draw();FP.use().m4('M',MW).f('gone',gone(b));FM.draw(NF);KM.draw(NK)}}}})();
