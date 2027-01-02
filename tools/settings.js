/* (٢٣ ديسمبر ٢٠٢٦) كل إعداد بيتغيّر لكل اختياراته من نافذته نفسها، ولازم يفرق في حاجة: شاشة، أو الشريط و«المزيد»، أو اللي بيتبعت للهاتف.
   السبب: «الأقسام الظاهرة» كانت بتقول «يختفي من القائمة» و«الحفظ» فاضل في «المزيد» (من ١٦٨)، ومحدش لاحظ لأن سطر الإعداد نفسه بيتغيّر.
   الطريقة: صورة نصية لكل الشاشات (HTML + الألوان والمقاسات العامة + natPrayerData) قبل الاختيار وبعده وبعد إرجاعه، والساعة واقفة.
     - ما فرقش في حاجة  ← لازم يكون في KNOWN ومكتوب متجرّب فين
     - ما رجعش زي ما كان بعد إرجاعه ← خطأ
     node tools/settings.js            الكل (حوالي دقيقة ونص)      ONLY=اسم الإعداد      LOG=1 كل اختيار وإيه اللي فرق */
process.env.TMAX = process.env.TMAX || '400';
const H = require('./upgrade/h.js'), { PHONE, SEED, extras } = require('./looks.js'), ONLY = process.env.ONLY || '', LOG = !!process.env.LOG;
/* أثرها وقت الاستعمال مش على شاشة واقفة: [الإعداد أو الإعداد:الاختيار] = متجرّب فين */
const KNOWN = { azon: 'use/settings-effects', mvA: 'use/road-mode', mvF: 'use/road-mode', cheer: 'use/settings-effects', wf: 'use/settings-effects', hv: 'use/settings-effects', sbvol: 'use/settings-effects', fx: 'use/settings-effects', ssn: 'use/settings-effects',
  'num:sys': 'use/settings-effects (لغة الهاتف هنا عربي فما بتفرقش)', 'method:egypt': 'هي نفسها التلقائي في القاهرة' };
/* حاجات بتفضل بعد الرجوع ومالهاش أثر: التنبيه وقت الإقامة متوقف، فنوع صوته اللي اتبعت مالوش أثر (PrayerCore بيبص على iqn الأول) */
const STAY = { iqn: s => s.replace(/"iqs":(true|false)/, '"iqs":'),
  /* مكان الشمس بيتقري من شكل «السماء» بس */
  look: s => s.replace(/--s[xh]: [\d.]+;/g, '') };
