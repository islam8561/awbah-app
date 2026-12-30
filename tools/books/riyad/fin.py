import sys;sys.path.insert(0,'./')
from q import *
import pickle,os
P=pickle.load(open('vs.pkl','rb'));PX='رياض الصالحين/'
def sl(s,a1,a2,w1=None,w2=None):
    ids=[i for i,(x,y) in enumerate(AY) if x==s and a1<=y<=a2];w=[t for t,i in T if i in set(ids)]
    i=0 if not w1 else w.index(w1);j=len(w) if not w2 else max(k for k,x in enumerate(w) if x==w2)+1
    return '﴿'+' '.join(w[i:j])+'﴾'
V={('الصفحة السادسة والخمسون','وما هذه الحياة'):sl(29,64,64),('الصفحة الثامنة والخمسون','وما خلقت الإنس'):sl(51,56,57),('الصفحة السادسة والستون','يا أيها الذين آمنوا لا تلهكم'):sl(63,9,11),('الصفحة السادسة والسبعون','ولمن صبر'):sl(42,43,43),('الصفحة 188','أقم الصلاة'):sl(11,114,114,None,'السيئات'),('الصفحة 238','واعبدوا الله'):sl(4,36,36,None,'أيمانكم'),('الصفحة 289','وإذا سألتموهن'):sl(33,53,53,'وإذا','حجاب'),('الصفحة 315','لا يؤاخذكم'):sl(5,89,89,None,'أيمانكم'),('الصفحة 366','إن الذين إذا'):sl(7,201,201)}
for k in V:print(k[0],V[k])
R=[('الصفحة الثانية عشر','لمع المحسنين','29)','69)'),('الصفحة الثالثة عشر','واستغفره','الفتح','النصر'),('الصفحة التاسعة عشر','ما فرطنا','8','38'),('الصفحة العشرون','قرة أعين','24','74'),('الصفحة الحادية والعشرون','ولتكن منكم','84','104'),('الصفحة الرابعة والثلاثون','واصبر نفسك','281','28'),('الصفحة 261','لبالمرصاد','16','14'),('الصفحة 280','وبالوالدين','26','36')]
for (k,a),v in V.items():
    c=0
    for i,x in enumerate(P[PX+k]):
        y=re.sub(r'\{([^{}]*)\}',lambda m:v if m[1].strip().startswith(a) else m[0],x)
        if y!=x:P[PX+k][i]=y;c+=1
    assert c==1,(k,a,c)
for k,a,o1,n1 in R:
    c=0
    for i,x in enumerate(P[PX+k]):
        j=x.find(a)
        if j<0 or o1 not in x or '﴿' not in x:continue
        # المرجع اللي جنب الآية
        p1=x.rfind('﴿',0,j);p2=x.find('﴾',j);sb=x[p2:];sa=x[:p1]
        if re.match(r'﴾[^\w]*\([^)]*'+re.escape(o1),sb):x=x[:p2]+sb.replace(o1,n1,1)
        elif o1 in sa[-25:]:q=sa.rfind(o1);x=sa[:q]+n1+sa[q+len(o1):]+x[p1:]
        else:print('??',k,x[:200]);continue
        P[PX+k][i]=x;c+=1;break
    assert c==1,(k,a,c)
def quo(x):
    x=re.sub(r'(?<=[:،؛.؟!])"(?=[\u0621-\u064a])',' "',x)
    def f(m):
        a=x[:m.start()].rstrip();b=x[m.end():]
        if not a or a[-1] in ':،؛' or (x[m.start()-1] in ' (' and b[:1].strip()):return ' «'
        return '» '
    x=re.sub(r'\s*"\s*',lambda m:f(m),x) if '"' in x else x
    x=re.sub(r'»\s+([،؛:.؟!)])',r'»\1',x);return re.sub(r'\(\s+«','(«',x)
def bal(x,o1,c1):
    st=[];rm=set()
    for j,ch in enumerate(x):
        if ch==o1:st.append(j)
        elif ch==c1:
            if st:st.pop()
            else:rm.add(j)
    rm|=set(st);return ''.join(ch for j,ch in enumerate(x) if j not in rm)
