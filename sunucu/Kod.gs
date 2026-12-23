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
  var AYAR = { aksamSon: '17:30', sabahSon: '08:30', haftaSonuAksam: false, oturumSaat: 12, asistanArsivGun: 7 };

  // Kırmızı bayraklar: biri bile işaretliyse hasta KIRMIZI olur, renk düşürülemez.
  var BAYRAK = [
    { id: 'solunum', g: 'Alarm bulgusu', ad: 'Solunum sıkıntısı veya artan oksijen ihtiyacı', n: 'Solunum ≤ 8 veya ≥ 25/dk, SpO₂ ≤ %91 (hedefi %88-92 olan hastada < %88 ya da oksijenle ≥ %97)' },
    { id: 'dolasim', g: 'Alarm bulgusu', ad: 'Dolaşım bozukluğu', n: 'Sistolik ≤ 90 veya ≥ 220 mmHg ya da bazale göre belirgin düşüş, nabız ≤ 40 veya ≥ 131/dk' },
    { id: 'bilinc', g: 'Alarm bulgusu', ad: 'Bilinç değişikliği, nöbet veya yeni nörolojik defisit', n: 'Yeni konfüzyon, uykuya meyil, uyandırılamama' },
    { id: 'sepsis', g: 'Alarm bulgusu', ad: 'Sepsis şüphesi veya nötropenik ateş', n: 'Ateşle titreme veya hipotansiyon; ateş ≤ 35 °C. Nötropenide tek ölçüm ≥ 38,3 °C ya da 1 saat süren ≥ 38,0 °C' },
    { id: 'kanama', g: 'Alarm bulgusu', ad: 'Aktif kanama', n: 'Hematemez, melena, hemoptizi; Hb’de hızlı düşüş' },
    { id: 'gogus', g: 'Alarm bulgusu', ad: 'Göğüs ağrısı, senkop veya yeni ritim bozukluğu', n: '' },
    { id: 'idrar', g: 'Alarm bulgusu', ad: 'İdrar azalması veya acil elektrolit sorunu', n: 'İdrar 6 saattir < 0,5 mL/kg/saat, K⁺ < 3,0 veya ≥ 6,0 mmol/L (düzenli diyaliz hastasında ≥ 6,5) ya da EKG değişikliği; nörolojik belirtili Na⁺ bozukluğu' },
    { id: 'seker', g: 'Alarm bulgusu', ad: 'Hipoglisemi veya diyabet acili', n: 'Şeker < 70 mg/dL ya da yüksek şekerle kusma, hızlı solunum, bilinç değişikliği' },
    { id: 'news', oto: true, g: 'Alarm bulgusu', ad: 'NEWS2 toplamı ≥ 5', n: 'Vital bulgulardan kendiliğinden hesaplanır' },
    { id: 'endise', g: 'Alarm bulgusu', ad: '“Bu hasta iyi değil” endişesi', n: 'Hekim, hemşire veya yakını endişeli' },
    { id: 'destek', g: 'Çok riskli hasta', ad: 'Vazopresör, ventilatör veya sürekli diyaliz', n: 'İnvaziv ya da noninvaziv solunum desteği dahil' },
    { id: 'ybu', g: 'Çok riskli hasta', ad: 'Yoğun bakım adayı veya son 24 saatte yoğun bakımdan çıkan', n: '' },
    { id: 'infuzyon', g: 'Çok riskli hasta', ad: 'Riskli infüzyon alıyor', n: 'İnsülin, potasyum, opioid veya sedatif' },
    { id: 'yeni', g: 'Çok riskli hasta', ad: 'Son 12 saatte yatan, tanısı veya planı netleşmemiş', n: '' },
    { id: 'onko', g: 'Bu kata özgü', kat: '1', ad: 'Tümör lizis, hiperkalsemi, spinal kord basısı, vena kava superior sendromu veya kemoterapi reaksiyonu', n: '' },
    { id: 'gis', g: 'Bu kata özgü', kat: '2', ad: 'Karaciğer yetmezliği, ensefalopati veya son 48 saatte kanama', n: '' },
    { id: 'islem', g: 'Bu kata özgü', kat: '3', ad: 'Son 24 saatte biyopsi veya girişimsel endoskopi ya da acil diyaliz gereksinimi', n: 'ERCP, polipektomi, bant ligasyonu, skleroterapi, PEG gibi. Tanısal endoskopi tek başına kırmızı yapmaz' },
    { id: 'hava', g: 'Bu kata özgü', kat: '4', ad: 'Zor hava yolu, bugün ekstübasyon veya artan destek ihtiyacı', n: '' }
  ];
  var ROL = { asistan: 'Asistan / rotasyoner', intern: 'İntern', hoca: 'Öğretim üyesi / uzman', yonetici: 'Yönetici' };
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
    ek('bilinç', v.bilinc || null, function (x) { return x === 'Uyanık' ? 0 : 3; });
    ek('ateş', sayi(v.ates), function (x) { return x <= 35 ? 3 : x <= 36 ? 1 : x <= 38 ? 0 : x <= 39 ? 1 : 2; });
    return n ? { puan: p, uc: uc, eksik: e } : null;
  }

  /* ---- hasta kuralları ---- */
  function vitalBayrak(v) {
    var b = [], ss = sayi(v.ss), sp = sayi(v.spo2), ta = sayi(v.ta), nb = sayi(v.nabiz), at = sayi(v.ates), sk = sayi(v.seker);
    if (ss != null && (ss <= 8 || ss >= 25) || sp != null && (v.hiperkapni ? sp < 88 || sp >= 97 && oksijen(v) : sp <= 91)) b.push('solunum');
    if (ta != null && (ta <= 90 || ta >= 220) || nb != null && (nb <= 40 || nb >= 131)) b.push('dolasim');
    if (v.bilinc && v.bilinc !== 'Uyanık') b.push('bilinc');
    if (at != null && at <= 35) b.push('sepsis');
    if (sk != null && sk < 70) b.push('seker');
    var nw = news(v); if (nw && nw.puan >= 5) b.push('news');
    return b;
  }
  function tumBayrak(h) {
    var s = {}; (h.bayrak || []).filter(function (x) { return x !== 'news'; }).concat(vitalBayrak(h.vital || {})).forEach(function (x) { s[x] = 1; });
    return BAYRAK.filter(function (b) { return s[b.id]; }).map(function (b) { return b.id; });
  }
  function taramaTamam(h) { return tumBayrak(h).length > 0 || h.bayrakYok === true; }
  function renk(h) { return tumBayrak(h).length ? 'K' : h.renk === 'S' ? 'S' : h.renk === 'Y' ? 'Y' : ''; }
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
    if (r === 'K') {
      if (!v.saat || !v.ta || !v.nabiz || !v.spo2 || !v.ss) ek(1, 'son vital bulgular ve saati');
      var nw = news(v); if (nw && nw.eksik.length) ek(0, 'NEWS2 için ' + nw.eksik.join(', '));
      if (!anlamli(h.durum)) ek(1, 'şu anki durum ve yapılanlar');
      if (!anlamli(h.haber)) ek(1, 'haberdar edilen kıdemli / uzman');
      if (!h.yatakBasi) ek(0, 'yatak başında devir');
    }
    return e;
  }
  var ALAN = { K: 12, S: 8, Y: 6 };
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
  function temizle(h, kat) {
    var v = h.vital || {}, id = {}; BAYRAK.forEach(function (b) { if (!b.oto && (!b.kat || b.kat === kat)) id[b.id] = 1; });
    var bas = basTemizle(h.bas);
    var o = {
      hid: metin(h.hid, 40), sur: h.sur | 0, oda: metin(h.oda, 12), bas: bas, yas: metin(h.yas, 3).replace(/\D/g, ''),
      yatis: /^\d{4}-\d\d-\d\d$/.test(h.yatis || '') ? h.yatis : '', tani: metin(h.tani, 200),
      bayrak: (h.bayrak || []).filter(function (x) { return id[x]; }), bayrakYok: h.bayrakYok === true, renk: h.renk === 'S' || h.renk === 'Y' ? h.renk : '',
      vital: { saat: metin(v.saat, 5), ta: metin(v.ta, 7), nabiz: metin(v.nabiz, 4), ss: metin(v.ss, 3), spo2: metin(v.spo2, 4), o2: metin(v.o2, 20), ates: metin(v.ates, 5), seker: metin(v.seker, 5), bilinc: metin(v.bilinc, 20), hiperkapni: v.hiperkapni === true },
      durum: metin(h.durum, 600), haber: metin(h.haber, 120), alerji: metin(h.alerji, 200),
      isler: (h.isler || []).slice(0, 8).map(function (x) { return { s: metin(x.s, 5), is: metin(x.is, 160) }; }).filter(function (x) { return x.is; }),
      eger: (h.eger || []).slice(0, 6).map(function (x) { return { e: metin(x.e, 120), y: metin(x.y, 160) }; }).filter(function (x) { return x.e || x.y; }),
      yatakBasi: h.yatakBasi === true, cikti: metin(h.cikti, 30), onceki: metin(h.onceki, 1), guncel: true
    };
    if (!o.oda) throw hata('Oda numarası gerekli.');
    if (tumBayrak(o).length) o.bayrakYok = false;
    kimlikDenetle([o.oda, o.tani, o.durum, o.haber, o.alerji, o.isler, o.eger]);
    return o;
  }

  /* ---- sunucu işlemleri ---- */
  function kur(depo, ort) { // ort: { simdi(), rast() }
    var uid = function () { return ort.rast().slice(0, 16); };
    var sifreOzet = function (p, tuz) { return sifreTur(p, tuz, ort.tur || 1500); }; // tur yalnızca deneme modunda düşürülür
    var izle = function (k, islem, hedef) { depo.ekle('Kayitlar', { zaman: yerel(ort.simdi()).slice(0, 19), kullanici: k, islem: islem, hedef: hedef || '' }); };
    var ayar = function (id) { return depo.tek('Ayarlar', id); };
    var ayarYaz = function (o) { if (ayar(o.id)) depo.guncelle('Ayarlar', o.id, o); else depo.ekle('Ayarlar', o); };
    var sifreYaz = function (id, p, degis) { var t = uid(); ayarYaz({ id: id, ozet: sifreOzet(p, t), tuz: t, degis: degis ? '1' : '0', hatali: '0', kilit: '0' }); };
    var sifreDene = function (id, p) {
      var y = ayar(id), n = ort.simdi(); if (!y) throw hata('Şifre henüz belirlenmemiş.', 'giris');
      if (Number(y.kilit) > n) throw hata('Çok sayıda hatalı deneme yapıldı. 15 dakika sonra yeniden deneyin.', 'giris');
      if (!p) throw hata(id === 'ekip' ? 'Bu cihazdan ilk giriş: ekip şifresini yazın.' : 'Yönetici şifresini yazın.', 'sifreGerek');
      if (sifreOzet(String(p), y.tuz) !== y.ozet) {
        y.hatali = String(Number(y.hatali) + 1); if (Number(y.hatali) >= 10) { y.kilit = String(n + 900000); y.hatali = '0'; }
        depo.guncelle('Ayarlar', id, y); izle('?', 'hatalı şifre: ' + id); throw hata('Şifre yanlış.', 'sifreGerek');
      }
      if (y.hatali !== '0') { y.hatali = '0'; depo.guncelle('Ayarlar', id, y); }
      return y;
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
    var paket = function (d) { var c = icerik(d.id); return { devir: d, hastalar: c.hastalar, notlar: c.notlar }; };
    var sayilar = function (d, L) { var y = L.filter(function (h) { return !h.cikti; }); d.k = y.filter(function (h) { return renk(h) === 'K'; }).length; d.s = y.filter(function (h) { return renk(h) === 'S'; }).length; d.y = y.filter(function (h) { return renk(h) === 'Y'; }).length; d.puan = devirPuan(L); return d; };
    var sonDevir = function (kat) { return depo.oku('Devirler').filter(function (d) { return d.kat === kat && d.durum !== 'taslak'; }).sort(function (a, b) { return a.gonderim < b.gonderim ? 1 : -1; })[0]; };
    function oturum(t) {
      var o = t && depo.tek('Oturumlar', sha(t)); if (!o || Number(o.bitis) < ort.simdi()) throw hata('Oturum süresi doldu. Yeniden giriş yapın.', 'oturum');
      return { id: o.kullanici, rol: o.rol, yer: o.yer, cihaz: o.cihaz, degis: o.degis };
    }
    var I = {
      giris: function (_, a) {
        var n = ort.simdi(), yon = a.yonetici === true, bas = basTemizle(a.bas), rol = yon ? 'yonetici' : a.rol;
        if (!ROL[rol] || rol === 'yonetici' && !yon) throw hata('Görevinizi seçin.'); if (!YERLER[a.yer]) throw hata('Çalıştığınız yeri seçin.');
        if (String(a.cihaz || '').length < 24) throw hata('Cihaz tanınamadı; sayfayı yenileyin.');
        var ch = sha(String(a.cihaz)).slice(0, 24), degis = '0';
        // Ekip şifresi her cihazda bir kez sorulur. Yönetici şifresi her girişte sorulur.
        if (yon) degis = sifreDene('yonetici', a.sifre).degis;
        else if (!depo.tek('Cihazlar', ch)) { sifreDene('ekip', a.sifre); depo.ekle('Cihazlar', { id: ch, ilk: yerel(n).slice(0, 19) }); }
        var t = depo.oku('Kisiler'), L = t.filter(function (k) { return k.bas === bas && (k.rol === 'yonetici') === yon; }), k = null;
        if (yon) k = L[0]; else if (a.kisi && a.kisi !== 'yeni') { k = L.filter(function (x) { return x.id === a.kisi; })[0]; if (!k) throw hata('Kişi bulunamadı.'); }
        else if (a.kisi !== 'yeni' && L.length) {
          if (L.length === 1 && L[0].cihazlar.indexOf(ch) >= 0 && L[0].yer === a.yer && L[0].rol === rol) k = L[0];
          else return { secim: L.map(function (x) { return { id: x.id, yer: x.yer, rol: x.rol, son: x.son }; }) };
        }
        var z = yerel(n).slice(0, 19);
        if (!k) { var no = 1, id = bas; while (t.some(function (x) { return x.id === id; })) id = bas + (++no); k = { id: id, bas: bas, yer: a.yer, rol: rol, ilk: z, son: z, cihazlar: ch }; depo.ekle('Kisiler', k); }
        else { k.yer = a.yer; k.rol = rol; k.son = z; if (k.cihazlar.indexOf(ch) < 0) k.cihazlar = (k.cihazlar + ' ' + ch).split(' ').slice(-10).join(' '); depo.guncelle('Kisiler', k.id, k); }
        var j = ort.rast(); depo.temizle('Oturumlar', function (o) { return Number(o.bitis) < n; });
        depo.ekle('Oturumlar', { id: sha(j), kullanici: k.id, rol: rol, yer: a.yer, cihaz: ch, degis: degis, bitis: String(n + AYAR.oturumSaat * 3600000) }); izle(k.id, 'giriş', YERLER[a.yer] + ', ' + ROL[rol] + ', cihaz ' + ch.slice(0, 6));
        return { jeton: j, ben: { id: k.id, rol: rol, yer: a.yer, degis: degis } };
      },
      cikis: function (u, a) { depo.temizle('Oturumlar', function (o) { return o.id === sha(a.jeton); }); izle(u.id, 'çıkış'); return {}; },
      sifreBelirle: function (u, a) {
        yetki(u, ['yonetici']); var p = String(a.yeni || ''); if (a.hangi !== 'ekip' && a.hangi !== 'yonetici') throw hata('Şifre türünü seçin.');
        if (p.length < (a.hangi === 'ekip' ? 5 : 8)) throw hata(a.hangi === 'ekip' ? 'Ekip şifresi en az 5 karakter olmalı.' : 'Yönetici şifresi en az 8 karakter olmalı.');
        if (!(u.degis === '1' && a.hangi === 'yonetici')) sifreDene('yonetici', a.mevcut); // açık unutulan oturumla şifre değiştirilemez
        var diger = ayar(a.hangi === 'ekip' ? 'yonetici' : 'ekip'); if (diger && sifreOzet(p, diger.tuz) === diger.ozet) throw hata('Ekip ve yönetici şifreleri farklı olmalı.');
        if (u.degis === '1' && a.hangi === 'yonetici' && sifreOzet(p, ayar('yonetici').tuz) === ayar('yonetici').ozet) throw hata('Geçici şifreden farklı bir şifre seçin.');
        sifreYaz(a.hangi, p); izle(u.id, 'şifre değişti: ' + a.hangi);
        if (a.hangi === 'ekip') { depo.temizle('Cihazlar', function () { return true; }); depo.temizle('Oturumlar', function (o) { return o.rol !== 'yonetici'; }); }
        else { depo.temizle('Oturumlar', function (o) { return o.rol === 'yonetici' && o.id !== sha(a.jeton); }); var o = depo.tek('Oturumlar', sha(a.jeton)); o.degis = '0'; depo.guncelle('Oturumlar', o.id, o); u.degis = '0'; }
        return { ben: { id: u.id, rol: u.rol, yer: u.yer, degis: u.degis } };
      },
      ozet: function (u) {
        var D = depo.oku('Devirler');
        return { ben: { id: u.id, rol: u.rol, yer: u.yer, degis: u.degis }, saat: saat(ort.simdi()), gun: gun(ort.simdi()), katlar: KATLAR.map(function (k) { var L = D.filter(function (d) { return d.kat === k.id; }); return { id: k.id, taslak: L.filter(function (d) { return d.durum === 'taslak'; }).sort(function (a, b) { return a.acilis < b.acilis ? 1 : -1; })[0] || null, son: L.filter(function (d) { return d.durum !== 'taslak'; }).sort(function (a, b) { return a.gonderim < b.gonderim ? 1 : -1; })[0] || null }; }) };
      },
      ac: function (u, a) { // o gün ve vardiya için devri açar; önceki devrin hastalarını getirir
        yetki(u, ['intern', 'asistan', 'hoca', 'yonetici']);
        if (!KATLAR.some(function (k) { return k.id === a.kat; }) || !VARDIYA[a.vardiya]) throw hata('Kat ve vardiya seçin.');
        if (a.vardiya === 'aksam' && haftaSonu(gun(ort.simdi())) && !AYAR.haftaSonuAksam) throw hata('Hafta sonu nöbet 24 saattir; devir sabah 08.00’de yapılır.');
        var g = gun(ort.simdi()), v = depo.oku('Devirler').filter(function (d) { return d.kat === a.kat && d.gun === g && d.vardiya === a.vardiya; })[0];
        if (v) return paket(v);
        var o = sonDevir(a.kat), L = [];
        if (o) { var oc = icerik(o.id); L = oc.hastalar.filter(function (h) { return !h.cikti; }).map(function (h) {
          var nt = oc.notlar.filter(function (n) { return n.hid === h.hid; }).map(function (n) { return n.saat + ' ' + n.metin; }).join(' | ');
          return { hid: h.hid, sur: 0, oda: h.oda, bas: h.bas, yas: h.yas, yatis: h.yatis, tani: h.tani, alerji: h.alerji, bayrak: [], bayrakYok: false, renk: '', vital: { hiperkapni: h.vital.hiperkapni }, durum: '', haber: '', isler: h.isler, eger: h.eger, yatakBasi: false, cikti: '', onceki: renk(h), oncekiBayrak: tumBayrak(h), oncekiNot: nt.slice(0, 600), guncel: false }; }); }
        var d = { id: uid(), gun: g, kat: a.kat, vardiya: a.vardiya, durum: 'taslak', acan: u.id, acilis: yerel(ort.simdi()).slice(0, 19), gonderen: '', gonderenCihaz: '', alanCihaz: '', gonderim: '', zamaninda: '', gerekce: '', kirmiziYok: '', alan: '', teslim: '', tekrar: '', degerlendirme: '', eksikNot: '', k: 0, s: 0, y: 0, puan: '' };
        depo.ekle('Devirler', d); icerikYaz(d.id, { hastalar: L, notlar: [] }, true); izle(u.id, 'devir açıldı', d.id); return paket(d);
      },
      getir: function (u, a) { var d = devirAl(a.id); gorebilir(u, d); izle(u.id, 'devri görüntüledi', d.id); return paket(d); },
      hasta: function (u, a) {
        yetki(u, ['intern', 'asistan', 'hoca', 'yonetici']);
        var d = devirAl(a.id); if (d.durum !== 'taslak') throw hata('Bu devir gönderilmiş; değişiklik yerine ek not yazın.');
        var h = temizle(a.hasta, d.kat), c = icerik(d.id), i = -1; c.hastalar.forEach(function (x, j) { if (x.hid === h.hid) i = j; });
        if (i < 0) { h.hid = uid(); if (c.hastalar.some(function (x) { return !x.cikti && x.oda === h.oda && x.bas === h.bas; })) throw hata('Bu oda ve baş harflerle bir hasta zaten listede.'); }
        else if ((c.hastalar[i].sur | 0) !== h.sur) throw hata('Bu hastayı az önce başka biri güncelledi. Listeyi yenileyip yeniden açın.', 'cakisma');
        if (!h.cikti && !taramaTamam(h)) throw hata('Önce kırmızı bayrak taramasını tamamlayın.');
        if (!h.cikti && !renk(h)) throw hata('Hastanın rengini seçin: sarı veya yeşil.');
        if (i >= 0) { h.onceki = c.hastalar[i].onceki || ''; h.oncekiBayrak = c.hastalar[i].oncekiBayrak || []; h.oncekiNot = c.hastalar[i].oncekiNot || ''; }
        h.sur += 1; h.yazan = u.id; h.zaman = saat(ort.simdi());
        if (i < 0) c.hastalar.push(h); else c.hastalar[i] = h;
        depo.ekle('Girdiler', { zaman: yerel(ort.simdi()).slice(0, 19), kisi: u.id, yer: YERLER[u.yer], devir: d.id, kat: d.kat, vardiya: d.vardiya, oda: h.oda, bas: h.bas, renk: h.cikti || renk(h), icerik: JSON.stringify(h).slice(0, 45000) });
        if (renk(h) === 'K' && !h.cikti) d.kirmiziYok = '';
        icerikYaz(d.id, c); depo.guncelle('Devirler', d.id, sayilar(d, c.hastalar)); return paket(d);
      },
      kirmiziYok: function (u, a) {
        var d = devirAl(a.id), c = icerik(d.id); if (d.durum !== 'taslak') throw hata('Bu devir gönderilmiş.');
        if (c.hastalar.some(function (h) { return !h.cikti && renk(h) === 'K'; })) throw hata('Listede kırmızı hasta var.');
        d.kirmiziYok = u.id; depo.guncelle('Devirler', d.id, d); izle(u.id, 'kırmızı hasta yok beyanı', d.id); return paket(d);
      },
      gonder: function (u, a) {
        yetki(u, ['asistan', 'hoca', 'yonetici']);
        var d = devirAl(a.id), c = icerik(d.id), n = ort.simdi(); if (d.durum !== 'taslak') throw hata('Bu devir zaten gönderilmiş.');
        var L = c.hastalar.filter(function (h) { return !h.cikti; }), bekleyen = L.filter(function (h) { return !h.guncel; });
        if (bekleyen.length) throw hata('Güncellenmemiş hasta var: ' + bekleyen.map(function (h) { return h.oda; }).join(', '));
        if (!L.some(function (h) { return renk(h) === 'K'; }) && !d.kirmiziYok) throw hata('Kırmızı hasta ekleyin veya “kırmızı hasta yok” beyanını verin.');
        var kritik = []; L.forEach(function (h) { if (renk(h) !== 'K') return; var e = eksikler(h).filter(function (x) { return x.k; }); if (e.length) kritik.push(h.oda + ' ' + h.bas + ': ' + e.map(function (x) { return x.ad; }).join(', ')); });
        var ger = metin(a.gerekce, 200); if (kritik.length && ger.length < 10) return { eksik: kritik };
        kimlikDenetle(ger);
        if (!a.imza) return { onay: true }; imza(u, a.imza);
        d.durum = 'gonderildi'; d.gonderen = u.id; d.gonderenCihaz = u.cihaz; d.gonderim = yerel(n).slice(0, 19); d.gerekce = kritik.length ? ger : '';
        d.zamaninda = d.gun === gun(n) && saat(n) <= AYAR[d.vardiya + 'Son'] ? '1' : '0'; depo.guncelle('Devirler', d.id, sayilar(d, c.hastalar));
        c.hastalar.forEach(function (h) { depo.ekle('Hastalar', { devir: d.id, gun: d.gun, kat: d.kat, vardiya: d.vardiya, oda: h.oda, bas: h.bas, yas: h.yas, yatis: h.yatis, renk: h.cikti ? 'çıktı' : renk(h), bayraklar: tumBayrak(h).join(', '), tani: h.tani, ta: h.vital.ta, nabiz: h.vital.nabiz, solunum: h.vital.ss, news2: (news(h.vital) || {}).puan, spo2: h.vital.spo2, ates: h.vital.ates, durum: h.durum, isler: h.isler.map(function (x) { return x.s + ' ' + x.is; }).join(' | '), eger: h.eger.map(function (x) { return x.e + ' → ' + x.y; }).join(' | '), alerji: h.alerji, haber: h.haber, cikti: h.cikti, yazan: h.yazan, puan: h.cikti ? '' : hastaPuan(h), eksik: h.cikti ? '' : eksikler(h).map(function (x) { return x.ad; }).join(', ') }); });
        izle(u.id, 'devri verdi (onay)', d.id); return paket(d);
      },
      teslim: function (u, a) {
        yetki(u, ['asistan', 'hoca', 'yonetici']);
        var d = devirAl(a.id), c = icerik(d.id); if (d.durum !== 'gonderildi') throw hata('Bu devir teslim alınmaya uygun değil.');
        if (d.gonderen === u.id) throw hata('Devri veren kişi teslim alamaz; devri alan hekim kendi baş harfleriyle girmeli.');
        var g = a.gorulen || [], kalan = c.hastalar.filter(function (h) { return !h.cikti && renk(h) === 'K' && g.indexOf(h.hid) < 0; });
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
        c.notlar.push({ hid: a.hid, gun: gun(ort.simdi()), saat: saat(ort.simdi()), kim: u.id, metin: m }); icerikYaz(d.id, c); izle(u.id, 'ek not', d.id); return paket(d);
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
            izg.push({ gun: g, vardiya: v, katlar: KATLAR.map(function (k) { var d = D.filter(function (x) { return x.gun === g && x.kat === k.id && x.vardiya === v; })[0]; return d ? { id: d.id, durum: d.durum, zamaninda: d.zamaninda, puan: d.puan } : { durum: gec ? 'yok' : 'bekleniyor' }; }) }); }); }
        if (u.rol === 'yonetici') {
          var p = function (id) { return P[id] = P[id] || { id: id, gonderdi: 0, puanT: 0, zam: 0, gerekceli: 0, eksikBildirim: 0, onaysiz: 0, aldi: 0, hasta: 0, hPuanT: 0 }; };
          D.forEach(function (d) { if (d.durum === 'taslak') return; var x = p(d.gonderen); x.gonderdi++; x.puanT += Number(d.puan); x.zam += Number(d.zamaninda); if (d.gerekce) x.gerekceli++; if (d.degerlendirme === 'eksik') x.eksikBildirim++; if (d.alan) p(d.alan).aldi++; else x.onaysiz++;
 });
          depo.oku('Hastalar').forEach(function (h) { if (h.gun < bas || h.gun > b || h.cikti || !h.yazan) return; var y = p(h.yazan); y.hasta++; y.hPuanT += Number(h.puan); });
        }
        izle(u.id, 'denetimi görüntüledi'); return { izgara: izg, kisi: Object.keys(P).map(function (k) { return P[k]; }), kisiler: adlar() };
      },
      kisiler: function (u) { yetki(u, ['yonetici']); return { liste: depo.oku('Kisiler').map(function (k) { return { id: k.id, yer: k.yer, rol: k.rol, ilk: k.ilk, son: k.son, cihaz: k.cihazlar.split(' ').length }; }).sort(function (a, b) { return a.son < b.son ? 1 : -1; }), hareket: depo.oku('Kayitlar').slice(-100).reverse() }; }
    };
    function adlar() { var o = {}; depo.oku('Kisiler').forEach(function (k) { o[k.id] = k.id + ' (' + (YERLER[k.yer] || '') + ')'; }); return o; }
    return {
      yaziyorMu: function (i) { return ['ozet', 'arsiv', 'kisiler'].indexOf(i) < 0; },
      ilkKurulum: function (ekip) { // ekip şifresini kurar, tek kullanımlık yönetici şifresi üretir
        if (ayar('yonetici')) return null; var p = 'Yonetici-' + ort.rast().slice(0, 8); sifreYaz('yonetici', p, true); if (ekip) sifreYaz('ekip', ekip); return p;
      },
      yoneticiSifirla: function () { // yalnızca betik sahibinin çalıştırdığı sifreYenile işlevi kullanır
        var p = 'Yonetici-' + ort.rast().slice(0, 8); sifreYaz('yonetici', p, true); depo.temizle('Oturumlar', function (o) { return o.rol === 'yonetici'; }); izle('?', 'yönetici şifresi sıfırlandı'); return p;
      },
      istek: function (r) {
        try {
          if (!r || !Object.prototype.hasOwnProperty.call(I, r.islem)) throw hata('Bilinmeyen işlem.');
          var u = null; if (r.islem !== 'giris') { u = oturum(r.jeton); if (u.degis === '1' && ['sifreBelirle', 'cikis'].indexOf(r.islem) < 0) throw hata('Önce yönetici şifrenizi belirleyin.', 'sifre'); }
          var s = I[r.islem](u, r); if (s.devir) s.kisiler = adlar(); s.tamam = true; return s;
        } catch (e) { return { tamam: false, hata: e.kod ? e.message : 'Beklenmeyen hata. Yeniden deneyin.', kod: e.kod || 'ic', ayrinti: e.kod ? undefined : String(e.message) }; }
      }
    };
  }
  return { KATLAR: KATLAR, VARDIYA: VARDIYA, AYAR: AYAR, BAYRAK: BAYRAK, ROL: ROL, YERLER: YERLER, basTemizle: basTemizle, kur: kur, news: news, oksijen: oksijen, renk: renk, tumBayrak: tumBayrak, vitalBayrak: vitalBayrak, taramaTamam: taramaTamam, eksikler: eksikler, hastaPuan: hastaPuan, gun: gun, saat: saat, gunEkle: gunEkle, haftaSonu: haftaSonu, sha: sha };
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
  Kisiler: ['id', 'bas', 'yer', 'rol', 'ilk', 'son', 'cihazlar'],
  Cihazlar: ['id', 'ilk'],
  Oturumlar: ['id', 'kullanici', 'rol', 'yer', 'cihaz', 'degis', 'bitis'],
  Girdiler: ['zaman', 'kisi', 'yer', 'devir', 'kat', 'vardiya', 'oda', 'bas', 'renk', 'icerik'],
  Devirler: ['id', 'gun', 'kat', 'vardiya', 'durum', 'acan', 'acilis', 'gonderen', 'gonderenCihaz', 'gonderim', 'zamaninda', 'gerekce', 'kirmiziYok', 'alan', 'alanCihaz', 'teslim', 'tekrar', 'degerlendirme', 'eksikNot', 'k', 's', 'y', 'puan'],
  Icerik: ['id', 'j1', 'j2', 'j3'],
  Hastalar: ['devir', 'gun', 'kat', 'vardiya', 'oda', 'bas', 'yas', 'yatis', 'renk', 'bayraklar', 'tani', 'ta', 'nabiz', 'solunum', 'news2', 'spo2', 'ates', 'durum', 'isler', 'eger', 'alerji', 'haber', 'cikti', 'yazan', 'puan', 'eksik'],
  Kayitlar: ['zaman', 'kullanici', 'islem', 'hedef']
};
function kitap_() { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('DEPO')); }
function depo_() {
  var ss = kitap_(), bellek = {}, sf = function (t) { return ss.getSheetByName(t); };
  // Hücreler metin biçimindedir: "=" ile başlayan yazı formüle, "3-1" tarihe dönüşmez.
  var dizi = function (t, o) { return TABLO[t].map(function (k) { return o[k] == null ? '' : String(o[k]); }); };
  var nesne = function (t, r) { var o = {}; TABLO[t].forEach(function (k, i) { o[k] = String(r[i] == null ? '' : r[i]); }); return o; };
  var satir = function (t, id) { var n = sf(t).getLastRow(); if (n < 2) return 0; var c = sf(t).getRange(2, 1, n - 1, 1).createTextFinder(id).matchEntireCell(true).findNext(); return c ? c.getRow() : 0; };
  var yaz = function (t, n, o) { sf(t).getRange(n, 1, 1, TABLO[t].length).setNumberFormat('@').setValues([dizi(t, o)]); delete bellek[t]; };
  return {
    oku: function (t) { if (bellek[t]) return bellek[t].map(function (r) { return nesne(t, r); }); var n = sf(t).getLastRow(); bellek[t] = n < 2 ? [] : sf(t).getRange(2, 1, n - 1, TABLO[t].length).getValues(); return bellek[t].map(function (r) { return nesne(t, r); }); },
    tek: function (t, id) { var n = satir(t, id); return n ? nesne(t, sf(t).getRange(n, 1, 1, TABLO[t].length).getValues()[0]) : null; },
    ekle: function (t, o) { var s = sf(t), n = s.getLastRow() + 1; if (n > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 200); yaz(t, n, o); },
    guncelle: function (t, id, o) { var n = satir(t, id); if (!n) throw new Error('kayıt yok'); yaz(t, n, o); },
    temizle: function (t, kos) { var L = this.oku(t); for (var i = L.length - 1; i >= 0; i--) if (kos(L[i])) sf(t).deleteRow(i + 2); delete bellek[t]; }
  };
}
function motor_() { return DEVIR.kur(depo_(), { simdi: function () { return Date.now(); }, rast: function () { return DEVIR.sha(Utilities.getUuid() + Utilities.getUuid()); } }); }
function doPost(e) {
  var r, s, kilit = null;
  try {
    r = JSON.parse(e.postData.contents); var m = motor_();
    if (m.yaziyorMu(r.islem)) { kilit = LockService.getScriptLock(); if (!kilit.tryLock(20000)) throw new Error('yogun'); }
    s = m.istek(r); SpreadsheetApp.flush();
  } catch (x) { s = { tamam: false, kod: 'ic', hata: x.message === 'yogun' ? 'Sunucu yoğun, yeniden deneyin.' : 'Sunucu hatası.' }; }
  finally { if (kilit) kilit.releaseLock(); }
  return ContentService.createTextOutput(JSON.stringify(s)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return ContentService.createTextOutput('Dahiliye Devir sunucusu çalışıyor.'); }
function kurulum() {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('DEPO')) { Logger.log('Depo zaten kurulu: ' + kitap_().getUrl()); return; }
  var ss = SpreadsheetApp.create('Dahiliye Devir - KAYIT DEPOSU (paylaşmayın)'), ilk = ss.getSheets()[0];
  Object.keys(TABLO).forEach(function (t) { var s = ss.insertSheet(t); s.getRange(1, 1, 1, TABLO[t].length).setValues([TABLO[t]]).setFontWeight('bold'); s.setFrozenRows(1); });
  ss.deleteSheet(ilk); p.setProperty('DEPO', ss.getId());
  var g = motor_().ilkKurulum(EKIP_SIFRESI);
  Logger.log('Kayıt deposu: ' + ss.getUrl()); Logger.log('Tek kullanımlık yönetici şifresi: ' + g + '  (ilk girişte kendi şifrenizi belirleyin)');
  if (!EKIP_SIFRESI) Logger.log('Ekip şifresi boş: yönetici olarak girip Kişiler sayfasından belirleyin.');
}
/* Yönetici şifresi unutulursa çalıştırın: günlükte yeni tek kullanımlık şifre yazar. */
function sifreYenile() { Logger.log('Tek kullanımlık yönetici şifresi: ' + motor_().yoneticiSifirla()); }
