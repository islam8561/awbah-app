#!/usr/bin/env python3
"""«أحاديث رمضان مع شرحها»: مختارات من docs/books/hadeethenc.json (موسوعة الأحاديث النبوية) متقسمة أبواب.
النص والتخريج والشرح والفوائد منقولين زي ما هم من الملف الأصلي، من غير أي تعديل. المفتاح = أول كلمات الحديث بعد شيل التشكيل، ورقم الباب في الأصل.
حديث دعاء ليلة القدر من docs/books/tirmidhi.json (٣٥١٣)، من غير شرح لأنه مش في الموسوعة.
التشغيل: python3 tools/books/ramadan.py   ← بيكتب docs/books/hadeethenc-ramadan.json ويحدّث الحجم في index.json"""
import json,os,re,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','docs','books')
load=lambda f:json.load(open(os.path.join(R,f),encoding='utf8'))
SRC=load('hadeethenc.json');nt=lambda s:re.sub('[\u064b-\u0652\u0670\u200c-\u200f]','',s)
PICK=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ramadan.json'),encoding='utf8'))
out=[];seen=set()
for n,(title,keys) in enumerate(PICK,1):
    items=[]
    for ci,key in keys:
        if ci=='tirmidhi':
            h=[i for c in load('tirmidhi.json')['chapters'] for i in c['items'] if i.get('n')==key];assert len(h)==1
            items.append({'t':h[0]['t'],'s':'رواه الترمذي، وقال: حديث حسن صحيح'});continue
        h=[i for i in SRC['chapters'][ci]['items'] if key in nt(i['t'])];assert len(h)==1,(title,ci,key,len(h))
        k=nt(h[0]['t'])[:150];assert k not in seen,('مكرر',key);seen.add(k)
        assert re.search('صحيح|حسن',h[0]['s']),h[0]['s'];items.append(h[0])
    out.append({'n':n,'title':title,'items':items})
B={'id':'hadeethenc-ramadan','title':'أحاديث رمضان مع شرحها','author':'موسوعة الأحاديث النبوية','credit':SRC['credit'],'chapters':out}
f=os.path.join(R,B['id']+'.json');open(f,'w',encoding='utf8').write(json.dumps(B,ensure_ascii=False,separators=(',',':')))
I=load('index.json');size=os.path.getsize(f);e=next((b for b in I['books'] if b['id']==B['id']),None)
if not e:
    src=next(b for b in I['books'] if b['id']=='hadeethenc')
    e={'id':B['id'],'title':B['title'],'author':B['author'],'cat':'رمضان','file':B['id']+'.json','size':0,'license':src['license'],'credit':B['credit']}
    I['books'].insert(0,e)
e['size']=size
if '--print' not in sys.argv:open(os.path.join(R,'index.json'),'w',encoding='utf8').write(json.dumps(I,ensure_ascii=False,indent=1)+'\n')
print(size,[(c['title'],len(c['items'])) for c in out],sum(len(c['items']) for c in out))
