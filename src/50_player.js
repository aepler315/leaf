// ---------- the player: song, clock, controls, quality, recovery
{const $=i=>document.getElementById(i),cv=$('c'),audio=new Audio(),MANUAL=!!window.__manual;audio.preload='auto';
const touch=matchMedia('(pointer:coarse)').matches,LOW=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||touch&&(navigator.hardwareConcurrency||8)<=4;
let ready=false,lost=false,started=false,playing=false,hasSong=false,T=0,last=0,off=0,url=null,wait=null,veil=1,wakeL=null,idleT=0;
const say=m=>{$('msg').textContent=m||''};let noteT=0;const note=(m,ms=9000)=>{$('note').textContent=m||'';clearTimeout(noteT);if(m)noteT=setTimeout(()=>$('note').textContent='',ms)};
// ----- quality: resolution and samples follow what the machine can hold. Steps go down quickly, up slowly, and a step that failed is not retried for a while
const STEPS=LOW?[[1,2],[.85,2],[.7,2],[.6,0],[.5,0]]:[[1,4],[.85,4],[.72,4],[.6,2],[.5,2],[.42,0]];
const Q={i:LOW?1:0,auto:true,ema:0,slow:0,good:0,ban:[],hz:0,fast:1e9,gpu:0};
const DPR=()=>Math.min(devicePixelRatio||1,LOW?1.5:2);
const resize=()=>{let w=Math.max(16,Math.round(innerWidth*DPR())),h=Math.max(16,Math.round(innerHeight*DPR()));const cap=LOW?1.6e6:8.3e6,k=Math.sqrt(Math.min(1,cap/(w*h)));w=Math.round(w*k);h=Math.round(h*k);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h;if(ready&&!playing)draw()}};
// GPU time where the browser offers it, so a spare half-frame can be told from a full one behind vsync
const gt={ext:null,q:null,busy:false,begin(){if(!this.ext||this.busy)return false;this.q=this.q||gl.createQuery();gl.beginQuery(this.ext.TIME_ELAPSED_EXT,this.q);return true},end(on){if(on){gl.endQuery(this.ext.TIME_ELAPSED_EXT);this.busy=true}},
 poll(){if(!this.busy)return;if(gl.getQueryParameter(this.q,gl.QUERY_RESULT_AVAILABLE)){this.busy=false;if(!gl.getParameter(this.ext.GPU_DISJOINT_EXT)){const g=gl.getQueryParameter(this.q,gl.QUERY_RESULT)/1e6;Q.gpu=Q.gpu?Q.gpu+(g-Q.gpu)*.12:g}}}};
const step=d=>{const n=cl(Q.i+d,0,STEPS.length-1);if(n==Q.i)return;if(d>0)Q.ban[Q.i]=performance.now()+45000;Q.i=n;Q.slow=Q.good=0;Q.ema=0;Q.gpu=0};
const pace=dt=>{if(!Q.auto||dt>400)return;Q.fast=Math.min(Q.fast*1.0005,Math.max(6,dt));Q.ema=Q.ema?Q.ema+(dt-Q.ema)*.08:dt;const goal=Math.max(16.7,Q.fast);
 Q.slow=Q.ema>goal*1.22?Q.slow+1:Math.max(0,Q.slow-2);if(Q.slow>28)return step(1);
 const spare=gt.ext?Q.gpu>0&&Q.gpu<goal*.42:Q.ema<goal*1.05;Q.good=spare?Q.good+1:0;if(Q.i>0&&Q.good>(gt.ext?150:600)&&performance.now()>(Q.ban[Q.i-1]||0))step(-1)};
