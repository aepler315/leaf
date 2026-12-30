// uses: 10_room.js 11_folds.js 19_song.js 20_world.js 21_pages.js 22_iris.js 23_fabric.js 24_places.js 25_sheet.js 25_stock.js 26_city.js 27_props.js 28_arches.js 28_ride.js 29_turn.js 29_where.js 30_path.js 31_land.js 32_two.js 33_line.js 34_wheel.js 40_scene.js 45_post.js
// node tools/lab.mjs labs/wheel.js
// The wheel (WITH.wheel, 34_wheel): it is there from 107.06 to 112.4. In its fold lies our own book, alone, until the room is there again. Behind the room that is drawn until 118.3, and until 116.7, in calm mode longer, a hair's breadth of it shows at the edge. Nowhere else is anything of it, above all not
// while she can be seen. It turns one way only, and a seek lands in the same picture.
// We go in where a page is missing and never through one, whatever is playing.
async function lab(shoot){
 const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;
 buildGPU(false);
 const at=b=>{
  const a=new Uint8Array(W*H*4);renderAt(tOf(b),W,H,1,4);
  gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);return a;
 };
 const moved=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>12)n++;return 4*n/a.length};
 const same=(a,b)=>a.every((c,i)=>c===b[i]);
 const NOT=[20,47.5,55.7,56.1,57.4, 93.7,94.1,95.6, 99.9,100.1,101.4, 105.6,106.1,107,107.05, 118.4,122],THERE=[108.1,108.7,109.4,110.2,110.8,111.2,111.6,112.1,112.6,113.2];
 for(const [how,calm,song] of [['full',false,null],['calm',true,null],['short song',false,makeMap(blankSong(130))],['long song',false,makeMap(blankSong(400))]]){
  setSong(song);calmRates(calm);WITH.wheel=true;
  // where we are, seen from its axle: along it, how far out, and which way
  const C=mirW(homeC()),A=mirD(HA),B=mirD(HB),o=new Float64Array(9);let near=1e9,when=0,back=0,last=-1e9;
  for(let b=WHEEL.FROM;b<112.4;b+=.01){
   const m=WHEEL.mid(b);back=Math.max(back,last-m);last=Math.max(last,m);
   camAt(tOf(b),o);const v=sub([o[0],o[1],o[2]],C),a=dot(v,A),r=Math.hypot(dot(v,B),dot(v,HN));if(Math.abs(a)>WHEEL.HW*1.1||r>WHEEL.R)continue;
   let e=Math.atan2(dot(v,HN),dot(v,B))-WHEEL.mid(b);e-=TAU*Math.round(e/TAU);const d=r*Math.sin(Math.min(Math.PI/2,WHEEL.room(b,r)-Math.abs(e)));if(d<near){near=d;when=b}
  }
  const turned=(WHEEL.mid(109.7)-WHEEL.mid(WHEEL.FROM))*180/Math.PI;
  console.log(how+': turned by '+turned.toFixed(0)+' degrees before we go in; no page comes nearer than '+near.toFixed(0)+' (its radius is '+WHEEL.R+'), at '+when.toFixed(2));
  if(turned<7||back>1e-6)throw Error('It does not turn, or it turns back, '+how);
  if(near<60)throw Error('We go through a page at '+when.toFixed(2)+', '+how);
  const not=NOT.map(at),there=[];
  for(const b of THERE){there.push(at(b));if(how=='full')await shoot('bar'+b)}
  at(30);for(let i=THERE.length;i--;)if(!same(at(THERE[i]),there[i]))throw Error('Seeking left a trace at bar '+THERE[i]+', '+how);
  // the wheel itself, and not only what makes way for it. From 111.7 on it leaves the picture
  const draw=WHEEL.draw;WHEEL.draw=()=>{};
  console.log(how+': of that by the wheel itself',THERE.filter(b=>b<111.7).map((b,i)=>{const m=moved(at(b),there[i]);if(m<.08)throw Error('The wheel is not drawn at bar '+b+', '+how);return b+' '+(100*m).toFixed(0)+'%'}).join('  '));
  WHEEL.draw=draw;WITH.wheel=false;
  NOT.forEach((b,i)=>{if(!same(at(b),not[i]))throw Error('Something of it is there at bar '+b+', '+how)});
  console.log(how+': changed',THERE.map((b,i)=>{const m=moved(at(b),there[i]);if(m<.15)throw Error('Nothing of it is there at bar '+b+', '+how);return b+' '+(100*m).toFixed(0)+'%'}).join('  '));
 }
}
