// ---------- two places at once (29_turn, WITH.two). The page of the last room has a crease that runs up between our own knees. To the right of it the room gets its depth
// back and is an ordinary room. The left half gives way from its lower corner and falls back, and what it falls on is the land: that lies on its side there, with an upright of
// its own, and our page is the first of a long row of pages laid out on it. Two places on one sheet, and we are on the crease.
// What lifts the page of the small book lifts our half too, and then the others down the row. When it goes over in the end, so does ours: the land is covered, and what was
// printed on that half stands up again as in a children's book. The crease stays.
// Everything hangs on the page of the seat (30_path), given as [across, up] in tangents seen from there: across is counted to the left, because the room is mirrored.
const TWO=(()=>{
const LOW=-.62,HIGH=.24,SC=.1;                                 // the two heights at which the crease is given; how large a unit of the land is
const FAR_=()=>mix(1.25,.93,ss(.9,1.6,ASP));                   // how far from our page's plane the land lies: further on a narrow screen, or our page would hide it
const ACTS=[119.15,121.15,123.15,125.15],OVER=[127.15,127.95];
// how far to the left the crease crosses those heights: it comes in over the corner at our feet, climbs, and stops. Then how far the left half has fallen back. In calm mode it takes twice as long
const LO_=curve([[0,1.34],[.32,.95],[.74,.20],[1.07,.045]],true),HI_=curve([[0,2.6],[.32,1.90],[.82,.50],[1.17,.12]],true),GIVE=curve([[0,0],[.27,.17],[.72,.65],[1.22,1]]);
// on a very wide screen it starts further out: it always comes in from outside the picture
const out_=x=>x<.32?Math.max(0,TN*ASP-1.24)*(1-ss(0,.32,x)):0,LO=x=>LO_(x)+out_(x),HI=x=>HI_(x)+out_(x);
const since=b=>(b-115.98)*(CALM?.5:1);
// 0: the page lies, 1: it has gone over. In between, every two bars, it is lifted, held and laid down again. late: how much later than the small book's
const lift_=b=>again(b,ACTS)*(CALM?.4:1),act=(b,late=0)=>Math.max(sss(OVER[0]+late*.5,OVER[1],b),lift_(b-late));
const on=b=>WITH.two&&b>115.98;
const th=b=>GIVE(since(b))*FAR_()*(1-act(b,.03));
// how flat that half still is, how much of it is paper, and how much the paper reaches into the other
const FLAT=curve([[127.40,1],[128.10,0]]),PAPR2=curve([[127.55,.42],[128.45,0]]);
// the crease at bar b: a point of it, which way it runs up; and what is left of it turned back by a
const crease=b=>{const s=SEAT(),q=(x,y)=>add(add(s.c,s.e,x*ROOM_D),HA,y*ROOM_D),p=q(LO(since(b)),LOW),r=q(HI(since(b)),HIGH);return{p,r,c:nrm(sub(r,p))}};
const fold=(C,a)=>({d:v=>rotv(v,C.c,a),p:v=>add(C.p,rotv(sub(v,C.p),C.c,a))});
// where the land lies. Its middle is the middle of our page's left edge; up is off the page, and it runs away from that edge along -z
const LIES=(()=>{let F=null,of;return(a=FAR_())=>{if(F&&of==a)return F;of=a;const s=SEAT(),f=fold(crease(122),a);return F=place(f.p(add(s.c,s.e,PW/2)),f.d(mul(HA,-1)),f.d(s.N),f.d(mul(s.e,-1)),SC)}})();
// the bottom of the land, where the pages lie: how far it has wound aside at z
const bottom=z=>{const d=Math.max(0,-z-20);return 9*(LAND.never(d/150,1.3)-LAND.never(0,1.3))*ss(0,120,d)};
const PAGE=PW/SC,WIDE=PHh/SC,GAP=2.6,ROWN=26;                  // our page in those units, how far apart they lie, how many there are
// the row. Each lies on the land as ours does, and is lifted after it. In the end only ours goes over
const up=(b,k)=>lift_(b-.10-.045*k),row=b=>{pageM.n=0;for(let k=0;k<ROWN;k++){const z=-GAP-k*(PAGE+GAP),a=up(b,k)*FAR_(),t=Math.atan2(bottom(z-PAGE)-bottom(z),PAGE);
  PG(sub([bottom(z),.25,z],E),nrm([Math.sin(t)*Math.cos(a),Math.sin(a),-Math.cos(a)]),PAGE,[-1,0,0],WIDE,.10*Math.sin(k*2.4)-.5*a,LAY[(k+1)%48],-1,.10,1,0,0)}
 pageP.use().tex('prints',prints).f('mir',1).f('gut',0);pageM.draw()};
// the crease in the picture, W x H points large: [a, b, c], a x + b y + c is how far a point lies to the right of it, in tangents of the view
const line=(C,W,H)=>{const q=p=>{const v=rel(p),z=-dot(v,AX.b);return[W/2+dot(v,AX.r)/z/TN*H/2,H/2+dot(v,AX.u)/z/TN*H/2]},p=q(C.p),r=q(C.r),a=r[1]-p[1],b=p[0]-r[0],l=Math.hypot(a,b)*H/2/TN;return[a/l,b/l,-(a*p[0]+b*p[1])/l]};
// keeps everything that is drawn from now on to the left of it, until the depth is cleared
let veil;const init=()=>{veil=prog('two','uniform vec4 at,to;void main(){vec2 p=(gl_VertexID&1)==0?at.xy:at.zw;if(gl_VertexID>1)p+=to.xy;gl_Position=vec4(p,-1.,1.);}','void main(){}')};
const only=(L,W,H)=>{const n=L[0]*L[0]+L[1]*L[1],r=4*(W+H)/Math.sqrt(n),x=-L[0]*L[2]/n,y=-L[1]*L[2]/n,X=v=>v*2/W-1,Y=v=>v*2/H-1;
 gl.colorMask(false,false,false,false);veil.use().v4('at',X(x-L[1]*r),Y(y+L[0]*r),X(x+L[1]*r),Y(y-L[0]*r)).v4('to',L[0]*r*2/W,L[1]*r*2/H,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.colorMask(true,true,true,true)};
// the room's matrix M with that turn put before it. The room has coordinates of its own
const inRoom=(b,a,o,M)=>{const q=(x,y)=>add(add(add(ROOM_EYE,P0F,ROOM_D),[1,0,0],x*ROOM_D),P0U,y*ROOM_D),p=q(LO(since(b)),LOW),c=nrm(sub(q(HI(since(b)),HIGH),p)),R=v=>rotv(v,c,a),D=v=>[0,1,2].map(i=>M[i]*v[0]+M[4+i]*v[1]+M[8+i]*v[2]);
 return mBasis(o,D(R([1,0,0])),D(R([0,1,0])),D(R([0,0,1])),add(D(sub(p,R(p))),[M[12],M[13],M[14]]))};
// what the room is to be drawn with, on either side. whole: both halves are one again, only the crease is left
const whole=b=>b>128.45;
const side=(b,left,how,M,o)=>{const c=line(crease(b),frame.res[0],frame.res[1]),l=mix(1,.4,ss(127.9,128.45,b));
 if(!left)return Object.assign(how,{cut:c,seam:[.34*(1-ss(127.6,128.4,b)),l,1,whole(b)?9:0]});
 const a=th(b),p=PAPR2(b);inRoom(b,a,o,M);return Object.assign(how,{M:o,flat:FLAT(b),crop:Math.exp(3.7*Math.pow(cl((b-127.4)/.7),3)),paper:p,body:mix(how.body,1,cl(p/.42)),cut:c.map(v=>-v),seam:[0,l,1-.30*Math.sin(a),0]})};
return{on,crease,fold,th,act,up,ROWN,LIES,bottom,row,line,side,whole,init,only,
 // the land beside us can be seen until our half is a room again
 land:b=>on(b)&&b<128.3}})();
