// uses: 13_hand.js
// Close views, cameras given in hand units: towers from low between the fingers, a joint at 500 world units (joint500; joint500b is 1300 off), a nail at 800.
async function lab(shoot){const T=performance.now();hand.init();console.log('init ms',(performance.now()-T).toFixed(0),'tris',hand.tris,hand.trisNear);const W=frame.res[0],Hh=frame.res[1],M=m4(),p=hand.POSES;
 const cam=(e,to,up,tn,near,far)=>{const q=qLook(nrm(sub(to,e)),up);mPV(frame.PV,q,tn,W/Hh,near,far);mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],[-e[0]*1000,-e[1]*1000,-e[2]*1000]);frame.push()};
 const cls=()=>gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const near=(pose,name,al,off,d)=>{const f=hand.frame(pose,name,al);return{f,e:add(add(f.p,f.n,d),f.x,off)}};
 // low between the fingers: 3 units off the surface between index and middle, looking up
 frame.key.set(nrm([-.7,.35,.6]));frame.fog[3]=.000012;
 cls();cam([3.9,25.5,4.6],[2.6,44,-2.2],[0,0,1],.62,50,200000);hand.draw({M,pose:p.towers,tint:.25});await shoot('towers_low');
 cls();cam([-1.5,20,9],[1.2,46,-4],[0,0,1],.62,50,200000);hand.draw({M,pose:p.towers,tint:.25});await shoot('towers_low2');
 frame.fog[3]=.00002;frame.key.set(nrm([-.55,.25,.75]));
 {const a=hand.frame(p.towers,'middle',.455),e=add(add(add(a.p,a.n,.5),a.t,-.95),a.x,.25);cls();cam(e,add(add(a.p,a.t,.9),a.n,.0),a.n,.62,20,200000);hand.draw({M,pose:p.towers,tint:.4});await shoot('joint500')}
 {const a=hand.frame(p.hold,'index',.46),e=add(add(add(a.p,a.n,.35),a.x,-2.6),a.t,-1.2);frame.key.set(nrm([-.2,.3,.9]));cls();cam(e,add(add(a.p,a.t,.5),a.n,-.8),a.n,.62,20,200000);hand.draw({M,pose:p.hold,tint:.4});await shoot('joint500b')}
 {frame.key.set(nrm([.55,.5,-.65]));const c=p.towers,q=hand.frame(c,'index',.80),n=mul(q.n,-1),top=add(q.p,n,3.05),e=add(add(add(top,n,0.532),q.t,-0.840),q.x,0.280);cls();cam(e,add(add(top,q.t,2.2),n,-.35),n,.62,20,200000);hand.draw({M,pose:c,tint:.5});await shoot('nail800')}}
