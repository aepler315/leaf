// uses: 10_room.js 11_folds.js 19_song.js 20_world.js 21_pages.js 22_iris.js 23_fabric.js 24_places.js 25_sheet.js 25_stock.js 26_city.js 27_props.js 28_arches.js 28_ride.js 29_turn.js 29_where.js 30_path.js 31_land.js 32_two.js 33_line.js 34_wheel.js 40_scene.js 45_post.js
// node tools/lab.mjs labs/again.js
// The act that repeats (ONCE, US in 28_ride): every round that goes past us is like the one before it, the last one is not, and a seek lands in the same place of a round:
// on the film's own grid, in calm mode, and over a short song.
async function lab(shoot){
 const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;
 buildGPU(false);
 const at=b=>{
  const a=new Uint8Array(W*H*4);renderAt(tOf(b),W,H,1,4);
  gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);return a;
 };
 const moved=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>12)n++;return 4*n/a.length};
 const pc=v=>(100*v).toFixed(0)+'%';
 // where in a round we look, in half beats of the original: furthest back, right after the gap has passed, over the open print, stood up again
 const X=[-1,1,2.4,6];
 for(const [how,calm,song] of [['full',false,null],['calm',true,null],['short song',false,makeMap(blankSong(130))]]){
  setSong(song);calmRates(calm);
  const{q,n}=RIDE.due(),bar=(j,x)=>barAtQ(q-n*j+x*n/16);let N=0;while(bar(N+1,-1)>31)N++;   // N rounds go past us, then comes the last one
  if(N<2)throw Error('Fewer than two rounds go past us, '+how);
  const past=Array.from({length:N+1},(_,k)=>X.map(x=>at(bar(N-k,x))));
  if(how=='full')for(const j of [1,0]){at(bar(j,2.4));await shoot(j?'round':'last')}
  at(30);for(let i=X.length;i--;)if(!at(bar(1,X[i])).every((c,k)=>c===past[N-1][i][k]))throw Error('Seeking left a trace, '+how);
  const step=k=>X.map((x,i)=>moved(past[k-1][i],past[k][i])),like=Array.from({length:N-1},(_,k)=>step(k+1)),off=step(N),within=moved(past[N-1][0],past[N-1][2]);
  console.log(how+': '+N+' rounds of '+(tOf(bar(0,0))-tOf(bar(1,0))).toFixed(1)+' s. From one to the next',like.map(l=>l.map(pc).join(' ')).join(' / '),' to the last',off.map(pc).join(' '),' within one',pc(within));
  if(Math.max(...like.flat())>.15)throw Error('The rounds are not alike, '+how);
  if(Math.max(off[2],off[3])<.35)throw Error('The last round is like the others, '+how);
  if(within<.25)throw Error('Nothing happens in a round, '+how);
 }
}
