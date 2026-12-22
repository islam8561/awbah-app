// فحص سريع لتطبيق «أوبة» قبل أي بناء تجريبي.
// التشغيل:  node tools/check.js            (كل المقاسات)
//           node tools/check.js --quick    (مقاس ٣٩٠ بس)
//           node tools/check.js --shots    (ويحفظ صور في tools/shots/)
// بيشغّل الصفحة على سيرفر محلي (مش file://) ومعاها window.Capacitor مزيّف،
// وبيلف على كل الشاشات (.view) ويتأكد: مفيش أخطاء كونسول، مفيش تمدد أفقي،
// والصفحة بتستجيب (setTimeout بيشتغل في وقته). بيطلع بكود 1 لو فيه مشكلة.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', 'www');
const args = process.argv.slice(2), QUICK = args.includes('--quick'), SHOTS = args.includes('--shots');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };

const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});

// نص طالع بره زرار (زي «هل أنت متأكد؟» جوّه زرار × صغير — بلاغ إسلام بعد ١٧٣): بنقيس محتوى الزرار نفسه (النص والعناصر)
// بـRange، مش scrollHeight، عشان السهم اللي تحت القوس المختار (::after) مقصود يطلع بره ومش غلط
const BTNFIT = () => {
  const out = [];
  document.querySelectorAll('button').forEach(b => {
    if (!b.offsetParent || b.closest('[hidden]') || !b.textContent.trim()) return;
    const cs = getComputedStyle(b); if (cs.overflow !== 'visible' || cs.visibility === 'hidden') return;
    const r = b.getBoundingClientRect(); if (!r.width || !r.height) return;
    const g = document.createRange(); g.selectNodeContents(b); const c = g.getBoundingClientRect();
    if (c.top < r.top - 10 || c.bottom > r.bottom + 10 || c.left < r.left - 10 || c.right > r.right + 10)  // ١٠px: خط Amiri سطره أطول من الحروف بشوية، والغلط الحقيقي بيطلع بعشرات البكسلات
      out.push('«' + b.textContent.trim().replace(/\s+/g, ' ').slice(0, 30) + '»');
  });
  return [...new Set(out)].slice(0, 6);
};

const STUB = () => {
  const ok = () => Promise.resolve({});
  const plug = new Proxy({}, { get: (_, k) => k === 'addListener' ? () => Promise.resolve({ remove() {} })
    : k === 'getPending' ? () => Promise.resolve({ notifications: [] })
    : k === 'then' ? undefined : ok });
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: () => true,
    Plugins: new Proxy({}, { get: () => plug }), registerPlugin: () => plug, convertFileSrc: s => s };
};

