// uses: ../labs/stubs.js 11_figures.js 20_world.js 21_pages.js 22_iris.js
async function lab(shoot){room.init();figs.init();pagesInit();irisInit(false);printsInit(false);gl.viewport(0,0,1280,720);gl.clearColor(.022,.011,.015,1);frame.res.set([1280,720,1280/720,0]);
 const M=m4(),Mb=m4(),tn=.6;
 const view=async(name,cam,look,up,o={})=>{frame.fog.set([.03,.006,.010,o.fog??.006]);frame.key.set([...nrm([-.55,.5,.5]),o.key??.8]);frame.keyC.set([1,.80,.60,.25]);frame.amb.set([.13,.05,.06,1]);frame.rim.set([.5,.05,.07,1]);frame.mode.set([1,720/(2*tn),0,0]);
  mPV(frame.PV,qLook(nrm(sub(look,cam)),up),tn,1280/720,o.n||.05,o.f||6000);frame.push();gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const c=sub(irisC(-1),cam);mBasis(M,[1,0,0],[0,1,0],[0,0,1],c);mBasis(Mb,[1,0,0],[0,1,0],[0,0,1],sub(homeC(),cam));const T=o.turn||0;
  const alt=cam[2]-IZ;const R=o.R??46;
  // near books
  book0.n=book1.n=0;const cl_=sub(cam,irisC(-1)),r=Math.hypot(cl_[0],cl_[1]),ph=Math.atan2(cl_[1],cl_[0]),Hx=[HA[0]*R0,HA[1]*R0];
  if(alt<R)for(let g=-3;g<=3;g++)for(let i=0;i<ROWS;i++){const g0=Math.round((ph-PHI0)/GP)+g,p=rowPhi(g0,i),dy=(p-ph)*r;if(Math.abs(dy)>R)continue;const j0=Math.round(Math.log(r/R0)/Math.log(QJ));for(let j=j0-20;j<=j0+20;j++){const rr=R0*Math.pow(QJ,j),x=rr*Math.cos(p),y=rr*Math.sin(p),d=Math.hypot(x-cl_[0],y-cl_[1],alt);if(d>R)continue;const m=d<14?book0:book1;if(m.n>=m.max)continue;
   m.data.set([x-Hx[0],y-Hx[1],0,rr/R0,p,H(j*7+i*3+g0*31)*40|0,i%2?-1:1,H(j*3.3+i+g0*17),.55,.75,ss(R-8,R,d),0],m.n++*12)}}
  for(const m of[book0,book1])if(m.n){bookP.use().m4('M',Mb).v4('turn',T,.5,.15,0).tex('prints',prints);m.draw()}
  rowP.use().m4('M',M).v4('turn',T,0,0,0).v2('near',alt<R?R-8:0,alt<R?R:.001);rowM.draw(rowM.count);
  aisP.use().m4('M',M);aisM.draw(aisM.count);discP.use().m4('M',M).v2('rr',615,2010).f('z',-3).f('show',o.disc??.25);discM.draw();
  boxP.use().m4('M',M);boxM.draw(boxM.max);ballP.use().m4('M',M).f('bone',.5);ballM.draw();shaftP.use().m4('M',M);shaftM.draw();console.log(name,'books',book0.n,book1.n);await shoot(name)};
 await view('a',HW(2,-3,9),HW(9,2,0),HN);await view('b',HW(-14,-20,26),HW(20,4,0),HN);await view('c',HW(0,3.7,6),HW(6,3.7,1),HN);await view('d',HW(-60,-60,90),HW(60,40,0),HN,{fog:.003});
 await view('e',HW(420,-60,40),HW(800,40,20),HN,{fog:.0012});await view('f',add(irisC(-1),[-900,-3500,3500]),irisC(-1),[0,1,0],{fog:0,n:10,f:3e4,disc:1});await view('g',add(irisC(-1),[0,0,9000]),irisC(-1),[0,1,0],{fog:0,n:100,f:6e4,disc:1});await view('h',add(irisC(-1),[0,0,60000]),irisC(-1),[0,1,0],{fog:0,n:100,f:1e5,disc:1});}
