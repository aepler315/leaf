// ---------- numbers, vectors, matrices. Points are plain [x,y,z] doubles; matrices are column-major Float32Array(16).
const TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};            // smoothstep
const sss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(x*6-15)+10)};  // smoother: zero velocity and acceleration at both ends
const mix=(a,b,t)=>a+(b-a)*t;
const eo=(x,p=4)=>1-Math.pow(1-cl(x),p);
const H=n=>{const s=Math.sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s)};  // stable hash 0..1
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(a[0],a[1],a[2]);
const nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const mixv=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const rotv=(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a),d=dot(k,v)*(1-c),x=cross(k,v);return[v[0]*c+x[0]*s+k[0]*d,v[1]*c+x[1]*s+k[1]*d,v[2]*c+x[2]*s+k[2]*d]};
// quaternions [x,y,z,w]; a camera quaternion maps camera axes (x right, y up, z back) to world
const qFrom=(r,u,b)=>{const m00=r[0],m10=r[1],m20=r[2],m01=u[0],m11=u[1],m21=u[2],m02=b[0],m12=b[1],m22=b[2],t=m00+m11+m22;let q;
 if(t>0){const s=Math.sqrt(t+1)*2;q=[(m21-m12)/s,(m02-m20)/s,(m10-m01)/s,s/4]}
 else if(m00>m11&&m00>m22){const s=Math.sqrt(1+m00-m11-m22)*2;q=[s/4,(m01+m10)/s,(m02+m20)/s,(m21-m12)/s]}
 else if(m11>m22){const s=Math.sqrt(1+m11-m00-m22)*2;q=[(m01+m10)/s,s/4,(m12+m21)/s,(m02-m20)/s]}
 else{const s=Math.sqrt(1+m22-m00-m11)*2;q=[(m02+m20)/s,(m12+m21)/s,s/4,(m10-m01)/s]}return q};
const qNrm=q=>{const l=Math.hypot(...q)||1;return q.map(x=>x/l)};
const qMix=(a,b,t)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1;return qNrm(a.map((x,i)=>mix(x,b[i]*s,t)))};
const qAxes=q=>{const[x,y,z,w]=q;return{r:[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w)],u:[2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w)],b:[2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)]}};
// look along f with rough up: camera quaternion
const qLook=(f,up)=>{const b=nrm(mul(f,-1));let r=cross(up,b);if(len(r)<1e-6)r=cross([0,0,1],b);r=nrm(r);return qFrom(r,cross(b,r),b)};
// matrices
const m4=()=>new Float32Array(16);
const mBasis=(o,x,y,z,t)=>{o[0]=x[0];o[1]=x[1];o[2]=x[2];o[3]=0;o[4]=y[0];o[5]=y[1];o[6]=y[2];o[7]=0;o[8]=z[0];o[9]=z[1];o[10]=z[2];o[11]=0;o[12]=t[0];o[13]=t[1];o[14]=t[2];o[15]=1;return o};
// projection x view-rotation. tn = tan(half vertical fov)
const mPV=(o,q,tn,asp,n,f)=>{const{r,u,b}=qAxes(q),X=1/(tn*asp),Y=1/tn,A=(f+n)/(n-f),B=2*f*n/(n-f);
 for(let i=0;i<3;i++){o[i*4]=r[i]*X;o[i*4+1]=u[i]*Y;o[i*4+2]=b[i]*A;o[i*4+3]=-b[i]}o[12]=0;o[13]=0;o[14]=B;o[15]=0;return o};
