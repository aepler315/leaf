// ---------- the third sighting (bars 97.5-108.5): strangers in one city of arches, cables and halls that, from one place, join into a few long lines.
// Own coordinates: V is the origin, y up. We come to V backwards, out of a door in the dark at its middle, leave, and come back to it.
const ARCH=(()=>{
// Picture coordinates: u right, v up, on the plane one unit in front of V, divided by TNV (so v runs -1..1 at V).
const TNV=.55,PITCH=.13,BANK=.17,VQ=qLook([0,Math.sin(PITCH),-Math.cos(PITCH)],[BANK,1,0]),VA=qAxes(VQ);
const ray=(u,v,d)=>{const a=u*TNV*d,b=v*TNV*d;return[VA.r[0]*a+VA.u[0]*b-VA.b[0]*d,VA.r[1]*a+VA.u[1]*b-VA.b[1]*d,VA.r[2]*a+VA.u[2]*b-VA.b[2]*d]}; // world point seen from V at (u,v), depth d
const pic=p=>{const d=-dot(p,VA.b);return[dot(p,VA.r)/(d*TNV),dot(p,VA.u)/(d*TNV),d]};
let kP,kBox,kWheel;const kMen=[];
const KV=`layout(location=0) in vec3 g;layout(location=1) in vec3 n;layout(location=2) in vec4 i0;layout(location=3) in vec4 i1;layout(location=4) in vec4 i2;layout(location=5) in vec4 i3;
uniform vec3 eye;out vec3 P;out vec3 N;out vec3 q;out vec3 l;out float Y;flat out vec4 f;
void main(){vec3 w=i0.xyz+i1.xyz*g.x+i2.xyz*g.y+i3.xyz*g.z;P=w-eye;Y=w.y;vec3 s=vec3(length(i1.xyz),length(i2.xyz),length(i3.xyz));N=i1.xyz*n.x/(s.x*s.x)+i2.xyz*n.y/(s.y*s.y)+i3.xyz*n.z/(s.z*s.z);q=g*s;l=n;f=vec4(i0.w,i1.w,i2.w,i3.w);gl_Position=PV*vec4(P,1.);}`;
// f: kind, stripe width, phase, pattern (0 lines run along the length z, 1 wheel, 2 bands across the length, 3 windows)
const KF=`in vec3 P;in vec3 N;in vec3 q;in vec3 l;in float Y;flat in vec4 f;out vec4 o;
void main(){vec3 a=abs(l);float s=f.w>1.5&&f.w<2.5?q.z+(a.z>.5?q.x:0.):f.w>.5&&f.w<1.5?(a.z>.5?length(q.xy):q.z*2.):(a.x>.5?q.y:q.x);
 float x=s/f.y+f.z,w=fwidth(x),t=strp(x,w);vec3 c=mix(OX*1.05,CR*1.1,t);
 if(f.x>.5)c=mix(CU*.80,OX*1.15,t);if(f.x>1.5)c=mix(BK*2.6,CR*1.1,t*.7);if(f.x>3.5)c=mix(TE*1.5,BK*2.,t);if(f.x>4.5)c=mix(OX*1.45,OX*.5,t);if(f.x>5.5)c=BK*.7;if(f.x>6.5)c=mix(TE*3.5+vec3(.09,.045,.02),TE*.9,t);if(f.x>7.5)c=mix(BK*1.3,CR*.62,t);
 float up=smoothstep(-260.,40.,Y);vec3 k=lit(c,normalize(N),P,mix(.12,1.,up));
 if(f.x>2.5&&f.x<3.5)k=mix(GO*2.1,OX*.9,t*.6);
 if(f.w>2.5&&a.y<.5){vec2 h=vec2(a.x>.5?q.y:q.x,q.z)/f.y,g=fract(h)-.5,fw=fwidth(h);float m=max(fw.x,fw.y),in_=(1.-smoothstep(.20,.20+fw.x,abs(g.x)))*(1.-smoothstep(.32,.32+fw.y,abs(g.y)));vec2 id=floor(h)+f.z*9.;float on=step(.88,h1(id*.17));
  vec3 z=mix(k*.25,GO*1.35,on);k=mix(k,mix(k,z,in_),1.-smoothstep(.3,.9,m));}
 o=vec4(fogged(k,P),1.);}`;
const B_D=[],W_D=[]; // instance lists, filled once
const rec=(L,p,x,y,z,k,sw,ph,pat)=>L.push(p[0],p[1],p[2],k,x[0],x[1],x[2],sw,y[0],y[1],y[2],ph,z[0],z[1],z[2],pat);
const box=(p,x,y,z,k=0,sw=1,ph=0,pat=0)=>rec(B_D,p,x,y,z,k,sw,ph,pat);
const beam=(a,b,w,k=0,h=w,sw=w*.7,pat=0,up=[0,1,0])=>{const d=sub(b,a),n=nrm(d);let x=cross(up,n);if(len(x)<.05)x=[1,0,0];x=nrm(x);const y=cross(n,x);box(mul(add(a,b),.5),mul(x,w),mul(y,h),mul(d,.5),k,sw,0,pat)};
const col=(x,z,y0,y1,w,k=2,d=w,sw=w*.7,pat=0,yaw=0)=>{const c=Math.cos(yaw),s=Math.sin(yaw);box([x,(y0+y1)/2,z],[c*w,0,s*w],[-s*d,0,c*d],[0,(y1-y0)/2,0],k,sw,H(x+z),pat)};
const wheel=(p,n,r,k=0,ph=0,th=1)=>{n=nrm(n);const x=nrm(cross(Math.abs(n[1])>.9?[1,0,0]:[0,1,0],n)),y=cross(n,x),X=add(mul(x,Math.cos(ph)),y,Math.sin(ph)),Y=cross(n,X);rec(W_D,p,mul(X,r),mul(Y,r),mul(n,r*th),k,r*.09,0,1)};
const man=(p,h,look,k=0)=>kMen.push({p,up:[0,1,0],fwd:nrm([look[0],0,look[2]]),h,look:nrm(look),tilt:.05,col:k,glow:.12});
// ---- the pieces. Each is an ordinary structure whose ends are placed on sight lines from V, at its own depth
// a moulded rib along P: across = in the picture, deep = away from V. taper: width multiplier along it
const rib=(P,w,k=1,{deep=1.3,sw=w*1.1,off=0,pat=0,tp=()=>1,skip=0,fl=null,ln=1}={})=>{for(let i=0;i<P.length-1;i++){if(skip&&i%skip==0)continue;const a=P[i],b=P[i+1],d=sub(b,a),n=nrm(d),c=mul(add(a,b),.5),e=fl||nrm(c),x=nrm(cross(n,e)),y=cross(x,n),t=tp(i/(P.length-1));box(add(c,x,off),mul(x,w*t),mul(y,w*deep),mul(d,.56*ln),k,sw,.5*(pat==2?i:0)+.23,pat)}};
const stairs=(P,w,k,deep)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],c=mul(add(a,b),.5),e=nrm(c),n=nrm(sub(b,a)),x=nrm(cross(n,e));box(c,mul(x,w),mul(nrm(cross(x,n)),deep),mul(n,len(sub(b,a))*.30),k,w*.8,.3,0)}};
const UP=[0,1,0],KEEP=[];
// remember a built line (world points) so that the city keeps out of its way
const keep=P=>{KEEP.push(P);return P};
const arc=(A,B,h,n=40)=>{const P=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI,p=mixv(A,B,.5-.5*Math.cos(a));p[1]+=h*Math.sin(a);P.push(p)}return P};
// a flat bridge faces square to its own run, not to the camera
const face=(A,B)=>nrm(cross(sub(B,A),UP)),toV=n=>n[2]>0?mul(n,-1):n;
// how far a cable must sag for its lowest point to be seen from V at height v
const sag=(A,B,h,n=60)=>{const P=[];for(let i=0;i<=n;i++){const s=i/n,p=mixv(A,B,s);p[1]-=h*4*s*(1-s);P.push(p)}return P};
// the point at height y on the sight line column u, depth d
const at=(u,y,d)=>{const k=TNV*d;let v=(y-VA.r[1]*u*k+VA.b[1]*d)/(VA.u[1]*k);return ray(u,v,d)};
// the frame of the picture that stands upright at V: x along the level, y up, origin inside the first arch
const FS=1.16,FO=[.08,-.06],FA=(()=>{const q=pic(add(ray(FO[0],FO[1],300),UP,30)),a=q[0]-FO[0],b=q[1]-FO[1],l=Math.hypot(a,b);return[a/l,b/l]})();
const F=(x,y,d)=>(x*=FS,y*=FS,ray(FO[0]+x*FA[1]+y*FA[0],FO[1]-x*FA[0]+y*FA[1],d));
// a line laid over a sight-line shape at a depth running from d0 to d1
const lay=(f,n,d0,d1)=>{const P=[];for(let i=0;i<=n;i++){const t=i/n,q=f(t);P.push(F(q[0],q[1],mix(d0,d1,t)))}return P};
// half a hanging cable: from a mast head at (x0,y0) down to a low anchor at (x1,y1), steep first and nearly level at the end
const fall=(x0,y0,x1,y1,k)=>t=>{const s=1-Math.pow(1-t,1.6);return[mix(x0,x1,Math.pow(s,k)),mix(y0,y1,1-Math.pow(1-s,1.25))]};
// an arch from (x0,y0) to (x1,y1) whose crown is at height yc, pushed sideways by k (a rampant arch)
const span=(x0,x1,y0,y1,yc,k=0,p=.9)=>t=>{const a=Math.PI*(1-t),s=Math.pow(Math.sin(a),p),y=mix(y0,y1,t);return[mix(x0,x1,.5+.5*Math.cos(a))+k*s,y+(yc-y)*s]};
const post=(p,w,k=2)=>col(p[0],p[2],-420,p[1],w,k,w*1.4);
// a hall that is black on the side towards V and dressed on its flank: storeys of blind arches, ledges and windows
const hall=(c,w,dp,i,k=6,fk=0)=>{const[x,y,z]=c,X=x+w,fl=(yy,hh,o,k,sw,pat)=>box([X+o,yy,z-dp],[.6,0,0],[0,0,dp*.98],[0,hh,0],k,sw,i,pat);col(x,z-dp,-420,y,w,k,dp,[4,9,6][i%3]);col(x,z+.5,-420,y,w+2.6,k,.5,[4,9,6][i%3]);if(k!=6)for(let g=0;g<5;g++)col(x,z+1,y-w*(.12+g*.9),y-w*(.02+g*.9),w+3,k,1,w*.1);fl((y-420)/2,(y+420)/2,.2,fk||[1,0,2,0,1][i%5],7,3);
 for(let g=0;g<7;g++){const Y=y-w*(.35+g*1.5);if(Y<-200)break;box([X+1,Y,z-dp],[2.2,0,0],[0,w*.05,0],[0,0,dp*1.02],fk?5:i%5?1:0,2.4);const n=5,R=dp/n*.72;for(let j=0;j<n;j++){const Z=z-dp+(j+.5-n/2)*2*dp/n,p=a=>[X+1.6,Y-w*.62+Math.sin(a)*R,Z+Math.cos(a)*R];for(let e=0;e<10;e++)beam(p(e/10*Math.PI),p((e+1.1)/10*Math.PI),1.4,fk||(i%5==1||i%5==3?0:1),R*.16,1.6);for(const q of[-1,1])beam([X+1.6,Y-w*.62,Z+q*R],[X+1.6,Y-w*1.4,Z+q*R],1.4,fk||(i%5==1||i%5==3?0:1),R*.13,1.6);if(H(i*7+g*3.1+j)>.8)box([X+1.4,Y-w*.95,Z],[.8,0,0],[0,w*.33,0],[0,0,R*.6],3,R*.5)}}};
