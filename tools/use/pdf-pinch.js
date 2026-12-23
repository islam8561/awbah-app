/* التكبير بإصبعين: النقطة اللي بين الإصبعين بتفضل تحتهم، والإصبع اللي فاضل بيحرّك الصفحة من غير نطّة */
const L=require('./lib.js'),{H}=L,{ok,sleep}=H;
(async()=>{const sv=await H.serve(process.env.WWW||H.NEW,0),b=await H.chromium.launch();const pdf=await L.mkpdf(b,4);
const ctx=await L.ctx(b),x=await H.open(b,sv.url,{ls:H.base,ctx}),p=x.p,T=await L.touch(ctx,p);
await p.evaluate(v=>{window.__pdf=v},pdf);
await p.ev(`(async()=>{const u=Uint8Array.from(atob(__pdf),c=>c.charCodeAt(0));await lbIdb('readwrite',s=>s.put(u,'t1'));LB.books=[{id:'b1',name:'أول.pdf',uri:'idb:t1',size:u.length,page:1,t:1,added:Date.now()}];lbSave();location.hash='#library'})()`);await sleep(400);
await p.ev(`(()=>{lbOpen('b1');return 1})()`);await p.waitForFunction(()=>window.__ev('LB.pages')===4&&window.__ev('LBS.lines.length')>0);
/* نقطة على الصفحة (نسبة) فين على الشاشة */
const at=(fx,fy)=>p.evaluate(([fx,fy])=>{const r=document.querySelector('#libCanvas').getBoundingClientRect();return[r.left+fx*r.width,r.top+fy*r.height].map(Math.round)},[fx,fy]);
const fr=(x,y)=>p.evaluate(([x,y])=>{const r=document.querySelector('#libCanvas').getBoundingClientRect();return[(x-r.left)/r.width,(y-r.top)/r.height]},[x,y]);
for(const[mx,my]of[[195,415],[260,300],[120,500],[300,250]]){const f=await fr(mx,my);await T.move([[mx-40,my],[mx+40,my]],[[mx-80,my],[mx+80,my]]);await sleep(900);const a=await at(...f),z=await p.ev('LB.z');ok(z>1.8&&Math.abs(a[0]-mx)<=4&&Math.abs(a[1]-my)<=4,`تكبير عند ${mx},${my}: النقطة فضلت مكانها`,[z,a]);await T.move([[195-120,415],[195+120,415]],[[195-20,415],[195+20,415]]);await sleep(900)}
/* الإصبع اللي فاضل بعد التكبير */
const S=()=>p.evaluate(()=>{const v=document.querySelector('#libView');return[Math.round(v.scrollLeft),Math.round(v.scrollTop)]});
await T.ev('touchStart',[[155,415]]);await T.ev('touchStart',[[155,415],[235,415]]);for(let i=1;i<=8;i++){await T.ev('touchMove',[[155-i*5,415],[235+i*5,415]]);await sleep(20)}
const c={send:async(n,o)=>T.raw(o.type,o.touchPoints)};await c.send('',{type:'touchMove',touchPoints:[{x:275,y:415,id:1}]});await sleep(700);const s0=await S();for(let i=1;i<=12;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:275+i*3,y:415,id:1}]});await sleep(20)}await T.settle();const s1=await S();await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(300);ok(Math.abs(s0[0])<2000&&Math.hypot(s1[0]-s0[0],s1[1]-s0[1])<=60,'إصبع اترفع والتاني فضل: مفيش نطّة',[s0,s1]);
ok(!x.errs.length,'من غير أخطاء في الكود',x.errs);await b.close();sv.close();await H.done()})();
