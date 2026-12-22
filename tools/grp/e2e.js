/* التطبيق نفسه على محاكي Firebase: زائر يبدأ وردًا، والتاني ينضم، والدخول بجوجل والخروج منه.
   main = القواعد الحالية، anonoff = «Anonymous» مقفول. التشغيل: bash tools/grp/run.sh */
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const MODE=process.argv[2],FS=+process.argv[3],AU=+process.argv[4],ROOT=process.env.WWW;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
  r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});
  if(p==='/vendor/firebase-firestore-compat.js'){r.end(fs.readFileSync(f,'utf8')+`\n;{const o=firebase.initializeApp.bind(firebase);firebase.initializeApp=(c,n)=>{const a=n?o({...c,projectId:'demo-awbah'},n):o({...c,projectId:'demo-awbah'});a.auth().useEmulator('http://127.0.0.1:${AU}',{disableWarnings:true});a.firestore().useEmulator('127.0.0.1',${FS});return a}}`);return}
  fs.createReadStream(f).pipe(r)});
const STUB=()=>{const ok=()=>Promise.resolve({});const plug=new Proxy({},{get:(_,k)=>k==='addListener'?()=>Promise.resolve({remove(){}}):k==='getPending'?()=>Promise.resolve({notifications:[]}):k==='then'?undefined:ok});
  const FAx={signInWithGoogle:()=>Promise.resolve({credential:{idToken:JSON.stringify({sub:'g-'+(localStorage.tst||'x'),email:(localStorage.tst||'x')+'@example.com',email_verified:true})}}),signOut:ok};
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',isPluginAvailable:()=>true,Plugins:new Proxy({},{get:(_,k)=>k==='FirebaseAuthentication'?FAx:k==='Share'?{share:o=>{window.__inv=o.text;return Promise.resolve({})}}:plug}),registerPlugin:()=>plug,convertFileSrc:s=>s}};
let ok=0,bad=0;const T=(n,c,x)=>{if(c){ok++;console.log('  ✓',n)}else{bad++;console.log('  ✗',n,x===undefined?'':JSON.stringify(x))}};
const zz=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(f,ms=9000)=>{const t=Date.now();let v;while(Date.now()-t<ms){v=await f().catch(()=>null);if(v)return v;await zz(150)}return v};
const srvDoc=async id=>{const r=await fetch(`http://127.0.0.1:${FS}/v1/projects/demo-awbah/databases/(default)/documents/${id}`,{headers:{Authorization:'Bearer owner'}});if(!r.ok)return null;const j=await r.json();const o={};for(const[k,v]of Object.entries(j.fields||{}))o[k]=v.integerValue!=null?+v.integerValue:Object.values(v)[0];return o};
(async()=>{await new Promise(r=>srv.listen(0,r));const base=`http://127.0.0.1:${srv.address().port}/index.html`;const br=await chromium.launch();
  const user=async(nm,anonOff)=>{const c=await br.newContext({viewport:{width:390,height:844},locale:'ar'});await c.addInitScript(STUB);
    await c.addInitScript(n=>{if(!localStorage.tst){localStorage.tst=n;localStorage.onb1='1';localStorage.wnSeen='9999';localStorage.rm1='1';localStorage.dySeen=new Date().toISOString().slice(0,10);localStorage.prayer=JSON.stringify({city:'المدينة المنورة',cc:'SA',lat:24.4686,lng:39.6142,asked:1})}},nm);
    await c.route(u=>!/^(127\.0\.0\.1|localhost)$/.test(u.hostname)&&u.protocol!=='data:'&&u.protocol!=='blob:',r=>r.abort());
    if(anonOff)await c.route(/accounts:signUp/,r=>r.fulfill({status:400,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({error:{code:400,message:'ADMIN_ONLY_OPERATION',errors:[{message:'ADMIN_ONLY_OPERATION'}]}})}));
    c.setDefaultTimeout(6000);const p=await c.newPage();p.errs=[];p.su=0;p.on('request',q=>{if(/accounts:signUp/.test(q.url())&&q.method()==='POST')p.su++});p.on('pageerror',e=>p.errs.push(e.message));await p.goto(base+'#today');await p.waitForTimeout(1800);const hid=await p.evaluate(()=>['wnOv','geoOv'].filter(i=>{const e=document.getElementById(i);if(e&&!e.hidden){const b=e.querySelector('button');b&&b.click();return true}}));if(hid.length)console.log('  (نافذة اتقفلت:',nm,hid.join(','),')');return p};
  const open=async p=>{await p.waitForSelector('[data-gropen="new"]',{state:'attached',timeout:15000});await p.evaluate(()=>document.querySelector('[data-gropen="new"]').click());await p.waitForSelector('#grSheet:not([hidden])')};
  const me=p=>p.evaluate(()=>JSON.parse(localStorage.grpMe||'[]'));const card=p=>p.evaluate(()=>document.querySelector('#grCard').innerText.replace(/\s+/g,' '));
  const err=p=>p.evaluate(()=>{const e=document.querySelector('#grSheet .sub[style*="coral"]');return e&&e.textContent});
  const FMT=x=>x.slice(0,5)+'-'+x.slice(5),REST=`http://127.0.0.1:${FS}/v1/projects/demo-awbah/databases/(default)/documents/`;
    const shut=p=>p.evaluate(()=>['wnOv','geoOv'].forEach(i=>{const e=document.getElementById(i);if(e&&!e.hidden)e.hidden=true}));
    const go=(p,sel)=>p.evaluate(s=>{location.hash='#settings';setTimeout(()=>document.querySelector(s).click(),400)},sel);
    const today=async p=>{await p.evaluate(()=>{location.hash='#today'});await p.waitForTimeout(600);await shut(p)};
    const signIn=async p=>{await go(p,'[data-syin]');await until(()=>p.evaluate(()=>!!localStorage.syncUid),15000);await p.waitForTimeout(2500);const u=await p.evaluate(()=>localStorage.syncUid);await today(p);return u};
    const D=id=>srvDoc('grp/'+id);
  const ADD={c:''},add=(p,x)=>p.evaluate(([c,x])=>{const f=document.querySelector(`form[data-grid="${c}"]`);f.elements.x.value=x;f.querySelector('button').click()},[ADD.c,x]);
  if(MODE==='anonoff'||MODE==='oldrules'){const p=await user('u1',MODE==='anonoff');await open(p);await p.click('#grGo');const m=await until(()=>err(p),20000);console.log('  رسالة:',m);
    T(MODE==='anonoff'?'خطوة ١ ناقصة ← رسالة الإنترنت':'خطوة ٢ ناقصة ← «حدثت مشكلة»',MODE==='anonoff'?/الاتصال بالإنترنت/.test(m||''):/حدثت مشكلة/.test(m||''),m)}
  else if(MODE==='typing'){const a=await user('ahmad');await open(a);await a.click('[data-grpk="3"]');await a.click('#grGo');const g=await until(async()=>{const x=await me(a);return x.length?x:null}),id=g[0].id;
    const b=await user('sara');await open(b);await b.click('[data-grm="join"]');await b.fill('#grCode',id);await b.click('#grJoinB');await until(async()=>(await me(b)).length);await until(async()=>/المشاركون: ٢/.test(await card(a)));await a.waitForTimeout(500);
    const I=`form[data-grid="${id}"] input`;await a.click(I);await a.keyboard.type('12');await b.evaluate(()=>{const f=document.querySelector('.grcf');f.elements.x.value='5';f.querySelector('button').click()});
    await until(async()=>((await srvDoc('grp/'+id))||{}).c===5);await a.waitForTimeout(1500);const v=await a.inputValue(I),fo=await a.evaluate(s=>document.activeElement===document.querySelector(s),I);T('بكتب عدد وغيري أضاف: اللي كتبته فضل، ولسه في الخانة',v==='12'&&fo,{v,fo});
    if(v==='12'){await a.keyboard.type('3');await a.keyboard.press('Enter');await until(async()=>((await srvDoc('grp/'+id))||{}).c===128);const c=await card(a);T('كمّلت الكتابة وضغطت Enter: ١٢٣ وصلت والكارت اتحدّث',(await srvDoc('grp/'+id)).c===128&&/المجموع: ١٢٨/.test(c)&&await a.inputValue(I)==='',c)}
    /* النت يقطع ويرجع: العدّاد يكمّل */
    const c0=(await srvDoc('grp/'+id)).c;await a.context().setOffline(true);await a.waitForTimeout(700);await a.context().setOffline(false);await a.waitForTimeout(3600);await b.evaluate(()=>{const f=document.querySelector('.grcf');f.elements.x.value='7';f.querySelector('button').click()});
    const nw=await until(async()=>(await srvDoc('grp/'+id)).c===c0+7&&(await a.evaluate(()=>document.querySelector('.grc b').textContent.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))))===String(c0+7));T('النت قطع ورجع: العدّاد بيكمّل لوحده',nw===true,await card(a));
    T('مفيش أخطاء في الصفحة',!a.errs.length&&!b.errs.length,[a.errs,b.errs])}
  else if(MODE==='core'){
    const a=await user('ahmad');
    /* البدء */
    await open(a);await a.click('#grGo');let g=(await until(async()=>{const x=await me(a);return x.length?x:null}))||[];const id=g[0]&&g[0].id;T('زائر بلا حساب بدأ وردًا برمز من ١٠',/^[A-HJ-KM-NP-Z2-9]{10}$/.test(id||''),[g,await err(a)]);if(!id)process.exit(1);
    const raw=await D(id);T('مستند الورد مفيهوش معرّف المنشئ',Object.keys(raw).sort().join()==='amt,at,c,d,enc,end,k,m,n,t',raw);
    const h=[(await fetch(REST+'grp/'+id)).status,(await fetch(REST+'grp/ZZZZZ99999')).status];T('قراية من بره التطبيق من غير دخول: مرفوضة، والرد واحد للرمز الصح والغلط',h.join()==='403,403',h);
    await until(async()=>/المشاركون: ١/.test(await card(a)));T('صاحب الورد شايف العدّاد، والرمز خمسة وخمسة',/المشاركون: ١/.test(await card(a))&&(await card(a)).includes(FMT(id)),await card(a));
    /* الانضمام */
    const b=await user('sara');await open(b);await b.click('[data-grm="join"]');await b.fill('#grCode','abc');await b.click('#grJoinB');T('رمز ناقص ← رسالة',/عشرة أحرف/.test(await err(b)||''),await err(b));
    await b.fill('#grCode','zzzzz-99999');await b.click('#grJoinB');const m=await until(async()=>{const x=await err(b);return /عشرة/.test(x||'')?null:x});T('رمز غلط ← «لم نجد وردًا»',/لم نجد/.test(m||''),m);
    const inv=await a.evaluate(()=>window.__inv);await b.fill('#grCode',inv||'');T('لصق رسالة الدعوة كلها ← الخانة فيها الرمز بس',await b.inputValue('#grCode')===FMT(id),[inv,await b.inputValue('#grCode')]);
    await b.click('#grJoinB');await until(async()=>(await me(b)).length);T('التاني انضم، وشاف العنوان بعد الانضمام',(await me(b)).length===1&&(await me(b))[0].t==='سورة البقرة',await err(b));
    await until(async()=>/المشاركون: ٢/.test(await card(a)));T('الأول شاف «المشاركون: ٢» لحظيًا',/المشاركون: ٢/.test(await card(a)),await card(a));
    const e=await user('omar');await open(e);await e.click('[data-grm="join"]');await e.fill('#grCode',id.toLowerCase());await e.click('#grJoinB');await until(async()=>(await me(e)).length);T('تالت كتب الرمز حروف صغيرة من غير شرطة: انضم',(await me(e)).length===1,await err(e));
    /* التسجيل */
    await b.evaluate(()=>{document.querySelector('[data-grdone]').click();document.querySelector('[data-grtq]').click()});await until(async()=>/أتمّه: ١/.test(await card(a)));T('التاني أتمّ والأول شافها',/أتمّه: ١/.test(await card(a)),await card(a));
    await until(async()=>((await D(id))||{}).enc===1);T('«أتممتُ» ثم الدعاء ورا بعض: الاتنين وصلوا',(await D(id)).enc===1);
    await open(a);await a.click('[data-grpk="3"]');await a.click('#grGo');g=await until(async()=>{const x=await me(a);return x.length===2?x:null});const cid=g&&g[1].id;T('ورد العدد اتعمل',!!cid);
    ADD.c=cid;
    await add(a,'500');await until(async()=>((await D(cid))||{}).c===500);T('٥٠٠ وصلت',(await D(cid)).c===500);
    T('حساب مجهول واحد لكل موبايل',a.su===1&&b.su===1&&e.su===1,[a.su,b.su,e.su]);
    await b.evaluate(()=>{const x=JSON.parse(localStorage.grpMe);x[0].sd=0;localStorage.grpMe=JSON.stringify(x)});await b.reload();const sd=await until(async()=>(await me(b))[0].sd===1,9000);T('المعلّق اتقفل من غير عدّ مرتين',sd===true&&(await D(id)).d===1,await D(id));
    await today(b);await b.evaluate(()=>document.querySelector('[data-grx]').click());await b.evaluate(()=>document.querySelector('[data-gropen]').click());await b.click('[data-grm="join"]');await b.fill('#grCode',FMT(id));await b.click('#grJoinB');await until(async()=>!(await me(b))[0].hid);T('أخفى الورد ورجع له برمزه من غير عدّ جديد',!(await me(b))[0].hid&&(await D(id)).m===3,[(await me(b))[0],(await D(id)).m]);
    T('مفيش أخطاء في الصفحة',!a.errs.length&&!b.errs.length&&!e.errs.length,[a.errs,b.errs,e.errs])}
  else if(MODE==='ident'){
    const a=await user('ahmad'),b=await user('sara');await open(a);await a.click('#grGo');let g=await until(async()=>{const x=await me(a);return x.length?x:null});const id=g[0].id;
    await open(b);await b.click('[data-grm="join"]');await b.fill('#grCode',id);await b.click('#grJoinB');await until(async()=>(await me(b)).length);
    await open(a);await a.click('[data-grpk="3"]');await a.click('#grGo');g=await until(async()=>{const x=await me(a);return x.length===2?x:null});const cid=g[1].id;ADD.c=cid;await add(a,'500');await until(async()=>((await D(cid))||{}).c===500);    /* الدخول بجوجل بعد ما بدأ الورد وهو زائر */
    const uid=await signIn(a);T('الدخول بجوجل اشتغل مع القواعد الجديدة',!!uid);T('المزامنة كتبت بيانات الحساب',!!(await until(()=>srvDoc('users/'+uid+'/config/ui'))));
    await until(async()=>/المشاركون: ٢/.test(await card(a)));await a.waitForTimeout(1500);T('بعد الدخول بجوجل: العدّاد شغال، والمشاركون لسه ٢ (مفيش عدّ مرتين)',(await D(id)).m===2&&/المشاركون: ٢/.test(await card(a)),[(await D(id)).m,await card(a)]);
    await a.evaluate(i=>document.querySelector(`[data-grdone="${i}"]`).click(),id);await until(async()=>((await D(id))||{}).d===1,8000);T('«أتممتُ» بعد الدخول بجوجل بتوصل',(await D(id)).d===1,await D(id));
    await add(a,'100');await until(async()=>((await D(cid))||{}).c===600,8000);T('عدد بعد الدخول بجوجل بيوصل',(await D(cid)).c===600,await D(cid));
    T('معرّف حساب جوجل مش متخزّن في الورد',!(await srvDoc('grp/'+id+'/m/'+uid))&&!(await srvDoc('grp/'+cid+'/m/'+uid)));
    /* الخروج من جوجل */
    await go(a,'[data-syout]');await until(()=>a.evaluate(()=>!localStorage.syncUid),15000);await a.waitForTimeout(2200);await today(a);await until(async()=>/المشاركون: ٢/.test(await card(a)));
    await add(a,'٥٠');await until(async()=>((await D(cid))||{}).c===650);T('بعد الخروج من جوجل: العدد بيوصل والمشاركون زي ما هم',(await D(cid)).c===650&&(await D(id)).m===2&&(await D(cid)).m===1,[await D(cid),(await D(id)).m]);
    /* الهوية المجهولة ضاعت (بيانات التطبيق اتمسح جزء منها) */
    await a.evaluate(()=>new Promise((y,n)=>{const q=indexedDB.open('firebaseLocalStorageDb');q.onerror=n;q.onsuccess=()=>{const s=q.result.transaction('firebaseLocalStorage','readwrite').objectStore('firebaseLocalStorage'),k=s.getAllKeys();k.onsuccess=()=>{k.result.filter(x=>/:grp$/.test(x)).forEach(x=>s.delete(x));s.transaction.oncomplete=()=>y(k.result.length)}}}));
    await a.reload();await a.waitForTimeout(1500);await today(a);const back=await until(async()=>/المشاركون: ٣/.test(await card(a)),12000);await add(a,'50');await until(async()=>((await D(cid))||{}).c===700,8000);T('الهوية المجهولة ضاعت: بينضم لوحده والعدّاد والإرسال يكمّلوا',back===true&&(await D(cid)).c===700,[await card(a),await D(cid)]);
    /* نفس حساب جوجل من موبايل تاني: عضو لوحده */
    const d=await user('ahmad');await signIn(d);await open(d);await d.click('[data-grm="join"]');await d.fill('#grCode',id);await d.click('#grJoinB');await until(async()=>(await me(d)).length);T('موبايل تاني بنفس حساب جوجل: بيتحسب مشارك لوحده',(await D(id)).m===4&&(await D(id)).d===1,await D(id));
    T('مفيش أخطاء في الصفحة',!a.errs.length&&!b.errs.length&&!d.errs.length,[a.errs,b.errs,d.errs])}
  console.log(MODE,'ok',ok,'bad',bad);await br.close();srv.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(2)});
