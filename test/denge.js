// Soy ve ruh gücü dengesi, 150 türün kendi parçalarıyla. node test/denge.js [ayarla] (ayarla: yeni DENGE tablosu önerir, dosyayı değiştirmez)
const {Worker,isMainThread,parentPort}=require('worker_threads');globalThis.V=require('../js/veri.js');const S=require('../js/sim.js');
const T=Object.keys(V.TUR),E=Object.keys(V.EL),rs=a=>a[Math.random()*a.length|0],SOY={};V.KAT.forEach(k=>(SOY[k.t]=SOY[k.t]||[]).push(k));
function mac(b1,b2){let a=0,c=0;while(a<4&&c<4){const s=S.kurSim(b1,b2);S.firlat(s.a,.6);S.firlat(s.c,.6);while(!s.bitti&&s.t<200){S.yz(s,s.a,s.c,.6,1/60);S.yz(s,s.c,s.a,.6,1/60);S.adim(s,1/120);S.adim(s,1/120);s.olay.length=0}s.bitti.k===s.a?a+=s.bitti.puan:c+=s.bitti.puan}return a>=4}
const yap=(t,e)=>{const b=V.turden(rs(SOY[t]),200);b.el=[e];return b};
if(!isMainThread)parentPort.on('message',({d,n})=>{Object.assign(S.DENGE,d);const w={},c={};for(let i=0;i<n;i++){const t=rs(T),e=rs(E),t2=rs(T),e2=rs(E),r=mac(yap(t,e),yap(t2,e2));for(const[k,x]of[[t,r],[e,r],[t2,!r],[e2,!r]]){w[k]=(w[k]||0)+x;c[k]=(c[k]||0)+1}}parentPort.postMessage([w,c])});
else(async()=>{const W=[0,1,2,3].map(()=>new Worker(__filename)),D={},ay=process.argv[2]==='ayarla';[...T,...E].forEach(k=>D[k]=S.DENGE[k]||1);const w={},c={},t0=Date.now(),L=[];let it=0,son=0;
while(Date.now()-t0<50000){const R=await Promise.all(W.map(x=>new Promise(r=>{x.once('message',r);x.postMessage({d:D,n:400})})));it++;son+=1600;const q={};for(const k in D){const a=R.reduce((s,x)=>s+(x[0][k]||0),0),b=R.reduce((s,x)=>s+(x[1][k]||0),0);q[k]=a/b;w[k]=(w[k]||0)+a;c[k]=(c[k]||0)+b}
if(ay){const g=it<4?.8:it<8?.4:.15;for(const k in D)D[k]=Math.min(1.8,Math.max(.55,D[k]*(1+(.5-q[k])*g)));if(it>=7)L.push({...D})}}
if(ay){const o={};for(const k in D)o[k]=+(L.reduce((s,x)=>s+x[k],0)/L.length).toFixed(3);console.log(it,'tur');console.log(JSON.stringify(o))}else{const y=k=>k+' %'+Math.round(w[k]/c[k]*100);console.log(son,'maç\nsoy:',T.map(y).join(', '),'\nruh gücü:',E.map(y).join(', '))}process.exit()})();
