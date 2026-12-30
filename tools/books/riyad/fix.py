import sys;sys.path.insert(0,'./')
from col import *
F=['Shamela0002348-ara5','Shamela0012014-ara1.mARkdown','Shia002208-ara2','JK000073-ara2']
def wraw(f):
    s=open(B+'wit/0676Nawawi.RiyadSalihin.'+f,encoding='utf8').read();s=s[s.find('#META#Header#End#'):]
    s=re.sub(r'PageV\d+P\d+|ms\d+|\n~~',' ',s);s=re.sub(r'\(\d+\)|\[\d+\]','',s);return s,toks(s)
SUR=set('الفاتحه البقره العنكبوت الذاريات الاعراف النحل الحج غافر يونس مريم الفرقان الاحزاب النور هود النسا المايده التغابن المنافقون المومنون الحديد الفجر البينه فاطر'.split())|{'ال عمران'}
def run(lim=75,verbose=True):
    paras,tk=load();a=[t[0] for t in tk];N=len(a);W_={f:wraw(f) for f in F};MP={f:align(a,[t[0] for t in W_[f][1]]) for f in F}
    mark=[sum(MP[f][i] is None for f in F) for i in range(N)]
    gap=[0]*(N+1)
    for i in range(1,N):
        for f in F:
            m=MP[f]
            if m[i] is not None and m[i-1] is not None and m[i]!=m[i-1]+1:gap[i]+=1
    sp=[];i=1
    while i<N-1:
        if mark[i]>=3:
            j=i
            while j<N-1 and mark[j]>=3:j+=1
            sp.append((i,j));i=j
        elif gap[i]>=3 and mark[i-1]<3:sp.append((i,i));i+=1
        else:i+=1
    ed=[];un=[]
    for lo,hi in sp:
        L,H=lo,hi
        def rd(f):
            m=MP[f]
            if m[L-1] is None or m[H] is None or m[H]<=m[L-1] or m[H]-m[L-1]-1>H-L+lim:return None
            return (m[L-1]+1,m[H])
        for _ in range(5):
            rs={f:rd(f) for f in F}
            if sum(r is not None for r in rs.values())>=3:break
            L=max(1,L-1);H=min(N-2,H+1)
        w=lambda f:tuple(x[0] for x in W_[f][1][rs[f][0]:rs[f][1]])
        rs={f:r for f,r in rs.items() if r};me=tuple(a[L:H]);R=[w(f) for f in rs]
        if me in R:continue
        c=collections.Counter(R).most_common()
        if not c:un.append((L,H,me,[]));continue
        best,n=c[0]
        if n<3:un.append((L,H,me,c));continue
        if n<len(R) and any(''.join(r)==''.join(me) for r in R) and me[:1]!=('و',) and not any(len(r)>len(me) for r in R):continue
        if best and best[0]=='و' and ''.join(best)==''.join(me):continue
        if ''.join(best)==''.join(me) and me[:1]==('و',):
            pass
        if set(me)<={'ﷺ'} and not best:continue
        if (not best and ' '.join(me) in SUR) or (not me and ' '.join(best) in SUR):continue
        f=next(f for f in F if f in rs and w(f)==best);x,y=rs[f]
        # أقل فرق ممكن: شيل اللي متطابق من الأول والآخر
        p=0
        while p<min(len(me),len(best)) and me[p]==best[p]:p+=1
        q=0
        while q<min(len(me),len(best))-p and me[-1-q]==best[-1-q]:q+=1
        L2,H2,x2,y2=L+p,H-q,x+p,y-q;T=W_[f][1];raw=re.sub(r'\s+',' ',W_[f][0][T[x2][1]:T[y2-1][2]]) if y2>x2 else ''
        ed.append((L2,H2,' '.join(a[L2:H2]),raw,n,f))
    return paras,tk,ed,un,W_,MP
if __name__=='__main__':
    paras,tk,ed,un,W_,MP=run();pickle.dump((paras,tk,ed,un),open('fix.pkl','wb'))
    print('تصحيحات',len(ed),'محتاجة نظر',len(un))
    for L,H,m,raw,n,f in ed:
        if H==L or len(raw)>60 or not raw:
            p,pi,x=paras[tk[L][1]];sm=tk[L][1]==tk[L-1][1];print(p[-18:],pi,'نفس الفقرة' if sm else 'أول فقرة','|',repr(re.sub('[\u064b-\u0652]','',x[max(0,tk[L][2]-25):tk[L][2]])),'<<',m[:50],'=>',raw[:330],'>>',re.sub('[\u064b-\u0652]','',x[(tk[H-1][3] if H>L else tk[L][2]):][:22]))
    print('=== نظر')
    for L,H,me,c in un:
        p,pi,x=paras[tk[L][1]];print(p[-18:],pi,'|',' '.join(me)[:90],'|',[(' '.join(r)[:200],n) for r,n in c])
