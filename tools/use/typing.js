/* المستخدم بيكتب، والتطبيق شغّال من نفسه: خانة الكتابة (أو القايمة المفتوحة) لازم تفضل مكانها والمؤشر فيها، واللي اتكتب ما يضيعش.
   اتعملت ٢٣ ديسمبر ٢٠٢٦: التحديث اللي بيحصل كل دقيقة كان بيعيد رسم «الدولة» و«المدينة» وخانة الإمساك والمستخدم فاتحهم، ومفيش تجربة كانت بتشوفه لأن عدّاد التطبيق واقف في التجارب.
   كل خانة في كل الشاشات والنوافذ (قايمة tools/looks.js)، وفي نص الكتابة بيحصل: دقيقة جديدة · تحديث من جهاز تاني · راح لتطبيق تاني دقيقتين ورجع */
const L=require('./lib.js'),{H}=L,{ok,sleep}=H,{SC,SEED,PHONE,books,extras}=require('../looks.js');
const ACT={'دقيقة جديدة':`(__off+=(65-new Date().getSeconds())*1000,tick(),renderSm.at&&smTick(),1)`,'تحديث من جهاز تاني':`(()=>{const T=today(),R=S.db.L._raw(),d=JSON.parse(JSON.stringify(R['days/'+T]||{d:T,v:{}}));__N=(window.__N||0)+1;d.v={...d.v,p_isha:__N%2?2:1};d._t=Date.now()+__N;S.db.L._put([['days/'+T,d]]);S.db.L._tell();return 1})()`,'راح ورجع':`(GONEAT=Date.now()-120000,backIn(),1)`};
const PAGE=()=>{const where=e=>{const p=e.closest('[id]');return(p&&p!==e?'#'+p.id+' ':'')+(e.id?'#'+e.id+' ':'')+e.tagName.toLowerCase()+(e.name?'[name='+e.name+']':'')+(e.placeholder?' «'+e.placeholder.slice(0,18)+'»':'')};
  window.__flds=seen=>{const pop=[...document.querySelectorAll('.alov,.prsheet,.shov,.lqsh,.qsheet,.libov,.azov,.tkov,.sebha,.qbov,.libreader,#bookReader')].filter(e=>!e.hidden&&e.getClientRects().length&&getComputedStyle(e).display!=='none');
    window.__F=[...document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]):not([type=color]),textarea,select')].filter(e=>!e.disabled&&!e.readOnly&&e.getClientRects().length&&e.checkVisibility({visibilityProperty:true})&&(!pop.length||pop.some(p=>p.contains(e)))&&!seen.includes(where(e)));return window.__F.map(where)};
  window.__put=i=>{const e=window.__F[i];if(!e.isConnected)return 0;window.__E=e;window.__O=e.value;window.__W=where(e);e.focus();if(e.tagName!=='SELECT'){const v=/date|time|month/.test(e.type)?e.value:/numeric|decimal/.test(e.inputMode)?'٧':'كلام لسه بيتكتب';if(v!==e.value){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}}window.__V=e.value;return e.isConnected&&document.activeElement===e?1:2};
  /* اتعاد رسمها ونفس الخانة رجعلها المؤشر والكلام (خانة المهام): تمام */
  window.__chk=()=>{let e=window.__E;const a=document.activeElement;if(!e.isConnected&&a!==document.body&&where(a)===window.__W)e=window.__E=a;return!e.isConnected?'الخانة اترسمت من الأول':document.activeElement!==e?'المؤشر طلع منها':e.value!==window.__V?`الكلام اتغيّر من «${window.__V}» لـ«${e.value}»`:''};
  window.__back=()=>{const e=window.__E;if(e&&e.isConnected){if(e.value!==window.__O){e.value=window.__O;e.dispatchEvent(new Event('input',{bubbles:true}))}e.blur()}return 1}};
(async()=>{const b=await H.chromium.launch(),bad=[],odd=[],SEEN=new Set();let n=0,scr=0,E=[];
  const one=async part=>{const sv=await H.serve(process.env.WWW||H.NEW,0,extras()),{p,errs,ctx}=await H.open(b,sv.url,{w:390,h:900,init:PHONE,ls:{...H.base,ui:{addr:'f',nm:'أمل',dy:0,dyw:'off',theme:'awbah',nisa1:1,brand1:1,font3:1},dySeen:'2099-01-01',geoLater:'9999999999999'}}),seen=[];
    await sleep(1200);await p.ev(SEED);await p.evaluate(PAGE);
    const look=async name=>{scr++;const W=await p.evaluate(s=>__flds(s),seen);for(let i=0;i<W.length;i++){seen.push(W[i]);SEEN.add(W[i]);
        for(const[a,code]of Object.entries(ACT)){const r=await p.evaluate(i=>__put(i),i);if(!r)break;if(r===2){odd.push(name+' | '+W[i]);await p.evaluate(()=>__back());break}n++;await p.ev(code);await sleep(40);const c=await p.evaluate(()=>__chk());if(c)bad.push([name,W[i],a,c].join(' | '));await p.evaluate(()=>__back());if(c&&/اترسمت/.test(c))break}
        await p.ev(`(['#alOv','#dyOv','#wnOv','#upOv','#kpOv'].forEach(q=>{const e=$(q);if(e&&!e.contains(window.__E))e.hidden=true}),1)`)}};
    const step=async(name,code,w,cl)=>{await p.ev(`(()=>{try{${/^\(|^[a-zA-Z$]/.test(code)?'return '+code.replace(/;1$/,''):code}}catch(e){return 'ERR '+e.message}})()`);await sleep(w||300);if(!process.env.ONLY||name.includes(process.env.ONLY))await look(name);if(cl)await p.ev(`(()=>{try{${cl}}catch(e){}return 1})()`)};
    for(const[g,name,code,w,cl]of SC)if(g===part)await(name==='كتاب أوبة'?books(p,step):step(name,code,w,cl));
    if(part===1){await p.ev(`location.hash='#settings'`);await sleep(300);for(const k of await p.ev(`Object.keys(SRD).filter(k=>!(SRD[k].hide&&SRD[k].hide()))`))await step('إعداد '+k,`(()=>{ssOpen('${k}');return 1})()`,60,`ssClose()`)}
    E.push(...errs);await ctx.close();sv.close()};
  await Promise.all([1,2,3,4].map(one));
  ok(!E.length,'من غير أخطاء في الكود',[...new Set(E)].slice(0,3));ok(SEEN.size>=60,`الخانات اللي اتكتب فيها: ${SEEN.size} خانة في ${scr} شاشة ونافذة`,SEEN.size);
  ok(!bad.length,`الخانة والكلام فضلوا مكانهم في ${n} مرة`,bad.slice(0,30));
  if(process.env.LOG){bad.forEach(x=>console.log('  ✗ '+x));console.log('ما قبلتش المؤشر:\n  '+odd.join('\n  '));console.log([...SEEN].join('\n'))}
  await b.close();await H.done()})();
