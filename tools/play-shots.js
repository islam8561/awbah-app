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
  // __ev: مدخل لمتغيرات التطبيق، للقطة «سمّعني» بس
  if (path.basename(f) === 'index.html') { const h = fs.readFileSync(f, 'utf8'), i = h.lastIndexOf('})();'); r.writeHead(200, { 'Content-Type': MIME['.html'] }); return r.end(h.slice(0, i) + '\nwindow.__ev=s=>eval(s);\n' + h.slice(i)); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const G = '#0f3d2e', AU = '#d4af37', CR = '#f6f2e6', NOW = '2026-12-21T16:10:00+03:00', W = 390, H = 750;
const word = fs.readFileSync(path.join(RT, 'assets/brand/awbah-wordmark.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
const leaf = fs.readFileSync(path.join(RT, 'assets/brand/awbah-leaf.svg'), 'utf8').match(/ d="([^"]+)"/)[1];

const STUB = () => {
  const ok = () => Promise.resolve({});
  const plug = new Proxy({}, { get: (_, k) => k === 'addListener' ? () => Promise.resolve({ remove() {} }) : k === 'getPending' ? () => Promise.resolve({ notifications: [] }) : k === 'then' ? undefined : ok });
  const hear = { info: () => Promise.resolve({ ok: true, has: true, size: 88307366, part: 0, busy: false, mic: true }), addListener: (k, f) => { if (k === 'hear') window.__hear = f; return Promise.resolve({ remove() {} }); }, start: ok, stop: ok, cut: ok };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: () => true, Plugins: new Proxy({}, { get: (_, k) => k === 'AwbahHear' ? hear : plug }), registerPlugin: () => plug, convertFileSrc: s => s };
};
// بيانات العرض: صلوات اليوم لحد الوقت المختار متسجّلة، والأسبوعين اللي فاتوا أغلبهم كامل
const SEED = o => {
  if (localStorage.getItem('onb1')) return;
  const db = {}, T = o.now.slice(0, 10), t0 = Date.parse(T + 'T00:00:00Z'), f = o.addr === 'f' ? 1 : 2, full = { fajr: f, dhuhr: f, asr: f, maghrib: f, isha: f, r_fajr: 1, r_dhb: 1, r_dha: 1, r_mag: 1, r_isha: 1, a_sabah: 1, a_masaa: 1, a_nawm: 1, witr: 1, qiyam: 2, wird: 4, r_asr: 1, duha: 1, a_salah: 1, a_istiqaz: 1, istighfar: 100, salawat: 100, kalima: 1, birr: 1, dua: 1 };
  for (let i = 1; i <= 16; i++) { const d = new Date(t0 - i * 864e5).toISOString().slice(0, 10), v = { ...full }; if (i > 6) { delete v.a_masaa; delete v.r_isha; v.asr = 1; if (i % 2) delete v.a_sabah; } if (i === 3) { delete v.a_masaa; v.asr = 1; } db['days/' + d] = { d, v, tb: { sub: 100, istg: 70 }, note: '', _t: 1 }; }
  db['days/' + T] = { d: T, v: o.v, tb: { sub: 100 }, note: '', _t: 1 };
  const L = { onb1: '1', wnSeen: '9999', rm1: '1', qpage: '531', dySeen: T, libQuotes: JSON.stringify(o.quotes || []), libRT: JSON.stringify({ b: {}, d: { [T]: 1500, [new Date(t0 - 2 * 864e5).toISOString().slice(0, 10)]: 2400 } }),
    ui: JSON.stringify({ hideTabs: o.addr === 'f' ? ['subs'] : ['nisa', 'subs'], theme: 'awbah', look: o.look || 'awbah', mode: 'light', font: 'Amiri', zf: 'Amiri', zv: 'list', sc: 100, num: 'ar', zs: 22, qs: 28, qt: 18, brand1: 1, font3: 1, nisa1: 1, addr: o.addr || 'm', dyw: 'time', dy: 0, dm: 0, ssn: 0, nn: 1, scSys: 1 }),
    prayer: JSON.stringify({ city: 'المدينة المنورة', cc: 'SA', lat: 24.4686, lng: 39.6142, asked: 1, pre: true, before: 10, adhan: true, voice: 'qatami', fvoice: 'fajr-makkah', list: { fajr: 1, dhuhr: 1, asr: 1, maghrib: 1, isha: 1 }, iq: { fajr: 20, dhuhr: 15, asr: 15, maghrib: 10, isha: 15 }, ong: true, ong2: 1, rm1: 1, imsak: 10 }),
    'daftari-db': JSON.stringify(db) };
  for (const k in L) localStorage.setItem(k, L[k]);
};
// الاقتباسات منقولة بالحرف من docs/books/nawawi.json (مش مكتوبة هنا)
const NW = JSON.parse(fs.readFileSync(path.join(RT, 'docs/books/nawawi.json'), 'utf8'));
const quote = (ch, a, b, hl, note) => { const t = NW.chapters[ch - 1].items[0].t, i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('الاقتباس مش موجود في الكتاب: ' + a); return { id: 'q' + ch, text: t.slice(i, j + b.length).trim(), book: NW.title, bookId: 'nawawi', page: ch, it: 0, kind: 'حديث', tag: '', note: note || '', fav: ch === 1, hl, t: Date.parse(NOW) - ch * 36e5 }; };
const go = v => async p => { await p.evaluate(v => { location.hash = '#' + v; }, v); await p.waitForTimeout(900); };
const VA = { fajr: 2, dhuhr: 2, asr: 2, r_fajr: 1, r_dhb: 1, r_dha: 1, a_istiqaz: 1, a_sabah: 1, duha: 1, a_salah: 1, r_asr: 1 };
const FRI = '2026-12-18T';
// الترتيب: اللي بيميّز أوبة الأول، والأساسيات اللي موجودة في تطبيقات كتير في صورة واحدة في الآخر (طلب إسلام ٢١ ديسمبر)
const SHOTS = [
  { id: '1-muhasaba', t: 'حاسِب نفسك كل يوم', s: 'صلاتك وسننك وأذكارك أمامك بنظرة', do: go('today') },
  { id: '2-nisa', t: 'ركن المرأة', s: 'أحاديث صحيحة، وأيام العذر، وقضاء رمضان', o: { addr: 'f', look: 'rose' }, do: go('nisa') },
  { id: '3-wird', t: 'وِرد مشترك مع أحبابك', s: 'ادعُهم برمز، ولا يظهر اسم أحد', do: async p => { await go('today')(p); await p.evaluate(() => { const b = document.createElement('button'); b.dataset.gropen = 'new'; document.body.append(b); b.click(); b.remove(); }); } },
  { id: '4-hasad', t: 'حصاد أسبوعك', s: 'كل جمعة ترى ما أنجزت وتبدأ من جديد', o: { now: FRI + '20:30:00+03:00', v: { ...VA, maghrib: 2, isha: 2, a_masaa: 1, witr: 1, wird: 4 } }, do: async p => { await go('today')(p); await p.click('#hvCard [data-hvopen]'); await p.waitForTimeout(400); } },
  // الشاشة الحقيقية وهي بتسمع: الكلمات بتوصل من HEAR (زي ما الهاتف بيبعتها)، والوقوف عند الكلمة المنسية حكم التطبيق نفسه
  { id: '5-sammini', t: 'سمّعني حفظك', s: 'ينبّهك الهاتف عند الكلمة التي تنساها', do: async p => {
    await p.evaluate(() => __ev("(UI.hear=1,HF.plan={s:112,a:1,b:4,per:4,done:0},HF.last='',HF.seg=[],HF.wrong={},HF.days=0,1)")); await go('hifz')(p);
    await p.waitForFunction(() => document.querySelector('#hfDay [data-tsm="say"]') && __ev('!!(HR.i&&HR.i.has)')); await p.click('#hfDay [data-tsm="say"]'); await p.waitForFunction(() => __ev('HR.on') === 2, null, { timeout: 15000 });
    await p.evaluate(() => { const V = __ev('HR.V'), ids = []; let t = 0; const send = () => window.__hear({ ids: ids.slice(), t0: 0, t1: t, top: .3 }); for (const w of ['قل', 'هو', 'الله', 'احد', 'الله', 'الصمد', 'لم', 'يلد', 'يولد', 'ولم', 'يكن']) { let i = V.indexOf('▁' + w); if (i < 0) i = V.push('▁' + w) - 1; ids.push([i, t + 80, t + 400, .99]); t += 500; send(); } for (let k = 0; k < 2; k++) { t += 500; send(); } });
    if (!await p.evaluate(() => __ev('!!(HR.T&&HR.T.err)'))) throw new Error('سمّعني ما وقفش عند الكلمة'); } },
  { id: '6-quotes', t: 'اقرأ كتبك واقتبس منها', s: 'ملفات PDF وكتب السنة، واقتباساتك في مكان واحد', o: { quotes: [quote(1, 'إنَّمَا الْأَعْمَالُ', 'مَا نَوَى', 'y'), quote(13, 'لَا يُؤْمِنُ', 'لِنَفْسِهِ', 'g'), quote(18, 'اتَّقِ اللَّهَ', 'حَسَنٍ', 'b')] }, do: async p => { await go('library')(p); await p.click('[data-lbm="notes"]'); await p.waitForTimeout(500); await p.evaluate(() => { const b = [...document.querySelectorAll('#ntMode button')].find(x => /اقتباساتي/.test(x.textContent)); b && b.click(); }); } },
  { id: '7-repeat', t: 'استمع وردّد', s: 'يُسمعك الذكر، ثم ينتظرك لتردّده، ويعدّ لك', do: async p => { await go('adhkar')(p); await p.click('[data-alr]'); await p.waitForTimeout(1200); await p.evaluate(() => scrollBy(0, -175)); await p.waitForFunction(() => { const t = document.querySelector('#toast'); return !t || t.hidden; }, null, { timeout: 15000 }); /* الإشعار الصغير ما يغطّيش الآية */ } },
  { id: '8-basics', t: 'والأساسيات كلها معك', s: 'المصحف والتفسير، والأذان، والقبلة، والسبحة', do: go('quran'), pair: go('alarms') },
];
const font = u => ['400', '700'].map(w => `@font-face{font-family:Am;font-weight:${w};src:url(${u}fonts/amiri-arabic-${w}-normal.woff2)}`).join('');
const leafSvg = (c, st) => `<svg viewBox="VB" style="position:absolute;${st}"><path fill="${c}" fill-rule="evenodd" d="${leaf}"/></svg>`;

(async () => {
  await new Promise(r => sv.listen(0, r)); const base = `http://127.0.0.1:${sv.address().port}/`, b = await chromium.launch();
  fs.mkdirSync(OUT, { recursive: true }); if (!process.argv[2]) for (const f of fs.readdirSync(OUT)) if (/^\d-.*\.jpg$/.test(f)) fs.unlinkSync(path.join(OUT, f)); const raw = {};
  const only = process.argv[2];
  await Promise.all(SHOTS.filter(s => !only || s.id.startsWith(only) || false).flatMap(s => s.pair ? [s, { ...s, id: s.id + '#2', do: s.pair }] : [s]).map(async s => {
    const o = { now: NOW, v: VA, ...s.o };
    const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2.5, locale: 'ar', timezoneId: 'Asia/Riyadh' });
    // فهرس «مكتبة أوبة» بييجي من GitHub Pages؛ هنا من docs/ نفسها
    await c.route('**/books/index.json*', r => r.fulfill({ path: path.join(RT, 'docs/books/index.json'), headers: { 'access-control-allow-origin': '*' } }));
    await c.addInitScript(STUB); await c.addInitScript(SEED, o);
    const p = await c.newPage(); p.on('pageerror', e => console.log(s.id, 'خطأ:', e.message));
    await p.clock.setFixedTime(new Date(o.now)); await p.goto(base + 'index.html'); await p.waitForTimeout(3500);
    await s.do(p); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
    const dlg = await p.evaluate(() => [...document.querySelectorAll('[role=dialog],.ov')].filter(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed' && !e.hidden && getComputedStyle(e).display !== 'none').map(e => e.id));
    if (dlg.length) console.log(s.id, 'نوافذ مفتوحة:', dlg.join());
    raw[s.id] = 'data:image/png;base64,' + (await p.screenshot()).toString('base64'); await c.close();
  }));
  const pg = await b.newPage(); await pg.goto(base + 'img/wordmark.svg');
  const box = async d => pg.evaluate(d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); s.appendChild(e); document.documentElement.appendChild(s); const g = e.getBBox(); s.remove(); return [g.x, g.y, g.width, g.height].join(' '); }, d);
  const LB = await box(leaf), WB = await box(word); await pg.close();
  const shoot = async (html, w, h, f) => { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(base + 'data/none.txt').catch(() => {}); await p.setContent(`<html><style>${font(base)}*{box-sizing:border-box;margin:0}body{width:${w}px;height:${h}px;overflow:hidden;position:relative;background:${G};color:${CR};font-family:Am}main{position:absolute;inset:0;overflow:hidden}</style><main>${html.replaceAll('"VB"', `"${LB}"`)}</main></html>`); await p.evaluate(() => Promise.all([document.fonts.load('700 40px Am', 'أ'), document.fonts.load('400 40px Am', 'أ'), ...[...document.images].map(i => i.decode())])); await p.screenshot({ path: path.join(OUT, f), type: 'jpeg', quality: 95 }); await p.close(); };
  const sw = 780;
  const shot = (id, w, x, y) => `<img src="${raw[id]}" style="position:absolute;top:${y}px;left:${x}px;width:${w}px;height:${w * H / W}px;border-radius:${w * .056}px;box-shadow:0 0 0 5px rgba(212,175,55,.55),0 26px 70px rgba(0,0,0,.45)">`;
  for (const s of SHOTS) if (raw[s.id]) await shoot(`${leafSvg('rgba(212,175,55,.09)', 'width:760px;left:-190px;top:-60px')}
    <div style="position:absolute;top:26px;left:0;right:0;text-align:center" dir="rtl"><div style="font-size:92px;font-weight:700;line-height:1.35;color:${AU}">${s.t}</div><div style="font-size:46px;line-height:1.5;margin-top:16px">${s.s}</div></div>
    ${s.pair ? shot(s.id + '#2', 510, 20, 780) + shot(s.id, 510, 550, 300) : shot(s.id, sw, (1080 - sw) / 2, 300)}`, 1080, 1920, s.id + '.jpg');
  // البانر: الشعار والاسم في النص (جوجل بتقصّ الأطراف في أماكن)
  await shoot(`${leafSvg('rgba(212,175,55,.10)', 'width:430px;left:-120px;top:40px')}${leafSvg('rgba(212,175,55,.10)', 'width:430px;right:-120px;top:40px;transform:scaleX(-1)')}
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px"><svg viewBox="${WB}" style="height:270px"><path fill="${AU}" fill-rule="evenodd" d="${word}"/></svg><div style="font-size:58px;font-weight:700;line-height:1.3">رفيق المسلم</div></div>`, 1024, 500, 'feature-1024x500.jpg');
  await b.close(); sv.close(); console.log('اتكتبت في assets/play/:', fs.readdirSync(OUT).join('  '));
})();
