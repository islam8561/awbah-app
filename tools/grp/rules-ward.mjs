/* قواعد «ورد مشترك» في firestore.rules. التشغيل: bash tools/grp/run.sh */
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {readFileSync} from 'fs';import firebase from 'firebase/compat/app';import 'firebase/compat/firestore';
const env=await initializeTestEnvironment({projectId:'demo-awbah',firestore:{rules:readFileSync('firestore.rules','utf8'),host:'127.0.0.1',port:+(process.env.FS_PORT||8089)}});
const inc=firebase.firestore.FieldValue.increment,ts=firebase.firestore.FieldValue.serverTimestamp;
const db=u=>env.authenticatedContext(u).firestore();const G='grp/ABCDE23456';
const base=(u,o={})=>({t:'سورة البقرة',k:'done',n:0,end:'',at:ts(),m:1,d:0,c:0,amt:0,enc:0,...o});
async function create(fs,u,o={},id=G,mo={}){const r=fs.doc(id),b=fs.batch();b.set(r,base(u,o));b.set(r.collection('m').doc(u),{at:ts(),d:0,c:0,a:0,...mo});return b.commit()}
async function join(fs,u,id=G,dm=1){const r=fs.doc(id),b=fs.batch();b.set(r.collection('m').doc(u),{at:ts(),d:0,c:0,a:0});b.update(r,{m:inc(dm)});return b.commit()}
async function done(fs,u,a=0,da=a,id=G){const r=fs.doc(id),b=fs.batch();b.update(r.collection('m').doc(u),{d:1,a});b.update(r,{d:inc(1),amt:inc(da)});return b.commit()}
async function cnt(fs,u,x,gx=x,id=G){const r=fs.doc(id),b=fs.batch();b.update(r.collection('m').doc(u),{c:inc(x)});b.update(r,{c:inc(gx)});return b.commit()}
async function tq(fs,u,id=G){const r=fs.doc(id),b=fs.batch();b.set(r.collection('tq').doc(u),{at:ts()});b.update(r,{enc:inc(1)});return b.commit()}
let ok=0,bad=0;const t=async(n,p)=>{try{await p;ok++;console.log('✓',n)}catch(e){bad++;console.log('✗',n,e.message)}};
const A=db('alice'),B=db('bob'),C=db('carol');
await t('create',assertSucceeds(create(A,'alice')));
await t('create same code again fails',assertFails(create(B,'bob')));
await t('create bad code fails',assertFails(create(A,'alice',{},'grp/abcde23456')));
await t('create with O fails',assertFails(create(A,'alice',{},'grp/ABCDO23456')));
await t('create without member fails',assertFails(A.doc('grp/XYZXYZX234').set(base('alice'))));
await t('create m=5 fails',assertFails(create(A,'alice',{m:5},'grp/XYZXYZX235')));
await t('create with creator id fails',assertFails(create(A,'alice',{by:'alice'},'grp/XYZXYZX236')));
for(const id of ['ABC234','ABCDE2345','ABCDE234567'])await t('create code length '+id.length+' fails',assertFails(create(A,'alice',{},'grp/'+id)));
await t('create bad k fails',assertFails(create(A,'alice',{k:'x'},'grp/XYZXYZX237')));
await t('create long title fails',assertFails(create(A,'alice',{t:'x'.repeat(61)},'grp/XYZXYZX238')));
await t('bob joins',assertSucceeds(join(B,'bob')));
await t('bob joins again fails',assertFails(join(B,'bob')));
await t('carol join +2 fails',assertFails(join(C,'carol',G,2)));
await t('carol bare m bump fails',assertFails(C.doc(G).update({m:inc(1)})));
await t('bob done',assertSucceeds(done(B,'bob')));
await t('bob done twice fails',assertFails(done(B,'bob')));
await t('carol done without join fails',assertFails(done(C,'carol')));
await t('alice done amt mismatch fails',assertFails(done(A,'alice',100,999)));
await t('alice done',assertSucceeds(done(A,'alice',0)));
const S2='grp/SADSADS234';await t('sadaqa create',assertSucceeds(create(A,'alice',{k:'sadaqa'},S2)));
await t('sadaqa done 2500',assertSucceeds(done(A,'alice',2500,2500,S2)));
await t('sadaqa too much fails',assertFails((async()=>{await join(B,'bob',S2);return done(B,'bob',100001,100001,S2)})()));
const C2='grp/CNTCNTC234';await t('count create',assertSucceeds(create(A,'alice',{k:'count',n:10000},C2)));
await t('count +500',assertSucceeds(cnt(A,'alice',500,500,C2)));
await t('count +500 again',assertSucceeds(cnt(A,'alice',500,500,C2)));
await t('count mismatch fails',assertFails(cnt(A,'alice',10,500,C2)));
await t('count >10000 fails',assertFails(cnt(A,'alice',10001,10001,C2)));
await t('count non-member fails',assertFails(cnt(C,'carol',5,5,C2)));
await t('tq non-member fails',assertFails(tq(C,'carol')));
await t('tq on missing ward fails',assertFails(C.doc('grp/ZZZZZ99999/tq/carol').set({at:ts()})));
await t('tq doc without counter fails',assertFails(B.doc(G+'/tq/bob').set({at:ts()})));
await t('counter without tq doc fails',assertFails(B.doc(G).update({enc:inc(1)})));
await t('tq',assertSucceeds(tq(B,'bob')));
await t('tq twice fails',assertFails(tq(B,'bob')));
await t('change title fails',assertFails(A.doc(G).update({t:'x'})));
await t('delete fails',assertFails(A.doc(G).delete()));
await t('read other member fails',assertFails(A.doc(G+'/m/bob').get()));
/* القراية للأعضاء بس، ومن غير ما الرفض يقول إن الورد موجود */
const U=env.unauthenticatedContext().firestore(),why=async p=>{try{await p;return'ok'}catch(e){return e.code}};
await t('guest get fails',assertFails(U.doc(G).get()));await t('signed non-member get fails',assertFails(C.doc(G).get()));
await t('signed non-member snapshot fails',assertFails(new Promise((y,n)=>C.doc(G).onSnapshot(y,n))));
await t('member get ok',assertSucceeds(B.doc(G).get()));await t('member snapshot ok',assertSucceeds(new Promise((y,n)=>B.doc(G).onSnapshot(y,n))));
{const a=await why(C.doc(G).get()),b=await why(C.doc('grp/ZZZZZ99999').get());await t('same answer for real and missing ward ('+a+')',a===b&&a!=='ok'?Promise.resolve():Promise.reject(new Error(a+' / '+b)))}
{const u=`http://127.0.0.1:${process.env.FS_PORT||8089}/v1/projects/demo-awbah/databases/(default)/documents/`,h=async p=>(await fetch(u+p)).status;
 const s=[await h(G),await h('grp/ZZZZZ99999'),await h('grp')];await t('raw HTTP without sign-in is 403: '+s,s.every(x=>x===403)?Promise.resolve():Promise.reject(new Error(''+s)))}
