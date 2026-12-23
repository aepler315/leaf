// uses: 13_hand.js
// Strata from 200 world units to 200,000; tint and reveal; the hard bends; a mirrored pair.
async function lab(shoot){hand.init();const W=frame.res[0],Hh=frame.res[1],M=m4(),p=hand.POSES,d=(...a)=>a.map(x=>x*Math.PI/180),cls=()=>{gl.viewport(0,0,W,Hh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)};
 const setup=(e,to,up,tn,vp,near,far)=>{const[x,y,w,h]=vp;gl.viewport(x,y,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,w,h);mPV(frame.PV,qLook(nrm(sub(to,e)),up),tn,w/h,near,far);frame.res[0]=w;frame.res[1]=Hh;mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1000));frame.push()};
 const done=()=>{gl.disable(gl.SCISSOR_TEST);frame.res[0]=W;frame.res[1]=Hh};
 frame.key.set(nrm([-.7,.35,.6]));
 // one point on the middle finger's side, eight distances
 cls();const D=[.2,.5,1.4,4,11,30,80,200],a=hand.frame(p.towers,'middle',.33);D.forEach((k,i)=>{const e=add(add(a.p,nrm([-.35,-.45,1]),k),[0,0,0]);setup(e,a.p,[0,1,0],.62*.5,[(i%4)*W/4,i<4?Hh/2:0,W/4-4,Hh/2-4],Math.max(5,k*100),k*3000+60000);frame.res[1]=Hh/2;frame.push();hand.draw({M,pose:p.towers,tint:.4})});done();await shoot('distances');
 // tint
 const v=(pose,yaw,i,n,o={})=>{const k=75/.36*.5,e=[2+Math.sin(yaw)*k,20+k*.1,4+Math.cos(yaw)*k];setup(e,[2,18,4],[0,1,0],.36,[i*W/n,0,W/n,Hh],k*300,k*2000);hand.draw({M,pose,...o})};
 cls();[0,.33,.66,1].forEach((t,i)=>v(p.rest,-.75,i,4,{tint:t}));done();await shoot('tint');
 cls();[.12,.3,.5,.7,1].forEach((t,i)=>v(p.towers,.25,i,5,{tint:.2,reveal:t}));done();await shoot('reveal');
 // hard bends: a fist, a claw, full spread and hyperextension
 const fist=d(-20,0, 50,-10,-30,30,40, 80,0,100,60, 82,0,100,60, 84,0,100,60, 86,0,100,60),claw=d(-30,0, 10,10,0,30,50, -10,8,90,60, -10,0,95,60, -10,-6,95,60, -10,-12,90,60),fan=d(-40,20, -15,25,0,-10,-20, -25,14,0,-10, -25,4,0,-10, -25,-8,0,-10, -25,-20,0,-10);
 cls();[[fist,-.8],[fist,1.2],[claw,-1.1],[claw,2.2],[fan,.4]].forEach(([q,y],i)=>v(q,y,i,5,{tint:.6}));done();await shoot('bends');
 cls();v(p.hold,.5,0,2,{tint:.6});v(p.hold,-.5,1,2,{tint:.6,mirror:true});done();await shoot('mirror')}
