/* Dahiliye Devir - PDF ve Word dışa aktarma. Dosyalar cihazda üretilir, başka bir sunucuya gönderilmez. */
var AKTAR = (function () {
  'use strict';
  var RAD = { K: 'KIRMIZI', S: 'SARI', Y: 'YEŞİL' }, ZEMIN = { K: 'F9DAD7', S: 'FFF1C9', Y: 'DDF0E4' }, BAD = {}, KAT = {};
  DEVIR.BAYRAK.forEach(function (b) { BAD[b.id] = b.ad; }); DEVIR.KATLAR.forEach(function (k) { KAT[k.id] = k; });
  var tarih = function (g) { return g.slice(8, 10) + '.' + g.slice(5, 7) + '.' + g.slice(0, 4); }, zaman = function (z) { return z ? tarih(z) + ' ' + z.slice(11, 16) : ''; };
  var satirla = function (L) { return L.filter(Boolean).join('\n'); };
  function onc(h, p) { return DEVIR.oncelik(h, (p.olcum || []).filter(function (o) { return o.hid === h.hid; }), p.simdi || Date.now()); }
  function karar(h, p, kim) { var o = onc(h, p), i = h.ind; if (!i && !h.yuk) return ''; return 'Otomatik risk: ' + RAD[o.oto] + '; devir önceliği: ' + RAD[o.renk] + (i ? '. ' + (o.gecerli ? 'Sarıya indirme' : 'Sona eren indirme') + ': ' + DEVIR.NEDEN[i.neden] + (i.aciklama ? ', ' + i.aciklama : '') + '; ' + kim(i.kim) + ', ' + tarih(i.gun) + ' ' + i.saat + '; ' + (o.gecerli ? 'yeniden değerlendirme ' + i.tekrar : o.bitti) : '') + (h.yuk ? '. Yükseltme: ' + h.yuk.aciklama + ', ' + kim(h.yuk.kim) + ' ' + h.yuk.saat : ''); }
  function parca(h, p) {
    var v = h.vital || {}, n = DEVIR.news(v), kim = function (k) { return (p.kisiler && p.kisiler[k]) || k || ''; };
    return {
      karar: karar(h, p, kim), renk: onc(h, p).renk, kim: h.oda + '  ' + h.bas + (h.yas ? ', ' + h.yas : ''), bayrak: DEVIR.tumBayrak(h).map(function (b) { return BAD[b]; }).join('; '), sari: DEVIR.sariBayrak(h).map(function (b) { return BAD[b]; }).join('; '), lab: DEVIR.labYazi(h), ek: [h.zorHava && 'ZOR HAVA YOLU', h.diyaliz && 'Kronik hemodiyaliz hastası' + (h.hdn ? ' (' + h.hdn + ')' : ''), h.plan && 'Kötüleşirse: ' + DEVIR.PLAN[h.plan]].filter(Boolean).join('; '),
      vital: [['TA', v.ta], ['Nabız', v.nabiz], ['Solunum', v.ss], ['SpO₂', v.spo2 && '%' + v.spo2], ['O₂', v.o2], ['Ateş', v.ates], ['Şeker', v.seker], ['Bilinç', v.bilinc]].filter(function (x) { return x[1]; }).map(function (x) { return x[0] + ' ' + x[1]; }), saat: v.saat || '',
      news: n ? 'NEWS2: ' + (n.eksik.length ? 'en az ' : '') + n.puan : '', isler: h.isler.map(function (x, i) { var t = (p.yapilan || {})[h.hid + '|' + i]; return (t ? '[Yapıldı ' + t.saat + '] ' : '') + (x.s ? x.s + '  ' : '') + x.is + (t && t.sonuc ? ': ' + t.sonuc : ''); }).join('\n'), eger: h.eger.map(function (x) { return x.e + ' → ' + x.y; }).join('\n'),
      not: p.notlar.filter(function (x) { return x.hid === h.hid; }).map(function (x) { return x.saat + ' ' + x.metin + ' (' + kim(x.kim) + ')'; }).concat((p.olcum || []).filter(function (o) { return o.hid === h.hid; }).map(function (o) { var w = o.vital, n = DEVIR.news(w); return o.saat + ' vital: ' + [n && 'NEWS2 ' + (n.eksik.length ? 'en az ' : '') + n.puan, w.ta && 'TA ' + w.ta, w.nabiz && 'nabız ' + w.nabiz, w.ss && 'solunum ' + w.ss, w.spo2 && 'SpO₂ %' + w.spo2, w.ates && 'ateş ' + w.ates, DEVIR.labYazi({ lab: o.lab || {} })].filter(Boolean).join(', ') + (o.deger ? '; ' + o.deger.saat + ' değerlendirme: ' + o.deger.metin : o.uyari.length ? '; UYARI AÇIK' : ''); })).join('\n'), eksik: DEVIR.eksikler(h).map(function (x) { return x.ad; }).join(', '), yazan: kim(h.yazan) + (h.zaman ? ', ' + h.zaman : ''),
      yatis: h.yatis ? tarih(h.yatis) : ''
    };
  }
  // Tek içerik modeli: hem PDF hem Word bundan üretilir.
  function belge(p, hid) {
    var d = p.devir, kim = function (k) { return (p.kisiler && p.kisiler[k]) || k || ''; }, o = { K: 0, S: 1, Y: 2, '': 3 };
    var L = p.hastalar.filter(function (h) { return !h.cikti && h.guncel && (!hid || h.hid === hid); }).sort(function (a, b) { return o[onc(a, p).renk] - o[onc(b, p).renk] || a.oda.localeCompare(b.oda, 'tr', { numeric: true }); });
    var m = { yatay: !hid, baslik: (hid ? 'Hasta Devir Notu' : 'Servis Devir Notu') + (d.durum === 'taslak' ? ' (TASLAK, onaylanmadı)' : ''), alt: 'RTEÜ Tıp Fakültesi, İç Hastalıkları Anabilim Dalı', ust: [
      ['Kat', KAT[d.kat].ad], ['Devir', DEVIR.VARDIYA[d.vardiya] + ', ' + tarih(d.gun)], ['Devir veren', d.gonderen ? kim(d.gonderen) + ', ' + zaman(d.gonderim) : 'Onay yok'], ['Devir alan', d.alan ? kim(d.alan) + ', ' + zaman(d.teslim) : 'Onay yok']] };
    if (hid) {
      var h = L[0], x = parca(h, p); m.ust.unshift(['Hasta', x.kim + (x.yatis ? ' (yatış ' + x.yatis + ')' : '')]);
      m.gen = [22, 78]; m.sutun = null; m.satir = [['Devir önceliği', RAD[x.renk], x.renk], ['Otomatik risk ve hekim kararı', x.karar], ['Tanı ve yatış nedeni', h.tani], ['Güvenlik / bazal durum', x.ek], ['Kırmızı ölçüt', x.bayrak], ['Sarı ölçüt', x.sari], ['İvedi değerlendirme', h.ivedi], ['Kırmızı kapatma gerekçesi', h.kapatma], ['Son vital bulgular' + (x.saat ? '\n(saat ' + x.saat + ')' : ''), satirla([x.vital.join('   ') || 'Girilmedi', x.news])], ['Laboratuvar' + (h.lab && h.lab.saat ? '\n(saat ' + h.lab.saat + ')' : ''), x.lab], ['Şu anki durum ve yapılanlar', h.durum], ['Haber verilen', h.haber], ['Yapılacaklar', x.isler], ['Ne olursa, ne yapılacak', x.eger], ['Alerji ve dikkat', h.alerji], ['Ek notlar', x.not], ['Yazan', x.yazan], ['Eksik alanlar', x.eksik]].filter(function (r) { return r[1]; }).map(function (r) { return { h: [r[0], r[1]], z: r[2] ? ZEMIN[r[2]] : '' }; });
    } else {
      m.ust.push(['Hasta sayısı', d.k + ' kırmızı, ' + d.s + ' sarı, ' + d.y + ' yeşil']);
      m.gen = [11, 27, 14, 18, 19, 11]; m.sutun = ['Hasta', 'Tanı, bayrak ve durum', 'Vital ve lab', 'Yapılacaklar', 'Ne olursa, ne yapılacak', 'Alerji, dikkat'];
      m.satir = L.map(function (h) { var x = parca(h, p); return { z: ZEMIN[x.renk], h: [x.kim + '\n' + RAD[x.renk], satirla([x.karar, h.tani, x.ek, x.bayrak && 'Kırmızı: ' + x.bayrak, x.sari && 'Sarı: ' + x.sari, h.ivedi && 'İvedi değerlendirme: ' + h.ivedi, h.kapatma && 'Kırmızı kapatma: ' + h.kapatma, h.durum, h.haber && 'Haber verilen: ' + h.haber, x.not && 'Ek not: ' + x.not]), satirla([x.saat, x.vital.join(', ') || 'Girilmedi', x.news, x.lab]), x.isler, x.eger, h.alerji] }; });
    }
    m.son = 'Hasta bilgisi içerir; yetkisiz kişilerle ve mesaj gruplarında paylaşılmaz. Resmî kayıt HBYS’dedir.';
    m.dosya = ('Devir_' + (hid ? 'oda-' + L[0].oda : d.kat + '-kat') + '_' + d.gun + '_' + d.vardiya).replace(/[^\w.-]+/g, '-');
    return m;
  }

  /* ---- PDF ---- */
  var yuklenen = {};
  function yukle(u) { return yuklenen[u] = yuklenen[u] || new Promise(function (t, r) { var s = document.createElement('script'); s.src = u; s.onload = t; s.onerror = function () { delete yuklenen[u]; r(new Error('PDF bileşeni yüklenemedi. Bağlantıyı kontrol edip yeniden deneyin.')); }; document.head.appendChild(s); }); }
  function pdf(m) {
    return yukle('kutuphane/jspdf.umd.min.js').then(function () { return Promise.all([yukle('kutuphane/jspdf.plugin.autotable.min.js'), yukle('kutuphane/yazi.js')]); }).then(function () {
      var d = new window.jspdf.jsPDF({ orientation: m.yatay ? 'landscape' : 'portrait', unit: 'mm', format: 'a4', compress: true }), W = d.internal.pageSize.getWidth(), H = d.internal.pageSize.getHeight(), k = 12, T = W - 2 * k;
      ['normal', 'bold'].forEach(function (s) { d.addFileToVFS(s + '.ttf', window.DEVIR_YAZI[s]); d.addFont(s + '.ttf', 'Devir', s); });
      var temiz = function (x) { return String(x).replace(/[^\n\u0020-\u024F\u0370-\u03FF\u2010-\u2044\u2070-\u209F\u20BA\u2190-\u2193\u2212\u2248\u2260-\u2265\u2610-\u2612\u2713]/g, '?'); };
      d.setProperties({ title: m.baslik }); d.setFont('Devir', 'bold'); d.setFontSize(15); d.text(m.baslik, k, 16); d.setFont('Devir', 'normal'); d.setFontSize(9.5); d.text(m.alt, k, 21.5);
      var ortak = { font: 'Devir', fontSize: m.yatay ? 8.5 : 10.5, cellPadding: m.yatay ? 1.6 : 2.4, textColor: 20, lineColor: 150, lineWidth: 0.15, overflow: 'linebreak', valign: 'top' };
      var ustS = [], es = m.yatay ? 3 : 2; for (var i = 0; i < m.ust.length; i += es) ustS.push([].concat.apply([], m.ust.slice(i, i + es).map(function (u) { return [{ content: u[0], styles: { fontStyle: 'bold' } }, temiz(u[1])]; })));
      d.autoTable({ startY: 25, margin: { left: k, right: k }, theme: 'plain', styles: Object.assign({}, ortak, { fontSize: 9.5, cellPadding: 0.8, lineWidth: 0 }), body: ustS });
      var gen = {}; m.gen.forEach(function (g, j) { gen[j] = { cellWidth: T * g / 100 }; if (j === 0) gen[j].fontStyle = 'bold'; });
      d.autoTable({ startY: d.lastAutoTable.finalY + 3, margin: { left: k, right: k, bottom: 14, top: 12 }, theme: 'grid', styles: ortak, headStyles: { fillColor: [31, 78, 121], textColor: 255, fontStyle: 'bold' }, columnStyles: gen, rowPageBreak: 'avoid', head: m.sutun ? [m.sutun] : undefined,
        body: m.satir.map(function (r) { return r.h.map(function (c, j) { var o = { content: temiz(c || '') }; if (r.z && (!m.yatay || j === 0)) o.styles = { fillColor: '#' + r.z }; return o; }); }) });
      var n = d.getNumberOfPages(); for (var s = 1; s <= n; s++) { d.setPage(s); d.setFont('Devir', 'normal'); d.setFontSize(8); d.text(m.son, k, H - 7); d.text(s + ' / ' + n, W - k, H - 7, { align: 'right' }); }
      return d.output('blob');
    });
  }

  /* ---- Word (.docx) ---- */
  var x = function (s) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  function zip(D) { // sıkıştırmasız ZIP
    var tb = [], i, j, c; for (i = 0; i < 256; i++) { c = i; for (j = 0; j < 8; j++) c = c & 1 ? c >>> 1 ^ 0xEDB88320 : c >>> 1; tb[i] = c >>> 0; }
    var crc = function (b) { var r = 0xFFFFFFFF; for (var q = 0; q < b.length; q++) r = tb[(r ^ b[q]) & 255] ^ r >>> 8; return (r ^ 0xFFFFFFFF) >>> 0; }, E = new TextEncoder(), P = [], M = [], yer = 0, n = 0;
    var bas = function (uz, L) { var a = new DataView(new ArrayBuffer(uz)), o = 0; L.forEach(function (t) { t[0] === 4 ? a.setUint32(o, t[1], true) : a.setUint16(o, t[1], true); o += t[0]; }); return new Uint8Array(a.buffer); };
    Object.keys(D).forEach(function (ad) { var b = E.encode(D[ad]), a = E.encode(ad), k = crc(b), g = [[2, 20], [2, 0x800], [2, 0], [2, 0], [2, 0x5C21], [4, k], [4, b.length], [4, b.length], [2, a.length], [2, 0]];
      P.push(bas(30, [[4, 0x04034b50]].concat(g)), a, b); M.push(bas(46, [[4, 0x02014b50], [2, 20]].concat(g, [[2, 0], [2, 0], [2, 0], [4, 0], [4, yer]])), a); yer += 30 + a.length + b.length; n++; });
    var mu = M.reduce(function (t, b) { return t + b.length; }, 0); return P.concat(M, [bas(22, [[4, 0x06054b50], [2, 0], [2, 0], [2, n], [2, n], [4, mu], [4, yer], [2, 0]])]);
  }
  function docx(m) {
    var W = m.yatay ? 15138 : 10206, sz = m.yatay ? 17 : 21;
    var r = function (t, b, s, c) { return '<w:r><w:rPr>' + (b ? '<w:b/>' : '') + (c ? '<w:color w:val="' + c + '"/>' : '') + '<w:sz w:val="' + s + '"/></w:rPr><w:t xml:space="preserve">' + x(t) + '</w:t></w:r>'; };
    var pr = function (ic, a, ek) { return '<w:p><w:pPr>' + (ek || '') + '<w:spacing w:before="0" w:after="' + a + '"/></w:pPr>' + ic + '</w:p>'; };
    var hc = function (t, w, o) { return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (o.z ? '<w:shd w:val="clear" w:color="auto" w:fill="' + o.z + '"/>' : '') + '</w:tcPr>' + String(t || '').split('\n').map(function (l) { return pr(r(l, o.b, sz, o.c), 20); }).join('') + '</w:tc>'; };
    var gen = m.gen.map(function (g) { return Math.round(W * g / 100); }), top = gen.reduce(function (a, b) { return a + b; }, 0), kn = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (k) { return '<w:' + k + ' w:val="single" w:sz="4" w:space="0" w:color="969696"/>'; }).join('');
    var tr = function (ic, bas) { return '<w:tr><w:trPr><w:cantSplit/>' + (bas ? '<w:tblHeader/>' : '') + '</w:trPr>' + ic + '</w:tr>'; };
    var govde = pr(r(m.baslik, 1, 32), 20, '<w:pStyle w:val="Heading1"/>') + pr(r(m.alt, 0, 19), 100) + m.ust.map(function (u) { return pr(r(u[0] + ': ', 1, 20) + r(u[1], 0, 20), 20); }).join('') + pr('', 60) +
      '<w:tbl><w:tblPr><w:tblW w:w="' + top + '" w:type="dxa"/><w:tblBorders>' + kn + '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="50" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="50" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + gen.map(function (g) { return '<w:gridCol w:w="' + g + '"/>'; }).join('') + '</w:tblGrid>' +
      (m.sutun ? tr(m.sutun.map(function (s, j) { return hc(s, gen[j], { b: 1, z: '1F4E79', c: 'FFFFFF' }); }).join(''), 1) : '') + m.satir.map(function (s) { return tr(s.h.map(function (c, j) { return hc(c, gen[j], { b: j === 0, z: s.z && (!m.yatay || j === 0) ? s.z : '' }); }).join('')); }).join('') + '</w:tbl>' + pr('', 0) +
      '<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz ' + (m.yatay ? 'w:w="16838" w:h="11906" w:orient="landscape"' : 'w:w="11906" w:h="16838"') + '/><w:pgMar w:top="850" w:right="850" w:bottom="850" w:left="850" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr>';
    var ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"', b = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', o = 'http://schemas.openxmlformats.org/', ct = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
    var alan = function (t) { return '<w:r><w:rPr><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:sz w:val="16"/></w:rPr><w:instrText xml:space="preserve"> ' + t + ' </w:instrText></w:r><w:r><w:rPr><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r>'; };
    return Promise.resolve(new Blob(zip({
      '[Content_Types].xml': b + '<Types xmlns="' + o + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="' + ct + 'document.main+xml"/><Override PartName="/word/styles.xml" ContentType="' + ct + 'styles+xml"/><Override PartName="/word/footer1.xml" ContentType="' + ct + 'footer+xml"/></Types>',
      '_rels/.rels': b + '<Relationships xmlns="' + o + 'package/2006/relationships"><Relationship Id="rId1" Type="' + o + 'officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
      'word/document.xml': b + '<w:document ' + ns + '><w:body>' + govde + '</w:body></w:document>',
      'word/footer1.xml': b + '<w:ftr ' + ns + '>' + pr(r(m.son + '   Sayfa ', 0, 16) + alan('PAGE') + r(' / ', 0, 16) + alan('NUMPAGES'), 0) + '</w:ftr>',
      'word/styles.xml': b + '<w:styles ' + ns + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:sz w:val="20"/><w:lang w:val="tr-TR"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:outlineLvl w:val="0"/></w:pPr></w:style></w:styles>',
      'word/_rels/document.xml.rels': b + '<Relationships xmlns="' + o + 'package/2006/relationships"><Relationship Id="rId1" Type="' + o + 'officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="' + o + 'officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>'
    }), { type: ct + 'document' }));
  }
  function indir(blob, ad) { var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = ad; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
  return { belge: belge, yap: function (p, hid, tur) { var m = belge(p, hid); return (tur === 'pdf' ? pdf(m) : docx(m)).then(function (b) { indir(b, m.dosya + '.' + tur); return m.dosya + '.' + tur; }); } };
})();
