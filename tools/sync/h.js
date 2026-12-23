// أدوات تجارب المزامنة (tools/sync/run.sh): سيرفر محلي للتطبيق موصّل على محاكي Firebase، و«هاتف» بإضافات أندرويد مزيّفة
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const FS=+process.env.FS_PORT||8093,AU=+process.env.AU_PORT||9103,NEW=path.join(__dirname,'../../www'),OLD=process.env.OLD||'';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.pdf':'application/pdf','.woff2':'font/woff2','.ttf':'font/ttf'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
setTimeout(()=>{console.log('✗ TIMEOUT: التجربة عدّت الوقت');process.exit(2)},+(process.env.TMAX||100)*1000).unref();
process.on('unhandledRejection',e=>{console.log('✗ CRASH '+String(e&&e.message||e).split('\n').slice(0,4).join(' | '));process.exit(3)});
let pass=0,fail=0;
const ok=(c,t,x)=>{if(c){pass++;console.log('✓ '+t)}else{fail++;console.log('✗ '+t+(x!==undefined?' → '+(typeof x==='string'?x:JSON.stringify(x)):''))}return !!c};
const done=()=>{console.log(`== ${pass} ok · ${fail} fail`);process.exit(fail?1:0)};
const until=async(f,ms=12000)=>{const t=Date.now();let v;while(Date.now()-t<ms){try{v=await f()}catch(e){v=null}if(v)return v;await sleep(200)}return v};
/* نفس ملفات التطبيق، وبس بيتزوّد: Firestore وAuth على المحاكي، و__ev جوّه سكوب التطبيق (قبل القوس الأخير) */
const EMU=`\n;{const o=firebase.initializeApp.bind(firebase);firebase.initializeApp=(c,n)=>{c={...c,projectId:'demo-awbah'};const a=n?o(c,n):o(c);a.auth().useEmulator('http://127.0.0.1:${AU}',{disableWarnings:true});a.firestore().useEmulator('127.0.0.1',${FS});return a}}`;
const serve=(root,extra={})=>new Promise(res=>{const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';
    const f=path.join(root,p),t=MIME[path.extname(p)]||'application/octet-stream';if(extra[p]){r.writeHead(200,{'Content-Type':t});return r.end(extra[p])}
    if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
    let b=fs.readFileSync(f);if(p==='/index.html'){const h=b.toString('utf8'),i=h.lastIndexOf('}\n</script>');b=h.slice(0,i)+'\nwindow.__ev=s=>eval(s);\n'+h.slice(i)}
    if(p==='/vendor/firebase-firestore-compat.js')b=b.toString('utf8')+EMU;r.writeHead(200,{'Content-Type':t});r.end(b)});
  s.listen(0,()=>res(`http://127.0.0.1:${s.address().port}/index.html`))});
