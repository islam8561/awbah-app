// (٢٩ ديسمبر) الانتقال من ملف GitHub إلى المتجر: زرار المتجر ما يظهرش قبل ما السيرفر نفسه يأكّد إن كل السجلات وصلت، وبعد «الحذف والتثبيت» البيانات بترجع بنفس الحساب
const {chromium,sleep,ok,done,until,serve,phone,docs,note,NEW}=require('./h.js');
const VJ=(play,apk)=>`;Object.assign(window.__R,{'AwbahNative.appInfo':()=>Promise.resolve({code:193,installer:'',own:window.__own!==false}),'AwbahNative.openUpdate':a=>{(window.__op=window.__op||[]).push(a);return Promise.resolve({opened:true})},'Filesystem.writeFile':a=>Promise.resolve({uri:'file:///'+a.path}),'Share.share':()=>window.__no?Promise.reject(new Error('Share canceled')):Promise.resolve({})});const F=window.fetch;window.fetch=(u,o)=>/version\\.json/.test(String(u))?new Promise(r=>setTimeout(r,window.__lag||0)).then(()=>new Response(JSON.stringify({play:{latest:${play}},apk:{latest:${apk}}}))):F(u,o);`;
/* المدينة محفوظة، وإلا سؤال الموقع يسبق النافذة على جهاز بطيء (فشلت كده على GitHub ٢٩ ديسمبر)؛ LAG = تأخير رد version.json */
const PRY={prayer:{asked:1,gps:0,city:'القاهرة',cc:'eg',lat:30.0444,lng:31.2357}},LAG=+process.env.LAG||0;
(async()=>{const url=await serve(NEW),b=await chromium.launch(),who='sto'+Date.now(),I=`;window.__lag=${LAG}`+VJ(193,193);
 const win=x=>x.p.evaluate(()=>{const o=document.querySelector('#stoOv');return o.hidden?'':o.innerText.replace(/\s+/g,' ')}),has=(x,k)=>x.p.evaluate(k=>!!document.querySelector(`#stoOv [data-sto="${k}"]`),k),tap=(x,k)=>x.p.evaluate(k=>document.querySelector(`#stoOv [data-sto="${k}"]`).click(),k);
 const A=await phone(b,url,who,PRY,I);await A.ev(`(()=>{put('notes/n1',${note('درس محفوظ')},0);setV('fajr',1);LQ.list=[{id:'q1',t:5,book:'كتاب',page:3,text:'نص',kind:'اقتباس'}];lbQSave();flushNow()})()`);
 await until(()=>win(A),40000);await sleep(400);if(await has(A,'p')){await tap(A,'p');ok(!await A.p.evaluate(()=>window.__op),'النافذة اترسمت قبل السجلات: الضغطة ما فتحتش المتجر')}ok(/حساب جوجل/.test(await win(A))&&!await has(A,'p')&&await has(A,'f'),'النافذة ظهرت، ومن غير زرار المتجر قبل الحفظ',await win(A));
 await tap(A,'x');ok(!await win(A),'«لاحقًا»');await A.reopen();ok(!await win(A),'ومش بترجع في نفس اليوم');await A.p.evaluate(()=>{location.hash='#settings'});await until(()=>A.p.evaluate(()=>!document.querySelector('#stoCard').hidden),20000);await A.p.evaluate(()=>document.querySelector('#stoCard [data-sto="o"]').click());await sleep(200);ok(!!await win(A),'ومن الإعدادات بتفتح');
 /* قفل نافذة الحفظ = مفيش ملف = مفيش متجر */
 await A.p.evaluate(()=>{window.__no=1});await tap(A,'f');await sleep(500);ok(!await has(A,'p'),'إلغاء حفظ الملف: زرار المتجر ما ظهرش');await A.p.evaluate(()=>{window.__no=0});
 /* إلغاء الدخول */
 await A.p.evaluate(()=>{window.__cancel=1});await tap(A,'g');await sleep(2500);ok(!await has(A,'p')&&await has(A,'g')&&!await A.p.evaluate(()=>document.querySelector('#stoOv [data-sto="g"]').disabled),'إلغاء تسجيل الدخول: نقدر نحاول تاني',await win(A));await A.p.evaluate(()=>{window.__cancel=0});
 await tap(A,'g');await until(()=>A.p.evaluate(()=>!document.querySelector('#acOv').hidden),40000);ok(await A.p.evaluate(()=>{const b=document.querySelector('#acOv [data-ac="merge"]').getBoundingClientRect();return !!document.elementFromPoint(b.x+b.width/2,b.y+b.height/2).closest('#acOv')}),'سؤال الحساب فوق النافذة');
 await A.p.evaluate(()=>document.querySelector('#acOv [data-ac="merge"]').click());const u=await until(()=>A.uid(),40000);await A.p.waitForFunction(()=>window.__ev);
 ok(await until(async()=>/بياناتك محفوظة في حسابك/.test(await win(A)),30000)&&await has(A,'p'),'بعد الدخول النافذة رجعت لوحدها وأكّدت الحفظ وزرار المتجر ظهر',await win(A));
 ok(await A.p.evaluate(()=>{const n=document.querySelector('#stoBk'),b=document.querySelector('#stoOv [data-sto="p"]');return !!n&&/المنزَّلة تُحذف مع هذه النسخة/.test(n.textContent)&&n.getBoundingClientRect().height>0&&n.getBoundingClientRect().bottom<=b.getBoundingClientRect().top}),'تنبيه الكتب المتنزّلة ظاهر فوق زرار المتجر',await win(A));if(process.env.SHOT)await A.p.screenshot({path:process.env.SHOT+'/sto.png'});
 const d=await docs(u);ok(d.includes('notes/n1')&&d.includes('config/library'),'والسجلات على السيرفر فعلًا',d);
 await tap(A,'p');await sleep(300);const op=await A.p.evaluate(()=>window.__op);ok(op&&op.length===1&&op[0].play===true,'الزرار بيفتح المتجر',op);
 ok(await A.ev(`(()=>{stoNo();stoOpen();return STO.st==='chk'&&!$('#stoOv [data-sto="p"]')})()`),'كل فتحة بتتأكد من جديد');await until(()=>has(A,'p'),40000);
 /* هاتف بطيء: النافذة فتحت قبل ما الحساب يجهز. كانت بتقف على «جارٍ التأكد» للأبد */
 await A.ev(`(()=>{stoNo();STO.st='';const u=SY.user;SY.user=null;stoOpen();setTimeout(()=>{SY.user=u;renderSync()},300);return 1})()`);await sleep(100);ok(!await has(A,'p')&&await until(()=>has(A,'p'),40000),'الحساب جهز بعد ما النافذة فتحت: التأكد بيبدأ لوحده',await win(A));
 /* الهاتف داخل بحسابه، وسجل جديد اتكتب والنت مقطوع: ما نقولش محفوظ */
 await A.ev(`(stoNo(),STO.st='',window.stoLate0=1)`);await A.ev(`(()=>{const C=S.C,o=C.collection;C.__o=o;C.collection=c=>{const r=o(c);return{...r,get:()=>Promise.reject(new Error('offline')),onSnapshot:(...a)=>r.onSnapshot(...a)}};stoOpen()})()`);
 ok(await until(async()=>/تعذّر التأكد/.test(await win(A)),45000)&&!await has(A,'p'),'السيرفر ما ردّش: «تعذّر التأكد» ومن غير زرار المتجر',await win(A));
 await A.ev(`(()=>{S.C.collection=S.C.__o;put('notes/n2',${note('آخر لحظة')},0)})()`);await tap(A,'c');ok(await until(()=>has(A,'p'),45000)&&(await docs(u)).includes('notes/n2'),'إعادة المحاولة: آخر سجل وصل السيرفر قبل ما نقول محفوظ');
 /* سجل السيرفر بيرفضه */
 await A.ev(`(()=>{put('notes/big',${note('كبيرة',",note:'س'.repeat(700000)")},0);STO.st='';stoOpen()})()`);ok(await until(async()=>/تعذّر التأكد/.test(await win(A)),60000)&&!await has(A,'p'),'سجل مرفوض: ما نقولش محفوظ');
 await tap(A,'f');ok(await until(()=>has(A,'p'),8000)&&/استرجع الملف/.test(await win(A)),'والملف بديل: زرار المتجر بيظهر بخطوة استرجاع الملف',await win(A));
 /* النسخة الجديدة من المتجر: هاتف فاضي وبنفس الحساب */
 const B=await phone(b,url,who,PRY,`;window.__own=false;`+I);await sleep(3000);ok(!await win(B)&&await B.p.evaluate(()=>document.querySelector('#stoCard').hidden),'نسخة المتجر: من غير النافذة ولا البطاقة');
 await B.signIn();ok(await B.ev(`S.notes.some(n=>n.id==='n1')&&S.notes.some(n=>n.id==='n2')&&LQ.list.some(q=>q.id==='q1')`),'وبعد التثبيت والدخول: السجلات والاقتباسات رجعت');
 /* المتجر لسه عليه نسخة أقدم */
 const C=await phone(b,url,'x'+who,PRY,VJ(168,193));await sleep(4000);ok(!await win(C)&&await C.p.evaluate(()=>document.querySelector('#stoCard').hidden),'المتجر لسه أقدم: ما بتظهرش');
 /* هاتف من غير سجلات */
 const D=await phone(b,url,'y'+who,PRY,I);await until(()=>win(D),40000);console.log('من غير سجلات →',await win(D));
 /* اختار بيانات الحساب لوحدها: سجلات الهاتف القديمة مش في الحساب، فلازم يتقال له قبل ما يحذف التطبيق */
 const G=await phone(b,url,who,{...PRY,'daftari-db':{'notes/g1':{title:'على الهاتف بس',st:'todo',kind:'فيديو',t:'2026-12-01T00:00:00.000Z',_t:5}}},I);await until(()=>win(G),40000);await tap(G,'g');await until(()=>G.p.evaluate(()=>!document.querySelector('#acOv').hidden),40000);await G.p.evaluate(()=>document.querySelector('#acOv [data-ac="swap"]').click());await until(()=>G.uid(),40000);await G.p.waitForFunction(()=>window.__ev);await sleep(1500);
 if(!await until(()=>win(G),12000))await G.ev(`(stoOpen(),1)`);ok(await until(async()=>/محفوظة في حسابك/.test(await win(G)),30000)&&/سجلات من قبل تسجيل الدخول، وهي غير محفوظة/.test(await win(G)),'سجلات قديمة مش في الحساب: التحذير ظاهر',await win(G));
 /* سؤال الموقع فتح الأول: نافذة المتجر بتستنى لحد ما يتقفل */
 const E=await phone(b,url,'z'+who,{},`;window.__lag=5000`+I.replace(/;window.__lag=\d+/,'')),geo=()=>E.p.evaluate(()=>!document.querySelector('#geoOv').hidden);await until(geo,40000);await sleep(4000);ok(await geo()&&!await win(E),'سؤال الموقع مفتوح: نافذة المتجر مستنية');await E.p.evaluate(()=>document.querySelector('#geoLater').click());ok(!!await until(()=>win(E),20000),'وبتظهر بعده');
 ok(![A,B,C,D,G,E].some(x=>x.errs.length),'مفيش أخطاء',[A,B,C,D,G,E].map(x=>x.errs));await b.close();done()})()
