// بيئة مشتركة: سيرفر بيقدّم نسخة (قديمة/جديدة) على نفس الـorigin، وبيحقن __ev جوّه سكوب التطبيق
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.woff2':'font/woff2','.ttf':'font/ttf'};
/* CLK=2027-04-30T01:20:00+03:00 مع أي تجربة: ساعة التجربة والصفحة بيتزحزحوا مع بعض، فنفس التجارب بتتعاد بعد نص الليل أو يوم جمعة أو في رمضان أو ليلة تغيير الساعة من غير ما نستنى الصدفة */
const CLK=process.env.CLK?Math.round((new Date(process.env.CLK).getTime()-Date.now())/6e4)*6e4:0;if(Number.isNaN(CLK))throw Error('CLK مش تاريخ');   /* دقايق كاملة: التجارب اللي ساعتها واقفة على أول الدقيقة تفضل كده */
const SHIFT=c=>{const D=Date;globalThis.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+c)}static now(){return D.now()+c}}};if(CLK)SHIFT(CLK);
const OLD=process.env.OLD||'',NEW=path.join(__dirname,'../../www');   // OLD = فولدر www بتاع نسخة قديمة (run.sh بيطلّعه من git)
exports.OLD=OLD;exports.NEW=NEW;
exports.serve=(root,port=0,extra={})=>new Promise(res=>{const st={root};
  const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';
    if(extra[p]){r.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'application/octet-stream','Accept-Ranges':'none'});return r.end(extra[p])}
    const f=path.join(st.root,p);if(!f.startsWith(st.root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
    if(p==='/index.html'){let h=fs.readFileSync(f,'utf8');const i=h.lastIndexOf('}\n</script>');if(i<0)throw Error('no end');
      /* تجربة عدّت على دقيقة أذان أو إقامة أو ضحى كان بيطلعلها التنبيه في النص وتفشل: العدّاد اللي بيشغّلهم واقف هنا (بنفس طول السطر عشان tools/cover.js)، وtools/use/alerts.js بتناديه بنفسها. st.alerts=1 بيسيبه شغال (الروبوت) */
      if(!st.alerts)h=h.replace(/setInterval\(tick,\d+\)/,m=>'setInterval(tick,9e8'.padEnd(m.length-1)+')');
      h=h.slice(0,i)+'\nwindow.__ev=s=>eval(s);\n'+h.slice(i);if(OLD&&st.root===OLD)h=h.replace('<head>','<head><script>window.__swoff=1</script>');/* أخطاء النسخة القديمة المبلوعة (١٦٨ فيها ٣ أول ما تفتح) مش موضوعنا */else if(!process.env.COVD){const a=h.lastIndexOf('<script>');h=h.slice(0,a)+h.slice(a).replace(/catch\((\w+)\)\{/g,'catch($1){window.__sw&&__sw($1);').replace(/catch\{/g,'catch(__x){window.__sw&&__sw(__x);')}r.writeHead(200,{'Content-Type':MIME['.html']});return r.end(h)}
    const b=fs.readFileSync(f),rg=q.headers.range&&/bytes=(\d+)-(\d*)/.exec(q.headers.range);
    if(rg){const a=+rg[1],z=rg[2]?+rg[2]:b.length-1;r.writeHead(206,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Content-Range':`bytes ${a}-${z}/${b.length}`,'Accept-Ranges':'bytes','Content-Length':z-a+1});return r.end(b.slice(a,z+1))}
    r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Accept-Ranges':'bytes','Content-Length':b.length});r.end(b)});
  s.listen(port,()=>res({s,st,url:`http://127.0.0.1:${s.address().port}/index.html`,close:()=>s.close()}))});
exports.STUB=(o)=>{o=o||{};const calls=window.__calls=[];const ok=()=>Promise.resolve({});const L=window.__L={};
  const mk=name=>new Proxy({}, {get:(_,k)=>{if(k==='then')return undefined;if(typeof k!=='string')return undefined;
    if(k==='addListener')return(ev,f)=>{(L[ev]=L[ev]||[]).push(f);return Promise.resolve({remove(){}})};
    const R=(window.__R||{})[name+'.'+k];if(R!==undefined)return(a)=>{calls.push([name+'.'+k,a]);return typeof R==='function'?R(a):Promise.resolve(R)};
    if(k==='getPending')return()=>Promise.resolve({notifications:[]});
    if(k==='checkPermissions'||k==='requestPermissions')return()=>Promise.resolve({display:'granted',location:'granted'});
    return a=>{calls.push([name+'.'+k,a]);return ok()}}});
  const P={};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',isPluginAvailable:()=>true,
    Plugins:new Proxy({}, {get:(_,n)=>typeof n==='string'?(P[n]=P[n]||mk(n)):undefined}),registerPlugin:n=>P[n]=P[n]||mk(n),convertFileSrc:s=>s};};
/* الأخطاء المبلوعة: try{…}catch(e){} بتخبّي أخطاء الكود (اسم غلط، دالة مش موجودة) عن المستخدم وعن التجارب، فـ«آية اليوم» كانت هتقف من غير ما حد يعرف.
   السيرفر بيزوّد نداء __sw في كل catch، والوعود بتتراقب من then، وأي خطأ كود (مش نت ولا JSON) بيفشّل التجربة ويتكتب بسطره في www/index.html. SWOK = المقصود وسببه */
const SW=new Map(),SWOK=[
  [/read(ing| property) 'sendWithPromise'/,'المستخدم قفل قارئ PDF والبحث لسه بيقرا صفحة: PDF.js بيرفض، وlbSearch بتقف (old) وما بتخزّنش الصفحة فاضية'],
];exports.SW=SW;exports.SWOK=SWOK;
const SWI=()=>{const seen={};window.__sw=e=>{try{if(window.__swoff||!e||!/^(TypeError|ReferenceError|RangeError)$/.test(e.name)||/Failed to fetch|NetworkError|^network error$|Load failed|dynamically imported|Failed to execute 'json'/.test(e.message))return;const m=e.name+': '+e.message+' @ '+(String(e.stack||'').split('\n').slice(1).map(l=>(/index\.html:(\d+):(\d+)/.exec(l)||[])[1]).filter(Boolean).slice(0,3).join(' ← ')||'?');if(seen[m])return;seen[m]=1;console.debug('SWAL '+m)}catch(x){}};
  const t=Promise.prototype.then;Promise.prototype.then=function(a,b){return t.call(this,a,typeof b==='function'?function(e){window.__sw(e);return b.apply(this,arguments)}:b)}};
process.on('exit',()=>{const L=[...SW].filter(([m])=>!SWOK.some(r=>r[0].test(m)));if(L.length){console.log('✗ أخطاء كود مبلوعة ('+L.length+'):\n'+L.map(([m,n])=>'  · '+m+(n>1?' ×'+n:'')).join('\n'));process.exitCode=process.exitCode||1}});
/* COVD=فولدر: كل تجربة بتسجّل أنهي حروف من كود التطبيق اشتغلت فعلًا، وtools/cover.js بيجمعهم ويقول إيه اللي ولا تجربة عدّت عليه */
let HIT=null,CUR='';async function cover(ctx,p){if(!HIT){const h=fs.readFileSync(path.join(NEW,'index.html'),'utf8'),a=h.lastIndexOf('<script>')+8;CUR=h.slice(a,h.lastIndexOf('}\n</script>'));HIT=Buffer.alloc(CUR.length);process.on('exit',()=>{fs.mkdirSync(process.env.COVD,{recursive:true});fs.writeFileSync(path.join(process.env.COVD,process.pid+'-'+Date.now()+'.bin'),HIT)})}
  await p.coverage.startJSCoverage({resetOnNavigation:false});
  /* الشاشة بتتسجّل وهي بتتقفل، أيًّا كان اللي قفلها (الصفحة أو المتصفح أو آخر التجربة): كان اللي مش مقفول بـctx.close بيتعدّ كأنه ما اتجرّبش */
  const take=async()=>{if(!COV.delete(take))return;try{for(const e of await p.coverage.stopJSCoverage()){if(!e.source||e.source.length<CUR.length||!e.source.startsWith(CUR.slice(0,3e5)))continue;const one=Buffer.alloc(CUR.length),R=e.functions.flatMap(f=>f.ranges).sort((a,b)=>a.startOffset-b.startOffset||b.endOffset-a.endOffset);
      for(const g of R)one.fill(g.count>0?1:0,g.startOffset,Math.min(g.endOffset,CUR.length));for(let i=0;i<one.length;i++)if(one[i])HIT[i]=1}}catch(x){console.log('! تسجيل السطور ضاع من شاشة: '+String(x&&x.message||x).split('\n')[0])}};COV.add(take);
  const wrap=(o,f)=>{const c=o.close.bind(o);o.close=async(...a)=>{await f();return c(...a)}};wrap(p,take);wrap(ctx,take);
  /* فتح الصفحة تاني بيضيّع اللي اتسجّل قبله، فبنحفظه الأول (كان اللي بيتجرّب قبل reload بيتعدّ كأنه ما اتجرّبش) */
  const rl=p.reload.bind(p);p.reload=async(...a)=>{await take();await p.coverage.startJSCoverage({resetOnNavigation:false});COV.add(take);return rl(...a)};
  const b=ctx.browser();if(b&&!b.__cv){b.__cv=1;wrap(b,covAll)}}
const COV=new Set(),covAll=()=>Promise.all([...COV].map(f=>f()));
exports.open=async(b,url,{w=390,h=800,native=true,ls={},init,tz='Africa/Cairo',net=false,ctx:oc,R}={})=>{
  const ctx=oc||await b.newContext({viewport:{width:w,height:h},locale:'ar-EG',timezoneId:tz});
  if(!oc&&!net)await ctx.route(u=>!/^(127\.0\.0\.1|localhost)$/.test(new URL(u).hostname)&&/^http/.test(u.toString()),r=>r.abort());
  const p=await ctx.newPage();p.setDefaultTimeout(6000);const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
  p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|ERR_INTERNET|net::|404/.test(m.text()))errs.push('CE '+m.text().slice(0,300))});
  p.on('console',m=>{const t=m.text();if(m.type()==='debug'&&t.startsWith('SWAL '))SW.set(t.slice(5),(SW.get(t.slice(5))||0)+1)});await p.addInitScript(SWI);
  if(CLK)await p.addInitScript(SHIFT,CLK);
  if(process.env.COVD)await cover(ctx,p);
  if(native)await p.addInitScript(exports.STUB);
  if(R)await p.addInitScript(r=>{window.__R=r},R);
  await p.addInitScript(l=>{if(!sessionStorage.__ls){sessionStorage.__ls='1';for(const k in l)if(localStorage.getItem(k)===null)localStorage.setItem(k,typeof l[k]==='string'?l[k]:JSON.stringify(l[k]))}},ls);
  if(init)await p.addInitScript(init);
  await p.goto(url,{timeout:30000});await p.waitForFunction(()=>window.__ev);
  p.ev=s=>p.evaluate(x=>window.__ev(x),s);return{ctx,p,errs}};
