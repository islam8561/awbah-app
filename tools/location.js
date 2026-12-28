// node tools/location.js — use the actual location code, never a real location provider.
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const page = fs.readFileSync('www/index.html','utf8');
const block = (a,b) => {const i=page.indexOf(a),j=page.indexOf(b,i);assert(i>=0&&j>i);return page.slice(i,j)};
const code = block('const lateBox=', '\n')+'\n'+block('let geoArea=', 'const PRLOC=')+'\n'+block('const GEO=()=>','// location is automatic');
const stored = new Map(), seen=[], requests=[];
let grant={coarseLocation:'granted',location:'denied'}, next=grant;
let pos={coords:{latitude:28.49643,longitude:30.80032,accuracy:16}};
const GP={checkPermissions:async()=>grant,requestPermissions:async o=>{requests.push(o.permissions.join());return next},
 getCurrentPosition:async o=>{seen.push(o);return pos}};
const env={localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)},
 PR:{}, Capacitor:{Plugins:{Geolocation:GP}},renderPrayer(){},drawLater:(s,f)=>f(),savePR(){},natPrayer(){},nearCity:()=>[['بني مزار',0,0,'eg'],1],
 G:a=>a,today:()=>'', $:()=>({}), AN:()=>({areaName:async()=>({name:'البهنسا الغربية وكفر المنصÙ، مركز بني مزار، محافظة المنيا'})})};
