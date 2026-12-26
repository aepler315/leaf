// ---------- the second sighting (bars 86-98): a valley as long as a street. On both sides they stand in rows, each row a step higher than the one before it, all looking across
// at each other; row by row they shuffle one place along on every beat, every second row the other way. At the far end there are more of them, and over it open sky. When the
// lightning strikes, all of them have turned to us, and it looks as though they had known for some time. Own coordinates: V, where we stop to look, is the origin, y up; a
// direction from V is (u,v)=(x/-z,y/-z). She is in that sky, twice nothing, for as long as the lightning at bar 94 lasts (STORM in 24_places).
// The way in is the empty place of one of them in a closed row (`gate`), and so is the way out (`door`), until somebody comes down and stands in it
const HALL=(()=>{
const SKY={a:[-.030,.296,.049,.017],b:[.138,.281,.058,.024],l:[-.03,-1,.075,1],s:[31.7,9.2]},GATE=beltPt(61000),DOOR=[0,3,64],R_=FOLK.RAT;
// ----- the valley
const P=7,FRONT_=-13,END=-700,STEPS=14,sx=k=>25+14.5*k,sy=k=>-46+5.5*k+.72*k*k,topAt=x=>{const k=(Math.abs(x)-25)/14.5;return k<0?-68:sy(Math.min(STEPS-1,Math.floor(k)))};
const valley=()=>{const L=FOLK.list(),near=z=>Math.max(14,-z);
 for(const s of[-1,1])for(let k=0;k<STEPS;k++){const z0=s<0?FRONT_-4:420,rise=k?sy(k)-sy(k-1):22,X=[0,0,s],m=Math.max(1,Math.ceil(rise/(P*R_)-.35));
  FOLK.rank(L,0,Math.floor((z0-END)/P),P,m,i=>{const z=z0-i*P;return{o:[s*sx(k),0,z],top:sy(k),X,Z:[-s,0,0],d:Math.hypot(sx(k)*.8,z,sy(k))+(z>0?40:0)}},[[0,1],[2,0],[0,2],[2,1]][k%4],{slide:k&1?1:-1,odd:.05});
  // what they stand on
  FOLK.sheet(L,[s*(sx(k)+7.25+3),sy(k)-P*R_-6,(z0+END)/2],[7.25,0,0],[0,6,0],[0,0,(z0-END)/2],2,P)}
 // the end of the left side, and what we come up along
 FOLK.rank(L,-33,3,P,m_=>Math.min(22,Math.ceil((m_.top+330)/(P*R_))),i=>({o:[i*P,0,FRONT_],top:topAt(i*P)+1,X:[1,0,0],Z:[0,0,1],d:90}),[0,1]);
 FOLK.rank(L,0,62,P,13,i=>({o:[24,0,FRONT_+i*P],top:-66,X:[0,0,1],Z:[-1,0,0],d:100}),[0,1]);
 FOLK.sheet(L,[0,-69,(FRONT_+END)/2],[25,0,0],[0,1,0],[0,0,(FRONT_-END)/2],0,P);
 // the far end: low along the middle, high at the sides
 [[720,24],[830,29],[960,34]].forEach(([d,p],n)=>FOLK.rank(L,-Math.ceil(1.6*d/p),Math.ceil(1.6*d/p),p,4,i=>{const x=i*p,u=x/d;return{o:[x,0,-d],top:d*(-.020+.020*n+.30*(Math.sqrt((u+.012)**2+.16)-.4)+.006*Math.sin(u*9+n*2)),X:[1,0,0],Z:[0,0,1],d}},[[2,0],[0,2],[2,0]][n],{odd:0}));
 return FOLK.pack(L)};
// ----- the gate at the end of the belt (belt axes): a closed row of the largest of them, and one is missing
const gate=()=>{const L=FOLK.list(),p=4200,h=p*R_,[x,y,z]=GATE;for(let i=-22;i<=22;i++)for(let j=0;j<5;j++){if(i==0&&j==2)continue;const pale=i&1,s=H(i*3.1+j*5.7),q=[x-Math.pow(Math.abs(i)/2,1.45)*900+1600,y+7100+2*h-h*(j+.5+(pale?.5:0)),z-430+i*p/2];if(q[1]<-3*h)continue;
  FOLK.put(L,q,[0,0,pale?-p:p],[0,h/2,0],[-p,0,0],pale?(s<.12?3:1):s<.35?2:s<.42?4:0,s,0,0,Math.abs(i)<5?0:1)}return FOLK.pack(L)};
// ----- the door (hall coordinates). The one who comes down into it: those above follow
const DP=26,DH=DP*R_,DTOP=DOOR[1]+.36*DH+DH;
const door=()=>{const A=FOLK.list(),B=FOLK.list();for(let i=-13;i<=13;i++)for(let j=-1;j<11;j++){const pale=i&1,s=H(i*2.3+j*7.7),leaf=!i&&j<=1,q=[DOOR[0]+i*DP/2,DTOP-DH*(j+.5+(pale?.5:0)),DOOR[2]];FOLK.put(leaf?B:A,q,[pale?-DP:DP,0,0],[0,DH/2,0],[0,0,DP],pale&&s>(Math.abs(i)-4)/7?1:s<.3?2:0,s,0,0,Math.abs(i)<6&&j<4?0:1)}return[A,B].map(FOLK.pack)};
let D=null,G=null;
const init=()=>{if(!D){const[a,b]=door();D={h:valley(),g:gate(),a,b}}G={h:FOLK.gpu(D.h),g:FOLK.gpu(D.g),a:FOLK.gpu(D.a),b:FOLK.gpu(D.b)};FOLK.reach(G.h,[-550,550,629],[0,0,-330],.62,350,2600)};
// its own light. lv: the song's level, k: how much of the light is on, z: the lightning
const light=(lv,k=1,fog=.0027,z=0)=>{frame.fog.set([.020+.27*z,.004+.175*z,.007+.105*z,fog*(1-.45*z)]);frame.key.set([-.4511,.5514,.7018,1.75*lv*k]);frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.15*k,.055*k,.062*k,1]);frame.rim.set([.22*k,.022*k,.03*k,0]);frame.lamp.set([0,0,0,0]);frame.lampC.set([1,.62,.28,7])};
const ST=[0,1,.10,0],ON=[0,1,.10,0];
// z: the lightning; dim: how light the place is without it; turn: how far they have turned to us
return{init,light,GATE,DOOR,SKY,hall:(e,q,z=0,dim=1,turn=0)=>{ST[0]=z;ST[1]=dim;FOLK.draw(G.h,e,q,{st:ST,l:G.h,turn,near:1})},gate:e=>FOLK.draw(G.g,e,0,{st:ON,near:1}),
 door:(e,k)=>{FOLK.draw(G.a,e,0,{st:ON,near:1});FOLK.draw(G.b,e,0,{st:ON,near:1,off:[0,(1-k)*DH,0]})},info:()=>D&&Object.values(D).map(FOLK.count)}})();