exports.base={onb1:'1',bat1:'1',wfAt:'9999999999999',dySeen:'2099-01-01',wnSeen:'9999',upLater:'9999999999999',ui:{addr:'m',nm:'أحمد',dy:0,theme:'forest'},prayer:{asked:1,gps:0,city:'القاهرة',cc:'eg',lat:30.0444,lng:31.2357}};
/*GLOBAL*/setTimeout(()=>{console.log('✗ TIMEOUT: التجربة عدّت الوقت');process.exit(2)},+(process.env.TMAX||75)*1000).unref();process.on('unhandledRejection',e=>{console.log('✗ CRASH '+String(e&&e.message||e).split('\n').slice(0,4).join(' | '));process.exit(3)});
let pass=0,fail=0;exports.ok=(c,t,x)=>{if(c){pass++;console.log('✓ '+t)}else{fail++;console.log('✗ '+t+(x!==undefined?' → '+(typeof x==='string'?x:JSON.stringify(x)):''))}return !!c};
exports.done=async()=>{console.log(`== ${pass} ok · ${fail} fail`);await covAll();process.exit(fail?1:0)};
/* CHROME=مسار متصفح قديم: كل التجارب بتشتغل عليه (tools/old.js) */
exports.chromium=process.env.CHROME?{launch:o=>chromium.launch({...o,executablePath:process.env.CHROME,args:[...((o||{}).args||[]),'--no-sandbox','--headless']})}:chromium;exports.sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* بتستنى الحاجة نفسها بدل وقت ثابت: أجهزة GitHub أبطأ */
exports.until=async(f,ms=5000)=>{for(const t=Date.now();;){let r;try{r=await f()}catch(e){}if(r||Date.now()-t>ms)return r;await exports.sleep(60)}};
/* ملف WAV صامت/نغمة بطول sec */
exports.wav=(sec,hz=220)=>{const sr=8000,n=Math.round(sr*sec),b=Buffer.alloc(44+n*2);b.write('RIFF',0);b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);for(let i=0;i<n;i++)b.writeInt16LE(Math.round(2000*Math.sin(2*Math.PI*hz*i/sr)),44+i*2);return b};
