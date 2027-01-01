/* (مراجعة ٢٢ ديسمبر ٢٠٢٦، M09) الحفظ بقى بينبّه اللي بيتابع اللي اتغيّر بس، بدل ما يعيد رسم كل الشاشات مع كل علامة. الفحص ده بيتأكد إن مفيش شاشة بتفضل
   عارضة حاجة قديمة: دوسات عشوائية ثابتة البداية على كل شاشة، وبعد كل دوسة وحفظ:
     ١) اللي ظاهر = اللي كان هيظهر لو كل المتابعين اتنبّهوا (S.db.L._tell())
     ٢) كل تالت دوسة بتتفتح شاشة تانية ويتعمل عليها نفس الفحص (الشاشات بتترسم وهي داخلة في route)
     ٣) اللي اتبعت للهاتف (المواقيت والتنبيهات والودجت) = الحالي
   اللي بيتشال قبل المقارنة: العدّادات اللي بتتحرك مع الوقت، ورسايل بتظهر مرة، وسؤال «تأكيد؟». وخانات الكتابة ما بتتقارنش (إعادة الرسم هي اللي كانت بتضيّع اللي المستخدم كاتبه).
   وقبلهم جدول ثابت: كل نوع سجلات اتغيّر من بره الشاشة (جهاز تاني) × كل شاشة، مرة والشاشة مفتوحة ومرة قبل ما تتفتح. ده اللي بيمسك لو route بطّلت ترسم الشاشة وهي داخلة.
   node tools/fresh.js [شاشات بفاصلة أو all] [ثواني الدوس، ٣٠. و٠ = الجدول بس] [رقم البداية، ١] */
const H=require('./upgrade/h.js'),{sleep}=H;
const ALL=['today','quran','adhkar','sebha','alarms','qibla','tadhkirat','hifz','nisa','ramadan','shukr','subs','tasks','settings','library','listen'];
const VIEWS=!process.argv[2]||process.argv[2]==='all'?ALL:process.argv[2].split(','),MS=(process.argv[3]===undefined?30:+process.argv[3])*1000,SEED=+process.argv[4]||1;
const DB={'subs/s1':{name:'نت',price:'100',cur:'EGP',start:'2026-01-01',end:'2027-01-20',dur:12,ns:1,notify:3,_t:1},'notes/n1':{title:'محاضرة',st:'todo',kind:'فيديو',tot:3,dn:1,t:'2026-12-01T00:00:00.000Z',_t:1},
  'alarms/a1':{label:'دواء',time:'08:30',rep:'daily',days:[],on:true,_t:1},'config/items':{hidden:[],targets:{},custom:[{id:'c1',l:'مهمة',s:'tasks',k:'check'}],_t:1},
  'config/khatmat':{list:[{id:'k1',n:'ختمة',u:'j',fu:1,bu:30,f:1,b:604,d:30,days:null,sh:false,t:'21:30',p:5,st:'2026-12-20',done:null,c:1}],a:'k1',_t:1}};
const INIT=`(()=>{const D=Date;let off=0;window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off)}static now(){return D.now()+off}};off=new D('2026-12-23T10:00:00+02:00').getTime()-D.now();
  window.open=()=>null;window.confirm=()=>true;window.alert=()=>{};window.prompt=()=>null})()`;
