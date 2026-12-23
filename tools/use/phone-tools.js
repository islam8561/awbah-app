/* أدوات الهاتف: نافذة الموقع (بكل ردود الهاتف)، «جرّب الأذان» و«جرّب التذكير»، سجل آخر أذان وآخر تذكير بكل الأسباب، صوت الأذكار من الهاتف، الصوت المنطوق، والرسائل لما الهاتف يرفض */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(), P = [];
  const one = f => f().catch(e => ok(false, 'CRASH', String(e && e.stack || e).slice(0, 700)));
  const BAD = /undefined|NaN|null|Invalid|\[object|Error/;
  const txt = (p, s) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null }, s);
  const until = (p, f, a, t = 5000) => p.waitForFunction(f, a, { timeout: t }).then(() => true, () => false);

  /* ١) أول فتح: نافذة الموقع */
  const { prayer, ...FIRST } = H.base;
  for (const [n, R, want, addr] of [
    ['الهاتف حدّد الموقع', { cp: { coarseLocation: 'granted' }, pos: { coords: { latitude: 21.42, longitude: 39.83 } } }, 'done'],
    ['مكان بعيد عن أي مدينة', { cp: { coarseLocation: 'granted' }, pos: { coords: { latitude: 25.2, longitude: 27.1 } } }, 'far'],
    ['المستخدم رفض الإذن', { cp: { coarseLocation: 'prompt' }, rp: { coarseLocation: 'denied' } }, 'pick'],
    ['خدمة الموقع مقفولة', { cp: { coarseLocation: 'granted' }, err: 1 }, 'pick', 'f'],
  ]) P.push(one(async () => {
    const x = await H.open(b, sv.url, { ls: { ...FIRST, ui: { ...H.base.ui, addr: addr || 'm' } }, init: `window.__R={'Geolocation.checkPermissions':()=>Promise.resolve(${JSON.stringify(R.cp)}),'Geolocation.requestPermissions':()=>Promise.resolve(${JSON.stringify(R.rp || R.cp)}),'Geolocation.getCurrentPosition':()=>${R.err ? "Promise.reject(Error('location disabled'))" : `Promise.resolve(${JSON.stringify(R.pos)})`}}` }), { p } = x;
    ok(await until(p, () => !document.querySelector('#geoOv').hidden, null, 9000), n + ': النافذة ظهرت');
    await p.click('#geoGo'); await sleep(400);
    if (want === 'done') { ok(/تم تحديد موقعك: مكة/.test(await txt(p, '#geoSt')), 'اسم المدينة في الرسالة', await txt(p, '#geoSt')); ok(await until(p, () => document.querySelector('#geoOv').hidden), 'والنافذة بتقفل لوحدها'); ok(await p.ev(`PR.gps===1&&PR.asked===1&&PR.city.includes('مكة')`), 'والمواقيت على مكة', await p.ev('PR.city')) }
    if (want === 'far') { ok(/^✓ تم تحديد موقعك$/.test(await txt(p, '#geoSt')), 'من غير اسم مدينة', await txt(p, '#geoSt')); ok(await p.ev(`PR.city==='موقعي الحالي'&&PR.lat===25.2`), 'والإحداثيات اتحفظت') }
    if (want === 'pick') {
      const m = await txt(p, '#geoSt'); ok(m && !BAD.test(m) && !await p.isHidden('#geoPick') && await p.isHidden('#geoBtns'), 'رسالة بالسبب والقايمتين ظهروا', m); if (addr === 'f') ok(/تأكّدي/.test(m) && /حاولي/.test(m), 'بصيغة المؤنث', m);
      await p.selectOption('#geoCC', { index: 5 }); await sleep(80); const c = await p.evaluate(() => [document.querySelector('#geoCC').value, document.querySelector('#geoCity').options.length, document.querySelector('#geoCity').value]); ok(c[1] > 0 && c[2], 'تغيير الدولة بيغيّر المدن', c);
      const last = await p.evaluate(() => { const s = document.querySelector('#geoCity'); s.selectedIndex = s.options.length - 1; return s.value }); await p.click('#geoSave'); await sleep(200);
      ok(await p.isHidden('#geoOv') && await p.ev(`PR.city===${JSON.stringify(last)}&&PR.gps===0&&PR.asked===1&&isFinite(PR.lat)&&isFinite(PR.lng)`), 'الحفظ باليد', [last, await p.ev('PR.city')]); ok(!BAD.test(await txt(p, '#ptBar')), 'وسطر الصلاة سليم', await txt(p, '#ptBar'))
    }
    ok(!x.errs.length, n + ': من غير أخطاء', x.errs); await x.ctx.close()
  }));
  /* «لاحقًا» بتقفل، وبترجع المرة الجاية */
  P.push(one(async () => { const x = await H.open(b, sv.url, { ls: FIRST }), { p } = x; await until(p, () => !document.querySelector('#geoOv').hidden, null, 9000); await p.click('#geoLater'); ok(await p.isHidden('#geoOv') && !await p.ev('PR.asked'), 'لاحقًا'); await p.reload(); await p.waitForFunction(() => window.__ev); ok(await until(p, () => !document.querySelector('#geoOv').hidden, null, 9000), 'وبترجع في الفتح اللي بعده'); await p.click('#geoMan'); await sleep(100); ok(!await p.isHidden('#geoPick') && await p.isHidden('#geoSt'), '«اختر يدويًا» من غير رسالة'); ok(!x.errs.length, 'لاحقًا: من غير أخطاء', x.errs); await x.ctx.close() }));

  /* ٢) «جرّب الأذان» و«جرّب التذكير»: نجح، والهاتف رفض، بالصيغتين */
  for (const addr of ['m', 'f']) for (const bad of [0, 1]) P.push(one(async () => {
    const x = await H.open(b, sv.url, { ls: { ...H.base, ui: { ...H.base.ui, addr } }, init: `window.__R={'AwbahNative.testAdhan':()=>${bad ? "Promise.reject(Error('x'))" : "Promise.resolve({file:'qatami'})"},'AwbahNative.testAzkar':()=>${bad ? "Promise.reject(Error('x'))" : 'Promise.resolve({})'}}` }), { p } = x, t = `(${addr}${bad ? '، الهاتف رفض' : ''})`; await sleep(700);
    await p.ev(`(location.hash='#settings',1)`); await sleep(200); await p.ev(`(sgOpen('prayer'),1)`); await sleep(300); await p.evaluate(() => document.querySelector('[data-tadhan]').click()); await sleep(300); let m = await txt(p, '#tadhanMsg'); ok(m && !BAD.test(m) && (bad ? /تعذّرت/ : /بعد دقيقة/).test(m) && (addr === 'm' || !/ حاول | أغلق |أقفل /.test(m)), 'جرّب الأذان ' + t, m);
    await p.ev(`(sgBack(),1)`); await sleep(250); await p.ev(`(sgOpen('azkar'),1)`); await sleep(300); await p.evaluate(() => document.querySelector('[data-aztest]').click()); await sleep(300); m = await txt(p, '#aztestMsg'); ok(m && !BAD.test(m) && (bad ? /تعذّر/ : /بعد دقيقة/).test(m) && (addr === 'm' || !/ حاول | أغلق |اقفل /.test(m)), 'جرّب التذكير ' + t, m);
    ok(!x.errs.length, 'التجربتين: من غير أخطاء ' + t, x.errs); await x.ctx.close()
  }));

  /* ٣) السجلين بكل الأسباب اللي كود الهاتف بيكتبها */
  P.push(one(async () => {
    const x = await H.open(b, sv.url, { ls: H.base }), { p } = x; await sleep(700);
    const why = { a: await p.ev('Object.keys(ADHWHY)'), z: await p.ev('Object.keys(AZKWHY)') }, now = Date.now(), out = [];
    for (const w of why.a) for (const o of [{ file: 'qatami', sched: now - 36e5, start: now - 36e5 + 300, end: now - 34e5, dur: 200, why: w }, { file: 'custom/x', fb: 1, test: 1, sched: now - 36e5, start: now - 33e5, end: now - 33e5, dur: 0, why: w, ignored: 3, exact: false }]) out.push(await p.evaluate(o => window.__ev('adhanLogText')(JSON.stringify(o)), o));
    for (const o of [{ sched: now + 9e5 }, { sched: now - 9e5 }, { sched: now - 1e5, start: now - 1e5 }, { sched: now - 36e5, start: now - 36e5 }, { file: 'qatami', sched: now - 36e5, start: now - 36e5 + 12e4, end: now, dur: 61, why: 'end', ignored: 1 }, { sched: now - 36e5, start: now - 36e5 + 66e4, end: now, dur: 61, why: 'end', ignored: 2 }]) out.push(await p.evaluate(o => window.__ev('adhanLogText')(JSON.stringify(o)), o));
    ok(out.every(t => t && !BAD.test(t) && !/[a-z]/i.test(t)), 'سجل الأذان: ' + out.length + ' حالة كلهم كلام سليم', out.filter(t => !t || BAD.test(t) || /[a-z]/i.test(t)));
    ok(/لم يُشغَّل/.test(out[why.a.indexOf('silent') * 2 + 1]) && /تأخّر دقيقتين/.test(out[out.length - 2]) && /تأخّر ١١ دقيقة/.test(out[out.length - 1]) && /مرتين/.test(out[out.length - 1]) && /مرة واحدة/.test(out[out.length - 2]) && /لم يصل أصلًا/.test(out[out.length - 5]) && /لم يصل بعد/.test(out[out.length - 6]), 'والمعنى صح في كل حالة', out.slice(-6));
    ok(await p.evaluate(() => ['', '{', 'null', '{}'].every(s => window.__ev('adhanLogText')(s) === '')), 'سجل فاضي أو بايظ: من غير كلام');
    await p.ev(`(location.hash='#settings',1)`); await sleep(200); await p.ev(`(sgOpen('azkar'),1)`); await sleep(200); const zz = [];
    for (const w of why.z) { await p.evaluate(([w, t]) => { window.__R = Object.assign(window.__R || {}, { 'AwbahNative.azkLog': { log: JSON.stringify({ t, at: t, why: w }), nv: 3, nm: 15, ch: { 'awbah-pre': { snd: 0, imp: 3 } } } }) }, [w, now]); await p.ev('azkLogFetch()'); await sleep(20); zz.push(await txt(p, '#azkLog')) }
    ok(zz.every(t => t && !BAD.test(t) && !/[a-z]/i.test(t) && /صوت الإشعارات ٣ من ١٥/.test(t) && /مغلق من إعدادات الهاتف/.test(t)), 'سجل الأذكار: ' + zz.length + ' سبب', zz.filter(t => !t || /[a-z]/i.test(t)).concat(zz[0]));
    ok(!x.errs.length, 'السجلين: من غير أخطاء', x.errs); await x.ctx.close()
  }));

  /* ٤) صوت الأذكار من الهاتف: اختيار، تغيير، حذف بعد سؤال، وملف مش صوت */
  P.push(one(async () => {
    const x = await H.open(b, sv.url, { ls: H.base, init: `window.__n=0;window.__R={'AwbahNative.pickAdhan':()=>Promise.resolve({id:'custom/z'+(++window.__n),name:'صوت '+window.__n})}` }), { p } = x, dl = []; let yes = false; p.on('dialog', d => { dl.push(d.message()); yes ? d.accept() : d.dismiss() }); await sleep(700);
    await p.ev(`(location.hash='#settings',1)`); await sleep(200); await p.ev(`(sgOpen('azkar'),1)`); await sleep(200); await p.evaluate(() => document.querySelector('[data-srow="azsnd"]').click()); await sleep(150);
    await p.evaluate(() => [...document.querySelectorAll('#ssB [data-sso="custom"]')][0].click()); await sleep(100); await p.click('#ssB [data-azpick="s"]'); await sleep(200); await p.click('#ssB [data-azpick="m"]'); await sleep(200);
    ok(await p.ev(`PR.azCs==='custom/z1'&&PR.azCm==='custom/z2'`) && /🗑 الصباح: صوت [1١]/.test(await txt(p, '#ssB')), 'ملف للصباح وملف للمساء', await txt(p, '#ssB'));
    await p.click('#ssB [data-azpick="s"]'); await sleep(200); ok(dl.length === 1 && await p.ev(`PR.azCs==='custom/z1'`), 'الحذف بيسأل الأول، و«لا» بتسيبه', dl);
    yes = true; await p.click('#ssB [data-azpick="s"]'); await sleep(200); ok(await p.ev(`!PR.azCs`) && await p.evaluate(() => window.__calls.some(c => c[0] === 'AwbahNative.adhanRemove' && c[1].id === 'custom/z1')) && /\+ الصباح/.test(await txt(p, '#ssB')), 'و«نعم» بتحذف الملف من الهاتف');
    await p.evaluate(() => { window.__R['AwbahNative.pickAdhan'] = () => Promise.reject(Object.assign(Error('x'), { code: 'BADAUDIO' })) }); await p.click('#ssB [data-azpick="s"]'); await sleep(200); ok(/لا يعمل كصوت/.test(await p.evaluate(() => document.body.innerText)) && await p.ev(`!PR.azCs`), 'ملف مش صوت: رسالة'); ok(!x.errs.length, 'صوت الأذكار: من غير أخطاء', x.errs); await x.ctx.close()
  }));

  /* ٥) نوافذ الإعدادات: القيم الممنوعة ليها رسالة، والصوت المنطوق */
  for (const addr of ['m', 'f']) P.push(one(async () => {
    const x = await H.open(b, sv.url, { ls: { ...H.base, ui: { ...H.base.ui, addr }, rp: { on: true, id: 'salat', ev: 15 } } }), { p } = x; await sleep(700);
    const op = async id => { await p.evaluate(id => { const e = document.querySelector(`[data-srow="${id}"]`); if (e) e.click(); else window.__ev(`ssOpen('${id}')`) }, id); await sleep(120) };
    await p.ev(`(location.hash='#settings',1)`); await sleep(200); await op('sl'); ok(/حتى لا يتكرر الذكر نفسه/.test(await txt(p, '#ssB')), 'الذكر المتكرر شغّال: السبب مكتوب'); await p.evaluate(() => document.querySelectorAll('#ssB [data-ssb]').forEach(e => { if (e.dataset.ssb !== 'on' && e.classList.contains('on')) window.__ev(`(document.querySelector('#ssB [data-ssb="${e.dataset.ssb}"]').click(),1)`) })); await sleep(100); await p.evaluate(() => document.querySelector('#ssOk').click()); await sleep(200);
    const m = await p.evaluate(() => document.body.innerText); ok((addr === 'f' ? /اختاري صلاة واحدة على الأقل/ : /اختر صلاة واحدة على الأقل/).test(m) && !await p.isHidden('#ssOv'), 'من غير ولا صلاة: رسالة والنافذة مفتوحة (' + addr + ')'); await p.evaluate(() => document.querySelector('#ssNo').click()); await sleep(80);
    await op('tabs').catch(() => {}); if (!await p.isHidden('#ssOv')) { await p.evaluate(() => document.querySelectorAll('#ssB .sso.on').forEach(e => e.click())); await sleep(100) } await p.ev(`(ssClose(),1)`);
    ok(!x.errs.length, 'نوافذ الإعدادات: من غير أخطاء ' + addr, x.errs); await x.ctx.close()
  }));

  /* ٦) متصفح عادي من غير تطبيق: كل زرار هاتف بيقول السبب، مش بيسكت */
  P.push(one(async () => {
    const x = await H.open(b, sv.url, { ls: H.base, native: false }), { p } = x; await sleep(900); await p.ev(`(location.hash='#settings',1)`); await sleep(200); await p.ev(`(sgOpen('prayer'),1)`); await sleep(200);
    const e = await p.evaluate(() => { const e = document.querySelector('[data-tadhan]'); if (e) e.click(); return !!e }); await sleep(150); if (e) ok(/أندرويد فقط/.test(await txt(p, '#tadhanMsg')), 'جرّب الأذان في المتصفح', await txt(p, '#tadhanMsg')); await p.ev(`(PR.fsz='a',fszCheck(),1)`); await sleep(100); ok(/تعمل في تطبيق أندرويد/.test(await p.evaluate(() => document.body.innerText)), 'الشاشة الكاملة في المتصفح'); ok(!x.errs.length, 'المتصفح: من غير أخطاء', x.errs); await x.ctx.close()
  }));

  /* ٧) كارت الجاهزية: كل زرار «ضبط» بيفتح الحاجة بتاعته، والحالات الغريبة بتقول «تعذّر التحقق» */
  P.push(one(async () => {
    const x = await H.open(b, sv.url, { ls: H.base, init: `window.__R={'AwbahNative.silent':{silent:false,dnd:false,av:7},'AwbahNative.clockInfo':{auto:false,skew:-240000},'AwbahNative.adhanSched':()=>Promise.resolve({s:JSON.stringify({at:Date.now(),t:Date.now()+5e6,n:'العصر',ok:false,why:'deny',exact:false})})}` }), { p } = x; await sleep(700);
    await p.ev(`(location.hash='#settings',1)`); await sleep(200); await p.ev(`(sgOpen('prayer'),1)`); await until(p, () => document.querySelectorAll('#ptBatL .bl').length > 3); const t = await txt(p, '#ptBatL'); ok(!BAD.test(t) && /متأخرة ٤ دقائق/.test(t) && /المنبّهات والتذكيرات/.test(t), 'كارت الجاهزية بمشاكل', t);
    await p.evaluate(() => { window.__calls.length = 0; ['x', 't'].forEach(k => document.querySelector(`#ptBatL [data-batfix="${k}"]`).click()) }); await sleep(200); const c = await p.evaluate(() => window.__calls.map(c => c[0])); ok(c.includes('AwbahNative.exactSettings') && c.includes('AwbahNative.dateSettings'), 'زراير الضبط بتفتح إعدادات الهاتف', c);
    await p.evaluate(() => { window.__R = { 'AwbahNative.silent': () => Promise.reject(Error('x')), 'AwbahNative.clockInfo': () => Promise.reject(Error('x')), 'AwbahNative.adhanSched': { s: JSON.stringify({ at: 5, t: 5, ok: true }) } } }); await p.ev('batFill()'); await sleep(200); const u = await txt(p, '#ptBatL'); ok(!BAD.test(u) && /لم يؤكّد الهاتف جدولة الأذان القادم بعد/.test(u) && /تعذّر التحقق من ساعة الهاتف/.test(u) && !await p.evaluate(() => document.querySelector('#ptBat').classList.contains('ok')), 'الهاتف ما ردّش: بيتقال، والكارت مش أخضر', u);
    ok(!x.errs.length, 'الجاهزية: من غير أخطاء', x.errs); await x.ctx.close()
  }));

  await Promise.all(P); await b.close(); sv.close(); await H.done()
})();
