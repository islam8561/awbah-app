/* المصحف بيفتح كامل كل مرة (١ يناير ٢٠٢٧، إسلام: «لما بفتح المصحف مبقاش ياخد الشاشة كامله»).
   الشريط السفلي بيبان في المصحف مع الأدوات بس، فاللي بيخرج منه كان بيسيب الأدوات مفتوحة، وكل فتحة بعدها نص الصفحة متغطي. كل طريق خروج ورجوع بيتجرّب هنا */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(), x = await H.open(b, sv.url, { ls: { ...H.base, dySeen: '2099-01-01' }, w: 393, h: 851 }), p = x.p; await sleep(400);
  const st = () => p.evaluate(() => { const v = s => { const e = document.querySelector(s); return !!e && !!e.getClientRects().length }, r = document.querySelector('#mqs').getBoundingClientRect(); return { on: v('#mq'), over: ['#mqTop', '#mqBot', '#bnav', '#qToolBox', '#qTafBox', '#qKhBox', '#qSheet', '#lsMini'].filter(v), h: Math.round((r.bottom - r.top) / innerHeight * 100) } });
  const full = async n => { await sleep(450); const s = await st(); ok(s.on && !s.over.length && s.h >= 88, n, s) };
  const nav = async v => { await p.click(`#bnav a[href="#${v}"]`); await sleep(300) }, tools = async () => { await p.click('#mqH'); await sleep(200) };
  await nav('quran'); await full('أول فتحة');
  for (const v of ['today', 'adhkar']) { await tools(); ok((await st()).over.length === 3, 'لمسة: الأدوات والشريط'); await nav(v); ok(await p.evaluate(() => !document.body.classList.contains('mqread') && !!document.querySelector('#bnav').getClientRects().length), 'الشريط السفلي موجود برّه المصحف'); await nav('quran'); await full('خرج من الشريط ورجع: ' + v) }
  await tools(); await p.click('#bnMore'); await sleep(250); await p.click('#moreSheet [href="#settings"],#moreSheet [data-go="settings"],#moreSheet [data-v="settings"]').catch(() => p.evaluate(() => { document.querySelector('#moreSheet').hidden = true; location.hash = '#settings' })); await sleep(300); await nav('quran'); await full('خرج من «المزيد» ورجع');
  for (const [n, q] of [['الفهرس', '#qTools'], ['التفسير', '#qTafBtn'], ['ختماتي', '#qKhBtn']]) { await tools(); await p.click(q); await sleep(250); await p.evaluate(() => { location.hash = '#alarms' }); await sleep(300); await p.evaluate(() => { location.hash = '#quran' }); await full('إشعار أو ودجت نقله و«' + n + '» مفتوح، ورجع') }
  await p.evaluate(() => { location.hash = '#today' }); await sleep(250); await p.ev('(qGo(300),location.hash="#quran",1)'); await full('فتح صفحة بعينها'); ok(await p.ev('Q.page') === 300, 'ونفس الصفحة');
  await tools(); await p.evaluate(() => { location.hash = '#quran' }); await sleep(200); ok((await st()).over.includes('#mqTop'), 'الأدوات ما بتتقفلش وهو جوّه المصحف');
  ok(!x.errs.length, 'من غير أخطاء', x.errs); await b.close(); sv.close(); await H.done() })();