const VIEWS = ['today', 'adhkar', 'quran', 'listen', 'sebha', 'alarms', 'qibla', 'tadhkirat', 'hifz', 'ramadan', 'shukr', 'subs', 'library', 'nisa', 'tasks'];
const PAGE = () => {
  const T = Date.now(), D = Date; window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(T) } static now() { return T } };
  /* سؤال الحفظ عشوائي */
  const N = s => s.replace(/ (value|aria-valuenow|data-v)="[^"]*"| (class|style)=""| data-ap="1"| aria-pressed="[a-z]*"/g, '').replace(/<div id="hfQ"[\s\S]*$/, ''), wait = n => new Promise(r => setTimeout(r, n));
  window.__snap = async views => {
    const R = document.documentElement, o = {}, back = location.hash;
    o.root = [...R.attributes].filter(a => a.value).map(a => a.name + '=' + (a.name === 'style' ? a.value.split(';').map(x => x.trim()).filter(Boolean).sort().join(';') : a.value)).sort().join(' ') + '|' + document.body.className + '|' + document.body.getAttribute('style');
    window.__ev('renderBnav()'); o.nav = (document.querySelector('#bnav').innerHTML + document.querySelector('#moreG').innerHTML).replace(/ class="[^"]*"/g, '').replace(/ aria-current="page"/g, '');
    o.nat = JSON.stringify(window.__ev('natPrayerData()'));
    for (const v of views) { location.hash = '#' + v; await wait(30); if (window.__ev('S.view') !== v) { o[v] = '(مش بتتفتح)'; continue } const e = document.querySelector('#v-' + v); window.__ev('ariaSel()'); /* بتتحط مع أول رسمة، والجهاز المشغول بيتأخر فيها */ o[v] = N(e.innerHTML) + '|' + [...e.querySelectorAll('input,select,textarea')].map(i => i.type === 'checkbox' ? i.checked : i.value).join('¦') }
    /* نافذة المشاركة بتتبع إعداداتها هي والخط */
    window.__ev(`shOpen({kind:'dhikr',body:'سبحان الله',ref:'',title:'ذكر',sub:'فضل'})`); await wait(60); o.share = N(document.querySelector('#shOv,.shov').innerHTML); window.__ev('shClose()');
    location.hash = back || '#settings'; await wait(30); return o };
};
const near = (a, c) => { let i = 0; while (i < a.length && a[i] === c[i]) i++; const f = s => s.slice(Math.max(0, i - 60), i + 80).replace(/\s+/g, ' '); return `…${f(a)}… ← …${f(c)}…` };
(async () => {
  const t0 = Date.now(), b = await H.chromium.launch(), quiet = [], bad = [], seen = [], wob = {}, Q = [['f', 0, 1], ...[...Array(12)].map((_, i) => ['m', i, 12])];
  const one = async () => { for (let job; (job = Q.shift());) { const [addr, part, of] = job;
    const sv = await H.serve(process.env.WWW || H.NEW, 0, extras()), ls = { ...H.base, ui: { ...H.base.ui, addr, nm: 'أحمد', dy: 0, dyw: 'off', theme: 'awbah', mode: 'auto', nisa1: 1, brand1: 1, font3: 1, hideTabs: addr === 'f' ? [] : ['nisa'] }, dySeen: '2099-01-01', geoLater: '9999999999999', pt: { lat: 30.044, lng: 31.236, city: 'القاهرة', cc: 'EG', asked: 1, gps: 0 } };
    const { p, errs, ctx } = await H.open(b, sv.url, { w: 390, h: 800, init: PHONE, ls }), V = VIEWS.filter(v => addr === 'f' || !['nisa', 'tasks'].includes(v)), snap = () => p.evaluate(v => __snap(v), V);
    await H.sleep(700); await p.ev(SEED); await H.sleep(700); await p.evaluate(PAGE); await p.evaluate(() => { location.hash = '#settings' }); await H.sleep(150); await snap(); await H.sleep(400);   /* أول لفة بتحمّل المصحف والآيات */
    const ids = await p.ev(`Object.keys(SRD)`), mine = addr === 'f' ? ids.filter(i => i === 'tabs' || i === 'addr') : ids.filter((_, i) => i % of === part);
    let A = await snap(); const A2 = await snap(), stable = Object.keys(A).filter(k => A[k] === A2[k]); for (const k in A) if (A[k] !== A2[k]) wob[k] = near(A[k], A2[k]);
    for (const id of mine) { if (ONLY && id !== ONLY) continue;
      const inf = await p.ev(`(()=>{const d=SRD['${id}'];if(!d||d.hide&&d.hide())return null;const v=d.get();return{t:d.t,multi:!!d.multi,tabs:!!d.tabs,form:!!d.form,okey:d.okey||'',v:JSON.parse(JSON.stringify(v===undefined?null:v)),o:(d.opts?d.opts(v):[]).map(o=>[String(o.v),o.l])}})()`).catch(e => ({ err: String(e).slice(0, 160) }));
      if (!inf) continue; if (inf.err) { bad.push(`${id}: ${inf.err}`); continue }
      const cur = inf.tabs ? inf.v.voice : inf.okey ? inf.v[inf.okey] : inf.v, opts = inf.multi ? inf.o : inf.o.filter(o => o[0] !== String(cur)), fix = STAY[id] || (s => s);
      const setTo = async v => { await p.ev(`ssOpen('${id}')`); await H.sleep(20); const r = await p.evaluate(v => { const o = [...document.querySelectorAll('#ssOv [data-sso]')].find(e => e.dataset.sso === v); if (!o) return 'مفيش اختيار'; o.click(); document.querySelector('#ssOk').click(); const op = !document.querySelector('#ssOv').hidden; if (op) window.__ev('ssClose()'); return op ? 'النافذة ما اتحفظتش' : '' }, String(v)); await H.sleep(240); return r };
      /* نافذة من غير اختيارات (خانات بس): بتتجرّب في tools/fields.js وtools/use */
      if (!opts.length) { seen.push([addr, id, inf.t, inf.form ? 'خانات بس' : 'اختيار واحد']); continue }
      for (const [v, l] of opts) { const e0 = errs.length, r = await setTo(v);
        if (r) { quiet.push([id, v, inf.t, l, r + ': ' + await p.evaluate(() => { const t = document.querySelector('#toast,.toast'); return t ? t.textContent : '' })]); continue }
        const B = await snap(), d = stable.filter(k => A[k] !== B[k]); if (LOG) console.log(`${addr} ${id} «${inf.t}» ← «${l}»: ${d.join('، ') || 'ولا حاجة'}`); if (!d.length) quiet.push([id, v, inf.t, l, 'ما فرقش في حاجة']);
        const back = await setTo(inf.multi ? v : cur), C = await snap(), nd = stable.filter(k => fix(A[k]) !== fix(C[k]));
        if (errs.length > e0) bad.push(`${id} «${inf.t}» ← «${l}»: ${errs.slice(e0).join(' ').slice(0, 200)}`);
        if (back || nd.length) bad.push(`${id} «${inf.t}» ← «${l}» ورجع: ${back || nd.join('، ') + ' مش زي الأول: ' + near(A[nd[0]], C[nd[0]])}`);
        A = C }
      seen.push([addr, id, inf.t, opts.length + ' اختيار']) }
    await ctx.close(); sv.close() } };
  await Promise.all([1, 2, 3, 4].map(one)); await b.close();
  const q2 = quiet.filter(q => !KNOWN[q[0]] && !KNOWN[q[0] + ':' + q[1]]);
  if (LOG) { for (const s of seen) console.log('· ' + s.join(' | ')); for (const k in wob) console.log(`~ ${k} بتتغيّر لوحدها (مش بتتقارن): ${wob[k]}`) }
  for (const q of q2) console.log('✗ ' + q.join(' | ')); for (const x of bad) console.log('✗ ' + x);
  console.log(`== ${seen.length} إعداد · ${q2.length} اختيار من غير أثر ولا مكتوب متجرّب فين · ${bad.length} ما رجعش زي الأول أو خطأ · ${Math.round((Date.now() - t0) / 1000)} ث`); process.exitCode = q2.length || bad.length ? 1 : 0;
})();
