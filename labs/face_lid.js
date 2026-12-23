// uses: 12_face.js
// The closed lid as a shell: the eyeball is drawn at every opening, also at 0, from 1, 1.6 and 7 face units. Only the true slit may show it
async function lab(shoot){face.init();const M=m4(),W=frame.res[0],Hh=frame.res[1];
 const eyeP=prog('eyeball',`layout(location=0) in vec2 a;uniform vec3 C;uniform float R;uniform mat4 uM;out vec3 q;void main(){float u=a.x*TAU,v=(a.y-.5)*PI;q=vec3(cos(v)*sin(u),sin(v),cos(v)*cos(u));gl_Position=PV*vec4((uM*vec4(C+q*R,1.)).xyz,1.);}`,
  `in vec3 q;out vec4 o;void main(){float r=length(q.xy)*5.2;o=vec4(q.z<0.?vec3(0.):r<2.?vec3(0.,.8,.7):vec3(1.,.9,.7),1.);}`),g=grid(64,48),eb=mesh({attrs:[{data:g.uv,size:2}],idx:g.idx});
 const O=[0,.01,.02,.04,.06,.1],V=[[1,-1.35],[1.6,-3.6],[7,-3]],w=W/O.length|0,h=Hh/V.length|0;gl.clearColor(.03,.006,.01,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);frame.res.set([w,h,w/h,0]);
 V.forEach(([c,y],j)=>O.forEach((o,i)=>{const x=-7.95,n=face.normal(x,y),e=[x+n[0]*c*.6,y+n[1]*c*.6,face.height(x,y)+c],d=nrm(sub([-8.6,-.9,face.height(-8.6,-.9)],e));gl.viewport(i*w,Hh-(j+1)*h,w,h);
  mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1000));mPV(frame.PV,qLook(d,[0,1,.3]),.75,w/h,20,2e5);frame.key.set([...nrm([-.55,.5,.65]),1.15]);frame.keyC.set([1,.80,.60,.16]);frame.fog.set([.03,.006,.01,0]);frame.push();eyeP.use().v3('C',[-8.4,0,face.ze]).f('R',5.2).m4('uM',M);eb.draw();face.draw({M,foot:[e[0],e[1]],open:[o,0],reveal:.6})}));
 await shoot('sheet')}
