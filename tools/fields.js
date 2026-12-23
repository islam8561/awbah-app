/* كل خانة في التطبيق لازم تعمل حاجة (٢٣ ديسمبر ٢٠٢٦): خانة «الإمساك قبل الفجر» كانت بتتكتب ومحدش بيحفظها من ١٣ ديسمبر، لأن الكارت اتنقل من مكانه
   والمستمع فضل بيدوّر عليه في المكان القديم. مفيش خطأ في الكونسول ولا زرار ميت، فمحدش لاحظ. الفحص ده:
     ١) كل شاشة لوحدها: كل خانة أو قايمة أو علامة ظاهرة تتغيّر، والمحفوظ لازم يتغيّر معاها. (اللي جوّه <form> بيتحفظ بزراره، و(فاضية) = المكتوب تحت في OWN)
     ٢) كل صف في الإعدادات: يتفتح، يتختار حاجة تانية، «حفظ وتفعيل»، والقيمة لازم تتغيّر وتتحفظ، والصف يعرض الجديد.
   node tools/fields.js [شاشات بفاصلة] */
process.env.TMAX=process.env.TMAX||'110';
const H=require('./upgrade/h.js'),RB=require('./robot.js'),{ok,sleep}=H;
/* خانات بتتقري لما يتداس زرار جنبها، أو بتفلتر اللي على الشاشة بس */
const OWN={udS:'«حفظ» جنبها',udE:'«حفظ» جنبها',udN:'«حفظ» جنبها',bkIn:'«استيراد» تحتها'};
const VIEWS=['today','quran','hifz','listen','adhkar','sebha','alarms','tadhkirat','qibla','nisa','ramadan','shukr','tasks','subs','settings','library'];
const clock=at=>`(()=>{const D=Date,T=new D('${at}').getTime()-D.now();window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+T)}static now(){return D.now()+T}}})()`;
const STATE="JSON.stringify([PR,UI,S.cfg,S.subs,S.notes,S.days,A.cat,Q.page,SB,RP,KH,HF,CU,NK,LP.pl||0])";
const open=(b,url,at,fem)=>H.open(b,url,{native:true,ls:{...H.base,'daftari-db':RB.dataOf({seed:3,at:at.slice(0,16),fem:!!fem,data:'full'}),ui:{...H.base.ui,addr:fem?'f':'m',hideTabs:[]}},init:clock(at)+";window.confirm=()=>true;window.alert=()=>{};window.__state=()=>window.__ev(`"+STATE+"`)+JSON.stringify(localStorage)"});
let N=0;
async function view(b,url,v,at,fem){const x=await open(b,url,at,fem),p=x.p;await sleep(500);await p.ev(`location.hash='#${v}'`);await sleep(1800);   /* حفظ بداية التشغيل يخلص الأول (آخره بعد ثانية ونص)، وإلا يتحسب للخانة */
  await p.evaluate(v=>{document.querySelectorAll('.view.on details').forEach(d=>{d.open=true});if(v==='settings')document.querySelectorAll('.stgp').forEach(e=>{e.style.display='block'})},v);await sleep(200);
  const L=await p.evaluate(()=>[...document.querySelectorAll('input,select,textarea')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.disabled&&!e.readOnly&&!e.closest('form')&&e.type!=='search'&&e.type!=='file'}).map(e=>{const ds={...e.dataset};
    const key=e.id?'#'+CSS.escape(e.id):e.name?e.tagName.toLowerCase()+'[name="'+e.name+'"]':Object.keys(ds).filter(k=>!/^p[mf]$/.test(k)).map(k=>'[data-'+k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())+'="'+CSS.escape(ds[k])+'"]').join('')||(e.className?'.'+[...e.classList].join('.'):e.tagName);
    return{key,id:e.id,lab:(e.getAttribute('aria-label')||(e.closest('label')||{}).innerText||e.placeholder||'').replace(/\s+/g,' ').slice(0,40)}}));
  for(const f of L){if(OWN[f.id.replace(/\d+$/,'')])continue;N++;
    const r=await p.evaluate(async key=>{const q=ms=>new Promise(r=>setTimeout(r,ms));let a=__state();for(let w=0,same=0;w<14&&same<2;w++){await q(250);const z=__state();same=z===a?same+1:0;a=z}   /* الحفظ المتأخر بتاع الخانة اللي قبلها */
      const e=document.querySelector(key);if(!e)return'اختفت';
      if(e.type==='checkbox'||e.type==='radio')e.click();
      else if(e.tagName==='SELECT'){const o=[...e.options].find(o=>o.value!==e.value&&!o.disabled&&o.value!==''&&!/^__/.test(o.value));if(!o)return'';e.value=o.value;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}
      else{const num=/numeric|decimal/.test(e.inputMode)||e.type==='number',cur=+String(e.value).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))||0;
        const v=e.type==='time'?(e.value==='05:15'?'06:15':'05:15'):e.type==='date'?'2026-12-28':e.type==='color'?'#123456':e.type==='range'?String(+e.value===+(e.max||100)?+(e.min||0):+(e.max||100)):num?String(cur+3):'الرحمن';
        e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}
      for(let w=0;w<14;w++){await q(w<4?40:120);if(__state()!==a)return''}return'ما اتحفظتش'},f.key);
    if(r)ok(0,`${v}: خانة ${f.key} «${f.lab}» — ${r}`)}
  ok(!x.errs.length,`${v}${fem?' (مؤنث)':''}: ${L.length} خانة`,x.errs);await x.ctx.close()}