/* تغيير ظاهر في مستند، زي ما بيوصل من الحساب: بنفس طريق syncStart (_put و_del) */
const CHG=`window.__K='day yday subs alarms notes items custom ui prayer quran khatmat nisa ramadan tasks tally hifz vault library'.split(' ');window.__chg=(K,N)=>{const R=S.db.L._raw(),T=today(),od=N%2,c=(k,o)=>['config/'+k,{...JSON.parse(JSON.stringify(R['config/'+k]||{})),...o}];
  const[p,d]={day:()=>['days/'+T,{...(R['days/'+T]||{}),d:T,v:{p_fajr:od?2:1,p_dhuhr:od?1:2,c1:od},tb:{subhan:30+N}}],yday:()=>['days/'+addD(T,-1),{d:addD(T,-1),v:{p_fajr:2,p_dhuhr:2,p_asr:2,p_maghrib:2,p_isha:od?2:0},tb:{subhan:N}}],
   subs:()=>['subs/x2',{name:'غاز '+N,price:String(50+N),cur:'EGP',start:'2026-01-01',end:od?'2026-12-24':'2027-03-01',dur:12,ns:1,notify:3}],alarms:()=>['alarms/x2',{label:'موعد '+N,time:od?'14:00':'11:00',rep:'daily',days:[],on:true}],
   notes:()=>['notes/x2',{title:'درس '+N,st:'todo',kind:'فيديو',tot:9,dn:N%9,t:'2026-12-02T00:00:00.000Z'}],items:()=>c('items',{hidden:od?['p_fajr']:[],custom:[{id:'c1',l:'مهمة '+N,s:'tasks',k:'check'}],targets:{}}),
   custom:()=>c('custom',{adhkar:[{id:'z1',cat:'sabah',t:'ذكر '+N,n:3,s:''}],tasbih:[{id:'t1',t:'تسبيح '+N}]}),ui:()=>c('ui',{...UI,num:od?'lat':'ar',nm:'اسم'+N,nn:0,nms:'u',lib:UI.lib}),prayer:()=>c('prayer',{...PR,adj:{fajr:od?3:0,dhuhr:od?4:0},iq:od?1:0,on:od}),
   quran:()=>c('quran',{page:40+N,mark:40+N}),khatmat:()=>c('khatmat',{list:[{...(KH.list[0]||{}),id:'k1',n:'ختمة '+N,p:20+N}],a:'k1'}),nisa:()=>c('nisa',{log:[{s:addD(T,-90),e:addD(T,-84)},...(od?[{s:addD(T,-2)}]:[{s:addD(T,-30),e:addD(T,-24)}])],qa:{1447:N%7},qd:{},gh:null}),
   ramadan:()=>c('ramadan',{done:{1448:{1:1,...(od?{2:1}:{})}},custom:[{id:'r9',d:1,t:'عمل '+N}],sm:{s:od,i:1}}),tasks:()=>c('tasks',{days:{[T]:{t:[{id:'q1',t:'مهمة '+N,d:od}],p:['','','','',''],pd:[0,0,0,0,0],g:[],n:'',w:N%8,cel:0}},hb:[{id:'h1',n:'عادة '+N}],pf:{}}),
   tally:()=>c('tally',{all:9000+N,az:500+N,sb:400+N,by:{subhan:400+N}}),hifz:()=>c('hifz',{plan:{s:114,a:1,b:6,per:1,done:N%6,start:T},wrong:{},ok:N,bad:od,days:N%9,last:T}),vault:()=>['config/vault',od?{salt:'AAAA',check:'AAAA'}:null],
   library:()=>['config/library',{...libCloudData(),quotes:[{id:'lq1',t:'اقتباس '+N,b:'كتاب',p:3,k:'q',at:Date.now()+N,u:Date.now()+N}],at:Date.now()+N}]}[K]();
  if(d)S.db.L._put([[p,{...d,_t:Date.now()+N}]]);else S.db.L._del([p])}`;
/* جوّه الصفحة: لقطة من الشاشة المفتوحة والأشرطة، ومقارنة قبل وبعد تنبيه الكل */
const PAGE=()=>{const Z=/جارٍ الفحص/,q=ms=>new Promise(r=>setTimeout(r,ms)),on=()=>document.querySelector('.view.on');
  /* العدّادات بالأرقام العربي والإنجليزي، حتى لو الكلام اللي بعدها لازق فيها: الدقيقة ممكن تتغيّر بين الصورتين */
  const nm=t=>t.replace(/[\uE000-\uF8FF\uFB50-\uFDFF]/g,'').replace(/\s+/g,' ').replace(/(بعد|مضى|مضت|بقي|متبقٍّ|منذ)( على (أذان|إقامة)( صلاة)? \S+)?\s*[٠-٩\d]+(:[٠-٩\d]+)+/g,'#').replace(/بقي على الإفطار: [^<·\n]{1,40}?(?:دقيقة|دقائق|دقيقتان|ساعة|ساعات|ساعتان)(?: و(?:[٠-٩\d]+ )?(?:دقيقة|دقائق|دقيقتان))?/,'#').replace(/انقطع الاتصال[^…]*…|يصل الإشعار الحقيقي إلى هاتفك فورًا\.|تعذّر إرسال الإشعار الآن، حاولي? مرة أخرى\.|تعذّر الحفظ[^.]*\.[^.]*\.|✓ الأذان التجريبي بعد دقيقة.*?الشاشة/g,'')
    .replace(/(بعد|مضى على [^٠-٩\d]{3,30}?|منذ|بقي|متبقٍّ) (?=\S*(ساع|دق|ثان|[٠-٩\d]))(و?([٠-٩\d]+ )?(ساعتين|ساعتان|ساعات|ساعة|دقيقتين|دقيقتان|دقائق|دقيقة|ثانية|ثوانٍ)\s*)+/g,'$1 # ').replace(/تعذّر (تحميل|تشغيل)[^.]{3,40}، حاول بعد قليل\./g,'').replace(/\s+/g,' ').trim();
  /* «محدد» لقارئ الشاشة بتتكتب مع أول رسمة بعد أي تغيير (ariaSel): الجهاز المزحوم كان بيتصوّر قبلها فتطلع فرق مش موجود */const sn=()=>{try{__ev('ariaT&&(cancelAnimationFrame(ariaT),ariaSel())')}catch(e){}const o={};[on(),...document.querySelectorAll('#bnav,.tabs,.top')].filter(Boolean).forEach(e=>{const c=e.cloneNode(true);c.querySelectorAll('.ptl,#save,#iqLeft,#iqLeft2,script,style,[role=alert]').forEach(z=>z.remove());
      /* زرار بيسأل «هل أنت متأكد؟» بيتقارن بكلامه الأصلي (askSure شايله في data-o): السؤال بيتلغي أول ما الشاشة تترسم */
      c.querySelectorAll('button[data-o]').forEach(z=>{if(/^\s*(تأكيد؟|هل أنتِ? متأكدة?؟.*)\s*$/.test(z.textContent))z.innerHTML=z.dataset.o});
      o[e.id||e.className]=[nm(c.textContent),nm([...c.querySelectorAll('.on,.sel,[aria-checked],[aria-pressed],[aria-selected]')].map(q=>(q.textContent||'').trim().slice(0,12)+(q.getAttribute('aria-checked')||q.getAttribute('aria-pressed')||q.getAttribute('aria-selected')||'on')).join('|'))]});return o};
  window.__cmp=async()=>{const w=async()=>{for(let i=0;i<25&&Z.test((on()||{}).textContent||'');i++)await q(100)};await w();
    for(let i=0;i<12&&__ev('!!NAT.p');i++)await q(50);await q(30);   /* الهاتف بيستنى ٢٠٠ مللي قبل ما ياخد */
    const A=sn(),na=__ev('NAT.last'),nb=__ev('JSON.stringify(natPrayerData())');__ev('S.db.L._tell()');await q(100);await w();const B=sn(),o=[];
    const cut=(a,b,n)=>{let i=0;while(i<a.length&&a[i]===b[i])i++;return[a.slice(Math.max(0,i-n),i+70),b.slice(Math.max(0,i-n),i+70)]};
    for(const k in A)[0,1].forEach(j=>{const a=A[k][j],b=(B[k]||[])[j]||'';if(a!==b)o.push([k+(j?'·المحدّد':''),...cut(a,b,40)])});
    if(na&&na!==nb)o.push(['الهاتف',...cut(na,nb,70)]);return o}};
