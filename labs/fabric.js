// uses: ../labs/stubs.js 11_figures.js 12_face.js 20_world.js 21_pages.js 22_iris.js 23_fabric.js 24_eye.js
async function lab(shoot){room.init();figs.init();face.init();pagesInit();eyeInit(false);const t0=performance.now();fabricInit(false);console.log('fabric init ms',performance.now()-t0|0);gl.viewport(0,0,1280,720);gl.clearColor(.012,.006,.008,1);frame.res.set([1280,720,1280/720,0]);
 const M=m4(),tn=.6,K=1000;
 const view=async(name,cam,look,o={})=>{cam=mul(cam,K);look=mul(look,K);frame.fog.set([.03,.006,.010,o.fog??2.5e-6]);frame.key.set([...nrm([-.55,.5,.65]),o.key??.9]);frame.keyC.set([1,.80,.60,.15]);frame.amb.set([.10,.035,.045,1]);frame.rim.set([.5,.05,.07,1]);frame.mode.set([1,720/(2*tn),0,0]);
  mPV(frame.PV,qLook(nrm(sub(look,cam)),[0,1,0]),tn,1280/720,200,3e6);frame.push();gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  mBasis(M,[K,0,0],[0,K,0],[0,0,K],mul(cam,-1));const T=frame.res[3];
  if(!o.noface)face.draw({M,foot:[cam[0]/K,cam[1]/K],open:[1,1]});
  clothP.use().m4('M',M).v4('sway',0,0,0,1).v4('look',.30,1.15,1,.5);garM.draw();clothP.v4('look',.55,1.1,.6,.7);ruffM.draw();clothP.v4('look',.10,1.15,1,.5).v4('sway',0,.6,40,120);hairM.draw();clothP.v4('look',.25,1.2,1,.6).v4('sway',0,0,0,1);haloM.draw();
  const LM=m4();mBasis(LM,[K,0,0],[0,K*.976,K*.217],[0,-K*.217,K*.976],sub(FU([66,-198,122]),cam));clothP.m4('M',LM).v4('look',1,1,.3,.7);lapM.draw();
  await shoot(name)};
 await view('a',[0,-60,330],[0,-95,0]);await view('b',[0,-8,150],[0,-14,0]);await view('c',[-60,-150,150],[10,-205,90]);await view('d',[10,-120,260],[30,-190,60]);await view('e',[-12,-55,40],[4,-38,0]);await view('f',[60,-20,90],[20,-24,-4])}
