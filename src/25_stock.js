// The same cover stock in three forms. A loose curved leaf, a solid backing,
// or one span of a much longer pleat. Only the book and paper have an image.
const STOCK=(()=>{
const RAT=3.2;
const one=lod=>{
 const S=solid(),nx=[32,16,8,6][lod],ny=[24,16,10,6][lod];
 // Parameter grid with a return surface and cut edges. The connected spans
 // have no end caps between neighbours.
 function face(w,h,pt,n){
  const base=S.p.length/3;
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   S.p.push(...pt(i/w,j/h));S.n.push(...n);
   if(i&&j){const b=base+j*(w+1)+i;S.ix.push(b-w-2,b-w-1,b,b-w-2,b,b-1)}
  }
 }
 for(const s of [-1,1]){
  face(nx,ny,(u,v)=>[u-.5,2*v-1,s],[0,0,s]);
  face(nx,1,(u,v)=>[u-.5,s,2*v-1],[0,s,0]);
  face(1,ny,(u,v)=>[.5*s,2*v-1,2*u-1],[s,0,0]);
 }
 return S
};
const VS=`layout(location=0) in vec3 g;layout(location=1) in vec3 n;
layout(location=2) in vec4 i0;layout(location=3) in vec4 i1;
layout(location=4) in vec4 i2;layout(location=5) in vec4 i3;
uniform vec3 eye,off;uniform vec4 mv;uniform mat4 M;
flat out float tile;out vec3 P,X;out vec2 uv;out float pocket;flat out vec4 data_;
void main(){
 float t=.5+.5*g.y,u=g.x+.5,k=i0.w;
 vec3 c=i0.xyz+off;
 tile=0.;pocket=1.;data_=vec4(k,i2.w,i3.w,abs(n.z));
 if(k>=16.){
  // Running coordinate along a single sheet. The embossing travels continuously
  // over the joins. A wave of pressure raises the rim and tips it toward the eye.
  float phase=i1.w+u,pitch=i3.z,h=mix(i3.x,i3.y,u);
  vec3 top=mix(i0.xyz,i1.xyz,u)+off;
  vec2 z=normalize(mix(i2.xy,i2.zw,u));
  vec3 out_=vec3(z.x,0.,z.y);
  float drop=(1.-t)*h/pitch;
  vec3 axis=top-vec3(0.,drop*pitch,0.);
  float dist=length(axis-eye)/pitch;
  float near_=1.-smoothstep(1.,15.,dist);
  // A sweep across the field, followed by a common turn. At full
  // extension each rim points where this viewer is, even on a bank.
  vec3 dir=(eye-axis)/max(length(eye-axis),.001);
  float lead=clamp(.6*(1.-smoothstep(6.,42.,dist))+.20-.20*dir.x,0.,1.);
  float notice=smoothstep(.02+.55*lead,.38+.60*lead,mv.y);
  notice*=mv.z;
  float ripple=sin(phase*.47+top.z*.018+drop*.5+.16*mv.x*i3.w);
  float a=TAU*(phase*.5+.09*ripple-.125*mv.x*i3.w);
  float crest=.5+.5*cos(a);
  float fold=(crest*crest-.24)*(.58+.34*notice);

  float slope=mv.z*(-1.05*near_+.29*ripple);
  float pressure=exp(-drop*.52);
  float depth=fold+pressure*(.36+slope)+.08*g.z;
  float lift=pressure*(.32*ripple-.38*near_*mv.z);
  float set=notice*pressure;
  X=axis+pitch*(out_*depth+vec3(0.,lift+set*.83,0.)+dir*set*1.85);
  uv=vec2(phase-.25*mv.x*i3.w,drop);
  pocket=.32+.68*crest;
  data_=vec4(k-16.,notice,0.,abs(n.z));
  tile=max(i3.x,i3.y)>40.*pitch?-1.:-2.-max(0.,floor(log2(pitch)*3.2)); // -1: a tall sheet. Below that: which ridge this is
  if(abs(n.x)>.5)X=top; // no internal end faces
 }else if(k>=8.){
  X=(M*vec4(c+i1.xyz*g.x+i2.xyz*g.y+i3.xyz*g.z,1.)).xyz;
  vec3 q=g*vec3(length(i1.xyz),length(i2.xyz),length(i3.xyz))+vec3(0.,0.,i3.w);
  uv=(abs(n.x)>.5?q.zy:abs(n.y)>.5?q.xz:q.xy)/i1.w;
  data_=vec4(k-8.,0.,0.,1.);
 }else{
  // Loose leaves and the interleaved roll. Pressure propagates up from the
  // base, curling the free edge over the adjoining print.
  // The integer part identifies the strip in the wall. The fraction
  // measures how far the loose sheet still has to fold into its place.
  tile=k>=6.?i2.w:0.;
  float id=floor(tile)-100.;
  if(tile>0.)data_.y=mod(id,48.)-23.+floor(id/48.);
  float v=g.x,grain=sin(data_.y*2.1)*(tile>0.?2.*fract(tile):1.);
  float a=TAU*(v+.15*grain+.105*t);
  float curl=i1.w*t*t;
  float z=.10*cos(a)+.055*sin(4.*t+grain)+curl;
  float x=v+.045*grain*sin(PI*t)-.08*curl;
  float y=g.y-.24*abs(curl)*t+.036*sin(a)*t;
  X=c+i1.xyz*x+i2.xyz*y+i3.xyz*(z+g.z*.036);
  X=(M*vec4(X,1.)).xyz;
  uv=vec2(u,t);
  pocket=.68+.32*cos(a);
  if(mv.w>0.){
   vec3 U=mat3(M)*i2.xyz,S=normalize(mat3(M)*i1.xyz),C=(M*vec4(c,1.)).xyz,d=eye-C;
   d-=U*clamp(dot(d,U)/dot(U,U),-1.,1.);
   float s=dot(d,S),r=mv.w*mv.w-dot(d,d)+s*s;
   if(r>s*s)X+=S*(s>0.?-1.:1.)*(sqrt(r)-abs(s));
  }
  data_.x=8.+(tile>0.?k-6.:k);
 }
 P=X-eye;turnP(P);gl_Position=PV*vec4(P,1.);
}`;
const FS=`flat in float tile;in vec3 P,X;in vec2 uv;in float pocket;flat in vec4 data_;
out vec4 o;uniform sampler2D shade;uniform sampler2DArray prints;
uniform mat4 LPV;uniform vec3 LE;uniform vec4 st;
const vec3 SL=vec3(-.5503,.5503,.6289);
float open(vec3 w,vec3 n){
 vec4 s=LPV*vec4(w+n*(.6+max(0.,-w.z-300.)*.003)-LE,1.);
 vec3 q=s.xyz/s.w*.5+.5;
 if(s.w<=0.||any(greaterThan(abs(q.xy-.5),vec2(.499))))return 1.;
 float k=0.;for(int i=0;i<4;i++)k+=step(q.z-.0002,textureLod(shade,q.xy+(vec2(float(i&1),float(i>>1))-.5)*.0004,0.).r);
 return k*.25;
}
// The order reverses at the two limits, so there is no wrap jump.
float turnBack(float k){return abs(mod(k+3.,12.)-6.);}
float seat(float k){const int views[7]=int[7](${SHOTS.join(',')});return float(views[int(turnBack(k)+.5)]);}
// Printed large, the room's framed flower would be an eye: the frame hangs empty. f: a point of the picture, seen from seat k
vec2 noEye(vec2 f,float k){vec2 e=f-vec2(.543,.687)+turnBack(k)*vec2(.0155,.0029);if(abs(e.x)<.029&&abs(e.y)<.06)f.x-=e.x+.029;return f;}
// Ink on paper. The lamp in it gives no light: a few lit ones on dark hills are a village at night
vec3 ink(vec3 pic){float l=dot(pic,vec3(.3,.6,.1));return mix(vec3(l),pic,.80)/max(1.,l/.46);}
void main(){
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,P)>0.)n=-n;
 bool leaf=data_.x>=8.;float K=mod(data_.x,8.);
 vec2 p=leaf?uv*vec2(2.7,3.2):uv;
 // As a bank turns over, the striped underside comes into view along the lip.
 float reveal=leaf?0.:data_.y*(1.-smoothstep(.18,1.9,p.y));
 float edge=leaf?min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)):abs(p.y);
 float x=p.x+.22+.04*sin(p.y*3.1);
 float stripe=strp(x,fwidth(x)),pin=band(x,.477,.51,fwidth(x));
 float hem=1.-smoothstep(.015,.045+fwidth(edge),edge);
 float binding=band(p.y*.33,.06,.085,fwidth(p.y)*.33);
 vec3 ground=K<.5?OX:K<1.5?CU*.88:K<2.5?CR:K<3.5?TE*.74:K<4.5?GO*.75:BK;
 if(!leaf&&K>=4.)ground=mix(OX,CU*.59,.5+.5*cos(p.x*.51+p.y*.16));
 vec3 c=mix(ground,K==1.?OX:BK*1.3,stripe*.87);
 c=mix(c,CU*.75,.48*pin+.32*binding);
 c=mix(c,mix(CU*.81,OX,stripe),reveal*.76);
 float ao=.26+.74*pocket,film_=data_.z;
 if(leaf&&data_.z>0.){
  // A room can run over a bent leaf or be cropped by a narrow folded one.
  vec2 film=uv,wide=vec2(0.);float one=0.,row=0.;
  if(tile>0.){
   // Four adjacent strips span one room. Each side of a seam has its own eye.
   float col=mod(floor(tile)-100.,48.)-21.;
   row=floor((tile-100.)/48.);
   vec2 strip=vec2((mod(col+2.,4.)+uv.x)*.25,(mod(row,2.)+uv.y)*.5);
   film=mix(strip,uv,2.*fract(tile));
   // From outside the wall is a single picture of our room. The small ones go out first, from the ends of the wall toward the place that was ours.
   // paper.y, z: column and course of its middle; w: columns to its width
   wide=(vec2(col+.5*mod(row,2.)+uv.x,(row+uv.y)*1.6)-vec2(paper.y,paper.z*1.6))/max(paper.w,1.);
   wide=vec2(wide.x*cos(from.w)-wide.y*sin(from.w),(wide.x*sin(from.w)+wide.y*cos(from.w))*1.6)+vec2(.5);
   if(paper.x>0.&&fract(tile)==0.){
    float due=.95*(1.-clamp(length(vec2(col,1.6*(row-2.)))/22.,0.,1.))+.12*h1(vec2(col,row));
    float gone=smoothstep(due,due+.12,paper.x);film_*=1.-gone;if(K==1.)c*=1.-.6*gone;
    one=.85*smoothstep(due+.12,due+.24,paper.x)*smoothstep(.36,.46,wide.y)*(1.-smoothstep(.88,.98,wide.y))*smoothstep(0.,.05,wide.x)*(1.-smoothstep(.95,1.,wide.x));
   }
  }
  vec2 wx=dFdx(wide),wy=dFdy(wide),ux=dFdx(film),uy=dFdy(film);
  if(tile>0.&&paper.x>0.){                                   // the small one is out before the large one comes: each place looks up only one. Elsewhere the plain lookup, it is cheaper
   if(film_>0.)c=mix(c,textureGrad(prints,vec3(film,seat(data_.y)),ux,uy).rgb*1.65,film_*(1.-hem));
   if(one>0.){c=mix(c,ink(textureGrad(prints,vec3(noEye(wide,row),seat(row)),wx,wy).rgb*vec3(1.22,1.35,1.56)),one*(1.-hem));film_+=2.*one;}
  }else c=mix(c,texture(prints,vec3(film,seat(data_.y))).rgb*1.65,film_*(1.-hem));
 }
 // The land is the room's own paper, and the room is still printed on it: one picture over all the ridges, somewhat askew, whole from one point only, each ridge
 // seeing its part from another seat. It comes and goes strip by strip, the nearest first. A bank that turns toward us loses it. The lower edge, where our own legs
 // are, is left out. On the two tall sheets we fall between it is so many folds wide, and there is one below the other.
 float room=0.;bool tall=paper.y>0.&&tile<0.&&tile>-1.5;vec3 d_=X-from.xyz;
 vec2 f=tall?vec2(uv.x+14.,-uv.y*1.24)/max(paper.y,1.)+vec2(0.,.54):vec2((atan(d_.x,-d_.z)-paper.z)*1.0186,.22+1.02*d_.y/max(length(d_.xz),1.));
 if(!tall)f=vec2(f.x*cos(from.w)-f.y*sin(from.w),f.x*sin(from.w)+f.y*cos(from.w))/vec2(1.6,1.)+vec2(.5,.60);
 vec2 fx=dFdx(f),fy=dFdy(f);
 // the tall sheets rush past at a slant: read as if seen straight on, their picture looks the same and costs less
 if(tall){float m=max(length(fx*vec2(1.6,1.)),length(fy*vec2(1.6,1.)));fx=vec2(m*.625,0.);fy=vec2(0.,m);}
 if(!leaf&&paper.x>0.&&(tall||paper.w>0.)){
  vec2 k=vec2(floor(f.x),tall?floor(f.y/.60):0.);f-=k*vec2(1.,.60);if(tall)f.y+=.37;
  float s_=tall?k.x-k.y:-tile,lid=tall?.88:paper.w;
  float due=.78*clamp(log2(length(P)/45.)/5.2,0.,1.)+.20*h1(vec2(floor(uv.x*3.),7.-k.y));
  room=.8*smoothstep(due,due+.10,paper.x)*smoothstep(.36,.46,f.y)*(1.-smoothstep(lid,lid+.1,f.y))*(1.-.75*data_.y)
   *(tall?step(k.y,-.5):k.x==0.?smoothstep(0.,.05,f.x)*(1.-smoothstep(.95,1.,f.x)):0.);
  if(room>0.){                                                // most of the land has none of it, and looking the picture up is what costs
   f=noEye(f,s_);vec3 pic=textureGrad(prints,vec3(f.x,clamp(f.y,0.,1.),seat(s_)),fx,fy).rgb*vec3(.86,.95,1.1);
   c=mix(c,ink(pic*(tall?.55+1.1*pic.g:1.42)),room);if(tall)room*=.4;
  }
 }
 c=mix(c,CU*.68,hem*(tile>0.?.12:.49));
 if(data_.w<.5)c=mix(CR,CU*.65,.35+.4*hem);
 float rimK=pow(1.-clamp(dot(n,normalize(-P)),0.,1.),3.);
 vec3 L=(lit(c,n,P,ao)-rim.rgb*rim.w*rimK*ao*.80+c*(st.z+.26*film_+.16*room)*ao)*st.y;
 if(st.x>0.){
  vec3 al=mix(c*1.15,vec3(dot(c,vec3(.7,.35,.12)))*vec3(1.1,.95,.80),.55);
  float d=max(0.,dot(n,SL)),w=d>0.?open(X,n):0.;
  L+=al*vec3(1.05,.93,.74)*(.12+2.1*ink(d)*w)*ao*st.x;
 }
 o=vec4(fogged(L,P),1.);
}`;
let P=null;const I4=m4();I4[0]=I4[5]=I4[10]=I4[15]=1;
const init=()=>{P=prog('stock',VS,FS);NIL=null};
// ----- building. A list per level of detail, and one for sheets: {o:[close, near, middle, far], s:sheets}
const list=()=>({o:[[],[],[],[]],s:[]});
// p: centre; X: a pitch across; U: half its height; Z: its depth; d: how far off the camera comes
const put=(L,p,X,U,Z,kind,seed,d,print=0,lod=-1)=>{const w=len(X)/Math.max(d,1e-3);L.o[lod>=0?lod:w>.5?0:w>.11?1:w>.034?2:3].push([...p,kind,...X,0,...U,seed,...Z,print])};
const sheet=(L,p,X,Y,Z,kind,sw,seed=0)=>L.s.push([...p,kind+8,...X,sw,...Y,seed,...Z,0]);
// The same along z from a to b, in pieces: a place that is turned bends between corners only. cut(z): how long the piece that starts at z may be. The stripes run on
const run=(L,[x,y],a,b,w,h,kind,sw,cut)=>{for(let z=a;z>b;){const e=z-cut(z)<b+4?b:z-cut(z),m=(z+e)/2;sheet(L,[x,y,m],[w,0,0],[0,h,0],[0,0,(z-e)/2],kind,sw);L.s[L.s.length-1][15]=m-(a+b)/2;z=e}};
// A pleated sheet follows one whole contour. Consecutive spans share both endpoints,
// their depth axes, phase and height. A null sample cuts a real gap for the camera.
// Instance layout: two upper endpoints, two horizontal normals, two lengths and pitch.
const rank=(L,i0,i1,p,m,at,kinds=[0,1],{slide=0}={})=>{
 let a=null;
 const spans=[];let lod=3;
 for(let i=i0;i<=i1;i++){
  const b=at(i);
  if(b){
   b.h=(typeof m==='function'?m(b):m)*RAT*p;
   if(a){
    const d=Math.min(a.d,b.d),k=kinds[0]+16+(kinds[1]===1?4:0);
    // Share one tessellation along the whole piece to avoid cracks.
    lod=Math.min(lod,p/d>.28?0:p/d>.095?1:p/d>.038?2:3);
    spans.push([a.o[0],a.top,a.o[2],k,b.o[0],b.top,b.o[2],i-1,
       a.Z[0],a.Z[2],b.Z[0],b.Z[2],a.h,b.h,p,slide]);
   }
  }
  a=b;
 }
 L.o[lod].push(...spans);
};
const near2=(a,b)=>a[0]*a[0]+a[1]*a[1]+a[2]*a[2]-b[0]*b[0]-b[1]*b[1]-b[2]*b[2];
const pack=L=>({o:L.o.map(x=>flat16(x.sort(near2))),s:flat16(L.s.sort(near2))});
// coarse: how many levels of detail to leave out, for when all of it is far off
const gpu=(D,coarse=0)=>({m:D.o.map((d,i)=>d.length?crowdOf(one(Math.min(3,i+coarse)),d):null).filter(x=>x),s:D.s.length?crowdOf(cubeS(),D.s):null});
// Sheets that are placed anew every frame. put(p camera-relative, X, U, Z, kind, seed)
const live=(max,L=0)=>{const S=one(L),m=mesh({attrs:[{data:new Float32Array(S.p),size:3},{data:new Float32Array(S.n),size:3}],idx:new Uint16Array(S.ix),inst:{vecs:4,max}});m.put=(p,X,U,Z,kind,seed,bend=0,print=0)=>{if(m.n>=max)return;const d=m.data,k=m.n++*16;for(let i=0;i<3;i++){d[k+i]=p[i];d[k+4+i]=X[i];d[k+8+i]=U[i];d[k+12+i]=Z[i]}d[k+3]=kind;d[k+7]=bend;d[k+11]=seed;d[k+15]=print};return m};
const NOL=[0,1,0,0];let NIL=null;
// The delay is spatial. A distant ridge starts yielding before we reach the near one.
// All phases use the same song map as the camera, including on a backwards seek.
const use=(e,beats,{st=NOL,turn=0,l=null,M=I4,off=[0,0,0],room=0}={})=>{
 NIL=NIL||tex2D(1,1,gl.R8,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([255]));
 return P.use().v3('eye',e).v3('off',off).v4('mv',click(beats,.65),turn,CALM?.46:1,room)
 .m4('M',M).v4('st',...st).tex('prints',prints).tex('shade',l?l.l:NIL).m4('LPV',l?l.lm:I4).v3('LE',l?l.le:[0,0,0]);
};
const draw=(g,e,beats,how)=>{use(e,beats,how);for(const x of g.m)x.draw();if(g.s)g.s.draw()};
// what the lightning can reach: one depth picture of the things in g, taken once from le, where it stands, toward `to`. Kept in g
function reach(g,le,to,tn,n,f){const S=2560,DP=prog('stock depth',VS,`in vec3 P;out vec4 o;void main(){o=vec4(1.);}`),fb=gl.createFramebuffer(),prev=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT);g.l=tex2D(S,S,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,{filter:gl.NEAREST});
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,g.l,0);gl.drawBuffers([gl.NONE]);gl.viewport(0,0,S,S);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.CULL_FACE);
 g.le=le;mPV(frame.PV,qLook(nrm(sub(to,le)),[0,1,0]),tn,1,n,f);g.lm=frame.PV.slice();frame.push();DP.use().v3('eye',le).m4('M',I4).v3('off',[0,0,0]).v4('mv',0,0,0,0);for(const x of g.m)x.draw();if(g.s)g.s.draw();
 gl.bindFramebuffer(gl.FRAMEBUFFER,prev);gl.viewport(...vp);gl.deleteFramebuffer(fb);gl.deleteProgram(DP.p)}
return{RAT,one,live,init,list,put,sheet,run,rank,pack,gpu,use,draw,reach,count:D=>D.o.map(x=>x.length/16).concat(D.s.length/16)}})();
