/* الحذف والتسمية والعلامات والفهرس والبحث والإضافة */
const L=require('./lib.js'),{H}=L,{ok,sleep}=H;
(async()=>{const sv=await H.serve(H.NEW,0),b=await H.chromium.launch();const pdf=await L.mkpdf(b,6);
const ctx=await L.ctx(b,390,800,{acceptDownloads:true}),x=await H.open(b,sv.url,{ls:H.base,ctx,native:false}),p=x.p;const dl=[];p.on('dialog',d=>{dl.push(d.message());d.accept()});
await p.evaluate(v=>{window.__pdf=v},pdf);const buf=Buffer.from(pdf,'base64');
const toast=()=>p.evaluate(()=>{const t=document.querySelector('#toast');return t&&!t.hidden?t.textContent:''}),msg=()=>p.evaluate(()=>document.querySelector('#libMsg').textContent),books=()=>p.ev(`LB.books.map(b=>[b.id,b.name,b.page,b.bm||[],b.uri])`);
await p.evaluate(()=>{location.hash='#library'});await sleep(500);
/* إضافة ملف: مش PDF، وPDF */
await p.setInputFiles('#libFile',{name:'صورة.png',mimeType:'image/png',buffer:Buffer.from('x')});await sleep(300);ok(/PDF فقط/.test(await msg()),'ملف مش PDF: رسالة',await msg());
await p.setInputFiles('#libFile',{name:'رياض_الصالحين.pdf',mimeType:'application/pdf',buffer:buf});await p.waitForFunction(()=>window.__ev('LB.pages')===6);await sleep(400);let B=await books();ok(B.length===1&&B[0][1]==='رياض الصالحين','PDF: اتضاف واتفتح',B);
/* علامات */
await p.click('#libBmB');await sleep(100);ok(/أُضيفت علامة على صفحة ١/.test(await toast()),'علامة',await toast());await p.click('#libNext');await sleep(500);await p.click('#libNext');await sleep(500);await p.click('#libBmB');await sleep(200);
await p.click('#libPage');await sleep(300);ok((await p.evaluate(()=>[...document.querySelectorAll('#skimBm [data-bmgo]')].map(e=>e.textContent).join()))==='صفحة ١,صفحة ٣','العلامات في «تنقّل سريع»');ok(await p.evaluate(()=>document.querySelectorAll('#skimTicks .tick.ch').length)===6,'أبواب الكتاب من فهرسه',await p.ev('JSON.stringify(LB.toc)'));
await p.click('#skimBm [data-bmgo="1"]');await sleep(600);ok(await p.ev('LB.page')===1&&await p.evaluate(()=>document.querySelector('#libSkim').hidden),'ضغط العلامة: راح للصفحة');
await p.click('#libBack');await sleep(600);ok(await p.ev('LB.page')===3,'والعودة للموضع السابق');await p.click('#libBmB');await sleep(200);ok(/أُزيلت العلامة/.test(await toast())&&(await books())[0][3].join()==='1','إزالة علامة',await books());
/* البحث */
await p.click('#libSearchB');await sleep(250);await p.fill('#libSq','ا');await p.click('#libSqGo');await sleep(300);ok(/حرفين على الأقل/.test(await p.innerText('#libSres')),'بحث بحرف واحد');await p.fill('#libSq','زززز');await p.click('#libSqGo');await sleep(700);ok(/لا توجد نتائج/.test(await p.innerText('#libSres')),'كلمة مش موجودة',await p.innerText('#libSres'));
await p.fill('#libSq','مميزة5');await p.keyboard.press('Enter');await sleep(800);const res=await p.evaluate(()=>[...document.querySelectorAll('#libSres [data-sjump]')].map(e=>e.innerText.replace(/\s+/g,' ')));ok(res.length===1&&/صفحة ٥/.test(res[0]),'بحث: النتيجة في صفحتها',res);await p.click('#libSres [data-sjump]');await sleep(600);ok(await p.ev('LB.page')===5,'والضغط بيروح لها');
/* اقتباسات الكتاب فاضية */
await p.click('#libQkB');await sleep(200);ok(/لا توجد اقتباسات من هذا الكتاب بعد/.test(await p.innerText('#libQkBody')),'اقتباسات الكتاب: فاضية');await p.click('#libQkX');
/* تفاصيل الكتاب */
await p.click('#libName');await sleep(300);const inf=await p.evaluate(()=>{const e=document.querySelector('#lbInfoB');return e?e.innerText.replace(/\s+/g,' '):''});ok(/عدد الصفحات ٦/.test(inf)&&/صفحة ٥/.test(inf),'تفاصيل الكتاب',inf);await p.click('#lbInfoX');await sleep(200);
await p.click('#lbClose');await sleep(300);
/* التسمية */
const id=B[0][0];await p.click(`[data-libren="${id}"]`);await sleep(150);await p.fill('#libRn','   ');await p.click('[data-librnsave]');await sleep(150);ok(/اكتب اسمًا للكتاب/.test(await toast())&&(await books())[0][1]==='رياض الصالحين','اسم فاضي: رسالة، والاسم زي ما هو');
await p.click('[data-librnx]');await sleep(150);ok(/رياض الصالحين/.test(await p.innerText('#libList')),'إلغاء التسمية',await p.innerText('#libList'));await p.click(`[data-libren="${id}"]`);await sleep(150);await p.fill('#libRn','كتابي الجديد');await p.keyboard.press('Enter');await sleep(200);ok((await books())[0][1]==='كتابي الجديد'&&/كتابي الجديد/.test(await p.innerText('#libList')),'اسم جديد',await books());
/* نفس الملف تاني */
await p.setInputFiles('#libFile',{name:'رياض_الصالحين.pdf',mimeType:'application/pdf',buffer:buf});await sleep(900);B=await books();console.log('نفس الملف تاني:',JSON.stringify(B));await p.click('#lbClose');await sleep(300);
/* حذف */
for(const q of B){await p.click(`[data-libdel="${q[0]}"]`);await sleep(250)}ok((await books()).length===0&&dl.length===B.length,'حذف الكتب',[await books(),dl]);const left=await p.ev(`lbIdb('readonly',s=>s.getAllKeys())`);ok(!left.length,'وملفاتها اتمسحت من الهاتف',left);ok(await p.evaluate(()=>/لا يوجد|لا توجد|أضف/.test(document.querySelector('#v-library').innerText)),'المكتبة فاضية',await p.innerText('#libList'));
ok(!x.errs.length,'من غير أخطاء في الكود',x.errs);await b.close();sv.close();await H.done()})();
