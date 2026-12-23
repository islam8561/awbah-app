/* بطاقات الاقتباس: كل كلام جوّه الصورة ومفيش كلام فوق كلام، بأطوال وأسماء كتب مختلفة، والقالبين */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch(); const pdf = await L.mkpdf(b, 4);
  const x = await H.open(b, sv.url, { ls: H.base, w: 390, h: 800, native: !process.env.WEB, R: {}, init: `(()=>{const P=CanvasRenderingContext2D.prototype,f=P.fillText;window.__T=[];P.fillText=function(t,X,Y){const m=this.measureText(t);if(this.canvas.width===1080)window.__T.push({t:String(t).slice(0,30),x0:X-m.actualBoundingBoxLeft,x1:X+m.actualBoundingBoxRight,y0:Y-m.actualBoundingBoxAscent,y1:Y+m.actualBoundingBoxDescent,y:Y,f:this.font.slice(0,40),w:t});return f.apply(this,arguments)}})()` }), p = x.p; await sleep(400);
  const card = (q, o = {}) => p.ev(`(async()=>{const M=${o.tpl==='crop'?10:56};const q=${JSON.stringify(q)};window.__T=[];const c=await lqBuildCard(q,{tpl:'book',book:q.book,page:q.page||0,sec:q.sec||'',text:q.text,logo:false,...${JSON.stringify(o)}});if(!c)return null;const T=window.__T.slice();
    const out=T.filter(t=>t.x0<M||t.x1>c.width-M||t.y0<M||t.y1>c.height-M).map(t=>[t.t,Math.round(t.x0),Math.round(t.x1),Math.round(t.y1)]);
    const R=T.slice().sort((a,b)=>a.y-b.y),ov=[];for(let i=1;i<R.length;i++)if(R[i].f!==R[i-1].f&&R[i].y0<R[i-1].y1-4)ov.push([R[i-1].t,R[i].t,Math.round(R[i-1].y1-R[i].y0)]);
    const words=q.text.split(/\\s+/).filter(Boolean).join(' '),got=T.map(t=>t.w).join(' ');window.__cv=c;const u=c.toDataURL('image/png');return{w:c.width,h:c.height,ra:+(c.height/c.width).toFixed(2),fs:R[0]&&R[0].f,out:out.slice(0,3),ov:ov.slice(0,3),all:got.startsWith(words),png:u.length}})()`);
  const save = async n => { const d = await p.evaluate(() => window.__cv.toDataURL('image/jpeg', .8)); L.save('q-' + n + '.jpg', d) };
  const s1 = 'العلم ما نفع ليس العلم ما حُفظ، ومن طلب العلم لله لم يزل معانًا، ومن طلبه لغير الله لم يزل مهانًا. '; const T = n => s1.repeat(Math.ceil(n / s1.length)).slice(0, n).trim();
  const long = 'الجامع المسند الصحيح المختصر من أمور رسول الله صلى الله عليه وسلم وسننه وأيامه المعروف بصحيح البخاري', sec = 'كتاب الأدب، باب ما جاء في فضل السلام والمصافحة وإفشاء السلام بين الناس وما يُستحب من ذلك وما يُكره';
  let bad = [], n = 0;
  for (const len of [4, 40, 120, 300, 600, 1200, 2500, 5000]) for (const [bk, pg, sc] of [['', 0, ''], ['كتاب قصير', 12, ''], [long, 1234, ''], ['رياض الصالحين', 0, sec]]) {
    const r = await card({ text: T(len), book: bk, page: pg, sec: sc }); n++; if (!r) { bad.push([len, bk.length, 'null']); continue } if (r.out.length || r.ov.length || !r.all || r.png < 3000 || r.ra > (len > 2500 ? 7 : 3.4)) bad.push([len, bk.slice(0, 12), sc.length, r]); if (bk === long && [120, 600, 1200, 2500].includes(len)) { console.log(len, r.w, r.h, r.fs); await save('b' + len) }
  }
  ok(!bad.length, n + ' بطاقة بألوان الكتاب', bad.length); for (const q of bad) console.log('  ', JSON.stringify(q).slice(0, 330));
  /* كلمة طويلة من غير مسافات */
  { const r = await card({ text: 'رابط: https://www.example.org/very/long/path/that/never/ends/and/goes/on/and/on/forever/index.html?x=1234567890', book: 'ك', page: 1 }); ok(r && !r.out.length, 'كلمة طويلة من غير مسافات', r); await save('url') }
  /* من كتاب PDF فعلي: القالبين */
  await p.evaluate(() => { location.hash = '#library' }); await sleep(200);
  await p.setInputFiles('#libFile', { name: 'كتاب التجربة.pdf', mimeType: 'application/pdf', buffer: Buffer.from(pdf, 'base64') }); await p.waitForFunction(() => window.__ev('LB.pages') === 4).catch(() => { }); await sleep(400); const id = await p.ev(`LB.books.map(b=>[b.id,b.name])`); console.log('الكتاب:', id); await p.ev('lbClose()'); await sleep(200);
  if (Array.isArray(id) && id.length) {
    const bid = id[0][0]; const crop = (t, pg, o = {}) => card({ text: t, book: 'كتاب التجربة', bookId: bid, page: pg }, { tpl: 'crop', ...o });
    let r = await crop('السطر الأول من صفحة رقم 2 في الكتاب', 2); ok(r && r.h > 200 && !r.out.length, 'قصّة سطر', r); await save('c1');
    r = await crop('السطر الأول من صفحة رقم 2 في الكتاب والسطر الثاني فيه كلمة مميزة2 للبحث والسطر الثالث يكمل الكلام في نفس الصفحة والسطر الرابع آخر الكلام هنا', 2); ok(r && !r.out.length, 'قصّة ٤ سطور', r); await save('c4');
    r = await crop('السطر الأول من صفحة رقم 2 في الكتاب', 2, { book: long }); ok(r && !r.out.length && !r.ov.length, 'قصّة باسم كتاب طويل', r); await save('cl');
    r = await crop('الباب 2 السطر الثالث يكمل الكلام في نفس الصفحة والسطر الرابع آخر الكلام هنا', 2); ok(r && !r.out.length, 'قصّة فيها كلمات العنوان', r); await save('ct');
    /* كلمات عنوان الصفحة موجودة في الاقتباس: القصّة من الاقتباس مش العنوان */
    const at = async t => p.ev(`(async()=>{const r=await lqCropOf({bookId:'${bid}',page:2,text:${JSON.stringify(t)}});return r?{h:Math.round(r.sh),y:Math.round(r.sy),n:r.hls.length}:r})()`);
    const h1 = await at('السطر الأول من صفحة رقم 2 في الكتاب'), h2 = await at('والسطر الرابع آخر الكلام هنا في الباب'); console.log('مكان القصّة:', h1, h2); ok(h2 && h1 && h2.y > h1.y + 100 && h2.n === 1, 'كلمة من العنوان في الاقتباس: القصّة من مكانه', [h1, h2]);
    r = await crop('كلام مش موجود في الصفحة خالص', 2); ok(r === null, 'كلام مش في الصفحة: رسالة مش صورة غلط', r);
    r = await card({ text: T(300), book: 'كتاب التجربة', bookId: bid, page: 2 }); ok(r && !r.out.length, 'ألوان الكتاب الحقيقية', r); await save('col');
    /* كتاب غلافه تالف: البطاقة تطلع بألوان أوبة، مش «تعذّر تجهيز المعاينة» */
    r = await p.ev(`(async()=>{const f=lqDocFor;for(const k in LQCOL)delete LQCOL[k];try{lqDocFor=async i=>{const d=await f(i),g=d.pdf.getPage.bind(d.pdf);return{own:d.own,pdf:{numPages:d.pdf.numPages,destroy:()=>d.pdf.destroy(),getPage:n=>n===1?Promise.reject(Error('bad page')):g(n)}}};const c=await lqBuildCard({bookId:'${bid}',page:2,text:'نص'},{tpl:'book',book:'كتاب',page:2,text:'نص',logo:false});return c&&c.width}catch(e){return 'خطأ '+e.message}finally{lqDocFor=f}})()`); ok(r === 1080, 'كتاب غلافه تالف: البطاقة تطلع', r);
  }
  /* النافذة: تبديل القالب، اسم وصفحة، مشاركة، إلغاء */
  await p.ev(`(()=>{LQ.list.unshift({id:'qz',t:Date.now(),book:'كتاب التجربة',bookId:${JSON.stringify(Array.isArray(id) && id.length ? id[0][0] : '')},page:2,text:'السطر الأول من صفحة رقم 2 في الكتاب',kind:'q'});lqShare('qz')})()`); await sleep(900); ok(await p.evaluate(() => !!document.querySelector('#lqShPv img')), 'المعاينة ظهرت');
  await p.click('#lqShOv [data-lqtpl="crop"]'); await sleep(900); ok(await p.evaluate(() => !!document.querySelector('#lqShPv img')) && /الجزء المحدد/.test(await p.textContent('#lqShHint')), 'قالب القصّة');
  await p.fill('#lqShPage', '3'); await sleep(1300); console.log('صفحة غلط →', await p.evaluate(() => document.querySelector('#lqShPv').innerText.slice(0, 80) || 'صورة')); await p.fill('#lqShPage', ''); await sleep(1000); console.log('من غير صفحة →', await p.evaluate(() => document.querySelector('#lqShPv').innerText.slice(0, 80) || 'صورة'));
  await p.click('#lqShOv [data-lqtpl="book"]'); await sleep(700);
  await p.ev(`(()=>{window.__R['Filesystem.writeFile']=o=>{window.__w=o;return Promise.resolve({uri:'file:///c/'+o.path})};window.__R['Share.share']=o=>{window.__s=o;return Promise.resolve({})}})()`); await p.click('#lqShGo'); await sleep(300); ok(await p.evaluate(() => /awbah-quote.*png/.test((window.__s || {}).files + '') && window.__w.data.length > 5000), 'المشاركة راحت بصورة');
  await p.ev(`(()=>{window.__R['Share.share']=()=>Promise.reject(new Error('Share canceled'));const t=document.querySelector('#toast');if(t)t.textContent=''})()`); await p.click('#lqShGo'); await sleep(200); ok(!/تعذّر/.test(await p.evaluate(() => (document.querySelector('#toast')||{}).textContent||'')), 'إلغاء المشاركة: مفيش رسالة خطأ'); await p.click('#lqShX'); ok(await p.evaluate(() => document.querySelector('#lqShOv').hidden), 'اتقفلت');
  ok(!x.errs.length,'من غير أخطاء في الكود',x.errs); await b.close(); sv.close(); await H.done()
})();
