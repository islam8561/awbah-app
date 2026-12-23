/* نافذة المشاركة من المصحف ومن الأذكار */
const L=require('./lib.js'),{H}=L,{ok,sleep}=H;
(async()=>{const sv=await H.serve(process.env.WWW||H.NEW,0),b=await H.chromium.launch();
const x=await H.open(b,sv.url,{ls:H.base,w:390,h:800,R:{},init:`window.__sh=[];window.__SM='ok'`}),p=x.p;
await p.evaluate(()=>{window.__R=window.__R||{};window.__R['Share.share']=a=>{window.__sh.push(a);const m=window.__SM;return m==='ok'?Promise.resolve({}):Promise.reject(new Error(m==='x'?'Share canceled':'No app'))};window.__R['Filesystem.writeFile']=a=>{window.__wf=a;return Promise.resolve({uri:'file:///c/'+a.path})}});
const T=()=>p.evaluate(()=>{const t=document.querySelector('#toast');return t&&!t.hidden?t.textContent:''}),sh=()=>p.evaluate(()=>window.__sh.slice(-1)[0]),nsh=()=>p.evaluate(()=>window.__sh.length);
await p.evaluate(()=>{location.hash='#quran'});await p.waitForFunction(()=>window.__ev('!!M.data'),0,{timeout:9000}).catch(()=>{});await sleep(600);
const open=async(s,a)=>{await p.ev(`(()=>{shClose();shOpen(shAyah(QM.SL[${s}][0]+${a-1}))})()`);await sleep(100)};const settle=async()=>{await p.waitForFunction(()=>window.__ev('SHCV&&SHCV.k===shKey()'),0,{timeout:9000});await sleep(100)};
await open(2,255);await settle();ok(await p.isVisible('#shPv')&&await p.evaluate(()=>document.querySelector('#shPv').naturalWidth)===1080,'المعاينة ظهرت');
/* من/إلى */
const sel=()=>p.evaluate(()=>[document.querySelector('#shFrom').selectedOptions[0].textContent,[...document.querySelector('#shTo').options].map(o=>o.textContent).join(),document.querySelector('#shTo').selectedOptions[0].textContent]);
ok((await sel()).join('|')==='٢٥٥|٢٥٥,٢٥٦,٢٥٧,٢٥٨,٢٥٩,٢٦٠,٢٦١,٢٦٢,٢٦٣,٢٦٤|٢٥٥','من/إلى',await sel());
await p.selectOption('#shTo',{label:'٢٥٧'});await settle();ok(await p.ev(`SHC.cur.ref`)==='سورة البقرة: ٢٥٥–٢٥٧','إلى ٢٥٧',await p.ev('SHC.cur.ref'));
await p.selectOption('#shFrom',{label:'٢٨٥'});await settle();ok(await p.ev('SHC.cur.ref')==='سورة البقرة: ٢٨٥–٢٨٦'&&(await sel())[1]==='٢٨٥,٢٨٦','من ٢٨٥: وقف عند آخر السورة',[await p.ev('SHC.cur.ref'),await sel()]);
/* الشكل والمقاس والمفاتيح */
await p.click('[data-shth="green"]');await p.click('[data-shsz="sq"]');await settle();ok(await p.evaluate(()=>document.querySelector('#shPv').naturalHeight)===1080,'مربع');await p.click('[data-shsz="story"]');await settle();ok(await p.evaluate(()=>document.querySelector('#shPv').naturalHeight)===1920,'ستوري');await p.click('[data-shsz="auto"]');
await p.click('#shTafL');await settle();ok(await p.getAttribute('#shTafL','aria-checked')==='true','التفسير');await p.click('#shDedB');await sleep(100);ok(await p.isVisible('#shDed')&&!await p.isVisible('#shDedB'),'خانة الإهداء ظهرت');await p.fill('#shDed','إلى أمي');await sleep(450);await settle();
await p.click('#shBr');await settle();ok(await p.getAttribute('#shBr','aria-checked')==='false','اسم التطبيق اتقفل');await p.click('#shBr');await settle();
/* مشاركة صورة */
await p.click('#shGo');await sleep(700);let a=await sh();ok(a&&a.files&&/^file:.*awbah-\d+\.jpg$/.test(a.files[0])&&await p.evaluate(()=>window.__wf.directory==='CACHE'&&window.__wf.data.startsWith('/9j/'))&&!await p.isVisible('#shOv'),'صورة: اتبعتت والنافذة اتقفلت',a);
/* قفل نافذة الهاتف من غير مشاركة، وفشل */
await p.evaluate(()=>{window.__SM='x'});await open(1,1);await settle();await p.click('#shGo');await sleep(500);ok(await T()===''||!/تعذّر/.test(await T()),'المستخدم قفل المشاركة: مفيش رسالة خطأ',await T());await p.evaluate(()=>{window.__SM='bad'});await open(1,1);await settle();await p.click('#shGo');await sleep(500);ok(/تعذّرت المشاركة/.test(await T())&&await p.evaluate(()=>!document.querySelector('#shGo').disabled),'فشل: رسالة والزرار رجع',await T());await p.evaluate(()=>{window.__SM='ok'});
/* نص */
await open(112,1);await p.selectOption('#shTo',{label:'٤'});await p.click('[data-shk="txt"]');await sleep(100);const tx=await p.innerText('#shTx');ok(/^﴿قُل. هُوَ/.test(tx)&&/\[سورة الإخلاص: ١–٤\]/.test(tx)&&/التفسير الميسر/.test(tx)&&/أوبة رفيق المسلم$/.test(tx.trim())&&!await p.isVisible('#shPvW')&&!await p.isVisible('#shWarn'),'نص',tx.slice(0,200));await p.click('#shGo');await sleep(200);a=await sh();ok(a.text&&a.text.trim()===tx.trim(),'نص: اللي اتبعت هو اللي ظاهر',a);
await p.ev(`(()=>{UI.num='lat';saveUI()})()`);await open(112,1);await sleep(150);ok(/\[سورة الإخلاص: 1\]/.test(await p.innerText('#shTx')),'أرقام إنجليزي: في النص كمان',(await p.innerText('#shTx')).slice(0,120));await p.ev(`(()=>{UI.num='ar';saveUI()})()`);
await p.click('[data-shk="img"]');await settle();
/* آيات طويلة: التنبيه */
await open(4,11);await p.selectOption('#shTo',{label:'٢٠'});await settle();ok(/زاد طولها ليظهر كاملًا/.test(await p.innerText('#shWarn')),'آيات طويلة: التنبيه الصح',await p.innerText('#shWarn'));
await p.keyboard.press('Escape');await p.evaluate(()=>document.querySelector('#shX').click());
/* من الأذكار */
await p.evaluate(()=>{location.hash='#adhkar'});await sleep(500);const zb=await p.$('[data-zsh]');await zb.click();await settle();ok(!await p.isVisible('#shRange')&&!await p.isVisible('#shTafL'),'ذكر: من غير «من/إلى» ولا «التفسير»');await p.click('#shGo');await sleep(600);a=await sh();ok(a.files&&a.files.length===1,'ذكر كصورة');
/* بعد قفل وفتح التطبيق */
const ls=await p.evaluate(()=>localStorage.getItem('share'));ok(/"th":"green"/.test(ls)&&/"ded":"إلى أمي"/.test(ls)&&/"taf":1/.test(ls),'الاختيارات محفوظة',ls);
ok(!x.errs.length,'من غير أخطاء في الكود',x.errs);await b.close();sv.close();await H.done()})();
