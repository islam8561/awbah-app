#!/usr/bin/env node
/* (بعد ١٨٢) المستخدم حدّث التطبيق وما فتحوش: الموبايل لسه شغال ببيانات النسخة القديمة اللي فيها يوم تغيير التوقيت بساعة غلط.
   الشرط: بعد PrayerCalc.repair الأذان والأذكار والنصوص = اللي الصفحة الجديدة كانت هتبعته بالظبط، والبيانات الجديدة ما بتتلمسش.
   node tools/dst-saved.js /path/to/json.jar [الكوميتات القديمة، الافتراضي ١٦٨ و١٨٢] */
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process'),{chromium}=require('playwright');
const ROOT=path.join(__dirname,'..'),WWW=path.join(ROOT,'www'),JAR=process.argv[2],OLD=process.argv.length>3?process.argv.slice(3):['0d7d9b7','43b6258'];
if(!JAR||!fs.existsSync(JAR)){console.error('محتاج مسار json.jar (org.json)');process.exit(2)}
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'dst-')),SRC=path.join(TMP,'src/com/awbah/app');fs.mkdirSync(SRC,{recursive:true});
fs.copyFileSync(path.join(ROOT,'native/android/java/com/awbah/app/PrayerCalc.java'),path.join(SRC,'PrayerCalc.java'));fs.copyFileSync(path.join(__dirname,'parity/Run.java'),path.join(SRC,'Run.java'));
const Q={stdio:['ignore','ignore','pipe']};execFileSync('javac',['-encoding','UTF-8','-cp',JAR,'-d',path.join(TMP,'cls'),path.join(SRC,'PrayerCalc.java'),path.join(SRC,'Run.java')],Q);
const hook=b=>b.replace(/\n\}\n<\/script>(?![\s\S]*\n\}\n<\/script>)/,'\nwindow.__T=(c)=>eval(c);\n}\n</script>');
const PG={'/new.html':fs.readFileSync(path.join(WWW,'index.html'),'utf8')};OLD.forEach((c,i)=>PG[`/old${i}.html`]=execFileSync('git',['-C',ROOT,'show',c+':www/index.html'],{maxBuffer:1e8}).toString());
const srv=http.createServer((q,r)=>{const p=decodeURIComponent(q.url.split('?')[0]);if(PG[p]){r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return r.end(hook(PG[p]))}const f=path.join(WWW,p);
  if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':p.endsWith('.json')?'application/json':'application/octet-stream'});r.end(fs.readFileSync(f))});
/* آخر فتح للتطبيق (day)، ويوم التغيير جوّه الـ٨ أيام اللي الأذكار محفوظة فيهم */
const CASES=[['القاهرة ربيع','Africa/Cairo','2027-04-27','2027-04-30',{city:'القاهرة',lat:30.0444,lng:31.2357,method:'egypt'},'ar'],
 ['القاهرة ربيع، آخر يوم محفوظ','Africa/Cairo','2027-04-17','2027-04-30',{city:'القاهرة',lat:30.0444,lng:31.2357,method:'egypt'},'lat'],
 ['لندن ربيع','Europe/London','2027-03-26','2027-03-28',{city:'لندن',lat:51.5074,lng:-0.1278,method:'mwl',hanafi:true},'ar'],
 ['لندن خريف','Europe/London','2027-10-30','2027-10-31',{city:'لندن',lat:51.5074,lng:-0.1278,method:'mwl'},'lat'],
 ['نيويورك خريف','America/New_York','2027-11-05','2027-11-07',{city:'نيويورك',lat:40.7128,lng:-74.006,method:'isna'},'ar'],
 ['أوسلو ربيع','Europe/Oslo','2027-03-28','2027-03-28',{city:'أوسلو',lat:59.9139,lng:10.7522,method:'mwl'},'ar'],
 ['الرياض (من غير تغيير)','Asia/Riyadh','2027-04-27','',{city:'الرياض',lat:24.7136,lng:46.6753,method:'makkah'},'ar']];
const core=d=>JSON.stringify({p:d.days.map(x=>[x.d,x.p]),e:d.ev.map(x=>[x.k,x.t,x.s]),a:((d.azk||{}).ts||[]).map(x=>[x.k,x.t])});
(async()=>{await new Promise(r=>srv.listen(0,r));const base=`http://127.0.0.1:${srv.address().port}`,br=await chromium.launch();let bad=0;
 // نقارن تصحيح التوقيت الصيفي بنفس إعداد ٣٠ دقيقة المحفوظ قديمًا، مع اختلاف الافتراضي الجديد للمساء.
 const data=async(u,[,tz,day,,pr,num])=>{const ctx=await br.newContext({timezoneId:tz,locale:'ar'});await ctx.addInitScript(([pr,num])=>{localStorage.setItem('onb1','1');localStorage.setItem('prayer',JSON.stringify({asked:1,azk:{off:30},...pr}));localStorage.setItem('ui',JSON.stringify({num}))},[pr,num]);
   await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());const g=await ctx.newPage();await g.clock.setFixedTime(new Date(day+'T12:00:00Z'));await g.goto(base+u);await g.waitForFunction(()=>typeof window.__T==='function');const j=JSON.parse(await g.evaluate(()=>__T('JSON.stringify(natPrayerData())')));await ctx.close();return j};
 await Promise.all(CASES.map(async(C,n)=>{const[nm,tz,day,ch]=C,now=new Date(day+'T12:00:00Z').getTime();const N=await data('/new.html',C);
   const run=(d,k)=>{const a=path.join(TMP,`i${n}${k}.json`),b=path.join(TMP,`o${n}${k}.json`);fs.writeFileSync(a,JSON.stringify({tz,data:d,nows:[now]}));execFileSync('java',['-cp',JAR+path.delimiter+path.join(TMP,'cls'),'com.awbah.app.Run',a,b],Q);return JSON.parse(fs.readFileSync(b,'utf8'))[0]};
   const trim=(d,m)=>({days:d.days.slice(0,m.days.length),ev:d.ev.slice(0,m.ev.length),azk:{ts:d.azk.ts.slice(0,m.azk.ts.length)}});
   const self=core(trim(run(N,'n'),N))===core(N);if(!self)bad++;let line=`${self?'✓':'✗'} ${nm}: الجديد ما اتلمسش`;
   for(let i=0;i<OLD.length;i++){const O=await data(`/old${i}.html`,C),e0=O.ev[0];
     /* (٢٣ ديسمبر ٢٠٢٦) الصفحة الجديدة بتبعت امبارح كمان (عشان الثلث الأخير بعد نص الليل)، فالمقارنة من نفس اليوم اللي القديمة بدأت بيه، بالتاريخ مش بالترتيب */
     const kd=N.days.findIndex(x=>x.d===O.days[0].d),ke=N.ev.findIndex(e=>e.k===e0.k&&Math.abs(e.t-e0.t)<=72e5);if(kd<0||ke<0){bad++;line+=` · ${OLD[i]}: ✗ أول يوم مش موجود في الجديد`;continue}
     const M={...N,days:N.days.slice(kd),ev:N.ev.slice(ke)},was=O.ev.filter((e,k)=>!M.ev[k]||e.t!==M.ev[k].t).length,ok=core(trim(run(O,'o'+i),O))===core(M)&&(ch?was===5:was===0);if(!ok)bad++;line+=` · ${OLD[i]}: ${was} أذان غلط ← ${ok?'✓ اتصلّح':'✗ لسه غلط'}`}
   console.log(line)}));
 await br.close();srv.close();fs.rmSync(TMP,{recursive:true,force:true});console.log(bad?`✗ ${bad} مشكلة`:'✓ البيانات القديمة بترجع مظبوطة');process.exit(bad?1:0)})();
