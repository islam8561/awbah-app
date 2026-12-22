// بيانات حقيقية من الصفحة نفسها (natPrayerData) لكذا إعداد، بالكود الجديد وبكود ١٦٨
const H=require('../upgrade/h.js'),fs=require('fs');
const ALL={ong:true,adhan:true,pre:true,before:10,post:15,iqN:true,iqS:true,slOn:true,slP:['fajr','dhuhr','asr','maghrib','isha'],slM:60,duhaOn:true,duhaOff:45,third:true,imsak:15,spk:10,
  iq:{fajr:25,dhuhr:15,asr:15,maghrib:10,isha:15},list:{fajr:1,dhuhr:1,asr:1,maghrib:1,isha:1}};
const C={
 full:{pr:ALL,rp:{on:false}},
 full_plainiq:{pr:{...ALL,iqS:false},rp:{on:false}},
 rp:{pr:{...ALL,slOn:false},rp:{on:true,id:'subhan',ev:15}},
 def:{pr:{},rp:{on:false}},
 off:{pr:{ong:false,adhan:false,pre:false,post:0,iqN:false,slOn:false,duhaOn:false,third:false,imsak:0,iftar:false,spk:0},rp:{on:false}},
 short:{pr:{...ALL,short:{fajr:1,dhuhr:1,asr:1,maghrib:1,isha:1}},rp:{on:false}},
};
(async()=>{const b=await H.chromium.launch();
 for(const [v,root] of [['new',H.NEW],['old',H.OLD]]){const s=await H.serve(root);
  for(const k in C){const ls={...H.base,prayer:{...H.base.prayer,...C[k].pr},rp:C[k].rp};
   const {ctx,p}=await H.open(b,s.url,{ls});
   if(k==='off')await p.ev(`(()=>{PR.ong=false;PR.adhan=false;PR.spk=0;AZR&&0})()`).catch(()=>p.ev(`(()=>{PR.ong=false;PR.adhan=false;PR.spk=0})()`));const j=await p.ev(`JSON.stringify(natPrayerData())`);const cap=await p.ev(`(()=>{const c=window.__calls.filter(x=>x[0]==='LocalNotifications.createChannel').map(x=>x[1]);return JSON.stringify(c)})()`);
   fs.writeFileSync(`${process.env.DATA}/${v}_${k}.json`,j);const d=JSON.parse(j);
   console.log(v,k,'len',j.length,'rx',!!d.rx,'nr',d.rx&&d.rx.nr.map(x=>x.k).join(','),'azk',d.azk&&d.azk.on,d.azk&&d.azk.ts.length,'rp',JSON.stringify(d.rp),'on',d.on,'sp',d.sp,'iqs',d.iqs,'iqn',d.iqn);
   if(k==='full')fs.writeFileSync(`${process.env.DATA}/${v}_channels.json`,cap);
   await ctx.close()}
  s.close()}
 await b.close();process.exit(0)})();
