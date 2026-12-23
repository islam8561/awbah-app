/* عدّاد الأذكار باللمس الحقيقي */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch();
  const ctx = await L.ctx(b), x = await H.open(b, sv.url, { ls: H.base, ctx }), p = x.p, T = await L.touch(ctx, p);
  await p.evaluate(() => { location.hash = '#adhkar' }); await sleep(500);
  await p.click('[data-acat="sabah"]'); await sleep(200);
  const left = () => p.ev('A.left.slice()');
  const at = async s => {
    await p.evaluate(s => { document.querySelector(s).scrollIntoView({ block: 'center' }) }, s); await sleep(120);
    return p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + Math.min(r.height / 2, 200)] }, s)
  };
  const l0 = await left(), i = l0.findIndex(n => n >= 3);
  let q = await at(`[data-z="${i}"]`);
  await T.tap(...q); await sleep(150);
  ok((await left())[i] === l0[i] - 1, 'لمسة = واحدة', [l0[i], (await left())[i]]);
  q = await at(`[data-z="${i}"]`);
  await T.move([[q[0], q[1]]], [[q[0] + 7, q[1] + 7]], 80, 3); await sleep(150);
  ok((await left())[i] === l0[i] - 2, 'إصبع اتهزّ شويا: اتعدّت', (await left())[i]);
  q = await at(`[data-z="${i}"]`);
  await T.move([[q[0], q[1]]], [[q[0], q[1] - 160]], 200, 8); await sleep(200);
  ok((await left())[i] === l0[i] - 2, 'تمرير: ما اتعدّتش', (await left())[i]);
  const j = l0.findIndex((n, k) => k !== i && n >= 10);
  if (j >= 0) {
    q = await at(`[data-z="${j}"]`);
    for (let k = 0; k < 8; k++) { await T.tap(...q); await sleep(40) }
    await sleep(150); ok((await left())[j] === l0[j] - 8, '٨ لمسات سريعة = ٨', [l0[j], (await left())[j]])
  }
  /* كل القايمة: خلصت والعلامة نزلت */
  await sleep(1100); /* النقرة اللي بعد لمسة بأقل من ثانية هي نفس اللمسة، فالتطبيق ما بيعدّهاش */
  const n = (await left()).length;
  for (let k = 0; k < n; k++) {
    let g = 0;
    while (await p.ev(`A.left[${k}]>0`) && g++ < 400) {
      await p.evaluate(k => {
        const a = document.querySelector(`[data-z="${k}"]`); if (a) { a.click(); return }
        const c = [...document.querySelectorAll('[data-zs]')].find(c => c.dataset.zs.startsWith(k + ':') && !c.classList.contains('done')); if (c) c.click()
      }, k)
    }
  }
  ok(await H.until(() => p.ev(`!!day(today()).v[ck()]`)), 'خلصت: العلامة نزلت في المحاسبة', await p.ev('JSON.stringify(day(today()).v)'));
  ok(await H.until(() => p.evaluate(() => { const c = document.querySelector('#cheer'); return !!c && !c.hidden })), 'والتهنئة ظهرت');
  await p.click('[data-areset]'); await sleep(150);
  console.log('البدء من جديد:', (await left()).join());
  /* حجم الخط */
  await p.click('[data-afs]'); await sleep(100);
  const fs0 = await p.ev('+UI.zs||22');
  console.log(await p.evaluate(() => [...document.querySelectorAll('[data-st]')].map(e => e.outerHTML.slice(0, 90))));
  await p.evaluate(() => { const e = [...document.querySelectorAll('[data-st]')].find(e => +e.dataset.d > 0 && e.getClientRects().length); if (e) e.click() }); await sleep(80);
  ok(await p.ev('+UI.zs') > fs0, 'تكبير خط الأذكار', [fs0, await p.ev('UI.zs')]);
  /* عدّاد ٣٣/٣٣/٣٤ بعد الصلاة */
  await p.ev(`(()=>{const c=ADHKAR.find(c=>(c.z||[]).some(z=>zParts(z.t)));azOpen(c.id)})()`); await sleep(300);
  const k = await p.evaluate(() => { const e = document.querySelector('[data-zs]'); return e ? e.dataset.zs : null });
  ok(!!k, 'أزرار ٣٣/٣٣/٣٤ موجودة');
  if (k) {
    const s = `[data-zs="${k}"]`; q = await at(s);
    const n0 = await p.evaluate(s => document.querySelector(s + ' b').textContent, s);
    await T.tap(...q); await sleep(150);
    const n1 = await p.evaluate(s => document.querySelector(s + ' b').textContent, s);
    ok(n0 === '٣٣' && n1 === '٣٢', 'لمسة على ٣٣', [n0, n1])
  }
  /* مكتبة الحصن: بحث */
  await p.click('[data-acat="lib"]'); await sleep(500);
  await p.fill('#libQ', 'سفر'); await sleep(200);
  const ch = await p.evaluate(() => [...document.querySelectorAll('#aList .chip')].map(e => e.textContent));
  ok(ch.some(t => /سفر/.test(t)), 'بحث المكتبة', ch.slice(0, 5));
  await p.fill('#libQ', 'زززز'); await sleep(150);
  ok(/لا توجد نتائج/.test(await p.innerText('#aList')), 'مفيش نتايج');
  await p.fill('#libQ', 'كرب'); await sleep(150);
  await p.click('#aList .chip'); await sleep(250);
  ok(await p.evaluate(() => !!document.querySelector('#aList [data-z],#aList [data-zs]')), 'فتح باب');
  ok(!x.errs.length,'من غير أخطاء في الكود',x.errs); await b.close(); sv.close(); await H.done()
})();
