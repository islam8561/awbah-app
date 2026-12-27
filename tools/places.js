// node tools/places.js <EG.txt> — يبني www/data/places-eg.json من ملف GeoNames لمصر (CC BY 4.0):
// https://download.geonames.org/export/dump/EG.zip
// الاسم العربي منقول كما هو من المصدر. لو للمكان أكتر من اسم بنختار الأقرب للاسم اللاتيني المعتمد، ولو الاسم الوحيد بعيد عنه خالص بنسيبه من غير اسم.
// المكان اللي مالوش اسم عربي بيتكتب باسم فاضي عشان التطبيق ما ينسبش اللي جواه لقرية جنبه.
const fs = require('fs');
const AR = /^[\u0621-\u064a\u064b-\u0652 ()-]+$/, SKIP = new Set(['PPLH', 'PPLQ', 'PPLW', 'PPLCH']);
const clean = s => s.replace(/[\u064b-\u0652]/g, '').replace(/\s+/g, ' ').trim();
const latin = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f‘’'`]/g, '').replace(/\b(al|a[stdznrl]h?|ad?h|el)[\s-]+/g, '')
  .replace(/kh/g, 'x').replace(/sh/g, 'S').replace(/gh/g, 'G').replace(/th/g, 't').replace(/dh/g, 'd').replace(/ch/g, 'S').replace(/g/g, 'j')
  .replace(/h\b/g, '').replace(/[aeiouyw\s-]/g, '').replace(/(.)\1/g, '$1').replace(/v/g, 'f').replace(/p/g, 'b');
const MAP = { ب: 'b', ت: 't', ث: 't', ج: 'j', ح: 'h', خ: 'x', د: 'd', ذ: 'd', ر: 'r', ز: 'z', س: 's', ش: 'S', ص: 's', ض: 'd', ط: 't', ظ: 'z', غ: 'G', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h' };
const arab = s => clean(s).split(' ').map(w => w.replace(/^ال/, '').replace(/ه$/, '')).join('').replace(/./g, c => MAP[c] || '').replace(/(.)\1/g, '$1');
const dist = (a, b) => { let r = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++)n[j] = Math.min(n[j - 1] + 1, r[j] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = n } return r[b.length] };
const off = (n, l) => { const a = arab(n); return dist(a, l) / Math.max(a.length, l.length, 1) };
// عند التساوي: الاسم بأل، والكتابة بالهمزات والتاء المربوطة والياء
const spell = n => (/^ال/.test(n) ? 1 : 0) + (n.match(/[أإآؤئ]/g) || []).length + (n.match(/ة(?= |$)/g) || []).length + (n.match(/ي(?= |$)/g) || []).length;
// اسم موجود في المصدر، بس الترتيب التلقائي بيختار غيره
const FIX = { Suez: 'السويس', Cairo: 'القاهرة', Luxor: 'الأقصر', Hurghada: 'الغردقة', Būsh: 'ناصر' };
const out = [], bad = [];
for (const line of fs.readFileSync(process.argv[2], 'utf8').split('\n')) {
  const r = line.split('\t'); if (r[6] !== 'P' || SKIP.has(r[7])) continue;
  const l = latin(r[1]), names = [...new Set(r[3].split(',').map(s => s.trim()).filter(s => AR.test(s)).map(clean))].filter(s => s.length > 1 && s.length <= 40);
  names.sort((a, b) => off(a, l) - off(b, l) || spell(b) - spell(a) || a.length - b.length);
  // المدن والأسماء الإنجليزية (Cairo، Suez) اسمها العربي مش قريب من اللاتيني، فالفحص مش بينطبق عليها
  const eng = +r[14] > 0 || /^[\x20-\x7e]+$/.test(r[1]);
  let n = FIX[r[1]] || names[0] || ''; if (n && !eng && off(n, l) > .5) { bad.push(r[1] + ' = ' + n); n = '' }
  // نصف قطر تقريبي بالمتر للمدن: كثافة ١٠ آلاف في الكيلو المربع، بحد أقصى ٤ كم
  const pop = +r[14] || 0, rad = pop >= 15000 ? Math.min(4000, Math.round(Math.sqrt(pop / 1e4 / Math.PI) * 1000)) : 0;
  out.push([n, Math.round(r[4] * 1e3), Math.round(r[5] * 1e3), ...(rad ? [rad] : [])])
}
out.sort((a, b) => a[1] - b[1] || a[2] - b[2] || (a[0] < b[0] ? -1 : 1));
fs.writeFileSync('www/data/places-eg.json', JSON.stringify({ src: 'GeoNames.org, CC BY 4.0', p: out }));
console.log(out.length, 'مكان،', out.filter(x => x[0]).length, 'باسم عربي،', bad.length, 'اسم بعيد اتساب');
if (process.argv[3]) console.log(out.filter(x => x[3]).sort((a, b) => b[3] - a[3]).map(x => x[0] || '؟').join('، '));
if (process.argv[3]) console.log(bad.filter((_, i) => i % Math.ceil(bad.length / 40) === 0).join('\n'));
