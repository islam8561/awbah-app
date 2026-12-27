/* «وضع المواصلات» (docs/mockups.md): النقاط عكس حركة العربية مهما كان ميل الهاتف، والسؤال بيطلع في العربية مش في المشي، والخط بيرجع زي ما كان */
const L = require('./lib.js'), { H } = L, { ok, sleep, until } = H;
/* a = [يمين، قدّام، فوق] بالنسبة للراكب، وt = ميل الهاتف (٠ نايم على ظهره، ٩٠ واقف)، sec ثواني. الساعة بتتقدّم معانا فالتجربة سريعة */
const drive = (p, list, o = {}) => p.evaluate(async ({ list, o }) => {
  const D = Date, now0 = D.now; window.__sk = window.__sk || 0; D.now = () => now0() + window.__sk; const T = (o.t === undefined ? 50 : o.t) * Math.PI / 180;
  const X = v => ({ x: v[0], y: v[1] * Math.cos(T) + v[2] * Math.sin(T), z: -v[1] * Math.sin(T) + v[2] * Math.cos(T) });
  for (const [f, sec] of list) for (let i = 0; i < sec * 50; i++) {
    window.__sk += 20; const a = typeof f === 'string' ? [0, 1.5 * Math.sin(i / 50 * 12.6), 3 * Math.sin(i / 50 * 12.6)] : f, g = X([a[0], a[1], a[2] + 9.81]);
    const e = new Event('devicemotion'); e.accelerationIncludingGravity = g; e.acceleration = o.raw ? { x: null, y: null, z: null } : X(a); dispatchEvent(e) }
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); D.now = now0; const m = new DOMMatrix(getComputedStyle(document.querySelector('#mvDots i')).transform); return { x: m.m41, y: m.m42 }
}, { list, o });
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(), E = [];
  const op = async (h, ls = {}, w = 390) => { const y = await H.open(b, sv.url + h, { w, h: 800, ls: { ...H.base, ...ls } }); E.push(y.errs); await sleep(500); return y.p };
  const ui = x => ({ ui: { ...H.base.ui, ...x } }), hid = (p, q) => p.ev(`$('${q}').hidden`);
  let p = await op('#quran', ui({ mv: 1, mvF: 0 })); await until(() => p.ev("!!document.querySelector('#mqs .mpg[data-on] .ml')"));
  ok(!await hid(p, '#mvDots') && await p.isVisible('#mqH [data-mvoff]') && !await p.isVisible('#mqJ'), 'المصحف: النقاط ظاهرة واسم الوضع فوق'); ok(await p.ev('M.big') === 0, '«تكبير الخط في الطريق» مقفول: الخط زي ما هو');
  ok(await p.ev("[...document.querySelectorAll('#mqs .mpg[data-on]')].filter(e=>e.dataset.p==Q.page).every(g=>[...g.querySelectorAll('.ml:not(.mlh) span')].every(x=>{const r=x.getBoundingClientRect();return !r.width||r.left>=17&&r.right<=innerWidth-17}))"), 'كلام الصفحة بعيد عن النقاط', await p.ev("[...document.querySelectorAll('#mqs .ml span')].slice(0,40).map(x=>x.getBoundingClientRect().left|0).sort((a,b)=>a-b).slice(0,5)"));
  ok(await p.ev("$('#mvLb').getBoundingClientRect().top>=$('#mqs').getBoundingClientRect().bottom"), 'اللافتة تحت الصفحة، مش فوق الآيات');
  for (const t of [0, 50, 90]) for (const raw of [0, 1]) {
    const n = `ميل ${t}${raw ? ' وهاتف من غير جيروسكوب' : ''}`; let r = await drive(p, [[[0, 0, 0], 3], [[2, 0, 0], 1.2]], { t, raw }); ok(r.x < -3 && Math.abs(r.y) < 6, n + ': لفّة يمين، النقاط راحت شمال', r); ok(await p.ev("$('#mvLb.on').textContent") === 'السيارة تنعطف يمينًا →', n + ': اللافتة');
    r = await drive(p, [[[0, 0, 0], 12], [[-2, 0, 0], 1.2]], { t, raw }); ok(r.x > 3, n + ': لفّة شمال، النقاط راحت يمين', r);
    r = await drive(p, [[[0, 0, 0], 12], [[0, -2.5, 0], 1.2]], { t, raw }); ok(r.y < -12 && Math.abs(r.x) < 2, n + ': فرامل، النقاط طلعت', r);
    r = await drive(p, [[[0, 0, 0], 12]], { t, raw }); ok(Math.abs(r.x) < .5 && Math.abs(r.y) < 1.5, n + ': وقفت العربية، رجعت مكانها', r) }
  const lim = await drive(p, [[[30, 0, 0], 2]]); ok(lim.x >= -7.01, 'خبطة جامدة: النقاط ما بتدخلش على الكلام', lim);
  await p.ev("$('#qToolBox').hidden=false"); await sleep(80); ok(await hid(p, '#mvDots'), 'نافذة فوق المصحف: مفيش نقاط'); await p.ev("$('#qToolBox').hidden=true"); await sleep(80); ok(!await hid(p, '#mvDots'), 'قفلها: رجعت');
  await p.ev("location.hash='#today'"); await sleep(120); ok(await hid(p, '#mvDots') && await p.ev('MV.ls') === 0, 'المحاسبة: مفيش نقاط والحسّاس مقفول'); await p.ev("location.hash='#adhkar'"); await sleep(150); ok(!await hid(p, '#mvDots') && await p.isVisible('#v-adhkar [data-mvoff]'), 'الأذكار: شغال');
  await p.click('#v-adhkar [data-mvoff]'); await sleep(80); ok(await hid(p, '#mvDots') && await p.ev('UI.mv') === 0 && !await p.isVisible('#v-adhkar [data-mvoff]'), 'ضغطة على اسمه بتقفله');
  /* السؤال */
  p = await op('#quran', { ui: { ...H.base.ui } }); await until(() => p.ev("!!document.querySelector('#mqs .mpg[data-on] .ml')")); const pg = await p.ev('Q.page');
  await drive(p, [['walk', 60]]); ok(await hid(p, '#mvAsk'), 'المشي دقيقة: مفيش سؤال'); await drive(p, [[[0, 0, 0], 10], [[1.5, 0, 0], .3], [[0, 0, 0], 30]]); ok(await hid(p, '#mvAsk'), 'هزّة سريعة: مفيش سؤال');
  await drive(p, [[[1.6, 0, 0], 3], [[0, 0, 0], 6], [[0, -1.8, 0], 3], [[0, 0, 0], 6]]); ok(await hid(p, '#mvAsk'), 'حركتين: لسه'); await drive(p, [[[-1.6, 0, 0], 3]]); ok(!await hid(p, '#mvAsk'), 'تالت لفّة: السؤال طلع');
  await p.click('#mvYes'); await sleep(250); ok(!await hid(p, '#mvDots') && await p.ev('M.big') === 1 && await p.ev("localStorage.getItem('qbig')") === '0' && !await p.ev('UI.mv'), 'تفعيل: للرحلة دي بس، والخط كبر درجة من غير ما يغيّر اختيار المستخدم', await p.ev('[M.big,localStorage.qbig,UI.mv]'));
  ok(await p.ev('Q.page') === pg, 'فضل في نفس الصفحة'); await p.click('#mqH [data-mvoff]'); await sleep(250); ok(await p.ev('M.big') === 0 && await p.ev('Q.page') === pg && await hid(p, '#mvDots'), 'قفله: الصفحة المطبوعة رجعت في نفس المكان', await p.ev('[M.big,Q.page]'));
  await p.ev("$('#qToolBox').hidden=false,$('#qMv').click()"); await sleep(150); await p.ev("$('#qToolBox').hidden=true"); await sleep(200); ok(await p.ev('mvOn()&&$("#qMv").checked&&M.big===1'), 'من أدوات المصحف', await p.ev('[mvOn(),$("#qMv").checked,M.big]')); await p.ev("mBig(3)"); await p.ev('mvOff()'); await sleep(150); ok(await p.ev('M.big') === 3 && await p.ev("localStorage.getItem('qbig')") === '3', 'غيّر الحجم بنفسه في الطريق: اختياره فضل');
  const sick = [[[1.6, 0, 0], 3], [[0, 0, 0], 6], [[-1.6, 0, 0], 3], [[0, 0, 0], 6], [[0, 1.8, 0], 3]];
  p = await op('#adhkar', { ui: { ...H.base.ui } }, 320); await drive(p, sick); ok(await p.isVisible('#mvAsk') && await p.ev("$('#mvAsk').getBoundingClientRect().right<=innerWidth"), 'الأذكار على ٣٢٠: السؤال ظاهر كامل'); await p.click('#mvNo'); await sleep(60); await drive(p, sick); ok(await hid(p, '#mvAsk') && await p.ev('MV.ls') === 0, '«ليس الآن»: مفيش سؤال تاني النهارده، والحسّاس مقفول');
  await p.ev("localStorage.setItem('mvNo','2020-01-01'),mvSync()"); await drive(p, sick); await p.click('#mvNo'); ok(await p.ev('UI.mvA') === 0, 'رفض مرتين: مفيش سؤال خالص');
  p = await op('#adhkar', ui({ mvA: 0 })); await drive(p, sick); ok(await hid(p, '#mvAsk') && await p.ev('MV.ls') === 0, 'السؤال مقفول من الإعدادات: الحسّاس ما بيشتغلش');
  /* الإعداد ومعاينته */
  await p.ev("location.hash='#settings'"); await sleep(100); await p.ev("ssOpen('mv')"); await p.ev("(SS.v=1,ssPaint(),1)"); ok(await p.isVisible('#ssOv .mvDemo'), 'الإعداد: معاينة متحركة قبل الحفظ');
  ok(!E.flat().length, 'من غير أخطاء في الكود', E.flat()); await b.close(); sv.close(); await H.done()
})();
