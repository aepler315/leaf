// uses: 10_room.js
// close looks: ceiling corners, window corner, hands, slippers, clock
async function lab(shoot){room.init();const M=m4(),I=[[1,0,0],[0,1,0],[0,0,1]],W=frame.res[0],Hh=frame.res[1];
 const tile=(k,at,tn,o={},d=[0,0,0])=>{const w=W/3|0,h=Hh/2|0,x=(k%3)*w,y=Hh-h-(k/3|0)*h;gl.viewport(x,y,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,w,h);const eye=add(ROOM_EYE,d);mBasis(M,...I,[-eye[0],-eye[1],-eye[2]]);mPV(frame.PV,qLook(nrm(sub(at,eye)),[0,1,0]),tn,w/h,.02,100);frame.push();gl.clearColor(.022,.011,.015,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);room.draw({M,clock:23,...o});gl.disable(gl.SCISSOR_TEST)};
 tile(0,[-2.7,2.75,-5.9],.12);tile(1,[2.7,2.75,-5.9],.12);tile(2,[-3,1.6,-4.1],.24);tile(3,[-.22,.92,-1.10],.20);tile(4,[.22,.92,-1.10],.20);tile(5,[1.62,2.10,-5.96],.06);await shoot('a');
 tile(0,[-2.7,.1,-5.9],.12);tile(1,[1.42,.6,-4.22],.17);tile(2,[3,1.05,-4.1],.24);tile(3,[-1.45,.8,-3.7],.14);tile(4,[.6,.04,-3.4],.05,{lamp:1.5});tile(5,[-2.9,1.1,-4.95],.12);await shoot('b')}
