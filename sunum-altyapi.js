/* ===== ORTAK SUNUM ALTYAPISI (29.12.2026) =====
   Bütün sunumların ortak görünümü: logo, başlık, renk, yazı tipi, aylık çubuk + altındaki satırlar, sade tablo, büyük sayı, Türkiye haritası.
   Bir rengi / yazı tipini değiştirmek için yalnız SUNUM_BICIM değişir; bu dosyayı kullanan bütün sunumlara yansır.
   Gerekli: PptxGenJS (4.0.1). Resimler: logolar/ klasörü. Kullanım: const S = await AloSunum.ac({ baslik, toplam }); const s = S.sayfa(...); … await S.bitir() → ArrayBuffer ya da await S.indir('ad.pptx') → tarayıcı indirir. Sayfa numarası sonda yazılır. */
(function(){
const SUNUM_BICIM = {
  yazi:'Calibri', yazar:'Zafer Çolak', kurum:'ALO 144 Osmaniye',
  koyu:'1E2352', kirmizi:'B7191C', gri:'5F6680', cizgi:'D3D9EA', acik:'EFF2F9', metin:'2B2F45', beyaz:'FFFFFF', soluk:'9AA5C9', gecen:'BCC6E3', izgara:'E4E8F2',
  seri:['B7191C','1E2352','5B7BC0','9AA5C9'],
  harita:['1E2352','4A5FA5','8E9CCB','BCC6E3','E3E8F4'], haritaZemin:'DDE3F1'
};
const C = SUNUM_BICIM, X = 0.6, CW = 12.13;
const AY = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
// ---------- Türkçe yazım ----------
const dolu = v => v !== null && v !== undefined && isFinite(v);
const sayi = (v, ond) => dolu(v) ? v.toLocaleString('tr-TR', { maximumFractionDigits: ond || 0 }) : '–';
const sabit = (v, ond) => dolu(v) ? v.toLocaleString('tr-TR', { minimumFractionDigits: ond, maximumFractionDigits: ond }) : '–';
const yuzde = (v, ond) => dolu(v) ? '%' + sayi(v, ond === undefined ? 1 : ond) : '–';
const BIR = ['','i','si','ü','ü','i','sı','si','i','u'], ON = ['','u','si','u','ı','si','ı','i','i','ı'];
function iyelik(n){ n = Math.round(n); if (n === 0) return 'ı'; if (n % 10) return BIR[n % 10]; if (n % 100) return ON[(n % 100) / 10]; return n % 1000 ? 'ü' : 'i'; }   // 81’i, 10’u, 6’sı
function iyelikte(n){ const e = iyelik(n), son = e[e.length - 1]; return e + (son === 'i' || son === 'ü' ? 'nde' : 'nda'); }                         // 10’unda, 9’unda
function tamlayan(n){ const e = iyelik(n), b = e[e.length - 1]; return (/^s/.test(e) ? 'n' + b : b) + 'n'; }                                          // 97’nin, 80’in
const KALIN = a => { const u = (a.toLocaleLowerCase('tr-TR').match(/[aeıioöuü]/g) || ['a']).pop(); return 'aıou'.includes(u); };
const SERT = a => 'fstkçşhp'.includes(a.slice(-1).toLocaleLowerCase('tr-TR'));
const de = a => `${a}’${SERT(a) ? 't' : 'd'}${KALIN(a) ? 'a' : 'e'}`, den = a => `${a}’${SERT(a) ? 't' : 'd'}${KALIN(a) ? 'an' : 'en'}`;
const ve = l => l.length < 2 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' ve ' + l[l.length - 1];
const kucuk = s => { s = String(s).trim(); const k = s.toLocaleLowerCase('tr-TR'); return k.charAt(0).toLocaleUpperCase('tr-TR') + k.slice(1); };           // "AİLE Yardımları" → "Aile yardımları"
const bin = a => a.map(v => dolu(v) ? Math.round(v / 1000) : null);

// ---------- Resimler (bir kez okunur) ----------
const onbellek = {};
function getir(ad){ return onbellek[ad] = onbellek[ad] || fetch('logolar/' + ad).then(r => { if (!r.ok) throw new Error('Resim okunamadı: ' + ad); return r; }).then(r => /\.svg$/.test(ad) ? r.text() : r.blob()).catch(e => { delete onbellek[ad]; throw e; }); }
async function logoVeri(ad, en){   // sunum küçük kalsın: logo en çok `en` piksel
  const b = await getir(ad), i = await createImageBitmap(b), k = Math.min(1, en / i.width), c = document.createElement('canvas');
  c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/png');
}
async function haritaCiz(renk, yuk){   // renk(ilAdı) → 'RRGGBB'; yuk: 791 (Kıbrıs dahil) ya da 665
  const d = new DOMParser().parseFromString(await getir('turkiye-iller-harita.svg'), 'image/svg+xml'), kok = d.documentElement, yer = {};
  d.querySelectorAll('path').forEach(p => { const il = p.getAttribute('data-il'); p.setAttribute('fill', '#' + renk(il)); yer[il] = [+p.getAttribute('data-x'), +p.getAttribute('data-y')]; });
  kok.setAttribute('viewBox', `0 0 1512 ${yuk}`); kok.setAttribute('width', 2400); kok.setAttribute('height', Math.round(2400 * yuk / 1512));
  const u = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(d)], { type:'image/svg+xml' }));
  try {
    const i = new Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = () => no(new Error('Harita çizilemedi.')); i.src = u; });
    const c = document.createElement('canvas'); c.width = 2400; c.height = Math.round(2400 * yuk / 1512); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); return { data: c.toDataURL('image/png'), yer };
  } finally { URL.revokeObjectURL(u); }
}

