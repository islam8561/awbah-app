/* «التكرار الدائري» في صفحة الحفظ (docs/mockups.md): ترتيب الخطوات والتكرار، المقطع بيكمل لوحده، السابق والتالي والإيقاف، الوقوف في النص والرجوع بعد قفل التطبيق،
   النت قطع، سورة مش عند القارئ، الأرقام، تغيير الاختيار والتوقيت لسه بيتحمّل، خطة الحفظ، وصفحة «الحفظ والتكرار» العادية زي ما هي. بالصيغتين */
const L = require('./lib.js'), { H } = L, { ok, sleep, until } = H;
(async () => {
  const b = await H.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), W = H.wav(60), CO = { 'Access-Control-Allow-Origin': '*' };
  const run = async addr => {
    const f = addr === 'f', n = f ? ' (مؤنث)' : '', sv = await H.serve(process.env.WWW || H.NEW, 0); let cut = 0, slow = 0, ms = 400, none = 0, gap = 100;
    const x = await H.open(b, sv.url, { ls: { ...H.base, ui: { ...H.base.ui, addr }, libRT: '{}' }, net: true, R: {} }), p = x.p;
    await x.ctx.route(u => !/^(127\.0\.0\.1|localhost)$/.test(new URL(u).hostname) && /^http/.test(u.toString()), async r => {
      const u = r.request().url();
      if (/ayat_timing/.test(u)) { if (slow) await sleep(slow); if (cut) return r.abort(); return r.fulfill({ status: 200, contentType: 'application/json', headers: CO, body: none ? '[]' : JSON.stringify(Array.from({ length: 31 }, (_, i) => ({ ayah: i, start_time: i * ms, end_time: (i + 1) * ms - gap }))) }) }
      if (!/\.mp3/.test(u) || cut) return r.abort(); const g = /bytes=(\d+)-(\d*)/.exec(r.request().headers().range || ''), a = g ? +g[1] : 0, z = g && g[2] ? Math.min(+g[2], W.length - 1) : W.length - 1;
      return r.fulfill({ status: g ? 206 : 200, headers: { ...CO, 'Content-Type': 'audio/wav', 'Accept-Ranges': 'bytes', ...(g ? { 'Content-Range': `bytes ${a}-${z}/${W.length}` } : {}), 'Content-Length': String(z - a + 1) }, body: W.subarray(a, z + 1) })
    });
    const J = async c => JSON.parse(await p.ev(`JSON.stringify(${c})`)), T = s => p.evaluate(s => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.textContent.trim() : '' }, s);
    const st = () => J('({H:LP.hz&&{i:LP.hz.i,rep:LP.hz.rep,cur:LP.hz.cur,done:LP.hz.done,cy:!!LP.hz.cy,L:LP.hz.cy&&LP.hz.cy.map(rkLab)},pl:!!(LP.el&&!LP.el.paused),t:LP.el?LP.el.currentTime:0,c:LS.c,u:LP.it&&LP.it.url})'), go = async h => { await p.evaluate(h => { location.hash = h }, h); await sleep(400) };
    const set = async (s, a, z) => { await p.selectOption('#rkS', String(s)); for (const [q, v] of [['#rkA', a], ['#rkB', z]]) { await p.fill(q, String(v)); await p.dispatchEvent(q, 'change') } };
    await go('#hifz');
    ok(await T('#rkGo') === (f ? 'ابدئي الحفظ' : 'ابدأ الحفظ') && /المدة المتوقعة: \S+ (دقائق|دقيقة) تقريبًا/.test(await T('#rkT')), 'المقطع الجديد والمدة من غير نت' + n, [await T('#rkGo'), await T('#rkT')]);
    ok(!await p.isVisible('#rkR'), 'النادر مقفول' + n); await p.click('#rkMo summary'); await sleep(60);
    ok(await J("[...document.querySelectorAll('#hfCyc .chip.on')].map(e=>e.textContent)").then(a => a.join() === 'التكرار الدائري,٣,٣') && await p.inputValue('#rkR') === 'husary_r6', 'المختار: ٣ و٣ والحصري المعلّم' + n); ok(await p.isChecked('#rkG'), 'ووقت الترديد شغال' + n);
    /* الأرقام والحدود */
    await set(67, '٢٨', '٩٩'); let s = await st(); ok(s.c.a === 28 && s.c.b === 30, 'إلى آية أكبر من السورة: وقفت عند آخرها' + n, s.c); await set(2, 1, 200); s = await st(); ok(s.c.b === 20 && /٢٠ آية/.test(await T('#toast')), 'أكتر من ٢٠ آية: ٢٠ ورسالة' + n, [s.c.b, await T('#toast')]);
    /* ترتيب الخطوات: كل آية ٣، والربط ٢ */
    await set(67, 1, 4); await p.click('[data-rkn="rl:2"]'); await until(() => p.ev("!!localStorage.getItem('tm:332:67')"), 4000); await p.click('#rkGo button'); ok(await until(async () => (await st()).pl, 6000), 'اشتغل' + n, await st());
    s = await st(); ok(s.H.L.join() === '١,٢,١+٢,٣,١–٣,٤,١–٤' && /husary\/r6\/067/.test(s.u), 'الخطوات ٧ زي التصميم' + n, s.H.L); ok(await T('#rkN') === 'الخطوة ١ من ٧' && await T('#rkP') === 'التكرار ١ من ٣' && /الحفظ · الملك ١–٤/.test(await T('#hfCyc h3')) && !await T('#hfPlan') && !await T('#lsMini'), 'العنوان والعدّاد، وباقي الصفحة والشريط الصغير مستخبيين' + n, [await T('#rkN'), await T('#rkP'), await T('#hfCyc h3'), await T('#lsMini')]);
    await p.click('#rkPl'); await until(async () => !(await st()).pl);
    const seq = await J("(()=>{const o=[];rkGo(0);for(let k=0;k<60&&!LP.hz.done;k++){o.push([LP.hz.i+1,LP.hz.rep,LP.hz.cur].join(''));hzAdvance(false)}return o})()"), want = []; [[1, 1], [2, 2], [1, 2], [3, 3], [1, 3], [4, 4], [1, 4]].forEach(([a, z], i) => { for (let r = 1; r <= (a === z ? 3 : 2); r++)for (let c = a; c <= z; c++)want.push([i + 1, r, c].join('')) });
    ok(seq.join() === want.join(), 'كل القراءات بالترتيب (' + want.length + ')' + n, seq.join(' ')); ok(await T('#rkN') === 'اكتمل المقطع ✓' && await T('#rkNx') === 'مقطع جديد' && (await st()).c.i === 0, 'اكتمل' + n, await T('#rkN'));
    /* السابق والتالي وشريط الخطوات */
    ok(await T('#rkPl') === (f ? 'سمّعي من حفظكِ' : 'سمّع من حفظك'), 'وبعده التسميع' + n, await T('#rkPl')); await p.click('#rkPv'); await until(async () => (await st()).pl); s = await st(); ok(s.H.i === 0 && !s.H.done && s.pl, '«إعادة»: من الأول' + n, s.H); await p.click('#rkPl'); await until(async () => !(await st()).pl); await p.click('[data-rki="2"]'); s = await st(); ok(s.H.i === 2 && s.H.cur === 1, 'لمس خطوة' + n, s.H); ok(await J("[...document.querySelectorAll('.rkst .ok')].length") === 2 && await p.getAttribute('.rkst .on', 'aria-current') === 'step' && await J("[...document.querySelectorAll('#hfCyc .hza.mem')].map(e=>+e.dataset.rky)").then(a => a.join() === '2'), 'اللي خلص والحالية والباهتة' + n);
    await p.click('#rkNx'); s = await st(); ok(s.H.i === 3 && s.H.cur === 3, 'التالي' + n, s.H); await p.click('[data-rki="0"]'); ok(await p.isDisabled('#rkPv'), 'أول خطوة: السابق مقفول' + n);
    /* بره الصفحة والوقوف في النص */
    await p.click('[data-rki="4"]'); await p.click('#rkPl'); await until(async () => (await st()).pl); await go('#today'); ok(/الحفظ · الملك/.test(await T('#lsMini')), 'بره الصفحة: الشريط الصغير' + n, await T('#lsMini')); await p.evaluate(() => document.querySelector('#lsMini .lst').click()); await sleep(400); ok(await p.evaluate(() => location.hash) === '#hifz' && !!await T('#rkN'), 'ولمسه بيرجّع للحفظ' + n);
    await go('#listen'); ok(!await p.isVisible('#lsBar') && await p.isVisible('#lsMini'), 'صفحة الاستماع: الشريط الصغير بس' + n); await go('#hifz');
    await p.click('#rkPl'); await until(async () => !(await st()).pl); const k = (await st()).c; await p.reload(); await p.waitForFunction(() => window.__ev); await go('#hifz'); await p.click('#rkMo summary'); s = await st(); ok(s.c.i === k.i && s.c.i > 0 && await J("rkSteps(LS.c).length") === 7 && /٧/.test(await T('#rkGo')) && /من البداية/.test(await T('#rkGo')), 'بعد قفل التطبيق: تابع من نفس الخطوة' + n, [k, await T('#rkGo')]);
    await p.click('#rkGo button'); await until(async () => (await st()).pl, 6000); s = await st(); ok(s.H.i >= k.i && s.H.i > 0, 'وتابع' + n, s.H); await p.click('#rkX'); await sleep(200); s = await st(); ok(!s.H && !s.pl && !!await T('#hfPlan') && !!await T('#rkS'), 'إنهاء: الصفحة رجعت' + n);
    /* مقطع بيكمل لوحده بالصوت، وبعده المقطع اللي بعده */
    await set(67, 1, 2); await p.click('[data-rkn="ra:1"]'); await p.click('[data-rkn="rl:1"]'); await p.click('#rkGo button'); ok(await until(async () => { const y = await st(); return y.H && y.H.done && !y.pl }, 9000), 'المقطع كمل لوحده ووقف' + n, await st()); await p.click('#rkNx'); s = await st(); ok(s.c.a === 3 && s.c.b === 4 && !s.H, 'مقطع جديد: الآيات اللي بعده' + n, s.c);
    /* وقت الترديد: السكوت اللي بعد الآية في التسجيل بيتسمع، ومن غيره بينطّ */
    ms = 2000; gap = 1200; const tour = async on => { await p.selectOption('#rkS', '68'); await set(68, 1, 2); if (await p.isChecked('#rkG') !== on) await p.click('#rkG'); const d = await p.ev('(async()=>{localStorage.removeItem("tm:332:68");await hzTiming(332,68);return rkSecs(LS.c)})()'); await p.click('#rkGo button'); await until(async () => (await st()).pl); const t0 = Date.now(); let say = 0; await until(async () => { if (/ردّد/.test(await T('#rkP'))) say = 1; return (await st()).H.done }, 15000); const w = Date.now() - t0; await p.click('#rkX'); return [say, w, +d] };
    const g1 = await tour(true), g0 = await tour(false); ok(g1[0] === 1 && g0[0] === 0 && g1[1] - g0[1] > 2500 && g1[2] - g0[2] > 4, 'وقت الترديد: بيستنى ويقول «ردّد الآن»، والمدة بتحسبه' + n, [g1, g0]); await p.selectOption('#rkR', 'husary_r1'); ok(!await T('#rkGl'), 'وقارئ من غير سكوت: الاختيار مستخبي' + n); await p.selectOption('#rkR', 'husary_r6'); await p.click('#rkG'); ms = 400; gap = 100;
    /* سورة مش عند القارئ */
    await p.selectOption('#rkR', 'refaat_r1'); await p.selectOption('#rkS', '2'); ok(/غير متوفرة/.test(await T('#rkT')) && !!await p.$('[data-rkal]'), 'سورة مش عند القارئ: رسالة وقارئ بديل' + n, await T('#rkT')); await p.click('[data-rkal]'); ok(/الحفظ/.test(await T('#rkGo')), 'والبديل' + n, await T('#rkGo')); await p.selectOption('#rkR', 'husary_r6');
    /* غيّر والتوقيت لسه بيتحمّل */
    slow = 900; await p.selectOption('#rkS', '78'); await p.click('#rkGo button'); await sleep(150); ok(/التحميل/.test(await T('#rkGo')), 'بيقول إنه بيحمّل' + n, await T('#rkGo')); await p.selectOption('#rkS', '80'); await sleep(1400); s = await st(); ok(!s.H && !s.pl && s.c.s === 80 && /الحفظ/.test(await T('#rkGo')), 'والمقطع القديم ما اشتغلش' + n, s); slow = 0;
    /* النت قطع، وقارئ من غير توقيت */
    cut = 1; await p.selectOption('#rkS', '81'); await p.click('#rkGo button'); ok(await until(async () => /تعذّر|لا يوجد اتصال/.test(await T('#toast')), 5000) && !(await st()).H, 'النت قطع: رسالة' + n, await T('#toast')); cut = 0; none = 1; await p.selectOption('#rkS', '82'); await p.click('#rkGo button'); ok(await until(async () => /غير متوفر/.test(await T('#toast')), 5000), 'مفيش توقيت: رسالة' + n, await T('#toast')); none = 0;
    /* خطة الحفظ */
    await p.ev("(LS.c.d='',HF.plan={s:78,a:1,b:40,per:5,done:10,start:today()},hfDrawPlan(),rkDraw(),1)"); s = await st(); ok(s.c.s === 78 && s.c.a === 11 && s.c.b === 15, 'المقطع = ورد اليوم من الخطة' + n, s.c); await set(78, 1, 3); s = await st(); ok(s.c.a === 1 && s.c.b === 3, 'واختياره هو اللي بيمشي' + n, s.c);
    /* «تكرار المقطع» على نفس الشاشة: ما بيلمسش مكان الدائري */
    await p.ev("(Object.assign(LS.c,{r:'husary_r1',s:67,a:1,b:2,m:'h',ha:2,rr:1,gp:0,i:2}),lsSave(),rkDraw(),1)"); await p.click('#rkGo button'); ok(await until(async () => (await st()).pl, 5000), 'تكرار المقطع اشتغل' + n); s = await st(); ok(!s.H.cy && s.c.i === 2 && !await p.$('.rkst'), 'ومن غير خطوات، ومكان الدائري زي ما هو' + n, s); ok(await until(async () => (await st()).H.done, 9000) && !(await st()).pl, 'وبيقف في آخره' + n, await st()); await p.click('#rkX'); await sleep(150); ok(!!await T('#rkS') && !!await T('#hfPlan'), 'وصفحة الحفظ عادية' + n);
    ok(!x.errs.length, 'من غير أخطاء' + n, x.errs); await x.ctx.close(); sv.close && sv.close()
  };
  await Promise.all([run('m'), run('f')]); await b.close(); L.done ? L.done() : H.done && H.done()
})().catch(e => { console.log('✗', e); process.exit(1) });
