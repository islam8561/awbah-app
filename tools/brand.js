/* بيولّد كل أيقونات «أوبة» من ملفين: assets/brand/awbah-wordmark.svg وawbah-leaf.svg — التشغيل: node tools/brand.js
   المقاسات: طبقات الأيقونة ١٠٨dp، والمساحة الآمنة دايرة قطرها ٦٦dp (AOSP AdaptiveIconDrawable: SAFEZONE_SCALE = 66/72)،
   وأيقونة الإشعار ٢٤dp بيضا بس. الشرح في docs/brand.md */
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const R=path.join(__dirname,'..'),RES=path.join(R,'native/android/res'),BR=path.join(R,'assets/brand');
const G='#0f3d2e',AU='#d4af37',D={mdpi:1,hdpi:1.5,xhdpi:2,xxhdpi:3,xxxhdpi:4};
const pathOf=f=>fs.readFileSync(path.join(BR,f),'utf8').match(/ d="([^"]+)"/)[1];
(async()=>{
  const b=await chromium.launch(),pg=await b.newPage();await pg.setContent('<canvas id="c"></canvas>');
  /* الصندوق المحيط، ومركزه، وأبعد نقطة في الرسم عن المركز (توسيط بالعين أحسن من أصغر دايرة: الشعار كان بينزل لتحت) */
  const geo=d=>pg.evaluate(d=>{document.body.insertAdjacentHTML('beforeend',`<svg id="g" width="1" height="1"><path d="${d}"/></svg>`);
    const p=document.querySelector('#g path'),L=p.getTotalLength(),P=[];for(let i=0;i<4000;i++){const q=p.getPointAtLength(L*i/4000);P.push([q.x,q.y])}
    const bb=p.getBBox();const x=bb.x+bb.width/2,y=bb.y+bb.height/2;let r=0;for(const q of P)r=Math.max(r,Math.hypot(q[0]-x,q[1]-y));
    document.querySelector('#g').remove();return{bx:bb.x,by:bb.y,bw:bb.width,bh:bb.height,cx:x,cy:y,r}},d);
  const W=pathOf('awbah-wordmark.svg'),L=pathOf('awbah-leaf.svg'),gw=await geo(W),gl=await geo(L);
  /* o: w,h المقاس · bg لون (أو لا) · shape square|round|rrect · d,g الرسم · col · r نص قطر الرسم بالبكسل (دايرة) أو h ارتفاعه (صندوق) */
  const draw=async(file,o)=>{const u=await pg.evaluate(o=>{const c=document.createElement('canvas');c.width=o.w;c.height=o.h;const x=c.getContext('2d');
      if(o.bg){x.fillStyle=o.bg;x.beginPath();if(o.shape==='round')x.arc(o.w/2,o.h/2,o.w/2,0,7);else if(o.shape==='rrect')x.roundRect(0,0,o.w,o.h,o.w*.18);else x.rect(0,0,o.w,o.h);x.fill()}
      if(o.d){const g=o.g,k=o.r?o.r/g.r:o.ph/g.bh,mx=o.r?g.cx:g.bx+g.bw/2,my=o.r?g.cy:g.by+g.bh/2;x.translate(o.w/2,o.h/2);x.scale(k,k);x.translate(-mx,-my);x.fillStyle=o.col;x.fill(new Path2D(o.d),'evenodd')}
      return c.toDataURL('image/png')},o);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,Buffer.from(u.split(',')[1],'base64'))};
  for(const[n,k]of Object.entries(D)){const m=path.join(RES,'mipmap-'+n),a=108*k,s=48*k;
    await draw(m+'/ic_launcher_background.png',{w:a,h:a,bg:G});
    await draw(m+'/ic_launcher_foreground.png',{w:a,h:a,d:W,g:gw,col:AU,r:31*k});
    await draw(m+'/ic_launcher_monochrome.png',{w:a,h:a,d:L,g:gl,col:'#fff',r:26*k});
    await draw(m+'/ic_launcher.png',{w:s,h:s,bg:G,shape:'rrect',d:W,g:gw,col:AU,r:s*.42});
    await draw(m+'/ic_launcher_round.png',{w:s,h:s,bg:G,shape:'round',d:W,g:gw,col:AU,r:s*.42});
    await draw(path.join(RES,'drawable-'+n,'ic_stat_awbah.png'),{w:24*k,h:24*k,d:L,g:gl,col:'#fff',ph:22*k})}
  /* شاشة البداية (أندرويد ١١ وأقدم؛ من ١٢ أندرويد بيعرض أيقونة التطبيق نفسها): نفس مقاسات الملفات الموجودة */
  for(const d of fs.readdirSync(RES).filter(x=>/^drawable/.test(x))){const f=path.join(RES,d,'splash.png');if(!fs.existsSync(f))continue;
    const h=fs.readFileSync(f),w=h.readUInt32BE(16),H=h.readUInt32BE(20);await draw(f,{w,h:H,bg:G,d:W,g:gw,col:AU,r:Math.min(w,H)*.25})}
  await draw(BR+'/play-icon-512.png',{w:512,h:512,bg:G,d:W,g:gw,col:AU,r:512*.41});
  const pad=20,svg=(d,g,c)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[g.bx-pad,g.by-pad,g.bw+2*pad,g.bh+2*pad].map(v=>v.toFixed(0)).join(' ')}"><path fill="${c}" fill-rule="evenodd" d="${d}"/></svg>\n`;
  fs.writeFileSync(path.join(R,'www/img/wordmark.svg'),svg(W,gw,AU));
  console.log('wordmark dp:',(gw.bw*31/gw.r).toFixed(1),'x',(gw.bh*31/gw.r).toFixed(1));
  await b.close()})();
