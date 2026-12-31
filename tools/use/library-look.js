/* شكل المكتبة الجديد (بلاغ إسلام ٣١ ديسمبر ٢٠٢٦): الفهرس صفحة كاملة مش نص صفحة تحت النص، ونتائج البحث مش راكبة على بعض وبنص الكتاب الأصلي، ومفيش سطر مصدر فوق النص */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H, fs = require('fs'), path = require('path');
(async () => {
  const bd = path.join(__dirname, '../../docs/books/'), extra = {}; for (const f of ['index.json', 'bukhari.json', 'nawawi.json']) extra['/books/' + f] = fs.readFileSync(bd + f);
  const sv = await H.serve(H.NEW, 0, extra), b = await H.chromium.launch();
  for (const [w, h, sc] of [[390, 780, 100], [320, 600, 130]]) {
    const tag = w + '@' + sc + ': ', ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, locale: 'ar-EG', timezoneId: 'Africa/Cairo' });
    const x = await H.open(b, sv.url, { ls: { ...H.base, ui: { ...(H.base.ui || {}), sc } }, ctx, init: `window.__BOOKS_BASE='/books/'` }), { p } = x;
    const wide = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    await p.evaluate(() => { location.hash = '#library' }); await sleep(500); await p.click('[data-lbm="awbah"]'); await sleep(500);
    ok(await wide() && await p.evaluate(() => [...document.querySelectorAll('.bkrow')].every(r => { const q = r.getBoundingClientRect(); return q.left >= -1 && q.right <= innerWidth + 1 })), tag + 'قايمة الكتب جوّه الشاشة');
    ok(await p.evaluate(() => { const C = [...document.querySelectorAll('#bkList .bkcv')]; return C.length > 10 && C.every(c => c.offsetWidth > 40 && c.querySelector('i').getBoundingClientRect().width <= c.offsetWidth * 1.31) }), tag + 'كل كتاب غلافه ظاهر واسمه جوّاه');
    for (const id of ['nawawi', 'bukhari']) { await p.click(`[data-bkdl="${id}"]`); await p.waitForFunction(i => !!document.querySelector(`[data-bkopen="${i}"]`), id, { timeout: 20000 }); await sleep(150) }
    await p.click('[data-bkopen="bukhari"]'); await sleep(700);
    const pg = () => p.evaluate(() => { const t = document.querySelector('#bkToc').getBoundingClientRect(), v = document.querySelector('#bkView'); return { toc: Math.round(t.height), bot: Math.round(t.bottom), h: innerHeight, view: v.offsetHeight } });
    let r = await pg(); ok(r.toc > r.h * .6 && !r.view && r.bot <= r.h + 1, tag + 'صفحة الكتاب والفهرس بطول الشاشة', r);
    await p.click('.bkabt summary'); ok(/Unlicense/.test(await p.innerText('.bkabt')), tag + 'المصدر في «عن هذا الكتاب»');
    await p.click('#bkToc [data-bkch="7"]'); await sleep(400);
    ok(!/Unlicense|fawazahmed0/.test(await p.innerText('#bookReader')) && await wide(), tag + 'والنص من غير سطر مصدر');
    await p.click('#bkTocBtn'); await sleep(300); r = await pg(); ok(r.toc > r.h * .6 && !r.view, tag + 'الفهرس من جوّه القراية: صفحة كاملة', r);
    ok(await p.evaluate(() => { const e = document.querySelector('#bkToc .bkch.on'), q = e && e.getBoundingClientRect(); return !!q && q.top > 0 && q.bottom < innerHeight }), tag + 'وواقف على الباب اللي بيقراه');
    await p.click('#bkClose'); await sleep(200); ok(await p.isVisible('#bkView'), tag + 'رجوع من الفهرس: للنص اللي كان فيه');
    /* البحث */
    await p.click('#bkSearchB'); await sleep(200); await p.fill('#bkSq', 'صوم'); await p.click('#bkSqGo'); await sleep(900);
    const s = await p.evaluate(() => { const R = [...document.querySelectorAll('#bkSres .bkr')], q = R.map(e => e.getBoundingClientRect()); return { n: R.length, over: q.filter((a, i) => i && a.top < q[i - 1].bottom - 1).length, cut: R.filter(e => e.scrollHeight > e.clientHeight + 2).length, mark: R.slice(0, 10).filter(e => e.querySelector('mark')).length, tk: R.slice(0, 10).filter(e => /[\u064b-\u0652]/.test(e.textContent)).length, first: R.slice(0, 5).map(e => (e.querySelector('mark') || {}).textContent) } });
    ok(s.n > 10 && !s.over && !s.cut, tag + 'نتائج البحث: ولا صف راكب على التاني ولا كلام مقصوص', s);
    ok(s.mark === 10 && s.tk === 10, tag + 'النص الأصلي بتشكيله، والكلمة متعلّمة', s);
    ok(s.first.every(t => /^[وفبكل]?(ال|ل)?صوم$/.test(String(t).replace(/[\u064b-\u0652\u0670]/g, '').replace(/[^\u0621-\u064a]/g, ''))), tag + 'الكلمة الكاملة الأول، مش «خصوم»', s.first);
    await p.click('#bkSres .bkr'); await sleep(400); ok(await p.isVisible('#bkView') && !await p.isVisible('#bkSres'), tag + 'نتيجة: بتفتح مكانها');
    /* مكان القراية بعد ما يرجع خطوتين (كان بيتمسح وهو على صفحة الكتاب) */
    await p.evaluate(() => { const v = document.querySelector('#bkView'); v.scrollTop = (v.scrollHeight - v.clientHeight) * .5 }); await sleep(600);
    await p.click('#bkClose'); await sleep(250); await p.click('#bkClose'); await sleep(300); await p.click('[data-bkcont]'); await sleep(700);
    const at = await p.evaluate(() => { const v = document.querySelector('#bkView'); return v.scrollTop / (v.scrollHeight - v.clientHeight) }); ok(at > .45 && at < .55, tag + 'رجع خطوتين وفتح تاني: نفس المكان', at);
    await p.click('#bkClose'); await sleep(250);
    /* تحديث كتاب: من صفحته بيفضل فيها بالنسخة الجديدة، ولو بدأ يقرأ ما يتشالش النص من قدّامه */
    await p.click('[data-bkopen="nawawi"]'); await sleep(600);
    await p.ev(`(BKC.pm.ver=BKC.cat.books.find(b=>b.id==='nawawi').ver=8,BKC.book.chapters[0].title='قديم',bkToc(),1)`); await p.click('#bkToc [data-bkdl]'); await p.waitForFunction(() => !document.querySelector('#bkToc [data-bkdl]') && !document.querySelector('#bkToc [disabled]')); await sleep(200);
    ok(await p.isVisible('#bkToc') && !/قديم/.test(await p.innerText('#bkToc')), tag + 'التحديث من صفحة الكتاب: النسخة الجديدة ظهرت');
    await p.ev(`(BKC.pm.ver=BKC.cat.books.find(b=>b.id==='nawawi').ver=9,bkToc(),1)`); await p.evaluate(() => { document.querySelector('#bkToc [data-bkdl]').click(); document.querySelector('#bkGo').click() }); await p.waitForFunction(() => window.__ev('!BKC.busy')); await sleep(300);
    ok(await p.isVisible('#bkView') && !await p.isVisible('#bkToc'), tag + 'بدأ يقرأ والتحديث شغال: النص فضل قدّامه');
    /* الحذف بيسأل الأول */
    await p.click('#bkTocBtn'); await sleep(200); await p.click('.bkabt summary'); await p.click('[data-bkdel="nawawi"]'); await sleep(150); ok(await p.isVisible('#bkToc') && /متأكد/.test(await p.innerText('[data-bkdel="nawawi"]')), tag + 'حذف الكتاب بيسأل الأول');
    await p.click('[data-bkdel="nawawi"]'); await sleep(500); ok(await p.evaluate(() => !document.querySelector('[data-bkopen="nawawi"]') && !!document.querySelector('[data-bkdl="nawawi"]')), tag + 'والتأكيد بيحذفه');
    ok(!x.errs.length, tag + 'من غير أخطاء', x.errs); await ctx.close();
  }
  await b.close(); sv.close(); await H.done();
})();
