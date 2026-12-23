// uses: 13_hand.js
// The required shots, each full frame. Timing is in hand_time.js.
async function lab(shoot){hand.init();const W=frame.res[0],Hh=frame.res[1],M=m4(),p=hand.POSES,cls=()=>gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 // orbit camera: yaw round the hand, pitch, roll in the picture plane, D = height of the frame at the hand in units
 const view=(pose,yaw,pitch,o={})=>{const tn=o.tn||.3,D=(o.D||60)/tn*500,c=o.c||[2,19,6],cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),ro=o.roll||0,cr=Math.cos(ro),sr=Math.sin(ro),k=1000,r=v=>[v[0]*cr-v[1]*sr,v[0]*sr+v[1]*cr,v[2]],bx=r([cy,sy*sp,sy*cp]),by=r([0,cp,-sp]),bz=r([-sy,cy*sp,cy*cp]),t=add(add(mul(bx,-c[0]*k),by,-c[1]*k),bz,-c[2]*k);
  mBasis(M,mul(bx,k),mul(by,k),mul(bz,k),[t[0]+(o.x||0)*k,t[1]+(o.y||0)*k,t[2]-D]);mPV(frame.PV,[0,0,0,1],tn,W/Hh,D*.05,D*3);frame.push();hand.draw({M,pose,tint:o.tint??.55,reveal:1,mirror:!!o.mirror})};
 const cam=(e,to,up,tn,near,far)=>{mPV(frame.PV,qLook(nrm(sub(to,e)),up),tn,W/Hh,near,far);mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1000));frame.push()};
 const key=(...a)=>frame.key.set(nrm(a));
 key(-.75,.5,.45);cls();view(p.towers,.45,-.08,{roll:0});await shoot('towers');
 key(.7,.55,.45);cls();view(p.rest,2.35,.12,{roll:.55,c:[2,17,6]});await shoot('rest');
 key(-.75,.45,.5);cls();view(p.pinch,-.75,.08,{roll:-.12});await shoot('pinch');
 key(.25,.85,.47);cls();view(p.reach,1.85,.15,{roll:1.2,c:[2,18,3],D:58});await shoot('reach');
 key(.75,.5,.4);cls();view(p.turnpage,2.35,.1,{roll:.7,c:[3,19,6]});await shoot('turnpage');
 key(-.35,.8,.5);cls();view(p.hold,1.25,-.12,{roll:-1.25,c:[2,17,6]});await shoot('hold');
 // low between the fingers: about 2260 world units from the nearest skin, then about 1160
 key(-.7,.35,.6);frame.fog[3]=.000045;cls();cam([3.6,24.8,3.9],[2.4,44,-3.4],[0,0,1],.62,50,200000);hand.draw({M,pose:p.towers,tint:0});await shoot('towers_low');
 cls();cam([4.35,26.5,1.9],[4.0,46,3.4],[.25,0,1],.75,50,200000);hand.draw({M,pose:p.towers,tint:0});await shoot('towers_between');frame.fog[3]=0;}
