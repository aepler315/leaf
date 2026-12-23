// uses: 13_hand.js
// Honest timing: depth cleared before every draw, so every visible fragment is shaded each time.
async function lab(shoot){hand.init();const W=frame.res[0],H=frame.res[1],M=m4(),p=hand.POSES,px=new Uint8Array(4),x=gl.getExtension('WEBGL_debug_renderer_info');console.log('gpu',x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),W+'x'+H,'depthFunc',gl.getParameter(gl.DEPTH_FUNC)==gl.LEQUAL?'LEQUAL':gl.getParameter(gl.DEPTH_FUNC)==gl.LESS?'LESS':gl.getParameter(gl.DEPTH_FUNC));
 const cam=(e,to,up,tn,n,f)=>{mPV(frame.PV,qLook(nrm(sub(to,e)),up),tn,W/H,n,f);mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1000));frame.push()},sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
 const run=(name,pose,draw)=>{const go=(n,d)=>{sync();const t=performance.now();for(let i=0;i<n;i++){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(d)hand.draw({M,pose})}sync();return(performance.now()-t)/n};go(50,1);const c=go(300,0),a=[0,1,2].map(()=>go(300,1)-c).sort((x,y)=>x-y);console.log(name,'median',a[1].toFixed(3),'ms  range',a[0].toFixed(3),a[2].toFixed(3),' clear alone',c.toFixed(3))};
 cam([2,19,110],[2,19,0],[0,1,0],.3,5000,300000);run('whole hand',p.rest);
 cam([3.6,24.8,3.9],[2.4,44,-3.4],[0,0,1],.62,50,200000);run('between the fingers',p.towers);
 const a=hand.frame(p.towers,'middle',.4);cam(add(a.p,a.n,.5),a.p,[0,1,0],.62,20,200000);run('skin fills the frame, 500 off',p.towers)}
