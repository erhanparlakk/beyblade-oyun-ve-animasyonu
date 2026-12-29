globalThis.V=require('../js/veri.js');const P=require('../js/parca.js');const S=require('../js/sim.js');
function tur(b1,b2,u1,u2){const s=S.kurSim(b1,b2);S.firlat(s.a,.6);S.firlat(s.c,.6);while(!s.bitti&&s.t<200){if(u1!==null)S.yz(s,s.a,s.c,u1,1/60);S.yz(s,s.c,s.a,u2,1/60);S.adim(s,1/120);S.adim(s,1/120);for(const p of[s.a,s.c])if(![p.x,p.z,p.spin,p.kilit].every(isFinite))throw 'NaN';s.olay.length=0}return s}
function mac(b1,b2,u1,u2){let a=0,c=0;while(a<4&&c<4){const s=tur(b1,b2,u1,u2);s.bitti.k===s.a?a+=s.bitti.puan:c+=s.bitti.puan}return a>=4}
const k=Object.keys(V.TUR),e=Object.keys(V.EL),rs=a=>V.sec(a,Math.random),ye=t=>V.dogur(rs(k),rs(e),t);
const Q=process.argv[2];if(Q==='1')
{let n=1500,t=[],b={};for(let i=0;i<n;i++){const s=tur(ye(200),ye(200),.6,.6);t.push(s.t);b[s.bitti.tur]=(b[s.bitti.tur]||0)+1}t.sort((x,y)=>x-y);console.log('tur süresi ort',t[n>>1].toFixed(1),'%10',t[n/10|0].toFixed(1),'%90',t[n*.9|0].toFixed(1),b)}
const o=(f,n=300)=>{let w=0;for(let i=0;i<n;i++)w+=f();return Math.round(w/n*100)+'%'};
if(Q==='2')console.log('beceri .8 / .35:',o(()=>mac(ye(200),ye(200),.8,.35)),' güç +%15:',o(()=>mac(ye(230),ye(200),.6,.6)),' güç +%40:',o(()=>mac(ye(280),ye(200),.6,.6)),' kumandaya dokunmayan (rakip .35):',o(()=>mac(ye(190),ye(180),null,.35)));
const tb={};if(Q==='3')k.forEach(x=>tb[x]=o(()=>mac(V.dogur(x,rs(e),200),ye(200),.6,.6)));Q==='3'&&console.log(JSON.stringify(tb));const eb={};if(Q==='4')e.forEach(x=>eb[x]=o(()=>mac(V.dogur(rs(k),x,200),ye(200),.6,.6)));Q==='4'&&console.log(JSON.stringify(eb));

// 5) kritik ve kırılma: maç başına kırılan topaç oranı, eş ve üstün saldırıda; basılmış parçanın katkısı
if(Q==='5'){const kr=(ta,n=2500)=>{let m=0,kc=0,k1=0,k2=0,w=0;for(let i=0;i<n;i++){const a={...ye(200),tk:ta&&P.etki(ta)},c=ye(200);let x=0,y=0,son;while(x<4&&y<4){const s=S.kurSim(a,c);S.firlat(s.a,.6);S.firlat(s.c,.6);while(!s.bitti&&s.t<200){S.yz(s,s.a,s.c,.6,1/60);S.yz(s,s.c,s.a,.6,1/60);S.adim(s,1/120);S.adim(s,1/120);kc+=s.olay.filter(e=>e.t==='krit').length;s.olay.length=0}s.bitti.k===s.a?x+=s.bitti.puan:y+=s.bitti.puan;son=s;if(s.bitti.tur==='kirik')s.bitti.k===s.a?k1++:k2++}m++;w+=x>=4}return `kazanma %${Math.round(w/m*100)}, maçta kritik ${(kc/m).toFixed(2)}, rakibi kırma %${(k1/m*100).toFixed(1)}, kırılma %${(k2/m*100).toFixed(1)}`};const t=(a,b,c,n)=>[a,b,c].map(q=>({t:q,n}));
console.log('parçasız:',kr(null));console.log('+5 orta takım:',kr(t('testere','cift','sivri',5)));console.log('+9 efsane:',kr(t('girdapD','durgun','girdapT',9)))}
