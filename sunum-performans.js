/* ===== PERFORMANS RAPORU SUNUMLARI (29.12.2026) — Panel › Hazır Sunumlar =====
   Üç kart, tek üretici: ALO 144 ve 183 · ALO 144 · ALO 144 yıl karşılaştırmalı. Görünüm: sunum-altyapi.js.
   Kaynaklar (her üretimde okunur): Alo 144 Genel Çağrı Raporu (gün), TALEP DAĞILIMI (ay × il), KÖPÜK TALEP DAĞILIMI (neden),
   OPERASYON VERİ HAVUZU › SUNUM VERİLERİ (lokasyonların gönderdikleri, 183 ve ay açıklamaları; ekranı: Lokasyon Raporları › Sunum Verileri).
   Hesaplar: SL gelene, görüşme süresi cevaplanana göre ağırlıklı; lokasyon performansı ayların ortalaması, geneli çalışan sayısına göre ağırlıklı;
   memnuniyet lokasyonda ayların ortalaması, genelde cevaplanana göre ağırlıklı, yalnız bütün lokasyonların 1. sorusu olan aylar. Başlık cümleleri veriden yazılır. */
(function(){
const A = window.AloSunum, B = A.BICIM, { sayi: S, sabit, yuzde, iyelik, iyelikte, tamlayan, de, den, ve, kucuk, bin, dolu } = A;
const GENEL = '1O9g3ik4k_vAeYL34DbovvrZB5KME3unQCgHqTLn0AHY', TALEP = '1l8-TNGbOg7pILG29Mu5p66-VyTaZBc9pqRIFwmeC7Fo';
const SV = 'SUNUM VERİLERİ', SVB = ['YIL','AY','BİRİM','GELEN','CEVAPLANAN','KÖPÜK','HİZMET SEVİYESİ','GÖRÜŞME SÜRESİ','ÇALIŞAN','PERFORMANS','ANKET 1. SORU','ANKET 2. SORU','AÇIKLAMA'];
const LOK = [['OSMANİYE','Osmaniye'],['GAZİANTEP','Gaziantep'],['AYDIN','Aydın'],['AFYON','Afyonkarahisar']], B144 = 'ALO 144', B183 = 'ALO 183';
const HEDEF = A.HEDEF;         // hizmet seviyesi hedefi (%)
const ISGUNU_EN_AZ = 1000; // bundan az çağrılı günler (tatilde açık kalan hat gibi) gün sayısına girmez
const toplam = a => a.reduce((x, y) => x + (y || 0), 0);
const ortal = a => { const l = a.filter(dolu); return l.length ? toplam(l) / l.length : null; };
const agirlik = (v, w) => { let p = 0, q = 0; v.forEach((x, i) => { if (dolu(x) && w[i]){ p += x * w[i]; q += w[i]; } }); return q ? p / q : null; };
const num = v => v === '' || v === null || v === undefined ? null : typeof v === 'number' ? v : (/\d/.test(String(v)) ? sayi(v) : null);
const ayAd = k => A.AY[+k.slice(5) - 1], ayEkle = (k, n) => { const t = +k.slice(0, 4) * 12 + (+k.slice(5) - 1) + n; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}`; };
const ayAnahtar = (yil, ay) => { const i = AYLAR.indexOf(buyuk(ay)); return i < 0 ? '' : `${yil}-${String(i + 1).padStart(2, '0')}`; };
const enB = (a, n) => a.map((v, i) => [v, i]).filter(x => dolu(x[0])).sort((x, y) => y[0] - x[0]).slice(0, n).map(x => x[1]);
const milyon = v => v >= 1e6 ? S(v / 1e6, 1) + ' milyon' : v >= 1000 ? S(Math.round(v / 1000)) + ' bin' : S(v);

function aylar(secim){
  let a = String(secim.bas || '').slice(0, 7), b = String(secim.bit || '').slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(a) || !/^\d{4}-\d{2}$/.test(b)) throw new Error('Başlangıç ve bitiş ayı seçin.');
  if (a > b) [a, b] = [b, a];
  const l = []; for (let k = a; k <= b; k = ayEkle(k, 1)){ l.push(k); if (l.length > 12) throw new Error('En çok 12 ay seçin.'); }
  if (l.length < 2) throw new Error('Bu sunum aylık seyir gösterir; en az 2 ay seçin.');
  return l;
}
function donemYazi(K, kisa){ const a = K[0], b = K[K.length - 1], y = k => k.slice(0, 4);
  return y(a) === y(b) ? `${ayAd(a)} – ${ayAd(b)}${kisa ? '' : ' ' + y(a)}` : `${ayAd(a)} ${y(a)} – ${ayAd(b)} ${y(b)}`; }

// ---------- Okuma ----------
async function svOku(){
  const sek = await sekmeler(HAVUZ_ID, 'OPERASYON VERİ HAVUZU');
  if (!sek.some(x => x.title === SV)) return { M:new Map(), satir:[], sekme:null };
  const [T] = await topluOku(HAVUZ_ID, [`'${SV}'!A1:M`], 'OPERASYON VERİ HAVUZU'), b = (T[0] || []).map(buyuk), M = new Map(), i = SVB.map(h => b.indexOf(h));
  if (i.some(x => x < 0)) throw new Error(`"${SV}" sekmesinde sütun eksik: ${SVB.filter((h, j) => i[j] < 0).join(', ')}`);
  T.slice(1).forEach((r, j) => { const k = ayAnahtar(r[i[0]], r[i[1]]); if (!k) return; const v = n => num(r[i[n]]);
    M.set(k + '|' + buyuk(r[i[2]]), { satir: j + 2, gelen:v(3), cev:v(4), kop:v(5), sl:v(6), acht:v(7), ck:v(8), pf:v(9), s1:v(10), s2:v(11), not: String(r[i[12]] || '').trim() }); });
  return { M, sekme: sek.find(x => x.title === SV) };
}
async function oku(K, gecenYil){
  const G0 = gecenYil ? K.map(k => ayEkle(k, -12)) : [], hepsi = new Set(K.concat(G0));
  const [[g], [t], kop, sv] = await Promise.all([topluOku(GENEL, ["'Sayfa1'!A1:K"], 'Alo 144 Genel Çağrı Raporu'), topluOku(TALEP, ["'Sayfa1'!A1:P"], 'TALEP DAĞILIMI'),
    topluOku(KOPUK_ID, KOPUK_IL.map(l => `'${l}'!A1:K`), 'KÖPÜK TALEP DAĞILIMI'), svOku()]);
  const D = { K, G0, sv: sv.M, gun: [], ay: {}, talep: {}, neden: {}, nedenAy: {} };
  const bas = (g[0] || []).map(buyuk), s = a => { const i = bas.indexOf(a); if (i < 0) throw new Error(`Alo 144 Genel Çağrı Raporu'nda "${a}" sütunu yok.`); return i; };
  const I = { gel:s('GELEN ÇAĞRI'), cev:s('CEVAPLANAN ÇAĞRI'), kac:s('KAÇAN ÇAĞRI'), sl:s('SL'), ach:s('ACH'), kop:s('KÖPÜK') };
  hepsi.forEach(k => { D.ay[k] = { gun:0, gel:0, cev:0, kac:0, kop:0, slW:0, acW:0 }; D.talep[k] = { top:0, konu:{}, il:{} }; D.nedenAy[k] = {}; });
  g.slice(1).forEach(r => { const gun = gunAnahtar(r[0]), k = gun.slice(0, 7), o = D.ay[k], gel = num(r[I.gel]); if (!o || !dolu(gel) || gel < ISGUNU_EN_AZ) return;
    const x = { gun, k, gel, cev:num(r[I.cev]) || 0, kac:num(r[I.kac]) || 0, sl:num(r[I.sl]), ach:num(r[I.ach]), kop:num(r[I.kop]) || 0 };
    o.gun++; o.gel += gel; o.cev += x.cev; o.kac += x.kac; o.kop += x.kop; o.slW += (x.sl || 0) * gel; o.acW += (x.ach || 0) * x.cev; if (K.includes(k)) D.gun.push(x); });
  const tb = (t[0] || []).map(x => String(x || '').trim()), tj = tb.findIndex(x => buyuk(x) === 'TOPLAM');
  t.slice(1).forEach(r => { const m = String(r[0] || '').match(/^(.+)-(\d{4})$/), k = m && ayAnahtar(m[2], m[1]), o = k && D.talep[k]; if (!o) return;
    for (let i = 2; i < tj; i++) o.konu[tb[i]] = (o.konu[tb[i]] || 0) + (num(r[i]) || 0);
    const v = num(r[tj]) || 0; o.top += v; o.il[String(r[1]).trim()] = (o.il[String(r[1]).trim()] || 0) + v; });
  kop.forEach(T => { const b = (T[0] || []).map(x => String(x || '').trim()); T.slice(1).forEach(r => { const k = gunAnahtar(r[0]).slice(0, 7); if (!K.includes(k)) return;
    b.forEach((h, i) => { if (!i || !h || buyuk(h) === 'GENEL TOPLAM') return; const v = num(r[i]) || 0; D.neden[h] = (D.neden[h] || 0) + v; D.nedenAy[k][h] = (D.nedenAy[k][h] || 0) + v; }); }); });
  const eksik = (ad, l) => { if (l.length) throw new Error(`${ad} şu aylarda yok: ${l.map(k => ayAd(k) + ' ' + k.slice(0, 4)).join(', ')}.`); };
  eksik('Alo 144 Genel Çağrı Raporu verisi', [...hepsi].filter(k => !D.ay[k].gun)); eksik('TALEP DAĞILIMI verisi', [...hepsi].filter(k => !D.talep[k].top));
  return D;
}
// Lokasyonların / 183'ün verisi tamam mı? (bir ayda verisi başlayan birim, sonraki aylarda da dolu olmalı)
function svKontrol(D, birimler){
  const ilk = {}; [...D.sv.keys()].sort().forEach(x => { const [k, b] = x.split('|'); if (dolu(D.sv.get(x).cev) && !ilk[b]) ilk[b] = k; });
  const e = []; birimler.forEach(b => D.K.forEach(k => { const o = D.sv.get(k + '|' + b); if ((!ilk[b] || k >= ilk[b] || b !== 'AFYON') && !(o && dolu(o.cev))) e.push(`${b} ${ayAd(k)} ${k.slice(0, 4)}`); }));
  if (e.length) throw new Error(`Cevaplanan sayısı girilmemiş: ${e.slice(0, 6).join(', ')}${e.length > 6 ? ` ve ${e.length - 6} kayıt daha` : ''}. Lokasyon Raporları › Sunum Verileri sayfasından girin.`);
}

// ---------- Hesap ----------
function ozet(D, K){ const l = K.map(k => D.ay[k]), t = a => toplam(l.map(o => o[a])), gel = t('gel'), cev = t('cev');
  return { gel, cev, kac:t('kac'), kop:t('kop'), gun:t('gun'), sl:t('slW') / gel, ach:t('acW') / cev, ar: cev / gel * 100, talep: toplam(K.map(k => D.talep[k].top)) }; }
function model(D){
  const K = D.K, M = { K, ad: K.map(ayAd), oz: ozet(D, K) }, v = (b, a) => K.map(k => { const o = D.sv.get(k + '|' + b); return o ? o[a] : null; });
  M.gel = K.map(k => D.ay[k].gel); M.cev = K.map(k => D.ay[k].cev); M.kop = K.map(k => D.ay[k].kop); M.sl = K.map(k => Math.round(D.ay[k].slW / D.ay[k].gel * 100) / 100);   // KPI dosyasındaki gibi 2 haneye yuvarlanır
  M.ach = K.map(k => D.ay[k].acW / D.ay[k].cev);
  M.not = K.map(k => (D.sv.get(k + '|' + B144) || {}).not || '');
  M.lok = LOK.map(([b, ad]) => ({ b, ad, cev:v(b, 'cev'), acht:v(b, 'acht'), ck:v(b, 'ck'), pf:v(b, 'pf'), s1:v(b, 's1'), s2:v(b, 's2') })).filter(l => l.cev.some(dolu));
  const anketAy = K.map((k, i) => M.lok.every(l => !dolu(l.cev[i]) || dolu(l.s1[i])) && M.lok.some(l => dolu(l.s1[i])));
  M.anket = K.map((k, i) => i).filter(i => anketAy[i]);
  M.lok.forEach(l => { l.top = toplam(l.cev); l.achtO = agirlik(l.acht, l.cev); l.pfO = ortal(l.pf); l.ckO = ortal(l.ck); l.ckSon = l.ck[K.length - 1];
    l.s1O = ortal(M.anket.map(i => l.s1[i])); l.s2O = ortal(M.anket.map(i => l.s2[i])); l.sO = dolu(l.s1O) && dolu(l.s2O) ? (l.s1O + l.s2O) / 2 : l.s1O; l.aw = toplam(M.anket.map(i => l.cev[i])); });
  M.ck = K.map((k, i) => { const l = M.lok.map(x => x.ck[i]).filter(dolu); return l.length ? toplam(l) : null; });
  M.pf = K.map((k, i) => agirlik(M.lok.map(l => l.pf[i]), M.lok.map(l => l.ck[i]))); M.ckO = ortal(M.ck); M.pfO = ortal(M.pf);
  const w = M.lok.map(l => l.aw); M.s1 = agirlik(M.lok.map(l => l.s1O), w); M.s2 = agirlik(M.lok.map(l => l.s2O), w); M.s = dolu(M.s1) && dolu(M.s2) ? (M.s1 + M.s2) / 2 : M.s1;
  const h = { gel:v(B183, 'gelen'), cev:v(B183, 'cev'), kop:v(B183, 'kop'), sl:v(B183, 'sl'), acht:v(B183, 'acht'), ck:v(B183, 'ck'), pf:v(B183, 'pf'), not:v(B183, 'not').map(x => x || '') };
  h.gT = toplam(h.gel); h.cT = toplam(h.cev); h.kT = toplam(h.kop); h.slO = agirlik(h.sl, h.gel); h.acO = agirlik(h.acht, h.cev); h.ckO = ortal(h.ck); h.pfO = ortal(h.pf); M.h183 = h;
  const birlestir = (ks, a) => ks.reduce((t, k) => { Object.entries(D.talep[k][a]).forEach(([n, x]) => { t[n] = (t[n] || 0) + x; }); return t; }, {});
  M.konu = Object.entries(birlestir(K, 'konu')).sort((a, b) => b[1] - a[1]).map(([n, t]) => ({ n, ad: kucuk(n), t, ay: K.map(k => D.talep[k].konu[n] || 0) }));
  M.il = birlestir(K, 'il'); M.donem = donemYazi(K); M.neden = Object.entries(D.neden).sort((a, b) => b[1] - a[1]);
  if (D.G0.length){ M.oz0 = ozet(D, D.G0); M.gel0 = D.G0.map(k => D.ay[k].gel); M.konu0 = birlestir(D.G0, 'konu'); M.yil0 = donemYazi(D.G0); M.y0 = [...new Set(D.G0.map(k => k.slice(0, 4)))].join('–'); M.y1 = [...new Set(K.map(k => k.slice(0, 4)))].join('–'); }
  return M;
}
const degisim = (a, b) => { const p = Math.round((a / b - 1) * 100); return a / b >= 2 ? `${S(a / b, 1)} katına çıktı` : p === 0 ? 'değişmedi' : `%${Math.abs(p)} ${p > 0 ? 'arttı' : 'azaldı'}`; };
const talepYazi = M => Math.abs(M.oz.talep / M.oz0.talep - 1) < 0.02 ? 'talep sayısı neredeyse aynı kaldı' : `talep sayısı ${degisim(M.oz.talep, M.oz0.talep)}`;
const slCumle = (sl, n) => { const u = sl.filter(x => dolu(x) && x >= HEDEF).length; return u === n ? `Bütün aylarda hizmet seviyesi %${HEDEF} hedefinin üzerinde kaldı` : u === 0 ? `Hizmet seviyesi hiçbir ay %${HEDEF} hedefine ulaşmadı` : `${n} ayın ${u}’${iyelikte(u)} hizmet seviyesi %${HEDEF} hedefinin üzerinde kaldı`; };
const renkler = sl => sl.map(x => dolu(x) && x < HEDEF ? B.kirmizi : B.koyu), dusuk = v => v < HEDEF;
const ALT144 = M => `ALO 144 Sosyal Yardım Hattı, ${M.donem}`, ALT183 = M => `ALO 183 Şiddetle Mücadele Hattı, ${M.donem}`;
const YER = { OSMANİYE:[780, 352], GAZİANTEP:[985, 572], AYDIN:[155, 485], AFYON:[375, 190] };

// ---------- Slaytlar ----------
const SL = {
  genel2: ['Genel (144 ve 183)', async (T, M) => {
    const s = T.sayfa('Çağrı Merkezleri Performans Raporu', M.donem), h = M.h183, o = M.oz;
    const kol = (x, hat, ad, c, buyuk_, l) => { T.logo(s, hat, x, 1.3, 0.8, 0.73); T.yaz(s, [{ text:'ALO ' + hat, options:{ fontSize:18, bold:true, color:c, breakLine:true } }, { text:ad, options:{ fontSize:13, color:B.gri } }], x + 0.95, 1.3, 2.55, 0.73, { valign:'middle' });
      T.yaz(s, buyuk_, x, 2.2, 3.5, 0.68, { fontSize:42, bold:true, color:c, valign:'middle' }); T.yaz(s, 'cevaplanan çağrı', x, 2.88, 3.5, 0.28, { color:B.gri }); T.deger(s, l, x, 3.4, 3.5, { renk:c, punto:17, rowH:0.47 }); };
    kol(T.X, 144, 'Sosyal Yardım Hattı', B.koyu, S(o.cev), [['Gelen çağrı', S(o.gel)], ['Cevaplama oranı', yuzde(o.ar)], ['Hizmet seviyesi', yuzde(o.sl)], ['Görüşme süresi', S(o.ach) + ' sn'], ['Çalışan (ortalama)', S(M.ckO)], ['Temsilci performansı', S(M.pfO, 1)], ['Memnuniyet (5 üzerinden)', sabit(M.s, 2)]]);
    kol(9.23, 183, 'Şiddetle Mücadele Hattı', B.kirmizi, S(h.cT), [['Gelen çağrı', S(h.gT)], ['Cevaplama oranı', yuzde(h.cT / h.gT * 100)], ['Hizmet seviyesi', yuzde(h.slO)], ['Görüşme süresi', S(h.acO) + ' sn'], ['Çalışan (ortalama)', S(h.ckO)], ['Temsilci performansı', S(h.pfO, 1)]]);
    const mx = 4.45, my = 1.3, mw = 4.45, lk = new Set(LOK.map(l => l[1])), { k } = await T.harita(s, { renk: il => il === 'Sakarya' ? B.kirmizi : lk.has(il) ? B.koyu : B.haritaZemin, x:mx, y:my, w:mw, ad:'Lokasyon haritası' });
    const y2 = { OSMANİYE:[790, 345], GAZİANTEP:[1010, 565], AYDIN:[150, 488], AFYON:[345, 170] };
    M.lok.forEach(l => { const [a, b] = y2[l.b]; T.yaz(s, [{ text:l.ad, options:{ fontSize:11, breakLine:true } }, { text:S(l.top), options:{ fontSize:13, bold:true, color:B.koyu } }], mx + a * k - 0.65, my + b * k, 1.3, 0.4, { align:'center', valign:'middle' }); });
    T.yaz(s, 'Sakarya', mx + 470 * k, my + 118 * k, 1, 0.22, { fontSize:12, bold:true, color:B.kirmizi, valign:'middle' });
    T.yaz(s, 'Haritadaki sayılar: ALO 144 cevaplanan çağrı', mx, my + 791 * k + 0.02, mw, 0.22, { fontSize:11, color:B.gri, align:'center', valign:'middle' });
    T.altBaslik(s, 'ALO 144 gelen çağrı (bin)', mx, 4.1, mw);
    T.cubuk(s, M.ad.map(a => a.slice(0, 3)), bin(M.gel), { ad:'Gelen çağrı (bin)', x:mx, y:4.4, w:mw, h:2.35, chartColors:renkler(M.sl), barGapWidthPct:35, dataLabelFontSize:12 });
    T.kirmiziNot(s, HEDEF, { x:mx, y:6.75, w:mw, h:0.25, fontSize:11, align:'center' });
  }],
  genel1: ['Genel', async (T, M) => {
    const s = T.sayfa('ALO 144 Performans Raporu', `Sosyal Yardım Hattı, ${M.donem}`, 144), o = M.oz;
    T.yaz(s, S(o.cev), T.X, 1.4, 3.9, 0.85, { fontSize:50, bold:true, color:B.koyu, valign:'middle' }); T.yaz(s, 'cevaplanan çağrı', T.X, 2.25, 3.9, 0.3, { fontSize:14, color:B.gri });
    T.deger(s, [['Gelen çağrı', S(o.gel)], ['Cevaplama oranı', yuzde(o.ar)], ['Hizmet seviyesi', yuzde(o.sl)], ['Ortalama görüşme süresi', S(o.ach) + ' sn'], ['Köpük çağrı', S(o.kop)], ['Ortalama çalışan sayısı', S(M.ckO)], ['Temsilci performansı', S(M.pfO, 1)], ['Memnuniyet (5 üzerinden)', sabit(M.s, 2)]], T.X, 2.8, 3.9, { ad:14, punto:18, sag:1.4, rowH:0.5 });
    const mx = 4.95, my = 1.45, mw = 7.78, lk = new Set(LOK.map(l => l[1])), { k } = await T.harita(s, { renk: il => lk.has(il) ? B.koyu : B.haritaZemin, x:mx, y:my, w:mw, ad:'Lokasyon haritası' });
    M.lok.forEach(l => { const [a, b] = YER[l.b]; T.yaz(s, [{ text:l.ad, options:{ fontSize:14, breakLine:true } }, { text:S(l.top), options:{ fontSize:18, bold:true, color:B.koyu } }], mx + a * k - 0.9, my + b * k, 1.8, 0.58, { align:'center', valign:'middle' }); });
    T.yaz(s, 'Haritadaki sayılar: cevaplanan çağrı', mx, 5.6, mw, 0.25, { fontSize:12, color:B.gri, align:'center' }); T.cizgi(s, 6.0, mx, mw);
    const satir = (a, b, y) => T.yaz(s, [{ text:a + ': ', options:{ bold:true, color:B.koyu } }, { text:b }], mx, y, mw, 0.35, { fontSize:16, valign:'middle' }), i = enB(M.gel, 1)[0];
    let y = 6.12; if (M.oz0){ satir(`${M.y0}’${tamYil(M.y0)} göre`, `gelen çağrı ${degisim(o.gel, M.oz0.gel)}, ${talepYazi(M)}.`, y); y += 0.35; }
    satir('En yoğun ay', `${M.ad[i]}, ${milyon(M.gel[i])} gelen çağrı.`, y);
  }],
  yil: ['Geçen yılla karşılaştırma', async (T, M) => {
    const o = M.oz, g = M.oz0, s = T.sayfa('Geçen yılla karşılaştırma', `ALO 144 Sosyal Yardım Hattı, ${donemYazi(M.K, true)} ${M.y0} ve ${M.y1}`, 144);
    const kopukten = o.gel > g.gel * 1.05 && o.kop - g.kop >= 0.6 * (o.gel - g.gel);
    T.sonuc(s, `Gelen çağrı ${degisim(o.gel, g.gel)}, ${talepYazi(M)}${kopukten ? '; artış köpük çağrılarda' : ''}`);
    T.altBaslik(s, 'Aylara göre gelen çağrı (bin)', T.X, 1.9, 6);
    T.cubuk(s, null, null, { ad:'Gelen çağrı', seriler:[{ name:M.y0, labels:M.ad, values:bin(M.gel0) }, { name:M.y1, labels:M.ad, values:bin(M.gel) }], x:T.X - 0.05, y:2.15, w:T.CW + 0.1, h:2.55, barGrouping:'clustered', chartColors:[B.gecen, B.koyu], barGapWidthPct:40, showLegend:true, legendPos:'t', legendFontFace:B.yazi, legendFontSize:13, legendColor:B.metin, dataLabelFontSize:11, dataLabelFontBold:false });
    const fp = +(o.sl - g.sl).toFixed(1), fs = Math.round(o.ach) - Math.round(g.ach);
    [['Gelen çağrı', S(o.gel), S(g.gel), degisim(o.gel, g.gel)], ['Talep', S(o.talep), S(g.talep), degisim(o.talep, g.talep)], ['Köpük çağrı', S(o.kop), S(g.kop), degisim(o.kop, g.kop), o.kop >= 2 * g.kop], ['Hizmet seviyesi', yuzde(o.sl), yuzde(g.sl), fp ? `${S(Math.abs(fp), 1)} puan ${fp > 0 ? 'yükseldi' : 'düştü'}` : 'değişmedi'], ['Görüşme süresi', S(o.ach) + ' sn', S(g.ach) + ' sn', fs ? `${Math.abs(fs)} sn ${fs > 0 ? 'uzadı' : 'kısaldı'}` : 'değişmedi']].forEach((q, i) => {
      const x = T.X + i * 2.476, w = 2.22, c = q[4] ? B.kirmizi : B.koyu; T.cizgi(s, 4.88, x, w); T.yaz(s, q[0], x, 4.98, w, 0.3, { fontSize:14, bold:true }); T.yaz(s, q[1], x, 5.28, w, 0.55, { fontSize:27, bold:true, color:c, valign:'middle' });
      T.yaz(s, `${M.y0}: ${q[2]}`, x, 5.86, w, 0.28, { color:B.gri }); T.yaz(s, q[3], x, 6.16, w, 0.35, { fontSize:15, bold:true, color:c, valign:'middle' }); });
  }],
  aylik: ['Aylara göre çağrı ve hizmet', async (T, M) => {
    const s = T.sayfa('Aylara göre çağrı ve hizmet', ALT144(M), 144), o = M.oz; T.kirmiziNot(s, HEDEF); T.sonuc(s, slCumle(M.sl, M.K.length));
    T.ayBlok(s, { y:1.85, h:2.6, etiket:M.ad, deger:bin(M.gel), renk:renkler(M.sl), ad:'Gelen çağrı (bin)', satir:[{ ad:'Hizmet seviyesi', v:M.sl, f:yuzde1, k:dusuk }, { ad:'Cevaplama oranı', v:M.cev.map((c, i) => c / M.gel[i] * 100), f:yuzde1 }, { ad:'Görüşme süresi (sn)', v:M.ach, f:v => S(v) }] });
    T.cizgi(s, 5.95); [[S(o.gel / o.gun), 'Günlük ortalama gelen çağrı'], [S(o.kac), 'Kaçan çağrı'], [yuzde(o.sl), 'Hizmet seviyesi'], [yuzde(o.ar), 'Cevaplama oranı'], [S(o.ach) + ' sn', 'Ortalama görüşme süresi']].forEach((q, i) => T.buyukSayi(s, q[0], q[1], T.X + i * 2.45, 6.05, 2.3));
  }],
  yogun: ['Yoğun dönemler', async (T, M, D) => {
    const s = T.sayfa('Yoğun dönemler', ALT144(M), 144); T.kirmiziNot(s, HEDEF);
    const g = D.gun.slice().sort((a, b) => b.gel - a.gel).slice(0, 10);
    // Açıklaması yazılmış aylar öne alınır (en çok 3), yer kalırsa en yoğun aylarla tamamlanır
    const sira = enB(M.gel, M.K.length), sec = sira.filter(i => M.not[i]).concat(sira.filter(i => !M.not[i])).slice(0, 3).sort((a, b) => a - b), n = g.filter(x => sec.some(i => M.K[i] === x.k)).length;
    T.sonuc(s, M.K.length <= 3 ? `En çok çağrı ${de(`${+g[0].gun.slice(8)} ${ayAd(g[0].k)}`)} geldi: ${milyon(g[0].gel)}` : n ? `En yoğun 10 günün ${n}’${iyelik(n)} ${de(ve(sec.map(i => M.ad[i])))} yaşandı` : 'En çok çağrı gelen günler ve aylar');
    T.altBaslik(s, 'En çok çağrı gelen 10 gün (bin)', T.X, 1.95, 5.4);
    T.yatay(s, g.map(x => `${+x.gun.slice(8)} ${ayAd(x.k)}`), g.map(x => x.gel / 1000), { ad:'En yoğun 10 gün (bin)', x:T.X, y:2.6, w:4.35, h:4.2, chartColors:g.map(x => dusuk(x.sl) ? B.kirmizi : B.koyu), valAxisMaxVal: Math.ceil(g[0].gel / 1000 * 1.17), dataLabelFormatCode:'0', layout:{ x:0.24, y:0, w:0.74, h:1 } });
    T.yaz(s, 'Hizmet seviyesi', 4.85, 2.24, 1.3, 0.32, { fontSize:12, color:B.gri, align:'center', valign:'middle' });
    g.forEach((x, i) => T.yaz(s, yuzde(x.sl, 0), 4.95, 2.6 + i * 4.2 / g.length, 1.1, 4.2 / g.length, { bold:true, color:dusuk(x.sl) ? B.kirmizi : B.koyu, align:'center', valign:'middle' }));
    sec.forEach((i, j) => { const y = 1.98 + j * 1.64, x = 6.6; T.cizgi(s, y, x, 6.13); T.yaz(s, M.ad[i], x, y + 0.12, 1.6, 0.4, { fontSize:18, bold:true, color:B.koyu, valign:'middle' });
      [[S(Math.round(M.gel[i] / 1000)) + ' bin', 'gelen çağrı'], [yuzde(M.sl[i]), 'hizmet seviyesi', dusuk(M.sl[i])], [S(M.ach[i]) + ' sn', 'görüşme süresi']].forEach((r, q) => { T.yaz(s, r[0], 8.2 + q * 1.55, y + 0.12, 1.5, 0.4, { fontSize:18, bold:true, color:r[2] ? B.kirmizi : B.koyu, valign:'middle' }); T.yaz(s, r[1], 8.2 + q * 1.55, y + 0.5, 1.5, 0.25, { fontSize:11, color:B.gri }); });
      const en = D.gun.filter(d => d.k === M.K[i]).sort((a, b) => b.gel - a.gel)[0]; T.yaz(s, M.not[i] || `En yoğun günü ${S(en.gel)} gelen çağrıyla ${+en.gun.slice(8)} ${M.ad[i]}.`, x, y + 0.86, 6.13, 0.62, { fontSize: M.not[i].length > 210 ? 11 : 13 }); });
  }],
  hafta: ['Haftanın günleri', async (T, M, D) => {
    const s = T.sayfa('Haftanın günleri', ALT144(M), 144), AD = ['Pazartesi','Salı','Çarşamba','Perşembe','Cuma'], W = AD.map(() => []), gs = g => (gunDate(g).getDay() + 6) % 7;
    D.gun.forEach(x => { if (gs(x.gun) < 5) W[gs(x.gun)].push(x); });
    const o = W.map(l => toplam(l.map(x => x.gel)) / l.length), e = enB(o, 1)[0], dg = W.flatMap((l, i) => i === e ? [] : l), fark = Math.round((o[e] / (toplam(dg.map(x => x.gel)) / dg.length) - 1) * 100), ad = AD[e];
    T.sonuc(s, fark >= 3 ? `${ad} günleri diğer günlerden %${fark} fazla çağrı geliyor` : 'Çağrılar haftanın günlerine dengeli dağılıyor'); T.altBaslik(s, 'Bir günde gelen ortalama çağrı', T.X, 1.95, 7);
    T.cubuk(s, AD, o.map(Math.round), { ad:'Günlük ortalama gelen çağrı', x:T.X, y:2.3, w:7.6, h:3.3, chartColors:o.map((v, i) => i === e ? B.koyu : B.soluk), catAxisHidden:true, dataLabelFontSize:16, layout:{ x:0, y:0.02, w:1, h:0.97 } });
    const sl = W.map(l => toplam(l.map(x => x.sl * x.gel)) / toplam(l.map(x => x.gel)));
    T.tablo(s, [AD.map(d => T.cizgisiz(d, { align:'center', bold:true, color:B.koyu, fontSize:15 })), sl.map(v => T.cizgisiz(yuzde(v), { align:'center', fontSize:15, color:dusuk(v) ? B.kirmizi : B.metin }))], { x:T.X, y:5.65, w:7.6, colW:AD.map(() => 1.52), rowH:0.38 });
    T.yaz(s, 'Günlerin altındaki oran: hizmet seviyesi', T.X, 6.5, 7.6, 0.28, { fontSize:12, color:B.gri, align:'center' });
    const H = {}; D.gun.forEach(x => { const h = pazartesi(x.gun); if (!H[h] || x.gel > H[h].gel) H[h] = x; }); const hf = Object.values(H), a = hf.filter(x => gs(x.gun) === e).length, y20 = D.gun.slice().sort((x, y) => y.gel - x.gel).slice(0, 20), b = y20.filter(x => gs(x.gun) === e).length, du = D.gun.filter(x => dusuk(x.sl)), c = du.filter(x => gs(x.gun) === e).length;
    [[a, `${hf.length} haftanın ${a}’${iyelikte(a)} haftanın en yoğun günü ${ad} oldu`], [b, b ? `En yoğun ${y20.length} günün ${b}’${iyelik(b)} ${ad}` : `En yoğun ${y20.length} gün içinde ${ad} yok`], du.length ? [c, c ? `Hizmet seviyesinin %${HEDEF}’${tamlayan(HEDEF)} altına indiği ${du.length} günün ${c}’${iyelik(c)} ${ad}` : `Hizmet seviyesinin %${HEDEF}’${tamlayan(HEDEF)} altına indiği ${du.length} gün içinde ${ad} yok`] : [0, `Hizmet seviyesi hiçbir gün %${HEDEF}’${tamlayan(HEDEF)} altına inmedi`]].forEach((q, i) => { const y = 1.98 + i * 1.52; T.cizgi(s, y, 8.9, 3.83); T.yaz(s, String(q[0]), 8.9, y + 0.15, 1.2, 0.9, { fontSize:44, bold:true, color:B.koyu, valign:'middle' }); T.yaz(s, q[1], 10.15, y + 0.15, 2.58, 0.95, { fontSize:15, valign:'middle' }); });
  }],
  konu: ['Vatandaş neden aradı', async (T, M) => {
    const s = T.sayfa('Vatandaş neden aradı', ALT144(M), 144), top = M.oz.talep, p = v => v / top * 100, d4 = M.konu.slice(0, 4), pay = Math.round(p(toplam(d4.map(x => x.t))));
    T.sonuc(s, `${milyon(top)} talebin %${pay}’${iyelik(pay)} dört konuda toplandı`);
    d4.forEach((q, i) => { const y = 2.05 + i * 1.12; T.yaz(s, yuzde(p(q.t)), T.X, y, 2.9, 0.6, { fontSize:36, bold:true, color:B.koyu, valign:'middle' }); T.yaz(s, q.ad, T.X, y + 0.6, 2.9, 0.3, { fontSize:14 }); if (i < 3) T.cizgi(s, y + 1.03, T.X, 2.9, B.cizgi); });
    const b5 = M.konu.slice(4).find(x => !/FARKLI KONULAR/.test(buyuk(x.n))); if (b5) T.yaz(s, `${b5.ad} ${yuzde(p(b5.t))}, diğer konular ${yuzde(100 - p(toplam(d4.map(x => x.t)) + b5.t))}`, T.X, 6.52, 3.2, 0.3, { fontSize:12, color:B.gri });
    T.altBaslik(s, 'Taleplerin geldiği iller', 4.1, 1.95, 5);
    const mx = 4.45, my = 2.5, mw = 8.28, iller = Object.entries(M.il).sort((a, b2) => b2[1] - a[1]);
    let yer = null; const temp = {}; // eşikler en yüksek ile göre, yuvarlak sayılara oturur
    const enY = iller.find(x => !/BİLİNMİYOR|YURT/.test(buyuk(x[0])))[1], hed = Math.log(enY * 0.387);
    const E = [0, 1, 2, 3, 4, 5].flatMap(u => [[2.5, 1, 0.5, 0.2], [5, 2, 1, 0.5], [10, 5, 2, 1]].map(l => l.map(q => Math.round(q * 10 ** (u + 1))))).sort((a, b) => Math.abs(Math.log(a[0]) - hed) - Math.abs(Math.log(b[0]) - hed))[0], sinif = v => { const i = E.findIndex(q => v >= q); return i < 0 ? 4 : i; }, ilk = iller.reduce((o, [n, v]) => { o[anahtar(n)] = v; return o; }, {});
    const deg = il => ilk[anahtar(il)] || 0, h = await T.harita(s, { renk: il => il === 'Kıbrıs' ? 'F3F4F8' : B.harita[sinif(deg(il))], yuk:665, x:mx, y:my, w:mw, ad:'İllere göre talep haritası' }), k = h.k; yer = h.yer;
    // Etiketler: ilk 10 il; dar / kıyı illerinde yazı ilin dışına (disari) alınır, üst üste gelen etiket yazılmaz
    const KAY = { 'Şanlıurfa':[8,14], 'İstanbul':[-10,-78,1], 'Diyarbakır':[-4,3], 'Adana':[-7,22], 'Gaziantep':[4,72,1], 'Van':[8,6], 'Ağrı':[14,-4,0,1], 'İzmir':[-122,-20,1], 'Hatay':[-80,34,1], 'Bursa':[0,2], 'Mardin':[10,62,1], 'Kocaeli':[20,-62,1], 'Mersin':[10,60,1], 'Osmaniye':[-20,-60,1], 'Batman':[0,0], 'Muş':[0,0], 'Kahramanmaraş':[0,0] }, konan = [];
    iller.filter(x => yer[x[0]]).slice(0, 10).forEach(([il, v]) => { const [dx, dy, dis, tek] = KAY[il] || [0, 0], x = mx + (yer[il][0] + dx) * k, y = my + (yer[il][1] + dy) * k; if (konan.some(q => Math.abs(q[0] - x) < 0.62 && Math.abs(q[1] - y) < 0.3)) return; konan.push([x, y]);
      const c = !dis && sinif(v) <= 1 ? B.beyaz : B.koyu; T.yaz(s, [{ text:il, options:{ fontSize:10.5, color:c, breakLine:!tek } }, { text:(tek ? ' ' : '') + (v >= 1000 ? S(Math.round(v / 1000)) + ' bin' : S(v)), options:{ fontSize:11, bold:true, color:c } }], x - 0.5, y - 0.2, 1, 0.4, { align:'center', valign:'middle' }); });
    const bn = E[3] >= 1000, sy = v => S(bn ? v / 1000 : v, 1), bi = bn ? ' bin' : '';
    [`${sy(E[0])}${bi} ve üzeri`, `${sy(E[1])} – ${sy(E[0])}${bi}`, `${sy(E[2])} – ${sy(E[1])}${bi}`, `${sy(E[3])} – ${sy(E[2])}${bi}`, `${sy(E[3])}${bn ? ' binden' : '’' + tamlayan(E[3]).replace(/n$/, '') + 'den'} az`].forEach((l, i) => { const x = 4.3 + i * 1.68; s.addShape('rect', { x, y:6.57, w:0.22, h:0.2, fill:{ color:B.harita[i] } }); T.yaz(s, l, x + 0.3, 6.52, 1.35, 0.3, { fontSize:12, color:B.gri, valign:'middle' }); });
  }],
  konuAy: ['Talep konuları aylara göre', async (T, M) => {
    const s = T.sayfa('Talep konuları aylara göre', ALT144(M), 144), Q = M.konu.slice(0, 4).map(q => { const i = enB(q.ay, 1)[0]; return { q, i, one: q.ay[i] / ortal(q.ay) >= 1.5 }; });
    const gr = {}; Q.filter(x => x.one).forEach(x => (gr[x.i] = gr[x.i] || []).push(x.q.ad)); const ks = Object.keys(gr).map(Number).sort((a, b) => a - b), hepsiYardim = ks.length && ks.every(i => gr[i].every(a => / yardımları$/.test(a)));
    T.sonuc(s, ks.length ? ks.map((i, j) => `${de(M.ad[i])} ${ve(gr[i].map(a => { const b = hepsiYardim ? a.replace(/ yardımları$/, '') : a; return b.charAt(0).toLocaleLowerCase('tr-TR') + b.slice(1); }))}`).join(', ') + `${hepsiYardim ? ' yardımları' : ''} öne çıktı` : 'Talep konuları aylara dengeli dağıldı');
    const w = 2.75, ga = (T.CW - 4 * w) / 3, enY = Math.max(...Q.map(x => x.q.ay[x.i])) / 1000;
    Q.forEach(({ q, i }, j) => { const x = T.X + j * (w + ga); T.cizgi(s, 1.95, x, w); T.yaz(s, q.ad, x, 2.08, w, 0.35, { fontSize:17, bold:true, valign:'middle' }); T.yaz(s, S(q.t), x, 2.42, w, 0.6, { fontSize:32, bold:true, color:B.koyu, valign:'middle' }); T.yaz(s, 'talep', x, 3.02, w, 0.28, { fontSize:12, color:B.gri });
      T.cubuk(s, M.ad.map(a => a[0]), q.ay.map(v => v / 1000), { ad:q.ad + ' (bin)', x:x - 0.05, y:3.4, w:w + 0.1, h:2.0, chartColors:M.ad.map((_, m) => m === i ? B.koyu : B.soluk), barGapWidthPct:30, catAxisLabelFontSize:11, catAxisLabelColor:B.gri, valAxisMaxVal:Math.ceil(enY * 1.03), showValue:false });
      const l = [['En yoğun ay', M.ad[i]]]; if (M.oz0 && M.konu0[q.n]) l.push([`${M.y0}’${tamYil(M.y0)} göre`, degisim(q.t, M.konu0[q.n])]); T.deger(s, l, x, 5.6, w, { sag:1.55, rowH:0.45 }); });
  }],
  kopuk: ['Köpük çağrılar', async (T, M, D) => {
    const s = T.sayfa('Köpük çağrılar', ALT144(M), 144), top = toplam(M.neden.map(x => x[1])), kad = n => { const a = kucuk(n); return a; }, [n1, v1] = M.neden[0], p1 = Math.round(v1 / top * 100), sis = buyuk(n1) === 'SİSTEM GÜNCELLEMESİ';
    T.sonuc(s, sis ? `Köpük çağrıların %${p1}’${iyelik(p1)} sistem güncellemesi nedeniyle oluştu` : `Köpük çağrılarda ilk neden %${p1} ile ${kad(n1).toLocaleLowerCase('tr-TR')}`);
    T.ayBlok(s, { y:1.85, h:1.95, etiket:M.ad, deger:bin(M.kop), renk:[B.koyu], ad:'Köpük çağrı (bin)', satir:[{ ad:'Cevaplanana oranı', v:M.kop.map((c, i) => c / M.cev[i] * 100), f:yuzde1 }] }); T.cizgi(s, 4.62);
    const n = M.neden.slice(0, 4).map(x => [kad(x[0]), x[1]]).concat([['Diğer', toplam(M.neden.slice(4).map(x => x[1]))]]); T.altBaslik(s, 'Nedenleri', T.X, 4.72, 6);
    T.yatay(s, n.map(x => x[0]), n.map(x => x[1] / top * 100), { ad:'Köpük nedenleri', x:T.X, y:5.02, w:7.2, h:2.0, chartColors:n.map((_, i) => i ? B.soluk : B.koyu), barGapWidthPct:30, catAxisLabelFontSize:14, valAxisMaxVal:Math.ceil(n[0][1] / top * 119), dataLabelFormatCode:'"%"0.0', dataLabelFontSize:12, layout:{ x:0.25, y:0, w:0.74, h:1 } });
    T.buyukSayi(s, S(M.oz.kop), 'Toplam köpük çağrı', 8.4, 4.95, 2.2); T.buyukSayi(s, yuzde(M.oz.kop / M.oz.cev * 100), 'Cevaplanan çağrıya oranı', 10.75, 4.95, 2);
    const ay = i => { const a = D.nedenAy[M.K[i]]; return [yuzde((a[n1] || 0) / (toplam(Object.values(a)) || 1) * 100, 0), `${M.ad[i]} köpüklerinde ${kad(n1).toLocaleLowerCase('tr-TR')} payı`]; }, e = enB(M.kop, 1)[0], sn = M.K.length - 1;
    T.buyukSayi(s, ...ay(e), 8.4, 6.0, 2.2); T.buyukSayi(s, ...ay(e === sn ? 0 : sn), 10.75, 6.0, 2);
  }],
  lokasyon: ['Lokasyonlar', async (T, M) => {
    const s = T.sayfa('Lokasyonlar', ALT144(M), 144), t = M.K.map((_, i) => toplam(M.lok.map(l => l.cev[i]))), iki = enB(t, 2).sort((a, b) => a - b), hep = M.K.length > 2 && M.lok.every(l => iki.every(i => l.cev[i] > ortal(l.cev))), ad = ve(iki.map(i => M.ad[i]));
    T.sonuc(s, hep ? `${ad} bütün lokasyonlarda yoğun geçti` : `Lokasyonlarda en çok çağrı ${ad} aylarında cevaplandı`);
    const w = 2.75, ga = (T.CW - 4 * w) / 3, enY = Math.max(...M.lok.flatMap(l => l.cev.filter(dolu))) / 1000, son = M.ad[M.K.length - 1];
    M.lok.forEach((l, j) => { const x = T.X + j * (w + ga); T.cizgi(s, 1.95, x, w); T.yaz(s, l.ad, x, 2.08, w, 0.35, { fontSize:17, bold:true, valign:'middle' }); T.yaz(s, S(l.top), x, 2.42, w, 0.6, { fontSize:32, bold:true, color:B.koyu, valign:'middle' }); T.yaz(s, 'cevaplanan çağrı', x, 3.02, w, 0.28, { fontSize:12, color:B.gri });
      T.cubuk(s, M.ad.map(a => a[0]), l.cev.map(v => (v || 0) / 1000), { ad:l.ad + ' cevaplanan (bin)', x:x - 0.05, y:3.4, w:w + 0.1, h:1.75, chartColors:M.ad.map((_, m) => iki.includes(m) ? B.koyu : B.soluk), barGapWidthPct:30, catAxisLabelFontSize:11, catAxisLabelColor:B.gri, valAxisMaxVal:Math.ceil(enY * 1.03), showValue:false });
      T.deger(s, [['Görüşme süresi', dolu(l.achtO) ? S(l.achtO) + ' sn' : '–'], ['Memnuniyet', sabit(l.sO, 2)], [`Çalışan (${son})`, S(l.ckSon)]], x, 5.35, w, { sag:1, rowH:0.42 }); });
  }],
  perf: ['Çalışan sayısı ve performans', async (T, M) => {
    const s = T.sayfa('Çalışan sayısı ve performans', ALT144(M), 144), l = M.pf.map((v, i) => [v, i]).filter(x => dolu(x[0])).sort((a, b) => a[0] - b[0]);
    if (!l.length) throw new Error('Performans puanı girilmemiş (Lokasyon Raporları › Sunum Verileri).');
    const e = l[0][1], ye = enB(M.gel, 1)[0]; T.sonuc(s, e === ye ? `Temsilci performansı en düşük değerini en yoğun ay olan ${de(M.ad[e])} aldı` : `Temsilci performansı en düşük değerini ${de(M.ad[e])} aldı`);
    T.ayBlok(s, { y:1.9, h:2.2, etiket:M.ad, deger:M.pf.map(v => dolu(v) ? Math.round(v * 10) / 10 : null), renk:M.pf.map((_, i) => i === e ? B.koyu : B.soluk), bicim:'General', ad:'Performans', satir:[{ ad:'Çalışan sayısı', v:M.ck, f:v => S(v) }] });
    T.cizgi(s, 4.95); T.altBaslik(s, 'Temsilci performansı (100 üzerinden)', T.X, 5.05, T.CW);
    M.lok.map(x => [x.ad, x.pfO, x.ckO]).concat([['ALO 144 geneli', M.pfO, M.ckO]]).forEach((q, i) => { const x = T.X + i * 2.45; T.yaz(s, S(q[1], 1), x, 5.4, 2.3, 0.62, { fontSize:34, bold:true, color:B.koyu, valign:'middle' }); T.yaz(s, q[0], x, 6.02, 2.3, 0.3, { fontSize:14, bold:true }); T.yaz(s, `ortalama ${S(q[2])} çalışan`, x, 6.32, 2.3, 0.3, { fontSize:12, color:B.gri }); });
  }],
  anket: ['Vatandaş memnuniyeti', async (T, M) => {
    if (!M.anket.length) throw new Error('Seçilen aylarda bütün lokasyonların anketi girilmemiş (Lokasyon Raporları › Sunum Verileri).');
    const ks = M.anket.map(i => M.K[i]), ad = ks.map(ayAd), s = T.sayfa('Vatandaş memnuniyeti', `ALO 144 Sosyal Yardım Hattı, ${donemYazi(ks)}`, 144), F = v => sabit(v, 2);
    T.yaz(s, F(M.s), T.X, 1.35, 2.6, 1.0, { fontSize:60, bold:true, color:B.koyu, valign:'middle' }); T.yaz(s, '5 üzerinden, iki sorunun ortalaması', T.X, 2.38, 3.8, 0.3, { color:B.gri });
    [[F(M.s1), '1. soru', 'Vatandaş temsilcisinin iletişiminden memnuniyet'], [F(M.s2), '2. soru', 'Alınan çağrı merkezi hizmetinden memnuniyet']].forEach((q, i) => { const x = 4.9 + i * 4; T.yaz(s, q[0], x, 1.5, 1.2, 0.6, { fontSize:32, bold:true, color:B.koyu, valign:'middle' }); T.yaz(s, [{ text:q[1], options:{ bold:true, color:B.koyu, breakLine:true } }, { text:q[2] }], x + 1.2, 1.5, 2.6, 0.75); });
    T.cizgi(s, 2.85); T.altBaslik(s, '1. soru, aylara göre', T.X, 2.98, 7.4);
    const V = M.lok.map(l => M.anket.map(i => l.s1[i])), h = V.flat().filter(dolu); T.cizgiGrafik(s, ad, M.lok.map((l, j) => ({ ad:l.ad, v:V[j] })), { x:T.X - 0.1, y:3.3, w:7.7, h:3.6, valAxisMinVal:Math.floor((Math.min(...h) - 0.05) * 10) / 10, valAxisMaxVal:Math.min(5, Math.ceil((Math.max(...h) + 0.02) * 10) / 10), valAxisMajorUnit:0.1, valAxisLabelFormatCode:'0.0', altText:'Memnuniyet, aylara göre' });
    T.altBaslik(s, 'Lokasyonlara göre', 8.3, 2.98, 4.4); const z = { fill:{ color:B.acik } }, c = { align:'center' }, k = { bold:true, color:B.koyu };
    T.tablo(s, [[T.baslikHucre(''), T.baslikHucre('1. soru', c), T.baslikHucre('2. soru', c), T.baslikHucre('Genel', { ...c, ...z })], ...M.lok.map(l => [T.hucre(l.ad), T.hucre(F(l.s1O), c), T.hucre(F(l.s2O), c), T.hucre(F(l.sO), { ...c, ...k, ...z })]), [T.hucre('ALO 144 geneli', k), T.hucre(F(M.s1), { ...c, ...k }), T.hucre(F(M.s2), { ...c, ...k }), T.hucre(F(M.s), { ...c, ...k, ...z })]], { x:8.3, y:3.38, w:4.43, colW:[1.73, 0.9, 0.9, 0.9], rowH:0.46, fontSize:14 });
  }],
  a183: ['183: Aylara göre çağrı ve hizmet', async (T, M) => {
    const s = T.sayfa('Aylara göre çağrı ve hizmet', ALT183(M), 183), h = M.h183, n = M.K.length; T.kirmiziNot(s, HEDEF);
    // Dönemin sonundaki kesintisiz %95 üstü aylar öne çıkarılır
    let b = n; while (b > 0 && h.sl[b - 1] >= 95) b--; const e = Math.floor(Math.min(...h.sl.slice(b)));
    T.sonuc(s, n - b >= 2 && b > 0 ? `Hizmet seviyesi ${den(M.ad[b])} itibaren %${e}’${tamlayan(e)} üzerine çıktı` : slCumle(h.sl, n), B.kirmizi);
    T.ayBlok(s, { y:1.85, h:2.2, etiket:M.ad, deger:bin(h.gel), renk:renkler(h.sl), ad:'Gelen çağrı (bin)', satir:[{ ad:'Hizmet seviyesi', v:h.sl, f:yuzde1, k:dusuk }, { ad:'Cevaplama oranı', v:h.cev.map((c, i) => c / h.gel[i] * 100), f:yuzde1 }, { ad:'Görüşme süresi (sn)', v:h.acht, f:v => S(v) }] });
    const nt = h.not.map((x, i) => [x, i]).filter(x => x[0]).slice(-5); T.cizgi(s, 5.5);
    if (nt.length) nt.forEach(([x, i], j) => { const q = T.X + j * 2.46; T.yaz(s, M.ad[i], q, 5.65, 2.25, 0.3, { fontSize:15, bold:true, color:B.kirmizi }); T.yaz(s, x, q, 5.97, 2.25, 0.95, { fontSize:12.5 }); });
    else [[S(h.gT), 'Gelen çağrı'], [S(h.cT), 'Cevaplanan çağrı'], [yuzde(h.slO), 'Hizmet seviyesi'], [yuzde(h.cT / h.gT * 100), 'Cevaplama oranı'], [S(h.acO) + ' sn', 'Ortalama görüşme süresi']].forEach((q, i) => T.buyukSayi(s, q[0], q[1], T.X + i * 2.45, 5.7, 2.3, B.kirmizi));
  }],
  b183: ['183: Çalışan, performans ve köpük', async (T, M) => {
    const s = T.sayfa('Çalışan sayısı, performans ve köpük', ALT183(M), 183), h = M.h183;
    [[S(h.cT), 'Cevaplanan çağrı'], [S(h.kT), 'Köpük çağrı'], [yuzde(h.kT / h.cT * 100), 'Köpüğün cevaplanana oranı'], [S(h.ckO), 'Ortalama çalışan sayısı'], [S(h.pfO, 1), 'Temsilci performansı (100 üzerinden)']].forEach((q, i) => T.buyukSayi(s, q[0], q[1], T.X + i * 2.45, 1.35, 2.35, B.kirmizi)); T.cizgi(s, 2.5);
    T.ayBlok(s, { y:2.7, h:2.6, etiket:M.ad, deger:h.ck, renk:[B.koyu], ad:'Çalışan sayısı', satir:[{ ad:'Temsilci performansı', v:h.pf, f:v => S(v, 1) }, { ad:'Köpük çağrı', v:h.kop, f:v => S(v) }, { ad:'Cevaplanana oranı', v:h.kop.map((c, i) => dolu(c) && h.cev[i] ? c / h.cev[i] * 100 : null), f:yuzde1 }] });
  }]
};
function yuzde1(v){ return yuzde(v, 1); }
function tamYil(y){ const n = +String(y).slice(-2); return n % 10 ? ['','e','ye','e','e','e','ya','ye','e','a'][n % 10] : { 30:'a', 40:'a', 60:'a', 90:'a' }[n] || 'ye'; }   // 2025’e, 2026’ya, 2030’a
const ORTA = ['konu', 'kopuk', 'lokasyon', 'perf', 'anket'];
const KART = {
  'sunum-performans-144-183': { ad:'ALO 144 ve 183 Performans Raporu', slayt:['genel2', 'aylik', 'yogun', ...ORTA, 'a183', 'b183'], h183:true },
  'sunum-performans-144':     { ad:'ALO 144 Performans Raporu', slayt:['genel1', 'aylik', 'yogun', 'hafta', 'konu', 'konuAy', ...ORTA.slice(1)] },
  'sunum-performans-144-yil': { ad:'ALO 144 Performans Raporu', slayt:['genel1', 'yil', 'aylik', 'yogun', 'hafta', 'konu', 'konuAy', ...ORTA.slice(1)], gecenYil:true }
};
window.HAZIR_RAPOR_URET = window.HAZIR_RAPOR_URET || {}; window.HAZIR_RAPOR_SECIM = window.HAZIR_RAPOR_SECIM || {};
Object.entries(KART).forEach(([kimlik, t]) => {
  window.HAZIR_RAPOR_SECIM[kimlik] = async () => [{ ad:'Slaytlar', tur:'coklu', bos:'Bütün slaytlar', secenekler: t.slayt.map(x => ({ deger:x, ad:SL[x][0] })) }];
  window.HAZIR_RAPOR_URET[kimlik] = async secim => {
    const K = aylar(secim), f = (secim.filtreler || {})['Slaytlar'], sec = Array.isArray(f) && f.length ? t.slayt.filter(x => f.includes(x)) : t.slayt;
    const D = await oku(K, !!t.gecenYil); svKontrol(D, LOK.map(l => l[0]).concat(t.h183 ? [B183] : []));
    const M = model(D), T = await A.ac({ baslik:t.ad, toplam:sec.length });
    for (const x of sec) await SL[x][1](T, M, D);
    return await T.bitir();
  };
});

// ================= SUNUM VERİLERİ EKRANI (Lokasyon Raporları › Sunum Verileri) =================
// Lokasyonların ve 183'ün gönderdiği aylık sayılar + ay açıklamaları; SUNUM VERİLERİ sekmesine yazar.
const KOL = [['gelen','Gelen',1], ['cev','Cevaplanan'], ['kop','Köpük',1], ['sl','Hizmet seviyesi (%)',1], ['acht','Görüşme süresi (sn)'], ['ck','Çalışan'], ['pf','Performans (VT)'], ['s1','Anket 1. soru',2], ['s2','Anket 2. soru',2]];   // 1: yalnız 183, 2: yalnız lokasyon
let ekranAy = '';
window.sunumVeriCiz = async function(el){
  if (!ekranAy){ const d = new Date(); d.setDate(0); ekranAy = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; }   // geçen ay
  el.innerHTML = '<div class="bos">Sunum verileri okunuyor…</div>';
  let V; try { V = await svOku(); } catch(e){ el.innerHTML = `<div class="durum hata">${esc(e.message)}</div>`; return; }
  const goster = () => {
    const bir = LOK.map(l => l[0]).concat([B183]), v = (b, a) => { const o = V.M.get(ekranAy + '|' + b); return o && o[a] !== null && o[a] !== undefined ? (typeof o[a] === 'number' ? o[a].toLocaleString('tr-TR', { maximumFractionDigits:6 }) : o[a]) : ''; };
    el.innerHTML = kartHtml('sunumveri', 'Lokasyonların ve 183’ün aylık verileri', `<div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap"><button class="btn" id="svGeri" title="Önceki ay">◀</button><input type="month" class="ara" id="svAy" style="min-width:0;width:170px" value="${ekranAy}"><button class="btn" id="svIleri" title="Sonraki ay">▶</button><span class="durum">Hazır Sunumlar › Performans Raporu bu sayıları kullanır.</span></div>
      <div class="tablo-kaydir"><table class="sv-tablo"><thead><tr><th>Birim</th>${KOL.map(k => `<th>${k[1]}</th>`).join('')}</tr></thead><tbody>${bir.map(b => `<tr><th>${esc(b)}</th>${KOL.map(k => (k[2] === 1 && b !== B183) || (k[2] === 2 && b === B183) ? '<td class="yok"></td>' : `<td><input class="ara" data-svb="${esc(b)}" data-sva="${k[0]}" value="${esc(v(b, k[0]))}" inputmode="decimal"></td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="sv-not"><label>ALO 144 ay açıklaması<textarea class="ara" data-svb="${B144}" data-sva="not" rows="3" placeholder="Yoğun dönemler slaytında bu ayın altında yazar">${esc(v(B144, 'not'))}</textarea></label><label>ALO 183 ay açıklaması<textarea class="ara" data-svb="${B183}" data-sva="not" rows="3" placeholder="183 slaytında bu ayın altında yazar">${esc(v(B183, 'not'))}</textarea></label></div>
      <div style="margin-top:10px"><button class="btn ana" id="svKaydet">Kaydet</button> <span class="durum" id="svDurum"></span></div>`, false);
    kartlariBagla(el);
    const degisti = () => [...el.querySelectorAll('[data-svb]')].some(i => i.value !== i.defaultValue), git = k => { if (!/^\d{4}-\d{2}$/.test(k)) return; if (degisti() && !confirm('Kaydedilmemiş değişiklik var. Yine de aya geçilsin mi?')){ document.getElementById('svAy').value = ekranAy; return; } ekranAy = k; goster(); };
    document.getElementById('svAy').onchange = e => git(e.target.value); document.getElementById('svGeri').onclick = () => git(ayEkle(ekranAy, -1)); document.getElementById('svIleri').onclick = () => git(ayEkle(ekranAy, 1));
    document.getElementById('svKaydet').onclick = async () => {
      const d = document.getElementById('svDurum'), dug = document.getElementById('svKaydet'), yaz = (m, t) => { d.textContent = m; d.className = 'durum' + (t ? ' ' + t : ''); }; dug.disabled = true; let kilit = false;
      try {
        const Y = {}; el.querySelectorAll('[data-svb]').forEach(i => { const s = i.value.trim(), a = i.dataset.sva; let q = s; if (a !== 'not' && s){ q = sayiGir(s, a); if (q === null) throw new Error(`${i.dataset.svb}: "${s}" sayı değil.`); } (Y[i.dataset.svb] = Y[i.dataset.svb] || {})[a] = q; });
        yaz('Kaydediliyor…'); await yazToken(); await kilitAl(); kilit = true;
        V = await svOku(); if (!V.sekme) throw new Error(`Havuzda "${SV}" sekmesi yok.`);
        const alan = [null, null, null, 'gelen', 'cev', 'kop', 'sl', 'acht', 'ck', 'pf', 's1', 's2', 'not'], gun = [], ek = [], [yil, ay] = ekranAy.split('-');
        Object.entries(Y).forEach(([b, o]) => { const r = [+yil, AYLAR[+ay - 1], b].concat(alan.slice(3).map(a => o[a] === undefined ? '' : o[a])), m = V.M.get(ekranAy + '|' + b); if (m) gun.push({ range:`'${SV}'!A${m.satir}:M${m.satir}`, values:[r] }); else if (r.slice(3).some(x => x !== '')) ek.push(r); });
        if (gun.length) await gYaz(HAVUZ_ID, '/values:batchUpdate', { valueInputOption:'RAW', data:gun });
        if (ek.length) await gYaz(HAVUZ_ID, `/values/${encodeURIComponent(`'${SV}'!A1`)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, { values:ek });
        sendLog({ type:'kaydet', page:'Sunum Verileri', target:SV, fields:`${ayAd(ekranAy)} ${yil}`, action: gun.length ? 'Güncelleme' : 'Yeni Kayıt' });
        V = await svOku(); goster(); const s = document.getElementById('svDurum'); s.textContent = `✓ ${ayAd(ekranAy)} ${yil} kaydedildi.`; s.className = 'durum tamam';
      } catch(e){ yaz('✗ ' + e.message, 'hata'); dug.disabled = false; }
      finally { if (kilit) await kilitBirak(); }
    };
  };
  goster();
};
function sayiGir(s, a){   // adetlerde nokta binlik ayırıcı, ötekilerde ondalık sayılır (4.811 = 4,811)
  const adet = ['gelen','cev','kop','ck'].includes(a); s = s.replace(/\s|%/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (adet && /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); return /^-?\d+(\.\d+)?$/.test(s) ? +s : null; }
})();
