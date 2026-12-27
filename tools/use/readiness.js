/* كارت الجاهزية بكل حالات الهاتف، والإحداثيات، والشهر والهجري والمناسبات، والإسكات، وسماع الأصوات */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch();
  const x = await H.open(b, sv.url, { ls: H.base, w: 390, h: 800, R: {} }), p = x.p; await sleep(400);
  const t1 = Date.now() + 40 * 60000;
  const good = { perm: 'granted', bat: { known: true, ignoring: true }, sl: { silent: false, dnd: false, muteUntil: 0, av: 7, al: true }, sc: { at: Date.now(), t: t1, n: 'العصر', ok: true, exact: true }, ci: { auto: true, skew: 100 } };
  const set = o => p.evaluate(o => {
    const R = window.__R; window.__st = o;
    R['LocalNotifications.checkPermissions'] = () => Promise.resolve({ display: window.__st.perm }); R['LocalNotifications.requestPermissions'] = () => Promise.resolve({ display: window.__st.perm });
    R['AwbahNative.batteryState'] = () => Promise.resolve(window.__st.bat); R['AwbahNative.silent'] = () => Promise.resolve(window.__st.sl);
    R['AwbahNative.adhanSched'] = () => Promise.resolve({ s: window.__st.sc ? JSON.stringify(window.__st.sc) : '' }); R['AwbahNative.clockInfo'] = () => window.__st.ci === 'bad' ? Promise.reject(new Error('x')) : Promise.resolve(window.__st.ci);
  }, o);
  await set(good); await p.evaluate(() => { location.hash = '#settings' }); await sleep(300); await p.ev(`sgOpen(document.querySelector('#v-settings .stgp[data-sg]'))`); await sleep(300);
  const names = await p.evaluate(() => (window.__calls || []).map(c => typeof c === 'string' ? c : c[0] || c.n || JSON.stringify(c)).filter(s => /bat/i.test(s)).slice(0, 5)); console.log('نداءات البطارية:', names);
  const card = async () => { await p.ev('batFill()'); await sleep(60); return p.evaluate(() => ({ ok: document.querySelector('#ptBat').classList.contains('ok'), t: [...document.querySelectorAll('#ptBatL .bl')].map(e => (e.classList.contains('ok') ? '✓ ' : e.classList.contains('uk') ? '؟ ' : '! ') + e.querySelector('span').innerText + (e.querySelector('button') ? ' [' + e.querySelector('button').textContent + ']' : '')) })) };
  let c = await card(); console.log(c); ok(c.ok && c.t.length === 5 && c.t.every(s => s[0] === '✓'), 'كله تمام: الكارت أخضر', c);
  const cases = [
    ['إشعارات ممنوعة', { perm: 'denied' }, /! الإشعارات غير مسموح بها.*\[السماح\]/], ['البطارية مقيّدة', { bat: { known: true, ignoring: false } }, /! الهاتف يقيّد البطارية.*\[ضبط\]/], ['البطارية مش معروفة', { bat: { known: false } }, /؟ تعذّر التحقق من قيود البطارية/],
    ['صامت', { sl: { silent: true, dnd: false, av: 7 } }, /! الهاتف على الصامت أو الاهتزاز/], ['عدم الإزعاج ويسمح بالمنبهات', { sl: { silent: true, dnd: true, al: true, av: 7 } }, /فلن يُسمع إلا أذان الفجر$/], ['عدم الإزعاج ومن غير منبهات', { sl: { silent: true, dnd: true, al: false, av: 7 } }, /ولا يسمح بالمنبهات/], ['صوت المنبه صفر', { sl: { silent: false, av: 0 } }, /صوت المنبه في هاتفك صفر/],
    ['مُسكَت', { sl: { silent: false, av: 7, muteUntil: Date.now() + 20 * 60000 } }, /! الأذان مُسكَت حتى .*\[إلغاء الإسكات\]/], ['منبه دقيق ممنوع', { sc: { at: 1, t: t1, n: 'العصر', ok: false, why: 'deny', exact: false } }, /! لم يُسمح لأوبة بـ«المنبّهات والتذكيرات»، فقد يتأخر أذان العصر .*\[السماح\]/],
    ['لسه ما اتجدولش', { sc: null }, /؟ لم يؤكّد الهاتف جدولة الأذان بعد/], ['مفيش مواقيت', { sc: { at: 1, t: 0, ok: false, why: 'noev' } }, /! لا توجد مواقيت قادمة/], ['فشل', { sc: { at: 1, t: 0, ok: false, why: 'err' } }, /! تعذّرت جدولة الأذان/], ['كله مطفي', { sc: { at: 1, t: 0, ok: false, why: 'off' } }, /أذان كل الصلوات القادمة مُطفأ/],
    ['الساعة متقدمة ٥ دقايق', { ci: { auto: false, skew: 300000 } }, /ساعة الهاتف متقدمة ٥ دقائق عن الوقت الصحيح، والأذان يتبع ساعة الهاتف فيسبق بقدرها\. الوقت مضبوط يدويًا/], ['متأخرة دقيقتين', { ci: { auto: true, skew: -120000 } }, /متأخرة دقيقتين .* فيتأخر بقدرها \[ضبط\]/], ['يدوي ومظبوطة', { ci: { auto: false, skew: 5 } }, /مضبوط يدويًا، والأذان يتبع/], ['الساعة مش معروفة', { ci: 'bad' }, /؟ تعذّر التحقق من ساعة الهاتف/]];
  for (const [n, o, re] of cases) { await set({ ...good, ...o }); c = await card(); const okk = c.t.some(s => re.test(s)) && !/undefined|NaN|null/.test(c.t.join()); const green = c.ok; const allow = n === 'كله مطفي'; if (!okk || (green && !allow)) ok(false, n, c); else ok(true, n) }
  /* الأذان مطفي */
  await p.ev(`(()=>{PR.adhan=false;savePR()})()`); await set({ ...good, sc: null }); c = await card(); ok(c.t.some(s => /الأذان مُطفأ في الإعدادات/.test(s)) && c.ok, 'الأذان مطفي باختياره: مش خطأ', c); await p.ev(`(()=>{PR.adhan=true;savePR()})()`);
  /* الأزرار */
  await set({ ...good, perm: 'denied' }); await card(); await p.evaluate(() => { window.__calls.length = 0; document.querySelector('[data-batfix="n"]').click() }); await sleep(200); ok(await p.evaluate(() => /notifSettings/.test(JSON.stringify(window.__calls))), 'إذن مرفوض قبل كده: بيفتح إعدادات الإشعارات');
  await set({ ...good, sl: { silent: false, av: 7, muteUntil: Date.now() + 20 * 60000 } }); await card(); await p.evaluate(() => { window.__calls.length = 0; document.querySelector('#ptBatL [data-mute]').click() }); await sleep(150); ok(await p.evaluate(() => /mute.*"min":0/.test(JSON.stringify(window.__calls))), 'إلغاء الإسكات'); await sleep(100);
  ok(/صامت حتى/.test(await p.evaluate(() => document.querySelector('#ptMuteS').textContent)), 'سطر الإسكات في الإعدادات');
  await set(good);
  /* خط العرض والطول بإيده */
  await p.evaluate(() => { location.hash = '#qibla' }); await sleep(300);
  await p.selectOption('#ptCity', { label: 'مدينة أخرى (أكتب إحداثياتها)' }).catch(async () => { const o = await p.evaluate(() => [...document.querySelector('#ptCity').options].slice(-3).map(o => o.textContent + '=' + o.value)); console.log(o); await p.selectOption('#ptCity', { index: await p.evaluate(() => document.querySelector('#ptCity').options.length - 1) }) }); await sleep(200);
  const vis = await p.isVisible('#ptLat'); ok(vis, 'خانات الإحداثيات ظهرت');
  if (vis) { await p.fill('#ptLat', '95'); await p.dispatchEvent('#ptLat', 'change'); await sleep(80); ok(/خط العرض رقم/.test(await p.evaluate(() => document.querySelector('#toast').textContent)) && await p.ev('Math.abs(PR.lat)<=90'), 'خط عرض ٩٥: مرفوض برسالة'); await p.fill('#ptLat', '21.42'); await p.dispatchEvent('#ptLat', 'change'); await sleep(100); await p.fill('#ptLng', '39.83'); await p.dispatchEvent('#ptLng', 'change'); await sleep(150); ok(await p.ev('PR.lat===21.42&&PR.lng===39.83&&PR.city==="مكاني"'), 'إحداثيات صح', await p.ev('[PR.lat,PR.lng,PR.city]')) }
  /* الشهر والهجري والمناسبات */
  await p.evaluate(() => { location.hash = '#alarms' }); await sleep(300);
  for (const id of ['mtBox', 'hcalBox']) await p.evaluate(id => { const e = document.getElementById(id); for (let n = e; n; n = n.parentElement) if (n.tagName === 'DETAILS') n.open = true }, id); await sleep(300);
  const mt = await p.evaluate(() => [document.querySelectorAll('#mtWrap tbody tr:not(.hsep)').length, document.querySelectorAll('#mtWrap .hsep').length, document.querySelectorAll('#mtWrap .tdy').length, document.querySelector('#mtTitle').textContent]); const [Y0, M0] = L.kd(0).split('-').map(Number), D0 = new Date(Date.UTC(Y0, M0, 0)).getUTCDate(); ok(mt[0] === D0 && mt[1] >= 1 && mt[2] === 1, 'مواقيت الشهر: كل أيامه (' + D0 + ')', mt);
  const nav = await p.evaluate(() => [...document.querySelectorAll('#mtBox button,#hcalBox button')].map(b => b.outerHTML.slice(0, 90))); console.log(nav);
  const hc = await p.evaluate(() => [document.querySelectorAll('#hcGrid .hc:not(.e)').length, document.querySelectorAll('#hcGrid .t').length, document.querySelector('#hcTitle').textContent]); ok(hc[0] >= 29 && hc[0] <= 30 && hc[1] === 1, 'الهجري', hc);
  await p.evaluate(() => { location.hash = '#tadhkirat' }); await sleep(300); await p.evaluate(() => { document.getElementById('ocBox').open = true }); await sleep(300);
  const oc = await p.evaluate(() => [...document.querySelectorAll('#ocList .ocard')].map(e => e.innerText.replace(/\s+/g, ' ')));
  const expected = await p.ev("OCC.map(o => NUM(o[2]))");
  ok(oc.length === 13 && expected.length === oc.length && expected.every(name => oc.filter(row => row.startsWith(name + ' ')).length === 1)
    && oc.every(row => /صحيح مسلم|صحيح البخاري|سنن أبي داود/.test(row))
    && !oc.some(row => /المولد النبوي|رأس السنة الهجرية|الإسراء والمعراج/.test(row)), 'مواسم الطاعات ومصادرها', oc);
  console.log(oc.slice(0, 4)); await p.evaluate(() => { location.hash = '#alarms' }); await sleep(300);
  for (let i = 0; i < 14; i++) { await p.evaluate(() => { const b = document.querySelectorAll('#mtBox button'); b[b.length - 1].click(); const h = document.querySelectorAll('#hcalBox button'); h[h.length - 1].click() }); await sleep(15) } const m2 = await p.evaluate(() => [document.querySelectorAll('#mtWrap tbody tr:not(.hsep)').length, document.querySelector('#mtTitle').textContent, document.querySelectorAll('#hcGrid .hc:not(.e)').length, document.querySelector('#hcTitle').textContent]); ok(m2[0] >= 28 && m2[2] >= 29 && !/undefined|NaN/.test(m2.join()), 'بعد ١٤ شهر قدّام', m2);
  ok(!x.errs.length,'من غير أخطاء في الكود',x.errs); await b.close(); sv.close(); await H.done()
})();