const STUB=()=>{const P={};const mk=name=>new Proxy({}, {get:(_,k)=>{if(k==='then'||typeof k!=='string')return undefined;if(k==='addListener')return()=>Promise.resolve({remove(){}});
    const R=(window.__R||{})[name+'.'+k];if(R)return a=>R(a);if(k==='getPending')return()=>Promise.resolve({notifications:[]});if(/^(check|request)Permissions$/.test(k))return()=>Promise.resolve({display:'granted',location:'granted'});return()=>Promise.resolve({})}});
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',isPluginAvailable:()=>true,Plugins:new Proxy({}, {get:(_,n)=>typeof n==='string'?(P[n]=P[n]||mk(n)):undefined}),registerPlugin:n=>P[n]=P[n]||mk(n),convertFileSrc:s=>s};window.confirm=()=>true};
const base={onb1:'1',bat1:'1',wnSeen:'9999',dySeen:'2099-01-01',upLater:'9999999999999',wfAt:'9999999999999'};
/* هاتف جديد: ls اللي متسجّل عليه، who حساب جوجل المزيّف (وx.as بتغيّره على نفس الهاتف). signIn(جواب سؤال «السجلات دي بتاعة مين؟»: merge أو swap أو '' للإلغاء)،
   وx.ask = نص السؤال لو ظهر */
const phone=async(b,url,who,ls={},init='')=>{const ctx=await b.newContext({viewport:{width:390,height:800},locale:'ar-EG',timezoneId:'Africa/Cairo'});
  await ctx.route(u=>!/^(127\.0\.0\.1|localhost)$/.test(new URL(u).hostname)&&/^http/.test(u.toString()),r=>r.abort());
  const p=await ctx.newPage(),errs=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>{if(!/sessionStorage/.test(e.message))errs.push('PE '+e.message+' '+String(e.stack||'').split('\n').slice(1,3).join(' '))});/* سلام الختام لقناة Firestore (TYPE=terminate) لما المحاكي يكون قفلها قبلها بيرد 400، على أي نسخة من التطبيق، وبيبان أكتر والجهاز مزحوم */p.on('console',m=>{if(m.type()==='error'&&!/net::|404/.test(m.text())&&!/Firestore\/(Write|Listen)\/channel\?.*TYPE=terminate/.test(m.location().url||''))errs.push('CE '+m.text().slice(0,300))});
  await p.addInitScript(STUB);await p.addInitScript(`window.__R={'FirebaseAuthentication.signInWithGoogle':()=>window.__cancel?Promise.reject(new Error('canceled')):Promise.resolve({credential:{idToken:(w=>JSON.stringify({sub:'g-'+w,email:w+'@example.com',email_verified:true}))(sessionStorage.__who||'${who}')}})};${init}`);
  await p.addInitScript(l=>{if(!sessionStorage.__ls){sessionStorage.__ls='1';for(const k in l)if(localStorage.getItem(k)===null)localStorage.setItem(k,typeof l[k]==='string'?l[k]:JSON.stringify(l[k]))}},{...base,...ls});
  await p.goto(url);await p.waitForFunction(()=>window.__ev);await sleep(1500);
  const x={ctx,p,errs,ev:s=>p.evaluate(c=>window.__ev(c),s),js:async s=>JSON.parse(await p.evaluate(c=>JSON.stringify(window.__ev(c)),s)),uid:()=>p.evaluate(()=>localStorage.syncUid||''),
    ask:'',as:w=>p.evaluate(w=>{sessionStorage.__who=w},w),
    signIn:async(a='merge')=>{x.ask='';await p.evaluate(()=>{location.hash='#settings'});await sleep(400);await p.evaluate(()=>document.querySelector('[data-syin]').click());
      await until(async()=>await x.uid()||(x.ask=await p.evaluate(()=>{const o=document.getElementById('acOv');return o&&!o.hidden?o.innerText:''})),15000);
      if(x.ask){await p.evaluate(a=>document.querySelector('#acOv [data-ac="'+a+'"]').click(),a);if(!a){await sleep(1500);return x.uid()}}
      const u=await until(()=>x.uid(),15000);await p.waitForFunction(()=>window.__ev);await sleep(2500);return u},
    signOut:async()=>{await p.evaluate(()=>{location.hash='#settings'});await sleep(300);await p.evaluate(()=>document.querySelector('[data-syout]').click());await until(async()=>!(await x.uid()),15000);await p.waitForFunction(()=>window.__ev);await sleep(2000)},
    /* التطبيق اتقفل واتفتح (في الـclosed الشغل اللي بيحصل وهو مقفول) */
    reopen:async closed=>{await p.goto(url.replace('index.html','closed.none')).catch(()=>{});if(closed)await closed();await p.goto(url);await p.waitForFunction(()=>window.__ev);await sleep(4500)}};
  return x};
/* اللي على السيرفر فعلًا، من غير التطبيق */
const REST=`http://127.0.0.1:${FS}/v1/projects/demo-awbah/databases/(default)/documents/users/`,AD={headers:{Authorization:'Bearer owner'}};
const docs=async u=>{const o=[];for(const c of ['days','subs','alarms','notes','config']){const j=await(await fetch(`${REST}${u}/${c}?pageSize=300`,AD)).json();(j.documents||[]).forEach(d=>o.push(c+'/'+d.name.split('/').pop()))}return o};
const val=v=>'integerValue'in v?+v.integerValue:'doubleValue'in v?v.doubleValue:'stringValue'in v?v.stringValue:'booleanValue'in v?v.booleanValue:'nullValue'in v?null:'arrayValue'in v?(v.arrayValue.values||[]).map(val):Object.fromEntries(Object.entries((v.mapValue||{}).fields||{}).map(([k,x])=>[k,val(x)]));
const doc=async(u,p)=>{const r=await fetch(REST+u+'/'+p,AD);return r.ok?val({mapValue:{fields:(await r.json()).fields}}):null};
/* كل اللي في الحساب على السيرفر كنص، عشان ندوّر فيه على علامة */
const dump=async u=>{let o='';for(const c of ['days','subs','alarms','notes','config'])o+=await(await fetch(`${REST}${u}/${c}?pageSize=300`,AD)).text();return o};
const users=async()=>((await(await fetch(`http://127.0.0.1:${AU}/identitytoolkit.googleapis.com/v1/projects/demo-awbah/accounts:query`,{method:'POST',headers:{...AD.headers,'Content-Type':'application/json'},body:'{}'})).json()).userInfo||[]).map(u=>u.localId);
const note=(t,x)=>`{title:'${t}',st:'todo',kind:'فيديو',t:'2026-12-01T00:00:00.000Z'${x||''}}`;
module.exports={chromium,sleep,ok,done,until,serve,phone,docs,doc,dump,users,note,STUB,base,NEW,OLD};
