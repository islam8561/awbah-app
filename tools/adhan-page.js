#!/usr/bin/env node
/* (بعد ١٨٢) الأذان والتطبيق مفتوح: صوت واحد بس. خدمة أندرويد بتبدأ بعد لحظة، والصفحة كانت بتشغّل صوتها فوقها في اللحظة دي وبعدين تسيب
   الصوت من تحت الخدمة. وأذان المستخدم أوقفه ما يرجعش من الأول.   node tools/adhan-page.js [كوميت قديم للمقارنة] */
const H=require('./sync/h.js'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');const {ok,done,sleep}=H;
/* st = رد الخدمة بعد المدة دي من طلب التشغيل */
const INIT=`(()=>{const N=window.__N={play:0,ask:0,mark:0,t:0,mode:''};HTMLMediaElement.prototype.play=function(){N.play++;return Promise.resolve()};
 const st=()=>{const d=N.t?Date.now()-N.t:-1;const o={playing:false,at:0,call:N.mode==='call',duck:false,done:N.mode==='ended'?N.at:0};if(N.mode==='late'&&d>700)o.playing=true;if(N.mode==='quick'&&d>500)o.done=N.at;return Promise.resolve(o)};
 Object.assign(window.__R,{'AwbahNative.adhanState':st,'AwbahNative.adhanPlay':a=>{N.ask++;N.t=Date.now();return Promise.resolve({playing:false,fb:N.mode==='fb'})},'AwbahNative.adhanMark':()=>{N.mark++;return Promise.resolve()},'AwbahNative.silent':()=>Promise.resolve({silent:false,muteUntil:0})})})()`;
const CASES=[['late','الخدمة بدأت بعد ٠٫٧ ثانية',0,1],['fb','أندرويد رفض الخدمة وبعت الإشعار بصوته',0,1],['ended','الأذان ده خلص أو المستخدم أوقفه قبل كده',0,0],['quick','المستخدم أوقفه من الإشعار بسرعة',0,1],['call','جوّه مكالمة',0,0],['close','المستخدم قفل شاشة الأذان قبل ما الخدمة ترد',0,1],['dead','الخدمة ما قامتش خالص: الصفحة هي اللي تأذّن',1,1]];
(async()=>{let root=H.NEW;if(process.argv[2]){root=fs.mkdtempSync(path.join(os.tmpdir(),'ad-'));fs.cpSync(H.NEW,root,{recursive:true});fs.writeFileSync(root+'/index.html',execFileSync('git',['-C',__dirname,'show',process.argv[2]+':www/index.html'],{maxBuffer:1e8}))}
 const u=await H.serve(root),b=await H.chromium.launch(),x=await H.phone(b,u,'adhan',{},INIT);
 for(const [m,t,plays,asks] of CASES){await x.ev(`(()=>{stopAdhan();$('#alOv').hidden=true;const T=ptimes(today());Object.assign(__N,{play:0,ask:0,mark:0,t:0,mode:'${m}',at:T.dhuhr.getTime()});window.__p=prayerAdhan('dhuhr',today(),T);return 1})()`);
  if(m==='close'){await sleep(400);await x.ev(`($('#alOv').hidden=true,1)`)}await sleep(3800);const N=await x.js('__N'),s=N.play;ok((plays?s===1:s===0)&&N.ask===asks,t,{play:N.play,ask:N.ask})}
 ok(!x.errs.length,'مفيش أخطاء',x.errs);await b.close();if(root!==H.NEW)fs.rmSync(root,{recursive:true,force:true});done()})();
