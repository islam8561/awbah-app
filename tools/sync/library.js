// مزامنة المكتبة: مكان القراءة والعلامات والاقتباسات بين جهاز أساسي، وموبايل جديد من غير ملفات ولا فهرس، وجهاز لسه على إصدار قديم (OLD، اختياري)
const fs=require('fs'),path=require('path'),{chromium,sleep,ok,done,until,serve,phone,doc,NEW,OLD}=require('./h.js');
const CAT=fs.readFileSync(path.join(__dirname,'../../docs/books/index.json'),'utf8'),cj=JSON.parse(CAT).books.filter(b=>b.id!=='moyassar'),[A0,A1]=cj;
const bk=o=>({id:'b1',name:'كتاب',size:5000,uri:'file:///b1.pdf',local:'file:///b1.pdf',src:'content://docs/1',page:1,added:1,...o});
const pos=x=>x.js(`[(LB.books[0]||{}).page||0,bkPos()['${A0.id}'],bkPos()['${A1.id}']]`),is=(p,...w)=>w.every((v,i)=>v==null||p[i]===v);
const page=(x,n)=>x.ev(`(()=>{const v=LB.books[0];v.page=${n};v.pt=typeof tNow==='function'?tNow(v.pt):undefined;lbSave()})()`);
const read=(x,ch)=>x.ev(`(()=>{BKC.book={id:'${A0.id}',chapters:[]};BKC.ch=${ch};bkSavePos();BKC.book=null;libSoon()})()`);
const quote=(x,id)=>x.ev(`(()=>{LQ.list.unshift({id:'${id}',t:Date.now(),kind:'اقتباس',text:'${id}',book:'x',page:1});lbQSave()})()`);
(async()=>{const url=await serve(NEW),b=await chromium.launch(),who='lib',ago=Date.now()-5e6;
 const A=await phone(b,url,who,{libAwbahCat:{v:1,books:cj},libBooks:[bk({page:12,pt:ago,bm:[3,9],bmAt:ago})],libAwbahPos:{[A0.id]:17,[A1.id]:2},libQuotes:[{id:'q1',t:ago,kind:'اقتباس',text:'أول',book:'كتاب',page:3}]});
 await A.ev(`bkBmSave({['${A0.id}']:[{c:3,i:1,at:5}]},'${A0.id}')`);const u=await A.signIn(),lib=()=>doc(u,'config/library');let d=await until(async()=>{const x=await lib();return x&&x.books.length&&x});
 ok(d&&d.books[0].page===12&&d.awbahPos[A0.title]===17&&d.awbahBm[A0.title].length===1&&d.quotes.length===1,'الجهاز الأساسي: كل حاجة في الحساب',d);
 const C=await phone(b,url,who);await C.signIn();await quote(C,'qc');await sleep(3500);d=await lib();
 ok(d.books.length===1&&d.books[0].page===12&&d.books[0].bm.length===2&&d.awbahPos[A0.title]===17&&d.awbahPos[A1.title]===2&&d.awbahBm[A0.title].length===1&&d.quotes.length===2,'موبايل جديد حفظ اقتباس: الحساب ما ضاعش منه مكان ولا علامة',d);
 ok(await until(()=>A.ev('LQ.list.length===2')),'والاقتباس وصل للأساسي');ok(is(await pos(A),12,17,2),'والأساسي أماكنه زي ما هي',await pos(A));
 await C.ev(`(()=>{const x=LQ.list.find(q=>q.id==='q1');x.fav=!x.fav;x.u=tNow(lqT(x));lbQSave()})()`);ok(await until(()=>A.ev(`!!LQ.list.find(q=>q.id==='q1').fav`)),'النجمة وصلت للجهاز التاني');
 await C.ev(`(()=>{lqDelMark('q1');LQ.list=LQ.list.filter(q=>q.id!=='q1');lbQSave()})()`);ok(await until(()=>A.ev(`!LQ.list.some(q=>q.id==='q1')`)),'وحذف الاقتباس كمان');
 await C.ctx.route(/books\/index\.json/,r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:CAT}));await C.ev('bkCat(true)');ok(is(await pos(C),null,17,2),'الفهرس وصل: الأماكن نزلت على الموبايل الجديد',await pos(C));
 await C.ev(`(()=>{LB.books.push(${JSON.stringify(bk({id:'bc'}))});lbSave();libCloudMerge(libDoc())})()`);ok(is(await pos(C),12),'والكتاب كمّل من مكانه',await pos(C));
 await page(C,15);await read(C,20);ok(await until(async()=>is(await pos(A),15,20)),'كمّل على الجديد: وصل للأساسي',await pos(A));await page(A,16);await read(A,21);ok(await until(async()=>is(await pos(C),16,21)),'كمّل على الأساسي: وصل للجديد',await pos(C));
 await A.ctx.setOffline(true);await page(A,18);await read(A,25);await C.ev(`setV('p_fajr',1)`);await quote(C,'qd');await sleep(3000);await A.ctx.setOffline(false);
 ok(await until(async()=>is(await pos(A),18,25)&&is(await pos(C),18,25)&&await A.ev(`LQ.list.some(q=>q.id==='qd')`)),'واحد كان من غير نت: الأحدث وصل للاتنين ومحدش رجع لورا',[await pos(A),await pos(C)]);let B=null;
 if(OLD){B=await phone(b,await serve(OLD),who,{libBooks:[bk({id:'bo',page:2})]});await B.signIn();ok(is(await pos(B),18),'الإصدار القديم: خد المكان من الحساب',await pos(B));await quote(B,'qo');await sleep(4000);
  ok(is(await pos(A),18,25,2)&&is(await pos(C),18,25,2)&&await A.ev(`(bkBm()['${A0.id}']||[]).length===1&&LB.books[0].bm.length===2`),'القديم كتب المستند: الجداد أماكنهم وعلاماتهم زي ما هي',[await pos(A),await pos(C)])}
 await page(A,19);await sleep(700);await A.ev('flushNow()');/* بنستنى الكتابة نفسها: ٢٫٥ ث ثابتة ما كفّتش على جهاز GitHub مزحوم (٢ يناير ٢٠٢٧) */d=await until(async()=>{const x=await lib();return (x.books.find(q=>q.name==='كتاب')||{}).page===19&&x})||await lib();await sleep(1500);ok(d.awbahBm[A0.title]&&d.awbahPos[A0.title]===25&&d.books.find(x=>x.name==='كتاب').page===19,'الحساب كامل في الآخر',d);
 const t1=d._t;await sleep(5000);ok((await lib())._t===t1,'مفيش كتابة ورا كتابة بين الأجهزة');ok(![A,B,C].some(x=>x&&x.errs.length),'مفيش أخطاء',[A,B,C].map(x=>x&&x.errs));await b.close();done()})()
