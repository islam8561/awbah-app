/* قائمة المهام كلها، آية اليوم وحديثه، «الورد أولًا»، نافذة التحديث، المواسم، زراير «عن التطبيق» */
const H=require('../upgrade/h.js'),{SEED,PHONE,extras}=require('../looks.js');const{sleep}=H;
const ok=H.ok;
(async()=>{const b=await H.chromium.launch(),sv=await H.serve(process.env.WWW||H.NEW,0,extras());
 const open=(o={})=>H.open(b,sv.url,{w:390,h:844,init:PHONE+(o.init||''),net:o.net,ctx:o.ctx,ls:{...H.base,ui:{addr:o.add||'m',nm:o.nm||'أمل',dy:0,dyw:'off',theme:'awbah',nisa1:1,...(o.ui||{})},dySeen:'2099-01-01',geoLater:'9999999999999',...(o.ls||{})}});
 const T=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);return e&&!e.hidden&&e.getClientRects().length?e.innerText.replace(/\s+/g,' ').trim():null},s);
 const calls=(p,re)=>p.evaluate(re=>(window.__calls||[]).filter(c=>new RegExp(re).test(c[0])).map(c=>c),re.source||re);
 const one=async f=>{try{await f()}catch(e){ok(false,'CRASH '+String(e&&e.stack||e).split('\n').slice(0,4).join(' | '))}};const P=[];
 /* قائمة المهام */
 P.push(one(async()=>{const x=await open({add:'f'}),p=x.p;await sleep(3400);await p.ev(`(TK.ld=1,location.hash='#tasks',1)`);await sleep(300);
  const add=async(f,v)=>{await p.fill(`[data-tkf="${f}"] input`,v);await p.press(`[data-tkf="${f}"] input`,'Enter');await sleep(60)},DAY=`TK.days[today()]`;
  ok(/أضيفي أول مهمة ليومكِ/.test(await T(p,'#tkRoot')),'فاضية');await add('t','   ');ok(await p.ev(DAY+'.t.length')===0,'مسافات: ما بتتضافش');
  await add('t','مهمة <b>أولى');await add('t','مهمة ثانية');await add('g','هدف اليوم');await add('h','عادة <i>');ok(/مهمة <b>أولى/.test(await T(p,'#tkRoot'))&&/عادة <i>/.test(await T(p,'#tkRoot')),'الإضافة',await T(p,'#tkRoot'));
  /* أول واحدة خلصت */
  await p.click('.tkc[data-tkt^="t:"]');await sleep(80);ok(/أنجزتِ ١ من ٢/.test(await T(p,'#tkRoot'))&&/المكتملة \(١\)/.test(await T(p,'#tkRoot')),'واحدة خلصت',(await T(p,'#tkRoot')).slice(0,400));
  const m1=await p.evaluate(()=>document.querySelector('#tkToast').textContent);await p.click('.tkcard:nth-of-type(2) .tkc[data-tkt^="t:"]:not(.on)');await sleep(80);const m2=await p.evaluate(()=>document.querySelector('#tkToast').textContent);console.log('التشجيع:',m1,'|',m2);ok(/أنجزتِ كل مهامكِ/.test(await T(p,'#tkRoot')),'كلها خلصت');
  /* البحث في المكتمل */
  await p.click('#tkDn summary');await sleep(80);await p.fill('#tkQ','ثانيه');await sleep(60);ok(/مهمة ثانية.*اليوم/.test(await T(p,'#tkQR')||''),'بحث (ثانيه = ثانية)',await T(p,'#tkQR'));await p.fill('#tkQ','ززز');await sleep(40);ok(/لا توجد مهمة مكتملة/.test(await T(p,'#tkQR')),'مفيش');await p.fill('#tkQ','');
  /* تعديل */
  await p.click('[data-tked^="t:"]');await sleep(60);ok(await p.evaluate(()=>document.activeElement&&document.activeElement.id)==='tkEI','التعديل بيفتح الخانة وعليها المؤشر');await p.fill('#tkEI','اتعدّلت');await p.press('#tkEI','Enter');await sleep(60);ok(/اتعدّلت/.test(await T(p,'#tkRoot')),'واتعدّلت');
  await p.click('[data-tked^="g:"]');await sleep(50);await p.fill('#tkEI','   ');await p.press('#tkEI','Enter');await sleep(60);ok(/هدف اليوم/.test(await T(p,'#tkRoot')),'تعديل فاضي: القديم بيفضل');
  await p.click('.tkc[data-tkt^="g:"]');await sleep(60);ok(await p.ev(DAY+'.g[0].d')===1,'الهدف خلص');
  /* أولويات */
  await p.click('[data-tkpd="0"]');await sleep(40);ok(await p.ev(DAY+'.pd[0]')===0,'أولوية فاضية ما بتتعلّمش');await p.fill('[data-tkp="0"]','أولوية');await p.click('[data-tkpd="0"]');await sleep(60);ok(await p.ev(DAY+'.pd[0]')===1&&await p.inputValue('[data-tkp="0"]')==='أولوية','أولوية');
  /* ماء */
  await p.click('[data-tkw="7"]');await sleep(60);ok(/٨ \/ ٨/.test(await T(p,'#tkRoot')),'٨ أكواب');await p.click('[data-tkw="7"]');await sleep(60);ok(/٧ \/ ٨/.test(await T(p,'#tkRoot')),'ودوسة تانية بتنقص');
  /* عادة */
  const hs=await p.$$('[data-tkh]');ok(hs.length===7,'٧ أيام');await hs[3].click();await sleep(60);ok(await p.ev('Object.keys(TK.hb[0].done).length')===1,'علامة العادة');
  await p.fill('#tkNote','ملاحظة\nسطرين');await sleep(50);
  /* إعادة رسم وهي بتكتب مهمة: علامة على حاجة تانية، أو مزامنة وصلت */
  
  await p.fill('[data-tkf="t"] input','بكتب لسه');await p.click('[data-tkw="1"]');await sleep(60);ok(await p.inputValue('[data-tkf="t"] input')==='بكتب لسه','علّمت كوب ماء وهي كاتبة مهمة: المكتوب فضل',await p.inputValue('[data-tkf="t"] input'));await p.fill('[data-tkf="t"] input','');
  /* الألوان والاسم */
  for(const t of ['lav','mint','peach','sky','night','rose']){await p.click(`[data-tkth="${t}"]`);await sleep(25)}ok(await p.ev('TK.pf.th')==='rose','الألوان');await p.click('#tkUn');await sleep(60);ok(!/أمل/.test(await p.evaluate(()=>document.querySelector('.tkhero h2').textContent)),'من غير الاسم',await p.evaluate(()=>document.querySelector('.tkhero h2').textContent));await p.click('#tkUn');await sleep(50);
  /* حذف وضبط */
  await p.click('[data-tkhd]');await sleep(40);ok(await p.ev('TK.hb.length')===1,'حذف العادة بيسأل');await p.click('[data-tkhd]');await sleep(60);ok(await p.ev('TK.hb.length')===0,'واتحذفت');
  await p.click('[data-tkrs]');await sleep(40);await p.click('[data-tkrs]');await sleep(80);ok(await p.ev(`${DAY}.t.filter(x=>x.d).length+${DAY}.g.filter(x=>x.d).length+${DAY}.w+${DAY}.pd.join('')`)==='000,0,0,0,0'.replace(/,/g,'')||await p.ev(`${DAY}.t.every(x=>!x.d)&&${DAY}.w===0&&${DAY}.pd.every(x=>!x)`),'إعادة ضبط اليوم');
  await sleep(700);await p.reload();await sleep(3600);await p.ev(`(location.hash='#tasks',1)`);await sleep(300);ok(/اتعدّلت|مهمة ثانية/.test(await T(p,'#tkRoot'))&&await p.inputValue('#tkNote')==='ملاحظة\nسطرين','بعد قفل وفتح كله موجود');
  /* يوم جديد: اللي ما خلصش بيترحّل */
  await p.click('.tkc[data-tkt^="t:"]');await sleep(500);await p.ev(`(()=>{window.__off+=864e5;return 1})()`);await p.ev(`(renderTasks(),1)`);await sleep(100);const nt=JSON.parse(await p.ev(`JSON.stringify(TK.days[today()].t)`));ok(nt.length===1&&!nt[0].d,'يوم جديد: اللي ما خلصش بس بيترحّل',nt);
  ok(!x.errs.length,'المهام: من غير أخطاء',x.errs);await x.ctx.close()}));
 /* آية اليوم وحديثه */
 P.push(one(async()=>{const x=await open({ui:{dy:1}}),p=x.p;await x.ctx.grantPermissions(['clipboard-read','clipboard-write']);await sleep(700);
  await p.ev(`dyShow(4).then(()=>1)`);await sleep(500);ok(/آية اليوم/.test(await T(p,'#dyOv')),'آية اليوم');await p.click('[data-dy="cp"]');await sleep(150);const c=await p.evaluate(()=>navigator.clipboard.readText());ok(/﴿[٠-٩]+﴾/.test(c)&&/\[سورة /.test(c)&&await p.textContent('[data-dy="cp"]')==='تم النسخ ✓','نسخ الآية',c);console.log(c.slice(-70));
  /* كل آيات القايمة: مفيش خانة فاضية */
  const e=await p.ev(`(()=>{const o=[];for(let i=0;i<DY.length;i++){DYS.i=i;dyRender();const q=$('#dyB .dyq').textContent.trim(),f=$('#dyB .dytf p').textContent.trim();if(q.length<8||f.length<8||/undefined|null/.test($('#dyB').textContent))o.push(DY[i])}return o.join()+'|'+DY.length})()`);ok(/^\|/.test(e),'كل آيات القايمة ('+e.split('|')[1]+') ليها نص وتفسير',e);
  await p.evaluate(()=>{navigator.clipboard.writeText=()=>Promise.reject(Error('no'))});await p.click('[data-dy="cp"]');await sleep(100);ok(await p.textContent('[data-dy="cp"]')==='تعذّر النسخ','النسخ اتمنع');
  await p.click('#dyNext');await sleep(80);await p.click('[data-dy="read"]');await sleep(900);ok(await p.ev('S.view')==='quran'&&await p.isHidden('#dyOv'),'اقرأ في المصحف');await p.ev(`(location.hash='#today',1)`);await sleep(200);
  await p.ev(`dyShow(5).then(()=>1)`);await sleep(600);ok(/حديث اليوم/.test(await T(p,'#dyOv')),'حديث اليوم');await p.click('[data-dy="cp"]');await sleep(80);ok(/تعذّر النسخ/.test(await p.textContent('#dyB')),'ونسخه ممنوع: رسالة');
  const he=await p.ev(`(()=>{const o=[];for(let i=0;i<DYS.h.length;i++){DYS.hi=i;dyRender();const t=$('#dyB').textContent;if(/undefined|null|NaN/.test(t)||$('#dyB .dyhx').textContent.trim().length<10||$('#dyB .dytf p').textContent.trim().length<10)o.push(DYS.h[i].i)}return o.join()+'|'+DYS.h.length})()`);ok(/^\|/.test(he),'كل الأحاديث ('+he.split('|')[1]+') ليها نص وشرح',he);
  await p.click('[data-dy="sh"]');await sleep(700);ok(!await p.isHidden('#shOv'),'مشاركة الحديث');await p.ev(`(shClose(),1)`);await p.ev(`dyShow(5).then(()=>1)`);await sleep(200);await p.click('#dyOff');await sleep(80);ok(await p.ev('UI.dy')===0&&await p.isHidden('#dyOv')&&!await p.evaluate(()=>document.documentElement.classList.contains('dylock')),'«لا تعرضه» وقفل الصفحة اتفك');
  ok(!x.errs.length,'اليومي: من غير أخطاء',x.errs);await x.ctx.close()}));
 /* الورد أولًا */
 P.push(one(async()=>{const x=await open({ls:{wfAt:'0'}}),p=x.p;await sleep(700);await p.ev(SEED);await p.ev(`(async()=>{await qLoad();khNew&&0;return 1})()`).catch(()=>{});
  const has=await p.ev(`!!(khA()&&khWird(khA()))`);if(!has)await p.ev(`(()=>{const k={id:'k1',n:'ختمة الاختبار',c:0,p:1,f:1,b:604,t0:today(),e:addD(today(),29),at:today(),u:'p'};KH.list=[k];KH.a='k1';return 1})()`);console.log('ختمة ليها ورد:',await p.ev(`JSON.stringify([khA()&&khA().n,!!khA()&&!!khWird(khA()),!!wfNeed()])`));
  await p.ev(`(localStorage.removeItem('wfAt'),wfAsk(),1)`);await sleep(2600);const t=await T(p,'#wfOv');ok(!!t,'النافذة فتحت',t);if(t){console.log(t);await p.click('#wfGo');await sleep(900);ok(await p.ev('S.view')==='quran'&&await p.isHidden('#wfOv'),'«اقرأ الآن» بتفتح المصحف');await p.ev(`(topClose(),location.hash='#today',1)`);await sleep(200);
   await p.ev(`(wfAsk(),1)`);await sleep(2300);ok(await p.isHidden('#wfOv'),'ومش بتتكرر قبل ٣ ساعات');await p.ev(`(localStorage.wfAt=String(Date.now()-4*3600e3),wfAsk(),1)`);await sleep(2300);ok(!await p.isHidden('#wfOv'),'وبعدها بترجع');await p.click('#wfDone');await sleep(200);ok(await p.isHidden('#wfOv')&&await p.ev('!wfNeed()'),'«قرأت» بتقفلها وبتسجّل');}
  ok(!x.errs.length,'الورد: من غير أخطاء',x.errs);await x.ctx.close()}));
 /* نافذة التحديث */
 for(const[n,inst,js,want]of[['من جوجل بلاي','com.android.vending',{play:{latest:999,min:1},apk:{latest:999,min:1}},/Google Play/],['من ملف','',{play:{latest:1},apk:{latest:999,min:1,url:'https://example.com/a.apk'},note:'ملاحظة من الملف'},/ملاحظة من الملف.*سيُحمَّل/],['تحديث لازم','com.android.vending',{play:{latest:999,min:998},apk:{latest:999}},/ضروري/],['مفيش جديد','com.android.vending',{play:{latest:1},apk:{latest:999}},null]])P.push(one(async()=>{
  const x=await open({init:`;Object.assign(window.__R,{'AwbahNative.appInfo':()=>Promise.resolve({name:'1.0.183',code:183,installer:'${inst}'}),'App.getInfo':()=>Promise.resolve({version:'1.0.183',build:'183'})});const F=window.fetch;window.fetch=(u,o)=>/version\\.json/.test(String(u))?Promise.resolve(new Response(${JSON.stringify(JSON.stringify(js))})):F(u,o);`}),p=x.p;await sleep(1000);
  if(want)await p.waitForFunction(()=>!document.querySelector('#upOv').hidden,null,{timeout:20000}).catch(()=>{});else await sleep(8000);const t=await T(p,'#upOv');if(!want){ok(t===null,n+': مفيش نافذة',t);await x.ctx.close();return}ok(want.test(t||''),n+': النافذة',t);if(!t){await x.ctx.close();return}
  if(n==='تحديث لازم'){ok(await p.isHidden('#upLater').catch(()=>true),'مفيش «لاحقًا»');await p.click('#upGo');await sleep(100);ok(!await p.isHidden('#upOv'),'وبتفضل بعد الضغط')}else{await p.click('#upGo');await sleep(1500);const c=await calls(p,/openUpdate/);ok(c.length===1&&await p.isHidden('#upOv'),n+': زرار التحديث',c);}
  await x.ctx.close()}));
 /* المواسم وعن التطبيق */
 P.push(one(async()=>{const x=await open(),p=x.p;await sleep(700);const L=await p.ev(`(()=>{const o={};let k='2026-12-23';const T=today;for(let i=0;i<380;i++){const kk=addD(k,i),m=hMonth(kk),d=hDay(kk);let s=null;try{window.__off0=window.__off;window.__off=new Date(kk+'T12:00:00+02:00').getTime()-(Date.now()-window.__off0);s=seasonNow();window.__off=window.__off0}catch(e){s={id:'ERR '+e.message}}if(s){const q=s.id+'|'+s.t.replace(/[٠-٩]+/g,'#');(o[q]=o[q]||[]).push(m+'/'+d)}}return JSON.stringify(Object.entries(o).map(([k,v])=>k+' : '+v[0]+(v.length>1?' … '+v[v.length-1]:'')))})()`);console.log(JSON.parse(L).join('\n'));
  await p.ev(`(location.hash='#settings',1)`);await sleep(250);await p.ev(`(sgOpen('gen')||1)`).catch(()=>{});await sleep(150);const B=await p.evaluate(()=>[...document.querySelectorAll('[data-ab]')].map(e=>e.dataset.ab+':'+e.textContent.trim()));console.log('عن التطبيق:',B);
  for(const k of ['share','rate','tg','fb','mail']){const e=await p.$(`[data-ab="${k}"]`);if(!e){console.log('مفيش',k);continue}await p.evaluate(()=>{window.__calls.length=0});await p.evaluate(k=>document.querySelector(`[data-ab="${k}"]`).click(),k);await sleep(200);const c=await calls(p,/./);ok(c.length>0,'«'+k+'» اشتغل',c);console.log(k,JSON.stringify(c.slice(-1)).slice(0,260))}
  ok(!x.errs.length,'من غير أخطاء',x.errs);await x.ctx.close()}));
 await Promise.all(P);await b.close();sv.close();await H.done()})();
