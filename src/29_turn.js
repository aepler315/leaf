// ---------- the place is a leaf of a book too, and something turns it. We lie on it
// `sheetTurn` in 02_glsl rolls everything a world draws round one crease without a break: ground, rollers and folds go over together. Here is where each crease
// runs and how far the leaf has gone at bar b. All of it depends on b alone, so a seek lands in the same turn.
// RULE: nothing is turned and nothing printed while she can be seen (55.7-57.4, 93.7-95.6, 99.9-101.4, 105.6-107): the skylines she is seen over stand as 26, 27 and 28 made them.
// What opens and shuts to let us through (the gate, the door) lies flat.
const WITH={turning:true,rooms:true,hold:true};                // set one to false for the film without it
// p: a point on the crease; l: which way the leaf runs out from it; n: up out of it; all in the coordinates of the place `enter` put us in. th: how far it has gone,
// R: the radius of the roll, k: how much the part beyond the roll bows. gap: how far from p the crease is; other: angle of the other side (0: it stays);
// lag: how much further it has got per unit along the crease; top: the most it turns. Takes effect with the next frame.push()
const turnOver=(p,l,n,[th,R,k=0],{gap=0,other=0,lag=0,top=9}={})=>{const e=sub(p,E);frame.foldP.set([...e,th]);frame.foldL.set([...l,R]);frame.foldN.set([...n,k]);frame.foldE.set([gap,other,lag,top])};
const flatAgain=()=>{frame.foldP[3]=frame.foldE[1]=0};         // `enter` does this for every world
const LEAF=(()=>{
const Y=[0,1,0];
// Both return whether anything is turned. Calm mode turns everything half as far
const lift=(v,p,l,n,{other=0,top=9,...how}={})=>{if(v[0]<1e-4)return false;const c=CALM?.5:1;turnOver(p,l,n,[v[0]*c,v[1],v[2]],{other:other*c,top:top*c,...how});return true};
const turn=(...a)=>WITH.turning&&lift(...a);                   // a whole place
// 44-51: the plain goes over our heads as we leave it, rolling up from beyond the hub. [bar, angle, radius, bow]
const OVER=curve([[44.2,0,340,0],[45.6,.10,330,-.00008],[47.0,.85,300,-.00022],[48.0,1.85,230,-.00020],[49.0,2.65,165,-.00012],[50.0,3.06,120,-.00003],[51.2,3.10,118,0]]);
const OUTW=nrm([.294,-.956,0]),OC=add(irisC(-1),OUTW,-1200);   // the crease lies across our way out, on our side of the hub
// 107-111.7: the second plain has lain shut over our last room, and is laid open again
const OPEN=curve([[107,2.95,300,0],[108.2,2.55,420,.00010],[109.2,1.95,520,.00022],[109.9,1.35,560,.00026],[110.6,.62,560,.00020],[111.3,.10,560,.00005],[111.7,0,560,0]]);
const LC=add(irisC(1),[1,0,0],330);
// 57.8-62.5: the hills shut on us like a book, along the line on which we drop. The left comes first. [bar, left, radius, right]
const CLOSE=curve([[57.8,0,220,0],[58.4,.05,210,0],[59.0,.34,190,.03],[59.5,1.0,160,.14],[60.05,1.52,130,.55],[60.6,1.85,100,1.25],[61.4,1.95,80,1.75],[62.5,2.0,70,1.9]]);
const DL=(()=>{const f=CITY.way(60.2).f;return nrm([f[2],0,-f[0]])})(),DC=add(CITY.DOWN,Y,-40);
// 84-93: the left side of the valley stands over us as we climb to it and is laid open for the sighting; 96-98.2: it goes over behind us as we are drawn out. Far off it
// has always got further than beside us. [bar, angle beside us, radius, most it turns]
const VALLEY=curve([[86,.95,60,1.40],[89.6,.95,60,1.40],[90.8,.70,60,1.40],[91.8,.28,60,1.10],[92.5,.09,60,.45],[93.0,0,60,0],[96.0,0,60,0],[96.6,.10,60,.75],[97.3,.40,60,1.30],[98.2,.95,60,1.42]]);
// 101.5-105.2: the land we saw first goes up and over behind us while the next one is laid down before us
const FIRST=curve([[101.5,0,150],[102.3,.35,150],[103.2,1.25,140],[104.2,2.0,120],[104.7,2.0,110],[105.2,0,150]]),NEXT=curve([[101.5,0,210],[102.7,1.25,190],[103.3,1.3,185],[104.2,.72,200],[104.9,.08,210],[105.2,0,210]]);
// how much of the room is still printed on the land. It drains out of it before every sighting
const PAPER=curve([[45.8,0],[48.4,1.2],[52.6,1.2],[54.5,0],[57.8,0],[59.3,1.2],[62.6,1.2],[64,0],[86,0],[87.4,1.2],[91,1.2],[92.8,0],[95.9,0],[97.4,1.2],[98.2,1.2],[98.21,0],[101.5,0],[102.7,1.2],[103.9,1.2],[105.1,0],[107.05,0],[108,1.2],[109,1.2],[110,0]]);
// ----- it takes hold of us first. Our own page is lifted by the side from which the place will come over, then the view gives way toward it and stays there. No rocking
// how far our own left and right side are turned up
const HELD=curve([[45.0,0,0],[45.8,.25,0],[46.8,1.0,0],[48.0,1.7,.1],[49.2,1.5,.1],[50.4,.5,0],[51.4,0,0],[107.4,0,0],[107.6,1.3,.1],[108.9,1.4,.1],[110,.9,0],[111,.1,0],[111.6,0,0]]);
// how far the view leans. Below 0 our left goes up
const LEAN=curve([[44.6,0],[45.4,.10],[46.6,-.30],[47.8,-.42],[49.4,-.42],[51.6,-.16],[53.0,0],[58.4,0],[59.3,-.22],[60.0,-.26],[60.9,0],[77.2,0],[78.8,-.24],[82.6,-.28],[84.4,-.14],[85.8,0],[102.0,0],[103.0,-.24],[103.9,-.18],[104.6,0],[108.6,0],[109.5,-.22],[110.5,-.10],[111.3,0]]);
return{
 // our own page, which is held at x, S[0], S[1] before the eye
 self:(b,x,S)=>{const[l,r]=HELD(b);return WITH.hold&&l+r>0&&lift([Math.max(l,2e-4),.42],add(add(add(E,AX.r,x),AX.u,S[0]),AX.b,S[1]),mul(AX.r,-1),AX.u,{gap:.45,other:r})},
 // q: which way the camera looks
 lean:(q,b)=>{const w=WITH.hold?LEAN(b)*(CALM?.5:1):0,s=Math.sin(-w/2),c=Math.cos(w/2);return w?[q[0]*c+q[1]*s,q[1]*c-q[0]*s,q[2]*c+q[3]*s,q[3]*c-q[2]*s]:q},
 // the slant of the first page's crease, u: how far it has turned. A hand takes the lower corner, and the fold climbs from the feet
 corner:u=>WITH.hold?.80*(1-ss(.10,.80,u)):0,
 rooms:b=>WITH.rooms?PAPER(b):0,
 plain:(b,second)=>second?turn(OPEN(b),LC,[-1,0,0],HN):turn(OVER(b),OC,OUTW,HN),
 yard:b=>turn(OPEN(b),inP(PLAINF,mirW(LC)),inD(PLAINF,mirW([-1,0,0])),inD(PLAINF,HN)),   // what stands on the second plain, in its own coordinates
 hills:b=>{const v=CLOSE(b);return turn([v[0],v[1]],DC,DL,Y,{other:v[2],gap:34,lag:-.0004,top:2})},
 valley:b=>{const v=VALLEY(b);return turn([v[0],v[1]],[0,-68,0],[-1,0,0],Y,{other:.12*v[0],gap:22,lag:-1/55,top:v[2]})},
 arch:(k,b)=>k?turn(NEXT(b),[0,-60,-110],[0,0,-1],Y):turn(FIRST(b),[0,-60,-70],[0,0,-1],Y)}})();