/* الإعدادات: كل صف */
async function rows(b,url,part,of){const x=await open(b,url,'2026-12-25T12:00:00+02:00',0),p=x.p;await sleep(600);for(const h of ['settings','adhkar','alarms','tadhkirat','settings']){await p.ev(`location.hash='#${h}'`);await sleep(150)}
  const ids=(await p.ev('Object.keys(SRD)')).filter((k,i)=>i%of===part);let n=0;
  for(const id of ids){const r=await p.evaluate(async id=>{const q=ms=>new Promise(r=>setTimeout(r,ms)),g=()=>window.__ev(`JSON.stringify(SRD[${JSON.stringify(id)}].get())`),val=()=>window.__ev(`String(SRD[${JSON.stringify(id)}].val())`);
      window.__ev(`ssOpen(${JSON.stringify(id)})`);const B=document.querySelector('#ssB'),a=g(),v0=val(),ls=JSON.stringify(localStorage);
      let opt=[...B.querySelectorAll('[data-sso]:not(.on),[data-ssr]:not(.on)')].filter(e=>!/custom|vib/.test(e.dataset.sso||''));if(!opt.length)opt=[...B.querySelectorAll('.sso.sq[data-sso]')].slice(-1);   /* اختيار متعدد وكله متعلّم */
      const bx=[...B.querySelectorAll('[data-ssb]')],bar=[...B.querySelectorAll('[data-ssbar]')],inp=[...B.querySelectorAll('input,select')];
      let did='';if(opt.length){opt[0].click();did='اختيار'}else if(bar.length){const on=B.querySelector('[data-ssbar].on'),off=B.querySelector('[data-ssbar]:not(.on)').dataset.ssbar;on.click();B.querySelector('[data-ssbar="'+off+'"]').click();did='ترتيب'}else if(bx.length){bx[0].click();did='علامة'}
      else if(inp.length){const e=inp[0];if(e.tagName==='SELECT'){const o=[...e.options].find(o=>o.value!==e.value&&!o.disabled);e.value=o.value}else e.value=e.type==='time'?'05:15':e.type==='range'?e.max:/numeric|decimal/.test(e.inputMode)||e.type==='number'?'7':'مريم';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));did='كتابة'}
      if(!did){document.querySelector('#ssNo').click();return'مفيش حاجة تتختار'}
      document.querySelector('#ssOk').click();if(!document.querySelector('#ssOv').hidden){const t=document.querySelector('#toast');document.querySelector('#ssNo').click();return'النافذة ما اتقفلتش: '+(t?t.textContent:'')}
      if(g()===a)return did+': القيمة ما اتغيّرتش '+a.slice(0,80);
      for(let w=0;w<14;w++){if(JSON.stringify(localStorage)!==ls)break;await q(100)}if(JSON.stringify(localStorage)===ls)return did+': ما اتحفظتش';
      if(val()===v0)return did+': الصف لسه عارض القديم «'+v0.slice(0,60)+'»';return''},id);n++;if(r)ok(0,`إعداد ${id} — ${r}`)}
  ok(!x.errs.length&&n===ids.length,`الإعدادات (${part+1}/${of}): ${n} صف`,x.errs);await x.ctx.close();return n}
if(require.main===module)(async()=>{const sv=await H.serve(process.env.WWW||H.NEW,0),b=await H.chromium.launch(),D='2026-12-25T12:00:00+02:00',R='2027-02-15T20:00:00+02:00',only=process.argv[2]&&process.argv[2].split(',');
  const J=[];if(!only||only.includes('rows'))for(let i=0;i<4;i++)J.push(()=>rows(b,sv.url,i,4));
  for(const v of VIEWS)if(!only||only.includes(v))J.push(()=>view(b,sv.url,v,v==='ramadan'?R:D,v==='nisa'||v==='tasks'));if(!only||only.includes('today'))J.push(()=>view(b,sv.url,'today',R,1));
  const run=async()=>{for(let j;j=J.shift();)await j().catch(e=>ok(0,'تجربة وقعت',String(e&&e.stack||e).slice(0,500)))};await Promise.all([run(),run(),run(),run()]);
  console.log('خانات اتجرّبت: '+N);await b.close();sv.close();H.done()})();
