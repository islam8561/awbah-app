/* تشطيب الشكل اللي اتمسك بالعين (٣ يناير ٢٠٢٧): وقت الصلاة في القوس سطر واحد على كل المقاسات والخطوط، وسهم القوايم بعيد عن حرف الخانة */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(), u0 = typeof H.base.ui === 'string' ? JSON.parse(H.base.ui) : H.base.ui || {};
  for (const [w, sc] of [[390, 100], [360, 100], [320, 100], [360, 130]]) {
    const x = await H.open(b, sv.url, { ls: { ...H.base, ui: { ...u0, sc } }, ctx: await L.ctx(b, w, 800, { deviceScaleFactor: 1 }) }), p = x.p; await sleep(300);
    const bad = JSON.parse(await p.ev(`(async()=>{const B=[],A=[...document.querySelectorAll('.arch')],s=A[1].querySelector('small');s.textContent=NUM('11:59')+' ص';
      for(const f of ['Amiri','Noto Sans Arabic','Tajawal','Almarai','Cairo','IBM Plex Sans Arabic','Noto Naskh Arabic']){document.body.style.fontFamily='"'+f+'"';await document.fonts.load('13px "'+f+'"',s.textContent);const r=document.createRange();r.selectNodeContents(s);const q=r.getBoundingClientRect(),a=A[1].getBoundingClientRect(),t=A.map(e=>Math.round(e.querySelector('b').getBoundingClientRect().top));
        if(q.height>parseFloat(getComputedStyle(s).fontSize)*3*(document.body.currentCSSZoom||${sc/100})||q.left<a.left||q.right>a.right||Math.max(...t)-Math.min(...t)>1)B.push([f,+q.width.toFixed(1),+a.width.toFixed(1),t])}return JSON.stringify(B)})()`));
    ok(!bad.length, `${w} بخط ${sc}٪: «١١:٥٩ ص» سطر واحد جوّه القوس، وأسماء الصلوات على خط واحد (٧ خطوط)`, bad);
    if (w === 390) { const s = JSON.parse(await p.ev(`JSON.stringify([...document.querySelectorAll('.view select')].map(e=>{const c=getComputedStyle(e);return[e.id||e.name,c.appearance||c.webkitAppearance,(c.backgroundImage.match(/gradient/g)||[]).length,parseFloat(c.paddingLeft)]}))`)); ok(s.length > 3 && s.every(e => e[1] === 'none' && e[2] >= 2 && e[3] >= (/^kh/.test(e[0]) ? 18 : 30)), 'كل القوايم في الصفحات: السهم بتاعنا ومكانه متساب', s.filter(e => !(e[1] === 'none' && e[2] >= 2 && e[3] >= (/^kh/.test(e[0]) ? 18 : 30)))) }
    ok(!x.errs.length, 'مفيش أخطاء', x.errs); await x.ctx.close() }
  await b.close(); sv.close(); await H.done() })().catch(e => { console.log('✗ ' + e.stack); process.exit(1) });
