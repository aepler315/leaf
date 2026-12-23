// uses: 11_figures.js
// timings on the lab machine: ms of GPU+CPU for one full draw, measured with a readback fence
async function lab(shoot){
 const px=new Uint8Array(4),T0=performance.now();figs.init();mPV(frame.PV,[0,0,0,1],.45,frame.res[2],.1,3000);frame.push();figs.begin();figs.push({p:[0,-3,-9]});figs.draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);console.log('init to first pixels ms',(performance.now()-T0).toFixed(0));frame.fog.set([.022,.011,.015,.01]);
 const run=(name,n,make,cam)=>{mPV(frame.PV,qLook(nrm(cam[1]),[0,1,0]),.45,frame.res[2],.1,3000);frame.push();
  let cpu=0,best=1e9;for(let k=0;k<30;k++){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t=performance.now();figs.begin();for(let i=0;i<n;i++)figs.push(make(i));const c=performance.now();figs.draw();const d=performance.now();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const e=performance.now()-t;if(k>5){best=Math.min(best,e);cpu+=(c-t)/24}}
  console.log(name,'drawn',figs.drawn.join('/'),'total ms',best.toFixed(2),'push ms',cpu.toFixed(2))};
 console.log('triangles per LOD',figs.tris.join('/'));
 const at=(i,sp,o)=>({p:[((i%o)-o/2)*sp,-3,-8-Math.floor(i/o)*sp],fwd:[0,0,1],lean:[.3,0,.4],look:[.1,-.2,.97],armL:i%3?null:[((i%o)-o/2)*sp+.8,1,-6.3-Math.floor(i/o)*sp],col:i%3,grip:1});
 run('9 hero',9,i=>({...at(i,2,5),lod:0}),[0,[0,0,-1]]);
 run('400 auto',400,i=>at(i,2.6,20),[0,[0,0,-1]]);
 run('400 all normal',400,i=>({...at(i,2.6,20),lod:1}),[0,[0,0,-1]]);
 run('2000 far',2000,i=>({...at(i,3,40),lod:2}),[0,[0,0,-1]]);
 await shoot('a')}