const draw=()=>{if(!ready||lost)return;const s=STEPS[Q.i],on=gt.begin();renderAt(T,cv.width,cv.height,s[0],s[1],veil);gt.end(on)};
// ----- clock: the song leads. Between its coarse reports the frame clock carries on, and after its last note too
const songLen=()=>hasSong&&isFinite(audio.duration)?audio.duration-off:0;
let heardT=-1,heardAt=0;const loop=now=>{requestAnimationFrame(loop);if(!ready||lost)return;const dt=now-last;last=now;gt.poll();if(!playing)return;pace(dt);T+=Math.min(.25,dt/1000);veil=Math.min(1,veil+dt/900);
 // a damaged file can stop dead without saying so: then the film goes on by itself
 if(audio.currentTime!=heardT){heardT=audio.currentTime;heardAt=now}
 if(hasSong&&!audio.paused&&audio.readyState>2&&now-heardAt<700){const e=audio.currentTime-off-T;T=Math.abs(e)>.12?audio.currentTime-off:T+e*.07}
 if(T>=END){T=END;pause();draw();uiT=-1;ui();ended();return}
 draw();ui()};
const mmss=t=>(t/60|0)+':'+String(Math.floor(t%60)).padStart(2,'0');let uiT=-1,drag=false;
const ui=()=>{const k=Math.floor(T*4);if(k==uiT)return;uiT=k;if(!drag)$('seek').value=T;$('clock').textContent=mmss(Math.max(0,T))+' / '+mmss(END)};
const wake=()=>{document.body.classList.remove('idle');if(started)$('bar').classList.remove('off');clearTimeout(idleT);idleT=setTimeout(()=>{if(playing&&!drag){document.body.classList.add('idle');$('bar').classList.add('off');if($('bar').contains(document.activeElement))document.activeElement.blur()}},2400)};
const ended=()=>{$('pp').textContent='Watch again';document.body.classList.remove('idle');$('bar').classList.remove('off');clearTimeout(idleT)};
const play=async()=>{if(!ready)return;if(T>=END-.05)return seek(0),veil=0,play();started=true;$('start').hidden=true;$('bar').hidden=false;$('pp').textContent='Pause';
 if(hasSong&&T<songLen()-.05){try{audio.currentTime=Math.max(0,T+off);await audio.play()}catch(e){if(e&&e.name=='NotAllowedError'){note('The browser held the sound back. Press Play.');$('pp').textContent='Play';wake();return}}}
 playing=true;last=heardAt=performance.now();wake();try{wakeL=await navigator.wakeLock?.request('screen')}catch(e){}};
const pause=()=>{playing=false;audio.pause();$('pp').textContent=T>=END-.05?'Watch again':'Play';wake();wakeL?.release?.().catch(()=>{});wakeL=null};
const seek=t=>{T=cl(t,0,END);uiT=-1;heardAt=performance.now();if(hasSong){if(T<songLen()-.05){audio.currentTime=Math.max(0,T+off);if(playing&&audio.paused)audio.play().catch(()=>{})}else audio.pause()}if(!playing)$('pp').textContent=T>=END-.05?'Watch again':started?'Play':'Pause';draw();ui()};
// ----- the file. It is read once, small and in mono, and listened to in a Worker so the page stays alive
const decode=async(file,SR)=>{const C=new OfflineAudioContext(1,1,SR),b=await C.decodeAudioData(await file.arrayBuffer()),n=b.numberOfChannels,x=b.getChannelData(0);if(n<2)return x;
 // full-scale left and right in opposite phase would cancel to nothing; then one side is enough
 const y=b.getChannelData(1);let sx=0,sm=0;for(let i=0;i<x.length;i+=16){sx+=x[i]*x[i]+y[i]*y[i];sm+=(x[i]+y[i])**2}if(sm<sx*.04)return x;for(let i=0;i<x.length;i++)x[i]=(x[i]+y[i])*.5;return x};
