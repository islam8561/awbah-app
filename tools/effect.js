/* (٢٣ ديسمبر ٢٠٢٦) كل زرار بيتضغط مرة، ولازم الضغطة يبان أثرها على الشاشة نفسها (نفس قايمة شاشات tools/looks.js).
   السبب: زرار «تنزيل» في «مكتبة أوبة» من نص القايمة كان بيكتب التقدّم والخطأ فوق بره الشاشة، فالمستخدم شايف زرار ما بيعملش حاجة، والكود سليم فمفيش تجربة مسكته.
   الطريقة: صورة للشاشة قبل الضغطة وبعدها. لو هي هي = «مفيش أثر باين»، ومعاها لو حصل حاجة من غير ما تبان (نداء للهاتف، صوت، نسخ).
   بعد كل ضغطة الصفحة بترجع لنفس الحالة (localStorage زي ما كان، وأكواد فتح الشاشة تاني).
     node tools/effect.js              الكل (حوالي ١١ دقيقة، هنا بس مش على GitHub)
     MODE=fail node tools/effect.js    الهاتف بيرفض كل حاجة والنت مقطوع: لازم رسالة، مش سكوت
     ONLY=اسم شاشة   PART=1..4   KEY=جزء من اسم الزرار   LOG=1 كل ضغطة   SHOTS=فولدر   WWW=فولدر (نسخة قديمة)
     ADDR=f                           بصيغة المؤنث («ركن المرأة» و«قائمة المهام ♡» ما بيظهروش غير بيها)
     FROM=سجل تشغيلة LOG=1            الأزرار اللي نادت الهاتف أو النت أو الصوت فيها بس (بيخلّي MODE=fail حوالي ٣ لـ٤ دقايق) */
const H = require('./upgrade/h.js'), { SC, SEED, PHONE, extras } = require('./looks.js'), fs = require('fs'), path = require('path');
const ONLY = process.env.ONLY || '', KEY = process.env.KEY || '', LOG = !!process.env.LOG, SHOTS = process.env.SHOTS || '', FAIL = process.env.MODE === 'fail', W = +process.argv[2] || 390;
/* شاشات قايمة looks.js بتفتحها بحالة مرسومة مش حقيقية، فزرايرها بتتجرّب بالاستعمال الفعلي في مكان تاني */
const FAKE = { 'استمع وردّد': 'tools/use/adhkar-audio.js', 'المشغّل': 'tools/use/listen.js', 'اختبار الحفظ': 'tools/regress.js', 'التكرار الدائري: أثناء الحفظ': 'tools/use/circular.js', 'التكرار الدائري: اكتمل': 'tools/use/circular.js', 'نافذة التظليل': 'tools/use/pdf-select.js', 'أدوات PDF مفعّلة': 'tools/use/library.js' };
/* ساكت عن قصد أو في التجربة بس: [الزرار، السبب] */
const OK = [['#ptMuteB', 'الهاتف المزيّف ما بيردّش بوقت الإسكات؛ متجرّب في tools/regress.js']];
/* نداء بيفتح شاشة من الهاتف نفسه = أثر باين */
const OUT = /^(AwbahNative\.(appSettings|batterySettings|dateSettings|exactSettings|fsiSettings|notifSettings|openLink|openUpdate|pickAdhan|pickPdf|testAdhan|testAzkar|widgetPin|say)|Share\.share|Browser\.open)$/;
/* نداءات بتحصل لوحدها كل شويا، مش من الضغطة */
const NOISE = /^((Haptics|App|StatusBar|Keyboard|SplashScreen)\.|AwbahNative\.(takeGo|tbTake|keepOn|silent|batteryState|adhanSched|clockInfo|widgetInfo|adhanState|adhanLog|azkLog|fsiState|appInfo|sync|fontScale|bars|full|dim|pdfUsed|mediaStop|adhanRelease)$)/;
const FROM = process.env.FROM ? new Set(fs.readFileSync(process.env.FROM, 'utf8').split('\n').map(l => /^[✓✗] (.*) ← (.*?) «.*» (.*)$/.exec(l)).filter(m => m && m[3].split('، ').some(c => c && !NOISE.test(c))).map(m => m[2])) : null;
const IN = `(()=>{const E=window.__eff={n:[]};const add=t=>E.n.push(t);
 const pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){add('صوت');return ${FAIL ? "Promise.reject(Object.assign(new Error('x'),{name:'NotSupportedError'}))" : 'Promise.resolve()'}};
 window.open=(u)=>{add('لينك '+String(u).slice(0,40));return null};const w=t=>{add('نسخ');return ${FAIL ? "Promise.reject(Error('x'))" : 'Promise.resolve()'}};try{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:w}})}catch(e){}
 window.confirm=()=>{add('سؤال');return false};window.alert=()=>{add('رسالة هاتف')};window.prompt=()=>{add('سؤال');return null};
 document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a&&!/^#/.test(a.getAttribute('href'))){e.preventDefault();add('لينك')}const f=e.target;if(f.type==='file'){e.preventDefault();add('اختيار ملف')}},true)})();`;
