// ---------- pages: single bendable sheets, whole books, and the prints on them
const NL=13;let prints,pageP,bookP,pageM,rollM,book0,book1;
const ROLLW=.40;                                              // how much of a sheet's width is in the roll
const PAGE_FS=`in vec3 P;in vec3 N;in vec3 q;flat in vec4 f3;flat in vec4 f4;out vec4 o;uniform sampler2DArray prints;uniform float gut;
void main(){if(f4.w>0.&&h1(gl_FragCoord.xy*.71)<f4.w)discard;
 vec3 n=normalize(N),v=normalize(-P);float s=dot(n,v);bool fr=s>0.;if(!fr)n=-n;float L=fr?f3.x:f3.y;vec2 uv=fr?q.xy:vec2(1.-q.x,q.y);
 vec3 c;if(L<-1.5){float x=uv.x*2.7+.22,w_=fwidth(x);c=mix(mix(L<-2.5?CR:OX,BK*1.3,strp(x,w_)*.87),CU*.75,.48*band(x,.477,.51,w_));}
 else if(L<-.5){float x=uv.x*7.;c=wallp(x,fwidth(x))*(1.-.78*mode.w);}else{c=texture(prints,vec3(uv,L)).rgb;c=mix(c,inked(c,.34),mode.w);}
 vec2 e=min(q.xy,1.-q.xy)*vec2(3.2,2.),w=fwidth(q.xy)*vec2(3.2,2.);w=max(w,vec2(1e-4));
 float ed=1.-min(smoothstep(.006+w.x*.4,.012+w.x*1.2,e.x),smoothstep(.006+w.y*.4,.012+w.y*1.2,e.y));ed*=clamp(.030/max(w.x,w.y),.22,1.);
 float nr=smoothstep(.0045,.0016,max(w.x,w.y));if(nr>0.&&L>-.5){vec2 h=mat2(.8,.6,-.6,.8)*q.xy*vec2(3.2,2.)/.0095;float lm=dot(c,vec3(.4,.4,.2)),r=.18+.52*sqrt(clamp(lm*1.3,0.,1.)),d=length(fract(h)-.5);c=mix(c,mix(c*.62,c*1.28+.012,smoothstep(r+.09,r-.09,d)),nr*.42);c*=1.+nr*(h1(floor(q.xy*vec2(1100.,700.)))-.5)*.10;}
 float ao=f3.w*mix(1.,mix(.22,1.,smoothstep(0.,.32,q.x)),gut);
 if(f4.w<0.){float a_=max(0.,-f4.y),z=q.x*cos(a_)-(q.y-.5)*.625*sin(a_)+(f4.w<-4.?f4.w+8.:f4.w);ao*=1.-.72*smoothstep(-.34,.02,z)*smoothstep(.62,.10,z);} // the shadow a turning page throws on the one it uncovers
 vec3 k=lit(c,n,P,ao)+c*f3.z*mix(.35,1.,ao)*(1.-.55*mode.w);k=mix(k,(CU*.46*key.w+rim.rgb*.2+.03)*mix(.35,1.,f3.w)+CU*f3.z*.25,ed*f4.z);
 o=vec4(fogged(k,P),1.);}`;
