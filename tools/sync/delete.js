// الحذف بين جهازين على نفس الحساب: بيوصل للتاني (مفتوح أو مقفول) وما بيرجعش، والمضاف من غير نت بيطلع
const {chromium,sleep,ok,done,until,serve,phone,note,NEW}=require('./h.js');
(async()=>{const url=await serve(NEW),b=await chromium.launch(),who='del';const A=await phone(b,url,who),B=await phone(b,url,who);await A.signIn();
 await A.ev(`(()=>{for(let i=1;i<4;i++){put('notes/n'+i,${note('ملاحظة')},0);put('subs/s'+i,{name:'اشتراك '+i,cat:'أخرى',start:'2026-12-01',dur:12,end:'2027-12-01',price:'5',updated:'2026-12-01T00:00:00.000Z'},0);put('alarms/a'+i,{label:'منبه '+i,time:'0'+i+':15',rep:'daily',days:[],on:true},0)}setV('p_fajr',2)})()`);await sleep(2000);await B.signIn();
 const st=x=>x.ev(`[S.notes,S.subs,S.alarms].map(L=>L.map(x=>x.id).filter(i=>/^[nsa]\\d$/.test(i)).sort().join()).join(' ')+' '+(S.days[today()]||{v:{}}).v.p_fajr`);
 const all='n1,n2,n3 s1,s2,s3 a1,a2,a3 2',w1='n2,n3 s2,s3 a2,a3 2',w2='n3 s3 a3 2';/* بنستنى الوصول نفسه: على جهاز GitHub بطيء اليوم وصل بعد الملاحظات بلحظات */const got=w=>until(async()=>await st(B)===w);
 ok(await got(all),'الجهاز التاني عنده كل حاجة',await st(B));
 await A.ev(`(()=>{['notes/n1','subs/s1','alarms/a1'].forEach(del)})()`);await sleep(4000);ok(await st(A)===w1,'المحذوف ما رجعش على اللي حذف',await st(A));ok(await got(w1),'الحذف وصل للتاني',await st(B));
 await B.reopen(async()=>{await A.ev(`(()=>{['notes/n2','subs/s2','alarms/a2'].forEach(del)})()`);await sleep(1500)});ok(await st(A)===w2,'حذف والتاني مقفول: ما رجعش',await st(A));ok(await got(w2),'ووصل للتاني لما فتح',await st(B));
 await B.ctx.setOffline(true);await B.ev(`(()=>{put('notes/nb',${note('من غير نت')},0);put('notes/n3',{...S.notes.find(n=>n.id==='n3'),title:'معدّلة'},0)})()`);await sleep(800);await B.ctx.setOffline(false);
 ok(await until(()=>A.ev(`S.notes.some(n=>n.id==='nb')&&S.notes.some(n=>n.id==='n3'&&n.title==='معدّلة')`),15000),'المضاف والمعدّل من غير نت وصلوا');
 ok(!A.errs.length&&!B.errs.length,'مفيش أخطاء',[A.errs,B.errs]);await b.close();done()})()
