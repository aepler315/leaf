// uses: 13_hand.js
// Stray pixels: whole hands at a distance, on black and on a pale ground, for magnifying. Counts pixels that are not a number, by drawing them over a green clear.
async function lab(shoot){hand.init();const W=frame.res[0],Hh=frame.res[1],M=m4(),p=hand.POSES;frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.12,.042,.052,1]);frame.rim.set([.5,.05,.07,.6]);
 const orb=(pose,yaw,D,vp,tint)=>{const[x,y,w,h]=vp,c=[2,19,5],e=add(c,[Math.sin(yaw)*.996,.08,Math.cos(yaw)*.996],D);gl.viewport(x,y,w,h);frame.res[0]=w;frame.res[1]=h;mPV(frame.PV,qLook(nrm(sub(c,e)),[0,1,0]),.3*Math.min(1,D/300)*.9,w/h,D*50,D*4000);mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1000));frame.push();hand.draw({M,pose,tint})};
 const go=async n=>{gl.viewport(0,0,W,Hh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);[['rest',.6],['pinch',-.75],['pinch',2.4],['hold',1.2],['towers',.4],['rest',2.6],['reach',2.0],['turnpage',2.4]].forEach(([k,y],i)=>orb(p[k],y,300,[(i%4)*W/4,i<4?Hh/2:0,W/4,Hh/2],i%2?.5:0));await shoot(n)};
 frame.key.set(nrm([-.7,.35,.6]));await go('dark');gl.clearColor(.75,.68,.55,1);await go('pale')}
