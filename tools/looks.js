/* (بعد ١٨٣، بلاغ إسلام: «بيظهر أخضر مع سمات النساء») فحص كل مظهر ولون في الفاتح والغامق على كل الشاشات والنوافذ:
     ١) تباين كل كلام ظاهر مع اللي وراه (WCAG 2.2: ٤٫٥ للنص، ٣ للكبير وللرموز وحدود العلامات)
     ٢) أي أخضر في مظهر مش أخضر (وردي، ورق، أزرق، بني، رمادي، عنابي)
     ٣) حالات الصلاة (صليت / جماعة / قضاء / فاضي) لازم ألوانها تتفرّق عن بعض
     ٤) أشرطة التقدّم لازم تبان على خلفيتها (٣:١)
     ٥) مظهر «السماء» في أوقاته الستة: الكلام فوق التدرّج والشمس، من الصورة نفسها (الهالة الغامقة جزء من الخلفية)
     ٦) أول رسم للصفحة (قبل ما كود التطبيق يشتغل) بنفس ألوان المظهر، مش أخضر أو فاتح لحظة
     ٧) الودجت بيوصله المظهر الجديد على طول، من الإعدادات أو من حساب جوجل (ألوانه نفسها في tools/native/test/ColorTest.java)
   المقصود من الباهت والأخضر مكتوب في EXT وEXG وسببه جنبه، وأي إضافة هناك لازم يكون ليها سبب.
   node tools/looks.js [رقم الجزء ١–٤]     من غير رقم = الأربع أجزاء مع بعض (حوالي دقيقة)
   LOOK=rose  مظهر واحد بس (rose, paper, sky, أو لون: blue, slate…)     SHOTS=فولدر  يحفظ صور (ALLSHOTS=1 لكل المظاهر)     WWW=فولدر www تاني (نسخة قديمة للمقارنة)     RAW=1 كل النتايج من غير استثناءات
   WV=122 أو WV=110  تقليد موبايل بـWebView قديم: من غير light-dark()، و١١٠ من غير color-mix() كمان
   SKYTINT=1  مظهر «سماء» مع باقي الألوان
   CHROME=مسار  متصفح تاني (113 أو 119 من storage.googleapis.com/chrome-for-testing-public) */
