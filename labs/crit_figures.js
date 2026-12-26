// uses: ../labs/legacy_figures.js
// critic's lab: angles, distances and in-between values the builder's lab does not show, plus numeric checks
const ONLY='';
let eye=[0,0,0];
const cam=(pos,at,fov=40,near=.05,far=400,up=[0,1,0])=>{eye=pos;mPV(frame.PV,qLook(nrm(sub(at,pos)),up),Math.tan(fov*Math.PI/360),frame.res[2],near,far);frame.push()};
const rel=p=>sub(p,eye);
let quadP,quadM;const quads=[];
const sheet=(c,x,y,kind)=>quads.push([...rel(c),kind,...x,0,...y,0]);
const start=()=>{gl.clearColor(frame.fog[0],frame.fog[1],frame.fog[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);figs.begin();quads.length=0};
const finish=()=>{frame.push();quadM.n=0;for(const q of quads){quadM.data.set(q,quadM.n*12);quadM.n++}quadP.use();quadM.draw();figs.draw()};
const T=a=>a?[...rel(a),...(a.length>3?[a[3]]:[])]:null;
const F=(p,o={})=>figs.push({...o,p:rel(p),armL:T(o.armL),armR:T(o.armR)});
const dir=(yaw,pitch)=>[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
async function lab(shoot){
 const want=n=>!ONLY||ONLY.split(',').includes(n);figs.init();
 const g=grid(1,1);quadM=mesh({attrs:[{data:g.uv,size:2}],idx:g.idx,inst:{vecs:3,max:64}});
 quadP=prog('labquad',`layout(location=0) in vec2 a;layout(location=1) in vec4 c;layout(location=2) in vec4 x;layout(location=3) in vec4 y;out vec3 p,n;out vec2 q;flat out float k;void main(){q=a*2.-1.;p=c.xyz+x.xyz*q.x+y.xyz*q.y;n=normalize(cross(x.xyz,y.xyz));k=c.w;q*=vec2(length(x.xyz),length(y.xyz));gl_Position=PV*vec4(p,1.);}`,
 `in vec3 p,n;in vec2 q;flat in float k;out vec4 o;void main(){vec3 m=dot(n,p)>0.?-n:n;vec3 c=k<.5?mix(CR,BK,strp(q.x*.35,fwidth(q.x*.35))):k<1.5?wallp(q.x*2.2,fwidth(q.x*2.2)):CU;o=vec4(fogged(lit(c,m,p,1.),p),1.);}`);
 const day=()=>{frame.fog.set([.022,.011,.015,.012]);frame.key.set([...nrm([-.6,.55,.62]),1.05]);frame.keyC.set([1,.88,.72,.12]);frame.amb.set([.13,.075,.085,1]);frame.rim.set([.55,.07,.09,.7]);frame.lamp.set([0,0,0,0])};
 const vast=()=>{frame.fog.set([.022,.011,.015,.00035]);frame.key.set([...nrm([-.75,.45,.45]),1]);frame.keyC.set([1,.84,.68,.08]);frame.amb.set([.09,.045,.055,1]);frame.rim.set([.6,.07,.10,.7]);frame.lamp.set([0,0,0,0])};
 const px=new Uint8Array(1280*720*4),old=new Uint8Array(1280*720*4);
 const grab=()=>{gl.readPixels(0,0,1280,720,gl.RGBA,gl.UNSIGNED_BYTE,px)};
 const diff=()=>{let s=0,m=0,c=0;for(let i=0;i<px.length;i+=4){const d=Math.abs(px[i]-old[i])+Math.abs(px[i+1]-old[i+1])+Math.abs(px[i+2]-old[i+2]);s+=d;if(d>60)c++;if(d>m)m=d}return[s/(1280*720),m,c]};
 // head turn / pitch / tilt matrix, busts only
 if(want('heads')){day();cam([0,5.3,11.5],[0,5.0,0],36);start();const Y=[-1.57,-1.05,-.52,0,.52,1.05,1.57];
  Y.forEach((y,i)=>{F([-5.4+i*1.8,1.3,0],{col:0,look:dir(y,0),lod:0});F([-5.4+i*1.8,-2.6,1.5],{col:0,look:dir([-.4,-.4,0,0,0,.4,.4][i],[.9,-.9,1.2,-1.2,0,-.5,.5][i]),tilt:[0,0,0,0,.5,.35,-.35][i],lod:0})});finish();await shoot('heads')}
 if(want('face')){day();cam([.5,5.5,2.3],[0,5.35,0],44);start();F([0,0,0],{col:0,look:nrm([.35,-.05,1]),tilt:.12});finish();await shoot('face')
  cam([.3,5.2,2.0],[0,5.25,0],44);start();F([0,0,0],{col:2,glow:.3,look:nrm([.15,-.3,1]),lean:[0,0,.6]});finish();await shoot('face2')}
 // grips in between, seen from the fingers' side and the thumb's side
 if(want('grip')){day();for(const[n,c,a]of[['a',[0,4.25,4.3],[0,3.95,1.75]],['b',[0,5.6,3.0],[0,3.95,1.75]]]){cam(c,a,46);start();[0,.25,.5,.75,1].forEach((g,i)=>{const x=-2.3+i*1.15;sheet([x-.36,3.95,1.75],[.36,0,0],[0,.32,.10],1);F([x-.8,0,0],{lod:0,col:i%3,armL:[x,3.95,1.75],armR:null,grip:g})});finish();await shoot('grip'+n)}}
 // figure's own view / over the shoulder with a sheet, and from the side
 if(want('hold')){day();const h=()=>{sheet([0,3.95,1.75],[.8,0,0],[0,.45,.22],1);F([0,0,0],{col:0,lean:[0,0,.55],look:nrm([.05,-.55,.83]),armL:[.8,3.95,1.75],armR:[-.8,3.95,1.75],grip:1})};
  cam([1.5,6.6,-2.0],[0,4.2,1.2],46);start();h();finish();await shoot('holda');cam([4.6,4.3,1.2],[0,4.1,.8],44);start();h();finish();await shoot('holdb');cam([.2,3.2,4.2],[0,4.1,.8],44);start();h();finish();await shoot('holdc')}
 // from the back, the side and above, arms at rest
 if(want('rest')){day();cam([0,5.2,9.5],[0,3.3,0],46);start();for(let i=0;i<5;i++){const a=i/4*Math.PI;F([-5+i*2.5,0,0],{col:i%2?2:0,fwd:[Math.sin(a),0,Math.cos(a)],glow:i%2?.25:0})}finish();await shoot('rest')
  cam([0,13,6],[0,3,0],40);start();for(let i=0;i<5;i++){const a=i/4*Math.PI;F([-5+i*2.5,0,0],{col:i%3,fwd:[Math.sin(a),0,Math.cos(a)]})}finish();await shoot('above')}
 // bend through its whole range
 if(want('bend')){day();cam([0,4.2,16],[0,3.0,0],44);start();[0,.1,.2,.3,.45,.6].forEach((l,i)=>F([-9.5+i*3.3,0,0],{col:i%2?1:0,fwd:[1,0,.25],lean:[l*6,0,0],look:nrm([1,-l,.3])}));finish();await shoot('benda')
  start();[[0,0,-1.6],[-1.6,0,0],[1.6,0,0],[0,0,2.4],[1.2,0,1.2],[0,0,0]].forEach((l,i)=>F([-9.5+i*3.3,0,0],{col:0,fwd:[0,0,1],lean:l}));finish();await shoot('bendb')}
 // a hand lifting something from the floor to overhead, equal steps; both arms
 if(want('lift')){day();cam([0,4.6,17],[0,3.6,0],44);start();for(let i=0;i<7;i++){const x=-9+i*3,a=-1.1+i*.42,y=4.4+Math.sin(a)*2.1,z=.3+Math.cos(a)*2.1;F([x,0,0],{col:i%2?1:0,fwd:nrm([.9,0,.6]),armL:[x+z*.83-.25,y,z*.55+.45],armR:[x+z*.83+.25,y,z*.55-.45],grip:.5})}finish();await shoot('lift')}
 // at film sizes: 80 px high, three colours, in the poses that must read, dark light
 if(want('small')){for(const[n,L]of[['small',null],['small1',1],['small2',2]]){day();cam([0,3,70],[0,3,0],40);start();for(let c=0;c<3;c++){const y=-10+c*10,X=i=>-20+i*8;const o={col:c,lod:L,glow:c==2?.3:0};
   sheet([X(0),y+3.95,1.75],[.8,0,0],[0,.45,.22],1);F([X(0),y,0],{...o,lean:[0,0,.55],look:nrm([.05,-.55,.83]),armL:[X(0)+.8,y+3.95,1.75],armR:[X(0)-.8,y+3.95,1.75],grip:1});
   F([X(1),y,0],{...o,fwd:[1,0,.3],lean:[1.6,0,.5],look:nrm([.8,-.7,.2]),armL:[X(1)+3.2,y+3.0,-.3],armR:[X(1)+3.1,y+2.6,1.1],grip:1});
   F([X(2),y,0],{...o,fwd:nrm([1,0,-.7]),look:nrm([.05,-.02,1])});F([X(3),y,0],{...o,lean:[1.4,0,2]});F([X(4),y,0],{...o,look:nrm([.1,.65,.7]),armL:[X(4)+.95,y+6.2,1.45],armR:[X(4)-.75,y+6.2,1.45],grip:1});F([X(5),y,0],o)}finish();console.log(n,'lods',figs.drawn.join());await shoot(n)}}
 // LOD swaps: same view, forced to either side of the threshold; mean diff inside the silhouette
 if(want('swap')){day();for(const[a,b,z,nm]of[[0,1,340,'01'],[1,2,95,'12']]){const d=6*720*.5/Math.tan(20*Math.PI/180)/z;for(const L of[a,b]){cam([0,3.2,d],[0,3,0],40);start();for(let i=0;i<3;i++){const s=6.3/ (z>200?1.9:.9),x=(i-1)*s*(z>200?1:.6);F([x,0,0],{lod:L,col:i,fwd:nrm([.4,0,1]),look:nrm([.6,-.2,1]),armL:i==1?[x+.9,4.4,1.6]:null,grip:.6})}finish();grab();if(L==a)old.set(px);await shoot('swap'+nm+'_'+L)}
   let s=0,c=0,la=0,lb=0;for(let i=0;i<px.length;i+=4){const A=old[i]+old[i+1]+old[i+2],B=px[i]+px[i+1]+px[i+2];if(A>30||B>30){s+=Math.abs(A-B);c++;la+=A;lb+=B}}console.log('swap',nm,'mean abs diff/channel',(s/c/3).toFixed(1),'mean level',(la/c/3).toFixed(1),'->',(lb/c/3).toFixed(1))}}
 // colossal: head, hand, sleeve, mantle at about 100 units; a black one; one from far off as a lash
 if(want('vast')){vast();const h=1500;
  cam([90,1420,215],[0,1390,0],62,1,6000);start();F([0,0,0],{h,col:0,look:nrm([.3,-.1,1])});finish();await shoot('vhead');
  cam([150,1290,60],[-20,1150,60],70,1,6000);start();F([0,0,0],{h,col:0,look:nrm([.3,-.5,1]),lean:[0,0,120]});finish();await shoot('vmantle');
  cam([180,860,520],[60,800,300],60,1,6000);start();F([0,0,0],{h,col:0,armL:[210,960,420],armR:[-210,960,420],grip:.5,lean:[0,0,150]});finish();await shoot('vhand');
  cam([-20,600,240],[30,760,0],70,1,6000);start();F([0,0,0],{h,col:2});finish();await shoot('vblack');
  cam([-20,600,240],[30,760,0],70,1,6000);start();F([0,0,0],{h,col:2,glow:.3});finish();await shoot('vblackglow');
  cam([170,8,130],[60,420,0],75,1,6000);start();F([0,0,0],{h,col:0});finish();await shoot('vfoot');
  cam([0,900,4200],[0,500,0],50,1,9000);start();for(let i=0;i<24;i++){const a=i/24*TAU;F([Math.cos(a)*2000,0,Math.sin(a)*2000],{h,col:i%4?2:0,fwd:[-Math.cos(a),0,-Math.sin(a)],lean:[-Math.cos(a)*300,0,-Math.sin(a)*300]})}finish();console.log('lashes',figs.drawn.join());await shoot('lashes')}
 // paper: does anything jump? dolly 260 -> 40 units in small equal ratio steps, then climb past the robe
 if(want('dolly')){vast();const r=[];const N=160;let p=null;for(let i=0;i<=N;i++){const d=260*Math.pow(40/260,i/N);cam([20,620,115+d],[-10,622,110],50,.5,6000);start();F([0,0,0],{h:1500,col:0});finish();grab();if(i){const[m,,c]=diff();r.push([m,c,d])}old.set(px)}
  console.log('dolly mean diff per step',r.map(x=>x[0].toFixed(1)).join(' '));
  const q=[];for(let i=0;i<=40;i++){cam([20,560+i*.8,215],[-10,562+i*.8,110],50,.5,6000);start();F([0,0,0],{h:1500,col:0});finish();grab();if(i)q.push(diff()[0].toFixed(1));old.set(px)}console.log('climb .8u/step',q.join(' '))
  for(const d of[330,180,140]){cam([20,620,115+d],[-10,622,110],50,.5,6000);start();F([0,0,0],{h:1500,col:0});finish();await shoot('d'+d)}}
 // grazing: straight up the robe, straight along the pleats
 if(want('graze')){vast();cam([0,300,175],[0,1400,60],60,1,6000);start();F([0,0,0],{h:1500,col:0});finish();await shoot('graze')}
 // other light: from behind with a lamp close by (how most of the film is lit)
 if(want('lamp')){day();frame.key.set([...nrm([.5,.5,-.8]),.5]);frame.amb.set([.05,.025,.03,1]);cam([1.5,4.6,7.6],[0,3.6,0],46);frame.lamp.set([...rel([1.6,2.6,2.8]),2.0]);frame.lampC.set([1,.66,.32,4]);start();sheet([0,0,0],[20,0,0],[0,0,-20],0);for(let i=0;i<3;i++)F([-2.6+i*2.6,0,0],{col:i,armL:[-2.6+i*2.6+.7,4.1,1.7],armR:i==1?[-.7,4.1,1.7]:null,grip:.6,look:nrm([.3,-.4,1])});finish();await shoot('lamp')}
 // second pass: closer looks at what the first pass raised
 if(want('B')){day();
  cam([0,4.4,9.6],[0,3.9,0],36);start();for(let i=0;i<6;i++){const x=-4.5+i*1.8,w=[0,.15,.3,.45,.7,1][i];F([x,0,0],{lod:0,col:i%2?1:0,lean:[0,0,.55*w],look:nrm([0,-.5*w,1]),armL:[x+.8,3.95,1.75,w],armR:[x-.8,3.95,1.75,w],grip:w})}finish();await shoot('open');
  for(const[n,c]of[['a',[1.9,5.4,3.0]],['b',[2.6,5.6,-2.4]],['c',[-2.8,5.0,1.6]]]){cam(c,[.2,4.6,.2],44);start();F([0,0,0],{lod:0,col:0,armL:[1.7,5.6,.9],armR:[-.2,5.9,1.9],grip:.2,look:nrm([.3,.2,1])});finish();await shoot('shoulder'+n)}
  cam([1.4,3.6,3.2],[0,3.4,.5],40);start();F([0,0,0],{lod:0,col:0});finish();await shoot('muffclose');
  cam([.3,3.9,2.6],[0,3.45,.5],44);start();F([0,0,0],{lod:0,col:0,armL:[1.4,4.2,1.7],grip:.4});finish();await shoot('waist');
  vast();const h=1500;
  cam([120,40,400],[-20,260,120],66,1,6000);start();sheet([0,0,0],[3000,0,0],[0,0,-3000],0);F([0,0,0],{h,col:0});finish();await shoot('hemout');
  cam([330,1010,640],[215,975,440],60,1,6000);start();F([0,0,0],{h,col:0,armL:[210,960,420],armR:[-210,960,420],grip:.6,lean:[0,0,150]});finish();await shoot('bighand');
  cam([90,1310,190],[0,1240,20],60,1,6000);start();F([0,0,0],{h,col:0});finish();await shoot('collar');
  cam([0,700,330],[0,790,120],62,1,6000);start();F([0,0,0],{h,col:0});finish();await shoot('bigmuff');
  cam([20,620,215],[-10,622,110],62,1,6000);start();F([0,0,0],{h,col:2});finish();await shoot('black100');
  frame.fog.set([.022,.011,.015,.02]);frame.key.set([...nrm([-.4,.35,.5]),.9]);frame.keyC.set([1,.84,.66,.25]);frame.amb.set([.13,.06,.07,1]);frame.rim.set([.6,.07,.10,.5]);
  cam([0,.35,0],[0,6,.001],70,.05,300,[0,0,-1]);frame.lamp.set([0,1.6,0,1.6]);frame.lampC.set([1,.72,.42,5]);start();for(let i=0;i<9;i++){const a=i/9*TAU+.3,x=Math.cos(a),z=Math.sin(a);F([x*3.6,0,z*3.6],{col:[0,2,2][i%3],fwd:[-x,0,-z],lean:[-x*2.3,0,-z*2.3],look:nrm(sub([0,.35,0],[x*1.3,5.2,z*1.3])),tilt:(H(i)-.5)*.6})}finish();await shoot('ringclose')}
 // numbers: NaN hunt, hand accuracy, elbow continuity
 if(want('num')){eye=[0,0,0];let nan=0,seed=1;const R=()=>H(seed++*1.37)*2-1;const o=figs.st;let bad='';
  for(let k=0;k<20000;k++){figs.begin();const s=k%8,f={p:[R()*9,R()*9,R()*9],h:s==7?1500:6,fwd:s==0?[0,1,0]:nrm([R(),0,R()]),up:s==1?[1,0,0]:undefined,lean:s==2?[1e-9,0,0]:s==3?[0,-5,0]:[R()*5,R(),R()*5],look:s==4?[0,-1,0]:s==5?[0,0,0]:nrm([R(),R(),R()]),tilt:R(),armL:[R()*4,R()*4+4,R()*4],armR:[R()*4,R()*4+4,R()*4,H(k)],grip:H(k+.5)};if(s==6)f.armL=[f.p[0]+.056*6,f.p[1]+.742*6,f.p[2]+.012];figs.push(f);for(let i=0;i<48;i++)if(!isFinite(o[i])){nan++;bad=bad||JSON.stringify(f);break}}
  console.log('NaN poses',nan,bad);
  // accuracy of the pinch point for reachable targets
  let worst=0,avg=0,n=0;for(let k=0;k<4000;k++){const g=H(k),t=[.4+R()*1.2,4.2+R()*1.4,1.2+R()*.9],S=[.336,4.45,0];if(len(sub(t,S))>2.2||t[2]<.6)continue;figs.begin();figs.push({p:[0,0,0],armL:t,grip:g});const E=[o[28],o[29],o[30]],W=[o[32],o[33],o[34]],Z=nrm(sub(W,E)),A=sub(E,[o[24],o[25],o[26]]),N=nrm(cross(A,sub(W,E))),b=cross(Z,N),Y=add(mul(N,Math.cos(o[35])),b,Math.sin(o[35])),P=add(add(W,Z,mix(.052,.047,g)*6),Y,mix(.004,.013,g)*6),e=len(sub(P,t));worst=Math.max(worst,e);avg+=e;n++}
  console.log('pinch error units worst',worst.toFixed(4),'mean',(avg/n).toFixed(4),'n',n);
  // continuity: target sweeps on smooth circles; largest elbow / palm step for a .02 target step
  let we=0,wp=0,ei='',pi='';for(let k=0;k<400;k++){const c=[R()*1.2+.3,4.4+R()*1.6,1+R()*1.2],u=nrm([R(),R(),R()]),v=nrm(cross(u,[R(),R(),R()])),r=.4+H(k)*1.6;let q=null;for(let i=0;i<=600;i++){const a=i/600*TAU*r/2;const t=add(add(c,u,Math.cos(a)*r),v,Math.sin(a)*r);figs.begin();figs.push({p:[0,0,0],armL:t,grip:.5});const m=[o[28],o[29],o[30],o[35]];if(q){const st=TAU*r*r/2/600,d=Math.hypot(m[0]-q[0],m[1]-q[1],m[2]-q[2])/st;let w=Math.abs(m[3]-q[3]);w=Math.min(w,TAU-w)/st;if(d>we){we=d;ei=t.map(x=>x.toFixed(2)).join()}if(w>wp){wp=w;pi=t.map(x=>x.toFixed(2)).join()}}q=m}}
  console.log('elbow speed / hand speed worst',we.toFixed(1),'at',ei,' palm rad per unit worst',wp.toFixed(1),'at',pi);
  // shoulders: yaw sweep
  let wy=0,wa=0,pv=null;for(let i=0;i<=3600;i++){const a=i/3600*TAU-Math.PI;figs.begin();figs.push({p:[0,0,0],look:[Math.sin(a),0,Math.cos(a)]});const m=[o[16],o[17],o[18]];if(pv){const d=Math.acos(cl(dot(m,pv),-1,1))/(TAU/3600);if(d>wy){wy=d;wa=a}}pv=m}console.log('head turn rate / look rate worst',wy.toFixed(1),'at yaw',(wa*180/Math.PI).toFixed(0))}
}
