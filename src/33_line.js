// ---------- the line we belong to runs on through all of it (29_turn, WITH.one): the one we stood in, along our way, down in the fold, one print behind the other.
// So whatever part of the land we look at, there is the same row in it, and it leads to where we are going or to where we come from.
// Many in it are only the plain side of the paper. They stand on the crests, each as large as it is right for how high we go over it there. No two are alike: size, lean and side
// go by the order of 25_stock. Before a sighting they are drawn down into the fold.
const LINE=(()=>{
let T=null;
// the highest crest near (x, z) that is still below y
const crests=Ds=>{const C=[];for(const D of Ds)for(const d of D.o)for(let i=0;i<d.length;i+=16)if(d[i+3]%32>=16)C.push([d[i],d[i+1],d[i+2],d[i+14]]);
 return(x,y,z,r)=>{let t=-1e9;for(const c of C){if(c[1]>=y||c[1]<=t)continue;const u=c[0]-x,v=c[2]-z,s=r+c[3];if(u*u+v*v<s*s)t=c[1]}return t}};
// way: [x,y,z] close together; ground(x,y,z,r); most: how high above it they are still made larger
const along=(way,ground,seed,{side=.3,size=.44,most=1e9,gap=.40,turn=5}={})=>{const L=[];let s=0,next=0,h=0,n=0;
 for(let i=1;i<way.length;i++){const a=way[i-1],p=way[i],d=[p[0]-a[0],p[2]-a[2]],l=Math.hypot(...d);if(l<1e-5)continue;s+=l;if(s<next)continue;
  const f=[d[0]/l,0,d[1]/l],g=ground(p[0],p[1]-.5,p[2],Math.max(4,.35*h));if(g<-1e8)continue;h=Math.min(most,p[1]-g);
  const v=SPREAD(n,seed),v2=SPREAD(n+7,seed+3),o=side*h*(LAND.never(s/(h*9),seed)),w=size*h*(.72+.55*v),t=w*(.60+.35*v2);
  L.push({p:[p[0]-f[2]*o,g-.12*t,p[2]+f[0]*o],f,w,t,k:n,v,v2,cloth:SPREAD(n,seed+turn)<.42});n++;next=s+gap*h*(LAND.step(n+1)-LAND.step(n))}
 return L};
const init=()=>{if(!WITH.one)return;if(!T)LAND.asMade(()=>{const w=(F,a,b,s,m)=>LAND.wayIn(F,a,b,s,m),D=LAND.lists();T={};
 const gp=crests([D.plain]),gh=crests(CITY.lists()),gl=crests([D.last]);
 T.plain=along(w(PLAINF,44.7,51.3,.004),gp,1,{most:400,turn:6.096});     // turn: so that the two beside our page at 49 show their plain side. Seen dimly, the room on them was a face
 T.hills=along(w(CITYF,50.6,60.1,.004),gh,2);
 T.last=along(w(PLAINF,107.6,112.6,.003,true).reverse(),gl,5,{most:700});
 // in the valley it stands along the bottom
 T.hall=along([...Array(700)].map((_,i)=>[0,-8,-18-i]),()=>-68,6,{side:.12})})};
const COL=[0,2,0,2,2];
// a row that is as long as it is: only what is in the picture, and not so far off that it is a few points
const draw=(k,b)=>{if(!WITH.one||!T||!T[k])return;const live=LEAF.loose(b)*(k=='last'?ss(102.8,103.5,b):1);if(live<=.0004)return;const wide=ss(0,.05,live);folds.begin(); // a sheet keeps its thickness however low it is, so at the very last it also draws in from the sides
 for(const q of T[k]){const p=sub(q.p,E),d=len(p);if(q.w<.010*d)continue;const z=-dot(p,AX.b);if(z<-2*q.w)continue;if(Math.abs(dot(p,AX.r))>z*TN*ASP+2*q.w||Math.abs(dot(p,AX.u))>z*TN+2*q.w)continue;
  const a=(q.v-.5)*.9,y=(q.v2-.5)*.7,f=rotv(q.f,[0,1,0],y),u=nrm(add([0,Math.cos(a),0],f,Math.sin(a))),fw=nrm(cross(cross(u,f),u));
  folds.push(p,u,fw,q.t*live,q.w*wide,q.cloth?COL[q.k%5]:0,q.k,.10+.16*q.v2,.16*Math.sin(q.k*.9),q.cloth?0:.66)}
 folds.draw(.05)};
return{init,draw}})();
