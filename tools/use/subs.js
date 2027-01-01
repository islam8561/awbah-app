/* الاشتراكات وكلمات المرور */
const L=require('./lib.js'),{H}=L,{ok,sleep}=H;
(async()=>{const sv=await H.serve(process.env.WWW||H.NEW,0),b=await H.chromium.launch();
const x=await H.open(b,sv.url,{ls:H.base,w:390,h:800,native:false,init:`Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{window.__clip=t;return Promise.resolve()}},configurable:true})`}),p=x.p;
const td=await p.ev('today()'),ad=n=>p.ev(`addD(today(),${n})`);
await p.evaluate(()=>{location.hash='#subs'});await sleep(400);const F=(n,v)=>p.fill(`#sf [name="${n}"]`,v),txt=s=>p.innerText(s),opn=async()=>{await p.evaluate(()=>{document.querySelector('#subForm').open=true});await sleep(50)};
/* إضافة بكلمة مرور قبل تفعيل الخزنة: رسالة، والبيانات ما بتضيعش */
await opn();await F('name','نتفلكس');await F('price','150');await F('user','a@b.c');await F('pw','secret1');await p.click('#sfBtn');await sleep(200);ok(/فعّل كلمة المرور الرئيسية أولًا/.test(await txt('#sfMsg'))&&await p.inputValue('#sf [name="name"]')==='نتفلكس','كلمة مرور قبل التفعيل: رسالة والبيانات مكانها',await txt('#sfMsg'));
/* تفعيل: مش متطابقتين */
await p.evaluate(()=>{document.querySelector('#vault details').open=true});await p.fill('#vSet [name="a"]','master1');await p.fill('#vSet [name="b"]','master2');await p.click('#vSet .btn');await sleep(400);const vm=await p.evaluate(()=>{const e=[...document.querySelectorAll('#vault p')].find(e=>/غير متطابقتين/.test(e.textContent));return{has:!!e,vis:!!(e&&e.getClientRects().length&&e.closest('details').open),form:!!(document.querySelector('#vSet')||{getClientRects:()=>[]}).getClientRects().length}});ok(vm.has&&vm.vis&&vm.form,'كلمتين مختلفتين: رسالة باينة والخانات مفتوحة',vm);
await p.evaluate(()=>{const d=document.querySelector('#vault details');if(d)d.open=true});await p.fill('#vSet [name="a"]','master1');await p.fill('#vSet [name="b"]','master1');await p.click('#vSet .btn');await p.waitForFunction(()=>window.__ev('!!V.key'));await sleep(100);ok(/مفتوحة الآن/.test(await txt('#vault')),'تفعيل',await txt('#vault'));
await p.click('#sfBtn');await p.waitForFunction(()=>window.__ev('S.subs.length')===1);await sleep(100);const s0=await p.ev('S.subs[0]');ok(s0.pw&&s0.pw.ct&&!JSON.stringify(s0).includes('secret1'),'اتحفظت مشفّرة',s0);
/* إظهار ونسخ وإخفاء */
await p.click(`[data-reveal="${s0.id}"]`);await sleep(200);ok(await txt('.pwv')==='secret1','إظهار');await p.click(`[data-cp="${s0.id}"]`);await sleep(80);ok(await p.evaluate(()=>window.__clip)==='secret1','نسخ');await p.click(`[data-hidepw="${s0.id}"]`);await sleep(80);ok(!await p.$('.pwv'),'إخفاء');
/* قفل وفتح */
await p.click('[data-vlock]');await sleep(100);await p.click(`[data-reveal="${s0.id}"]`);await sleep(100);ok(/افتح كلمات المرور أولًا/.test(await txt('#vault')),'إظهار وهي مقفلة: رسالة');await p.fill('#vOpen [name="a"]','غلط');await p.click('#vOpen .btn');await sleep(500);ok(/غير صحيحة/.test(await txt('#vault')),'كلمة رئيسية غلط');await p.fill('#vOpen [name="a"]','master1');await p.click('#vOpen .btn');await p.waitForFunction(()=>window.__ev('!!V.key'));await sleep(80);
/* تعديل من غير كتابة كلمة مرور: القديمة تفضل */
await p.click(`[data-edit="${s0.id}"]`);await sleep(100);ok(await p.inputValue('#sf [name="price"]')==='١٥٠'&&/ليبقى كما هو/.test(await p.getAttribute('#sf [name="pw"]','placeholder')),'تعديل: البيانات فيه');await F('name','نتفلكس العائلي');await p.click('#sfBtn');await sleep(150);const s1=await p.ev('S.subs[0]');ok(s1.name==='نتفلكس العائلي'&&s1.pw&&s1.pw.ct===s0.pw.ct,'كلمة المرور القديمة لسه محفوظة');
await p.click(`[data-rmpw="${s0.id}"]`).catch(()=>{});await sleep(80);await p.click(`[data-rmpw="${s0.id}"]`).catch(()=>{});await sleep(100);console.log('مسح كلمة المرور:',await p.ev('!S.subs[0].pw'));
/* أنواع: منتهي، ينتهي اليوم، قارب، ساري، دائم، نهاية قبل البداية */
const add=async(n,o)=>{await opn();await F('name',n);if(o.dur!=null)await p.selectOption('#sf [name="dur"]',String(o.dur));if(o.start)await F('start',o.start);if(o.end)await F('end',o.end);if(o.price)await F('price',o.price);if(o.cur)await p.selectOption('#sf [name="cur"]',o.cur);await p.click('#sfBtn');await sleep(120)};
await add('منتهي',{dur:0,start:await ad(-40),end:await ad(-2),price:'10',cur:'دولار'});await add('اليوم',{dur:0,start:await ad(-30),end:td,price:'3',cur:'جنيه'});await add('قارب',{dur:0,start:await ad(-30),end:await ad(2),price:'11'});await add('دائم',{dur:-1,price:'2'});
await opn();await F('name','غلط');await p.selectOption('#sf [name="dur"]','0');await F('start',td);await F('end',await ad(-1));await p.click('#sfBtn');await sleep(100);ok(await p.ev('S.subs.length')===5,'النهاية قبل البداية: ما اتحفظش',await p.ev('S.subs.map(s=>s.name)'));await p.click('#sfCancel');await sleep(80);
const cards=await p.evaluate(()=>[...document.querySelectorAll('#subList .sb')].map(e=>e.innerText.replace(/\s+/g,' ').slice(0,90)));console.log(cards);ok(/يومان من انتهائه/.test(cards.join())&&/ينتهي اليوم/.test(cards.join())&&/يومان متبقيان/.test(cards.join())&&/دائم/.test(cards.join()),'الكروت');
console.log(await txt('#subStats'),'|',await txt('#alert'));
/* تنبيه الاشتراكات: المحاسبة و«اشتراكاتي» بس، والمنتهي بيسكت بعد أسبوع (٢ يناير ٢٠٢٧، قرار إسلام) */
{const go=async v=>{await p.evaluate(v=>{location.hash='#'+v},v);await sleep(200);return p.evaluate(()=>{const e=document.querySelector('#alert');return e.getClientRects().length?e.innerText:''})},bad=[];
 for(const v of['adhkar','alarms','quran','library','listen','sebha','qibla','tadhkirat','hifz','ramadan','shukr','settings','harvest'])if(await go(v))bad.push(v);ok(!bad.length,'التنبيه مش ظاهر في باقي الشاشات',bad);
 const a=await go('today');ok(/منتهي/.test(a)&&/قارب/.test(a)&&/افتح اشتراكاتي/.test(a),'ظاهر في المحاسبة ومعاه زرار الفتح',a);await p.click('#alert a');await sleep(200);const b=await p.evaluate(()=>[location.hash,document.querySelector('#alert').innerText]);ok(b[0]==='#subs'&&/منتهي/.test(b[1])&&!/افتح/.test(b[1]),'الزرار بيفتح «اشتراكاتي»، والتنبيه فيها من غير زرار',b);
 const set=n=>p.ev(`(S.subs.find(s=>s.name==='منتهي').end=addD(today(),${n}),1)`);await set(-7);const c=await go('today');await go('adhkar');await set(-8);const d=await go('today');ok(/منتهي/.test(c)&&d&&!/منتهي/.test(d),'منتهي من ٧ أيام: ظاهر، ومن ٨: لأ والباقي ظاهر',[c,d]);
 await go('subs');ok(/منتهي/.test(await txt('#subList')),'وكارته لسه في «اشتراكاتي»');await set(-2);await p.ev('(renderSubs(),1)')}
await p.click('#subCost');await sleep(150);const cost=(await txt('#scBody')).replace(/\s+/g,' ');console.log(cost);ok(/جنيه/.test(cost)&&/دولار/.test(cost)&&/لا تدخل في المجموع/.test(cost),'التكلفة');await p.click('#scX');
/* تجديد: المنتهي من النهارده، والساري من آخره */
const nf=await p.ev(`S.subs.find(s=>s.name==='نتفلكس العائلي')`);await p.click(`[data-renew="${nf.id}"]`);await sleep(120);const n2=await p.ev(`S.subs.find(s=>s.id==='${nf.id}')`);ok(n2.start===nf.end&&n2.end===await p.ev(`addM('${nf.end}',1)`),'تجديد الساري: من آخره',[nf.end,n2.start,n2.end]);
/* نسيت الكلمة الرئيسية: البداية من جديد */
await p.click('[data-vlock]').catch(()=>{});await sleep(80);await p.evaluate(()=>{document.querySelector('#vault details').open=true});await p.click('[data-vreset]');await sleep(80);await p.click('[data-vreset]');await sleep(200);ok(await p.ev('!V.cfg&&S.subs.length===5'),'البداية من جديد: الاشتراكات زي ما هي');
await p.click(`[data-dels="${nf.id}"]`);await sleep(80);await p.click(`[data-dels="${nf.id}"]`);await sleep(120);ok(await p.ev('S.subs.length')===4,'حذف');
ok(!x.errs.length,'من غير أخطاء في الكود',x.errs);await b.close();sv.close();await H.done()})();
