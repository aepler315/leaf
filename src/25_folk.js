// ---------- the matter of the place. There are no buildings and no machines in it: everything that stands, hangs, turns or closes is made of the same one, again and
// again, shoulder to shoulder, each fitting the gap between its neighbours (`folk` in 02_glsl). From far off that is the wallpaper of the room.
// A member: x across in pitches (-.5..5), y from the soles -1 to the head 1, z toward its front. RAT: how many pitches it is tall
const folkG=y=>{y-=Math.floor(y);const s=y<.5?1:-1;y%=.5;return s*(-1+.50*ss(0,.035,y)+.20*ss(.035,.08,y)-.15*ss(.08,.13,y)-.20*ss(.13,.158,y)+1.50*ss(.158,.21,y)+.10*ss(.21,.30,y)-.25*ss(.30,.42,y)+.30*ss(.42,.50,y))};
const folkW=y=>.25*(1+.66*folkG(y)),folkC=y=>.07*Math.sin(TAU*y);
const FOLK=(()=>{
const RAT=3.2,HALF=[0,.012,.035,.055,.08,.105,.13,.145,.158,.171,.184,.197,.21,.25,.30,.36,.42,.46],mid2=r=>r.flatMap((y,i)=>i<r.length-1?[y,(y+r[i+1])/2]:[y]),FULL=[...HALF,...HALF.map(y=>y+.5),1],ROWS=[mid2(FULL),FULL,[0,.035,.055,.08,.13,.158,.184,.21,.30,.42,.5,.535,.555,.58,.63,.658,.684,.71,.80,.92,1],[0,.035,.08,.13,.158,.21,.42,.5,.535,.58,.63,.658,.71,.92,1]],RING=[34,20,10,6];
const one=L=>{const S=solid(),n=RING[L],Y=ROWS[L],at=(y,a)=>{const w=folkW(y),c=folkC(y);return[c+w*Math.cos(a),1-2*y,.55*w*Math.sin(a)]};
 Y.forEach((y,j)=>{for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,e=.004,y0=Math.max(0,y-e),y1=Math.min(1,y+e);S.p.push(...at(y,a));S.n.push(...nrm(cross(sub(at(y,a+.01),at(y,a-.01)),sub(at(y0,a),at(y1,a)))));if(j){const k=j*n+i,m=j*n+(i+1)%n;S.ix.push(k,m,m-n,k,m-n,k-n)}}});
 for(const[y,s]of[[0,1],[1,-1]]){const k=S.p.length/3,r=y?(Y.length-1)*n:0;S.p.push(0,s*(y?1:1.004),0);S.n.push(0,s,0);for(let i=0;i<n;i++)S.ix.push(k,r+i,r+(i+1)%n)}return S};
// ----- one shader for all of it, and for the plain sheets behind (kind 8 and up). i0 centre, kind | i1 a pitch across, width of the sheet's own stripe | i2 half a height, seed |
// i3 depth, how it moves with its row: pitches per beat. mv: beats, how far they turn to whoever is looking 0..1, how far they sway, - | st: the lightning, how light it is without it, how much they glow
const VS=`layout(location=0) in vec3 g;layout(location=1) in vec3 n;layout(location=2) in vec4 i0;layout(location=3) in vec4 i1;layout(location=4) in vec4 i2;layout(location=5) in vec4 i3;
uniform vec3 eye,off;uniform vec4 mv;uniform mat4 M;out vec3 P;out vec3 N;out vec3 X;out vec3 l;flat out vec4 f;flat out vec3 dm;flat out vec3 an;out float tw;
void main(){vec3 G=g,m=n;l=g;an=n;f=vec4(i0.w,i1.w,i2.w,i3.w);dm=vec3(length(i1.xyz),length(i2.xyz),length(i3.xyz));vec3 c=i0.xyz+off;tw=0.;
 if(i0.w<7.5){c+=i1.xyz*(fract(mv.x)-.5)*i3.w;float a=0.;if(mv.y>0.){vec3 v=eye-c;a=atan(dot(v,i1.xyz)/dm.x,dot(v,i3.xyz)/dm.z);a=clamp(a,-1.1,1.1)*mv.y;}
  if(a!=0.){float s=sin(a),k=cos(a),y=(1.-G.y)*.5,o=.07*sin(TAU*y);G.x-=o;G.xz=vec2(G.x*k+G.z*s,G.z*k-G.x*s);G.x+=o*k;m.xz=vec2(m.x*k+m.z*s,m.z*k-m.x*s);}
  if(mv.z!=0.){float h=(G.y+1.)*.5;G.x+=mv.z*h*h*sin(TAU*(mv.x*.125+i2.w));}}
 X=c+i1.xyz*G.x+i2.xyz*G.y+i3.xyz*G.z;N=i1.xyz*m.x/(dm.x*dm.x)+i2.xyz*m.y/(dm.y*dm.y)+i3.xyz*m.z/(dm.z*dm.z);X=(M*vec4(X,1.)).xyz;N=mat3(M)*N;
 if(mv.w>0.){vec3 U=mat3(M)*i2.xyz,S=normalize(mat3(M)*i1.xyz),C=(M*vec4(c,1.)).xyz,d=eye-C;d-=U*clamp(dot(d,U)/dot(U,U),-1.,1.);float s=dot(d,S),r=mv.w*mv.w-dot(d,d)+s*s;if(r>s*s)X+=S*(s>0.?-1.:1.)*(sqrt(r)-abs(s));}
 P=X-eye;gl_Position=PV*vec4(P,1.);}`;
const FS=`${FACE_GLSL}
in vec3 P;in vec3 N;in vec3 X;in vec3 l;flat in vec4 f;flat in vec3 dm;flat in vec3 an;in float tw;out vec4 o;uniform sampler2D shade;uniform mat4 LPV;uniform vec3 LE;uniform vec4 st;uniform float near;
const vec3 SL=vec3(-.5503,.5503,.6289);
float open(vec3 w,vec3 n){vec4 s=LPV*vec4(w+n*(.6+max(0.,-w.z-300.)*.003)-LE,1.);vec3 q=s.xyz/s.w*.5+.5;if(s.w<=0.||any(greaterThan(abs(q.xy-.5),vec2(.499))))return 1.;float k=0.;for(int i=0;i<4;i++)k+=step(q.z-.0002,textureLod(shade,q.xy+(vec2(float(i&1),float(i>>1))-.5)*.0004,0.).r);return k*.25;}
void main(){vec3 n=normalize(N),v=normalize(P),a,b;if(dot(n,v)>0.)n=-n;float K=f.x,ao=1.,sm=1.,h=h1(vec2(f.z*71.,3.)),fc=0.;vec2 q;vec3 fcc=vec3(0.);
 if(K<7.5){float y=clamp((1.-l.y)*.5,0.,1.),g=folkG(y),ac=clamp((l.x-folkC(y))/(.25*(1.+.66*g)),-1.,1.),th=asin(ac*.999)/1.5708;q=vec2(th*1.5+.5,y*4.);sm=smoothstep(.030,.008,fwidth(q.x));
  ao=mix(.30,1.,smoothstep(1.,.45,abs(ac)))*mix(1.,.55,smoothstep(.12,.155,y)*smoothstep(.26,.18,y));
  if(near>0.&&y<.15&&l.z>0.){float px=max(fwidth(l.x),fwidth(y)*3.2);fc=near*(1.-smoothstep(.02,.06,px));if(fc>0.){vec4 k=face(vec2(ac*1.15,(.076-y)/.050),px*4.,f.z,0.);fcc=k.rgb;fc*=k.a;}}}
 else{vec3 e=abs(an);vec2 s=e.x>.5?vec2(l.z*dm.z,-l.y*dm.y):e.y>.5?vec2(l.x*dm.x,l.z*dm.z):vec2(l.x*dm.x,-l.y*dm.y);q=s/vec2(f.y,f.y*${RAT.toFixed(1)})+f.z;K-=8.;ao=.85;}
 vec4 k=folk(q,sm);
 if(K<.5){a=OX*mix(.95,1.3,h);b=CR*1.1;}else if(K<1.5){a=CU*mix(.80,1.,h);b=OX*1.15;}else if(K<2.5){a=CR*1.15;b=BK*1.5;}else if(K<3.5){a=TE*1.05;b=BK*1.8;}else if(K<4.5){a=GO*.95;b=OX;}else{a=BK*.5;b=a;}
 vec3 c=mix(a,b,k.x);c=mix(c,fcc,fc*.75);c*=1.-.42*k.w*k.w;
 float rm_=pow(1.-max(0.,dot(n,-v)),3.);vec3 L=lit(c,n,P,ao)-rim.rgb*rim.w*rm_*ao*.72+c*st.z*ao*(K>.5&&K<1.5?1.:.35);L*=st.y;
 if(st.x>0.){vec3 al=mix(c*1.15,vec3(dot(c,vec3(.7,.35,.12)))*vec3(1.1,.95,.80),.55);float d=max(0.,dot(n,SL)),w=d>0.?open(X,n):0.;L+=al*vec3(1.05,.93,.74)*(.12+2.1*ink(d)*w)*ao*st.x;}
 o=vec4(fogged(L,P),1.);}`;
let P=null;const I4=m4();I4[0]=I4[5]=I4[10]=I4[15]=1;
const init=()=>{P=prog('folk',VS,FS)};
// ----- building. A list per level of detail, and one for sheets: {o:[close, near, middle, far], s:sheets}
const list=()=>({o:[[],[],[],[]],s:[]});
// p: centre; X: a pitch across; U: half its height; Z: its depth; d: how far off the camera comes
const put=(L,p,X,U,Z,kind,seed,d,slide=0,lod=-1)=>{const w=len(X)/Math.max(d,1e-3);L.o[lod>=0?lod:w>.5?0:w>.11?1:w>.034?2:3].push([...p,kind,...X,0,...U,seed,...Z,slide])};
const sheet=(L,p,X,Y,Z,kind,sw,seed=0)=>L.s.push([...p,kind+8,...X,sw,...Y,seed,...Z,0]);
// a rank: at(i) gives for the i-th pitch {o: a point under its feet's line in plan, top: where the heads are, X, Z: unit axes, d: how far off} or null. Between two dark ones stands
// the pale one, half a height lower and a mirror image (or their sides would not meet). m: how many stand on each other. kinds: [the dark ones, the ones between]
const rank=(L,i0,i1,p,m,at,kinds=[0,1],{slide=0,odd=.06,U=[0,1,0],r=RAT}={})=>{const h=p*r/2;for(let i=i0*2;i<=i1*2;i++){const q=at(i/2);if(!q)continue;const pale=i&1,M=typeof m=='function'?m(q):m;
 for(let j=0;j<M;j++){const s=H(i*3.17+j*7.31+p*1.7+Math.round(q.o[2]*.13)*1.93),y=q.top-h*(2*j+1+(pale?1:0));let k=kinds[pale?1:0];if(H(s*91+i)<odd)k=s<.5?2:s<.8?3:4;put(L,add([q.o[0],0,q.o[2]],U,y),mul(q.X,pale?-p:p),mul(U,h),mul(q.Z,p),k,s,q.d,pale?-slide:slide)}}};
const near2=(a,b)=>a[0]*a[0]+a[1]*a[1]+a[2]*a[2]-b[0]*b[0]-b[1]*b[1]-b[2]*b[2];
const pack=L=>({o:L.o.map(x=>flat16(x.sort(near2))),s:flat16(L.s.sort(near2))});
// coarse: how many levels of detail to leave out, for when all of it is far off
const gpu=(D,coarse=0)=>({m:D.o.map((d,i)=>d.length?crowdOf(one(Math.min(3,i+coarse)),d):null).filter(x=>x),s:D.s.length?crowdOf(cubeS(),D.s):null});
// members that are placed anew every frame. put(p camera-relative, X, U, Z, kind, seed)
const live=(max,L=0)=>{const S=one(L),m=mesh({attrs:[{data:new Float32Array(S.p),size:3},{data:new Float32Array(S.n),size:3}],idx:new Uint16Array(S.ix),inst:{vecs:4,max}});m.put=(p,X,U,Z,kind,seed)=>{if(m.n>=max)return;const d=m.data,k=m.n++*16;for(let i=0;i<3;i++){d[k+i]=p[i];d[k+4+i]=X[i];d[k+8+i]=U[i];d[k+12+i]=Z[i]}d[k+3]=kind;d[k+7]=0;d[k+11]=seed;d[k+15]=0};return m};
const NOL=[0,1,0,0];let NIL=null;
// e: the eye, beats, how: {st, turn, sway, l: what holds the lightning's picture, M, off, near: faces may be looked for, room: they stand aside this far when we go through}
const use=(e,beats,{st=NOL,turn=0,sway=0,l=null,M=I4,off=[0,0,0],near=0,room=0}={})=>{NIL=NIL||tex2D(1,1,gl.R8,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([255]));return P.use().v3('eye',e).v3('off',off).v4('mv',click(beats,.45),turn,sway,room).m4('M',M).v4('st',...st).f('near',near).tex('shade',l?l.l:NIL).m4('LPV',l?l.lm:I4).v3('LE',l?l.le:[0,0,0])};
const draw=(g,e,beats,how)=>{use(e,beats,how);for(const x of g.m)x.draw();if(g.s)g.s.draw()};
// what the lightning can reach: one depth picture of the things in g, taken once from le, where it stands, toward `to`. Kept in g
function reach(g,le,to,tn,n,f){const S=2560,DP=prog('folk depth',VS,`in vec3 P;out vec4 o;void main(){o=vec4(1.);}`),fb=gl.createFramebuffer(),prev=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT);g.l=tex2D(S,S,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,{filter:gl.NEAREST});
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,g.l,0);gl.drawBuffers([gl.NONE]);gl.viewport(0,0,S,S);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.CULL_FACE);
 g.le=le;mPV(frame.PV,qLook(nrm(sub(to,le)),[0,1,0]),tn,1,n,f);g.lm=frame.PV.slice();frame.push();DP.use().v3('eye',le).m4('M',I4).v3('off',[0,0,0]).v4('mv',0,0,0,0);for(const x of g.m)x.draw();if(g.s)g.s.draw();
 gl.bindFramebuffer(gl.FRAMEBUFFER,prev);gl.viewport(...vp);gl.deleteFramebuffer(fb);gl.deleteProgram(DP.p)}
return{RAT,one,live,init,list,put,sheet,rank,pack,gpu,use,draw,reach,count:D=>D.o.map(x=>x.length/16).concat(D.s.length/16)}})();
