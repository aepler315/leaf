// uses: 12_face.js
// Critic's lab: API checks in numbers, then angles, distances and in-between values the builder did not show
async function lab(shoot){face.init();const M=m4();
 // ---- numbers
 {let e0=0,e1=0,ord=0,nerr=0,sym=0;for(let x=-5.2;x<=5.4;x+=.1){e0=Math.max(e0,Math.abs(face.lidUpper(x,0)-face.lidLower(x,0)));for(let o=0;o<=1;o+=.1)if(face.lidUpper(x,o)<face.lidLower(x,o)-1e-9)ord++}
  for(let i=0;i<4000;i++){const x=(H(i)-.5)*40,y=-40+H(i+.5)*66,h=.004,n=face.normal(x,y),q=nrm([-(face.height(x+h,y)-face.height(x-h,y))/2/h,-(face.height(x,y+h)-face.height(x,y-h))/2/h,1]);nerr=Math.max(nerr,len(sub(n,q)));sym=Math.max(sym,Math.abs(face.height(x,y)-face.height(-x,y)))}
  console.log('seam gap at open 0:',e0.toExponential(2),' crossed lids:',ord,' normal err:',nerr.toFixed(4),' asymmetry:',sym.toExponential(2),' ze',face.ze,'map',face.mapSize+'');
  for(const o of[0,.25,.5,.75,1]){let a=0,n=0;for(let y=-2;y<=2;y+=.02)for(let x=-2;x<=2;x+=.02)if(x*x+y*y<4){n++;if(y<face.lidUpper(x,o)&&y>face.lidLower(x,o))a++}console.log('open',o,'iris visible',(a/n*100).toFixed(1)+'%','upper',face.lidUpper(0,o).toFixed(2),'lower',face.lidLower(0,o).toFixed(2))}
  console.log('corners in/out',face.lidUpper(-5.2,1).toFixed(2),face.lidUpper(5.4,1).toFixed(2),'lipLine 0,3,6',[0,3,6].map(x=>face.lipLine(x).toFixed(2))+'');
  const col=y=>{let s='';for(const x of[0,2,4,6,8.4,11,14,17,20,23])s+=face.height(x,y).toFixed(1).padStart(7);return s};for(let y=30;y>=-44;y-=4)console.log('z y='+String(y).padStart(3),col(y));
  for(const p of[[NaN,0],[1e3,1e3],[-1e3,-1e3]])console.log('height'+p,face.height(...p))}
 // ---- eyeball stand-in (same as the builder's)
 const eyeP=prog('eyeball',`layout(location=0) in vec2 a;uniform vec3 C;uniform float R;uniform mat4 uM;out vec3 n;out vec3 p;out vec3 q;void main(){float u=a.x*TAU,v=(a.y-.5)*PI;q=vec3(cos(v)*sin(u),sin(v),cos(v)*cos(u));p=(uM*vec4(C+q*R,1.)).xyz;n=normalize(mat3(uM)*q);gl_Position=PV*vec4(p,1.);}`,
  `in vec3 n;in vec3 p;in vec3 q;out vec4 o;void main(){float r=length(q.xy)*5.2;vec3 c=mix(vec3(.02,.01,.012),TE*1.3,smoothstep(.7,.8,r));c=mix(c,BK,smoothstep(1.85,2.,r));c=mix(c,CU*.75,smoothstep(2.,2.1,r));o=vec4(q.z<0.?vec3(0.):lit(c,normalize(n),p,1.),1.);}`),g=grid(48,32),eb=mesh({attrs:[{data:g.uv,size:2}],idx:g.idx});
 // ---- portrait camera
 const shot=async(name,yaw,pitch,dist,o={})=>{const tn=o.tn||.36,R=v=>rotv(v,[1,0,0],pitch),X=R([Math.cos(yaw),0,-Math.sin(yaw)]),Y=R([0,1,0]),Z=R([Math.sin(yaw),0,Math.cos(yaw)]),at=o.at||[0,-3,0],k=1000;
  const T=add(add(mul(X,-at[0]*k),mul(Y,-at[1]*k)),mul(Z,-at[2]*k));T[2]-=dist*k;mBasis(M,mul(X,k),mul(Y,k),mul(Z,k),T);mPV(frame.PV,[0,0,0,1],tn,frame.res[2],dist*100,dist*2500);
  frame.key.set([...nrm(o.key||[-.62,.55,.56]),o.ks||1.15]);frame.keyC.set([1,.86,.68,.12]);frame.amb.set([.10,.05,.06,1]);frame.rim.set([.5,.06,.08,.6]);frame.fog.set([.022,.011,.015,0]);frame.push();gl.clearColor(.022,.011,.015,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  if(o.open&&!o.noeye)for(const s of[-1,1])if(o.open[s<0?0:1]>0)eyeP.use().v3('C',[s*8.4,0,face.ze]).f('R',5.2).m4('uM',M),eb.draw();
  face.draw({M,foot:[-(dot(X,T))/k,-(dot(Y,T))/k],open:o.open||[0,0],lips:o.lips||0,tint:o.tint??1,reveal:o.reveal??1,...(o.x||{})});await shoot(name)};
 await shot('p_prof',1.25,0,118);await shot('p_prof2',-1.0,0,118);await shot('p_up',0,-.55,118);await shot('p_down',.25,.5,118);
 await shot('p_flat',0,0,118,{key:[-.15,.3,.95]});await shot('p_right',0,0,118,{key:[.7,.35,.5]});await shot('p_below',0,0,118,{key:[-.2,-.7,.6]});await shot('p_film',0,0,95,{key:[-.55,.5,.65]});
 await shot('p_tint0',0,0,118,{tint:0});await shot('p_tint3',0,0,118,{tint:.3});
 for(const o of[.05,.15,.3,.75])await shot('o_'+o,0,0,44,{at:[0,-1,0],open:[o,o]});
 for(const o of[.02,.08,.2])await shot('on_'+o,.3,.1,7,{at:[8.4,-1.5,1.5],open:[o,o]});
 for(const d of[165,240,320,480,620,900])await shot('t_'+d,0,0,d);
 for(const r of[.15,.55,.75])await shot('r_'+r,0,0,118,{reveal:r});
 await shot('c_nose',0,-.2,26,{at:[0,-14,4]});await shot('c_brow',-.2,.1,26,{at:[-6,7,0]});await shot('c_hair',-.4,0,34,{at:[17,8,-8]});await shot('c_jaw',.4,0,34,{at:[-12,-28,-6]});
 // ---- landscapes in other places
 const fly=async(name,x,y,h,dir,o={})=>{const up=face.normal(x,y),e=[x,y,face.height(x,y)+h/1000];let d=nrm(dir);d=nrm(add(d,up,-dot(d,up)));d=nrm(add(d,up,o.tilt??-.15));
  mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1000));mPV(frame.PV,qLook(d,up),o.tn||.6,frame.res[2],20,2e5);frame.key.set([...nrm(o.key||[-.7,.45,.35]),1.15]);frame.keyC.set([1,.88,.72,.12]);frame.fog.set([.03,.007,.011,o.fog||1/12000]);frame.push();gl.clearColor(.03,.007,.011,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  face.draw({M,foot:[x,y],reveal:o.reveal??.12,...(o.x||{})});await shoot(name)};
 await fly('l_chin',1,-30,1200,[.1,1,0]);await fly('l_low',-9,-12,200,[.6,1,0]);await fly('l_lip2',3,-26,800,[-.4,1,0],{tilt:.05});await fly('l_brow',-12,9,900,[1,.1,0]);await fly('l_fore',4,15,1000,[-.6,-1,0]);await fly('l_temple',15,2,1500,[-1,.2,0]);await fly('l_nostril',2.6,-17.2,350,[-.1,1,0],{tilt:.2});await fly('l_high',-10,-14,4000,[1,.3,0],{tilt:-.35});
 // ---- a steady flight, eight neighbouring frames, 40 world units apart (one frame at film speed)
 for(let i=0;i<8;i++)await fly('m_'+i,-9+.04*i,-13+.02*i,700,[1,.5,0],{tilt:-.2});
 for(let i=0;i<4;i++)await shot('mz_'+i,0,0,118*Math.pow(1.012,i));
 // ---- the film's own eye opening: camera about one face unit off the left lid, eyeball drawn, lid just starting to move
 const lid=async(name,o,c,at,look)=>{const n=face.normal(at[0],at[1]),e=[at[0]+n[0]*c*.6,at[1]+n[1]*c*.6,face.height(at[0],at[1])+c],d=nrm(sub([look[0],look[1],face.height(look[0],look[1])],e));
  mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1000));mPV(frame.PV,qLook(d,[0,.5,.86]),.7,frame.res[2],20,2e5);frame.key.set([...nrm([-.55,.5,.65]),1.15]);frame.keyC.set([1,.80,.60,.16]);frame.fog.set([.03,.006,.01,1/60000]);frame.push();gl.clearColor(.03,.006,.01,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  if(o>0)eyeP.use().v3('C',[-8.4,0,face.ze]).f('R',5.2).m4('uM',M),eb.draw();face.draw({M,foot:[e[0],e[1]],open:[o,0],reveal:.5});await shoot(name)};
 for(const o of[0,.02,.04,.06,.1,.3])await lid('e_'+o,o,1.6,[-8.0,-3.6],[-8.6,-.2]);
}
