/* (٢٣ ديسمبر ٢٠٢٦) كل زرار وخانة في كل الشاشات والنوافذ (نفس قايمة tools/looks.js، حوالي ١٠٧) مرة واحدة:
     ١) مساحة الضغط ٤٨×٤٨: دوسة على بُعد ٢٣px من النص في الأربع اتجاهات لازم تقع على نفس الزرار (دليل إسلام، وAndroid Accessibility «touch target 48dp»)
     ٢) له اسم يتقال بقارئ الشاشة، والمختار حالته بتتقال (WCAG 4.1.2 و1.4.1)
     ٣) الصفحة ما بتتمددش بالعرض
   ٤) الكلام في نص الزرار (زرار «افتح المصحف» في الحفظ كان كلامه طالع لفوق وتحته خط، لأنه لينك مش button)
   المسموح مكتوب في OK وسببه جنبه، وأي حاجة تانية = فشل. لشاشة واحدة بالتفصيل: tools/touch.js وtools/a11y.js.
   ٥) مفيش كلمة ولا رقم مقسوم على سطرين (عمود ضيق: «أذكار الصباح» كانت بتنزل حرف حرف على ٣٢٠ مع ١٣٠٪، و«٢٣» في أيام الأسبوع رقم تحت رقم)
   ٦) مفيش زرار متغطي بحاجة فوقه: الدوسة في نصه لازم توصله (زرار «✕» بتاع أنواع المفكرة كان متغطي بمساحة اللمس بتاعة الكارت اللي هو جوّاه، فما كانش بيمسح)
   ٧) كل زرار في الكود لازم يكون ظهر في شاشة من الشاشات دي (على ٣٩٠). اللي ما ظهرش = الفحص ما شافوش: ضيفه لـSEED أو SC في tools/looks.js، أو اكتبه في UNSEEN وسببه
   ٨) المثبّت فوق وتحت (عناوين وأشرطة) ما ياخدش أكتر من نص الشاشة وإنت نازل في الصفحة (رأس الأذكار كان بياكل لحد ٩٤٪ على ٣٢٠×٦٤٠ بخط ١٣٠٪)
   شاشة ما فتحتش أو خطأ في الكود = فشل كمان.
   node tools/reach.js [العرض، ٣٩٠]        ONLY=اسم شاشة   UISC=130 حجم خط الواجهة   UIH=360 طول الشاشة (الهاتف بالعرض: 800 مع 360)   MINI=1 والتلاوة والأذكار شغّالين (المشغّل الصغير و«إيقاف الصوت» فوق كل الشاشات)   RAW=1 من غير المسموح */
const H=require('./upgrade/h.js'),{SC,SEED,PHONE,books,extras}=require('./looks.js'),W=+process.argv[2]||390,ONLY=process.env.ONLY||'',RAW=!!process.env.RAW;
const OK=[['.dcell,.dnav','شريط الأسبوع: ٧ أيام وسهمين في عرض واحد (قرار إسلام ٢١ ديسمبر)'],['.tkcup','٨ أكواب جنب بعض (نفس القرار)'],['.tkhw .tkc','٧ أيام في عرض البطاقة، والطول ٤٨'],
  ...(+process.env.UISC>100?[['.arch','٥ صلوات في صف واحد على ٣٢٠ مع خط مكبّر: العرض ٤٣، والطول ١٦٩']]:[]),
  ['p a[href],li a[href],#rightsCard a[href]','لينك جوّه جملة: مستثنى في WCAG 2.5.8 (Inline)'],['.libprog','شريط ٦ بكسل، ونفس اللوحة بتفتح من رقم الصفحة تحته (٤٨): WCAG 2.5.8 (Equivalent)']];
