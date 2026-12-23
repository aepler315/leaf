// uses:
async function lab(shoot){const g=grid(8,8),m=mesh({attrs:[{data:g.uv,size:2}],idx:g.idx,inst:{vecs:1,max:4}});
 const P=prog('smoke',`layout(location=0) in vec2 a;layout(location=1) in vec4 i;out vec3 p;out vec2 q;void main(){q=a;p=vec3((a-.5)*2.,-3.)+i.xyz;gl_Position=PV*vec4(p,1.);}`,`in vec3 p;in vec2 q;out vec4 o;void main(){vec3 c=wallp(q.x*3.,fwidth(q.x*3.));o=vec4(fogged(lit(c,vec3(0.,0.,1.),p,1.),p),1.);}`);
 mPV(frame.PV,[0,0,0,1],.62,frame.res[2],.05,100);frame.push();gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);m.n=0;m.data.set([0,0,0,0],0);m.n=1;P.use();m.draw();await shoot('a')}
