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
  const problems = [];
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
      if (SHOTS) await page.screenshot({ path: path.join(__dirname, 'shots', `${v}-${w}-${zoom}.png`) });
    }
    [...new Set(errs)].forEach(e => problems.push(`[${w}px ${zoom}%] ${e}`));
    console.log(`✓ ${w}px ${zoom}% — ${views.length} شاشة`);
    await ctx.close();
  }
  await browser.close(); server.close();
  if (problems.length) { console.log('\n✗ مشاكل:\n' + problems.join('\n')); process.exit(1); }
  console.log('\n✓ كله تمام: مفيش أخطاء ولا تمدد أفقي، والصفحة بتستجيب.');
})().catch(e => { console.error(e); server.close(); process.exit(2); });
