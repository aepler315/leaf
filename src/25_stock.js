// ----- the order in which a sheet comes loose along its crest, so that no part of the land is a place of its own (29_turn, WITH.one).
// Scattered at random the forms would clump, and a clump is an area. At equal distances they would be a pattern. Stepped by the golden section they are neither:
// every stretch of a sheet holds all of them in the same shares, what stands side by side always differs, and it never comes round.
// Card c of sheet q (0..1): which form it takes (0, 3: still pleated, 1: a row of cards, 2: a book standing open, 4: laid out like a road, 5: slit into ribbons),
// how far into its stretch it stands, how many cards that has (8 or 13). A card is two spans wide, one fold
const GOLD=(Math.sqrt(5)-1)/2,ORDER=(c,q)=>{const x=c+Math.floor(q*377),B=m=>8*m+5*Math.floor(m*GOLD+q);let m=Math.floor(x/11.09);while(B(m)>x)m--;while(B(m+1)<=x)m++;return[Math.floor(((m*(1+GOLD)+q*89)%6+6)%6),x-B(m),B(m+1)-B(m)]};
// The same for a wall or a roll, place by place: 0..1, neighbours never alike in any direction, and it never comes round (the plastic number instead of the golden one)
const SPREAD=(i,j)=>((.5+i*.7548776662+j*.5698402910)%1+1)%1;
const COPIES=[0,1,4,0,4,4];                                     // how many sheets each form is made of
// The same cover stock in three forms. A loose curved leaf, a solid backing,
// or one span of a much longer pleat. Only the book and paper have an image.
const STOCK=(()=>{
const RAT=3.2,ROWS=[24,16,10,6,4,2],COLS=[32,16,8,6,4,2];
const one=lod=>{
 const S=solid(),nx=COLS[lod],ny=ROWS[lod];
 // Parameter grid with a return surface and cut edges. The connected spans
 // have no end caps between neighbours.
 function face(w,h,pt,n){
  const base=S.p.length/3;
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   S.p.push(...pt(i/w,j/h));S.n.push(...n);
   if(i&&j){const b=base+j*(w+1)+i;S.ix.push(b-w-2,b-w-1,b,b-w-2,b,b-1)}
  }
 }
 for(const s of [-1,1]){
  face(nx,ny,(u,v)=>[u-.5,2*v-1,s],[0,0,s]);
  face(nx,1,(u,v)=>[u-.5,s,2*v-1],[0,s,0]);
  face(1,ny,(u,v)=>[.5*s,2*v-1,2*u-1],[s,0,0]);
 }
 return S
};
const VS=`layout(location=0) in vec3 g;layout(location=1) in vec3 n;
layout(location=2) in vec4 i0;layout(location=3) in vec4 i1;
layout(location=4) in vec4 i2;layout(location=5) in vec4 i3;
uniform float rows;uniform vec2 less;uniform vec3 eye,off;uniform vec4 mv,cut;uniform mat4 M;           // cut: how far the crests have come loose, how dark it gets down in the folds, how much thinner the sheet is, how much thinner a leaf
out vec4 card;flat out vec2 whose;                               // of a loose card: across, up, how loose, which form | whose view of the room it carries, a number of its own
float ease(float x){return smoothstep(-.5,2.6,x);}
bool stay=false;float away(vec3 p){p-=eye;if(!stay)turnP(p);return length(p);}
float mo=0.;float row(float r){return mix(r,rows*(1.-floor((1.-r/rows)*less.y+.5)/less.y),mo);}                 // where a row of the grid stands that is on its way
flat out float tile;out vec3 P,X;out vec2 uv;out float pocket;flat out vec4 data_;
void main(){
 float t=.5+.5*g.y,u=g.x+.5,gz=g.z,k=floor(i0.w),when=i0.w-k,co=floor(k/32.);k-=32.*co;card=vec4(0.);whose=vec2(0.);         // when: see due below
 if(k>=24.||k>=12.&&k<16.){stay=true;k-=k>=24.?8.:4.;}             // see stay in the script below
 vec3 c=i0.xyz+off;
 tile=0.;pocket=1.;data_=vec4(k,i2.w,i3.w,abs(n.z));
 if(k>=16.){
  // Before a run of sheets is made of fewer pieces, the points of the finer grid slide along the sheet to where the coarser one has its own (less: across, down). So nothing changes in the moment it takes over
  mo=fract(i1.w);float ph=i1.w-mo;if(mo>0.){mo*=256./254.;u=mix(u,floor(u*less.x+.5)/less.x,mo);t=mix(t,floor(t*less.y+.5)/less.y,mo);}
  // Running coordinate along a single sheet. The embossing travels continuously
  // over the joins. A wave of pressure raises the rim and tips it toward the eye.
  float phase=ph+u,pitch=i3.z,h=mix(i3.x,i3.y,u);
  vec3 top=mix(i0.xyz,i1.xyz,u)+off;
  vec2 z=normalize(mix(i2.xy,i2.zw,u));
  vec3 out_=vec3(z.x,0.,z.y);
  // The grid begins with one of the sheet's two sides. While pages are loose that is the side we see, so that the other one is hidden already and costs nothing
  if(mode.z>0.){vec2 a_=.5+.5*cos(TAU*(vec2(ph,ph+1.)*.5-.125*mv.x*i3.w));a_=(a_*a_-.24)*.58*pitch;vec2 d_=i1.xz+i2.zw*a_.y-i0.xz-i2.xy*a_.x,n_=vec2(-d_.y,d_.x);
   if(dot(n_,i2.xy+i2.zw)*dot(n_,eye.xz-off.xz-.5*(i0.xz+i1.xz))>0.)gz=-gz;}
  float drop=(1.-t)*h/pitch;
  // what comes loose is as high as three folds are wide. The rest of the sheet stands as before and ends where that begins
  float form=mod(co,8.),pos=mod(floor(co/8.),16.),len=0.,copy=mod(floor(co/256.),4.),odd=mod(ph,2.),DC=min(3.,h/pitch*.6),kk=0.,cu=.5*u+(odd>.5?0.:.5),early=1.;
  vec3 hub;bool crest_=co>=1024.;len=mod(floor(co/128.),2.)>.5?13.:8.;
  hub=(odd>.5?i1.xyz:i0.xyz)+off;when*=.12;
  float lo_=cut.x;if(foldT.x>0.&&!stay)lo_*=1.-foldT.x*smoothstep(-70.,30.,dot((form==5.?mix(i0.xyz,i1.xyz,u)+off:hub)-eye-foldP.xyz,foldL.xyz)-foldT.y);   // pulled taut the sheet takes back what came loose
  float go=form>0.?max(0.,lo_-when)/(1.-when):0.;
  if(go>0.){
   // near us it folds back into the sheet and lets us by
   float x=form==5.?pos+cu-.5:pos,far_=form==5.?mix(away(i0.xyz+off),away(i1.xyz+off),u):away(hub);
   kk=min(1.,go*1.3*ease(x)*ease(len-1.-x)*(form==4.?smoothstep(7.,15.,far_/pitch):smoothstep(2.5,6.5,far_/pitch)));
   early=smoothstep(0.,.35,kk);if(!crest_&&form==5.)kk=1.;         // slit all along, or its foot would show steps
  }
  if(crest_)drop=form==5.?(copy+1.-t)*.25*DC:(1.-t)*DC;else if(kk>0.)drop=DC+(1.-t)*max(0.,h/pitch-DC);
  // What has only just come loose still has the shape it had as a part of the sheet, down to the straight pieces that is made of, or its stripes would jump.
  // rows: how many of those lie one above the other. The first two rounds are the edges of the piece this point was in, the last is the point itself
  float whole_=h/pitch,v_=drop/whole_*rows,r_=min(floor(v_),rows-1.),r0=r_,r1=r_+1.,at0=drop,notice,thick=.08-cut.z,depth,lift,set;
  vec3 dir,was=vec3(0.);vec2 dim_=vec2(0.);
  if(mo>0.&&early<1.){if(v_<row(r_))r_-=1.;else if(r_<rows-1.&&v_>=row(r_+1.))r_+=1.;r_=clamp(r_,0.,rows-1.);r0=row(r_);r1=max(r0+1e-4,row(r_+1.));}
  for(int i=0;i<3;i++){
   if(i<2&&early>=1.)continue;
   drop=i==2?at0:(i<1?r0:r1)/rows*whole_;
   vec3 axis=top-vec3(0.,drop*pitch,0.);
   float dist=length(axis-eye)/pitch;
   float near_=1.-smoothstep(1.,15.,dist);
   // A sweep across the field, followed by a common turn. At full
   // extension each rim points where this viewer is, even on a bank.
   dir=(eye-axis)/max(length(eye-axis),.001);
   float lead=clamp(.6*(1.-smoothstep(6.,42.,dist))+.20-.20*dir.x,0.,1.);
   notice=smoothstep(.02+.55*lead,.38+.60*lead,mv.y);
   notice*=mv.z;
   float ripple=sin(phase*.47+top.z*.018+drop*.5+.16*mv.x*i3.w);
   float a=TAU*(phase*.5+.09*ripple-.125*mv.x*i3.w);
   float crest=.5+.5*cos(a);
   float fold=(crest*crest-.24)*(.58+.34*notice);

   float slope=mv.z*(-1.05*near_+.29*ripple);
   float pressure=exp(-drop*.52);
   depth=fold+pressure*(.36+slope)+thick*gz;
   lift=pressure*(.32*ripple-.38*near_*mv.z);
   set=notice*pressure;
   X=axis+pitch*(out_*depth+vec3(0.,lift+set*.83,0.)+dir*set*1.85);
   pocket=.32+.68*crest;
   if(i<2){float w=mo>0.?clamp((v_-r0)/(r1-r0),0.,1.):v_-r_;if(i<1)w=mo>0.?1.-w:1.-v_+r_;was+=w*X;dim_+=w*vec2(pocket,notice);}
  }
  if(early<1.){X=mix(was,X,early);pocket=mix(dim_.x,pocket,early);notice=mix(dim_.y,notice,early);}
  uv=vec2(phase-.25*mv.x*i3.w,drop);
  data_=vec4(k-16.,notice,0.,abs(n.z));
  tile=max(i3.x,i3.y)>40.*pitch?-1.:-2.-max(0.,floor(log2(pitch)*3.2)); // -1: a tall sheet. Below that: which ridge this is
  pocket*=exp(-cut.y*max(0.,drop-1.));
  if(crest_&&(go<=0.||form!=5.&&kk<=0.))X=vec3(0.);
  else if(crest_){
   // It starts as the very piece of the sheet it is cut from, so nothing shows until it moves
   vec2 hz=normalize(odd>.5?i2.zw:i2.xy);vec3 To=normalize(vec3(-hz.y,0.,hz.x)),Zo=vec3(hz.x,0.,hz.y);if(dot(To,i1.xyz-i0.xyz)<0.)To=-To;
   // run: how far the sheet has been carried along. Where it stands still nothing of it stirs either
   float side_=i3.w<0.?-1.:1.,run=mv.x*i3.w*mv.z,j=.5*(ph+odd),be=0.,al=0.,cv=1.-drop/DC;vec3 at_=-DC*vec3(0.,1.,0.);
   if(form==5.){
    // four ribbons, each going its own way
    float x=pos+cu-.5,c_=copy-1.5,s=(t-.5)*.25*DC,tw=kk*(.35*c_+.5*sin(x*.45+copy*2.1+run*.11));
    vec3 ax=top+pitch*(vec3(0.,-(copy+.5)*.25*DC,0.)+out_*((depth-thick*gz)*(1.-kk)+kk*(.9*c_+.8*sin(x*.55+copy*.9+run*.19)))+vec3(0.,(lift+set*.83)*(1.-kk)+kk*(1.1-.35*c_+.75*sin(x*.8+copy*1.3+run*.13)),0.)+dir*set*1.85*(1.-kk));
    X=mix(X,ax+pitch*(vec3(0.,cos(tw),0.)*s+out_*(sin(tw)*s+.05*gz)),early);cv=t;
   }else{
    if(form==1.){be=side_*1.36;al=.20*sin(j*.8-run*.4);}                 // a row of cards, across the sheet
    else if(form==2.){al=(fract(j*.6180339887+copy*.3819660113)-.5)*1.5;be=side_*.12;}  // the pages of a book
    else{                                                         // laid out in front, one after the other, and over the edge
     al=1.12+.36*copy+.10*sin(j*2.4);for(float c=0.;c<copy;c+=1.){float a_=kk*(1.12+.36*c+.10*sin(j*2.4));at_+=kk*DC*(vec3(0.,cos(a_),0.)+Zo*side_*sin(a_));}al*=side_;
    }
    be*=kk;al*=kk;vec3 W=To*cos(be)+Zo*sin(be),Nn=vec3(-W.z,0.,W.x);if(dot(Nn,Zo*cos(be)-To*sin(be))<0.)Nn=-Nn;
    vec3 U=vec3(0.,cos(al),0.)+Nn*sin(al),Nc=Nn*cos(al)-vec3(0.,sin(al),0.);float bow=.20*sin(cv*2.4+j)+.09*cos(TAU*cu);if(early>=1.)gz=dot(Nc,eye-hub-pitch*at_)>0.?-g.z:g.z;
    X=mix(X,hub+pitch*(at_+W*(cu-.5)*mix(2.,2.2,kk)+U*cv*DC+Nc*(bow*cv+.045*gz)),early);
   }
   card=vec4(cu,cv,early*kk,form);whose=vec2(mod(j,48.)-23.,fract(j*.7548777+copy*.3));pocket=mix(pocket,.72+.28*cv,early*kk);
   if(abs(n.x)>.5&&(form==5.||(odd>.5?u>.5:u<.5)))X=top;            // one card, two spans
  }else if(abs(n.x)>.5)X=top; // no internal end faces
 }else if(k>=8.){
  pocket=1.-i2.w;
  X=(M*vec4(c+i1.xyz*g.x+i2.xyz*g.y+i3.xyz*g.z,1.)).xyz;
  vec3 q=g*vec3(length(i1.xyz),length(i2.xyz),length(i3.xyz))+vec3(0.,0.,i3.w);
  uv=(abs(n.x)>.5?q.zy:abs(n.y)>.5?q.xz:q.xy)/i1.w;
  data_=vec4(k-8.,0.,0.,1.);
 }else{
  // Loose leaves and the interleaved roll. Pressure propagates up from the
  // base, curling the free edge over the adjoining print.
  // The integer part identifies the strip in the wall. The fraction
  // measures how far the loose sheet still has to fold into its place.
  tile=k>=6.?i2.w:0.;
  float id=floor(tile)-100.;
  if(tile>0.)data_.y=mod(id,48.)-23.+floor(id/48.);
  float v=g.x,grain=sin(data_.y*2.1)*(tile>0.?2.*fract(tile):1.);
  float a=TAU*(v+.15*grain+.105*t);
  float curl=i1.w*t*t;
  float z=.10*cos(a)+.055*sin(4.*t+grain)+curl;
  float x=v+.045*grain*sin(PI*t)-.08*curl;
  float y=g.y-.24*abs(curl)*t+.036*sin(a)*t;
  if(mode.z>0.&&dot(mat3(M)*i3.xyz,eye-(M*vec4(c,1.)).xyz)>0.)gz=-gz;
  X=c+i1.xyz*x+i2.xyz*y+i3.xyz*(z+gz*.036*(1.-cut.w));
  X=(M*vec4(X,1.)).xyz;
  uv=vec2(u,t);
  pocket=.68+.32*cos(a);
  if(mv.w>0.){
   vec3 U=mat3(M)*i2.xyz,S=normalize(mat3(M)*i1.xyz),C=(M*vec4(c,1.)).xyz,d=eye-C;
   d-=U*clamp(dot(d,U)/dot(U,U),-1.,1.);
   float s=dot(d,S),r=mv.w*mv.w-dot(d,d)+s*s;
   if(r>s*s)X+=S*(s>0.?-1.:1.)*(sqrt(r)-abs(s));
  }
  data_.x=8.+(tile>0.?k-6.:k);
 }
 P=X-eye;if(!stay)turnP(P);gl_Position=PV*vec4(P,1.);
}`;
const FS=`in vec4 card;flat in vec2 whose;flat in float tile;in vec3 P,X;in vec2 uv;in float pocket;flat in vec4 data_;
out vec4 o;uniform sampler2D shade;uniform sampler2DArray prints;
uniform mat4 LPV;uniform vec3 LE;uniform vec4 st;
const vec3 SL=vec3(-.5503,.5503,.6289);
float open(vec3 w,vec3 n){
 vec4 s=LPV*vec4(w+n*(.6+max(0.,-w.z-300.)*.003)-LE,1.);
 vec3 q=s.xyz/s.w*.5+.5;
 if(s.w<=0.||any(greaterThan(abs(q.xy-.5),vec2(.499))))return 1.;
 float k=0.;for(int i=0;i<4;i++)k+=step(q.z-.0002,textureLod(shade,q.xy+(vec2(float(i&1),float(i>>1))-.5)*.0004,0.).r);
 return k*.25;
}
// The order reverses at the two limits, so there is no wrap jump.
float turnBack(float k){return abs(mod(k+3.,12.)-6.);}
float seat(float k){const int views[7]=int[7](${SHOTS.join(',')});return float(views[int(turnBack(k)+.5)]);}
// Printed large, the room's framed flower would be an eye: the frame hangs empty. f: a point of the picture, seen from seat k
vec2 noEye(vec2 f,float k){vec2 e=f-vec2(.543,.687)+turnBack(k)*vec2(.0155,.0029);if(abs(e.x)<.029&&abs(e.y)<.06)f.x-=e.x+.029;return f;}
// Ink on paper. The lamp in it gives no light: a few lit ones on dark hills are a village at night
vec3 ink(vec3 pic){float l=dot(pic,vec3(.3,.6,.1));return mix(vec3(l),pic,.80)/max(1.,l/.46);}
void main(){
 vec3 n=facet(P);
 bool leaf=data_.x>=8.;float K=mod(data_.x,8.);
 vec2 p=leaf?uv*vec2(2.7,3.2):uv;
 // As a bank turns over, the striped underside comes into view along the lip.
 float reveal=leaf?0.:data_.y*(1.-smoothstep(.18,1.9,p.y));
 float edge=leaf?min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)):abs(p.y);
 float x=p.x+.22+.04*sin(p.y*3.1);
 float sx=fwidth(x),stripe=mix(strp(x,sx),.45,.8*mode.z*smoothstep(24.,100.,sx*mode.y)),pin=band(x,.477,.51,sx); // among loose pages the far stripes step back: all equally strong, the small sheets fought with each other
 float hem=1.-smoothstep(.015,.045+fwidth(edge),edge);
 float binding=band(p.y*.33,.06,.085,fwidth(p.y)*.33);
 vec3 ground=K<.5?OX:K<1.5?CU*.88:K<2.5?CR:K<3.5?TE*.74:K<4.5?GO*.75:BK;
 if(!leaf&&K>=4.)ground=mix(OX,CU*.59,.5+.5*cos(p.x*.51+p.y*.16));
 vec3 c=mix(ground,K==1.?OX:BK*1.3,stripe*.87);
 c=mix(c,CU*.75,.48*pin+.32*binding);
 c=mix(c,mix(CU*.81,OX,stripe),reveal*.76);
 float ao=.26+.74*clamp(pocket,0.,1.),film_=data_.z;                 // on a sliver it is read from beside the sheet, far below 0 or above 1
 if(leaf&&data_.z>0.){
  // A room can run over a bent leaf or be cropped by a narrow folded one.
  vec2 film=uv,wide=vec2(0.);float one=0.,row=0.;
  if(tile>0.){
   // Four adjacent strips span one room. Each side of a seam has its own eye.
   float col=mod(floor(tile)-100.,48.)-21.;
   row=floor((tile-100.)/48.);
   vec2 strip=vec2((mod(col+2.,4.)+uv.x)*.25,(mod(row,2.)+uv.y)*.5);
   film=mix(strip,uv,2.*fract(tile));
   // From outside the wall is a single picture of our room. The small ones go out first, from the ends of the wall toward the place that was ours.
   // paper.y, z: column and course of its middle; w: columns to its width
   wide=(vec2(col+.5*mod(row,2.)+uv.x,(row+uv.y)*1.6)-vec2(paper.y,paper.z*1.6))/max(paper.w,1.);
   wide=vec2(wide.x*cos(from.w)-wide.y*sin(from.w),(wide.x*sin(from.w)+wide.y*cos(from.w))*1.6)+vec2(.5);
   if(paper.x>0.&&fract(tile)==0.){
    float due=.95*(1.-clamp(length(vec2(col,1.6*(row-2.)))/22.,0.,1.))+.12*h1(vec2(col,row));
    float gone=smoothstep(due,due+.12,paper.x);film_*=1.-gone;if(K==1.)c*=1.-.6*gone;
    one=.85*smoothstep(due+.12,due+.24,paper.x)*smoothstep(.36,.46,wide.y)*(1.-smoothstep(.88,.98,wide.y))*smoothstep(0.,.05,wide.x)*(1.-smoothstep(.95,1.,wide.x));
   }
  }
  vec2 wx=dFdx(wide),wy=dFdy(wide),ux=dFdx(film),uy=dFdy(film);
  if(tile>0.&&paper.x>0.){                                   // the small one is out before the large one comes: each place looks up only one. Elsewhere the plain lookup, it is cheaper
   if(film_>0.)c=mix(c,textureGrad(prints,vec3(film,seat(data_.y)),ux,uy).rgb*1.65,film_*(1.-hem));
   if(one>0.){c=mix(c,ink(textureGrad(prints,vec3(noEye(wide,row),seat(row)),wx,wy).rgb*vec3(1.22,1.35,1.56)),one*(1.-hem));}
  }else c=mix(c,texture(prints,vec3(film,seat(data_.y))).rgb*1.65,film_*(1.-hem));
  c=mix(c,inked(c,tile>0.||data_.z<.7?.27:.42),mode.w*min(1.,film_*1.5)*(1.-one));film_=film_*(1.-.65*mode.w)+2.*one;
 }
 // The land is the room's own paper, and the room is still printed on it: one picture over all the ridges, somewhat askew, whole from one point only, each ridge
 // seeing its part from another seat. It comes and goes strip by strip, the nearest first. A bank that turns toward us loses it. The lower edge, where our own legs
 // are, is left out. On the two tall sheets we fall between it is so many folds wide, and there is one below the other.
 float room=0.;bool tall=paper.y>0.&&tile<0.&&tile>-1.5;vec3 d_=X-from.xyz;
 vec2 f=tall?vec2(uv.x+14.,-uv.y*1.24)/max(paper.y,1.)+vec2(0.,.54):vec2((atan(d_.x,-d_.z)-paper.z)*1.0186,.22+1.02*d_.y/max(length(d_.xz),1.));
 if(!tall)f=vec2(f.x*cos(from.w)-f.y*sin(from.w),f.x*sin(from.w)+f.y*cos(from.w))/vec2(1.6,1.)+vec2(.5,.60);
 vec2 fx=dFdx(f),fy=dFdy(f);
 // the tall sheets rush past at a slant: read as if seen straight on, their picture looks the same and costs less
 if(tall){float m=max(length(fx*vec2(1.6,1.)),length(fy*vec2(1.6,1.)));fx=vec2(m*.625,0.);fy=vec2(0.,m);}
 if(!leaf&&paper.x>0.&&(tall||paper.w>0.)){
  vec2 k=vec2(floor(f.x),tall?floor(f.y/.60):0.);f-=k*vec2(1.,.60);if(tall)f.y+=.37;
  float s_=tall?k.x-k.y:-tile,lid=tall?.88:paper.w;
  float due=.78*clamp(log2(length(P)/45.)/5.2,0.,1.)+.20*h1(vec2(floor(uv.x*3.),7.-k.y));
  room=.8*smoothstep(due,due+.10,paper.x)*smoothstep(.36,.46,f.y)*(1.-smoothstep(lid,lid+.1,f.y))*(1.-.75*data_.y)
   *(tall?step(k.y,-.5):k.x==0.?smoothstep(0.,.05,f.x)*(1.-smoothstep(.95,1.,f.x)):0.);
  if(room>0.){                                                // most of the land has none of it, and looking the picture up is what costs
   f=noEye(f,s_);vec3 pic=textureGrad(prints,vec3(f.x,clamp(f.y,0.,1.),seat(s_)),fx,fy).rgb*vec3(.86,.95,1.1);
   c=mix(c,ink(pic*(tall?.55+1.1*pic.g:1.42)),room);if(tall)room*=.4;
  }
 }
 if(card.z>0.){
  // Most loose cards carry the room, each from its neighbour's side. It is ink: a lit lamp on every one would be a town at night. The cut edges show only while they are wide enough to see
  vec2 e=min(card.xy,1.-card.xy);float ce=card.w>4.5?e.y*.6:min(e.x*.8,e.y),we=fwidth(ce),ch=(1.-smoothstep(.012,.03+we,ce))*(1.-smoothstep(.04,.16,we)),fk=step(.24,whose.y)*card.z;
  vec3 pic=texture(prints,vec3(card.xy,seat(whose.x))).rgb*vec3(1.05,1.2,1.35);float l=dot(pic,vec3(.3,.6,.1));
  c=mix(c,mix(vec3(l),pic,.70)/max(1.,l/.27),fk*(1.-ch)*(card.w>4.5?.6:.9));hem=max(hem*(1.-card.z),ch*card.z);
 }
 c=mix(c,CU*.68,hem*(tile>0.?.12:.49));
 if(data_.w<.5)c=mix(CR,CU*.65,.35+.4*hem)*(1.-.45*card.z);
 float rimK=pow(1.-clamp(dot(n,normalize(-P)),0.,1.),3.);
 vec3 L=(lit(c,n,P,ao)-rim.rgb*rim.w*rimK*ao*.80+c*(st.z+.26*film_+.16*room)*ao)*st.y;
 if(st.x>0.){
  vec3 al=mix(c*1.15,vec3(dot(c,vec3(.7,.35,.12)))*vec3(1.1,.95,.80),.55);
  float d=max(0.,dot(n,SL)),w=d>0.?open(X,n):0.;
  L+=al*vec3(1.05,.93,.74)*(.12+2.1*ink(d)*w)*ao*st.x;
 }
 o=vec4(fogged(L,P),1.);
}`;
let P=null;const I4=m4();I4[0]=I4[5]=I4[10]=I4[15]=1;
const init=()=>{P=prog('stock',VS,FS);NIL=null;FORM=[]};
// ----- building. A list per level of detail, and one for sheets: {o:[close, near, middle, far], s:sheets}
const list=()=>({o:[[],[],[],[]],s:[],n:0});
// p: centre; X: a pitch across; U: half its height; Z: its depth; d: how far off the camera comes
const put=(L,p,X,U,Z,kind,seed,d,print=0,lod=-1)=>{const w=len(X)/Math.max(d,1e-3);L.o[lod>=0?lod:w>.5?0:w>.11?1:w>.034?2:3].push([...p,kind,...X,0,...U,seed,...Z,print])};
const sheet=(L,p,X,Y,Z,kind,sw,dark=0,z0=0)=>L.s.push([...p,kind+8,...X,sw,...Y,dark,...Z,z0]);
// The same along z from a to b, in pieces: a place that is turned bends between corners only. cut(z): how long the piece that starts at z may be. The stripes run on
const run=(L,[x,y],a,b,w,h,kind,sw,cut)=>{for(let z=a;z>b;){const e=z-cut(z)<b+4?b:z-cut(z),m=(z+e)/2;sheet(L,[x,y,m],[w,0,0],[0,h,0],[0,0,(z-e)/2],kind,sw);L.s[L.s.length-1][15]=m-(a+b)/2;z=e}};
// A pleated sheet follows one whole contour. Consecutive spans share both endpoints,
// their depth axes, phase and height. A null sample cuts a real gap for the camera.
// Instance layout: two upper endpoints, two horizontal normals, two lengths and pitch.
const rank=(L,i0,i1,p,m,at,kinds=[0,1],{slide=0,not=-1,firm=-1e9}={})=>{
 let a=null;
 const spans=[],q=L.n++*GOLD%1,last=L.o.length-1;let lod=last;
 for(let i=i0;i<=i1;i++){
  const b=at(i);
  if(b){
   b.h=(typeof m==='function'?m(b):m)*RAT*p;
   if(a){
    const d=Math.min(a.d,b.d),k=kinds[0]+16+(kinds[1]===1?4:0);
    // Share one tessellation along the whole piece to avoid cracks.
    lod=Math.min(lod,p/d>.28?0:p/d>.095?1:p/d>.038?2:3);
    spans.push([a.o[0],a.top,a.o[2],k,b.o[0],b.top,b.o[2],i-1,
       a.Z[0],a.Z[2],b.Z[0],b.Z[2],a.h,b.h,p,slide]);
   }
  }
  a=b;
 }
 for(const s of spans)s.r=L.n;
 // which form each fold may take. Where a piece ends half a fold is left over: that stays as it is, and so do the first ones (firm)
 const has=new Set(spans.map(s=>s[7]));
 for(const s of spans){const c=(s[7]+(s[7]&1))/2;if(2*c<=firm||!has.has(2*c-1)||!has.has(2*c))continue;const[f,x,n]=ORDER(c,q);if(COPIES[f]&&f!==not)s[3]+=32*(f+8*x+(n>8?128:0))}
 L.o[lod].push(...spans);
};
// Marks those that stay where they are when the place is turned: test(x, z of their middle, how wide a fold is)
const stay=(D,test)=>{for(const d of D.o)for(let i=0;i<d.length;i+=16)if(d[i+3]%32>=16&&test((d[i]+d[i+4])/2,(d[i+2]+d[i+6])/2,d[i+14]))d[i+3]+=8;for(let i=0;i<D.s.length;i+=16)if(test(D.s[i],D.s[i+2],D.s[i+7]))D.s[i+3]+=4};
const near2=(a,b)=>a[0]*a[0]+a[1]*a[1]+a[2]*a[2]-b[0]*b[0]-b[1]*b[1]-b[2]*b[2];
const pack=L=>{const o=L.o.map(x=>flat16(x.sort(near2)));return{o,s:flat16(L.s.sort(near2)),r:L.o.map(x=>Uint16Array.from(x,s=>s.r||0))}};
const crowd=(d,l)=>d.length?crowdOf(one(Math.min(4,l)),d):null,some=x=>x.filter(y=>y);
// coarse: how many levels of detail to leave out, for when all of it is far off. m: the sheets as they are in a sighting, k: the same for whenever something is loose
const gpu=(D,coarse=0)=>({m:some(D.o.map((d,i)=>crowd(d,Math.min(3,i+coarse)))),k:WITH.one?field({...D,s:[]}):null,s:D.s.length?crowdOf(cubeS(),D.s):null});
// ----- land that lies all round the camera's way. Every frame only what is in the picture is drawn, and no finer than it has to be from where we are.
// A run of folds shares one level of detail, the one its nearest fold needs, or there would be cracks between them.
// a: the sheets one after the other; c: middle, reach, and half its size; r: the run it is part of; l: the finest it ever needs to be; n: how many sheets can come loose from it, w: and from when on
// due: which of the first 12 hundredths of the way that is, 0..1. No two come off in the same frame, but the ribbons of one stretch do. In 256ths, so that it fits behind the point of the kind
const due=(s,f)=>{const o=s[7]-2*Math.floor(s[7]/2),j=.5*(s[7]+o),k=o?4:0,v=f==5?(j-Math.floor(s[3]/256)%16)*GOLD+s[14]*.37:j*GOLD+s[k]*.013+s[k+2]*.017;return Math.floor((v-Math.floor(v))*255)/256};
const field=(D,least=0)=>{const L=[];D.o.forEach((d,l)=>{for(let i=0;i<d.length;i+=16){const f=Math.floor(d[i+3]/32)%8,n=COPIES[f],s=d.subarray(i,i+16),leaf=s[3]%32<16,p=leaf?0:s[14],h=leaf?0:Math.max(s[12],s[13]),
   m=leaf?[s[0],s[1],s[2]]:[(s[0]+s[4])/2,(s[1]+s[5]-h)/2,(s[2]+s[6])/2],w=leaf?Math.hypot(s[4],s[5],s[6])+Math.hypot(s[8],s[9],s[10])+Math.hypot(s[12],s[13],s[14]):(Math.hypot(s[0]-s[4],s[1]-s[5],s[2]-s[6])+h)/2;L.push({s,m,w,R:w+p*(f==4?11:4),r:D.r[l][i/16],l:Math.max(l,least),n,t:n?due(s,f):0,f:s[3]%32>=24})}});
 const b=[],P=[],cut=L=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const x of L)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],x.m[k]-x.R);hi[k]=Math.max(hi[k],x.m[k]+x.R)}
  if(L.length<=160){b.push({lo,hi,f:L[0].f,i:P.length,j:P.length+L.length});P.push(...L);return}const a=hi[0]-lo[0]>hi[2]-lo[2]?0:2;L.sort((x,y)=>x.m[a]-y.m[a]);const h=L.length>>1;cut(L.slice(0,h));cut(L.slice(h))};for(const f of[false,true]){const M=L.filter(x=>x.f==f);if(M.length)cut(M)}
 const g={b,a:new Float32Array(P.length*16),c:new Float32Array(P.length*5),r:new Uint16Array(P.length),l:new Uint8Array(P.length),n:new Uint8Array(P.length),w:new Float32Array(P.length),at:gl.createBuffer(),s:D.s.length?crowdOf(cubeS(),D.s):null};
 P.forEach((x,i)=>{g.a.set(x.s,i*16);g.a[i*16+3]+=x.t;g.w[i]=.12*x.t;g.c.set([...x.m,x.R,x.w],i*5);g.r[i]=x.r;g.l[i]=x.l;g.n[i]=x.n});return g};
