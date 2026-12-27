/* المعاينة الحية: «جرّبه الآن على هاتفك» بيبعت الإشعار الحقيقي من الهاتف، بضغطة بس، ومن غير ما يحفظ أو يجدول حاجة. ومعاها تنبيه الشروق */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch();
  const y = await H.open(b, sv.url, { w: 390, h: 800, ls: H.base, R: { 'AwbahNative.previewNote': { ok: true } } }), { p, errs } = y;
  const calls = n => p.evaluate(n => (window.__calls || []).filter(c => c[0] === 'AwbahNative.' + n).map(c => c[1]), n);
  const snap = () => p.ev('JSON.stringify([PR,UI,RP,S.alarms])'), msg = () => p.innerText('#ssB .npLive p');
  await sleep(500); const was = await snap();
  const open = async (id, js = '') => { await p.ev(`ssClose();ssOpen('${id}');${js}ssPaint()`); await sleep(40) };
  /* كل إعداد ليه معاينة: الضغطة بتبعت القناة أو النوع الصح */
  for (const [id, js, want] of [
    ['azk', '', { k: 's' }], ['azsnd', "SS.v='sayyid';", { snd: 'sayyid' }], ['fsz', "SS.v='a';", { k: 'fs' }], ['sl', 'SS.v.on=1;', { ch: 'awbah-salat' }], ['duha', 'SS.v=60;', { ch: 'awbah-r-duha' }],
    ['third', 'SS.v=1;', { ch: 'awbah-r-qiyam' }], ['pre', 'SS.v=10;', { ch: 'awbah-pre' }], ['post', 'SS.v=20;', { ch: 'awbah-pre' }], ['iqn', 'SS.v=2;', { k: 'iq' }], ['iqn', 'SS.v=1;', { ch: 'awbah-pre' }],
    ['nmode', "SS.v='v';", { ch: 'awbah-pre-vib' }], ['nmode', "SS.v='m';", { ch: 'awbah-pre-mute' }], ['vrs', 'SS.v=1;', { ch: 'awbah-r-wird' }], ['daily', "SS.v.w='time';", { ch: 'awbah-daily' }], ['occasions', 'SS.v.on=1;', { ch: 'awbah-daily' }], ['sun', 'SS.v=1;', { ch: 'awbah-sunrise', title: 'أشرقت الشمس' }]]) {
    await open(id, js); const n = (await calls('previewNote')).length, seen = await p.locator('#ssB [data-nlive]').count();
    if (!ok(seen > 0, id + ': زرار التجربة ظاهر')) continue;
    ok((await calls('previewNote')).length === n, id + ': فتح النافذة لوحده ما بعتش حاجة');
    await p.click('#ssB [data-nlive]'); await H.until(async () => /تم إرساله/.test(await msg())); await sleep(60); const c = (await calls('previewNote')).slice(n);
    ok(c.length === 1 && c[0].title && Object.keys(want).every(k => c[0][k] === want[k]), id + ': الإشعار الصح راح للهاتف مرة واحدة', c); ok(/تم إرساله/.test(await msg()), id + ': الرسالة قالت إنه اتبعت') }
  await p.ev('ssClose()'); ok(await snap() === was, 'التجربة ما غيّرتش أي إعداد ولا منبه');
  ok(await p.ev("document.querySelectorAll('#azLive [data-nlive]').length") === 1, 'معاينة الأذكار ظاهرة في صفحة الإعدادات نفسها');
  /* رفض الهاتف */
  await open('duha', 'SS.v=60;'); const set = async r => p.evaluate(r => { window.__R['AwbahNative.previewNote'] = r }, r);
  await set({ ok: false, why: 'perm' }); await p.click('#ssB [data-nlive]'); await sleep(80); ok(/غير مسموح/.test(await msg()) && (await calls('notifSettings')).length === 1, 'الإشعارات مقفولة: قال السبب وفتح إعدادات الهاتف', await msg());
  await set({ ok: false, why: 'channel' }); await p.click('#ssB [data-nlive]'); await sleep(80); ok(/هذا النوع/.test(await msg()), 'النوع مقفول: قال كده');
  await set({ ok: false, why: 'err' }); await p.click('#ssB [data-nlive]'); await sleep(80); ok(/تعذّر/.test(await msg()), 'فشل: رسالة مش سكوت');
  await set({ ok: true, quiet: true }); await p.click('#ssB [data-nlive]'); await sleep(80); ok(/بلا صوت/.test(await msg()), 'هاتف صامت: نبّه إنه من غير صوت');
  /* منبه المستخدم والختمة والذكر المتكرر */
  await set({ ok: true }); await p.ev("ssClose();location.hash='#tadhkirat'"); await sleep(200); await p.ev("$('#alBox').open=true;alFill({label:'دواء <b>',time:'10:30',rep:'daily'})"); await sleep(80);
  await p.click('#alfPreview [data-nlive]'); await sleep(60); let c = (await calls('previewNote')).pop(); ok(c.title === 'دواء <b>' && c.ch === 'awbah-alarm', 'منبه المستخدم باسمه', c);
  await p.ev("RP.id='salat';renderRp()"); c = await p.ev("JSON.parse($('#rpPreview [data-nlive]').dataset.nlive)"); ok(c.k === 'rp' && /^[\w-]{1,40}$/.test(c.a), 'الذكر المتكرر بملفه', c);
  /* تنبيه الشروق: مقفول لوحده، ولما يتفعّل بيروح للهاتف قاعدة واحدة */
  const rule = () => p.ev("natNotes().filter(x=>x.k==='sun')"); ok((await rule()).length === 0, 'الشروق مقفول افتراضيًا');
  await p.ev("location.hash='#settings';sgOpen('adhkar')").catch(() => {}); await p.ev("ssOpen('sun')"); await p.click('#ssB [data-sso="1"]'); await p.click('#ssOk'); await sleep(100); let q = await rule();
  ok(q.length === 1 && q[0].ch === 'awbah-sunrise' && await p.ev('PR.sun') === 1, 'الشروق اتفعّل بقناته', q); await p.ev("PR.nmode='v'"); ok((await rule())[0].ch === 'awbah-pre-vib', 'وضع الاهتزاز بيمشي عليه');
  ok(!errs.length, 'من غير أخطاء في الكود', errs); await b.close(); sv.close(); await H.done()
})();
