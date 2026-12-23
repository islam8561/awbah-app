/* مساحة التطبيق على الهاتف امتلأت: السجلات ما بتضيعش (نسخة بديلة)، ورسالة مرة واحدة، وبعد قفل وفتح كله موجود */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(), x = await H.open(b, sv.url, { ls: H.base, w: 390, h: 800 }), p = x.p; await sleep(700);
  const T = await p.ev('today()'); await p.ev(`setV('dhuhr',2)`); await sleep(900); ok(await p.evaluate(T => JSON.parse(localStorage['daftari-db'])['days/' + T].v.dhuhr, T) === 2, 'قبل ما المساحة تخلص: محفوظ عادي');
  await p.evaluate(() => { let n = 0; for (const k of [2e5, 2e4, 1e3, 50]) { const s = 'x'.repeat(k); try { for (;;) { localStorage.setItem('zz' + n, s); n++ } } catch (e) {} } window.__n = n });
  const toast = () => p.evaluate(() => { const t = document.querySelector('#toast'); return t && !t.hidden ? t.innerText : '' });
  await p.ev(`setV('asr',2)`); await p.ev(`dayPut(today(),d=>{d.note='كلام طويل '.repeat(300)},0)`); await sleep(500); const t1 = await toast(); ok(/مساحة التخزين.*امتلأت/.test(t1) && /محفوظة في نسخة بديلة/.test(t1), 'المساحة خلصت: رسالة إن السجلات محفوظة في نسخة بديلة', t1);
  ok(await p.evaluate(T => !JSON.parse(localStorage['daftari-db'])['days/' + T].v.asr, T), 'والحفظ العادي فعلًا ما بيكتبش', await p.evaluate(T => JSON.parse(localStorage['daftari-db'])['days/' + T].v, T));
  await p.ev(`(()=>{const t=document.querySelector('#toast');t.hidden=true})()`); await p.ev(`setV('maghrib',2)`); await sleep(700); ok(!(await toast()), 'والرسالة ما بتتكررش مع كل علامة', await toast()); await sleep(500);
  await p.reload(); await sleep(1500); let v = await p.ev(`JSON.parse(JSON.stringify(day('${T}').v))`); ok(v.dhuhr === 2 && v.asr === 2 && v.maghrib === 2, 'وبعد قفل وفتح: كل العلامات موجودة', v); ok((await p.ev(`day('${T}').note.length`)) > 2000, 'والملاحظة');
  /* فضّى مساحة: بيرجع يتحفظ عادي */
  await p.evaluate(() => { Object.keys(localStorage).filter(k => k.startsWith('zz')).forEach(k => localStorage.removeItem(k)) }); await p.ev(`setV('isha',2)`); await sleep(900); v = await p.evaluate(T => JSON.parse(localStorage['daftari-db'])['days/' + T].v, T); ok(v.isha === 2 && v.asr === 2, 'وبعد ما المساحة فضيت: الحفظ العادي رجع وفيه كله', v);
  await p.reload(); await sleep(1000); v = await p.ev(`JSON.parse(JSON.stringify(day('${T}').v))`); ok(v.isha === 2 && v.dhuhr === 2 && v.maghrib === 2, 'ومفيش حاجة قديمة رجعت فوقه', v);
  /* لا ده ولا البديلة: رسالة تانية صريحة */
  await p.evaluate(() => { const s = 'x'.repeat(2e5); let n = 0; for (const k of [2e5, 2e4, 1e3, 50]) { const s = 'x'.repeat(k); try { for (;;) { localStorage.setItem('zz' + n, s); n++ } } catch (e) {} } }); await p.ev(`(()=>{const o=DBK.put;DBK.put=(...a)=>a[0]==='daftari-db'?Promise.reject(new Error('x')):o(...a)})()`);
  await p.ev(`dayPut(today(),d=>{d.note='كلام أطول '.repeat(900)},0)`); await sleep(900); ok(/تعذّر حفظ بياناتك على الجهاز/.test(await toast()), 'والاتنين وقفوا: بيقول الحقيقة إن الحفظ ما تمّش', await toast());
  ok(!x.errs.length, 'من غير أخطاء في الكود', x.errs); await b.close(); sv.close(); await H.done()
})();
