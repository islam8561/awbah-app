/* النسخة الاحتياطية (ملف واحد): حفظ، ولصق نص على هاتف جديد، ملف كبير، إلغاء، نصوص غلط، هاتف فيه بيانات */
const H=require('../upgrade/h.js'),{SEED,PHONE,extras}=require('../looks.js');const{sleep}=H;
const ok=H.ok;
(async()=>{const b=await H.chromium.launch(),sv=await H.serve(process.env.WWW||H.NEW,0,extras());
 const open=async(o={})=>{const x=await H.open(b,sv.url,{w:390,h:844,init:PHONE+`;Object.assign(window.__R,{'Filesystem.writeFile':a=>{window.__F=(window.__F||[]);window.__F.push(a);return Promise.resolve({uri:'file:///cache/'+a.path})},'Share.share':a=>{(window.__SH=window.__SH||[]).push(a);return window.__shErr?Promise.reject(Error(window.__shErr)):Promise.resolve({})}});`,ls:{...H.base,ui:{addr:o.addr||'m',nm:o.nm||'أحمد',dy:0,dyw:'off',theme:'awbah'},dySeen:'2099-01-01',geoLater:'9999999999999',...(o.ls||{})}});
  await x.ctx.grantPermissions(['clipboard-read','clipboard-write']);await sleep(900);return x};
 const gen=p=>p.ev(`(location.hash='#settings',1)`).then(()=>sleep(300)).then(()=>p.ev(`(sgOpen(document.querySelector('#v-settings .stgp[data-sg="gen"]')),document.querySelectorAll('.stgp[data-sg="gen"] details').forEach(d=>d.open=true),1)`)).then(()=>sleep(150));
 const A=await open({addr:'f',nm:'أمل'}),p=A.p;await p.ev(SEED);
 /* بيانات من كل نوع */
 await p.ev(`(()=>{CU.adhkar.push({id:'z1',cat:'sabah',t:'ذكر أضفته',n:3,s:'مصدر'});CU.tasbih.push({id:'t1',t:'تسبيحة خاصة',cu:1});saveCU();
  UD.log=[{s:addD(today(),-40),e:addD(today(),-34)}];UD.qa={'1447':6};UD.qd={'1447':2};try{udSave()}catch(e){put('config/nisa',UD,0)}
  RM.custom=[{id:'r1',d:5,t:'سنة أضفتها'}];RM.done={'1447':{'3':1}};ramSave();
  TK.ld=1;TK.hb=[{id:'h1',n:'قراءة صفحة',done:{[today()]:1}}];TK.days[today()]={...tkDay(today()),t:[{i:'a',x:'مهمة',d:1}]};tkSave();
  PR.city='القاهرة';PR.adj={fajr:3};savePR();UI.theme='maroon';UI.sc=110;saveUI();
  HF.plan={s:67,a:1,b:30,per:2};HF.done=4;HF.wrong={'5245':1};try{hfSave()}catch(e){}
  qGo(77);Q.mark=70;TL.t={...(TL.t||{})};S.cfg.hidden=['witr'];try{saveCfg()}catch(e){put('config/main',S.cfg,0)}
  return 1})()`).catch(e=>console.log('بيانات',e.message));await sleep(900);
 await gen(p);await p.click('#bk');await sleep(400);ok(await p.textContent('#bkMsgT')==='النسخة جاهزة ✓'&&/^آخر نسخة: [٠-٩]/.test(await p.textContent('#bkSt')),'رسالة النسخة وتاريخها',await p.textContent('#bkMsgT'));
 const T=await p.evaluate(()=>decodeURIComponent(escape(atob(window.__F.slice(-1)[0].data))));const O=JSON.parse(T);ok(O.v===2&&O.subs.length===4&&O.notes.length===2&&Object.keys(O.days).length===9,'النص فيه كل السجلات',Object.keys(O));
 const SNAP=`JSON.stringify({subs:S.subs.slice().sort((a,b)=>a.id<b.id?-1:1),notes:S.notes.slice().sort((a,b)=>a.id<b.id?-1:1),days:S.days,al:S.alarms.filter(a=>!/^rm_/.test(a.id)).sort((a,b)=>a.id<b.id?-1:1),cfg:S.cfg,cu:CU,ud:UD,rm:RM.custom,rd:RM.done,tk:[TK.hb,TK.days],city:PR.city,adj:PR.adj,theme:UI.theme,sc:UI.sc,addr:UI.addr,nm:UI.nm,hf:HF,kh:KH.list.map(k=>k.n).sort(),q:Q.page})`;
 const s0=JSON.parse(await p.ev(SNAP));
 /* هاتف جديد */
 const B=await open({nm:'خالد'});await gen(B.p);
 const say=async t=>{await B.p.fill('#bkIn',t);await B.p.click('#bkLoad');await sleep(250);return B.p.textContent('#bkMsgT')};
 ok(/ليست نسخة احتياطية/.test(await say('كلام عادي')),'نص عادي: رسالة');ok(/ليست نسخة احتياطية/.test(await say('{}')),'نسخة فاضية');ok(/ليست نسخة/.test(await say('{"kind":"library-backup","v":1}')),'نسخة مكتبة فاضية');ok(/إصدار أحدث/.test(await say('{"v":3,"days":{"2026-12-01":{"v":{}}}}')),'إصدار أحدث');ok(/ليست نسخة احتياطية/.test(await say('[1,2]')),'قايمة مش نسخة');ok(await B.p.inputValue('#bkIn')==='[1,2]','النص المرفوض بيفضل في الخانة');
 ok(await B.p.ev(`Object.keys(S.days).length`)<=1,'ولا حاجة اتغيّرت بعد الرفض',await B.p.ev(`Object.keys(S.days).join()`));
 const m=await say(T);ok(/تم الاسترجاع ✓/.test(m)&&/الأيام: ٩/.test(m)&&/الاشتراكات: ٤/.test(m)&&/المفكرة: ٢/.test(m)&&!/تالفة/.test(m),'الاسترجاع ورسالته',m);ok(await B.p.inputValue('#bkIn')==='','والخانة فضيت');
 await sleep(1200);const cmp=async(q,t)=>{const s=JSON.parse(await q.ev(SNAP));for(const k in s0){const N=v=>Array.isArray(v)?v.map(N):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).filter(x=>x!=='_t').sort().map(x=>[x,N(v[x])])):v,a=JSON.stringify(N(s0[k])),c=JSON.stringify(N(s[k]));if(a!==c)ok(false,t+': '+k,a.slice(0,220)+' ≠ '+c.slice(0,220))}ok(true,t+': اتقارن '+Object.keys(s0).length+' نوع')};
 await cmp(B.p,'الهاتف الجديد');await B.p.reload();await sleep(1500);await cmp(B.p,'وبعد قفل وفتح');
 /* الودجت والمواقيت اتبعتلها الجديد */
 /* سجلات تالفة */
 const D={v:2,subs:[{id:'ok1',name:'سليم',start:'2026-12-01',end:'2027-01-01',dur:1},{id:'a/b',name:'خبيث'},{name:'من غير رقم'},5],notes:[{id:'n1',title:7}],days:{'2026-12-02':{v:{fajr:1}},'zz':{},'2026-12-03':7},hifz:[]};
 await gen(B.p);const m2=await say(JSON.stringify(D));ok(/تم الاسترجاع/.test(m2)&&/سجلات تالفة لم تُسترجع: ٧|سجلات تالفة لم تُسترجع: ٦/.test(m2)&&/الاشتراكات: ١/.test(m2),'نسخة فيها تالف: السليم بيرجع والباقي بيتقال عدده',m2);
 ok(await B.p.ev(`S.subs.length`)===5,'المسترجع بيتضاف على الموجود',await B.p.ev(`S.subs.length`));
 /* نسخة كبيرة = ملف */
 await p.ev(`(()=>{for(let i=10;i<400;i++){const k=addD(today(),-i);S.days[k]={d:k,v:{fajr:1,dhuhr:2,asr:1,maghrib:2,isha:3,a_sabah:1,a_masaa:1,wird:5},note:'ملاحظة طويلة لليوم ده '.repeat(6)}}return 1})()`);
 const big=JSON.parse(await p.ev(`JSON.stringify([tbkText().length])`))[0];ok(big>60000,'النسخة بقت كبيرة',big);
 await p.click('#bk');await sleep(400);const F=await p.evaluate(()=>({f:(window.__F||[]).slice(-1)[0],s:(window.__SH||[]).slice(-1)[0]}));const txt=F.f?Buffer.from(F.f.data,'base64').toString('utf8'):'';
 ok(F.f&&/^awbah-backup-\d{4}-\d\d-\d\d\.json$/.test(F.f.path)&&F.f.directory==='CACHE'&&Object.keys(JSON.parse(txt).days).length>390,'الملف اتكتب كامل بالعربي',F.f&&F.f.path);ok(F.s&&F.s.files&&F.s.files[0]==='file:///cache/'+F.f.path,'وقايمة المشاركة فتحت بيه',F.s);ok(/جاهزة ✓/.test(await p.textContent('#bkMsgT')),'والرسالة',await p.textContent('#bkMsgT'));
 await p.evaluate(()=>window.__shErr='Share canceled');await p.click('#bk');await sleep(300);ok(await p.textContent('#bkMsgT')==='لم تُحفظ النسخة.','إلغاء المشاركة',await p.textContent('#bkMsgT'));
 await p.evaluate(()=>window.__shErr='No space');await p.click('#bk');await sleep(300);ok(/تعذّر تجهيز النسخة/.test(await p.textContent('#bkMsgT')),'خطأ في الملف',await p.textContent('#bkMsgT'));
 /* النسخ اتمنع والنص صغير: ما نقولش «سجلّك أكبر» */
 const C=await open();await gen(C.p);await C.p.evaluate(()=>window.__shErr='No space');await C.p.click('#bk');await sleep(300);ok(/نُسخ سجلّك نصًّا/.test(await C.p.textContent('#bkMsgT'))&&JSON.parse(await C.p.evaluate(()=>navigator.clipboard.readText())).v===2,'الملف ما اتجهّزش والسجل صغير: بيتنسخ نصًّا',await C.p.textContent('#bkMsgT'));await C.p.evaluate(()=>{navigator.clipboard.writeText=()=>Promise.reject(Error('denied'))});await C.p.click('#bk');await sleep(300);ok(/تعذّر تجهيز النسخة/.test(await C.p.textContent('#bkMsgT')),'والنسخ ممنوع كمان: رسالة',await C.p.textContent('#bkMsgT'));
 /* استرجاع من ملف */
 await C.p.setInputFiles('#bkFileIn',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(txt)});await sleep(1500);ok(/الأيام: ٣٩٩|الأيام: ٤٠٠/.test(await C.p.textContent('#bkMsgT')),'استرجاع من ملف كبير',await C.p.textContent('#bkMsgT'));
 await C.p.setInputFiles('#bkFileIn',{name:'b.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 \xff\xfe')});await sleep(300);ok(/ليست نسخة/.test(await C.p.textContent('#bkMsgT')),'ملف مش نسخة');
 await C.p.setInputFiles('#bkFileIn',{name:'b.json',mimeType:'application/json',buffer:Buffer.from('\ufeff'+T)});await sleep(500);console.log('ملف بـBOM (المفكرة بتاعة ويندوز) →',await C.p.textContent('#bkMsgT'));
 /* ملف مكتبة قديم مع كلام فيه أكواد: السليم بس */
 const X='"><img src=x onerror="window.__xss=1">';await C.p.setInputFiles('#bkFileIn',{name:'l.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'awbah',kind:'library-backup',v:1,quotes:[{id:X,t:1,text:'x'},7,{id:'q7',t:5,book:X,page:3,text:X,note:X,kind:X}],books:[]}))});await sleep(600);ok(/الاقتباسات: ١/.test(await C.p.textContent('#bkMsgT')),'ملف مكتبة قديم من نفس الزرار',await C.p.textContent('#bkMsgT'));
 await C.p.ev(`(location.hash='#notes',1)`);await sleep(250);await C.p.click('[data-ntm="quotes"]');await sleep(400);ok(!await C.p.evaluate(()=>window.__xss),'والأكواد اللي جوّاه ما اتنفّذتش');
 ok(!A.errs.concat(B.errs,C.errs).length,'من غير أخطاء في الكود',A.errs.concat(B.errs,C.errs));await b.close();sv.close();await H.done()})();
