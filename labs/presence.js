// Studies for the Lady as a presence: three ways ordinary machinery can turn out to be looking. PRES(study, view); view 0 = architecture, 1 = noticed
let xP,cubeM,wheelM;
const VS_X=`layout(location=0) in vec3 g;layout(location=1) in vec3 n;layout(location=2) in vec4 i0;layout(location=3) in vec4 i1;layout(location=4) in vec4 i2;layout(location=5) in vec4 i3;
out vec3 P;out vec3 N;out vec3 q;out vec3 l;flat out vec4 f;void main(){P=i0.xyz+i1.xyz*g.x+i2.xyz*g.y+i3.xyz*g.z;vec3 s=vec3(length(i1.xyz),length(i2.xyz),length(i3.xyz));N=i1.xyz*n.x/(s.x*s.x)+i2.xyz*n.y/(s.y*s.y)+i3.xyz*n.z/(s.z*s.z);q=g*s;l=n;f=vec4(i0.w,i1.w,i2.w,i3.w);gl_Position=PV*vec4(P,1.);}`;
// f: kind (0 oxblood, 1 striped cream, 2 black, 3 lamplit), stripe width, seed, wheel?
const FS_X=`in vec3 P;in vec3 N;in vec3 q;in vec3 l;flat in vec4 f;out vec4 o;void main(){vec3 a=abs(l);float s=f.w>.5?(a.z>.5?length(q.xy):q.z*2.):(a.x>.5?q.z:q.x);float x=s/f.y+f.z*7.,w=fwidth(x);
 vec3 c=mix(OX*1.1,CR*1.3,strp(x,w));if(f.x>.5)c=mix(CU*.62,OX,strp(x,w));if(f.x>1.5)c=mix(BK*2.2,CR,strp(x,w)*.7);
 vec3 k=lit(c,normalize(N),P,.9);if(f.x>2.5)k=mix(GO*1.5,OX*.6,strp(x,w)*.75);o=vec4(fogged(k,P),1.);}`;
const xInit=()=>{xP=prog('study',VS_X,FS_X);const p=[],n=[],ix=[];
 for(let a=0;a<3;a++)for(const s of[-1,1]){const b=(a+1)%3,c=(a+2)%3,k=p.length/3;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q=[0,0,0],m=[0,0,0];q[a]=s;q[b]=u;q[c]=v;m[a]=s;p.push(...q);n.push(...m)}ix.push(k,k+1,k+2,k,k+2,k+3)}
 const I=max=>({vecs:4,max});cubeM=mesh({attrs:[{data:new Float32Array(p),size:3},{data:new Float32Array(n),size:3}],idx:new Uint16Array(ix),inst:I(40000)});
 const wp=[],wn=[],wi=[],quad=(A,B,C,D,m)=>{const k=wp.length/3;wp.push(...A,...B,...C,...D);for(let i=0;i<4;i++)wn.push(...m);wi.push(k,k+1,k+2,k,k+2,k+3)};
 const ring=(r0,R,z,S)=>{for(let i=0;i<S;i++){const a=i/S*TAU,b=(i+1)/S*TAU,r1=R(i),r2=R(i+1),A=[Math.cos(a),Math.sin(a)],B=[Math.cos(b),Math.sin(b)],P=(d,r,h)=>[d[0]*r,d[1]*r,h],m=[(A[0]+B[0])/2,(A[1]+B[1])/2,0];
  for(const s of[-1,1])quad(P(A,r0,z*s),P(B,r0,z*s),P(B,r1,z*s),P(A,r1,z*s),[0,0,s]);quad(P(A,r1,-z),P(B,r1,-z),P(B,r1,z),P(A,r1,z),m);quad(P(A,r0,-z),P(B,r0,-z),P(B,r0,z),P(A,r0,z),mul(m,-1));if(r1!=r2)quad(P(B,r1,-z),P(B,r2,-z),P(B,r2,z),P(B,r1,z),[-B[1],B[0],0])}};
 ring(.80,i=>i%4<2?1:.92,.10,192);ring(.40,()=>.46,.07,64);ring(.10,()=>.17,.16,32);
 for(let i=0;i<12;i++){const a=i/12*TAU,A=[Math.cos(a),Math.sin(a)],T=[-A[1]*.018,A[0]*.018],P=(r,s,z)=>[A[0]*r+T[0]*s,A[1]*r+T[1]*s,z];for(const s of[-1,1]){quad(P(.16,-1,.04*s),P(.81,-1,.04*s),P(.81,1,.04*s),P(.16,1,.04*s),[0,0,s]);quad(P(.16,s,-.04),P(.81,s,-.04),P(.81,s,.04),P(.16,s,.04),[-A[1]*s,A[0]*s,0])}}
 wheelM=mesh({attrs:[{data:new Float32Array(wp),size:3},{data:new Float32Array(wn),size:3}],idx:new Uint32Array(wi),inst:I(1600)})};
