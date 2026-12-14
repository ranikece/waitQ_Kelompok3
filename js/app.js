/* WaitQ - antarmuka: halaman, form, grafik SVG, tab, riwayat (LocalStorage). Membutuhkan js/fuzzy.js dimuat lebih dulu. */
const $=id=>document.getElementById(id),COL=['var(--c1)','var(--c2)','var(--c3)'];
const I={q:12,k:3,p:5},TESTS=[
['Ekstrem bawah',0,5,1],['Ekstrem bawah',2,3,2],['Normal',8,3,4],['Normal – validasi manual 1',12,3,5,1],['Normal',15,2,6],
['Transisi antar himpunan',5,2,2],['Transisi antar himpunan',18,4,7],['Normal – validasi manual 2',22,2,8,1],['Ekstrem atas',30,1,10],['Ekstrem atas',30,5,10]];
const REC=[['Aman untuk langsung antre.','Kapasitas kasir masih mencukupi.'],['Pesanan siap sekitar {z} menit lagi, siapkan waktu.','Pantau antrean dan siapkan satu kasir cadangan.'],['Pertimbangkan datang lagi nanti atau pesan lebih awal.','Buka kasir tambahan atau percepat layanan.']];
let R,tab='fz',M={};
const KEY='waitq:riwayat';
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}};
const store=h=>{try{localStorage.setItem(KEY,JSON.stringify(h))}catch(e){}};
/* grafik */
const ax=(W,H,r)=>{const L=30,Rr=10,T=10,B=22;return{L,T,Rr,sx:x=>L+(x-r[0])/(r[1]-r[0])*(W-L-Rr),sy:y=>T+(1-y)*(H-T-B)}};
function grid(W,H,r,g){let s='';for(const t of[0,.5,1])s+=`<line x1="${g.L}" x2="${W-g.Rr}" y1="${g.sy(t)}" y2="${g.sy(t)}" class="gl"/><text x="${g.L-5}" y="${g.sy(t)+3}" class="tx" text-anchor="end">${t}</text>`;
for(let i=0;i<=4;i++){const v=r[0]+(r[1]-r[0])*i/4;s+=`<text x="${g.sx(v)}" y="${H-6}" class="tx" text-anchor="middle">${+v.toFixed(1)}</text>`}return s}
const poly=(v,g,j,extra)=>{const p=v.s[j];return`<polyline points="${[[p[1],0],[p[2],1],[p[3],1],[p[4],0]].map(([a,b])=>g.sx(a)+','+g.sy(b)).join(' ')}" fill="none" stroke="${COL[j]}" ${extra}/>`};
function mfPlot(v,x,W=300,H=140){const g=ax(W,H,v.r);let s=grid(W,H,v.r,g);v.s.forEach((p,j)=>s+=poly(v,g,j,'stroke-width="2.5"'));
s+=`<line x1="${g.sx(x)}" x2="${g.sx(x)}" y1="${g.T}" y2="${g.sy(0)}" class="mk"/>`;
v.s.forEach((p,j)=>{const m=mu(x,p);if(m>0)s+=`<circle cx="${g.sx(x)}" cy="${g.sy(m)}" r="4.5" fill="${COL[j]}" stroke="var(--paper)" stroke-width="2"/>`});
return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Fungsi keanggotaan ${v.n}">${s}</svg>`}
function outPlot(W=640,H=190){const v=V.w,g=ax(W,H,v.r);let s=grid(W,H,v.r,g),d=`M${g.sx(0)},${g.sy(0)}`;
R.pts.forEach((m,i)=>d+=`L${g.sx(i/10).toFixed(1)},${g.sy(m).toFixed(1)}`);d+=`L${g.sx(60)},${g.sy(0)}Z`;
s+=`<path d="${d}" fill="var(--acc)" fill-opacity=".5" stroke="var(--acc)" stroke-width="2"/>`;
v.s.forEach((p,j)=>s+=poly(v,g,j,'stroke-width="1.5" stroke-dasharray="5 4" opacity=".7"'));
const cx=g.sx(R.z);s+=`<line x1="${cx}" x2="${cx}" y1="${g.T}" y2="${g.sy(0)}" class="mk"/><text x="${cx+(R.z>45?-6:6)}" y="${g.T+11}" class="lbl" text-anchor="${R.z>45?'end':'start'}">z* = ${R.z.toFixed(2)} menit</text>`;
return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Kurva agregasi dan titik centroid">${s}</svg>`}
const legend=v=>`<div class="lg">${v.s.map((p,j)=>`<span><i style="background:${COL[j]}"></i>${p[0]} (${p.slice(1).join(', ')})</span>`).join('')}</div>`;
/* hero */
function hero(){const c=R.cat,name=V.w.s[c][0],z=R.z.toFixed(1);
$('hero').innerHTML=`<div class="hr"><div class="num">${z}<small>menit</small></div><div class="rec"><span class="pill p${c}">${name}</span><p><b>Untuk pelanggan.</b> ${REC[c][0].replace('{z}',Math.round(R.z))}</p><p><b>Untuk pengelola.</b> ${REC[c][1]}</p></div></div>${W_()}${outPlot()}<div class="lg" style="margin-top:8px">Area oranye adalah hasil agregasi (MAX) dari aturan yang menyala. Garis putus-putus menunjukkan batas himpunan Singkat, Sedang, dan Lama.</div>`}
/* panel */
const PANES={
fz:()=>Object.keys(I).map(k=>{const v=V[k];return`<div class="blk"><h4>${v.n}<b>${I[k]} ${v.u}</b></h4>${v.s.map((p,j)=>`<div class="row"><span>${p[0]}</span><span class="bar"><i style="width:${R.f[k][j]*100}%;background:${COL[j]}"></i></span><code>${R.f[k][j].toFixed(3)}</code></div>`).join('')}</div>`}).join(''),
rl:()=>{const a=R.rules.filter(r=>r.al>0.0005).sort((x,y)=>y.al-x.al);if(!a.length)return'<p class="empty">Belum ada aturan yang menyala.</p>';
return`<p class="note">${a.length} dari 27 aturan menyala. α-predikat dihitung dengan MIN dari ketiga derajat keanggotaan.</p><div class="tw"><table><tr><th>Aturan</th><th>Jika</th><th>Maka</th><th class="r">α</th></tr>${a.map(r=>`<tr><td>R${r.n}</td><td>Antrean ${V.q.s[r.a][0].toLowerCase()}, kasir ${V.k.s[r.b][0].toLowerCase()}, pelayanan ${V.p.s[r.c][0].toLowerCase()}</td><td>${V.w.s[r.o][0]}</td><td class="r"><b>${r.al.toFixed(3)}</b></td></tr>`).join('')}</table></div>`},
mf:()=>`<div class="mfs">${['q','k','p','w'].map(k=>`<div><h4>${V[k].n} (${V[k].u})</h4>${k=='w'?outPlot(300,140):mfPlot(V[k],I[k])}${legend(V[k])}</div>`).join('')}</div>`,
ts:()=>`<p class="note">Sepuluh data uji dihitung oleh mesin yang sama. Isi kolom hasil manual pada dua baris validasi untuk mengecek galat terhadap batas 1%.</p><div class="tw"><table><tr><th>Skenario</th><th class="r">Antrean</th><th class="r">Kasir</th><th class="r">Layanan</th><th class="r">Estimasi</th><th>Kategori</th><th class="r">Hasil manual</th><th class="r">Galat</th></tr>${TESTS.map((t,n)=>{const o=run({q:t[1],k:t[2],p:t[3]});return`<tr><td>${t[0]}</td><td class="r">${t[1]}</td><td class="r">${t[2]}</td><td class="r">${t[3]}</td><td class="r"><b>${o.z.toFixed(2)}</b></td><td>${V.w.s[o.cat][0]}</td><td class="r">${t[4]?`<input class="mi" inputmode="decimal" data-n="${n}" value="${M[n]??''}" aria-label="Hasil manual skenario ${n+1}">`:'-'}</td><td class="r" id="g${n}">${t[4]?gal(n):'-'}</td></tr>`}).join('')}</table></div>`,
hs:()=>{const h=load();return h.length?`<div class="tw"><table><tr><th>Waktu</th><th class="r">Antrean</th><th class="r">Kasir</th><th class="r">Layanan</th><th class="r">Estimasi</th><th>Kategori</th></tr>${h.map(e=>`<tr><td>${e.t}</td><td class="r">${e.q}</td><td class="r">${e.k}</td><td class="r">${e.p}</td><td class="r"><b>${e.z.toFixed(1)}</b> menit</td><td>${V.w.s[e.c][0]}</td></tr>`).join('')}</table></div><p><button class="ghost" id="clr" type="button">Hapus riwayat</button></p>`:'<p class="empty">Riwayat masih kosong. Atur kondisi antrean di kiri, lalu pilih Simpan ke riwayat.</p>'}};
function gal(n){const m=parseFloat(String(M[n]).replace(',','.'));if(isNaN(m)||m<=0)return'-';const t=TESTS[n],e=Math.abs(run({q:t[1],k:t[2],p:t[3]}).z-m)/m*100;return`<span class="${e<1?'ok':'bad'}">${e.toFixed(2)}% ${e<1?'sesuai':'melebihi'}</span>`}
const TABS=[['fz','Fuzzifikasi'],['rl','Inferensi'],['ag','Agregasi'],['df','Defuzzifikasi'],['wi','Bagaimana jika'],['kb','Basis pengetahuan'],['mf','Kurva'],['ts','Uji 10 data'],['hs','Riwayat']];
function pane(){$('pane').innerHTML=PANES[tab]();
if(tab=='ts')document.querySelectorAll('.mi').forEach(e=>e.oninput=()=>{M[e.dataset.n]=e.value;$('g'+e.dataset.n).innerHTML=gal(e.dataset.n)});
if(tab=='hs'&&$('clr'))$('clr').onclick=()=>{store([]);pane()}}
function draw(){R=run(I);MODE=='c'?heroC():hero();if(tab!='ts'&&tab!='hs')pane()}
function tabs(){$('tabs').innerHTML=TABS.filter(t=>(PGT[PG]||[]).includes(t[0])).map(([k,l])=>`<button role="tab" type="button" data-k="${k}" aria-selected="${k==tab}">${l}</button>`).join('');
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.k;tabs();pane()})}
/* form */
$('form').innerHTML=['q','k','p'].map(k=>{const v=V[k];return`<div class="f"><label class="l" for="n${k}"><span>${v.n}<small>${v.r[0]} sampai ${v.r[1]} ${v.u}</small></span><input type="number" id="n${k}" min="${v.r[0]}" max="${v.r[1]}" step="${v.st}" value="${I[k]}"></label><input type="range" id="r${k}" aria-label="${v.n}" min="${v.r[0]}" max="${v.r[1]}" step="${v.st}" value="${I[k]}"></div>`}).join('');
['q','k','p'].forEach(k=>{const set=x=>{x=parseFloat(x);if(isNaN(x))return;I[k]=Math.min(V[k].r[1],Math.max(V[k].r[0],x));$('r'+k).value=I[k];draw()};
$('r'+k).oninput=e=>{$('n'+k).value=e.target.value;set(e.target.value)};$('n'+k).oninput=e=>set(e.target.value);$('n'+k).onblur=e=>{e.target.value=I[k]}});
$('save').onclick=()=>{const h=load();h.unshift({t:new Date().toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}),q:I.q,k:I.k,p:I.p,z:R.z,c:R.cat});store(h.slice(0,10));$('save').textContent='Tersimpan';setTimeout(()=>$('save').textContent='Simpan ke riwayat',1400);if(tab=='hs')pane()};
$('th').onclick=()=>{const d=document.documentElement,dark=d.dataset.theme?d.dataset.theme=='dark':matchMedia('(prefers-color-scheme: dark)').matches;d.dataset.theme=dark?'light':'dark'};
let MODE='c',ANS={};
const ST=[['q','Seberapa ramai antreannya?',[['Sepi','0–5 orang',3],['Lumayan','sekitar 10 orang',10],['Ramai','sekitar 20 orang',20],['Mengular','lebih dari 25 orang',28]]],
['k','Berapa kasir yang buka?',[1,2,3,4,5].map(n=>[n+' kasir','',n])],
['p','Seberapa cepat pelayanannya?',[['Cepat','± 2 menit per orang',2],['Biasa','± 5 menit per orang',5],['Lambat','± 8 menit per orang',8]]]];
function lanes(q,k){const rh=44,mx=Math.max(1,Math.ceil(q/k)),W=Math.max(340,92+mx*28+10);let s='';for(let l=0;l<k;l++){const y=l*rh+22,n=Math.ceil((q-l)/k);s+=`<rect x="0" y="${y-16}" width="64" height="32" rx="7" fill="var(--acc)"/><text x="32" y="${y+5}" text-anchor="middle" class="bt">kasir</text>`;for(let i=0;i<n;i++)s+=`<circle class="pp" cx="${92+i*28}" cy="${y}" r="10"/>`}
return`<svg viewBox="0 0 ${W} ${k*rh}" role="img" aria-label="${q} orang mengantre di ${k} kasir">${s}</svg>`}
function heroC(){const c=R.cat,z=Math.round(R.z),t=new Date(Date.now()+R.z*6e4).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
$('res').innerHTML=`<div class="hr"><div class="num">${z}<small>menit</small></div><div class="rec"><span class="pill p${c}">${V.w.s[c][0]}</span><p>${REC[c][0].replace('{z}',z)}</p><p>Perkiraan jam <b>${t}</b>, dihitung dari ${I.q} orang di antrean dan ${I.k} kasir yang buka.</p></div></div>${lanes(I.q,I.k)}${W_()}<p><button class="ghost" id="rs" type="button">Cek ulang</button></p>`;
$('rs').onclick=()=>{ANS={};$('res').hidden=true;steps()}}
function steps(){$('steps').innerHTML=ST.map(([k,t,o],n)=>`<div class="step" ${n&&ANS[ST[n-1][0]]==null?'hidden':''}><h3>${t}</h3><div class="opts">${o.map(([a,b,v])=>`<button type="button" class="opt" data-k="${k}" data-v="${v}" aria-pressed="${ANS[k]==v}"><b>${a}</b><span>${b}</span></button>`).join('')}</div></div>`).join('');
document.querySelectorAll('.cek .opt').forEach(b=>b.onclick=()=>{const k=b.dataset.k,v=+b.dataset.v;ANS[k]=v;I[k]=v;steps();draw();const done=ST.every(s=>ANS[s[0]]!=null);$('res').hidden=!done;if(done)$('res').scrollIntoView({block:'nearest'})})}
let PG='beranda';const PGT={beranda:[],perhitungan:['fz','rl','ag','df','wi','ts'],basis:['kb'],riwayat:['hs'],tentang:[]};
const PH={perhitungan:['Perhitungan','Atur kondisi antrean, lalu telusuri hasilnya dari fuzzifikasi sampai defuzzifikasi.'],basis:['Basis pengetahuan','Seluruh himpunan fuzzy, kurva keanggotaan, dan 27 aturan yang dipakai model.'],riwayat:['Riwayat estimasi','Hasil yang kamu simpan dari halaman Perhitungan, tersimpan di browser ini.']};
function setPage(){let g=location.hash.slice(1);if(!PGT[g])g='beranda';PG=g;MODE=g=='beranda'?'c':'m';const b=document.body;b.dataset.mode=MODE;b.dataset.pg=g;
document.querySelectorAll('.mode a').forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')=='#'+g?'page':'false'));
if(PGT[g].length&&!PGT[g].includes(tab))tab=PGT[g][0];const h=PH[g];$('ph').innerHTML=h?`<div class="ph"><h2>${h[0]}</h2><p>${h[1]}</p></div>`:'';
['q','k','p'].forEach(k=>{$('r'+k).value=$('n'+k).value=I[k]});tabs();draw();pane();window.scrollTo(0,0)}
$('lv').innerHTML=lanes(14,2);$('go').onclick=()=>$('cek').scrollIntoView();

