/* «قائمة المهام ♡» من أولها لآخرها: تعديل في مكانه، بحث في المكتملة، بدء اليوم من جديد، المية، العادات، والاسم في التشجيع */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch();
  const kd = n => { const d = new Date(Date.now() - n * 864e5); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) }, T = kd(0), Y = kd(3);
  const db = JSON.stringify({ 'config/tasks': { days: { [Y]: { t: [{ i: 'o1', x: 'شراء الدواء', d: 1 }, { i: 'o2', x: 'مهمة ما خلصتش', d: 0 }], g: [], p: ['', '', '', '', ''], pd: [0, 0, 0, 0, 0], w: 0, n: '' } }, hb: [], pf: {}, _t: 1 } });
  const x = await H.open(b, sv.url, { ls: { ...H.base, ui: { ...H.base.ui, addr: 'f', nm: '' }, 'daftari-db': db }, w: 390, h: 800 }), p = x.p; await sleep(500);
  await p.evaluate(() => { location.hash = '#tasks' }); await sleep(400); const txt = () => p.evaluate(() => document.querySelector('#tkRoot').innerText), day = () => p.ev(`JSON.parse(JSON.stringify(TK.days['${T}']||{}))`);
  ok(/اكتبي اسمكِ من الإعدادات/.test(await txt()), 'من غير اسم: بيقول منين يتكتب');
  const add = async (f, t) => { await p.fill(`[data-tkf="${f}"] input`, t); await p.press(`[data-tkf="${f}"] input`, 'Enter'); await sleep(120) };
  await add('t', 'مكالمة أمي'); await add('t', 'ترتيب المكتب'); await add('g', 'ورد اليوم'); await add('h', 'رياضة'); let d = await day(); ok(d.t.length === 3 && d.t[0].x === 'مهمة ما خلصتش' && d.g.length === 1 && await p.ev('TK.hb.length') === 1, 'إضافة مهمة وهدف وعادة، واللي ما خلصتش من ٣ أيام اتنقلت للنهارده', d);
  await add('t', '   '); ok((await day()).t.length === 3, 'مهمة فاضية: ما بتتضافش');
  const id = d.t[1].i; await p.click(`[data-tked="t:${id}"]`); await sleep(100); ok(await p.evaluate(() => document.activeElement && document.activeElement.id === 'tkEI'), 'تعديل: الخانة مفتوحة في مكانها'); await p.fill('#tkEI', 'مكالمة أمي وأبي'); await p.press('#tkEI', 'Enter'); await sleep(120);
  ok((await day()).t[1].x === 'مكالمة أمي وأبي' && !(await p.evaluate(() => !!document.querySelector('#tkEI'))), 'واتحفظ واتقفلت'); await p.click(`[data-tked="t:${id}"]`); await p.fill('#tkEI', ''); await p.press('#tkEI', 'Enter'); await sleep(100); ok((await day()).t[1].x === 'مكالمة أمي وأبي', 'مسح الكلام كله: الاسم القديم بيفضل');
  await p.click(`[data-tked="g:${d.g[0].i}"]`); await p.fill('#tkEI', 'ورد وتفسير'); await p.press('#tkEI', 'Enter'); await sleep(100); ok((await day()).g[0].x === 'ورد وتفسير', 'وتعديل الهدف');
  /* تمام */
  await p.click(`[data-tkt="t:${id}"]`); await sleep(150); ok(/المكتملة \(١\)/.test(await txt()), 'المهمة خلصت: نزلت في المكتملة'); await p.click(`[data-tkt="t:${d.t[2].i}"]`); await p.click(`[data-tkt="t:${d.t[0].i}"]`); await sleep(200); ok((await day()).cel === 1, 'كله خلص: التهنئة مرة');
  await p.evaluate(() => { const e = document.querySelector('#tkDn'); if (!e.open) e.querySelector('summary').click() }); await sleep(100); await p.fill('#tkQ', 'دواء'); await sleep(120);
  ok(/شراء الدواء/.test(await p.evaluate(() => document.querySelector('#tkQR').innerText)), 'بحث في المكتملة: لقى مهمة من ٣ أيام', await p.evaluate(() => document.querySelector('#tkQR').innerText)); await p.fill('#tkQ', 'مش موجودة'); await sleep(100); ok(/لا توجد مهمة مكتملة/.test(await p.evaluate(() => document.querySelector('#tkQR').innerText)), 'واللي مش موجودة: رسالة'); await p.fill('#tkQ', '');
  /* الأولويات والمية والعادة والملاحظة */
  await p.fill('[data-tkp="0"]', 'أهم حاجة'); await p.click('[data-tkpd="0"]'); await sleep(100); await p.click('[data-tkw="7"]'); await sleep(120); d = await day(); ok(d.p[0] === 'أهم حاجة' && d.pd[0] === 1 && d.w === 8, 'أولوية و٨ أكواب', d); await p.click('[data-tkw="7"]'); await sleep(80); ok((await day()).w === 7, 'والضغط على آخر كوب بيرجّعه');
  await p.evaluate(() => document.querySelector('[data-tkh]').click()); await sleep(80); ok(Object.keys(await p.ev('TK.hb[0].done')).length === 1, 'العادة اتعلّمت على يوم'); await p.fill('#tkNote', 'ملاحظة'); await sleep(60);
  /* بدء اليوم من جديد */
  await p.evaluate(() => document.querySelector('[data-tkrs]').click()); await sleep(80); ok((await day()).w === 7, 'البدء من جديد: بيسأل الأول'); await p.evaluate(() => document.querySelector('[data-tkrs]').click()); await sleep(120); d = await day(); ok(d.w === 0 && d.t.every(t => !t.d) && d.pd[0] === 0 && d.t.length === 3 && d.n === 'ملاحظة' && d.p[0] === 'أهم حاجة', 'وبعد التأكيد: العلامات بس اللي بتتصفّر، والكلام موجود', d);
  /* الاسم */
  await p.ev(`(()=>{UI.nm='سارة أحمد';saveUI();renderTasks()})()`); await sleep(80); ok(/باسم «سارة/.test(await txt()), 'بعد كتابة الاسم: بيظهر في التشجيع', (await txt()).slice(-260)); await p.evaluate(() => document.querySelector('[data-tkth="night"]').click()); await sleep(100);
  await p.evaluate(() => document.querySelector(`[data-tkhd]`).click()); await sleep(80); await p.evaluate(() => document.querySelector(`[data-tkhd]`).click()); await sleep(100); ok(await p.ev('TK.hb.length') === 0, 'حذف العادة'); await sleep(900);
  await p.reload(); await sleep(900); await p.evaluate(() => { location.hash = '#tasks' }); await sleep(300); d = await day(); ok(d.t.length === 3 && d.t[1].x === 'مكالمة أمي وأبي' && await p.ev('TK.pf.th') === 'night' && await p.ev('TK.hb.length') === 0, 'وبعد قفل وفتح كله محفوظ', d);
  ok(!x.errs.length, 'من غير أخطاء في الكود', x.errs); await b.close(); sv.close(); await H.done()
})();
