// ---------- cloth, ribbons, the press: what the books are part of. Static meshes in face units (x1000 world) unless noted
let clothP,garM,ruffM,hairM,ribP,ribM,rolP,rolM,gndP,gndM,skyP,haloM,lapM,armP,armM;
// the garment's profile from collar to lap to the drop beyond her knees: [s, y, z, half width, pleat depth]
const GAR=curve([[0,-45,-2,20,1.2],[.09,-58,16,62,2.2],[.2,-82,27,88,3.2],[.34,-118,22,94,4.2],[.48,-158,20,104,5.2],[.58,-186,36,126,6.2],[.68,-203,78,150,6.6],[.80,-209,140,170,6.6],[.90,-222,196,180,6.2],[1,-330,236,184,5]],true);
const PL=46;                                                   // pleats across
const garPt=(u,s)=>{const[y,z,w,d]=GAR(s),x=u*w,k=Math.pow(Math.abs(Math.sin(u*PL*Math.PI/2)),.72),lap=ss(.5,.68,s);const back=Math.pow(Math.abs(u),2.6)*mix(46,20,lap);
 // folds stand out along the surface normal: forward on the torso, upward on the lap
 return[x,y+k*d*lap-back*.4*lap,z+k*d*(1-lap)-back*(1-lap)]};
const surf=(nu,nv,f,aux)=>{const g=grid(nu,nv),n=g.uv.length/2,p=new Float32Array(n*3),nn=new Float32Array(n*3),a=new Float32Array(n*4);
 for(let i=0;i<n;i++){const q=f(g.uv[i*2],g.uv[i*2+1]);p.set(q,i*3);a.set(aux(g.uv[i*2],g.uv[i*2+1],q),i*4)}
 const W=nu+1;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const c=j*W+i,l=(i?c-1:c)*3,r=(i<nu?c+1:c)*3,d=(j?c-W:c)*3,u=(j<nv?c+W:c)*3;const ax=p[r]-p[l],ay=p[r+1]-p[l+1],az=p[r+2]-p[l+2],bx=p[u]-p[d],by=p[u+1]-p[d+1],bz=p[u+2]-p[d+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const L=Math.hypot(x,y,z)||1;nn[c*3]=x/L;nn[c*3+1]=y/L;nn[c*3+2]=z/L}
 return{p,nn,a,idx:g.idx}};
const surfMesh=s=>mesh({attrs:[{data:s.p,size:3},{data:s.nn,size:3},{data:s.a,size:4}],idx:s.idx});
const joinS=L=>{let nv=0,ni=0;for(const s of L){nv+=s.p.length/3;ni+=s.idx.length}const p=new Float32Array(nv*3),nn=new Float32Array(nv*3),a=new Float32Array(nv*4),idx=new Uint32Array(ni);let v=0,k=0;for(const s of L){p.set(s.p,v*3);nn.set(s.nn,v*3);a.set(s.a,v*4);for(let i=0;i<s.idx.length;i++)idx[k++]=s.idx[i]+v;v+=s.p.length/3}return{p,nn,a,idx}};
const CLOTH_FS=`in vec3 P;in vec3 N;in vec4 q;out vec4 o;uniform vec4 look;${SHEETS}
 // look: share of cream stripes, brightness, share of black, sheet-edge strength
 void main(){vec3 n=normalize(N);if(dot(n,P)>0.)n=-n;float w=fwidth(q.x),id=floor(q.x),hh=h1(vec2(id,floor(q.z*64.+.5))),st=mix(strp(q.x,w),.45,smoothstep(.3,.9,w));float y=q.y*1000.;vec3 k=sheets(y,fwidth(y));
  vec3 pale=mix(OX*mix(.75,1.45,fract(hh*7.)),CU*.66,mix(step(1.-look.x,hh),look.x,smoothstep(.4,1.2,w)));vec3 c=mix(pale,mix(CR,BK,look.z)*1.4,st);c*=.62+.76*mix(k.z,k.y,.4);c=mix(c,mix(OX*1.5,CU*.7,look.x+.25),k.x*look.w*(.25+.75*k.z)*(1.-.6*st));
  o=vec4(fogged(lit(c,n,P,q.w)*look.y,P),1.);}`;
