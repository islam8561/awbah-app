#!/usr/bin/env node
'use strict';
/* (بعد ١٨٢) اختبار فرق الساعة يوم تغيير التوقيت — من المراجعة المستقلة لنسخة ١٨٢ (Awbah-Time-Check.cjs) زي ما هو.
 * node tools/dst.js [www/index.html]      بيقرا دالة PT الفعلية ويقارن كل منطقة وقت بـUTC لـ٤٠٠ يوم. من غير شبكة ولا متصفح.
 * على ١٦٨ و١٨٢: ٤٨ غلطة. الشرط هنا صفر. والبيانات المحفوظة من نسخة قديمة في tools/dst-saved.js. */
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(process.argv[2] || 'www/index.html','utf8');
const start = html.search(/\bconst\s+PT\s*=/);
const end = html.search(/\bconst\s+qibla\s*=/);
if (start < 0 || end <= start) throw Error('لم أجد حدود دالة PT. راجع موضعها في نسخة المشروع.');
const kernel = new vm.Script(html.slice(start,end) + '\n PT');
const oldTZ = process.env.TZ;
const minute = 60000;
const day = 1440 * minute;
const names = ['fajr','sunrise','dhuhr','asr','maghrib','isha'];
const tests = [
 ['Africa/Cairo',30.0444,31.2357,{fajr:19.5,isha:17.5}],
 ['Africa/Cairo',30.0444,31.2357,{fajr:19.5,isha:17.5,adj:{fajr:2,isha:-1}}],
 ['Asia/Riyadh',24.7136,46.6753,{fajr:18.5,isha:0,ishaMin:90}],
 ['Europe/London',51.5074,-0.1278,{fajr:18,isha:17,asr:2}],
 ['Europe/Oslo',59.9139,10.7522,{fajr:18,isha:17}],
 ['America/New_York',40.7128,-74.006,{fajr:15,isha:15}],
 ['Asia/Jakarta',-6.2088,106.8456,{fajr:20,isha:18}],
 ['Asia/Karachi',24.8607,67.0011,{fajr:18,isha:18,asr:2,adj:Object.fromEntries(names.map(n=>[n,60]))}],
 ['Asia/Qatar',25.2854,51.531,{fajr:18,isha:0,ishaMin:90}]
];
const pad = n=>String(n).padStart(2,'0');
const wall = ms=>{const d=new Date(ms);return pad(d.getHours())+':'+pad(d.getMinutes())};
const calendar=Array.from({length:400},(_,i)=>{
  const d = new Date(Date.UTC(2026,11,22)+i*day);
  return [d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()];
});
function series(tz,lat,lon,opts) {
  process.env.TZ=tz;
  const PT=kernel.runInNewContext({}, {timeout:2000});
  return calendar.map(([y,m,d])=>{
    const res=PT(new Date(y,m,d),lat,lon,opts);
    return names.map(n=>res[n].getTime());
  });
}
let comparisons=0, errors=0, anchorErrors=0, printed=0;
try {
  process.env.TZ='Africa/Cairo';
  if(new Date(2027,3,30,0).getHours()!==1 || new Date(2027,3,30,12).getTimezoneOffset()!==-180)
    throw Error('بيانات التوقيت لا تطابق اختبار القاهرة في 30 أبريل 2027. راجع تحديث Node.js وقواعد المنطقة الزمنية.');
  for(const [tz,lat,lon,opts] of tests){
    const reference=series('UTC',lat,lon,opts);
    const actual=series(tz,lat,lon,opts);
    for(let i=0;i<calendar.length;i++){
      const [y,m,d]=calendar[i], date=y+'-'+pad(m+1)+'-'+pad(d);
      const wrong=names.filter((n,j)=>{
        comparisons++;
        return !Number.isFinite(actual[i][j]) || actual[i][j]!==reference[i][j];
      });
      if(wrong.length){
        errors+=wrong.length;
        if(printed++<12) console.error(tz,date,opts.adj?'adjusted':'default',wrong.join(','),'actual',actual[i].map(wall).join(' '),'expected',reference[i].map(wall).join(' '));
      }
      if(tz==='Africa/Cairo' && !opts.adj && date==='2027-04-30'){
        // Independent astronomical cross-check, Cairo sunrise and sunset rounded to minutes.
        const solar=[wall(actual[i][1]),wall(actual[i][4])].join(' ');
        if(solar!=='06:13 19:32'){
          anchorErrors++;
          console.error('Cairo sunrise/sunset',solar,'expected 06:13 19:32');
        }
      }
    }
  }
  console.log(JSON.stringify({comparisons,errors,anchorErrors}));
  if(errors || anchorErrors)process.exitCode=1;
} finally {
  if(oldTZ===undefined)delete process.env.TZ;
  else process.env.TZ=oldTZ;
}
