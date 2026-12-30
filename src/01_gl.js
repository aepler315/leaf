// ---------- a thin WebGL2 layer: programs, meshes, one shared uniform block
let gl;
const shader=(type,src,name)=>{const s=gl.createShader(type);gl.shaderSource(s,src.trim());gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost()){const L=gl.getShaderInfoLog(s)||'',n=+(L.match(/0:(\d+)/)||[])[1]||0;console.error(name,L,'\n>> '+(src.trim().split('\n')[n-1]||''))}return s};
// VLIB / FLIB are prepended here, so asset shaders hold only their own declarations and main()
const prog=(name,vs,fs)=>{const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,VLIB+vs,name+'.vs'));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,FLIB+fs,name+'.fs'));gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())console.error(name,gl.getProgramInfoLog(p));
 const b=gl.getUniformBlockIndex(p,'Frame');if(b!=0xffffffff)gl.uniformBlockBinding(p,b,0);
 const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;let unit=0;gl.useProgram(p);
 for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]',''),l=gl.getUniformLocation(p,a.name);if(!l)continue;u[k]=l;
  if(a.type==gl.SAMPLER_2D||a.type==gl.SAMPLER_2D_ARRAY){gl.uniform1i(l,unit);u[k]={unit:unit++,target:a.type==gl.SAMPLER_2D?gl.TEXTURE_2D:gl.TEXTURE_2D_ARRAY}}}
 return{p,u,use(){gl.useProgram(p);return this},f(k,x){if(u[k])gl.uniform1f(u[k],x);return this},v2(k,x,y){if(u[k])gl.uniform2f(u[k],x,y);return this},v3(k,v){if(u[k])gl.uniform3f(u[k],v[0],v[1],v[2]);return this},
  v4(k,x,y,z,w){if(u[k])gl.uniform4f(u[k],x,y,z,w);return this},v4a(k,a){if(u[k])gl.uniform4fv(u[k],a);return this},m4(k,m){if(u[k])gl.uniformMatrix4fv(u[k],false,m);return this},
  tex(k,t){const s=u[k];if(s){gl.activeTexture(gl.TEXTURE0+s.unit);gl.bindTexture(s.target,t)}return this}}};
// mesh({attrs:[{data,size,type?,norm?}],idx, inst:{vecs,max}}) ; instance attributes follow the vertex attributes, all vec4
const mesh=({attrs,idx,inst})=>{const vao=gl.createVertexArray();gl.bindVertexArray(vao);let loc=0;
 for(const a of attrs){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,a.data,gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc++,a.size,a.type||gl.FLOAT,!!a.norm,0,0)}
 let n=attrs[0].data.length/attrs[0].size,it=0;if(idx){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);n=idx.length;it=idx instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT}
 let buf=null,data=null,vecs=0,max=0;if(inst){vecs=inst.vecs;max=inst.max;data=inst.data||new Float32Array(max*vecs*4);buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,inst.data?data:data.byteLength,inst.data?gl.STATIC_DRAW:gl.DYNAMIC_DRAW);
  for(let k=0;k<vecs;k++){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,4,gl.FLOAT,false,vecs*16,k*16);gl.vertexAttribDivisor(loc++,1)}}
 gl.bindVertexArray(null);
 return{n:0,max,data,vecs,
  // dynamic instances: m.n=0; write m.data at m.n*m.vecs*4; m.n++; m.draw()
  draw(count=this.n,dirty=true){gl.bindVertexArray(vao);if(!inst){it?gl.drawElements(gl.TRIANGLES,n,it,0):gl.drawArrays(gl.TRIANGLES,0,n);return}if(!count)return;
   if(dirty&&!inst.data){gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,count*vecs*4)}
   it?gl.drawElementsInstanced(gl.TRIANGLES,n,it,0,count):gl.drawArraysInstanced(gl.TRIANGLES,0,n,count)}}};
const grid=(a,b)=>{const v=new Float32Array((a+1)*(b+1)*2),ix=[];let k=0;for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){v[k++]=i/a;v[k++]=j/b}for(let j=0;j<b;j++)for(let i=0;i<a;i++){const p=j*(a+1)+i;ix.push(p,p+1,p+a+1,p+1,p+a+2,p+a+1)}return{uv:v,idx:v.length/2>65535?new Uint32Array(ix):new Uint16Array(ix)}};
const tex2D=(w,h,ifmt,fmt,type,data,o={})=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,data);
 const f=o.filter||gl.LINEAR;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,o.wrap||gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,o.wrap||gl.CLAMP_TO_EDGE);if(o.mip)gl.generateMipmap(gl.TEXTURE_2D);return t};
// assets: gzip + base64, decoded once at load. ASSETS[name] is filled by the build; asset(name) gives an ArrayBuffer
const ASSETS={},ASSET={};
const loadAssets=()=>Promise.all(Object.entries(ASSETS).map(async([k,b])=>{const r=Uint8Array.from(atob(b),c=>c.charCodeAt(0));ASSET[k]=await new Response(new Blob([r]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}));
// ---------- the frame block, shared by every shader (see VLIB). Emptied at the start, so that after a lost context nothing of the last picture gets into the lightning's shadows
const FRAME=new Float32Array(16+4*16);let frameBuf;
const frame={PV:FRAME.subarray(0,16),res:FRAME.subarray(16,20),fog:FRAME.subarray(20,24),key:FRAME.subarray(24,28),keyC:FRAME.subarray(28,32),amb:FRAME.subarray(32,36),rim:FRAME.subarray(36,40),lamp:FRAME.subarray(40,44),lampC:FRAME.subarray(44,48),mode:FRAME.subarray(48,52),foldP:FRAME.subarray(52,56),foldL:FRAME.subarray(56,60),foldN:FRAME.subarray(60,64),foldE:FRAME.subarray(64,68),paper:FRAME.subarray(68,72),from:FRAME.subarray(72,76),foldT:FRAME.subarray(76,80),
 init(){FRAME.fill(0);frameBuf=gl.createBuffer();gl.bindBuffer(gl.UNIFORM_BUFFER,frameBuf);gl.bufferData(gl.UNIFORM_BUFFER,FRAME.byteLength,gl.DYNAMIC_DRAW);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,frameBuf)},
 push(){gl.bindBuffer(gl.UNIFORM_BUFFER,frameBuf);gl.bufferSubData(gl.UNIFORM_BUFFER,0,FRAME)}};