env.window=env;
const run = () => vm.runInNewContext(code+'\n;({gpsLocate,geoLabel})',env);
(async()=>{
 let api=run();
 await api.gpsLocate(false);
 assert.equal(seen.at(-1).maximumAge,0,'Manual location must request a new fix');
 assert.equal(requests.join(),'location','The one button asks for precise when only approximate is allowed');requests.length=0;
 await new Promise(setImmediate);
 assert.equal(api.geoLabel(true),'مركز بني مزار','Drop the malformed village, never guess a missing suffix');
 next={coarseLocation:'granted',location:'granted'};
 await api.gpsLocate(false);
 assert(requests.includes('location'));
 assert.equal(seen.at(-1).enableHighAccuracy,true);
 assert.equal(seen.at(-1).maximumAge,0);
 assert(!JSON.stringify(env.PR).includes('28.496'));
 assert(!JSON.stringify(env.PR).includes('30.800'));
 assert.equal(vm.runInNewContext('geoPoint().lat',env),28.4964);

 assert.equal(runAfterRestart().geoLabel(true),'مركز بني مزار');
 function runAfterRestart(){const clone={...env};clone.window=clone;return vm.runInNewContext(code+'\n;({geoLabel})',clone)}
 env.AN=()=>({areaName:async()=>({name:'مركز بني مزار، محافظة المنيا',areas:['صندفا، مركز بني مزار، محافظة المنيا','العمارية، مركز آخر، محافظة المنيا']})});
 await api.gpsLocate(false);await new Promise(setImmediate);
 assert.equal(api.geoLabel(true),'صندفا','Use a village in the same district when the first result only names the district');
 env.AN=()=>({areaName:async()=>({name:'مركز بني مزار، محافظة المنيا',areas:['قرية أخرى، مركز آخر، محافظة المنيا']})});
 await api.gpsLocate(false);await new Promise(setImmediate);
 assert.equal(api.geoLabel(true),'صندفا','Do not replace a good local name with an administrative fallback');
 const after=JSON.stringify(env.PR);
 pos={};
 await api.gpsLocate(false);
 assert.equal(JSON.stringify(env.PR),after,'Empty native response must keep the last fix');
 pos={coords:{latitude:99,longitude:20}};
 await api.gpsLocate(false);
 assert.equal(JSON.stringify(env.PR),after,'Invalid reading must preserve the last fix');
 grant=next={coarseLocation:'granted',location:'denied'};
 pos={coords:{latitude:24.71,longitude:46.67,accuracy:1900}};
 await api.gpsLocate(false);
 assert.equal(seen.at(-1).enableHighAccuracy,false);
 assert.equal(env.PR.lat,24.71);
 const count=requests.length;
 await api.gpsLocate(true);
 assert.equal(requests.length,count,'No prompt during silent refresh');
 assert.equal(seen.at(-1).enableHighAccuracy,false);
 // After a coarse fallback the alias must not follow the device across towns.
 vm.runInNewContext("geoArea.alias='قريتي';geoArea.anchor={lat:geoArea.lat,lng:geoArea.lng};geoStore()",env);
 pos={coords:{latitude:24.711,longitude:46.672,accuracy:70}};
 await api.gpsLocate(false);
 assert.equal(api.geoLabel(true),'قريتي');
 pos={coords:{latitude:25,longitude:47,accuracy:50}};
 await api.gpsLocate(false);
 assert.notEqual(api.geoLabel(true),'قريتي');
 const last=JSON.stringify(env.PR);
 GP.getCurrentPosition=async()=>{throw Error('offline')};
 await api.gpsLocate(false);
 assert.equal(JSON.stringify(env.PR),last);
 grant=next={coarseLocation:'denied',location:'denied'};
 await api.gpsLocate(false);
 assert.equal(JSON.stringify(env.PR),last);
 assert.equal(vm.runInNewContext("geoClean('São Paulo، محافظة المنيا')",env),'São Paulo، محافظة المنيا');
 // The bundled Egyptian places: offline, only from a fine fix, only when the phone names no village.
 const data=JSON.parse(fs.readFileSync('www/data/places-eg.json','utf8'));let loads=0;
 env.fetch=async()=>{loads++;return{json:async()=>data}};
 const settle=async()=>{for(let i=0;i<12;i++)await new Promise(setImmediate)};
 const at=async(lat,lng,m,name,fine=true)=>{stored.clear();vm.runInNewContext('geoArea=null',env);env.PR={};
  grant=next={coarseLocation:'granted',location:fine?'granted':'denied'};
  GP.getCurrentPosition=async()=>({coords:{latitude:lat,longitude:lng,accuracy:m}});
  env.AN=()=>({areaName:async()=>{if(name===null)throw Error('offline');return{name}}});
  await api.gpsLocate(false,fine);await settle();return api.geoLabel()};
 const district='مركز بني مزار، محافظة المنيا';
 assert.equal(await at(28.5340,30.6659,14,district),'صندفا الفار، '+district,'Village from the bundled list');
 assert(vm.runInNewContext('geoCand.L',env).includes('البهنسا'),'Nearby villages stay one tap away');
 assert(!JSON.stringify(env.PR).includes('صندفا'),'Village stays out of synced settings');
 assert.equal(await at(28.5340,30.6659,14,null),'صندفا الفار','Works with no geocoder');
 assert.equal(await at(28.5340,30.6659,14,'قرية من الهاتف، '+district),'قرية من الهاتف، '+district,'The phone wins when it knows the village');
 assert.equal(await at(28.5340,30.6659,1900,district,false),district,'Never guess from an approximate fix');
 assert(vm.runInNewContext('geoCand.L',env).length>2,'but still offer the nearby names');
 assert.equal(await at(28.5340,30.6659,900,district),district,'Never guess from a weak fix');
 assert.equal(await at(28.0871,30.7618,20,'مركز المنيا، محافظة المنيا'),'المنيا، مركز المنيا، محافظة المنيا','A city is not named after a hamlet beside it');
 assert.equal(await at(27.2,27.5,20,'محافظة الوادي الجديد'),'محافظة الوادي الجديد','Desert: no far-away village');
 const nameless=data.p.find(x=>!x[0]&&!x[3]&&data.p.every(y=>y===x||y[1]!==x[1]||y[2]!==x[2]));
 assert.equal(await at(nameless[1]/1e3,nameless[2]/1e3,10,'محافظة ما'),'محافظة ما','A place without an Arabic name is not given its neighbour’s');
 const n=loads;await at(24.71,46.67,10,'الرياض');assert.equal(loads,n,'Nothing is read outside Egypt');
 // Build 189 users already have «مركز …» stored, and the silent refresh keeps the good fix: the name must still arrive.
 await at(28.5340,30.6659,14,district);vm.runInNewContext("geoArea.name='"+district+"'",env);
 GP.getCurrentPosition=async()=>({coords:{latitude:28.538,longitude:30.669,accuracy:1500}});
 await api.gpsLocate(true);await settle();
 assert.equal(api.geoLabel(true),'صندفا الفار','Silent refresh fills the name of a stored fix');
 // (after 190) «منشأة اليوسفي» was shown in صندفا from a rough reading: precise from the first press, and no name that a neighbour could equally claim.
 const calls=[],waits=[];const script=async(o)=>{calls.length=0;waits.length=0;grant=o.grant||{coarseLocation:'granted',location:'granted'};next=o.next||grant;requests.length=0;
  GP.getCurrentPosition=async q=>{calls.push(q.enableHighAccuracy?'high':'low');waits.push(q.timeout);if(o.err)throw Object.assign(Error('x'),{code:o.err});const x=q.enableHighAccuracy?o.high:o.low;if(!x)throw Error('no fix');return{coords:{latitude:x[0],longitude:x[1],accuracy:x[2]}}};
  env.AN=()=>({areaName:async()=>({name:district})});const r=await api.gpsLocate(!!o.quiet);await settle();return r};
 const fresh=()=>{stored.clear();vm.runInNewContext('geoArea=null',env);env.PR={}},S=[28.5340,30.6659],Y=[28.5440,30.6640],name=()=>api.geoLabel(true);
 fresh();await script({grant:{coarseLocation:'prompt',location:'prompt'},next:{coarseLocation:'granted',location:'granted'},high:[...S,12],low:[...Y,400]});
 assert.equal(requests.join(),'location','The first press asks for precise');assert.equal(name(),'صندفا الفار');assert.equal(calls.join(),'high');
 fresh();await script({grant:{coarseLocation:'prompt',location:'prompt'},next:{coarseLocation:'granted',location:'denied'},low:[...S,1800]});
 assert.equal(calls.join(),'low','Approximate chosen in the phone dialog is respected');assert.equal(name(),'مركز بني مزار');
 await script({quiet:1,grant:{coarseLocation:'granted',location:'denied'},low:[...S,1800]});assert.equal(requests.length,0,'and never asked by a silent refresh');
 await script({grant:{coarseLocation:'granted',location:'denied'},next:{coarseLocation:'granted',location:'granted'},high:[...S,12]});assert.equal(requests.join(),'location','Pressing the button again offers precise');assert.equal(name(),'صندفا الفار');
 fresh();await script({low:[...S,300]});assert.equal(calls.join(),'high,low','No precise fix indoors: fall back instead of failing');
 assert(waits.reduce((a,b)=>a+b)<=20000,'Both readings together wait no longer than 20 seconds');
 for(const err of ['OS-PLUG-GLOC-0007','OS-PLUG-GLOC-0009']){fresh();await script({err});assert.equal(calls.join(),'high','Location switched off: the phone is asked once only')}
 fresh();await script({low:[28.5385,30.665,450]});assert.equal(name(),'مركز بني مزار','Between two villages: no guess');
 fresh();await script({high:[...Y,400]});vm.runInNewContext("geoArea.name='منشأة اليوسفي، "+district+"';delete geoArea.base;geoStore()",env);
 await script({quiet:1,low:[...Y,400],high:[...S,15]});assert.equal(calls.join(),'low,high','Silent start sharpens a rough fix');assert.equal(name(),'صندفا الفار','and corrects the name stored by 190');
 await script({quiet:1,low:[28.5345,30.6662,150],high:[...S,15]});assert.equal(calls.join(),'low','A good stored fix costs no GPS');assert.equal(name(),'صندفا الفار','and is not replaced by a rougher one');
 vm.runInNewContext("geoArea.name='منشأة اليوسفي، "+district+"';geoArea.base=undefined;geoArea.meters=400;geoStore()",env);
 await script({quiet:1,low:[...S,400],high:[...S,15]});assert.equal(name(),'صندفا الفار','Same spot: a name from a rough fix is not kept');
 await script({quiet:1,low:[...Y,60],high:[...Y,10]});assert.equal(calls.join(),'low,high');assert.equal(name(),'منشأة اليوسفي','Really moved to the next village: the name follows');
 console.log('Location, permissions, label and privacy checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