SP=[('[اثنتي] ',''),('[اثنتان] ',''),('عبد[حبشي]','عبد حبشي'),('[بِوُقِيَّتَيْنِ ودرهم أو درهمين]','بِوُقِيَّتَيْنِ ودرهم أو درهمين'),(' * ',' '),('56،75','56، 57'),('إلى آخرها (الأحزاب متفق','إلى آخرها (الأحزاب 23). متفق'),('{أو غير ذلك','"أو غير ذلك')]
done=collections.Counter()
for k in P:
    for i,x in enumerate(P[k]):
        for a,b in SP:
            if a in x:done[a]+=1;x=x.replace(a,b)
        if x.startswith('وقال تعالى: ') and 'إن في خلق السم' in x and '}' in x:done['190']+=1;x='وقال تعالى: '+sl(3,190,191,None,'سبحانك')+' الآيات (آل عمران: 190، 191)'
        x=x.replace('>',')');x=re.sub(r'﴾\s*\[([^\]]*)\]',r'﴾ (\1)',x);x=quo(x)
        x=re.sub(r'(?:^|(?<=\s))و (?=[\u0621-\u064a(])','و',x)
        P[k][i]=re.sub(r'\s+',' ',bal(bal(x,'(',')'),'«','»')).strip()
print(done)
CH=[];kit=None
for k in order:
    ps=[re.sub(r'\{([^{}]*)\}',r'«\1»',x) for x in P[k]];ps=[bal(re.sub(r'\s+([،.:؛؟])',r'\1',x),'«','»') for x in ps];nm=k[len(PX):];t=ps[0]
    if len(ps)==1 and nm.startswith('كتاب'):
        kit=re.sub(r'\s+',' ',t) if nm!='كتاب المقدمات' else None;continue
    if 'المنثورات' in nm:t='كتاب المنثورات والملح'+(' (٢)' if nm.startswith('تتمة كتاب') else ' (٣)' if nm.startswith('تتمة 2') else '')
    elif nm.startswith('كتاب'):kit=nm.replace(' صلى الله عليه وسلم',' ﷺ')
    if nm in('الصفحة 233','الصفحة 234'):kit={'الصفحة 233':'كتاب الاعتكاف','الصفحة 234':'كتاب الحج'}[nm]
    if t.startswith('مقــدمة') or 'قدمة المؤلف' in t:t='مقدمة المؤلف'
    if kit and 'المنثورات' not in nm:
        t=(kit+': '+t) if t!=kit else t
        kit=None
    t=t.replace('طيبب الكلام وطلاقته','طيب الكلام وطلاقة') if 'طيبب' in t else t
    CH.append({'n':len(CH)+1,'title':t.rstrip('.'),'items':[{'t':x} for x in ps[1:]]})
for c in CH:
    for i in c['items']:i['t']=re.sub('يا(?=أيها|أيتها|أهل|أولي|أبت)','يا ',i['t'])
z=[i for c in CH for i in c['items'] if i['t'].startswith('520- ')];z[1]['t']='521'+z[1]['t'][3:]
BK={'id':'riyad','title':'رياض الصالحين','author':'الإمام يحيى بن شرف النووي','credit':'النص من ويكي مصدر — ar.wikisource.org — CC BY-SA 4.0، مع تصحيح أخطاء النقل بمقابلته بطبعات الكتاب','chapters':CH}
out=json.dumps(BK,ensure_ascii=False,separators=(',',':'));open('riyad-out.json','w',encoding='utf8').write(out)
al='\n'.join(i['t'] for c in CH for i in c['items'])
print(len(CH),sum(len(c['items']) for c in CH),len(out.encode()))
print('رموز',collections.Counter(re.findall(r'[^\u0621-\u0652\u0670ﷺ\s\d.،؛:؟!()«»﴿﴾\-]',al)).most_common(30))
n=[int(m[1]) for m in re.finditer(r'(?m)^(\d{1,4})- ',al)];print(len(n),[(a,b) for a,b in zip(n,n[1:]) if b!=a+1])
for o1,c1 in ('()','«»','﴿﴾'):
    b=[i['t'][:90] for c in CH for i in c['items'] if i['t'].count(o1)!=i['t'].count(c1)];print(o1,len(b),b[:8])
print([c['title'][:70] for c in CH][:6],[c['title'][:60] for c in CH if c['title'].startswith('كتاب')])
