// نص كتاب PDF زي ما التطبيق بيطلّعه بالظبط (نفس دوال القارئ من www/index.html، مش نسخة منها)
//   node tools/pdftext.js كتاب.pdf            ← كل الصفحات، سطر سطر (زي «نسخ» في القارئ)
//   node tools/pdftext.js كتاب.bin 12         ← صفحة ١٢ بس (أو 3-7 لمدى)
//   node tools/pdftext.js كتاب.pdf 12 --dump  ← ومعاها عناصر pdf.js الخام (النص، x، العرض، y، الارتفاع)
//   node tools/pdftext.js كتاب.pdf 12 --png out.png ← ومعاها صورة الصفحة للمقارنة
// أول سطر لكل صفحة: {"flip":…,"bad":…} = حكم lbPageFlip (مقلوبة؟ / غير موثوقة → التحديد مقفول)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const PDF = args.find(a => !a.startsWith('--') && !/^\d+(-\d+)?$/.test(a));
if (!PDF) { console.error('الاستخدام: node tools/pdftext.js <ملف.pdf|.bin> [صفحة|من-إلى] [--dump] [--png ملف]'); process.exit(1); }
const rng = (args.find(a => /^\d+(-\d+)?$/.test(a)) || '').split('-').map(Number);
const DUMP = args.includes('--dump'), PNG = args.includes('--png') ? args[args.indexOf('--png') + 1] : null;
const WWW = path.join(__dirname, '..', 'www');
const src = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
function fn(name) { const i = src.indexOf('function ' + name + '('); if (i < 0) return ''; let d = 0, j = src.indexOf('{', i);
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}') { d--; if (!d) return src.slice(i, k + 1); } } }
const FNS = ['lbLineText', 'lbRowY', 'lbMkStr', 'lbIsMk', 'lbMergeMarks', 'lbJoinItems', 'lbClean', 'lbArScore', 'lbWScore', 'lbPageFlip', 'lbFixOrder', 'lbLineModel', 'normAr', 'arPdfFix'];
const miss = FNS.filter(n => !fn(n));
if (miss.length) console.error('تنبيه: الدوال دي مش موجودة في index.html (اتغيّر اسمها؟) — النتيجة ممكن تبقى غلط: ' + miss.join('، '));
const code = FNS.map(fn).join('\n') + '\n' + ['LBDIAC', 'ARSTOP', 'ARSTOPRE', 'ARWS'].map(n => { const m = src.match(new RegExp('const ' + n + '=.*\\n')); return m ? m[0].replace('const ', 'window.') : ''; }).join('');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.route('http://t/**', r => { const u = r.request().url().slice(9);
    if (u === 'index.html') return r.fulfill({ body: '<html><script src="vendor/pdfjs/pdf.min.js"></script></html>', contentType: 'text/html' });
    r.fulfill({ body: fs.readFileSync(u === 'doc.pdf' ? PDF : path.join(WWW, u)), contentType: u.endsWith('.js') ? 'text/javascript' : 'application/pdf' }); });
  await p.goto('http://t/index.html');
  const res = await p.evaluate(async ([code, r0, r1, dump, png]) => {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js';
    (0, eval)('var LB=window.__LB={};' + code.replace(/^function (\w+)/gm, 'window.$1=function $1'));
    const d = await pdfjsLib.getDocument({ url: 'http://t/doc.pdf' }).promise, out = [];
    const a = r0 || 1, z = r1 || r0 || d.numPages; let img = null;
    for (let n = a; n <= Math.min(z, d.numPages); n++) {
      const pg = await d.getPage(n), tc = await pg.getTextContent(), L = window.__LB;
      L.items = tc.items; L.vp = pg.getViewport({ scale: 1.5 }); L.flip = false;
      const f = lbPageFlip(); L.flip = f.flip;
      out.push('===== صفحة ' + n + ' ' + JSON.stringify(f));
      if (dump) out.push(tc.items.filter(i => i.str).map(i => JSON.stringify(i.str) + ' x=' + i.transform[4].toFixed(1) + ' w=' + i.width.toFixed(1) + ' y=' + i.transform[5].toFixed(1) + ' h=' + (i.height || 0).toFixed(1)).join('\n'), '-----');
      lbLineModel().forEach(l => out.push(normAr(l.text)));
      if (png && n === a) { const c = document.createElement('canvas'); c.width = L.vp.width; c.height = L.vp.height;
        await pg.render({ canvasContext: c.getContext('2d'), viewport: L.vp }).promise; img = c.toDataURL('image/png').split(',')[1]; }
    }
    return { out, img, pages: d.numPages };
  }, [code, rng[0] || 0, rng[1] || 0, DUMP, !!PNG]);
  console.log(res.out.join('\n'));
  if (PNG && res.img) { fs.writeFileSync(PNG, Buffer.from(res.img, 'base64')); console.error('صورة الصفحة: ' + PNG); }
  console.error('عدد الصفحات: ' + res.pages);
  await b.close();
})();
