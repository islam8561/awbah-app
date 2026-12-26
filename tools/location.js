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
 PR:{}, Capacitor:{Plugins:{Geolocation:GP}},renderPrayer(){},savePR(){},natPrayer(){},nearCity:()=>[['بني مزار',0,0,'eg'],1],
 G:a=>a,today:()=>'', $:()=>({}), AN:()=>({areaName:async()=>({name:'البهنسا الغربية وكفر المنصÙ، مركز بني مزار، محافظة المنيا'})})};
env.window=env;
const run = () => vm.runInNewContext(code+'\n;({gpsLocate,geoLabel})',env);
(async()=>{
 let api=run();
 await api.gpsLocate(false);
 assert.equal(seen.at(-1).maximumAge,0,'Manual location must request a new fix');
 assert.equal(requests.length,0);
 await new Promise(setImmediate);
 assert.equal(api.geoLabel(true),'مركز بني مزار','Drop the malformed village, never guess a missing suffix');
 next={coarseLocation:'granted',location:'granted'};
 await api.gpsLocate(false,true);
 assert(requests.includes('location'));
 assert.equal(seen.at(-1).enableHighAccuracy,true);
 assert.equal(seen.at(-1).maximumAge,0);
 assert(!JSON.stringify(env.PR).includes('28.496'));
 assert(!JSON.stringify(env.PR).includes('30.800'));
 assert.equal(vm.runInNewContext('geoPoint().lat',env),28.4964);

 assert.equal(runAfterRestart().geoLabel(true),'مركز بني مزار');
 function runAfterRestart(){const clone={...env};clone.window=clone;return vm.runInNewContext(code+'\n;({geoLabel})',clone)}
 env.AN=()=>({areaName:async()=>({name:'مركز بني مزار، محافظة المنيا',areas:['صندفا، مركز بني مزار، محافظة المنيا','العمارية، مركز آخر، محافظة المنيا']})});
 await api.gpsLocate(false,true);await new Promise(setImmediate);
 assert.equal(api.geoLabel(true),'صندفا','Use a village in the same district when the first result only names the district');
 env.AN=()=>({areaName:async()=>({name:'مركز بني مزار، محافظة المنيا',areas:['قرية أخرى، مركز آخر، محافظة المنيا']})});
 await api.gpsLocate(false,true);await new Promise(setImmediate);
 assert.equal(api.geoLabel(true),'صندفا','Do not replace a good local name with an administrative fallback');
 const after=JSON.stringify(env.PR);
 pos={};
 await api.gpsLocate(false,true);
 assert.equal(JSON.stringify(env.PR),after,'Empty native response must keep the last fix');
 pos={coords:{latitude:99,longitude:20}};
 await api.gpsLocate(false);
 assert.equal(JSON.stringify(env.PR),after,'Invalid reading must preserve the last fix');
 grant=next={coarseLocation:'granted',location:'denied'};
 pos={coords:{latitude:24.71,longitude:46.67,accuracy:1900}};
 await api.gpsLocate(false,true);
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
 await api.gpsLocate(false,true);
 assert.equal(JSON.stringify(env.PR),last);
 assert.equal(vm.runInNewContext("geoClean('São Paulo، محافظة المنيا')",env),'São Paulo، محافظة المنيا');
 console.log('Location, permissions, label and privacy checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