function pagesInit(){
 // print -1: the wallpaper, -2 and -3: the dark cloth of the land
 // one sheet: i0 spine-edge midpoint, bend | i1 X axis, width | i2 Y axis, height | i3 front print, back print, glow, shade | i4 curl at the free edge, flutter seed (or minus the slant of the shadow), edge light, dissolve (or minus the shadow's edge)
 // curl over 5: the sheet rolls back over itself instead. bend is the whole angle, curl-10 where the roll begins, seed the slant of its crease: with one the sheet comes up by a corner
 pageP=prog('page',`layout(location=0) in vec2 g;layout(location=1) in vec4 i0;layout(location=2) in vec4 i1;layout(location=3) in vec4 i2;layout(location=4) in vec4 i3;layout(location=5) in vec4 i4;
 out vec3 P;out vec3 N;out vec3 q;flat out vec4 f3;flat out vec4 f4;uniform float mir;
 vec2 rollAt(float s,float s0,float F){float w=${ROLLW},r=w/F,u=clamp(s-s0,0.,w),t=u/r;return vec2(min(s,s0),0.)+r*vec2(sin(t),1.-cos(t))+max(s-s0-w,0.)*vec2(cos(F),sin(F));}
 void main(){vec3 X=i1.xyz,Y=i2.xyz,Z=cross(X,Y)*mir;float th=0.;vec2 a=vec2(0.);float ds=g.x/8.;for(int j=0;j<8;j++){float s=(float(j)+.5)*ds;th=i0.w*s+i4.x*s*s*s*(1.+(g.y-.5)*.5);a+=vec2(cos(th),sin(th))*ds;}
  th=i0.w*g.x+i4.x*g.x*g.x*g.x;float fl=sin(g.x*7.+i4.y*6.+res.w*5.)*.012*fract(max(0.,i4.y))*g.x;
  float y=(g.y-.5)*i2.w;
  if(i4.x>5.){
   // L: across the crease. k, s: where the spine edge and this point are along it
   float s0=i4.x-10.+(g.y-.5)*.10,ca=cos(i4.y),sa=sin(i4.y),k=-sa*y/i1.w,s=g.x*ca+k;vec3 L=X*ca-Y*sa;a=rollAt(s,s0,i0.w)-rollAt(k,s0,i0.w);
   P=i0.xyz+X*g.x*i1.w+Y*y+(L*(a.x-s+k)+Z*a.y)*i1.w;th=i0.w*clamp((s-s0)/${ROLLW},0.,1.);N=Z*cos(th)-L*sin(th);}
  else{P=i0.xyz+(X*a.x+Z*(a.y+fl))*i1.w+Y*y;N=Z*cos(th)-X*sin(th);}q=vec3(g,0.);f3=i3;f4=i4;gl_Position=PV*vec4(P,1.);}`,PAGE_FS);
 // a whole book in one instance: vertex (s, t, page). i0 centre in home-relative iris space, scale | i1 row angle, phase, turn direction, seed | i2 opening at the top, glow, dissolve, -
 bookP=prog('book',`layout(location=0) in vec3 g;layout(location=1) in vec4 i0;layout(location=2) in vec4 i1;layout(location=3) in vec4 i2;uniform mat4 M;uniform vec4 turn;
 out vec3 P;out vec3 N;out vec3 q;flat out vec4 f3;flat out vec4 f4;const float NPg=40.;
 float wr(float x){return x-TAU*floor(x/TAU+.5);}
 void main(){vec3 a=vec3(cos(i1.x),sin(i1.x),0.),b=vec3(-a.y,a.x,0.);mat3 R=mat3(M);vec3 C=(M*vec4(i0.xyz,1.)).xyz,Aw=R*a,Bw=R*b,Nw=R*vec3(0.,0.,1.);float sc=i0.w;
  float x=wr(TAU*(g.z+i1.y+i1.z*turn.x)/NPg),k=abs(x)/PI,A=sign(x)*PI*pow(k,i2.x);
  // pages part around the viewer
  vec3 e=-C/sc;float cb=dot(e,Bw),cn=dot(e,Nw),ca=dot(e,Aw),rc=length(vec2(cb,cn)),I=smoothstep(6.2,4.4,rc)*smoothstep(2.6,1.2,abs(ca))*smoothstep(.2,1.2,rc),tc=atan(cb,cn),d=wr(A-tc),ad=abs(d);
  ad=min(PI,ad+turn.y*I*(1.-exp(-ad/.28))*(1.-ad/PI));A=mix(A,tc+(d<0.?-ad:ad),step(.001,I));
  float bend=-i1.z*turn.z+.25*sin(g.z*2.4+i1.w*40.)*.4,th=bend*g.x;vec3 er=Nw*cos(A)+Bw*sin(A),et=-Nw*sin(A)+Bw*cos(A);
  float s=g.x*3.2,bb=abs(bend)<1e-3?1e-3:bend;P=C+sc*(er*(1.1+3.2*sin(th)/bb)+et*3.2*(1.-cos(th))/bb+Aw*(g.y-.5)*2.);
  N=et*cos(th)-er*sin(th);q=g;q.z=0.;float h=h1(vec2(g.z,i1.w*91.));float pl=floor(h*11.99),pb=floor(fract(h*37.)*11.99);pl=pl==6.?9.:pl;pb=pb==6.?1.:pb;f3=vec4(pl,pb,i2.y*(.35+.65*fract(h*17.)),.9);f4=vec4(0.,0.,1.,i2.z);if(mode.z>0.&&i2.z>0.)f4.w=h1(vec2(g.z*.37,i1.w*53.))<i2.z?2.:0.; // where the land goes on everywhere they go a page at a time, never as a grain of dots
  gl_Position=PV*vec4(P,1.);}`,PAGE_FS);
 const G=grid(14,1);pageM=mesh({attrs:[{data:G.uv,size:2}],idx:G.idx,inst:{vecs:5,max:6000}});const Q=grid(56,24);rollM=mesh({attrs:[{data:Q.uv,size:2}],idx:Q.idx,inst:{vecs:5,max:2}});
 const bk=seg=>{const g=grid(seg,1),nv=g.uv.length/2,v=new Float32Array(nv*NP*3),ix=new Uint32Array(g.idx.length*NP);for(let k=0;k<NP;k++){for(let i=0;i<nv;i++){v[(k*nv+i)*3]=g.uv[i*2];v[(k*nv+i)*3+1]=g.uv[i*2+1];v[(k*nv+i)*3+2]=k}for(let i=0;i<g.idx.length;i++)ix[k*g.idx.length+i]=g.idx[i]+k*nv}return mesh({attrs:[{data:v,size:3}],idx:ix,inst:{vecs:3,max:2600}})};
 book0=bk(10);book1=bk(2)}
