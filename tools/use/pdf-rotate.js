const L=require('./lib.js'),{H}=L,{ok,sleep}=H;
(async()=>{const sv=await H.serve(process.env.WWW||H.NEW,0),b=await H.chromium.launch();const pdf=await L.mkpdf(b,12);
const ctx=await L.ctx(b),x=await H.open(b,sv.url,{ls:{...H.base,libFlow:'scroll'},ctx}),p=x.p,T=await L.touch(ctx,p);
await p.evaluate(v=>{window.__pdf=v},pdf);
await p.ev(`(async()=>{const u=Uint8Array.from(atob(__pdf),c=>c.charCodeAt(0));await lbIdb('readwrite',s=>s.put(u,'t1'));LB.books=[{id:'b1',name:'أول.pdf',uri:'idb:t1',size:u.length,page:1,t:1,added:Date.now()}];lbSave();location.hash='#library'})()`);await sleep(400);
await p.ev(`(()=>{lbOpen('b1');return 1})()`);await p.waitForFunction(()=>window.__ev('LB.pages')===12&&window.__ev('LBS.lines.length')>0);await sleep(500);
const bad=[];let n=0;for(const y of [300,520,700,830,1010,1490,1999,2600]){await p.evaluate(y=>{document.querySelector('#libView').scrollTop=y},y);await sleep(900);const s=()=>p.ev(`(()=>{const v=$('#libView'),r=lbFlowVis(),el=lbSlot(LB.page);return{pg:LB.page,c:r.c,f:+((v.scrollTop+v.clientHeight/2-el.offsetTop)/el.offsetHeight).toFixed(2)}})()`);
 const a=await s();await p.setViewportSize({width:760,height:360});await sleep(700);const q=await s();await p.setViewportSize({width:390,height:800});await sleep(700);const z=await s();n++;if(q.pg!==q.c||q.pg!==a.pg||Math.abs(q.f-a.f)>.06||z.pg!==a.pg||z.pg!==z.c||Math.abs(z.f-a.f)>.06)bad.push([y,a,q,z])}
ok(!bad.length,n+' مكان: لفّ الهاتف ورجوع، نفس الموضع ونفس الصفحة والرقم',bad.slice(0,4));
ok(!x.errs.length,'من غير أخطاء في الكود',x.errs);await b.close();sv.close();await H.done()})();