// how finely a fold p wide is made that is d away. K: how large things are drawn, 1: 1080 points high
// 0..5; what is behind the point: how far it is on its way to the next level. FEW: from which size on (width by distance) one level coarser will do
const FEW=[.28,.095,.038,.016,.0055],fine=(p,d,K)=>{const q=d>0?p*K/d:9;let l=0;while(l<5&&q<=FEW[l])l++;if(l>4)return 5;const x=(q/FEW[l]-1)/.6;return x>=1?l:l+.996*(1-x*x*(3-2*x))};
// two lists as one
const both=(A,B)=>({o:A.o.map((x,l)=>{const y=new Float32Array(x.length+B.o[l].length);y.set(x);y.set(B.o[l],x.length);return y}),r:A.r.map((x,l)=>Uint16Array.from([...x,...Array.from(B.r[l],q=>q+1000)])),s:new Float32Array([...A.s,...B.s])});
let FORM=[],OUT=new Float32Array(1<<16),IDX,SEQ,OWN,CARD,FAR,LEV=new Float32Array(1<<10);const NUM=new Int32Array(257),TURN=[6,7,0,8,1,9,2,10,3,11,4,5];
const form=l=>FORM[l]=FORM[l]||(()=>{const S=one(l),v=gl.createVertexArray();gl.bindVertexArray(v);[S.p,S.n].forEach((d,k)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,0,0)});
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(S.ix),gl.STATIC_DRAW);for(let k=2;k<6;k++){gl.enableVertexAttribArray(k);gl.vertexAttribDivisor(k,1)}return{v,n:S.ix.length}})();
// cut: how far the crests have come loose. firm: this list stands in for the fixed one of a sighting. The nearer that is, the more every sheet is made just as there (still), so that nothing shifts when they change over.
// All of it is asked for thousands of sheets a picture: plain numbers, no small arrays
const pick=(g,off,cut,firm)=>{const{a,c,r,l,n,w}=g,still=1-ss(.12,.55,frame.mode[2]),turned=bent(),K=cl(frame.mode[1]/1080,.15,1.3),ex=E[0]-(off?off[0]:0),ey=E[1]-(off?off[1]:0),ez=E[2]-(off?off[2]:0),Q=PLANES();
 if(!IDX||IDX.length<l.length){const z=l.length;IDX=new Int32Array(z);SEQ=new Int32Array(z);OWN=new Float32Array(z);CARD=new Float32Array(z);FAR=new Uint8Array(z)}LEV.fill(9);NUM.fill(0);let m=0;
 for(const x of inView(g.b,off,turned,Q))for(let i=x.i;i<x.j;i++){const k=i*5,w_=c[k+4];let X=c[k]-ex,Y=c[k+1]-ey,Z=c[k+2]-ez,R=c[k+3];const p=R>w_?a[i*16+14]:0;if(turned&&!x.f){goes(X,Y,Z);X=TO[0];Y=TO[1];Z=TO[2];R*=1.3}
  // o: how far outside the picture it is. Just outside it is not drawn, but its run still heeds it, the less the further out it is: or all of the run would change at once as its nearest fold leaves
  const t=r[i],D=Math.sqrt(X*X+Y*Y+Z*Z);let q=0,o=0;for(;q<4;q++){const s=Q[q],v=-(s[0]*X+s[1]*Y+s[2]*Z)-R;if(v>o){o=v;if(!t||v>BESIDE*D)break}}if(q<4)continue;
  if(t>=LEV.length){const x=LEV;LEV=new Float32Array(2*t).fill(9);LEV.set(x)}
  const f=(p?fine(p,D-w_-2*p,K):0)+(o?5*o/(BESIDE*D):0);if(f<LEV[t])LEV[t]=f;if(o)continue;NUM[(FAR[m]=cl(6*Math.log2(X*X+(turned?Y*Y:0)+Z*Z+1e-3)+60,0,255)|0)+1]++;OWN[m]=Math.max(l[i],f);IDX[m++]=i}
 // how many of each level, first the sheets and then what is loose of them: that is a level coarser than it need be, but in the moment it comes off exactly like the sheet. What has not come off yet is left out
 for(let k=0;k<256;k++)NUM[k+1]+=NUM[k];
 const N=new Array(12).fill(0),to=new Array(12),at=new Array(12);for(let j=0;j<m;j++){SEQ[NUM[FAR[j]]++]=j;const i=IDX[j],k=cut>w[i]?n[i]:0,o=Math.min(5,OWN[j]+1);
  if(r[i])OWN[j]=Math.max(l[i],LEV[r[i]]);if(firm)OWN[j]+=(l[i]-OWN[j])*still;N[OWN[j]|0]++;CARD[j]=k?6+OWN[j]+(o-OWN[j])*ss(0,.05,cut-w[i]):0;if(k)N[CARD[j]|0]+=k}
 let all=0;for(let k=0;k<12;k++){to[k]=at[k]=all;all+=N[k]}if(OUT.length<all*16)OUT=new Float32Array(all*20);
 for(let q=0;q<m;q++){const j=SEQ[q],i=IDX[j],s=i*16,A=OWN[j],C=CARD[j];let d=to[A|0]++*16;for(let k=0;k<16;k++)OUT[d+k]=a[s+k];if(A>(A|0))OUT[d+7]+=Math.floor(256*(A-(A|0)))/256;
  if(C)for(let h=0;h<n[i];h++){d=to[C|0]++*16;for(let k=0;k<16;k++)OUT[d+k]=a[s+k];OUT[d+3]+=32*(1024+256*h);if(C>(C|0))OUT[d+7]+=Math.floor(256*(C-(C|0)))/256}}
 if(!all)return;gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,g.at);gl.bufferData(gl.ARRAY_BUFFER,OUT,gl.STREAM_DRAW,0,all*16);
 for(const k of TURN)if(N[k]){const f=form(k%6),e=Math.min(5,k%6+1);P.f('rows',ROWS[k%6]).v2('less',COLS[e],ROWS[e]);gl.bindVertexArray(f.v);gl.bindBuffer(gl.ARRAY_BUFFER,g.at);for(let i=0;i<4;i++)gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,64,at[k]*64+i*16);gl.drawElementsInstanced(gl.TRIANGLES,f.n,gl.UNSIGNED_SHORT,0,N[k])}};
