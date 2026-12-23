/* (٢٣ ديسمبر ٢٠٢٦) إيه اللي ولا تجربة عدّت عليه في www/index.html: هناك بتستخبى الأخطاء («آية اليوم» كانت بتقع ومحدش شاف، لأن مفيش تجربة بتفتحها).
     COVD=/tmp/cov node tools/regress.js ; COVD=/tmp/cov node tools/robot.js …     أي تجربة مبنية على tools/upgrade/h.js
     node tools/cover.js /tmp/cov [أقل طول، ٦٠] [كوميت]      مع كوميت: السطور اللي اتغيّرت من بعده بس */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),D=process.argv[2],MIN=+process.argv[3]||60,REF=process.argv[4]||'';
const h=fs.readFileSync(path.join(__dirname,'../www/index.html'),'utf8'),a=h.lastIndexOf('<script>')+8,C=h.slice(a,h.lastIndexOf('}\n</script>')),HIT=Buffer.alloc(C.length);let n=0;
for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.bin'))){const b=fs.readFileSync(path.join(D,f));if(b.length!==C.length){console.log('! '+f+' من نسخة تانية من الصفحة، اتساب');continue}n++;for(let i=0;i<b.length;i++)if(b[i])HIT[i]=1}
const L0=h.slice(0,a).split('\n').length;let CH=null;if(REF){CH=new Set();for(const m of execFileSync('git',['-C',path.join(__dirname,'..'),'diff','-U0',REF,'--','www/index.html'],{maxBuffer:1e9}).toString().matchAll(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/gm))for(let i=0;i<(m[2]===undefined?1:+m[2]);i++)CH.add(+m[1]+i)}
const out=[];let ln=L0,run=null,miss=0;for(let i=0;i<=C.length;i++){const z=i<C.length&&!HIT[i]&&C[i]!=='\n';if(z){if(!run)run={l:ln,s:i};run.e=i+1}else if(run){const t=C.slice(run.s,run.e).trim();if(t.replace(/[\s;{}()]/g,'').length>=3){miss+=t.length;if(t.length>=MIN&&(!CH||CH.has(run.l)))out.push([run.l,t])}run=null}if(C[i]==='\n')ln++}
for(const[l,t]of out)console.log(l+': '+t.replace(/\s+/g,' ').slice(0,+process.env.CUT||170));
console.log(`== ${n} ملف · ${(100-miss/C.length*100).toFixed(1)}٪ من الكود اشتغل · ${out.length} حتة ما اشتغلتش${REF?' من اللي اتغيّر بعد '+REF:''} (٦٠ حرف أو أكتر)`);
