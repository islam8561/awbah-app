/* استعادة الإعدادات، والبحث في الإعدادات، وروابط «عن أوبة»، وزرار الرجوع */
const L=require('./lib.js'),{H}=L,{ok,sleep}=H;
(async()=>{const sv=await H.serve(process.env.WWW||H.NEW,0),b=await H.chromium.launch();
const x=await H.open(b,sv.url,{ls:{...H.base},w:390,h:800,R:{'AwbahNative.openLink':{opened:true},'AwbahNative.openUpdate':{ok:true}}}),p=x.p;
await p.evaluate(()=>{location.hash='#settings'});await sleep(500);
const before=await p.ev(`JSON.parse(JSON.stringify(UI))`);
await p.ev(`(()=>{Object.assign(UI,{nm:'إسلام محمد',addr:'m',theme:'rose',mode:'dark',font:'cairo',zs:30,sc:130,num:'lat',ssn:0,kon:0,azon:1,fxv:0,sbvol:1,hideTabs:['nisa','ramadan'],bar:['library','listen','sebha'],hv:0,gr:0});saveUI();try{applyUI()}catch(e){}})()`);await sleep(200);
const st=()=>p.evaluate(()=>({z:document.body.style.zoom,cs:getComputedStyle(document.documentElement).colorScheme,bg:getComputedStyle(document.body).backgroundColor}));const a0=await st();
await p.evaluate(()=>{const e=document.querySelector('#stReset');for(let n=e;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;e.scrollIntoView({block:'center'})});await sleep(100);await p.click('#stReset');await sleep(400);
const r=await p.ev('JSON.parse(JSON.stringify(UI))'),d=await p.ev('JSON.parse(JSON.stringify(UI0))');const diff=['theme','look','mode','ssn','font','zs','sc','num','kon','azon','fxv','sbvol'].filter(k=>JSON.stringify(r[k])!==JSON.stringify(d[k]));ok(!diff.length,'الشكل والخط والأذكار رجعوا',diff.map(k=>[k,r[k],d[k]]));
ok(r.nm==='إسلام محمد'&&r.hideTabs.join()==='nisa,ramadan'&&r.bar.join()==='library,listen,sebha'&&r.hv===0&&r.gr===0,'والاسم والأقسام والشريط زي ما هم',[r.nm,r.hideTabs,r.bar]);console.log(a0,await st(),await p.evaluate(()=>{const t=document.querySelector('#toast');return t&&!t.hidden?t.textContent:'(مفيش رسالة)'}));
/* بعد الاستعادة: الصفوف والقيم المعروضة */
const rows=await p.ev(`[...document.querySelectorAll('#v-settings .strow')].map(e=>e.innerText.replace(/\\s+/g,' ')).filter(t=>/المظهر|الوضع|حجم|شكل الأرقام|الزينة|زينة/.test(t))`);console.log(rows);
/* البحث */
await p.evaluate(()=>{sessionStorage.x=1;location.hash='#today'});await sleep(250);await p.evaluate(()=>{location.hash='#settings'});await sleep(300);
for(const [q,re] of [['صوت الاذان',/أذان/],['الاقامه',/الإقامة/],['ودجت',/الودجت/],['خط',/خط/],['بطاريه',/البطارية/],['زززز',null]]){await p.fill('#stQ',q);await sleep(120);const v=await p.evaluate(()=>[...document.querySelectorAll('#v-settings .strow')].filter(e=>e.getClientRects().length).map(e=>e.innerText.split('\n')[0]));const none=await p.isVisible('#stNone');ok(re?(v.some(t=>re.test(t))||!none):none,'بحث «'+q+'»',[v.slice(0,4),none])}
/* الشرح مش مكتوب في الصفحة والنادر مقفول: البحث لازم يلاقي الاتنين */
for(const [q,id] of [['التكبيرات الأربع','short'],['الحنفي','asr'],['وميض','fx']]){await p.fill('#stQ',q);await sleep(200);ok(await p.isVisible(`[data-srow="${id}"]`),`بحث «${q}»: الإعداد النادر ظهر`)}
await p.fill('#stQ','');await sleep(100);ok(!await p.evaluate(()=>document.querySelector('#v-settings .stmr[open]')),'ومسح البحث بيقفل «خيارات إضافية»');ok(!await p.evaluate(()=>[...document.querySelectorAll('#v-settings .sts,#v-settings .strow')].some(e=>e.hidden&&!SRDH(e))).catch(()=>false),'مسح البحث');
/* الروابط */
const calls=()=>p.evaluate(()=>window.__calls.splice(0).map(c=>Array.isArray(c)?c:[c.n||c.k,c.a]).filter(c=>/openLink|openUpdate|share/i.test(JSON.stringify(c))));
await calls();for(const k of ['share','rate','tg','fb','mail']){const n=await p.evaluate(k=>{const e=document.querySelector(`[data-ab="${k}"]`);if(!e)return 0;for(let n=e;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;e.click();return 1},k);await sleep(120);const c=await calls();ok(n&&c.length===1,'زر «'+k+'»',JSON.stringify(c).slice(0,300))}
ok(!x.errs.length,'من غير أخطاء في الكود',x.errs);await b.close();sv.close();await H.done()})();
