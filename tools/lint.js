/* فاحص الكود (٢٣ ديسمبر ٢٠٢٦): أنواع أخطاء اتكررت في المراجعات، بتتمسك هنا من غير ما حد يدوّر عليها بعينه. بيقرا www/index.html بس (ثانيتين، من غير متصفح):
     ١) أخطاء برمجة صريحة: اسم مش متعرّف، مفتاح مكرر، كود ما بيتوصلوش… (قواعد «Possible Problems» في ESLint)، ودوال ومتغيّرات محدش بيناديها
     ٢) التوصيلات: كل id بيتنادى لازم يكون في الصفحة، وكل data-… بيتكتب لازم حد يسمعه، وكل data-… بيتسمع لازم حد يكتبه
     ٣) كلام بيخاطب المستخدم بالمذكّر بس (بره G('…','…') وبره data-gm/gf)
     ٥) كلمات اتفقنا عليها (docs/ux-review.md): «جارٍ»، «تعذّرت قراءة»، من غير «خطأ في…» و«الباور» و«الجهاز»
     ٤) رقم متغيّر وبعده معدود ثابت («٣ يومًا»): لازم plN/plL/khCnt/minW/dayW
   اللي اتراجع واتأكد إنه سليم (حديث، كلام عن غايب، كلام المستخدم للتطبيق) مكتوب بنصّه في lint-ok.json. نص جديد طلع هنا: يا يتصلّح يا يتضاف هناك بعد ما يتقري.
   node tools/lint.js            (محتاج: npm install --no-save eslint@9.39.5)
   node tools/lint.js --ok       يطبع اللي طالع في ٣ و٤ بشكل lint-ok.json */
const fs=require('fs'),path=require('path'),{Linter}=require('eslint'),acorn=require('acorn');
const F=path.join(process.env.WWW||path.join(__dirname,'../www'),'index.html'),T=fs.readFileSync(F,'utf8'),L=T.split('\n');
const OK=JSON.parse(fs.readFileSync(path.join(__dirname,'lint-ok.json'),'utf8')),out=[],bad=(k,l,m)=>out.push([k,l,m]);
/* ---------- السكربتات بنفس أرقام سطورها ---------- */
const SRC=[];{let on=0,b=[];L.forEach((s,i)=>{if(!on&&s==='<script>'){on=1;b=Array(i+1).fill('');return}
  if(!on&&/^<script>.+<\/script>$/.test(s)){SRC.push(Array(i).fill('').concat(s.slice(8,-9)).join('\n'));return}
  if(on&&s==='</script>'){SRC.push(b.join('\n')+'\n');on=0;return}if(on)b.push(s)})}
if(SRC.length<5)throw Error('السكربتات اتقرت غلط: '+SRC.length);
/* ---------- ١) ---------- */
/* المتصفح: الأسماء المستخدمة فعلًا بس. القايمة الكاملة فيها name وstatus وevent وopen… فاسم ناقص كان هيعدّي */
const GL='document Element localStorage setTimeout window navigator clearTimeout location Capacitor fetch setInterval addEventListener confirm URL Audio crypto scrollTo requestAnimationFrame clearInterval getComputedStyle MutationObserver caches alert File indexedDB atob Blob btoa CSS history FileReader FontFace matchMedia screen DeviceOrientationEvent removeEventListener cancelAnimationFrame TextEncoder TextDecoder Response Image pdfjsLib innerWidth innerHeight console MediaMetadata scrollY NodeFilter firebase'.split(' ');
const E='error',RULES={'no-undef':E,'no-const-assign':E,'no-dupe-keys':E,'no-dupe-args':E,'no-dupe-else-if':E,'no-duplicate-case':E,'no-func-assign':E,'no-class-assign':E,'no-unreachable':E,'no-fallthrough':E,'no-redeclare':E,'no-self-assign':E,'no-self-compare':E,'no-constant-condition':[E,{checkLoops:false}],'no-constant-binary-expression':E,
  'no-sparse-arrays':E,'no-unsafe-finally':E,'no-unsafe-negation':E,'no-unsafe-optional-chaining':E,'use-isnan':E,'valid-typeof':E,'no-loss-of-precision':E,'no-irregular-whitespace':E,'no-async-promise-executor':E,'no-template-curly-in-string':E,'array-callback-return':E,'no-useless-backreference':E,'no-empty-character-class':E,'no-invalid-regexp':E,'no-global-assign':E,
  'no-unused-expressions':[E,{allowShortCircuit:true,allowTernary:true,allowTaggedTemplates:true}],'no-compare-neg-zero':E,'no-cond-assign':[E,'except-parens'],'no-delete-var':E,'no-ex-assign':E,'no-obj-calls':E,'no-setter-return':E,'getter-return':E,'no-unexpected-multiline':E,'no-unused-labels':E,'no-useless-catch':E,'no-with':E,'no-shadow-restricted-names':E,'no-case-declarations':E,
  'no-unused-vars':[E,{args:'none',caughtErrors:'none',varsIgnorePattern:'^_'}],'no-use-before-define':[E,{functions:false,classes:true,variables:false}]};
