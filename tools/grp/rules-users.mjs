/* التشغيل: bash tools/grp/run.sh */
/* نفس مسارات نسخة ١٦٨ (المزامنة) على القواعد الجديدة: لازم كلها تشتغل زي ما هي، ومحدش يشوف بيانات غيره */
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {readFileSync} from 'fs';
const env=await initializeTestEnvironment({projectId:'demo-awbah',firestore:{rules:readFileSync('firestore.rules','utf8'),host:'127.0.0.1',port:+(process.env.FS_PORT||8089)}});
let ok=0,bad=0;const t=async(n,p)=>{try{await p;ok++}catch(e){bad++;console.log('✗',n,e.message)}};
const A=env.authenticatedContext('alice').firestore(),B=env.authenticatedContext('bob').firestore(),U=env.unauthenticatedContext().firestore();
const P=['days/2026-12-22','subs/a','alarms/a','notes/a','config/custom','config/hifz','config/items','config/khatmat','config/library','config/nisa','config/prayer','config/quran','config/ramadan','config/tally','config/tasks','config/ui','config/vault'];
for(const p of P){const r='users/alice/'+p;
  await t('own set '+p,assertSucceeds(A.doc(r).set({_t:1,x:1})));await t('own get '+p,assertSucceeds(A.doc(r).get()));
  await t('other get '+p,assertFails(B.doc(r).get()));await t('other set '+p,assertFails(B.doc(r).set({x:2})));
  await t('guest get '+p,assertFails(U.doc(r).get()));await t('guest set '+p,assertFails(U.doc(r).set({x:2})))}
for(const c of ['days','subs','alarms','notes','config']){await t('own list '+c,assertSucceeds(A.collection('users/alice/'+c).get()));await t('other list '+c,assertFails(B.collection('users/alice/'+c).get()));await t('guest list '+c,assertFails(U.collection('users/alice/'+c).get()))}
for(const p of P)await t('own delete '+p,assertSucceeds(A.doc('users/alice/'+p).delete()));
await t('list all users',assertFails(A.collection('users').get()));
await t('other collection',assertFails(A.doc('foo/x').set({a:1})));await t('other collection read',assertFails(A.doc('foo/x').get()));
await A.doc('grp/ABC234').get();
await t('guest cannot list wards',assertFails(U.collection('grp').get()));await t('signed cannot list wards',assertFails(A.collection('grp').get()));
await t('signed cannot query wards',assertFails(A.collection('grp').where('t','>','').limit(1).get()));await t('cannot list members',assertFails(A.collection('grp/ABC234/m').get()));
await t('missing ward get ok',assertSucceeds(A.doc('grp/ZZZ999').get()));
console.log('168 paths: ok',ok,'bad',bad);await env.cleanup();process.exit(bad?1:0);
