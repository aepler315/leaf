// uses: 12_face.js
// Front, three-quarter, open eyes, thumbnail. ONLY=a,b limits the shots
async function lab(shoot){face.init();const M=m4(),tn=.36;
 const eyeP=prog('eyeball',`layout(location=0) in vec2 a;uniform vec3 C;uniform float R;uniform mat4 uM;out vec3 n;out vec3 p;out vec3 q;void main(){float u=a.x*TAU,v=(a.y-.5)*PI;q=vec3(cos(v)*sin(u),sin(v),cos(v)*cos(u));p=(uM*vec4(C+q*R,1.)).xyz;n=normalize(mat3(uM)*q);gl_Position=PV*vec4(p,1.);}`,
  `in vec3 n;in vec3 p;in vec3 q;out vec4 o;void main(){float r=length(q.xy)*5.2;vec3 c=mix(vec3(.02,.01,.012),TE*1.3,smoothstep(.7,.8,r));c=mix(c,BK,smoothstep(1.85,2.,r));c=mix(c,CU*.75,smoothstep(2.,2.1,r));o=vec4(q.z<0.?vec3(0.):lit(c,normalize(n),p,mix(.35,1.,smoothstep(1.4,-1.,q.y*5.2)))+vec3(.9,.7,.4)*smoothstep(.35,.25,length(q.xy*5.2-vec2(-.7,.8))),1.);}`),g=grid(48,32),eb=mesh({attrs:[{data:g.uv,size:2}],idx:g.idx});
 const view=(yaw,pitch,dist,at=[0,-3,0])=>{const x=[Math.cos(yaw),0,-Math.sin(yaw)],z0=[Math.sin(yaw),0,Math.cos(yaw)],k=1000,y=[0,1,0],rx=v=>rotv(v,[1,0,0],pitch),X=rx(x),Y=rx(y),Z=rx(z0);
  const T=add(add(mul(X,-at[0]*k),mul(Y,-at[1]*k)),mul(Z,-at[2]*k));T[2]-=dist*k;mBasis(M,mul(X,k),mul(Y,k),mul(Z,k),T);
  mPV(frame.PV,[0,0,0,1],tn,frame.res[2],dist*200,dist*2000);const s=1/k/k;return[-(dot(X,T))*k*s+0,-(dot(Y,T))*k*s]};
 const shot=async(name,yaw,pitch,dist,o={},key=[-.62,.55,.56])=>{gl.viewport(0,0,frame.res[0],frame.res[1]);const ft=view(yaw,pitch,dist,o.at);frame.key.set([...nrm(key),o.ks||1.15]);frame.keyC.set([1,.86,.68,.12]);frame.amb.set([.10,.05,.06,o.ink??1]);frame.fog.set([.022,.011,.015,0]);frame.push();gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  if(o.open)for(const s of[-1,1])eyeP.use().v3('C',[s*8.4,0,face.ze]).f('R',5.2).m4('uM',M),eb.draw();
  face.draw({M,foot:ft,open:o.open||[0,0],lips:o.lips||0,tint:o.tint??1,reveal:o.reveal??1});if(o.post)await o.post();await shoot(name)};
 const only='__ONLY__';
 await shot('front',0,0,118);
 await shot('open',0,0,118,{open:[1,1],lips:.35});
 await shot('yawL',.61,0,118);await shot('yawR',-.61,0,118);
 await shot('eye',0,0,40,{at:[8.4,0,0],open:[1,1]});await shot('eyeC',0,0,40,{at:[8.4,0,0]});
 await shot('mouth',0,0,50,{at:[0,-20,0]});
 await shot('half',0,0,60,{at:[0,-2,0],open:[.5,.5]});await shot('rev0',0,0,118,{reveal:0});await shot('rev3',0,0,118,{reveal:.35});await shot('near0',.35,.1,9,{at:[8.4,-.5,1],open:[1,1]});await shot('near1',.35,.1,4,{at:[8.4,-1.5,1.5],open:[1,1]});await shot('wink',0,0,60,{at:[0,-2,0],open:[1,0]});await shot('lips0',0,0,40,{at:[0,-20,0]});await shot('lips1',0,0,40,{at:[0,-20,0],lips:1});await shot('mid',0,0,400);await shot('far',0,0,760);await shot('farO',0,0,760,{open:[1,1]});
}
