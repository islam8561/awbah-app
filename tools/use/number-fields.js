/* كل خانة رقم في التطبيق: بتتكتب من لوحة المفاتيح بالأرقام العربية («٢٣») وبالإنجليزي («23»)، واللي بيتحفظ رقم صح، واللي بيتعرض بالشكل اللي المستخدم مختاره.
   الأصل: type="number" كان بيرمي «٢٣» لو لغة الهاتف مش عربية (١٩ خانة، من ١٦٨). */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
const ar = s => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch();
  const pdf = await L.mkpdf(b, 6);
  const run = async (num, f) => {
    const ui = { ...H.base.ui, num }, x = await H.open(b, sv.url, { ls: { ...H.base, ui } }), { p } = x; await sleep(700);
    const D = num === 'lat' ? String : ar, tag = num === 'lat' ? ' (إنجليزي)' : '';
    const go = async (h, ms = 300) => { await p.ev(`(location.hash='${h}',1)`); await sleep(ms) };
    /* يكتب زي أي حد: يمسح اللي مكتوب ويكتب، وبعدين يسيب الخانة */
    const type = async (sel, v) => { const e = p.locator(sel).first(); await e.scrollIntoViewIfNeeded().catch(() => {}); await e.click(); await p.keyboard.press('Control+A'); await p.keyboard.press('Delete'); await p.keyboard.type(D(v)); await e.evaluate(q => q.blur()); await sleep(180) };
    const val = sel => p.locator(sel).first().inputValue();
    try { await f({ x, p, go, type, val, D, tag }) } catch (e) { ok(false, 'CRASH' + tag, String(e && e.stack || e).slice(0, 600)) }
    ok(!x.errs.length, 'من غير أخطاء في الكود' + tag, x.errs); await x.ctx.close()
  };
  const ALL = async ({ p, go, type, val, D, tag }) => {
    const is = async (n, code, want) => { const v = await p.ev(code); ok(JSON.stringify(v) === JSON.stringify(want), n + tag, v) };
    const sh = async (n, sel, want) => { const v = await val(sel); ok(v === D(want), n + ': معروض بنفس شكل الأرقام' + tag, v) };
    /* المحاسبة: العدّاد، وهدفه، وبند جديد */
    await go('today'); const id = await p.evaluate(() => { const e = [...document.querySelectorAll('#v-today [data-num]')].find(e => e.getClientRects().length) || document.querySelector('#v-today [data-num]'); let d = e; while (d) { if (d.tagName === 'DETAILS') d.open = true; if (d.hidden) d.hidden = false; d = d.parentElement } return e.dataset.num });
    await type(`#v-today [data-num="${id}"]`, 14); await is('عدّاد في المحاسبة', `+day(today()).v['${id}']`, 14); await sh('العدّاد', `#v-today [data-num="${id}"]`, 14);
    await p.evaluate(() => { let d = document.querySelector('#addItem'); while (d) { if (d.tagName === 'DETAILS') d.open = true; d = d.parentElement } }); await p.ev(`(renderCfg(),1)`);
    const tg = await p.evaluate(() => document.querySelector('#cfg input[data-tg]').dataset.tg); await type(`#cfg input[data-tg="${tg}"]`, 12); await is('هدف بند', `S.cfg.targets['${tg}']`, 12);
    await p.fill('#addItem [name=label]', 'بند للتجربة'); await p.selectOption('#addItem [name=type]', 'count'); await type('#addItem [name=t]', 30); await p.evaluate(() => document.querySelector('#addItem').requestSubmit()); await sleep(150); await is('بند جديد بهدف', 'S.cfg.custom[S.cfg.custom.length-1].t', 30); await sh('الخانة بعد الإضافة', '#addItem [name=t]', 1);
    /* المصحف: الصفحة */
    await go('quran', 900); await p.ev(`(qTools(true),$('#qToolBox').hidden=false,1)`); await type('#qPg', 23); await is('صفحة المصحف', 'Q.page', 23); await sh('صفحة المصحف', '#qPg', 23);
    await type('#qPg', ''); await is('خانة الصفحة فاضية: المكان ما بيضيعش', 'Q.page', 23); await sh('وبترجع لرقمها', '#qPg', 23);
    /* قيام الليل: الآية */
    await p.ev(`(qyOpen(),1)`); await sleep(150); await type('#qyA', 5); await is('آية البداية في القيام', 'QY.a', 5); await sh('آية القيام', '#qyA', 5); await type('#qyA', 999); await is('رقم أكبر من السورة بيقف عند آخرها', 'QY.a===QM.SL[QY.s][1]', true); await p.ev(`($('#qySheet').hidden=true,1)`);
    /* الأذكار: ذكر خاص */
    await go('adhkar', 500); await p.evaluate(() => { document.querySelector('#azf').closest('details').open = true }); await p.fill('#azf [name=t]', 'ذكر للتجربة'); await type('#azf [name=n]', 33); await p.evaluate(() => document.querySelector('#azf').requestSubmit()); await sleep(200); await is('عدد الذكر الخاص', 'CU.adhkar[CU.adhkar.length-1].n', 33);
    /* السبحة: عدد آخر، والأهداف */
    await go('sebha', 400); await type('#sbTc', 77); await is('عدد السبحة', 'SB.target', 77);
    await p.evaluate(() => { document.querySelector('#sbGEd').open = true }); const gl = await p.evaluate(() => document.querySelector('#sbGIn [data-gl]').dataset.gl); await type(`#sbGIn [data-gl="${gl}"]`, 250); await is('هدف الذكر', `tbGoal('${gl}')`, 250); await type(`#sbGIn [data-glc="${gl}"]`, 45); await is('عدد اليوم', `tbCnt('${gl}')`, 45);
    /* الاشتراكات: السعر والتنبيه، وتعديلهم */
    await go('subs', 300); await p.evaluate(() => { document.querySelector('#subForm').open = true }); await p.fill('#sf [name=name]', 'تجربة'); await type('#sf [name=price]', D === String ? '49.5' : '49٫5'); await type('#sf [name=notify]', 10); await p.click('#sfBtn'); await sleep(250);
    await is('سعر الاشتراك وتنبيهه', `(s=>[s.price,s.notify])(S.subs[S.subs.length-1])`, ['49.5', 10]);
    await p.evaluate(() => document.querySelector('#v-subs [data-edit]').click()); await sleep(200); await sh('السعر في التعديل', '#sf [name=price]', '49.5'); await sh('والتنبيه', '#sf [name=notify]', 10);
    for (const [t, w] of [['1,500', '1500'], ['12,5', '12.5'], ['200', '200']]) { await type('#sf [name=price]', t); await is(`السعر «${t}»`, `(v=>/^[\\d٠-٩\\s.,٫٬،]+$/.test(v)?String(nDec(v)):v)(sf.elements.price.value)`, w) }
    /* «مفكرتي»: الدروس */
    await go('notes', 300); await p.evaluate(() => { const f = document.querySelector('[name=tot]').form; let d = f; while (d) { if (d.tagName === 'DETAILS') d.open = true; if (d.hidden) d.hidden = false; d = d.parentElement } f.elements.kind.value = [...f.elements.kind.options].map(o => o.value).find(v => /lect|series|dars|course|lesson/.test(v)) || f.elements.kind.value; f.elements.kind.dispatchEvent(new Event('change', { bubbles: true })) });
    await p.fill('[name=tot] >> nth=0', '').catch(() => {}); if (await p.locator('[name=tot]').first().isVisible()) { await p.evaluate(() => { document.querySelector('[name=tot]').form.elements.title.value = 'سلسلة' }); await type('[name=tot]', 30); await type('[name=dn]', 7); await p.evaluate(() => document.querySelector('[name=tot]').form.requestSubmit()); await sleep(200); await is('عدد الدروس', '(n=>[n.tot,n.dn])(S.notes[S.notes.length-1])', [30, 7]) } else ok(false, 'خانة عدد الدروس ظاهرة');
    /* الموقع بالإحداثيات (بالسالب كمان) */
    await go('qibla', 400); await p.ev(`(PR.gps=0,PR.city='مكاني',renderPrayer(),1)`); await sleep(100); await type('#ptLat', '-6.2088'); await is('خط العرض بالسالب', 'PR.lat', -6.2088); await type('#ptLng', D === String ? '106.8456' : '106٫8456'); await is('خط الطول', 'PR.lng', 106.8456); await type('#ptLat', 95); await is('خط عرض غلط ما بيتحفظش', 'PR.lat', -6.2088); await sh('والخانة بترجع لرقمها', '#ptLat', '-6.2088');
    await p.ev(`(PR.city='القاهرة',PR.cc='EG',PR.lat=30.0444,PR.lng=31.2357,savePR(),1)`);
    /* الإمساك */
    await go('alarms', 400); if (await p.locator('#ptImk').count()) { await type('#ptImk', 15); await is('دقايق الإمساك', 'imkMin()', 15) }
    /* رمضان: ورد الختمة */
    await go('ramadan', 400); await type('#khP', 7); await is('صفحات ختمة رمضان', 'khCfg().p', 7); await sh('الصفحات', '#khP', 7);
    /* الاستماع: استمع وردّد */
    await go('listen', 400); await p.click('#lsMode [data-lsm="h"]'); await sleep(200); await p.selectOption('#hzS', '2'); await sleep(150); await type('#hzB', 12); await type('#hzA', 3); await is('من آية لآية', '[LS.h.a,LS.h.b]', [3, 12]); await type('#hzB', 999); await is('آية بعد آخر السورة', 'LS.h.b===hzCnt(LS.h.s)', true);
    /* مراجعة الحفظ */
    await go('hifz', 600); if (!await p.locator('#hfA').isVisible().catch(() => false)) { await p.evaluate(() => { const e = document.querySelector('#hfEdit'); if (e) e.click() }); await sleep(200) }
    await p.selectOption('#hfS', '2'); await type('#hfA', 5); await type('#hfB', 20); await p.evaluate(() => document.querySelector('#hfForm').requestSubmit()); await sleep(300); await is('خطة الحفظ', '[HF.plan.a,HF.plan.b]', [5, 20]);
  };
  const PDF = async ({ p, type, val, D, tag }) => {
    await p.evaluate(v => { window.__pdf = v }, pdf);
    await p.ev(`(async()=>{const u=Uint8Array.from(atob(__pdf),c=>c.charCodeAt(0));await lbIdb('readwrite',s=>s.put(u,'t1'));LB.books=[{id:'b1',name:'أول.pdf',uri:'idb:t1',size:u.length,page:1,t:1,added:Date.now()}];lbSave();location.hash='#library'})()`); await sleep(400);
    await p.ev(`(()=>{lbOpen('b1');return 1})()`); await p.waitForFunction(() => window.__ev('LB.pages') === 6 && window.__ev('LBS.lines.length') > 0, null, { timeout: 20000 });
    await p.evaluate(() => document.querySelector('#libPage').click()); await sleep(200); await type('#skimPg', 4); await p.click('#skimOk'); await sleep(700); ok(await p.ev('LB.page') === 4, 'صفحة كتاب PDF' + tag, await p.ev('LB.page'));
    await p.evaluate(() => document.querySelector('#libPage').click()); await sleep(200); ok(await val('#skimPg') === D(4), 'ومعروضة بنفس الشكل' + tag, await val('#skimPg')); await p.locator('#skimPg').click(); await p.keyboard.press('Control+A'); await p.keyboard.type(D(2)); await p.keyboard.press('Enter'); await sleep(700); ok(await p.ev('LB.page') === 2, 'وبزرار «تم» في لوحة المفاتيح' + tag, await p.ev('LB.page')); await p.evaluate(() => document.querySelector('#skimX').click());
    await p.ev(`(lqShareOpen({text:'نص للتجربة',book:'أول',bookId:'b1',page:12}),1)`); await sleep(400); ok(await val('#lqShPage') === D(12), 'صفحة الاقتباس معروضة' + tag, await val('#lqShPage')); await type('#lqShPage', 31); await sleep(500); ok(await p.ev('LQSH.page') === 31, 'وتغييرها' + tag, await p.ev('LQSH.page'))
  };
  await Promise.all([run('ar', ALL), run('lat', ALL), run('ar', PDF), run('lat', PDF),
    /* تغيير شكل الأرقام من الإعدادات بيوصل للخانات على طول */
    run('ar', async ({ p, go, val }) => { await go('sebha', 300); await p.evaluate(() => { document.querySelector('#sbGEd').open = true }); const s = '#sbGIn [data-gl]', a = await val(s); ok(/^[٠-٩]+$/.test(a), 'عربي في الأول', a); await p.ev(`(UI.num='lat',saveUI(),applyUI(),1)`); await sleep(200); ok(/^[0-9]+$/.test(await val(s)), 'وإنجليزي بعد التغيير', await val(s)); ok(await p.evaluate(() => document.querySelector('#addItem [name=t]').value) === '1' && await p.evaluate(() => document.querySelector('#sf [name=price]').placeholder) === '20', 'والخانات التانية والمثال') })]);
  await b.close(); sv.close(); await H.done()
})();
