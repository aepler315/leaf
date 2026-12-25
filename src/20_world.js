// ---------- song time
// Two clocks. barOf/tOf: where the film is, in its own bars 0-130, however the song stretches them. Q4: beats of the song passed at a film bar;
// everything that ratchets counts those. Without a song, and for the song the film was made on, bars are bars and Q4(b) is b*4.
const BPM=127,PH=.05,BEAT=60/BPM,BAR=4*BEAT;                  // the film's own grid: BAR is a film bar at normal pace
let MAP=null,SONG=222.07,END=246,barOf,tOf,Q4,barAtQ,LOUD,HUSH; // LOUD(t) 0-1 slow loudness (.5 when unknown), HUSH(t) 0-1 near silence
const filmT=t=>MAP?PH+barOf(t)*BAR:t;                         // the same moment on the film's own clock, in seconds at normal pace
const gridClock=()=>{MAP=null;SONG=222.07;END=246;barOf=t=>(t-PH)/BAR;tOf=b=>PH+b*BAR;Q4=b=>b*4;barAtQ=q=>q/4;LOUD=()=>.5;HUSH=()=>0};gridClock();
const speedAt=b=>MAP?.1*BAR/(tOf(b+.05)-tOf(b-.05)):1;         // how fast the film runs here: 1 is normal
// lights lean a fifth up or down with the song's loudness, slowly
const LEVEL=t=>1+.4*(LOUD(t)-.5);
// a rate written for the film's own grid, in clicks per beat, as clicks per beat of this song: halved or doubled until there are about as many
// in the stretch a..z as intended, and never more per second than the eye was meant to take
const gear=(a,z,r)=>{if(!MAP||!r)return r;const q=(Q4(z)-Q4(a))/(z-a),s=(tOf(z)-tOf(a))/(Q4(z)-Q4(a)),top=r>4?12:4.6;let g=r*Math.pow(2,Math.round(Math.log2(4/q)));while(g/s>top)g/=2;return g};
// beats of the film's own grid over the stretch a..z, geared the same way, for walking and swaying
const paced=(b,a,z)=>MAP?a*4+(Q4(b)-Q4(a))*gear(a,z,1):b*4;
// ratchet: x counts clicks; each click moves in the first w of its step and then rests
const click=(x,w=.6)=>{const f=Math.floor(x);return f+sss(0,w,x-f)};
// keyed curves. keys: [[x, v...], ...]. Monotone cubic, so nothing overshoots; `free` gives Catmull-Rom flow for paths
const curve=(keys,free=false)=>{const n=keys.length,D=keys[0].length-1,X=keys.map(k=>k[0]),T=keys.map(()=>new Float64Array(D));
 for(let c=0;c<D;c++){const s=[];for(let i=0;i<n-1;i++)s.push((keys[i+1][c+1]-keys[i][c+1])/(X[i+1]-X[i]));
  for(let i=0;i<n;i++){if(i==0)T[i][c]=free?s[0]||0:0;else if(i==n-1)T[i][c]=free?s[n-2]:0;else{const a=s[i-1],b=s[i],h0=X[i]-X[i-1],h1_=X[i+1]-X[i];
   if(free)T[i][c]=(a*h1_+b*h0)/(h0+h1_);else if(a*b<=0)T[i][c]=0;else{const w1=2*h1_+h0,w2=h1_+2*h0;T[i][c]=(w1+w2)/(w1/a+w2/b)}}}}
 const at=(x,c)=>{if(x<=X[0])return keys[0][c+1];if(x>=X[n-1])return keys[n-1][c+1];let i=0;while(x>X[i+1])i++;const h=X[i+1]-X[i],u=(x-X[i])/h,u2=u*u,u3=u2*u;
  return(2*u3-3*u2+1)*keys[i][c+1]+(u3-2*u2+u)*h*T[i][c]+(-2*u3+3*u2)*keys[i+1][c+1]+(u3-u2)*h*T[i+1][c]};
 return D==1?x=>at(x,0):x=>{const o=[];for(let c=0;c<D;c++)o.push(at(x,c));return o}};
