/* «سمّعني»: التنزيل، والاستماع (كلمات بتوصل زي ما الهاتف بيبعتها)، والوقوف عند الغلطة، والتلميح، و«قلتها صحيحة»، والإذن المرفوض، والخروج */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch();
  const R0 = { 'AwbahHear.start': {}, 'AwbahHear.stop': {}, 'AwbahHear.cut': {}, 'AwbahHear.get': { has: false }, 'AwbahHear.stopGet': {}, 'AwbahHear.del': {} };
  const mk = async (info, o = {}) => {
    const ctx = await L.ctx(b), x = await H.open(b, sv.url, { ls: { ...H.base, ...o.ls }, ctx, R: { ...R0, 'AwbahHear.info': info, ...o.R } }), p = x.p;
    x.n = m => p.evaluate(m => (window.__calls || []).filter(c => c[0] === 'AwbahHear.' + m).length, m);
    x.emit = (k, e) => p.evaluate(([k, e]) => { const f = (window.__L || {})[k] || []; (Array.isArray(f) ? f : [f]).forEach(g => g(e)) }, [k, e]);
    x.txt = () => p.innerText('#hfDay'); x.hit = k => p.click(`#hfDay [data-tsm="${k}"]`);
    /* قارئ: بيقول كلمات، وكل نتيجة فيها اللي في الشباك كله زي الهاتف */
    await p.evaluate(() => {
      window.__t = 0; window.__ids = []; window.__w0 = 0;
      window.__say = async (words, quiet) => {
        const V = window.__HR.V, send = () => { const f = (window.__L || {}).hear || []; const cuts = (window.__calls || []).filter(c => c[0] === 'AwbahHear.cut'), m = cuts.length && /"ms":(\d+)/.exec(JSON.stringify(cuts[cuts.length - 1])); if (m) window.__w0 = Math.max(window.__w0, +m[1]); const e = { ids: window.__ids.filter(i => i[1] >= window.__w0), t0: window.__w0, t1: window.__t, top: .3 }; (Array.isArray(f) ? f : [f]).forEach(g => g(e)) };
        for (const w of words) { let i = V.indexOf('▁' + w); if (i < 0) i = V.push('▁' + w) - 1; window.__ids.push([i, window.__t + 80, window.__t + 400, .99]); window.__t += 500; send() }
        for (let k = 0; k < (quiet || 0); k++) { window.__t += 500; send() }
      }
    });
    await p.ev('(window.__HR=HR,1)'); x.on = async () => { for (let i = 0; i < 100; i++) { if (await p.ev('HR.on') === 2) return; await sleep(50) } ok(false, 'الاستماع ما بدأش', await x.txt()) };
    x.say = (w, q) => p.evaluate(([w, q]) => window.__say(w, q), [w, q]); x.W = a => p.ev(`JSON.stringify(hfW(QM.SL[112][0]+${a}-1))`).then(JSON.parse);
    if (o.hear) await p.ev('(UI.hear=1,1)'); await p.ev(`(HF.plan={s:112,a:1,b:4,per:4,done:0},HF.last='',HF.seg=[],HF.wrong={},HF.days=0,1)`); await p.evaluate(() => { location.hash = '#hifz' }); await p.waitForFunction(() => document.querySelector('#hfDay [data-tsm="say"]')); await sleep(200);
    return x
  };
  const I = o => ({ ok: true, has: true, size: 88307366, part: 0, busy: false, mic: true, ...o });
  { /* هاتف ما يقدرش: مفيش زرار، والتسميع اليدوي زي ما هو */
    const x = await mk(I({ ok: false, has: false })); await x.hit('say'); ok(!/سمّعني/.test(await x.txt()) && await x.p.isVisible('#hfDay [data-tsm="show"]'), 'هاتف مش مناسب: التسميع اليدوي بس'); await x.ctx?.close?.() }
  { /* التنزيل */
    const x = await mk(I({ has: false })), p = x.p; await x.hit('say'); ok(await x.n('start') === 0, 'من غير ملف: الميكروفون ما بيتطلبش'); await x.hit('hear1'); await p.waitForSelector('#hrSheet:not([hidden]) #hrGet');
    const t = await p.innerText('#hrBody'); ok(/لا يُحفظ ولا يخرج/.test(t) && /التجويد/.test(t) && /٨٨ ميجابايت/.test(t), 'الشرح: الخصوصية والحدود والحجم قبل التنزيل', t); ok(await x.n('get') === 0, 'وما بينزّلش لوحده');
    await p.click('#hrGet'); await sleep(80); await x.emit('hearDl', { done: 44000000, size: 88307366 }); ok(/٤٩٪/.test(await p.innerText('#hrBody')), 'النسبة', await p.innerText('#hrBody'));
    await x.emit('hearDl', { err: 'net', size: 88307366 }); await sleep(80); ok(/انقطع/.test(await p.innerText('#hrBody')) && await p.isVisible('#hrGet'), 'النت قطع: رسالة وزرار'); await p.click('#hrGet'); await sleep(50); ok(await p.isVisible('#hrNo'), 'ورجع ينزّل');
    await p.ev(`(window.__R['AwbahHear.info']=${JSON.stringify(I())},1)`); await x.emit('hearDl', { end: true, size: 88307366 }); await p.waitForSelector('#hrGo'); await p.click('#hrGo'); await x.on(); ok(!await p.isVisible('#hrSheet') && /أستمع إليك/.test(await x.txt()), 'خلص وبدأ يسمع');
    /* قراءة سليمة، بالبسملة قبلها */
    const w1 = await x.W(1); ok(!(await x.txt()).includes(w1[0]), 'قبل القراءة: الآية مخفية'); await x.say(['بسم', 'الله', 'الرحمن', 'الرحيم']); ok(await p.ev('HR.T.p') === 0 && !await p.ev('!!HR.T.err'), 'البسملة قبل البداية مش غلطة'); await x.say(['قل', 'هو', 'الله']);
    ok((await x.txt()).includes(w1[1]) && !(await x.txt()).includes(w1[3]), 'اللي اتقال بان، والباقي مخفي', await x.txt()); await x.say(['احد', 'الله', 'الصمد']); ok(await p.ev('TSM.i') >= 1, 'انتقل للآية اللي بعدها');
    /* نسي كلمة: لم يلد [ولم] يولد */
    const h0 = await p.evaluate(() => (window.__calls || []).length); await x.say(['لم', 'يلد', 'يولد', 'ولم', 'يكن'], 2); const e = await p.ev('JSON.stringify(HR.T.err)').then(JSON.parse), t3 = await x.txt(), w3 = await x.W(3);
    ok(e && e.k === 'miss' && /انتبه هنا/.test(t3) && await p.isVisible('.tsmh.bad .hrw.bad'), 'نسي كلمة: وقف وعلّم عليها', [e, t3]); ok(!(await p.innerText('#tsmC')).includes(w3[2]), 'والكلمة نفسها ما بانتش', await p.innerText('#tsmC'));
    ok(await p.evaluate(n => (window.__calls || []).slice(n).some(c => /Haptics/.test(JSON.stringify(c))), h0), 'والهاتف اهتز'); await x.hit('hhint'); ok((await p.innerText('#tsmC .hrw')).includes(w3[2]), 'تلميح: الكلمة بانت', await p.innerText('#tsmC'));
    await x.say(['ولم', 'يولد', 'ولم', 'يكن', 'له', 'كفوا', 'احد'], 3); await sleep(150); const tr = await x.txt(); ok(/أتقنت ٣ من ٤/.test(tr) && await p.ev('Object.keys(HF.wrong).length') === 1, 'صلّحها وكمّل: النتيجة ٣ من ٤، والآية في المراجعة', tr); ok(await x.n('stop') >= 1 && await p.ev('HR.on') === 0, 'والميكروفون وقف');
    /* إعادة الآية اللي غلط فيها، بالاستماع لوحده */
    await x.hit('again'); await x.on(); await x.say(['لم', 'يلد', 'ولم', 'يولد'], 3); await sleep(100); ok(/أحسنت/.test(await x.txt()) && await p.ev('HF.plan.done') === 4, 'وأعادها صح: اتسجّل المقطع', await x.txt()) ; ok(!x.errs?.length, 'مفيش أخطاء في الصفحة', x.errs) }
  { /* «قلتها صحيحة»: يكمّل من بعد اللي قاله، والآية ما بتتحسبش غلط */
    const x = await mk(I(), { hear: 1 }), p = x.p; await x.hit('say'); await x.on(); ok(true, 'المرة الجاية بيسمع من أول ما تضغط «سمّع»');
    await x.say(['قل', 'هو', 'احد', 'الله', 'الصمد'], 2); ok(await p.ev('!!HR.T.err'), 'وقف'); await x.hit('hok'); ok(!await p.ev('!!HR.T.err') && await p.ev('TSM.w.length') === 0, 'اتشالت العلامة'); await x.say(['لم', 'يلد', 'ولم', 'يولد', 'ولم', 'يكن', 'له', 'كفوا', 'احد'], 3); await sleep(100); ok(/أحسنت/.test(await x.txt()), 'وكمّل من بعد اللي قاله ومن غير غلط', await x.txt()) }
  { /* كلمة تانية، ثم الرجوع لأول الآية زي أي قارئ */
    const x = await mk(I(), { hear: 1 }), p = x.p; await x.hit('say'); await x.on(); await x.say(['قل', 'هو', 'الرحمن', 'احد', 'الله', 'الصمد'], 2); ok(await p.ev('HR.T.err&&HR.T.err.j') === 2, 'كلمة مكان كلمة: وقف عندها', await p.ev('JSON.stringify(HR.T.err)')); await x.say(['قل', 'هو', 'الله', 'احد', 'الله', 'الصمد'], 1); ok(await p.ev('TSM.i') === 2 && await p.ev('TSM.w.join()') === '1', 'رجع لأول الآية وصلّحها', [await p.ev('TSM.i'), await p.ev('TSM.w.join()')]);
    await x.emit('hearEnd', { why: 'audio' }); await sleep(60); ok(/صوتًا آخر/.test(await x.txt()) && await p.isVisible('#hfDay [data-tsm="show"]') && await p.isVisible('#hfDay [data-tsm="hear1"]'), 'صوت تاني بدأ: وقف وقال ليه، والتسميع اليدوي من نفس الآية', await x.txt()); await x.hit('hear1'); await x.on(); await x.say(['لم', 'يلد'], 1); ok(await p.ev('TSM.i') === 2 && await p.ev('HR.T.p') === 2, 'ورجع يسمع من الآية اللي وقف عندها');
    await p.evaluate(() => { location.hash = '#today' }); await sleep(200); ok(await p.ev('HR.on') === 0 && await p.evaluate(() => (window.__calls || []).map(c => JSON.stringify(c)).some(c => /AwbahHear/.test(c) && /"free":true/.test(c))), 'خرج من الصفحة: الميكروفون وقف والذاكرة رجعت') }
  { /* الإذن مرفوض، والميكروفون مقفول من الهاتف */
    const x = await mk(I({ mic: false })), p = x.p; await p.evaluate(() => { window.__R['AwbahHear.start'] = () => Promise.reject(new Error('perm')) }); await x.hit('say'); await x.hit('hear1'); await sleep(150); ok(/لم يُسمح/.test(await x.txt()) && await p.isVisible('#hrPerm') && await p.isVisible('#hfDay [data-tsm="show"]'), 'الإذن مرفوض: رسالة وإعدادات الهاتف، واليدوي شغال', await x.txt());
    await p.evaluate(() => { window.__R['AwbahHear.start'] = {} }); await x.hit('hear1'); await x.on(); for (let i = 0; i < 9; i++) await x.emit('hear', { ids: [], t0: 0, t1: 500 * (i + 1), top: 0 }); ok(/لا يصل صوت/.test(await x.txt()), 'ميكروفون مقفول من الهاتف: قال كده', await x.txt());
    await x.hit('hinfo'); await p.waitForSelector('#hrDel'); await p.click('#hrDel'); await sleep(150); ok(await x.n('del') === 1 && await p.ev('UI.hear') === 0, 'حذف الملف') }
  await b.close(); sv.close?.(); H.done ? H.done() : process.exit()
})();