/* الدوسة: أقل زرار اتجرّب، والنافذة المفتوحة الأول، وبعد ٥ دوسات جوّاها بتتقفل */
const CLICK=([r1,v,did,ov])=>{const vis=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&getComputedStyle(e).visibility!=='hidden'};
  const dl=[...document.querySelectorAll('body>div,body>section,body>dialog,.alov,.sheet')].filter(e=>!e.hidden&&e.id!=='bnav'&&!e.classList.contains('top')&&getComputedStyle(e).position==='fixed'&&vis(e)&&e.getBoundingClientRect().height>200&&e.querySelector('button')).pop();
  if(dl&&ov>5){const c=dl.querySelector('[id$=X],.x,[aria-label=إغلاق]')||[...dl.querySelectorAll('button')].find(b=>/إغلاق|إلغاء|رجوع/.test(b.textContent));if(c)c.click();else try{__ev('ovBackOne()')}catch(e){}if(!dl.hidden&&ov>7)dl.hidden=true;return'#إغلاق'}
  const root=dl||document.querySelector('.view.on')||document.body,nm=e=>(e.innerText||e.getAttribute('aria-label')||e.value||e.id||'').trim().replace(/\s+/g,' ').slice(0,24);
  const sig=e=>((e.id||'')+'|'+Object.keys(e.dataset).map(k=>k+'='+String(e.dataset[k]).slice(0,14)).join()+'|'+(e.id||Object.keys(e.dataset).length?'':nm(e))+'|'+e.tagName).replace(/[٠-٩\d]+/g,'#');
  /* برّه الفحص: دخول الحساب، الملفات، التنزيل، والموقع */
  const SKIP=/syin|syout|sydel|syun|bkexp|bkimp|bkfile|tbk|bkI|stReset|pdf|libAdd|\badl|file|lsd|gps|batAsk|grgo|update|upG/i;
  const C=[...root.querySelectorAll('button,[role=button],input[type=checkbox],input[type=radio],select,summary,.chip,[data-chk]')].filter(e=>vis(e)&&!e.disabled&&!SKIP.test(sig(e)));
  if(!C.length){if(dl)dl.hidden=true;return dl?'#إغلاق':''}
  C.sort((a,b)=>(did[sig(a)]||0)-(did[sig(b)]||0));const m=did[sig(C[0])]||0,T=C.filter(e=>(did[sig(e)]||0)===m),e=T[Math.floor(r1*T.length)],s=sig(e),N=nm(e);
  const f=e.closest('form,.card,.sheet,.alov,details');if(f)f.querySelectorAll('input[type=text],input:not([type]),textarea').forEach(i=>{if(!i.value&&vis(i))i.value='تجربة '+Math.floor(r1*99)});   /* عشان «أضف» و«حفظ» يشتغلوا */
  if(e.tagName==='SELECT'){const o=[...e.options].filter(o=>!o.disabled);e.value=o[Math.floor(r1*997)%o.length].value;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}else e.click();
  return(dl?'['+dl.id+'] ':'')+s+' «'+N+'»'};