// same, but the value travels in log space: equal times feel like equal multiplications of distance
const lcurve=keys=>{const f=curve(keys.map(k=>[k[0],...k.slice(1).map(Math.log)]));return keys[0].length==2?x=>Math.exp(f(x)):x=>f(x).map(Math.exp)};
// ---------- the plain of turning rollers ("iris" in the code: a round plaza of spindles about a dark hub) and its mirror image
const PLAIN_X=8400,IZ=1700;                   // the two hubs stand at x = -+PLAIN_X, z = IZ
const R0=1250,RP=620,RL=2000;                 // radius of the home ring, the hub and the rim
const PHI0=118*Math.PI/180;                   // where home is on the plain
const HA=[Math.cos(PHI0),Math.sin(PHI0),0],HB=[-Math.sin(PHI0),Math.cos(PHI0),0],HN=[0,0,1]; // home frame: a along the spindle, b across the rows, n out of the iris
const irisC=side=>[side*PLAIN_X,0,IZ];
const homeC=()=>add(irisC(-1),HA,R0);
const IRP=(r,d,z)=>{const c=irisC(-1),a=PHI0+d;return[c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r,c[2]+z]}; // polar point on the home iris: radius, angle from home, height
// home-frame coordinates (along the spindle, across rows, out) -> world
const HW=(x,y,z)=>{const c=homeC();return[c[0]+HA[0]*x+HB[0]*y+HN[0]*z,c[1]+HA[1]*x+HB[1]*y+HN[1]*z,c[2]+z]};
const HD=(x,y,z)=>[HA[0]*x+HB[0]*y,HA[1]*x+HB[1]*y,z];   // direction only
const POL=(A,r,x)=>HW(x,r*Math.sin(A),r*Math.cos(A));      // round a book's own axle: A=0 is out of the iris, + turns toward b
// rows of spindles: groups of 5 meshing rows, then an aisle for the figures
const PITCH=7.4,GROUPS=184,GP=TAU/GROUPS,ROWS=5,AISLE=-6.54,NP=40;
const rowPhi=(g,i)=>PHI0+g*GP+i*PITCH/R0;
const QJ=1.0024;                                           // books sit at R0*QJ^j along a spindle, growing outward
// page: 3.2 x 2, spine radius 1.1
const PW=3.2,PHh=2,RS=1.1;
// ---------- how the machine turns. steps(b): whole pages turned since the start, always resting on the beat
const RATES=[[0,0],[8,1],[12,1],[24,.5],[38,1],[39,2],[40,5],[44,2],[56,0],[94,1],[100,2],[112,1],[115.5,0]];   // [bar, pages per beat]
let CALM=false,SEG=[];                                       // SEG: [first beat, pages per beat, pages in it, pages before it]
const setRates=()=>{let base=0;SEG=RATES.map(([b,r],i)=>{const q=MAP?Math.round(Q4(b)):b*4,z=i+1<RATES.length?RATES[i+1][0]:b+1,q1=MAP?Math.round(Q4(z)):z*4;let g=gear(b,z,r);if(CALM||b<24)g=Math.min(1,g);const n=Math.max(0,Math.ceil((q1-q)*g-1e-9)),s=[q,g,n,base,Math.max(1,q1-q)];base+=n;return s})};
// calm: nothing flips more often than once a beat
const calmRates=on=>{CALM=on;setRates();if(typeof setTurns=='function'){setTurns();if(TBL)buildPath()}};setRates();
const steps=b=>{const q=Q4(b);let i=SEG.length-1;while(i>0&&q<SEG[i][0])i--;const[q0,r,n,base,len]=SEG[i],x=Math.max(0,q-q0)*r;if(!r)return base;if(r>4)return base+x*n/(len*r);
 const f=Math.floor(x);return f>=n?base+n:base+f+sss(0,.72*Math.min(1,len*r-f),x-f)};
// lay the film over a song (a map from 19_song), or null for the film's own grid. Costs one rebuild of the camera path, nothing on the GPU
function setSong(m){if(!m)gridClock();else{const f=mapFns(m);MAP=m;SONG=m.dur;END=m.END;barOf=f.barOf;tOf=f.tOf;Q4=f.q4;barAtQ=f.barAt;LOUD=f.loud;HUSH=f.hush}setRates();setTurns();if(TBL)buildPath()}
// ---------- lightning: how the Lady is seen. STRIKES: the film bars it falls on. In real seconds: one rise, no flicker, a slow fade, and never two within
// GAP seconds on any song (a strike that would come too soon does not happen). Calm: a slow swell instead, over the same moment
const STRIKES=[56,94,100,106],GAP=2.4;
const bolt=x=>CALM?ss(-.6,.6,x)*Math.pow(1-ss(.6,4,x),1.5):ss(0,.12,x)*Math.pow(1-ss(.12,2.3,x),1.7);
const strikeOn=b=>{let last=-99;for(const s of STRIKES){const q=tOf(s),ok=q-last>=GAP+(CALM?2.6:0);if(s==b)return ok;if(ok)last=q}return false};
const strike=t=>{let v=0;for(const s of STRIKES){const x=t-tOf(s);if(x>-1&&x<5&&strikeOn(s))v=Math.max(v,bolt(x))}return v};
// what a strike at bar b leaves behind: before it the place gives little away; afterwards the lights it woke stay on, lower
const struck=(t,b)=>{const x=t-tOf(b);return mix(.12,mix(1,.78,ss(.3,2.4,x)),CALM?ss(-.6,.6,x):ss(0,.12,x))};
// how light the sky is: the lightning, then what is left of the strike at bar at, gone between the bars o0 and o1
const skyLit=(t,b,at,o0,o1)=>Math.max(strike(t),.16*(struck(t,at)-.12)*(1-ss(o0,o1,b)));
// ---------- GLSL: stacked paper at any distance. s = coordinate across the sheets in world units, w = its pixel footprint.
// Line spacing stays between about 7 and 14 pixels by crossfading octaves, so there is always fine structure and never moire.
// returns x: sheet-edge line 0..1, y: tone of this sheet 0..1, z: tone of the bundle it belongs to
const SHEETS=`
vec3 sheets(float s,float w){float L=log2(max(w,1e-7)*7.),o=floor(L),f=smoothstep(.15,.85,L-o),p=exp2(o),a=s/p,b=a*.5;
 float la=band(a,.80,1.,w/p),lb=band(b,.88,1.,w/p*.5);float c=a*.0625,d=b*.0625;
 return vec3(mix(la,lb,f),mix(h1(vec2(floor(a),o)),h1(vec2(floor(b),o+1.)),f),mix(h1(vec2(floor(c),o+4.)),h1(vec2(floor(d),o+5.)),f));}
`;
