/* Kod.gs dosyasını sahte Google hizmetleriyle sınar */
const fs=require('fs'),vm=require('vm'),as=require('assert'),c=require('crypto');const tab={};let log=[];
const sayfa=ad=>{const R=[];return{R,ad,getLastRow:()=>R.length,getMaxRows:()=>1000,insertRowsAfter(){},setFrozenRows(){},deleteRow:n=>R.splice(n-1,1),getRange:(r,k,n=1,m=1)=>{const o={setFontWeight:()=>o,setNumberFormat:f=>{as.equal(f,'@');return o},getRow:()=>r,setValues:v=>{v.forEach((x,i)=>R[r-1+i]=x.slice());return o},getValues:()=>R.slice(r-1,r-1+n).map(x=>x.slice()),createTextFinder:t=>({matchEntireCell:()=>({findNext:()=>{for(let i=r-1;i<r-1+n;i++)if(R[i]&&R[i][k-1]===t)return{getRow:()=>i+1};return null}})})};return o}}};
const ss={getUrl:()=>'url',getId:()=>'ID',getSheets:()=>[{}],deleteSheet(){},insertSheet:t=>tab[t]=sayfa(t),getSheetByName:t=>tab[t]};const pr={};
const g={SpreadsheetApp:{create:()=>ss,openById:()=>ss,flush(){}},PropertiesService:{getScriptProperties:()=>({getProperty:k=>pr[k]||null,setProperty:(k,v)=>pr[k]=v})},LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},Utilities:{getUuid:()=>c.randomUUID()},Logger:{log:x=>log.push(x)},ContentService:{MimeType:{JSON:1},createTextOutput:s=>({s,setMimeType(){return this}})}};
vm.createContext(g);vm.runInContext(fs.readFileSync(__dirname+'/../sunucu/Kod.gs','utf8'),g);
const p=o=>JSON.parse(g.doPost({postData:{contents:JSON.stringify(o)}}).s),ok=o=>{const r=p(o);as(r.tamam,o.islem+' '+r.hata+' '+r.ayrinti);return r};
g.kurulum();const s=log.find(x=>/Geçici/.test(x)).match(/Devir\d+/)[0];g.kurulum();
let j=ok({islem:'giris',kullanici:'ekrem.kara',sifre:s}).jeton;ok({islem:'sifre',jeton:j,eski:s,yeni:'Deneme2026'});
let d=ok({islem:'ac',jeton:j,kat:'4',vardiya:'sabah'});const id=d.devir.id;
d=ok({islem:'hasta',jeton:j,id,hasta:{oda:'=1+1',bas:'AK',tani:'=HYPERLINK("x")',bayrakYok:true,renk:'Y',alerji:'yok',eger:[{e:'Ateş',y:'Gör'}],isler:[]}});ok({islem:'kirmiziYok',jeton:j,id});ok({islem:'gonder',jeton:j,id});
as.equal(tab.Hastalar.R.length,2);as.equal(ok({islem:'getir',jeton:j,id}).hastalar[0].tani,'=HYPERLINK("x")');as.equal(p({islem:'getir',jeton:'x',id}).kod,'oturum');as(!g.doPost({postData:{contents:'bozuk'}}).s.includes('stack'));ok({islem:'denetim',jeton:j,gun:7});ok({islem:'cikis',jeton:j});as.equal(p({islem:'ozet',jeton:j}).kod,'oturum');
as(!JSON.stringify(tab.Kullanicilar.R).includes('Deneme2026'));console.log('sunucu sınamaları geçti');
