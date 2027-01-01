const L=require('./lib.js'),{H}=L,{ok,sleep}=H;
(async()=>{const sv=await H.serve(H.NEW,0),b=await H.chromium.launch();const pdf=await L.mkpdf(b,12);
const ctx=await L.ctx(b),x=await H.open(b,sv.url,{ls:H.base,ctx}),p=x.p,T=await L.touch(ctx,p);
await p.evaluate(v=>{window.__pdf=v},pdf);
await p.ev(`(async()=>{const u=Uint8Array.from(atob(__pdf),c=>c.charCodeAt(0));await lbIdb('readwrite',s=>s.put(u,'t1'));LB.books=[{id:'b1',name:'أول.pdf',uri:'idb:t1',size:u.length,page:1,t:1,added:Date.now()}];lbSave();location.hash='#library'})()`);await sleep(400);
await p.ev(`(()=>{lbOpen('b1');return 1})()`);await p.waitForFunction(()=>window.__ev('LB.pages')===12&&window.__ev('LBS.lines.length')>0);
const st=()=>p.ev(`(()=>{const el=lbSlot(LB.page),v=$('#libView');return{pg:LB.page,flow:LB.flow,z:+(LB.z||1).toFixed(3),t:$('#libPage').textContent,st:Math.round(v.scrollTop),sh:v.scrollHeight,vis:(lbFlowVis()||{}).c,slotTop:el?Math.round(el.offsetTop-v.scrollTop):null,box:($('#libPageBox').parentNode.dataset||{}).p||$('#libPageBox').parentNode.id,ths:[...document.querySelectorAll('#libStrip .lbslot')].filter(e=>e.querySelector('canvas.th')).map(e=>+e.dataset.p),cvis:$('#libCanvas').style.visibility,first:(LBS.lines[1]||{}).text||'',saved:LB.books[0].page}})()`);
const toast=()=>p.evaluate(()=>{const t=document.querySelector('#toast');return t&&!t.hidden?t.textContent:''});
await p.click('#libFlowB');await sleep(900);let s=await st();console.log(s,await toast());ok(s.flow==='scroll'&&s.box==='1','وضع التمرير اشتغل',s);
const bx=await p.evaluate(()=>{const r=document.querySelector('#libView').getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}}),cy=bx.y+bx.h/2,cx=bx.x+bx.w/2;
await T.move([[cx,cy+200]],[[cx,cy-200]],250,10);await sleep(1500);s=await st();console.log(s);ok(s.pg===s.vis&&s.box===String(s.pg)&&s.t.includes('صفحة '+'٠١٢٣٤٥٦٧٨٩'[s.pg]),'تمرير باللمس: الصفحة والرقم ورا اللي على الشاشة',s);
for(let i=0;i<5;i++){await T.move([[cx,cy+220]],[[cx,cy-220]],120,8);await sleep(120)}await sleep(1600);s=await st();console.log(s);ok(s.pg===s.vis&&s.box===String(s.pg)&&s.pg>3,'تمرير سريع كذا مرة',s);
const near=await p.ev(`(()=>{const r=lbFlowVis(),o=[];for(let p=r.a;p<=r.b;p++){const e=lbSlot(p);o.push([p,!!e.querySelector('canvas.th')||e.contains($('#libCanvas'))])}return o})()`);ok(near.every(n=>n[1]),'كل صفحة على الشاشة مرسومة',near);
ok(s.saved===s.pg,'مكان القراءة اتحفظ',s);
/* قفزة لصفحة */
await p.click('#libPage');await sleep(200);await p.fill('#skimPg','9');await p.click('#skimOk');await sleep(900);s=await st();ok(s.pg===9&&s.box==='9'&&Math.abs(s.slotTop)<8,'انتقال لصفحة ٩: على أولها',s);
await p.click('#libBack');await sleep(900);let s2=await st();ok(s2.pg!==9&&s2.box===String(s2.pg),'العودة للموضع السابق',s2);
/* الأزرار */
/* التمرير السريع ممكن يوصل لآخر صفحة (على Chromium قديم بيوصل): «التالية» مقفولة عندها وأولها ما بيطلعش لفوق، فنرجع ٣ صفحات */
let p0=s2.pg;if(await p.isDisabled('#libNext'))for(let i=0;i<3;i++){await p.click('#libPrev');await sleep(700);p0--}
await p.click('#libNext');await sleep(700);s=await st();ok(s.pg===p0+1&&Math.abs(s.slotTop)<8,'التالية',s);await p.click('#libPrev');await sleep(700);s=await st();ok(s.pg===p0&&Math.abs(s.slotTop)<8,'السابقة',s);
/* تكبير */
await T.move([[cx-40,cy],[cx+40,cy]],[[cx-80,cy],[cx+80,cy]]);await sleep(1200);s=await st();console.log(s);ok(s.z>1.6&&s.pg===p0,'تكبير بإصبعين في التمرير: نفس الصفحة',s);
await T.move([[cx,cy+200]],[[cx,cy-200]],250,10);await sleep(1500);s=await st();ok(s.pg===s.vis&&s.box===String(s.pg),'تمرير وهو مكبّر',s);
await T.move([[cx-120,cy],[cx+120,cy]],[[cx-40,cy],[cx+40,cy]]);await sleep(1200);s=await st();ok(s.z===1,'تصغير',s);
/* تغيير مقاس الشاشة */
{const top=()=>p.ev(`(()=>{const v=$('#libView').getBoundingClientRect(),r=lbSlot(LB.page).getBoundingClientRect();return[LB.page,Math.round(r.top-v.top)]})()`),R=[],pg0=(await st()).pg;for(const[f,n]of[['lbGotoPage(7)',7],['lbStep(1)',8],['lbStep(-1)',7],['lbGotoPage('+pg0+')',pg0]]){await p.ev(`(${f},1)`);await sleep(900);const t=await top();if(t[0]!==n||t[1]<0||t[1]>14)R.push([f,t])}ok(!R.length,'رقم صفحة و«التالية» و«السابقة»: الصفحة بتبان من أولها (كان أول ١٠٩ بكسل مستخبي)',R)}
const q=s.pg;await p.setViewportSize({width:700,height:390});await sleep(1500);s=await st();console.log(s);ok(s.pg===q&&s.vis===q,'لفّ الهاتف: نفس الصفحة',[q,s]);await p.setViewportSize({width:390,height:800});await sleep(1500);s=await st();ok(s.pg===q&&s.vis===q,'رجع',[q,s]);
/* قفل وفتح: على نفس الصفحة وبنفس الوضع */
await p.click('#lbClose');await sleep(300);await p.ev(`(()=>{lbOpen('b1');return 1})()`);await sleep(1500);s=await st();ok(s.pg===q&&s.flow==='scroll'&&s.box===String(q)&&Math.abs(s.slotTop)<8,'قفل وفتح: نفس الصفحة ونفس الوضع',s);
await p.click('#libFlowB');await sleep(900);s=await st();ok(s.flow==='swipe'&&s.pg===q&&s.box==='libView',"رجوع لوضع السحب",s);console.log(await toast());
ok(!x.errs.length,'من غير أخطاء في الكود',x.errs);await b.close();sv.close();await H.done()})();
