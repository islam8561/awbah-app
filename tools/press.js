/* كل زرار حذف، وكل فورم إضافة وتعديل، بالضغط الفعلي (مراجعة ٢٣ ديسمبر ٢٠٢٦). أي دالة مشتركة اتغيّرت (askSure، put، del، setV…) بتتجرّب هنا على كل اللي
   بيستخدموها، مش على الكود الجديد بس:
     ١) كل زرار بيسأل «هل أنت متأكد؟»: السؤال بالصيغة الصح وجوّه الزرار والشاشة، والدوسة التانية بتحذف، والمحذوف ما بيرجعش بعد قفل وفتح
     ٢) إضافة وتعديل وتشغيل وإيقاف في كل قسم: ظاهر على طول، ومتخزّن، ووصل للهاتف، وموجود بعد قفل وفتح
   node tools/press.js        (حوالي ٤٠ ثانية) */
const H=require('./upgrade/h.js'),{ok,sleep}=H;
const T='2026-12-23',AT=T+'T10:00:00+02:00',clk={content:`(()=>{const D=Date;const off=new D('${AT}').getTime()-D.now();window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off)}static now(){return D.now()+off}}})()`};
const DB={'subs/s1':{name:'نت',price:'100',cur:'EGP',start:'2026-01-01',end:'2027-01-20',dur:12,ns:1,notify:3,user:'u',pw:{iv:'AAAA',ct:'AAAA'},_t:1},'subs/s2':{name:'غاز',price:'5',cur:'EGP',start:'2026-01-01',end:'2027-01-20',dur:12,ns:1,_t:1},
 'notes/n1':{title:'محاضرة',st:'todo',kind:'فيديو',t:'2026-12-01T00:00:00.000Z',_t:1},'alarms/a1':{label:'دواء',time:'08:30',rep:'daily',days:[],on:true,_t:1},
 'config/items':{hidden:[],targets:{},custom:[{id:'c1',l:'مهمة',s:'tasks',k:'check'},{id:'c2',l:'صلة الرحم',s:'habits',k:'check'}],_t:1},'config/custom':{adhkar:[{id:'z1',cat:'sabah',t:'ذكر خاص',n:3,s:''}],tasbih:[{id:'t1',t:'تسبيح خاص'}],_t:1},
 'config/khatmat':{list:[{id:'k1',n:'ختمة',u:'j',fu:1,bu:30,f:1,b:604,d:30,days:null,sh:false,t:'21:30',p:5,st:'2026-12-20',done:null,c:1}],a:'k1',_t:1},'config/ramadan':{done:{},custom:[{id:'r9',d:1,t:'عمل خاص'}],sm:{s:1,i:1},_t:1},
 'config/tasks':{days:{[T]:{t:[{i:'q1',x:'مهمة اليوم',d:1}],p:['','','','',''],pd:[1,0,0,0,0],g:[{i:'g1',x:'هدف',d:0}],n:'',w:3,cel:0}},hb:[{id:'h1',n:'عادة',done:{}}],pf:{},_t:1},'config/vault':{salt:'AAAA',check:'AAAA',_t:1}};
/* [اسم، شاشة، تجهيز، الزرار، المتوقع بعد الحذف (في المخزن)، كبير؟] */
const R=s=>`S.db.L._raw()${s}`;
const L=[['مهمة «مهامي»','today','','[data-rmi="c1"]',`!${R("['config/items'].custom")}.some(x=>x.id==='c1')`],
 ['كلمة مرور اشتراك','subs','','[data-rmpw="s1"]',`!${R("['subs/s1'].pw")}`],
 ['كل كلمات المرور','subs','','[data-vreset]',`!${R("['config/vault']")}`],
 ['اشتراك','subs','','[data-dels="s2"]',`!${R("['subs/s2']")}`],
 ['منبه','tadhkirat','','[data-aldel="a1"]',`!${R("['alarms/a1']")}`],
 ['مفكرة','library',`(LBM='notes',renderLibMode(),1)`,'[data-deln="n1"]',`!${R("['notes/n1']")}`],
 ['ذكر خاص','adhkar',`document.querySelector('#aChips [data-acat="sabah"]').click()`,'[data-azrm="z1"]',`!${R("['config/custom'].adhkar.length")}`],
 ['تسبيح خاص','sebha','','[data-sbrm="t1"]',`!${R("['config/custom'].tasbih.length")}`],
 ['عمل رمضان','ramadan',`document.querySelectorAll('#v-ramadan details').forEach(d=>d.open=true)`,'[data-ramrm="r9"]',`!${R("['config/ramadan'].custom.length")}`],
 ['ختمة','quran',`(()=>{khRender();$('#qKhBox').hidden=false;qTools(false)})()`,'[data-khdel="k1"]',`!${R("['config/khatmat'].list.length")}`],
 ['مهمة اليوم','tasks','','[data-tkdl="t:q1"]',`!${R("['config/tasks'].days['"+T+"'].t.length")}`],
 ['هدف اليوم','tasks','','[data-tkdl="g:g1"]',`!${R("['config/tasks'].days['"+T+"'].g.length")}`],
 ['عادة','tasks','','[data-tkhd="h1"]',`!${R("['config/tasks'].hb.length")}`]];
