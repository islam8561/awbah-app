/* صوت واحد في المرة: التلاوة، والذكر الواحد، و«تشغيل كل الأذكار»، و«استمع وردّد»، ومعاينة الأذان. كل واحد بعد التاني بكل الترتيبات:
   الجديد بيشتغل والقديم بيسكت. (لحد ١٨٣: التلاوة و«تشغيل كل الأذكار» كانوا بيشتغلوا مع بعض) */
const L=require('./lib.js'),{H}=L,{ok,sleep}=H;
(async()=>{const sv=await H.serve(process.env.WWW||H.NEW,0),b=await H.chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const x=await H.open(b,sv.url,{w:390,h:800,ls:{...H.base,dySeen:'2099-01-01',lrHint:'1'},init:()=>{const A=window.__A=new Set(),P=HTMLMediaElement.prototype,o=P.play;P.play=function(){A.add(this);this.__n=this.__n||A.n++;return o.call(this)};A.n=1}}),{p}=x;
  await p.route(/\.mp3(\?.*)?$/,r=>r.fulfill({status:200,contentType:'audio/wav',body:H.wav(25)}));await sleep(500);
  const on=()=>p.evaluate(()=>[...__A].filter(e=>!e.paused&&!e.ended).map(e=>e.__n+' '+e.src.split('/').slice(-2).join('/')));
  const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await sleep(250)},click=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw Error('مش موجود '+s);e.click()},s);
  const W={
    'تلاوة':async()=>{await go('#listen');await p.ev(`(LS.m='q',renderListen(),lsPlay(lsItems('q')[2]),1)`)},
    'تلاوة واقفة من المشغّل الصغير':async()=>{await go('#today');await click('#lsMini [data-lsmp]')},
    'ذكر واحد':async()=>{await go('#adhkar');await p.ev(`(A.cat='sabah',azDrop(),renderAdhkar(),1)`);await click('[data-say]')},
    'تشغيل كل الأذكار':async()=>{await go('#adhkar');await p.ev(`(A.cat='sabah',azDrop(),renderAdhkar(),1)`);await click('[data-pall]')},
    'استمع وردّد':async()=>{await go('#adhkar');await p.ev(`(A.cat='sabah',azDrop(),renderAdhkar(),1)`);await click('[data-alr]')},
    'معاينة الأذان':async()=>{await p.ev(`(playAdhan('qatami',document.body),1)`)},
    'معاينة الوقت المتبقي':async()=>{await p.ev(`(playClips(['p_fajr','m_10']),1)`)},
    'سور متتابعة':async()=>{await go('#listen');await p.ev(`(NL.a=112,NL.b=114,nlOpen(),NL.a=112,NL.b=114,nlGo(),1)`)}};
  const hush=()=>p.ev(`(()=>{try{lsPause()}catch(e){}stopAU();lrStop(1);stopAdhan();__A.forEach(e=>e.pause());__A.clear();return 1})()`),K=Object.keys(W),bad=[];let n=0;
  /* المشغّل الصغير محتاج تلاوة اتشغّلت قبل كده */
  await W['تلاوة']();await sleep(500);await hush();
  for(const a of K)for(const c of K){if(a===c)continue;await hush();await sleep(60);await W[a]();await sleep(350);const f=await on();if(f.length!==1){bad.push([a,'لوحده',f]);continue}
    /* الأول واقف مش شغال: زرار المشغّل الصغير بيشغّله هو نفسه */
    if(c==='تلاوة واقفة من المشغّل الصغير'&&(a==='تلاوة'||a==='سور متتابعة'))continue;
    await W[c]();await sleep(500);const s=await on();n++;if(s.length!==1||s[0]===f[0]&&!(/تلاوة/.test(a)&&/تلاوة/.test(c)))bad.push([a+' ← '+c,s])}
  ok(!bad.length&&n>=50,`صوت واحد في المرة (${n} ترتيب)`,bad);
  /* والزرار بيقول الحقيقة: «استمع وردّد» وقف لما التلاوة اشتغلت */
  await hush();await W['استمع وردّد']();await sleep(300);await W['تلاوة']();await sleep(400);await go('#adhkar');ok(!(await p.ev('LR.on'))&&!(await p.evaluate(()=>/إيقاف/.test((document.querySelector('[data-alr]')||{}).innerText||''))),'والزرار رجع «استمع وردّد» مش «إيقاف»',await p.evaluate(()=>(document.querySelector('[data-alr]')||{}).innerText));
  await hush();await W['تشغيل كل الأذكار']();await sleep(300);await W['تلاوة']();await sleep(400);await go('#adhkar');ok(await p.evaluate(()=>/متابعة|تشغيل كل/.test((document.querySelector('.pall')||{}).innerText||'')&&document.querySelector('#stopSay').hidden),'و«تشغيل كل الأذكار» رجع «متابعة»، وزرار السكوت اختفى');
  await hush();ok(!x.errs.length,'من غير أخطاء في الكود',x.errs.slice(0,3));await b.close();sv.close();H.done()})();
