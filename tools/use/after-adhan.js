/* الأذان وقّف التلاوة وخلص: ترجع لوحدها من نفس الموضع (سورة، وتكرار الحفظ، والتطبيق في شاشة تانية). وما ترجعش لو المستخدم أوقفها أو قفلها،
   أو مؤقت الإيقاف خلص، أو كانت واقفة قبل الأذان (مكالمة)، أو اشتغل صوت تاني جوّه التطبيق */
const L = require('./lib.js'), { H } = L, { ok, sleep, until } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), B = H.wav(60);
  const x = await H.open(b, sv.url, { ls: { ...H.base, libRT: '{}' }, net: true, R: { 'AwbahNative.adhanState': { playing: true } } }), p = x.p;
  const tm = Array.from({ length: 31 }, (_, i) => ({ ayah: i, start_time: i * 1000, end_time: (i + 1) * 1000 })), C = { 'Access-Control-Allow-Origin': '*' };
  await x.ctx.route(u => !/^(127\.0\.0\.1|localhost)$/.test(new URL(u).hostname) && /^http/.test(u.toString()), async r => {
    const u = r.request().url(); if (/ayat_timing/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', headers: C, body: JSON.stringify(tm) }); if (!/\.mp3/.test(u)) return r.abort();
    const g = /bytes=(\d+)-(\d*)/.exec(r.request().headers().range || ''), a = g ? +g[1] : 0, z = g && g[2] ? Math.min(+g[2], B.length - 1) : B.length - 1;
    return r.fulfill({ status: g ? 206 : 200, headers: { ...C, 'Content-Type': 'audio/wav', 'Accept-Ranges': 'bytes', ...(g ? { 'Content-Range': `bytes ${a}-${z}/${B.length}` } : {}), 'Content-Length': String(z - a + 1) }, body: B.subarray(a, z + 1) }) });
  const st = async () => JSON.parse(await p.ev(`JSON.stringify({s:LP.it&&LP.it.s,m:LP.it&&LP.it.m,pl:!!(LP.el&&!LP.el.paused),t:LP.el?LP.el.currentTime:0,int:LP.intent})`)), pl = async () => (await st()).pl;
  const end = ms => p.evaluate(ms => window.__L.media.forEach(f => f({ a: 'adhanEnd', ms })), ms), adhan = async () => { await p.ev('LP.el.pause()'); await sleep(200) };
  await p.evaluate(() => { location.hash = '#listen' }); await sleep(400);
  const play = async () => { if (!await pl()) { await p.ev('LP.it?lsGo():0'); if (!await until(pl, 1500)) { await p.click('#lsList [data-lsi="66"]') } } return until(pl, 5000) };
  await p.click('#lsList [data-lsi="66"]'); ok(await until(pl, 5000), 'الملك اشتغلت'); await p.ev('(LP.el.currentTime=20,1)'); await sleep(300);
  await adhan(); let s = await st(); ok(!s.pl && s.int === 'pause' && s.t >= 20, 'الأذان وقّفها', s); await sleep(500); ok(!await pl(), 'ومش بترجع في نص الأذان'); const at = s.t; await end(900); ok(await until(pl, 3000), 'الأذان خلص: رجعت لوحدها'); s = await st(); ok(s.s === 67 && s.m === 'q' && s.t >= at - .05 && s.t < at + 3 && s.int === 'play', 'نفس السورة ومن نفس الموضع', [at, s]);
  await end(900); await sleep(200); ok(await pl(), 'رسالة تانية وهي شغالة: ولا حاجة');
  await p.evaluate(() => { location.hash = '#today' }); await sleep(300); await adhan(); await end(500); ok(await until(pl, 3000), 'وفي شاشة تانية'); 
  /* ما ترجعش */
  const no = async (t, f, ms = 900) => { ok(await play(), t + ': شغالة قبلها'); await f(); await end(ms); await sleep(450); ok(!await pl(), t + ': ما ترجعش', await st()) };
  await p.evaluate(() => { location.hash = '#listen' }); await sleep(300);
  await no('المستخدم أوقفها قبل الأذان', () => p.click('#lsPlay'));
  await no('أوقفها من الإشعار في نص الأذان', async () => { await adhan(); await p.evaluate(() => window.__L.media.forEach(f => f({ a: 'pause' }))) });
  await no('المؤقت خلص في نص الأذان', async () => { await p.ev('(LP.sleep={min:1,at:Date.now()+100},1)'); await adhan() }); ok(!await p.ev('!!LP.sleep'), 'والمؤقت اتقفل');
  await no('كانت واقفة قبل الأذان (مكالمة)', async () => { await adhan(); await sleep(2200) }, 300);
  await no('سبحة أو ذكر بالصوت اشتغل', async () => { await adhan(); await p.ev("(solo('au'),1)") });
  ok(await play(), 'قفلها: شغالة'); await adhan(); await p.evaluate(() => window.__L.media.forEach(f => f({ a: 'stop' }))); await end(900); await sleep(400); ok(!await p.ev('!!LP.it') && !await pl(), 'وقفلها في نص الأذان: ما ترجعش');
  /* التكرار الدائري في الحفظ */
  await p.ev('qLoad().then(()=>1)'); await p.ev("(Object.assign(LS.c,{r:'husary_r1',s:67,a:1,b:3,m:'h',ha:5,rr:1,gp:0,i:0,rep:1,d:today()}),lsSave(),location.hash='#hifz',1)"); await sleep(500); await p.ev('(rkStart(0),1)');
  ok(await until(pl, 6000), 'التكرار اشتغل'); await sleep(300); await adhan(); await end(900); ok(await until(pl, 3000) && (await st()).m === 'h', 'والتكرار بيرجع برضه', await st());
  ok(!x.errs.length, 'مفيش أخطاء', x.errs); await b.close(); H.done ? H.done() : process.exit()
})();
