/* التنبيهات اللي بتظهر والتطبيق مفتوح: كل واحد في دقيقته، مرة واحدة، وساكت مع الصامت، ومن غير تكرار مع إشعار الهاتف وهو مقفول */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(), errs = [];
  const AU = `window.__au=[];window.Audio=class extends EventTarget{constructor(s){super();this.src=s;this.paused=true;window.__au.push(this)}play(){this.paused=false;return window.__noplay?Promise.reject(Object.assign(new Error('x'),{name:'NotAllowedError'})):Promise.resolve()}pause(){this.paused=true}}`;
  for (const addr of ['m', 'f']) {
    const x = await H.open(b, sv.url, { ls: { ...H.base, ui: { ...H.base.ui, addr }, prayer: { ...H.base.prayer, pre: true, before: 10, iqN: true, adhan: false, list: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true } } }, init: AU, w: 390, h: 800 }), p = x.p; await sleep(500); await p.ev(`(()=>{window.__bp=0;beep=()=>{window.__bp++}})()`);
    const st = () => p.evaluate(() => { const o = document.querySelector('#alOv'); return o.hidden ? '' : document.querySelector('#alOvT').textContent + ' | ' + document.querySelector('#alOvTime').textContent });
    const at = async (e, plus = 0) => { const t = await p.ev(`(${e}).getTime()+${plus * 6e4}`); await p.clock.setSystemTime(new Date(t + 5000)); await p.evaluate(() => { document.querySelector('#alOv').hidden = true; window.__bp = 0; window.__au.length = 0 }); await p.ev('tick()'); await sleep(60); return [await st(), await p.evaluate(() => [window.__bp, window.__au.map(a => String(a.src).split('/').pop())])] };
    let r = await at(`ptimes(today()).asr`, -10); ok(/عشر دقائق|١٠ دقائق/.test(r[0]) && /أذان العصر/.test(r[0]) && (addr === 'm' ? /استعدّ للصلاة/ : /استعدّي للصلاة/).test(r[0]) && r[1][0] === 1, 'قبل العصر بـ١٠ دقايق', r);
    await p.evaluate(() => { document.querySelector('#alOv').hidden = true }); await p.ev('tick()'); await sleep(40); ok(!(await st()), 'ونفس الدقيقة تاني: مرة واحدة بس');
    r = await at(`ptimes(today()).asr`, await p.ev(`iqMin('asr')`)); ok(/حان وقت إقامة صلاة العصر/.test(r[0]), 'إقامة العصر', r); ok(r[1][1].includes('iqama.mp3') === !!(await p.ev('iqSOn()')), 'وصوتها حسب إعداد صوت الإقامة', r[1]);
    if (addr === 'm') {
      /* منبه، وضحى، والذكر المتكرر */
      const k = await p.ev('today()'); await p.ev(`(()=>{S.alarms=[{id:'a1',label:'دواء الضغط',time:'14:20',rep:'daily',on:true},{id:'a2',label:'مقفول',time:'14:21',rep:'daily',on:false},{id:'a3',label:'مرة واحدة امبارح',time:'14:22',rep:'once',date:addD(today(),-1),on:true}]})()`);
      const hm = (h, m) => `new Date(pk('${k}').getFullYear(),pk('${k}').getMonth(),pk('${k}').getDate(),${h},${m})`;
      r = await at(hm(14, 20)); ok(/^دواء الضغط \| /.test(r[0]) && /٢:٢٠ م/.test(r[0]) && r[1][0] === 1, 'منبه المستخدم في وقته', r); r = await at(hm(14, 21)); ok(!r[0], 'والمقفول ساكت', r); r = await at(hm(14, 22)); ok(!r[0], 'وبتاع امبارح ما بيرنّش', r);
      await p.ev(`(()=>{S.alarms.forEach(a=>{delete fired[a.id]})})()`); await p.evaluate(() => { window.__R = { 'AwbahNative.silent': { muteUntil: Date.now() + 864e7 } } }); r = await at(hm(14, 20)); ok(/دواء الضغط/.test(r[0]) && r[1][0] === 0, 'والهاتف مكتوم: الشاشة بتظهر من غير صوت', r); await p.evaluate(() => { window.__R = {} });
      await p.ev(`(()=>{delete fired.a1;Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});NAT.ready=true})()`); r = await at(hm(14, 20)); ok(!r[0] && await p.ev('fired.a1===today()'), 'والتطبيق في الخلفية: إشعار الهاتف بس', r); await p.ev(`(()=>{delete document.visibilityState})()`);
      if (await p.ev('typeof duhaOn==="function"')) { await p.ev('(()=>{PR.duhaOn=true})()'); if (await p.ev('duhaOn()')) { r = await at(`ptimes(today()).dhuhr`, -(await p.ev('duhaOff()'))); ok(/صلاة الضحى/.test(r[0]), 'الضحى في وقتها', r) } else ok(await p.ev('!duhaOn()'), 'الضحى مقفولة افتراضيًّا') }
      await p.ev(`(()=>{RP.on=true;RP.ev=15;RP.id='salat';RP.last=Date.now()})()`); r = await at(hm(15, 40)); const q1 = await p.ev('prayQuiet()'); await p.ev('stopAU()'); r = await at(hm(16, 40)); ok((await p.evaluate(() => window.__au.length)) === ((await p.ev('prayQuiet()')) ? 0 : 1), 'الذكر المتكرر بيشتغل في معاده', [q1, r[1]]); await p.ev('stopAU()'); r = await at(hm(16, 45)); ok(!(await p.evaluate(() => window.__au.length)), 'وما بيتكررش قبل المدة', r[1]);
      r = await at(`new Date(ptimes(today()).maghrib.getTime()+60000)`); ok(!(await p.evaluate(() => window.__au.filter(a => !/iqama/.test(a.src)).length)), 'وساكت وقت الصلاة', r[1]); await p.ev('(()=>{RP.on=false})()');
      /* صوت الإقامة اترفض: تنبيه بسيط بدله */
      await p.evaluate(() => { window.__noplay = 1 }); await p.ev(`showAlert('حان وقت إقامة صلاة العشاء','','iqama')`); await sleep(80); ok((await p.evaluate(() => window.__bp)) >= 1, 'صوت الإقامة ما اشتغلش: تنبيه بسيط بدله');
      await p.click('#alOk'); ok(!(await st()), 'والزرار بيقفل الشاشة');
    }
    if (x.errs.length) errs.push(...x.errs); await p.context().close();
  }
  ok(!errs.length, 'من غير أخطاء في الكود', errs); await b.close(); sv.close(); await H.done()
})();