// push one sheet. All positions camera-relative
const PG=(o,X,w,Y,h,bend,front,back,glow=0,shade=1,curl=0,seed=0,edge=1,dis=0,m=pageM)=>{if(m.n>=m.max)return;const d=m.data,k=m.n++*20;
 d[k]=o[0];d[k+1]=o[1];d[k+2]=o[2];d[k+3]=bend;d[k+4]=X[0];d[k+5]=X[1];d[k+6]=X[2];d[k+7]=w;d[k+8]=Y[0];d[k+9]=Y[1];d[k+10]=Y[2];d[k+11]=h;d[k+12]=front;d[k+13]=back;d[k+14]=glow;d[k+15]=shade;d[k+16]=curl;d[k+17]=seed;d[k+18]=edge;d[k+19]=dis};
// ---------- prints: the rooms, drawn once from the viewer's seat into a texture array
const P0F=[0,-Math.sin(ROOM_PITCH),-Math.cos(ROOM_PITCH)],P0U=[0,Math.cos(ROOM_PITCH),-Math.sin(ROOM_PITCH)];
const ROOM8={flat:0,stripe:9,paper:.42,body:1,clock:34,lamp:1,day:0,turn:1,sway:0,blink:0,chair:0}; // the room at the instant it becomes a page
// Six neighbouring instants around layer 0. The eye travels across the actual room,
// the book is at a different angle and the clock moves. These are physical prints,
// available even when we seek backwards, with no feedback from the previous frame.
const SHOTS=[1,2,3,0,5,10,11];
const PRINTS=[{}, {}, {}, {}, {chair:1,variant:{body:false}}, {},
 {blank:true},{stage:1},{stage:2,lamp:0,variant:{body:false}},{variant:{body:false}},
 {}, {}, {chair:1}];
SHOTS.forEach((layer,j)=>{
 const u=(j-3)/3;
 PRINTS[layer]={eye:[.56*u,.06*u,.08*u],turn:1-Math.abs(u)*.92,clock:31+j,sway:u*.04,stripe:9+u*.66};
});
function printsInit(low){gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);const w=low?768:1536,h=low?480:960,L=Math.floor(Math.log2(w))+1;prints=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,prints);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,L,gl.RGBA8,w,h,NL);
 gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D_ARRAY,x.TEXTURE_MAX_ANISOTROPY_EXT,low?2:8);
 const ms=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer(),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,ms);
 gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);
 gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
 const q=qLook(P0F,P0U),M=m4(),SOLID=prog('paper',`void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,.999,1.);}`,`out vec4 o;uniform float k;void main(){vec2 u=gl_FragCoord.xy/vec2(${w}.,${h}.);float x=u.x*7.;vec3 a=mix(CU*.52,CU*.44,h1(floor(gl_FragCoord.xy*.5))*.5);vec3 b=wallp(x+.3,fwidth(x))*.62;float vg=.72+.28*smoothstep(0.,.5,min(u.x,1.-u.x)+min(u.y,1.-u.y));o=vec4(mix(a,b,k)*vg,1.);}`);
 for(let i=0;i<NL;i++){const S=PRINTS[i];gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.viewport(0,0,w,h);roomLight(0);mPV(frame.PV,q,.69,1.6,.05,40);frame.res.set([w,h,1.6,0]);frame.push();gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  if(S.blank||S.stage==1){gl.disable(gl.DEPTH_TEST);SOLID.use().f('k',S.stage?1:0);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)}
  else{const eye=S.eye?add(ROOM_EYE,S.eye):ROOM_EYE;
   mBasis(M,[1,0,0],[0,1,0],[0,0,1],mul(eye,-1));room.draw({...ROOM8,M,...S})}
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,f);gl.framebufferTextureLayer(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,prints,0,i);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(ms);gl.deleteFramebuffer(f);gl.deleteRenderbuffer(c);gl.deleteRenderbuffer(d);gl.bindTexture(gl.TEXTURE_2D_ARRAY,prints);gl.generateMipmap(gl.TEXTURE_2D_ARRAY)}
// ordinary light for the ordinary room; pr = how printed it already looks
function roomLight(pr,k=1){frame.fog.set([.03,.006,.01,0]);frame.key.set([-.3,.6,.74,0]);frame.keyC.set([1,.86,.66,.2]);frame.amb.set([.5*k,.42*k,.4*k,pr]);frame.rim.set([.3,.05,.06,0]);frame.lamp.set([0,0,0,0]);frame.lampC.set([1,.7,.36,3]);frame.mode.set([1,0,0,0])}
