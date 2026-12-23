// uses: 10_room.js
// single-channel views of the baked light, and close-ups
async function lab(shoot){room.init();
 const M=m4(),I=[[1,0,0],[0,1,0],[0,0,1]];
 const view=(o={},cam={})=>{const eye=add(ROOM_EYE,cam.d||[0,0,0]),p=-ROOM_PITCH+(cam.p||0),y=cam.y||0;const f=cam.at?nrm(sub(cam.at,eye)):[Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)];
  mBasis(M,[1,0,0],I[1],I[2],[-eye[0],-eye[1],-eye[2]]);mPV(frame.PV,qLook(f,[0,1,0]),cam.tn||.62,frame.res[2],.05,100);frame.push();gl.clearColor(.022,.011,.015,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);room.draw({M,clock:23,...o})};
 view({lamp:0});await shoot('moon');view({lamp:0,day:1});await shoot('day');
 view({},{at:[-1.4,.85,-3.7],tn:.24});await shoot('table');view({},{at:[.9,1.5,-5],tn:.26});await shoot('chair');view({},{at:[0,.86,-1.3],tn:.34});await shoot('hands');view({},{at:[-3,1.5,-4.3],tn:.36});await shoot('window')}
