/* ملف قواعد التوقيت بتاع أندرويد (bionic وlibcore بيقروه): «tzdata2026f»، وبعده فهرس ٥٢ بايت لكل منطقة مترتّبة، وبعده ملفات TZif نفسها، وبعدهم zone.tab (أندرويد ١٠ و١١ بيرفضوا الملف لو آخره مفيهوش حاجة).
   من قواعد التوقيت اللي على الجهاز اللي التجربة شغالة عليه. ‏run.js بيحطه على هاتف وهمي قديم، فيبقى زي هاتف حقيقي اتحدّث ومكوّن العرض فيه لأ.
   node tools/device/tzdata.js ملف */
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os'), Z = '/usr/share/zoneinfo/tzdata.zi';
module.exports = f => {
  const v = /version (\d{4}[a-z])/.exec(fs.readFileSync(Z, 'utf8'))[1], d = fs.mkdtempSync(path.join(os.tmpdir(), 'tz-')), L = [];
  execFileSync('zic', ['-b', 'fat', '-d', d, Z], { stdio: ['ignore', 'ignore', 'pipe'] });      /* fat: أندرويد القديم بيقرا التغييرات المكتوبة بس، مش قاعدة آخر الملف */
  (function walk(p) { for (const e of fs.readdirSync(path.join(d, p), { withFileTypes: true })) { const q = p ? p + '/' + e.name : e.name; if (e.isDirectory()) walk(q); else L.push([q, fs.readFileSync(path.join(d, q))]) } })('');
  L.sort((a, b) => a[0] < b[0] ? -1 : 1); const h = Buffer.alloc(24), I = Buffer.alloc(52 * L.length); let o = 0;
  L.forEach(([n, b], i) => { I.write(n, i * 52, 39, 'latin1'); I.writeInt32BE(o, i * 52 + 40); I.writeInt32BE(b.length, i * 52 + 44); o += b.length });
  h.write('tzdata' + v, 0, 11, 'latin1'); h.writeInt32BE(24, 12); h.writeInt32BE(24 + I.length, 16); h.writeInt32BE(24 + I.length + o, 20);
  fs.writeFileSync(f, Buffer.concat([h, I, ...L.map(x => x[1]), fs.readFileSync('/usr/share/zoneinfo/zone.tab')])); fs.rmSync(d, { recursive: true }); return v };
if (require.main === module) console.log(module.exports(process.argv[2]));