const H=require('./upgrade/h.js'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const PART=+process.argv[2]||0,ONLY=process.env.LOOK||'',SHOTS=process.env.SHOTS||'',RAW=!!process.env.RAW,OUT=process.env.LOOKS_OUT||path.join(require('os').tmpdir(),'awbah-looks');
const WV=+process.env.WV||999,WVH=h=>{if(WV<123){const a="if(!(window.CSS&&CSS.supports&&CSS.supports('color','light-dark(#000,#fff)')))";if(!h.includes(a))throw Error('شرط light-dark الاحتياطي اتغيّر');h=h.replace(a,'if(true)')}return WV<111?h.replace(/color-mix\(/g,'color-mixx('):h};
const COMBOS=[];for(const m of ['light','dark']){for(const t of ['awbah','teal','blue','rose','sand','slate','maroon'])COMBOS.push({n:'لون '+t,look:'awbah',theme:t,m,k:t});
  for(const l of ['paper','rose','sky'])COMBOS.push({n:l,look:l,theme:'awbah',m,k:l==='rose'?'وردي':l})}
/* «سماء» مع باقي الألوان: SKYTINT=1 (لوحدها، علشان الفحص العادي يفضل حوالي دقيقة) */
if(process.env.SKYTINT){COMBOS.length=0;for(const m of ['light','dark'])for(const t of ['teal','blue','rose','sand','slate','maroon'])COMBOS.push({n:'سماء + '+t,look:'sky',theme:t,m,k:t})}
const GREENISH=new Set(['awbah','teal','sky']);
/* باهت عن قصد (المحدّد، السبب) */
const EXT=[['[disabled],[aria-disabled=true]','زرار متوقّف: WCAG 1.4.3 بيستثنيه'],['.zk.done','ذكر اكتمل: بيبهت عشان العين تروح للي بعده'],['.hfopt.off','اختيار اتقفل بعد الإجابة'],
 ['.sebha.dark p,.sebha.dark .big,.sebha.dark .meta,.sebha.dark .hint2','«شاشة داكنة»: العدّ باللمس، والشاشة سودا عشان ما تشدّش العين'],['.khc .bar i','شريط الختمة باللون اللي المستخدم اختاره، والنسبة مكتوبة جنبه'],['.hvc .pl','رسمة النبتة ورا كارت الحصاد']];
/* أخضر عن قصد في أي مظهر */
const EXG=[['.wgSample','عيّنة الودجت تعرض لون الودجت المستقل عن مظهر التطبيق'],['.khbm,.khc .bar i','لون الختمة اللي المستخدم اختاره'],['.lqc[data-hl]','لون التظليل اللي المستخدم اختاره'],['#onb','شاشات البداية: بتظهر مرة واحدة بألوان أوبة، قبل ما المستخدم يختار مظهر'],['#shTh','أشكال بطاقة المشاركة'],['.ssw','عيّنات «اللون» نفسها'],['.hlcol','ألوان التظليل نفسها'],['.tkth','ألوان قائمة المهام نفسها'],['.tick.us','مكتوب تحتها «والخضراء = اقتباساتك»']];

/* ===== جوّه الصفحة ===== */
const PAGE=({EXT,EXG})=>{
  const P=s=>{if(!s||s==='transparent')return[0,0,0,0];let m=s.match(/^rgba?\(([^)]+)\)/);if(m){const v=m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);return[v[0],v[1],v[2],v[3]===undefined?1:v[3]]}
    m=s.match(/^color\(srgb ([^)]+)\)/);if(m){const v=m[1].split(/[\s\/]+/).filter(Boolean).map(parseFloat);return[v[0]*255,v[1]*255,v[2]*255,v[3]===undefined?1:v[3]]}return null};
  const over=(a,b)=>{const o=a[3];return[a[0]*o+b[0]*(1-o),a[1]*o+b[1]*(1-o),a[2]*o+b[2]*(1-o),1]},mix=(b,a,o)=>[b[0]+(a[0]-b[0])*o,b[1]+(a[1]-b[1])*o,b[2]+(a[2]-b[2])*o,1];
  const lin=c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4},Y=c=>.2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2]);
  const cr=(a,b)=>{const x=Y(a),y=Y(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const lab=c=>{const r=lin(c[0]),g=lin(c[1]),b=lin(c[2]),f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,x=f((.4124*r+.3576*g+.1805*b)/.95047),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.08883);return[116*y-16,500*(x-y),200*(y-z)]};
  const hex=c=>'#'+c.slice(0,3).map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')+(c[3]<.995?'/'+Math.round(c[3]*100):'');
  const green=c=>{if(c[3]<.08)return false;const[L,a,b]=lab(c),C=Math.hypot(a,b),h=(Math.atan2(b,a)*180/Math.PI+360)%360;return C>=6.5&&h>=112&&h<=205};
  /* ألوان التدرّج: كل المحطات */
  /* المتصفح القديم (قبل ١٢٠ تقريبًا) بيرجّع color-mix(…) جوّه التدرّج من غير ما يحسبها، فاللون الأسود اللي جوّاها كان بيتحسب خلفية */
  const unmix=s=>s.replace(/color-mix\(in srgb, (rgba?\([^)]*\)|color\(srgb[^)]*\)) ([\d.]+)%, (rgba?\([^)]*\)|color\(srgb[^)]*\))\)/g,(_,a,f,b)=>{const A=P(a),B=P(b);return`rgba(${A.map((v,i)=>v*f/100+B[i]*(1-f/100)).join(', ')})`});
  const stops=s=>{s=unmix(s);const o=[];let d=0,i=0,st=-1;const re=/(rgba?\([^)]*\)|color\(srgb[^)]*\)|transparent)/g;let m;while((m=re.exec(s)))o.push(P(m[1]));return o.filter(Boolean)};
  const parts=(s,sep=',')=>{const o=[];let d=0,b=0;for(let i=0;i<s.length;i++){const c=s[i];if(c==='(')d++;else if(c===')')d--;else if(c===sep&&!d){o.push(s.slice(b,i).trim());b=i+1}}o.push(s.slice(b).trim());return o};
  /* لون التدرّج الرأسي عند ارتفاع معيّن (٠ = فوق، ١ = تحت)؛ أي اتجاه تاني = كل المحطات */
  const grad=(layer,t0,t1)=>{const a=parts(layer.replace(/^linear-gradient\(/,'').replace(/\)$/,''));if(!/^(rgb|color|transparent)/.test(a[0]))return stops(layer);
    const L=a.map(x=>{const m=x.match(/^(.*?\)|transparent)\s*([\d.]+)?%?/);return[P(m[1]),m[2]===undefined?null:+m[2]/100]});if(L[0][1]===null)L[0][1]=0;if(L.at(-1)[1]===null)L.at(-1)[1]=1;L.forEach((x,i)=>{if(x[1]===null)x[1]=(L[i-1][1]+(L.slice(i).find(y=>y[1]!==null)||[0,1])[1])/2});
    const at=t=>{if(t<=L[0][1])return L[0][0];for(let i=1;i<L.length;i++)if(t<=L[i][1]){const f=(t-L[i-1][1])/((L[i][1]-L[i-1][1])||1),A=L[i-1][0],B=L[i][0];return A.map((v,j)=>v+(B[j]-v)*f)}return L.at(-1)[0]};return[at(t0),at((t0+t1)/2),at(t1)]};
  const key=e=>{const f=x=>x.tagName.toLowerCase()+(x.id?'#'+x.id:'')+[...x.classList].slice(0,3).map(c=>'.'+c).join('');let p=e.parentElement;while(p&&!p.id&&!p.classList.length)p=p.parentElement;return(p&&p!==document.body?f(p)+' > ':'')+f(e)};
  window.__audit=(o)=>{const CS=new Map(),cs=(e,p)=>{const k=p||'';let m=CS.get(e);if(!m)CS.set(e,m={});return m[k]||(m[k]=getComputedStyle(e,p||null))};
    const vis=e=>{if(!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
    const rootBg=()=>{const h=P(cs(document.documentElement).backgroundColor),b=P(cs(document.body).backgroundColor);let c=[255,255,255,1];if(h&&h[3])c=over(h,c);if(b&&b[3])c=over(b,c);return c};
    /* اللي ورا العنصر، ومعاه شفافية الأهل */
    const under=(e,rc)=>{rc=rc||e.getBoundingClientRect();const path=[];for(let x=e;x&&x!==document.body&&x!==document.documentElement;x=x.parentElement)path.unshift(x);let acc=[rootBg()],G=[];
      for(const x of path){const s=cs(x),op=parseFloat(s.opacity);if(op<1)G.push([acc[0],op]);const bg=P(s.backgroundColor);if(bg&&bg[3])acc=acc.map(a=>over(bg,a));
        const im=s.backgroundImage;if(im&&im!=='none'&&s.backgroundClip!=='text')for(const l of parts(im).reverse()){if(!/^linear-gradient/.test(l))continue;const r=x.getBoundingClientRect(),h=r.height||1,L=grad(l,(rc.top-r.top)/h,(rc.bottom-r.top)/h).filter(c=>c[3]>.02);if(L.length)acc=L.flatMap(c=>acc.slice(0,3).map(a=>over(c,a)))}
        const b4=cs(x,'::before');if(b4.content!=='none'&&b4.zIndex==='-1'&&b4.position==='absolute'){const c=P(b4.backgroundColor);if(c&&c[3])acc=acc.map(a=>over(c,a))}}
      return{acc,G}};
    const fin=(c,G)=>{for(let i=G.length-1;i>=0;i--)c=mix(G[i][0],c,G[i][1]);return c};
    const T=[],GR=[],seen=new Set();
    const text=(e,col,txt,kind,big,rc)=>{const c=P(col);if(!c)return;const{acc,G}=under(e,rc);let w=99,W=null;for(const a of acc){const f=fin(over(c,a),G),b=fin(a,G),r=cr(f,b);if(r<w){w=r;W=[f,b]}}
      const need=kind==='icon'||big?3:4.5;if(w<need-.005){const op=G.reduce((s,g)=>s*g[1],1),k=key(e)+'|'+kind+'|'+hex(W[0])+'|'+hex(W[1]);if(!seen.has(k)){seen.add(k);T.push({k:key(e),kind,r:+w.toFixed(2),f:hex(W[0]),b:hex(W[1]),t:txt.trim().replace(/\s+/g,' ').slice(0,34),op:+op.toFixed(2),ex:(EXT.find(x=>e.closest(x[0]))||(txt.trim()==='✿'?['','زينة']:[]))[1]||'',px:Math.round(parseFloat(cs(e).fontSize))})}}};
    const gr=(e,c,prop)=>{if(!c||!green(c))return;const ex=(EXG.find(x=>e.closest(x[0]))||[])[1]||'';const k=key(e)+'|'+prop+'|'+hex(c);if(seen.has(k))return;seen.add(k);GR.push({k:key(e),p:prop,c:hex(c),ex})};
    /* شاشات البداية مغطية كل اللي وراها */
    const onb=document.querySelector('#onb'),all=(onb&&vis(onb)?onb:document.body).querySelectorAll('*');
    if(o.green){for(const e of [document.body])gr(e,P(cs(e).backgroundColor),'خلفية')}
    for(const e of all){const tn=e.tagName;if(tn==='SCRIPT'||tn==='STYLE'||tn==='TEMPLATE'||tn==='OPTION'||tn==='OPTGROUP')continue;if(!vis(e))continue;const s=cs(e),svg=e.namespaceURI.endsWith('svg');
      const halo=document.documentElement.dataset.look==='sky'&&s.textShadow!=='none'&&e.closest('.top');
      /* نص */
      if(!svg&&!halo)for(const n of e.childNodes){if(n.nodeType!==3||!n.nodeValue.trim())continue;const t=n.nodeValue;const word=/[\p{L}\p{N}]/u.test(t);if(!word&&/\p{Extended_Pictographic}/u.test(t)&&!/[✓✔★☆♥♡✕×⋮]/u.test(t))continue;
        const fs=parseFloat(s.fontSize),big=fs>=24||(fs>=18.66&&+s.fontWeight>=700);if(s.fontSize==='0px'||s.color==='rgba(0, 0, 0, 0)')break;const rg=document.createRange();rg.selectNodeContents(n);text(e,s.webkitTextFillColor||s.color,t,word?'text':'icon',big,rg.getBoundingClientRect());break}
      if((tn==='INPUT'||tn==='TEXTAREA')&&!/checkbox|radio|range|color|file|hidden/.test(e.type)){if(e.value)text(e,s.color,e.value,'text');else if(e.placeholder)text(e,cs(e,'::placeholder').color,e.placeholder,'placeholder')}
      if(tn==='SELECT')text(e,s.color,(e.selectedOptions[0]||{}).textContent||'','text');
      if(tn==='svg'&&/currentColor/i.test(e.outerHTML.slice(0,400)))text(e,s.color,'svg','icon');
      for(const ps of ['::before','::after']){const q=cs(e,ps);if(q.content==='none'||q.content==='normal')continue;const m=q.content.match(/^"(.+)"$/);if(m&&m[1].trim())text(e,q.color,m[1],/[\p{L}\p{N}]/u.test(m[1])?'text':'icon',parseFloat(q.fontSize)>=24);
        if(o.green&&q.display!=='none'){gr(e,P(q.backgroundColor),'خلفية'+ps);if(m&&m[1].trim())gr(e,P(q.color),'نص'+ps);if(parseFloat(q.borderTopWidth)&&q.borderTopStyle!=='none')gr(e,P(q.borderTopColor),'حد'+ps);if(/gradient/.test(q.backgroundImage))stops(q.backgroundImage).forEach(c=>gr(e,c,'تدرّج'+ps))}}
      /* علامة فاضية: حدّها لازم يبان */
      if(e.classList.contains('chk')&&e.getAttribute('aria-checked')!=='true'){const c=P(s.borderTopColor),{acc,G}=under(e.parentElement);const r=Math.min(...acc.map(a=>cr(fin(over(c,a),G),fin(a,G))));if(r<2.995){const k=key(e)+'|chk|'+hex(c);if(!seen.has(k)){seen.add(k);T.push({k:key(e),kind:'حد العلامة',r:+r.toFixed(2),f:hex(c),b:hex(fin(acc[0],G)),t:'○',op:1})}}}
      /* شريط تقدّم: المليان لازم يبان على الفاضي */
      if(e.matches('.bar i,.hvbar i,.sbpr i,.hfbar>i,.libprog i')){const c=P(s.backgroundColor),{acc,G}=under(e.parentElement);const r=Math.min(...acc.map(a=>cr(fin(over(c,a),G),fin(a,G))));if(r<2.995){const k=key(e)+'|bar|'+hex(c);if(!seen.has(k)){seen.add(k);T.push({k:key(e),kind:'شريط',r:+r.toFixed(2),f:hex(c),b:hex(acc[0]),t:'',op:1,ex:(EXT.find(x=>e.closest(x[0]))||[])[1]||''})}}}
      if(o.green){
        if(svg){if(s.fill&&s.fill!=='none')gr(e,P(s.fill),'fill');if(s.stroke&&s.stroke!=='none')gr(e,P(s.stroke),'stroke');continue}
        gr(e,P(s.backgroundColor),'خلفية');if([...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim()))gr(e,P(s.color),'نص');
        for(const d of ['Top','Right','Bottom','Left'])if(parseFloat(s['border'+d+'Width'])&&s['border'+d+'Style']!=='none')gr(e,P(s['border'+d+'Color']),'حد');
        if(parseFloat(s.outlineWidth)&&s.outlineStyle!=='none')gr(e,P(s.outlineColor),'إطار');if(/gradient/.test(s.backgroundImage))stops(s.backgroundImage).forEach(c=>gr(e,c,'تدرّج'));
        if(s.boxShadow!=='none')stops(s.boxShadow).forEach(c=>gr(e,c,'ظل'));if(s.accentColor!=='auto'&&/checkbox|radio|range/.test(e.type||''))gr(e,P(s.accentColor),'accent')}}
    return{T,GR}};
  window.__states=()=>{const h=document.createElement('div');h.className='card';h.innerHTML='<div class="arches">'+[0,1,2,3].map(i=>`<button class="arch s${i}">x</button>`).join('')+'</div><table class="wk"><tr><td><i class="y"></i><i class="g"></i><i class="q"></i><i class="h"></i></td></tr></table><div class="props"><button class="p1 on"></button><button class="p2 on"></button><button class="p3 on"></button></div>';document.querySelector('.view.on').append(h);
    const card=over(P(getComputedStyle(h).backgroundColor),[255,255,255,1]),bg=e=>{const c=P(getComputedStyle(e).backgroundColor);return over(c,card)},de=(a,b)=>{a=lab(a);b=lab(b);return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])},o=[];
    const cmp=(L,n)=>{for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const d=de(L[i][1],L[j][1]);if(d<22)o.push(`${n}: «${L[i][0]}» و«${L[j][0]}» شبه بعض (${hex(L[i][1])} / ${hex(L[j][1])}، فرق ${d.toFixed(0)})`)}};
    const N=['فاضي','صليت','جماعة','قضاء'];cmp([...h.querySelectorAll('.arch')].map((e,i)=>[N[i],bg(e)]),'الأقواس');cmp([...h.querySelectorAll('.wk i')].map((e,i)=>[['صليت','جماعة','قضاء','بعضه'][i],bg(e)]),'جدول الأسبوع');cmp([...h.querySelectorAll('.props button')].map((e,i)=>[N[i+1],bg(e)]),'نافذة «كيف صليت»');h.remove();return o};
};

