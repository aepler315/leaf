// uses: 10_room.js 11_folds.js 19_song.js 20_world.js 21_pages.js 22_iris.js 23_fabric.js 24_places.js 25_sheet.js 25_stock.js 26_city.js 27_props.js 28_arches.js 28_ride.js 29_turn.js 29_where.js 30_path.js 31_land.js 32_two.js 33_line.js 34_wheel.js 40_scene.js 45_post.js
// node tools/lab.mjs labs/steps.js
// No cuts: at every bar where the program starts or stops drawing something, nothing may spring. Four pictures round each, a thousandth of a bar apart. Between the two middle ones
// no part of the picture (16 x 9 of them) may change more than between the outer ones. It sees far more than tools/continuity.mjs, also in the dark, but it looks only here:
// a new switch has to be added to the list, to four decimals, also one that hangs on a height or an angle. The pages that turn over at 8.7-11.8 are left out: they are quick, and meant to be.
async function lab(shoot){
 const AT=[1.9,4.6,7,8,11.4876,17,17.7,19.6,20,20.5,21.5,24,24.1233,24.8416,27.976,28.122,28.3893,29.6759,30,30.7133,32,37,38.7355,38.8301,39,39.2,39.8492,40,40.1493,40.3279,41.2522,41.5999,42,
  42.1686,42.7576,42.9577,42.9648,43,43.2,43.3257,43.4322,43.5088,44,44.2346,44.2399,45,45.01,45.3173,46,46.0534,46.0841,47.3148,47.3867,47.4838,47.6102,47.6673,47.698,47.734,48.7014,49,49.0437,
  49.082,49.4355,49.4904,50.6018,51.2,51.7915,52,52.1,52.35,52.4,53.5,53.51,54,54.5,54.75,55.45,55.4826,55.5,56,57.4,57.41,57.4139,57.45,57.8237,57.9846,58,58.6,59.2948,59.3,59.3286,59.4378,
  59.7237,59.78,59.8225,60,60.2,60.557,60.8247,61.4,62.5,64.844,64.943,65.15,66,66.5,67,67.7,67.9,68,68.05,68.08,70.4,70.85,71.35,71.85,72.85,73.35,74.35,74.7,74.85,75.5359,75.5991,75.8,75.9826,
  76.2,77.3,77.6516,77.6767,77.694,77.6986,77.9392,78,78.1993,79.2,83,83.12,83.1241,83.13,84,86.12,87.3,87.867,90,91.2,91.6,91.7,91.7049,92.55,92.9875,93.45,93.478,93.5,94,94.6,95.6,95.6162,95.65,
  96,96.3,96.3939,96.4253,96.5,96.5093,97,97.2953,97.3,98.02,98.12,98.2,98.5,98.51,98.6,99.0762,99.15,99.68,99.7,100,101.4,101.45,101.5064,101.5107,102,102.0054,102.0805,102.3,102.4,102.6,102.8,
  102.8081,102.8412,102.8959,102.9,103,103.2871,103.4,103.8735,103.9,103.9042,104.0349,104.2,104.3314,104.8,105,105.1915,105.198,105.38,105.4,105.41,106,107,107.01,107.05,107.06,107.3456,107.4,107.5,
  107.51,107.7,107.7124,107.8,107.8212,107.83,108.348,108.35,108.37,108.39,108.3962,108.4,108.55,108.7211,108.88,108.9,110,110.4,111,111.25,111.3,111.34,111.4,111.55,111.6,111.9,
  112,112.2,112.2451,112.3,112.4,112.7,113,113.04,113.1,113.2,113.2174,113.2559,113.27,113.29,113.341,113.3435,113.52,113.54,113.5975,113.598,113.77,113.79,
  114.02,114.04,114.27,114.29,114.4,114.52,114.54,114.6,114.7167,114.77,114.79,114.8,114.9,115,115.02,115.04,115.98,116,116.1655,117.2,118.3,119.15,126.5,127.15,127.4,127.88,127.9,127.95,128.3,128.45],
 // small and old: the room and its own print taking over from each other. More than MOST of 255 would be new there as well
 KNOWN=[7.25,115.9],MOST=10;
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
  if(n){console.log('bar '+b+': '+n+' part(s) of the picture, by up to '+Math.max(...S).toFixed(1)+' of 255'+(KNOWN.includes(b)?', known':''));if(!KNOWN.includes(b)||Math.max(...S)>MOST)bad.push(b)}
 }
 console.log(AT.length+' places looked at');if(bad.length)throw Error('Something springs at bar '+bad.join(', '));
}
