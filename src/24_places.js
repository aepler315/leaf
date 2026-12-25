// ---------- places. Every world of the film is built in its own coordinates (y up) and stands somewhere in the one space the camera flies through.
// A place: o where its origin stands, x y z its axes there (unit), s how large one of its units is
const place=(o,x=[1,0,0],y=[0,1,0],z=[0,0,1],s=1)=>({o,x,y,z,s});
const inD=(F,d)=>[dot(d,F.x),dot(d,F.y),dot(d,F.z)],inP=(F,p)=>mul(inD(F,sub(p,F.o)),1/F.s);                 // space -> place
const outD=(F,d)=>[F.x[0]*d[0]+F.y[0]*d[1]+F.z[0]*d[2],F.x[1]*d[0]+F.y[1]*d[1]+F.z[1]*d[2],F.x[2]*d[0]+F.y[2]*d[1]+F.z[2]*d[2]],outP=(F,p)=>add(F.o,outD(F,p),F.s); // place -> space
const within=(F,G)=>place(outP(F,G.o),outD(F,G.x),outD(F,G.y),outD(F,G.z),F.s*G.s);                            // a place given inside another
// projection x view rotation from camera axes, which may be a mirror image
const pvAxes=(o,{r,u,b},tn,asp,n,f)=>{const X=1/(tn*asp),Y=1/tn,A=(f+n)/(n-f);for(let i=0;i<3;i++){o[i*4]=r[i]*X;o[i*4+1]=u[i]*Y;o[i*4+2]=b[i]*A;o[i*4+3]=-b[i]}o[12]=o[13]=o[15]=0;o[14]=2*f*n/(n-f);return o};
// ----- the sky while lightning lights it: long flat banks of cloud, printed in a few inks, so far off that only the way we look moves them. In two places the
// light does not arrive. Nothing is drawn there and there is no edge: the light thins out toward them, and the cloud is seldom clear round them. Without lightning
// there is nothing to find. A sky: a, b: the middle of each place (x/-z, y/-z), half its width, its depth; l: for each, how far the upper edge leans and which end is
// deeper; s: which clouds. The upper edge is nearly straight and heavy, the lower one hangs from it. amt: how light the sky is, dark: how far the two are kept from it
const STORM=(()=>{const VS=`uniform vec4 ray0,rayx,rayy;out vec3 d;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;d=ray0.xyz+rayx.xyz*p.x+rayy.xyz*p.y;gl_Position=vec4(p,1.,1.);}`,
FS=`in vec3 d;out vec4 o;uniform float amt,dark;uniform vec4 a,b,l;uniform vec2 s;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float a=0.,k=.5;for(int i=0;i<5;i++){a+=k*vn(p);p=p*2.03+vec2(7.3,3.1);k*=.5;}return a;}
float place_(vec2 p,vec4 c,vec2 k){float x=(p.x-c.x)/c.z,t=c.y+k.x*x*c.z-.10*c.z*x*x,e=1.-x*x,b=t-c.w*pow(max(e,0.),.62)*(1.+.22*k.y*x);return e<=0.?-length(vec2(c.z*(abs(x)-1.),p.y-t)):min(t-p.y,p.y-b);}
void main(){vec3 v=normalize(d);float ahead=smoothstep(.05,.30,-v.z);if(ahead<=0.){o=vec4(vec3(.10,.06,.045)*amt,1.);return;}
 vec2 p=v.xy/-v.z,q=p;float n=fb(vec2(p.x*9.,p.y*26.)+s-vec2(8.,4.)),m=fb(vec2(p.x*34.+5.,p.y*60.));q+=vec2((m-.5)*.014,(n-.5)*.020+(m-.5)*.011);
 float g=max(place_(q,a,l.xy),place_(q,b,l.zw));vec2 mid=.5*(a.xy+b.xy),z=(p-mid)/vec2(.24,.10);
 float near=exp(-dot(z,z)),bank=fb(vec2(p.x*2.6+s.x,p.y*13.+1.6*fb(p*vec2(3.,5.)+s.y))),c=mix(smoothstep(.26,.74,bank),1.,.70*near),st=c*5.,w=max(fwidth(st),.12),lv=(floor(st)+smoothstep(.5-w,.5+w,fract(st)))/5.;
 float x=atan(v.x,-v.z)*5.5,L=(.20+.80*lv)*mix(1.25,.42,smoothstep(-.19,.26,p.y-mid.y))*mix(.55,1.,exp(-(p.x-mid.x)*(p.x-mid.x)/.55))*(1.-.10*strp(x,fwidth(x))),un=smoothstep(-.020,.003,g)*ahead;
 vec3 k=mix(vec3(.10,.06,.045),mix(vec3(.30,.075,.055),vec3(.86,.66,.46),smoothstep(.12,.85,L))*L,ahead);o=vec4(k*amt*(1.-un),1.-un*dark);}`;
let P=null;return{init(){P=prog('storm',VS,FS)},draw(S,amt,{r,u,b},tn,asp){if(amt<=0)return;gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.SRC_ALPHA);
 P.use().f('amt',amt).f('dark',cl(amt*8)).v4('a',...S.a).v4('b',...S.b).v4('l',...S.l).v2('s',...S.s).v4('ray0',-b[0],-b[1],-b[2],0).v4('rayx',r[0]*tn*asp,r[1]*tn*asp,r[2]*tn*asp,0).v4('rayy',u[0]*tn,u[1]*tn,u[2]*tn,0);
 gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST)}}})();