(async () => {
  await new Promise(res => server.listen(0, res));
  const base = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch();
  const sizes = QUICK ? [[390, 100]] : [[320, 100], [390, 100], [768, 100], [1024, 100], [390, 130]];
  const problems = [], warns = [];
  // ١) كل ملفات JSON في www/data و docs لازم تتقري من غير غلط
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  for (const f of [...walk(ROOT + '/data'), ...walk(path.join(__dirname, '..', 'docs'))].filter(f => f.endsWith('.json'))) {
    const rel = path.relative(path.join(__dirname, '..'), f), raw = fs.readFileSync(f, 'utf8');
    try { JSON.parse(raw); } catch (e) { problems.push(`ملف JSON بايظ: ${rel} — ${e.message}`); }
    // حرف ضايع (U+FFFD) أو رمز مش من النص: ٧٦ حرف كانوا ضايعين في كتب الحديث من المصدر نفسه (تقرير الجاهزية، ٢٢ ديسمبر ٢٠٢٦)
    const odd = raw.match(/[\uFFFD\uFFFC]|<br|\$\$|\\\\/g);
    if (odd) problems.push(`رموز غريبة جوّه النص: ${rel} — ${odd.length} (${[...new Set(odd)].map(x => JSON.stringify(x)).join(' ')})`);
  }
  // حجم كل كتاب في الفهرس لازم يساوي الملف (الحجم ده بيظهر للمستخدم قبل التنزيل)
  const BD = path.join(__dirname, '..', 'docs', 'books');
  for (const b of JSON.parse(fs.readFileSync(BD + '/index.json', 'utf8')).books) if (fs.statSync(path.join(BD, b.file)).size !== b.size) problems.push(`حجم الكتاب في docs/books/index.json مش مظبوط: ${b.id}`);
  // كل فتح لملف PDF لازم ياخد إعداد الأمان بتاع pdf.js
  const gd = fs.readFileSync(ROOT + '/index.html', 'utf8').match(/getDocument\(\{.{0,14}/g) || [];
  if (gd.length < 2 || gd.some(x => !x.startsWith('getDocument({...PDFSAFE'))) problems.push('فتح PDF من غير PDFSAFE: ' + gd.join(' | '));
  if (SHOTS) fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
  for (const [w, zoom] of sizes) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, locale: 'ar' });
    await ctx.addInitScript(STUB);
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/net::ERR|Failed to load resource|firebase|googleapis/i.test(m.text())) errs.push('console: ' + m.text()); });
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    if (zoom !== 100) await page.evaluate(z => { document.body.style.zoom = z / 100 + ''; }, zoom);
    const lag = await page.evaluate(() => new Promise(r => { const t = performance.now(); setTimeout(() => r(performance.now() - t - 50), 50); }));
    if (lag > 1000) problems.push(`[${w}px ${zoom}%] الصفحة مش بتستجيب (تأخير ${Math.round(lag)}ms)`);
    const views = await page.$$eval('.view[id^="v-"]', a => a.map(x => x.id.slice(2)));
    for (const v of views) {
      await page.evaluate(v => { location.hash = '#' + v; }, v);
      await page.waitForTimeout(350);
      const sw = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      if (sw[0] > sw[1] + 1) problems.push(`[${w}px ${zoom}%] شاشة ${v}: تمدد أفقي ${sw[0]} > ${sw[1]}`);
      const bf = await page.evaluate(BTNFIT);
      if (bf.length) problems.push(`[${w}px ${zoom}%] شاشة ${v}: كلام طالع بره الزرار: ${bf.join('، ')}`);
      // ٢) قاعدة الأرقام: أي رقم إنجليزي ظاهر للمستخدم (برّه ltr / data-latn / الخانات) = تحذير
      const lat = await page.evaluate(() => {
        const out = [], root = document.querySelector('.view.on'); if (!root) return out;
        const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n; (n = tw.nextNode());) {
          const t = n.nodeValue.trim(); if (!/[0-9]/.test(t) || /[A-Za-z]/.test(t)) continue; // الأسماء اللاتيني (MP3Quran…) مسموحة
          const el = n.parentElement;
          if (!el || el.closest('[dir="ltr"],[data-latn],input,textarea,select,script,style,svg,[hidden]')) continue;
          if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') continue;
          out.push(t.slice(0, 60));
        }
        return out.slice(0, 5);
      });
      if (lat.length && w === 390 && zoom === 100) warns.push(`شاشة ${v}: أرقام إنجليزي ظاهرة: ${lat.map(x => '«' + x + '»').join('، ')}`);
      if (SHOTS) await page.screenshot({ path: path.join(__dirname, 'shots', `${v}-${w}-${zoom}.png`) });
    }
    [...new Set(errs)].forEach(e => problems.push(`[${w}px ${zoom}%] ${e}`));
    console.log(`✓ ${w}px ${zoom}% — ${views.length} شاشة`);
    await ctx.close();
  }
  // ٣) أسماء ونصوص طويلة من غير مسافات (زي «تفسير_السعدي_…pdf»): ممنوع توسّع الصفحة
  {
    const L = 'تفسير_السعدي_كاملًا_تيسير_الرحمن_في_تفسير_القرآن_السعدي_ط.pdf', X = 'نص_طويل_من_غير_مسافات_'.repeat(5);
    const ctx = await browser.newContext({ viewport: { width: 360, height: 780 } });
    await ctx.addInitScript(STUB);
    await ctx.addInitScript(([L, X]) => {
      localStorage.setItem('onb1', '1');
      localStorage.setItem('libBooks', JSON.stringify([{ id: 'bx', name: L, size: 54000000, uri: 'idb:bx', page: 6 }]));
      localStorage.setItem('libQuotes', JSON.stringify([{ id: 'q1', text: X, book: L, bookId: 'bx', page: 3, t: Date.now(), kind: 'اقتباس', tag: X.slice(0, 40) }]));
    }, [L, X]);
    const page = await ctx.newPage();
    await page.goto(base + '#library', { waitUntil: 'load' }); await page.waitForTimeout(1500);
    const wide = async name => { const r = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); if (r[0] > r[1] + 1) problems.push(`[360px] أسماء طويلة — ${name}: تمدد أفقي ${r[0]} > ${r[1]}`); };
    await wide('كتبي');
    for (const [sel, name] of [['[data-lbm="notes"]', 'مفكرتي'], ['[data-lqf="all"]', 'اقتباساتي'], ['[data-lqf="book"]', 'حسب الكتاب']]) {
      await page.evaluate(sel => { const e = document.querySelector(sel); if (e) e.click(); }, sel); await page.waitForTimeout(400);
      if (name === 'مفكرتي') await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /اقتباساتي/.test(x.textContent) && x.offsetParent); b && b.click(); });
      await page.waitForTimeout(300); await wide(name);
    }
    console.log('✓ أسماء طويلة — المكتبة و«اقتباساتي»');
    await ctx.close();
  }
  // ٤) زرار الحذف الصغير لما يسأل «تأكيد؟»: نضيف مهمة في المحاسبة وندوس × مرة واحدة، والسؤال لازم يفضل جوّه الزرار
  for (const w of [320, 390]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, locale: 'ar' });
    await ctx.addInitScript(STUB); await ctx.addInitScript(() => localStorage.setItem('onb1', '1'));
    const page = await ctx.newPage();
    await page.goto(base + '#today', { waitUntil: 'load' }); await page.waitForTimeout(1500);
    // نافذة تحديد الموقع (geoAsk) بتفتح بعد ٢٫٥ ثانية؛ على جهاز بطيء كانت بتغطي «×» وقت الدوسة، فنستناها وندوس «لاحقًا» زي المستخدم
    await page.waitForSelector('#geoOv:not([hidden])', { timeout: 6000 }).then(() => page.click('#geoLater')).catch(() => {});
    const ok = await page.evaluate(() => { const f = document.querySelector('#secs .tkf'); if (!f) return false; f.elements.l.value = 'مهمة تجربة'; f.requestSubmit(); return true; });
    await page.waitForTimeout(500);
    const x = await page.$('#secs [data-rmi]');
    if (!ok || !x) problems.push(`[${w}px] «مهامي» في المحاسبة: إضافة مهمة ما اشتغلتش`);
    else {
      await x.click(); await page.waitForTimeout(200);
      const bf = await page.evaluate(BTNFIT);
      if (bf.length) problems.push(`[${w}px] سؤال التأكيد طالع بره الزرار: ${bf.join('، ')}`);
      await x.click(); await page.waitForTimeout(400);
      if (await page.$('#secs [data-rmi]')) problems.push(`[${w}px] «مهامي»: الحذف بعد التأكيد ما اشتغلش`);
    }
    await ctx.close();
  }
  console.log('✓ زرار الحذف وسؤال التأكيد');
  await browser.close(); server.close();
  if (warns.length) console.log('\n⚠ تحذيرات (مش بتوقف الفحص):\n' + warns.join('\n'));
  if (problems.length) { console.log('\n✗ مشاكل:\n' + problems.join('\n')); process.exit(1); }
  console.log('\n✓ كله تمام: مفيش أخطاء ولا تمدد أفقي، والصفحة بتستجيب.');
})().catch(e => { console.error(e); server.close(); process.exit(2); });
