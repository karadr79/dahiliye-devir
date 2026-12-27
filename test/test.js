const D=require('../cekirdek.js'),B=require('../bellek.js'),c=require('crypto'),as=require('assert');
as.equal(D.sha('abcğ'),c.createHash('sha256').update('abcğ').digest('hex'));as.equal(D.sha('x'.repeat(200)),c.createHash('sha256').update('x'.repeat(200)).digest('hex'));
const N=(o)=>D.news({ta:'120/70',nabiz:'80',ss:'16',spo2:'97',o2:'Oda havası',ates:'36,8',bilinc:'Uyanık',...o}).puan;
as.equal(N({}),0);as.equal(N({ss:22,spo2:93,o2:'2 L/dk',nabiz:112,ates:'38,6'}),9);[[8,3],[9,1],[11,1],[12,0],[20,0],[21,2],[24,2],[25,3]].forEach(([x,p])=>as.equal(N({ss:x}),p));[[91,3],[92,2],[93,2],[94,1],[95,1],[96,0]].forEach(([x,p])=>as.equal(N({spo2:x}),p));
[[83,3],[84,2],[86,1],[88,0],[92,0],[98,0]].forEach(([x,p])=>as.equal(N({spo2:x,hiperkapni:true}),p));[[92,2],[93,3],[95,4],[97,5]].forEach(([x,p])=>as.equal(N({spo2:x,hiperkapni:true,o2:'2 L'}),p));[[90,3],[91,2],[100,2],[101,1],[110,1],[111,0],[219,0],[220,3]].forEach(([x,p])=>as.equal(N({ta:x+'/60'}),p));[[40,3],[41,1],[50,1],[51,0],[90,0],[91,1],[110,1],[111,2],[130,2],[131,3]].forEach(([x,p])=>as.equal(N({nabiz:x}),p));[['35,0',3],['35,1',1],['36,0',1],['36,1',0],['38,0',0],['38,1',1],['39,0',1],['39,1',2]].forEach(([x,p])=>as.equal(N({ates:x}),p));as.equal(N({bilinc:'Yeni konfüzyon'}),3);
as.deepEqual(D.vitalBayrak({ss:22,spo2:93,o2:'2 L/dk',nabiz:112,ates:'38,6'}),['s_ates','news']);as.deepEqual(D.vitalBayrak({spo2:97,o2:'4 L',hiperkapni:true}).includes('solunum'),true);as.deepEqual(D.vitalBayrak({spo2:97,o2:'oda havası',hiperkapni:true}),[]);
const X=(o)=>({K:D.tumBayrak({bayrak:[],...o}).join(),S:D.sariBayrak({bayrak:[],...o}).join(),r:D.renk({bayrakYok:true,renk:'Y',bayrak:[],...o})});
const LB=(lab,o)=>X({lab,...o});
[['2,5','K'],['2,6','S'],['2,9','S'],['3,0','Y'],['5,4','Y'],['5,5','S'],['5,9','S'],['6,0','K'],['7','K']].forEach(([k,c])=>as.equal(LB({k}).r,c,'K '+k));
[['5,9','Y'],['6,0','K'],['6,4','K'],['6,5','K']].forEach(([k,c])=>as.equal(LB({k},{diyaliz:true}).r,c,'HD '+k));as.equal(LB({k:'6,4'},{diyaliz:true}).K,'ivedi');as.equal(LB({k:'6,4'},{diyaliz:true,ivedi:'EKG normal, Dr X 16:00'}).r,'S');as.equal(LB({k:'6,5'},{diyaliz:true,ivedi:'EKG normal, Dr X 16:00'}).r,'K');
[['119','K'],['120','S'],['124','S'],['125','Y'],['149','Y'],['150','S'],['159','S'],['160','K']].forEach(([na,c])=>as.equal(LB({na}).r,c,'Na '+na));[['11,9','Y'],['12','S'],['13,9','S'],['14','K']].forEach(([ca,c])=>as.equal(LB({ca}).r,c));
[['7,20','K'],['7,21','Y']].forEach(([ph,c])=>as.equal(LB({ph}).r,c));[['3,9','Y'],['4','K']].forEach(([laktat,c])=>as.equal(LB({laktat}).r,c));as.equal(LB({hb:'8',hb0:'10'}).S,'s_hb');as.equal(LB({hb:'8,1',hb0:'10'}).r,'Y');
[['53','K'],['54','S'],['69','S'],['70','Y']].forEach(([seker,c])=>as.equal(X({vital:{seker}}).r,c));
as.equal(X({vital:{ta:'95/45'}}).K,'dolasim');as.equal(X({vital:{ta:'95/50'}}).r,'Y');as.equal(X({vital:{ta:'120/80',bazalTa:'160'}}).S,'s_ta');as.equal(X({vital:{ta:'120/80',bazalTa:'160'}}).r,'S');as.equal(X({vital:{ta:'120/80',bazalTa:'160',bilinc:'Yeni konfüzyon'}}).r,'K');as.equal(X({vital:{ta:'120/80',bazalTa:'160'},lab:{laktat:'4'}}).r,'K');as.equal(X({vital:{ta:'90/70',bazalTa:'130'}}).r,'K');as.equal(X({vital:{ta:'120/80',bazalTa:'160'},bayrak:['dolasim']}).r,'K');as.equal(LB({hb:'8',hb0:'10'}).r,'S');as.equal(LB({hb:'8',hb0:'10'},{bayrak:['kanama']}).r,'K');as.equal(X({vital:{ta:'121/80',bazalTa:'160'}}).r,'Y');
as.equal(X({vital:{ss:22,spo2:93,o2:'2 L'}}).K,'ivedi');as.equal(X({vital:{ss:22,spo2:93,o2:'2 L'},ivedi:'Dr X 16:00 gördü'}).S,'s_news');as.equal(X({vital:{bilinc:D.KRONIK}}).r,'Y');as.equal(X({bayrak:['s_inf']}).r,'S');as.equal(X({zorHava:true}).r,'S');as.equal(X({bayrak:['news','s_news','ivedi']}).r,'Y');
const AB=(kr,kr0,diyaliz)=>(D.abh({lab:{kr,kr0},diyaliz})||{}).evre;as.deepEqual([['1,3','1,0'],['1,2','1,0'],['1,5','1,0'],['2,0','1,0'],['3,0','1,0'],['4,0','3,6'],['4,0','3,9'],['0,9','1,0']].map(x=>AB(...x)),[1,0,1,2,3,3,0,0]);as.equal(AB('5','1',true),undefined);as.equal(AB('2',''),undefined);
as.equal(D.isZamani({gonderim:'2026-12-24T16:50:00'},'02:00'),Date.parse('2026-12-25T02:00:00+03:00'));as.equal(D.isZamani({gonderim:'2026-12-24T16:50:00'},'16:30'),Date.parse('2026-12-24T16:30:00+03:00'));as.equal(D.isZamani({gonderim:'x'},''),null);as.equal(D.renk({bayrakYok:true,renk:'Y',lab:{kr:'5',kr0:'1'}}),'Y');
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
d=ok({islem:'hasta',jeton:a1,id,hasta:{...d.hastalar[0],vital:{saat:'16:40',ta:'85/50',nabiz:'112',ss:'22',spo2:'95',o2:'2 L',ates:'37',bilinc:'Uyanık'},durum:'Sıvı verildi, laktat 3',haber:'Dr. X 16:45',isler:[{s:'20:00',is:'Laktat kontrolü'}],eger:[{e:'TA < 90',y:'Hastayı gör, kıdemliyi ara'}],yatakBasi:true,plan:'tam'}});as.equal(D.hastaPuan(d.hastalar[0]),100);
as.equal(dp.oku('Girdiler').length,2);
as(ok({islem:'gonder',jeton:a1,id}).onay);no({islem:'gonder',jeton:a1,id,imza:'BC'},/kendi baş/);
d=ok({islem:'gonder',jeton:a1,id,imza:'a.k.'});as.equal(d.devir.durum,'gonderildi');as.equal(d.devir.zamaninda,'1');as.equal(d.kisiler.AK,'AK (Dahiliye)');
const T={islem:'teslim',id,gorulen:[d.hastalar[0].hid],degerlendirme:'eksik',eksikNot:'Ölçüt eksik'};
no({...T,jeton:a1,imza:'AK'},/teslim alamaz/);no({...T,jeton:a2,gorulen:[],imza:'BC'},/kırmızı/);no({...T,jeton:a2},/baş harf/);no({...T,jeton:a2,imza:'AK'},/kendi/);no({...T,jeton:a2,imza:'BC'},/tekrarlayın/);T.tekrar=true;d=ok({...T,jeton:a2,imza:'BC'});ok({islem:'aktar',jeton:in1,id,hid:d.hastalar[0].hid,tur:'pdf'});no({islem:'aktar',jeton:in1,id,tur:'exe'},/türü/);as(dp.oku('Kayitlar').some(k=>/dışa aktardı/.test(k.islem)));as.equal(d.devir.alan,'BC');as.notEqual(d.devir.alanCihaz,d.devir.gonderenCihaz);
{const hid=d.hastalar[0].hid,I=(o,j=a2)=>({id,hid,jeton:j,...o});as.equal(d.son,true);as.equal(d.devir.acik,1);
let z=ok(I({islem:'is',i:0,sonuc:'1,8'},in1));as.equal(z.devir.acik,0);as.equal(z.yapilan[hid+'|0'].kim,'İN');no(I({islem:'is',i:0}),/tamamlanmış/);z=ok(I({islem:'is',i:0,geri:true}));as.equal(z.devir.acik,1);no(I({islem:'is',i:5}),/bulunamadı/);no(I({islem:'is',i:0,sonuc:'12345678901'}),/11 haneli/);ok(I({islem:'is',i:0,sonuc:'1,8'}));
no(I({islem:'olcum',vital:{}}),/En az bir/);no(I({islem:'olcum',vital:{nabiz:'999'}}),/olağan dışı/);
z=ok(I({islem:'olcum',vital:{ta:'110/70',nabiz:'88',ss:'18',spo2:'97',o2:'yok',ates:'37',bilinc:'Uyanık'}},in1));as.equal(z.devir.uyari,0);
z=ok(I({islem:'olcum',vital:{ta:'100/70',nabiz:'115',ss:'22',spo2:'95',o2:'2 L',ates:'37',bilinc:'Uyanık'}},in1));as.equal(z.devir.uyari,1);as(z.olcum[1].uyari.includes('news'),z.olcum[1].uyari.join());
no(I({islem:'degerlendir',oid:z.olcum[1].oid,metin:'Görüldü, sıvı verildi'},in1),/yalnızca hekim/);no(I({islem:'degerlendir',oid:z.olcum[1].oid,metin:'ok'}),/yazın/);
z=ok(I({islem:'olcum',vital:{ta:'84/50',nabiz:'132'}}));as.equal(z.devir.uyari,1);as(z.olcum[1].deger);z=ok(I({islem:'degerlendir',oid:z.olcum[2].oid,metin:'Görüldü, sıvı verildi, kıdemli arandı'}));as.equal(z.devir.uyari,0);as.equal(dp.oku('Izlem').length,7);}
as.equal(d.hastalar[0].oda,'312-2');ok({islem:'not',jeton:a2,id,hid:d.hastalar[0].hid,metin:'02:10 TA 80/50, noradrenalin başlandı'});
t+=14*3600e3;a2=ok(G('BC','2',c2)).jeton;d=ok({islem:'ac',jeton:a2,kat:'2',vardiya:'sabah'});as.equal(d.hastalar[0].onceki,'K');as.equal(d.hastalar[0].isler.length,0);as(/✓ .*Laktat kontrolü: 1,8/.test(d.hastalar[0].oncekiNot),d.hastalar[0].oncekiNot);as(/NEWS2/.test(d.hastalar[0].oncekiNot));as.equal(d.hastalar[0].plan,'tam');no({islem:'is',jeton:a2,id:d.devir.id,hid:d.hastalar[0].hid,i:0},/gönderilmedi/);d=(ok({islem:'not',jeton:a2,id,hid:d.hastalar[0].hid,metin:'taslaktan sonra yazılan not'}),ok({islem:'getir',jeton:a2,id:d.devir.id}));as(/taslaktan sonra/.test(d.hastalar[0].oncekiNot));as(/noradrenalin/.test(d.hastalar[0].oncekiNot));no({islem:'gonder',jeton:a2,id:d.devir.id},/Güncellenmemiş/);
{const hh={...d.hastalar[0],bayrakYok:true,renk:'S',vital:{ta:'120/70'}};as.equal(d.hastalar[0].oncekiVital.ta,'84/50');no({islem:'hasta',jeton:a2,id:d.devir.id,hasta:hh},/kırmızıydı/);const ij=ok(G('İN','2',c2,{rol:'intern'})).jeton;no({islem:'hasta',jeton:ij,id:d.devir.id,hasta:{...hh,kapatma:'TA düzeldi, Dr. X gördü'}},/yalnızca hekim/);no({islem:'hasta',jeton:a2,id:d.devir.id,hasta:{...hh,lab:{k:'62'}}},/olağan dışı/);d=ok({islem:'hasta',jeton:a2,id:d.devir.id,hasta:{...hh,kapatma:'TA düzeldi, Dr. X gördü'}});as.equal(D.renk(d.hastalar[0]),'S');}
ok({islem:'hasta',jeton:a2,id:d.devir.id,hasta:{...d.hastalar[0],cikti:'Taburcu'}});no({islem:'gonder',jeton:a2,id:d.devir.id},/Kırmızı/);ok({islem:'kirmiziYok',jeton:a2,id:d.devir.id});ok({islem:'gonder',jeton:a2,id:d.devir.id,imza:'BC'});
const YG=()=>ok(G('EK','diger',cy,{yonetici:true,sifre:'YoneticiSinama1'})).jeton;y=YG();let q=ok({islem:'denetim',jeton:y,gun:14});as.equal(q.kisi.find(x=>x.id==='AK').eksikBildirim,1);as.equal(q.kisi.find(x=>x.id==='BC').onaysiz,1);
const hj=ok(G('HO','2',c2,{rol:'hoca'})).jeton;as.equal(ok({islem:'denetim',jeton:hj,gun:14}).kisi.length,0);
no({islem:'sifreBelirle',jeton:y,hangi:'ekip',yeni:'yeni-ekip'},/Yönetici şifresini/);no({islem:'sifreBelirle',jeton:y,hangi:'ekip',yeni:'yeni-ekip',mevcut:'yanlis'},/yanlış/);no({islem:'sifreBelirle',jeton:y,hangi:'yonetici',yeni:'BaskaSifre99'},/Yönetici şifresini/);
for(const [b,rol] of [['QA','asistan'],['QB','intern'],['QC','hoca']]){const j=ok(G(b,'2',c2,{rol})).jeton;for(const hangi of['ekip','yonetici'])no({islem:'sifreBelirle',jeton:j,hangi,yeni:'saldiri123',mevcut:'YoneticiSinama1'},/yetki/);no({islem:'kisiler',jeton:j},/yetki/)}no({islem:'sifreBelirle',jeton:'yok',hangi:'ekip',yeni:'saldiri123',mevcut:'YoneticiSinama1'},/Oturum/);
ok({islem:'sifreBelirle',jeton:y,hangi:'ekip',yeni:'yeni-ekip',mevcut:'YoneticiSinama1'});no({islem:'ozet',jeton:a2},/Oturum/);no(G('BC','2',c2),/ilk giriş/);ok(G('BC','2',c2,{sifre:'yeni-ekip'}));
for(let i=0;i<10;i++)no(G('XX','2',R(),{sifre:'tahmin'+i}),/yanlış/);no(G('XX','2',R(),{sifre:'yeni-ekip'}),/15 dakika/);ok(G('BC','2',c2)); // tanınan cihaz kilitten etkilenmez
t=Date.parse('2027-01-09T14:00:00Z');y=YG();no({islem:'ac',jeton:y,kat:'1',vardiya:'aksam'},/Hafta sonu/);a2=ok(G('BC','2',c2)).jeton;no({islem:'getir',jeton:a2,id},/son 7/);ok({islem:'getir',jeton:y,id});
{ // hekim önceliği
t=Date.parse('2027-01-12T13:30:00Z');const j=ok(G('DD','3',c2,{sifre:'yeni-ekip'})).jeton,ji=ok(G('SN','3',c2,{rol:'intern'})).jeton;let e=ok({islem:'ac',jeton:j,kat:'3',vardiya:'aksam'});const id=e.devir.id;
const HH=o=>({oda:'301',bas:'MY',yas:'70',tani:'KY',alerji:'Yok',durum:'Bazal hipotansiyon',haber:'Dr X',isler:[{s:'20:00',is:'TA'}],eger:[{e:'TA < 80',y:'ara'}],yatakBasi:true,plan:'tam',...o});
const V=o=>({saat:'16:00',ta:'88/50',nabiz:'80',ss:'16',spo2:'97',o2:'yok',ates:'36,8',bilinc:'Uyanık',...o});
const koy=(oda,o)=>{e=ok({islem:'hasta',jeton:j,id,hasta:HH({oda,...o})});return e.hastalar.find(h=>h.oda===oda)},bul=oda=>e.hastalar.find(h=>h.oda===oda),O=h=>D.oncelik(h,e.olcum.filter(x=>x.hid===h.hid),t);
const I=(h,o,k=j)=>({islem:'indir',jeton:k,id,hid:h.hid,neden:'bazal',dogrulama:'yok',guvenli:true,tekrar:'22:00',imza:'DD',...o});
let h=koy('301',{vital:V()});as.equal(O(h).renk,'K');
no(I(h,{},ji),/yalnızca hekim/);no(I(h,{neden:'x'}),/Gerekçe/);no(I(h,{neden:'constructor'}),/Gerekçe/);no(I(h,{neden:'diger'}),/zorunlu/);no(I(h,{neden:'uzman'}),/uzmanı/);no(I(h,{dogrulama:'bekliyor'}),/önce doğrulayın/);no(I(h,{dogrulama:''}),/şüphesi/);no(I(h,{guvenli:false}),/Acil/);no(I(h,{tekrar:''}),/saatini/);no(I(h,{tekrar:'08:00'}),/12 saat/);no(I(h,{imza:'ZZ'}),/kendi baş/);no(I(h,{sinir:{'ta-alt':'95'}}),/çelişiyor/);
e=ok(I(h,{sinir:{'ta-alt':'80','oab-alt':'55'}}));h=bul('301');as.equal(D.renk(h),'K');as.equal(D.otoRisk(h,[]),'K');as.equal(O(h).renk,'S');as.equal(e.devir.k,'0'*1);as.equal(D.news(h.vital).puan,3);no(I(h),/kırmızı değil/);
// kilitler
const kilitli=(oda,o,re)=>no(I(koy(oda,o)),re);
kilitli('302',{vital:V({ta:'88/50',nabiz:'115',ss:'22'})},/NEWS2/);kilitli('303',{vital:V({ta:'120/80'}),lab:{k:'6,5'}},/6,5/);kilitli('304',{vital:V({ta:'120/80'}),bayrak:['elektrolit'],lab:{k:'6,1'}},/elle/);kilitli('305',{vital:V({ta:'120/80',bilinc:'Yeni konfüzyon'})},/bilinç/);kilitli('306',{vital:V({ta:'120/80',seker:'48'})},/hipoglisemi/);kilitli('307',{vital:V({ta:'120/80'}),bayrak:['nefro']},/diyaliz/);kilitli('308',{vital:V({ta:'120/80'}),bayrak:['kanama']},/kanama/);kilitli('309',{vital:V({ta:'120/80'}),bayrak:['dolasim']},/instabilite/);kilitli('310',{vital:V({ta:'120/80',spo2:'86'})},/Solunum/);kilitli('311',{vital:V({ta:'120/80'}),bayrak:['gogus']},/aritmi/);kilitli('312',{vital:V({ta:'120/80'}),lab:{laktat:'4,5'}},/Hipoperf/);
for(const b of D.BAYRAK.filter(b=>b.r==='K'&&!b.oto&&!['endise'].includes(b.id)))as(D.kilit({bayrak:[b.id],vital:V({ta:'120/80'})},[]).length,b.id+' elle işaretliyken kilitli olmalı');
e=ok(I(koy('313',{vital:V({ta:'120/80'}),lab:{na:'118'}})));as.equal(O(bul('313')).renk,'S');e=ok(I(koy('314',{vital:V({ta:'120/80',spo2:'90'})})));e=ok(I(koy('315',{vital:V({ta:'120/80'}),bayrak:['endise']})));
// taslakta kötüleşme: yeni ölçüt ve sınır aşımı
let k=bul('313');e=ok({islem:'hasta',jeton:j,id,hasta:{...k,lab:{na:'117'}}});as.equal(O(bul('313')).renk,'K');as(/kötüleşti/.test(bul('313').ind.bitis.neden));
k=bul('314');e=ok({islem:'hasta',jeton:j,id,hasta:{...k,bayrak:['sepsis']}});as(/Yeni kırmızı/.test(bul('314').ind.bitis.neden));as.equal(O(bul('314')).renk,'K');
// kırmızıdan doğrudan yeşile geçiş yok
k=bul('303');no({islem:'hasta',jeton:j,id,hasta:{...k,lab:{k:'4,8'},bayrakYok:true,renk:'Y',kapatma:'Hemolizli örnekti, yinelendi'}},/doğrudan yeşile/);e=ok({islem:'hasta',jeton:j,id,hasta:{...k,lab:{k:'4,8'},bayrakYok:true,renk:'S',kapatma:'Hemolizli örnekti, yinelendi'}});as.equal(O(bul('303')).renk,'S');
for(const o of ['302','304','305','306','307','308','309','310','311','312','314'])e=ok({islem:'hasta',jeton:j,id,hasta:{...bul(o),cikti:'Nakil'}});
e=ok({islem:'gonder',jeton:j,id,imza:'DD',gerekce:'Sınama için gönderildi'});as.equal(e.devir.durum,'gonderildi');as.equal(e.devir.k,1);
// ölçüm: aynı değer korunur, sınır altı düşürür
h=bul('301');const M=(vital,lab)=>ok({islem:'olcum',jeton:ji,id,hid:h.hid,vital,lab});e=M({ta:'84/48'});as.equal(O(bul('301')).renk,'S');e=M({ta:'78/45'});as.equal(O(bul('301')).renk,'K');as(/Sistolik TA 78/.test(bul('301').ind.bitis.neden));as.equal(e.devir.uyari,1);no(I(h),/uyarısı/);e=M({ta:'90/55'});as.equal(O(bul('301')).renk,'K');e=ok({islem:'degerlendir',jeton:j,id,hid:h.hid,oid:e.olcum.filter(x=>x.uyari.length&&!x.deger).pop().oid,metin:'Görüldü, bazaline döndü'});as.equal(e.devir.uyari,0);as.equal(O(bul('301')).renk,'K'); // düzelse de kendiliğinden inmez
e=ok(I(h));as.equal(O(bul('301')).renk,'S');e=M({},{k:'6,6'});as.equal(O(bul('301')).renk,'K');as.equal(e.devir.uyari,1);no(I(h),/6,5/);
// süre dolması
h=bul('315');as.equal(O(h).renk,'S');const t0=t;t=Date.parse('2027-01-12T19:00:01Z');as.equal(O(h).renk,'K');let oz=ok({islem:'ozet',jeton:j}).katlar.find(x=>x.id==='3').son;as(oz.doldu>=1);e=ok({islem:'getir',jeton:j,id});as(/süresi doldu/.test(bul('315').ind.bitis.neden));t=t0;as.equal(O(bul('315')).renk,'K'); // kalıcı
// yükseltme: intern de yapar
h=bul('303');e=ok({islem:'yukselt',jeton:ji,id,hid:h.hid,aciklama:'Hasta soluk görünüyor'});as.equal(O(bul('303')).renk,'K');as.equal(O(bul('303')).oto,'S');no({islem:'yukselt',jeton:ji,id,hid:h.hid,aciklama:'tekrar yükselt'},/zaten/);e=ok(I(h,{tekrar:'18:00'}));as.equal(O(bul('303')).renk,'S');
// kayıt
const R=dp.oku('RiskKararlari');as(R.some(x=>x.islem==='indirme'&&x.otoRisk==='K'&&x.yeniOncelik==='S'&&x.news2!==''&&x.tekrar&&x.kim==='DD'&&x.rol==='asistan'));as(R.filter(x=>x.islem==='otomatik geri dönüş'&&x.kim==='sistem').length>=4);as(R.some(x=>x.islem==='yükseltme'&&x.rol==='intern'));as(R.some(x=>/süresi doldu/.test(x.aciklama)&&x.zaman==='2027-01-12T22:00:00'));
// sonraki devir: karar taşınmaz, yeniden değerlendirilir
t=Date.parse('2027-01-13T04:30:00Z');const j2=ok(G('DD','3',c2)).jeton;const g2=ok({islem:'ac',jeton:j2,kat:'3',vardiya:'sabah'});for(const x of g2.hastalar){as(!x.ind);as(!x.guncel)}as(g2.hastalar.find(x=>x.oda==='301').oncekiInd.kim==='DD');as.equal(g2.hastalar.find(x=>x.oda==='301').onceki,'K');
y=ok(G('EK','diger',cy,{yonetici:true,sifre:'YoneticiSinama1'})).jeton;}
const L=ok({islem:'kisiler',jeton:y});as(!/ozet|tuz/.test(JSON.stringify(L)));as(L.hareket.some(h=>h.islem==='giriş'));as(!JSON.stringify(dp.T).includes('yeni-ekip'));
console.log('tüm sınamalar geçti, giriş kaydı:',dp.oku('Kayitlar').filter(k=>k.islem==='giriş').length);
/* Güvenlik ve veri bütünlüğü gerilemeleri (sürüm 19) */
{let t=Date.parse('2026-12-24T14:00:00Z');const dp=B(),m=D.kur(dp,{simdi:()=>t,rast:R,tur:50}),q=r=>m.istek(r),g=m.ilkKurulum('ekip-sinama'),yab=R(),bil=R();
const G=o=>({islem:'giris',bas:'AK',yer:'2',rol:'asistan',cihaz:bil,...o});as(q(G({sifre:'ekip-sinama'})).tamam);
for(const x of['constructor','toString','__proto__']){as(/Görev/.test(q(G({rol:x})).hata),'rol '+x);as(/yer/.test(q(G({yer:x})).hata),'yer '+x)}
let j=q(G()).jeton;as(/Kat ve vardiya/.test(q({islem:'ac',jeton:j,kat:'2',vardiya:'constructor'}).hata));
for(let i=0;i<12;i++)q({islem:'giris',yonetici:true,bas:'XX',yer:'2',cihaz:yab,sifre:'yanlis'+i});
as(/15 dakika/.test(q({islem:'giris',yonetici:true,bas:'XX',yer:'2',cihaz:yab,sifre:g}).hata),'yabancı cihaz kilitlenmeli');
as(q({islem:'giris',yonetici:true,bas:'EK',yer:'diger',cihaz:bil,sifre:g}).tamam,'tanınan cihaz dışarıdan kilitlenememeli');
for(let i=0;i<10;i++)q({islem:'giris',yonetici:true,bas:'EK',yer:'diger',cihaz:bil,sifre:'yanlis'+i});
as(/15 dakika/.test(q({islem:'giris',yonetici:true,bas:'EK',yer:'diger',cihaz:bil,sifre:g}).hata),'tanınan cihaz kendi denemeleriyle kilitlenmeli');
const h=q({islem:'giris',yer:{},rol:'asistan',bas:{},cihaz:bil});as(!h.tamam&&h.ayrinti===undefined);console.log('güvenlik sınamaları geçti')}
/* Bağımsız inceleme bulguları (sürüm 19) */
{let t=Date.parse('2026-12-14T14:00:00Z');const dp=B(),m=D.kur(dp,{simdi:()=>t,rast:R,tur:50}),q=r=>m.istek(r),g=m.ilkKurulum('ekip-sinama');const ci=[R(),R(),R()];
const G=(bas,c,rol)=>q({islem:'giris',bas,yer:'2',rol,cihaz:c,sifre:'ekip-sinama'}).jeton;let a=G('AK',ci[0],'asistan'),i=G('IN',ci[1],'intern');
const H=o=>({oda:'301',bas:'A.K.',yas:'60',tani:'Pnömoni',alerji:'Yok',vital:{ta:'120/70',nabiz:'80',ss:'16',spo2:'97',o2:'Oda havası',ates:'36,8',bilinc:'Uyanık'},isler:[],eger:[{e:'Ateş',y:'Gör'}],bayrakYok:true,renk:'Y',...o});
const eski=q({islem:'ac',jeton:a,kat:'2',vardiya:'aksam'}).devir.id;as(q({islem:'hasta',jeton:a,id:eski,hasta:H()}).tamam);as(q({islem:'kirmiziYok',jeton:a,id:eski}).tamam);
t+=8*864e5;a=G('AK',ci[0],'asistan');i=G('IN',ci[1],'intern');as(/son 7 gün|günü görebilir/.test(q({islem:'kirmiziYok',jeton:i,id:eski}).hata),'eski taslak yan yoldan açılmamalı');
const h0=G('HO',ci[2],'hoca');dp.oku('Devirler').forEach(d=>{if(d.id===eski)dp.guncelle('Devirler',d.id,{...d})});
// yeni devir gönderildikten sonra eski taslak gönderilemez
dp.ekle('Devirler',{...dp.oku('Devirler')[0],id:'yeni',gun:'2026-12-22',vardiya:'sabah',durum:'gonderildi',gonderim:'2026-12-22T08:00:00'});dp.ekle('Icerik',{id:'yeni',j1:JSON.stringify({hastalar:[],notlar:[]}),j2:'',j3:''});
as(/daha yeni bir devir/.test(q({islem:'gonder',jeton:h0,id:eski,imza:'HO'}).hata),'eski taslak güncel devrin yerine geçmemeli');
// intern kritik hastayı listeden çıkaramaz, hekim çıkarabilir
dp.temizle('Devirler',()=>true);const y=q({islem:'ac',jeton:a,kat:'2',vardiya:'aksam'}).devir.id;let s=q({islem:'hasta',jeton:a,id:y,hasta:H({bayrakYok:false,vital:{ta:'70/40',nabiz:'130',ss:'30',spo2:'84',o2:'Oda havası',ates:'36,8',bilinc:'Uyanık'}})});as(s.tamam,s.hata);as.equal(Number(s.devir.k),1);
const h=s.hastalar[0];as(/yalnızca hekim/.test(q({islem:'hasta',jeton:i,id:y,hasta:{...h,cikti:'Taburcu'}}).hata));as(q({islem:'hasta',jeton:a,id:y,hasta:{...h,cikti:'Taburcu'}}).tamam);
// yönetici kendi cihazından girdikten sonra dışarıdan kilitlenemez; çok cihazla deneme sınırı aşılamaz
const yc=R();as(q({islem:'giris',yonetici:true,bas:'EK',yer:'2',cihaz:yc,sifre:g}).tamam);const yb=R();for(let k=0;k<11;k++)q({islem:'giris',yonetici:true,bas:'X',yer:'2',cihaz:yb,sifre:'y'+k});as(q({islem:'giris',yonetici:true,bas:'EK',yer:'2',cihaz:yc,sifre:g}).tamam,'yönetici dışarıdan kilitlenmemeli');
let n=0;for(let c=0;c<20;c++){const x=R();G('ZZ',x,'asistan');for(let k=0;k<10;k++)if(/yanlış/.test(q({islem:'giris',yonetici:true,bas:'X',yer:'2',cihaz:x,sifre:'y'+k}).hata))n++}as(n<=30,'toplam deneme '+n);console.log('bağımsız inceleme sınamaları geçti')}
/* Kişisel giriş: giriş adı + kişinin kendi PIN'i, arkadaş eliyle sıfırlama (sürüm 20) */
{let t=Date.parse('2026-12-28T05:00:00Z');const dp=B(),m=D.kur(dp,{simdi:()=>t,rast:R,tur:50}),q=r=>m.istek(r),ok=r=>{const s=q(r);as(s.tamam,s.hata);return s},g=m.ilkKurulum('ekip-sinama');
const [c1,c2,c3,c4,cy]=[R(),R(),R(),R(),R()],E=(bas,c,rol)=>({islem:'giris',bas,yer:'2',rol,cihaz:c,sifre:'ekip-sinama'}),G=(bas,c,pin,o)=>({islem:'giris',bas,yer:'2',cihaz:c,pin,...o}),K=(bas,c,pin,rol,o)=>({islem:'kayit',bas,yer:'2',rol,cihaz:c,pin,sifre:'ekip-sinama',...o}),Y=(bas,c,pin,o)=>({islem:'pinYenile',bas,cihaz:c,pin,...o});
ok(E('AK',c1,'asistan'));let y=ok({islem:'giris',yonetici:true,bas:'EK',yer:'diger',cihaz:cy,sifre:g}).jeton;ok({islem:'sifreBelirle',jeton:y,hangi:'yonetici',yeni:'yonetici-sifre'});
as(!q(K('AK',c1,'482913','asistan')).tamam,'kapalıyken kayıt yok');as(!q({islem:'pinMod',jeton:y,ac:true,mevcut:'yanlis'}).tamam);ok({islem:'pinMod',jeton:y,ac:true,mevcut:'yonetici-sifre'});as.equal(ok({islem:'durum'}).pinli,true);
// kayıt: ekip şifresi şart, kolay PIN olmaz, eski kayıt sahiplenilir
as.equal(q(K('AK',c1,'482913','asistan',{sifre:'yanlis'})).kod,'sifreGerek');for(const p of['123456','111111','121212','987654','12345','123123',''])as.equal(q(K('AK',c1,p,'asistan')).kod,'pinYeni',p);as(!q(K('AK',c1,'482913','yonetici')).tamam);
as.equal(q(E('AK',c1,'hoca')).kod,'kayitYok','eski düzenle girilemez');let s=ok(K('AK',c1,'482913','asistan'));as.equal(s.secim[0].kayitli,false);let a=ok(K('AK',c1,'482913','asistan',{kisi:'AK'}));as.equal(a.ben.id,'AK');
// kayıtlı kişinin adı yeniden kayıtla ele geçirilemez; aynı baş harfli yeni kişi AK2 olur
as.equal(ok(K('AK',c2,'730518','hoca')).secim[0].kayitli,true);as.equal(q(K('AK',c2,'730518','hoca',{kisi:'AK'})).kod,'pinGerek');const b=ok(K('AK',c2,'730518','intern',{kisi:'yeni'}));as.equal(b.ben.id,'AK2');as.equal(ok(G('ak2',c2,'730518')).ben.id,'AK2');as.equal(ok(K('EK',c2,'593027','hoca')).ben.id,'EK2','yönetici kaydından ayrı');
// görev girişte beyanla değişmez; kayıtsız cihazda ekip şifresi sorulur, PIN denenemez
as.equal(ok(G('AK',c1,'482913',{rol:'hoca'})).ben.rol,'asistan');for(let i=0;i<8;i++)as.equal(q(G('AK',c4,'10203'+i)).kod,'sifreGerek');ok(G('AK',c1,'482913'));as.equal(ok(G('AK',c4,'482913',{sifre:'ekip-sinama'})).ben.id,'AK');ok(G('AK',c4,'482913'));as.equal(q(G('ZZ',c1,'482913')).kod,'kayitYok');as.equal(q(G('EK',c1,'482913')).kod,'kayitYok');
// 5 hatalı PIN 15 dakika kilitler
for(let i=0;i<5;i++)as.equal(q(G('AK',c1,'10203'+i)).kod,'pinGerek');as(/15 dakika/.test(q(G('AK',c1,'482913')).hata));t+=9e5+1;ok(G('AK',c1,'482913'));
// unutulan PIN: sıfırlanmadan yenilenemez; intern sıfırlayamaz; asistan sıfırlar; bir saat geçerli; eski oturum ve PIN düşer
const J=(bas,c,pin)=>ok(G(bas,c,pin)).jeton;let ja=J('AK',c1,'482913'),ji=J('AK2',c2,'730518'),jh=J('EK2',c2,'593027');as.equal(q(Y('EK2',c2,'640193')).kod,'izin');as.equal(q({islem:'pinSifirla',jeton:ji,kisi:'EK2'}).kod,'yetki');as.equal(q({islem:'ekip',jeton:ji}).kod,'yetki');as(!q({islem:'pinSifirla',kisi:'EK2'}).tamam);
ok({islem:'pinSifirla',jeton:ja,kisi:'EK2'});as.equal(ok({islem:'ekip',jeton:ja}).liste.find(x=>x.id==='EK2').izin,true);ok(G('EK2',c2,'593027'));t+=36e5+1;as.equal(q(Y('EK2',c2,'640193')).kod,'izin','süre doldu');ja=J('AK',c1,'482913');jh=J('EK2',c2,'593027');ok({islem:'pinSifirla',jeton:ja,kisi:'EK2'});as.equal(q(Y('EK2',c3,'640193')).kod,'sifreGerek');as.equal(q(Y('EK2',c2,'111111')).kod,'pinYeni');s=ok(Y('EK2',c2,'640193'));as.equal(s.ben.rol,'hoca');as.equal(q(Y('EK2',c2,'861420')).kod,'izin','bir kez kullanılır');as.equal(q({islem:'ozet',jeton:jh}).kod,'oturum');as.equal(q(G('EK2',c2,'593027')).kod,'pinGerek');as(dp.oku('Kayitlar').some(x=>x.islem==='PIN sıfırladı'&&x.kullanici==='AK'&&x.hedef==='EK2'));
as(!q({islem:'pinDegistir',jeton:ja,mevcut:'000001',yeni:'905173'}).tamam);ok({islem:'pinDegistir',jeton:ja,mevcut:'482913',yeni:'905173'});ok(G('AK',c1,'905173'));
// görevi yalnızca yönetici düzeltir; kapatılan kişi giremez, sıfırlanamaz; özetler dışarı çıkmaz
as.equal(q({islem:'kisiRol',jeton:s.jeton,kisi:'AK2',rol:'asistan'}).kod,'yetki');y=ok({islem:'giris',yonetici:true,bas:'EK',yer:'diger',cihaz:cy,sifre:'yonetici-sifre'}).jeton;ji=J('AK2',c2,'730518');ok({islem:'kisiRol',jeton:y,kisi:'AK2',rol:'asistan'});as.equal(ok({islem:'ozet',jeton:ji}).ben.rol,'asistan');ok({islem:'kisiRol',jeton:y,kisi:'AK2',rol:'kapali'});as.equal(q({islem:'ozet',jeton:ji}).kod,'oturum');as.equal(q(G('AK2',c2,'730518')).kod,'yetki');as(!q({islem:'pinSifirla',jeton:s.jeton,kisi:'AK2'}).tamam);
const o=dp.tek('Kisiler','AK').pinOzet;as(o&&!JSON.stringify([ok({islem:'kisiler',jeton:y}),ok({islem:'ekip',jeton:s.jeton}),ok({islem:'ozet',jeton:s.jeton})]).includes(o));
// ekip şifresi değişince bilinen cihazlar da yeniden sorar; kapatınca eski düzene dönülür
ok({islem:'sifreBelirle',jeton:y,hangi:'ekip',yeni:'yeni-ekip-sifre',mevcut:'yonetici-sifre'});as.equal(q(G('AK',c1,'905173')).kod,'sifreGerek');ok({islem:'pinMod',jeton:y,ac:false,mevcut:'yonetici-sifre'});ok({...E('AK',c1,'asistan'),sifre:'yeni-ekip-sifre',kisi:'AK'});console.log('kişisel giriş sınamaları geçti')}