// Where a point goes when the place is turned: the same as sheetTurn in 02_glsl. `bent` reads off how it is turned (false: it lies flat), `goes` then leaves the answer in TO
const TO=new Float64Array(3),B=new Float64Array(24);
const bent=()=>{const P=frame.foldP,l=frame.foldL,n=frame.foldN,e=frame.foldE;if(!P[3]&&!e[1])return false;for(let k=0;k<3;k++){B[k]=P[k];B[3+k]=l[k];B[6+k]=n[k]}
 B[9]=n[1]*l[2]-n[2]*l[1];B[10]=n[2]*l[0]-n[0]*l[2];B[11]=n[0]*l[1]-n[1]*l[0];B[12]=P[3];B[13]=l[3];B[14]=n[3];for(let k=0;k<4;k++)B[15+k]=e[k];for(let k=0;k<4;k++)B[19+k]=frame.foldT[k];return true};
const goes=(X,Y,Z)=>{const x=X-B[0],y=Y-B[1],z=Z-B[2],R=B[13],along=x*B[9]+y*B[10]+z*B[11];let h=x*B[6]+y*B[7]+z*B[8],s=x*B[3]+y*B[4]+z*B[5],T=B[12],g=1;TO[0]=X;TO[1]=Y;TO[2]=Z;
 if(B[19]){const y=B[19]*ss(0,80,s-B[20])*(h+B[21]*(1+30*ss(.6,1,B[19])*ss(B[22],B[22]+300,s)));h-=y;for(let i=0;i<3;i++)TO[i]-=B[6+i]*y}
 if(s<0&&B[16]){s=-s;g=-1;T=B[16]}s-=B[15];T=cl(T*Math.max(0,1+B[17]*along),0,B[18]);if(s<=0||T<=0)return;
 const a=Math.min(s/R,T),m=Math.max(0,s-T*R),q=.5*B[14]*m,b=a+2*q,C=Math.cos(b),S=Math.sin(b),k=1-q*q/6+q**4/120,u=g*(R*Math.sin(a)+m*k*Math.cos(a+q)-h*S-s),v=R*(1-Math.cos(a))+m*k*Math.sin(a+q)+h*C-h;
 for(let i=0;i<3;i++)TO[i]+=B[3+i]*u+B[6+i]*v};
