// uses: 10_room.js
// contact sheets: every control of the room, nine pictures at a time
async function lab(shoot){room.init();const M=m4(),I=[[1,0,0],[0,1,0],[0,0,1]],W=frame.res[0],Hh=frame.res[1];
 const tile=(n,k,o={},cam={})=>{const w=W/n|0,h=Hh/n|0,x=(k%n)*w,y=Hh-h-(k/n|0)*h;gl.viewport(x,y,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,w,h);
  const eye=add(ROOM_EYE,cam.d||[0,0,0]),p=-ROOM_PITCH+(cam.p||0),yw=cam.y||0,f=cam.at?nrm(sub(cam.at,eye)):[Math.sin(yw)*Math.cos(p),Math.sin(p),-Math.cos(yw)*Math.cos(p)];
  const s=cam.mir?-1:1;mBasis(M,[s,0,0],I[1],I[2],[-eye[0]*s,-eye[1],-eye[2]]);mPV(frame.PV,qLook(f,[0,1,0]),cam.tn||.62,W/Hh,.02,100);frame.push();gl.clearColor(.022,.011,.015,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);room.draw({M,clock:23,...o});gl.disable(gl.SCISSOR_TEST)};
 // 1: hands from above, the book turning and shutting, the blink
 tile(3,0,{day:1,lamp:2},{d:[0,.25,-.3],at:[-.19,.88,-1.13],tn:.22});tile(3,1,{day:1,lamp:2},{d:[0,.25,-.3],at:[.19,.88,-1.1],tn:.22});tile(3,2,{lamp:1.4,day:1},{at:[.6,.04,-3.4],tn:.07});
 [.12,.3,.5].forEach((t,i)=>tile(3,3+i,{turn:t},{at:[-1.4,.72,-3.6],tn:.09}));tile(3,6,{turn:.75},{at:[-1.4,.72,-3.6],tn:.09});tile(3,7,{turn:1,bookShut:.5},{at:[-1.4,.72,-3.6],tn:.09});tile(3,8,{turn:1,bookShut:1},{at:[-1.4,.72,-3.6],tn:.09});await shoot('small');
 [0,.3,.5,.65,.8,1].forEach((b,i)=>tile(3,i,{blink:b},{at:[0,1.86,-6],tn:.115}));tile(3,6,{chair:.25});tile(3,7,{chair:.6});tile(3,8,{chair:1});await shoot('blink');
 [0,.2,.4,.55,.7,.8,.9,1].forEach((p,i)=>tile(3,i,{paper:p,body:Math.max(0,p*2-1)}));tile(3,8,{paper:1,body:1,stripe:.5});await shoot('paper');
 tile(3,0,{lamp:0});tile(3,1,{lamp:.4});tile(3,2,{lamp:0,day:1});tile(3,3,{day:1});tile(3,4,{sway:.12});tile(3,5,{sway:-.12});tile(3,6,{},{mir:1});tile(3,7,{variant:{body:false,tableRight:true,chairCol:[.30,.04,.05]}});tile(3,8,{variant:{body:false,hide:['chair','table','lamp','plant','picture','clock','rug','window','door','book']}});await shoot('modes');
 tile(3,0,{},{y:-.35});tile(3,1,{},{y:.35});tile(3,2,{},{p:.2});tile(3,3,{},{p:-.2});tile(3,4,{},{d:[-.25,0,0]});tile(3,5,{},{d:[.25,.1,0]});tile(3,6,{},{d:[0,0,-.25],p:-.2});tile(3,7,{},{d:[0,.25,.25]});tile(3,8,{},{y:-.35,p:-.2,d:[.25,0,0]});await shoot('look')}
