// uses: 10_room.js 11_folds.js 19_song.js 20_world.js 21_pages.js 22_iris.js 23_fabric.js 24_places.js 25_sheet.js 25_stock.js 26_city.js 27_props.js 28_arches.js 28_ride.js 29_turn.js 29_where.js 30_path.js 31_land.js 32_two.js 33_line.js 34_wheel.js 40_scene.js 45_post.js
// node tools/lab.mjs labs/turn.js
// The places are turned, printed and taken hold of (29_turn), but never while she can be seen, and a seek lands in the same turn:
// on the film's own grid, in calm mode, and over a short song, where the film runs fast and the view is smoothed over more of it.
async function lab(shoot){
 const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;
 buildGPU(false);
 const at=b=>{
  const a=new Uint8Array(W*H*4);renderAt(tOf(b),W,H,1,4);
  gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);return a;
 };
 const moved=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>12)n++;return 4*n/a.length};
 const same=(a,b)=>a.every((c,i)=>c===b[i]);
 // The lean is part of the stored camera path. The wheel is left out: it takes the place of the last turn, and labs/wheel.js looks after it
 const all=on=>{for(const k in WITH)WITH[k]=on;WITH.wheel=false;buildPath()},TURNS=['turning','rooms','hold','again'];
 const SEEN=[55.7,56.1,57.4, 93.7,94.1,95.6, 99.9,100.1,101.4, 105.6,106.1,107],TURNED=[48.6,60.2,76.2,80,88.4,97.4,103.2,109.4],
  GOES=[48.6,60.2,88.4,97.4,103.2,109.4]; // here it is the place itself that goes, and not only our page or the view
 for(const [how,calm,song] of [['full',false,null],['calm',true,null],['short song',false,makeMap(blankSong(130))]]){
  setSong(song);calmRates(calm);all(true);
  const seen=SEEN.map(at),turned=[];
  for(const b of TURNED){turned.push(at(b));if(how=='full')await shoot('bar'+b)}
  // backwards, so that each picture now follows another one than it did
  at(30);for(let i=TURNED.length;i--;)if(!same(at(TURNED[i]),turned[i]))throw Error('Seeking left a trace at bar '+TURNED[i]+', '+how);
  all(false);
  SEEN.forEach((b,i)=>{if(!same(at(b),seen[i]))throw Error('Something moved while she can be seen, bar '+b+', '+how)});
  // the same land, but nothing takes hold of it
  for(const k in WITH)WITH[k]=!TURNS.includes(k);WITH.wheel=false;buildPath();
  console.log(how+': changed',TURNED.map((b,i)=>{const m=moved(at(b),turned[i]);if(m<.1)throw Error('Nothing is turned at bar '+b+', '+how);return b+' '+(100*m).toFixed(0)+'%'}).join('  '));
  all(true);WITH.turning=false;
  console.log(how+': of that by the places themselves',GOES.map(b=>{const m=moved(at(b),turned[TURNED.indexOf(b)]);if(m<.05)throw Error('The place is not turned at bar '+b+', '+how);return b+' '+(100*m).toFixed(0)+'%'}).join('  '));
 }
}
