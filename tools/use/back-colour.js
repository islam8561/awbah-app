/* الرجوع للتطبيق من غير شاشة زرقاء (٢ يناير ٢٠٢٧، فيديو إسلام). أندرويد بيبيّن خلفية النافذة لحظة على ما الصفحة تترسم، فالصفحة بتقوله لون اللي عليها دلوقتي (page).
   هنا: اللون اللي بيتبعت وهو خارج = لون هامش الشاشة في الصورة فعلًا (أربع نقط: حرف ورقة المصحف عليه ظل). رسم الخلفية نفسها: tools/native/test/ActTest.java (fill) */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch();
  const one = async (ui, name) => { const x = await H.open(b, sv.url, { ls: { ...H.base, dySeen: '2099-01-01', lrHint: '1', ui: { ...(H.base.ui || {}), ...ui } }, w: 393, h: 851 }), { p } = x, bad = []; await sleep(500);
    const last = () => p.evaluate(() => { const c = window.__calls.filter(c => JSON.stringify(c).includes('"page"')).pop(); return c ? JSON.parse(JSON.stringify(c).match(/\{"top"[^}]*\}/)[0]) : null });
    const pix = async () => { const s = (await p.screenshot({ clip: { x: 0, y: 425, width: 20, height: 1 } })).toString('base64'); return p.evaluate(s => new Promise(r => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'), g = c.getContext('2d'); g.drawImage(i, 0, 0); r([3, 8, 13, 18].map(x => [...g.getImageData(x, 0, 1, 1).data].slice(0, 3))) }; i.src = 'data:image/png;base64,' + s }), s) };
    const see = (v, n) => p.evaluate(([v]) => { Object.defineProperty(document, 'visibilityState', { value: v, configurable: true }); Object.defineProperty(document, 'hidden', { value: v === 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }, [v, n]);
    for (const v of ['adhkar', 'today', 'quran', 'alarms', 'library', 'سبحة كاملة']) { if (v === 'سبحة كاملة') { await p.evaluate(() => { location.hash = '#sebha' }); await sleep(300); await p.evaluate(() => { const e = [...document.querySelectorAll('#v-sebha button')].find(e => /^ابدأ/.test(e.textContent.trim())); if (e) e.click() }) } else await p.evaluate(v => { location.hash = '#' + v }, v);
      await sleep(600); const real = await pix(); await see('hidden'); await sleep(60); const c = await last(), got = c && [1, 3, 5].map(i => parseInt(c.page.slice(i, i + 2), 16)), far = got ? Math.min(...real.map(z => Math.max(...got.map((q, i) => Math.abs(q - z[i]))))) : 999; if (far > 24) bad.push([v, real, got]); await see('visible'); await sleep(60) }
    ok(!bad.length, name + ': اللون اللي وراه = لون الشاشة اللي كان عليها', bad); ok(!x.errs.length, name + ': من غير أخطاء', x.errs); await x.ctx.close() };
  await Promise.all([one({ mode: 'light' }, 'فاتح'), one({ mode: 'dark' }, 'غامق'), one({ look: 'rose', mode: 'light' }, 'وردي'), one({ look: 'sky' }, 'سماء')]);
  await b.close(); sv.close(); await H.done() })();
