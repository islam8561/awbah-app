const H=require('../upgrade/h.js'),{sleep}=H;
exports.H=H;
/* «من n يوم» بتقويم القاهرة: مش بتوقيت السيرفر (بعد نص الليل عندنا بيقول امبارح)، ومش بطرح ٢٤ ساعة (يوم بداية التوقيت الصيفي ٢٣ ساعة، فبيتنطّ) */
exports.kd=(n=0,d0=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo'}).format(new Date()))=>{const t=new Date(d0+'T12:00:00Z');t.setUTCDate(t.getUTCDate()-n);return t.toISOString().slice(0,10)};
/* كتاب PDF فيه فهرس وصفحات بنص */
exports.mkpdf=async(b,n=8,ttl='الباب')=>{const g=await b.newPage();
 await g.setContent(`<html lang="ar" dir="rtl"><style>@page{size:A5;margin:12mm}p{font:20px/1.9 serif;width:320px;margin:0}h1{font:26px serif;margin:0 0 10px}div{break-after:page}</style>${Array.from({length:n},(_,i)=>`<div><h1>${ttl} ${i+1}</h1><p>السطر الأول من صفحة رقم ${i+1} في الكتاب<br>والسطر الثاني فيه كلمة مميزة${i+1} للبحث<br>والسطر الثالث يكمل الكلام في نفس الصفحة<br>والسطر الرابع آخر الكلام هنا</p></div>`).join('')}</html>`);
 const d=await g.pdf({preferCSSPageSize:true,outline:true,tagged:true});await g.close();return d.toString('base64')};
/* لمس حقيقي عن طريق CDP */
exports.touch=async(ctx,p)=>{const c=await ctx.newCDPSession(p),ev=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((q,i)=>({x:q[0],y:q[1],id:i}))});
 const T={ev,raw:(type,touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints}),
  /* آخر حركة للإصبع بتوصل للصفحة مع الرسمة اللي بعدها: قبل أي قياس بعد touchMove نستنى رسمتين (جهاز GitHub أبطأ، وكان القياس بيسبق الحركة) */
  settle:()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,0))))),
  tap:async(x,y,ms=40)=>{await ev('touchStart',[[x,y]]);await sleep(ms);await ev('touchEnd',[])},
  move:async(A,B,ms=160,n=8,hold=0)=>{/* A,B = قايمة نقط: كل إصبع من A لـB */await ev('touchStart',[A[0]]);if(A.length>1)await ev('touchStart',A);for(let i=1;i<=n;i++){await ev('touchMove',A.map((a,k)=>[a[0]+(B[k][0]-a[0])*i/n,a[1]+(B[k][1]-a[1])*i/n]));await sleep(ms/n)}if(hold)await sleep(hold);if(A.length>1)await ev('touchEnd',[B[0]]);await ev('touchEnd',[])}};return T};
exports.ctx=async(b,w=390,h=800,o={})=>{const ctx=await b.newContext({viewport:{width:w,height:h},locale:'ar-EG',timezoneId:'Africa/Cairo',hasTouch:true,isMobile:true,deviceScaleFactor:2,...o});
 await ctx.route(u=>!/^(127\.0\.0\.1|localhost)$/.test(new URL(u).hostname)&&/^http/.test(u.toString()),r=>r.abort());return ctx};

/* صورة طلعت من التطبيق: بتتحفظ بس لو SHOT=فولدر (للعين)، وعلى GitHub ما بتكتبش حاجة */
exports.save=(n,b64)=>{if(!process.env.SHOT)return;const fs=require('fs');fs.mkdirSync(process.env.SHOT,{recursive:true});fs.writeFileSync(require('path').join(process.env.SHOT,n),Buffer.from(b64.split(',').pop(),'base64'))};
