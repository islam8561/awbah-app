#!/usr/bin/env node
/* (بعد ١٧٧) اختبار نقل كل الإشعارات للموبايل (PrayerNotes.java): المرتبطة بالصلاة، ومن مراجعة ٢٢ ديسمبر ٢٠٢٦ المواعيد الثابتة كمان
   (منبهات، رسالة اليوم، ورد الختمة، اشتراكات، ركن المرأة).
   ١) الصفحة بتعمل مزامنة يوم D، والموبايل يوصل D+٢٠ من غير ما التطبيق يتفتح. اللي الموبايل بينشره من D+٢٠ لازم يطابق بالحرف
      وبالملّي ثانية اللي natSched القديمة (قبل النقل، من git) كانت هتجدوله لو اتفتحت يوم D+٢٠.
   ٢) سنة كاملة: مزامنة واحدة يوم D، والموبايل بيحسب ٣٦٥ يوم يوم بيوم، قدام natSched القديمة وهي بتلف ٣٦٥ يوم بدل ٧ (فيها تغيير
      التوقيت مرتين، والأيام البيض، ومنبهات في الساعة اللي بتختفي أو بتتكرر).
   ٣) مزامنة بعد نص الليل بنص ساعة: «الثلث الأخير» بتاع نفس الليلة موجود (كان بيضيع).
   التشغيل:  node tools/notes-parity.js /path/to/json.jar [commit القديم، الافتراضي ff277a5] */
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync,execFile}=require('child_process');const {chromium}=require('playwright');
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
if(OLDHTML.split('for(let i=0;i<7;i++){const k=addD(today(),i);').length!==2){console.error('شكل natSched القديمة اتغيّر');process.exit(2)}
/* في السنة: مواقيت القديمة كانت ساعة غلط يوم تغيير التوقيت (اتصلّحت بعد ١٨٢، وليها تجربتها tools/dst.js)، فبناخد حساب المواقيت الحالي */
const PTX=/const PT=\(\(\)=>\{[\s\S]*?\nconst qibla=/,PTN=PTX.exec(fs.readFileSync(path.join(WWW,'index.html'),'utf8'));if(!PTN||!PTX.test(OLDHTML)){console.error('شكل PT اتغيّر');process.exit(2)}
const YEARHTML=OLDHTML.replace(PTX,()=>PTN[0]).replace('for(let i=0;i<7;i++){const k=addD(today(),i);','for(let i=0;i<365;i++){const k=addD(today(),i);');
const hook=b=>b.replace(/\n\}\n<\/script>(?![\s\S]*\n\}\n<\/script>)/,'\nwindow.__T=(c)=>eval(c);\n}\n</script>');
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/old.html'||p==='/year.html'){r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return r.end(hook(p==='/old.html'?OLDHTML:YEARHTML))}
  if(p.endsWith('/'))p+='index.html';const f=path.join(WWW,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}let b=fs.readFileSync(f);
  if(p.endsWith('index.html'))b=hook(b.toString());r.writeHead(200,{'Content-Type':p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.json')?'application/json':'application/octet-stream'});r.end(b)});
// كل الإشعارات مفعّلة، ومنبه «قيام الليل» يوم الخميس بس (علشان الثلث الأخير يتشال الليلة دي)
const ALL={pre:true,before:10,post:15,iqN:true,iqS:false,slOn:true,slP:['fajr','asr','maghrib','isha'],slM:90,duhaOn:true,duhaOff:45,third:true,imsak:15,
  iq:{fajr:20,dhuhr:15,asr:15,maghrib:10,isha:15},list:{fajr:1,dhuhr:1,asr:0,maghrib:1,isha:1}};
const D=(k,n)=>{const[y,m,d]=k.slice(0,10).split('-').map(Number),x=new Date(Date.UTC(y,m-1,d+n));return x.toISOString().slice(0,10)};
const FIX=k=>({al:[{id:'q1',label:'قيام الليل',time:'03:00',rep:'days',days:[4],on:true},{id:'m1',label:'دواء 2 قرص',time:'08:00',rep:'daily',on:true},{id:'m2',label:'دواء المساء',time:'20:30',rep:'daily',on:true},
   {id:'n1',label:'موعد الليل',time:'02:30',rep:'daily',on:true},{id:'n2',label:'بعد نص الليل',time:'00:15',rep:'daily',on:true},{id:'n3',label:'الواحدة ليلًا',time:'01:30',rep:'daily',on:true},
   {id:'w1',label:'اجتماع',time:'11:45',rep:'days',days:[0,2,5],on:true},{id:'b1',label:'غدًا من الأيام البيض — نية الصيام',time:'21:00',rep:'bid',on:true},{id:'rm_kahf',label:'سورة الكهف',time:'10:00',rep:'days',days:[5],on:true},
   {id:'o1',label:'طبيب الأسنان',time:'17:20',rep:'once',date:D(k,23),on:true},{id:'o2',label:'موعد فات',time:'17:20',rep:'once',date:D(k,-3),on:true},{id:'x1',label:'مطفأ',time:'12:00',rep:'daily',on:false}],
  kh:[{id:'k1',n:'ختمة رمضان',t:'21:30',st:D(k,-4),d:30,p:77,days:[0,2,4]},{id:'k2',n:'الحفظ',t:'06:10',st:D(k,22),p:1},{id:'k3',n:'ختمة 3',t:'13:05',st:D(k,-9),d:40,p:12,days:[]},{id:'k4',n:'انتهت',t:'13:00',st:D(k,-40),p:604,done:D(k,-1)}],
  su:[{id:'s1',name:'نت البيت',ns:1,end:D(k,24),notify:2,dur:30},{id:'s2',name:'بدون تنبيه',ns:0,end:D(k,24),notify:2,dur:30},{id:'s3',name:'دائم',ns:1,end:D(k,24),notify:2,dur:-1},{id:'s4',name:'يوم الانتهاء',ns:1,end:D(k,21),notify:0,dur:30}]});
const CASES=[
 {name:'القاهرة · مذكر · أرقام عربية',tz:'Africa/Cairo',d0:'2026-12-20T09:00',year:1,pr:{city:'القاهرة',lat:30.0444,lng:31.2357,method:'egypt',...ALL},ui:{num:'ar',addr:'m'}},
 {name:'الرياض · مؤنث · لاتيني · رمضان (إمساك وإفطار)',tz:'Asia/Riyadh',d0:'2027-01-25T09:00',pr:{city:'الرياض',lat:24.7136,lng:46.6753,method:'makkah',...ALL},ui:{num:'lat',addr:'f'},year:1},
 {name:'لندن · تغيير التوقيت الصيفي في النص',tz:'Europe/London',d0:'2027-03-10T09:00',pr:{city:'لندن',lat:51.5074,lng:-0.1278,method:'mwl',hanafi:true,...ALL,nmode:'v'},ui:{num:'ar',addr:'m'},year:1},
 {name:'جاكرتا · من غير الصلاة على النبي ولا الثلث',tz:'Asia/Jakarta',d0:'2027-06-01T09:00',pr:{city:'جاكرتا',lat:-6.2088,lng:106.8456,method:'sea',...ALL,slOn:false,third:false,post:0},ui:{num:'ar',addr:'m'}},
];
const LATER=20;
/* الساعة h:m المحلية في منطقة tz ← لحظة */
const at=(k,h,m,tz)=>{const w=Date.UTC(...k.split('-').map((x,i)=>i===1?x-1:+x),h,m),o=t=>{const f=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(t).reduce((a,x)=>(a[x.type]=+x.value,a),{});return Date.UTC(f.year,f.month-1,f.day,f.hour,f.minute)-t};return new Date(w-o(w-o(w)))};
(async()=>{await new Promise(r=>srv.listen(0,r));const base=`http://127.0.0.1:${srv.address().port}`;const br=await chromium.launch();let bad=0;
 const open=async(C,url,time)=>{const ctx=await br.newContext({timezoneId:C.tz,locale:'ar'});
   await ctx.addInitScript(()=>{const ok=()=>Promise.resolve({});const gen=new Proxy({},{get:(t,k)=>k in t?t[k]:k==='addListener'?()=>Promise.resolve({remove(){}}):k==='getPending'?()=>Promise.resolve({notifications:[]}):k==='then'?undefined:ok});
     window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',isPluginAvailable:()=>true,Plugins:new Proxy({},{get:()=>gen}),registerPlugin:()=>gen,convertFileSrc:s=>s}});
   await ctx.addInitScript(([pr,ui])=>{localStorage.setItem('onb1','1');localStorage.setItem('prayer',JSON.stringify(Object.assign({asked:1},pr)));localStorage.setItem('ui',JSON.stringify(ui))},[C.pr,C.ui]);
   await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());const pg=await ctx.newPage();await pg.clock.setFixedTime(new Date(time));
   await pg.goto(base+url);await pg.waitForFunction(()=>typeof window.__T==='function');
   /* التطبيق بيضيف منبهات افتراضية (ومنها «قيام الليل») بعد التحميل بشوية: نستنى، وبعدين نثبّت المنبهات بإيدنا في الصفحتين */
   await pg.waitForTimeout(2500);await pg.evaluate(q=>__T(`S.alarms=${JSON.stringify(q.al)};UI.dm=1;UI.dmt='08:15';KH.list=${JSON.stringify(q.kh)};S.subs=${JSON.stringify(q.su)};UD.gh=null`),FIX(C.d0));return{ctx,pg}};
 const oldRun=pg=>pg.evaluate(()=>__T(`(async()=>{let got=[];const L={...LN};Object.assign(LN,{schedule:a=>{got=a.notifications;return Promise.resolve()},getPending:()=>Promise.resolve({notifications:[]}),cancel:()=>Promise.resolve()});NAT.ready=true;
    Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});await natSched();
    return JSON.stringify({now:Date.now(),end:pk(addD(today(),7)).getTime(),n:got.map(x=>({at:new Date(x.schedule.at).getTime(),title:x.title,body:x.body,ch:x.channelId,go:(x.extra&&x.extra.go)||''}))})})()`));
 /* (قرار إسلام ٢٢ ديسمبر) نص الإمساك اتغيّر عن قصد: تنبيه باقتراب الفجر والسحور لسه مفتوح */
 const imk=C=>x=>C.ui.addr==='f'&&x.body==='استعدّ للصلاة'?{...x,body:'استعدّي للصلاة'}/* (٢٣ ديسمبر) كانت بالمذكّر للكل */:x.title==='الإمساك'?{...x,title:'اقترب الفجر',body:`أذان الفجر بعد ${C.ui.num==='lat'?'15':'١٥'} دقيقة، ووقت السحور باقٍ حتى الأذان.`}:
  /* (٢٣ ديسمبر) تاريخ انتهاء الاشتراك كان بيتكتب «٢٠٢٧-٠٦-٢٢»، وبقى «٢٢ يونيو ٢٠٢٧» */
  x.ch==='awbah-sub'?{...x,body:x.body.replace(/[\d٠-٩]{4}-[\d٠-٩]{2}-[\d٠-٩]{2}$/,d=>new Intl.DateTimeFormat('ar-EG-u-ca-gregory-nu-'+(C.ui.num==='lat'?'latn':'arab'),{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(d.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632)+'T12:00Z')))}:x;
 const srt=(a,b)=>a.at-b.at||a.title.localeCompare(b.title)||a.body.localeCompare(b.body),key=x=>[x.at,x.title,x.body,x.ch,x.go].join('|');
 let jn=0;const java=(C,o)=>new Promise((res,no)=>{const n=++jn,inF=path.join(TMP,n+'in.json'),outF=path.join(TMP,n+'out.json');fs.writeFileSync(inF,JSON.stringify({tz:C.tz,...o}));
   execFile('java',['-cp',`${JAR}${path.delimiter}${path.join(TMP,'cls')}`,'com.awbah.app.Notes',inF,outF],(e,_,er)=>e?no(new Error(er)):res(JSON.parse(fs.readFileSync(outF,'utf8')).sort(srt)))});
 const cmp=(t,exp,got,note='')=>{const E=new Set(exp.map(key)),G=new Set(got.map(key)),miss=exp.filter(x=>!G.has(key(x))),extra=got.filter(x=>!E.has(key(x)));
  const ok=!miss.length&&!extra.length&&exp.length>0&&exp.length===got.length;if(!ok)bad++;const kinds={};exp.forEach(x=>{kinds[x.ch+x.go+x.title.replace(/[0-9٠-٩]+.*$/,'').slice(0,14)]=1});
  console.log(`${ok?'✓':'✗'} ${t}: ${got.length} من ${exp.length} إشعار متطابق (${Object.keys(kinds).length} نوع)${note}`);
  miss.slice(0,3).forEach(x=>console.log('   ناقص  '+new Date(x.at).toISOString()+' '+JSON.stringify(x)));extra.slice(0,3).forEach(x=>console.log('   زيادة '+new Date(x.at).toISOString()+' '+JSON.stringify(x)))};
 await Promise.all(CASES.map(async C=>{
  // يوم D: الصفحة الجديدة بتبعت البيانات
  let {ctx,pg}=await open(C,'/index.html',C.d0);const data=JSON.parse(await pg.evaluate(()=>__T('JSON.stringify(natPrayerData())')));await ctx.close();
  // يوم D+٢٠: natSched القديمة (قبل النقل)
  const t20=new Date(new Date(C.d0).getTime()+LATER*864e5);({ctx,pg}=await open(C,'/old.html',t20));
  const old=JSON.parse(await oldRun(pg));await ctx.close();
  /* natSched القديمة بتلف ٧ أيام بالتاريخ (لحد نص الليل)، وبتقف عند ١٠٠ */
  /* الثلث الأخير بتاع ليلة اليوم السابع بييجي بعد نص الليل، فالنهاية = آخر إشعار في القديم لو بعد نص الليل. ومنبهات اليوم الثامن من أوله بتتشال */
  const now=old.now,end=Math.max(old.end,old.n.length?Math.max(...old.n.map(x=>x.at))+1:0);
  const late=x=>x.at>=old.end&&/^(alarms|today|surah-18|subs|kh-.*)$/.test(x.go)&&!/الثلث الأخير|اللهم صل/.test(x.title);
  cmp(C.name,old.n.map(imk(C)).sort(srt),(await java(C,{data,now,to:end})).filter(x=>!late(x)),old.n.length>100?` — القديم كان هيقف عند ١٠٠ من ${old.n.length}`:'');
  // السنة كلها
  if(C.year){({ctx,pg}=await open(C,'/year.html',C.d0));const y=JSON.parse(await oldRun(pg));await ctx.close();const to=y.now+364*864e5;
   cmp(C.name+' · سنة كاملة',y.n.map(imk(C)).filter(x=>x.at<to).sort(srt),await java(C,{data,now:y.now,to,step:864e5}))}
  // مزامنة ١٢:٣٠ بعد نص الليل: الثلث الأخير بتاع نفس الليلة
  if(C.pr.third){({ctx,pg}=await open(C,'/index.html',at(C.d0.slice(0,10),0,30,C.tz)));
   const r=JSON.parse(await pg.evaluate(()=>__T(`S.alarms=[];JSON.stringify({d:natPrayerData(),now:Date.now(),f:ptimes(today()).fajr.getTime(),m:ptimes(addD(today(),-1)).maghrib.getTime()})`)));await ctx.close();
   const L=(await java(C,{data:r.d,now:r.now,to:r.f})).filter(x=>/الثلث الأخير/.test(x.title)),want=Math.round((r.f-(r.f-r.m)/3)/60000)*60000;const ok=L.length===1&&Math.abs(L[0].at-want)<=60000&&L[0].at>r.now;if(!ok)bad++;
   console.log(`${ok?'✓':'✗'} ${C.name} · مزامنة ١٢:٣٠ بعد نص الليل: الثلث الأخير الليلة دي${ok?'':' → '+JSON.stringify([L,new Date(want).toISOString()])}`)}
  // الشروق (بعد ١٨٩، ما كانش موجود في الجدولة القديمة): ٣٠ يوم من غير فتح، كل يوم مرة في وقت الشروق اللي الصفحة بتحسبه
  if(C.pr.third){({ctx,pg}=await open(C,'/index.html',C.d0));
   const r=JSON.parse(await pg.evaluate(()=>__T(`S.alarms=[];PR.sun=1;JSON.stringify({d:natPrayerData(),now:Date.now(),w:Array.from({length:30},(_,i)=>ptimes(addD(today(),i+1)).sunrise.getTime())})`)));await ctx.close();
   const L=(await java(C,{data:r.d,now:r.now,to:r.w[29]+36e5,step:864e5})).filter(x=>/أشرقت الشمس/.test(x.title)&&x.at>=r.w[0]-6e4),ok=L.length===30&&L.every((x,i)=>Math.abs(x.at-r.w[i])<60000);if(!ok)bad++;
   console.log(`${ok?'✓':'✗'} ${C.name} · الشروق ٣٠ يوم${ok?'':' → '+L.length}`)}}));
 await br.close();srv.close();fs.rmSync(TMP,{recursive:true,force:true});
 console.log(bad?`\n✗ ${bad} حالة فيها اختلاف`:'\n✓ الإشعارات من الموبايل بعد ٢٠ يوم من غير فتح = اللي كان التطبيق هيعمله بالظبط');process.exit(bad?1:0)})();
