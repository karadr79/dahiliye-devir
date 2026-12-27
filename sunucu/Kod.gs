/* Dahiliye Devir - ortak çekirdek.
   Aynı kurallar hem sunucuda (Google Apps Script) hem deneme modunda (tarayıcı) çalışır. */
var DEVIR = (function () {
  'use strict';
  var KATLAR = [
    { id: '1', ad: '1. kat: Onkoloji servisi', kisa: 'Onkoloji' },
    { id: '2', ad: '2. kat: Dahiliye servisi', kisa: 'Dahiliye' },
    { id: '3', ad: '3. kat: Yan dallar servisi', kisa: 'Yan dallar' },
    { id: '4', ad: '4. kat: Dahiliye YBÜ', kisa: 'Dahiliye YBÜ' }
  ];
  var VARDIYA = { aksam: 'Akşam devri', sabah: 'Sabah devri' };
  // Devir saatleri: sabah 08:00, akşam 17:00. Hafta sonu 24 saat nöbet: yalnızca sabah devri vardır.
  // Bu saatten sonra gönderilen devir "geç" sayılır. (30 dakika pay bırakılmıştır.)
  var AYAR = { aksamSon: '17:30', sabahSon: '08:30', haftaSonuAksam: false, oturumSaat: 12, indirmeSaat: 12, asistanArsivGun: 7 };

  /* Ölçütler. r: 'K' = acil değerlendirme veya müdahale gerektirir, 'S' = stabil ama yakın izlem gerektirir.
     oto: girilen değerlerden kendiliğinden işaretlenir. ivedi: hekim değerlendirmesi yazılmazsa hasta kırmızı kalır.
     Sayısal eşikler ve renkler kurum içinde onaylanmalıdır. */
  var G1 = 'Solunum ve dolaşım', G2 = 'Enfeksiyon ve nöroloji', G3 = 'Böbrek, metabolizma, karın', G4 = 'Genel durum ve destek', G5 = 'Bu kata özgü';
  var BAYRAK = [
    { id: 'solunum', r: 'K', g: G1, ad: 'Solunum yetmezliği veya belirgin solunum sıkıntısı', n: 'Solunum ≤ 8 veya ≥ 25/dk; SpO₂ ≤ %91 (Ölçek 2’de < %88 ya da oksijenle ≥ %97); yardımcı kas kullanımı, hızla artan O₂ ihtiyacı, akut pulmoner ödem' },
    { id: 'havayolu', r: 'K', g: G1, ad: 'Anafilaksi veya tehdit altındaki hava yolu', n: 'Larengeal ödem, hava yolunu tehdit eden anjiyoödem, stridor' },
    { id: 'dolasim', r: 'K', g: G1, ad: 'Dolaşım bozukluğu', n: 'Sistolik ≤ 90 veya ≥ 220 mmHg, OAB < 65 mmHg; bazale göre ≥ 40 mmHg düşüşle birlikte hipoperfüzyon, bilinç değişikliği veya instabilite; nabız ≤ 40 veya ≥ 131/dk; hemodinamiyi bozan bradikardi/taşikardi; akut hedef organ hasarı düşündüren hipertansiyon' },
    { id: 'perfuzyon', r: 'K', g: G1, ad: 'Hipoperfüzyon', n: 'Laktat ≥ 4 mmol/L veya klinik hipoperfüzyonla birlikte yükselen laktat' },
    { id: 'gogus', r: 'K', g: G1, ad: 'Akut koroner sendrom düşündüren göğüs ağrısı, yüksek riskli senkop, ciddi aritmi', n: 'Yeni gelişen semptomatik aritmi dahil' },
    { id: 'pe', r: 'K', g: G1, ad: 'Akut pulmoner emboli şüphesi', n: 'Solunumsal veya hemodinamik etkilenmeyle birlikte' },
    { id: 'kanama', r: 'K', g: G1, ad: 'Klinik olarak anlamlı aktif kanama', n: 'Son 24 saatte Hb’de ≥ 2 g/dL düşüşe aktif kanama, kanama şüphesi veya hemodinamik bozulma eşlik ediyorsa kırmızıdır' },
    { id: 'sepsis', r: 'K', g: G2, ad: 'Sepsis şüphesi', n: 'Enfeksiyon şüphesiyle yeni organ disfonksiyonu veya hipoperfüzyon; ateş ≤ 35 °C' },
    { id: 'fn', r: 'K', g: G2, ad: 'Nötropenik ateş veya nötropenik sepsis şüphesi', n: 'Nötrofil < 500/mm³ ya da 48 saatte bu düzeye inmesi bekleniyor; tek ölçüm ≥ 38,3 °C ya da 1 saat ≥ 38,0 °C. Sepsis şüphesinde ateş beklenmez' },
    { id: 'bilinc', r: 'K', g: G2, ad: 'Yeni bilinç değişikliği, nöbet veya nörolojik defisit', n: 'Yeni konfüzyon, uykuya meyil, GKS’de bazale göre ≥ 2 puan düşüş. Kronik ve değişmeyen durum sayılmaz' },
    { id: 'idrar', r: 'K', g: G3, ad: 'Yeni gelişen anüri veya komplikasyonlu oligüri', n: 'Klinik kötüleşme ya da komplikasyon eşlik ediyorsa. Kronik anürik diyaliz hastası sayılmaz' },
    { id: 'elektrolit', r: 'K', g: G3, ad: 'Kritik elektrolit bozukluğu', n: 'K⁺ ≤ 2,5 veya ≥ 6,0 (kronik hemodiyalizde ≥ 6,5); Na⁺ < 120 veya ≥ 160 mmol/L; düzeltilmiş Ca ≥ 14 mg/dL. EKG değişikliği, belirgin kas güçsüzlüğü, tetani, nöbet, ciddi nörolojik belirtili akut Na⁺ bozukluğu, ciddi belirtili hiperkalsemi veya hemodinamik bozulma varsa sayıya bakılmaz' },
    { id: 'asidoz', r: 'K', g: G3, ad: 'Ağır metabolik asidoz', n: 'pH ≤ 7,20 veya hızla derinleşen asidoz' },
    { id: 'nefro', r: 'K', g: G3, ad: 'Nefrolojik acil / acil diyaliz endikasyonu', n: 'Refrakter hiperkalemi veya asidoz, dirençli pulmoner ödem, üremik ensefalopati veya perikardit' },
    { id: 'seker', r: 'K', g: G3, ad: 'Ciddi hipoglisemi, DKA veya HHD şüphesi', n: 'Şeker < 54 mg/dL, bilinç değişikliği, tekrarlayan veya dirençli hipoglisemi' },
    { id: 'endokrin', r: 'K', g: G3, ad: 'Adrenal kriz, tiroid fırtınası veya miksödem koması şüphesi', n: '' },
    { id: 'batin', r: 'K', g: G3, ad: 'Akut batın', n: 'Periton irritasyonu, perforasyon veya mezenter iskemi şüphesi' },
    { id: 'news', r: 'K', oto: true, g: G4, ad: 'NEWS2 toplamı ≥ 7', n: '' },
    { id: 'ivedi', r: 'K', oto: true, g: G4, ad: 'İvedi hekim değerlendirmesi henüz yazılmadı', n: '' },
    { id: 'destek', r: 'K', g: G4, ad: 'Organ desteği alıyor', n: 'Vazopresör, inotrop, invaziv ventilasyon, akut solunum yetmezliği için NIV veya yüksek akım, sürekli diyaliz. Kronik ev tipi CPAP/BiPAP sayılmaz' },
    { id: 'ybu', r: 'K', g: G4, ad: 'Yoğun bakım endikasyonu var veya yatak bekliyor', n: '' },
    { id: 'komp', r: 'K', g: G4, ad: 'Girişim veya riskli infüzyon komplikasyonu', n: 'Kanama, perforasyon, pankreatit; infüzyonda instabilite, solunum depresyonu veya gerekli izlemin sağlanamaması' },
    { id: 'kotu', r: 'K', g: G4, ad: 'Hızla kötüleşen klinik tablo', n: 'Vital bulgular henüz eşiğe ulaşmamış olsa da' },
    { id: 'endise', r: 'K', g: G4, ad: '“Bu hasta iyi değil” endişesi', n: 'Hekim, hemşire veya yakını endişeli' },
    { id: 'onko', r: 'K', g: G5, kat: '1', ad: 'Onkolojik acil', n: 'Klinik tümör lizis, ağır veya semptomatik hiperkalsemi, spinal kord basısı şüphesi, solunumsal/nörolojik etkilenmeli VKSS, ciddi infüzyon reaksiyonu, hiperviskozite, lökostaz' },
    { id: 'gis', r: 'K', g: G5, kat: '2', ad: 'Akut karaciğer yetmezliği, ilerleyen ensefalopati veya ciddi GİS kanaması', n: 'Yeni ya da ilerleyen hepatik ensefalopati; aktif veya tekrarlayan kanama' },
    { id: 'hava', r: 'K', g: G5, kat: '4', ad: 'Artan organ desteği, yeniden entübasyon riski veya ekstübasyon sonrası solunum sıkıntısı', n: '' },

    { id: 's_news', r: 'S', oto: true, ivedi: true, g: G4, ad: 'NEWS2 toplamı 5-6', n: '' },
    { id: 's_khd', r: 'S', oto: true, ivedi: true, g: G3, ad: 'Kronik hemodiyalizde K⁺ 6,0-6,4 mmol/L', n: '' },
    { id: 's_seker', r: 'S', oto: true, g: G3, ad: 'Hipoglisemi (54-69 mg/dL): protokolü hemen başlatın', n: '' },
    { id: 's_ta', r: 'S', oto: true, g: G1, ad: 'Sistolik TA’da bazale göre ≥ 40 mmHg düşüş', n: 'Ölçümü yineleyerek doğrulayın. Hipoperfüzyon, bilinç değişikliği veya hemodinamik instabilite varsa hasta kırmızıdır; “dolaşım bozukluğu” ölçütünü işaretleyin.' },
    { id: 's_hb', r: 'S', oto: true, g: G1, ad: 'Son 24 saatte Hb’de ≥ 2 g/dL düşüş', n: 'Hemodilüsyon ve örnekleme hatasını dışlayın. Aktif kanama, kanama şüphesi veya hemodinamik bozulma varsa hasta kırmızıdır; “aktif kanama” ölçütünü işaretleyin.' },
    { id: 's_elek', r: 'S', g: G3, ad: 'Yakın izlem gerektiren elektrolit bozukluğu', n: 'K⁺ > 2,5 ve < 3,0 ya da 5,5-5,9; Na⁺ 120-124 veya 150-159 mmol/L; düzeltilmiş Ca 12 - < 14 mg/dL; asemptomatik belirgin hipokalsemi' },
    { id: 's_ates', r: 'S', g: G2, ad: 'Ateş veya titreme, organ disfonksiyonu yok', n: 'Ateş ≥ 38,0 °C' },
    { id: 's_idrar', r: 'S', g: G3, ad: 'İzole oligüri', n: 'En az 6 saattir < 0,5 mL/kg/saat; akut böbrek hasarı açısından erken uyarıdır' },
    { id: 's_inf', r: 'S', g: G4, ad: 'Stabil, protokole uygun riskli infüzyon', n: 'İnsülin, heparin, potasyum, opioid veya sedatif' },
    { id: 's_ybu', r: 'S', g: G4, ad: 'Son 24 saatte yoğun bakımdan çıktı, stabil', n: '' },
    { id: 's_yeni', r: 'S', g: G4, ad: 'Tanısı veya tedavi planı netleşmemiş, stabil', n: '' },
    { id: 's_islem', r: 'S', g: G4, ad: 'Yüksek riskli girişim sonrası, stabil', n: 'Böbrek veya karaciğer biyopsisi, polipektomi, EMR/ESD, sfinkterotomili ERCP, dilatasyon, varis tedavisi, PEG, EUS ile örnekleme. Tanısal endoskopi ve rutin mukozal biyopsi sayılmaz' },
    { id: 's_kanama', r: 'S', g: G1, ad: 'Son 48 saatte kanadı, şu an stabil', n: '' },
    { id: 's_hava', r: 'S', g: G5, kat: '4', ad: 'Ekstübasyon sonrası, stabil', n: '' }
  ];
  var ROL = { asistan: 'Asistan / Rotasyoner', intern: 'İntern', hoca: 'Öğretim Üyesi / Uzman', yonetici: 'Yönetici' };
  var YERLER = { '1': 'Onkoloji', '2': 'Dahiliye', '3': 'Yan dallar', '4': 'Dahiliye YBÜ', diger: 'Diğer' };

  /* ---- yardımcılar ---- */
  function sha(s) {
    var u = unescape(encodeURIComponent(s)), i, j, w = [], b = [], l = u.length, H = [], K = [], p = 2, n = 0;
    var kok = function (x, e) { return (Math.pow(x, e) - Math.floor(Math.pow(x, e))) * 4294967296 | 0; };
    while (n < 64) { var asal = true; for (i = 2; i * i <= p; i++) if (p % i === 0) { asal = false; break; } if (asal) { if (n < 8) H[n] = kok(p, 0.5); K[n++] = kok(p, 1 / 3); } p++; }
    for (i = 0; i < l; i++) b[i >> 2] |= u.charCodeAt(i) << (24 - i % 4 * 8);
    b[l >> 2] |= 0x80 << (24 - l % 4 * 8); var N = ((l + 8 >> 6) + 1) * 16; b[N - 1] = l * 8;
    var r = function (x, k) { return x >>> k | x << 32 - k; };
    for (i = 0; i < N; i += 16) {
      var h = H.slice();
      for (j = 0; j < 64; j++) {
        w[j] = j < 16 ? b[i + j] | 0 : (r(w[j - 2], 17) ^ r(w[j - 2], 19) ^ w[j - 2] >>> 10) + w[j - 7] + (r(w[j - 15], 7) ^ r(w[j - 15], 18) ^ w[j - 15] >>> 3) + w[j - 16] | 0;
        var t = h[7] + (r(h[4], 6) ^ r(h[4], 11) ^ r(h[4], 25)) + (h[4] & h[5] ^ ~h[4] & h[6]) + K[j] + w[j] | 0;
        var q = (r(h[0], 2) ^ r(h[0], 13) ^ r(h[0], 22)) + (h[0] & h[1] ^ h[0] & h[2] ^ h[1] & h[2]) | 0;
        h = [t + q | 0, h[0], h[1], h[2], h[3] + t | 0, h[4], h[5], h[6]];
      }
      for (j = 0; j < 8; j++) H[j] = H[j] + h[j] | 0;
    }
    return H.map(function (x) { return ('0000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
  }
  function sifreTur(p, tuz, tur) { var h = tuz + ':' + p; for (var i = 0; i < tur; i++) h = sha(h + tuz); return h; }
  function yerel(ms) { return new Date(ms + 10800000).toISOString(); } // Türkiye saati (UTC+3, sabit)
  function gun(ms) { return yerel(ms).slice(0, 10); }
  function saat(ms) { return yerel(ms).slice(11, 16); }
  function gunEkle(g, n) { return new Date(Date.parse(g + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10); }
  function haftaSonu(g) { var d = new Date(g + 'T00:00:00Z').getUTCDay(); return d === 0 || d === 6; }
  function hata(m, kod) { var e = new Error(m); e.kod = kod || 'gecersiz'; return e; }
  function metin(x, n) { return String(x == null ? '' : x).replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, n || 300); }
  function sayi(x) { var v = parseFloat(String(x == null ? '' : x).replace(',', '.')); return isFinite(v) ? v : null; }
  var BOS = /^(-+|\.+|yok|stabil|ozellik yok|ozelligi yok|sorun yok|normal|ayni|takip|bakarsin|bir sey olursa bakarsin|olursa bakarsin)$/;
  function anlamli(s) {
    var t = String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[.,!]+$/g, '').trim();
    return t.length > 1 && !BOS.test(t);
  }
  function kimlikDenetle(o) {
    if (/\d{11}/.test(JSON.stringify(o).replace(/(\d)[ .\-](?=\d)/g, '$1'))) throw hata('11 haneli numara (TC kimlik veya telefon) yazılamaz. Lütfen silin.');
  }

  /* ---- NEWS2 (Royal College of Physicians, 2017) ----
     Eksik ölçüm varsa toplam en az değerdir. Gebede ve 16 yaş altında kullanılmaz. */
  var KRONIK = 'Kronik konfüzyon, bazalinde';
  function oksijen(v) { var o = String(v.o2 || '').trim().toLocaleLowerCase('tr'); return !o ? null : !/^(yok|oda|hava|almıyor|0$|-$)/.test(o); }
  function news(v) {
    var p = 0, uc = false, e = [], n = 0, ek = function (ad, x, f) { if (x == null) { e.push(ad); return; } var k = f(x); n++; p += k; if (k === 3) uc = true; }, o = oksijen(v);
    ek('solunum', sayi(v.ss), function (x) { return x <= 8 ? 3 : x <= 11 ? 1 : x <= 20 ? 0 : x <= 24 ? 2 : 3; });
    ek('SpO₂', sayi(v.spo2), function (x) {
      if (!v.hiperkapni) return x <= 91 ? 3 : x <= 93 ? 2 : x <= 95 ? 1 : 0;
      return x <= 83 ? 3 : x <= 85 ? 2 : x <= 87 ? 1 : x <= 92 || !o ? 0 : x <= 94 ? 1 : x <= 96 ? 2 : 3; });
    ek('oksijen', o, function (x) { return x ? 2 : 0; });
    ek('TA', sayi(v.ta), function (x) { return x <= 90 ? 3 : x <= 100 ? 2 : x <= 110 ? 1 : x <= 219 ? 0 : 3; });
    ek('nabız', sayi(v.nabiz), function (x) { return x <= 40 ? 3 : x <= 50 ? 1 : x <= 90 ? 0 : x <= 110 ? 1 : x <= 130 ? 2 : 3; });
    ek('bilinç', v.bilinc || null, function (x) { return x === 'Uyanık' || x === KRONIK ? 0 : 3; });
    ek('ateş', sayi(v.ates), function (x) { return x <= 35 ? 3 : x <= 36 ? 1 : x <= 38 ? 0 : x <= 39 ? 1 : 2; });
    return n ? { puan: p, uc: uc, eksik: e } : null;
  }

  /* ---- hasta kuralları ---- */
  function oab(v) { var m = /^\s*(\d{2,3})\s*[\/\-]\s*(\d{2,3})/.exec(String(v.ta || '')); return m ? Math.round((+m[1] + 2 * +m[2]) / 3) : null; }
  // Girilen vital ve laboratuvar değerlerinden çıkan ölçütler. Girilmeyen değer normal sayılmaz; yalnızca ölçüt üretmez.
  function otoBayrak(h) {
    var v = h.vital || {}, l = h.lab || {}, b = [], ss = sayi(v.ss), sp = sayi(v.spo2), ta = sayi(v.ta), bz = sayi(v.bazalTa), nb = sayi(v.nabiz), at = sayi(v.ates), sk = sayi(v.seker), m = oab(v);
    var k = sayi(l.k), na = sayi(l.na), ca = sayi(l.ca), ph = sayi(l.ph), lk = sayi(l.laktat), hb = sayi(l.hb), hb0 = sayi(l.hb0), hd = h.diyaliz === true, ek = function (x) { if (b.indexOf(x) < 0) b.push(x); };
    if (ss != null && (ss <= 8 || ss >= 25) || sp != null && (v.hiperkapni ? sp < 88 || sp >= 97 && oksijen(v) : sp <= 91)) ek('solunum');
    if (ta != null && (ta <= 90 || ta >= 220) || m != null && m < 65 || nb != null && (nb <= 40 || nb >= 131)) ek('dolasim');
    if (ta != null && bz != null && bz - ta >= 40) ek('s_ta');
    if (v.bilinc && v.bilinc !== 'Uyanık' && v.bilinc !== KRONIK) ek('bilinc');
    if (at != null && at <= 35) ek('sepsis'); else if (at != null && at >= 38) ek('s_ates');
    if (sk != null && sk < 54) ek('seker'); else if (sk != null && sk < 70) ek('s_seker');
    if (lk != null && lk >= 4) ek('perfuzyon'); if (ph != null && ph <= 7.2) ek('asidoz');
    if (k != null) { if (k <= 2.5 || k >= (hd ? 6.5 : 6)) ek('elektrolit'); else if (hd && k >= 6) ek('s_khd'); else if (k < 3 || !hd && k >= 5.5) ek('s_elek'); }
    if (na != null) { if (na < 120 || na >= 160) ek('elektrolit'); else if (na < 125 || na >= 150) ek('s_elek'); }
    if (ca != null) { if (ca >= 14) ek('elektrolit'); else if (ca >= 12) ek('s_elek'); }
    if (hb != null && hb0 != null && hb0 - hb >= 1.999) ek('s_hb');
    var nw = news(v); if (nw && nw.puan >= 7) ek('news'); else if (nw && nw.puan >= 5) ek('s_news');
    return b;
  }
  function vitalBayrak(v) { return otoBayrak({ vital: v }); }
  function secili(h) { var s = {}, o = {}; BAYRAK.forEach(function (b) { o[b.id] = b; }); (h.bayrak || []).filter(function (x) { return o[x] && !o[x].oto; }).concat(otoBayrak(h)).forEach(function (x) { s[x] = 1; }); if (h.zorHava) s.zorHava = 1; return s; }
  function sariBayrak(h) { var s = secili(h); return BAYRAK.filter(function (b) { return b.r === 'S' && s[b.id]; }).map(function (b) { return b.id; }); }
  function ivediGerek(h) { var s = secili(h); return BAYRAK.some(function (b) { return b.ivedi && s[b.id]; }); }
  function tumBayrak(h) { // kırmızı ölçütler
    var s = secili(h); if (ivediGerek(h) && metin(h.ivedi).length < 8) s.ivedi = 1;
    return BAYRAK.filter(function (b) { return b.r === 'K' && s[b.id]; }).map(function (b) { return b.id; });
  }
  function taramaTamam(h) { return tumBayrak(h).length > 0 || h.bayrakYok === true; }
  // Yalnızca 'ivedi' yüzünden kırmızı olan hasta, değerlendirme yazılınca sarıya iner.
  function renk(h) { return tumBayrak(h).length ? 'K' : sariBayrak(h).length || h.zorHava || h.renk === 'S' ? 'S' : h.renk === 'Y' ? 'Y' : ''; }
  /* ---- hekim önceliği ----
     Otomatik risk (renk) ve NEWS2 hiçbir zaman değiştirilmez. Hekim kararı h.ind (kırmızıdan sarıya, süreli) ve h.yuk (yükseltme) alanlarında ayrı durur. */
  var NEDEN = { bazal: 'Hastanın bilinen bazal değeri', kronik: 'Kronik ve stabil klinik durum', yanit: 'Tedavi başlandı ve klinik yanıt alındı', plan: 'Gerekli müdahale planlandı ve güvenli izlem sağlandı', uzman: 'Uzman hekim değerlendirmesi', diger: 'Diğer' };
  // Son ölçümleri devirdeki değerlerin üzerine koyar.
  function hal(h, OL) {
    var v = {}, l = {}, k, bos = function (x) { return x == null || x === ''; };
    for (k in h.vital || {}) v[k] = h.vital[k]; for (k in h.lab || {}) l[k] = h.lab[k];
    (OL || []).forEach(function (o) { for (k in o.vital || {}) if (!bos(o.vital[k]) && k !== 'hiperkapni') v[k] = o.vital[k]; for (k in o.lab || {}) if (!bos(o.lab[k])) l[k] = o.lab[k]; });
    var y = {}; for (k in h) y[k] = h[k]; y.vital = v; y.lab = l; return y;
  }
  function otoOlcut(h, OL) { var y = hal(h, OL), so = (OL || [])[(OL || []).length - 1]; if (so && so.deger && so.deger.kim) y.ivedi = so.deger.metin; return tumBayrak(y); }
  function otoRisk(h, OL) { return otoOlcut(h, OL).length ? 'K' : renk(hal(h, OL)) || 'S'; }
  // Kararın bağlı olduğu değerler: bu sınır aşılırsa indirme kendiliğinden biter.
  function sinirAlan(h, OL) {
    var y = hal(h, OL), v = y.vital, l = y.lab, L = [], ek = function (k, ad, yon, d) { L.push({ k: k, ad: ad, yon: yon, d: d }); }, ta = sayi(v.ta), m = oab(v), nb = sayi(v.nabiz), sp = sayi(v.spo2), k = sayi(l.k), na = sayi(l.na), ca = sayi(l.ca);
    if (ta != null && (ta <= 90 || m != null && m < 65)) ek('ta', 'Sistolik TA', 'alt', ta); if (m != null && m < 65) ek('oab', 'OAB', 'alt', m); if (ta != null && ta >= 220) ek('ta', 'Sistolik TA', 'ust', ta);
    if (nb != null && nb <= 40) ek('nabiz', 'Nabız', 'alt', nb); if (nb != null && nb >= 131) ek('nabiz', 'Nabız', 'ust', nb); if (sp != null && sp <= 91) ek('spo2', 'SpO₂', 'alt', sp);
    if (k != null && k <= 2.5) ek('k', 'K⁺', 'alt', k); if (k != null && k >= 6) ek('k', 'K⁺', 'ust', k); if (na != null && na < 120) ek('na', 'Na⁺', 'alt', na); if (na != null && na >= 160) ek('na', 'Na⁺', 'ust', na); if (ca != null && ca >= 14) ek('ca', 'Düzeltilmiş Ca', 'ust', ca);
    return L;
  }
  function sinirAsildi(h, OL, S) {
    var y = hal(h, OL), g = { ta: sayi(y.vital.ta), oab: oab(y.vital), nabiz: sayi(y.vital.nabiz), spo2: sayi(y.vital.spo2), k: sayi(y.lab.k), na: sayi(y.lab.na), ca: sayi(y.lab.ca) };
    return (S || []).filter(function (x) { var d = g[x.k]; return d != null && (x.yon === 'alt' ? d < x.d : d > x.d); }).map(function (x) { return x.ad + ' ' + String(g[x.k]).replace('.', ','); });
  }
  // İndirmeye kapalı aktif durumlar. Yalnızca sayısal eşikten gelen dolaşım, SpO₂ 88-91 ve elektrolit ölçütleri ile "endişe" ölçütü indirilebilir.
  function kilit(h, OL) {
    var y = hal(h, OL), v = y.vital, l = y.lab, el = h.bayrak || [], n = news(v), k = sayi(l.k), ss = sayi(v.ss), sp = sayi(v.spo2), L = [], B = otoOlcut(h, OL), ad = {}; BAYRAK.forEach(function (b) { ad[b.id] = b.ad; });
    if (n && n.puan >= 7) L.push('NEWS2 ' + n.puan + ' (≥ 7)');
    if (k != null && k >= 6.5) L.push('K⁺ ≥ 6,5 mmol/L');
    B.forEach(function (b) {
      if (b === 'news' || b === 'ivedi' || b === 'endise') return;
      if (b === 'dolasim') { if (el.indexOf(b) >= 0) L.push('Dolaşım bozukluğu hekim tarafından işaretlenmiş (instabilite veya şok)'); return; }
      if (b === 'elektrolit') { if (el.indexOf(b) >= 0) L.push('Elektrolit ölçütü elle işaretlenmiş (belirti veya EKG değişikliği)'); return; }
      if (b === 'solunum' && el.indexOf(b) < 0 && !v.hiperkapni && !(ss != null && (ss <= 8 || ss >= 25)) && sp != null && sp >= 88) return;
      L.push(ad[b]);
    });
    if ((OL || []).some(function (o) { return o.uyari.length && !o.deger; })) L.push('Değerlendirilmemiş kötüleşme uyarısı');
    return L;
  }
  // Kararın hâlâ geçerli olup olmadığı. '' geçerli, aksi hâlde bitiş nedeni.
  function indBitti(h, OL, simdi) {
    var i = h.ind; if (!i) return ''; if (i.bitis) return i.bitis.neden;
    if (simdi >= i.tekrarMs) return 'Yeniden değerlendirme süresi doldu';
    var B = otoOlcut(h, OL), yeni = B.filter(function (b) { return i.olcut.indexOf(b) < 0; }), a = sinirAsildi(h, OL, i.sinir), n = news(hal(h, OL).vital);
    if (yeni.length) { var o = {}; BAYRAK.forEach(function (b) { o[b.id] = b.ad; }); return 'Yeni kırmızı ölçüt: ' + yeni.map(function (b) { return o[b]; }).join('; '); }
    if (a.length) return 'Ölçüt kötüleşti: ' + a.join(', ');
    if (n && n.puan >= 5 && i.news != null && n.puan > i.news) return 'NEWS2 yükseldi: ' + i.news + ' → ' + n.puan;
    return kilit(h, OL).length ? 'İndirmeye kapalı durum gelişti' : '';
  }
  // Devir önceliği. Devirde kırmızı olan hasta, değerleri düzelse de hekim kararı olmadan kırmızıdan çıkmaz.
  function oncelik(h, OL, simdi) {
    var o = { K: 3, S: 2, Y: 1, '': 0 }, bas = renk(h), son = OL && OL.length ? otoRisk(h, OL) : bas, t = o[son] > o[bas] ? son : bas; if (h.yuk && o[h.yuk.renk] > o[t]) t = h.yuk.renk;
    if ((OL || []).some(function (x) { return x.uyari.length && !x.deger; })) t = 'K';
    var b = h.ind ? indBitti(h, OL, simdi) : ''; return { renk: t === 'K' && h.ind && !b ? 'S' : t, oto: son, taban: t, gecerli: !!(h.ind && !b), bitti: b };
  }
  function kapatmaGerek(h) { return (h.onceki === 'K' || h.kirmiziydi === true) && renk(h) !== 'K' && !h.cikti; }
  // Eksikler: k = kırmızı hastada gönderimi durduran kritik alan
  function eksikler(h) {
    var r = renk(h), v = h.vital || {}, e = [], ek = function (k, ad) { e.push({ k: k, ad: ad }); };
    if (!h.oda) ek(1, 'oda'); if (!h.bas) ek(1, 'baş harfler');
    if (!taramaTamam(h)) ek(1, 'kırmızı bayrak taraması');
    if (!r) { ek(1, 'renk'); return e; }
    if (!anlamli(h.tani)) ek(1, 'tanı');
    if (!metin(h.alerji)) ek(0, 'alerji / dikkat');
    var isler = (h.isler || []).filter(function (x) { return anlamli(x.is); });
    var eger = (h.eger || []).filter(function (x) { return anlamli(x.e) && anlamli(x.y); });
    if (r !== 'Y' && !isler.length) ek(r === 'K' ? 1 : 0, 'yapılacak iş');
    if (r !== 'Y' && isler.length && !isler.some(function (x) { return x.s; })) ek(0, 'yapılacak işin saati');
    if (!eger.length) ek(r === 'K' ? 1 : 0, '“ne olursa, ne yapılacak”');
    if (r === 'S' && !news(v)) ek(0, 'vital bulgular (girilmedi, normal sayılmaz)');
    if (r === 'K') {
      if (!v.saat || !v.ta || !v.nabiz || !v.spo2 || !v.ss) ek(1, 'son vital bulgular ve saati');
      var nw = news(v); if (nw && nw.eksik.length) ek(0, 'NEWS2 için ' + nw.eksik.join(', '));
      if (!anlamli(h.durum)) ek(1, 'şu anki durum ve yapılanlar');
      if (!anlamli(h.haber)) ek(1, 'haberdar edilen kıdemli / uzman');
      if (!h.plan) ek(0, 'kötüleşirse destek planı');
      if (!h.yatakBasi) ek(0, 'yatak başında devir');
    }
    return e;
  }
  // Kötüleşirse uygulanacak destek planı. Tedavi kısıtlama kararı burada verilmez; karar dosyada ve sorumlu uzmandadır.
  var PLAN = { tam: 'Tam destek; gerekirse YBÜ’ye alınır', ybu: 'YBÜ ile görüşüldü; kararı veya yatağı bekleniyor', dosya: 'Uzman kararı dosyada; kötüleşirse önce kıdemliyi ara', yok: 'Henüz görüşülmedi; kıdemliyle netleştir' };
  // KDIGO 2012 kreatinin ölçütü. Bilgi amaçlıdır, rengi değiştirmez. Kronik hemodiyalizde hesaplanmaz.
  function abh(h) {
    var l = h.lab || {}, k = sayi(l.kr), b = sayi(l.kr0); if (k == null || !b || h.diyaliz === true) return null;
    var o = k / b + 1e-9, f = k - b + 1e-9, e = o >= 3 ? 3 : o >= 2 ? 2 : o >= 1.5 || f >= 0.3 ? 1 : 0; if (e && k >= 4) e = 3;
    return { evre: e, kat: Math.round(k / b * 10) / 10, yalnizFark: e === 1 && o < 1.5 };
  }
  // NEWS2 puanına göre en az izlem sıklığı (RCP 2017)
  function izlem(v) { var n = news(v); return !n ? '' : n.puan >= 7 ? 'sürekli izlem' : n.puan >= 5 || n.uc ? 'en az saatte bir' : n.eksik.length ? '' : n.puan >= 1 ? 'en az 4-6 saatte bir' : 'en az 12 saatte bir'; }
  // İşin saatini devrin gönderildiği güne yerleştirir: gönderimden bir saatten daha erken saat ertesi güne aittir.
  function isZamani(d, s) { if (!/^\d\d:\d\d$/.test(s || '') || !d.gonderim) return null; var g = d.gonderim.slice(0, 10), z = Date.parse(g + 'T' + s + ':00+03:00'), y = Date.parse(d.gonderim + '+03:00'); return z < y - 3600000 ? z + 86400000 : z; }
  function labYazi(h) { var l = h.lab || {}; return [['K⁺', l.k], ['Na⁺', l.na], ['Ca', l.ca], ['Hb', l.hb && l.hb0 ? l.hb0 + ' → ' + l.hb : l.hb], ['Kreatinin', l.kr && l.kr0 ? l.kr + ' (bazal ' + l.kr0 + ')' : l.kr], ['pH', l.ph], ['Laktat', l.laktat]].filter(function (x) { return x[1]; }).map(function (x) { return x[0] + ' ' + x[1]; }).join(', '); }
  var ALAN = { K: 13, S: 9, Y: 6 };
  function hastaPuan(h) { var r = renk(h) || 'Y'; return Math.max(0, Math.round(100 * (1 - eksikler(h).length / ALAN[r]))); }
  function devirPuan(L) {
    var t = 0, a = 0, g = { K: 3, S: 2, Y: 1 };
    L.forEach(function (h) { if (h.cikti) return; var w = g[renk(h)] || 1; a += w; t += w * hastaPuan(h); });
    return a ? Math.round(t / a) : 100;
  }
  function basTemizle(x) {
    var b = metin(x, 12).toLocaleUpperCase('tr').replace(/[^A-ZÇĞİÖŞÜ]/g, '');
    if (!/^[A-ZÇĞİÖŞÜ]{2,4}$/.test(b)) throw hata('Ad soyad yazmayın; yalnızca baş harfleri girin (2-4 harf, örneğin AK).');
    return b;
  }
  function aralik(v, l) {
    [['K⁺', l.k, 1, 12], ['Na⁺', l.na, 90, 200], ['Ca', l.ca, 3, 25], ['Hb', l.hb, 2, 25], ['Önceki Hb', l.hb0, 2, 25], ['Kreatinin', l.kr, 0.1, 40], ['Bazal kreatinin', l.kr0, 0.1, 40], ['pH', l.ph, 6.5, 8], ['Laktat', l.laktat, 0, 40], ['TA', v.ta, 30, 300], ['Bazal TA', v.bazalTa, 60, 260], ['Nabız', v.nabiz, 10, 300], ['Solunum', v.ss, 1, 80], ['SpO₂', v.spo2, 30, 100], ['Ateş', v.ates, 25, 45], ['Şeker', v.seker, 5, 2000]].forEach(function (x) { if (!x[1]) return; var d = sayi(x[1]); if (d == null || d < x[2] || d > x[3]) throw hata(x[0] + ' değeri olağan dışı: ' + x[1] + '. Birimi ve yazımı kontrol edin.'); });
  }
  function vitalAl(v) { return { saat: metin(v.saat, 5), ta: metin(v.ta, 7), nabiz: metin(v.nabiz, 4), ss: metin(v.ss, 3), spo2: metin(v.spo2, 4), o2: metin(v.o2, 20), ates: metin(v.ates, 5), seker: metin(v.seker, 5), bilinc: metin(v.bilinc, 30), bazalTa: metin(v.bazalTa, 4), hiperkapni: v.hiperkapni === true }; }
  function temizle(h, kat) {
    var v = h.vital || {}, l = h.lab || {}, id = {}; BAYRAK.forEach(function (b) { if (!b.oto && (!b.kat || b.kat === kat)) id[b.id] = 1; });
    var bas = basTemizle(h.bas);
    var o = {
      hid: metin(h.hid, 40), sur: h.sur | 0, oda: metin(h.oda, 12), bas: bas, yas: metin(h.yas, 3).replace(/\D/g, ''),
      yatis: /^\d{4}-\d\d-\d\d$/.test(h.yatis || '') ? h.yatis : '', tani: metin(h.tani, 200),
      bayrak: (h.bayrak || []).filter(function (x) { return id[x]; }), bayrakYok: h.bayrakYok === true, ivedi: metin(h.ivedi, 200), kapatma: metin(h.kapatma, 200), diyaliz: h.diyaliz === true, zorHava: h.zorHava === true,
      lab: { saat: metin(l.saat, 5), k: metin(l.k, 5), na: metin(l.na, 5), ca: metin(l.ca, 5), hb: metin(l.hb, 5), hb0: metin(l.hb0, 5), ph: metin(l.ph, 5), laktat: metin(l.laktat, 5), kr: metin(l.kr, 5), kr0: metin(l.kr0, 5) }, plan: sahip(PLAN, h.plan) ? h.plan : '', hdn: h.diyaliz === true ? metin(h.hdn, 120) : '', renk: h.renk === 'S' || h.renk === 'Y' ? h.renk : '',
      vital: vitalAl(v),
      durum: metin(h.durum, 600), haber: metin(h.haber, 120), alerji: metin(h.alerji, 200),
      isler: (h.isler || []).slice(0, 8).map(function (x) { return { s: metin(x.s, 5), is: metin(x.is, 160) }; }).filter(function (x) { return x.is; }),
      eger: (h.eger || []).slice(0, 6).map(function (x) { return { e: metin(x.e, 120), y: metin(x.y, 160) }; }).filter(function (x) { return x.e || x.y; }),
      yatakBasi: h.yatakBasi === true, cikti: metin(h.cikti, 30), onceki: metin(h.onceki, 1), guncel: true
    };
    if (!o.oda) throw hata('Oda numarası gerekli.');
    aralik(o.vital, o.lab);
    if (tumBayrak(o).length) o.bayrakYok = false;
    kimlikDenetle([o.oda, o.tani, o.durum, o.haber, o.alerji, o.ivedi, o.kapatma, o.isler, o.eger, o.hdn]);
    return o;
  }

  /* ---- sunucu işlemleri ---- */
  function sahip(o, k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k); }
  function kur(depo, ort) { // ort: { simdi(), rast() }
    var uid = function () { return ort.rast().slice(0, 16); };
    var sifreOzet = function (p, tuz) { return sifreTur(p, tuz, ort.tur || 1500); }; // tur yalnızca deneme modunda düşürülür
    var izle = function (k, islem, hedef) { depo.ekle('Kayitlar', { zaman: yerel(ort.simdi()).slice(0, 19), kullanici: k, islem: islem, hedef: hedef || '' }); };
    var ayar = function (id) { return depo.tek('Ayarlar', id); };
    var ayarYaz = function (o) { if (ayar(o.id)) depo.guncelle('Ayarlar', o.id, o); else depo.ekle('Ayarlar', o); };
    var sifreYaz = function (id, p, degis) { var t = uid(); ayarYaz({ id: id, ozet: sifreOzet(p, t), tuz: t, degis: degis ? '1' : '0', hatali: '0', kilit: '0' }); };
    // Hatalı denemeler tanınan cihazda o cihaza, tanınmayan cihazlarda ortak sayaca yazılır: dışarıdan yapılan denemeler ekibi ve yöneticiyi kilitleyemez.
    var sifreDene = function (id, p, ch) {
      var y = ayar(id), n = ort.simdi(), sk = ch && depo.tek('Cihazlar', ch) ? 'sayac-' + id + '-' + ch : id, S = sk === id ? y : ayar(sk) || { id: sk, ozet: '', tuz: '', degis: '', hatali: '0', kilit: '0' }; if (!y) throw hata('Şifre henüz belirlenmemiş.', 'giris');
      // tanınan cihazların yönetici denemelerine ayrıca ortak bir üst sınır (30) uygulanır
      var T = sk !== id && id === 'yonetici' ? ayar('sayac-yonetici-tum') || { id: 'sayac-yonetici-tum', ozet: '', tuz: '', degis: '', hatali: '0', kilit: '0' } : null;
      if (Number(S.kilit) > n || T && Number(T.kilit) > n) throw hata('Çok sayıda hatalı deneme yapıldı. 15 dakika sonra yeniden deneyin.', 'giris');
      if (!p) throw hata(id === 'ekip' ? 'Bu cihazdan ilk giriş: ekip şifresini yazın.' : 'Yönetici şifresini yazın.', 'sifreGerek');
      if (sifreOzet(String(p), y.tuz) !== y.ozet) {
        S.hatali = String(Number(S.hatali) + 1); if (Number(S.hatali) >= 10) { S.kilit = String(n + 900000); S.hatali = '0'; }
        ayarYaz(S); if (T) { T.hatali = String(Number(T.hatali) + 1); if (Number(T.hatali) >= 30) { T.kilit = String(n + 900000); T.hatali = '0'; } ayarYaz(T); } izle('?', 'hatalı şifre: ' + id); throw hata('Şifre yanlış.', 'sifreGerek');
      }
      if (S.hatali !== '0') { S.hatali = '0'; ayarYaz(S); } if (T && T.hatali !== '0') { T.hatali = '0'; ayarYaz(T); }
      return y;
    };
    /* ---- kişisel giriş (yönetici açınca geçerlidir): giriş adı (baş harfler) + kişinin kendi belirlediği PIN ----
       Ekip şifresi kayıtta ve her yeni cihazda bir kez sorulur; böylece PIN'ler dışarıdan denenemez.
       Unutulan PIN: uygulaması açık bir asistan ya da öğretim üyesi sıfırlar, kişi bir saat içinde yenisini belirler. */
    var SIFIR_SURE = 3600000;
    var pinli = function () { var y = ayar('pinMod'); return !!y && y.ozet === '1'; };
    var pinGecerli = function (p) { p = String(p || ''); if (!/^\d{6}$/.test(p)) throw hata('PIN 6 rakam olmalı.', 'pinYeni'); if (/^(\d)\1+$/.test(p) || '01234567890'.indexOf(p) >= 0 || '09876543210'.indexOf(p) >= 0 || /^(\d\d)\1\1$/.test(p) || /^(\d{3})\1$/.test(p)) throw hata('Bu PIN kolay tahmin edilir. Ardışık ya da yinelenen rakam kullanmayın.', 'pinYeni'); return p; };
    var pinKoy = function (k, p) { k.pinTuz = uid(); k.pinOzet = sifreOzet(p, k.pinTuz); k.pinHatali = '0'; k.pinKilit = '0'; k.pinIzin = '0'; };
    var pinDene = function (k, p) {
      var n = ort.simdi(); if (Number(k.pinKilit) > n) throw hata('Çok sayıda hatalı PIN girildi. 15 dakika bekleyin ya da PIN’inizi sıfırlatın.', 'pinGerek');
      if (!p) throw hata('PIN’inizi yazın.', 'pinGerek');
      if (sifreOzet(String(p), k.pinTuz) !== k.pinOzet) { k.pinHatali = String(Number(k.pinHatali || 0) + 1); if (Number(k.pinHatali) >= 5) { k.pinKilit = String(n + 900000); k.pinHatali = '0'; } depo.guncelle('Kisiler', k.id, k); izle('?', 'hatalı PIN: ' + k.id); throw hata('PIN yanlış.', 'pinGerek'); }
      k.pinHatali = '0';
    };
    var kisiOturum = function (id, rol) { depo.oku('Oturumlar').forEach(function (o) { if (o.kullanici === id && o.rol !== 'yonetici') { if (rol) { o.rol = rol; depo.guncelle('Oturumlar', o.id, o); } } }); if (!rol) depo.temizle('Oturumlar', function (o) { return o.kullanici === id && o.rol !== 'yonetici'; }); };
    var kisiAl = function (id) { var k = depo.tek('Kisiler', String(id || '')); if (!k || k.rol === 'yonetici') throw hata('Kişi bulunamadı.'); return k; };
    var adAl = function (x) { x = metin(x, 12).toLocaleUpperCase('tr').replace(/[^A-ZÇĞİÖŞÜ0-9]/g, ''); if (!/^[A-ZÇĞİÖŞÜ]{2,4}\d{0,2}$/.test(x)) throw hata('Giriş adınız baş harflerinizdir (örneğin Ayşe Kaya → AK).'); return x; };
    var cihazTani = function (ch, sifre) { if (depo.tek('Cihazlar', ch)) return; sifreDene('ekip', sifre); depo.ekle('Cihazlar', { id: ch, ilk: yerel(ort.simdi()).slice(0, 19) }); };
    var pinliKisi = function (x) { var ad = adAl(x), k = depo.tek('Kisiler', ad); if (!k || k.rol === 'yonetici' || !k.pinOzet) throw hata(ad + ' adıyla kayıt yok. İlk girişinizse “İlk girişim” ile kayıt olun.', 'kayitYok'); if (k.durum === 'kapali') throw hata('Bu hesap yönetici tarafından kapatılmış.', 'yetki'); return k; };
    var kisiSec = function (X) { return { secim: X.map(function (x) { return { id: x.id, yer: x.yer, rol: x.rol, son: x.son, kayitli: !!x.pinOzet }; }) }; };
    var cihazAl = function (a) { if (String(a.cihaz || '').length < 24) throw hata('Cihaz tanınamadı; sayfayı yenileyin.'); return sha(String(a.cihaz)).slice(0, 24); };
    var yeniKisi = function (bas, yer, rol, z, ch) { var t = depo.oku('Kisiler'), no = 1, id = bas; while (t.some(function (x) { return x.id === id; })) id = bas + (++no); var k = { id: id, bas: bas, yer: yer, rol: rol, ilk: z, son: z, cihazlar: ch }; depo.ekle('Kisiler', k); return k; };
    var girisBitir = function (k, rol, yer, ch, degis, nasil) {
      var n = ort.simdi(); k.yer = yer; k.rol = rol; k.son = yerel(n).slice(0, 19); if (k.cihazlar.indexOf(ch) < 0) k.cihazlar = (k.cihazlar + ' ' + ch).trim().split(' ').slice(-10).join(' '); depo.guncelle('Kisiler', k.id, k);
      var j = ort.rast(); depo.temizle('Oturumlar', function (o) { return Number(o.bitis) < n; });
      depo.ekle('Oturumlar', { id: sha(j), kullanici: k.id, rol: rol, yer: yer, cihaz: ch, degis: degis, bitis: String(n + AYAR.oturumSaat * 3600000) }); izle(k.id, 'giriş', YERLER[yer] + ', ' + ROL[rol] + ', cihaz ' + ch.slice(0, 6) + (nasil || ''));
      var ben = { id: k.id, rol: rol, yer: yer, degis: degis }; return { jeton: j, ben: ben, pinli: pinli(), ozet: degis === '1' ? null : I.ozet(ben) };
    };
    var imza = function (u, x) { var b = String(x || '').toLocaleUpperCase('tr').replace(/[^A-ZÇĞİÖŞÜ0-9]/g, ''); if (b !== u.id && b !== u.id.replace(/\d+$/, '')) throw hata(b ? 'Onay için kendi baş harflerinizi yazın. Şu an ' + u.id + ' olarak giriş yapılmış; siz değilseniz çıkış yapıp kendi adınızla girin.' : 'Onaylamak için baş harflerinizi yazın.', 'imza'); };
    var yetki = function (u, L) { if (L.indexOf(u.rol) < 0) throw hata('Bu işlem için yetkiniz yok.', 'yetki'); };
    var icerik = function (id) { var c = depo.tek('Icerik', id); return c ? JSON.parse((c.j1 || '') + (c.j2 || '') + (c.j3 || '')) : { hastalar: [], notlar: [] }; };
    var icerikYaz = function (id, o, yeni) {
      var s = JSON.stringify(o); if (s.length > 135000) throw hata('Devir çok büyük; metinleri kısaltın.');
      var r = { id: id, j1: s.slice(0, 45000), j2: s.slice(45000, 90000), j3: s.slice(90000) };
      if (yeni) depo.ekle('Icerik', r); else depo.guncelle('Icerik', id, r);
    };
    var devirAl = function (id) { var d = depo.oku('Devirler').filter(function (x) { return x.id === id; })[0]; if (!d) throw hata('Devir bulunamadı.'); return d; };
    var gorebilir = function (u, d) { if ((u.rol === 'intern' || u.rol === 'asistan') && d.gun < gunEkle(gun(ort.simdi()), -AYAR.asistanArsivGun)) throw hata('Asistanlar son ' + AYAR.asistanArsivGun + ' günü görebilir.', 'yetki'); };
    var paket = function (d) { var c = icerik(d.id), o = d.durum === 'taslak' ? null : sonDevir(d.kat); return { simdi: ort.simdi(), devir: d, hastalar: c.hastalar, notlar: c.notlar, yapilan: c.yapilan || {}, olcum: c.olcum || [], son: !!o && o.id === d.id }; };
    var izlemSay = function (d, c) { // kat kartındaki açık iş ve uyarı sayısı
      var n = 0; c.hastalar.forEach(function (h) { if (!h.cikti) (h.isler || []).forEach(function (x, i) { if (!(c.yapilan || {})[h.hid + '|' + i]) n++; }); });
      d.acik = n; d.uyari = (c.olcum || []).filter(function (o) { return o.uyari.length && !o.deger; }).length; var pn = d.puan; sayilar(d, c.hastalar, c); if (d.durum !== 'taslak' && pn !== '') d.puan = pn; return d;
    };
    // Araştırma ve denetim kaydı: otomatik risk, NEWS2 ve hekim önceliği her karar anında ayrı ayrı yazılır.
    var kararYaz = function (u, d, h, OL, islem, once, sonra, x) {
      var y = hal(h, OL), n = news(y.vital); x = x || {};
      depo.ekle('RiskKararlari', { zaman: yerel(x.ms || ort.simdi()).slice(0, 19), devir: d.id, gun: d.gun, kat: d.kat, vardiya: d.vardiya, hasta: h.hid, oda: h.oda, bas: h.bas, islem: islem, news2: n ? n.puan : '', news2Eksik: n ? n.eksik.join(', ') : '', otoRisk: otoRisk(h, OL), otoOlcut: otoOlcut(h, OL).join(', '), oncekiOncelik: once, yeniOncelik: sonra, neden: x.neden || '', aciklama: x.aciklama || '', olcumDogrulama: x.dogrulama || '', sinirlar: (x.sinir || []).map(function (z) { return z.ad + (z.yon === 'alt' ? ' < ' : ' > ') + z.d; }).join('; '), tekrar: x.tekrarMs ? yerel(x.tekrarMs).slice(0, 16) : '', kim: u ? u.id : 'sistem', rol: u ? u.rol : '', degerler: JSON.stringify({ vital: y.vital, lab: y.lab, diyaliz: h.diyaliz === true }) });
    };
    // Geçerliliği biten indirmeleri kalıcı olarak kapatır; hasta yeniden kırmızı olur.
    var indKapat = function (d, c) {
      var n = ort.simdi(), v = false; c.hastalar.forEach(function (h) { if (h.cikti || !h.ind || h.ind.bitis) return; var OL = olc(c, h), b = indBitti(h, OL, n); if (!b) return; var ms = b.indexOf('süresi doldu') > 0 ? Math.min(n, h.ind.tekrarMs) : n; h.ind.bitis = { ms: ms, neden: b }; v = true; kararYaz(null, d, h, OL, 'otomatik geri dönüş', 'S', oncelik(h, OL, n).renk, { ms: ms, aciklama: b }); }); return v;
    };
    var acikDevir = function (u, id, hid) { // yalnızca katın son devrinde işlem yapılır
      var d = devirAl(id), o = sonDevir(d.kat); if (d.durum === 'taslak') throw hata('Devir henüz gönderilmedi.'); if (!o || o.id !== d.id) throw hata('Bu kat için daha yeni bir devir var. Kat listesinden son devri açın.');
      var c = icerik(d.id), h = c.hastalar.filter(function (x) { return x.hid === hid && !x.cikti; })[0]; if (!h) throw hata('Hasta bulunamadı.'); c.yapilan = c.yapilan || {}; c.olcum = c.olcum || []; return { d: d, c: c, h: h };
    };
    // Sonraki devrin taslağı açılmışsa yeni bilgi oraya da işlenir.
    var taslagaIsle = function (d, hid, f) { depo.oku('Devirler').forEach(function (t) { if (t.kat !== d.kat || t.durum !== 'taslak' || t.acilis < d.gonderim) return; var c = icerik(t.id), h = c.hastalar.filter(function (x) { return x.hid === hid; })[0]; if (h) { f(h); h.oncekiNot = (h.oncekiNot || '').slice(-900); icerikYaz(t.id, c); } }); };
    var kararDevir = function (id, hid) { // taslakta veya katın son devrinde
      var d = devirAl(id); if (d.durum !== 'taslak') return acikDevir(null, id, hid); var c = icerik(id), h = c.hastalar.filter(function (x) { return x.hid === hid && !x.cikti; })[0]; if (!h) throw hata('Hasta bulunamadı.'); return { d: d, c: c, h: h };
    };
    var kararBitir = function (x) { x.h.sur = (x.h.sur | 0) + 1; icerikYaz(x.d.id, x.c); depo.guncelle('Devirler', x.d.id, x.d.durum === 'taslak' ? sayilar(x.d, x.c.hastalar, x.c) : izlemSay(x.d, x.c)); };
    var izlemYaz = function (u, x, tur, news2, uyari, ic) { depo.ekle('Izlem', { zaman: yerel(ort.simdi()).slice(0, 19), kisi: u.id, devir: x.d.id, kat: x.d.kat, oda: x.h.oda, bas: x.h.bas, tur: tur, news2: news2, uyari: uyari, icerik: ic, hasta: x.h.hid, otoRisk: otoRisk(x.h, olc(x.c, x.h)), oncelik: onc(x.c, x.h).renk }); };
    var olcumYazi = function (o) { var v = o.vital, n = news(v); return o.saat + ' ' + [n && 'NEWS2 ' + (n.eksik.length ? 'en az ' : '') + n.puan, v.ta && 'TA ' + v.ta, v.nabiz && 'nabız ' + v.nabiz, v.ss && 'solunum ' + v.ss, v.spo2 && 'SpO₂ %' + v.spo2, v.ates && 'ateş ' + v.ates, v.seker && 'şeker ' + v.seker, labYazi({ lab: o.lab || {} })].filter(Boolean).join(', ') + (o.deger ? '; değerlendirme: ' + o.deger.metin : ''); };
    var ekNot = function (h, m) { h.oncekiNot = (h.oncekiNot ? h.oncekiNot + ' | ' : '') + m; };
    var olc = function (c, h) { return (c.olcum || []).filter(function (o) { return o.hid === h.hid; }); }, onc = function (c, h) { return oncelik(h, olc(c, h), ort.simdi()); };
    var sayilar = function (d, L, c) { c = c || { hastalar: L }; var R = L.filter(function (h) { return !h.cikti; }).map(function (h) { return onc(c, h); }), say = function (x) { return R.filter(function (y) { return y.renk === x; }).length; }; d.k = say('K'); d.s = say('S'); d.y = say('Y');
      var T = L.filter(function (h) { return !h.cikti && h.ind && !h.ind.bitis; }).map(function (h) { return h.ind.tekrarMs; }); d.sonraki = T.length ? String(Math.min.apply(null, T)) : ''; d.puan = devirPuan(L); return d; };
    var devirSira = function (d) { return d.gun + (d.vardiya === 'sabah' ? '0' : '1') + (d.gonderim || ''); }, // önce devrin günü ve vardiyası, sonra gönderim saati
      sonDevir = function (kat) { return depo.oku('Devirler').filter(function (d) { return d.kat === kat && d.durum !== 'taslak'; }).sort(function (a, b) { return devirSira(a) < devirSira(b) ? 1 : -1; })[0]; };
    function oturum(t) {
      var o = t && depo.tek('Oturumlar', sha(t)); if (!o || Number(o.bitis) < ort.simdi()) throw hata('Oturum süresi doldu. Yeniden giriş yapın.', 'oturum');
      return { id: o.kullanici, rol: o.rol, yer: o.yer, cihaz: o.cihaz, degis: o.degis };
    }
    var I = {
      giris: function (_, a) {
        var n = ort.simdi(), yon = a.yonetici === true, pm = !yon && pinli(), bas = pm ? '' : basTemizle(a.bas), rol = yon ? 'yonetici' : a.rol;
        if (!pm && (!sahip(ROL, rol) || rol === 'yonetici' && !yon)) throw hata('Görevinizi seçin.'); if (!sahip(YERLER, a.yer)) throw hata('Çalıştığınız yeri seçin.');
        var ch = cihazAl(a), degis = '0', z = yerel(n).slice(0, 19), t = depo.oku('Kisiler'), L = t.filter(function (k) { return k.bas === bas && (k.rol === 'yonetici') === yon; }), k = null;
        if (pm) { cihazTani(ch, a.sifre); k = pinliKisi(a.bas); pinDene(k, a.pin); return girisBitir(k, k.rol, a.yer, ch, '0'); } // görev beyanla değişmez
        // Ekip şifresi her cihazda bir kez sorulur. Yönetici şifresi her girişte sorulur.
        if (yon) { degis = sifreDene('yonetici', a.sifre, ch).degis; if (!depo.tek('Cihazlar', ch)) depo.ekle('Cihazlar', { id: ch, ilk: z }); }
        else if (!depo.tek('Cihazlar', ch)) { sifreDene('ekip', a.sifre); depo.ekle('Cihazlar', { id: ch, ilk: z }); }
        if (yon) k = L[0]; else if (a.kisi && a.kisi !== 'yeni') { k = L.filter(function (x) { return x.id === a.kisi; })[0]; if (!k) throw hata('Kişi bulunamadı.'); }
        else if (a.kisi !== 'yeni' && L.length) { if (L.length === 1 && L[0].cihazlar.indexOf(ch) >= 0 && L[0].yer === a.yer && L[0].rol === rol) k = L[0]; else return kisiSec(L); }
        return girisBitir(k || yeniKisi(bas, a.yer, rol, z, ch), rol, a.yer, ch, degis);
      },
      durum: function () { return { pinli: pinli() }; },
      kayit: function (_, a) { // ilk giriş: ekip şifresi, giriş adı, görev ve kişinin kendi PIN'i
        if (!pinli()) throw hata('Kişisel giriş açık değil.'); var ch = cihazAl(a), bas = basTemizle(a.bas), z = yerel(ort.simdi()).slice(0, 19), k;
        if (!sahip(YERLER, a.yer)) throw hata('Çalıştığınız yeri seçin.'); if (!sahip(ROL, a.rol) || a.rol === 'yonetici') throw hata('Görevinizi seçin.'); var p = pinGecerli(a.pin);
        sifreDene('ekip', a.sifre, ch); cihazTani(ch, a.sifre);
        var L = depo.oku('Kisiler').filter(function (x) { return x.bas === bas && x.rol !== 'yonetici' && x.durum !== 'kapali'; }); if (L.length && !a.kisi) return kisiSec(L);
        if (a.kisi && a.kisi !== 'yeni') { k = L.filter(function (x) { return x.id === a.kisi; })[0]; if (!k) throw hata('Kişi bulunamadı.'); if (k.pinOzet) throw hata(k.id + ' zaten kayıtlı. PIN’inizle girin.', 'pinGerek'); k.cihazlar = ''; kisiOturum(k.id); }
        else k = yeniKisi(bas, a.yer, a.rol, z, ch);
        pinKoy(k, p); return girisBitir(k, a.rol, a.yer, ch, '0', ', kayıt');
      },
      pinYenile: function (_, a) { // sıfırlanan PIN'in yerine kişi yenisini belirler
        if (!pinli()) throw hata('Kişisel giriş açık değil.'); var ch = cihazAl(a); cihazTani(ch, a.sifre); var k = pinliKisi(a.bas), p = pinGecerli(a.pin);
        if (!(Number(k.pinIzin) > ort.simdi())) throw hata('PIN’iniz henüz sıfırlanmamış ya da bir saatlik süre dolmuş. Bir asistandan veya öğretim üyesinden sıfırlamasını isteyin.', 'izin');
        pinKoy(k, p); kisiOturum(k.id); return girisBitir(k, k.rol, sahip(YERLER, a.yer) ? a.yer : k.yer, ch, '0', ', yeni PIN');
      },
      ekip: function (u) { yetki(u, ['asistan', 'hoca', 'yonetici']); var n = ort.simdi(); return { liste: depo.oku('Kisiler').filter(function (k) { return k.pinOzet && k.durum !== 'kapali' && k.rol !== 'yonetici'; }).map(function (k) { return { id: k.id, yer: k.yer, rol: k.rol, izin: Number(k.pinIzin) > n }; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; }) }; },
      pinSifirla: function (u, a) { // eski PIN, yenisi belirlenene kadar geçerli kalır
        yetki(u, ['asistan', 'hoca', 'yonetici']); if (!pinli()) throw hata('Kişisel giriş açık değil.'); var k = pinliKisi(a.kisi); k.pinIzin = String(ort.simdi() + SIFIR_SURE); depo.guncelle('Kisiler', k.id, k); izle(u.id, 'PIN sıfırladı', k.id); return {};
      },
      cikis: function (u, a) { depo.temizle('Oturumlar', function (o) { return o.id === sha(a.jeton); }); izle(u.id, 'çıkış'); return {}; },
      sifreBelirle: function (u, a) {
        yetki(u, ['yonetici']); var p = String(a.yeni || ''); if (a.hangi !== 'ekip' && a.hangi !== 'yonetici') throw hata('Şifre türünü seçin.');
        if (p.length < (8)) throw hata(a.hangi === 'ekip' ? 'Ekip şifresi en az 8 karakter olmalı.' : 'Yönetici şifresi en az 8 karakter olmalı.');
        if (!(u.degis === '1' && a.hangi === 'yonetici')) sifreDene('yonetici', a.mevcut, u.cihaz); // açık unutulan oturumla şifre değiştirilemez
        var diger = ayar(a.hangi === 'ekip' ? 'yonetici' : 'ekip'); if (diger && sifreOzet(p, diger.tuz) === diger.ozet) throw hata('Ekip ve yönetici şifreleri farklı olmalı.');
        if (u.degis === '1' && a.hangi === 'yonetici' && sifreOzet(p, ayar('yonetici').tuz) === ayar('yonetici').ozet) throw hata('Geçici şifreden farklı bir şifre seçin.');
        sifreYaz(a.hangi, p); izle(u.id, 'şifre değişti: ' + a.hangi);
        if (a.hangi === 'ekip') { depo.temizle('Cihazlar', function (x) { return x.id !== u.cihaz; }); depo.temizle('Oturumlar', function (o) { return o.rol !== 'yonetici'; }); }
        else { depo.temizle('Oturumlar', function (o) { return o.rol === 'yonetici' && o.id !== sha(a.jeton); }); var o = depo.tek('Oturumlar', sha(a.jeton)); o.degis = '0'; depo.guncelle('Oturumlar', o.id, o); u.degis = '0'; }
        return { ben: { id: u.id, rol: u.rol, yer: u.yer, degis: u.degis } };
      },
      pinDegistir: function (u, a) {
        var k = kisiAl(u.id); if (u.rol === 'yonetici' || !k.pinOzet) throw hata('PIN bulunamadı.'); pinDene(k, a.mevcut); var p = pinGecerli(a.yeni); pinKoy(k, p); depo.guncelle('Kisiler', k.id, k);
        depo.temizle('Oturumlar', function (o) { return o.kullanici === k.id && o.rol !== 'yonetici' && o.id !== sha(a.jeton); }); izle(u.id, 'PIN değiştirdi'); return {};
      },
      pinMod: function (u, a) { // kişisel girişi açar veya kapatır
        yetki(u, ['yonetici']); sifreDene('yonetici', a.mevcut, u.cihaz); var ac = a.ac === true;
        ayarYaz({ id: 'pinMod', ozet: ac ? '1' : '0', tuz: '', degis: '', hatali: '0', kilit: '0' }); depo.temizle('Oturumlar', function (o) { return o.rol !== 'yonetici'; }); izle(u.id, ac ? 'kişisel giriş açıldı' : 'kişisel giriş kapatıldı'); return {};
      },
      kisiRol: function (u, a) { // görevi yalnızca yönetici düzeltir ya da hesabı kapatır
        yetki(u, ['yonetici']); if (!pinli()) throw hata('Önce kişisel girişi açın.'); var k = kisiAl(a.kisi), y = a.rol; if (['intern', 'asistan', 'hoca', 'kapali'].indexOf(y) < 0) throw hata('Görev seçin.');
        var once = k.durum === 'kapali' ? 'kapalı' : ROL[k.rol]; if (y === 'kapali') { k.durum = 'kapali'; kisiOturum(k.id); } else { k.rol = y; k.durum = ''; kisiOturum(k.id, y); } depo.guncelle('Kisiler', k.id, k); izle(u.id, 'görev değişti', k.id + ': ' + once + ' → ' + (y === 'kapali' ? 'kapalı' : ROL[y])); return {};
      },
      ozet: function (u) {
        var D = depo.oku('Devirler'), simdi = ort.simdi();
        return { ben: { id: u.id, rol: u.rol, yer: u.yer, degis: u.degis }, pinli: pinli(), saat: saat(ort.simdi()), gun: gun(ort.simdi()), katlar: KATLAR.map(function (k) { var L = D.filter(function (d) { return d.kat === k.id; }); return { id: k.id, taslak: L.filter(function (d) { return d.durum === 'taslak'; }).sort(function (a, b) { return a.acilis < b.acilis ? 1 : -1; })[0] || null, son: (function (d) { if (d && Number(d.sonraki) && Number(d.sonraki) <= simdi) { var c = icerik(d.id); izlemSay(d, c); d.doldu = c.hastalar.filter(function (h) { return !h.cikti && h.ind && !h.ind.bitis && h.ind.tekrarMs <= simdi; }).length; } return d; })(L.filter(function (d) { return d.durum !== 'taslak'; }).sort(function (a, b) { return a.gonderim < b.gonderim ? 1 : -1; })[0] || null) }; }) };
      },
      ac: function (u, a) { // o gün ve vardiya için devri açar; önceki devrin hastalarını getirir
        yetki(u, ['intern', 'asistan', 'hoca', 'yonetici']);
        if (!KATLAR.some(function (k) { return k.id === a.kat; }) || !sahip(VARDIYA, a.vardiya)) throw hata('Kat ve vardiya seçin.');
        if (a.vardiya === 'aksam' && haftaSonu(gun(ort.simdi())) && !AYAR.haftaSonuAksam) throw hata('Hafta sonu nöbet 24 saattir; devir sabah 08.00’de yapılır.');
        var g = gun(ort.simdi()), v = depo.oku('Devirler').filter(function (d) { return d.kat === a.kat && d.gun === g && d.vardiya === a.vardiya; })[0];
        if (v) return paket(v);
        var o = sonDevir(a.kat), L = [];
        if (o) { var oc = icerik(o.id); L = oc.hastalar.filter(function (h) { return !h.cikti; }).map(function (h) {
          var yp = oc.yapilan || {}, OL = (oc.olcum || []).filter(function (x) { return x.hid === h.hid; }), so = OL[OL.length - 1], biten = [], kalan = h.isler.filter(function (x, i) { var y = yp[h.hid + '|' + i]; if (y) biten.push('✓ ' + y.saat + ' ' + x.is + (y.sonuc ? ': ' + y.sonuc : '')); return !y; });
          var soK = so ? tumBayrak({ bayrak: [], vital: so.vital, lab: so.lab || {}, diyaliz: h.diyaliz, ivedi: so.deger ? so.deger.metin : '' }) : [], eskiK = tumBayrak(h);
          var nt = oc.notlar.filter(function (n) { return n.hid === h.hid; }).map(function (n) { return n.saat + ' ' + n.metin; }).concat(OL.map(olcumYazi), biten).join(' | ');
          return { hid: h.hid, sur: 0, oda: h.oda, bas: h.bas, yas: h.yas, yatis: h.yatis, tani: h.tani, alerji: h.alerji, bayrak: [], bayrakYok: false, renk: '', vital: { hiperkapni: h.vital.hiperkapni, bazalTa: h.vital.bazalTa }, lab: { hb0: o.gun >= gunEkle(g, -1) ? (h.lab || {}).hb || '' : '', kr0: (h.lab || {}).kr0 || '' }, plan: h.plan || '', hdn: h.hdn || '', diyaliz: h.diyaliz === true, zorHava: h.zorHava === true, oncekiVital: so ? so.vital : h.vital, oncekiLab: h.lab || {}, oncekiGun: o.gun, durum: '', haber: '', isler: kalan, eger: h.eger, yatakBasi: false, cikti: '', onceki: soK.length && !onc(oc, h).gecerli ? 'K' : onc(oc, h).renk, oncekiInd: h.ind ? { neden: NEDEN[h.ind.neden], aciklama: h.ind.aciklama, kim: h.ind.kim, tekrar: h.ind.tekrar, bitis: indBitti(h, OL, ort.simdi()) } : null, oncekiBayrak: eskiK.concat(soK.filter(function (x) { return eskiK.indexOf(x) < 0; }), sariBayrak(h)), oncekiNot: nt.slice(-900), guncel: false }; }); }
        var d = { id: uid(), gun: g, kat: a.kat, vardiya: a.vardiya, durum: 'taslak', acan: u.id, acilis: yerel(ort.simdi()).slice(0, 19), gonderen: '', gonderenCihaz: '', alanCihaz: '', gonderim: '', zamaninda: '', gerekce: '', kirmiziYok: '', alan: '', teslim: '', tekrar: '', sonraki: '', degerlendirme: '', eksikNot: '', k: 0, s: 0, y: 0, puan: '' };
        depo.ekle('Devirler', d); icerikYaz(d.id, { hastalar: L, notlar: [] }, true); izle(u.id, 'devir açıldı', d.id); return paket(d);
      },
      getir: function (u, a) { var d = devirAl(a.id); gorebilir(u, d); var gc = icerik(d.id), so = d.durum === 'taslak' ? null : sonDevir(d.kat); if ((d.durum === 'taslak' || so && so.id === d.id) && indKapat(d, gc)) { icerikYaz(d.id, gc); depo.guncelle('Devirler', d.id, izlemSay(d, gc)); } izle(u.id, 'devri görüntüledi', d.id); return paket(d); },
      hasta: function (u, a) {
        yetki(u, ['intern', 'asistan', 'hoca', 'yonetici']);
        var d = devirAl(a.id); if (d.durum !== 'taslak') throw hata('Bu devir gönderilmiş; değişiklik yerine ek not yazın.'); gorebilir(u, d);
        var h = temizle(a.hasta, d.kat), c = icerik(d.id), i = -1; c.hastalar.forEach(function (x, j) { if (x.hid === h.hid) i = j; });
        if (i < 0) { h.hid = uid(); if (c.hastalar.some(function (x) { return !x.cikti && x.oda === h.oda && x.bas === h.bas; })) throw hata('Bu oda ve baş harflerle bir hasta zaten listede.'); }
        else if ((c.hastalar[i].sur | 0) !== h.sur) throw hata('Bu hastayı az önce başka biri güncelledi. Listeyi yenileyip yeniden açın.', 'cakisma');
        if (h.cikti && i >= 0 && !c.hastalar[i].cikti && u.rol === 'intern' && (c.hastalar[i].kirmiziydi === true || onc(c, c.hastalar[i]).oto === 'K' || renk(c.hastalar[i]) === 'K')) throw hata('Kritik (kırmızı kodlu) hastayı listeden yalnızca hekim çıkarabilir. Sorumlu asistana haber verin.', 'yetki');
        if (!h.cikti && !taramaTamam(h)) throw hata('Önce kırmızı bayrak taramasını tamamlayın.');
        if (!h.cikti && !renk(h)) throw hata('Hastanın rengini seçin: sarı veya yeşil.');
        if (i >= 0) { h.onceki = c.hastalar[i].onceki || ''; h.oncekiBayrak = c.hastalar[i].oncekiBayrak || []; h.oncekiNot = c.hastalar[i].oncekiNot || ''; h.oncekiVital = c.hastalar[i].oncekiVital; h.oncekiLab = c.hastalar[i].oncekiLab; h.oncekiGun = c.hastalar[i].oncekiGun; h.oncekiInd = c.hastalar[i].oncekiInd || null; h.ind = c.hastalar[i].ind || null; h.yuk = c.hastalar[i].yuk || null; h.kirmiziydi = c.hastalar[i].kirmiziydi === true || c.hastalar[i].guncel && renk(c.hastalar[i]) === 'K'; }
        if (kapatmaGerek(h)) { // kırmızı kendiliğinden kaybolmaz; hekim gerekçeyle kapatır
          if (u.rol === 'intern') throw hata('Kırmızı işareti yalnızca hekim kapatabilir. Sorumlu asistana haber verin.', 'yetki');
          if (renk(h) === 'Y') throw hata('Kırmızı hasta doğrudan yeşile geçirilemez. Bu devirde sarı seçin; sonraki devirde yeniden değerlendirilir.');
          if (h.kapatma.length < 10) throw hata('Bu hasta kırmızıydı. Kırmızıdan çıkarma gerekçesini yazın (ne düzeldi, kim değerlendirdi).');
          izle(u.id, 'kırmızı işareti kapattı', d.id + ' / ' + h.oda + ': ' + h.kapatma); if (c.hastalar[i].kapatma !== h.kapatma) kararYaz(u, d, h, [], 'kırmızı ölçüt çözüldü', 'K', renk(h), { aciklama: h.kapatma });
        }
        h.sur += 1; h.yazan = u.id; h.zaman = saat(ort.simdi());
        if (i < 0) c.hastalar.push(h); else c.hastalar[i] = h;
        depo.ekle('Girdiler', { zaman: yerel(ort.simdi()).slice(0, 19), kisi: u.id, yer: YERLER[u.yer], devir: d.id, kat: d.kat, vardiya: d.vardiya, oda: h.oda, bas: h.bas, renk: h.cikti || renk(h), icerik: JSON.stringify(h).slice(0, 45000) });
        if (renk(h) === 'K' && !h.cikti) d.kirmiziYok = ''; indKapat(d, c);
        icerikYaz(d.id, c); depo.guncelle('Devirler', d.id, sayilar(d, c.hastalar, c)); return paket(d);
      },
      kirmiziYok: function (u, a) {
        yetki(u, ['intern', 'asistan', 'hoca', 'yonetici']); var d = devirAl(a.id); gorebilir(u, d); var c = icerik(d.id); if (d.durum !== 'taslak') throw hata('Bu devir gönderilmiş.');
        if (c.hastalar.some(function (h) { return !h.cikti && renk(h) === 'K'; })) throw hata('Listede kırmızı hasta var.');
        d.kirmiziYok = u.id; depo.guncelle('Devirler', d.id, d); izle(u.id, 'kırmızı hasta yok beyanı', d.id); return paket(d);
      },
      gonder: function (u, a) {
        yetki(u, ['asistan', 'hoca', 'yonetici']);
        var d = devirAl(a.id), c = icerik(d.id), n = ort.simdi(); if (d.durum !== 'taslak') throw hata('Bu devir zaten gönderilmiş.'); gorebilir(u, d);
        var sn = sonDevir(d.kat); if (sn && sn.gun + (sn.vardiya === 'sabah' ? '0' : '1') > d.gun + (d.vardiya === 'sabah' ? '0' : '1')) throw hata('Bu taslak eski (' + d.gun + '). Kat için daha yeni bir devir gönderilmiş; yeni taslak açın.');
        var L = c.hastalar.filter(function (h) { return !h.cikti; }), bekleyen = L.filter(function (h) { return !h.guncel; });
        if (bekleyen.length) throw hata('Güncellenmemiş hasta var: ' + bekleyen.map(function (h) { return h.oda; }).join(', '));
        if (!L.some(function (h) { return renk(h) === 'K'; }) && !d.kirmiziYok) throw hata('Kırmızı hasta ekleyin veya “kırmızı hasta yok” beyanını verin.');
        var kritik = []; L.forEach(function (h) { if (renk(h) !== 'K') return; var e = eksikler(h).filter(function (x) { return x.k; }); if (e.length) kritik.push(h.oda + ' ' + h.bas + ': ' + e.map(function (x) { return x.ad; }).join(', ')); });
        var ger = metin(a.gerekce, 200); if (kritik.length && ger.length < 10) return { eksik: kritik };
        kimlikDenetle(ger);
        if (!a.imza) return { onay: true }; imza(u, a.imza); if (indKapat(d, c)) icerikYaz(d.id, c);
        d.durum = 'gonderildi'; d.gonderen = u.id; d.gonderenCihaz = u.cihaz; d.gonderim = yerel(n).slice(0, 19); d.gerekce = kritik.length ? ger : '';
        izlemSay(d, c); d.zamaninda = d.gun === gun(n) && saat(n) <= AYAR[d.vardiya + 'Son'] ? '1' : '0'; depo.guncelle('Devirler', d.id, sayilar(d, c.hastalar, c));
        c.hastalar.forEach(function (h) { depo.ekle('Hastalar', { devir: d.id, gun: d.gun, kat: d.kat, vardiya: d.vardiya, hasta: h.hid, oncelik: h.cikti ? '' : onc(c, h).renk, indirme: h.ind ? NEDEN[h.ind.neden] + (h.ind.bitis ? ' (sona erdi)' : '') : '', oda: h.oda, bas: h.bas, yas: h.yas, yatis: h.yatis, renk: h.cikti ? 'çıktı' : renk(h), bayraklar: tumBayrak(h).join(', '), sari: sariBayrak(h).join(', '), lab: labYazi(h), ivedi: h.ivedi, kapatma: h.kapatma, tani: h.tani, ta: h.vital.ta, nabiz: h.vital.nabiz, solunum: h.vital.ss, news2: (news(h.vital) || {}).puan, spo2: h.vital.spo2, ates: h.vital.ates, durum: h.durum, isler: h.isler.map(function (x) { return x.s + ' ' + x.is; }).join(' | '), eger: h.eger.map(function (x) { return x.e + ' → ' + x.y; }).join(' | '), alerji: h.alerji, haber: h.haber, cikti: h.cikti, plan: PLAN[h.plan] || '', diyalizNot: h.hdn || '', yazan: h.yazan, puan: h.cikti ? '' : hastaPuan(h), eksik: h.cikti ? '' : eksikler(h).map(function (x) { return x.ad; }).join(', ') }); });
        izle(u.id, 'devri verdi (onay)', d.id); return paket(d);
      },
      teslim: function (u, a) {
        yetki(u, ['asistan', 'hoca', 'yonetici']);
        var d = devirAl(a.id), c = icerik(d.id); if (d.durum !== 'gonderildi') throw hata('Bu devir teslim alınmaya uygun değil.');
        if (d.gonderen === u.id) throw hata('Devri veren kişi teslim alamaz; devri alan hekim kendi baş harfleriyle girmeli.');
        var g = a.gorulen || [], kalan = c.hastalar.filter(function (h) { return !h.cikti && onc(c, h).renk === 'K' && g.indexOf(h.hid) < 0; });
        if (kalan.length) throw hata('Önce kırmızı hastaları görün: ' + kalan.map(function (h) { return h.oda; }).join(', '));
        if (a.degerlendirme !== 'tam' && a.degerlendirme !== 'eksik') throw hata('Devrin yeterli olup olmadığını işaretleyin.');
        var n = metin(a.eksikNot, 300); if (a.degerlendirme === 'eksik' && n.length < 5) throw hata('Neyin eksik olduğunu yazın.'); kimlikDenetle(n);
        imza(u, a.imza);
        if (d.k > 0 && a.tekrar !== true) throw hata('Kırmızı hastaların planını devir verene kendi sözlerinizle tekrarlayın ve kutuyu işaretleyin.');
        d.tekrar = a.tekrar === true ? '1' : ''; d.durum = 'teslim'; d.alan = u.id; d.alanCihaz = u.cihaz; d.teslim = yerel(ort.simdi()).slice(0, 19); d.degerlendirme = a.degerlendirme; d.eksikNot = n; depo.guncelle('Devirler', d.id, d); izle(u.id, 'devri aldı (onay)', d.id); return paket(d);
      },
      not: function (u, a) {
        var d = devirAl(a.id), c = icerik(d.id), m = metin(a.metin, 400); gorebilir(u, d); if (d.durum === 'taslak') throw hata('Devir henüz gönderilmedi.');
        if (m.length < 5) throw hata('Notu yazın.'); kimlikDenetle(m); if (!c.hastalar.some(function (h) { return h.hid === a.hid; })) throw hata('Hasta seçin.');
        c.notlar.push({ hid: a.hid, gun: gun(ort.simdi()), saat: saat(ort.simdi()), kim: u.id, metin: m }); icerikYaz(d.id, c); izle(u.id, 'ek not', d.id);
        taslagaIsle(d, a.hid, function (h) { ekNot(h, saat(ort.simdi()) + ' ' + m); }); return paket(d);
      },
      is: function (u, a) { // devirdeki işi yapıldı işaretler veya işareti geri alır
        yetki(u, ['intern', 'asistan', 'hoca', 'yonetici']);
        var x = acikDevir(u, a.id, a.hid), i = a.i | 0, w = (x.h.isler || [])[i], k = a.hid + '|' + i, m = metin(a.sonuc, 200); if (!w) throw hata('İş bulunamadı.'); kimlikDenetle(m);
        if (a.geri === true) { if (!x.c.yapilan[k]) throw hata('Bu iş zaten açık.'); delete x.c.yapilan[k]; }
        else { if (x.c.yapilan[k]) throw hata('Bu iş ' + x.c.yapilan[k].saat + '’de ' + x.c.yapilan[k].kim + ' tarafından tamamlanmış. Sayfayı yenileyin.'); x.c.yapilan[k] = { kim: u.id, saat: saat(ort.simdi()), sonuc: m }; }
        icerikYaz(x.d.id, x.c); depo.guncelle('Devirler', x.d.id, izlemSay(x.d, x.c)); izle(u.id, a.geri === true ? 'işi yeniden açtı' : 'işi tamamladı', x.d.id + ' / ' + x.h.oda + ': ' + w.is); izlemYaz(u, x, a.geri === true ? 'iş geri açıldı' : 'iş tamamlandı', '', '', w.s + ' ' + w.is + (m ? ': ' + m : ''));
        taslagaIsle(x.d, a.hid, function (h) { if (h.guncel) return; if (a.geri === true) h.isler.push({ s: w.s, is: w.is }); else h.isler = h.isler.filter(function (y) { return y.is !== w.is || y.s !== w.s; }); ekNot(h, (a.geri === true ? '✗ ' : '✓ ') + saat(ort.simdi()) + ' ' + w.is + (m ? ': ' + m : '')); }); return paket(x.d);
      },
      olcum: function (u, a) { // devirden sonraki vital bulgular; yeni kırmızı ölçüt hekim değerlendirene kadar uyarı verir
        yetki(u, ['intern', 'asistan', 'hoca', 'yonetici']);
        var x = acikDevir(u, a.id, a.hid), v = vitalAl(a.vital || {}), al = a.lab || {}, lb = {}, L = x.c.olcum.filter(function (o) { return o.hid === a.hid; }), on = L.length ? L[L.length - 1].vital : x.h.vital || {}; ['k', 'na', 'ca', 'hb', 'ph', 'laktat'].forEach(function (k) { if (al[k]) lb[k] = metin(al[k], 5); }); aralik(v, lb); kimlikDenetle(v.o2); var OL0 = L.slice();
        if (!['ta', 'nabiz', 'ss', 'spo2', 'ates', 'seker', 'bilinc'].some(function (k) { return v[k]; }) && !Object.keys(lb).length) throw hata('En az bir ölçüm girin.');
        v.bazalTa = (x.h.vital || {}).bazalTa || ''; v.hiperkapni = (x.h.vital || {}).hiperkapni === true; v.saat = saat(ort.simdi());
        if (L.length > 39) throw hata('Bu devirde bir hasta için en çok 40 ölçüm girilebilir.');
        var B = tumBayrak({ bayrak: [], vital: v, lab: lb, diyaliz: x.h.diyaliz }), eski = otoOlcut(x.h, OL0), n = news(v), n0 = news(on), acikVar = L.some(function (o) { return o.uyari.length && !o.deger; });
        var yeni = B.filter(function (b) { return eski.indexOf(b) < 0; }); if (!yeni.length && (acikVar || n && n0 && n.puan > n0.puan)) yeni = B;
        if (!yeni.length && x.h.ind && !x.h.ind.bitis && indBitti(x.h, OL0.concat([{ vital: v, lab: lb, uyari: [], deger: null }]), ort.simdi())) yeni = B.length ? B : otoOlcut(x.h, OL0); // hekimin yazdığı sınır aşıldı
        x.c.olcum.forEach(function (o) { if (o.hid === a.hid && o.uyari.length && !o.deger && yeni.length) o.deger = { kim: '', saat: v.saat, metin: 'yerine yeni ölçüm girildi' }; });
        x.c.olcum.push({ oid: uid(), hid: a.hid, gun: gun(ort.simdi()), saat: v.saat, kim: u.id, vital: v, lab: lb, uyari: yeni, deger: null }); indKapat(x.d, x.c);
        var o = x.c.olcum[x.c.olcum.length - 1]; icerikYaz(x.d.id, x.c); depo.guncelle('Devirler', x.d.id, izlemSay(x.d, x.c)); izle(u.id, 'yeni vital girdi', x.d.id + ' / ' + x.h.oda); izlemYaz(u, x, 'ölçüm', n ? n.puan : '', yeni.join(', '), JSON.stringify({ vital: v, lab: lb }));
        taslagaIsle(x.d, a.hid, function (h) { ekNot(h, olcumYazi(o)); if (h.guncel) return; h.oncekiVital = v; if (B.length) { h.onceki = 'K'; h.oncekiBayrak = B.concat((h.oncekiBayrak || []).filter(function (b) { return B.indexOf(b) < 0; })); } }); return paket(x.d);
      },
      indir: function (u, a) { // kırmızı -> sarı: süreli, gerekçeli, yalnızca hekim
        if (['asistan', 'hoca', 'yonetici'].indexOf(u.rol) < 0) throw hata('Önceliği yalnızca hekim düşürebilir.', 'yetki');
        var x = kararDevir(a.id, a.hid); gorebilir(u, x.d); var d = x.d, c = x.c, h = x.h, OL = olc(c, h), n = ort.simdi(), o = oncelik(h, OL, n);
        if (d.durum === 'taslak' && !h.guncel) throw hata('Önce hastayı bu devirde değerlendirin.');
        if (o.renk !== 'K') throw hata('Bu hastanın devir önceliği kırmızı değil.');
        var K = kilit(h, OL); if (K.length) throw hata('Bu durum çözülmeden öncelik düşürülemez: ' + K.join('; ') + '.', 'kilit');
        if (!Object.prototype.hasOwnProperty.call(NEDEN, a.neden)) throw hata('Gerekçe seçin.');
        var ac = metin(a.aciklama, 300); kimlikDenetle(ac);
        if (a.neden === 'diger' && ac.length < 10) throw hata('“Diğer” gerekçesinde açıklama zorunludur.');
        if (a.neden === 'uzman' && u.rol === 'asistan' && ac.length < 5) throw hata('Değerlendiren uzmanı ve kararını açıklamaya yazın.');
        if (a.dogrulama === 'bekliyor') throw hata('Ölçüm veya laboratuvar hatası şüphesinde önce doğrulayın. Sonuç gelene kadar hasta kırmızı kalır.');
        if (a.dogrulama !== 'yok' && a.dogrulama !== 'dogrulandi') throw hata('Ölçüm hatası şüphesi sorusunu yanıtlayın.');
        if (a.guvenli !== true) throw hata('Acil durumların bulunmadığını doğrulayın.');
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(a.tekrar || '')) throw hata('Yeniden değerlendirme saatini yazın.');
        var ms = Date.parse(gun(n) + 'T' + a.tekrar + ':00+03:00'); if (ms <= n) ms += 86400000; if (ms - n > AYAR.indirmeSaat * 3600000) throw hata('Yeniden değerlendirme en geç ' + AYAR.indirmeSaat + ' saat içinde olmalı.');
        var S = sinirAlan(h, OL).map(function (z) { var y = sayi((a.sinir || {})[z.k + '-' + z.yon]); if (y == null) y = z.d; if (z.yon === 'alt' ? y > z.d : y < z.d) throw hata(z.ad + ' sınırı şu anki değerle çelişiyor (' + String(z.d).replace('.', ',') + ').');
          if (z.k === 'spo2' && y < 88 || z.k === 'k' && z.yon === 'ust' && y >= 6.5) throw hata(z.ad + ' için bu sınır kabul edilmez; indirmeye kapalı aralıkta.'); if (y < z.d * 0.5 || y > z.d * 1.5) throw hata(z.ad + ' sınırını kontrol edin.'); return { k: z.k, ad: z.ad, yon: z.yon, d: y }; });
        imza(u, a.imza); var nw = news(hal(h, OL).vital);
        h.ind = { neden: a.neden, aciklama: ac, dogrulama: a.dogrulama, kim: u.id, rol: u.rol, gun: gun(n), saat: saat(n), ms: n, tekrar: a.tekrar, tekrarMs: ms, olcut: otoOlcut(h, OL), news: nw ? nw.puan : null, sinir: S, bitis: null };
        kararBitir(x); izle(u.id, 'önceliği sarıya indirdi', d.id + ' / ' + h.oda + ': ' + NEDEN[a.neden] + (ac ? ', ' + ac : '') + ', yeniden ' + a.tekrar);
        kararYaz(u, d, h, OL, 'indirme', 'K', 'S', { neden: NEDEN[a.neden], aciklama: ac, dogrulama: a.dogrulama === 'yok' ? 'şüphe yok' : 'yinelenerek doğrulandı', sinir: S, tekrarMs: ms });
        if (d.durum !== 'taslak') taslagaIsle(d, h.hid, function (t) { ekNot(t, saat(n) + ' öncelik sarıya indirildi: ' + NEDEN[a.neden] + (ac ? ', ' + ac : '')); }); return paket(d);
      },
      yukselt: function (u, a) { // yükseltme herkese ve her zaman açıktır
        yetki(u, ['intern', 'asistan', 'hoca', 'yonetici']);
        var x = kararDevir(a.id, a.hid); gorebilir(u, x.d); var d = x.d, c = x.c, h = x.h, OL = olc(c, h), n = ort.simdi(), o = oncelik(h, OL, n), y = a.renk === 'S' ? 'S' : 'K', s = { K: 3, S: 2, Y: 1, '': 0 }, ac = metin(a.aciklama, 300); kimlikDenetle(ac);
        if (d.durum === 'taslak' && !h.guncel) throw hata('Önce hastayı bu devirde değerlendirin.');
        if (s[y] <= s[o.renk]) throw hata('Hasta zaten bu öncelikte veya daha yüksekte.'); if (ac.length < 5) throw hata('Yükseltme nedenini kısaca yazın.');
        if (o.gecerli) h.ind.bitis = { ms: n, neden: 'Öncelik yükseltildi: ' + ac }; h.yuk = { renk: y, kim: u.id, gun: gun(n), saat: saat(n), aciklama: ac };
        kararBitir(x); izle(u.id, 'önceliği yükseltti', d.id + ' / ' + h.oda + ': ' + ac); kararYaz(u, d, h, OL, 'yükseltme', o.renk, y, { aciklama: ac });
        if (d.durum !== 'taslak') taslagaIsle(d, h.hid, function (t) { ekNot(t, saat(n) + ' öncelik yükseltildi: ' + ac); if (!t.guncel && y === 'K') t.onceki = 'K'; }); return paket(d);
      },
      degerlendir: function (u, a) {
        if (u.rol === 'intern') throw hata('Uyarıyı yalnızca hekim kapatabilir. Sorumlu asistana haber verin.', 'yetki');
        var x = acikDevir(u, a.id, a.hid), o = x.c.olcum.filter(function (y) { return y.oid === a.oid && y.hid === a.hid; })[0], m = metin(a.metin, 300); if (!o || !o.uyari.length) throw hata('Uyarı bulunamadı.'); if (o.deger) throw hata('Bu uyarı zaten değerlendirilmiş. Sayfayı yenileyin.');
        if (m.length < 8) throw hata('Değerlendirmeyi yazın: ne bulundu, ne yapıldı, kime danışıldı?'); kimlikDenetle(m); o.deger = { kim: u.id, saat: saat(ort.simdi()), metin: m };
        icerikYaz(x.d.id, x.c); depo.guncelle('Devirler', x.d.id, izlemSay(x.d, x.c)); izle(u.id, 'uyarıyı değerlendirdi', x.d.id + ' / ' + x.h.oda + ': ' + m); izlemYaz(u, x, 'değerlendirme', '', o.uyari.join(', '), m);
        taslagaIsle(x.d, a.hid, function (h) { ekNot(h, o.deger.saat + ' değerlendirme: ' + m); }); return paket(x.d);
      },
      aktar: function (u, a) { // dosya dışarı alınmadan önce kayda geçer
        var d = devirAl(a.id); gorebilir(u, d); if (a.tur !== 'pdf' && a.tur !== 'docx') throw hata('Dosya türü geçersiz.');
        var h = a.hid ? icerik(d.id).hastalar.filter(function (x) { return x.hid === a.hid; })[0] : null; if (a.hid && !h) throw hata('Hasta bulunamadı.');
        izle(u.id, (h ? 'hasta notunu' : 'kat devrini') + ' dışa aktardı (' + a.tur + ')', d.id + (h ? ' / ' + h.oda : '')); return paket(d);
      },
      arsiv: function (u, a) {
        var b = gun(ort.simdi()), ilk = u.rol === 'intern' || u.rol === 'asistan' ? gunEkle(b, -AYAR.asistanArsivGun) : '0000';
        var bas = a.bas > ilk ? a.bas : ilk, son = a.son || b;
        return { liste: depo.oku('Devirler').filter(function (d) { return d.gun >= bas && d.gun <= son && (!a.kat || d.kat === a.kat); }).sort(function (x, y) { return x.gun + x.acilis < y.gun + y.acilis ? 1 : -1; }).slice(0, 400), kisiler: adlar() };
      },
      denetim: function (u, a) {
        yetki(u, ['hoca', 'yonetici']);
        var b = gun(ort.simdi()), gs = Math.min(62, Math.max(1, a.gun | 0 || 14)), bas = gunEkle(b, 1 - gs), ilkGun, izg = [], P = {};
        var T = depo.oku('Devirler'), D = T.filter(function (d) { return d.gun >= bas && d.gun <= b; });
        ilkGun = T.reduce(function (m, d) { return d.gun < m ? d.gun : m; }, b); // uygulama başlamadan önceki günler eksik sayılmaz
        for (var i = 0; i < gs; i++) { var g = gunEkle(b, -i); if (g < ilkGun) break;
          ['sabah', 'aksam'].forEach(function (v) { if (v === 'aksam' && haftaSonu(g) && !AYAR.haftaSonuAksam) return;
            if (g === ilkGun && v === 'sabah' && !D.some(function (x) { return x.gun === g && x.vardiya === 'sabah'; })) return;
            var gec = g < b || saat(ort.simdi()) > AYAR[v + 'Son'];
            izg.push({ gun: g, vardiya: v, katlar: KATLAR.map(function (k) { var d = D.filter(function (x) { return x.gun === g && x.kat === k.id && x.vardiya === v; })[0]; return d ? { id: d.id, durum: d.durum, zamaninda: d.zamaninda, puan: d.puan, acik: d.acik } : { durum: gec ? 'yok' : 'bekleniyor' }; }) }); }); }
        if (u.rol === 'yonetici') {
          var p = function (id) { return P[id] = P[id] || { id: id, gonderdi: 0, puanT: 0, zam: 0, gerekceli: 0, eksikBildirim: 0, onaysiz: 0, aldi: 0, hasta: 0, hPuanT: 0 }; };
          D.forEach(function (d) { if (d.durum === 'taslak') return; var x = p(d.gonderen); x.gonderdi++; x.puanT += Number(d.puan); x.zam += Number(d.zamaninda); if (d.gerekce) x.gerekceli++; if (d.degerlendirme === 'eksik') x.eksikBildirim++; if (d.alan) p(d.alan).aldi++; else x.onaysiz++;
 });
          depo.oku('Hastalar').forEach(function (h) { if (h.gun < bas || h.gun > b || h.cikti || !h.yazan) return; var y = p(h.yazan); y.hasta++; y.hPuanT += Number(h.puan); });
        }
        var KR = { indirme: 0, donus: 0, sure: 0, yukseltme: 0, neden: {} }; depo.oku('RiskKararlari').forEach(function (k) { if (k.gun < bas || k.gun > b) return; if (k.islem === 'indirme') { KR.indirme++; KR.neden[k.neden] = (KR.neden[k.neden] || 0) + 1; } else if (k.islem === 'yükseltme') KR.yukseltme++; else if (k.islem === 'otomatik geri dönüş') { KR.donus++; if (k.aciklama.indexOf('süresi doldu') > 0) KR.sure++; } });
        izle(u.id, 'denetimi görüntüledi'); return { karar: KR, izgara: izg, kisi: Object.keys(P).map(function (k) { return P[k]; }), kisiler: adlar() };
      },
      kisiler: function (u) { yetki(u, ['yonetici']); return { pinli: pinli(), liste: depo.oku('Kisiler').map(function (k) { return { durum: k.durum || '', kayitli: !!k.pinOzet, id: k.id, yer: k.yer, rol: k.rol, ilk: k.ilk, son: k.son, cihaz: k.cihazlar.split(' ').filter(Boolean).length }; }).sort(function (a, b) { return a.son < b.son ? 1 : -1; }), hareket: depo.oku('Kayitlar').slice(-100).reverse() }; }
    };
    function adlar() { var o = {}; depo.oku('Kisiler').forEach(function (k) { o[k.id] = k.id + ' (' + (YERLER[k.yer] || '') + ')'; }); return o; }
    return {
      yaziyorMu: function (i) { return ['ozet', 'arsiv', 'kisiler', 'durum', 'ekip'].indexOf(i) < 0; },
      ilkKurulum: function (ekip) { // ekip şifresini kurar, tek kullanımlık yönetici şifresi üretir
        if (ayar('yonetici')) return null; var p = 'Yonetici-' + ort.rast().slice(0, 8); sifreYaz('yonetici', p, true); if (ekip) sifreYaz('ekip', ekip); return p;
      },
      yoneticiSifirla: function () { // yalnızca betik sahibinin çalıştırdığı sifreYenile işlevi kullanır
        var p = 'Yonetici-' + ort.rast().slice(0, 8); sifreYaz('yonetici', p, true); depo.temizle('Oturumlar', function (o) { return o.rol === 'yonetici'; }); izle('?', 'yönetici şifresi sıfırlandı'); return p;
      },
      istek: function (r) {
        try {
          if (!r || !Object.prototype.hasOwnProperty.call(I, r.islem)) throw hata('Bilinmeyen işlem.');
          var u = null; if (['giris', 'durum', 'kayit', 'pinYenile'].indexOf(r.islem) < 0) { u = oturum(r.jeton); if (u.degis === '1' && ['sifreBelirle', 'cikis'].indexOf(r.islem) < 0) throw hata('Önce yönetici şifrenizi belirleyin.', 'sifre'); }
          var s = I[r.islem](u, r); if (s.devir) s.kisiler = adlar(); s.tamam = true; return s;
        } catch (e) { if (!e.kod && ort.gunluk) ort.gunluk(e); return { tamam: false, hata: e.kod ? e.message : 'Beklenmeyen hata. Yeniden deneyin.', kod: e.kod || 'ic' }; }
      }
    };
  }
  return { NEDEN: NEDEN, hal: hal, otoRisk: otoRisk, otoOlcut: otoOlcut, kilit: kilit, sinirAlan: sinirAlan, oncelik: oncelik, PLAN: PLAN, abh: abh, izlem: izlem, isZamani: isZamani, KATLAR: KATLAR, VARDIYA: VARDIYA, AYAR: AYAR, BAYRAK: BAYRAK, ROL: ROL, YERLER: YERLER, basTemizle: basTemizle, kur: kur, news: news, oksijen: oksijen, sayi: sayi, oab: oab, sariBayrak: sariBayrak, ivediGerek: ivediGerek, kapatmaGerek: kapatmaGerek, labYazi: labYazi, KRONIK: KRONIK, renk: renk, tumBayrak: tumBayrak, vitalBayrak: vitalBayrak, taramaTamam: taramaTamam, eksikler: eksikler, hastaPuan: hastaPuan, gun: gun, saat: saat, gunEkle: gunEkle, haftaSonu: haftaSonu, sha: sha };
})();
if (typeof module !== 'undefined') module.exports = DEVIR;

