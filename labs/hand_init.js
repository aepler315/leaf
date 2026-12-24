// uses: 13_hand.js
// How long the hand takes to build, five times over; and whether the pads of thumb and index stay clear of each other in the pinch (smallest signed gap between the two pad lines, hand units).
async function lab(shoot){const t=[];for(let i=0;i<5;i++){const a=performance.now();hand.init();t.push(performance.now()-a)}console.log('init ms',t.map(x=>x.toFixed(0)).join(' '),'tris',hand.tris,hand.trisNear);
 const p=hand.POSES.pinch;let m=9,at='';for(let i=0;i<=40;i++)for(let j=0;j<=40;j++){const a=.75+i/160,b=.75+j/160,f=hand.frame(p,'index',a),g=hand.frame(p,'thumb',b),d=sub(g.p,f.p),h=dot(d,f.n),s=Math.sqrt(Math.max(0,dot(d,d)-h*h));if(s<.12&&h<m){m=h;at=a.toFixed(3)+' '+b.toFixed(3)}}console.log('pinch gap',m.toFixed(3),'at',at);
 const q=hand.pinchPoint(p),f=hand.frame(p,'index',hand.PINCH[0]),g=hand.frame(p,'thumb',hand.PINCH[1]);console.log('pinchPoint above index',dot(sub(q,f.p),f.n).toFixed(3),'above thumb',dot(sub(q,g.p),g.n).toFixed(3))}
