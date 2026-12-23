/* تسبيح الودجت والتطبيق مقفول، والفتح من زرار فيه: العدد بيدخل في يومه هو، ومن غير ما يمسح اللي متسجل قبله */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch();
  const kd = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), T = kd(new Date()), Y = kd(new Date(Date.now() - 864e5));
  const db = JSON.stringify({ ['days/' + T]: { d: T, note: 'ملاحظة اليوم', v: { p_fajr: 1, istighfar: 20 }, tb: { istg: 20 }, _t: 1 }, ['days/' + Y]: { d: Y, note: '', v: { p_isha: 1 }, _t: 1 } });
  const give = p => `(()=>{const q=${JSON.stringify(p)};let n=0;window.__R['AwbahNative.tbTake']=()=>n++?{p:{}}:{p:q}})()`;
  const x = await H.open(b, sv.url, { ls: { ...H.base, 'daftari-db': db }, w: 390, h: 800, R: { 'AwbahNative.takeGo': { go: 'adhkar-masaa' }, 'AwbahNative.tbTake': { p: {} } } }), p = x.p; await sleep(1700);
  ok(await p.ev(`S.view==='adhkar'&&A.cat==='masaa'`), 'فتح من زرار الودجت: أذكار المساء على طول', await p.ev('[S.view,A.cat]'));
  await p.evaluate(() => { window.__R['AwbahNative.takeGo'] = { go: '' } });
  const t0 = await p.ev('TL.all||0');
  await p.ev(give({ [T]: { istg: 5, subhan: 3 }, [Y]: { salat: 10 }, 'x': { istg: 9 }, ['2026-99-99']: { istg: -4 } })); await p.ev('wgPoll()'); await sleep(200);
  const d = await p.ev(`JSON.parse(JSON.stringify([S.days['${T}'],S.days['${Y}'],TL.all]))`);
  ok(d[0].tb.istg === 25 && d[0].v.istighfar === 25 && d[0].tb.subhan === 3, 'تسبيح النهارده اتجمع على اللي متسجل', d[0]);
  ok(d[0].v.p_fajr === 1 && d[0].note === 'ملاحظة اليوم', 'وباقي اليوم زي ما هو', d[0]);
  ok(d[1].tb.salat === 10 && d[1].v.salawat === 10 && d[1].v.p_isha === 1, 'وتسبيح امبارح دخل في يوم امبارح', d[1]);
  ok(d[2] - t0 === 18, 'والمجموع الكلي زاد ١٨ بس (التاريخ الغلط والعدد السالب ما اتحسبوش)', d[2] - t0);
  await p.ev('wgPoll()'); await sleep(100); ok(await p.ev(`S.days['${T}'].tb.istg`) === 25, 'وما بيتحسبش مرتين');
  /* السبحة مفتوحة والودجت زاد وهو بره */
  await p.evaluate(() => { location.hash = '#sebha' }); await sleep(300); await p.ev(give({ [T]: { istg: 7 } })); await p.ev(`document.dispatchEvent(new Event('visibilitychange'))`); await sleep(300);
  ok(await p.ev(`S.days['${T}'].v.istighfar`) === 32, 'رجع للتطبيق والسبحة مفتوحة: اتحسب', await p.ev(`S.days['${T}'].v`));
  await p.evaluate(() => { location.hash = '#today' }); await sleep(300); await sleep(1800); await p.reload(); await sleep(1500);
  ok(await p.ev(`S.days['${T}'].v.istighfar===32&&S.days['${T}'].v.p_fajr===1&&S.days['${Y}'].tb.salat===10`), 'وبعد قفل وفتح كله محفوظ', await p.ev(`[S.days['${T}'],S.days['${Y}']]`));
  /* الهاتف رد بغلط: ولا حاجة بتقع */
  for (const r of ['null', '{}', '{p:null}', '{p:{"2026-01-01":null}}', '(()=>{throw new Error("x")})']) { await p.evaluate(r => { window.__R['AwbahNative.tbTake'] = eval('(' + r + ')') }, r); await p.ev('wgPoll()') } await sleep(100);
  ok(await p.ev(`S.days['${T}'].v.istighfar`) === 32, 'رد ناقص من الهاتف: مفيش حاجة اتغيّرت');
  /* الأذكار من الودجت على وقتها */
  const cat = async (h) => { await p.clock.setSystemTime(new Date(new Date().setHours(h, 0, 0, 0))); await p.ev(`natGo('adhkar')`); await sleep(250); return p.ev('A.cat') };
  ok(await cat(9) === 'sabah', 'زرار «الأذكار» الصبح: أذكار الصباح', await p.ev('A.cat')); ok(await cat(19) === 'masaa', 'وبالليل: أذكار المساء', await p.ev('A.cat'));
  ok(!x.errs.length, 'من غير أخطاء في الكود', x.errs); await b.close(); sv.close(); await H.done()
})();
