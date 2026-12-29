// ---------- GLSL shared by every shader. RULE: no integer literals inside vecN(...) (see AGENTS.md)
const FRAME_GLSL=`
layout(std140) uniform Frame{
 mat4 PV;      // projection x view rotation; the eye is the origin
 vec4 res;     // width, height, aspect, song time
 vec4 fog;     // colour the dark turns to, density per unit
 vec4 key;     // direction TO the key light, strength
 vec4 keyC;    // key colour, wrap 0..1
 vec4 amb;     // ambient colour, amount of print shading 0..1 (0 = ordinary light, 1 = inked bands)
 vec4 rim;     // rim colour, strength
 vec4 lamp;    // position of the warm point light (camera-relative), strength
 vec4 lampC;   // its colour, falloff distance
 vec4 mode;    // x: scale multiplier for fog distance; y: pixels per unit at distance 1; z: 1 while the land goes on everywhere (31_land); w: how far the rooms on it are only ink
 // the whole place as one sheet that is being turned (29_turn). It lies flat while foldP.w and foldE.y are both 0
 vec4 foldP;   // a point on the crease, from the eye; how far the sheet has turned
 vec4 foldL;   // which way it runs out from there; radius of the roll
 vec4 foldN;   // up out of the sheet; how much the part beyond the roll bows, per unit
 vec4 foldE;   // how far from that point the crease is; angle of the other side (0: it stays); how much further it has got per unit along the crease; the most it turns
 // the room, printed on the land. x: how much of it is there; y: folds to a picture on the tall sheets, 0: they are part of the one picture; z: which way its
 // middle lies; w: where it ends above, 0: only the tall sheets have it
 vec4 paper;
 vec4 from;    // the one point from which it is a whole room; how far it is askew
 vec4 foldT;   // the sheet is pulled taut, so that its folds lie down into it. x: how far it is, 0..1; y: from how far beyond the crease on, below 0: from before it; z: how deep they lie then; w: from how far beyond the crease on much deeper, so that nothing looks out where the sheet ends
};
`;
const VLIB=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
${FRAME_GLSL}
const float PI=3.14159265,TAU=6.2831853;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// Everything a world draws goes through this last, position and normal: beyond the crease it goes round the roll and on, keeping its height over the sheet
void sheetTurn(inout vec3 P,inout vec3 N){
 if(foldP.w!=0.||foldE.y!=0.){
  vec3 l=foldL.xyz,n=foldN.xyz,d=P-foldP.xyz;float s=dot(d,l),h=dot(d,n),T=foldP.w,along=dot(d,cross(n,l));
  if(foldT.x>0.){float y=foldT.x*smoothstep(0.,80.,s-foldT.y)*(h+foldT.z*(1.+30.*smoothstep(.6,1.,foldT.x)*smoothstep(foldT.w,foldT.w+300.,s)));P-=n*y;h-=y;}
  if(s<0.&&foldE.y!=0.){s=-s;l=-l;T=foldE.y;}
  s-=foldE.x;T=clamp(T*max(0.,1.+foldE.z*along),0.,foldE.w);
  if(s>0.&&T>0.){
   // a: how far round the roll; m: what is left beyond it, an arc of half angle x
   float R=foldL.w,a=min(s/R,T),m=max(0.,s-T*R),x=.5*foldN.w*m,b=a+2.*x,c=cos(b),q=sin(b);
   vec2 p=R*vec2(sin(a),1.-cos(a))+m*(1.-x*x/6.+x*x*x*x/120.)*vec2(cos(a+x),sin(a+x));
   P+=l*(p.x-h*q-s)+n*(p.y+h*c-h);
   float nl=dot(N,l),nn=dot(N,n);N+=l*(nl*(c-1.)-nn*q)+n*(nl*q+nn*(c-1.));
  }
 }
}
void turnP(inout vec3 P){vec3 n=vec3(0.);sheetTurn(P,n);}
`;
const FLIB=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
${FRAME_GLSL}
const float PI=3.14159265,TAU=6.2831853;
const vec3 CU=vec3(.90,.80,.60),OX=vec3(.36,.045,.07),CR=vec3(.15,.016,.028),BK=vec3(.022,.011,.015),TE=vec3(.045,.27,.27),GO=vec3(.62,.38,.13);
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// one antialiased band [a,b) of a repeating 0..1 coordinate; w = fwidth of the coordinate. Fades to its average when too small to see
float band(float x,float a,float b,float w){float q=fract(x);w=max(w,1e-5);float s=smoothstep(a-w*.5,a+w*.5,q)*(1.-smoothstep(b-w*.5,b+w*.5,q));return mix(s,b-a,smoothstep(.35,1.1,w));}
// the wallpaper: one broad stripe and one thin one. This profile appears at every scale of the place
float strp(float x,float w){return band(x,.03,.42,w)+.9*band(x,.62,.70,w);}
vec3 wallp(float x,float w){return mix(CU,OX,strp(x,w));}
// the ground where the wheel stands and in the fold it leaves (34_wheel). pale: how light the light strips are
vec3 inks(float h,float pale){return h<.28?CR:h<.50?BK*2.2:h<.69?OX*.62:h<.78?TE*.36:h<.86?GO*.22:mix(OX*.62,CU*.40,pale);}
// ink: turns smooth light into flat printed bands as amb.w goes 0 -> 1
float ink(float l){float k=l*5.,f=floor(k),q=k-f,w=max(fwidth(k),.04);float s=(f+smoothstep(.5-w,.5+w,q))/5.;return mix(l,mix(l,s,.72),amb.w);}
// Ink on paper: a picture of a lit lamp gives no light. A few lit ones on dark hills are a village at night, a wall of them is a building. most: how light it may get
vec3 inked(vec3 pic,float most){float l=dot(pic,vec3(.3,.6,.1));return mix(vec3(l),pic,.78)*vec3(1.,1.05,1.07)/max(1.,l/most);}
// which way a surface faces, told from how p changes to the next pixels. On a sliver both changes lie on one line and there is no telling: it faces us, or the pixel would be no number and stay black
vec3 facet(vec3 p){vec3 n=cross(dFdx(p),dFdy(p));n=dot(n,n)>0.?normalize(n):normalize(-p);return dot(n,p)>0.?-n:n;}
// light: n and p camera-relative; ao 0..1; returns lit colour before fog
vec3 litBy(vec3 sun,vec3 c,vec3 n,vec3 p,float ao){vec3 v=normalize(-p);float k=dot(n,sun);k=max(0.,(k+keyC.w)/(1.+keyC.w));
 vec3 L=keyC.rgb*key.w*ink(k)*mix(.35,1.,ao)+amb.rgb*ao;
 vec3 d=lamp.xyz-p;float r=length(d);L+=lampC.rgb*lamp.w*ink(max(0.,dot(n,d/max(r,1e-4))*.8+.2)/(1.+r*r/(lampC.w*lampC.w)))*ao;
 float f=pow(max(0.,1.-max(0.,dot(n,v))),3.);return c*L+rim.rgb*rim.w*f*ao;}
vec3 lit(vec3 c,vec3 n,vec3 p,float ao){return litBy(key.xyz,c,n,p,ao);}
// the dark: things sink into fog.rgb with distance
float fogK(vec3 p){return 1.-exp(-length(p)*fog.w*mode.x);}
vec3 fogged(vec3 c,vec3 p){return mix(c,fog.rgb,fogK(p));}
`;
