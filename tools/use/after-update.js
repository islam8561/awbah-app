/* اللي بيظهر لوحده بعد الفتح: نافذة التحديث (والهاتف رفض يفتح المتجر، و«لاحقًا»)، «ما الجديد» مرة واحدة، ونافذة البطارية. ومعاهم سؤال «رتّب» في الحفظ */
const H = require('../upgrade/h.js'), { ok, sleep, until } = H;
(async () => {
  const b = await H.chromium.launch(), sv = await H.serve(process.env.WWW || H.NEW);
  const upd = (o = {}) => `;window.__R=Object.assign(window.__R||{},{'AwbahNative.appInfo':()=>Promise.resolve({name:'1.0.183',code:183,installer:'${o.play === false ? '' : 'com.android.vending'}'}),'App.getInfo':()=>Promise.resolve({version:'1.0.183',build:'183'}),'AwbahNative.openUpdate':()=>Promise.resolve({opened:${o.opened !== false}})});
    {const F=window.fetch;window.fetch=(u,x)=>/version\\.json/.test(String(u))?Promise.resolve(new Response(JSON.stringify({play:{latest:999,min:1},apk:{latest:999,min:1}}))):F(u,x)}`;
  const vis = (p, s) => p.evaluate(s => { const e = document.querySelector(s); return !!e && !e.hidden && e.getClientRects().length > 0 }, s);
  const toast = p => p.evaluate(() => { const t = document.querySelector('#toast'); return t && !t.hidden ? t.textContent : '' });
  const calls = (p, k) => p.evaluate(k => window.__calls.filter(c => c[0] === k).length, k);
  const without = (...k) => Object.fromEntries(Object.entries(H.base).filter(([n]) => !k.includes(n)));
  const one = async f => { try { await f() } catch (e) { ok(false, 'وقف: ' + String(e && e.message || e).split('\n')[0]) } }, P = [];

  for (const addr of ['m', 'f']) P.push(one(async () => {
    const n = addr === 'f' ? ' (مؤنث)' : '', x = await H.open(b, sv.url, { init: upd({ opened: false }), ls: { ...H.base, upLater: '{}', ui: { ...H.base.ui, addr } } }), p = x.p;
    ok(await until(() => vis(p, '#upOv'), 20000), 'نافذة التحديث ظهرت' + n);
    await p.click('#upGo'); await sleep(200); const t = await toast(p);
    ok(/تعذّر فتح صفحة التحديث/.test(t) && (addr === 'f' ? /افتحي Google Play وابحثي/ : /افتح Google Play وابحث /).test(t) && /أوبة رفيق المسلم/.test(t), 'الهاتف رفض يفتح المتجر: بيقول يعمل إيه (كانت النافذة بتقفل وبس)' + n, t);
    ok(await vis(p, '#upOv'), 'والنافذة فاضلة' + n);
    await p.evaluate(() => { window.__R['AwbahNative.openUpdate'] = () => Promise.resolve({ opened: true }) }); await p.click('#upGo'); await sleep(200);
    ok(!await vis(p, '#upOv'), 'ولما المتجر يفتح بتقفل' + n);
    ok(!x.errs.length, 'من غير أخطاء' + n, x.errs); await x.ctx.close();
  }));
  P.push(one(async () => {
    const x = await H.open(b, sv.url, { init: upd({ play: false }), ls: { ...H.base, upLater: '{}' } }), p = x.p;
    ok(await until(() => vis(p, '#upOv'), 20000), 'من ملف: النافذة ظهرت'); await p.click('#upLater'); await sleep(150);
    ok(!await vis(p, '#upOv') && await calls(p, 'AwbahNative.openUpdate') === 0, '«لاحقًا» بتقفلها ومن غير ما تفتح حاجة');
    ok(await p.ev(`(k=>k.v===999&&Date.now()-k.t<6e4)(JSON.parse(localStorage.upLater))`), 'ومكتوب إنها اتأجّلت');
    await p.ev('(upCheck(),1)'); await sleep(2600); ok(!await vis(p, '#upOv'), 'ومش بترجع في نفس اليوم');
    await p.ev(`(localStorage.upLater=JSON.stringify({v:999,t:Date.now()-9e7}),upCheck(),1)`); ok(await until(() => vis(p, '#upOv'), 6000), 'وبعد يوم بترجع تفكّر');
    await p.click('#upLater'); await p.ev(`(localStorage.upLater=JSON.stringify({v:998,t:Date.now()}),upCheck(),1)`); ok(await until(() => vis(p, '#upOv'), 6000), 'ونسخة أحدث من اللي اتأجّلت: بتظهر على طول');
    ok(!x.errs.length, 'لاحقًا: من غير أخطاء', x.errs); await x.ctx.close();
  }));
  /* (1.1.1) رقم الإصدار بالإنجليزي حتى والأرقام عربي: «١.١.٠» كان بيتقري ١٠١٠٠ */
  P.push(one(async () => {
    for (const [ver, want] of [['1.1.0', 'أوبة — الإصدار 1.1.0'], ['1.1.0-192', 'أوبة — الإصدار 1.1.0 · تجربة 192']]) {
      const x = await H.open(b, sv.url, { init: `;delete Element.prototype.replaceChildren;/* WebView 83 (أندرويد 11 من غير تحديثات) */window.__R=Object.assign(window.__R||{},{'App.getInfo':()=>Promise.resolve({version:'${ver}',build:'193'})})`, ls: { ...H.base, ui: { ...H.base.ui, num: 'ar' } } }), p = x.p;
      await until(() => p.ev(`/\\d/.test(document.querySelector('#verLine').textContent)||/[٠-٩]/.test(document.querySelector('#verLine').textContent)`), 8000);
      await p.ev('(numSweep(),wnShow(),1)'); await sleep(200);
      const r = await p.ev(`({ar:numAR(),a:document.querySelector('#verLine').textContent,b:document.querySelector('#wnV').textContent,c:NUM('5'),f:[...document.querySelectorAll('#verLine .vnum,#wnV .vnum')].map(e=>getComputedStyle(e).fontFamily)})`);
      ok(r.ar && r.c === '٥' && r.a === want && r.b === want.replace('أوبة — ', '') && r.f.length === 2 && r.f.every(f => !/Amiri/.test(f)), 'رقم الإصدار بالإنجليزي في الإعدادات و«ما الجديد» والأرقام عربي: ' + ver, r);
      if (process.env.SHOT && ver === '1.1.0') { await p.screenshot({ path: process.env.SHOT + '/wn.png' }); await p.evaluate(() => { document.querySelector('#wnOv').hidden = true; location.hash = '#settings' }); await sleep(500); await p.evaluate(() => document.querySelector('#verLine').scrollIntoView({ block: 'center' })); await sleep(300); await p.screenshot({ path: process.env.SHOT + '/ver.png' }) }
      ok(!x.errs.length, 'رقم الإصدار: من غير أخطاء', x.errs); await x.ctx.close();
    }
  }));
  /* «ما الجديد»: بعد التحديث مرة واحدة، ومش لأول تثبيت */
  P.push(one(async () => {
    const db = { 'config/main': { custom: [], hide: [], _t: 1 } }, x = await H.open(b, sv.url, { ls: { ...H.base, wnSeen: '168', 'daftari-db': db } }), p = x.p, v = await p.ev('WN.v');
    ok(await until(() => vis(p, '#wnOv'), 20000), 'بعد التحديث: «ما الجديد» ظهرت');
    ok((await p.$$('#wnL li')).length >= 8, 'وفيها البنود'); await p.click('#wnOk'); await sleep(150);
    ok(!await vis(p, '#wnOv') && await p.ev('+localStorage.wnSeen') === v, 'و«حسنًا» بتقفلها وبتتسجّل');
    await p.reload(); await p.waitForFunction(() => window.__ev); await sleep(5500); ok(!await vis(p, '#wnOv'), 'ومش بتظهر تاني');
    ok(!x.errs.length, 'ما الجديد: من غير أخطاء', x.errs); await x.ctx.close();
  }));
  P.push(one(async () => {
    const db = { 'config/main': { custom: [], hide: [], _t: 1 } }, x = await H.open(b, sv.url, { ls: { ...H.base, wnSeen: '193', 'daftari-db': db } }), p = x.p, n = async () => (await p.$$('#wnL li')).length;
    ok(await until(() => vis(p, '#wnOv'), 20000) && await n() === await p.ev('WN.items.length'), 'اللي عنده 1.1.0: الجديد بعدها بس', await n()); await p.click('#wnOk');
    await p.ev("(location.hash='#settings',1)"); await sleep(300); await p.evaluate(() => document.querySelector('#wnBtn').click()); await sleep(200); ok(await n() === await p.ev('WN.items.length+WN.old.length'), 'ومن الإعدادات: كله', await n()); await x.ctx.close();
  }));
  P.push(one(async () => {
    const x = await H.open(b, sv.url, { ls: without('wnSeen', 'ui', 'prayer') }), p = x.p; await sleep(6000);
    ok(!await vis(p, '#wnOv') && await p.ev('+localStorage.wnSeen===WN.v'), 'أول تثبيت: من غير «ما الجديد»'); await x.ctx.close();
  }));
  /* نافذة البطارية: مرة واحدة، وبس لو الهاتف مقفّل على أوبة */
  for (const [n, st, want] of [['الهاتف مقيّد أوبة', { known: true, ignoring: false }, true], ['مسموح لها', { known: true, ignoring: true }, false], ['مش معروف', { known: false }, false]]) P.push(one(async () => {
    const x = await H.open(b, sv.url, { ls: without('bat1'), R: { 'AwbahNative.batteryState': st, 'AwbahNative.batterySettings': { opened: true } } }), p = x.p;
    if (!want) { await sleep(7500); ok(!await vis(p, '#batOv'), `البطارية (${n}): مفيش نافذة`); await x.ctx.close(); return }
    ok(await until(() => vis(p, '#batOv'), 20000), `البطارية (${n}): النافذة ظهرت`); await p.click('#batGo'); await sleep(200);
    ok(!await vis(p, '#batOv') && await calls(p, 'AwbahNative.batterySettings') === 1, 'و«افتح» بتفتح إعدادات الهاتف مرة واحدة'); ok(await toast(p) === '', 'ومن غير رسالة خطأ', await toast(p));
    ok(await p.ev(`localStorage.bat1`) === '1', 'ومش بتتكرر'); ok(!x.errs.length, 'البطارية: من غير أخطاء', x.errs); await x.ctx.close();
  }));
  /* «رتّب الآيات» في الحفظ: صح وغلط، ودوسة تانية على نفس الآية */
  P.push(one(async () => {
    const x = await H.open(b, sv.url, { ls: { ...H.base } }), p = x.p; await p.ev(`(location.hash='#hifz',1)`); await p.ev(`qLoad().then(()=>1)`); await sleep(500);
    const press = async t => { await p.evaluate(t => [...document.querySelectorAll('[data-hfo]')].find(b => b.dataset.hfo === t).click(), t); await sleep(60) };
    const go = async rev => { const L = JSON.parse(await p.ev(`JSON.stringify(HQ.q.ans)`)); if (rev) L.reverse(); for (const t of L) await press(t) };
    await p.click('[data-hft=order]'); await sleep(200); const f = await p.ev(`HQ.q.ans[0]`); await press(f); await press(f);
    ok(await p.ev('HQ.sel.length') === 1, 'نفس الآية مرتين: بتتحسب مرة'); await p.ev(`(hfStart(false),1)`); await go(false);
    ok(/أحسنت/.test(await p.textContent('#hfQ .hfres')) && await p.ev('HF.ok') === 1, 'ترتيب صح: «أحسنت»'); await p.click('#hfNextQ'); await sleep(80); ok(await p.ev('!HQ.done&&HQ.sel.length===0'), '«التالي» سؤال جديد');
    const g = await p.ev('HQ.q.g'); await go(true); ok(/الصواب/.test(await p.textContent('#hfQ .hfres')) && await p.ev(`HF.bad===1&&HF.wrong[${g}]===0`), 'ترتيب غلط: الصواب بيتكتب والآية راحت للمراجعة', await p.textContent('#hfQ .hfres'));
    ok(!x.errs.length, 'رتّب: من غير أخطاء', x.errs); await x.ctx.close();
  }));
  await Promise.all(P); await b.close(); sv.close(); await H.done();
})();
