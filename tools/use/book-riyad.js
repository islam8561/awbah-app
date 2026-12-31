/* «رياض الصالحين»: سلامة الملف (الترقيم، الآيات من المصحف، الأقواس)، وتنزيله وفتحه وفهرسه وبحثه في التطبيق */
const L=require('./lib.js'),{H}=L,{ok,sleep}=H,fs=require('fs'),path=require('path');
(async()=>{const bd=path.join(__dirname,'../../docs/books/'),B=JSON.parse(fs.readFileSync(bd+'riyad.json','utf8')),I=B.chapters.flatMap(c=>c.items.map(i=>i.t));
ok(B.chapters.length===373&&B.chapters.every((c,i)=>c.n===i+1&&c.title&&c.items.length),'٣٧٣ باب، وكل باب فيه نص',B.chapters.length);
const n=I.map(t=>+(t.match(/^(\d{1,4})- /)||[])[1]).filter(Boolean),want=[...Array(1896)].map((_,i)=>i+1).filter(x=>x!==456);ok(n.join()===want.join(),'الأحاديث مرقّمة بالترتيب من ١ إلى ١٨٩٦ (٤٥٦ إحالة من غير رقم)',n.length);
ok(!I.some(t=>/[[\]{}<>*#|"\n]/.test(t))&&['()','«»','﴿﴾'].every(([a,b])=>I.every(t=>t.split(a).length===t.split(b).length)),'مفيش رموز غريبة ولا قوس مفتوح');
const Q=JSON.parse(fs.readFileSync(path.join(__dirname,'../../www/data/quran.json'),'utf8')).e,nz=s=>s.replace(/[^\u0621-\u064a]/g,'').replace(/[أإآ]/g,'ا'),all=Q.map(nz).join('');
const bad=[];let av=0;for(const t of I)for(const m of t.matchAll(/﴿([^﴾]+)﴾/g)){av++;if(!all.includes(nz(m[1])))bad.push(m[1].slice(0,60))}ok(av>500&&!bad.length,'كل آية مطابقة لمصحف التطبيق',[av,bad.slice(0,20)]);
const extra={};for(const f of ['index.json','riyad.json'])extra['/books/'+f]=fs.readFileSync(bd+f);
const sv=await H.serve(H.NEW,0,extra),b=await H.chromium.launch(),ctx=await L.ctx(b),x=await H.open(b,sv.url,{ls:H.base,ctx,init:`window.__BOOKS_BASE='/books/'`}),{p}=x;
await p.evaluate(()=>{location.hash='#library'});await sleep(500);await p.evaluate(()=>{const b=[...document.querySelectorAll('#v-library button')].find(b=>/مكتبة أوبة/.test(b.textContent));if(b)b.click()});await sleep(500);
await p.click('[data-bkdl="riyad"]');await p.waitForFunction(()=>!!document.querySelector('[data-bkopen="riyad"]'),null,{timeout:20000});await p.click('[data-bkopen="riyad"]');await sleep(700);await p.click('#bkGo');await sleep(300);ok(await p.isVisible('#bookReader'),'اتنزّل واتفتح');
await p.click('#bkTocBtn');await sleep(300);const toc=await p.innerText('#bkToc');ok(/مقدمة المؤلف/.test(toc)&&/كتاب الأدب: باب الحياء/.test(toc)&&/كتاب الاستغفار/.test(toc),'الفهرس فيه الكتب والأبواب');
await p.evaluate(()=>{const e=[...document.querySelectorAll('#bkToc button')].find(e=>/باب الإخلاص/.test(e.textContent));e.click()});await sleep(400);ok(/إنما الأعمال بالنيات/.test((await p.innerText('#bkView')).replace(/[\u064b-\u0652]/g,'')),'باب الإخلاص فيه أول حديث');
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
ok(!/ويكي مصدر/.test(await p.innerText('#bookReader'))&&await p.evaluate(()=>{document.querySelector('#bkTocBtn').click();const d=document.querySelector('.bkabt');d.open=true;const r=/ويكي مصدر/.test(d.innerText)&&/CC BY-SA/.test(d.innerText);document.querySelector('#bkClose').click();return r}),'سطر النسبة في «عن هذا الكتاب»، ومش فوق النص');
await p.click('#bkSearchB');await sleep(200);await p.fill('#bkSq','المتفيهقون');await p.click('#bkSqGo');await sleep(500);ok(/المتفيهقون/.test((await p.innerText('#bkSres')).replace(/[\u064b-\u0652]/g,'')),'البحث في الكتاب');
ok(!x.errs.length,'من غير أخطاء في الكود',x.errs);await b.close();sv.close();await H.done()})();
