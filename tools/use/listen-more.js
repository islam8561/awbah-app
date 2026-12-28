/* التلاوة والحفظ والتكرار: الحالات النادرة. النت قطع في نص السورة، قارئ من غير توقيت، تكرار المقطع كله، تغيير السورة والتوقيت لسه بيتحمّل،
   سحب الشريط قبل ما السورة تتحمّل، نفس السورة في «سور متتابعة»، والأزرار من بره الصفحة (ورد التلاوة، المصحف). بالصيغتين */
const L = require('./lib.js'), { H } = L, { ok, sleep, until } = H;
(async () => {
  const b = await H.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const run = async (addr) => {
    const f = addr === 'f', n = f ? ' (مؤنث)' : '', sv = await H.serve(process.env.WWW || H.NEW, 0), W = { long: H.wav(40), short: H.wav(1.2) };
    let mode = 'long', tmMode = 'ok', slow = 0;
    const x = await H.open(b, sv.url, { ls: { ...H.base, ui: { ...H.base.ui, addr }, libRT: '{}' }, net: true, R: {} }), p = x.p;
    const tm = Array.from({ length: 8 }, (_, i) => ({ ayah: i, start_time: i * 1000, end_time: (i + 1) * 1000 })), CO = { 'Access-Control-Allow-Origin': '*' };
    await x.ctx.route(u => !/^(127\.0\.0\.1|localhost)$/.test(new URL(u).hostname) && /^http/.test(u.toString()), async r => {
      const u = r.request().url();
      if (/ayat_timing/.test(u)) { if (slow) await sleep(slow); if (tmMode === 'cut') return r.abort(); return r.fulfill({ status: 200, contentType: 'application/json', headers: CO, body: tmMode === 'none' ? '[]' : JSON.stringify(tm) }) }
      if (!/\.mp3/.test(u) || mode === 'cut') return r.abort();
      const B = W[mode], rg = /bytes=(\d+)-(\d*)/.exec(r.request().headers().range || ''), a = rg ? +rg[1] : 0, z = rg && rg[2] ? Math.min(+rg[2], B.length - 1) : B.length - 1;
      return r.fulfill({ status: rg ? 206 : 200, headers: { ...CO, 'Content-Type': 'audio/wav', 'Accept-Ranges': 'bytes', ...(rg ? { 'Content-Range': `bytes ${a}-${z}/${B.length}` } : {}), 'Content-Length': String(z - a + 1) }, body: B.subarray(a, z + 1) })
    });
    const st = () => p.ev(`JSON.stringify({s:LP.it&&LP.it.s,m:LP.it&&LP.it.m,pl:!!(LP.el&&!LP.el.paused),t:LP.el?LP.el.currentTime:0,int:LP.intent,msg:LP.msg,run:LP.pl,h:LP.hz&&{c:LP.hz.cur,rep:LP.hz.rep,rd:LP.hz.round}})`).then(JSON.parse);
    const txt = s => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.trim() : '' }, s);
    const toastT = () => p.evaluate(() => { const t = document.querySelector('#toast'); return t && !t.hidden ? t.textContent.trim() : '' });
    const chg = async (s, v) => { await p.fill(s, v); await p.dispatchEvent(s, 'change'); await sleep(60) };
    await p.evaluate(() => { location.hash = '#listen' }); await sleep(500);
    /* سحب الشريط قبل ما السورة تتحمّل: بتبدأ من مكان السحب */
    if (!f) {
      await p.click('#lsList [data-lsi="0"]'); ok(await until(async () => (await st()).pl), 'السورة اشتغلت');
      await p.evaluate(() => { const e = document.querySelector('#lsSeek'); e.value = 500; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })) }); await sleep(200);
      ok(Math.abs((await st()).t - 20) < 2, 'سحب الشريط لنصه: راح لنص السورة', (await st()).t);
      /* نفس السورة الشغالة في «سور متتابعة»: من أولها، من غير تحميل تاني */
      await p.click('#lsSl'); await sleep(80); await p.selectOption('#nlA', '1'); await p.selectOption('#nlB', '1'); await p.click('#nlGo'); await sleep(250);
      let s = await st(); ok(s.pl && s.s === 1 && s.t < 3 && s.run && s.run.a === 1, 'السورة الشغالة نفسها متتابعة: من أولها', s);
      ok(/سورة الفاتحة/.test(await p.ev('nlTxt()')), 'واسمها مكتوب', await p.ev('nlTxt()'));
      await p.click('#lsSl'); await sleep(80); await p.selectOption('#nlB', '3'); await p.click('#nlGo'); await sleep(200); ok(/من سورة الفاتحة إلى سورة آل عمران/.test(await p.ev('nlTxt()')), 'من سورة لسورة: مكتوبة', await p.ev('nlTxt()'));
      await p.evaluate(() => { const b = document.querySelector('[data-nlx]'); if (b) b.click() }); await sleep(100); ok(!(await st()).run && (await st()).pl, '«إلغاء» المتتابعة: الصوت مكمّل والمتتابعة اتلغت', await st());
      /* النت قطع في نص السورة وبعدين رجع: «تشغيل» بيكمّل */
      await p.click('#lsPlay'); await sleep(150);
    }
    mode = 'cut'; await p.click('#lsList [data-lsi="20"]'); ok(await until(async () => !!(await st()).msg, 9000), 'النت مقطوع: رسالة' + n, await st());
    await x.ctx.setOffline(true); await p.click('#lsList [data-lsi="21"]'); ok(await until(async () => /لا يوجد اتصال/.test((await st()).msg), 9000), 'والهاتف من غير نت: الرسالة بتقول كده' + n, (await st()).msg);
    ok((await st()).msg.includes(f ? 'احفظي السورة وأنتِ متصلة' : 'احفظ السورة وأنت متصل'), 'وبالصيغة الصح' + n, (await st()).msg);
    await x.ctx.setOffline(false); mode = 'long'; await p.click('#lsPlay'); ok(await until(async () => { const s = await st(); return s.pl && s.s === 22 && !s.msg }, 6000), 'رجع النت: «تشغيل» بيشغّلها' + n, await st());
    /* الحفظ والتكرار: قارئ من غير توقيت، نت مقطوع، تكرار المقطع كله */
    await p.ev("(LS.c.m='h',LS.c.r='husary_r1',LS.c.d=today(),RKV.mo=1,lsSave(),1)"); await p.evaluate(() => { location.hash = '#hifz' }); await sleep(400);
    tmMode = 'none'; await p.selectOption('#rkS', '114'); await sleep(100); await p.click('#rkGo [data-rkgo]'); ok(await until(async () => /توقيت الآيات غير متوفر/.test(await toastT())), 'سورة من غير توقيت: رسالة' + n, (await st()).msg);
    ok((await st()).msg.includes(f ? 'فاختاري قارئًا' : 'فاختر قارئًا'), 'وبالصيغة الصح' + n);
    tmMode = 'cut'; await x.ctx.setOffline(true); await p.selectOption('#rkS', '113'); await sleep(100); await p.click('#rkGo [data-rkgo]'); ok(await until(async () => /لا يوجد اتصال/.test((await st()).msg)), 'والنت مقطوع: رسالة' + n, (await st()).msg); await x.ctx.setOffline(false); tmMode = 'ok';
    /* مقطع آيتين مرتين كله */
    await p.selectOption('#rkS', '112'); await sleep(100); await chg('#rkA', f ? '3' : '٣'); await chg('#rkB', f ? '4' : '٤'); await p.click('[data-rkn="ha:1"]'); await sleep(50); await p.click('[data-rkn="rr:2"]'); await sleep(50); await p.click('#rkGo [data-rkgo]');
    ok(await until(async () => { const h = (await st()).h; return h && h.c === 3 && h.rd === 1 && (await st()).pl }), 'المقطع بدأ من ٣' + n, await st());
    ok(await until(async () => { const h = (await st()).h; return h.c === 4 }, 3000), 'وراح للـ٤' + n); ok(await until(async () => { const h = (await st()).h; return h.c === 3 && h.rd === 2 }, 3000), 'وأعاد المقطع كله' + n, (await st()).h);
    ok(await until(async () => !(await st()).pl, 5000), 'ووقف بعد المرتين' + n, await st());
    if (!f) {
      /* التوقيت لسه بيتحمّل والمستخدم غيّر السورة: ما يبدأش فوق اختياره */
      slow = 700; await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('tm:')).forEach(k => localStorage.removeItem(k)));
      await p.click('#rkX'); await sleep(150);
      await p.selectOption('#rkS', '110'); await sleep(80); await p.click('#rkGo [data-rkgo]'); await sleep(150); await p.selectOption('#rkS', '109'); await sleep(1100); ok(!(await st()).pl && await p.evaluate(() => document.querySelector('#rkS').value) === '109', 'غيّر السورة والتوقيت بيتحمّل: ما اشتغلش غيرها', await st());
      /* والمستخدم خرج من الصفحة قبل ما الرد يوصل: الرسالة بتوصله */
      tmMode = 'cut'; await p.click('#rkGo [data-rkgo]'); await sleep(100); await p.evaluate(() => { location.hash = '#adhkar' }); ok(await until(async () => /تعذّر تحميل توقيت الآيات/.test(await toastT()), 3000), 'خرج من الصفحة والتحميل فشل: رسالة', await toastT()); slow = 0; tmMode = 'ok';
      /* من المصحف: «حفظ» آية = تتكرر ٥، و«استمع» = لآخر السورة */
      await p.evaluate(() => { location.hash = '#quran' }); await p.waitForFunction(() => window.__ev('!!M.data&&!!Q.data')); await sleep(300);
      await p.ev('hzFromAyah(QM.SL[112][0]+1,1)'); ok(await until(async () => { const s = await st(); return s.pl && s.s === 112 && s.h.c === 2 }), 'من المصحف: حفظ آية', await st()); await sleep(200); ok(await p.ev('S.view') === 'hifz' && await p.ev('LP.hz.ra') === 5 && await p.ev('LP.hz.a===2&&LP.hz.b===2&&LS.c.ha===5'), 'الآية دي بس، ٥ مرات', await p.ev('JSON.stringify(LS.c)'));
      await p.click('#rkPl'); await sleep(100); await p.evaluate(() => { location.hash = '#quran' }); await sleep(300); await p.ev('hzFromAyah(QM.SL[112][0]+2,0)'); ok(await until(async () => { const s = await st(); return s.pl && s.h && s.h.c === 3 }), 'من المصحف: استمع من آية', await st()); ok(await p.ev('S.view') === 'quran' && await p.ev('LP.hz.b') === 4 && await p.ev('LS.c.b') === 2, 'وفضلنا في المصحف، ولآخر السورة', await p.ev('[S.view,LP.hz.b]'));
      ok(await p.evaluate(() => { const m = document.querySelector('#lsMini'); return !!m && !m.hidden && /الإخلاص/.test(m.textContent) }), 'والشريط الصغير مكتوب فيه السورة', await txt('#lsMini'));
      await p.click('#lsMini'); await sleep(350); ok(await p.ev('S.view') === 'listen', 'لمس الشريط: صفحة الاستماع'); await p.click('#lsMini [data-lsstop]').catch(() => p.ev('lsStopAll()')); await sleep(100); ok(!(await st()).pl, 'والإيقاف وقف');
      /* قارئ مالوش أي سورة من المختار في «سور متتابعة» */
      await p.click('#lsMode [data-lsm="q"]'); await sleep(100); await p.ev(`(()=>{NL.a=2;NL.b=2;LS.r='refaat_r1';nlGo()})()`); await sleep(150); ok(/لا توجد تلاوة لهذه السور/.test(await txt('#nlM')) || await p.ev(`lsItems('q').some(i=>i.s===2)`), 'سور مش عند القارئ: رسالة', await txt('#nlM'));
    }
    ok(!x.errs.length, 'من غير أخطاء في الكود' + n, x.errs); await x.ctx.close(); sv.close()
  };
  await Promise.all([run('m'), run('f')]); await b.close(); H.done()
})();
