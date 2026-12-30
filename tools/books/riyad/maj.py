"""بعد out.py: أي موضع اتفقت فيه التلات طبعات المستقلة (دار الفكر، الفحل، الأرنؤوط) على قراءة غير نصنا = نصها"""
import sys;sys.path.insert(0,'./')
from col import *
from fix import wraw,F,SUR
P=pickle.load(open('out.pkl','rb'));PX='رياض الصالحين/';W3=[f for f in F if not f.startswith('Shia')];T={f:wraw(f) for f in W3}
SD=lambda s:re.sub('[\u064b-\u0652\u0670]','',s)
SUW={nt(w) for n in open('./suras.txt',encoding='utf8').read().split('\n') for w in n.split()}
LEFT={'به','له','لي','عمر','ابي','سنين','حوله','سهم','نطفه','بفتحها','فقال','علينا','وشرحنا','ذلك'}
ORT={'اولوا','واولوا','روسهم','مئه','هاهنا','ملاوه','الخ'}
def clean(r):
    r=re.sub(r'^[^\[\]]*\d[^\[\]]*\]،?\s*','',r);r=re.sub(r'^[\s.]*\d+ - ','',r);r=re.sub(r'\s-\s(?=رضي|عز)|(?<=عنه) -',' ',r)
    r=re.sub(r'#+ ?\||#','',r);r=r.replace('صلى الله عليه وسلم','ﷺ');r=re.sub(r'\s*-\s*(ﷺ|رضي الله عن\w+)\s*-\s*',r' \1 ',' '+r+' ');r=re.sub(r'\[[^\]]*\d[^\]]*\]','',r);return re.sub(r'\s+',' ',r).strip(' -')
def step(show=False):
    tk=[(w,k,pi,s,e) for k in order for pi,x in enumerate(P[k]) for w,s,e in toks(x)];a=[t[0] for t in tk];N=len(a);M={f:align(a,[t[0] for t in T[f][1]]) for f in W3}
    bad=[all(M[f][i] is None for f in W3) for i in range(N)]
    gap=[i>0 and all(M[f][i] is not None and M[f][i-1] is not None and M[f][i]>M[f][i-1]+1 for f in W3) for i in range(N)]
    E=[];i=1
    while i<N-1:
        if not(bad[i] or gap[i]):i+=1;continue
        j=i
        while j<N-1 and bad[j]:j+=1
        rg=[(M[f][i-1]+1,M[f][j]) if M[f][i-1] is not None and M[f][j] is not None and 0<=M[f][j]-M[f][i-1]-1<40 else None for f in W3]
        me=tuple(a[i:j])
        if all(rg):
            R=[tuple(t[0] for t in T[f][1][r[0]:r[1]]) for f,r in zip(W3,rg)]
            if R[0]==R[1]==R[2] and ''.join(R[0])!=''.join(me):
                b=R[0];w,k,pi,s,e=tk[i];x=P[k][pi];same=tk[i-1][1:3]==tk[i][1:3]
                raw=clean(re.sub(r'\s+',' ',T[W3[0]][0][T[W3[0]][1][rg[0][0]][1]:T[W3[0]][1][rg[0][1]-1][2]])) if b else ''
                inq=x[:s].count('{')>x[:s].count('}') and j>i;skip=('ﷺ' in me and 'ﷺ' not in b and len(me)==1) or ' '.join(me) in SUR or ' '.join(b) in SUR or inq or (pi==0 and i!=j and tk[i][2]==0 and s==0) or b[:1]==('كتاب',) or (len(b)>1 and b[-1:]==('باب',))
                SS=lambda t:bool(t) and all(w in SUW or w in('سوره','الايه','الايات','وال') for w in t)
                if SS(me) or SS(b):skip=True
                HON={'رضي','الله','عنه','عنها','عنهما','عنهم','تعالي','وجل','عز','سبحانه','وتعالي','ﷺ','النبي','رسول'}
                if set(b)<=HON and set(me)<=HON and not(len(me)==len(b)==1 and me[0] in('عنه','عنها') and b[0]=='عنهما'):skip=True
                if set(b)&ORT or b==('و',) or (i==j and '}' in x[tk[i-1][4] if same else 0:s] and same):skip=True
                if re.match(r'\s*\d+[\d،: ]*\)',x[tk[j-1][4] if j>i else s:]) or b==tuple('فهو مومن ومن جاهدهم بلسانه'.split()):skip=True
                if j>i and re.search(r'[{}]',x[s:tk[j-1][4]]):skip=True
                if any(tk[q][1:3]!=(k,pi) for q in range(i,j)):skip=True
                if x[:s].count('{')>x[:s].count('}') and i==j:skip=True
                if not skip:
                    if j>i:
                        e2=tk[j-1][4];E.append((k,pi,s,e2,raw))
                    elif not same:
                        pk,pp,pe=tk[i-1][1],tk[i-1][2],tk[i-1][4]
                        if len(b)==1 and b[0] in('وعنه','وقوله','وعن','عن'):
                            if not re.match(r'(\d+- )?و?(عن|قوله)',x):E.append((k,pi,s,s,raw+' '))
                        else:E.append((pk,pp,pe,pe,' '+raw) if len(b)<=3 else (pk,pp,len(P[pk][pp]),len(P[pk][pp]),' '+raw))
                    else:
                        g=x[tk[i-1][4]:s];E.append((k,pi,tk[i-1][4],tk[i-1][4],' '+raw) if g.strip() and b[0] in LEFT else (k,pi,s,s,raw+' '))
        i=max(j,i+1)
    for k,pi,s,e,n in sorted(E,key=lambda r:(r[0],r[1],-r[2],-r[3])):
        x=P[k][pi];P[k][pi]=x[:s]+n+x[e:]
        if show:print(k[14:].replace('الصفحة ','')[:16],pi,'|',SD(x[max(0,s-22):s]),'[',SD(x[s:e]),'→',n,']',SD(x[e:e+18]))
    return len(E)
if __name__=='__main__':
    print('اتصلّح',step(len(sys.argv)>1));print('وبعدها',step(True))
    for k in P:P[k]=[re.sub(r'\s+([،؛:.؟!)»])',r'\1',re.sub(r'\s+',' ',x)).strip() for x in P[k]]
    for k in P:
        for i,x in enumerate(P[k]):
            x=P[k][i]=re.sub(r'^(\d+)-\s*\.\s*\d+\s*-\s*',r'\1- ',x).replace('(قال الله عز وجل العز','(قال الله عز وجل: العز').replace('[]','').replace('( أيها','(أيها').replace('(وقوله وولت','وقوله (وولت')
            if 'يا بني عبد شمس' in x:P[k][i]=re.sub(r'«يا بني عبد شمس\s*:?\s*\(','(يا بني عبد شمس، ',x);pass
    pickle.dump(P,open('out.pkl','wb'))
