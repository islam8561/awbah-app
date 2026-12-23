/* الوقت بيعدّي والتطبيق مفتوح: كل شاشة لازم تبقى مظبوطة أول ما المستخدم يرجع لها، من غير ما يستنى ولا يلمس حاجة.
   اتعملت ٢٣ ديسمبر ٢٠٢٦: سطر «أذان العصر بعد ١:١٢» في المحاسبة كان بيعرض القديم لحد ١٠ ثواني بعد الرجوع من شاشة تانية، و«الأذان القادم» في الصلاة لحد دقيقة
   بعد الرجوع للتطبيق، والعصر كان بيفضل «لسه» في أقواس المحاسبة بعد ما يدخل (كلهم من ١٦٨).
   الساعة بتتقدّم بـPlaywright clock. ٣ مواقف: كان في شاشة تانية ورجع · التطبيق كان في الخلفية ورجع · فاتح الشاشة نفسها والوقت بيعدّي.
   المقارنة: اللي ظاهر = اللي كان هيظهر لو كل حاجة اترسمت من الأول دلوقتي */
const L=require('./lib.js'),{H}=L,{ok,sleep}=H;
const V=['today','alarms','adhkar','tadhkirat','ramadan','subs','settings','quran','sebha','listen','nisa','shukr','tasks'];
const X=[['٤٠ دقيقة',40],['ساعتين ونص',150],['٧ ساعات',420],['لتاني يوم',900]];
(async()=>{const sv=await H.serve(process.env.WWW||H.NEW,0);sv.st.alerts=1;/* عدّاد التطبيق نفسه (كل ١٠ ثواني) شغّال، وفي باقي التجارب واقف */const b=await H.chromium.launch(),bad=[];let n=0;
  const one=async(how,[xn,m])=>{const ctx=await b.newContext({viewport:{width:390,height:800},locale:'ar-EG',timezoneId:'Africa/Cairo'});await ctx.clock.install({time:new Date('2026-12-23T13:30:00+02:00')});
    await ctx.route(u=>!/^(127\.0\.0\.1|localhost)$/.test(new URL(u).hostname)&&/^http/.test(u.toString()),r=>r.abort());
    const x=await H.open(b,sv.url,{ctx,ls:{...H.base,ui:{...H.base.ui,addr:'f'},'daftari-db':{'subs/s1':{name:'نت',price:'100',cur:'EGP',start:'2026-12-01',end:'2026-12-26',notify:3,_t:1},'config/nisa':{log:[{s:'2026-12-20'}],qa:{},qd:{},gh:null,_t:1}}},
      init:()=>{window.__hid=false;Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.__hid});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>window.__hid?'hidden':'visible'})}}),{p}=x;
    const adv=ms=>ctx.clock.runFor(ms),ff=ms=>ctx.clock.fastForward(ms),hid=h=>p.evaluate(h=>{window.__hid=h;document.dispatchEvent(new Event('visibilitychange'))},h);
    const go=async v=>{await p.evaluate(v=>{location.hash='#'+v},v);await adv(700);await sleep(v==='quran'?250:60)};
    /* الثواني بتتشال: العدّاد بيتحرك بين الصورتين */
    const txt=()=>p.evaluate(()=>{const e=document.querySelector('.view.on').cloneNode(true);e.querySelectorAll('script,style,[role=alert],#save').forEach(z=>z.remove());const t=[document.querySelector('.top').textContent,[...e.querySelectorAll('.arch,.pt')].map(z=>z.className).join(),e.textContent,document.querySelector('#alert').classList.contains('show')?document.querySelector('#alert').textContent:''].join(' | ');
      return t.replace(/[\uE000-\uF8FF\uFB50-\uFDFF]/g,'').replace(/محفوظ ✓|جارٍ الحفظ…/g,'').replace(/([٠-٩]+:[٠-٩]+):[٠-٩]+/g,'$1').replace(/(إقامة صلاة \S+ بعد|متبقٍّ) [٠-٩]+:[٠-٩]+/g,'$1 #').replace(/\s+/g,' ').trim()});
    const full=()=>p.ev(`(()=>{renderToday(true);renderPrayer();renderAlarms();renderSubs();renderSettings();renderSebha();renderAlert();seasonApply();route();ptLine();return 1})()`);
    await adv(3000);
    for(const v of V){await go(v);
      if(how==='شاشة تانية'){await go(v==='sebha'?'listen':'sebha');await ff(m*60000);await adv(50);await go(v)}
      else if(how==='الخلفية'){await hid(true);await adv(200);await ff(m*60000);await hid(false);await adv(700)}
      else{await ff(m*60000);await adv(61000)}   /* فاتح الشاشة والوقت بيعدّي: بعد دقيقة كل حاجة لازم تكون اتظبطت */
      await sleep(80);await p.ev(`(['#dyOv','#kpOv','#wnOv','#upOv','#alOv'].forEach(q=>{const e=$(q);if(e)e.hidden=true}),1)`);const G0=t=>how==='نفس الشاشة'?t.replace(/♡ (صباح الخير|نهاركِ سعيد|مساء الخير)/,'♡'):t/* تحية «قائمة المهام» بتتغيّر مع أول لمسة */,a=G0(await txt());await full();await adv(60);await sleep(80);const z=G0(await txt());n++;
      if(a!==z){let i=0;while(i<a.length&&a[i]===z[i])i++;bad.push([how,xn,v,a.slice(Math.max(0,i-40),i+50),z.slice(Math.max(0,i-40),i+50)])}}
    ok(!x.errs.length,`${how}، ${xn}: من غير أخطاء في الكود`,x.errs.slice(0,3));await ctx.close()};
  const HOW=['شاشة تانية','الخلفية','نفس الشاشة'],J=X.flatMap(t=>HOW.map(h=>[h,t]));await Promise.all([0,1,2].map(async()=>{while(J.length)await one(...J.shift())}));
  /* دقيقة جديدة والمستخدم في الإعدادات: الرسالة اللي لسه ظهرت له ما تتمسحش، والكارت اللي قدامه ما يترسمش من الأول */
  {const x=await H.open(b,sv.url,{native:true,ls:H.base,init:()=>{const D=Date,o=new D('2026-12-23T13:30:40+02:00').getTime()-D.now();window.__off=0;window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+o+window.__off)}static now(){return D.now()+o+window.__off}}}}),{p}=x;await sleep(1500);
    await p.evaluate(()=>{location.hash='#settings'});await sleep(500);await p.ev(`(sgOpen(document.querySelector('.stgp')),1)`);await sleep(300);await p.click('[data-tadhan]');await sleep(400);const m=()=>p.evaluate(()=>(document.querySelector('#tadhanMsg')||{}).textContent),m1=await m();
    await p.evaluate(()=>{window.__c=document.querySelector('#ptBat');window.__off+=25000});await p.ev('(tick(),1)');await sleep(200);const m2=await m();
    ok(/التجريبي/.test(m1)&&m2===m1,'رسالة «جرّب الأذان بعد دقيقة» بتفضل بعد الدقيقة الجديدة',[m1,m2]);ok(await p.evaluate(()=>window.__c.isConnected),'كارت «ما يلزم ليصلك الأذان» ما بيترسمش من الأول كل دقيقة');ok(!x.errs.length,'من غير أخطاء',x.errs);await x.ctx.close()}
  ok(!bad.length,`الشاشة مظبوطة بعد ما الوقت عدّى (${n} مرة)`,bad.slice(0,40));ok(n===V.length*X.length*HOW.length,'كل الشاشات اتجرّبت',n);
  if(process.env.LOG)bad.forEach(r=>console.log(r.join('\n   ')));
  await b.close();sv.close();await H.done()})();
