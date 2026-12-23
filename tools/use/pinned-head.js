/* رأس الأذكار المثبّت: قد إيه بيفضل للذكر، والأزرار اللي شغّالة بتفضل، والدوس بيعد، ومفيش نطّة. CHROME=مسار متصفح قديم */
const H=require('../upgrade/h.js'),{SEED,PHONE,extras}=require('../looks.js');const ok=H.ok;
(async()=>{const b=await H.chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:{}),sv=await H.serve(process.env.WWW||H.NEW,0,extras());console.log(b.version());
 for(const[w,h,z]of [[320,640,130],[390,844,130],[360,640,100],[390,844,100]]){
  const {p,ctx,errs}=await H.open(b,sv.url,{w,h,init:PHONE,ls:{...H.base,ui:{addr:'m',nm:'أحمد',dy:0,dyw:'off',theme:'awbah',sc:z},dySeen:'2099-01-01',geoLater:'9999999999999'}});
  await H.sleep(900);await p.ev(SEED);await p.ev(`(document.querySelector('#toast')&&($('#toast').hidden=true),location.hash='#adhkar',1)`);await H.sleep(500);
  const K=`${w}×${h}@${z}`,real=`(e=>{const r=e.getBoundingClientRect(),old=Math.abs(r.width-e.offsetWidth)<1&&scVal()!==100,k=old?scVal()/100:1;return[r.top*k,r.bottom*k]})`;
  const free=`(()=>{const a=${real}($('#aHead')),n=${real}($('#bnav'));return (n[0]-Math.max(0,a[1]))/innerHeight})()`;
  for(const c of ['sabah','salah','ruqya']){await p.ev(`(scrollTo(0,0),document.querySelector('#aChips [data-acat="${c}"]').click(),1)`);await H.sleep(150);;
   await p.ev(`(scrollTo(0,1500),1)`);await H.sleep(150);const f=await p.ev(free);ok(f>=.499,`${K} ${c}: فاضل للذكر ${Math.round(f*100)}٪ من الشاشة`);
   const g=JSON.parse(await p.ev(`JSON.stringify((()=>{const a=${real}($('#aHead .zhr')),x=${real}($('#aHead .bar'));return[a[0],x[1]]})())`));ok(g[0]>=-1&&g[1]<h*.5,`${K} ${c}: العنوان والعدّاد والشريط ظاهرين (${g.map(Math.round)})`);
  }
  /* الدوس على ذكر في نص القايمة: العدد بيتغيّر والصفحة مكانها */
  await p.ev(`(document.querySelector('#aChips [data-acat="sabah"]').click(),1)`);await H.sleep(100);await p.ev(`(scrollTo(0,1200),1)`);await H.sleep(120);
  const y0=await p.ev(`document.querySelectorAll('#aList .zk')[6].getBoundingClientRect().top`),c0=await p.ev(`A.left.reduce((a,b)=>a+b,0)`);const at=await p.ev(`JSON.stringify((()=>{const L=[...document.querySelectorAll('#aList button.zk')];const v=L.find(e=>{const r=e.getBoundingClientRect();return r.top>innerHeight*.35&&r.top<innerHeight*.75})||L.find(e=>e.getBoundingClientRect().bottom>innerHeight*.6);const r=v.getBoundingClientRect();return[r.left+30,Math.max(r.top+20,innerHeight*.5)]})())`);const[x,y]=JSON.parse(at);
  await p.mouse.click(x,y);await H.sleep(200);ok(await p.ev(`A.left.reduce((a,b)=>a+b,0)`)===c0-1,`${K}: دوسة على الذكر بتعد`);{const y1=await p.ev(`document.querySelectorAll('#aList .zk')[6].getBoundingClientRect().top`);ok(Math.abs(y1-y0)<2,`${K}: الذكر ما اتحركش من مكانه بعد الدوسة (${Math.round(y0)} ← ${Math.round(y1)})`)}
  /* استمع وردّد شغّال: «إيقاف» و«التالي» لازم يفضلوا باينين */
  await p.ev(`(LR.on=true,renderAdhkar(),scrollTo(0,1200),1)`);await H.sleep(150);const lr=await p.ev(`(()=>{const e=document.querySelector('[data-alnext]'),r=e.getBoundingClientRect(),k=Math.abs(r.width-e.offsetWidth)<1?scVal()/100:1,t=document.elementFromPoint((r.left+r.width/2)*k,(r.top+r.height/2)*k);return !!t&&(t===e||e.contains(t))})()`);ok(lr,`${K}: «التالي» باين وإحنا في نص القايمة`);await p.ev(`(LR.on=false,1)`);
  await p.ev(`(PA.cat=A.cat,A.fs=1,renderAdhkar(),scrollTo(0,1200),1)`);await H.sleep(150);const pa=await p.ev(`['.pall.playing','.zfs button'].map(q=>{const e=document.querySelector('#aHead '+q),r=e.getBoundingClientRect(),k=Math.abs(r.width-e.offsetWidth)<1?scVal()/100:1,t=document.elementFromPoint((r.left+r.width/2)*k,(r.top+r.height/2)*k);return !!t&&(t===e||e.contains(t))}).join()`);ok(pa==='true,true',`${K}: «إيقاف التشغيل» وحجم الخط باينين (${pa})`);await p.ev(`(PA.cat='',A.fs=0,1)`);
  await p.ev(`(A.left=A.left.map(()=>0),renderAdhkar(),scrollTo(0,1200),1)`);await H.sleep(150);ok(await p.ev(`(()=>{const r=document.querySelector('.zfin').getBoundingClientRect();return r.top>=0&&r.bottom<innerHeight*.6})()`),`${K}: «تقبّل الله» باينة بعد آخر ذكر`);
  /* لف الشاشة */
  await p.setViewportSize({width:h,height:w});await H.sleep(250);await p.ev(`(A.left=null,renderAdhkar(),scrollTo(0,700),1)`);await H.sleep(150);const f2=await p.ev(free);ok(f2>=.3,`${K} بالعرض: فاضل ${Math.round(f2*100)}٪`);
  ok(!errs.length,`${K}: من غير أخطاء في الكود`,errs);await ctx.close()}
 await b.close();sv.close();await H.done()})();