function lines(){let P;
 const arch=(f,d0,d1,w,k,bare)=>{const N=Math.max(d0,d1)>1.5*Math.min(d0,d1)?96:46;P=keep(lay(f,N,d0,d1));const o=Math.max(d0,d1)>1.5*Math.min(d0,d1),W=w*Math.min(d0,d1)*(o?.0165:.0148),fl=o?null:toV(face(P[0],P[N])),tp=o?t=>mix(d0,d1,t)/Math.min(d0,d1):()=>1;rib(P,W,k,{deep:o?1.6:2.6,sw:W*1.1,fl,tp});if(!bare&&!o)rib(P,W*.4,0,{off:-W*1.7,deep:3.6,fl});post(P[0],W*1.05);post(P[N],W*1.05*tp(1));return P};
 const cable=(x0,y0,x1,y1,k,d0,d1,w,c)=>{P=keep(lay(fall(x0,y0,x1,y1,k),44,d0,d1));rib(P,w,c,{deep:1});post(P[0],w*.45);return P};
 // arches of four different bridges, one inside another
 arch(span(-.50,.42,.02,.10,.80,-.05),64,58,1.1,1);arch(span(-.72,.62,.10,.16,.99,-.03),230,640,1,1);
 arch(span(-.98,.86,.0,.1,1.22,0),760,330,1,0);
 // what falls from it: cables of other bridges, from other masts
 cable(-.555,.14,-1.80,-1.00,1.9,330,300,2.6,1);cable(.475,.17,1.80,-.80,1.9,290,300,2.5,1);
 cable(-.74,.10,-2.0,-.62,1.8,118,100,.7,1);cable(.68,.14,1.9,-.45,1.8,760,700,4.6,1);
 for(let i=0;i<9;i++){const a=H(i*3.7+1),d=[440,130,380,480,170,300,440,105,460][i];cable(-.50-i*.05,-.10+a*.06,-1.0-i*.12,-1.45+i*.03,1.9,d,d*.94,d*(.0026+.0022*(i%3)),[0,5,1,0,5,1,0,0,1][i])}
 for(let i=0;i<8;i++){const a=H(i*5.1+2),d=[480,300,500,400,330,480,310,480][i];cable(.45+i*.05,-.04+a*.06,.90+i*.12,-1.40+i*.05,1.9,d,d*.95,d*(.0026+.0022*(i%3)),[0,5,1,0,5,1,0,0][i])}
 // two swags of lamps below, one near, one far
 for(const[x0,x1,y,yl,d0,d1,n]of[[-.60,.55,-.40,-.79,56,54,38],[-.66,.64,-.40,-.96,360,390,36]]){P=keep(lay(t=>[mix(x0,x1,t),y+(yl-y)*4*t*(1-t)],n,d0,d1));const w=d0*.0033;rib(P,w*.35,0);for(let i=1;i<n;i++)box(add(P[i],UP,-w),[w,0,0],[0,w*1.25,0],[0,0,w],3,w*2.6);post(P[0],w*.8);post(P[n],w*.8)}
 // a great wheel far behind, and the black gasworks in front of its hub
 {const d=1150,c=F(-.02,.20,d);wheel(c,mul(nrm(c),-1),1.36*TNV*d,0,.1,.12)}
 const top=i=>.69*Math.sqrt(Math.max(0,1-Math.pow((-.47+i*.148)/.53,2)));
 for(let i=0;i<7;i++){const d=[480,730,520,800,560,690,470][i],c=F(-.50+i*.148,top(i),d),w=.078*FS*TNV*d;hall(c,w,i<4?w*.3:w*1.2,i,8,i<4?5:0)}
 for(let i=0;i<6;i++){const d=[980,890,1010,905,960,870][i],c=F(-.426+i*.148,Math.min(top(i),top(i+1))-.03,d),w=.05*FS*TNV*d;col(c[0],c[2]-w,-420,c[1],w,[1,0,1,1,0,1][i],w,12,3);for(let g=0;g<9;g++)col(c[0],c[2]-w,c[1]-w*(.1+g*.8),c[1]-w*(.02+g*.8),w*1.08,g&1?0:1,w*1.08,w*.12)}
}
// two far galleries with their windows lit, each cut to a sliver by a dark footbridge in front of it and the dark roof of a nearer hall
// x,y centre; w,h half size; ta,tb how much the left and right ends drop; depths of gallery, footbridge, hall; number of windows
function galleries(){for(const[x,y,w,h,ta,tb,dw,dl,dh,n]of[[-.205,.085,.092,.040,.45,.0,250,112,84,8],[.115,.118,.116,.047,-.05,.55,440,190,140,9]]){
  const q=F(x,y,dw),T=TNV*FS,s=T*dw,K=dl*T,J=dh*T,yl=y-h*ta,yr=y-h*tb;for(let i=0;i<n;i++){const c=F(x+(i+.5-n/2)*2.1*w/n,y,dw);box(c,[w*.74/n*s,0,0],[0,h*1.25*s,0],[0,0,1],3,1e5,.5)}{const c=add(q,mul(nrm(q),12));box(c,[w*1.2*s,0,0],[0,h*1.6*s,0],[0,0,3],6,w*s);for(const Y of[.98,-.75])box(add(q,UP,h*Y*s),[w*1.1*s,0,0],[0,h*.07*s,0],[0,0,3],8,9);for(const[Y,W,k]of[[1.48,1.16,1],[1.62,1.10,0],[-1.38,1.16,1]])box(add(q,UP,h*Y*s),[w*W*s,0,0],[0,h*.07*s,0],[0,0,8],k,h*s*.25,0,2)}hall([q[0],q[1]+h*1.4*s,q[2]-16],w*s*1.05,w*s*(x<0?.45:1.3),n,8,x<0?5:0);
  let P=keep(lay(span(x-w*1.08,x+w*1.08,yl,yr,y+h*.80,0,1),30,dl,dl*1.03));const fl=toV(face(P[0],P[30]));rib(P,.034*K,8,{off:.034*K,deep:2,fl,ln:2.3,sw:.0045*K});for(const e of[P[0],P[30]])post(e,.008*K,8);
  P=keep(lay(span(x-w*1.12,x+w*1.12,yl-h*.12,yr-h*.12,y-h*.26,0,.8),24,dh,dh*1.02));rib(P,.028*J,8,{off:-.028*J,deep:1,sw:.0045*J});for(const e of[P[0],P[24]])post(e,.008*J,8)}}
