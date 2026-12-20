#!/usr/bin/env node
/* (بعد ١٧٧) اختبار نقل الإشعارات المرتبطة بالصلاة للموبايل (PrayerNotes.java).
   السيناريو الحقيقي: الصفحة بتعمل مزامنة يوم D، والموبايل يوصل D+٢٠ من غير ما التطبيق يتفتح. اللي الموبايل بينشره من D+٢٠
   لازم يطابق بالحرف وبالملّي ثانية اللي natSched القديمة (قبل النقل، من git) كانت هتجدوله لو اتفتحت يوم D+٢٠.
   التشغيل:  node tools/notes-parity.js /path/to/json.jar [commit القديم، الافتراضي ff277a5] */
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');const {chromium}=require('playwright');
const ROOT=path.join(__dirname,'..'),WWW=path.join(ROOT,'www'),JAR=process.argv[2],OLD=process.argv[3]||'ff277a5';
if(!JAR||!fs.existsSync(JAR)){console.error('محتاج مسار json.jar (org.json)');process.exit(2)}
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'notes-'));const SRC=path.join(TMP,'src/com/awbah/app');fs.mkdirSync(SRC,{recursive:true});
// PrayerNotes فيه أجزاء Android: بنبني نسخة من events() بس (الجزء اللي بين «events» و«// ---------- Android»)
const pn=fs.readFileSync(path.join(ROOT,'native/android/java/com/awbah/app/PrayerNotes.java'),'utf8');
const body=pn.slice(pn.indexOf('final class PrayerNotes'),pn.indexOf('    // ---------- Android'));
fs.writeFileSync(path.join(SRC,'PrayerNotes.java'),'package com.awbah.app;\nimport org.json.JSONArray;\nimport org.json.JSONObject;\nimport java.util.ArrayList;\nimport java.util.List;\n'+body+'}\n');
fs.copyFileSync(path.join(ROOT,'native/android/java/com/awbah/app/PrayerCalc.java'),path.join(SRC,'PrayerCalc.java'));
fs.copyFileSync(path.join(__dirname,'parity/Notes.java'),path.join(SRC,'Notes.java'));
execFileSync('javac',['-encoding','UTF-8','-cp',JAR,'-d',path.join(TMP,'cls'),...['PrayerCalc','PrayerNotes','Notes'].map(n=>path.join(SRC,n+'.java'))],{stdio:'inherit'});
/* في الاختبار بس: سقف الـ١٠٠ القديم بيتشال، علشان نقارن الـ٧ أيام كاملين مش أول ٤ */
const OLDHTML=execFileSync('git',['-C',ROOT,'show',OLD+':www/index.html']).toString().replace('LN.schedule({notifications:N.slice(0,100)})','LN.schedule({notifications:N})');
const hook=b=>b.replace(/\n\}\n<\/script>(?![\s\S]*\n\}\n<\/script>)/,'\nwindow.__T=(c)=>eval(c);\n}\n</script>');
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/old.html'){r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return r.end(hook(OLDHTML))}
  if(p.endsWith('/'))p+='index.html';const f=path.join(WWW,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}let b=fs.readFileSync(f);
  if(p.endsWith('index.html'))b=hook(b.toString());r.writeHead(200,{'Content-Type':p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.json')?'application/json':'application/octet-stream'});r.end(b)});
// كل الإشعارات مفعّلة، ومنبه «قيام الليل» يوم الخميس بس (علشان الثلث الأخير يتشال الليلة دي)
const ALL={pre:true,before:10,post:15,iqN:true,iqS:false,slOn:true,slP:['fajr','asr','maghrib','isha'],slM:90,duhaOn:true,duhaOff:45,third:true,imsak:15,
  iq:{fajr:20,dhuhr:15,asr:15,maghrib:10,isha:15},list:{fajr:1,dhuhr:1,asr:0,maghrib:1,isha:1}};
const QIYAM=[{id:'q1',label:'قيام الليل',time:'03:00',rep:'days',days:[4],on:true}];
const CASES=[
 {name:'القاهرة · مذكر · أرقام عربية',tz:'Africa/Cairo',d0:'2026-12-20T09:00',pr:{city:'القاهرة',lat:30.0444,lng:31.2357,method:'egypt',...ALL},ui:{num:'ar',addr:'m'}},
 {name:'الرياض · مؤنث · لاتيني · رمضان (إمساك وإفطار)',tz:'Asia/Riyadh',d0:'2027-01-25T09:00',pr:{city:'الرياض',lat:24.7136,lng:46.6753,method:'makkah',...ALL},ui:{num:'lat',addr:'f'}},
 {name:'لندن · تغيير التوقيت الصيفي في النص',tz:'Europe/London',d0:'2027-03-10T09:00',pr:{city:'لندن',lat:51.5074,lng:-0.1278,method:'mwl',hanafi:true,...ALL,nmode:'v'},ui:{num:'ar',addr:'m'}},
 {name:'جاكرتا · من غير الصلاة على النبي ولا الثلث',tz:'Asia/Jakarta',d0:'2027-06-01T09:00',pr:{city:'جاكرتا',lat:-6.2088,lng:106.8456,method:'sea',...ALL,slOn:false,third:false,post:0},ui:{num:'ar',addr:'m'}},
];
const LATER=20;
(async()=>{await new Promise(r=>srv.listen(0,r));const base=`http://127.0.0.1:${srv.address().port}`;const br=await chromium.launch();let bad=0;
 const open=async(C,url,time)=>{const ctx=await br.newContext({timezoneId:C.tz,locale:'ar'});
   await ctx.addInitScript(()=>{const ok=()=>Promise.resolve({});const gen=new Proxy({},{get:(t,k)=>k in t?t[k]:k==='addListener'?()=>Promise.resolve({remove(){}}):k==='getPending'?()=>Promise.resolve({notifications:[]}):k==='then'?undefined:ok});
     window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',isPluginAvailable:()=>true,Plugins:new Proxy({},{get:()=>gen}),registerPlugin:()=>gen,convertFileSrc:s=>s}});
   await ctx.addInitScript(([pr,ui])=>{localStorage.setItem('onb1','1');localStorage.setItem('prayer',JSON.stringify(Object.assign({asked:1},pr)));localStorage.setItem('ui',JSON.stringify(ui))},[C.pr,C.ui]);
   await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());const pg=await ctx.newPage();await pg.clock.setFixedTime(new Date(time));
   await pg.goto(base+url);await pg.waitForFunction(()=>typeof window.__T==='function');
   /* التطبيق بيضيف منبهات افتراضية (ومنها «قيام الليل») بعد التحميل بشوية: نستنى، وبعدين نثبّت المنبهات بإيدنا في الصفحتين */
   await pg.waitForTimeout(2500);await pg.evaluate(q=>__T(`S.alarms=${JSON.stringify(q)};UI.dm=0;KH.list=[];S.subs=[]`),QIYAM);return{ctx,pg}};
 for(const C of CASES){
  // يوم D: الصفحة الجديدة بتبعت البيانات
  let {ctx,pg}=await open(C,'/index.html',C.d0);const data=JSON.parse(await pg.evaluate(()=>__T('JSON.stringify(natPrayerData())')));await ctx.close();
  // يوم D+٢٠: natSched القديمة (قبل النقل)
  const t20=new Date(new Date(C.d0).getTime()+LATER*864e5);({ctx,pg}=await open(C,'/old.html',t20));
  const old=JSON.parse(await pg.evaluate(()=>__T(`(async()=>{let got=[];const L={...LN};Object.assign(LN,{schedule:a=>{got=a.notifications;return Promise.resolve()},getPending:()=>Promise.resolve({notifications:[]}),cancel:()=>Promise.resolve()});NAT.ready=true;
    Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});await natSched();
    return JSON.stringify({now:Date.now(),end:pk(addD(today(),7)).getTime(),al:S.alarms.map(a=>a.label),n:got.map(x=>({at:new Date(x.schedule.at).getTime(),title:x.title,body:x.body,ch:x.channelId,go:(x.extra&&x.extra.go)||''}))})})()`)));
  await ctx.close();
  /* natSched القديمة بتلف ٧ أيام بالتاريخ (لحد نص الليل)، وبتقف عند ١٠٠ */
  /* الثلث الأخير بتاع ليلة اليوم السابع بييجي بعد نص الليل، فالنهاية = آخر إشعار في القديم لو بعد نص الليل */
  const now=old.now,end=Math.max(old.end,old.n.length?Math.max(...old.n.map(x=>x.at))+1:0);
  const exp=old.n.filter(x=>!old.al.includes(x.title)).sort((a,b)=>a.at-b.at||a.title.localeCompare(b.title));
  const inF=path.join(TMP,'in.json'),outF=path.join(TMP,'out.json');
  fs.writeFileSync(inF,JSON.stringify({tz:C.tz,data,now,to:end}));execFileSync('java',['-cp',`${JAR}${path.delimiter}${path.join(TMP,'cls')}`,'com.awbah.app.Notes',inF,outF],{stdio:['ignore','ignore','inherit']});
  const got=JSON.parse(fs.readFileSync(outF,'utf8')).sort((a,b)=>a.at-b.at||a.title.localeCompare(b.title));
  const k=x=>[x.at,x.title,x.body,x.ch,x.go].join('|'),E=new Set(exp.map(k)),G=new Set(got.map(k));
  const miss=exp.filter(x=>!G.has(k(x))),extra=got.filter(x=>!E.has(k(x)));const ok=!miss.length&&!extra.length&&exp.length>0;if(!ok)bad++;
  const kinds={};exp.forEach(x=>{kinds[x.title.replace(/[0-9٠-٩]+.*$/,'').slice(0,14)]=1});
  console.log(`${ok?'✓':'✗'} ${C.name}: ${got.length} من ${exp.length} إشعار متطابق (${Object.keys(kinds).length} نوع)${old.n.length>100?` — القديم كان هيقف عند ١٠٠ من ${old.n.length}`:''}`);
  miss.slice(0,3).forEach(x=>console.log('   ناقص  '+JSON.stringify(x)));extra.slice(0,3).forEach(x=>console.log('   زيادة '+JSON.stringify(x)))}
 await br.close();srv.close();fs.rmSync(TMP,{recursive:true,force:true});
 console.log(bad?`\n✗ ${bad} حالة فيها اختلاف`:'\n✓ الإشعارات من الموبايل بعد ٢٠ يوم من غير فتح = اللي كان التطبيق هيعمله بالظبط');process.exit(bad?1:0)})();
