// uses: 13_hand.js
// Critic's lab for the hand: API promises in numbers, then angles, distances and in-between values the builder did not show.
async function lab(shoot){hand.init();const W=frame.res[0],Hh=frame.res[1],M=m4(),p=hand.POSES,px=new Uint8Array(4),I4=[1000,0,0,0];
 const cls=()=>{gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,W,Hh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)},key=(...a)=>frame.key.set(nrm(a));
 const film=()=>{frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.12,.042,.052,1]);frame.rim.set([.5,.05,.07,.6]);frame.fog.set([.03,.006,.010,0]);frame.key[3]=1};
 const cam=(e,to,up,tn,o={})=>{const[x,y,w,h]=o.vp||[0,0,W,Hh];gl.viewport(x,y,w,h);frame.res[0]=w;frame.res[1]=h;mPV(frame.PV,qLook(nrm(sub(to,e)),up),tn,w/h,o.near||50,o.far||400000);mBasis(M,[1000,0,0],[0,1000,0],[0,0,1000],mul(e,-1000));frame.push()};
 // orbit in hand space: yaw round +y, pitch up, D units away
 const orb=(pose,yaw,pitch,D,o={})=>{const c=o.c||[2,19,5],d=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];cam(add(c,d,D),c,o.up||[0,1,0],o.tn||.3,{vp:o.vp,near:D*50,far:D*4000});hand.draw({M,pose,tint:o.tint||0,reveal:o.reveal??1,mirror:!!o.mirror})};
 const F=['index','middle','ring','little','thumb'],N=['towers','rest','pinch','reach','turnpage','hold'],f2=v=>v.map(x=>x.toFixed(2)).join(',');
 // ---------- numbers
 for(const n of N){const a=p[n];if(!Array.isArray(a)||a.length!=23||a.some(x=>typeof x!='number'||!isFinite(x)))console.log('BAD POSE',n)}
 {const o=hand.mixPose(p.rest,p.pinch,.5);console.log('mixPose mid ok',o.length==23&&Math.abs(o[7]-(p.rest[7]+p.pinch[7])/2)<1e-9,' ends',hand.mixPose(p.rest,p.pinch,0,[]).every((x,i)=>x==p.rest[i]),hand.mixPose(p.rest,p.pinch,1,[]).every((x,i)=>Math.abs(x-p.pinch[i])<1e-12));
  console.log('pinchPoint',f2(hand.pinchPoint(p.pinch)),'middle tip flat',f2(hand.point(p.flat,'middle',1)))}
 // is point() on the drawn surface? walk the far plane along the outward normal until the pixel appears
 frame.fog.set([1,1,1,0]);gl.clearColor(0,1,0,1);
 {let worst=[];for(const n of N)for(const f of F)for(const al of[.25,.5,.75,.9,1]){const q=hand.frame(p[n],f,al),pt=hand.point(p[n],f,al),d0=1.2,e=add(q.p,q.n,d0);let lo=.05,hi=3;const up=Math.abs(q.n[1])>.9?[1,0,0]:[0,1,0];
   for(let i=0;i<13;i++){const m=(lo+hi)/2;cam(e,q.p,up,.02,{vp:[0,0,16,16],near:2,far:m*1000});gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);hand.draw({M,pose:p[n],tint:1});gl.readPixels(8,8,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);(px[1]==255&&px[0]==0)?lo=m:hi=m}
   worst.push([(lo+hi)/2-d0,n,f,al,len(sub(pt,q.p))])}
  worst.sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]));console.log('point() to drawn surface along normal, worst (+ = floats above skin):',worst.slice(0,8).map(w=>w[0].toFixed(2)+' '+w[1]+'/'+w[2]+'@'+w[3]).join('  '),' median',Math.abs(worst[worst.length>>1][0]).toFixed(3))}
 gl.clearColor(.022,.011,.015,1);film();
 // fingers through one another on the way between poses (capsules of the bones; radii as in the source)
 {const D=hand._dbg(),seg=(a,b,c,d)=>{let best=1e9;for(let i=0;i<=12;i++)for(let j=0;j<=12;j++)best=Math.min(best,len(sub(mixv(a,b,i/12),mixv(c,d,j/12))));return best};
  for(const[A,B]of[['towers','pinch'],['pinch','rest'],['reach','turnpage'],['rest','hold'],['towers','rest'],['turnpage','pinch']]){let w=[9,0,'',''];for(let t=0;t<=1.001;t+=.05){const q=hand.mixPose(p[A],p[B],t,[]);D.solve(q);const s=[];for(let f=0;f<5;f++){const c=D.ch[f];for(let i=0;i<3;i++){const a=D.jp[1+f*3+i].slice(),b=i<2?D.jp[2+f*3+i].slice():hand.frame(q,F[f],.93).p;D.solve(q);s.push([f,i,a,b,[2,1.8,1.45][i]*c.k])}}
    for(const x of s)for(const y of s)if(x[0]<y[0]&&x[1]+y[1]>1){const g=seg(x[2],x[3],y[2],y[3])-x[4]-y[4];if(g<w[0])w=[g,t,F[x[0]]+x[1],F[y[0]]+y[1]]}}
   console.log(A+'>'+B,'closest bones',w[0].toFixed(2),'at t',w[1].toFixed(2),w[2],w[3])}}
 // reveal 0 draws nothing, state left alone
 {cls();orb(p.rest,.5,0,120,{reveal:0});let n=0;const b=new Uint8Array(W*Hh*4);gl.readPixels(0,0,W,Hh,gl.RGBA,gl.UNSIGNED_BYTE,b);for(let i=0;i<b.length;i+=4)if(b[i]!=b[0])n++;console.log('reveal 0 pixels',n,'cull',gl.getParameter(gl.CULL_FACE))}
 // ---------- tint 0, which is what the film uses, whole hand, side light
 const row=async(name,L,f)=>{cls();L.forEach((x,i)=>f(x,i,[Math.floor(i*W/L.length),0,Math.floor(W/L.length),Hh]));await shoot(name)};
 key(-.75,.5,.42);await row('t0_poses',['rest','pinch','reach'],(n,i,vp)=>orb(p[n],[.6,-.75,2.3][i],.05,120,{vp,tn:.27}));
 key(.7,.5,.42);await row('t0_back',['rest','pinch','hold'],(n,i,vp)=>orb(p[n],[2.7,3.5,3.14][i],.05,120,{vp,tn:.27}));
 key(-.75,.5,.42);await row('front_light',[[0,0,1],[0,1,.1],[0,-.8,.6],[.6,.2,-.8]],(k,i,vp)=>{key(...k);orb(p.hold,.35,.05,125,{vp,tn:.27,tint:.5})});
 // ---------- animation in-betweens
 key(-.7,.4,.6);await row('mix_tp',[.15,.35,.55,.75,.9],(t,i,vp)=>orb(hand.mixPose(p.towers,p.pinch,t,[]),-.6,.05,120,{vp,tn:.25}));
 await row('mix_pr',[.15,.35,.55,.75,.9],(t,i,vp)=>orb(hand.mixPose(p.pinch,p.rest,t,[]),-.6,.05,120,{vp,tn:.25}));
 await row('mix_rt',[0,.3,.6,1],(t,i,vp)=>orb(hand.mixPose(p.reach,p.turnpage,t,[]),.7,.05,120,{vp,tn:.25,mirror:true}));
 // ---------- the towers from other low eyes
 frame.fog[3]=.000045;key(-.7,.35,.6);cls();cam([-.2,22.5,4.4],[1.2,44,-6],[0,0,1],.74);hand.draw({M,pose:p.towers,tint:0});await shoot('low_front');
 cls();cam([4.2,23.2,-3.2],[3.4,44,4.5],[0,0,-1],.74);hand.draw({M,pose:p.towers,tint:0});await shoot('low_back');
 cls();cam([-4.2,24,2.6],[2,40,-1],[0,0,1],.74);hand.draw({M,pose:p.towers,tint:0,reveal:.42});await shoot('low_side');
 cls();cam([5,24,7.5],[2.4,40,-9],[0,0,1],.74);hand.draw({M,pose:p.towers,tint:0});await shoot('film_eye');frame.fog[3]=0;
 // ---------- close: creases, web, nails, wrist
 const near=async(name,pose,f,al,off,look,upk,o={})=>{const a=hand.frame(pose,f,al),v=(k)=>add(add(add(a.p,a.n,k[0]),a.t,k[1]),a.x,k[2]);cls();cam(v(off),v(look),upk=='n'?a.n:upk=='-n'?mul(a.n,-1):a.t,o.tn||.62,{near:o.near||20,far:200000});hand.draw({M,pose,tint:o.tint||0});await shoot(name)};
 key(-.6,.5,.6);await near('crease_rest',p.rest,'middle',.45,[1.6,-1.2,-1.8],[0,.3,0],'n');await near('crease_pinch',p.pinch,'index',.45,[2.4,-.6,-1.5],[0,.2,0],'n');
 key(.5,.6,-.6);await near('knuckle',p.pinch,'index',.44,[-6.5,-1.2,.8],[-3.2,.3,0],'-n');await near('knuckle_base',p.rest,'middle',.06,[-9,-4,1],[-2.5,1,0],'-n');
 key(.4,.7,-.6);await near('nail_mid',p.rest,'index',.86,[-9,1,-4],[-2.2,0,0],'t',{tn:.35,tint:.3});await near('nail_side',p.rest,'middle',.88,[-2.4,.2,5],[-1.6,0,0],'-n',{tn:.45});await near('nail_under',p.rest,'ring',.97,[1.2,4,1.2],[-1,0,0],'-n',{tn:.45});await near('nail_thumb',p.reach,'thumb',.9,[-7,-1.5,-1],[-2.2,0,0],'t',{tn:.45,tint:.5});
 key(-.5,.7,.5);cls();cam([13,16,16],[6.5,11.5,3],[0,1,0],.4);hand.draw({M,pose:p.pinch,tint:.4});await shoot('web_palm');cls();cam([16,20,-6],[7,12.5,2.5],[0,1,0],.4);hand.draw({M,pose:p.hold,tint:.4});await shoot('web_back');
 cls();cam([8,-2,20],[0,-4,0],[0,1,0],.4);hand.draw({M,pose:p.rest,tint:.3});await shoot('wrist_rest');cls();cam([-9,1,-18],[0,-5,0],[0,1,0],.4);hand.draw({M,pose:p.hold,tint:.3});await shoot('wrist_hold');
 cls();cam([1,13,13],[.5,13,0],[0,1,0],.6);hand.draw({M,pose:p.rest,tint:.2});await shoot('palm');
 // ---------- neighbouring frames of a slow drift, for crawl: crop, magnified later
 key(-.7,.35,.6);for(let i=0;i<4;i++){cls();orb(p.rest,-.6+.004*i,.05,230+.6*i,{tn:.3});await shoot('drift_'+i)}
 // ---------- 80 px at tint 0 and .5, the film's light
 cls();for(let j=0;j<4;j++)['rest','pinch','rest','pinch','reach','turnpage'].forEach((n,i)=>{const s=160,vp=[60+i*190,540-j*175,s,s];gl.enable(gl.SCISSOR_TEST);gl.scissor(...vp);key(...(j%2?[.7,.5,.45]:[-.7,.45,.5]));orb(p[n],[.6,-.75,2.4,2.4,1.9,2.4][i],.08,300,{vp,tn:.165*1.02,tint:j<2?0:.5,c:[2,18,4],mirror:j==3})});await shoot('thumb80');
 // ---------- second look: is the tear at the thumb root there before any joint bends?
 key(-.7,.35,.6);for(const n of['flat','rest','pinch','hold']){cls();cam([9,15,12],[6.6,13.2,1],[0,1,0],.42);hand.draw({M,pose:p[n],tint:.4});await shoot('root_'+n)}
 cls();cam([1,13,13],[.5,13,0],[0,1,0],.6);hand.draw({M,pose:p.flat,tint:.2});await shoot('palm_flat');
 // a mirrored hand in mirrored light must be the mirror image
 {const A=new Uint8Array(W*Hh*4),B=new Uint8Array(W*Hh*4);film();key(-.7,.35,.6);cls();orb(p.pinch,.5,.1,120,{c:[0,19,5]});gl.readPixels(0,0,W,Hh,gl.RGBA,gl.UNSIGNED_BYTE,A);key(.7,.35,.6);cls();orb(p.pinch,-.5,.1,120,{c:[0,19,5],mirror:true});gl.readPixels(0,0,W,Hh,gl.RGBA,gl.UNSIGNED_BYTE,B);let s=0,n=0,m=0;for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,j=(y*W+W-1-x)*4,d=Math.abs(A[i]-B[j]);if(A[i]>8){n++;s+=d;m+=d>40}}console.log('mirror difference mean',(s/n).toFixed(2),'share over 40:',(m/n*100).toFixed(2)+'%')}
 // stray bright pixels: brighter by 40 than all eight neighbours
 {const A=new Uint8Array(W*Hh*4),out=[];for(const[n,yaw,D]of[['rest',.6,120],['rest',.6,300],['pinch',-.75,300],['pinch',2.4,300],['hold',1.2,300],['towers',.4,500]]){let c=0,at='';for(let k=0;k<12;k++){cls();orb(p[n],yaw+.003*k,.08,D,{tint:.5});gl.readPixels(0,0,W,Hh,gl.RGBA,gl.UNSIGNED_BYTE,A);for(let y=1;y<Hh-1;y++)for(let x=1;x<W-1;x++){const i=(y*W+x)*4,v=A[i];if(v<50)continue;let ok=1;for(let a=-1;a<=1&&ok;a++)for(let b=-1;b<=1;b++)if((a||b)&&A[i+a*4+b*W*4]>v-40){ok=0;break}if(ok){c++;at=(x+','+(Hh-1-y))}}}out.push(n+' D'+D+': '+(c/12).toFixed(1)+' per frame'+(at?' e.g. '+at:''))}console.log('stray pixels',out.join(' | '))}
}