/* أسماء بيعرّفها سكربت وبيستخدمها سكربت تاني */
const own=SRC.map(c=>{const n=new Set();for(const m of c.matchAll(/^(?:const|let|var|function|async function)\s+([A-Za-z_$][\w$]*)/gm))n.add(m[1]);for(const m of c.matchAll(/window\.([A-Za-z_$][\w$]*)\s*=[^=]/g))n.add(m[1]);return n});
const lint=new Linter();SRC.forEach((c,i)=>{const g=Object.fromEntries(GL.map(k=>[k,'readonly']));own.forEach((s,j)=>{for(const k of s)if(j!==i?!own[i].has(k):new RegExp('window\\.'+k.replace(/\$/g,'\\$')+'\\s*=[^=]').test(c))g[k]='readonly'});
  for(const m of lint.verify(c,/* ٢٠١٩ بقصد (1.1.1): علامة ?. أو ?? واحدة كانت بتوقف التطبيق كله على «جارِ التحميل» في هاتف مكوّن العرض فيه أقدم من ٨٠ (أندرويد ١٠ من غير تحديث) */[{languageOptions:{ecmaVersion:2019,sourceType:'script',globals:g},rules:RULES}])){
    if(m.ruleId==='no-unused-vars'&&own.some((s,j)=>j!==i&&new RegExp('(?<![\\w$.])'+(/'([^']+)'/.exec(m.message)||[,'\0'])[1].replace(/\$/g,'\\$')+'(?![\\w$])').test(SRC[j])))continue;
    bad('كود',m.line,(m.ruleId||'خطأ كتابة')+': '+m.message)}
  /* متغيّر محلي بنفس اسم دالة من دوال التطبيق، وبيتنادى كأنه هي: const G=[] وبعدها G('…','…') = الشاشة تقع وقت التشغيل بس («آية اليوم»، ٢٣ ديسمبر) */
  const sm=lint.getSourceCode().scopeManager,app=sm.scopes.filter(s=>s.type==='block'||s.type==='global').sort((a,b)=>b.variables.length-a.variables.length)[0],fn=n=>n&&/Function/.test(n.type);
  const top=new Set(app.variables.filter(v=>v.defs.some(d=>d.type==='FunctionName'||fn(d.node.init))).map(v=>v.name));
  for(const s of sm.scopes)if(s!==app)for(const v of s.variables)if(top.has(v.name)&&v.defs.length&&!v.defs.some(d=>d.type==='FunctionName'||fn(d.node.init)))
    for(const x of v.references){const p=x.identifier.parent;if(p&&p.type==='CallExpression'&&p.callee===x.identifier)bad('كود',x.identifier.loc.start.line,`${v.name}(…) هنا بينادي متغيّر محلي بنفس الاسم (سطر ${v.defs[0].name.loc.start.line}) مش دالة التطبيق`)}});
/* clock.js: ملف لوحده بيتحمّل لما مكوّن العرض يبقى أقدم من الهاتف بس، فلازم يفضل مقروء على ٧٤ زي الصفحة */
for(const m of lint.verify(fs.readFileSync(path.join(path.dirname(F),'clock.js'),'utf8'),[{languageOptions:{ecmaVersion:2019,sourceType:'script',globals:{window:'readonly',AwbahClock:'readonly',Intl:'readonly'}},rules:RULES}]))bad('كود',1,`clock.js:${m.line} ${m.ruleId||'خطأ كتابة'}: ${m.message}`);
/* ---------- ٢) ---------- */
{const ln=i=>T.slice(0,i).split('\n').length,camel=s=>s.replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),dash=s=>s.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()),add=(M,k,i)=>{if(!M.has(k))M.set(k,ln(i))};
  const ids=new Set(),pre=new Set(),use=new Map();
  for(const m of T.matchAll(/\bid\s*=\s*\\?["']([A-Za-z][\w-]*)(\\?["']|\$\{)/g))(m[2]==='${'?pre:ids).add(m[1]);for(const m of T.matchAll(/\.id\s*=\s*['"]([\w-]+)['"]/g))ids.add(m[1]);for(const m of T.matchAll(/setAttribute\('id','([\w-]+)'\)/g))ids.add(m[1]);
  for(const re of[/\$\$?\(\s*['"`]#([\w-]+)/g,/getElementById\(\s*['"]([\w-]+)['"]/g,/(?:querySelector|querySelectorAll|closest|matches)\(\s*['"`]#([\w-]+)/g,/(?:target|\bt|\bb|\be|\bc)\.id\s*[!=]==?\s*'([\w-]+)'/g])for(const m of T.matchAll(re))add(use,m[1],m.index);
  for(const[k,l]of use)if(!ids.has(k)&&!pre.has(k))bad('توصيلة',l,`#${k} بيتنادى ومش موجود في الصفحة`);
  /* ds.x أو d.x… بعد const d=b.dataset: أسماء المتغيّرات دي من الكود نفسه. للسؤال «حد بيقراه؟» بس، لأن d.x ممكن يبقى كائن تاني */
  const al=[...new Set([...T.matchAll(/([A-Za-z_$][\w$]*)=[\w$.()]+\.dataset(?![\w.[])/g)].map(m=>m[1]))].map(k=>k.replace(/\$/g,'\\$'));
  const made=new Map(),read=new Map(),soft=new Set([...T.matchAll(new RegExp('(?<![\\w$.])(?:'+al.join('|')+')\\.([A-Za-z]\\w*)','g'))].map(m=>dash(m[1])));
  for(const m of T.matchAll(/\bdata-([a-z][\w-]*)(?=[=\s>"'\\`$}\]])/g))if(T[m.index-1]!=='[')add(made,m[1],m.index);
  for(const m of T.matchAll(/dataset\.([A-Za-z]\w*)\s*=[^=]/g))add(made,dash(m[1]),m.index);
  for(const m of T.matchAll(/\[data-([a-z][\w-]*)/g))add(read,m[1],m.index);
  for(const m of T.matchAll(/(?:dataset|\bds)\.([A-Za-z]\w*)/g))add(read,dash(m[1]),m.index);for(const m of T.matchAll(/dataset\[['"`](\w+)/g))add(read,dash(m[1]),m.index);for(const m of T.matchAll(/getAttribute\(['"]data-([\w-]+)/g))add(read,m[1],m.index);
  for(const[k,l]of made)if(!read.has(k)&&!soft.has(k)&&!OK.data.includes(k))bad('توصيلة',l,`data-${k} بيتكتب ومحدش بيسمعه (زرار أو علامة من غير فعل)`);
  for(const[k,l]of read)if(!made.has(k)&&!OK.data.includes(k))bad('توصيلة',l,`data-${k} بيتسمع ومحدش بيكتبه (كود لزرار مش موجود)`)}
/* إطار من موقع تاني جوّه التطبيق ممنوع (١ يناير ٢٠٢٧): مع مكوّن عرض أقدم من ١١٠ الكود الأصلي بيبقى متاح لأي إطار في الصفحة، مش للصفحة نفسها بس (MainActivity.safeReplies) */
for(const m of T.matchAll(/<iframe\b|createElement\(\s*['"`]iframe/gi))bad('أمان',T.slice(0,m.index).split('\n').length,'إطار (iframe) جوّه التطبيق: يقدر يكلّم الكود الأصلي على مكوّنات العرض القديمة. افتح الرابط بره');
/* ---------- ٣) و٤) ---------- */
const V=`اختر اضغط اكتب افتح أضف اسحب ابدأ اقرأ حدّد حدِّد حدد جرّب جرب حاول تأكّد تأكد أدخل احذف أعد اترك اتركه راجع راجعه عدّل أكمل كمّل أكّد أكّدها استخدم استخدمه انتقل ابحث استمع استمعت ردّد كرّر فعّل فعّله فعّلها أوقف أوقفه شغّل شغّله سجّل سجّله انسخ انسخه الصق ألصق أرسل أرسله شارك شاركه احفظ احفظه غيّر غيّره ارجع انتظر تحقّق اسمح امنح أغلق أغلقه رتّب ثبّت نزّل نزّله نزّلها حمّل أنشئ انضم ادع ادعُ اطلب استعد ضع حرّك استدر قف صلّ وجّه قرّب كبّر صغّر صوّر اسأل تذكّر خصّص اقبل وافق انزع اخرج ادخل اذهب عد احرص احتسب اجعل حوّل بدّل أزل تابع اذكر اضبط ارفع أجب رتبها رتّبها اضبطه ألغِ خذ أعطِ مرّر زد قل قدّم أخّر اطمئنّ لاحظ احذر تجنّب اختبر استعدّ امسك المس ثق اعرض أظهر أخفِ
تريد تريده تريدها تحبّ تحب تحبه تحبّه تحتاج تحتاجه تختار تختاره تختارها تقرأ تقرؤه تقرؤها تكتب تكتبه تكتبها تضغط تضغطه تفتح تفتحه تفتحها تحفظ تحفظه تخطئ ستجد تجد تجده ستصل تصل تعرف تستطيع تستخدم تستخدمه تبدأ تصلي تصلّي تصوم تضيف تضيفه تضيفها تحذف تحذفه تحذفها تعدّل تعدّله تسمع تشغّل توقف توقفه تعلّم تتوقف توقّفت توقفت تنتقل تترك تتركه تشارك تشاركه تسجّل تسجّله تدخل تخرج تغلق تراجع تنسى تنسَ تلمس تلمسه تكمل تنزّل تنزّله تمسح تفعّل تفعّله تدعو تتابع ترسل ترتّب تبحث تعود ترجع تقدر تودّ تفضّل تفضّله تراه ترى تتصفّح تقف تستمع تكرّر تضبط تضبطه تكون لتكون تغيّر تغيّره تستعدّ لتستعدّ تسبّح فتسبّح توافق توافقه تتخطّى تتأكد لتتأكد لتختم لتسمع لتقرأ لترى لتعود لتبدأ لتعرف لتجد لتضيف لتحذف تلغيها ستقرأ
متأكد متأكّد مستعد جاهز وحدكَ نفسكَ أنت وأنت أنتَ لستَ كنت كنتَ متصل مشغول صائم نائم واقف جالس مستيقظ غافل مسافر محافظ بإمكانك أخي صاحبك أصحابك صديقك صديقي فتحته أردت شئت غيّرت بدأته أكملت نزّلتها قرأته سمعت`.split(/\s+/);
/* المقارنة على الحروف والشدّة بس (٢٣ ديسمبر ٢٠٢٦): «استعدّ» و«حتى تُوقفه» كانوا بيعدّوا لأن القايمة فيها «استعد» و«توقفه». الشدّة اختيارية إلا في
   الكلمات اللي من غيرها بتبقى كلمة تانية (غيّر/غير)، و«تُـ» في أول الفعل = مبني للمجهول («تُقرأ») إلا أفعال أفعَلَ (تُوقف، تُرسل) */
const bare=t=>t.replace(/(^|[^\u0621-\u0652])([وفلس]*)تُ/g,'$1$2ŧ').replace(/[\u064b-\u0650\u0652\u0670\u0640]/g,'');
const AMB=new Set('غيّر غيّره بدّل كبّر صغّر صوّر وجّه قرّب سجّل عدّل شغّل شغّله قدّم أخّر حدّد جرّب كمّل رتّب ثبّت نزّل حمّل فعّل ردّد كرّر حرّك مرّر خصّص حوّل'.split(' ')),F4='توقف توقفه ترسل تضيف تضيفه تضيفها تكمل تدخل تعيد تلغي تخفي تظهر'.split(' ');
const wpat=w=>[...bare(w)].map(c=>c==='ّ'?(AMB.has(w)?'ّ':'ّ?'):c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+(AMB.has(w)?'':'ّ?')).join('').replace(/(ّ\?)+/g,'ّ?');
const A='\\u0621-\\u0651ŧ',MASC=new RegExp(`(?<![${A}])(?:و|ف|ثم |لا |أن |كي |ل|س)?(?:${[...new Set([...V,...F4.map(w=>w.replace('ت','ŧ'))])].sort((a,b)=>b.length-a.length).map(wpat).join('|')})(?:ه|ها|هم|هما)?(?![${A}])`,'g'),MSUF=/[\u0621-\u0652]+(?:تَ|كَ)(?![\u0621-\u0652])/g;
const NOUN='يوم يومًا يوما يومين أيام ليلة ليلتين ليالٍ ليال ليالي صفحة صفحات صفحتين آية آيات آيتين آيةً مرة مرات مرتين مرّة دقيقة دقائق دقيقتين ساعة ساعات ساعتين ثانية ثوانٍ ثواني اقتباس اقتباسات اقتباسًا كتاب كتب كتابًا سورة سور باب أبواب بابًا قسم قسمًا أقسام ذكر أذكار ذكرًا صلاة صلوات ركعة ركعات ركعتين كوب أكواب كوبًا مهمة مهام مهمّة هدف أهداف عادة عادات شهر شهور شهرًا أشهر سنة سنوات سنين أسبوع أسابيع أسبوعًا جزء أجزاء جزءًا حزب أحزاب كلمة كلمات حرف أحرف حروف حرفًا نتيجة نتائج موضع مواضع موضعًا مشارك مشاركين مشاركًا شخص أشخاص شخصًا علامة علامات ملاحظة ملاحظات سجل سجلات سجلًا ختمة ختمات وقفة وقفات نعمة نعم درس دروس درسًا اشتراك اشتراكات مقطع مقاطع تسجيل تسجيلات منبه منبهات تذكير تذكيرات ورد أوراد وردًا حديث أحاديث حديثًا خطوة خطوات بكسل'.split(' ');
const CNT=new RegExp('^[\\s\\u200f]*(?:</\\w+>\\s*)*(?:'+NOUN.join('|')+')(?![\\u0621-\\u0652])'),PL=/^(?:G|plL|plN|khCnt|khAmt|dayW|minW|zTimes)\(/;
const AR=/[\u0621-\u064a]/,one=s=>s.replace(/\s+/g,' ').trim(),key=s=>one(s).slice(0,110),MIS=[],CN=[];
/* نص مشكول (٨ حركات أو أكتر) = آية أو حديث أو ذكر منقول بحرفه، مش كلام التطبيق */
const masc=(l,t)=>{if((t.match(/[\u064e-\u0650\u0652]/g)||[]).length>7)return;const m=[...bare(t).matchAll(MASC),...t.matchAll(MSUF)].map(x=>x[0].replace(/ŧ/g,'تُ'));if(m.length)MIS.push([l,[...new Set(m)].slice(0,6).join('، '),key(t)])};
for(const c of SRC){const kids=n=>{const r=[];for(const k in n){if(k==='type'||k==='loc'||k==='start'||k==='end')continue;const v=n[k];if(Array.isArray(v))r.push(...v.filter(Boolean));else if(v&&typeof v.type==='string')r.push(v)}return r};
  (function w(n,g){if(!n||typeof n.type!=='string')return;
    if(n.type==='CallExpression'&&n.callee.type==='Identifier'&&n.callee.name==='G')g=1;
    /* [مذكّر، مؤنث] زي بنود «ما الجديد» */
    if(n.type==='ArrayExpression'&&n.elements.length===2&&n.elements.every(e=>e&&typeof e.value==='string'&&e.value.length>20)){const[x,y]=n.elements.map(e=>e.value.split(' '));if(Math.abs(x.length-y.length)<6&&x.filter(w=>y.includes(w)).length>=x.length*.6)g=1}
    if(n.type==='ConditionalExpression'&&/addr\s*===?\s*'f'|FEM\(\)|^\(?f\)?$/.test(c.slice(n.test.start,n.test.end)))g=1;
    const t=n.type==='Literal'&&typeof n.value==='string'?n.value:n.type==='TemplateElement'?n.value.cooked:null;
    if(t!=null&&!g&&AR.test(t)&&!/data-gf=/.test(t))masc(n.loc.start.line,t);
    if(n.type==='TemplateLiteral')n.expressions.forEach((e,i)=>{const q=n.quasis[i+1].value.cooked,s=c.slice(e.start,e.end);if(CNT.test(q)&&!PL.test(s)&&!/\?/.test(s))CN.push([e.loc.start.line,key('${'+s.slice(0,70)+'}'+q.slice(0,34))])});
    if(n.type==='BinaryExpression'&&n.operator==='+'&&n.right.type==='Literal'&&typeof n.right.value==='string'&&CNT.test(n.right.value)){let l=n.left;while(l.type==='BinaryExpression'&&l.operator==='+')l=l.right;if(!(l.type==='Literal'&&typeof l.value==='string'))CN.push([n.loc.start.line,key(c.slice(l.start,l.end).slice(0,70)+" + '"+n.right.value.slice(0,34)+"'")])}
    kids(n).forEach(k=>w(k,g))})(acorn.parse(c,{ecmaVersion:2022,locations:true}),0)}
{const H=T.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g,m=>m.replace(/[^\n]/g,' ')),ln=i=>H.slice(0,i).split('\n').length;
  for(const m of H.matchAll(/>([^<>]*[\u0621-\u064a][^<>]*)</g)){const o=H.slice(Math.max(0,m.index-900),m.index+1);if(!/data-gf=/.test(o.slice(o.lastIndexOf('<'))))masc(ln(m.index),m[1])}
  for(const m of H.matchAll(/(placeholder|title|aria-label)="([^"]*[\u0621-\u064a][^"]*)"/g)){const s=H.lastIndexOf('<',m.index),e=H.indexOf('>',m.index);if(!(m[1]==='placeholder'&&/data-pf=/.test(H.slice(s,e))))masc(ln(m.index),m[2])}}
/* ---------- ٥) كلام اتفقنا عليه ---------- (١ يناير ٢٠٢٧، مراجعة كل كلام التطبيق: docs/ux-review.md «كلماتنا»). الكود الأصلي (رسائل الهاتف) داخل فيها. التعليقات لأ */
{const J=path.join(__dirname,'../native/android/java/com/awbah/app'),src=[['www/index.html',T]];if(fs.existsSync(J))for(const f of fs.readdirSync(J))if(/\.java$/.test(f))src.push([f,fs.readFileSync(path.join(J,f),'utf8')]);
  const W=[[/جارِ(?= )/g,'«جارٍ» بتنوين الكسر'],[/تعذّر (?:قراءة|إضافة|جدولة|مشاركة|كتابة|استعادة|معاينة|مزامنة|طباعة|المشاركة|القراءة)(?![\u0621-\u0652])/g,'«تعذّرت» قبل المؤنث'],[/فشل|خطأ في (?:التشغيل|ملف|التحميل|الاتصال)|غير صالح/g,'رسالة بتلوم أو بالتقني: إيه اللي حصل + يعمل إيه'],[/(?<![\u0621-\u0652])تباركت/g,'«تبارك» لله وحده'],[/الباور/g,'«زر قفل الشاشة»'],[/على (?:هذا )?الجهاز(?![\u0621-\u0652])|على جهازكِ?(?![\u0621-\u0652])/g,'«الهاتف» مش «الجهاز»']];
  for(const[f,x]of src){const c=x.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,' ')).replace(/(^|[\s;{}),])\/\/[^\n]*/g,(m,a)=>a);
    for(const[re,m]of W)for(const h of c.matchAll(re)){const q=c.lastIndexOf('\n',h.index)+1,e=c.indexOf('\n',h.index),ln=c.slice(0,h.index).split('\n').length,t=c.slice(Math.max(q,h.index-40),Math.min(e<0?c.length:e,h.index+50));
      if((t.match(/[\u064e-\u0650\u0652]/g)||[]).length>9)continue;out.push(['كلام',ln,`${f}: ${m} ← ${t.trim()}`])}}}
/* type="number" بيرمي «٤٩» لو لغة الهاتف مش عربية (مجرّب ٢٣ ديسمبر ٢٠٢٦): text + inputmode والقراية بـnInt/nDec */
for(const m of T.matchAll(/<input[^>]*type="?number/g))bad('خانة رقم',T.slice(0,m.index).split('\n').length,'type="number" بيرفض الأرقام العربية: type="text" inputmode="numeric" وnInt()');
if(process.argv.includes('--ok')){const u=a=>[...new Set(a)];console.log(JSON.stringify({data:OK.data,masc:u(MIS.map(x=>x[2])),count:u(CN.map(x=>x[1]))},null,1));process.exit(0)}
for(const[l,w,t]of MIS)if(!OK.masc.includes(t))bad('مذكّر بس',l,`[${w}] ${t}`);
for(const[l,t]of CN)if(!OK.count.includes(t))bad('معدود',l,t);
const dead=[...OK.masc.filter(t=>!MIS.some(x=>x[2]===t)),...OK.count.filter(t=>!CN.some(x=>x[1]===t))];if(dead.length)console.log('ملحوظة: '+dead.length+' نص في lint-ok.json ما بقاش موجود في الصفحة:\n  '+dead.map(t=>t.slice(0,70)).join('\n  '));
out.sort((a,b)=>a[1]-b[1]);for(const[k,l,m]of out)console.log(`✗ ${k} · www/index.html:${l} · ${m}`);
console.log(`== ${SRC.length} سكربت · ${out.length} مشكلة`);process.exit(out.length?1:0);