// the four sides of the picture, pointing inwards. BESIDE: how far beyond them what is there still counts, by how far off it is
const BESIDE=.15,PLANES=()=>{const Q=[];for(const[v,s]of[[AX.r,TN*ASP],[AX.u,TN]])for(const g of[-1,1])Q.push(nrm([0,1,2].map(k=>g*v[k]-AX.b[k]*s)));return Q};
// is any of this block in the picture or close beside it? In the coordinates of the place we are in. If so, how near it comes to us, if not -1. In a place that is turned: balls round where the parts of it have gone
const seen=({lo,hi,f},off,turned,Q)=>{turned=turned&&!f;const hx=(hi[0]-lo[0])/2,hy=(hi[1]-lo[1])/2,hz=(hi[2]-lo[2])/2,x=(lo[0]+hi[0])/2-E[0]+(off?off[0]:0),y=(lo[1]+hi[1])/2-E[1]+(off?off[1]:0),z=(lo[2]+hi[2])/2-E[2]+(off?off[2]:0);
 if(!turned){const o=-BESIDE*(Math.hypot(x,y,z)+Math.hypot(hx,hy,hz));for(const n of Q)if(n[0]*x+n[1]*y+n[2]*z+Math.abs(n[0])*hx+Math.abs(n[1])*hy+Math.abs(n[2])*hz<o)return -1;return Math.hypot(Math.max(0,Math.abs(x)-hx),Math.max(0,Math.abs(y)-hy),Math.max(0,Math.abs(z)-hz))}
 const m=Math.max(hx,hy,hz)/2.5,a=Math.max(1,Math.ceil(hx/m)),b=Math.max(1,Math.ceil(hy/m)),c=Math.max(1,Math.ceil(hz/m)),r=1.3*Math.hypot(hx/a,hy/b,hz/c);let near=1e9,out=15;
 for(let i=0;i<a;i++)for(let j=0;j<b;j++)for(let k=0;k<c;k++){goes(x+hx*((2*i+1)/a-1),y+hy*((2*j+1)/b-1),z+hz*((2*k+1)/c-1));const X=TO[0],Y=TO[1],Z=TO[2],D=Math.sqrt(X*X+Y*Y+Z*Z),o=-r-BESIDE*(D+r);near=Math.min(near,D);
  for(let e=0;e<4;e++){const n=Q[e];if(n[0]*X+n[1]*Y+n[2]*Z>=o)out&=~(1<<e)}}
 return out?-1:Math.max(0,near-r)};
