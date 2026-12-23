/* علامات الفصول على شريط التقدّم في قارئ PDF، والهاتف بطيء (كل فصل بياخد وقت لحد ما مكانه يتعرف):
   الشريط مفتوح قبل ما الفهرس يخلص ← العلامات تظهر لوحدها · الكتاب اتقفل أو اتفتح غيره في النص ← كل كتاب بفصوله هو ومن غير أخطاء.
   طلعت ٢٣ ديسمبر ٢٠٢٦ من إعادة التجارب في أوقات تانية (CLK): العلامات ما كانتش بتظهر غير بعد قفل الشريط وفتحه (من ١٦٨) */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(), A = await L.mkpdf(b, 12), B = await L.mkpdf(b, 4, 'الفصل');
  const { p, errs } = await H.open(b, sv.url, { ls: H.base, w: 390, h: 800 });
  await p.evaluate(v => { window.__pdfs = v }, [A, B]);
  await p.ev(`(async()=>{for(const[i,s]of __pdfs.entries())await lbIdb('readwrite',t=>t.put(Uint8Array.from(atob(s),c=>c.charCodeAt(0)),'t'+i));
    LB.books=[0,1].map(i=>({id:'b'+i,name:['كبير','صغير'][i]+'.pdf',uri:'idb:t'+i,size:9,page:1,t:1,added:Date.now()}));lbSave();
    const o=lbDoc;lbDoc=async b=>{const d=await o(b),g=d.getPageIndex.bind(d);d.getPageIndex=async r=>{await new Promise(z=>setTimeout(z,120));return g(r)};return d};location.hash='#library'})()`);
  await sleep(400);
  const open = (id, n) => p.ev(`(lbOpen('${id}'),1)`).then(() => p.waitForFunction(([n]) => window.__ev('LB.pages') === n && !/^…$/.test(document.querySelector('#libPage').textContent), [n])),
    marks = () => p.evaluate(() => [...document.querySelectorAll('#skimTicks .ch')].map(e => e.title)), same = async n => { const m = await marks(), w = n === 12 ? 'الباب' : 'الفصل'; return m.length === n && m.every((t, i) => t.includes(w) && t.replace(/\D/g, '') === String(i + 1)) };
  await open('b0', 12); await sleep(300); await p.ev('(lbSkimOpen(),1)'); const m0 = (await marks()).length;
  ok(await H.until(() => same(12), 6000), 'الشريط مفتوح والفهرس لسه بيتقري: علامات الـ١٢ فصل بتظهر لوحدها', [m0, await marks()]);
  await p.ev('(lbSkimClose(),lbSkimOpen(),1)'); ok(await same(12), 'وبعد قفله وفتحه: هي هي', await marks()); await p.ev('(lbSkimClose(),lbClose(),1)');
  /* قفل في النص، وفتح التاني على طول */
  await open('b0', 12); await sleep(300); await p.ev('(lbClose(),1)'); await sleep(60); await open('b1', 4); await p.ev('(lbSkimOpen(),1)');
  ok(await H.until(() => same(4), 4000), 'الكتاب الكبير اتقفل وفهرسه بيتقري، واتفتح الصغير: فصول الصغير بس', await marks()); await sleep(1800); ok(await same(4), 'وبعد شوية: لسه فصوله هو', await marks());
  /* وفتح التاني من غير قفل الأول */
  await p.ev('(lbSkimClose(),lbClose(),1)'); await open('b0', 12); await sleep(300); await open('b1', 4); await sleep(2200); await p.ev('(lbSkimOpen(),1)'); ok(await same(4), 'والتاني اتفتح فوق الأول: فصول التاني', await marks());
  ok(!errs.length, 'من غير أخطاء', errs.slice(0, 3)); await b.close(); sv.close(); await H.done()
})();
