// ---------- the viewer's own page: what is left of a body. Lives in camera space, bends with every turn and rush
let selfP,selfM;
function sheetInit(){
 selfP=prog('self',`layout(location=0) in vec2 g;uniform vec4 pos,flex;uniform mat3 R;out vec3 P;out vec3 N;out vec2 q;
 // pos: x, y, z of the near edge, tilt | flex: roll, curl, flutter, size
 vec3 at(vec2 u){float x=(u.x-.5)*3.2,z=u.y*2.;float c=flex.y+.18;float a=c*z*.55;float s=abs(a)<1e-3?z:sin(a)*z/a,h=abs(a)<1e-3?0.:(1.-cos(a))*z/a;
  h+=flex.x*x*(.25+.55*u.y)-.13*x*x*(.35+.65*u.y)+sin(u.y*5.-res.w*7.+x*1.2)*flex.z*u.y*(.5+.5*abs(x));float ct=cos(pos.w),st=sin(pos.w);return pos.xyz+flex.w*vec3(x,h*ct+s*st,-(s*ct-h*st));}
 void main(){vec3 p=at(g),a=at(g+vec2(.01,0.)),b=at(g+vec2(0.,.01));N=normalize(R*cross(a-p,b-p));P=R*p;q=g;sheetTurn(P,N);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 N;in vec2 q;out vec4 o;uniform sampler2DArray prints;uniform vec4 ink_;uniform float glow;
 void main(){vec3 n=normalize(N);if(dot(n,P)>0.)n=-n;float w=max(fwidth(q.y),1e-4);float k=smoothstep(ink_.z-w,ink_.z+w,q.y);vec3 c=mix(texture(prints,vec3(q,ink_.x)).rgb,texture(prints,vec3(q,ink_.y)).rgb,k);
  vec2 e=min(q,1.-q)*vec2(3.2,2.),f=fwidth(q)*vec2(3.2,2.);float ed=1.-min(smoothstep(.004,.010+f.x*1.3,e.x),smoothstep(.004,.010+f.y*1.3,e.y));
  c=lit(c,n,P,.95)+c*glow;c=mix(c,(CU*.62*key.w+rim.rgb*.12)*.8+CU*glow*.3,ed);o=vec4(c,1.);}`);
 const G=grid(28,28);selfM=mesh({attrs:[{data:G.uv,size:2}],idx:G.idx})}
