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
