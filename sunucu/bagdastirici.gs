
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
