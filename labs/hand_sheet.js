// uses: 13_hand.js
// The pinch holding a sheet 3 units wide.
async function lab(shoot){hand.init();const W=frame.res[0],Hh=frame.res[1],M=m4(),p=hand.POSES.pinch;
 const g=grid(16,24),S=mesh({attrs:[{data:g.uv,size:2}],idx:g.idx}),PS=prog('sheet',`layout(location=0) in vec2 a;uniform vec3 uO,uX,uY,uZ;out vec3 p,n;out vec2 q;void main(){float y=a.y*4.6-.45,b=.16*max(0.,y)*max(0.,y)*.5;p=uO+1000.*(uX*(a.x-.5)*3.+uY*(y-b*.25)+uZ*b);n=normalize(uZ-uY*.16*max(0.,y));q=a;gl_Position=PV*vec4(p,1.);}`,`in vec3 p,n;in vec2 q;out vec4 o;void main(){vec3 m=normalize(n);if(dot(m,p)>0.)m=-m;vec2 e=min(q,1.-q)*vec2(3.,4.6);float f=min(e.x,e.y),w=fwidth(f),k=smoothstep(.12-w,.12+w,f);vec3 c=mix(CU,wallp(q.x*6.,fwidth(q.x*6.)),k);o=vec4(fogged(lit(c,m,p,1.),p),1.);}`);
 const place=(yaw,pitch,roll,D,c,x,tn)=>{const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),k=1000,cr=Math.cos(roll),sr=Math.sin(roll),r=v=>[v[0]*cr-v[1]*sr,v[0]*sr+v[1]*cr,v[2]],bx=r([cy,sy*sp,sy*cp]),by=r([0,cp,-sp]),bz=r([-sy,cy*sp,cy*cp]),t=add(add(mul(bx,-c[0]*k),by,-c[1]*k),bz,-c[2]*k);mBasis(M,mul(bx,k),mul(by,k),mul(bz,k),[t[0]+x*k,t[1],t[2]-D/tn*500])};
 const xf=v=>[M[0]*v[0]+M[4]*v[1]+M[8]*v[2],M[1]*v[0]+M[5]*v[1]+M[9]*v[2],M[2]*v[0]+M[6]*v[1]+M[10]*v[2]];
 const show=(yaw,pitch,roll,D,c,x=0,vp)=>{const[vx,vy,w,h]=vp||[0,0,W,Hh];gl.viewport(vx,vy,w,h);place(yaw,pitch,roll,D,c,x,.3);mPV(frame.PV,[0,0,0,1],.3,w/h,D/.3*50,D/.3*1500);frame.res[0]=w;frame.res[1]=h;frame.push();hand.draw({M,pose:p,tint:.6});
  const a=hand.frame(p,'index',hand.PINCH[0]),b=hand.frame(p,'thumb',hand.PINCH[1]),n=nrm(sub(a.n,b.n)),s=add(a.t,b.t),up=nrm(add(s,n,-dot(s,n))),X=cross(up,n);PS.use().v3('uO',add(xf(hand.pinchPoint(p)),[M[12],M[13],M[14]])).v3('uX',nrm(xf(X))).v3('uY',nrm(xf(up))).v3('uZ',nrm(xf(n)));S.draw()};
 frame.key.set(nrm([-.45,.75,.5]));const cls=()=>{gl.viewport(0,0,W,Hh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)};
 cls();show(-.55,-.62,-.25,50,[1,22,8]);await shoot('hold3');cls();show(-.35,-.7,0,17,[6,21,20]);await shoot('hold3near');
 cls();show(2.6,-.5,0,24,[10,14,3]);await shoot('web')}