let XE=[0,0,0];
const put=(m,p,x,y,z,kind,sw,wh)=>{if(m.n>=m.max)return;const D=m.data,o=m.n++*16,q=sub(p,XE);D.set([...q,kind,...x,sw,...y,H(m.n*1.7),...z,wh],o)};
const box=(p,x,y,z,k=0,sw=.8)=>put(cubeM,p,x,y,z,k,sw,0);
const wheel=(p,n,r,k=0,ph=0,th=1)=>{n=nrm(n);const x=nrm(cross(Math.abs(n[1])>.9?[1,0,0]:[0,1,0],n)),y=cross(n,x),X=add(mul(x,Math.cos(ph)),y,Math.sin(ph)),Y=cross(n,X);put(wheelM,p,mul(X,r),mul(Y,r),mul(n,r*th),k,r*.09,1)};
const beam=(a,b,w,k=0)=>{const d=sub(b,a),n=nrm(d),x=nrm(cross(Math.abs(n[1])>.9?[1,0,0]:[0,1,0],n)),y=cross(n,x);box(mul(add(a,b),.5),mul(x,w),mul(y,w),mul(d,.5),k,w*.5)};
const man=(p,h,look,k=0)=>figs.push({p:sub(p,XE),up:[0,1,0],fwd:nrm([look[0],0,look[2]]),h,look:nrm(look),tilt:.05,col:k,glow:.12});
const STUDY=[
 // A: a hall of wheels, bridges and stairs at every depth. From one spot some of them agree
 {fog:.0032,key:[-.45,.6,.65],cam:[[[-62,22,-70],[24,-6,-130],.72],[[0,0,0],[0,.5,-20],.62]],make(){
  const at=(x,y,d)=>[x*d,y*d,-d];
  // every wheel's axle happens to point at one place. Behind each open hub, far back, hangs a lamp: it can only be seen from there
  for(let i=0;i<210;i++){const d=48+Math.pow(H(i),.8)*170,x=(H(i*2.3)-.5)*2.5,y=(H(i*3.1)-.5)*1.5,r=3.5+H(i*5.7)*H(i*1.3)*15,c=at(x,y,d),n=nrm(mul(c,-1)),k=i%5==0?1:i%2?0:2;wheel(c,n,r,k,H(i)*6);if(i%3==0)wheel(add(c,n,-r*.5),n,r*.62,(k+1)%3,H(i*4)*6);
   const b=add(c,n,-r*1.5),X=nrm(cross([0,1,0],n));box(b,mul(X,r*.13),mul(cross(n,X),r*.13),mul(n,.05),3,r*.05);beam(add(c,n,-r*.3),[c[0],-90,c[2]-2],.3+r*.03,i%2?0:2)}
  for(let i=0;i<120;i++){const d=120+H(i*1.9)*150,x=(H(i*2.9)-.5)*2.6*d;box([x,0,-d],[1.1+H(i)*2,0,0],[0,140,0],[0,0,1.5],i%4==0?0:2,1.1)}
  for(let i=0;i<46;i++){const d=130+i*3.2,y=(H(i*4.4)-.5)*1.5*d;box([0,y,-d],[260,0,0],[0,.7,0],[0,0,2.5],2,2);for(let k=0;k<6;k++)man([(H(i*k+3)-.5)*1.6*d,y+.7,-d+2],3.2,[H(k)-.5,-.2,1],k%3)}}},
 // B: the held absence. Every prop in the machine ends in mid-air against something that is not there
 {fog:.0022,key:[-.3,.7,.6],cam:[[[54,34,250],[0,-6,0],.62],[[3,-2,2],[-20,5,-40],.95]],make(v){const v0=!v;
  const R=d=>30+7*Math.sin(d[0]*3.1+1)*Math.cos(d[1]*2.7)+6*Math.sin(d[2]*4.3+d[1]*3);const N=1300;
  for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,a=i*2.399963,r=Math.sqrt(1-y*y),d=[Math.cos(a)*r,y,Math.sin(a)*r];if(v0&&dot(d,nrm([54,34,250]))>.60)continue;const r0=R(d),L=60+H(i)*90;beam(mul(d,r0+1.2),mul(d,r0+L),.28+H(i*3)*.5,i%6==0?1:i%3?0:2);
   if(i%2==0)wheel(mul(d,r0+3+H(i*7)*3),d,1.6+H(i*5)*2.6,i%8==0?1:0,H(i)*6);box(mul(d,r0+.6),mul(nrm(cross(d,[.1,1,.2])),1.1),mul(nrm(cross(d,cross(d,[.1,1,.2]))),1.1),mul(d,.25),i%23==0?3:1,.35);
   if(i%5==0&&d[1]<.5){const p=mul(d,r0+9);man(p,4.2,mul(d,-1),i%3)}}
  for(let k=0;k<7;k++)for(let i=0;i<90;i++){const a=i/90*TAU,r=78+k*4,y=-66+k*22;box([Math.cos(a)*r,y,Math.sin(a)*r],[-Math.sin(a)*3,0,Math.cos(a)*3],[0,.5,0],[Math.cos(a)*2.4,0,Math.sin(a)*2.4],i%2,.8)}}},
 // C: a facade of windows, each with one shutter. Close to, somebody left them at different angles
 {fog:.0011,key:[-.55,.45,.7],cam:[[[-52,-20,30],[-14,6,-10],.75],[[4,2,205],[0,3,0],.50]],make(){
  const eye=(x,y,s)=>{const X=(x-s*46)/30,Y=(y-9-.10*s*(x-s*46))/13,lid=Math.abs(Y)-(1-X*X),r=Math.hypot(x-s*44,(y-10))/11.5;if(Math.abs(X)>1||lid>0)return lid<.32&&Math.abs(X)<1.12?.05:null;return r<.42?.02:r<1?.38+.18*Math.sin(Math.atan2(y-10,x-s*44)*9):.92};
  for(let j=-28;j<=28;j++)for(let i=-50;i<=50;i++){const x=i*4.4+(j&1?2.2:0),y=j*4.1;let v=null;for(const s of[-1,1]){const e=eye(x,y,s);if(e!=null)v=e}
   const base=.34+.16*Math.sin(x*.045+Math.sin(y*.06)*1.4)+.10*Math.sin(y*.10+x*.02);let o=v==null?base:mix(base,v,.80);o=cl(o+(H(i*31.7+j*7.3)-.5)*.26);
   box([x,y,-1.6],[1.9,0,0],[0,1.75,0],[0,0,.1],H(i*3.3+j*17)>.987?3:2,.7);box([x,y+1.95,0],[2.2,0,0],[0,.14,0],[0,0,.7],0,.5);box([x-2.15,y,0],[.13,0,0],[0,2.0,0],[0,0,.6],0,.5);
   const a=(1-o)*1.5,c=Math.cos(a),s=Math.sin(a);box([x-1.85+1.8*c,y,.1+1.8*s],[1.8*c,0,1.8*s],[0,1.7,0],[-.05*s,0,.05*c],1,.62);
   if(H(i*5.1+j*2.7)>.90)man([x+.6,y-1.75,.55],2.7,[H(i)-.5,0,1],(i+j)&1)}}}];
function PRES(k,v,W,Hh){const S=STUDY[k],[p,l,tn]=S.cam[v],q=qLook(nrm(sub(l,p)),[0,1,0]),kd=nrm(S.key);if(!xP)xInit();XE=p;AX=qAxes(q);cubeM.n=0;wheelM.n=0;figs.begin();S.make(v);
 frame.fog.set([.030,.006,.010,S.fog]);frame.key.set([...kd,1.15]);frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.12,.042,.052,1]);frame.rim.set([.22,.022,.03,0]);frame.lamp.set([0,0,0,0]);frame.lampC.set([1,.62,.28,7]);frame.mode.set([1,Hh/(2*tn),0,0]);frame.res.set([W,Hh,W/Hh,30]);
 mPV(frame.PV,q,tn,W/Hh,.3,1500);frame.push();gl.disable(gl.CULL_FACE);xP.use();cubeM.draw();wheelM.draw();figs.draw()}
scene=(b,t,W,Hh)=>PRES(Math.floor((b-10)/2),Math.round(b)%2,W,Hh);
