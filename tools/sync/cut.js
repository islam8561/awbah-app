// حذف الحساب اتقطع في نصّه (النت أو التطبيق اتقفل): اللي اتمسح ما يترفعش تاني لوحده، والمستخدم يكمّل أو يلغي، وبيانات الهاتف كاملة في كل الأحوال
const {chromium,sleep,ok,done,until,serve,phone,docs,doc,users,note,NEW}=require('./h.js');
(async()=>{const url=await serve(NEW),b=await chromium.launch(),E=[];
 const start=async who=>{const A=await phone(b,url,who),u=await A.signIn();
   await A.ev(`(()=>{const E=[];for(let i=1;i<30;i++)E.push(['days/'+addD(today(),-i),{d:addD(today(),-i),v:{p_fajr:2}}]);for(let i=1;i<5;i++)E.push(['notes/n'+i,${note('ملاحظة')}]);E.push(['subs/s1',{name:'نت',price:'100',cur:'EGP',start:'2026-01-01',end:'2027-06-01',dur:12,ns:0}]);S.db.putAll(E)})()`);await until(async()=>(await docs(u)).length>=40);return[A,u]};
 /* n = رقم الدفعة اللي بتفشل (١ = الإعدادات)، وauth = الفشل في حذف الحساب نفسه: قبل ما يوصل (0) أو بعد ما اتحذف فعلًا والرد ضاع (1) */
 const brk=(A,n,auth)=>A.ev(`(()=>{const f=firebase.firestore(),o=f.batch.bind(f);let k=0;f.batch=()=>{const b=o(),c=b.commit.bind(b);b.commit=()=>++k===${n}?Promise.reject(Object.assign(new Error('unavailable'),{code:'unavailable'})):c();return b};window.__fix=()=>{f.batch=o};
   ${auth===undefined?'':`const U=firebase.auth().currentUser,d=U.delete.bind(U);let j=0;U.delete=async()=>{if(j++)return d();${auth?'await d();':''}throw Object.assign(new Error('net'),{code:'auth/network-request-failed'})};const F=FA();if(F){window.__sg=window.__R['FirebaseAuthentication.signInWithGoogle'];window.__R['FirebaseAuthentication.signInWithGoogle']=()=>Promise.reject(new Error('net'));window.__fix2=()=>{window.__R['FirebaseAuthentication.signInWithGoogle']=window.__sg}}`}
   syncOut(true)})()`);
 const card=A=>A.p.evaluate(()=>{const e=document.querySelector('#syncCard');return[e.innerText.replace(/\s+/g,' '),!!e.querySelector('[data-sydel]'),!!e.querySelector('[data-syundel]')]});
 const local=A=>A.ev(`Object.keys(S.db.L._raw()).filter(p=>/^(days|notes|subs)\\//.test(p)).length`),tap=async(A,s)=>{await A.p.evaluate(()=>{location.hash='#settings'});await sleep(300);await A.p.evaluate(s=>document.querySelector('#syncCard '+s).click(),s)};
 const fin=async(A,u,t,n)=>{await tap(A,'[data-sydel]');await sleep(150);await tap(A,'[data-sydel]');ok(await until(async()=>!(await A.uid()),25000),t+': «أكمل الحذف» خلص');await A.p.waitForFunction(()=>window.__ev);await sleep(2500);
   ok(!(await docs(u)).length&&!(await users()).includes(u),t+': السحابة فاضية والحساب اتحذف',await docs(u));ok(await local(A)>=n&&await A.p.evaluate(()=>!localStorage.delAcc)&&/اختياري/.test((await card(A))[0]),t+': وبيانات الهاتف كاملة',[await local(A),n,(await card(A))[0].slice(0,80)])};
 const jobs=[
  ...[['أول دفعة',1],['دفعة في النص',2],['آخر دفعة',4]].map(([t,n],i)=>async()=>{const[A,u]=await start('cut'+i),n0=await local(A);await brk(A,n);
    ok(await until(()=>A.ev(`!SY.busy&&/مشكلة/.test(SY.msg)`),20000),t+': رسالة إن فيه مشكلة');const d1=(await docs(u)).length,c=await card(A);ok(/لم يكتمل حذف حسابك/.test(c[0])&&c[1]&&c[2]&&await A.ev('!S.C'),t+': الكارت بيقول ما كملش، وفيه «أكمل» و«ألغِ»',c);
    await A.ev(`(()=>{put('notes/new',${note('وقت التوقف')},0)})()`);await sleep(1500);ok((await docs(u)).length===d1,t+': تسجيل جديد ما طلعش للسحابة',[d1,(await docs(u)).length]);
    await A.reopen();const d2=(await docs(u)).length;ok(d2<=d1&&await A.ev('!S.C')&&/لم يكتمل/.test((await card(A))[0]),t+': بعد قفل وفتح ما اترفعش حاجة تاني',[d1,d2]);ok(await local(A)===n0+1,t+': وسجلات الهاتف كلها موجودة',[n0,await local(A)]);
    await fin(A,u,t,n0+1);E.push(...A.errs);await A.ctx.close()}),
  /* المستخدم غيّر رأيه: كل حاجة ترجع للحساب، واللي مسحه في وقت التوقف ما يرجعش */
  async()=>{const[A,u]=await start('undo'),n0=await local(A);await brk(A,3);await until(()=>A.ev(`!SY.busy&&/مشكلة/.test(SY.msg)`),20000);await A.reopen();
    await A.ev(`(()=>{del('notes/n2');put('notes/new',${note('وقت التوقف')},0)})()`);await sleep(500);await tap(A,'[data-syundel]');
    ok(await until(async()=>{const d=await docs(u);return d.filter(p=>/^(days|notes|subs)/.test(p)).length===n0&&d.includes('notes/new')&&d.includes('config/items')||d.includes('notes/new')&&d.filter(p=>/^(days|notes|subs)/.test(p)).length===n0},15000),'إلغاء الحذف: كل السجلات رجعت للحساب',[(await docs(u)).length,n0]);
    ok(!(await docs(u)).includes('notes/n2')&&await A.ev(`!S.notes.some(n=>n.id==='n2')&&!!S.C`),'واللي اتمسح وقت التوقف ما رجعش');ok(/متصل بـ/.test((await card(A))[0])&&await A.p.evaluate(()=>!localStorage.delAcc),'والكارت رجع «متصل»',(await card(A))[0].slice(0,90));
    await A.ev(`(()=>{put('notes/n1',${note('بعد الإلغاء')},0)})()`);ok(await until(async()=>((await doc(u,'notes/n1'))||{}).title==='بعد الإلغاء'),'والمزامنة شغالة');await A.reopen();ok(await A.ev('!!S.C')&&await local(A)===n0,'وبعد قفل وفتح',[await local(A),n0]);E.push(...A.errs);await A.ctx.close()},
  /* وقت التوقف اتمسح سجل، وبعدين كمّل الحذف: النسخة الباقية في السحابة ما ترجّعهوش للهاتف */
  async()=>{const[A,u]=await start('kill'),n0=await local(A);
    /* التطبيق اتقفل فعلًا في نص الحذف */
    await A.ev(`(()=>{const f=firebase.firestore(),o=f.batch.bind(f);let k=0;f.batch=()=>{const b=o(),c=b.commit.bind(b);b.commit=()=>++k<3?c():new Promise(()=>{});return b};syncOut(true)})()`);await until(async()=>!(await docs(u)).some(p=>p.startsWith('days/')),15000);const d1=(await docs(u)).length;await A.reopen();await sleep(1500);
    ok((await docs(u)).length<=d1&&/لم يكتمل/.test((await card(A))[0]),'اتقفل في نص الحذف: ما اترفعش حاجة تاني، والكارت ظاهر',[d1,(await docs(u)).length,(await card(A))[0].slice(0,60)]);
    ok(await A.p.evaluate(()=>/لم يكتمل حذف حساب/.test((document.querySelector('#toast')||{}).textContent||'')),'ورسالة أول ما يفتح');await A.ev(`del('notes/n3')`);await sleep(300);await fin(A,u,'بعد القفل',n0-1);ok(await A.ev(`!S.notes.some(n=>n.id==='n3')`),'واللي اتمسح وقت التوقف ما رجعش مع إكمال الحذف');E.push(...A.errs);await A.ctx.close()},
  /* السجلات اتمسحت كلها وحذف الحساب نفسه وقع */
  async()=>{const[A,u]=await start('auth0'),n0=await local(A);await brk(A,0,0);ok(await until(()=>A.ev(`!SY.busy&&/مشكلة/.test(SY.msg)`),20000),'حذف الحساب نفسه وقع: رسالة');ok(!(await docs(u)).length&&(await users()).includes(u)&&/لم يكتمل/.test((await card(A))[0]),'السجلات اتمسحت والحساب لسه موجود، والكارت بيقول كده');
    await A.reopen();ok(!(await docs(u)).length,'وبعد قفل وفتح السحابة لسه فاضية');await fin(A,u,'الحساب نفسه',n0);E.push(...A.errs);await A.ctx.close()},
  async()=>{const[A,u]=await start('auth1'),n0=await local(A);await brk(A,0,1);await until(()=>A.ev(`!SY.busy&&/مشكلة/.test(SY.msg)`),20000);ok(!(await users()).includes(u),'الحساب اتحذف والرد ضاع');await A.reopen();
    ok(await until(async()=>!(await A.uid()),15000),'أول فتح بعدها: التطبيق عرف إنه اتحذف');ok(await local(A)===n0&&await A.p.evaluate(()=>!localStorage.delAcc&&!localStorage.dbOwner)&&/اختياري/.test((await card(A))[0]),'والبيانات كاملة على الهاتف، ومفيش صاحب قديم',[await local(A),n0]);E.push(...A.errs);await A.ctx.close()},
  /* جلسة الدخول ضاعت قبل ما الحذف يكمل */
  async()=>{const[A,u]=await start('sess'),n0=await local(A);await brk(A,3);await until(()=>A.ev(`!SY.busy&&/مشكلة/.test(SY.msg)`),20000);
    await A.reopen(()=>A.p.goto(url.replace('index.html','vendor/x.none')).then(()=>A.p.evaluate(()=>new Promise(r=>{const q=indexedDB.deleteDatabase('firebaseLocalStorageDb');q.onsuccess=q.onerror=q.onblocked=r}))).catch(()=>{}));
    ok(await until(async()=>!(await A.uid()),15000)&&await A.p.evaluate(()=>!localStorage.delAcc&&!!localStorage.dbOwner),'الجلسة انتهت: صاحب السجلات لسه مكتوب، والحذف مش معلّق');ok(await A.p.evaluate(()=>/انتهت جلسة الدخول/.test((document.querySelector('#toast')||{}).textContent||''))&&await local(A)===n0,'ورسالة واضحة، والبيانات كاملة');
    await A.signIn();ok(await until(async()=>(await docs(u)).length>=40),'ودخوله تاني بيرجّع المزامنة');E.push(...A.errs);await A.ctx.close()}];
 const only=process.argv[2]?process.argv[2].split(',').map(Number):null,run=jobs.filter((_,i)=>!only||only.includes(i));
 for(let i=0;i<run.length;i+=4)await Promise.all(run.slice(i,i+4).map(j=>j().catch(e=>ok(0,'خطأ في التجربة',String(e&&e.stack||e).slice(0,500)))));
 const E1=E.filter(e=>!/unavailable|net\b|network-request-failed/.test(e));ok(!E1.length,'مفيش أخطاء',E1.slice(0,4));await b.close();done()})();
