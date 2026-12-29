const C=require('../webapp/circuit-data.js'),L=require('../webapp/circuit-layout.js');
function check(C,tag){ const t=Date.now(),r=L.route(C); let bad=0; const E=new Map();
 for(const p of C.parts){ const a=L.at[p.id]; if(!a){console.log('no layout',p.id);bad++;continue} const x=p.pins.filter(q=>!a.pins[q]),y=Object.keys(a.pins).filter(q=>!p.pins.includes(q)); if(x.length||y.length){console.log('pins',p.id,x,y);bad++} }
 for(const w of C.wires){ const P=r.pts[w.id]; if(String(P[0])!==String(L.pinXY(w.from))||String(P.at(-1))!==String(L.pinXY(w.to))){console.log('ends',w.id);bad++}
  P.forEach(([x,y],i)=>{ if(y<=-60){console.log('on wifi line',w.id);bad++} if(i&&Math.abs(x-P[i-1][0])+Math.abs(y-P[i-1][1])!==15){bad++;console.log('gap',w.id)} if(i&&i<P.length-1) for(const p of C.parts){const a=L.at[p.id]; if(x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h){console.log('over',w.id,p.id);bad++}}
   if(i){const k=[String(P[i-1]),String([x,y])].sort().join('|'); const n=r.node(w); if(E.has(k)&&E.get(k)!==n){console.log('overlap',w.id);bad++} E.set(k,n)} }) }
 const len=Object.values(r.pts).reduce((a,p)=>a+p.length,0); console.log(tag,'wires',Object.keys(r.pts).length,'bad',bad,'bridges',r.bridges.length,'joints',r.joints.length,'len',len,Date.now()-t+'ms'); return r;}
check(C,'as built');