const W_=()=>R.warn.map(w=>`<p class="warn">${w}</p>`).join('');
const PRE=[['Sepi',3,2,2],['Normal',12,3,4],['Ramai',22,2,5],['Sangat padat',30,1,10]];let WI=[],KF=-1;
const setI=o=>{I.q=o.q;I.k=o.k;I.p=o.p;['q','k','p'].forEach(k=>{$('r'+k).value=$('n'+k).value=I[k]});draw()};
$('pre').innerHTML=PRE.map((p,n)=>`<button type="button" data-p="${n}">${p[0]}</button>`).join('');
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=PRE[b.dataset.p];setI({q:p[1],k:p[2],p:p[3]})});
const bars=a=>a.map((p,j)=>`<div class="row"><span>${p[0]}</span><span class="bar"><i style="width:${p[1]*100}%;background:${COL[j]}"></i></span><code>${p[1].toFixed(3)}</code></div>`).join('');
PANES.ag=()=>`<p class="note">Tiap himpunan output dipotong setinggi α tertingginya, lalu seluruh potongan digabung dengan MAX.</p>${bars(V.w.s.map((p,j)=>[p[0],R.agg[j]]))}<div style="margin-top:16px">${outPlot()}</div>`;
PANES.df=()=>`<p class="note">Centroid dihitung numerik dengan langkah 0,01 menit pada rentang 0 sampai 60. Jika dua himpunan seri, dipilih kategori yang lebih lama.</p><div class="tw"><table><tr><td>Luas area (A)</td><td class="r"><b>${(R.den/100).toFixed(4)}</b></td></tr><tr><td>Momen (M)</td><td class="r"><b>${(R.num/100).toFixed(4)}</b></td></tr><tr><td>z* = M ÷ A</td><td class="r"><b>${R.z.toFixed(4)} menit</b></td></tr>${V.w.s.map((p,j)=>`<tr><td>μ ${p[0]}(z*)</td><td class="r">${R.om[j].toFixed(3)}</td></tr>`).join('')}<tr><td>Kategori</td><td class="r"><b>${V.w.s[R.cat][0]}</b></td></tr></table></div>`;
PANES.wi=()=>{const o=[['Tambah 1 kasir',I.k<5&&{...I,k:I.k+1}],['Layanan 1 menit lebih cepat',I.p>1&&{...I,p:Math.max(1,I.p-1)}],['Kurangi 5 pelanggan',I.q>0&&{...I,q:Math.max(0,I.q-5)}]];WI=o.map(a=>a[1]);
return`<p class="note">Uji perubahan satu variabel pada model yang sama, lalu klik untuk menerapkannya. Selisih berasal dari model fuzzy, bukan jaminan penghematan waktu.</p><div class="sc">${o.map(([n,x],j)=>{const r=x&&run(x),d=r&&r.z-R.z;return`<button type="button" class="opt" data-i="${j}" ${x?'':'disabled'}><b>${n}</b><span>${r?r.z.toFixed(2)+' menit ('+(d>0?'+':'')+d.toFixed(2)+')':'Batas input tercapai'}</span></button>`}).join('')}</div>`};
PANES.kb=()=>`<div class="tw"><table><tr><th>Variabel</th><th>Himpunan</th><th>Parameter (a, b, c, d)</th></tr>${['q','k','p','w'].map(k=>V[k].s.map((p,j)=>`<tr><td>${j?'':V[k].n+' ('+V[k].r.join('–')+' '+V[k].u+')'}</td><td>${p[0]}</td><td>${p.slice(1).join(', ')}</td></tr>`).join('')).join('')}</table></div><h4 style="margin:22px 0 8px">27 aturan</h4><div class="lg" role="group" aria-label="Filter aturan" style="margin:0 0 8px">${['Semua','Singkat','Sedang','Lama'].map((n,j)=>`<button type="button" class="ghost" data-f="${j-1}" aria-pressed="${KF==j-1}">${n}</button>`).join('')}</div><div class="tw"><table><tr><th>Aturan</th><th>Jika</th><th>Maka</th></tr>${RB.split('').map((o,n)=>[n,+o]).filter(r=>KF<0||r[1]==KF).map(([n,o])=>`<tr><td>R${n+1}</td><td>Antrean ${V.q.s[n/9|0][0].toLowerCase()}, kasir ${V.k.s[n/3%3|0][0].toLowerCase()}, pelayanan ${V.p.s[n%3][0].toLowerCase()}</td><td>${V.w.s[o][0]}</td></tr>`).join('')}</table></div>`;
PANES.hs=()=>{const h=load();return h.length?`<div class="tw"><table><tr><th>Waktu</th><th class="r">Antrean</th><th class="r">Kasir</th><th class="r">Layanan</th><th class="r">Estimasi</th><th>Kategori</th><th></th></tr>${h.map((e,n)=>`<tr><td>${e.t}</td><td class="r">${e.q}</td><td class="r">${e.k}</td><td class="r">${e.p}</td><td class="r"><b>${e.z.toFixed(2)}</b></td><td>${V.w.s[e.c][0]}</td><td><button class="ghost" data-o="${n}">Buka</button> <button class="ghost" data-d="${n}">Hapus</button></td></tr>`).join('')}</table></div><p><button class="ghost" id="csv" type="button">Tampilkan CSV</button> <button class="ghost" id="clr" type="button">Hapus semua</button></p>`:'<p class="empty">Riwayat masih kosong. Atur kondisi antrean di kiri, lalu pilih Simpan ke riwayat.</p>'};
const csv=h=>['Waktu,Antrean,Kasir,Layanan (menit),Estimasi (menit),Kategori',...h.map(e=>['"'+e.t+'"',e.q,e.k,e.p,e.z.toFixed(2),V.w.s[e.c][0]].join(','))].join('\n');
const p0=pane;pane=()=>{p0();
if(tab=='wi')document.querySelectorAll('.sc .opt').forEach(b=>b.onclick=()=>setI(WI[b.dataset.i]));
if(tab=='kb')document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{KF=+b.dataset.f;pane()});
if(tab=='hs'){const h=load();document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const e=h[b.dataset.o];setI({q:e.q,k:e.k,p:e.p})});
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{h.splice(b.dataset.d,1);store(h);pane()});
if($('csv'))$('csv').onclick=()=>{$('pane').insertAdjacentHTML('beforeend',`<textarea readonly rows="8" class="csv" aria-label="Isi CSV">${csv(h)}</textarea>`);$('pane').lastChild.select()}}};
const kb0=PANES.kb;PANES.kb=()=>kb0()+'<h4 style="margin:28px 0 12px">Kurva fungsi keanggotaan</h4>'+PANES.mf();
$('pc').innerHTML=PRE.map((p,n)=>`<button type="button" class="opt" data-c="${n}"><b>${p[0]}</b><span>${p[1]} antrean, ${p[2]} kasir, ${p[3]} menit per orang</span></button>`).join('');
document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const p=PRE[b.dataset.c];setI({q:p[1],k:p[2],p:p[3]});location.hash='perhitungan'});
steps();setPage();addEventListener('hashchange',setPage);
