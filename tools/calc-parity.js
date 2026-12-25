#!/usr/bin/env node
/* (بعد ١٧٧) اختبار التطابق بين حساب المواقيت في الصفحة (PT في www/index.html) وفي الموبايل (PrayerCalc.java).
   الشرط: الفرق صفر دقيقة وصفر حرف، في كل الصلوات والنصوص، لـ٤٠٠ يوم، في كذا مدينة وطريقة حساب ومنطقة وقت.
   التشغيل:  node tools/calc-parity.js /path/to/json.jar   (org.json من Maven، مثلًا json-20240303.jar)
   محتاج java + javac و Playwright (موجودين في البيئة). بيطبع سطر لكل حالة، وبيخرج بـ1 لو فيه أي اختلاف. */
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');const {chromium}=require('playwright');
const ROOT=path.join(__dirname,'..'),WWW=path.join(ROOT,'www'),JAR=process.argv[2];
if(!JAR||!fs.existsSync(JAR)){console.error('محتاج مسار json.jar (org.json)');process.exit(2)}
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'parity-'));
// 1) بناء PrayerCalc + Run على الـJVM العادي (org.json الحقيقي بدل نسخة أندرويد)
const SRC=path.join(TMP,'src/com/awbah/app');fs.mkdirSync(SRC,{recursive:true});
fs.copyFileSync(path.join(ROOT,'native/android/java/com/awbah/app/PrayerCalc.java'),path.join(SRC,'PrayerCalc.java'));
fs.copyFileSync(path.join(__dirname,'parity/Run.java'),path.join(SRC,'Run.java'));
execFileSync('javac',['-encoding','UTF-8','-cp',JAR,'-d',path.join(TMP,'cls'),path.join(SRC,'PrayerCalc.java'),path.join(SRC,'Run.java')],{stdio:'inherit'});
const CASES=[
 {name:'القاهرة · المصرية · أرقام عربية · تعديل دقايق',tz:'Africa/Cairo',pr:{city:'القاهرة',lat:30.0444,lng:31.2357,method:'egypt',adj:{fajr:2,isha:-1}},num:'ar'},
 {name:'الرياض · أم القرى (عشاء ٩٠ + رمضان) · أرقام لاتيني',tz:'Asia/Riyadh',pr:{city:'الرياض',lat:24.7136,lng:46.6753,method:'makkah',azk:{off:45}},num:'lat'},
 {name:'لندن · رابطة العالم · حنفي · توقيت صيفي',tz:'Europe/London',pr:{city:'لندن',lat:51.5074,lng:-0.1278,method:'mwl',hanafi:true,azk:{off:15,offM:45}},num:'ar'},
 {name:'أوسلو · رابطة العالم · خط عرض عالي',tz:'Europe/Oslo',pr:{city:'أوسلو',lat:59.9139,lng:10.7522,method:'mwl'},num:'ar'},
 {name:'نيويورك · ISNA',tz:'America/New_York',pr:{city:'نيويورك',lat:40.7128,lng:-74.006,method:'isna'},num:'ar'},
 {name:'جاكرتا · سنغافورة وماليزيا',tz:'Asia/Jakarta',pr:{city:'جاكرتا',lat:-6.2088,lng:106.8456,method:'sea'},num:'ar'},
 {name:'كراتشي · حنفي · +٦٠ صيفي يدوي',tz:'Asia/Karachi',pr:{city:'كراتشي',lat:24.8607,lng:67.0011,method:'karachi',hanafi:true,dst:60},num:'ar'},
 /* (مراجعة ٢٢ ديسمبر ٢٠٢٦) فوق الدايرة القطبية: شمس ما بتغربش وليل ما بيطلعش، فالأوقات اللي ما اتحسبتش «—» وصفر في الاتنين */
 {name:'ترومسو · شمس منتصف الليل',tz:'Europe/Oslo',pr:{city:'مكاني',lat:69.6492,lng:18.9553,method:'mwl'},num:'ar',gap:1},
 {name:'سفالبارد · ليل قطبي طويل',tz:'Arctic/Longyearbyen',pr:{city:'مكاني',lat:78.2232,lng:15.6267,method:'mwl',hanafi:true},num:'lat',gap:1},
 {name:'القطب الجنوبي · ٩٠ درجة',tz:'Antarctica/McMurdo',pr:{city:'مكاني',lat:-90,lng:180,method:'makkah'},num:'ar',gap:1},
 {name:'الدوحة · قطر (عشاء ٩٠) · صلوات مقفولة وأصوات خاصة',tz:'Asia/Qatar',pr:{city:'الدوحة',lat:25.2854,lng:51.531,method:'qatar',list:{fajr:1,dhuhr:0,asr:1,maghrib:1,isha:0},pv:{asr:'abdulbasit'},short:{fajr:1},iq:{fajr:25,dhuhr:10,asr:15,maghrib:5,isha:15}},num:'ar'},
];
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(WWW,p);
  if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}let b=fs.readFileSync(f);
  if(p.endsWith('index.html'))b=b.toString().replace(/\n\}\n<\/script>(?![\s\S]*\n\}\n<\/script>)/,'\nwindow.__T=(c)=>eval(c);\n}\n</script>');
  r.writeHead(200,{'Content-Type':p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.json')?'application/json':'application/octet-stream'});r.end(b)});
const N=400;
// مقارنة بالمحتوى مش بترتيب المفاتيح (JSONObject في Java مالوش ترتيب)
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
(async()=>{await new Promise(r=>srv.listen(0,r));const base=`http://127.0.0.1:${srv.address().port}/index.html`;const br=await chromium.launch();let bad=0;
 for(const C of CASES){
  const ctx=await br.newContext({timezoneId:C.tz,locale:'ar'});
  await ctx.addInitScript(([pr,num])=>{localStorage.setItem('onb1','1');localStorage.setItem('prayer',JSON.stringify(Object.assign({asked:1},pr)));localStorage.setItem('ui',JSON.stringify({num}))},[C.pr,C.num]);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
  const pg=await ctx.newPage();await pg.goto(base);await pg.waitForFunction(()=>typeof window.__T==='function');
  // المتوقّع = نفس سطور natPrayerData و azNat، بس لـ٤٠٠ يوم بدل ١٤ و٨
  const J=await pg.evaluate(([n])=>__T(`(()=>{const data=natPrayerData(),X={days:{},ev:{},az:[]};const a=azCfg(),o=a.off*60000;
    for(let i=0;i<${n};i++){const k=addD(today(),i),t=ptimes(k);
      X.days[k]={d:k,p:['fajr','sunrise','dhuhr','asr','maghrib','isha'].map(p=>[pname(p,k),t12(hm(t[p])),t[p].getTime()||0]),g:wgDay(k),h:fmtH?fmtH.format(pk(k)):''};
      X.ev[k]=P5.filter(p=>isFinite(+t[p])).map(p=>({n:pname(p,k),k:spkKey(p,k),s:t12(hm(t[p])),t:t[p].getTime(),iq:iqMin(p),v:PR.list[p]?1:0,vo:vOf(p),cut:Math.round(cutFor(p)*1000)}));
      if(a.on){if(a.s&&isFinite(+t.fajr))X.az.push({t:t.fajr.getTime()+o,k:'s'});if(a.m&&isFinite(+t.asr))X.az.push({t:t.asr.getTime()+a.offM*60000,k:'m'})}if(i===13)X.az14=X.az.length}
    const noon=pk(today());noon.setHours(12);return JSON.stringify({data,X,noon:noon.getTime(),t0:today()})})()`),[N]);
  const {data,X,noon}=JSON.parse(J);
  // لا نكتفي بتطابق المنصّتين إن أخطأتا بنفس المقدار.
  const saved=C.pr.azk||{},morning=saved.off??45,evening=saved.offM??saved.off??60;
  if(!C.gap){
    const p=data.days[1].p,[s,m]=data.azk.ts;
    if(s.k!=='s'||s.t!==p[0][2]+morning*60000||m.k!=='m'||m.t!==p[3][2]+evening*60000)throw Error(C.name+' · موعد الأذكار');
  }
  if(C===CASES[0]){
    const protection=await pg.evaluate(()=>__T(`(()=>{const t=ptimes(today()),m=60000,f=+t.fajr;
      const old=[PR.dqOn,PR.dq,PR.iq];try{
        PR.dqOn=true;PR.dq=15;PR.iq={...PR.iq,fajr:40};
        const protectedTime=quietEnd(f+45*m);
        const preview=azWin(azCfg()).includes(t12(hm(new Date(f+55*m))));
        PR.dqOn=false;return [protectedTime===f+55*m,preview,quietEnd(f+45*m)===f+45*m];
      }finally{[PR.dqOn,PR.dq,PR.iq]=old}
    })()`));
    if(!protection.every(Boolean))throw Error('فترة هدوء التذكيرات ومعاينتها '+protection);
    await pg.setViewportSize({width:360,height:720});
    await pg.evaluate(()=>__T('renderAzk();ssOpen("azk")'));
    const choose=(key,n)=>pg.locator(`#ssB [data-ssr="${key}"][data-ssrv="${n}"]`).evaluate(el=>el.click());
    const selected=()=>pg.locator('#ssB [data-ssr][aria-checked=true]').evaluateAll(xs=>xs.map(x=>+x.dataset.ssrv).join(','));
    if(await selected()!=='45,60')throw Error('القيم الافتراضية للأذكار');
    await choose('offM',15);await choose('off',30);
    await pg.locator('#ssOk').evaluate(el=>el.click());
    const result=await pg.evaluate(()=>__T(`(()=>{const t=ptimes(today()),[s,m]=azNat().ts;
      return [(s.t-t.fajr)/60000,(m.t-t.asr)/60000,slAsrMin(60),JSON.parse(localStorage.getItem('prayer')).azk.offM]})()`));
    if(result.join(',')!=='30,15,60,15')throw Error('حفظ موعدين منفصلين للأذكار '+result);
  }
  await ctx.close();
  // الموبايل بيبدأ من يوم واحد بس (كأن الصفحة اتفتحت آخر مرة النهارده) وبعدين بيتسأل في أيام قدّام لحد ٤٠٠
  // (الصفحة بتبعت امبارح كمان من مراجعة ٢٢ ديسمبر، فالنهارده هو التاني)
  const d1=JSON.parse(JSON.stringify(data));const T0=Object.keys(X.days)[0];
  if(data.days.length!==15||data.days[1].d!==T0||!C.gap&&data.ev.length!==75)throw Error('المتوقع ١٥ يوم من امبارح');d1.days=d1.days.slice(1,2);
  d1.ev=d1.ev.filter(e=>X.ev[T0].some(y=>y.t===e.t));const day1=Math.max(...d1.days[0].p.map(r=>r[2]));d1.azk.ts=d1.azk.ts.filter(x=>x.t<day1||x.k==='m'&&x.t<day1+36e5);
  const nows=[];for(let j=0;j<N-14;j+=7)nows.push(noon+j*864e5);nows.push(noon+(N-14)*864e5);
  const inF=path.join(TMP,'in.json'),outF=path.join(TMP,'out.json');
  // + نسخة كاملة (١٤ يوم) بنفس اللحظة: لازم ترجع زي ما هي بالظبط (الصفحة مرجع)
  fs.writeFileSync(inF,JSON.stringify({tz:C.tz,data:d1,nows}));execFileSync('java',['-cp',`${JAR}${path.delimiter}${path.join(TMP,'cls')}`,'com.awbah.app.Run',inF,outF],{stdio:['ignore','ignore','inherit']});
  const outs=JSON.parse(fs.readFileSync(outF,'utf8'));
  fs.writeFileSync(inF,JSON.stringify({tz:C.tz,data,nows:[noon]}));execFileSync('java',['-cp',`${JAR}${path.delimiter}${path.join(TMP,'cls')}`,'com.awbah.app.Run',inF,outF],{stdio:['ignore','ignore','inherit']});
  const full=JSON.parse(fs.readFileSync(outF,'utf8'))[0],a0=data.azk.ts.length;
  /* الـ١٤ يوم من الصفحة ما يتلمسوش خالص، والأذكار (٨ أيام من الصفحة) تتكمّل لـ١٤ من غير ما يتغيّر اللي جه منها */
  const same=canon(full.ev)===canon(data.ev)&&canon(full.days)===canon(data.days)&&canon(full.azk.ts.slice(0,a0))===canon(data.azk.ts)
    &&full.azk.ts.slice(a0).every(x=>x.x&&X.az.some(y=>y.t===x.t&&y.k===x.k))&&full.azk.ts.length===X.az14;
  let days=0,evs=0,azs=0,gaps=0,diff=[];const seen=new Set(),azSeen=new Set();
  const strip=o=>{const c={...o};delete c.x;return c};
  outs.forEach(o=>{o.days.filter(x=>x.x).forEach(x=>{if(seen.has(x.d))return;seen.add(x.d);days++;const e=X.days[x.d];
      if(!e){diff.push('يوم زيادة '+x.d);return}if(canon(strip(x))!==canon(e))diff.push('days '+x.d+'\n  java '+JSON.stringify(strip(x))+'\n  js   '+JSON.stringify(e));
      const q=x.p.map(r=>r[2]).filter(Boolean),je=o.ev.filter(v=>v.x&&v.t>=Math.min(...q)&&v.t<=Math.max(...q)).map(strip);evs+=je.length;if(q.length<6)gaps++;
      if(canon(je)!==canon(X.ev[x.d]))diff.push('ev '+x.d+'\n  java '+JSON.stringify(je)+'\n  js   '+JSON.stringify(X.ev[x.d]))});
    o.azk.ts.filter(x=>x.x).forEach(x=>{const k=x.t+x.k;if(azSeen.has(k))return;azSeen.add(k);azs++;if(!X.az.some(y=>y.t===x.t&&y.k===x.k))diff.push('ذكر مش متوقع '+JSON.stringify(x))})});
  const expDays=Object.keys(X.days).length-1;const miss=Object.keys(X.days).slice(1).filter(k=>!seen.has(k));if(miss.length)diff.push('أيام ناقصة: '+miss.slice(0,5).join(' '));
  if(!!C.gap!==gaps>0)diff.push('أيام ناقصة المواقيت: '+gaps);const ok=!diff.length&&same&&days===expDays;if(!ok)bad++;
  console.log(`${ok?'✓':'✗'} ${C.name}: ${days}/${expDays} يوم، ${evs} صلاة، ${azs} ذكر${gaps?`، ${gaps} يوم فيه «—»`:''}${same?'':' — بيانات الصفحة (١٤ يوم) اتغيّرت أو الأذكار ما اتكمّلتش!'}`);
  diff.slice(0,4).forEach(x=>console.log('   '+x));if(diff.length>4)console.log(`   … و${diff.length-4} اختلاف كمان`)}
 await br.close();srv.close();fs.rmSync(TMP,{recursive:true,force:true});
 console.log(bad?`\n✗ ${bad} حالة فيها اختلاف`:'\n✓ التطابق كامل: صفر دقيقة وصفر حرف في كل الحالات');process.exit(bad?1:0)})();