/* ===== Google Apps Script bağlantısı =====
   1) kurulum işlevini bir kez çalıştırın: kayıt tablosu ve yönetici girişi oluşur.
   2) Dağıt > Yeni dağıtım > Web uygulaması: "Ben" olarak çalıştır, erişim "Herkes".
   3) Çıkan adresi GitHub'daki config.js dosyasına yazın. */
/* Ekip şifresini yalnızca Apps Script'teki kopyaya yazın; GitHub herkese açıktır. */
var EKIP_SIFRESI = '';
var TABLO = {
  Ayarlar: ['id', 'ozet', 'tuz', 'degis', 'hatali', 'kilit'],
  Kisiler: ['id', 'bas', 'yer', 'rol', 'ilk', 'son', 'cihazlar', 'durum', 'pinOzet', 'pinTuz', 'pinHatali', 'pinKilit', 'pinIzin'],
  Cihazlar: ['id', 'ilk'],
  Oturumlar: ['id', 'kullanici', 'rol', 'yer', 'cihaz', 'degis', 'bitis'],
  Girdiler: ['zaman', 'kisi', 'yer', 'devir', 'kat', 'vardiya', 'oda', 'bas', 'renk', 'icerik'],
  Devirler: ['id', 'gun', 'kat', 'vardiya', 'durum', 'acan', 'acilis', 'gonderen', 'gonderenCihaz', 'gonderim', 'zamaninda', 'gerekce', 'kirmiziYok', 'alan', 'alanCihaz', 'teslim', 'tekrar', 'degerlendirme', 'eksikNot', 'k', 's', 'y', 'puan', 'acik', 'uyari', 'sonraki'],
  Icerik: ['id', 'j1', 'j2', 'j3'],
  Hastalar: ['devir', 'gun', 'kat', 'vardiya', 'oda', 'bas', 'yas', 'yatis', 'renk', 'bayraklar', 'tani', 'ta', 'nabiz', 'solunum', 'news2', 'spo2', 'ates', 'durum', 'isler', 'eger', 'alerji', 'haber', 'cikti', 'yazan', 'puan', 'eksik', 'sari', 'lab', 'ivedi', 'kapatma', 'plan', 'diyalizNot', 'hasta', 'oncelik', 'indirme'],
  Izlem: ['zaman', 'kisi', 'devir', 'kat', 'oda', 'bas', 'tur', 'news2', 'uyari', 'icerik', 'hasta', 'otoRisk', 'oncelik'],
  RiskKararlari: ['zaman', 'devir', 'gun', 'kat', 'vardiya', 'hasta', 'oda', 'bas', 'islem', 'news2', 'news2Eksik', 'otoRisk', 'otoOlcut', 'oncekiOncelik', 'yeniOncelik', 'neden', 'aciklama', 'olcumDogrulama', 'sinirlar', 'tekrar', 'kim', 'rol', 'degerler'],
  Kayitlar: ['zaman', 'kullanici', 'islem', 'hedef']
};
function kitap_() { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('DEPO')); }
function depo_() {
  var ss = kitap_(), bellek = {}, yaprak = {}, son = {}, KUCUK = { Ayarlar: 1, Kisiler: 1, Cihazlar: 1, Oturumlar: 1, Devirler: 1 };
  // Hız için her tablo istek başına en çok bir kez okunur; yazılanlar bellekte de güncellenir.
  var sf = function (t) { if (!yaprak[t]) { yaprak[t] = ss.getSheetByName(t); if (!yaprak[t]) { yaprak[t] = ss.insertSheet(t); yaprak[t].getRange(1, 1, 1, TABLO[t].length).setValues([TABLO[t]]).setFontWeight('bold'); yaprak[t].setFrozenRows(1); } else if (t === 'Hastalar' || t === 'Izlem' || t === 'Kisiler') genislet_(yaprak[t], t); } return yaprak[t]; };
  var sonSatir = function (t) { return son[t] || (son[t] = Math.max(1, sf(t).getLastRow())); };
  // Hücreler metin biçimindedir: "=" ile başlayan yazı formüle, "3-1" tarihe dönüşmez.
  var dizi = function (t, o) { return TABLO[t].map(function (k) { return o[k] == null ? '' : String(o[k]); }); };
  var nesne = function (t, r) { var o = {}; TABLO[t].forEach(function (k, i) { o[k] = String(r[i] == null ? '' : r[i]); }); return o; };
  var tum = function (t) { if (!bellek[t]) { var n = sonSatir(t); bellek[t] = n < 2 ? [] : sf(t).getRange(2, 1, n - 1, TABLO[t].length).getValues(); } return bellek[t]; };
  var bulunan = {};
  var satir = function (t, id) {
    if (KUCUK[t] || bellek[t]) { var L = tum(t); for (var i = 0; i < L.length; i++) if (String(L[i][0]) === String(id)) return i + 2; return 0; }
    if (bulunan[t + id]) return bulunan[t + id]; var n = sonSatir(t); if (n < 2) return 0;
    var c = sf(t).getRange(2, 1, n - 1, 1).createTextFinder(id).matchEntireCell(true).findNext(); return c ? bulunan[t + id] = c.getRow() : 0;
  };
  var yaz = function (t, n, o) { var d = dizi(t, o); sf(t).getRange(n, 1, 1, TABLO[t].length).setNumberFormat('@').setValues([d]); if (bellek[t]) bellek[t][n - 2] = d; };
  return {
    oku: function (t) { return tum(t).map(function (r) { return nesne(t, r); }); },
    tek: function (t, id) { var n = satir(t, id); return !n ? null : nesne(t, bellek[t] ? bellek[t][n - 2] : sf(t).getRange(n, 1, 1, TABLO[t].length).getValues()[0]); },
    ekle: function (t, o) { if (t === 'Devirler') genislet_(sf(t), t); var n = sonSatir(t) + 1; var m = sf(t).getMaxRows(); if (n > m) sf(t).insertRowsAfter(m, 200); /* silinen satırlar tabloyu kısaltır */ yaz(t, n, o); son[t] = n; },
    guncelle: function (t, id, o) { var n = satir(t, id); if (!n) throw new Error('kayıt yok'); yaz(t, n, o); },
    temizle: function (t, kos) { var L = this.oku(t); for (var i = L.length - 1; i >= 0; i--) if (kos(L[i])) { sf(t).deleteRow(i + 2); bellek[t].splice(i, 1); son[t] = sonSatir(t) - 1; } }
  };
}
// Yeni sürümde eklenen sütunları eski tabloya sona ekler; var olan kayıtlar değişmez.
function genislet_(s, t) {
  var n = TABLO[t].length; if (s.getMaxColumns() < n) s.insertColumnsAfter(s.getMaxColumns(), n - s.getMaxColumns());
  if (s.getLastColumn() < n) s.getRange(1, 1, 1, n).setValues([TABLO[t]]).setFontWeight('bold');
}
function motor_() { return DEVIR.kur(depo_(), { simdi: function () { return Date.now(); }, gunluk: function (h) { console.error(String(h && h.message)); }, rast: function () { return DEVIR.sha(Utilities.getUuid() + Utilities.getUuid()); } }); }
function doPost(e) {
  var r, s, kilit = null;
  try {
    if (e.postData.contents.length > 400000) throw new Error('buyuk'); r = JSON.parse(e.postData.contents); var m = motor_();
    if (m.yaziyorMu(r.islem)) { kilit = LockService.getScriptLock(); if (!kilit.tryLock(20000)) throw new Error('yogun'); }
    s = m.istek(r); SpreadsheetApp.flush();
  } catch (x) { s = { tamam: false, kod: 'ic', hata: x.message === 'yogun' ? 'Sunucu yoğun, yeniden deneyin.' : x.message === 'buyuk' ? 'Gönderilen kayıt çok büyük.' : 'Sunucu hatası.' }; }
  finally { if (kilit) kilit.releaseLock(); }
  return ContentService.createTextOutput(JSON.stringify(s)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return ContentService.createTextOutput('Dahiliye Devir sunucusu çalışıyor.'); }
function kurulum() {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('DEPO')) { Logger.log('Depo zaten kurulu: ' + kitap_().getUrl()); return; }
  var ss = SpreadsheetApp.create('Dahiliye Devir - KAYIT DEPOSU (paylaşmayın)'), ilk = ss.getSheets()[0];
  Object.keys(TABLO).forEach(function (t) { var s = ss.insertSheet(t); genislet_(s, t); s.getRange(1, 1, 1, TABLO[t].length).setValues([TABLO[t]]).setFontWeight('bold'); s.setFrozenRows(1); });
  ss.deleteSheet(ilk); p.setProperty('DEPO', ss.getId());
  var g = motor_().ilkKurulum(EKIP_SIFRESI);
  Logger.log('Kayıt deposu: ' + ss.getUrl()); Logger.log('Tek kullanımlık yönetici şifresi: ' + g + '  (ilk girişte kendi şifrenizi belirleyin)');
  if (!EKIP_SIFRESI) Logger.log('Ekip şifresi boş: yönetici olarak girip Kişiler sayfasından belirleyin.');
}
/* Yönetici şifresi unutulursa çalıştırın: günlükte yeni tek kullanımlık şifre yazar. */
function sifreYenile() { Logger.log('Tek kullanımlık yönetici şifresi: ' + motor_().yoneticiSifirla()); }
