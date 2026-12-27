// بيانات حقيقية من الصفحة نفسها (natPrayerData) لكذا إعداد، بالكود الجديد وبكود ١٦٨
const H=require('../upgrade/h.js'),fs=require('fs');
const ALL={ong:true,adhan:true,pre:true,before:10,post:15,iqN:true,iqS:true,slOn:true,slP:['fajr','dhuhr','asr','maghrib','isha'],slM:60,duhaOn:true,duhaOff:45,third:true,sun:1,imsak:15,spk:10,
  iq:{fajr:25,dhuhr:15,asr:15,maghrib:10,isha:15},list:{fajr:1,dhuhr:1,asr:1,maghrib:1,isha:1}};
const C={
 full:{pr:ALL,rp:{on:false}},
 full_plainiq:{pr:{...ALL,iqS:false},rp:{on:false}},
 rp:{pr:{...ALL,slOn:false},rp:{on:true,id:'subhan',ev:15}},
 def:{pr:{},rp:{on:false}},
 off:{pr:{ong:false,adhan:false,pre:false,post:0,iqN:false,slOn:false,duhaOn:false,third:false,sun:0,imsak:0,iftar:false,spk:0},rp:{on:false}},
 short:{pr:{...ALL,short:{fajr:1,dhuhr:1,asr:1,maghrib:1,isha:1}},rp:{on:false}},
};
/* مواعيد ثابتة: ١٦ منبه يومي (١١٢ في الأسبوع لوحدهم)، وأيام بعينها، والأيام البيض، ومرة واحدة بعد ٣٣ يوم، والختمة والاشتراك ورسالة اليوم */
const D=n=>{const x=new Date(Date.now()+n*864e5);return new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo'}).format(x)};
const FX={};for(let i=0;i<16;i++)FX['alarms/a'+i]={label:'دواء '+(i+1),time:String(6+i).padStart(2,'0')+':'+String((i*7)%60).padStart(2,'0'),rep:'daily',days:[],date:'',on:true};
Object.assign(FX,{'alarms/w1':{label:'اجتماع',time:'11:45',rep:'days',days:[0,2,5],date:'',on:true},'alarms/b1':{label:'غدًا من الأيام البيض — نية الصيام',time:'21:00',rep:'bid',days:[],date:'',on:true},
 'alarms/o1':{label:'طبيب الأسنان',time:'17:20',rep:'once',days:[],date:D(33),on:true},'alarms/x1':{label:'مطفأ',time:'12:00',rep:'daily',days:[],date:'',on:false},
 'subs/s1':{name:'نت البيت',cat:'إنترنت',ns:1,start:D(-21),end:D(9),notify:2,dur:30},'config/khatmat':{list:[{id:'k1',n:'ختمة رمضان',t:'21:30',st:D(-4),d:30,p:77,days:[0,2,4]}],a:'k1'}});
(async()=>{const b=await H.chromium.launch();
 for(const [v,root] of [['new',H.NEW],['old',H.OLD]]){const s=await H.serve(root);
  for(const k in C){const ls={...H.base,prayer:{...H.base.prayer,...C[k].pr},rp:C[k].rp};if(k==='full'||k==='short')ls['daftari-db']=FX,ls.ui={...H.base.ui,dm:1,dmt:'09:00'};
   const {ctx,p}=await H.open(b,s.url,{ls});if(v==='new')await p.ev(`new Promise(r=>{const f=()=>NAT.db?r(1):setTimeout(f,50);f()})`);
   if(k==='off')await p.ev(`(()=>{PR.ong=false;PR.adhan=false;PR.spk=0;AZR&&0})()`).catch(()=>p.ev(`(()=>{PR.ong=false;PR.adhan=false;PR.spk=0})()`));const j=await p.ev(`JSON.stringify(natPrayerData())`);const cap=await p.ev(`(()=>{const c=window.__calls.filter(x=>x[0]==='LocalNotifications.createChannel').map(x=>x[1]);return JSON.stringify(c)})()`);
   fs.writeFileSync(`${process.env.DATA}/${v}_${k}.json`,j);const d=JSON.parse(j);
   console.log(v,k,'len',j.length,'rx',!!d.rx,'nr',d.rx&&d.rx.nr.map(x=>x.k).join(','),'fx',d.rx&&(d.rx.fx||[]).length,'azk',d.azk&&d.azk.on,d.azk&&d.azk.ts.length,'rp',JSON.stringify(d.rp),'on',d.on,'sp',d.sp,'iqs',d.iqs,'iqn',d.iqn);
   if(k==='full')fs.writeFileSync(`${process.env.DATA}/${v}_channels.json`,cap);
   await ctx.close()}
  s.close()}
 await b.close();process.exit(0)})();
