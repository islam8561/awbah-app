/* سماع أصوات الأذان من الإعدادات: تشغيل وإيقاف وتبديل، من غير نت، ملف ناقص، مؤذن من الهاتف، المختصر، والتنزيل بنسبته، ومراقبة الأذان من الصفحة */
const L = require('./lib.js'), { H } = L, { ok, sleep } = H;
(async () => {
  const sv = await H.serve(process.env.WWW || H.NEW, 0), b = await H.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const wav = H.wav(8).toString('base64');
  const x = await H.open(b, sv.url, { ls: H.base, w: 390, h: 800, R: {}, init: `window.__ADHAN_BASE='/__far/';window.__pl=[];const _p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!window.__pl.includes(this))window.__pl.push(this);return _p.call(this)};` }), p = x.p;
  /* الملفات البعيدة: صوت قصير */
  await p.route('**/__far/**', async r => { const m = await p.evaluate(() => window.__farMode || 'ok').catch(() => 'ok'); if (m === 'ok') return r.fulfill({ status: 200, contentType: 'audio/wav', body: Buffer.from(wav, 'base64') }); if (m === '404') return r.fulfill({ status: 404, body: '' }); return r.abort() });
  await sleep(400);
  const play = () => p.evaluate(() => window.__pl.filter(a => !a.paused && !a.ended).length);
  const lab = () => p.evaluate(() => [...document.querySelectorAll('#ssB [data-adp]')].map(b => (b.dataset.adk || '') + ':' + (/إيقاف/.test(b.textContent) ? '■' : '▶')));
  const toastT = () => p.evaluate(() => { const t = document.querySelector('#toast'); return t && !t.hidden ? t.textContent : '' });
  await p.evaluate(() => { location.hash = '#settings' }); await sleep(200);
  const keys = await p.ev(`Object.keys(SRD).filter(k=>SRD[k].play)`); console.log('نوافذ فيها سماع:', keys);
  await p.ev(`(()=>{PR.custom=[{id:'custom/c1',name:'مؤذن الحي'}];savePR();window.__R['Filesystem.readFile']=()=>new Promise(r=>setTimeout(()=>r({data:${JSON.stringify(wav)}}),window.__rd||0))})()`);
  for (const k of keys) {
    await p.ev(`ssOpen('${k}')`); await sleep(120); const L0 = await lab(); if (!L0.length) { ok(false, k + ': مفيش زرار سماع'); continue }
    const bt = i => p.evaluate(i => document.querySelectorAll('#ssB [data-adp]')[i].click(), i);
    await bt(0); await sleep(250); let n = await play(), l = await lab(); ok(n === 1 && l[0].endsWith('■') && l.filter(s => s.endsWith('■')).length === 1, k + ': أول صوت اشتغل وزراره «إيقاف»', [n, l]);
    await bt(1); await sleep(250); n = await play(); l = await lab(); ok(n === 1 && l[1].endsWith('■') && l.filter(s => s.endsWith('■')).length === 1, k + ': التاني يشتغل والأول يقف', [n, l]);
    /* اختيار الصف والصوت شغال: الزرار يفضل صادق */
    await p.evaluate(() => { const o = document.querySelectorAll('#ssB .sso[data-sso]'); o[o.length > 2 ? 2 : 0].click() }); await sleep(120); n = await play(); l = await lab(); ok(n === l.filter(s => s.endsWith('■')).length, k + ': بعد اختيار صف الزرار يقول الحقيقة', [n, l]);
    await p.evaluate(() => { const t = [...document.querySelectorAll('#ssB [data-adp]')].find(b => /إيقاف/.test(b.textContent)); if (t) t.click() }); await sleep(80);
    ok(await play() === 0, k + ': إيقاف'); await p.ev('ssClose()');
    await p.ev(`ssOpen('${k}')`); await sleep(60); await bt(0); await sleep(150); await p.ev('ssClose()'); await sleep(100); ok(await play() === 0, k + ': قفل النافذة بيوقف الصوت');
  }
  /* مؤذن من الهاتف: قراية الملف بتاخد وقت */
  const vk = keys[0]; await p.evaluate(() => { window.__rd = 400 }); await p.ev(`ssOpen('${vk}')`); await sleep(100);
  const ci = await p.evaluate(() => [...document.querySelectorAll('#ssB [data-adp]')].findIndex(b => b.dataset.adk === 'custom/c1')); ok(ci >= 0, 'مؤذن الهاتف في القايمة', await lab());
  if (ci >= 0) {
    const bt = i => p.evaluate(i => document.querySelectorAll('#ssB [data-adp]')[i].click(), i);
    await bt(ci); await sleep(700); ok(await play() === 1, 'مؤذن الهاتف: اشتغل', await play()); await bt(ci); await sleep(80); ok(await play() === 0, 'ووقف');
    await bt(ci); await sleep(60); await bt(0); await sleep(900); ok(await play() === 1, 'دوسة على صوت تاني والملف لسه بيتقرا: صوت واحد بس', [await play(), await lab()]); await p.ev('stopAdhan()'); await p.evaluate(() => window.__pl.forEach(a => a.pause()));
    await bt(ci); await sleep(60); await bt(ci); await sleep(900); ok(await play() <= 1, 'دوستين ورا بعض على مؤذن الهاتف: مش صوتين', await play()); await p.evaluate(() => window.__pl.forEach(a => a.pause())); await p.ev('stopAdhan()');
    await bt(ci); await sleep(60); await p.ev('ssClose()'); await sleep(900); ok(await play() === 0, 'قفل النافذة والملف لسه بيتقرا: ما يشتغلش بعدها', await play()); await p.evaluate(() => window.__pl.forEach(a => a.pause())); await p.ev('stopAdhan()');
    await p.ev(`window.__R['Filesystem.readFile']=()=>Promise.reject(new Error('File does not exist'))`); await p.ev(`ssOpen('${vk}')`); await sleep(80); await bt(ci); await sleep(300); ok(await play() === 1, 'ملفه مش موجود: الافتراضي بدل السكوت', [await play(), await toastT()]); await p.ev('ssClose()'); await sleep(60);
  }
  /* صوت للتنزيل: من غير نت، رابط بايظ */
  await p.ev(`ssOpen('${vk}')`); await sleep(80); const far = await p.evaluate(() => [...document.querySelectorAll('#ssB .sdl [data-adp]')].length); ok(far > 0, 'أصوات للتنزيل', far);
  const fb = () => p.evaluate(() => document.querySelector('#ssB .sdl [data-adp]').click());
  await p.context().setOffline(true); await sleep(50); await fb(); await sleep(150); ok(/دون اتصال بالإنترنت/.test(await toastT()) && !(await lab()).some(s => s.endsWith('■')), 'من غير نت: رسالة والزرار زي ما هو', await toastT()); await p.context().setOffline(false);
  await p.evaluate(() => { window.__farMode = '404' }); await fb(); await sleep(500); ok(/تعذّر تحميل الصوت/.test(await toastT()) && !(await lab()).some(s => s.endsWith('■')), 'الملف مش على السيرفر: رسالة', await toastT());
  await p.evaluate(() => { window.__farMode = 'ok' }); await fb(); await sleep(400); ok(await play() === 1, 'من النت: اشتغل'); await p.ev('stopAdhan()');
  /* التنزيل بالنسبة، والنافذة مفتوحة */
  const a0 = await p.ev(`(()=>{const id=document.querySelector('#ssB [data-adlg]').dataset.adlg;const a=ADL.find(z=>z.id===id);return{id,b:a.b,k:adlKey(a)}})()`);
  await p.ev(`(()=>{const R=window.__R,F=window.__fs={};R['Filesystem.deleteFile']=o=>{delete F[o.path];return Promise.resolve()};R['Filesystem.mkdir']=()=>Promise.resolve();R['Filesystem.stat']=o=>F[o.path]?Promise.resolve({size:F[o.path]}):Promise.reject(new Error('x'));R['Filesystem.rename']=o=>{F[o.to]=F[o.from];delete F[o.from];return Promise.resolve()};
    R['Filesystem.downloadFile']=o=>new Promise((res,rej)=>{let n=0;const t=setInterval(()=>{n+=25;(window.__L.progress||[]).forEach(f=>f({url:o.url,bytes:${a0.b}*n/100,contentLength:${a0.b}}));window.__seen=(window.__seen||[]).concat((document.querySelector('[data-adlg="${a0.id}"]')||{}).textContent);if(n>=100){clearInterval(t);if(window.__cut){F[o.path]=5000;res({path:o.path})}else{F[o.path]=${a0.b};res({path:o.path})}}},60)})})()`);
  console.log('المستمعين:', await p.evaluate(() => Object.keys(window.__L || {}).join(' ')));
  await p.evaluate(() => { window.__cut = 1; document.querySelector('#ssB [data-adlg]').click() }); await sleep(700); ok(/تعذّر التنزيل/.test(await toastT()) && !await p.ev(`ADLD['${a0.k}']`) && await p.evaluate(() => !Object.keys(window.__fs).length), 'النت قطع في النص: مفيش ملف ناقص', [await toastT(), await p.evaluate(() => window.__fs)]);
  await p.evaluate(() => { window.__cut = 0; window.__seen = []; document.querySelector('#ssB [data-adlg]').click() }); await sleep(700); const seen = await p.evaluate(() => window.__seen); ok(await p.ev(`ADLD['${a0.k}']===1`) && /تم تنزيل/.test(await toastT()) && seen.some(s => /٢٥٪|٥٠٪|٧٥٪/.test(s)), 'نزل، والنسبة بانت', [seen, await toastT(), await p.evaluate(() => window.__fs)]);
  /* المتنزّل بقى صف يتختار، وبعد حفظه ومسحه يرجع الافتراضي */
  await p.ev(`ssPaint()`); const row = await p.evaluate(k => !!document.querySelector('#ssB [data-sso="' + k + '"]'), a0.k); ok(row, 'المتنزّل بقى في القايمة');
  if (row) { await p.evaluate(k => document.querySelector('#ssB [data-sso="' + k + '"]').click(), a0.k); await p.click('#ssOk'); await sleep(200); ok(await p.ev(`PR.voice==='${a0.k}'||PR.fvoice==='${a0.k}'`), 'اتحفظ'); p.on('dialog', d => d.accept().catch(() => { })); await p.ev(`ssOpen('${vk}')`); await sleep(80); await p.evaluate(() => { const d = document.querySelector('#ssB [data-adldel]'); d && d.click() }); await sleep(250); ok(await p.ev(`PR.voice!=='${a0.k}'&&PR.fvoice!=='${a0.k}'&&!ADLD['${a0.k}']`), 'اتمسح ورجع للافتراضي', await toastT()); await p.ev('ssClose()') }
  /* الأذان المختصر: يقف عند ADCUT */
  const sh = await p.ev(`(()=>{const el=new Audio('/__far/x.mp3');adpGo(el,'z',null,false,1.2);window.__z=el;return 1})()`); await sleep(700); const vol = await p.evaluate(() => window.__z.volume); await sleep(1100); ok(await p.evaluate(() => window.__z.paused && window.__z.currentTime < 1.9), 'المختصر وقف في ميعاده', [vol, await p.evaluate(() => window.__z.currentTime)]);
  /* مراقبة أذان الصفحة: إشعار يوطّيه، مكالمة توقفه، الهاتف بدأ هو */
  const w = async (st) => { await p.evaluate(() => { window.__pl.forEach(a => a.pause()); window.__pl.length = 0 }); await p.evaluate(s => { window.__ast = s; window.__R['AwbahNative.adhanState'] = () => Promise.resolve(window.__ast) }, { playing: false, call: false, duck: false }); await p.ev(`(()=>{showAlert('أذان','١٢','adhan');playAdhan('qatami');watchAdhan(AN())})()`); await sleep(200); await p.evaluate(s => { window.__ast = s }, st); await sleep(1700); return p.evaluate(() => ({ on: window.__pl.filter(a => !a.paused).length, v: (window.__pl[window.__pl.length - 1] || {}).volume, al: document.querySelector('#alOv').hidden })) };
  let r = await w({ playing: false, call: false, duck: true }); ok(r.on === 1 && Math.abs(r.v - .2) < .01 && !r.al, 'إشعار أثناء الأذان: الصوت يوطى', r); await p.evaluate(() => { window.__ast = { playing: false } }); await sleep(1600); ok(await p.evaluate(() => window.__pl[window.__pl.length - 1].volume === 1), 'ويرجع'); await p.ev('stopAdhan()');
  r = await w({ call: true }); ok(r.on === 0 && r.al, 'مكالمة: الأذان يقف والشاشة تتقفل', r); r = await w({ playing: true }); ok(r.on === 0, 'الهاتف بدأ يأذّن: صوت واحد', r);
  ok(!x.errs.length,'من غير أخطاء في الكود',x.errs); await b.close(); sv.close(); await H.done()
})();
