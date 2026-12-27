/* روبوت بيستعمل التطبيق زي أي حد، بترتيب عشوائي وعلى ظروف مختلفة، ويراقب بعد كل حركة. ده اللي بيمسك الأخطاء اللي محدش فكّر يجرّبها:
   كل «بذرة» = موبايل مختلف (مقاس، تكبير خط، مظهر، مذكر/مؤنث، شكل الأرقام، بلد وتوقيت، تاريخ زي الجمعة ورمضان والعيد وليلة تغيير الساعة، وبيانات فاضية أو
   كتيرة أو قديمة وناقصة، وصلاحيات مرفوضة) وترتيب حركات ثابت، فأي خطأ بيتعاد بنفس رقمه.
   الحركات: ضغط بالإصبع على أي حاجة ظاهرة، وكتابة، واختيار، وزرار الرجوع، وتبديل الشاشات، وسحب، وضغطتين ورا بعض، وخروج ورجوع بعد دقيقة أو يوم، وقفل وفتح، وقطع النت.
   بعد كل حركة: مفيش خطأ في الكود، ولا «undefined / NaN / null» على الشاشة، ولا عنصر مخفي وظاهر، ولا تمدد أفقي، ولا صفحة مقفولة من غير نافذة، ولا رقم إنجليزي في وضع
   العربي، ولا كلام بره الزرار، والرجوع بيقفل النافذة المفتوحة قبل ما يخرج من التطبيق. وبعد القفل والفتح: البيانات زي ما هي.
   وفي الآخر: أي زرار اتداس كذا مرة وما عملش أي حاجة.
   node tools/robot.js [عدد البذور، ١٢] [أول بذرة، ١] [حركات كل بذرة، ٦٠]        بذرة واحدة بالتفصيل: LOG=1 node tools/robot.js 1 37 (وSHOT=40,45 صورة بعد الحركة دي في الفولدر الحالي) */
