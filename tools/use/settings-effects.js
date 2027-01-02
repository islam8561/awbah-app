/* إعدادات أثرها وقت الاستعمال: الوميض والاهتزاز والطقّة، والعدّ بأزرار الصوت، والتشجيع، والورد أولًا، والحصاد، والزينة، والأرقام حسب الهاتف.
   كل واحد: شغال = بيحصل، ومتوقف = ما بيحصلش، والتغيير من نافذة الإعداد نفسها. (باقي الإعدادات في tools/settings.js) */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
const SND = `;(()=>{window.__osc=0;const c=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){window.__osc++;return c.call(this)}})()`;
const at = d => `;(()=>{const D=Date;window.__o=new D('${d}T11:00:00+02:00').getTime()-D.now();window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+window.__o)}static now(){return D.now()+window.__o}}})()`;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(), all = [];
  const open = async (o = {}) => { const x = await H.open(b, sv.url, { ls: { ...H.base, ...(o.ls || {}), ui: { ...H.base.ui, ...(o.ui || {}) } }, w: 390, h: 800, init: o.init, ctx: o.ctx }); all.push(x); await sleep(400);
    const p = x.p, set = async (id, ...v) => { await p.evaluate(() => { location.hash = '#settings' }); await sleep(150); await p.ev(`ssOpen('${id}')`); for (const k of v) await p.evaluate(k => [...document.querySelectorAll('#ssOv [data-sso]')].find(e => e.dataset.sso === String(k)).click(), k); await p.click('#ssOk'); await sleep(150) };
    return { ...x, set, vis: s => p.evaluate(s => { const e = document.querySelector(s); return !!e && !!e.getClientRects().length }, s) } };
  const P = [];

  /* ١) عند الضغط على الذكر: كل واحد لوحده، والتلاتة مقفولين */
  P.push((async () => { const { p, set } = await open({ init: SND, ls: { azcat: 'sabah' } });
    const now = async () => { await p.evaluate(() => { location.hash = '#adhkar' }); await sleep(1150); const n0 = await p.ev('A.left&&A.left.length'); if (!n0) await p.ev('(aLoad(),renderAdhkar(),1)');
      await p.evaluate(() => { window.__calls.length = 0; window.__osc = 0; const e = document.querySelector('[data-z]:not(.done),[data-zs]:not(.done)'); e.click() }); await sleep(60);
      return p.evaluate(() => ({ f: !!document.querySelector('.tapfx'), v: window.__calls.filter(c => /^Haptics\./.test(c[0])).length, s: window.__osc })) };
    let r = await now(); ok(r.f && r.v && !r.s, 'الافتراضي: وميض واهتزاز من غير صوت', r);
    await set('fx', 'fxf'); r = await now(); ok(!r.f && r.v && !r.s, 'من غير وميض: الاهتزاز بس', r);
    await set('fx', 'fxv'); r = await now(); ok(!r.f && !r.v && !r.s, 'من غير وميض ولا اهتزاز: ولا حاجة', r);
    await set('fx', 'fxt'); r = await now(); ok(!r.f && !r.v && r.s > 0, 'الطقّة لوحدها بتطلع', r);
    await set('fx', 'fxt', 'fxf', 'fxv'); r = await now(); ok(r.f && r.v && !r.s, 'ورجعوا زي الأول', r) })());

  /* ٢) العدّ بأزرار الصوت */
  P.push((async () => { const { p, set, vis } = await open(); const go = async () => { await p.evaluate(() => { location.hash = '#sebha' }); await sleep(200); await p.evaluate(() => { window.__calls.length = 0 }); await p.click('#sbGo'); await sleep(200);
      const c0 = await p.ev('SB.count'), on = await p.evaluate(() => window.__calls.filter(c => c[0] === 'AwbahNative.volKeys').map(c => c[1].on)), h = await vis('#sebha .sbvh'); if (on.includes(true)) await p.evaluate(() => (window.__L.volkey || []).forEach(f => f({}))); await sleep(60); const c1 = await p.ev('SB.count'); await p.evaluate(() => { window.__calls.length = 0 }); await p.click('#sbClose'); await sleep(150);
      return { on: on.includes(true), h, d: c1 - c0, off: await p.evaluate(() => window.__calls.some(c => c[0] === 'AwbahNative.volKeys' && c[1].on === false)) } };
    let r = await go(); ok(r.on && r.h && r.d === 1 && r.off, 'شغال: الزرار بيعدّ، والسطر باين، والقفل بيرجّع الزرار للهاتف', r);
    await set('sbvol', 0); r = await go(); ok(!r.on && !r.h && r.d === 0, 'متوقف: التطبيق ما بياخدش أزرار الصوت، والسطر مش باين', r);
    await set('sbvol', 1); r = await go(); ok(r.on && r.h && r.d === 1, 'ورجع يعدّ', r) })());

  /* الأذكار والشاشة مضاءة (طلب إسلام ٢ يناير ٢٠٢٧): مقفول للكل، واللي يفعّله الشاشة تفضل مضاءة في الأذكار بس، واختيار المصحف لوحده */
  P.push((async () => { const { p, set, errs } = await open(); const at = async v => { await p.evaluate(v => { location.hash = '#' + v }, v); await sleep(1700); return p.evaluate(() => { const c = window.__calls.filter(c => c[0] === 'AwbahNative.keepOn').pop(); return !!(c && c[1].on) }) };
    const see = v => p.evaluate(v => { Object.defineProperty(document, 'visibilityState', { value: v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }, v);
    ok(!await at('adhkar') && await at('quran'), 'الشاشة: الأذكار كالمعتاد والمصحف مضاء (الافتراضي)'); await set('azon', 1); ok(await at('adhkar') && !await at('today') && !await at('alarms'), 'مفعّل: مضاءة في الأذكار، وكالمعتاد برّه');
    await at('adhkar'); await see('hidden'); ok(!await p.evaluate(() => window.__calls.filter(c => c[0] === 'AwbahNative.keepOn').pop()[1].on), 'والتطبيق في الخلفية: كالمعتاد'); await see('visible'); ok(await at('adhkar'), 'ورجع: مضاءة');
    await p.ev('(UI.kon=0,saveUI(),kpSync(),1)'); ok(await at('adhkar') && !await at('quran'), 'واختيار المصحف ما بيأثرش عليها'); await p.reload(); await sleep(700); ok(await at('adhkar'), 'وبعد قفل وفتح: محفوظة'); await set('azon', 0); ok(!await at('adhkar'), 'متوقف: رجعت كالمعتاد'); ok(!errs.length, 'من غير أخطاء', errs) })());

  /* ٣) رسائل التشجيع */
  P.push((async () => { const { p, set, vis } = await open(); const go = async k => { await p.ev(`(chLast=0,document.querySelector('#cheer').hidden=true,cheer('${k}','أذكار الصباح','done'),1)`); return vis('#cheer') };
    ok(await go('a1'), 'التشجيع شغال: الرسالة بتظهر'); await set('cheer', 0); ok(!await go('a2'), 'متوقف: ما بتظهرش'); await set('cheer', 1); ok(await go('a3'), 'ورجعت تظهر') })());

  /* ٤) وِرد اليوم أولًا */
  P.push((async () => { const { p, set, vis } = await open({ ui: { dy: 0 } }); await p.evaluate(() => { location.hash = '#quran' }); await sleep(500); await p.ev('khNew()'); await p.fill('#khN', 'ختمة'); await p.click('#khGo'); await sleep(200); await p.evaluate(() => { location.hash = '#today' }); await sleep(200);
    const go = async () => { await p.ev(`(localStorage.removeItem('wfAt'),wfClose(),wfAsk(),1)`); await sleep(2400); const v = await vis('#wfOv'); await p.ev('(wfClose(),1)'); return v };
    ok(await go(), 'الورد أولًا: النافذة بتظهر'); await set('wf', 0); await p.evaluate(() => { location.hash = '#today' }); await sleep(150); ok(!await go(), 'متوقف: ما بتظهرش'); await set('wf', 1); await p.evaluate(() => { location.hash = '#today' }); await sleep(150); ok(await go(), 'ورجعت تظهر') })());

  /* ٥) حصاد الأسبوع يوم الجمعة ٢٥ ديسمبر */
  P.push((async () => { const { p, set, vis } = await open({ init: at('2026-12-25') }); await p.ev(`(setV('fajr',2,'2026-12-23'),setV('dhuhr',2,'2026-12-23'),1)`); await sleep(400); const go = async () => { await p.evaluate(() => { location.hash = '#today' }); await sleep(250); return [await vis('#hvCard'), await p.evaluate(() => !!document.querySelector('#week [data-hvopen]'))] };
    let r = await go(); ok(r[0], 'الحصاد: الكارت باين يوم الجمعة', r); await set('hv', 0); let r2 = await go(); ok(!r2[0] && !r2[1], 'مخفي: لا الكارت ولا زراره', r2); await set('hv', 1); r2 = await go(); ok(r2[0] && r2[1] === r[1], 'ورجع', r2) })());

  /* ٦) زينة المواسم أول يوم في رمضان */
  P.push((async () => { const { p, set, vis } = await open({ init: at('2027-02-09') }); const go = async () => [await p.evaluate(() => document.documentElement.dataset.season || ''), await vis('#ssnCard .ssc')];
    let r = await go(); ok(r[0] === 'ram' && r[1], 'الزينة: بطاقة رمضان باينة', r); const sw = async k => { await p.evaluate(() => { location.hash = '#settings' }); await sleep(150); await p.evaluate(k => document.querySelector(`[data-ssw="${k}"]`).click(), k); await sleep(100); await p.evaluate(() => { location.hash = '#today' }); await sleep(250) };
    await sw('ssn'); r = await go(); ok(!r[0] && !r[1], 'متوقفة: اختفت', r); await sw('ssn'); r = await go(); ok(r[0] === 'ram' && r[1], 'ورجعت', r);
    /* بنود رمضان: بتتسجّل، وبتفضل بعد قفل التطبيق وفتحه */
    await p.click('#ssnIts [data-ssi="fast"]'); await p.click('#ssnIts [data-qit]'); await sleep(500); ok((await p.evaluate(() => [...document.querySelectorAll('#ssnIts [role=checkbox]')].map(e => e.getAttribute('aria-checked')).join())) === 'true,true', 'صيام اليوم والتراويح');
    await p.reload(); await sleep(900); await p.evaluate(() => { location.hash = '#today' }); await sleep(250); ok((await p.evaluate(() => [...document.querySelectorAll('#ssnIts [role=checkbox]')].map(e => e.getAttribute('aria-checked')).join())) === 'true,true', 'وبعد فتح التطبيق من جديد لسه متسجّلين');
    /* الليل الهادئ: من العشاء للفجر، ومفتاحه، والمعاينة بترجّع كل حاجة زي ما كانت */
    const st = () => p.evaluate(() => { const d = document.documentElement.dataset; return [d.night || '', d.mode || '', d.hd || ''] });
    const at2 = async t => { await p.ev(`(window.__o+=new Date('${t}').getTime()-Date.now(),S.cur=today(),skyUpdate(),seasonApply(),1)`); await sleep(100) };
    await p.ev(`(UI.mode='auto',applyUI(),1)`);
    await at2('2027-03-20T14:00:00+02:00'); r = await st(); ok(r.join() === ',,', 'الضهر: من غير ليل', r);
    await at2('2027-03-20T22:00:00+02:00'); r = await st(); ok(r.join() === '1,dark,night' && await vis('#ssnCard .ngt') && await vis('#ssnIts [data-ssi="witr"]'), 'بعد العشا: ليل هادي وبطاقة أذكار النوم والوتر', r);
    await at2('2027-03-21T02:00:00+02:00'); await p.evaluate(() => { location.hash = '#adhkar' }); await sleep(100); await p.evaluate(() => { location.hash = '#today' }); await sleep(250); r = await st(); ok(r[0] === '1', 'وبعد نص الليل', r); await p.click('#ssnIts [data-ssi="witr"]'); await sleep(80); ok(await p.ev(`day('2027-03-20').v.witr`) === 1 && !await p.ev(`day('2027-03-21').v.witr`), 'الوتر بعد نص الليل بيتسجّل لليلة امبارح');
    await at2('2027-03-21T08:00:00+02:00'); r = await st(); ok(r.join() === ',,', 'الصبح: رجع زي ما كان', r);
    await at2('2027-03-21T22:00:00+02:00'); await sw('qn'); r = await st(); ok(r.join() === ',,' && await p.ev('UI.qn') === 0, 'المفتاح بيقفله', r); await sw('qn'); r = await st(); ok(r[0] === '1', 'وبيرجّعه', r);
    await p.ev(`(UI.qn=undefined,UI.mode='light',applyUI(),1)`); r = await st(); ok(r.join() === ',light,', 'اللي اختار «فاتح» بنفسه: فاتح بالليل كمان', r);
    await p.evaluate(() => { location.hash = '#settings' }); await sleep(200); r = await p.evaluate(() => [...document.querySelectorAll('.ssp i')].filter(i => { const c = getComputedStyle(i); return c.backgroundImage === 'none' && /, 0\)$|transparent/.test(c.backgroundColor) }).length); ok(r === 0, 'مربعات المعاينة الأربعة ملوّنة', r); await p.evaluate(() => document.querySelector('[data-ssv="ram"]').click()); await sleep(150); r = await st(); ok(r[2] === 'ram', 'المعاينة شغالة', r); await sleep(6300); r = await st(); ok(r.join() === ',light,', 'وبعد ٦ ثواني كل حاجة رجعت', r) })());

  /* ٧) الأرقام حسب لغة الهاتف */
  P.push((async () => { const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, locale: 'en-US', timezoneId: 'Africa/Cairo' }); await ctx.route(u => !/^(127\.0\.0\.1|localhost)$/.test(new URL(u).hostname) && /^http/.test(u.toString()), r => r.abort());
    const { p, set } = await open({ ctx }); const go = async () => { await p.evaluate(() => { location.hash = '#today' }); await sleep(300); const t = await p.evaluate(() => document.querySelector('#v-today').innerText + document.querySelector('.top').innerText); return [/[٠-٩]/.test(t), /[0-9]/.test(t)] };
    let r = await go(); ok(r[0] && !r[1], 'هاتف إنجليزي والإعداد «عربية»: الأرقام عربي', r); await set('num', 'sys'); r = await go(); ok(!r[0] && r[1], '«حسب لغة الهاتف»: بقت إنجليزي', r); await set('num', 'ar'); r = await go(); ok(r[0] && !r[1], 'ورجعت عربي', r) })());

  /* ٨) «سماء حسب الوقت» محتاجة وضع حسب الوقت: لو رجع عنها الوضع بيرجع زي ما كان، ولو هو اللي اختار الوضع بنفسه ما بيتغيّرش */
  P.push((async () => { const { p, set } = await open({ ui: { mode: 'auto' } }); const m = () => p.ev('[UI.look||"awbah",UI.mode].join()');
    await set('look', 'sky'); ok(await m() === 'sky,time', 'السماء بتشغّل وضع حسب الوقت', await m()); await set('look', 'rose'); await set('look', 'awbah'); ok(await m() === 'awbah,auto', 'والرجوع عنها بيرجّع الوضع', await m());
    await set('look', 'sky'); await set('mode', 'time'); await set('look', 'awbah'); ok(await m() === 'awbah,time', 'ولو اختار «حسب الوقت» بنفسه بيفضل', await m());
    await set('mode', 'dark'); await set('look', 'sky'); await set('look', 'paper'); ok(await m() === 'paper,dark', 'والداكن ما بيتلمسش', await m());
    await set('mode', 'auto'); await set('look', 'sky'); await p.reload(); await p.waitForFunction(() => window.__ev); await sleep(500); await set('look', 'awbah'); ok(await m() === 'awbah,auto', 'وبعد قفل وفتح كمان', await m()) })());

  await Promise.all(P); for (const x of all) ok(!x.errs.length, 'من غير أخطاء في الكود', x.errs);
  await b.close(); sv.close(); await H.done() })();
