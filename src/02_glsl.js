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
 vec4 env;     // low, mid, high loudness, beat ratchet 0..1
 vec4 mode;    // x: scale multiplier for fog distance; y,z,w free
};
`;
const VLIB=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
${FRAME_GLSL}
const float PI=3.14159265,TAU=6.2831853;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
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
// WHO IT IS MADE OF. The edge of the broad stripe has a head, a neck, shoulders, a waist and hips, and the gap between two stripes is the same person again, half a
// height further along: g(y+.5) = -g(y), so whatever one gives up the next one fills. y: 0 the top of the head .. 1 the soles. folkG in 25_folk is the same curve
float fS(float a,float b,float x){return smoothstep(a,b,x);}
float folkG(float y){y=fract(y);float s=y<.5?1.:-1.;y=mod(y,.5);return s*(-1.+.50*fS(0.,.035,y)+.20*fS(.035,.08,y)-.15*fS(.08,.13,y)-.20*fS(.13,.158,y)+1.50*fS(.158,.21,y)+.10*fS(.21,.30,y)-.25*fS(.30,.42,y)+.30*fS(.42,.50,y));}
float folkC(float y){return .07*sin(TAU*y);}
// a surface of them. q: across in pitches, down in heights. x: how much of the dark ones, y: place across the body -1..1, z: place down it, w: how near its edge.
// Too small to tell apart they are the plain stripe again
// amp: 1 people, 0 stripes. Too small to tell apart they are the plain wallpaper again
vec4 folk(vec2 q,float amp){vec2 w=fwidth(q);float s=amp*(1.-smoothstep(.10,.34,max(w.x,w.y*3.2))),k=.66*s,y=q.y,g=folkG(y)*k,u=q.x-folkC(y)*k*1.5,a=fract(u)-.5,wd=.25*(1.+g)-.055*(1.-s),d=wd-abs(a),e=max(fwidth(d),1e-5);
 float c=mix(smoothstep(-.6*e,.6*e,d),.39,smoothstep(.35,1.1,w.x)),b=fract(u+.5)-.5;bool on=d>0.;float r=on?a/wd:b/(.5-wd);c=max(c,.85*(1.-s)*band(q.x+.04,0.,.08,w.x));return vec4(c,r,fract(on?y:y+.5),s*r*r*(1.-smoothstep(.2,.6,w.x)));}
// ink: turns smooth light into flat printed bands as amb.w goes 0 -> 1
float ink(float l){float k=l*5.,f=floor(k),q=k-f,w=max(fwidth(k),.04);float s=(f+smoothstep(.5-w,.5+w,q))/5.;return mix(l,mix(l,s,.72),amb.w);}
// light: n and p camera-relative; ao 0..1; returns lit colour before fog
vec3 lit(vec3 c,vec3 n,vec3 p,float ao){vec3 v=normalize(-p);float k=dot(n,key.xyz);k=max(0.,(k+keyC.w)/(1.+keyC.w));
 vec3 L=keyC.rgb*key.w*ink(k)*mix(.35,1.,ao)+amb.rgb*ao;
 vec3 d=lamp.xyz-p;float r=length(d);L+=lampC.rgb*lamp.w*ink(max(0.,dot(n,d/max(r,1e-4))*.8+.2)/(1.+r*r/(lampC.w*lampC.w)))*ao;
 float f=pow(1.-max(0.,dot(n,v)),3.);return c*L+rim.rgb*rim.w*f*ao;}
// the dark: things sink into fog.rgb with distance
float fogK(vec3 p){return 1.-exp(-length(p)*fog.w*mode.x);}
vec3 fogged(vec3 c,vec3 p){return mix(c,fog.rgb,fogK(p));}
`;
// ---------- the riders: yellow blocks. Nobody has a face. The felt is worn into soft hollows, no two alike; a few of them lie where eyes and a mouth would be, and only
// near the middle of the picture, where one looks, do those deepen a little. Never an outline, never a white, never enough to be sure of.
// p: place on the block, 1 is half its height; sd: who; sl: flatter, as if shut. Returns the shade and how much of it
const FACE_GLSL=`
const vec3 YE=vec3(.92,.63,.10);
float hol(vec2 p,vec2 c,vec2 r){vec2 q=(p-c)/r;q.y*=q.y>0.?1.55:.85;return exp(-dot(q,q));}
vec4 face(vec2 p,float w,float sd,float sl){float a=fract(sd*17.3),b=fract(sd*41.7),c=fract(sd*73.9);vec2 s=(gl_FragCoord.xy/res.xy-.5)*vec2(res.z,1.);
 float fo=exp(-dot(s,s)*7.)*(.72+.28*sin(res.w*.55+a*40.)),k=1.;p+=.05*vec2(sin(p.y*5.+a*9.),sin(p.x*4.+b*9.));
 for(int i=0;i<6;i++){float j=float(i);vec2 h=vec2(h1(vec2(j+.5,a*7.+.3)),h1(vec2(j+.5,b*9.+.7)));k*=1.-.09*hol(p,(h-.5)*vec2(3.,1.8),vec2(.34+.36*h.y,.24+.26*h.x));}
 vec2 e=vec2(.47+.12*a,.17+.10*(b-.5));float d=mix(.20,.56,fo);
 k*=1.-d*hol(p,vec2(-e.x+.06*c,e.y),vec2(.30+.06*b,mix(.22,.11,sl)));k*=1.-d*(.75+.25*c)*hol(p,vec2(e.x,e.y+.09*(c-.5)),vec2(.26+.08*a,mix(.20,.10,sl)));
 k*=1.-mix(.09,.34,fo)*hol(p,vec2(.12*(b-.5),-.46+.06*c),vec2(.42-.14*a,.09+.07*c));k*=1.-mix(.03,.12,fo)*hol(p,vec2(.16,-.10),vec2(.10,.26));
 return vec4(vec3(.20,.075,.02),1.-k);}`;
