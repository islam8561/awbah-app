/* زرار الرجوع: كل نافذة في التطبيق بتتقفل لوحدها، ومن غير ما الشاشة تتغيّر */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch();
  const x = await H.open(b, sv.url, { ls: H.base, w: 390, h: 800 }), p = x.p;
  const back = () => p.evaluate(() => { const f = (window.__L || {}).backButton || []; (Array.isArray(f) ? f : [f]).forEach(g => g({ canGoBack: true })) });
  const ids = await p.ev(`[...document.querySelectorAll(OVSEL)].map(e=>e.id||'?'+e.className)`);
  console.log(ids.length, ids.join(' '));
  const bad = [];
  for (const id of ids) {
    if (['geoOv', 'upOv', 'onb', 'acOv'].includes(id)) continue;
    await p.evaluate(() => { location.hash = '#adhkar' }); await sleep(30);
    const r = await p.evaluate(id => {
      const e = document.getElementById(id); if (!e) return 'مفيش';
      e.hidden = false; return e.getClientRects().length ? 'ok' : 'مش باين'
    }, id);
    await back(); await sleep(60);
    const h = await p.evaluate(id => { const e = document.getElementById(id); return { h: e.hidden || getComputedStyle(e).display === 'none', hash: location.hash } }, id);
    if (!h.h || h.hash !== '#adhkar') bad.push([id, r, h]);
    await p.evaluate(id => { document.getElementById(id).hidden = true }, id);
  }
  const ac = p.ev(`acAsk('سؤال؟',[['نعم',1]]).then(r=>r===null?'null':String(r))`).catch(e => 'ERR ' + e.message.slice(0, 200)); await sleep(100); await back();
  console.log('سؤال الحساب بالرجوع:', await Promise.race([ac, sleep(800).then(() => 'لسه مفتوح')]), await p.evaluate(() => document.getElementById('acOv').hidden));
  ok(!bad.length, 'كل نافذة بتتقفل بالرجوع', bad);
  await p.evaluate(() => { location.hash = '#today' }); await sleep(100);
  /* أي عنصر ثابت يغطي الشاشة ومش في OVSEL */
  const cov = await p.ev(`(()=>{const out=[];const all=[...document.querySelectorAll('body *')].filter(e=>e.id&&e.hidden);for(const e of all){e.hidden=false;const s=getComputedStyle(e);if(s.position==='fixed'){const r=e.getBoundingClientRect();if(r.width>=innerWidth*.95&&r.height>=innerHeight*.8&&!e.matches(OVSEL))out.push(e.id)}e.hidden=true}return out})()`);
  console.log('عناصر بتغطي الشاشة ومش في OVSEL:', cov);
  await b.close();
  /* الرجوع بين الشاشات ثم تصغير التطبيق */
  const b2 = await H.chromium.launch(), y = await H.open(b2, sv.url, { ls: H.base, w: 390, h: 800 }), q = y.p;
  const back2 = () => q.evaluate(() => { const f = (window.__L || {}).backButton || []; (Array.isArray(f) ? f : [f]).forEach(g => g({ canGoBack: true })) });
  for (const h of ['quran', 'adhkar', 'settings', 'library']) { await q.evaluate(h => { location.hash = '#' + h }, h); await sleep(120) }
  const seq = [];
  for (let i = 0; i < 9; i++) { await back2(); await sleep(150); seq.push(await q.evaluate(() => location.hash)); if (await q.evaluate(() => JSON.stringify(window.__calls || []).includes('minimizeApp'))) break }
  console.log('رجوع:', seq.join(' '));
  ok(await q.evaluate(() => JSON.stringify(window.__calls || []).includes('minimizeApp')) && /^(#today)?$/.test(seq[seq.length - 1]), 'في الآخر: المحاسبة ثم تصغير التطبيق');
  ok(!x.errs.concat(y.errs).length,'من غير أخطاء في الكود',x.errs.concat(y.errs)); await b2.close(); sv.close(); await H.done()
})();
