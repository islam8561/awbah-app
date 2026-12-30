/* «سمّعني» من غير خطة: كارت أول صفحة الحفظ، و«سمّعني من هنا» من نافذة الآية في المصحف، والسورة الطويلة على أجزاء، و«إنهاء» في النص بيحسب اللي اتقرا.
   بالصيغتين، والمؤنث على ٣٢٠ وخط ١٣٠٪ */
const L = require('./lib.js'), { H } = L, { ok, sleep, until } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(), I = o => ({ ok: true, has: true, size: 88307366, part: 0, busy: false, mic: true, ...o });
  const R0 = { 'AwbahHear.start': {}, 'AwbahHear.stop': {}, 'AwbahHear.cut': {}, 'AwbahHear.get': { has: false }, 'AwbahHear.stopGet': {}, 'AwbahHear.del': {} };
  const one = async (addr, info, f) => {
    const w = addr === 'f', n = w ? ' (مؤنث)' : '', x = await H.open(b, sv.url + '#hifz', { w: w ? 320 : 390, h: 800, ls: { ...H.base, ui: { ...H.base.ui, addr, sc: w ? 130 : 100 } }, R: { ...R0, 'AwbahHear.info': info } }), p = x.p;
    await p.addStyleTag({ content: '.cheer{display:none!important}' }); await sleep(500);
    const J = async c => JSON.parse(await p.ev(`JSON.stringify(${c})`)), T = s => p.evaluate(s => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.innerText.trim() : '' }, s);
    await p.ev('(window.__HR=HR,window.__t=0,window.__ids=[],1)');
    /* قارئ: كلمات الآيات نفسها، وكل نتيجة فيها اللي في الشباك كله زي الهاتف */
    const say = (s, a, z, skip) => p.evaluate(async ([s, a, z, skip]) => {
      const W = JSON.parse(window.__ev(`JSON.stringify((()=>{const g0=QM.SL[${s}][0],W=[];for(let g=g0+${a}-1;g<g0+${z};g++)hfW(g).forEach(w=>{const F=hrF(w);if(F.length)W.push(F[F.length-1])});return W})())`)), V = window.__HR.V; if (skip != null) W.splice(skip, 1);
      const cuts = () => { const c = (window.__calls || []).filter(c => c[0] === 'AwbahHear.cut'), m = c.length && /"ms":(\d+)/.exec(JSON.stringify(c[c.length - 1])); return m ? +m[1] : 0 }, send = () => { const w0 = cuts(), e = { ids: window.__ids.filter(i => i[1] >= w0), t0: w0, t1: window.__t, top: .3 }, f = (window.__L || {}).hear || []; (Array.isArray(f) ? f : [f]).forEach(g => g(e)) };
      for (const w of W) { let i = V.indexOf('▁' + w); if (i < 0) i = V.push('▁' + w) - 1; window.__ids.push([i, window.__t + 80, window.__t + 400, .99]); window.__t += 500; send() } for (let k = 0; k < 3; k++) { window.__t += 500; send() }
    }, [s, a, z, skip]);
    const on = () => until(() => p.ev('HR.on===2'), 8000), fresh = () => p.ev('(window.__t=0,window.__ids=[],window.__calls=window.__calls.filter(c=>c[0]!=="AwbahHear.cut"),1)');
    try { await f({ p, n, w, J, T, say, on, fresh, hit: k => p.click(`#hfDay [data-tsm="${k}"]`) }) } catch (e) { ok(false, 'وقف' + n + ': ' + String(e && e.message || e).split('\n')[0]) }
    ok(!x.errs.length, 'مفيش أخطاء' + n, x.errs); await x.ctx.close();
  };
  await Promise.all(['m', 'f'].flatMap(ad => [
    one(ad, I({ ok: false, has: false }), async ({ p, n, T }) => { ok(!await T('#hfHear'), 'هاتف مش مناسب: مفيش كارت' + n); await p.evaluate(() => { location.hash = '#quran' }); await sleep(400); await p.ev('(qSheet(5),1)'); await until(() => T('#qSheet')); ok(!await T('#qShH') && !!await T('#qShM'), 'ولا زرار في نافذة الآية' + n) }),
    one(ad, I(), async ({ p, n, w, J, T, say, on, fresh, hit }) => {
      ok((await T('#hfHear h3')).includes(w ? 'سمّعيني' : 'سمّعني') && await p.inputValue('#hrS') === '1' && await p.inputValue('#hrB') === '٧' && !await p.ev('!!HF.plan'), 'أول مرة ومن غير خطة: الكارت ظاهر على الفاتحة' + n, await T('#hfHear'));
      const box = await p.evaluate(() => [...document.querySelectorAll('#hrF .btn,#hrF select,#hrF input')].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), Math.round(r.height), e.scrollWidth > e.clientWidth + 1] })), W = await p.evaluate(() => innerWidth); ok(box.every(r => r[0] >= 0 && r[1] <= W && r[2] >= 44 && !r[3]), 'الخانات والزرار داخلين في الشاشة' + n, box);
      await p.selectOption('#hrS', '112'); ok(await p.inputValue('#hrA') === '١' && await p.inputValue('#hrB') === '٤', 'اختيار سورة = السورة كلها' + n);
      await p.click('#hrF .btn'); ok(await on() && /الآية ١ من ٤/.test(await T('#hfDay')) && !await T('#hfHear') && !await T('#hfPlan'), 'ضغطة واحدة وبيسمع، وباقي الصفحة مستخبي' + n, await T('#hfDay'));
      await say(112, 1, 4); ok(/أحسنت/.test(await T('#hfDay')) && await p.ev('HR.on') === 0 && !await p.$('#hfDay [data-tsm="next"]'), 'قراها صح: النتيجة، والميكروفون وقف' + n, await T('#hfDay'));
      ok(!await p.ev('!!HF.plan') && !(await J('HF.seg||[]')).length && await p.ev('day(today()).v.hifz') === 1, 'من غير خطة ولا مقطع محفوظ، وعلامة «حفظ / مراجعة» اتسجّلت' + n);
      await hit('x'); ok(!!await T('#hfHear') && await p.inputValue('#hrS') === '112', 'رجع للصفحة وفاكر السورة' + n); await p.reload(); await p.waitForFunction(() => window.__ev); await until(() => T('#hfHear')); ok(await p.inputValue('#hrS') === '112' && await p.inputValue('#hrB') === '٤', 'وبعد قفل وفتح' + n);
    }),
    one(ad, I(), async ({ p, n, J, T, say, on, fresh, hit }) => { /* إنهاء في النص، والغلطة، والتقسيم */
      await p.selectOption('#hrS', '2'); await p.click('#hrF .btn'); ok(await on(), 'البقرة: بدأ' + n); const c = await J('({a:TSM.a,b:TSM.b,z:TSM.z,w:HR.E.length})'); ok(c.a === 1 && c.b < 286 && c.z === 286 && c.w <= 400 && c.w > 250, 'السورة الطويلة: أول جزء بس' + n, c);
      await hit('x'); ok(!await p.ev('!!TSM') && !!await T('#hfHear'), '«إنهاء» قبل ما يقرا: رجوع على طول' + n);
      await p.click('#hrF .btn'); await on(); await fresh(); await say(2, 1, 3); await hit('x'); const t = await T('#hfDay'); ok(/أحسنت/.test(t) && await p.ev('TSM.b') === 3 && await p.ev('HR.on') === 0 && /البقرة ٤–/.test(t), '«إنهاء» في النص: اللي اتقرا اتحسب، و«تابع» من اللي بعده' + n, t);
      await hit('next'); ok(await on() && await p.ev('TSM.a') === 4 && await p.ev('TSM.z') === 286, 'تابع' + n);
      const st = () => p.evaluate(() => (window.__calls || []).filter(c => c[0] === 'AwbahHear.start').length), s0 = await st(); await hit('hstop'); await hit('show'); await hit('ok'); await hit('x'); await hit('next'); await sleep(700); ok(await p.ev('TSM.a') === 5 && await p.ev('HR.on') === 0 && await st() === s0 && await p.isVisible('#hfDay [data-tsm="show"]'), 'وقّف الاستماع بإيده و«تابع»: الميكروفون ما بيشتغلش لوحده' + n, [await p.ev('TSM.a'), await p.ev('HR.on'), s0, await st()]); await hit('x');
      await p.selectOption('#hrS', '112'); await p.click('#hrF .btn'); await on(); await fresh(); await say(112, 1, 3, 8); ok(await p.ev('!!HR.T.err'), 'نسي كلمة: وقف' + n); await hit('x'); const e = await T('#hfDay'), wr = await J('Object.keys(HF.wrong)');
      ok(/أتقنت ٢ من ٣/.test(e) && /أُضيفت هذه الآية إلى «المراجعة»/.test(e) && wr.length === 1 && +wr[0] === await p.ev('QM.SL[112][0]+2'), '«إنهاء» عند الغلطة: الآية راحت للمراجعة' + n, [e, wr]); await hit('hear'); ok(await p.ev('LS.c.b-LS.c.a') <= 19, 'والاستماع للمقطع لحد ٢٠ آية' + n);
    }),
    one(ad, I(), async ({ p, n, J, T, on, hit }) => { /* من المصحف، وأرقام غلط، والخروج */
      await p.evaluate(() => { location.hash = '#quran' }); await sleep(500); await p.ev('(qGo(562),1)'); await sleep(300); await p.ev('(qSheet(QM.SL[67][0]+4),1)'); await until(() => T('#qShH')); await p.click('#qShH');
      ok(await on() && await p.ev('S.view') === 'hifz' && await J('[TSM.s,TSM.a,TSM.b,TSM.z]').then(a => a.join() === '67,5,30,30'), '«سمّعني من هنا»: من الآية لآخر السورة وبيسمع على طول' + n, await J('TSM&&[TSM.s,TSM.a,TSM.b]'));
      await p.goBack(); await sleep(300); ok(await p.ev('S.view') === 'quran' && await p.ev('HR.on') === 0, 'رجوع: للمصحف، والميكروفون وقف' + n); await p.evaluate(() => { location.hash = '#hifz' }); await sleep(300); await hit('x');
      await p.selectOption('#hrS', '112'); await p.fill('#hrA', '٩٩'); await p.fill('#hrB', '2'); await p.click('#hrF .btn'); await on(); ok(await J('[TSM.a,TSM.b]').then(a => a.join() === '4,4'), 'رقم أكبر من السورة: آخر آية' + n); await hit('x');
      await p.evaluate(() => { document.querySelector('#hrB').value = 'س' }); await p.click('#hrF .btn'); await on(); ok(await J('TSM.b>=TSM.a'), 'وحروف مكان الرقم: ما بيقفش' + n);
    }),
    one(ad, I({ has: false }), async ({ p, n, w, T, on }) => { /* الملف لسه ما نزلش */
      await p.click('#hrF .btn'); await p.waitForSelector('#hrSheet:not([hidden]) #hrGet'); ok(await p.ev('HR.on') === 0 && !await p.evaluate(() => (window.__calls || []).some(c => c[0] === 'AwbahHear.get')), 'من غير ملف: الشرح والحجم الأول، ومن غير تنزيل لوحده' + n); await p.click('#hrX'); ok(await p.isVisible('#hfDay [data-tsm="show"]') && await p.isVisible('#hfDay [data-tsm="hear1"]'), 'قفلها: التسميع اليدوي شغال' + n); await p.ev('(TSM.z=TSM.b,TSM.b=3,TSM.L=[1,2,3],1)'); for (let i = 0; i < 3; i++) { await p.click('#hfDay [data-tsm="show"]'); await p.click('#hfDay [data-tsm="ok"]') } await p.click('#hfDay [data-tsm="next"]'); ok(!await p.isVisible('#hrSheet') && await p.ev('TSM.a') === 4, 'و«تابع» ما بيفتحش نافذة التنزيل تاني' + n); await p.click('#hfDay [data-tsm="hear1"]'); await p.waitForSelector('#hrGet');
      await p.click('#hrGet'); await p.ev(`(window.__R['AwbahHear.info']=${JSON.stringify(I())},1)`); await p.evaluate(() => { const f = (window.__L || {}).hearDl || []; (Array.isArray(f) ? f : [f]).forEach(g => g({ end: true, size: 88307366 })) }); await p.waitForSelector('#hrGo'); await p.click('#hrGo'); ok(await on(), 'ولما نزل: بدأ على نفس المقطع' + n);
    }),
  ]));
  await b.close(); H.done ? H.done() : process.exit()
})();