const H=require('./upgrade/h.js'),fs=require('fs'),path=require('path'),{sleep}=H;
const ARG=process.argv.slice(2).map(Number),CNT=ARG[0]||12,FROM=ARG[1]||1,STEPS=ARG[2]||60,PAR=+(process.env.PAR||3),LOG=!!process.env.LOG,OUT=process.env.OUT||'';
const VIEWS=['today','quran','adhkar','sebha','alarms','qibla','tadhkirat','hifz','nisa','ramadan','shukr','subs','tasks','settings','library','listen'];
const rngOf=s=>{let a=(s*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};

/* ===== الظروف ===== */
const SIZES=[[320,568],[360,640],[360,740],[390,800],[390,800],[412,915],[600,960],[800,1280],[844,390]];
const ZONES=[['Africa/Cairo','eg','القاهرة',30.0444,31.2357],['Africa/Cairo','eg','القاهرة',30.0444,31.2357],['Asia/Riyadh','sa','مكة المكرمة',21.4225,39.8262],['Asia/Riyadh','sa','الرياض',24.7136,46.6753],['Europe/London','gb','لندن',51.5074,-0.1278],
  ['America/New_York','us','نيويورك',40.7128,-74.006],['Asia/Jakarta','id','جاكرتا',-6.2088,106.8456],['Pacific/Auckland','nz','أوكلاند',-36.8509,174.7645],['Asia/Kolkata','in','دلهي',28.6139,77.209],['America/St_Johns','ca','سانت جونز',47.5615,-52.7126],['Africa/Casablanca','ma','الدار البيضاء',33.5731,-7.5898],['Europe/Oslo','no','أوسلو',59.9139,10.7522]];
/* أيام وساعات بتغيّر حاجة: الجمعة، نص الليل، آخر السنة، رمضان والعيدين وعرفة وعاشوراء، ٢٩ فبراير، ليالي تغيير الساعة في أمريكا وأوروبا ومصر */
const WHEN=['2026-12-23T10:00','2026-12-23T04:40','2026-12-25T11:58','2026-12-25T23:58','2026-12-26T00:01','2026-12-31T23:58','2027-02-03T21:00','2027-02-07T17:20','2027-02-08T04:40','2027-02-19T17:40','2027-02-28T01:30','2027-03-08T20:00','2027-03-09T07:00','2027-03-10T07:00',
  '2027-03-14T01:57','2027-03-28T00:57','2027-04-29T23:55','2027-05-15T15:00','2027-05-16T08:00','2027-05-17T12:00','2027-06-15T05:00','2027-06-21T23:30','2027-10-28T23:40','2028-02-29T12:00'];
const LONG='نص_طويل_من_غير_مسافات_'.repeat(4),WORDS=['دواء الضغط','اتصل بأمي','سورة البقرة ٢٨٦','test 123','٣','12','٠','-5','99999','<img src=x onerror="throw 1">','"\'&<b>','😀🌿','  ','سبحان الله\nوبحمده',LONG,'0','٣٫٥'];
function cfgOf(seed){const r=rngOf(seed*7+3),pick=a=>a[Math.floor(r()*a.length)],[w,h]=pick(SIZES),z=pick(ZONES),fem=r()<.4;
  return{seed,w,h,tz:z[0],loc:z,at:pick(WHEN),fem,native:r()<.88,data:pick(['empty','first','typ','typ','full','full','odd','odd']),rej:r()<.12?.3:0,perm:r()<.8?'granted':'denied',wgCount:r()<.5?0:1,offline:r()<.25,
    ui:{addr:fem?'f':'m',nm:pick(['أحمد','أمل','','عبد الرحمن محمد السيد','<b>x</b>']),theme:pick(['awbah','teal','blue','rose','sand','slate','maroon']),look:pick(['awbah','awbah','paper','sky','rose']),mode:pick(['auto','light','dark','time']),sc:pick([100,100,110,120,130]),num:pick(['ar','ar','ar','lat','sys']),font:pick(['Amiri','Amiri','Cairo','Tajawal']),zv:pick(['list','list','cards']),dy:0}}}
/* البيانات */
const D0='2026-12-23',addD=(k,n)=>{const d=new Date(k+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
function dataOf(c){const r=rngOf(c.seed*13+5),pick=a=>a[Math.floor(r()*a.length)],T=c.at.slice(0,10);if(c.data==='empty'||c.data==='first')return{};
  const big=c.data==='full',odd=c.data==='odd',db={},n=big?380:30;
  for(let i=0;i<n;i++){if(r()<.25)continue;const k=addD(T,-i),v={};for(const p of['fajr','dhuhr','asr','maghrib','isha'])if(r()<.8)v[p]=1+Math.floor(r()*3);for(const p of['a_sabah','a_masaa','witr','duha','siyam','as_fajr','kahf','sunan_fri','hifz'])if(r()<.4)v[p]=1;if(r()<.4)v.wird=Math.floor(r()*20);if(r()<.2)v.qy=Math.floor(r()*300);if(r()<.3)v.istighfar=Math.floor(r()*120);
    db['days/'+k]={d:k,v,note:r()<.1?'ملاحظة '+i:'',tb:r()<.5?{subhan:Math.floor(r()*200),istg:33}:undefined,gr:r()<.2?['الصحة','الأهل']:undefined,_t:1};if(!db['days/'+k].tb)delete db['days/'+k].tb;if(!db['days/'+k].gr)delete db['days/'+k].gr}
  for(let i=0;i<(big?25:3);i++)db['subs/s'+i]={name:pick(['نت','نتفلكس','غاز','ChatGPT Plus',LONG.slice(0,60)]),price:pick(['100','','19.99','0']),cur:pick(['EGP','USD','SAR']),start:addD(T,-Math.floor(r()*400)),end:addD(T,Math.floor(r()*120)-40),dur:pick([1,3,12,24]),ns:pick([0,1]),notify:pick([0,3,5]),_t:1};
  for(let i=0;i<(big?40:2);i++)db['notes/n'+i]={title:'محاضرة '+i,st:pick(['todo','seen']),kind:pick(['فيديو','كتاب','بودكاست']),tot:3,dn:1,t:addD(T,-i)+'T00:00:00.000Z',_t:1};
  for(let i=0;i<(big?18:2);i++)db['alarms/a'+i]={label:pick(['دواء','ميعاد','قراءة']),time:pick(['08:30','23:59','00:00','14:05']),rep:pick(['daily','days','once','bid']),days:[1,3],date:addD(T,Math.floor(r()*9)-2),on:r()<.8,_t:1};
  db['config/items']={hidden:r()<.3?['r_asr','duha']:[],targets:{wird:5},custom:[{id:'c1',l:'مهمة',s:'tasks',k:'check'},{id:'c2',l:'سورة الملك',s:'quran',k:'check'},{id:'c3',l:'استغفار الليل',s:'quran',k:'count',t:70}],_t:1};
  db['config/khatmat']={list:[{id:'k1',n:'ختمة',u:'j',fu:1,bu:30,f:1,b:604,d:30,days:null,sh:false,t:'21:30',p:5,st:addD(T,-5),done:null,c:1},...(big?[{id:'k2',n:'مراجعة',u:'p',fu:50,bu:300,f:50,b:300,d:20,days:[0,3,5],sh:true,t:'',p:120,st:addD(T,-50),done:null,c:2},{id:'k3',n:'قديمة',u:'j',fu:1,bu:30,f:1,b:604,d:30,days:null,sh:false,t:'',p:604,st:addD(T,-90),done:addD(T,-20),c:0}]:[])],a:'k1',_t:1};
  db['config/custom']={adhkar:[{id:'z1',cat:'sabah',t:'ذكر خاص',n:3,s:''}],tasbih:[{id:'t1',t:'تسبيح خاص'}],_t:1};db['config/quran']={page:1+Math.floor(r()*604),mark:pick([0,1,77,293,604]),_t:1};
  db['config/hifz']={plan:{s:67,a:1,b:30,per:3,done:Math.floor(r()*30),start:addD(T,-8)},wrong:{},ok:5,bad:2,days:4,last:addD(T,-1),_t:1};db['config/tally']={all:9000,az:500,sb:400,by:{subhan:400},_t:1};
  db['config/ramadan']={done:{1448:{1:1,2:1}},custom:[{id:'r9',d:3,t:'عمل خاص'}],sm:{s:1,i:1},_t:1};
  if(c.fem){db['config/nisa']={log:[{s:addD(T,-90),e:addD(T,-84)},{s:addD(T,-60),e:addD(T,-53)},{s:addD(T,-32),e:addD(T,-26)},...(r()<.4?[{s:addD(T,-2),e:null}]:[])],qa:{},qd:{},gh:null,_t:1};
    db['config/tasks']={days:{[T]:{t:[{i:'q1',x:'مهمة اليوم',d:1},{i:'q2',x:'تانية',d:0}],p:['قهوة','','','',''],pd:[1,0,0,0,0],g:[{i:'g1',x:'هدف',d:0}],n:'ملاحظة',w:3,cel:0}},hb:[{id:'h1',n:'عادة',done:{[T]:1}},{id:'h2',n:'رياضة',done:{}}],pf:{},_t:1}}
  if(odd){/* سجلات قديمة أو ناقصة أو من نسخة تانية: التطبيق لازم يستحملها */
    Object.assign(db,{'subs/o1':{name:'من غير تاريخ',_t:1},'subs/o2':{name:'تاريخ غلط',start:'2026-13-45',end:'',dur:0,_t:1},'subs/o3':{name:LONG,price:'abc',cur:'',end:addD(T,1),ns:1,_t:1},'notes/o1':{title:'',_t:1},'notes/o2':{title:LONG,note:LONG,st:'x',t:'غلط',_t:1},'alarms/o1':{label:'من غير وقت',rep:'daily',on:true,_t:1},'alarms/o2':{label:'وقت غلط',time:'25:99',rep:'days',days:null,on:true,_t:1},'alarms/o3':{label:'مرة من غير تاريخ',time:'08:00',rep:'once',on:true,_t:1},
     ['days/'+addD(T,-2)]:{d:addD(T,-2),v:null,_t:1},['days/'+addD(T,-3)]:{d:addD(T,-3),_t:1},['days/'+addD(T,-4)]:{v:{fajr:'2',wird:'عشرة',a_sabah:true},note:null,gr:'x',tb:null,_t:1},['days/'+addD(T,3)]:{d:addD(T,3),v:{fajr:1},_t:1}});
    db['config/items']={custom:[{id:'c1',l:LONG,s:'tasks',k:'check'},{id:'c4',s:'zzz',l:'قسم مش موجود',k:'count'},{id:'c5',l:'من غير نوع',s:'quran'}],_t:1};db['config/quran']={page:9999,mark:'x',_t:1};db['config/khatmat']={list:[{id:'k1',n:'',f:1,b:604,p:0,st:T,c:9},{id:'k2'}],a:'zz',_t:1};db['config/hifz']={plan:null,_t:1};db['config/tally']={_t:1}}
  return db}
const QUOTES=n=>Array.from({length:n},(_,i)=>({id:'q'+i,text:i%7?'اقتباس رقم '+i+' إنما الأعمال بالنيات':LONG,book:i%3?'رياض الصالحين':'',bookId:i%3?'b1':undefined,page:i%3?1+i%4:null,t:Date.now()-i*864e5,kind:['حديث','اقتباس','آية'][i%3],tag:i%4?'':'تزكية',note:i%5?'':'ملاحظة',fav:i%6?0:1,hl:['','y','g','b','p'][i%5]||undefined}));

/* ===== جوّه الصفحة ===== */
const INIT=c=>{/* ساعة بتتحرّك بأمر، ومن غير نوافذ متصفح، والهاتف المزيّف بالصلاحيات المختارة */
  const D=Date;let off=0;const real=D.now.bind(D);window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(real()+off)}static now(){return real()+off}};
  window.__jump=ms=>{off+=ms;try{sessionStorage.__off=off}catch(e){}};if(sessionStorage.__off)off=+sessionStorage.__off;else{off=new D(c.at+':00').getTime()-real();sessionStorage.__off=off}
  window.open=()=>null;window.confirm=()=>true;window.alert=()=>{};window.prompt=()=>null;
  window.__BOOKS_BASE='/books/';window.__ADHAN_BASE='/adhan/';const fx=window.__fx={n:0,at:''};const hit=k=>{fx.n++;fx.at=k};
  const si=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(this===localStorage&&this.getItem(k)!==String(v))hit('حفظ '+k);return si.call(this,k,v)};
  const pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){hit('صوت');return pl.call(this)};const pa=HTMLMediaElement.prototype.pause;HTMLMediaElement.prototype.pause=function(){if(!this.paused)hit('وقف');return pa.call(this)};
  const ft=window.fetch;window.fetch=(...a)=>{hit('تحميل');return ft(...a)};const cl=HTMLElement.prototype.click;HTMLElement.prototype.click=function(){if(this.type==='file'){hit('ملف');return}return cl.call(this)};
  addEventListener('DOMContentLoaded',()=>{new MutationObserver(L=>{for(const m of L){const t=m.target;if(t.nodeType===1&&t.closest('#iqLeft,#iqLeft2,#ptBar'))continue;if(m.type==='attributes'&&m.attributeName==='aria-pressed')continue;hit(m.type+' '+(t.id||t.className||t.nodeName))}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true})});
  addEventListener('hashchange',()=>hit('شاشة'));document.addEventListener('scroll',()=>hit('تمرير'),true);
  if(!c.native)return;const calls=window.__calls=[],L=window.__L={},P={};let sd=c.seed*31+7;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff};let pdf={};
  const R={'LocalNotifications.checkPermissions':()=>({display:c.perm}),'LocalNotifications.requestPermissions':()=>({display:c.perm}),'Geolocation.checkPermissions':()=>({location:c.perm,coarseLocation:c.perm}),'Geolocation.requestPermissions':()=>({location:c.perm,coarseLocation:c.perm}),
    'LocalNotifications.getPending':()=>({notifications:[]}),'AwbahNative.widgetInfo':()=>({count:c.wgCount,pin:true}),'Geolocation.getCurrentPosition':()=>{if(c.perm==='denied')throw Error('denied');return{coords:{latitude:c.loc[3],longitude:c.loc[4],accuracy:900}}},
    'AwbahNative.pdfOpen':()=>fetch('/t.pdf').then(r=>r.arrayBuffer()).then(b=>{const id='s'+Math.random();pdf[id]={b:new Uint8Array(b),o:0};return{id}}),
    'AwbahNative.pdfRead':a=>{const s=pdf[a.id];if(!s)throw Error('x');const p=s.b.slice(s.o,s.o+a.len);s.o+=p.length;let t='';for(let i=0;i<p.length;i+=8192)t+=String.fromCharCode.apply(null,p.subarray(i,i+8192));return{data:btoa(t),read:p.length}}};
  const mk=n=>new Proxy({}, {get:(_,k)=>{if(k==='then'||typeof k!=='string')return undefined;if(k==='addListener')return(ev,f)=>{(L[ev]=L[ev]||[]).push(f);return Promise.resolve({remove(){}})};
    return async a=>{calls.push([n+'.'+k,a]);if(calls.length>4000)calls.splice(0,2000);if(!/sync|getPending/.test(k))hit('هاتف '+k);await 0;if(c.rej&&rnd()<c.rej)throw Error(n+'.'+k+' مش متاح على الهاتف ده');const f=R[n+'.'+k];return f?f(a):{}}}});
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',isPluginAvailable:()=>true,Plugins:new Proxy({}, {get:(_,n)=>typeof n==='string'?(P[n]=P[n]||mk(n)):undefined}),registerPlugin:n=>P[n]=P[n]||mk(n),convertFileSrc:s=>s}};
/* أدوات القياس والاختيار */
const TOOLS=W=>{const OV='.alov,.prsheet,.shov,.lqsh,.qsheet,.libov,.azov,.tkov,.sebha,.qbov,.libreader,#bookReader,#onb,.cheer';
  const box=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0?b:null},vis=e=>!!box(e)&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[hidden]'),pth=e=>{const o=[];for(let n=e;n&&n!==document.body&&o.length<4;n=n.parentElement)o.unshift(n.id?'#'+n.id:n.tagName.toLowerCase()+(n.className&&typeof n.className==='string'?'.'+n.className.trim().split(/\s+/)[0]:''));return o.join('>')};
  const ovs=()=>[...document.querySelectorAll(OV)].filter(e=>!e.hidden&&!e.classList.contains('cheer')&&vis(e)&&getComputedStyle(e).display!=='none'),ids=()=>ovs().map(e=>e.id);
  const nm=e=>(e.innerText||e.getAttribute('aria-label')||e.value||e.id||'').trim().replace(/\s+/g,' ').slice(0,26);
  const sig=e=>{const d=Object.keys(e.dataset).filter(k=>!/^(ap|o)$/.test(k)).map(k=>k+'='+String(e.dataset[k]).slice(0,14)).join();return(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(d?'['+d+']':'')+(e.id||d?'':'«'+nm(e)+'»'+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:''))).replace(/[٠-٩\d]+/g,'#').replace(/=(c|k|n|s|q|a|t)?#[a-z\d#-]*/g,'=#')};
  const PRESS='button,a[href^="#"],[role=button],[role=switch],[role=tab],summary,.chip,input[type=checkbox],input[type=radio],input[type=range],[data-chk],label.ck,[role=checkbox],[role=radio]';
  const top=()=>{const O=ovs();if(!O.length)return null;let e=document.elementFromPoint(innerWidth/2,innerHeight/2);const o=e&&e.closest(OV);if(o&&!o.classList.contains('cheer'))return o;return O[O.length-1]};
  const at=e=>{const b=box(e);if(!b)return null;for(const[fx,fy]of[[.5,.5],[.25,.5],[.75,.5],[.5,.25],[.5,.75]]){const x=b.left+b.width*fx,y=b.top+b.height*fy;if(x<0||y<0||x>=innerWidth||y>=innerHeight)continue;const t=document.elementFromPoint(x,y);if(t&&(t===e||e.contains(t)||(e.closest('label')||e).contains(t)))return{x,y}}return null};
  /* أقل زرار اتجرّب فالأكتر، ولازم الإصبع يوصل له فعلًا */
  window.__pick=(did,r1,r2)=>{const root=top()||document,all=[...root.querySelectorAll(PRESS)].filter(e=>vis(e)&&!e.disabled&&!e.closest('#__none'));if(!all.length)return null;
    const S=all.map(e=>[sig(e),e]);const mn=Math.min(...S.map(([s])=>did[s]||0)),lo=S.filter(([s])=>(did[s]||0)<=mn+(r2<.3?9:0)),cov=[];
    /* اللي اتجرّب أقل كله متغطي: أي زرار تاني */for(let i=0;i<20;i++){const Z=i<10?lo:S,[s,e]=Z[Math.floor(((r1+i*.137)%1)*Z.length)];e.scrollIntoView({block:'center',inline:'center'});const a=at(e);if(a)return{...a,s,n:nm(e),cov,inTop:root===document?'':root.id};const b=box(e),cx=b&&b.left+b.width/2,cy=b&&b.top+b.height/2;if(b&&cx>=0&&cy>=0&&cx<innerWidth&&cy<innerHeight){const t=document.elementFromPoint(cx,cy);cov.push([s,nm(e),t?pth(t):'لا شيء'])}}
    /* ولا واحد من العشرين: لف على الكل بالترتيب (نافذة بملء الشاشة فوق زراير كتير، وليها «إغلاق» واحد) */
    const k0=Math.floor(r2*S.length);for(let i=0;i<S.length;i++){const[s,e]=S[(k0+i)%S.length];let a=at(e);if(!a){e.scrollIntoView({block:'center',inline:'center'});a=at(e)}if(a)return{...a,s,n:nm(e),cov,inTop:root===document?'':root.id}}
    return{cov,none:1}};
  window.__field=(r1)=>{const root=top()||document,F=[...root.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=hidden]),textarea,select')].filter(e=>vis(e)&&!e.disabled&&!e.readOnly);if(!F.length)return null;const e=F[Math.floor(r1*F.length)];e.scrollIntoView({block:'center'});const a=at(e);document.querySelectorAll('[data-rbt]').forEach(x=>x.removeAttribute('data-rbt'));e.setAttribute('data-rbt','1');return{a,tag:e.tagName,type:e.type,s:sig(e),opts:e.tagName==='SELECT'?[...e.options].filter(o=>!o.disabled).map(o=>o.value):null}};
  window.__setf=(v)=>{const e=document.querySelector('[data-rbt]');if(!e)return;e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};
  window.__ovs=ids;window.__fxn=()=>window.__fx.n;
  window.__chk=()=>{const o=[],AR=__ev('numAR()'),de=document.documentElement,tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    for(let n;(n=tw.nextNode());){const t=n.nodeValue;if(!/[A-Za-z0-9٠-٩]/.test(t))continue;const el=n.parentElement;if(!el||/^(SCRIPT|STYLE|TEXTAREA|OPTION|SELECT)$/.test(el.tagName))continue;const b1=/\bundefined\b|\bNaN\b|\[object |Invalid Date|\bInfinity\b|\bnull\b/.test(t),b2=AR&&/[0-9]/.test(t)&&!/[A-Za-z@]/.test(t);if(!b1&&!b2)continue;
      if(!el.getClientRects().length||el.closest('[hidden]'))continue;if(b1)o.push(['كلام بايظ على الشاشة',t.trim().slice(0,70)+' ← '+pth(el)]);else if(!el.closest('[dir="ltr"],[data-latn],input,textarea,select,svg'))o.push(['رقم إنجليزي',t.trim().slice(0,50)+' ← '+pth(el)])}
    document.querySelectorAll('[hidden]').forEach(e=>{if(getComputedStyle(e).display!=='none')o.push(['مخفي وظاهر',pth(e)])});
    if(de.scrollWidth>W+1){let m=null,mw=0;document.querySelectorAll('body *').forEach(e=>{const b=e.getBoundingClientRect();const x=Math.max(-b.left,b.right-W);if(x>=mw&&x>1&&b.width&&!/^(SCRIPT|STYLE)$/.test(e.tagName)&&getComputedStyle(e).position!=='fixed'){let p=e.parentElement,cl=false;while(p&&p!==document.body){if(getComputedStyle(p).overflowX!=='visible'){cl=true;break}p=p.parentElement}if(!cl){mw=x;m=e}}});o.push(['تمدد أفقي',`${de.scrollWidth} على ${W} ← ${m?pth(m)+' «'+(m.textContent||m.value||'').trim().slice(0,30)+'»':'?'}`])}
    const O=ovs();if(de.classList.contains('ovl')&&!O.length)o.push(['الصفحة مقفولة من غير نافذة','']);if(!de.classList.contains('ovl')&&O.some(e=>e.id!=='onb'))o.push(['الصفحة بتتحرك ورا النافذة',ids().join()]);
    if(!document.querySelector('.view.on'))o.push(['مفيش شاشة ظاهرة',location.hash]);
    const I={};document.querySelectorAll('[id]').forEach(e=>{I[e.id]=(I[e.id]||0)+1});for(const k in I)if(I[k]>1)o.push(['اسم مكرر',k]);
    /* حدود الكلام اللي باين فعلًا: اللي بيتقصّ بـ«…» (overflow) محسوب بصندوقه */
    const bx=b=>{const o={left:1e9,top:1e9,right:-1e9,bottom:-1e9},add=q=>{if(!q.width&&!q.height)return;o.left=Math.min(o.left,q.left);o.top=Math.min(o.top,q.top);o.right=Math.max(o.right,q.right);o.bottom=Math.max(o.bottom,q.bottom)},
      walk=n=>{for(const c of n.childNodes)if(c.nodeType===3){if(c.textContent.trim()){const g=document.createRange();g.selectNodeContents(c);add(g.getBoundingClientRect())}}else if(c.nodeType===1){const s=getComputedStyle(c);if(s.display==='none')continue;if(s.overflow!=='visible')add(c.getBoundingClientRect());else walk(c)}};walk(b);return o};
    document.querySelectorAll('button').forEach(b=>{if(!b.offsetParent||!b.textContent.trim())return;const cs=getComputedStyle(b);if(cs.overflow!=='visible'||cs.visibility==='hidden')return;const r=b.getBoundingClientRect();if(!r.width||!r.height)return;const c=bx(b);if(c.top<r.top-10||c.bottom>r.bottom+10||c.left<r.left-10||c.right>r.right+10)o.push(['كلام بره الزرار','«'+nm(b)+'» ← '+pth(b)])});
    return o};
  /* المواقيت والتنبيهات اللي رايحة للهاتف: مفيش وقت بايظ */
  window.__nat=()=>{const o=[];let d;try{d=__ev('natPrayerData()')}catch(e){return[['بيانات الهاتف وقعت',e.message]]}if(!d)return o;const t=JSON.stringify(d,(k,v)=>typeof v==='number'&&!isFinite(v)?'NAN!':v===undefined?'UND!':v);if(/NAN!/.test(t))o.push(['رقم بايظ رايح للهاتف',t.slice(Math.max(0,t.indexOf('NAN!')-90),t.indexOf('NAN!')+20)]);if(/undefined|\[object|Invalid Date/.test(t)){const i=t.search(/undefined|\[object|Invalid Date/);o.push(['كلام بايظ رايح للهاتف',t.slice(Math.max(0,i-90),i+30)])}
    const ev=(d.ev||[]).map(e=>e.at||e.t||0);for(let i=1;i<ev.length;i++)if(ev[i]<ev[i-1]){o.push(['مواقيت الهاتف مش بالترتيب',i+': '+ev[i-1]+' > '+ev[i]]);break}return o}};

/* ===== التشغيل ===== */
const FAIL=[],PRESS={},COV={};let done=0,steps=0;
/* كلام مقصود أو من البيئة نفسها */
const OKERR=/net::|ERR_|404|Failed to load resource|is not focusable|play\(\) request was interrupted|The element has no supported sources|no supported source|مش متاح على الهاتف ده/;
/* فرق في البيانات بعد القفل والفتح مش ضياع: صفحة غلط من بيانات الروبوت (٩٩٩٩) التطبيق بيصلّحها أول ما المصحف يفتح، ويوم جديد في «قائمة المهام» بيتعمل للعرض من مهام اليوم اللي قبله ولسه ما اتلمسش */
const blank=d=>d&&!d.n&&!d.w&&!d.cel&&!(d.g||[]).length&&!(d.p||[]).some(Boolean)&&!(d.t||[]).some(x=>x.d);
const norm=(k,a,b)=>v=>{if(!v)return v;if(k==='config/ui'&&v.scSys){v={...v};delete v.scSys}/* حجم خط الهاتف بيتقري مرة، ولو الهاتف ما ردّش بيتسأل تاني مرة */if(k==='config/quran'&&!(v.page<=604))return{...v,page:604};
  if(k==='config/tasks'&&v.days&&a&&b){const days={};for(const j in v.days)if(!(blank(v.days[j])&&!((a.days||{})[j]&&(b.days||{})[j])))days[j]=v.days[j];return{...v,days}}return v};
async function run(b,sv,seed){const c=cfgOf(seed),r=rngOf(seed*101+11),errs=[],trail=[],did={};let where='';
  const ls={'daftari-db':dataOf(c),ui:c.ui,wnSeen:'9999',dySeen:'2099-01-01',prayer:{asked:1,gps:0,city:c.loc[2],cc:c.loc[1],lat:c.loc[3],lng:c.loc[4]}};if(c.data!=='first')Object.assign(ls,{onb1:'1',bat1:'1',wfAt:'9999999999999'});else{delete ls['daftari-db'];delete ls.prayer;delete ls.ui;delete ls.wnSeen}
  if(c.data==='full'||c.data==='odd'){ls.libQuotes=QUOTES(c.data==='full'?120:9);ls.libBooks=[{id:'b1',name:'رياض_الصالحين.pdf',size:4321,uri:'file:///b1.pdf',page:2,t:Date.now()-1e6,bm:[{p:2,t:1}]},{id:'b2',name:LONG+'.pdf',size:99999999,uri:'file:///b2.pdf',page:1,t:Date.now()}]}
  const ctx=await b.newContext({viewport:{width:c.w,height:c.h},locale:'ar-EG',timezoneId:c.tz,hasTouch:true,isMobile:true,deviceScaleFactor:1});
  await ctx.route(u=>!/^(127\.0\.0\.1|localhost)$/.test(new URL(u).hostname)&&/^http/.test(u.toString()),q=>q.abort());
  const p=await ctx.newPage();p.setDefaultTimeout(8000);const bad=(k,d)=>{const key=k+'|'+String(d).replace(/[٠-٩\d]+/g,'#');if(bad.seen.has(key))return;bad.seen.add(key);FAIL.push({seed,k,d:String(d).slice(0,420),step:trail.length,trail:trail.slice(-9),where});if(LOG)console.log('   ✗',k,d)};bad.seen=new Set();
  p.on('pageerror',e=>{const m=(e.message||String(e));if(!OKERR.test(m))bad('خطأ في الكود',m+' '+(e.stack||'').split('\n').slice(1,4).map(s=>s.trim().replace(/http:\/\/[^/]+\//,'')).join(' ← '))});
  p.on('console',m=>{if(m.type()==='error'&&!OKERR.test(m.text()))bad('خطأ في الكونسول',m.text().slice(0,300))});
  await p.addInitScript(INIT,c);await p.addInitScript(l=>{if(!sessionStorage.__ls){sessionStorage.__ls='1';for(const k in l)localStorage.setItem(k,typeof l[k]==='string'?l[k]:JSON.stringify(l[k]))}},ls);
  const boot=async()=>{await p.waitForFunction(()=>window.__ev,null,{timeout:20000});await p.evaluate(TOOLS,c.w);await sleep(500)};
  const ev=(f,a)=>p.evaluate(f,a).catch(e=>{if(/Execution context|navigation/.test(e.message))return null;throw e});
  const cdp=await ctx.newCDPSession(p),touch=async(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts}).catch(()=>{});
  const raw=()=>p.evaluate(async()=>{__ev('flushNow()');await new Promise(r=>setTimeout(r,900));const R=JSON.parse(JSON.stringify(__ev('S.db.L._raw()')));for(const k in R)delete R[k]._t;return R});
  await p.goto(sv.url,{timeout:30000});await boot();
  /* من غير نت: ربع الموبايلات على طول، وأي موبايل ممكن يقطع في النص. السيرفر هنا بديل ملفات التطبيق نفسها، فبيرجع وقت الفتح من جديد بس */
  let off=!!c.offline,noP=0;const net=v=>{off=v;return ctx.setOffline(v)};await net(off);
  for(let i=0;i<STEPS;i++){steps++;const a=r(),r1=r(),r2=r(),r3=r();let msg='';try{
    const open0=await ev(()=>__ovs())||[];where=await ev(()=>location.hash+' '+__ovs().join())||'';
    if(a<.60||(a<.70&&!(await ev(()=>!!document.querySelector('.view.on input,.view.on textarea,.view.on select'))))){/* ضغط بالإصبع */
      const t=await ev(([d,x,y])=>__pick(d,x,y),[did,r1,r2]);if(t)for(const x of t.cov||[]){const k=x[0]+' تحت '+x[2];COV[k]=COV[k]||{n:0,seed,nm:x[1],where};COV[k].n++}
      if(t&&!t.none){did[t.s]=(did[t.s]||0)+1;msg='ضغط '+(t.inTop?'['+t.inTop+'] ':'')+t.s+' «'+t.n+'»';const n0=await ev(()=>{const n=__fxn();return n});if(r3<.85)await p.touchscreen.tap(t.x,t.y);else if(r3<.95){await p.touchscreen.tap(t.x,t.y);await sleep(40);await p.touchscreen.tap(t.x,t.y).catch(()=>{});msg='ضغطتين '+msg}else await p.mouse.click(t.x,t.y);
        await sleep(120);const n1=await ev(()=>__fxn());const P=PRESS[t.s]=PRESS[t.s]||{n:0,fx:0,seed,nm:t.n,where};P.n++;if(n1===null||n1!==n0)P.fx++}
      else{/* المصحف مالي الشاشة: ضغطة في وسط الصفحة بتطلّع الأزرار، زي ما أي حد بيعمل */msg='ضغط وسط الشاشة (مفيش زرار ظاهر'+(t&&t.cov.length?': '+t.cov[0][0]+' تحت '+t.cov[0][2]:'')+')';await p.touchscreen.tap(c.w/2,c.h/2);await sleep(260);if(++noP>=3&&!/onb/.test(where))bad('شاشة مفيش فيها حاجة تتضغط',where+' '+(t?t.cov.map(x=>x[0]+' تحت '+x[2]).slice(0,3).join('، '):''))}if(t&&!t.none)noP=0}
    else if(a<.75){const f=await ev(x=>__field(x),r1);if(!f)msg='— مفيش خانة';else{if(f.opts){const v=f.opts[Math.floor(r2*f.opts.length)];msg='اختيار '+f.s+' = '+v;await ev(v=>__setf(v),v)}
        else if(/^(date|time|number|range)$/.test(f.type)){const v=f.type==='date'?['2026-12-24','2027-02-10','2020-01-01','2031-05-05',''][Math.floor(r2*5)]:f.type==='time'?['00:00','23:59','08:15',''][Math.floor(r2*4)]:['0','1','5','604','99999','-3',''][Math.floor(r2*7)];msg='كتابة '+f.s+' = '+v;await ev(v=>__setf(v),v)}
        else{const v=WORDS[Math.floor(r2*WORDS.length)];msg='كتابة '+f.s+' = '+v.slice(0,20);if(f.a)await p.touchscreen.tap(f.a.x,f.a.y);else await ev(()=>{const e=document.querySelector('[data-rbt]');e&&e.focus()});await p.keyboard.insertText(v);if(r3<.55&&f.tag!=='TEXTAREA')await p.keyboard.press('Enter')}}}
    else if(a<.82){msg='رجوع';await ev(()=>{window.__m0=(window.__calls||[]).filter(c=>c[0]==='App.minimizeApp').length;window.__lay=()=>['#libCrop','#libSelB','#bkSelB'].filter(i=>{const e=document.querySelector(i);return e&&!e.hidden}).join();window.__l0=__lay();const L=(window.__L||{}).backButton;if(L)L.forEach(f=>f({canGoBack:true}));else if(navigation.canGoBack)history.back()});await sleep(200);/* في المتصفح: الرجوع من أول شاشة بيخرج من الصفحة نفسها */
      if(c.native){const s=await ev(()=>({o:__ovs(),ly:__lay()!==__l0,m:window.__calls.filter(c=>c[0]==='App.minimizeApp').length-window.__m0}));if(s&&open0.length&&!open0.every(x=>/^(geoOv|upOv|onb)$/.test(x))){if(s.m)bad('الرجوع خرج من التطبيق ونافذة مفتوحة',open0.join());else if(s.o.join()===open0.join()&&!s.ly/* «اقتبس كصورة» أو شريط التحديد جوّه القارئ بيتقفل الأول */)bad('الرجوع ما قفلش النافذة',open0.join()+' ← '+await ev(()=>{const e=document.querySelector('#'+__ovs().pop());return(e&&e.innerText||'').replace(/\s+/g,' ').slice(0,80)}))}}}
    else if(a<.88){const v=VIEWS[Math.floor(r1*VIEWS.length)];msg='شاشة '+v;await ev(v=>{location.hash='#'+v},v);await sleep(v==='quran'?500:150)}
    else if(a<.915){const h=[1/60,.6,3,9,26][Math.floor(r1*5)];msg='خروج ورجوع بعد '+h.toFixed(2)+' ساعة';await ev(h=>{const hid=v=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>v});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>v?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'));const L=(window.__L||{}).appStateChange;if(L)L.forEach(f=>f({isActive:!v}))};hid(true);__jump(h*3600e3);hid(false)},h);await sleep(250)}
    else if(a<.935){msg='قفل وفتح';const A=await raw().catch(()=>null);const t0=await ev(()=>__ev('today()'));await ctx.setOffline(false);await p.reload({timeout:30000});await boot();await net(off);const B=await raw().catch(()=>null);
      if(A&&B&&t0===await ev(()=>__ev('today()')))for(const k of new Set([...Object.keys(A),...Object.keys(B)])){const f=norm(k,A[k],B[k]),x=JSON.stringify(f(A[k])),y=JSON.stringify(f(B[k]));if(x!==y&&!(k==='config/ui'&&!x&&c.rej))/* هاتف رفض أول سؤال عن حجم الخط، فالإعدادات اتسجّلت أول مرة بعد الفتح التاني */bad('البيانات اتغيّرت بعد قفل وفتح',k+': '+(()=>{let j=0;while(x&&y&&x[j]===y[j])j++;return(x||'مش موجود').slice(Math.max(0,j-50),j+70)+'  ⇐ بقت ⇒  '+(y||'مش موجود').slice(Math.max(0,j-50),j+70)})())}}
    else if(a<.965){const y=c.h*(.35+r2*.3),x0=c.w*(r1<.5?.8:.2),x1=c.w*(r1<.5?.15:.85),vert=r3<.35;msg='سحب '+(vert?'لفوق وتحت':r1<.5?'شمال':'يمين');const A=vert?[c.w/2,c.h*(r1<.5?.75:.3)]:[x0,y],B=vert?[c.w/2,c.h*(r1<.5?.25:.8)]:[x1,y+8];await touch('touchStart',[{x:A[0],y:A[1]}]);for(let k=1;k<=6;k++){await touch('touchMove',[{x:A[0]+(B[0]-A[0])*k/6,y:A[1]+(B[1]-A[1])*k/6}]);await sleep(14)}await touch('touchEnd',[]);await sleep(220)}
    else if(a<.985){msg='تصغير وتكبير بإصبعين';const x=c.w/2,y=c.h/2,o=r1<.5;await touch('touchStart',[{x:x-30,y,id:0},{x:x+30,y,id:1}]);for(let k=1;k<=5;k++){const d=o?30+k*14:Math.max(6,30-k*4);await touch('touchMove',[{x:x-d,y,id:0},{x:x+d,y,id:1}]);await sleep(14)}await touch('touchEnd',[]);await sleep(200);
      /* الـWebView بتاع التطبيق ما بيكبّرش الصفحة نفسها (Capacitor: zoomEnabled=false)، والمتصفح هنا بيكبّرها فكل ضغطة بعدها كانت بتقع في مكان تاني: بترجع ١٠٠٪، والتكبير جوّه القارئ بيفضل */
      await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:1}).catch(()=>{});await ev(()=>{if(visualViewport.scale!==1)throw Error('الصفحة لسه مكبّرة')})}
    else{const on=r1<.5;msg=on?'النت اتقطع':'النت رجع';await net(on);await sleep(150);if(on&&r2<.5){await sleep(200);await net(false)}}
   }catch(e){const m=String(e.message||e).split('\n')[0];if(/Timeout|timeout/.test(m))bad('الصفحة ما ردّتش',msg+' — '+m);else if(!/closed|navigat|context/i.test(m))bad('الروبوت وقف',msg+' — '+m)}
   trail.push(msg||"—");if(LOG)console.log(String(i).padStart(3),msg);if((process.env.SHOT||'').split(',').includes(String(i)))await p.screenshot({path:`robot-${seed}-${i}.png`}).catch(()=>{});await sleep(30);
   /* مشكلة بتبان في لقطة واحدة (نافذة فتحت بمؤقت في نفس اللحظة) مش مشكلة: اللي يفضل بعد نظرة تانية بس */
   const look=()=>ev(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(window.__chk?__chk():[])))))/* ovlCheck بتشتغل مع الرسمة اللي بعدها */.catch(e=>[['الصفحة ما ردّتش',String(e.message).split('\n')[0]]]);
   let C=await look();if(C&&C.length){await sleep(120);const C2=await look();C=C.filter(([k])=>(C2||[]).some(x=>x[0]===k))}for(const[k,d]of C||[])bad(k,d);
   if(i%9===8&&c.native){for(const[k,d]of await ev(()=>window.__nat?__nat():[])||[])bad(k,d)}}
  /* من أي مكان: الرجوع كذا مرة لازم يقفل كل حاجة ويوصل لبره */
  if(c.native){await ctx.setOffline(false);let out=false;for(let k=0;k<45&&!out;k++){out=await ev(()=>{const f=()=>window.__calls.filter(c=>c[0]==='App.minimizeApp').length,n=f();__L.backButton.forEach(g=>g({}));return f()>n});await sleep(70)}const o=await ev(()=>__ovs())||[];where=await ev(()=>location.hash+' '+__ovs().join());if(!out&&!o.some(x=>/^(geoOv|upOv|onb)$/.test(x)))bad('٤٥ رجوع وما خرجش',where);else if(out&&o.some(x=>!/^(geoOv|upOv|onb)$/.test(x)))bad('خرج من التطبيق ونافذة لسه مفتوحة',o.join())}
  await ctx.close();done++;if(LOG||CNT<=12)console.log(`${FAIL.some(f=>f.seed===seed)?'✗':'✓'} ${seed}: ${c.w}×${c.h} ${c.ui.sc}٪ ${c.ui.look}/${c.ui.theme}/${c.ui.mode} ${c.fem?'مؤنث':'مذكر'} ${c.ui.num} · ${c.tz} ${c.at} · بيانات ${c.data}${c.native?'':' · متصفح'}${c.rej?' · هاتف بيرفض':''}${c.perm==='denied'?' · صلاحيات مرفوضة':''} · ${Object.keys(did).length} زرار`)}
if(require.main===module)(async()=>{const extra={'/t.pdf':fs.readFileSync(path.join(__dirname,'upgrade/sample.pdf'))},bd=path.join(__dirname,'../docs/books');for(const f of fs.readdirSync(bd))extra['/books/'+f]=fs.readFileSync(path.join(bd,f));
  const sv=await H.serve(process.env.WWW||H.NEW,0,extra);sv.st.alerts=1;const b=await H.chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),Q=Array.from({length:CNT},(_,i)=>FROM+i),t0=Date.now();
  const save=()=>{if(OUT)fs.writeFileSync(OUT,JSON.stringify({done,steps,FAIL,PRESS,COV}))};
  await Promise.all(Array.from({length:PAR},async()=>{for(let s;(s=Q.shift());){await run(b,sv,s).catch(e=>FAIL.push({seed:s,k:'الروبوت وقع',d:String(e.stack||e).slice(0,400),trail:[],where:''}));save()}}));await b.close();sv.close();
  const G={};for(const f of FAIL){const k=f.k+'|'+f.d.replace(/[٠-٩\d]+/g,'#').slice(0,130);(G[k]=G[k]||[]).push(f)}
  const dead=Object.entries(PRESS).filter(([,p])=>p.n>=3&&!p.fx);
  console.log(`\n== ${done} بذرة، ${steps} حركة، ${Object.keys(PRESS).length} زرار مختلف، في ${Math.round((Date.now()-t0)/1000)} ثانية`);
  for(const L of Object.values(G).sort((a,b)=>b.length-a.length)){const f=L[0];console.log(`✗ ${f.k} (${L.length}): ${f.d}\n     بذرة ${[...new Set(L.map(x=>x.seed))].slice(0,6).join('، ')} · حركة ${f.step} · ${f.where} · آخر الحركات: ${f.trail.slice(-5).join(' | ')}`)}
  if(dead.length){console.log('\nأزرار اتداست وما عملتش حاجة:');dead.sort((a,b)=>b[1].n-a[1].n).forEach(([s,p])=>console.log(`· ${s} (${p.n} مرة) «${p.nm}» ${p.where} بذرة ${p.seed}`))}
  save();console.log(FAIL.length?'✗ فيه مشاكل':'✓ مفيش مشاكل');process.exit(FAIL.length?1:0)})();
module.exports={cfgOf,dataOf,INIT,TOOLS};
