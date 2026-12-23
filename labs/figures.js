// uses: 11_figures.js
// node tools/lab.mjs labs/figures.js figures      (ONLY is a comma list in the first line of the body to run some shots)
const ONLY='';
let eye=[0,0,0];
const cam=(pos,at,fov=40,near=.05,far=400,up=[0,1,0])=>{eye=pos;mPV(frame.PV,qLook(nrm(sub(at,pos)),up),Math.tan(fov*Math.PI/360),frame.res[2],near,far);frame.push()};
const rel=p=>sub(p,eye);
let quadP,quadM;
const quads=[];
// flat sheets for context: centre, half-axes, kind 0 floor 1 wallpaper page 2 blank page
const sheet=(c,x,y,kind)=>quads.push([...rel(c),kind,...x,0,...y,0]);
const start=()=>{gl.clearColor(frame.fog[0],frame.fog[1],frame.fog[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);figs.begin();quads.length=0};
const finish=()=>{frame.push();quadM.n=0;for(const q of quads){quadM.data.set(q,quadM.n*12);quadM.n++}quadP.use();quadM.draw();figs.draw()};
// place a figure in world space
const F=(p,o={})=>figs.push({...o,p:rel(p),armL:o.armL?[...rel(o.armL),...(o.armL.length>3?[o.armL[3]]:[])]:null,armR:o.armR?[...rel(o.armR),...(o.armR.length>3?[o.armR[3]]:[])]:null});
async function lab(shoot){
 const want=n=>!ONLY||ONLY.split(',').includes(n);
 const t0=performance.now();figs.init();console.log('init ms',(performance.now()-t0).toFixed(0));
 const g=grid(1,1);quadM=mesh({attrs:[{data:g.uv,size:2}],idx:g.idx,inst:{vecs:3,max:64}});
 quadP=prog('labquad',`layout(location=0) in vec2 a;layout(location=1) in vec4 c;layout(location=2) in vec4 x;layout(location=3) in vec4 y;out vec3 p,n;out vec2 q;flat out float k;void main(){q=a*2.-1.;p=c.xyz+x.xyz*q.x+y.xyz*q.y;n=normalize(cross(x.xyz,y.xyz));k=c.w;q*=vec2(length(x.xyz),length(y.xyz));gl_Position=PV*vec4(p,1.);}`,
 `in vec3 p,n;in vec2 q;flat in float k;out vec4 o;void main(){vec3 m=dot(n,p)>0.?-n:n;vec3 c=k<.5?mix(CR,BK,strp(q.x*.35,fwidth(q.x*.35))):k<1.5?wallp(q.x*2.2,fwidth(q.x*2.2)):CU;o=vec4(fogged(lit(c,m,p,1.),p),1.);}`);
 const day=()=>{frame.fog.set([.022,.011,.015,.012]);frame.key.set([...nrm([-.6,.55,.62]),1.05]);frame.keyC.set([1,.88,.72,.12]);frame.amb.set([.13,.075,.085,1]);frame.rim.set([.55,.07,.09,.7]);frame.lamp.set([0,0,0,0])};
 const inspect=(c,o={})=>F(c,{fwd:[0,0,1],lean:[0,0,.55],look:nrm([.05,-.55,.83]),armL:[c[0]+.8,c[1]+3.95,c[2]+1.75],armR:[c[0]-.8,c[1]+3.95,c[2]+1.75],grip:1,...o});
 // a portrait: it has taken a page down and is considering it
 const portrait=()=>{sheet([-.35,3.95,1.62],mul(nrm([1,.10,.12]),.78),mul(nrm([-.06,.9,.45]),.49),1);
  F([0,0,0],{col:0,fwd:nrm([.05,0,1]),lean:[-.1,0,.45],look:nrm([-.22,-.62,.75]),tilt:.10,armL:[.40,3.96,1.70],armR:[-1.10,3.90,1.55],grip:1})};
 if(want('hero')){day();cam([3.1,4.5,6.3],[-.05,3.2,.45],52);start();sheet([0,0,0],[20,0,0],[0,0,-20],0);portrait();finish();await shoot('hero')}
 if(want('bust')){day();cam([2.4,5.2,3.9],[-.15,4.55,.6],44);start();portrait();finish();await shoot('bust')}
 if(want('hands')){day();cam([1.9,5.0,4.4],[0,3.9,1.5],34);start();sheet([0,3.95,1.75],[.8,0,0],[0,.45,.22],1);inspect([0,0,0],{col:0});finish();await shoot('hands')}
 if(want('poses')){day();cam([0,3.7,16.4],[0,3.15,0],42);start();sheet([0,0,0],[40,0,0],[0,0,-30],0);const X=i=>-8.6+i*3.45;
  // reading a sheet
  sheet([X(0),3.95,1.75],[.8,0,0],[0,.45,.22],1);inspect([X(0),0,0],{col:0});
  // straightening a page in a rack in front of it, seen from the side
  sheet([X(1)+2.1,3.4,0],[0,0,1],[0,1.3,0],1);F([X(1),0,0],{col:1,fwd:[1,0,0],lean:[.35,0,0],look:nrm([1,-.1,.15]),armL:[X(1)+2.1,4.2,-1],armR:[X(1)+2.1,3.4,1],grip:1,tilt:.1});
  // turning a crank
  sheet([X(2)+1.05,3.0,1.35],[.38,.40,-.15],[.05,-.05,0],2);F([X(2),0,0],{col:2,fwd:nrm([.75,0,1]),lean:[.3,0,.55],look:nrm([.6,-.55,.6]),armL:[X(2)+1.3,3.4,1.2],armR:[X(2)+.75,2.6,1.5],grip:1});
  // glancing over its shoulder at us
  F([X(3),0,0],{col:0,fwd:nrm([1,0,-.7]),look:nrm([.05,-.02,1]),tilt:-.10});
  // bowing
  F([X(4),0,0],{col:2,fwd:nrm([.8,0,.6]),lean:[2.2,0,1.6],look:nrm([.7,-.75,.5])});
  // reaching up
  sheet([X(5)+.1,6.2,1.45],[.85,0,0],[0,.36,-.42],1);F([X(5),0,0],{col:0,fwd:[0,0,1],lean:[0,0,-.1],look:nrm([.1,.65,.7]),armL:[X(5)+.95,6.2,1.45],armR:[X(5)-.75,6.2,1.45],grip:1});
  finish();await shoot('poses')}
 if(want('fold')){day();cam([-1.6,4.2,6.6],[.6,3.7,0],42);start();F([-.9,0,0],{col:0,fwd:nrm([.1,0,1]),look:nrm([-.5,-.1,1])});F([2.1,0,-.6],{col:2,fwd:nrm([-.2,0,1]),armL:[3.0,5.2,1.0],grip:.0,look:nrm([.4,.1,1])});finish();await shoot('fold')}
 if(want('reach')){day();cam([-2.4,5.6,7.4],[0,4.7,.5],44);start();sheet([.1,6.2,1.45],[.85,0,0],[0,.36,-.42],1);F([0,0,0],{col:0,fwd:[0,0,1],lean:[0,0,-.1],look:nrm([.1,.65,.7]),armL:[.95,6.2,1.45],armR:[-.75,6.2,1.45],grip:1});finish();await shoot('reach')}
 if(want('raise')){day();cam([2.2,5.6,4.2],[.5,4.7,.3],46);start();F([0,0,0],{col:1,fwd:[0,0,1],look:nrm([.6,.2,1]),armL:[1.5,5.4,.9],armR:[-1.6,3.9,1.1],grip:0});finish();await shoot('raise')}
 if(want('muffside')){day();for(const[n,c]of[['a',[-2.6,3.4,1.6]],['b',[-.6,2.0,2.6]],['c',[1.2,4.6,2.4]]]){cam(c,[0,3.15,.6],36);start();F([0,0,0],{col:0});finish();await shoot('muff'+n)}}
 if(want('trans')){day();cam([0,4.3,12.5],[0,3.9,0],36);start();for(let i=0;i<7;i++){const x=-6+i*2,w=i/6;F([x,0,0],{col:i%2?2:0,fwd:nrm([.25,0,1]),look:[Math.sin(w*TAU*.5-.2),0,Math.cos(w*TAU*.5-.2)],armR:[x-.8,4.4,1.5,w],grip:w})}finish();await shoot('trans')}
 if(want('back')){day();cam([-2.2,4.8,4.6],[0,4.3,0],46);start();F([0,0,0],{col:0,fwd:nrm([.95,0,-.35]),look:nrm([-.42,-.06,1]),tilt:-.10});finish();await shoot('back')}
 if(want('palm')){day();cam([0,4.6,5.2],[0,4.15,1.4],36);start();
  // three left hands reaching at us: open, half, closed on an edge; and the same three from the back
  [0,.5,1].forEach((g,i)=>{const x=-1.15+i*1.15;if(g==1)sheet([x+.02-.5,4.45,1.95],[.5,0,0],[0,.3,.08],1);F([x-.75,.35,.4],{lod:0,col:[0,1,2][i],fwd:[0,0,1],armL:[x+.02,4.45,1.95],grip:g,look:[0,0,1]})});finish();await shoot('palm')
  cam([1.2,5.6,1.9],[.2,4.4,1.75],40);start();[0,1].forEach((g,i)=>{const x=-.35+i*1.1;if(g==1)sheet([x-.5,4.45,1.95],[.5,0,0],[0,.3,.08],1);F([x-.75,.35,.4],{lod:0,col:0,fwd:[0,0,1],armL:[x,4.45,1.95],grip:g,look:[0,0,1]})});finish();await shoot('hand2')}
 if(want('muff')){day();cam([-.9,2.2,3.2],[0,3.2,.3],44);start();F([0,0,0],{col:0});finish();await shoot('muff')}
 if(want('crowd')){frame.fog.set([.022,.011,.015,.030]);frame.key.set([...nrm([-.7,.5,.2]),.9]);frame.keyC.set([1,.80,.62,.05]);frame.amb.set([.07,.03,.04,1]);frame.rim.set([.7,.07,.10,.8]);
  cam([0,10.5,15],[0,1.2,-10],48,.1,600);frame.lamp.set([...rel([4,5,-6]),2.2]);frame.lampC.set([1,.66,.32,5]);start();sheet([0,0,0],[90,0,0],[0,0,-90],0);
  for(let i=0;i<200;i++){const r=i/200,a=H(i)*2-1,z=5-r*70,x=a*(9+r*48),im=H(i+500)<.12;F([x,0,z],{h:5.6+H(i+90)*.9,col:im?(H(i+7)<.4?1:0):2,fwd:nrm([4-x+H(i+3)*6-3,0,-6-z+H(i+4)*6-3]),lean:[(H(i+11)-.5)*1.2,0,(H(i+12)-.5)*1.2],look:nrm([4-x,-.5-H(i+31)*2.5,-6-z]),tilt:(H(i+13)-.5)*.3})}
  finish();console.log('crowd lods',figs.drawn.join());await shoot('crowd')}
 const vast=()=>{frame.fog.set([.022,.011,.015,.00035]);frame.key.set([...nrm([-.75,.45,.45]),1]);frame.keyC.set([1,.84,.68,.08]);frame.amb.set([.09,.045,.055,1]);frame.rim.set([.6,.07,.10,.7]);frame.lamp.set([0,0,0,0])};
 if(want('hem')){vast();cam([140,25,620],[0,690,0],62,1,6000);start();sheet([0,0,0],[3000,0,0],[0,0,-3000],0);F([0,0,0],{h:1500,col:0,fwd:[0,0,1],lean:[0,0,120],look:nrm([.15,-.6,1])});F([-900,0,-500],{h:1500,col:2,fwd:nrm([.7,0,1])});F([1000,0,-600],{h:1500,col:2,fwd:nrm([-.7,0,1])});finish();await shoot('hem')}
 if(want('wall')){vast();cam([60,520,265],[-70,500,0],62,1,6000);start();F([0,0,0],{h:1500,col:0,fwd:[0,0,1]});finish();await shoot('wall')}
 if(want('wall2')){vast();cam([150,700,215],[-60,760,40],62,1,6000);start();F([0,0,0],{h:1500,col:2,fwd:[0,0,1]});finish();await shoot('wall2')}
 // the same spot on a colossal robe from 600, 250, 100 and 30 units: the sheets must subdivide without a jump
 if(want('depth')){vast();for(const d of [600,250,100,30]){cam([20,620,115+d],[-10,622,110],50,.5,6000);start();F([0,0,0],{h:1500,col:0,fwd:[0,0,1],armL:[400,500,0],armR:[-400,500,0]});finish();await shoot('depth'+d)}}
 // limits: out of reach, too close, both arms straight down, straight up, glow, a tilted ground, and back-face culling on
 if(want('limits')){day();cam([0,4.2,15],[0,3.6,0],40);start();gl.enable(gl.CULL_FACE);const X=i=>-7.8+i*2.6;
  F([X(0),0,0],{col:0,fwd:[0,0,1],armL:[X(0)+6,9,3],armR:[X(0)-1,3,1]});F([X(1),0,0],{col:1,fwd:[0,0,1],armL:[X(1)+.3,4.4,.5],armR:[X(1)-.3,4.4,.5],grip:1});
  F([X(2),0,0],{col:2,fwd:nrm([.3,0,1]),armL:[X(2)+.6,2.2,.1],armR:[X(2)-.6,2.2,.1]});F([X(3),0,0],{col:0,fwd:nrm([-.2,0,1]),armL:[X(3)+.4,7.4,.1],armR:[X(3)-.4,7.4,.1],look:[0,.9,.43]});
  F([X(4),0,0],{col:2,glow:1,fwd:nrm([-.3,0,1])});F([X(5),0,0],{col:0,up:nrm([.3,1,.1]),fwd:nrm([-.5,0,1]),lean:[-1,0,.3]});F([X(6),0,0],{col:1,fwd:nrm([-.5,0,1]),lean:[-9,0,0]});
  finish();gl.disable(gl.CULL_FACE);await shoot('limits')}
 if(want('ring')){frame.fog.set([.022,.011,.015,.02]);frame.key.set([...nrm([-.4,.35,.5]),.9]);frame.keyC.set([1,.84,.66,.25]);frame.amb.set([.13,.06,.07,1]);frame.rim.set([.6,.07,.10,.5]);cam([0,.35,0],[0,6,.001],96,.05,300,[0,0,-1]);frame.lamp.set([0,1.6,0,1.6]);frame.lampC.set([1,.72,.42,5]);start();
  for(let i=0;i<9;i++){const a=i/9*TAU+.12,x=Math.cos(a),z=Math.sin(a);F([x*4.6,0,z*4.6],{col:[0,2,0,1,2,0,2,0,2][i],fwd:[-x,0,-z],lean:[-x*2.5,0,-z*2.5],look:nrm(sub([0,.35,0],[x*2.0,5.2,z*2.0])),tilt:(H(i)-.5)*.5,armL:i==3?[-.15,3.0,-.35]:null,grip:.1,roll:-1.2})}
  finish();console.log('ring lods',figs.drawn.join());await shoot('ring')}
 if(want('lods')){day();cam([0,3.4,15],[0,3,0],34);start();for(let i=0;i<3;i++)F([-4+i*4,0,0],{lod:i,col:0,fwd:nrm([.4,0,1]),armR:[-5+i*4,3.6,1.5],grip:.3,look:nrm([.6,-.2,1])});finish();await shoot('lods')
  cam([0,3.2,20],[0,3,0],40);start();for(let i=0;i<6;i++){const x=-4.4+i*1.75;F([x,0,0],{lod:i%2,col:i<2?0:i<4?1:2,fwd:nrm([.4,0,1]),look:nrm([.6,-.2,1])})}finish();await shoot('lod01')
  cam([0,3.2,88],[0,3,0],40);start();for(let i=0;i<6;i++){const x=-4.4+i*1.75;F([x,0,0],{lod:1+i%2,col:i<2?0:i<4?1:2,fwd:nrm([.4,0,1]),look:nrm([.6,-.2,1])})}finish();await shoot('lod12')}
}