// ---- the city: everything else. A thing is left out if from V it would stand in front of one of the lines
const MW=480,MH=270,MX=2.6,MY=1.5,mask=new Float32Array(MW*MH);
const maskIt=(u,v,r,d)=>{const x0=Math.max(0,Math.floor((u-r+MX)/(2*MX)*MW)),x1=Math.min(MW-1,Math.ceil((u+r+MX)/(2*MX)*MW)),y0=Math.max(0,Math.floor((v-r+MY)/(2*MY)*MH)),y1=Math.min(MH-1,Math.ceil((v+r+MY)/(2*MY)*MH));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)mask[y*MW+x]=Math.max(mask[y*MW+x],d)};
const clear=(p,r)=>{const[u,v,d]=pic(p);if(d<2||Math.abs(u)>MX||Math.abs(v)>MY)return true;const s=r/(d*TNV),x0=Math.max(0,Math.floor((u-s+MX)/(2*MX)*MW)),x1=Math.min(MW-1,Math.ceil((u+s+MX)/(2*MX)*MW)),y=Math.max(0,Math.min(MH-1,Math.round((v+MY)/(2*MY)*MH)));for(let x=x0;x<=x1;x++)if(mask[y*MW+x]>d)return false;return true};
const inGap=p=>{const[u,v,d]=pic(p);return d>2&&Math.hypot((u-.12)/.62,(v+.02)/.95)<1};
let PATH=[];
const nearPath=(x,z,r)=>PATH.some(p=>Math.hypot(p[0]-x,p[2]-z)<r);
const clearCol=(x,z,y0,y1,w)=>{for(let i=0;i<=24;i++)if(!clear([x,mix(y0,y1,i/24),z],w))return false;return true};
function city(){
 for(const P of KEEP)for(let i=0;i<P.length-1;i++)for(let j=0;j<20;j++){const q=pic(mixv(P[i],P[i+1],j/20));if(q[2]>1)maskIt(q[0],q[1],.03,q[2])}
 for(const x of[-.225,.125]){const q=pic(F(x,.10,100));maskIt(q[0],q[1],.2,1500)}
 // towers
 let k=0;for(let gz=-22;gz<5;gz++)for(let gx=-17;gx<=17;gx++){k++;const x=gx*58+(H(k)-.5)*50,z=gz*58+(H(k*2.1)-.5)*50,d=Math.hypot(x,z),w=5+H(k*3.3)*13;if(nearPath(x,z,w*1.5+40))continue;
  let y1=-60+H(k*4.7)*H(k*1.9)*330+(d>500?60*H(k*7):0);const y0=-420;for(let t=0;t<9&&!clearCol(x,z,y0,y1,w*1.3);t++)y1-=34;if(!clearCol(x,z,y0,y1,w*1.3)||y1<-150)continue;
  const f=inGap([x,y1,z])&&(d<300||H(k*7.7)>.7||pic([x,y1,z])[1]>-.16),q=H(k*5.9),kd=f?2:q<.13?1:q<.6?0:q<.7?5:2,yaw=(H(k*6.1)-.5)*.7;
  col(x,z,y0,y1,w,kd,w,q>.42||d<230?Math.min(d<230?3.4:9,w*.7):w*.17,q>.42||d<230?3:0,yaw);col(x,z,y1,y1+w*.18,w*1.16,f?2:1,w*1.16,w*.1,0,yaw);
  for(let j=1;j<7;j++)if(H(k*j+9)>.4)col(x,z,y1-j*w*1.9,y1-j*w*1.9+w*.13,w*1.12,f?2:0,w*1.2,w*.1,0,yaw);
  // blind arcades and ledges on the towers the flight passes close to
  if(d<330&&!f){const c=Math.cos(yaw),sn=Math.sin(yaw),D=w*(.7+0),n=3,R=w/n*.8,at=(a,y,o)=>[x+c*a-sn*o,y,z+sn*a+c*o];for(let g=0;g<4;g++){const Y=y1-w*(.95+g*2.5),kk=q<.13?0:g&1?1:0;for(let j=0;j<n;j++)for(const o of[w*1.02]){const X=(j+.5-n/2)*2*w/n,p=a=>at(X+Math.cos(a)*R,Y+Math.sin(a)*R,o);for(let e=0;e<12;e++)beam(p(e/12*Math.PI),p((e+1.1)/12*Math.PI),w*.035,kk,w*.09,w*.05);for(const s of[-1,1])beam(at(X+s*R,Y,o),at(X+s*R,Y-w*1.1,o),w*.035,kk,w*.09,w*.05);if(H(k*j+g*3)>.72)box(at(X,Y-w*.35,w*1.0),[c*R*.62,0,sn*R*.62],[0,w*.42,0],[-sn*.3,0,c*.3],3,R*.4)}col(x,z,Y-w*1.24,Y-w*1.12,w*1.15,1,w*1.15,w*.1,0,yaw)}}
  if(H(k*9.7)>.62&&!f){const r=w*(.8+H(k*3.9)*1.2),c=[x,y1-r*.4,z+w*1.5];if(clear(c,r)&&clear([c[0],c[1]+r*.9,c[2]],r*.5)&&clear([c[0],c[1]-r*.9,c[2]],r*.5))wheel(c,[(H(k*2.7)-.5)*1.4,0,1],r,q<.3?1:q>.5&&q<.7?4:0,H(k)*6,.8)}
  if(d<330&&H(k*12.1)>.5)man([x,y1+w*.18,z],5,[-x+.1,0,-z],k%3)}
 // the far wall of the city
 for(let i=0;i<240;i++){const d=950+H(i*1.3)*800,x=(H(i*2.7)-.5)*3400,w=16+H(i*3.1)*34,y=-60+H(i*4.3)*H(i*6.1)*900;let y1=y;for(let t=0;t<12&&!clearCol(x,-d,-420,y1,w*1.2);t++)y1-=50;if(y1<-250)continue;col(x,-d,-420,y1,w,H(i*9)<.4?0:2,w,H(i*7)>.4?15:w*.3,H(i*7)>.4?3:0,(H(i*5)-.5)*.8);col(x,-d,y1,y1+w*.2,w*1.15,0,w*1.15,w*.1)}
 // arcades: runs of arches joining nothing in particular, at every height
 for(let i=0;i<64;i++){const z=90-Math.pow(H(i*1.7+4),.8)*1050,y=-130+H(i*2.9)*330,x0=(H(i*3.7)-.5)*1100-160,n=4+Math.floor(H(i*4.1)*8),sp=20+H(i*5.3)*34,yaw=(H(i*6.7)-.5)*1.1,cx=Math.cos(yaw),sx=Math.sin(yaw),at=(s,h)=>[x0+cx*s,y+h,z+sx*s],kd=H(i*7.7);
  let ok=true;for(let j=0;j<=n*4&&ok;j++){const p=at(j*sp/4,0);if(nearPath(p[0],p[2],14)&&Math.abs(y)<60||!clear(p,2.5)||!clear(at(j*sp/4,-sp*.55),2))ok=false}if(!ok)continue;
  const L=n*sp,w=1.2+sp*.03,f=inGap(at(L/2,0));beam(at(0,0),at(L,0),w*1.5,f?2:kd<.3?1:0,w*.7,w*.8);beam(at(0,w*2.4),at(L,w*2.4),w*.3,1,w*.2,2);
  for(let j=0;j<n;j++){const R=sp*.44,c=(j+.5)*sp,q=a=>at(c+Math.cos(a)*R,-sp*.52+Math.sin(a)*R);for(let e=0;e<14;e++)beam(q(e/14*Math.PI),q((e+1.08)/14*Math.PI),w*.9,f?2:kd<.3?1:0,w*.5,w*.7);
   }for(let j=0;j<=n;j++){const p=at(j*sp,0);let y0=-420;if(!clearCol(p[0],p[2],y0,y,w))y0=y-sp*.9;col(p[0],p[2],y0,y,w*1.1,f?2:0)}
  if(z>-420)for(let j=0;j<n;j+=2)if(H(i*j+3)>.5)man(at(j*sp+5,w*.7),4.6,[H(j)-.5,-.1,1],j%3);
  if(kd>.55)for(let j=0;j<n*2;j++){const p=at((j+.5)*sp/2,w*4);col(p[0],p[2],y,p[1],w*.12,2);box(p,[w*.5,0,0],[0,w*.6,0],[0,0,w*.5],3,4)}}
}
const WAY0=[[-196,-40,158,9],[-158,-30,116,10],[-106,-20,78,11],[-52,-10,38,12],[0,0,0,13],[44,8,-38,14],[76,14,-80,15],[105,18,-126,16],[130,20,-175,17]];
// the first way through it, still kept clear of towers
const flight=b=>{const t=cl(b-9,0,7.999),k=Math.floor(t),f=t-k,g=j=>WAY0[Math.max(0,Math.min(8,j))],a=g(k-1),p=g(k),c=g(k+1),d=g(k+2);return[0,1,2].map(e=>.5*(2*p[e]+(c[e]-a[e])*f+(2*a[e]-5*p[e]+4*c[e]-d[e])*f*f+(3*p[e]-a[e]-3*c[e]+d[e])*f*f*f))};
const PASS=(()=>{const c=F(-.02,.20,1150),r=1.36*TNV*1150*.71;return[c[0]+r*Math.cos(1.475),c[1]+r*Math.sin(1.475),c[2]]})();   // between two spokes of the great wheel
const DOORB=ray(.03,-.62,215);                                // where the door out of the hall stands
// ----- the way: [bar, x, y, z]. V at 100.9-101.4 and again at 106.1; then up over the roofs, through the great wheel between two spokes, and on to the plain behind it
const AWAY=[[98.3,...mixv(DOORB,[0,0,0],.17)],[99,...mixv(DOORB,[0,0,0],.42)],[99.6,...mixv(DOORB,[0,0,0],.66)],[100.1,...mixv(DOORB,[0,0,0],.84)],[100.5,...mixv(DOORB,[0,0,0],.95)],[100.9,0,0,0],[101.3,.6,.4,1.2],[101.8,8,3,5],[102.6,36,11,-6],[103.4,60,20,-30],[104.2,50,32,4],[104.9,20,24,34],[105.5,2,7,14],[105.95,0,.4,1],[106.25,0,.6,-1.4],[106.7,3,34,-34],[107.2,14,250,-250],[107.7,34,610,-690],[108.25,PASS[0],PASS[1],PASS[2]]];
const wayPts=[];{const f=curve(AWAY,true);for(let b=98.3;b<=108.25;b+=.01)wayPts.push(f(b))}
let D=null;
function init(){kP=prog('arches',KV,KF);
 if(!D){for(let b=9;b<=17;b+=.1)PATH.push(flight(b));for(let i=0;i<wayPts.length;i+=8)PATH.push(wayPts[i]);lines();galleries();city();
  // nothing may stand in the way itself; the great wheel is passed between its spokes
  const free=(L,big)=>{const d=new Float32Array(L.length),r=new Array(16);let n=0;for(let i=0;i<L.length;i+=16){for(let k=0;k<16;k++)r[k]=L[i+k];if(Math.hypot(r[4],r[5],r[6])<big&&wayPts.some(q=>hits(r,q,3.5)))continue;d.set(r,n);n+=16}return d.slice(0,n)};D={b:free(B_D,1e9),w:free(W_D,500)}}
 kBox=crowdOf(cubeS(),D.b);kWheel=crowdOf(wheelS([[.88,()=>1,.08,96],[.50,()=>.55,.05,48],[.08,()=>.17,.12,24]],[16,.16,.89,.022,.03]),D.w)}
const light=lv=>{frame.fog.set([.030,.006,.010,.0011]);frame.key.set([-.5025,.6231,.6030,1.8*lv]);frame.keyC.set([1,.80,.60,.16]);frame.amb.set([.13,.045,.055,1]);frame.rim.set([.22,.022,.03,0]);frame.lamp.set([0,0,0,0]);frame.lampC.set([1,.62,.28,7])};
const near_=[0,0,0];
function draw(e){kP.use().v3('eye',e);kBox.draw();kWheel.draw();figs.begin();const o=near_;for(const m of kMen){o[0]=m.p[0]-e[0];o[1]=m.p[1]-e[1];o[2]=m.p[2]-e[2];if(o[0]*o[0]+o[2]*o[2]>160000)continue;const p=m.p;m.p=o;figs.push(m);m.p=p}figs.draw()}
return{init,light,draw,AWAY,DOORB,VQ,BANK,TN:TNV,HEART:ray(0,0,420)}})();
