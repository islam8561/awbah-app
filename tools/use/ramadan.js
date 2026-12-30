/* رمضان كله يوم بيوم، خطة الختمة بكل الأعداد، التراويح، السحور، الجمعة والكهف، حصاد الأسبوع، سنن اليوم، ركن المرأة: السطور اللي ولا تجربة شغّلتها */
const H=require('../upgrade/h.js'),{SEED,PHONE,extras}=require('../looks.js');const{sleep}=H;
const ok=H.ok;
(async()=>{const b=await H.chromium.launch(),sv=await H.serve(process.env.WWW||H.NEW,0,extras());
 const open=(add='m',ls={},w=390)=>H.open(b,sv.url,{w,h:844,init:PHONE+`;if(localStorage.__off)window.__off=+localStorage.__off`,ls:{...H.base,ui:{addr:add,nm:'أحمد',dy:0,dyw:'off',theme:'awbah',nisa1:1},dySeen:'2099-01-01',geoLater:'9999999999999',...ls}});
 /* الانتقال ليوم وساعة: نفس فتحة التطبيق (اليوم الجديد) */
 const at=(p,iso)=>p.ev(`(()=>{const base=new Date('2026-12-23T13:30:00+02:00').getTime();window.__off=0;const n=Date.now();window.__off=new Date('${iso}').getTime()-n;localStorage.__off=window.__off;return today()})()`);
 const go=async(p,h)=>{await p.ev(`(location.hash='#today',1)`);await sleep(60);await p.ev(`(S.cur=today(),location.hash='#${h}',1)`);await sleep(180);await p.ev(`(route(),S.view==='today'&&renderToday(true),1)`);await sleep(80)};
 const T=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);return e&&!e.hidden&&e.getClientRects().length?e.innerText.replace(/\s+/g,' ').trim():null},s);
 const one=async f=>{try{await f()}catch(e){ok(false,'CRASH '+String(e&&e.stack||e).split('\n').slice(0,3).join(' | '))}};
 const P=[];
 P.push(one(async()=>{const x=await open('m'),p=x.p;await sleep(800);await p.ev(SEED);
  /* أول يوم رمضان ١٤٤٨ في حساب التطبيق */
  const d1=await p.ev(`(()=>{let k=today();for(let i=0;i<90;i++){if(hMonth(k)===9&&hDay(k)===1)return k;k=addD(k,1)}return''})()`);console.log('أول رمضان:',d1);const D=n=>p.ev(`addD('${d1}',${n})`);
  for(const n of [-11,-10,-2,-1]){await at(p,await D(n)+'T12:00:00+02:00');await go(p,'today');const c=await T(p,'#ramCard');await go(p,'ramadan');console.log(n,'|',c,'|',(await T(p,'#ramHead')||'').slice(0,60),'|',(await T(p,'#khCard')||'').slice(-60))}
  await at(p,await D(0)+'T12:00:00+02:00');await go(p,'ramadan');
  ok(/وِرد اليوم ١/.test(await T(p,'#khCard'))&&/صفحة ١ إلى ٢١/.test(await T(p,'#khCard'))&&/في ٣٠ يومًا · /.test(await T(p,'#khCard')),'أول يوم: الجزء الأول (١ لـ٢١) والختمة في ٣٠ يوم',await T(p,'#khCard'));
  await p.click('[data-khdone]');await sleep(60);ok(/✓ أتممته/.test(await T(p,'#khCard'))&&/أنجزت يومًا واحدًا/.test(await T(p,'#khCard')),'أتممت ورد اليوم',await T(p,'#khCard'));await p.click('[data-khdone]');await sleep(60);ok(/لم تبدأ بعد/.test(await T(p,'#khCard')),'وإلغاؤه');await p.click('[data-khdone]');
  await p.click('[data-qit]');await p.click('[data-qiq]');await sleep(60);ok(/ليلة تراويح · ليلة قيام/.test((await T(p,'#qiCard')))||/ليلة تراويح/.test(await T(p,'#qiCard')),'التراويح والقيام',await T(p,'#qiCard'));console.log((await T(p,'#qiCard')).slice(0,140));await p.click('[data-qiq]');await sleep(50);ok(/لم تُسجّل قيامًا/.test(await T(p,'#qiCard')),'إلغاء القيام');
  /* كل يوم: الكارت الرئيسي والورد */
  await p.ev(`(khCfg().done={},ramSave(),1)`);/* الخطة باليوم لمن ما سجّلش؛ والتوزيع بعد الأيام الفايتة في ramadan-day.js */const seen=[];for(const pg of [20,10,5,40,60,7]){await p.ev(`(khCfg().p=${pg},ramSave(),1)`);const o=[];for(let d=1;d<=30;d++){await at(p,await D(d-1)+'T15:00:00+02:00');await p.ev(`(S.cur=today(),renderRamadan(),renderKh(),1)`);const t=await T(p,'#khCard'),m=t&&t.match(/وِرد اليوم (\S+)( · الختمة \S+)? صفحة (\S+)(?: إلى (\S+))?/);o.push(m?m[3]+(m[4]?'-'+m[4]:'')+(m[2]?'*':''):'؟')}seen.push(pg+': '+o.join(' '))}console.log(seen.join('\n'));
  ok(!/٦٠٤ ٦٠٤/.test(seen.join(' ')),'بعد آخر صفحة الورد ما بيقفش على ٦٠٤',seen.filter(s=>/٦٠٤ ٦٠٤/.test(s)).join('\n').slice(0,300));
  /* عدد صفحات غلط */
  await go(p,'ramadan');for(const[v,e]of[['0',7],['61',7],['',7],['٣٠',30],['60',60]]){await p.fill('#khP','');await p.evaluate(v=>{const e=document.querySelector('#khP');e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},v==='٣٠'?'30':v);await sleep(40);ok(await p.ev('RM.kh.p')===e,'عدد الصفحات «'+v+'» → '+e,await p.ev('RM.kh.p'))}
  await p.click('[data-khp="10"]');await sleep(40);ok(await p.ev('RM.kh.p')===10,'نصف جزء');
  await at(p,await D(11)+'T15:00:00+02:00');await go(p,'ramadan');await p.click('[data-khopen]');await sleep(900);ok(await p.ev('Q.page')===111&&await p.ev('S.view')==='quran','«افتح المصحف» بيفتح ورد اليوم',[await p.ev('Q.page'),await p.ev('S.view')]);
  await p.ev(`(topClose(),location.hash='#ramadan',1)`);await sleep(300);
  /* كل يوم في القايمة + عنصر من المستخدم */
  await p.ev(`(document.querySelector('#ramF').closest('details').open=true,1)`).catch(()=>{});await p.fill('#ramF [name=t]','زيارة <i>الجيران');await p.selectOption('#ramD','12');await p.click('#ramBtn');await sleep(120);ok(/زيارة <i>الجيران/.test(await T(p,'#ramList')),'إضافة ليوم ١٢');await go(p,'today');ok(/زيارة <i>الجيران/.test(await T(p,'#ramCard')),'وبتظهر في كارت اليوم',await T(p,'#ramCard'));
  await p.click('#ramCard [data-ram]');await sleep(80);await go(p,'ramadan');ok(/١ من ٣٠ يومًا/.test(await T(p,'#ramHead')),'إنجاز اليوم من الكارت',await T(p,'#ramHead'));
  await p.click('[data-ramrm]');await sleep(60);ok(/زيارة/.test(await T(p,'#ramList')),'الحذف بيسأل الأول');await p.click('[data-ramrm]');await sleep(80);ok(!/زيارة/.test(await T(p,'#ramList')),'والتانية بتحذف');
  /* السحور والإفطار على مدار اليوم */
  const tm=await p.ev(`(()=>{const t=ptimes(today());return [t.fajr,t.maghrib].map(x=>x.getTime()).join()})()`);const[fj,mg]=tm.split(',').map(Number);for(const[n,t]of[['قبل الفجر بدقيقتين',fj-120000],['بعد الفجر بدقيقة',fj+60000],['قبل المغرب بدقيقة',mg-60000],['بعد المغرب بدقيقة',mg+60000]]){await at(p,new Date(t).toISOString());await p.ev(`(renderSm(),1)`);console.log(n,'→',(await T(p,'#smCard')).slice(0,140))}
  /* بعد رمضان */
  await at(p,await D(30)+'T12:00:00+02:00');await go(p,'today');console.log('بعد ٣٠ يوم:',await p.ev(`hMonth(today())+'/'+hDay(today())`),'|',await T(p,'#ramCard'),'|',await T(p,'.sund'));await go(p,'ramadan');console.log((await T(p,'#ramHead')||'').slice(0,90),'|',(await T(p,'#khCard')).slice(-50));
  ok(!x.errs.length,'من غير أخطاء',x.errs);await x.ctx.close()}));
 /* الجمعة: السنن والكهف، وحصاد الأسبوع */
 P.push(one(async()=>{const x=await open('f'),p=x.p;await sleep(800);await p.ev(SEED);await at(p,'2026-12-25T13:00:00+02:00');await go(p,'today');await p.ev(`(alHide&&alHide(),1)`).catch(()=>{});
  await p.ev(`(ARS[today()]='dhuhr',renderToday(true),1)`);await sleep(150);ok(/سنن الجمعة/.test(await T(p,'.psec')),'كارت الجمعة',await T(p,'.psec'));
  const kb=await p.$('[data-rdo="kahf"],[data-frdo="kahf"],[data-rdi="kahf"]');ok(!!kb,'زرار «اقرأها» للكهف');if(kb){await kb.click();await sleep(1500);ok(!await p.evaluate(()=>document.querySelector('#kfSheet').hidden),'الشيت فتح');ok(await p.evaluate(()=>document.querySelectorAll('#kfBody .hza').length)===111,'١١٠ آيات والبسملة',await p.evaluate(()=>document.querySelectorAll('#kfBody .hza').length));
   await p.evaluate(()=>{const c=document.querySelector('#kfCard');c.scrollTop=c.scrollHeight/2});await sleep(150);ok(!await p.ev('day(today()).v.kahf'),'نص السورة: لسه ما اتعلّمتش');await p.evaluate(()=>{const c=document.querySelector('#kfCard');c.scrollTop=c.scrollHeight});await sleep(250);ok(await p.ev('day(today()).v.kahf')===1&&/تمّت قراءة سورة الكهف/.test(await T(p,'#kfEnd')),'آخر السورة: اتعلّمت',await T(p,'#kfEnd'));await p.click('#kfX');await sleep(60)}
  /* حصاد الأسبوع يوم الجمعة */
  await p.ev(`(()=>{const d=S.days[today()]||{d:today(),v:{},note:''};d.v.wird=12;d.v.qiyam=4;d.tb={istg:200,salat:3};S.days[today()]=d;FARD.forEach(f=>{for(let i=0;i<7;i++){const k=addD(today(),-i);if(k>=wkStart(today())){S.days[k]=S.days[k]||{d:k,v:{},note:''};S.days[k].v[f.id]=1}}});for(let i=0;i<7;i++){const k=addD(today(),-i);if(S.days[k])put('days/'+k,S.days[k],0)}localStorage.libRT=JSON.stringify({b:{},d:{[today()]:4000}});return 1})()`);await go(p,'today');const hv=await T(p,'#hvCard');ok(/من الجمعة ١٨ إلى الخميس ٢٤ ديسمبر/.test(hv||'')&&/صلّيتِ/.test(hv||''),'كارت الحصاد: الأسبوع اللي خلص',hv);
  await p.click('#hvCard [data-hvopen]');await sleep(250);const hb=await T(p,'#hvBody');console.log(hb);ok(await p.ev('S.view')==='harvest'&&/صلاة في وقتها/.test(hb)&&/الصلاة في وقتها يومًا بيوم/.test(hb),'صفحة الحصاد',hb);
  ok(await p.evaluate(()=>document.querySelectorAll('.hvx i,.hvx>*').length>=7),'سبع أعمدة');await p.click('#hdBack');await sleep(200);ok(await p.ev('S.view')==='today','السهم بيرجّع للمحاسبة');
  await p.click('#hvCard [data-hvsh]');await sleep(1500);ok(!await p.isHidden('#hvSheet')&&/^(blob|data):/.test(await p.getAttribute('#hvPv','src')||''),'المشاركة: معاينة الصورة');const s1=await p.getAttribute('#hvPv','src');await p.click('#hvNum');await sleep(900);ok(await p.ev('UI.hvn')===0&&await p.getAttribute('#hvPv','src')!==s1,'من غير أرقام: الصورة بتتغيّر');await p.click('#hvNum');await p.ev('(hvShut(),1)');
  await p.click('[data-hvx]');await sleep(60);ok(await T(p,'#hvCard')===null,'«×» بتخفيه');await go(p,'today');ok(await T(p,'#hvCard')===null,'وبيفضل مخفي');
  await at(p,'2027-01-02T10:00:00+02:00');await go(p,'today');ok(await T(p,'#hvCard')===null,'السبت: مفيش كارت');await p.ev(`(hvOpen('2026-12-25'),1)`);await sleep(250);ok(/ديسمبر/.test(await T(p,'#hdSub')||'')&&!/undefined|NaN/.test(await T(p,'#hvBody')||''),'أسبوع آخر السنة',await T(p,'#hdSub'));
  ok(!x.errs.length,'من غير أخطاء',x.errs);await x.ctx.close()}));
 /* سنن اليوم على سنة هجرية كاملة، و«؟» */
 P.push(one(async()=>{const x=await open('m'),p=x.p;await sleep(800);
  const y=JSON.parse(await p.ev(`(()=>{const o={};let k='2027-01-01';for(let i=0;i<360;i++){const s=sunDay(k);const z=[hMonth(k)+'/'+hDay(k),s.f.join('+'),s.ashr?'عشر':'',s.noFast?'ممنوع':''].filter(Boolean).join(' ');if(s.f.some(f=>!/^(الاثنين|الخميس|الأيام البيض|الست من شوال)$/.test(f))||s.ashr||s.noFast&&hMonth(k)!==9)o[k]=z;k=addD(k,1)}return JSON.stringify(o)})()`));console.log(Object.entries(y).map(([k,v])=>k+' '+v).join('\n'));
  const ar=Object.entries(y).find(([k,v])=>/يوم عرفة/.test(v)),as=Object.entries(y).find(([k,v])=>/عشر/.test(v));
  for(const[k,re]of[[ar&&ar[0],/صيام اليوم يوم عرفة/],[as&&as[0],/أكثِر من العمل الصالح/]]){if(!k)continue;await at(p,k+'T12:00:00+03:00');await go(p,'today');ok(re.test(await T(p,'.sund')||''),'كارت سنن اليوم '+k,await T(p,'.sund'));await p.click('.sund .qb');await sleep(80);ok(/رواه/.test(await T(p,'.sund .info')||''),'«؟» فيها الحديث وسنده',await T(p,'.sund .info'));await p.ev(`(OPEN.delete('sun_day'),1)`)}
  /* صلاة من غير أعمال */
  await p.ev(`(()=>{S.cfg.hidden=allItems().filter(i=>i.s==='p_asr').map(i=>i.id);ARS[today()]='asr';renderToday(true);return 1})()`);console.log('كارت العصر من غير أعمال:',await T(p,'.psec'));
  ok(!x.errs.length,'من غير أخطاء',x.errs);await x.ctx.close()}));
 /* ركن المرأة: رسايل وحالات طويلة، والقسم من غير ملفه */
 P.push(one(async()=>{const x=await open('f'),p=x.p;p.on('dialog',d=>d.accept());await sleep(800);const k=n=>p.ev(`addD(today(),${n})`);
  await p.ev(`(UD.log=[{s:addD(today(),-60),e:addD(today(),-53)},{s:addD(today(),-20),e:null}],udSave(),1)`);await go(p,'nisa');ok(/طالت المدة/.test(await T(p,'#udTrack')),'عذر أطول من ١٥ يوم');await p.ev(`(UD.log[1].n=1,1)`);await go(p,'nisa');ok(!/طالت المدة/.test(await T(p,'#udTrack')),'النفاس لحد ٤٠');
  await p.evaluate(()=>document.querySelector('#udEd').open=true);await p.fill('#udE0','');await p.click('[data-ud="edr"][data-i="0"]');await sleep(80);ok(/تأكدي من التاريخين/.test(await T(p,'#udTrack')),'تعديل بتاريخ فاضي',await T(p,'#udEd'));ok(await p.evaluate(()=>document.querySelector('#udEd').open),'والقايمة فضلت مفتوحة');
  await p.fill('#udE0',await k(-10));await p.click('[data-ud="edr"][data-i="0"]');await sleep(80);ok(/يتداخلان/.test(await T(p,'#udTrack')),'تداخل',await T(p,'#udEd'));ok(await p.inputValue('#udE0')===await k(-10),'والمكتوب فضل');
  await p.click('[data-ud="delr"][data-i="0"]');await sleep(80);ok(await p.ev('UD.log.length')===1,'حذف مرة');
  await p.click('[data-ud="end"]');await sleep(80);ok(/تذكير بالغسل/.test(await T(p,'#udTrack')),'الطهر');await go(p,'today');ok(/لديكِ تذكير خاص/.test(await T(p,'#udCard')||''),'كارت الرئيسية',await T(p,'#udCard'));await go(p,'nisa');await p.click('[data-ud="gh"]');await sleep(60);
  await p.click('[data-ud="qadd"]');await sleep(50);await p.click('[data-ud="qadd"]');await sleep(50);await p.click('[data-ud="qdone"]');await sleep(50);await p.click('[data-ud="qsub"]');await sleep(50);ok(/تقبّل الله منكِ/.test(await T(p,'#udTrack')),'القضاء خلص',(await T(p,'#udTrack')).slice(-260));
  await p.click('[data-udhome]');await sleep(50);ok(await p.ev('UI.udHome')===0,'إخفاء السطر من الرئيسية');
  for(const o of await p.$$('[data-nso]')){await o.click().catch(()=>{});break}ok(!x.errs.length,'من غير أخطاء',x.errs);await x.ctx.close();
  const y=await open('f'),q=y.p;await y.ctx.route('**/nisa.json',r=>r.abort());await sleep(600);await go(q,'nisa');ok(/تعذّر تحميل القسم/.test(await T(q,'#nsList')||''),'من غير الملف: رسالة',await T(q,'#nsList'));await y.ctx.unroute('**/nisa.json');await go(q,'today');await go(q,'nisa');ok(!/تعذّر/.test(await T(q,'#nsList')||''),'ولما يرجع بيتحمّل');await y.ctx.close()}));
 await Promise.all(P);await b.close();sv.close();await H.done()})();
