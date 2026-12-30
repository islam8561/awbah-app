import sys;sys.path.insert(0,'./')
from col import *
paras,tk,ed,un=pickle.load(open('fix.pkl','rb'))
P={}
for k,pi,x in paras:P.setdefault(k,[]).append(x)
def clean(r):
    r=re.sub(r'#+ ?\||#','',r);r=re.sub(r'صلى الله عليه وسلم','ﷺ',r);r=re.sub(r'\s-\s*(ﷺ|رضي الله عن\w+)\s-\s',r' \1 ',r+' ').strip();return re.sub(r'\s+',' ',r)
E=[]   # [صفحة، فقرة، من، إلى، القديم، الجديد]
SKIP={('الصفحة الرابعة',21),('الصفحة الخامسة',5),('الصفحة الخامسة',35),('الصفحة الحادية عشر',14),('الصفحة الثانية عشر',3),('الصفحة السادسة عشر',5),('الصفحة الثامنة والسبعون',3),('الصفحة 268',0),('الصفحة 233',0),('الصفحة 234',0),('كتاب العلم',0),('كتاب حمد الله تعالى وشكره',0),('كتاب الصلاة على رسول الله صلى الله عليه وسلم',0),('الصفحة 283',0),('تتمة كتاب المنثورات والملح',0),('تتمة 2 كتاب المنثورات والملح',0),('كتاب المنثورات والملح',0)}
for L,H,m,raw,n,f in ed:
    raw=clean(raw)
    if 'انظر الحديث رقم' in m or 'انظر الباب' in m or m.startswith('الرجا اضافه'):continue
    p=tk[L][1];k,pi,x=paras[p];key=(k[14:],pi)
    if key in SKIP and (H==L or key[1]==0):continue
    if H>L:
        s,e=tk[L][2],tk[H-1][3]
        if tk[H-1][1]!=p:print('عبر فقرات',key,m[:80]);e=len(x)
        E.append((k,pi,s,e,x[s:e],raw));continue
    pv=tk[L-1]
    if pv[1]!=p:   # تابع للفقرة اللي قبلها
        k,pi,x=paras[pv[1]]
        if len(raw.split())<=3:E.append((k,pi,pv[3],pv[3],'',' '+raw))
        else:E.append((k,pi,len(x),len(x),'',' '+raw))
        continue
    g=x[pv[3]:tk[L][2]]
    if len(raw.split())<=2 and re.search(r'[({"«\[]',g) and not re.search(r'[.)}\]]',g):E.append((k,pi,pv[3],pv[3],'',' '+raw))
    else:E.append((k,pi,tk[L][2],tk[L][2],'',raw+' '))
E=[r for r in E if not(r[0][14:]=='الصفحة الرابعة والخمسون' and r[1]==11) and not(r[0][14:]=='الصفحة 156' and r[1]==1)]
E.sort(key=lambda r:(r[0],r[1],-r[2]))
for k,pi,s,e,o_,nw in E:
    x=P[k][pi];assert x[s:e]==o_,(k,pi,x[s:e],o_);P[k][pi]=x[:s]+nw+x[e:]
pickle.dump((P,E),open('mk.pkl','wb'));print(len(E),'تصحيح')