console.log('  انضمام برمز غلط ← الكود اللي بيرجع:',await why(join(C,'carol','grp/ZZZZZ99999')));
await t('join missing ward fails',assertFails(join(C,'carol','grp/ZZZZZ99999')));
await t('join without reading first ok',assertSucceeds(join(C,'carol')));await t('then read ok',assertSucceeds(C.doc(G).get()));
await t('member cannot list members',assertFails(C.collection(G+'/m').get()));await t('member cannot list tq',assertFails(C.collection(G+'/tq').get()));
{const D=(await A.doc(G).get()).data(),k=Object.keys(D).sort().join();await t('ward holds no user id: '+k,k==='amt,at,c,d,enc,end,k,m,n,t'&&!/alice|bob|carol/.test(JSON.stringify(D))?Promise.resolve():Promise.reject(new Error(k)))}
await t('users own ok',assertSucceeds(A.doc('users/alice/days/x').set({a:1})));
await t('users other fails',assertFails(A.doc('users/bob/days/x').get()));
const r=async id=>JSON.stringify((await A.doc(id).get()).data(),(k,v)=>k==='at'?undefined:v);
/* (بعد ١٨٢) كل واحد يحذف سجله هو بس، والأعداد ما تتغيّرش */
await t('delete other member record fails',assertFails(A.doc(G+'/m/bob').delete()));await t('delete other tq fails',assertFails(A.doc(G+'/tq/bob').delete()));await t('guest delete fails',assertFails(U.doc(G+'/m/bob').delete()));
{const n0=await r(G);await t('delete own m and tq',assertSucceeds((()=>{const b=B.batch();b.delete(B.doc(G+'/m/bob'));b.delete(B.doc(G+'/tq/bob'));return b.commit()})()));await t('totals unchanged',n0===await r(G)?Promise.resolve():Promise.reject(new Error('changed')));await t('no read after delete',assertFails(env.authenticatedContext('bob').firestore().doc(G).get()))}
console.log('G',await r(G),'S',await r(S2),'C',await r(C2));
console.log('ok',ok,'bad',bad);await env.cleanup();process.exit(bad?1:0);
