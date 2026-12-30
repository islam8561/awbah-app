import sys;sys.path.insert(0,'./')
from q import *
P=pickle.load(open('out.pkl','rb')) if 0 else __import__('pickle').load(open('out.pkl','rb'))
NM=[re.sub('^سوره ?','',x) for x in 'الفاتحة البقرة آل_عمران النساء المائدة الأنعام الأعراف الأنفال التوبة يونس هود يوسف الرعد إبراهيم الحجر النحل الإسراء الكهف مريم طه الأنبياء الحج المؤمنون النور الفرقان الشعراء النمل القصص العنكبوت الروم لقمان السجدة الأحزاب سبأ فاطر يس الصافات ص الزمر غافر فصلت الشورى الزخرف الدخان الجاثية الأحقاف محمد الفتح الحجرات ق الذاريات الطور النجم القمر الرحمن الواقعة الحديد المجادلة الحشر الممتحنة الصف الجمعة المنافقون التغابن الطلاق التحريم الملك القلم الحاقة المعارج نوح الجن المزمل المدثر القيامة الإنسان المرسلات النبأ النازعات عبس التكوير الانفطار المطففين الانشقاق البروج الطارق الأعلى الغاشية الفجر البلد الشمس الليل الضحى الشرح التين العلق القدر البينة الزلزلة العاديات القارعة التكاثر العصر الهمزة الفيل قريش الماعون الكوثر الكافرون النصر المسد الإخلاص الفلق الناس'.split()]
assert len(NM)==114;NI={nt(x.replace('_',' ')):i+1 for i,x in enumerate(NM)}
MAN={'حقه تقاته':'حق تقاته','أن لا تخافوا':'ألا تخافوا','فأنجينا الذين':'أنجينا الذين','أو بمعروف':'أو معروف','والذين يصلون ما أمر به':'والذين يصلون ما أمر الله به','وما هذه الحياة':'وما هذه الحياة'}
bad=[];n=0;refs=[]
def seg(sg,ref,k):
    global n
    w=[x for x in sg.split() if re.search('[\u0621-\u064a]',x)]
    if not w:return sg
    c=find(sg)
    if not c:bad.append((k,sg,ref));return None
    n+=1;m=[nt(x) for x in w]
    def ay(x):return AY[T[x[0]][1]]
    best=c
    if ref:
        z=[x for x in c if ay(x)[0]==ref[0] and ref[1]-1<=ay(x)[1]<=ref[2]+1];
        if z:best=z
        else:refs.append((k[14:],ref,[ay(x) for x in c][:4],sg[:60]))
    b=min(best,key=lambda x:sum(nt(T[i][0])!=q for i,q in zip(range(*x),m)) if x[1]-x[0]==len(m) else 9)
    return ' '.join(T[i][0] for i in range(*b))
def refof(x,m):
    r=re.search(r'\(([^(){}]*?)\s*:?\s*(\d+)(?:\s*[-،]\s*(\d+))*[^(){}]*\)\s*:?\s*$',x[:m.start()]) or re.match(r'[^(\w]*\(\s*([^(){}:]*?)\s*:\s*(\d+)(?:\s*[-،]\s*(\d+))*[^()]*\)',x[m.end():]) or re.match(r'[^\[\w]*\[\s*([^\[\]:]*?)\s*:\s*(\d+)(?:\s*[-،]\s*(\d+))*[^\]]*\]',x[m.end():])
    if not r:return None
    s=NI.get(nt(r[1]).strip());
    if not s:return None
    v=sorted([int(r[2]),int(r[3] or r[2])]);return (s,v[0],v[1])
if __name__=='__main__':
    for k in P:
        for i,x in enumerate(P[k]):
            for a,b in MAN.items():
                x=re.sub(r'\{[^{}]*\}',lambda m:m[0].replace(a,b),x)
            def f(m):
                if not re.search('[\u0621-\u064a]',m[1]):return m[0]
                ref=refof(x,m);ps=re.split(r'(\.\.\.|\*|\([^)]*\)|\[[^\]]*\])',m[1]);o=[]
                for j,p in enumerate(ps):
                    if j%2 or not re.search('[\u0621-\u064a]',p):o.append(p.strip());continue
                    y=seg(p,ref,k)
                    if y is None:return m[0]
                    o.append(y)
                return '﴿'+' '.join(q for q in o if q)+'﴾'
            P[k][i]=re.sub(r'\{([^{}]*)\}',f,x)
    print('آيات من المصحف',n,'لسه',len(bad))
    for b in bad:print(b[0][14:],b[2],b[1][:260])
    print('مرجع مختلف',len(refs));[print(' ',r) for r in refs]
    __import__('pickle').dump(P,open('vs.pkl','wb'))
