/* الهاتف أو النت بيردّ متأخر، والمستخدم غيّر رأيه أو ضغط مرتين في النص: اختياره الجديد هو اللي يفضل، ومفيش حاجة تتفتح أو تتقفل من نفسها.
   (٢٣ ديسمبر ٢٠٢٦، من قراية كل دالة بتستنى في التطبيق): الموقع التلقائي بعد مدينة باليد، قفل المشاركة والصورة بتتجهز، ضغطتين على «مشاركة»، كارت الأذان،
   «الحفظ والتكرار» وصوت تاني اشتغل، الورد المشترك والنافذة اتقفلت، حفظ اقتباس صورة، إضافة كتاب كبير، و«آية اليوم» وبياناتها لسه بتتحمّل */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), only = process.argv[2] ? process.argv[2].split(',') : null, PDF = await L.mkpdf(b, 8);
  const T = [], part = (n, f, o = {}) => { if (!only || only.some(k => n.includes(k))) T.push([n, f, o]) }, run = async ([n, f, o]) => { let x; const R = [], k = (c, t, v) => R.push([c, n + ': ' + t, v]); try { x = await H.open(b, sv.url, { w: 390, h: 800, net: !!o.net, ls: { ...H.base, ...(o.ls || {}) }, init: o.init, R: o.R || {} }); x.p.dl = []; x.p.on('dialog', d => { x.p.dl.push(d.message()); d.accept().catch(() => { }) }); await f(k, x.p, x); k(!x.errs.length, 'من غير أخطاء', x.errs.slice(0, 3)) } catch (e) { k(false, 'CRASH', String(e && e.stack || e).slice(0, 700)) } if (x) await x.ctx.close(); R.forEach(r => ok(...r)) };
  const PR = p => p.ev('JSON.stringify({city:PR.city,cc:PR.cc,lat:PR.lat,gps:PR.gps})').then(JSON.parse), toast = p => p.evaluate(() => { const t = document.querySelector('#toast'); return t && !t.hidden ? t.textContent : '' }), go = async (p, h) => { await p.evaluate(h => { location.hash = h }, h); await sleep(300) };
  /* رد مؤجّل: __w[اسم] بتخلّص المستنّي */
  const LATE = `window.__w={};const late=(n,v)=>()=>new Promise((ok,no)=>{(window.__w[n]=window.__w[n]||[]).push({ok:x=>ok(x===undefined?v:x),no:m=>no(Error(m||'timeout'))})});window.__R=window.__R||{};`, wait = (p, n, k = 1) => H.until(() => p.evaluate(([n, k]) => (window.__w[n] || []).length >= k, [n, k]), 7000), rep = (p, n, i = 0, how = 'ok', v) => p.evaluate(([n, i, how, v]) => { window.__w[n][i][how](v === null ? undefined : v) }, [n, i, how, v === undefined ? null : v]);
  const GPS = LATE + `__R['Geolocation.checkPermissions']={coarseLocation:'granted'};__R['Geolocation.getCurrentPosition']=late('geo',{coords:{latitude:24.7136,longitude:46.6753}});`;

  part('الموقع بزرار واحد، والاسم على الهاتف فقط', async (ok,p)=>{
    await go(p,'#qibla');
    ok(!/تحسين دقة|بدقة أعلى/.test(await p.innerText('#qbSet')),'من غير اختيار «دقة»: زرار واحد');await p.click('#qbSet [data-gps]');
    ok(await H.until(()=>p.isVisible('#geoEdit'),5000),'ظهرت أدوات الاسم');
    const q=await p.evaluate(()=>window.__calls.filter(c=>c[0].startsWith('Geolocation.')));
    ok(q.some(([k,v])=>k.endsWith('requestPermissions')&&v.permissions.includes('location')),'إذن الدقة باختيار المستخدم',q);
    ok(q.some(([k,v])=>k.endsWith('getCurrentPosition')&&v.maximumAge===0&&v.enableHighAccuracy),'قراءة جديدة دقيقة',q);
    const times=()=>p.ev('JSON.stringify(ptimes(today()))'),before=await times();
    ok(await H.until(()=>p.ev("geoLabel()==='بني مزار، مركز بني مزار، محافظة المنيا'"),5000),'سقط الجزء التالف، والاسم من القائمة المرفقة',await p.ev('geoLabel()'));
    ok(await p.ev('natRules().lat===28.4964 && natRules().lng===30.8003'),'الإحداثيات الأدق لجدول الهاتف');
    await p.click('#geoEdit summary');await p.fill('#geoAlias','صندفا');await p.click('[data-area-edit="save"]');
    ok(await p.ev('natPrayerData().city')==='صندفا'&&before===await times(),'تغيير الاسم وحده في الودجت والإشعار');
    ok(await p.ev('!/(صندفا|28[.]496|30[.]800)/.test(localStorage.getItem("prayer"))'),'الاسم والإحداثيات الدقيقة خارج الإعدادات المشتركة');
    ok(await p.ev('geoRestore().alias')==='صندفا','استعادة الاسم محليًا');
    await p.click('#geoEdit summary');await p.click('[data-area-edit="reset"]');
    ok(await p.ev('natPrayerData().city')==='بني مزار','العودة للاسم التلقائي');
    await p.click('#geoEdit summary');const near=await p.locator('[data-area-pick]').allInnerTexts();await p.click('[data-area-pick] >> nth=0');
    ok(near.length>1&&await p.ev('natPrayerData().city')===near[0]&&before===await times(),'اختيار مكان قريب بضغطة، والمواقيت كما هي',near);
    await p.selectOption('#ptCC','sa');
    ok(await p.ev('localStorage.getItem("geoDevice")===null'),'الاختيار اليدوي يمسح نقطة الهاتف')
  },{R:{'Geolocation.checkPermissions':{coarseLocation:'granted',location:'prompt'},
    'Geolocation.requestPermissions':{coarseLocation:'granted',location:'granted'},
    'Geolocation.getCurrentPosition':{coords:{latitude:28.49643,longitude:30.80032,accuracy:16}},
    'AwbahNative.areaName':{name:'البهنسا الغربية وكفر المنصÙ، مركز بني مزار، محافظة المنيا'}}});
  part('اسم القرية للعرض فقط', async (ok, p) => {
    await go(p, '#qibla'); await p.click('[data-gps]'); await wait(p, 'geo');
    await rep(p, 'geo', 0, 'ok', {coords:{latitude:28.4964,longitude:30.8003}});
    ok(await wait(p, 'area'), 'بدأ طلب اسم المنطقة');
    const prior=await PR(p);
    ok(prior.city==='بني مزار' && prior.gps===1, 'المدينة متاحة قبل رد الخدمة', prior);
    await rep(p, 'area', 0, 'ok', {name:'صندفا، بني مزار، المنيا'}); await sleep(250);
    ok((await p.innerText('#qbSet')).includes('صندفا، بني مزار، المنيا'), 'ظهر اسم القرية مع المركز');
    ok(await p.ev('natPrayerData().city')==='صندفا', 'اسم قصير للودجت');
    ok(JSON.stringify(prior)===JSON.stringify(await PR(p)) && !(await p.evaluate(()=>localStorage.getItem('prayer'))).includes('صندفا'), 'حُفظت نفس الإحداثيات دون اسم المنطقة');
    await p.click('[data-gps]'); await wait(p, 'geo', 2); await rep(p, 'geo', 1); await wait(p,'area',2);
    await p.selectOption('#ptCC','tr'); await sleep(150); const selected=await PR(p);
    await rep(p,'area',1,'ok',{name:'اسم متأخر'}); await sleep(200);
    ok(selected.gps===0 && await p.ev('geoLabel()')===selected.city, 'الرد المتأخر لا يغيّر الاختيار اليدوي');
  }, { init: GPS + `__R['AwbahNative.areaName']=late('area',{});` });
  part('الموقع بيتحدّث وهو بيختار مدينة', async (ok, p) => {
    ok(await wait(p, 'geo'), 'الهاتف بيدوّر'); await go(p, '#qibla'); await p.selectOption('#ptCC', 'sa'); await sleep(150); const V = await p.evaluate(() => [...document.querySelector('#ptCity').options].map(o => o.value)); await p.selectOption('#ptCity', V.find(v => /المدينة/.test(v))); await sleep(200); const m = await PR(p); ok(m.gps === 0 && /المدينة/.test(m.city), 'اختار المدينة المنورة باليد', m);
    await rep(p, 'geo'); await sleep(400); const n = await PR(p); ok(n.city === m.city && n.gps === 0 && n.lat === m.lat, 'والهاتف ردّ بعدها: اختياره هو اللي يفضل', n)
  }, { ls: { prayer: { ...H.base.prayer, gps: 1 } }, init: GPS });
  part('«حدّد موقعي» وبعدها مدينة باليد', async (ok, p) => {
    await go(p, '#qibla'); await p.click('[data-gps]'); await wait(p, 'geo'); ok(/جارٍ تحديد موقعك/.test(await p.innerText('#qbSet')), 'بيقول إنه بيدوّر'); await p.selectOption('#ptCC', 'tr'); await sleep(150); const m = await PR(p); ok(!/جارٍ تحديد/.test(await p.innerText('#qbSet')), 'اختار باليد: الرسالة راحت');
    await rep(p, 'geo', 0, 'no'); await sleep(300); ok(!/تعذّر تحديد/.test(await p.innerText('#qbSet')), 'والبحث فشل بعدها: مفيش رسالة فشل على اختياره', await p.innerText('#qbSet')); ok((await PR(p)).city === m.city, 'والمدينة زي ما هي');
    await p.click('[data-gps]'); await wait(p, 'geo', 2); await rep(p, 'geo', 1); await sleep(300); const n = await PR(p); ok(n.gps === 1 && n.city === 'الرياض' && /تم تحديد موقعك/.test(await p.innerText('#qbSet')), 'و«حدّد موقعي» من جديد: شغّال', n)
  }, { init: GPS });
  part('أول تشغيل، بيختار والبحث فشل', async (ok, p) => {
    ok(await H.until(() => p.isVisible('#geoOv'), 8000), 'نافذة الموقع ظهرت'); await p.click('#geoGo'); await wait(p, 'geo'); await p.click('#geoMan'); await sleep(150); ok(await p.evaluate(() => !document.querySelector('#geoGo').disabled), 'و«حدّد موقعي» يرجع يتضغط'); await p.selectOption('#geoCC', 'tr'); await sleep(100); const at = () => p.evaluate(() => [document.querySelector('#geoCC').value, document.querySelector('#geoCity').value].join('|')), c0 = await at();
    await rep(p, 'geo', 0, 'no'); await sleep(400); ok(await at() === c0, 'اللي اختاره من القايمة ما يتغيّرش', [c0, await at()]); await p.click('#geoSave'); await sleep(200); const m = await PR(p); ok(!await p.isVisible('#geoOv') && m.cc === 'tr' && m.gps === 0, 'وحفظ', m)
  }, { ls: { prayer: {} }, init: GPS });
  part('أول تشغيل، حفظ والبحث نجح بعدها', async (ok, p) => {
    await H.until(() => p.isVisible('#geoOv'), 8000); await p.click('#geoGo'); await wait(p, 'geo'); await p.click('#geoMan'); await sleep(150); await p.selectOption('#geoCC', 'tr'); await sleep(100); await p.click('#geoSave'); await sleep(200); const m = await PR(p); await rep(p, 'geo'); await sleep(400); const n = await PR(p); ok(n.city === m.city && n.gps === 0, 'اختياره يفضل', [m, n])
  }, { ls: { prayer: {} }, init: GPS });

  const SH = LATE + `window.__sh=[];window.__open=0;__R['Share.share']=a=>{if(window.__open)return Promise.reject(Error("Can't share while sharing is in progress"));window.__open=1;window.__sh.push(a);return new Promise(r=>{window.__done=()=>{window.__open=0;r({})}})};__R['Filesystem.writeFile']=a=>window.__slowf?late('file',{uri:'file:///c/'+a.path})():Promise.resolve({uri:'file:///c/'+a.path});`, nsh = p => p.evaluate(() => window.__sh.length);
  part('قفل المشاركة والصورة بتتجهز', async (ok, p) => {
    await go(p, '#quran'); await p.waitForFunction(() => window.__ev('!!M.data&&!!Q.data'), 0, { timeout: 9000 }); await p.evaluate(() => { window.__slowf = 1 }); await p.ev('(shOpen(shAyah(QM.SL[2][0]+254)),1)'); await p.waitForFunction(() => window.__ev('SHCV&&SHCV.k===shKey()'), 0, { timeout: 9000 }); await p.click('#shGo'); ok(await wait(p, 'file'), 'الصورة بتتكتب'); await p.click('#shX'); await sleep(100); ok(!await p.isVisible('#shOv'), 'وقفل النافذة');
    await p.ev('(shOpen(shAyah(QM.SL[112][0])),1)'); await sleep(200); await rep(p, 'file'); await sleep(400); ok(await nsh(p) === 0, 'نافذة الهاتف ما تفتحش بعد ما قفل', await p.evaluate(() => window.__sh)); ok(await p.isVisible('#shOv'), 'واللي فتحها بعدها لسه مفتوحة');
    await p.waitForFunction(() => window.__ev('SHCV&&SHCV.k===shKey()'), 0, { timeout: 9000 }); ok(await p.evaluate(() => !document.querySelector('#shGo').disabled && !document.querySelector('#shMsg').textContent), 'وزرارها شغّال ومن غير رسالة قديمة', await p.innerText('#shMsg')); await p.click('#shGo'); await wait(p, 'file', 2); await rep(p, 'file', 1); await sleep(300); ok(await nsh(p) === 1, 'وبتتشارك عادي')
  }, { init: SH });
  part('ضغطتين على مشاركة', async (ok, p) => {
    await go(p, '#quran'); await p.waitForFunction(() => window.__ev('!!M.data&&!!Q.data'), 0, { timeout: 9000 }); await p.ev(`(SHC.kind='txt',shOpen(shAyah(QM.SL[112][0])),1)`); await sleep(200); await p.dblclick('#shGo'); await sleep(400); ok(await nsh(p) === 1 && !p.dl.length && !await toast(p), 'نص الآية: نافذة واحدة، ومن غير رسالة «تم النسخ» فوقها', [await nsh(p), p.dl, await toast(p)]); await p.evaluate(() => window.__done()); await sleep(100);
    await p.ev(`(LQ.list=[{id:'q1',t:1,book:'كتاب',page:3,text:'نص قصير للتجربة',kind:'اقتباس'}],lbQSave(),lqShare('q1'),1)`); await H.until(() => p.ev('!!LQSH.cv'), 6000); await p.dblclick('#lqShGo'); await sleep(600); ok(await nsh(p) === 2 && !await toast(p), 'صورة الاقتباس: زيها', [await nsh(p), await toast(p)]); await p.evaluate(() => window.__done()); await sleep(100); await p.click('#lqShX').catch(() => { });
    await go(p, '#settings'); await p.ev(`(sgOpen('gen'),1)`).catch(() => { }); await sleep(200); await p.evaluate(() => { const b = document.querySelector('#bk'); b.click(); b.click() }); await sleep(500); ok(await nsh(p) === 3 && !/لم تُحفظ|تعذّر/.test(await p.evaluate(() => document.querySelector('#bkMsgT').textContent)), 'النسخة الاحتياطية: زيها', [await nsh(p), await p.evaluate(() => document.querySelector('#bkMsgT').textContent)]); await p.evaluate(() => window.__done()); await sleep(150)
  }, { init: SH });
  part('قفل مشاركة الاقتباس والصورة بتتكتب', async (ok, p) => {
    await go(p, '#library'); await p.evaluate(() => { window.__slowf = 1 }); await p.ev(`(LQ.list=[{id:'q1',t:1,book:'كتاب',page:3,text:'نص قصير للتجربة',kind:'اقتباس'}],lbQSave(),lqShare('q1'),1)`); await H.until(() => p.ev('!!LQSH.cv'), 6000); await p.click('#lqShGo'); await wait(p, 'file'); await p.click('#lqShX'); await rep(p, 'file'); await sleep(300); ok(await nsh(p) === 0, 'نافذة الهاتف ما تفتحش', await nsh(p));
    await p.ev(`(lqShare('q1'),1)`); await H.until(() => p.ev('!!LQSH.cv'), 6000); await p.click('#lqShGo'); await wait(p, 'file', 2); await p.click('#lqShX'); await p.ev(`(LQ.list.push({id:'q2',t:2,book:'كتاب تاني',page:4,text:'نص تاني',kind:'اقتباس'}),lqShare('q2'),1)`); await rep(p, 'file', 1); await sleep(300); ok(await nsh(p) === 0 && await p.isVisible('#lqShOv'), 'ولا فوق اقتباس تاني فتحه بعده', await nsh(p))
  }, { init: SH });

  part('صورة الحصاد: القفل والحفظ', async (ok, p) => {
    await go(p, '#today'); await p.evaluate(() => { window.__slowf = 1 }); await p.ev(`(['fajr','dhuhr'].forEach(f=>setV(f,1,addD(hvWeek(),1))),hvShare(hvWeek()),1)`); await H.until(() => p.ev('!!HV.cv'), 6000); await p.click('#hvGo'); await wait(p, 'file'); await p.ev('(hvShut(),1)'); await rep(p, 'file'); await sleep(300); ok(await nsh(p) === 0, 'قفلها والصورة بتتكتب: نافذة الهاتف ما تفتحش', await nsh(p));
    await p.evaluate(() => { window.__slowf = 0; window.__calls.length = 0 }); await p.ev(`(hvShare(hvWeek()),1)`); await H.until(() => p.ev('!!HV.cv'), 6000); await p.click('#hvSv'); await sleep(900); const c = await p.evaluate(() => window.__calls.filter(c => c[0] === 'AwbahNative.savePic').map(c => [c[1].name, c[1].data.length > 1000]));
    ok(c.length === 1 && c[0][1] && /^awbah-hasad-.*jpg$/.test(c[0][0]) && /معرض الصور/.test(await toast(p)) && await p.isHidden('#hvSheet'), '«حفظ الصورة» في المعرض', [c, await toast(p)]);
    await p.evaluate(() => { window.__R['AwbahNative.savePic'] = () => Promise.reject(Error('unsupported')) }); await p.ev(`(hvShare(hvWeek()),1)`); await H.until(() => p.ev('!!HV.cv'), 6000); await p.click('#hvSv'); await sleep(900); ok(await nsh(p) === 1, 'هاتف قديم: بيفتح المشاركة بدل الحفظ', await nsh(p))
  }, { init: SH + `__R['AwbahNative.savePic']={};` });
  part('كارت الأذان', async (ok, p) => {
    await go(p, '#settings'); await p.ev(`(sgOpen('pray'),1)`).catch(() => { }); await wait(p, 'clock'); const n0 = await p.evaluate(() => window.__w.clock.length); await p.evaluate(() => { window.__perm = 'granted' }); await p.ev('(batFill(),1)'); await wait(p, 'clock', n0 + 1); await rep(p, 'clock', n0); await sleep(250); const s1 = await p.innerText('#ptBatL'); ok(/الإشعارات مسموح بها/.test(s1), 'سمح بالإشعارات: الكارت قالها', s1); for (let i = 0; i < n0; i++)await rep(p, 'clock', i); await sleep(250); const s2 = await p.innerText('#ptBatL'); ok(/الإشعارات مسموح بها/.test(s2), 'والفحص القديم خلص بعدها: لسه بيقول المسموح', s2)
  }, { init: LATE + `window.__perm='denied';__R['LocalNotifications.checkPermissions']=()=>Promise.resolve({display:window.__perm});__R['AwbahNative.clockInfo']=late('clock',{auto:true,skew:0});` });

  part('الحفظ والتكرار وصوت تاني اشتغل', async (ok, p, x) => {
    let tm; await x.ctx.route(u => !/^(127\.0\.0\.1|localhost)$/.test(new URL(u).hostname) && /^http/.test(u.toString()), r => { if (/ayat_timing/.test(r.request().url())) { tm = () => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(Array.from({ length: 8 }, (_, i) => ({ ayah: i, start_time: i * 1000, end_time: (i + 1) * 1000 }))) }); return } if (/\.mp3/.test(r.request().url())) return r.fulfill({ status: 200, headers: { 'Content-Type': 'audio/wav', 'Access-Control-Allow-Origin': '*' }, body: H.wav(30) }); r.abort() });
    await p.route(/127\.0\.0\.1.*\.mp3/, r => r.fulfill({ status: 200, contentType: 'audio/wav', body: H.wav(30) }));
    const on = () => p.evaluate(() => [...window.__A].filter(e => !e.paused && !e.ended).map(e => e.src.split('/').slice(-1)[0])); await go(p, '#listen'); await p.ev(`(hzStart(0,{ra:3,mem:1},{r:'husary_r1',s:1,a:1,b:7,rr:1}),1)`); ok(await H.until(() => !!tm, 4000), 'التوقيت لسه بيتحمّل'); await go(p, '#adhkar'); await p.ev(`(A.cat='sabah',azDrop(),renderAdhkar(),1)`); await p.evaluate(() => document.querySelector('[data-say]').click()); await sleep(300); const a = await on(); ok(a.length === 1, 'وشغّل ذكر', a); await tm(); await sleep(700); const c = await on(); ok(c.length === 1 && c[0] === a[0], 'والتوقيت وصل: الذكر لوحده لسه شغّال', c)
  }, { net: true, init: `(()=>{const A=window.__A=new Set(),P=HTMLMediaElement.prototype,o=P.play;P.play=function(){A.add(this);return o.call(this)}})()` });
  part('التكرار الدائري وصوت تاني اشتغل', async (ok, p, x) => {
    let tm; await x.ctx.route(u => !/^(127\.0\.0\.1|localhost)$/.test(new URL(u).hostname) && /^http/.test(u.toString()), r => { if (/ayat_timing/.test(r.request().url())) { tm = () => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(Array.from({ length: 8 }, (_, i) => ({ ayah: i, start_time: i * 1000, end_time: (i + 1) * 1000 }))) }); return } if (/\.mp3/.test(r.request().url())) return r.fulfill({ status: 200, headers: { 'Content-Type': 'audio/wav', 'Access-Control-Allow-Origin': '*' }, body: H.wav(30) }); r.abort() });
    await p.route(/127\.0\.0\.1.*\.mp3/, r => r.fulfill({ status: 200, contentType: 'audio/wav', body: H.wav(30) }));
    const on = () => p.evaluate(() => [...window.__A].filter(e => !e.paused && !e.ended).map(e => e.src.split('/').slice(-1)[0])); await go(p, '#hifz'); await p.ev(`(rkStart(0),1)`); ok(await H.until(() => !!tm, 4000), 'التوقيت لسه بيتحمّل'); await go(p, '#adhkar'); await p.ev(`(A.cat='sabah',azDrop(),renderAdhkar(),1)`); await p.evaluate(() => document.querySelector('[data-say]').click()); await sleep(300); const a = await on(); ok(a.length === 1, 'وشغّل ذكر', a); await tm(); await sleep(700); const c = await on(); ok(c.length === 1 && c[0] === a[0], 'والتوقيت وصل: الذكر لوحده لسه شغّال', c)
  }, { net: true, init: `(()=>{const A=window.__A=new Set(),P=HTMLMediaElement.prototype,o=P.play;P.play=function(){A.add(this);return o.call(this)}})()` });

  part('آية اليوم وبياناتها بتتحمّل', async (ok, p, x) => {
    ok(await H.until(() => p.evaluate(() => !!window.__held), 9000), 'البيانات بتتحمّل'); await go(p, '#settings'); await p.ev(`(sgOpen('look'),1)`).catch(() => { }); await sleep(200); await p.evaluate(() => document.querySelector('#v-settings .strow').click()); await sleep(200); ok(await p.isVisible('#ssOv'), 'وفتح إعداد'); await p.evaluate(() => window.__held()); await sleep(1200); ok(await p.isVisible('#ssOv') && !await p.isVisible('#dyOv'), '«آية اليوم» ما بتفتحش فوق اللي فاتحه'); await p.evaluate(() => document.querySelector('#ssNo').click()); ok(await H.until(() => p.isVisible('#dyOv'), 4000), 'وبتفتح لما يقفله')
  }, { ls: { ui: { ...H.base.ui, dy: 1, dm: 0 }, dySeen: '2026-01-01' }, init: `(()=>{const f=window.fetch;window.fetch=(u,o)=>/data\\/(quran|hadith)\\.json/.test(String(u))&&!window.__free?new Promise(r=>{window.__held=()=>{window.__free=1;r(f(u,o))}}):f(u,o)})()` });

  /* الورد المشترك: النت بطيء والمستخدم قفل النافذة قبل ما الرد يوصل */
  part('ورد جديد والنافذة اتقفلت', async (ok, p) => {
    await go(p, '#today'); const start = async (id, f) => { await p.ev(`(GR.me=[],grSave(),${f}=()=>new Promise((ok,no)=>{window.__g={ok,no}}),renderGr(),grSheet('${id === 'grGo' ? 'new' : 'join'}'),1)`); if (id === 'grJoinB') await p.fill('#grCode', 'ABCDEFGH23'); await p.click('#' + id); await sleep(100); await p.click('#grX'); await sleep(80) };
    await start('grGo', 'grCreate'); await p.evaluate(() => window.__g.no(Error('net'))); await sleep(200); ok(!await p.isVisible('#grSheet') && /الاتصال بالإنترنت/.test(await toast(p)), 'فشل بعد القفل: ما تتفتحش من نفسها، والسبب في رسالة', [await p.isVisible('#grSheet'), await toast(p)]); await p.evaluate(() => { const t = document.querySelector('#toast'); if (t) t.hidden = true; document.querySelector('#grSheet').hidden = true });
    await start('grGo', 'grCreate'); await p.ev(`(GR.me.push({id:'ABCDEFGH23',t:'استغفار',k:'done',n:0,end:'',d:0,c:0,a:0,own:1}),window.__g.ok('ABCDEFGH23'),1)`); await sleep(250); ok(await nsh(p) === 0 && /استغفار/.test(await p.innerText('#grCard')) && /بدأ|بدأتَ|دعوة/.test(await toast(p)), 'نجح بعد القفل: الورد في الكارت ورسالة، ونافذة المشاركة ما تتفتحش من نفسها', [await nsh(p), await toast(p)]); await p.evaluate(() => { const t = document.querySelector('#toast'); if (t) t.hidden = true; if (window.__done) window.__done() });
    await start('grJoinB', 'grJoin'); await p.evaluate(() => window.__g.no(Error('none'))); await sleep(200); ok(!await p.isVisible('#grSheet') && /لم نجد وردًا/.test(await toast(p)), 'انضمام فشل بعد القفل: زيها', [await p.isVisible('#grSheet'), await toast(p)])
  }, { init: SH });

  /* قارئ PDF: صفحة قديمة فشلت بعد ما قلبها، وفتح وقفل ورا بعض في وضع التمرير */
  part('قارئ PDF', async (ok, p) => {
    await p.evaluate(v => { window.__pdf = v }, PDF); await p.ev(`(async()=>{const u=Uint8Array.from(atob(__pdf),c=>c.charCodeAt(0));await lbIdb('readwrite',s=>s.put(u,'t1'));LB.books=[{id:'b1',name:'كتاب.pdf',uri:'idb:t1',size:u.length,page:1,t:1,added:Date.now()}];lbSave();location.hash='#library';const o=lbDoc;lbDoc=async b=>{const d=await o(b),g=d.getPage.bind(d);d.getPage=n=>n===2&&window.__bad?new Promise((_,no)=>{window.__pno=()=>no(Error('x'))}):g(n);return d}})()`); await sleep(300);
    const open = () => p.ev(`(lbOpen('b1'),1)`), st = () => p.evaluate(() => document.querySelector('#libPage').textContent); await open(); await p.waitForFunction(() => /من ٨/.test(document.querySelector('#libPage').textContent)); await p.evaluate(() => { window.__bad = 1 }); await p.ev('(lbStep(1),lbStep(1),1)'); ok(await H.until(async () => /صفحة ٣ من ٨/.test(await st()), 6000), 'قلب صفحتين بسرعة: وصل للتالتة', await st()); await p.evaluate(() => window.__pno()); await sleep(200); ok(/صفحة ٣ من ٨/.test(await st()), 'والصفحة اللي عدّاها فشلت بعدها: الرقم زي ما هو', await st()); await p.evaluate(() => { window.__bad = 0 });
    await p.ev(`(lbFlowSet('scroll'),1)`); await sleep(700); for (let i = 0; i < 10; i++) { await p.ev('(lbClose(),1)'); await sleep(20 + i * 7); await open(); await sleep(30 + (i * 53) % 260) } ok(await H.until(() => p.ev(`!LBF.busy&&(()=>{const r=lbFlowVis();if(!r)return 0;for(let i=r.a;i<=r.b;i++){const e=lbSlot(i);if(!e||!(e.querySelector('canvas.th')||e.contains($('#libCanvas'))))return 0}return 1})()`), 6000), 'فتح وقفل ١٠ مرات بسرعة: كل الصفحات اللي على الشاشة مرسومة', await p.ev('JSON.stringify([LBF.busy,lbFlowVis()])'))
  }, {});
  part('حفظ اقتباس صورة بضغطتين', async (ok, p) => {
    await go(p, '#library'); await p.ev(`(LQ.list=[],lbQSave(),lbQuoteOpen({img:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',book:'كتاب',bookId:'',page:2}),1)`); await sleep(150); await p.evaluate(() => { const b = document.querySelector('#qsvSave'); b.click(); b.click() }); await sleep(400); ok(await p.ev('LQ.list.length') === 1, 'اقتباس واحد', await p.ev('LQ.list.length'))
  }, {});
  const PICK = LATE + `__R['AwbahNative.pickPdf']=()=>(window.__np=(window.__np||0)+1,Promise.resolve({uri:'content://d/'+window.__np,name:'كتاب كبير '+window.__np+'.pdf',size:9e7+window.__np}));__R['AwbahNative.pdfImport']=late('imp',{uri:'file:///data/books/1.pdf'});`;
  part('إضافة كتاب كبير', async (ok, p) => {
    await go(p, '#library'); await p.click('[data-lbm="books"]'); await p.click('#libAddBtn'); await wait(p, 'imp'); await sleep(100); ok(/جارٍ/.test(await p.innerText('#libMsg')), 'والكتاب بيتنسخ: رسالة', await p.innerText('#libMsg')); await p.click('#libAddBtn'); await sleep(200); ok(await p.evaluate(() => window.__w.imp.length) === 1 && await toast(p), 'ضغطة تانية: رسالة، ومش نسختين', [await p.evaluate(() => window.__w.imp.length), await toast(p)]);
    await go(p, '#quran'); await rep(p, 'imp'); await sleep(500); ok(!await p.isVisible('#libReader') && /أُضيف/.test(await toast(p)) && await p.ev('LB.books.length') === 1, 'راح للمصحف والنسخ خلص: الكتاب اتضاف ورسالة، والقارئ ما فتحش فوق المصحف', [await p.isVisible('#libReader'), await toast(p)]); await go(p, '#library'); ok(/كتاب كبير/.test(await p.innerText('#libList')) && !/جارٍ/.test(await p.innerText('#libMsg')), 'وموجود في القايمة', await p.innerText('#libMsg'))
  }, { init: PICK });
  part('قايمة ملفات الهاتف ما ردّتش', async (ok, p) => {
    await go(p, '#library'); await p.click('[data-lbm="books"]'); await p.evaluate(() => { const b = document.querySelector('#libAddBtn'); b.click(); b.click() }); const n = () => p.evaluate(() => window.__calls.filter(c => c[0] === 'AwbahNative.pickPdf').length); await sleep(100); ok(await n() === 1, 'ضغطتين ورا بعض: قايمة واحدة', await n()); await sleep(1600); await p.click('#libAddBtn'); await sleep(100); ok(await n() === 2, 'وبعد شويا الزرار لسه بيفتحها', await n())
  }, { init: LATE + `__R['AwbahNative.pickPdf']=()=>new Promise(()=>{});` });
  part('اسم ملف التصدير بعد نص الليل', async (ok, p) => {
    const d = await p.ev('today()'); await p.ev(`(LQ.list=[{id:'q1',t:1,book:'كتاب',page:3,text:'نص',kind:'اقتباس'}],lbQSave(),1)`); await go(p, '#library'); await p.ev(`(LBM='notes',renderLibMode(),NTM='quotes',renderNoteMode(),1)`); await sleep(150); await p.evaluate(() => document.querySelector('#lqExp').click()); await sleep(300); await p.evaluate(() => { window.__done && window.__done() }); await sleep(80); await p.evaluate(() => document.querySelector('#bk').click()); await sleep(300); const f = await p.evaluate(() => window.__sh.map(a => a.files[0].replace(/.*\//, ''))); ok(f.length === 2 && f.every(x => x.includes(d)), 'بتاريخ النهارده مش امبارح', [d, f])
  }, { init: SH + `(()=>{const D=Date,n=new D(),c=new D(n.getFullYear(),n.getMonth(),n.getDate(),0,40).getTime()-n.getTime();window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+c)}static now(){return D.now()+c}}})();` });

  const Q = T.slice(); await Promise.all([0, 1, 2].map(async () => { while (Q.length) await run(Q.shift()) })); await b.close(); sv.close(); await H.done()
})();
