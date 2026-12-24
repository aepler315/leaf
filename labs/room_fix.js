// uses: 10_room.js
// one sheet for every point of the art director's review: night, day, the turning page, the turning chair, hands, no window, mirrored furniture, swaying lamp, the shutting book
async function lab(shoot){room.init();const M=m4(),I=[[1,0,0],[0,1,0],[0,0,1]],W=frame.res[0],Hh=frame.res[1];
 const cam=(vp,o={},c={})=>{const[x,y,w,h]=vp;gl.viewport(x,y,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,w,h);const eye=c.eye||add(ROOM_EYE,c.d||[0,0,0]),p=-ROOM_PITCH+(c.p||0),yw=c.y||0,f=c.at?nrm(sub(c.at,eye)):[Math.sin(yw)*Math.cos(p),Math.sin(p),-Math.cos(yw)*Math.cos(p)],s=c.mir?-1:1;
  mBasis(M,[s,0,0],I[1],I[2],[-eye[0]*s,-eye[1],-eye[2]]);mPV(frame.PV,qLook([f[0]*s,f[1],f[2]],[0,1,0]),c.tn||.62,w/h,c.n||.02,c.f||100);frame.push();const b=c.bg||[.022,.011,.015];gl.clearColor(...b,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);room.draw({M,clock:23,...o});gl.disable(gl.SCISSOR_TEST)};
 const cell=(nx,ny,k)=>{const w=W/nx|0,h=Hh/ny|0;return[(k%nx)*w,Hh-h-(k/nx|0)*h,w,h]};
 cam([0,0,W,Hh]);await shoot('eye');cam([0,0,W,Hh],{day:1,lamp:0});await shoot('day');
 [0,.06,.12,.22,.36,.5,.64,.78,.88,.94,.98,1].forEach((t,i)=>cam(cell(4,3,i),{turn:t},{at:[-1.45,.76,-3.6],tn:.62/12}));await shoot('book');
 [0,.33,.55,.7,.85,1].forEach((c,i)=>cam(cell(3,2,i),{chair:c,lamp:1.6,day:.5},{at:[1.42,.62,-4.22],tn:.16}));await shoot('chair');
 cam([0,0,W,Hh],{chair:1},{at:[1.42,.62,-4.22],tn:.2});await shoot('chairback');
 cam(cell(2,1,0),{lamp:1},{at:[-.21,.90,-1.10],tn:.18});cam(cell(2,1,1),{lamp:1},{at:[.21,.90,-1.10],tn:.18});await shoot('hands');
 cam([0,0,W,Hh],{variant:{hide:['window']},lamp:1.2});await shoot('nowindow');cam([0,0,W,Hh],{variant:{tableRight:true}});await shoot('right');
 [-.12,-.04,.04,.12].forEach((s,i)=>cam(cell(2,2,i),{sway:s},{at:[-1.3,1.1,-3.8],tn:.14}));await shoot('sway');
 // every page position against every cover position, and the book from close by
 {const T=[0,.25,.5,.75,1],S=[0,.3,.6,1];let k=0;for(const s of S)for(const u of T)cam(cell(5,4,k++),{turn:u,bookShut:s},{eye:[-1.30,1.02,-2.95],at:[-1.43,.70,-3.56],tn:.36})}await shoot('shut')}
