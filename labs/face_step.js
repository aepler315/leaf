// uses: 12_face.js
// Four neighbouring frames of a flight, to catch popping or swimming
async function lab(shoot){face.init();const M=m4(),tn=.62;
 for(let i=0;i<4;i++){const x=-13+.03*i,y=-13.4+.012*i,up=face.normal(x,y),e=[x*1000,y*1000,face.height(x,y)*1000+600],d=nrm(add(nrm([1,.45,0]),up,-.25));
  mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1));mPV(frame.PV,qLook(d,up),tn,frame.res[2],20,120000);frame.key.set([...nrm([-.7,.45,.35]),1.15]);frame.keyC.set([1,.88,.72,.12]);frame.fog.set([.03,.007,.011,1/11000]);frame.push();
  gl.clearColor(.03,.007,.011,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);face.draw({M,foot:[x,y],reveal:.1});await shoot(i+'')}
}
