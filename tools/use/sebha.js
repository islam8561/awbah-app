/* السبحة باللمس وبأزرار الصوت، والقيام، والمنبهات */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch();
  const ctx = await L.ctx(b), x = await H.open(b, sv.url, { ls: H.base, ctx, R: { 'AwbahNative.volKeys': {}, 'AwbahNative.dim': {} } }), p = x.p, T = await L.touch(ctx, p);
  const calls = re => p.evaluate(re => (window.__calls || []).map(c => JSON.stringify(c)).filter(c => new RegExp(re).test(c)), re);
  const vol = () => p.evaluate(() => { const f = (window.__L || {}).volkey || []; (Array.isArray(f) ? f : [f]).forEach(g => g({})) });
  await p.evaluate(() => { location.hash = '#sebha' }); await sleep(500);
  /* هدف يومي: زر «+» و«−» */
  await p.click('[data-sbg="subhan"]'); await p.click('[data-sbg="subhan"]'); await sleep(100);
  ok(await p.ev(`tbCnt('subhan')`) === 2, 'الهدف: كل دوسة واحدة', await p.ev(`tbCnt('subhan')`));
  await p.click('[data-sbgm="subhan"]'); await sleep(100); ok(await p.ev(`tbCnt('subhan')`) === 1, '«−»');
  /* السبحة الكاملة */
  await p.click('[data-sb="hamd"]'); await p.click('[data-sbt="33"]'); await p.click('#sbGo'); await sleep(200);
  ok(await p.isVisible('#sebha'), 'السبحة اتفتحت');
  for (let i = 0; i < 32; i++) await T.tap(195, 400);
  await sleep(150);
  ok(await p.innerText('#sbCount') === '٣٢', '٣٢ لمسة = ٣٢', await p.innerText('#sbCount'));
  await T.tap(195, 400); await sleep(120);
  ok(await p.innerText('#sbCount') === '٣٣' && /تمّ/.test(await p.innerText('#sbMeta')) && await p.isVisible('#sbNx') && /الله أكبر/.test(await p.innerText('#sbNx')), 'الدورة خلصت: العدد كامل وزرار التالي', [await p.innerText('#sbCount'), await p.innerText('#sbMeta'), await p.innerText('#sbNx')]);
  await sleep(1500); ok(await p.innerText('#sbCount') === '٣٣', 'وبتفضل لحد اللمسة الجاية', await p.innerText('#sbCount'));
  await vol(); await vol(); await sleep(60); ok(/الدورة ٢/.test(await p.innerText('#sbMeta')) && !await p.isVisible('#sbNx'), 'اللمسة اللي بعدها بداية الدورة التانية', await p.innerText('#sbMeta'));
  await sleep(100); ok(await p.innerText('#sbCount') === '٢', 'زرار الصوت بيعدّ', await p.innerText('#sbCount'));
  await p.click('#sbDark'); await sleep(100); ok(await p.evaluate(() => document.querySelector('#sebha').classList.contains('dark')) && (await calls('dim')).length >= 1, 'شاشة داكنة');
  await p.click('#sbDark'); await p.click('#sbZero'); await sleep(80); ok(await p.innerText('#sbCount') === '٠', 'تصفير');
  await p.click('#sbClose'); await sleep(200); ok(!await p.isVisible('#sebha') && await p.ev(`tbCnt('hamd')`) === 35, 'قفل: العدد في اليوم ٣٥', await p.ev(`tbCnt('hamd')`));
  await vol(); await sleep(80); ok(await p.ev(`tbCnt('hamd')`) === 35, 'والسبحة مقفولة: زرار الصوت ما بيعدّش');
  /* من سطر الهدف: العدّ على هدف اليوم */
  await p.ev(`(()=>{S.cfg.targets={...(S.cfg.targets||{}),tb_akbar:5};saveCfg()})()`); await sleep(100);
  await p.evaluate(() => { const a = document.createElement('a'); a.dataset.sbgo = 'akbar'; a.id = 'zzgo'; a.href = '#'; document.body.appendChild(a); a.click(); a.remove() }); await sleep(150);
  ok(/هدف اليوم ٥/.test(await p.innerText('#sbMeta')), 'من سطر الهدف', await p.innerText('#sbMeta'));
  for (let i = 0; i < 5; i++) await T.tap(195, 400);
  await sleep(150); ok(/أكملتَ هدف اليوم/.test(await p.innerText('#sbMeta')), 'اكتمال الهدف', await p.innerText('#sbMeta'));
  await sleep(800); await T.tap(195, 400); await sleep(100); ok(await p.innerText('#sbCount') === '٦', 'وبعد الهدف بيكمّل عدّ', await p.innerText('#sbCount'));
  await p.evaluate(() => document.querySelector('#sbClose').click()); await sleep(150);
  /* «التالي»: اللمسة السريعة بعد التمام بتتعدّ، وبعد لحظة الزرار بينقل للذكر اللي بعده */
  await p.evaluate(() => { location.hash = '#sebha' }); await sleep(200); await p.ev(`(SB.sel='subhan',SB.target=3,sbStart(),1)`); const s0 = await p.ev(`tbCnt('subhan')`), h0 = await p.ev(`tbCnt('hamd')`), nb = async () => { const r = await p.locator('#sbNx').boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2] };
  for (let i = 0; i < 3; i++) await T.tap(195, 400); await T.tap(...await nb()); await sleep(60); ok(await p.ev(`tbCnt('subhan')`) === s0 + 4 && await p.ev('SB.sel') === 'subhan', 'لمسة سريعة على مكان «التالي» = عدّة', await p.ev(`tbCnt('subhan')`) - s0);
  await T.tap(195, 400); await T.tap(195, 400); await sleep(800); await p.click('#sbNx'); await sleep(80); ok(await p.ev('SB.sel') === 'hamd' && await p.innerText('#sbCount') === '٠' && await p.ev(`tbCnt('hamd')`) === h0, '«التالي» بينقل للحمد لله من غير ما يعدّ', await p.innerText('#sbText'));
  /* العقد: الخرز بيتحرك، والاهتزاز: عدّة، وأطول كل ٣٣، وهزّتين عند التمام */
  ok(await p.evaluate(() => document.querySelectorAll('#sbBeads circle').length) > 4, 'العقد مرسوم');
  const hp = async () => { await sleep(500); return (await calls('^."Haptics')).map(c => /vibrate/.test(c) ? 'V' : 'i').join('') }, clr = () => p.evaluate(() => { window.__calls.length = 0 });
  await clr(); await T.tap(195, 400); ok(await hp() === 'i', 'عدّة: هزة خفيفة', await hp()); await clr(); await T.tap(195, 400); await T.tap(195, 400); ok(await hp() === 'iVV', 'التمام: هزّتين', await hp());
  await p.ev(`(SB.target=0,sbStart(),SB.count=32,1)`); await clr(); await T.tap(195, 400); ok(await hp() === 'V', 'كل ٣٣: هزة أطول', await hp());
  await p.click('#sbSnd'); ok(await p.ev('UI.fxt') === 1 && await p.getAttribute('#sbSnd', 'aria-pressed') === 'true', 'زرار الصوت من جوّه السبحة'); await p.click('#sbSnd'); await p.evaluate(() => document.querySelector('#sbClose').click()); await sleep(120);
  await p.click('[data-sbfs="3"]'); ok(await p.ev('UI.fxs') === 3 && await p.getAttribute('[data-sbfs="3"]', 'aria-pressed') === 'true', 'قوة الاهتزاز');
  await p.click('[data-sbfx="fxv"]'); ok(await p.ev('UI.fxv') === 0, 'مفتاح الاهتزاز'); await p.ev(`(SB.target=0,sbStart(),1)`); await clr(); await T.tap(195, 400); ok(await hp() === '', 'مقفول: من غير هز', await hp()); await p.evaluate(() => document.querySelector('#sbClose').click()); await p.click('[data-sbfx="fxv"]'); await p.click('[data-sbfs="2"]');
  /* ذكر خاص */
  await p.evaluate(() => { const f = document.querySelector('#sbf'); for (let n = f; n; n = n.parentElement) if (n.tagName === 'DETAILS') n.open = true }); await p.fill('#sbf [name="t"]', 'رب اغفر لي'); await p.evaluate(() => document.querySelector('#sbf').requestSubmit()); await sleep(150);
  ok(await p.ev(`SB.sel===CU.tasbih[0].id`) && /رب اغفر لي/.test(await p.innerText('#sbList')), 'ذكر أضفته');
  await p.fill('#sbTc', '7'); await p.dispatchEvent('#sbTc', 'change'); await sleep(80); ok(await p.ev('SB.target') === 7, 'عدد خاص', await p.ev('SB.target'));
  await p.evaluate(() => document.querySelector('[data-sbrm]').click()); await sleep(80); await p.evaluate(() => { const e = document.querySelector('[data-sbrm]'); if (e) e.click() }); await sleep(120); ok(await p.ev('CU.tasbih.length') === 0 && await p.ev('SB.sel') !== undefined, 'حذف الذكر', await p.ev('SB.sel'));
  ok(await p.innerText('#sbText') !== '' && !/undefined/.test(await p.innerText('#v-sebha')), 'الشاشة سليمة بعد الحذف');
  /* القيام */
  await p.ev(`qyOpen()`); await sleep(150);
  await p.selectOption('#qyS', '114'); await sleep(50); await p.fill('#qyA', '٣'.replace('٣', '3')); await p.dispatchEvent('#qyA', 'change'); await sleep(80);
  let t = (await p.innerText('.qyr')).replace(/\s+/g, ' '); ok(/سورة الناس — الآية ٦/.test(t) && /إلى آخر المصحف/.test(t), 'القيام: آخر المصحف', t);
  await p.selectOption('#qyS', '1'); await p.click('[data-qyg="100"]'); await sleep(80); t = (await p.innerText('.qyr')).replace(/\s+/g, ' '); ok(/سورة البقرة — الآية ٩٣/.test(t) && /القانتين/.test(t), '١٠٠ آية من الفاتحة', t);
  await p.click('[data-qylog]'); await sleep(200); ok(await p.ev(`day(QY.k).v.qy`) === 100, 'سُجّلت', await p.ev(`day(QY.k).v`)); ok(await p.evaluate(() => localStorage.getItem('qyNext')) === '101', 'والليلة الجاية من بعدها');
  await p.ev(`qyOpen()`); await sleep(100); ok(await p.inputValue('#qyS') === '2' && await p.inputValue('#qyA') === '٩٤', 'فتح تاني: من مكان الوقوف', [await p.inputValue('#qyS'), await p.inputValue('#qyA')]);
  await p.click('[data-qyread]'); await sleep(900); ok(await p.evaluate(() => location.hash) === '#quran' && await p.ev('Q.page') === await p.ev('gpage(101)'), 'اقرأ في المصحف: صفحتها', await p.ev('Q.page'));
  /* المنبهات */
  await p.evaluate(() => { location.hash = '#tadhkirat' }); await sleep(400);
  const n0 = await p.ev('S.alarms.length');
  const add = async (l, tm, rep, o = {}) => {
    await p.evaluate(() => { const e = document.querySelector('#alBox'); for (let n = e; n; n = n.parentElement) if (n.tagName === 'DETAILS') n.open = true }); await p.fill('#alf [name="label"]', l); await p.fill('#alf [name="time"]', tm); await p.selectOption('#alf [name="rep"]', rep);
    for (const d of o.days || []) await p.evaluate(d => { document.querySelector(`#alf [name="d${d}"]`).checked = true }, d); if (o.date) await p.fill('#alf [name="date"]', o.date); await p.evaluate(() => document.querySelector('#alf').requestSubmit()); await sleep(120)
  };
  await add('دواء', '08:15', 'daily'); await add('درس', '19:00', 'days', { days: [1, 3] }); await add('دواء', '08:15', 'daily');
  ok(await p.ev('S.alarms.length') === n0 + 2, 'منبهين، والمكرر ما اتضافش', await p.ev('S.alarms.map(a=>a.label+a.time)'));
  await add('موعد', '00:01', 'once', { date: await p.ev('today()') }); ok(await p.ev('S.alarms.length') === n0 + 2 && /هذا الوقت مضى/.test(await p.evaluate(() => document.querySelector('#toast').textContent)), '«مرة واحدة» في وقت فات: رسالة');
  const id = await p.ev(`S.alarms.find(a=>a.label==='درس').id`); await p.evaluate(() => { document.querySelector('#alCancel').click() }); await p.click(`[data-aled="${id}"]`); await sleep(150);
  ok(await p.inputValue('#alf [name="label"]') === 'درس' && await p.evaluate(() => document.querySelector('#alf [name="d1"]').checked && document.querySelector('#alf [name="d3"]').checked && !document.querySelector('#alf [name="d2"]').checked), 'تعديل: بأيامه'); await p.fill('#alf [name="time"]', '20:30'); await p.evaluate(() => document.querySelector('#alf').requestSubmit()); await sleep(120); ok(await p.ev(`S.alarms.find(a=>a.id==='${id}').time`) === '20:30', 'اتعدّل');
  await p.click(`[data-alon="${id}"]`); await sleep(100); ok(await p.ev(`S.alarms.find(a=>a.id==='${id}').on`) === false, 'إيقاف'); await p.click(`[data-aldel="${id}"]`); await sleep(80); await p.click(`[data-aldel="${id}"]`); await sleep(120); ok(!await p.ev(`S.alarms.some(a=>a.id==='${id}')`), 'حذف');
  ok(!x.errs.length,'من غير أخطاء في الكود',x.errs); await b.close(); sv.close(); await H.done()
})();
