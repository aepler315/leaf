// uses: 13_hand.js
// Proportion check in plain clay: front, back, side, three-quarter of the rest-bind mesh, four to a sheet.
async function lab(shoot){hand.init();console.log('tris',hand.tris);frame.amb[3]=0;frame.amb.set([.16,.14,.15]);frame.rim[3]=.15;frame.keyC.set([1,.95,.88,.15]);
 const W=frame.res[0],Hh=frame.res[1],M=m4();
 const view=(x,y,w,h,pose,yaw,pitch,o={})=>{gl.viewport(x,y,w,h);const tn=.18,D=(o.D||62)/tn*.5*1000,c=(o.c||[2,20,0]);const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const X=[cy,0,-sy],Y=[sy*sp,cp,cy*sp],Z=[sy*cp,-sp,cy*cp]; // hand axes seen from a camera orbiting it
  const ax=[X[0],Y[0],Z[0]],k=1000,bx=[cy,sy*sp,sy*cp],by=[0,cp,-sp],bz=[-sy,cy*sp,cy*cp];const t=add(add(mul(bx,-c[0]*k),by,-c[1]*k),bz,-c[2]*k);mBasis(M,mul(bx,k),mul(by,k),mul(bz,k),[t[0],t[1],t[2]-D]);
  mPV(frame.PV,[0,0,0,1],tn,w/h,D*.2,D*3);frame.res[0]=w;frame.res[1]=h;frame.push();hand.draw({M,pose,reveal:1,tint:0,mirror:!!o.mirror})};
 const p=hand.POSES.flat;gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const w=W/4;
 view(0,0,w,Hh,p,0,0);view(w,0,w,Hh,p,Math.PI,0);view(2*w,0,w,Hh,p,-Math.PI/2,0);view(3*w,0,w,Hh,p,.7,.15);await shoot('a');
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const w2=W/2;view(0,0,w2,Hh,p,.15,.1,{D:26,c:[4,40,0]});view(w2,0,w2,Hh,p,Math.PI-.25,.1,{D:26,c:[4,40,0]});await shoot('b')}
