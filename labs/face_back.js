// uses: 12_face.js
// The retreat: from the skin beside the nose to the whole face, on one line. The surface must stay itself all the way.
async function lab(shoot){face.init();const M=m4(),tn=.5,D=[.4,1.2,3.5,9,22,50,100];
 for(let i=0;i<D.length;i++){const u=i/(D.length-1),d=D[i],e0=[7,-9.5,0];e0[2]=face.height(7,-9.5);const dir=nrm([mix(.9,0,sss(0,1,u)),mix(-.5,0,u),mix(.35,1,sss(0,.8,u))]),at=mixv(e0,[0,-3,4],sss(.3,1,u)),e=add(at,dir,d);
  mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1000));mPV(frame.PV,qLook(mul(dir,-1),[0,1,0]),tn,frame.res[2],Math.max(20,d*60),4e5);
  frame.key.set([...nrm([-.62,.55,.56]),1.2]);frame.keyC.set([1,.88,.72,.12]);frame.fog.set([.03,.007,.011,1/60000/(1+d*.4)]);frame.push();gl.clearColor(.03,.007,.011,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  face.draw({M,foot:[e[0],e[1]],reveal:ss(.25,.95,u)});await shoot(i+'')}
}