async function ac({ baslik }){
  if (typeof PptxGenJS === 'undefined') throw new Error('Sunum kütüphanesi (pptxgenjs) yüklenemedi; paneli yenileyip tekrar deneyin.');
  const p = new PptxGenJS(); p.layout = 'LAYOUT_WIDE'; p.author = C.yazar; p.company = C.kurum; p.title = baslik;
  const [bak, l144, l183] = await Promise.all([logoVeri('bakanlik.png', 1000), logoVeri('alo-144.png', 420), logoVeri('alo-183.png', 420)]);
  const LOGO = { 144: l144, 183: l183 };
  // Logolar slayt kalıbında durur: dosyada bir kez saklanır, her slaytta aynı yerde
  const kalip = (ad, l) => p.defineSlideMaster({ title: ad, background:{ color: C.beyaz }, objects: [{ image:{ x:X, y:0.34, w:2.91, h:0.66, data:bak } }, { line:{ x:3.8, y:0.34, w:0, h:0.66, line:{ color:C.cizgi, width:1 } } }].concat(l ? [{ image:{ x:11.95, y:0.24, w:0.78, h:0.71, data:l } }] : []) });
  kalip('GENEL'); kalip('ALO144', l144); kalip('ALO183', l183);
  const sayfalar = [];
  const S = { p, C, X, CW, AY };
  S.sayfa = (t, alt, hat) => {
    const s = p.addSlide({ masterName: hat === 144 ? 'ALO144' : hat === 183 ? 'ALO183' : 'GENEL' }); sayfalar.push(s);
    S.yaz(s, t, 4.0, 0.26, 7.6, 0.46, { fontSize:24, bold:true, color:C.koyu, valign:'middle' });
    S.yaz(s, alt, 4.0, 0.72, 7.6, 0.3, { color:C.gri, valign:'middle' });
    return s;
  };
  S.yaz = (s, t, x, y, w, h, o) => s.addText(t, Object.assign({ x, y, w, h, fontFace:C.yazi, fontSize:13, color:C.metin, margin:0, valign:'top' }, o));
  S.logo = (s, hat, x, y, w, h) => s.addImage({ data: LOGO[hat], x, y, w, h, altText:'ALO ' + hat });
  S.cizgi = (s, y, x, w, renk) => s.addShape('line', { x: x === undefined ? X : x, y, w: w === undefined ? CW : w, h:0, line:{ color: renk || C.koyu, width:1 } });
  S.sonuc = (s, t, renk) => S.yaz(s, t, X, 1.3, CW, 0.42, { fontSize:20, bold:true, color: renk || C.koyu, valign:'middle' });   // slaytın sonuç cümlesi
  S.uzunSonuc = (s, t) => S.yaz(s, t, X, 1.14, CW, 0.62, { fontSize: t.length > 215 ? 14 : t.length > 98 ? 16 : 20, bold:true, color:C.koyu, valign:'middle' });   // iki satıra sığan sonuç cümlesi
  S.altBaslik = (s, t, x, y, w) => S.yaz(s, t, x, y, w, 0.3, { fontSize:15, bold:true, color:C.koyu, valign:'middle' });
  S.buyukSayi = (s, v, ad, x, y, w, renk) => { S.yaz(s, v, x, y, w, 0.5, { fontSize:28, bold:true, color: renk || C.koyu, valign:'middle' }); S.yaz(s, ad, x, y + 0.52, w, 0.42, { fontSize:12, color:C.gri }); };
  S.kirmiziNot = (s, hedef, o) => S.yaz(s, [{ text:'Kırmızı: ', options:{ bold:true, color:C.kirmizi } }, { text:`hizmet seviyesi %${hedef} hedefinin altında` }], 8.7, 1.38, 4.03, 0.3, Object.assign({ fontSize:12, color:C.gri, align:'right' }, o));
  // Tablo: ince alt çizgili satırlar
  const yok = { type:'none' }, alt = { type:'solid', color:C.cizgi, pt:0.75 };
  S.hucre = (t, o) => ({ text: String(t), options: Object.assign({ border:[yok, yok, alt, yok] }, o) });
  S.baslikHucre = (t, o) => ({ text: String(t), options: Object.assign({ bold:true, color:C.koyu, border:[yok, yok, { type:'solid', color:C.koyu, pt:1.25 }, yok] }, o) });
  S.cizgisiz = (t, o) => ({ text: String(t), options: Object.assign({ border:[yok, yok, yok, yok] }, o) });
  S.tablo = (s, satirlar, o) => s.addTable(satirlar, Object.assign({ fontFace:C.yazi, fontSize:13, color:C.metin, valign:'middle', margin:[0, 0.06, 0, 0.06] }, o));
  S.deger = (s, satirlar, x, y, w, o) => { o = o || {}; S.tablo(s, satirlar.map(r => [S.hucre(r[0], { color:C.metin, fontSize: o.ad || 13 }), S.hucre(r[1], { align:'right', bold:true, color: o.renk || C.koyu, fontSize: o.punto || 16 })]), { x, y, w, colW:[w - (o.sag || 1.25), o.sag || 1.25], rowH: o.rowH || 0.42 }); };
  // Grafik: sade çubuk (eksen yok, sayı üstünde)
  S.cubuk = (s, etiket, deger, o) => s.addChart(p.charts.BAR, o.seriler || [{ name:o.ad, labels:etiket, values:deger }], Object.assign({ barDir:'col', barGapWidthPct:45, chartColors:[C.koyu], valAxisHidden:true, valAxisMinVal:0, valGridLine:{ style:'none' }, catGridLine:{ style:'none' }, catAxisLineShow:false,
    catAxisLabelFontFace:C.yazi, catAxisLabelFontSize:12, catAxisLabelColor:C.metin, showLegend:false, showTitle:false, showValue:true, dataLabelPosition:'outEnd', dataLabelFormatCode:'#,##0', dataLabelFontFace:C.yazi, dataLabelFontSize:13, dataLabelFontBold:true, dataLabelColor:C.koyu, altText:o.ad }, o));
  S.yatay = (s, etiket, deger, o) => S.cubuk(s, etiket, deger, Object.assign({ barDir:'bar', catAxisOrientation:'maxMin', barGapWidthPct:40, catAxisLabelFontSize:13 }, o));
  S.cizgiGrafik = (s, etiket, seriler, o) => s.addChart(p.charts.LINE, seriler.map(q => ({ name:q.ad, labels:etiket, values:q.v })), Object.assign({ chartColors:C.seri, lineSize:2.5, lineDataSymbolSize:6, catAxisLabelFontFace:C.yazi, catAxisLabelFontSize:12, catAxisLabelColor:C.metin, valAxisLabelFontFace:C.yazi, valAxisLabelFontSize:11, valAxisLabelColor:C.gri, valGridLine:{ color:C.izgara, size:0.75 }, valAxisLineShow:false, catGridLine:{ style:'none' }, showLegend:true, legendPos:'t', legendFontFace:C.yazi, legendFontSize:12, legendColor:C.metin }, o));
  // Aylık çubuk + altında aylarla hizalı satırlar. satir: [{ ad, v:[…], f:yazıcı, k:kırmızı mı }]
  S.ayBlok = (s, { y, h, etiket, deger, renk, bicim, ad, satir }) => {
    const sol = 1.75, cw = CW - sol, n = etiket.length;
    S.cubuk(s, etiket, deger, { ad, x: X + sol, y, w: cw, h, chartColors: renk, catAxisHidden:true, dataLabelFormatCode: bicim || '#,##0', barGapWidthPct: n < 5 ? 120 : 45, layout:{ x:0, y:0.02, w:1, h:0.97 } });
    S.yaz(s, ad, X, y + h - 0.55, sol - 0.1, 0.5, { fontSize:12, bold:true, color:C.koyu, valign:'bottom' });
    const T = [[S.cizgisiz(''), ...etiket.map(a => S.cizgisiz(a, { bold:true, color:C.koyu, align:'center' }))]];
    satir.forEach(r => T.push([S.cizgisiz(r.ad, { bold:true, color:C.koyu }), ...r.v.map(v => { const k = r.k && dolu(v) && r.k(v); return S.cizgisiz(r.f(v), { align:'center', color: k ? C.kirmizi : C.metin, bold: !!k }); })]));
    S.tablo(s, T, { x:X, y: y + h + 0.02, w:CW, colW:[sol, ...etiket.map(() => cw / n)], rowH:0.31, fontSize:12, margin:0 });
  };
  S.harita = async (s, { renk, yuk, x, y, w, ad }) => { const h = await haritaCiz(renk, yuk || 791); s.addImage({ data:h.data, x, y, w, h: w * (yuk || 791) / 1512, altText: ad }); return { yer:h.yer, k: w / 1512 }; };
  const numarala = () => sayfalar.splice(0).forEach((s, i, a) => S.yaz(s, `${i + 1} / ${a.length}`, 11.73, 7.08, 1, 0.25, { fontSize:10, color:C.gri, align:'right' }));
  S.bitir = async () => { numarala(); return await p.write({ outputType:'arraybuffer' }); };
  S.indir = async fileName => { numarala(); await p.writeFile({ fileName }); };
  return S;
}
window.AloSunum = { ac, BICIM: C, AY, HEDEF: 80, dolu, sayi, sabit, yuzde, iyelik, iyelikte, tamlayan, de, den, ve, kucuk, bin };
})();
