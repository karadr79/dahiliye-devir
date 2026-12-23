const D=require('../cekirdek.js'),B=require('../bellek.js'),c=require('crypto'),as=require('assert');
as.equal(D.sha('abcğ'),c.createHash('sha256').update('abcğ').digest('hex'));as.equal(D.sha('x'.repeat(200)),c.createHash('sha256').update('x'.repeat(200)).digest('hex'));
const N=(o)=>D.news({ta:'120/70',nabiz:'80',ss:'16',spo2:'97',o2:'Oda havası',ates:'36,8',bilinc:'Uyanık',...o}).puan;
as.equal(N({}),0);as.equal(N({ss:22,spo2:93,o2:'2 L/dk',nabiz:112,ates:'38,6'}),9);[[8,3],[9,1],[11,1],[12,0],[20,0],[21,2],[24,2],[25,3]].forEach(([x,p])=>as.equal(N({ss:x}),p));[[91,3],[92,2],[93,2],[94,1],[95,1],[96,0]].forEach(([x,p])=>as.equal(N({spo2:x}),p));
[[83,3],[84,2],[86,1],[88,0],[92,0],[98,0]].forEach(([x,p])=>as.equal(N({spo2:x,hiperkapni:true}),p));[[92,2],[93,3],[95,4],[97,5]].forEach(([x,p])=>as.equal(N({spo2:x,hiperkapni:true,o2:'2 L'}),p));[[90,3],[91,2],[100,2],[101,1],[110,1],[111,0],[219,0],[220,3]].forEach(([x,p])=>as.equal(N({ta:x+'/60'}),p));[[40,3],[41,1],[50,1],[51,0],[90,0],[91,1],[110,1],[111,2],[130,2],[131,3]].forEach(([x,p])=>as.equal(N({nabiz:x}),p));[['35,0',3],['35,1',1],['36,0',1],['36,1',0],['38,0',0],['38,1',1],['39,0',1],['39,1',2]].forEach(([x,p])=>as.equal(N({ates:x}),p));as.equal(N({bilinc:'Yeni konfüzyon'}),3);
as.deepEqual(D.vitalBayrak({ss:22,spo2:93,o2:'2 L/dk',nabiz:112,ates:'38,6'}),['news']);as.deepEqual(D.vitalBayrak({spo2:97,o2:'4 L',hiperkapni:true}).includes('solunum'),true);as.deepEqual(D.vitalBayrak({spo2:97,o2:'oda havası',hiperkapni:true}),[]);
let t=Date.parse('2026-12-24T14:00:00Z');const R=()=>c.randomBytes(32).toString('hex'),dp=B(),m=D.kur(dp,{simdi:()=>t,rast:R,tur:50});
const ok=r=>{const s=m.istek(r);as(s.tamam,r.islem+': '+s.hata+' '+(s.ayrinti||''));return s},no=(r,re)=>{const s=m.istek(r);as(!s.tamam,'reddedilmeliydi '+r.islem);as(re.test(s.hata),s.hata+' '+(s.ayrinti||''));return s};
const P='ekip-sinama',g=m.ilkKurulum(P);as.equal(m.ilkKurulum('x'),null);
const cy=R(),c1=R(),c2=R(),G=(bas,yer,cihaz,o)=>({islem:'giris',bas,yer,rol:'asistan',cihaz,...o});
let y=ok(G('EK','diger',cy,{yonetici:true,sifre:g}));as.equal(y.ben.degis,'1');y=y.jeton;no({islem:'kisiler',jeton:y},/belirleyin/);no({islem:'sifreBelirle',jeton:y,hangi:'yonetici',yeni:P},/farklı/);ok({islem:'sifreBelirle',jeton:y,hangi:'yonetici',yeni:'YoneticiSinama1'});ok({islem:'kisiler',jeton:y});
no(G('EK','diger',cy,{yonetici:true,sifre:P}),/yanlış/);no(G('EK','diger',cy,{rol:'yonetici',sifre:P}),/Görev/);
no(G('AK','2',c1),/ilk giriş/);no(G('AK','2',c1,{sifre:'x'}),/yanlış/);no(G('Ahmet Kaya','2',c1,{sifre:P}),/baş harf/);no(G('AK','9',c1,{sifre:P}),/yer/);
let a1=ok(G('ak','2',c1,{sifre:P}));as.equal(a1.ben.id,'AK');a1=ok(G('AK','2',c1)).jeton; // tanınan cihazda şifresiz
as(ok(G('AK','3',c2,{sifre:P})).secim.length===1);as.equal(ok(G('AK','3',c2,{kisi:'yeni'})).ben.id,'AK2');as.equal(ok(G('AK','2',c1)).secim.length,2);
let a2=ok(G('BC','2',c2)).jeton,in1=ok(G('İN','2',c2,{rol:'intern'})).jeton;as.equal(ok(G('EK','2',c1)).ben.id,'EK2'); // yönetici kimliği ekipten seçilemez
no({islem:'denetim',jeton:a1},/yetki/);no({islem:'kisiler',jeton:a1},/yetki/);no({islem:'sifreBelirle',jeton:a1,hangi:'ekip',yeni:'aaaaaa'},/yetki/);no({islem:'__proto__',jeton:a1},/Bilinmeyen/);no({islem:'ozet',jeton:'sahte'},/Oturum/);
let d=ok({islem:'ac',jeton:in1,kat:'2',vardiya:'aksam'});const id=d.devir.id;
const H=o=>({oda:'312-2',bas:'a.k.',yas:'68',tani:'Pnömoni',alerji:'Yok',vital:{},...o});
no({islem:'hasta',jeton:a1,id,hasta:H({bas:'Ahmet Kaya',bayrakYok:true,renk:'Y'})},/baş harf/);no({islem:'hasta',jeton:a1,id,hasta:H({tani:'TC 123 456 789 01',bayrakYok:true,renk:'Y'})},/11 haneli/);
no({islem:'hasta',jeton:a1,id,hasta:H({renk:'Y'})},/tarama/);no({islem:'hasta',jeton:a1,id,hasta:H({bayrakYok:true})},/rengi/);
d=ok({islem:'hasta',jeton:in1,id,hasta:H({bayrakYok:true,renk:'Y',vital:{ta:'85/50'}})});as.equal(D.renk(d.hastalar[0]),'K');
no({islem:'hasta',jeton:a1,id,hasta:{...d.hastalar[0],sur:0}},/başka biri/);no({islem:'gonder',jeton:in1,id},/yetki/);as.equal(ok({islem:'gonder',jeton:a1,id,imza:'AK'}).eksik.length,1);no({islem:'kirmiziYok',jeton:a1,id},/kırmızı hasta var/);
d=ok({islem:'hasta',jeton:a1,id,hasta:{...d.hastalar[0],vital:{saat:'16:40',ta:'85/50',nabiz:'112',ss:'22',spo2:'95',o2:'2 L',ates:'37',bilinc:'Uyanık'},durum:'Sıvı verildi, laktat 3',haber:'Dr. X 16:45',isler:[{s:'20:00',is:'Laktat kontrolü'}],eger:[{e:'TA < 90',y:'Hastayı gör, kıdemliyi ara'}],yatakBasi:true}});as.equal(D.hastaPuan(d.hastalar[0]),100);
as.equal(dp.oku('Girdiler').length,2);
as(ok({islem:'gonder',jeton:a1,id}).onay);no({islem:'gonder',jeton:a1,id,imza:'BC'},/kendi baş/);
d=ok({islem:'gonder',jeton:a1,id,imza:'a.k.'});as.equal(d.devir.durum,'gonderildi');as.equal(d.devir.zamaninda,'1');as.equal(d.kisiler.AK,'AK (Dahiliye)');
const T={islem:'teslim',id,gorulen:[d.hastalar[0].hid],degerlendirme:'eksik',eksikNot:'Ölçüt eksik'};
no({...T,jeton:a1,imza:'AK'},/teslim alamaz/);no({...T,jeton:a2,gorulen:[],imza:'BC'},/kırmızı/);no({...T,jeton:a2},/baş harf/);no({...T,jeton:a2,imza:'AK'},/kendi/);no({...T,jeton:a2,imza:'BC'},/tekrarlayın/);T.tekrar=true;d=ok({...T,jeton:a2,imza:'BC'});ok({islem:'aktar',jeton:in1,id,hid:d.hastalar[0].hid,tur:'pdf'});no({islem:'aktar',jeton:in1,id,tur:'exe'},/türü/);as(dp.oku('Kayitlar').some(k=>/dışa aktardı/.test(k.islem)));as.equal(d.devir.alan,'BC');as.notEqual(d.devir.alanCihaz,d.devir.gonderenCihaz);
ok({islem:'not',jeton:a2,id,hid:d.hastalar[0].hid,metin:'02:10 TA 80/50, noradrenalin başlandı'});
t+=14*3600e3;a2=ok(G('BC','2',c2)).jeton;d=ok({islem:'ac',jeton:a2,kat:'2',vardiya:'sabah'});as.equal(d.hastalar[0].onceki,'K');as(/noradrenalin/.test(d.hastalar[0].oncekiNot));no({islem:'gonder',jeton:a2,id:d.devir.id},/Güncellenmemiş/);
ok({islem:'hasta',jeton:a2,id:d.devir.id,hasta:{...d.hastalar[0],cikti:'Taburcu'}});no({islem:'gonder',jeton:a2,id:d.devir.id},/Kırmızı/);ok({islem:'kirmiziYok',jeton:a2,id:d.devir.id});ok({islem:'gonder',jeton:a2,id:d.devir.id,imza:'BC'});
const YG=()=>ok(G('EK','diger',cy,{yonetici:true,sifre:'YoneticiSinama1'})).jeton;y=YG();let q=ok({islem:'denetim',jeton:y,gun:14});as.equal(q.kisi.find(x=>x.id==='AK').eksikBildirim,1);as.equal(q.kisi.find(x=>x.id==='BC').onaysiz,1);
const hj=ok(G('HO','2',c2,{rol:'hoca'})).jeton;as.equal(ok({islem:'denetim',jeton:hj,gun:14}).kisi.length,0);
ok({islem:'sifreBelirle',jeton:y,hangi:'ekip',yeni:'yeni-ekip'});no({islem:'ozet',jeton:a2},/Oturum/);no(G('BC','2',c2),/ilk giriş/);ok(G('BC','2',c2,{sifre:'yeni-ekip'}));
for(let i=0;i<10;i++)no(G('XX','2',R(),{sifre:'tahmin'+i}),/yanlış/);no(G('XX','2',R(),{sifre:'yeni-ekip'}),/15 dakika/);ok(G('BC','2',c2)); // tanınan cihaz kilitten etkilenmez
t=Date.parse('2027-01-09T14:00:00Z');y=YG();no({islem:'ac',jeton:y,kat:'1',vardiya:'aksam'},/Hafta sonu/);a2=ok(G('BC','2',c2)).jeton;no({islem:'getir',jeton:a2,id},/son 7/);ok({islem:'getir',jeton:y,id});
const L=ok({islem:'kisiler',jeton:y});as(!/ozet|tuz/.test(JSON.stringify(L)));as(L.hareket.some(h=>h.islem==='giriş'));as(!JSON.stringify(dp.T).includes('yeni-ekip'));
console.log('tüm sınamalar geçti, giriş kaydı:',dp.oku('Kayitlar').filter(k=>k.islem==='giriş').length);
