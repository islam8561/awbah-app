/* حصاد الأسبوع: الصفحة نفسها والكلام اللي فيها (١ يناير ٢٠٢٧، من ملاحظة إسلام على هاتفه).
   «أفضل أيامك: الاثنين · يحتاج اهتمامًا: صلاة العشاء (فاتت مرتين)» كانت جملة واحدة من غير سبب: اتقرت إن الاثنين هو اللي محتاج اهتمام، وليه هو وفيه ٥ أيام كاملة؟ و«فاتت» وهي ما اتسجّلتش بس.
   المطلوب: كل معلومة في سطر وسببها تحتها، واللي ما اتسجّلش ما يتقالش عليه فات، والمتساويين كلهم، ولما يسجّل اللي نسيه الصفحة تتظبط */
const L = require('./lib.js'), { H } = L, { ok, sleep, until } = H;
const at = d => `;(()=>{const D=Date,o=new D('${d}').getTime()-D.now();window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+o)}static now(){return D.now()+o}}})()`;
const WK = ['2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31'], F = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(), all = [];
  const open = async (o = {}) => { const x = await H.open(b, sv.url, { ls: { ...H.base, ui: { ...H.base.ui, ...(o.ui || {}) } }, w: o.w || 390, h: 800, init: at('2027-01-01T17:53:00+02:00') }); all.push(x); await sleep(400);
    const p = x.p, week = (W, X = {}) => p.ev(`(()=>{const W=${JSON.stringify(W)},X=${JSON.stringify(X)},K=${JSON.stringify(WK)},F=${JSON.stringify(F)};K.forEach((k,n)=>{for(const i of ['a_sabah','a_masaa','a_nawm','duha','witr'])setV(i,0,k);F.forEach((f,j)=>setV(f,+(W[n]||'00000')[j],k));(X[n]||[]).forEach(i=>setV(i,1,k))});return 1})()`);
    const rows = async () => { await p.ev(`(hvOpen('${WK[0]}'),1)`); await sleep(350); return p.evaluate(() => [...document.querySelectorAll('#hvBody .hvt>div')].map(d => [...d.children].map(e => e.textContent))) };
    return { ...x, week, rows } }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  /* ١) أسبوعه هو، ومن نفس طريقه: الكارت يوم الجمعة، وبعدها يسجّل اللي نسيه من «المحاسبة» */
  await Promise.all([(async () => { const { p, week, rows } = await open(); await week(['01110', '11111', '11111', '11111', '11110', '11111', '11111'], { 1: ['a_sabah'], 3: ['a_sabah', 'a_masaa', 'witr'], 5: ['a_masaa'] });
    await p.evaluate(() => { location.hash = '#today' }); await sleep(400); await p.click('#hvCard [data-hvopen]'); await sleep(400);
    const t = await p.evaluate(() => document.querySelector('#hvBody').innerText), r = await rows(), best = () => ['أفضل أيامك', 'الاثنين', 'الصلوات الخمس في وقتها مثل أيام أخرى، وبقية الأعمال أكثر'];
    ok(same(r, [best(), ['صلاة تحتاج إلى اهتمامك', 'العشاء', 'لم تسجّلها يومَي الجمعة والثلاثاء']]), 'كل معلومة في سطر وسببها تحتها', r); ok(!/فات|ضاع|قصّر/.test(t), 'من غير لوم: اللي ما اتسجّلش ما يتقالش عليه فات', t.match(/.{0,20}(فات|ضاع|قصّر).{0,20}/));
    const log = async (k, f, v) => { await p.evaluate(() => { location.hash = '#today' }); await sleep(350); if (!await p.$(`#strip [data-go="${k}"]`)) { await p.click('#strip [data-wk="-7"]'); await sleep(200) } await p.click(`#strip [data-go="${k}"]`); await sleep(250); await p.ev(`(prOpen('${f}'),1)`); await sleep(200); await p.click(`#prO [data-prv="${v}"]`); await sleep(300) };
    await log('2026-12-29', 'isha', 3); ok(same((await rows())[1], ['صلاة تحتاج إلى اهتمامك', 'العشاء', 'لم تسجّلها يوم الجمعة، وكانت قضاءً يوم الثلاثاء']), 'سجّلها قضاء: مكتوبة قضاء مش «لم تسجّلها»', await rows());
    await log('2026-12-29', 'isha', 1); await log('2026-12-25', 'isha', 2); ok(same((await rows())[1], ['صلاة تحتاج إلى اهتمامك', 'الفجر', 'لم تسجّلها يوم الجمعة']), 'سجّل اللي نسيه من «المحاسبة»: الصفحة اتظبطت', await rows());
    await log('2026-12-25', 'fajr', 1); ok(same(await rows(), [best(), ['حافظت على الصلوات في وقتها، ما شاء الله']]), 'كله في وقته', await rows());
    const g = await p.evaluate(() => document.querySelectorAll('#hvBody .hvx i.g').length); ok(g === 7, 'والأعمدة السبعة كاملة', g) })(),

  /* ٢) المتساويين كلهم، والجمعة ما تتظلمش عشان أعمالها أكتر */
  (async () => { const { p, week, rows } = await open(); const one = async (W, X) => { await week(W, X); return (await rows())[0] }, A = '11111', N = '00000';
    const C = [[[A, A, A, A, A, A, A], {}, 'أيام الأسبوع كلها', 'الصلوات الخمس في وقتها'], [[A, A, N, N, N, A, A], {}, '٤ أيام', 'الصلوات الخمس في وقتها'], [[A, A, N, N, N, N, A], {}, 'الجمعة والسبت والخميس', 'الصلوات الخمس في وقتها'], [[A, A, A, A, A, A, A], { 0: ['witr'], 6: ['witr'] }, 'الجمعة والخميس', 'الصلوات الخمس في وقتها مثل أيام أخرى، وبقية الأعمال أكثر'],
      [[A, N, N, A, N, '11110', N], { 3: ['witr'], 5: ['a_sabah', 'a_masaa', 'witr', 'duha'] }, 'الاثنين', 'الصلوات الخمس في وقتها مثل يوم آخر، وبقية الأعمال أكثر'], [[A, N, N, A, N, N, A], { 6: ['witr'] }, 'الخميس', 'الصلوات الخمس في وقتها مثل يومين آخرين، وبقية الأعمال أكثر'],
      [['11110', N, '11000', N, N, N, N], {}, 'الجمعة', '٤ صلوات في وقتها'], [[N, '10000', N, '12000', N, N, N], {}, 'الاثنين', 'صلاتان في وقتهما'], [[N, N, N, N, N, '00300', '00001'], {}, 'الخميس', 'صلاة واحدة في وقتها']];
    for (const [W, X, v, s] of C) { const r = await one(W, X); ok(same(r, ['أفضل أيامك', v, s]), 'أفضل أيامه: ' + v + ' · ' + s, r) }
    await week([N, '01111', '01111', A, '01111', '01111', A]); let r = await rows(); ok(same(r[1], ['صلاة تحتاج إلى اهتمامك', 'الفجر', 'لم تسجّلها ٥ أيام']), 'أيام كتير: العدد بدل الأسماء', r);
    await week(['00000', '01111', A, '31111', A, A, A]); r = await rows(); ok(same(r[1], ['صلاة تحتاج إلى اهتمامك', 'الفجر', 'لم تسجّلها يومَي الجمعة والسبت، وكانت قضاءً يوم الاثنين']), 'تلات أيام: اتنين من غير تسجيل وواحد قضاء', r);
    /* المتساويين: صلاتين = الاتنين، وتلاتة وأكتر (يوم ما اتسجّلش خالص) = مفيش صلاة بعينها، ومفيش «حافظت» كمان */
    await week([A, '01111', A, A, '11110', A, A]); r = await rows(); ok(same(r.slice(1), [['صلاة تحتاج إلى اهتمامك', 'الفجر', 'لم تسجّلها يوم السبت'], ['صلاة تحتاج إلى اهتمامك', 'العشاء', 'لم تسجّلها يوم الثلاثاء']]), 'صلاتين متساويتين: الاتنين باينين', r);
    await week([A, N, A, A, A, A, A]); r = await rows(); ok(r.length === 1 && r[0][1] === '٦ أيام', 'يوم كامل ما اتسجّلش: ما يتقالش «الفجر» لوحدها، ولا «حافظت على الصلوات»', r);
    await week([N, N, N, N, N, N, N], { 2: ['a_sabah'] }); r = await rows(); ok(!r.length && await p.evaluate(() => !document.querySelector('#hvBody .hvt') && !!document.querySelector('#hvBody .hvd')), 'ولا صلاة متسجّلة: مفيش كارت فاضي', r);
    /* الأسبوع اللي لسه ماشي: الجمعة ١ يناير ٥:٥٣ مساءً (المغرب دخل، والعشاء لسه) */
    const now = async v => { await p.ev(`(${JSON.stringify(F)}.forEach((f,j)=>setV(f,+'${v}'[j],'2027-01-01')),hvOpen('2027-01-01'),1)`); await sleep(350); return p.evaluate(() => [...document.querySelectorAll('#hvBody .hvt>div')].map(d => [...d.children].map(e => e.textContent))) };
    r = await now('11100'); ok(same(r, [['أفضل أيامك', 'الجمعة', '٣ صلوات في وقتها'], ['حافظت على الصلوات في وقتها، ما شاء الله']]), 'المغرب لسه وقته ما خرجش: ما يتقالش محتاج اهتمام', r);
    r = await now('11010'); ok(same(r[1], ['صلاة تحتاج إلى اهتمامك', 'العصر', 'لم تسجّلها يوم الجمعة']), 'والعصر اللي وقته خرج: باين', r) })(),

  /* ٣) المؤنث، وأيام العذر، والخط الكبير على شاشة صغيرة */
  (async () => { const { p, week, rows, errs } = await open({ ui: { addr: 'f', nm: 'فاطمة', sc: 130 }, w: 320 }); await week(['01113', '11111', '11111', '11111', '11110', '11111', '11111'], { 3: ['witr'] }); let r = await rows();
    ok(same(r, [['أفضل أيامكِ', 'الاثنين', 'الصلوات الخمس في وقتها مثل أيام أخرى، وبقية الأعمال أكثر'], ['صلاة تحتاج إلى اهتمامكِ', 'العشاء', 'لم تسجّليها يوم الثلاثاء، وكانت قضاءً يوم الجمعة']]), 'بالمؤنث', r);
    const o = await p.evaluate(() => { const c = document.querySelector('#hvBody .hvt'); return [document.documentElement.scrollWidth - innerWidth, c.scrollWidth - c.clientWidth, [...c.querySelectorAll('span,b,small')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').length] }); ok(o[0] <= 0 && o[1] <= 0 && !o[2], '٣٢٠ وخط ١٣٠٪: مفيش كلام خارج', o);
    const gap = await p.evaluate(() => { const r = document.createRange(), R = [...document.querySelectorAll('.hvx small')].map(e => { r.selectNodeContents(e); return r.getBoundingClientRect() }); return Math.min(...R.slice(1).map((x, i) => R[i].left - x.right)) }); ok(gap >= 3, 'وأسماء الأيام تحت الأعمدة مش لازقة في بعض', gap);
    await p.ev(`(UD.log=[{s:'2026-12-29',e:'2026-12-30'}],1)`); r = await rows(); ok(same(r[1], ['صلاة تحتاج إلى اهتمامكِ', 'الفجر', 'لم تسجّليها يوم الجمعة']), 'يوم العذر ما يتحسبش عليها', r); ok(!errs.length, 'من غير أخطاء', errs) })()]);
  ok(all.every(x => !x.errs.length), 'من غير أخطاء في الكود', all.map(x => x.errs)); await b.close(); sv.close(); await H.done() })();
