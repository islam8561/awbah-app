/* (٢٧ ديسمبر ٢٠٢٦) حتت من دفعة ١٩٠ ما كانش فيه تجربة بتعدّي عليها (cover.js): كتاب أوبة مع وضع المواصلات، الشروق والتطبيق مفتوح من غير الهاتف، والرجوع من إعدادات الهاتف في البداية */
const L = require('./lib.js'), { H } = L, { ok, sleep, until } = H, fs = require('fs'), path = require('path');
const CK = () => { const D = Date; window.__off = 0; window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + window.__off) } static now() { return D.now() + window.__off } } };
(async () => {
  const d = path.join(__dirname, '../../docs/books/'), extra = {}; for (const f of ['index.json', 'nawawi.json']) extra['/books/' + f] = fs.readFileSync(d + f);
  const sv = await H.serve(process.env.WWW || H.NEW, 0, extra), b = await H.chromium.launch(), E = [];
  const op = async o => { const y = await H.open(b, sv.url + (o.hash || ''), { w: 390, h: 800, ...o }); E.push(y.errs); await sleep(500); return y.p };
  let p = await op({ ls: H.base, init: "window.__BOOKS_BASE='/books/'" });
  await p.ev("location.hash='#library'"); await sleep(400); await p.evaluate(() => [...document.querySelectorAll('#v-library button')].find(b => /مكتبة أوبة/.test(b.textContent)).click());
  await p.waitForSelector('[data-bkdl="nawawi"]'); await p.click('[data-bkdl="nawawi"]'); await p.waitForSelector('[data-bkopen="nawawi"]'); await p.click('[data-bkopen="nawawi"]');await p.click('#bkGo'); await until(() => p.isVisible('#bookReader'));
  const fs0 = () => p.ev("parseFloat($('#bkView').style.fontSize)"), a = await fs0(), sz = await p.ev('BKC.sz');
  await p.ev("(UI.mv=1,mvSync(),1)"); await sleep(200); const c = await fs0(); ok(c > a, 'الكتاب: الخط كبر درجة مع الوضع', [a, c]); ok(await p.isVisible('#mvDots') && await p.ev('BKC.sz') === sz, 'النقاط ظاهرة ومقاس المستخدم زي ما هو');
  ok(await p.ev("(()=>{const i=[...document.querySelectorAll('#mvDots i')].map(e=>e.getBoundingClientRect()).filter(r=>r.width),t=[...document.querySelectorAll('#bkView > p')].slice(0,5).map(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()}),W=innerWidth/2;const l=Math.max(...i.filter(r=>r.left<W).map(r=>r.right)),g=Math.min(...i.filter(r=>r.left>W).map(r=>r.left));return t.every(r=>r.left>=l&&r.right<=g)})()"), 'كلام الكتاب بعيد عن النقاط');
  await p.ev("(mvOff(),1)"); await sleep(200); ok(await fs0() === a && !await p.isVisible('#mvDots'), 'قفله: الخط رجع', [a, await fs0()]);
  /* الشروق والتطبيق مفتوح في المتصفح */
  p = await op({ hash: '#alarms', ls: H.base, init: CK });
  const sun = async on => { await p.ev(`(PR.sun=${on},fired={...fired,sun:0},window.__off=0,window.__off=ptimes(today()).sunrise.getTime()+20000-Date.now(),1)`); await p.ev('(tick(),1)'); await sleep(250); return p.evaluate(() => /أشرقت الشمس/.test(document.body.innerText)) };
  ok(!await sun(0), 'تنبيه الشروق مقفول: مفيش حاجة'); ok(await sun(1), 'شغال: التنبيه ظهر وقت الشروق');
  await p.ev("(window.__off=0,window.__off=ptimes(today()).fajr.getTime()+40*60000-Date.now(),1)"); const n = await p.ev('ptNx({p:"sunrise",k:today(),t:ptimes(today()).sunrise})'); ok(/القادم: <strong>الشروق<\/strong> بعد/.test(n) && !/الأذان القادم/.test(n), 'بعد الفجر: «القادم: الشروق»', n);
  /* البداية: السماح من إعدادات الهاتف والرجوع */
  const { onb1, bat1, prayer, ...ls } = H.base; p = await op({ ls, R: { 'AwbahNative.widgetInfo': { count: 1, ok: true }, 'AwbahNative.batteryState': { known: true, ignoring: false }, 'LocalNotifications.checkPermissions': { display: 'denied' } } });
  await until(() => p.ev("ONB.on&&ONB.step==='name'")); await sleep(300); await p.ev("(onbShow('notes'),1)").catch(() => 0); await until(() => p.ev("ONB.step==='notes'")); await until(() => p.isVisible('#onbN')); ok(!await p.ev("$('#onbN').classList.contains('ok')"), 'الأذونات: لسه مش مسموح');
  await p.evaluate(() => { __R['LocalNotifications.checkPermissions'] = { display: 'granted' }; document.dispatchEvent(new Event('visibilitychange')) }); await until(() => p.ev("$('#onbN').classList.contains('ok')")); ok(await p.ev("$('#onbN').classList.contains('ok')"), 'رجع من الإعدادات: بقت ✓ لوحدها');
  ok(!E.flat().length, 'من غير أخطاء في الكود', E.flat()); await b.close(); sv.close(); await H.done()
})();
