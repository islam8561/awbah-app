import sys;sys.path.insert(0,'./')
from v import *
import difflib
QJ=json.load(open('../../../www/data/quran.json',encoding='utf8'))
E=QJ['e']
CN=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6]
assert sum(CN)==6236
AY=[(s+1,a+1) for s,n in enumerate(CN) for a in range(n)]
kk=lambda s:re.sub('و+','و',nt(s).replace('ا','').replace('ي',''))
T=[];K='';P0=[]   # كلمات المصحف، والمفتاح المتصل، وبداية كل كلمة
for i,x in enumerate(E):
    for w in x.split():
        if not re.search('[\u0621-\u064a]',w):continue
        P0.append(len(K));T.append((w,i));K+=kk(w)
P0.append(len(K));import bisect
st={}
for i,p in enumerate(P0):st.setdefault(p,i)
en={}
for i,p in enumerate(P0):en[p]=i
def find(seg):
    """بيرجّع (أول كلمة، بعد آخر كلمة) في المصحف لو المقطع مطابق (من غير تشكيل ومدود الرسم)، وإلا None"""
    w=[x for x in seg.split() if re.search('[\u0621-\u064a]',x)];k=kk(' '.join(w)).replace(' ','')
    k=re.sub('[^\u0621-\u064a]','',k);r=[];i=K.find(k)
    if len(k)<4:return r
    while i>=0:
        if i in st and i+len(k) in en:r.append((en[i],st[i+len(k)]))
        i=K.find(k,i+1)
    return r
if __name__=='__main__':
    print(E[0],E[7],E[300][:80]);ok=0;b=[]
    for k in order:
        t,ps=body(k)
        for x in ps:
            for m in re.finditer(r'\{([^{}]*)\}',x):
                for seg in re.split(r'\.\.\.|…|\*',re.sub(r'\([^)]*\)|\[[^\]]*\]','',m[1])):
                    if not re.search('[\u0621-\u064a]',seg):continue
                    if find(seg):ok+=1
                    else:b.append((k[14:].replace('الصفحة ',''),re.sub('[\u064b-\u0652]','',seg),x[max(0,m.start()-30):m.start()]))
    print('مطابق',ok,'مش مطابق',len(b))
    for r in b:print(r[0],'|',r[1][:230],'|',r[2])
