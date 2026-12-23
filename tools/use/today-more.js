/* المحاسبة والأذكار: الحاجات اللي بتتعمل مرة كل فين وفين (ذكر خاص في نص العدّ، أسبوع فات، مهمة اتحذفت بعد ما اتعملت، التشجيع بعد غياب) */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch();
  const kd = n => { const d = new Date(Date.now() - n * 864e5); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) };
  /* ---------- ذكر خاص في نص العدّ ---------- */
  let x = await H.open(b, sv.url, { ls: H.base, w: 390, h: 800 }), p = x.p; await sleep(500);
  await p.evaluate(() => { location.hash = '#adhkar' }); await sleep(350); await p.click('[data-acat="sabah"]'); await sleep(150);
  const n0 = await p.ev('A.left.length'); await p.ev(`(()=>{for(let i=0;i<6;i++){while(A.left[i]>0&&!zParts(zl(A.cat)[i].t))aTap(i)}})()`); await sleep(150);
  const done = () => p.ev('A.left.filter(n=>n===0).length'), d0 = await done(); ok(d0 >= 5, 'عدّ ' + d0 + ' أذكار من الصباح', d0);
  const add = async (t, n) => { await p.evaluate(([t, n]) => { const f = document.querySelector('#azf'); f.closest('details').open = true; f.elements.t.value = t; f.elements.n.value = n; f.requestSubmit() }, [t, n]); await sleep(200) };
  await add('ذكر تجربة', '٣'); ok(await p.ev('A.left.length') === n0 + 1 && await p.ev('A.left[A.left.length-1]') === 3, 'الذكر الخاص اتضاف وعدده ٣', await p.ev('A.left.join()'));
  ok(await done() === d0, 'واللي اتعدّ قبله لسه معدود', [d0, await done()]);
  await add('ذكر تاني', '٢'); await p.ev(`aTap(${n0})`); const w = await p.ev('A.left.slice(-2).join()'); ok(w === '2,2', 'عدّ في الأول منهم', w);
  const del = async t => { const s = await p.ev(`CU.adhkar.find(z=>z.t==='${t}').id`); for (let i = 0; i < 2; i++) { await p.evaluate(s => document.querySelector(`[data-azrm="${s}"]`).click(), s); await sleep(120) } };
  await del('ذكر تاني'); ok(await p.ev('A.left.length') === n0 + 1 && await p.ev('A.left[A.left.length-1]') === 2 && await done() === d0, 'حذف ذكر خاص: الباقي زي ما هو', await p.ev('A.left.join()'));
  await add('ذكر تالت', '٧'); await del('ذكر تجربة'); ok(await p.ev('A.left[A.left.length-1]') === 7 && await done() === d0, 'حذف اللي في النص: كل عدد مع ذكره', await p.ev('A.left.join()'));
  await p.reload(); await sleep(700); await p.evaluate(() => { location.hash = '#adhkar' }); await sleep(300); await p.ev(`(()=>{A.cat='sabah';azDrop();renderAdhkar()})()`);
  ok(await done() === d0, 'وبعد قفل وفتح', await p.ev('A.left.join()'));
  /* ذكر خاص اتضاف أو اتحذف من جهاز تاني */
  await p.ev(`(()=>{CU.adhkar=CU.adhkar.concat({id:'zz',cat:'sabah',t:'من جهاز تاني',n:5});A.left=null;renderAdhkar()})()`); ok(await done() === d0, 'ذكر وصل من جهاز تاني: العدّ ما ضاعش', await p.ev('A.left.join()'));
  await p.ev('aSave()'); await p.ev(`(()=>{CU.adhkar=[];A.left=null;renderAdhkar()})()`); ok(await done() === d0 && await p.ev('A.left.length') === n0, 'واتحذفوا من جهاز تاني: العدّ ما ضاعش', await p.ev('A.left.join()'));
  /* ---------- «اقرأ سورة الملك» من أذكار النوم ---------- */
  const rd = await p.ev(`(()=>{for(const c of ADHKAR){const i=(c.z||[]).findIndex(z=>zReads(z.t));if(i>=0)return c.id}return''})()`);
  await p.ev(`(()=>{A.cat='${rd}';azDrop();renderAdhkar()})()`); await sleep(150); const su = await p.evaluate(() => { const e = document.querySelector('[data-sread]'); const s = +e.dataset.sread; e.click(); return s }); await sleep(900);
  ok(await p.ev(`S.view==='quran'&&Q.page===gpage(QM.SL[${su}][0])`), 'زرار القراءة من الأذكار: المصحف على أول السورة (' + su + ')', await p.ev('[S.view,Q.page]')); await p.context().close();
  /* ---------- الأسبوع اللي فات، والصلاة، والمهمة المحذوفة ---------- */
  const T = kd(0), O = kd(9);
  const db = JSON.stringify({ 'config/items': { hidden: [], targets: {}, custom: [{ id: 'tk1', l: 'مكالمة الوالد', s: 'tasks', k: 'check', c: 1 }, { id: 'tk2', l: 'مهمة ما اتعملتش', s: 'tasks', k: 'check', c: 1 }], _t: 1 }, ['days/' + O]: { d: O, note: '', v: { tk1: 1, fajr: 1 }, _t: 1 } });
  x = await H.open(b, sv.url, { ls: { ...H.base, 'daftari-db': db }, w: 390, h: 800 }); p = x.p; await sleep(600);
  const days = () => p.evaluate(() => [...document.querySelectorAll('#strip [data-go]')].map(e => e.dataset.go)); const w0 = await days();
  await p.click('#strip [data-wk="-7"]'); await sleep(120); const w1 = await days(); ok(w0.length === 7 && w1.length === 7 && w1[6] < w0[0], 'السهم: الأسبوع اللي فات', [w0[0], w1[0]]);
  ok(await p.ev('S.cur===today()'), 'واليوم المفتوح ما اتغيّرش بالسهم بس');
  ok(await p.evaluate(() => { const e = document.querySelector('#strip [data-wk="7"]'); return !e.disabled }), 'ونقدر نرجع'); await p.click('#strip [data-wk="7"]'); await sleep(100);
  ok(await p.evaluate(() => document.querySelector('#strip [data-wk="7"]').disabled), 'والأسبوع الجاي مقفول');
  await p.click('#strip [data-wk="-7"]'); await p.click('#strip [data-wk="-7"]'); await sleep(100); const has = (await days()).includes(O); if (!has) { await p.click('#strip [data-wk="7"]'); await sleep(80) } await p.click(`#strip [data-go="${O}"]`); await sleep(200);
  ok(await p.ev(`S.cur`) === O && await p.evaluate(() => !!document.querySelector('[data-arc="fajr"]')), 'فتح يوم من الأسبوع اللي قبله', await p.ev('S.cur'));
  await p.click('[data-arc="dhuhr"]'); await sleep(200); ok(await p.evaluate(() => !document.querySelector('#prSheet').hidden), 'صلاة لسه ما اتسجّلتش: نافذة التسجيل');
  await p.evaluate(() => document.querySelector('#prSheet [data-prv="2"]').click()); await sleep(200); ok(await p.ev(`+S.days['${O}'].v.dhuhr`) === 2, 'واتسجّلت على اليوم المفتوح', await p.ev(`S.days['${O}'].v`));
  await p.click('[data-arc="fajr"]'); await sleep(150); ok(await p.ev(`ARS['${O}']`) === 'fajr' && await p.evaluate(() => document.querySelector('#prSheet').hidden), 'والمسجّلة: بتتفتح تفاصيلها من غير نافذة');
  await sleep(700); await p.ev(`(()=>{S.cur=today();renderToday(true)})()`); const rm = async id => { for (let i = 0; i < 2; i++) { await p.evaluate(id => { const e = document.querySelector(`#secs [data-rmi="${id}"],#secs [data-mtrm="${id}"],[data-rmi="${id}"]`); e.click() }, id); await sleep(100) } };
  await rm('tk1'); await rm('tk2'); ok(await p.ev('S.cfg.custom.length') === 0 && (await p.ev('(S.cfg.tkOld||[]).map(t=>t.id).join()')) === 'tk1', 'حذف مهمتين: اللي اتعملت قبل كده بس بتفضل في البحث', await p.ev('[S.cfg.custom,S.cfg.tkOld]'));
  await p.evaluate(() => { document.querySelector('#mtDn').open = true }); await sleep(80); await p.fill('#mtQ', 'الوالد'); await sleep(200); ok(/مكالمة الوالد/.test(await p.evaluate(() => document.querySelector('#mtDn').innerText)), 'وبتطلع في البحث باليوم بتاعها', await p.evaluate(() => document.querySelector('#mtDn').innerText.slice(0, 120)));
  const e1 = x.errs.slice(); await p.context().close();
  /* ---------- الكهف وملف المصحف ما اتحمّلش، وبعدها اتحمّل ---------- */
  x = await H.open(b, sv.url, { ls: H.base, w: 390, h: 800 }); p = x.p; await sleep(400); let cut = true; await p.route('**/data/quran.json*', r => cut ? r.abort() : r.continue());
  await p.ev('(()=>{Q.data=null})()'); await p.ev('kahfSheet()'); await sleep(500); ok(/تعذّر تحميل السورة/.test(await p.evaluate(() => document.querySelector('#kfBody').innerText)), 'الكهف وملف السورة ما اتفتحش: رسالة', await p.evaluate(() => document.querySelector('#kfBody').innerText.slice(0, 60)));
  cut = false; await p.ev('kahfSheetClose()'); await p.ev('kahfSheet()'); await sleep(900); ok((await p.evaluate(() => document.querySelector('#kfBody').innerText.length)) > 5000, 'وفتحها تاني: السورة موجودة', await p.evaluate(() => document.querySelector('#kfBody').innerText.length)); await p.context().close();
  /* ---------- التشجيع: أول مرة، وكل يوم، وبعد غياب ٣ أيام، للاتنين ---------- */
  const say = {};
  for (const addr of ['m', 'f']) {
    x = await H.open(b, sv.url, { ls: { ...H.base, ui: { ...H.base.ui, addr }, cheer: { l: { back: kd(4), done: kd(1), two: kd(2) }, s: {} } }, w: 390, h: 800 }); p = x.p; await sleep(400);
    const go = async (k, m) => { await p.ev(`(()=>{chLast=0;document.querySelector('#cheer').hidden=true;cheer('${k}','أذكار الصباح','${m}')})()`); return p.evaluate(() => { const c = document.querySelector('#cheer'); return c.hidden ? '' : document.querySelector('#chT').textContent + ' | ' + document.querySelector('#chQ').textContent + ' | ' + document.querySelector('#chS').textContent }) };
    const r = say[addr] = { first: await go('new', 'done'), done: await go('done', 'done'), again: await go('done', 'done'), back: await go('back', 'mark'), two: await go('two', 'mark') };
    ok(/بداية مباركة/.test(r.first) && r.done && /عودت|مرحبًا|غبت/.test(r.back) && !r.again && !r.two, (addr === 'm' ? 'أخي' : 'أختي') + ': أول مرة، والتمام مرة في اليوم، والرجوع بعد ٣ أيام بس', r);
    ok(!Object.values(r).some(t => /undefined|\$\{|null/.test(t)) && Object.values(r).filter(Boolean).every(t => t.split(' | ').every(s => s.trim())), 'والكلام كامل ومعاه مصدره', r); if (x.errs.length) e1.push(...x.errs); await p.context().close();
  }
  ok(!/ـكِ|غالية/.test(Object.values(say.m).join()), 'وكلام الراجل للراجل', say.m); ok(!e1.length, 'من غير أخطاء في الكود', e1); await b.close(); sv.close(); await H.done()
})();