// the song the film was made on is recognised by its loudness over time, compared with a stored curve, so extra silence at the front does not matter
const align=v=>{const ref=new Uint8Array(ASSET.env),n=ref.length/3,hop=80,m=Math.floor(v.length/hop),a=new Float32Array(m),l=new Float32Array(m);if(Math.abs(v.length/16000-222)>12)return null;let lp=0,lq=0;
 for(let i=0;i<m;i++){let s=0,u=0;for(let k=0;k<hop;k+=2){const w=(v[i*hop+k]+v[i*hop+k+1])*.5;lp+=(w-lp)*.11;lq+=(lp-lq)*.11;s+=w*w;u+=lq*lq}a[i]=s;l[i]=u}
 const box=v=>{const o=new Float32Array(m);let s=0;for(let i=0;i<m;i++){s+=v[i];if(i>=8)s-=v[i-8];o[i]=Math.pow(Math.max(0,s),.25)}return o},A=box(a),B=box(l),ra=new Float32Array(n),rb=new Float32Array(n);for(let i=0;i<n;i++){ra[i]=ref[i*3]+ref[i*3+1]+ref[i*3+2];rb[i]=ref[i*3]}
 const cor=(r,v,g)=>{let sr=0,sv=0,rr=0,vv=0,rv=0,c=0;for(let i=0;i<n;i++){const j=i*8+7+g;if(j<0||j>=m)continue;const p=r[i],q=v[j];sr+=p;sv+=q;rr+=p*p;vv+=q*q;rv+=p*q;c++}const d=Math.sqrt((c*rr-sr*sr)*(c*vv-sv*sv));return d>0?(c*rv-sr*sv)/d:0};
 const at=g=>.5*cor(ra,A,g)+.5*cor(rb,B,g);let best=0,bv=-1;for(let g=-500;g<=500;g+=4){const v=at(g);if(v>bv){bv=v;best=g}}for(let g=best-4,c=best;g<=c+4;g++){const v=at(g);if(v>bv){bv=v;best=g}}return{lag:best/200,match:bv,zero:at(0)}};
const here=(x,SR)=>{const e=songEngine();return e.makeMap(e.analyzeSong(x,SR))};
const listen=(x,SR)=>new Promise(done=>{let w=null,u='',over=false;const end=m=>{if(over)return;over=true;w?.terminate();URL.revokeObjectURL(u);done(m)},plan=()=>{if(over)return;setTimeout(()=>{if(over)return;let m=null;try{m=here(x,SR)}catch(e){console.error(e)}end(m)},30)};
 try{u=URL.createObjectURL(new Blob([`const E=(${songEngine})();onmessage=e=>{const[x,r]=e.data;postMessage(E.makeMap(E.analyzeSong(x,r)))}`],{type:'text/javascript'}));w=new Worker(u);API.worker=true;w.onmessage=e=>end(e.data);w.onerror=e=>{e.preventDefault?.();API.worker=false;plan()};w.postMessage([x,SR])}catch(e){API.worker=false;plan()}});
const lay=m=>{setSong(m);API.map=m;$('seek').max=END;uiT=-1};let job=0;
const load=async file=>{if(!file)return;if(!ready){wait=file;say('Preparing the room…');return}const me=++job,tell=m=>{say(m);if(started)note(m,1e8)},old=()=>me!=job;
 if(playing)pause();hasSong=false;audio.removeAttribute('src');if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(file);off=0;$('pp').textContent='Play';tell('Opening the song…');
 const ok=await new Promise(r=>{const f=v=>{audio.onloadedmetadata=audio.onerror=null;r(v)};audio.onloadedmetadata=()=>f(true);audio.onerror=()=>f(false);audio.src=url;audio.load()});if(old())return;
 if(!ok){audio.removeAttribute('src');tell('That file would not play here. Try an MP3, FLAC, WAV or M4A copy.');return}
 let x=null,info=null,m=null;const SR=audio.duration>1800?8000:16000;tell('Listening to the song…');await new Promise(r=>setTimeout(r,30));try{x=await decode(file,SR);if(old())return;info=SR>8000?align(x):null}catch(e){}if(old())return;API.match=info;
 if(info&&info.match>.6){if(Math.abs(info.lag)>.03&&info.match-info.zero>.02)off=info.lag}
 else{tell('Finding its beat and its big moments…');if(x)m=await listen(x,SR);if(old())return;const d=isFinite(audio.duration)?audio.duration:x?x.length/SR:240;if(!m)m=makeMap(blankSong(d))}
 tell('Setting the film to it…');await new Promise(r=>setTimeout(r,30));if(old())return;lay(m);hasSong=true;tell('');T=0;veil=1;await play();if(!playing)draw()};
