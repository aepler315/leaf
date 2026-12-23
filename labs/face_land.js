// uses: 12_face.js
// Six grazing flights over the skin, 300-1500 world units up. Nothing here may look like a face.
async function lab(shoot){face.init();const M=m4(),tn=.62;
 const fly=async(name,x,y,h,dir,o={})=>{const up=face.normal(x,y),z=face.height(x,y)+h/1000,e=[x*1000,y*1000,z*1000];let d=nrm(dir);d=nrm(add(d,up,-dot(d,up)));d=nrm(add(d,up,o.tilt??-.12));
  mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1));mPV(frame.PV,qLook(d,add(up,o.lean||[0,0,0])),tn,frame.res[2],20,120000);
  frame.key.set([...nrm(o.key||[-.7,.45,.35]),o.ks||1.15]);frame.keyC.set([1,.88,.72,.12]);frame.amb.set([.10,.05,.06,1]);frame.rim.set([.5,.06,.08,.6]);frame.fog.set([.03,.007,.011,o.fog||1/11000]);frame.mode[0]=1;frame.push();
  gl.clearColor(.03,.007,.011,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);face.draw({M,foot:[x,y],open:[0,0],tint:o.tint??1,reveal:o.reveal??.12});await shoot(name)};
 await fly('1throat',4.5,-41,900,[-.32,1,0],{tilt:.02,fog:1/9000});
 await fly('2lips',-6.4,face.lipLine(-6.4)-.1,300,[1,-.04,0],{tilt:-.02});
 await fly('3nose',.6,-18.4,400,[-.05,1,0],{tilt:.12});
 await fly('4ridge',.3,3,500,[0,-1,0],{});
 await fly('5cheek',-15,-14,700,[1,.45,0],{});
 await fly('6lid',3.6,-1.2,300,[1,-.12,0],{tilt:-.05});
}
