/* التطبيق نفسه على محاكي Firebase: زائر يبدأ وردًا، والتاني ينضم، والدخول بجوجل والخروج منه.
   main = القواعد الحالية، anonoff = «Anonymous» مقفول. التشغيل: bash tools/grp/run.sh */
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const MODE=process.argv[2],FS=+process.argv[3],AU=+process.argv[4],ROOT=process.env.WWW;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
  r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});
  if(p==='/vendor/firebase-firestore-compat.js'){r.end(fs.readFileSync(f,'utf8')+`\n;{const o=firebase.initializeApp.bind(firebase);firebase.initializeApp=c=>{const a=o({...c,projectId:'demo-awbah'});firebase.auth().useEmulator('http://127.0.0.1:${AU}',{disableWarnings:true});firebase.firestore().useEmulator('127.0.0.1',${FS});return a}}`);return}
  fs.createReadStream(f).pipe(r)});
const STUB=()=>{const ok=()=>Promise.resolve({});const plug=new Proxy({},{get:(_,k)=>k==='addListener'?()=>Promise.resolve({remove(){}}):k==='getPending'?()=>Promise.resolve({notifications:[]}):k==='then'?undefined:ok});
  const FAx={signInWithGoogle:()=>Promise.resolve({credential:{idToken:JSON.stringify({sub:'g-'+(localStorage.tst||'x'),email:(localStorage.tst||'x')+'@example.com',email_verified:true})}}),signOut:ok};
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',isPluginAvailable:()=>true,Plugins:new Proxy({},{get:(_,k)=>k==='FirebaseAuthentication'?FAx:plug}),registerPlugin:()=>plug,convertFileSrc:s=>s}};
let ok=0,bad=0;const T=(n,c,x)=>{if(c){ok++;console.log('  ✓',n)}else{bad++;console.log('  ✗',n,x===undefined?'':JSON.stringify(x))}};
const zz=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(f,ms=9000)=>{const t=Date.now();let v;while(Date.now()-t<ms){v=await f().catch(()=>null);if(v)return v;await zz(150)}return v};
const srvDoc=async id=>{const r=await fetch(`http://127.0.0.1:${FS}/v1/projects/demo-awbah/databases/(default)/documents/${id}`,{headers:{Authorization:'Bearer owner'}});if(!r.ok)return null;const j=await r.json();const o={};for(const[k,v]of Object.entries(j.fields||{}))o[k]=v.integerValue!=null?+v.integerValue:Object.values(v)[0];return o};
(async()=>{await new Promise(r=>srv.listen(0,r));const base=`http://127.0.0.1:${srv.address().port}/index.html`;const br=await chromium.launch();
  const user=async(nm,anonOff)=>{const c=await br.newContext({viewport:{width:390,height:844},locale:'ar'});await c.addInitScript(STUB);
    await c.addInitScript(n=>{if(!localStorage.tst){localStorage.tst=n;localStorage.onb1='1';localStorage.wnSeen='9999';localStorage.rm1='1';localStorage.dySeen=new Date().toISOString().slice(0,10);localStorage.prayer=JSON.stringify({city:'المدينة المنورة',cc:'SA',lat:24.4686,lng:39.6142,asked:1})}},nm);
    await c.route(u=>!/^(127\.0\.0\.1|localhost)$/.test(u.hostname)&&u.protocol!=='data:'&&u.protocol!=='blob:',r=>r.abort());
    if(anonOff)await c.route(/accounts:signUp/,r=>r.fulfill({status:400,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({error:{code:400,message:'ADMIN_ONLY_OPERATION',errors:[{message:'ADMIN_ONLY_OPERATION'}]}})}));
    c.setDefaultTimeout(6000);const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(base+'#today');await p.waitForTimeout(1800);const hid=await p.evaluate(()=>['wnOv','geoOv'].filter(i=>{const e=document.getElementById(i);if(e&&!e.hidden){const b=e.querySelector('button');b&&b.click();return true}}));if(hid.length)console.log('  (نافذة اتقفلت:',nm,hid.join(','),')');return p};
  const open=async p=>{await p.waitForSelector('[data-gropen="new"]',{state:'attached',timeout:15000});await p.evaluate(()=>document.querySelector('[data-gropen="new"]').click());await p.waitForSelector('#grSheet:not([hidden])')};
  const me=p=>p.evaluate(()=>JSON.parse(localStorage.grpMe||'[]'));const card=p=>p.evaluate(()=>document.querySelector('#grCard').innerText.replace(/\s+/g,' '));
  const err=p=>p.evaluate(()=>{const e=document.querySelector('#grSheet .sub[style*="coral"]');return e&&e.textContent});
  if(MODE==='anonoff'||MODE==='oldrules'){const p=await user('u1',MODE==='anonoff');await open(p);await p.click('#grGo');const m=await until(()=>err(p),20000);console.log('  رسالة:',m);
    T(MODE==='anonoff'?'خطوة ١ ناقصة ← رسالة الإنترنت':'خطوة ٢ ناقصة ← «حدثت مشكلة»',MODE==='anonoff'?/الاتصال بالإنترنت/.test(m||''):/حدثت مشكلة/.test(m||''),m)}
  else{const a=await user('ahmad'),b=await user('sara');
    await open(a);await a.click('#grGo');let g=(await until(async()=>{const x=await me(a);return x.length?x:null}))||[];const id=g[0]&&g[0].id;T('زائر بلا حساب بدأ وردًا',/^[A-Z2-9]{6}$/.test(id||''),[g,await err(a)]);if(!id){process.exit(1)}
    await open(b);await b.click('[data-grm="join"]');await b.fill('#grCode',id.toLowerCase());await b.click('#grJoinB');await until(async()=>(await me(b)).length);T('التاني انضم بالرمز',(await me(b)).length===1,await err(b));
    await until(async()=>/المشاركون: ٢/.test(await card(a)));T('الأول شاف «المشاركون: ٢» لحظيًا',/المشاركون: ٢/.test(await card(a)),await card(a));
    await b.evaluate(()=>{document.querySelector('[data-grdone]').click();document.querySelector('[data-grtq]').click()});await until(async()=>/أتمّه: ١/.test(await card(a)));T('التاني أتمّ والأول شافها',/أتمّه: ١/.test(await card(a)),await card(a));
    await until(async()=>((await srvDoc('grp/'+id))||{}).enc===1);T('«أتممتُ» ثم الدعاء ورا بعض: الاتنين وصلوا',(await srvDoc('grp/'+id)).enc===1);
    await open(b);await b.click('[data-grm="join"]');await b.fill('#grCode','ZZZ999');await b.click('#grJoinB');const m=await until(()=>err(b));T('رمز غلط ← رسالة واضحة',/لم نجد/.test(m||''),m);await b.click('#grX');
    await open(a);await a.click('[data-grpk="3"]');await a.click('#grGo');g=await until(async()=>{const x=await me(a);return x.length===2?x:null});const cid=g&&g[1].id;T('ورد العدد اتعمل',!!cid);
    await a.fill(`form[data-grid="${cid}"] input`,'500');await a.click(`form[data-grid="${cid}"] button`);await until(async()=>((await srvDoc('grp/'+cid))||{}).c===500);T('٥٠٠ وصلت',(await srvDoc('grp/'+cid)).c===500);
    /* الأول يدخل بجوجل بعد ما بدأ الورد وهو زائر */
    const shut=p=>p.evaluate(()=>['wnOv','geoOv'].forEach(i=>{const e=document.getElementById(i);if(e&&!e.hidden)e.hidden=true}));const go=async(p,sel)=>{await p.evaluate(s=>{location.hash='#settings';setTimeout(()=>document.querySelector(s).click(),400)},sel)};
    await go(a,'[data-syin]');await until(()=>a.evaluate(()=>!!localStorage.syncUid),15000);await a.waitForTimeout(2500);const uid=await a.evaluate(()=>localStorage.syncUid);T('الدخول بجوجل اشتغل مع القواعد الجديدة',!!uid);
    const ui=await until(()=>srvDoc('users/'+uid+'/config/ui'));T('المزامنة كتبت بيانات الحساب',!!ui);
    await a.evaluate(()=>{location.hash='#today'});await a.waitForTimeout(800);await shut(a);
    await until(async()=>/أتمّه/.test(await card(a)));const c0=await srvDoc('grp/'+id);await a.evaluate(i=>document.querySelector(`[data-grdone="${i}"]`).click(),id);
    await until(async()=>((await srvDoc('grp/'+id))||{}).d===2,8000);const c1=await srvDoc('grp/'+id);T('«أتممتُ» بعد الدخول بجوجل بتوصل',c1.d===2,{before:c0,after:c1});
    await a.fill(`form[data-grid="${cid}"] input`,'100');await a.click(`form[data-grid="${cid}"] button`);await until(async()=>((await srvDoc('grp/'+cid))||{}).c===600,8000);T('عدد بعد الدخول بجوجل بيوصل',(await srvDoc('grp/'+cid)).c===600,await srvDoc('grp/'+cid));
    const m3=await srvDoc('grp/'+id+'/m/'+uid);T('عضوية جديدة باسم حساب جوجل',m3&&m3.d===1,m3);
    /* نفس حساب جوجل من جهاز تاني: ينضم بالرمز فيلاقي ورده متسجّل، والعدد ما يزيدش مرتين */
    const d=await user('ahmad');await go(d,'[data-syin]');await until(()=>d.evaluate(()=>!!localStorage.syncUid),15000);await d.waitForTimeout(1800);await d.evaluate(()=>{location.hash='#today'});await d.waitForTimeout(500);await shut(d);
    const m0=(await srvDoc('grp/'+id)).m;await open(d);await d.click('[data-grm="join"]');await d.fill('#grCode',id);await d.click('#grJoinB');const mm=await until(async()=>{const x=await me(d);return x.length?x:null});
    const z=await srvDoc('grp/'+id);T('جهاز تاني بنفس الحساب: متسجّل ومن غير عدّ مرتين',mm&&mm[0].d===1&&mm[0].sd===1&&z.d===2&&z.m===m0,[mm,z]);
    /* جهاز فيه «أتممتُ» لسه ما اتبعتتش والحساب متسجّل من جهاز تاني */
    await d.evaluate(()=>{const x=JSON.parse(localStorage.grpMe);x[0].sd=0;localStorage.grpMe=JSON.stringify(x)});await d.reload();const sd=await until(async()=>(await me(d))[0].sd===1,9000);T('المعلّق اتقفل من غير عدّ مرتين',sd===true&&(await srvDoc('grp/'+id)).d===2);
    /* خروج من جوجل: يرجع زائر، ويقدر يكمّل */
    await go(a,'[data-syout]');await until(()=>a.evaluate(()=>!localStorage.syncUid),15000);await a.waitForTimeout(2200);await a.evaluate(()=>{location.hash='#today'});await a.waitForTimeout(500);await shut(a);
    await a.fill(`form[data-grid="${cid}"] input`,'٥٠');await a.click(`form[data-grid="${cid}"] button`);await until(async()=>((await srvDoc('grp/'+cid))||{}).c===650);T('بعد الخروج من جوجل العدد بيوصل',(await srvDoc('grp/'+cid)).c===650,await srvDoc('grp/'+cid));
    T('مفيش أخطاء في الصفحة',!a.errs.length&&!b.errs.length&&!d.errs.length,[a.errs,b.errs,d.errs])}
  console.log(MODE,'ok',ok,'bad',bad);await br.close();srv.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(2)});
