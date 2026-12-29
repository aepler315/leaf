// ---------- the finished image is a print: plates a hair out of register, a screen in the darks, paper
let postP,fullP,FB={w:0,h:0};
function postInit(){fullP=prog('full','void main(){gl_Position=vec4(vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.,1.,1.);}','void main(){}');postP=prog('post',`out vec2 u;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));u=p;gl_Position=vec4(p*2.-1.,0.,1.);}`,
`in vec2 u;out vec4 o;uniform sampler2D img;uniform vec4 k; // print amount, exposure, output height, frame seed
 void main(){vec2 d=(u-.5)*vec2(.0011,-.0009)*k.x+vec2(.00035,.0002)*k.x;vec3 c=vec3(texture(img,u+d).r,texture(img,u).g,texture(img,u-d*.6).b)*k.y;
  float l=dot(c,vec3(.45,.40,.15));vec2 px=u*vec2(res.z,1.)*k.z;float cell=max(3.2,k.z/300.);vec2 h=mat2(.8,.6,-.6,.8)*px/cell;vec2 f=fract(h)-.5;float dot_=1.-smoothstep(.10,.62,length(f));
  c*=1.+k.x*(dot_-.42)*.34*smoothstep(.0,.05,l)*(1.-smoothstep(.10,.42,l));
  c=c/(1.+max(0.,l-.55)*.55);c+=k.x*vec3(.0075,.0035,.0040);
  float g=h1(floor(px)+k.w)-.5;c*=1.+g*.10*mix(.35,1.,k.x);vec2 v=u-.5;c*=1.-dot(v,v)*mix(.45,.62,k.x);
  o=vec4(pow(max(c,0.),vec3(.92))+(h1(gl_FragCoord.xy+k.w*3.1)-.5)/255.,1.);}`)}
function targets(w,h,ms){if(FB.w==w&&FB.h==h&&FB.ms==ms)return;if(FB.w){gl.deleteFramebuffer(FB.a);gl.deleteFramebuffer(FB.b);gl.deleteRenderbuffer(FB.c);gl.deleteRenderbuffer(FB.d);gl.deleteTexture(FB.t)}
 const hf=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'),F=hf?gl.RGBA16F:gl.RGBA8,mx=Math.min(ms,Math.max(0,...(gl.getInternalformatParameter(gl.RENDERBUFFER,F,gl.SAMPLES)||[0])));
 FB={w,h,ms,a:gl.createFramebuffer(),b:gl.createFramebuffer(),c:gl.createRenderbuffer(),d:gl.createRenderbuffer(),t:gl.createTexture()};
 gl.bindTexture(gl.TEXTURE_2D,FB.t);gl.texStorage2D(gl.TEXTURE_2D,1,F,w,h);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 gl.bindFramebuffer(gl.FRAMEBUFFER,FB.b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,FB.t,0);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.a);
 gl.bindRenderbuffer(gl.RENDERBUFFER,FB.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,mx,F,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,FB.c);
 gl.bindRenderbuffer(gl.RENDERBUFFER,FB.d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,mx,gl.DEPTH24_STENCIL8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,FB.d);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!=gl.FRAMEBUFFER_COMPLETE&&!gl.isContextLost())console.error('framebuffer incomplete')}
const fadeAt=t=>1-ss(END-3.2,END-.3,t);
// cw,ch: canvas pixels; sc: render scale; ms: samples
function renderAt(t,cw,ch,sc,ms,veil=1){if(gl.isContextLost())return;const b=barOf(t),w=Math.max(16,Math.round(cw*sc)),h=Math.max(16,Math.round(ch*sc));targets(w,h,ms);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.a);gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clearColor(.012,.006,.008,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
 scene(b,t,w,h);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.a);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.b);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_STENCIL_ATTACHMENT]);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cw,ch);gl.disable(gl.DEPTH_TEST);postP.use().tex('img',FB.t).v4('k',PRNT(b),EXPO(b)*fadeAt(t)*veil,ch,Math.floor(t*12)%97);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)}
// everything on the GPU, from nothing. Used at start and again after a lost context
function buildGPU(low){NEARR=low?55:100;FB={w:0,h:0};frame.init();room.init();RIDE.init();pagesInit();irisInit(low);fabricInit(low);STORM.init();STOCK.init();folds.init();CITY.init();HALL.init();ARCH.init();WHEEL.init();sheetInit();postInit();printsInit(low);TWO.init();if(!TBL)buildPath();LAND.init();LINE.init()}
