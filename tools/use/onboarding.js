/* البداية: الاسم، والصيغة، وسؤال الودجت، والتخطّي */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(); const E = [];
  const op = async (n, o = {}) => { const ls = { ...H.base, ...o.ls }; delete ls.onb1; const y = await H.open(b, sv.url, { ls: { ...ls, onb1: null }, w: o.w || 390, h: o.h || 800, R: { 'AwbahNative.widgetInfo': { count: n, ok: true } }, init: 'try{localStorage.removeItem("onb1")}catch(e){}' }); E.push(y.errs); return y };
  const step = p => p.ev('ONB.step');
  const ui = p => p.evaluate(() => { const u = JSON.parse(localStorage.getItem('ui') || '{}'); return { nm: u.nm, nn: u.nn, addr: u.addr, wgnm: u.wgnm, hide: (u.hideTabs || []).join() } });
  /* اسم + ودجت موجود */
  let y = await op(1), p = y.p; console.log('أول شاشة:', await step(p)); await p.waitForFunction(() => window.__ev('ONB.step') === 'name', 0, { timeout: 6000 }); await sleep(400);
  await p.fill('#onbNm', 'عبد الرحمن محمود السيد'); await sleep(80); console.log(await p.innerText('#onbPrev'));
  await p.click('[data-onbnext="name2"]'); await sleep(300); ok(await step(p) === 'widget' && await p.isVisible('[data-o="widget"]'), 'الودجت موجود: سؤاله ظهر', await step(p)); console.log(await p.innerText('#onbWgN'), '|', await p.innerText('#onbWgS'));
  await p.click('[data-onbwg="0"]'); await sleep(80); await p.click('[data-o="widget"] [data-onbnext="done"]'); await sleep(400); let u = await ui(p); ok(u.nm === 'عبد الرحمن محمود السيد' && u.wgnm === 0 && u.addr === 'm' && /nisa/.test(u.hide) && !await p.isVisible('#onb'), 'اتحفظ والبداية خلصت', u); ok(await p.evaluate(() => localStorage.getItem('onb1')) === '1', 'ومش هتظهر تاني'); console.log('العنوان:', await p.innerText('#nmHdr'));
  /* مؤنث من غير اسم، ومفيش ودجت */
  y = await op(0); p = y.p; await p.waitForFunction(() => window.__ev('ONB.step') === 'name', 0, { timeout: 6000 }); await sleep(300); await p.click('[data-onbaddr="f"]'); await p.click('[data-onbnoname]'); await sleep(80); ok(/أهلًا أختي/.test(await p.innerText('#onbPrev')), 'من غير اسم: «أهلًا أختي»', await p.innerText('#onbPrev'));
  await p.click('[data-onbnext="name2"]'); await sleep(400); u = await ui(p); ok(u.addr === 'f' && u.nn === 1 && !/nisa/.test(u.hide) && !await p.isVisible('#onb'), 'مفيش ودجت: على طول، وركن المرأة ظاهر', u); ok(await p.evaluate(() => /أختي/.test(document.querySelector('#nmHdr').textContent)), 'العنوان');
  /* تخطّي */
  y = await op(1); p = y.p; await p.waitForFunction(() => window.__ev('ONB.step') === 'name', 0, { timeout: 6000 }); await sleep(300); await p.click('[data-onbskip]'); await sleep(400); u = await ui(p); ok(u.nm === 'أحمد' && !await p.isVisible('#onb') && await p.evaluate(() => localStorage.getItem('onb1')) === '1', 'تخطّي', u);
  /* تخطّي سؤال الودجت بعد كتابة الاسم */
  y = await op(2); p = y.p; await p.waitForFunction(() => window.__ev('ONB.step') === 'name', 0, { timeout: 6000 }); await sleep(300); await p.fill('#onbNm', 'سارة'); await p.keyboard.press('Enter'); await sleep(300); ok(await step(p) === 'widget', 'زرار Enter بيكمّل'); await p.click('[data-o="widget"] [data-onbskip]'); await sleep(300); u = await ui(p); ok(u.nm === 'سارة' && u.wgnm === 0, 'تخطّي الودجت: الاسم محفوظ', u);
  /* أصغر شاشة */
  y = await op(1, { w: 320, h: 568 }); p = y.p; await p.waitForFunction(() => window.__ev('ONB.step') === 'name', 0, { timeout: 6000 }); await sleep(300); const vis = await p.evaluate(() => { const e = document.querySelector('[data-onbnext="name2"]').getBoundingClientRect(); return { b: e.bottom, h: innerHeight, sc: document.querySelector('#onb').scrollHeight } }); console.log('زرار «متابعة» على ٣٢٠×٥٦٨:', vis);
  ok(!E.flat().length,'من غير أخطاء في الكود',E.flat()); await b.close(); sv.close(); await H.done()
})();