const silent=()=>{if(!ready){wait=1;return}job++;hasSong=false;audio.removeAttribute('src');lay(null);T=0;say('');play()};
// ----- controls
$('file').addEventListener('change',e=>load(e.target.files[0]));$('mute').addEventListener('click',silent);$('pp').addEventListener('click',()=>playing?pause():play());
$('seek').addEventListener('input',e=>{drag=true;seek(+e.target.value)});$('seek').addEventListener('change',()=>{drag=false;wake()});
const full=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>note('Full screen is not available here.'));$('fs').addEventListener('click',full);
document.addEventListener('fullscreenchange',()=>{$('fs').textContent=document.fullscreenElement?'Exit full screen':'Full screen'});
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();load(e.dataTransfer.files[0])});
addEventListener('keydown',e=>{if(!started||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,btn=e.target.tagName=='BUTTON';if(k==' '&&!btn){e.preventDefault();playing?pause():play()}else if(k=='ArrowRight'||k=='ArrowLeft'){e.preventDefault();seek(T+(k=='ArrowRight'?5:-5));wake()}else if(k=='f'||k=='F')full();else if(k=='Home'||k=='End'){e.preventDefault();seek(k=='Home'?0:END);wake()}});
for(const n of['pointermove','pointerdown'])addEventListener(n,wake);cv.addEventListener('dblclick',full);addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{last=heardAt=performance.now();Q.ema=0;Q.slow=0});
const setCalm=v=>{calmRates(v);$('calm').checked=v;if(!playing)draw()};$('calm').addEventListener('change',e=>setCalm(e.target.checked));
// ----- GPU
const fail=m=>{say(m);if(started)note(m,1e8)};
const context=()=>{gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,preserveDrawingBuffer:MANUAL,powerPreference:'high-performance'});return!!gl};
const build=()=>{gt.ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');gt.q=null;gt.busy=false;buildGPU(LOW);ready=true;lost=false};
let lostT=0;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;API.losses++;lostT=setTimeout(()=>{if(lost)fail('The graphics driver stopped responding. Reload the page to carry on.')},6000)});
cv.addEventListener('webglcontextrestored',()=>{clearTimeout(lostT);try{build();note('');last=performance.now();draw()}catch(e){console.error(e);fail('The graphics driver came back, but the film could not. Reload the page.')}});
// ----- for tests and stills: window.leaf, and window.__manual=true before load to stop the clock running by itself
const API=window.leaf={play,pause,seek,load,silent,full,losses:0,match:null,get time(){return T},get bar(){return barOf(T)},get playing(){return playing},get ready(){return ready},get offset(){return off},get drift(){return hasSong&&!audio.paused?audio.currentTime-off-T:0},get calm(){return $('calm').checked},set calm(v){setCalm(!!v)},
 seekBar:b=>seek(tOf(b)),draw:t=>{T=cl(t,0,END);veil=1;draw()},still:b=>API.draw(tOf(b)),quality:i=>{if(i==null){Q.auto=true;return}Q.auto=false;Q.i=cl(i,0,STEPS.length-1);if(!playing)draw()},
 get stats(){const s=STEPS[Q.i];return{step:Q.i,scale:s[0],samples:s[1],frame:+Q.ema.toFixed(2),gpu:+Q.gpu.toFixed(2),width:cv.width,height:cv.height,low:LOW,losses:API.losses}},get gl(){return gl},map:null,worker:null,get DURATION(){return END},get SONG(){return SONG},BPM};
(async()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)setCalm(true);
 if(!context()){fail('This browser has no WebGL 2, so the film cannot run here.');return}
 if(typeof DecompressionStream=='undefined'){fail('This browser is too old for the film. Current Chrome, Edge, Firefox or Safari will play it.');return}
 const di=gl.getExtension('WEBGL_debug_renderer_info'),name=di?gl.getParameter(di.UNMASKED_RENDERER_WEBGL):'';
 try{await loadAssets();await new Promise(r=>setTimeout(r,30));build()}catch(e){console.error(e);fail('The film could not be prepared on this graphics card.');return}
 say(/swiftshader|software|basic render|llvmpipe/i.test(name)?'The browser is drawing without the graphics card, so this will be slow. Turn on hardware acceleration in the browser settings.':'');
 resize();draw();if(!MANUAL)requestAnimationFrame(loop);if(wait){const w=wait;wait=null;w===1?silent():load(w)}})()}
