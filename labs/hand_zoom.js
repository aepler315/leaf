// uses: 13_hand.js
// Pops and moire: pull back from 200 world units to 200,000 in 1% steps and compare each frame with the last.
async function lab(shoot){hand.init();const W=frame.res[0],Hh=frame.res[1],M=m4(),p=hand.POSES.towers,w=W,h=Hh,A=new Uint8Array(w*h*4),B=new Uint8Array(w*h*4);frame.key.set(nrm([-.7,.35,.6]));
 const a=hand.frame(p,'middle',.33),dir=nrm([-.35,-.45,1]),out=[];let prev=null;
 for(let d=.2;d<200;d*=1.01){const e=add(a.p,dir,d);mPV(frame.PV,qLook(mul(dir,-1),[0,1,0]),.62,W/Hh,Math.max(5,d*100),d*3000+60000);mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1000));frame.push();gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);hand.draw({M,pose:p,tint:.4});
  const X=prev==A?B:A;gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,X);if(prev){let s=0,l=0;for(let i=0;i<X.length;i+=4){s+=Math.abs(X[i]-prev[i]);l+=X[i]}out.push([d,s/(w*h),l/(w*h)])}prev=X}
 const pct=q=>[...out].map(o=>o[1]).sort((x,y)=>x-y)[Math.floor(q*(out.length-1))];console.log('frame change (red, 0..255): median',pct(.5).toFixed(2),'95%',pct(.95).toFixed(2),'max',pct(1).toFixed(2));
 // a pop is a frame that changes much more than its neighbours
 const j=out.map((o,i)=>i<3||i>out.length-4?0:o[1]/((out[i-3][1]+out[i-2][1]+out[i+2][1]+out[i+3][1])/4+.2)),k=j.map((x,i)=>[x,i]).sort((x,y)=>y[0]-x[0]).slice(0,4);console.log('largest jumps against neighbours',k.map(([x,i])=>x.toFixed(2)+' at '+(out[i][0]*1000|0)).join(', '));
 console.log('mean brightness along the way',out.filter((_,i)=>i%60==0).map(o=>(o[0]*1000|0)+':'+o[2].toFixed(0)).join('  '))}
