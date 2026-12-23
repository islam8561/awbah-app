/* البحث بالأرقام: «١٢» و«12» نفس الحاجة في كل خانات البحث */
const L=require('./lib.js'),{H}=L,{ok,sleep}=H;
(async()=>{const sv=await H.serve(process.env.WWW||H.NEW,0),b=await H.chromium.launch();const x=await H.open(b,sv.url,{ls:H.base}),p=x.p;await sleep(300);
for(const a of['الدرس ١٢','الدرس 12'])for(const q of['12','١٢'])ok(await p.ev(`!!qHit(${JSON.stringify(a)},${JSON.stringify(q)})`),`«${q}» بتلاقي «${a}»`);
ok(await p.ev(`stN('١٢')===stN('12')`),'وفي الإعدادات');ok(!await p.ev(`!!qHit('الدرس ١٢','٣')`),'ورقم تاني لأ');
await b.close();sv.close();await H.done()})();
