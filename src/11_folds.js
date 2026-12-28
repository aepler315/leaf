// Leaves close enough to fold around the viewer. Reuse the same buffers on seeks.
const folds=(()=>{
 let batches;
 const drawn=[0,0,0],origin=[0,0,0],light=[0,1,.18,0];
 function init(){batches=[STOCK.live(96,0),STOCK.live(192,1),STOCK.live(256,2)]}
 function begin(){for(const b of batches)b.n=0}
 function push(p,up,fwd,h,w,kind,index,bend,twist,print){
  const d=len(p)/h,lod=d<2?0:d<8?1:2;
  const U=nrm(up),X=nrm(cross(U,fwd)),Z=cross(X,U);
  const a=Math.sin(twist),c=Math.cos(twist);
  batches[lod].put(add(p,U,h*.5),add(mul(X,w*c),Z,-w*a),mul(U,h*.5),add(mul(Z,w*c),X,w*a),kind,index,bend,print);
 }
 // glow: how much the prints on them still give light
 function draw(glow=.18){
  light[2]=glow;STOCK.use(origin,0,{st:light});
  for(let i=0;i<3;i++){const b=batches[i];drawn[i]=b.n;b.draw()}
 }
 return {init,begin,push,draw,drawn}
})();
