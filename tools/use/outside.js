/* العدّاد باللمس الحقيقي، البطاقات بتتنقل لوحدها، سجل اللمس، طقّة العدّ، المشاركة لما الهاتف يرفض، روابط بره، «الإعدادات» من صفحة تانية والرجوع */
const L=require('./lib.js'),{H}=L,{SEED,PHONE,extras}=require('../looks.js');const{sleep}=H;
const ok=H.ok;
(async()=>{const b=await H.chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),sv=await H.serve(process.env.WWW||H.NEW,0,extras());
 const open=async(o={})=>{const ctx=await L.ctx(b,o.w||390,o.h||844);const x=await H.open(b,sv.url,{ctx,w:o.w||390,h:o.h||844,init:PHONE+(o.init||''),R:o.R,ls:{...H.base,ui:{addr:o.add||'m',nm:'أحمد',dy:0,dyw:'off',theme:'awbah',nisa1:1,...(o.ui||{})},dySeen:'2099-01-01',geoLater:'9999999999999',...(o.ls||{})}});x.t=await L.touch(ctx,x.p);x.dl=[];x.p.on('dialog',d=>{x.dl.push(d.message());d.accept().catch(()=>{})});return x};
 const one=async f=>{try{await f()}catch(e){ok(false,'CRASH '+String(e&&e.stack||e).split('\n').slice(0,4).join(' | '))}};const P=[];
 const mid=async(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);e.scrollIntoView({block:'center',inline:'center'});const r=e.getBoundingClientRect();return[r.left+r.width/2,Math.min(r.top+r.height/2,innerHeight-120)]},s);
 const calls=(p,re)=>p.evaluate(re=>(window.__calls||[]).filter(c=>new RegExp(re).test(c[0])),re.source);
 /* العدّاد باللمس */
 P.push(one(async()=>{const x=await open(),{p,t}=x;await sleep(700);await p.ev(`(A.cat='sabah',A.left=null,location.hash='#adhkar',1)`);await sleep(400);
  const i=await p.ev(`zl('sabah').findIndex(z=>z.n>=3&&!zParts(z.t))`),n0=await p.ev(`A.left[${i}]`);console.log('الذكر رقم',i,'عدده',n0);const S=`[data-z="${i}"]`,left=()=>p.ev(`A.left[${i}]`);
  let[cx,cy]=await mid(p,S);await t.tap(cx,cy);await sleep(400);ok(await left()===n0-1,'دوسة = عدّة واحدة',await left());
  [cx,cy]=await mid(p,S);await t.move([[cx,cy]],[[cx+9,cy+9]],120,4);await sleep(400);ok(await left()===n0-2,'دوسة وصباعه اتحرّك ١٢ بكسل: اتعدّت مرة',await left());
  if(n0>=100||n0-2>=1){[cx,cy]=await mid(p,S);await t.tap(cx,cy,1700);await sleep(500);const l=await left();ok(l>=n0-3,'ضغطة طويلة: مش أكتر من عدّة',l)}
  const l1=await left();[cx,cy]=await mid(p,S);await t.move([[cx,cy]],[[cx,cy-160]],200,8);await sleep(500);ok(await left()===l1,'سحب القايمة: ما بيعدّش',await left());
  const j=await p.ev(`A.left.findIndex((n,k)=>k>${i}&&n>=7)`);if(j>=0){const a=await p.ev(`A.left[${j}]`);[cx,cy]=await mid(p,`[data-z="${j}"]`);for(let k=0;k<5;k++){await t.tap(cx,cy,25);await sleep(70)}await sleep(500);ok(await p.ev(`A.left[${j}]`)===a-5,'٥ دوسات ورا بعض بسرعة = ٥',[a,await p.ev(`A.left[${j}]`)])}
  /* إلغاء اللمس من النظام: حركة صغيرة = عدّة، كبيرة = لأ */
  const l2=await left();if(l2>0){[cx,cy]=await mid(p,S);await t.raw('touchStart',[{x:cx,y:cy,id:0}]);await sleep(30);await t.raw('touchCancel',[]);await sleep(400);console.log('إلغاء من النظام:',l2,'←',await left())}
  /* سجل اللمس */
  for(let k=0;k<5;k++){await p.evaluate(()=>document.querySelector('.zct').click());await sleep(40)}await sleep(150);ok(x.dl.some(d=>/سجل اللمس/.test(d)&&/عدّ/.test(d)),'٥ دوسات على العدّاد بتعرض السجل',x.dl);
  ok(!x.errs.length,'من غير أخطاء',x.errs);await x.ctx.close()}));
 /* البطاقات */
 P.push(one(async()=>{const x=await open({ui:{zv:'cards',fxt:1}}),{p,t}=x;await sleep(700);await p.evaluate(()=>{window.__osc=0;const A=window.AudioContext||window.webkitAudioContext,o=A.prototype.createOscillator;A.prototype.createOscillator=function(){window.__osc++;return o.call(this)}});
  await p.ev(`(A.cat='sabah',A.left=null,location.hash='#adhkar',1)`);await sleep(400);const i=await p.ev(`zl('sabah').findIndex(z=>z.n===1&&!zParts(z.t))`);
  const cur=()=>p.evaluate(()=>{const a=document.querySelector('#aList'),c=a.getBoundingClientRect(),m=c.left+c.width/2;return[...a.children].findIndex(e=>{const r=e.getBoundingClientRect();return r.left<=m&&r.right>=m})});
  const[cx,cy]=await mid(p,`[data-z="${i}"]`);await sleep(300);const a=await cur();await t.tap(cx,cy);await sleep(1300);const z=await cur();ok(a===i&&z===i+1,'خلّص ذكر: البطاقة بتتنقل للي بعده',[i,a,z]);ok(await p.evaluate(()=>window.__osc)>0,'طقّة العدّ شغّالة (اختيارية)');
  /* آخر بطاقة */
  const n=await p.ev('A.left.length');await p.ev(`(A.left=A.left.map((v,k)=>k===${n-1}?1:0),aSave(),renderAdhkar(),1)`);const[ex,ey]=await mid(p,`#aList .zw:last-child`);await sleep(300);await t.tap(ex,ey);await sleep(900);ok(await p.ev('A.left.every(v=>v===0)'),'وآخر ذكر');ok(/تقبّل الله منك/.test(await p.innerText('#aHead')),'والتهنئة');
  ok(!x.errs.length,'البطاقات: من غير أخطاء',x.errs);await x.ctx.close()}));
 /* المشاركة: الهاتف رفض، قفلها بنفسه، مفيش إضافة */
 for(const[n,R,clip,want]of[['قفلها بنفسه',"Promise.reject(Error('Share canceled'))",1,/^$/],['الهاتف رفض والنسخ شغّال',"Promise.reject(Error('boom'))",1,/تم نسخ النص/],['والنسخ ممنوع كمان',"Promise.reject(Error('boom'))",0,/تعذّرت المشاركة/]])for(const add of['m','f'])P.push(one(async()=>{
  const x=await open({add,init:`;window.__R['Share.share']=()=>${R};Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>{window.__cp=t;return ${clip?'Promise.resolve()':"Promise.reject(Error('no'))"}}}});`}),{p}=x;await sleep(700);
  await p.ev(`(shareTxt('نص للتجربة ٣'),1)`);await sleep(250);const m=x.dl.join('|');ok(want.test(m),n+' ('+add+')',m);if(m)console.log('   ',add,m);if(add==='f'&&/الصقه في/.test(m))ok(false,'بصيغة المذكر لبنت',m);await x.ctx.close()}));
 /* روابط بره */
 P.push(one(async()=>{const x=await open({init:`;window.__op=[];window.open=(u)=>{window.__op.push(u);return null};window.__R['AwbahNative.openLink']=()=>Promise.resolve({opened:false});window.__R['AwbahNative.openUpdate']=()=>Promise.reject(Error('no'));`}),{p}=x;await sleep(700);
  await p.ev(`(location.hash='#settings',1)`);await sleep(250);for(const k of['tg','fb','rate']){await p.evaluate(k=>{window.__op.length=0;document.querySelector(`[data-ab="${k}"]`).click()},k);await sleep(120);const o=await p.evaluate(()=>window.__op.slice());ok(o.length===1&&/^https:/.test(o[0]),k+': الهاتف ما فتحش: المتصفح بيفتح',o)}
  /* رابط «المزيد في الإعدادات» من تبويب الصلاة، والرجوع بيرجّع له */
  for(const[v,s]of[['alarms','prayer'],['tadhkirat','rem']]){await p.ev(`(location.hash='#${v}',1)`);await sleep(300);const h=await p.evaluate(()=>{const e=[...document.querySelectorAll('.view.on .stlink,.view.on a[data-stg]')].find(e=>e.getClientRects().length);if(!e)return null;e.click();return e.dataset.stg});if(!h){console.log('مفيش رابط في',v);continue}await sleep(700);
   const st=await p.evaluate(()=>[location.hash,document.querySelector('#v-settings').className,[...document.querySelectorAll('#v-settings .stgp[open]')].map(e=>e.dataset.sg).join()]);ok(st[0]==='#settings'&&/sg1/.test(st[1])&&st[2]===h,v+': الرابط بيفتح القسم لوحده',st);
   await p.click(`#v-settings .stgp[data-sg="${h}"]>summary`);await sleep(400);ok(await p.evaluate(()=>location.hash)==='#'+v,'والرجوع من عنوان القسم بيرجّع للصفحة',await p.evaluate(()=>location.hash));
   await p.evaluate(()=>[...document.querySelectorAll('.view.on .stlink,.view.on a[data-stg]')].find(e=>e.getClientRects().length).click());await sleep(700);await p.evaluate(()=>window.__L.backButton.forEach(f=>f({canGoBack:true})));await sleep(400);ok(await p.evaluate(()=>location.hash)==='#'+v,'وزرار الرجوع في الهاتف كمان',await p.evaluate(()=>location.hash+' '+document.querySelector('#v-settings').className))}
  ok(!x.errs.length,'الروابط: من غير أخطاء',x.errs);await x.ctx.close()}));
 /* الاشتراكات: مدة غير معتادة، دفعة واحدة، آخر قبل أول، وكلمة مرور والخزنة مقفولة */
 P.push(one(async()=>{const x=await open(),{p}=x;await sleep(700);await p.ev(`(location.hash='#subs',1)`);await sleep(300);const T=()=>p.evaluate(()=>document.querySelector('#v-subs').innerText.replace(/\s+/g,' '));
  await p.ev(`(S.subs=[{id:'s1',name:'مدة ٤٥ يوم',start:'2026-12-01',end:'2027-01-15',price:100,cur:'EGP',notify:3},{id:'s2',name:'مدى الحياة',start:'2026-12-01',end:'9999-12-31',price:500,cur:'EGP'},{id:'s3',name:'خلص',start:'2025-12-01',end:'2026-12-01',price:10,cur:'USD'}],S.subs.forEach(x=>put('subs/'+x.id,x,0)),renderSubs(),1)`);await sleep(100);const t=await T();console.log(t.slice(0,700));ok(!/undefined|NaN|null|Invalid/.test(t),'الكروت سليمة',t.slice(0,400));
  await p.evaluate(()=>{document.querySelector('#subForm').open=true});await sleep(60);const set=o=>p.evaluate(o=>{const f=document.querySelector('#sf');for(const k in o){f.elements[k].value=o[k];f.elements[k].dispatchEvent(new Event('change',{bubbles:true}))}},o),go=async()=>{await p.click('#sfBtn');await sleep(200)},L=()=>p.ev('S.subs.length');
  const n0=await L();await set({name:'نهاية قبل البداية',dur:'0',start:'2026-12-20'});await set({end:'2026-12-01'});await go();ok(await L()===n0,'نهاية قبل البداية: ما بيتحفظش');
  await set({end:'2027-02-03',pw:'سر١٢٣'});await p.locator('#sf [name=price]').pressSequentially('٤٩');const pv=await p.ev(`sf.elements.price.value`);ok(pv==='٤٩','السعر بأرقام عربية من لوحة المفاتيح',pv);await go();let m=await p.evaluate(()=>document.querySelector('#sfMsg').textContent);ok(await L()===n0&&/فعّل كلمة المرور الرئيسية أولًا/.test(m),'كلمة مرور من غير خزنة: رسالة وما بيتحفظش',m);
  await p.ev(`(V.cfg={salt:'x',ver:'y'},1)`);await go();m=await p.evaluate(()=>document.querySelector('#sfMsg').textContent);ok(await L()===n0&&/افتح كلمات المرور أولًا/.test(m),'والخزنة مقفولة: رسالة وما بيتحفظش',m);
  await set({pw:''});await go();ok(await L()===n0+1&&/٤٩/.test(await T()),'ومن غير كلمة مرور بيتحفظ',await L());ok(!/NaN|undefined|Invalid/.test(await T()),'والكارت الجديد سليم');
  await p.evaluate(()=>{document.querySelector('#subForm').open=true});await set({name:'مدى الحياة ٢',dur:'-1'});await go();const lp=await p.ev(`(()=>{const s=S.subs[S.subs.length-1];return[s.name,s.end,s.perm,s.notify]})()`);ok(lp[2]===1&&lp[1]==='2099-12-31'&&/مدى الحياة ٢/.test(await T()),'اشتراك دائم',lp);
  ok(!x.errs.length,'الاشتراكات: من غير أخطاء',x.errs);await x.ctx.close()}));
 await Promise.all(P);await b.close();sv.close();await H.done()})();
