// uses: 10_room.js 11_folds.js 19_song.js 20_world.js 21_pages.js 22_iris.js 23_fabric.js 24_places.js 25_sheet.js 25_stock.js 26_city.js 27_props.js 28_arches.js 28_ride.js 29_turn.js 29_where.js 30_path.js 31_land.js 32_two.js 33_line.js 34_wheel.js 40_scene.js 45_post.js
// node tools/lab.mjs labs/folds.js
async function lab(shoot){
 const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;
 room.init();STOCK.init();folds.init();printsInit(true);
 gl.viewport(0,0,W,H);gl.clearColor(.022,.011,.015,1);
 frame.res.set([W,H,W/H,0]);frame.mode.set([1,H,0,0]);
 mPV(frame.PV,[0,0,0,1],.52,W/H,.05,200);frame.push();
 const read=(w=W,h=H)=>{
  const a=new Uint8Array(w*h*4);
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);
  return a;
 };
 const clear=()=>gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 // Check the actual image layers before any surface deformation or lighting.
 const f=gl.createFramebuffer(),views=[];
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f);
 for(const layer of SHOTS){
  gl.framebufferTextureLayer(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,prints,2,layer);
  const pixels=read(768/4,480/4);
  if(views.some(v=>v.every((c,i)=>c===pixels[i])))throw Error('Duplicate room view '+layer);
  views.push(pixels);
 }
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.deleteFramebuffer(f);
 const L=STOCK.list();
 STOCK.rank(L,-12,12,1,2,i=>({o:[i,0,-10],top:1.6,Z:[0,0,1],d:10}),[0,1]);
 const g=STOCK.gpu(STOCK.pack(L));
 function bank(turn){clear();STOCK.draw(g,[0,0,0],0,{turn});return read()}
 const still=bank(0);await shoot('still');
 const alert=bank(1);await shoot('turned');
 if(alert.every((c,i)=>c===still[i]))throw Error('No response at a stationary viewpoint');
 const again=bank(0);
 if(again.some((c,i)=>c!==still[i]))throw Error('Seeking left a trace');
}
