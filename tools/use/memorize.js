/* «حفظ اليوم»: الشرح أول مرة، الجديد (استمع ثم سمّع)، التسميع والآيات مخفية، اللي أخطأ فيه، ومواعيد المراجعة (يوم، ٣، ٧، ١٤، ٣٠)،
   والمقاطع المتداخلة، وعلامة المحاسبة، وبيانات قديمة أو بايظة. الساعة بتتقدّم يوم بيوم. بالصيغتين */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
const CK = () => { const D = Date, B = new D(2026, 11, 27, 12).getTime() - D.now(); window.__d = +(localStorage.__d || 0); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + B + window.__d * 864e5) } static now() { return D.now() + B + window.__d * 864e5 } } };
(async () => {
  const b = await H.chromium.launch();
  const run = async addr => {
    const f = addr === 'f', n = f ? ' (مؤنث)' : '', sv = await H.serve(process.env.WWW || H.NEW, 0), x = await H.open(b, sv.url + '#hifz', { w: f ? 320 : 390, h: 800, ls: { ...H.base, ui: { ...H.base.ui, addr, sc: f ? 130 : 100 } }, init: CK }), p = x.p, quiet = () => p.addStyleTag({ content: '.cheer{display:none!important}' }); await sleep(700); await quiet(); /* رسالة التشجيع بتغطي الشاشة ثانيتين: متجرّبة لوحدها */
    const J = async c => JSON.parse(await p.ev(`JSON.stringify(${c})`)), T = s => p.evaluate(s => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.innerText.trim() : '' }, s), hit = k => p.click(`#hfDay [data-tsm="${k}"]`), seg = () => J('(HF.seg||[]).map(x=>[x.s,x.a,x.b,x.n,x.nx].join(" "))');
    const day = async d => { await p.evaluate(d => { window.__d = d; localStorage.__d = d }, d); await p.ev('(TSM=null,renderHifz(),1)'); await sleep(60) };
    const recite = async bad => { for (let i = 0; i < 40 && await p.$('#hfDay [data-tsm="show"]'); i++) { const a = await p.ev('TSM.L[TSM.i]'); await hit('show'); await hit(bad.includes(a) ? 'bad' : 'ok') } };
    ok(/ثلاث خطوات/.test(await T('#hfDay')) && !await p.$('#hfDay button'), 'أول مرة: شرح الخطوات' + n);
    await p.selectOption('#hfS', '67'); await p.fill('#hfA', '1'); await p.fill('#hfB', '30'); await p.selectOption('#hfPer', '3'); await p.click('#hfForm .btn'); await sleep(80);
    ok(/الجديد: الملك ١–٣/.test(await T('#hfDay')) && await p.inputValue('#rkS') === '67' && await p.inputValue('#rkB') === '٣', 'الخطة: جديد اليوم، والتكرار الدائري على نفس الآيات' + n, await T('#hfDay'));
    /* التسميع */
    await hit('say'); const a1 = await p.ev('hfT(QM.SL[67][0])'), body = () => p.evaluate(() => document.querySelector('#hfDay').innerText);
    ok(!(await body()).includes(a1.slice(0, 12)) && !await T('#hfPlan') && !await T('#hfCyc'), 'الآية مخفية وباقي الصفحة مستخبي' + n); await hit('hint'); ok((await T('#tsmC')).includes(a1.split(' ')[0]) && !(await body()).includes(a1), 'تلميح: أول كلمة بس' + n, await T('#tsmC'));
    await hit('show'); ok((await body()).includes(a1.slice(0, 20)), 'أظهر الآية' + n); await hit('ok'); await recite([2]);
    ok(/أتقنت ٢ من ٣/.test(await body()) && !(await seg()).length && await p.ev('HF.plan.done') === 0 && await p.ev('Object.keys(HF.wrong).length') === 1, 'خطأ في آية: لسه مش محفوظ' + n, await body());
    await hit('again'); ok(await J('TSM.L').then(a => a.join() === '2'), 'أعد: الآية اللي أخطأ فيها بس' + n); await recite([]);
    ok(/أحسنت/.test(await body()) && /المراجعة القادمة غدًا/.test(await body()) && (await seg()).join() === '67 1 3 0 2026-12-28' && await p.ev('HF.plan.done') === 3, 'اتسجّل محفوظ، والمراجعة بكرة' + n, [await body(), await seg()]); ok(await p.ev('day(today()).v.hifz') === 1, 'وعلامة «حفظ / مراجعة» في المحاسبة' + n);
    await hit('x'); ok(/اكتمل حفظ اليوم/.test(await T('#hfDay')) && /المحفوظ: ٣ آيات/.test(await T('#hfDay')), 'خلص اليوم' + n, await T('#hfDay'));
    /* المواعيد: ١ ← ٣ ← ٧ ← ١٤ ← ٣٠ ← ٣٠ */
    await p.ev('(HF.plan=null,hfSave(),renderHifz(),1)'); let d = 0; const at = []; for (const g of [1, 3, 7, 14, 30, 30]) { await day(d + g - 1); if (await p.$('#hfDay [data-tsmv]')) at.push('بدري ' + g); d += g; await day(d); const v = await p.$('#hfDay [data-tsmv]'); if (!v) { at.push('مفيش ' + g); break } await v.click(); await recite([]); at.push(g) }
    ok(at.join() === '1,3,7,14,30,30', 'مواعيد المراجعة' + n, at); d += 30; await day(d); await p.click('#hfDay [data-tsmv]'); await recite([3]); ok(/مراجعة الغد/.test(await body()) && (await J('HF.seg[0].n')) === 0, 'خطأ في المراجعة: بكرة من الأول' + n, await body());
    /* مقاطع ورا بعض ومتداخلة وبيانات بايظة */
    await p.ev(`(HF.seg=[{s:67,a:1,b:3,n:1,nx:today()},{s:67,a:4,b:6,n:0,nx:today()},{s:67,a:9,b:9,n:2,nx:today()},{s:78,a:1,b:40,n:0,nx:today()},{s:200,a:1,b:2,nx:today()},null,{s:67,a:7,b:99,nx:today()},{s:1,a:1,b:7,nx:'x'}],TSM=null,renderHifz(),1)`);
    ok(await J("[...document.querySelectorAll('#hfDay [data-tsmv]')].map(b=>b.dataset.tsmv)").then(a => a.join() === '67:1:6,67:9:9,78:1:40'), 'المستحق: اللي ورا بعض مرة واحدة، والبايظ متساب' + n, await T('#hfDay'));
    await p.click('#hfDay [data-tsmv]'); await recite([5]); ok((await J("HF.seg.filter(x=>x.s===67).map(x=>x.n)")).join() === '2,0,2', 'كل مقطع بنتيجته' + n, await seg());
    await p.ev(`(HF.seg=[{s:67,a:1,b:10,n:3,nx:'2030-01-01'}],tsmAdd({s:67,a:4,b:6}),1)`); ok(await J("HF.seg.map(x=>x.a+'-'+x.b+':'+x.n)").then(a => a.join() === '1-3:3,4-6:0,7-10:3'), 'حفظ من جديد جوّه مقطع قديم: من غير تكرار' + n, await seg());
    /* خطة من نسخة قديمة: المحفوظ بيها بيدخل المراجعة على أيام، مرة واحدة */
    await p.ev("(delete HF.seg,HF.last='',HF.plan={s:67,a:1,b:30,per:3,done:24,start:'2026-12-01'},TSM=null,renderHifz(),renderHifz(),1)"); ok(await J("HF.seg.map(x=>x.a+'-'+x.b+':'+(x.nx===today()?0:x.nx===addD(today(),1)?1:x.nx===addD(today(),2)?2:9))").then(a => a.join() === '1-10:0,11-20:1,21-24:2') && await p.ev('HF.plan.done') === 24, 'خطة قديمة: ٢٤ آية على ٣ أيام' + n, await seg());
    /* الصفحة مفتوحة ونص الليل عدّى */
    await p.ev("(HF.seg=[{s:67,a:1,b:3,n:0,nx:addD(today(),1)}],HF.last=today(),HF.plan.done=3,renderHifz(),1)"); const was = await T('#hfDay'); d++; await p.evaluate(d => { window.__d = d; localStorage.__d = d }, d); await p.ev('dayFlip()'); ok(/اكتمل/.test(was) && /مراجعة: الملك ١–٣/.test(await T('#hfDay')) && /الجديد: الملك ٤–٦/.test(await T('#hfDay')) && /أنجزت/.test(await T('#hfDone')), 'يوم جديد والصفحة مفتوحة: بتتجدد' + n, [was, await T('#hfDay')]);
    /* «أنجزت ورد اليوم» القديم */
    await p.ev("(HF.seg=[],HF.last='',HF.plan={s:112,a:1,b:4,per:10,done:0,start:today()},TSM=null,renderHifz(),1)"); await p.click('#hfDone'); ok((await seg()).length === 1 && await p.ev('HF.plan.done') === 4 && /اكتملت الخطة/.test(await T('#hfDay')), 'حفظ عند شيخه وضغط «أنجزت»: دخل المراجعة' + n, [await seg(), await T('#hfDay')]);
    await p.reload(); await p.waitForFunction(() => window.__ev); await sleep(600); ok((await seg()).length === 1 && /المحفوظ: ٤ آيات/.test(await T('#hfDay')), 'بعد القفل والفتح' + n, await T('#hfDay'));
    ok(!x.errs.length, 'من غير أخطاء' + n, x.errs); await x.ctx.close(); sv.close()
  };
  await Promise.all([run('m'), run('f')]); await b.close(); H.done()
})().catch(e => { console.log('✗', e); process.exit(1) });
