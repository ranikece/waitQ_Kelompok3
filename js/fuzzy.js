/* WaitQ - mesin Fuzzy Mamdani (tanpa DOM, bisa diuji di Node).
   Alur: fuzzifikasi trapesium -> inferensi MIN (27 aturan) -> agregasi MAX -> centroid numerik (langkah 0,01 menit). */
/* ===== Mesin Fuzzy Mamdani (sesuai laporan) ===== */
const V={
q:{n:'Jumlah antrean',u:'pelanggan',r:[0,30],st:1,s:[['Sedikit',0,0,5,10],['Sedang',5,10,15,20],['Banyak',15,20,30,30]]},
k:{n:'Kasir aktif',u:'kasir',r:[1,5],st:1,s:[['Sedikit',1,1,2,3],['Sedang',2,3,3,4],['Banyak',3,4,5,5]]},
p:{n:'Waktu pelayanan',u:'menit per pelanggan',r:[1,10],st:.5,s:[['Cepat',1,1,2,4],['Sedang',2,4,5,7],['Lama',5,7,10,10]]},
w:{n:'Waktu tunggu',u:'menit',r:[0,60],st:1,s:[['Singkat',0,0,10,20],['Sedang',10,20,30,40],['Lama',30,40,60,60]]}};
const RB="001001000112011001222122112"; /* R1..R27: 0 Singkat, 1 Sedang, 2 Lama */
const mu=(x,[,a,b,c,d])=>x<a||x>d?0:x>=b&&x<=c?1:x<b?(x-a)/(b-a):(d-x)/(d-c);
function run(i){
const f={q:V.q.s.map(s=>mu(i.q,s)),k:V.k.s.map(s=>mu(i.k,s)),p:V.p.s.map(s=>mu(i.p,s))},rules=[],agg=[0,0,0];
for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++){const n=a*9+b*3+c,al=Math.min(f.q[a],f.k[b],f.p[c]),o=+RB[n];rules.push({n:n+1,a,b,c,o,al});if(al>agg[o])agg[o]=al}
let num=0,den=0;const pts=[];
for(let t=0;t<=6000;t++){const x=t/100;let m=0;for(let j=0;j<3;j++)m=Math.max(m,Math.min(agg[j],mu(x,V.w.s[j])));if(t%10==0)pts.push(m);num+=x*m;den+=m}
const z=num/den,om=V.w.s.map(s=>mu(z,s));let cat=0;om.forEach((m,j)=>{if(m>=om[cat]-1e-9)cat=j});
const warn=[];if(i.q==0)warn.push('Antrean nol tidak selalu berarti kasir bebas. Model belum tahu status tiap kasir.');if(i.q*i.p/i.k>60)warn.push('Beban kasar (antrean × layanan ÷ kasir) melebihi 60 menit, jadi model bisa meremehkan waktu tunggu.');
return{f,rules,agg,pts,z,cat,om,num,den,warn}}

if(typeof module!=='undefined')module.exports={V,RB,mu,run};
