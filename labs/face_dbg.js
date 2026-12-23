// uses: 12_face.js
// Scratch views for hunting mesh faults: low flights and steep corners
async function lab(shoot){face.init();const M=m4();
 const fly=async(name,x,y,h,dir,o={})=>{const up=face.normal(x,y),z=face.height(x,y)+h/1000,e=[x*1000,y*1000,z*1000];let d=nrm(dir);d=nrm(add(d,up,-dot(d,up)));d=nrm(add(d,up,o.tilt??-.12));
  mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1));mPV(frame.PV,qLook(d,up),o.tn||.62,frame.res[2],20,120000);frame.key.set([...nrm(o.key||[-.7,.45,.35]),o.ks||1.15]);frame.keyC.set([1,.88,.72,.12]);frame.fog.set([.03,.007,.011,o.fog||1/11000]);frame.push();
  gl.clearColor(.03,.007,.011,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);face.draw({M,foot:[x,y],reveal:o.reveal??.12});await shoot(name)};
 await fly('low',-9,-12,200,[.6,1,0],{tilt:-.15});await fly('lid',3.6,-1.2,300,[1,-.12,0],{tilt:-.05});await fly('lidz',3.6,-1.2,300,[1,-.55,0],{tilt:-.3,tn:.25});await fly('ridge',.3,3,500,[0,-1,0]);
 await fly('l300',-14,-8,300,[1,-.4,0]);await fly('l500',9,-20,500,[-.3,1,0]);await fly('fore',4,15,1000,[-.6,-1,0]);await fly('across',-12,-10,300,[-.2,1,0])}