const PAGE = () => {
  const vis = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const pops = () => [...document.querySelectorAll('.alov,.prsheet,.shov,.lqsh,.qsheet,.libov,.azov,.tkov,.sebha,.qbov,.libreader,#bookReader')].filter(e => !e.hidden && e.getClientRects().length && getComputedStyle(e).display !== 'none');
  const key = e => { if (e.id) return '#' + e.id; const d = [...e.attributes].filter(a => a.name.startsWith('data-') && !/^data-(gm|gf|pm|pf|o)$/.test(a.name)); if (d.length) return d.map(a => { const v = a.value, sib = document.querySelectorAll('[' + a.name + ']').length; return '[' + a.name + (/^[a-z_]{1,9}$/i.test(v) && sib < 14 ? '=' + v : '') + ']' }).join(''); const p = e.closest('[id]'); return (p ? '#' + p.id + ' ' : '') + e.tagName.toLowerCase() + [...e.classList].filter(c => !/^(on|sel)$/.test(c)).map(c => '.' + c).join('') + '«' + (e.textContent || '').trim().slice(0, 14) + '»' };
  window.__btns = () => { const P = pops(), out = [], seen = new Set(); window.__bl = []; for (const e of document.querySelectorAll('button,summary,[role=button],[role=switch],[role=tab],a[href^="#"],input[type=checkbox],input[type=radio]')) { if (e.disabled || !vis(e) || P.length && !P.some(p => p.contains(e))) continue; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue; const k = key(e); if (seen.has(k)) continue; seen.add(k); __bl.push(e); out.push({ k, t: (e.getAttribute('aria-label') || e.textContent || (e.labels && e.labels[0] || {}).textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30), on: e.classList.contains('on') || e.classList.contains('sel') || ['aria-selected', 'aria-current', 'aria-checked', 'aria-pressed'].some(a => /true|page/.test(e.getAttribute(a) || '')) || e.checked === true }) } return out };
  window.__at = i => { const e = __bl[i]; if (!e || !e.isConnected) return null; e.scrollIntoView({ block: 'center', inline: 'center' }); const r = e.getClientRects()[0]; if (!r) return null; let x = r.left + r.width / 2, y = r.top + r.height / 2; const t = document.elementFromPoint(x, y); if (!(t && (t === e || e.contains(t) || t.closest('label') && e.closest('label') === t.closest('label')))) return { cover: t ? key(t) : '؟' }; return { x, y } };
  document.head.insertAdjacentHTML('beforeend', '<style>*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}html{scroll-behavior:auto!important}</style>');
};
const MEM = `(()=>{try{GR.me=[{id:'ABCDE12345',t:'سورة البقرة',k:'count',n:100,d:0,c:0,at:Date.now(),my:3,sum:40,m:2}]}catch(e){}return 1})()`;
(async () => {
  const t0 = Date.now(), b = await H.chromium.launch(), done = new Map(), bad = [], again = [], skip = []; let pressed = 0;
  /* الشاشات متقسّمة مجموعات: كل مجموعة بتبدأ بفتح قسم، واللي بعده بيبني عليه */
  const PT = process.env.PART ? [+process.env.PART] : [1, 2, 3, 4], groups = []; for (const part of PT) { let g = null; for (const r of SC.filter(r => r[0] === part)) { if (!g || /^\(location\.hash='#\w+',1\)$/.test(r[2])) groups.push(g = []); g.push(r) } }
  const Q = groups.filter(g => !ONLY || g.some(r => r[1].includes(ONLY))).sort((a, b) => b.length - a.length);
  const one = async no => {
    const sv = await H.serve(process.env.WWW || H.NEW, 0, extras()), ls = { ...H.base, ui: { addr: process.env.ADDR || 'm', nm: 'أحمد', dy: 0, dyw: 'off', theme: 'awbah', nisa1: 1, brand1: 1, font3: 1 }, dySeen: '2099-01-01', geoLater: '9999999999999' };
    const { p, errs, ctx } = await H.open(b, sv.url, { w: W, h: 800, init: PHONE + ';' + IN, ls }); let snap = null, fails = false; ctx.on('page', q => q !== p && q.close().catch(() => {}));
    await H.sleep(1200); await p.ev(SEED); await H.sleep(1800); snap = await p.evaluate(() => JSON.stringify(localStorage)); await p.addInitScript(s => { if (window.__snap0) return; window.__snap0 = 1; const o = JSON.parse(s); localStorage.clear(); for (const k in o) localStorage.setItem(k, o[k]) }, snap);
    const run = async code => p.ev(`(()=>{try{${/^\(|^[a-zA-Z$]/.test(code) ? 'return ' + code.replace(/;1$/, '') : code}}catch(e){return 'ERR '+e.message}})()`);
    const failOn = v => p.evaluate(v => { window.__rej = v }, v);
    const quiet = max => p.evaluate(max => new Promise(r => { let t = setTimeout(end, 130); const m = new MutationObserver(() => { clearTimeout(t); t = setTimeout(end, 130) }), z = setTimeout(end, max); function end() { m.disconnect(); clearTimeout(t); clearTimeout(z); r() } m.observe(document, { subtree: true, childList: true, attributes: true, characterData: true }) }), max);
    const open = async chain => { await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.__ev); await p.evaluate(PAGE); await quiet(400); await p.ev(MEM); let r = 1; for (const [code, w] of chain) { r = await run(code); await quiet(Math.min(w || 250, 900)) } return !(r === false || r === 0 || typeof r === 'string' && r.startsWith('ERR')) };
    if (FAIL) { await p.addInitScript(() => { const C = window.Capacitor, P0 = C.Plugins; C.Plugins = new Proxy(P0, { get: (t, n) => { const o = t[n]; if (!o || typeof n !== 'string') return o; return new Proxy(o, { get: (_, k) => { const f = o[k]; if (typeof f !== 'function' || k === 'addListener') return f; return a => { if (window.__rej && !/^(App|StatusBar|Haptics|Keyboard|SplashScreen)$/.test(n)) { window.__calls.push([n + '.' + k, a, 'رفض']); return Promise.reject(Error('x')) } return f(a) } } }) } }) }) }
    for (let rows; (rows = Q.shift());) { let chain = []; for (const [, name, code, w, cl] of rows) { if (name === 'كتاب أوبة') continue; const fake = Object.keys(FAKE).some(k => name.startsWith(k));
      chain.push([code, w]); const here = chain.slice(); if (cl) chain.push([cl, 60]);
      if (ONLY ? !name.includes(ONLY) : fake) continue;
      if (!(await open(here))) { skip.push(name); continue }
      let L = await p.evaluate(() => __btns()), clean = true;
      for (let i = 0; i < L.length; i++) {
        const q = L[i], id = q.k + (q.on ? ' (مختار)' : ''); if (KEY ? !q.k.includes(KEY) && !q.t.includes(KEY) : done.has(id) || (FROM && !FROM.has(id))) continue; done.set(id, name); if (OK.some(o => q.k.startsWith(o[0]))) continue;
        if (!clean) { await open(here); const L2 = await p.evaluate(() => __btns()); const j = L2.findIndex(z => z.k === q.k); if (j < 0) { skip.push(name + ' ← ' + q.k); clean = false; continue } await p.evaluate(j => { __bl[0] = __bl[j] }, j) } else await p.evaluate(i => { __bl[0] = __bl[i] }, i);
        const at = await p.evaluate(() => __at(0)); if (!at || at.cover) { if (at && at.cover) skip.push(`${name} ← ${q.k} تحت ${at.cover}`); clean = false; continue }
        await p.mouse.move(1, 1); await H.sleep(60); const A = await p.screenshot(); await p.evaluate(() => { __eff.n.length = 0; window.__calls.length = 0 }); if (FAIL) { await failOn(true); await ctx.setOffline(true) } const e0 = errs.length;
        await p.mouse.click(at.x, at.y); await p.mouse.move(1, 1); pressed++; await H.sleep(350); let B = await p.screenshot().catch(() => null), same = B && A.equals(B); if (same) { await H.sleep(1300); B = await p.screenshot().catch(() => null); same = B && A.equals(B) }
        const [N, C] = await p.evaluate(() => [[...new Set(__eff.n)], [...new Set(window.__calls.map(c => c[0]))]]).catch(() => [[], []]); if (FAIL) { await failOn(false).catch(() => {}); await ctx.setOffline(false) }
        const er = errs.slice(e0).filter(e => !(FAIL && /^PE x\b|sessionStorage|'localStorage' property from 'Window'/.test(e))); if (er.length) bad.push(`خطأ كود: ${name} ← ${q.k} «${q.t}»: ${er[0].slice(0, 200)}`);
        const ext = N.filter(n => n !== 'صوت' && n !== 'نسخ'), nat = C.filter(c => !NOISE.test(c)), out = !FAIL && nat.some(c => OUT.test(c));
        if (LOG) console.log((same ? '✗ ' : '✓ ') + name + ' ← ' + id + ' «' + q.t + '» ' + [...N, ...nat].join('، '));
        if (same && !ext.length && !out) { const x = `${name} ← ${id} «${q.t}»${N.length || nat.length ? ' — من غير ما يبان: ' + [...N, ...nat].join('، ') : ''}`; (q.on ? again : bad).push(x); if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(path.join(SHOTS, `${no}-${bad.length}.png`), B) } }
        clean = !!same && !N.length && !nat.length }
    } }
    await ctx.close(); sv.close() };
  await Promise.all(Array.from({ length: Math.min(+process.env.PAR || 8, Q.length) }, (_, i) => one(i + 1))); await b.close();
  if (skip.length) console.log('ما اتجرّبش (' + skip.length + '):\n' + skip.map(s => '  · ' + s).join('\n')); if (again.length) console.log('مختار بالفعل واتضغط تاني (طبيعي غالبًا، ' + again.length + '):\n' + again.map(s => '  · ' + s).join('\n'));
  for (const x of bad) console.log('✗ ' + x); console.log(`== ${pressed} ضغطة · ${bad.length} من غير أثر باين · ${Math.round((Date.now() - t0) / 1000)} ث`); process.exit(bad.length ? 1 : 0)
})();
