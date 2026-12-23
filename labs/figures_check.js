// uses: 11_figures.js
// close and awkward views: shoulders at every elevation, collar, cuffs, colossal details, black/crimson in the dark, LOD swaps, numbers
const ONLY='elev,up,ring,swap';
let eye=[0,0,0];
const cam=(pos,at,fov=40,near=.05,far=400,up=[0,1,0])=>{eye=pos;mPV(frame.PV,qLook(nrm(sub(at,pos)),up),Math.tan(fov*Math.PI/360),frame.res[2],near,far);frame.push()};
const rel=p=>sub(p,eye);
let quadP,quadM;const quads=[];
const sheet=(c,x,y,kind)=>quads.push([...rel(c),kind,...x,0,...y,0]);
const start=()=>{gl.clearColor(frame.fog[0],frame.fog[1],frame.fog[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);figs.begin();quads.length=0};
const finish=()=>{frame.push();quadM.n=0;for(const q of quads){quadM.data.set(q,quadM.n*12);quadM.n++}quadP.use();quadM.draw();figs.draw()};
const T=a=>a?[...rel(a),...(a.length>3?[a[3]]:[])]:null;
const F=(p,o={})=>figs.push({...o,p:rel(p),armL:T(o.armL),armR:T(o.armR)});
async function lab(shoot){
 const want=n=>!ONLY||ONLY.split(',').includes(n);figs.init();
 const g=grid(1,1);quadM=mesh({attrs:[{data:g.uv,size:2}],idx:g.idx,inst:{vecs:3,max:64}});
 quadP=prog('labquad',`layout(location=0) in vec2 a;layout(location=1) in vec4 c;layout(location=2) in vec4 x;layout(location=3) in vec4 y;out vec3 p,n;out vec2 q;flat out float k;void main(){q=a*2.-1.;p=c.xyz+x.xyz*q.x+y.xyz*q.y;n=normalize(cross(x.xyz,y.xyz));k=c.w;q*=vec2(length(x.xyz),length(y.xyz));gl_Position=PV*vec4(p,1.);}`,
 `in vec3 p,n;in vec2 q;flat in float k;out vec4 o;void main(){vec3 m=dot(n,p)>0.?-n:n;vec3 c=k<.5?mix(CR,BK,strp(q.x*.35,fwidth(q.x*.35))):k<1.5?wallp(q.x*2.2,fwidth(q.x*2.2)):CU;o=vec4(fogged(lit(c,m,p,1.),p),1.);}`);
 const day=()=>{frame.fog.set([.022,.011,.015,.012]);frame.key.set([...nrm([-.6,.55,.62]),1.05]);frame.keyC.set([1,.88,.72,.12]);frame.amb.set([.13,.075,.085,1]);frame.rim.set([.55,.07,.09,.7]);frame.lamp.set([0,0,0,0])};
 const vast=()=>{frame.fog.set([.022,.011,.015,.00035]);frame.key.set([...nrm([-.75,.45,.45]),1]);frame.keyC.set([1,.84,.68,.08]);frame.amb.set([.09,.045,.055,1]);frame.rim.set([.6,.07,.10,.7]);frame.lamp.set([0,0,0,0])};
 const px=new Uint8Array(1280*720*4),old=new Uint8Array(1280*720*4),grab=()=>gl.readPixels(0,0,1280,720,gl.RGBA,gl.UNSIGNED_BYTE,px);
 // arms at -30, 0, 45, 80 degrees: one to the side, or both forward; seen from the front, the side, the back
 if(want('elev')){day();for(const r of[0,1])for(const[n,a]of[['front',.3],['side',1.2],['back',2.8]]){const f=[Math.sin(a),0,Math.cos(a)],l=[Math.cos(a),0,-Math.sin(a)];cam([0,4.9,11],[0,4.6,0],32);start();
   [-30,0,45,80].forEach((e,i)=>{const b=[-4.5+i*2.9,0,0],E=e*Math.PI/180,S=add(add(b,l,.34),[0,4.45,0]),d=add(add(mul(r?f:l,Math.cos(E)),[0,1,0],Math.sin(E)),r?l:f,.15),t=add(S,d,2.1);F(b,{lod:0,col:i%2,fwd:f,armL:t,armR:r?add(t,l,-.98):null,grip:.2})});finish();await shoot((r?'fwd_':'elev_')+n)}}
 if(want('shoulder')){day();for(const[n,c]of[['a',[1.9,5.4,3.0]],['b',[2.6,5.6,-2.4]],['c',[-2.8,5.0,1.6]]]){cam(c,[.2,4.6,.2],44);start();F([0,0,0],{lod:0,col:0,armL:[1.7,5.6,.9],armR:[-.2,5.9,1.9],grip:.2,look:nrm([.3,.2,1])});finish();await shoot('shoulder'+n)}}
 if(want('up')){day();cam([1.4,5.2,3.6],[0,4.9,.3],46);start();F([0,0,0],{lod:0,col:0,armL:[.95,6.2,1.45],armR:[-.75,6.2,1.45],grip:1,look:nrm([.1,.65,.7])});finish();await shoot('up')}
 if(want('rest')){day();cam([.9,4.0,2.9],[0,3.55,.4],44);start();F([0,0,0],{lod:0,col:0,armL:[1.5,4.6,1.5],grip:.4});finish();await shoot('rest')
  cam([-1.6,3.3,2.3],[-.1,3.5,.4],44);start();F([0,0,0],{lod:0,col:1,armL:[1.5,4.6,1.5],grip:.4});finish();await shoot('rest2')}
 if(want('fold')){day();cam([0,3.5,3.6],[0,3.75,.4],44);start();F([0,0,0],{lod:0,col:0});finish();await shoot('fold');cam([-2.6,4.6,2.6],[0,3.7,.3],40);start();F([0,0,0],{lod:0,col:2});finish();await shoot('fold2');cam([.5,7.2,2.4],[0,3.9,.4],40);start();F([0,0,0],{lod:0,col:1});finish();await shoot('foldtop')}
 if(want('open')){day();cam([0,4.4,9.6],[0,3.9,0],36);start();for(let i=0;i<6;i++){const x=-4.5+i*1.8,w=[0,.15,.3,.45,.7,1][i];F([x,0,0],{lod:0,col:i%2?1:0,lean:[0,0,.55*w],look:nrm([0,-.5*w,1]),armL:[x+.8,3.95,1.75,w],armR:[x-.8,3.95,1.75,w],grip:w})}finish();await shoot('open')}
 if(want('grip')){day();for(const[n,c,a]of[['a',[0,4.25,4.3],[0,3.95,1.75]],['b',[0,5.6,3.0],[0,3.95,1.75]]]){cam(c,a,46);start();[0,.25,.5,.75,1].forEach((g,i)=>{const x=-2.3+i*1.15;sheet([x-.36,3.95,1.75],[.36,0,0],[0,.32,.10],1);F([x-.8,0,0],{lod:0,col:i%3,armL:[x,3.95,1.75],armR:null,grip:g})});finish();await shoot('grip'+n)}}
 if(want('collar')){day();cam([.5,5.3,2.0],[0,5.0,0],40);start();F([0,0,0],{lod:0,col:0,look:nrm([.35,-.05,1]),tilt:.12});finish();await shoot('collar6');
  vast();const h=1500;cam([90,1310,190],[0,1240,20],60,1,6000);start();F([0,0,0],{h,col:0});finish();await shoot('collar');cam([150,1290,60],[-20,1150,60],70,1,6000);start();F([0,0,0],{h,col:0,look:nrm([.3,-.5,1]),lean:[0,0,120]});finish();await shoot('mantle')}
 if(want('big')){vast();const h=1500;cam([0,860,420],[0,880,120],62,1,6000);start();F([0,0,0],{h,col:0});finish();await shoot('bigmuff');cam([330,1010,640],[215,975,440],60,1,6000);start();F([0,0,0],{h,col:0,armL:[210,960,420],armR:[-210,960,420],grip:.6,lean:[0,0,150]});finish();await shoot('bighand');
  cam([20,620,215],[-10,622,110],62,1,6000);start();F([0,0,0],{h,col:2});finish();await shoot('black100');cam([-20,600,240],[30,760,0],70,1,6000);start();F([0,0,0],{h,col:2});finish();await shoot('black');start();F([0,0,0],{h,col:2,glow:.3});finish();await shoot('blackglow');
  cam([0,300,175],[0,1400,60],60,1,6000);start();F([0,0,0],{h,col:0});finish();await shoot('graze');cam([180,1000,520],[60,960,300],60,1,6000);start();F([0,0,0],{h,col:0,armL:[210,960,420],armR:[-210,960,420],grip:.5,lean:[0,0,150]});finish();await shoot('hand')}
 if(want('lash')){vast();const h=1500;cam([0,900,4200],[0,500,0],50,1,9000);start();for(let i=0;i<24;i++){const a=i/24*TAU;F([Math.cos(a)*2000,0,Math.sin(a)*2000],{h,col:i%4?2:0,fwd:[-Math.cos(a),0,-Math.sin(a)],lean:[-Math.cos(a)*300,0,-Math.sin(a)*300]})}finish();await shoot('lashes')}
 if(want('glow')){day();cam([0,3.9,8.4],[0,3.5,0],42);start();[0,.3,.6,1].forEach((g,i)=>F([-3.3+i*2.2,0,0],{lod:0,col:2,glow:g,fwd:nrm([.3-i*.2,0,1])}));finish();await shoot('glow')}
 if(want('ring')){frame.fog.set([.022,.011,.015,.02]);frame.key.set([...nrm([-.4,.35,.5]),.9]);frame.keyC.set([1,.84,.66,.25]);frame.amb.set([.13,.06,.07,1]);frame.rim.set([.6,.07,.10,.5]);
  cam([0,.35,0],[0,6,.001],70,.05,300,[0,0,-1]);frame.lamp.set([0,1.6,0,1.6]);frame.lampC.set([1,.72,.42,5]);start();for(let i=0;i<9;i++){const a=i/9*TAU+.3,x=Math.cos(a),z=Math.sin(a);F([x*3.6,0,z*3.6],{col:[0,2,2][i%3],fwd:[-x,0,-z],lean:[-x*2.3,0,-z*2.3],look:nrm(sub([0,.35,0],[x*1.3,5.2,z*1.3])),tilt:(H(i)-.5)*.6})}finish();await shoot('ringclose')}
 // the same three figures either side of each LOD threshold, and the mean light inside each silhouette
 if(want('swap')){day();for(const[a,b,z,nm]of[[0,1,340,'01'],[1,2,95,'12']]){const d=6*720*.5/Math.tan(20*Math.PI/180)/z,O=i=>{const s=6.3/(z>200?1.9:.9);return(i-1)*s*(z>200?1:.6)};for(const L of[a,b]){cam([0,3.2,d],[0,3,0],40);start();for(let i=0;i<3;i++)F([O(i),0,0],{lod:L,col:i,fwd:nrm([.4,0,1]),look:nrm([.6,-.2,1]),armL:i==1?[O(i)+.9,4.4,1.6]:null,grip:.6});finish();grab();
    const m=[0,0,0],n=[0,0,0];for(let i=0;i<px.length;i+=4){const l=.3*px[i]+.59*px[i+1]+.11*px[i+2],k=cl(Math.round(((i/4%1280)-640)/(z>200?188:66)),-1,1)+1;if(Math.abs(px[i]-px[0])+Math.abs(px[i+1]-px[1])+Math.abs(px[i+2]-px[2])>4){m[k]+=l;n[k]++}}console.log('lod',L,'at',z,'px: mean luma',m.map((x,k)=>(x/n[k]).toFixed(1)).join(' '),'area',n.join(' '));
    if(L==a)old.set(px);await shoot('swap'+nm+'_'+L)}
   let s=0,c=0;for(let i=0;i<px.length;i+=4){const A=old[i]+old[i+1]+old[i+2],B=px[i]+px[i+1]+px[i+2];if(A>30||B>30){s+=Math.abs(px[i]-old[i])+Math.abs(px[i+1]-old[i+1])+Math.abs(px[i+2]-old[i+2]);c++}}console.log('swap',nm,'mean abs diff/channel',(s/c/3).toFixed(1))}
  // enlarged, side by side: normal | far
  for(const L of[1,2]){cam([0,3.2,20],[0,3,0],40);start();for(let i=0;i<3;i++)F([-4+i*4,0,0],{lod:L,col:i,fwd:nrm([.4,0,1]),look:nrm([.6,-.2,1]),armL:i==1?[.9,4.4,1.6]:null,grip:.6});finish();await shoot('lodbig_'+L)}}
 // does anything jump: dolly 260 -> 40 units from a colossal robe, then climb it
 if(want('dolly')){vast();const diff=()=>{let s=0;for(let i=0;i<px.length;i+=4)s+=Math.abs(px[i]-old[i])+Math.abs(px[i+1]-old[i+1])+Math.abs(px[i+2]-old[i+2]);return s/(1280*720)},go=(n,f)=>{const r=[];for(let i=0;i<=n;i++){f(i);start();F([0,0,0],{h:1500,col:0});finish();grab();if(i)r.push(diff());old.set(px)}return r.map(x=>x.toFixed(1)).join(' ')};
  console.log('dolly',go(120,i=>{const d=260*Math.pow(40/260,i/120);cam([20,620,115+d],[-10,622,110],50,.5,6000)}));console.log('climb',go(30,i=>cam([20,560+i*.8,215],[-10,562+i*.8,110],50,.5,6000)));console.log('retreat',go(60,i=>{const d=700*Math.pow(6,i/60);cam([140,25,d],[0,690,0],62,1,9000)}))}
 if(want('num')){eye=[0,0,0];let nan=0,seed=1;const R=()=>H(seed++*1.37)*2-1,o=figs.st;let bad='';
  for(let k=0;k<20000;k++){figs.begin();const s=k%8,f={p:[R()*9,R()*9,R()*9],h:s==7?1500:6,fwd:s==0?[0,1,0]:nrm([R(),0,R()]),up:s==1?[1,0,0]:s==0&&k%16?nrm([R(),1,R()]):undefined,lean:s==2?[1e-9,0,0]:s==3?[0,-5,0]:[R()*5,R(),R()*5],look:s==4?[0,-1,0]:s==5?[0,0,0]:nrm([R(),R(),R()]),tilt:R(),armL:[R()*4,R()*4+4,R()*4],armR:[R()*4,R()*4+4,R()*4,H(k)],grip:H(k+.5)};if(s==0&&f.up)f.fwd=f.up;if(s==6)f.armL=[f.p[0]+.056*6,f.p[1]+.742*6,f.p[2]+.012];figs.push(f);for(let i=0;i<48;i++)if(!isFinite(o[i])){nan++;bad=bad||JSON.stringify(f);break}}
  console.log('NaN poses',nan,bad);
  let worst=0,avg=0,n=0;for(let k=0;k<4000;k++){const g=H(k),t=[.4+R()*1.2,4.2+R()*1.4,1.2+R()*.9],S=[.336,4.45,0];if(len(sub(t,S))>2.2||t[2]<.6)continue;figs.begin();figs.push({p:[0,0,0],armL:t,grip:g});const E=[o[28],o[29],o[30]],W=[o[32],o[33],o[34]],Z=nrm(sub(W,E)),A=sub(E,[o[24],o[25],o[26]]),N=nrm(cross(A,sub(W,E))),b=cross(Z,N),Y=add(mul(N,Math.cos(o[35])),b,Math.sin(o[35])),P=add(add(W,Z,mix(.052,.047,g)*6),Y,mix(.004,.013,g)*6),e=len(sub(P,t));worst=Math.max(worst,e);avg+=e;n++}
  console.log('pinch error units worst',worst.toFixed(4),'mean',(avg/n).toFixed(4),'n',n);
  let we=0;for(let k=0;k<100;k++){const x=[.6+R()*.8,4+R()*1.5,1.4+R()*.6];let q=null;for(let i=0;i<=400;i++){figs.begin();figs.push({p:[0,0,0],armL:[...x,i/400],armR:k%2?[-x[0],x[1],x[2],i/400]:null});const m=[o[28],o[29],o[30],o[32],o[33],o[34]];if(q){let d=0;for(let j=0;j<6;j++)d=Math.max(d,Math.abs(m[j]-q[j]));we=Math.max(we,d*400)}q=m}}console.log('unfolding: fastest joint, units per w',we.toFixed(1))}
}