function fabricInit(low){
 // aux: x stripe coordinate (in stripes), y length along the sheets (face units), z tone, w occlusion
 clothP=prog('cloth',`layout(location=0) in vec3 g;layout(location=1) in vec3 n;layout(location=2) in vec4 a;uniform mat4 M;uniform vec4 sway;out vec3 P;out vec3 N;out vec4 q;
 void main(){vec3 p=g;p+=vec3(sin(g.y*.021+sway.x+a.x*.7),0.,cos(g.y*.017+sway.x*.8+a.x*1.3))*sway.y*smoothstep(sway.z,sway.w,-g.y);P=(M*vec4(p,1.)).xyz;N=mat3(M)*n*.001;q=a;gl_Position=PV*vec4(P,1.);}`,
 CLOTH_FS);
 const q=low?.45:1;
 garM=surfMesh(surf(PL*(low?8:20),low?90:200,(u,v)=>garPt(u*2-1,v),(u,v)=>{const k=Math.pow(Math.abs(Math.sin((u*2-1)*PL*Math.PI/2)),.72);return[(u*2-1)*PL*2,v*420,.8,.22+.78*k]}));
 // the collar: a ruff of pages standing round her neck; a book open all the way round, 34 units across
 const ruff=(r0,r1,y0,dr,nf,sd)=>surf(low?nf*8:nf*20,10,(u,v)=>{const a=u*TAU,r=mix(r0,r1,Math.pow(v,.9)),f=Math.asin(Math.sin(a*nf))/(Math.PI/2),g=Math.sign(f)*Math.pow(Math.abs(f),.8),w=g*mix(.4,r1*.075,v)*(1+.25*Math.sin(a*5+sd));return[Math.cos(a)*r*1.04,y0-v*v*dr+w-Math.max(0,Math.sin(a))*2,Math.sin(a)*r*.92-10]},(u,v)=>{const f=Math.abs(Math.asin(Math.sin(u*TAU*nf))/(Math.PI/2));return[u*nf*2,v*26,sd,mix(.25,1,v)*(.35+.65*f)]});
 ruffM=surfMesh(joinS([ruff(13.5,35,-43.5,6.5,64,1),ruff(12.5,27,-40.2,3.2,56,2)]));
 // hair: locks of ribbon laid side by side over the crown, past the collar, down to the lap. shell(u 0 front..1 back, v 0 crown..1 tip)
 const SH=curve([[0,1.2,34.6,-3],[.07,13,32.6,-2.5],[.15,22.5,25,-3],[.24,27.2,12,-4],[.33,28.4,-4,-4],[.42,29.5,-20,-1],[.50,34,-38,7],[.58,40,-56,20],[.68,42,-82,33],[.80,39,-112,33],[1,34,-168,31]],true);
 const shell=(sd,u,v,h)=>{const p=SH(v),w=ss(.18,.5,v),a=v*30+u*5+h*2.2,am=ss(.12,.4,v)*(1.1+.5*h);return[sd*(p[0]+u*mix(5,30,w)+Math.sin(a)*am*2.2),p[1]+u*mix(5.5,2,w),p[2]-u*mix(15,11,w)+Math.sin(a+1.3)*am*1.5]};
 const H_=[],lock=(sd,uc,dw,h,end,dz)=>H_.push(surf(low?4:7,low?60:150,(s,v0)=>{const v=v0*end,x=s-.5,tp=1-Math.pow(v0,5),c=shell(sd,uc,v,h),e=shell(sd,uc+dw*.5,v,h),d=sub(e,c),T=nrm(sub(shell(sd,uc,v+.004,h),c));let n=nrm(cross(d,T));if(n[2]<0)n=mul(n,-1);const L=len(d);
   return add(add(add(c,d,x*2*tp*1.12),n,Math.cos(x*Math.PI)*L*.62*tp),[0,0,1],x*L*.55-dz)},(s,v0)=>[s*4+Math.floor(h*90)*4,v0*end*260,h,mix(.30,1,Math.pow(Math.sin(cl(s,.02,.98)*Math.PI),.7))*mix(1,.55,uc)*(dz?.5:1)]));
 const NH=low?9:15;for(const sd of[-1,1]){for(let i=0;i<NH;i++)lock(sd,(i+.5)/NH,1/NH,H(i*2.7+(sd>0?50:0)),.72+.28*H(i*5.1+sd),0);for(let i=0;i<(NH>>1);i++)lock(sd,(i+.7)/(NH>>1),2.2/NH,H(i*3.9+(sd>0?70:20)),.9,2.6)}
 hairM=surfMesh(joinS(H_));
 // behind her head: another book, open all the way round. Its far edges are out of the light
 const NF=70;haloM=surfMesh(joinS([[37,104,-24,NF,0],[33,66,-17,NF,.5]].map(([r0,r1,z0,nf,ph],t)=>surf(low?nf*6:nf*16,12,(u,v)=>{const a=u*TAU,f=Math.asin(Math.sin((a+ph/nf*TAU)*nf))/(Math.PI/2),r=mix(r0,r1,v)*(1+.03*Math.sin(a*nf*.5+t));return[Math.cos(a)*r,3+Math.sin(a)*r*1.04,z0-v*v*14+f*mix(.5,r1*.036,v)]},(u,v)=>{const f=Math.abs(Math.asin(Math.sin((u*TAU+ph/nf*TAU)*nf))/(Math.PI/2));return[u*nf*2,v*(r1-r0),t+4,(.25+.75*f)*mix(1,t?.35:.10,ss(.3,1,v))]}))));
 // the book open in her lap (local: x across, y up out of the pages, z down the spine)
 lapM=surfMesh(surf(140,low?20:50,(u,v)=>{const x=u*2-1,a=Math.abs(x),r=Math.min(1,a/.9),top=6.4*Math.pow(Math.sin(Math.min(1,r*1.08+.015)*Math.PI*.60),.62)*(1-.32*r);return a<.9?[Math.sign(x)*r*37,top,(v-.5)*30]:[Math.sign(x)*(37+.6*Math.sin((a-.9)*10*Math.PI)),mix(4.05,-1,(a-.9)*10),(v-.5)*30]},(u,v)=>{const a=Math.abs(u*2-1);return[a<.9?.5:a*9,a<.9?v*30:(a-.9)*52,1,a<.9?.9:.8]}));
 // ribbons made of thousands of belts, in the belt's own frame (world units). instance: lateral offset, height offset, phase, width
 ribP=prog('ribbon',`layout(location=0) in vec3 g;layout(location=1) in vec3 n;layout(location=2) in vec4 a;layout(location=3) in vec4 i0;uniform mat4 M;uniform float run;out vec3 P;out vec3 N;out vec4 q;
 void main(){float s=a.y,c=mix(1.,.16,smoothstep(3000.,42000.,s));float W=i0.w*smoothstep(200.,2600.,s+i0.z*300.)*mix(1.,.6,smoothstep(20000.,42000.,s))+3.4;float en=mix(1.,.10,smoothstep(17000.,38000.,s)),am=smoothstep(900.,9000.,s)*step(.5,abs(i0.x))*en,tw=sin(s*.00031+i0.z*9.)*.9*am;vec3 p=g+vec3(0.,i0.y*c*smoothstep(300.,7000.,s)+(sin(s*.00042+i0.z*5.+res.w*.22)*620.+sin(s*.0011+i0.z*11.)*170.)*am+(a.x-.5)*W*sin(tw),i0.x*c*mix(.30,1.,smoothstep(400.,6000.,s))+sin(s*.00027+i0.z*7.)*900.*am*c+(a.x-.5)*W*cos(tw));p.y-=.6;P=(M*vec4(p,1.)).xyz;N=mat3(M)*normalize(n*cos(tw)-vec3(0.,0.,sin(tw))-vec3(n.y,-n.x,0.)*.27*cos(s*.00042+i0.z*5.+res.w*.22)*am);q=vec4((a.x-.5)*W,s-run,a.x,i0.z);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 N;in vec4 q;out vec4 o;${SHEETS}void main(){vec3 n=normalize(N);float un=smoothstep(-.02,.06,dot(n,normalize(P)));if(dot(n,P)>0.)n=-n;vec3 a=sheets(q.x,fwidth(q.x)),b=sheets(q.y,fwidth(q.y));float e=smoothstep(.0,.02,min(q.z,1.-q.z));float ln=q.x/3.75,lw=fwidth(ln);float h=fract(q.w*1.37+.21);vec3 hue=h<.34?OX*.80:h<.60?OX*.62:h<.80?CR*.66:h<.92?CU*.30:TE*.55;vec3 c=mix(BK*1.6,hue,.25+a.y*.4+b.y*.35);c=mix(c,CU*.62,a.x*.55*(.25+.75*a.z));c*=.5+.7*b.z;float st=strp(q.z*(5.+floor(q.w*2.))+q.w,fwidth(q.z*7.));c=mix(c,mix(CR*.55,CU*.42,step(3.6,q.w)),st*.5);c=mix(CU*.5,c,e);o=vec4(fogged(lit(c,n,P,1.)*(1.-.80*un),P),1.);}`);
 const rs=[];for(let i=0;i<=220;i++)rs.push(i<30?i*5:150*Math.pow(560,(i-30)/190));
 const RB=surf(6,220,(u,v)=>{const s=rs[Math.round(v*220)],p=beltPt(s);return p},(u,v)=>[u,rs[Math.round(v*220)],0,1]);for(let i=0;i<RB.nn.length;i+=3){const s=RB.a[i/3*4+1],d=Math.max(2,s*.01),A=beltPt(Math.max(0,s-d)),B=beltPt(s+d),x=B[0]-A[0],y=B[1]-A[1],l=Math.hypot(x,y)||1;RB.nn[i]=-y/l;RB.nn[i+1]=x/l;RB.nn[i+2]=0}
 const NRB=low?40:84,ri=new Float32Array(NRB*4);for(let i=0;i<NRB;i++){const sd=i%2?1:-1,w=170+Math.pow(H(i*3.7+5),2.2)*1300;ri.set(i==0?[0,0,0,420]:[sd*(700+Math.pow(H(i*1.3),1.4)*17000+w*.5),(H(i*2.1+9)-.30)*7800,H(i*4.3+3)*6,w],i*4)}
 ribM=mesh({attrs:[{data:RB.p,size:3},{data:RB.nn,size:3},{data:RB.a,size:4}],idx:RB.idx,inst:{vecs:1,max:NRB,data:ri}});ribM.n=NRB;
 // printing rollers: rooms engraved round a drum. i0 centre, radius | i1 axis, half length | i2 rotation, print, -, -
 rolP=prog('roller',`layout(location=0) in vec2 g;layout(location=1) in vec4 i0;layout(location=2) in vec4 i1;layout(location=3) in vec4 i2;out vec3 P;out vec3 N;out vec3 q;flat out vec2 f;
 void main(){float a=g.x*TAU;vec3 x=i1.xyz,y=normalize(cross(abs(x.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.),x)),z=cross(x,y);float cap=step(.94,abs(g.y*2.-1.));float R=i0.w*mix(1.,.0,cap*step(.97,abs(g.y*2.-1.)));N=mix(y*cos(a)+z*sin(a),x*sign(g.y-.5),cap*.9);P=i0.xyz+(y*cos(a)+z*sin(a))*R+x*(clamp(g.y*2.-1.,-.95,.95)/.95)*i1.w;q=vec3(g.x+i2.x,(clamp(g.y*2.-1.,-.95,.95)/.95)*i1.w,cap);f=vec2(i2.y,TAU*i0.w/2.35);gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 N;in vec3 q;flat in vec2 f;out vec4 o;uniform sampler2DArray prints;void main(){float v=q.x*floor(f.y+.5),lu=q.y/3.75+.5,u=(fract(lu)-.5)*1.172+.5;vec3 c=wallp(q.y*2.1,fwidth(q.y*2.1))*.75;if(abs(u-.5)<.5&&abs(lu-.5)<4.5){float k=fract(v);float e=min(min(u,1.-u)*3.2,min(k,1.-k)*2.);c=textureGrad(prints,vec3(1.-u,k,f.x),vec2(dFdx(u),dFdx(v)),vec2(dFdy(u),dFdy(v))).rgb*1.05;c=mix(BK,c,smoothstep(.02,.05,e));}c=mix(c,OX,q.z);o=vec4(fogged(lit(c,normalize(N),P,1.)+c*.12,P),1.);}`);
 const RG=grid(low?40:72,16);rolM=mesh({attrs:[{data:RG.uv,size:2}],idx:RG.idx,inst:{vecs:3,max:12}});
 // the floor of a fold in her lap: drifts of paper
 gndP=prog('ground',`layout(location=0) in vec2 g;uniform mat4 M;out vec3 P;out vec3 q;float hh(vec2 p){return sin(p.x*.021)*cos(p.y*.017+1.)*2.2+sin(p.x*.07+p.y*.05)*.5;}
 void main(){float r=pow(g.y,2.6)*2600.,a=g.x*TAU;vec2 p=vec2(cos(a),sin(a))*r;float k=smoothstep(14.,90.,r);q=vec3(p.x,hh(p)*k+pow(max(0.,abs(p.y)-120.)*.02,2.)*.5,p.y);P=(M*vec4(q,1.)).xyz;gl_Position=PV*vec4(P,1.);}`,
 `in vec3 P;in vec3 q;out vec4 o;uniform vec3 show;${SHEETS}void main(){float al=smoothstep(2500.,700.,length(q.xz));if(al*max(show.x,show.y)<.004)discard;vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,P)>0.)n=-n;vec2 p=mat2(.8,.6,-.6,.8)*q.xz;vec3 a=sheets(q.z+sin(q.x*.05)*3.,fwidth(q.z)),b=sheets(p.x*.9,fwidth(p.x));float ln=max(a.x*a.z,b.x*b.z);vec3 c=mix(BK*1.3,OX*.7,a.y*b.y)*show.z;c=mix(c,CU*.42,ln*.5);
  // first only the threads stand out of the cloth, then the cloth is nothing but threads
  al*=mix(show.y*smoothstep(.12,.6,max(ln,.75-a.y*b.y*1.6)),1.,show.x);o=vec4(fogged(lit(c,n,P,.9),P),al);}`);
 const GG=grid(90,46);gndM=mesh({attrs:[{data:GG.uv,size:2}],idx:GG.idx});
 // the dark itself carries the wallpaper, almost too faint to see
 skyP=prog('sky',`uniform vec4 ray0,rayx,rayy;out vec3 d;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;d=ray0.xyz+rayx.xyz*p.x+rayy.xyz*p.y;gl_Position=vec4(p,1.,1.);}`,
 `in vec3 d;out vec4 o;uniform vec4 sk,sw; // sk: stripe strength, stripes per radian, phase, glow | sw: azimuth of the page edge, on, -, -
 void main(){vec3 v=normalize(d);float az=atan(v.x,-v.z),e=az-sw.x-.35*v.y-.12*sin(v.y*3.),on=sw.y;float after=smoothstep(-.004,.004,e)*on;float x=(mix(az,-az+.7,after)+mix(0.,.10*exp(-abs(e)*3.),on))*sk.y+sk.z,w=fwidth(x);w=w>2.?.01:w;float s=strp(x,w)*smoothstep(1.,.75,abs(v.y));
  float g=pow(max(0.,dot(v,normalize(vec3(-.5,-.35,-.6)))*.5+.5),3.);vec3 c=mix(BK*.55,fog.rgb*1.5,g)+sk.w*mix(vec3(.10,.018,.028),vec3(.05,.007,.013),s)*(.35+.65*g);c*=1.-.35*s*sk.x;
  // the page that is turning: a bright cut edge, a lit curl behind it, a long shadow ahead of it
  c*=1.-on*.75*smoothstep(-.9,0.,e)*step(e,0.);c+=on*(CU*.55*exp(-pow(e*260.,2.))+vec3(.16,.04,.045)*exp(-max(e,0.)*5.)*step(0.,e)*(.6+.4*s));o=vec4(c+(h1(gl_FragCoord.xy)-.5)/255.,1.);}`);
 // sleeves: pleated tubes hung on three points. Same cloth as the rest of her
 armP=prog('sleeve',`layout(location=0) in vec2 g;uniform mat4 M;uniform vec3 a0,a1,a2;out vec3 P;out vec3 N;out vec4 q;
 vec3 bz(float t){return mix(mix(a0,a1,t),mix(a1,a2,t),t);}
 vec3 at(float u,float t){vec3 T=normalize(bz(t+.01)-bz(t-.01)),n=normalize(cross(T,vec3(.31,.2,.93))),b=cross(T,n);float k=abs(sin(u*PI*17.)),r=mix(23.,10.5,smoothstep(.15,1.,t))*smoothstep(-.12,.16,t)*(1.+.05*sin(t*19.+u*6.))+2.4*pow(k,.7);return bz(t)+(n*cos(u*TAU)+b*sin(u*TAU))*r;}
 void main(){vec3 p=at(g.x,g.y),du=at(g.x+.0015,g.y)-p,dv=at(g.x,g.y+.004)-p;P=(M*vec4(p,1.)).xyz;N=mat3(M)*normalize(cross(du,dv))*.001;q=vec4(g.x*34.,g.y*150.,.8,.25+.75*abs(sin(g.x*PI*17.)));gl_Position=PV*vec4(P,1.);}`,CLOTH_FS);
 const AG=grid(low?136:340,28);armM=mesh({attrs:[{data:AG.uv,size:2}],idx:AG.idx})}
// the belt, from the press in her lap up to her hand. Local frame at the lap: x along the belt, y up, z across
const BELT=curve([[0,0,1.2,0],[120,120,1.2,0],[235,235,1.2,0],[520,516,30,3],[1500,1480,250,60],[5000,4800,1500,500],[14000,13000,3600,1300],[28000,25600,7200,1100],[42000,38000,12600,0],[62000,56500,18000,-3500],[90000,84000,24000,-16000]],true);
const beltPt=s=>BELT(s);
