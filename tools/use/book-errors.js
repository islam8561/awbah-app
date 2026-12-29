/* «مكتبة أوبة» والنت مقطوع أو الملف ناقص: كل رسالة بالعربي، وإلغاء النسخة مش «تم» */
const H=require('../upgrade/h.js'),{ok,sleep}=H;
(async()=>{const sv=await H.serve(process.env.WWW||H.NEW,0),b=await H.chromium.launch();
const x=await H.open(b,sv.url,{ls:H.base,init:`window.__R={'Share.share':()=>Promise.reject(Error('Share canceled')),'Filesystem.writeFile':()=>Promise.resolve({uri:'file:///x'})}`}),p=x.p;await sleep(400);
const toast=()=>p.evaluate(()=>{const t=document.querySelector('#toast');return t&&!t.hidden?t.textContent:''}),ar=t=>/[\u0621-\u064a]/.test(t)&&!/[A-Za-z]/.test(t);
const dl=(n,f)=>p.ev(`(async()=>{const f=window.fetch;window.fetch=${f};try{await bkDownload({id:'zz',file:'z.json',size:${n},ver:1})}finally{window.fetch=f}return $('#bkMsg').textContent})()`);
for(const[n,sz,f]of[['مفيش نت',9,`()=>Promise.reject(new TypeError('Failed to fetch'))`],['الملف مقطوع',0,`async()=>new Response('{"title":"ا","chap')`],['النت قطع في النص',99,`async()=>new Response(new ReadableStream({start(c){c.enqueue(new TextEncoder().encode('{"t'));setTimeout(()=>c.error(new TypeError('network error')),50)}}))`],['الملف مش موجود',99,`async()=>new Response('x',{status:404})`]]){const m=await dl(sz,f);ok(ar(m),n+': رسالة بالعربي',m)}
await p.ev(`(async()=>{await $('#bk').onclick();return 1})()`);let t=await p.ev(`$('#bkMsgT').textContent`)+' '+await toast();ok(!/✓|حُفظت|تم /.test(t.replace('لم تُحفظ',''))&&/لم تُحفظ/.test(t),'قفل نافذة الحفظ: «لم تُحفظ النسخة» مش «تم»',t);
await b.close();sv.close();await H.done()})();
