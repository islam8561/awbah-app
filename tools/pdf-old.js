/* محرّك PDF لهاتف مكوّن العرض فيه أقدم من ٨٥ (1.1.1): نفس www/vendor/pdfjs بالظبط (ومعاه التصليح العربي)، بس مكتوب بعلامات أقدم.
   node tools/pdf-old.js          بيعمل www/vendor/pdfjs/old من جديد. محتاج esbuild: ESB=مسار، أو npx --yes esbuild@0.25.12
   node tools/pdf-old.js --check  بيتأكد إن النسخة القديمة من نفس الملفات الحالية (بتشتغل على GitHub) */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), sha = f => require('crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const D = path.join(__dirname, '../www/vendor/pdfjs'), F = ['pdf.min.js', 'pdf.worker.min.js'], T = path.join(D, 'old/SOURCE.json');
if (process.argv[2] === '--check') { const j = JSON.parse(fs.readFileSync(T, 'utf8')), bad = F.filter(f => j[f].from !== sha(path.join(D, f)) || j[f].old !== sha(path.join(D, 'old', f))); console.log(bad.length ? '✗ vendor/pdfjs/old مش من نفس الملفات: node tools/pdf-old.js ← ' + bad : '✓ محرّك PDF القديم من نفس ملفات الحديث'); process.exit(bad.length ? 1 : 0) }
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
fs.mkdirSync(path.join(D, 'old'), { recursive: true }); const j = {}, e = process.env.ESB ? [process.env.ESB] : ['npx', '--yes', 'esbuild@0.25.12'];
for (const f of F) { const o = path.join(D, 'old', f); execFileSync(e[0], [...e.slice(1), path.join(D, f), '--target=chrome74', '--minify-whitespace', '--charset=utf8', '--legal-comments=inline', '--log-level=error', '--outfile=' + o, '--allow-overwrite'], { stdio: 'inherit' }); fs.writeFileSync(o, FILL + fs.readFileSync(o, 'utf8')); j[f] = { from: sha(path.join(D, f)), old: sha(o) } }
fs.writeFileSync(T, JSON.stringify(j, null, 1) + '\n'); console.log('✓ اتعمل', F.map(f => (fs.statSync(path.join(D, 'old', f)).size / 1024 | 0) + 'K').join(' · '));
