/* زرار اتداس وخانته فاضية، أو اللي محتاجه لسه بيتحمّل، أو الهاتف ما فتحش الصفحة المطلوبة: لازم يقول حاجة، مش يسكت (لقاهم tools/effect.js) */
const L = require('./lib.js'), { H } = L, { ok, sleep, until } = H;
(async () => {
  const b = await H.chromium.launch();
  for (const addr of ['m', 'f']) {
    const sv = await H.serve(process.env.WWW || H.NEW, 0), f = addr === 'f', n = f ? ' (مؤنث)' : '';
    const x = await H.open(b, sv.url, { ls: { ...H.base, ui: { ...(H.base.ui || {}), addr } }, R: {} }), p = x.p;
    /* الآيات بتتحمّل ببطء: موبايل ضعيف */
    let go; const slow = new Promise(r => { go = r }); let asked = 0;
    await x.ctx.route(/data\/quran\.json/, async r => { asked++; await slow; await r.continue() });
    const res = () => p.evaluate(() => document.querySelector('#qsr').textContent.trim());
    const toastT = () => p.evaluate(() => { const t = document.querySelector('#toast'); return t && !t.hidden ? t.textContent.trim() : '' });
    await p.evaluate(() => { location.hash = '#quran' }); await sleep(500);
    await p.evaluate(() => { let e = document.querySelector('#qsf'); while ((e = e.closest('[hidden]'))) e.hidden = false; document.querySelector('#qsf').scrollIntoView({ block: 'center' }) });
    await p.click('#qsf .btn'); await sleep(80);
    ok(await res() === (f ? 'اكتبي كلمة من الآية أولًا.' : 'اكتب كلمة من الآية أولًا.'), 'بحث فاضي: بيقول المطلوب' + n, await res());
    ok(await p.evaluate(() => document.activeElement.id) === 'qsq', 'والخانة جاهزة للكتابة' + n);
    await p.fill('#qsq', 'الصراط'); await p.click('#qsf .btn'); await sleep(80);
    ok(/جارِ تحميل الآيات/.test(await res()), 'والآيات لسه بتتحمّل: بيقول كده' + n, [await res(), asked]);
    go(); ok(await until(() => p.evaluate(() => document.querySelectorAll('#qsr .qres').length > 5)), 'والنتايج ظهرت لوحدها من غير ضغطة تانية' + n, (await res()).slice(0, 80));
    /* مفكرتي: نوع جديد من غير اسم */
    await p.evaluate(() => { location.hash = '#notes' }); await sleep(400);
    await p.ev(`(()=>{const b=[...document.querySelectorAll('#ntMode button')].find(x=>!/اقتباسات/.test(x.textContent));b.click();$('#noteForm').open=true;nf.elements.kind.value='أخرى';renderKinds('أخرى')})()`); await sleep(150);
    await p.click('#nkAdd'); await sleep(80);
    ok(await toastT() === (f ? 'اكتبي اسم النوع أولًا' : 'اكتب اسم النوع أولًا'), 'نوع جديد من غير اسم' + n, await toastT());
    await p.fill('#nkNew', 'خطبة'); await p.click('#nkAdd'); await sleep(120);
    ok(await p.ev(`NK.includes('خطبة')&&nf.elements.kind.value==='خطبة'`), 'وبالاسم: اتضاف واتختار' + n, await p.ev('[NK.join(),nf.elements.kind.value]'));
    /* اقتباس جديد: «نسخ» وهو فاضي */
    await p.ev(`(()=>{$('#lqNew').click()})()`); await sleep(200); await p.click('#qsvCopy'); await sleep(80);
    ok(await toastT() === (f ? 'اكتبي الاقتباس أولًا' : 'اكتب الاقتباس أولًا') && !/تم النسخ/.test(await p.evaluate(() => document.querySelector('#qsvCopy').textContent)), '«نسخ» وهو فاضي' + n, await toastT());
    /* كل فورم بمسافات بس: المتصفح يروح للخانة المطلوبة (invalid)، أو رسالة، أو تركيز. كان «أضف» بيسكت */
    await p.ev(`GR.me=[{id:'ABCDE12345',t:'سورة البقرة',k:'count',n:100,d:0,c:0,at:Date.now(),my:3,sum:40,m:2}];1`);
    for (const [v, q] of [['today', '.tkf'], ['today', '#addItem'], ['today', '.grcf'], ['adhkar', '#azf'], ['quran', '#qsf'], ['hifz', '#hfForm'], ['notes', '#nf'], ['sebha', '#sbf'], ['tadhkirat', '#alf'], ['ramadan', '#ramF'], ['shukr', '#grF'], ['subs', '#sf'], ...(f ? [['tasks', '.tkadd']] : [])]) {
      await p.evaluate(v => { location.hash = '#' + v }, v); await sleep(250); if (q === '.grcf') await p.ev('renderGr(),1');
      const r = await p.evaluate(async q => { const F = document.querySelector(q); if (!F) return 'مش موجود'; let e = F; while ((e = e.parentElement)) { if (e.hidden) e.hidden = false; if (e.tagName === 'DETAILS') e.open = true } let inv = 0; F.addEventListener('invalid', () => inv++, true); const t = document.querySelector('#toast'), t0 = t && !t.hidden ? t.textContent : ''; if (document.activeElement) document.activeElement.blur();
        F.querySelectorAll('input[type=text],input[type=search],input:not([type]),textarea').forEach(i => { i.value = '   ' }); F.querySelector('button:not([type=button])').click(); await new Promise(r => setTimeout(r, 120)); const t1 = t && !t.hidden ? t.textContent : ''; return inv ? 'متصفح' : t1 && t1 !== t0 ? 'رسالة: ' + t1 : F.contains(document.activeElement) && document.activeElement.tagName === 'INPUT' ? 'تركيز' : '' }, q);
      ok(r && r !== 'مش موجود', `فورم ${v} ${q} بمسافات بس: فيه رد${n}`, r)
    }
    /* الهاتف ما فتحش صفحة الإعدادات، أو مفيش تطبيق بريد */
    await p.evaluate(() => { for (const k of ['batterySettings', 'appSettings', 'notifSettings', 'dateSettings', 'exactSettings', 'openLink']) window.__R['AwbahNative.' + k] = { opened: false } });
    await p.evaluate(() => { location.hash = '#settings' }); await sleep(300); await p.evaluate(() => { document.querySelector('#rpBat').closest('details').open = true }); await p.ev(`sgOpen(document.querySelector('#v-settings .stgp[data-sg=azkar]'))`); await sleep(150);
    await p.click('#rpBat'); ok(await until(async () => /تعذّر فتح إعدادات الهاتف/.test(await toastT())) && (await toastT()).includes(f ? 'افتحيها بنفسكِ، ثم «التطبيقات» ← «أوبة»' : 'افتحها بنفسك، ثم «التطبيقات» ← «أوبة»'), 'إعدادات البطارية ما فتحتش: بيقول مكانها' + n, await toastT());
    for (const [k, want] of [['n', 'التطبيقات'], ['t', 'التاريخ والوقت'], ['x', 'التطبيقات']]) { await p.ev(`toast('—',10)`); await sleep(60); await p.evaluate(k => { window.__R['LocalNotifications.requestPermissions'] = { display: 'denied' }; const b = document.createElement('button'); b.dataset.batfix = k; document.body.append(b); b.click(); b.remove() }, k); ok(await until(async () => (await toastT()).includes('«' + want + '»')), 'ضبط (' + k + '): بيقول المكان' + n, await toastT()) }
    await p.ev(`sgBack()`); await sleep(100); await p.ev(`toast('—',10)`); await p.evaluate(() => { const b = document.querySelector('[data-ab=mail]'); let e = b; while ((e = e.closest('[hidden]'))) e.hidden = false; b.click() }); ok(await until(async () => /نُسخ عنوان بريدنا: awbah\.notes@gmail\.com/.test(await toastT())), 'مفيش تطبيق بريد: العنوان اتنسخ وظهر' + n, await toastT());
    await p.evaluate(() => { for (const k in window.__R) if (/AwbahNative/.test(k)) window.__R[k] = { opened: true } }); await p.ev(`toast('—',10)`); await sleep(80); await p.ev(`batOpenSettings()`); await sleep(200); ok(!/تعذّر/.test(await toastT()), 'ولو الهاتف فتحها: من غير رسالة' + n, await toastT());
    ok(!x.errs.length, 'من غير أخطاء في الكود' + n, x.errs); await x.ctx.close(); sv.close()
  }
  await b.close(); H.done()
})();
