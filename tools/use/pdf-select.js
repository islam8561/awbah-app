const L=require('./lib.js'),{H}=L,{ok,sleep}=H;
(async()=>{const sv=await H.serve(H.NEW,0),b=await H.chromium.launch();const pdf=await L.mkpdf(b,6);
const ctx=await L.ctx(b),x=await H.open(b,sv.url,{ls:H.base,ctx,init:`window.__R={'Clipboard.write':()=>Promise.resolve({})};navigator.clipboard&&(navigator.clipboard.writeText=t=>{window.__clip=t;return Promise.resolve()})`}),p=x.p,T=await L.touch(ctx,p);
await p.evaluate(v=>{window.__pdf=v},pdf);
await p.ev(`(async()=>{const u=Uint8Array.from(atob(__pdf),c=>c.charCodeAt(0));await lbIdb('readwrite',s=>s.put(u,'t1'));LB.books=[{id:'b1',name:'أول.pdf',uri:'idb:t1',size:u.length,page:1,t:1,added:Date.now()}];lbSave();location.hash='#library'})()`);await sleep(400);
await p.ev(`(()=>{lbOpen('b1');return 1})()`);await p.waitForFunction(()=>window.__ev('LB.pages')===6&&window.__ev('LBS.lines.length')>0);
const toast=()=>p.evaluate(()=>{const t=document.querySelector('#toast');return t&&!t.hidden?t.textContent:''});
/* مكان كل سطر على الشاشة من النص الحقيقي، ومكان علامة التحديد */
const geo=()=>p.ev(`(()=>{const sp=[...document.querySelectorAll('#libText span')].filter(s=>s.textContent.trim()).map(s=>{const r=s.getBoundingClientRect();return{t:s.textContent,x:r.x,y:r.y,w:r.width,h:r.height}});const hl=[...document.querySelectorAll('#libHl i')].map(s=>{const r=s.getBoundingClientRect();return{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}});const hs=[...document.querySelectorAll('#libHlS i')].map(s=>{const r=s.getBoundingClientRect();return{c:s.dataset.c,x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}});const b=$('#libSelB').getBoundingClientRect();return{sp,hl,hs,sel:LQSEL,bar:$('#libSelB').hidden?null:[Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)],view:(r=>[r.y,r.bottom])($('#libView').getBoundingClientRect())}})()`);
const rows=async()=>{const g=await geo(),R=[];for(const s of g.sp.sort((a,b)=>(a.y+a.h/2)-(b.y+b.h/2))){const m=s.y+s.h/2,l=R[R.length-1];if(l&&Math.abs(m-l.m)<7){l.y0=Math.min(l.y0,s.y);l.y1=Math.max(l.y1,s.y+s.h);l.x0=Math.min(l.x0,s.x);l.x1=Math.max(l.x1,s.x+s.w)}else R.push({m,y0:s.y,y1:s.y+s.h,x0:s.x,x1:s.x+s.w})}return R.map(r=>({...r,x:(r.x0+r.x1)/2,y:(r.y0+r.y1)/2}))};
const N={1:1,3:4},row=async i=>(await rows())[i];
const near=(h,r)=>h&&h.y<=r.y&&h.y+h.h>=r.y&&h.x<=r.x&&h.x+h.w>=r.x&&h.h<(r.y1-r.y0)*2.4;
const line=async(tag)=>{const r=await row(4);await T.tap(r.x,r.y);await sleep(200);const g=await geo();ok(/السطر الثالث/.test(g.sel)&&g.hl.length===1&&near(g.hl[0],r),tag+': دوسة على سطر بتحدّده هو، والعلامة عليه',[g.sel,g.hl,r]);return{r,g}};
let q=await line('عادي');ok(q.g.bar&&q.g.bar[1]>=q.g.view[0]-2&&q.g.bar[1]+q.g.bar[3]<=q.g.view[1]+2,'شريط التحديد ظاهر جوّه الصفحة',q.g.bar);
const r2=await row(1);await T.tap(r2.x,r2.y);await sleep(200);let g=await geo();ok(g.hl.length===4&&/السطر الأول[\s\S]*السطر الثالث/.test(g.sel),'دوسة على سطر تاني: التحديد من الأول للتالت',[g.sel,g.hl.length]);
await p.click('#libSelB [data-sel="cp"]');await sleep(200);console.log(JSON.stringify(await p.evaluate(()=>window.__clip)),await toast());
/* التظليل */
await line('بعد النسخ');await p.click('#libSelB [data-sel="hl"]');await sleep(200);await p.click('[data-hlc="g"]');await p.fill('#hlNote','ملاحظة');await p.click('#hlSave');await sleep(300);g=await geo();const rr=await row(4);ok(g.hs.length===1&&g.hs[0].c==='g'&&near(g.hs[0],rr),'التظليل على السطر نفسه',g.hs);
/* قص الهوامش */
await p.click('#libCropB');await sleep(400);console.log(await toast(),await p.ev(`$('#libPageBox').style.transform`));g=await geo();let r3=await row(4);ok(near(g.hs[0],r3),'قص الهوامش: التظليل لسه على سطره',[g.hs[0],r3]);
await line('قص الهوامش');await p.click('#libSelB [data-sel="x"]');await sleep(150);
await p.click('#libNext');await sleep(900);await line('قص الهوامش وصفحة جديدة');await p.click('#libSelB [data-sel="x"]');await sleep(150);
await p.click('#libPrev');await sleep(900);g=await geo();r3=await row(4);ok(g.hs.length===1&&near(g.hs[0],r3),'رجع للصفحة: التظليل على سطره',[g.hs,r3]);
/* اقتبس كصورة والهوامش مقصوصة */
await p.click('#libShot');await sleep(150);const A=[r3.x1-10,r3.y0-10],B=[r3.x0+10,r3.y1+10];await T.ev('touchStart',[A]);for(let i=1;i<=6;i++){await T.ev('touchMove',[[A[0]+(B[0]-A[0])*i/6,A[1]+(B[1]-A[1])*i/6]]);await sleep(16)}await T.settle();
let bx=await p.evaluate(()=>{const e=document.querySelector('.libcroprect');if(!e)return null;const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round)});ok(bx&&Math.abs(bx[0]-B[0])<4&&Math.abs(bx[1]-A[1])<4&&Math.abs(bx[2]-A[0])<4&&Math.abs(bx[3]-B[1])<4,'قص الهوامش: مستطيل الاقتباس تحت الإصبع',[bx,A,B]);await T.ev('touchEnd',[]);await sleep(400);
ok(await p.evaluate(()=>!document.querySelector('#qsv').hidden&&!!document.querySelector('#qsvPrev img')),'وفتح نافذة الاقتباس بالصورة');
await p.evaluate(async()=>{const im=document.querySelector('#qsvPrev img');await im.decode().catch(()=>{});window.__im=im.src});const u=await p.evaluate(()=>window.__im);L.save('crop1.jpg',u);
ok(!x.errs.length,'من غير أخطاء في الكود',x.errs);await b.close();sv.close();await H.done()})();
