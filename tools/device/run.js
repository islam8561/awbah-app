/* تجربة الملف الحقيقي على أندرويد وهمي (٣٠ ديسمبر ٢٠٢٦، بإذن إسلام: «جهّز التجربة المجانية»).
   OLD=193.apk NEW=195.apk OUT=فولدر node tools/device/run.js   (محتاج هاتف وهمي شغال من صور google_apis)
   البيانات كلها وهمية. اللي بيتجرّب: التحديث فوق القديم · الشاشات · التلاوة ترجع بعد الأذان والشاشة مقفولة · أذان حقيقي والهاتف في سكون عميق · «سمّعني» بيفتح ويسمع.
   اللي ما بيتجرّبش هنا: دقة «سمّعني» بصوت إنسان، وتوفير البطارية بتاع شاومي وهونر. */
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), { page, sleep } = require('./cdp.js');
const { OLD, NEW, OUT = 'out' } = process.env, PK = 'com.awbah.app', R = []; fs.mkdirSync(OUT, { recursive: true });
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', timeout: 240000, maxBuffer: 1 << 27 }), sh = c => adb('shell', c).trim(), soft = c => { try { return sh(c) } catch (e) { return '' } };
const say = (m, n, x) => { const l = `${m} ${n}${x === undefined ? '' : ' → ' + (typeof x === 'string' ? x : JSON.stringify(x))}`.slice(0, 900); R.push(l); console.log(l) }, ok = (c, n, x) => { say(c ? '✓' : '✗', n, c ? undefined : x); return !!c }, info = (n, x) => say('·', n, x);
const until = async (f, ms, step = 500) => { const t = Date.now(); for (; ;) { let v; try { v = await f() } catch (e) { } if (v) return v; if (Date.now() - t > ms) return false; await sleep(step) } };
const shot = n => { try { fs.writeFileSync(path.join(OUT, n + '.png'), execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 27, timeout: 60000 })) } catch (e) { } };
const pid = () => soft('pidof ' + PK).split(/\s+/)[0], awake = () => (/mWakefulness=(\w+)/.exec(soft('dumpsys power')) || [])[1], adhan = () => /ServiceRecord\{[^}]*AdhanService/.test(soft(`dumpsys activity services ${PK}`));
let P = null, all = [];
const attach = async () => { const p = await until(async () => { const i = pid(); if (!i) return; adb('forward', 'tcp:9333', 'localabstract:webview_devtools_remote_' + i); const p = await page(9333); try { await p.hook(); return p } catch (e) { p.close() } }, 90000, 1500); if (!p) throw Error('الصفحة ما فتحتش'); P = p; return p };
const start = async () => { sh(`am start -W -n ${PK}/.MainActivity`); return attach() }, drop = () => { if (P) { all.push(...P.errs); P.close(); P = null } };
const wake = async () => { sh('input keyevent 224'); await sleep(700); soft('wm dismiss-keyguard'); await sleep(900) };
const T = async (n, f) => { try { await f() } catch (e) { ok(false, n + ' وقف', String(e.message || e).split('\n')[0]); shot('fail-' + R.length) } };
/* نفس اللي المستخدم يهمّه في tools/upgrade/upgrade.js، من غير أوقات الحفظ _t */
const STATE = `JSON.stringify({days:S.days,cfg:S.cfg,subs:S.subs,notes:S.notes,alarms:S.alarms,cu:CU,ud:UD,rm:RM,ui:UI,pr:PR,kh:KH,hf:HF,tl:TL,q:{p:Q.page,m:Q.mark},vault:V.cfg,books:LB.books,quotes:LQ.list,ls:LS},(k,v)=>k==='_t'?undefined:Array.isArray(v)&&v[0]&&v[0].id?v.slice().sort((a,b)=>String(a.id)<String(b.id)?-1:1):v)`;
const D = (a, b, p = '') => { if (a === b) return []; if (a && b && typeof a === 'object' && typeof b === 'object') { const o = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o.push(...D(a[k], b[k], p + '.' + k)); return o } return [[p.slice(1), a, b]] };
const LSEED = { onb1: '1', bat1: '1', wfAt: '9999999999999', dySeen: '2099-01-01', wnSeen: '193', upLater: '9999999999999', ui: JSON.stringify({ addr: 'm', nm: 'أحمد', dy: 0, sc: 100 }), prayer: JSON.stringify({ asked: 1, gps: 0, city: 'القاهرة', cc: 'eg', lat: 30.0444, lng: 31.2357 }) };
const hide = () => P.ev(`(()=>{for(const id of ['batOv','dyOv','wnOv','upOv','stoOv','onb'])try{const e=$('#'+id);if(e)e.hidden=true}catch(e){}return 1})()`);

