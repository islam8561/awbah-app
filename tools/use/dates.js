/* أيام غريبة وسنين قدّام: آخر السنة، أول رمضان وآخره، الأعياد، تغيير التوقيت، ٢٩ فبراير، ٢٠٣٥، والدقيقة قبل نص الليل وبعده.
   كل الشاشات بتتفتح في كل يوم، ومفيش undefined ولا NaN ولا خطأ. وبعدها سنين من التسجيل: العدّ بيكمّل بعد ٤٠٠ يوم، والهدف ثابت لحد ما يوصل له */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
const at = d => `;(()=>{const D=Date,o=new D('${d}').getTime()-D.now();window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+o)}static now(){return D.now()+o}}})()`;
const DAYS = [['آخر دقيقة في السنة', '2026-12-31T23:59:20+02:00'], ['أول السنة', '2027-01-01T00:01:00+02:00'], ['ليلة رمضان', '2027-02-07T20:00:00+02:00'], ['أول رمضان وقت السحور', '2027-02-08T04:30:00+02:00'], ['آخر رمضان قبل المغرب', '2027-03-08T17:30:00+02:00'], ['عيد الفطر', '2027-03-09T07:30:00+02:00'],
  ['بداية التوقيت الصيفي', '2027-04-30T01:30:00+03:00'], ['عرفة', '2027-05-15T12:00:00+03:00'], ['عيد الأضحى', '2027-05-16T08:00:00+03:00'], ['أول السنة الهجرية', '2027-06-06T10:00:00+03:00'], ['عاشوراء جمعة أو غيرها', '2027-06-15T13:30:00+03:00'], ['نهاية التوقيت الصيفي', '2027-10-28T23:30:00+03:00'], ['٢٩ فبراير', '2028-02-29T10:00:00+02:00'], ['سنة ٢٠٣٥', '2035-07-06T13:00:00+03:00']];
const V = ['today', 'adhkar', 'quran', 'listen', 'sebha', 'alarms', 'qibla', 'tadhkirat', 'hifz', 'ramadan', 'shukr', 'subs', 'library', 'nisa', 'tasks', 'settings'];
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(), Q = DAYS.map((d, i) => [...d, i % 2 ? 'f' : 'm']);
  const one = async () => { for (let j; (j = Q.shift());) { const [n, d, addr] = j;
    const { p, errs, ctx } = await H.open(b, sv.url, { ls: { ...H.base, dySeen: '2099-01-01', ui: { ...H.base.ui, addr, nm: 'سلمى', dy: 0 } }, w: 390, h: 800, init: at(d) }); await sleep(900);
    const bad = await p.evaluate(async V => { const o = []; for (const v of V) { location.hash = '#' + v; await new Promise(r => setTimeout(r, 90)); const e = document.querySelector('.view.on'); if (!e || e.innerText.trim().length < 20) o.push(v + ': فاضية'); e.querySelectorAll('details').forEach(x => { x.open = true }); await new Promise(r => setTimeout(r, 40)); const m = (e.innerText + document.querySelector('.top').innerText).match(/.{0,25}(undefined|NaN|Invalid|\[object|null).{0,25}/); if (m) o.push(v + ': ' + m[0]) } return o }, V);
    const nat = await p.ev(`(()=>{const d=natPrayerData(),t=JSON.stringify(d);return{bad:(t.match(/.{0,30}(undefined|NaN|Invalid).{0,30}/)||[''])[0],ev:d.ev.length,ord:d.ev.every((e,i)=>!i||e.t>d.ev[i-1].t),cal:d.rx.cal?d.rx.cal.h.length:0}})()`);
    ok(!bad.length && !errs.length && !nat.bad && nat.ev === 75 && nat.ord, n + ' (' + d.slice(0, 10) + '): كل الشاشات سليمة، و٧٥ أذان بالترتيب للهاتف', [bad, errs, nat]); await ctx.close() } };
  await Promise.all([1, 2, 3].map(one));
  /* تسجيل سنين: ١١٠٠ يوم ورا بعض، ومعاهم الامتنان */
  /* الأيام بالتقويم مش بطرح ٢٤ ساعة: يوم بداية التوقيت الصيفي ٢٣ ساعة، فالطرح كان بينطّه لو التجربة اشتغلت بين ١١ و١٢ بالليل */
  const key = (i, d0 = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date())) => { const t = new Date(d0 + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() - i); return t.toISOString().slice(0, 10) };
  for (const [n, big, next] of [[364, 364, '٣٦٥'], [365, 365, '٤٠٠'], [366, 366, '٤٠٠'], [399, 399, '٤٠٠'], [400, 400, '٥٠٠'], [401, 401, '٥٠٠'], [1100, 1100, '١٢٠٠']]) {
    const db = {}; for (let i = 0; i < n; i++) { const k = key(i); db['days/' + k] = { d: k, v: { fajr: 1, dhuhr: 1, asr: 1, maghrib: 1, isha: 1 }, gr: ['الصحة'], note: '' } }
    const { p, errs, ctx } = await H.open(b, sv.url, { ls: { ...H.base, dySeen: '2099-01-01', 'daftari-db': db }, w: 390, h: 800 }); await sleep(500); const ar = x => String(x).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
    const t = await p.evaluate(async () => { const a = document.querySelector('#streak').innerText, w = document.querySelector('#streak .bar i').style.width; location.hash = '#shukr'; await new Promise(r => setTimeout(r, 200)); return [a, document.querySelector('#grStreak').innerText, w] });
    ok(t[0].startsWith(ar(big)) && t[0].includes('الهدف التالي: ' + next) && t[1].startsWith(ar(big)) && t[1].includes('الهدف التالي: ' + next) && parseInt(t[2]) >= 0 && parseInt(t[2]) < 100 && !errs.length, n + ' يوم ورا بعض: العدّ صح والهدف ' + next, t); await ctx.close() }
  /* والعدّ نفسه في أصعب ساعات السنة: قبل نص الليل بنص ساعة، وليلة بداية التوقيت الصيفي ونهايته وبعدهم بيوم */
  for (const [nm, when] of [['١١ ونص بالليل', '2026-12-23T23:30:00+02:00'], ['ليلة بداية التوقيت الصيفي', '2027-04-30T01:10:00+03:00'], ['بعدها بيوم الفجر', '2027-05-01T00:20:00+03:00'], ['ليلة نهاية التوقيت الصيفي', '2027-10-28T23:30:00+02:00'], ['بعدها بيوم', '2027-10-29T00:20:00+02:00']]) {
    const db = {}; for (let i = 0; i < 400; i++) { const k = key(i, when.slice(0, 10)); db['days/' + k] = { d: k, v: { fajr: 1, dhuhr: 1, asr: 1, maghrib: 1, isha: 1 }, gr: ['الصحة'], note: '' } }
    const { p, errs, ctx } = await H.open(b, sv.url, { ls: { ...H.base, dySeen: '2099-01-01', 'daftari-db': db }, w: 390, h: 800, init: at(when) }); await sleep(500);
    const t = await p.ev(`[today(),streak().n,document.querySelector('#streak').innerText.slice(0,40),diff(today(),'${key(399, when.slice(0, 10))}')]`);
    ok(t[0] === when.slice(0, 10) && t[1] === 400 && t[2].startsWith('٤٠٠') && t[3] === 399 && !errs.length, nm + ': ٤٠٠ يوم ورا بعض بيتعدّوا كلهم', t); await ctx.close() }
  await b.close(); sv.close(); await H.done() })();
