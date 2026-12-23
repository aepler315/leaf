// uses: 12_face.js
// Clearance between the closed skin and the eyeball sphere (r 5.2): where it is negative the eye would show through
async function lab(shoot){face.init();let lo=9,n=0,at=0;const rows=[];for(let y=-5;y<=5;y+=.05)for(let x=-5.1;x<=5.1;x+=.05){const r2=x*x+y*y;if(r2>=27)continue;const g=face.height(8.4+x,y)-(face.ze+Math.sqrt(27.04-r2));if(g<lo){lo=g;at=[x.toFixed(2),y.toFixed(2)]}if(g<.05)n++;}
 console.log('min clearance',lo.toFixed(3),'at',at+'','samples under .05:',n);
 for(let x=-5;x<=5;x+=1){let s='';for(const d of[-1.5,-1,-.6,-.3,-.1,0,.1,.3,.6,1,1.5]){const y=face.lidLower(x,0)+d,r2=x*x+y*y;s+=(r2<27?(face.height(8.4+x,y)-(face.ze+Math.sqrt(27.04-r2))).toFixed(2):'  - ').padStart(7)}console.log('x',String(x).padStart(3),s)}await shoot('x')}