/* تلاوة شغالة، والشاشة بتتقفل، والأذان بييجي ويخلص لوحده. إحنا مش متصلين بالصفحة وقتها عشان ما نصحّيهاش، والأحداث بتتسجل جوّاها بوقتها */
async function recite(tag, must) {
  await P.ev(`(location.hash='#listen',1)`); await sleep(1200); await P.ev(`(LS.pos=null,lsPlay(lsItems('q').find(x=>x.s===2)),1)`);
  const go = await until(() => P.ev('LP.el&&!LP.el.paused&&LP.el.currentTime>4'), 60000); if (!go) { info(tag + ': التلاوة ما اشتغلتش (نت المحاكي؟)', await P.ev('JSON.stringify([LP.u,LP.msg,LP.el&&LP.el.error&&LP.el.error.message])')); if (must) ok(false, tag + ': التلاوة تشتغل'); return }
  await P.ev(`(()=>{const T=window.__T=[];['play','pause','playing','error'].forEach(e=>LP.el.addEventListener(e,()=>T.push([e,Date.now(),+LP.el.currentTime.toFixed(1)])));AN().addListener('media',e=>T.push(['m:'+e.a,Date.now(),e.ms||0]));return 1})()`);
  const t = await P.js(`Capacitor.Plugins.AwbahNative.testAdhan({sec:25}).then(r=>JSON.stringify(r))`, 1); drop(); sh('input keyevent 223'); await sleep(3000); const w0 = awake();
  const on = await until(adhan, 60000, 1000), t0 = Date.now(); if (!ok(on, tag + ': الأذان اشتغل والشاشة مقفولة', t)) return; const off = await until(() => !adhan(), 420000, 1500), len = Math.round((Date.now() - t0) / 1000); ok(off, tag + `: وخلص لوحده (${len} ثانية)`); await sleep(9000); const w1 = awake();
  await attach(); const s = JSON.parse(await P.ev('JSON.stringify({T:window.__T,p:LP.el.paused,t:LP.el.currentTime,log:localStorage.lsLog})')); await sleep(4000); const t2 = await P.ev('LP.el.currentTime'), pa = s.T.find(x => x[0] === 'pause'), back = pa && s.T.find(x => x[0] === 'play' && x[1] > pa[1]), by = s.T.find(x => x[0] === 'm:adhanEnd');
  info(tag + ': الأحداث', s.T.map(x => [x[0], Math.round((x[1] - s.T[0][1]) / 1000), x[2]]));
  if (must) { ok(!!pa, tag + ': التلاوة سكتت وقت الأذان', s); ok(back && !s.p && t2 > s.t + 2, tag + ': ورجعت لوحدها وشغالة بعده', s); if (back) ok(Math.abs(back[2] - pa[2]) < 3, tag + ': من نفس الموضع', [pa, back]); ok(w0 !== 'Awake' && w1 !== 'Awake', tag + ': والشاشة فضلت مقفولة طول الوقت', [w0, w1]); if (back) info(tag + ': اللي رجّعها', by && back[1] >= by[1] - 50 ? 'أوبة (الإصلاح الجديد)' : 'أندرويد نفسه') }
  else info(tag + ': رجعت لوحدها؟', back && !s.p ? 'أيوه' : 'لأ');
  await P.ev('(lsStopAll(),1)'); drop(); await wake();
}
(async () => {
  const api = sh('getprop ro.build.version.sdk'); info('أندرويد', `API ${api} · ${sh('getprop ro.build.version.release')} · WebView ${(/versionName=(\S+)/.exec(soft('dumpsys package com.google.android.webview')) || [])[1]} · ${soft('wm size')} ${soft('wm density')}`);
  adb('root'); await sleep(4000); adb('wait-for-device'); soft('setenforce 1');
  for (const c of ['settings put global auto_time 0', 'settings put global auto_time_zone 0', 'settings put system screen_off_timeout 1800000', 'settings put global window_animation_scale 0', 'settings put global transition_animation_scale 0', 'cmd alarm set-timezone Africa/Cairo', 'setprop persist.sys.timezone Africa/Cairo', 'service call alarm 3 s16 Africa/Cairo']) soft(c); info('المنطقة', soft('date'));
  adb('logcat', '-c');
  await T('193', async () => {
    adb('install', '-r', OLD); soft(`pm grant ${PK} android.permission.POST_NOTIFICATIONS`); await start(); await sleep(3000);
    await P.js(`(()=>{const L=${JSON.stringify(LSEED)};for(const k in L)localStorage.setItem(k,L[k]);location.reload();return 1})()`).catch(() => { }); await sleep(4000); drop(); await attach(); await hide(); info('الإصدار القديم', await P.ev(`$('#verLine').textContent`));
    adb('push', path.join(__dirname, '../upgrade/sample.pdf'), '/data/local/tmp/t.pdf'); sh(`mkdir -p /data/data/${PK}/cache && cp /data/local/tmp/t.pdf /data/data/${PK}/cache/t.pdf && chown $(stat -c %u:%g /data/data/${PK}) /data/data/${PK}/cache/t.pdf && restorecon /data/data/${PK}/cache/t.pdf`);
    await P.ev(`(async()=>{const r=await AN().pdfImport({uri:'file:///data/data/${PK}/cache/t.pdf'});lbAddBook({id:'bk1',name:'رياض_الصالحين.pdf',uri:r.uri,size:r.size,page:1});await new Promise(r=>setTimeout(r,2500));LB.page=4;const k=LB.books[0];k.page=4;lbSave();lqAdd({text:'خاطرة',book:k.name,bookId:k.id,page:4});lbClose();return 1})()`, 1);
    await P.ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<8;i++){const k=S.cur,it=allItems().filter(x=>applies(x,k));FARD.forEach((f,n)=>setV(f.id,((i+n)%4===3)?3:(n%2)+1));it.filter(x=>x.k==='count').forEach((x,n)=>setV(x.id,3+n+i));await w(60);if(i<7)$('#prev').click()}$('#tod').click();
      location.hash='#quran';await w(2500);qGo(77);$('#qMark').click();$('#qKhNew').click();await w(400);$('#khN').value='ختمة رجب';$('#khGo').click();await w(400);qGo(2);qGo(3);
      location.hash='#hifz';await w(1500);$('#hfS').value='67';$('#hfA').value=1;$('#hfB').value=30;$('#hfPer').value='3';$('#hfForm').requestSubmit();
      location.hash='#subs';await w(800);{const f=sf.elements;f.name.value='نتفلكس';f.start.value=today();f.dur.value='1';f.dur.dispatchEvent(new Event('change'));f.price.value='120';sf.requestSubmit()}
      location.hash='#tadhkirat';await w(800);{const e=alf.elements;e.label.value='دوائي';e.time.value='08:15';e.rep.value='daily';alf.requestSubmit()}
      grSet(['الصحة','الأهل']);location.hash='#sebha';await w(800);SB.sel='subhan';for(let i=0;i<33;i++)sbInc();location.hash='#today';await w(2500);return 1})()`, 1);
    await P.ev(`(async()=>{const it=lsItems('q').find(x=>x.s===112);await lsDl(it);return 1})()`, 1).catch(e => info('حفظ سورة على الهاتف', String(e.message))); await sleep(5000);
  });
  if (process.env.CONTROL !== '0') await T('193 تلاوة وأذان', async () => { if (!P) await start(); await hide(); await recite('1.1.0 (للمقارنة)', false) });
  let s0 = null, f0 = [];
  await T('حفظ الحالة', async () => { if (!P) { drop(); await start() } await hide(); await sleep(1500); s0 = JSON.parse(await P.ev(STATE)); f0 = soft(`cd /data/data/${PK} && find files -type f -size +2k | sort`).split('\n').filter(Boolean); info('ملفات على الهاتف قبل', f0); ok(s0.books.length === 1 && Object.keys(s0.days).length >= 8 && s0.kh.list.length === 1 && s0.subs.length === 1 && s0.alarms.length >= 1 && s0.hf.plan, 'بيانات 1.1.0 اتسجّلت على الهاتف', { b: s0.books.length, d: Object.keys(s0.days).length, k: s0.kh.list, s: s0.subs.length, a: s0.alarms.length }); drop(); sh('input keyevent 3'); await sleep(4000) });
  await T('التحديث', async () => {
    const o = adb('install', '-r', NEW); ok(/Success/.test(o), 'التحديث اتثبّت فوق 1.1.0 من غير مسح', o); const v = (/versionName=(\S+)/.exec(soft('dumpsys package ' + PK)) || [])[1]; info('الإصدار', v);
    await sleep(6000); info('منبهات متجدولة بعد التحديث قبل ما يتفتح', (soft('dumpsys alarm').match(new RegExp('Alarm\\{[^}]*' + PK, 'g')) || []).length);
    await start(); const w = await until(() => P.ev(`!$('#wnOv').hidden`), 25000); ok(w, 'نافذة «ما الجديد» ظهرت'); if (w) { const n = JSON.parse(await P.ev(`JSON.stringify([$('#wnV').textContent,[...document.querySelectorAll('#wnL li')].map(x=>x.textContent)])`)); ok(n[1].length === 2, 'وفيها جديد 1.1.1 بس', n); info('مكتوب فيها', n[0]); shot('whats-new'); await P.js(`document.querySelector('#wnOk').click()`) }
    const s1 = JSON.parse(await P.ev(STATE)), df = s0 ? D(s0, s1).filter(x => !(x[1] === undefined && /^(books\.\d+\.pt|rm\.sm|ls\.c)/.test(x[0])) && !/^ls\.(pos|wird)/.test(x[0])) : [['مفيش حالة قديمة']]; ok(!df.length, 'كل البيانات زي ما هي بعد التحديث', df.slice(0, 12));
    const f1 = soft(`cd /data/data/${PK} && find files -type f -size +2k | sort`).split('\n'), miss = f0.filter(x => !f1.includes(x)); ok(f0.some(x => /\.pdf$/.test(x)) && !miss.length, 'وملفات الكتب والتلاوات المحفوظة مكانها', miss);
    await P.ev(`(location.hash='#library',1)`); await sleep(1500); await P.ev(`(LBM='books',renderLibMode(),lbOpen(LB.books[0].id),1)`); ok(await until(() => P.ev(`!$('#libReader').hidden&&LB.pages>1&&LB.page===4&&$('#libCanvas').style.visibility!=='hidden'`), 30000), 'والكتاب بيفتح على صفحته', await P.ev(`JSON.stringify([LB.page,LB.pages,$('#libMsg').textContent])`)); shot('book'); await P.ev('(lbClose(),1)');
  });
  await T('الشاشات', async () => {
    if (!P) await start(); await hide(); const bad = [];
    for (const v of ['today', 'quran', 'adhkar', 'alarms', 'hifz', 'listen', 'library', 'settings', 'tadhkirat', 'sebha', 'shukr', 'subs', 'ramadan', 'harvest', 'qibla']) { await P.js(`location.hash='#${v}'`); await sleep(1300); const r = JSON.parse(await P.ev(`JSON.stringify([S.view,document.documentElement.scrollWidth-innerWidth,(document.querySelector('#v-'+S.view)||document.body).innerText.trim().length])`)); if (r[1] > 1 || r[2] < 15) bad.push([v, ...r]); shot('s-' + v) }
    ok(!bad.length, '15 شاشة فتحت، ومفيش حاجة خارجة عن العرض', bad);
  });
  await T('سمّعني', async () => {
    if (!P) await start(); const i = JSON.parse(await P.js(`Capacitor.Plugins.AwbahHear.info().then(r=>JSON.stringify(r))`, 1)); info('محرّك الاستماع', i); if (!i.ok) return info('«سمّعني»', 'الهاتف الوهمي ده مش مناسب ليها');
    soft(`pm grant ${PK} android.permission.RECORD_AUDIO`); await P.js(`Capacitor.Plugins.AwbahHear.get().then(()=>1)`, 1); const h = await until(async () => JSON.parse(await P.js(`Capacitor.Plugins.AwbahHear.info().then(r=>JSON.stringify(r))`, 1)).has, 240000, 3000); if (!h) return info('ملف الاستماع ما نزلش على المحاكي');
    await P.ev(`(hrInfo().then(()=>{location.hash='#hifz';renderHifz()}),1)`); await sleep(2500); await P.ev(`(window.__h=0,Capacitor.Plugins.AwbahHear.addListener('hear',()=>{window.__h++}),1)`); await P.js(`document.querySelector('#hrF .btn').click()`); ok(await until(() => P.ev('HR.on===2'), 60000), '«سمّعني»: المحرّك الحقيقي اشتغل من ضغطة واحدة', await P.ev('JSON.stringify([HR.on,HR.msg])')); await sleep(6000); ok(await P.js('window.__h') > 2 && await P.ev('HR.on===2&&!HR.T.err'), '«سمّعني»: بيسمع، والسكوت مش محسوب غلطة', await P.ev('JSON.stringify([window.__h,HR.on,HR.msg])')); shot('hear');
    await P.js(`document.querySelector('[data-tsm="hstop"]').click()`); await sleep(1500); ok(await P.ev('HR.on===0'), '«سمّعني»: ووقف لما طلبنا'); ok(!/RECORD_AUDIO.*(running|duration=\+?\d+ms.*running)/i.test(soft(`cmd appops get ${PK} RECORD_AUDIO`)), 'والميكروفون اتقفل فعلًا', soft(`cmd appops get ${PK} RECORD_AUDIO`)); await P.ev('(TSM=null,renderHifz(),1)');
  });
  await T('تلاوة وأذان', async () => { if (!P) await start(); await hide(); await recite('1.1.1', true) });
  await T('وقّفها بنفسه', async () => { await start(); await hide(); await P.ev(`(LS.pos=null,lsPlay(lsItems('q').find(x=>x.s===2)),1)`); if (!await until(() => P.ev('!LP.el.paused&&LP.el.currentTime>3'), 60000)) return info('وقّفها بنفسه: التلاوة ما اشتغلتش'); await P.ev('(lsPause(),1)'); await P.js(`Capacitor.Plugins.AwbahNative.testAdhan({sec:5}).then(()=>1)`, 1); await until(adhan, 30000); await sleep(4000); await P.js('Capacitor.Plugins.AwbahNative.adhanStop().then(()=>1)', 1); await sleep(7000); ok(await P.ev('LP.el.paused'), 'لو وقّف التلاوة بنفسه قبل الأذان: ما بترجعش لوحدها'); await P.ev('(lsStopAll(),1)') });
  await T('أذان حقيقي', async () => {
    if (!P) await start(); const n = JSON.parse(await P.ev(`JSON.stringify((()=>{const now=Date.now();for(const k of ptDays(0,1)){const t=ptimes(k);for(const p of ['fajr','dhuhr','asr','maghrib','isha'])if(+t[p]>now+240000)return{p,t:+t[p]}}})())`)); await P.ev(`(location.hash='#today',1)`); await sleep(1500); drop(); sh('input keyevent 3'); await sleep(2500); soft('am kill ' + PK); await sleep(1500); info('التطبيق مقفول؟', pid() ? 'لسه في الذاكرة' : 'أيوه');
    const d = new Date(n.t - 75000), z = x => String(x).padStart(2, '0'); sh(`date -u ${z(d.getUTCMonth() + 1)}${z(d.getUTCDate())}${z(d.getUTCHours())}${z(d.getUTCMinutes())}${d.getUTCFullYear()}.${z(d.getUTCSeconds())}`); soft('am broadcast -a android.intent.action.TIME_SET'); sh('input keyevent 223'); await sleep(4000); soft('dumpsys battery unplug'); info('سكون عميق', soft('dumpsys deviceidle force-idle')); const w = awake();
    const a = await until(adhan, 150000, 1000), at = +soft('date +%s') * 1000; ok(a, `أذان ${n.p} الحقيقي اشتغل والشاشة مقفولة (${w}) والهاتف ساكن`, soft('date')); if (a) ok(Math.abs(at - n.t) < 15000, `وفي معاده (فرق ${Math.round((at - n.t) / 1000)} ثانية)`); soft('dumpsys deviceidle unforce'); soft('dumpsys battery reset'); await wake(); shot('adhan');
  });
  drop(); const log = soft('logcat -d -v brief'), crash = (log.match(/^E\/AndroidRuntime.*(Process: com\.awbah\.app|FATAL EXCEPTION).*$/gm) || []).filter((x, i, a) => /awbah/.test(x) || /awbah/.test(a[i + 1] || '')), anr = log.match(/ANR in com\.awbah\.app.*/g) || []; ok(!crash.length, 'التطبيق ما وقعش ولا مرة', crash); ok(!anr.length, 'وما علّقش', anr); ok(!all.length, 'ومفيش أخطاء في الصفحة', [...new Set(all)].slice(0, 8));
  fs.writeFileSync(path.join(OUT, 'awbah.log'), log.split('\n').filter(l => /awbah|AndroidRuntime|chromium|MediaFocus/i.test(l)).slice(-3000).join('\n'));
  const f = R.filter(x => x[0] === '✗').length, h = `### أندرويد ${api}: ${R.filter(x => x[0] === '✓').length} ✓ · ${f} ✗`; console.log(h); fs.writeFileSync(path.join(OUT, 'result.txt'), [h, ...R].join('\n')); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, [h, '', ...R.map(x => '- ' + x)].join('\n') + '\n'); process.exit(f ? 1 : 0);
})().catch(e => { console.log('✗ وقف كله: ' + (e.stack || e)); shot('dead'); process.exit(2) });
