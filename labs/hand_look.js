// uses: 13_hand.js
// The finished surface: poses in side light, thumbnails.
async function lab(shoot){hand.init();const W=frame.res[0],Hh=frame.res[1],M=m4();
 frame.key.set([...nrm([-.75,.5,.42]),1.15]);frame.keyC.set([1,.90,.74,.12]);frame.amb.set([.13,.055,.075,.6]);frame.rim.set([.55,.07,.10,.55]);
 const view=(x,y,w,h,pose,yaw,pitch,o={})=>{gl.viewport(x,y,w,h);const tn=.18,D=(o.D||66)/tn*.5*1000,c=(o.c||[2,18,3]),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),k=1000,bx=[cy,sy*sp,sy*cp],by=[0,cp,-sp],bz=[-sy,cy*sp,cy*cp],t=add(add(mul(bx,-c[0]*k),by,-c[1]*k),bz,-c[2]*k);
  mBasis(M,mul(bx,k),mul(by,k),mul(bz,k),[t[0],t[1],t[2]-D]);mPV(frame.PV,[0,0,0,1],tn,w/h,D*.2,D*3);frame.res[0]=w;frame.res[1]=h;frame.push();hand.draw({M,pose,tint:.5})};
 // a hand px pixels tall at screen position sx,sy (in half heights)
 const far=(pose,yaw,pitch,sx,sy,px)=>{const tn=.62,D=60000*Hh/(2*tn*px)*.8,cy=Math.cos(yaw),sy2=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),k=1000,bx=[cy,sy2*sp,sy2*cp],by=[0,cp,-sp],bz=[-sy2,cy*sp,cy*cp],c=[2,18,3],t=add(add(mul(bx,-c[0]*k),by,-c[1]*k),bz,-c[2]*k);
  mBasis(M,mul(bx,k),mul(by,k),mul(bz,k),[t[0]+sx*2*D*tn,t[1]+sy*2*D*tn,t[2]-D]);mPV(frame.PV,[0,0,0,1],tn,W/Hh,D*.2,D*3);frame.push();hand.draw({M,pose,tint:.5})};
 const cls=()=>{gl.viewport(0,0,W,Hh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)};
 cls();view(0,0,W/2,Hh,hand.POSES.rest,.5,.1);view(W/2,0,W/2,Hh,hand.POSES.pinch,-.9,.1);await shoot('a');
 // true thumbnails: the whole 720-line frame, the hand 80 px tall, 3 angles x 6 poses
 frame.res[0]=W;frame.res[1]=Hh;cls();for(let j=0;j<3;j++)['rest','pinch','reach','hold','towers','turnpage'].forEach((n,i)=>{far(hand.POSES[n],[.5,-1,2.4][j],.1,-.52+i*.2,.28-j*.28,80)});await shoot('thumbs')}
