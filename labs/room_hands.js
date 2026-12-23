// uses: 10_room.js
// the sitter's hands and the smaller objects under a bright flat light, to judge the modelling
async function lab(shoot){room.init();const M=m4(),I=[[1,0,0],[0,1,0],[0,0,1]];
 const view=(o={},cam={})=>{const eye=add(ROOM_EYE,cam.d||[0,0,0]),f=nrm(sub(cam.at,eye));mBasis(M,[1,0,0],I[1],I[2],[-eye[0],-eye[1],-eye[2]]);mPV(frame.PV,qLook(f,[0,1,0]),cam.tn||.62,frame.res[2],.02,100);frame.push();gl.clearColor(.022,.011,.015,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);room.draw({M,clock:23,...o})};
 view({day:1,lamp:3.2},{at:[-.2,.88,-1.12],tn:.2});await shoot('L');view({day:1,lamp:3.2},{at:[.22,.88,-1.1],tn:.2});await shoot('R');view({day:1,lamp:2},{at:[.6,.05,-3.4],tn:.13});await shoot('slip');view({day:1,lamp:2},{at:[1.42,.6,-4.2],tn:.22});await shoot('chair')}
