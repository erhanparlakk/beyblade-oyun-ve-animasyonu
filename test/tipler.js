// Topaç tipleri, beceriler, meydan ve hedef talimi: node test/tipler.js tip|beceri|meydan
globalThis.V=require('../js/veri.js');const P=require('../js/parca.js'),S=require('../js/sim.js');
const k=Object.keys(V.TUR),e=Object.keys(V.EL),rs=a=>a[Math.random()*a.length|0],ye=(t,tk)=>({...V.dogur(rs(k),rs(e),t),tk});
const adim=(s,n)=>{S.adim(s,1/120);for(const p of s.L)if(![p.x,p.z,p.spin,p.kilit,p.hz].every(isFinite))throw 'NaN';s.olay.forEach(o=>n&&(n[o.t]=(n[o.t]||0)+1));s.olay.length=0};
function tur(a,c,n){const s=S.kurSim(a,c);S.firlat(s.a,.6);S.firlat(s.c,.6);while(!s.bitti&&s.t<200){S.yz(s,s.a,s.c,.6,1/60);S.yz(s,s.c,s.a,.6,1/60);adim(s,n);adim(s,n)}return s}
function mac(a,c,n){let x=0,y=0;while(x<4&&y<4){const s=tur(a,c,n);s.bitti.k===s.a?x+=s.bitti.puan:y+=s.bitti.puan}return x>=4}
const oran=(f,n)=>{let w=0;for(let i=0;i<n;i++)w+=f();return '%'+Math.round(w/n*100)};
const N={sal:1,zir:1,don:1,hiz:1,agir:1,krit:1,bec:[]},Q=process.argv[2]||'tip',T=Object.keys(P.TIP),n=600;
if(Q==='tip'){const o={};T.forEach(t=>{const c={};o[t]='tipsize karşı '+oran(()=>mac(ye(200,{...N,tip:t}),ye(200,{...N}),c),n)+', diğer tiplere '+oran(()=>mac(ye(200,{...N,tip:t}),ye(200,{...N,tip:rs(T.filter(x=>x!==t))})),n)});console.log(o)}
if(Q==='beceri'){const o={};Object.keys(P.BECERI).forEach(b=>o[b]=oran(()=>mac(ye(200,{...N,bec:[b]}),ye(200,{...N})),500));console.log(o);const c={};oran(()=>mac(ye(200,N),ye(200,N),c),300);console.log('300 maçta olaylar',c)}
if(Q==='meydan'){let w=0,t=[],m=500;for(let i=0;i<m;i++){const s=S.kurMeydan([0,1,2,3].map(()=>ye(200,{...N,tip:rs(T)})));s.L.forEach(p=>S.firlat(p,.6,.7));while(!s.bitti&&s.t<200){s.L.forEach(p=>p.cik||S.yz(s,p,S.rakibi(s,p),.6,1/60));adim(s);adim(s)}if(!s.bitti)throw 'bitmedi';w+=s.bitti.k===s.a;t.push(s.t)}t.sort((a,b)=>a-b);console.log('meydan: eş güçte kazanma %'+Math.round(w/m*100)+' (4 topaçta beklenen 25), süre ort',t[m>>1].toFixed(1));
const h=[];for(let i=0;i<20;i++){const s=S.kurHedef(ye(200,N),Math.random,30);S.firlat(s.a,.6,.7);while(!s.bitti){const p=s.a,q=s.hedef.slice().sort((u,v)=>Math.hypot(u.x-p.x,u.z-p.z)-Math.hypot(v.x-p.x,v.z-p.z))[0],d=Math.hypot(q.x-p.x,q.z-p.z)||1;p.giris.x=(q.x-p.x)/d;p.giris.z=(q.z-p.z)/d;if(p.en>50)S.atil(s,p);adim(s)}h.push(s.vurulan)}console.log('hedef talimi 30 sn, vurulan',Math.min(...h),'-',Math.max(...h))}
