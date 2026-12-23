// uses: 10_room.js
// critic's lab, round 1: in-between values, odd angles, distances, small sizes, pops
async function lab(shoot){room.init();const M=m4(),I=[[1,0,0],[0,1,0],[0,0,1]],W=frame.res[0],Hh=frame.res[1];
 const cam=(vp,o={},c={})=>{const[x,y,w,h]=vp;gl.viewport(x,y,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,w,h);const eye=c.eye||add(ROOM_EYE,c.d||[0,0,0]),p=-ROOM_PITCH+(c.p||0),yw=c.y||0,f=c.at?nrm(sub(c.at,eye)):[Math.sin(yw)*Math.cos(p),Math.sin(p),-Math.cos(yw)*Math.cos(p)],s=c.mir?-1:1;
  mBasis(M,[s,0,0],I[1],I[2],[-eye[0]*s,-eye[1],-eye[2]]);mPV(frame.PV,qLook([f[0]*s,f[1],f[2]],[0,1,0]),c.tn||.62,w/h,c.n||.02,c.f||100);frame.push();const b=c.bg||[.022,.011,.015];gl.clearColor(...b,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);room.draw({M,clock:23,...o});gl.disable(gl.SCISSOR_TEST)};
 const cell=(nx,ny,k)=>{const w=W/nx|0,h=Hh/ny|0;return[(k%nx)*w,Hh-h-(k/nx|0)*h,w,h]};
 // --- pops: sweep each control in 1/120 steps from the eye; report the biggest frame-to-frame change against the median
 {const w=960,h=540,A=new Uint8Array(w*h*4),B=new Uint8Array(w*h*4);const sweep=(name,fn,n=120,c={})=>{let prev=null;const r=[];for(let i=0;i<=n;i++){cam([0,0,w,h],fn(i/n),c);const a=i%2?A:B;gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);if(prev){let s=0,c=0;for(let k=0;k<a.length;k+=4){const e=Math.abs(a[k]-prev[k])+Math.abs(a[k+1]-prev[k+1])+Math.abs(a[k+2]-prev[k+2]);s+=e;if(e>40)c++}r.push([c,s/(w*h*3),i/n])}prev=a}
   const m=r.map(x=>x[0]).sort((a,b)=>a-b)[r.length>>1];const top=[...r].sort((a,b)=>b[0]-a[0]).slice(0,4);console.log('sweep',name,'| median px changed',m,'| worst',top.map(x=>x[2].toFixed(3)+':'+x[0]+'px mean '+x[1].toFixed(3)).join('  '))};
  sweep('flat',t=>({flat:t}));sweep('flat+.12m',t=>({flat:t}),120,{d:[.12,.03,0]});sweep('paper',t=>({paper:t}));sweep('body',t=>({body:t}));sweep('turn',t=>({turn:t}));sweep('bookShut',t=>({bookShut:t}));sweep('bookShut after turn',t=>({turn:1,bookShut:t}));sweep('blink',t=>({blink:t}));sweep('chair',t=>({chair:t}));sweep('day',t=>({day:t}));sweep('lamp 0..2',t=>({lamp:2*t}));sweep('sway -.12..12',t=>({sway:.24*t-.12}));sweep('stripe',t=>({stripe:t}));
  // still room, tiny head drift: does anything sparkle?
  sweep('head drift 2 cm',t=>({}),120,{});let prev=null;const A2=new Uint8Array(w*h*4),B2=new Uint8Array(w*h*4);for(const[nm,o]of[['room',{}],['sheet',{paper:1,body:1}]]){let mx=0;prev=null;for(let i=0;i<60;i++){cam([0,0,w,h],o,{d:[i*.0003,0,0]});const a=i%2?A2:B2;gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);if(prev){let c=0;for(let k=0;k<a.length;k+=4)if(Math.abs(a[k]-prev[k])>50)c++;mx=Math.max(mx,c)}prev=a}console.log('drift .3 mm steps',nm,'worst px jumping >50:',mx)}}
 const TB=[-1.4,.76,-3.6],eyeN={at:TB,tn:.10};
 [.04,.10,.18,.24,.36,.44,.56,.62,.70,.82,.92,1].forEach((t,i)=>cam(cell(4,3,i),{turn:t},eyeN));await shoot('turn');
 [.08,.2,.32,.44,.56,.68,.8,.9,1].forEach((t,i)=>cam(cell(4,3,i),{bookShut:t,turn:i%2},eyeN));cam(cell(4,3,9),{bookShut:.5,turn:.5},eyeN);cam(cell(4,3,10),{bookShut:1,turn:0},{eye:[-.6,1.5,-2.9],at:[-1.5,.75,-3.6],tn:.3});cam(cell(4,3,11),{turn:.5},{eye:[-.6,1.5,-2.9],at:[-1.5,.75,-3.6],tn:.3});await shoot('shut');
 [.05,.1,.15,.2,.4,.6,.9,.95].forEach((b,i)=>cam(cell(4,3,i),{blink:b},{at:[0,1.86,-6],tn:.115}));cam(cell(4,3,8),{blink:.5,lamp:1.4},{eye:[.9,1.5,-4.9],at:[0,1.86,-6],tn:.4});cam(cell(4,3,9),{blink:1},{eye:[.9,1.5,-4.9],at:[0,1.86,-6],tn:.4});cam(cell(4,3,10),{blink:.3},{eye:[-.7,1.7,-5.2],at:[0,1.86,-6],tn:.5});cam(cell(4,3,11),{blink:.5,paper:1},{at:[0,1.86,-6],tn:.115});await shoot('blink');
 [0,.125,.25,.375,.5,.625,.75,.875,1].forEach((c,i)=>cam(cell(3,3,i),{chair:c,lamp:1.3},{at:[1.42,.62,-4.22],tn:.17}));await shoot('chair');
 [.06,.12,.24,.30,.36,.45,.62,.76,.86].forEach((p,i)=>cam(cell(3,3,i),{paper:p,body:0}));await shoot('paper');
 [.1,.2,.3,.45,.6,.8].forEach((p,i)=>cam(cell(3,2,i),{paper:.5,body:p},{p:-.18,tn:.42}));await shoot('body');
 cam([0,0,W,Hh],{},{p:-.32,tn:.36,});await shoot('lap');cam([0,0,W,Hh],{paper:1,body:1},{p:-.32,tn:.36});await shoot('lap_paper');
 cam([0,0,W,Hh],{lamp:1.5},{at:[-1.35,.95,-3.75],tn:.2});await shoot('tablezoom');
 // look extremes, combined, with a loud background so holes shout
 const g={bg:[0,1,0]};[[-.35,-.2,[-.25,-.25,-.25]],[.35,-.2,[.25,-.25,-.25]],[-.35,.2,[.25,.25,.25]],[.35,.2,[-.25,.25,.25]],[0,-.2,[0,.25,.25]],[0,-.2,[0,-.25,.25]],[-.35,-.2,[.25,.25,-.25]],[.35,-.2,[-.25,.25,-.25]],[0,.2,[0,-.25,-.25]]].forEach((q,i)=>cam(cell(3,3,i),{lamp:1.8},{y:q[0],p:q[1],d:q[2],tn:.69,...g}));await shoot('holes');
 // flattening from places not shown: left, above, below, near miss, behind
 const f0=[0,-Math.sin(ROOM_PITCH),-Math.cos(ROOM_PITCH)],pc=add(ROOM_EYE,f0,ROOM_D),u0=[0,Math.cos(ROOM_PITCH),-Math.sin(ROOM_PITCH)];const gr={bg:[.10,.10,.11]};
 [.1,.25,.4,.6,.75,.97].forEach((fl,i)=>cam(cell(3,2,i),{flat:fl},{d:[-.45,.12,.05],at:add(ROOM_EYE,f0,mix(3,1.5,fl)),tn:.72,...gr}));await shoot('flatL');
 [[-2.2,1.2,1.2],[2.6,.2,.3],[0,-1.1,1.4],[0,2.2,.6],[.9,.3,-3.2],[3.0,.5,-.9]].forEach((d,i)=>cam(cell(3,2,i),{flat:1,paper:i%2?0:1,body:i%2?0:1,lamp:1.4},{eye:add(ROOM_EYE,d),at:pc,tn:.62,...gr}));await shoot('flatfar');
 // flat page with near .5 / .1 from further off: does the sheet z-fight?
 [[4,.1,2000],[9,.1,2000],[18,.1,3000],[4,.02,3000],[9,.02,3000],[18,.02,3000]].forEach(([D,n,f],i)=>cam(cell(3,2,i),{flat:1,lamp:1.4},{eye:add(add(pc,f0,-D*.8),[1,0,0],D*.6),at:pc,tn:1.35/D,n,f,...gr}));await shoot('zfight');
 // print sizes: page 320, 160, 128, 80 px high-ish, at 1:1 then magnified by a screenshot reader
 {gl.clearColor(.1,.1,.11,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let x=10;const row=(o,y)=>{let x=10;for(const h of[320,200,128,80,50]){const w=Math.round(h*1.6);cam([x,y,w,h],{flat:1,...o},{tn:.69});x+=w+12}};row({},740);row({paper:1,body:1},400);row({day:1,lamp:.4,chair:1},60);await shoot('small')}
 // whole frame at quarter light levels
 [[{day:.25}],[{day:.5}],[{day:.75}],[{day:1,lamp:.5}],[{day:1,lamp:0}],[{lamp:2}],[{lamp:.15}],[{lamp:0}],[{lamp:3}]].forEach(([o],i)=>cam(cell(3,3,i),o));await shoot('light');
 // variants one by one
 ['chair','table','lamp','plant','picture','clock','rug','window','door','book'].forEach((n,i)=>cam(cell(4,3,i),{variant:{hide:[n]},lamp:1.4}));cam(cell(4,3,10),{variant:{hide:['table','lamp','plant','book']},lamp:0,day:1});cam(cell(4,3,11),{variant:{tableRight:true,hide:['window','door']},lamp:1.4});await shoot('hide');
 cam([0,0,W,Hh],{variant:{hide:['window']},lamp:1.2});await shoot('nowindow');cam([0,0,W,Hh],{variant:{hide:['lamp']}});await shoot('nolamp');
 // stripes round the corner, running behind things
 [0,.2,.4,.6,.8,1].forEach((s,i)=>cam(cell(3,2,i),{stripe:s,lamp:1.5},{at:[1.9,1.7,-6],tn:.2}));await shoot('stripe');
 [0,.2,.4,.6,.8].forEach((s,i)=>cam(cell(3,2,i),{stripe:s,lamp:1.5,paper:.55},{at:[-2.2,1.5,-6],tn:.25}));cam(cell(3,2,5),{stripe:.3,mir:1},{mir:1,d:[.2,0,0],y:.2});await shoot('stripe2');
 cam([0,0,W,Hh],{day:1,lamp:0},{at:[-.6,2.6,-5.6],tn:.22});await shoot('dayedge');cam([0,0,W,Hh],{},{at:[-1.6,2.2,-5.9],tn:.22});await shoot('nightedge');
 cam([0,0,W,Hh],{paper:.5,flat:.5},{d:[.15,.05,-.1]});await shoot('mid');cam([0,0,W,Hh],{sway:.06},{at:[-1.2,1.5,-4.5],tn:.35});await shoot('sway');
 cam([0,0,W,Hh],{chair:1,lamp:1.2,variant:{chairCol:[.30,.04,.05]}},{at:[1.42,.62,-4.22],tn:.2});await shoot('chairback');
 cam([0,0,W,Hh],{},{at:[1.42,.72,-4.22],tn:.2});await shoot('chairfront');
 // second pass: close-ups of suspects
 cam(cell(2,1,0),{},{bg:[0,1,0],at:[2.95,.05,-4.1],tn:.05});cam(cell(2,1,1),{},{bg:[0,1,0],d:[.25,-.25,0],at:[2.95,.02,-4.1],tn:.03});await shoot('z_door');
 [.80,.84,.88,.90,.92,.94,.96,.98,1].forEach((t,i)=>cam(cell(3,3,i),{turn:t},{at:[-1.55,.74,-3.6],tn:.035}));await shoot('z_land');
 [0,.02,.05,.08,.11,.14,.17,.20,.25].forEach((t,i)=>cam(cell(3,3,i),{turn:t},{at:[-1.45,.74,-3.6],tn:.035}));await shoot('z_lift');
 cam(cell(2,1,0),{lamp:1.6},{at:[-.21,.90,-1.10],tn:.18});cam(cell(2,1,1),{lamp:1.6},{at:[.21,.90,-1.10],tn:.18});await shoot('z_hands');
 cam(cell(2,1,0),{lamp:1.6,day:1},{d:[0,.25,-.35],at:[-.21,.88,-1.10],tn:.16});cam(cell(2,1,1),{lamp:1.6,day:1},{d:[0,.25,-.35],at:[.21,.88,-1.10],tn:.16});await shoot('z_hands2');
 cam(cell(2,1,0),{paper:1,body:1},{at:[-.21,.90,-1.10],tn:.18});cam(cell(2,1,1),{paper:1,body:1},{at:[.21,.90,-1.10],tn:.18});await shoot('z_hands_paper');
 [-.12,-.06,.06,.12].forEach((s,i)=>cam(cell(2,2,i),{sway:s},{at:[-1.3,1.1,-3.8],tn:.14}));await shoot('z_sway');
 [.375,.5,.75,1].forEach((c,i)=>cam(cell(2,2,i),{chair:c,lamp:3,day:.6},{at:[1.42,.7,-4.22],tn:.15}));await shoot('z_chair');
 {const px=new Uint8Array(4),at=(o,tn,pt)=>{cam([0,0,W,Hh],o,{at:pt,tn});gl.readPixels(W/2|0,Hh/2|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return[...px].slice(0,3).join(',')};
  for(const l of[1,1.2,1.5,2])console.log('lamp',l,'shade mid',at({lamp:l},.02,[-1.21,1.09,-3.7]),'| open page',at({lamp:l},.02,[-1.40,.75,-3.6]),'| sheet table',at({lamp:l,paper:1},.02,[-1.05,.735,-3.45]));
  const buf=new Uint8Array(W*Hh*4),mean=(o)=>{cam([0,0,W,Hh],o);gl.readPixels(0,0,W,Hh,gl.RGBA,gl.UNSIGNED_BYTE,buf);let s=0,d=0,b=0;const n=W*Hh;for(let i=0;i<buf.length;i+=4){const l=.2126*buf[i]+.7152*buf[i+1]+.0722*buf[i+2];s+=l;if(l<12)d++;if(buf[i]>250&&buf[i+1]>200)b++}return'mean '+(s/n).toFixed(1)+' | under 12: '+(d/n*100).toFixed(1)+'% | clipped: '+(b/n*100).toFixed(2)+'%'};
  for(const[n,o]of[['night',{}],['lamp 1.4',{lamp:1.4}],['lamp 0',{lamp:0}],['day lamp 0',{day:1,lamp:0}],['day lamp 1',{day:1}],['sheet',{paper:1,body:1}]])console.log(n,mean(o))}
 // third pass: the same faults as the viewer would meet them. Tiles keep the film's pixel scale (tn .62 at 1080 lines), so 1 px here = 1 px in the film
 const real=(k,at,o={},c={})=>cam(cell(4,3,k),o,{at,tn:.62/3,...c});
 [0,.03,.06,.12,.86,.90,.94,.96,.97,.98,.99,1].forEach((t,i)=>cam(cell(4,3,i),{turn:t},{at:[-1.45,.76,-3.6],tn:.62/12}));await shoot('r_book');
 real(0,[-1.4,.8,-3.6],{sway:.03});real(1,[-1.4,.8,-3.6],{sway:.08});real(2,[1.42,.7,-4.2],{chair:.45});real(3,[1.42,.7,-4.2],{chair:1});
 real(4,[-.2,.9,-1.1],{});real(5,[.2,.9,-1.1],{});real(6,[-.2,.9,-1.1],{paper:1,body:1});real(7,[.2,.9,-1.1],{paper:1,body:1});
 real(8,[-.6,2.2,-5.9],{day:1,lamp:0});real(9,[-3,1.4,-4.2],{variant:{hide:['window']}});real(10,[2.9,1.4,-4.2],{variant:{tableRight:true}});real(11,[2.9,.1,-4.1],{flat:1},{bg:[.75,.72,.66]});await shoot('r_all');
 cam(cell(2,1,0),{lamp:3,day:1},{eye:[-.02,1.15,-.95],at:[-.17,.88,-1.12],tn:.32});cam(cell(2,1,1),{lamp:3,day:1},{eye:[-.35,1.12,-1.2],at:[-.17,.88,-1.12],tn:.32});await shoot('r_thumb');
 // the sheet as the camera backs off along the page axis: how far until layers fight, by near plane?
 {const w=960,h=600,ref=new Uint8Array(w*h*4),b=new Uint8Array(w*h*4);for(const o of[{},{paper:1,body:1}])for(const n of[.02,.05,.1,.25]){let r=[];for(const D of[1.45,3,5,8,12,20,40]){const e=add(ROOM_EYE,f0,ROOM_D-D);cam([0,0,w,h],{flat:1,...o},{eye:e,tn:1/D,n,f:4000});gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);if(D==1.45){ref.set(b);continue}let c=0;for(let k=0;k<b.length;k+=4)if(Math.abs(b[k]-ref[k])+Math.abs(b[k+1]-ref[k+1])+Math.abs(b[k+2]-ref[k+2])>60)c++;r.push(D+'m '+(c/(w*h)*100).toFixed(2)+'%')}console.log('flat sheet',o.paper?'papered':'plain','near',n,'wrong pixels by distance:',r.join('  '))}}
 // where on screen the door slit shows the background, in film pixels
 {const b=new Uint8Array(W*Hh*4);for(const o of[{},{flat:1},{paper:1,body:1,flat:1}]){cam([0,0,W,Hh],o,{bg:[0,1,0]});gl.readPixels(0,0,W,Hh,gl.RGBA,gl.UNSIGNED_BYTE,b);let c=0,x0=1e9,x1=0,y0=1e9,y1=0;for(let i=0;i<b.length;i+=4)if(b[i+1]>90&&b[i+1]>b[i]*1.5+30){c++;const x=(i/4)%W,y=(i/4/W)|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}console.log('background showing through',JSON.stringify(o),c,'px, x',x0,x1,'y(from top)',Hh-1-y1,Hh-1-y0)}}}