const PAGE=()=>{const L=/[\u0600-\u06FFA-Za-z0-9\u0660-\u0669]/,seen=new Set();
  const nm=e=>{const a=(e.getAttribute('aria-label')||'').trim();if(a)return a;const lb=e.getAttribute('aria-labelledby');if(lb){const t=lb.split(/\s+/).map(i=>(document.getElementById(i)||{}).textContent||'').join(' ').trim();if(t)return t}
    if(e.labels&&e.labels.length){const t=[...e.labels].map(l=>l.textContent).join(' ').trim();if(t)return t}return((e.innerText||e.textContent||'').trim()||[...e.querySelectorAll('img[alt]')].map(i=>i.alt).join(' ')||e.getAttribute('title')||e.placeholder||'').trim()};
  window.__sawB=new Set();const saw=e=>{if(e.id)__sawB.add('#'+e.id);for(const a of e.attributes)if(a.name.startsWith('data-')&&!/^data-(gm|gf|pm|pf|o)$/.test(a.name))__sawB.add('['+a.name+']')};
  const cl=e=>e.tagName.toLowerCase()+[...e.classList].filter(c=>c!=='on'&&c!=='sel').map(c=>'.'+c).join(''),where=e=>{const p=e.closest('[id]');return(p&&p!==e?'#'+p.id+' ':'')+(e.id?'#'+e.id+' ':'')+cl(e)};
  /* متغطي عن قصد: [الزرار، اللي فوقه] */
  const CV=[['#alert a','.mq,.mqpanel'/* المصحف بيملا الشاشة كلها */],['#qBigRow *','#stopSay'/* أدوات المصحف والأذكار شغّالة: ضغطة واحدة عليه بتشيله */]];
  window.__reach=OK=>{const out=[],pop=[...document.querySelectorAll('.alov,.prsheet,.shov,.lqsh,.qsheet,.libov,.azov,.tkov,.sebha,.qbov,.libreader,#bookReader')].filter(e=>!e.hidden&&e.getClientRects().length&&getComputedStyle(e).display!=='none');
    const S=document.documentElement.scrollWidth-innerWidth;if(S>1)out.push({k:'تمدد أفقي',w:'الصفحة',d:S+'px'});
    const hit=(e,x,y)=>{const t=document.elementFromPoint(x,y);if(!t)return false;const l=e.closest('label');return t===e||e.contains(t)||!!(l&&(t===l||l.contains(t)))};
    for(const e of document.querySelectorAll('button,a[href],select,textarea,input:not([type=hidden]),[role=button],[role=switch],[role=tab]')){if(!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;if(pop.length&&!pop.some(p=>p.contains(e)))continue;let q=e.getBoundingClientRect();if(q.width<1||q.height<1)continue;saw(e);
      const w=where(e),sig=w+'|'+Math.round(q.width)+'x'+Math.round(q.height)+'|'+(e.classList.contains('on')||e.classList.contains('sel'))+(e.getAttribute('aria-label')||'').slice(0,20);if(seen.has(sig))continue;const okd=OK.some(o=>e.matches(o)),n=nm(e);
      if(!n||!L.test(n))out.push({k:'بدون اسم',w,d:'«'+(e.textContent||'').trim().slice(0,12)+'»'});
      if((e.classList.contains('on')||e.classList.contains('sel'))&&e.tagName!=='A'&&!['aria-pressed','aria-checked','aria-selected','aria-current'].some(a=>e.hasAttribute(a)))out.push({k:'الاختيار مش متقال',w,d:'«'+n.slice(0,16)+'»'});
      if(e.matches('.btn,.chip,.big')&&e.textContent.trim()){const g=document.createRange();g.selectNodeContents(e);const R=[...g.getClientRects()].filter(r=>r.width>1&&r.height>1);if(R.length){const t=Math.min(...R.map(r=>r.top)),b=Math.max(...R.map(r=>r.bottom)),l=Math.min(...R.map(r=>r.left)),r=Math.max(...R.map(r=>r.right)),dy=(t+b)/2-(q.top+q.bottom)/2,dx=(l+r)/2-(q.left+q.right)/2;
        if(Math.abs(dy)>6||Math.abs(dx)>12)out.push({k:'الكلام مش في نص الزرار',w,d:'«'+n.slice(0,18)+'» '+Math.round(dx)+'،'+Math.round(dy)});if(e.tagName==='A'&&getComputedStyle(e).textDecorationLine!=='none')out.push({k:'زرار تحته خط',w,d:'«'+n.slice(0,18)+'»'})}}
      /* متغطي؟ نجيبه في نص الشاشة وندوس في نصه. اللي وراه نافذة مفتوحة اتشال فوق (pop) */
      if(!e.disabled&&e.type!=='file'){const at=()=>{const r=e.getClientRects()[0];return[r.left+r.width/2,r.top+r.height/2]};let[x,y]=at();if(!hit(e,x,y)){e.scrollIntoView({block:'center',inline:'center'});q=e.getBoundingClientRect();[x,y]=at()}if(x>0&&y>0&&x<innerWidth&&y<innerHeight&&!hit(e,x,y)&&!CV.some(o=>e.matches(o[0])&&(document.elementFromPoint(x,y)||e).closest(o[1]))){const t=document.elementFromPoint(x,y);out.push({k:'متغطي',w,d:'«'+n.slice(0,16)+'» تحت '+(t?where(t):'؟')});seen.add(sig);continue}}
      if(okd||e.type==='range'||e.type==='textarea'){seen.add(sig);continue}
      const lab=e.closest('label');if(lab&&/checkbox|radio/.test(e.type)){const r=lab.getBoundingClientRect();if(Math.min(r.width,r.height)>=47.5){seen.add(sig);continue}}
      if(Math.min(q.width,q.height)>=47.5){seen.add(sig);continue}
      e.scrollIntoView({block:'center',inline:'center'});q=e.getBoundingClientRect();const cx=q.left+q.width/2,cy=q.top+q.height/2;if(!hit(e,cx,cy))continue;seen.add(sig);
      /* على حافة الشاشة: النص الخارج عن الشاشة مش محسوب */
      const p=(x,y)=>x<1||x>innerWidth-1||y<1||y>innerHeight-1||hit(e,x,y),hw=q.width>=47.5||p(cx-23,cy)&&p(cx+23,cy),hh=q.height>=47.5||p(cx,cy-23)&&p(cx,cy+23);
      if(!hw||!hh)out.push({k:'أصغر من ٤٨'+(hw?'':' [عرض]')+(hh?'':' [طول]'),w,d:Math.round(q.width)+'×'+Math.round(q.height)+' «'+n.slice(0,16)+'»'})}
    /* كلمة عربي (٣ حروف لـ١٨) أو رقم (خانتين لـ١٢) نصه على سطر ونصه على السطر اللي بعده. الأطول من كده كلام مستخدم من غير مسافات، وده مسموح يتقسم */
    const bw=new Set(),tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let t;(t=tw.nextNode());){const e=t.parentElement;if(!e||/^(SCRIPT|STYLE|OPTION|SELECT|TEXTAREA)$/.test(e.tagName)||!/[\u0621-\u064A]{3}|[0-9\u0660-\u0669]{2}/.test(t.nodeValue)||!e.getClientRects().length||pop.length&&!pop.some(p=>p.contains(e)))continue;
      for(const m of t.nodeValue.matchAll(/[0-9\u0660-\u0669]{2,12}|[^\s0-9\u0660-\u0669]+/g)){if(!/^[0-9\u0660-\u0669]/.test(m[0])&&(!/^[^A-Za-z0-9]*[\u0621-\u0652\u0670-\u06D3]{3,30}[^A-Za-z0-9]*$/.test(m[0])||m[0].replace(/[^\u0621-\u064A]/g,'').length>18))continue;const g=document.createRange();g.setStart(t,m.index);g.setEnd(t,m.index+m[0].length);const R=[...g.getClientRects()].filter(r=>r.width>1);if(R.length<2)continue;if(Math.max(...R.map(r=>r.top))-Math.min(...R.map(r=>r.top))>R[0].height*.6){const w=where(e);if(!bw.has(w)){bw.add(w);out.push({k:'كلمة أو رقم مقسوم على سطرين',w,d:'«'+m[0].slice(0,18)+'»'})}}}}
    /* اللي مثبّت على الشاشة وإحنا في آخر الصفحة (من غير نافذة مفتوحة، ومن غير المصحف: صفحته هي اللي مالية الشاشة) */
    if(!pop.length&&!document.body.classList.contains('mqread')){const y=scrollY,H=innerHeight,I=[];scrollTo(0,1e6);for(const e of document.querySelectorAll('body *')){const c=getComputedStyle(e);if(c.position!=='fixed'&&c.position!=='sticky'||e.matches('.lsmini,.stopsay,.cheer')/* عايمة ومؤقتة، مش أشرطة */||!e.getClientRects().length||c.visibility==='hidden'||c.pointerEvents==='none'||+c.opacity===0)continue;const r=e.getBoundingClientRect();if(r.width>=innerWidth*.5&&r.height<H-4&&r.bottom>0&&r.top<H)I.push([Math.max(0,r.top),Math.min(H,r.bottom),e])}
      I.sort((a,b)=>a[0]-b[0]);let z=0,n=0;for(const[a,b]of I)if(b>z){n+=b-Math.max(a,z);z=b}if(n>H*.505)out.push({k:'المثبّت أكتر من نص الشاشة',w:I.map(x=>where(x[2])).join(' + '),d:Math.round(n/H*100)+'٪'});scrollTo(0,y)}
    return out}};
