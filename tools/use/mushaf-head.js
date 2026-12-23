/* رأس صفحة المصحف في الـ٦٠٤ صفحة: اسم السورة والجزء، ورقم الصفحة، والحزب. كانوا بيتقصّوا من طرف الشاشة ويركبوا على بعض
   (٥٩٢ صفحة من ٦٠٤ على أصغر هاتف بأكبر خط، و١٤ صفحة على هاتف ٣٦٠)، وعلامة الختمة كانت فوق الكلام */
const L=require('./lib.js'),{H}=L,{ok,sleep}=H;
(async()=>{const b=await H.chromium.launch(),sv=await H.serve(process.env.WWW||H.NEW,0),all=[];
await Promise.all([[390,800,100],[360,640,100],[412,800,130],[360,640,130],[320,568,100],[320,568,130],[800,360,100],[640,360,130]].map(async([w,h,z])=>{const ctx=await L.ctx(b,w,h),
  k=n=>({id:'k'+n,n:'ختمة '+n,p:n===1?1:50,st:'2026-12-01',d:0,c:n}),x=await H.open(b,sv.url,{w,h,ctx,ls:{...H.base,dySeen:'2099-01-01',khatmat:{list:[k(1),k(2)],a:'k1'},ui:{addr:'m',nm:'أحمد',dy:0,dyw:'off',nisa1:1,brand1:1,font3:1,sc:z}}}),{p}=x;all.push(x);
  await p.evaluate(()=>{location.hash='#quran'});await sleep(1200);
  const r=await p.ev(`(()=>{const o={},H=$('#mqH'),add=(k,v)=>{(o[k]=o[k]||[]).push(v)},T=e=>{const R=[],w=document.createTreeWalker(e,4);let n;while(n=w.nextNode()){if(!n.data.trim()||n.parentNode.closest('svg'))continue;const g=document.createRange();g.selectNodeContents(n);R.push(...g.getClientRects())}return R};
    for(let i=1;i<=604;i++){Q.page=i;KH.list[0].p=i;KH.a='k1';qMeta(i);const k=[...H.children].map(e=>({b:e.getBoundingClientRect(),t:T(e)})),rib=[...document.querySelectorAll('#mqRib .khbm')].map(e=>e.getBoundingClientRect());
      if(k.some(q=>q.t.some(r=>r.left<0||r.right>innerWidth)))add('مقصوص',i);if(k[1].b.right>k[0].b.left+1||k[2].b.right>k[1].b.left+1||k[1].t.some(r=>r.left<k[1].b.left||r.right>k[1].b.right))add('راكب',i);
      if(H.offsetHeight>58)add('طويل',i);if(!rib.length||rib.some(a=>k.some(q=>q.t.some(r=>r.left<a.right&&r.right>a.left&&r.top<a.bottom&&r.bottom>a.top))))add('علامة الختمة',i)}
    return Object.fromEntries(Object.entries(o).map(([a,v])=>[a,v.length+': '+v.slice(0,5)]))})()`);
  ok(!Object.keys(r).length,`رأس المصحف في الـ٦٠٤ صفحة ${w}×${h}${z>100?' بخط '+z+'٪':''}: كله باين ومفيش حاجة فوق حاجة`,r)}));
const E=all.flatMap(x=>x.errs);ok(!E.length,'من غير أخطاء في الكود',E.slice(0,3));await b.close();sv.close();H.done()})();
