// ---------- the iris: a round plain of page-spindles. Local space: its hub, z out of it
const U0=(AISLE/R0/GP).toFixed(6),LNQ=(1/Math.log(QJ)).toFixed(4);
const IRIS_GLSL=`
float vn(float x,float per){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(vec2(mod(i,per),per*.13)),h1(vec2(mod(i+1.,per),per*.13)),f);}
// it is a print: flat inks, hard edges. u counts groups of spindles (whole numbers are the aisles), s counts books along a spindle
float irU(float ph){float u=(ph-${PHI0.toFixed(6)})*${(1/GP).toFixed(5)}-(${U0});return u-${GROUPS}.*floor(u/${GROUPS}.);}
float irS(float r){return log(r/${R0}.)*${LNQ};}
float eg(float d,float h,float w){return 1.-smoothstep(h-w*.5,h+w*.5,d);}   // 1 where d<h
float nb(float x){return abs(fract(x+.5)-.5);}                               // distance to the nearest whole number
// n groups side by side, cut into strokes of about l books with pointed ends: x tone, y dark cut along each side
vec2 cel(float u,float s,float n,float l,float w,float ws){float x=u/n,g=floor(x),a=h1(vec2(g+.5,n*1.7)),y=(s+(a<.5?-34.:34.)*n*abs(fract(x)-.5))/l*(.7+.6*a)+a*17.,j=floor(y+.5),e=(ws+34.*w)/l*.6;w/=n;
 return vec2(.66*a+.34*mix(h1(vec2(g*1.3+j*.7-.7,j-1.+n)),h1(vec2(g*1.3+j*.7,j+n)),smoothstep(-e,e,y-j)),eg(nb(x),max(.05,.62*w),w));}
// rays out of the ring and into it: long tapering strokes. d: how far outside the ring
float ray(float x,float d,float k,float w){float h=h1(vec2(floor(x)+.5,k));float n=d<0.?-d/(.030+.06*h):d/(.035+.50*h*h*h);return eg(abs(fract(x)-.5),.47*(1.-n),w)*step(n,1.);}
// ph angle, r radius, w and ws: size of a pixel in groups and in books. Every scale of stripe is drawn only while it is wide enough to be sharp
vec3 irisCol(float ph,float r,float w,float ws){r=clamp(r,600.,2100.);float u=irU(ph),s=irS(r),t=(r-620.)/1380.,wt=ws*.0022;w=max(w,1e-4);ws=max(ws,1e-4);
 vec4 V=1.-smoothstep(.12,.30,w*vec4(.125,.25,.5,1.));float vr=1.-smoothstep(.14,.32,w*5.768);
 vec2 A=cel(u,s,8.,260.,w,ws),B=cel(u,s,4.,190.,w,ws),C=cel(u,s,2.,120.,w,ws),D=cel(u,s,1.,80.,w,ws);
 // paved in blocks: 23 wards round the hub, each cut across by streets of its own measure, no ring or ray running on from one into the next
 float sec=floor(u*.125),sh=h1(vec2(sec+.5,3.7)),yb=s/(38.+46.*sh)+sh*9.,jb=floor(yb),wb=ws/(38.+46.*sh),bl=h1(vec2(sec*3.1+jb*.7,jb*1.9+sec*.3+2.)),tc=.215;
 float v=.10+.62*bl*bl+.10*(A.x-.5)+.16*V.y*(B.x-.5)+.30*V.z*(C.x-.5)+.50*V.w*(D.x-.5)-.30*smoothstep(.80,1.,t);
 float st=max(eg(nb(yb),.045,wb),V.y*eg(nb(u*.125),.045,w*.125));v-=.30*st;
 float fr=(fract(u)-.0665)*5.768,ri=floor(fr);v+=vr*.26*(h1(vec2(floor(u)*5.+ri,floor(s*.0625+ri*.37)))-.5);
 float e=.012+wt*2.;vec4 k=smoothstep(vec4(.24,.42,.66,.86)-e,vec4(.24,.42,.66,.86)+e,vec4(v));
 float tl=(1.-mode.z)*step(.74,h1(vec2(floor(u*.25),5.5)))*V.y*step(.30,mix(1.,D.x,V.w))*smoothstep(tc+.05-e,tc+.05+e,t);
 vec3 c=mix(BK*1.5,CR*1.1,k.x);c=mix(c,mix(OX*.78,TE*.50,tl),k.y);c=mix(c,mix(vec3(.41,.058,.075),TE*.98,tl),k.z);c=mix(c,CU*.62,k.w);
 // too small for stripes: the calm average of all those inks, dark at the rim and round the hub, never one flat red
 vec3 av=mix(vec3(.10,.03,.035),vec3(.27,.12,.095),bl)*(1.-.6*st);c=mix(c,av,(1.-V.y)*.85+(V.y-V.w)*.22);
 // line weight carries the shade, as in an engraving: the cut between two groups widens toward the rim and the hub
 float hg=mix(.0665+.17*smoothstep(.55,1.,t)+.09*smoothstep(.12,.0,t),.0665,vr),cut=max(V.w*eg(nb(u),max(hg,.6*w),w),max(V.z*C.y,max(V.y*B.y,V.x*A.y)));
 cut=max(cut,vr*.8*eg(nb(fr),max(.05,.55*w*5.768),w*5.768));
 c=mix(c,mix(mix(c,av,.5),vec3(.16,.030,.040),.6)*mix(.55,1.35,h1(vec2(floor(u*5.768),floor(s/11.)))),mode.z);                         // where the land goes on everywhere the rows are as dark a red as the ground they stand on: red rays or blue ones would be a place of their own
 return mix(c,BK*.6,cut*.92);}
// the window of the home room, seen from outside. x: lit glass, y: whole frame, z: tone of the pane, w: curtain
vec4 glint(float ph,float r,float w){float d=ph-${PHI0.toFixed(6)};d-=TAU*floor(d/TAU+.5);vec2 p=vec2(d*${R0}.,r-${R0}.);p.y+=p.x*p.x*.00030-8.; vec2 q=abs(p);w=max(w,.01);
 float fr=eg(q.x,262.,w)*eg(q.y,182.,w),in_=eg(q.x,244.,w)*eg(q.y,165.,w),bar=max(eg(abs(q.x-82.),7.5,w),eg(abs(p.y-52.),7.5,w));bar=mix(bar,.18,smoothstep(8.,20.,w));
 float cu=smoothstep(-w,w,q.x-226.+max(0.,p.y+20.)*.24);
 vec2 c=vec2(floor((p.x+82.)/164.),step(52.,p.y));float to=.78+.10*c.y+.30*step(abs(c.x),.5)*(1.-c.y)+.10*(h1(c+7.)-.5);return mix(vec4(in_*(1.-bar),fr,to,cu),vec4(.34*exp(-dot(p,p)/52000.),0.,.8,.6),mode.z);} // with the land that goes on everywhere: only a little warmer there, no window
float warm(float ph,float r){return glint(ph,r,1.).x;}
const vec3 AM=vec3(.95,.50,.15),AC=vec3(.58,.11,.05);
// what both far drawings end up as
vec3 irisFlat(vec3 c,float ph,float r,float w,float wu){c*=.35+key.w*.9;vec4 g=glint(ph,r,wu);float u=irU(ph);
 vec3 am=mix(AM,AC,g.w)*(g.z*(1.-.24*(1.-smoothstep(.12,.3,w))*step(.5,fract(floor(u)*.5)))*.68*rim.w);c=mix(c,BK*.8,g.y);return mix(c,am,g.x);}
`;
// where the land goes on everywhere, books are one of its forms: does one stand here? Row, and how far along it (the same as LAND.taken). Row 1e4 is ours when nothing is left of it but three books (34_wheel)
const STOOD=`float stood(float r,float s){if(r>9e3)return abs(s)<4.5?1.:0.;if(r==0.&&abs(s)<26.||r==-1.&&abs(s)<12.)return 1.;float x=(s+4000.)/3.8+fract(r*.6180339887)*89.,m=floor(x/11.09)-1.;for(int i=0;i<3;i++)if(8.*(m+1.)+5.*floor((m+1.)*.6180339887)<=x)m+=1.;return floor(mod(m*1.6180339887+r*2.3606,3.))<1.?1.:0.;}`;
let rowP,rowM,rowF,discP,discM,discF,aisP,aisM,boxP,boxM,shaftP,shaftM,axP,axM;
function irisInit(low){
 // far spindles: one ribbed cone per row. Seen small they are the drawing above; as they grow the same stripes open into books with rooms in them
 const ROWPX=5,PIECES=low?6:10; // a roller is this many straight pieces, each a little longer than the last
 rowP=prog('rows',`layout(location=0) in vec2 g;layout(location=1) in vec4 i0;uniform mat4 M;out vec3 P;out vec3 N;out vec4 q;flat out vec4 f;flat out vec3 bb;flat out vec3 nn;
 void main(){float y=g.y*${PIECES}.,j_=min(floor(y+.01),${PIECES-1}.),f_=y-j_;vec2 ends=620.*pow(vec2(3.2258),vec2(j_,j_+1.)/${PIECES}.),le=log(ends/1250.)/${Math.log(QJ).toFixed(8)};
  float r=mix(ends.x,ends.y,f_),sc=r/1250.,c=cos(i0.x),s=sin(i0.x);vec3 a=vec3(c,s,0.),b=vec3(-s,c,0.);
  // a roller a few pixels wide needs four sides, not twelve
  float gx=8.3*sc*mode.y<18.*length((M*vec4(a*r,1.)).xyz)?floor(g.x*4.+.5)*.25:g.x,A=gx*TAU;vec3 e=vec3(0.,0.,cos(A))+b*sin(A);P=(M*vec4(a*r+e*4.15*sc,1.)).xyz;N=mat3(M)*e;bb=mat3(M)*b;nn=mat3(M)[2];q=vec4(gx,mix(le.x,le.y,f_),r,sin(A)*.00332);f=i0;
  vec3 p1=P,p2=P;sheetTurn(p1,bb);sheetTurn(p2,nn);sheetTurn(P,N);gl_Position=PV*vec4(P,1.);
  // seen from high up a whole spindle thinner than a few pixels is only the drawing, and the disc below already is that drawing: do not draw it twice
  vec3 e0=-M[3].xyz,ax=mat3(M)*a;if(dot(e0,M[2].xyz)>700.){float rc=clamp(dot(e0,ax),620.,2000.),px=0.;for(int j=0;j<3;j++){float rj=j==0?rc:j==1?1250.:2000.;px=max(px,rj/length(ax*rj-e0));}if(px*mode.y*.00664<${ROWPX}.)gl_Position=vec4(2.,2.,2.,1.);}}`,
 `in vec3 P;in vec3 N;in vec4 q;flat in vec4 f;flat in vec3 bb;flat in vec3 nn;out vec4 o;uniform vec4 turn;uniform vec2 near;uniform sampler2DArray prints;${IRIS_GLSL}
 ${STOOD}
 void main(){float d=length(P),x=q.x*40.+f.z*turn.x,w=fwidth(q.x*40.);vec2 gx=vec2(dFdx(q.x),dFdx(q.y)),gy=vec2(dFdy(q.x),dFdy(q.y));if(w>20.){w=.01;gx.x=gy.x=0.;}
  // whole pages at a time give way to the real books, never a grain of dots
  float pg=mod(floor(x),40.),jj=floor(q.y+.5);if(mode.z>.5&&stood(f.w,1250.*exp(jj*.0023971)-1250.)<.5)discard;if(length(P-N*.00332*q.z)<near.x+(near.y-near.x)*.42*h1(vec2(pg+.5,jj+f.y*77.)))discard;
  // the inside of a roller, and the rollers under the first layer: only ever glimpsed through gaps
  if(turn.y>.3||dot(N,P)>0.){if(mode.z>.5&&turn.y<=.3&&d>near.y){o=vec4(fogged(mix(vec3(.10,.028,.032),vec3(.15,.05,.05),h1(vec2(jj,f.y*77.))),P),1.);return;} // where a run of them ends one page closes it. Open, they were black pipes
   float sd_=dot(N,P)>0.?.10:1.;vec3 c0=mix(mix(CR,BK,h1(vec2(jj,f.y*77.)))*.9,OX*.6,band(x,.0,.30,w));o=vec4(fogged(lit(c0,normalize(N),P,mix(.25,1.,band(q.y+.5,.10,.90,fwidth(q.y))))*(1.-turn.y)*sd_*(1.-.5*mode.z),P),1.);return;}
  float px=8.3*q.z/1250./d*mode.y,k=smoothstep(${ROWPX}.,12.,px);vec3 v=P/d;float cn=max(abs(dot(v,nn)),.03),pb=dot(v,bb)/cn,pa=dot(v,cross(bb,nn))/cn,w0=d/mode.y,wu=w0*sqrt(1.+pb*pb),wr=w0*sqrt(1.+pa*pa),ws=wr/(q.z*.0023971),wg=wu/(q.z*${GP.toFixed(8)});
  float ph=f.x+q.w,jw=max(ws,1e-4);vec3 l=vec3(0.),far=l;
  // books are drawn in bundles just big enough to see; each bundle splits in its own moment
  float lo=max(0.,log2(jw*9.)),p=exp2(floor(lo));if(h1(vec2(floor((q.y+.5)/(p*2.)),f.y*51.))<lo-floor(lo))p*=2.;
  float y=(q.y+.5)/p,bk=floor(y),jf=y-bk,rb=${R0}.*exp(((bk+.5)*p-.5)*.0023971);bool nr_=k>.4;
  vec3 ik=BK;if(px*1080.<60.*res.y)ik=irisCol(nr_?f.x:ph,nr_?rb:q.z,nr_?.04:wg,ws);if(k<1.)far=irisFlat(ik,ph,q.z,wg,max(wu,wr));
  if(k>0.){float pn=px*1080./res.y,h=h1(vec2(bk+p*.37,f.y*77.)),h2=fract(h*57.31);
   vec4 gl=glint(f.x,rb,1.);float wy=jw/p,a=q.x*TAU;a=min(a,TAU-a);float sd=step(.5,q.x);
   float ed=band(x,.0,.30,w),gap=eg(abs(jf-.5),.5-max(.07,.6*wy),wy);
   vec3 c=mix(mix(CR,BK,h)*.9,mix(CU*.40,OX,.35+.4*h1(vec2(pg,bk))),ed);
   // the two pages it lies open at
   vec2 uv=vec2(a/1.22,(jf-.5)/.80+.5);float in_=eg(a,1.22,w*.157)*eg(abs(jf-.5),.40,wy),L=floor(fract(h*37.+sd*.41)*11.99);L=L==6.?9.:L;
   vec2 s2=vec2(TAU/1.22,1./(p*.80));vec3 pic=textureGrad(prints,vec3(uv,L),gx*s2,gy*s2).rgb;pic=mix(pic,inked(pic,.17),mode.w);float lm=dot(pic,vec3(.4,.4,.2));
   float ln=1.-smoothstep(.03,.10,wy);vec3 pp=mix(pic,CU*.42,ln*(1.-eg(abs(uv.y-.5),.5-max(.02,wy),wy)*eg(uv.x,.985,w*.13)));
   float tn=1.-smoothstep(14.,60.,pn);c=mix(c,ik*(.75+.5*h),tn*.8);pp=mix(pp,ik*(.35+3.*lm),tn*mix(.7,.93,mode.z));
   c=mix(c,pp,in_);float ao=mix(.22,1.,gap)*mix(.35,1.,smoothstep(.0,.16,a));
   l=(lit(c,normalize(N),P,ao)-rim.rgb*rim.w*pow(max(0.,1.-max(0.,-dot(normalize(N),v))),3.)*ao*.8*mode.z)*mix(1.,1.45,tn)+c*in_*gap*mix(.12,.10+.26*h2,tn)*rim.w*(1.-.7*mode.w);
   // rooms with the lamp on
   float on=in_*gap*gl.x*step(mix(.0,.16,smoothstep(26.,60.,pn)),h2);l*=1.-.8*in_*gl.x*tn;float nr=max(smoothstep(22.,64.,pn),1.-smoothstep(.20,.50,cn));vec3 rm_=mix(mix(AM,AC,gl.w)*(.62+.24*h2+.14*step(.8,h2)),pic*(.75+.75*h2*h2)*vec3(1.05,.86,.66)*1.25,nr);l=mix(l,rm_*gl.z*rim.w,on*mix(.92,.8,nr)*(1.-.6*mode.z));
   l*=(1.-turn.y)*(1.-.15*mode.z);}
  o=vec4(fogged(mix(far,l,k),P),1.);}`);
 const ph=new Float32Array(GROUPS*ROWS*4);for(let g=0;g<GROUPS;g++)for(let i=0;i<ROWS;i++)ph.set([rowPhi(g,i),H(g*5+i),i%2?-1:1,(g>GROUPS/2?g-GROUPS:g)*ROWS+i],(g*ROWS+i)*4);
 // rowF is for when the plain is being turned: each straight piece cut into shorter ones that lie along it, so nothing shifts when it takes over
 const rows=n=>{const G=grid(low?8:12,n),m=mesh({attrs:[{data:G.uv,size:2}],idx:G.idx,inst:{vecs:1,max:GROUPS*ROWS,data:ph}}),dr=m.draw;m.count=GROUPS*ROWS;m.draw=n=>{rowP.tex('prints',prints);dr.call(m,n)};return m};rowM=rows(PIECES);rowF=rows(PIECES*(low?4:3));
 // the whole iris as one disc, for when a spindle is thinner than a pixel; also the darkness under the rows
 discP=prog('disc',`layout(location=0) in vec2 g;uniform mat4 M;uniform vec2 rr;uniform float z,over,book;out vec3 P,up_;out vec2 q;flat out vec3 sun;void main(){float r=mix(rr.x,rr.y,g.y)+70.*step(.999,g.y),a=g.x*TAU;if(over>0.)a+=.75*sin(a);if(book>0.)a+=${PHI0}-.9*sin(a);q=vec2(a,r);P=(M*vec4(cos(a)*r,sin(a)*r,z,1.)).xyz;sun=key.xyz;up_=mat3(M)*vec3(0.,0.,1.);if(book>0.){vec3 p=P;sheetTurn(p,up_);}sheetTurn(P,sun);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P,up_;in vec2 q;flat in vec3 sun;out vec4 o;uniform float show,wide,over,book;uniform sampler2DArray prints;${IRIS_GLSL}
 // where the land goes on everywhere the ground is the same paper: tier under tier as seen from above, winding, never round the hub
 // and it has no round edge. over: how far what lies beyond the crease beside us has become the page that goes over our heads. book: how dark it is round our own book, where that lies on it alone. Near it nothing is pale then: a light strip with a round end was the head of a fish. And a few strips are teal and gold, and it winds in
 // another place: all in reds it was raw flesh, and one strip with a round end a tongue. It is bent there, so the way it faces comes from its corners (up_): taken piece by piece it broke the light on a pale hem in one straight line
 void cloth(){float end=1760.+130.*sin(q.x*5.+1.)+80.*sin(q.x*13.+2.)+45.*sin(q.x*47.);vec2 p=vec2(cos(q.x),sin(q.x))*q.y,u=vec2(dot(p,vec2(${LEAF.OUTW[0].toFixed(5)},${LEAF.OUTW[1].toFixed(5)}))+1200.,dot(p,vec2(${(-LEAF.OUTW[1]).toFixed(5)},${LEAF.OUTW[0].toFixed(5)})));
  float cut_=end-q.y;if(over>0.)cut_=mix(cut_,min(min(u.y+${LEAF.EDGE[0]}.+${LEAF.EDGE[1]}*u.x,1260.+.25*u.y-u.x),2560.-q.y),over);if(cut_<0.)discard;p+=vec2(31.*sin(p.y/71.+1.)+7.*sin(p.y/17.),37.*sin(p.x/83.+2.)+6.*sin(p.x/19.));
  // further from home they are larger, for whoever passes higher over them, and the line where the size changes winds as well. wide: the last plain, which is
  // seen whole from high above. There a few are eight times as large as the others
  vec2 e=p-vec2(${(Math.cos(PHI0)*R0).toFixed(2)},${(Math.sin(PHI0)*R0).toFixed(2)});float g_=mix(.6,1.15*smoothstep(15.,140.,length(e)),wide);float z_=log2(1.+length(e)/320.)+g_*(sin(p.x/143.+.4)+sin(p.y/171.+(book>0.?5.2:2.))+mix(.8333,1.,wide)*sin((p.x-p.y)/61.))+.5*wide,z0=-9.+9.*wide,z1=9.-6.*wide,sc=exp2(clamp(floor(z_),z0,z1)),zk=floor(z_+.5),cut=(1.-smoothstep(.7,1.8,abs(z_-zk)/max(fwidth(z_),1e-6)))*step(z0+.5,zk)*step(zk,z1+.5);p/=sc;float x=dot(p,vec2(.81,.59))/3.4,y=dot(p,vec2(-.59,.81))/19.+.05*cos(x*PI);
  // the tiers follow each other in long and short steps
  float wy=fwidth(y),m=floor(y*.99167),lo=m,hi;for(int i=0;i<3;i++){hi=.73*(lo+1.)+.45*floor((lo+1.)*.6180339887);if(hi<=y)lo+=1.;}lo=.73*lo+.45*floor(lo*.6180339887)<=y?lo:lo-1.;float a=.73*lo+.45*floor(lo*.6180339887);hi=.73*(lo+1.)+.45*floor((lo+1.)*.6180339887);float v=(y-a)/(hi-a),wv=wy/(hi-a);
  float r=h1(vec2(lo+.5,1.7));x+=r*40.;float w=max(fwidth(dot(p,vec2(.81,.59))/3.4),1e-5),h=h1(vec2(floor(x/7.+.3*sin(x/23.)),lo+3.7));
  vec3 g=book>0.?inks(h,smoothstep(170.,360.,length(e))):h<.34?CR:h<.60?BK*2.2:h<.86?OX*.62:CU*.40,c=mix(mix(g,BK*1.2,.8*strp(x,w)),vec3(.118,.045,.046),smoothstep(.35,2.,w)),light_=normalize(mix(key.xyz,sun,over>0.?.6:0.)),n=normalize((book>0.?normalize(up_)*(dot(up_,P)>0.?-1.:1.):facet(P))+mix(.6,.3,step(1e-4,book))*light_);
  // the paper is as thick in a large fold as in a small one
  float hw=.05*mix(1.,min(1.,1.6/sc),wide),hem=smoothstep(0.,wv,v)*(1.-smoothstep(hw,hw+wv,v))*(1.-smoothstep(.15,.6,wv));c=mix(mix(c,CU*.55,hem),BK,.8*cut);float ao=mix(.42,mix(.30+.65*(.5+.5*cos(x*PI)),1.,hem)*(1.-.72*smoothstep(.1,1.,v)),1.-smoothstep(.3,.9,max(w,wv)))*mix(1.1,1.25,show),k=0.;
  if(book>0.)ao*=mix(.85,1.6,smoothstep(0.,120.,abs(sin(q.x-${PHI0})*q.y)))*(1.-book*(1.-smoothstep(0.,9.,length(max(abs(vec2(cos(q.x-${PHI0})*q.y-1250.,sin(q.x-${PHI0})*q.y))-vec2(4.,3.),0.)))));
  // The page is like the one we lie on: the same stripes, and on it, askew, our own room without the floor, the armchair and the flower in the frame. It comes strip by strip. The folds that were pulled flat still show a little
  if(over>0.){vec2 f=(u-vec2(560.,-1850.))/1400.;f=vec2(f.x*.6967-f.y*.7174,(f.x*.7174+f.y*.6967)*1.6)+.5;float sx=f.x*27.25+.38,i=floor(sx);vec2 fx=dFdx(f),fy=dFdy(f),e_=f-vec2(.4965,.678);
   k=smoothstep(0.,.15,over*1.15-h1(vec2(i,9.3)))*step(foldT.y+60.*h1(vec2(i,4.1)),u.x);
   float on=smoothstep(-.02,.02,f.x)*(1.-smoothstep(.98,1.02,f.x))*smoothstep(.36,.46,f.y)*(1.-smoothstep(.88,.98,f.y))*(1.-smoothstep(.58,.60,f.x)*(1.-smoothstep(.60,.63,f.y)))*${WITH.rooms?1:0}.;if(abs(e_.x)<.029&&abs(e_.y)<.06)f.x-=e_.x+.029;
   vec3 pg=wallp(sx,fwidth(sx))*.30;if(on*k>0.){vec3 pic=textureGrad(prints,vec3(clamp(f,0.,1.),9.),fx,fy).rgb*vec3(1.59,1.76,2.03);float l_=dot(pic,vec3(.3,.6,.1));pg=mix(pg,mix(vec3(l_),pic,.8)/max(1.,l_/.46),on);}
   c=mix(c,mix(pg,CU*.75,1.-smoothstep(9.,9.+fwidth(cut_),cut_)),k);ao=mix(ao,(.56+.3*ao)*mix(.35,1.,smoothstep(40.,420.,u.x)),k);}
  o=vec4(fogged(litBy(light_,c,n,P,ao)*(1.-.4*k)-rim.rgb*rim.w*pow(1.-clamp(dot(n,normalize(-P)),0.,1.),3.)*ao*.45*k,P*(1.-.45*k)),1.);}
 void main(){if(mode.z>.5){cloth();return;}vec2 w=fwidth(q)*.8;o=vec4(fogged(irisFlat(irisCol(q.x,q.y,w.x*${(1/GP).toFixed(5)},w.y/(q.y*.0023971)),q.x,q.y,w.x*${(1/GP).toFixed(5)},max(w.y,w.x*q.y))*show,P),1.);}`);
 const disc=(a,b)=>{const D=grid(a,b);return mesh({attrs:[{data:D.uv,size:2}],idx:D.idx})};discM=disc(160,24);discF=disc(480,96); // F: as it goes over us. Its pieces are finest where we pass its hem, opposite the first one; with book along the fold our own book lies in, or they would lie across it like a bridge
 // aisles between the runs of books
 aisP=prog('aisle',`layout(location=0) in vec2 g;layout(location=1) in vec4 i0;uniform mat4 M;out vec3 P;out vec3 q;flat out float row;void main(){row=i0.z;float r=620.*pow(3.2258,g.y),w=(g.x-.5)*4.6*r/1250.;vec3 a=vec3(cos(i0.x),sin(i0.x),0.),b=vec3(-a.y,a.x,0.);q=vec3((g.x-.5)*4.6,r,i0.y);P=(M*vec4(a*r+b*w+vec3(0.,0.,-1.2),1.)).xyz;turnP(P);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 q;flat in float row;out vec4 o;${IRIS_GLSL}
 ${STOOD}
 void main(){if(mode.z>.5&&stood(row,q.y-1250.)<.5)discard;float y=q.y/1.15,w=fwidth(y),wl=fwidth(q.x);float ln=band(y,.0,.10,w);float h=mix(h1(vec2(floor(y),q.z*50.)),.5,smoothstep(.18,.5,w));float e=1.-smoothstep(2.12-.5*wl,2.12+.5*wl,abs(q.x));vec3 c=mix(mix(CR,OX,h*.8),BK,ln);c=mix(CU*.45,c,e);c=mix(c,CR*.42,smoothstep(.22,.8,wl))*(1.-.72*mode.z);vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,P)>0.)n=-n;o=vec4(fogged(lit(c,n,P,.8),P),1.);}`);
 const A=grid(1,60),ai=new Float32Array(GROUPS*4);for(let g=0;g<GROUPS;g++)ai.set([PHI0+g*GP+AISLE/R0,H(g+.3),(g>GROUPS/2?g-GROUPS:g)*ROWS,0],g*4);aisM=mesh({attrs:[{data:A.uv,size:2}],idx:A.idx,inst:{vecs:1,max:GROUPS,data:ai}});aisM.count=GROUPS;
 // stacks of paper round the rim: each is a pile of slabs, the upper ones slipped and turned. g.z counts slab faces 0..NS
 // i0 centre, seed | i1 half-size along x,y,z in its own frame, tone | i2 x axis | i3 y axis
 const NS=low?4:7,ZL=low?[0,.42,.80,.95,1]:[0,.30,.56,.78,.90,.955,.982,1];
 boxP=prog('box',`layout(location=0) in vec3 g;layout(location=1) in vec4 n;layout(location=2) in vec4 i0;layout(location=3) in vec4 i1;layout(location=4) in vec4 i2;layout(location=5) in vec4 i3;uniform mat4 M;out vec3 P;out vec3 N;out vec3 q;flat out vec4 f;flat out vec4 e;
 void main(){vec3 x=i2.xyz,y=i3.xyz,z=cross(x,y);float k=n.w,s=i0.w,hi=smoothstep(.35,1.,(k+1.)/${NS}.);vec4 h=vec4(h1(vec2(s*91.,k+.3)),h1(vec2(s*57.,k+4.1)),h1(vec2(s*33.,k+7.7)),h1(vec2(s*71.,k+2.9)))-.5;
  // the pile leans a little, its top sheets a lot more; no corner is quite square
  float a=h.x*(.03+.20*hi*hi),ca=cos(a),sa=sin(a);vec2 c=vec2(h1(vec2(g.x*3.+g.y,s*19.)),h1(vec2(g.y*3.-g.x,s*23.)))-.5,hs=i1.xy*(1.+.05*h.w)+c*vec2(3.,2.2)+h.yz*vec2(4.,2.5)*step(${NS-2}.5,k)*0.;
  vec2 l=g.xy*hs,w=mat2(ca,sa,-sa,ca)*l+h.yz*(vec2(3.,2.)+vec2(17.,8.)*hi*hi);
  float zz=(g.z*2.-1.)*i1.z-(c.x+.5)*2.2*g.z*g.z;P=(M*vec4(i0.xyz+x*w.x+y*w.y+z*zz,1.)).xyz;vec3 nn=vec3(mat2(ca,sa,-sa,ca)*n.xy,n.z);N=mat3(M)*(x*nn.x+y*nn.y+z*nn.z);
  q=vec3(l,(g.z*2.-1.)*i1.z);f=vec4(s,i1.w,k,abs(n.z));e=vec4(hs,h.w+.5,i1.z);sheetTurn(P,N);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 N;in vec3 q;flat in vec4 f;flat in vec4 e;out vec4 o;${SHEETS}
 float eg(float d,float h,float w){return 1.-smoothstep(h-w*.5,h+w*.5,d);}
 void main(){vec3 c;float ao=1.,h=h1(vec2(f.x*77.,3.)),h2=h1(vec2(f.x*41.,8.));
  if(f.w<.5){ // the cut sides: calm sheet lines, slabs of slightly different paper
   vec3 k=sheets(q.z+f.x*37.,fwidth(q.z));c=mix(BK*1.3,mix(CR*1.2,OX*.62,h1(vec2(f.z,f.x*13.))),.30+.45*k.y*k.z+.25*k.z);c=mix(c,CU*mix(.16,.30,f.y),k.x*(.08+.42*k.z*k.z))*.86;
   if(f.z>${NS-2}.5)c=mix(OX*.55,BK*1.6,step(.6,h));ao=mix(.30,1.,smoothstep(-1.,.75,q.z/e.w));}
  else{ // the top: a cloth cover with a ruled frame, or a sheet of the old wallpaper
   vec2 w=fwidth(q.xy),d=e.xy-abs(q.xy);float wd=max(w.x,w.y),m=min(d.x-w.x*0.,d.y);
   if(h<.46){float x=q.y/7.4+h2*3.;c=mix(mix(CU*.20,OX*.34,.25),mix(OX*.34,CR*.8,h2),strp(x,fwidth(x)));}
   else{c=h<.72?OX*.30:h<.86?CR*.85:BK*1.9;float tx=(q.x+q.y)*.17;c=mix(c,c*.60,strp(tx,fwidth(tx)));
    float r1=eg(abs(m-3.4),.40,wd)*(1.-smoothstep(.5,1.6,wd)),r2=eg(abs(m-4.9),.15,wd)*(1.-smoothstep(.2,.7,wd));
    float lz=(abs(q.x)*.62+abs(q.y))*.85-5.6,lo=eg(abs(lz),.38,wd)*(1.-smoothstep(.5,1.6,wd)),li=eg(lz+2.6,0.,wd);c=mix(c,CU*.21,max(max(r1,r2),max(lo,li*step(h2,.6)))*.85);}
   float ce=max(.55,.9*wd);c=mix(c,CU*mix(.34,.44,h2),eg(m,ce,wd)*clamp(1.4/wd,.25,1.)*mix(.45,1.,f.y));
   ao=mix(.55,1.,smoothstep(.0,5.,m));if(f.z<${NS-1}.-.5)ao*=.35;}
  float sm=smoothstep(4.,11.,length(P)/mode.y);c=mix(c,CR*.62,sm);ao=mix(ao,.6,sm);
  o=vec4(fogged(lit(c,normalize(N),P,ao),P),1.);}`);
 const bv=[],bn=[],bi=[];for(let k=0;k<NS;k++)for(const[ax,sg]of[[0,-1],[0,1],[1,-1],[1,1],[2,1],[2,-1]]){if(ax==2&&sg<0)continue;const b=bv.length/3,c=ax==2?[[-1,-1],[1,-1],[1,1],[-1,1]]:[[-1,0],[1,0],[1,1],[-1,1]];
  for(const[u,w]of c){if(ax==2)bv.push(u,w,ZL[k+1]);else if(ax==0)bv.push(sg,u,ZL[k+w]);else bv.push(u,sg,ZL[k+w]);bn.push(ax==0?sg:0,ax==1?sg:0,ax==2?1:0,k)}bi.push(b,b+1,b+2,b,b+2,b+3)}
 const NT=220,T=new Float32Array(NT*2*16);for(let k=0;k<2;k++)for(let i=0;i<NT;i++){const a=(i+.5*k+(H(i*2.3+k*50)-.5)*.16)/NT*TAU,x=[Math.cos(a),Math.sin(a),0],y=[-x[1],x[0],0],v=H(i*1.7+k*31),r=(k?2205:2075)+(H(i*3.1+k*9)-.5)*16,h=k?44+16*v:22+34*Math.pow(v,.8)+(i%9==4?6:0);
  T.set([x[0]*r,x[1]*r,k?-30:-15+h*.2,H(i+k*300),k?62:56+(H(i*5.7)-.5)*8,k?16.4:13.6+2.2*H(i*4.3),h,k?.2:.75,...x,0,...y,0],(k*NT+i)*16)}
 boxM=mesh({attrs:[{data:new Float32Array(bv),size:3},{data:new Float32Array(bn),size:4}],idx:new Uint16Array(bi),inst:{vecs:4,max:NT*2,data:T}});boxM.half=NT;
 // the hub: the binding every spindle runs into
 shaftP=prog('shaft',`layout(location=0) in vec2 g;uniform mat4 M;out vec3 P;out vec3 q;void main(){float a=g.x*TAU,r=mix(626.,380.,g.y)*step(g.y,.97);P=(M*vec4(cos(a)*r,sin(a)*r,14.-g.y*g.y*1700.,1.)).xyz;q=vec3(a,g.y*1700.*g.y,g.y);turnP(P);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 q;out vec4 o;${SHEETS}void main(){vec3 k=sheets(q.y,fwidth(q.y));float x=q.x/TAU*184.;vec3 c=mix(BK,OX*.8,strp(x,fwidth(x)));c=mix(c,CU*.35,k.x*.16);o=vec4(fogged(c*exp(-clamp(q.z,0.,1.)*6.)*(.25+key.w*.7),P),1.);}`);
 const Sg=grid(120,10);shaftM=mesh({attrs:[{data:Sg.uv,size:2}],idx:Sg.idx})
 // the binding itself, seen from between the pages: folded gatherings of paper, sewn round raised twisted cords. i0 row angle, centre radius, half length, seed
 axP=prog('axle',`layout(location=0) in vec2 g;layout(location=1) in vec4 i0;uniform mat4 M;out vec3 P;out vec3 N;out vec3 T;out vec2 q;flat out vec4 f;flat out vec3 Ax;flat out float row;out float along;
 void main(){vec3 a=vec3(cos(i0.x),sin(i0.x),0.),b=vec3(-a.y,a.x,0.);float A=g.x*TAU,dr=(g.y*2.-1.)*70.,sc=i0.y/1250.,fo=abs(fract(g.x*40.)-.5)*2.;vec3 e=vec3(0.,0.,cos(A))+b*sin(A);
  P=(M*vec4(a*(i0.y+dr)+e*(1.105-.018*fo*fo)*sc+vec3(0.,0.,i0.z),1.)).xyz;N=mat3(M)*e;T=mat3(M)*(vec3(0.,0.,-sin(A))+b*cos(A));Ax=mat3(M)*a;q=vec2(g.x*40.,dr/i0.y);float c=log(i0.y/${R0}.)*${LNQ};row=floor(i0.w/8.)-1000.;along=i0.y+dr-1250.;f=vec4(fract(c),floor(c),i0.w-8.*(row+1000.),sc);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 N;in vec3 T;in vec2 q;flat in vec4 f;flat in vec3 Ax;flat in float row;in float along;out vec4 o;
 ${STOOD}
 float eg(float d,float h,float w){return 1.-smoothstep(h-w*.5,h+w*.5,d);}
 float cap(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
 void main(){if(mode.z>.5&&(dot(N,P)>0.||stood(row,1250.*exp((floor(log(max(along+1250.,1.)/1250.)*${LNQ}+.5))/${LNQ})-1250.)<.5))discard;float s=f.x+(q.y-q.y*q.y*.5+q.y*q.y*q.y*.3333)*${LNQ},wy=max(fwidth(s)*3.,1e-5),wx=max(fwidth(q.x),1e-5),wu=max(wy,wx*.1760);
  if(wx>.42){o=vec4(fogged(lit(mix(mix(OX*.40,BK,.35),BK,smoothstep(.96,1.04,abs(s-floor(s+.5))*3.)*.6),normalize(N),P,.7),P),1.);return;}
  float bk=floor(s+.5),y=(s-bk)*3.,id=mod(floor(q.x),40.),u=fract(q.x)*2.-1.,hb=f.y+bk+f.z*9.7,h=h1(vec2(id*1.31+.5,hb)),h2=fract(h*41.7);
  vec3 n0=normalize(N),t=normalize(T);float up=sign(dot(key.xyz,Ax)+1e-4);
  // one gathering: a rounded fold, the edges of its inner sheets showing toward the gaps
  float hw=.90-.05*h2,uu=clamp(u/hw,-1.,1.),z=sqrt(max(0.,1.-uu*uu)),in_=eg(abs(u),hw,wx*2.);
  float sq=asin(uu)*.6366*(6.2+1.6*h2)+.5,ws=wx*2./hw/max(z,.2)*.6366*7.,sl=band(sq,.0,.24,ws)*mix(.45,1.,smoothstep(.9,2.6,abs(sq-.5)));
  float sh=h1(vec2(floor(sq)+id*7.,hb+3.));
  vec3 c=h<.36?mix(OX*.50,CR*1.35,h2):h<.70?mix(CU*.22,OX*.45,.30+.3*h2):h<.88?CR*.95:CU*mix(.24,.31,h2);
  c*=.74+.52*sh;c=mix(c,BK*1.2,sl*.78);vec3 n=normalize(n0*(z+.22)+t*uu*.95);float ao=mix(.16,1.,smoothstep(.0,.75,z))*in_;c=mix(BK*.7,c,in_);
  // head and tail of the book, and the bare rod between two books
  float ye=1.+.022*(h2-.5),bo=eg(abs(y),ye,wy);
  // between two books the rod is wound tight with thread, turn against turn, a dull linen band now and then
  float wd=y*17.+q.x*.025+.5*f.z,ww=wy*17.+wx*.025,wi=floor(wd),wf=fract(wd)*2.-1.,wz=sqrt(max(0.,1.-wf*wf)),wn=1.-smoothstep(.22,.6,ww),h4=h1(vec2(wi*.37+2.,f.y+bk+f.z)),h5=h1(vec2(floor(wi/5.),f.y+bk*3.+f.z));
  vec3 rc=mix(CR*1.05,OX*.62,.25+.75*h4);rc=mix(rc,mix(CU*.21,OX*.4,.3+.3*h4),step(.72,h5));rc=mix(rc,BK*1.8,step(h5,.22));rc*=1.-.38*band(q.x*2.2+wf*.45+h4*7.,.0,.34,wx*2.2+ww*.9)*wn;
  rc=mix(rc,BK*.6,band(wd,.86,1.,ww)*.9);vec3 rn=normalize(n0*(wz+.35)+Ax*wf*.85*wn);
  // three cords to a book
  float cy=y-.62*clamp(floor(y/.62+.5),-1.,1.),cr=.078,ci=eg(abs(cy),cr,wy)*bo,cz=sqrt(max(0.,1.-cy*cy/(cr*cr)));
  float sd=-cy*up,cs=smoothstep(cr+.20,cr+.02,sd)*step(0.,sd)+.55*smoothstep(cr+.05,cr,abs(cy));ao*=1.-.80*cs*(1.-ci);
  float st=q.x*1.75+cy*7.5,wt=wx*1.75+wy*7.5,sf=fract(st)*2.-1.,sg=band(st,.0,.17,wt),fz=1.-smoothstep(.4,1.1,wt);
  vec3 cc=mix(mix(OX*.70,CU*.30,.42),CR*1.2,.35*h1(vec2(mod(floor(st),70.),bk)));cc=mix(cc,cc*.55,band(st*4.,.0,.3,wt*4.)*.7);cc=mix(cc,BK,sg*.9);
  vec3 cn=normalize(n0*(cz+.25)+Ax*cy/cr*.95+(t*.6-Ax*.45)*sf*.55*fz);
  c=mix(c,cc,ci);n=normalize(mix(n,cn,ci));ao=mix(ao,mix(.25,1.,cz),ci);
  // linen: one stitch over the cord at every gathering, now and then a long one between two cords, a chain of short ones at head and tail
  vec2 p=vec2(u*.088,cy);float sn=(h2-.5)*.052+.012,l1=cr+.040+.045*h2,l2=cr+.036+.05*fract(h2*7.3);vec2 a1=vec2(-sn,-l1),b1=vec2(sn,l2);
  float hw1=.0078,dc=cap(p,a1,b1),dh=min(length(p-a1),length(p-b1)),ds=cap(p+vec2(.012,.016*up),a1,b1);
  float ya=abs(y)-.31;float lg=step(.60,h1(vec2(id+.7,hb+sign(y))));vec2 p2=vec2(u*.088+.03*(h2-.5),ya+.03*(h-.5));float hl=.055+.06*h2;vec2 a2=vec2(-.007,-hl),b2=vec2(.009,hl);
  if(lg>.5){dc=min(dc,cap(p2,a2,b2));dh=min(dh,min(length(p2-a2),length(p2-b2)));ds=min(ds,cap(p2+vec2(.011,.012*up),a2,b2));}
  float uk=fract(q.x+.5)*2.-1.,hk=h1(vec2(floor(q.x+.5),hb+5.));vec2 p3=vec2(uk*.088,(abs(y)-.905)*sign(y));vec2 a3=vec2(-.070,-.018-.012*hk),b3=vec2(.070,.020+.010*hk);
  dc=min(dc,cap(p3,a3,b3));dh=min(dh,min(length(p3-a3),length(p3-b3)));ds=min(ds,cap(p3+vec2(.004,.014*up),a3,b3));
  float fd=1.-smoothstep(.007,.016,wu),th=eg(dc,hw1,wu)*bo*mix(.35,1.,fd);
  ao*=1.-.75*eg(ds,.013,wu+.012)*bo*fd*(1.-th);c=mix(c,BK*.5,eg(dh,.0185,wu)*bo*fd*(1.-ci));
  float tw=band((p.x+p.y*1.3)*62.,.0,.3,wu*100.);vec3 tc=CU*(.50+.22*h2)*(1.-.35*tw)*mix(.62,1.,sqrt(max(0.,1.-dc*dc/(hw1*hw1*1.1))));
  c=mix(c,tc,th);ao=mix(ao,1.,th);n=normalize(mix(n,n0,th*.8));
  // outside the book
  float be=abs(y)-ye;c=mix(rc,c,bo);ao=mix(mix(.14,.85,smoothstep(.0,.26,be))*mix(1.,mix(.35,1.,wz),wn),ao,bo);n=normalize(mix(rn,n,bo));float cut=eg(abs(be+.012),.010,wy)*in_*(1.-smoothstep(.006,.02,wy));c=mix(c,CU*.34,cut*bo);
  float far=smoothstep(.20,.42,wx);c=mix(c,mix(OX*.40,BK,.35),far);n=normalize(mix(n,n0,far));ao=mix(ao,.7,far);
  o=vec4(fogged(lit(c,n,P,clamp(ao,.05,1.)),P),1.);}`);
 const X=grid(low?80:160,1);axM=mesh({attrs:[{data:X.uv,size:2}],idx:X.idx,inst:{vecs:1,max:24}})}
