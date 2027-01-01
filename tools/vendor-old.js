/* مكتبات www/vendor لهاتف مكوّن العرض فيه قديم (1.1.1): نفس الملفات بالظبط، بس مكتوبة بعلامات أقدم (Chrome 74). الصفحة بتختار (دوّر على vendor/ في index.html)
     vendor/pdfjs/old   محرّك PDF ومعاه التصليح العربي، لأقدم من ٩٢ (الحديث محتاج .at())
     vendor/old         مكتبة الحساب والمزامنة (Firebase)، لأقدم من ٨٥ (الحديثة محتاجة ٨٠: ?. و??)
   node tools/vendor-old.js          بيعملهم من جديد. محتاج esbuild: ESB=مسار، أو npx --yes esbuild@0.25.12
   node tools/vendor-old.js --check  بيتأكد إنهم من نفس الملفات الحالية (بتشتغل على GitHub) */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), sha = f => require('crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex');
/* الدوال اللي المحرّك بيناديها ومش موجودة قبل ٨٥–٩٨ (في الصفحة وفي الـworker) */
const FILL = `(function(){const d=(o,k,f)=>{if(!o[k])Object.defineProperty(o,k,{value:f,writable:true,configurable:true})};const at=function(i){i=Math.trunc(i)||0;return this[i<0?this.length+i:i]};
d(Array.prototype,'at',at);d(String.prototype,'at',at);d(Object.getPrototypeOf(Int8Array.prototype),'at',at);
d(String.prototype,'replaceAll',function(a,b){return a instanceof RegExp?this.replace(a,b):this.split(a).join(typeof b==='function'?b(a):b)});
d(Object,'hasOwn',(o,k)=>Object.prototype.hasOwnProperty.call(o,k));
d(Array.prototype,'findLast',function(f){for(let i=this.length-1;i>=0;i--)if(f(this[i],i,this))return this[i]});d(Array.prototype,'findLastIndex',function(f){for(let i=this.length-1;i>=0;i--)if(f(this[i],i,this))return i;return -1});
if(typeof Element!=='undefined')d(Element.prototype,'replaceChildren',function(){this.textContent='';this.append.apply(this,arguments)});
d(Promise,'allSettled',l=>Promise.all([...l].map(p=>Promise.resolve(p).then(value=>({status:'fulfilled',value}),reason=>({status:'rejected',reason})))));
if(typeof structuredClone==='undefined'){const c=(v,m)=>{if(v===null||typeof v!=='object')return v;if(m.has(v))return m.get(v);let o;if(v instanceof Date)o=new Date(v.getTime());else if(v instanceof RegExp)o=new RegExp(v);else if(v instanceof ArrayBuffer)o=v.slice(0);else if(ArrayBuffer.isView(v))o=new v.constructor(v);
else if(v instanceof Map){o=new Map;m.set(v,o);v.forEach((x,k)=>o.set(c(k,m),c(x,m)))}else if(v instanceof Set){o=new Set;m.set(v,o);v.forEach(x=>o.add(c(x,m)))}else if(v instanceof Error){o=new Error(v.message);o.name=v.name}else if(typeof ImageBitmap!=='undefined'&&v instanceof ImageBitmap)o=v;else{o=Array.isArray(v)?[]:{};m.set(v,o);for(const k of Object.keys(v))o[k]=c(v[k],m)}m.set(v,o);return o};globalThis.structuredClone=v=>c(v,new Map)}})();
`;
const V = path.join(__dirname, '../www/vendor'), SETS = [
  { n: 'محرّك PDF', d: path.join(V, 'pdfjs'), o: path.join(V, 'pdfjs/old'), f: ['pdf.min.js', 'pdf.worker.min.js'], fill: FILL },
  { n: 'مكتبة الحساب', d: V, o: path.join(V, 'old'), f: ['app', 'auth', 'firestore'].map(k => `firebase-${k}-compat.js`), fill: '' }];
if (process.argv[2] === '--check') {
  let no = 0; for (const s of SETS) { const j = JSON.parse(fs.readFileSync(path.join(s.o, 'SOURCE.json'), 'utf8')), bad = s.f.filter(f => !j[f] || j[f].from !== sha(path.join(s.d, f)) || j[f].old !== sha(path.join(s.o, f))); if (bad.length) no++; console.log(bad.length ? `✗ ${s.n}: النسخة القديمة مش من نفس الملفات: node tools/vendor-old.js ← ${bad}` : `✓ ${s.n}: النسخة القديمة من نفس ملفات الحديثة`) }
  process.exit(no ? 1 : 0) }
const e = process.env.ESB ? [process.env.ESB] : ['npx', '--yes', 'esbuild@0.25.12'];
for (const s of SETS) { const j = {}; fs.mkdirSync(s.o, { recursive: true });
  for (const f of s.f) { const o = path.join(s.o, f); execFileSync(e[0], [...e.slice(1), path.join(s.d, f), '--target=chrome74', '--minify-whitespace', '--charset=utf8', '--legal-comments=inline', '--log-level=error', '--outfile=' + o, '--allow-overwrite'], { stdio: 'inherit' }); if (s.fill) fs.writeFileSync(o, s.fill + fs.readFileSync(o, 'utf8')); j[f] = { from: sha(path.join(s.d, f)), old: sha(o) } }
  fs.writeFileSync(path.join(s.o, 'SOURCE.json'), JSON.stringify(j, null, 1) + '\n'); console.log('✓ ' + s.n, s.f.map(f => (fs.statSync(path.join(s.o, f)).size / 1024 | 0) + 'K').join(' · ')) }
