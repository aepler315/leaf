// ---------- where each world stands. The camera's way is one line through all of them; a world is only exchanged for another where something real is in the way
// (see `scene`). The plain's own coordinates have y out of the plain. e1: the direction in which we leave it, toward the city
const PLAINF=place(irisC(-1),[1,0,0],HN,[0,-1,0]);
const CITYF=(()=>{const f=nrm([-.966,-.259,0]),r=cross(f,HN),a=.787,c=.617;return place(add(add(irisC(-1),[-1975,715,80]),f,1400),nrm(add(mul(f,a),r,c)),HN,nrm(add(mul(r,a),f,-c)))})();
// the press lies on the floor of the city, straight under the place where we drop; its -z is the way we were looking
const PRESSF=within(CITYF,(()=>{const f=CITY.way(60.2).f,z=nrm([-f[0],0,-f[2]]);return place([CITY.DOWN[0],CITY.FLOOR,CITY.DOWN[2]],[z[2],0,-z[0]],[0,1,0],z)})());
// the hall stands behind the gate at the end of the belt, sixty times larger than the press
const GATEH=[-400,-260,175];                                   // the gate, seen from the hall
const BELTF=within(PRESSF,place([0,0,0],BX,[0,1,0],BZ)),GATEP=inP(PRESSF,outP(BELTF,HALL.GATE)); // the belt's own axes; the gate in press coordinates
const HALL1=within(PRESSF,place(add(GATEP,GATEH,-60),[1,0,0],[0,1,0],[0,0,1],60));
// the city of arches stands on high ground beyond the rim of the mirrored plain and has the same upright, so that the plain is first seen from the side, low over
// its skyline; the hall is one dark building in it. AWAY_: from the last room toward the place where we come over the last roofs
const AWAY_=nrm([.05,-1.4,.46]),ARCHF=(()=>{const h=homeC(),z=nrm([AWAY_[0],AWAY_[1],0]),x=cross(HN,z),p=ARCH.PASS,at=add([-h[0],h[1],h[2]],AWAY_,4800);return place(add(add(add(at,x,-p[0]),HN,-p[1]),z,-p[2]),x,HN,z)})(),ARCH2=within(ARCHF,ARCH.HB2),HALL2=within(ARCHF,place(add(ARCH.DOORB,HALL.DOOR,-.5),[1,0,0],[0,1,0],[0,0,1],.5));
// so the hall stands in two places. While we are inside it nothing else can be seen, and there, at bar SHIFT, the camera's coordinates pass from one to the other
const SHIFT=94.6;
const shiftP=(p,late)=>late?outP(HALL2,inP(HALL1,p)):outP(HALL1,inP(HALL2,p));
const shiftQ=(q,late)=>{const[A,B]=late?[HALL1,HALL2]:[HALL2,HALL1],{r,u,b}=qAxes(q),f=v=>outD(B,inD(A,v));return qFrom(f(r),f(u),f(b))};
