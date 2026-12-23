/* دوسة على إشعار أو زرار ودجت: الشاشة المطلوبة هي اللي بتظهر، حتى لو فيه نافذة أو قارئ مفتوح */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch();
  const x = await H.open(b, sv.url, { ls: H.base, w: 390, h: 800 }), p = x.p; await sleep(600);
  const seen = () => p.evaluate(() => { const pts = [[195, 300], [195, 420], [100, 360]]; const inV = pts.map(([X, Y]) => { const e = document.elementFromPoint(X, Y); const v = e && e.closest('main section[id^="v-"],[id^="v-"]'); return v ? v.id : e ? '#' + (e.closest('[id]') || {}).id : '-' }); return { hash: location.hash, top: inV } });
  /* كل قيمة go: الشاشة بتاعتها */
  const G = [['adhkar', 'v-adhkar'], ['adhkar-sabah', 'v-adhkar'], ['adhkar-masaa', 'v-adhkar'], ['adhkar-salah', 'v-adhkar'], ['quran', 'v-quran'], ['times', 'v-alarms'], ['today', 'v-today'], ['sebha', 'v-sebha'], ['ramadan', 'v-ramadan'], ['subs', 'v-subs'], ['surah-18', 'v-quran'], ['surah-67', 'v-quran'], ['kh-zz', 'v-quran']];
  const bad = [];
  for (const [g, v] of G) {
    await p.evaluate(() => { location.hash = '#library' }); await sleep(150);
    await p.ev(`natGo('${g}')`); await sleep(g.startsWith('surah') || g.startsWith('kh') ? 1100 : 350); const vis = await p.evaluate(v => { const e = document.getElementById(v); return !!(e && e.getClientRects().length) }, v);
    if (!vis) bad.push([g, await seen()]);
  }
  ok(!bad.length, G.length + ' وجهة: كل واحدة شاشتها', bad);
  ok(await p.ev(`(async()=>{natGo('surah-18');await new Promise(r=>setTimeout(r,1200));return Q.page===gpage(QM.SL[18][0])})()`), 'الكهف: صفحتها', await p.ev('Q.page'));
  /* ونافذة مفتوحة */
  const ids = await p.ev(`[...document.querySelectorAll(OVSEL)].map(e=>e.id).filter(Boolean)`);
  const cover = [];
  for (const id of ids) {
    if (['geoOv', 'upOv', 'onb', 'acOv'].includes(id)) continue;
    await p.evaluate(() => { location.hash = '#library' }); await sleep(60);
    await p.evaluate(id => { document.getElementById(id).hidden = false }, id); await sleep(20);
    await p.ev(`natGo('adhkar-masaa')`); await sleep(120);
    const s = await p.evaluate(id => { const e = document.getElementById(id); const still = !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none'; e.hidden = true; return still }, id);
    if (s) cover.push(id);
  }
  ok(!cover.length, 'دوسة على إشعار ونافذة مفتوحة: النافذة ما بتغطّيش الشاشة المطلوبة', cover.join(' '));
  /* الأذان وهو بيقرا في كتاب، أو نافذة المشاركة مفتوحة: الشاشة فوق، والرجوع بيقفلها هي بس */
  const back = () => p.evaluate(() => { const f = (window.__L || {}).backButton || []; (Array.isArray(f) ? f : [f]).forEach(g => g({ canGoBack: true })) }); const hid = [], bk = [];
  for (const id of ids) {
    if (id === 'alOv' || id === 'onb') continue;
    await p.evaluate(() => { location.hash = '#library' }); await sleep(30);
    await p.evaluate(id => { document.getElementById(id).hidden = false }, id); await p.ev(`showAlert('حان الآن موعد أذان الظهر','١٢:٠٠ م','adhan')`); await sleep(30);
    const t = await p.evaluate(() => { const r = document.querySelector('#alOk').getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!(e && e.id === 'alOk') }); if (!t) hid.push(id);
    await back(); await sleep(30); const q = await p.evaluate(id => [document.querySelector('#alOv').hidden, !document.getElementById(id).hidden], id); if (!q[0] || !q[1]) bk.push([id, q]);
    await p.evaluate(id => { document.getElementById(id).hidden = true; document.querySelector('#alOv').hidden = true }, id);
  }
  ok(!hid.length, 'الأذان فوق أي نافذة أو قارئ', hid.join(' ')); ok(!bk.length, 'والرجوع بيقفله هو والمفتوح بيفضل', bk);
  /* دوسة على إشعار والأذان شغال: ما يقفش */
  await p.evaluate(() => { window.__calls.length = 0 }); await p.ev(`(()=>{showAlert('x','y','adhan');natGo('quran')})()`); await sleep(400); ok(await p.evaluate(() => document.querySelector('#alOv').hidden && !window.__calls.some(c => /adhanStop/.test(JSON.stringify(c)))), 'دوسة على إشعار تاني: الأذان ما وقفش');
  ok(!x.errs.length,'من غير أخطاء في الكود',x.errs); await b.close(); sv.close(); await H.done()
})();
