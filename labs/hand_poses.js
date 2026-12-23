// uses: 13_hand.js
// Contact sheet of every pose from two or three angles.
async function lab(shoot){hand.init();console.log('tris',hand.tris);frame.amb.set([.10,.085,.10]);frame.amb[3]=0;frame.rim[3]=.15;frame.keyC.set([1,.95,.88,.15]);frame.key.set(nrm([-.8,.45,.45]));
 const W=frame.res[0],Hh=frame.res[1],M=m4();
 const view=(x,y,w,h,pose,yaw,pitch,o={})=>{gl.viewport(x,y,w,h);const tn=.18,D=(o.D||66)/tn*.5*1000,c=(o.c||[2,18,3]),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),k=1000,bx=[cy,sy*sp,sy*cp],by=[0,cp,-sp],bz=[-sy,cy*sp,cy*cp],t=add(add(mul(bx,-c[0]*k),by,-c[1]*k),bz,-c[2]*k);
  mBasis(M,mul(bx,k),mul(by,k),mul(bz,k),[t[0],t[1],t[2]-D]);mPV(frame.PV,[0,0,0,1],tn,w/h,D*.2,D*3);frame.res[0]=w;frame.res[1]=h;frame.push();hand.draw({M,pose})};
 const names=['towers','rest','pinch','reach','turnpage','hold'];gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const w=W/6,h=Hh/3;
 names.forEach((n,i)=>{const p=hand.POSES[n];view(i*w,2*h,w,h,p,.5,.1);view(i*w,h,w,h,p,-1.0,.1);view(i*w,0,w,h,p,2.4,.1)});await shoot('a')}