const RST=['إعادة ضبط اليوم','tasks','','[data-tkrs]',`${R("['config/tasks'].days['"+T+"']")}.w===0`];
(async()=>{const sv=await H.serve(process.env.WWW||H.NEW,0),b=await H.chromium.launch();
 const del=async(g,w,sc)=>{const x=await H.open(b,sv.url,{w,h:800,ls:{...H.base,ui:{...H.base.ui,addr:g,sc},khatmat:{list:DB['config/khatmat'].list,a:'k1'},'daftari-db':DB},init:clk}),p=x.p;await sleep(1200);const bad=[],nm=`${g==='f'?'مؤنث':'مذكر'} ${w} ${sc}٪`;let big=0,n=0;
  const list=g==='f'?[RST,...L]:L.filter(r=>r[1]!=='tasks');
  for(const[t,v,pre,sel,chk]of list){await p.evaluate(v=>{location.hash='#'+v},v);await sleep(v==='quran'?700:250);if(pre)await p.ev(pre).catch(e=>bad.push([t,'تجهيز',e.message.slice(0,90)]));await sleep(120);
   const r=await p.evaluate(async sel=>{const B=[...document.querySelectorAll(sel)].find(e=>e.offsetParent);if(!B)return null;B.scrollIntoView({block:'center'});const o=B.innerHTML,w0=B.offsetWidth;B.click();await new Promise(r=>setTimeout(r,60));if(!B.isConnected)return['الزرار اترسم من جديد بدل السؤال'];
     const g=document.createRange();g.selectNodeContents(B);const a=g.getBoundingClientRect(),c=B.getBoundingClientRect(),over=Math.round(Math.max(c.left-a.left,a.right-c.right,(Math.max(c.top-a.top,a.bottom-c.bottom)-9)));return[null,B.textContent,over,Math.round(Math.max(-c.left,c.right-innerWidth)),w0,c.height]},sel);
   if(!r){bad.push([t,'الزرار مش ظاهر']);continue}if(r[0]){bad.push([t,r[0]]);continue}n++;
   const want=r[4]<100?'تأكيد؟':g==='f'?'هل أنتِ متأكدة؟ اضغطي مرة أخرى':'هل أنت متأكد؟ اضغط مرة أخرى';if(r[4]>=100)big++;
   if(r[1]!==want)bad.push([t,'النص',r[1],want]);if(r[2]>1)bad.push([t,'الكلام بره الزرار',r[2]]);if(r[3]>0)bad.push([t,'الزرار بره الشاشة',r[3]]);
   await p.evaluate(sel=>[...document.querySelectorAll(sel)].find(e=>e.offsetParent).click(),sel);await sleep(80);await p.ev('flushNow()');await sleep(150);const y=await p.ev(chk).catch(e=>'خطأ '+e.message.slice(0,80));if(y!==true)bad.push([t,'ما اتحذفش',y]);
   if(await p.evaluate(sel=>[...document.querySelectorAll(sel)].some(e=>e.offsetParent),sel)&&sel!=='[data-tkrs]')bad.push([t,'لسه ظاهر بعد الحذف'])}
  await p.reload();await p.waitForFunction(()=>window.__ev);await sleep(900);for(const[t,,,,chk]of list)if(t!=='إعادة ضبط اليوم'&&await p.ev(chk).catch(()=>0)!==true)bad.push([t,'رجع بعد قفل وفتح']);
  ok(!bad.length&&n===list.length,`${nm}: ${n} زرار (${big} منهم بالجملة الكاملة) سأل، واتحذف، وفضل محذوف بعد قفل وفتح`,bad);ok(!x.errs.length,nm+': مفيش أخطاء',x.errs.slice(0,3));await x.ctx.close()};
 /* tw: كل فورم وكل زرار حفظ بضغطتين ورا بعض (هاتف بطيء والمستخدم ضغط تاني): المتوقع هو هو، حاجة واحدة بس */
 const add=async(g,tw)=>{const f=g==='f',x=await H.open(b,sv.url,{w:360,h:780,ls:{...H.base,ui:{...H.base.ui,addr:g}},init:clk.content+`;window.__sub=F=>{F.requestSubmit();${tw?'try{F.requestSubmit()}catch(e){}':''}};window.__tw=${tw?1:0};`}),p=x.p,nm=(f?'مؤنث':'مذكر')+(tw?'، وكل حفظ بضغطتين':''),bad=[],fin=[];let n=0;await sleep(1200);
  const go=async v=>{await p.evaluate(v=>{location.hash='#'+v},v);await sleep(v==='quran'?700:260)},cl=(q,i=0)=>p.evaluate(([q,i])=>{const e=[...document.querySelectorAll(q)].filter(e=>e.offsetParent)[i];if(!e)throw new Error('مش ظاهر: '+q);e.click()},[q,i]);
  const fill=(fm,o)=>p.evaluate(([fm,o])=>{const F=document.querySelector(fm),d=F.closest('details');if(d)d.open=true;for(const k in o){const e=F.elements[k]||F.querySelector(k);if(e.type==='checkbox')e.checked=!!o[k];else e.value=o[k];e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}__sub(F)},[fm,o]);
  const see=t=>p.evaluate(t=>{const v=document.querySelector('.view.on');return v.innerText.replace(/\s+/g,' ').includes(t)||[...v.querySelectorAll('input,textarea')].some(i=>i.value===t)},t);
  /* خطوة: فعل، وبعده لازم يظهر (أو يختفي) على الشاشة، والمخزن فيه المتوقع */
  const st=async(t,fn,vis,db)=>{n++;try{await fn()}catch(e){bad.push([t,String(e.message).split('\n')[0].slice(0,160)]);return}await sleep(120);for(const v of[].concat(vis||[])){const no=v[0]==='!',s=await see(no?v.slice(1):v);if(s===no)bad.push([t,no?'لسه ظاهر':'مش ظاهر على الشاشة',v])}
    if(db){await p.ev('flushNow()');await sleep(130);const r=await p.ev(db).catch(e=>'خطأ '+e.message.slice(0,90));if(r!==true)bad.push([t,'المخزن',r])}};
  const D=q=>`S.db.L._raw()${q}`,keep=(t,db)=>fin.push([t,db]);
  await go('subs');await st('اشتراك جديد',()=>fill('#sf',{name:'نت البيت',start:'2026-12-01',dur:'12',price:'100',ns:'1',note:'ملاحظة'}),'نت البيت',`Object.keys(${D('')}).filter(k=>/^subs/.test(k)).length===1`);
  await st('تعديل الاشتراك',async()=>{await cl('[data-edit]');await sleep(80);await fill('#sf',{name:'نت المكتب'})},['نت المكتب','!نت البيت'],`S.subs.length===1&&Object.values(${D('')}).some(d=>d.name==='نت المكتب'&&d.end)`);keep('اشتراك',`S.subs.length===1&&S.subs[0].name==='نت المكتب'&&S.subs[0].note==='ملاحظة'`);
  await st('تجديد الاشتراك',async()=>{const e=await p.ev('S.subs[0].end');await p.ev(`window.__e='${e}'`);await cl('[data-renew]')},[],`S.subs[0].end>window.__e`);
  await go('tadhkirat');await st('منبه جديد',()=>fill('#alf',{label:'دواء الضغط',time:'08:15',rep:'daily'}),'دواء الضغط',`S.alarms.filter(a=>a.label==='دواء الضغط'&&a.on).length===1&&JSON.parse(NAT.last).rx.fx.some(r=>/دواء الضغط/.test(r.ti+r.b)&&r.h===8&&r.m===15)`);
  await st('تعديل المنبه',async()=>{await p.evaluate(()=>{const c=[...document.querySelectorAll('[data-aled]')].find(b=>/دواء الضغط/.test(b.closest('.card,.alr,div').parentElement.innerText));(c||document.querySelector('[data-aled]')).click()});await sleep(80);await fill('#alf',{label:'دواء المساء',time:'21:45'})},'دواء المساء',`S.alarms.filter(a=>a.label==='دواء المساء').length===1&&!S.alarms.some(a=>a.label==='دواء الضغط')`);
  await sleep(350);await st('المنبه وصل للهاتف',async()=>{},[],`JSON.parse(NAT.last).rx.fx.filter(r=>/دواء المساء/.test(r.ti+r.b)&&r.h===21&&r.m===45).length===1&&!/دواء الضغط/.test(NAT.last)`);
  await st('إيقاف المنبه',()=>p.evaluate(()=>{const id=window.__ev("S.alarms.find(a=>a.label==='دواء المساء').id");const e=[...document.querySelectorAll('#v-tadhkirat [data-altog],#v-tadhkirat [role=switch],#v-tadhkirat [data-alon]')].find(e=>Object.values(e.dataset).includes(id));if(!e)throw new Error('مفيش زرار تشغيل '+id);e.click()}),[],`S.alarms.find(a=>a.label==='دواء المساء').on===false`);
  await sleep(350);await st('والموقوف اتشال من الهاتف',async()=>{},[],`!/دواء المساء/.test(NAT.last)`);keep('منبه',`S.alarms.filter(a=>a.label==='دواء المساء'&&a.on===false).length===1`);
  await go('library');await p.ev(`(LBM='notes',renderLibMode(),1)`);await st('مفكرة جديدة',()=>fill('#nf',{title:'محاضرة الصبر',note:'سطر أول'}),'محاضرة الصبر',`S.notes.length===1`);
  await st('تعديل المفكرة',async()=>{await cl('[data-edn]');await sleep(80);await fill('#nf',{title:'محاضرة الشكر'})},['محاضرة الشكر','!محاضرة الصبر'],`S.notes.length===1&&S.notes[0].note==='سطر أول'`);await st('أتممتها',()=>cl('[data-tog]'),[],`S.notes[0].st==='seen'`);keep('مفكرة',`S.notes.length===1&&S.notes[0].title==='محاضرة الشكر'&&S.notes[0].st==='seen'`);
  await go('adhkar');await cl('#aChips [data-acat="sabah"]');await st('ذكر خاص',()=>fill('#azf',{t:'ذكر أضفته',n:'3'}),'ذكر أضفته',`CU.adhkar.length===1&&${D("['config/custom'].adhkar.length")}===1`);keep('ذكر خاص',`CU.adhkar.length===1`);
  await go('sebha');await st('تسبيح خاص',()=>fill('#sbf',{t:'تسبيحة خاصة'}),'تسبيحة خاصة',`CU.tasbih.length===1`);keep('تسبيح خاص',`CU.tasbih.length===1`);
  await st('السبحة: ٥ عدّات',async()=>{await p.ev(`(()=>{SB.sel='subhan';for(let i=0;i<5;i++)sbInc();return 1})()`)},[],`day(today()).tb.subhan===5`);keep('السبحة',`day('${T}').tb.subhan===5&&TL.sb===5`);
  await go('today');await st('مهمة في «مهامي»',()=>p.evaluate(()=>{const f=[...document.querySelectorAll('#v-today form')].find(f=>f.querySelector('input[type=text],input:not([type])')&&/مهمة/.test((f.querySelector('input').placeholder||'')+f.innerText));if(!f)throw new Error('مفيش خانة مهمة');f.querySelector('input').value='شراء الدواء';__sub(f)}),'شراء الدواء',`(S.cfg.custom||[]).filter(c=>c.l==='شراء الدواء').length===1`);
  await st('المهمة اتعملت',()=>p.evaluate(()=>{const id=window.__ev("S.cfg.custom.find(c=>c.l==='شراء الدواء').id");document.querySelector('#v-today [data-chk="'+id+'"]').click()}),[],`day('${T}').v[S.cfg.custom.find(c=>c.l==='شراء الدواء').id]===1`);keep('مهمة',`day('${T}').v[S.cfg.custom.find(c=>c.l==='شراء الدواء').id]===1`);
  await st('ملاحظة اليوم',()=>p.evaluate(()=>{const n=document.querySelector('#dayNote');n.closest('details')&&(n.closest('details').open=true);n.focus();n.value='يوم طيب';n.dispatchEvent(new Event('input',{bubbles:true}));const B=document.querySelector('#noteSave');B.click();if(window.__tw)B.click()}),[],`day('${T}').note==='يوم طيب'`);keep('ملاحظة اليوم',`day('${T}').note==='يوم طيب'`);
  await st('صلاة الفجر «في وقتها»',async()=>{await cl('[data-arc=fajr],[data-arc=p_fajr],[data-tri=p_fajr]');await sleep(100);await cl('#prSheet [data-prv]')},[],`Object.keys(day('${T}').v).some(k=>/fajr/.test(k)&&day('${T}').v[k]>0)`);keep('الفجر',`Object.keys(day('${T}').v).some(k=>/fajr/.test(k)&&day('${T}').v[k]>0)`);
  await go('quran');await sleep(700);await st('ختمة جديدة',async()=>{await p.evaluate(()=>{window.__ev(`(khRender(),$('#qKhBox').hidden=false,1)`);document.querySelector('#qKhNew').click()});await sleep(120);await p.evaluate(()=>{document.querySelector('#khN').value='ختمة الشتاء';const B=document.querySelector('#khGo');B.click();if(window.__tw)B.click()})},[],`KH.list.filter(k=>k.n==='ختمة الشتاء').length===1&&${D("['config/khatmat'].list.length")}>=1`);keep('ختمة',`KH.list.some(k=>k.n==='ختمة الشتاء')`);
  await st('علامة المصحف',async()=>{await p.ev(`(()=>{$('#qKhBox').hidden=true;qGo(77);$('#qMark').click();return 1})()`)},[],`Q.mark===77&&${D("['config/quran'].mark")}===77`);keep('علامة المصحف',`Q.mark===77`);
  await go('hifz');await sleep(500);await st('خطة حفظ',()=>p.evaluate(()=>{const S=(q,v)=>{const e=document.querySelector(q);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};S('#hfS','67');S('#hfA','1');S('#hfB','30');S('#hfPer','3');__sub(document.querySelector('#hfForm'))}),[],`HF.plan&&HF.plan.s===67`);keep('خطة الحفظ',`HF.plan&&HF.plan.s===67&&+HF.plan.per===3`);
  await go('shukr');await st('الامتنان',()=>p.evaluate(()=>{const f=[...document.querySelectorAll('#v-shukr form')].find(f=>f.querySelector('input'));f.querySelector('input').value='الصحة';__sub(f)}),'الصحة',`JSON.stringify(day('${T}')).split('الصحة').length===2`);keep('الامتنان',`JSON.stringify(day('${T}')).includes('الصحة')`);
  if(f){await go('tasks');await st('قائمة المهام',()=>p.evaluate(()=>{const F=document.querySelector('form[data-tkf="t"]');F.querySelector('input').value='مهمة القائمة';__sub(F)}),'مهمة القائمة',`JSON.stringify(TK.days['${T}']).split('مهمة القائمة').length===2`);
   await st('وعادة',()=>p.evaluate(()=>{const F=document.querySelector('form[data-tkf="h"]');F.querySelector('input').value='ورد القرآن';__sub(F)}),'ورد القرآن',`TK.hb.length===1`);keep('قائمة المهام',`JSON.stringify(TK.days['${T}']).includes('مهمة القائمة')&&TK.hb.length===1`);
   await go('nisa');await st('ركن المرأة: بداية',()=>cl('[data-ud=start]'),'طهرت اليوم',`${D("['config/nisa'].log.length")}===1`);keep('ركن المرأة',`UD.log.length===1&&UD.log[0].s==='${T}'`)}
  /* إعداد من الصفوف: يتغيّر، ويتكتب، ويوصل للهاتف */
  await st('إعداد «الصلاة على النبي»',async()=>{await p.ev(`(()=>{PR.sl=PR.sl?0:1;window.__sl0=PR.sl;savePR();return 1})()`)},[],`${D("['config/prayer'].sl")}===window.__sl0`);
  await p.ev('flushNow()');await sleep(200);await p.reload();await p.waitForFunction(()=>window.__ev);await sleep(1200);for(const[t,db]of fin){const r=await p.ev(db).catch(e=>'خطأ '+e.message.slice(0,90));if(r!==true)bad.push([t,'بعد قفل وفتح',r])}
  /* الضغطة التانية على فورم اتمسح واتقفل: المتصفح نفسه بيرفضها ويكتب «not focusable» في الكونسول، وده المطلوب */
  const er=tw?x.errs.filter(e=>!/is not focusable/.test(e)):x.errs;ok(!bad.length,`${nm}: ${n} خطوة إضافة وتعديل وتشغيل بالأزرار، و${fin.length} منهم اتراجعوا بعد قفل وفتح`,bad);ok(!er.length,nm+': مفيش أخطاء',er.slice(0,4))};
 const Q=[()=>add('f'),()=>add('m'),()=>add('f',1),()=>del('f',320,130),()=>del('m',320,130),()=>del('f',390,100),()=>del('m',320,100)];
 await Promise.all([0,1,2].map(async()=>{for(let q;q=Q.shift();)await q().catch(e=>ok(0,'وقعت',String(e.stack||e).slice(0,400)))}));await b.close();H.done()})();
