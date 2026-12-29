// uses: 10_room.js 11_folds.js 19_song.js 20_world.js 21_pages.js 22_iris.js 23_fabric.js 24_places.js 25_sheet.js 25_stock.js 26_city.js 27_props.js 28_arches.js 28_ride.js 29_turn.js 29_where.js 30_path.js 31_land.js 32_two.js 33_line.js 34_wheel.js 40_scene.js 45_post.js
// node tools/lab.mjs labs/one.js
// One land without parts of its own (WITH.one: 31_land, 33_line, ORDER and rank in 25_stock), and no pattern either.
// The order in which the forms follow each other never comes round, and no stretch of it has more of one form than another. While she can be seen nothing of all this is there. A seek lands in the same picture.
async function lab(shoot){
 // on paper first: the forms along six sheets, longer than any in the film. It nearly comes back, as such an order does, and never quite
 const FORMS=[1,2,4,5],WIN=132;let worst=0,round=0;
 for(let s=0;s<6;s++){
  const q=(s+1)*GOLD%1,f=Array.from({length:2400},(_,c)=>ORDER(c,q)[0]),share=a=>FORMS.map(k=>a.filter(x=>x==k).length/a.length),all=share(f);
  for(let i=0;i+WIN<=f.length;i+=11){const w=share(f.slice(i,i+WIN));w.forEach((x,k)=>worst=Math.max(worst,Math.abs(x-all[k])))}
  for(let d=7;d<250;d++){let n=0;for(let i=0;i+d<f.length;i++)n+=f[i]==f[i+d];round=Math.max(round,n/(f.length-d))}
 }
 console.log('forms along a sheet: a stretch of '+WIN+' cards is off by at most '+(100*worst).toFixed(0)+' points, and laid over itself further on it agrees in at most '+(100*round).toFixed(0)+'%');
 if(worst>.15)throw Error('Some stretch has a form of its own: that would be an area');
 if(round>.80)throw Error('The order comes round: that would be a pattern');
 const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;
 buildGPU(false);
 const at=b=>{
  const a=new Uint8Array(W*H*4);renderAt(tOf(b),W,H,1,4);
  gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);return a;
 };
 const moved=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>12)n++;return 4*n/a.length};
 const same=(a,b)=>a.every((c,i)=>c===b[i]);
 const SEEN=[55.7,56.1,57.4, 93.7,94.1,95.6, 99.9,100.1,101.4, 105.6,106.1,107],THERE=[24,33,47.5,53,61.5,70,79,88.5,97,103.2,109.4];
 for(const [how,calm,song] of [['full',false,null],['calm',true,null],['short song',false,makeMap(blankSong(130))]]){
  setSong(song);calmRates(calm);WITH.one=true;WITH.wheel=false; // the wheel takes the place of the land after 107.06, and labs/wheel.js looks after it
  const seen=SEEN.map(at),land=[];
  for(const b of THERE){land.push(at(b));if(how=='full')await shoot('bar'+b)}
  at(18);for(let i=THERE.length;i--;)if(!same(at(THERE[i]),land[i]))throw Error('Seeking left a trace at bar '+THERE[i]+', '+how);
  WITH.one=false;
  SEEN.forEach((b,i)=>{if(!same(at(b),seen[i]))throw Error('Something of it is there while she can be seen, bar '+b+', '+how)});
  console.log(how+': changed',THERE.map((b,i)=>{const m=moved(at(b),land[i]);if(m<.1)throw Error('Nothing of it is there at bar '+b+', '+how);return b+' '+(100*m).toFixed(0)+'%'}).join('  '));
 }
}
