// uses: 13_hand.js
// How long the hand takes to build, five times over.
async function lab(shoot){const t=[];for(let i=0;i<5;i++){const a=performance.now();hand.init();t.push(performance.now()-a)}console.log('init ms',t.map(x=>x.toFixed(0)).join(' '),'tris',hand.tris,hand.trisNear)}
