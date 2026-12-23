// uses: 12_face.js
// The sculpture alone in plain grey clay (left four columns: yaw 0, 35, 57, 80), then the printed surface: closed, open, seen from above, small.
// W=2000 H=1300 node tools/lab.mjs labs/face_clay.js clay
async function lab(shoot){face.init();const M=m4(),W=frame.res[0],Hh=frame.res[1];
 const nx=560,ny=820,v=new Float32Array((nx+1)*(ny+1)*3),nn=new Float32Array((nx+1)*(ny+1)*3),g=grid(nx,ny);
 for(let j=0,k=0;j<=ny;j++)for(let i=0;i<=nx;i++,k+=3){const x=-27.5+55*i/nx,y=-45+81*j/ny,n=face.normal(x,y);v[k]=x;v[k+1]=y;v[k+2]=face.height(x,y);nn[k]=n[0];nn[k+1]=n[1];nn[k+2]=n[2]}
 const cm=mesh({attrs:[{data:v,size:3},{data:nn,size:3}],idx:g.idx}),CP=prog('clay',`layout(location=0) in vec3 a;layout(location=1) in vec3 b;uniform mat4 uM;out vec3 n;out vec3 p;out vec3 q;void main(){q=a;p=(uM*vec4(a,1.)).xyz;n=mat3(uM)*b;gl_Position=PV*vec4(p,1.);}`,
  `in vec3 n;in vec3 p;in vec3 q;out vec4 o;void main(){vec3 N=normalize(n);float k=max(0.,(dot(N,key.xyz)+.12)/1.12);float f=max(0.,dot(N,normalize(-p)));if(q.z<-26.)discard;o=vec4(vec3(.80,.74,.70)*(.06+.10*f+.86*k)+.10*pow(max(0.,dot(reflect(-key.xyz,N),normalize(-p))),18.),1.);}`);
 const eyeP=prog('eyeball',`layout(location=0) in vec2 a;uniform vec3 C;uniform float R;uniform mat4 uM;out vec3 n;out vec3 p;out vec3 q;void main(){float u=a.x*TAU,v=(a.y-.5)*PI;q=vec3(cos(v)*sin(u),sin(v),cos(v)*cos(u));p=(uM*vec4(C+q*R,1.)).xyz;n=normalize(mat3(uM)*q);gl_Position=PV*vec4(p,1.);}`,
  `in vec3 n;in vec3 p;in vec3 q;out vec4 o;void main(){float r=length(q.xy)*5.2;vec3 c=mix(vec3(.02,.01,.012),TE*1.3,smoothstep(.7,.8,r));c=mix(c,BK,smoothstep(1.85,2.,r));c=mix(c,CU*.6,smoothstep(2.,2.1,r));o=vec4(q.z<0.?vec3(0.):lit(c,normalize(n),p,mix(.35,1.,smoothstep(1.4,-1.,q.y*5.2)))+vec3(.9,.7,.4)*smoothstep(.35,.25,length(q.xy*5.2-vec2(-.7,.8))),1.);}`),eg=grid(48,32),eb=mesh({attrs:[{data:eg.uv,size:2}],idx:eg.idx});
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let C=4,R=2,w=W/C|0,h=Hh/R|0,n=0;
 const tile=(yaw,pitch,o={})=>{const tn=o.tn||.30,d=o.d||128,at=o.at||[0,-3,0],rx=v=>rotv(v,[1,0,0],pitch),X=rx([Math.cos(yaw),0,-Math.sin(yaw)]),Y=rx([0,1,0]),Z=rx([Math.sin(yaw),0,Math.cos(yaw)]),k=1000,T=add(add(mul(X,-at[0]*k),mul(Y,-at[1]*k)),mul(Z,-at[2]*k));T[2]-=d*k;mBasis(M,mul(X,k),mul(Y,k),mul(Z,k),T);
  gl.viewport((n%C)*w,(R-1-(n/C|0))*h,w,h);n++;frame.res.set([w,h,w/h,0]);mPV(frame.PV,[0,0,0,1],tn,w/h,d*200,d*2000);frame.key.set([...nrm(o.key||[-.55,.5,.65]),1.15]);frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.12,.042,.052,1]);frame.fog.set([.022,.011,.015,0]);frame.push();
  if(o.clay){CP.use().m4('uM',M);cm.draw();return}if(o.open)for(const s of[-1,1])eyeP.use().v3('C',[s*8.4,0,face.ze]).f('R',5.2).m4('uM',M),eb.draw();
  face.draw({M,foot:[-dot(X,T)/k,-dot(Y,T)/k],open:o.open||[0,0],lips:o.lips||0})};
 const cl_={clay:1};tile(0,0,cl_);tile(.61,0,{...cl_,at:[0,-3,-6]});tile(1.0,0,{...cl_,at:[0,-3,-8]});tile(1.4,0,{...cl_,at:[0,-3,-8]});
 tile(0,0);tile(0,0,{open:[1,1]});tile(.25,.5,{open:[1,1]});tile(-.61,0,{open:[1,1],at:[0,-3,-6]});await shoot('sheet');
 gl.viewport(0,0,W,Hh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);C=2;R=1;w=W/2|0;h=Hh;n=0;tile(0,0,{d:100});tile(0,0,{d:100,open:[1,1]});await shoot('big')}
