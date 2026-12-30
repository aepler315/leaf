// Two pleated edges separate to let us through. Later we see the same seam
// from behind as it closes. Keep the sky above the stepped fabric clear.
const HALL=(()=>{
const SKY={a:[-.030,.296,.049,.017],b:[.138,.281,.058,.024],l:[-.03,-1,.075,1],s:[31.7,9.2]},GATE=beltPt(61000),DOOR=[0,3,64],R_=STOCK.RAT;
// ----- the valley
const P=7,FRONT_=-13,END=-700,STEPS=14,sx=k=>25+14.5*k,sy=k=>-46+5.5*k+.72*k*k,topAt=x=>{const k=(Math.abs(x)-25)/14.5;return k<0?-68:sy(Math.min(STEPS-1,Math.floor(k)))};
// bent: the same for while it is turned. The long sheets are in pieces that can bend, the left tiers go on into the end wall, which no longer hides where they
// stop, and the far end stops where it is out of sight: all that hangs below would come up as a wheel
const valley=bent=>{const L=STOCK.list();
 for(const s of[-1,1])for(let k=0;k<STEPS;k++){const z0=s<0?FRONT_-4:420,rise=k?sy(k)-sy(k-1):22,m=Math.max(1,Math.ceil(rise/(P*R_)-.35));
  STOCK.rank(L,bent&&s<0?-1:0,Math.floor((z0-END)/P),P,m,i=>{const z=s<0?Math.min(z0-i*P,FRONT_-1):z0-i*P;return{o:[s*sx(k),0,z],top:sy(k),Z:[-s,0,0],d:Math.hypot(sx(k)*.8,z,sy(k))+(z>0?40:0)}},[[0,1],[2,0],[0,2],[2,1]][k%4],{slide:k&1?1:-1});
  // underside of the terraces
  STOCK.run(L,[s*(sx(k)+7.25+3),sy(k)-P*R_-6],z0,END,7.25,6,2,P,z=>!bent?1e4:z>56?z-56:s<0&&z>-110?14:50)}
 // the end of the left side, and what we come up along
 STOCK.rank(L,-33,3,P,m_=>Math.min(22,Math.ceil((m_.top+330)/(P*R_))),i=>({o:[i*P,0,FRONT_],top:topAt(i*P)+1,Z:[0,0,1],d:90}),[0,1]);
 STOCK.rank(L,0,62,P,13,i=>({o:[24,0,FRONT_+i*P],top:-66,Z:[-1,0,0],d:100}),[0,1]);
 STOCK.sheet(L,[0,-69,(FRONT_+END)/2],[25,0,0],[0,1,0],[0,0,(FRONT_-END)/2],0,P);
 // the far end: low along the middle, high at the sides
 [[720,24],[830,29],[960,34]].forEach(([d,p],n)=>STOCK.rank(L,-Math.ceil(1.6*d/p),Math.ceil(1.6*d/p),p,bent?b=>cl(Math.ceil((b.top+100)/(p*R_)),1,4):4,i=>{const x=i*p,u=x/d;return{o:[x,0,-d],top:d*(-.020+.020*n+.30*(Math.sqrt((u+.012)**2+.16)-.4)+.006*Math.sin(u*9+n*2)),Z:[0,0,1],d}},[[2,0],[0,2],[2,0]][n]));
 return STOCK.pack(L)};
// One continuous length of paper either side of the passage. The inner
// edges travel farther than their depth so we never see through a cut.
function seam(gate,side){
 const L=STOCK.list(),p=gate?3300:13,O=gate?GATE:DOOR;
 const width=gate?16:19,high=gate?6:7;
 STOCK.rank(L,0,width,p,5,i=>{
  const v=i*p*side,depth=p*(.17*Math.sin(i*1.36)-.032*i*i);
  const o=gate?add(O,[depth,0,v]):add(O,[v,0,depth]);
  const top=O[1]+p*(high+.42*Math.sin(i*.66+side)-.14*i);
  return {o,top,Z:gate?[-1,0,0]:[0,0,1],d:p*(1+Math.abs(i))};
 },[side<0?0:2,1]);
 // tier under tier in front of it (31_land), so that neither side is one flat thing
 const T=STOCK.list();
 for(let j=0;j<9;j++){
  const q=p*[.62,.41,.80][(j*5+(side<0?1:0))%3],n=Math.floor(width*p/q),at_=(high+.1-1.05*LAND.step(j+1,side<0?.2:.7))*p,k=p*(.34+.10*((j*3)%4));
  STOCK.rank(T,gate?2:0,n,q,3,i=>{                                 // the gate's own edge we pass closely, it stands alone
   const u=i*q/p,v=i*q*side,depth=p*(.17*Math.sin(u*1.36)-.032*u*u)-(gate?k:-k);
   return{o:gate?add(O,[depth,0,v]):add(O,[v,0,depth]),top:O[1]+at_+p*(.42*Math.sin(u*.66+side)-.14*u)+q*.7*Math.sin(i*.33+j*2),Z:gate?[-1,0,0]:[0,0,1],d:p*(1+u)};
  },[[2,0],[0,1],[0,2],[2,1],[0,1]][(j*3+(side<0?1:0))%5],{slide:j&1?1:-1,firm:gate?6:side<0?5:3});
 }
 return[STOCK.pack(L),STOCK.pack(T)];
}
let D=null,G=null;
const init=()=>{
 if(!D){D={h:valley(),t:valley(true)};for(const[k,g,s]of[['gL',1,-1],['gR',1,1],['a',0,-1],['b',0,1]])[D[k],D[k+'_']]=seam(g,s)}
 G={};for(const name of Object.keys(D))G[name]=name.endsWith('_')?STOCK.field(D[name],name[0]=='g'?0:1):STOCK.gpu(D[name]);     // the gate we pass closely, the door only shuts behind us
 STOCK.reach(G.h,[-550,550,629],[0,0,-330],.62,350,2600)
};
// its own light. lv: the song's level, k: how much of the light is on, z: the lightning
const light=(lv,k=1,fog=.0027,z=0)=>{frame.fog.set([.020+.27*z,.004+.175*z,.007+.105*z,fog*(1-.45*z)]);frame.key.set([-.4511,.5514,.7018,1.75*lv*k]);frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.15*k,.055*k,.062*k,1]);frame.rim.set([.22*k,.022*k,.03*k,0]);frame.lamp.set([0,0,0,0]);frame.lampC.set([1,.62,.28,7])};
const SINK=60,ST=[0,1,.10,0],ON=[0,1,.10,0],both=(k,e,off)=>{const how={st:ON,off,cut:LEAF.loose(B_),deep:.06*LEAF.loose(B_)};STOCK.draw(G[k],e,0,how);
 // the tiers in front are gone before a sighting begins, downwards
 if(WITH.one&&how.cut>0)STOCK.draw(G[k+'_'],e,0,{...how,off:add(off,[0,1,0],-SINK*(1-ss(0,.6,how.cut)))})};
// z: the lightning; dim: how light the place is without it; turn: how far they have turned to us
return{init,light,GATE,DOOR,SKY,hall:(e,q,z=0,dim=1,turn=0)=>{ST[0]=z;ST[1]=dim;STOCK.draw(frame.foldP[3]>0?G.t:G.h,e,q,{st:ST,l:G.h,turn,cut:LEAF.loose(B_),deep:.06*LEAF.loose(B_)})},gate:(e,b)=>{
  // it gets up as the ribbons do. In calm mode we look that way already, and it would be there at one stroke
  const open=ss(84.1,86.12,b),gap=360+open*2070,down=WITH.one?-4e4*(1-ss(77.3,78.3,b)):0;
  for(const[k,s]of[['gL',-1],['gR',1]])both(k,e,[0,down,s*gap]);
 },
 door:(e,k)=>{
  // The leading edge catches, then the other one overshoots to seal it.
  const gap=11*(1-k);
  both('a',e,[-gap+2*k,0,0]);both('b',e,[gap-2*k*k,0,-1.5])
 },info:()=>D&&Object.values(D).map(STOCK.count)}})();
