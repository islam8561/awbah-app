import sys;sys.path.insert(0,'./')
from v import *
import difflib,bisect,pickle
SAW='صليعلم'
def toks(s):
    """كلمات بعد التطبيع مع مكانها؛ ﷺ كلمة واحدة"""
    s2=s;r=[]
    for m in re.finditer('ﷺ|[\u0621-\u0652\u0670]+',s2):
        w='ﷺ' if m[0]=='ﷺ' else nt(m[0])
        if w:r.append((w,m.start(),m.end()))
    out=[];i=0
    while i<len(r):
        if r[i][0]=='صلي' and [x[0] for x in r[i:i+4]]==['صلي','الله','عليه','وسلم']:out.append(('ﷺ',r[i][1],r[i+3][2]));i+=4
        elif r[i][0]=='صلي' and [x[0] for x in r[i:i+5]]==['صلي','الله','عليه','واله','وسلم']:out.append(('ﷺ',r[i][1],r[i+4][2]));i+=5
        else:out.append(r[i]);i+=1
    return out
def wit(f):
    s=open(B+'wit/0676Nawawi.RiyadSalihin.'+f,encoding='utf8').read();s=s[s.find('#META#Header#End#'):]
    s=re.sub(r'PageV\d+P\d+|ms\d+|\n~~',' ',s);s=re.sub(r'\(\d+\)|\[\d+\]','',s)
    return [t[0] for t in toks(s)]
def anchors(a,b,n=5):
    ca=collections.Counter(tuple(a[i:i+n]) for i in range(len(a)-n+1));cb={}
    dup=set()
    for i in range(len(b)-n+1):
        t=tuple(b[i:i+n])
        if t in cb:dup.add(t)
        cb[t]=i
    P=[(i,cb[t]) for i in range(len(a)-n+1) for t in [tuple(a[i:i+n])] if ca[t]==1 and t in cb and t not in dup]
    # أطول سلسلة متزايدة
    tail=[];idx=[];prev=[None]*len(P)
    for k,(i,j) in enumerate(P):
        p=bisect.bisect_left(tail,j)
        if p==len(tail):tail.append(j);idx.append(k)
        else:tail[p]=j;idx[p]=k
        prev[k]=idx[p-1] if p else None
    r=[];k=idx[-1]
    while k is not None:r.append(P[k]);k=prev[k]
    return r[::-1]
def align(a,b):
    """لكل كلمة في a: رقمها في b أو None"""
    mp=[None]*len(a);A=anchors(a,b)
    for i,j in A:
        for d in range(5):mp[i+d]=j+d
    A=[(i,j) for i,j in enumerate(mp) if j is not None]
    L=[(-1,-1)]+A+[(len(a),len(b))]
    for (i,j),(i2,j2) in zip(L,L[1:]):
        if i2-i>1 and j2-j>1 and j2-j<6000:
            for x,y,n in difflib.SequenceMatcher(None,a[i+1:i2],b[j+1:j2],autojunk=False).get_matching_blocks():
                for d in range(n):mp[i+1+x+d]=j+1+y+d
    return mp
def load():
    paras=[];tk=[]
    for ci,k in enumerate(order):
        t,ps=body(k)
        for pi,x in enumerate([t]+ps):
            for w,s,e in toks(x):tk.append((w,len(paras),s,e))
            paras.append((k,pi,x))
    return paras,tk
if __name__=='__main__':
    paras,tk=load();a=[t[0] for t in tk];print(len(a));R={}
    for f in ['JK000073-ara2','Shamela0002348-ara5','Shamela0012014-ara1.mARkdown','Shia002208-ara2']:
        b=wit(f);mp=align(a,b);R[f]=(b,mp);print(f,len(b),'متطابق',sum(x is not None for x in mp)/len(a),flush=True)
    pickle.dump(R,open('col.pkl','wb'))