/* ===== البيانات: كل الحالات اللي بتغيّر لون ===== */
/* الساعة ثابتة (الأربعاء ١:٣٠ الظهر): فيه صلوات فاتت وصلوات لسه. من غيرها النتيجة كانت بتتغيّر حسب ساعة التشغيل */
const CLOCK=`(()=>{const D=Date,o=new D('2026-12-23T13:30:00+02:00').getTime()-D.now();window.__off=0;window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+o+window.__off)}static now(){return D.now()+o+window.__off}}})()`;
const PHONE=`(()=>{let S={};window.__R={'AwbahNative.pdfOpen':()=>fetch('/t.pdf').then(r=>r.arrayBuffer()).then(b=>{const id='s'+Math.random();S[id]={b:new Uint8Array(b),o:0};return{id}}),
 'AwbahNative.pdfRead':a=>{const s=S[a.id];if(!s)return Promise.reject(Error('x'));const p=s.b.slice(s.o,s.o+a.len);s.o+=p.length;let t='';for(let i=0;i<p.length;i+=8192)t+=String.fromCharCode.apply(null,p.subarray(i,i+8192));return Promise.resolve({data:btoa(t),read:p.length})},
 'AwbahNative.widgetInfo':()=>Promise.resolve({count:1,pin:true})};window.__BOOKS_BASE='/books/'})();`+CLOCK;
const SEED=`(()=>{const w=()=>{const t=Date.now();while(Date.now()-t<3);};
 for(let i=0;i<9;i++){const k=addD(today(),-i),d=S.days[k]={d:k,v:{},note:''};FARD.forEach((f,n)=>{const v=i?[1,2,3,1,0][(n+i)%5]:[1,2,3,0,1][n];if(v)d.v[f.id]=v});allItems().filter(x=>applies(x,k)&&x.s!=='fard'&&x.k==='check').forEach((x,n)=>{if(n%2)d.v[x.id]=1})}S._sig=null;
 const f=$('#addItem');for(const l of ['اتصل بأمي','مراجعة الدرس']){f.elements.sec.value='tasks';f.elements.label.value=l;f.elements.type.value='check';f.requestSubmit();w()}setV(S.cfg.custom[0].id,1);
 const s=sf.elements;for(const [n,st,dur,pr,ns] of [['نتفلكس',0,'1','120','1'],['منتهي',-60,'1','30','0'],['قريب',-28,'1','50','1'],['دائم',0,'-1','','0']]){s.name.value=n;s.start.value=addD(today(),st);s.dur.value=dur;s.dur.dispatchEvent(new Event('change'));s.price.value=pr;s.ns.value=ns;sf.requestSubmit();w()}
 for(const [t,q] of [['محاضرة الصبر','todo'],['كتاب الأذكار','seen']]){nf.elements.title.value=t;nf.elements.st.value=q;nf.elements.note.value='سطر';nf.requestSubmit();w()}
 for(const [l,t,r] of [['دوائي','08:15','daily'],['ميعاد مهم','12:30','once']]){alf.elements.label.value=l;alf.elements.time.value=t;alf.elements.rep.value=r;alf.elements.date.value=addD(today(),9);alf.requestSubmit();w()}
 khNew();$('#khN').value='ختمة رجب';$('#khGo').click();w();khNew();KF.c=1;$('#khN').value='ختمة تانية';$('#khGo').click();
 LB.books=[{id:'b1',name:'رياض_الصالحين.pdf',size:4321,uri:'file:///b1.pdf',page:2,t:Date.now(),bm:[2]}];lbSave();
 for(const [t,x] of [['إنما الأعمال بالنيات',{hl:'y',kind:'حديث',fav:1}],['نص أخضر',{hl:'g'}],['نص أزرق',{hl:'b'}],['خاطرة عن الصبر',{note:'ملاحظتي',tag:'تزكية'}]]){const q=lqAdd({text:t,book:'رياض الصالحين',bookId:'b1',page:2,...x});if(x.hl)q.hl=x.hl;w()}
 grSet(['الصحة','الأهل']);try{RP.on=true;RP.id='istg';saveRp();renderRp()}catch(e){}
 try{GR.me=[{id:'ABCDE12345',t:'سورة البقرة',k:'count',n:100,d:0,c:0,at:Date.now(),my:3,sum:40,m:2}]}catch(e){}
 return 1})()`;
