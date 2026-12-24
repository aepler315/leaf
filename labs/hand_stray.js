// uses: 13_hand.js
// Stray pixels: brighter by 40 than all eight neighbours, over twelve frames of a slow turn. They are marked in green and counted.
async function lab(shoot){hand.init();const W=frame.res[0],Hh=frame.res[1],M=m4(),p=hand.POSES;frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.12,.042,.052,1]);frame.rim.set([.5,.05,.07,.6]);frame.key.set(nrm([-.7,.35,.6]));
 const orb=(pose,yaw,D)=>{const c=[2,20,4],e=add(c,[Math.sin(yaw)*.996,.08,Math.cos(yaw)*.996],D);gl.viewport(0,0,W,Hh);mPV(frame.PV,qLook(nrm(sub(c,e)),[0,1,0]),32/D,W/Hh,D*50,D*4000);mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1000));frame.push();hand.draw({M,pose,tint:.5})};
 const A=new Uint8Array(W*Hh*4);gl.enable(gl.SCISSOR_TEST);
 for(const[n,yaw,D]of[['rest',.6,120],['pinch',-.75,300],['hold',1.2,300]]){let t=0,L=[];for(let k=0;k<12;k++){gl.scissor(0,0,W,Hh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);orb(p[n],yaw+.003*k,D);gl.readPixels(0,0,W,Hh,gl.RGBA,gl.UNSIGNED_BYTE,A);L=[];
   for(let y=1;y<Hh-1;y++)for(let x=1;x<W-1;x++){const i=(y*W+x)*4,v=A[i];if(v<50)continue;let ok=1;for(let a=-1;a<=1&&ok;a++)for(let b=-1;b<=1;b++)if((a||b)&&A[i+a*4+b*W*4]>v-40){ok=0;break}if(ok)L.push([x,y])}t+=L.length}
  console.log(n,(t/12).toFixed(1),'per frame',L.slice(0,12).map(q=>q[0]+','+(Hh-1-q[1])).join(' '));await shoot(n+'_raw');gl.clearColor(0,1,0,1);for(const[x,y]of L){gl.scissor(x-6,y-6,13,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.scissor(x-6,y+6,13,1);gl.clear(gl.COLOR_BUFFER_BIT)}gl.clearColor(.006,.003,.004,1);await shoot(n)}}
