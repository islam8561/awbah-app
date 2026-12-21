/* (نسخة a11y) أسماء TalkBack وحالة الاختيار — مأخوذة من tools/touch.js\n   مقاس الضغط (دليل إسلام: ٤٨dp). node tools/touch.js <شاشة|nav|#نافذة> [عرض]
   بيدوس على بُعد ٢٣px من نص كل زرار في الأربع اتجاهات ولازم يقع على نفس الزرار (مساحة الضغط الحقيقية، مش مقاس الصندوق).
   PRE='كود' يتشغّل جوّه التطبيق قبل القياس (لفتح نافذة)، وPW مدة الانتظار بعده، وWAIT قبله. */
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const ROOT=require('path').join(__dirname,'..','www');
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
 let b=fs.readFileSync(f);if(p.endsWith('index.html')){b=b.toString().replace(/\n\}\n<\/script>(?![\s\S]*\n\}\n<\/script>)/,'\nwindow.__T=(c)=>eval(c);\n}\n</script>')}
 const m={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.woff2':'font/woff2','.ttf':'font/ttf','.png':'image/png'};r.writeHead(200,{'Content-Type':m[path.extname(f)]||'application/octet-stream'});r.end(b)});
const STUB=()=>{localStorage.setItem('onb1','1');localStorage.setItem('wnSeen','999');localStorage.setItem('dySeen',new Date().toLocaleDateString('en-CA'));localStorage.setItem('wfSeen',String(Date.now()))};
let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const DH="({kind:'dhikr',body:'أَصْبَحْنَا وَأَصْبَحَ المُلْكُ لِلَّهِ، وَالحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',ref:'حصن المسلم · تُقال 1 مرة',title:'أذكار الصباح',sub:'من قالها حين يصبح أُجير من الشيطان'})";
const VIEW=process.argv[2]||'today',W=+(process.argv[3]||390);
(async()=>{await new Promise(r=>srv.listen(0,r));const base=`http://127.0.0.1:${srv.address().port}/index.html`;const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:W,height:900},locale:'ar',deviceScaleFactor:1});await ctx.addInitScript(STUB);await ctx.route(/github\.io/,r=>r.abort());
const pg=await ctx.newPage();await pg.goto(base+'#'+(VIEW==='nav'||VIEW.startsWith('#')?'today':VIEW));await pg.waitForTimeout(+(process.env.WAIT||3000));await pg.evaluate(()=>{document.querySelectorAll('.alov:not([hidden])').forEach(o=>o.hidden=true);document.querySelectorAll('details').forEach(d=>d.open=true)});if(process.env.PRE)await pg.evaluate(c=>__T(c),process.env.PRE).catch(e=>console.log('PRE',e.message));if(process.env.PRE)await pg.waitForTimeout(+(process.env.PW||1500));
const r=await pg.evaluate(async(V)=>{const root=V==='nav'?document.querySelector('nav.tabs'):V.startsWith('#')?document.querySelector(V):(document.querySelector('#v-'+V)||document.body);const out={};let tot=0;
 const L=/[\u0600-\u06FFA-Za-z0-9\u0660-\u0669]/;
 const nm=e=>{const al=e.getAttribute('aria-label');if(al&&al.trim())return al.trim();const lb=e.getAttribute('aria-labelledby');if(lb){const t=lb.split(/\s+/).map(i=>{const x=document.getElementById(i);return x?x.textContent:''}).join(' ').trim();if(t)return t}
  if(e.labels&&e.labels.length){const t=[...e.labels].map(l=>l.textContent).join(' ').trim();if(t)return t}
  const t=(e.innerText||e.textContent||'').trim()||[...e.querySelectorAll('img[alt]')].map(i=>i.alt).join(' ');if(t)return t;return (e.getAttribute('title')||e.placeholder||'').trim()};
 for(const e of root.querySelectorAll('button,a[href],select,input:not([type=hidden]),textarea,[role=button],[role=switch],[role=tab]')){if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')continue;tot++;
  const n=nm(e),k=e.tagName.toLowerCase()+'.'+[...e.classList].join('.');
  if(!n||!L.test(n))(out['بدون اسم: '+k]=out['بدون اسم: '+k]||[]).push('«'+(e.textContent||'').trim().slice(0,10)+'» '+(e.id||''));
  const sel=e.classList.contains('on')||e.classList.contains('sel')||e.classList.contains('cur')||e.classList.contains('active');
  if(sel&&e.tagName!=='A'&&!['aria-pressed','aria-checked','aria-selected','aria-current'].some(a=>e.hasAttribute(a)))(out['الاختيار مش متقال: '+k]=out['الاختيار مش متقال: '+k]||[]).push('«'+n.slice(0,14)+'»')}
 return {root:(root.id||root.className)+' ('+tot+')',out}},VIEW);
console.log(r.root);for(const[k,v] of Object.entries(r.out))console.log(v.length,k,v.slice(0,3).join(' | '));
await b.close();srv.close()})();