// the blocks that are in the picture, the nearest first
const inView=(L,off,turned,Q)=>{const R=[];for(const x of L){x.d=seen(x,off,turned,Q);if(x.d>=0)R.push(x)}return R.sort((a,b)=>a.d-b.d)};
// Sheets that are placed anew every frame. put(p camera-relative, X, U, Z, kind, seed)
const live=(max,L=0)=>{const S=one(L),m=mesh({attrs:[{data:new Float32Array(S.p),size:3},{data:new Float32Array(S.n),size:3}],idx:new Uint16Array(S.ix),inst:{vecs:4,max}});m.put=(p,X,U,Z,kind,seed,bend=0,print=0)=>{if(m.n>=max)return;const d=m.data,k=m.n++*16;for(let i=0;i<3;i++){d[k+i]=p[i];d[k+4+i]=X[i];d[k+8+i]=U[i];d[k+12+i]=Z[i]}d[k+3]=kind;d[k+7]=bend;d[k+11]=seed;d[k+15]=print};return m};
const NOL=[0,1,0,0];let NIL=null;
// The delay is spatial. A distant ridge starts yielding before we reach the near one.
// All phases use the same song map as the camera, including on a backwards seek.
const use=(e,beats,{st=NOL,turn=0,l=null,M=I4,off=[0,0,0],room=0,cut=0,deep=0,thin=0}={})=>{
 NIL=NIL||tex2D(1,1,gl.R8,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([255]));
 return P.use().v3('eye',e).v3('off',off).v4('mv',click(beats,.65),turn,CALM?.46:1,room)
 .m4('M',M).v4('cut',cut,deep,thin,WITH.one?LEAF.slim(B_):0).v4('st',...st).tex('prints',prints).tex('shade',l?l.l:NIL).m4('LPV',l?l.lm:I4).v3('LE',l?l.le:[0,0,0]);
};
const draw=(g,e,beats,how)=>{use(e,beats,how);const c=how&&how.cut||0,off=how&&how.off;if(g.b)pick(g,off,c);else if(c>0&&g.k)pick(g.k,off,c,true);else for(const x of g.m)x.draw();if(g.s)g.s.draw()};
// what the lightning can reach: one depth picture of the things in g, taken once from le, where it stands, toward `to`. Kept in g
function reach(g,le,to,tn,n,f){const S=2560,DP=prog('stock depth',VS,`in vec3 P;out vec4 o;void main(){o=vec4(1.);}`),fb=gl.createFramebuffer(),prev=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT);g.l=tex2D(S,S,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,{filter:gl.NEAREST});
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,g.l,0);gl.drawBuffers([gl.NONE]);gl.viewport(0,0,S,S);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.CULL_FACE);
 g.le=le;mPV(frame.PV,qLook(nrm(sub(to,le)),[0,1,0]),tn,1,n,f);g.lm=frame.PV.slice();frame.push();DP.use().v3('eye',le).m4('M',I4).v3('off',[0,0,0]).v4('mv',0,0,0,0);for(const x of g.m)x.draw();if(g.s)g.s.draw();
 gl.bindFramebuffer(gl.FRAMEBUFFER,prev);gl.viewport(...vp);gl.deleteFramebuffer(fb);gl.deleteProgram(DP.p)}
return{RAT,one,live,init,list,put,sheet,run,rank,pack,stay,both,gpu,field,use,draw,reach,count:D=>D.o.map(x=>x.length/16).concat(D.s.length/16)}})();
