// uses: 10_room.js
// THE KEY EFFECT, proved: from the sitter's eye flat=0 and flat=1 are the same picture (difference shown x8, numbers in the log);
// from 0.4 m to the side the room is seen collapsing into a sheet.
async function lab(shoot){room.init();const M=m4(),I=[[1,0,0],[0,1,0],[0,0,1]],W=frame.res[0],Hh=frame.res[1];const f0=[0,-Math.sin(ROOM_PITCH),-Math.cos(ROOM_PITCH)];
 const view=(o,d=[0,0,0],at=null,tn=.62,vp=[0,0,W,Hh],s=1)=>{gl.viewport(...vp);gl.enable(gl.SCISSOR_TEST);gl.scissor(...vp);const eye=add(ROOM_EYE,d);mBasis(M,[s,0,0],I[1],I[2],[-eye[0]*s,-eye[1],-eye[2]]);let f=at?nrm(sub(at,eye)):f0;f=[f[0]*s,f[1],f[2]];mPV(frame.PV,qLook(f,[0,1,0]),tn,vp[2]/vp[3],.02,100);frame.push();gl.clearColor(.10,.10,.11,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);room.draw({M,clock:23,...o});gl.disable(gl.SCISSOR_TEST)};
 const grab=()=>{const a=new Uint8Array(W*Hh*4);gl.readPixels(0,0,W,Hh,gl.RGBA,gl.UNSIGNED_BYTE,a);return a};
 const show=prog('lab.diff',`out vec2 q;void main(){q=vec2(gl_VertexID%2,gl_VertexID/2)*2.;gl_Position=vec4(q*2.-1.,0.,1.);}`,`in vec2 q;uniform sampler2D t;out vec4 o;void main(){o=vec4(texture(t,q).rgb,1.);}`);const va=gl.createVertexArray();
 for(const[name,o]of[['plain',{}],['paper',{paper:.6,body:.5,chair:.4,turn:.4,blink:.5}]]){view({...o,flat:0});const a=grab();if(name=='plain')await shoot('eye0');for(const fl of[.03,.3,.7,1]){view({...o,flat:fl});const b=grab();let mx=0,s=0,n=0;const d=new Uint8Array(a.length);for(let i=0;i<a.length;i++){if(i%4==3){d[i]=255;continue}const e=Math.abs(a[i]-b[i]);d[i]=Math.min(255,e*8);s+=e;if(e>mx)mx=e;if(e>12)n++}
   console.log(name,'flat',fl,'mean difference',(s/(W*Hh*3)).toFixed(4),'of 255; max',mx,'; channels off by more than 12:',(n/(W*Hh*3)*100).toFixed(3)+'%');
   if(fl==1){if(name=='plain')await shoot('eye1');const t=tex2D(W,Hh,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,d,{filter:gl.NEAREST});gl.viewport(0,0,W,Hh);gl.disable(gl.DEPTH_TEST);show.use().tex('t',t);gl.bindVertexArray(va);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.enable(gl.DEPTH_TEST);await shoot('diff_'+name)}}}
 // a mirrored room must be the same picture the other way round, flat or not
 {const o={paper:.6,body:.5};view(o);const a=grab();for(const fl of[0,1]){view({...o,flat:fl},[0,0,0],null,.62,[0,0,W,Hh],-1);const b=grab();let s=0,n=0;for(let y=0;y<Hh;y++)for(let x=0;x<W;x++)for(let c=0;c<3;c++){const e=Math.abs(a[(y*W+x)*4+c]-b[(y*W+W-1-x)*4+c]);s+=e;if(e>12)n++}console.log('mirrored, flat',fl,'against the plain room: mean difference',(s/(W*Hh*3)).toFixed(4),'; more than 12:',(n/(W*Hh*3)*100).toFixed(3)+'%')}}
 const pc=add(ROOM_EYE,f0,ROOM_D),w=W/2|0,h=Hh/2|0,far=add(ROOM_EYE,f0,3.2);
 [0,.5,.9,1].forEach((f,i)=>view({flat:f},[.4,0,0],f<.9?far:add(ROOM_EYE,f0,1.9),.75,[(i%2)*w,Hh-h-(i/2|0)*h,w,h]));await shoot('side');
 [.2,.5,.8,1].forEach((f,i)=>view({flat:f,paper:f},[1.5,.35,.75],pc,.62,[(i%2)*w,Hh-h-(i/2|0)*h,w,h]));await shoot('side2');
 view({},[0,0,0],null,.69,[0,0,Math.round(Hh*1.6),Hh]);view({flat:1,paper:1,body:1},[0,0,0],null,.69,[Math.round(Hh*1.6),0,W-Math.round(Hh*1.6),Math.round((W-Math.round(Hh*1.6))/1.6)]);await shoot('print')}
