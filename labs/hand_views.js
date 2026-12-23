// uses: 13_hand.js
// Required views: every pose full frame, three-quarter, side light, with the lab's default lighting apart from the key direction.
let lab=async function(shoot){hand.init();const W=frame.res[0],Hh=frame.res[1],M=m4();
 const cls=()=>gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const view=(pose,yaw,pitch,o={})=>{const tn=o.tn||.3,D=(o.D||58)/tn*.5*1000,c=(o.c||[2,20,6]),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),k=1000,ro=o.roll||0,cr=Math.cos(ro),sr=Math.sin(ro);let bx=[cy,sy*sp,sy*cp],by=[0,cp,-sp],bz=[-sy,cy*sp,cy*cp];const r=v=>[v[0]*cr-v[1]*sr,v[0]*sr+v[1]*cr,v[2]];bx=r(bx);by=r(by);bz=r(bz);
  const t=add(add(mul(bx,-c[0]*k),by,-c[1]*k),bz,-c[2]*k);mBasis(M,mul(bx,k),mul(by,k),mul(bz,k),[t[0]+(o.x||0)*k,t[1],t[2]-D]);mPV(frame.PV,[0,0,0,1],tn,W/Hh,D*.1,D*3);frame.push();hand.draw({M,pose,tint:o.tint??.5,reveal:o.reveal??1,mirror:!!o.mirror})};
 frame.key.set(nrm([-.75,.45,.5]));const p=hand.POSES;
 cls();view(p.pinch,-.75,.08,{roll:-.12});await shoot('pinch');
 cls();view(p.rest,-.85,.1,{roll:-.35,c:[2,16,6]});await shoot('rest')};
// second sheet: backs, nails, and the other poses
{const L0=lab;lab=async shoot=>{await L0(shoot);const W=frame.res[0],Hh=frame.res[1],M=m4(),p=hand.POSES,cls=()=>gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const view=(pose,yaw,pitch,o={})=>{const tn=.3,D=(o.D||58)/tn*.5*1000,c=(o.c||[2,20,6]),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),k=1000,ro=o.roll||0,cr=Math.cos(ro),sr=Math.sin(ro);let bx=[cy,sy*sp,sy*cp],by=[0,cp,-sp],bz=[-sy,cy*sp,cy*cp];const r=v=>[v[0]*cr-v[1]*sr,v[0]*sr+v[1]*cr,v[2]];bx=r(bx);by=r(by);bz=r(bz);
  const t=add(add(mul(bx,-c[0]*k),by,-c[1]*k),bz,-c[2]*k);mBasis(M,mul(bx,k),mul(by,k),mul(bz,k),[t[0]+(o.x||0)*k,t[1],t[2]-D]);mPV(frame.PV,[0,0,0,1],tn,W/Hh,D*.1,D*3);frame.push();hand.draw({M,pose,tint:o.tint??.5,reveal:o.reveal??1,mirror:!!o.mirror})};
 cls();view(p.reach,2.2,.15,{x:-22,roll:-.9,c:[2,20,2]});view(p.turnpage,2.7,.2,{x:24,roll:.2});await shoot('backs');
 cls();view(p.hold,.55,-.35,{x:-24});view(p.towers,.35,.05,{x:24});await shoot('holdtowers');
 frame.key.set(nrm([-.5,.6,.6]));cls();view(p.rest,2.5,.45,{D:26,c:[3,34,10],roll:.3});await shoot('nails');cls();view(p.pinch,-1.0,.1,{D:18,c:[7,24,16]});await shoot('pinchtips');
 // a sheet, 3 units wide, held by its lower edge
 {const g=grid(12,18),S=mesh({attrs:[{data:g.uv,size:2}],idx:g.idx}),PS=prog('sheet',`layout(location=0) in vec2 a;uniform vec3 uO,uX,uY,uZ;out vec3 p,n;out vec2 q;void main(){float b=.35*sin(a.y*2.6)*a.y;p=uO+uX*(a.x-.5)*3000.+uY*(a.y*4600.-420.)+uZ*b*1500.;n=normalize(uZ-uY*.35*cos(a.y*2.6));q=a;gl_Position=PV*vec4(p,1.);}`,`in vec3 p,n;in vec2 q;out vec4 o;void main(){vec3 m=normalize(n);if(dot(m,p)>0.)m=-m;vec2 e=min(q,1.-q)*vec2(3.,4.6);float w=fwidth(e.x)+fwidth(e.y),k=smoothstep(.10-w,.10+w,min(e.x,e.y));vec3 c=mix(CU,wallp(q.x*7.,fwidth(q.x*7.)),k);o=vec4(fogged(lit(c,m,p,1.),p),1.);}`);
 const sheet=pose=>{const a=hand.frame(pose,'index',hand.PINCH[0]),c=hand.pinchPoint(pose),b=hand.frame(pose,'thumb',hand.PINCH[1]),xf=v=>[M[0]*v[0]+M[4]*v[1]+M[8]*v[2],M[1]*v[0]+M[5]*v[1]+M[9]*v[2],M[2]*v[0]+M[6]*v[1]+M[10]*v[2]],n=nrm(sub(a.n,b.n)),up=nrm(add(add(a.t,b.t),n,-dot(add(a.t,b.t),n))),x=cross(up,n),o=add(xf(c),[M[12],M[13],M[14]]);PS.use().v3('uO',o).v3('uX',nrm(xf(x))).v3('uY',nrm(xf(up))).v3('uZ',nrm(xf(n)));S.draw()};
 frame.key.set(nrm([-.6,.55,.6]));cls();view(p.pinch,-.55,.75,{D:56,c:[3,20,10],roll:-.2});sheet(p.pinch);await shoot('pinchsheet');cls();view(p.pinch,-.8,.6,{D:20,c:[5,22,21]});sheet(p.pinch);await shoot('pinchsheet_near')}}}
