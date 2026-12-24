// ---------- places. Every world of the film is built in its own coordinates (y up) and stands somewhere in the one space the camera flies through.
// A place: o where its origin stands, x y z its axes there (unit), s how large one of its units is
const place=(o,x=[1,0,0],y=[0,1,0],z=[0,0,1],s=1)=>({o,x,y,z,s});
const inD=(F,d)=>[dot(d,F.x),dot(d,F.y),dot(d,F.z)],inP=(F,p)=>mul(inD(F,sub(p,F.o)),1/F.s);                 // space -> place
const outD=(F,d)=>[F.x[0]*d[0]+F.y[0]*d[1]+F.z[0]*d[2],F.x[1]*d[0]+F.y[1]*d[1]+F.z[1]*d[2],F.x[2]*d[0]+F.y[2]*d[1]+F.z[2]*d[2]],outP=(F,p)=>add(F.o,outD(F,p),F.s); // place -> space
const within=(F,G)=>place(outP(F,G.o),outD(F,G.x),outD(F,G.y),outD(F,G.z),F.s*G.s);                            // a place given inside another
// projection x view rotation from camera axes, which may be a mirror image
const pvAxes=(o,{r,u,b},tn,asp,n,f)=>{const X=1/(tn*asp),Y=1/tn,A=(f+n)/(n-f);for(let i=0;i<3;i++){o[i*4]=r[i]*X;o[i*4+1]=u[i]*Y;o[i*4+2]=b[i]*A;o[i*4+3]=-b[i]}o[12]=o[13]=o[15]=0;o[14]=2*f*n/(n-f);return o};
// ----- the two places of a sighting, as V sees them: a fine picture of how far each point is from their edge (inside: positive), over the small part of the view
// round the horizon where they are. top, bot: their upper and lower edge at u; where the two meet there is none. The shaders ask gap(u,v)
const VOID={U:.40,V0:-.16,V1:.24,W:1000,H:500},VOIDG=`uniform sampler2D voids;float gap(vec2 p){vec2 q=(p-vec2(-.40,-.16))/vec2(.80,.40);if(any(greaterThan(abs(q-.5),vec2(.5))))return -.04;return(textureLod(voids,q,0.).r-.5)/12.;}`;
const voidData=(top,bot)=>{const{U,V0,V1,W,H:h}=VOID,d=new Uint8Array(W*h),T=[],B=[],cu=2*U/W;for(let i=-40;i<W+40;i++){const u=(i+.5)*cu-U;T.push(top(u));B.push(bot(u))}
 for(let j=0;j<h;j++){const v=V0+(j+.5)/h*(V1-V0);for(let i=0;i<W;i++){const c=i+40,in_=v<T[c]&&v>B[c];let q=.04;for(let k=-40;k<=40;k+=k>-8&&k<8?1:4){const t=T[c+k],b=B[c+k],x=k*cu;if(in_)q=Math.min(q,t-b>.0008?Math.hypot(x,Math.max(0,Math.min(t-v,v-b))):Math.abs(x));else if(t-b>.0008)q=Math.min(q,Math.hypot(x,Math.max(0,v-t,b-v)))}d[j*W+i]=255*cl(.5+(in_?q:-q)*12)}}return d};
const voidTex=d=>tex2D(VOID.W,VOID.H,gl.R8,gl.RED,gl.UNSIGNED_BYTE,d);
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
