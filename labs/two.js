// uses: 10_room.js 11_folds.js 19_song.js 20_world.js 21_pages.js 22_iris.js 23_fabric.js 24_places.js 25_sheet.js 25_stock.js 26_city.js 27_props.js 28_arches.js 28_ride.js 29_turn.js 29_where.js 30_path.js 31_land.js 32_two.js 33_line.js 34_wheel.js 40_scene.js 45_post.js
// node tools/lab.mjs labs/two.js
// Two places at once (WITH.two, 32_two): the last room comes apart along a crease between our knees, and only there: what is to the right of it stays the room it was,
// but for its wallpaper, which runs on a little way over rug, floor and ceiling right beside the crease.
// Before bar 116 nothing of it can be seen, a seek lands in the same picture, and our half is lifted at 119.15, 121.15 and so on and put down again as it was.
async function lab(shoot){
 const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;
 buildGPU(false);
 const at=b=>{
  const a=new Uint8Array(W*H*4);renderAt(tOf(b),W,H,1,4);
  gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);return a;
 };
 // x0, x1: only between these parts of the width
 const moved=(a,b,x0=0,x1=1)=>{let n=0,m=0;for(let y=0;y<H;y++)for(let x=Math.round(x0*W);x<Math.round(x1*W);x++){const i=4*(y*W+x);m++;if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>12)n++}return n/m};
 const same=(a,b)=>a.every((c,i)=>c===b[i]);
 // to the right of the crease L: how much of the picture has changed further off than .35, and how much closer to it
 const beyond=(a,b,L)=>{let n=0,m=0,s=0,k=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=L[0]*(x+.5)+L[1]*(y+.5)+L[2];if(d<.01)continue;
  const i=4*(y*W+x),c=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>12;if(d>.35){m++;n+=c}else{k++;s+=c}}return[m?n/m:0,k?s/k:0]};
 const pc=v=>(100*v).toFixed(0)+'%',BEFORE=[1,8.2,50,100.1,113,115.5,115.95],APART=[116.8,118.4,119.6,122.4,125.6,127.5],LIFT=[119.62,121.62,123.62,125.62],REST=[118.7,120.9,122.9,124.9,126.9];
 for(const [how,calm,song] of [['full',false,null],['calm',true,null],['short song',false,makeMap(blankSong(130))]]){
  setSong(song);calmRates(calm);WITH.two=true;
  const before=BEFORE.map(at),apart=[];
  for(const b of APART){apart.push(at(b));if(how=='full')await shoot('bar'+b)}
  at(30);for(let i=APART.length;i--;)if(!same(at(APART[i]),apart[i]))throw Error('Seeking left a trace at bar '+APART[i]+', '+how);
  // how far our half has fallen back: at rest between two lifts, and as it is held up
  const rest=REST.map(TWO.th),up=LIFT.map(TWO.th),span=a=>Math.max(...a)-Math.min(...a);
  if(span(rest)>1e-6||span(up)>.01)throw Error('It is not lifted or put down as it was, '+how);
  if(rest[0]-up[0]<(calm?.06:.2))throw Error('Nothing is lifted, '+how);
  // the other pages of the row follow one after the other, and all of them lie before it begins again
  if([118.7,121.2,123.2,125.2].some(b=>[...Array(TWO.ROWN)].some((_,k)=>TWO.up(b,k)>1e-6)))throw Error('The row is not put down again, '+how);
  WITH.two=false;
  BEFORE.forEach((b,i)=>{if(!same(at(b),before[i]))throw Error('Something of it is there too early, bar '+b+', '+how)});
  const half=APART.map((b,i)=>{const o=at(b);return[moved(o,apart[i],0,.4),...beyond(o,apart[i],TWO.line(TWO.crease(b),W,H))]});
  console.log(how+': changed on the left, right of the crease and close beside it',half.map((m,i)=>APART[i]+' '+m.map(pc).join(' ')).join('  '),'| falls back',(rest[0]*180/Math.PI).toFixed(0)+' degrees, held at',(up[0]*180/Math.PI).toFixed(0));
  if(Math.min(...half.slice(1,5).map(m=>m[0]))<.3)throw Error('The left half is still in the room, '+how);
  if(Math.max(...half.map(m=>m[1]))>.01)throw Error('The right half does not stay as it was, '+how);
 }
}
