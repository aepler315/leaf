// uses: 13_hand.js
// The places that broke before: nails of all five fingers from the back, the side and below; the web of the thumb; folds at 500, 1200 and 2300; the end of the arm; sleeves.
async function lab(shoot){hand.init();const W=frame.res[0],Hh=frame.res[1],M=m4(),p=hand.POSES,key=(...a)=>frame.key.set(nrm(a));frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.12,.042,.052,1]);frame.rim.set([.5,.05,.07,.6]);
 const cls=()=>{gl.viewport(0,0,W,Hh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)},N=['index','middle','ring','little','thumb'];
 const cam=(e,to,up,tn,vp,near=20)=>{const[x,y,w,h]=vp||[0,0,W,Hh];gl.viewport(x,y,w,h);frame.res[0]=w;frame.res[1]=Hh;mPV(frame.PV,qLook(nrm(sub(to,e)),up),tn,w/h,near,300000);mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1000));frame.push()};
 const at=(f,k)=>add(add(add(f.p,f.n,k[0]),f.t,k[1]),f.x,k[2]),grid_=(c,r,i)=>[(i%c)*W/c,Hh-(1+(i/c|0))*Hh/r,W/c-3,Hh/r-3];
 // nails: five fingers x three views, the eye 1500 to 3000 units off
 cls();N.forEach((n,i)=>{const q=p.flat,f=hand.frame(q,n,.86);[[[-6,-2.0,-1.6],[-1.7,.4,0],0],[[-2.6,.4,4.2],[-1.2,.3,0],1],[[-.6,5.2,1.6],[-1.2,0,0],1]].forEach(([e,t,u],j)=>{const E=at(f,e),k=f.n.map((v,a)=>-v*.55+f.t[a]*.45+f.x[a]*.7);key(...k);cam(E,at(f,t),u?mul(f.n,-1):f.t,.36,grid_(5,3,j*5+i));hand.draw({M,pose:q,tint:0})})});await shoot('nails');
 // one nail, big
 {const q=p.rest,f=hand.frame(q,'index',.86),k=f.n.map((v,a)=>-v*.5+f.t[a]*.5+f.x[a]*-.7);key(...k);cls();cam(at(f,[-5.2,-2.4,1.2]),at(f,[-1.6,.3,0]),f.t,.42);hand.draw({M,pose:q});await shoot('nail')}
 {const q=p.pinch,f=hand.frame(q,'thumb',.86),k=f.n.map((v,a)=>-v*.6+f.t[a]*.2+f.x[a]*.7);key(...k);cls();cam(at(f,[-6.5,1.4,-1.8]),at(f,[-2.0,.4,0]),mul(f.t,-1),.42);hand.draw({M,pose:q});await shoot('nail_film')}
 // folds
 {key(-.55,.3,.75);const q=p.towers;cls();const c1=hand._dbg().ch[1],al=(c1.J[1]+.46)/c1.T;[.5,1.2,2.3].forEach((d,i)=>{const f=hand.frame(q,'middle',al);cam(at(f,[d*.8,-d*.62,d*.2]),at(f,[0,.1,0]),f.t,.55,grid_(3,1,i));hand.draw({M,pose:q,tint:0})});await shoot('folds')}
 {key(-.5,.3,.8);const q=p.hold,f=hand.frame(q,'index',.46);cls();cam(at(f,[1.3,-1.6,-1.7]),at(f,[-.2,.2,0]),f.t,.5);hand.draw({M,pose:q,tint:0});await shoot('fold_bent')}
 // the web in five poses and between them
 {key(-.7,.35,.6);cls();const L=[p.flat,p.rest,p.pinch,p.hold,p.reach,p.turnpage,hand.mixPose(p.towers,p.pinch,.5,[]),hand.mixPose(p.pinch,p.rest,.5,[])];L.forEach((q,i)=>{cam([9,15,14],[6.6,12.6,1],[0,1,0],.40,grid_(4,2,i));hand.draw({M,pose:q})});await shoot('web_palm');
  key(.6,.5,-.6);cls();L.forEach((q,i)=>{cam([15,20,-7],[7,12.5,2],[0,1,0],.42,grid_(4,2,i));hand.draw({M,pose:q})});await shoot('web_back')}
 // the end of the arm, and the sleeves
 key(-.7,.4,.55);cls();['none','cuff','full'].forEach((sl,i)=>{cam([10,-4,62],[0,-8,0],[0,1,0],.32,grid_(3,1,i));hand.draw({M,pose:p.rest,tint:.2,sleeve:sl})});await shoot('arm');
 cls();cam([8,-3,20],[0,-9,0],[0,1,0],.42);hand.draw({M,pose:p.rest,tint:.2,sleeve:'cuff'});await shoot('cuff');cls();cam([8,-3,22],[0,-14,0],[0,1,0],.42);hand.draw({M,pose:p.rest,tint:.2});await shoot('armend')}
