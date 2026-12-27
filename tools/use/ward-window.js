/* مبالغ الصدقة بكل العملات على كل مقاس + كل زراير «ورد مشترك» اللي ما بتحتاجش نت */
const H=require('../upgrade/h.js'),{SEED,PHONE,extras}=require('../looks.js');const{sleep}=H;
const ok=H.ok;
(async()=>{const b=await H.chromium.launch(),sv=await H.serve(process.env.WWW||H.NEW,0,extras());
 const open=(w,z,add='m')=>H.open(b,sv.url,{w,h:760,init:PHONE,ls:{...H.base,ui:{addr:add,nm:'أحمد',dy:0,dyw:'off',theme:'awbah',sc:z},dySeen:'2099-01-01',geoLater:'9999999999999'}});
 const ME=`GR.me=[{id:'ABCDE12345',t:'الصلاة على النبي ﷺ',k:'count',n:1000,d:0,c:0,own:1,at:Date.now()},{id:'ABCDE12347',t:'صدقة الجمعة',k:'sadaqa',n:0,d:0,c:0,at:Date.now()},{id:'ABCDE12346',t:'ورد غيري',k:'done',n:0,d:0,c:0,at:Date.now(),end:addD(today(),2)}];`;
 await Promise.all([[320,130],[320,100],[360,130],[360,100],[390,130],[412,100]].map(async([w,z])=>{const{p,ctx}=await open(w,z);await sleep(700);
  const r=JSON.parse(await p.ev(`(()=>{${ME}GR.doc={ABCDE12347:{t:'صدقة',k:'sadaqa',m:12345,d:9876,amt:123456789,enc:1200}};const out=[];
   for(const[c]of WJCUR){UI.wcur=c;GR.amt={};renderGr();const B=[...document.querySelectorAll('#grCard .gram .grt')];if(B.length!==8){out.push(c+' عدد '+B.length);continue}
    B[7].click();const C=[...document.querySelectorAll('#grCard .gram .grt')];if(C.filter(x=>x.classList.contains('on')).length!==1||!C[7].classList.contains('on'))out.push(c+' الاختيار');if(document.querySelector('[data-grdone="ABCDE12347"]').disabled)out.push(c+' زرار أتممت مقفول');
    for(const e of C){const g=document.createRange();g.selectNodeContents(e);const q=g.getBoundingClientRect(),k=e.getBoundingClientRect(),L=new Set([...g.getClientRects()].map(x=>Math.round(x.top))).size;if(L>1)out.push(c+' '+e.textContent+' سطرين');if(q.left<k.left+1||q.right>k.right-1)out.push(c+' '+e.textContent+' طالع بره '+Math.round(q.width)+'/'+Math.round(k.width))}
    if(document.documentElement.scrollWidth>innerWidth+1)out.push(c+' تمدد أفقي')}
   return JSON.stringify({out,ex:WJCUR.map(x=>x[0]+':'+wjTiers(x[0]).join('/'))})})()`));
  ok(!r.out.length,`${w}@${z}: ٢١ عملة`,r.out);if(w===412)console.log(r.ex.join('\n'));await ctx.close()}));
 const x=await open(390,100,'f'),p=x.p;await sleep(800);await p.ev(`(()=>{${ME}renderGr();return 1})()`);const T=()=>p.evaluate(()=>document.querySelector('#grCard').innerText),toast=()=>p.evaluate(()=>document.querySelector('#toast').textContent);
 const F=async v=>{await p.fill('#grCard .grcf input',v);await p.click('#grCard .grcf button');await sleep(80);return p.ev(`GR.me[0].c`)};
 console.log('عدد:',JSON.stringify([await F('٣٣'),await F('abc'),await F('0'),await F('-5'),await F('99999'),await F('')]),(await T()).split('\n').slice(0,9).join(' | '));
 /* تحديث حي والمستخدمة بتكتب */
 await p.fill('#grCard .grcf input','١٢');await p.focus('#grCard .grcf input');await p.ev(`(GR.doc.ABCDE12345={t:'x',k:'count',n:1000,m:5,c:500,enc:3},renderGr(),1)`);ok(await p.inputValue('#grCard .grcf input')==='١٢'&&/من ١٬?٠٠٠/.test(await T())&&await p.evaluate(()=>document.activeElement&&document.activeElement.name==='x'),'التحديث الحي ما مسحش اللي بتكتبه');
 await p.fill('#grCard .grcf input','');
 await p.click('[data-grdone="ABCDE12346"]');await sleep(100);ok(/أتممتِه/.test(await T()),'«أتممتُ»',await T());
 await p.click('[data-grtq="ABCDE12346"]');await sleep(80);ok(/دعوتِ لهم/.test(await T()),'الدعاء');
 await p.click('[data-grcur]');await sleep(60);await p.selectOption('#grCurSel','KWD');await sleep(60);ok(await p.ev('UI.wcur')==='KWD'&&/دينار كويتي/.test(await T()),'تغيير العملة',await T());
 await p.click('[data-gram]');await sleep(50);ok(!await p.evaluate(()=>document.querySelector('[data-grdone="ABCDE12347"]').disabled),'اختيار المبلغ بيفتح الزرار');
 console.log('المبالغ بالدينار الكويتي:',await p.evaluate(()=>[...document.querySelectorAll('.gram .grt')].map(e=>e.textContent)));
 await p.click('[data-grdone="ABCDE12347"]');await sleep(80);console.log('المبلغ المخزّن بالسنت:',await p.ev(`GR.me[1].a`));
 /* الشيت */
 await p.click('[data-gropen]');await sleep(80);await p.click(`[data-grpk="${await p.ev('GRP0.length')}"]`);await sleep(50);await p.click('#grGo');await sleep(60);ok(/اكتبي اسم الورد/.test(await p.textContent('#grBody')),'من غير اسم');
 await p.fill('#grT','ورد <b>اختبار');await p.selectOption('#grK','count');await sleep(60);await p.click('#grGo');await sleep(60);ok(/العدد من ١ إلى مليون/.test(await p.textContent('#grBody'))&&await p.inputValue('#grT')==='ورد <b>اختبار','من غير عدد: الاسم بيفضل',await p.textContent('#grBody'));
 await p.fill('#grN','٥٠٠');await p.click('[data-gre="6"]');await p.click('[data-grm="join"]');await sleep(50);await p.click('[data-grm="new"]');await sleep(50);ok(await p.inputValue('#grN')==='٥٠٠'&&await p.getAttribute('[data-gre="6"]','aria-pressed')==='true'&&await p.inputValue('#grT')==='ورد <b>اختبار','التنقل بين التبويبين ما ضيّعش المكتوب',[await p.inputValue('#grN'),await p.ev('GR.ui.end')]);
 await p.click('#grGo');await sleep(1500);ok(/الاتصال بالإنترنت|حدثت مشكلة/.test(await p.textContent('#grBody'))&&await p.isEnabled('#grGo'),'من غير نت: رسالة والزرار شغال',await p.textContent('#grBody'));
 await p.click('[data-grm="join"]');for(const c of ['','ABC','ABCDE-FGH2','كلام']){await p.fill('#grCode',c);await p.click('#grJoinB');await sleep(50);ok(/عشرة أحرف/.test(await p.textContent('#grBody')),'رمز غلط «'+c+'»',await p.textContent('#grBody'))}
 console.log('رمز من رسالة:',await p.ev(`grCodeOf('دعوة إلى وردٍ: «x»، حتى 5 يناير.\\nافتح تطبيق… الرمز: abcde-fgh23\\nولا يظهر…')`),await p.ev(`grCodeOf('ABCDEFGH23')`),await p.ev(`grCodeOf('abcde fgh٢٣')`));
 await p.click('#grX');ok(await p.isHidden('#grSheet'),'القفل');
 await p.click('[data-grsh="ABCDE12345"]');await sleep(100);const sh=await p.evaluate(()=>(window.__calls||[]).filter(c=>/Share/.test(c[0]||c.m||'')).slice(-1)[0]);console.log('الدعوة:',JSON.stringify(sh).slice(0,700));
 await p.click('[data-grrep]');await sleep(100);console.log('إبلاغ:',await p.evaluate(()=>JSON.stringify((window.__calls||[]).slice(-2)).slice(0,500)));
 await p.click('[data-grx="ABCDE12345"]');await sleep(80);ok(/أُخفي الورد/.test(await toast())&&!/الصلاة على النبي/.test(await T()),'الإخفاء',await toast());ok(!x.errs.length,'من غير أخطاء في الكود',x.errs);await b.close();sv.close();await H.done()})();
