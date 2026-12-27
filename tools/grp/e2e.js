/* التطبيق نفسه على محاكي Firebase: زائر يبدأ وردًا، والتاني ينضم، والدخول بجوجل والخروج منه.
   main = القواعد الحالية، anonoff = «Anonymous» مقفول. التشغيل: bash tools/grp/run.sh */
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const MODE=process.argv[2],FS=+process.argv[3],AU=+process.argv[4],ROOT=process.env.WWW;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
  r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});
  /* __ev = نداء دوال التطبيق من التجربة (زي tools/upgrade/h.js) */
  if(p==='/index.html'){const h=fs.readFileSync(f,'utf8'),i=h.lastIndexOf('}\n</script>');r.end(h.slice(0,i)+'\nwindow.__ev=s=>eval(s);\n'+h.slice(i));return}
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
    await c.addInitScript(n=>{if(!localStorage.tst){localStorage.tst=n;localStorage.onb1='1';localStorage.wnSeen='9999';localStorage.rm1='1';localStorage.dySeen=new Date().toLocaleDateString('en-CA');localStorage.prayer=JSON.stringify({city:'المدينة المنورة',cc:'SA',lat:24.4686,lng:39.6142,asked:1})}},nm);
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
  /* (مراجعة ٢٢ ديسمبر ٢٠٢٦، M09) ورد اتخفى أو خلص أو الميزة اتقفلت: متابعته الحيّة لازم تقف، حتى لو طلبها لسه في السكة */
  else if(MODE==='watch'){const a=await user('ahmad'),ev=s=>a.evaluate(s=>window.__ev(s),s),live=()=>a.evaluate(()=>window.__live),st=async n=>{await until(async()=>await live()===n,5000);await zz(500);return live()};
    const ids=[await ev(`grCreate('واحد','count',100,'')`),await ev(`grCreate('اتنين','count',100,'')`)];
    await ev(`(()=>{window.__live=0;const P=Object.getPrototypeOf(firebase.apps.find(x=>x.name==='grp').firestore().doc('grp/x')),o=P.onSnapshot;P.onSnapshot=function(...a){const f=o.apply(this,a);let on=1;window.__live++;return()=>{if(on){on=0;window.__live--}f()}};
      window.__re=()=>{Object.values(GR.subs).forEach(f=>{if(typeof f==='function')f()});GR.subs={};renderGr()};window.__w=wjFs;window.__m=grMem;__re()})()`);
    T('وردين ظاهرين = متابعتين',await st(2)===2,await live());await today(a);await a.evaluate(()=>document.querySelector('[data-grx]').click());T('واحد اتخفى: متابعته وقفت',await st(1)===1,await live());
    await ev(`(()=>{UI.gr=0;saveUI();renderGr()})()`);T('الميزة اتقفلت: مفيش متابعة',await st(0)===0,await live());await ev(`(()=>{UI.gr=1;saveUI();renderGr()})()`);T('واتفتحت: رجعت',await st(1)===1,await live());
    await ev(`(()=>{S.cur=addD(today(),-1);renderToday(true)})()`);T('واقف على يوم تاني: الكارت مخفي والمتابعة زي ما هي',await st(1)===1&&await a.evaluate(()=>document.querySelector('#grCard').hidden));await ev(`(()=>{S.cur=today();renderToday(true)})()`);T('ورجع لليوم: متابعة واحدة مش اتنين',await st(1)===1,await live());
    await ev(`(()=>{GR.me.forEach(g=>{g.end=addD(today(),-1)});renderGr()})()`);T('الورد خلص: مفيش متابعة',await st(0)===0,await live());await ev(`(()=>{GR.me.forEach(g=>{g.end='';g.hid=0})})()`);
    /* الطلب لسه في السكة والورد اتخفى */
    for(const[n,s]of[['الاتصال',`wjFs=async()=>{await new Promise(r=>setTimeout(r,900));return window.__w()}`],['العضوية',`(()=>{wjFs=window.__w;grMem=async(c,r)=>{await new Promise(z=>setTimeout(z,900));return window.__m(c,r)};GR.me.forEach(g=>{g.u=''})})()`]]){
      await ev(s);await ev(`(()=>{GR.me.forEach(g=>{g.hid=0});__re()})()`);await zz(250);await ev(`(()=>{GR.me.forEach(g=>{g.hid=1});renderGr()})()`);await zz(2200);T('اتخفى و'+n+' لسه ما ردّش: مفيش متابعة بتبدأ بعدها',await live()===0&&await ev(`Object.keys(GR.subs).length`)===0,[await live(),await ev(`Object.keys(GR.subs).length`)]);
      await ev(`(()=>{GR.me.forEach(g=>{g.hid=0});renderGr()})()`);await zz(200);await ev(`(()=>{GR.me.forEach(g=>{g.hid=1});renderGr();GR.me.forEach(g=>{g.hid=0});renderGr()})()`);T('واتخفى ورجع بسرعة: متابعة واحدة لكل ورد',await st(2)===2,await live())}
    T('والكارت فيه الوردين',/واحد/.test(await card(a))&&/اتنين/.test(await card(a)),await card(a));T('مفيش أخطاء في الصفحة',!a.errs.length,a.errs)}
  else if(MODE==='typing'){const a=await user('ahmad');await open(a);await a.click('[data-grpk="3"]');await a.click('#grGo');const g=await until(async()=>{const x=await me(a);return x.length?x:null}),id=g[0].id;
    const b=await user('sara');await open(b);await b.click('[data-grm="join"]');await b.fill('#grCode',id);await b.click('#grJoinB');await until(async()=>(await me(b)).length);await until(async()=>/المشاركون: ٢/.test(await card(a)));await a.waitForTimeout(500);
    const I=`form[data-grid="${id}"] input`;await a.click(I);await a.keyboard.type('12');await b.evaluate(()=>{const f=document.querySelector('.grcf');f.elements.x.value='5';f.querySelector('button').click()});
    await until(async()=>((await srvDoc('grp/'+id))||{}).c===5);await a.waitForTimeout(1500);const v=await a.inputValue(I),fo=await a.evaluate(s=>document.activeElement===document.querySelector(s),I);T('بكتب عدد وغيري أضاف: اللي كتبته فضل، ولسه في الخانة',v==='12'&&fo,{v,fo});
    if(v==='12'){await a.keyboard.type('3');await a.keyboard.press('Enter');await until(async()=>((await srvDoc('grp/'+id))||{}).c===128);await until(async()=>/المجموع: ١٢٨/.test(await card(a)));const c=await card(a);T('كمّلت الكتابة وضغطت Enter: ١٢٣ وصلت والكارت اتحدّث',(await srvDoc('grp/'+id)).c===128&&/المجموع: ١٢٨/.test(c)&&await a.inputValue(I)==='',c)}
    /* النت يقطع ويرجع: العدّاد يكمّل */
    const c0=(await srvDoc('grp/'+id)).c;await a.context().setOffline(true);await a.waitForTimeout(700);await a.context().setOffline(false);await a.waitForTimeout(3600);await b.evaluate(()=>{const f=document.querySelector('.grcf');f.elements.x.value='7';f.querySelector('button').click()});
    const nw=await until(async()=>(await srvDoc('grp/'+id)).c===c0+7&&(await a.evaluate(()=>((document.querySelector('.grc').textContent.match(/المجموع: ([٠-٩٬]+)/)||[])[1]||'').replace(/٬/g,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))))===String(c0+7));T('النت قطع ورجع: العدّاد بيكمّل لوحده',nw===true,await card(a));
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
  else if(MODE==='lost'){
    /* التأكيد ضاع: الدفعة اتكتبت على السيرفر والتطبيق اتقفل قبل ما يسجّل ده على الهاتف (كتابة grpMe بتقف بعد أول حفظ) */
    const a=await user('ahmad'),b=await user('sara');await open(a);await a.click('[data-grpk="3"]');await a.click('#grGo');const id=(await until(async()=>{const x=await me(a);return x.length?x:null}))[0].id;ADD.c=id;
    await open(b);await b.click('[data-grm="join"]');await b.fill('#grCode',id);await b.click('#grJoinB');await until(async()=>(await me(b)).length);
    const c=async()=>((await D(id))||{}).c,mine=async p=>{const g=(await me(p))[0];return(await srvDoc('grp/'+id+'/m/'+g.u)).c};
    const lose=async(p,x,n)=>{await p.evaluate(()=>{const o=Storage.prototype.setItem;let k=0;Storage.prototype.setItem=function(a,v){if(a==='grpMe'&&k++)return;return o.call(this,a,v)}});const c0=await c();
      await p.evaluate(([i,x])=>{const f=document.querySelector(`form[data-grid="${i}"]`);f.elements.x.value=x;f.querySelector('button').click()},[id,x]);await until(async()=>await c()===c0+n,12000);await p.reload();await p.waitForTimeout(1500);await today(p)};
    const settle=async p=>{await until(async()=>{const g=(await me(p))[0];return g.sc===g.c},9000);await p.waitForTimeout(700)};
    await add(a,'100');await until(async()=>await c()===100);T('١٠٠ والتأكيد وصل ← ١٠٠',await c()===100,await c());
    await lose(a,'100',100);await settle(a);T('١٠٠ والتأكيد ضاع ← المجموع ٢٠٠ مش ٣٠٠',await c()===200&&await mine(a)===200,[await c(),await mine(a)]);
    let B=await c();await lose(a,'100',100);await add(a,'30');await settle(a);T('١٠٠ ضاع تأكيدها وبعدها ٣٠ ← +١٣٠ بالظبط',await c()-B===130,await c()-B);
    B=await c();await lose(a,'12500',12500);await settle(a);T('١٢٥٠٠ على دفعتين وضاع تأكيدهم ← +١٢٥٠٠ بالظبط',await c()-B===12500,await c()-B);
    B=await c();await Promise.all([add(a,'40'),add(b,'70'),add(a,'5')]);await until(async()=>await c()-B>=115);await a.waitForTimeout(1200);T('عضوين بيضيفوا في نفس اللحظة ← الاتنين اتحسبوا مرة',await c()-B===115,await c()-B);
    /* النت مقطوع: العدد بيستنى، وبيوصل مرة واحدة لما يرجع */
    B=await c();await a.context().setOffline(true);await add(a,'25');await a.waitForTimeout(500);const w=await c()-B;await a.context().setOffline(false);await until(async()=>await c()-B===25,12000);await a.waitForTimeout(3500);T('من غير نت: استنى، ولما رجع وصل مرة واحدة',w===0&&await c()-B===25,[w,await c()-B]);
    /* الهوية المجهولة ضاعت وفيه عدد معلّق: المعلّق بس اللي يتبعت */
    B=await c();await a.context().setOffline(true);await add(a,'15');await a.evaluate(()=>new Promise((y,n)=>{const q=indexedDB.open('firebaseLocalStorageDb');q.onerror=n;q.onsuccess=()=>{const s=q.result.transaction('firebaseLocalStorage','readwrite').objectStore('firebaseLocalStorage'),k=s.getAllKeys();k.onsuccess=()=>{k.result.filter(x=>/:grp$/.test(x)).forEach(x=>s.delete(x));s.transaction.oncomplete=()=>y()}}}));await a.context().setOffline(false);await a.reload();await a.waitForTimeout(1500);await today(a);await until(async()=>await c()-B===15,12000);await a.waitForTimeout(1500);
    T('هوية جديدة وعدد معلّق: المعلّق بس اتبعت',await c()-B===15,await c()-B);await add(a,'10');await until(async()=>await c()-B===25);T('والإضافة اللي بعدها كاملة',await c()-B===25,await c()-B);
    /* الدعاء: التأكيد ضاع ← ما يتعدّش مرتين وما يفضلش معلّق */
    await b.evaluate(()=>document.querySelector('[data-grtq]').click());await until(async()=>(await D(id)).enc===1);await until(async()=>(await me(b))[0].ts===1);await b.evaluate(()=>{const x=JSON.parse(localStorage.grpMe);delete x[0].ts;localStorage.grpMe=JSON.stringify(x)});await b.reload();const q=await until(async()=>(await me(b))[0].ts===1,9000);T('الدعاء وتأكيده ضاع: اتقفل من غير عدّ تاني',q===true&&(await D(id)).enc===1,[q,(await D(id)).enc]);
    /* الميزة مقفولة من الإعدادات: ولا اتصال */
    await today(b);const m0=await mine(b);await go(b,'[data-srow="gr"]');await b.waitForSelector('#ssOv:not([hidden])',{state:'attached'});await b.evaluate(()=>{document.querySelector('[data-sso="0"]').click();document.querySelector('#ssOk').click()});await b.waitForTimeout(1500);await b.evaluate(()=>{const x=JSON.parse(localStorage.grpMe);x[0].c+=9;localStorage.grpMe=JSON.stringify(x)});let net=0;b.on('request',r=>{if(new URL(r.url()).port===String(FS)||new URL(r.url()).port===String(AU))net++});await b.reload();await b.waitForTimeout(8000);T('«ورد مشترك» مقفول: مفيش إرسال ولا اتصال',await mine(b)===m0&&net===0,[await mine(b),m0,net]);
    T('مفيش أخطاء في الصفحة',!a.errs.length&&!b.errs.length,[a.errs,b.errs])}
  else if(MODE==='wipe'){
    const a=await user('ahmad'),b=await user('sara'),uid=p=>p.evaluate(()=>JSON.parse(localStorage.grpMe)[0].u),usr=async u=>(await(await fetch(`http://127.0.0.1:${AU}/identitytoolkit.googleapis.com/v1/projects/demo-awbah/accounts:query`,{method:'POST',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:'{}'})).json()).userInfo.some(x=>x.localId===u);
    await open(a);await a.click('[data-grpk="6"]');T('اسم بإيده: الشروط ظاهرة قبل البدء',/شروط الاستخدام/.test(await a.evaluate(()=>document.querySelector('#grBody').innerText)));
    await a.fill('#grT','ختمة الأسرة');await a.selectOption('#grK','count');await a.fill('#grN','1000').catch(()=>{});if(!await a.$('#grN')){await a.click('[data-grpk="6"]');await a.fill('#grN','1000')}await a.click('#grGo');const g=await until(async()=>{const x=await me(a);return x.length?x:null}),id=g[0].id;ADD.c=id;
    await open(b);await b.click('[data-grm="join"]');await b.fill('#grCode',id);await b.click('#grJoinB');await until(async()=>(await me(b)).length);
    T('الإبلاغ عند اللي انضم بس، مش عند صاحب الورد',await b.evaluate(()=>!!document.querySelector('[data-grrep]'))&&await a.evaluate(()=>!document.querySelector('[data-grrep]')));
    await add(b,'70');await b.evaluate(()=>document.querySelector('[data-grtq]').click());await until(async()=>(await D(id)).enc===1&&(await D(id)).c===70);const u=await uid(b);T('قبل الحذف: السجل والهوية موجودين',!!(await srvDoc(`grp/${id}/m/${u}`))&&!!(await srvDoc(`grp/${id}/tq/${u}`))&&await usr(u));
    await b.evaluate(()=>{location.hash='#settings'});await b.waitForTimeout(700);await b.evaluate(()=>document.querySelector('[data-grwipe]').click());await b.waitForTimeout(300);T('ضغطة واحدة ما بتحذفش',(await me(b)).length===1);
    await b.context().setOffline(true);await b.evaluate(()=>document.querySelector('[data-grwipe]').click());await b.waitForTimeout(15000);T('من غير نت: ما اتمسحش حاجة والزرار رجع شغال',(await me(b)).length===1&&await b.evaluate(()=>!document.querySelector('[data-grwipe]').disabled),await err(b));await b.context().setOffline(false);await b.waitForTimeout(1500);await b.evaluate(()=>document.querySelector('[data-grwipe]').click());await b.waitForTimeout(300);await b.evaluate(()=>document.querySelector('[data-grwipe]').click());await until(async()=>!(await me(b)).length,12000);
    T('الحذف: السجل والدعاء والهوية المجهولة اتشالوا',!(await srvDoc(`grp/${id}/m/${u}`))&&!(await srvDoc(`grp/${id}/tq/${u}`))&&!(await usr(u))&&!(await me(b)).length);T('المجموع فضل زي ما هو',(await D(id)).c===70&&(await D(id)).m===2,await D(id));
    T('زرار الحذف اختفى والكارت كمان',await b.evaluate(()=>!document.querySelector('[data-grwipe]')&&document.querySelector('#grCard').hidden));T('صاحب الورد ما اتأثرش',(await me(a)).length===1);
    await today(b);await open(b);await b.click('[data-grm="join"]');await b.fill('#grCode',id);await b.click('#grJoinB');await until(async()=>(await me(b)).length);await add(b,'5');await until(async()=>(await D(id)).c===75);T('يقدر ينضم من جديد بهوية جديدة',(await D(id)).c===75&&await uid(b)!==u,await err(b));
    T('مفيش أخطاء في الصفحة',!a.errs.length&&!b.errs.length,[a.errs,b.errs])}
  else if(MODE==='many'){
    /* عضويات كتير، وحذف الهوية بيفشل بعد ما السجلات اتمسحت (النت قطع في النص) */
    const b=await user('sara'),ev=(p,s)=>p.evaluate(x=>window.__ev(x),s),N=35,ids=[...Array(N)].map((_,i)=>'MANY'+'ABCDEFGHJK'[i/10|0]+'ABCDEFGHJK'[i%10]+'2345'),V=v=>typeof v==='number'?{integerValue:v}:{stringValue:v};
    const mk=id=>fetch(REST+'grp/'+id,{method:'PATCH',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify({fields:{t:V('سورة الكهف'),k:V('done'),n:V(0),end:V(''),at:{timestampValue:new Date().toISOString()},m:V(1),d:V(0),c:V(0),amt:V(0),enc:V(0)}})});
    const has=async u=>(await(await fetch(`http://127.0.0.1:${AU}/identitytoolkit.googleapis.com/v1/projects/demo-awbah/accounts:query`,{method:'POST',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:'{}'})).json()).userInfo.some(x=>x.localId===u);
    const left=async(L,u)=>(await Promise.all(L.map(i=>srvDoc(`grp/${i}/m/${u}`)))).filter(Boolean).length,press=async p=>{await p.evaluate(()=>{location.hash='#settings'});await p.waitForTimeout(500);await p.evaluate(()=>document.querySelector('[data-grwipe]').click());await p.waitForTimeout(300);await p.evaluate(()=>{const x=document.querySelector('[data-grwipe]');x&&x.click()})};
    const flag=p=>p.evaluate(()=>localStorage.getItem('grpDel')),deny=p=>p.context().route(/accounts:delete/,r=>r.abort()),allow=p=>p.context().unroute(/accounts:delete/);
    await Promise.all(ids.map(mk));for(const i of ids)await ev(b,`grJoin('${i}')`);await ev(b,`GR.me.slice(0,3).forEach(g=>{g.hid=1});grSave();renderGr()`);await b.waitForTimeout(500);const u=(await me(b))[0].u;
    T(N+' عضوية: الفهرس كامل، والمعروض ١٠ بس',(await me(b)).length===N&&await b.evaluate(()=>document.querySelectorAll('#grCard .grg').length)===10&&await left(ids,u)===N,[(await me(b)).length]);
    await deny(b);await press(b);await until(async()=>!(await me(b)).length,12000);await b.waitForTimeout(800);const tx=await b.evaluate(()=>[(document.querySelector('#toast')||{}).textContent,document.querySelector('#syncCard').innerText]);
    T('كل السجلات اتمسحت، حتى المخفي',await left(ids,u)===0&&!(await me(b)).length,await left(ids,u));T('الهوية لسه: الرسالة بتقول الحقيقة، وما قالتش «حُذفت مشاركتك»',await has(u)&&await flag(b)==='1'&&/يُستكمل/.test(tx[0])&&/يُستكمل/.test(tx[1])&&!/^حُذفت مشاركتك/.test(tx[0]),tx);
    await b.reload();await b.waitForTimeout(7500);T('فتحة تانية والنت لسه بيقطع: الطلب محفوظ',await flag(b)==='1'&&await has(u));
    await allow(b);await b.evaluate(()=>dispatchEvent(new Event('online')));await until(async()=>!(await flag(b)),12000);T('النت رجع: الهوية اتحذفت لوحدها والطلب خلص',!(await has(u))&&!(await flag(b))&&await b.evaluate(()=>!document.querySelector('[data-grwipe]')));
    /* حذف ما كملش وبعده انضمام جديد */
    const c=await user('omar');await ev(c,`grJoin('${ids[0]}')`);const u1=(await me(c))[0].u;await deny(c);await press(c);await until(()=>flag(c),12000);await until(async()=>!(await me(c)).length);await allow(c);await ev(c,`grJoin('${ids[1]}')`);const m=await me(c);
    T('انضمام بعد حذف ما كملش: القديمة اتحذفت الأول والجديد بهوية جديدة',m.length===1&&m[0].u!==u1&&!(await has(u1))&&!(await flag(c))&&await left([ids[1]],m[0].u)===1,m);
    await deny(c);await press(c);await until(()=>flag(c),12000);await until(async()=>!(await me(c)).length);await ev(c,`grJoin('${ids[2]}')`);const m2=await me(c);await allow(c);T('ولو لسه مش راضي يتحذف: الانضمام بيكمّل وطلب الحذف بيتلغي',m2.length===1&&m2[0].u===m[0].u&&!(await flag(c)),m2);
    await c.reload();await c.waitForTimeout(7000);T('فتحة بعدها: العضوية الجديدة سليمة وما اتحذفتش',(await me(c)).length===1&&await has(m2[0].u)&&await left([ids[2]],m2[0].u)===1);
    T('مفيش أخطاء في الصفحة',!b.errs.length&&!c.errs.length,[b.errs,c.errs])}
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
