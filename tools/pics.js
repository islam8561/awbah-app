/* مقارنة بالصورة مع نسخة سابقة: كل الشاشات والنوافذ (قايمة looks.js) بنفس البيانات ونفس الساعة، والقديم جنب الجديد.
   node tools/pics.js <كوميت أو فولدر www قديم> [عرض=390] [حجم الخط=100] [m|f]      ONLY=كلمة لشاشة واحدة
   قبل أي بناء: مرة على 390 100 m، ومرة على 320 130 f (أصغر شاشة بأكبر خط، ومنها طلعت الكلمات المقسومة بعد ١٨٣).
   الناتج في OUT (الافتراضي tools/shots/pics): 01.png و02.png… فيها كل الحتت اللي اتغيّرت: القديم شمال والجديد يمين. SHOOT=0 يقارن الصور الموجودة تاني من غير تصوير.
   الصفحة بتتقسم سطور، وكل سطر بيتقارن بنظيره حتى لو نزل لتحت، والفرق اللي اتعرض مرة ما بيتكررش في الشاشات اللي بعدها.
   مفيش نجاح وفشل: العين هي اللي بتحكم. أي فرق مش مقصود = خطأ. */
const fs=require('fs'),path=require('path'),os=require('os'),{execSync}=require('child_process');
const H=require('./upgrade/h.js'),{SC,SEED,PHONE,books,extras}=require('./looks.js');
const [,,REF,W0,S0,AD]=process.argv,W=+W0||390,UISC=+S0||100,ONLY=process.env.ONLY||'',OUT=process.env.OUT||path.join(__dirname,'shots','pics');
if(!REF){console.log('node tools/pics.js <كوميت أو فولدر www قديم> [عرض] [حجم] [m|f]');process.exit(2)}
let old=REF,TMP='';if(process.env.SHOOT!=='0'&&!fs.existsSync(path.join(REF,'index.html'))){const d=fs.mkdtempSync(path.join(os.tmpdir(),'pics-'));TMP=d;execSync(`git archive ${/^[\w./-]+$/.test(REF)?REF:'HEAD'} www | tar -x -C ${d}`,{cwd:path.join(__dirname,'..')});old=path.join(d,'www')}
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
  if(process.env.SHOOT!=='0')await Promise.all([shoot(old,path.join(OUT,'old')),shoot(H.NEW,path.join(OUT,'new'))]);else for(const x of SC)if(!names.includes(x[1]))names.push(x[1]);
  if(TMP)fs.rmSync(TMP,{recursive:true,force:true});
  const pg=await(await b.newContext()).newPage();await pg.evaluate(()=>{window.T=[];window.SEEN=new Set()});let same=0,diff=0,sheet=0;fs.readdirSync(OUT).forEach(f=>/^\d+\.png$/.test(f)&&fs.unlinkSync(path.join(OUT,f)));
  /* الورقة ٣ أعمدة بطول ٢٤٠٠، كل حتة في أقصر عمود */
  const flush=async()=>{for(const d of await pg.evaluate(()=>{const out=[];while(T.length){const w=Math.max(...T.map(c=>c.width)),col=[[],[],[]],hh=[0,0,0];while(T.length){const k=hh.indexOf(Math.min(...hh));if(hh[k]&&hh[k]+T[0].height>2400)break;const c=T.shift();col[k].push([c,hh[k]]);hh[k]+=c.height+10}
      const n=hh.filter(x=>x).length,o=document.createElement('canvas');o.width=w*n+12*(n-1);o.height=Math.max(...hh);const x=o.getContext('2d');x.fillStyle='#003';x.fillRect(0,0,o.width,o.height);col.forEach((L,k)=>L.forEach(([c,y])=>x.drawImage(c,k*(w+12),y)));out.push(o.toDataURL('image/png').slice(22))}return out}))fs.writeFileSync(path.join(OUT,String(++sheet).padStart(2,'0')+'.png'),Buffer.from(d,'base64'))};
  const rd=(k,n)=>{try{return fs.readFileSync(path.join(OUT,k,file(n)),'base64')}catch(e){return''}};
  for(const n of names){const A=rd('old',n),B=rd('new',n);if(!B)continue;if(!A){console.log('+ '+n+': مش موجودة في القديم');continue}
    const r=await pg.evaluate(async([a,c,n])=>{
      const L=async s=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);return{k,w:i.width,h:i.height,d:new Uint32Array(x.getImageData(0,0,i.width,i.height).data.buffer)}};
      const A=await L(a),B=await L(c),w=A.w,far=(p,q)=>Math.abs((p&255)-(q&255))>40||Math.abs((p>>8&255)-(q>>8&255))>40||Math.abs((p>>16&255)-(q>>16&255))>40;
      /* سطر = صفوف فيها حبر، بين صفوف زي اللي فوقها بالظبط */
      const bands=I=>{const o=[];let s=-1,last=-9;for(let y=1;y<I.h;y++){let ch=0;const m=y*w;for(let i=0;i<w;i++)if(I.d[m+i]!==I.d[m-w+i]){ch=1;break}if(ch){if(y-last>3){if(s>=0)o.push([s,last]);s=y-1}last=y}}if(s>=0)o.push([s,last]);return o};
      const P=bands(A),Q=bands(B),eq=(p,q)=>{const h=p[1]-p[0]+1,g=q[1]-q[0]+1;if(Math.abs(h-g)>2)return 0;const m=Math.min(h,g),lim=w*m*.012;for(const o of[0,1,-1]){let bad=0;for(let y=Math.max(0,-o);y<m&&y+o<g&&bad<=lim;y++){const u=(p[0]+y)*w,v=(q[0]+y+o)*w;for(let i=0;i<w;i++)if(A.d[u+i]!==B.d[v+i]&&far(A.d[u+i],B.d[v+i]))bad++}if(bad<=lim)return 1}return 0};
      const N=P.length,M=Q.length,W=60+Math.abs(N-M),memo=new Map(),E=(i,j)=>{const k=i*(M+1)+j;let v=memo.get(k);if(v===undefined)memo.set(k,v=eq(P[i],Q[j]));return v},D=Array.from({length:N+1},()=>new Int16Array(M+1));
      for(let i=N-1;i>=0;i--)for(let j=M-1;j>=0;j--)D[i][j]=Math.abs(i-j)<=W&&E(i,j)?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);
      const G=[];let i=0,j=0,g=null;const cut=()=>{if(g)G.push(g);g=null};while(i<N||j<M){if(i<N&&j<M&&Math.abs(i-j)<=W&&E(i,j)&&D[i][j]===D[i+1][j+1]+1){cut();i++;j++}else{if(!g)g=[i,i,j,j];if(j>=M||(i<N&&D[i+1][j]>=D[i][j+1]))g[1]=++i;else g[3]=++j}}cut();
      if(!G.length)return A.h===B.h?null:{b:0,s:0,dh:B.h-A.h,t:0};
      /* حتتين قريبين = حتة واحدة */
      const J=[];for(const x of G){const l=J[J.length-1];if(l&&x[0]-l[1]<=1&&x[2]-l[3]<=1){l[1]=x[1];l[3]=x[3]}else J.push(x)}
      const hash=(I,y0,y1)=>{let h=7;for(let k=y0*w;k<(y1+1)*w;k++)h=Math.imul(h^I.d[k],16777619);return h},Y=(R,I,s,e)=>{const y0=R[s]?R[s][0]:I.h-1,y1=e>s?R[e-1][1]:y0;return[y0,y1]};let show=0,rep=0;
      for(const[p0,p1,q0,q1]of J){const[a0,a1]=Y(P,A,p0,p1),[b0,b1]=Y(Q,B,q0,q1),key=(p1>p0?hash(A,a0,a1):0)+'|'+(q1>q0?hash(B,b0,b1):0);if(SEEN.has(key)){rep++;continue}SEEN.add(key);show++;
        for(let off=0;off<Math.max(a1-a0,b1-b0)+36;off+=1100){const ha=Math.min(1100,a1-a0+36-off),hb=Math.min(1100,b1-b0+36-off),H0=Math.max(ha,hb,24),o=document.createElement('canvas');o.width=w*2+6;o.height=H0+20;const x=o.getContext('2d');x.fillStyle='#c00';x.fillRect(0,0,o.width,o.height);x.fillStyle='#fff';x.font='14px sans-serif';x.direction='rtl';x.fillText(n+' · '+(b0+off),o.width-6,15);x.fillStyle='#777';x.fillRect(0,20,w,H0);x.fillRect(w+6,20,w,H0);if(ha>0)x.drawImage(A.k,0,Math.max(0,a0-18+off),w,ha,0,20,w,ha);if(hb>0)x.drawImage(B.k,0,Math.max(0,b0-18+off),w,hb,w+6,20,w,hb);T.push(o)}}
      return{b:show,s:rep,dh:B.h-A.h,t:T.reduce((s,c)=>s+c.height+10,0)}},[A,B,n]);
    if(!r){same++;continue}diff++;console.log(`≠ ${n}: ${r.b} حتة${r.s?` (و${r.s} اتعرضت قبل كده)`:''}${r.dh?` · الطول ${r.dh>0?'+':''}${r.dh}px`:''}`);if(r.t>16000)await flush()}
  await flush();await b.close();console.log(`== ${W}px · ${UISC}٪ · زي ما هي ${same} · فيها فرق ${diff} · ${sheet} ورقة في ${OUT} · ${Math.round((Date.now()-t0)/1000)} ث`);process.exit(0)})();
