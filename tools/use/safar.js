/* «في المواصلات»: كل زرار كبير بيشغّل الجزء بتاعه، ودعاء الركوب والسفر بنصهم من حصن المسلم */
const L = require('./lib.js'), { H } = L, { ok, sleep, until } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(), E = [];
  const play = () => { window.__pl = []; const P = HTMLMediaElement.prototype; let st = new WeakMap(); P.play = function () { st.set(this, 1); window.__pl.push(this.src); setTimeout(() => { this.onplay && this.onplay(); this.dispatchEvent(new Event('play')) }, 0); return Promise.resolve() }; P.pause = function () { st.delete(this); setTimeout(() => { this.dispatchEvent(new Event('pause')) }, 0) }; Object.defineProperty(P, 'paused', { get() { return !st.has(this) } }) };
  const op = async (w, ls = {}) => { const y = await H.open(b, sv.url + '#safar', { w, h: 800, ls: { ...H.base, ...ls }, init: play }); E.push(y.errs); await sleep(500); return y.p };
  let p = await op(390); ok(await p.isVisible('#v-safar.on') && await p.innerText('#vTitle') === 'في المواصلات', 'القسم اتفتح باسمه');
  await until(() => p.ev("document.querySelectorAll('#sfBox details').length===2")); const D = await p.ev("[...document.querySelectorAll('#sfBox details p:not(.sub)')].map(e=>e.textContent).join('|')"), J = JSON.parse(require('fs').readFileSync(H.NEW + '/data/hisn.json', 'utf8')).filter(c => c.id === 95 || c.id === 96).map(c => c.z.map(z => z.t).join('|')).join('|');
  ok(D === J, 'الدعاءين بالحرف زي حصن المسلم');
  await p.click('[data-sfd="96"] summary'); await sleep(60); await p.ev('renderSafar()'); ok(await p.ev(`$('[data-sfd="96"]').open`), 'الدعاء المفتوح بيفضل مفتوح بعد إعادة الرسم');
  await p.click('[data-sf="az"]'); await until(() => p.ev("S.view==='adhkar'&&PA.i>=0")); ok(await p.ev("A.cat===sfAz()&&PA.cat===A.cat") && (await p.evaluate(() => __pl.length)) >= 1, 'أذكار الوقت بدأت بالصوت على طول');
  await p.ev("location.hash='#safar'"); await sleep(150); await p.click('[data-sf="sb"]'); await sleep(200); ok(await p.ev("S.view") === 'sebha', 'السبحة اتفتحت');
  await p.ev("location.hash='#safar'"); await sleep(150); await p.click('[data-sf="ls"]'); await sleep(200); ok(await p.ev("S.view") === 'listen', 'مفيش سورة قبل كده: اختيار السورة');
  p = await op(320, { listen: { m: 'q', r: 'husary_r1', auto: 1, rep: 0, wird: { r: 'husary_r1', s: 18, t: 95 } } }); ok(/الكهف/.test(await p.innerText('[data-sf="ls"]')), 'بيقول السورة اللي وقف عندها');
  await p.click('[data-sf="ls"]'); await until(() => p.ev('LP.el&&!LP.el.paused')); await sleep(80); ok(await p.ev("LP.it.s===18&&LP.seek===95") && /إيقاف/.test(await p.innerText('[data-sf="ls"]')), 'كمّلت من نفس الموضع، والزرار بقى إيقاف', await p.innerText('[data-sf="ls"]'));
  await p.click('[data-sf="ls"]'); await sleep(120); ok(await p.ev('LP.el.paused') && /متابعة/.test(await p.innerText('[data-sf="ls"]')), 'وقفت وفضل في نفس الصفحة');
  ok(await p.ev("document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.sfB')].every(e=>e.getBoundingClientRect().height>=80)"), 'أزرار كبيرة ومن غير تمدد على ٣٢٠');
  await p.ev("UI.hideTabs=['safar'];renderBnav()"); ok(!await p.ev(`!!$('#moreG a[href="#safar"]')`), 'ينفع يتخفى من «المزيد»');
  ok(!E.flat().length, 'من غير أخطاء في الكود', E.flat()); await b.close(); sv.close(); await H.done()
})();
