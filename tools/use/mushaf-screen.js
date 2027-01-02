/* القراءة في المصحف بتاخد الشاشة كلها (٢ يناير ٢٠٢٧، إسلام: «لسة المصحف مش واخد الشاشة كاملاً»، زي «آية» و«وحي»).
   الهاتف هنا متمثّل: الساعة ٤٤ والكاميرا ٣٤ وشريط الأزرار ٢٤ (أو ٤٨)، وfull بيخفيهم ويرجّعهم زي أندرويد. الكود نفسه: PlugTest، وعلى هاتف وهمي: tools/device */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H, fs = require('fs');
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(), SH = process.env.SHOTS;
  const one = async (name, { cam = 34, st = 44, nav = 24, w = 393, h = 851, ui = {}, half } = {}) => {
    const x = await H.open(b, sv.url, { ls: { ...H.base, dySeen: '2099-01-01', qpage: 207, ui: { ...(H.base.ui || {}), ...ui } }, w, h,
      init: `window.__F=[];window.__bar=(on)=>{const s=document.documentElement.style;s.setProperty('--safe-area-inset-top',(on?${st}:${cam})+'px');s.setProperty('--safe-area-inset-bottom',(on?${nav}:0)+'px')};
      window.__R={'AwbahNative.full':o=>{window.__F.push(o.on);if(${!!half})return Promise.resolve({});setTimeout(()=>window.__bar(!o.on),120);return Promise.resolve({top:${cam},bottom:0})}};addEventListener('DOMContentLoaded',()=>window.__bar(true))` }), { p } = x; await sleep(500);
    const at = () => p.evaluate(() => { const g = s => { const e = document.querySelector(s), r = e && e.getClientRects().length ? e.getBoundingClientRect() : null; return r && [r.top, r.bottom].map(Math.round) }, c = getComputedStyle(document.body, '::before'); return { f: window.__F.slice(-1)[0], n: window.__F.length, head: g('#mqH'), page: g('#mqs'), line: g('#mqs .mpg[data-p="207"] .ml'), foot: g('.mqf'), top: g('#mqTop'), bot: g('#mqBot'), btn: g('#mqBack'), nav: g('#bnav'), strip: c.backgroundColor === getComputedStyle(document.querySelector('#mq')).backgroundColor && parseInt(c.height) } });
    const shot = async n => { if (SH) { fs.mkdirSync(SH, { recursive: true }); await p.screenshot({ path: `${SH}/${name}-${n}.png` }) } };
    const go = async v => { await p.evaluate(v => { location.hash = '#' + v }, v); await sleep(900) }, tap = async () => { await p.click('#mqH', { position: { x: 20, y: 8 } }).catch(() => p.evaluate(() => document.querySelector('#mqH').click())); await sleep(700) };
    let a = await at(); ok(a.f === false, name + ': برّه المصحف الشريطين ظاهرين', a);
    await go('quran'); await H.until(() => p.evaluate(() => !!document.querySelector('#mqs .mpg[data-p="207"] .ml') && window.__F.slice(-1)[0] === true), 20000); await sleep(500); a = await at(); ok(a.f === true && a.strip !== false, name + ': بيقرا: الشريطين اختفوا ومكانهم بلون الورقة', a);
    const top = half ? st : cam; ok(a.head[0] === top && h - a.page[1] <= 34 + (half ? nav : 0), name + ': الورقة من تحت الكاميرا لآخر الشاشة', a); await shot('1');
    await p.evaluate(() => document.querySelector('#mqH').click()); await sleep(700); let t = await at();
    ok(t.f === false && t.top && t.bot && t.nav && t.btn[0] >= st, name + ': لمسة: الساعة رجعت مع الأدوات، و«رجوع» تحتها', t); ok(half || t.line && t.line[0] === a.line[0] && t.page[1] === a.page[1], name + ': الآيات ما اتحركتش من مكانها', [a.line, t.line, a.page, t.page]); ok(t.bot[0] >= t.top[1], name + ': الأدوات فوق وتحت مش فوق بعض', [t.top, t.bot]); await shot('2');
    await p.evaluate(() => document.querySelector('#mqH').click()); await sleep(600); a = await at(); ok(a.f === true && !a.top, name + ': لمسة كمان: كله اختفى', a);
    if (!half) { const n = a.n; await p.evaluate(() => window.__bar(true)); await sleep(1500); let m = await at(); ok(m.n === n && m.line[0] === a.line[0], name + ': سحب من الطرف: الشريطين ظهروا والصفحة ثابتة', m); await sleep(2200); m = await at(); ok(m.n === n + 1 && m.f === true, name + ': واختفوا لوحدهم', m) }
    await go('adhkar'); a = await at(); ok(a.f === false, name + ': خرج من المصحف: الشريطين رجعوا', a); const c = await p.evaluate(() => getComputedStyle(document.body, '::before').backgroundColor !== getComputedStyle(document.querySelector('#mq')).backgroundColor); ok(c, name + ': وشريط الساعة بلون التطبيق');
    await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }); await sleep(200); ok((await at()).f === false, name + ': الرجوع للتطبيق برّه المصحف ما بيخفيش حاجة');
    ok(!x.errs.length, name + ': من غير أخطاء', x.errs); await x.ctx.close() };
  await Promise.all([one('عادي'), one('من غير كاميرا بأزرار', { cam: 0, st: 24, nav: 48, h: 740, w: 360, ui: { mode: 'dark' } }), one('سماء', { ui: { look: 'sky' } }), one('نص الشاشة', { half: 1, h: 460 })]);
  await b.close(); sv.close(); await H.done() })();
