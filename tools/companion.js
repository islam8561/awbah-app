// Run with node tools/companion.js. Same simulated Android bridge as upgrade tests.
const H=require('./upgrade/h.js'), assert=require('node:assert/strict');
(async()=>{
  const b=await H.chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{}), server=await H.serve(H.NEW);
  try{
    const {p,errs}=await H.open(b,server.url+'#today',{w:360,ls:{onb1:1,wnSeen:999,wfSeen:Date.now(),prayer:H.base.prayer},init:()=>localStorage.setItem('dySeen',new Date().toLocaleDateString('en-CA'))});
    const ev=f=>p.ev('('+f.toString()+')()');
    const stats=await ev(()=>{
      S.alarms=RM_ALS.map(x=>({...x,on:true}));
      const c=natCal(), fx=natFixed(),active=(a,i,k)=>a.q?a.q[i]==='1':a.w?.[pk(k).getDay()]==='1';
      let blocked=0,duplicates=0,missed=0;
      for(let i=1;i<c.g.length;i++){
        const k=addD(c.c0,i),t=addD(k,1),n=fx.filter(a=>/^al-rm_(fast|bid)/.test(a.id)&&active(a,i,k)).length;
        const expected=sunDay(t).h.some(h=>['monthu','bid'].includes(h));
        if(n&&!expected)blocked++;if(n>1)duplicates++;if(!n&&expected)missed++;
      }
      return {blocked,duplicates,missed};
    });
    console.log('400 days',stats);
    assert.deepEqual(stats,{blocked:0,duplicates:0,missed:0});
    const calendar=await ev(()=>{
      const get=()=>natFixed().filter(x=>/^occasions(?:-|$)/.test(x.go));
      const before=get().length;
      PR.oc={on:1,h1_1:1,h3_12:1,h7_27:1};
      const expected=['h1_9','h1_10','h9_1','h9_21','h9_23','h9_25','h9_27','h9_29','h10_1','h12_1','h12_9','h12_10','h12_11'];
      if(OCC.map(ocKey).sort().join()!==expected.sort().join())throw Error('unexpected seasons '+OCC.map(ocKey));
      if(ocNext().some(x=>!x.source||!x.tip))throw Error('missing season source');
      const all=get(),c=natCal();
      if(all.some(a=>!expected.some(k=>a.id.replace(/_[14]$/,m=>expected.includes(a.id.slice(9))?m:'')==='al-rm_oc_'+k&&a.go==='occasions-'+k)))throw Error('season target');
      if(!all.find(a=>a.id==='al-rm_oc_h10_1').b.includes('زكاة الفطر'))throw Error('missing charity reminder');
      const pair=natFixed().filter(a=>/^al-rm_(fast|bid|oc_)/.test(a.id));
      for(let i=1;i<c.g.length;i++){
        const k=addD(c.c0,i),next=addD(k,1);
        const native=pair.filter(a=>a.q[i]==='1').map(a=>a.id).sort();
        const ui=alarmsOn(k).filter(a=>/^rm_(fast|bid|oc_)/.test(a.id)).map(a=>'al-'+a.id).sort();
        if(String(native)!==String(ui))throw Error('calendar mismatch '+k);
        const occ=OCC.some(o=>o[0]===hMonth(next)&&o[1]===hDay(next));
        if(native.filter(id=>id.startsWith('al-rm_oc_')).length!==Number(occ))throw Error('occasion '+k);
      }
      /* تاسوعاء أو عاشوراء أو عرفة مع اثنين أو خميس: إشعار واحد باسم اليومين. ١١ سنة عشان الحالتين يحصلوا */
      let both=0;const one=['h1_9','h1_10','h12_9'];
      for(let i=0;i<4000;i++){const k=addD(today(),i),n=addD(k,1),o=OCC.find(o=>o[0]===hMonth(n)&&o[1]===hDay(n));if(!o||!one.includes(ocKey(o)))continue;
        const L=alarmsOn(k).filter(a=>/^rm_(fast|bid|oc_)/.test(a.id)),wd=pk(n).getDay(),w=wd===1||wd===4;
        if(L.length!==1||L[0].go!=='occasions-'+ocKey(o)||L[0].label.startsWith('غدًا '+WDN[wd]+' · ')!==w)throw Error('double fast reminder '+k+' '+L.map(a=>a.label));both+=w}
      if(both<5)throw Error('no shared days tested '+both);
      PR.oc.h1_9=PR.oc.h1_10=PR.oc.h12_9=0;
      for(let i=0;i<4000;i++){const k=addD(today(),i),n=addD(k,1);if(hMonth(n)===12&&hDay(n)===9&&[1,4].includes(pk(n).getDay())&&alarmsOn(k).filter(a=>/^rm_fast/.test(a.id)).length!==1)throw Error('muted season must keep the weekly fast '+k)}
      PR.oc.h1_9=PR.oc.h1_10=PR.oc.h12_9=1;
      PR.oc.h9_1=0;
      if(get().some(a=>a.id==='al-rm_oc_h9_1'))throw Error('muted Ramadan');
      const active=get().length;PR.oc.on=0;
      const a=S.alarms.find(a=>a.id==='rm_fast_mon');a.on=false;
      if(natFixed().some(r=>r.id.startsWith('al-rm_fast_mon')))throw Error('disabled fast');
      S.alarms.push({id:'mine',label:'موعد',time:'21:00',rep:'days',days:[0]});
      if(natFixed().find(r=>r.id==='al-mine').w!=='1000000')throw Error('personal alarm');
      return [before,all.length===OCC.length,active===all.length-1,get().length]
    });
    console.log('calendar',calendar);
    assert.deepEqual(calendar,[0,true,true,0]);
    await p.ev("natGo('occasions-h10_1')");
    await p.waitForSelector('#ocBox[open] .ocard[data-season="h10_1"]');
    assert.match(await p.locator('#ocBox .ocard[data-season="h10_1"]').innerText(),/البخاري/);
    assert.equal(await p.locator('#ocBox .ocard').count(),13);
    await p.ev("natGo('occasions')");
    await p.waitForSelector('#ocBox[open] [data-srow="occasions"]');
    await p.click('#ocBox [data-srow="occasions"]');
    assert.equal(await p.locator('[data-ssb="h1_1"],[data-ssb="h3_12"],[data-ssb="h7_27"]').count(),0);
    await p.click('[data-ssb="on"]');
    assert.equal(await p.locator('[data-ssb]').count(),14);
    await p.click('[data-ssb="h1_10"]');
    await p.click('#ssOk');
    assert.deepEqual(await p.ev('[PR.oc.on,PR.oc.h1_10,PR.oc.h9_1]'),[1,0,0]);
    /* نفس النافذة من الإعدادات والصفحة: إيقاف وتشغيل وإنشاء، ومنبّه المستخدم اللي بنفس المعنى ما بيتكررش */
    await ev(()=>{RM_ALS.forEach(r=>del('alarms/'+r.id));S.alarms=[{id:'mine2',label:'سورة الكهف',time:'13:15',rep:'days',days:[5],on:true},{id:'rm_fast_mon',label:'غدًا الاثنين — نية الصيام',time:'20:00',rep:'days',days:[0],on:true},{id:'doc',label:'حجز عند الدكتور',time:'18:00',rep:'daily',days:[],on:true}];S.alarms.forEach(a=>put('alarms/'+a.id,a,0));renderAlarms()});await H.sleep(400);
    assert.deepEqual(await ev(()=>[$('#dvList').querySelectorAll('.note').length,$('#alList').querySelectorAll('.note').length,wkDef().val()]),[2,1,'٢ من ٤']);
    await p.ev("$('#dvBox').open=true");await p.click('#dvRow [data-srow="weekly"]');
    assert.equal(await p.locator('[data-ssb]').count(),4);
    assert.match(await p.locator('[data-ssb="rm_kahf"]').innerText(),/١:١٥ م/);
    for(const id of ['rm_kahf','rm_fast_mon','rm_bid'])await p.click(`[data-ssb="${id}"]`);
    await p.click('#ssOk');await H.sleep(400);
    assert.deepEqual(await ev(()=>S.alarms.map(a=>a.id+'@'+a.time+(a.on===false?'-':'+')).sort()),['doc@18:00+','mine2@13:15-','rm_bid@21:00+','rm_fast_mon@20:00-']);
    assert.equal(await p.ev("$('#wsRows [data-srow=weekly] .sv').textContent"),'١ من ٤');
    await p.ev("ssOpen('weekly')");await p.click('[data-ssb="rm_fast_mon"]');await p.click('#ssNo');
    assert.equal(await p.ev("S.alarms.find(a=>a.id==='rm_fast_mon').on"),false);
    await p.ev("location.hash='#today'");
    await p.waitForSelector('#v-today.on');
    for(const [cat,mode] of [['sabah','list'],['masaa','cards']]){
      await p.ev(`(()=>{
        const k=today(),t=ptimes(k),cat='${cat}';UI.zv='${mode}';S.cur=k;
        const left=zl(cat).map((x,i)=>i<3?0:x.n);
        localStorage.setItem('adh:'+k+':'+cat,JSON.stringify(left));
        renderNow(k,day(k),shown(),t,cat==='sabah'?t.fajr:t.asr)
      })()`);
      assert.equal(await p.textContent('#nowCard button'),'استكمال');
      await p.click('#nowCard button');
      await p.waitForSelector('#v-adhkar.on .zw');
      await p.waitForFunction(()=>window.__ev("(()=>{const r=$('#aList').children[3].getBoundingClientRect();return r.top>=$('#aHead').getBoundingClientRect().bottom-2&&r.top<innerHeight&&r.left>=-1&&r.left<innerWidth/2})()"));
      assert.deepEqual(await p.ev('[A.cat,A.left[2],A.left[3]>0,aSes().d===today()]'),[cat,0,true,true]);
      await p.ev("S.cur=addD(today(),-1);natGo('adhkar-"+cat+"')");
      assert.equal(await p.ev('aSes().d===today()&&A.left[2]===0'),true);
      await p.ev('A.left.fill(0);aSave();aDone()');
      assert.equal(await p.ev(cat==='sabah'?'azNat().doneS===today()&&!azNat().doneM':'azNat().doneM===today()'),true);
      await p.ev("location.hash='#today'");
      await p.waitForSelector('#v-today.on');
      assert.equal(await p.ev("$('#nowCard').hidden"),true);
    }
    /* يوم الجمعة «سورة الكهف» قبل وِرد الختمة (مقصود): نتأكد منها، وبعد قرايتها الوِرد يظهر. كانت التجربة بتفشل كل جمعة */
    assert.equal(await p.ev(`(()=>{const k=today(),t=ptimes(k),f=pk(k).getDay()===5;S.cur=k;renderNow(k,day(k),shown(),t,t.dhuhr);return !!$('#nowCard [data-frdo="kahf"]')===f})()`),true);
    await ev(()=>{
      if(pk(today()).getDay()===5)setV('kahf',1,today());
      S.cur=today();KH.list=[{id:'plan',n:'ختمتي',p:125,st:today(),d:30}];KH.a='plan';
      const t=ptimes(today());
      renderNow(today(),day(today()),shown(),t,t.dhuhr)
    });
    for(const width of [320,390]){
      await p.setViewportSize({width,height:780});
      assert.equal(await p.ev("(()=>{const b=$('#nowCard button').getBoundingClientRect();return b.width>=48&&b.height>=48&&b.left>=0&&b.right<=innerWidth})()"),true);
    }
    await p.click('#nowCard [data-resume-kh]');
    await p.waitForFunction(()=>window.__ev("S.view==='quran'&&Q.page===125&&KH.list.length===1"));
    assert.deepEqual(errs,[]);
    console.log('OK settings, routes, counters, list and cards, completion');
  }finally{server.close();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
