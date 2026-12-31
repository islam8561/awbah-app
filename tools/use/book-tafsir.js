/* «المختصر» و«تفسير السعدي»: سلامة الملفين (السور، الآيات من المصحف، الأقواس، المصدر)، وفتحهم وفهرسهم في التطبيق، ونص الآية بالرسم العثماني */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H, fs = require('fs'), path = require('path');
(async () => {
  const bd = path.join(__dirname, '../../docs/books/'), J = f => JSON.parse(fs.readFileSync(bd + f, 'utf8')), M = J('mokhtasar.json'), S = J('saadi.json'), Q = JSON.parse(fs.readFileSync(path.join(__dirname, '../../www/data/quran.json'), 'utf8'));
  const MI = M.chapters.flatMap(c => c.items), SI = S.chapters.flatMap(c => c.items.map(i => i.t));
  ok(M.chapters.length === 114 && MI.length === 6236 && MI.every((i, k) => i.t === Q.e[k] && i.f.trim()), 'المختصر: ٦٢٣٦ آية بنص المصحف، ولكل آية تفسيرها', MI.length);
  ok(/QuranEnc\.com/.test(M.credit) && /مركز تفسير/.test(M.credit) && /الإصدار 1\.0\.0/.test(M.credit), 'المختصر: الناشر والمصدر ورقم الإصدار مكتوبين (شرط النشر)');
  ok(S.chapters.length === 114 && S.chapters.every((c, i) => c.n === i + 1 && c.items.length), 'السعدي: ١١٤ سورة، وكل سورة فيها نص');
  ok(/quranpedia\.net/.test(S.credit) && /20\d\d-\d\d-\d\d/.test(S.credit), 'السعدي: المصدر وتاريخ النسخة مكتوبين (شرط النشر)');
  ok(!SI.some(t => /[<>|\\\n\r]|&\w+;|foot-notes/.test(t)) && ['()', '«»', '﴿﴾'].every(([a, b]) => SI.every(t => t.split(a).length === t.split(b).length)), 'السعدي: مفيش بقايا أكواد ولا قوس مفتوح');
  /* كل اللي بين قوسين آية لازم يكون من المصحف */
  const fold = s => s.replace(/[^\u0621-\u064a\u0671 ]/g, '').replace(/(^| )أن لا(?= |$)/g, '$1ألا').replace(/(^| )فإن لم(?= |$)/g, '$1فإلم').replace(/(^| )عن ما(?= |$)/g, '$1عما').replace(/(^| )من ما(?= |$)/g, '$1مما').replace(/ /g, '').replace(/مسيطر/g, 'مصيطر').replace(/يدعوالداع/g, 'يدعالداع').replace(/[أإآٱءاىيؤئ]/g, '').replace(/ة/g, 'ت').replace(/(.)\1+/g, '$1');
  const all = [Q.e, Q.t.map(t => t.replace(/\s*[٠-٩]+$/, ''))].map(v => v.map(fold).join('').replace(/(.)\1+/g, '$1')), bs = fold('بسم الله الرحمن الرحيم'), bad = []; let av = 0;
  for (const t of SI) for (const m of t.matchAll(/﴿([^﴾]*)﴾/g)) { av++; for (const p of m[1].replace(/\[[^\]]*\]/g, '*').split(/\*|\.\.+|…/)) { let f = fold(p); if (f.startsWith(bs)) f = f.slice(bs.length); if (f && !all.some(a => a.includes(f))) bad.push(m[1].slice(0, 70)) } }
  ok(av > 18000 && !bad.length, 'السعدي: كل اقتباس بين ﴿﴾ مطابق للمصحف', [av, bad.slice(0, 10)]);
  const extra = {}; for (const f of ['index.json', 'mokhtasar.json', 'saadi.json']) extra['/books/' + f] = fs.readFileSync(bd + f);
  const sv = await H.serve(H.NEW, 0, extra), b = await H.chromium.launch(), ctx = await L.ctx(b), x = await H.open(b, sv.url, { ls: H.base, ctx, init: `window.__BOOKS_BASE='/books/'` }), { p } = x;
  await p.evaluate(() => { location.hash = '#library' }); await sleep(500); await p.click('[data-lbm="awbah"]'); await sleep(500);
  for (const [id, name] of [['mokhtasar', 'المختصر'], ['saadi', 'السعدي']]) {
    await p.click(`[data-bkdl="${id}"]`); await p.waitForFunction(i => !!document.querySelector(`[data-bkopen="${i}"]`), id, { timeout: 20000 }); await p.click(`[data-bkopen="${id}"]`); await sleep(900);
    ok((await p.$$('#bkToc [data-bkch]')).length === 114 && /٢٨٦ آية/.test(await p.innerText('#bkToc [data-bkch="1"]')), name + ': الفهرس ١١٤ سورة بعدد آياتها', await p.innerText('#bkToc [data-bkch="1"]'));
    await p.click('#bkToc [data-bkch="111"]'); await sleep(400); const t = await p.innerText('#bkView');
    ok(id === 'saadi' ? /الآيات ١ – ٤/.test(t) && !/\(١ - ٤\)/.test(t) : t.includes(Q.t[6221].slice(0, 12)) && /المنفرد بالألوهية/.test(t), name + ': سورة الإخلاص اتفتحت بنصها', t.slice(0, 200));
    if (id === 'saadi') { await p.click('#bkAa'); await p.click('#bkTk'); await sleep(200); ok(/﴿[^﴾]*[\u064b-\u0652][^﴾]*﴾/.test(await p.innerText('#bkView')), 'إخفاء التشكيل ما بيلمسش نص الآيات'); await p.click('#bkTk') }
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + id + '.png' });
    await p.click('#bkClose'); await sleep(150); await p.click('#bkClose'); await sleep(300);
  }
  ok(!x.errs.length, 'من غير أخطاء في الكود', x.errs); await b.close(); sv.close(); await H.done();
})();
