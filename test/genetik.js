const V=require('../js/veri.js');const A=require('assert');
// 1) çocuk her zaman iki ebeveynden güçlü; eleman/özellik geçerli
let m=0;for(let i=0;i<20000;i++){const k=Object.keys(V.TUR),e=Object.keys(V.EL);
 let a=V.dogur(V.sec(k,Math.random),V.sec(e,Math.random),170+Math.random()*400),b=V.dogur(V.sec(k,Math.random),V.sec(e,Math.random),170+Math.random()*400);
 if(i%2)a=V.birlestir(a,b);const c=V.birlestir(a,b,{p:{govde:'a',bas:'b',kanat:'yok',dis:'b',boynuz:'a'},boy:{boynuz:1.3},renk:[b.renk[0],a.renk[0]],el:'b'});
 A(V.top(c)>V.top(a)&&V.top(c)>V.top(b));A(c.p.govde===a.p.govde&&c.p.bas===b.p.bas&&c.p.kanat===null&&c.p.dis===b.p.dis&&c.p.boynuz===a.p.boynuz&&c.boy.boynuz===1.3&&c.renk[0]===b.renk[0]&&c.el[0]===b.el[0]);A(c.ex.every(x=>V.OZ[x])&&new Set(c.ex).size===c.ex.length);for(const k in V.PARCA)A(!V.parcaAd(k,c.p[k]).includes('undefined'));A(!c.ad.includes('undefined'));A(c.el.length<=2&&c.ex.length<=6&&c.mu.length<=4);if(c.yeniMu)m++}
console.log('füzyon tamam, mutasyon oranı',m/20000);
A.equal(Object.keys(V.KARMA).length,28);for(const x in V.EL)for(const y in V.EL)if(x!==y)A(V.KARMA[[x,y].sort().join('+')],x+y);
// 2) diyar tek başına ne kadar büyüyor
for(const gun of [20,60,150,400]){let mn=0,md=0,mx=0,ns=0;for(let t=0;t<200;t++){const d=V.yeniDiyar();for(let i=0;i<gun;i++)V.diyarAdimi(d);const s=d.rakip.map(x=>V.top(x.b)).sort((a,b)=>a-b);mn+=s[0];md+=s[5];mx+=s[10];ns+=Math.max(...d.rakip.map(x=>x.b.nesil))}
 console.log(gun+'. gün  en zayıf',mn/200|0,' orta',md/200|0,' en güçlü',mx/200|0,' en yüksek nesil',ns/200)}
// 3) oyuncu her gün bir maç (%65 kazanır), diyar günde 2 adım
{let o=0,md=0,mx=0;for(let t=0;t<200;t++){const d=V.yeniDiyar();let p=V.dogur('boru','ates',190);for(let i=0;i<40;i++){for(let q=0;q<3;q++)V.diyarAdimi(d,Math.random,-1,V.top(p));const r=d.rakip.slice().sort((a,b)=>Math.abs(V.top(a.b)-V.top(p))-Math.abs(V.top(b.b)-V.top(p)))[0];if(Math.random()<.65){p=V.birlestir(p,r.b);r.b=V.yabani(d,Math.random)}else r.b=V.birlestir(r.b,p)}
 const s=d.rakip.map(x=>V.top(x.b)).sort((a,b)=>a-b);o+=V.top(p);md+=s[5];mx+=s[10]}console.log('40 maç sonra oyuncu',o/200|0,'orta',md/200|0,'en güçlü',mx/200|0)}