const go=h=>`(location.hash='#${h}',1)`,OPEN=`document.querySelectorAll('.view.on details').forEach(d=>d.open=true);1`;
/* [الجزء، الاسم، كود الفتح، انتظار، كود القفل] */
const day0=`(S.cur=today(),S._sig=null,renderToday(true),1)`,off0=`(window.__off=0,S.cur=today(),S._sig=null,renderToday(true),1)`;
const SC=[
 [1,'المحاسبة',go('today'),900],[1,'المحاسبة مفتوحة',OPEN,400],...['ram','eid','dhul'].map(x=>[1,'موسم '+x,`(window.__SEASON={id:'${x}',d:5,t:'رمضان كريم · اليوم ٥ من رمضان'},seasonApply(),scrollTo(0,0),1)`,200,`(window.__SEASON=null,seasonApply(),1)`]),
 [1,'الليل الهادئ',`(window.__NIGHT=1,skyUpdate(),1)`,300],[1,'الليل الهادئ: الأذكار',go('adhkar'),500],[1,'الليل الهادئ: المصحف',go('quran'),1200],[1,'الليل الهادئ: الصلاة',go('alarms'),500],[1,'الليل الهادئ: الإعدادات',go('settings'),500],[1,'الليل الهادئ: المزيد والسبحة',go('sebha'),400,`(window.__NIGHT=0,skyUpdate(),location.hash='#today',1)`],
 ...[0,1,2,3].map(i=>[1,'قوس '+i,`(()=>{const id=FARD[${i}].id;ARS[S.cur]=id;renderToday(true);scrollTo(0,0);return 1})()`,250]),
 [1,'بطاقة الآن',`(()=>{const k=today(),t=ptimes(k);renderNow(k,{v:{}},shown(),t,t.fajr);return 1})()`,250,day0],
 [1,'صلاة فات وقتها',`(window.__off=5*3600e3,S._sig=null,renderToday(true),1)`,250,`(window.__off=0,S._sig=null,renderToday(true),1)`],
 [1,'كيف صليت',`prOpen('asr')`,250,`$('#prSheet').hidden=true`],[1,'حصاد الأسبوع','(hvOpen(),1)',400],[1,'مشاركة الحصاد','(hvShare(hvOf(today())),1)',1200,`(hvShut(),location.hash='#today',1)`],[1,'سنن الجمعة','frOpen()',250,`$('#frSheet').hidden=true`],
 [1,'يوم تاني',`(location.hash='#today',S.cur=addD(today(),-1),S._sig=null,renderToday(true),scrollTo(0,0),1)`,300,day0],
 [1,'يوم جمعة',`(()=>{let k=today();while(pk(k).getDay()!==5)k=addD(k,-1);S.cur=k;ARS[k]='dhuhr';S._sig=null;renderToday(true);return 1})()`,300,day0],
 [1,'كارت حصاد الأسبوع',`(window.__off=(((5-new Date().getDay()+7)%7)*864e5+(12-new Date().getHours())*36e5),localStorage.removeItem('hvSeen'),S.cur=today(),S._sig=null,renderToday(true),1)`,300,off0],
 [1,'قيام الليل مسجّل',`(()=>{const v=day(today()).v;v.qy=50;S._sig=null;renderToday(true);OPENS=[...document.querySelectorAll('#v-today details')].filter(d=>!d.open);OPENS.forEach(d=>d.open=true);return 1})()`,300,`(delete day(today()).v.qy,S._sig=null,renderToday(true),1)`],
 [1,'ورد مشترك: كل الأنواع',`(GR0=GR.me,GR.me=[...GR.me,{id:'ABCDE12346',t:'ورد باسم كتبه غيري',k:'done',n:0,d:0,c:0,at:Date.now()},{id:'ABCDE12347',t:'صدقة الجمعة',k:'sadaqa',n:0,d:0,c:0,at:Date.now()},{id:'ABCDE12348',t:'صدقة',k:'sadaqa',own:1,n:0,d:0,c:0,at:Date.now()}],GR.amt={},GR.cur=false,renderGr(),1)`,300],[1,'ورد مشترك: العملة',`(GR.cur=true,renderGr(),1)`,250,`(GR.cur=false,GR.me=GR0,renderGr(),1)`],
 [1,'ورد مشترك باسم آخر',`(grSheet('new'),GR.ui.pick=GRP0.length,GR.ui.k='count',grSheet(),1)`,250,`(GR.ui.pick=0,GR.ui.k='',$('#grSheet').hidden=true,1)`],
 [1,'سؤال الحساب',`(acAsk({uid:'x',email:'name@example.com'}),1)`,250,`acAsk.end(null)`],[1,'سؤال الحساب التاني',`(acAsk({uid:'x',email:'name@example.com'},{e:'other@example.com'}),1)`,250,`acAsk.end(null)`],
 [1,'مشاركة آية',`shOpen(shAyah(9,10))`,900],[1,'مشاركة آية بإهداء',`$('#shDedB').click()`,300,'shClose()'],
 [1,'البداية: الاسم',`(onbWire(),ONB.nm='أمل',onbShow('name'),1)`,500],[1,'البداية: الموقع',`(ONB.steps=['name','loc','notes','widget'],onbShow('loc'),onbPick(),1)`,400],[1,'البداية: الأذونات',`(onbShow('notes'),onbNJ.stop(),$('#onbN').hidden=$('#onbB').hidden=false,$('#onbB').classList.remove('ok'),$('#onbN').classList.remove('ok'),1)`,400],[1,'البداية: الودجت',`onbShow('widget')`,400,`(ONB.on=false,$('#onb').hidden=true,document.body.classList.remove('onb1','onbsp'),1)`],
 [1,'ورد مشترك جديد',`grSheet('new')`,250],[1,'ورد مشترك بالرمز',`grSheet('join')`,250,`$('#grSheet').hidden=true`],[1,'كل الأقسام',`$('#bnMore').click()`,250,`$('#moreSheet').hidden=true`],
 [1,'تنبيه علوي',`(renderAlert(),1)`,200],[1,'رسالة','toast("تم الحفظ",60000)',250,`(()=>{const t=$('#toast');if(t)t.remove();return 1})()`],
 [1,'تشجيع',`(()=>{const c=$('#cheer');$('#chT').textContent='أحسنت';$('#chQ').textContent='نص';$('#chS').textContent='مصدر';c.hidden=false;return 1})()`,250,`$('#cheer').hidden=true`],
 [1,'البطارية','batOpen()',300,`$('#batOv').hidden=true`],[1,'سؤال الموقع',`(geoOpen(),1)`,250,`$('#geoOv').hidden=true`],[1,'الموقع: اختيار المدينة',`(geoOpen(),geoPick('جارٍ التحديد'),1)`,250,`$('#geoOv').hidden=true`],
 [1,'آية اليوم','dyShow(2)',900,`$('#dyOk').click()`],[1,'حديث اليوم','dyShow(1)',900,`$('#dyOk').click()`],[1,'الجديد','wnShow()',250,`$('#wnOv').hidden=true`],
 [1,'مناسبة في المقدمة',`fire({id:'rm_oc_h9_21',label:'بداية العشر الأواخر من رمضان',body:'حسب تقويم أم القرى · قد يختلف الموعد وفق إعلان بلدك',go:'occasions'})`,250,`$('#alOk').click()`],
 [1,'تحديث',`(()=>{$('#upTx').textContent='نسخة جديدة';$('#upSub').textContent='١٨٤';$('#upOv').hidden=false;return 1})()`,250,`$('#upOv').hidden=true`],[1,'منبه',`showAlert('دوائي','٨:١٥ ص','x')`,250,`$('#alOk').click()`],
 [1,'مشاركة ذكر',`shOpen({kind:'dhikr',body:'سبحان الله وبحمده',ref:'حصن المسلم',title:'أذكار الصباح'})`,1200],[1,'مشاركة نص',`document.querySelector('[data-shk="txt"]').click()`,400,'shClose()'],
 [2,'المصحف',go('quran'),1800],[2,'أدوات المصحف',`$('#qPage').click()`,500],[2,'آية مختارة',`(()=>{const g=9;Q.hi=g;qMarkAya();qSheet(g);return 1})()`,900,`$('#qShX').click()`],[2,'الفهرس',`($('#qToolBox').hidden=false,1)`,300],
 [2,'بحث المصحف',`(()=>{$('#qsq').value='الرحمن';$('#qsf').requestSubmit();return 1})()`,700,`$('#qToolBox').hidden=true`],[2,'التفسير',`($('#qTafBox').hidden=false,1)`,400,`$('#qTafBox').hidden=true`],[2,'ختماتي',`(()=>{khRender&&khRender();$('#qKhBox').hidden=false;return 1})()`,300,`$('#qKhBox').hidden=true`],
 [2,'علامة المصحف',`(Q.mark=50,qMeta(Q.page),$('#qToolBox').hidden=false,1)`,250,`$('#qToolBox').hidden=true`],[2,'تمرير تلقائي','mAuto(1)',250,'mAuto(0)'],
 [2,'ختمات خلصت',`(()=>{KL0=JSON.stringify(KH);const[a,b]=KH.list;a.done=today();b.p=khB(b);b.nx=khG1(b);KH.a=b.id;khRow();khRender();$('#qKhBox').hidden=false;return 1})()`,300,`$('#qKhBox').hidden=true`],[2,'ختمة في موضع تاني',`(qTools(true),khRow(),1)`,250,`(Object.assign(KH,JSON.parse(KL0)),khRow(),1)`],
 [2,'أيام الختمة',`(khNew(),$('#khDaysB').click(),1)`,300,'khClose()'],[2,'إنشاء ختمة','khNew()',300,'khClose()'],[2,'قيام الليل','qyOpen()',300,`$('#qySheet').hidden=true`],[2,'قف هنا القيام',`(()=>{document.querySelectorAll('.ml span').forEach((s,i)=>{if(i>20&&i<30)s.classList.add('mqstop');if(i>30&&i<40)s.classList.add('mqkh')});return 1})()`,250],
 [2,'ورد اليوم',`(()=>{const k=KH.list[0];wfShow(k);return 1})()`,300,`$('#wfOv').hidden=true`],
 [2,'سورة الكهف',`(location.hash='#today',kahfSheet(),1)`,1200,`$('#kfSheet').hidden=true`],
 [2,'الحفظ',go('hifz'),900],[2,'خطة الحفظ',`(()=>{$('#hfS').value='67';$('#hfA').value=1;$('#hfB').value=30;$('#hfPer').value='3';$('#hfForm').requestSubmit();return 1})()`,500],
 [2,'اختبار الحفظ',`(()=>{const c=$('#hfQuiz');c.insertAdjacentHTML('beforeend','<div class="hfopts"><button class="hfopt ok">صح</button><button class="hfopt bad">غلط</button><button class="hfopt off">باقي</button></div><p class="hfres">أحسنت</p><div class="hfbar"><i style="width:40%"></i></div>');return 1})()`,200],
 [2,'خطة الحفظ: تغيير',`$('#hfEdit').click()`,250,`document.querySelector('[data-hfno]').click()`],[2,'مراجعة الحفظ',`(HF.wrong={'5245':1},hfDrawRev(),1)`,200,`(HF.wrong={},hfDrawRev(),1)`],
 [2,'اختبار الحفظ: إجابة',`(()=>{HQ.t='next';HQ.q=null;hfStart();return new Promise(r=>setTimeout(r,250)).then(()=>{const b=document.querySelector('[data-hfa]');if(b)b.click();return !!b})})()`,300],
 [2,'حفظ اليوم: أول مرة',`(HFK=JSON.stringify(HF),HF.plan=null,HF.seg=[],location.hash='#hifz',renderHifz(),scrollTo(0,0),1)`,300],[2,'حفظ اليوم: مراجعة وجديد',`(HF.plan={s:67,a:1,b:30,per:3,done:3,start:today()},HF.last='',HF.seg=[{s:67,a:1,b:3,n:0,nx:today()},{s:78,a:1,b:5,n:1,nx:today()}],renderHifz(),1)`,200],
 [2,'التسميع: مخفية',`(tsmStart({s:67,a:1,b:3},'rev'),document.querySelector('[data-tsm=show]').click(),document.querySelector('[data-tsm=ok]').click(),document.querySelector('[data-tsm=hint]').click(),1)`,250],[2,'التسميع: ظاهرة',`(document.querySelector('[data-tsm=show]').click(),1)`,250],[2,'التسميع: فيه خطأ',`(document.querySelector('[data-tsm=bad]').click(),document.querySelector('[data-tsm=show]').click(),document.querySelector('[data-tsm=ok]').click(),1)`,300],
 [2,'التسميع: أحسنت',`(document.querySelector('[data-tsm=again]').click(),document.querySelector('[data-tsm=show]').click(),document.querySelector('[data-tsm=ok]').click(),1)`,250,`(TSM=null,HF=JSON.parse(HFK),hfSave(),renderHifz(),1)`],
 [2,'التكرار الدائري: مقطع جديد',`(location.hash='#hifz',Object.assign(LS.c,{s:67,a:1,b:4,d:today(),i:0,rep:1}),renderHifz(),$('#hfCyc').scrollIntoView(),1)`,300],[2,'التكرار الدائري: متابعة',`(LS.c.i=2,rkDraw(),1)`,200],[2,'التكرار الدائري: قارئ آخر',`(Object.assign(LS.c,{i:0,r:'refaat_r1',s:2}),rkDraw(),1)`,200,`(Object.assign(LS.c,{r:'husary_r6',s:67,a:1,b:4,i:0}),rkDraw(),1)`],
 [2,'التكرار الدائري: أثناء الحفظ',`(()=>{const c=LS.c,cy=rkSteps(c);LP.it={m:'h',i:-1,s:67,r:c.r,t:'الحفظ · الملك ﴿١–٤﴾',sub:'محمود خليل الحصري'};LP.hz={r:c.r,s:67,a:1,b:4,ra:3,rl:3,rr:1,T:{},cur:2,rep:2,cy,i:4,id:1,done:0};lsEl();lsBar();return 1})()`,500],
 [2,'التكرار الدائري: اكتمل',`(Object.assign(LP.hz,{done:1,i:0}),rkDraw(),1)`,250,`(LP.it.m='q',LP.hz=null,LS.c.i=0,lsBar(),LP.it=null,lsBar(),1)`],
 [2,'استماع: ورد ومؤقت ومحفوظ',`(location.hash='#listen',LS.m='q',LS.wird={r:'husary_r1',s:18,t:65},LP.pl={a:67,b:77},LP.saved.add(lsItems('q')[0].url),renderListen(),1)`,400,`(LS.wird=null,LP.pl=null,LP.saved.clear(),renderListen(),1)`],
 [2,'الحفظ بقارئ آخر',`(LS.m='h',LS.h.r='refaat_r1',LS.h.s=2,renderListen(),1)`,400,`(LS.m='q',LS.h.r='husary_r1',LS.h.s=1,renderListen(),1)`],[2,'الاستماع',go('listen'),700],[2,'المشغّل',`(()=>{document.body.classList.add('lson');$('#lsBar').hidden=false;$('#lsT').textContent='سورة الكهف';$('#lsS').textContent='المنشاوي';return 1})()`,250],[2,'مؤقت الإيقاف','nlOpen()',300,`($('#nlOv').hidden=true,$('#lsBar').hidden=true,document.body.classList.remove('lson'),1)`],
 [2,'مشغّل صغير',`(()=>{const m=$('#lsMini');m.innerHTML='<b>▶</b> الكهف';m.hidden=false;$('#stopSay').hidden=false;return 1})()`,200,`($('#lsMini').hidden=true,$('#stopSay').hidden=true,1)`],
 [3,'كتبي',go('library'),900],[3,'تعديل اسم الكتاب',`lbRename('b1')`,250,'renderLibrary()'],
 [3,'مفكرتي',`(LBM='notes',renderLibMode(),1)`,400],[3,'اقتباساتي',`(()=>{const b=[...document.querySelectorAll('#ntMode button')].find(x=>/اقتباسات/.test(x.textContent));b&&b.click();return 1})()`,400],[3,'المفضلة',`document.querySelector('[data-lqf="fav"]')&&document.querySelector('[data-lqf="fav"]').click()`,250],
 [3,'اقتباسات حسب الكتاب',`document.querySelector('[data-lqf="book"]').click()`,250],[3,'التظليلات',`document.querySelector('[data-lqf="hl"]').click()`,250,`document.querySelector('[data-lqf="all"]').click()`],
 [3,'مفكرتي: دروسي',`(()=>{const b=[...document.querySelectorAll('#ntMode button')].find(x=>!/اقتباسات/.test(x.textContent));b.click();NK=['خطبة','محاضرة طويلة الاسم'];S.notes=[...S.notes,{id:'nz',title:'سلسلة',kind:'درس',st:'todo',tot:30,dn:4,by:'الشيخ',note:'',link:'https://example.com',t:new Date().toISOString()}];renderNotes();return 1})()`,300],[3,'مفكرتي: نوع جديد',`(()=>{$('#noteForm').open=true;document.querySelector('[data-edn]').click();nf.elements.kind.value='أخرى';renderKinds('أخرى');return 1})()`,300,`(nfReset(),$('#noteForm').open=false,NK=[],S.notes=S.notes.filter(n=>n.id!=='nz'),renderNotes(),[...document.querySelectorAll('#ntMode button')].find(x=>/اقتباسات/.test(x.textContent)).click(),1)`],
 [3,'اقتباس جديد',`$('#lqNew').click()`,300,`$('#qsv').hidden=true`],[3,'اقتباس صورة',`(lbQuoteOpen({img:'img/logo.png',book:'كتاب مصوّر',page:12}),1)`,300],[3,'نص من صورة',`(ocrShow(true,'نص قرأه الهاتف من الصورة'),$('#qsvOcrS').textContent='راجع النص على الصورة قبل الحفظ.',1)`,250,`lbQuoteClose()`],[3,'مشاركة اقتباس','lqShareOpen(LQ.list[0])',900,`$('#lqShOv').hidden=true`],
 [3,'مكتبة أوبة',`(LBM='awbah',renderLibMode(),1)`,1500],[3,'مكتبة أوبة: كتاب محفوظ',`(()=>{const b=BKC.cat.books.find(x=>!x.builtin);BKC.have=BKC.have||new Set();BKC.have.add(b.id);renderAwbah();return 1})()`,300,`(BKC.have.delete(BKC.cat.books.find(x=>!x.builtin).id),renderAwbah(),1)`],
 [3,'كتاب PDF',`(LBM='books',renderLibMode(),lbOpen('b1'),1)`,3000],[3,'أدوات PDF مفعّلة',`(document.querySelectorAll('#libTools .ltb').forEach((b,i)=>{b.hidden=false;if(!b.textContent.trim())b.textContent='أداة';b.classList.toggle('on',i%2===0)}),$('#libBmB').classList.add('on','bmk'),1)`,200],
 [3,'تفاصيل كتاب',`$('#libName').click()`,300,`$('#lbInfo').hidden=true`],[3,'بار التحديد',`($('#libSelB').hidden=false,1)`,200,`$('#libSelB').hidden=true`],[3,'تنقّل سريع',`(()=>{$('#libProg').click();$('#libSkim').hidden=false;lbSkimBm();$('#skimTicks').innerHTML='<i class="tick ch" style="left:20%"></i><i class="tick us" style="left:50%"></i><i class="tick bm" style="left:70%"></i>';return 1})()`,300,`$('#libSkim').hidden=true`],
 [3,'حجم القارئ',`$('#libFszB').click()`,300,`$('#libFszOv').hidden=true`],[3,'بحث الكتاب',`(()=>{$('#libSearch').hidden=false;$('#libSq').value='ال';$('#libSqGo').click();return 1})()`,900,`$('#libSearch').hidden=true`],
 [3,'اقتباسات الكتاب','lbQkOpen()',400,`$('#libQk').hidden=true`],[3,'نافذة التظليل',`(()=>{$('#hlPv').textContent='نص';$('#hlDel').hidden=false;document.querySelectorAll('#hlCols button').forEach((b,i)=>b.classList.toggle('on',!i));$('#hlOv').hidden=false;return 1})()`,250,`$('#hlOv').hidden=true`],
 [3,'وضع ليلي للقارئ',`$('#libNightB').click()`,400,`($('#libNightB').click(),lbClose(),1)`],
 [3,'كتاب أوبة',`(()=>{const b=BKBK;return 1})()`,10],
 [4,'الأذكار',go('adhkar'),700],[4,'الأذكار بطاقات',`(UI.zv='cards',saveUI(),A._sc=null,renderAdhkar(),1)`,500,`(UI.zv='list',saveUI(),A._sc=null,renderAdhkar(),1)`],[4,'ذكر مكتمل',`(()=>{const z=document.querySelector('#aList .zk .zc');for(let i=0;i<3&&z;i++)z.click();document.querySelectorAll('#aList .zk').forEach((x,i)=>{if(i===1)x.classList.add('done')});return 1})()`,300],
 [4,'الأذكار: حجم الخط وذكر مضاف',`(A.fs=1,CU.adhkar.push({id:'zz',cat:A.cat,t:'ذكر أضفته أنا',n:3,s:''}),A.left=null,PAP={cat:A.cat,i:2},renderAdhkar(),1)`,300,`(A.fs=0,CU.adhkar=CU.adhkar.filter(x=>x.id!=='zz'),A.left=null,PAP={cat:'',i:-1},renderAdhkar(),1)`],[4,'استمع وردّد',`(LR.on=true,renderAdhkar(),1)`,300,`(LR.on=false,renderAdhkar(),1)`],
 [4,'السبحة بذكر مضاف',`(location.hash='#sebha',CU.tasbih.push({id:'zt',t:'ذكر طويل أضفته أنا بنفسي',cu:1}),renderSebha(),1)`,500,`(CU.tasbih=CU.tasbih.filter(x=>x.id!=='zt'),renderSebha(),1)`],
 [4,'السبحة',go('sebha'),500],[4,'السبحة مفتوحة',OPEN,250],[4,'سبحة كاملة',`(SB.sel='istg',renderSebha(),$('#sbGo').click(),sbInc(),1)`,400],[4,'سبحة تمّت',`(SB.sel='subhan',SB.target=3,sbStart(),sbInc(),sbInc(),sbInc(),1)`,400],[4,'سبحة داكنة',`$('#sbDark').click()`,300,'sbClose()'],
 [4,'الصلاة',go('alarms'),700],[4,'الصلاة مفتوحة',OPEN,500],
 [4,'التذكيرات الأسبوعية والشهرية',`(ssOpen('weekly'),1)`,250,`ssClose()`],
 [4,'اختيار المناسبات',`(ssOpen('occasions'),SS.v.on=1,ssPaint(),1)`,250,`ssClose()`],
 [4,'التذكيرات',go('tadhkirat'),500],[4,'التذكيرات مفتوحة',OPEN,250],[4,'وضع المواصلات: الأذكار',`(MV.trip=Date.now(),location.hash='#adhkar',mvSync(),$('#mvLb').textContent='السيارة تنعطف يمينًا →',$('#mvLb').classList.add('on'),1)`,700],[4,'وضع المواصلات: المصحف',`(location.hash='#quran',1)`,900,`(MV.trip=0,$('#mvLb').classList.remove('on'),mvSync(),1)`],[4,'سؤال وضع المواصلات',`(location.hash='#adhkar',MV.ls=1,$('#mvAskT').textContent='🚗 يبدو أنك في الطريق. هل تريد تفعيل وضع المواصلات؟',$('#mvAsk').hidden=false,1)`,300,`$('#mvAsk').hidden=true`],[4,'إعداد وضع المواصلات',`(ssOpen('mv'),SS.v=1,ssPaint(),1)`,300,`ssClose()`],[4,'القبلة',go('qibla'),500],[4,'القبلة كاملة','qbOpen()',400],[4,'القبلة صحيحة',`$('#qbOv').classList.add('ok')`,200,`($('#qbOv').classList.remove('ok'),qbClose(),1)`],
 [4,'دقة الهاتف وتعديل اسم المنطقة',`(()=>{window.__geoBefore={pr:PR,area:geoArea};PR={...PR,gps:1,gpsAt:Date.now()};geoCand={at:PR.gpsAt,L:['قرية قريبة','قرية أخرى باسم طويل قريبة']};geoArea={lat:PR.lat,lng:PR.lng,a:PR.lat,b:PR.lng,stamp:PR.gpsAt,meters:16,fine:true,name:'القرية، مركز بني مزار، محافظة المنيا',alias:'صندفا'};renderPrayer();document.querySelectorAll('#qbSet details').forEach(d=>d.open=true);return !!document.querySelector('#geoAlias')})()`,350,`(PR=window.__geoBefore.pr,geoArea=window.__geoBefore.area,renderPrayer(),1)`],
 [4,'القبلة بإحداثيات',`(P0={...PR},PR.gps=0,PR.city='قرية ليست في القائمة',location.hash='#qibla',renderPrayer(),1)`,400,`(Object.assign(PR,P0),renderPrayer(),1)`],
 [4,'ركن المرأة',go('nisa'),700],[4,'ركن المرأة: تسجيل يوم سابق',`(()=>{document.querySelector('[data-nsb="track"]')?.click();document.querySelectorAll('#udTrack details').forEach(d=>d.open=true);return 1})()`,300],[4,'ركن المرأة: أيام جارية',`(UL0=JSON.stringify(UD),UD.log=[{s:addD(today(),-40),e:addD(today(),-34)},{s:addD(today(),-3)}],UD.qa={'1447':6},UD.gh=1,renderUdTrack(),document.querySelectorAll('#udTrack details').forEach(d=>d.open=true),1)`,300,`(UD=JSON.parse(UL0),renderUdTrack(),1)`],
 [4,'رمضان',go('ramadan'),700],[4,'رمضان مفتوح',OPEN,250],[4,'رمضان: يوم من أيامه',`(window.__off=Math.round((new Date(2027,1,12)-Date.now())/864e5)*864e5,RM.custom=[{id:'rz',d:5,t:'سنة أضفتها أنا'}],renderRamadan(),!!(ramWin()&&ramWin().on))`,400,`(window.__off=0,RM.custom=[],typeof dayFlip==='function'&&dayFlip(),renderRamadan(),1)`],[4,'الامتنان',go('shukr'),400],[4,'الاشتراكات',go('subs'),500],[4,'الاشتراكات مفتوحة',OPEN,250],[4,'كلمات المرور مفتوحة',`(async()=>{const salt=crypto.getRandomValues(new Uint8Array(16)),key=await derive('123456',salt);V0=V.cfg;V.cfg={salt:b64(salt),check:await enc(key,'daftari-ok')};V.key=key;SB0=S.subs;S.subs=S.subs.map((x,i)=>i<2?{...x,user:'name@example.com',pw:{iv:'x',ct:'y'}}:x);V.shown={[S.subs[0].id]:'Pass-1234567890'};renderVault();renderSubs();return 1})()`,300],[4,'كلمات المرور مقفلة',`(V.key=null,V.shown={},renderVault(),renderSubs(),document.querySelectorAll('#vault details').forEach(d=>d.open=true),1)`,250,`(V.cfg=V0,S.subs=SB0,renderVault(),renderSubs(),1)`],[4,'تكلفة الاشتراكات',`(renderSubCost(),$('#scSheet').hidden=false,1)`,250,`$('#scSheet').hidden=true`],
 [4,'الإعدادات',go('settings'),600],...['prayer','azkar','notif','look','gen'].map(g=>[4,'إعدادات '+g,`(()=>{const s=document.querySelector('#v-settings .stgp[data-sg="${g}"]');sgOpen(s);s.querySelectorAll('details').forEach(d=>d.open=true);return 1})()`,350,'sgBack()']),
 [4,'حساب متصل',`(SY0=SY.user,localStorage.setItem('ownL',JSON.stringify([{k:'zz',at:Date.now()}])),SY.user={uid:'x',email:'name@example.com'},renderSync(),document.querySelectorAll('#syncCard details').forEach(d=>d.open=true),1)`,300],[4,'سجلات قديمة على الهاتف',`(SY.user=SY0,renderSync(),1)`,200],[4,'حذف حساب لم يكتمل',`(SY.user={uid:'x',email:'name@example.com'},localStorage.setItem('syncUid','x'),localStorage.setItem('delAcc','x|0'),renderSync(),1)`,200,`(localStorage.removeItem('delAcc'),localStorage.removeItem('syncUid'),localStorage.removeItem('ownL'),SY.user=SY0,renderSync(),1)`],
 [4,'الودجت على هاتف شاومي',`(sgOpen(document.querySelector('#v-settings .stgp[data-sg="wg"]')||$('#wgHelp').closest('.stgp')),WG0=WG.r,WG.r={pin:true,count:0,mk:'xiaomi'},WG.m='mute',wgPaint(),$('#wgHelp').open=true,1)`,300,`(WG.r=WG0,WG.m='',wgPaint(),sgBack(),1)`],
 [4,'مؤذن محفوظ ومن الهاتف',`(PC0=PR.custom,PR.custom=[{id:'custom/c1',name:'مؤذن الحي'}],ADLD[adlKey(ADL[0])]=1,ssOpen('voice'),1)`,300,`(ssClose(),PR.custom=PC0,delete ADLD[adlKey(ADL[0])],1)`],[4,'صوت الأذكار من الهاتف',`(ssOpen('azsnd'),SS.v='custom',ssPaint(),1)`,300,'ssClose()'],
 ...['look','theme','fx','tabs','bar','name','wgm','voice','sl'].map(d=>[4,'اختيار '+d,`(()=>{if(!SRD['${d}'])return 0;ssOpen('${d}');return 1})()`,250,'ssClose()']),
 [4,'المصادر والحقوق',`($('#rightsCard').open=true,1)`,250],[4,'قائمة المهام',go('tasks'),500],[4,'قائمة المهام ممتلئة',`(TK.hb=[{id:'h1',n:'قراءة صفحة',done:{[today()]:1}}],TK.days[today()]={...tkDay(today()),t:[{i:'a',x:'مهمة أولى',d:0},{i:'b',x:'مهمة تمّت',d:1},{i:'c',x:'مهمة تُعدَّل',d:0}]},TK.ed={k:'t',i:'c'},renderTasks(),document.querySelectorAll('#tkRoot details').forEach(d=>d.open=true),1)`,300]];
