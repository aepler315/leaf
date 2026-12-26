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
 return STOCK.pack(L);
}
let D=null,G=null;
const init=()=>{
 if(!D)D={h:valley(),t:valley(true),gL:seam(true,-1),gR:seam(true,1),a:seam(false,-1),b:seam(false,1)};
 G={};for(const name of Object.keys(D))G[name]=STOCK.gpu(D[name]);
 STOCK.reach(G.h,[-550,550,629],[0,0,-330],.62,350,2600)
};
// its own light. lv: the song's level, k: how much of the light is on, z: the lightning
const light=(lv,k=1,fog=.0027,z=0)=>{frame.fog.set([.020+.27*z,.004+.175*z,.007+.105*z,fog*(1-.45*z)]);frame.key.set([-.4511,.5514,.7018,1.75*lv*k]);frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.15*k,.055*k,.062*k,1]);frame.rim.set([.22*k,.022*k,.03*k,0]);frame.lamp.set([0,0,0,0]);frame.lampC.set([1,.62,.28,7])};
const ST=[0,1,.10,0],ON=[0,1,.10,0];
// z: the lightning; dim: how light the place is without it; turn: how far they have turned to us
return{init,light,GATE,DOOR,SKY,hall:(e,q,z=0,dim=1,turn=0)=>{ST[0]=z;ST[1]=dim;STOCK.draw(frame.foldP[3]>0?G.t:G.h,e,q,{st:ST,l:G.h,turn})},gate:(e,b)=>{
  const open=ss(84.1,86.12,b),gap=360+open*2070;
  STOCK.draw(G.gL,e,0,{st:ON,off:[0,0,-gap]});
  STOCK.draw(G.gR,e,0,{st:ON,off:[0,0,gap]});
 },
 door:(e,k)=>{
  // The leading edge catches, then the other one overshoots to seal it.
  const gap=11*(1-k);
  STOCK.draw(G.a,e,0,{st:ON,off:[-gap+2*k,0,0]});
  STOCK.draw(G.b,e,0,{st:ON,off:[gap-2*k*k,0,-1.5]})
 },info:()=>D&&Object.values(D).map(STOCK.count)}})();
