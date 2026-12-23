// Progressive reduction of fsRoom. Every variant gets its own page, a real draw into an RGBA8 target, and a readback.
import {chromium} from 'playwright-core';import fs from 'fs';
const src=fs.readFileSync('../original/Leaf_1.html','utf8');
const fs0=src.match(/<script id="fsRoom" type="x">([\s\S]*?)<\/script>/)[1];
const rep=(s,a,b)=>{if(!s.includes(a))throw Error('missing '+a.slice(0,50));return s.replace(a,b)};
const V={};
V['A full original']=fs0;
V['B main = constant']=fs0.replace(/void main\(\)\{[\s\S]*$/,'void main(){o=vec4(1,0,0,1);}');
const noShadow=fs0.replace(/if\(id!=14\)\{float z=h1\(sp\);.*?sh-=1\.\/nsh;\}\}/,'');if(noShadow==fs0)throw 1;
V['C no shadow loop']=noShadow;
V['D shadow loop constant count 3']=rep(fs0,'i<int(nsh)','i<3');
V['E textureLod for the picture']=rep(fs0,'c=texture(lay,vec3(k,picL)).rgb','c=textureLod(lay,vec3(k,picL),0.).rgb');
V['F spp loop constant 1']=rep(fs0,'for(int i=0;i<N;i++){\n  vec2 u','for(int i=0;i<1;i++){\n  vec2 u');
V['G spp loop constant 4']=rep(fs0,'for(int i=0;i<N;i++){\n  vec2 u','for(int i=0;i<4;i++){\n  vec2 u');
V['H no shadow + textureLod']=rep(noShadow,'c=texture(lay,vec3(k,picL)).rgb','c=textureLod(lay,vec3(k,picL),0.).rgb');
V['I scene() emptied']=fs0.replace(/void scene\(vec3 ro,vec3 rd,bool sh\)\{[\s\S]*?\n\}\n/,'void scene(vec3 ro,vec3 rd,bool sh){}\n');
V['J E + constant loops']=rep(rep(V['E textureLod for the picture'],'i<int(nsh)','i<3'),'for(int i=0;i<N;i++){\n  vec2 u','for(int i=0;i<4;i++){\n  vec2 u');
const vs=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`;
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-webgl-developer-extensions','--disable-gpu-process-crash-limit','--disable-domain-blocking-for-3d-apis']});
fs.mkdirSync('hlsl',{recursive:true});
for(const [k,f] of Object.entries(V)){
 const p=await b.newPage();const logs=[];p.on('console',m=>{const t=m.text();if(!/Context has been lost/.test(t))logs.push(t.slice(0,230))});
 await p.setContent('<canvas id=c></canvas>');
 const r=await p.evaluate(async({vs,f})=>{const g=c.getContext('webgl2');if(!g)return{err:'no ctx'};const dbg=g.getExtension('WEBGL_debug_shaders');const ri=g.getExtension('WEBGL_debug_renderer_info');
  const mk=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s.trim());g.compileShader(o);return o};const t0=performance.now();const F=mk(g.FRAGMENT_SHADER,f),P=g.createProgram();g.attachShader(P,mk(g.VERTEX_SHADER,vs));g.attachShader(P,F);
  const compiled=g.getShaderParameter(F,g.COMPILE_STATUS);g.linkProgram(P);const linked=g.getProgramParameter(P,g.LINK_STATUS),log=g.getProgramInfoLog(P);const t1=performance.now();
  const hlsl=dbg?dbg.getTranslatedShaderSource(F):'';
  const arr=g.createTexture();g.bindTexture(g.TEXTURE_2D_ARRAY,arr);g.texStorage3D(g.TEXTURE_2D_ARRAY,1,g.RGBA8,64,64,8);
  const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,64,64);const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);g.viewport(0,0,64,64);
  g.useProgram(P);const set=(n,...v)=>{const l=g.getUniformLocation(P,n);if(l)g['uniform'+v.length+'f'](l,...v)};set('asp',1.5);set('tn',.6);set('spp',1);set('picL',1);set('nsh',1);set('eye',0,1.36,.35);set('pitch',Math.cos(.15),Math.sin(.15));set('chairC',.1,.3,.3);set('legs',1);
  g.bindVertexArray(g.createVertexArray());g.drawArrays(g.TRIANGLES,0,3);const px=new Uint8Array(4);g.readPixels(20,30,1,1,g.RGBA,g.UNSIGNED_BYTE,px);const t2=performance.now();
  return{compiled,linked,log,link_ms:t1-t0|0,draw_ms:t2-t1|0,lost:g.isContextLost(),px:[...px],hlsl,r:g.isContextLost()?'':g.getParameter(ri.UNMASKED_RENDERER_WEBGL)}},{vs,f});
 await p.waitForTimeout(200);
 if(r.hlsl)fs.writeFileSync('hlsl/'+k[0]+'.hlsl',r.hlsl);
 console.log(k.padEnd(34),'compiled',r.compiled,'linked',r.linked,'| link',r.link_ms,'ms draw',r.draw_ms,'ms | LOST',r.lost,r.px,(r.hlsl||'').length,logs.filter(l=>/INVALID|HRESULT/.test(l)).length?'<< dynamic pixel executable error':'',r.r||'');
 await p.close();}
await b.close();
