/* مقارنة بالصورة مع نسخة سابقة: كل الشاشات والنوافذ (قايمة looks.js) بنفس البيانات ونفس الساعة، والقديم جنب الجديد.
   node tools/pics.js <كوميت أو فولدر www قديم> [عرض=390] [حجم الخط=100] [m|f]      ONLY=كلمة لشاشة واحدة
   قبل أي بناء: مرة على 390 100 m، ومرة على 320 130 f (أصغر شاشة بأكبر خط، ومنها طلعت الكلمات المقسومة بعد ١٨٣).
   الناتج في OUT (الافتراضي tools/shots/pics): 01.png و02.png… فيها الحتت اللي اتغيّرت بس: القديم شمال والجديد يمين.
   مفيش نجاح وفشل: العين هي اللي بتحكم. أي فرق مش مقصود = خطأ. */
const fs=require('fs'),path=require('path'),os=require('os'),{execSync}=require('child_process');
const H=require('./upgrade/h.js'),{SC,SEED,PHONE,books,extras}=require('./looks.js');
const [,,REF,W0,S0,AD]=process.argv,W=+W0||390,UISC=+S0||100,ONLY=process.env.ONLY||'',OUT=process.env.OUT||path.join(__dirname,'shots','pics');
if(!REF){console.log('node tools/pics.js <كوميت أو فولدر www قديم> [عرض] [حجم] [m|f]');process.exit(2)}
let old=REF;if(!fs.existsSync(path.join(REF,'index.html'))){const d=fs.mkdtempSync(path.join(os.tmpdir(),'pics-'));execSync(`git archive ${/^[\w./-]+$/.test(REF)?REF:'HEAD'} www | tar -x -C ${d}`,{cwd:path.join(__dirname,'..')});old=path.join(d,'www')}
/* الساعة بتمشي من وقت ثابت (البيانات بتستنى Date.now)، والعشوائي نفسه في الاتنين */
const CLK=`;(()=>{const D=Date,T=new D('2026-12-23T12:00:00+02:00').getTime(),t0=D.now(),N=()=>T+D.now()-t0;window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(N())}static now(){return N()}};let r=7;Math.random=()=>{r=(r*16807)%2147483647;return r/2147483647}})();`;
const file=n=>n.replace(/[^\u0600-\u06FFA-Za-z0-9]+/g,'-')+'.png';
(async()=>{const t0=Date.now(),b=await H.chromium.launch(),names=[];
  const shoot=async(www,dir)=>{fs.mkdirSync(dir,{recursive:true});fs.readdirSync(dir).forEach(f=>f.endsWith('.png')&&fs.unlinkSync(path.join(dir,f)));
    await Promise.all([1,2,3,4].map(async part=>{const sv=await H.serve(www,0,extras()),{p,ctx}=await H.open(b,sv.url,{w:W,h:900,init:PHONE+CLK,ls:{...H.base,ui:{addr:AD==='f'?'f':'m',nm:AD==='f'?'أمل':'أحمد',dy:0,dyw:'off',theme:'awbah',nisa1:1,brand1:1,font3:1,sc:UISC},dySeen:'2099-01-01',geoLater:'9999999999999',wnSeen:'9999'}});
      await H.sleep(1200);await p.ev(SEED).catch(()=>0);await p.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}html{scroll-behavior:auto!important}#toast{display:none!important}'});
      const step=async(name,code,w,cl)=>{await p.ev(`(()=>{try{${/^\(|^[a-zA-Z$]/.test(code)?'return '+code.replace(/;1$/,''):code}}catch(e){return 'ERR '+e.message}})()`);await H.sleep(w||300);if(!names.includes(name))names.push(name);
        if(!ONLY||name.includes(ONLY))await p.screenshot({path:path.join(dir,file(name)),fullPage:!(await p.evaluate(()=>document.documentElement.classList.contains('ovl')))});if(cl)await p.ev(`(()=>{try{${cl}}catch(e){}return 1})()`)};
      for(const[g,name,code,w,cl]of SC)if(g===part)await(name==='كتاب أوبة'?books(p,step):step(name,code,w,cl));await ctx.close();sv.close()}))};
  await Promise.all([shoot(old,path.join(OUT,'old')),shoot(H.NEW,path.join(OUT,'new'))]);
  const pg=await(await b.newContext()).newPage();await pg.evaluate(()=>{window.T=[]});let same=0,diff=0,sheet=0;fs.readdirSync(OUT).forEach(f=>/^\d+\.png$/.test(f)&&fs.unlinkSync(path.join(OUT,f)));
  const flush=async()=>{const d=await pg.evaluate(()=>{if(!T.length)return'';const col=[[],[]],hh=[0,0];for(const c of T){const k=hh[0]<=hh[1]?0:1;col[k].push([c,hh[k]]);hh[k]+=c.height+14}const w=T[0].width,o=document.createElement('canvas');o.width=w*2+20;o.height=Math.max(...hh);const x=o.getContext('2d');x.fillStyle='#003';x.fillRect(0,0,o.width,o.height);for(const k of[0,1])for(const[c,y]of col[k])x.drawImage(c,k*(w+20),y);window.T=[];return o.toDataURL('image/png').slice(22)});
    if(d)fs.writeFileSync(path.join(OUT,String(++sheet).padStart(2,'0')+'.png'),Buffer.from(d,'base64'))};
  const rd=(k,n)=>{try{return fs.readFileSync(path.join(OUT,k,file(n)),'base64')}catch(e){return''}};
  for(const n of names){const A=rd('old',n),B=rd('new',n);if(!B)continue;if(!A){console.log('+ '+n+': مش موجودة في القديم');continue}
    const r=await pg.evaluate(async([a,c,n])=>{const L=async s=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);return{k,d:x.getImageData(0,0,i.width,i.height).data}};
      const A=await L(a),B=await L(c),w=A.k.width,h=Math.min(A.k.height,B.k.height);let px=0,y0=-1,y1=0;for(let y=0;y<h;y++){let k=0;for(let i=y*w*4,e=i+w*4;i<e;i+=4)if(Math.abs(A.d[i]-B.d[i])>24||Math.abs(A.d[i+1]-B.d[i+1])>24||Math.abs(A.d[i+2]-B.d[i+2])>24)k++;if(k){px+=k;if(y0<0)y0=y;y1=y}}
      const dh=B.k.height-A.k.height;if(y0<0&&!dh)return null;if(y0<0)y0=h;if(dh)y1=Math.max(A.k.height,B.k.height);y0=Math.max(0,y0-24);const H0=Math.min(900,Math.max(30,y1+24-y0)),o=document.createElement('canvas');o.width=w*2+8;o.height=H0+22;const x=o.getContext('2d');x.fillStyle='#c00';x.fillRect(0,0,o.width,o.height);x.fillStyle='#fff';x.font='15px sans-serif';x.direction='rtl';x.fillText(n+'  ·  من '+y0,o.width-6,16);x.drawImage(A.k,0,y0,w,H0,0,22,w,H0);x.drawImage(B.k,0,y0,w,H0,w+8,22,w,H0);T.push(o);
      return{p:+(100*px/(w*h)).toFixed(2),dh,t:T.reduce((s,c)=>s+c.height+14,0)}},[A,B,n]);
    if(!r){same++;continue}diff++;console.log(`≠ ${n}: ${r.p}٪${r.dh?` · الطول ${r.dh>0?'+':''}${r.dh}px`:''} → ${String(sheet+1).padStart(2,'0')}.png`);if(r.t>4200)await flush()}
  await flush();await b.close();console.log(`== ${W}px · ${UISC}٪ · زي ما هي ${same} · فيها فرق ${diff} · ${OUT} · ${Math.round((Date.now()-t0)/1000)} ث`);process.exit(0)})();