module.exports={COMBOS,GREENISH,PAGE,SC,SEED,PHONE,books,extras};   /* tools/reach.js بيلف على نفس الشاشات */
if(require.main!==module)return;
if(process.argv[2]==='report')setTimeout(()=>{report([1,2,3,4].filter(i=>fs.existsSync(`${OUT}/${i}.json`)).map(i=>JSON.parse(fs.readFileSync(`${OUT}/${i}.json`))));process.exit(R.n?1:0)},0);
else if(!PART){const t=Date.now();fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
  Promise.all([1,2,3,4].map(i=>new Promise(r=>{let o='';const c=spawn(process.execPath,[__filename,String(i)],{env:{...process.env,LOOKS_OUT:OUT,TMAX:process.env.TMAX||'150'}});c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',x=>r([i,x,o]))}))).then(L=>{
    let bad=0;L.forEach(([i,x,o])=>{if(x>1||!fs.existsSync(`${OUT}/${i}.json`)){bad++;console.log(`✗ الجزء ${i} وقع:\n${o.slice(-1500)}`)}else o.split('\n').filter(l=>/^[!·]/.test(l)).forEach(l=>{if(l[0]==='!')bad++;console.log(l)})});   /* «!» = شاشة ما فتحتش أو خطأ في الكود: فشل، مش تنبيه */
    const all=[1,2,3,4].filter(i=>fs.existsSync(`${OUT}/${i}.json`)).map(i=>JSON.parse(fs.readFileSync(`${OUT}/${i}.json`)));report(all);console.log(`(${Math.round((Date.now()-t)/1000)} ث، النتايج الكاملة في ${OUT})`);process.exit(bad||R.n?1:0)})}
else run();
const R={n:0};
function report(all){const T={},G={},S=new Set(),X={},SK=[];let sc=0;for(const a of all){sc+=a.scenes;a.states.forEach(s=>S.add(s));(a.sky||[]).forEach(s=>SK.push(s));for(const x of a.T){if(x.ex){X[x.ex]=(X[x.ex]||0)+1;continue}const k=x.k+'|'+x.kind;(T[k]=T[k]||[]).push(x)}for(const x of a.G){if(x.ex){X[x.ex]=(X[x.ex]||0)+1;continue}const k=x.c+'|'+x.p;(G[k]=G[k]||[]).push(x)}}
  const tk=Object.entries(T).sort((a,b)=>Math.min(...a[1].map(x=>x.r))-Math.min(...b[1].map(x=>x.r))),uq=a=>[...new Set(a)];
  console.log(`== ${sc} شاشة ونافذة × ${COMBOS.length} شكل`);
  console.log(`\nالتباين: ${tk.length} عنصر أقل من المطلوب`);for(const[k,L]of tk){const m=L.reduce((a,b)=>a.r<b.r?a:b);R.n++;console.log(`✗ ${m.r} ${k} «${m.t}» ${m.f} على ${m.b}${m.op<1?' شفافية '+m.op:''} ${m.px||''}px — ${uq(L.map(x=>x.n)).length}: ${uq(L.map(x=>x.n)).slice(0,6).join('، ')} — ${uq(L.map(x=>x.s)).slice(0,3).join('، ')}`)}
  console.log(`\nأخضر في مظهر مش أخضر: ${Object.keys(G).length} لون`);for(const[k,L]of Object.entries(G).sort((a,b)=>b[1].length-a[1].length)){R.n++;console.log(`✗ ${k} — ${uq(L.map(x=>x.n)).length}: ${uq(L.map(x=>x.n)).slice(0,5).join('، ')} — ${uq(L.map(x=>x.k)).slice(0,5).join('  ;  ')} — ${uq(L.map(x=>x.s)).slice(0,3).join('، ')}`)}
  console.log(`\nالحالات: ${S.size}`);S.forEach(s=>{R.n++;console.log('✗ '+s)});
  if(SK.length){console.log('\nمظهر السماء (أضعف وقت لكل كلمة، والحد ٤٫٥):');SK.forEach(s=>{if(s.bad)R.n++;console.log((s.bad?'✗ ':'✓ ')+s.t)})}
  if(Object.keys(X).length)console.log('\nمقصود ومش محسوب: '+Object.entries(X).map(([k,n])=>k+' ('+n+')').join(' · '))}
/* قارئ «مكتبة أوبة» بكتاب حقيقي: نص، فقرة مختارة، نتيجة بحث، تظليل، فهرس، بحث */
async function books(p,step){await step('كتاب أوبة: فتح',`(LBM='awbah',renderLibMode(),1)`,900);
    await p.ev(`(async()=>{const m=BKC.cat.books.find(x=>!x.builtin&&/adab|nawawi|riyad/.test(x.id+x.file))||BKC.cat.books.find(x=>x.builtin)||BKC.cat.books[0];if(!m.builtin){const r=await fetch(BKBASE+m.file);const t=await r.text();await lbIdb('readwrite',s=>s.put(t,m.id),'b')}await bkOpenBook(m.id);return m.id})()`).catch(e=>console.log('! كتاب: '+e.message.split('\n')[0]));await H.sleep(600);
    await step('كتاب أوبة: نص',`(()=>{const p=$('#bkView').children;p[1]&&p[1].classList.add('bkpick');p[2]&&p[2].classList.add('bkhit');if(p[3])p[3].dataset.hl='y';if(p[4])p[4].dataset.hl='g';if(p[5])p[5].classList.add('bkbm');BKC.pick=0;BKC.pickY=$('#bkView').scrollTop;bkSelBar()/* زي ضغطة المستخدم: هي اللي بتظبط مكان البار */;return 1})()`,300,`bkSelHide()`);
    await step('كتاب أوبة: فهرس',`(()=>{bkBmSave({[BKC.book.id]:[{c:0,i:0,at:1}]},BKC.book.id);BKC.tocOn=true;$('#bkToc').hidden=false;bkToc();return 1})()`,300,`(BKC.tocOn=false,$('#bkToc').hidden=true,1)`);
    await step('كتاب أوبة: بحث',`(()=>{$('#bkSearchOv').hidden=false;bkSearchRun('الله');return 1})()`,400,`($('#bkSearchOv').hidden=true,bkClose(),1)`);
    await step('كتاب أوبة: بحث عام',`(bkGSearch('مسلم'),1)`,1200,'bkGClear()')}
function extras(){const o={'/t.pdf':fs.readFileSync(path.join(__dirname,'upgrade/sample.pdf'))},d=path.join(__dirname,'../docs/books');for(const f of fs.readdirSync(d))o['/books/'+f]=fs.readFileSync(path.join(d,f));return o}
async function run(){fs.mkdirSync(OUT,{recursive:true});
  const root=process.env.WWW||H.NEW,html=WVH(fs.readFileSync(path.join(root,'index.html'),'utf8')),cut=html.lastIndexOf('<script>'),end=html.lastIndexOf('}\n</script>');
  const srv=await H.serve(root,0,{...(WV<999?{'/index.html':html.slice(0,end)+'\nwindow.__ev=s=>eval(s);\n'+html.slice(end)}:{}),'/first.html':html.slice(0,cut)+html.slice(html.indexOf('</script>',cut)+9),...extras()}),b=await H.chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:{});
  const{p,errs}=await H.open(b,srv.url,{init:PHONE,ls:{...H.base,ui:{addr:'f',nm:'أمل',dy:0,dyw:'off',theme:'awbah',nisa1:1,brand1:1,font3:1},dySeen:'2099-01-01',geoLater:'9999999999999'}});
  await H.sleep(1200);await p.ev(SEED).catch(e=>console.log('! بيانات: '+e.message.split('\n')[0]));await p.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'});await p.evaluate(PAGE,{EXT:RAW?[]:EXT,EXG:RAW?[]:EXG});
  const T=[],G=[],ST=new Set();let n=0;const CB=COMBOS.filter(c=>!ONLY||c.look===ONLY&&ONLY!=='awbah'||c.k===ONLY);
  /* المظهر بيتكتب في المحفوظ كمان: أي حفظ في التطبيق بيرجّع UI من المخزن، فكان بيتقاس مظهر تاني من غير ما نحس */
  const set=(c,after)=>p.ev(`(()=>{UI.look='${c.look}';UI.theme='${c.theme}';UI.mode='${c.m}';try{localStorage.setItem('ui',JSON.stringify(UI));const w=(S.db.L||S.db)._raw();if(w['config/ui'])w['config/ui']={...w['config/ui'],look:UI.look,theme:UI.theme,mode:UI.mode}}catch(e){}applyUI();${c.look==='sky'?`document.documentElement.dataset.sky='${c.sky||(c.m==='dark'?'night':'day')}';`:''}return ${after||1}})()`);
  /* في «الليل الهادئ» الشاشة ليلية مهما كان الاختيار: مرة واحدة للمظهر تكفي */
  const measure=async name=>{const ngt=await p.ev('SSN.n');for(const c of CB){if(ngt&&c.m!=='dark')continue;let r;for(let k=0;k<4;k++){r=await set(c,`{...__audit({green:${!GREENISH.has(c.k)}}),at:UI.look+UI.theme+UI.mode+(document.documentElement.dataset.look||'awbah')+document.documentElement.dataset.mode}`);if(r.at===c.look+c.theme+c.m+c.look+c.m)break;if(k===3)console.log(`! ${name}: المظهر مش ثابت على ${c.n} (${r.at})`)}const nm=c.n+(c.m==='dark'?' غامق':' فاتح');r.T.forEach(x=>T.push({...x,n:nm,s:name}));r.GR.forEach(x=>G.push({...x,n:nm,s:name}));
      if(SHOTS&&(c.look==='rose'||process.env.ALLSHOTS)){await set(c);await p.screenshot({path:`${SHOTS}/${String(PART)+String(n).padStart(2,'0')}-${name.replace(/ /g,'_')}-${c.k}-${c.m}.png`});if(await p.ev(`UI.look+UI.theme`)!==c.look+c.theme)console.log(`! ${name}: الصورة مش بمظهر ${c.n}`)}}};
  const step=async(name,code,w,cl)=>{try{await p.ev(`(()=>{try{${/^\(|^[a-zA-Z$]/.test(code)?'return '+code.replace(/;1$/,''):code}}catch(e){return 'ERR '+e.message}})()`).then(v=>{if(v===false||v===0||typeof v==='string'&&v.startsWith('ERR'))console.log(`! ${name}: ${v}`)});await H.sleep(w||300);await measure(name);n++;
      if(cl)await p.ev(`(()=>{try{${cl}}catch(e){}return 1})()`)}catch(e){console.log(`! ${name}: ${String(e.message).split('\n')[0]}`)}};
  for(const[g,name,code,w,cl]of SC){if(g!==PART)continue;if(name==='كتاب أوبة'){await books(p,step);continue}await step(name,code,w,cl)}
  if(PART===1)for(const c of CB){await set(c);await p.ev(`(location.hash='#today',1)`);(await p.evaluate(()=>__states())).forEach(s=>ST.add(`${c.n}${c.m==='dark'?' غامق':' فاتح'} — ${s}`))}
  const sky=PART===1&&(!ONLY||ONLY==='sky')?await skyCheck(p):[];if(PART===3)(await firstPaint(p)).forEach(s=>ST.add(s));if(PART===4&&!ONLY)(await widgetSync(p)).forEach(s=>ST.add(s));
  if(errs.length)console.log('! أخطاء: '+[...new Set(errs)].slice(0,4).join(' | ').slice(0,600));
  fs.writeFileSync(`${OUT}/${PART}.json`,JSON.stringify({scenes:n,T,G,states:[...ST],sky}));await b.close();srv.close();
  if(!module.parent&&process.env.SOLO){report([{scenes:n,T,G,states:[...ST],sky}])}process.exit(0);
  /* أول رسم: نفس الصفحة من غير كود التطبيق (زي ما هي قبل ما السكربت الكبير يشتغل) لازم تطلع بنفس ألوان applyUI، بعد فتحة عادية، وفي أول فتحة بعد التحديث (من غير uiP) */
  async function firstPaint(p){const q=await p.context().newPage(),Z=[];await q.addInitScript(CLOCK);const look=`(()=>{const g=(e,s)=>getComputedStyle(e,s),t=document.createElement('i');t.style.color='var(--teal2)';document.body.append(t);const r=[g(document.querySelector('.top')).background.slice(0,160),g(document.body).backgroundColor,g(t).color];t.remove();return r})()`;
    const L=[...CB,...(ONLY?[]:[{n:'sky حسب الوقت',look:'sky',theme:'awbah',m:'time'},{n:'أزرق حسب الوقت',look:'awbah',theme:'blue',m:'time'},{n:'وردي حسب الهاتف',look:'rose',theme:'awbah',m:'auto'}])];
    await p.ev(`(location.hash='#today',1)`);await H.sleep(200);
    for(const c of L){await p.ev(`(()=>{UI.look='${c.look}';UI.theme='${c.theme}';UI.mode='${c.m}';localStorage.setItem('ui',JSON.stringify(UI));applyUI();return 1})()`);const A=await p.evaluate(look),nm=c.n+(c.m==='dark'?' غامق':c.m==='light'?' فاتح':'');
      for(const old of [0,1]){if(old&&!(['rose','paper'].includes(c.look)&&c.m!=='time'))continue;if(old)await p.evaluate(()=>{window.__k=localStorage.uiP;delete localStorage.uiP});
        await q.goto(srv.url.replace('index.html','first.html'));const B=await q.evaluate(look);if(JSON.stringify(A)!==JSON.stringify(B))Z.push(`${nm} — أول رسم${old?' (أول فتحة بعد التحديث)':''}: ${B} بدل ${A}`)}}
    await q.close();return Z}
  /* الودجت (بناخد اللي اتبعت لـAwbahNative.sync): كل تغيير بيتبعت في ساعته وباللون الصح.
     بنبص في أول ٣٥٠ms بس: بعد الحفظ في المخزن (٦٠٠ms) كل المستمعين بيشتغلوا، وconfig/prayer بيبعت من نفسه */
  async function widgetSync(p){const Z=[],sent=()=>p.evaluate(()=>window.__calls.splice(0).filter(c=>c[0]==='AwbahNative.sync').map(c=>{const d=JSON.parse(c[1].data);return[d.look,d.theme,d.wg.m,d.wg.sc].join('/')}));
    const row=(id,v)=>p.ev(`(['[data-srow="${id}"]','#ssOv [data-sso="${v}"]','#ssOk'].forEach(q=>document.querySelector(q).click()),1)`);/* مش p.click: مع تكبير الخط على Chrome قبل ١٢٨ بلايرايت بيحسب المكان غلط */
    await p.ev(`(UI.look='awbah',UI.theme='awbah',UI.mode='light',UI.wgm='auto',saveUI(),location.hash='#settings',1)`);await H.sleep(900);await sent();
    const L=[['وردي ناعم من الإعدادات',()=>row('look','rose'),'rose/awbah/auto/1'],['حجم الخط (مالوش دعوة بالودجت)',()=>row('sc','110'),''],['ورق كريمي',()=>row('look','paper'),'paper/awbah/auto/1'],['رجوع لأوبة',()=>row('look','awbah'),'awbah/awbah/auto/1'],['اللون عنابي',()=>row('theme','maroon'),'awbah/maroon/auto/1'],
      ['الودجت داكن',()=>row('wgm','dark'),'awbah/maroon/dark/1'],['من غير أزرار',()=>row('wgsc','0'),'awbah/maroon/dark/0'],['مظهر جاي من الحساب',()=>p.ev(`S.db.doc('config/ui').set({...UI,look:'rose',wgm:'auto',wgsc:1}).then(()=>1)`),'rose/maroon/auto/1']];
    for(const[n,f,w]of L){await f();await H.sleep(350);const g=await sent();await H.sleep(900);await sent();if([...new Set(g)].join(' ')!==w)Z.push(`الودجت بعد «${n}»: اتبعت «${g.join(' ')||'ولا حاجة'}» بدل «${w||'ولا حاجة'}»`)}return Z}
  /* «السماء»: كل كلمة في الشريط بتتصوّر مرتين (بالكلام، ومن غيره والهالة باقية)، والتباين بيتحسب بين الحبر واللي حواليه بنقطة أو اتنين */
  async function skyCheck(p){const PH={dawn:[[.08,.05]],day:[[.15,.3],[.45,.95]],asr:[[.65,.6],[.8,.35]],sunset:[[.9,.15]],dusk:[[.5,.5]],night:[[.5,.5]]},O={};
    for(const pg of ['today','settings','alarms']){await p.ev(`(location.hash='#${pg}',scrollTo(0,0),1)`);await H.sleep(150);
      for(const ph in PH)for(const[sx,sh]of PH[ph]){await p.ev(`(()=>{UI.look='sky';UI.theme='awbah';UI.mode='light';applyUI();const d=document.documentElement;d.dataset.sky='${ph}';d.style.setProperty('--sx',${sx});d.style.setProperty('--sh',${sh});return 1})()`);
        const L=await p.evaluate(()=>[...document.querySelectorAll('#vTitle,#nmHdr,#save,#prev,#dTitle,#dHij,#skL,#skT,#skS')].filter(e=>e.getBoundingClientRect().width&&e.textContent.trim()).map(e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return{id:e.id,clip:{x:Math.max(0,b.x-4),y:Math.max(0,b.y-2),width:b.width+8,height:b.height+4}}}));
        const shot=async()=>(await p.screenshot({clip:{x:0,y:0,width:390,height:260}})).toString('base64'),A=await shot();await p.evaluate(I=>I.forEach(i=>document.getElementById(i).style.setProperty('-webkit-text-fill-color','transparent')),L.map(x=>x.id));const B=await shot();await p.evaluate(I=>I.forEach(i=>document.getElementById(i).style.removeProperty('-webkit-text-fill-color')),L.map(x=>x.id));
        const q=await p.evaluate(async([A,B,L])=>{const im=async s=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);return x};const a=await im(A),b=await im(B),lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},Y=(d,i)=>.2126*lin(d[i])+.7152*lin(d[i+1])+.0722*lin(d[i+2]);
          return L.map(({id,clip:r})=>{const w=Math.round(r.width),h=Math.round(Math.min(r.height,260-r.y)),X=a.getImageData(r.x,r.y,w,h).data,Z=b.getImageData(r.x,r.y,w,h).data,df=new Float32Array(w*h);let mx=0,ty=0;for(let i=0;i<w*h;i++){df[i]=Math.abs(X[i*4]-Z[i*4])+Math.abs(X[i*4+1]-Z[i*4+1])+Math.abs(X[i*4+2]-Z[i*4+2]);if(df[i]>mx)mx=df[i]}
            const near=new Set();for(let i=0;i<w*h;i++)if(df[i]>mx*.75){ty=Math.max(ty,Y(X,i*4));const x=i%w,y=i/w|0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const u=x+dx,v=y+dy;if(u>=0&&v>=0&&u<w&&v<h&&df[v*w+u]<mx*.15)near.add(v*w+u)}}
            const R=[...near].map(j=>(ty+.05)/(Y(Z,j*4)+.05)).sort((m,n)=>m-n);return[id,R[R.length>>1]||0,R[R.length*.1|0]||0]})},[A,B,L]);
        for(const[id,md,lo]of q){const k=pg+' '+id;if(!O[k]||md<O[k][0])O[k]=[md,lo,ph]}}}
    return Object.entries(O).map(([k,[md,lo,ph]])=>{const ic=/prev/.test(k);return{bad:md<(ic?3:4.5)||lo<3,t:`${k}: ${md.toFixed(1)} (أضعف ١٠٪ من الحبر ${lo.toFixed(1)}) في ${ph}`}})}}