(async()=>{const sv=await H.serve(process.env.WWW||H.NEW,0),b=await H.chromium.launch(),all={};let fail=0;
  await Promise.all(VIEWS.map(async(v,vi)=>{const fem=['nisa','tasks'].includes(v)||(vi+SEED)%2,W=ALL.filter(x=>x!==v&&(fem||!['nisa','tasks'].includes(x)));
    const x=await H.open(b,sv.url,{ls:{...H.base,ui:{...H.base.ui,addr:fem?'f':'m'},khatmat:{list:DB['config/khatmat'].list,a:'k1'},'daftari-db':DB},init:{content:INIT}}),p=x.p;await sleep(1500);await p.evaluate(PAGE);
    const go=async w=>{await p.evaluate(w=>{location.hash='#'+w},w);await sleep(w==='quran'?500:180)},cmp=()=>p.evaluate(()=>__cmp()).catch(e=>[['خطأ',e.message.slice(0,150),'']]);
    await p.ev(CHG);const bad=[],HOME=v==='qibla'?'sebha':'qibla';let N=1,ch=0;
    for(const k of await p.evaluate(()=>__K)){for(const open of[1,0]){await go(open?v:HOME);await p.evaluate(([k,n])=>__chg(k,n),[k,++N]).catch(e=>bad.push(['تغيير '+k,[['خطأ',e.message.slice(0,200),'']]]));await sleep(60);if(!open)await go(v);
      const d=await cmp();ch++;if(d.length)bad.push([`${k} اتغيّر من بره ${open?'والشاشة مفتوحة':'وبعدين اتفتحت'}`,d])}}
    await go(v);await sleep(300);let seed=vi*77+13+SEED*1009,ov=0,n=0;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff,did=new Map(),t0=Date.now();
    while(Date.now()-t0<MS){n++;
      if(v==='quran'){if(n%4===0){await p.ev(`qGo(Q.page+${rnd()<.7?1:-1})`);await sleep(250);await p.ev('flushNow()');await sleep(60);const d=await cmp();if(d.length)bad.push(['قلب صفحة',d])}await p.ev('qTools(1)').catch(()=>{})}
      const r=await p.evaluate(CLICK,[rnd(),v,Object.fromEntries(did),ov]).catch(e=>'خطأ '+e.message.slice(0,80));if(!r)break;
      const key=r.replace(/^\[.*?\] /,'').split(' «')[0];did.set(key,(did.get(key)||0)+1);ov=r[0]==='['?ov+1:0;
      await p.ev('flushNow()').catch(()=>{});await sleep(120);const here=await p.evaluate(()=>location.hash.slice(1)).catch(()=>v);
      if(n%3===0){const w=W[Math.floor(rnd()*W.length)];await p.evaluate(()=>{for(let i=0;i<4;i++)try{__ev('ovBackOne()')}catch(e){}}).catch(()=>{});await go(w);const d=await cmp();if(d.length)bad.push([r+' ← وبعدين فتح '+w,d]);await go(v);ov=0}
      else{const d=await cmp();if(d.length)bad.push([r+(here!==v?' ← بقى على '+here:''),d]);if(here!==v)await go(v)}}
    all[v]={bad,n,ch,k:did.size,errs:x.errs.filter(e=>!/is not focusable/.test(e)).slice(0,4)}}));
  const seen=new Set();for(const v of VIEWS){const a=all[v],ok=!a.bad.length&&!a.errs.length&&(a.k>2||!MS);if(!ok)fail=1;console.log(`${ok?'✓':'✗'} ${v}: ${a.ch} تغيير من بره، و${a.n} دوسة على ${a.k} زرار مختلف${a.bad.length?' · '+a.bad.length+' فرق':''}`);a.errs.forEach(e=>console.log('   خطأ:',e.slice(0,300)));
    for(const[r,d]of a.bad)for(const x of d){const k=x[0]+'|'+r.split(' «')[0]+(r.split('←')[1]||'');if(seen.has(k))continue;seen.add(k);console.log('   •',r.replace(/\n/g,' '),'→',x[0],'\n       ظاهر: ',x[1].replace(/\n/g,' '),'\n       المفروض:',x[2].replace(/\n/g,' '))}}
  await b.close();console.log(fail?'✗ فيه شاشة ما بتتحدّثش':'✓ كل الشاشات بتتحدّث');process.exit(fail)})();
