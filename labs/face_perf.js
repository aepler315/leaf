// uses: 12_face.js
// GPU cost of one draw at the canvas size, near and far, with a timer query
async function lab(shoot){face.init();const M=m4(),X=gl.getExtension('EXT_disjoint_timer_query_webgl2');if(!X){console.log('no timer query');return}
 const run=async(name,e,dir,o)=>{mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1000));mPV(frame.PV,qLook(nrm(dir),[0,.2,1]),.6,frame.res[2],20,4e5);frame.push();const N=40,q=gl.createQuery();
  for(let i=0;i<5;i++){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);face.draw({M,foot:[e[0],e[1]],...o})}gl.beginQuery(X.TIME_ELAPSED_EXT,q);for(let i=0;i<N;i++){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);face.draw({M,foot:[e[0],e[1]],...o})}gl.endQuery(X.TIME_ELAPSED_EXT);gl.flush();
  for(let k=0;k<400&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE);k++)await new Promise(r=>setTimeout(r,10));console.log(name,(gl.getQueryParameter(q,gl.QUERY_RESULT)/N/1e6).toFixed(2)+' ms')};
 const z=face.height(-8,-12);await run('near, looking down',[-8,-12,z+1.2],[.3,.2,-1],{reveal:.2});await run('near, grazing',[-8,-12,z+.6],[1,.4,-.15],{reveal:.2});await run('whole face fills the frame',[0,-4,52],[0,0,-1],{reveal:1});
 // heights agree with the shader? sample the surface in JS and time it
 let s=0;const t=performance.now();for(let i=0;i<1e5;i++)s+=face.height((i%50)-25,(i%61)-34);console.log('JS height()',((performance.now()-t)/1e5*1e3).toFixed(2),'us',s>-1e12);console.log('ze',face.ze,'normal',face.normal(3,-9).map(v=>v.toFixed(3)).join(' '),'lids',face.lidUpper(0,0).toFixed(3),face.lidUpper(0,1).toFixed(3),face.lidLower(0,1).toFixed(3))}
