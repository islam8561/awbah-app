// node tools/reminder-previews.js — previews must not schedule alarms or change saved preferences.
const H=require('./upgrade/h.js'),assert=require('node:assert/strict');
(async()=>{
  const b=await H.chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{}),sv=await H.serve(H.NEW);
  try{
    const {p,errs}=await H.open(b,sv.url+'#today',{w:360,h:790,ls:{...H.base,onb1:1,wnSeen:999,wfSeen:Date.now()},
      R:{'AwbahNative.takeGo':{go:'widget-colors'}},init:()=>{
        window.testClips=[];
        window.Audio=class{constructor(url){this.url=url}play(){window.testClips.push(this.url);return Promise.resolve()}pause(){this.paused=true}};
      }});
    await p.waitForSelector('.wgSample');
    await p.evaluate(()=>window.__R['AwbahNative.takeGo']={});
    const ev=s=>p.ev(s),snap=()=>ev('JSON.stringify([UI.wgm,UI.theme,UI.look,PR.azk,PR.azSnd,S.alarms,KH])');
    const original=await snap();
    for(const m of ['auto','dark','light','rose','lilac','peach','fixed-sand','fixed-blue']){
      await p.click('#ssB [data-sso="'+m+'"]');
      assert.equal(await ev("SS.v"),m);assert.equal(await p.locator('.wgTimes>div').count(),5);
      assert.equal(await p.locator('.wgNext').count(),1);assert.equal(await snap(),original);
    }
    await p.click('#ssNo');assert.equal(await snap(),original);
    await ev("ssOpen('wgm')");await p.click('#ssB [data-sso="fixed-teal"]');await p.click('#ssOk');
    assert.equal(await ev("natPrayerData().wg.m"),'fixed-teal');
    await ev("natGo('widget-colors')");assert.equal(await ev("SS.v"),'fixed-teal');await p.click('#ssB [data-sso="auto"]');await p.click('#ssOk');
    assert.equal(await ev('natPrayerData().wg.m'),'auto');
    const before=await snap();
    await ev("ssOpen('azk')");
    assert.equal(await p.locator('#ssB .notifySample').count(),2);
    const time=()=>p.locator('#ssB .notifySample time').last().innerText(),t=await time();
    await p.click('[data-ssr="offM"][data-ssrv="30"]');assert.notEqual(await time(),t);
    await p.click('[data-ssb="s"]');assert.equal(await p.locator('#ssB .notifySample').count(),1);
    assert.equal(await p.evaluate(()=>testClips.length),0);
    await p.click('#ssB [data-nsample]');assert.match(await p.evaluate(()=>testClips[0]),/azkar\/masaa-/);
    await p.click('#ssNo');assert.equal(await ev("ADP.key"),'');assert.equal(await snap(),before);
    await ev("PR.azSnd='vib';ssOpen('azk')");assert.equal(await p.locator('#ssB [data-nsample]').count(),0);
    await ev("ssClose();ssOpen('sl')");await p.click('#ssB [data-nsample="98"]');await p.click('#ssB [data-nsample="98"]');assert.equal(await ev("ADP.key"),'');
    await ev("ssClose();ssOpen('duha')");
    await p.evaluate(()=>window.__R['AwbahNative.reminderClip']={data:'AA=='});
    await p.click('#ssB [data-nsample="raw:duha"]');
    assert.equal(await p.evaluate(()=>__calls.filter(c=>c[0]==='AwbahNative.reminderClip').pop()[1].name),'duha_ayah');
    await ev("ssClose();location.hash='#quran'");await p.waitForSelector('#v-quran.on',{state:'attached'});await ev("khNew()");
    assert.equal(await p.locator('#khPreview [data-nsample="raw:wird"]').count(),1);
    await p.uncheck('#khRm');assert.equal(await p.locator('#khPreview .notifySample').count(),0);
    await ev("khClose();alFill({label:'<b>test</b>',time:'10:30',rep:'daily'})");
    assert.equal(await p.locator('#alfPreview b').textContent(),'<b>test</b>');
    assert.equal(await ev("alarmSample({label:'سورة الكهف',time:'10:00'}).includes('raw:kahf')"),true);
    assert.deepEqual(errs,[]);console.log('OK widget/automatic/save/cancel, live times, explicit audio, silence, khatma and alarm text');
  }finally{await b.close();sv.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
