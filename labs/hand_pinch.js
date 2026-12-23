// uses: 13_hand.js
// Pose workbench: candidates side by side from four sides.
async function lab(shoot){hand.init();frame.amb.set([.14,.075,.09,.4]);frame.keyC.set([1,.92,.80,.15]);frame.key.set(nrm([-.6,.5,.62]));
 const W=frame.res[0],Hh=frame.res[1],M=m4(),d=(...a)=>a.map(x=>x*Math.PI/180);
 const view=(x,y,w,h,pose,yaw,pitch,o={})=>{gl.viewport(x,y,w,h);const tn=.18,D=(o.D||58)/tn*.5*1000,c=(o.c||[2,20,6]),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),k=1000,bx=[cy,sy*sp,sy*cp],by=[0,cp,-sp],bz=[-sy,cy*sp,cy*cp],t=add(add(mul(bx,-c[0]*k),by,-c[1]*k),bz,-c[2]*k);
  mBasis(M,mul(bx,k),mul(by,k),mul(bz,k),[t[0],t[1],t[2]-D]);mPV(frame.PV,[0,0,0,1],tn,w/h,D*.2,D*3);frame.res[0]=w;frame.res[1]=h;frame.push();hand.draw({M,pose,tint:.6})};
 const C=[d(-14,0,42.7,8.7,-63.9,-5.6,-13.1,64.9,10.1,31.7,18.2,28,0,26,12,14,-3,20,8,2,-9,16,6),d(-14,0,47,-6.7,-63.3,-5.7,-13.3,38.6,-8.9,64.7,12.7,28,0,26,12,14,-3,20,8,2,-9,16,6),d(-14,0,30,5,-40,8,12,50,0,42,18,28,0,26,12,14,-3,20,8,2,-9,16,6)];
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const w=W/4,h=Hh/3;C.forEach((p,i)=>{[-.9,.4,1.5,2.6].forEach((a,j)=>view(j*w,(2-i)*h,w,h,p,a,.12))});await shoot('a')}
