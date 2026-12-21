/* مقاس الضغط (دليل إسلام: ٤٨dp). node tools/touch.js <شاشة|nav|#نافذة> [عرض]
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
 for(const e of root.querySelectorAll('button,a[href],select,input:not([type=hidden]),[role=button],[role=switch]')){if(!e.offsetParent)continue;let q=e.getBoundingClientRect();if(q.width<1)continue;tot++;
  {const L=e.closest('label');if(L&&e.type==='checkbox'){const r=L.getBoundingClientRect();if(Math.min(r.width,r.height)>=48)continue}}if(Math.min(q.width,q.height)>=48)continue;e.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,0));q=e.getBoundingClientRect();
  const cx=q.left+q.width/2,cy=q.top+q.height/2,hit=(x,y)=>{const t=document.elementFromPoint(x,y);const L=e.closest('label');return t&&(t===e||e.contains(t)||(L&&(t===L||L.contains(t))))};
  const hw=hit(cx-23,cy)&&hit(cx+23,cy),hh=hit(cx,cy-23)&&hit(cx,cy+23);if(hw&&hh)continue;
  const k=e.tagName.toLowerCase()+'.'+[...e.classList].join('.')+(hw?'':' [عرض]')+(hh?'':' [طول]');(out[k]=out[k]||[]).push(Math.round(q.width)+'x'+Math.round(q.height)+' «'+(e.textContent||e.getAttribute('aria-label')||e.placeholder||'').trim().slice(0,14)+'»')}
 return {root:root.id+' ('+tot+')',out}},VIEW);
console.log(r.root);for(const[k,v] of Object.entries(r.out))console.log(v.length,k,v.slice(0,3).join(' | '));
await b.close();srv.close()})();
