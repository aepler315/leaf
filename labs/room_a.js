// uses: 10_room.js
// the room from the sitter's eye, plus the free views used to judge it.  VIEWS=... picks shots
async function lab(shoot){room.init();console.log('tris',room.count);
 const M=m4(),I=[[1,0,0],[0,1,0],[0,0,1]];
 const view=(o={},cam={})=>{const eye=add(ROOM_EYE,cam.d||[0,0,0]),p=-ROOM_PITCH+(cam.p||0),y=cam.y||0;const f=cam.at?nrm(sub(cam.at,eye)):[Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)];
  const s=cam.s||1;mBasis(M,[s,0,0],I[1],I[2],[-eye[0]*s,-eye[1],-eye[2]]);if(s<0)f[0]*=1;mPV(frame.PV,qLook(f,[0,1,0]),cam.tn||.62,frame.res[2],.05,100);frame.push();gl.clearColor(.022,.011,.015,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);room.draw({M,clock:23,...o})};
 view();await shoot('eye')}