// ----- solids for instancing: position and normal per corner, everything within -1..1
const solid=()=>{const p=[],n=[],ix=[];return{p,n,ix,quad(A,B,C,D,m){const k=p.length/3;p.push(...A,...B,...C,...D);for(let i=0;i<4;i++)n.push(...m);ix.push(k,k+1,k+2,k,k+2,k+3)}}};
const cubeS=()=>{const S=solid();for(let a=0;a<3;a++)for(const s of[-1,1]){const V=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{const q=[0,0,0];q[a]=s;q[(a+1)%3]=u;q[(a+2)%3]=v;return q}),m=[0,0,0];m[a]=s;S.quad(...V,m)}return S};
// a wheel about z. rings: [inner radius, outer radius of part i, half thickness, parts]; spokes: number, from, to, half width, half thickness
const wheelS=(rings,[num,s0,s1,h,hz])=>{const S=solid(),P=(d,r,z)=>[d[0]*r,d[1]*r,z];
 for(const[r0,R,z,N]of rings)for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU,r1=R(i),r2=R((i+1)%N),A=[Math.cos(a),Math.sin(a)],B=[Math.cos(b),Math.sin(b)],m=[(A[0]+B[0])/2,(A[1]+B[1])/2,0];
  for(const s of[-1,1])S.quad(P(A,r0,z*s),P(B,r0,z*s),P(B,r1,z*s),P(A,r1,z*s),[0,0,s]);S.quad(P(A,r1,-z),P(B,r1,-z),P(B,r1,z),P(A,r1,z),m);S.quad(P(A,r0,-z),P(B,r0,-z),P(B,r0,z),P(A,r0,z),mul(m,-1));if(r1!=r2)S.quad(P(B,r1,-z),P(B,r2,-z),P(B,r2,z),P(B,r1,z),[-B[1],B[0],0])}
 for(let i=0;i<num;i++){const a=i/num*TAU,A=[Math.cos(a),Math.sin(a)],Q=(r,s,z)=>[A[0]*r-A[1]*h*s,A[1]*r+A[0]*h*s,z];for(const s of[-1,1]){S.quad(Q(s0,-1,hz*s),Q(s1,-1,hz*s),Q(s1,1,hz*s),Q(s0,1,hz*s),[0,0,s]);S.quad(Q(s0,s,-hz),Q(s1,s,-hz),Q(s1,s,hz),Q(s0,s,hz),[-A[1]*s,A[0]*s,0])}}return S};
const toothed=i=>i%4<2?1:.92;
// many copies of one solid: 16 numbers each. centre | x half axis | y | z, the fourth numbers are the shader's
const crowdOf=(S,d)=>{const m=mesh({attrs:[{data:new Float32Array(S.p),size:3},{data:new Float32Array(S.n),size:3}],idx:S.p.length/3>65535?new Uint32Array(S.ix):new Uint16Array(S.ix),inst:{vecs:4,max:d.length/16,data:d}});m.n=m.max;return m};
const flat16=L=>{const d=new Float32Array(L.length*16);L.forEach((r,i)=>d.set(r,i*16));return d};
// does a point of the camera's way come within m of this box
const hits=(r,q,m)=>{const d=[q[0]-r[0],q[1]-r[1],q[2]-r[2]];for(let k=4;k<16;k+=4){const l=Math.hypot(r[k],r[k+1],r[k+2])||1e-9;if(Math.abs((d[0]*r[k]+d[1]*r[k+1]+d[2]*r[k+2])/l)>l+m)return false}return true};
