// uses: 10_room.js 11_folds.js 19_song.js 20_world.js 21_pages.js 22_iris.js 23_fabric.js 24_places.js 25_sheet.js 25_stock.js 26_city.js 27_props.js 28_arches.js 28_ride.js 29_turn.js 29_where.js 30_path.js 31_land.js 32_two.js 33_line.js 40_scene.js 45_post.js
// node tools/lab.mjs labs/steps.js
// No cuts: at every bar where the program starts or stops drawing something, nothing may spring. Four pictures round each, a thousandth of a bar apart. Between the two middle ones
// no part of the picture (16 x 9 of them) may change more than between the outer ones. It sees far more than tools/continuity.mjs, also in the dark, but it looks only here:
// a new switch has to be added to the list.
async function lab(shoot){
 const AT=[1.9,4.6,7,8,17,19.6,20,20.5,21.5,24,30,32,37,39,39.2,40,42,43,43.2,44,45,46,49,51.2,52,52.1,52.35,52.4,53.5,54,55.45,55.5,56,57.4,57.45,58.6,59.3,60,60.2,61.4,62.5,
  65.15,66,66.5,67,67.7,67.9,68,68.05,68.08,70.4,70.85,71.35,71.85,72.85,73.35,74.35,74.7,74.85,75.8,76.2,77.3,78,79.2,83,84,86.12,87.3,90,91.6,91.7,93.45,93.5,94,94.6,95.6,95.65,96,96.5,97,97.3,98.02,98.12,98.2,98.5,98.6,99.68,99.7,
  100,101.4,101.45,102.3,102.4,102.6,102.8,102.9,103,103.4,103.9,104.2,104.8,105,105.38,105.4,106,107,107.05,107.4,107.8,108.4,108.55,108.88,108.9,110,111,112,112.15,113,113.2,114.6,114.8,114.9,115,115.98,
  117.2,118.3,119.15,126.5,127.15,127.4,127.88,127.9,127.95,128.3,128.45],
 // small and old: the room and its own print taking over from each other
 KNOWN=[7.25,115.9,116];
 const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,GX=16,GY=9,E=.0006,bad=[];
 buildGPU(false);
 // the grain of the film changes twelve times a second, at moments of its own: here it stands still
 const v4=postP.v4;postP.v4=(name,...v)=>v4.call(postP,name,...(name=='k'?[v[0],v[1],v[2],0]:v));
 const at=b=>{
  const a=new Uint8Array(W*H*4);renderAt(tOf(b),W,H,1,4);
  gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);return a;
 };
 // how much each part of the picture has changed from p to q, 0-255
 const by=(p,q)=>{const f=new Float32Array(GX*GY);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=4*(y*W+x);f[(y*GY/H|0)*GX+(x*GX/W|0)]+=Math.abs(p[k]-q[k])+Math.abs(p[k+1]-q[k+1])+Math.abs(p[k+2]-q[k+2])}return f.map(v=>v/(3*W*H/GX/GY))};
 // how much further each part goes between the two middle ones than beside them
 const step=(b,e)=>{const P=[-3,-1,1,3].map(k=>at(b+k*e)),[A,B,C]=[0,1,2].map(j=>by(P[j],P[j+1]));return B.map((v,i)=>{const o=Math.max(A[i],C[i]);return v>2*o+.5?v-o:0})};
 for(const b of [...AT,...KNOWN.filter(b=>!AT.includes(b))]){
  let S=step(b,E);
  // Fine lines that sweep past come in little leaps as well. Those are gone when one looks closer, a real step is as large as before
  if(S.some(v=>v)){const R=step(b,E/6);S=S.map((v,i)=>R[i]?v:0)}
  const n=S.filter(v=>v).length;
  if(n){console.log('bar '+b+': '+n+' part(s) of the picture, by up to '+Math.max(...S).toFixed(1)+' of 255'+(KNOWN.includes(b)?', known':''));if(!KNOWN.includes(b))bad.push(b)}
 }
 console.log(AT.length+' places looked at');if(bad.length)throw Error('Something springs at bar '+bad.join(', '));
}
