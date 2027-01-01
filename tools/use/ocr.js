/* استخراج النص من صورة صفحة، من غير نت (Tesseract الحقيقي): القراءة، والمراجعة قبل الحفظ، والرجوع للصورة، والقفل في النص، والفشل */
const L = require('./lib.js'), { H } = L, { ok, sleep, until } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(), E = [];
  const y = await H.open(b, sv.url + '#library', { ls: H.base }), p = y.p; E.push(y.errs); await sleep(400);
  const T = 'العلم نور يهدي صاحبه إلى الخير والصبر على طلبه من أعظم أبواب النجاح';
  const img = (t, w = 620) => p.evaluate(([t, w]) => { const c = document.createElement('canvas'); c.width = w; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, 200); x.fillStyle = '#222'; x.font = '34px Amiri, serif'; x.direction = 'rtl'; x.textAlign = 'right'; const W = t.split(' '), k = Math.ceil(W.length / 2); x.fillText(W.slice(0, k).join(' '), w - 20, 70); x.fillText(W.slice(k).join(' '), w - 20, 140); return c.toDataURL('image/jpeg', .92) }, [t, w]);
  await p.evaluate(() => document.fonts.load('34px Amiri')); const A = await img(T), open = u => p.evaluate(u => __ev(`lbQuoteOpen({img:${JSON.stringify(u)},book:'كتاب مصوّر',bookId:'x',page:12})`), u);
  const st = () => p.innerText('#qsvOcrS'), done = () => until(async () => !await p.isDisabled('#qsvOcrB'), 40000);
  ok(!await p.evaluate(() => !!window.Tesseract), 'المحرّك ما بيتحمّلش قبل ما يتطلب');
  await p.ev("lbQuoteOpen({text:'نص عادي',book:'ك',page:1})"); ok(!await p.isVisible('#qsvOcr'), 'الاقتباس النصي مفيهوش الزرار'); await p.ev('lbQuoteClose()');
  await open(A); ok(await p.isVisible('#qsvOcrB') && !await p.isVisible('#qsvText'), 'اقتباس الصورة: الزرار ظاهر والنص لأ');
  await p.click('#qsvOcrB'); ok(await p.isDisabled('#qsvOcrB') && /جارٍ/.test(await st()), 'بيقول إنه شغال'); await done();
  const got = await p.inputValue('#qsvText'), hit = T.split(' ').filter(w => got.includes(w)).length; ok(hit >= 9, 'الكلام اتقرا صح: ' + hit + ' من ' + T.split(' ').length + ' كلمة', got);
  ok(/راجع/.test(await st()) && await p.isVisible('#qsvPrev img') && await p.ev("LQ.list.length") === 0, 'طلب المراجعة والصورة لسه قدامه، وما اتحفظش لوحده');
  await p.click('#qsvOcrB'); ok(!await p.isVisible('#qsvText'), 'رجع لحفظها كصورة'); await p.click('#qsvSave'); await until(() => p.ev('LQ.list.length===1')); ok(await p.ev('LQ.list[0].img===true&&LQ.list[0].text===""'), 'اتحفظت صورة');
  await open(A); await p.click('#qsvOcrB'); await done(); await p.fill('#qsvText', T); await p.click('#qsvSave'); await until(() => p.ev('LQ.list.length===2')); ok(await p.ev(`LQ.list[0].img===false&&LQ.list[0].text===${JSON.stringify(T)}&&LQ.list[0].page===12`), 'اتحفظ نص بعد التصحيح، بكتابه وصفحته', await p.ev('JSON.stringify(LQ.list[0])'));
  /* قفل النافذة والقراءة شغالة */
  await open(A); await p.click('#qsvOcrB'); await p.click('#qsvX'); await open(await img('سطر آخر')); await sleep(2500); ok(await p.ev('!LQ.draft.ocr') && await st() === '' && !await p.isDisabled('#qsvOcrB'), 'قراءة قديمة ما اتكتبتش على اقتباس جديد');
  await open(await img('')); await p.click('#qsvOcrB'); await done(); ok(/لم يظهر نص/.test(await st()) && !await p.isVisible('#qsvText'), 'صورة فاضية: رسالة واضحة'); await p.ev('lbQuoteClose()');
  /* المحرّك مش موجود */
  const z = await H.open(b, sv.url + '#library', { ls: H.base, w: 320 }), q = z.p; E.push(z.errs); await q.route('**/tesseract.min.js', r => r.abort()); await sleep(400); await q.evaluate(u => __ev(`lbQuoteOpen({img:${JSON.stringify(u)},book:'ك',page:1})`), A); await q.click('#qsvOcrB'); await until(async () => !await q.isDisabled('#qsvOcrB')); ok(/تعذّرت/.test(await q.innerText('#qsvOcrS')), 'المحرّك ما اتحمّلش: رسالة والصورة تتحفظ');
  ok(!E.flat().length, 'من غير أخطاء في الكود', E.flat()); await b.close(); sv.close(); await H.done()
})();
