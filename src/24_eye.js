// ---------- lids and lashes: the edge of the sky. The lashes are figures, about 1500 tall
let lidP,lidM;const LIDN=32,LIDA=new Float32Array((LIDN+1)*8);
const lidPt=(side,ex,o,up)=>{const x=side*(8.4+ex),y=up?face.lidUpper(ex,o):face.lidLower(ex,o);return[x,y,face.height(x,y)]};
function eyeInit(low){
 // the cut edge of the lid: a wall of sheets from the skin down to the ball
 lidP=prog('lid',`layout(location=0) in vec2 g;uniform mat4 M;uniform vec4 pts[${(LIDN+1)*2}];uniform float side;out vec3 P;out vec3 N;out vec3 q;
 void main(){int k=g.y>1.5?${LIDN+1}:0;float x=g.x*${LIDN}.,i=min(floor(x),${LIDN-1}.),f=x-i;int j=k+int(i);vec3 a=mix(pts[j].xyz,pts[j+1].xyz,f),t=pts[j+1].xyz-pts[j].xyz;float v=fract(g.y*.5)*2.;v=g.y>1.5?g.y-2.:g.y;float dn=k>0?-1.:1.;
  vec3 e=normalize(a-vec3(sign(a.x)*8.4,0.,-3.1));float d=max(.12,length(a-vec3(sign(a.x)*8.4,0.,-3.1))-5.21);vec3 p=a-e*d*v+vec3(0.,dn*.10*v*(1.-v)*4.,0.);P=(M*vec4(p,1.)).xyz;N=mat3(M)*cross(t,e)*dn;q=vec3(g.x*9.,v*d,v);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 N;in vec3 q;out vec4 o;${SHEETS}void main(){vec3 n=normalize(N);if(dot(n,P)>0.)n=-n;float s=q.y*1000.;vec3 k=sheets(s,fwidth(s));vec3 c=mix(CR,OX*1.2,k.y*.6+k.z*.4);c=mix(c,CU*.6,k.x*(.25+.75*k.z)*.8);o=vec4(fogged(lit(c,n,P,mix(1.,.35,q.z)),P),1.);}`);
 const g=grid(low?64:128,6),n=g.uv.length/2,v=new Float32Array(n*4),ix=new Uint16Array(g.idx.length*2);for(let i=0;i<n;i++){v[i*2]=v[(n+i)*2]=g.uv[i*2];v[i*2+1]=g.uv[i*2+1]*.999;v[(n+i)*2+1]=2.0001+g.uv[i*2+1]*.999}for(let i=0;i<g.idx.length;i++){ix[i]=g.idx[i];ix[g.idx.length+i]=g.idx[i]+n}
 lidM=mesh({attrs:[{data:v,size:2}],idx:ix})}
const lidDraw=(side,o,M)=>{if(o<.02)return;for(let i=0;i<=LIDN;i++){const ex=mix(-5.15,5.35,i/LIDN),a=lidPt(side,ex,o,true),b=lidPt(side,ex,o,false);LIDA.set(a,i*4);LIDA.set(b,(LIDN+1+i)*4)}lidP.use().m4('M',M).v4a('pts',LIDA).f('side',side);lidM.draw()};
// one lash: {p world, up, fwd, h, i}
const NU=40,NLO=24;
const lash=(side,o,i,upper)=>{const n=upper?NU:NLO,t=(i+.5+.5*(H(i*3.1+(upper?0:60))-.5))/n,ex=mix(-4.7,5.25,t),q=lidPt(side,ex,o,upper),out=ss(.0,1,t),h=(upper?mix(720,1750,Math.pow(out,.8)):mix(420,820,out))*(.86+.28*H(i*7.7+(upper?1:9)));
 const c=ex/5.4,uy=upper?mix(-.52,.62,ss(0,.8,o)):-.62,up=nrm([side*(c*.62+.12*(H(i*1.7)-.5)),uy,.74]),fwd=nrm([-side*c*.5,upper?-1:1,-.15]);return{p:FU(q),up,fwd,h,ex}};
const lashList=(side,o,upperOnly)=>{const L=[];for(let i=0;i<NU;i++)L.push(lash(side,o,i,true));if(!upperOnly)for(let i=0;i<NLO;i++)L.push(lash(side,o,i,false));return L};
