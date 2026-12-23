/* بطاقات المشاركة: كل حتة كلام مرسومة جوّه الصورة ومفيش كلام فوق كلام، على كل المقاسات والأشكال */
const L=require('./lib.js'),{H}=L,{ok,sleep}=H;
(async()=>{const sv=await H.serve(process.env.WWW||H.NEW,0),b=await H.chromium.launch();
const x=await H.open(b,sv.url,{ls:H.base,w:390,h:800,init:`(()=>{const P=CanvasRenderingContext2D.prototype,f=P.fillText;window.__T=[];P.fillText=function(t,X,Y){const m=this.measureText(t);const al=this.textAlign;window.__T.push({t:String(t).slice(0,30),x0:X-m.actualBoundingBoxLeft,x1:X+m.actualBoundingBoxRight,y0:Y-m.actualBoundingBoxAscent,y1:Y+m.actualBoundingBoxDescent,y:Y,f:this.font.slice(0,40),c:this.fillStyle});return f.apply(this,arguments)}})()`}),p=x.p;
await p.evaluate(()=>{location.hash='#quran'});await sleep(900);
/* قياس بطاقة */
const card=(g1,g2,o={})=>p.ev(`(async()=>{Object.assign(SHC,${JSON.stringify({th:'cream',sz:'auto',taf:0,ded:'',brand:1,...o})});const oo=${o.dh?`{kind:'dhikr',body:${JSON.stringify(o.dh)},ref:${JSON.stringify(o.ref||'')},title:${JSON.stringify(o.ti||'')},sub:${JSON.stringify(o.sub||'')}}`:`shAyah(${g1},${g2||g1})`};window.__T=[];const c=await shCanvas(oo);const T=window.__T.slice();
  const out=T.filter(t=>t.x0<-2||t.x1>c.width+2||t.y0<-2||t.y1>c.height+2);
  /* سطور: كل baseline لوحده */
  const R={};for(const t of T){const k=Math.round(t.y);const r=R[k]=R[k]||{y:t.y,y0:1e9,y1:-1e9,f:t.f,t:''};r.y0=Math.min(r.y0,t.y0);r.y1=Math.max(r.y1,t.y1);r.t+=t.t}
  const rows=Object.values(R).filter(r=>!/awfr/.test(r.f)).sort((a,b)=>a.y-b.y);const ov=[];for(let i=1;i<rows.length;i++){const a=rows[i-1],b=rows[i];const gap=b.y-a.y;const same=a.f===b.f;if(!same&&b.y0<a.y1-6)ov.push([a.t.slice(0,24),b.t.slice(0,24),Math.round(a.y1-b.y0)]);if(same&&gap<8)ov.push(['نفس السطر',a.t.slice(0,20),b.t.slice(0,20)])}
  window.__cv=c;return{w:c.width,h:c.height,small:!!c.small,n:T.length,out:out.slice(0,3),ov:ov.slice(0,3),last:rows.slice(-3).map(r=>[r.t.slice(0,20),Math.round(r.y)])}})()`);
const save=async n=>{const d=await p.evaluate(()=>window.__cv.toDataURL('image/jpeg',.8));L.save('sh-'+n+'.jpg',d)};
const G=async(s,a)=>p.ev(`QM.SL[${s}][0]+${a-1}`);
const cases=[['الفاتحة ١-٧',1,1,7],['البقرة ٢٥٥',2,255],['البقرة ٢٨٢ (أطول آية)',2,282],['البقرة ٢٨٢-٢٨٦',2,282,286],['البقرة ١-١٠',2,1,10],['التوبة ١',9,1],['الإخلاص ١-٤',112,1,4],['الناس ١-٦',114,1,6],['النساء ١١-٢٠',4,11,20],['الرحمن ١-١٠',55,1,10],['العنكبوت ١',29,1],['المائدة ١-١٠',5,1,10]];
let bad=[],n=0;for(const [nm,s,a,z] of cases){const g1=await G(s,a),g2=z?await G(s,z):g1;for(const o of [{},{taf:1},{taf:1,ded:'إلى أمي الغالية وأبي الكريم مع خالص الدعاء'},{sz:'sq',taf:1},{sz:'sq'},{sz:'story',ded:'إلى أمي'}]){const r=await card(g1,g2,o);n++;if(r.out.length||r.ov.length)bad.push([nm,JSON.stringify(o),r.h,r.small,r.out,r.ov]);if(nm.includes('٢٨٢')&&o.taf&&!o.sz)await save('a'+nm.length+(o.ded?'d':''))}}
ok(!bad.length,n+' بطاقة آيات',bad.length);for(const q of bad)console.log('  ',JSON.stringify(q).slice(0,420));
/* الأذكار: أطول ذكر في كل باب، بفضله وبمصدره */
const D=await p.ev(`(async()=>{const o=[];const lib=await fetch('data/hisn.json').then(r=>r.json()).catch(()=>[]);if(typeof LIB!=='undefined'&&!LIB)try{LIB=Array.isArray(lib)?lib:lib.c||lib.cats||[]}catch(e){}
for(const c of ADHKAR.concat(LIB||[])){try{const L=c.z&&c.z.length?c.z:zl(c.id);if(!L||!L.length)continue;const z=[...L].sort((a,b)=>String(b.t||'').length-String(a.t||'').length)[0];const F=FADL[z.fid||z.a];o.push({dh:zBody(z),ref:zRef(z),ti:c.n,sub:(F&&F.f)||''})}catch(e){}}return o})()`).catch(e=>{console.log('CATS',e.message.slice(0,200));return[]});
D.sort((a,b)=>b.dh.length-a.dh.length);console.log('أبواب:',D.length,'أطول ذكر',D[0]&&D[0].dh.length,'أطول فضل',Math.max(...D.map(d=>d.sub.length)));let bd=[],m=0;const pick=[...D.slice(0,14),...[...D].sort((a,b)=>b.sub.length-a.sub.length).slice(0,6),...[...D].sort((a,b)=>b.ti.length-a.ti.length).slice(0,6)];
for(const d of pick)for(const o of [{},{sz:'sq',ded:'إلى أمي الغالية وأبي الكريم مع خالص الدعاء'},{sz:'story'}]){const r=await card(0,0,{...o,...d});m++;if(r.out.length||r.ov.length)bd.push([d.ti,d.dh.length,d.sub.length,JSON.stringify(o),r.h,r.small,r.out,r.ov])}
ok(!bd.length,m+' بطاقة أذكار',bd.length);for(const q of bd)console.log('  ',JSON.stringify(q).slice(0,420));if(pick.length){await card(0,0,{...pick[0]});await save('z1');await card(0,0,{...pick[0],sz:'sq'});await save('z2')}
ok(!x.errs.length,'من غير أخطاء في الكود',x.errs);await b.close();sv.close();await H.done()})();
