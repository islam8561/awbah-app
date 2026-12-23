/* كل جزء في التطبيق بيتستعمل زي أي حد: لمس حقيقي بإصبع وبإصبعين، كتابة، إلغاء، قفل وفتح، ملف بايظ، الهاتف بيرفض، نت مقطوع، يوم ورا يوم.
   كل ملف في tools/use/ جزء لوحده (المصحف، الختمة، قارئ PDF، المشاركة، النسخة النصية، رمضان…). اتعملت ٢٣ ديسمبر ٢٠٢٦ بعد ما طلع إن حوالي خُمس الكود
   ولا تجربة كانت بتشغّله، وكان فيه أخطاء موجودة من ١٦٨.
   node tools/use.js [أسماء بفاصلة]
   LOG=1 يطبع كل سطر · PAR=3 كام جزء مع بعض · WWW=فولدر نسخة قديمة من الصفحة (لمعرفة الخطأ من إمتى) · COVD=فولدر يسجّل السطور اللي اشتغلت
   CLK=2027-02-20T19:30:00+02:00 كل الأجزاء كأن دلوقتي الوقت ده (tools/upgrade/h.js) */
const{spawn}=require('child_process'),fs=require('fs'),path=require('path'),D=path.join(__dirname,'use');
const SLOW=['listen','ramadan','daily','ward-window','sebha','mushaf','adhkar'],PAR=+process.env.PAR||3,LIM=+process.env.LIM||240;
const all=fs.readdirSync(D).filter(f=>f.endsWith('.js')&&f!=='lib.js').map(f=>f.slice(0,-3)),want=process.argv[2]?process.argv[2].split(','):all;
const no=want.filter(n=>!all.includes(n));if(no.length){console.log('مفيش جزء اسمه: '+no.join('، ')+'\nالموجود: '+all.join('، '));process.exit(2)}
const Q=[...SLOW.filter(n=>want.includes(n)),...want.filter(n=>!SLOW.includes(n))];   /* الطويل الأول */
let ok=0,bad=0;const T0=Date.now();
const one=n=>new Promise(res=>{const t=Date.now(),c=spawn(process.execPath,[path.join(D,n+'.js')],{env:{...process.env,TMAX:String(LIM-10)}});let o='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);const k=setTimeout(()=>c.kill('SIGKILL'),LIM*1000);
  c.on('close',code=>{clearTimeout(k);const m=o.match(/== (\d+) ok · (\d+) fail/),g=m?+m[1]:0,f=m?+m[2]:0,s=Math.round((Date.now()-t)/1000),fine=m&&!f&&g>0&&code===0;ok+=g;if(!fine)bad+=f||1;
    console.log(`${fine?'✓':'✗'} ${n}: ${m?g+' سليم'+(f?'، '+f+' فشل':''):'ما كملش'} (${s}ث)`);if(process.env.LOG)console.log(o);else if(!fine)console.log(o.split('\n').filter(l=>/^✗|Error|CRASH|تسجيل السطور/.test(l)).slice(0,25).join('\n')||o.slice(-1500));res()})});
(async()=>{await Promise.all(Array.from({length:Math.min(PAR,Q.length)},async()=>{while(Q.length)await one(Q.shift())}));
  console.log(`== ${want.length} جزء · ${ok} تجربة سليمة · ${bad} فشل · ${Math.round((Date.now()-T0)/1000)} ثانية`);process.exit(bad?1:0)})();
