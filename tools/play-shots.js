// صور صفحة Google Play من التطبيق نفسه:  node tools/play-shots.js   ← بيكتب في assets/play/
// ٨ لقطات ١٠٨٠×١٩٢٠ + البانر ١٠٢٤×٥٠٠، كلهم JPEG (جوجل: JPEG أو PNG ٢٤ بت من غير شفافية، وكلام قليل، ومن غير أسعار ولا ترويج).
// الشاشات حقيقية: التطبيق شغّال من www/ ببيانات عرض (المدينة المنورة، يوم اتنين بعد العصر). مفيش حاجة مرسومة باليد غير العنوان والخلفية.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RT = path.join(__dirname, '..'), WWW = path.join(RT, 'www'), OUT = path.join(RT, 'assets/play');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const sv = http.createServer((q, r) => {
  const f = path.join(WWW, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(WWW) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const G = '#0f3d2e', AU = '#d4af37', CR = '#f6f2e6', NOW = '2026-12-21T16:10:00+03:00', W = 390, H = 750;
const word = fs.readFileSync(path.join(RT, 'assets/brand/awbah-wordmark.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
const leaf = fs.readFileSync(path.join(RT, 'assets/brand/awbah-leaf.svg'), 'utf8').match(/ d="([^"]+)"/)[1];

const STUB = () => {
  const ok = () => Promise.resolve({});
  const plug = new Proxy({}, { get: (_, k) => k === 'addListener' ? () => Promise.resolve({ remove() {} }) : k === 'getPending' ? () => Promise.resolve({ notifications: [] }) : k === 'then' ? undefined : ok });
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: () => true, Plugins: new Proxy({}, { get: () => plug }), registerPlugin: () => plug, convertFileSrc: s => s };
};
// بيانات العرض: صلوات اليوم لحد العصر متسجّلة، والأيام اللي فاتت كاملة
const SEED = o => {
  if (localStorage.getItem('onb1')) return;
  const db = {}, full = { fajr: 2, dhuhr: 2, asr: 2, maghrib: 2, isha: 2, r_fajr: 1, r_dhb: 1, r_dha: 1, r_mag: 1, r_isha: 1, a_sabah: 1, a_masaa: 1 };
  for (let i = 1; i <= 16; i++) { const d = new Date(Date.UTC(2026, 11, 21 - i)).toISOString().slice(0, 10); db['days/' + d] = { d, v: full, note: '', _t: 1 }; }
  db['days/2026-12-21'] = { d: '2026-12-21', v: { fajr: 2, dhuhr: 2, asr: 2, r_fajr: 1, r_dhb: 1, r_dha: 1, a_istiqaz: 1, a_sabah: 1, duha: 1, a_salah: 1, r_asr: 1 }, note: '', _t: 1 };
  const L = { onb1: '1', wnSeen: '9999', rm1: '1', qpage: o.qpage || '1', dySeen: '2026-12-21',
    ui: JSON.stringify({ hideTabs: ['nisa'], theme: 'awbah', mode: o.dark ? 'dark' : 'light', font: 'Amiri', zf: 'Amiri', zv: 'list', sc: 100, num: 'ar', zs: 22, qs: 28, qt: 18, brand1: 1, font3: 1, nisa1: 1, addr: 'm', dyw: 'time', dy: 0, dm: 0, hv: 0, ssn: 0, nn: 1, scSys: 1 }),
    prayer: JSON.stringify({ city: 'المدينة المنورة', cc: 'SA', lat: 24.4686, lng: 39.6142, asked: 1, pre: true, before: 10, adhan: true, voice: 'qatami', fvoice: 'fajr-makkah', list: { fajr: 1, dhuhr: 1, asr: 1, maghrib: 1, isha: 1 }, iq: { fajr: 20, dhuhr: 15, asr: 15, maghrib: 10, isha: 15 }, ong: true, ong2: 1, rm1: 1, imsak: 10 }),
    'daftari-db': JSON.stringify(db) };
  for (const k in L) localStorage.setItem(k, L[k]);
};
const go = v => async p => { await p.evaluate(v => { location.hash = '#' + v; }, v); await p.waitForTimeout(900); };
const SHOTS = [
  { id: '1-muhasaba', t: 'محاسبة النفس كل يوم', s: 'صلاتك وسننك وأذكارك أمامك بنظرة', do: go('today') },
  { id: '2-mushaf', t: 'المصحف كما تعرفه', s: 'بخط مجمع الملك فهد، مع التفسير الميسر', o: { qpage: '531' }, do: go('quran') },
  { id: '3-prayer', t: 'مواقيت الصلاة والأذان', s: 'العدّاد والإقامة واتجاه القبلة حسب مدينتك', do: go('alarms') },
  { id: '4-adhkar', t: 'أذكار حصن المسلم', s: 'مكتوبة ومسموعة، بعدّاد لكل ذكر', do: go('adhkar') },
  { id: '5-sebha', t: 'سبحة بملء الشاشة', s: 'اضغط في أي مكان وسبّح', do: async p => { await go('sebha')(p); await p.click('#sbGo'); for (let i = 0; i < 21; i++) { await p.dispatchEvent('#sebha', 'pointerdown'); await p.waitForTimeout(40); } await p.waitForTimeout(700); } },
  { id: '6-library', t: 'مكتبة تقرأ منها', s: 'كتب السنة، وكتبك بصيغة PDF، واقتباساتك', do: async p => { await go('library')(p); await p.click('[data-lbm="awbah"]'); await p.waitForTimeout(1200); } },
  { id: '7-listen', t: 'استمع إلى القرآن', s: 'تلاوات كبار القرّاء، وتُحفظ لتسمعها بلا إنترنت', do: go('listen') },
  { id: '8-night', t: 'وضع ليلي مريح للعين', s: 'ومعظم التطبيق يعمل بلا إنترنت', o: { dark: 1 }, do: go('today') },
];
const font = u => ['400', '700'].map(w => `@font-face{font-family:Am;font-weight:${w};src:url(${u}fonts/amiri-arabic-${w}-normal.woff2)}`).join('');
const leafSvg = (c, st) => `<svg viewBox="VB" style="position:absolute;${st}"><path fill="${c}" fill-rule="evenodd" d="${leaf}"/></svg>`;

(async () => {
  await new Promise(r => sv.listen(0, r)); const base = `http://127.0.0.1:${sv.address().port}/`, b = await chromium.launch();
  fs.mkdirSync(OUT, { recursive: true }); const raw = {};
  const only = process.argv[2];
  await Promise.all(SHOTS.filter(s => !only || s.id.startsWith(only) || s.id[0] === '1').map(async s => {
    const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2.5, locale: 'ar', timezoneId: 'Asia/Riyadh' });
    // فهرس «مكتبة أوبة» بييجي من GitHub Pages؛ هنا من docs/ نفسها
    await c.route('**/books/index.json*', r => r.fulfill({ path: path.join(RT, 'docs/books/index.json'), headers: { 'access-control-allow-origin': '*' } }));
    await c.addInitScript(STUB); await c.addInitScript(SEED, s.o || {});
    const p = await c.newPage(); p.on('pageerror', e => console.log(s.id, 'خطأ:', e.message));
    await p.clock.setFixedTime(new Date(NOW)); await p.goto(base + 'index.html'); await p.waitForTimeout(3500);
    await s.do(p); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
    const dlg = await p.evaluate(() => [...document.querySelectorAll('[role=dialog],.ov')].filter(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed' && !e.hidden && getComputedStyle(e).display !== 'none').map(e => e.id));
    if (dlg.length) console.log(s.id, 'نوافذ مفتوحة:', dlg.join());
    raw[s.id] = 'data:image/png;base64,' + (await p.screenshot()).toString('base64'); await c.close();
  }));
  const pg = await b.newPage(); await pg.goto(base + 'img/wordmark.svg');
  const box = async d => pg.evaluate(d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); s.appendChild(e); document.documentElement.appendChild(s); const g = e.getBBox(); s.remove(); return [g.x, g.y, g.width, g.height].join(' '); }, d);
  const LB = await box(leaf), WB = await box(word); await pg.close();
  const shoot = async (html, w, h, f) => { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(base + 'data/none.txt').catch(() => {}); await p.setContent(`<html><style>${font(base)}*{box-sizing:border-box;margin:0}body{width:${w}px;height:${h}px;overflow:hidden;position:relative;background:${G};color:${CR};font-family:Am}main{position:absolute;inset:0;overflow:hidden}</style><main>${html.replaceAll('"VB"', `"${LB}"`)}</main></html>`); await p.evaluate(() => Promise.all([document.fonts.load('700 40px Am', 'أ'), document.fonts.load('400 40px Am', 'أ'), ...[...document.images].map(i => i.decode())])); await p.screenshot({ path: path.join(OUT, f), type: 'jpeg', quality: 95 }); await p.close(); };
  const sw = 780, sh = sw * H / W;
  for (const s of SHOTS) if (raw[s.id]) await shoot(`${leafSvg('rgba(212,175,55,.09)', 'width:760px;left:-190px;top:-60px')}
    <div style="position:absolute;top:26px;left:0;right:0;text-align:center" dir="rtl"><div style="font-size:92px;font-weight:700;line-height:1.35;color:${AU}">${s.t}</div><div style="font-size:46px;line-height:1.5;margin-top:16px">${s.s}</div></div>
    <img src="${raw[s.id]}" style="position:absolute;top:300px;left:${(1080 - sw) / 2}px;width:${sw}px;height:${sh}px;border-radius:44px;box-shadow:0 0 0 5px rgba(212,175,55,.55),0 26px 70px rgba(0,0,0,.45)">`, 1080, 1920, s.id + '.jpg');
  // البانر: الشعار والاسم في النص (جوجل بتقصّ الأطراف في أماكن)
  await shoot(`${leafSvg('rgba(212,175,55,.10)', 'width:430px;left:-120px;top:40px')}${leafSvg('rgba(212,175,55,.10)', 'width:430px;right:-120px;top:40px;transform:scaleX(-1)')}
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px"><svg viewBox="${WB}" style="height:270px"><path fill="${AU}" fill-rule="evenodd" d="${word}"/></svg><div style="font-size:58px;font-weight:700;line-height:1.3">رفيق المسلم</div></div>`, 1024, 500, 'feature-1024x500.jpg');
  await b.close(); sv.close(); console.log('اتكتبت في assets/play/:', fs.readdirSync(OUT).join('  '));
})();