/* كل زرار مكتوب في الكود: بالـid أو بأي data- عليه */
const SAW=new Set(),UNSEEN=[['[data-v]','شريط الأقسام فوق: للشاشة العريضة بس (الكمبيوتر)']];
const ALLB=()=>{const src=require('fs').readFileSync(require('path').join(process.env.WWW||H.NEW,'index.html'),'utf8'),M=new Map();let line=1,last=0;
  for(const m of src.matchAll(/<(button|a|select|input|textarea)\b((?:[^>"'`$]|"[^"]*"|\$\{(?:[^{}]|\{[^{}]*\})*\}|'[^']*')*)>/g)){line+=src.slice(last,m.index).split('\n').length-1;last=m.index;const t=m[2],id=/\bid="([\w-]+)"/.exec(t),d=[...t.matchAll(/\b(data-[\w-]+)/g)].map(x=>x[1]).filter(x=>!/^data-(gm|gf|pm|pf|o)$/.test(x));if(m[1]==='a'&&!/href/.test(t)||/type="hidden"|\bhidden\b/.test(t)&&m[1]==='input'&&/type="file"/.test(t))continue;
    const k=id?['#'+id[1]]:d.map(x=>'['+x+']');if(k.length)M.set(k.join(' '),{k,line})}return M};
(async()=>{const t0=Date.now(),b=await H.chromium.launch(),G=new Map();let n=0,bad=0;const parts=[1,2,3,4],oops=t=>{bad++;console.log('! '+t)};
  const one=async part=>{const sv=await H.serve(process.env.WWW||H.NEW,0,extras()),{p,errs,ctx}=await H.open(b,sv.url,{w:W,h:+process.env.UIH||(W<350?640:900),init:PHONE,ls:{...H.base,ui:{addr:'f',nm:'أمل',dy:0,dyw:'off',theme:'awbah',nisa1:1,brand1:1,font3:1,sc:+process.env.UISC||100},dySeen:'2099-01-01',geoLater:'9999999999999'}});
    await H.sleep(1200);await p.ev(SEED).catch(e=>oops('بيانات: '+e.message.split('\n')[0]));await p.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}html{scroll-behavior:auto!important}'});await p.evaluate(PAGE);
    const step=async(name,code,w,cl)=>{const r=await p.ev(`(()=>{try{${/^\(|^[a-zA-Z$]/.test(code)?'return '+code.replace(/;1$/,''):code}}catch(e){return 'ERR '+e.message}})()`);if(r===false||r===0||typeof r==='string'&&r.startsWith('ERR'))oops(`${name}: ${r}`);await H.sleep(w||300);if(process.env.MINI)await p.ev(`(LP.it=LP.it||{m:'q',r:'husary_r1',s:18,t:'سورة الكهف',sub:'محمود خليل الحصري',url:'x'},LP.min=1,lsBar(),$('#stopSay').hidden=false,1)`);
      /* ariaSel وovlCheck بيشتغلوا مع الرسمة الجاية: استناها قبل القياس، وإلا جهاز مشغول يطلّع بلاغ كداب */
      await p.evaluate(()=>new Promise(r=>{const t=setTimeout(r,1500);requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(t);r()}))}));
      if(!ONLY||name.includes(ONLY)){n++;for(const x of await p.evaluate(o=>__reach(o),RAW?[]:OK.map(o=>o[0]))){const k=x.k+' | '+x.w;if(!G.has(k))G.set(k,{...x,s:name,n:0});G.get(k).n++}}
      if(cl)await p.ev(`(()=>{try{${cl}}catch(e){}return 1})()`)};
    for(const[g,name,code,w,cl]of SC)if(g===part)await(name==='كتاب أوبة'?books(p,step):step(name,code,w,cl));
    /* كل نافذة في الإعدادات (وتبويباتها)، وكل تبويب جوّه شاشة: القايمة اللي فوق فيها أشهرهم بس */
    const more=async(name,list,act,off)=>{for(const k of(await p.ev(list))){await step(name+' '+k,`(()=>{${act(k)};return 1})()`,90,off)}};
    if(part===1){await p.ev(`location.hash='#settings'`);await H.sleep(300);await more('إعداد',`Object.keys(SRD).filter(k=>!(SRD[k].hide&&SRD[k].hide()))`,k=>`ssOpen('${k}')`,`ssClose()`)}
    if(part===2){await p.ev(`location.hash='#settings'`);await H.sleep(300);await more('إعداد بتبويب',`Object.keys(SRD).filter(k=>SRD[k].tabs).flatMap(k=>['all',...P5N.slice(1)].map(t=>k+'|'+t))`,k=>`ssOpen('${k.split('|')[0]}');const b=document.querySelector('[data-sstg="${k.split('|')[1]}"]');if(b)b.click()`,`ssClose()`)}
    if(part===3){await p.ev(`location.hash='#nisa'`);await H.sleep(400);await more('ركن المرأة تبويب',`[...document.querySelectorAll('[data-nsb]')].map(e=>e.dataset.nsb)`,k=>`document.querySelector('[data-nsb="${k}"]').click()`);
      await p.ev(`location.hash='#listen'`);await H.sleep(400);await more('الاستماع تبويب',`[...document.querySelectorAll('[data-lsm]')].map(e=>e.dataset.lsm)`,k=>`document.querySelector('[data-lsm="${k}"]').click()`)}
    if(part===4){await p.ev(`location.hash='#adhkar'`);await H.sleep(400);await more('أذكار باب',`[...document.querySelectorAll('#aChips [data-acat]')].map(e=>e.dataset.acat)`,k=>`const e=document.querySelector('#aChips [data-acat="${k}"]');if(e)e.click()`);
      await p.ev(`location.hash='#hifz'`);await H.sleep(500);await more('اختبار نوع',`[...document.querySelectorAll('#hfTypes button')].map((e,i)=>i)`,k=>`document.querySelectorAll('#hfTypes button')[${k}].click()`)}
    for(const s of await p.evaluate(()=>[...__sawB]))SAW.add(s);
    if(errs.length)oops('أخطاء: '+[...new Set(errs)].slice(0,3).join(' | ').slice(0,500));await ctx.close();sv.close()};
  await Promise.all(parts.map(one));await b.close();
  for(const x of [...G.values()].sort((a,b)=>a.k.localeCompare(b.k)||a.w.localeCompare(b.w)))console.log(`✗ ${x.k}: ${x.w} ${x.d} — ${x.s}`);
  if(!ONLY&&W===390&&!process.env.WWW&&!process.env.MINI&&!process.env.UIH){const L=[...ALLB()].filter(([,v])=>!v.k.some(k=>SAW.has(k))&&!UNSEEN.some(u=>v.k.includes(u[0])));for(const[k,v]of L){bad++;console.log(`✗ زرار ما ظهرش في أي شاشة من شاشات الفحص: ${k} — سطر ${v.line}`)}}
  console.log(`== ${n} شاشة ونافذة على ${W}px · ${G.size+bad} مشكلة · ${Math.round((Date.now()-t0)/1000)} ث`);process.exit(G.size||bad?1:0)})();
